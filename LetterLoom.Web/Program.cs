using System.Globalization;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.WebAssembly.Hosting;
using Microsoft.JSInterop;
using LetterLoom.Web.Components;
using LetterLoom.Web.Models;
using LetterLoom.Web.Services;
using RclShared.Localization;
using RclShared.Services;

namespace LetterLoom.Web;

public class Program
{
    public static async Task Main(string[] args)
    {
        var builder = WebAssemblyHostBuilder.CreateDefault(args);

        builder.RootComponents.Add<App>("#app");
        builder.RootComponents.Add<HeadOutlet>("head::after");

        // Root of the site, not BaseAddress: on language addresses the base is /de/, the files are only at the root.
        builder.Services.AddScoped(sp => new HttpClient { BaseAddress = new Uri(new Uri(builder.HostEnvironment.BaseAddress), "/") });
        builder.Services.AddScoped<DownloadService>();

        var paddleSettings = PaddleSettings.FromConfiguration(builder.Configuration.GetSection("Paddle"));

        builder.Services.AddSingleton(paddleSettings);
        builder.Services.AddScoped<PaddleCheckoutService>();

        // Für @inject IStringLocalizer<Resources> Loc in _Imports.razor
        builder.Services.AddLocalization();
        builder.Services.AddScoped<IContactFormService, HttpContactFormService>();

        var browserLanguagePrefs = new BrowserLanguages();
        builder.Services.AddSingleton(browserLanguagePrefs);

        var host = builder.Build();

        // ---------------------------------------------------------------
        // UI-Kultur bestimmen, VOR RunAsync, damit der erste Render schon
        // die richtige IStringLocalizer-Kultur sieht.
        // Reihenfolge: gespeicherte Wahl (LanguagePicker im Header)
        // -> Browsersprachen (navigator.languages) -> AppLocales.DefaultCulture.
        // ---------------------------------------------------------------
        var js = host.Services.GetRequiredService<IJSRuntime>();

        // Sprache aus der Adresse (/de/letterloom) hat Vorrang: Suchmaschinen und geteilte Links zeigen
        // genau diese Sprache. Sie wird nicht gespeichert.
        string? urlCulture = null;
        try
        {
            urlCulture = await js.InvokeAsync<string?>("letterLoom.getUrlCulture");
        }
        catch
        {
            // Wie unten - dann ohne Sprache aus der Adresse.
        }

        string? storedCulture = null;
        try
        {
            storedCulture = await js.InvokeAsync<string?>("letterLoom.getStoredCulture");
        }
        catch
        {
            // JS-Interop noch nicht bereit oder Funktion fehlt - Fallback greift.
        }

        string[]? browserLanguages = null;
        try
        {
            browserLanguages = await js.InvokeAsync<string[]?>("letterLoom.getBrowserLanguages");
        }
        catch
        {
            // Wie oben - dann eben ohne Browsersprachen.
        }

        browserLanguagePrefs.Codes = browserLanguages ?? [];

        var culture = ResolveCulture(urlCulture, storedCulture, browserLanguages);

        // The address must name the language shown (English: no prefix), so links copied from it keep the language.
        // Happens on the first visit to an address without prefix with a browser language other than English, and for
        // unknown prefixes (/xx/, /en/). After the redirect both match, so it cannot loop.
        var shown = AppLocales.Match(culture.Name) ?? "en";
        var expectedPrefix = string.Equals(shown, "en", StringComparison.OrdinalIgnoreCase) ? "" : shown;
        if (!string.Equals(expectedPrefix, urlCulture ?? "", StringComparison.OrdinalIgnoreCase))
        {
            try
            {
                await js.InvokeVoidAsync("letterLoom.openInLanguage", shown, true);
                return;
            }
            catch
            {
                // web-interop.js missing - show the page under its current address.
            }
        }

        CultureInfo.DefaultThreadCurrentCulture = culture;
        CultureInfo.DefaultThreadCurrentUICulture = culture;
        CultureInfo.CurrentCulture = culture;
        CultureInfo.CurrentUICulture = culture;

        // <html lang/dir> und Bootstrap-RTL passend zur ermittelten Kultur setzen,
        // ohne sie zu speichern - gespeichert wird nur eine bewusste Auswahl.
        try
        {
            await js.InvokeVoidAsync("letterLoom.applyCulture", culture.Name, culture.TextInfo.IsRightToLeft ? "rtl" : "ltr");
        }
        catch
        {
            // Nur Kosmetik - Seite funktioniert auch ohne.
        }

        await host.RunAsync();
    }

    /// <summary>
    ///     Liefert die zu verwendende <see cref="CultureInfo" />: Sprache aus der Adresse, sonst gespeicherte Wahl,
    ///     sonst die erste unterstuetzte Browsersprache, sonst der App-Default.
    /// </summary>
    private static CultureInfo ResolveCulture(string? urlCulture, string? storedCulture, IEnumerable<string?>? browserLanguages)
    {
        if (TryCreateSupported(urlCulture) is { } fromUrl)
        {
            return fromUrl;
        }

        if (TryCreateSupported(storedCulture) is { } stored)
        {
            return stored;
        }

        if (browserLanguages is not null)
        {
            foreach (var language in browserLanguages)
            {
                if (TryCreateSupported(language) is { } detected)
                {
                    return detected;
                }
            }
        }

        return CultureInfo.GetCultureInfo(AppLocales.DefaultCulture);
    }

    /// <summary>
    ///     Kultur fuer einen Code, falls <see cref="AppLocales" /> ihn unterstuetzt, sonst null.
    ///     Fuehrt die Parent-Kette zur unterstuetzten Sprache ("de-AT" -> "de"), bleibt der
    ///     Code selbst erhalten, damit Datum und Zahlen regional formatiert werden.
    ///     Bei Aliasen ("nn" -> "nb") wird der Zielcode genommen, sonst faende
    ///     IStringLocalizer die Ressourcen nicht.
    /// </summary>
    private static CultureInfo? TryCreateSupported(string? code)
    {
        var match = AppLocales.Match(code);
        if (match is null)
        {
            return null;
        }

        try
        {
            var culture = CultureInfo.GetCultureInfo(code!.Trim().Replace('_', '-'));
            for (var c = culture; !string.IsNullOrEmpty(c.Name); c = c.Parent)
            {
                if (string.Equals(c.Name, match, StringComparison.OrdinalIgnoreCase))
                {
                    return culture;
                }
            }
        }
        catch (CultureNotFoundException)
        {
            // Fallback auf den unterstuetzten Code.
        }

        return CultureInfo.GetCultureInfo(match);
    }
}
