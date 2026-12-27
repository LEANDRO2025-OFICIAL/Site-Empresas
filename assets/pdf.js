/* PDF de texto (A4, Helvetica), montado no aparelho. Sem dependência nem servidor. */
window.montarPDF = function (blocos, rodape) {
  'use strict';
  var L = 595, A = 842, MARGEM = 56, paginas = [], y, atual;
  var regua = document.createElement('canvas').getContext('2d');
  // Helvetica usa WinAnsi: aspas e traços tipográficos viram os simples, o resto fora do Latin-1 vira "?".
  function limpo(t) {
    return String(t).normalize('NFC').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-')
      .replace(/\s+/g, ' ').replace(/[^\x20-\x7e\xa0-\xff]/g, '?');
  }
  function escapar(t) { return t.replace(/[\\()]/g, '\\$&'); }
  // A folga de 6% cobre aparelhos sem Arial nem Helvetica, onde a medida sai um pouco diferente.
  function largura(t, corpo, forte) { regua.font = (forte ? 'bold ' : '') + corpo + 'px Helvetica, Arial, sans-serif'; return regua.measureText(t).width * 1.06; }
  function quebrar(t, corpo, forte, max) {
    var linhas = [], linha = '';
    limpo(t).split(' ').forEach(function (p) {
      while (largura(p, corpo, forte) > max) {
        var n = p.length; while (n > 1 && largura(p.slice(0, n), corpo, forte) > max) n--;
        if (linha) { linhas.push(linha); linha = ''; }
        linhas.push(p.slice(0, n)); p = p.slice(n);
      }
      var tenta = linha ? linha + ' ' + p : p;
      if (largura(tenta, corpo, forte) > max) { linhas.push(linha); linha = p; } else linha = tenta;
    });
    if (linha) linhas.push(linha);
    return linhas;
  }
  function nova() { atual = []; paginas.push(atual); y = A - MARGEM; }
  function texto(t, x, yy, corpo, forte, cor) { return 'BT ' + cor + ' rg /' + (forte ? 'F2' : 'F1') + ' ' + corpo + ' Tf ' + x + ' ' + yy.toFixed(1) + ' Td (' + escapar(t) + ') Tj ET'; }

  nova();
  // Cada bloco é uma lista de linhas que não se separam na virada de página.
  blocos.forEach(function (bloco) {
    var linhas = [], altura = 0;
    bloco.forEach(function (p) {
      var x = MARGEM + (p.recuo || 0);
      quebrar(p.texto, p.corpo, p.forte, L - MARGEM - x).forEach(function (t, i) {
        var passo = p.corpo * 1.4 + (i ? 0 : p.antes || 0);
        linhas.push({ t: t, x: x, passo: passo, p: p, marca: i ? '' : p.marca }); altura += passo;
      });
    });
    if (y - altura < MARGEM + 34) nova();
    linhas.forEach(function (l) {
      y -= l.passo;
      if (l.marca) atual.push(texto(limpo(l.marca), MARGEM, y, l.p.corpo, true, l.p.corMarca));
      atual.push(texto(l.t, l.x, y, l.p.corpo, l.p.forte, l.p.cor || '0.07 0.13 0.12'));
    });
  });

  var objs = ['<< /Type /Catalog /Pages 2 0 R /Lang (pt-BR) >>', '',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'], filhos = [];
  paginas.forEach(function (ops, i) {
    quebrar(rodape, 8, false, L - 2 * MARGEM - 70).forEach(function (t, n) { ops.push(texto(t, MARGEM, 44 - n * 11, 8, false, '0.3 0.35 0.33')); });
    ops.push(texto('Página ' + (i + 1) + ' de ' + paginas.length, L - MARGEM - 54, 44, 8, false, '0.3 0.35 0.33'));
    var s = ops.join('\n');
    objs.push('<< /Length ' + s.length + ' >>\nstream\n' + s + '\nendstream');
    objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + L + ' ' + A + '] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + objs.length + ' 0 R >>');
    filhos.push(objs.length + ' 0 R');
  });
  objs[1] = '<< /Type /Pages /Kids [' + filhos.join(' ') + '] /Count ' + filhos.length + ' >>';
  var pdf = '%PDF-1.4\n', onde = [];
  objs.forEach(function (o, i) { onde.push(pdf.length); pdf += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
  var inicio = pdf.length;
  pdf += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + onde.map(function (n) { return String(n).padStart(10, '0') + ' 00000 n \n'; }).join('') +
    'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + inicio + '\n%%EOF';
  return new Blob([Uint8Array.from(pdf, function (c) { return c.charCodeAt(0); })], { type: 'application/pdf' });
};
