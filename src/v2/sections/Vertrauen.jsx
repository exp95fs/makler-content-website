import { Split } from '../fx.jsx';
import { images } from '../../content/site.js';
import { BewertungsKurz, BewertungsKarten, GoogleProfilLink } from './Bewertungen.jsx';

/**
 * Vertrauensleiste direkt unter dem Hero (CRO-Konzept, Abschnitt 2):
 * alle fünf Kundenlogos und der Google-Gesamtwert, schmal gehalten. Die
 * ausführlichen Bewertungskarten stehen weiter unten hinter den
 * Beispiel-Inseraten (Stimmen), damit Beweis und Bestätigung zusammen
 * wirken.
 *
 * Überschrift ohne "die mit uns arbeiten": eine laufende Zusammenarbeit
 * ist nicht für alle gezeigten Logos belegt. Alte Anker #kunden und
 * #bewertungen bleiben erreichbar.
 */
export function Vertrauensleiste({ titel = 'Für diese Immobilienprofis haben wir bereits fotografiert' }) {
  return (
    <section className="qb-start-vertrauen bg-linen-2" id="kunden" aria-label="Kunden und Bewertungen">
      <div className="v2-wrap">
        <p className="qb-start-vertrauen-titel">{titel}</p>
        <ul className="qb-kunden qb-kunden-kompakt">
          {images.logos.map((l) => (
            <li key={l.src} className="qb-kunde">
              <img src={l.src} alt={l.alt} loading="lazy" decoding="async" width="420" height="180" />
            </li>
          ))}
        </ul>
        <BewertungsKurz className="qb-start-bew" />
      </div>
    </section>
  );
}

export function Stimmen() {
  return (
    <section className="v2-sec tight bg-linen-2" id="bewertungen" aria-labelledby="stimmen-titel">
      <div className="v2-wrap">
        <div className="v2-sec-head center">
          <p className="v2-eyebrow" data-reveal>Stimmen</p>
          <Split as="h2" id="stimmen-titel" className="v2-h-display v2-h-lg">
            Das sagen unsere Kunden.
          </Split>
        </div>
        <BewertungsKarten />
        <p className="qb-bew-alle">
          <GoogleProfilLink>Alle Bewertungen bei Google ansehen</GoogleProfilLink>
        </p>
      </div>
    </section>
  );
}
