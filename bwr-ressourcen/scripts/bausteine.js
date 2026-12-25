#!/usr/bin/env node
/* bausteine.js – BwR-Belege und -Darstellungen aus kurzen Daten (Einzelheiten: references/bausteine.md)
 *
 * Im Arbeitsblatt (Skill html-arbeitsblatt): ```beleg rechnung … ```, ```buchung … ```, ```tkonto … ```,
 *   ```bilanz … ```, ```schema einkauf … ```, ```logo ak-bikes ```
 * Einzeln (für Typora/Word):  node bausteine.js datei.txt [-o ziel]   → ziel.html und ziel.png
 *   datei.txt enthält genau einen ```-Block; Datei „-“ = Standardeingabe. Optionen: --loesung (Lücken ausgefüllt), --breite 680
 * Liste aller Unternehmen:    node bausteine.js --unternehmen
 *
 * Zahlen deutsch (1.234,50). Summen, Umsatzsteuer und Salden werden gerechnet und geprüft.
 */
'use strict';
const fs = require('fs'), path = require('path');
const ASSETS = path.join(__dirname, '..', 'assets');
const U = JSON.parse(fs.readFileSync(path.join(ASSETS, 'unternehmen.json'), 'utf8'));
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

/* ---------- Zahlen: Beträge in ganzen Cent ---------- */
function zahl(s) {
  const t = String(s).replace(/[€%\s]/g, '').replace(/−|–/g, '-');
  if (!/^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?$/.test(t)) throw new Error(`„${s}“ ist keine Zahl in deutscher Schreibweise (z. B. 1.234,50)`);
  return +t.replace(/\./g, '').replace(',', '.');
}
/** kaufmännisch auf ganze Cent (DIN 1333); 1e-6 gleicht die Binärdarstellung aus (1,005 → 1,01) */
const runde = x => Math.sign(x) * Math.floor(Math.abs(x) + 0.5 + 1e-6);
const cent = s => runde(zahl(s) * 100);
const eur = c => { const a = Math.abs(c); return (c < 0 ? '–' : '') + String(Math.floor(a / 100)).replace(/\B(?=(\d{3})+$)/g, '.') + ',' + String(a % 100).padStart(2, '0'); };
const e = c => eur(c) + ' €';
const pz = p => String(+(+p).toFixed(4)).replace('.', ',') + ' %';
const a = (t, w) => `<span class="a"${w ? ` style="min-width:${w}"` : ''}>${t}</span>`;

/* ---------- Eingabe: „schlüssel: wert“ je Zeile, Felder mit | getrennt ---------- */
function lesen(text, mehrfach, erlaubt) {
  const d = {};
  mehrfach.forEach(k => { d[k] = []; });
  text.split('\n').forEach(z => {
    if (!z.trim()) return;
    const m = /^\s*([a-zäöüß-]+)\s*:\s*(.*)$/i.exec(z);
    if (!m) throw new Error(`Zeile „${z.trim()}“: erwartet „schlüssel: wert“`);
    const k = m[1].toLowerCase();
    if (!mehrfach.includes(k) && !erlaubt.includes(k)) throw new Error(`unbekannter Schlüssel „${k}“ (möglich: ${[...mehrfach, ...erlaubt].join(', ')})`);
    if (mehrfach.includes(k)) d[k].push(felder(m[2])); else d[k] = m[2].trim();
  });
  return d;
}
const felder = s => s.split('|').map(x => x.trim());
function brauche(d, ...ks) { ks.forEach(k => { if (d[k] === undefined || (Array.isArray(d[k]) && !d[k].length)) throw new Error(`„${k}:“ fehlt`); }); }
/** Werte, die als Lücke erscheinen bzw. wegfallen: „luecke: netto, ust“ / „ohne: gesamt“ */
function menge(s, erlaubt, name) {
  const l = (s || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  l.forEach(x => { if (!erlaubt.includes(x)) throw new Error(`„${name}: ${x}“ geht nicht (möglich: ${erlaubt.join(', ')})`); });
  return l;
}

/* ---------- Unternehmen ---------- */
function logo(name, initialen) {
  const f = path.join(ASSETS, 'logos', name + '.svg');
  if (name && name !== '-' && /^[a-z-]+$/.test(name) && fs.existsSync(f)) return fs.readFileSync(f, 'utf8').trim().replace(/ width="120" height="80"/, ' class="leg blogo"');
  return `<span class="blogo kuerzel">${esc(initialen)}</span>`;
}
const initialen = f => f.replace(/\b(GmbH|AG|KG|OHG|e\. ?K\.|e\. ?Kfr\.|e\. ?Kfm\.)/g, '').split(/[\s&-]+/).filter(x => /^[A-ZÄÖÜ]/.test(x)).slice(0, 3).map(x => x[0]).join('');
/** Kürzel („ak-bikes“) oder frei: „Firma | Straße | PLZ Ort | logo=lkw-sattelzug“ */
function firma(s) {
  if (!s) throw new Error('Unternehmen fehlt');
  const t = felder(s);
  if (t.length === 1 && U[t[0].toLowerCase()]) return U[t[0].toLowerCase()];
  if (t.length === 1 && /^[a-z0-9-]+$/.test(t[0])) throw new Error(`Unternehmen „${t[0]}“ gibt es nicht. Kürzel: ${Object.keys(U).join(', ')}`);
  const lg = t.find(x => /^logo\s*=/.test(x)), r = t.filter(x => x !== lg), l = lg && lg.split('=')[1].trim();
  if (l && !fs.existsSync(path.join(ASSETS, 'logos', l + '.svg'))) throw new Error(`Logo „${l}“ gibt es nicht`);
  return {firma: r[0], strasse: r.length > 2 ? r[1] : '', ort: r.length > 2 ? r[2] : r[1] || '', logo: l || '-'};
}
const voll = u => esc(u.zusatz || u.firma);
const ortsname = u => (u.ort || '').replace(/^\d{5}\s+/, '');
function kopf(u, rechts) {
  return `<div class="bk">${logo(u.logo, initialen(u.firma))}<div class="bf"><b>${esc(u.firma)}</b>${u.zusatz ? `<small>${esc(u.zusatz)}</small>` : ''}<small>${[u.strasse, u.ort].filter(Boolean).map(esc).join(' · ')}</small></div><div class="br">${rechts || ''}</div></div>`;
}
function fuss(u) {
  const t = [u.iban && `${esc(u.bank)} · IBAN ${u.iban}`, u.ustid && `USt-IdNr. ${u.ustid}`, u.web && `www.${u.web}`].filter(Boolean);
  return t.length ? `<div class="bfu">${t.join(' · ')}</div>` : '';
}
const anschrift = u => `<div class="ban">${voll(u)}${u.strasse ? '<br>' + esc(u.strasse) : ''}<br>${esc(u.ort)}</div>`;
const beleg = (art, h) => `<div class="beleg beleg-${art}">${h}</div>`;
const zl = (l, r, k) => `<tr${k ? ` class="${k}"` : ''}><td colspan="4">${l}</td><td class="r">${r}</td></tr>`;

/* ---------- Belege ---------- */
const WERTE = ['einzelpreis', 'gesamt', 'rabatt', 'netto', 'ust', 'brutto'];
function rechnung(text, art) {
  const d = lesen(text, ['pos', 'zusatz', 'info'], ['von', 'an', 'nr', 'datum', 'lieferdatum', 'rabatt', 'ust', 'skonto', 'ziel', 'zahlung', 'luecke', 'ohne', 'zu', 'grund', 'titel', 'strecke', 'gewicht', 'fracht', 'text']);
  if (art === 'fracht') { brauche(d, 'strecke', 'fracht'); d.pos.unshift(['1', `Transport ${d.strecke}${d.gewicht ? ', ' + d.gewicht : ''}`, d.fracht]); }
  brauche(d, 'von', 'an', 'pos');
  const von = firma(d.von), an = firma(d.an), lu = menge(d.luecke, WERTE, 'luecke'), oh = menge(d.ohne, WERTE, 'ohne');
  const z = (k, t) => oh.includes(k) ? '' : lu.includes(k) ? a(t) : t;
  let summe = 0;
  const pos = d.pos.map((p, i) => {
    if (p.length !== 3) throw new Error(`pos: „${p.join(' | ')}“ – erwartet „Menge Einheit | Artikel | Einzelpreis“`);
    const m = /^([\d.,]+)\s*(.*)$/.exec(p[0]);
    if (!m) throw new Error(`pos: Menge „${p[0]}“ fehlt`);
    const g = runde(zahl(m[1]) * cent(p[2]));
    summe += g;
    return `<tr><td>${i + 1}</td><td>${esc(p[1])}</td><td>${esc(m[1])}${m[2] ? ' ' + esc(m[2]) : art === 'fracht' && !i ? '' : ' Stück'}</td><td class="r">${z('einzelpreis', e(cent(p[2])))}</td><td class="r">${z('gesamt', e(g))}</td></tr>`;
  });
  let out = '', netto = summe;
  const mehr = d.rabatt || d.zusatz.length;
  if (mehr && !oh.includes('gesamt')) out += zl('Warenwert', z('gesamt', e(summe)), 'sum');
  if (d.rabatt) { const r = runde(summe * zahl(d.rabatt) / 100); netto -= r; out += zl(`– ${pz(zahl(d.rabatt))} Rabatt`, z('rabatt', e(r))); }
  d.zusatz.forEach(x => { if (x.length !== 2) throw new Error('zusatz: erwartet „Text | Betrag“'); netto += cent(x[1]); out += zl('+ ' + esc(x[0]), e(cent(x[1]))); });
  const satz = d.ust === undefined ? 19 : zahl(d.ust), ust = runde(netto * satz / 100);
  const gut = art === 'gutschrift';
  if (satz) {
    if (!oh.includes('netto')) out += zl('Nettobetrag', z('netto', e(netto)), 'sum');
    if (!oh.includes('ust')) out += zl(`+ ${pz(satz)} Umsatzsteuer`, z('ust', e(ust)));
  }
  if (!oh.includes('brutto')) out += zl(gut ? 'Gutschriftsbetrag' : 'Rechnungsbetrag', z('brutto', e(netto + ust)), 'end');
  let zahlung = d.zahlung ? esc(d.zahlung) : '';
  if (!zahlung && d.skonto) {
    const [p, t] = felder(d.skonto);
    if (!t) throw new Error('skonto: erwartet „2 | 10“ (Prozent | Tage)');
    zahlung = `Zahlbar innerhalb von ${esc(t)} Tagen ab Rechnungsdatum mit ${pz(zahl(p))} Skonto oder innerhalb von ${esc(d.ziel || '30')} Tagen ohne Abzug.`;
  } else if (!zahlung && d.ziel) zahlung = `Zahlbar innerhalb von ${esc(d.ziel)} Tagen ab Rechnungsdatum ohne Abzug.`;
  const titel = d.titel || (gut ? 'Gutschrift' : art === 'fracht' ? 'Frachtrechnung' : 'Rechnung');
  const dat = d.datum ? (d.lieferdatum ? `Datum: ${esc(d.datum)}<br>Lieferdatum: ${esc(d.lieferdatum)}` : gut ? `Datum: ${esc(d.datum)}` : `Rechnungs- und Lieferdatum: ${esc(d.datum)}`) : '';
  return beleg(art, kopf(von) + `<div class="bab">${anschrift(an)}<div class="br">${dat}</div></div><div class="bt">${esc(titel)}${d.nr ? ' Nr. ' + esc(d.nr) : ''}</div>` +
    (d.zu || d.grund ? `<p>${[d.zu && 'zu ' + esc(d.zu), d.grund && 'Grund: ' + esc(d.grund)].filter(Boolean).join(' · ')}</p>` : '') + (d.text ? `<p>${esc(d.text)}</p>` : '') +
    `<table><tr><th>Pos.</th><th>${art === 'fracht' ? 'Leistung' : 'Artikel'}</th><th>Menge</th><th class="r">Einzelpreis</th><th class="r">Gesamt</th></tr>${pos.join('')}${out}</table>` +
    d.info.map(x => `<p>${esc(x.join(' | '))}</p>`).join('') + (zahlung ? `<p><b>Zahlungsbedingungen:</b> ${zahlung}</p>` : '') + fuss(von));
}

const vz = c => eur(Math.abs(c)) + (c < 0 ? ' –' : ' +');
function kontoauszug(text) {
  const d = lesen(text, ['buchung'], ['bank', 'inhaber', 'nr', 'alt', 'datum', 'luecke', 'ohne']);
  brauche(d, 'inhaber', 'alt', 'buchung');
  const b = firma(d.bank || 'donaubank'), i = firma(d.inhaber), lu = menge(d.luecke, ['neu'], 'luecke'), oh = menge(d.ohne, ['alt', 'neu'], 'ohne');
  let s = cent(d.alt);
  const z = d.buchung.map((x, k) => {
    if (x.length < 3) throw new Error(`buchung: „${x.join(' | ')}“ – erwartet „Tag | Text | Zusatz | –Betrag“`);
    const c = cent(x[x.length - 1]);
    s += c;
    return `<tr><td>${k + 1}</td><td>${esc(x[0])}</td><td>${esc(x[1])}${x.length > 3 ? `<small>${esc(x.slice(2, -1).join(' | '))}</small>` : ''}</td><td class="r">${vz(c)}</td></tr>`;
  });
  return beleg('kontoauszug', kopf(b, `<b>Kontoauszug${d.nr ? ' Nr. ' + esc(d.nr) : ''}</b>${d.datum ? '<br>' + esc(d.datum) : ''}<small>Kontoinhaber: ${voll(i)}${ortsname(i) ? ', ' + esc(ortsname(i)) : ''}</small>${i.iban ? `<small>IBAN ${i.iban}</small>` : ''}`) +
    `<table><tr><th>Nr.</th><th>Buchungstag</th><th>Erläuterung</th><th class="r">Betrag in €</th></tr>${z.join('')}</table>` +
    `<div class="bst"><span>${oh.includes('alt') ? '' : `Alter Kontostand: ${vz(cent(d.alt))}`}</span><span>${oh.includes('neu') ? '' : `Neuer Kontostand: ${lu.includes('neu') ? a(vz(s)) : vz(s)}`}</span></div>`);
}

function gehaltsliste(text) {
  const SP = ['brutto', 'lst', 'kist', 'sv', 'netto', 'agsv'], T = {brutto: 'Bruttolohn', lst: 'Lohnsteuer', kist: 'Kirchensteuer', sv: 'SV-Anteil Arbeitnehmer', netto: 'Auszahlung', agsv: 'SV-Anteil Arbeitgeber'};
  const d = lesen(text, ['person'], ['firma', 'monat', 'luecke', 'ohne', 'summe']);
  brauche(d, 'firma', 'monat', 'person');
  const u = firma(d.firma), lu = menge(d.luecke, [...SP, 'summe'], 'luecke'), oh = menge(d.ohne, [...SP, 'summe'], 'ohne');
  const sp = SP.filter(k => !oh.includes(k)), su = Object.fromEntries(SP.map(k => [k, 0]));
  const z = d.person.map(p => {
    if (p.length !== 6) throw new Error(`person: „${p.join(' | ')}“ – erwartet „Name | Brutto | Lohnsteuer | Kirchensteuer | SV Arbeitnehmer | SV Arbeitgeber“`);
    const [br, l, k, s, ag] = p.slice(1).map(cent), w = {brutto: br, lst: l, kist: k, sv: s, netto: br - l - k - s, agsv: ag};
    if (w.netto < 0) throw new Error(`${p[0]}: Abzüge sind höher als der Bruttolohn`);
    SP.forEach(x => { su[x] += w[x]; });
    return `<tr><td>${esc(p[0])}</td>${sp.map(x => `<td class="r">${lu.includes(x) ? a(eur(w[x])) : eur(w[x])}</td>`).join('')}</tr>`;
  });
  return beleg('gehaltsliste', kopf(u, `<b>Lohn- und Gehaltsliste</b><br>${esc(d.monat)}`) +
    `<table class="gitter"><tr><th>Name</th>${sp.map(x => `<th class="r">${T[x]}</th>`).join('')}</tr>${z.join('')}` +
    (oh.includes('summe') ? '' : `<tr class="end"><td>Summe</td>${sp.map(x => `<td class="r">${lu.includes('summe') || lu.includes(x) ? a(eur(su[x])) : eur(su[x])}</td>`).join('')}</tr>`) + '</table><p><small>Alle Beträge in €</small></p>');
}

function gebuehren(text) {
  const d = lesen(text, ['pos', 'info'], ['von', 'an', 'nr', 'datum', 'titel', 'faellig', 'text', 'luecke', 'ohne']);
  brauche(d, 'an', 'pos');
  const v = firma(d.von || 'musterau'), n = firma(d.an), lu = menge(d.luecke, ['summe'], 'luecke'), oh = menge(d.ohne, ['summe'], 'ohne');
  let s = 0;
  const z = d.pos.map(p => { if (p.length !== 2) throw new Error('pos: erwartet „Text | Betrag“'); s += cent(p[1]); return `<tr><td>${esc(p[0])}</td><td class="r">${e(cent(p[1]))}</td></tr>`; });
  return beleg('gebuehren', kopf(v) + `<div class="bab">${anschrift(n)}<div class="br">${d.datum ? 'Datum: ' + esc(d.datum) : ''}${d.nr ? `<br>Aktenzeichen: ${esc(d.nr)}` : ''}</div></div><div class="bt">${esc(d.titel || 'Gebührenbescheid')}</div>${d.text ? `<p>${esc(d.text)}</p>` : ''}` +
    `<table><tr><th>Bezeichnung</th><th class="r">Betrag</th></tr>${z.join('')}${oh.includes('summe') ? '' : `<tr class="end"><td>Zu zahlender Betrag</td><td class="r">${lu.includes('summe') ? a(e(s)) : e(s)}</td></tr>`}</table>` +
    d.info.map(x => `<p>${esc(x.join(' | '))}</p>`).join('') + (d.faellig ? `<p>Der Betrag ist bis zum <b>${esc(d.faellig)}</b> zu überweisen.</p>` : ''));
}

function darlehen(text) {
  const W = ['disagio', 'auszahlung'];
  const d = lesen(text, ['zeile', 'info'], ['bank', 'an', 'datum', 'summe', 'zins', 'disagio', 'laufzeit', 'art', 'tilgung', 'luecke', 'ohne', 'titel']);
  brauche(d, 'an', 'summe', 'zins');
  const b = firma(d.bank || 'donaubank'), n = firma(d.an), lu = menge(d.luecke, W, 'luecke'), oh = menge(d.ohne, W, 'ohne'), s = cent(d.summe), dis = d.disagio ? runde(s * zahl(d.disagio) / 100) : 0;
  const z = [['Darlehenssumme', e(s)], ['Zinssatz (nominal)', pz(zahl(d.zins)) + ' pro Jahr']];
  if (dis) { if (!oh.includes('disagio')) z.push([`Disagio (${pz(zahl(d.disagio))})`, lu.includes('disagio') ? a(e(dis)) : e(dis)]); else z.push(['Disagio', pz(zahl(d.disagio))]); }
  if (dis && !oh.includes('auszahlung')) z.push(['Auszahlungsbetrag', lu.includes('auszahlung') ? a(e(s - dis)) : e(s - dis)]);
  if (d.art) z.push(['Darlehensart', esc(d.art)]);
  if (d.laufzeit) z.push(['Laufzeit', esc(d.laufzeit)]);
  if (d.tilgung) z.push(['Tilgung', esc(d.tilgung)]);
  d.zeile.forEach(x => z.push([esc(x[0]), esc(x.slice(1).join(' | '))]));
  return beleg('darlehen', kopf(b) + `<div class="bab">${anschrift(n)}<div class="br">${d.datum ? 'Datum: ' + esc(d.datum) : ''}</div></div><div class="bt">${esc(d.titel || 'Darlehensangebot')}</div><table>${z.map(([l, r]) => `<tr><td>${l}</td><td class="r">${r}</td></tr>`).join('')}</table>` + d.info.map(x => `<p>${esc(x.join(' | '))}</p>`).join(''));
}

const BELEGE = {rechnung: t => rechnung(t, 'rechnung'), fracht: t => rechnung(t, 'fracht'), gutschrift: t => rechnung(t, 'gutschrift'), kontoauszug, gehaltsliste, gebuehren, darlehen};

/* ---------- Buchungssatz, T-Konto, Bilanz, Schemata ---------- */
/** Betrag mit „?“ davor = Lücke */
function betrag(s, alleLuecken) {
  const l = /^\?/.test(s);
  return {c: cent(s.replace(/^\?\s*/, '')), l: l || alleLuecken};
}
function buchung(args, text) {
  const lu = /\bluecke\b/.test(args);
  const saetze = text.split(/^\s*---\s*$/m);
  return '<div class="buchungen">' + saetze.map(t => {
    const s = [], h = [];
    let seite = s, nr = '', punkte = '';
    t.split('\n').map(x => x.trim()).filter(Boolean).forEach(z => {
      let m;
      if ((m = /^nr\s*:\s*(.*)$/i.exec(z))) { nr = m[1]; return; }
      if ((m = /^punkte\s*:\s*(.*)$/i.exec(z))) { punkte = m[1]; return; }
      if (/^an\s/.test(z)) { if (seite === h) throw new Error('„an“ steht nur einmal, vor dem ersten Haben-Konto'); seite = h; z = z.slice(3).trim(); }
      const f = felder(z);
      if (f.length !== 2) throw new Error(`„${z}“ – erwartet „6000 AWR | 1.000,00“`);
      const kl = /^\?/.test(f[0]), b = betrag(f[1], lu);
      seite.push({k: f[0].replace(/^\?\s*/, ''), kl: kl || lu, ...b});
    });
    if (!s.length || !h.length) throw new Error('Buchungssatz braucht Soll-Konten und eine Zeile mit „an“');
    const S = s.reduce((x, y) => x + y.c, 0), H = h.reduce((x, y) => x + y.c, 0);
    if (S !== H) throw new Error(`Soll ${e(S)} ≠ Haben ${e(H)}`);
    const K = x => `<td class="${x.kl ? 'lin' : ''}">${x.kl ? a(esc(x.k), '24mm') : esc(x.k)}</td><td class="r ${x.l ? 'lin' : ''}">${x.l ? a(e(x.c), '24mm') : e(x.c)}</td>`, leer = '<td></td><td></td>';
    const n = s.length - 1 + h.length;
    let r = '';
    for (let i = 0; i < n; i++)
      r += `<tr>${nr ? `<td class="bnr">${i ? '' : esc(nr)}</td>` : ''}${i < s.length ? K(s[i]) : leer}<td class="an">${i === s.length - 1 ? 'an' : ''}</td>${i >= s.length - 1 ? K(h[i - s.length + 1]) : leer}${punkte ? `<td>${i === n - 1 ? `(${esc(punkte)})` : ''}</td>` : ''}</tr>`;
    return `<table class="bs">${r}</table>`;
  }).join('') + '</div>';
}

function tkonto(args, text) {
  const lu = /\bluecke\b/.test(args);
  return '<div class="tkonten">' + text.split(/^\s*---\s*$/m).map(t => {
    const d = lesen(t, ['soll', 'haben'], ['titel', 'zeilen', 'saldo', 'summe']);
    brauche(d, 'titel');
    const E = x => { if (x.length !== 2) throw new Error(`„${x.join(' | ')}“ – erwartet „Text | Betrag“`); return {t: esc(x[0].replace(/^\?\s*/, '')), tl: lu || /^\?/.test(x[0]), ...betrag(x[1], lu)}; };
    const s = d.soll.map(E), h = d.haben.map(E), sum = l => l.reduce((x, y) => x + y.c, 0);
    let ende = '';
    if (d.saldo) {
      const D = sum(s) - sum(h), q = lu || /^\?/.test(d.saldo);
      if (D) (D > 0 ? h : s).push({t: esc(d.saldo.replace(/^\?\s*/, '')), c: Math.abs(D), tl: q, l: q});
    }
    if (d.summe && !/^(\?|ja)$/.test(d.summe)) throw new Error('„summe:“ erwartet „?“ (Summenstrich mit leeren Feldern) oder „ja“ (mit Beträgen)');
    if (d.saldo || d.summe) {
      const w = l => lu || d.summe === '?' ? a(e(sum(l))) : e(sum(l));
      ende = `<tr class="ts"><td></td><td class="r">${w(s)}</td><td class="m"></td><td class="r">${w(h)}</td></tr>`;
    }
    const n = Math.max(s.length, h.length, +(d.zeilen || 0), 1);
    const Z = (x, m) => x ? `<td${m}>${x.tl ? a(x.t) : x.t}</td><td class="r">${x.l ? a(e(x.c)) : e(x.c)}</td>` : `<td${m}></td><td></td>`;
    let r = '';
    for (let i = 0; i < n; i++) r += `<tr>${Z(s[i], '')}${Z(h[i], ' class="m"')}</tr>`;
    return `<table class="tk"><tr class="tt"><td>Soll</td><th colspan="2">${esc(d.titel)}</th><td class="r">Haben</td></tr>${r}${ende}</table>`;
  }).join('') + '</div>';
}

function bilanz(args, text) {
  const lu = /\bluecke\b/.test(args), d = lesen(text, ['aktiva', 'passiva'], ['titel', 'summe']);
  brauche(d, 'aktiva', 'passiva');
  const E = x => x.length === 1 ? {k: esc(x[0]), c: 0} : {t: esc(x[0].replace(/^\?\s*/, '')), tl: /^\?/.test(x[0]), ...betrag(x[1], lu)};
  const A = d.aktiva.map(E), P = d.passiva.map(E), s = l => l.reduce((x, y) => x + y.c, 0);
  if (s(A) !== s(P)) throw new Error(`Aktiva ${e(s(A))} ≠ Passiva ${e(s(P))}`);
  const Z = x => !x ? '<td></td><td></td>' : x.k ? `<td><b>${x.k}</b></td><td></td>` : `<td>${x.tl ? a(x.t) : x.t}</td><td>${x.l ? a(eur(x.c)) : eur(x.c)}</td>`;
  const sl = d.summe === '?' || lu, S = sl ? a(eur(s(A))) : eur(s(A));
  let r = '';
  for (let i = 0; i < Math.max(A.length, P.length); i++) r += `<tr>${Z(A[i])}${Z(P[i])}</tr>`;
  return `<div class="bilz"><div class="bilt"><span>Aktiva</span><b>${esc(d.titel || 'Bilanz')} (in €)</b><span>Passiva</span></div><table class="bil">${r}<tr class="sum"><td></td><td>${S}</td><td></td><td>${S}</td></tr></table></div>`;
}

function schema(args, text) {
  const art = args.split(/\s+/)[0], lu = /\bluecke\b/.test(args);
  const SCHL = {einkauf: ['lep', 'rabatt', 'skonto', 'bezug'], verkauf: ['sk', 'gewinn', 'skonto', 'rabatt'], skonto: ['betrag', 'skonto', 'ust']};
  if (!SCHL[art]) throw new Error('schema einkauf | verkauf | skonto');
  const d = lesen(text, [], [...SCHL[art], 'vorgabe', 'titel', 'stufen', 'prozent']);
  brauche(d, SCHL[art][0]);
  const p = k => d[k] === undefined ? 0 : zahl(d[k]), z = [];          // [vorzeichen, text, cent, prozent]
  if (art === 'einkauf') {
    const l = cent(d.lep), r = runde(l * p('rabatt') / 100), ze = l - r, s = runde(ze * p('skonto') / 100), b = d.bezug ? cent(d.bezug) : 0;
    z.push(['', 'Listeneinkaufspreis', l, d.rabatt && '100 %']);
    if (d.rabatt) z.push(['–', 'Liefererrabatt', r, pz(p('rabatt'))], ['=', 'Zieleinkaufspreis', ze, pz(100 - p('rabatt')) + (d.skonto ? ' | 100 %' : '')]);
    if (d.skonto) z.push(['–', 'Liefererskonto', s, pz(p('skonto'))], ['=', 'Bareinkaufspreis', ze - s, pz(100 - p('skonto'))]);
    if (d.bezug) z.push(['+', 'Bezugskosten', b, ''], ['=', 'Einstandspreis', ze - s + b, '']);
  } else if (art === 'verkauf') {
    const sk = cent(d.sk), g = runde(sk * p('gewinn') / 100), bv = sk + g, zv = runde(bv * 100 / (100 - p('skonto'))), lv = runde(zv * 100 / (100 - p('rabatt')));
    z.push(['', 'Selbstkosten', sk, '100 %'], ['+', 'Gewinn', g, pz(p('gewinn'))], ['=', 'Barverkaufspreis', bv, pz(100 + p('gewinn')) + (d.skonto ? ' | ' + pz(100 - p('skonto')) : '')]);
    if (d.skonto) z.push(['+', 'Kundenskonto', zv - bv, pz(p('skonto'))], ['=', 'Zielverkaufspreis', zv, '100 %' + (d.rabatt ? ' | ' + pz(100 - p('rabatt')) : '')]);
    if (d.rabatt) z.push(['+', 'Kundenrabatt', lv - zv, pz(p('rabatt'))], ['=', 'Listenverkaufspreis', lv, '100 %']);
  } else {
    brauche(d, 'skonto');
    const b = cent(d.betrag), s = runde(b * p('skonto') / 100), u = d.ust === undefined ? 19 : p('ust'), n = runde(s / (1 + u / 100));
    z.push(['', 'Rechnungsbetrag', b, '100 %'], ['–', 'Brutto-Skonto', s, pz(p('skonto'))], ['=', 'Überweisungsbetrag', b - s, pz(100 - p('skonto'))]);
    if (u) z.push(['', 'Brutto-Skonto', s, pz(100 + u), 'neu'], ['–', 'Umsatzsteueranteil', s - n, pz(u)], ['=', 'Netto-Skonto', n, '100 %']);
  }
  const vor = (d.vorgabe || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  vor.forEach(v => { if (!z.some(x => x[1].toLowerCase() === v)) throw new Error(`vorgabe: „${v}“ kommt im Schema nicht vor`); });
  const offen = x => lu && !(vor.length ? vor.includes(x[1].toLowerCase()) : x === z[0]);
  const mitText = /\btext\b/.test(args), prozent = d.prozent !== 'nein';
  return `<table class="t kalk">${d.titel ? `<tr><th colspan="${prozent ? 4 : 3}">${esc(d.titel)}</th></tr>` : ''}${z.map(x => `<tr class="${x[0] === '=' ? 'erg' : ''}${x[4] ? ' neu' : ''}"><td class="vz">${x[0]}</td><td>${offen(x) && mitText ? a(x[1]) : x[1]}</td><td class="r">${offen(x) ? a(e(x[2])) : e(x[2])}</td>${prozent ? `<td class="r">${x[3] ? (offen(x) ? a(x[3]) : x[3]) : ''}</td>` : ''}</tr>`).join('')}</table>`;
}

const TYPEN = {
  beleg: (args, text) => { const f = BELEGE[args.toLowerCase()]; if (!f) throw new Error(`Belegart „${args}“ gibt es nicht (möglich: ${Object.keys(BELEGE).join(', ')})`); return f(text); },
  buchung, tkonto, bilanz, schema,
  logo: args => { const [k, w] = args.split(/\s+/), u = U[k]; if (!u && !fs.existsSync(path.join(ASSETS, 'logos', k + '.svg'))) throw new Error(`Logo „${k}“ gibt es nicht`); return `<div class="einzellogo"${w ? ` style="width:${esc(w)}"` : ''}>${logo(u ? u.logo : k, u ? initialen(u.firma) : '')}</div>`; }
};

const CSS = `
.beleg{border:1.2pt solid #000;background:#fff;padding:3mm 4mm 2mm;font-size:9pt;line-height:1.35;margin:1mm 0 2.5mm;break-inside:avoid;color:#000;font-family:Arial,Helvetica,"Liberation Sans",sans-serif}
.beleg p{margin:0 0 1mm}.beleg small{display:block;font-size:7.8pt;color:#333}
.bk{display:flex;align-items:center;gap:3.5mm;border-bottom:1.4pt solid #000;padding-bottom:1.6mm;margin-bottom:2mm}.bf{flex:1}.bf b{font-size:12.5pt;display:block;line-height:1.15}.br{text-align:right}
.blogo{height:11mm;width:16.5mm;flex:none;display:block}.kuerzel{display:flex;align-items:center;justify-content:center;width:13mm;border:1.6pt solid #000;border-radius:2mm;font-weight:bold;font-size:12pt}
.bab{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:2mm}.bt{font-weight:bold;font-size:11pt;margin-bottom:1mm}
.beleg table{width:100%;border-collapse:collapse;margin:0 0 1.5mm}.beleg th{border-bottom:1pt solid #000;text-align:left;font-size:8.2pt;padding:.4mm 1mm}.beleg td{padding:.5mm 1mm;vertical-align:top}.beleg .r{text-align:right;white-space:nowrap}
.beleg-kontoauszug td{border-bottom:.4pt solid #bbb}.beleg .sum td{border-top:.7pt solid #000}.beleg .end td{border-top:1.2pt solid #000;font-weight:bold}.beleg .gitter td,.beleg .gitter th{border:.5pt solid #777}.beleg .gitter th.r{white-space:normal}
.beleg td .a{min-width:20mm!important;border-bottom:calc(var(--linie-dicke,.26)*1mm) solid var(--linie,#7a7a7a)!important;text-align:right}.bst .a{min-width:26mm}
.bst{display:flex;justify-content:space-between;font-weight:bold}.bfu{border-top:.5pt solid #000;margin-top:1.5mm;padding-top:.8mm;font-size:7.2pt;text-align:center}
.bs{border-collapse:collapse;margin:1mm 0 2mm;font-size:10pt}.bs td{padding:.4mm 1.5mm;white-space:nowrap}.bs .r{text-align:right}.bs .an{width:10mm;text-align:center;font-weight:bold}.bs .bnr{font-weight:bold;padding-left:0}
.bs .lin{height:7.5mm;vertical-align:bottom}.bs td .a{border-bottom:calc(var(--linie-dicke,.26)*1mm) solid var(--linie,#7a7a7a)!important;min-width:24mm!important}.bs .r .a{text-align:right}
.at .bs{font-size:inherit}
.tkonten{display:grid;grid-template-columns:repeat(auto-fit,minmax(80mm,1fr));gap:2mm 7mm;margin:1mm 0 2mm}.fa5 .tkonten{grid-template-columns:1fr}
.tk{width:100%;border-collapse:collapse;font-size:9.2pt;break-inside:avoid}.tk td{height:5.6mm;padding:.3mm 1mm;white-space:nowrap}.tk .tt td,.tk .tt th{border-bottom:1.4pt solid #000;padding-bottom:.6mm}.tk .tt th{font-size:10pt}
.tk .r{text-align:right}.tk td.m{border-left:1.4pt solid #000;padding-left:2mm}.tk td.r{padding-right:2mm}.tk .ts td{border-top:.8pt solid #000;border-bottom:2pt double #000;font-weight:bold}.tk tr td:nth-child(1),.tk tr td:nth-child(3){width:27%}
.bilz{margin:1mm 0 2mm}.bilt{display:flex;justify-content:space-between;border-bottom:1.4pt solid #000;margin-bottom:0}.bilz .bil td{height:5mm}
.kalk{width:auto!important;min-width:105mm}.kalk .vz{width:6mm;text-align:center;border-right:0!important}.kalk td:nth-child(2){border-left:0!important}.kalk .erg td{font-weight:bold}.kalk .neu td{border-top:2pt solid #000!important}.kalk td .a{min-width:22mm!important}.kalk .r{text-align:right!important;white-space:nowrap}
.einzellogo{width:30mm}.einzellogo .blogo{width:100%;height:auto}
`;

/** Einzelnes Dokument mit nur einem Baustein */
function einzeln(html, loesung, breite) {
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Beleg</title><style>*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;padding:10px;width:${breite + 20}px;background:#fff;font-family:Arial,Helvetica,"Liberation Sans",sans-serif;font-size:10.5pt}
table{border-collapse:collapse}.t{width:100%}.t td,.t th{border:.6pt solid #000;padding:1mm 2mm}.bil{width:100%;font-size:9pt}.bil td{border:.5pt solid #777;padding:.5mm 1.5mm}.bil td:nth-child(2),.bil td:nth-child(4){text-align:right;width:24mm}.sum td{font-weight:bold;border-top:1.5pt solid #000}
.a{display:inline-block;color:${loesung ? '#1565c0' : 'transparent'};font-family:"Courier New",monospace;font-weight:bold;font-size:9.6pt;border-bottom:calc(var(--linie-dicke,.26)*1mm) solid var(--linie,#7a7a7a);padding:0 1mm}td .a{border-bottom:none}${CSS}</style></head><body>${loesung ? html : html.replace(/(<span class="a"[^>]*>)([^<]*)/g, (x, t, i) => t + i.replace(/&[a-z]+;|\S/g, 'x'))}</body></html>`;
}

module.exports = {TYPEN, CSS, UNTERNEHMEN: U, einzeln, eur, cent, runde};

if (require.main === module) {
  const {execFileSync} = require('child_process'), os = require('os');
  process.umask(0o002);
  try {
    const v = process.argv.slice(2);
    if (v.includes('--unternehmen')) {
      for (const [k, u] of Object.entries(U)) console.log(`${k.padEnd(16)} ${u.firma}, ${ortsname(u)} – ${u.rolle}${u.waren.length ? '\n' + ' '.repeat(17) + u.waren.map(w => `${w.name} ${w.preis} €/${w.einheit}`).join('; ') : ''}`);
    } else {
      const opt = (n, s) => { const i = v.indexOf(n); return i < 0 ? s : v.splice(i, 2)[1]; };
      let ziel = opt('-o'), breite = +opt('--breite', 680);
      const li = v.indexOf('--loesung'), loesung = li >= 0 && !!v.splice(li, 1);
      if (v.length !== 1) throw new Error('Aufruf: node bausteine.js datei.txt [-o ziel] [--loesung] [--breite 680]   oder   --unternehmen');
      const m = /```([a-z]+)[ \t]*(.*)\n([\s\S]*?)\n?```/.exec(fs.readFileSync(v[0] === '-' ? 0 : v[0], 'utf8'));
      if (!m || !TYPEN[m[1]]) throw new Error('Die Datei braucht einen Block ```beleg …, ```buchung …, ```tkonto …, ```bilanz … oder ```schema …');
      ziel = (ziel || (v[0] === '-' ? 'beleg' : v[0].replace(/\.[^.]*$/, ''))).replace(/\.(html|png)$/, '');
      fs.writeFileSync(ziel + '.html', einzeln(TYPEN[m[1]](m[2].trim(), m[3]), loesung, breite));
      console.log(ziel + '.html');
      const orte = [path.join(__dirname, '..', '..', 'html-arbeitsblatt'), path.join(__dirname, '..', '..', '..', '..', 'html-arbeitsblatt', 'skills', 'html-arbeitsblatt')];
      const bl = orte.map(o => path.join(o, 'scripts', 'blatt.js')).find(f => fs.existsSync(f));
      const chrom = process.env.CHROMIUM || (bl && require(bl).chromium());
      if (!chrom) console.log('Kein Chromium gefunden (oder Skill html-arbeitsblatt fehlt): kein PNG. Pfad mit CHROMIUM=… angeben.');
      else {
        const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'beleg-')), gross = path.join(profil, 'g.pdf');
        const g = ['--headless', '--disable-gpu', '--user-data-dir=' + profil, ...(process.getuid && process.getuid() === 0 ? ['--no-sandbox'] : [])];
        const url = require('url').pathToFileURL(path.resolve(ziel + '.html')).href;
        // Höhe messen, dann in doppelter Auflösung aufnehmen
        const mess = path.join(profil, 'm.html');
        fs.writeFileSync(mess, fs.readFileSync(ziel + '.html', 'utf8').replace('</body>', '<script>document.documentElement.dataset.h=Math.ceil(document.body.getBoundingClientRect().height)</script></body>'));
        const h = +/data-h="(\d+)"/.exec(execFileSync(chrom, [...g, '--dump-dom', require('url').pathToFileURL(mess).href], {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}))[1];
        execFileSync(chrom, [...g, '--hide-scrollbars', '--force-device-scale-factor=2', `--window-size=${breite + 20},${h}`, '--screenshot=' + path.resolve(ziel + '.png'), url], {stdio: 'ignore'});
        fs.rmSync(profil, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});
        console.log(ziel + '.png');
      }
    }
  } catch (x) { console.error('Fehler: ' + x.message); process.exitCode = 1; }
}
