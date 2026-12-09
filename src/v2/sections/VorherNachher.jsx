import { useState } from 'react';
import { Bild } from '../ui.jsx';

/**
 * Ein Vorher-Nachher-Vergleich ohne Bibliothek. Beide Bilder liegen
 * übereinander, das Vorher-Bild wird links bis zur Trennlinie gezeigt.
 *
 * Bedient wird über ein unsichtbares <input type="range"> über der ganzen
 * Fläche: Ziehen mit Maus oder Finger, Antippen springt an die Stelle,
 * Pfeiltasten verschieben in Schritten. Senkrechtes Wischen scrollt die
 * Seite weiter (touch-action: pan-y). Ohne JavaScript steht die Linie in
 * der Mitte.
 *
 * `vorher`/`nachher`: { meta, alt }. `vorrang`: sofort laden (nur der
 * erste Vergleich), sonst lazy.
 */
export function VorherNachher({ vorher, nachher, beschriftung, vorrang = false, sizes = '100vw', labelVorher = 'Vorher', labelNachher = 'Nachher' }) {
  const [pos, setPos] = useState(50);
  return (
    <div className="qb-vn" style={{ '--pos': `${pos}%` }}>
      <div className="qb-vn-bild">
        <Bild meta={nachher.meta} alt={nachher.alt} sizes={sizes} vorrang={vorrang} />
      </div>
      <div className="qb-vn-bild qb-vn-vorher">
        <Bild meta={vorher.meta} alt={vorher.alt} sizes={sizes} vorrang={vorrang} />
      </div>
      <span className="qb-vn-label links" aria-hidden="true">{labelVorher}</span>
      <span className="qb-vn-label rechts" aria-hidden="true">{labelNachher}</span>
      <span className="qb-vn-linie" aria-hidden="true"><span className="griff" /></span>
      <input type="range" min="0" max="100" step="1" value={pos}
             onChange={(e) => setPos(Number(e.target.value))}
             aria-label={`Vorher-Nachher-Vergleich: ${beschriftung}`}
             aria-valuetext={`Vorher links ${pos} Prozent, Nachher rechts ${100 - pos} Prozent`} />
    </div>
  );
}
