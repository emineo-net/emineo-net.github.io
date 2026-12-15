using Microsoft.Extensions.Configuration;

namespace NetAi.LetterLoom.Web.Models;

public sealed record PaddleSettings
{
    public int SellerId { get; init; }
    public string ClientToken { get; init; } = string.Empty;
    public string Environment { get; init; } = "sandbox";

    /// <summary>Paddle-PriceId je Produkt, Schlüssel ist <see cref="Product.Slug" />.</summary>
    public IReadOnlyDictionary<string, string> PriceIds { get; init; } = new Dictionary<string, string>();

    /// <summary>Liest den Abschnitt "Paddle" von Hand statt per Reflection-Binder (sicher beim Trimming).</summary>
    public static PaddleSettings FromConfiguration(IConfiguration section)
    {
        return new PaddleSettings
        {
            SellerId = int.TryParse(section["SellerId"], out var sellerId) ? sellerId : 0,
            ClientToken = section["ClientToken"] ?? string.Empty,
            Environment = section["Environment"] ?? "sandbox",
            PriceIds = section.GetSection("PriceIds").GetChildren()
                .ToDictionary(c => c.Key, c => c.Value ?? string.Empty, StringComparer.OrdinalIgnoreCase)
        };
    }

    /// <summary>True, wenn Zugangsdaten und PriceId des Produkts echte Werte enthalten.</summary>
    public bool IsConfiguredFor(Product product)
    {
        return SellerId > 0 && IsSet(ClientToken) && PriceIds.TryGetValue(product.Slug, out var priceId) && IsSet(priceId);
    }

    private static bool IsSet(string value)
    {
        return !string.IsNullOrWhiteSpace(value) && !value.Contains("REPLACE_ME", StringComparison.OrdinalIgnoreCase);
    }
}
