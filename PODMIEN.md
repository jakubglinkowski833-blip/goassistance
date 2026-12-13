# PODMIEŃ – co jest tymczasowe na stronie GoAssistance

Stan na 13.12.2026 (po poprawkach). Plik roboczy (nie jest publikowany – blokada 404 w `netlify.toml`).
Po każdej podmianie odhacz pozycję.

---

## 1. Co jest już wpisane, a co zostało

Wpisane (decyzje Kuby 13.12.2026): telefon **727 707 513** (też WhatsApp i przycisk w menu), **24/7**,
NIP **6812122015**, obszar **Kraków i okolice, A4, S7 i Zakopianka**, paliwo **do 10 l**, odpalanie **do 5 prób w cenie**,
**dojazd wliczony w cenę** (jedna cena za usługę), bezinwazyjne otwieranie, bez ładowania EV, tekst „O nas”.
Zasady cen (13.12.2026): paliwo – do ceny usługi **koszt paliwa wg potwierdzenia ze stacji**; akumulator – **cena akumulatora + nasza cena**;
odwołanie po wyjeździe – **70% ustalonej ceny**; sytuacja inna niż opisana przez telefon (np. brak koła zapasowego) – **pełna ustalona cena**.
W regulaminie i polityce: **Jakub Glinkowski** (jak w regulaminie GoDetailer), daty 13.12.2026.

Zostało (wyszukaj w folderze – VS Code: Ctrl+Shift+F):

| Placeholder | Gdzie | Co wpisać |
|---|---|---|
| `[DOMENA]` | canonical, og:url, og:image, schema, `sitemap.xml`, `robots.txt`, regulamin | np. `goassistance.pl` (bez `https://` i bez `/` na końcu) – polecenie niżej |
| `od XX zł` | karty usług (`index.html`), tabela i opisy (`cennik.html`), lista usług w formularzu (`kontakt.html`) | ceny „od” dla 6 usług |
| `[ADRES]` | regulamin (§ 1, § 9, § 10), polityka pkt 1 | adres do korespondencji i reklamacji (dla konsumentów to wymagana informacja) |
| `[EMAIL]` | regulamin (§ 1, § 9, § 10), polityka (pkt 1 i 6) | e-mail do spraw danych, reklamacji i odstąpienia. W GoDetailer zasada „żadnego e-maila na stronie” (spam) – rozważ osobny adres |

### Podmiana domeny jednym poleceniem (PowerShell, w folderze `goassistance`)

```powershell
Get-ChildItem -Recurse -Include *.html,*.xml,*.txt | ForEach-Object {
  $t = Get-Content $_ -Raw -Encoding UTF8
  Set-Content $_ $t.Replace('[DOMENA]', 'goassistance.pl') -Encoding UTF8 -NoNewline
}
```

---

## 2. Regulamin i polityka – decyzje

Oba dokumenty to **projekty** na bazie regulaminu GoDetailer. Przed publikacją najlepiej dać je do przejrzenia prawnikowi.
Daty (13.12.2026) zmień na dzień publikacji.

| Miejsce | Stan | Do decyzji |
|---|---|---|
| regulamin § 6 ust. 3 | `[XX] minut` | ile czekacie na klienta, zanim naliczycie opłatę za odwołanie (70% ceny), gdy na miejscu nie ma ani auta, ani klienta |
| regulamin § 3 ust. 5 | wpisane domyślnie: potwierdzenie umowy **SMS-em albo przez WhatsApp** | sprawdź, czy tak będziesz robić (przy umowie przez telefon to obowiązek) |
| regulamin § 5 ust. 3 | wpisane (decyzja 13.12): sytuacja inna niż opisana przez klienta → **pełna ustalona cena** | warto, żeby prawnik sprawdził, czy zapis nie zostanie uznany za niedozwolony wobec konsumentów |
| regulamin § 7 ust. 4 | `<!-- DO POTWIERDZENIA -->` | wpisane: cena odpalania obejmuje do 5 prób i należy się także, gdy auto nie odpali |
| regulamin § 7 ust. 5 | `<!-- DO POTWIERDZENIA -->` | wymiana akumulatora: cena akumulatora + nasza cena (decyzja 13.12); sprawdź BDO i opłatę depozytową |
| regulamin § 10 ust. 2 | – | sprawdź z prawnikiem numerację: pilna naprawa to art. 38 ust. 1 **pkt 8**, usługa w pełni wykonana – **pkt 1** |
| polityka pkt 5 | wpisane jak w GoDetailer: wszystkie zgłoszenia max 3 lata od ostatniego kontaktu | – |

---

## 3. Zdjęcia tymczasowe (`images/placeholders/`)

Wszystkie z **Unsplash** (licencja Unsplash – darmowe użycie komercyjne, podpis nie jest wymagany). Sprawdzone: bez widocznych logo innych firm.
Podmieniając, zapisz swoje zdjęcie pod **tą samą nazwą** (`.webp`, ok. 1600 px szer. dla hero, 900 px dla galerii) albo zmień ścieżkę w HTML/CSS.

| Plik | Gdzie użyty | Jakie ujęcie zrobić na podmianę | Źródło (autor) |
|---|---|---|---|
| `hero-parking-podziemny-zolte-pasy.webp` | strona główna, hero (zdjęcie w skosie po prawej) – ścieżka w `style.css` (`.hero__photo::before`) | **Wasze auto GoAssistance w garażu podziemnym** krakowskiego osiedla, kadr pionowy lub środek kadru na aucie (skos przycina boki); najlepiej z odpalaniem/boosterem w kadrze, bez tablic i twarzy | [Sven Mieke](https://unsplash.com/photos/yellow-and-black-stripe-floor-lOgR82HSQKM) |
| `galeria-wjazd-do-garazu-podziemnego.webp` | strona główna, galeria „Pomagamy tam, gdzie stoi Twoje auto” – 1. zdjęcie | wasze auto zjeżdżające rampą do garażu podziemnego (widać, że osobówka się mieści) | [KC Shum](https://unsplash.com/photos/an-empty-parking-garage-with-a-ramp-leading-up-to-it-4or9wfgs9Tg) |
| `galeria-garaz-podziemny.webp` | galeria – 2. zdjęcie | interwencja w garażu podziemnym: wasze auto obok auta klienta, otwarta maska, lampa | [Finn IJspeert](https://unsplash.com/photos/a-parking-garage-filled-with-lots-of-parked-cars-ukkNAM7doI0) |
| `galeria-odpalanie-kable-rozruchowe.webp` | galeria – 3. zdjęcie | booster/kable podłączone do akumulatora, zbliżenie (bez logo producenta auta/boostera) | [Daniel @ bestjumpstarterreview.com](https://unsplash.com/photos/black-and-brown-handle-hand-tool-ovGrEUgrkyE) |
| `galeria-kanister-z-paliwem.webp` | galeria – 4. zdjęcie | wasz kanister przy wlewie paliwa auta klienta | [Andreas Jørnvil](https://unsplash.com/photos/yellow-diesel-jerrycan-on-autumn-leaves-uM1I48Wfml0) |
| `galeria-zakladanie-kola-zapasowego.webp` | galeria – 5. zdjęcie | zakładanie dojazdówki, klucz udarowy, kamizelka/odzież z logo GoAssistance | [Erik Mclean](https://unsplash.com/photos/person-tightening-car-wheel-lug-nut-xNkqQ1jNgsc) |
| `galeria-otwieranie-drzwi-auta.webp` | galeria – 6. zdjęcie | otwieranie drzwi auta (narzędzia do otwierania, bez pokazywania techniki w szczegółach) | [Markus Spiske](https://unsplash.com/photos/person-holding-car-door-_Prexn5cQAI) |

Zdjęcia galerii są przycinane do proporcji 3:4 (pion) – rób ujęcia z ważnym elementem w środku kadru.
Tablice rejestracyjne i twarze rozmywaj (jak w GoDetailer).

---

## 4. Logo i grafiki

| Plik | Stan | Co zrobić |
|---|---|---|
| `assets/img/logo/GOASSISTANCE_*.svg` (16 plików: logo pełne, bez opisu, sygnet, napis × pełny kolor / negatyw / czarne / białe) | **Wersja robocza Claude**, nie od Graphic Line: ten sam sygnet, linia i krój Unbounded Medium co w logo GoDetailer, to samo rozstrzelenie liter; napis „GOASSISTANCE”, opis „MOBILNA POMOC DROGOWA \| KRAKÓW I MAŁOPOLSKA” (Outfit). Kolory: pełny kolor = żółty skos + grafit; negatyw = żółty + biały | zatwierdź albo zamów finalną wersję u Graphic Line (pliki są dobrym punktem wyjścia) |
| Logo w menu i stopce | inline SVG + napis w CSS (jak w GoDetailer) | podmienić tylko, jeśli zmieni się znak |
| `favicon.ico`, `assets/img/favicon.svg`, `icon-32/180/192/512.png` | sygnet negatyw (żółty + biały) na grafitowym kwadracie – lepiej widoczny w kartach przeglądarki niż żółty na białym | zatwierdź |
| `assets/img/og-goassistance.jpg` (1200×630) | grafika do udostępniania (Facebook, WhatsApp): hasło + logo, grafit + żółty | możesz podmienić na zdjęcie z waszą akcją (zmień też nazwę pliku i adres w `og:image`) |

---

## 5. Inne tymczasowe elementy

- [ ] **Formularz (Web3Forms)** – używa tego samego klucza co GoDetailer, więc zgłoszenia przyjdą na Twojego Gmaila z tematem „Nowe zgłoszenie – GoAssistance”. Po publikacji wyślij testowe zgłoszenie. Jeśli w panelu Web3Forms masz ograniczenie domen – dopisz nową domenę (albo załóż osobny klucz dla GoAssistance i podmień `access_key` w `kontakt.html`).
- [ ] **Przycisk „Wyślij moją lokalizację”** działa tylko przez HTTPS (na Netlify będzie OK). Sprawdź na telefonie po publikacji.
- [ ] **WhatsApp** – linki na 727 707 513 (ten sam numer co GoDetailer). Jeśli GoAssistance nie ma mieć WhatsAppa, usuń przycisk w pasku na telefonie, w stopce i w kontakcie.
- [ ] **Brak Facebooka/Instagrama** – w GoDetailer były ikony; dodaj, gdy GoAssistance będzie miało profile.
- [ ] **Mapa w stopce** – pokazuje okolice Krakowa (wyszukiwanie „Kraków, małopolskie”). Gdy założysz wizytówkę Google GoAssistance, podmień adres w `data-map-src` (wszystkie strony) na mapę wizytówki.
- [ ] **Opinie** – sekcja usunięta (na Twoją prośbę). Wróci, gdy będą prawdziwe opinie.
- [ ] **Oznaczone `<!-- DO POTWIERDZENIA -->`**: wymiana akumulatora (karta na głównej, opis w cenniku, regulamin § 2 i § 7), dowóz paliwa (rozliczenie), odpalanie – opłata przy nieudanych 5 próbach (regulamin § 7 ust. 4), FAQ „Czy muszę czekać przy aucie?”. Ładowanie EV usunięte (13.12).
- [ ] **FAQ** jest w `faq.html` (+ schema `FAQPage` w jej `<head>`), a pierwsze 4 pytania także na `index.html` – zmieniając FAQ, popraw wszystkie miejsca.

---

## 6. Uwagi z wiki (warto sprawdzić przed startem)

- **Paliwo**: wg notatek z 10.12.2026 obrót paliwami wymaga koncesji URE, a działalność nierejestrowana nie obejmuje działalności koncesjonowanej. Ustal z księgowym, jak rozliczać paliwo (np. klient płaci za paliwo osobno), zanim usługa pójdzie na stronę na stałe.
- **Otwieranie auta**: dowód rejestracyjny często leży w zamkniętym aucie. Strona i regulamin mówią „przed otwarciem” (tak jak chciałeś) – rozważ zapis „przed otwarciem lub zaraz po otwarciu, zanim oddamy auto”.
- **Limit NDG** jest wspólny z GoDetailer (kwartalny).
- **A4 i S7** (13.12 dodane do obszaru): we wcześniejszej analizie Claude odradzał zlecenia z A4/S7 bez lawety i oznakowanego auta (bezpieczeństwo na pasie awaryjnym). Sprawdź też, czy na płatnym odcinku A4 Kraków–Katowice operator nie ma własnych zasad dla pomocy drogowej.

---

## 7. Deploy (Netlify) – NIE publikować bez Twojej zgody

1. Uzupełnij: `[DOMENA]`, ceny, `[ADRES]`, `[EMAIL]` i `[XX] minut` (regulamin § 6).
2. Utwórz prywatne repo na GitHubie (np. `goassistance`) i wypchnij: `git remote add origin …` → `git push -u origin main`.
3. Netlify → Add new site → Import from GitHub → repo `goassistance`. Build command: puste, publish directory: `.` (jest w `netlify.toml`).
4. Domena: kup `[DOMENA]` (wg wiki goassistance.pl wyglądała na wolną 8.12), w Netlify → Domain management dodaj ją i ustaw DNS u rejestratora; HTTPS włączy się automatycznie.
5. Po publikacji: test formularza, przycisku lokalizacji, `https://[DOMENA]/PODMIEN.md` i `/CLAUDE.md` → mają dawać 404; dodaj stronę do Google Search Console i wyślij `sitemap.xml`.
