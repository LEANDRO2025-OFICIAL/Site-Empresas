/* Movimento do site. Sem GSAP ou com movimento reduzido, o conteúdo fica como no HTML (html.mov não é posta). */
(function () {
  'use strict';
  var d = document, h = d.documentElement;
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }

  /* Seção atual no menu (não é animação, vale sempre) */
  function iniciarBarra() {
    var links = $$('.menu a[href^="#"]');
    var secoes = [];
    $$('main > section[id]').forEach(function (el) {
      var link = links.filter(function (a) { return a.getAttribute('href') === '#' + el.id; })[0];
      if (link) secoes.push({ el: el, link: link });
    });
    var agendado = false;
    function atualizar() {
      agendado = false;
      var linha = window.innerHeight * 0.35, atual = null;
      secoes.forEach(function (s) {
        var r = s.el.getBoundingClientRect();
        if (r.top <= linha && r.bottom > linha) atual = s.link;
      });
      links.forEach(function (a) {
        if (a === atual && !a.classList.contains('menu-cta')) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }
    function pedir() { if (!agendado) { agendado = true; window.requestAnimationFrame(atualizar); } }
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    atualizar();
  }
  iniciarBarra();

  function iniciar() {
    if ((mq && mq.matches) || !window.gsap || !window.ScrollTrigger) return;
    var gsap = window.gsap, ST = window.ScrollTrigger;
    gsap.registerPlugin(ST);
    h.classList.add('mov');
    var pendentes = [];

    /* Cena: estado inicial agora, animação uma vez quando a seção entra (once). */
    function cena(el, preparar, tocar, inicio) {
      if (!el) return;
      var c = { feito: false, el: el };
      preparar();
      c.rodar = function () { if (c.feito) return; c.feito = true; tocar(); };
      pendentes.push(c);
      ST.create({ trigger: el, start: inicio || 'top 82%', once: true, onEnter: c.rodar });
    }
    var ease = 'power3.out';

    /* 1. Edital marcado: a cláusula acende conforme o ponto que está sendo lido */
    (function () {
      var it = $$('.perda'), cl = $$('.clausula'); if (!it.length || cl.length !== it.length) return;
      function calcular() {
        var meio = window.innerHeight * .45, melhor = 0, dist = 1e9;
        it.forEach(function (el, i) {
          var r = el.getBoundingClientRect(), dd = Math.abs((r.top + r.bottom) / 2 - meio);
          if (dd < dist) { dist = dd; melhor = i; }
        });
        it.forEach(function (el, i) { el.classList.toggle('ativo', i === melhor); cl[i].classList.toggle('marcada', i === melhor); });
      }
      ST.create({ trigger: '.leitura-edital', start: 'top bottom', end: 'bottom top', onUpdate: calcular, onRefresh: calcular });
      calcular();
    })();

    /* 4. Serviços: painéis entram dos lados e a tabela se escreve linha a linha */
    $$('#servicos .painel').forEach(function (p, i) {
      var lis = $$('.itens li', p), topo = $$('h3, .chamada, .botao', p);
      cena(p, function () {
        gsap.set(p, { opacity: 0, x: i ? 50 : -50 });
        gsap.set(lis, { '--r': 0, opacity: 0, x: -16 });
      }, function () {
        gsap.to(p, { opacity: 1, x: 0, duration: .9, ease: ease, clearProps: 'all' });
        gsap.to(lis, { '--r': 1, opacity: 1, x: 0, duration: .6, ease: ease, stagger: .07, delay: .35, clearProps: 'all' });
      }, 'top 85%');
    });

    /* 7. Como trabalhamos: linha do tempo que se preenche e proposta que se completa a cada passo */
    (function () {
      var lt = $('.linha-tempo'); if (!lt) return;
      var passos = $$('.passo', lt), fio = $('.fio', lt), palco = $('.palco svg');
      var cks = $$('.ck', palco), tot = $('.tot', palco), selo = $('.selo-doc', palco), ck2 = $('.ck2', palco);
      var vistos = passos.map(function () { return false; });
      gsap.set(fio, { '--p': 0 });
      gsap.set(cks.concat(ck2), { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(tot, { scaleX: 0, transformOrigin: '0% 50%' });
      gsap.set(selo, { scale: 0, rotation: -24, transformOrigin: '50% 50%' });
      function marcar(i, on) {
        if (vistos[i] === on) return;
        vistos[i] = on;
        passos[i].classList.toggle('atingido', on);
        gsap.to(cks[i], { strokeDashoffset: on ? 0 : 1, duration: .5, ease: 'power2.out', overwrite: true });
        if (i === passos.length - 1) {
          gsap.to(tot, { scaleX: on ? 1 : 0, duration: .6, ease: ease, overwrite: true });
          gsap.to(selo, { scale: on ? 1 : 0, rotation: on ? -10 : -24, duration: .6, ease: on ? 'back.out(2)' : 'power2.in', overwrite: true });
          gsap.to(ck2, { strokeDashoffset: on ? 0 : 1, duration: .5, delay: on ? .3 : 0, overwrite: true });
        }
      }
      function atualizar(self) {
        var p = Math.max(0, Math.min(1, self.progress));
        gsap.set(fio, { '--p': p });
        var topo = lt.getBoundingClientRect().top, borda = p * lt.offsetHeight;
        passos.forEach(function (el, i) { marcar(i, (el.getBoundingClientRect().top - topo) <= borda); });
      }
      ST.create({ trigger: lt, start: 'top 65%', end: 'bottom 60%', onUpdate: atualizar, onRefresh: atualizar });
    })();

    /* 8. Sobre: foto por máscara e formação em cascata */
    (function () {
      var fig = $('#sobre .retrato'), img = fig && $('img', fig);
      if (fig) cena(fig, function () { gsap.set(fig, { clipPath: 'inset(0 0 100% 0)' }); gsap.set(img, { scale: 1.3 }); }, function () {
        gsap.to(fig, { clipPath: 'inset(0 0 0% 0)', duration: 1.2, ease: 'power3.inOut', clearProps: 'clipPath' });
        gsap.to(img, { scale: 1, duration: 1.6, ease: ease, clearProps: 'transform' });
      });
    })();

    /* 10. Integridade: o painel abre a partir do centro */
    (function () {
      var p = $('.integridade'); if (!p) return;
      var kids = $$('h2, p', p);
      cena(p, function () { gsap.set(p, { clipPath: 'inset(0 50% 0 50% round 22px)' }); gsap.set(kids, { opacity: 0, y: 18 }); }, function () {
        gsap.to(p, { clipPath: 'inset(0 0% 0 0% round 22px)', duration: 1.1, ease: 'power3.inOut', clearProps: 'clipPath' });
        gsap.to(kids, { opacity: 1, y: 0, duration: .8, ease: ease, stagger: .15, delay: .6, clearProps: 'all' });
      }, 'top 85%');
    })();

    /* 12. FAQ: perguntas descem em cascata e a resposta desliza ao abrir */
    (function () {
      var g = $('.faq'); if (!g) return;
      var it = $$('details', g);
      cena(g, function () { gsap.set(it, { opacity: 0, y: 22 }); }, function () {
        gsap.to(it, { opacity: 1, y: 0, duration: .6, ease: ease, stagger: .1, clearProps: 'all' });
      }, 'top 88%');
      it.forEach(function (dt) {
        dt.addEventListener('toggle', function () {
          if (dt.open) gsap.fromTo($('p', dt), { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: .4, ease: ease, clearProps: 'all' });
        });
      });
    })();

    /* Failsafe: o que já deveria ter aparecido e não disparou é revelado; no fim, tudo que está acima da dobra */
    function reforcar() {
      pendentes.forEach(function (c) {
        if (!c.feito && c.el.getBoundingClientRect().top < window.innerHeight * 1.05) c.rodar();
      });
    }
    setTimeout(reforcar, 4000);
    window.addEventListener('load', function () { ST.refresh(); setTimeout(reforcar, 1200); });
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
