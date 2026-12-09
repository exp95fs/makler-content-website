import { Split } from '../fx.jsx';
import markt from '../../content/markt.json';

/**
 * Markt und Feldversuch (CRO-Konzept, Abschnitte 3 und 4): erst der
 * Marktdruck, dann der Hebel, dann der Brückensatz. Direkt danach folgt
 * die Vorher-Nachher-Sektion, damit zwischen Problem und Lösung nichts
 * anderes steht.
 *
 * Nur am Original geprüfte Werte (src/content/markt.json), jede Zahl mit
 * Fußnote. Statt "−1,4 % Nutzer" zeigt die Startseite "ca. +21 % Inserate
 * je Website-Nutzer" als gekennzeichnete eigene Rechnung (Entscheidung E4).
 * Zahlen stehen als Endwert im HTML, ohne Hochzählen.
 */
const KENNZAHLEN = markt.startseite.map((key) => markt.werte[key]);
const fv = markt.feldversuch;
const zahl = (n) => n.toLocaleString('de-DE');
const plus = Math.round((fv.profi / fv.amateur - 1) * 100);

const Fn = ({ n }) => <sup className="qb-kl-fn">{n}</sup>;

export function Markt() {
  return (
    <section className="v2-sec bg-linen qb-start-markt" id="markt" aria-labelledby="markt-titel">
      <div className="v2-wrap">
        <div className="v2-sec-head">
          <p className="v2-eyebrow" data-reveal>Der Immobilienmarkt {markt.stand.slice(-4)}</p>
          <Split as="h2" id="markt-titel" className="v2-h-display v2-h-lg">
            Mehr Inserate. Gleich viele Suchende. Längere Vermarktung.
          </Split>
        </div>

        <ul className="qb-kl-kennzahlen" data-reveal>
          {KENNZAHLEN.map((z) => (
            <li key={z.wert}>
              <p className="wert">{z.wert}</p>
              <p className="text">{z.textStart || z.text}<Fn n={z.fn} /></p>
            </li>
          ))}
        </ul>

        <p className="v2-lead qb-start-markt-text" data-reveal>
          Ihr Objekt konkurriert mit deutlich mehr Angeboten um denselben Blick. Was in der
          Ergebnisliste nicht auffällt, wird nicht geöffnet. Und was nicht geöffnet wird, wird
          nicht besichtigt.
        </p>

        <h3 className="qb-start-markt-zwischen" data-reveal>
          Der richtige Käufer sollte nicht einfach an Ihrem Inserat vorbeiscrollen.
        </h3>

        <figure className="qb-kl-karte dunkel qb-kl-beweis" data-reveal>
          <figcaption>
            <span className="marke">Feldversuch: dieselbe Wohnung, nur andere Fotos<Fn n={1} /></span>
            <span className="titel">Fast doppelt so viele Aufrufe</span>
          </figcaption>
          <dl className="balken">
            <div style={{ '--anteil': 1 }}>
              <dt>Mit Profifotos</dt>
              <dd><span className="balken-fill" aria-hidden="true" /><span className="zahl">{zahl(fv.profi)}</span></dd>
            </div>
            <div style={{ '--anteil': fv.amateur / fv.profi }}>
              <dt>Mit Amateurfotos</dt>
              <dd><span className="balken-fill" aria-hidden="true" /><span className="zahl">{zahl(fv.amateur)}</span></dd>
            </div>
          </dl>
          <p className="fuss">
            <span className="abzeichen">+{plus} % Aufrufe</span>
            <span>Derselbe Text, dieselbe Plattform, jeweils elf Tage online.</span>
          </p>
        </figure>

        <p className="qb-kl-schluss" data-reveal>
          <span>Den Markt können Sie nicht ändern.</span>
          <span>Die Aufmerksamkeit, die Ihr Inserat erhält, schon.</span>
        </p>

        <p className="qb-kl-fussnoten">
          {markt.fussnoten.map((f) => (
            <span key={f.nr}>
              <sup>{f.nr}</sup>{' '}
              {f.link ? <a href={f.link} target="_blank" rel="noopener noreferrer">{f.name}</a> : f.name}: {f.text}{' '}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
