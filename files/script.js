(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  // 1) Odpočet do Vánoc (všechny stránky)
  var x = $('xmas');
  if (x) {
    var now = new Date(), t = new Date(now.getFullYear(), 11, 24);
    if (now > t) t = new Date(now.getFullYear() + 1, 11, 24);
    var d = Math.ceil((t - now) / 864e5);
    x.textContent = d + (d === 1 ? ' den' : d < 5 ? ' dny' : ' dní');
  }

  function fmt(sec) {
    var m = Math.floor(sec / 60), s = Math.round(sec % 60);
    if (s === 60) { m++; s = 0; }
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  // 2) Kalkulačka tempa (úvodní stránka)
  var pace = $('pace');
  if (pace) {
    pace.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = $('time'), err = $('pace-err'), out = $('pace-out');
      var parts = input.value.trim().split(':').map(Number);
      var ok = (parts.length === 2 || parts.length === 3) &&
        parts.every(function (n) { return Number.isFinite(n) && n >= 0; });
      var sec = 0;
      if (ok) sec = parts.length === 2 ? parts[0] * 60 + parts[1] : parts[0] * 3600 + parts[1] * 60 + parts[2];
      var km = parseFloat($('dist').value), p = sec / km;
      if (!ok || p < 120 || p > 720) {
        err.textContent = 'Zadej čas ve tvaru mm:ss nebo h:mm:ss. Tempo musí vyjít mezi 2:00 a 12:00 min/km.';
        input.classList.add('invalid');
        return;
      }
      err.textContent = '';
      input.classList.remove('invalid');
      out.innerHTML = 'Tempo: <strong>' + fmt(p) + ' min/km</strong><br>Rychlost: ' +
        (km / (sec / 3600)).toFixed(1).replace('.', ',') + ' km/h';
    });
  }

  // 3) Plán: zaškrtávání týdnů s uložením
  var plan = $('plan');
  if (plan) {
    var boxes = plan.querySelectorAll('input[type=checkbox]'), KEY = 'behani-plan', saved = [];
    try { saved = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
    var update = function () {
      var n = 0, state = [];
      boxes.forEach(function (b, i) {
        b.closest('tr').classList.toggle('done', b.checked);
        if (b.checked) n++;
        state[i] = b.checked;
      });
      $('prog-text').textContent = 'Hotovo ' + n + ' z ' + boxes.length + ' týdnů';
      $('prog-bar').style.width = (n / boxes.length * 100) + '%';
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    };
    boxes.forEach(function (b, i) { b.checked = !!saved[i]; b.addEventListener('change', update); });
    update();
  }

  // 4) Validace formuláře (kontakt)
  var form = $('contact');
  if (form) {
    var rules = {
      name: function (v) { return v.trim().length >= 2 ? '' : 'Napiš své jméno (alespoň 2 znaky).'; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Zadej platný e-mail, například jan@example.cz.'; },
      level: function (v) { return v ? '' : 'Vyber jednu možnost.'; },
      msg: function (v) { return v.trim().length >= 10 ? '' : 'Zpráva musí mít alespoň 10 znaků.'; }
    };
    var check = function (id) {
      var el = $(id), m = rules[id](el.value);
      form.querySelector('[data-for=' + id + ']').textContent = m;
      el.classList.toggle('invalid', !!m);
      return !m;
    };
    Object.keys(rules).forEach(function (id) { $(id).addEventListener('blur', function () { check(id); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = Object.keys(rules).map(check).every(Boolean);
      var ok = $('ok');
      if (valid) {
        ok.textContent = 'Díky, ' + $('name').value.trim() + '! Zpráva je v pořádku (ukázkový formulář nic neodesílá).';
        ok.hidden = false;
        form.reset();
      } else {
        ok.hidden = true;
        form.querySelector('.invalid').focus();
      }
    });
  }
})();
