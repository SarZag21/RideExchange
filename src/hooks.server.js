import { validateSession } from '$lib/server/auth.js';
import { redirect, error } from '@sveltejs/kit';

// Diese Funktion wird bei jeder Anfrage an den Server ausgeführt.
// event enthält die Daten der Anfrage.
// resolve sorgt dafür, dass die Anfrage weiterbearbeitet wird.
export async function handle({ event, resolve }) {
     // Holt die Session-ID aus dem Cookie im Browser.
    const sessionId = event.cookies.get('session');

    // Prüft mit der Session-ID, ob der Benutzer angemeldet ist.
    // Wenn die Session gültig ist, bekommt man die Benutzerdaten.
    // Sonst ist das Ergebnis null.
    const user = await validateSession(sessionId);
    // Speichert die Benutzerdaten in event.locals.user.
    // Andere Server-Dateien können diese Daten dann verwenden.
    event.locals.user = user;
    // Schützt alle Routen des Adminbereichs.
    if (
        event.route.id === '/admin' ||
        event.route.id?.startsWith('/admin/')
    ) {
        // Leitet nicht angemeldete Benutzer zum Login weiter.
        if (!user) {
            redirect(303, '/login');
        }

        // Erlaubt nur Administratoren den Zugriff.
        if (user.role !== 'admin') {
            error(403, 'Access denied.');
        }
    }
    // Lässt den Server die Anfrage weiterbearbeiten.
    // return gibt die Antwort zurück.
    return resolve(event);
}