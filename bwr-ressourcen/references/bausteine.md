# Felder der Blöcke

Je Zeile `schlüssel: wert`, Teile mit `|` getrennt. Zahlen deutsch (`1.234,50`), ohne €. Falsche Schlüssel, Zahlen oder ungleiche Summen brechen mit Meldung ab.

`luecke: a, b` macht berechnete Werte zur Lücke (Lösung sichtbar in der Lösungsfassung), `ohne: a, b` lässt sie weg.

## beleg rechnung | fracht | gutschrift

| Feld | Bedeutung |
|---|---|
| `von`, `an` | Kürzel oder `Firma \| Straße \| PLZ Ort \| logo=…` |
| `nr`, `datum`, `lieferdatum`, `titel`, `text` | `lieferdatum` nur, wenn es abweicht |
| `pos` (mehrfach) | `Menge Einheit \| Artikel \| Einzelpreis`, Einheit fehlt = Stück |
| `rabatt` | Prozent vom Warenwert |
| `zusatz` (mehrfach) | `Verpackung \| 45,00`, netto |
| `ust` | Standard 19; `7` oder `0` |
| `skonto` | `2 \| 10` = 2 % in 10 Tagen |
| `ziel` | Zahlungsziel in Tagen (mit Skonto Standard 30) |
| `zahlung` | eigener Satz statt `skonto`/`ziel` |
| `info` (mehrfach) | Zeile unter der Tabelle |
| `luecke`, `ohne` | `einzelpreis`, `gesamt`, `rabatt`, `netto`, `ust`, `brutto` |

Fracht zusätzlich: `strecke: Mittenwald – Regensburg`, `gewicht: 320 kg`, `fracht: 180,00` (wird Position 1). Gutschrift zusätzlich: `zu: Rechnung Nr. 2026-118`, `grund: Rücksendung`.

## beleg kontoauszug

```
bank: donaubank            Standard
inhaber: ak-bikes
nr: 23
datum: 31.12.2026
alt: 38.412,55
buchung: 04.12. | Überweisung an Rohrwerk Altmühl GmbH | Rechnung 2026-118 | -1.784,29
buchung: 08.12. | Gutschrift Gipfelrad Sporthandel GmbH | 5.950,00
luecke: neu
```

Schreibweise auf dem Beleg: `1.784,29 –` und `5.950,00 +`. `ohne:` `alt`, `neu`.

## beleg gehaltsliste

`firma`, `monat`, je Person `person: Name | Brutto | Lohnsteuer | Kirchensteuer | SV Arbeitnehmer | SV Arbeitgeber`. `luecke`/`ohne`: `brutto`, `lst`, `kist`, `sv`, `netto`, `agsv`, `summe`. Steuer- und SV-Werte werden nicht berechnet, nur Auszahlung und Summen.

## beleg gebuehren

`von` (Standard `musterau`), `an`, `titel`, `datum`, `nr` (Aktenzeichen), `text`, `pos: Text | Betrag`, `faellig`, `info`. `luecke`/`ohne`: `summe`.

## beleg darlehen

`bank`, `an`, `datum`, `summe`, `zins`, `disagio` (Prozent), `laufzeit`, `art`, `tilgung`, `zeile: Text | Wert`, `info`. `luecke`/`ohne`: `disagio`, `auszahlung`.

## buchung [luecke]

```
nr: 1
4400 VE | 1.820,70
an 2800 BK | 1.784,29
6002 NR | 30,60
2600 VORST | 5,81
punkte: 4
```

Erst Soll, ab `an` Haben. `?6000 AWR | 10,00` macht nur die Kontobezeichnung, `6000 AWR | ?10,00` nur den Betrag zur Lücke. `punkte` nur in Lösungen. Mehrere Sätze mit `---` trennen.

## tkonto [luecke]

```
titel: 2800 BK
soll: AB | 5.000,00
haben: 4400 VE | 1.200,00
saldo: SB                  Saldo wird auf der kleineren Seite ergänzt, dazu Kontensummen
summe: ?                   Summenstrich mit leeren Summenfeldern (ja = mit Beträgen), auch ohne saldo
zeilen: 5                  Mindestzahl Zeilen
---
titel: 4400 VE
…
```

Mit `luecke` ist das Konto auf dem Schülerblatt leer. Ohne `luecke` einzelne Werte mit `?` davor, auch `saldo: ? SB` (die Zeile für den Saldo bleibt leer, Konto und Betrag stehen in der Lösung). Zwei Konten stehen nebeneinander (A5 untereinander).

## bilanz [luecke]

`titel`, `aktiva: Name | Betrag`, `passiva: …`; ohne Betrag = Überschrift. `?` vor dem Betrag = Lücke, `summe: ?` = Summenzeile als Lücke.

## schema einkauf | verkauf | skonto [luecke]

| Schema | Felder |
|---|---|
| `einkauf` | `lep`, `rabatt` %, `skonto` %, `bezug` € → Einstandspreis |
| `verkauf` | `sk` (Selbstkosten), `gewinn` %, `skonto` %, `rabatt` % → Listenverkaufspreis (Skonto und Rabatt im Hundert) |
| `skonto` | `betrag` (brutto), `skonto` %, `ust` → Überweisungsbetrag, Netto-Skonto, Steueranteil |

Fehlende Felder lassen ihre Zeilen weg. Mit `luecke` ist nur die erste Zeile vorgegeben, andere mit `vorgabe: Bareinkaufspreis, Bezugskosten`. `schema einkauf luecke text` macht auch die Bezeichnungen zu Lücken, `prozent: nein` lässt die Prozentspalte weg. `titel` optional.
