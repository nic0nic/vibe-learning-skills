---
name: vokabelheft
description: 'Erstellt Vokabelhefte und Begriffshefte für jedes Fach: Fremdsprachen (Unit, Lektion), Fachbegriffe (Modul, Lernbereich, Kapitel), Glossare und Wortlisten. Ergebnis ist eine HTML-Seite, auf der die Lehrkraft Teile und Begriffe auswählt, Spalten zum Ausfüllen leert und exportiert, auf Wunsch auch direkt ein fertiges PDF mit Lösung. Nutzen bei „Vokabelheft“, „Vokabelliste“, „Begriffsliste“, „Glossar“ oder „wichtige Begriffe zu …“ zum Ausdrucken.'
---

# Vokabelheft

Claude schreibt eine Begriffsliste in Markdown, `scripts/baue.py` macht daraus das Heft. Kein eigenes HTML.

## Ablauf

1. **Muster kopieren:** `assets/muster_fachbegriffe.md` oder `assets/muster_fremdsprache.md`. Schreibweise: `references/begriffsliste.md`.
2. **Begriffe sammeln** aus Lehrplan, Buchseiten oder Material der Lehrkraft. Regeln unten.
3. **Bauen:** `python3 <skill>/scripts/baue.py "<Name>.md"` → `<Name>.html` mit Auswahl, Vorschau und Export. Meldet falsche Spaltenzahl, Nummern und doppelte Einträge.
4. **Fertiges Heft**, wenn ein Ausdruck verlangt ist: dazu `--pdf` → `html/` und `pdf/`. Mit leeren Spalten entsteht automatisch auch `…_Loesung`.
5. PDF als Bild ansehen, Pfade nennen. Geändert wird immer die `.md`.

| Option (mit `--pdf`) | Wirkung |
|---|---|
| `--auswahl "Unit 3, Unit 4"` | nur diese Teile oder Gruppen |
| `--leer Deutsch` | Spalte zum Ausfüllen leer, auch das Stichwort selbst |
| `--weg Beispielsatz` | Spalte weglassen |
| `--kern` | nur Kernbegriffe |
| `--kompakt` | zweispaltig, kleine Schrift |
| `--neue-seite`, `--ohne-kopf`, `--untertitel "…"` | Layout |

## Regeln für die Inhalte

- **Bedeutung** in einem kurzen Satz, auf dem Niveau der Jahrgangsstufe, ohne das Stichwort selbst zu wiederholen.
- **Fachbegriffe** nach Wichtigkeit ordnen, die wichtigsten als Kernbegriffe markieren. „verknüpft mit“ nennt Begriffe, die man zusammen lernt, mit `→ 2.1` auch aus anderen Teilen.
- **Fremdsprache** in der Reihenfolge des Buchs oder nach Wortfeld. Verben mit `(to)` und unregelmäßigen Formen, Nomen mit Artikel, wo die Sprache ihn braucht. Beispielsätze selbst schreiben, nicht aus dem Lehrwerk abschreiben.
- Wird das Stichwort abgefragt (`--leer Englisch`), den Beispielsatz weglassen: Er verrät die Lösung.
- Steht im Lehrplan „z. B.“, ist das eine Auswahl. Nicht jeden möglichen Begriff aufnehmen.
