/**
 * Seitenstruktur der Website. Einzige Quelle für Pfade, Titel, Meta
 * Descriptions und Brotkrumen. Prerender, Sitemap, Navigation und
 * JSON-LD lesen von hier.
 *
 * `index: false` hält eine Seite aus der Sitemap und setzt noindex.
 * `robots` ersetzt bei nicht indexierbaren Seiten den Standard
 * "noindex, follow".
 */
export const SEITEN = {
  start: {
    pfad: '/',
    name: 'Startseite',
    title: 'Immobilienfotograf Bühl, Baden-Baden & Achern | Quadratblick',
    description: 'Immobilienfotografie für Maklerbüros in Bühl, Baden-Baden und Achern. Festpreis je Objektklasse, Drohnenaufnahmen und Objekt-Kurzvideo zubuchbar.',
  },
  // Ortsseiten (Entscheidung E3): indexierbar, in der Sitemap, verlinkt im
  // Footer. Inhalte in src/content/orte.js.
  badenBaden: {
    pfad: '/immobilienfotograf-baden-baden/',
    name: 'Immobilienfotograf Baden-Baden',
    title: 'Immobilienfotograf Baden-Baden für Makler | Quadratblick',
    description: 'Immobilienfotografie für Maklerbüros in Baden-Baden: Referenzen aus Baden-Baden, Festpreis je Objektklasse, Anfahrt inklusive, Bilder in der Regel nach 3 Werktagen.',
    ort: 'baden-baden',
  },
  achern: {
    pfad: '/immobilienfotograf-achern/',
    name: 'Immobilienfotograf Achern',
    title: 'Immobilienfotograf Achern für Makler | Quadratblick',
    description: 'Immobilienfotografie für Maklerbüros in Achern: Fotos, Drohne und Video zum Festpreis je Objektklasse, Anfahrt von Bühl inklusive, Bilder in der Regel nach 3 Werktagen.',
    ort: 'achern',
  },
  // Für bestehende Kunden: nicht in Navigation und Sitemap, noindex, kein
  // Canonical (head.js setzt beides nur für indexierbare Seiten).
  objektAnfragen: {
    pfad: '/objekt-anfragen/',
    name: 'Neues Objekt anfragen',
    title: 'Neues Objekt anfragen | Quadratblick',
    description: 'Für bestehende Kunden: Objektklasse, Ergänzungen und Wunschtermin für ein neues Objekt in einem Durchgang anfragen.',
    index: false,
  },
  // Kampagnenseite der Postkarten-Aktion (QR-Code). Nicht in Navigation und
  // Sitemap, noindex, nofollow.
  kennenlernen: {
    pfad: '/kennenlernen/',
    name: 'Kennenlernpaket für Maklerbüros',
    title: 'Kennenlernpaket für Maklerbüros | Quadratblick',
    description: 'Das Kennenlernpaket von Quadratblick für Maklerbüros in Bühl, Baden-Baden, Achern und Umgebung.',
    index: false,
    robots: 'noindex, nofollow',
  },
  // Eigene Besuche von der Zählung ausnehmen (localStorage qb_intern). Nicht
  // verlinkt, nicht in der Sitemap, noindex, nofollow.
  intern: {
    pfad: '/intern/',
    name: 'Intern',
    title: 'Intern | Quadratblick',
    description: 'Interne Einstellung für Quadratblick.',
    index: false,
    robots: 'noindex, nofollow',
  },
  nichtGefunden: {
    pfad: '/404.html',
    name: 'Seite nicht gefunden',
    title: 'Seite nicht gefunden | Quadratblick',
    description: 'Die angefragte Seite gibt es nicht. Von hier geht es zurück zur Startseite, zu den Preisen oder zur Anfrage.',
    index: false,
  },
};

/** Pfad aus der Adresszeile auf eine Seite abbilden. */
export function seiteZuPfad(pfad) {
  const norm = pfad.endsWith('/') || pfad.endsWith('.html') ? pfad : `${pfad}/`;
  const key = Object.keys(SEITEN).find((k) => SEITEN[k].pfad === norm);
  return key || 'nichtGefunden';
}
