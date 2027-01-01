/* Disegno tecnico · figure di un complessivo con i pezzi da scegliere (DisGruppo), per i laboratori che mostrano un gruppo di DisInsiemi:
 *  tre(cv, o)     il gruppo in 3D, dall'esploso al montato, intero o tagliato a metà → { metti(I, dove, veloce), disegna(), vista() }
 *  porta(...)     sposta i pezzi da una posizione all'altra con un'animazione
 *  foglio(o)      la sezione con le zone dei pezzi colorate → { el, metti(I, { solo, err }), segna(), punto(e) }
 *  scheda(I, id)  righe [nome, valore] su un pezzo: sigla o materiale, come si disegna in sezione, che cosa tocca
 * o = { nome(id) → '' se non si può dire o scegliere, clic(id | null), sopra(id | null), acceso() → id, [id] o null, vivo() → id sotto il puntatore,
 *       nomi() → sì/no, meta() → sì/no, tratti() → tratteggi da usare quando è tagliato, colori() → sì/no }. Un pezzo ha lo stesso colore nel 3D, nella sezione e negli elenchi (COL).
 * Prove: tests/gruppo_disegno_b11_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null, D = g.DisInsiemi || req('./insiemi.js'), F = g.DisFoglio || req('../core/foglio.js'), U = g.FisUI || req('../../fisica/core/ui.js'), h = U.h;
var COL = [[126, 160, 235], [240, 176, 84], [122, 200, 140], [226, 122, 122], [180, 142, 230], [96, 200, 210], [214, 206, 110]], AZ = -0.55, EL = 0.35;
/* elenco in ordine a caso, senza toccare quello di partenza */
function mescola(L, rnd) { L = L.slice(); rnd = rnd || Math.random; for (var i = L.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = L[i]; L[i] = L[j]; L[j] = t; } return L; }
function min(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
function colore(I, id) { return COL[I.pezzi.map(function (p) { return p.id; }).indexOf(id) % COL.length]; }
function rgb(c, a) { return a === undefined ? 'rgb(' + c.join() + ')' : 'rgba(' + c.join() + ',' + a + ')'; }
/* nome con la quantità, e nomi in fila: "albero, linguetta e rosetta" */
function conQ(p) { return p.nome + (p.q > 1 ? ' × ' + p.q : ''); }
function fila(L) { return L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1]; }
/* corpi per il 3D: dove[id] = frazione di esploso (0 = montato, 1 = esploso); meta = tagliato dal piano della sezione, con lo stesso tratteggio (o con tratti = { id: { ang, passo } }) */
function scena(I, dove, col, meta, tratti) {
 var T = meta ? tratti || D.tratteggi(I) : {}, o = []; I.pezzi.forEach(function (p) { (meta ? D.meta(I, p) : D.solidi(I, p)).forEach(function (s, k) { if (s) o.push({ id: p.id, solido: D.trasla(s, D.via(p, k, dove[p.id])), col: (col && col[p.id]) || colore(I, p.id), ang: T[p.id] && T[p.id].ang, passo: T[p.id] && T[p.id].passo }); }); }); return o;
}
/* tragitti dal posto nell'esploso al posto nel gruppo, uno per copia, lungo l'asse del pezzo; quelli in fila si uniscono */
function assi(I, dove) {
 var L = []; I.pezzi.forEach(function (p) { var t = dove[p.id]; if (t > 0) D.solidi(I, p).forEach(function (s, k) { var d = D.via(p, k, t), c = [0, 1, 2].map(function (i) { return (s.box[0][i] + s.box[1][i]) / 2; }); L.push([c, [c[0] + d[0], c[1] + d[1], c[2] + d[2]]]); }); }); return L;
}
function tre(cv, o) {
 var I = null, lista = [], fili = [], v;
 function chiaro(c) { return c.map(function (x) { return Math.round(x + (255 - x) * 0.45); }); }
 function metti(J, dove, veloce) {
  var nuovo = J !== I; I = J; lista = scena(I, dove, null, o.meta && o.meta(), o.tratti && o.tratti()); fili = assi(I, dove);
  if (!v) v = g.DisPezzo3D.gira(cv, lista, { az: AZ, el: EL, nome: o.titolo || 'Gruppo in 3D', nascosti: false, pezzi: { nome: function (id) { return o.nome ? o.nome(id) : ''; }, clic: o.clic, sopra: o.sopra, acceso: o.acceso, vivo: o.vivo, nomi: o.nomi, fili: function () { return fili; } }, col: function (c, j, f) { return f.S.taglio && lista[c] ? chiaro(lista[c].col) : null; } });
  else { v.solido(lista, veloce); if (nuovo) v.vista(AZ, EL); }
 }
 return { metti: metti, disegna: function () { if (v) v.disegna(); }, vista: function (az, el, anima) { v.vista(az, el, anima); } };
}
/* porta i pezzi da dove (oggetto, viene aggiornato) a fine, chiamando mostra(veloce) a ogni figura: tutti insieme, o uno dopo l'altro se c'è o.ordine; o = { ordine: [id], ms: durata
 * (di ogni pezzo), poi() }. Chi ha chiesto meno animazioni li trova subito al loro posto. → { ferma() } */
function porta(cv, dove, fine, mostra, o) {
 o = o || {}; var ids = (o.ordine || Object.keys(fine)).filter(function (id) { return dove[id] !== fine[id]; }), da = {}, t0 = null, raf = 0, N = o.ordine ? ids.length : 1; ids.forEach(function (id) { da[id] = dove[id]; });
 if (!ids.length || (g.ASPETTO && g.ASPETTO.fermo && g.ASPETTO.fermo())) { ids.forEach(function (id) { dove[id] = fine[id]; }); mostra(false); if (o.poi) o.poi(); return { ferma: function () {} }; }
 function passo(t) { raf = 0; if (!cv.isConnected) return; if (t0 === null) t0 = t; var x = Math.min(N, (t - t0) / (o.ms || 500)); ids.forEach(function (id, i) { var u = Math.max(0, Math.min(1, o.ordine ? x - i : x)); u = u * u * (3 - 2 * u); dove[id] = da[id] + (fine[id] - da[id]) * u; }); mostra(x < N); if (x < N) raf = g.requestAnimationFrame(passo); else if (o.poi) o.poi(); }
 raf = g.requestAnimationFrame(passo); return { ferma: function () { if (raf) g.cancelAnimationFrame(raf); raf = 0; } };
}
/* disegno di una sezione: linee fini (filetti, rotture) sotto, poi il resto */
function disegno(R) { var s = ''; R.fini.forEach(function (l) { s += l.k === 'l' ? F.linea(l.a, l.b, 'f', [0, 0]) : F.curva({ p: l.p, tipo: 'f' }, [0, 0]); }); return s + F.vista(R, [0, 0]); }
var ricordo = {};
/* sezione dei pezzi solo (null = tutti), pronta da mostrare: { svg, zone, mappa }; si calcola una volta sola */
function pronta(I, solo, err) {
 var k = I.id + '/' + (solo && solo.length < I.pezzi.length ? solo.slice().sort().join() : '') + '/' + (err ? JSON.stringify(err) : ''), r = ricordo[k]; if (r) return r;
 var M = D.mappa(I, solo, 0, err && err.err), q = Object.assign({}, err || {}); if (solo) q.solo = solo; return ricordo[k] = { svg: disegno(D.sezione(I, q)), mappa: M, zone: D.zone(M) };
}
/* prepara nei momenti liberi le sezioni che serviranno, una alla volta: così l'animazione non si ferma ad aspettarle */
function prepara(el, I, L) { aPoco(el, L.map(function (x) { return function () { pronta(I, x); }; })); }
/* esegue i lavori uno alla volta, lasciando respirare la pagina, finché el è nella pagina e vale() è vero */
function aPoco(el, L, vale) { var i = 0; (function uno() { if (i >= L.length || !el.isConnected || (vale && !vale())) return; L[i++](); setTimeout(uno, 40); })(); }
function foglio(o) {
 var el = h('div', { class: 'carta', style: 'position:relative' }), I = null, r = null;
 function metti(J, q) {
  q = q || {}; I = J; r = pronta(I, q.solo, q.err); var B = D.box(I), z = Object.keys(r.zone).map(function (id) { var n = o.nome ? o.nome(id) : ''; return '<path d="' + r.zone[id] + '" data-z="' + id + '" fill="' + rgb(colore(I, id)) + '" fill-opacity="0"' + (o.clic && n ? ' data-premi="' + U.esc(n) + '" style="cursor:pointer"' : '') + '/>'; }).join('');
  el.innerHTML = F.svg(z + '<g pointer-events="none">' + r.svg + (q.sopra || '') + '</g>', q.box || B, q.margine === undefined ? 6 : q.margine); segna();
 }
 /* tinta delle zone: il pezzo in risalto forte, gli altri appena (o niente) */
 function segna() {
  var a = o.acceso ? o.acceso() : null, vivo = o.vivo ? o.vivo() : null, colori = !o.colori || o.colori(); a = a === null || a === undefined ? [] : [].concat(a);
  [].forEach.call(el.querySelectorAll('[data-z]'), function (p) { var id = p.getAttribute('data-z'), su = a.indexOf(id) >= 0; p.setAttribute('fill-opacity', su ? 0.78 : id === vivo ? 0.55 : colori ? (a.length ? 0.1 : 0.24) : 0); if (p.hasAttribute('data-premi')) p.setAttribute('aria-pressed', String(su)); });
 }
 function di(e) { var t = e.target.closest ? e.target.closest('[data-z],[data-n]') : null, id = t ? t.getAttribute('data-z') || t.getAttribute('data-n') : null; return id && o.nome && o.nome(id) ? id : null; } // data-n = pallino con il numero del pezzo
 var ult = null; function su(id) { if (id !== ult) { ult = id; if (o.sopra) o.sopra(id); } }
 el.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') su(di(e)); }); el.addEventListener('pointerleave', function () { su(null); });
 el.addEventListener('focusin', function (e) { if (e.target !== el) su(di(e)); }); el.addEventListener('focusout', function () { su(null); });
 if (o.clic) el.addEventListener('click', function (e) { if (!e.target.closest('button')) o.clic(di(e)); });
 /* punto del foglio (x, z) in mm sotto il puntatore */
 function punto(e) { var m = el.querySelector('svg').getScreenCTM().inverse(); return [m.a * e.clientX + m.c * e.clientY + m.e, -(m.b * e.clientX + m.d * e.clientY + m.f)]; }
 return { el: el, metti: metti, segna: segna, punto: punto, mappa: function () { return r.mappa; } };
}
function tratteggio(I, id) { var t = D.tratteggi(I)[id]; return 'tratteggio a ' + t.ang + '°, ' + (t.passo > 2 ? 'largo' : 'fitto'); }
/* pezzi che toccano id, nell'ordine dell'elenco */
function vicini(I, id) { var T = D.blocchi(I).T; return I.pezzi.filter(function (p) { return p.id !== id && (T[id][p.id] || T[p.id][id]); }); }
function comeSezione(I, id) { var p = D.pezzo(I, id), a = I.aperti && I.aperti[id]; return !p.intero ? 'tagliato: ' + tratteggio(I, id) : 'intero: ' + p.intero.split(':')[0] + (a ? '; si apre solo attorno ' + I.apre : ''); }
function scheda(I, id) { var p = D.pezzo(I, id); return [[p.sigla ? 'Sigla' : 'Materiale', p.sigla || p.mat], ['Quantità', String(p.q)], ['In sezione', comeSezione(I, id)], ['Tocca', fila(vicini(I, id).map(function (q) { return min(q.nome); }))]]; }

g.DisGruppo = { COL: COL, colore: colore, rgb: rgb, mescola: mescola, min: min, conQ: conQ, fila: fila, scena: scena, assi: assi, tre: tre, porta: porta, disegno: disegno, pronta: pronta, prepara: prepara, aPoco: aPoco, foglio: foglio, tratteggio: tratteggio, vicini: vicini, comeSezione: comeSezione, scheda: scheda };
if (typeof module !== 'undefined') module.exports = g.DisGruppo;
})(typeof window !== 'undefined' ? window : globalThis);
