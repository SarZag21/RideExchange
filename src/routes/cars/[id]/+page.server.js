import { error } from '@sveltejs/kit';
import pool from '$lib/server/database.js';

// Lädt die Daten des ausgewählten Fahrzeugs.
export async function load({ params }) {
    const carId = Number(params.id);

    // Prüft, ob die Fahrzeug-ID gültig ist.
    if (!Number.isSafeInteger(carId) || carId <= 0) {
        error(404, 'Vehicle not found');
    }

    // Liest die Fahrzeugdaten aus der Datenbank.
    const [cars] = await pool.execute(
        `SELECT autos.id, autos.type, autos.color,
            autos.production_year, autos.number_of_seats,
            autos.location, autos.price_per_day,
            autos.latitude, autos.longitude,
            autos.status, autos.user_id, autos.url_image,
            DATE_FORMAT(autos.available_from, '%Y-%m-%d') AS available_from,
            DATE_FORMAT(autos.available_until, '%Y-%m-%d') AS available_until,
            brands.name AS brand_name
        FROM autos
        JOIN brands ON autos.brand_id = brands.id
        WHERE autos.id = ?`,
        [carId]
    );

    // Gibt einen Fehler zurück, wenn das Fahrzeug nicht existiert.
    if (cars.length === 0) {
        error(404, 'Vehicle not found');
    }

    // Lädt alle Bilder des ausgewählten Fahrzeugs.
    const [images] = await pool.execute(
        `SELECT id, image_url
        FROM auto_images
        WHERE auto_id = ?
        ORDER BY id ASC`,
        [carId]
    );

    return { car: cars[0], images };
}