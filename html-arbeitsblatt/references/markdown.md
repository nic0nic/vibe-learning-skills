# Schreibweise

## Vorspann (alles optional)

```
---
fach: BwR 9 · Finanzierung      kleine Zeile über dem Titel
fuss: Fußzeile links            Standard: Titel
kopf: nein                      ohne Name/Klasse/Datum
nummern: nein                   Kapitel ohne Nummernkreis (kurze Blätter)
format: a5                      Standard a4
logo: bilder/logo.svg           rechts neben dem Titel
skin: klar                      Aussehen: lehrbuch, klar, freundlich, technik, arbeitsblatt (ohne Angabe Standard)
---
```

## Gliederung und Text

| Markdown | Ergebnis |
|---|---|
| `# Titel` | Kopfzeile und Überschrift |
| `## Kapitel`, `### Zwischentitel` | nummeriertes Kapitel bzw. Zwischenüberschrift |
| `## Titel {neue-seite}` | Kapitel beginnt auf neuer Seite |
| `---` (eigene Zeile) | Seitenumbruch |
| normaler Text, Listen, Tabellen | Infotext mit Linie links |
| `**fett**`, `*kursiv*`, `` `Code` `` | wie gewohnt |
| `\frac{Zähler}{Nenner}` | Bruch, auch in Lücken |

## Kästen

`> [!TYP|Attribut|Attribut] Titel`, Inhalt in den folgenden `>`-Zeilen.

| TYP | Zweck |
|---|---|
| `MERKE` / `UEBERBLICK` | gerahmter Merkteil; „ergänze die Lücken“ erscheint nur, wenn Lücken darin sind |
| `AUFGABEN` | nummerierte Aufgaben mit Lösungen |
| `MATERIAL` | Beleg, Tabelle, Text als Grundlage |
| `ALLTAG` / `BEISPIEL` | Kasten „Alltagsbezug“: Vergleich aus dem Alltag der Schüler / sonstiges Beispiel |
| `FORMEL` | hervorgehobene Formel |
| `HINWEIS`, `AUFTRAG`, `INFO` | Hinweis, Szenario, Infotext |
| `PLAN`, `LEGENDE`, `CHECK` | Arbeitsplan, Legende, „Vergleiche mit Ln“ (nur Hefte) |
| `HTML` | Inhalt unverändert als HTML |
| anderes Wort | grauer Kasten mit diesem Namen |

Attribute: `2spaltig`, `zusammen` (nie trennen), `neue-seite`, `nr=3` (Lösungsblatt), `klasse=schmal` (Tabellen nur so breit wie nötig), `klasse=steckbrief` (zweispaltige Tabelle als Steckbrief), `stil=…` (CSS, nur im Notfall). Eine Zeile `|||` trennt zwei feste Spalten.

## Lücken und Schreibplatz

| Markdown | Schüler | Lösung |
|---|---|---|
| `[[Antwort]]`, `[[Antwort\|30mm]]` | leere Linie (Breite angeben, Handschrift braucht Platz) | Antwort blau |
| `[[linien 3]]` (eigene Zeile) | 3 Schreiblinien | Lösung auf den Linien |
| `[[karo 4]]` (eigene Zeile) | 4 Zeilen Kästchen | Lösung auf den Kästchen |
| `Lösung: …` in einer Aufgabe | nichts | Lösung blau |

Die Lösungstexte stehen in der Schülerfassung auch nicht versteckt, sie kann also digital verteilt werden.

## Aufgaben

```
> [!AUFGABEN]
> 1. Aufgabentext
>    [[karo 4]]
>    Lösung: erste Zeile\
>    zweite Zeile
> 2. Ohne Platz (Heft)
>    Lösung: …
```

Einrückung: drei Leerzeichen nach `>`. Unteraufgaben, Tabellen, Bilder und Blöcke stehen ebenso eingerückt. `\` am Zeilenende ist ein Zeilenumbruch. Beginnt die Liste mit `3.`, wird ab 3 gezählt. In nummerierten Kapiteln heißen die Aufgaben 2.1, 2.2 …

## Aufgabentypen

Codeblock mit Typname, Optionen dahinter: ` ```ankreuzen `, ` ```richtigfalsch `, ` ```verbessern `, ` ```zuordnen `, ` ```sortieren `, ` ```reihenfolge `, ` ```lueckentext `, ` ```markieren `, ` ```kreuzwort `, ` ```suchsel `, ` ```silbenraetsel `, ` ```karteikarten `, ` ```beschriften `. Schreibweise und Beispiele: `references/aufgabentypen.md`. In Aufgaben eingerückt wie der Aufgabentext (drei Leerzeichen nach `>`).

## Bilder und eigenes HTML

- `![Text|60%](bilder/ablauf.svg)`: Breite in %, mm oder cm. PNG, JPG und SVG werden eingebettet. Fehlt die Datei, bricht der Bau ab.
- **Schaubilder als eigene `.svg`-Datei** ist der Standard. Breite 620 Einheiten ≈ ganze Seite, Schrift 11–15. Text, der nur in der Lösung stehen soll: `class="lsg"` am `<text>` oder `<g>`. Elemente nur für die Lösung: `class="nur-lsg"`.
- `scripts/svg_kit.py` liefert Kasten, Pfeil, Säulen, Zeitstrahl in Schwarz-Weiß:
  `python3 -c "import sys; sys.path.insert(0,'<skill>/scripts'); from svg_kit import *; open('bilder/a.svg','w').write(svg(box(20,20,200,60,'A')+pfeil(222,50,398,50,'liefert')+box(400,20,200,60,'B'),620,100))"`
- Direktes HTML (Zeile beginnt mit `<div`, `<table`, `<svg` …) läuft bis zur nächsten Leerzeile, auch in Kästen. Lücke darin: `<span class="a">Lösung</span>`. Nur für Sonderfälle.

## Verweise

`[[seite 2]]` ist die Seitenzahl von Kapitel 2, `[[seite .bilz]]` die des ersten Elements mit diesem CSS-Selektor.
