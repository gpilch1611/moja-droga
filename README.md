# Moja Droga

Notatnik drogi w islamie + nauka angielskiego B1-B2 + przygotowania do wesela (Wedding). Aplikacja PWA (dziala offline i aktualizuje sie automatycznie).

**Strona:** https://gpilch1611.github.io/Moja-Droga/

## Struktura

- index.html — markup widokow (islam + angielski) i overlaye
- css/style.css — wszystkie style (motyw jasny/ciemny/systemowy, animacje)
- js/state.js — stan, storage (mdv4), motyw, widoki, toast
- js/islam-data.js — dane islamu + slownik i18n (IS, klucze pl/en)
- js/islam.js — silnik godzin modlitw, render sekcji islam
- js/eng-data.js, js/eng.js — tematy B1/B2 i render sekcji angielskiej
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

- index.html?go=prayers — czas modlitw, ?go=prayer — modlitwa krok po kroku, ?go=eng — angielski, ?go=wed — wedding, ?go=bhs — Bahasa Indonesia
- index.html?go=eng&topic=<id>&lv=b1|b2 — bezposrednie wejscie w temat angielskiego
- Na komputerze: 1 — sekcja Islam, 2 — Angielski, 3 — Wedding, 4 — Bahasa, ArrowLeft — wstecz, Esc — zamknij overlay
