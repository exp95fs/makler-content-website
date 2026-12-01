/**
 * Zentrale Tracking-Funktion. Angebunden ist derzeit kein Tool, das
 * Ereignisse empfängt (Cloudflare Web Analytics zählt nur Seitenaufrufe).
 * `track()` spricht ein cookieloses Analyse-Tool an, sobald es geladen ist:
 * Plausible (`window.plausible`) oder Pirsch (`window.pirsch`). Ist keines
 * da, passiert still nichts. Zusätzlich geht jedes Ereignis als DOM-Event
 * `qb:track` raus, damit es sich im Browser prüfen lässt.
 *
 * Grundsatz: niemals personenbezogene Daten in Props (keine Namen,
 * E-Mail-Adressen, Telefonnummern, Freitexte). Nur feste Schlüssel.
 *
 * Ereignisse (Liste mit Auslösern auch im README):
 *   anfrage_gesendet               anliegen, objektklasse, ergaenzungen, rueckruf (ja/nein)
 *   bestandskunde_anfrage_gesendet objektklasse, ergaenzungen
 *   cta_klick                      ort (hero, navigation, preise, ablauf, zusammenarbeit,
 *                                  einstieg, angebot, leiste); auf /kennenlernen zusätzlich welle
 *   preiskachel_anfrage            klasse
 *   beispiel_geoeffnet             slug, quelle (karte, preiskachel, deeplink)
 *   telefon_klick                  auf /kennenlernen: welle
 *   email_klick                    auf /kennenlernen: welle
 *   video_start                    welle (nur /kennenlernen)
 *   formular_gesendet              welle (nur /kennenlernen, Kennenlernpaket)
 */
import { useEffect, useRef } from 'react';

/** Gerät über /intern/ ausgeschlossen (localStorage qb_intern = 1)? */
function intern() {
  try {
    return window.localStorage.getItem('qb_intern') === '1';
  } catch {
    return false;
  }
}

export function track(name, props = {}) {
  if (typeof window === 'undefined') return;
  try {
    const hatProps = Object.keys(props).length > 0;
    if (intern()) {
      // Eigene Besuche: an kein Analyse-Tool senden.
    } else if (typeof window.plausible === 'function') {
      window.plausible(name, hatProps ? { props } : undefined);
    } else if (typeof window.pirsch === 'function') {
      window.pirsch(name, hatProps ? { meta: props } : undefined);
    }
    window.dispatchEvent(new CustomEvent('qb:track', { detail: { name, props } }));
  } catch {
    // Tracking darf die Seite nie stören.
  }
}

/**
 * Einmal je Seite: wertet `data-cta` (cta_klick mit Ort) sowie
 * tel:/mailto:-Links aus. `zusatz` (optional) liefert weitere Props für
 * diese Klicks, etwa die Kampagnenwelle auf /kennenlernen.
 */
export function useKlickTracking(zusatz) {
  const zusatzRef = useRef(zusatz);
  zusatzRef.current = zusatz;
  useEffect(() => {
    const onClick = (e) => {
      const el = e.target.closest('a, button');
      if (!el) return;
      const extra = zusatzRef.current ? zusatzRef.current() : {};
      if (el.dataset.cta) {
        track('cta_klick', { ort: el.dataset.cta, ...extra });
        return;
      }
      const href = el.getAttribute('href') || '';
      if (href.startsWith('tel:')) track('telefon_klick', extra);
      else if (href.startsWith('mailto:')) track('email_klick', extra);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
}
