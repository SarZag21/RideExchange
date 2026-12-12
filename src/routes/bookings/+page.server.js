import pool from '$lib/server/database.js';
import { redirect, fail } from '@sveltejs/kit';

export async function load({ locals }) {

    // Redirects unauthenticated users.
    if (!locals.user) {
        redirect(303, '/login');
    }

    // Retrieves the user's bookings and vehicle details.
    const [bookings] = await pool.execute(`
        SELECT
            bookings.id,
            DATE_FORMAT(bookings.start_date, '%Y-%m-%d') AS start_date,
            DATE_FORMAT(bookings.end_date, '%Y-%m-%d') AS end_date,
            bookings.total_price,
            CASE
                WHEN bookings.status IN ('pending', 'accepted')
                    AND bookings.expires_at <= NOW()
                THEN 'expired'
                ELSE bookings.status
            END AS status,
            autos.type,
            autos.color,
            autos.location,
            autos.url_image,
            brands.name AS brand_name
        FROM bookings
        JOIN autos ON bookings.auto_id = autos.id
        JOIN brands ON autos.brand_id = brands.id
        WHERE bookings.renter_id = ?
        ORDER BY bookings.id DESC
    `, [locals.user.id]);

    return { bookings };
}

export const actions = {

    cancel: async ({ request, locals }) => {

        // Checks whether the user is logged in.
        if (!locals.user) {
            return fail(401, { error: 'Please log in.' });
        }

        // Retrieves and validates the booking ID.
        const formData = await request.formData();
        const bookingId = Number(formData.get('booking_id'));

        if (!Number.isSafeInteger(bookingId) || bookingId <= 0) {
            return fail(400, { error: 'Invalid booking.' });
        }

        const connection = await pool.getConnection();

        try {
            await connection.beginTransaction();

            // Cancels an active, unpaid booking belonging to the renter.
            const [result] = await connection.execute(`
                UPDATE bookings
                SET status = 'cancelled'
                WHERE id = ?
                AND renter_id = ?
                AND status IN ('pending', 'accepted')
                AND expires_at > NOW()
            `, [bookingId, locals.user.id]);

            if (result.affectedRows === 0) {
                await connection.rollback();

                return fail(400, {
                    error: 'This booking cannot be cancelled.'
                });
            }

            // Retrieves the vehicle owner's ID.
            const [bookings] = await connection.execute(`
                SELECT rentee_id
                FROM bookings
                WHERE id = ?
            `, [bookingId]);

            // Notifies the owner about the cancellation.
            await connection.execute(`
                INSERT INTO notifications (
                    user_id,
                    booking_id,
                    title,
                    message
                )
                VALUES (?, ?, ?, ?)
            `, [
                bookings[0].rentee_id,
                bookingId,
                'Booking cancelled',
                'The renter cancelled their booking request.'
            ]);

            await connection.commit();

            return {
                success: true,
                message: 'Your booking has been cancelled.'
            };

        } catch (error) {
            await connection.rollback();

            console.error('Cancellation error:', error);

            return fail(500, {
                error: 'Could not cancel the booking.'
            });

        } finally {
            connection.release();
        }
    }
};