document.addEventListener('DOMContentLoaded', function () {
  var WA = document.body.getAttribute('data-wa') || '';
  var y = document.getElementById('ano'); if (y) y.textContent = new Date().getFullYear();
  var themeBtn = document.getElementById('themeBtn'), themeIcon = document.getElementById('themeIcon');
  var SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>';
  var MOON = '<path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/>';
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    var light = t === 'light';
    themeIcon.innerHTML = light ? MOON : SUN;
    themeBtn.setAttribute('aria-pressed', String(light));
    themeBtn.setAttribute('aria-label', light ? 'Ativar modo escuro' : 'Ativar modo claro');
  }
  applyTheme(document.documentElement.getAttribute('data-theme') || 'dark');
  themeBtn.addEventListener('click', function () {
    var next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem('ls-theme', next); } catch (e) {}
  });
  var menuBtn = document.getElementById('menuBtn'), mobileMenu = document.getElementById('mobileMenu');
  function setMenu(open) {
    mobileMenu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  }
  menuBtn.addEventListener('click', function () { setMenu(!mobileMenu.classList.contains('open')); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  document.addEventListener('click', function (e) {
    if (!menuBtn.contains(e.target)) setMenu(false);
  });
  document.addEventListener('focusin', function (e) {
    if (e.target !== menuBtn && !mobileMenu.contains(e.target)) setMenu(false);
  });
  window.matchMedia('(min-width: 1251px)').addEventListener('change', function () { setMenu(false); });
  var form = document.getElementById('leadForm');
  var rules = {
    fNome: { err: 'eNome', test: function (v) { return v.trim().length >= 3 ? '' : 'Informe seu nome completo.'; } },
    fEmpresa: { err: 'eEmpresa', test: function (v) { return v.trim().length >= 2 ? '' : 'Informe o nome da empresa.'; } },
    fEmail: { err: 'eEmail', test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Informe um e-mail válido.'; } },
    fTel: { err: 'eTel', test: function (v) { return v.replace(/\D/g, '').length >= 10 ? '' : 'Informe um telefone com DDD.'; } },
    fCidade: { err: 'eCidade', test: function (v) { return v.trim().length >= 3 ? '' : 'Informe cidade e UF.'; } },
    fMsg: { err: 'eMsg', test: function (v) { return v.trim().length >= 10 ? '' : 'A mensagem deve ter pelo menos 10 caracteres.'; } }
  };
  function validateField(id) {
    var input = document.getElementById(id), msg = rules[id].test(input.value);
    document.getElementById(rules[id].err).textContent = msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }
  Object.keys(rules).forEach(function (id) { document.getElementById(id).addEventListener('blur', function () { validateField(id); }); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true, firstBad = null;
    Object.keys(rules).forEach(function (id) { if (!validateField(id)) { ok = false; if (!firstBad) firstBad = document.getElementById(id); } });
    var okBox = document.getElementById('formOk');
    if (!ok) { okBox.classList.remove('show'); if (firstBad) firstBad.focus(); return; }
    var g = function (id) { return document.getElementById(id).value.trim().slice(0, 600); };
    var t = 'Olá, Leandro. Tenho uma empresa e quero assessoria em licitações.\n\nNome: ' + g('fNome') + '\nEmpresa: ' + g('fEmpresa') +
      '\nE-mail: ' + g('fEmail') + '\nTelefone: ' + g('fTel') + '\nCidade/UF: ' + g('fCidade') + '\nMensagem: ' + g('fMsg');
    var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
    var w = null; try { w = window.open(url, '_blank', 'noopener'); } catch (x) { w = null; }
    okBox.textContent = '';
    if (w) { okBox.textContent = 'Mensagem aberta no WhatsApp. É só enviar.'; }
    else { var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Toque aqui para abrir a mensagem no WhatsApp'; okBox.appendChild(a); }
    okBox.classList.add('show');
  });
  document.querySelectorAll('[data-service]').forEach(function (btn) {
    btn.addEventListener('click', function () { var msg = document.getElementById('fMsg'); if (!msg.value) msg.value = 'Interesse em: ' + btn.getAttribute('data-service') + '. '; });
  });
});
