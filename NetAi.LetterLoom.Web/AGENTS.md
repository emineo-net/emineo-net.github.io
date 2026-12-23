# NetAi.LetterLoom.Web (Blazor WebAssembly, statisch)

Rein clientseitige PWA ohne eigenes Backend: die NetAi-Portfolio-Seite unter https://emineo-net.github.io/.
Deployment über `.github/workflows/deploy.yml` (Publish → Branch `gh-pages`, `<base href="/">`).
Links immer relativ zur Base schreiben (`contact`, nicht `/contact`), damit ein späterer Unterpfad oder eine
eigene Domain nichts bricht. Installer (*.exe) werden nicht mit deployt, sondern über GitHub Releases verlinkt
(`wwwroot/downloads/downloads.json` mit absoluten URLs). `build.sh`, `_headers` und `_redirects` stammen aus der
früheren Cloudflare-Variante und werden von GitHub Pages ignoriert.

## Regeln

- **Alles in `wwwroot` und jede Konfiguration ist öffentlich.** Keine Secrets, nur öffentliche Werte wie den
  Paddle Client-Token. Serverlogik (Paddle-Webhook, Lizenzausstellung) liegt in Supabase, siehe
  `PADDLESUPABASESETUP.md`.
- **DI** in `Program.cs`: `HttpClient` scoped mit BaseAddress der Site. Services in `Services/`, Settings-Records
  in `Model/` (Namespace `NetAi.LetterLoom.Web.Models`).
- **Externe Dienste:** Kontaktformular über Formspree (`HttpContactFormService`, implementiert
  `RclShared.Services.IContactFormService`). Checkout über Paddle.js und `wwwroot/js/web-interop.js`
  (`PaddleCheckoutService`).
- **Kultur** wird vor `RunAsync` bestimmt: gespeicherte Wahl aus dem `LanguagePicker` im Header
  (`letterLoom.getStoredCulture`), sonst die erste per `AppLocales.Match` unterstützte Browsersprache
  (`letterLoom.getBrowserLanguages`), sonst `AppLocales.DefaultCulture`. Erkannte Sprachen werden nicht gespeichert
  (`applyCulture` statt `setCulture`). Neue Sprachen nur in `AppLocales.SupportedLanguages` eintragen; abweichende
  Browser-Codes (`no`, `fil`, `zh-TW` …) über `AppLocales.Aliases`. Neue JS-Funktionen gehören in den
  `letterLoom`-Namespace in `web-interop.js`.
- **Rechtstexte** (`Components/Pages/Legal`) liegen nur hier; die Desktop-Apps verlinken auf `/legal/...`
  (`RclShared/LegalLinks.cs`). Routen deshalb nicht umbenennen.
- **Texte:** `Loc[...]` aus `RclShared` (Repo `Shared`, muss als Nachbarordner ausgecheckt sein). Keine eigene resx in diesem Projekt.
- **PWA:** Bei Änderungen an Caching/Routing `service-worker.published.js`, `wwwroot/_headers` und
  `_redirects` gemeinsam betrachten. `build.sh` überschreibt `_headers`/`_redirects` im Output.
- **Besucherzähler:** `wwwroot/js/visits.js` (GoatCounter, ohne Cookies) zählt Blazor-Seiten und Blog. Die Kennung steht nur dort;
  mit `REPLACE_ME` ist der Zähler aus. SmartMediaPromo (Repo SmartMediaOrganizer) liest die Kennung aus der Zeile `var site = '...'`.
  Was gesendet wird, muss zum Abschnitt „Website Statistics“ in `PrivacyPolicy.razor` passen.
- **Blog:** `/blog/...` sind fertige HTML-Seiten, die `.github/scripts/blog.py` beim Deploy aus `blog/` (Repo-Wurzel) erzeugt.
  Blazor kennt diese Routen nicht: Links dorthin brauchen `target="_top"`, und `service-worker.published.js` nimmt `/blog`
  von der Umleitung auf `index.html` aus. Beim lokalen Start gibt es den Blog nicht.
- **Downloads:** `wwwroot/downloads/downloads.json` zeigt auf die Assets des GitHub-Release
  `letterloom-v<Version>` in `emineo-net/emineo-net.github.io`. Bei neuer `<Version>` in `NetAi.LetterLoom.csproj`:
  Release mit Tag `letterloom-v<Version>` anlegen, beide Installer hochladen, URLs und `version` hier anpassen.
  SmartMediaOrganizer nutzt `wwwroot/downloads/smartmediaorganizer.json` (Tag `smartmediaorganizer-v<Version>`,
  optional Feld `offlinePack`). Solange `setup` leer ist, bleibt der Download-Button deaktiviert.
- **Checkout:** PriceId je Produkt in `Paddle:PriceIds`, Schlüssel ist `Product.Slug`.
- **Paddle-Werte:** `wwwroot/appsettings.json`. Werte mit `REPLACE_ME` sind Platzhalter (TODO); solange ClientToken oder
  PriceId einer ist, bleibt der Kaufknopf deaktiviert. Sandbox wird in `web-interop.js` über `Paddle.Environment.set` gewählt.
- **Nach dem Kauf:** `purchase/success?product=<Slug>`, Anleitung unter `<PageUrl>/activate`.
- **SmartMediaOrganizer-Lizenzen:** Function `smo-paddle-webhook`, Tabelle und Schritt-für-Schritt-Guide liegen im Repo
  SmartMediaOrganizer (`supabase/`, Release-Tool → Tab Lizenz). Den Schlüssel verschickt vorerst ein Mensch, daher keine
  Texte wie "sofort per E-Mail".
