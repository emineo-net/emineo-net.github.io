namespace NetAi.LetterLoom.Web.Models;

/// <summary>
///     Bevorzugte Sprachen des Browsers (navigator.languages), einmal in
///     <c>Program.Main</c> vor <c>RunAsync</c> gelesen. Singleton, damit der
///     LanguagePicker ohne eigenen JS-Aufruf und ohne Nach-Render darauf zugreifen kann.
/// </summary>
public sealed class BrowserLanguages
{
    /// <summary>Rohe BCP-47-Codes in Präferenzreihenfolge, ggf. leer.</summary>
    public IReadOnlyList<string> Codes { get; set; } = [];
}
