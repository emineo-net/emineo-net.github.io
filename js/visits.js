// Eigener Besucherzähler für die Blazor-Seiten (index.html) und den Blog (.github/scripts/blog.py), ohne Drittanbieter.
// Zählt über die Supabase-Function site-visits (Repo MediaLoom, supabase/functions/site-visits) und sendet nur Seite,
// Host der Herkunft und Kampagne. Keine Cookies, nichts im Browser gespeichert. Siehe Datenschutzseite, Abschnitt
// "Website Statistics"; Änderungen hier dort und in der Function nachziehen.
(function () {
    'use strict';

    // Adresse der Function. Leer = Zähler aus. MediaLoomPromo liest die Adresse aus dieser Zeile.
    var endpoint = 'https://lvfvnmbigfzpgxsvqlzn.supabase.co/functions/v1/site-visits';

    if (!endpoint || !navigator.sendBeacon || navigator.webdriver || window !== window.parent ||
        /^(localhost|127\.|\[::1\])/.test(location.hostname)) return;

    // Widerspruch per Browser-Einstellung, in der Datenschutzerklärung zugesagt
    if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return;

    var last = null;

    // Alle Sprachfassungen einer Seite zählen zusammen: /de/letterloom/ und /letterloom
    function path() {
        return location.pathname.replace(/^\/[a-z]{2}(?:-[a-z]{2}|-[a-z]{4})?(?=\/|$)/i, '').replace(/\/+$/, '').toLowerCase() || '/';
    }

    // Nur Host einer fremden Seite, kein Pfad (der kann Suchbegriffe oder Kennungen enthalten)
    function referrer() {
        try {
            var from = new URL(document.referrer);
            return from.hostname === location.hostname ? '' : from.hostname;
        } catch (e) {
            return '';
        }
    }

    function count() {
        var page = path();
        if (page === last) return;

        var data = new URLSearchParams({ p: page });
        if (last === null) {
            // Herkunft und Kampagne gehören nur zur ersten Seite des Besuchs. Nur die Kampagne, keine anderen
            // Parameter (z. B. Bestellnummern)
            var query = new URLSearchParams(location.search);
            if (referrer()) data.set('r', referrer());
            if (query.get('utm_campaign')) data.set('c', query.get('utm_campaign'));
            if (query.get('utm_source')) data.set('s', query.get('utm_source'));
        }
        last = page;
        navigator.sendBeacon(endpoint, data);
    }

    function start() {
        count();
        // Blazor wechselt Seiten ohne Neuladen
        var push = history.pushState;
        history.pushState = function () {
            push.apply(this, arguments);
            count();
        };
        window.addEventListener('popstate', count);
    }

    // Vorgeladene Seiten und Tabs im Hintergrund erst zählen, wenn jemand sie ansieht
    if (document.visibilityState === 'visible') start();
    else document.addEventListener('visibilitychange', start, { once: true });
})();
