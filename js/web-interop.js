/* ================================================================
   LetterLoom - Web Interop
   - Theme-Toggle (Hell / Dunkel), persistiert in localStorage
   - Paddle Checkout (einmaliger Kauf 39 EUR), Konfiguration via Blazor
   - RTL / Culture
   ================================================================ */

window.letterLoom = window.letterLoom || {};

/* ================================================================
   Sprunglinks innerhalb derselben Seite (z. B. "letterloom#faq")
   ----------------------------------------------------------------
   Wegen <base href> zeigen relative Hash-Links auf einen Pfad.
   Blazors Router aktualisiert dann nur die URL, scrollt aber nicht.
   Daher in der Capture-Phase abfangen, bevor Blazor den Klick sieht.
   ================================================================ */
window.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;

    var a = e.target && e.target.closest ? e.target.closest('a[href*="#"]') : null;
    if (!a || a.target === '_blank') return;

    var url = new URL(a.href, document.baseURI);
    if (!url.hash || url.origin !== location.origin || url.pathname !== location.pathname) return;

    var el = document.getElementById(decodeURIComponent(url.hash.substring(1)));
    if (!el) return;

    e.preventDefault();
    e.stopPropagation();
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(history.state, '', url.href);
}, true);

/* ================================================================
   Sprungziel nach einem Seitenwechsel (z. B. Startseite -> "medialoom#video")
   und beim ersten Laden einer Adresse mit #anker
   ----------------------------------------------------------------
   Blazor scrollt nach einem Seitenwechsel nur nach oben und kennt den Anker nicht; beim ersten Laden sucht
   der Browser den Anker, bevor Blazor die Seite gerendert hat. Aufruf aus ScrollToFragment.razor nach dem
   Rendern: wartet, bis das Element da ist, und korrigiert die Position, solange Bilder und Inhalte darüber
   noch die Höhe ändern - bis der Besucher selbst scrollt.
   ================================================================ */
window.letterLoom.scrollToFragment = function () {
    var id = decodeURIComponent((location.hash || '').substring(1));
    if (!id) return;

    var start = performance.now();
    var userScrolled = false;
    var stopEvents = ['wheel', 'touchstart', 'keydown', 'mousedown'];
    var onUser = function () { userScrolled = true; };
    stopEvents.forEach(function (n) { window.addEventListener(n, onUser, { passive: true, once: true }); });

    var cleanup = function () {
        stopEvents.forEach(function (n) { window.removeEventListener(n, onUser); });
    };

    var tick = function () {
        if (userScrolled || decodeURIComponent(location.hash.substring(1)) !== id) return cleanup();

        var el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });

        // Bis 1,5 s nach dem Finden nachführen (Layout-Verschiebungen), höchstens 4 s auf das Element warten.
        var elapsed = performance.now() - start;
        if (elapsed < (el ? 1500 : 4000)) requestAnimationFrame(tick);
        else cleanup();
    };

    requestAnimationFrame(tick);
};

/* ================================================================
   Theme
   ================================================================ */

/**
 * Liefert das aktuell aktive Theme ("light" | "dark").
 */
window.letterLoom.getTheme = function () {
    return document.documentElement.getAttribute('data-theme') || 'light';
};

/**
 * Wechselt zwischen Hell und Dunkel.
 * Setzt data-theme (unsere CSS-Tokens) und data-bs-theme (Bootstrap),
 * aktualisiert color-scheme und speichert die Wahl in localStorage.
 *
 * @returns {string} Das neue Theme ("light" | "dark").
 */
window.letterLoom.toggleTheme = function () {
    var current = document.documentElement.getAttribute('data-theme') || 'light';
    var next = current === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', next);
    document.documentElement.setAttribute('data-bs-theme', next);
    document.documentElement.style.colorScheme = next;

    try {
        localStorage.setItem('letterloom-theme', next);
    } catch (e) {
        // localStorage kann z. B. im privaten Modus gesperrt sein - ignorieren.
    }

    return next;
};

/* ================================================================
   Paddle Checkout (v2 / Paddle Billing)
   ----------------------------------------------------------------
   Die Konfiguration kommt aus Blazor (wwwroot/appsettings.json) -
   keine hartkodierten Seller-ID / Token / Price-ID mehr in JS.

   Paddle.js wird erst beim ersten Klick auf "Kaufen" geladen, nicht in
   index.html: so erhält Paddle nur bei einem Kaufversuch eine Anfrage,
   und der Start der Seite wartet nicht auf cdn.paddle.com.

   Aufruf aus C# (liefert ein Promise<boolean>):
     letterLoom.openCheckout({
         sellerId:    12345,
         clientToken: "live_...",
         priceId:     "pri_...",
         product:     "letterloom",  // Slug, bestimmt den Inhalt der Danke-Seite
         environment: "sandbox" | "production",
         messages:    { loadFailed, notAvailable, openFailed }  // übersetzt aus C#
     })
   ================================================================ */

// Eigener Gültigkeitsbereich: nur letterLoom.openCheckout ist öffentlich.
(function () {
    const paddleScriptUrl = 'https://cdn.paddle.com/paddle/v2/paddle.js';
    const paddleLoadTimeoutMs = 15000;
    let paddleScript = null;
    let checkoutBusy = false;

    /**
     * Lädt Paddle.js einmal nach. true, sobald window.Paddle da ist; false bei Fehler oder nach
     * paddleLoadTimeoutMs. Nach einem Fehler wird das Skript-Element entfernt, damit der nächste
     * Klick es erneut versucht; ein noch ladendes Skript wird nicht doppelt eingefügt.
     */
    function loadPaddle() {
        return new Promise(function (resolve) {
            if (typeof Paddle !== 'undefined') {
                resolve(true);
                return;
            }

            if (!paddleScript) {
                const created = document.createElement('script');
                created.src = paddleScriptUrl;
                created.async = true;
                const discard = function () {
                    created.remove();
                    if (paddleScript === created) paddleScript = null;
                };
                created.addEventListener('error', discard);
                created.addEventListener('load', function () {
                    if (typeof Paddle === 'undefined') discard();
                });
                paddleScript = created;
                document.head.appendChild(created);
            }

            const script = paddleScript;
            const finish = function (ok) {
                clearTimeout(timer);
                script.removeEventListener('load', onLoad);
                script.removeEventListener('error', onError);
                resolve(ok);
            };
            const onLoad = function () { finish(typeof Paddle !== 'undefined'); };
            const onError = function () { finish(false); };
            const timer = setTimeout(function () { finish(false); }, paddleLoadTimeoutMs);
            script.addEventListener('load', onLoad);
            script.addEventListener('error', onError);
        });
    }

    /**
     * Initialisiert Paddle.js einmal pro Seite (Checkout und Preisabfrage teilen sich das).
     * false, wenn die geladene Paddle.js-API nicht erkannt wird.
     */
    function initPaddle(config) {
        // Paddle v2 (Paddle Billing): Initialize mit Client-Token
        if (typeof Paddle.Initialize === 'function') {
            // Nur einmal pro Seite erlaubt; spätere Aufrufe nutzen die bestehende Initialisierung.
            if (!Paddle.Initialized) {
                // Die Umgebung gehört nicht in Initialize. Ohne diesen Aufruf ist immer "production" aktiv.
                if (config.environment !== 'production') {
                    Paddle.Environment.set('sandbox');
                }
                Paddle.Initialize({ token: config.clientToken });
            }
            return true;
        }

        if (typeof Paddle.Setup === 'function') {
            // Fallback für ältere Paddle.js-Versionen (Classic)
            Paddle.Setup({ seller: config.sellerId, token: config.clientToken });
            return true;
        }

        console.error('[LetterLoom] Paddle.js API nicht erkannt.');
        return false;
    }

    /**
     * Preis in der Landeswährung des Besuchers (Paddle ermittelt das Land über die IP-Adresse), formatiert
     * inklusive Steuern, z. B. "39,00 €" oder "$39.00". null, wenn Paddle.js nicht lädt oder die Abfrage scheitert;
     * die Seite zeigt dann den Basispreis. Nur die Preisseiten rufen das auf (Datenschutzerklärung, Abschnitt Paddle).
     *
     *   letterLoom.getLocalizedPrice({ sellerId, clientToken, priceId, environment })
     */
    window.letterLoom.getLocalizedPrice = async function (config) {
        if (!config || !config.clientToken || !config.priceId) return null;
        if (!await loadPaddle()) return null;

        try {
            if (!initPaddle(config) || typeof Paddle.PricePreview !== 'function') return null;

            const result = await Paddle.PricePreview({ items: [{ priceId: config.priceId, quantity: 1 }] });
            const totals = result?.data?.details?.lineItems?.[0]?.formattedTotals;
            return totals?.total || null;
        } catch (e) {
            console.warn('[LetterLoom] Paddle price preview failed:', e);
            return null;
        }
    };

    /**
     * Seite /pay (Default payment link in Paddle): Paddle.js laden und initialisieren. Steht ?_ptxn=txn_... in der
     * Adresse, öffnet Paddle.Initialize den Checkout für diese Transaktion selbst. false, wenn Paddle.js nicht lädt.
     *
     *   letterLoom.openPaymentLink({ sellerId, clientToken, environment })
     */
    window.letterLoom.openPaymentLink = async function (config) {
        if (!config || !config.clientToken) return false;
        if (!await loadPaddle()) return false;

        try {
            return initPaddle(config);
        } catch (e) {
            console.error('[LetterLoom] Paddle payment link failed:', e);
            return false;
        }
    };

    window.letterLoom.openCheckout = async function (config) {
        // Während Paddle.js lädt, öffnet ein zweiter Klick keinen zweiten Checkout.
        if (checkoutBusy) return false;

        checkoutBusy = true;
        try {
            return await openCheckoutCore(config);
        } finally {
            checkoutBusy = false;
        }
    };

    async function openCheckoutCore(config) {
        const messages = config?.messages ?? {};

        if (!config || !config.clientToken || !config.priceId) {
            console.error('[LetterLoom] Paddle config incomplete:', config);
            alert(messages.notAvailable);
            return false;
        }

        if (!await loadPaddle()) {
            alert(messages.loadFailed);
            return false;
        }

        try {
            if (!initPaddle(config)) {
                alert(messages.openFailed);
                return false;
            }

            Paddle.Checkout.open({
                items: [{ priceId: config.priceId, quantity: 1 }],
                settings: {
                    // Relativ zu <base href>, damit es auch unter einem Unterpfad
                    // (GitHub Pages: /letterloom/) funktioniert.
                    successUrl: new URL('purchase/success', document.baseURI).href +
                        '?product=' + encodeURIComponent(config.product || '')
                }
            });

            return true;
        } catch (e) {
            console.error('[LetterLoom] Paddle checkout failed:', e);
            alert(messages.openFailed);
            return false;
        }
    }
})();

/* ================================================================
   RTL / Culture
   ================================================================ */

/**
 * Setzt Sprache und Richtung der Seite und persistiert die Kultur in
 * localStorage (bewusste Auswahl über den LanguagePicker).
 *
 * @param {string} lang  BCP-47-Kulturcode (z. B. "de", "en", "ar").
 * @param {string} dir   "ltr" oder "rtl".
 */
window.letterLoom.setCulture = function (lang, dir) {
    window.letterLoom.applyCulture(lang, dir);
    try { localStorage.setItem('letterloom-culture', lang || ''); } catch (e) { }
};

/**
 * Bevorzugte Sprachen des Browsers in Reihenfolge (navigator.languages),
 * Fallback navigator.language. Leeres Array, wenn nichts bekannt ist.
 */
window.letterLoom.getBrowserLanguages = function () {
    var langs = navigator.languages && navigator.languages.length
        ? Array.prototype.slice.call(navigator.languages)
        : (navigator.language ? [navigator.language] : []);
    return langs.filter(function (l) { return typeof l === 'string' && l.length > 0; });
};

/**
 * Setzt Sprache und Richtung der Seite, OHNE zu speichern (z. B. für die
 * automatisch erkannte Browsersprache).
 * Tauscht das Bootstrap-Stylesheet zwischen LTR- und RTL-Variante.
 *
 * @param {string} lang  BCP-47-Kulturcode (z. B. "de", "en", "ar").
 * @param {string} dir   "ltr" oder "rtl".
 */
window.letterLoom.applyCulture = function (lang, dir) {
    dir = (dir || 'ltr').toLowerCase() === 'rtl' ? 'rtl' : 'ltr';

    if (lang) document.documentElement.lang = lang;
    document.documentElement.dir = dir;

    var link = document.getElementById('bootstrap-css');
    if (link) {
        var href = link.getAttribute('href') || '';
        var next;

        if (dir === 'rtl') {
            next = href.indexOf('.rtl.') >= 0
                ? href
                : href.replace('bootstrap.min.css', 'bootstrap.rtl.min.css');
        } else {
            next = href.indexOf('.rtl.') < 0
                ? href
                : href.replace('bootstrap.rtl.min.css', 'bootstrap.min.css');
        }

        if (next !== href) link.setAttribute('href', next);
    }
};

/**
 * Liefert die aktuell aktive Kultur.
 * Reihenfolge: localStorage -> <html lang> -> "en".
 */
window.letterLoom.getCulture = function () {
    try {
        var stored = localStorage.getItem('letterloom-culture');
        if (stored) return stored;
    } catch (e) { }

    return document.documentElement.lang || 'en';
};

/**
 * Liefert true, wenn die Seite aktuell RTL ist.
 */
window.letterLoom.isRtl = function () {
    return document.documentElement.dir === 'rtl';
};

/**
 * Erzwingt einen vollständigen Reload - genutzt vom Dev-Language-Switcher,
 * damit HTML lang/dir, Bootstrap-Stylesheet und Lokalisierung sauber neu
 * angewendet werden.
 */
window.letterLoom.reload = function () {
    location.reload();
};

/**
 * Sprache aus der Adresse (/de/letterloom), vom Skript im Kopf von index.html erkannt; sonst leer.
 */
window.letterLoom.getUrlCulture = function () {
    return window.letterLoomUrlCulture || '';
};

/**
 * Lädt die aktuelle Seite unter der Adresse einer Sprache: /fr/letterloom, Englisch ohne Präfix (/letterloom).
 * Ein voller Ladevorgang ist nötig, weil Program.cs die Kultur und index.html das <base> nur beim Start setzen.
 *
 * @param {string}  lang     Unterstützter Sprachcode (z. B. "fr", "pt-BR", "en").
 * @param {boolean} replace  true: aktuellen Verlaufseintrag ersetzen (automatische Umleitung), sonst neuer Eintrag.
 */
window.letterLoom.openInLanguage = function (lang, replace) {
    var prefix = window.letterLoomUrlPrefix || '';
    var path = location.pathname.slice(prefix.length) || '/';
    var code = (lang || '').toLowerCase();
    var target = (code && code !== 'en' ? '/' + code : '') + path + location.search + location.hash;
    if (replace) location.replace(target);
    else location.assign(target);
};

window.letterLoom.getStoredCulture = function () {
    try {
        return localStorage.getItem('letterloom-culture') || '';
    } catch (e) {
        return '';
    }
};

/**
 * Öffnet bzw. schließt ein <dialog> modal (Vollansicht der Screenshots).
 */
window.letterLoom.openDialog = function (dialog) {
    if (dialog && !dialog.open) dialog.showModal();
};

window.letterLoom.closeDialog = function (dialog) {
    dialog?.close();
};
