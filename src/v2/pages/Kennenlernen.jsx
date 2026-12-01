import { useEffect, useRef, useState } from 'react';
import { useSmoothScroll, springeZu } from '../fx.jsx';
import { Arrow, Bild } from '../ui.jsx';
import { track, useKlickTracking } from '../tracking.js';
import { Faq } from '../sections/Faq.jsx';
import { VorherNachher } from '../sections/VorherNachher.jsx';
import { KennenlernFormular } from '../sections/KennenlernFormular.jsx';
import logoWhite from '../../assets/logo/quadratblick-logo-weiss-400.png';
import k from '../../content/kennenlernen.json';
import bilder from '../../content/kennenlernen-bilder.json';
import { preis, preisAb } from '../../content/site.js';

/**
 * Kampagnen-Landingpage /kennenlernen für die postalische Akquise (QR-Code
 * auf der Karte). Eine Handlung: das Kennenlernpaket anfragen.
 *
 * Bewusst ohne Navigation und ohne Links in die übrige Website, außer
 * Impressum und Datenschutz. noindex, nofollow und nicht in der Sitemap
 * (seiten.js). Texte nach Briefing vom 01.12.2026; Platzhalter in eckigen
 * Klammern bleiben sichtbar, bis Fabian Inhalte liefert. Alle veränderlichen
 * Werte stehen in src/content/kennenlernen.json.
 */

const telHref = `tel:${k.telefon.replace(/[^\d+]/g, '')}`;
const gesamt = k.wertpositionen.reduce((s, w) => s + (w.wert || 0), 0);
const vorteil = gesamt - k.preisPaket;
const plaetze = `${k.plaetzeProMonat} ${k.plaetzeProMonat === 1 ? 'Platz' : 'Plätze'}`;

/** Kampagnenwelle aus ?welle=XX, nur kurze, unkritische Kennungen. */
function useWelle() {
  const [welle, setWelle] = useState('');
  useEffect(() => {
    const w = new URLSearchParams(window.location.search).get('welle') || '';
    if (/^[A-Za-z0-9_-]{1,12}$/.test(w)) setWelle(w);
  }, []);
  return welle;
}

const paar = (i) => {
  const p = k.bildpaare[i];
  return {
    vorher: { meta: bilder[p.vorher], alt: p.altVorher },
    nachher: { meta: bilder[p.nachher], alt: p.altNachher },
  };
};

const PAAR_GROSS = '(max-width: 760px) calc(100vw - 32px), (min-width: 1200px) 1040px, 88vw';
const PAAR_KLEIN = '(max-width: 760px) calc(100vw - 32px), (min-width: 1500px) 440px, 30vw';

const FRAGEN = {
  vorort: {
    q: 'Ich bin ohnehin vor Ort. Warum sollte ich dafür bezahlen?',
    a: 'Weil ein Fototermin selten nur ein Fototermin ist. Abstimmung mit dem Eigentümer, Fahrt, Aufnahmen und Bearbeitung kosten schnell 3 bis 4 Stunden. Diese Zeit bekommen Sie zurück, und Ihr Inserat bekommt Bilder, die auch bei schwierigem Licht überzeugen.',
  },
  guenstig: {
    q: 'Lohnt sich das auch bei günstigeren Objekten?',
    a: 'Gerade dort, wo ein Objekt schwer zu fotografieren ist oder schon länger online steht, ist der Unterschied am größten. Das Kennenlernpaket ist eine gute Gelegenheit, genau so ein Objekt auszuprobieren.',
  },
  fotograf: {
    q: 'Wir arbeiten bereits mit einem Fotografen.',
    a: 'Dann wissen Sie, was gute Bilder bewirken. Ein zweiter Partner hilft, wenn es in Spitzenzeiten eng wird. Das Kennenlernpaket zeigt Ihnen ohne großes Risiko, ob wir zusammenpassen.',
  },
  vorbereiten: {
    q: 'Was muss der Eigentümer vorbereiten?',
    a: 'Er erhält vorab eine einseitige Checkliste. Aufgeräumte, helle Räume sparen Zeit vor Ort und sorgen für das beste Ergebnis.',
  },
  danach: {
    q: 'Was passiert nach dem Kennenlernpaket?',
    a: 'Nichts automatisch. Wenn Sie zufrieden sind, buchen Sie weitere Objekte zu den regulären Preisen. Für Büros mit regelmäßigen Objekten sprechen wir gern über einen festen Rahmenpreis.',
  },
};

const VERGLEICH = [
  { k: 'Ihre Zeit', selbst: '3 bis 4 Stunden für Abstimmung, Fahrt, Termin und Bearbeitung', qb: 'wenige Minuten für die Weitergabe der Kontaktdaten' },
  { k: 'Kosten', selbst: 'Ihre Arbeitszeit: bei 50 € pro Stunde ca. 150 bis 200 €', qb: `ab ${preis(preisAb)} netto` },
  { k: 'Ergebnis', selbst: 'abhängig von Licht, Raum und Ausrüstung', qb: 'Belichtungsreihen, gerade Linien, natürliche Farben' },
  { k: 'Wirkung beim Eigentümer', selbst: 'Eigenleistung neben dem Tagesgeschäft', qb: 'sichtbar professionelle Vermarktung' },
];

function WertZeile({ w }) {
  let wert;
  if (w.art === 'regulaer') wert = <s>regulär ab {preis(w.wert)}</s>;
  else if (w.art === 'gegenwert') wert = <>Gegenwert ab {preis(w.wert)}*</>;
  else wert = 'inklusive';
  return <tr><th scope="row">{w.leistung}</th><td>{wert}</td></tr>;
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

function GoogleLink({ children }) {
  if (k.googleProfilUrl) {
    return <a href={k.googleProfilUrl} target="_blank" rel="noopener noreferrer">{children}</a>;
  }
  return <>{children} <span className="qb-kl-platzhalter">[Link zum Google-Unternehmensprofil]</span></>;
}

export function Kennenlernen() {
  const welle = useWelle();
  const welleRef = useRef(welle);
  welleRef.current = welle;
  const [leisteZu, setLeisteZu] = useState(false);

  useSmoothScroll();
  useKlickTracking(() => ({ welle: welleRef.current || 'keine' }));

  // Ankerlinks weich anspringen, Fokus in das Ziel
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

  // CTA-Leiste ausblenden, sobald das Formular sichtbar ist
  useEffect(() => {
    const el = document.getElementById('anfrage');
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(([e]) => setLeisteZu(e.isIntersecting), { threshold: 0.12 });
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
        <section className="v2-sec bg-ink qb-kl-einstieg" aria-labelledby="kl-titel">
          <div className="v2-wrap">
            <p className="v2-eyebrow on-dark">Für Maklerbüros in Bühl, Baden-Baden, Achern und Umgebung</p>
            <h1 id="kl-titel" className="v2-h-display v2-h-lg">Die wichtigste Besichtigung findet ohne Sie statt.</h1>
            <p className="v2-lead on-dark">
              Interessenten vergleichen heute länger und entscheiden am Bildschirm, ob sie Ihr Objekt
              besichtigen. Professionelle Immobilienfotos sorgen dafür, dass Ihr Inserat diesen ersten
              Eindruck gewinnt.
            </p>
            <div className="qb-kl-einstieg-bild">
              <VorherNachher {...paar(0)} beschriftung="Beispielraum" vorrang sizes={PAAR_GROSS} />
            </div>
            <a className="v2-btn" href="#anfrage-formular" data-cta="einstieg">
              Kennenlernpaket anfragen <Arrow />
            </a>
            <p className="qb-kl-zeile">
              {preis(k.preisPaket)} netto statt Gesamtwert ab {preis(gesamt)} · {plaetze} pro Monat ·
              Nächster freier Platz: {k.naechsterFreierPlatz}
            </p>
          </div>
        </section>

        {/* 2. Interviewvideo */}
        <section className="v2-sec tight bg-linen qb-kl-vorstellung" aria-labelledby="kl-video-titel">
          <div className="v2-wrap qb-kl-schmal">
            <h2 id="kl-video-titel" className="v2-h-display v2-h-lg">Kurz vorgestellt</h2>
            <p className="v2-lead">
              Ich bin Fabian [Nachname], Gründer von Quadratblick. In gut einer Minute erfahren Sie, wie
              ich mit Maklerbüros zusammenarbeite.
            </p>
            <Video welle={welle} />
          </div>
        </section>

        {/* 3. Vertrauensleiste */}
        <section className="v2-sec tight bg-linen-2 qb-kl-vertrauen" aria-label="Kunden">
          <div className="v2-wrap">
            <p className="qb-kl-vertrauen-zeile">Diese Immobilienprofis arbeiten bereits mit Quadratblick</p>
            <ul className="qb-kl-logos">
              {k.logos.map((l) => (
                <li key={l.src}><img src={l.src} alt={l.alt} width="420" height="180" loading="lazy" decoding="async" /></li>
              ))}
            </ul>
            <p className="qb-kl-google">
              <span className="sterne" aria-hidden="true">★★★★★</span>{' '}
              <GoogleLink>5,0 von 5 Sternen bei Google · 5 Bewertungen</GoogleLink>
            </p>
          </div>
        </section>

        {/* 4. Drei Vorteile */}
        <section className="v2-sec bg-linen qb-kl-vorteile" aria-labelledby="kl-vorteile-titel">
          <div className="v2-wrap">
            <h2 id="kl-vorteile-titel" className="v2-h-display v2-h-lg">Was professionelle Bilder für Ihr Büro leisten</h2>
            <ul className="qb-kl-karten">
              <li>
                <h3>Mehr Aufmerksamkeit für Ihre Inserate</h3>
                <p>Auf den Portalen konkurriert Ihr Objekt mit vielen anderen. Helle, gerade und klare Bilder sorgen dafür, dass Interessenten stehen bleiben, klicken und anfragen. Nach der Neufotografie bestehender Inserate haben mir Kunden von deutlich mehr Anfragen berichtet.</p>
              </li>
              <li>
                <h3>Weniger Besichtigungen ohne Ergebnis</h3>
                <p>Wer ein Objekt vorab realistisch und vollständig sieht, weiß, worauf er sich einlässt. So kommen eher die Interessenten zur Besichtigung, die wirklich passen.</p>
              </li>
              <li>
                <h3>Ein starkes Argument bei Eigentümern</h3>
                <p>Eigentümer sehen genau, wie ihr Objekt präsentiert wird. Professionelle Aufnahmen zeigen, dass Ihr Büro in die Vermarktung investiert. Das zählt, wenn Sie sich um den nächsten Verkaufsauftrag bewerben.</p>
              </li>
            </ul>
          </div>
        </section>

        {/* 5. Vorher-Nachher */}
        <section className="v2-sec bg-ink qb-kl-vergleiche" aria-labelledby="kl-vn-titel">
          <div className="v2-wrap">
            <h2 id="kl-vn-titel" className="v2-h-display v2-h-lg">Derselbe Raum. Ein anderer erster Eindruck.</h2>
            <p className="qb-kl-platzhalter on-dark">[Platzhalter: nur echte Bildpaare desselben Raums verwenden]</p>
            <div className="qb-kl-paare">
              {['Wohnraum mit wenig Tageslicht', 'Gerade Linien statt kippender Wände', 'Außenansicht bei schwierigem Licht'].map((t, i) => (
                <figure key={t}>
                  <VorherNachher {...paar(i + 1)} beschriftung={t} sizes={PAAR_KLEIN} />
                  <figcaption>{t}</figcaption>
                </figure>
              ))}
            </div>
            <p className="qb-kl-hinweis">Vorher: Aufnahme ohne professionelle Ausrüstung und Nachbearbeitung. Nachher: Quadratblick.</p>
          </div>
        </section>

        {/* 6. So arbeite ich */}
        <section className="v2-sec bg-linen-2 qb-kl-ablauf" aria-labelledby="kl-ablauf-titel">
          <div className="v2-wrap">
            <h2 id="kl-ablauf-titel" className="v2-h-display v2-h-lg">Sie schicken die Kontaktdaten. Ich erledige den Rest.</h2>
            <ol className="qb-kl-schritte">
              <li>
                <h3>Kontakt weitergeben</h3>
                <p>Sie senden mir Name und Telefonnummer des Eigentümers. Er erhält vorab eine kurze Checkliste zur Vorbereitung.</p>
              </li>
              <li>
                <h3>Termin und Aufnahmen</h3>
                <p>Ich stimme den Termin direkt mit dem Eigentümer ab und fotografiere vor Ort, auch bei wenig Licht und in schwierigen Räumen.</p>
              </li>
              <li>
                <h3>Fertige Bilder</h3>
                <p>Sie erhalten die bearbeiteten Bilder innerhalb von {k.lieferzeitWerktage} Werktagen per Download-Link. Auf Wunsch mit Drohnenaufnahmen und Hochformaten für Social Media.</p>
              </li>
            </ol>

            <h3 className="qb-kl-vergleich-titel">Selbst fotografieren oder fotografieren lassen?</h3>
            <table className="qb-kl-tabelle">
              <thead>
                <tr><td /><th scope="col">Selbst fotografieren</th><th scope="col">Mit Quadratblick</th></tr>
              </thead>
              <tbody>
                {VERGLEICH.map((z) => (
                  <tr key={z.k}><th scope="row">{z.k}</th><td>{z.selbst}</td><td>{z.qb}</td></tr>
                ))}
              </tbody>
            </table>
            <div className="qb-kl-vergleich-karten">
              {[['Selbst fotografieren', 'selbst'], ['Mit Quadratblick', 'qb']].map(([titel, feld]) => (
                <div className={`karte ${feld}`} key={feld}>
                  <h4>{titel}</h4>
                  <dl>
                    {VERGLEICH.map((z) => (
                      <div key={z.k}><dt>{z.k}</dt><dd>{z[feld]}</dd></div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Stimmen */}
        <section className="v2-sec tight bg-linen qb-kl-stimmen" aria-labelledby="kl-stimmen-titel">
          <div className="v2-wrap qb-kl-schmal">
            <h2 id="kl-stimmen-titel" className="v2-h-display v2-h-lg">Das sagen meine Kunden</h2>
            {k.zeigeZitatSparkasse && (
              <blockquote className="qb-kl-zitat">
                <p>{k.zitatSparkasse.text}</p>
                {(k.zitatSparkasse.name || k.zitatSparkasse.funktion) && (
                  <footer>{[k.zitatSparkasse.name, k.zitatSparkasse.funktion].filter(Boolean).join(', ')}</footer>
                )}
              </blockquote>
            )}
            {k.googleBewertungen.length > 0 ? (
              <ul className="qb-kl-bewertungen">
                {k.googleBewertungen.map((b) => (
                  <li key={b.name + b.text.slice(0, 20)}>
                    <p className="sterne" aria-label={`${b.sterne} von 5 Sternen`}>{'★'.repeat(b.sterne)}</p>
                    <p>{b.text}</p>
                    <p className="name">{b.name}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="qb-kl-platzhalter">[Platzhalter: Text, Vorname bzw. Name und Sterne exakt wie bei Google, liefert Fabian]</p>
            )}
            <p className="qb-kl-alle"><GoogleLink>Alle Bewertungen bei Google</GoogleLink></p>
          </div>
        </section>

        {/* 8. Angebot und Formular */}
        <section className="v2-sec bg-ink qb-kl-angebot" id="anfrage" aria-labelledby="kl-angebot-titel">
          <div className="v2-wrap">
            <div className="qb-kl-angebot-raster">
              <div>
                <h2 id="kl-angebot-titel" className="v2-h-display v2-h-lg">Ihr Kennenlernpaket</h2>
                <p className="v2-lead on-dark">
                  Lernen Sie meine Arbeit an einem Objekt Ihrer Wahl kennen: an einem neuen Objekt oder an
                  einem Inserat, das schon länger online ist. Dazu lernen wir uns persönlich in Ihrem Büro
                  kennen, und Sie erhalten Aufnahmen Ihres Teams und Ihrer Räume für Website, Exposé und
                  Google-Profil.
                </p>
                <div className="qb-kl-wert">
                  <table>
                    <caption className="qb-sr">Wert des Kennenlernpakets</caption>
                    <tbody>
                      {k.wertpositionen.map((w) => <WertZeile key={w.leistung} w={w} />)}
                      <tr className="summe"><th scope="row">Gesamtwert</th><td>ab {preis(gesamt)}</td></tr>
                      <tr className="preis"><th scope="row">Ihr Kennenlernpreis</th><td>{preis(k.preisPaket)} netto</td></tr>
                      <tr className="vorteil"><th scope="row">Ihr Vorteil</th><td>ab {preis(vorteil)}</td></tr>
                    </tbody>
                  </table>
                  <p className="fuss">* Team- und Büroaufnahmen gibt es nur im Kennenlernpaket, nicht einzeln. Der Gegenwert ist kalkulatorisch.</p>
                </div>
                <ul className="qb-kl-bedingungen">
                  <li>Einmalig pro Maklerbüro</li>
                  <li>Objekt im Umkreis von {k.radiusKm} km um Bühl</li>
                  <li>Anfrage innerhalb von 30 Tagen nach Erhalt Ihrer Karte</li>
                  <li>Objekt-Shooting bis 8 Wochen nach unserem Kennenlerntermin</li>
                  <li>Danach gelten die regulären Preise ab {preis(preisAb)} netto. Kein Abo, keine Bindung.</li>
                </ul>
                <p className="qb-kl-kapazitaet">
                  Damit jedes Büro meine volle Aufmerksamkeit bekommt, nehme ich pro Monat
                  nur {k.plaetzeProMonat} neue Maklerbüros auf. Nächster freier Platz: {k.naechsterFreierPlatz}.
                </p>
              </div>
              <KennenlernFormular welle={welle} />
            </div>
          </div>
        </section>

        {/* 9. Häufige Fragen */}
        <Faq id="fragen" eyebrow={null} titel="Häufige Fragen" quelle={FRAGEN} fragen={Object.keys(FRAGEN)} bg="bg-linen-2" />

        {/* 10. Abschluss */}
        <section className="v2-sec bg-sage qb-kl-abschluss" aria-labelledby="kl-abschluss-titel">
          <div className="v2-wrap qb-kl-abschluss-raster">
            <div className="bild">
              <Bild meta={bilder['portrait-fabian']} alt={k.portraitAlt} sizes="(max-width: 760px) 60vw, 320px" />
              <span className="qb-kl-platzhalter on-dark">[Platzhalter]</span>
            </div>
            <div>
              <h2 id="kl-abschluss-titel" className="v2-h-display v2-h-lg">Lieber direkt sprechen?</h2>
              <p className="v2-lead on-dark">Rufen Sie mich einfach an. Ich freue mich, Sie kennenzulernen.</p>
              <p className="qb-kl-kontakt">
                <a href={telHref}>{k.telefon}</a>
                <a href={`mailto:${k.email}`}>{k.email}</a>
              </p>
            </div>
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
        <a className="v2-btn" href="#anfrage-formular" data-cta="leiste">Kennenlernpaket anfragen <Arrow /></a>
      </div>
    </>
  );
}
