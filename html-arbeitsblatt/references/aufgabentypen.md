# Aufgabentypen

Fertige Papierfassungen der Typen aus vibe learning. Schreibweise: Codeblock mit dem Typnamen, Optionen in derselben Zeile dahinter. Geht in Aufgaben (eingerückt wie der Aufgabentext), in Kästen und auf oberster Ebene. Die Aufgabenstellung (Operator) steht davor im Aufgabentext.

```
> [!AUFGABEN]
> 1. Kreuze die richtigen Aussagen an.
>    ```ankreuzen spalten=2
>    [x] Die Bilanz ist zweiseitig.
>    [ ] Aktiva sind Schulden.
>    ```
~~~

- **Lösung:** Kreuze, Buchstaben, Zahlen, Rätselbuchstaben und Markierungen erscheinen blau nur in der Lösung und im Lösungsblatt. Die Schülerfassung enthält sie auch nicht versteckt.
- **Gemischt** wird immer gleich (Startwert aus dem Blockinhalt). Schüler- und Lösungsblatt passen zusammen; wer eine andere Reihenfolge will, ändert den Text leicht.
- **Für alle Typen:** `hinweis="…"` setzt eine kleine kursive Zeile darüber.
- **Fehler** (falsche Schreibweise, unbekannte Option, Wort passt nicht ins Rätsel) stehen rot im Blatt; `blatt.js` bricht mit Zeilennummer ab.
- Andere Namen (` ```python `, ` ```text ` …) bleiben normaler Code, die BwR-Bausteine (` ```beleg ` …) bleiben unverändert.

## Übersicht

| Typ | Zeilen im Block | Optionen |
|---|---|---|
| `ankreuzen` | `[x] richtig`, `[ ] falsch` | `spalten=2` (1–4), `mischen`, `hinweis` (ohne Text: „Es können mehrere …“ bzw. „Kreuze die richtige …“) |
| `richtigfalsch` | `[x] Aussage`, `[ ] Aussage => Berichtigung` | `werte=ja/nein` (Spaltenköpfe), `verbessern` bzw. `verbessern=3` (Linien zum Berichtigen, sonst halb so viele wie Aussagen), `mischen` |
| `verbessern` | Text mit `{falsch\|richtig}`, `{zu viel\|}`, `{\|fehlt}` | `anzahl` (nennt die Zahl der Fehler), `linien=2`, `mono` (Code, Zeilen bleiben) |
| `zuordnen` | `links \| rechts`, Ablenker `\| nur rechts` | `mischen` (auch links) |
| `sortieren` | `Kategorie: Begriff, Begriff` (`;` trennt, wenn ein Begriff ein Komma hat) | `speicher=nein`, `zeilen=5` |
| `reihenfolge` | Schritte in der richtigen Folge | `spalten=2` |
| `lueckentext` | Text mit `[[Lücken]]` (Breite automatisch, `[[Wort\|30mm]]` geht) | `extra="Ablenker, Ablenker"`, `speicher=unten\|nein` |
| `markieren` | Text mit `[[Stelle]]`, zweite Art `[[…\|2]]`, dritte `[[…\|3]]` | `mono` |
| `kreuzwort` | `Wort \| Hinweis` | `loesungswort=BANK`, `breite=20` (Spalten), `laenge` (Buchstabenzahl hinter dem Hinweis) |
| `suchsel` | ein Wort je Zeile | `richtungen=waagrecht,senkrecht,diagonal,rueckwaerts` oder `alle`, `groesse=12` bzw. `14x10`, `liste=nein` |
| `silbenraetsel` | `Bi-lanz \| Hinweis` (Silben mit `-`, echter Bindestrich `\-`) | – |
| `karteikarten` | `Vorderseite \| Rückseite` | `spalten=1` (Standard 2), `leer` (Rückseite schreiben die Schüler) |
| `beschriften` | `x y \| Begriff` (x, y in % von links oben) | `bild=bilder/pc.svg` (Pflicht), `breite=60%`, `speicher`, `neben` |

Umlaute bleiben in Rätseln als Ä, Ö, Ü; ß wird SS, Leerzeichen und Bindestriche fallen weg.

## Beispiele

**ankreuzen** – Mehrfachauswahl mit Kästchen, Kreuz in der Lösung.
~~~
```ankreuzen spalten=2 hinweis
[x] Kasse
[ ] Darlehen
[x] Forderungen
[ ] Eigenkapital
```
~~~

**richtigfalsch** – Tabelle mit zwei Spalten zum Ankreuzen, auf Wunsch Linien für die Berichtigung (Nummer davor).
~~~
```richtigfalsch werte=wahr/falsch verbessern
[x] Das Eigenkapital steht auf der Passivseite.
[ ] Verbindlichkeiten sind Vermögen. => Verbindlichkeiten sind Fremdkapital.
```
~~~

**verbessern** – Schüler sehen nur den Fehlertext mit Platz über jeder Zeile; Lösung: Fehler blau durchgestrichen, Verbesserung darüber.
~~~
```verbessern anzahl
Die Bilanz stellt {Aufwand|Vermögen} und Kapital gegenüber. Links stehen die {Passiva|Aktiva}.
```
~~~

**zuordnen** – links nummeriert mit Kästchen, rechts gemischt mit Buchstaben.
~~~
```zuordnen
Aktiva | Mittelverwendung
Passiva | Mittelherkunft
| Mittel ohne Eigentümer
```
~~~

**sortieren** – Wortspeicher und Tabelle mit einer Spalte je Kategorie.
~~~
```sortieren
Anlagevermögen: Gebäude, Maschinen
Umlaufvermögen: Kasse, Forderungen, Vorräte
```
~~~

**reihenfolge** – gemischte Schritte mit Kästchen für die Nummer.
~~~
```reihenfolge
Inventur durchführen
Inventar aufstellen
Bilanz aufstellen
```
~~~

**lueckentext** – Wortspeicher aus allen Lückenwörtern (jedes Vorkommen einmal) plus Ablenker.
~~~
```lueckentext extra="Gewinn"
Links steht das [[Vermögen]], rechts das [[Kapital]].
```
~~~

**markieren** – Lösung unterstreicht blau: einfach, doppelt (`|2`), gestrichelt (`|3`).
~~~
```markieren
Die Firma besitzt ein [[Gebäude]] und hat ein [[Darlehen|2]] aufgenommen.
```
~~~

**kreuzwort** – Gitter entsteht automatisch (möglichst viele Kreuzungen, kompakt). Jedes Wort braucht einen gemeinsamen Buchstaben mit einem anderen.
~~~
```kreuzwort loesungswort=BANK
Bilanz | Gegenüberstellung von Vermögen und Kapital
Aktiva | linke Seite der Bilanz
Passiva | rechte Seite der Bilanz
Kasse | Bargeld im Unternehmen
```
~~~

**suchsel** – Buchstabengitter, Wortliste darunter; Lösung umrahmt die Wörter blau.
~~~
```suchsel richtungen=waagrecht,senkrecht,diagonal
Bilanz
Aktiva
Passiva
```
~~~

**silbenraetsel** – Silbenkasten (Großbuchstaben, gemischt), Hinweise mit Lücke.
~~~
```silbenraetsel
Bi-lanz | Gegenüberstellung von Vermögen und Kapital
In-ven-tur | körperliche Bestandsaufnahme
```
~~~

**karteikarten** – Faltkarten zum Ausschneiden (gestrichelt schneiden, in der Mitte falten). Auf oberster Ebene dürfen sie über mehrere Seiten laufen.
~~~
```karteikarten
Aktiva | Mittelverwendung
Passiva | Mittelherkunft
```
~~~

**beschriften** – nummerierte Punkte auf dem Bild, darunter (oder mit `neben` rechts) Linien mit Nummer.
~~~
```beschriften bild=bilder/pc.svg breite=55% speicher
40 50 | Monitor
82 45 | Gehäuse
```
~~~

## Hinweise

- Kreuzworträtsel mit mehr als 20 Wörtern oder sehr langen Wörtern werden breit; `breite=` begrenzt die Spalten (A4 Standard 24, A5 20). In `2spaltig`-Kästen wird das Gitter verkleinert.
- `sortieren` und `lueckentext` verraten über den Wortspeicher die Lösungswörter, das ist gewollt. Begriffe, die Schüler selbst finden sollen: `speicher=nein`.
- Die Webseite „Markdown → Arbeitsblatt“ bietet alle Typen unter „Aufgabentyp einfügen“ an. `beschriften` mit Dateipfad zeigt das Bild dort nicht, nur mit `blatt.js`.
- Ein vollständiges Beispiel: `assets/beispiel_aufgabentypen.md`.
