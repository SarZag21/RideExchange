
import { redirect, fail } from '@sveltejs/kit';
import pool from '$lib/server/database.js';

// Loads all conversations and the selected conversation.
export async function load({ locals, url }) {
    // Redirects users who are not logged in.
    if (!locals.user) {
        throw redirect(303, '/login');
    }

    const userId = locals.user.id;

    // Gets all conversations belonging to the current user.
    const [conversations] = await pool.execute(
        `SELECT
            c.id,
            MAX(m.created_at) AS last_message_date,
            (
                SELECT m2.message_text
                FROM messages m2
                WHERE m2.conversation_id = c.id
                ORDER BY m2.created_at DESC, m2.id DESC
                LIMIT 1
            ) AS last_message,
            (
                SELECT u2.username
                FROM conversation_members cm2
                JOIN users u2 ON u2.id = cm2.user_id
                WHERE cm2.conversation_id = c.id
                AND cm2.user_id != ?
                LIMIT 1
            ) AS other_username,
            (
                SELECT u2.profile_image
                FROM conversation_members cm2
                JOIN users u2 ON u2.id = cm2.user_id
                WHERE cm2.conversation_id = c.id
                AND cm2.user_id != ?
                LIMIT 1
            ) AS other_profile_image
        FROM conversations c
        JOIN conversation_members cm
            ON cm.conversation_id = c.id
        LEFT JOIN messages m
            ON m.conversation_id = c.id
        WHERE WHERE cm.user_id = ?
        AND EXISTS (
            SELECT 1
            FROM conversation_members cm2
            JOIN bookings b
                ON (
                    (b.renter_id = ? AND b.rentee_id = cm2.user_id)
                    OR
                    (b.rentee_id = ? AND b.renter_id = cm2.user_id)
                )
            WHERE cm2.conversation_id = c.id
            AND cm2.user_id != ?
            AND b.start_date <= CURRENT_DATE()
        )
        GROUP BY c.id
        ORDER BY last_message_date DESC`,
        [userId, userId, userId, userId, userId, userId]
    );

  
    // Gets only users who have already started a rental with the current user.
    const [users] = await pool.execute(
        `SELECT DISTINCT u.id, u.username, u.profile_image
        FROM users u
        JOIN bookings b
            ON (
                (b.renter_id = ? AND b.rentee_id = u.id)
                OR
                (b.rentee_id = ? AND b.renter_id = u.id)
            )
        WHERE u.id != ?
        AND b.start_date <= CURRENT_DATE()
        ORDER BY u.username ASC`,
        [userId, userId, userId]
    );

    // Reads the selected conversation from the URL.
    const selectedId = Number(url.searchParams.get('conversation'));

    let selectedConversation = null;
    let chatMessages = [];

    // Loads messages only if a conversation was selected.
    if (selectedId) {
       // Checks whether the current user and the other participant
// have a valid booking relationship.
    const [membership] = await pool.execute(
        `SELECT cm1.conversation_id
        FROM conversation_members cm1
        JOIN conversation_members cm2
            ON cm1.conversation_id = cm2.conversation_id
        JOIN bookings b
            ON (
                (b.renter_id = cm1.user_id
                AND b.rentee_id = cm2.user_id)
                OR
                (b.rentee_id = cm1.user_id
                AND b.renter_id = cm2.user_id)
            )
        WHERE cm1.conversation_id = ?
        AND cm1.user_id = ?
        AND cm2.user_id != ?
        AND b.start_date <= CURRENT_DATE()
        LIMIT 1`,
        [conversationId, currentUserId, currentUserId]
    );

    if (membership.length === 0) {
        return fail(403, {
            messageError: 'noAccess'
        });
    }

        // Prevents access to conversations belonging to other users.
        if (membership.length > 0) {
            // Gets the other participant of the selected conversation.
            const [participants] = await pool.execute(
                `SELECT u.id, u.username, u.profile_image
                FROM conversation_members cm
                JOIN users u ON u.id = cm.user_id
                WHERE cm.conversation_id = ?
                AND cm.user_id != ?`,
                [selectedId, userId]
            );

            selectedConversation = {
                id: selectedId,
                participant: participants[0] || null
            };

            // Loads the conversation history.
            const [messages] = await pool.execute(
                `SELECT
                    m.id,
                    m.sender_id,
                    m.message_text,
                    m.created_at,
                    u.username
                FROM messages m
                JOIN users u ON u.id = m.sender_id
                WHERE m.conversation_id = ?
                ORDER BY m.created_at ASC, m.id ASC`,
                [selectedId]
            );

            chatMessages = messages;
        }
    }

    // Returns the data to the Svelte page.
    return {
        conversations,
        users,
        selectedConversation,
        chatMessages,
        currentUserId: userId
    };
}


export const actions = {
    // Creates a new conversation or opens an existing one.
    startConversation: async ({ request, locals }) => {
        // Checks if the user is logged in.
        if (!locals.user) {
            throw redirect(303, '/login');
        }

        const formData = await request.formData();
        const receiverId = Number(formData.get('receiverId'));
        const currentUserId = locals.user.id;

        // Checks whether the selected receiver is valid.
        if (!receiverId || receiverId === currentUserId) {
            return fail(400, {
                startError: 'invalidUser'
            });
        }

        // Checks whether the selected user exists.
        const [receiver] = await pool.execute(
            'SELECT id FROM users WHERE id = ?',
            [receiverId]
        );

        if (receiver.length === 0) {
            return fail(404, {
                startError: 'userNotFound'
            });
        }

        // Checks whether the two users have a booking relationship.
        const [booking] = await pool.execute(
            `SELECT id
            FROM bookings
            WHERE (
                (renter_id = ? AND rentee_id = ?)
                OR
                (rentee_id = ? AND renter_id = ?)
            )
            AND start_date <= CURRENT_DATE()
            LIMIT 1`,
            [currentUserId, receiverId, currentUserId, receiverId]
        );

        if (booking.length === 0) {
            return fail(403, {
                startError: 'notEligible'
            });
        }

        // Creates a database connection for the transaction.
        const connection = await pool.getConnection();

        try {
            // Starts a transaction to prevent incomplete conversations.
            await connection.beginTransaction();

            
            // Checks whether a conversation between these two users already exists.
        const [existingChats] = await connection.execute(
                `SELECT cm1.conversation_id
                FROM conversation_members cm1
                JOIN conversation_members cm2
                    ON cm1.conversation_id = cm2.conversation_id
                WHERE cm1.user_id = ?
                AND cm2.user_id = ?
                GROUP BY cm1.conversation_id
                HAVING (
                    SELECT COUNT(*)
                    FROM conversation_members cm3
                    WHERE cm3.conversation_id = cm1.conversation_id
                ) = 2`,
                [currentUserId, receiverId]
            );
            let conversationId;

            // Reuses an existing conversation if one was found.
            if (existingChats.length > 0) {
                conversationId = existingChats[0].conversation_id;
            } else {
                // Creates a new conversation.
                const [conversationResult] = await connection.execute(
                    'INSERT INTO conversations () VALUES ()'
                );

                conversationId = conversationResult.insertId;

                // Adds the current user to the conversation.
                await connection.execute(
                    `INSERT INTO conversation_members
                    (conversation_id, user_id)
                    VALUES (?, ?)`,
                    [conversationId, currentUserId]
                );

                // Adds the selected receiver to the conversation.
                await connection.execute(
                    `INSERT INTO conversation_members
                    (conversation_id, user_id)
                    VALUES (?, ?)`,
                    [conversationId, receiverId]
                );
            }

            // Saves all changes made during the transaction.
            await connection.commit();

            // Opens the conversation.
            throw redirect(
                303,
                `/messages?conversation=${conversationId}`
            );
        } catch (error) {
            // Rolls back database changes if something went wrong.
            await connection.rollback();

            // Redirects should not be treated as database errors.
            if (error.status === 303) {
                throw error;
            }

            console.error('Conversation creation error:', error);

            return fail(500, {
                startError: 'startFailed'
            });
        } finally {
            // Releases the connection back to the pool.
            connection.release();
        }
    },

    // Sends a message to the selected conversation.
    sendMessage: async ({ request, locals, url }) => {
        // Checks whether the user is logged in.
        if (!locals.user) {
            throw redirect(303, '/login');
        }

        const formData = await request.formData();

        const conversationId = Number(
            formData.get('conversationId')
        );

        // Removes unnecessary spaces from the message.
        const messageText = formData
            .get('message')
            ?.toString()
            .trim();

        const currentUserId = locals.user.id;

        // Checks whether the message is empty.
        if (!messageText) {
            return fail(400, {
                messageError: 'emptyMessage'
            });
        }

        // Prevents messages that are too long.
        if (messageText.length > 2000) {
            return fail(400, {
                messageError: 'messageTooLong'
            });
        }

        // Checks whether the user belongs to this conversation.
        const [membership] = await pool.execute(
            `SELECT conversation_id
            FROM conversation_members
            WHERE conversation_id = ?
            AND user_id = ?`,
            [conversationId, currentUserId]
        );

        // Stops users from sending messages to unauthorized chats.
        if (membership.length === 0) {
            return fail(403, {
                messageError: 'noAccess'
            });
        }

        // Saves the new message in the database.
        await pool.execute(
            `INSERT INTO messages
            (conversation_id, sender_id, message_text)
            VALUES (?, ?, ?)`,
            [conversationId, currentUserId, messageText]
        );

        // Returns to the same conversation after sending.
        throw redirect(
            303,
            `/messages?conversation=${conversationId}`
        );
    }
};

