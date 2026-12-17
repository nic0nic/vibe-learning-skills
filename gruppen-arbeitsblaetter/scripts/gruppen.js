#!/usr/bin/env node
/* gruppen.js – Gruppen-Arbeitsblätter: Einzelseiten (Markdown) → fertig angeordnetes PDF
 *
 *   node gruppen.js ORDNER [Optionen]        ORDNER enthält einzelseiten/1_ziele.md, 2_…, A_…, i_…, 001_…
 *
 * Präfix = Gruppe, jede Präfix-Art ist eine Seite des Schülerblatts:
 *   Seite 1: 1, 2, 3 …   Seite 2: A, B, C …   Seite 3: i, ii, iii …   Seite 4: 001, 010, 011 … (binär, mind. 3 Stellen)
 *
 * Die Reihenfolge der Blätter ist so gewählt, dass für JEDE Schülerzahl (die ersten N Blätter) alle Gruppen gleich
 * groß sind (±1) und möglichst wenige Schüler mehrfach zusammen in einer Gruppe landen.
 *
 *   --einzelseiten    nur jede Seite einmal ausgeben (zur Durchsicht), dazu die Lösungen
 *   -n 28             Anzahl Schülerblätter (Standard 35)
 *   --a5              Druck direkt auf A5, doppelseitig, ohne Umsortierung
 *   --lange-kante     für Drucker, die an der langen Kante wenden
 *   --nummer          „Blatt k“ klein unter jede Seite
 *   --ordner NAME     anderer Unterordner als einzelseiten
 *   --skill PFAD      Ordner des Skills html-arbeitsblatt (wird sonst gesucht)
 */
'use strict';
const fs = require('fs'), path = require('path');

const ROEMISCH = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii'];
/** → [Seite 0–3, Sortierwert] oder null */
function gruppe(p) {
  if (/^[01]{3,}$/.test(p)) return [3, parseInt(p, 2)];
  if (/^[1-9][0-9]*$/.test(p)) return [0, +p];
  if (/^[A-Z]$/.test(p)) return [1, p.charCodeAt(0)];
  const r = ROEMISCH.indexOf(p);
  return r >= 0 ? [2, r + 1] : null;
}

/** Je Seite immer eine der aktuell kleinsten Gruppen, darunter die Kombination mit den wenigsten Mehrfach-Begegnungen. */
function reihenfolge(gz, n) {
  const zaehler = gz.map(g => Array(g).fill(0)), blaetter = [];
  for (let k = 0; k < n; k++) {
    const erlaubt = zaehler.map(z => { const m = Math.min(...z); return z.map((x, i) => x === m ? i : -1).filter(i => i >= 0); });
    const kombis = erlaubt.reduce((l, e) => l.flatMap(t => e.map(i => [...t, i])), [[]]);       // lexikografisch, der erste beste zählt
    let best = null, kosten = Infinity;
    for (const t of kombis) {
      let c = 0;
      for (const s of blaetter) { const m = s.filter((x, d) => x === t[d]).length; c += m * (m - 1) / 2; }
      if (c < kosten) { kosten = c; best = t; }
    }
    blaetter.push(best);
    best.forEach((i, d) => zaehler[d][i]++);
  }
  return blaetter;
}
function mehrfach(b) {
  let s = 0;
  for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) s += Math.max(0, b[i].filter((x, d) => x === b[j][d]).length - 1);
  return s;
}

/** Druckfolge: Liste von [Blatt, Seite] oder null (leer), dazu Hinweise zum Drucken */
function druckfolge(p, n, {a5, langeKante}) {
  const f = [], alle = Array.from({length: n}, (_, k) => k);
  if (a5) {
    const q = p > 1 ? p + p % 2 : p;
    alle.forEach(k => { for (let d = 0; d < q; d++) f.push(d < p ? [k, d] : null); });
    return {f, modus: `A5 direkt, ${p > 1 ? 'doppelseitig' : 'einseitig'}`, seiten: `Schülerzahl × ${q}`};
  }
  if (p === 1) return {f: alle.map(k => [k, 0]), modus: 'A4 einseitig, danach in der Mitte schneiden', seiten: 'Schülerzahl : 2 (aufrunden)'};
  if (p === 2) {
    for (let k = 0; k < n; k += 2) {
      const z = k + 1 < n, r = [z ? [k + 1, 1] : null, [k, 1]];
      f.push([k, 0], z ? [k + 1, 0] : null, ...(langeKante ? r.reverse() : r));
    }
    return {f, modus: `A4 doppelseitig (${langeKante ? 'lange' : 'kurze'} Kante), danach in der Mitte schneiden`, seiten: 'Schülerzahl (ungerade: +1)'};
  }
  alle.forEach(k => { for (let d = 0; d < 4; d++) f.push(d < p ? [k, d] : null); });
  return {f, modus: `A4 doppelseitig (${langeKante ? 'lange' : 'kurze'} Kante), 1 A4-Blatt pro Schüler, nicht schneiden`, seiten: 'Schülerzahl × 2'};
}

function findeSkill(pfad) {
  const s = path.join(__dirname, '..');
  const orte = [pfad, path.join(s, '..', 'html-arbeitsblatt'), path.join(s, '..', '..', '..', 'html-arbeitsblatt', 'skills', 'html-arbeitsblatt')].filter(Boolean);
  const f = orte.map(o => path.join(o, 'scripts', 'blatt.js')).find(x => fs.existsSync(x));
  if (!f) throw new Error('Skill html-arbeitsblatt nicht gefunden. Laden und mit --skill <Ordner> angeben.');
  return require(f);
}

const CSS = '<style>.gruppe{order:2;flex:none;align-self:flex-start;border:1.5pt solid #000;padding:.5mm 3mm;font-weight:bold;font-size:11pt;margin-left:4mm}.page>.gruppe{position:absolute;top:8mm;right:9mm;background:#fff}.blattnr{position:absolute;right:9mm;bottom:1.8mm;font-size:6.5pt;color:#777}</style>';

async function main(v) {
  const o = {n: 35, ordner: 'einzelseiten'}, rest = [];
  for (let i = 0; i < v.length; i++) {
    const a = v[i], w = () => { if (v[i + 1] === undefined) throw new Error(a + ' braucht einen Wert.'); return v[++i]; };
    if (a === '-n' || a === '--anzahl') { o.n = +w(); if (!Number.isInteger(o.n) || o.n < 1) throw new Error('-n braucht eine ganze Zahl ab 1.'); }
    else if (a === '--ordner') o.ordner = w();
    else if (a === '--skill') o.skill = w();
    else if (a === '--a5') o.a5 = true;
    else if (a === '--lange-kante') o.langeKante = true;
    else if (a === '--nummer') o.nummer = true;
    else if (a === '--einzelseiten') o.einzeln = true;
    else if (a.startsWith('-')) throw new Error('Unbekannte Option ' + a);
    else rest.push(a);
  }
  if (rest.length !== 1) { console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0].replace(/^.*?\/\* /s, '').replace(/^ \* ?/gm, '')); return; }
  const B = findeSkill(o.skill), basis = path.resolve(rest[0]), ord = path.join(basis, o.ordner);
  if (!B.chromium()) throw new Error('Chromium/Chrome wird gebraucht (Pfad mit CHROMIUM=… angeben).');
  if (!fs.existsSync(ord)) throw new Error('Ordner fehlt: ' + ord);
  const dims = [[], [], [], []];
  for (const f of fs.readdirSync(ord).filter(x => x.endsWith('.md')).sort()) {
    const p = f.replace(/\.md$/, '').split('_')[0].trim(), g = gruppe(p);
    if (!g) { console.log('! übersprungen (Präfix unbekannt): ' + f); continue; }
    if (dims[g[0]].some(x => x.wert === g[1])) throw new Error(`Gruppe ${p} gibt es zweimal.`);
    dims[g[0]].push({p, wert: g[1], f});
  }
  const seiten = dims.filter(d => d.length).map(d => d.sort((x, y) => x.wert - y.wert));
  if (!seiten.length) throw new Error('Keine passenden .md-Dateien in ' + ord);

  // Jede Einzelseite einmal umbrechen (höchstens 4 Browser gleichzeitig)
  const liste = seiten.flat(), fehler = [];
  for (let i = 0; i < liste.length; i += 4) await Promise.all(liste.slice(i, i + 4).map(async s => {
    const text = fs.readFileSync(path.join(ord, s.f), 'utf8');
    const schritt = async m => {
      const r = await B.blatt(text, ord, m, {format: 'a5'});
      if (m === 's' && (r.seiten !== 1 || r.zuGross.length)) fehler.push(`${s.f}: braucht ${r.zuGross.length ? 'mehr als eine Seite (' + r.zuGross[0] + ')' : r.seiten + ' Seiten'}`);
      const marke = `<div class="gruppe">Gruppe ${s.p}</div>`;
      r.html = r.html.replace(/<span>Seite \d+ von \d+<\/span>/g, '<span></span>');
      r.html = /<div class="titel"[^>]*>/.test(r.html) ? r.html.replace(/<div class="titel"[^>]*>/, x => x + marke) : r.html.replace(/<div class="page[^>]*>/, x => x + marke);
      return r;
    };
    s.s = await schritt('s');
    if (s.s.hatLsg || /^\s*L(ö|oe)sung\s*:/mi.test(text.replace(/^\s*>\s?/gm, ''))) s.l = await schritt('l');
  }));
  if (fehler.length) throw new Error('Jede Einzelseite muss auf eine A5-Seite passen:\n  ' + fehler.sort().join('\n  '));

  const name = path.basename(basis), kopf = m => liste.map(s => (s[m] || s.s).html).map(h => h.slice(0, h.indexOf('<body'))).sort((x, y) => y.length - x.length)[0].replace('</head>', CSS + '</head>');
  fs.mkdirSync(path.join(basis, 'html'), {recursive: true}); fs.mkdirSync(path.join(basis, 'pdf'), {recursive: true});
  const schreibe = async (n, html) => {
    const h = path.join(basis, 'html', n + '.html'), p = path.join(basis, 'pdf', n + '.pdf');
    fs.writeFileSync(h, html);
    fs.rmSync(p, {force: true});
    await B.alsPdf(h, p);
    console.log('Geschrieben: ' + path.relative(process.cwd(), p));
  };
  const dok = (m, l) => kopf(m) + `<body class="${m}">\n` + l.join('\n') + '\n</body></html>\n';
  const einmal = liste.map(s => B.seitenAus(s.s.html)[0]);
  const mitLsg = liste.filter(s => s.l);
  const jobs = [];
  if (o.einzeln) jobs.push(schreibe(name + '_Einzelseiten', dok('s', einmal)));
  if (mitLsg.length) jobs.push(schreibe(name + '_Loesung', dok('l', mitLsg.flatMap(s => B.seitenAus(s.l.html)))));
  if (o.einzeln) { await Promise.all(jobs); return; }

  const gz = seiten.map(d => d.length), blaetter = reihenfolge(gz, o.n), {f, modus, seiten: druck} = druckfolge(gz.length, o.n, o);
  const start = gz.map((_, d) => gz.slice(0, d).reduce((x, y) => x + y, 0));
  const folge = f.map(x => x && start[x[1]] + blaetter[x[0]][x[1]]);
  const nr = i => o.nummer && f[i] ? `<div class="blattnr">Blatt ${f[i][0] + 1}</div>` : '';
  const gesamt = o.a5
    ? dok('s', folge.map((s, i) => s === null ? '<div class="page"></div>' : einmal[s].replace(/<\/div>$/, () => nr(i) + '</div>')))
    : B.bogen(dok('s', einmal), 2, folge, nr);
  jobs.push(schreibe(`${name}_gesamt_${o.n}`, gesamt));
  await Promise.all(jobs);

  console.log(`Gruppen je Seite: ${seiten.map(d => d.map(s => s.p).join(', ')).join(' | ')}`);
  console.log(`Druck: ${modus}, Seitengröße „Tatsächliche Größe“ (100 %)\nZu druckende PDF-Seiten (ab Seite 1): ${druck}\n\nGruppengrößen / Mehrfach-Begegnungen je Schülerzahl:`);
  for (const n of [...new Set([10, 15, 20, 25, 30, o.n])].filter(n => n <= o.n).sort((x, y) => x - y)) {
    const t = blaetter.slice(0, n);
    console.log(`  ${String(n).padStart(3)} Schüler: ` + gz.map((g, d) => { const c = Array.from({length: g}, (_, i) => t.filter(x => x[d] === i).length), a = Math.min(...c), b = Math.max(...c); return a === b ? a : `${a}–${b}`; }).join(' | ') + `   Mehrfach: ${mehrfach(t)}`);
  }
}

module.exports = {reihenfolge, mehrfach, druckfolge, gruppe};
if (require.main === module) { process.umask(0o002); main(process.argv.slice(2)).catch(e => { console.error('Fehler: ' + e.message); process.exitCode = 1; }); }
