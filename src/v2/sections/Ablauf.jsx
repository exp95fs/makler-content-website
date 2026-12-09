import { Split } from '../fx.jsx';
import { Arrow } from '../ui.jsx';
import { ablauf } from '../../content/site.js';

/**
 * Der Ablauf einer Produktion als eigene Sektion, wie im bisherigen
 * Onepager. Texte der Schritte stehen in site.js (`ablauf`), dort auch die
 * Korrekturen zur Eigentümerkoordination und zur Bereitstellung.
 *
 * Darunter der Vergleich "Selbst fotografieren oder fotografieren lassen?"
 * aus dem CRO-Konzept, ohne Kostenzeile (dafür fehlen eigene Zahlen).
 * #leistungen und #warum bleiben als Anker erhalten, weil Weiterleitungen
 * der früheren Unterseiten und alte Links dorthin zeigen.
 */
const VERGLEICH = [
  { k: 'Ihre Zeit', selbst: 'Abstimmung, Fahrt, Termin und Bearbeitung', wir: 'Wenige Minuten für die Weitergabe des Objekts' },
  { k: 'Ergebnis', selbst: 'Abhängig von Licht, Raum und Ausrüstung', wir: 'Belichtungsreihen, gerade Linien, natürliche Farben' },
  { k: 'Wirkung beim Eigentümer', selbst: 'Eigenleistung neben dem Tagesgeschäft', wir: 'Sichtbar professionelle Vermarktung' },
];

export function Ablauf() {
  return (
    <section className="v2-sec bg-linen-2" id="ablauf" aria-labelledby="ablauf-titel">
      <span id="leistungen" className="qb-alt-anker" aria-hidden="true" />
      <span id="warum" className="qb-alt-anker" aria-hidden="true" />
      <div className="v2-wrap">
        <div className="qb-ablauf">
          <div className="kopf">
            <p className="v2-eyebrow" data-reveal>Ablauf</p>
            <Split as="h2" id="ablauf-titel" className="v2-h-display v2-h-lg">
              So läuft die Zusammenarbeit.
            </Split>
            <p className="v2-lead" data-reveal>
              Sie stellen die Anfrage, den Rest begleiten wir: von der Abstimmung bis zu
              den fertigen Bildern.
            </p>
            <div className="ctas" data-reveal>
              <a className="v2-btn ghost sm" href="#kontakt" data-cta="ablauf">Objekt anfragen</a>
              <a className="v2-btn ghost sm" href="#kontakt">Erst kurz sprechen</a>
            </div>
          </div>

          <ol className="liste">
            {ablauf.map((s, i) => (
              <li key={s.t} data-reveal data-delay={Math.min(i * 0.06, 0.3)}>
                <span className="n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h3>{s.t}</h3>
                <p className="x">{s.x}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="qb-ablauf-vergleich">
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
          <a className="v2-btn qb-ablauf-vergleich-cta" href="#kontakt" data-cta="vergleich" data-reveal>
            Objekt anfragen <Arrow size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
