using System.Net.Http.Json;

namespace NetAi.LetterLoom.Web.Services;

/// <summary>
///     Inhalt von <c>wwwroot/downloads/downloads.json</c> (LetterLoom) bzw. <c>smartmediaorganizer.json</c>. <see cref="Setup" /> und <see cref="Portable" /> sind
///     entweder ein Dateiname unter <c>/downloads/</c> oder eine absolute URL (z. B. ein GitHub-Release-Asset).
/// </summary>
public sealed record DownloadManifest(string Version, string Setup, string Portable, string? OfflinePack = null)
{
    public string? SetupUrl => ToUrl(Setup);
    public string? PortableUrl => ToUrl(Portable);
    public string? OfflinePackUrl => ToUrl(OfflinePack);

    private static string? ToUrl(string? file)
    {
        if (string.IsNullOrWhiteSpace(file))
        {
            return null;
        }

        return Uri.TryCreate(file, UriKind.Absolute, out var uri) && uri.Scheme is "http" or "https"
            ? file
            : $"downloads/{file}";
    }
}

public class DownloadService
{
    public const string LetterLoomManifest = "downloads.json";
    public const string SmartMediaOrganizerManifest = "smartmediaorganizer.json";

    private readonly Dictionary<string, DownloadManifest> _cached = [];
    private readonly HttpClient _http;

    public DownloadService(HttpClient http)
    {
        _http = http;
    }

    public async Task<DownloadManifest> GetManifestAsync(string file = LetterLoomManifest)
    {
        if (_cached.TryGetValue(file, out var manifest))
        {
            return manifest;
        }

        try
        {
            // Cache-Buster, damit ein neuer Build sofort sichtbar ist
            var url = $"downloads/{file}?v={DateTime.UtcNow.Ticks}";
            manifest = await _http.GetFromJsonAsync<DownloadManifest>(url) ?? throw new InvalidOperationException("Manifest leer");
        }
        catch
        {
            // Nicht cachen: Nach einem kurzen Netzausfall versucht es der nächste Seitenaufruf erneut,
            // statt die Download-Knöpfe bis zum Neuladen der Seite deaktiviert zu lassen.
            return new DownloadManifest("0.0.0", "", "");
        }

        _cached[file] = manifest;
        return manifest;
    }
}