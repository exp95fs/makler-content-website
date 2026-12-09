import { Split, Magnetic } from '../fx.jsx';
import { Arrow, Bild } from '../ui.jsx';
import markt from '../../content/markt.json';

/**
 * Entscheidungs-Sektion "Selbst fotografieren oder fotografieren lassen?"
 * als eigener Abschnitt: auf der Startseite ausführlich, auf den Ortsseiten
 * und /kennenlernen/ kompakt. Zwei Karten nebeneinander, Zeilen per
 * CSS-Subgrid auf gleicher Höhe (Anzahl über --zeilen). Aufrufe aus dem
 * Feldversuch (dieselben Zahlen wie in der Markt-Sektion).
 *
 * Keine Kostenzeile mit geschätzten Stundensätzen (E6: nur mit eigenen
 * Zahlen); "Kosten" nennt deshalb nur Ihre Arbeitszeit bzw. den Festpreis.
 *
 * BILDER: dasselbe Dachgeschosszimmer, links selbst fotografiert (aus
 * einem früheren Inserat), rechts von Quadratblick. Originale liegen nicht
 * im Repository; Varianten in public/images/opt/entscheidung-*.
 */
const bild = (basis, breiten, width, height) => ({ basis: `/images/opt/${basis}`, breiten, fallback: 1100, width, height });
const BILD_SELBST = { meta: bild('entscheidung-selbst', [640, 1100], 1182, 788), alt: 'Selbst fotografiertes Dachgeschosszimmer mit Einbauschränken und Balkontür' };
const BILD_PROFI = { meta: bild('entscheidung-profi', [640, 1100, 1600], 7040, 4692), alt: 'Dasselbe Dachgeschosszimmer mit Einbauschränken und Balkontür, fotografiert von Quadratblick' };

const fv = markt.feldversuch;
const zahl = (n) => n.toLocaleString('de-DE');
const plus = Math.round((fv.profi / fv.amateur - 1) * 100);
const quelle = markt.fussnoten.find((f) => f.nr === 1);

/*
 * Zeilen nach Fabians Textfassung vom 09.12.2026 (gilt für Tabelle und
 * Karten). Die Aufrufe aus dem Feldversuch stehen als letzte Zeile.
 * Keine Zusage einer kürzeren Vermarktungsdauer: dafür gibt es keinen
 * belastbaren Beleg. Die Karten mit Bildern (Ortsseiten, `kompakt`)
 * lassen "Außenwirkung" weg.
 */
const SELBST = 'Fotografie in Eigenregie';
const ZEILEN = [
  { k: 'Zeitaufwand', selbst: 'Eigene Terminorganisation, Anfahrt, Aufnahme und Bildbearbeitung', wir: 'Auslagerung des fotografischen Prozesses', kompakt: true },
  { k: 'Bildqualität', selbst: 'Abhängig von Ausstattung, Erfahrung und Aufnahmebedingungen', wir: 'Professionelle Bildkomposition, ausgewogene Belichtung und natürliche Raumwirkung', kompakt: true },
  { k: 'Außenwirkung', selbst: 'Abhängig von der fotografischen Umsetzung', wir: 'Hochwertiger und konsistenter Vermarktungsauftritt' },
  { k: 'Auftritt gegenüber Eigentümern', selbst: 'Fotografie als interne Leistung', wir: 'Spezialisierte Fotografie als sichtbares Qualitätsmerkmal Ihrer Vermarktung', kompakt: true },
  { k: 'Aufrufe', aufrufe: true, kompakt: true },
];

function Karte({ wir, zeilen, cta }) {
  const bild = wir ? BILD_PROFI : BILD_SELBST;
  const id = `ent-${wir ? 'wir' : 'selbst'}`;
  return (
    <article className={`qb-ent-karte ${wir ? 'wir' : 'selbst'}`} aria-labelledby={id}>
      <header className="kopf">
        <h3 id={id}>{wir ? 'Mit Quadratblick' : SELBST}</h3>
        {wir && <span className="abzeichen">+{plus} % Aufrufe</span>}
      </header>
      <figure className="bild">
        <Bild meta={bild.meta} alt={bild.alt} sizes="(max-width: 860px) calc(100vw - 40px), 44vw" />
        <figcaption>{wir ? 'Derselbe Raum, von Quadratblick fotografiert' : SELBST}</figcaption>
      </figure>
      {zeilen.map((z) => (
        <div className="zeile" key={z.k}>
          <p className="k">{z.aufrufe ? <>Aufrufe im Feldversuch<sup>1</sup></> : z.k}</p>
          {z.aufrufe ? (
            <p className="aufrufe" style={{ '--anteil': wir ? 1 : fv.amateur / fv.profi }}>
              <span className="balken" aria-hidden="true" />
              <b>{zahl(wir ? fv.profi : fv.amateur)}</b>
            </p>
          ) : (
            <p className="v">{wir ? z.wir : z.selbst}</p>
          )}
        </div>
      ))}
      <div className="fuss">
        {wir ? (
          <Magnetic strength={0.18}>
            <a className="v2-btn" href={cta.href} data-cta={cta.id}>{cta.text} <Arrow size={16} /></a>
          </Magnetic>
        ) : <span aria-hidden="true" />}
      </div>
    </article>
  );
}

const CTA_START = { href: '#kontakt', text: 'Objekt anfragen', id: 'entscheidung' };

/** Inhalt einer Zelle: Aufrufe als Balken, sonst Text. */
function Wert({ z, wir }) {
  if (!z.aufrufe) return wir ? z.wir : z.selbst;
  return (
    <span className="aufrufe" style={{ '--anteil': wir ? 1 : fv.amateur / fv.profi }}>
      <span className="balken" aria-hidden="true" />
      <b>{zahl(wir ? fv.profi : fv.amateur)}</b>
    </span>
  );
}

/** Tabellarische Fassung ohne Bilder (Startseite dunkel, /kennenlernen/ hell). */
function Tabelle({ zeilen }) {
  return (
    <div className="qb-ent-tabelle" data-reveal>
      <table>
        <thead>
          <tr>
            <td />
            <th scope="col" className="selbst">{SELBST}</th>
            <th scope="col" className="wir">Mit Quadratblick <span className="abzeichen">+{plus} % Aufrufe</span></th>
          </tr>
        </thead>
        <tbody>
          {zeilen.map((z) => (
            <tr key={z.k}>
              <th scope="row">{z.aufrufe ? <>Aufrufe im Feldversuch<sup>1</sup></> : z.k}</th>
              <td className="selbst" data-l={SELBST}><Wert z={z} /></td>
              <td className="wir" data-l="Mit Quadratblick"><Wert z={z} wir /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * @param kompakt  kleinere Überschrift und Abstände; in der Kartenfassung weniger Zeilen
 * @param tabelle  Tabelle ohne Bilder, Button darunter (Startseite, /kennenlernen/)
 * @param dunkel   dunkler Abschnitt (Standard) oder heller (/kennenlernen/)
 * @param klasse   Abschnittsklassen, Standard: dunkler Abschnitt der Website
 * @param cta      { href, text, id } des Buttons
 */
export function Entscheidung({ kompakt = false, tabelle = false, dunkel = true, klasse = 'v2-sec bg-ink', cta = CTA_START }) {
  const zeilen = kompakt && !tabelle ? ZEILEN.filter((z) => z.kompakt) : ZEILEN;
  const aufDunkel = dunkel ? ' on-dark' : '';
  return (
    <section className={`${klasse} qb-ent${kompakt ? ' kompakt' : ''}${tabelle ? ' als-tabelle' : ''}${dunkel ? '' : ' hell'}`} id="vergleich" aria-labelledby="vergleich-titel">
      <div className="v2-wrap">
        <div className="v2-sec-head qb-kopf-abstand">
          <p className={`v2-eyebrow${aufDunkel}`} data-reveal>Immobilienfotografie im Vergleich</p>
          <Split as="h2" id="vergleich-titel" className={`v2-h-display ${kompakt ? 'v2-h-md' : 'v2-h-lg'}`}>
            Eigenleistung oder professionelle Immobilienfotografie?
          </Split>
          <p className={`v2-lead${aufDunkel}`} data-reveal>
            Die Qualität Ihrer Immobilienpräsentation beeinflusst nicht nur die Wahrnehmung Ihrer Objekte
            am Markt, sondern auch Ihren eigenen Zeitaufwand und Ihren Auftritt gegenüber Eigentümern.
          </p>
        </div>
        {tabelle ? (
          <>
            <Tabelle zeilen={zeilen} />
            <div className="qb-ent-cta" data-reveal>
              <Magnetic strength={0.18}>
                <a className="v2-btn" href={cta.href} data-cta={cta.id}>{cta.text} <Arrow size={16} /></a>
              </Magnetic>
            </div>
          </>
        ) : (
          <div className="qb-ent-karten" data-reveal style={{ '--zeilen': zeilen.length + 3 }}>
            <Karte zeilen={zeilen} cta={cta} />
            <Karte wir zeilen={zeilen} cta={cta} />
          </div>
        )}
        <p className={`qb-kl-fussnoten${aufDunkel} qb-ent-quelle`}>
          <sup>1</sup>{' '}
          <a href={quelle.link} target="_blank" rel="noopener noreferrer">{quelle.name}</a>: {quelle.text}
          {!tabelle && ' Bildbeispiel: derselbe Raum, links selbst fotografiert, rechts von Quadratblick.'}
        </p>
      </div>
    </section>
  );
}
