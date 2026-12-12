import { Split, Magnetic } from '../fx.jsx';
import { Arrow, Bild } from '../ui.jsx';
import { images, kontakt } from '../../content/site.js';
import bew from '../../content/bewertungen.json';
import { Sterne } from './Bewertungen.jsx';

/**
 * "Hinter Quadratblick": Porträt, Vorstellung in Fabians Wortlaut
 * (12.12.2026), darunter eine Karte mit Kundenlogos und Google-Wert.
 * Startseite (vor der FAQ) und /kennenlernen/ (statt "Kurz vorgestellt",
 * solange es das Video nicht gibt).
 *
 * Porträt neu benannt (fabian-portraet-*), weil /images/* 30 Tage im
 * Browser-Cache liegt: ein geändertes Bild braucht einen neuen Namen.
 */
const PORTRAET = {
  basis: '/images/opt/fabian-portraet',
  breiten: [480, 800, 1200],
  fallback: 800,
  width: 2000,
  height: 2500,
};

const zahl = (n) => n.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const stand = (iso) => {
  const [j, m, t] = iso.split('-').map(Number);
  return `${t}. ${['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'][m - 1]} ${j}`;
};

/**
 * @param klasse  Abschnittsklassen (Hintergrund passend zur Seite)
 * @param cta     { href, text, id } des Hauptbuttons
 */
export function HinterQuadratblick({ klasse = 'v2-sec bg-linen', cta = { href: '#kontakt', text: 'Objekt anfragen', id: 'hinter' } }) {
  return (
    <section className={`${klasse} qb-hinter`} id="ueber" aria-labelledby="ueber-titel">
      <div className="v2-wrap">
        <div className="qb-hinter-oben">
          <div className="qb-hinter-text">
            <p className="v2-eyebrow" data-reveal>Hinter Quadratblick</p>
            <Split as="h2" id="ueber-titel" className="v2-h-display v2-h-md">
              Hallo, ich bin Fabian<span className="punkt">.</span>
            </Split>
            <div className="qb-hinter-absaetze" data-reveal>
              <p>
                Als Gründer von Quadratblick habe ich mich auf die professionelle Fotografie und filmische
                Präsentation von Immobilien spezialisiert. Von Bühl aus unterstütze ich Immobilienmakler und
                Immobilienunternehmen in der Region bei der Vermarktung ihrer Objekte.
              </p>
              <p>
                Mein Ziel ist es, die individuellen Vorzüge jeder Immobilie sichtbar zu machen, potenzielle
                Käufer gezielt anzusprechen und dadurch zu einer schnelleren und erfolgreichen Vermarktung
                beizutragen.
              </p>
              <p>
                Gleichzeitig verstehe ich jedes Immobilieninserat auch als Referenz für Ihre Arbeit. Denn eine
                professionelle Präsentation überzeugt nicht nur potenzielle Käufer, sondern kann auch das
                Vertrauen von Eigentümern gewinnen, die noch auf der Suche nach dem richtigen
                Vermarktungspartner sind.
              </p>
              <p>
                Dabei lege ich besonderen Wert auf eine unkomplizierte, zuverlässige und langfristige
                Zusammenarbeit. Von der Planung bis zu den fertigen Aufnahmen bin ich Ihr persönlicher
                Ansprechpartner.
              </p>
            </div>
            <div className="qb-hinter-aktionen" data-reveal>
              <Magnetic strength={0.18}>
                <a className="v2-btn" href={cta.href} data-cta={cta.id}>{cta.text} <Arrow size={16} /></a>
              </Magnetic>
              <a className="qb-hinter-tel" href={kontakt.telefonHref}>{kontakt.telefon}</a>
            </div>
          </div>
          <div className="qb-hinter-bild" data-reveal>
            <Bild meta={PORTRAET} alt="Fabian Schneebiegl, Gründer von Quadratblick"
                  sizes="(max-width: 900px) calc(100vw - 40px), 36vw" />
          </div>
        </div>

        <div className="qb-hinter-karte" data-reveal>
          <div className="kunden">
            <p className="titel">Kunden von Quadratblick</p>
            <ul>
              {images.logos.map((l) => (
                <li key={l.src}><img src={l.src} alt={l.alt} loading="lazy" decoding="async" width="420" height="180" /></li>
              ))}
            </ul>
          </div>
          <div className="google">
            <p className="titel">Quadratblick bei Google</p>
            <p className="wert">
              <b>{zahl(bew.gesamt)}</b>
              <span className="qb-sr"> von 5 Sternen</span>
              <Sterne wert={bew.gesamt} groesse={20} />
            </p>
            <p className="stand">{bew.anzahl} Bewertungen, Stand {stand(bew.stand)}</p>
            {bew.profilLink && (
              <a className="profil" href={bew.profilLink} target="_blank" rel="noopener noreferrer">Zum Google-Profil</a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
