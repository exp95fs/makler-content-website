import { useEffect, useRef, useState } from 'react';
import { useSmoothScroll, springeZu } from '../fx.jsx';
import { Arrow, Bild } from '../ui.jsx';
import { track, useKlickTracking } from '../tracking.js';
import { VorherNachher } from '../sections/VorherNachher.jsx';
import { KennenlernFormular } from '../sections/KennenlernFormular.jsx';
import { BewertungsKurz, BewertungsKarten } from '../sections/Bewertungen.jsx';
import { Vertrauensleiste } from '../sections/Vertrauen.jsx';
import { Entscheidung } from '../sections/Entscheidung.jsx';
import { HinterQuadratblick } from '../sections/HinterQuadratblick.jsx';
import logoWhite from '../../assets/logo/quadratblick-logo-weiss-400.png';
import k from '../../content/kennenlernen.json';
import markt from '../../content/markt.json';
import bilder from '../../content/kennenlernen-bilder.json';
import beispiele from '../../content/beispiele.json';
import { preis, preisAb } from '../../content/site.js';

/**
 * Kampagnen-Landingpage /kennenlernen für die postalische Akquise (QR-Code
 * auf der Karte). Eine Handlung: das Kennenlernpaket anfragen.
 *
 * Aufbau nach Briefing Version 4.1 (01.12.2026), ergänzt um die Dramaturgie
 * Problem vor Lösung (08.12.2026), sechs Abschnitte:
 *   1. Einstieg (dunkel) mit Hintergrundbild und Google-Bewertung, ohne Slider
 *   1b. Kundenlogos (Vertrauensleiste wie auf der Startseite)
 *   2. Markt und verpasste Chance (hell, Kennzahlen mit Quellen, Feldversuch)
 *   2b. Vorher-Nachher (dunkel, zwei Slider)
 *   2c. Selbst fotografieren oder fotografieren lassen? (hell, Tabelle
 *       ohne Bilder, damit nicht zwei Bildvergleiche aufeinander folgen)
 *   3. Hinter Quadratblick (hell, Porträt, Logos, Google-Wert); das Video
 *      "Kurz vorgestellt" erscheint erst, wenn k.video.vorhanden true ist
 *   4. Kundenstimmen (hell, Bewertungskarten; Logos stehen jetzt in 1b)
 *   5. Kennenlernpaket (dunkel, Gegenüberstellung, Rechenbeispiel)
 *   6. Anfrage (hell, Text links, Formular rechts)
 * Ein Raster (.v2-wrap), gleicher Innenabstand je Abschnitt, genau eine H2
 * je Abschnitt im selben Stil, zwei Kartenstile (hell, dunkel).
 *
 * Ohne Navigation und ohne Links in die übrige Website, außer Impressum und
 * Datenschutz. noindex, nofollow, nicht in der Sitemap (seiten.js). Werte in
 * src/content/kennenlernen.json, Bewertungen in src/content/bewertungen.json.
 */

const telHref = `tel:${k.telefon.replace(/[^\d+]/g, '')}`;
const gesamt = k.wertpositionen.reduce((s, w) => s + (w.wert || 0), 0);
const vorteil = gesamt - k.preisPaket;

const PAARE = k.bildpaare.map((p) => ({
  label: p.label,
  vorher: { meta: bilder[p.vorher], alt: p.altVorher },
  nachher: { meta: bilder[p.nachher], alt: p.altNachher },
}));
const SLIDER = '(max-width: 760px) calc(100vw - 40px), 46vw';

// Rechenbeispiel Provision (Abschnitt 5), ausdrücklich nur illustrativ
const bsp = k.beispielRechnung;
const provision = Math.round((bsp.kaufpreis * bsp.provisionProzent) / 100);
const anteil = ((k.preisPaket / provision) * 100).toLocaleString('de-DE', { maximumFractionDigits: 1 });
const fv = markt.feldversuch;
const KENNZAHLEN = markt.kennenlernen.map((key) => markt.werte[key]);
const FUSSNOTEN = markt.fussnoten.filter((f) => f.nr <= 3);
const zahl = (n) => n.toLocaleString('de-DE');
const plus = Math.round((fv.profi / fv.amateur - 1) * 100);

/** Hochgestellte Fußnotennummer. */
const Fn = ({ n }) => <sup className="qb-kl-fn">{n}</sup>;

/** Bild eines Beispiel-Inserats, z. B. "wohnung-lauf-01". */
const beispielBild = (kennung) => {
  for (const l of beispiele.listings) {
    const b = l.bilder.find((x) => x.basis.endsWith(`/${kennung}`));
    if (b) return b;
  }
  return null;
};

const NUTZEN = [
  'Mehr Aufmerksamkeit für Ihre Immobilieninserate',
  'Mehr Freiraum für Ihre eigentliche Maklertätigkeit',
  'Ein überzeugender Vermarktungsauftritt gegenüber Eigentümern',
];
const SCHRITTE = ['Unverbindliche Anfrage', 'Persönliches Abstimmungsgespräch', 'Kennenlernen vor Ort und fotografische Umsetzung'];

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
  <svg className="haken" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
);

function Wert({ w }) {
  if (w.art === 'regulaer') return <>ab {preis(w.wert)}</>;
  if (w.art === 'gegenwert') return <>Wert ab {preis(w.wert)}*</>;
  return 'Inklusive';
}

/**
 * Video 16:9. Solange keine Datei da ist: Posterbild mit ruhigem
 * Play-Symbol, ohne Funktion (kein Button, damit nichts Klickbares ins
 * Leere führt).
 */
function Video({ welle }) {
  const gestartet = useRef(false);
  const poster = beispielBild(k.video.posterBild);
  if (!k.video.vorhanden) {
    return (
      <div className="qb-kl-video">
        {poster && <Bild meta={poster} alt={k.video.posterAlt} sizes="(max-width: 900px) calc(100vw - 40px), 50vw" />}
        <span className="play" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /></svg>
        </span>
      </div>
    );
  }
  return (
    <div className="qb-kl-video">
      <video controls preload="metadata" playsInline
             poster={poster ? `${poster.basis}-${poster.fallback}.jpg` : undefined}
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

  // Ankerlinks weich anspringen
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.classList.contains('v2-skip')) return;
      const id = a.getAttribute('href').slice(1);
      if (!id || !document.getElementById(id)) return;
      e.preventDefault();
      springeZu(id);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // CTA-Leiste ausblenden, sobald Abschnitt 4 oder 5 sichtbar ist
  useEffect(() => {
    const ziele = ['angebot', 'anfrage'].map((id) => document.getElementById(id)).filter(Boolean);
    if (!ziele.length || typeof IntersectionObserver === 'undefined') return undefined;
    const sichtbar = new Set();
    const obs = new IntersectionObserver((eintraege) => {
      eintraege.forEach((e) => (e.isIntersecting ? sichtbar.add(e.target.id) : sichtbar.delete(e.target.id)));
      setLeisteZu(sichtbar.size > 0);
    }, { threshold: 0 });
    ziele.forEach((z) => obs.observe(z));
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
        {/* 1. Einstieg (dunkel) */}
        <section className="qb-kl-abschnitt dunkel qb-kl-einstieg" aria-labelledby="kl-titel">
          {/* Bild nur hinter der Textzeile, läuft nach unten in den dunklen Grund aus */}
          <div className="qb-kl-einstieg-oben">
            <div className="qb-kl-einstieg-bild" aria-hidden="true">
              <Bild src={k.einstiegBild} alt="" vorrang sizes="100vw" />
            </div>
            <div className="v2-wrap qb-kl-einstieg-text">
              <div>
                <p className="v2-eyebrow on-dark">Für Immobilienmakler in Bühl, Baden-Baden, Achern und Umgebung</p>
                <h1 id="kl-titel" className="v2-h-display v2-h-lg">Die wichtigste Besichtigung findet online statt.</h1>
                <p className="v2-lead on-dark">
                  Ob eine Immobilie in die engere Auswahl potenzieller Käufer gelangt, entscheidet sich häufig
                  bereits bei der Online-Suche. Professionelle Immobilienfotografie macht die Qualitäten Ihrer
                  Objekte sichtbar und hebt Ihre Präsentation vom Wettbewerb ab.
                </p>
              </div>
              <div className="qb-kl-einstieg-handlung">
                <ul className="qb-kl-haken">
                  {NUTZEN.map((n) => <li key={n}><Haken />{n}</li>)}
                </ul>
                <a className="v2-btn" href="#angebot" data-cta="einstieg">Kennenlernpaket entdecken <Arrow /></a>
                <p className="qb-kl-preiszeile">
                  Exklusive Einstiegskonditionen: {preis(k.preisPaket)} netto bei einem Leistungswert ab {preis(gesamt)}
                </p>
                <BewertungsKurz className="qb-start-bew on-dark" />
              </div>
            </div>
          </div>

        </section>

        {/* 1b. Kundenlogos direkt unter dem Einstieg, wie auf der Startseite */}
        <Vertrauensleiste titel="Für diese Immobilienprofis habe ich bereits fotografiert" />

        {/* 2. Erster Eindruck in Zahlen (hell) */}
        <section className="qb-kl-abschnitt hell-2 qb-kl-markt" aria-labelledby="kl-markt-titel">
          <div className="v2-wrap">
            <p className="v2-eyebrow">Der erste Eindruck in Zahlen</p>
            <h2 id="kl-markt-titel" className="v2-h-display v2-h-md">
              Der richtige Käufer sollte nicht einfach an Ihrem Inserat vorbeiscrollen.
            </h2>
            <p className="qb-kl-text">
              Lage, Größe und Preis bestimmen, welche Immobilien in der Ergebnisliste erscheinen. Die visuelle
              Präsentation beeinflusst maßgeblich, welche davon die Aufmerksamkeit potenzieller Käufer gewinnen.
            </p>

            <figure className="qb-kl-karte dunkel qb-kl-beweis">
              <figcaption>
                <span className="marke">Feldversuch: identische Immobilie, unterschiedliche Aufnahmen<Fn n={1} /></span>
                <span className="titel">Fast doppelt so viele Inseratsaufrufe</span>
              </figcaption>
              <dl className="balken">
                <div style={{ '--anteil': 1 }}>
                  <dt>Professionelle Immobilienaufnahmen</dt>
                  <dd><span className="balken-fill" aria-hidden="true" /><span className="zahl">{zahl(fv.profi)}</span></dd>
                </div>
                <div style={{ '--anteil': fv.amateur / fv.profi }}>
                  <dt>Amateuraufnahmen</dt>
                  <dd><span className="balken-fill" aria-hidden="true" /><span className="zahl">{zahl(fv.amateur)}</span></dd>
                </div>
              </dl>
              <p className="fuss">
                <span className="abzeichen">+{plus} % Inseratsaufrufe</span>
                <span>Identischer Inseratstext, dieselbe Plattform und jeweils elf Tage Angebotsdauer in unterschiedlichen Zeiträumen.</span>
              </p>
            </figure>

            <h3 className="qb-kl-zwischen">Gleichzeitig nimmt der Wettbewerb um Aufmerksamkeit zu</h3>
            <ul className="qb-kl-kennzahlen">
              {KENNZAHLEN.map((z) => (
                <li key={z.wert}>
                  <p className="wert">{z.wert}</p>
                  <p className="text">{z.text}<Fn n={z.fn} /></p>
                </li>
              ))}
            </ul>
            <p className="qb-kl-text qb-kl-markt-folge">
              Mehr Angebote, längere Inseratslaufzeiten und ein intensiverer Wettbewerb um die Aufmerksamkeit
              potenzieller Käufer. Umso wichtiger ist eine Immobilienpräsentation, die sich vom Wettbewerb abhebt.
            </p>

            <p className="qb-kl-schluss">
              <span>Den Markt können Sie nicht ändern.</span>
              <span>Wie Sie Ihre Immobilien darin präsentieren, schon.</span>
            </p>

            <p className="qb-kl-fussnoten">
              {FUSSNOTEN.map((f) => (
                <span key={f.nr}>
                  <sup>{f.nr}</sup> <a href={f.link} target="_blank" rel="noopener noreferrer">{f.name}</a>: {f.text}{' '}
                </span>
              ))}
            </p>
          </div>
        </section>

        {/* 3. Vorher-Nachher (dunkel), aus dem Einstieg hierher verschoben */}
        <section className="qb-kl-abschnitt dunkel qb-kl-vn" aria-labelledby="kl-vn-titel">
          <div className="v2-wrap">
            <p className="v2-eyebrow on-dark">Immobilienfotografie im direkten Vergleich</p>
            <h2 id="kl-vn-titel" className="v2-h-display v2-h-md">
              <span className="zeile">Derselbe Raum.</span> <span className="zeile">Eine andere Wirkung.</span>
            </h2>
            <div className="qb-kl-slider">
              {PAARE.map((p) => (
                <div key={p.label}>
                  <VorherNachher vorher={p.vorher} nachher={p.nachher} beschriftung={p.label}
                                 sizes={SLIDER} labelVorher="Ursprüngliches Inseratsbild" labelNachher="Quadratblick" />
                </div>
              ))}
            </div>
            <p className="qb-kl-slider-text">
              {k.vorschauBilder
                ? 'Beispiel: Die Vorher-Ansichten sind nachgestellt. Nachher: Quadratblick.'
                : 'Beide Immobilien waren bereits mit den ursprünglichen Aufnahmen am Markt präsent. Der direkte Vergleich verdeutlicht, wie professionelle Immobilienfotografie die Wahrnehmung ein und desselben Raumes verändern kann.'}
            </p>
          </div>
        </section>

        {/* 4. Selbst fotografieren oder fotografieren lassen? (hell, Tabelle ohne Bilder) */}
        <Entscheidung tabelle kompakt dunkel={false} klasse="qb-kl-abschnitt hell"
          cta={{ href: '#angebot', text: 'Kennenlernpaket entdecken', id: 'entscheidung' }} />

        {/* 3. Hinter Quadratblick (hell, abgesetzter Ton) */}
        <HinterQuadratblick klasse="qb-kl-abschnitt hell-2"
          cta={{ href: '#anfrage', text: 'Kennenlernpaket anfragen', id: 'hinter' }} />

        {/* 3b. Kurz vorgestellt, nur mit fertigem Video */}
        {k.video.vorhanden && <section className="qb-kl-abschnitt hell-2 qb-kl-vorstellung" aria-labelledby="kl-video-titel">
          <div className="v2-wrap qb-kl-zwei">
            <div className="text">
              <h2 id="kl-video-titel" className="v2-h-display v2-h-md">Kurz vorgestellt</h2>
              <p className="qb-kl-text">
                Ich bin Fabian Schneebiegl, Gründer von Quadratblick. In gut einer Minute erfahren Sie, wie
                ich mit Maklerbüros zusammenarbeite.
              </p>
            </div>
            <Video welle={welle} />
          </div>
        </section>}

        {/* 6. Vertrauen (hell) */}
        <section className="qb-kl-abschnitt hell qb-kl-vertrauen" aria-labelledby="kl-vertrauen-titel">
          <div className="v2-wrap">
            <h2 id="kl-vertrauen-titel" className="v2-h-display v2-h-md">Was Maklerbüros über die Zusammenarbeit sagen</h2>
            <BewertungsKarten className="qb-kl-bewertungen" />
          </div>
        </section>

        {/* 4. Kennenlernpaket (dunkel) */}
        <section className="qb-kl-abschnitt dunkel qb-kl-paket" id="angebot" aria-labelledby="kl-angebot-titel">
          <div className="v2-wrap">
            <p className="v2-eyebrow on-dark">Der Einstieg in unsere Zusammenarbeit</p>
            <h2 id="kl-angebot-titel" className="v2-h-display v2-h-md">Ihr exklusives Kennenlernpaket</h2>
            <p className="qb-kl-text on-dark">
              Lernen Sie die Qualität unserer Arbeit und die Abläufe einer möglichen Zusammenarbeit anhand
              eines Ihrer eigenen Objekte kennen. Ergänzend erhalten Sie professionelle Aufnahmen für die
              Präsentation Ihres Teams und Ihres Unternehmens.
            </p>

            <div className="qb-kl-gegenueber">
              <div className="qb-kl-karte dunkel">
                <h3>Leistungsübersicht</h3>
                <ul className="zeilen">
                  {k.wertpositionen.map((w) => (
                    <li key={w.leistung}><span>{w.leistung}</span><span className="wert"><Wert w={w} /></span></li>
                  ))}
                </ul>
                <div className="preisbereich">
                  <p className="gesamt-label">Kalkulierter Gesamtwert</p>
                  <p className="gesamt">ab {preis(gesamt)}</p>
                </div>
              </div>

              <div className="qb-kl-karte hell akzent">
                <h3>Ihr Kennenlernangebot</h3>
                <ul className="zeilen">
                  {k.wertpositionen.map((w) => <li key={w.leistung}><Haken /><span>{w.leistung}</span></li>)}
                </ul>
                <div className="preisbereich">
                  <p className="preis-label">Einmaliger Paketpreis</p>
                  <div className="preis-reihe">
                    <p className="preis">{preis(k.preisPaket)}<span className="netto"> netto</span></p>
                    <p className="abzeichen">Preisvorteil von mindestens {preis(vorteil)}*</p>
                  </div>
                  <p className="relation">
                    <span className="anteil">≈ {anteil}{' '}%</span>
                    <span>einer beispielhaften Nettomaklerprovision von {preis(provision)} bei einem Kaufpreis
                      von {preis(bsp.kaufpreis)} und {bsp.provisionProzent}{' '}% Provision.**</span>
                  </p>
                </div>
              </div>
            </div>

            <p className="qb-kl-fussnoten on-dark">
              Das Angebot gilt einmalig pro Maklerbüro für ein Objekt im Umkreis von {k.radiusKm} km um Bühl.
              Voraussetzung ist eine Anfrage innerhalb von 30 Tagen nach Erhalt Ihrer Einladung. Die
              fotografische Umsetzung erfolgt innerhalb von acht Wochen nach dem Kennenlerngespräch. Keine
              vertragliche Bindung und keine Verpflichtung zu Folgeaufträgen. Anschließende Beauftragungen zu
              regulären Konditionen ab {preis(preisAb)} netto.{' '}
              <span>* Kalkulatorischer Leistungswert. Team- und Unternehmensaufnahmen sind exklusiver Bestandteil des Kennenlernpakets.</span>{' '}
              <span>** Beispielrechnung auf Basis angenommener Werte, keine Aussage über Ihre Provision oder einen Verkaufserfolg.</span>
            </p>
          </div>
        </section>

        {/* 5. Anfrage (hell) */}
        <section className="qb-kl-abschnitt hell-2 qb-kl-anfrage" id="anfrage" aria-labelledby="kl-anfrage-titel">
          <div className="v2-wrap qb-kl-zwei oben">
            <div className="text">
              <p className="v2-eyebrow">Der erste Schritt zur Zusammenarbeit</p>
              <h2 id="kl-anfrage-titel" className="v2-h-display v2-h-md">Ihr Kennenlernpaket anfragen</h2>
              <p className="qb-kl-text">
                Senden Sie uns Ihre unverbindliche Anfrage. Innerhalb eines Werktags melden wir uns persönlich
                bei Ihnen, um den weiteren Ablauf unserer ersten Zusammenarbeit gemeinsam abzustimmen.
              </p>
              <ol className="qb-kl-schritte">
                {SCHRITTE.map((s) => <li key={s}>{s}</li>)}
              </ol>
              <p className="qb-kl-hinweis">Zum Zeitpunkt Ihrer Anfrage muss noch kein konkretes Objekt feststehen.</p>
              <div className="qb-kl-direkt">
                <p className="frage">Sie bevorzugen den direkten Austausch?</p>
                <p>Sie erreichen uns persönlich unter <a href={telHref}>{k.telefon}</a>.</p>
              </div>
            </div>
            <KennenlernFormular welle={welle} titelId="kl-anfrage-titel" />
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
        <a className="v2-btn" href="#anfrage" data-cta="leiste">Kennenlernpaket anfragen <Arrow /></a>
      </div>
    </>
  );
}
