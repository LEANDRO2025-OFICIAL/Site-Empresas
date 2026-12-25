/* LS Licitações: envelope da proposta, perdas evitáveis, caminho em degraus e processo fechado. */
(function () {
  'use strict';
  var sem = 41; function s(a, b) { sem = sem * 16807 % 2147483647; return a + (b - a) * sem / 2147483647; }
  var objetos = [], i;
  for (i = 0; i < 36; i++) {
    var d = i % 6, c = Math.floor(i / 6), topo = c === 5;
    objetos.push({
      tipo: topo ? 'prancheta' : i % 5 === 3 ? 'pasta' : 'folha', cor: ['#0f7a6a', '#2f7a5c', '#b9843a'][d % 3], folha: topo ? d : (i * 5) % 8, curva: .12, atraso: d / 6,
      poses: [
        topo ? { p: [(d - 2.5) * 1.05 + .2, 1.2 + Math.cos((d - 2.5) * .5) * 1.4, -.05 + d * .035], r: [-.06, 0, (2.5 - d) * .13], e: 1 } : { p: [s(-15, 15), s(-8, 9), s(-20, -7)], r: [s(-.5, .5), s(-.7, .7), s(-.4, .4)] },
        topo ? { p: [(d % 3 - 1) * 4.4 + s(-.4, .4), d < 3 ? 2.5 : -2.6, s(-1.5, 1.5)], r: [s(-.35, .35), s(-.4, .4), s(-.35, .35)], e: 1.1 } : { p: [s(-15, 15), s(-9, 8), s(-18, -7)], r: [s(-.7, .7), s(-.8, .8), s(-.6, .6)] },
        { p: [(d - 2.5) * 2.75 + c * .05, (d - 2.5) * 1.3 + (topo ? 1.55 : -.45 + c * .06 - .3), (2.5 - d) * 1.1 + (topo ? -.4 : 0)], r: topo ? [-.05, -.28, 0] : [-1.5708, 0, .28], e: topo ? .92 : 1.12 },
        { p: [c * .02 + d * .008, .9, topo ? -.2 + d * .03 + (d === 5 ? .2 : 0) : -.5 + (c * 6 + d) * .01], r: [-.08, -.35, .03], e: 1.12 }
      ]
    });
  }
  objetos.push({ tipo: 'envelope', cor: '#0d8573', atraso: .4, salto: 0, poses: [{ p: [.2, -1.5, .1], r: [-.06, 0, 0], e: 1.5, g: 3.2 }, { p: [0, -14, -2], r: [.5, .3, 0], e: 1.5, g: 3 }, { p: [0, -14, 0], r: [0, 0, 0], e: 1.4, g: 3 }, { p: [.05, -1, -.2], r: [-.08, -.35, .03], e: 1.28, g: 3.6 }] });
  window.LSTema = {
    fundo: '#06231f', brilho: '#0f5c4c', nevoa: [15, 38], poses: 4, deriva: [.12, .85, .05, .15], raio: 12, objetos: objetos,
    camera: [{ o: [-2, 1, 13.5], a: [.1, .1, 0], lado: .6 }, { o: [1, -.6, 14.5], a: [0, 0, -.5], lado: .55 }, { o: [-3.8, 2.6, 14], a: [0, .2, 0], lado: .62 }, { o: [1.4, .8, 9.8], a: [0, 0, 0], lado: .6 }],
    folhas: [
      { titulo: 'Edital lido', sub: 'Pontos de risco marcados', cor: '#0b6d60', marca: '#ffe0a3' }, { titulo: 'Habilitação', sub: 'Documentos conferidos', tipo: 'lista', cor: '#0b6d60' }, { titulo: 'Composição\nde custos', tipo: 'tabela', cor: '#2f7a5c' }, { titulo: 'Proposta', sub: 'Preço que se sustenta', tipo: 'tabela', cor: '#0b6d60' },
      { titulo: 'Lances', sub: 'Teto e piso definidos', tipo: 'grafico', cor: '#2f7a5c', acento: '#c98a2b' }, { titulo: 'Contrato', sub: 'Minuta de exemplo', cor: '#0b6d60' }, { titulo: 'Recurso', sub: 'No prazo', cor: '#2f7a5c' }, { titulo: 'Certidões', tipo: 'lista', falta: 2, cor: '#8a5a17' }
    ]
  };
})();
