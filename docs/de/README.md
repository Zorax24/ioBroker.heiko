# ioBroker.heiko

[English](../../README.md) · [Deutsch](README.md) · [Polski](../pl/README.md)

[![Release QA](https://github.com/Zorax24/ioBroker.heiko/actions/workflows/test-and-release.yml/badge.svg)](https://github.com/Zorax24/ioBroker.heiko/actions/workflows/test-and-release.yml) [![GitHub release](https://img.shields.io/github/v/release/Zorax24/ioBroker.heiko)](https://github.com/Zorax24/ioBroker.heiko/releases/latest) [![License](https://img.shields.io/github/license/Zorax24/ioBroker.heiko)](../../LICENSE)

Lies Temperaturen, Verdichterfrequenz und Betriebszustand deiner [HEIKO](https://heiko.pl/)-Wärmepumpe lokal in ioBroker aus. Der **USR-W600** sendet die Daten direkt an den Adapter. Bei Bedarf kannst du auch Betriebsart und Sollwerte ändern.

**Erprobt** · HEIKO THERMAL 12 mit USR-W600. Für andere Modelle und Firmwarestände fehlt der Nachweis.

**Mindestversionen** · Node.js 22.22.2 · js-controller 6.0.11 · Admin 7.6.20

## Schnellstart

1. **Installieren.** Sobald [heiko](https://www.npmjs.com/package/iobroker.heiko) im gewählten Repository gelistet ist, unter **Admin → Adapter** installieren. Eine Instanz anlegen und den Zugriff auf das eigene Netz beschränken.
2. **W600 verbinden.** Bisheriges Ziel für die Rückkehr zur alten Konfiguration sichern. Als TCP-Ziel die LAN-Adresse des ioBroker-Rechners eintragen. Der Standardport ist `8899`. Niemals `0.0.0.0` als Ziel verwenden oder den Port ins Internet freigeben.
3. **Empfang prüfen.** Die Zeitstempel müssen sich aktualisieren und die Messwerte mit dem Regler übereinstimmen. Eine Verbindung allein belegt das noch nicht. `null` bedeutet, dass kein Wert verfügbar ist.

**Du nutzt die Hersteller-App?** Durch die Umstellung kann die Verbindung zur App ausfallen. Prüfe vorher die [Weiterleitung an MyHeatPump](guide.md#herstellerweiterleitung). Weiterleitung, Cloud-Zugriff und Schreibzugriffe sind bei neuen Instanzen ausgeschaltet.

## Wichtige Datenpunkte

| Unter `heiko.0` | Bedeutung |
| --- | --- |
| `info.bridgeListening` · `info.connection` | Empfangsbereit · W600 verbunden |
| `meta.last_seen` · `meta.last_setparams` | Letzter Kontakt · letzte Einstellungsdaten |
| `realtime.Tuo` · `status.effectiveFlowSetpoint` | Vorlauftemperatur · wirksamer Sollwert |
| `control.directWriteReady` | Lokales Schreiben möglich |

Lies vor dem ersten Schreibzugriff die [Hinweise zur Steuerung](controls.md). Eine Änderung ist erst bestätigt, wenn der Regler den neuen Wert zurückmeldet.

**Nächstes Update** · Bestehende IDs unter `Einstellungen.*` bleiben erhalten. Neuinstallationen verwenden künftig `confirmedSettings.*`. Diese Änderung ist im veröffentlichten Paket 0.14.3 noch nicht enthalten.

## Anleitungen und Hilfe

[Einrichtung und Bilder](guide.md) · [Installation, Fehlerhilfe und Rückkehr zur alten Version](operations.md) · [Datenpunkte](../../MAPPING.md) · [Testergebnisse](validation.md)

Entferne vor einer [Fehlermeldung](https://github.com/Zorax24/ioBroker.heiko/issues) Gerätekennungen, Adressen und private Messwerte.

Unabhängiges Community-Projekt mit KI-Unterstützung. [Integration für Home Assistant](https://github.com/Zorax24/home-assistant-heiko)

[Versionsgeschichte](../../README.md#changelog) · [MIT-Lizenz](../../LICENSE) · [Rechte Dritter](../../THIRD_PARTY_NOTICES.md)
