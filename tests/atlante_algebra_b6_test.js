/* Test dei laboratori del Blocco 6 di Algebra (materie/algebra/b6/atlante.js).
 * Coordinate: confrontate ricombinando la base (Σ xᵢeᵢ = v) e con un'eliminazione in virgola mobile scritta qui; la formula
 * generale controllata su molti vettori. Nucleo e immagine: vettori del nucleo sostituiti nella matrice, base dell'immagine
 * controllata con ranghi in virgola mobile, colonne prese dalla matrice di partenza; rango–nullità su molte matrici casuali.
 * Matrice nelle basi E, F: le colonne ricombinate con F danno davvero A(eⱼ); con le basi canoniche si ritrova a.
 * "Domanda 5": formula confrontata con le tre soluzioni del prof e con esempi espliciti (complemento dell'immagine) più la
 * disuguaglianza di Grassmann. Gli esercizi generati hanno davvero la risposta dichiarata. */
var C = require('../materie/algebra/core/esatto.js');
global.AlgCore = C;
var A = require('../materie/algebra/b6/atlante.js')._core, V = C.V, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var N = 120;
function num(x) { return typeof x === 'number' ? x : C.toNum(x); }
function rangoF(M) {
 M = M.map(function (r) { return r.map(num); }); if (!M.length) return 0;
 var m = M.length, n = M[0].length, r = 0;
 for (var c = 0; c < n && r < m; c++) {
  var p = r; for (var i = r + 1; i < m; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
  if (Math.abs(M[p][c]) < 1e-9) continue; var tmp = M[p]; M[p] = M[r]; M[r] = tmp;
  for (i = r + 1; i < m; i++) { var f = M[i][c] / M[r][c]; for (var j = c; j < n; j++) M[i][j] -= f * M[r][j]; } r++;
 }
 return r;
}
function comb(vs, c) { var o = vs[0].map(function () { return C.ZERO; }); vs.forEach(function (v, i) { o = C.vadd(o, C.vscale(c[i], v)); }); return o; }
function rv(n, a, b) { var o = []; for (var i = 0; i < n; i++) o.push(C.Q(a + Math.floor(Math.random() * (b - a + 1)))); return o; }
function colonne(M) { return M[0].map(function (_, j) { return M.map(function (r) { return r[j]; }); }); }

/* --- lettura --- */
t('leggiVett: spazi, virgole, frazioni, meno tipografico', C.veq(A.leggiVett('(1, −1/2)', 2), V(['1', '-1/2'])) && A.leggiVett('1 2', 3) === null);
var Ml = A.leggiMatrice('1 2; 3 −4', 2, 2);
t('leggiMatrice: righe separate da ;', Ml && C.veq(Ml[1], V([3, -4])) && A.leggiMatrice('1 2 3; 4 5 6', 2, 2) === null && A.leggiMatrice('1 2', 2, 2) === null);
t('verificaVettore/Matrice/Numero: giusto, sbagliato, scritto male', A.verificaVettore('2 1', V([2, 1])).ok && !A.verificaVettore('1 2', V([2, 1])).ok && !!A.verificaVettore('2', V([2, 1])).msg &&
 A.verificaMatrice('1 0; 0 1', [V([1, 0]), V([0, 1])]).ok && !A.verificaMatrice('0 1; 1 0', [V([1, 0]), V([0, 1])]).ok && A.verificaNumero('d = 4', C.Q(4)).ok && A.verificaNumero('8/2', C.Q(4)).ok && !A.verificaNumero('3', C.Q(4)).ok && !!A.verificaNumero('boh', C.Q(4)).msg);
t('Rn: R², R³, R⁴', A.Rn(2) === 'R²' && A.Rn(3) === 'R³' && A.Rn(4) === 'R⁴');

/* --- basi e coordinate: casi noti --- */
t('baseInfo: ((1,1), (1,0)) base; ((1,2), (2,4)) no; con il vettore nullo no; 2 vettori in R³ no', A.baseInfo([V([1, 1]), V([1, 0])], 2).base && !A.baseInfo([V([1, 2]), V([2, 4])], 2).base && /nullo/.test(A.baseInfo([V([0, 0]), V([1, 2])], 2).motivo) && /meno di 3/.test(A.baseInfo([V([1, 0, 0]), V([0, 1, 0])], 3).motivo));
t('coordinate di (3,1) in ((1,1),(1,0)) = (1, 2) e in ((1,0),(1,1)) = (2, 1) (note, Es. 3.1(2))', C.veq(A.coordinate([V([1, 1]), V([1, 0])], V([3, 1])), V([1, 2])) && C.veq(A.coordinate([V([1, 0]), V([1, 1])], V([3, 1])), V([2, 1])));
t('coordinate non definite se non è una base', A.coordinate([V([1, 2]), V([2, 4])], V([1, 2])) === null);
var fc = A.formulaCoordinate([V([-1, 1]), V([2, 1])]);
t('formula generale, appunti Es. 9.20: t = (−x + 2y)/3, u = (x + y)/3', A.strLin(fc[0]) === '(−x + 2y)/3' && A.strLin(fc[1]) === '(x + y)/3', A.strLin(fc[0]) + ' | ' + A.strLin(fc[1]));
var fs = A.formulaCoordinate([V([1, 1, 0]), V([1, -1, 0]), V([0, 0, 1])]);
t('formula generale, scheda 9 es. 2: ((x + y)/2, (x − y)/2, z)', A.strLin(fs[0]) === '(x + y)/2' && A.strLin(fs[1]) === '(x − y)/2' && A.strLin(fs[2]) === 'z');
t('strLin: 0, coefficienti interi, un termine con denominatore', A.strLin([C.ZERO, C.ZERO]) === '0' && A.strLin([C.Q(2), C.Q(-3)]) === '2x − 3y' && A.strLin([C.q(1, 2), C.ZERO]) === 'x/2');
(function () { // coordinate casuali: ricombinando si ritrova v; formula generale = coordinate
 var bad = 0, i;
 for (i = 0; i < N; i++) {
  var n = 2 + (i % 2), base; do { base = []; for (var k = 0; k < n; k++) base.push(rv(n, -3, 3)); } while (rangoF(base) < n);
  var v = rv(n, -5, 5), c = A.coordinate(base, v);
  if (!c || !C.veq(comb(base, c), v)) bad++;
  var f = A.formulaCoordinate(base), c2 = f.map(function (riga) { return C.dot(riga, v); });
  if (!C.veq(c, c2)) bad++;
  if (A.baseInfo(base, n).base !== (rangoF(base) === n)) bad++;
 }
 t('coordinate e formula generale su ' + N + ' basi casuali (Σxᵢeᵢ = v)', bad === 0, bad);
})();

/* --- nucleo, immagine, rango–nullità --- */
var I = A.infoMatrice(C.M([[1, 2, 1], [1, 2, 3], [2, 4, 4]]));
t('Q16: pivot nelle colonne 1 e 3, base di Im = colonne originali (1,1,2), (1,3,4)', I.pivots.join() === '0,2' && C.veq(I.imBase[0], V([1, 1, 2])) && C.veq(I.imBase[1], V([1, 3, 4])) && I.dimKer === 1);
I = A.infoMatrice(C.M([[1, 0, 1, 1], [2, -1, 3, 0], [3, 1, 2, 0]]));
t('scheda 10 es. 11 a: rango 3, nucleo ⟨(−1, 1, 1, 0)⟩, suriettiva non iniettiva', I.rank === 3 && I.ker.length === 1 && C.veq(I.ker[0], V([-1, 1, 1, 0])) && I.suriettiva && !I.iniettiva && !I.iso);
I = A.infoMatrice(C.M([[2, 1, 0], [0, 1, 1], [1, 0, 1]]));
t('scheda 10 es. 4 F: isomorfismo', I.iso && I.dimKer === 0);
I = A.infoMatrice(C.M([[0, 0], [0, 0]]));
t('matrice nulla: rango 0, Ker = tutto', I.rank === 0 && I.dimKer === 2 && I.imBase.length === 0);
(function () {
 var bad = 0, info = '';
 for (var i = 0; i < 300; i++) {
  var s = 1 + (i % 4), tt = 1 + (Math.floor(i / 4) % 4), M = []; for (var k = 0; k < s; k++) M.push(rv(tt, -2, 2));
  if (i % 5 === 0 && s > 1) M[s - 1] = C.vadd(M[0], M[s - 2]); // righe dipendenti ogni tanto
  var J = A.infoMatrice(M), rF = rangoF(M);
  if (J.rank !== rF) { bad++; info = 'rango'; }
  if (J.dimKer + J.rank !== tt) { bad++; info = 'rango-nullità'; }
  if (J.ker.length !== J.dimKer || !J.ker.every(function (v) { return C.matvec(M, v).every(C.isZ); }) || (J.ker.length && rangoF(J.ker) !== J.ker.length)) { bad++; info = 'nucleo'; }
  var cols = colonne(M);
  if (rangoF(J.imBase.length ? J.imBase : [new Array(s).fill(0)]) !== J.rank || J.imBase.some(function (c, k2) { return !C.veq(c, cols[J.pivots[k2]]); })) { bad++; info = 'immagine'; }
  if (J.iniettiva !== (rF === tt) || J.suriettiva !== (rF === s) || J.iso !== (rF === tt && rF === s)) { bad++; info = 'proprietà'; }
 }
 t('infoMatrice su 300 matrici casuali (1…4 × 1…4): rango, t = dim Ker + rango, nucleo, base di Im dalle colonne originali, proprietà', bad === 0, bad + ' ' + info);
})();

/* --- matrice nelle basi E, F --- */
var R = A.matriceBasi(C.M([[1, 2], [3, -1]]), [V([1, 0]), V([1, 1])], [V([1, 0]), V([1, 1])]);
t('appunti Es. 10.10: m_F,E(A) = [[−2, 1], [3, 2]]', C.veq(R.M[0], V([-2, 1])) && C.veq(R.M[1], V([3, 2])));
R = A.matriceBasi(C.M([[0, -1], [1, 0]]), [V([1, 0]), V([0, 1])], [V([2, 1]), V([1, 1])]);
t('note Es. 6.1(2): rotazione, F = ((2,1),(1,1)) → [[−1, −1], [2, 1]]', C.veq(R.M[0], V([-1, -1])) && C.veq(R.M[1], V([2, 1])));
t('basi non valide: errore', !!A.matriceBasi(C.M([[1, 0], [0, 1]]), [V([1, 2]), V([2, 4])], [V([1, 0]), V([0, 1])]).err && !!A.matriceBasi(C.M([[1, 0], [0, 1]]), [V([1, 0]), V([0, 1])], [V([0, 0]), V([0, 1])]).err);
(function () {
 var bad = 0;
 for (var i = 0; i < N; i++) {
  var s = 2 + (i % 2), tt = 2 + (Math.floor(i / 2) % 2), a = []; for (var k = 0; k < s; k++) a.push(rv(tt, -3, 3));
  var E, F; do { E = []; for (k = 0; k < tt; k++) E.push(rv(tt, -2, 2)); } while (rangoF(E) < tt);
  do { F = []; for (k = 0; k < s; k++) F.push(rv(s, -2, 2)); } while (rangoF(F) < s);
  var Rr = A.matriceBasi(a, E, F);
  if (Rr.M.length !== s || Rr.M[0].length !== tt) bad++;
  E.forEach(function (e, j) { var col = Rr.M.map(function (r) { return r[j]; }); if (!C.veq(comb(F, col), C.matvec(a, e))) bad++; });
  var can = A.matriceBasi(a, E.map(function (_, j) { return E.map(function (_, k2) { return C.Q(j === k2 ? 1 : 0); }); }), F.map(function (_, j) { return F.map(function (_, k2) { return C.Q(j === k2 ? 1 : 0); }); }));
  if (!can.M.every(function (r, i2) { return C.veq(r, a[i2]); })) bad++;
 }
 t('matriceBasi su ' + N + ' casi (2–3 × 2–3): Σ (colonna j)ᵢ fᵢ = A(eⱼ); con le basi canoniche si ritrova a', bad === 0, bad);
})();

/* --- domanda 5 del compitino e simili --- */
t('domanda 5 delle tre versioni (soluzioni del prof): 4, 6, 3', A.minDimW(4, 7, 'noninj') === 4 && A.minDimW(3, 8, 'noninj') === 6 && A.minDimW(5, 7, 'noninj') === 3);
(function () {
 // controllo indipendente: per ogni (n, m, cond) costruisco A con il rango massimo ammesso e un W complemento della dimensione
 // dichiarata; e controllo che dim W più piccola violi dim(W + Im A) ≤ dim W + rango
 var bad = 0, info = '';
 for (var n = 1; n <= 6; n++) for (var m = 1; m <= 8; m++) ['noninj', 'inj', 'nonsur'].forEach(function (cond) {
  var d = A.minDimW(n, m, cond); if (d === null) { if (cond === 'inj' && n <= m) { bad++; info = 'null'; } return; }
  if (cond === 'noninj' && n === 1) return; // A: R → Rᵐ non iniettiva = nulla: rango 0, d = m
  var r = m - d, M = [], i, j; for (i = 0; i < m; i++) { var riga = []; for (j = 0; j < n; j++) riga.push(C.Q(i === j && i < r ? 1 : 0)); M.push(riga); }
  var rk = rangoF(M), dk = n - rk;
  if (cond === 'noninj' && dk < 1) { bad++; info = 'non iniettiva'; }
  if (cond === 'inj' && dk !== 0) { bad++; info = 'iniettiva'; }
  if (cond === 'nonsur' && rk === m) { bad++; info = 'non suriettiva'; }
  var W = []; for (i = r; i < m; i++) { var e = []; for (j = 0; j < m; j++) e.push(i === j ? 1 : 0); W.push(e); }
  var tot = rangoF(colonne(M).concat(W.length ? W : [new Array(m).fill(0)]));
  if (tot !== m || W.length !== d) { bad++; info = 'esempio ' + n + ' ' + m + ' ' + cond; }
  // ogni A ammessa ha rango ≤ r: (d − 1) + r < m
  if (d > 0 && (d - 1) + r >= m) { bad++; info = 'minimalità'; }
 });
 t('minDimW: esempio che raggiunge d e impossibilità di d − 1, per n ≤ 6, m ≤ 8', bad === 0, info);
})();
(function () {
 var bad = 0;
 for (var n = 1; n <= 5; n++) for (var m = n; m <= 7; m++) for (var k = 0; k <= m; k++) {
  var d = A.minInter(n, m, k), i, j;
  // Im A = ⟨e₁…eₙ⟩ (iniettiva), W = gli ultimi k vettori canonici: intersezione di dimensione max(0, k + n − m)
  var Im = [], W = []; for (i = 0; i < n; i++) { var e = []; for (j = 0; j < m; j++) e.push(i === j ? 1 : 0); Im.push(e); }
  for (i = m - k; i < m; i++) { var f = []; for (j = 0; j < m; j++) f.push(i === j ? 1 : 0); W.push(f); }
  var dimI = n + k - rangoF(Im.concat(W.length ? W : [new Array(m).fill(0)]));
  if (dimI !== d || d < n + k - m) bad++;
 }
 t('minInter: esempio con W ∩ Im A della dimensione minima, e mai sotto k + n − m', bad === 0, bad);
})();

/* --- generatori di esercizi --- */
(function () {
 var bad = 0, info = '';
 for (var i = 0; i < N; i++) {
  var n = 2 + (i % 2), e = A.genCoord('base', n);
  if ((rangoF(e.vs) === n) !== (e.ok === 0)) { bad++; info = 'base'; }
  e = A.genCoord(i % 3 ? 'coord' : 'leggi', 2 + (i % 2));
  if (!C.veq(comb(e.vs, e.c), e.v) || rangoF(e.vs) !== e.vs.length || !C.veq(A.coordinate(e.vs, e.v), e.c)) { bad++; info = 'coord'; }
  if (!A.verificaVettore(e.c.map(C.str).join(' '), e.c).ok) { bad++; info = 'verifica'; }
 }
 t('genCoord: risposta dichiarata giusta (' + N + ' prove)', bad === 0, info);
})();
(function () {
 var bad = 0, info = '', conti = { 0: 0, 1: 0, 2: 0, 3: 0 };
 for (var i = 0; i < N; i++) {
  ['rango', 'ker', 'iso', 'colonne'].forEach(function (tp) {
   var e = A.genDim(tp), M = e.M, r = rangoF(M), tt = M[0].length, s = M.length;
   if (e.ok < 0 || e.ok >= e.opz.length) { bad++; info = tp + ' indice'; return; }
   if (tp === 'rango' && e.ok !== r) { bad++; info = tp; }
   if (tp === 'ker' && e.ok !== tt - r) { bad++; info = tp; }
   if (tp === 'iso') { var cl = r === tt && r === s ? 0 : r === tt ? 1 : r === s ? 2 : 3; if (e.ok !== cl) { bad++; info = tp; } conti[cl]++; }
   if (tp === 'colonne') {
    var cols = colonne(M);
    e.opz.forEach(function (o, k) { var idx = o.replace('colonne ', '').split(', ').map(function (x) { return +x - 1; }); var indip = rangoF(idx.map(function (j) { return cols[j]; })) === idx.length && idx.length === r; if (indip !== (k === e.ok)) { bad++; info = 'colonne'; } });
   }
  });
 }
 t('genDim (rango, dim Ker, iniettiva/suriettiva, colonne): risposta giusta e unica (' + N + ' prove ciascuno)', bad === 0, info);
 t('genDim iso: escono tutti e quattro i casi', conti[0] && conti[1] && conti[2] && conti[3], JSON.stringify(conti));
})();
(function () {
 var bad = 0, info = '';
 for (var i = 0; i < N; i++) {
  var e = A.genDim('comp5'), d = C.toNum(e.d), n = e.n, m = e.m;
  if (e.fam === 'noninj' && d !== m - Math.min(n - 1, m)) { bad++; info = 'noninj'; }
  if (e.fam === 'inj' && (n > m || d !== m - n)) { bad++; info = 'inj'; }
  if (e.fam === 'rango' && d !== m - e.r) { bad++; info = 'rango'; }
  if (e.fam === 'inter' && d !== Math.max(0, e.k + n - m)) { bad++; info = 'inter'; }
  if (!A.verificaNumero(String(d), e.d).ok || !/d = /.test(e.sol)) { bad++; info = 'verifica'; }
 }
 t('genDim comp5: d coerente con la formula di ogni famiglia', bad === 0, info);
})();
(function () {
 var bad = 0;
 for (var i = 0; i < N; i++) {
  var e = A.genMat(i % 2 ? 'colonna' : 'matrice'), R2 = e.R;
  e.E.forEach(function (ee, j) { var col = R2.M.map(function (r) { return r[j]; }); if (!C.veq(comb(e.F, col), C.matvec(e.a, ee))) bad++; });
  if (e.tipo === 'colonna' && !C.veq(e.atteso, R2.cols[e.j])) bad++;
  if (e.tipo === 'matrice' && !A.verificaMatrice(e.atteso.map(function (r) { return r.map(C.str).join(' '); }).join('; '), e.atteso).ok) bad++;
 }
 t('genMat: colonne = coordinate in F di A(eⱼ) (' + N + ' prove)', bad === 0, bad);
})();

/* --- esempi pronti --- */
(function () {
 var bad = [];
 A.PRESET_COORD.forEach(function (p) { var vs = p[3].map(function (s) { return C.parseVettore(s, p[2]); }), v = C.parseVettore(p[4], p[2]); if (!vs.every(Boolean) || !v) bad.push(p[0]); if (/non base/i.test(p[1]) === A.baseInfo(vs, p[2]).base) bad.push(p[0] + ' base'); });
 A.PRESET_DIM.forEach(function (p) { var M = p[2].map(function (r) { return C.parseVettore(r); }); if (!M.every(function (r) { return r && r.length === M[0].length; })) bad.push(p[0]); });
 A.PRESET_MAT.forEach(function (p) { var R3 = A.matriceBasi(p[2].map(function (r) { return C.parseVettore(r, 2); }), p[3].map(function (s) { return C.parseVettore(s, 2); }), p[4].map(function (s) { return C.parseVettore(s, 2); })); if (R3.err) bad.push(p[0]); });
 t('esempi pronti leggibili e coerenti con la descrizione', bad.length === 0, bad.join(','));
 var pr = A.PRESET_DIM.filter(function (p) { return p[0] === 's104f'; })[0];
 t('esempio "Scheda 10, es. 4: F (invertibile)" è davvero invertibile', A.infoMatrice(pr[2].map(function (r) { return C.parseVettore(r); })).iso);
})();
t('strumenti: tre visibili, nascosti con unità di d9/d10', A.TOOLS.filter(function (x) { return !x.nascosto; }).length === 3 && A.TOOLS.every(function (x) { return x.units.every(function (u) { return /^d(9|10)-[1-5]$/.test(u); }); }));

console.log('\n' + ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
