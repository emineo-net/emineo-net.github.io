# Lizenzschlüssel per E-Mail: offene Punkte

Stand 2026-12-25. Der Code für beide Apps ist fertig, aber nicht committet und nicht deployt. Die genauen Schritte mit
Werten und Befehlen stehen im Repo MediaLoom in `supabase/LICENSEMAIL-SETUP.md` und in beiden Release-Tools
(Tab Lizenz).

## 1. Einrichten (einmalig, gilt für beide Apps)

- [ ] Gleich zu Beginn die DNS-Einträge bei Beget ändern (Zone emineo-net.com). Scaleway prüft die Domain bis zu 48 Stunden lang.
  - [ ] Den vorhandenen SPF-Eintrag ersetzen, keinen zweiten anlegen. Den Wert dafür nennt `LICENSEMAIL-SETUP.md`.
  - [ ] DKIM-Eintrag aus der Scaleway-Console anlegen.
  - [ ] DMARC-Eintrag `_dmarc` anlegen, zum Start mit `p=none`.
  - [ ] MX nicht ändern.
- [ ] Scaleway-Konto anlegen, unter Transactional Email den Plan Essential wählen und emineo-net.com als externe Domain hinzufügen.
- [ ] Den Auftragsverarbeitungsvertrag (DPA) von Scaleway prüfen.
- [ ] In Scaleway IAM eine Application anlegen, ihr per Policy nur das Permission Set `TransactionalEmailEmailApiCreate`
      geben und einen API-Key erzeugen. Secret Key und Project-ID notieren.
- [ ] In der Paddle-Sandbox einen API-Key nur mit `customer.read` anlegen.
- [ ] Zwei Adressen festlegen: die Antwortadresse für Käufer (`MAIL_REPLY_TO`) und die Adresse für die DMARC-Berichte.

## 2. Supabase

- [ ] Im SQL-Editor `supabase/smo_licenses.sql` und `supabase/licenses.sql` ausführen. Sie ergänzen die Spalten
      `send_claimed_at` und `send_error`.
- [ ] Secrets setzen: `SMO_PADDLE_API_KEY`, `PADDLE_API_KEY`, `MAIL_API_KEY`, `MAIL_PROJECT_ID`, `MAIL_REPLY_TO`.
- [ ] Prüfen, dass `PADDLE_ENVIRONMENT` (LetterLoom) genau `sandbox` oder `production` enthält.
- [ ] Beide Functions per CLI aus dem Repo MediaLoom veröffentlichen: `smo-paddle-webhook` und `paddle-webhook`.
- [ ] Prüfen: Beide antworten ohne Signatur mit 401. Eine 500 heißt, dass ein Secret fehlt.

## 3. Von Hand testen (Sandbox)

- [ ] Testkauf MediaLoom:
  - Die Mail kommt von licenses@emineo-net.com, der Betreff beginnt mit „[Sandbox]“.
  - Der Schlüssel lässt sich in der App aktivieren.
  - In `smo_licenses` ist `sent_at` gesetzt.
- [ ] Testkauf LetterLoom: dasselbe mit der Tabelle `licenses`.
- [ ] In Paddle unter Notifications eine Meldung erneut senden. Erwartet: keine zweite Mail, die Antwort lautet `already_sent`.
- [ ] Antwort auf die Lizenz-Mail schicken: Sie muss bei der Adresse aus `MAIL_REPLY_TO` ankommen.
- [ ] Mail in Outlook, Gmail und am Handy ansehen: Schlüssel vollständig, Kopieren ohne Zeilenumbrüche, Link zur Anleitung geht.
- [ ] Danach Claude Bescheid geben („Ich habe deployt“). Claude prüft dann Versionen, Spalten und `send_error` in Supabase.

## 4. Commits

- [ ] MediaLoom:
  - `supabase/functions/_shared/license-webhook.ts` (neu)
  - `supabase/functions/paddle-webhook/index.ts` (neu)
  - `supabase/functions/smo-paddle-webhook/index.ts`
  - `supabase/config.toml`, `supabase/smo_licenses.sql`, `supabase/licenses.sql` (neu)
  - `supabase/LICENSEMAIL-SETUP.md` (neu)
  - `MediaLoom.ReleaseTool/ViewModels/LicenseGuide.cs`, `AGENTS.md`
- [ ] NetAi.Vacancy: `LetterLoom.ReleaseTool/ViewModels/LicenseGuide.cs`, `AGENTS.md`
- [ ] Website (emineo-net.github.io), erst nach Abschnitt 3 pushen: Ein Push veröffentlicht die Seite, und die
      Danke-Seite verspricht jetzt „usually within a few minutes“.
  - `LetterLoom.Web/Components/Pages/PurchaseSuccess.razor`
  - `LetterLoom.Web/Components/Pages/Legal/PrivacyPolicy.razor`
  - `LetterLoom.Web/AGENTS.md`, `LetterLoom.Web/PADDLESUPABASESETUP.md`
  - In diesen Dateien stehen auch noch nicht committete Änderungen aus der Release-Review-Session.
- [ ] Diese Datei nicht ins Website-Repo committen: Es ist öffentlich.

## 5. Live schalten (später, beide Apps zusammen)

- [ ] Live-Paddle-API-Key mit `customer.read` anlegen und in `SMO_PADDLE_API_KEY` und `PADDLE_API_KEY` eintragen.
- [ ] Den Rest wie bisher nach den Release-Tools erledigen: MediaLoom Schritt 11, LetterLoom Schritt 10.
      Die Secrets `MAIL_*` bleiben gleich.
- [ ] Echten Kauf je App machen: Die Mail kommt ohne „[Sandbox]“. Danach den Betrag in Paddle erstatten.

## 6. Noch offen

- [ ] Datenschutzerklärung, Abschnitt 5 „Purchase and License Delivery“, rechtlich prüfen. Ungeprüft ist besonders
      die Aussage, dass für Supabase (USA) die EU-Standardvertragsklauseln gelten. Die Seite trägt schon den Vermerk ENTWURF.
- [ ] Den resx-Key „We will send your license key to the email address you entered at checkout.“ aus den 76 Dateien in
      `Shared/RclShared/Localization` entfernen. Er wird nicht mehr verwendet. Erst angehen, wenn dort keine andere
      Arbeit mehr offen ist.
- [ ] Danke-Seite angleichen: Nur LetterLoom zeigt die Liste „What happens next?“, MediaLoom nicht. Diese
      Abweichung war schon vorher da.
- [ ] `LetterLoom.Web/PADDLESUPABASESETUP.md` ganz löschen? Die Datei ist als veraltet markiert, die aktuelle
      Anleitung steht im Release-Tool.
