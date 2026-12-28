using LetterLoom.Web.Models;

namespace LetterLoom.Web.Services;

/// <summary>
///     Einzige Quelle für das Portfolio. Startseite, Preise, Open-Source-Übersicht, Header und Footer
///     lesen von hier - ein neues Produkt wird nur an dieser Stelle eingetragen (plus Loc-Keys in RclShared). 
/// </summary>
public static class ProductCatalog
{
    public const string GitHubProfileUrl = "https://github.com/emineo-net";

    public static readonly Product LetterLoom = new()
    {
        Slug = "letterloom",
        Name = "LetterLoom",
        Kind = ProductKind.Paid,
        Icon = "bi-envelope-paper",
        Tagline = "Tailored cover letters from a job ad and your CV.",
        Summary = "LetterLoom compares the job ad with your CV, shows missing skills and writes a cover letter for that specific role - with local AI on your PC or your own API.",
        Highlights =
        [
            "Fit check and missing skills before you write",
            "Gap questions extend your CV",
            "Local AI, free cloud trial or your own API",
            "Free to try, full text for EUR 39 one-time"
        ],
        Tags = ["Windows", ".NET 11", "AI"],
        PageUrl = "letterloom",
        PricingUrl = "letterloom/pricing",
        Price = "EUR 39",
        PriceNote = "one-time"
    };

    public static readonly Product MediaLoom = new()
    {
        // Slug stays: Paddle price key, license product and /purchase/success/<slug> use the old name.
        Slug = "smartmediaorganizer",
        Name = "MediaLoom",
        Kind = ProductKind.Paid,
        Icon = "bi-images",
        Tagline = "Find any photo or video by who is in it, when and where it was taken, and what it shows.",
        Summary = "Search your photos and videos the way you would describe them. Faces, content and places are analyzed on your PC; an AI model is optional.",
        Highlights =
        [
            "Search by person, place, date and content",
            "Face recognition runs on your PC",
            "Sorts videos, recognizes series and movies",
            "Free for up to 500 files, unlimited for EUR 39 one-time"
        ],
        Tags = ["Windows", ".NET 11", "AI"],
        PageUrl = "medialoom",
        PricingUrl = "medialoom/pricing",
        IsFeatured = true,
        Image = "/img/screenshots/smo-search-content.webp",
        ImageAlt = "Search page with beach photos from July",
        Price = "EUR 39",
        PriceNote = "one-time"
    };

    public static readonly Product ResxTranslator = new()
    {
        Slug = "resx-translator",
        Name = "NetAI.ResxTranslator",
        Kind = ProductKind.OpenSource,
        Icon = "bi-translate",
        Tagline = "Fills in the missing translations of your .resx files every time you build.",
        Summary = "An MSBuild task that creates missing language files and translates only the gaps with any OpenAI-compatible LLM - placeholders stay intact, existing translations are never touched.",
        Highlights =
        [
            "Creates missing satellite .resx files",
            "Translates only empty or missing entries",
            "Discards translations with broken placeholders",
            "Local server or hosted API"
        ],
        Tags = ["NuGet", "MSBuild", "MIT"],
        PageUrl = "opensource/resx-translator",
        GitHubUrl = "https://github.com/emineo-net/NetAI.ResxTranslator",
        NuGetUrl = "https://www.nuget.org/packages/NetAI.ResxTranslator.Tasks",
        License = "MIT"
    };

    public static readonly Product TestGenerator = new()
    {
        Slug = "test-generator",
        Name = "NetAI.TestGenerator",
        Kind = ProductKind.OpenSource,
        Icon = "bi-check2-square",
        Tagline = "Unit tests for your C# code that already compile, written by an LLM.",
        Summary = "Analyses your code with the C# compiler, gives the model a fixed test skeleton and keeps only tests that build - from your build (NuGet) or from the netai command line.",
        Highlights =
        [
            "xUnit, NUnit or MSTest with Moq, NSubstitute or FakeItEasy",
            "Build errors go back to the model for repair",
            "Skips methods that already have tests",
            "Runs on every build or on demand"
        ],
        Tags = ["NuGet", "CLI", "MIT"],
        PageUrl = "opensource/test-generator",
        GitHubUrl = "https://github.com/emineo-net/NetAI.TestGenerator",
        NuGetUrl = "https://www.nuget.org/packages/NetAI.TestGenerator.Tasks",
        License = "MIT"
    };

    public static IReadOnlyList<Product> All { get; } = [MediaLoom, LetterLoom, ResxTranslator, TestGenerator];

    /// <summary>Hauptprodukt: Hero der Startseite, breite Karte und Download-Button im Header.</summary>
    public static Product Featured => All.First(p => p.IsFeatured);

    /// <summary>Kostenpflichtige und angekündigte Apps (Start- und Preisseite).</summary>
    public static IEnumerable<Product> Apps => All.Where(p => p.Kind is ProductKind.Paid or ProductKind.ComingSoon);

    public static IEnumerable<Product> OpenSource => All.Where(p => p.Kind == ProductKind.OpenSource);
}
