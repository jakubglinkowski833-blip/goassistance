# GoAssistance – zasady projektu

Strona mobilnej pomocy drogowej GoAssistance (Kraków i Małopolska). Kopia układu strony GoDetailer
(`C:\Users\Kuba\Desktop\godetailer`) – **projektu GoDetailer nie ruszamy**, to osobne repo.
Lista placeholderów i rzeczy do podmiany: `PODMIEN.md`.

## Cache-busting CSS i JS

Każdy plik HTML odwołuje się do CSS i JS z parametrem wersji, np. `style.css?v=20261211`.
**Po każdej zmianie CSS lub JS podbij `?v=`** we wszystkich plikach HTML (format `YYYYMMDD` albo `YYYYMMDDnn`):

```powershell
$ver = "YYYYMMDD"
Get-ChildItem *.html | ForEach-Object {
    (Get-Content $_ -Raw) -replace '(style\.css|main\.js|contact\.js)\?v=\d+', "`$1?v=$ver" |
    Set-Content $_ -Encoding UTF8
}
```

## Bezpieczeństwo

- Adres e-mail do zgłoszeń (Gmail) nie może być w HTML ani JS – formularz idzie przez Web3Forms (klucz w `kontakt.html`).
  Wyjątek: adres kontaktowy administratora danych w polityce/regulaminie (jakubglinkowski833@gmail.com, wpisany 13.12.2026) – decyzja Kuby 11.12.2026.

## Struktura

- Statyczny HTML5/CSS3/vanilla JS, bez frameworków i narzędzi budowania.
- Strona wielostronicowa (nie wizytówka – decyzja Kuby 12.12.2026). Podstrony: `index.html` (hero, jak działamy, usługi,
  galeria, przewaga, 4 pytania FAQ – zajawki z linkami do podstron), `cennik.html`, `o-nas.html`, `faq.html`, `kontakt.html`,
  `regulamin.html`, `polityka-prywatnosci.html`, `404.html` (ścieżki od `/`, `noindex`, poza sitemap).
- Menu i stopka linkują do podstron, nie do kotwic na stronie głównej. Nowa podstrona → menu i stopka we wszystkich plikach + `sitemap.xml`.
- Menu, CTA ze stopki, stopka i pasek „Zadzwoń” są skopiowane w każdym pliku HTML – zmiany wprowadzaj we wszystkich.
- FAQ: pełna lista w `faq.html` **i** w schema `FAQPage` w jej `<head>`; pierwsze 4 pytania także na `index.html`.
  Zmieniając pytania, popraw wszystkie trzy miejsca.
- Zdjęcia tymczasowe: `images/placeholders/` (Unsplash, opis w `PODMIEN.md`). Ikony/logo/OG: `assets/img/` – long-cache,
  więc podmieniając obrazek w `assets/img/`, nadaj mu nową nazwę pliku.

## Identyfikacja (wg brandbooka GoDetailer, nowe kolory – paleta robocza)

- **Wszystkie kolory są w `:root` w `assets/css/style.css`** (sekcja „PALETA GoAssistance”). Nie wpisuj kolorów marki w HTML.
- Strona biała; akcent żółty `#FFC400`, grafit `#141414`; pomarańczowy `#FF7A00` tylko jako hover przycisku.
- **Żółty nigdy jako tekst na białym** – tylko tła przycisków, paski, skosy, ikony albo tekst na ciemnych sekcjach.
  Na żółtych przyciskach ciemny tekst (`--on-accent`). Akcent w tekście na jasnym tle = `--accent-ink` (grafit).
- Kroje (self-hosted, `assets/fonts/`): Unbounded (nagłówki, logo) + Outfit (tekst).
- Logo na stronie: inline SVG sygnetu + linia + napis GOASSISTANCE (klasa `.logo`, `.logo--light` na ciemnym).
  Pliki logo (SVG, wersje: pełne, bez opisu, sygnet, napis × pełny kolor / negatyw / czarne / białe): `assets/img/logo/`.
- Skos: `--skew: -17deg`, najwyżej dwa skosy przy prawej krawędzi.

## Treści

- Telefon: 727 707 513 (`tel:+48727707513`, WhatsApp `https://wa.me/48727707513`) – ten sam co GoDetailer. Godziny: 24/7.
  Obszar: Kraków i okolice, A4, S7, Zakopianka. NIP 6812122015 (jak GoDetailer). Domena: goassistance.pl (kupiona 13.12.2026 w cyber_Folks).
- Nie piszemy „mobilna pomoc drogowa” – tylko „pomoc drogowa” (decyzja Kuby 13.12.2026).
- Piszemy jako firma („my”). Bez wymyślonych liczb, opinii, lat doświadczenia.
- Jedno brzmienie wszędzie: obszar „Kraków i okolice, A4, S7 i Zakopianka”, godziny „całodobowo – 24/7”,
  miejsca „na ciasne osiedla oraz do garaży podziemnych i wielopoziomowych”, „dojazd jest wliczony w cenę”.
- Zgoda w formularzu jak w GoDetailer: „Akceptuję regulamin i wyrażam zgodę na przetwarzanie… polityką prywatności GoAssistance” (pole `rodo` + `rodo_zgoda`).
- Ceny (13.12.2026): odpalanie od 100 zł, dowóz paliwa od 150 zł + koszt paliwa, otwieranie od 180 zł, wymiana koła od 120 zł, wymiana żarówki od 70 zł, wymiana akumulatora od 130 zł + cena akumulatora (usługa potwierdzona 13.12.2026). Te same ceny są w grafikach (`Desktop\Go Group\GoAssistance\grafiki meta\_szablon\content.json`) – zmieniając je, popraw oba miejsca.
- Płatność: gotówka, karta, BLIK, przelew (po wykonaniu usługi).
- Cena: jedna cena za usługę, bez osobnej opłaty za dojazd. Odpalanie: do 5 prób w cenie. Paliwo: do 10 l. Otwieranie: bezinwazyjne. Bez ładowania EV.
- Doliczamy tylko: koszt paliwa wg potwierdzenia ze stacji (dowóz paliwa) i cenę akumulatora (wymiana akumulatora) – ceny w danych usług `price`/`opt`.
  Odwołanie po wyjeździe (lub brak auta i klienta przez 15 minut): 70% ustalonej ceny. Sytuacja inna niż opisana przez telefon
  (np. brak zapasu), przez którą nie da się wykonać usługi: 70% ustalonej ceny.
- Niepotwierdzone usługi/zdania oznaczone `<!-- DO POTWIERDZENIA -->`, braki w treści `[DO UZUPEŁNIENIA]`.
- Opinii nie ma (sekcja usunięta na prośbę Kuby) – nie dodawaj zmyślonych.

## Prywatność i skrypty

- Brak analityki i pikseli → brak banera cookies. Kod piksela z GoDetailer jest w `main.js`, ale wyłączony (`GD_META_PIXEL_ID = ''`).
  Dodając jakiekolwiek narzędzie śledzące: baner zgody + aktualizacja polityki (pkt 4 i 7) + CSP w `netlify.toml`.
- Mapa Google w stopce ładuje się dopiero po kliknięciu „Pokaż mapę” (`.js-map-load` w `main.js`).
- Geolokalizacja (`contact.js`) wymaga HTTPS i `geolocation=(self)` w `Permissions-Policy` (`netlify.toml`).

## Blog (`/blog/`, instrukcja: `BLOG.md`) – kopia bloga GoDetailer

- Wpisy: `content/blog/*.md` (nagłówek wg `content/blog/_szablon.md`). HTML generuje `npm run blog`
  (`tools/blog/build.mjs`, Node bez zależności) – folder `blog/` i blok `BLOG:START…BLOG:END` w `sitemap.xml`
  są generowane: **nie edytuj ich ręcznie**. Wygenerowane pliki commitujemy.
- Kategorie: `awaria`, `porady`. Menu, stopka i telefon bloga są kopiowane z `cennik.html` – po zmianie menu/stopki uruchom `npm run blog`.
- Okładki wpisów: `npm run blog:okladka` (`tools/blog/okladka.py`, grafika w kolorach marki z tytułem) – dopóki nie ma własnych zdjęć.
  Własne zdjęcia: `npm run blog:zdjecia` (tablice i twarze rozmyte). Bez stocków, AI i zdjęć z cudzych stron.
- Treść: po polsku jako firma („my”), neutralnie płciowo wobec czytelnika, bez wymyślonych statystyk, ceny tylko linkiem do cennika.
  Fakty o usługach zgodne ze stroną (24/7, obszar, paliwo do 10 l, 5 prób odpalania, dojazd w cenie, nie wymieniamy opon, nie holujemy).
- SEO wpisu: jedno słowo kluczowe (tytuł, lead, adres, opis, alt), `<title>` ≤ 60, opis ≤ 155, jeden `[CTA]`, FAQ 4–6 pytań.
- Wpis z przyszłą `data` czeka; GitHub Actions (`.github/workflows/blog-publikacja.yml`, 17:00 UTC, gałąź `main`)
  codziennie generuje blog i commituje nowe wpisy → Netlify publikuje. **Przed pracą w repo zrób `git pull`** (automat commituje na `main`).
  Wpisy linkują tylko do wcześniej opublikowanych wpisów (generator to sprawdza).
- Harmonogram startowy: 10 wpisów 14–23.12.2026 (codziennie jeden).

## Podgląd lokalny

- `python -m http.server` pozwala przeglądarce trzymać stare HTML w pamięci – po zmianach widać starą wersję.
  Do podglądu używaj serwera z nagłówkiem `Cache-Control: no-store` albo odświeżaj z Ctrl+F5.
- Przycisk w menu pokazuje numer (≥1241 px) albo „Zadzwoń” (901–1240 px) – klasy `.nav__cta-num` / `.nav__cta-txt`.

## Google Search Console

- `googlee4147e928b5ee068.html` w katalogu głównym to plik weryfikacji Search Console (14.12.2026) – **nie usuwać i nie zmieniać**, inaczej Google cofnie weryfikację.

## Deploy

- Netlify, `publish = "."` (jak GoDetailer). Pliki robocze (`CLAUDE.md`, `PODMIEN.md`) blokowane 404 w `netlify.toml`.
- **Nie publikować bez zgody Kuby.** Kroki: `PODMIEN.md` → sekcja „Deploy”.
