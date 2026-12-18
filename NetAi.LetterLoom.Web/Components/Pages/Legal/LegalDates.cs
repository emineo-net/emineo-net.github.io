using System.Globalization;

namespace NetAi.LetterLoom.Web;

/// <summary>
///     "Last updated" dates of the legal pages. The constants (ISO dates of the last git commit of each page) are generated
///     at build time by the target GenerateLegalDates in the .csproj; empty when git or the commit is not available.
/// </summary>
internal static partial class LegalDates
{
    /// <summary>"December 18, 2026", or empty if the date is unknown.</summary>
    public static string Format(string isoDate) =>
        DateOnly.TryParseExact(isoDate, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var date)
            ? date.ToString("MMMM d, yyyy", CultureInfo.InvariantCulture)
            : "";
}
