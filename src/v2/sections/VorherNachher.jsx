import { useRef, useState } from 'react';
import { Bild } from '../ui.jsx';

/**
 * Vorher-Nachher-Bühne der Kampagnenseite: ein einziger Vergleich ohne
 * Bibliothek, darüber Umschalter für die Bildpaare.
 *
 * - Beide Bilder liegen übereinander, das Vorher-Bild wird links bis zur
 *   Trennlinie gezeigt (--pos).
 * - Maus: Klicken oder Ziehen irgendwo auf der Fläche setzt die Linie.
 * - Touch: Ziehen an der Linie verschiebt sie, Antippen springt an die
 *   Stelle, waagerechtes Wischen abseits der Linie wechselt das Bildpaar.
 *   Senkrechtes Wischen scrollt die Seite (touch-action: pan-y).
 * - Tastatur: das (unsichtbare) <input type="range"> trägt Fokus und
 *   Pfeiltasten; die Umschalter sind echte Buttons mit aria-pressed.
 * - Geladen wird nur das aktive Paar. Das erste mit Vorrang, die übrigen
 *   erst, wenn sie gewählt werden.
 *
 * `paare`: [{ label, vorher: { meta, alt }, nachher: { meta, alt } }]
 */
export function VorherNachherBuehne({ paare, sizes = '100vw' }) {
  const [aktiv, setAktiv] = useState(0);
  const [pos, setPos] = useState(50);
  const flaeche = useRef(null);
  const geste = useRef(null);
  const erstesMal = useRef(true);
  const p = paare[aktiv];

  const wechseln = (i) => {
    const n = (i + paare.length) % paare.length;
    if (n === aktiv) return;
    erstesMal.current = false;
    setAktiv(n);
    setPos(50);
  };

  const posAus = (x) => {
    const r = flaeche.current.getBoundingClientRect();
    return Math.max(0, Math.min(100, Math.round(((x - r.left) / r.width) * 100)));
  };

  const runter = (e) => {
    if (e.pointerType === 'mouse') {
      if (e.button !== 0) return;
      setPos(posAus(e.clientX));
      geste.current = { art: 'ziehen' };
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    const r = flaeche.current.getBoundingClientRect();
    const linie = r.left + (r.width * pos) / 100;
    const nah = Math.abs(e.clientX - linie) < 36;
    geste.current = { art: nah ? 'ziehen' : 'offen', x0: e.clientX, y0: e.clientY };
    if (nah) e.currentTarget.setPointerCapture(e.pointerId);
  };
  const bewegen = (e) => {
    if (geste.current?.art === 'ziehen') setPos(posAus(e.clientX));
  };
  const hoch = (e) => {
    const g = geste.current;
    geste.current = null;
    if (!g || g.art !== 'offen') return;
    const dx = e.clientX - g.x0;
    const dy = e.clientY - g.y0;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) wechseln(aktiv + (dx < 0 ? 1 : -1));
    else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) setPos(posAus(e.clientX));
  };

  return (
    <div className="qb-vn-buehne">
      <div className="qb-vn-umschalter" role="group" aria-label="Beispiel wählen">
        {paare.map((x, i) => (
          <button type="button" key={x.label} aria-pressed={i === aktiv} onClick={() => wechseln(i)}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="qb-vn" ref={flaeche} style={{ '--pos': `${pos}%` }}
           onPointerDown={runter} onPointerMove={bewegen} onPointerUp={hoch}
           onPointerCancel={() => { geste.current = null; }}>
        {/* key: beim Wechsel neue Bilder statt Tausch im selben <img> */}
        <div className="qb-vn-bild" key={`n${aktiv}`}>
          <Bild meta={p.nachher.meta} alt={p.nachher.alt} sizes={sizes}
                vorrang={erstesMal.current} {...(erstesMal.current ? {} : { loading: 'eager' })} />
        </div>
        <div className="qb-vn-bild qb-vn-vorher" key={`v${aktiv}`}>
          <Bild meta={p.vorher.meta} alt={p.vorher.alt} sizes={sizes}
                vorrang={erstesMal.current} {...(erstesMal.current ? {} : { loading: 'eager' })} />
        </div>
        <span className="qb-vn-label links" aria-hidden="true">Vorher</span>
        <span className="qb-vn-label rechts" aria-hidden="true">Nachher</span>
        <span className="qb-vn-linie" aria-hidden="true"><span className="griff" /></span>
        <input type="range" min="0" max="100" step="1" value={pos}
               onChange={(e) => setPos(Number(e.target.value))}
               aria-label={`Vorher-Nachher-Vergleich: ${p.label}`}
               aria-valuetext={`Vorher links ${pos} Prozent, Nachher rechts ${100 - pos} Prozent`} />
      </div>
    </div>
  );
}
