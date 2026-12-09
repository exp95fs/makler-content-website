import { Split, Magnetic } from '../fx.jsx';
import { Arrow, Bild } from '../ui.jsx';
import { preisAb, preisNetto } from '../../content/site.js';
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
 * Zeilen wie im ersten Entwurf (von Fabian bestätigt). Keine Zusage einer
 * kürzeren Vermarktungsdauer: dafür gibt es keinen belastbaren Beleg.
 * `kompakt` (Ortsseiten, /kennenlernen/) lässt die Kostenzeile weg.
 */
const ZEILEN = [
  { k: 'Ihr Aufwand', selbst: 'Abstimmung, Fahrt, Termin und Bearbeitung', wir: 'Wenige Minuten für die Weitergabe des Objekts', kompakt: true },
  { k: 'Ergebnis', selbst: 'Abhängig von Licht, Raum und Ausrüstung', wir: 'Belichtungsreihen, gerade Linien, natürliche Farben', kompakt: true },
  { k: 'Aufrufe', aufrufe: true, kompakt: true },
  { k: 'Eindruck beim Eigentümer', selbst: 'Eigenleistung neben dem Tagesgeschäft', wir: 'Sichtbar professionelle Vermarktung', kompakt: true },
  { k: 'Kosten', selbst: 'Ihre Arbeitszeit, bei jedem Objekt aufs Neue', wir: `Festpreis ab ${preisNetto(preisAb)} je Objekt` },
];

function Karte({ wir, zeilen, cta }) {
  const bild = wir ? BILD_PROFI : BILD_SELBST;
  const id = `ent-${wir ? 'wir' : 'selbst'}`;
  return (
    <article className={`qb-ent-karte ${wir ? 'wir' : 'selbst'}`} aria-labelledby={id}>
      <header className="kopf">
        <h3 id={id}>{wir ? 'Mit Quadratblick' : 'Selbst fotografieren'}</h3>
        {wir && <span className="abzeichen">+{plus} % Aufrufe</span>}
      </header>
      <figure className="bild">
        <Bild meta={bild.meta} alt={bild.alt} sizes="(max-width: 860px) calc(100vw - 40px), 44vw" />
        <figcaption>{wir ? 'Derselbe Raum, von Quadratblick fotografiert' : 'Selbst fotografiert'}</figcaption>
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

/** Tabellarische Fassung ohne Bilder (heller Abschnitt, /kennenlernen/). */
function Tabelle({ zeilen, cta }) {
  return (
    <div className="qb-ent-tabelle" data-reveal>
      <table>
        <thead>
          <tr>
            <td />
            <th scope="col" className="selbst">Selbst fotografieren</th>
            <th scope="col" className="wir">Mit Quadratblick <span className="abzeichen">+{plus} % Aufrufe</span></th>
          </tr>
        </thead>
        <tbody>
          {zeilen.map((z) => (
            <tr key={z.k}>
              <th scope="row">{z.aufrufe ? <>Aufrufe im Feldversuch<sup>1</sup></> : z.k}</th>
              <td className="selbst" data-l="Selbst fotografieren"><Wert z={z} /></td>
              <td className="wir" data-l="Mit Quadratblick"><Wert z={z} wir /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="fuss">
        <a className="v2-btn" href={cta.href} data-cta={cta.id}>{cta.text} <Arrow size={16} /></a>
      </div>
    </div>
  );
}

/**
 * @param kompakt  kleinere Überschrift, weniger Zeilen (Ortsseiten)
 * @param tabelle  Tabelle ohne Bilder auf hellem Grund, kompakte Zeilen (/kennenlernen/)
 * @param klasse   Abschnittsklassen, Standard: dunkler Abschnitt der Website
 * @param cta      { href, text, id } des Buttons
 */
export function Entscheidung({ kompakt = false, tabelle = false, klasse = 'v2-sec bg-ink', cta = CTA_START }) {
  const knapp = kompakt || tabelle;
  const zeilen = knapp ? ZEILEN.filter((z) => z.kompakt) : ZEILEN;
  const dunkel = tabelle ? '' : ' on-dark';
  return (
    <section className={`${klasse} qb-ent${knapp ? ' kompakt' : ''}${tabelle ? ' als-tabelle' : ''}`} id="vergleich" aria-labelledby="vergleich-titel">
      <div className="v2-wrap">
        <div className="v2-sec-head qb-kopf-abstand">
          <p className={`v2-eyebrow${dunkel}`} data-reveal>Die Entscheidung</p>
          <Split as="h2" id="vergleich-titel" className={`v2-h-display ${knapp ? 'v2-h-md' : 'v2-h-lg'}`}>
            Selbst fotografieren oder fotografieren lassen?
          </Split>
          <p className={`v2-lead${dunkel}`} data-reveal>
            {tabelle && 'Beides kostet etwas: das eine Ihre Zeit, das andere Geld. Der Unterschied zeigt sich im Inserat.'}
            {kompakt && 'Derselbe Raum, zweimal fotografiert. Der Unterschied zeigt sich im Inserat.'}
            {!knapp && 'Beides kostet etwas: das eine Ihre Zeit, das andere einen Festpreis. Der Unterschied zeigt sich im Inserat.'}
          </p>
        </div>
        {tabelle ? <Tabelle zeilen={zeilen} cta={cta} /> : (
          <div className="qb-ent-karten" data-reveal style={{ '--zeilen': zeilen.length + 3 }}>
            <Karte zeilen={zeilen} cta={cta} />
            <Karte wir zeilen={zeilen} cta={cta} />
          </div>
        )}
        <p className={`qb-kl-fussnoten${dunkel} qb-ent-quelle`}>
          <sup>1</sup>{' '}
          <a href={quelle.link} target="_blank" rel="noopener noreferrer">{quelle.name}</a>: {quelle.text}
          {!tabelle && ' Bildbeispiel: derselbe Raum, links selbst fotografiert, rechts von Quadratblick.'}
        </p>
      </div>
    </section>
  );
}
