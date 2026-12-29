---
name: selbstlernheft-ablauf
description: 'Führt Schritt für Schritt vom Lehrplan zum freigegebenen Selbstlernheft, für jedes Fach: Rahmen klären, Konzept, Freigabe durch die Lehrkraft, Rohfassung eines ersten Teils in Markdown, Prüfung fachlich und aus Schülersicht, Rückmeldungen einarbeiten, freigeben und teilen. Nutzen, wenn eine Lehrkraft einen ganzen Lernbereich, ein Buch oder eine Heftreihe erstellen will, ein neues Fach beginnt, „wie gehe ich vor?“ fragt, einen eigenen Entwurf prüfen lassen oder Rückmeldungen zu einem Heft einarbeiten möchte. Schreibweise und Bau des Hefts stehen in selbstlernheft-html, einzelne Blätter in html-arbeitsblatt.'
---

# Vom Lehrplan zum fertigen Heft

Dieser Skill regelt nur die **Reihenfolge und wer entscheidet**. Wie ein Heft aufgebaut ist und gebaut wird, steht in `selbstlernheft-html` und `html-arbeitsblatt`. Beide vor Schritt 3 laden.

**Grundsatz:** Die KI schreibt und prüft, die Lehrkraft entscheidet. An zwei Stellen wird angehalten und auf sie gewartet: nach dem Konzept (Schritt 2) und nach dem ersten gebauten Teil (Schritt 5).

## Einstieg

Nicht immer bei Schritt 1 anfangen, sondern dort, wo die Lehrkraft steht:

| Sie bringt mit | Einstieg |
|---|---|
| nur ein Thema oder den Lehrplan | Schritt 1 |
| eine eigene Gliederung | Schritt 2: als Konzept ausarbeiten, ihre Reihenfolge behalten |
| einen selbst geschriebenen Text (Markdown, Word, PDF) | Schritt 3: nach Markdown übertragen, Wortlaut nicht umschreiben, dann Schritt 4 |
| Kommentare zu einem gebauten Heft | Schritt 5 |
| `STAND.md` aus einer früheren Sitzung | dort weiter, wo die Datei aufhört |

## Schritte

### 1 Rahmen klären

Nur fragen, was fehlt und sich nicht vernünftig annehmen lässt: Fach, Schulart, Jahrgangsstufe und Lernbereich, Lehrplantext, für wen und wo (selbstständig im Unterricht oder zu Hause), wie die Klasse an die Lösungen kommt (ausgelegte Lösungsblätter, iPad, eigene Datei), Umfang in Seiten oder Stunden, roter Faden (Person, Betrieb, Ort, Problem), was wegbleiben soll.

- Fehlt der Lehrplantext, darum bitten oder ihn auf der amtlichen Seite nachlesen. **Nicht aus dem Gedächtnis zitieren.**
- „z. B.“ im Lehrplan leitet eine Auswahl ein: wenige Beispiele nehmen und notieren, was wegfällt.
- Mitgegebenes Material dient nur der Orientierung. Keine Texte, Bilder oder Aufgaben daraus übernehmen, auch nicht leicht abgewandelt, außer sie stammen von der Lehrkraft selbst. Enthält es Daten von Schülerinnen und Schülern, nicht verwenden und darauf hinweisen.

### 2 Konzept schreiben, prüfen, vorlegen

`Konzept.md` nach `references/vorlagen.md` schreiben. Noch keine Heftseite.

1. Mindestens zwei Gliederungen vergleichen und eine begründet wählen.
2. Das Konzept einmal kritisieren lassen (siehe „Prüfen“) und berechtigte Punkte einarbeiten.
3. Der Lehrkraft **kurz** vorlegen: Tabelle der Abschnitte mit Ausgangsfrage und Seiten, was wegfällt, offene Fragen mit je einem Vorschlag.

**Halt: Ohne ihre Freigabe wird kein Heft geschrieben.**

### 3 Rohfassung: zuerst nur ein Teil

Einen Bereich mit wenigen Abschnitten vollständig schreiben: Erklärungen, Aufgaben, Hilfen, Lösungen. Erst wenn er abgenommen ist, folgt der Rest. So wird ein Irrtum nur einmal korrigiert.

- Quelle ist immer Markdown. Bauen mit `selbstlernheft-html`, danach Überlauf und Vorschaubilder prüfen.
- Alle Zahlen und Ergebnisse mit einem Skript nachrechnen, nicht im Kopf.

### 4 Prüfen

Wer geschrieben hat, prüft nicht selbst. Zwei getrennte Durchgänge mit den Aufträgen aus `references/vorlagen.md`:

- **Fachlich:** Fehler, Widersprüche, mehrdeutige Aufgaben, Lücken zum Lehrplan
- **Aus Schülersicht:** nur mit dem Heft, ohne Konzept und Vorwissen. Wo bleibt jemand hängen, der allein davorsitzt?

Mit Subagenten: je ein frischer Agent, sofern die Lehrkraft Agenten erlaubt hat. Ohne Subagenten (z. B. claude.ai): der Lehrkraft den fertigen Auftrag geben, den sie mit dem Heft in einen **neuen Chat** einfügt. Geht auch das nicht, selbst prüfen und offen sagen, dass es eine Selbstprüfung ist.

Die Prüfung ändert nichts, sie listet auf: Muss, Sollte, Kann, jeweils mit Stelle und Vorschlag. Danach einarbeiten, Abgelehntes kurz begründen. Höchstens zwei Runden.

### 5 Rückmeldung der Lehrkraft

Die Seite zum Durchsehen bauen und der Lehrkraft geben. Sie zeigt alle gebauten Hefte im Ordner, kommentiert wird direkt an der Stelle:

```
node <skill>/scripts/durchsicht.js bauen <Ordner des Hefts> "Titel"
```

Die Seite läuft per Doppelklick im Browser. Die Lehrkraft gibt ihre Kommentare mit „Kopieren“ in den Chat oder legt die gespeicherte `Feedback ….json` in den Ordner. Wer lieber das PDF liest, schickt Stichworte mit Aufgabennummer, das genügt auch. Dazu nennen, worauf es besonders ankommt, höchstens drei Stellen.

**Halt: Auf die Rückmeldung warten.** Dann:

1. **Nur Neues lesen:** `durchsicht.js neu <Ordner>` gibt aus der Datei nur Kommentare ohne Antwort aus, mit der wahrscheinlichen Stelle im Markdown (`quelle`). Die JSON-Datei nicht selbst lesen. In den Chat kopierte Kommentare sind schon gefiltert.
2. Jeden Kommentar umsetzen, begründet ablehnen oder nachfragen. Keinen übergehen. `vorher` enthält, was zu dieser Stelle schon gesagt wurde.
3. Kommentare, die über die Stelle hinaus gelten, als **Regel** in `Regeln.md` schreiben und auf alle übrigen Teile anwenden.
4. Nach größeren Änderungen Schritt 4 für die geänderten Stellen wiederholen.
5. **Antworten eintragen**, je Kommentar ein kurzer Satz für die Lehrkraft. `status`: `umgesetzt`, `teilweise`, `abgelehnt` oder `frage`:

   ```
   node <skill>/scripts/durchsicht.js antworten <Ordner> <<'ENDE'
   [{"id": "k3f2a-1", "status": "umgesetzt", "text": "Es wird jetzt der Name eingetragen."}]
   ENDE
   ```
6. Heft neu bauen, danach `durchsicht.js bauen`. Die Antworten stehen dann an den Kommentaren, die Lehrkraft drückt „Passt“ oder „Passt noch nicht“. Nachfragen kommen als nächste Fassung zurück (`k3f2a-2`). Das wiederholt sich, bis sie zufrieden ist.

`durchsicht/antworten.json` gehört zum Heft und bleibt liegen. Feedback-Dateien nicht in ein öffentliches Repo legen. Das Konzept aus Schritt 2 lässt sich genauso durchsehen: `Konzept.md` mit `blatt.js` bauen (`--nur schueler --kein-pdf`).

Dann die übrigen Bereiche: Schritt 3 bis 5, nun mit allen Regeln.

### 6 Freigeben und teilen

- Frei ist ein Heft erst, wenn die Lehrkraft es ausdrücklich sagt. Bis dahin steht „Entwurf“ in der Fußzeile.
- Ab jetzt bleiben Aufgabennummern fest, weil sie auf Papier stehen.
- Wer das Heft weitergeben will: Lizenz und Namen in die Fußzeile (bei nimals.de CC BY-SA 4.0). Einbringen per Issue oder Pull Request, Anleitung auf nimals.de unter „Mitmachen“. **Nie selbst veröffentlichen**, das macht die Lehrkraft.

## Dateien

```
<Fach>/<Jahrgangsstufe>/<Lernbereich>/
├─ Konzept.md     Gliederung und Entscheidungen
├─ Heft/          Markdown, Bilder, gebaute Fassungen
├─ durchsicht/    Seite zum Kommentieren, antworten.json
└─ Notizen/       Kritik, Recherche, Quellen mit Stand
Regeln.md         wächst mit jeder Rückmeldung, gilt für alle Hefte des Fachs
STAND.md          fertig, offen, Entscheidungen, nächster Schritt
```

`STAND.md` am Ende jeder Sitzung aktualisieren und zu Beginn der nächsten zuerst lesen. Im Chat ohne Dateiablage: `Regeln.md` und `STAND.md` als Download geben, die Lehrkraft lädt sie beim nächsten Mal wieder hoch.

## Bewährte Regeln

Startbestand für `Regeln.md`, entstanden aus den Rückmeldungen zu den BwR-Heften. Die Lehrkraft kann jede davon ändern.

- Jede Aufgabe ist allein mit dem Heft lösbar. Hilfen sind nur ein Zusatz.
- Jede Aufgabe lässt sich mit der Lösung selbst prüfen. Lösungen erklären den Weg, sie ersetzen die Lehrkraft.
- Am Anfang steht ein Problem, der Stoff ist das Werkzeug dafür. Selbst entdecken lassen, wo es gelingt, sonst knapp zeigen.
- Eine Regel oder Formel, die gefunden werden soll, steht nicht schon vorher da. Danach steht sie gesichert im Merkkasten.
- Fachwörter vor der Aufgabe klären, die sie braucht.
- Lücken nur, wenn man sie mit dem bisher Gelesenen füllen kann und dabei etwas lernt.
- Fälle so genau beschreiben, dass nur eine Lösung passt.
- Kein Schema F: Erklärweise und Aufgabentypen wechseln.
- Aufgabe und Material stehen möglichst auf derselben Seite.
