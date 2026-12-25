using Microsoft.Extensions.Localization;
using Microsoft.JSInterop;
using NetAi.LetterLoom.Web.Models;
using RclShared.Localization;

namespace NetAi.LetterLoom.Web.Services;

public sealed class PaddleCheckoutService(IJSRuntime js, PaddleSettings settings, IStringLocalizer<Resources> loc)
{
    public bool IsConfigured(Product product) => settings.IsConfiguredFor(product);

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