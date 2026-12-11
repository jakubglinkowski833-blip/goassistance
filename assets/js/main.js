/* Navigation hamburger + active link */
(function () {
  const hamburger = document.querySelector('.nav__hamburger');
  const navLinks = document.querySelector('.nav__links');

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
      document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    });
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // Mark active nav link
  const path = location.pathname.replace(/\/$/, '');
  document.querySelectorAll('.nav__links a').forEach(a => {
    const href = a.getAttribute('href').replace(/\/$/, '');
    const isHome = (href === 'index.html' || href === '.' || href === '') && (path === '' || path.endsWith('index.html'));
    const isBlog = href === '/blog' && (path === '/blog' || path.indexOf('/blog/') === 0); // lista i wpisy
    if (isHome || isBlog || (href !== 'index.html' && href !== '' && path.endsWith(href))) {
      a.classList.add('active');
    }
  });
})();

// Dynamic copyright year
document.querySelectorAll('.footer-year').forEach(el => {
  el.textContent = new Date().getFullYear();
});

// ===== MAPA GOOGLE W STOPCE – ładowana dopiero po kliknięciu „Pokaż mapę” =====
// (do kliknięcia Google nie dostaje danych i nie zapisuje cookies – opisane w polityce, pkt 7)
document.querySelectorAll('.js-map-load').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var box = btn.closest('[data-map-src]');
    if (!box) return;
    var f = document.createElement('iframe');
    f.src = box.getAttribute('data-map-src').replace(/&amp;/g, '&');
    f.title = box.getAttribute('data-map-title') || 'Mapa';
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    box.replaceWith(f);
  });
});

// ===== META PIXEL + ZGODA NA COOKIES (kod z GoDetailer – WYŁĄCZONY) =====
// GoAssistance nie ma piksela: puste ID = piksel, baner i „Ustawienia cookies” są wyłączone.
// Wpisanie ID wymaga też aktualizacji polityki prywatności (pkt 7), CSP w netlify.toml
// i dodania przycisku „Ustawienia cookies” w stopce (jak w GoDetailer).
var GD_META_PIXEL_ID = '';

(function () {
  var ID = String(GD_META_PIXEL_ID || '').trim();
  window.gdTrack = function () {};
  if (!/^\d+$/.test(ID)) return; // bez ID: przyciski .js-cookie-settings zostają ukryte

  var KEY = 'gd-cookie-consent';
  var MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000; // po 12 miesiącach pytamy ponownie
  var banner = null;

  function readChoice() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && (s.choice === 'granted' || s.choice === 'denied') && Date.now() - s.ts < MAX_AGE_MS) return s.choice;
    } catch (e) {}
    return null;
  }
  function saveChoice(choice) {
    try { localStorage.setItem(KEY, JSON.stringify({ choice: choice, ts: Date.now() })); } catch (e) {}
  }

  function loadPixel() {
    if (window.fbq) { window.fbq('consent', 'grant'); return; }
    // oficjalny loader Meta (fbevents.js), przepisany bez inline <script>
    var n = window.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!window._fbq) window._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(s);
    // bez automatycznych zdarzeń Meta (kliknięcia przycisków z ich tekstem, metadane strony) –
    // wysyłamy tylko PageView, Lead i Contact opisane w polityce prywatności (pkt 6)
    window.fbq('set', 'autoConfig', false, ID);
    window.fbq('init', ID);
    window.fbq('track', 'PageView');
  }

  function removePixelCookies() {
    var host = location.hostname.replace(/^www\./, '');
    ['_fbp', '_fbc'].forEach(function (name) {
      document.cookie = name + '=; Max-Age=0; path=/';
      document.cookie = name + '=; Max-Age=0; path=/; domain=.' + host;
    });
  }

  function apply(choice) {
    if (choice === 'granted') {
      loadPixel();
    } else if (window.fbq) {
      window.fbq('consent', 'revoke');
      removePixelCookies();
    } else {
      removePixelCookies();
    }
  }

  function closeBanner() {
    if (!banner) return;
    banner.classList.remove('is-open');
    var el = banner;
    setTimeout(function () { el.hidden = true; }, 250);
  }

  function openBanner(focus) {
    if (!banner) {
      banner = document.createElement('div');
      banner.className = 'cookie-banner';
      banner.setAttribute('role', 'region');
      banner.setAttribute('aria-label', 'Zgoda na pliki cookies');
      banner.innerHTML =
        '<p class="cookie-banner__title">Pliki cookies</p>' +
        '<p class="cookie-banner__text">Za Twoją zgodą używamy piksela Meta (Facebook), żeby mierzyć skuteczność ' +
        'naszych reklam na Facebooku i Instagramie. Zgodę możesz w każdej chwili zmienić w stopce strony („Ustawienia cookies”). ' +
        'Szczegóły znajdziesz w <a href="polityka-prywatnosci.html#cookies">polityce prywatności</a>.</p>' +
        '<div class="cookie-banner__actions">' +
          '<button type="button" class="cookie-banner__btn" data-choice="denied">Odrzucam</button>' +
          '<button type="button" class="cookie-banner__btn" data-choice="granted">Akceptuję</button>' +
        '</div>';
      banner.querySelectorAll('[data-choice]').forEach(function (b) {
        b.addEventListener('click', function () {
          var choice = b.getAttribute('data-choice');
          saveChoice(choice);
          apply(choice);
          closeBanner();
        });
      });
      banner.hidden = true;
      document.body.appendChild(banner);
    }
    banner.hidden = false;
    void banner.offsetWidth; // wymuszony reflow – animacja wejścia bez requestAnimationFrame (który stoi w kartach w tle)
    banner.classList.add('is-open');
    if (focus === true) banner.querySelector('.cookie-banner__btn').focus();
  }

  // zdarzenia dla reklam – wysyłane tylko po zgodzie
  window.gdTrack = function (event, params) {
    if (readChoice() === 'granted' && window.fbq) window.fbq('track', event, params || {});
  };

  // kliknięcie w telefon / WhatsApp = zdarzenie „Contact”
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (href.indexOf('tel:') === 0) window.gdTrack('Contact', { content_name: 'telefon' });
    else if (href.indexOf('wa.me/') !== -1) window.gdTrack('Contact', { content_name: 'whatsapp' });
  });

  document.querySelectorAll('.js-cookie-settings').forEach(function (el) { el.hidden = false; });
  document.querySelectorAll('[data-cookie-settings]').forEach(function (b) {
    b.addEventListener('click', function () { openBanner(true); });
  });

  var choice = readChoice();
  if (choice) apply(choice);
  else openBanner();
})();
