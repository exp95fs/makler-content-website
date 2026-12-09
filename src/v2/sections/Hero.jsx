import { useEffect } from 'react';
import { Magnetic, gsap, prefersReducedMotion } from '../fx.jsx';
import { Arrow, Bild } from '../ui.jsx';
import { images, preisAb, preisNetto } from '../../content/site.js';
import { BewertungsKurz } from './Bewertungen.jsx';

/**
 * Hero des Onepagers: Optik wie im bisherigen Onepager (Hintergrundbild
 * mit Zoom und Parallax, Leitsatz "Bilder, die Ihre Objekte herausheben.").
 *
 * Die H1 trägt das Suchthema (Immobilienfotografie für Maklerbüros plus
 * Orte) und steht als Dachzeile; der Leitsatz ist optisch die große
 * Überschrift, im HTML ein Absatz. Neu gegenüber dem alten Stand: drei
 * Nutzenzeilen aus der Kampagnenseite und "Objekt anfragen" als
 * einheitlicher Button. Keine Aussage "schneller vermittelt" (unbelegt).
 *
 * Eyebrow, Leitsatz, Lead und CTAs tragen bewusst KEINE Reveal-Animation:
 * sie sind im vorgerenderten HTML sofort sichtbar und verzögern weder die
 * Lesbarkeit noch den Largest Contentful Paint.
 */
export const NUTZEN = [
  'Mehr Aufmerksamkeit und Anfragen für Ihre Inserate',
  'Weniger Besichtigungen ohne Ergebnis',
  'Ein starkes Argument im Gespräch mit Eigentümern',
];

export const Haken = () => (
  <svg className="haken" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
);

export function Hero() {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const tween = gsap.fromTo('.v2-hero-media img',
      { scale: 1.14 }, { scale: 1, duration: 2.4, ease: 'power2.out' });
    return () => tween.kill();
  }, []);

  return (
    <section className="v2-hero" id="top" aria-labelledby="hero-titel">
      <div className="v2-hero-media">
        {/* Querformat: Wohnbereich; Hochformat (Handy): Wohnhaus wie bisher */}
        <Bild src={images.hero} vorrang sizes="100vw" data-parallax="14"
              alternativ={{ src: images.heroHochformat, media: '(orientation: portrait)' }}
              alt="Heller Wohnbereich mit Balkontür, im Hochformat Wohnhaus mit Holzfassade, Aufnahmen von Quadratblick" />
      </div>
      <div className="v2-hero-scrim" />
      <div className="v2-hero-content">
        <h1 id="hero-titel" className="v2-eyebrow on-dark qb-hero-dach">
          Immobilienfotografie für Maklerbüros in Bühl, Baden-Baden und Achern
        </h1>
        <p className="v2-h-display v2-h-xl v2-hero-h" style={{ marginTop: 20 }}>
          Bilder, die Ihre Objekte herausheben.
        </p>
        <p className="v2-lead v2-hero-lead">
          Fotos, Drohnenaufnahmen und Objektvideos aus einem Termin, einsatzfertig für
          Exposé und Portale. Zum Festpreis je Objektklasse.
        </p>
        <ul className="qb-kl-haken qb-hero-nutzen">
          {NUTZEN.map((n) => <li key={n}><Haken />{n}</li>)}
        </ul>
        <p className="v2-hero-preis">ab {preisNetto(preisAb)}</p>
        <div className="v2-hero-ctas">
          <Magnetic>
            <a className="v2-btn" href="#kontakt" data-cta="hero">
              Objekt anfragen <Arrow />
            </a>
          </Magnetic>
          <Magnetic>
            <a className="v2-btn ghost on-dark" href="#referenzen">
              Beispiel-Inserate ansehen
            </a>
          </Magnetic>
        </div>
        <BewertungsKurz className="qb-start-bew on-dark" />
      </div>
      <div className="v2-hero-scroll" aria-hidden="true">
        <span>Scroll</span>
        <span className="line" />
      </div>
    </section>
  );
}
