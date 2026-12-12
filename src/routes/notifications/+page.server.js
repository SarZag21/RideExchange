import pool from '$lib/server/database.js';
import { redirect, fail } from '@sveltejs/kit';

export async function load({ locals }) {

    // Redirects unauthenticated users to the login page.
    if (!locals.user) {
        redirect(303, '/login');
    }

    // Retrieves notifications and their associated booking status.
const [notifications] = await pool.execute(`
    SELECT
        notifications.id,
        notifications.booking_id,
        notifications.title,
        notifications.message,
        notifications.is_read,
        notifications.created_at,
        bookings.status AS booking_status,
        bookings.rentee_id AS owner_id,
        bookings.expires_at > NOW() AS is_active
    FROM notifications
    LEFT JOIN bookings
        ON notifications.booking_id = bookings.id
    WHERE notifications.user_id = ?
    ORDER BY notifications.created_at DESC
`, [locals.user.id]);

    // Passes the notifications to the frontend.
    return {
        notifications
    };
}
export const actions = {
    markAsRead: async ({ request, locals }) => {

        // Checks whether the user is logged in.
        if (!locals.user) {
            return fail(401);
        }

        // Retrieves the notification ID.
        const formData = await request.formData();
        const notificationId = Number(formData.get('notification_id'));

        // Validates the notification ID.
        if (!Number.isSafeInteger(notificationId) || notificationId <= 0) {
            return fail(400);
        }

        // Marks the user's notification as read.
        await pool.execute(`
            UPDATE notifications
            SET is_read = TRUE
            WHERE id = ? AND user_id = ?
        `, [notificationId, locals.user.id]);

                return { success: true };
    },

    respondToBooking: async ({ request, locals }) => {

        // Checks whether the user is logged in.
        if (!locals.user) {
            return fail(401);
        }

        // Retrieves the booking ID and owner's decision.
        const formData = await request.formData();
        const bookingId = Number(formData.get('booking_id'));
        const decision = formData.get('decision');

        // Validates the submitted data.
        if (
            !Number.isSafeInteger(bookingId) ||
            bookingId <= 0 ||
            !['accepted', 'rejected'].includes(decision)
        ) {
            return fail(400, {
                error: 'Invalid booking request.'
            });
        }

                const connection = await pool.getConnection();

        try {
            await connection.beginTransaction();

            // Updates the active booking request.
            const [result] = await connection.execute(`
                UPDATE bookings
                SET status = ?
                WHERE id = ?
                AND rentee_id = ?
                AND status = 'pending'
                AND expires_at > NOW()
            `, [decision, bookingId, locals.user.id]);

            // Checks whether the booking was updated.
            if (result.affectedRows === 0) {
                await connection.rollback();

                return fail(400, {
                    error: 'This booking request is no longer available.'
                });
            }

            // Retrieves the renter's ID.
            const [bookings] = await connection.execute(`
                SELECT renter_id
                FROM bookings
                WHERE id = ?
            `, [bookingId]);

            // Creates a notification for the renter.
            await connection.execute(`
                INSERT INTO notifications (
                    user_id,
                    booking_id,
                    title,
                    message
                )
                VALUES (?, ?, ?, ?)
            `, [
                bookings[0].renter_id,
                bookingId,
                decision === 'accepted'
                    ? 'Booking accepted'
                    : 'Booking rejected',
                decision === 'accepted'
                    ? 'The owner accepted your booking request.'
                    : 'The owner rejected your booking request.'
            ]);

            await connection.commit();

            return { success: true };

        } catch (error) {
            await connection.rollback();

            console.error('Booking response error:', error);

            return fail(500, {
                error: 'Could not process the booking request.'
            });

        } finally {
            connection.release();
        }
    }
};