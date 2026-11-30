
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
        WHERE cm.user_id = ?
        GROUP BY c.id
        ORDER BY last_message_date DESC`,
        [userId, userId, userId]
    );

    // Gets all users that the current user can start a chat with.
    const [users] = await pool.execute(
        `SELECT id, username, profile_image
        FROM users
        WHERE id != ?
        ORDER BY username ASC`,
        [userId]
    );

    // Reads the selected conversation from the URL.
    const selectedId = Number(url.searchParams.get('conversation'));

    let selectedConversation = null;
    let chatMessages = [];

    // Loads messages only if a conversation was selected.
    if (selectedId) {
        // Checks whether the current user belongs to this conversation.
        const [membership] = await pool.execute(
            `SELECT conversation_id
            FROM conversation_members
            WHERE conversation_id = ?
            AND user_id = ?`,
            [selectedId, userId]
        );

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

