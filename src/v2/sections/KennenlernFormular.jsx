import { useEffect, useRef, useState } from 'react';
import { Arrow } from '../ui.jsx';
import { track } from '../tracking.js';
import { sendeFormular, emailGueltig } from '../formular.js';

/**
 * Anfrage des Kennenlernpakets (Netlify-Formular "kennenlernpaket").
 *
 * Wie die übrigen Formulare: Erfolg erst nach bestätigter Serverantwort,
 * bei Fehlern bleiben die Eingaben erhalten, kein Doppelversand.
 * Feldnamen entsprechen dem statischen Formular in index.html.
 *
 * `welle` kommt aus dem URL-Parameter ?welle=XX (Kampagnenwelle der
 * Postkarte) und geht als verstecktes Feld mit. Die Wunschmonate werden
 * erst im Browser berechnet, weil sie vom heutigen Datum abhängen.
 */
const MONAT = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

function naechsteMonate(anzahl) {
  const heute = new Date();
  return Array.from({ length: anzahl }, (_, i) => {
    const d = new Date(heute.getFullYear(), heute.getMonth() + 1 + i, 1);
    return `${MONAT[d.getMonth()]} ${d.getFullYear()}`;
  });
}

const LEER = { name: '', buero: '', telefon: '', email: '', wunschmonat: 'flexibel', objekt: '' };

export function KennenlernFormular({ welle }) {
  const [daten, setDaten] = useState(LEER);
  const [monate, setMonate] = useState([]);
  const [versucht, setVersucht] = useState(false);
  const [status, setStatus] = useState('bereit');
  const sendet = useRef(false);
  const erfolg = useRef(null);

  useEffect(() => { setMonate(naechsteMonate(3)); }, []);
  useEffect(() => { if (status === 'erfolg') erfolg.current?.focus(); }, [status]);

  const ziffern = daten.telefon.replace(/\D/g, '').length;
  const fehler = {
    name: daten.name.trim() ? null : 'Bitte geben Sie Ihren Namen an.',
    buero: daten.buero.trim() ? null : 'Bitte geben Sie Ihr Maklerbüro an.',
    telefon: ziffern >= 6 ? null : 'Bitte geben Sie eine Telefonnummer an, unter der ich Sie erreiche.',
    email: !daten.email.trim() || emailGueltig(daten.email) ? null : 'Bitte prüfen Sie die E-Mail-Adresse oder lassen Sie das Feld leer.',
  };
  const offeneFehler = Object.keys(fehler).filter((k) => fehler[k]);

  const setFeld = (feld) => (e) => setDaten((d) => ({ ...d, [feld]: e.target.value }));

  async function senden(e) {
    e.preventDefault();
    if (offeneFehler.length) {
      setVersucht(true);
      document.getElementById(`kl-${offeneFehler[0]}`)?.focus();
      return;
    }
    if (sendet.current) return;
    sendet.current = true;
    setStatus('sendet');
    const ergebnis = await sendeFormular({
      'form-name': 'kennenlernpaket',
      'bot-field': e.target.elements['bot-field']?.value || '',
      welle,
      ...daten,
    });
    sendet.current = false;
    if (ergebnis.ok) {
      track('formular_gesendet', { welle: welle || 'keine' });
      setDaten(LEER); setVersucht(false);
      setStatus('erfolg');
    } else {
      setStatus('fehler');
    }
  }

  const feldProps = (feld) => ({
    id: `kl-${feld}`, name: feld, value: daten[feld], onChange: setFeld(feld),
    'aria-invalid': versucht && fehler[feld] ? 'true' : undefined,
    'aria-describedby': versucht && fehler[feld] ? `kl-${feld}-fehler` : undefined,
  });
  const fehlerText = (feld) => versucht && fehler[feld]
    && <small className="fehler" id={`kl-${feld}-fehler`}>{fehler[feld]}</small>;

  if (status === 'erfolg') {
    return (
      <div className="v2-form qb-kl-form" id="anfrage-formular">
        <div className="v2-sent" role="status">
          <span className="ok" aria-hidden="true">✓</span>
          <p className="qb-kl-danke" ref={erfolg} tabIndex={-1}>
            Vielen Dank! Ich melde mich innerhalb eines Werktags telefonisch bei Ihnen. Fabian
          </p>
        </div>
      </div>
    );
  }

  return (
    <form className="v2-form qb-kl-form" id="anfrage-formular" name="kennenlernpaket" onSubmit={senden}
          noValidate aria-busy={status === 'sendet'} aria-labelledby="kl-formular-titel">
      <h3 id="kl-formular-titel">Kennenlernpaket anfragen</h3>
      <input type="hidden" name="form-name" value="kennenlernpaket" />
      <input type="hidden" name="welle" value={welle} />
      <p className="qb-hp" aria-hidden="true">
        <label>Nicht ausfüllen <input type="text" name="bot-field" tabIndex={-1} autoComplete="off" /></label>
      </p>
      <p className="v2-form-pflicht">Pflichtfelder sind mit * markiert.</p>
      <div className="v2-field">
        <label htmlFor="kl-name">Name *</label>
        <input type="text" autoComplete="name" required {...feldProps('name')} />
        {fehlerText('name')}
      </div>
      <div className="v2-field">
        <label htmlFor="kl-buero">Maklerbüro *</label>
        <input type="text" autoComplete="organization" required {...feldProps('buero')} />
        {fehlerText('buero')}
      </div>
      <div className="v2-field-reihe">
        <div className="v2-field">
          <label htmlFor="kl-telefon">Telefon *</label>
          <input type="tel" autoComplete="tel" inputMode="tel" required {...feldProps('telefon')} />
          {fehlerText('telefon')}
        </div>
        <div className="v2-field">
          <label htmlFor="kl-email">E-Mail</label>
          <input type="email" autoComplete="email" inputMode="email" {...feldProps('email')} />
          {fehlerText('email')}
        </div>
      </div>
      <div className="v2-field">
        <label htmlFor="kl-wunschmonat">Wunschmonat</label>
        <select {...feldProps('wunschmonat')}>
          {monate.map((m) => <option key={m} value={m}>{m}</option>)}
          <option value="flexibel">flexibel</option>
        </select>
      </div>
      <div className="v2-field">
        <label htmlFor="kl-objekt">Gibt es schon ein Objekt, das Sie fotografieren lassen möchten? (z. B. Link zum Inserat)</label>
        <textarea rows={3} {...feldProps('objekt')} />
      </div>
      <div aria-live="polite" role="status" className="v2-form-status">
        {status === 'sendet' && <p>Ihre Anfrage wird gesendet …</p>}
        {status === 'fehler' && (
          <p className="v2-form-error">
            Die Anfrage konnte nicht gesendet werden. Ihre Eingaben sind erhalten. Bitte versuchen
            Sie es erneut oder rufen Sie mich direkt an.
          </p>
        )}
      </div>
      <button type="submit" className="v2-btn" disabled={status === 'sendet'}>
        {status === 'sendet' ? 'Wird gesendet …' : status === 'fehler' ? 'Erneut senden' : 'Unverbindlich anfragen'}
        {status !== 'sendet' && <Arrow />}
      </button>
      <p className="qb-kl-rueckruf">Ich rufe Sie innerhalb eines Werktags zurück.</p>
      <p className="v2-form-note">
        Ihre Angaben verwende ich nur zur Bearbeitung Ihrer Anfrage. Mehr dazu in
        der <a href="/datenschutz.html">Datenschutzerklärung</a>.
      </p>
    </form>
  );
}
