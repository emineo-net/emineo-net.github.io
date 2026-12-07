# NetAi.LetterLoom.Web (Blazor WebAssembly, statisch)

Rein clientseitige PWA ohne eigenes Backend, gehostet als statische Seite (Cloudflare Pages, `build.sh`).

## Regeln

- **Alles in `wwwroot` und jede Konfiguration ist öffentlich.** Keine Secrets, nur öffentliche Werte wie den
  Paddle Client-Token. Serverlogik (Paddle-Webhook, Lizenzausstellung) liegt in Supabase, siehe
  `PADDLESUPABASESETUP.md`.
- **DI** in `Program.cs`: `HttpClient` scoped mit BaseAddress der Site. Services in `Services/`, Settings-Records
  in `Model/` (Namespace `NetAi.LetterLoom.Web.Models`).
- **Externe Dienste:** Kontaktformular über Formspree (`HttpContactFormService`, implementiert
  `RclShared.Services.IContactFormService`). Checkout über Paddle.js und `wwwroot/js/web-interop.js`
  (`PaddleCheckoutService`).
- **Kultur** wird vor `RunAsync` aus localStorage gelesen (`letterLoom.getStoredCulture`) und gegen
  `AppLocales` geprüft. Neue JS-Funktionen gehören in den `letterLoom`-Namespace in `web-interop.js`.
- **Texte:** `Loc[...]` aus `RclShared`. Keine eigene resx in diesem Projekt.
- **PWA:** Bei Änderungen an Caching/Routing `service-worker.published.js`, `wwwroot/_headers` und
  `_redirects` gemeinsam betrachten. `build.sh` überschreibt `_headers`/`_redirects` im Output.
- **Downloads:** `wwwroot/downloads/downloads.json` und `version.json` müssen zu den Installer-Dateien und zur
  `<Version>` in `NetAi.LetterLoom.csproj` passen.

## Bekannte Ausnahme / offener Punkt

- Die `Paddle`-Konfiguration liegt in `RclShared/wwwroot/appsettings.json` und wird als
  `_content/RclShared/appsettings.json` ausgeliefert. WASM lädt aber nur `/appsettings.json` dieses Projekts,
  daher bleibt `PaddleSettings` vermutlich auf Default (`IsConfigured == false`). Vor Änderungen am Checkout klären.
