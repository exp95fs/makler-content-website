import { useCallback, useRef, useState } from 'react';
import { PageShell } from '../Shell.jsx';
import { Split, Magnetic } from '../fx.jsx';
import { Arrow, Bild, PreisNetto } from '../ui.jsx';
import { Faq } from '../sections/Faq.jsx';
import { Galerie } from '../sections/Referenzen.jsx';
import { Kontakt } from '../sections/Kontakt.jsx';
import { AnfrageLeiste } from '../sections/AnfrageLeiste.jsx';
import { Vertrauensleiste } from '../sections/Vertrauen.jsx';
import { BewertungsKurz, Sterne, bewertungen } from '../sections/Bewertungen.jsx';
import { ORTE } from '../../content/orte.js';
import { fotoklassen, ergaenzungen, preisNetto } from '../../content/site.js';
import { listingZu, klasseZu, altText } from '../../content/beispiele.js';

/**
 * Ortsseite (Entscheidung E3): eigene, indexierbare Seite je Kernort neben
 * dem Onepager. Inhalte aus src/content/orte.js. Aufbau: Kopf mit
 * Hintergrundbild (Titelbild der ersten Referenz) wie der Hero der
 * Startseite, Referenzen aus dem Ort (zwei sichtbar, weitere per Button,
 * jedes Bild öffnet die vollständige Galerie des Inserats), vier Punkte
 * zur Zusammenarbeit, Preise kompakt, FAQ (auch als FAQPage-Schema,
 * head.js), Anfrage.
 *
 * Das Formular ist dasselbe wie auf der Startseite ("kontakt"), mit der
 * Quelle der Ortsseite, damit Anfragen je Seite auswertbar sind.
 */
const SIZES_GROSS = '(max-width: 900px) calc(100vw - 40px), 45vw';
const SIZES_KLEIN = '(max-width: 900px) 46vw, 22vw';
/** Zunächst sichtbare Projekte, wie "Weitere Projekte" auf der Startseite */
const SICHTBAR = 2;

function Referenz({ slug, oeffnen, versteckt }) {
  const l = listingZu(slug);
  if (!l) return null;
  const weitere = l.vorschau.filter((i) => i !== l.titelbild).slice(0, 2);
  const knopf = (idx, gross) => {
    const b = l.bilder[idx];
    return (
      <button type="button" key={idx} className={gross ? 'gross' : undefined} aria-haspopup="dialog"
              onClick={(e) => oeffnen(slug, idx, e.currentTarget)}
              aria-label={`${b.raum}: Bild ${idx + 1} von ${l.bilder.length} im Inserat ${l.titel} öffnen`}>
        <Bild meta={b} alt={altText(l, b)} sizes={gross ? SIZES_GROSS : SIZES_KLEIN} />
      </button>
    );
  };
  return (
    <li className="qb-ort-ref" hidden={versteckt}>
      <div className="bilder">
        {knopf(l.titelbild, true)}
        {weitere.map((i) => knopf(i, false))}
      </div>
      <div className="unter">
        <div>
          <p className="titel">{l.titel}</p>
          <p className="meta">{l.bilder.length} Bilder im Inserat</p>
        </div>
        <button type="button" className="v2-btn ghost sm" aria-haspopup="dialog"
                onClick={(e) => oeffnen(slug, 0, e.currentTarget)}>
          Inserat ansehen <Arrow size={14} />
        </button>
      </div>
    </li>
  );
}

export function Ortsseite({ ort }) {
  const o = ORTE[ort];
  const bewertung = o.bewertung && bewertungen.liste.find((b) => b.name === o.bewertung);
  const kopf = listingZu(o.referenzen[0]);
  const kopfbild = kopf && kopf.bilder[kopf.titelbild];
  const [alle, setAlle] = useState(false);
  const [offen, setOffen] = useState(null);
  const ausloeser = useRef(null);
  const oeffnen = useCallback((slug, start, el) => {
    ausloeser.current = el;
    setOffen({ slug, start });
  }, []);
  const schliessen = useCallback(() => {
    setOffen(null);
    requestAnimationFrame(() => ausloeser.current?.focus({ preventScroll: true }));
  }, []);
  const listing = offen && listingZu(offen.slug);
  return (
    <PageShell seite={ort === 'achern' ? 'achern' : 'badenBaden'}>
      <section className="v2-hero sub qb-ort-kopf" id="top" aria-labelledby="seiten-titel">
        {kopfbild && (
          <div className="v2-hero-media">
            <Bild meta={kopfbild} alt={altText(kopf, kopfbild)} vorrang sizes="100vw" />
          </div>
        )}
        <div className="v2-hero-scrim" />
        <div className="v2-hero-content">
          <p className="v2-eyebrow on-dark">Bühl · Baden-Baden · Achern und Umgebung</p>
          <h1 id="seiten-titel" className="v2-h-display v2-h-sub">{o.h1}</h1>
          <p className="v2-lead v2-hero-lead">{o.einleitung}</p>
          <div className="v2-hero-ctas">
            <Magnetic>
              <a className="v2-btn" href="#kontakt" data-cta="ortsseite_kopf">Objekt anfragen <Arrow /></a>
            </Magnetic>
            <a className="v2-btn ghost on-dark" href="#referenzen">Beispiele ansehen</a>
          </div>
          <BewertungsKurz className="qb-start-bew on-dark" />
        </div>
      </section>

      {/* Kundenlogos auch hier: Besucher aus der Suche landen direkt auf der Ortsseite */}
      <Vertrauensleiste />

      <section className="v2-sec bg-linen" id="referenzen" aria-labelledby="ort-ref-titel">
        <div className="v2-wrap">
          <div className="v2-sec-head qb-kopf-abstand">
            <p className="v2-eyebrow" data-reveal>Referenzen</p>
            <Split as="h2" id="ort-ref-titel" className="v2-h-display v2-h-lg">{o.referenzTitel}</Split>
            <p className="v2-lead" data-reveal>{o.referenzText}</p>
          </div>
          <ul className="qb-ort-refs" id="ort-referenzen">
            {o.referenzen.map((slug, i) => (
              <Referenz key={slug} slug={slug} oeffnen={oeffnen} versteckt={!alle && i >= SICHTBAR} />
            ))}
          </ul>
          {o.referenzen.length > SICHTBAR && (
            <button type="button" className="v2-btn ghost qb-ort-weitere" onClick={() => setAlle((x) => !x)}
                    aria-expanded={alle} aria-controls="ort-referenzen">
              {alle ? 'Weniger Projekte anzeigen' : `${o.referenzen.length - SICHTBAR} weitere${o.referenzen.length - SICHTBAR === 1 ? 's Projekt' : ' Projekte'} anzeigen`}
            </button>
          )}
          <p className="qb-ort-mehr" data-reveal>
            <a href="/#referenzen">Alle Beispiel-Inserate auf der Startseite ansehen <Arrow size={14} /></a>
          </p>
          {bewertung && (
            <figure className="qb-ort-stimme" data-reveal>
              <Sterne wert={bewertung.sterne} />
              <blockquote><p>{bewertung.text}</p></blockquote>
              <figcaption>{bewertung.name}{bewertung.firma ? `, ${bewertung.firma}` : ''} · Google-Bewertung</figcaption>
            </figure>
          )}
        </div>
      </section>

      <section className="v2-sec bg-linen-2" id="ablauf" aria-labelledby="ort-punkte-titel">
        <div className="v2-wrap">
          <div className="v2-sec-head qb-kopf-abstand">
            <p className="v2-eyebrow" data-reveal>Zusammenarbeit</p>
            <Split as="h2" id="ort-punkte-titel" className="v2-h-display v2-h-lg">
              {`Was Maklerbüros in ${o.name} von uns erwarten können.`}
            </Split>
          </div>
          <ul className="qb-start-vorteile vier">
            {o.punkte.map((p) => (
              <li key={p.t} data-reveal>
                <h3>{p.t}</h3>
                <p>{p.x}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="v2-sec bg-linen" id="preise" aria-labelledby="ort-preise-titel">
        <div className="v2-wrap">
          <div className="v2-sec-head qb-kopf-abstand">
            <p className="v2-eyebrow" data-reveal>Preise</p>
            <Split as="h2" id="ort-preise-titel" className="v2-h-display v2-h-lg">
              Ein Festpreis je Objektklasse.
            </Split>
          </div>
          <ul className="qb-ort-preise" data-reveal>
            {fotoklassen.map((k) => (
              <li key={k.key}>
                <span className="name">{k.name}</span>
                <span className="was">{k.bilder}</span>
                <span className="betrag"><PreisNetto n={k.foto} /></span>
              </li>
            ))}
            {ergaenzungen.map((e) => (
              <li key={e.key} className="zusatz">
                <span className="name">{e.name}</span>
                <span className="was">zu jeder Objektklasse</span>
                <span className="betrag">+ {preisNetto(e.preis)}</span>
              </li>
            ))}
          </ul>
          <p className="qb-pakete-hinweis" data-reveal>
            Alle Preise zzgl. gesetzlicher USt. Gewerbe- und Sonderobjekte auf Anfrage.{' '}
            <a href="/#preise">Preise mit allen Details</a>
          </p>
        </div>
      </section>

      {listing && (
        <Galerie key={listing.slug} listing={listing} start={offen.start}
                 klasse={klasseZu(listing)} schliessen={schliessen} />
      )}

      <Faq fragen={Object.keys(o.faq)} quelle={o.faq} titel={`Häufige Fragen zu Aufnahmen in ${o.name}`} id="faq" />
      <Kontakt quelle={`ortsseite-${ort}`} titel={`Ihr Objekt in ${o.name}? Erzählen Sie uns kurz davon.`} />
      <AnfrageLeiste />
    </PageShell>
  );
}
