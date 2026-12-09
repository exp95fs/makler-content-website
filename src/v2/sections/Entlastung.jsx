import { Split, Magnetic } from '../fx.jsx';
import { Arrow } from '../ui.jsx';

/**
 * Entlastung (CRO-Konzept, Abschnitt 6). Ersetzt Leistungsversprechen,
 * "Warum Quadratblick" und Ablauf: drei Schritte, drei Nutzen und der
 * Vergleich "selbst fotografieren oder fotografieren lassen".
 *
 * Eigentümerabstimmung bleibt Option bei eingespielter Zusammenarbeit,
 * nicht Standard. Die Kostenzeile aus Konzept v1 (3 bis 4 Stunden à 50 €)
 * steht bewusst nicht im Vergleich: Sie erscheint erst, wenn Fabian die
 * Annahmen aus eigener Erfahrung bestätigt (Entscheidung E6).
 * Die technischen Details (Belichtungsreihen, Blending) stehen in der FAQ.
 */
const SCHRITTE = [
  {
    t: 'Objekt weitergeben',
    x: 'Sie nennen uns Adresse und Wunschtermin. Vorab erhalten Sie die Checkliste zur Vorbereitung, auf Wunsch auch direkt für den Eigentümer.',
  },
  {
    t: 'Termin und Aufnahmen',
    x: 'Wir sind zum vereinbarten Zeitpunkt vor Ort. Ist die Zusammenarbeit eingespielt, stimmen wir den Termin auf Wunsch direkt mit dem Eigentümer ab.',
  },
  {
    t: 'Fertige Bilder',
    x: 'Fotos erhalten Sie in der Regel innerhalb von 3 Werktagen, einsatzfertig für Portale und Exposé.',
  },
];

const NUTZEN = [
  {
    t: 'Fester Preis je Objektklasse',
    x: 'Sie wissen vor dem Termin, was die Produktion kostet. Der Preis richtet sich nach dem Objekttyp, nicht nach Stunden.',
  },
  {
    t: 'Wir treten in Ihrem Namen auf',
    x: 'Beim Termin begegnen wir dem Eigentümer als Teil Ihrer Vermarktung: angekündigt, pünktlich und zurückhaltend.',
  },
  {
    t: 'Sichtbar für den nächsten Eigentümer',
    x: 'Eigentümer vergleichen, wie Büros Objekte präsentieren. Wer sichtbar hochwertig vermarktet, empfiehlt sich für das nächste Mandat.',
  },
];

const VERGLEICH = [
  { k: 'Ihre Zeit', selbst: 'Abstimmung, Fahrt, Termin und Bearbeitung', wir: 'Wenige Minuten für die Weitergabe des Objekts' },
  { k: 'Ergebnis', selbst: 'Abhängig von Licht, Raum und Ausrüstung', wir: 'Belichtungsreihen, gerade Linien, natürliche Farben' },
  { k: 'Wirkung beim Eigentümer', selbst: 'Eigenleistung neben dem Tagesgeschäft', wir: 'Sichtbar professionelle Vermarktung' },
];

export function Entlastung() {
  return (
    <section className="v2-sec bg-linen-2 qb-start-entlastung" id="ablauf" aria-labelledby="ablauf-titel">
      {/* Frühere Anker, auf die Weiterleitungen und alte Links zeigen */}
      <span id="leistungen" className="qb-alt-anker" aria-hidden="true" />
      <span id="warum" className="qb-alt-anker" aria-hidden="true" />
      <div className="v2-wrap">
        <div className="v2-sec-head">
          <p className="v2-eyebrow" data-reveal>Ablauf</p>
          <Split as="h2" id="ablauf-titel" className="v2-h-display v2-h-lg">
            Sie geben das Objekt weiter. Wir erledigen den Rest.
          </Split>
        </div>

        <ol className="qb-start-schritte">
          {SCHRITTE.map((s, i) => (
            <li key={s.t} data-reveal data-delay={i * 0.06}>
              <span className="n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <h3>{s.t}</h3>
              <p>{s.x}</p>
            </li>
          ))}
        </ol>

        <ul className="qb-start-vorteile">
          {NUTZEN.map((n, i) => (
            <li key={n.t} data-reveal data-delay={i * 0.06}>
              <h3>{n.t}</h3>
              <p>{n.x}</p>
            </li>
          ))}
        </ul>

        <h3 className="qb-start-vergleich-titel" data-reveal>Selbst fotografieren oder fotografieren lassen?</h3>
        <div className="qb-start-vergleich" data-reveal>
          <table>
            <thead>
              <tr><td /><th scope="col">Selbst fotografieren</th><th scope="col">Mit Quadratblick</th></tr>
            </thead>
            <tbody>
              {VERGLEICH.map((z) => (
                <tr key={z.k}>
                  <th scope="row">{z.k}</th>
                  <td data-l="Selbst fotografieren">{z.selbst}</td>
                  <td data-l="Mit Quadratblick" className="wir">{z.wir}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="qb-start-entlastung-cta" data-reveal>
          <Magnetic strength={0.18}>
            <a className="v2-btn" href="#kontakt" data-cta="ablauf">Objekt anfragen <Arrow size={16} /></a>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
