import pool from '$lib/server/database.js';
import { redirect, fail } from '@sveltejs/kit';

export async function load({ locals }) {

    // Redirects unauthenticated users to the login page.
    if (!locals.user) {
        redirect(303, '/login');
    }

    // Retrieves notifications belonging to the logged-in user.
    const [notifications] = await pool.execute(`
        SELECT
            id,
            booking_id,
            title,
            message,
            is_read,
            created_at
        FROM notifications
        WHERE user_id = ?
        ORDER BY created_at DESC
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
    }
};