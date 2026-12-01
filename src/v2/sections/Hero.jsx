import { useEffect } from 'react';
import { Magnetic, gsap, prefersReducedMotion } from '../fx.jsx';
import { Arrow, Bild } from '../ui.jsx';
import { images, preisAb, preisNetto } from '../../content/site.js';

/**
 * Hero des Onepagers. Gestaltung und Texte wie im bisherigen Onepager.
 *
 * Subline wie im bisherigen Onepager (auf Wunsch von Fabian), Region
 * Bühl, Baden-Baden, Achern statt Ortenau.
 *
 * Eyebrow, H1, Lead und CTAs tragen bewusst KEINE
 * Reveal-Animation: sie sind im vorgerenderten HTML sofort sichtbar und
 * verzögern weder die Lesbarkeit noch den Largest Contentful Paint.
 * Das Hintergrundbild zoomt beim Laden leicht aus und läuft mit Parallax.
 */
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
        <p className="v2-eyebrow on-dark">Immobilienfotografie · Raum Bühl · Baden-Baden · Achern</p>
        <h1 id="hero-titel" className="v2-h-display v2-h-xl v2-hero-h" style={{ marginTop: 20 }}>
          Bilder, die Ihre Objekte herausheben.
        </h1>
        <p className="v2-lead v2-hero-lead">
          Professionelle Immobilienfotografie für Maklerbüros im Raum Bühl,
          Baden-Baden, Achern und Umgebung. Hochwertiger Content, der qualifizierte
          Anfragen bringt, Ihre Objekte schneller vermittelt und Ihre Marke
          sichtbar macht.
        </p>
        <p className="v2-hero-preis">ab {preisNetto(preisAb)}</p>
        <div className="v2-hero-ctas">
          <Magnetic>
            <a className="v2-btn" href="#kontakt" data-cta="hero">
              Unverbindlich anfragen <Arrow />
            </a>
          </Magnetic>
          <Magnetic>
            <a className="v2-btn ghost on-dark" href="#referenzen">
              Beispiel-Inserate ansehen
            </a>
          </Magnetic>
        </div>
      </div>
      <div className="v2-hero-scroll" aria-hidden="true">
        <span>Scroll</span>
        <span className="line" />
      </div>
    </section>
  );
}
