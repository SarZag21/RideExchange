import pool from '$lib/server/database.js';
import { redirect, fail } from '@sveltejs/kit';

export async function load({ locals }) {

    // Redirects unauthenticated users.
    if (!locals.user) {
        redirect(303, '/login');
    }

    // Retrieves eligible bookings belonging to the vehicle owner.
    const [bookings] = await pool.execute(`
        SELECT
            bookings.id AS booking_id,
            DATE_FORMAT(bookings.end_date, '%Y-%m-%d') AS end_date,
            autos.id AS auto_id,
            autos.type,
            brands.name AS brand_name
        FROM bookings
        JOIN autos ON bookings.auto_id = autos.id
        JOIN brands ON autos.brand_id = brands.id
        WHERE autos.user_id = ?
        AND bookings.rentee_id = ?
        AND bookings.end_date < CURDATE()
        AND bookings.status IN ('confirmed', 'completed')
        AND NOT EXISTS (
            SELECT 1
            FROM damage_cases
            WHERE damage_cases.booking_id = bookings.id
        )
        ORDER BY bookings.end_date DESC
    `, [locals.user.id, locals.user.id]);

    // Retrieves previously submitted damage reports.
    const [reports] = await pool.execute(`
        SELECT
            damage_cases.id,
            damage_cases.text,
            damage_cases.booking_id,
            autos.type,
            brands.name AS brand_name
        FROM damage_cases
        JOIN autos ON damage_cases.auto_id = autos.id
        JOIN brands ON autos.brand_id = brands.id
        WHERE damage_cases.user_id = ?
        ORDER BY damage_cases.id DESC
    `, [locals.user.id]);

    return { bookings, reports };
}

export const actions = {

    create: async ({ request, locals }) => {

        // Checks whether the user is logged in.
        if (!locals.user) {
            return fail(401, {
                error: 'Please log in first.'
            });
        }

        // Retrieves the submitted form data.
        const formData = await request.formData();
        const bookingId = Number(formData.get('booking_id'));
        const description = String(
            formData.get('description') ?? ''
        ).trim();

        // Validates the submitted data.
        if (
            !Number.isSafeInteger(bookingId) ||
            bookingId <= 0 ||
            !description ||
            description.length > 1000
        ) {
            return fail(400, {
                error: 'Please select a booking and enter a valid description.'
            });
        }

        const connection = await pool.getConnection();

        try {
            await connection.beginTransaction();

            // Checks booking eligibility and vehicle ownership.
            const [bookings] = await connection.execute(`
                SELECT
                    bookings.id,
                    bookings.auto_id,
                    bookings.renter_id
                FROM bookings
                JOIN autos ON bookings.auto_id = autos.id
                WHERE bookings.id = ?
                AND autos.user_id = ?
                AND bookings.rentee_id = ?
                AND bookings.end_date < CURDATE()
                AND bookings.status IN ('confirmed', 'completed')
                FOR UPDATE
            `, [bookingId, locals.user.id, locals.user.id]);

            if (bookings.length === 0) {
                await connection.rollback();

                return fail(400, {
                    error: 'This booking is not eligible for a damage report.'
                });
            }

            const booking = bookings[0];

            // Prevents duplicate damage reports.
            const [existingReports] = await connection.execute(`
                SELECT id
                FROM damage_cases
                WHERE booking_id = ?
            `, [bookingId]);

            if (existingReports.length > 0) {
                await connection.rollback();

                return fail(400, {
                    error: 'A damage report already exists for this booking.'
                });
            }

            // Saves the damage report.
            await connection.execute(`
                INSERT INTO damage_cases (
                    user_id,
                    auto_id,
                    text,
                    booking_id
                )
                VALUES (?, ?, ?, ?)
            `, [
                locals.user.id,
                booking.auto_id,
                description,
                bookingId
            ]);

            // Notifies the renter about the reported damage.
            await connection.execute(`
                INSERT INTO notifications (
                    user_id,
                    booking_id,
                    title,
                    message
                )
                VALUES (?, ?, ?, ?)
            `, [
                booking.renter_id,
                bookingId,
                'Vehicle damage reported',
                `The owner reported vehicle damage for booking #${bookingId}.`
            ]);

            await connection.commit();

            return {
                success: true,
                message: 'Your damage report has been submitted successfully.'
            };

        } catch (error) {
            await connection.rollback();

            console.error('Damage report error:', error);

            return fail(500, {
                error: 'Could not submit the damage report.'
            });

        } finally {
            connection.release();
        }
    }
};