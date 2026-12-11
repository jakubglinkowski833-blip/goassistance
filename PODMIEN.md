# PODMIEŃ – co jest tymczasowe na stronie GoAssistance

Stan na 11.12.2026. Plik roboczy (nie jest publikowany – blokada 404 w `netlify.toml`).
Po każdej podmianie odhacz pozycję.

---

## 1. Dane do wpisania (placeholdery w tekście)

Wyszukaj placeholder w całym folderze (VS Code: Ctrl+Shift+F) albo podmień od razu we wszystkich plikach komendą z pkt 1.1.

| Placeholder | Gdzie | Co wpisać |
|---|---|---|
| `[NUMER]` | wszystkie strony (hero, menu, karty usług, pasek „Zadzwoń”, stopka, regulamin, polityka) – 37× | numer do wyświetlenia, np. `600 100 200` |
| `+48NUMER` | linki `tel:` i schema `telephone` | numer w formacie `+48600100200` |
| `48NUMER` (w `https://wa.me/48NUMER`) | WhatsApp: stopka, pasek na telefonie, kontakt | numer bez plusa, np. `48600100200` (albo usuń WhatsApp, jeśli ma go nie być) |
| `[DOMENA]` | canonical, og:url, og:image, schema, `sitemap.xml`, `robots.txt`, regulamin – 16× + 2 pliki | np. `goassistance.pl` (bez `https://` i bez `/` na końcu) |
| `[GODZINY PRACY]` | hero, kontakt, cennik, stopka – 9× | np. `pon.–sob. 6:00–22:00`. **Nie pisz „24/7”, dopóki nie potwierdzisz.** Gdy godziny będą znane, dopisz też `"openingHours"` do schema `LocalBusiness` w `index.html` |
| `od XX zł` | karty usług (`index.html`), tabela i opisy (`cennik.html`), lista usług w formularzu (`kontakt.html`) – 28× | ceny „od” dla 7 usług |
| `[IMIĘ I NAZWISKO]` | stopka, regulamin § 1, polityka pkt 1, klauzula pod formularzem | dane usługodawcy |
| `[ADRES]` | stopka, regulamin (§ 1, § 9, § 10), polityka pkt 1 | adres do korespondencji/reklamacji |
| `[NIP]` | stopka, regulamin § 1, polityka pkt 1 | NIP (czy ten sam co GoDetailer?) |
| `[EMAIL]` | regulamin (§ 1, § 9, § 10), polityka (pkt 1 i 6) | adres e-mail do kontaktu w sprawach danych i reklamacji. Uwaga: w GoDetailer zasada była „żadnego e-maila na stronie” (spam) – rozważ osobny adres tylko do tych spraw |
| `[DATA WEJŚCIA W ŻYCIE]` | regulamin – nagłówek | data publikacji regulaminu |
| `[DATA]` | polityka – nagłówek | data publikacji polityki |
| `[DO UZUPEŁNIENIA: kilka zdań o naszym zespole]` | `o-nas.html` (nagłówek strony) | 1–3 zdania o zespole (bez liczb, których nie da się potwierdzić) |

### 1.1. Podmiana jednym poleceniem (PowerShell, w folderze `goassistance`)

```powershell
$map = [ordered]@{
  '[NUMER]'         = '600 100 200'
  '+48NUMER'        = '+48600100200'
  'wa.me/48NUMER'   = 'wa.me/48600100200'
  '[DOMENA]'        = 'goassistance.pl'
  '[GODZINY PRACY]' = 'pon.–sob. 6:00–22:00'
}
Get-ChildItem -Recurse -Include *.html,*.xml,*.txt | ForEach-Object {
  $t = Get-Content $_ -Raw -Encoding UTF8
  foreach ($k in $map.Keys) { $t = $t.Replace($k, $map[$k]) }
  Set-Content $_ $t -Encoding UTF8 -NoNewline
}
```

(wartości po prawej to przykłady – wpisz swoje; ceny `od XX zł` podmień ręcznie, bo każda usługa ma inną)

---

## 2. Regulamin i polityka – decyzje i placeholdery

Oba dokumenty to **projekty** na bazie regulaminu GoDetailer. Przed publikacją najlepiej dać je do przejrzenia prawnikowi.

### Regulamin (`regulamin.html`)
| Miejsce | Placeholder | Do decyzji |
|---|---|---|
| § 3 ust. 5 | `[DO UZUPEŁNIENIA: np. SMS-em lub e-mailem]` | jak potwierdzasz klientowi zawarcie umowy na trwałym nośniku (przy umowie przez telefon to obowiązek) |
| § 5 ust. 3 | `[DO UZUPEŁNIENIA: czy w takim przypadku pobieramy opłatę za dojazd…]` | co, gdy na miejscu problem jest inny niż zgłoszony i klient rezygnuje |
| § 6 ust. 2 | `[XX zł]` | opłata za dojazd przy odwołaniu, gdy jesteście w drodze |
| § 6 ust. 3 | `[XX] minut` | ile czekacie na klienta, zanim naliczycie opłatę za dojazd |
| § 7 ust. 3 | `do [XX] l` + `Zasady rozliczenia paliwa: [DO UZUPEŁNIENIA]` | limit litrów i sposób rozliczenia paliwa (patrz pkt 6 – koncesja) |
| § 7 ust. 4 | `[DO UZUPEŁNIENIA: opłata za dojazd / za próbę]` | ile kosztuje, gdy auto mimo próby nie odpali |
| § 7 ust. 5 | `[DO UZUPEŁNIENIA]` | zasady wymiany akumulatora i ładowania EV (albo usuń, jeśli tych usług nie będzie) |
| § 11 ust. 3 | `[DO UZUPEŁNIENIA: czy wyrażamy zgodę…]` | czy zgadzasz się na pozasądowe rozwiązywanie sporów (trzeba to jasno napisać) |
| § 10 ust. 2 | – | sprawdź z prawnikiem numerację: pilna naprawa to art. 38 ust. 1 **pkt 8**, usługa w pełni wykonana – **pkt 1** (w tekście nie podałem numerów punktów, tylko treść) |

### Polityka prywatności (`polityka-prywatnosci.html`)
| Miejsce | Placeholder | Do decyzji |
|---|---|---|
| pkt 4 | `[DO POTWIERDZENIA: siedziba dostawcy…]` | sprawdź w regulaminie Web3Forms, gdzie przetwarza dane i na jakiej podstawie |
| pkt 4 | `[DO UZUPEŁNIENIA: biuro rachunkowe…]` | dopisz biuro rachunkowe i inne narzędzia, jeśli z nich korzystasz (albo usuń linijkę) |
| pkt 5 | `[DO UZUPEŁNIENIA, np. 12 miesięcy]` | jak długo trzymasz zgłoszenia, które nie zakończyły się zleceniem |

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
- [ ] **WhatsApp** – linki na `[NUMER]`. Jeśli GoAssistance nie ma mieć WhatsAppa, usuń przycisk w pasku na telefonie, w stopce i w kontakcie.
- [ ] **Brak Facebooka/Instagrama** – w GoDetailer były ikony; dodaj, gdy GoAssistance będzie miało profile.
- [ ] **Mapa w stopce** – pokazuje okolice Krakowa (wyszukiwanie „Kraków, małopolskie”). Gdy założysz wizytówkę Google GoAssistance, podmień adres w `data-map-src` (wszystkie strony) na mapę wizytówki.
- [ ] **Opinie** – sekcja usunięta (na Twoją prośbę). Wróci, gdy będą prawdziwe opinie.
- [ ] **Usługi oznaczone `<!-- DO POTWIERDZENIA -->`**: wymiana akumulatora, ładowanie EV (karty na głównej, opisy w cenniku, regulamin § 2 i § 7), dowóz paliwa (rozliczenie), FAQ „Czy muszę czekać przy aucie?”.
- [ ] **FAQ** z `[DO UZUPEŁNIENIA]`: „Co jeśli auto nie odpali?” (opłata), „Ile kosztuje dojazd?”; `[XX] l` w „Jakie paliwo przywozicie i ile?”. FAQ jest w `faq.html` (+ schema `FAQPage` w jej `<head>`), a pierwsze 4 pytania także na `index.html` – zmieniaj wszystkie miejsca.
- [ ] **Cennik** – wiersz „Dojazd: [DO UZUPEŁNIENIA]”.

---

## 6. Uwagi z wiki (warto sprawdzić przed startem)

- **Paliwo**: wg notatek z 10.12.2026 obrót paliwami wymaga koncesji URE, a działalność nierejestrowana nie obejmuje działalności koncesjonowanej. Ustal z księgowym, jak rozliczać paliwo (np. klient płaci za paliwo osobno), zanim usługa pójdzie na stronę na stałe.
- **Otwieranie auta**: dowód rejestracyjny często leży w zamkniętym aucie. Strona i regulamin mówią „przed otwarciem” (tak jak chciałeś) – rozważ zapis „przed otwarciem lub zaraz po otwarciu, zanim oddamy auto”.
- **Limit NDG** jest wspólny z GoDetailer (kwartalny).

---

## 7. Deploy (Netlify) – NIE publikować bez Twojej zgody

1. Uzupełnij przynajmniej: `[NUMER]`, `[DOMENA]`, `[GODZINY PRACY]`, ceny, dane w regulaminie i polityce.
2. Utwórz prywatne repo na GitHubie (np. `goassistance`) i wypchnij: `git remote add origin …` → `git push -u origin main`.
3. Netlify → Add new site → Import from GitHub → repo `goassistance`. Build command: puste, publish directory: `.` (jest w `netlify.toml`).
4. Domena: kup `[DOMENA]` (wg wiki goassistance.pl wyglądała na wolną 8.12), w Netlify → Domain management dodaj ją i ustaw DNS u rejestratora; HTTPS włączy się automatycznie.
5. Po publikacji: test formularza, przycisku lokalizacji, `https://[DOMENA]/PODMIEN.md` i `/CLAUDE.md` → mają dawać 404; dodaj stronę do Google Search Console i wyślij `sitemap.xml`.
