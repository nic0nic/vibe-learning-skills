---
name: selbstlernheft-html
description: 'Erstellt druckfertige Selbstlernhefte (A4, HTML + PDF) mit mehreren Kapiteln zum selbstständigen Erarbeiten: Szenario mit Auftrag, Arbeitsplan, Infotexte, Alltagsvergleiche, s/w-Grafiken, Überblickskästen zum Ergänzen, Aufgaben fürs Blockblatt und nummerierte Lösungsblätter L1…Ln zum Auslegen. Nutzen, wenn eine Lehrkraft ein Heft, Arbeitsheft, Lernheft oder eine Sequenz zur Selbsterarbeitung möchte. Für einzelne Blätter (Merkblatt, Zusammenfassung, Arbeitsblatt, Übung) stattdessen html-arbeitsblatt.'
---

# Selbstlernheft

**Zuerst den Skill `html-arbeitsblatt` laden.** Er enthält Schreibweise, Gestaltungsregeln und das Bauskript. Hier stehen nur die Regeln, die ein Heft ausmachen. Für BwR-Belege, Buchungssätze und Bilanzen dazu `bwr-ressourcen`.

Aus **einer** Markdown-Datei entstehen Schülerheft, Lehrkraftfassung (Lösungen blau) und **Lösungsblätter L1…Ln** (je Kapitel ein Blatt, große Nummer oben rechts) zum Auslegen im Klassenzimmer.

## Ablauf

1. **Klären**, nur was fehlt: Fach und Jahrgangsstufe, Thema mit Lehrplanbezug, was ausdrücklich *nicht* selbst erarbeitet wird, Unternehmen oder Szenario, Zahl der Kapitel.
2. **Fachlich vorbereiten:** BwR-Aufgaben mit `bwr-aufgabenstellungen-afb`, Konventionen nach `bwr-uebungsaufgaben`. Keine Punkte im Heft. Vorlagen der Lehrkraft inhaltlich nutzen, Thesen kritisch prüfen und Abweichungen in der Antwort begründen. Alle Zahlen nachrechnen.
3. **Schreiben:** `references/vorlage.md` nach `<Titel>/<Titel>.md` kopieren und füllen. Grafiken als `bilder/*.svg`.
4. **Bauen:** `node <html-arbeitsblatt>/scripts/blatt.js <Titel>/<Titel>.md --heft --vorschau`
5. **Prüfen:** Überlauf „keiner“, dann die Vorschaubilder ansehen (Lücken, Grafiken, Umbrüche, halb leere Seiten).
6. **Ausliefern:** zuerst die Lehrkraftfassung zur Durchsicht, nach Freigabe alles. Auf Wunsch `html/` und `pdf/` als ZIP.

## Kapitelaufbau

| Teil | Block | Regel |
|---|---|---|
| Titelseite | `# Titel`, `[!AUFTRAG]`, Steckbrief, `[!PLAN]`, `[!LEGENDE]` | Szenario: Eine bekannte Person bittet um Rat, am Ende steht eine Beratungs-E-Mail. Arbeitsplan mit Seite und Lösungsblatt entsteht automatisch |
| Einstieg | `[!ALLTAG]` oder `[!BEISPIEL]` | „Alltag“ nur bei echtem Bezug zum Leben der Schüler |
| Information | Text, bei langen Abschnitten `[!INFO\|2spaltig]` | kurz, mit Grafik, wo sie hilft |
| Grafik | `![…](bilder/x.svg)` | Abläufe, Bilanzen, Verläufe, Vergleiche |
| Merkteil | `[!UEBERBLICK]` | eingerahmt, mit Lücken. Zusammengehöriges in einer Zeile halten |
| Material | `[!MATERIAL]` | Bilanz, Rechnung, Tilgungsplan |
| Aufgaben | `[!AUFGABEN]` | Bearbeitung auf dem **Blockblatt**: kein Platz im Heft, nur `Lösung:`. Ausnahme: erste Berechnung direkt beim Merkteil, dann `[[karo n]]` |
| Abschluss | `[!CHECK]` | „Vergleiche jetzt mit Lösungsblatt Ln“ am Ende jedes Kapitels |

- Auf ein Lösungsblatt kommen automatisch alle Überblickskästen und Aufgaben des Kapitels. Abweichend zuordnen mit `nr=3`.
- Kapitel laufen fortlaufend. Neue Seite nur gezielt mit `{neue-seite}`.
- Erklärung und zugehörige Aufgabe zusammenhalten. Lieber weniger Seiten.
- Teile, die noch nicht gebraucht werden, als eigene `.md` (z. B. `<Titel>_Ergaenzung.md`).

## Alte Python-Fassung

`scripts/heft_lib.py`, `paginate.py`, `pruefen.py`, `export.py`, `svg_kit.py`, `assets/style.css` und `references/vorlage_inhalt.py` bleiben nur, damit vorhandene `*_inhalt.py` weiterlaufen. **Neue Hefte nicht damit bauen.** `references/beispiel_finanzierung/` ist ein vollständiges Heft (BwR 9) als Ideen- und Formulierungsquelle.
