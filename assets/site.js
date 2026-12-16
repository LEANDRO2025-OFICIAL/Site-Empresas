document.addEventListener('DOMContentLoaded', function () {
  var doc = document.documentElement;
  var EMAIL = document.body.getAttribute('data-email') || '';
  var y = document.getElementById('ano'); if (y) y.textContent = new Date().getFullYear();

  var temaBotao = document.querySelector('.tema-botao');
  function temaAtual() {
    var t = doc.getAttribute('data-tema');
    if (t) return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
  }
  function rotular() {
    if (!temaBotao) return;
    var atual = temaAtual();
    var proximo = atual === 'escuro' ? 'claro' : 'escuro';
    temaBotao.textContent = temaBotao.getAttribute('data-rotulo-' + proximo);
    temaBotao.setAttribute('aria-pressed', atual === 'escuro' ? 'true' : 'false');
  }
  if (temaBotao) {
    temaBotao.addEventListener('click', function () {
      var novo = temaAtual() === 'escuro' ? 'claro' : 'escuro';
      doc.setAttribute('data-tema', novo);
      try { localStorage.setItem('ls-tema', novo); } catch (e) {}
      rotular();
    });
    rotular();
  }

  var topo = document.getElementById('topo');
  function aoRolar() { if (topo) topo.classList.toggle('rolou', window.scrollY > 8); }
  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  var menuBtn = document.querySelector('.menu-botao'), menu = document.getElementById('menu');
  function setMenu(open) {
    menu.classList.toggle('aberto', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  }
  menuBtn.addEventListener('click', function (e) { e.stopPropagation(); setMenu(!menu.classList.contains('aberto')); });
  menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('aberto')) { setMenu(false); menuBtn.focus(); }
  });
  document.addEventListener('click', function (e) { if (!menu.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false); });
  document.addEventListener('focusin', function (e) {
    if (e.target !== menuBtn && !menu.contains(e.target)) setMenu(false);
  });
  window.matchMedia('(min-width: 901px)').addEventListener('change', function () { setMenu(false); });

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
    var url = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Assessoria em licitações: ' + g('fEmpresa')) + '&body=' + encodeURIComponent(t);
    okBox.textContent = '';
    var a = document.createElement('a'); a.href = url; a.textContent = 'Se o e-mail não abriu, toque aqui para abrir a mensagem';
    okBox.appendChild(a);
    window.location.href = url;
    okBox.classList.add('show');
  });
  document.querySelectorAll('[data-service]').forEach(function (btn) {
    btn.addEventListener('click', function () { var msg = document.getElementById('fMsg'); if (!msg.value) msg.value = 'Interesse em: ' + btn.getAttribute('data-service') + '. '; });
  });
});
