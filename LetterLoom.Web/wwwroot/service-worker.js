// Die Seite ist keine PWA und registriert keinen Service Worker (AGENTS.md, Abschnitt "Kein Service Worker").
// Diese Datei bleibt nur zum Aufräumen: Hat ein Browser früher einen Service Worker unter dieser Adresse
// registriert, lädt er beim nächsten Update-Check dieses Skript, löscht dessen Offline-Cache und meldet sich ab.
// Danach kommt alles wieder direkt aus dem Netz. Kein fetch-Handler: Anfragen laufen unverändert durch.
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('offline-cache-')).map(key => caches.delete(key)));
    await self.registration.unregister();
})()));
