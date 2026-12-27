/* Checklist de habilitação: tudo no aparelho de quem usa, nada é enviado. */
(function () {
  'use strict';
  var CHAVE = 'ls-habilitacao', AJUSTES = ['sessao', 'objeto', 'porte', 'idade', 'uf', 'empresa'];
  var CARIMBO = { ok: 'Conferido', vence: 'Vence antes', data: 'Sem data' };
  function $(id) { return document.getElementById(id); }
  function todos(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function dataBR(iso) { return iso.split('-').reverse().join('/'); }
  function hoje() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  var docs = todos('.doc').map(function (li) {
    var id = li.getAttribute('data-doc'), folha = document.createElement('i');
    folha.className = 'folha-' + li.getAttribute('data-grupo');
    $('folhas').appendChild(folha);
    return { id: id, li: li, folha: folha, tem: $('c-' + id), validade: $('v-' + id), dispensa: li.querySelector('.doc-dispensa'), aviso: $('a-' + id), carimbo: li.querySelector('.carimbo-doc') };
  });

  function ler() {
    var g; try { g = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) {}
    if (!g || typeof g !== 'object') return;
    AJUSTES.forEach(function (a) { if (typeof g[a] === 'string') $(a).value = g[a]; });
    // Opção que não existe mais deixaria o campo em branco: volta para a primeira.
    todos('select', $('ajustes')).forEach(function (s) { if (s.selectedIndex < 0) s.selectedIndex = 0; });
    docs.forEach(function (d) {
      var s = (g.docs || {})[d.id]; if (!s) return;
      d.tem.checked = s.tem === true;
      if (d.validade && typeof s.validade === 'string') d.validade.value = s.validade;
      d.dispensa.setAttribute('aria-pressed', String(s.dispensa === true));
    });
  }
  function guardar() {
    var g = { docs: {} };
    AJUSTES.forEach(function (a) { g[a] = $(a).value; });
    docs.forEach(function (d) { g.docs[d.id] = { tem: d.tem.checked, validade: d.validade ? d.validade.value : '', dispensa: d.dispensa.getAttribute('aria-pressed') === 'true' }; });
    try { localStorage.setItem(CHAVE, JSON.stringify(g)); } catch (e) {}
  }

  /* fora: não se aplica a esta licitação · dispensa: o edital não pede · falta · data: falta a validade · vence · ok */
  function situacao(d, limite) {
    var para = d.li.getAttribute('data-para');
    if (para && para.split(' ').indexOf($('objeto').value) < 0) return 'fora';
    if (d.li.hasAttribute('data-me') && $('porte').value !== 'me') return 'fora';
    if (d.dispensa.getAttribute('aria-pressed') === 'true') return 'dispensa';
    if (!d.tem.checked) return 'falta';
    if (!d.validade) return 'ok';
    if (!d.validade.value) return 'data';
    return d.validade.value < limite ? 'vence' : 'ok';
  }
  function avisoDe(d, s, limite) {
    if (s === 'data') return 'Informe a validade para saber se o documento chega até a sessão.';
    if (s !== 'vence') return '';
    var t = d.validade.value < hoje() ? 'Venceu em ' + dataBR(d.validade.value) + '. Emita outra antes da sessão.'
      : 'Vence em ' + dataBR(d.validade.value) + ', antes da sessão de ' + dataBR(limite) + '. Emita outra.';
    if (d.li.hasAttribute('data-fiscal') && $('porte').value === 'me') t += ' Se houver débito, apresente a certidão mesmo assim: a ME e a EPP têm cinco dias úteis para regularizar depois de declaradas vencedoras (LC nº 123/2006, art. 43, § 1º).';
    return t;
  }
  function plural(n, um, varios) { return n + ' ' + (n === 1 ? um : varios); }

  var resumo;
  function conferir() {
    var limite = $('sessao').value || hoje(), n = { ok: 0, falta: 0, data: 0, vence: 0 }, total = 0;
    var idade = $('idade').value;
    todos('[data-idade]').forEach(function (e) { e.hidden = e.getAttribute('data-idade') !== idade; });
    var uf = $('uf').selectedOptions[0], link = $('link-uf');
    link.hidden = !uf.value;
    if (uf.value) { link.href = uf.getAttribute('data-url'); link.textContent = 'Abrir o site oficial (' + uf.value + ')'; }

    docs.forEach(function (d) {
      var s = d.situacao = situacao(d, limite);
      d.li.hidden = s === 'fora'; d.folha.hidden = s === 'fora' || s === 'dispensa';
      d.li.setAttribute('data-situacao', s); d.folha.setAttribute('data-situacao', s);
      d.tem.disabled = s === 'dispensa'; if (d.validade) d.validade.disabled = s === 'dispensa';
      d.carimbo.textContent = CARIMBO[s] || '';
      d.textoAviso = avisoDe(d, s, limite);
      if (d.aviso.textContent !== d.textoAviso) d.aviso.textContent = d.textoAviso;
      d.aviso.hidden = !d.textoAviso;
      if (d.validade) d.validade.setAttribute('aria-describedby', d.aviso.id);
      if (s in n) { n[s]++; total++; }
    });
    docs.filter(function (d) { return !d.folha.hidden; }).forEach(function (d, i, v) { d.folha.style.setProperty('--i', v.length - i); });

    todos('.grupo').forEach(function (g) {
      var v = docs.filter(function (d) { return g.contains(d.li) && d.situacao in n; });
      g.querySelector('.grupo-conta').textContent = v.length ? v.filter(function (d) { return d.situacao === 'ok'; }).length + ' de ' + v.length : 'Nada a apresentar';
    });

    var partes = [];
    if (n.vence) partes.push(plural(n.vence, $('sessao').value ? 'vence antes da sessão' : 'está vencido', $('sessao').value ? 'vencem antes da sessão' : 'estão vencidos'));
    if (n.data) partes.push(plural(n.data, 'está sem a validade', 'estão sem a validade'));
    if (n.falta) partes.push(n.falta === 1 ? 'falta 1' : 'faltam ' + n.falta);
    var pronta = total > 0 && n.ok === total, frase;
    if (!total) frase = 'Nenhum documento na lista. Confira o que o edital pede.';
    else if (pronta) frase = ($('sessao').value ? 'Tudo conferido para ' + dataBR(limite) + '.' : 'Tudo marcado. Informe a data da sessão para conferir as validades.') + ' Compare com o edital antes de enviar.';
    else frase = partes.join(', ').replace(/, ([^,]*)$/, ' e $1').replace(/^f/, 'F') + '.';
    if ($('sessao').value && $('sessao').value < hoje()) frase = 'A data da sessão já passou. ' + frase;
    $('feitos').textContent = n.ok; $('total').textContent = 'de ' + total + ' na pasta';
    if ($('frase').textContent !== frase) $('frase').textContent = frase;
    document.querySelector('.pasta').classList.toggle('pronta', pronta && !!$('sessao').value);
    resumo = { ok: n.ok, total: total, frase: frase };
  }
  function mudou() { conferir(); guardar(); }

  var ROTULO = { ok: ['CONFERIDO', '0.04 0.36 0.32'], vence: ['VENCE ANTES', '0.64 0.23 0.12'], data: ['SEM DATA', '0.55 0.31 0.02'], falta: ['FALTA', '0.64 0.23 0.12'], dispensa: ['NÃO PEDE', '0.3 0.35 0.33'] };
  function pdf() {
    var cinza = '0.3 0.35 0.33', opcao = function (id) { return $(id).selectedOptions[0].textContent; };
    var blocos = [[{ texto: 'Checklist de habilitação', corpo: 20, forte: true }]], cab = [];
    if ($('empresa').value.trim()) cab.push({ texto: $('empresa').value.trim(), corpo: 12, forte: true, antes: 4 });
    cab.push({ texto: 'Sessão: ' + ($('sessao').value ? dataBR($('sessao').value) : 'data não informada') + '. Contratação: ' + opcao('objeto') + '. Porte: ' + opcao('porte') + '.', corpo: 10, antes: 4, cor: cinza });
    cab.push({ texto: 'Conferência feita em ' + dataBR(hoje()) + '.', corpo: 10, cor: cinza });
    cab.push({ texto: resumo.ok + ' de ' + resumo.total + ' na pasta. ' + resumo.frase, corpo: 11, forte: true, antes: 8 });
    blocos.push(cab);
    todos('.grupo').forEach(function (g) {
      var titulo = { texto: g.querySelector('h2').textContent, corpo: 13, forte: true, antes: 16, cor: '0.04 0.36 0.32' };
      docs.filter(function (d) { return g.contains(d.li) && d.situacao !== 'fora'; }).forEach(function (d, i) {
        var visivel = todos('.doc-base [data-idade]:not([hidden])', d.li)[0] || d.li.querySelector('.doc-base');
        var b = i ? [] : [titulo], r = ROTULO[d.situacao];
        b.push({ texto: d.li.querySelector('.doc-nome').textContent, corpo: 10.5, forte: true, antes: 7, recuo: 92, marca: r[0], corMarca: r[1] });
        b.push({ texto: (d.validade && d.validade.value && d.situacao !== 'dispensa' ? 'Validade: ' + dataBR(d.validade.value) + '. ' : '') + visivel.textContent + '.', corpo: 9, recuo: 92, cor: cinza });
        if (d.textoAviso) b.push({ texto: d.textoAviso, corpo: 9, recuo: 92, cor: r[1] });
        blocos.push(b);
      });
    });
    return window.montarPDF(blocos, 'Conferência preenchida pela própria empresa em empresas.lsagi.com.br. O edital define os documentos de cada licitação.');
  }
  function baixar() {
    var nome = 'CHECKLIST DE HABILITAÇÃO.pdf', blob = pdf(), arquivo = new File([blob], nome, { type: 'application/pdf' });
    // No celular, a folha de compartilhar salva em Arquivos ou manda direto para o WhatsApp.
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [arquivo] })) {
      navigator.share({ files: [arquivo] }).catch(function (e) { if (e.name !== 'AbortError') salvar(blob, nome); });
    } else salvar(blob, nome);
  }
  function salvar(blob, nome) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  }

  // Dois toques para apagar, sem caixa de diálogo.
  var limpar = $('limpar'), espera;
  function desarmar() { clearTimeout(espera); espera = 0; limpar.textContent = 'Recomeçar'; }
  limpar.addEventListener('click', function () {
    if (!espera) { limpar.textContent = 'Apagar tudo?'; espera = setTimeout(desarmar, 5000); return; }
    desarmar();
    $('ajustes').reset();
    docs.forEach(function (d) { d.tem.checked = false; if (d.validade) d.validade.value = ''; d.dispensa.setAttribute('aria-pressed', 'false'); });
    try { localStorage.removeItem(CHAVE); } catch (e) {}
    conferir();
  });
  $('baixar').addEventListener('click', baixar);
  $('ajustes').addEventListener('submit', function (e) { e.preventDefault(); });
  $('ajustes').addEventListener('input', mudou);
  docs.forEach(function (d) {
    d.tem.addEventListener('change', mudou);
    if (d.validade) d.validade.addEventListener('input', function () { if (d.validade.value) d.tem.checked = true; mudou(); });
    d.dispensa.addEventListener('click', function () { d.dispensa.setAttribute('aria-pressed', String(d.dispensa.getAttribute('aria-pressed') !== 'true')); mudou(); });
  });
  ler(); conferir();
  // O carimbo só bate no que a pessoa marcar agora, não no que já estava salvo.
  requestAnimationFrame(function () { requestAnimationFrame(function () { document.documentElement.classList.add('hab-viva'); }); });
})();
