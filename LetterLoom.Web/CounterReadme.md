# Besucherzähler der Website

emineo-net.com zählt Seitenaufrufe selbst, ohne Analysedienst und ohne Cookies. Der Zähler ersetzt GoatCounter.
Er läuft als Supabase-Function im Projekt, das auch die Lizenzen ausstellt (`lvfvnmbigfzpgxsvqlzn`, Server in Irland).
Es kommt also kein neuer Empfänger von Daten dazu.

## Ablauf

```
Browser (visits.js)  ──POST p, r, c, s──>  Function site-visits  ──rpc──>  count_site_visit()  ──>  Tabelle site_visits
MediaLoomPromo       ──GET + Token─────>  Function site-visits  ──select──────────────────────────>  Tabelle site_visits
```

1. `wwwroot/js/visits.js` meldet jeden Seitenaufruf per `navigator.sendBeacon` an die Function.
2. Die Function prüft Herkunft und Format und erhöht den Tageswert für genau diese Kombination um 1.
3. MediaLoomPromo (Tab Erfolg) liest die Zahlen mit dem Statistik-Token und trägt Besucher je Produkt und Woche sowie
   Klicks je Kampagnenlink ein.

## Was gesendet und gespeichert wird

| Feld | Inhalt | Wann |
|---|---|---|
| `p` | Seite ohne Sprachpräfix, klein geschrieben: `/de/letterloom/` wird zu `/letterloom` | immer |
| `r` | Nur der Host der fremden Seite, von der der Besuch kam, z. B. `www.google.com` | erste Seite eines Besuchs |
| `c` | `utm_campaign` aus eigenen Links | erste Seite eines Besuchs |
| `s` | `utm_source` aus eigenen Links | erste Seite eines Besuchs |

Gespeichert wird nur eine Zeile je Tag, Seite, Herkunft, Kampagne und Quelle mit der Zahl der Aufrufe (`views`).
Keine IP, keine Browserdaten, keine Kennung pro Besucher, nichts im Browser (kein Cookie, kein localStorage).

Nicht gezählt wird:

- bei „Do Not Track“ oder „Global Privacy Control“ (so in der Datenschutzerklärung zugesagt)
- auf `localhost`, in iframes und in automatisierten Browsern (`navigator.webdriver`, also auch beim Prerendern)
- bei User-Agents, die nach Bot, Crawler oder Vorschau aussehen (in der Function)
- Tabs im Hintergrund, bis jemand sie ansieht

Gezählt werden **Aufrufe, keine eindeutigen Besucher**. Ohne IP oder Kennung lässt sich ein wiederkehrender Besuch nicht
erkennen: Neuladen zählt erneut, ein Seitenwechsel innerhalb von Blazor zählt je Seite einmal.

## Schutz vor Missbrauch

Zählen ist öffentlich, deshalb nimmt die Function nur an, was zur Website passt:

- Header `Origin` muss `https://emineo-net.com` oder `https://www.emineo-net.com` sein, sonst `403`.
- Seite: Kleinbuchstaben, Ziffern, Punkt, Bindestrich, höchstens vier Ebenen. Andere Adressen werden nicht gezählt (`400`).
- Herkunft: nur ein gültiger Hostname; die eigene Domain wird verworfen.
- Kampagne und Quelle: nur `[a-z0-9-]`, wie die Links aus MediaLoomPromo (`PostRules.CampaignQuery`). Andere Werte fallen weg.

Wer es darauf anlegt, kann die Zahlen trotzdem künstlich erhöhen. Für eine Produktseite ist das hinnehmbar.

Lesen geht nur mit `Authorization: Bearer <SITE_STATS_TOKEN>`. Der Token wird über SHA-256 mit konstanter Laufzeit
verglichen.

## Dateien

| Ort | Datei | Rolle |
|---|---|---|
| dieses Repo | `LetterLoom.Web/wwwroot/js/visits.js` | Skript im Browser. Zeile `var endpoint = '...'`: leer = Zähler aus |
| dieses Repo | `LetterLoom.Web/wwwroot/index.html` | bindet `visits.js` für die Blazor-Seiten ein |
| dieses Repo | `.github/scripts/blog.py` | bindet `visits.js` in die Blogseiten ein |
| dieses Repo | `LetterLoom.Web/Components/Pages/Legal/PrivacyPolicy.razor` | Abschnitt 7 „Website Statistics“, Abschnitt 10 „Recipients“ |
| Repo MediaLoom | `supabase/site_visits.sql` | Tabelle `site_visits`, Funktion `count_site_visit`, Rechte |
| Repo MediaLoom | `supabase/functions/site-visits/index.ts` | Function: POST zählt, GET liefert Zahlen |
| Repo MediaLoom | `supabase/config.toml` | `verify_jwt = false` für `site-visits` |
| Repo MediaLoom | `supabase/SITE-VISITS-SETUP.md` | Einrichtung Schritt für Schritt |
| Repo MediaLoom | `MediaLoomPromo/Marketing/Services/MetricsCollector.cs` | liest die Zahlen (`VisitsAsync`) |
| Repo MediaLoom | `MediaLoomPromo/Marketing/Services/WebsitePublisher.cs` | liest die Adresse aus `visits.js` (`CounterEndpoint`) |

## Einrichtung

Einmalig, in dieser Reihenfolge (Details in `supabase/SITE-VISITS-SETUP.md` im Repo MediaLoom):

1. `supabase/site_visits.sql` im SQL-Editor von Supabase ausführen.
2. Secret `SITE_STATS_TOKEN` setzen (Supabase → Edge Functions → Secrets), langer Zufallswert:
   ```powershell
   [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
   ```
3. Function veröffentlichen:
   ```powershell
   cd C:\Users\steph\source\repos\Products\MediaLoom
   npx supabase functions deploy site-visits --project-ref lvfvnmbigfzpgxsvqlzn --no-verify-jwt
   ```
4. Prüfen: `403` ohne Origin beim Zählen, `401` ohne Token beim Lesen.
   ```powershell
   curl.exe -s -o NUL -w "%{http_code}" -X POST https://lvfvnmbigfzpgxsvqlzn.supabase.co/functions/v1/site-visits
   curl.exe -s -o NUL -w "%{http_code}" https://lvfvnmbigfzpgxsvqlzn.supabase.co/functions/v1/site-visits
   ```
5. Website veröffentlichen (Push, GitHub Actions `deploy.yml`).
6. Denselben Token in MediaLoomPromo unter **Einstellungen → Statistik-Token der Website** eintragen.

Wird die Website vor Schritt 3 veröffentlicht, gehen die Meldungen ins Leere. Das schadet nicht, es wird nur nichts gezählt.

## Auswertung

Im SQL-Editor von Supabase:

```sql
-- Aufrufe je Seite, letzte 30 Tage
select path, sum(views) from public.site_visits
where day > current_date - 30 group by path order by 2 desc;

-- Aufrufe je Tag
select day, sum(views) from public.site_visits group by day order by day desc;

-- Woher die Besucher kommen
select referrer, sum(views) from public.site_visits
where referrer <> '' group by referrer order by 2 desc;

-- Kampagnen
select campaign, source, sum(views) from public.site_visits
where campaign <> '' group by 1, 2 order by 3 desc;
```

Oder per API (so liest MediaLoomPromo, höchstens 400 Tage zurück):

```powershell
curl.exe -s -H "Authorization: Bearer <SITE_STATS_TOKEN>" "https://lvfvnmbigfzpgxsvqlzn.supabase.co/functions/v1/site-visits?from=2026-12-01"
```

Antwort: `{ "rows": [{ "day", "path", "referrer", "campaign", "source", "views" }, ...] }`.

Downloads zählt der Zähler nicht. Die liefert GitHub Releases (`download_count` je Asset), MediaLoomPromo holt sie von dort.
Auch Auto-Updates laden das Setup von GitHub und zählen dort mit.

## Wenn etwas nicht zählt

| Symptom | Ursache |
|---|---|
| Keine Zeilen in `site_visits` | Function nicht deployt, SQL nicht ausgeführt, oder der eigene Browser sendet DNT/GPC |
| Lokal wird nichts gezählt | Gewollt: `localhost` ist ausgenommen |
| Function antwortet `500` | Log der Function in Supabase ansehen; meist fehlt die Tabelle oder `count_site_visit` |
| MediaLoomPromo meldet „fehlt die Adresse des Zählers“ | Zeile `var endpoint = '...'` in `visits.js` leer oder anders geschrieben |
| MediaLoomPromo meldet `401` | Token in den Einstellungen passt nicht zu `SITE_STATS_TOKEN` |
| Eine Seite fehlt in der Auswertung | Adresse passt nicht zum Format (z. B. Großbuchstaben im Slug, mehr als vier Ebenen) |

## Bei Änderungen

- **Was gesendet oder gespeichert wird** (neues Feld, längere Aufbewahrung, Pfad statt Host): `visits.js`, Function und
  `site_visits.sql` gemeinsam ändern und Abschnitt 7 der Datenschutzerklärung nachziehen. Nichts im Browser speichern
  (Cookie, localStorage, sessionStorage): das bräuchte eine Einwilligung.
- **Adresse der Function**: nur in `visits.js`. Die Zeile `var endpoint = '...'` nicht umbenennen, MediaLoomPromo liest sie
  per Regex.
- **Neue Domain der Website**: `ALLOWED_ORIGINS` in der Function ergänzen und neu deployen.
- **Neue Seiten mit ungewöhnlichen Adressen**: Regex `PATH` in der Function prüfen.
- **Zähler abschalten**: `var endpoint = '';` in `visits.js`, Website veröffentlichen, Abschnitt 7 der Datenschutzerklärung
  entfernen.
