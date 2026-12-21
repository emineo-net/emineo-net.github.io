namespace NetAi.LetterLoom.Web.Models;

/// <summary>Art eines Portfolio-Eintrags. Steuert, in welchem Bereich der Site er erscheint.</summary>
public enum ProductKind
{
    /// <summary>Kostenpflichtige App, Kauf über Paddle.</summary>
    Paid,

    /// <summary>Angekündigt, noch nicht verfügbar (Platzhalter auf Start- und Preisseite).</summary>
    ComingSoon,

    /// <summary>Open-Source-Projekt unter MIT-Lizenz.</summary>
    OpenSource
}

/// <summary>
///     Ein Eintrag im Portfolio. Texte (<see cref="Tagline" />, <see cref="Summary" />, <see cref="Highlights" />,
///     <see cref="PriceNote" />) sind englische Loc-Keys aus RclShared und werden in den Views über
///     <c>Loc[...]</c> übersetzt.
/// </summary>
public sealed record Product
{
    public required string Slug { get; init; }
    public required string Name { get; init; }
    public required ProductKind Kind { get; init; }
    public required string Icon { get; init; }
    public required string Tagline { get; init; }
    public required string Summary { get; init; }
    public IReadOnlyList<string> Highlights { get; init; } = [];
    public IReadOnlyList<string> Tags { get; init; } = [];

    /// <summary>Interne Detailseite (relativ zur Base-URL), z. B. "letterloom".</summary>
    public required string PageUrl { get; init; }

    /// <summary>Anleitung zum Aktivieren der Lizenz, nur bei <see cref="ProductKind.Paid" />.</summary>
    public string ActivateUrl => $"{PageUrl}/activate";

    /// <summary>Eigene Seite mit Preisdetails (relativ zur Base-URL), falls vorhanden.</summary>
    public string? PricingUrl { get; init; }

    /// <summary>Preisangabe, z. B. "EUR 39" - nur bei <see cref="ProductKind.Paid" />.</summary>
    public string? Price { get; init; }

    /// <summary>Loc-Key unter dem Preis, z. B. "one-time".</summary>
    public string? PriceNote { get; init; }

    /// <summary>Hauptprodukt der Site (genau ein Eintrag), siehe <c>ProductCatalog.Featured</c>.</summary>
    public bool IsFeatured { get; init; }

    /// <summary>Screenshot für Hero und breite Karte (relativ zur Base-URL), optional.</summary>
    public string? Image { get; init; }

    /// <summary>Loc-Key für den Alternativtext von <see cref="Image" />.</summary>
    public string? ImageAlt { get; init; }

    public string? GitHubUrl { get; init; }
    public string? NuGetUrl { get; init; }
    public string? License { get; init; }
}
