/* Disegno tecnico · impaginazione comune dei laboratori (DisBanco). Le figure affiancate stanno insieme nella finestra, comandi e domande a destra.
 *  due(a, b)        due figure affiancate, alte quanto la finestra permette; una sotto l'altra quando non c'è posto
 *  banco(el, o)     Lab.banco con la colonna delle figure larga e le classi degli altri laboratori di disegno
 *  guida(B, o)      i tre modi del sito (Esplora, Prevedi, Sfida) con le domande di FisUI: { testo, opz, ok | forma: 'num', atteso, tol, unita, sol, tool }.
 *                   o = quello che vuole Lab.guida; tipi: [[id, nome]] e domanda(tipo) al posto di domanda(rnd)
 *  sfida(s, L)      una sfida per Lab.sfide da { nome, testo, da, sol, manca(stato) → '' se riuscita, se no che cosa manca, aiuto, spiega }:
 *                   L = { metti(stato), stato() }; manca è pura, così i test la provano senza pagina
 *  copri(el, testo) copre una figura che svelerebbe la risposta (testo null = la scopre); chi usa la tastiera o un lettore di schermo la salta
 *  sistema(el)      lente su tutti i fogli e scritte mai troppo piccole: la chiama il mount di ogni atlante */
(function (g) {
'use strict';
var D = g.document, U = g.FisUI, h = U && U.h;
var CSS = '.dis-due{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));align-items:start;--dis-h:max(300px,calc(100vh - 262px))}.lb-pieno .dis-due{--dis-h:max(300px,calc(100vh - 160px))}.dis-due>*{min-width:0}' +
 '.dis .dis-due canvas{display:block;width:100%;background:#0b1020;border-radius:10px;aspect-ratio:1/1;max-height:var(--dis-h);touch-action:none}.dis .dis-due .carta svg{max-height:var(--dis-h)}' +
 '@media(min-width:1000px){.dis.dis-l .lb-corpo,.dis.dis-l .grid{grid-template-columns:minmax(0,1fr) minmax(310px,360px)}}' +
 // sul telefono prima i modi o il testo dell'esercizio, poi le figure; una figura coperta non occupa mezzo schermo
 '@media(max-width:859px){.dis.dis-l .lb-corpo{display:flex;flex-direction:column;gap:10px}.dis.dis-l .lb-dx{display:contents}.dis.dis-l .lb-modi{order:-1}}@media(max-width:700px){.dis.dis-l .grid>.pan+.pan{order:-1}.dis .dis-due canvas{max-height:46vh}.dis-due>.dis-cop{height:88px;overflow:hidden}}' +
 '.dis .carta.dis-presa svg{cursor:grab}.dis .nt{font-size:14px;color:var(--mu);line-height:1.45;margin:6px 0 0}.dis.lb .riga{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 8px}.dis.lb .riga label{font-size:15px;color:var(--mu)}.dis.lb .riga input[type=range]{flex:1;width:auto;min-width:120px}.dis-due .riga{margin:6px 0 0}.dis.lb .kv{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;font-size:15px}.dis.lb .kv b{color:var(--mu);font-weight:600}.dis.lb .kv span{overflow-wrap:anywhere}' +
 '.dis-cop{position:relative}.dis-cop::after{content:attr(data-cop);position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:8% 12%;border-radius:10px;border:1px dashed var(--bd2,#5b6aa6);background:#101831;color:var(--mu);font-size:16px;line-height:1.5;z-index:3}';
function stile() { if (g.DisTavolo) g.DisTavolo.stile(); else U.stile(); if (D.getElementById('dis-banco')) return; var s = h('style', { id: 'dis-banco' }); s.textContent = CSS; D.head.appendChild(s); }
function due(a, b) { return h('div', { class: 'dis-due' }, [a, b]); }
function banco(el, o) { stile(); var B = g.Lab.banco(el, o); B.el.classList.add('dis', 'dis-l'); return B; }
function copri(el, testo) { el.classList.toggle('dis-cop', !!testo); if (testo) { el.setAttribute('data-cop', testo); el.setAttribute('inert', ''); } else { el.removeAttribute('data-cop'); el.removeAttribute('inert'); } }
/* domanda di FisUI → domanda di Lab */
function perLab(e) {
 var q = { testo: e.testo, spiega: e.sol, sotto: e.tool, e: e }; if (e.forma === 'num') { q.numero = e.atteso; q.toll = e.tol === undefined ? 0.01 : e.tol; q.unita = e.unita; } else { q.opzioni = e.opz.map(function (t, i) { return [i, t]; }); q.giusta = e.ok; } return q;
}
function guida(B, o) {
 var L = g.Lab, tipo = '', tipi = L.scelta({ nome: 'Tipo di domanda', opzioni: [['', 'Tutte']].concat(o.tipi), val: '', onch: function (v) { tipo = v; B.modo('prevedi'); } }); tipi.el.hidden = true; B.sotto.parentNode.insertBefore(tipi.el, B.sotto);
 var c = {}; for (var k in o) c[k] = o[k]; c.domanda = function () { return perLab(o.domanda(tipo || U.pick(o.tipi)[0])); }; var fai = L.guida(B, c);
 return function (m) { tipi.el.hidden = m !== 'prevedi'; fai(m); };
}
function sfida(s, L) {
 return { nome: s.nome, testo: g.Lab.esc(s.testo), aiuto: g.Lab.esc(s.aiuto || ''), spiega: g.Lab.esc(s.spiega || ''), prepara: function () { L.metti(s.da, s); }, mostra: function () { L.metti(s.sol, s); }, verifica: function () { var m = s.manca(L.stato()); return { ok: !m, testo: g.Lab.esc(m) }; } };
}
function sistema(el) { stile(); if (g.DisLente) g.DisLente.tutte(el); }

g.DisBanco = { stile: stile, due: due, banco: banco, guida: guida, sfida: sfida, copri: copri, perLab: perLab, sistema: sistema };
if (typeof module !== 'undefined') module.exports = g.DisBanco;
})(typeof window !== 'undefined' ? window : globalThis);
