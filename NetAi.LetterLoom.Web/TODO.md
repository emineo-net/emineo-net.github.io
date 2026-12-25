In Ordnung, dann ist alles stimmig: Code, Release-Tools und Website liegen fertig und nicht committet in den drei Repos. In Supabase ist noch nichts geändert.

Geh dabei nach LICENSEMAIL-SETUP.md. Diese drei Punkte sind am wichtigsten:

Bevor du anfängst: Die DNS-Einträge bei Beget so früh wie möglich ändern. Scaleway braucht bis zu 48 Stunden, bis es die Domain als geprüft anerkennt.
Beim Umstellen: Zuerst das SQL ausführen und die Secrets setzen, dann deployen. Sonst antworten beide Functions mit 500.
Die Website erst nach dem Testkauf pushen. Sie verspricht jetzt „usually within a few minutes“.och zu erledigen ist

Sag einfach Bescheid, wenn deployt ist. Dann prüfe ich die Versionen der Functions, die Tabellenspalten und nach dem Testkauf sent_at und send_error.


//**************************

- screenshots erstellen und einfügen
- Video erstellen (siehe video.odt) erstellen und einfügen
- paddle checkout
- cloudflare hosten --- nein wir bleiben auf github
- wärend startphase LLM ist service länger unavaivable ... das muss ich irgendwie überbrüchken mit retry, oder sicher abfangen starting - started !!!
- localisation


Domain bestellen bei :
https://beget.com/ru/domains/zone/com (2000 Rubel/Jahr)

dashboard:
https://cp.beget.com/cloud/servers/list


https://cp.beget.com/domains/register

emineo-net.com


HOTO set A records and cname in beget und der github page:
# Domain-Setup: Beget DNS & GitHub Pages

## 1. DNS-Einträge bei Beget (`DNS`-Menü)
* **Nameserver:** Standard-DNS-Server von Beget beibehalten (`https://beget.com`, `https://beget.com`, `ns1.beget.pro`, `ns2.beget.pro`).
* **Standard-A-Record entfernen:** Die Beget-Parkseiten-IP (`87.236.19.26`) löschen, um Konflikte und SSL-Fehler zu vermeiden.
* **MX- & TXT-Records:** Können für den späteren E-Mail-Empfang unverändert stehen bleiben.

### Konfigurierte Records:

| Typ | Name / Subzone | Wert / Ziel | Zweck |
| :--- | :--- | :--- | :--- |
| **A** | `@` (Hauptdomain) | `185.199.108.153` | GitHub Pages Server 1 |
| **A** | `@` (Hauptdomain) | `185.199.109.153` | GitHub Pages Server 2 |
| **A** | `@` (Hauptdomain) | `185.199.110.153` | GitHub Pages Server 3 |
| **A** | `@` (Hauptdomain) | `185.199.111.153` | GitHub Pages Server 4 |
| **CNAME** | `www` | `emineo-net.github.io.` | Weiterleitung der `www`-Subdomain |

---

## 2. Einstellungen auf GitHub (`emineo-net.github.io`)
1. Im Repository zu **Settings → Pages** navigieren.
2. Unter **Custom domain** ausschließlich die Hauptdomain **ohne `www`** eintragen und mit **Save** speichern.
3. Nach erfolgreichem DNS-Check den Haken bei **Enforce HTTPS** aktivieren.

## 3. Wichtige Hinweise für die Pflege
* **Git-Workflow:** Durch das Speichern der Custom Domain legt GitHub automatisch eine `CNAME`-Datei im Repository an. Vor dem nächsten lokalen `git push` einmal `git pull` ausführen, damit diese Datei nicht überschrieben wird.
* **Domain-Verwaltung:** Die hinterlegte Haupt-E-Mail-Adresse (unabhängiges Postfach) stets aktuell halten, da darüber Verlängerungen und Transfers laufen.
