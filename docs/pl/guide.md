# HEIKO · Konfiguracja i pomoc

[Szybki start](README.md) · [English](../en/guide.md) · [Deutsch](../de/guide.md) · [Polski](../pl/guide.md)

## Zrzuty ekranu

Poniższe obrazy przedstawiają wersję `0.13.2` po polsku. Widoki Admin pochodzą z instancji deweloperskiej z neutralnymi, symulowanymi danymi W600, a nie z prywatnej pompy ciepła. Techniczne identyfikatory punktów danych pozostają takie same we wszystkich językach. `null` oznacza brak dostępnej wartości; zapotrzebowanie na sprężarkę jest wskaźnikiem wywnioskowanym, a nie potwierdzonym niezależnym bitem żądania.

### Przykładowy układ VIS

![Polski przykładowy układ VIS z symulowanymi wartościami pompy ciepła](../images/vis-example-pl.png)

To pomysł na własną wizualizację, **nie gotowy ani importowalny dashboard VIS**. Nie ma połączenia na żywo ani funkcji sterowania. [Samodzielny podgląd HTML](../examples/vis-preview.html) obsługuje przy otwarciu lokalnym `?lang=pl`, `?lang=en` i `?lang=de`.

<details>
<summary>Konfiguracja adaptera, pomiary i stany pracy</summary>

**Konfiguracja adaptera:** Bezpieczne ustawienia deweloperskie offline, nie zalecana konfiguracja rzeczywistego połączenia W600. Konta i identyfikatory urządzeń są puste; wszystkie połączenia i funkcje sterowania są wyłączone. Podczas konfiguracji własnej instalacji skorzystaj z instrukcji poniżej.

![Polska konfiguracja adaptera](../images/config-pl.png)

**Utworzone punkty pomiarowe:** Nazwy, opisy, jednostki i symulowane wartości w ioBroker Admin.

![Polskie punkty danych pomiarowych](../images/data-pl.png)

**Stany pracy:** Wskaźniki mierzone i wywnioskowane; brakujące dane symulatora pozostają `null`.

![Polskie punkty danych stanu pracy](../images/status-pl.png)

</details>

## Wymagania i zgodność

Node.js 22.22.2 lub nowszy, js-controller co najmniej 6.0.11 i Admin co najmniej 7.6.20. Szczegółowe wersje faktycznie przetestowane opisano w [raporcie walidacji](../en/validation.md).

Praca na rzeczywistym sprzęcie została potwierdzona dla HEIKO THERMAL 12 z W600. Nie gwarantuje to zgodności każdego modelu ani firmware. Testy symulowane nie zastępują testów fizycznego urządzenia. Znaczenie niepotwierdzonych danych nie jest zgadywane.

## Instalacja i migracja

- **Admin** – Gdy adapter pojawi się w wybranym repozytorium, wyszukaj **heiko** na liście adapterów. Zainstaluj go i sprawdź konfigurację przed zmianą adresu W600. Latest i Stable to osobne kanały.
- **Aktualizacja** – Wersja 0.14.3 wymaga Node.js 22.22.2 lub nowszego. Ustawienia nasłuchiwania są przenoszone do `bind` i `port`. Po aktualizacji sprawdź adres, port, przekazywanie i zapis surowych ramek. W nowych instancjach obie opcje są wyłączone. Zachowaj kopię wcześniejszych ustawień.
- **Usunięcie** – Przywróć poprzedni adres docelowy W600, zatrzymaj i usuń wybraną instancję w Admin. Jeżeli nie potrzebujesz innych instancji, odinstaluj adapter.

### npm i instalacja ręczna

Przed instalacją przez npm wykonaj kopię zapasową ioBroker. W narzędziu wdrożeniowym wybierz konkretną opublikowaną wersję [iobroker.heiko](https://www.npmjs.com/package/iobroker.heiko). Aby ręcznie przenieść pakiet, pobierz archiwum .tgz z [wydania](https://github.com/Zorax24/ioBroker.heiko/releases/latest), sprawdź sumę SHA-256 i wskaż lokalne archiwum jako źródło pakietu. Skonfiguruj instancję w Admin. Przy aktualizacji zachowaj dotychczasową instancję.

## Połączenie i konfiguracja

W600 działa jako klient TCP i łączy się z adapterem. Adapter nasłuchuje na skonfigurowanym adresie i porcie, a opcjonalnie łączy się z serwerem producenta. Nie są potrzebne porty otwarte z Internetu; używaj zaufanej sieci LAN lub VPN. TCP W600 nie jest szyfrowany.

1. W konfiguracji instancji wybierz adres nasłuchiwania i wolny port TCP, zwykle `8899`.
2. Zapisz dotychczasowy adres i port docelowy W600. W module ustaw tryb klienta TCP, adres LAN hosta ioBroker i port adaptera. Nie zmieniaj niepowiązanych ustawień modułu.
3. Uruchom instancję i sprawdź `info.connection`, `meta.last_seen` oraz aktualne pomiary przed włączeniem zapisu.

Każda instancja musi używać wolnego portu. Bezpośrednie sterowanie wymaga dokładnie jednego aktywnego połączenia W600, potwierdzonego kontekstu ramki i jawnego włączenia opcji zapisu bezpośredniego. Włączenie zapisu przez chmurę jest osobną opcją.

Istniejące instancje z dotychczasowym katalogiem zachowują identyfikatory. Obie lokalne ścieżki zapisu temperatury chłodzenia dopuszczają pełne stopnie od 16 do 24 °C. Nowe instancje używają angielskich identyfikatorów, np. `confirmedSettings.circuit1.par023` dla zadanej temperatury chłodzenia. Dotychczasowe ścieżki `Einstellungen.*` pozostają bez zmian, również w wersji ASCII. Przy przenoszeniu skryptów sprawdź identyfikator w panelu Admin.

Wybierz język polski w ioBroker Admin. Nazwy, opisy, grupy parametrów i konfiguracja będą po polsku. Techniczne identyfikatory pozostają niezmienione: `Einstellungen.HeizKühlkreis1.KühlSolltemperatur` wyświetla się jako **Zadana temperatura chłodzenia**. Etykiety wyboru zawierają niemiecki, angielski i polski. Adapter zapisuje komunikaty dziennika po angielsku. Stany błędów mogą zawierać tłumaczenia i komunikaty usług zewnętrznych.

## Chmura producenta

`upstreamEnabled` włącza lub wyłącza transparentne przekazywanie w obu kierunkach. W nowych instancjach przekazywanie jest wyłączone; aktualizacja nie zmienia zapisanej konfiguracji. Przekazywany jest strumień protokołu urządzenia, w tym identyfikator modułu, pomiary, ustawienia i polecenia chmury.

Po wyłączeniu przekazywania adapter nie zestawia tego połączenia. Można korzystać z odczytu i sterowania lokalnego; automatyczne ACK bez serwera wymaga osobnego włączenia `autoAckWithoutUpstream` (domyślnie wyłączone). Oddzielny klient API chmury ma własne opcje. Przy aktywnym przekazywaniu polecenia producenta nie są filtrowane przez lokalne opcje zapisu.

## Dane i sterowanie

Po utracie połączenia traktuj dane jako niedostępne. Pomiary CMD01 tracą ważność po pięciu minutach, a ustawienia CMD02 po godzinie. Sprawdzaj jakość oraz czas odczytu. Sterowanie bezpośrednie wymaga ramki CMD01 lub CMD02 z bieżącej sesji z odpowiednio 182 lub 554 bajtami danych. Po włączeniu `command.rawHex` dozwolone jest wyłącznie pojedyncze zapytanie odczytu CMD06 lub CMD07 z prawidłowym CRC.

- `realtime`: dane bieżące. `realtime.Tuo` to temperatura zasilania, `realtime.Tui` temperatura powrotu, `realtime.Frequency` częstotliwość sprężarki.
- `status.effectiveFlowSetpoint`: aktualny efektywny cel regulatora. Przy aktywnej krzywej grzewczej nie należy mylić go ze stałym celem `control.heatingSetpoint`.
- `confirmedSettings` / `Einstellungen`: potwierdzony katalog ustawień. Parametry serwisowe i ochronne nie są zwykłymi nastawami codziennego użytkowania; zmieniaj je tylko ze znajomością instalacji i instrukcji producenta.
- `control.power`, `control.mode`, `control.heatingSetpoint`, `control.coolingSetpoint`, `control.hotWaterSetpoint`: codzienne sterowanie. Sprawdzaj `control.directWriteReady`, `control.lastResult` i `control.lastError`.

Nie wysyłaj równoczesnych poleceń. Sukces bezpośredniego zapisu oznacza zgodny świeży odczyt CMD02 z tego samego połączenia, nie fizyczny start sprężarki. `status.compressorDemand` jest wskaźnikiem wywnioskowanym, nie niezależnie potwierdzonym bitem żądania sprężarki. `-99` oznacza brak dostępnej wartości, nie zero. Surowe dane nie mają automatycznie potwierdzonego znaczenia.

## Rozwiązywanie problemów

| Objaw | Co sprawdzić |
| --- | --- |
| Brak połączenia | Tryb klienta W600, adres i port, trasę LAN/VPN, zaporę i wolny port adaptera. |
| Połączenie jest, dane stare | `meta.last_seen`, `meta.last_setparams` i CRC; samo TCP nie dowodzi świeżych danych. |
| Zapis odrzucony | Jawne włączenie zapisu, jedno połączenie W600, aktualny kontekst, dozwolony zakres i brak innego polecenia w toku. |
| Brak potwierdzenia zapisu | Nowy zgodny CMD02; nie traktuj samego wysłania jako sukcesu. |
| Inna temperatura zadana | Aktywna krzywa grzewcza i `status.effectiveFlowSetpoint`. |
| Chmura niedostępna | Opcje przekazywania i API, dostępność serwera, błędy upstream; lokalny odczyt może nadal działać. |

## Aktualizacja, usunięcie i zgłoszenia

Zachowaj poprzedni pakiet i kopię zapasową. Po aktualizacji lub przywróceniu sprawdź połączenie i aktualność danych. Przed usunięciem aktywnego mostu przywróć wcześniejszy cel W600, jeśli urządzenie korzystało z adaptera.

W [zgłoszeniu błędu](https://github.com/Zorax24/ioBroker.heiko/issues) podaj wersję adaptera, Node.js, kontrolera i Admin, objaw oraz zanonimizowany fragment logu. Usuń hasła, tokeny, MAC/MN, numery seryjne, adresy prywatne i dane konta. Nie udostępniaj surowych ramek ani kopii bazy bez kontroli danych prywatnych.

Szczegółowe dokumenty po angielsku: [sterowanie](../en/controls.md), [eksploatacja](../en/operations.md), [mapowanie](../../MAPPING.md), [walidacja](../en/validation.md), [historia zmian](../../README.md#changelog).
