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

    /* 1. Abertura: aba abre, proposta sobe, traços se desenham; a rolagem completa o documento */
    (function () {
      var svg = $('.arte .proposta'); if (!svg) return;
      var abaF = $('.aba-fechada', svg), abaA = $('.aba-aberta', svg), vincos = $$('.vinco', svg);
      var doc = $('.doc', svg), cks = $$('.ck', svg), tot = $('.tot', svg), selo = $('.selo-doc', svg), ck2 = $('.ck2', svg);
      var barras = $$('.lin rect', svg);
      var O = { svgOrigin: '280 380' };
      gsap.set(abaA, { scaleY: 0, svgOrigin: '280 380' });
      gsap.set(doc, { y: 360 });
      gsap.set(barras, { scaleX: 0, transformOrigin: '0% 50%' });
      gsap.set(cks, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(ck2, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(tot, { scaleX: 0, transformOrigin: '0% 50%' });
      gsap.set(selo, { scale: 0, rotation: -24, transformOrigin: '50% 50%' });
      var tl = gsap.timeline({ delay: .25, defaults: { ease: ease } });
      tl.to(abaF, { scaleY: 0, svgOrigin: '280 380', duration: .55, ease: 'power2.in' })
        .to(vincos[1], { opacity: 0, duration: .2 }, '<')
        .to(abaA, { scaleY: 1, duration: .55, ease: 'power2.out' }, '-=.05')
        .to(doc, { y: -56, duration: 1.3 }, '-=.1')
        .to(barras, { scaleX: 1, duration: .6, stagger: .035 }, '-=.7');
      var rolagem = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.abertura', start: 'top top', end: 'bottom 35%', scrub: .6 } });
      rolagem.to(cks, { strokeDashoffset: 0, duration: 1, stagger: .8 }, 0)
        .to(tot, { scaleX: 1, duration: 1.2 }, 3.2)
        .to(selo, { scale: 1, rotation: -10, duration: 1, ease: 'back.out(2)' }, 4.2)
        .to(ck2, { strokeDashoffset: 0, duration: .8 }, 4.6);
      var txt = $$('.abertura-texto > *');
      gsap.from(txt, { opacity: 0, y: 26, duration: .8, ease: ease, stagger: .09 });
    })();

    /* 2. Números: régua que se desenha e contadores (só os números que já estão na página) */
    function contar(el) {
      var original = el.textContent, m = original.match(/(\d+(?:,\d+)?)/);
      if (!m) return null;
      var dec = m[1].indexOf(',') > -1 ? m[1].split(',')[1].length : 0;
      var alvo = parseFloat(m[1].replace(',', '.')), pre = original.slice(0, m.index), suf = original.slice(m.index + m[1].length);
      function fmt(v) { return pre + v.toFixed(dec).replace('.', ',') + suf; }
      el.textContent = fmt(0);
      var o = { v: 0 };
      return {
        tocar: function () { gsap.to(o, { v: alvo, duration: 1.8, ease: 'power2.out', onUpdate: function () { el.textContent = fmt(o.v); }, onComplete: function () { el.textContent = original; } }); },
        final: function () { el.textContent = original; }
      };
    }
    (function () {
      var grade = $('.numeros-grade'); if (!grade) return;
      var itens = $$('.numero', grade), cs = $$('[data-conta]', grade).map(contar).filter(Boolean);
      cena(grade, function () { gsap.set(itens, { '--l': 0 }); }, function () {
        gsap.to(itens, { '--l': 1, duration: 1.1, ease: 'power3.out', stagger: .14, clearProps: '--l' });
        cs.forEach(function (c) { c.tocar(); });
      }, 'top 90%');
    })();

    /* 3. Onde se perde: itens abrem em leque */
    (function () {
      var sec = $('#onde-perde .perdas'); if (!sec) return;
      var it = $$('.perda', sec);
      cena(sec, function () {
        it.forEach(function (el, i) { gsap.set(el, { opacity: 0, y: 70, rotation: (i - 2.5) * 1.6, transformOrigin: '0% 130%' }); });
      }, function () {
        gsap.to(it, { opacity: 1, y: 0, rotation: 0, duration: 1, ease: 'back.out(1.3)', stagger: .1, clearProps: 'all' });
      });
    })();

    /* 3b. Edital marcado: a cláusula acende conforme o ponto que está sendo lido */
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

    /* 5. Diferenciais: destaque que acompanha a leitura */
    (function () {
      var lista = $('.dif-lista'); if (!lista) return;
      var it = $$('.dif', lista);
      function calcular() {
        var vh = window.innerHeight, melhor = null, dist = 1e9;
        it.forEach(function (el) {
          var r = el.getBoundingClientRect(), c = (r.top + r.bottom) / 2, dd = Math.abs(c - vh * .5);
          if (r.bottom > 0 && r.top < vh && dd < dist) { dist = dd; melhor = el; }
        });
        it.forEach(function (el) { el.classList.toggle('ativo', el === melhor); });
      }
      ST.create({ trigger: lista, start: 'top bottom', end: 'bottom top', onUpdate: calcular, onRefresh: calcular });
    })();

    /* 6. Atuação: faixas entram alternando os lados */
    (function () {
      var g = $('.faixas-atuacao'); if (!g) return;
      var it = $$('li', g);
      cena(g, function () { it.forEach(function (el, i) { gsap.set(el, { opacity: 0, x: i % 2 ? 90 : -90 }); }); }, function () {
        gsap.to(it, { opacity: 1, x: 0, duration: 1, ease: 'expo.out', stagger: .12, clearProps: 'all' });
      });
    })();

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
      var tags = $$('#sobre .tags span');
      if (tags.length) cena($('#sobre .tags'), function () { gsap.set(tags, { opacity: 0, y: 16, scale: .9 }); }, function () {
        gsap.to(tags, { opacity: 1, y: 0, scale: 1, duration: .6, ease: 'back.out(1.6)', stagger: .045, clearProps: 'all' });
      }, 'top 88%');
      var lis = $$('#sobre .lista li');
      lis.forEach(function (li) { cena(li, function () { gsap.set(li, { opacity: 0, x: 24 }); }, function () { gsap.to(li, { opacity: 1, x: 0, duration: .7, ease: ease, clearProps: 'all' }); }, 'top 90%'); });
    })();

    /* 9. Clientes: catorze pontos se acendem junto com o número */
    (function () {
      var pts = $$('.pontos span'), n = $('#clientes [data-conta]'), c = n && contar(n);
      var box = $('.pontos'); if (!box) return;
      cena(box, function () { gsap.set(pts, { scale: 0, opacity: 0 }); }, function () {
        gsap.to(pts, { scale: 1, opacity: 1, duration: .5, ease: 'back.out(2.4)', stagger: .09, clearProps: 'all' });
        if (c) c.tocar();
      }, 'top 90%');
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

    /* 11. Contato: campos preenchem em sequência e o quadro lateral se revela */
    (function () {
      var f = $('#leadForm'), la = $('.lateral'); if (!f) return;
      var campos = $$('.campo, .botao', f);
      cena(f, function () { gsap.set(campos, { opacity: 0, x: -26 }); }, function () {
        gsap.to(campos, { opacity: 1, x: 0, duration: .6, ease: ease, stagger: .09, clearProps: 'all' });
      }, 'top 88%');
      if (la) {
        var li = $$('.linha-dado, p', la);
        cena(la, function () { gsap.set(la, { clipPath: 'inset(0 0 100% 0 round 20px)' }); gsap.set(li, { opacity: 0, y: 14 }); }, function () {
          gsap.to(la, { clipPath: 'inset(0 0 0% 0 round 20px)', duration: 1, ease: 'power3.inOut', clearProps: 'clipPath' });
          gsap.to(li, { opacity: 1, y: 0, duration: .6, ease: ease, stagger: .12, delay: .5, clearProps: 'all' });
        }, 'top 88%');
      }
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
