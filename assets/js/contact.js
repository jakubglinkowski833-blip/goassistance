/* Contact form – Web3Forms submission with full validation + category switching */
(function () {
  var form      = document.querySelector('#contact-form');
  if (!form) return;

  var successEl  = document.querySelector('.form-success');
  var errorEl    = document.querySelector('.form-error');
  var submitBtn  = form.querySelector('.form-submit');
  var rodo       = form.querySelector('[name="rodo"]');
  var rodoErr    = document.getElementById('rodo-error');
  var autoFields = document.getElementById('auto-fields');
  var mebleFields= document.getElementById('meble-fields');
  var carInput   = document.getElementById('car');
  var serviceInput = document.getElementById('service');

  // ── Category switching ──────────────────────────────────────────
  function getCategory () {
    var checked = form.querySelector('[name="kategoria_uslugi"]:checked');
    return checked ? checked.value : 'Usługi samochodowe';
  }

  function applyCategory (cat) {
    var isMeble = cat === 'Pranie tapicerki meblowej';
    if (autoFields)  { autoFields.hidden  =  isMeble; }
    if (mebleFields) { mebleFields.hidden  = !isMeble; }
    if (carInput)    { carInput.required   = !isMeble; if (isMeble) carInput.value = ''; }
    if (serviceInput){ serviceInput.required = !isMeble; }
  }

  form.querySelectorAll('[name="kategoria_uslugi"]').forEach(function (r) {
    r.addEventListener('change', function () { applyCategory(getCategory()); });
  });

  // Pre-select category from URL param ?kategoria=meble
  try {
    var params = new URLSearchParams(location.search);
    if (params.get('kategoria') === 'meble') {
      var mebleRadio = form.querySelector('[name="kategoria_uslugi"][value="Pranie tapicerki meblowej"]');
      if (mebleRadio) { mebleRadio.checked = true; }
    }
  } catch (e) {}
  applyCategory(getCategory());

  // ── RODO ────────────────────────────────────────────────────────
  if (rodo) {
    rodo.addEventListener('change', function () {
      rodo.setCustomValidity('');
      rodo.classList.remove('is-invalid');
      if (rodoErr) rodoErr.hidden = true;
    });
  }

  // ── Submit ──────────────────────────────────────────────────────
  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    if (form.querySelector('[name="_honey"]').value) return;

    if (rodo) {
      rodo.setCustomValidity(rodo.checked ? '' : 'Zaznacz zgodę, aby wysłać zgłoszenie');
      if (!rodo.checked) rodo.classList.add('is-invalid');
      if (rodoErr) rodoErr.hidden = rodo.checked;
    }

    if (!form.checkValidity()) {
      form.reportValidity();
      var firstInvalid = form.querySelector(':invalid');
      if (firstInvalid) firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    var data = new FormData(form);

    // Remove individual fur-qty values from FormData (they have no name attr, so nothing to delete)
    // Build furniture summary when category is meble
    if (getCategory() === 'Pranie tapicerki meblowej' && mebleFields) {
      var lines = [];
      mebleFields.querySelectorAll('.fur-qty').forEach(function (input) {
        var qty = parseInt(input.value, 10);
        if (qty > 0) {
          lines.push(qty + ' × ' + (input.dataset.label || input.id));
        }
      });
      data.append('meble_zamowienie', lines.length ? lines.join('\n') : '(brak wybranych pozycji)');
      data.delete('car');
      data.delete('service');
    }

    var ts = new Intl.DateTimeFormat('pl-PL', {
      timeZone: 'Europe/Warsaw',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).format(new Date());
    data.append('rodo_zgoda', 'TAK – zaznaczono ' + ts + ' (czas warszawski)');

    submitBtn.disabled    = true;
    submitBtn.textContent = 'Wysyłanie…';
    if (errorEl) errorEl.style.display = 'none';

    try {
      var res  = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data });
      var json = await res.json();
      if (json.success) {
        // piksel Meta (tylko po zgodzie na cookies) – bez danych z formularza
        if (window.gdTrack) window.gdTrack('Lead', { content_category: getCategory() });
        form.style.display = 'none';
        if (successEl) successEl.style.display = 'block';
      } else {
        throw new Error(json.message || 'Błąd wysyłania');
      }
    } catch (err) {
      submitBtn.disabled    = false;
      submitBtn.textContent = 'Zarezerwuj';
      if (errorEl) {
        errorEl.textContent  = 'Wystąpił błąd. Proszę spróbować ponownie lub skontaktować się telefonicznie.';
        errorEl.style.display = 'block';
      }
    }
  });
})();
