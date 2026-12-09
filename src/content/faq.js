/**
 * Häufige Fragen der Startseite. Einzige Quelle für die sichtbare FAQ
 * (src/v2/sections/Faq.jsx) und das FAQPage-Schema (src/v2/head.js), damit
 * Schema-Text und sichtbarer Text immer übereinstimmen.
 *
 * Antworten nur mit belegten Angaben. Lieferzeit, Korrekturrunde und
 * Nutzungsrechte geben die AGB wieder (§ 3 Abs. 6, § 7 Abs. 2 und 3,
 * § 8 Abs. 2 und 4); ändern sich die AGB, hier nachziehen. Keine
 * pauschale Eigentümerkoordination, keine Zusage "Sie müssen nicht dabei
 * sein", keine Express- oder Nachberechnungszusage.
 */
import { fotoklassen, ergaenzungen, zusatzaufwand, preisNetto, preisVoll } from './site.js';

const [wohnung, efh, mfh] = fotoklassen;
const drohne = ergaenzungen.find((e) => e.key === 'drohne');
const kurzvideo = ergaenzungen.find((e) => e.key === 'kurzvideo');

export const FRAGEN_START = {
  produktion: {
    q: 'Was kostet die Produktion?',
    a: `Der Preis richtet sich nach dem Objekttyp und steht vor dem Termin fest: ${preisVoll(wohnung.foto)} für eine Wohnung, ${preisVoll(efh.foto)} für ein Einfamilienhaus (inklusive Doppelhaushälfte und Reihenhaus), ${preisVoll(mfh.foto)} für Mehrparteienhäuser und große Objekte. Drohnenaufnahmen lassen sich für ${preisVoll(drohne.preis)} ergänzen, ein Objekt-Kurzvideo für ${preisVoll(kurzvideo.preis)}. Gewerbe- und Sonderobjekte auf Anfrage. Die Anfahrt ist im Umkreis von ${zusatzaufwand.anfahrtKm} km um Bühl inklusive, darüber kostet jeder weitere Kilometer ${preisNetto(zusatzaufwand.anfahrtJeKm)} (einfache Strecke). Erweiterte Retusche und zusätzliche Zeit vor Ort berechnen wir mit ${preisNetto(zusatzaufwand.jeStunde)} pro Stunde, mindestens ${preisNetto(zusatzaufwand.mindestens)}.`,
  },
  zeit: {
    q: 'Wie viel Zeit kostet mich das?',
    a: 'Wenig. Sie stellen die Anfrage, wir stimmen Termin und Umfang mit Ihnen ab, schicken vorab die Checkliste zur Objektvorbereitung und sind zum vereinbarten Zeitpunkt vor Ort. Die ersten Projekte stimmen wir eng miteinander ab. Ist die Zusammenarbeit eingespielt, übernehmen wir auf Wunsch auch die Terminabstimmung mit dem Eigentümer.',
  },
  eigentuemer: {
    q: 'Wer spricht mit dem Eigentümer?',
    a: 'Das legen wir gemeinsam fest. Bei eingespielter Zusammenarbeit übernehmen wir auf Wunsch die Abstimmung direkt. Vor Ort treten wir als Teil Ihrer Vermarktung auf, nicht als unabhängiger Dienstleister. Der Verkauf einer Immobilie ist für Eigentümer ein sensibler Vorgang, entsprechend verhalten wir uns: angekündigt, pünktlich, zurückhaltend und im Namen Ihres Büros.',
  },
  // Einwand-Fragen aus dem Kampagnenkonzept v1 (Notion), auf "wir" und die
  // Startseite umgestellt, ohne Bezug auf das Kennenlernpaket. Statt "3 bis 4
  // Stunden" (Schätzung eines Kunden) bewusst "mehrere Stunden".
  vorOrt: {
    q: 'Ich bin ohnehin vor Ort. Warum sollte ich dafür bezahlen?',
    a: 'Weil ein Fototermin selten nur ein Fototermin ist. Abstimmung mit dem Eigentümer, Fahrt, Aufnahmen und Bearbeitung summieren sich schnell auf mehrere Stunden. Diese Zeit bekommen Sie zurück, und Ihr Inserat bekommt Bilder, die auch bei schwierigem Licht überzeugen.',
  },
  guenstig: {
    q: 'Lohnt sich das auch bei günstigeren Objekten?',
    a: 'Gerade dort, wo ein Objekt schwer zu fotografieren ist oder schon länger online steht, ist der Unterschied oft am größten. Der Preis richtet sich nach dem Objekttyp, nicht nach dem Kaufpreis.',
  },
  fotograf: {
    q: 'Wir arbeiten bereits mit einem Fotografen.',
    a: 'Dann wissen Sie, was gute Bilder bewirken. Ein zweiter Partner hilft, wenn es in Spitzenzeiten eng wird. Am einfachsten testen Sie uns an einem einzelnen Objekt, ohne Abo und ohne Bindung.',
  },
  vorbereitung: {
    q: 'Wie muss die Immobilie vorbereitet sein?',
    a: 'Aufgeräumt, zugänglich, persönliche Gegenstände entfernt, Außenbereiche in ordentlichem Zustand. Die Checkliste dazu geht vorab an Sie und auf Wunsch direkt an den Eigentümer. Ist ein Objekt nicht so weit, kostet das Zeit vor Ort, die wir dann gemeinsam einplanen müssen.',
  },
  nachTermin: {
    q: 'Was passiert nach dem Termin?',
    // Technische Details aus dem früheren Ablauf (Schritte 04 und 05)
    a: 'Wir fotografieren jeden Raum in Belichtungsreihen, abgestimmt auf Licht und Ausblick. In der Bearbeitung setzen wir die Reihen von Hand zusammen, gleichen Fensterausblicke aus und stimmen Farbe und Kontrast je Bild ab. Danach erhalten Sie die fertigen Aufnahmen digital, einsatzfertig für Exposé, Portale und Ihre Kanäle.',
  },
  lieferung: {
    q: 'Wann erhalte ich die Bilder?',
    // AGB § 3 Abs. 6. Offene Entscheidung E2: vor dem Merge bestätigen,
    // dass 3 Werktage verlässlich eingehalten werden.
    a: 'Fotos erhalten Sie in der Regel innerhalb von 3 Werktagen nach dem Aufnahmetermin, Videos innerhalb von 10 Werktagen. Gilt für Ihr Objekt eine andere Frist, nennen wir sie mit unserer Bestätigung. Die Aufnahmen werden digital bereitgestellt.',
  },
  korrekturen: {
    q: 'Sind Korrekturen enthalten?',
    // AGB § 7 Abs. 2 und 3
    a: 'Ja, je Leistung eine gesammelte Korrekturrunde. Bei Fotos umfasst sie Nachbesserungen im Rahmen der Standardbearbeitung und den Austausch von bis zu drei Bildern gegen andere Aufnahmen desselben Termins, bei Videos Anpassungen von Schnittfolge, Texteinblendungen und Länge. Weitere Runden und neue Wünsche nach der Lieferung berechnen wir nach Aufwand.',
  },
  wetter: {
    q: 'Was passiert bei schlechtem Wetter?',
    a: 'Die Innenaufnahmen sind weitgehend wetterunabhängig. Ob Außen- und Drohnenaufnahmen wie geplant möglich sind, hängt von Witterung und Standort ab. Das stimmen wir vor dem Termin mit Ihnen ab, ebenso, ob am Standort geflogen werden darf.',
  },
  ergaenzen: {
    q: 'Was lässt sich ergänzen?',
    a: `Zu jeder Objektklasse lassen sich Drohnenaufnahmen für ${preisVoll(drohne.preis)} und ein Objekt-Kurzvideo für ${preisVoll(kurzvideo.preis)} ergänzen. Was für ein Objekt sinnvoll ist, unterscheidet sich stark, deshalb stimmen wir das in einem kurzen Gespräch ab, statt es pauschal mitzuverkaufen.`,
  },
  social: {
    q: 'Liefern Sie auch Inhalte für Social Media?',
    a: 'Für bestehende Kunden auf Anfrage. Umfang und Kanäle stimmen wir dann individuell ab.',
  },
  rechte: {
    q: 'Wie dürfen die Bilder genutzt werden?',
    // AGB § 8 Abs. 2 und 4
    a: 'Mit vollständiger Zahlung dürfen Sie Bilder und Videos zeitlich und räumlich unbeschränkt für die Vermarktung des Objekts nutzen, ob Verkauf oder Vermietung: in Immobilienportalen, auf Ihrer Website, in Exposés, in sozialen Medien, Anzeigen und im Schaufenster, auch als Referenz für Ihre Vermarktungsarbeit nach Abschluss der Vermarktung. Nicht enthalten sind die Nutzung für andere Objekte und die Weitergabe an Dritte, etwa an andere Makler. Erweiterte Rechte bieten wir auf Anfrage an.',
  },
};
