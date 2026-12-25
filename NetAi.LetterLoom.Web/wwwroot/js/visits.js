// Besucherzähler über GoatCounter, für die Blazor-Seiten (index.html) und den Blog (.github/scripts/blog.py).
// Eigenes Skript statt count.js: lädt keinen fremden Code und sendet nur Seite, Herkunft und Kampagne, siehe
// Datenschutzseite, Abschnitt "Website Statistics". Änderungen hier dort nachziehen.
(function () {
    'use strict';

    // Kennung aus <Kennung>.goatcounter.com. Solange hier REPLACE_ME steht, wird nichts gezählt.
    // SmartMediaPromo liest die Kennung aus dieser Zeile.
    var site = 'REPLACE_ME';

    if (site === 'REPLACE_ME' || !navigator.sendBeacon || navigator.webdriver || window !== window.parent ||
        /^(localhost|127\.|\[::1\])/.test(location.hostname)) return;

    // Widerspruch per Browser-Einstellung, in der Datenschutzerklärung zugesagt
    if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return;

    var last = null;

    // Alle Sprachfassungen einer Seite zählen zusammen: /de/letterloom/ und /letterloom
    function path() {
        return location.pathname.replace(/^\/[a-z]{2}(?:-[a-z]{2}|-[a-z]{4})?(?=\/|$)/i, '').replace(/\/+$/, '') || '/';
    }

    // Nur die Kampagne, keine anderen Parameter (z. B. Bestellnummern)
    function campaign() {
        var all = new URLSearchParams(location.search), own = new URLSearchParams();
        ['utm_source', 'utm_campaign'].forEach(function (name) {
            if (all.get(name)) own.set(name, all.get(name));
        });
        return own.toString();
    }

    function referrer() {
        try {
            var from = new URL(document.referrer);
            return from.hostname === location.hostname ? '' : from.origin + from.pathname;
        } catch (e) {
            return '';
        }
    }

    function count() {
        var page = path();
        if (page === last) return;

        var data = new URLSearchParams({ p: page, rnd: Math.random().toString(36).slice(2, 7) });
        if (last === null) {
            // Herkunft und Kampagne gehören nur zur ersten Seite des Besuchs
            if (referrer()) data.set('r', referrer());
            if (campaign()) data.set('q', '?' + campaign());
        }
        last = page;
        navigator.sendBeacon('https://' + site + '.goatcounter.com/count?' + data);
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
