import { Split } from '../fx.jsx';
import { images } from '../../content/site.js';
import { BewertungsZeile, BewertungsKarten, GoogleProfilLink } from './Bewertungen.jsx';

/**
 * Kunden und Bewertungen als eine Vertrauenssektion des Onepagers:
 * Überschrift, Kundenlogos (feste Box je Logo wie im bisherigen Onepager),
 * direkt darunter Google-Gesamtwert, Bewertungskarten und der Link zu allen
 * Bewertungen. Die Bewertungen kommen aus src/content/bewertungen.json
 * (ohne Google-Einbindung, siehe Bewertungen.jsx).
 *
 * Überschrift ohne "die mit uns arbeiten" bzw. "Setzen auf", weil eine
 * laufende Zusammenarbeit nicht für alle gezeigten Logos belegt ist, und
 * ohne "Makler", weil nicht alle Kunden Makler sind. Die Logos sind nicht
 * mit den (anonymen) Beispiel-Inseraten verknüpft.
 */
export function LogoSektion() {
  return (
    <section className="v2-sec tight bg-linen-2" id="kunden" aria-labelledby="kunden-titel">
      <div className="v2-wrap">
        <div className="v2-sec-head center">
          <p className="v2-eyebrow" data-reveal>Unsere Kunden</p>
          <Split as="h2" id="kunden-titel" className="v2-h-display v2-h-lg">
            Kunden aus der Region, für die wir fotografiert haben.
          </Split>
        </div>

        <ul className="qb-kunden">
          {images.logos.map((l, i) => (
            <li key={l.src} className="qb-kunde" data-reveal data-delay={Math.min(i * 0.08, 0.3)}>
              <img src={l.src} alt={l.alt} loading="lazy" decoding="async" width="420" height="180" />
            </li>
          ))}
        </ul>

        <div className="qb-kunden-bewertungen" id="bewertungen">
          <BewertungsZeile verlinkt className="center" />
          <BewertungsKarten />
          <p className="qb-bew-alle">
            <GoogleProfilLink>Alle Bewertungen bei Google ansehen</GoogleProfilLink>
          </p>
        </div>
      </div>
    </section>
  );
}
