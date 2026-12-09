import { Split, Magnetic } from '../fx.jsx';
import { Arrow, Bild } from '../ui.jsx';
import { preisAb, preisNetto } from '../../content/site.js';
import markt from '../../content/markt.json';
import bilder from '../../content/kennenlernen-bilder.json';

/**
 * Entscheidungs-Sektion "Selbst fotografieren oder fotografieren lassen?"
 * als eigener Abschnitt (Entwurf auf der Startseite; soll später auch auf
 * /kennenlernen/ übernommen werden). Zwei Karten nebeneinander, Zeilen per
 * CSS-Subgrid auf gleicher Höhe: Bild, Aufwand, Ergebnis, Aufrufe im
 * Feldversuch (dieselben Zahlen wie in der Markt-Sektion), Eindruck beim
 * Eigentümer, Kosten.
 *
 * Keine Kostenzeile mit geschätzten Stundensätzen (E6: nur mit eigenen
 * Zahlen); "Kosten" nennt deshalb nur Ihre Arbeitszeit bzw. den Festpreis.
 *
 * BILDER: vorläufig das Paar "Wohnzimmer mit Kamin" aus dem Vorher-
 * Nachher. Fabian benennt zwei eigene Bilder für den direkten Vergleich;
 * dann hier die Schlüssel tauschen (Varianten in kennenlernen-bilder.json).
 */
const BILD_SELBST = { meta: bilder['paar-1-vorher'], alt: 'Handyaufnahme aus einem bisherigen Inserat: Wohnzimmer mit Kamin und Fensterfront' };
const BILD_PROFI = { meta: bilder['paar-1-nachher'], alt: 'Neuaufnahme von Quadratblick: dasselbe Wohnzimmer mit Kamin und Fensterfront' };

const fv = markt.feldversuch;
const zahl = (n) => n.toLocaleString('de-DE');
const plus = Math.round((fv.profi / fv.amateur - 1) * 100);
const quelle = markt.fussnoten.find((f) => f.nr === 1);

const ZEILEN = [
  { k: 'Ihr Aufwand', selbst: 'Abstimmung, Fahrt, Termin und Bearbeitung', wir: 'Wenige Minuten für die Weitergabe des Objekts' },
  { k: 'Ergebnis', selbst: 'Abhängig von Licht, Raum und Ausrüstung', wir: 'Belichtungsreihen, gerade Linien, natürliche Farben' },
  { k: 'Aufrufe', aufrufe: true },
  { k: 'Eindruck beim Eigentümer', selbst: 'Eigenleistung neben dem Tagesgeschäft', wir: 'Sichtbar professionelle Vermarktung' },
  { k: 'Kosten', selbst: 'Ihre Arbeitszeit, bei jedem Objekt aufs Neue', wir: `Festpreis ab ${preisNetto(preisAb)} je Objekt` },
];

function Karte({ wir }) {
  const bild = wir ? BILD_PROFI : BILD_SELBST;
  return (
    <article className={`qb-ent-karte ${wir ? 'wir' : 'selbst'}`} aria-labelledby={`ent-${wir ? 'wir' : 'selbst'}`}>
      <header className="kopf">
        <h3 id={`ent-${wir ? 'wir' : 'selbst'}`}>{wir ? 'Mit Quadratblick' : 'Selbst fotografieren'}</h3>
        {wir && <span className="abzeichen">+{plus} % Aufrufe</span>}
      </header>
      <figure className="bild">
        <Bild meta={bild.meta} alt={bild.alt} sizes="(max-width: 860px) calc(100vw - 40px), 44vw" />
        <figcaption>{wir ? 'Neuaufnahme desselben Raums' : 'Handyaufnahme aus dem bisherigen Inserat'}</figcaption>
      </figure>
      {ZEILEN.map((z) => (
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
            <a className="v2-btn" href="#kontakt" data-cta="entscheidung">Objekt anfragen <Arrow size={16} /></a>
          </Magnetic>
        ) : <span aria-hidden="true" />}
      </div>
    </article>
  );
}

export function Entscheidung() {
  return (
    <section className="v2-sec bg-ink qb-ent" id="vergleich" aria-labelledby="vergleich-titel">
      <div className="v2-wrap">
        <div className="v2-sec-head qb-kopf-abstand">
          <p className="v2-eyebrow on-dark" data-reveal>Die Entscheidung</p>
          <Split as="h2" id="vergleich-titel" className="v2-h-display v2-h-lg">
            Selbst fotografieren oder fotografieren lassen?
          </Split>
          <p className="v2-lead on-dark" data-reveal>
            Beides kostet etwas: das eine Ihre Zeit, das andere einen Festpreis. Der Unterschied
            zeigt sich im Inserat.
          </p>
        </div>
        <div className="qb-ent-karten" data-reveal>
          <Karte />
          <Karte wir />
        </div>
        <p className="qb-kl-fussnoten on-dark qb-ent-quelle">
          <sup>1</sup>{' '}
          <a href={quelle.link} target="_blank" rel="noopener noreferrer">{quelle.name}</a>: {quelle.text}{' '}
          Bildbeispiel: derselbe Raum, links das Bild aus dem bisherigen Inserat, rechts unsere Neuaufnahme.
        </p>
      </div>
    </section>
  );
}
