import pool from '$lib/server/database.js';
import { redirect } from '@sveltejs/kit';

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