# CODING AGENTS: READ THIS FIRST

This is a **handoff bundle** from Claude Design (claude.ai/design).

A user mocked up designs in HTML/CSS/JS using an AI design tool, then exported this bundle so a coding agent can implement the designs for real.

## What you should do — IMPORTANT

**Read the chat transcripts first.** There are 2 chat transcript(s) in `chats/`. The transcripts show the full back-and-forth between the user and the design assistant — they tell you **what the user actually wants** and **where they landed** after iterating. Don't skip them. The final HTML files are the output, but the chat is where the intent lives.

**Read `project/ui_kits/onepager/index.html` in full.** The user had this file open when they triggered the handoff, so it's almost certainly the primary design they want built. Read it top to bottom — don't skim. Then **follow its imports**: open every file it pulls in (shared components, CSS, scripts) so you understand how the pieces fit together before you start implementing.

**If anything is ambiguous, ask the user to confirm before you start implementing.** It's much cheaper to clarify scope up front than to build the wrong thing.

## About the design files

The design medium is **HTML/CSS/JS** — these are prototypes, not production code. Your job is to **recreate them pixel-perfectly** in whatever technology makes sense for the target codebase (React, Vue, native, whatever fits). Match the visual output; don't copy the prototype's internal structure unless it happens to fit.

**Don't render these files in a browser or take screenshots unless the user asks you to.** Everything you need — dimensions, colors, layout rules — is spelled out in the source. Read the HTML and CSS directly; a screenshot won't tell you anything they don't.

## Bundle contents

- `README.md` — this file
- `chats/` — conversation transcripts (read these!)
- `project/` — the `Makler-Content Design System` project files (HTML prototypes, assets, components)

---

## Referenzen: Beispiel-Inserate

Die Referenz-Sektion zeigt vollständige Beispiel-Inserate statt einzelner
Aufnahmen. Je Preisklasse ein Hauptbeispiel in einer eigenen Zeile (Titelbild
plus vier Bilder aus dem Manifest-Feld `vorschau`, Klasse und Festpreis aus
`src/content/site.js`), darunter „Weitere Projekte“. Jedes Bild der Zeile
öffnet die Galerie an genau diesem Bild. Die Reihenfolge der Zeilen folgt der
Reihenfolge von `klassen` im Manifest. Die Preiskacheln
verlinken auf das Hauptbeispiel ihrer Klasse, `#beispiel-<slug>` öffnet die
Galerie eines Listings direkt (für Links aus der Akquise).

Quelle der Wahrheit ist `referenzen-manifest.json` im Projekt-Root, die
Originalbilder liegen unter `referenzen-input/<slug>/`. Beides ist bewusst
**nicht im Repository** (`.gitignore`): das Repository ist öffentlich, und das
Manifest enthält Kunden- und Ordnernamen.

`scripts/referenzen.py` prüft das Manifest gegen die Bilder, verarbeitet nur
Listings mit `"freigegeben": true` und schreibt

- `public/images/beispiele/<slug>-<nr>-<breite>.(avif|webp|jpg)` und
- `src/content/beispiele.json` (nur öffentliche Felder, keine Originalnamen).

Dateien nicht (mehr) freigegebener Listings löscht der Lauf aus
`public/images/beispiele/`. Fehlende oder mehrdeutige Dateien brechen ab,
bevor etwas geschrieben wird. Benötigt Pillow mit AVIF (`pip install pillow`).

### Listing nachträglich freischalten

1. Originalbilder unter `referenzen-input/<slug>/` ablegen (Ordnername = Slug
   aus dem Manifest) und im Manifest `"freigegeben": true` setzen. Bei einem
   Platzhalter im Titel (z. B. `ORT_FEHLT`) vorher den Titel korrigieren,
   sonst bricht der Lauf ab.
   Optional `"vorschau": [4 Dateinamen aus "bilder", nicht das Titelbild]`
   für das Raster neben dem Titelbild; ohne das Feld nimmt das Skript die
   Galeriebilder 2–5 und warnt. `"auswahl_hinweis": false` blendet
   „Auswahl aus X gelieferten Bildern“ aus (X wird dann nicht ausgeliefert).
   Optional `"raeume": { "<Eintrag aus bilder>": "Raumbezeichnung" }`, wenn
   der Dateiname das Motiv nicht trifft (Bild vorher ansehen). Die
   Raumbezeichnung erscheint in der Galerie und im Alt-Text.
   Vor der Freigabe jedes Bild ansehen: keine erkennbaren Personen, lesbaren
   Kfz-Kennzeichen, Namen, Hausnummern oder Dokumente, keine genaue Adresse
   im Titel.
2. `python3 scripts/referenzen.py` ausführen. Groß gezeigt wird das eine
   Listing mit `"hauptbeispiel": true` (genau eines, sonst Abbruch); alle
   übrigen erscheinen als Karten unter „Weitere Projekte“. Welches Listing
   der Link „Beispiel ansehen“ einer Preiskachel öffnet, steht in
   `src/content/site.js` (`fotoklassen[].beispiel`).
3. `npm run build` und die Vorschau prüfen.
4. `public/images/beispiele/` und `src/content/beispiele.json` committen.

Freigabe zurücknehmen: `"freigegeben": false` setzen und dieselben Schritte
ausführen; die Bilder des Listings verschwinden dabei aus `public/`.

### Alt-Texte

Regel für alle Bilder der Website: Raum oder Motiv, Objektart, Ort, optional
„Beispiel-Inserat“, höchstens etwa 120 Zeichen, natürlich formuliert.
Beispiel-Inserate bauen ihn automatisch aus Raumbezeichnung und Titel
(`altText` in `src/content/beispiele.js`), z. B. „Küche (Erdgeschoss),
Einfamilienhaus in Hügelsheim, Beispiel-Inserat“. Rein dekorative Bilder
bekommen `alt=""`, ein verlinktes Logo beschreibt das Linkziel
(„Quadratblick Startseite“), Kundenlogos heißen „Logo Firmenname“.

---

## Anfragewege

- **Startseite, `#kontakt`** – Anfrageformular für Neukunden (Netlify-Formular
  `kontakt`, verstecktes Feld `quelle=startseite`). Alle Anfrage-Buttons der
  Startseite führen hierher. Links mit `data-klasse="wohnung|einfamilienhaus|mehrfamilienhaus"`
  wählen die Objektklasse vor, `data-anliegen="regelmaessig"` das Anliegen
  (ausgewertet in `src/v2/sections/Kontakt.jsx`). Der alte Anker `#booking`
  landet ebenfalls hier.
- **`/objekt-anfragen/`** – mehrstufiger Konfigurator für bestehende Kunden
  (Netlify-Formular `terminanfrage`, `quelle=bestandskunden-seite`). Nicht in
  Navigation und Sitemap, `noindex`, kein Canonical. Verlinkt nur aus der
  Sektion „Regelmäßige Zusammenarbeit“.

Die statischen Gegenstücke beider Formulare stehen in `index.html`; Feldnamen
müssen exakt mit den React-Formularen übereinstimmen.

## AGB

`public/agb/index.html` (Stil wie Impressum und Datenschutz, in der Sitemap).
Der Konfigurator verlangt zwei Bestätigungen und sendet `unternehmer`,
`agb_akzeptiert` und `agb_version`. Bei einer neuen Fassung:

1. Text und Stand in `public/agb/index.html` ändern.
2. `AGB_VERSION` in `src/v2/sections/Booking.jsx` und `agb_version` in
   `index.html` erhöhen.
3. `public/agb/quadratblick-agb.pdf` neu erzeugen: `npm run build`,
   `npm run preview`, dann die Seite mit Edge drucken (`--headless`, nicht
   `--headless=new`; die Datei erscheint erst einige Sekunden nach dem
   Befehl):
   `msedge --headless --no-pdf-header-footer --print-to-pdf=public/agb/quadratblick-agb.pdf http://localhost:4173/agb/`

Aktuell: Version 1.1 (Dezember 2026). Ein Versicherungshinweis kommt später
als § 11 Abs. 7 dazu, sobald der Versicherungsschein vorliegt.

## Tracking

`track(name, props)` in `src/v2/tracking.js` spricht ein cookieloses
Analyse-Tool mit Events an, sobald eines geladen ist (`window.plausible` oder
`window.pirsch`), und tut sonst still nichts. Eingebunden ist derzeit nur
Cloudflare Web Analytics (Seitenaufrufe, keine Events). Jedes Ereignis geht
zusätzlich als DOM-Event `qb:track` raus (zum Prüfen im Browser). Props
enthalten nie personenbezogene Daten oder Freitext. Ist das Gerät über
`/intern/` ausgeschlossen (`localStorage` `qb_intern` = `1`), lädt
`index.html` das Cloudflare-Skript nicht und `track()` sendet an kein Tool.

| Event | Auslöser | Props |
|---|---|---|
| `anfrage_gesendet` | Anfrageformular der Startseite, erst nach erfolgreicher Übertragung | `anliegen` (einzeln, regelmaessig, sonstiges), `objektklasse` (wohnung, einfamilienhaus, mehrfamilienhaus, besonders, unklar, keine), `ergaenzungen` (z. B. `drohne,kurzvideo` oder `keine`), `rueckruf` (ja, nein) |
| `bestandskunde_anfrage_gesendet` | Konfigurator auf `/objekt-anfragen/`, erst nach erfolgreicher Übertragung | `objektklasse` (wohnung, einfamilienhaus, mehrfamilienhaus), `ergaenzungen` (z. B. `drohne,kurzvideo` oder `keine`) |
| `cta_klick` | Klick auf einen Anfrage-Button mit `data-cta` | `ort` (hero, navigation, preise, ablauf, zusammenarbeit; auf `/kennenlernen/`: einstieg, leiste), dort zusätzlich `welle` |
| `preiskachel_anfrage` | Klick auf „Für dieses Objekt anfragen“ in einer Preiskachel | `klasse` (wohnung, einfamilienhaus, mehrfamilienhaus) |
| `beispiel_geoeffnet` | Galerie eines Beispiel-Inserats geöffnet | `slug`, `quelle` (karte, preiskachel, deeplink) |
| `telefon_klick` | Klick auf einen `tel:`-Link | auf `/kennenlernen/`: `welle` |
| `email_klick` | Klick auf einen `mailto:`-Link | auf `/kennenlernen/`: `welle` |
| `video_start` | Erster Start des Interviewvideos auf `/kennenlernen/` | `welle` |
| `formular_gesendet` | Kennenlernpaket-Formular, erst nach erfolgreicher Übertragung | `welle` |

`welle` ist die Kennung aus `?welle=XX` oder `keine`.

## Kampagnenseite /kennenlernen

Landingpage der Postkarten-Aktion (QR-Code auf der Karte). Nicht in
Navigation und Sitemap, `noindex, nofollow`. Einzige Handlung: das
Kennenlernpaket anfragen (Netlify-Formular `kennenlernpaket` mit Name,
Maklerbüro, Telefon, Wunschmonat, Objekt oder Nachricht und verstecktem Feld
`welle` aus `?welle=XX`, ohne E-Mail).

Aufbau seit Version 4.1 (01.12.2026), fünf Abschnitte im Erscheinungsbild
der Hauptseite: Einstieg (dunkel, Hintergrundbild, drei Vorher-Nachher-
Slider), Kurz vorgestellt (Video), Vertrauen (Logos, Bewertungen),
Kennenlernpaket (Gegenüberstellung) und Anfrage (Text und Formular).
Gestaltungsregeln: ein Raster (`.v2-wrap`), gleicher Innenabstand je
Abschnitt (`--kl-abstand`), genau eine H2 je Abschnitt, nur zwei
Kartenstile (`.qb-kl-karte.hell`, `.qb-kl-karte.dunkel`), keine Kästen um
Logos, keine Scrollleisten, keine sichtbaren Platzhaltertexte.

### Vor Veröffentlichung ersetzen

Solange `vorschauBilder` in `src/content/kennenlernen.json` auf `true` steht,
zeigt die Seite **künstliche Vorher-Bilder**. Sie dürfen nicht live gehen,
weil sie keine echte Vorher-Aufnahme zeigen.

- `public/images/opt/kennenlernen-paar-1-vorschau-vorher-*` (Wenig Tageslicht,
  Quelle: Beispiel-Inserat Altbauwohnung Baden-Baden, Bild 2)
- `public/images/opt/kennenlernen-paar-2-vorschau-vorher-*` (Gerade Linien,
  Quelle: Dachgeschosswohnung Baden-Baden, Bild 3)
- `public/images/opt/kennenlernen-paar-3-vorschau-vorher-*` (Außenansicht,
  Quelle: Wohnung Lauf, Bild 18)
- Videodatei: `public/media/kennenlernen/interview.mp4` (optional `.webm`,
  Untertitel `interview.de.vtt`), dann `video.vorhanden` auf `true`
- Google-Profil-Link: `profilLink` in `src/content/bewertungen.json`

Echte Paare einsetzen: `vorher-1.jpg` bis `vorher-3.jpg` und `nachher-1.jpg`
bis `nachher-3.jpg` (3:2, derselbe Raum) unter `public/images/kennenlernen/`
ablegen, in `kennenlernen.json` `vorschauBilder` auf `false` und die Felder
`vorher`/`nachher` der Paare auf `vorher-1`/`nachher-1` usw. setzen, Alt-Texte
anpassen, `python scripts/kennenlernen-bilder.py` ausführen und die
`-vorschau-vorher`-Dateien löschen.

**Werte ändern:** alles Veränderliche steht in
`src/content/kennenlernen.json`. Auf GitHub die Datei öffnen, auf den Stift
klicken, Wert ändern, speichern. Achtung: Eine Änderung auf `main` geht
sofort live.

| Feld | Bedeutung |
|---|---|
| `naechsterFreierPlatz` | Text, z. B. "März 2027" |
| `plaetzeProMonat`, `radiusKm`, `preisPaket` | Zahlen ohne Anführungszeichen |
| `wertpositionen` | Zeilen der Karte „Einzeln gebucht“ und Häkchen der Paketkarte; `art`: `regulaer` („ab …“ durchgestrichen), `gegenwert` (mit *), `inklusive`. Gesamtwert und Ersparnis werden berechnet. |
| `telefon` | Telefonnummer im Kopf und im Abschnitt Anfrage |
| `einstiegBild` | Hintergrundbild des Einstiegs (Schlüssel aus `src/content/bilder.json`, derzeit wie auf der Startseite) |
| `logos` | Kundenlogos: `quelle` (Original), `src` (vom Skript zugeschnitten), `alt`, `hoehe` (Anzeigehöhe Desktop in px, so gewählt, dass die Logos optisch gleich groß wirken) |
| `vorschauBilder` | `true` = künstliche Vorher-Bilder für die Vorschau (siehe unten) |
| `bildpaare` | Die drei Slider: `label` (Bildunterschrift), `vorher`/`nachher` (Schlüssel im Bildmanifest), `vorschauQuelle` (nur Vorschau), Alt-Texte |
| `video` | `vorhanden: true`, sobald die Dateien liegen (`mp4`, optional `webm`, `untertitel`); `posterBild` ist ein Bild der Beispiel-Inserate |

Google-Gesamtwert, Bewertungen und Profil-Link kommen aus
`src/content/bewertungen.json` (wie auf der Startseite, siehe unten).

**QR-Codes:** `print-assets/qr/kennenlernen-welle-01.svg` bis `-05.svg`
(Fehlerkorrektur M, Ruhezone 4 Module, nicht deployt). Weitere Wellen:
`python scripts/qr-codes.py 6 12` (benötigt `pip install segno`).

**Benachrichtigung:** Netlify > Projekt > Project configuration >
Notifications > Emails and webhooks > Form submission notifications > Add
notification > Email notification, Formular `kennenlernpaket`, Empfänger
info@quadratblick.de.
