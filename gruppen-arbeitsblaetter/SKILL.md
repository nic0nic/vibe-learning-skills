---
name: gruppen-arbeitsblaetter
description: 'Arbeitsblätter mit Gruppenvarianten (Gruppe 1–6, A–C, i–iii …) als fertiges Druck-PDF: Beim Austeilen des Stapels entstehen bei jeder Schülerzahl automatisch gleich große, wechselnde Gruppen. Nutzen für Gruppenarbeit, Gruppenpuzzle, Expertengruppen, arbeitsteilige Aufträge oder wenn Blätter die Gruppeneinteilung gleich mitliefern sollen.'
---

# Gruppen-Arbeitsblätter

**Zuerst den Skill `html-arbeitsblatt` laden** (Schreibweise und Gestaltung der Seiten).

Jeder Schüler bekommt ein Blatt mit ein bis vier A5-Seiten. Jede Seite gehört zu einer anderen Gruppierung (z. B. vorne Gruppe 1–6, hinten Gruppe A–C). Die Lehrkraft druckt so viele Blätter, wie Schüler da sind, und teilt den Stapel aus. Bei jeder Schülerzahl sind die Gruppen gleich groß (±1) und möglichst wenige Schüler sitzen in mehreren Phasen zusammen.

## Ablauf

1. **Klären**, nur falls nicht aus dem Chat ersichtlich: Wie viele Gruppierungen (= Seiten) gibt es und wie viele Gruppen je Seite? Nach der Schülerzahl nicht fragen: Es werden immer **36 Blätter** erzeugt. Die Datei ist so für jede Klasse und in anderen Jahren verwendbar, die Lehrkraft stellt am Drucker nur die Zahl der Seiten ein (Tabelle unter „Druck“). `-n` nur, wenn im Chat eine andere Zahl verlangt wird.
2. **Einzelseiten schreiben:** `<Name>/einzelseiten/`, eine `.md` je Gruppe. Die Art des Präfixes bestimmt die Seite:

   | Seite | Präfix | Beispiel |
   |---|---|---|
   | 1 | Zahlen | `1_ziele.md`, `2_kosten.md` |
   | 2 | Großbuchstaben | `A_vergleich.md`, `B_…` |
   | 3 | römisch, klein | `i_…`, `ii_…` |
   | 4 | binär, mindestens 3 Stellen | `001_…`, `010_…` |

3. **Durchsicht:** `node <skill>/scripts/gruppen.js <Name> --einzelseiten` erzeugt jede Seite einmal und die Lösungen. PDF als Bild ansehen und der Lehrkraft zeigen.
4. **Nach Zustimmung:** `node <skill>/scripts/gruppen.js <Name>` → `pdf/<Name>_gesamt_36.pdf`, fertig angeordnet zum Drucken. Bricht ab, wenn eine Einzelseite nicht auf eine A5-Seite passt; dann den Text kürzen.
5. Druckhinweise und Gruppengrößen aus der Ausgabe weitergeben. Vor dem Klassensatz einen **Probedruck von 2 Blättern** empfehlen. Passen die Rückseiten nicht, mit `--lange-kante` neu erzeugen.

## Gestaltung der Einzelseiten

- Alle Varianten einer Seite haben denselben Aufbau und denselben Arbeitsauftrag, nur der Inhalt wechselt.
- „Gruppe 2“ setzt das Skript oben rechts ein. Nicht selbst schreiben.
- Umfang auf A5: etwa 150–250 Wörter, Arbeitsauftrag und Schreibfeld.
- Stellen, aus denen die Schüler die Lösung ableiten, **fett** setzen.
- Name/Klasse/Datum nur auf Seite 1, auf den anderen Seiten `kopf: nein`.

```markdown
---
fach: BwR 9
nummern: nein
---
# Angebot prüfen

> [!AUFGABEN] Arbeitsauftrag
> 1. Lies den Text zu deinem Angebot.
> 2. Notiere den Einstandspreis und zwei weitere Vorteile.

Die Rohrwerk Altmühl GmbH bietet Rahmen für **85,00 €** an und gewährt **10 % Rabatt** …

> [!MERKE] Ergebnis
> Einstandspreis: [[76,50 €|40mm]]
>
> [[linien 3]]
```

## Druck

Das Skript wählt nach der Seitenzahl je Schüler. Immer „Tatsächliche Größe“ (100 %) drucken, nicht „2 Seiten pro Blatt“.

| Seiten je Schüler | Druck | PDF-Seiten für N Schüler |
|---|---|---|
| 1 | A4 einseitig, in der Mitte schneiden | N : 2, aufgerundet |
| 2 | A4 doppelseitig, **kurze Kante**, in der Mitte schneiden | N (ungerade: +1) |
| 3–4 | A4 doppelseitig, ein A4-Blatt je Schüler | N × 2 |
| mit `--a5` | direkt auf A5-Papier | N × Seiten |

## Optionen

`-n 40` (andere Anzahl Blätter, Standard 36), `--a5`, `--lange-kante`, `--nummer` („Blatt k“ klein unten), `--ordner NAME`, `--skill PFAD` (falls `html-arbeitsblatt` nicht gefunden wird).
