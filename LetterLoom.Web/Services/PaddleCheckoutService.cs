using Microsoft.Extensions.Localization;
using Microsoft.JSInterop;
using LetterLoom.Web.Models;
using RclShared.Localization;

namespace LetterLoom.Web.Services;

public sealed class PaddleCheckoutService(IJSRuntime js, PaddleSettings settings, IStringLocalizer<Resources> loc)
{
    public bool IsConfigured(Product product) => settings.IsConfiguredFor(product);

    /// <summary>
    ///     Preis in der Landeswährung des Besuchers inklusive Steuern, formatiert von Paddle (z. B. "$39.00").
    ///     Lädt dafür Paddle.js, deshalb nur auf den Preisseiten und erst in <c>OnAfterRenderAsync</c> aufrufen
    ///     (Datenschutzerklärung, Abschnitt Paddle). null, wenn nicht konfiguriert oder Paddle nicht erreichbar ist.
    /// </summary>
    public async Task<string?> GetLocalizedPriceAsync(Product product)
    {
        if (!settings.IsConfiguredFor(product))
        {
            return null;
        }

        try
        {
            return await js.InvokeAsync<string?>("letterLoom.getLocalizedPrice",
                new
                {
                    sellerId = settings.SellerId,
                    clientToken = settings.ClientToken,
                    priceId = settings.PriceIds[product.Slug],
                    environment = settings.Environment
                });
        }
        catch (JSException)
        {
            // web-interop.js veraltet (Browser-Cache): Die Seite zeigt den Basispreis.
            return null;
        }
    }

    /// <summary>
    ///     Lädt und initialisiert Paddle.js auf der Seite /pay; Paddle öffnet dann den Checkout für die Transaktion aus
    ///     dem Parameter <c>_ptxn</c> selbst. false, wenn Client-Token fehlt oder Paddle.js nicht lädt.
    /// </summary>
    public async Task<bool> OpenPaymentLinkAsync()
    {
        if (string.IsNullOrWhiteSpace(settings.ClientToken) || settings.ClientToken.Contains("REPLACE_ME", StringComparison.Ordinal))
        {
            return false;
        }

        try
        {
            return await js.InvokeAsync<bool>("letterLoom.openPaymentLink",
                new { sellerId = settings.SellerId, clientToken = settings.ClientToken, environment = settings.Environment });
        }
        catch (JSException)
        {
            return false;
        }
    }

    /// <summary>
    ///     Öffnet den Paddle-Checkout. Gibt false zurück, wenn die Konfiguration
    ///     unvollständig ist, Paddle.js nicht geladen werden konnte oder web-interop.js fehlt.
    /// </summary>
    public async Task<bool> OpenCheckoutAsync(Product product)
    {
        if (!settings.IsConfiguredFor(product))
        {
            return false;
        }

        try
        {
            return await js.InvokeAsync<bool>("letterLoom.openCheckout",
                new
                {
                    sellerId = settings.SellerId,
                    clientToken = settings.ClientToken,
                    priceId = settings.PriceIds[product.Slug],
                    product = product.Slug,
                    environment = settings.Environment,
                    // Übersetzte Texte für die alert-Meldungen in web-interop.js
                    messages = new
                    {
                        loadFailed = loc["The Paddle checkout could not be loaded. Please check your internet connection."].Value,
                        notAvailable = loc["Purchasing is not available yet. Please try again later."].Value,
                        openFailed = loc["The checkout could not be opened. Please try again later."].Value
                    }
                });
        }
        catch (JSException)
        {
            // web-interop.js nicht geladen oder veraltet (z. B. aus dem Browser-Cache) - der Klick bleibt ohne Wirkung,
            // statt die Fehlerleiste von Blazor zu zeigen.
            return false;
        }
    }
}