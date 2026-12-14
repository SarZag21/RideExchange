import pool from '$lib/server/database.js';
import { redirect, fail } from '@sveltejs/kit';

export async function load({ locals }) {

    // Redirects unauthenticated users.
    if (!locals.user) {
        redirect(303, '/login');
    }

    const userId = locals.user.id;

    // Retrieves eligible bookings for owners and renters.
    const [bookings] = await pool.execute(`
        SELECT
            bookings.id AS booking_id,
            DATE_FORMAT(bookings.start_date, '%Y-%m-%d') AS start_date,
            DATE_FORMAT(bookings.end_date, '%Y-%m-%d') AS end_date,
            autos.id AS auto_id,
            autos.type,
            brands.name AS brand_name,
            CASE
                WHEN bookings.renter_id = ? THEN 'renter'
                ELSE 'owner'
            END AS reporter_role
        FROM bookings
        JOIN autos ON bookings.auto_id = autos.id
        JOIN brands ON autos.brand_id = brands.id
        WHERE bookings.status IN ('confirmed', 'completed')
        AND (
            (
                autos.user_id = ?
                AND bookings.rentee_id = ?
                AND bookings.end_date < CURDATE()
            )
            OR (
                bookings.renter_id = ?
                AND bookings.start_date <= CURDATE()
            )
        )
        AND NOT EXISTS (
            SELECT 1
            FROM damage_cases
            WHERE damage_cases.booking_id = bookings.id
            AND damage_cases.user_id = ?
        )
        ORDER BY bookings.end_date DESC
    `, [userId, userId, userId, userId, userId]);

    // Retrieves previously submitted damage reports.
    const [reports] = await pool.execute(`
        SELECT
            damage_cases.id,
            damage_cases.text,
            damage_cases.booking_id,
            damage_cases.reporter_role,
            DATE_FORMAT(
                damage_cases.incident_date, '%Y-%m-%d'
            ) AS incident_date,
            damage_cases.incident_location,
            damage_cases.estimated_cost,
            damage_cases.insurance_company,
            damage_cases.policy_number,
            damage_cases.status,
            DATE_FORMAT(
                damage_cases.created_at, '%Y-%m-%d'
            ) AS created_at,
            autos.type,
            brands.name AS brand_name
        FROM damage_cases
        JOIN autos ON damage_cases.auto_id = autos.id
        JOIN brands ON autos.brand_id = brands.id
        WHERE damage_cases.user_id = ?
        ORDER BY damage_cases.id DESC
    `, [userId]);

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

        const userId = locals.user.id;

        // Retrieves the submitted form data.
        const formData = await request.formData();

        const bookingId = Number(formData.get('booking_id'));

        const description = String(
            formData.get('description') ?? ''
        ).trim();

        const incidentDate = String(
            formData.get('incident_date') ?? ''
        ).trim();

        const incidentLocation = String(
            formData.get('incident_location') ?? ''
        ).trim();

        const estimatedCostRaw = String(
            formData.get('estimated_cost') ?? ''
        ).trim();

        const estimatedCost = estimatedCostRaw === ''
            ? null
            : Number(estimatedCostRaw);

        const insuranceCompany = String(
            formData.get('insurance_company') ?? ''
        ).trim();

        const policyNumber = String(
            formData.get('policy_number') ?? ''
        ).trim();

        // Validates the booking and description.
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

        // Validates the incident date.
        const parsedDate = new Date(
            `${incidentDate}T00:00:00Z`
        );

        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(incidentDate) ||
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== incidentDate
        ) {
            return fail(400, {
                error: 'Please enter a valid incident date.'
            });
        }

        // Validates the incident location.
        if (!incidentLocation || incidentLocation.length > 255) {
            return fail(400, {
                error: 'Please enter a valid incident location.'
            });
        }

        // Validates the estimated repair costs.
        if (
            estimatedCost !== null &&
            (
                !/^\d+(\.\d{1,2})?$/.test(estimatedCostRaw) ||
                !Number.isFinite(estimatedCost) ||
                estimatedCost < 0 ||
                estimatedCost > 99999999.99
            )
        ) {
            return fail(400, {
                error: 'Please enter a valid estimated cost.'
            });
        }

        // Validates the insurance information.
        if (
            insuranceCompany.length > 255 ||
            policyNumber.length > 100
        ) {
            return fail(400, {
                error: 'The insurance information is too long.'
            });
        }

        const connection = await pool.getConnection();

        try {
            await connection.beginTransaction();

            // Checks whether the user belongs to the booking.
            const [bookings] = await connection.execute(`
                SELECT
                    bookings.id,
                    bookings.auto_id,
                    bookings.renter_id,
                    bookings.rentee_id,
                    DATE_FORMAT(
                        bookings.start_date, '%Y-%m-%d'
                    ) AS start_date,
                    DATE_FORMAT(
                        bookings.end_date, '%Y-%m-%d'
                    ) AS end_date,
                    DATE_FORMAT(
                        CURDATE(), '%Y-%m-%d'
                    ) AS today
                FROM bookings
                JOIN autos ON bookings.auto_id = autos.id
                WHERE bookings.id = ?
                AND bookings.status IN ('confirmed', 'completed')
                AND (
                    (
                        autos.user_id = ?
                        AND bookings.rentee_id = ?
                        AND bookings.end_date < CURDATE()
                    )
                    OR (
                        bookings.renter_id = ?
                        AND bookings.start_date <= CURDATE()
                    )
                )
                FOR UPDATE
            `, [bookingId, userId, userId, userId]);

            if (bookings.length === 0) {
                await connection.rollback();

                return fail(400, {
                    error: 'This booking is not eligible for a damage report.'
                });
            }

            const booking = bookings[0];

            // Determines the reporter role on the server.
            const reporterRole =
                booking.renter_id === userId
                    ? 'renter'
                    : 'owner';

            // Checks whether the incident occurred within the rental period.
            if (
                incidentDate < booking.start_date ||
                incidentDate > booking.end_date ||
                incidentDate > booking.today
            ) {
                await connection.rollback();

                return fail(400, {
                    error: 'The incident date must be within the rental period and cannot be in the future.'
                });
            }

            // Prevents duplicate reports from the same user.
            const [existingReports] = await connection.execute(`
                SELECT id
                FROM damage_cases
                WHERE booking_id = ?
                AND user_id = ?
            `, [bookingId, userId]);

            if (existingReports.length > 0) {
                await connection.rollback();

                return fail(400, {
                    error: 'You have already submitted a report for this booking.'
                });
            }

            // Saves the damage report.
            await connection.execute(`
                INSERT INTO damage_cases (
                    user_id,
                    auto_id,
                    text,
                    booking_id,
                    reporter_role,
                    incident_date,
                    incident_location,
                    estimated_cost,
                    insurance_company,
                    policy_number,
                    status
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                userId,
                booking.auto_id,
                description,
                bookingId,
                reporterRole,
                incidentDate,
                incidentLocation,
                estimatedCost,
                insuranceCompany || null,
                policyNumber || null,
                'reported'
            ]);

            // Determines which user receives the notification.
            const recipientId =
                reporterRole === 'owner'
                    ? booking.renter_id
                    : booking.rentee_id;

            // Notifies the other party about the damage report.
            await connection.execute(`
                INSERT INTO notifications (
                    user_id,
                    booking_id,
                    title,
                    message
                )
                VALUES (?, ?, ?, ?)
            `, [
                recipientId,
                bookingId,
                'Vehicle damage reported',
                `The ${reporterRole} reported vehicle damage for booking #${bookingId}.`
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