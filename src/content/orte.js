/**
 * Ortsseiten (Entscheidung E3: Onepager plus genau zwei Ortsseiten).
 * Einzige Quelle für Inhalt, FAQ und FAQPage-Schema der Seiten
 * /immobilienfotograf-baden-baden/ und /immobilienfotograf-achern/.
 *
 * Nur belegte Angaben: Referenzen aus src/content/beispiele.json, Preise
 * und Anfahrt aus site.js, Lieferzeit aus den AGB, Bewertung aus
 * bewertungen.json. Keine erfundenen Marktdaten oder Ortsbeschreibungen.
 *
 * Achern hat noch kein eigenes Referenzprojekt; die Seite zeigt deshalb
 * Objekte aus dem Raum Bühl und sagt das auch so. Ein Projekt aus Achern
 * macht die Seite deutlich stärker: dann in `referenzen` eintragen.
 */
import { fotoklassen, ergaenzungen, zusatzaufwand, preisNetto, preisVoll } from './site.js';

const [wohnung, efh, mfh] = fotoklassen;
const drohne = ergaenzungen.find((e) => e.key === 'drohne');
const kurzvideo = ergaenzungen.find((e) => e.key === 'kurzvideo');

const preisAntwort = (ort) => `Der Preis richtet sich nach dem Objekttyp, nicht nach dem Ort: ${preisVoll(wohnung.foto)} für eine Wohnung, ${preisVoll(efh.foto)} für ein Einfamilienhaus, ${preisVoll(mfh.foto)} für Mehrparteienhäuser und große Objekte. Drohnenaufnahmen kosten ${preisNetto(drohne.preis)}, ein Objekt-Kurzvideo ${preisNetto(kurzvideo.preis)} zusätzlich. Die Anfahrt nach ${ort} ist im Umkreis von ${zusatzaufwand.anfahrtKm} km um Bühl im Preis enthalten.`;

const lieferAntwort = 'Fotos erhalten Sie in der Regel innerhalb von 3 Werktagen nach dem Aufnahmetermin, Videos innerhalb von 10 Werktagen. Gilt für Ihr Objekt eine andere Frist, nennen wir sie mit unserer Bestätigung.';

/**
 * Kopfbild je Ort: Titelbild der ersten Referenz, eigens bis 2400 px
 * Breite aus dem Original erzeugt (die Beispiel-Inserate gibt es nur bis
 * 1600 px, das reicht im Kopf über die volle Breite nicht für scharfe
 * Darstellung). Dateien in public/images/opt/ort-<ort>-<name>-*. Bei einem
 * neuen Bild immer einen neuen Namen vergeben: Bilder werden 30 Tage im
 * Browser zwischengespeichert, ein gleicher Dateiname zeigt sonst das alte.
 */
const kopfbild = (ort, width, height, raum, name = 'kopf') => ({
  basis: `/images/opt/ort-${ort}-${name}`, breiten: [960, 1600, 2400], fallback: 1600, width, height, raum,
});

export const ORTE = {
  'baden-baden': {
    name: 'Baden-Baden',
    h1: 'Immobilienfotograf für Maklerbüros in Baden-Baden',
    einleitung: 'Wir fotografieren Wohnungen, Häuser und große Objekte in Baden-Baden für Exposé und Portale: Fotos, Drohne und Video aus einem Termin, zum Festpreis je Objektklasse. Die Anfahrt von Bühl ist im Preis enthalten.',
    referenzTitel: 'Objekte, die wir in Baden-Baden fotografiert haben',
    referenzText: 'Drei Wohnungen aus Baden-Baden, darunter ein Altbau und eine Dachgeschosswohnung. Gerade bei hohen Decken, Dachschrägen und wenig Tageslicht zeigt sich, was gute Aufnahmen ausmachen.',
    referenzen: ['wohnung-baden-baden-altbau', 'wohnung-baden-baden-dg', 'wohnung-baden-baden'],
    kopfbild: kopfbild('baden-baden', 7040, 4692, 'Wohnbereich mit Fensterfront und Klinkerwand einer Altbauwohnung in Baden-Baden'),
    punkte: [
      { t: 'Anfahrt inklusive', x: `Baden-Baden liegt in unserem Anfahrtsradius: Im Umkreis von ${zusatzaufwand.anfahrtKm} km um Bühl ist die Anfahrt im Festpreis enthalten.` },
      { t: 'Festpreis je Objektklasse', x: `Ab ${preisNetto(wohnung.foto)} für eine Wohnung. Der Preis steht vor dem Termin fest und hängt vom Objekttyp ab, nicht von Stunden.` },
      { t: 'Bilder in der Regel nach 3 Werktagen', x: 'Einsatzfertig für Exposé, ImmoScout24, Ihre Website und Social Media.' },
      { t: 'Im Namen Ihres Büros', x: 'Beim Termin treten wir als Teil Ihrer Vermarktung auf: angekündigt, pünktlich und zurückhaltend.' },
    ],
    faq: {
      anfahrt: {
        q: 'Kommen Sie für einzelne Objekte nach Baden-Baden?',
        a: `Ja. Wir sitzen in Bühl, Baden-Baden gehört zu unserem Einsatzgebiet. Im Umkreis von ${zusatzaufwand.anfahrtKm} km um Bühl ist die Anfahrt inklusive, darüber berechnen wir ${preisNetto(zusatzaufwand.anfahrtJeKm)} je weiterem Kilometer (einfache Strecke).`,
      },
      preis: { q: 'Was kostet ein Immobilienfotograf in Baden-Baden?', a: preisAntwort('Baden-Baden') },
      drohne: {
        q: 'Sind Drohnenaufnahmen in Baden-Baden möglich?',
        a: 'Oft ja, aber nicht überall. Ob am Objekt geflogen werden darf, prüfen wir vor dem Termin, zum Beispiel wegen geschützter Bereiche, Wohngrundstücken in der Nachbarschaft oder der Nähe zum Flughafen Karlsruhe/Baden-Baden. Das Wetter entscheidet am Tag selbst.',
      },
      lieferung: { q: 'Wann erhalte ich die Bilder?', a: lieferAntwort },
    },
  },
  achern: {
    name: 'Achern',
    h1: 'Immobilienfotograf für Maklerbüros in Achern',
    einleitung: 'Wir fotografieren Wohnungen, Häuser und große Objekte in Achern und den Ortsteilen für Exposé und Portale: Fotos, Drohne und Video aus einem Termin, zum Festpreis je Objektklasse. Die Anfahrt von Bühl ist im Preis enthalten.',
    referenzTitel: 'Objekte aus der Nachbarschaft',
    referenzText: 'Ein Beispiel aus Achern zeigen wir, sobald wir es veröffentlichen dürfen. Bis dahin zwei Objekte aus dem Raum Bühl: eine Wohnung in Lauf und ein Mehrfamilienhaus in Bühlertal.',
    referenzen: ['wohnung-lauf', 'mehrparteienhaus-buehlertal'],
    // Kein Achern-Projekt veröffentlicht: Wohnung aus Lauf, im Alt-Text so benannt
    kopfbild: kopfbild('achern', 7040, 4689, 'Essbereich mit Holzwand und Terrassentür einer Wohnung in Lauf bei Bühl', 'essbereich'),
    punkte: [
      { t: 'Anfahrt inklusive', x: `Achern liegt in unserem Anfahrtsradius: Im Umkreis von ${zusatzaufwand.anfahrtKm} km um Bühl ist die Anfahrt im Festpreis enthalten.` },
      { t: 'Festpreis je Objektklasse', x: `Ab ${preisNetto(wohnung.foto)} für eine Wohnung. Der Preis steht vor dem Termin fest und hängt vom Objekttyp ab, nicht von Stunden.` },
      { t: 'Bilder in der Regel nach 3 Werktagen', x: 'Einsatzfertig für Exposé, ImmoScout24, Ihre Website und Social Media.' },
      { t: 'Im Namen Ihres Büros', x: 'Beim Termin treten wir als Teil Ihrer Vermarktung auf: angekündigt, pünktlich und zurückhaltend.' },
    ],
    faq: {
      anfahrt: {
        q: 'Kommen Sie für einzelne Objekte nach Achern?',
        a: `Ja. Wir sitzen in Bühl, Achern gehört zu unserem Einsatzgebiet. Im Umkreis von ${zusatzaufwand.anfahrtKm} km um Bühl ist die Anfahrt inklusive, darüber berechnen wir ${preisNetto(zusatzaufwand.anfahrtJeKm)} je weiterem Kilometer (einfache Strecke).`,
      },
      preis: { q: 'Was kostet ein Immobilienfotograf in Achern?', a: preisAntwort('Achern') },
      drohne: {
        q: 'Sind Drohnenaufnahmen in Achern möglich?',
        a: 'Oft ja, aber nicht überall. Ob am Objekt geflogen werden darf, prüfen wir vor dem Termin, zum Beispiel wegen Naturschutzgebieten oder Wohngrundstücken in der Nachbarschaft. Das Wetter entscheidet am Tag selbst.',
      },
      lieferung: { q: 'Wann erhalte ich die Bilder?', a: lieferAntwort },
    },
  },
};
