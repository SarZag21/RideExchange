 // Importiert fail für Fehlermeldungen und redirect für Weiterleitungen.
import { fail, redirect } from '@sveltejs/kit';
import pool from '$lib/server/database.js';
// Importiert die Übersetzungen für Fehlermeldungen.
import * as m from '$lib/paraglide/messages.js';
// Importiert put zum Hochladen von Bildern.
import { put } from '@vercel/blob';
// Liest den Blob-Token auf dem Server.
import { BLOB_READ_WRITE_TOKEN } from '$env/static/private';

// Die load-Funktion lädt die Benutzerdaten für die Profilseite.
export function load({ locals }) {
    // Prüft, ob der Benutzer angemeldet ist.
    // Wenn kein Benutzer existiert, wird er zur Login-Seite weitergeleitet.
    if (!locals.user) {
        throw redirect(303, '/login');
    }

    // Gibt die Benutzerdaten an die Profilseite weiter.
    // locals.user enthält die Daten des angemeldeten Benutzers.
    return {
    user: {
        id: locals.user.id,
        username: locals.user.username,
        email: locals.user.email,
        phone_number: locals.user.phone_number,
        role: locals.user.role,
        // Übergibt das gespeicherte Profilbild an die Seite.
        profile_image: locals.user.profile_image
    }
};
}

export const actions = {
    // Die update-Aktion verarbeitet das Formular zum Aktualisieren des Profils.
    // request enthält die Formulardaten, locals enthält den angemeldeten Benutzer.
    update: async ({ request, locals }) => {

        // Prüft, ob der Benutzer angemeldet ist.
        if (!locals.user) {
            throw redirect(303, '/login');
        }

        // Liest die eingegebenen Daten aus dem Formular.
        const formData = await request.formData();
        
        // Bereitet die Eingaben für die Speicherung vor.
        const username = String(formData.get('username') ?? '').trim();
        const email = String(formData.get('email') ?? '').trim().toLowerCase();
        const phoneNumber = String(formData.get('phone_number') ?? '').trim();

        // Speichert die eingegebenen Daten für den Fehlerfall.
        const values = { username, email, phoneNumber };
    
        // Prüft, ob die Pflichtfelder ausgefüllt sind.
        if (!username || !email) {
           return fail(400, { error: m.profile_error_required(), values });
        }

        // Prüft die Mindestlänge des Benutzernamens.
        if (username.length < 3) {
            return fail(400, { error: m.profile_error_username_length(), values });
        }

        // Prüft, ob der Benutzername Leerzeichen enthält.
        if (username.includes(' ')) {
           return fail(400, { error: m.profile_error_username_spaces(), values });
        }

        // Teilt die E-Mail-Adresse am @-Zeichen.
        const emailParts = email.split('@');

        // Prüft den Aufbau der E-Mail-Adresse.
        if (
            emailParts.length !== 2 ||
            !emailParts[0] ||
            !emailParts[1].includes('.') ||
            emailParts[1].startsWith('.') ||
            emailParts[1].endsWith('.') ||
            emailParts[1].includes('..') ||
            email.includes(' ')
        ) {
            return fail(400, { error: m.profile_error_email(), values });
        }

         // Prüft die maximale Länge der Telefonnummer.
        if (phoneNumber.length > 25) {
          return fail(400, { error: m.profile_error_phone_length(), values });
        }

        // Erlaubt nur Zahlen und typische Telefonzeichen.
        const allowedCharacters = '0123456789+()- ';

        for (const character of phoneNumber) {
            if (!allowedCharacters.includes(character)) {
               return fail(400, { error: m.profile_error_phone(), values });
            }
        }

        // Prüft, ob die Telefonnummer mindestens eine Ziffer enthält.
        if (phoneNumber && !Array.from(phoneNumber).some(character => '0123456789'.includes(character))) {
           return fail(400, { error: m.profile_error_phone(), values });
        }

        try {
            // Prüft, ob Benutzername oder E-Mail schon existieren.
            const [existingUsers] = await pool.execute(
                `SELECT id FROM users
                WHERE (username = ? OR email = ?) AND id != ?`,
                [username, email, locals.user.id]
            );

            // Verhindert doppelte Daten.
            if (existingUsers.length > 0) {
                return fail(400, { error: m.profile_error_duplicate(), values });
            }

            // Aktualisiert die Benutzerdaten in der Datenbank.
            await pool.execute(
                `UPDATE users
                SET username = ?, email = ?, phone_number = ?
                WHERE id = ?`,
                [username, email, phoneNumber, locals.user.id]
            );

            // Gibt eine Erfolgsmeldung zurück.
            return { success: true };

        } catch (error) {
            // Prüft, ob ein doppelter Eintrag vorliegt.
            if (error.code === 'ER_DUP_ENTRY') {
              return fail(400, { error: m.profile_error_duplicate(), values });
            }

            // Gibt bei einem Datenbankfehler eine Fehlermeldung zurück.
            return fail(500, { error: m.profile_error_update(), values });
        }
    },


    // Lädt ein Profilfoto hoch.
    uploadPhoto: async ({ request, locals }) => {

        // Prüft, ob der Benutzer angemeldet ist.
        if (!locals.user) {
            throw redirect(303, '/login');
        }

        // Liest das Foto aus dem Formular.
        const formData = await request.formData();
        const photo = formData.get('photo');

        // Prüft, ob eine Datei ausgewählt wurde.
        if (!(photo instanceof File) || photo.size === 0) {
            return fail(400, { photoError: m.profile_error_photo_empty() });
        }

        // Erlaubt nur JPG und PNG.
        if (!['image/jpeg', 'image/png'].includes(photo.type)) {
          return fail(400, { photoError: m.profile_error_photo_type() });
        }

        // Prüft die maximale Größe von 2 MB.
        if (photo.size > 2 * 1024 * 1024) {
           return fail(400, { photoError: m.profile_error_photo_size() });
        }

        // Bestimmt die Dateiendung.
        const extension = photo.type === 'image/png' ? 'png' : 'jpg';

            try {
            // Speichert das Foto in Vercel Blob.
            const blob = await put(`profiles/${locals.user.id}.${extension}`, photo, {
                access: 'public',
                addRandomSuffix: true,
                token: BLOB_READ_WRITE_TOKEN
            });

            // Speichert die Foto-URL in der Datenbank.
            await pool.execute(
                'UPDATE users SET profile_image = ? WHERE id = ?',
                [blob.url, locals.user.id]
            );

            // Gibt die URL des Fotos zurück.
            return { photoUrl: blob.url };

        } catch {
            // Gibt bei einem Fehler eine Fehlermeldung zurück.
            return fail(500, { photoError: m.profile_error_photo_upload() });
        }
    }
};