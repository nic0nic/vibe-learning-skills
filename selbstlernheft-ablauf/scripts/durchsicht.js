#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-or-later
/* durchsicht.js – Hefte im Browser durchsehen, kommentieren und die Rückmeldung abarbeiten
 *
 *   node durchsicht.js bauen ORDNER [Titel]       baut ORDNER/durchsicht/Durchsicht.html
 *   node durchsicht.js neu ORDNER [FEEDBACK.json] zeigt nur Kommentare, die noch keine Antwort haben
 *   node durchsicht.js antworten ORDNER < x.json  trägt Antworten ein: [{"id":"k3f2-1","status":"umgesetzt","text":"…"}]
 *
 * bauen:     nimmt alle fertig gebauten Hefte (html/*.html von blatt.js) in ORDNER und seinen Unterordnern.
 * neu:       ohne Dateiangabe gilt die neueste Feedback*.json in ORDNER oder ORDNER/durchsicht, „-“ liest die Standardeingabe.
 *            „quelle“ nennt die wahrscheinliche Stelle im Markdown.
 * antworten: status ist umgesetzt, teilweise, abgelehnt oder frage. Danach neu bauen, dann stehen die Antworten am Kommentar.
 *
 * ORDNER/durchsicht/antworten.json gehört zum Heft: nicht löschen, sonst gelten alle Kommentare wieder als neu.
 * Braucht nur Node ab 18.
 */
'use strict';
const fs = require('fs'), path = require('path');
const STATUS = ['umgesetzt', 'teilweise', 'abgelehnt', 'frage'];
class Fehler extends Error {}

const norm = t => t.replace(/[\s\u00a0]+/g, ' ').trim();
function dateien(ordner, endung, out = []) {
  for (const e of fs.readdirSync(ordner, {withFileTypes: true})) {
    if (e.name.startsWith('.') || ['node_modules', 'durchsicht'].includes(e.name)) continue;
    const p = path.join(ordner, e.name);
    if (e.isDirectory()) dateien(p, endung, out); else if (e.name.endsWith(endung)) out.push(p);
  }
  return out;
}
function liesJson(text, wo) {
  try { return JSON.parse(text.replace(/^\uFEFF/, '')); } catch (e) { throw new Fehler(`${wo}: kein gültiges JSON (${e.message})`); }
}
const standDatei = o => path.join(o, 'durchsicht', 'antworten.json');
function stand(o) {
  const f = standDatei(o);
  return fs.existsSync(f) ? liesJson(fs.readFileSync(f, 'utf8'), f) : {projekt: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), antworten: {}};
}
function schreibe(o, s) {
  fs.mkdirSync(path.join(o, 'durchsicht'), {recursive: true});
  const f = standDatei(o);
  fs.writeFileSync(f + '.neu', JSON.stringify(s, null, 1) + '\n');
  fs.renameSync(f + '.neu', f);                                        // nie eine halbe Datei hinterlassen
}

/* ---------- bauen ---------- */
function bauen(o, titel) {
  const liste = dateien(o, '.html').filter(f => path.basename(path.dirname(f)) === 'html' && !/_[24]auf1\.html$/.test(f));
  if (!liste.length) throw new Fehler(`Keine gebauten Hefte in ${o} (gesucht: html/*.html). Zuerst mit blatt.js bauen.`);
  const s = stand(o);
  if (titel) s.titel = titel;
  s.titel = s.titel || path.basename(o);
  const rang = f => /_Loesung\.html$/.test(f) ? 1 : /_Loesungsblaetter\.html$/.test(f) ? 2 : 0;
  const stamm = f => f.replace(/(_Loesung|_Loesungsblaetter)?\.html$/, '');
  liste.sort((a, b) => stamm(a).localeCompare(stamm(b), 'de', {numeric: true}) || rang(a) - rang(b));
  const doks = liste.map(f => {
    let html = fs.readFileSync(f, 'utf8');
    if (!/class="page[ "]/.test(html)) throw new Fehler(`${f}: keine fertigen Seiten. Das Heft muss mit Chromium gebaut sein.`);
    html = html.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/\son\w+="[^"]*"/gi, '');
    const name = path.basename(f, '.html'), art = ['', ' (Lösung)', ' (Lösungsblätter)'][rang(f)];
    return {id: path.relative(o, f).split(path.sep).join('/'), titel: path.basename(stamm(f)).replace(/_/g, ' ') + art, html};
  });
  schreibe(o, s);
  const daten = JSON.stringify({...s, stand: new Date().toLocaleDateString('de-DE'), doks}).replace(/</g, '\\u003c');
  const seite = fs.readFileSync(path.join(__dirname, '../assets/durchsicht.html'), 'utf8').replace('/*DATEN*/', () => daten).replace('<title>', () => '<title>' + s.titel.replace(/[<&]/g, '') + ' – ');
  const ziel = path.join(o, 'durchsicht', 'Durchsicht.html');
  fs.writeFileSync(ziel, seite);
  console.log(`${ziel}: ${doks.length} ${doks.length === 1 ? 'Dokument' : 'Dokumente'}, ${Math.round(seite.length / 1024)} KB, ${Object.keys(s.antworten).length} Antworten`);
}

/* ---------- neu ---------- */
function neuesteDatei(o) {
  const k = [o, path.join(o, 'durchsicht')].filter(fs.existsSync).flatMap(d => fs.readdirSync(d).filter(n => /^Feedback.*\.json$/i.test(n)).map(n => path.join(d, n)));
  return k.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
}
function feedback(o, datei, s) {
  const f = liesJson(fs.readFileSync(datei === '-' ? 0 : datei, 'utf8'), datei);
  if (!Array.isArray(f.kommentare)) throw new Fehler(`${datei}: enthält keine Kommentare aus der Durchsicht.`);
  if (f.projekt && f.projekt !== s.projekt) throw new Fehler(`${datei} gehört zu einem anderen Heft („${f.titel}“).`);
  return f;
}
const woerter = t => norm(t).toLowerCase().match(/[\p{L}\d][\p{L}\d.,]*[\p{L}\d]|[\p{L}\d]/gu) || [];
/** Sucht die Zeile im Markdown, die am besten zum kommentierten Text passt. */
function quelle(k, zeilen) {
  const such = [...new Set(woerter(k.block || k.zitat || ''))];
  if (such.length < 2) return undefined;
  let best = 0, wo;
  for (const z of zeilen) {
    const treffer = m => such.filter(w => m.has(w)).length / such.length;
    const t = Math.max(treffer(z.w), treffer(z.w2) - 0.1);               // Text über zwei Zeilen zählt etwas weniger
    if (t > best) { best = t; wo = z; }
  }
  return best >= 0.6 ? `${wo.f}:${wo.nr}` : undefined;
}
function neu(o, datei) {
  const s = stand(o);
  datei = datei || neuesteDatei(o);
  if (!datei) throw new Fehler(`Keine Feedback*.json in ${o}. Datei angeben oder „-“ für die Standardeingabe.`);
  const f = feedback(o, datei, s), offen = f.kommentare.filter(k => !k.erledigt && !s.antworten[k.id]);
  const zeilen = dateien(o, '.md').flatMap(d => {
    const z = fs.readFileSync(d, 'utf8').split('\n');
    const w = (i, n) => new Set(woerter(z.slice(i, i + n).join(' ').replace(/\[\[|\]\]|\*\*/g, ' ')));
    return z.map((_, i) => ({f: path.relative(o, d), nr: i + 1, w: w(i, 1), w2: w(i, 2)}));
  });
  console.log(`${datei === '-' ? 'Eingabe' : path.basename(datei)}: ${offen.length} neu, ${f.kommentare.length - offen.length} schon erledigt oder beantwortet.`);
  for (const k of offen) {
    const [, basis, v] = /^(.*)-(\d+)$/.exec(k.id) || [];
    const vorher = (k.vorher || []).map((x, i) => ({text: x.text, antwort: x.antwort || (s.antworten[`${basis}-${v - k.vorher.length + i}`] || {}).text}));
    console.log(JSON.stringify({id: k.id, dok: k.dok, abschnitt: k.abschnitt || undefined, stelle: k.stelle, quelle: quelle(k, zeilen), zitat: k.zitat || (k.block || '').slice(0, 90) || undefined, kommentar: k.text, vorher: vorher.length ? vorher : undefined}));
  }
  if ((f.passt || []).length) console.log('Passt laut Lehrkraft, nicht ohne Grund ändern: ' + f.passt.map(p => `${p.dok}${p.abschnitt ? ', ' + p.abschnitt : ''}`).join('; '));
}

/* ---------- antworten ---------- */
function antworten(o) {
  const s = stand(o), liste = liesJson(fs.readFileSync(0, 'utf8'), 'Eingabe');
  if (!Array.isArray(liste)) throw new Fehler('Erwartet wird eine Liste: [{"id":"…","status":"umgesetzt","text":"…"}]');
  const datei = neuesteDatei(o), f = datei && feedback(o, datei, s), bekannt = f && new Set(f.kommentare.map(k => k.id));
  for (const a of liste) {
    if (!a || !/^k[a-z0-9]+-\d+$/.test(a.id || '')) throw new Fehler(`Ungültige id: ${JSON.stringify(a && a.id)}. Nichts eingetragen.`);
    if (!STATUS.includes(a.status)) throw new Fehler(`${a.id}: status muss ${STATUS.join(', ')} sein. Nichts eingetragen.`);
    if (a.status !== 'umgesetzt' && !norm(a.text || '')) throw new Fehler(`${a.id}: „${a.status}“ braucht einen Text für die Lehrkraft. Nichts eingetragen.`);
    if (bekannt && !bekannt.has(a.id)) console.log(`! ${a.id} steht nicht in ${path.basename(datei)}`);
  }
  for (const a of liste) s.antworten[a.id] = {status: a.status, text: norm(a.text || '')};
  schreibe(o, s);
  const rest = f ? f.kommentare.filter(k => !k.erledigt && !s.antworten[k.id]).map(k => k.id) : [];
  console.log(`${liste.length} eingetragen.` + (rest.length ? ` Noch ohne Antwort: ${rest.join(', ')}` : '') + ' Jetzt die Hefte und danach die Durchsicht neu bauen.');
}

try {
  process.umask(0o002);
  const [befehl, ordner, wert] = process.argv.slice(2);
  const tun = {bauen, neu, antworten}[befehl];
  if (!tun || !ordner) { console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0].replace(/^[\s\S]*?\/\* /, '').replace(/^ \* ?/gm, '')); process.exitCode = befehl ? 1 : 0; }
  else {
    if (!fs.existsSync(ordner) || !fs.statSync(ordner).isDirectory()) throw new Fehler('Ordner fehlt: ' + ordner);
    tun(path.resolve(ordner), wert);
  }
} catch (e) {
  console.error(e instanceof Fehler ? 'Fehler: ' + e.message : e);
  process.exitCode = 1;
}
