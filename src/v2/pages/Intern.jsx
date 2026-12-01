import { useEffect, useState } from 'react';
import { PageShell } from '../Shell.jsx';
import { SeitenKopf } from '../sections/SeitenKopf.jsx';

/**
 * /intern/: eigene Besuche von der Zählung ausnehmen. Nicht verlinkt, nicht
 * in der Sitemap, noindex, nofollow (seiten.js).
 *
 * "Nicht mehr zählen" setzt im localStorage dieses Browsers qb_intern = 1.
 * Dann lädt index.html das Cloudflare-Skript nicht und track() sendet
 * nichts. "Wieder zählen" entfernt den Schlüssel. Das ist der einzige
 * Eintrag, den die Website im Browser speichert; Cookies gibt es keine.
 */
export const INTERN_SCHLUESSEL = 'qb_intern';

const lesen = () => {
  try {
    return window.localStorage.getItem(INTERN_SCHLUESSEL) === '1' ? 'aus' : 'an';
  } catch {
    return 'gesperrt';
  }
};

const STATUS = {
  pruefen: 'Status wird geprüft …',
  an: 'Besuche von diesem Gerät in diesem Browser werden gezählt.',
  aus: 'Besuche von diesem Gerät in diesem Browser werden nicht gezählt.',
  gesperrt: 'Dieser Browser erlaubt keine Speicherung (z. B. privates Fenster). Die Einstellung lässt sich hier nicht setzen.',
};

export function Intern() {
  const [status, setStatus] = useState('pruefen');
  useEffect(() => { setStatus(lesen()); }, []);

  const setzen = (aus) => {
    try {
      if (aus) window.localStorage.setItem(INTERN_SCHLUESSEL, '1');
      else window.localStorage.removeItem(INTERN_SCHLUESSEL);
    } catch {
      // gesperrt, Status zeigt das an
    }
    setStatus(lesen());
  };

  return (
    <PageShell seite="intern">
      <SeitenKopf kompakt eyebrow="Intern" titel="Eigene Besuche nicht zählen" />
      <section className="v2-sec bg-linen qb-intern" aria-labelledby="intern-titel">
        <div className="v2-wrap">
          <h2 id="intern-titel" className="qb-sr">Einstellung für dieses Gerät</h2>
          <p className={`qb-intern-status ist-${status}`} role="status" aria-live="polite">{STATUS[status]}</p>
          <div className="qb-intern-knoepfe">
            <button type="button" className="v2-btn" onClick={() => setzen(true)} disabled={status === 'aus'}>
              Meine Besuche auf diesem Gerät nicht mehr zählen
            </button>
            <button type="button" className="v2-btn ghost" onClick={() => setzen(false)} disabled={status === 'an'}>
              Wieder zählen
            </button>
          </div>
          <p className="qb-intern-hinweis">
            Die Einstellung gilt nur für diesen Browser auf diesem Gerät. Auf jedem weiteren Gerät und in
            jedem weiteren Browser diese Seite einmal aufrufen. Werden die Browserdaten gelöscht, ist die
            Einstellung weg und muss neu gesetzt werden.
          </p>
        </div>
      </section>
    </PageShell>
  );
}
