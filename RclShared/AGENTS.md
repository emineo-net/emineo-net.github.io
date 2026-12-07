# RclShared (Razor Class Library)

Wird von der WPF-Hybrid-App **und** von Blazor WebAssembly genutzt (`SupportedPlatform browser`).

## Regeln

- **Plattformneutral bleiben:** keine Referenz auf `NetAi.LetterLoom*`, WPF/Windows-APIs, EF Core,
  Dateisystem- oder Prozesszugriffe. Erlaubt sind nur `LocalizationCatalog` und
  `Microsoft.AspNetCore.Components.Web` / `Microsoft.Extensions.Localization*`.
- **Hostspezifisches Verhalten** über Interfaces in `Services/` abbilden, die jeder Host selbst implementiert
  und registriert. Vorbild ist `IContactFormService`: Desktop nutzt `MailtoContactFormService`, Web nutzt
  `HttpContactFormService`.
- **`Localization/Resources*.resx` ist die einzige Textquelle der Blazor-UI beider Apps.** Keys sind der
  englische Quelltext. Ein neuer Key muss in `Resources.resx` und in jeder Sprachdatei angelegt werden, dabei
  keine doppelten `<data name>`-Einträge erzeugen (prüfen mit `NetAi.LetterLoom/scripts/find-duplicates.ps1`).
- **Neue Sprache:** resx-Datei anlegen, `AppLocales.SupportedLanguages` erweitern, `EmbeddedResource`-Zeile in
  `RclShared.csproj` ergänzen (siehe `ADDNEWRESX.md`). Der Locale-Vorrat liegt in `LocalizationCatalog`
  und wird dort nicht für App-Auswahl gepflegt.
- `Resources.Designer.cs` wird von `PublicResXFileCodeGenerator` (Visual Studio) erzeugt und nicht von Hand
  editiert. Die Komponenten nutzen ohnehin `IStringLocalizer<Resources>` mit String-Keys.

## Bekannte Ausnahmen

- Der Key `Free` ist in allen `Resources*.resx` doppelt (MSB3568-Warnung).
- `Resources.de.resx` und `Resources.it.resx` fehlen hier, obwohl `WpfResources` de/it hat.
  `AppLocales.SupportedLanguagesXXXXXXXXXXXXX` ist eine geparkte Liste und nicht in Gebrauch.
- `Components/Auth/*` und `Components/User/*` haben hartcodierte deutsche Texte, und der API-Aufruf ist nur simuliert (`Task.Delay`).
- `wwwroot/appsettings.json` (Paddle) ist hier fehlplatziert, siehe `NetAi.LetterLoom.Web/CLAUDE.md`.
