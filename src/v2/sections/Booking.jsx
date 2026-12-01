import { useEffect, useMemo, useRef, useState } from 'react';
import { Arrow, PreisNetto } from '../ui.jsx';
import { track } from '../tracking.js';
import { sendeFormular, emailGueltig } from '../formular.js';
import { fotoklassen, ergaenzungen, kontakt, preis, brutto, preisVoll } from '../../content/site.js';

/**
 * Anfrage-Wizard für genau ein Objekt.
 *
 * Wichtig für den Versand:
 * - Die Erfolgsmeldung erscheint NUR, wenn Netlify den POST erfolgreich
 *   beantwortet (response.ok). Das Erreichen des letzten Schritts löst sie
 *   nicht aus.
 * - Während des Versands ist der Button gesperrt, ein zweiter Versand ist
 *   ausgeschlossen. Bei Fehlern bleiben alle Eingaben erhalten und der
 *   Versand kann wiederholt werden. Zurückgesetzt wird erst nach Erfolg.
 * - Formularname und Feldnamen stimmen mit dem statischen Formular
 *   "terminanfrage" in index.html überein.
 *
 * Die Anfrage ist unverbindlich. Termin, Umfang und Preis bestätigt
 * Quadratblick persönlich; es gibt keine Sofortbuchung.
 *
 * Texte und Gestaltung wie im bisherigen Onepager. Korrigiert: keine
 * Antwortzeit ("1 bis 2 Werktage"), keine Eigentümerabstimmung als
 * Standard. Vor dem Absenden bestätigt der Auftraggeber, als Unternehmer zu
 * buchen, und akzeptiert die AGB (/agb); beides geht mit `agb_version` in
 * die Formulardaten, damit die Zustimmung nachweisbar ist. Zusatzleistungen:
 * Drohnenaufnahmen und Objekt-Kurzvideo (Daten in site.js).
 *
 * Steht auf der nicht beworbenen Seite /objekt-anfragen für bestehende
 * Kunden (nicht in Navigation und Sitemap, noindex). Neukunden fragen über
 * das Formular der Startseite an. Das versteckte Feld `quelle` kennzeichnet
 * die Herkunft der Anfrage.
 */
const SCHRITTE = ['Objekt', 'Ergänzung', 'Termin', 'Kontakt', 'Prüfen'];
const WEITER = {
  1: 'Ergänzung wählen', 2: 'Termin auswählen', 3: 'Kontaktdaten eingeben', 4: 'Angaben prüfen',
};
const MIN_VORLAUF_TAGE = 3;
const MAX_FENSTER = 8;
const WOCHENTAG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const MONAT = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

const pad2 = (n) => String(n).padStart(2, '0');
const tagKey = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const datumLabel = (d) => `${WOCHENTAG[d.getDay()]}, ${d.getDate()}. ${MONAT[d.getMonth()]}`;
const zeitLabel = (min) => `${pad2(Math.floor(min / 60))}:${pad2(min % 60)}`;

function isoWoche(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const wt = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - wt + 3);
  return 1 + Math.round((d - new Date(Date.UTC(d.getUTCFullYear(), 0, 4))) / 86400000 / 7);
}
const dritterSamstag = (d) => d.getDay() === 6 && d.getDate() >= 15 && d.getDate() <= 21;

/** Mögliche Produktionstage, wie auf der bisherigen Seite. Nur Vorschläge. */
function produktionstage(maxTage) {
  const heute = new Date();
  heute.setHours(0, 0, 0, 0);
  const liste = [];
  for (let i = MIN_VORLAUF_TAGE; i <= maxTage; i += 1) {
    const d = new Date(heute);
    d.setDate(d.getDate() + i);
    const wt = d.getDay();
    const wk = isoWoche(d);
    if (wt === 1 && wk % 2 === 0) liste.push({ date: d, key: tagKey(d), fenster: [9, 17] });
    else if (wt === 5 && wk % 2 === 1) liste.push({ date: d, key: tagKey(d), fenster: [9, 17] });
    else if (dritterSamstag(d)) liste.push({ date: d, key: tagKey(d), fenster: [9, 14] });
  }
  return liste;
}
function zeitfenster(tag, dauer) {
  const slots = [];
  for (let t = tag.fenster[0] * 60; t + dauer * 60 <= tag.fenster[1] * 60; t += 30) {
    slots.push({ start: t, label: `${zeitLabel(t)}–${zeitLabel(t + dauer * 60)} Uhr` });
  }
  return slots;
}

/** Bei einer neuen AGB-Fassung hier und im statischen Formular mitziehen. */
const AGB_VERSION = '1.1';
const KEINE_ZUSTIMMUNG = { unternehmer: false, agb: false };

const LEER = {
  vorname: '', nachname: '', email: '', telefon: '', firma: '',
  adresse: '', eigentuemer: '', nachricht: '',
};
const PFLICHT = {
  vorname: 'Bitte geben Sie Ihren Vornamen an.',
  nachname: 'Bitte geben Sie Ihren Nachnamen an.',
  email: 'Bitte geben Sie eine gültige E-Mail-Adresse an.',
  adresse: 'Bitte geben Sie die Adresse des Objekts an.',
};

export function Booking() {
  const [step, setStep] = useState(1);
  const [maxStep, setMaxStep] = useState(1);
  const [klasse, setKlasse] = useState('');
  const [addons, setAddons] = useState({});
  const [slot, setSlot] = useState(null);
  const [fallback, setFallback] = useState(false);
  const [offenerTag, setOffenerTag] = useState(null);
  const [daten, setDaten] = useState(LEER);
  const [versucht, setVersucht] = useState({});
  const [zustimmung, setZustimmung] = useState(KEINE_ZUSTIMMUNG);
  const [status, setStatus] = useState('bereit'); // bereit | sendet | erfolg | fehler
  const [kandidaten, setKandidaten] = useState([]);
  const sendet = useRef(false);
  const titel = useRef(null);
  const erfolg = useRef(null);
  const erstesSchrittRendern = useRef(true);

  const gewaehlt = fotoklassen.find((k) => k.key === klasse) || null;
  const gewaehlteZusatz = ergaenzungen.filter((e) => addons[e.key]);

  const dauer = useMemo(() => {
    if (!gewaehlt) return 0;
    return gewaehlt.stunden + gewaehlteZusatz.reduce((h, e) => h + e.stunden, 0);
  }, [gewaehlt, gewaehlteZusatz]);

  const summe = gewaehlt ? gewaehlt.foto + gewaehlteZusatz.reduce((s, e) => s + e.preis, 0) : 0;

  // Terminvorschläge erst im Browser berechnen: sie hängen vom heutigen
  // Datum ab und würden sonst vom vorgerenderten HTML abweichen.
  useEffect(() => {
    if (dauer === 0 || dauer > MAX_FENSTER) { setKandidaten([]); return; }
    setKandidaten(produktionstage(120).filter((d) => d.fenster[1] - d.fenster[0] >= dauer).slice(0, 6));
  }, [dauer]);
  const persoenlich = dauer > MAX_FENSTER || (dauer > 0 && kandidaten.length === 0);

  useEffect(() => {
    if (step === 3 && persoenlich && !slot) setFallback(true);
  }, [step, persoenlich, slot]);

  // Nach jedem Schrittwechsel den Fokus auf die Schrittüberschrift setzen,
  // damit Screenreader den neuen Inhalt ansagen.
  useEffect(() => {
    if (erstesSchrittRendern.current) { erstesSchrittRendern.current = false; return; }
    titel.current?.focus();
  }, [step]);

  useEffect(() => {
    if (status === 'erfolg') erfolg.current?.focus();
  }, [status]);

  const terminReset = () => { setSlot(null); setFallback(false); setOffenerTag(null); };

  const fehlerFeld = (feld) => {
    if (!PFLICHT[feld]) return null;
    if (feld === 'email') return emailGueltig(daten.email) ? null : PFLICHT.email;
    return daten[feld].trim() ? null : PFLICHT[feld];
  };
  const kontaktFehler = Object.keys(PFLICHT).filter((f) => fehlerFeld(f));

  function gueltig(s) {
    if (s === 1) return !!klasse;
    if (s === 3) return !!slot || fallback;
    if (s === 4) return kontaktFehler.length === 0;
    return true;
  }

  function geheZu(n) {
    setStep(n);
    setMaxStep((m) => Math.max(m, n));
  }

  function weiter() {
    if (!gueltig(step)) {
      setVersucht((v) => ({ ...v, [step]: true }));
      if (step === 4) {
        const erstes = kontaktFehler[0];
        document.getElementById(`wz-${erstes}`)?.focus();
      }
      return;
    }
    geheZu(step + 1);
  }

  function zusammenfassung() {
    return [
      `Objektklasse: ${gewaehlt ? gewaehlt.name : 'offen'}`,
      `Zusatzleistung: ${gewaehlteZusatz.length ? gewaehlteZusatz.map((e) => e.name).join(', ') : 'keine'}`,
      `Wunschtermin: ${slot ? slot.label : 'Individuelle Terminanfrage'}`,
      `Preisorientierung: ${preisVoll(summe)}`,
    ].join('\n');
  }

  async function senden(e) {
    e.preventDefault();
    if (step !== 5) return;
    if (sendet.current) return;
    if (!zustimmung.unternehmer || !zustimmung.agb) {
      setVersucht((v) => ({ ...v, 5: true }));
      document.getElementById(zustimmung.unternehmer ? 'wz-agb' : 'wz-unternehmer')?.focus();
      return;
    }
    sendet.current = true;
    setStatus('sendet');

    const ergebnis = await sendeFormular({
      'form-name': 'terminanfrage',
      'bot-field': e.target.elements['bot-field']?.value || '',
      quelle: 'bestandskunden-seite',
      objektklasse: gewaehlt ? gewaehlt.name : '',
      zusatzleistung: gewaehlteZusatz.map((z) => z.name).join(', ') || 'keine',
      wunschtermin: slot ? slot.label : 'Individuelle Terminanfrage',
      ...daten,
      zusammenfassung: zusammenfassung(),
      unternehmer: 'ja',
      agb_akzeptiert: 'ja',
      agb_version: AGB_VERSION,
    });

    sendet.current = false;
    if (ergebnis.ok) {
      track('bestandskunde_anfrage_gesendet', {
        objektklasse: gewaehlt ? gewaehlt.key : 'keine',
        ergaenzungen: gewaehlteZusatz.map((z) => z.key).join(',') || 'keine',
      });
      setStatus('erfolg');
      // Erst jetzt zurücksetzen
      setKlasse(''); setAddons({}); terminReset(); setDaten(LEER);
      setVersucht({}); setStep(1); setMaxStep(1); setZustimmung(KEINE_ZUSTIMMUNG);
    } else {
      setStatus('fehler');
    }
  }

  const setFeld = (feld) => (e) => { setDaten((d) => ({ ...d, [feld]: e.target.value })); };

  // Kopf ohne Reveal-Animation: die H1 ist im vorgerenderten HTML sofort
  // sichtbar (wie Hero und Seitenkopf).
  const huelle = (inhalt) => (
    <section className="v2-sec bg-ink qb-wizard mit-kopf qb-bestand" id="objekt-anfrage" aria-labelledby="seiten-titel">
      <div className="v2-wrap">
        <div className="v2-sec-head">
          <p className="v2-eyebrow on-dark">Für bestehende Kunden</p>
          <h1 id="seiten-titel" className="v2-h-display v2-h-lg">Neues Objekt anfragen.</h1>
          <p className="v2-lead on-dark">
            Objektklasse, Ergänzungen und Wunschtermin in einem Durchgang. Wir bestätigen
            Termin und Festpreis kurzfristig. Verbindlich wird die Anfrage mit unserer
            Bestätigung.
          </p>
        </div>
        {inhalt}
      </div>
    </section>
  );

  if (status === 'erfolg') {
    return huelle(
      <div className="qb-cfg-sent" role="status">
        <span className="ok" aria-hidden="true">✓</span>
        <h3 ref={erfolg} tabIndex={-1}>Anfrage gesendet</h3>
        <p>
          Vielen Dank. Wir prüfen Ihre Angaben und melden uns persönlich mit der Bestätigung
          von Termin, Leistungsumfang und Preis.
        </p>
        <p className="tipp">Tipp: Speichern Sie sich diese Seite für Ihr nächstes Objekt.</p>
        <button type="button" className="v2-btn ghost on-dark sm" onClick={() => setStatus('bereit')}>
          Weiteres Objekt anfragen
        </button>
      </div>,
    );
  }

  return huelle(
        <div className="qb-cfg-book-shell">
          <div className="qb-cfg-book-main">
            <ol className="qb-cfg-stepper" aria-label="Schritte der Anfrage">
              {SCHRITTE.map((label, i) => {
                const s = i + 1;
                const gesperrt = s > maxStep || status === 'sendet';
                return (
                  <li key={label}>
                    <button type="button" disabled={gesperrt}
                            className={`qb-cfg-stepchip ${s === step ? 'is-active' : ''} ${s < step ? 'is-done' : ''}`}
                            aria-current={s === step ? 'step' : undefined}
                            onClick={() => { if (!gesperrt && s !== step) geheZu(s); }}>
                      <span className="in">
                        <span className="s">Schritt {s}</span>
                        <span className="l">{label}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <form className="qb-cfg-book-panel" name="terminanfrage" onSubmit={senden} noValidate
                  aria-busy={status === 'sendet'}>
              <input type="hidden" name="form-name" value="terminanfrage" />
              <input type="hidden" name="quelle" value="bestandskunden-seite" />
              <input type="hidden" name="agb_version" value={AGB_VERSION} />
              <p className="qb-hp" aria-hidden="true">
                <label>Nicht ausfüllen <input type="text" name="bot-field" tabIndex={-1} autoComplete="off" /></label>
              </p>

              {step === 1 && (
                <fieldset className="qb-schritt">
                  <legend className="qb-cfg-book-h" ref={titel} tabIndex={-1}>Um welches Objekt geht es?</legend>
                  <p className="qb-cfg-book-desc">
                    Die Klasse bestimmt den Festpreis. Die Qualität der Aufnahmen und der Bearbeitung
                    ist in jeder Klasse dieselbe.
                  </p>
                  <div className="qb-cfg-book-group">
                    {fotoklassen.map((k) => (
                      <label key={k.key} className={`qb-cfg-choice line ${klasse === k.key ? 'is-on' : ''}`}>
                        <input type="radio" name="objektklasse-wahl" value={k.key} className="qb-sr"
                               checked={klasse === k.key}
                               onChange={() => { setKlasse(k.key); terminReset(); }} />
                        <span className="t">{k.name}</span>
                        <span className="pr"><PreisNetto n={k.foto} brutto /></span>
                        <span className="p">Richtwert: {k.richtwert}. {k.beschreibung}</span>
                      </label>
                    ))}
                  </div>
                  {versucht[1] && !klasse && (
                    <p className="qb-cfg-book-hint" role="alert">Bitte wählen Sie eine Objektklasse, um fortzufahren.</p>
                  )}
                </fieldset>
              )}

              {step === 2 && (
                <fieldset className="qb-schritt">
                  <legend className="qb-cfg-book-h" ref={titel} tabIndex={-1}>Möchten Sie etwas ergänzen?</legend>
                  <p className="qb-cfg-book-desc">
                    Optional und im selben Termin produziert.
                  </p>
                  {ergaenzungen.map((e) => (
                    <Haken key={e.key} id={`wz-${e.key}`} an={!!addons[e.key]} name={e.name}
                           preisText={<>+ <PreisNetto n={e.preis} brutto /></>} note={e.note}
                           umschalten={() => { setAddons((a) => ({ ...a, [e.key]: !a[e.key] })); terminReset(); }} />
                  ))}
                  <p className="qb-cfg-book-note">
                    Nichts davon ist Pflicht. Was für Ihr Objekt wirklich sinnvoll ist,
                    besprechen wir vor der Produktion.
                  </p>
                </fieldset>
              )}

              {step === 3 && (
                <fieldset className="qb-schritt">
                  <legend className="qb-cfg-book-h" ref={titel} tabIndex={-1}>Wann passt es Ihnen?</legend>
                  <p className="qb-cfg-book-desc">
                    Wir planen ausreichend Zeit für eine reibungslose Produktion ein. Ihr Terminwunsch
                    ist unverbindlich, den Termin bestätigen wir persönlich.
                  </p>
                  <p className="qb-cfg-book-note"><b>Voraussichtliche Produktionszeit:</b> ca. {dauer} Std.</p>
                  {persoenlich ? (
                    <div className="qb-cfg-warnbox">
                      <b>Persönliche Terminabstimmung</b>
                      <p>Für diesen Umfang stimmen wir den Termin persönlich mit Ihnen ab. Sie können die Anfrage fortsetzen.</p>
                    </div>
                  ) : (
                    <div className="qb-cfg-dayrows">
                      {kandidaten.map((d) => {
                        const offen = offenerTag === d.key;
                        return (
                          <div className="qb-cfg-dayrow" key={d.key}>
                            <button type="button" className={`qb-cfg-daybtn ${slot && slot.key === d.key ? 'is-on' : ''}`}
                                    aria-expanded={offen} aria-controls={`slots-${d.key}`}
                                    onClick={() => setOffenerTag(offen ? null : d.key)}>
                              <span className="in">
                                <span className="d">{datumLabel(d.date)}</span>
                                <span className="qb-cfg-daybadge">{d.fenster[0]}–{d.fenster[1]} Uhr</span>
                              </span>
                            </button>
                            {offen && (
                              <div className="qb-cfg-slots" id={`slots-${d.key}`} role="group" aria-label={`Zeitfenster am ${datumLabel(d.date)}`}>
                                {zeitfenster(d, dauer).map((z) => {
                                  const an = !!slot && slot.key === d.key && slot.timeLabel === z.label;
                                  return (
                                    <button key={z.start} type="button" aria-pressed={an}
                                            className={`qb-cfg-slot ${an ? 'is-on' : ''}`}
                                            onClick={() => { setSlot({ key: d.key, timeLabel: z.label, label: `${datumLabel(d.date)}, ${z.label}` }); setFallback(false); }}>
                                      {z.label}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                  <button type="button" aria-pressed={fallback}
                          className={`qb-cfg-choice wide ${fallback ? 'is-on' : ''}`}
                          onClick={() => { setFallback(true); setSlot(null); }}>
                    <span className="t">Individuelle Terminanfrage</span>
                    <span className="p">Kein passender Tag dabei? Wir stimmen den Termin persönlich mit Ihnen ab.</span>
                  </button>
                  {versucht[3] && !slot && !fallback && (
                    <p className="qb-cfg-book-hint" role="alert">Bitte wählen Sie einen Termin oder die individuelle Terminanfrage.</p>
                  )}
                  {slot && <p className="qb-cfg-book-note" aria-live="polite"><b>Ihr Terminwunsch:</b> {slot.label}</p>}
                </fieldset>
              )}

              {step === 4 && (
                <fieldset className="qb-schritt">
                  <legend className="qb-cfg-book-h" ref={titel} tabIndex={-1}>Ihre Kontaktdaten</legend>
                  <p className="qb-cfg-book-desc">
                    Damit wir Ihre Anfrage zuordnen und bestätigen können. Pflichtfelder sind mit * markiert.
                  </p>
                  <p className="qb-cfg-book-note qb-neu-hinweis">
                    Sie sind neu bei uns? Dann schreiben Sie uns lieber zuerst über
                    das <a href="/#kontakt">Anfrageformular</a>.
                  </p>
                  <div className="qb-cfg-book-grid">
                    <Feld id="vorname" label="Vorname *" wert={daten.vorname} onChange={setFeld('vorname')}
                          auto="given-name" pflicht fehler={versucht[4] && fehlerFeld('vorname')} />
                    <Feld id="nachname" label="Nachname *" wert={daten.nachname} onChange={setFeld('nachname')}
                          auto="family-name" pflicht fehler={versucht[4] && fehlerFeld('nachname')} />
                    <Feld id="email" label="E-Mail *" typ="email" wert={daten.email} onChange={setFeld('email')}
                          auto="email" inputMode="email" pflicht fehler={versucht[4] && fehlerFeld('email')} />
                    <Feld id="telefon" label="Telefon" typ="tel" wert={daten.telefon}
                          onChange={setFeld('telefon')} auto="tel" inputMode="tel" />
                    <Feld id="firma" label="Firma / Maklerbüro" breit wert={daten.firma}
                          onChange={setFeld('firma')} auto="organization" />
                    <Feld id="adresse" label="Objektadresse *" breit wert={daten.adresse}
                          onChange={setFeld('adresse')} auto="off" platzhalter="Straße, PLZ, Ort"
                          pflicht fehler={versucht[4] && fehlerFeld('adresse')} />
                    <Feld id="eigentuemer" label="Kontakt zum Eigentümer" breit wert={daten.eigentuemer}
                          onChange={setFeld('eigentuemer')} auto="off"
                          hinweis="Nur angeben, wenn wir den Termin direkt mit dem Eigentümer abstimmen sollen." />
                    <Feld id="nachricht" label="Nachricht" breit mehrzeilig wert={daten.nachricht}
                          onChange={setFeld('nachricht')} />
                  </div>
                </fieldset>
              )}

              {step === 5 && (
                <fieldset className="qb-schritt">
                  <legend className="qb-cfg-book-h" ref={titel} tabIndex={-1}>Angaben prüfen und senden</legend>
                  <p className="qb-cfg-book-desc">
                    Die Anfrage ist unverbindlich, verbindlich wird sie mit unserer Bestätigung.
                  </p>
                  <dl className="qb-cfg-recap">
                    <Zeile label="Objektklasse" wert={gewaehlt ? gewaehlt.name : 'offen'} />
                    <Zeile label="Ergänzungen" wert={gewaehlteZusatz.length ? gewaehlteZusatz.map((z) => z.name).join(', ') : '–'} />
                    <Zeile label="Wunschtermin" wert={slot ? slot.label : 'Individuelle Terminanfrage'} />
                    <Zeile label="Kontakt" wert={`${daten.vorname} ${daten.nachname} · ${daten.email}`} />
                    <Zeile label="Objektadresse" wert={daten.adresse} />
                    {daten.eigentuemer && <Zeile label="Eigentümerkontakt" wert={daten.eigentuemer} />}
                    <Zeile label="Festpreis" wert={preisVoll(summe)} />
                  </dl>
                  <div className="qb-zustimmung">
                    <label htmlFor="wz-unternehmer">
                      <input id="wz-unternehmer" type="checkbox" name="unternehmer" value="ja" required
                             checked={zustimmung.unternehmer}
                             aria-invalid={versucht[5] && !zustimmung.unternehmer ? 'true' : undefined}
                             onChange={(e) => { const an = e.target.checked; setZustimmung((z) => ({ ...z, unternehmer: an })); }} />
                      <span>
                        Ich buche als Unternehmer im Sinne von § 14 BGB (z. B. Maklerbüro,
                        Immobilienabteilung). Quadratblick bietet seine Leistungen ausschließlich
                        Unternehmen an.
                      </span>
                    </label>
                    <label htmlFor="wz-agb">
                      <input id="wz-agb" type="checkbox" name="agb_akzeptiert" value="ja" required
                             checked={zustimmung.agb}
                             aria-invalid={versucht[5] && !zustimmung.agb ? 'true' : undefined}
                             onChange={(e) => { const an = e.target.checked; setZustimmung((z) => ({ ...z, agb: an })); }} />
                      <span>
                        Ich habe die <a href="/agb/" target="_blank" rel="noopener">AGB</a> gelesen
                        und akzeptiere sie.
                      </span>
                    </label>
                    {versucht[5] && (!zustimmung.unternehmer || !zustimmung.agb) && (
                      <p className="qb-cfg-book-hint" role="alert">
                        Bitte bestätigen Sie beide Punkte, um die Anfrage zu senden.
                      </p>
                    )}
                  </div>
                  <p className="qb-cfg-book-note">
                    Informationen zur Verarbeitung Ihrer Angaben finden Sie in der{' '}
                    <a href="/datenschutz.html">Datenschutzerklärung</a>.
                  </p>
                </fieldset>
              )}

              <div className="qb-cfg-status" aria-live="polite" role="status">
                {status === 'sendet' && <p>Ihre Anfrage wird gesendet …</p>}
                {status === 'fehler' && (
                  <p className="fehler">
                    Die Anfrage konnte nicht gesendet werden. Ihre Angaben sind erhalten – bitte
                    versuchen Sie es erneut oder melden Sie sich direkt unter{' '}
                    <a href={kontakt.telefonHref}>{kontakt.telefon}</a> bzw.{' '}
                    <a href={`mailto:${kontakt.email}`}>{kontakt.email}</a>.
                  </p>
                )}
              </div>

              <div className="qb-cfg-book-nav">
                {step > 1 ? (
                  <button type="button" className="v2-btn ghost on-dark sm" disabled={status === 'sendet'}
                          onClick={() => geheZu(step - 1)}>
                    Zurück
                  </button>
                ) : <span />}
                {/* Eigene keys: sonst macht React aus dem geklickten "Weiter"-Button
                    beim Wechsel auf Schritt 5 den Absenden-Button, und der laufende
                    Klick schickt die Anfrage ungeprüft ab. */}
                {step < 5 ? (
                  <button key="weiter" type="button" className="v2-btn" onClick={weiter}>
                    {WEITER[step]} <Arrow size={16} />
                  </button>
                ) : (
                  <button key="senden" type="submit" className="v2-btn" disabled={status === 'sendet'}>
                    {status === 'sendet' ? 'Wird gesendet …' : status === 'fehler' ? 'Erneut senden' : 'Anfrage senden'}
                    {status !== 'sendet' && <Arrow size={16} />}
                  </button>
                )}
              </div>
            </form>
          </div>

          <aside className="qb-cfg-book-summary" aria-label="Ihre Auswahl">
            <h3>Ihre Auswahl</h3>
            {!gewaehlt ? (
              <p className="leer">Noch nichts gewählt. Ihre Auswahl erscheint hier, sobald Sie eine Objektklasse wählen.</p>
            ) : (
              <>
                <div className="row"><span>Fotografie · {gewaehlt.name}</span><b>{preis(gewaehlt.foto)}</b></div>
                {gewaehlteZusatz.map((z) => (
                  <div className="row" key={z.key}><span>{z.name}</span><b>{preis(z.preis)}</b></div>
                ))}
              </>
            )}
            {gewaehlt && (
              <>
                <div className="row summe"><span>Summe netto</span><b>{preis(summe)}</b></div>
                <div className="row"><span>zzgl. 19 % USt.</span><b>{preis(Math.round((brutto(summe) - summe) * 100) / 100)}</b></div>
              </>
            )}
            <div className="gesamt">
              <span>Festpreis inkl. USt.</span>
              <b>{gewaehlt ? preis(brutto(summe)) : '–'}</b>
            </div>
            {dauer > 0 && (
              <div className="hinweis">
                {slot ? <><b>Wunschtermin</b><br />{slot.label}</>
                  : fallback ? <><b>Individuelle Terminanfrage</b><br />Termin wird persönlich abgestimmt.</>
                    : <><b>Voraussichtliche Produktionszeit:</b> ca. {dauer} Std. · Termin noch offen</>}
              </div>
            )}
            <p className="fuss">
              Alle Einzelpreise netto. Der Preis steht mit unserer Bestätigung fest.
              Fragen vorab? <a href={kontakt.telefonHref}>{kontakt.telefon}</a>
            </p>
          </aside>
        </div>,
  );
}

/* ---------- Bausteine ---------- */

/**
 * Infobutton wie auf der bisherigen Seite: ein Fragezeichen neben dem Namen,
 * das die Erklärung einblendet. Öffnet bei Hover, Fokus und Klick, schließt
 * bei Klick daneben, mit Escape oder wenn der Zeiger die Fläche verlässt.
 */
function InfoButton({ note, label }) {
  const [offen, setOffen] = useState(false);
  const huelle = useRef(null);
  const id = `info-${label.replace(/\W+/g, '-').toLowerCase()}`;

  useEffect(() => {
    if (!offen) return undefined;
    const daneben = (e) => { if (huelle.current && !huelle.current.contains(e.target)) setOffen(false); };
    const taste = (e) => { if (e.key === 'Escape') setOffen(false); };
    document.addEventListener('pointerdown', daneben, true);
    document.addEventListener('keydown', taste);
    return () => {
      document.removeEventListener('pointerdown', daneben, true);
      document.removeEventListener('keydown', taste);
    };
  }, [offen]);

  return (
    <span className="qb-cfg-info" ref={huelle}
          onMouseEnter={() => setOffen(true)} onMouseLeave={() => setOffen(false)}>
      <button type="button" className="qb-cfg-info-btn"
              aria-expanded={offen} aria-controls={id}
              aria-label={`Erklärung zu ${label}`}
              onFocus={() => setOffen(true)} onBlur={() => setOffen(false)}
              onClick={(e) => { e.stopPropagation(); setOffen(true); }}>?</button>
      <span id={id} className="qb-cfg-info-bubble" role="tooltip" hidden={!offen}>{note}</span>
    </span>
  );
}

function Haken({ id, an, name, preisText, note, umschalten }) {
  return (
    <div className={`qb-cfg-checkbox ${an ? 'is-on' : ''}`}>
      <label className="hit" htmlFor={id}>
        <input id={id} type="checkbox" className="qb-sr" checked={an} onChange={umschalten} />
        <span className="bx" aria-hidden="true">{an ? '✓' : ''}</span>
        <span className="t">{name}</span>
        <span className="pr">{preisText}</span>
      </label>
      <InfoButton note={note} label={name} />
    </div>
  );
}

function Feld({ id, label, wert, onChange, typ = 'text', breit = false, platzhalter = '',
  auto, inputMode, pflicht = false, fehler = null, hinweis = null, mehrzeilig = false }) {
  const fid = `wz-${id}`;
  const beschrieben = [hinweis ? `${fid}-hinweis` : null, fehler ? `${fid}-fehler` : null].filter(Boolean).join(' ') || undefined;
  const props = {
    id: fid, name: id, value: wert, onChange, placeholder: platzhalter || undefined,
    autoComplete: auto, required: pflicht || undefined,
    'aria-invalid': fehler ? 'true' : undefined, 'aria-describedby': beschrieben,
  };
  return (
    <div className={`qb-cfg-book-field ${breit ? 'breit' : ''} ${fehler ? 'is-fehler' : ''}`}>
      <label htmlFor={fid}>{label}</label>
      {mehrzeilig ? <textarea rows={3} {...props} /> : <input type={typ} inputMode={inputMode} {...props} />}
      {hinweis && <small id={`${fid}-hinweis`}>{hinweis}</small>}
      {fehler && <small className="fehler" id={`${fid}-fehler`}>{fehler}</small>}
    </div>
  );
}

function Zeile({ label, wert }) {
  return <div className="row"><dt>{label}</dt><dd>{wert}</dd></div>;
}
