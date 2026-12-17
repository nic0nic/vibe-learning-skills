---
name: bwr-ressourcen
description: 'Fertige Vorlagen für BwR/Rechnungswesen: Belege mit Logo (Eingangs- und Ausgangsrechnung, Frachtrechnung, Gutschrift, Kontoauszug, Gehaltsliste, Gebührenbescheid, Darlehensangebot), Buchungssatz, T-Konto, Bilanz, Kalkulations- und Skontoschema, auch als Leerform, dazu über 20 erfundene Modellunternehmen (AK-Bikes, Saitgig, Lieferer, Kunden, Speditionen, Bank, Gemeinde). Nutzen, sobald ein BwR-Beleg, ein T-Konto, eine Bilanz oder ein Beispielunternehmen gebraucht wird, als Teil eines Arbeitsblatts oder einzeln als HTML/PNG für Typora und Word.'
---

# BwR-Ressourcen

Claude schreibt nur die Daten. Aussehen, Briefkopf, Logo, Summen, Umsatzsteuer und Salden kommen aus `scripts/bausteine.js`. Belege nicht von Hand in HTML bauen.

## Im Arbeitsblatt

Skill `html-arbeitsblatt` laden. Die Blöcke stehen direkt im Markdown, auch in Kästen (`> `) und eingerückt in Aufgaben:

````
> [!MATERIAL] Beleg 1
> ```beleg rechnung
> von: rohrwerk
> an: ak-bikes
> nr: 2026-118
> datum: 03.03.2027
> pos: 20 | Aluminium-Fahrradrahmen | 85,00
> rabatt: 10
> skonto: 2 | 10
> ```

> [!AUFGABEN]
> 1. Bilde den Buchungssatz zu Beleg 1.
>    Lösung:
>    ```buchung
>    6000 AWR | 1.530,00
>    2600 VORST | 290,70
>    an 4400 VE | 1.820,70
>    ```
````

Mit `luecke` (`` ```buchung luecke ``, `` ```tkonto luecke ``, `` ```schema einkauf luecke ``) steht die Leerform auf dem Blatt und die Lösung in der Lösungsfassung. Das gehört nur auf Blätter mit Platz oder zu Aufgaben, für die es im Chat verlangt wurde.

## Einzeln (Typora, Word)

`node <skill>/scripts/bausteine.js beleg.txt -o 15_Beleg_Rechnung` erzeugt `.html` und `.png` (Datei mit genau einem Block). `--loesung` füllt Lücken aus.

## Blöcke

| Block | Zweck |
|---|---|
| `beleg rechnung` · `fracht` · `gutschrift` | Rechnungen mit Rabatt, Zusatzkosten, USt, Skonto |
| `beleg kontoauszug` | neuer Kontostand wird berechnet |
| `beleg gehaltsliste` | Auszahlung und Summen werden berechnet |
| `beleg gebuehren` · `darlehen` | Bescheid ohne USt, Angebot mit Disagio |
| `buchung`, `tkonto`, `bilanz` | Soll = Haben bzw. Aktiva = Passiva wird geprüft |
| `schema einkauf` · `verkauf` · `skonto` | Kalkulation und Skonto |
| `logo ak-bikes 30mm` | Logo allein |

**Alle Felder mit Beispielen: `references/bausteine.md`. Vor dem ersten Beleg lesen.**

## Unternehmen

`node <skill>/scripts/bausteine.js --unternehmen` listet Kürzel, Firma, Rolle und Waren mit Richtpreisen. Modellunternehmen sind `ak-bikes` (Mountainbikes, Ingolstadt) und `saitgig` (Gitarren). Passende Lieferer stehen unter „rolle“.

- Andere Namen frei: `von: Müller Trans KG | Hafenweg 3 | 93055 Regensburg | logo=lkw-sattelzug`. LKW-Logos: `lkw-sattelzug`, `lkw-lieferwagen`, `lkw-anhaenger`. Ohne `logo=` stehen die Anfangsbuchstaben im Rahmen.
- Neues festes Unternehmen: Eintrag in `assets/unternehmen.json`, Logo als `assets/logos/<kürzel>.svg` (viewBox `0 0 120 80`, nur Schwarz, Weiß und Grau, keine `id`).
- **Keine echten Firmen.** Neue Namen vorher per Websuche prüfen. IBAN mit Prüfziffer `DE00`, Webadressen mit `.example`.

## Fachliche Regeln

- `an` nie durch `/` ersetzen. Es steht auf der Zeile des letzten Soll-Kontos.
- Beträge, die Schüler berechnen sollen, mit `luecke:` oder `ohne:` aus dem Beleg nehmen. Auch das Skonto nicht ausrechnen, sondern Bedingungen und Zahlungsdatum angeben.
- Hoheitliche Gebühren einer Gemeinde ohne Umsatzsteuer (6730 GEB), Kontoführung der Bank ist 6750 KGV.
- Aufgaben und Punkte: `bwr-uebungsaufgaben`, `bwr-aufgabenstellungen-afb`, `bwr-bewertung-musterloesung`.
