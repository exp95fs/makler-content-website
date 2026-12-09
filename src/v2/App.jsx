import { Startseite } from './pages/Startseite.jsx';
import { NichtGefunden } from './pages/NichtGefunden.jsx';
import { ObjektAnfragen } from './pages/ObjektAnfragen.jsx';
import { Kennenlernen } from './pages/Kennenlernen.jsx';
import { Intern } from './pages/Intern.jsx';
import { Ortsseite } from './pages/Ortsseite.jsx';

/** Seitenschlüssel aus seiten.js -> Komponente. */
export const KOMPONENTEN = {
  start: Startseite,
  objektAnfragen: ObjektAnfragen,
  kennenlernen: Kennenlernen,
  intern: Intern,
  badenBaden: () => <Ortsseite ort="baden-baden" />,
  achern: () => <Ortsseite ort="achern" />,
  nichtGefunden: NichtGefunden,
};

export default function App({ seite }) {
  const Seite = KOMPONENTEN[seite] || NichtGefunden;
  return <Seite />;
}
