# LetterLoom.Web (Blazor WebAssembly, statisch)

Rein clientseitige Website ohne eigenes Backend: die Emineo-Portfolio-Seite unter https://emineo-net.com/.
**Seit 29.12.2026 ohne LetterLoom:** Paddle hat die Domain wegen „Creative Generative AI“ abgelehnt, deshalb verkauft die
Seite nur MediaLoom. Stand mit LetterLoom: Branch `backup/mit-letterloom`. LetterLoom-Texte bleiben in den resx-Dateien
(RclShared), `downloads.json` bleibt für die Update-Prüfung installierter LetterLoom-Versionen. Ohne Rücksprache keine
LetterLoom-Inhalte (Seiten, Links, Rechtstexte, KI-Textgenerierung) wieder einbauen.
Ebenso vorerst ausgeblendet: die Open-Source-Werkzeuge (Seiten `/opensource...` entfernt, nicht in
`ProductCatalog.All`, keine Links), damit die Seite für Paddle eine reine MediaLoom-Seite ist. Wiederherstellen aus dem Branch.
Die Startseite ist die MediaLoom-Seite (`MediaLoomHome`, Routen `/` und `/medialoom`), `/pricing` die MediaLoom-Preisseite
(auch `/medialoom/pricing`). Die zweiten Adressen bleiben für Links aus der App; `ALIASES` in `static-pages.py` setzt ihren
Canonical auf die Hauptadresse. `/pricing` ist bei Paddle als Preisseite hinterlegt: nicht umbenennen.
Deployment über `.github/workflows/deploy.yml` (Publish → Branch `gh-pages`, `<base href="/">`).
Links immer relativ zur Base schreiben (`contact`, nicht `/contact`): Auf Sprachadressen (`/de/letterloom`) setzt
`index.html` die Base vor dem Start von .NET auf `/de/`, so bleiben Links in der Sprache. Dateien (`/img/...`,
`/video/...`, `/downloads/...`) dagegen immer ab der Wurzel, sie liegen nur einmal dort; `HttpClient` hat deshalb die
Wurzel als BaseAddress. Installer (*.exe) werden nicht mit deployt, sondern über GitHub Releases verlinkt
(`wwwroot/downloads/downloads.json` mit absoluten URLs). GitHub Pages kennt keine `_headers`/`_redirects`
(Cloudflare); Unterseiten liefert `.github/scripts/static-pages.py` als echte Dateien aus.

**SEO:** `static-pages.py` schreibt jede Route in jeder Sprache (`/de/letterloom/`) mit dem Titel aus `<PageTitle>` und der
Beschreibung aus `DESCRIPTIONS` im Skript; danach füllt `.github/scripts/prerender.py` (Playwright) jede Seite mit dem von
Blazor gerenderten Inhalt. Neue Seite: Eintrag in `DESCRIPTIONS` (resx-Schlüssel, möglichst ein sichtbarer Satz der Seite),
`<PageTitle>` nur mit Text und `@Loc["..."]`. Seiten aus RclShared kommen über `SHARED_PAGES` dazu. Inhalt, der vom Besucher
abhängt (gespeicherte Daten, Query-Parameter), erst in `OnAfterRender` setzen oder die Route in `SKIP` von `prerender.py`
eintragen. `data-not-found` in `NotFound.razor` nicht entfernen.

## Regeln

- **Alles in `wwwroot` und jede Konfiguration ist öffentlich.** Keine Secrets, nur öffentliche Werte wie den
  Paddle Client-Token. Serverlogik (Paddle-Webhooks, Lizenzausstellung, Mailversand) liegt in Supabase, Code im Repo
  MediaLoom unter `supabase/` (siehe Regel „Lizenzen“).
- **DI** in `Program.cs`: `HttpClient` scoped mit der Wurzel der Site als BaseAddress. Services in `Services/`, Settings-Records
  in `Model/` (Namespace `LetterLoom.Web.Models`).
- **Externe Dienste:** Kontaktformular über Formspree (`HttpContactFormService`, implementiert
  `RclShared.Services.IContactFormService`). Checkout über Paddle.js und `wwwroot/js/web-interop.js`
  (`PaddleCheckoutService`). Paddle.js lädt `letterLoom.openCheckout` erst beim ersten Kaufklick nach; kein
  `<script>` für Paddle in `index.html` (Datenschutz, schnellerer Start). Einzige Ausnahme ist die Preisseite
  `MediaLoomPricing`: Sie holt in `OnAfterRenderAsync` über `GetLocalizedPriceAsync`
  (`letterLoom.getLocalizedPrice`, Paddle `PricePreview`) den Preis in der Landeswährung, sonst zeigt sie den Basispreis.
  Alle anderen Seiten zeigen fest „EUR 39“ mit Hinweis auf die Landeswährung im Checkout und laden Paddle nicht. Das muss
  zum Abschnitt Paddle in `PrivacyPolicy.razor` passen. Beim Vorrendern sind externe Hosts gesperrt, dort steht der Basispreis.
  `/pay` ist der Default payment link in Paddle (Checkout settings): Paddle hängt `?_ptxn=txn_...` an, die Seite lädt
  Paddle.js nur dann (`letterLoom.openPaymentLink`), und `Paddle.Initialize` öffnet den Checkout selbst. Nicht
  vorgerendert (`SKIP` in `prerender.py`), nicht in der Sitemap (`noindex` in `static-pages.py`).
- **Kultur** wird vor `RunAsync` bestimmt: Sprache aus der Adresse (`/de/...`), sonst gespeicherte Wahl aus dem `LanguagePicker` im Header
  (`letterLoom.getStoredCulture`), sonst die erste per `AppLocales.Match` unterstützte Browsersprache
  (`letterLoom.getBrowserLanguages`), sonst `AppLocales.DefaultCulture`. Erkannte Sprachen werden nicht gespeichert
  (`applyCulture` statt `setCulture`). Die Adresse nennt immer die gezeigte Sprache (Englisch ohne Präfix): passt sie nicht,
  leitet `Program.cs` über `letterLoom.openInLanguage` um; der Sprachwechsel lädt die Seite unter der neuen Adresse. Neue Sprachen nur in `AppLocales.SupportedLanguages` eintragen; abweichende
  Browser-Codes (`no`, `fil`, `zh-TW` …) über `AppLocales.Aliases`. Neue JS-Funktionen gehören in den
  `letterLoom`-Namespace in `web-interop.js`.
- **Rechtstexte** (`Components/Pages/Legal`) liegen nur hier; die Desktop-Apps verlinken auf `/legal/...`
  (`RclShared/LegalLinks.cs`). Routen deshalb nicht umbenennen.
- **Texte:** `Loc[...]` aus `RclShared` (Repo `Shared`, muss als Nachbarordner ausgecheckt sein). Keine eigene resx in diesem Projekt.
- **Kein Service Worker:** Die Seite ist keine PWA (kein Manifest, kein Offline-Cache, keine Registrierung).
  `wwwroot/service-worker.js` meldet nur Service Worker ab, die Browser früher registriert haben, und löscht deren Cache.
  Datei nicht löschen und keinen `fetch`-Handler hinzufügen.
- **Besucherzähler:** `wwwroot/js/visits.js` zählt Blazor-Seiten und Blog selbst, ohne Drittanbieter und ohne Cookies, über die
  Supabase-Function `site-visits` (Repo MediaLoom, `supabase/functions/site-visits`, Tabelle `supabase/site_visits.sql`). Gespeichert
  werden nur Tageswerte je Seite, Herkunfts-Host und Kampagne. Die Adresse steht nur in `visits.js`; leer ist der Zähler aus.
  MediaLoomPromo liest sie aus der Zeile `var endpoint = '...'`. Was gesendet und gespeichert wird, muss zum Abschnitt
  „Website Statistics“ in `PrivacyPolicy.razor` passen. Beschreibung, Einrichtung und Auswertung: `CounterReadme.md`.
- **Blog:** `/blog/...` sind fertige HTML-Seiten, die `.github/scripts/blog.py` beim Deploy aus `blog/` (Repo-Wurzel) erzeugt.
  Blazor kennt diese Routen nicht: Links dorthin brauchen `target="_top"`. Beim lokalen Start gibt es den Blog nicht.
- **Downloads:** `wwwroot/downloads/downloads.json` (LetterLoom, nur noch für die Update-Prüfung installierter Versionen,
  nirgends verlinkt). MediaLoom nutzt `wwwroot/downloads/medialoom.json` (Tag `smartmediaorganizer-v<Version>`,
  optional Feld `offlinePack`). Solange `setup` leer ist, bleibt der Download-Button deaktiviert.
- **Checkout:** PriceId je Produkt in `Paddle:PriceIds`, Schlüssel ist `Product.Slug`.
- **Paddle-Werte:** `wwwroot/appsettings.json`. Werte mit `REPLACE_ME` sind Platzhalter (TODO); solange ClientToken oder
  PriceId einer ist, bleibt der Kaufknopf deaktiviert. Sandbox wird in `web-interop.js` über `Paddle.Environment.set` gewählt.
- **Nach dem Kauf:** `purchase/success?product=<Slug>`, Anleitung unter `<PageUrl>/activate`.
- **Lizenzen:** Beide Functions liegen im Repo MediaLoom unter `supabase/functions/` und teilen
  `_shared/license-webhook.ts`: `smo-paddle-webhook` (Tabelle `smo_licenses`) und `paddle-webhook` für LetterLoom (Tabelle
  `licenses`). Anleitung je App im Release-Tool, Tab Lizenz. Nach dem Kauf schickt die Function den Schlüssel per E-Mail per
  SMTP über ein Postfach bei Beget (Absender `licenses@emineo-net.com`, englisch); scheitert das, wiederholt Paddle, zuletzt Versand von Hand. Texte
  daher „meist innerhalb weniger Minuten“, nie „sofort“ und nie Paddle als Absender. Was dabei mit Daten passiert, steht in
  `PrivacyPolicy.razor`, Abschnitt 5, und muss zum Code passen. Kauf- und Aktivierungstexte sind für beide Apps gleich;
  Schlüssel beginnen mit `llv1.`, in der App unter "License" in der Seitenleiste.
