using Microsoft.JSInterop;
using NetAi.LetterLoom.Web.Models;

namespace NetAi.LetterLoom.Web.Services;

public sealed class PaddleCheckoutService(IJSRuntime js, PaddleSettings settings)
{
    public bool IsConfigured(Product product) => settings.IsConfiguredFor(product);

    /// <summary>
    ///     Öffnet den Paddle-Checkout. Gibt false zurück, wenn die Konfiguration
    ///     unvollständig ist oder Paddle.js nicht geladen werden konnte.
    /// </summary>
    public async Task<bool> OpenCheckoutAsync(Product product)
    {
        if (!settings.IsConfiguredFor(product))
        {
            return false;
        }

        return await js.InvokeAsync<bool>("letterLoom.openCheckout",
            new
            {
                sellerId = settings.SellerId,
                clientToken = settings.ClientToken,
                priceId = settings.PriceIds[product.Slug],
                environment = settings.Environment
            });
    }
}