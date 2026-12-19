/* Test dei laboratori del Blocco 4 di Algebra (materie/algebra/b4/atlante.js).
 * Gauss: ogni mossa consentita lascia invariato l'insieme delle soluzioni (controllato per sostituzione con soluzioni note),
 * le mosse vietate sono rifiutate, la mossa suggerita porta sempre alla forma ridotta del nucleo, i sistemi generati hanno
 * davvero l'esito dichiarato (verificato con un Gauss in virgola mobile scritto qui). Trasformazioni: immagini e nuclei
 * confrontati con il calcolo diretto in virgola mobile; la correzione accetta le forme equivalenti e rifiuta le sbagliate. */
var C = require('../materie/algebra/core/esatto.js');
global.AlgCore = C;
var A = require('../materie/algebra/b4/atlante.js')._core, V = C.V, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var N = 200;
function rangoF(M) {
 M = M.map(function (r) { return r.slice(); }); var m = M.length, n = M[0].length, r = 0;
 for (var c = 0; c < n && r < m; c++) {
  var p = r; for (var i = r + 1; i < m; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
  if (Math.abs(M[p][c]) < 1e-9) continue; var tmp = M[p]; M[p] = M[r]; M[r] = tmp;
  for (i = r + 1; i < m; i++) { var f = M[i][c] / M[r][c]; for (var j = c; j < n; j++) M[i][j] -= f * M[r][j]; } r++;
 }
 return r;
}
function tipoF(M, n) { var F = M.map(function (r) { return r.map(C.toNum); }), rA = rangoF(F.map(function (r) { return r.slice(0, n); })), rAb = rangoF(F); return rAb > rA ? 'nessuna' : rA === n ? 'unica' : 'infinite'; }
function soddisfa(M, n, x) { return M.every(function (r) { return C.eq(C.dot(r.slice(0, n), x), r[n]); }); }

/* --- lettura del sistema --- */
var p = A.parseSistema('1 2 -5 | 2\n2 −3 4 | 4\n4 1 -6 | 8');
t('parseSistema: 3 righe, 3 incognite, meno tipografico accettato', p.M && p.M.length === 3 && p.n === 3 && C.eq(p.M[1][1], -3));
t('parseSistema: frazioni e ";" come separatore di righe', (function () { var q = A.parseSistema('1/2 1 | 3/4; 0 2 | 1'); return q.M && C.eq(q.M[0][0], C.q(1, 2)) && C.eq(q.M[0][2], C.q(3, 4)); })());
t('parseSistema: errori con messaggio (manca |, righe di lunghezza diversa, testo)', !!A.parseSistema('1 2 3').err && !!A.parseSistema('1 2 | 3\n1 | 2').err && !!A.parseSistema('a b | c').err);
t('testoSistema → parseSistema è l\'identità', C.vstr(A.parseSistema(A.testoSistema(p.M)).M[2]) === C.vstr(p.M[2]));

/* --- mosse --- */
var M0 = p.M, x0 = V([2, 0, 0]), v0 = V([1, 2, 1]);
t('applica: Ri ← Ri + λRj modifica anche il termine noto', C.vstr(A.applica(M0, { op: 'somma', i: 1, j: 0, k: C.Q(-2) }).M[1]) === '(0, -7, 14, 0)');
t('applica: scala per 0 rifiutata con spiegazione', !!A.applica(M0, { op: 'scala', i: 0, k: C.ZERO }).err);
t('applica: Ri ← Ri + λRi e scambio di una riga con sé stessa rifiutati', !!A.applica(M0, { op: 'somma', i: 1, j: 1, k: C.ONE }).err && !!A.applica(M0, { op: 'scambia', i: 1, j: 1 }).err);
t('strMossa: "R₂ ← R₂ − 2R₁", "R₂ ← (−1/7)R₂", "R₁ ↔ R₃"', A.strMossa({ op: 'somma', i: 1, j: 0, k: C.Q(-2) }) === 'R₂ ← R₂ − 2R₁' && A.strMossa({ op: 'scala', i: 1, k: C.q(-1, 7) }) === 'R₂ ← (−1/7)R₂' && A.strMossa({ op: 'scambia', i: 0, j: 2 }) === 'R₁ ↔ R₃');
(function () { // mosse casuali: le soluzioni note restano soluzioni e l'insieme non cambia
 var bad = 0;
 for (var it = 0; it < N; it++) {
  var M = M0, mv;
  for (var s = 0; s < 6; s++) {
   var o = ['scambia', 'scala', 'somma'][s % 3], i = it % 3, j = (it + s + 1) % 3; if (i === j) j = (j + 1) % 3;
   var k = C.q(((it * 7 + s * 3) % 9) - 4 || 3, 1 + (s % 3));
   mv = o === 'scambia' ? { op: o, i: i, j: j } : o === 'scala' ? { op: o, i: i, k: k } : { op: o, i: i, j: j, k: k };
   M = A.applica(M, mv).M;
   if (!soddisfa(M, 3, x0) || !soddisfa(M, 3, C.vadd(x0, C.vscale(C.q(it - 7, 3), v0))) || !A.stessoInsieme(M0, M, 3)) bad++;
  }
 }
 t('200 sequenze di mosse casuali: p + t·v resta soluzione e l\'insieme non cambia', bad === 0, bad);
})();
t('stessoInsieme distingue sistemi diversi (cambio del termine noto)', !A.stessoInsieme(M0, M0.map(function (r, i) { return i === 2 ? r.slice(0, 3).concat([C.Q(9)]) : r; }), 3));

/* --- forma e mossa suggerita --- */
var f0 = A.forma(M0, 3);
t('forma: la matrice di partenza non è a scalini', !f0.scalini && !f0.ridotta);
var Ms = A.parseSistema('2 1 | 3\n0 4 | 5').M, fs = A.forma(Ms, 2);
t('forma: righe (2 1 | 3), (0 4 | 5) a scalini ma non ridotta (appunti p. 40)', fs.scalini && !fs.ridotta);
var Mr = A.parseSistema('1 0 -1 | 2\n0 1 -2 | 0\n0 0 0 | 0').M, fr = A.forma(Mr, 3);
t('forma: la ridotta dell\'esempio 5.2 è ridotta, pivot su x₁, x₂', fr.ridotta && fr.piv.join() === '0,1,-1');
t('forma: riga (0 0 0 | 5) contata come contraddizione', A.forma(A.parseSistema('1 1 1 | 2\n0 0 0 | 1').M, 3).contraddizioni === 1);
(function () { // con le sole mosse suggerite si arriva alla ridotta del nucleo, e le soluzioni non cambiano
 var bad = [];
 A.ESEMPI.forEach(function (es) {
  var q = A.parseSistema(es[2]), M = q.M, k = 0, s;
  while ((s = A.suggerita(M, q.n)) && k < 60) { M = A.applica(M, s).M; k++; }
  var R = C.rref(q.M, q.n).R;
  if (k >= 60 || M.map(C.vstr).join() !== R.map(C.vstr).join() || !A.stessoInsieme(q.M, M, q.n)) bad.push(es[0]);
  var f = A.forma(M, q.n); if (!f.scalini || (q.n && !f.ridotta)) bad.push(es[0] + ' forma');
 });
 t('esempi: le mosse suggerite arrivano alla forma ridotta (13 sistemi)', bad.length === 0, bad.join(','));
})();
(function () { // gli esempi danno gli esiti degli appunti / delle schede
 function sol(id) { var q = A.parseSistema(A.ESEMPI.filter(function (e) { return e[0] === id; })[0][2]); return A.soluzioni(q.M, q.n); }
 t('esempi: C1 (1, 2, 3); imp nessuna; 6h (6, −4); 5c (−1, −1); 5c3 nessuna; D71 solo 0', C.vstr(sol('C1').x0) === '(1, 2, 3)' && sol('imp').tipo === 'nessuna' && C.vstr(sol('6h').x0) === '(6, -4)' && C.vstr(sol('5c').x0) === '(-1, -1)' && sol('5c3').tipo === 'nessuna' && sol('D71').tipo === 'unica');
 t('esempi: U ha 2 parametri e contiene u₁, u₂ del prof', sol('U').base.length === 2 && C.stessoSpan(sol('U').base, [V([-3, 6, 5, 1, 0]), V([2, -3, -3, 0, 1])]));
 t('descriviSol: "W = (2, 0, 0) + t(1, 2, 1), t ∈ R" per l\'esempio 5.2', A.descriviSol(sol('C3'), 3) === 'W = (2, 0, 0) + t(1, 2, 1),  t ∈ R');
})();

/* --- generatori --- */
(function () {
 var bad = [], visti = {};
 ['nessuna', 'unica', 'infinite'].forEach(function (es) {
  for (var i = 0; i < N; i++) {
   var s = A.genSistema(es); if (!s) { bad.push(es + ' null'); continue; }
   if (A.soluzioni(s.M, s.n).tipo !== es || tipoF(s.M, s.n) !== es) bad.push(es);
   if (A.forma(s.M, s.n).scalini) bad.push(es + ' già a scalini');
   if (s.M.some(function (r) { return r.slice(0, s.n).every(C.isZ); })) bad.push(es + ' riga banale');
   visti[es + s.n] = 1;
  }
 });
 t('genSistema: 600 sistemi con l\'esito dichiarato (esatto e in virgola mobile), mai già a scalini', bad.length === 0, bad.slice(0, 5).join(','));
 t('genSistema: escono sia 2 sia 3 incognite per ogni esito', Object.keys(visti).length === 6, Object.keys(visti).join(','));
})();
(function () {
 var bad = [];
 for (var i = 0; i < N; i++) {
  var e = A.genGauss('esito'); if (['nessuna', 'unica', 'infinite'][e.ok] !== tipoF(e.M, e.n)) bad.push('esito');
  e = A.genGauss('unica'); if (!soddisfa(e.M, e.n, e.att) || !A.verificaUguale(C.vstr(e.att), e.att).ok) bad.push('unica');
  e = A.genGauss('liberi'); var lib = e.n - rangoF(e.M.map(function (r) { return r.slice(0, e.n).map(C.toNum); })); if (C.toNum(e.att) !== lib || lib < 1) bad.push('liberi');
  e = A.genGauss('particolare'); var s = A.soluzioni(e.M, e.n), altra = C.vadd(s.x0, C.vscale(C.Q(3), s.base[0]));
  if (!A.verificaSoluzione(C.vstr(altra), e.M, e.n).ok || A.verificaSoluzione(C.vstr(C.vadd(s.x0, V(e.n === 2 ? [1, 1] : [1, 1, 1]))), e.M, e.n).ok && !soddisfa(e.M, e.n, C.vadd(s.x0, V(e.n === 2 ? [1, 1] : [1, 1, 1])))) bad.push('particolare');
  e = A.genGauss('omogeneo'); var gen = e.base[0];
  if (!e.M.every(function (r) { return C.isZ(r[3]); }) || !soddisfa(e.M, 3, gen) || C.isNull(gen) || !A.verificaGeneratore(C.vstr(C.vscale(C.Q(-2), gen)), e.base).ok || A.verificaGeneratore('(0, 0, 0)', e.base).ok) bad.push('omogeneo');
  ['esito', 'unica', 'liberi', 'particolare', 'omogeneo'].forEach(function (tp) { var x = A.genGauss(tp); if (!x.tool || !x.testo) bad.push(tp + ' senza tool'); });
 }
 t('genGauss: 5 tipi × 200 domande corrette e verificate', bad.length === 0, bad.slice(0, 5).join(','));
})();
t('verificaSoluzione: accetta ogni punto di W, rifiuta un punto fuori, messaggio se mancano coordinate', A.verificaSoluzione('(3, 2, 1)', M0, 3).ok && A.verificaSoluzione('2 0 0', M0, 3).ok && !A.verificaSoluzione('(1, 1, 1)', M0, 3).ok && !!A.verificaSoluzione('(1, 1)', M0, 3).msg);

/* --- trasformazioni --- */
var s2 = Math.SQRT2 / 2;
t('parseVoce: "√2/2" in virgola mobile (non esatta), "−√2/2" negativa, "3/4" esatta, "√4" = 2 esatta', Math.abs(A.parseVoce('√2/2').f - s2) < 1e-15 && A.parseVoce('√2/2').q === null && Math.abs(A.parseVoce('−√2/2').f + s2) < 1e-15 && C.eq(A.parseVoce('3/4').q, C.q(3, 4)) && C.eq(A.parseVoce('√4').q, 2));
t('leggiMatrice: voce non valida → messaggio', !!A.leggiMatrice([['1', 'x'], ['0', '1']]).err);
(function () { // preset 2D della settimana 5: immagini e nuclei come nella scheda
 function P(id) { return A.leggiMatrice(A.PRESET2.filter(function (x) { return x[0] === id; })[0][2]); }
 var a7 = P('s5a7'), a8 = P('s5a8'), r = A.mvF(a7.F, [1, 0]);
 t('a₇: (1, 0) ↦ (√2/2, √2/2), nucleo {0}, punti fissi solo 0, biettiva', Math.abs(r[0] - s2) < 1e-12 && Math.abs(r[1] - s2) < 1e-12 && A.analizza(a7).nucleo.length === 0 && A.analizza(a7).fissi.length === 0 && A.analizza(a7).biettiva);
 var k8 = A.analizza(a8).nucleo;
 t('a₈: nucleo ≈ retta x + y = 0 (virgola mobile), non biettiva', k8.length === 1 && Math.abs(k8[0][0] + k8[0][1]) < 1e-12 && !A.analizza(a8).biettiva && A.analizza(a8).esatta === false);
 var a3 = A.analizza(P('s5a3'));
 t('a₃: nucleo = asse y, punti fissi = asse x (esatti)', a3.esatta && C.stessoSpan(a3.nucleo, [V([0, 1])]) && C.stessoSpan(a3.fissi, [V([1, 0])]));
 var b = A.analizza(P('s5b'));
 t('b dell\'es. 3: punti fissi = retta (−3, 1)', C.stessoSpan(b.fissi, [V([-3, 1])]) && b.biettiva);
 t('a₁: nucleo tutto R², punti fissi solo 0', A.analizza(P('s5a1')).nucleo.length === 2 && A.analizza(P('s5a1')).fissi.length === 0);
 t('descriviSottospazio: "la retta generata da (1, 0)", "solo l\'origine", "tutto R²"', A.descriviSottospazio(a3.fissi, 2, true) === 'la retta generata da (1, 0)' && A.descriviSottospazio([], 2, true) === 'solo l\'origine' && A.descriviSottospazio(A.analizza(P('s5a1')).nucleo, 2, true) === 'tutto R²');
})();
(function () { // preset 3D della settimana 6
 function P(id) { return A.analizza(A.leggiMatrice(A.PRESET3.filter(function (x) { return x[0] === id; })[0][2])); }
 var att = { s6a1: [0, 0, true], s6a2: [0, 2, true], s6a3: [0, 2, true], s6a4: [0, 1, true], s6a5: [0, 1, true], s6a6: [2, 0, false], s6a7: [0, 2, true] }, bad = [];
 Object.keys(att).forEach(function (k) { var x = P(k); if (x.nucleo.length !== att[k][0] || x.fissi.length !== att[k][1] || x.biettiva !== att[k][2]) bad.push(k); });
 t('sett. 6: dimensione di nucleo e punti fissi e biettività dei 7 preset (come nei dati del blocco)', bad.length === 0, bad.join(','));
 var rx = A.leggiMatrice(A.PRESET3.filter(function (x) { return x[0] === 'rotx'; })[0][2]);
 t('rotazione di 90° intorno a x: (0, 1, 0) ↦ (0, 0, 1), (0, 0, 1) ↦ (0, −1, 0) (appunti p. 50)', A.mvF(rx.F, [0, 1, 0]).join() === '0,0,1' && A.mvF(rx.F, [0, 0, 1]).join() === '0,-1,0');
 var pm = A.leggiMatrice(A.PRESET3.filter(function (x) { return x[0] === 'perm'; })[0][2]);
 t('permutazione ciclica: (v₁, v₂, v₃) ↦ (v₂, v₃, v₁)', A.mvF(pm.F, [1, 2, 3]).join() === '2,3,1');
})();
t('interp: t = 0 identità, t = 1 la matrice', JSON.stringify(A.interp([[2, 3], [4, 5]], 0)) === '[[1,0],[0,1]]' && JSON.stringify(A.interp([[2, 3], [4, 5]], 1)) === '[[2,3],[4,5]]');
(function () {
 var bad = [];
 for (var i = 0; i < N; i++) {
  var e = A.genTrasf('punto'), F = e.T.map(function (r) { return r.map(Number); }), v = e.v.map(C.toNum), w = A.mvF(F, v);
  if (Math.abs(C.toNum(e.att[0]) - w[0]) > 1e-12 || Math.abs(C.toNum(e.att[1]) - w[1]) > 1e-12 || !A.verificaUguale(C.vstr(e.att), e.att).ok) bad.push('punto');
  e = A.genTrasf('nome'); F = e.T.map(function (r) { return r.map(Number); });
  var nome = e.opz[e.ok], giusto = A.NOMI.filter(function (x) { return x[0] === nome; })[0][1];
  if (JSON.stringify(giusto) !== JSON.stringify(F) || e.opz.length !== 4 || e.opz.filter(function (o) { return o === nome; }).length !== 1) bad.push('nome');
  e = A.genTrasf('nucleo'); F = e.T.map(function (r) { return r.map(Number); });
  if (2 - rangoF(F) !== e.ok) bad.push('nucleo');
  e = A.genTrasf('fissi'); F = e.T.map(function (r) { return r.map(Number); });
  var g0 = e.base[0].map(C.toNum), w2 = A.mvF(F, g0);
  if (Math.abs(w2[0] - g0[0]) > 1e-12 || Math.abs(w2[1] - g0[1]) > 1e-12 || (g0[0] === 0 && g0[1] === 0) || 2 - rangoF([[F[0][0] - 1, F[0][1]], [F[1][0], F[1][1] - 1]]) !== 1) bad.push('fissi');
 }
 t('genTrasf: 4 tipi × 200 domande verificate in virgola mobile', bad.length === 0, bad.slice(0, 5).join(','));
})();
(function () { // ogni matrice con nome fa davvero quello che dice (controllo su punti campione)
 var test = {
  'riflessione rispetto all\'asse x': function (x, y) { return [x, -y]; }, 'riflessione rispetto all\'asse y': function (x, y) { return [-x, y]; }, 'simmetria rispetto all\'origine': function (x, y) { return [-x, -y]; },
  'riflessione rispetto alla bisettrice y = x': function (x, y) { return [y, x]; }, 'riflessione rispetto alla retta y = −x': function (x, y) { return [-y, -x]; },
  'proiezione ortogonale sull\'asse x': function (x) { return [x, 0]; }, 'proiezione ortogonale sull\'asse y': function (x, y) { return [0, y]; },
  'rotazione di 90° antioraria': function (x, y) { return [Math.cos(Math.PI / 2) * x - Math.sin(Math.PI / 2) * y, Math.sin(Math.PI / 2) * x + Math.cos(Math.PI / 2) * y]; },
  'rotazione di 90° oraria': function (x, y) { return [Math.cos(-Math.PI / 2) * x - Math.sin(-Math.PI / 2) * y, Math.sin(-Math.PI / 2) * x + Math.cos(-Math.PI / 2) * y]; },
  'omotetia di fattore 2': function (x, y) { return [2 * x, 2 * y]; }, 'omotetia di fattore 3': function (x, y) { return [3 * x, 3 * y]; }, 'dilatazione orizzontale di fattore 2': function (x, y) { return [2 * x, y]; },
  'dilatazione verticale di fattore 2': function (x, y) { return [x, 2 * y]; }, 'identità': function (x, y) { return [x, y]; }, 'trasformazione nulla': function () { return [0, 0]; }
 }, bad = [];
 A.NOMI.forEach(function (x) { var f = test[x[0]]; if (!f) { bad.push('manca ' + x[0]); return; } [[1, 2], [-3, 1], [0.5, -2]].forEach(function (p) { var a = A.mvF(x[1], p), b = f(p[0], p[1]); if (Math.abs(a[0] - b[0]) > 1e-12 || Math.abs(a[1] - b[1]) > 1e-12) bad.push(x[0]); }); });
 t('NOMI: le 15 matrici con nome fanno quello che dice il nome', bad.length === 0, bad.join(','));
})();
t('TOOLS: id unici, tool nascosti con una sola unità', (function () { var ids = A.TOOLS.map(function (x) { return x.id; }); return ids.length === new Set(ids).size && A.TOOLS.filter(function (x) { return x.nascosto; }).every(function (x) { return x.units.length === 1; }); })());
(function () { // le unità dei tool esistono nel blocco
 global.SITO = undefined; require('../js/core/registro.js'); require('../materie/algebra/materia.js'); require('../materie/algebra/b4/dati.js');
 var b = SITO.byMateria.algebra.blocchi.filter(function (x) { return x.id === 'b4'; })[0], un = {};
 b.dispense.forEach(function (d) { d.unita.forEach(function (u) { un[u.id] = 1; }); });
 t('TOOLS: tutte le unità esistono nel Blocco 4', A.TOOLS.every(function (x) { return x.units.every(function (u) { return un[u]; }); }));
})();

console.log(ok + ' ok, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
