import { useEffect, useRef, useState } from 'react';
import { useSmoothScroll, springeZu } from '../fx.jsx';
import { Arrow } from '../ui.jsx';
import { track, useKlickTracking } from '../tracking.js';
import { VorherNachherBuehne } from '../sections/VorherNachher.jsx';
import { KennenlernFormular } from '../sections/KennenlernFormular.jsx';
import { BewertungsKurz, BewertungsKarten } from '../sections/Bewertungen.jsx';
import logoWhite from '../../assets/logo/quadratblick-logo-weiss-400.png';
import k from '../../content/kennenlernen.json';
import bilder from '../../content/kennenlernen-bilder.json';
import { preis, preisAb } from '../../content/site.js';

/**
 * Kampagnen-Landingpage /kennenlernen für die postalische Akquise (QR-Code
 * auf der Karte). Eine Handlung: das Kennenlernpaket anfragen.
 *
 * Aufbau nach Briefing Version 3 (01.12.2026), genau drei Abschnitte:
 *   1. Einstieg mit Vorher-Nachher-Bühne
 *   2. Vertrauen (Video, Logos, Google, Bewertungen)
 *   3. Angebot mit Gegenüberstellung und Formular
 *
 * Ohne Navigation und ohne Links in die übrige Website, außer Impressum und
 * Datenschutz. noindex, nofollow, nicht in der Sitemap (seiten.js). Alle
 * veränderlichen Werte stehen in src/content/kennenlernen.json, die
 * Bewertungen in src/content/bewertungen.json.
 */

const telHref = `tel:${k.telefon.replace(/[^\d+]/g, '')}`;
const gesamt = k.wertpositionen.reduce((s, w) => s + (w.wert || 0), 0);
const vorteil = gesamt - k.preisPaket;
const plaetze = `${k.plaetzeProMonat} ${k.plaetzeProMonat === 1 ? 'Platz' : 'Plätze'}`;

const PAARE = k.bildpaare.map((p) => ({
  label: p.label,
  vorher: { meta: bilder[p.vorher], alt: p.altVorher },
  nachher: { meta: bilder[p.nachher], alt: p.altNachher },
}));
const BUEHNE = '(max-width: 900px) calc(100vw - 40px), 640px';

const NUTZEN = [
  'Mehr Aufmerksamkeit und Anfragen für Ihre Inserate',
  'Weniger Besichtigungen ohne Ergebnis',
  'Ein starkes Argument im Gespräch mit Eigentümern',
];

/** Kampagnenwelle aus ?welle=XX, nur kurze, unkritische Kennungen. */
function useWelle() {
  const [welle, setWelle] = useState('');
  useEffect(() => {
    const w = new URLSearchParams(window.location.search).get('welle') || '';
    if (/^[A-Za-z0-9_-]{1,12}$/.test(w)) setWelle(w);
  }, []);
  return welle;
}

const Haken = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
);

function Wert({ w }) {
  if (w.art === 'regulaer') return <>regulär <s>ab {preis(w.wert)}</s></>;
  if (w.art === 'gegenwert') return <>Gegenwert ab {preis(w.wert)}*</>;
  return 'inklusive';
}

function Video({ welle }) {
  const gestartet = useRef(false);
  if (!k.video.vorhanden) {
    return <div className="qb-kl-video platzhalter"><p>[Platzhalter: Datei folgt nach dem Drehtag]</p></div>;
  }
  return (
    <div className="qb-kl-video">
      <video controls preload="metadata" playsInline poster={k.video.poster}
             onPlay={() => { if (!gestartet.current) { gestartet.current = true; track('video_start', { welle: welle || 'keine' }); } }}>
        {k.video.webm && <source src={k.video.webm} type="video/webm" />}
        <source src={k.video.mp4} type="video/mp4" />
        <track kind="captions" src={k.video.untertitel} srcLang="de" label="Deutsch" default />
      </video>
    </div>
  );
}

export function Kennenlernen() {
  const welle = useWelle();
  const welleRef = useRef(welle);
  welleRef.current = welle;
  const [leisteZu, setLeisteZu] = useState(false);

  useSmoothScroll();
  useKlickTracking(() => ({ welle: welleRef.current || 'keine' }));

  // Ankerlinks weich anspringen. data-fokus: danach dieses Feld fokussieren.
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.classList.contains('v2-skip')) return;
      const id = a.getAttribute('href').slice(1);
      if (!id || !document.getElementById(id)) return;
      e.preventDefault();
      springeZu(id);
      if (a.dataset.fokus) document.getElementById(a.dataset.fokus)?.focus({ preventScroll: true });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // CTA-Leiste ausblenden, sobald der Angebotsabschnitt sichtbar ist
  useEffect(() => {
    const el = document.getElementById('angebot');
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(([e]) => setLeisteZu(e.isIntersecting), { threshold: 0 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <>
      <a className="v2-skip" href="#inhalt">Zum Inhalt springen</a>
      <div className="v2-grain" aria-hidden="true" />
      <header className="qb-kl-kopf">
        <img src={logoWhite} alt="Quadratblick" width="400" height="94" />
        <a href={telHref} className="qb-kl-tel">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" /></svg>
          <span>{k.telefon}</span>
        </a>
      </header>

      <main id="inhalt" tabIndex={-1} className="qb-kl">
        {/* 1. Einstieg */}
        <section className="qb-kl-einstieg" aria-labelledby="kl-titel">
          <div className="v2-wrap qb-kl-einstieg-raster">
            <div className="text">
              <p className="v2-eyebrow on-dark no-line">Für Maklerbüros in Bühl, Baden-Baden, Achern und Umgebung</p>
              <h1 id="kl-titel" className="v2-h-display">Die wichtigste Besichtigung findet ohne Sie statt.</h1>
              <p className="einleitung">
                Interessenten entscheiden heute am Bildschirm, ob sie Ihr Objekt besichtigen. Professionelle
                Immobilienfotos sorgen dafür, dass Ihr Inserat diesen ersten Eindruck gewinnt.
              </p>
              <ul className="qb-kl-nutzen">
                {NUTZEN.map((n) => <li key={n}><Haken />{n}</li>)}
              </ul>
            </div>
            <div className="buehne">
              <VorherNachherBuehne paare={PAARE} sizes={BUEHNE} />
              <p className="qb-kl-hinweis">
                Vorher: ohne professionelle Ausrüstung und Nachbearbeitung. Nachher: Quadratblick.{' '}
                <span className="qb-kl-platzhalter">[Platzhalter: nur echte Bildpaare desselben Raums verwenden]</span>
              </p>
            </div>
            <div className="cta">
              <a className="v2-btn" href="#angebot" data-cta="einstieg">Kennenlernpaket ansehen <Arrow /></a>
              <p className="qb-kl-zeile">
                {preis(k.preisPaket)} netto statt Gesamtwert ab {preis(gesamt)} · nur {plaetze} pro Monat
              </p>
            </div>
          </div>
        </section>

        {/* 2. Vertrauen */}
        <section className="qb-kl-vertrauen" aria-labelledby="kl-video-titel">
          <div className="v2-wrap qb-kl-vertrauen-raster">
            <div className="vorstellung">
              <h2 id="kl-video-titel" className="qb-kl-klein">Kurz vorgestellt</h2>
              <p>
                Ich bin Fabian Schneebiegl, Gründer von Quadratblick. In gut einer Minute erfahren Sie, wie
                ich mit Maklerbüros zusammenarbeite.
              </p>
              <Video welle={welle} />
            </div>
            <div className="belege">
              <p className="qb-kl-vertrauen-zeile">Für diese Immobilienprofis habe ich bereits fotografiert</p>
              <ul className="qb-kl-logos">
                {k.logos.map((l) => (
                  <li key={l.src}><img src={l.src} alt={l.alt} width="420" height="180" loading="lazy" decoding="async" /></li>
                ))}
              </ul>
              <BewertungsKurz />
              <BewertungsKarten reihe />
            </div>
          </div>
        </section>

        {/* 3. Angebot und Formular */}
        <section className="qb-kl-angebot" id="angebot" aria-labelledby="kl-angebot-titel">
          <div className="v2-wrap">
            <div className="qb-kl-angebot-kopf">
              <h2 id="kl-angebot-titel" className="v2-h-display">Ihr Kennenlernpaket</h2>
              <p>
                Ein Objekt Ihrer Wahl, gern auch eines, das schon länger online ist, dazu Aufnahmen Ihres
                Teams und Ihres Büros und ein persönliches Kennenlernen vor Ort.
              </p>
            </div>

            <div className="qb-kl-gegenueber">
              <div className="qb-kl-karte einzeln">
                <h3>Einzeln gebucht</h3>
                <ul>
                  {k.wertpositionen.map((w) => (
                    <li key={w.leistung}><span>{w.leistung}</span><span className="wert"><Wert w={w} /></span></li>
                  ))}
                </ul>
                <p className="summe">Gesamtwert ab {preis(gesamt)}</p>
              </div>

              <div className="qb-kl-karte paket">
                <h3>Ihr Kennenlernpaket</h3>
                <ul>
                  {k.wertpositionen.map((w) => <li key={w.leistung}><Haken /><span>{w.leistung}</span></li>)}
                </ul>
                <div className="preiszeile">
                  <p className="preis">{preis(k.preisPaket)}<span className="netto"> netto</span></p>
                  <p className="abzeichen">Sie sparen ab {preis(vorteil)}*</p>
                </div>
                <p className="kapazitaet">Nur {plaetze} pro Monat · Nächster freier Platz: {k.naechsterFreierPlatz}</p>
                <a className="v2-btn" href="#anfrage-formular" data-cta="angebot" data-fokus="kl-name">
                  Jetzt Platz anfragen <Arrow />
                </a>
              </div>
            </div>

            <p className="qb-kl-fussnote">* Team- und Büroaufnahmen gibt es nur im Kennenlernpaket, nicht einzeln. Der Gegenwert ist kalkulatorisch.</p>
            <p className="qb-kl-bedingungen">
              Einmalig pro Maklerbüro · Objekt bis {k.radiusKm} km um Bühl · Anfrage innerhalb von 30 Tagen nach
              Erhalt Ihrer Karte · Objekt-Shooting bis 8 Wochen nach dem Kennenlernen · Danach reguläre Preise
              ab {preis(preisAb)} netto, kein Abo, keine Bindung
            </p>

            <KennenlernFormular welle={welle} />
          </div>
        </section>
      </main>

      <footer className="qb-kl-fuss">
        <nav aria-label="Rechtliches">
          <a href="/impressum.html">Impressum</a>
          <a href="/datenschutz.html">Datenschutz</a>
        </nav>
        <p>© {new Date().getFullYear()} · Quadratblick</p>
      </footer>

      <div className={`qb-kl-leiste ${leisteZu ? 'ist-zu' : ''}`} {...(leisteZu ? { inert: '', 'aria-hidden': 'true' } : {})}>
        <a className="v2-btn" href="#angebot" data-cta="leiste">Kennenlernpaket ansehen <Arrow /></a>
      </div>
    </>
  );
}
