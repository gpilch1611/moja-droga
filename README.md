# Moja Droga

## Audyt i zasady treści

- Aplikacja ma trzy główne sekcje: Islam, Wedding i Bahasa.
- Instrukcje wudu i salat są materiałem edukacyjnym. W szczegółach mogą występować różnice między szkołami prawa; przy nauce konkretnej szkoły skonsultuj gesty i praktykę z kompetentnym nauczycielem.
- Wudu: kolejność głównych czynności odpowiada opisanemu w hadisach wzorcowi; płukanie ust i nosa jest zebrane w jeden punkt, a dawne końcowe zdanie szahady usunięto z listy kroków.
- Salat: dua otwierająca nie jest pokazana; „Rabbighfir li” występuje raz. Gesty uniesienia rąk i wskazania palcem są opisane przy odpowiednich etapach.
- Podstawa do weryfikacji: [Sunan an-Nasa’i 116 — opis wudu](https://sunnah.com/nasai/1), [Sahih al-Bukhari 735 — podnoszenie rąk](https://sunnah.com/bukhari/10/129-133), [Sunan Abi Dawud 987 — palec w tashahhud](https://sunnah.com/abudawud/2/598). Opis szkół i obowiązkowych elementów wudu: [SeekersGuidance, Shafi‘i fiqh](https://seekersguidance.org/answers/purity-shafii-fiqh/is-sequence-tartib-of-the-sunna-elements-of-ablution-necessary/).
- Po zmianie skryptów JavaScript trzeba podbić wersję Service Workera i sprawdzić, czy pliki precache istnieją.
- Dostępne kontrole: `node test/smoke.js`, `node test/load.js`, `node test/compat.js`, `node test/bhs.js`. Urządzenia mobilne i rzeczywista przeglądarka wymagają osobnego sprawdzenia.
Notatnik drogi w islamie + przygotowania do wesela (Wedding) + nauka Bahasa Indonesia. Aplikacja PWA (dziala offline i aktualizuje sie automatycznie).

**Strona:** https://gpilch1611.github.io/Moja-Droga/

## Struktura

- index.html — markup widokow (Islam, Wedding, Bahasa) i overlaye
- css/style.css — wszystkie style (motyw jasny/ciemny/systemowy, animacje)
- js/state.js — stan, storage (mdv4), motyw, widoki, toast
- js/islam-data.js — dane islamu + slownik i18n (IS, klucze pl/en)
- js/islam.js — silnik godzin modlitw, render sekcji islam
- js/wedding.js — notatnik weselny (wedding)
- js/bhs-data.js, js/bhs.js — Bahasa Indonesia: łamańce językowe, pantun, idiomy + mowa id-ID
- js/progress.js — aktywnosc, seria, kamienie milowe, profil, konfetti, animacje
- js/features.js — cel dzienny, przypomnienia, wake lock, kopiowanie, udostepnianie, kopie, strefa ryzyka, tryb offline, skroty
- sw.js — Service Worker (auto-update, precache)
- tools/bump-sw.js — podbicie wersji cache + test dymny
- tools/browser-check.js — test w prawdziwej przegladarce (Chrome/Edge przez CDP, widok 390x844)
- tools/screenshots.js — zrzuty ekranu sekcji Bahasa (jasny + ciemny motyw) do oceny wizualnej
- test/smoke.js — test dymny (zasoby, skladnia, id, i18n, manifest, precache)
- test/load.js — test ladowania: wykonuje caly JS na atrapach DOM i wykrywa bledy przy starcie
- test/compat.js — nowy JS na starym HTML z cache (brak nowych elementow nie moze wywalic aplikacji)
- test/bhs.js — sekcja Bahasa: integralnosc danych (PL/EN) + render listy, karty, licznikow i mowy

## Test

	node test/smoke.js
	node test/load.js
	node test/compat.js
	node test/bhs.js

Opcjonalnie, jezeli w systemie jest Chrome/Edge (prawdziwa przeglądarka + zrzuty ekranu):

	node tools/browser-check.js
	node tools/screenshots.js

## Aktualizacja

Po edycji plikow:

	git add -A; git commit -m 'opis'; git push

Aplikacja na telefonie pobierze nowa wersje automatycznie przy kolejnym otwarciu.
Po zmianach w js/ warto podbic wersje cache (i od razu uruchomic testy):

	node tools/bump-sw.js

## Skroty i glebsze linki

- index.html?go=prayers — czas modlitw, ?go=prayer — modlitwa krok po kroku, ?go=wed — wedding, ?go=bhs — Bahasa Indonesia
- Na komputerze: 1 — Islam, 2 — Wedding, 3 — Bahasa, ArrowLeft — wstecz, Esc — zamknij overlay
