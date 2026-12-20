/* Test dei laboratori del Blocco 7 di Algebra (materie/algebra/b7/atlante.js).
 * Prodotto: confrontato con un riga-per-colonna in virgola mobile scritto qui e con la composizione (a(bx) = (ab)x); l'entrata
 * spiegata somma davvero i termini giusti. Inversa: ogni passo di Gauss è davvero "matrice elementare per la matrice di prima"
 * (Eₖ·Xₖ₋₁ = Xₖ), le matrici elementari fanno l'operazione dichiarata su matrici a caso, il blocco destro alla fine è il prodotto
 * delle elementari ed è l'inversa (a·a⁻¹ = a⁻¹·a = I); le non invertibili hanno davvero rango < n. Cambiamento di base: b⁻¹·a·b
 * confrontata con le coordinate in F di A(fⱼ) ricombinate; [x]_F ricombinate. Gli esercizi generati hanno la risposta dichiarata;
 * gli esempi pronti (scheda 11, note, appunti) danno i risultati già controllati nei test dei dati. */
var C = require('../materie/algebra/core/esatto.js');
global.AlgCore = C;
var A = require('../materie/algebra/b7/atlante.js')._core, V = C.V, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var N = 150;
function rm(s, n, a, b) { var M = []; for (var i = 0; i < s; i++) { M.push([]); for (var j = 0; j < n; j++) M[i].push(C.Q(a + Math.floor(Math.random() * (b - a + 1)))); } return M; }
function prodF(a, b) { return a.map(function (r) { return b[0].map(function (_, k) { return r.reduce(function (s, x, j) { return s + C.toNum(x) * C.toNum(b[j][k]); }, 0); }); }); }
function vicine(M, F) { return M.every(function (r, i) { return r.every(function (x, j) { return Math.abs(C.toNum(x) - F[i][j]) < 1e-9 * (1 + Math.abs(F[i][j])); }); }); }
function rangoF(M) {
 M = M.map(function (r) { return r.map(C.toNum); }); var m = M.length, n = M[0].length, r = 0;
 for (var c = 0; c < n && r < m; c++) { var p = r; for (var i = r + 1; i < m; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; if (Math.abs(M[p][c]) < 1e-9) continue; var tmp = M[p]; M[p] = M[r]; M[r] = tmp; for (i = r + 1; i < m; i++) { var f = M[i][c] / M[r][c]; for (var j = c; j < n; j++) M[i][j] -= f * M[r][j]; } r++; }
 return r;
}
function P(rows) { return rows.map(function (r) { return C.parseVettore(r); }); }
var I = A.identita;

/* --- lettura e verifiche --- */
t('leggiMatrice: "1 2; 3 −4" e taglie sbagliate', A.meq(A.leggiMatrice('1 2; 3 −4', 2, 2), [V([1, 2]), V([3, -4])]) && A.leggiMatrice('1 2 3; 4 5 6', 2, 2) === null && A.leggiMatrice('1 2', 2, 2) === null);
t('verifiche: matrice, vettore, numero (giusto, sbagliato, scritto male)', A.verificaMatrice('3 −2; −1 1', [V([3, -2]), V([-1, 1])]).ok && !A.verificaMatrice('3 2; 1 1', [V([3, -2]), V([-1, 1])]).ok && !!A.verificaMatrice('3', [V([3, -2]), V([-1, 1])]).msg &&
 A.verificaVettore('−1 3', V([-1, 3])).ok && !A.verificaVettore('3 −1', V([-1, 3])).ok && A.verificaNumero('4/2', C.Q(2)).ok && !A.verificaNumero('1', C.Q(2)).ok && !!A.verificaNumero('boh', C.Q(2)).msg);

/* --- prodotto --- */
(function () { var bad = 0, comp = 0;
 for (var k = 0; k < N; k++) {
  var s = 1 + k % 4, n = 1 + (k >> 2) % 4, u = 1 + (k >> 4) % 4, a = rm(s, n, -5, 5), b = rm(n, u, -5, 5), p = A.prodotto(a, b);
  if (!p || p.length !== s || p[0].length !== u || !vicine(p, prodF(a, b))) bad++;
  var x = rm(u, 1, -4, 4); if (!A.meq(A.prodotto(a, A.prodotto(b, x)), A.prodotto(p, x))) comp++;
  var i = k % s, kk = k % u, en = A.entrata(a, b, i, kk); if (!C.eq(en.somma, p[i][kk]) || en.termini.length !== n) bad++;
 }
 t('prodotto = riga per colonna in virgola mobile, taglia s × u (' + N + ' prove)', bad === 0, bad);
 t('prodotto e composizione: a(bx) = (ab)x', comp === 0, comp);
})();
t('prodotto non definito se colonne di a ≠ righe di b', A.prodotto(rm(2, 3, 0, 1), rm(2, 2, 0, 1)) === null && A.prodotto(rm(2, 3, 0, 1), rm(3, 1, 0, 1)) !== null);
t('entrata: testo con parentesi sui negativi (Domanda breve 6: (−1)·2 + 3·0 + 1·4 = 2)', A.entrata(P(['1 2 0', '-1 3 1']), P(['2 1', '0 -1', '4 2']), 1, 0).testo === '(−1)·2 + 3·0 + 1·4 = 2');
t('taglia: (2×3)(3×4) = 2×4; (3×4)(2×3) no', A.taglia(2, 3, 3, 4).join() === '2,4' && A.taglia(3, 4, 2, 3) === null);

/* --- matrici elementari e passi di Gauss --- */
(function () { var bad = 0;
 for (var k = 0; k < 60; k++) {
  var n = 2 + k % 3, a = rm(n, 4, -4, 4), i = k % n, j = (i + 1 + k % (n - 1)) % n, lam = C.Q((k % 7) - 3);
  var T = A.prodotto(A.matT(n, i, j, lam), a), S = A.prodotto(A.matS(n, i, j), a), D = A.prodotto(A.matT(n, i, i, lam), a);
  for (var r = 0; r < n; r++) {
   var attT = r === i ? a[i].map(function (x, c) { return C.add(x, C.mul(lam, a[j][c])); }) : a[r];
   var attS = r === i ? a[j] : r === j ? a[i] : a[r];
   var attD = r === i ? a[i].map(function (x) { return C.mul(C.add(lam, C.ONE), x); }) : a[r];
   if (!C.veq(T[r], attT) || !C.veq(S[r], attS) || !C.veq(D[r], attD)) bad++;
  }
 }
 t('Tᵢⱼ(λ): Lᵢ ↦ Lᵢ + λLⱼ; Tᵢᵢ(λ): riga i per λ + 1; Sᵢⱼ: scambio (note §7)', bad === 0, bad);
})();
t('nomi e testi: T₂₁(−3), S₁₃, "L₂ ↦ L₂ − 3L₁"', A.nomeT(1, 0, C.Q(-3)) === 'T₂₁(−3)' && A.nomeS(2, 0) === 'S₁₃' && A.testoOp({ op: 'somma', i: 1, j: 0, k: C.Q(-3) }) === 'L₂ ↦ L₂ − 3L₁' && A.testoOp({ op: 'scala', i: 0, k: C.Q('1/2') }) === 'L₁ ↦ 1/2·L₁' && A.testoOp({ op: 'scambia', i: 0, j: 2 }) === 'L₁ ↔ L₃');
function controllaPassi(a) {
 var Pi = A.passiInversa(a), n = a.length, X = a.map(function (r, i) { return r.concat(I(n)[i]); }), prodE = I(n), okk = true;
 Pi.passi.forEach(function (p) { var Y = A.prodotto(p.E, X); if (!A.meq(Y, p.dopo)) okk = false; X = p.dopo; prodE = A.prodotto(p.E, prodE); });
 if (Pi.invertibile) {
  var inv = X.map(function (r) { return r.slice(n); });
  if (!A.meq(X.map(function (r) { return r.slice(0, n); }), I(n)) || !A.meq(inv, prodE) || !A.meq(A.prodotto(a, inv), I(n)) || !A.meq(A.prodotto(inv, a), I(n)) || !A.meq(inv, Pi.inv)) okk = false;
  if (rangoF(a) !== n) okk = false;
 } else if (rangoF(a) === n || Pi.rango >= n) okk = false;
 return okk;
}
(function () { var bad = 0, nInv = 0, nNo = 0;
 for (var k = 0; k < N; k++) {
  var n = 2 + k % 3, a = rm(n, n, -3, 3);
  if (k % 5 === 0) a[n - 1] = a[0].map(function (x, j) { return C.add(x, C.mul(C.Q(2), a[1 % n][j])); }); // a volte singolare
  if (k % 7 === 0) a[0][0] = C.ZERO; // a volte serve uno scambio
  if (!controllaPassi(a)) bad++; A.passiInversa(a).invertibile ? nInv++ : nNo++;
 }
 t('Gauss su (a | I): Eₖ·Xₖ₋₁ = Xₖ, blocco destro = prodotto delle elementari = a⁻¹; non invertibili ⇔ rango < n (' + N + ' prove, ' + nInv + ' invertibili, ' + nNo + ' no)', bad === 0 && nInv > 20 && nNo > 10, bad);
})();
t('Note, Es. 7.1: a⁻¹ = (1/6)[[0, −2, 2], [−3, 1, 5], [3, 1, −1]]', A.meq(A.inversa(P(['1 0 2', '-2 1 1', '1 1 1'])), P(['0 -1/3 1/3', '-1/2 1/6 5/6', '1/2 1/6 -1/6'])));
t('Appunti, Es. 11.8: passi L₂ ↦ L₂ − L₁, L₁ ↦ L₁ − 2L₂ e a⁻¹ = [[3, −2], [−1, 1]]', A.passiInversa(P(['1 2', '1 3'])).passi.map(function (p) { return p.testo; }).join(' | ') === 'L₂ ↦ L₂ − L₁ | L₁ ↦ L₁ − 2L₂' && A.meq(A.inversa(P(['1 2', '1 3'])), P(['3 -2', '-1 1'])));
t('[[0, 1], [2, 3]]: il primo passo è uno scambio S₁₂', A.passiInversa(P(['0 1', '2 3'])).passi[0].nome === 'S₁₂' && controllaPassi(P(['0 1', '2 3'])));
t('[[1, 2], [2, 4]]: non invertibile, colonna 2 senza pivot', (function () { var R = A.passiInversa(P(['1 2', '2 4'])); return !R.invertibile && R.colonna === 1 && R.rango === 1; })());
t('esempi pronti dell\'inversa coerenti (scheda 11, es. 5: a/4; es. 2: non invertibile)', A.PRESET_INV.every(function (p) { return controllaPassi(P(p[2])); }) &&
 A.meq(A.inversa(P(A.PRESET_INV.filter(function (p) { return p[0] === 's115'; })[0][2])), P(['1/4 -1/4 -1/4 -1/4', '-1/4 1/4 -1/4 -1/4', '-1/4 -1/4 1/4 -1/4', '-1/4 -1/4 -1/4 1/4'])) &&
 A.inversa(P(A.PRESET_INV.filter(function (p) { return p[0] === 's112'; })[0][2])) === null && A.inversa(P(A.PRESET_INV.filter(function (p) { return p[0] === 'q16'; })[0][2])) === null);

/* --- cambiamento di base --- */
function coordRicombinate(F, x, c) { return C.veq(C.vadd(C.vscale(c[0], F[0]), C.vscale(c[1], F[1])), x); }
function mFF(a, F) { // definizione: colonna j = coordinate di A(fⱼ) in F (sistema 2 × 2 con Cramer)
 var d = C.sub(C.mul(F[0][0], F[1][1]), C.mul(F[1][0], F[0][1]));
 var cols = F.map(function (f) { var w = C.matvec(a, f); return [C.div(C.sub(C.mul(w[0], F[1][1]), C.mul(F[1][0], w[1])), d), C.div(C.sub(C.mul(F[0][0], w[1]), C.mul(w[0], F[0][1])), d)]; });
 return [[cols[0][0], cols[1][0]], [cols[0][1], cols[1][1]]];
}
(function () { var bad = 0, info = '';
 for (var k = 0; k < N; k++) {
  var a = rm(2, 2, -4, 4), F = rm(2, 2, -3, 3), x = rm(1, 2, -5, 5)[0], R = A.cambioBase(a, F);
  if (rangoF(F) < 2) { if (!R.err) { bad++; info = 'dipendenti'; } continue; }
  if (R.err) { bad++; info = 'err'; continue; }
  if (!A.meq(R.aF, mFF(a, F))) { bad++; info = 'aF'; }
  if (!coordRicombinate(F, x, R.coord(x))) { bad++; info = 'coord'; }
  if (!A.meq(A.prodotto(R.b, R.aF), A.prodotto(a, R.b))) { bad++; info = 'b·aF = a·b'; }
  if (!C.veq(C.matvec(R.aF, R.coord(x)), R.coord(C.matvec(a, x)))) { bad++; info = '[A(x)]_F'; }
 }
 t('cambioBase: b⁻¹ab = m_F,F(A) per colonne, [x]_F ricombinate, b·aF = a·b, [A(x)]_F = aF·[x]_F (' + N + ' prove)', bad === 0, info);
})();
(function () { var bad = [];
 A.PRESET_CB.forEach(function (p) { var a = P(p[2]), F = p[3].map(function (s) { return C.parseVettore(s, 2); }), R = A.cambioBase(a, F); if (R.err || !C.parseVettore(p[4], 2)) bad.push(p[0]); });
 var s = A.PRESET_CB.filter(function (p) { return p[0] === 's111'; })[0], R1 = A.cambioBase(P(s[2]), s[3].map(function (x) { return C.parseVettore(x, 2); }));
 var n = A.PRESET_CB.filter(function (p) { return p[0] === 'n81'; })[0], R2 = A.cambioBase(P(n[2]), n[3].map(function (x) { return C.parseVettore(x, 2); }));
 var m = A.PRESET_CB.filter(function (p) { return p[0] === 'm1015'; })[0], R3 = A.cambioBase(P(m[2]), m[3].map(function (x) { return C.parseVettore(x, 2); }));
 t('esempi pronti del cambio di base leggibili; scheda 11 es. 1 → diag(2, 3); note 8.1 → rotazione di −90°; Maffei 10.15 → diag(2, 3)', bad.length === 0 && A.meq(R1.aF, P(['2 0', '0 3'])) && A.diagonale(R1.aF) && A.meq(R2.aF, P(['0 1', '-1 0'])) && A.meq(R3.aF, P(['2 0', '0 3'])), bad.join(','));
})();
t('esempi pronti del prodotto leggibili e con taglie compatibili; Es. 11.4: ab = b e ba = 0', A.PRESET_PROD.every(function (p) { return !!A.prodotto(P(p[2]), P(p[3])); }) &&
 (function () { var p = A.PRESET_PROD[0], a = P(p[2]), b = P(p[3]); return A.meq(A.prodotto(a, b), b) && A.prodotto(b, a).every(function (r) { return r.every(C.isZ); }); })());

/* --- esercizi generati --- */
(function () { var bad = 0, info = '';
 for (var k = 0; k < N; k++) {
  var tp = ['pent', 'pmat', 'pdef', 'pcomm'][k % 4], e = A.genProdotto(tp);
  if (tp === 'pent') { var f = prodF(e.a, e.b)[e.i][e.k]; if (Math.abs(C.toNum(e.atteso) - f) > 1e-9 || !A.verificaNumero(C.str(e.atteso), e.atteso).ok) { bad++; info = tp; } }
  if (tp === 'pmat') { if (!vicine(e.atteso, prodF(e.a, e.b)) || !A.verificaMatrice(e.atteso.map(function (r) { return r.map(C.str).join(' '); }).join('; '), e.atteso).ok) { bad++; info = tp; } }
  if (tp === 'pdef') { var d = e.dims, ab = d[1] === d[2] ? d[0] + ' × ' + d[3] : 'non definito', ba = d[3] === d[0] ? d[2] + ' × ' + d[1] : 'non definito', giusta = 'ab: ' + ab + '; ba: ' + ba;
   if (e.opz[e.ok] !== giusta || e.opz.filter(function (o) { return o === giusta; }).length !== 1 || e.opz.length < 2) { bad++; info = tp + ' ' + e.opz.join('|'); } }
  if (tp === 'pcomm') { var uguali = A.meq(A.prodotto(e.a, e.b), A.prodotto(e.b, e.a)); if (e.ok !== (uguali ? 0 : 1) || !vicine(A.prodotto(e.a, e.b), prodF(e.a, e.b))) { bad++; info = tp; } }
  if (!e.testo || !e.sol || !e.tool) { bad++; info = 'testo'; }
 }
 t('genProdotto: risposte giuste per entrate, prodotti, taglie e commutazione (' + N + ' prove)', bad === 0, info);
})();
(function () { var bad = 0, info = '', nSi = 0, nNo = 0;
 for (var k = 0; k < N; k++) {
  var tp = ['iinv', 'iesiste', 'ielem'][k % 3], e = A.genInversa(tp);
  if (tp === 'iinv') { var n = e.a.length; if (!A.meq(A.prodotto(e.a, e.atteso), I(n)) || !A.meq(A.prodotto(e.atteso, e.a), I(n))) { bad++; info = tp; } }
  if (tp === 'iesiste') { var inv = rangoF(e.a) === 3; inv ? nSi++ : nNo++; if (e.ok !== (inv ? 0 : 1)) { bad++; info = tp; } }
  if (tp === 'ielem') { var X = rm(3, 3, -5, 5), Y = A.prodotto(e.atteso, X), p = e.op, att = X.map(function (r, i) {
    if (p.op === 'scambia') return i === p.i ? X[p.j] : i === p.j ? X[p.i] : r;
    if (p.op === 'scala') return i === p.i ? r.map(function (x) { return C.mul(p.k, x); }) : r;
    return i === p.i ? r.map(function (x, c) { return C.add(x, C.mul(p.k, X[p.j][c])); }) : r; });
   if (!A.meq(Y, att)) { bad++; info = tp + ' ' + p.op; } }
  if (!e.testo || !e.sol || !e.tool) { bad++; info = 'testo'; }
 }
 t('genInversa: inverse giuste, "invertibile?" coerente col rango, matrici elementari che fanno davvero l\'operazione (' + N + ' prove)', bad === 0 && nSi > 5 && nNo > 5, info);
})();
(function () { var bad = 0, info = '';
 for (var k = 0; k < N; k++) {
  var tp = ['cb', 'cxf', 'caf'][k % 3], e = A.genCambio(tp);
  if (tp === 'cb' && !A.meq(e.atteso, [[e.F[0][0], e.F[1][0]], [e.F[0][1], e.F[1][1]]])) { bad++; info = tp; }
  if (tp === 'cxf' && !coordRicombinate(e.F, e.x, e.atteso)) { bad++; info = tp; }
  if (tp === 'caf' && !A.meq(e.atteso, mFF(e.a, e.F))) { bad++; info = tp; }
  if (!e.testo || !e.sol || /\+ −/.test(e.sol)) { bad++; info = 'testo'; }
 }
 t('genCambio: b, [x]_F e m_F,F(A) giusti (' + N + ' prove)', bad === 0, info);
})();
t('strumenti: tre visibili, nascosti con unità d11-*', A.TOOLS.filter(function (x) { return !x.nascosto; }).length === 3 && A.TOOLS.every(function (x) { return x.units.every(function (u) { return /^d11-[1-6]$/.test(u); }) && x.id.indexOf('-') < 0; }));

console.log('\n' + ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
