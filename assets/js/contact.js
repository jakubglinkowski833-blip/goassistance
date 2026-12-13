/* Formularz zgłoszenia GoAssistance – Web3Forms (na Gmail, adres nie jest na stronie)
   + walidacja + „Wyślij moją lokalizację” (geolokalizacja przeglądarki → link do Google Maps) */
(function () {
  var form = document.querySelector('#contact-form');
  if (!form) return;

  var successEl = document.querySelector('.form-success');
  var errorEl   = document.querySelector('.form-error');
  var submitBtn = form.querySelector('.form-submit');
  var rodo      = form.querySelector('[name="rodo"]');
  var rodoErr   = document.getElementById('rodo-error');
  var locInput  = document.getElementById('location');
  var locErr    = document.getElementById('location-error');
  var geoBtn    = document.getElementById('geo-btn');
  var geoStatus = document.getElementById('geo-status');
  var geoLink   = document.getElementById('geo-link');
  var SUBMIT_LABEL = submitBtn.textContent;

  // ── Usługa z adresu: kontakt.html?usluga=odpalanie ────────────────
  try {
    var u = new URLSearchParams(location.search).get('usluga');
    var sel = document.getElementById('service');
    if (u && sel) {
      Array.prototype.forEach.call(sel.options, function (o) {
        if (o.text.toLowerCase().indexOf(u.toLowerCase()) === 0) sel.value = o.value || o.text;
      });
    }
  } catch (e) {}

  // ── Geolokalizacja ────────────────────────────────────────────────
  function setGeo(msg, cls, html) {
    geoStatus.className = 'geo-status' + (cls ? ' ' + cls : '');
    if (html) geoStatus.innerHTML = msg; else geoStatus.textContent = msg;
  }

  if (geoBtn) {
    geoBtn.addEventListener('click', function () {
      if (!('geolocation' in navigator)) {
        setGeo('Ta przeglądarka nie udostępnia lokalizacji – wpisz adres ręcznie.', 'is-err');
        return;
      }
      geoBtn.disabled = true;
      setGeo('Pobieram lokalizację…');
      navigator.geolocation.getCurrentPosition(function (pos) {
        var lat = pos.coords.latitude.toFixed(6);
        var lng = pos.coords.longitude.toFixed(6);
        var acc = Math.round(pos.coords.accuracy || 0);
        var url = 'https://www.google.com/maps?q=' + lat + ',' + lng;
        geoLink.value = url + (acc ? ' (dokładność ok. ' + acc + ' m)' : '');
        geoBtn.disabled = false;
        setGeo('Lokalizacja dodana do zgłoszenia ✓ <a href="' + url + '" target="_blank" rel="noopener noreferrer">sprawdź na mapie</a>' +
               (acc > 200 ? ' – dokładność tylko ok. ' + acc + ' m, dopisz też adres.' : ''), 'is-ok', true);
        if (locErr) locErr.hidden = true;
        if (locInput) locInput.setCustomValidity('');
      }, function (err) {
        geoBtn.disabled = false;
        var msg = 'Nie udało się pobrać lokalizacji – wpisz adres ręcznie.';
        if (err && err.code === 1) msg = 'Brak zgody na lokalizację. Zezwól na nią w przeglądarce albo wpisz adres ręcznie.';
        if (err && err.code === 3) msg = 'Pobieranie lokalizacji trwało za długo – spróbuj ponownie albo wpisz adres.';
        setGeo(msg, 'is-err');
      }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
    });
  }

  // ── Zgoda (regulamin + dane) i lokalizacja – czyszczenie błędów ──────────────────
  if (rodo) {
    rodo.addEventListener('change', function () {
      rodo.setCustomValidity('');
      rodo.classList.remove('is-invalid');
      if (rodoErr) rodoErr.hidden = true;
    });
  }
  if (locInput) {
    locInput.addEventListener('input', function () {
      locInput.setCustomValidity('');
      if (locErr) locErr.hidden = true;
    });
  }

  // ── Wysyłka ───────────────────────────────────────────────────────
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (form.querySelector('[name="_honey"]').value) return;

    if (rodo) {
      rodo.setCustomValidity(rodo.checked ? '' : 'Zaznacz zgodę, aby wysłać zgłoszenie');
      if (!rodo.checked) rodo.classList.add('is-invalid');
      if (rodoErr) rodoErr.hidden = rodo.checked;
    }
    // lokalizacja: adres ALBO współrzędne z przycisku
    var hasLoc = (locInput && locInput.value.trim()) || (geoLink && geoLink.value);
    if (locInput) locInput.setCustomValidity(hasLoc ? '' : 'Wpisz adres albo użyj przycisku „Wyślij moją lokalizację”');
    if (locErr) locErr.hidden = !!hasLoc;

    if (!form.checkValidity()) {
      form.reportValidity();
      var firstInvalid = form.querySelector(':invalid');
      if (firstInvalid) firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    var data = new FormData(form);
    if (!data.get('lokalizacja_mapa')) data.set('lokalizacja_mapa', '(nie wysłano – tylko adres wpisany ręcznie)');
    var ts = new Intl.DateTimeFormat('pl-PL', {
      timeZone: 'Europe/Warsaw',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).format(new Date());
    data.append('rodo_zgoda', 'TAK – zaznaczono (regulamin + zgoda na przetwarzanie danych) ' + ts + ' (czas warszawski)');

    submitBtn.disabled = true;
    submitBtn.textContent = 'Wysyłanie…';
    if (errorEl) errorEl.style.display = 'none';

    try {
      var res  = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data });
      var json = await res.json();
      if (json.success) {
        form.style.display = 'none';
        if (successEl) successEl.style.display = 'block';
      } else {
        throw new Error(json.message || 'Błąd wysyłania');
      }
    } catch (err) {
      submitBtn.disabled = false;
      submitBtn.textContent = SUBMIT_LABEL;
      if (errorEl) {
        errorEl.textContent = 'Wystąpił błąd. Spróbuj ponownie albo zadzwoń – to najszybsze.';
        errorEl.style.display = 'block';
      }
    }
  });
})();
