# Blog GoAssistance – jak dodać wpis

Blog działa tak samo jak w GoDetailer: zwykłe pliki HTML generowane z plików Markdown.
Adresy: `goassistance.pl/blog/` (lista) i `goassistance.pl/blog/<slug>/` (wpis).
Wygenerowany folder `blog/` commitujemy – Netlify niczego nie buduje.

Potrzebne: Node 18+ (generator) i Python z Pillow i fontTools (`pip install pillow fonttools`, do okładek i zdjęć).

## 1. Okładka albo zdjęcie

**Okładka graficzna** (domyślnie, dopóki nie mamy własnych zdjęć z akcji):
```
npm run blog:okladka -- --nazwa rozladowany-akumulator --tytul "Rozładowany akumulator – co zrobić?" --etykieta "Awaria auta"
```
Skrypt (`tools/blog/okladka.py`) robi 3 pliki w `assets/img/blog/` (1600 px, miniatura 800 px, grafika 1200×630
do udostępniania) i wypisze nazwę do pola `zdjecie:`, np. `rozladowany-akumulator-20261214`.

**Własne zdjęcie** (gdy będzie – tylko nasze, bez stocków i AI):
```
npm run blog:zdjecia -- content/blog/zdjecia/odpalanie.jpg --rozmyj 62,70,20,8
```
- `--kadr 50,40` – który fragment ma zostać przy przycinaniu do 16:9 (w % szerokości, wysokości),
- `--rozmyj x,y,szer,wys` – rozmycie prostokąta w % zdjęcia (tablice rejestracyjne, twarze); można kilka razy.
Oryginały trzymaj w `content/blog/zdjecia/` (folder nie trafia do gita). **Obejrzyj pliki** – tablice i twarze muszą być nieczytelne.

Zdjęcie w treści wpisu: `![Opis zdjęcia](nazwa-20261214)` (też przygotowane jednym ze skryptów).

## 2. Wpis

1. Skopiuj `content/blog/_szablon.md` jako `content/blog/<adres-wpisu>.md`.
2. Uzupełnij nagłówek (tytuł, opis do 155 znaków, lead, data, kategoria `awaria`/`porady`, zdjęcie, alt, słowo kluczowe, FAQ 4–6 pytań).
3. Napisz treść: `##` sekcje, `###` podsekcje, listy, tabele, ramka `> [!WSKAZOWKA]`,
   jeden `[CTA]` w naturalnym miejscu (blok z telefonem 24/7 i formularzem).
   Linkuj do usług w cenniku (`/cennik.html#odpalanie`, `#paliwo`, `#otwieranie`, `#kolo`, `#zarowka`, `#akumulator`),
   FAQ (`/faq.html`) i formularza (`/kontakt.html`).
4. Ceny tylko przez link do cennika – nie wpisuj kwot. Bez wymyślonych statystyk i liczb.
   Fakty o naszych usługach muszą się zgadzać ze stroną (np. paliwo do 10 l, odpalanie do 5 prób, nie wymieniamy opon,
   otwieranie po sprawdzeniu dokumentów, dojazd wliczony w cenę).
5. Wpis roboczy: dodaj w nagłówku `szkic: tak` – nie trafi na stronę.
6. Wpis na później: wpisz w polu `data` przyszły dzień – wpis czeka i sam wyjdzie tego dnia (patrz niżej).
   Linkuj tylko do wpisów, które wyszły wcześniej – generator to sprawdza i zgłasza w uwagach.

## 3. Generowanie i publikacja

```
npm run blog
```
- tworzy listę, strony paginacji (po 9 wpisów), wpisy i aktualizuje `sitemap.xml` (blok `BLOG:START…BLOG:END`),
- **Błędy** (brak pola, brak okładki, zły slug) – nic nie zapisuje, popraw i uruchom ponownie,
- **Uwagi** (za długi tytuł/opis, słowo kluczowe nie występuje w tytule, leadzie, adresie, opisie, alt) – strona jest wygenerowana, ale warto poprawić.

Sprawdź lokalnie (`python -m http.server 8090` → http://localhost:8090/blog/, odśwież z Ctrl+F5), potem commit i push.

### Wpisy zaplanowane i automatyczna publikacja

- Wpis z `data` późniejszą niż dzisiejsza (czas polski) jest pomijany jak szkic: nie ma go na liście, w sitemap,
  w „Przeczytaj też” i nie powstaje jego strona.
- Zaplanowany wpis musi być kompletny i zacommitowany **razem z okładką** (automat nie ma Pythona).
- Codziennie o 18:00 zimą / 19:00 latem (17:00 UTC) GitHub Actions (`.github/workflows/blog-publikacja.yml`)
  uruchamia generator na gałęzi `main`; jeśli coś się zmieniło, commituje „Blog: publikacja wpisu RRRR-MM-DD”,
  a Netlify publikuje stronę. Ręcznie: GitHub → Actions → „Blog – publikacja wpisów” → Run workflow.
- Podgląd innego dnia: w PowerShell `$env:BLOG_DZIS='2026-12-23'; npm run blog`.
  Potem uruchom zwykłe `npm run blog` (w nowym oknie albo po `Remove-Item Env:BLOG_DZIS`) i nie commituj wyniku z udawaną datą.
- **Przed każdą lokalną zmianą zrób `git pull`** – automat sam commituje na `main`, więc bez tego będą konflikty w `blog/`.

## Dobrze wiedzieć

- Menu, stopka i telefon na blogu są kopiowane z `cennik.html`. Po zmianie stopki/menu na podstronach uruchom `npm run blog`.
- Nie edytuj ręcznie plików w `blog/` ani bloku `BLOG:START…BLOG:END` w `sitemap.xml` – zostaną nadpisane.
- Poprawiasz wpis? Dopisz `aktualizacja: RRRR-MM-DD`. Zmieniasz okładkę/zdjęcie? Wygeneruj nowe (nowa data w nazwie).
- Pliki robocze (`BLOG.md`, `content/`, `tools/`, `package.json`, `.github/`) są blokowane 404 w `netlify.toml`.
