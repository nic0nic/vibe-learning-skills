---
name: html-arbeitsblatt
description: 'Erstellt druckfertige Unterrichtsblätter (A4/A5, schwarz-weiß, HTML + PDF, mit Lösung) aus kurzem Markdown: Arbeitsblatt, Merkblatt, Zusammenfassung, Übungsblatt mit Kästchen oder Linien, Übungsblatt als reine Angabe, Info- und Anleitungsblatt, jedes Fach. IMMER nutzen, wenn eine Lehrkraft ein Blatt, einen Merkzettel, eine Übersicht oder eine Übung zum Ausdrucken will, auch ohne das Wort HTML. Technisches Fundament für selbstlernheft-html (mehrere Kapitel mit Lösungsblättern), gruppen-arbeitsblaetter (Gruppenvarianten) und BwR-Blätter; nicht für Leistungsnachweise in Typora (typora-arbeitsblatt-layout).'
---

# Arbeitsblätter aus Markdown

Claude schreibt **nur Markdown**. Layout, Seitenumbruch, Lösung und PDF macht `scripts/blatt.js`. Kein eigenes CSS, kein Python-Generator, kein HTML-Gerüst.

## Blattart

Der Auftrag im Chat hat immer Vorrang. Sonst gilt:

| Blattart | Inhalt | Platz auf dem Blatt |
|---|---|---|
| **Zusammenfassung** | fertiger Text, Schaubilder, ausgefüllte Merkkästen | keine Lücken, keine Aufgaben |
| **Merkblatt** | kurze Info, Merkkästen mit Lücken (auf Ansage ohne Lücken) | nur die Lücken |
| **Arbeitsblatt** | Info, Material, Merkkasten, Aufgaben | `[[linien n]]` / `[[karo n]]` unter den Aufgaben |
| **Übungsblatt mit Platz** | Material und Aufgaben | Kästchen zum Rechnen, Linien zum Schreiben |
| **Übungsblatt mit Rätseln** | Kreuzworträtsel, Suchsel, Zuordnen, Lückentext … (`references/aufgabentypen.md`) | direkt auf dem Blatt |
| **Übungsblatt als Angabe** | nur Material und Aufgaben | keiner, Bearbeitung im Heft |

**Zwischenformen nur, wenn es im Chat steht** (z. B. Angabe, aber Aufgabe 2 mit leeren T-Konten auf dem Blatt). Platz wird je Aufgabe gesetzt, das geht also einfach. Nicht von sich aus mischen und nicht danach fragen.

## Aussehen (Skin)

**Ohne Angabe gilt das Standard-Aussehen. Nie von sich aus einen Skin setzen**, nur wenn die Lehrkraft einen nennt oder ein Aussehen beschreibt, das klar zu einem passt:

| `skin:` | Aussehen | passt für |
|---|---|---|
| (keiner) | Standard | alles |
| `lehrbuch` | Serifenschrift, Buchsatz-Tabellen, ruhig | Zusammenfassungen, Merkblätter, viel Text |
| `klar` | modern, viel Weißraum, Nummern in eigener Spalte | Klasse 9/10, Prüfungsvorbereitung |
| `freundlich` | runde Kästen mit Symbolen, größere Schrift | Klasse 5–7, Förderunterricht |
| `technik` | Terminal-Titel, Reiter, Monospace | IT |
| `klassik_ab` (auch „Klassik AB“, „Klassik Arbeitsblatt“) | wie die bekannten AK-Bikes-Arbeitsblätter: Seitenrahmen, grauer Namensbalken, Titel in Plakatschrift, Blocksatz, Situationskästen | BwR, wenn dieser Look gewünscht ist |

Der Skin ändert nur das Aussehen: gleiches Markdown, gleiche Linienabstände, Lösung blau.

## Ablauf

1. **Inhalt klären**, nur was fehlt und sich nicht vernünftig annehmen lässt.
2. Beim ersten Blatt einer Sitzung `references/markdown.md` (Schreibweise) und `references/gestaltung.md` (Regeln der Lehrkraft) lesen. Für Ankreuzen, Richtig/falsch, Fehlertext, Zuordnen, Sortieren, Reihenfolge, Lückentext mit Wortspeicher, Markieren, Kreuzworträtsel, Suchsel, Silbenrätsel, Lernkarten und Bild beschriften gibt es fertige Aufgabentypen (` ```ankreuzen ` …): `references/aufgabentypen.md`.
3. `<Name>/<Name>.md` schreiben, Schaubilder als `bilder/*.svg`. Zahlen nachrechnen.
4. Bauen: `node <skill>/scripts/blatt.js <Name>/<Name>.md --vorschau`
5. **Prüfen:** Überlauf muss „keiner“ sein. Die PNG aus `vorschau/` ansehen (Lösung genügt meist, sie enthält alles): Umbrüche, fast leere letzte Seite, abgeschnittene Grafiken. Danach `vorschau/` löschen.
6. Pfade nennen. Änderungen immer in der `.md`, dann neu bauen.

```
<Name>/
├─ <Name>.md            Quelle
├─ bilder/              nur bei Bedarf
├─ html/<Name>.html     dazu <Name>_Loesung.html   (in sich geschlossen, auch verschickbar)
└─ pdf/<Name>.pdf       dazu <Name>_Loesung.pdf
```

Ohne Lücken und Lösungen entsteht keine Lösungsdatei.

## Beispiel

```markdown
---
fach: IT · Passwörter
nummern: nein
---
# Sichere Passwörter

Viele Konten werden geknackt, weil das Passwort zu **kurz** ist.

> [!MERKE] Gutes Passwort
> Mindestens [[12|20mm]] Zeichen, für jedes Konto ein [[eigenes|30mm]] Passwort.

> [!AUFGABEN]
> 1. Nenne zwei Gründe, warum „Sommer2024“ unsicher ist.
>    [[linien 3]]
>    Lösung: Wort aus dem Wörterbuch; leicht zu erratende Jahreszahl
> 2. Berechne die Zahl der Möglichkeiten bei 4 Ziffern.
>    [[karo 4]]
>    Lösung: 10^4 = 10.000
```

## Optionen von `blatt.js`

| Option | Wirkung |
|---|---|
| `--format a5` | A5 statt A4 (oder `format: a5` im Vorspann) |
| `--bogen 2` / `--bogen 4` | zusätzlich 2 bzw. 4 Seiten auf einem A4-Blatt |
| `--nur schueler` / `--nur loesung` | nur eine Fassung |
| `--heft` | zusätzlich Lösungsblätter L1…Ln (Skill `selbstlernheft-html`) |
| `--vorschau` | PNG je Seite |
| `--kein-pdf` | nur HTML |
| `--skin NAME` | Aussehen `lehrbuch`, `klar`, `freundlich`, `technik`, `klassik_ab` (auch `skin:` im Vorspann), siehe unten |
| `--nacheinander` | Fassungen nacheinander bauen (schwacher Rechner) |
| `-o ORDNER` | anderer Zielordner |

Mehrere `.md` in einem Aufruf werden gleichzeitig gebaut. Nötig: Node ab 18 und Chromium/Chrome (`CHROMIUM=Pfad`, falls nicht gefunden), für die Vorschau `pdftoppm`.

## Zusammenspiel

- **BwR** (Beleg, Buchungssatz, T-Konto, Bilanz, Kalkulation): Skill `bwr-ressourcen` laden. `blatt.js` findet ihn selbst; liegt er woanders, `--mit <bwr-ressourcen>/scripts/bausteine.js`.
- **Heft mit mehreren Kapiteln:** `selbstlernheft-html`. **Gruppenvarianten:** `gruppen-arbeitsblaetter`. **Begriffslisten:** `vokabelheft`.
- `assets/arbeitsblatt.js` ist eine Kopie aus vibe learning (Seite „Markdown → Arbeitsblatt“) und wird nur dort geändert. Die Lehrkraft kann jede `.md` auch dort einfügen und weiterbearbeiten; BwR-Blöcke und lokale Bilder setzt nur `blatt.js` ein.
