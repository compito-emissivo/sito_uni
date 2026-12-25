/* Laboratorio "Vettori nello spazio" (Blocco 3): coordinate e distanze, somma e combinazioni, angolo, proiezione, prodotto vettoriale.
 *  Esplora: si trascinano le punte di u e v; Guidato: gli esercizi delle schede con la figura che si costruisce insieme ai conti;
 *  Prevedi: domande a risposta libera; Sfida: obiettivi da raggiungere trascinando.
 * Numeri esatti da AlgCore; domande a caso e verifiche da AtlasAlgB3._core. ALGLAB.vettori = {mount(el, esito(tool, ok), dati), _core}.
 * Parte senza DOM provata in tests/lab_vettori_b3_test.js. */
(function (g) {
'use strict';
if (!g.AtlasAlgB3 && typeof require !== 'undefined') { require('../../../js/lab/lab.js'); require('../core/esatto.js'); require('../core/spazio.js'); require('../core/banco.js'); require('./atlante.js'); }
var C = g.AlgCore, B = g.AlgBanco, S3 = g.AlgSpazio, K = g.AtlasAlgB3._core, L = g.Lab || {}, V = C.V, fq = B.fq, fv = B.fv, fraz = B.fraz, fvh = B.fvh;
var CU = '#ff9a3c', CV = '#4ad2ff', CS = '#c79bff', CR = '#ffd24a', CP = '#5fdca0', CX = '#ff86b7';
var U = B.nome('u', CU), W = B.nome('v', CV);
function num(P) { return P.map(C.toNum); }
function rad(q) { return C.strSqrt(q); }
function gradi(x) { return (Math.round(x * 10) / 10).toString().replace('.', ',') + '°'; }
function nullo(v) { return C.isNull(v); }

/* ---------------------------------------------------------------- tutti i numeri di una coppia di vettori */
function conti(u, v) {
 var d = C.dot(u, v), a = C.norm2(u), b = C.norm2(v), x = C.cross(u, v), o = { u: u, v: v, d: d, uu: a, vv: b, diff: C.vsub(u, v), x: x, xx: C.norm2(x) };
 o.dist2 = C.norm2(o.diff);
 if (!nullo(v)) { o.lam = C.div(d, b); o.p = C.vscale(o.lam, v); o.q = C.vsub(u, o.p); }
 if (!nullo(u) && !nullo(v)) { var A = C.angoloVettori(u, v), n = C.angoloNotevole(A.cos2, A.segno); o.cos = C.strCos(u, v); o.cos2 = A.cos2; o.segno = A.segno; o.gradi = A.gradi; o.not = n; o.ang = n !== null ? n + '°' : '≈ ' + gradi(A.gradi); o.tipo = A.segno > 0 ? 'acuto' : A.segno < 0 ? 'ottuso' : 'retto'; }
 return o;
}

/* ---------------------------------------------------------------- esercizi già impostati */
/* a, b: punti di partenza quando u e v sono differenze di punti (solo per il testo) */
var ESERCIZI = [
 { id: 'S4.1a', gr: 'Scheda sett. 4', nome: 'es. 1a · lunghezza del segmento pr', calc: 'dist', u: ['1', '2', '3'], v: ['0', '3', '3'], testo: 'p = (1, 2, 3), r = (0, 3, 3). Quanto è lungo il segmento pr? Qui u = p e v = r.' },
 { id: 'S4.1b', gr: 'Scheda sett. 4', nome: 'es. 1b · angolo tra p − q e p − r', calc: 'ang', u: ['-1', '6', '0'], v: ['1', '-1', '0'], testo: 'p = (1, 2, 3), q = (2, −4, 3), r = (0, 3, 3). Angolo tra u = p − q = (−1, 6, 0) e v = p − r = (1, −1, 0).' },
 { id: 'C1', gr: 'Esercizi di controllo (p. 37)', nome: 'es. 1 · angolo', calc: 'ang', u: ['1', '1', '0'], v: ['1', '-1', '0'], testo: 'Angolo tra u = (1, 1, 0) e v = (1, −1, 0).' },
 { id: 'C3', gr: 'Esercizi di controllo (p. 37)', nome: 'es. 3 · proiezione e residuo', calc: 'proj', u: ['2', '3', '1'], v: ['1', '0', '1'], testo: 'Proiezione di u = (2, 3, 1) su v = (1, 0, 1) e residuo.' },
 { id: 'C4', gr: 'Esercizi di controllo (p. 37)', nome: 'es. 4 · prodotto vettoriale e area', calc: 'area', u: ['1', '0', '1'], v: ['0', '1', '1'], testo: 'u × v con u = (1, 0, 1), v = (0, 1, 1), e area del triangolo OAB con A = u, B = v.' },
 { id: 'ex-P1-20260218v1', gr: 'Compitino 18/02/2026, domanda 3', nome: 'versione 1 · P = (2, 0, 1)', calc: 'proj', u: ['2', '0', '1'], v: ['2', '2', '1'], testo: 'Proiezione ortogonale di P = (2, 0, 1) sulla retta x = y = 2z. La retta passa per l’origine e ha direttore v = (2, 2, 1): basta proiettare u = P su v.' },
 { id: 'ex-P1-20260218v2', gr: 'Compitino 18/02/2026, domanda 3', nome: 'versione 2 · P = (2, 0, 2)', calc: 'proj', u: ['2', '0', '2'], v: ['2', '2', '1'], testo: 'Proiezione ortogonale di P = (2, 0, 2) sulla retta x = y = 2z, cioè di u = P su v = (2, 2, 1).' },
 { id: 'ex-P1-20260218v3', gr: 'Compitino 18/02/2026, domanda 3', nome: 'versione 3 · P = (2, 0, −1)', calc: 'proj', u: ['2', '0', '-1'], v: ['2', '2', '1'], testo: 'Proiezione ortogonale di P = (2, 0, −1) sulla retta x = y = 2z, cioè di u = P su v = (2, 2, 1).' }
];
function esercizio(id) { return ESERCIZI.filter(function (e) { return e.id === id || 'b3-' + e.id === id; })[0]; }
var CALC = [['dist', 'Distanza tra i punti u e v'], ['ang', 'Angolo tra u e v'], ['proj', 'Proiezione di u su v'], ['cross', 'Prodotto vettoriale u × v'], ['area', 'Area del triangolo di lati u e v']];
var TEMA_DI = { dist: 'coord', ang: 'ang', proj: 'proj', cross: 'cross', area: 'cross' };
/* la ricetta con i numeri veri: [{t, r, chiedi, vedi}]; vedi = che cosa compare nella figura a quel passo */
function ricetta(calc, u, v) {
 var k = conti(u, v), R = [], zu = nullo(u), zv = nullo(v);
 function quad(a, n) { return '‖' + n + '‖² = ' + a.map(function (x) { return B.par(x) + '²'; }).join(' + ') + ' = <b>' + fraz(C.norm2(a)) + '</b>'; }
 if (calc === 'dist') {
  R.push({ t: 'Vettore da un punto all’altro: si sottraggono le coordinate', r: U + ' − ' + W + ' = ' + fvh(u) + ' − ' + fvh(v) + ' = <b>' + fvh(k.diff) + '</b>', chiedi: { forma: 'vettore', att: k.diff, etichetta: 'u − v' }, vedi: { diff: 1 } });
  R.push({ t: 'Somma dei quadrati', r: quad(k.diff, 'u − v'), chiedi: { forma: 'numero', att: k.dist2, etichetta: '‖u − v‖²' } });
  R.push({ t: 'Radice: è la distanza', r: '‖u − v‖ = ' + B.radice(k.dist2) + (rad(k.dist2) === B.radice(k.dist2) ? '' : ' = <b>' + rad(k.dist2) + '</b>') + ' ≈ ' + L.num(Math.sqrt(C.toNum(k.dist2)), 3), chiedi: { forma: 'radicale', att: { sq: k.dist2 }, etichetta: '‖u − v‖' }, vedi: { lung: 1 } });
  return R;
 }
 if (calc === 'ang') {
  if (zu || zv) return [{ t: 'L’angolo non è definito', r: 'Uno dei due vettori è nullo: la formula dividerebbe per 0.' }];
  R.push({ t: 'Prodotto scalare', r: '⟨u, v⟩ = ' + B.esteso(u, v) + ' = <b>' + fraz(k.d) + '</b>' + (C.isZ(k.d) ? ': i vettori sono <b>ortogonali</b>' : ''), chiedi: { forma: 'numero', att: k.d, etichetta: '⟨u, v⟩' }, vedi: { arco: 1 } });
  R.push({ t: 'Quadrati delle norme', r: quad(u, 'u') + '<br>' + quad(v, 'v'), chiedi: { forma: 'numero', att: C.mul(k.uu, k.vv), etichetta: '‖u‖²·‖v‖²' } });
  R.push({ t: 'Coseno: prodotto scalare diviso il prodotto delle norme', r: 'cos θ = ' + B.sopra(fq(k.d), B.radice(k.uu) + ' · ' + B.radice(k.vv)) + ' = <b>' + k.cos + '</b> ≈ ' + L.num(Math.cos(k.gradi * Math.PI / 180), 3), chiedi: { forma: 'radicale', att: { sq: k.cos2, segno: k.segno }, etichetta: 'cos θ' } });
  R.push({ t: 'Angolo', r: 'θ = arccos(' + k.cos + ') = <b>' + k.ang + '</b>, angolo ' + k.tipo + (k.segno < 0 ? ' perché il prodotto scalare è negativo' : k.segno > 0 ? ' perché il prodotto scalare è positivo' : ''), chiedi: k.not !== null ? { forma: 'numero', att: C.Q(k.not), etichetta: 'θ in gradi' } : null, vedi: { gradi: 1 } });
  return R;
 }
 if (calc === 'proj') {
  if (zv) return [{ t: 'Non si può proiettare sul vettore nullo', r: 'v = 0 non genera una retta: servirebbe dividere per ⟨v, v⟩ = 0.' }];
  R.push({ t: 'Prodotto scalare', r: '⟨u, v⟩ = ' + B.esteso(u, v) + ' = <b>' + fraz(k.d) + '</b>', chiedi: { forma: 'numero', att: k.d, etichetta: '⟨u, v⟩' }, vedi: { retta: 1 } });
  R.push({ t: 'Quadrato della norma di v (senza radice!)', r: '⟨v, v⟩ = ' + v.map(function (x) { return B.par(x) + '²'; }).join(' + ') + ' = <b>' + fraz(k.vv) + '</b>', chiedi: { forma: 'numero', att: k.vv, etichetta: '⟨v, v⟩' } });
  R.push({ t: 'Coefficiente λ: quante volte v', r: 'λ = ' + B.sopra('⟨u, v⟩', '⟨v, v⟩') + ' = ' + B.sopra(fq(k.d), fq(k.vv)) + (C.isZ(k.d) || k.lam.d.toString() !== k.vv.n.toString() ? ' = <b>' + fraz(k.lam) + '</b>' : ''), chiedi: { forma: 'numero', att: k.lam, etichetta: 'λ' } });
  R.push({ t: 'Proiezione p = λv', r: 'p = ' + fraz(k.lam) + ' · ' + fvh(v) + ' = <b>' + fvh(k.p) + '</b>', chiedi: { forma: 'vettore', att: k.p, etichetta: 'p' }, vedi: { p: 1 } });
  R.push({ t: 'Controllo: il residuo u − p è ortogonale a v', r: 'u − p = ' + fvh(k.q) + ' e ⟨u − p, v⟩ = ' + B.esteso(k.q, v) + ' = <b>0</b> ✓', chiedi: { forma: 'vettore', att: k.q, etichetta: 'u − p' }, vedi: { residuo: 1 } });
  return R;
 }
 function tav(j) { return B.mat([u, v], { cl: function (r, c) { return j === null ? '' : c === j ? 'zero' : 'piv'; } }); }
 function det(a, b) { return B.par(u[a]) + '·' + B.par(v[b]) + ' − ' + B.par(u[b]) + '·' + B.par(v[a]); }
 R.push({ t: 'Prima coordinata: copri la prima colonna', r: tav(0) + ' ' + det(1, 2) + ' = <b>' + fraz(k.x[0]) + '</b>', chiedi: { forma: 'numero', att: k.x[0], etichetta: '1ª coordinata', aiuto: 'si copre la prima colonna e si fa il prodotto in croce delle altre due: u₂v₃ − u₃v₂.' }, vedi: { para: 1 } });
 R.push({ t: 'Seconda: copri la seconda colonna e parti dalla terza', r: tav(1) + ' ' + det(2, 0) + ' = <b>' + fraz(k.x[1]) + '</b>', chiedi: { forma: 'numero', att: k.x[1], etichetta: '2ª coordinata', aiuto: 'è u₃v₁ − u₁v₃: qui il segno si sbaglia spesso.' } });
 R.push({ t: 'Terza: copri la terza colonna', r: tav(2) + ' ' + det(0, 1) + ' = <b>' + fraz(k.x[2]) + '</b><br>u × v = <b>' + fvh(k.x) + '</b>', chiedi: { forma: 'numero', att: k.x[2], etichetta: '3ª coordinata', aiuto: 'è u₁v₂ − u₂v₁.' }, vedi: { x: 1 } });
 if (nullo(k.x)) { R.push({ t: 'Il risultato è il vettore nullo', r: 'u e v sono proporzionali: il parallelogramma è schiacciato, l’area è 0.' }); return R; }
 if (calc === 'cross') { R.push({ t: 'Controllo: è ortogonale a tutti e due', r: '⟨u × v, u⟩ = ' + B.esteso(k.x, u) + ' = <b>0</b> ✓<br>⟨u × v, v⟩ = ' + B.esteso(k.x, v) + ' = <b>0</b> ✓', vedi: { retti: 1 } }); return R; }
 R.push({ t: 'Norma: è l’area del parallelogramma', r: '‖u × v‖ = √(' + k.x.map(function (x) { return B.par(x) + '²'; }).join(' + ') + ') = <b>' + rad(k.xx) + '</b>', chiedi: { forma: 'radicale', att: { sq: k.xx }, etichetta: '‖u × v‖' }, vedi: { area: 1 } });
 R.push({ t: 'Metà: è l’area del triangolo', r: 'area = <b>' + rad(C.div(k.xx, 4)) + '</b> ≈ ' + L.num(Math.sqrt(C.toNum(k.xx)) / 2, 3), chiedi: { forma: 'radicale', att: { sq: C.div(k.xx, 4) }, etichetta: 'area' }, vedi: { tri: 1 } });
 return R;
}

/* ---------------------------------------------------------------- figura: q = {tema, u, v, a, b, t, vedi: {nome: 0..1}} → oggetti per AlgSpazio */
/* u × v può essere molto più lungo di u e v: allora si disegna accorciato e la scritta lo dice */
function massimo(v) { return Math.max.apply(null, num(v).map(Math.abs)); }
function accorcia(k) { var m = massimo(k.x), lim = Math.max(5, 1.6 * massimo(k.u), 1.6 * massimo(k.v)), r = 1; [1, 2, 3, 4, 5, 10, 20, 50, 100, 1000, 10000].some(function (n) { r = n; return m / n <= lim; }); return r; }
function figura(q) {
 var u = num(q.u), v = num(q.v), O = [0, 0, 0], k = conti(q.u, q.v), w = q.vedi, R = [], zu = nullo(q.u), zv = nullo(q.v), per = S3.per, som = S3.som;
 function met(f) { return Math.max(0.001, f); }
 if (q.tema === 'coord') {
  if (w.diff) R.push({ t: 'segmento', a: v, b: som(v, per(S3.dif(u, v), w.diff)), c: CR, s: w.lung ? B.misura('‖u − v‖', k.dist2) : 'u − v', sp: 3.6 });
  R.push({ t: 'vettore', v: u, c: CU, s: 'u', piede: w.cammino ? 'cammino' : true }, { t: 'vettore', v: v, c: CV, s: 'v', piede: true });
 }
 if (q.tema === 'somma') {
  var a = C.toNum(q.a), b = C.toNum(q.b), au = per(u, a), bv = per(v, b), c = som(au, bv);
  R.push({ t: 'poligono', v: [O, au, c, bv], c: '#8b7dff', alfa: 0.26 });
  if (a !== 1 && a !== 0) R.push({ t: 'vettore', v: au, c: CU, sp: 7, alfa: 0.45, id: 'au', s: B.comb([[q.a, 'u']]) }); if (b !== 1 && b !== 0) R.push({ t: 'vettore', v: bv, c: CV, sp: 7, alfa: 0.45, id: 'bv', s: B.comb([[q.b, 'v']]) });
  if (b && a) R.push({ t: 'vettore', a: au, v: bv, c: CV, tr: true, sp: 3.4 }); if (a && b) R.push({ t: 'vettore', a: bv, v: au, c: CU, tr: true, sp: 3.4 });
  R.push({ t: 'vettore', v: u, c: CU, s: a === 1 || !a ? 'u' : null }, { t: 'vettore', v: v, c: CV, s: b === 1 || !b ? 'v' : null });
  if (w.ris !== 0) R.push({ t: 'vettore', v: c, c: CR, s: B.comb([[q.a, 'u'], [q.b, 'v']]), sp: 5.4, piede: true, id: 'ris' });
  if (q.meta) R.push({ t: 'punto', p: num(q.meta), c: '#ffffff', cavo: true, r: 9, s: 'w', piede: true });
 }
 if (q.tema === 'ang') {
  if (w.arco && !zu && !zv) { if (k.segno === 0) R.push({ t: 'retto', o: O, u: u, w: v, c: CR, l: 0.6 }); R.push({ t: 'angolo', o: O, u: u, w: v, c: CR, r: Math.min(1.6, 0.75 * S3.lun(u), 0.75 * S3.lun(v)), s: w.gradi ? k.ang.replace('≈ ', '') : 'θ' }); }
  R.push({ t: 'vettore', v: u, c: CU, s: 'u', piede: true }, { t: 'vettore', v: v, c: CV, s: 'v', piede: true });
 }
 if (q.tema === 'proj') {
  if (!zv && w.retta) R.push({ t: 'retta', p: O, v: v, c: CV, sp: 1.8, tr: 9 });
  if (!zv && q.t !== null && q.t !== undefined) { var T = per(v, C.toNum(q.t)); R.push({ t: 'segmento', a: T, b: u, c: '#ffffff', sp: 2.2, id: 'T', s: 'd = ' + L.num(S3.lun(S3.dif(u, T)), 3) }, { t: 'punto', p: T, c: '#ffffff', r: 5.5, s: 'tv', id: 'T' }); }
  R.push({ t: 'vettore', v: v, c: CV, s: 'v', piede: true }, { t: 'vettore', v: u, c: CU, s: 'u', piede: true });
  if (!zv && w.p) { var p = num(k.p); R.push({ t: 'vettore', v: per(p, met(w.p)), c: CP, s: 'p', sp: 6 }); if (w.residuo && !nullo(k.q)) { R.push({ t: 'segmento', a: p, b: som(p, per(num(k.q), met(w.residuo))), c: CP, tr: true, sp: 3, s: w.residuo === 1 ? 'u − p' : null }); if (w.residuo === 1) R.push({ t: 'retto', o: p, u: nullo(k.p) ? v : per(p, -1), w: num(k.q), c: CP, l: 0.5 }); } }
 }
 if (q.tema === 'cross') {
  var n = accorcia(k), x = per(num(k.x), 1 / n), z = nullo(k.x);
  if (w.para && !z) R.push({ t: 'poligono', v: w.tri ? [O, u, v] : [O, u, som(u, v), v], c: CX, alfa: 0.3 + (w.tri ? 0.14 : 0), id: 'para', s: w.tri ? B.misura('area', C.div(k.xx, 4)) : w.area ? B.misura('area', k.xx) : null }); if (w.tri && !z) R.push({ t: 'segmento', a: u, b: som(u, v), c: CX, sp: 1.6, tr: 8, sottile: true }, { t: 'segmento', a: v, b: som(u, v), c: CX, sp: 1.6, tr: 8, sottile: true });
  if (w.x && !z) { R.push({ t: 'vettore', v: per(x, met(w.x)), c: CX, s: 'u × v' + (n > 1 ? '  (accorciato ' + n + ' volte)' : ''), sp: 5.4, id: 'x' }, { t: 'giro', o: O, u: u, w: v, c: '#ffffff', r: Math.min(1.3, 0.6 * S3.lun(u), 0.6 * S3.lun(v)) }); if (w.retti) R.push({ t: 'retto', o: O, u: u, w: x, c: CX, l: 0.45 }, { t: 'retto', o: O, u: v, w: x, c: CX, l: 0.45 }); }
  R.push({ t: 'vettore', v: u, c: CU, s: 'u', piede: true }, { t: 'vettore', v: v, c: CV, s: 'v', piede: true });
 }
 return R;
}
/* mezzo lato dello spazio che contiene tutto quello che si disegna */
function grandezza(q) {
 var P = [q.u, q.v], k = conti(q.u, q.v), m = 3; if (q.tema === 'somma') P.push(C.vadd(C.vscale(q.a, q.u), C.vscale(q.b, q.v))); if (q.tema === 'proj' && k.p) P.push(k.p); if (q.meta) P.push(q.meta);
 P.forEach(function (p) { num(p).forEach(function (x) { m = Math.max(m, Math.abs(x)); }); }); if (q.tema === 'cross') { var n = accorcia(k); num(k.x).forEach(function (x) { m = Math.max(m, Math.abs(x) / n * 0.95); }); }
 return S3.semilato(m);
}
var TUTTO = { coord: { cammino: 1, diff: 1, lung: 1 }, somma: {}, ang: { arco: 1, gradi: 1 }, proj: { retta: 1, p: 1, residuo: 1 }, cross: { para: 1, x: 1, retti: 1, area: 1 } };

/* ---------------------------------------------------------------- domande a caso */
var TIPI = [['segno', 'segno di ⟨u, v⟩'], ['scal', 'prodotto scalare'], ['ang', 'angolo'], ['proj', 'proiezione'], ['cross', 'prodotto vettoriale'], ['mano', 'verso di u × v'], ['area', 'area']];
function domanda(tipo) {
 if (tipo === 'mano') { var u, v, z; do { u = V([0, 1, 2].map(function () { return Math.floor(Math.random() * 7) - 3; })); v = V([0, 1, 2].map(function () { return Math.floor(Math.random() * 7) - 3; })); z = C.cross(u, v)[2]; } while (C.isZ(z) || C.isZ(u[0]) && C.isZ(u[1]));
  return { tipo: tipo, tema: 'cross', u: u, v: v, tool: 'vcross', testo: 'Guarda u e v nella figura: u × v punta verso l’alto o verso il basso (che segno ha la sua terza coordinata)?', opz: ['verso l’alto: terza coordinata positiva', 'verso il basso: terza coordinata negativa'], ok: C.sgn(z) > 0 ? 0 : 1, spiega: 'La terza coordinata è u₁v₂ − u₂v₁ = ' + B.par(u[0]) + '·' + B.par(v[1]) + ' − ' + B.par(u[1]) + '·' + B.par(v[0]) + ' = ' + fraz(z) + '. Visto dall’alto, si va da u a v per la via più corta ' + (C.sgn(z) > 0 ? 'in senso antiorario' : 'in senso orario') + ': regola della mano destra.' }; }
 var e = K.genVettori(tipo), k = conti(e.u, e.v), d = { tipo: tipo, u: e.u, v: e.v, tool: e.tool, testo: e.testo };
 d.tema = { segno: 'ang', scal: 'ang', ang: 'ang', proj: 'proj', cross: 'cross', area: 'cross' }[tipo];
 if (e.opz) { d.opz = e.opz; d.ok = e.ok; }
 if (tipo === 'ang') { var gi = parseInt(e.opz[e.ok], 10), G = [gi, 180 - gi], T = [0, 30, 45, 60, 90, 120, 135, 150, 180].filter(function (x) { return x !== gi && x !== 180 - gi; }); while (G.length < 5) G.push(T.splice(Math.floor(Math.random() * T.length), 1)[0]); G = G.filter(function (x, i) { return G.indexOf(x) === i; }).sort(function (a, b) { return a - b; }); d.opz = G.map(function (x) { return x + '°'; }); d.ok = G.indexOf(gi); } // con il supplementare, che è l'errore tipico
 if (tipo === 'scal') { d.forma = 'numero'; d.att = e.att; d.etichetta = '⟨u, v⟩'; } if (tipo === 'proj') { d.forma = 'vettore'; d.att = e.att; d.etichetta = 'p'; } if (tipo === 'cross') { d.forma = 'vettore'; d.att = e.att; d.etichetta = 'u × v'; } if (tipo === 'area') { d.forma = 'radicale'; d.att = { sq: e.att }; d.etichetta = 'area'; }
 if (tipo !== 'segno') d.testo = 'u = ' + fv(e.u) + ', v = ' + fv(e.v) + '. ' + (tipo === 'area' ? 'Quanto vale l’area del parallelogramma di lati u e v? Puoi usare le radici: √46, 2√3…' : e.testo);
 d.spiega = tipo === 'segno' || tipo === 'scal' ? '⟨u, v⟩ = ' + B.esteso(e.u, e.v) + ' = ' + fraz(k.d) + ': angolo ' + (nullo(e.u) || nullo(e.v) ? 'non definito' : k.tipo) + '.' : tipo === 'ang' ? 'cos θ = ⟨u, v⟩/(‖u‖‖v‖) = ' + fq(k.d) + '/(' + B.radice(k.uu) + '·' + B.radice(k.vv) + ') = ' + k.cos + '.' : tipo === 'proj' ? 'λ = ⟨u, v⟩/⟨v, v⟩ = ' + fq(k.d) + '/' + fq(k.vv) + ', poi p = λv. Il residuo u − p = ' + fvh(k.q) + ' è ortogonale a v.' : 'u × v = (u₂v₃ − u₃v₂, u₃v₁ − u₁v₃, u₁v₂ − u₂v₁) = ' + fvh(k.x) + (tipo === 'area' ? ', di norma ' + rad(k.xx) + '.' : '. Controllo: il prodotto scalare con u e con v fa 0.');
 return d;
}

/* ---------------------------------------------------------------- sfide: da = partenza, vai = soluzione, prova(s) → [riuscita, che cosa manca] */
function ortog(s) { return C.isZ(C.dot(s.u, s.v)); }
var SFIDE = [
 { nome: 'Ortogonali, ma non sugli assi', tema: 'ang', muovi: ['v'], tool: 'vscal', da: { u: ['2', '1', '2'], v: ['2', '0', '0'] }, vai: { v: ['1', '2', '-2'] }, testo: 'Sposta v finché è <b>ortogonale</b> a u = (2, 1, 2), con tutte e tre le coordinate di v diverse da 0.', aiuto: 'Serve ⟨u, v⟩ = 2v₁ + v₂ + 2v₃ = 0: scegli due coordinate e ricava la terza.', spiega: 'Per esempio v = (1, 2, −2): 2 + 2 − 4 = 0. I vettori ortogonali a u sono infiniti: formano un piano.',
  prova: function (s) { if (s.v.some(C.isZ)) return [false, 'Almeno una coordinata di v è 0.']; return [ortog(s), '⟨u, v⟩ = ' + fq(C.dot(s.u, s.v)) + ', deve fare 0.']; } },
 { nome: 'Angolo di 60°', tema: 'ang', muovi: ['v'], tool: 'vang', da: { u: ['1', '1', '0'], v: ['2', '-1', '0'] }, vai: { v: ['1', '0', '1'] }, testo: 'Sposta v in modo che formi con u = (1, 1, 0) un angolo di <b>60°</b>.', aiuto: 'cos 60° = 1/2. Prova con vettori che hanno la stessa norma di u, √2, e prodotto scalare 1.', spiega: 'Per esempio v = (1, 0, 1): ⟨u, v⟩ = 1 e ‖u‖‖v‖ = √2·√2 = 2, quindi cos θ = 1/2.',
  prova: function (s) { if (nullo(s.v)) return [false, 'Il vettore nullo non forma angoli.']; var k = conti(s.u, s.v); return [k.not === 60, 'L’angolo ora è ' + k.ang + '.']; } },
 { nome: 'Raggiungi w', tema: 'somma', muovi: [], tool: 'vettori', da: { u: ['1', '2', '0'], v: ['1', '-1', '1'], a: '1', b: '1' }, meta: ['-1', '4', '-2'], vai: { a: '1', b: '-2' }, testo: 'Con i cursori scegli a e b in modo che <b>a·u + b·v = w = (−1, 4, −2)</b>.', aiuto: 'La terza coordinata di a·u + b·v è solo b: da lì trovi b subito.', spiega: 'Dalla terza coordinata b = −2, dalla prima a + b = −1, quindi a = 1. Controllo con la seconda: 2·1 − (−2) = 4.',
  prova: function (s) { var c = C.vadd(C.vscale(s.a, s.u), C.vscale(s.b, s.v)); return [C.veq(c, V(['-1', '4', '-2'])), 'Ora a·u + b·v = ' + fv(c) + '.']; } },
 { nome: 'Proiezione decisa da te', tema: 'proj', muovi: ['u'], tool: 'vproj', da: { u: ['1', '2', '0'], v: ['1', '0', '1'] }, vai: { u: ['3', '2', '1'] }, testo: 'Sposta u in modo che la sua proiezione su v = (1, 0, 1) sia <b>(2, 0, 2)</b>, ma u non stia sulla retta di v.', aiuto: '(2, 0, 2) = 2v, quindi λ = ⟨u, v⟩/2 = 2: ti basta u₁ + u₃ = 4.', spiega: 'Per esempio u = (3, 2, 1). Tutti i vettori con u₁ + u₃ = 4 hanno la stessa proiezione: le loro punte stanno sul piano ortogonale a v che passa per (2, 0, 2).',
  prova: function (s) { if (C.proporzionali(s.u, s.v)) return [false, 'u sta sulla retta di v: così è troppo facile.']; var p = C.proj(s.u, s.v); return [C.veq(p, V([2, 0, 2])), 'Ora la proiezione è ' + fv(p) + '.']; } },
 { nome: 'Area 6 senza angolo retto', tema: 'cross', muovi: ['v'], tool: 'vcross', da: { u: ['3', '0', '0'], v: ['1', '1', '0'] }, vai: { v: ['1', '2', '0'] }, testo: 'Sposta v in modo che il parallelogramma di lati u = (3, 0, 0) e v abbia area <b>6</b>, senza che v sia ortogonale a u.', aiuto: 'Base 3, quindi l’altezza deve essere 2: conta la distanza della punta di v dalla retta di u.', spiega: 'Per esempio v = (1, 2, 0): l’altezza è 2. Spostare v parallelamente a u non cambia l’area.',
  prova: function (s) { var k = conti(s.u, s.v); if (C.eq(k.xx, 36) && ortog(s)) return [false, 'L’area è giusta, ma v è ortogonale a u.']; return [C.eq(k.xx, 36), 'Ora l’area è ' + rad(k.xx) + '.']; } },
 { nome: 'Il verso conta', tema: 'cross', muovi: ['u', 'v'], tool: 'vcross', da: { u: ['2', '0', '0'], v: ['0', '3', '0'] }, vai: { u: ['0', '3', '0'], v: ['2', '0', '0'] }, testo: 'Sposta u e v in modo che <b>u × v = (0, 0, −6)</b>.', aiuto: 'Adesso fa (0, 0, 6). Che cosa succede se scambi i due vettori?', spiega: 'Scambiando u e v il prodotto vettoriale cambia segno: v × u = −(u × v).',
  prova: function (s) { var x = C.cross(s.u, s.v); return [C.veq(x, V([0, 0, -6])), 'Ora u × v = ' + fv(x) + '.']; } }
];
function daTesti(o) { var r = {}, k; for (k in o) r[k] = Array.isArray(o[k]) ? V(o[k]) : C.Q(o[k]); return r; }

/* ================================================================ interfaccia */
var TEMI = [['coord', 'Coordinate e distanze'], ['somma', 'Somma e combinazioni'], ['ang', 'Angolo'], ['proj', 'Proiezione'], ['cross', 'Prodotto vettoriale']];
var DICE = {
 coord: 'Da O a u si va di x lungo il primo asse, di y parallelamente al secondo e di z in verticale. La distanza tra due punti è la norma della differenza.',
 somma: 'Il vettore a·u + b·v si ottiene mettendo b·v in coda ad a·u. Cambiando a e b si resta sempre nel piano che contiene u e v.',
 ang: 'Il segno del prodotto scalare dice già il tipo di angolo: positivo acuto, zero retto, negativo ottuso. Non può mai superare ‖u‖‖v‖ in valore assoluto (Cauchy–Schwarz).',
 proj: 'p è il punto della retta di v più vicino alla punta di u. Prova a muovere il punto bianco tv: la distanza è minima proprio in p, dove il segmento è ortogonale alla retta.',
 cross: 'u × v è ortogonale a tutti e due, lungo quanto l’area del parallelogramma. Il verso è quello della mano destra: le dita girano da u a v, il pollice indica u × v.'
};
function mount(el, esito, dati) {
 B.stile();
 var st = { u: V([1, 3, 0]), v: V([2, 1, 2]), a: C.ONE, b: C.ONE, t: null, tema: 'ang', modo: 'esplora', es: 'mio', calc: 'ang', k: 0, f: 1, d: null, sf: null }, passi = null, ric = [], quiz, sfide, gr;
 var b = B.banco(el, { intro: 'Trascina le punte di <b>u</b> e <b>v</b> (il pomello ↕ cambia l’altezza) e guarda come cambiano angoli, proiezioni e aree. Tutti i numeri sono esatti.', modi: ['esplora', 'Guidato', 'prevedi', 'sfida'], modo: 'esplora', onModo: modo });
 function vedi() {
  if (st.modo === 'Guidato') { var w = {}; ric.slice(0, st.k).forEach(function (p, i) { for (var c in p.vedi || {}) w[c] = i === st.k - 1 ? st.f : 1; }); return w; }
  if (st.modo === 'prevedi') return st.d && st.d.chiusa ? (st.d.tipo === 'area' ? TUTTO.cross : TUTTO[st.tema]) : st.tema === 'proj' ? { retta: 1 } : {};
  return TUTTO[st.tema];
 }
 function q() { return { tema: st.tema, u: st.u, v: st.v, a: st.a, b: st.b, t: st.t, vedi: vedi(), meta: st.sf && st.sf.meta ? V(st.sf.meta) : null }; }
 function libero(n) { return st.modo === 'esplora' || st.modo === 'Guidato' && st.es === 'mio' || st.modo === 'sfida' && st.sf && st.sf.muovi.indexOf(n) >= 0; }
 var S = S3.vista({ nome: 'Vettori u e v nello spazio', file: 'vettori', E: 5, oggetti: function () { return figura(q()); }, riserva: 104,
  maniglie: function () {
   var M = []; [['u', st.u], ['v', st.v]].forEach(function (x) { if (libero(x[0])) M.push({ id: x[0], nome: x[0], p: num(x[1]), lim: S.E + 1, metti: function (p) { imposta(x[0], p.map(function (c) { return C.q(Math.round(c)); })); } }); });
   if (st.t !== null && st.tema === 'proj' && st.modo === 'esplora' && !nullo(st.v)) M.push({ id: 't', nome: 'punto tv sulla retta', su: { p: [0, 0, 0], v: num(st.v) }, t: C.toNum(st.t), passo: 0.1, da: -3, a: 3, valore: function () { return st.t === null ? '' : 't = ' + fq(st.t); }, metti: function (t) { st.t = C.q(Math.round(t * 10), 10); aggiorna(); } }); return M;
  },
  fine: function () { spazio(); }, descrivi: descrivi, sopra: sopra });
 S.attiva = 'u'; b.sx.appendChild(S.el); var postoLett = L.h('div', { class: 'alg-lett' }); b.sx.appendChild(postoLett); var lett = null, lettTema = '';
 function imposta(n, x) { st[n] = x; if (n === 'v' && st.t !== null) st.t = st.t; if (st.modo === 'Guidato') rifaiPassi(); aggiorna(); }
 function spazio(subito) { S.spazio(grandezza(q()), null, subito); }
 /* gira la figura dove si legge meglio: solo quando cambiano esercizio, domanda o argomento */
 function inquadra(subito) { S.sotto = st.tema === 'ang' && st.modo !== 'prevedi' ? 44 : 0; var k = conti(st.u, st.v), D = [st.u, st.v]; if (st.tema === 'proj' && k.q) D.push(k.p, k.q); if (st.tema === 'coord') D.push(k.diff); if (st.tema === 'cross') D.push(C.vscale(C.q(1, accorcia(k)), k.x)); D = D.map(num); var P = [num(st.u), num(st.v)]; if (st.tema === 'cross') P.push(D[2]); if (st.tema === 'proj' && k.p) P.push(num(k.p)); if (st.tema === 'somma') P.push(num(C.vadd(C.vscale(st.a, st.u), C.vscale(st.b, st.v)))); if (st.sf && st.sf.meta) P.push(num(V(st.sf.meta))); S.inquadra(D, [num(k.x)], P, subito); }
 /* misuratore di Cauchy–Schwarz: ⟨u, v⟩ tra −‖u‖‖v‖ e +‖u‖‖v‖ */
 function sopra(s) {
  if (st.tema !== 'ang' || nullo(st.u) || nullo(st.v) || !vedi().gradi) return; var k = conti(st.u, st.v), w = s.stretta ? 220 : 330, x0 = s.W / 2 - w / 2, y = s.y1 - 26, m = Math.sqrt(C.toNum(k.uu) * C.toNum(k.vv)), c = C.toNum(k.d) / m, x = s.x, gr1;
  x.save(); x.fillStyle = 'rgba(9,14,32,.8)'; s.tondo(x0 - 16, y - 26, w + 32, 44, 10); x.fill(); gr1 = x.createLinearGradient(x0, 0, x0 + w, 0); gr1.addColorStop(0, CU); gr1.addColorStop(0.5, '#3a477c'); gr1.addColorStop(1, CP); x.fillStyle = gr1; s.tondo(x0, y - 3, w, 6, 3); x.fill(); s.riga(x0 + w / 2, y - 7, x0 + w / 2, y + 7, '#dfe6ff', 1.5);
  var X = x0 + w * (c + 1) / 2; x.fillStyle = CR; x.beginPath(); x.moveTo(X, y - 5); x.lineTo(X - 6, y - 15); x.lineTo(X + 6, y - 15); x.closePath(); x.fill(); x.restore();
  s.scrivi('−‖u‖‖v‖', x0, y + 14, { d: 12, c: '#b8c1e3' }); s.scrivi('0', x0 + w / 2, y + 14 + 2, { d: 12, c: '#b8c1e3', a: 'center' }); s.scrivi('+‖u‖‖v‖', x0 + w, y + 14, { d: 12, c: '#b8c1e3', a: 'right' });
 }
 function descrivi() {
  var k = conti(st.u, st.v), t = 'u = ' + fv(st.u) + ', v = ' + fv(st.v), w = vedi(); if (st.modo === 'prevedi' && st.d && !st.d.chiusa) return t;
  if (st.tema === 'somma') t += '; a·u + b·v = ' + fv(C.vadd(C.vscale(st.a, st.u), C.vscale(st.b, st.v))); if (st.tema === 'ang' && w.gradi && k.ang) t += '; angolo ' + k.ang; if (st.tema === 'proj' && w.p && k.p) t += '; proiezione p = ' + fv(k.p); if (st.tema === 'cross' && w.x) t += '; u × v = ' + fv(k.x); if (st.tema === 'coord' && w.lung) t += '; distanza ' + rad(k.dist2); return t + '.';
 }

 /* ----- valori sotto la figura ----- */
 var LET = { coord: [['nu', '‖u‖'], ['nv', '‖v‖'], ['diff', 'u − v'], ['dist', '‖u − v‖ (distanza)']], somma: [['ris', 'a·u + b·v'], ['nris', 'norma']], ang: [['d', '⟨u, v⟩'], ['nu', '‖u‖'], ['nv', '‖v‖'], ['cos', 'cos θ'], ['ang', 'θ']], proj: [['lam', 'λ = ⟨u, v⟩/⟨v, v⟩'], ['p', 'p = λv'], ['q', 'u − p'], ['nq', '‖u − p‖ (distanza)']], cross: [['x', 'u × v'], ['area', 'area parallelogramma'], ['tri', 'area triangolo']] };
 function letture() {
  if (lettTema !== st.tema) { lettTema = st.tema; postoLett.innerHTML = ''; lett = L.letture(LET[st.tema].map(function (r) { return { id: r[0], nome: r[1] }; })); postoLett.appendChild(lett.el); }
  var k = conti(st.u, st.v), c = C.vadd(C.vscale(st.a, st.u), C.vscale(st.b, st.v)), T = { nu: rad(k.uu), nv: rad(k.vv), diff: fv(k.diff), dist: rad(k.dist2), ris: fv(c), nris: rad(C.norm2(c)), d: fq(k.d), cos: k.cos || '–', ang: k.ang || '–', lam: k.lam ? fq(k.lam) : '–', p: k.p ? fv(k.p) : '–', q: k.q ? fv(k.q) : '–', nq: k.q ? rad(C.norm2(k.q)) : '–', x: fv(k.x), area: rad(k.xx), tri: rad(C.div(k.xx, 4)) };
  var W0 = vedi(), cop = st.modo === 'prevedi' && !(st.d && st.d.chiusa) || st.modo === 'Guidato' && st.k < ric.length; LET[st.tema].forEach(function (r) { lett.metti(r[0], cop ? null : T[r[0]]); });
 }

 /* ----- pannelli a destra ----- */
 var cu = campo('u', CU), cv = campo('v', CV), sa = L.cursore({ nome: 'a', min: -3, max: 3, passo: 0.5, val: 1, testo: function (x) { return fq(C.q(Math.round(x * 2), 2)); }, onch: function (x) { st.a = C.q(Math.round(x * 2), 2); aggiorna(); spazio(); } }), sb = L.cursore({ nome: 'b', min: -3, max: 3, passo: 0.5, val: 1, testo: function (x) { return fq(C.q(Math.round(x * 2), 2)); }, onch: function (x) { st.b = C.q(Math.round(x * 2), 2); aggiorna(); spazio(); } });
 function campo(n, c) { return B.vettore({ nome: n, colore: c, val: st[n], onch: function (x) { imposta(n, x); spazio(); } }); }
 var info = L.h('div'), temi = L.scelta({ nome: 'Che cosa vuoi guardare', opzioni: TEMI, val: st.tema, onch: function (t) { st.tema = t; st.t = t === 'proj' ? C.q(3, 2) : null; pannello(); aggiorna(); spazio(); inquadra(); } });
 var posto = L.h('div', { style: 'display:contents' }); b.sotto.appendChild(posto);
 function tuoi(extra) { return L.gruppo('I tuoi vettori', [cu.el, cv.el].concat(extra || [])); }
 function vistaVera() { return L.pulsante('Guarda il piano di u e v di fronte', function () { var x = C.cross(st.u, st.v); if (nullo(x)) return; S.guarda(num(x), { zoom: 1.25 }); }, { titolo: 'Senza prospettiva, da una direzione ortogonale a u e v: angoli e lunghezze si vedono in vera grandezza' }); }
 function pannello() {
  posto.innerHTML = ''; gr = null;
  if (st.modo === 'esplora') {
   var E = st.tema === 'somma' ? [sa.el, sb.el, L.h('div', { class: 'lb-riga' }, [['u + v', 1, 1], ['u − v', 1, -1], ['2u', 2, 0], ['−v', 0, -1]].map(function (x) { return L.pulsante(x[0], function () { st.a = C.Q(x[1]); st.b = C.Q(x[2]); sa.metti(x[1]); sb.metti(x[2]); aggiorna(); spazio(); }); }))] : null;
   posto.appendChild(L.gruppo('', [temi.el])); posto.appendChild(tuoi(E));
   if (st.tema === 'proj') { gr = L.grafico({ titolo: 'Distanza al quadrato da tv alla punta di u', alto: 130, tabella: false, x: { nome: 't', min: -1, max: 2 }, y: { nome: 'd²' }, serie: [] }); posto.appendChild(gr.el); }
   posto.appendChild(L.gruppo('Perché', [L.h('p', { class: 'lb-nt', style: 'margin-top:0', text: DICE[st.tema] }), info, st.tema !== 'coord' && st.tema !== 'somma' ? L.h('div', { class: 'lb-riga' }, [vistaVera()]) : null]));
  }
  if (st.modo === 'Guidato') {
   var gruppi = []; ESERCIZI.forEach(function (e) { var G = gruppi.filter(function (x) { return x.gruppo === e.gr; })[0]; if (!G) gruppi.push(G = { gruppo: e.gr, opzioni: [] }); G.opzioni.push([e.id, e.nome]); });
   var mE = L.menu({ nome: 'Esercizio', opzioni: [['mio', 'i miei vettori']].concat(gruppi), val: st.es, onch: function (id) { apri(id); } }), e = esercizio(st.es);
   posto.appendChild(L.gruppo('', [mE.el, e ? L.h('p', { style: 'margin:6px 0 0;line-height:1.45', text: e.testo }) : null, e ? null : L.menu({ nome: 'Calcola', opzioni: CALC, val: st.calc, onch: function (c) { st.calc = c; st.tema = TEMA_DI[c]; rifaiPassi(); aggiorna(); spazio(); } }).el, e ? null : cu.el, e ? null : cv.el]));
   posto.appendChild(L.gruppo('Come si fa', [L.h('div', { id: 'algv-passi' })])); rifaiPassi();
  }
  if (st.modo === 'prevedi') posto.appendChild(quiz.el);
  if (st.modo === 'sfida') { posto.appendChild(sfide.el); if (st.sf && st.sf.tema === 'somma') posto.appendChild(L.gruppo('Cursori', [sa.el, sb.el])); else posto.appendChild(L.gruppo('Coordinate', [cu.el, cv.el])); }
 }
 function rifaiPassi() {
  var box = posto.querySelector('#algv-passi'); if (!box) return; ric = ricetta(st.calc, st.u, st.v); st.k = 0; box.innerHTML = '';
  passi = B.passi({ elenco: ric, onPasso: function (k, avanti) { st.k = k; st.f = 1; aggiorna(); if (avanti && ric[k - 1].vedi) S.anima(0.8, function (f) { st.f = Math.max(0.001, f); }, null, 'passo'); }, chiusa: function () { return st.calc === 'proj' ? 'Se la retta non passa per l’origine si proietta P − P₀ sul direttore e poi si somma P₀: è il laboratorio Rette e piani.' : st.calc === 'ang' ? 'Tra rette l’angolo è quello acuto: si prende il valore assoluto del prodotto scalare.' : st.calc === 'dist' ? 'L’ordine non conta: ‖u − v‖ = ‖v − u‖.' : 'Attenzione al segno della seconda coordinata: è l’errore più comune.'; } }); box.appendChild(passi.el);
 }
 function apri(id) { var e = esercizio(id); st.es = e ? id : 'mio'; if (e) { st.u = V(e.u); st.v = V(e.v); st.calc = e.calc; st.tema = TEMA_DI[e.calc]; } st.k = 0; pannello(); aggiorna(); spazio(); inquadra(); }
 quiz = B.quiz({ tipi: TIPI, genera: domanda, mostra: function (d) { st.d = d; st.u = d.u; st.v = d.v; st.tema = d.tema; st.t = null; aggiorna(); spazio(); inquadra(); }, svela: function () { aggiorna(); }, onEsito: function (d, ok) { esito(d.tool, ok); } });
 sfide = L.sfide({ onEsito: function (i, ok) { esito(SFIDE[i].tool, ok); }, elenco: SFIDE.map(function (s) {
  return { nome: s.nome, testo: s.testo, aiuto: s.aiuto, spiega: s.spiega,
   prepara: function () { st.sf = s; var d = daTesti(s.da); st.u = d.u; st.v = d.v; st.a = d.a || C.ONE; st.b = d.b || C.ONE; sa.metti(C.toNum(st.a)); sb.metti(C.toNum(st.b)); st.tema = s.tema; st.t = null; S.attiva = s.muovi[0]; if (st.modo === 'sfida') pannello(); aggiorna(); spazio(); inquadra(); },
   verifica: function () { var r = s.prova(st); return { ok: r[0], testo: r[0] ? '' : r[1] }; },
   mostra: function () { var a = { u: num(st.u), v: num(st.v), a: C.toNum(st.a), b: C.toNum(st.b) }, z = daTesti(s.vai); S.anima(1.1, function (f) { ['u', 'v'].forEach(function (n) { if (z[n]) st[n] = f === 1 ? z[n] : num(z[n]).map(function (x, i) { return C.q(Math.round((a[n][i] + (x - a[n][i]) * f) * 100), 100); }); }); ['a', 'b'].forEach(function (n) { if (z[n]) st[n] = f === 1 ? z[n] : C.q(Math.round((a[n] + (C.toNum(z[n]) - a[n]) * f) * 100), 100); }); sa.metti(C.toNum(st.a)); sb.metti(C.toNum(st.b)); aggiorna(); }, function () { spazio(); }, 'mostra'); } };
 }) });

 function modo(m) {
  st.modo = m; st.f = 1; st.sf = null; S.finisci();
  if (m === 'esplora') { st.t = st.tema === 'proj' ? C.q(3, 2) : null; temi.metti(st.tema); }
  if (m === 'Guidato') { st.t = null; st.k = 0; }
  if (m === 'prevedi') { if (!quiz.ora() || quiz.ora().chiusa) quiz.nuova(); else { var d = quiz.ora(); st.d = d; st.u = d.u; st.v = d.v; st.tema = d.tema; st.t = null; } }
  if (m === 'sfida') { sfide.apri(sfide.ora()); return; }
  pannello(); aggiorna(); spazio();
 }
 function aggiorna() {
  cu.metti(st.u); cv.metti(st.v); cu.attivo(libero('u')); cv.attivo(libero('v')); letture(); S.ridisegna(); if (st.modo !== 'esplora') return;
  var k = conti(st.u, st.v), R = [];
  if (st.tema === 'coord') R = [['‖u‖ = √(x² + y² + z²)', '√(' + st.u.map(function (x) { return B.par(x) + '²'; }).join(' + ') + ') = ' + rad(k.uu)], ['disuguaglianza triangolare', '‖u + v‖ ≤ ‖u‖ + ‖v‖'], ['con i tuoi numeri', L.num(Math.sqrt(C.toNum(C.norm2(C.vadd(st.u, st.v)))), 3) + ' ≤ ' + L.num(Math.sqrt(C.toNum(k.uu)) + Math.sqrt(C.toNum(k.vv)), 3)]];
  if (st.tema === 'somma') R = [['a·u', fvh(C.vscale(st.a, st.u))], ['b·v', fvh(C.vscale(st.b, st.v))], ['a·u + b·v', fvh(C.vadd(C.vscale(st.a, st.u), C.vscale(st.b, st.v)))]];
  if (st.tema === 'ang') R = [['⟨u, v⟩', B.esteso(st.u, st.v) + ' = ' + fraz(k.d)], k.cos ? ['cos θ', B.sopra(fq(k.d), B.radice(k.uu) + ' · ' + B.radice(k.vv)) + ' = ' + k.cos] : null];
  if (st.tema === 'proj' && k.p) { R = [['minimo di d²', '‖u‖² − ' + B.sopra('⟨u, v⟩²', '‖v‖²') + ' = ' + fraz(C.norm2(k.q)) + ' ≥ 0'], ['quindi (Cauchy–Schwarz)', '⟨u, v⟩² ≤ ‖u‖²‖v‖²']];
   if (gr) { var a = C.toNum(k.vv), bb = -2 * C.toNum(k.d), c = C.toNum(k.uu), P = [], i, l = C.toNum(k.lam), x0 = Math.min(-0.5, l - 1.5), x1 = Math.max(x0 + 3, l + 1.5); for (i = 0; i <= 60; i++) { var t = x0 + (x1 - x0) * i / 60; P.push([t, a * t * t + bb * t + c]); } gr.metti({ x: { nome: 't', min: x0, max: x1 }, serie: [{ nome: 'd² = ‖u − tv‖²', punti: P, colore: CP }], segni: [{ x: l, nome: 'λ', colore: CP }], punti: st.t !== null ? [{ x: C.toNum(st.t), y: a * C.toNum(st.t) * C.toNum(st.t) + bb * C.toNum(st.t) + c, nome: 'tv', colore: '#ffffff' }] : [] }); } }
  if (st.tema === 'cross') R = [['‖u × v‖²', fraz(k.xx)], ['‖u‖²‖v‖² − ⟨u, v⟩²', fq(k.uu) + '·' + fq(k.vv) + ' − ' + B.par(k.d) + '² = ' + fraz(C.sub(C.mul(k.uu, k.vv), C.mul(k.d, k.d)))], ['‖u‖‖v‖ sin θ', rad(k.xx)]];
  info.innerHTML = B.dati(R);
 }
 var e0 = dati && esercizio(dati); if (e0) { b.modo('Guidato', true); st.modo = 'Guidato'; apri(e0.id); } else { pannello(); aggiorna(); spazio(true); inquadra(true); }
 return { st: st, S: S };
}

g.ALGLAB = g.ALGLAB || {};
g.ALGLAB.vettori = { mount: mount, _core: { conti: conti, ESERCIZI: ESERCIZI, CALC: CALC, ricetta: ricetta, figura: figura, grandezza: grandezza, accorcia: accorcia, domanda: domanda, TIPI: TIPI, SFIDE: SFIDE, daTesti: daTesti, TUTTO: TUTTO } };
if (g.AlgLab) g.AlgLab.compiti('AtlasAlgB3', 'vettori', 'b3', ESERCIZI.map(function (e) { return /^ex/.test(e.id) ? { id: e.id + '-3', apre: e.id } : e; })); // domanda 3 del compitino
if (typeof module !== 'undefined') module.exports = g.ALGLAB.vettori;
})(typeof window !== 'undefined' ? window : globalThis);
