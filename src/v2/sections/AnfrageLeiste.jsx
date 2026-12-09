import { useEffect, useState } from 'react';
import { Arrow } from '../ui.jsx';

/**
 * Fixierte Anfrage-Leiste auf dem Smartphone (CRO-Konzept, übergreifend),
 * Gestaltung wie auf /kennenlernen/ (.qb-kl-leiste). Ausgeblendet, solange
 * der Kopfbereich (#top) oder das Formular (#kontakt) sichtbar ist: dort
 * steht der Button ohnehin im Blick. Auf dem Desktop nicht sichtbar (CSS).
 */
export function AnfrageLeiste({ ziele = ['top', 'kontakt'] }) {
  const [zu, setZu] = useState(true);
  useEffect(() => {
    const els = ziele.map((id) => document.getElementById(id)).filter(Boolean);
    if (!els.length || typeof IntersectionObserver === 'undefined') { setZu(false); return undefined; }
    const sichtbar = new Set();
    const obs = new IntersectionObserver((eintraege) => {
      eintraege.forEach((e) => (e.isIntersecting ? sichtbar.add(e.target.id) : sichtbar.delete(e.target.id)));
      setZu(sichtbar.size > 0);
    }, { threshold: 0 });
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`qb-kl-leiste qb-anfrage-leiste ${zu ? 'ist-zu' : ''}`} {...(zu ? { inert: '', 'aria-hidden': 'true' } : {})}>
      <a className="v2-btn" href="#kontakt" data-cta="leiste">Objekt anfragen <Arrow /></a>
    </div>
  );
}
