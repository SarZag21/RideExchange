import { error, fail, redirect } from '@sveltejs/kit';
import pool from '$lib/server/database.js';
import { put,del } from '@vercel/blob';
import { BLOB_READ_WRITE_TOKEN } from '$env/static/private';


// Lädt das Auto, das der Benutzer bearbeiten möchte.
export async function load({ params, locals }) {
    // Prüft, ob der Benutzer angemeldet ist.
    if (!locals.user) {
        redirect(303, '/login');
    }

    // Lädt das Fahrzeug mit formatierten Verfügbarkeitsdaten.
    const [cars] = await pool.execute(
        `SELECT autos.*, brands.name AS brand_name,
        DATE_FORMAT(autos.available_from, '%Y-%m-%d') AS available_from_input,
        DATE_FORMAT(autos.available_until, '%Y-%m-%d') AS available_until_input
        FROM autos
        JOIN brands ON autos.brand_id = brands.id
        WHERE autos.id = ? AND autos.user_id = ?`,
        [params.id, locals.user.id]
    );

    // Verhindert den Zugriff auf fremde oder unbekannte Autos.
    if (cars.length === 0) {
        error(404, 'Car not found');
    }

    // Lädt alle Bilder des Fahrzeugs aus der Datenbank.
    const [images] = await pool.execute(
    `SELECT id, image_url
    FROM auto_images
    WHERE auto_id = ?
    ORDER BY id ASC`,
    [params.id]    
    );

    // Übergibt die Fahrzeugdaten an die Bearbeitungsseite.
    return { 
        car: cars[0],
        images

    };
}

export const actions = {
// Bereitet das Löschen eines Fahrzeugs vor.
deleteCar: async ({ locals, params }) => {
    // Prüft, ob der Benutzer angemeldet ist.
    if (!locals.user) redirect(303, '/login');

    const connection = await pool.getConnection();
    // Speichert die Bild-URLs für die spätere Löschung aus Vercel Blob.
    let imageUrls;

    try {
        // Startet eine Datenbanktransaktion.
        await connection.beginTransaction();

        // Prüft den Besitzer und sperrt das Fahrzeug.
        const [cars] = await connection.execute(
            'SELECT id FROM autos WHERE id = ? AND user_id = ? FOR UPDATE',
            [params.id, locals.user.id]
        );

        if (cars.length === 0) {
            await connection.rollback();
            return fail(404, { deleteError: 'Car not found.' });
        }

        // Prüft, ob Buchungen vorhanden sind.
        const [bookings] = await connection.execute(
            'SELECT id FROM bookings WHERE auto_id = ? LIMIT 1',
            [params.id]
        );

        if (bookings.length > 0) {
            await connection.rollback();
            return fail(409, {
                deleteError: 'This vehicle cannot be deleted because it has bookings.'
            });
        }

        // Lädt die Bild-URLs des Fahrzeugs für die spätere Löschung.
        const [images] = await connection.execute(
            'SELECT image_url FROM auto_images WHERE auto_id = ?',
            [params.id]
        );
        // Extrahiert die URLs aller Fahrzeugbilder.
        imageUrls = images.map((image) => image.image_url);

        // Löscht die zugehörigen Bildeinträge aus der Datenbank.
        await connection.execute(
            'DELETE FROM auto_images WHERE auto_id = ?',
            [params.id]
        );

       // Löscht das Fahrzeug des angemeldeten Benutzers.
        const [result] = await connection.execute(
            'DELETE FROM autos WHERE id = ? AND user_id = ?',
            [params.id, locals.user.id]
        );

        // Prüft, ob genau ein Fahrzeug gelöscht wurde.
        if (result.affectedRows !== 1) {
            await connection.rollback();
            return fail(500, {
                deleteError: 'Vehicle could not be deleted.'
            });
        }

        // Bestätigt die Änderungen in der Datenbank.
        await connection.commit();

    } catch (err) {
        await connection.rollback();
        console.error('Vehicle deletion failed:', err);
        return fail(500, { deleteError: 'Vehicle deletion failed.' });
    } finally {
        // Gibt die Datenbankverbindung wieder frei.
        connection.release();
    }

    // Löscht die Fahrzeugbilder aus Vercel Blob.
    if (imageUrls.length > 0) {
        try {
            await del(imageUrls, {
                token: BLOB_READ_WRITE_TOKEN
            });
        } catch (err) {
            // Protokolliert Fehler beim Löschen der Bilddateien.
            console.error('Vehicle image cleanup failed:', imageUrls, err);
        }
    }

    // Leitet nach dem Löschen zur Fahrzeugübersicht weiter.
    redirect(303, '/cars');
},
    addPhotos: async ({ request, locals, params }) => {
        // Prüft, ob der Benutzer angemeldet ist.
        if (!locals.user) redirect(303, '/login');

        // Liest die ausgewählten Bilder.
        const formData = await request.formData();
        const images = formData.getAll('images').filter(
            (file) => file instanceof File && file.size > 0
        );

        // Prüft, ob neue Bilder ausgewählt wurden.
        if (images.length === 0) {
            return fail(400, { message: 'Please select photos.' });
        }

        // Prüft, ob das Auto dem Benutzer gehört.
        const [cars] = await pool.execute(
            'SELECT id FROM autos WHERE id = ? AND user_id = ?',
            [params.id, locals.user.id]
        );

        if (cars.length === 0) error(404, 'Car not found');

        // Zählt die bereits gespeicherten Bilder.
        const [rows] = await pool.execute(
            'SELECT COUNT(*) AS total FROM auto_images WHERE auto_id = ?',
            [params.id]
        );

        // Erlaubt insgesamt maximal sieben Bilder.
        if (rows[0].total + images.length > 7) {
            return fail(400, { message: 'Maximum 7 photos allowed.' });
        }

        // Prüft jedes ausgewählte Bild.
        for (const image of images) {

            // Erlaubt nur JPG- und PNG-Bilder.
            if (!['image/jpeg', 'image/png'].includes(image.type)) {
                return fail(400, {
                    message: 'Only JPG and PNG are allowed.'
                });
            }

            // Erlaubt maximal 2 MB pro Bild.
            if (image.size > 2 * 1024 * 1024) {
                return fail(400, {
                    message: 'Maximum image size is 2 MB.'
                });
            }
        }
        // Speichert die URLs der hochgeladenen Bilder.
        const uploadedUrls = [];

        // Bereitet das Hochladen der Bilder vor.
        try {
            // Geht alle ausgewählten Bilder durch.
            for (const image of images) {
                // Bestimmt die Dateiendung.
                const extension = image.type === 'image/png' ? 'png' : 'jpg';
                // Lädt das Bild in Vercel Blob hoch.
                const blob = await put(
                    `cars/${params.id}/${crypto.randomUUID()}.${extension}`,
                    image,
                    {
                        access: 'public',
                        token: BLOB_READ_WRITE_TOKEN
                    }
                );

                // Merkt sich die URL für die spätere Speicherung.
                uploadedUrls.push(blob.url);

                // Speichert die Bild-URL in der Datenbank.
                await pool.execute(
                    `INSERT INTO auto_images (auto_id, image_url)
                     VALUES (?, ?)`,
                    [params.id, blob.url]
                );


            }
        } catch (err) {
            // Zeigt einen Fehler beim Hochladen an.
            console.error('Photo upload failed:', err);

              // Entfernt neue Bildeinträge aus der Datenbank.
            for (const url of uploadedUrls) {
                try {
                    await pool.execute(
                        'DELETE FROM auto_images WHERE auto_id = ? AND image_url = ?',
                        [params.id, url]
                    );
                } catch (dbErr) {
                    console.error('Database cleanup failed:', dbErr);
                }
            }

            // Entfernt hochgeladene Bilder aus Vercel Blob.
            if (uploadedUrls.length > 0) {
                try {
                    await del(uploadedUrls, {
                        token: BLOB_READ_WRITE_TOKEN
                    });
                } catch (blobErr) {
                    console.error('Blob cleanup failed:', blobErr);
                }
            }

            return fail(500, { message: 'Photo upload failed.' });
        }
        // Leitet nach dem Hochladen zur Bearbeitungsseite weiter.
        redirect(303, `/cars/${params.id}/edit`);
    },

    saveCar: async ({ request, locals, params }) => {
        // Prüft, ob der Benutzer angemeldet ist.
        if (!locals.user) {
            redirect(303, '/login');
        }

        // Liest die bearbeiteten Fahrzeugdaten aus dem Formular.
        const formData = await request.formData();
        const brand = String(formData.get('brand') ?? '').trim();
        const type = String(formData.get('type') ?? '').trim();
        const productionYear = Number(formData.get('production_year'));
        const color = String(formData.get('color') ?? '').trim();
        const seats = Number(formData.get('number_of_seats'));
        const location = String(formData.get('location') ?? '').trim();
        // Liest die Koordinaten des Abholstandorts.
        const lat = String(formData.get('latitude') ?? '').trim();
        const lng = String(formData.get('longitude') ?? '').trim();
        const latitude = lat === '' ? null : Number(lat);
        const longitude = lng === '' ? null : Number(lng);
        const price = Number(formData.get('price_per_day'));
        // Liest den bearbeiteten Verfügbarkeitszeitraum.
        const availableFrom = formData.get('available_from');
        const availableUntil = formData.get('available_until');
        // Prüft die Gültigkeit der numerischen Fahrzeugdaten.
        const validYear = Number.isInteger(productionYear) &&
            productionYear >= 1901 && productionYear <= 2155;

        const validSeats = Number.isInteger(seats) &&
            seats >= 1 && seats <= 100;

        const validPrice = Number.isFinite(price) &&
            price >= 5.01 && price <= 999999.99;

        // Verhindert ungültige numerische Eingaben.
        if (!validYear || !validSeats || !validPrice) {
            return fail(400, {
                message: 'Please enter valid car details.'
            });
        }

        // Prüft die Länge der Texte.
        if (
            brand.length < 1 || brand.length > 100 ||
            type.length < 1 || type.length > 50 ||
            color.length < 1 || color.length > 30 ||
            location.length < 1 || location.length > 100
        ) {
            return fail(400, {
                message: 'Please enter valid text details.'
            });
        }

        // Prüft, ob beide Koordinaten fehlen oder gültig sind.
        if (
            !(latitude === null && longitude === null) &&
            (latitude === null || longitude === null ||
                !Number.isFinite(latitude) || !Number.isFinite(longitude) ||
                Math.abs(latitude) > 90 || Math.abs(longitude) > 180)
        ) {
            return fail(400, { message: 'Invalid pickup location.' });
        }

        // Prüft das Datumsformat und die Gültigkeit des Datums.
        function isValidDate(value) {
            if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
                return false;
            }

            const date = new Date(`${value}T00:00:00Z`);
            return !Number.isNaN(date.getTime()) &&
                date.toISOString().slice(0, 10) === value &&
                value >= '1000-01-01';
        }

        // Prüft, ob der Verfügbarkeitszeitraum gültig ist.
        if (
            !isValidDate(availableFrom) ||
            !isValidDate(availableUntil) ||
            availableUntil < availableFrom
        ) {
            return fail(400, {
                message: 'Please enter a valid availability period.'
            });
        }

        // Prüft, ob das Fahrzeug dem angemeldeten Benutzer gehört.
        const [cars] = await pool.execute(
            `SELECT id FROM autos
            WHERE id = ? AND user_id = ?`,
            [params.id, locals.user.id]
        );

        // Verhindert Änderungen an fremden Fahrzeugen.
        if (cars.length === 0) {
            error(404, 'Car not found');
        }

        try {
        // Sucht die Fahrzeugmarke oder erstellt sie bei Bedarf.
        const [brandResult] = await pool.execute(
            `INSERT INTO brands (name) VALUES (?)
            ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
            [brand]
        );

        // Speichert die ID der ausgewählten Marke.
        const brandId = brandResult.insertId;

    // Aktualisiert die Fahrzeugdaten inklusive Verfügbarkeitszeitraum.
        await pool.execute(
            `UPDATE autos
            SET brand_id = ?, type = ?, production_year = ?,
            color = ?, number_of_seats = ?, location = ?,
            latitude = ?, longitude = ?,
            price_per_day = ?, available_from = ?, available_until = ?
            WHERE id = ? AND user_id = ?`,
            [
                brandId, type, productionYear, color,
                seats, location, latitude, longitude, price,
                availableFrom, availableUntil,
                params.id, locals.user.id
            ]
        );
        
        } catch (error) {
        // Behandelt Fehler beim Aktualisieren des Fahrzeugs.
        console.error('Vehicle update failed:', error);
        return fail(500, {
            message: 'Vehicle could not be updated.'
        });
    }

        // Leitet nach dem Speichern zur Fahrzeugübersicht weiter.
        redirect(303, '/cars');


    },
    deletePhoto: async ({ request, locals, params }) => {
        // Prüft, ob der Benutzer angemeldet ist.
        if (!locals.user) {
            redirect(303, '/login');
        }

        // Liest die ID des zu löschenden Bildes.
        const formData = await request.formData();
        const imageId = Number(formData.get('imageId'));

        // Prüft, ob die Bild-ID gültig ist.
        if (!Number.isSafeInteger(imageId) || imageId <= 0) {
            return fail(400, { message: 'Invalid photo ID' });
        }

        // Prüft, ob das Bild zum Fahrzeug des Benutzers gehört.
        const [images] = await pool.execute(
            `SELECT auto_images.id, auto_images.image_url
             FROM auto_images
             JOIN autos ON auto_images.auto_id = autos.id
             WHERE auto_images.id = ?
               AND autos.id = ?
               AND autos.user_id = ?`,
            [imageId, params.id, locals.user.id]
        );

        // Verhindert das Löschen fremder Bilder.
        if (images.length === 0) {
            error(404, 'Photo not found');
        }

        // Löscht die Bilddatei zuerst aus Vercel Blob.
        try {
            await del(images[0].image_url, {
            token: BLOB_READ_WRITE_TOKEN
            });
        } catch (err) {
            // Behält den Datenbankeintrag bei einem Blob-Fehler.
            console.error('Failed to delete car photo:', err);
            return fail(500, {
                message: 'Photo could not be deleted'
            });
        }

        // Löscht den Bildeintrag nur für das eigene Fahrzeug.
        await pool.execute(
            `DELETE auto_images FROM auto_images
             JOIN autos ON auto_images.auto_id = autos.id
             WHERE auto_images.id = ?
               AND autos.id = ?
               AND autos.user_id = ?`,
            [imageId, params.id, locals.user.id]
        );

        // Leitet nach dem Löschen zur Bearbeitungsseite weiter.
        redirect(303, `/cars/${params.id}/edit`);

    }

};
