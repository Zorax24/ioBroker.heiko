# ioBroker.heiko

[English](../../README.md) · [Deutsch](../de/README.md) · [Polski](README.md)

[![Release QA](https://github.com/Zorax24/ioBroker.heiko/actions/workflows/test-and-release.yml/badge.svg)](https://github.com/Zorax24/ioBroker.heiko/actions/workflows/test-and-release.yml) [![GitHub release](https://img.shields.io/github/v/release/Zorax24/ioBroker.heiko)](https://github.com/Zorax24/ioBroker.heiko/releases/latest) [![License](https://img.shields.io/github/license/Zorax24/ioBroker.heiko)](../../LICENSE)

Odczytuj lokalnie w ioBroker temperatury, częstotliwość pracy sprężarki i stan pompy ciepła [HEIKO](https://heiko.pl/). Moduł **USR-W600** przesyła dane bezpośrednio do adaptera. Po włączeniu sterowania możesz też zmieniać tryb pracy i temperatury zadane.

**Sprawdzona instalacja** · HEIKO THERMAL 12 z USR-W600. Zgodność z innymi modelami i wersjami oprogramowania nie została potwierdzona.

**Minimalne wersje** · Node.js 22.22.2 · js-controller 6.0.11 · Admin 7.6.20

## Szybki start

1. **Instalacja.** Gdy **heiko** pojawi się w wybranym repozytorium, zainstaluj adapter w **Admin → Adaptery**. Utwórz jedną instancję i ogranicz dostęp do zaufanej sieci.
2. **Połączenie.** Zapisz dotychczasowe ustawienia W600, aby móc je przywrócić. W konfiguracji klienta TCP podaj adres LAN hosta ioBroker i port (domyślnie `8899`). Nie używaj adresu docelowego `0.0.0.0` ani nie udostępniaj portu w internecie.
3. **Weryfikacja.** Sprawdź, czy znaczniki czasu się zmieniają, a odczyty zgadzają się z wartościami na sterowniku. Samo połączenie nie gwarantuje aktualnych danych. `null` oznacza brak wartości.

**Korzystasz z aplikacji producenta?** Zmiana adresu może zakłócić jej działanie. Najpierw sprawdź [przekazywanie do MyHeatPump](guide.md#chmura-producenta). W nowych instancjach przekazywanie, dostęp do chmury i zapis są domyślnie wyłączone.

## Najważniejsze punkty danych

| W gałęzi `heiko.0` | Znaczenie |
| --- | --- |
| `info.bridgeListening` · `info.connection` | Nasłuchiwanie · połączenie z W600 |
| `meta.last_seen` · `meta.last_setparams` | Ostatni kontakt · aktualizacja ustawień |
| `realtime.Tuo` · `status.effectiveFlowSetpoint` | Temperatura zasilania · aktywna wartość zadana |
| `control.directWriteReady` | Gotowość do zapisu lokalnego |

Przed włączeniem zapisu przeczytaj [zasady sterowania](guide.md#dane-i-sterowanie). Zmianę potwierdza dopiero ponowny odczyt nowej wartości ze sterownika.

**Od 0.16.0** · Domyślnie dozwolone jest jedno połączenie W600. Wpisz pojedynczy adres IPv4 lub IPv6 w `allowedSourceIp`, aby ograniczyć dostęp. Puste pole zezwala na każdy adres. Nieprawidłowy adres uniemożliwia uruchomienie serwera TCP. Włącz `allowSecondClient` tylko do monitorowania z dwoma klientami. Dwa połączenia blokują lokalny zapis. Pozostaw `allowReservedCommands` wyłączone. Działanie poleceń 08 i 09 nie jest udokumentowane.

**Aktualizacja do 0.15.0+** · Najpierw wykonaj kopię zapasową ioBroker. Zmień `Einstellungen.*` na `confirmedSettings.*` w skryptach, aliasach i panelach zgodnie z [tabelą identyfikatorów](../en/migration.md).

## Dokumentacja i pomoc

[Konfiguracja i zrzuty ekranu](guide.md) · [Rozwiązywanie problemów](guide.md#rozwiązywanie-problemów) · [Mapa danych](../en/MAPPING.md) · [Wyniki testów](../en/validation.md)

Przed [zgłoszeniem problemu](https://github.com/Zorax24/ioBroker.heiko/issues) usuń identyfikatory urządzeń, adresy i prywatne odczyty.

Niezależny projekt społecznościowy rozwijany z pomocą AI. [Integracja z Home Assistant](https://github.com/Zorax24/home-assistant-heiko)

[Historia zmian](../../README.md#changelog) · [Licencja MIT](../../LICENSE) · [Prawa osób trzecich](../../THIRD_PARTY_NOTICES.md)
