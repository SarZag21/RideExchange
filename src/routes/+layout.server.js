import pool from '$lib/server/database.js';

// Loads the logged-in user and unread notification count.
export async function load({ locals }) {

    // Stores the number of unread notifications.
    let unreadCount = 0;

    // Only retrieves notifications for logged-in users.
    if (locals.user) {
        const [rows] = await pool.execute(`
            SELECT COUNT(*) AS unreadCount
            FROM notifications
            WHERE user_id = ?
            AND is_read = FALSE
        `, [locals.user.id]);

        unreadCount = Number(rows[0].unreadCount);
    }

    // Passes the user and notification count to the pages.
    return {
        user: locals.user,
        unreadCount
    };
}