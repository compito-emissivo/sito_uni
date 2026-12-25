/* Disegno tecnico · laboratori del Blocco 11: complessivi e particolari. Sei strumenti:
 *  montaggio   – dall'esploso alla sezione del gruppo, un pezzo alla volta (lab_montaggio.js)
 *  componi     – la sezione si compone trascinando i pezzi al loro posto, poi si scelgono i tratteggi (lab_componi.js)
 *  errore      – caccia all'errore nella sezione di un complessivo: dov'è e perché (lab_errore.js)
 *  distinta    – numeri di posizione, nomi, quantità e sigle (lab_distinta.js)
 *  particolare – quattro disegni dello stesso pezzo: qual è quello giusto per il gruppo? (lab_particolare.js)
 *  catene      – la catena di quote si percorre sullo schizzo, poi segni, conti e tolleranze da provare (lab_catene.js)
 * Pezzi e sezioni in insiemi.js; prove in tests/insiemi_disegno_b11_test.js e tests/atlante_disegno_b11_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var F = g.DisFoglio || req('../core/foglio.js'), G = g.DisGruppo || req('./gruppo.js'), LE = g.LabErrore || req('./lab_errore.js'), LC = g.LabComponi || req('./lab_componi.js'), LA = g.LabCatene || req('./lab_catene.js'), LQ = LA._core, U = g.FisUI || req('../../fisica/core/ui.js');
var h = U.h;

/* numeri di posizione nelle prove del simulatore (Blocco 12) */
function palline(N) { return N.map(function (n) { var a = Math.atan2(n.p[1] - n.c[1], n.p[0] - n.c[0]), q = [n.c[0] + 4.6 * Math.cos(a), n.c[1] + 4.6 * Math.sin(a)]; return F.linea(n.p, q, 'f', [0, 0]) + '<circle cx="' + n.p[0] + '" cy="' + (-n.p[1]) + '" r="0.9" fill="#1b2233"/><circle cx="' + n.c[0] + '" cy="' + (-n.c[1]) + '" r="4.6" fill="#fff" stroke="#1b2233" stroke-width="0.3"/><text x="' + n.c[0] + '" y="' + (-n.c[1] + 1.8) + '" font-size="5" text-anchor="middle" font-family="system-ui,sans-serif" fill="#1b2233">' + n.n + '</text>'; }).join(''); }

var TOOLS = [
 { id: 'montaggio', title: 'Monta il gruppo in 3D', units: ['d11-2', 'd11-5'], largo: true, desc: 'Dall\'esploso al complessivo: monti un pezzo alla volta e la sezione si costruisce accanto',
   compiti: ['puleggia', 'piastrina', 'cilindro', 'supporto', 'rullo', 'ruota'].map(function (k, i) { return { id: 'b11-P1.' + (i + 1), dati: k }; }) },
 { id: 'componi', title: 'Componi la sezione del gruppo', units: ['d11-3', 'd11-2'], largo: true, desc: 'Trascini ogni pezzo al suo posto, poi scegli tu i tratteggi: va bene ogni scelta che rispetta le regole' },
 { id: 'errore', title: 'Caccia all\'errore nel complessivo', units: ['d11-4', 'd11-3'], largo: true, desc: 'Clicca il punto sbagliato di una sezione, poi spiega perché: 33 disegni, alcuni corretti' },
 { id: 'distinta', title: 'Numeri di posizione e distinta', units: ['d11-1'], largo: true, desc: 'Numeri i pezzi in ordine di montaggio, poi nomi, quantità e sigle: la distinta come sul foglio' },
 { id: 'particolare', title: 'Dal complessivo al particolare', units: ['d11-6', 'd11-5'], largo: true, desc: 'Quattro disegni dello stesso pezzo: trovi quello giusto, vedi in rosso le differenze e monti nel gruppo gli altri' },
 { id: 'catene', title: 'Catene di quote', units: ['d11-7'], largo: true, desc: 'Percorri la catena sullo schizzo, metti i segni, fai i conti e poi scopri quando il gruppo non si monta più', compiti: Object.keys(LA.ESERCIZI) }
];
var FN = { montaggio: function (el, o) { g.LabMontaggio.mount(el, o); }, componi: function (el, o) { g.LabComponi.mount(el, o); }, errore: function (el, o) { g.LabErrore.mount(el, o); }, distinta: function (el, o) { g.LabDistinta.mount(el, o); }, particolare: function (el, o) { g.LabParticolare.mount(el, o); }, catene: function (el, o) { g.LabCatene.mount(el, o); } };
g.AtlasDisB11 = { version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (FN[opts.tool] || FN.montaggio)(a, opts); g.DisBanco.sistema(a); },
 _core: { TOOLS: TOOLS, scena: G.scena, partenze: LC._core.partenze, genErrore: LE._core.genErrore, CATENE: LQ.CATENE, cammini: LQ.cammini, misura: LQ.misura, valore: LQ.valore, schizzo: LQ.schizzo, disegno: G.disegno, palline: palline } };
if (typeof module !== 'undefined') module.exports = g.AtlasDisB11;
})(typeof window !== 'undefined' ? window : globalThis);
