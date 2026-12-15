using System.Net.Http.Json;
using Microsoft.Extensions.Localization;
using RclShared.Localization;
using RclShared.Services;

namespace NetAi.LetterLoom.Web.Services;

public sealed class HttpContactFormService(HttpClient http, IStringLocalizer<Resources> loc) : IContactFormService
{
    // Formspree-Endpoint eintragen (Free für kleine Volumen):
    // https://formspree.io  ->  neues Formular anlegen  ->  Endpoint kopieren
    private const string Endpoint = "https://formspree.io/f/mkjodgrr";

    public async Task<ContactResult> SendAsync(ContactRequest request, CancellationToken ct = default)
    {
        try
        {
            var payload = new { name = request.Name, email = request.Email, subject = request.Subject, message = request.Message };

            var resp = await http.PostAsJsonAsync(Endpoint, payload, ct);
            return resp.IsSuccessStatusCode ? new ContactResult(true) : new ContactResult(false, loc["Server error: {0}", (int)resp.StatusCode]);
        }
        catch (Exception ex)
        {
            return new ContactResult(false, loc["The message could not be sent: {0}", ex.Message]);
        }
    }
}