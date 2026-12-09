import { Split, Magnetic } from '../fx.jsx';
import { Arrow } from '../ui.jsx';
import { VorherNachher } from './VorherNachher.jsx';
import k from '../../content/kennenlernen.json';
import bilder from '../../content/kennenlernen-bilder.json';

/**
 * Vorher-Nachher (CRO-Konzept, Abschnitt 5): dieselben drei Bildpaare wie
 * auf /kennenlernen/, alle aus bereits inserierten Objekten. Der Button
 * führt zum Formular und wählt das Anliegen "Bestehendes Inserat neu
 * fotografieren" vor (data-anliegen, Kontakt.jsx).
 *
 * Die Kundenrückmeldung steht ohne Zahl und ohne Namen: eine telefonische
 * Rückmeldung, von Fabian bestätigt (01.12.2026), kein freigegebenes Zitat.
 */
export const PAARE = k.bildpaare.map((p) => ({
  label: p.label,
  vorher: { meta: bilder[p.vorher], alt: p.altVorher },
  nachher: { meta: bilder[p.nachher], alt: p.altNachher },
}));

const SLIDER = '(max-width: 760px) calc(100vw - 40px), 33vw';

export function VorherNachherSektion() {
  return (
    <section className="v2-sec tight bg-ink qb-start-vn" id="vorher-nachher" aria-labelledby="vn-titel">
      <div className="v2-wrap">
        <div className="v2-sec-head qb-kopf-abstand">
          <p className="v2-eyebrow on-dark" data-reveal>Vorher und nachher</p>
          <Split as="h2" id="vn-titel" className="v2-h-display v2-h-lg">
            <span className="zeile">Derselbe Raum.</span>{' '}<span className="zeile">Ein anderer erster Eindruck.</span>
          </Split>
        </div>
        <div className="qb-kl-slider">
          {PAARE.map((p) => (
            <figure key={p.label}>
              <VorherNachher vorher={p.vorher} nachher={p.nachher} beschriftung={p.label} sizes={SLIDER} />
            </figure>
          ))}
        </div>
        <p className="qb-kl-slider-text">
          Alle drei Objekte waren bereits inseriert. Links das bisherige Inseratsbild, eine einfache
          Handyaufnahme. Rechts die Neuaufnahme desselben Raums mit professioneller Kamera.
        </p>
        <p className="qb-start-vn-rueckmeldung" data-reveal>
          Nach der Neufotografie bestehender Inserate hat uns ein Kunde von deutlich mehr Anfragen berichtet.
        </p>
        <div className="qb-start-vn-cta" data-reveal>
          <Magnetic>
            <a className="v2-btn" href="#kontakt" data-cta="vorher_nachher" data-anliegen="bestand">
              Bestehendes Inserat neu fotografieren lassen <Arrow size={16} />
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
