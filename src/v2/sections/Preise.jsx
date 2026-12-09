import { Split } from '../fx.jsx';
import { Arrow, PreisNetto } from '../ui.jsx';
import { Haken } from './Hero.jsx';
import { track } from '../tracking.js';
import { fotoklassen, ergaenzungen, zusatzaufwand, preis, brutto, preisNetto, preisBrutto } from '../../content/site.js';
import { beispielFuerPreisklasse, anker } from '../../content/beispiele.js';
import { oeffneBeispiel } from './Referenzen.jsx';
/**
 * Preissektion des Onepagers (auch auf den Ortsseiten), bewusst kompakt:
 * drei gleichwertige Karten mit Symbol der Objektklasse, Festpreis und dem,
 * was in jeder Klasse enthalten ist; darunter Ergänzungen als Karten.
 * Keine Innenbilder in den Karten: sie sagen nichts über die Objektgröße.
 * Kein Provisions-Rechenbeispiel mehr (auf Wunsch von Fabian entfernt).
 *
 * ENTHALTEN gilt für alle Klassen gleich und stammt aus belegten Angaben:
 * Lieferzeit wie in den AGB, Anfahrt aus `zusatzaufwand`.
 *
 * Preise netto mit kleinem "netto", darunter der Bruttopreis inkl. USt.
 * Der vollständige Hinweis zur Umsatzsteuer steht im Footer.
 *
 * Hat eine Klasse ein freigegebenes Hauptbeispiel, öffnet "Beispiel
 * ansehen" direkt dessen Galerie. Klassen ohne Beispiel bekommen keinen
 * Link, auch keinen deaktivierten.
 *
 * "Für dieses Objekt anfragen" führt zum Anfrageformular und wählt dort
 * die Objektklasse vor (`data-klasse`, ausgewertet in Kontakt.jsx).
 */

const ENTHALTEN = [
  'Aufnahme und Bearbeitung inklusive',
  'Lieferung in der Regel in 3 Werktagen',
  `Anfahrt bis ${zusatzaufwand.anfahrtKm} km um Bühl inklusive`,
];

const strich = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };

/** Symbole der Objektklassen: eine Wohnung (markiert) im Haus, Einfamilienhaus, großes Mehrparteienhaus. */
const KLASSEN_SYMBOLE = {
  wohnung: (
    <svg viewBox="0 0 32 32" {...strich} aria-hidden="true">
      <rect x="8" y="4" width="16" height="24" rx="1.5" />
      <path d="M12 9h2M18 9h2M12 14h2M12 19h2M18 19h2M14.5 28v-4h3v4" />
      <rect x="17.5" y="12.5" width="3" height="3" rx="0.5" fill="currentColor" />
    </svg>
  ),
  einfamilienhaus: (
    <svg viewBox="0 0 32 32" {...strich} aria-hidden="true">
      <path d="M4 15 16 5l12 10" /><path d="M7.5 12.5V27h17V12.5" /><path d="M14 27v-6h4v6" />
      <path d="M10.5 16.5h2.5M19 16.5h2.5" />
    </svg>
  ),
  mehrfamilienhaus: (
    <svg viewBox="0 0 32 32" {...strich} aria-hidden="true">
      <path d="M3 28h26M5 28V10l11-6 11 6v18" />
      <path d="M9 13h2M15 13h2M21 13h2M9 18h2M15 18h2M21 18h2M9 23h2M21 23h2M14.5 28v-5h3v5" />
    </svg>
  ),
};

const SYMBOLE = {
  drohne: (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="12.5" y="12.5" width="7" height="7" rx="2" /><path d="m12.5 12.5-3-3M19.5 12.5l3-3M12.5 19.5l-3 3M19.5 19.5l3 3" />
      <circle cx="7.5" cy="7.5" r="4" /><circle cx="24.5" cy="7.5" r="4" /><circle cx="7.5" cy="24.5" r="4" /><circle cx="24.5" cy="24.5" r="4" />
    </svg>
  ),
  kurzvideo: (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="9" width="19" height="14" rx="3" /><path d="m22 14 7-4v12l-7-4" />
    </svg>
  ),
};

export function Preise() {
  return (
    <section className="v2-sec tight bg-linen qb-preise" id="preise" aria-labelledby="preise-titel">
      <div className="v2-wrap">
        <div className="v2-sec-head">
          <p className="v2-eyebrow" data-reveal>Pakete und Preise</p>
          <Split as="h2" id="preise-titel" className="v2-h-display v2-h-lg">
            Ein Festpreis je Objektklasse.
          </Split>
          <p className="v2-lead" data-reveal>
            Die Klasse richtet sich nach dem Objekttyp. Jede erhält dieselbe Sorgfalt bei
            Aufnahme und Bearbeitung.
          </p>
        </div>

        <div className="qb-pakete">
          {fotoklassen.map((k, i) => (
            <article className="qb-paket" key={k.key} data-reveal data-delay={i * 0.08}>
              <div className="kopf">
                <span className="symbol">{KLASSEN_SYMBOLE[k.key]}</span>
                <h3>{k.name}</h3>
                <p className="was">{k.beschreibung}</p>
              </div>
              <p className="preis">
                <b><PreisNetto n={k.foto} /></b>
                <small>{preis(brutto(k.foto))} inkl. 19 % USt.</small>
              </p>
              <ul className="inkl">
                <li className="menge"><Haken />{k.bilder}</li>
                {ENTHALTEN.map((x) => <li key={x}><Haken />{x}</li>)}
              </ul>
              <BeispielLink klasse={k} />
              <a className="v2-btn sm anfrage" href="#kontakt" data-klasse={k.key}
                 onClick={() => track('preiskachel_anfrage', { klasse: k.key })}>
                Objekt anfragen<span className="qb-sr">: {k.name}</span> <Arrow size={14} />
              </a>
            </article>
          ))}
        </div>

        <p className="qb-pakete-hinweis" data-reveal>
          Die Einordnung erfolgt nach Objekttyp. Gewerbe- und Sonderobjekte auf Anfrage.
          Alle Preise zzgl. gesetzlicher USt.
        </p>

        <div className="qb-ergaenzung" data-reveal>
          <div className="text">
            <span className="k">Dazu buchbar</span>
            <h3>Was sich sinnvoll ergänzen lässt</h3>
            <p>
              Nicht jedes Objekt braucht dasselbe. Drohnenaufnahmen und ein Objekt-Kurzvideo
              lassen sich zu jeder Objektklasse ergänzen, im selben Termin. Was für Ihr Objekt
              sinnvoll ist, stimmen wir nach Ihrer Anfrage kurz mit Ihnen ab.
            </p>
          </div>
          <ul className="karten">
            {ergaenzungen.map((e) => (
              <li key={e.key}>
                <span className="symbol">{SYMBOLE[e.key]}</span>
                <span className="name">{e.name}</span>
                <span className="betrag"><b>+ {preisNetto(e.preis)}</b> {preisBrutto(e.preis)}</span>
                <span className="x">{e.kurz}</span>
              </li>
            ))}
          </ul>
          <ul className="zusatz">
            <li>
              <b>Anfahrt:</b> im Umkreis von {zusatzaufwand.anfahrtKm} km um Bühl inklusive,
              darüber {preisNetto(zusatzaufwand.anfahrtJeKm)} je weiterem Kilometer (einfache Strecke).
            </li>
            <li>
              <b>Erweiterte Retusche und zusätzliche Zeit vor Ort:</b>{' '}
              {preisNetto(zusatzaufwand.jeStunde)} pro Stunde, mindestens {preisNetto(zusatzaufwand.mindestens)}.
            </li>
          </ul>
        </div>

      </div>
    </section>
  );
}

function BeispielLink({ klasse }) {
  const l = beispielFuerPreisklasse(klasse.key);
  if (!l) return <span aria-hidden="true" />;
  return (
    <a className="bsp" href={`#${anker(l.slug)}`} aria-haspopup="dialog"
       onClick={(e) => { e.preventDefault(); oeffneBeispiel(l.slug, e.currentTarget, 'preiskachel'); }}>
      Beispiel ansehen<span className="qb-sr">: {klasse.name}</span> <Arrow size={14} />
    </a>
  );
}
