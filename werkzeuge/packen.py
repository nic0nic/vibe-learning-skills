#!/usr/bin/env python3
"""Packt jeden Skill als eigenes ZIP zum Hochladen in claude.ai.

  python3 werkzeuge/packen.py ZIELORDNER [Skill …]     (ohne Namen: alle)

Im ZIP liegt der Ordner des Skills mit SKILL.md. Prüft Name, Beschreibung und dass genannte Dateien vorhanden sind.
"""
import os, re, sys, zipfile
from pathlib import Path

os.umask(0o002)
REPO = Path(__file__).resolve().parent.parent


def packe(skill, ziel):
    t = (skill / "SKILL.md").read_text(encoding="utf-8")
    kopf = re.match(r"---\n(.*?)\n---\n", t, re.S)
    name = kopf and re.search(r"^name:\s*[\"']?([a-z0-9-]+)", kopf[1], re.M)
    text = kopf and re.search(r"^description:\s*(.+)$", kopf[1], re.M)
    if not name or name[1] != skill.name or not text:
        raise SystemExit(f"{skill.name}: Kopf von SKILL.md unvollständig oder name ≠ Ordner")
    if len(text[1].strip(" '\"")) > 1024:
        raise SystemExit(f"{skill.name}: description ist länger als 1024 Zeichen")
    fehlt = [p for p in set(re.findall(r"(?<![\w/>-])((?:references|scripts|assets)/[\w./-]+\.\w+)", t)) if not (skill / p).exists() and not list(REPO.glob("*/" + p))]    # auch Verweise auf andere Skills
    # git-ignorierte Dateien (Volltexte der Prüfungen) kommen nur mit, wenn sie hier liegen
    dateien = [f for f in sorted(skill.rglob("*")) if f.is_file() and "__pycache__" not in f.parts and f.suffix != ".pyc"]
    aus = ziel / f"{skill.name}.zip"
    with zipfile.ZipFile(aus, "w", zipfile.ZIP_DEFLATED) as z:
        for f in dateien:
            z.write(f, f.relative_to(skill.parent))
    print(f"{aus.name}: {len(dateien)} Dateien" + (f"  ! genannt, aber nicht vorhanden: {', '.join(sorted(fehlt))}" if fehlt else ""))


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    ziel = Path(sys.argv[1])
    ziel.mkdir(parents=True, exist_ok=True)
    namen = sys.argv[2:] or sorted(d.parent.name for d in REPO.glob("*/SKILL.md"))
    for n in namen:
        packe(Path(n) if "/" in n else REPO / n, ziel)


if __name__ == "__main__":
    main()
