import { Magnetic } from '../fx.jsx';
import { Arrow } from '../ui.jsx';
import { preisAb, preisNetto } from '../../content/site.js';
import { VorherNachher } from './VorherNachher.jsx';
import { PAARE } from './VorherNachherSektion.jsx';

/**
 * Hero der Startseite (CRO-Konzept 09.12.2026, Entscheidung E1).
 *
 * Die Keyword-Zeile ist die H1 und steht in Dachzeilen-Position, der
 * Leitsatz aus der Kampagne ist die große sichtbare Überschrift darunter.
 * So bleibt "Immobilienfotografie … Bühl, Baden-Baden und Achern" das
 * Hauptthema für Suchmaschinen, und Karte, Kampagnenseite und Startseite
 * sprechen mit demselben Satz.
 *
 * Statt des abgedunkelten Hintergrundbilds zeigt der Hero das stärkste
 * Vorher-Nachher-Paar: Problem und Lösung im ersten Bildschirm.
 * Texte ohne Reveal-Animation, sofort im vorgerenderten HTML sichtbar.
 */
export const NUTZEN = [
  'Mehr Aufmerksamkeit und Anfragen für Ihre Inserate',
  'Weniger Besichtigungen ohne Ergebnis',
  'Ein starkes Argument im Gespräch mit Eigentümern',
];

const Haken = () => (
  <svg className="haken" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
);

export function Hero() {
  const [staerkstes] = PAARE;
  return (
    <section className="qb-start-hero" id="top" aria-labelledby="hero-titel">
      <div className="v2-wrap qb-start-hero-raster">
        <div className="text">
          <h1 id="hero-titel" className="v2-eyebrow on-dark qb-start-hero-h1">
            Immobilienfotografie für Maklerbüros in Bühl, Baden-Baden und Achern
          </h1>
          <p className="v2-h-display v2-h-lg qb-start-leitsatz">
            Die wichtigste Besichtigung findet ohne Sie statt.
          </p>
          <p className="v2-lead on-dark qb-start-hero-lead">
            Ob Interessenten Ihr Objekt besichtigen, entscheiden sie am Bildschirm, oft schon in
            der Ergebnisliste. Wir fotografieren Ihre Objekte so, dass sie dort auffallen: Fotos,
            Drohne und Video aus einem Termin, zum Festpreis je Objektklasse.
          </p>
          <ul className="qb-kl-haken qb-start-nutzen">
            {NUTZEN.map((n) => <li key={n}><Haken />{n}</li>)}
          </ul>
          <div className="qb-start-hero-ctas">
            <Magnetic>
              <a className="v2-btn" href="#kontakt" data-cta="hero">Objekt anfragen <Arrow /></a>
            </Magnetic>
            <a className="qb-start-textlink" href="#vorher-nachher">Vorher und nachher ansehen</a>
          </div>
          <p className="qb-start-hero-zeile">
            Festpreis ab {preisNetto(preisAb)} · Rückmeldung innerhalb eines Werktags
          </p>
        </div>
        <figure className="qb-start-hero-bild">
          <VorherNachher vorher={staerkstes.vorher} nachher={staerkstes.nachher}
                         beschriftung={staerkstes.label} vorrang
                         sizes="(max-width: 900px) calc(100vw - 40px), 48vw" />
          <figcaption>Links das bisherige Inseratsbild, rechts unsere Neuaufnahme desselben Raums.</figcaption>
        </figure>
      </div>
    </section>
  );
}
