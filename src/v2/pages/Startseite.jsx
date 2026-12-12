import { PageShell } from '../Shell.jsx';
import { Hero } from '../sections/Hero.jsx';
import { Vertrauensleiste, Stimmen } from '../sections/Vertrauen.jsx';
import { Markt } from '../sections/Markt.jsx';
import { VorherNachherSektion } from '../sections/VorherNachherSektion.jsx';
import { Ablauf } from '../sections/Ablauf.jsx';
import { Entscheidung } from '../sections/Entscheidung.jsx';
import { Referenzen } from '../sections/Referenzen.jsx';
import { Preise } from '../sections/Preise.jsx';
import { Zusammenarbeit } from '../sections/Zusammenarbeit.jsx';
import { Faq } from '../sections/Faq.jsx';
import { HinterQuadratblick } from '../sections/HinterQuadratblick.jsx';
import { Kontakt } from '../sections/Kontakt.jsx';
import { AnfrageLeiste } from '../sections/AnfrageLeiste.jsx';

/**
 * Startseite als Onepager, Dramaturgie nach dem CRO-Konzept vom 09.12.2026:
 * erst "Betrifft mich das?", dann "Kann ich etwas tun?", erst danach
 * "Was kostet es?".
 *
 *   1 Hero (alte Optik, Nutzenzeilen)   2 Vertrauensleiste
 *   3+4 Erster Eindruck in Zahlen       5 Vorher-Nachher
 *   6 Stimmen                           7 Beispiel-Inserate
 *   8 Ablauf (alter Stand)              8b Entscheidung (Vergleich)
 *   9 Preise
 *   10 Mehrere Objekte                  11 FAQ
 *   12 Anfrage
 *
 * Abschnitte 3 bis 5 stehen direkt hintereinander, damit der Druck aus dem
 * Markt nicht verpufft, bevor die Lösung sichtbar wird. Ein Anfrageweg für
 * Neukunden: alle Anfrage-Buttons führen zum Formular in #kontakt; der
 * Konfigurator für bestehende Kunden steht auf /objekt-anfragen/.
 */
export function Startseite() {
  return (
    <PageShell seite="start">
      <Hero />
      <Vertrauensleiste />
      <Markt />
      <VorherNachherSektion />
      <Stimmen />
      <Referenzen />
      <Ablauf />
      <Entscheidung tabelle />
      <Preise />
      <Zusammenarbeit />
      <HinterQuadratblick />
      <Faq />
      <Kontakt />
      <AnfrageLeiste />
    </PageShell>
  );
}
