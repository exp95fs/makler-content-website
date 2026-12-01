import daten from '../../content/bewertungen.json';

/**
 * Google-Bewertungen ohne Google-Einbindung: Gesamtwert und einzelne
 * Bewertungen kommen aus src/content/bewertungen.json und werden mit der
 * Seite ausgeliefert. Kein Widget, kein Skript, keine Profilbilder oder
 * Schriften von Google-Servern; beim Seitenaufruf geht nichts an Google.
 * Sterne als lokales SVG, statt Profilbildern Initialen.
 *
 * Bewusst KEIN AggregateRating- oder Review-Markup in den strukturierten
 * Daten: selbst eingebundene Bewertungen sind dafür nicht vorgesehen.
 *
 * Genutzt von der Startseite (BewertungenSektion) und von /kennenlernen/
 * (BewertungsZeile, BewertungsKarten, GoogleProfilLink).
 */

export const bewertungen = daten;

const zahl = (n) => n.toFixed(1).replace('.', ',');

/** "5,0 von 5 Sternen bei Google · 5 Bewertungen" */
export const gesamtText = `${zahl(daten.gesamt)} von 5 Sternen bei Google · ${daten.anzahl} ${daten.anzahl === 1 ? 'Bewertung' : 'Bewertungen'}`;

const STERN = 'M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z';

/** Fünf Sterne, gefüllt bis `wert` (ganze Sterne). Rein dekorativ. */
export function Sterne({ wert = 5, groesse = 16 }) {
  return (
    <span className="qb-sterne" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={groesse} height={groesse} viewBox="0 0 24 24" className={i <= Math.round(wert) ? 'voll' : 'leer'}>
          <path d={STERN} />
        </svg>
      ))}
    </span>
  );
}

/**
 * Link zum Google-Profil (neuer Tab). Solange `profilLink` leer ist, bleibt
 * der Text ohne Link und der Platzhalter sichtbar.
 */
export function GoogleProfilLink({ children }) {
  if (daten.profilLink) {
    return <a href={daten.profilLink} target="_blank" rel="noopener noreferrer">{children}</a>;
  }
  return <>{children} <span className="qb-platzhalter">[Link zum Google-Unternehmensprofil]</span></>;
}

/** Gesamtwert-Zeile mit Sternen. `verlinkt`: Text führt zum Google-Profil. */
export function BewertungsZeile({ verlinkt = false, className = '' }) {
  return (
    <p className={`qb-bew-zeile ${className}`.trim()}>
      <Sterne wert={daten.gesamt} />
      <span>{verlinkt ? <GoogleProfilLink>{gesamtText}</GoogleProfilLink> : gesamtText}</span>
    </p>
  );
}

const initialen = (name) => name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

const datum = (iso) => {
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
};

/**
 * Kurze Google-Zeile: "5,0", Sterne, "5 Bewertungen bei Google", als Ganzes
 * auf `profilLink` verlinkt (/kennenlernen/).
 */
export function BewertungsKurz({ className = '' }) {
  const inhalt = (
    <>
      <b className="wert">{zahl(daten.gesamt)}</b>
      <span className="qb-sr"> von 5 Sternen,</span>
      <Sterne wert={daten.gesamt} />
      <span>{daten.anzahl} {daten.anzahl === 1 ? 'Bewertung' : 'Bewertungen'} bei Google</span>
    </>
  );
  return (
    <p className={`qb-bew-kurz ${className}`.trim()}>
      {daten.profilLink
        ? <a href={daten.profilLink} target="_blank" rel="noopener noreferrer">{inhalt}</a>
        : <>{inhalt} <span className="qb-platzhalter">[Link zum Google-Unternehmensprofil]</span></>}
    </p>
  );
}

/**
 * Bewertungskarten in der Reihenfolge der Datei. `reihe`: kompakte,
 * waagerecht wischbare Reihe (fokussierbar, damit sie auch per Tastatur
 * scrollt).
 */
export function BewertungsKarten({ anzahl = daten.liste.length, reihe = false }) {
  const reiheProps = reihe ? { tabIndex: 0, 'aria-label': 'Kundenbewertungen, seitlich wischen für weitere' } : {};
  return (
    <ul className={`qb-bew-karten ${reihe ? 'ist-reihe' : ''}`.trim()} {...reiheProps}>
      {daten.liste.slice(0, anzahl).map((b) => (
        <li key={b.name}>
          <figure>
            <p className="sterne-zeile">
              <Sterne wert={b.sterne} groesse={15} />
              <span className="qb-sr">{b.sterne} von 5 Sternen</span>
            </p>
            <blockquote><p>{b.text}</p></blockquote>
            <figcaption>
              <span className="initialen" aria-hidden="true">{initialen(b.name)}</span>
              <span className="wer">
                <span className="name">{b.name}</span>
                {b.firma && <span className="firma">{b.firma}</span>}
                {b.datum && <span className="datum">{datum(b.datum)}</span>}
              </span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}

/**
 * Eigener, ruhiger Block auf der Startseite, direkt nach den
 * Beispiel-Inseraten: erst die Arbeit, dann die Stimmen der Kunden dazu.
 */
export function BewertungenSektion() {
  return (
    <section className="v2-sec tight bg-linen qb-bew" id="bewertungen" aria-labelledby="bewertungen-titel">
      <div className="v2-wrap">
        <div className="v2-sec-head center">
          <p className="v2-eyebrow" data-reveal>Bewertungen</p>
          <h2 id="bewertungen-titel" className="v2-h-display v2-h-lg" data-reveal>Das sagen Kunden</h2>
          <BewertungsZeile className="center" />
        </div>
        <BewertungsKarten />
        <p className="qb-bew-alle">
          <GoogleProfilLink>Alle Bewertungen bei Google ansehen</GoogleProfilLink>
        </p>
      </div>
    </section>
  );
}
