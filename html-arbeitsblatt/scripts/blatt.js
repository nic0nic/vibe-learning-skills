#!/usr/bin/env node
/* blatt.js – Markdown → druckfertiges Arbeitsblatt (HTML + PDF)
 *
 *   node blatt.js blatt.md [weitere.md …] [Optionen]
 *
 * Legt neben der Markdown-Datei html/ und pdf/ an: <name> (Schüler) und <name>_Loesung (Lösungen blau).
 * Ohne Lücken und Lösungen entfällt die Lösungsdatei.
 *
 *   --heft            zusätzlich <name>_Loesungsblaetter (L1 … Ln, je Kapitel ein Blatt zum Auslegen)
 *   --format a4|a5    überschreibt „format:“ im Vorspann
 *   --bogen 2|4       zusätzlich <name>_2auf1 bzw. _4auf1 (mehrere Seiten auf einem A4-Blatt)
 *   --nur schueler|loesung
 *   --vorschau        PNG je Seite nach vorschau/ (zum Ansehen)
 *   --kein-pdf        nur HTML
 *   --skin NAME       Aussehen: lehrbuch, klar, freundlich, technik, arbeitsblatt (ohne Angabe: Standard), überschreibt „skin:“ im Vorspann.
 *                     Auch ein Ordner mit skin.css (Schriften und Bilder darin werden eingebettet), relativ zur .md.
 *   --mit DATEI.js    Bausteine für ```name-Blöcke; bwr-ressourcen wird sonst automatisch gesucht
 *   --nacheinander    Fassungen nacheinander statt gleichzeitig bauen (schont schwache Rechner)
 *   -o ORDNER         Ausgabeordner (Standard: Ordner der Markdown-Datei)
 *
 * Die HTML-Dateien sind fertig umbrochen und in sich geschlossen (CSS, Bilder, SVG eingebettet, kein Skript).
 * Braucht Node ab 18 und Chromium/Chrome (Umgebungsvariable CHROMIUM = Pfad). Für --vorschau pdftoppm (poppler).
 * Rückgabewert 2: Blatt gebaut, aber ein Block passt nicht auf eine Seite.
 */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const {execFile, execFileSync} = require('child_process');
const {pathToFileURL} = require('url');
global.window = global.window || {};
require('../assets/arbeitsblatt.js');
if (fs.existsSync(path.join(__dirname, '../assets/arbeitsblatt-skins.js'))) require('../assets/arbeitsblatt-skins.js');   // Skins lehrbuch, klar …
const AB = global.window.Arbeitsblatt;

class Fehler extends Error {}

/* ---------- Chromium ---------- */
let browser;
function chromium() {
  if (browser !== undefined) return browser;
  const kand = [process.env.CHROMIUM];
  for (const n of ['chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable', 'chrome'])
    for (const d of (process.env.PATH || '').split(path.delimiter)) kand.push(path.join(d, n));
  kand.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe');
  for (const basis of [process.env.PLAYWRIGHT_BROWSERS_PATH, path.join(os.homedir(), '.cache/ms-playwright'), '/opt/pw-browsers', '/ms-playwright']) {
    if (!basis || !fs.existsSync(basis)) continue;
    for (const d of fs.readdirSync(basis).filter(x => x.startsWith('chromium')).sort().reverse())
      for (const u of ['chrome-linux/chrome', 'chrome-linux64/chrome', 'chrome-linux/headless_shell', 'chrome-headless-shell-linux64/chrome-headless-shell'])
        kand.push(path.join(basis, d, u));
  }
  return (browser = kand.find(k => k && fs.existsSync(k)) || null);
}

function starte(args) {
  const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'blatt-'));
  // Als root (Container) startet Chromium nur ohne Sandbox. Geladen werden nur selbst erzeugte lokale Dateien.
  const root = process.getuid && process.getuid() === 0;
  const alle = ['--headless', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--user-data-dir=' + profil, ...(root ? ['--no-sandbox'] : []), ...args];
  return new Promise((ok, nein) => execFile(chromium(), alle, {maxBuffer: 1 << 28, timeout: 90000}, (e, out, err) => {
    fs.rmSync(profil, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});
    if (e) nein(new Fehler('Chromium: ' + (err || e.message).split('\n').slice(-5).join('\n'))); else ok(out);
  }));
}

async function tempHtml(html, fn) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'blatt-'));
  try { const f = path.join(d, 'seite.html'); fs.writeFileSync(f, html); return await fn(pathToFileURL(f).href); }
  finally { fs.rmSync(d, {recursive: true, force: true}); }
}

/** Führt die Skripte der Seite aus und liefert das fertige HTML ohne Skripte. */
async function umbrechen(html) {
  const dom = await tempHtml(html, url => starte(['--virtual-time-budget=10000', '--dump-dom', url]));
  if (!/data-seiten="\d+"/.test(dom)) throw new Fehler('Der Seitenumbruch ist nicht gelaufen (kein data-seiten).');
  return dom.replace(/<script\b[\s\S]*?<\/script>/g, '').replace(/^\s*<!doctype html>/i, '<!doctype html>').trim() + '\n';
}

async function alsPdf(htmlDatei, pdf) {
  await starte(['--no-pdf-header-footer', '--print-to-pdf=' + path.resolve(pdf), pathToFileURL(path.resolve(htmlDatei)).href]);
  if (!fs.existsSync(pdf)) throw new Fehler('PDF wurde nicht erzeugt: ' + pdf);
}

/* ---------- Bilder einbetten ---------- */
const MIME = {png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp'};
let svgNr = 0;
/** SVG-Text für die Einbettung: ohne XML-Kopf, mit eindeutigen ids (sonst stören sich zwei Grafiken). */
function svgText(svg, attr) {
  const p = 'v' + (++svgNr) + '-';
  svg = svg.replace(/<\?xml[\s\S]*?\?>|<!DOCTYPE[^>]*>|<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>/gi, '').trim();
  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  for (const id of new Set(ids)) {
    const e = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    svg = svg.replace(new RegExp(`(\\sid=")${e}"`, 'g'), `$1${p}${id}"`).replace(new RegExp(`url\\((['"]?)#${e}\\1\\)`, 'g'), `url(#${p}${id})`)
      .replace(new RegExp(`(href=")#${e}"`, 'g'), `$1#${p}${id}"`);
  }
  return svg.replace(/<svg\b([^>]*)>/, (x, a) => {
    if (!/viewBox=/.test(a)) {
      const w = /\swidth="([\d.]+)(?:px)?"/.exec(a), h = /\sheight="([\d.]+)(?:px)?"/.exec(a);
      if (w && h) a += ` viewBox="0 0 ${w[1]} ${h[1]}"`;
    }
    return '<svg' + a.replace(/\s(width|height|class|style)="[^"]*"/g, '') + attr + '>';
  }).replace(/\n\s*\n/g, '\n');
}

function bilder(html, ordner) {
  return html.replace(/<img\b[^>]*>/g, tag => {
    const src = (/\ssrc="([^"]*)"/.exec(tag) || [])[1];
    if (!src || /^data:/.test(src)) return tag;
    if (/^https?:/.test(src)) throw new Fehler(`Bild aus dem Internet wird nicht eingebettet, bitte herunterladen: ${src}`);
    const datei = path.resolve(ordner, decodeURIComponent(src.replace(/&amp;/g, '&')));
    if (!fs.existsSync(datei)) throw new Fehler(`Bild fehlt: ${src} (gesucht: ${datei})`);
    const endung = path.extname(datei).slice(1).toLowerCase();
    if (endung === 'svg') {
      const stil = (/\sstyle="([^"]*)"/.exec(tag) || [])[1], klasse = (/\sclass="([^"]*)"/.exec(tag) || [])[1];
      return svgText(fs.readFileSync(datei, 'utf8'), ` class="${[klasse, stil && 'leg'].filter(Boolean).join(' ')}"${stil ? ` style="${stil}"` : ''}`);
    }
    if (!MIME[endung]) throw new Fehler(`Bildformat .${endung} geht nicht: ${src}`);
    return tag.replace(src, `data:${MIME[endung]};base64,${fs.readFileSync(datei).toString('base64')}`);
  });
}

/* ---------- Bausteine: ```name argumente … ``` ---------- */
function findeBausteine() {
  const s = path.join(__dirname, '..');                     // Skillordner
  const orte = [path.join(s, '..', 'bwr-ressourcen'), path.join(s, '..', '..', '..', 'bwr-ressourcen', 'skills', 'bwr-ressourcen')];
  return orte.map(o => path.join(o, 'scripts', 'bausteine.js')).find(f => fs.existsSync(f));
}
const BWR = ['beleg', 'buchung', 'tkonto', 'bilanz', 'schema', 'logo'];
function bausteineEinsetzen(md, o) {
  let modul = o.mit ? require(path.resolve(o.mit)) : null;
  const z = md.split('\n'), out = [];
  for (let i = 0; i < z.length; i++) {
    const m = /^((?:\s|>)*)```([a-zäöü-]+)\b[ \t]*(.*)$/i.exec(z[i]);
    if (!m) { if (/^(?:\s|>)*```/.test(z[i])) { do out.push(z[i]); while (++i < z.length && !/^(?:\s|>)*```\s*$/.test(z[i])); if (i < z.length) out.push(z[i]); } else out.push(z[i]); continue; }
    const name = m[2].toLowerCase(), start = i, inhalt = [];
    while (++i < z.length && !/^(?:\s|>)*```\s*$/.test(z[i])) inhalt.push(z[i].startsWith(m[1]) ? z[i].slice(m[1].length) : z[i].replace(/^(?:\s|>)*/, ''));
    if (i >= z.length) throw new Fehler(`Zeile ${start + 1}: \`\`\`${name} wird nicht geschlossen.`);
    if (!modul && BWR.includes(name)) {
      const f = findeBausteine();
      if (!f) throw new Fehler(`Zeile ${start + 1}: \`\`\`${name} braucht den Skill bwr-ressourcen (--mit <skill>/scripts/bausteine.js).`);
      modul = require(f);
    }
    if (!modul || !modul.TYPEN[name]) { out.push(...z.slice(start, i + 1)); continue; }   // normaler Codeblock
    let html;
    try { html = modul.TYPEN[name](m[3].trim(), inhalt.join('\n')); }
    catch (e) { throw new Fehler(`Zeile ${start + 1} (\`\`\`${name}): ${e.message}`); }
    html = html.replace(/\s*\n\s*/g, ' ').trim();
    out.push(m[1] + (/^<div/.test(html) ? html : `<div>${html}</div>`));
  }
  return {md: out.join('\n'), css: modul ? modul.CSS : ''};
}

/* ---------- Skin: eigenes CSS nach dem Grund-CSS ---------- */
const SKIN_MIME = {woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg'};
const skinCache = {};
function skinCss(ort) {
  if (skinCache[ort]) return skinCache[ort];
  const datei = fs.existsSync(ort) && fs.statSync(ort).isDirectory() ? path.join(ort, 'skin.css') : ort;
  if (!fs.existsSync(datei)) throw new Fehler(`Skin nicht gefunden: ${datei}`);
  const dir = path.dirname(datei);
  const css = fs.readFileSync(datei, 'utf8').replace(/url\((['"]?)([^'")]+)\1\)/g, (x, q, u) => {
    if (/^(data:|https?:|#)/.test(u)) return x;
    const f = path.resolve(dir, u), e = path.extname(f).slice(1).toLowerCase();
    if (!fs.existsSync(f)) throw new Fehler(`Skin ${datei}: Datei fehlt: ${u}`);
    if (!SKIN_MIME[e]) throw new Fehler(`Skin ${datei}: Dateityp .${e} geht nicht: ${u}`);
    return `url(data:${SKIN_MIME[e]};base64,${fs.readFileSync(f).toString('base64')})`;
  });
  return (skinCache[ort] = '\n/* Skin ' + path.basename(dir) + ' */\n' + css);
}

/* ---------- Bogen: mehrere Seiten auf ein A4-Blatt ---------- */
/** html: fertig umbrochenes Blatt. folge: Liste von Seitennummern (ab 0) oder null = leer; Standard: der Reihe nach. */
function bogen(html, n, folge, zusatz) {
  const a5 = /@page\{size:A5/.test(html);
  const kopf = html.slice(0, html.indexOf('<body')), koerper = /<body[^>]*>/.exec(html)[0];
  const seiten = seitenAus(html);
  folge = folge || seiten.map((_, i) => i);
  while (folge.length % n) folge.push(null);
  const quer = n === 2, zoom = n === 2 ? (a5 ? 1 : 0.70711) : (a5 ? 0.70711 : 0.5);
  const [B, H] = quer ? [297, 210] : [210, 297], [b, h] = quer ? [148.5, 210] : [105, 148.5];
  const css = `<style>@page{size:${B}mm ${H}mm;margin:0}.bogen{width:${B}mm;height:${H}mm;display:flex;flex-wrap:wrap;background:#fff;overflow:hidden;break-after:page;break-inside:avoid;margin:8mm auto}` +
    `.bogen:last-child{break-after:auto}@media print{.bogen{margin:0}}.platz{width:${b}mm;height:${h}mm;overflow:hidden;position:relative}.platz .page{margin:0!important;break-after:auto!important;page-break-after:auto!important;zoom:${zoom}}</style>`;
  let out = '';
  for (let i = 0; i < folge.length; i += n)
    out += '<div class="bogen">' + folge.slice(i, i + n).map((s, k) => `<div class="platz">${s === null || s === undefined ? '' : seiten[s]}${zusatz ? zusatz(i + k) : ''}</div>`).join('') + '</div>\n';
  return kopf.replace('</head>', css + '</head>') + koerper + '\n' + out + '</body></html>\n';
}
/** Seiten (<div class="page …">…</div>) eines fertig umbrochenen Blatts als Liste. */
function seitenAus(html) {
  const out = [], re = /<(\/?)div\b[^>]*>/g;
  let m, tief = 0, start = -1;
  while ((m = re.exec(html))) {
    if (!m[1]) { if (start < 0 && /class="page[ "]/.test(m[0])) { start = m.index; tief = 0; } if (start >= 0) tief++; }
    else if (start >= 0 && --tief === 0) { out.push(html.slice(start, re.lastIndex)); start = -1; }
  }
  return out;
}

/** Fehler in Aufgabentypen (```kreuzwort …) stehen rot im Blatt; hier brechen sie den Bau mit Zeilennummer ab. */
function typFehler(html, text) {
  const z = text.replace(/\r\n?/g, '\n').split('\n'), out = [];
  const ent = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const ohne = l => l.replace(/^[\s>]*/, '').trim();
  for (const m of html.matchAll(/<div class="typfehler" data-typ="([^"]*)" data-zeile="(\d*)" data-erste="([^"]*)" data-meldung="([^"]*)">/g)) {
    const [typ, zeile, erste, meldung] = [m[1], m[2], m[3], m[4]].map(ent);
    const kopf = new RegExp('^(```|~~~)\\s*' + typ.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\s|$)');
    const nr = z.findIndex((l, i) => kopf.test(ohne(l)) && (erste ? (z.slice(i + 1).find(ohne) || '').includes(erste) : /^(```|~~~)$/.test(ohne(z[i + 1] || ''))));
    out.push(`${nr < 0 ? '' : `Zeile ${nr + 1 + (+zeile || 0)} `}(\`\`\`${typ}): ${meldung}`);
  }
  if (out.length) throw new Fehler([...new Set(out)].join('\n'));
}

/* ---------- Blatt ---------- */
/** modus 's' | 'l' | 'lb' → {html, seiten, zuGross: [Beschreibung]} */
async function blatt(text, ordner, modus, o = {}) {
  const b = bausteineEinsetzen(text.replace(/\r\n?/g, '\n'), o);
  const doc = AB.lesen(b.md);
  if (o.format) doc.meta.format = o.format;
  if (o.skin) doc.meta.skin = o.skin;
  let html = bilder(AB.seite(doc, modus, {}), ordner);
  if (b.css) html = html.replace('</style>', () => b.css + '</style>');
  const skin = !AB.skinBekannt(doc) ? (o.skin ? path.resolve(o.skin) : path.resolve(ordner, doc.meta.skin)) : null;
  if (skin) {
    if (!fs.existsSync(skin)) throw new Fehler(`Skin „${o.skin || doc.meta.skin}“ gibt es nicht. Vorhanden: standard, ${AB.SKINS().map(x => x.id).join(', ')} oder ein Ordner mit skin.css.`);
    html = html.replace('</style>', () => skinCss(skin) + '</style>');
  }
  typFehler(html, text);
  const hatLsg = /class="[^"]*(?<![\w-])(a|at|lsg|nur-lsg)(?![\w-])/.test(html.slice(html.indexOf('<body')));
  if (!chromium()) return {html, seiten: null, zuGross: [], hatLsg};
  html = await umbrechen(html);
  const nr = /data-zugross="([^"]*)"/.exec(html)[1].split(',').filter(Boolean).map(Number);
  return {
    html: html.replace(/ data-b="\d+"/g, ''), seiten: +/data-seiten="(\d+)"/.exec(html)[1], hatLsg,
    zuGross: nr.map(i => { const x = doc.bloecke[i]; return `${x.typ}${x.titel ? ' „' + x.titel + '“' : ''}: ${x.text.slice(0, 50).replace(/\s+/g, ' ')}…`; })
  };
}

async function baue(datei, o) {
  if (!fs.existsSync(datei)) throw new Fehler('Datei fehlt: ' + datei);
  const text = fs.readFileSync(datei, 'utf8'), ordner = path.dirname(path.resolve(datei));
  const ziel = o.o ? path.resolve(o.o) : ordner, name = path.basename(datei).replace(/\.md$/i, '');
  const teile = [];
  if (o.nur !== 'loesung') teile.push(['s', name]);
  if (o.nur !== 'schueler') teile.push(['l', name + '_Loesung']);
  if (o.heft) teile.push(['lb', name + '_Loesungsblaetter']);
  const alle = (liste, fn) => o.nacheinander ? liste.reduce((p, x) => p.then(async r => [...r, await fn(x)]), Promise.resolve([])) : Promise.all(liste.map(fn));
  let fertig = await alle(teile, async ([m, n]) => ({m, n, ...await blatt(text, ordner, m, o)}));
  fertig = fertig.filter(f => f.m === 's' || f.hatLsg);
  if (o.bogen && chromium()) for (const f of [...fertig]) if (f.m !== 'lb') fertig.push({m: 'b', n: `${f.n}_${o.bogen}auf1`, html: bogen(f.html, o.bogen), seiten: Math.ceil(f.seiten / o.bogen), zuGross: []});
  fs.mkdirSync(path.join(ziel, 'html'), {recursive: true});
  let schlecht = false;
  await alle(fertig, async f => {
    f.datei = path.join(ziel, 'html', f.n + '.html');
    fs.writeFileSync(f.datei, f.html);
    if (o.pdf && chromium()) {
      fs.mkdirSync(path.join(ziel, 'pdf'), {recursive: true});
      const pdf = path.join(ziel, 'pdf', f.n + '.pdf');
      fs.rmSync(pdf, {force: true});
      await alsPdf(f.datei, pdf);
      if (o.vorschau) {
        const v = path.join(ziel, 'vorschau');
        fs.mkdirSync(v, {recursive: true});
        for (const alt of fs.readdirSync(v)) if (alt.startsWith(f.n + '-') && /^\d+\.png$/.test(alt.slice(f.n.length + 1))) fs.rmSync(path.join(v, alt));
        execFileSync('pdftoppm', ['-png', '-r', '80', pdf, path.join(v, f.n)]);
      }
    }
  });
  for (const f of fertig) {
    console.log(`${path.relative(process.cwd(), f.datei)}: ${f.seiten === null ? 'Seitenzahl unbekannt' : f.seiten + (f.seiten === 1 ? ' Seite' : ' Seiten')}, Überlauf: ${f.zuGross.length ? f.zuGross.join(' | ') : 'keiner'}`);
    if (f.zuGross.length) schlecht = true;
  }
  if (!chromium()) console.log('Kein Chromium gefunden: nur HTML. Der Umbruch läuft beim Öffnen im Browser, dort als PDF drucken (Ränder „Keine“).\nAchtung: Im Quelltext der Schülerfassung stehen dann die Lösungen der Lücken – nur gedruckt oder als PDF weitergeben.');
  return schlecht;
}

function optionen(argv) {
  const o = {pdf: true, dateien: []};
  const wert = i => { if (argv[i + 1] === undefined) throw new Fehler(argv[i] + ' braucht einen Wert.'); return argv[i + 1]; };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--heft') o.heft = true;
    else if (a === '--vorschau') o.vorschau = true;
    else if (a === '--pdf') o.pdf = true;
    else if (a === '--kein-pdf') o.pdf = false;
    else if (a === '--format') { o.format = wert(i++).toLowerCase(); if (!['a4', 'a5'].includes(o.format)) throw new Fehler('--format a4 oder a5'); }
    else if (a === '--bogen') { o.bogen = +wert(i++); if (![2, 4].includes(o.bogen)) throw new Fehler('--bogen 2 oder 4'); }
    else if (a === '--nur') { o.nur = wert(i++); if (!['schueler', 'loesung'].includes(o.nur)) throw new Fehler('--nur schueler oder loesung'); }
    else if (a === '--mit') o.mit = wert(i++);
    else if (a === '--skin') o.skin = wert(i++);
    else if (a === '--nacheinander') o.nacheinander = true;
    else if (a === '-o') o.o = wert(i++);
    else if (a.startsWith('-')) throw new Fehler('Unbekannte Option ' + a);
    else o.dateien.push(a);
  }
  return o;
}

module.exports = {blatt, bogen, seitenAus, umbrechen, alsPdf, chromium, bilder, svgText, Fehler};

if (require.main === module) (async () => {
  process.umask(0o002);
  try {
    const o = optionen(process.argv.slice(2));
    if (!o.dateien.length) { console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0].replace(/^.*?\/\* /s, '').replace(/^ \* ?/gm, '')); return; }
    let schlecht = false;
    for (const d of o.dateien) schlecht = await baue(d, o) || schlecht;
    process.exitCode = schlecht ? 2 : 0;
  } catch (e) {
    console.error(e instanceof Fehler ? 'Fehler: ' + e.message : e);
    process.exitCode = 1;
  }
})();
