#!/usr/bin/env python3
"""Baut aus einer Begriffsliste (Markdown) die Auswahlseite und auf Wunsch fertige Hefte.

  python3 baue.py begriffe.md                        → begriffe.html (Auswahlseite, eine Datei)
  python3 baue.py begriffe.md --pdf                  → dazu pdf/…pdf und html/…html mit allen Teilen
  python3 baue.py begriffe.md --pdf --auswahl "Unit 3, Unit 4" --leer Deutsch --kompakt

  --auswahl A, B   nur diese Teile (Nummer vor dem Titel) oder ganze Gruppen (Anfang der ##-Überschrift)
  --leer A, B      Spalten zum Ausfüllen leer lassen (dazu entsteht eine Fassung mit Lösung)
  --weg A, B       Spalten weglassen        --kern        nur Kernbegriffe
  --kompakt        zweispaltig, kleine Schrift
  --neue-seite     jeder Teil auf neuer Seite   --ohne-kopf   keine Zeile Name/Klasse/Datum
  --untertitel T   statt des Namens der Auswahl
  -o ORDNER        Zielordner (Standard: neben der .md)

Chromium/Chrome wird nur für --pdf gebraucht (Pfad notfalls mit CHROMIUM=… angeben).
"""
import argparse, html as H, json, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path

os.umask(0o002)
VORLAGE = Path(__file__).resolve().parent.parent / "assets" / "vorlage.html"
SCHLUESSEL = {"fach", "kurz", "titel", "einheit", "hinweis", "verweis", "pruefung", "fundstellen", "leer", "weg"}


def liste(s):
    return [x.strip() for x in (s or "").split(",") if x.strip()]


def lesen(datei):
    text = datei.read_text(encoding="utf-8").replace("\r\n", "\n").strip()
    v = {}
    m = re.match(r"---\n(.*?)\n---\n", text, re.S)
    if m:
        for z in m[1].split("\n"):
            if not z.strip():
                continue
            k, trenn, w = z.partition(":")
            if not trenn or k.strip() not in SCHLUESSEL:
                raise SystemExit(f"Vorspann: „{z}“ unbekannt. Möglich: {', '.join(sorted(SCHLUESSEL))}")
            v[k.strip()] = w.strip()
        text = text[m.end():].strip()
    if "</script" in text.lower():
        raise SystemExit("Das Markdown darf kein „</script“ enthalten.")
    if not v.get("fach"):
        raise SystemExit("Im Vorspann fehlt „fach:“ (siehe references/begriffsliste.md).")
    eins, _, mehr = v.get("einheit", "Kapitel").partition("|")
    kurz = v.get("kurz", v["fach"])
    fach = {"kurz": kurz, "lang": v["fach"], "titel": v.get("titel", "Vokabelheft"), "einheit": eins.strip(),
            "einheitMz": mehr.strip() or eins.strip(), "speicher": re.sub(r"\W+", "-", kurz.lower()).strip("-") + "-vokabelheft:",
            "hinweis": v.get("hinweis", ""), "verweis": v.get("verweis", ""), "pruefung": v.get("pruefung", "Prüfungen"),
            "fundstellen": v.get("fundstellen", ""), "leer": liste(v.get("leer")), "weg": liste(v.get("weg"))}
    return text, fach


def pruefe(text):
    """Spaltenzahl, Nummern und doppelte Stichwörter; meldet nur, ändert nichts."""
    spalten, teil, nr, da, n, fehler = None, "", 0, set(), 0, []
    for i, z in enumerate(text.split("\n"), 1):
        if z.startswith("#"):
            teil, spalten, nr, da = z.lstrip("# "), None, 0, set()
        elif z.startswith("|"):
            c = [x.strip() for x in re.split(r"(?<!\\)\|", z.strip())[1:-1]]
            if c and c[0] == "#":
                spalten = c
            elif spalten and c and c[0].isdigit():
                n, nr = n + 1, nr + 1
                if len(c) != len(spalten):
                    fehler.append(f"{teil}, Nr. {c[0]}: {len(c)} statt {len(spalten)} Spalten")
                elif int(c[0]) != nr:
                    fehler.append(f"{teil}: Nr. {c[0]} statt {nr}")
                if len(c) > 1 and c[1] in da:
                    fehler.append(f"{teil}: „{c[1]}“ steht doppelt")
                da.add(c[1] if len(c) > 1 else "")
    if not n:
        raise SystemExit("Keine Einträge gefunden. Tabellenkopf muss mit „| # |“ beginnen.")
    return n, fehler


def chromium():
    for c in [os.environ.get("CHROMIUM"), "chromium", "chromium-browser", "google-chrome", "google-chrome-stable", "chrome"]:
        if c and (shutil.which(c) or Path(c).exists()):
            return c
    raise SystemExit("Chromium/Chrome nicht gefunden (Pfad mit CHROMIUM=… angeben).")


def chrom(*args):
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as p:
        kern = ["--no-sandbox"] if hasattr(os, "geteuid") and os.geteuid() == 0 else []
        return subprocess.run([chromium(), "--headless", "--disable-gpu", f"--user-data-dir={p}", *kern, *args],
                              capture_output=True, text=True, encoding="utf-8", timeout=120).stdout


def heft(seite, a, loesung):
    """Lässt die Auswahlseite selbst exportieren: gleiche Ausgabe wie im Browser. → (Dateiname, HTML)"""
    e = {"auswahl": liste(a.auswahl), "leer": [] if loesung else liste(a.leer), "weg": liste(a.weg), "kern": a.kern, "kompakt": a.kompakt,
         "neu": a.neue_seite, "kopf": not a.ohne_kopf, "unter": a.untertitel or "", "fest": a.leer is not None or loesung}
    js = """<script>(() => { const E = %s, fehler = [];
      const ids = E.auswahl.length ? E.auswahl.flatMap(x => { const m = MODULE.filter(m => m.id === x), g = GRUPPEN.filter(g => g.name === x || g.name.startsWith(x + ":") || g.name.startsWith(x + " "));
        const l = m.length ? m : g.flatMap(g => g.module); if (!l.length) fehler.push("Auswahl „" + x + "“ gibt es nicht. Teile: " + MODULE.map(m => m.id || m.titel).join(", ")); return l.map(m => m.id); }) : MODULE.map(m => m.id);
      gewaehlteIds = [...new Set(ids)];
      const sp = [WORT, ...EXTRA];
      [...E.leer, ...E.weg].forEach(s => { if (!sp.includes(s)) fehler.push("Spalte „" + s + "“ gibt es nicht. Spalten: " + sp.join(", ")); });
      sp.forEach((s, k) => { const el = $("sp" + k); if (E.fest && el.value === "leer") el.value = "zeigen"; if (E.leer.includes(s)) el.value = "leer"; if (E.weg.includes(s)) el.value = "weg"; });
      if (E.kern) gewaehlteModule().forEach(m => m.zeilen.forEach(z => { if (!z.kern) abwahlVon(m).add(z.wort); }));
      $("optLayout").value = E.kompakt ? "kompakt" : "normal"; $("optSeiten").value = E.neu ? "neu" : "fort"; $("optKopf").value = E.kopf ? "ja" : "nein"; $("optTitel").value = E.unter;
      const hatLeer = sp.some((s, k) => $("sp" + k).value === "leer");
      const aus = JSON.stringify({ fehler, name: dateiName("x").slice(0, -2), html: exportHtml(), leer: hatLeer });
      document.body.innerHTML = ""; const t = document.createElement("pre"); t.id = "ausgabe"; t.textContent = aus; document.body.appendChild(t); })()</script></body>""" % json.dumps(e, ensure_ascii=False).replace("<", "\\u003c")
    with tempfile.TemporaryDirectory() as d:
        f = Path(d) / "seite.html"
        i = seite.rindex("</body>")
        f.write_text(seite[:i] + js + seite[i + 7:], encoding="utf-8")
        dom = chrom("--dump-dom", f.as_uri())
    m = re.search(r'<pre id="ausgabe">(.*?)</pre>', dom, re.S)
    if not m:
        raise SystemExit("Der Export im Browser ist fehlgeschlagen.")
    r = json.loads(H.unescape(m[1]))
    if r["fehler"]:
        raise SystemExit("\n".join(r["fehler"]))
    return r


def main():
    if len(sys.argv) == 1:
        raise SystemExit(__doc__)
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("md")
    for o in ("--pdf", "--kern", "--kompakt", "--neue-seite", "--ohne-kopf"):
        p.add_argument(o, action="store_true")
    for o in ("--auswahl", "--leer", "--weg", "--untertitel"):
        p.add_argument(o)
    p.add_argument("-o", dest="ordner")
    a = p.parse_args()
    md = Path(a.md)
    text, fach = lesen(md)
    n, fehler = pruefe(text)
    seite = VORLAGE.read_text(encoding="utf-8").replace("@@FACH@@", json.dumps(fach, ensure_ascii=False).replace("<", "\\u003c")).replace("@@MD@@", text)
    ziel = Path(a.ordner) if a.ordner else md.parent
    ziel.mkdir(parents=True, exist_ok=True)
    aus = ziel / (md.stem + ".html")
    aus.write_text(seite, encoding="utf-8")
    print(f"{aus}: {n} Einträge" + "".join("\n  ! " + f for f in fehler))
    if not a.pdf:
        return
    fassungen = [heft(seite, a, False)]
    if fassungen[0]["leer"]:
        r = heft(seite, a, True)
        fassungen.append({**r, "name": r["name"] + "_Loesung"})
    for r in fassungen:
        for art in ("html", "pdf"):
            (ziel / art).mkdir(exist_ok=True)
        h, q = ziel / "html" / (r["name"] + ".html"), ziel / "pdf" / (r["name"] + ".pdf")
        h.write_text(r["html"], encoding="utf-8")
        q.unlink(missing_ok=True)
        chrom("--no-pdf-header-footer", f"--print-to-pdf={q.resolve()}", h.resolve().as_uri())
        if not q.exists():
            raise SystemExit(f"{q} wurde nicht erzeugt.")
        print(q)


if __name__ == "__main__":
    main()
