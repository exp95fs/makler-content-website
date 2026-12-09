import { PageShell } from '../Shell.jsx';
import { Split, Magnetic } from '../fx.jsx';
import { Arrow, Bild, PreisNetto } from '../ui.jsx';
import { Faq } from '../sections/Faq.jsx';
import { Kontakt } from '../sections/Kontakt.jsx';
import { AnfrageLeiste } from '../sections/AnfrageLeiste.jsx';
import { BewertungsKurz, Sterne, bewertungen } from '../sections/Bewertungen.jsx';
import { ORTE } from '../../content/orte.js';
import { fotoklassen, ergaenzungen, preisNetto } from '../../content/site.js';
import beispiele from '../../content/beispiele.json';

/**
 * Ortsseite (Entscheidung E3): eigene, indexierbare Seite je Kernort neben
 * dem Onepager. Inhalte aus src/content/orte.js. Aufbau: Kopf mit H1 und
 * Einleitung, Referenzen aus dem Ort, vier Punkte zur Zusammenarbeit,
 * Preise kompakt, FAQ (auch als FAQPage-Schema, head.js), Anfrage.
 *
 * Das Formular ist dasselbe wie auf der Startseite ("kontakt"), mit der
 * Quelle der Ortsseite, damit Anfragen je Seite auswertbar sind.
 */
const SIZES_GROSS = '(max-width: 760px) calc(100vw - 40px), 40vw';
const SIZES_KLEIN = '(max-width: 760px) 45vw, 20vw';

function Referenz({ slug }) {
  const l = beispiele.listings.find((x) => x.slug === slug);
  if (!l) return null;
  const titel = l.bilder[l.titelbild];
  const weitere = l.vorschau.filter((i) => i !== l.titelbild).slice(0, 2).map((i) => l.bilder[i]);
  return (
    <li className="qb-ort-ref" data-reveal>
      <div className="bilder">
        <Bild meta={titel} alt={`${titel.raum}, ${l.titel.replace(' · ', ' in ')}`} sizes={SIZES_GROSS} className="gross" />
        {weitere.map((b) => (
          <Bild key={b.basis} meta={b} alt={`${b.raum}, ${l.titel.replace(' · ', ' in ')}`} sizes={SIZES_KLEIN} />
        ))}
      </div>
      <p className="titel">{l.titel}</p>
      {l.bilder_geliefert && <p className="meta">{l.bilder_geliefert} Bilder geliefert{l.extras.length ? `, ${l.extras.join(', ')}` : ''}</p>}
    </li>
  );
}

export function Ortsseite({ ort }) {
  const o = ORTE[ort];
  const bewertung = o.bewertung && bewertungen.liste.find((b) => b.name === o.bewertung);
  return (
    <PageShell seite={ort === 'achern' ? 'achern' : 'badenBaden'}>
      <section className="qb-start-hero qb-ort-kopf" id="top" aria-labelledby="seiten-titel">
        <div className="v2-wrap">
          <p className="v2-eyebrow on-dark">Bühl · Baden-Baden · Achern und Umgebung</p>
          <h1 id="seiten-titel" className="v2-h-display v2-h-lg">{o.h1}</h1>
          <p className="v2-lead on-dark qb-start-hero-lead">{o.einleitung}</p>
          <div className="qb-start-hero-ctas">
            <Magnetic>
              <a className="v2-btn" href="#kontakt" data-cta="ortsseite_kopf">Objekt anfragen <Arrow /></a>
            </Magnetic>
            <a className="qb-start-textlink" href="#referenzen">Beispiele ansehen</a>
          </div>
          <BewertungsKurz className="qb-start-bew on-dark" />
        </div>
      </section>

      <section className="v2-sec bg-linen" id="referenzen" aria-labelledby="ort-ref-titel">
        <div className="v2-wrap">
          <div className="v2-sec-head">
            <p className="v2-eyebrow" data-reveal>Referenzen</p>
            <Split as="h2" id="ort-ref-titel" className="v2-h-display v2-h-lg">{o.referenzTitel}</Split>
            <p className="v2-lead" data-reveal>{o.referenzText}</p>
          </div>
          <ul className="qb-ort-refs">
            {o.referenzen.map((slug) => <Referenz key={slug} slug={slug} />)}
          </ul>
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
          <div className="v2-sec-head">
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
          <div className="v2-sec-head">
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

      <Faq fragen={Object.keys(o.faq)} quelle={o.faq} titel={`Häufige Fragen zu Aufnahmen in ${o.name}`} id="faq" />
      <Kontakt quelle={`ortsseite-${ort}`} titel={`Ihr Objekt in ${o.name}? Erzählen Sie uns kurz davon.`} />
      <AnfrageLeiste />
    </PageShell>
  );
}
