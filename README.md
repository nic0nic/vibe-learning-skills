# Skills für Claude – Schule (BwR, IT, vibe learning)

Skills für [claude.ai](https://claude.ai) für Lehrkräfte an bayerischen Realschulen, u. a. für die Übungsplattform **vibe learning** ([vl.nimals.de](https://vl.nimals.de), Quellcode: [nic0nic/vibe-learning](https://github.com/nic0nic/vibe-learning)).

| Skill | Wofür |
|---|---|
| [`vibe-learning-seite-erstellen`](vibe-learning-seite-erstellen/SKILL.md) | Übungen für vibe learning aus den Standardbausteinen: als Aufgaben-JSON für den Editor („Übung erstellen“), als HTML-Datei oder ByCS-Paket direkt im Chat, oder als Pull Request ins Repo. Auch eigene Seiten mit eigener Interaktion (Pull Request dann als „eigener Code“ markiert). Fehlende Aufgabentypen werden als Issue vorgeschlagen. |
| [`html-arbeitsblatt`](html-arbeitsblatt/SKILL.md) | **Grundlage für alle Blätter:** Markdown → druckfertiges HTML und PDF mit Lösung. Arbeitsblatt, Merkblatt, Zusammenfassung, Übungsblatt mit Platz oder als Angabe, jedes Fach. |
| [`selbstlernheft-ablauf`](selbstlernheft-ablauf/SKILL.md) | **Vom Lehrplan zum fertigen Heft**, jedes Fach: Konzept, Freigabe, Rohfassung, Prüfung, Rückmeldungen. Mit einer Seite, auf der man Hefte im Browser durchsieht und kommentiert. Regelt Reihenfolge und Entscheidungen, gebaut wird mit `selbstlernheft-html`. |
| [`selbstlernheft-html`](selbstlernheft-html/SKILL.md) | Selbstlernhefte mit mehreren Kapiteln, Szenario, Arbeitsplan und Lösungsblättern L1…Ln. Braucht `html-arbeitsblatt`. |
| [`vokabelheft`](vokabelheft/SKILL.md) | Vokabel- und Begriffshefte für jedes Fach: Auswahlseite zum Anklicken und fertige PDF. |
| [`bwr-ressourcen`](bwr-ressourcen/SKILL.md) | BwR-Belege mit Logo, Buchungssatz, T-Konto, Bilanz, Kalkulation, dazu erfundene Modellunternehmen. Einzeln oder in `html-arbeitsblatt`. |
| [`bwr-uebungsaufgaben`](bwr-uebungsaufgaben/SKILL.md) | BwR-Übungsaufgaben (Angabe + Lösung) nach ISB-Handreichung: Buchungssätze, Belege, Operatoren, Punkte. |
| [`bwr-aufgabenstellungen-afb`](bwr-aufgabenstellungen-afb/SKILL.md) | Operationalisierte BwR-Aufgabenstellungen nach Anforderungsbereichen I–III, AP-nah, je Jahrgangsstufe. |
| [`bwr-bewertung-musterloesung`](bwr-bewertung-musterloesung/SKILL.md) | Punktevergabe, Umfang (1 Punkt ≈ 1 Minute) und Musterlösungen für BwR-Leistungsnachweise. |
| [`bwr-ap-lehrplan-mapping`](bwr-ap-lehrplan-mapping/SKILL.md) | Ordnet Aufgaben der BwR-Abschlussprüfungen 2023–2025 den Lernbereichen der Jgst. 7–10 zu. |
| [`it-aufgaben-operationalisieren`](it-aufgaben-operationalisieren/SKILL.md) | Operationalisierte Aufgabenstellungen für IT/Informatik mit rotierenden Operatoren. |
| [`gruppen-arbeitsblaetter`](gruppen-arbeitsblaetter/SKILL.md) | Arbeitsblätter mit Gruppenvarianten, die beim Austeilen automatisch ausgeglichene Gruppen ergeben, als fertiges Druck-PDF. Braucht `html-arbeitsblatt`. |
| [`praesentation-zu-mkslides`](praesentation-zu-mkslides/SKILL.md) | Wandelt .pdf/.pptx in eine mkslides-`slides.md` mit Bildern, Arbeitsaufträgen und Gruppen-Direktiven um. |
| [`typora-arbeitsblatt-layout`](typora-arbeitsblatt-layout/SKILL.md) | Setzt Antwortfelder und Seitenumbrüche in Leistungsnachweise für Typora (pruefung.css). |

## Installieren

### Direkt von GitHub

Manche KI-Anwendungen können Skills selbst von GitHub herunterladen, vor allem KI-Agenten, die auf dem eigenen Rechner laufen. Dann musst du keine einzelnen Dateien herunterladen, packen oder hochladen. Schreib einfach:

> Installiere aus https://github.com/nic0nic/vibe-learning-skills nur diese drei Skills: selbstlernheft-ablauf, selbstlernheft-html, html-arbeitsblatt

Das sind die Skills für ein Selbstlernheft in jedem Fach. Für andere Zwecke tauschst du die Namen gegen die passenden aus der Tabelle oben. Achte auf „Braucht …“: `selbstlernheft-html` zum Beispiel läuft nur zusammen mit `html-arbeitsblatt`. Für neue Fassungen bittest du später genauso um eine Aktualisierung.

### Als Datei hochladen, zum Beispiel in claude.ai

1. Dieses Repo als ZIP herunterladen (*Code → Download ZIP*) und entpacken.
2. Den Ordner des Skills (z. B. `vibe-learning-seite-erstellen`) **für sich** wieder als ZIP packen – im ZIP muss der Ordner mit `SKILL.md` liegen. Alle auf einmal: `python3 werkzeuge/packen.py ZIELORDNER`.
3. In claude.ai: *Einstellungen → Fähigkeiten* (Capabilities) → Skill hochladen. Dafür muss dort „Code-Ausführung und Dateierstellung“ eingeschaltet sein.
4. Im Chat einfach schreiben, z. B.: „Erstelle eine Übung für vibe learning zu Abschreibungen, BWR Jahrgangsstufe 9, mit Lückentext und Buchungssatz.“

Wer keine Skills nutzen kann (je nach Tarif), kopiert den Inhalt von `SKILL.md` und `references/typen.md` zu Beginn in den Chat oder in die Anweisungen eines Projekts – dann gibt es nur den JSON-Weg.

## Ablauf `vibe-learning-seite-erstellen`

- **Webseite, Editor:** Chat → JSON-Block → auf [vl.nimals.de/IT/tools/uebung-erstellen.html](https://vl.nimals.de/IT/tools/uebung-erstellen.html) einfügen und testen → als Lehrkraft einreichen (es entsteht ein Pull Request, der nach Freigabe auf der Seite erscheint) oder herunterladen.
- **Webseite, Pull Request direkt:** der Skill baut Seite und Katalog-Eintrag (`scripts/baue.js repo`) und stellt den Pull Request mit einem GitHub-Werkzeug – oder erklärt das Hochladen auf github.com.
- **Datei im Chat:** fertige HTML-Datei oder ByCS-Paket (`scripts/baue.js html|bycs`). Braucht „Code-Ausführung und Dateierstellung“.
- **JSON exportieren:** `.json`-Datei, im Editor über „Öffnen“ zu laden.

Eigene Seiten (eigener Code über die Bausteine hinaus) gehen als Datei, ByCS-Paket oder Pull Request – direkt oder auf der Webseite über „Eigene Seite mit eigenem Code einreichen“. Solche Pull Requests sind als „⚠️ Eigener Code“ markiert.

**Bausteine aktuell halten:** Der Skill enthält in `assets/vl/` eine Kopie der Bibliotheken von vibe learning, `html-arbeitsblatt` eine Kopie von `IT/tools/arbeitsblatt.js`. Nach Änderungen dort (lib/, katalog.js, nav.js, sync.js, scorm.js, arbeitsblatt.js) im Ordner dieses Repos `python3 werkzeuge/vibe-learning-holen.py` laufen lassen und committen; das Skript meldet auch, wenn `DESIGNS` in `scripts/pruefe.py` nicht mehr passt.

## Abschlussprüfungen für `bwr-ap-lehrplan-mapping` ergänzen

Die Volltexte der Abschlussprüfungen sind urheberrechtlich geschützt und deshalb **nicht** in diesem Repo. Ohne sie findet der Skill die passenden AP-Aufgaben (Prüfung, Nummer, Thema, Typ), kann sie aber nicht wörtlich zitieren. Wer die AP-PDFs hat (z. B. über Schule/ISB), legt sie für sich selbst so ab:

1. Je Prüfung eine Datei `bwr-ap-lehrplan-mapping/references/ap/AP_JJJJ_HT.md` bzw. `AP_JJJJ_NT.md` anlegen (z. B. `AP_2025_HT.md`).
2. Text aus dem PDF holen: `pdftotext -layout AP_2025_HT.pdf -` (oder in claude.ai das PDF hochladen und Claude bitten, die Datei im folgenden Format zu erstellen).
3. Aufbau der Datei – jeder Block in einem Codeblock `text`, damit das Layout erhalten bleibt:
   ````
   # Abschlussprüfung BwR 2025 Haupttermin (2025/HT)

   ## Angabe

   ### Unternehmensinformationen und formale Vorgaben

   ```text
   …Text…
   ```

   ### Aufgabe 1

   ```text
   …Angabe von Aufgabe 1 mit 1.1, 1.2 …
   ```

   ## Lösungsvorschlag

   ### Aufgabe 1

   ```text
   …Lösung von Aufgabe 1…
   ```
   ````
4. Testen: `python3 scripts/show_ap.py 2025/HT 1.1 --loesung` (im Ordner `bwr-ap-lehrplan-mapping`).
5. Für claude.ai den Ordner `bwr-ap-lehrplan-mapping` **samt** `references/ap/` als ZIP packen und als Skill hochladen (nur für dich, nicht weitergeben).

Der Ordner `references/ap/` steht in `.gitignore` und wird nicht mit hochgeladen, auch wenn du in diesem Repo arbeitest. Neue Prüfungsjahrgänge zusätzlich in `references/ap_mapping.csv` eintragen (siehe `SKILL.md`, „Neue AP-Jahrgänge ergänzen“).

## Pflege

vibe learning: Die Aufgabentypen kommen aus `pb_public/lib/aufgaben.js` in vibe-learning; Format und Prüfregeln aus `pb_public/lib/seite.js`. Kommt dort ein Typ dazu oder ändert sich ein Feld, `references/typen.md`, `SKILL.md` (Typenliste) und `scripts/pruefe.py` hier anpassen.
