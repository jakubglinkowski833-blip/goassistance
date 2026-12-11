# GoDetailer – zasady projektu

## Cache-busting CSS i JS

Każdy plik HTML odwołuje się do CSS i JS z parametrem wersji, np.:

```html
<link rel="stylesheet" href="assets/css/style.css?v=20261002">
<script src="assets/js/main.js?v=20261002" defer></script>
```

**Zasada:** po każdej zmianie pliku CSS lub JS podbij parametr `?v=` we wszystkich plikach HTML
na aktualną datę w formacie `YYYYMMDD` (lub inny unikalny string).

Wzorzec do zamiany (PowerShell):
```powershell
$ver = "YYYYMMDD"
Get-ChildItem *.html | ForEach-Object {
    (Get-Content $_ -Raw) `
        -replace '(style\.css|main\.js|slider\.js|lightbox\.js|contact\.js)\?v=\d+', "`$1?v=$ver" |
    Set-Content $_ -Encoding UTF8
}
```

## Bezpieczeństwo

- Nie umieszczaj nigdzie na stronie adresu e-mail (ani w HTML, ani w JS, ani w meta tagach).
- Adres e-mail do kontaktu jest obsługiwany wyłącznie przez formularz Web3Forms.

## Struktura projektu

- Strona statyczna HTML5/CSS3/vanilla JS – brak frameworków i narzędzi budowania (poza generatorem bloga, patrz niżej).
- Wszystkie podstrony: `index.html`, `cennik.html` (w menu „Detailing”), `pranie-tapicerki-meblowej.html`,
  `kontakt.html`, `realizacje.html`, `regulamin.html`, `polityka-prywatnosci.html` + blog (`blog/`, generowany).
- Stopka (CTA + mapa Google + 4 kolumny) jest skopiowana w każdym pliku HTML – zmiany wprowadzaj we wszystkich.
- Obrazki: `assets/img/` – long-cache (max-age=31536000, immutable w netlify.toml).
  **Podmieniając obrazek, zawsze nadaj mu nową nazwę pliku** – inaczej przeglądarki przez rok pokażą starą wersję.
- Folder `materialy/` jest wykluczony z gita (.gitignore).
- `404.html` – strona błędu: Netlify pokazuje ją pod każdym nieistniejącym adresem (też w podfolderach), dlatego wszystkie ścieżki zaczynają się od `/`. Ma `noindex` i nie ma jej w `sitemap.xml`. Menu i stopka są jak na blogu – po zmianie menu, stopki albo `?v=` CSS/JS zaktualizuj też `404.html`.

## Identyfikacja wizualna (GD Brandbook v1.0, listopad 2026)

- Kolory (tokeny w `:root` w `style.css`): grafit `#1C1E21`, czerwień `#A62D25`,
  czerwień jasna `#E0453A` (wyłącznie na ciemnym tle), biel ciepła `#F9F8F6`, piasek `#EFEDE9`, szary `#787878`.
- Kroje (self-hosted, `assets/fonts/`): Unbounded – nagłówki, liczby, logo; Outfit – tekst i interfejs.
- Logo: inline SVG sygnetu (dwa skosy) + linia + napis GODETAILER w Unbounded (klasa `.logo`, wariant `.logo--light` na ciemnym tle).
- Motyw skosu: `--skew: -17deg`; skosy przy prawej krawędzi, nie więcej niż dwa.
- Ikony: `favicon.svg`, `icon-32.png`, `icon-180.png` (iOS), `icon-192.png`; grafika do udostępniania: `og-godetailer.jpg` (1200×630).

## Treści

- Telefon: 727 707 513, NIP: 6812122015, Instagram: @godetailer_.
- Wizytówka Google: https://share.google/qP0JS9nb4cgNEiUn7 – ocena i liczba opinii w `assets/js/main.js` (`GD_GOOGLE`) oraz w stopce.
- Slider przed/po (tylko `realizacje.html`): pary w `window.COMPARISON_PAIRS`; PO wyświetla się po lewej, PRZED po prawej.
- Mapa Google w stopce jest opisana w polityce prywatności (pkt 5) – zmieniając mapę, zaktualizuj też politykę.

## Piksel Meta i zgoda na cookies

- ID piksela: `GD_META_PIXEL_ID` w `assets/js/main.js`. Puste ID = piksel, baner i przyciski „Ustawienia cookies” wyłączone.
- Piksel ładuje się **dopiero po kliknięciu „Akceptuję”** w banerze (decyzja w `localStorage` `gd-cookie-consent`, ważna 12 miesięcy).
  Nie dodawaj kodu piksela bezpośrednio do HTML ani tagu `<noscript>` – ominęłoby to zgodę.
- Zdarzenia: `PageView`, `Lead` (wysłany formularz, `contact.js`), `Contact` (klik w `tel:` / `wa.me`). Wysyłaj je przez `window.gdTrack()`;
  nie przekazuj do Meta danych z formularza (imię, telefon, e-mail, treść).
  Automatyczne zdarzenia Meta są wyłączone w kodzie (`fbq('set', 'autoConfig', false, ID)` przed `init`) – nie usuwaj tego.
- Przycisk „Ustawienia cookies” jest w stopce każdej strony (`.js-cookie-settings`, `data-cookie-settings`) i w polityce (pkt 9).
- Piksel jest opisany w polityce prywatności (pkt 6); domeny Meta są dopuszczone w CSP w `netlify.toml`.
- Aktualne ID: 1881996692798085 (konto reklamowe Jakub Glinkowski). Piksel ma bramkę API konwersji (openbridge) –
  jej dwa adresy (`*.ecs.us-east-2.on.aws`, `*.cloud.run`) są wpisane dokładnie w `connect-src` i opisane w polityce (pkt 6).
  Jeśli w konsoli pojawią się blokady CSP nowych adresów bramki – Meta je zmieniła: zaktualizuj CSP i politykę.

## Blog (`/blog/`, instrukcja: `BLOG.md`)

- Wpisy: `content/blog/*.md` (nagłówek wg `content/blog/_szablon.md`). HTML generuje `npm run blog`
  (`tools/blog/build.mjs`, Node bez zależności) – folder `blog/` i blok `BLOG:START…BLOG:END` w `sitemap.xml`
  są generowane: **nie edytuj ich ręcznie**, zmieniaj `.md` / generator i uruchom `npm run blog`. Wygenerowane pliki commitujemy.
- Adresy bloga bez `.html`, z ukośnikiem na końcu: `/blog/`, `/blog/<slug>/`, paginacja `/blog/strona/N/` (9 wpisów).
  Ścieżki na stronach bloga od katalogu głównego (`/assets/...`, `/kontakt.html`).
- Menu, stopka i telefon bloga są kopiowane z `cennik.html` – po zmianie menu/stopki na podstronach uruchom `npm run blog`.
  Link „Blog” jest w menu i w stopce (kolumna „Pozostałe usługi”) wszystkich podstron.
- Zdjęcia: `npm run blog:zdjecia -- <plik>` (`tools/blog/zdjecia.py`, Pillow) → `assets/img/blog/<nazwa>-<data>-{1600,800}.webp` i `-og.jpg`.
  Tylko nasze zdjęcia, tablice rejestracyjne i twarze rozmyte (`--rozmyj`). Oryginały w `content/blog/zdjecia/` (poza gitem).
- Treść: po polsku jako firma („my”), bez wymyślonych statystyk/badań/cytatów, bez „24/7”, ceny tylko linkiem do cennika.
  Fakty o naszym procesie, których nie ma na stronie, oznaczaj [DO POTWIERDZENIA] i nie publikuj bez potwierdzenia.
- SEO wpisu: jedno słowo kluczowe (tytuł, H1, lead/pierwszy akapit, adres, opis, alt), `<title>` ≤ 60, opis ≤ 155,
  jeden `[CTA]` w treści, FAQ 4–6 pytań, linki do cennika, prania mebli i formularza. Generator ostrzega o brakach.
- Wpis z przyszłą `data` czeka (pomijany jak szkic); GitHub Actions (`blog-publikacja.yml`, 17:00 UTC, gałąź `master`)
  codziennie uruchamia generator i commituje nowe wpisy. Zdjęcia do zaplanowanych wpisów commitujemy wcześniej.
  Wpisy linkują tylko do wcześniej opublikowanych wpisów.
- Pliki robocze (`*.md`, `content/`, `tools/`, `package.json`, `.github/` itd.) są blokowane 404 w `netlify.toml` –
  nowy plik roboczy w katalogu głównym dopisz do tych reguł.
- Pusty blog ma `noindex` i nie ma go w sitemap – zmienia się automatycznie po pierwszym wpisie.
- Blog nie dodaje analityki, pikseli ani cookies.
