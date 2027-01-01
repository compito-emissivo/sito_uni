/* Algebra lineare · Blocco 7 · Laboratori (V11): Composizione = prodotto di matrici; Inversa con Gauss passo per passo;
 * Cambiamento di base nel piano.
 * Prodotto: a (s × t) e b (t × u) fino a 4 × 4, prodotto esatto (AlgCore) riga per colonna; toccando un'entrata di ab si vede la
 * somma dei prodotti. Se a e b sono 2 × 2 il disegno mostra la composizione: la griglia e il quadrato unitario si deformano prima
 * con b e poi con a (oppure prima con a e poi con b, per vedere che ab ≠ ba).
 * Inversa: (a | I) → (I | a⁻¹) un passo alla volta; ogni passo è scritto come prodotto a sinistra per una matrice elementare con la
 * notazione delle note: Tᵢⱼ(λ) = I + λEᵢⱼ (Lᵢ ↦ Lᵢ + λLⱼ; per i = j moltiplica la riga i per λ + 1) e Sᵢⱼ (scambio). Se una colonna
 * resta senza pivot, a non è invertibile. Per le 2 × 2 il disegno mostra il parallelogramma delle colonne del blocco sinistro che
 * torna il quadrato unitario.
 * Cambiamento di base (R²): operatore a (base canonica E), base F = (f₁, f₂) e un vettore x, tutti trascinabili. b = vettori di F in
 * colonna ("dalla base E alla base F", note p. 69–70), [x]_E = b·[x]_F, m_F,F(A) = b⁻¹·a·b; con "Guarda con gli occhiali di F"
 * il piano si deforma con b⁻¹: la griglia di F diventa quella a quadretti e le coordinate in F si leggono direttamente.
 * Domande "prevedi e verifica": i dati restano coperti finché non rispondi; esiti con opts.onResult('atlas-b7-<tool>-<n>', ok),
 * <tool> = uno dei tool nascosti. Test: tests/atlante_algebra_b7_test.js. */
(function (g) {
'use strict';
var C = g.AlgCore || (typeof require !== 'undefined' ? require('../core/esatto.js') : null);
var V = C.V;
function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function mescola(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function fq(x) { return C.str(x).replace(/-/g, '−'); }
function fv(v) { return '(' + v.map(fq).join(', ') + ')'; }
var PED = '₀₁₂₃₄₅₆₇₈₉';
function ped(n) { return String(n).split('').map(function (c) { return PED[+c]; }).join(''); }

/* ================= parte pura (testata) ================= */
function leggiVett(txt, n) { return C.parseVettore(String(txt).trim(), n); }
/* matrice scritta a righe: "1 2; 3 4" (o una riga per a capo) → righe di Q, oppure null */
function leggiMatrice(txt, s, t) {
 var righe = String(txt).split(/[\n;]+/).map(function (r) { return r.trim(); }).filter(Boolean);
 if (righe.length !== s) return null;
 var M = righe.map(function (r) { return C.parseVettore(r, t); });
 return M.every(Boolean) ? M : null;
}
function identita(n) { var o = []; for (var i = 0; i < n; i++) { o.push([]); for (var j = 0; j < n; j++) o[i].push(i === j ? C.ONE : C.ZERO); } return o; }
function mclone(M) { return M.map(function (r) { return r.slice(); }); }
function meq(A, B) { return A.length === B.length && A.every(function (r, i) { return C.veq(r, B[i]); }); }
function colonne(vs) { return C.trasposta(vs); } // vettori → matrice con i vettori in colonna
/* prodotto riga per colonna; null se le taglie non sono compatibili (colonne di a ≠ righe di b) */
function prodotto(a, b) { if (!a.length || !b.length || a[0].length !== b.length) return null; return C.matmul(a, b); }
/* l'entrata (i, k) di ab spiegata: i termini a_ij·b_jk e la somma */
function entrata(a, b, i, k) {
 var termini = a[i].map(function (x, j) { return [x, b[j][k]]; }), s = termini.reduce(function (acc, p) { return C.add(acc, C.mul(p[0], p[1])); }, C.ZERO);
 var txt = termini.map(function (p) { return par(p[0]) + '·' + par(p[1]); }).join(' + ');
 return { termini: termini, somma: s, testo: txt + ' = ' + fq(s) };
}
function par(x) { return C.sgn(x) < 0 ? '(' + fq(x) + ')' : fq(x); }
/* taglia dei prodotti: [righe, colonne] oppure null */
function taglia(s, t, t2, u) { return t === t2 ? [s, u] : null; }
/* matrici elementari delle note (n × n): Tᵢⱼ(λ) = I + λEᵢⱼ, Sᵢⱼ = I − Eᵢᵢ − Eⱼⱼ + Eᵢⱼ + Eⱼᵢ (indici da 0) */
function matT(n, i, j, lam) { var M = identita(n); M[i][j] = C.add(M[i][j], C.Q(lam)); return M; }
function matS(n, i, j) { var M = identita(n); M[i][i] = C.ZERO; M[j][j] = C.ZERO; M[i][j] = C.ONE; M[j][i] = C.ONE; return M; }
function nomeT(i, j, lam) { return 'T' + ped(i + 1) + ped(j + 1) + '(' + fq(lam) + ')'; }
function nomeS(i, j) { return 'S' + ped(Math.min(i, j) + 1) + ped(Math.max(i, j) + 1); }
/* testo di un'operazione sulle righe */
function testoOp(p) {
 var L = function (i) { return 'L' + ped(i + 1); };
 if (p.op === 'scambia') return L(p.i) + ' ↔ ' + L(p.j);
 if (p.op === 'scala') return L(p.i) + ' ↦ ' + (C.eq(p.k, C.Q(-1)) ? '−' : par(p.k) + '·') + L(p.i);
 var a = C.abs(p.k); return L(p.i) + ' ↦ ' + L(p.i) + (C.sgn(p.k) < 0 ? ' − ' : ' + ') + (C.eq(a, C.ONE) ? '' : par(a)) + L(p.j);
}
/* Gauss–Jordan su (a | I): elenco dei passi, ciascuno con la matrice elementare e la matrice (n × 2n) dopo il passo.
 * Pivot = primo elemento non nullo della colonna (dall'alto), come negli appunti. */
function passiInversa(a) {
 var n = a.length, X = a.map(function (r, i) { return r.concat(identita(n)[i]); }), passi = [];
 function registra(p, E) { p.E = E; p.nome = p.op === 'scambia' ? nomeS(p.i, p.j) : p.op === 'scala' ? nomeT(p.i, p.i, C.sub(p.k, C.ONE)) : nomeT(p.i, p.j, p.k); p.testo = testoOp(p); p.dopo = mclone(X); passi.push(p); }
 for (var c = 0; c < n; c++) {
  var piv = -1; for (var i = c; i < n; i++) if (!C.isZ(X[i][c])) { piv = i; break; }
  if (piv < 0) return { n: n, invertibile: false, passi: passi, colonna: c, finale: mclone(X), rango: C.rank(a) };
  if (piv !== c) { var tmp = X[piv]; X[piv] = X[c]; X[c] = tmp; registra({ op: 'scambia', i: c, j: piv }, matS(n, c, piv)); }
  var pv = X[c][c];
  if (!C.eq(pv, C.ONE)) { var k = C.div(C.ONE, pv); X[c] = X[c].map(function (x) { return C.mul(k, x); }); registra({ op: 'scala', i: c, k: k }, matT(n, c, c, C.sub(k, C.ONE))); }
  for (i = 0; i < n; i++) if (i !== c && !C.isZ(X[i][c])) {
   var f = C.neg(X[i][c]); X[i] = X[i].map(function (x, j) { return C.add(x, C.mul(f, X[c][j])); }); registra({ op: 'somma', i: i, j: c, k: f }, matT(n, i, c, f));
  }
 }
 return { n: n, invertibile: true, passi: passi, finale: mclone(X), inv: X.map(function (r) { return r.slice(n); }), rango: n };
}
function inversa(a) { var P = passiInversa(a); return P.invertibile ? P.inv : null; }
/* cambiamento di base in Rⁿ (E = base canonica): b = vettori di F in colonna, b⁻¹, [x]_F e m_F,F(A) = b⁻¹·a·b */
function cambioBase(a, F) {
 var b = colonne(F), bi = inversa(b);
 if (!bi) return { err: 'F non è una base' };
 return { b: b, binv: bi, aF: prodotto(prodotto(bi, a), b), coord: function (x) { return C.matvec(bi, x); } };
}
function diagonale(M) { return M.every(function (r, i) { return r.every(function (x, j) { return i === j || C.isZ(x); }); }); }
/* verifiche delle risposte scritte */
function verificaVettore(txt, atteso) {
 var v = leggiVett(txt, atteso.length);
 if (!v) return { ok: false, msg: 'Scrivi ' + atteso.length + ' numeri (anche frazioni), es. ' + (atteso.length === 2 ? '1 −1/2' : '1 0 −2') + '.' };
 return { ok: C.veq(v, atteso) };
}
function verificaMatrice(txt, atteso) {
 var M = leggiMatrice(txt, atteso.length, atteso[0].length);
 if (!M) return { ok: false, msg: 'Scrivi la matrice ' + atteso.length + ' × ' + atteso[0].length + ' a righe separate da ";", es. ' + (atteso[0].length === 2 ? '1 2; 3 4' : '1 0 2; 0 1 3; …') + '.' };
 return { ok: meq(M, atteso) };
}
function verificaNumero(txt, atteso) {
 var x = C.parseQ(String(txt).trim().replace(/[−–]/g, '-'));
 if (!x) return { ok: false, msg: 'Scrivi un numero (anche una frazione).' };
 return { ok: C.eq(x, atteso) };
}
function strMat(M) { return '[' + M.map(function (r) { return '[' + r.map(fq).join(', ') + ']'; }).join(', ') + ']'; }
function strTaglia(T) { return T ? T[0] + ' × ' + T[1] : 'non definito'; }

/* ---------- generatori di esercizi ---------- */
function rmat(s, t, a, b) { var M = []; for (var i = 0; i < s; i++) { M.push([]); for (var j = 0; j < t; j++) M[i].push(C.Q(rnd(a, b))); } return M; }
function piccola(M, k) { return M.every(function (r) { return r.every(function (x) { return Math.abs(C.toNum(x)) <= k; }); }); }
function det2(M) { return C.sub(C.mul(M[0][0], M[1][1]), C.mul(M[0][1], M[1][0])); }
/* matrice intera n × n con inversa intera (determinante ±1): prodotto di matrici elementari intere */
function unimodulare(n, k) {
 for (var tent = 0; tent < 500; tent++) {
  var M = identita(n);
  for (var s = 0; s < 3 * n; s++) { var i = rnd(0, n - 1), j = rnd(0, n - 1); if (i === j) { if (Math.random() < 0.15) M = prodotto(matS(n, i, (i + 1) % n), M); continue; } M = prodotto(matT(n, i, j, rnd(-2, 2)), M); }
  if (piccola(M, k || 4) && piccola(inversa(M), 6) && M.every(function (r) { return r.some(function (x) { return !C.isZ(x); }); }) && !diagonale(M)) return M;
 }
 return matT(n, 0, 1, 1);
}
function genProdotto(tipo) {
 var e = { tipo: tipo };
 if (tipo === 'pent') {
  var s = rnd(2, 3), t = rnd(2, 3), u = rnd(2, 3); e.a = rmat(s, t, -3, 4); e.b = rmat(t, u, -3, 4); e.i = rnd(0, s - 1); e.k = rnd(0, u - 1);
  var en = entrata(e.a, e.b, e.i, e.k); e.forma = 'numero'; e.atteso = en.somma; e.tool = 'pent'; e.ph = 'es. −3';
  e.testo = 'Quanto vale l\'entrata (' + (e.i + 1) + ', ' + (e.k + 1) + ') di ab (riga ' + (e.i + 1) + ', colonna ' + (e.k + 1) + ')? a = ' + strMat(e.a) + ', b = ' + strMat(e.b) + ' (righe).';
  e.sol = 'riga ' + (e.i + 1) + ' di a per colonna ' + (e.k + 1) + ' di b: ' + en.testo + '.';
 } else if (tipo === 'pmat') {
  var forme = [[2, 2, 2], [2, 3, 2], [3, 2, 3], [2, 2, 3]], f = pick(forme); e.a = rmat(f[0], f[1], -2, 3); e.b = rmat(f[1], f[2], -2, 3);
  e.forma = 'matrice'; e.atteso = prodotto(e.a, e.b); e.tool = 'pmat'; e.ph = f[2] === 2 ? 'es. 1 2; 3 4' : 'es. 1 2 0; 3 4 1';
  e.testo = 'Calcola ab (' + f[0] + ' × ' + f[2] + ') e scrivila a righe separate da ";". a = ' + strMat(e.a) + ', b = ' + strMat(e.b) + '.';
  e.sol = 'ab = ' + strMat(e.atteso) + ': l\'entrata (i, k) è la riga i di a per la colonna k di b.';
 } else if (tipo === 'pdef') {
  var dims; do { dims = [rnd(1, 4), rnd(1, 4), rnd(1, 4), rnd(1, 4)]; } while (dims[1] !== dims[2] && Math.random() < 0.5);
  var s1 = dims[0], t1 = dims[1], t2 = dims[2], u1 = dims[3], ab = taglia(s1, t1, t2, u1), ba = taglia(t2, u1, s1, t1);
  var frase = function (x, y) { return 'ab: ' + strTaglia(x) + '; ba: ' + strTaglia(y); };
  var giusta = frase(ab, ba), cand = [giusta, frase([t1, t2], [u1, s1]), frase(ab ? null : [s1, u1], ba ? null : [t2, t1]), frase([s1, t2], [u1, t1]), frase(ba, ab), frase([t1, u1], [s1, t2])];
  var opz = []; cand.forEach(function (c) { if (opz.indexOf(c) < 0) opz.push(c); }); opz = [giusta].concat(mescola(opz.slice(1)).slice(0, 3)); opz = mescola(opz);
  e.opz = opz; e.ok = opz.indexOf(giusta); e.tool = 'pdef'; e.dims = dims;
  e.testo = 'a ha taglia ' + s1 + ' × ' + t1 + ', b ha taglia ' + t2 + ' × ' + u1 + '. Quali prodotti sono definiti, e di che taglia?';
  e.sol = 'ab è definito se le colonne di a (' + t1 + ') sono quante le righe di b (' + t2 + ')' + (ab ? ': taglia ' + strTaglia(ab) : ': no') + '; ba se le colonne di b (' + u1 + ') sono quante le righe di a (' + s1 + ')' + (ba ? ': taglia ' + strTaglia(ba) : ': no') + '.';
 } else { // pcomm
  e.a = rmat(2, 2, -2, 3); var comm = Math.random() < 0.45;
  if (comm) { var al = rnd(-2, 2), be = pick([-1, 1, 2]); e.b = e.a.map(function (r, i) { return r.map(function (x, j) { return C.add(C.mul(C.Q(be), x), C.Q(i === j ? al : 0)); }); }); }
  else e.b = rmat(2, 2, -2, 3);
  var AB = prodotto(e.a, e.b), BA = prodotto(e.b, e.a), uguali = meq(AB, BA);
  e.opz = ['Sì, ab = ba', 'No, ab ≠ ba']; e.ok = uguali ? 0 : 1; e.tool = 'pcomm';
  e.testo = 'a = ' + strMat(e.a) + ', b = ' + strMat(e.b) + '. Commutano (ab = ba)?';
  e.sol = 'ab = ' + strMat(AB) + ', ba = ' + strMat(BA) + (uguali ? ': uguali' + (comm ? ' (qui b = ' + (be === 1 ? '' : be + '·') + 'a' + (al ? (al > 0 ? ' + ' : ' − ') + Math.abs(al) + '·I' : '') + ', e a commuta con le proprie combinazioni con I)' : '') : ': diverse, il prodotto di matrici in generale non è commutativo') + '.';
 }
 return e;
}
function genInversa(tipo) {
 var e = { tipo: tipo }, n;
 if (tipo === 'iinv') {
  n = Math.random() < 0.5 ? 2 : 3; var a;
  if (n === 2) { do { a = rmat(2, 2, -3, 4); } while (C.isZ(det2(a)) || Math.abs(C.toNum(det2(a))) > 4); }
  else a = unimodulare(3, 3);
  e.a = a; e.forma = 'matrice'; e.atteso = inversa(a); e.tool = 'iinv'; e.ph = n === 2 ? 'es. 3 −2; −1 1' : 'es. 1 0 2; …';
  e.testo = 'Calcola a⁻¹ con (a | I) → (I | a⁻¹) e scrivila a righe. a = ' + strMat(a) + '.';
  e.sol = 'a⁻¹ = ' + strMat(e.atteso) + ' (controllo: a·a⁻¹ = I). Passi: ' + passiInversa(a).passi.map(function (p) { return p.testo; }).join(', ') + '.';
 } else if (tipo === 'iesiste') {
  n = 3; var sing = Math.random() < 0.5, M;
  if (sing) { var r1 = rmat(1, 3, -3, 3)[0], r2 = rmat(1, 3, -3, 3)[0], al = rnd(-2, 2), be = pick([-1, 1, 2]); var r3 = r1.map(function (x, j) { return C.add(C.mul(C.Q(al), x), C.mul(C.Q(be), r2[j])); }); M = mescola([r1, r2, r3]); }
  else M = unimodulare(3, 4);
  var P = passiInversa(M); e.a = M; e.opz = ['Sì, è invertibile', 'No, non è invertibile']; e.ok = P.invertibile ? 0 : 1; e.tool = 'iesiste';
  e.testo = 'a = ' + strMat(M) + '. È invertibile? (Prova a ridurre (a | I) a mente o su carta.)';
  e.sol = P.invertibile ? 'Sì: Gauss arriva a I a sinistra, a⁻¹ = ' + strMat(P.inv) + '.' : 'No: il rango è ' + C.rank(M) + ' < 3 (una riga è combinazione delle altre), quindi Gauss lascia una colonna senza pivot e x ↦ ax non è iniettiva.';
 } else { // ielem
  n = 3; var op = pick(['somma', 'somma', 'scala', 'scambia']), i = rnd(0, 2), j = (i + rnd(1, 2)) % 3, p;
  if (op === 'somma') p = { op: op, i: i, j: j, k: C.Q(pick([-3, -2, -1, 2, 3, '1/2'])) };
  else if (op === 'scala') p = { op: op, i: i, k: C.Q(pick([2, 3, -1, '1/2', '-1/3'])) };
  else p = { op: op, i: Math.min(i, j), j: Math.max(i, j) };
  var E = op === 'scambia' ? matS(3, p.i, p.j) : op === 'scala' ? matT(3, p.i, p.i, C.sub(p.k, C.ONE)) : matT(3, p.i, p.j, p.k);
  e.forma = 'matrice'; e.atteso = E; e.tool = 'ielem'; e.ph = 'es. 1 0 0; 0 1 0; 0 0 1'; e.op = p;
  e.testo = 'Quale matrice 3 × 3, moltiplicata A SINISTRA di una matrice con 3 righe, fa ' + testoOp(p) + '? Scrivila a righe.';
  e.sol = (op === 'scambia' ? nomeS(p.i, p.j) + ' = I − E' + ped(p.i + 1) + ped(p.i + 1) + ' − E' + ped(p.j + 1) + ped(p.j + 1) + ' + E' + ped(p.i + 1) + ped(p.j + 1) + ' + E' + ped(p.j + 1) + ped(p.i + 1) :
   op === 'scala' ? nomeT(p.i, p.i, C.sub(p.k, C.ONE)) + ' (nelle note Tᵢᵢ(λ) moltiplica la riga per λ + 1)' : nomeT(p.i, p.j, p.k) + ' = I + (' + fq(p.k) + ')·E' + ped(p.i + 1) + ped(p.j + 1)) + ' = ' + strMat(E) + '. Trucco: è la matrice identità a cui hai fatto la stessa operazione.';
 }
 return e;
}
function genCambio(tipo) {
 var e = { tipo: tipo }, F, a, x, R;
 for (var k = 0; k < 2000; k++) {
  var b = unimodulare(2, 3); F = [[b[0][0], b[1][0]], [b[0][1], b[1][1]]];
  a = rmat(2, 2, -2, 3); x = rmat(1, 2, -3, 3)[0];
  if (C.isNull(x) || C.rank(a) < 1) continue;
  R = cambioBase(a, F); if (R.err) continue;
  if (!piccola(R.aF, 6) || !piccola([R.coord(x)], 5) || meq(R.aF, a)) continue;
  break;
 }
 e.F = F; e.a = a; e.x = x; e.R = R;
 var dF = 'F = (' + F.map(fv).join(', ') + ')';
 if (tipo === 'cb') {
  e.forma = 'matrice'; e.atteso = R.b; e.tool = 'cb'; e.ph = 'es. 1 2; 0 1';
  e.testo = 'E = base canonica, ' + dF + '. Scrivi a righe la matrice b di cambiamento di base dalla base E alla base F (quella con [x]_E = b·[x]_F).';
  e.sol = 'b ha in colonna le coordinate di f₁ e f₂ nella base E, cioè f₁ e f₂ stessi: b = ' + strMat(R.b) + '.';
 } else if (tipo === 'cxf') {
  e.forma = 'vettore'; e.atteso = R.coord(x); e.tool = 'cxf'; e.ph = 'es. 2 −1';
  e.testo = 'E = base canonica, ' + dF + '. Quali sono le coordinate di x = ' + fv(x) + ' nella base F?';
  e.sol = '[x]_F = b⁻¹·[x]_E con b⁻¹ = ' + strMat(R.binv) + ': ' + fv(e.atteso) + '. Controllo: ' + fq(e.atteso[0]) + '·f₁ + ' + fq(e.atteso[1]) + '·f₂ = ' + fv(x) + '.';
 } else { // caf
  e.forma = 'matrice'; e.atteso = R.aF; e.tool = 'caf'; e.ph = 'es. 2 0; 1 3';
  e.testo = 'A(v) = av con a = ' + strMat(a) + ', ' + dF + '. Scrivi a righe m_F,F(A).';
  e.sol = 'm_F,F(A) = b⁻¹·a·b = ' + strMat(R.binv) + '·' + strMat(a) + '·' + strMat(R.b) + ' = ' + strMat(R.aF) + '. In colonna ci sono le coordinate in F di A(f₁) = ' + fv(C.matvec(a, F[0])) + ' e A(f₂) = ' + fv(C.matvec(a, F[1])) + '.';
 }
 e.sol = e.sol.replace(/\+ −/g, '− ');
 return e;
}

/* ================= interfaccia ================= */
function h(tag, attrs, kids) {
 var e = document.createElement(tag), k;
 for (k in attrs || {}) { if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k.slice(0, 2) === 'on') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); }
 (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
 return e;
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var CSS = '.av7{color:var(--tx)}.av7 .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:14px}' +
 '.av7 .pan{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:14px;min-width:0}.av7 h3{color:var(--hd,#9fb4ff);font-size:15px;margin:0 0 8px}' +
 '.av7 canvas{background:#0b1020;border-radius:10px;width:100%;aspect-ratio:5/4;display:block}.av7 .nt{font-size:13px;color:var(--mu);line-height:1.45;margin:6px 0 0}' +
 '.av7 .eb{background:#222b4d;color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:6px 11px;margin:2px;cursor:pointer;font:inherit;font-size:14px}.av7 .eb:hover{border-color:var(--hd,#9fb4ff)}' +
 '.av7 .eb.on{background:#33406e;border-color:var(--hd,#9fb4ff)}.av7 .eb.prim{background:var(--ac);border-color:var(--ac);color:#fff}.av7 .eb:disabled{opacity:.45;cursor:default}' +
 '.av7 .kv{display:grid;grid-template-columns:auto minmax(0,1fr);gap:5px 12px;font-size:15px}.av7 .kv span{overflow-wrap:anywhere}.av7 .kv b{color:var(--mu);font-weight:600}' +
 '.av7 input[type=text]{font:inherit;font-size:15px;padding:6px 8px;width:120px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd);min-width:0}.av7 select{font:inherit;padding:6px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd);max-width:100%}' +
 '.av7 .riga{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}.av7 .riga label{font-size:14px;color:var(--mu)}.av7 .qbox{background:#0f1730;border:1px solid var(--bd);border-radius:12px;padding:12px;margin-top:8px}' +
 '.av7 .fbk{font-weight:700;margin:8px 0 4px}.av7 .fbk.si{color:var(--ok)}.av7 .fbk.no{color:var(--rv)}.av7 .veil{filter:blur(7px);pointer-events:none;user-select:none}.av7 .err{color:var(--rv);font-size:13px}' +
 '.av7 table.mx{border-collapse:separate;border-spacing:0;margin:6px 0;font-size:16px}.av7 table.mx td{padding:3px 7px;text-align:center}' +
 '.av7 table.mx td.lb{border-left:2px solid var(--tx);border-top:2px solid var(--tx);border-bottom:2px solid var(--tx);padding:0;min-width:6px;width:6px}.av7 table.mx td.rb{border-right:2px solid var(--tx);border-top:2px solid var(--tx);border-bottom:2px solid var(--tx);padding:0;min-width:6px;width:6px}' +
 '.av7 table.mx td.sep{border-left:2px dashed var(--mu)}.av7 table.mx td.hr{background:rgba(255,154,60,.22);border-radius:4px}.av7 table.mx td.hc{background:rgba(77,212,255,.22);border-radius:4px}.av7 table.mx td.hx{background:rgba(255,210,74,.35);border-radius:4px;font-weight:700}' +
 '.av7 table.mx td.cl{cursor:pointer;min-width:30px;height:30px}.av7 table.mx td.cl:hover{outline:1px solid var(--hd,#9fb4ff);border-radius:4px}.av7 table.mx td.pv1{color:#51cf66;font-weight:700}' +
 '.av7 .mxin input[type=text]{width:52px;text-align:center}.av7 .leg{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin-right:4px}' +
 '.av7 .vrow input[type=text]{width:110px}.av7 .mxs{display:flex;flex-wrap:wrap;gap:14px;align-items:center}.av7 .mxs .cap{font-size:13px;color:var(--mu)}.av7 .op{font-size:22px;color:var(--mu)}' +
 '.av7 .passi{max-height:260px;overflow:auto;font-size:14px;margin-top:6px}.av7 .passi div{padding:3px 6px;border-radius:6px}.av7 .passi div.cur{background:#33406e}.av7 .passi div.fut{color:var(--mu)}' +
 '@media (min-width:1000px){.av7 .grid{grid-template-columns:minmax(0,3fr) minmax(320px,2fr)}}';
var COLE = ['#ff9a3c', '#4dd4ff'], COLF = ['#ff6b9d', '#9ae6b4'], COLX = '#ffd24a', COLQ = 'rgba(255,210,74,0.18)';

function pannelloDomanda(qbox, st, e, onEsito, ridisegna, verifica) {
 qbox.innerHTML = '';
 if (!e) { qbox.appendChild(h('div', { class: 'nt', text: 'Scegli un tipo di domanda. Finché non rispondi, i dati restano coperti.' })); return; }
 qbox.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px', text: e.testo }));
 function chiudi(ok) { st.esito = { ok: ok }; onEsito(ok); ridisegna(); }
 if (e.opz) {
  var r = h('div', {});
  e.opz.forEach(function (o, i) {
   var b = h('button', { class: 'eb', text: o, onclick: function () { if (st.esito) return; st.scelta = i; chiudi(i === e.ok); } });
   if (st.esito) { if (i === e.ok) b.style.cssText = 'background:var(--ok);color:#06281a;border-color:var(--ok)'; else if (i === st.scelta) b.style.cssText = 'background:var(--rv);color:#2b1400;border-color:var(--rv)'; }
   r.appendChild(b);
  });
  qbox.appendChild(r);
 }
 if (e.forma && !st.esito) {
  var in1 = h('input', { type: 'text', placeholder: e.ph || '', style: 'flex:1;min-width:180px' }), msg = h('div', { class: 'err' });
  var bv = h('button', { class: 'eb prim', text: 'Verifica', onclick: function () {
   if (st.esito) return; var v = verifica(e, in1.value);
   if (v.msg && !v.ok) { msg.textContent = v.msg; return; }
   st.ultimaRisposta = in1.value; chiudi(v.ok);
  } });
  in1.onkeydown = function (ev) { if (ev.key === 'Enter') bv.onclick(); };
  qbox.appendChild(h('div', { class: 'riga' }, [in1, bv])); qbox.appendChild(msg);
 } else if (e.forma && st.ultimaRisposta) qbox.appendChild(h('div', { class: 'nt', text: 'Tua risposta: ' + st.ultimaRisposta }));
 if (st.esito) {
  qbox.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto' : '❌ Non è giusto' }));
  if (e.sol) qbox.appendChild(h('div', { class: 'nt', text: 'Soluzione: ' + e.sol }));
 } else qbox.appendChild(h('button', { class: 'eb', text: 'Mostra la soluzione', onclick: function () { if (!st.esito) { st.ultimaRisposta = ''; chiudi(false); } } }));
}
function piedeDomanda(qbox, st, nuova, esci) {
 if (!st.ex) return;
 qbox.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altra domanda', onclick: function () { nuova(st.ex.tipo); } }), h('button', { class: 'eb', text: 'Esci dalle domande', onclick: esci }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Sessione: ' + st.punti.ok + '/' + st.punti.tot : '' })]));
}
function verificaDomanda(e, txt) { return e.forma === 'matrice' ? verificaMatrice(txt, e.atteso) : e.forma === 'vettore' ? verificaVettore(txt, e.atteso) : verificaNumero(txt, e.atteso); }
function F3(v) { var o = v.map(function (x) { return typeof x === 'number' ? x : C.toNum(x); }); while (o.length < 3) o.push(0); return o; }
function kvHtml(r) { return r.map(function (z) { return '<b>' + esc(z[0]) + '</b><span>' + esc(z[1]) + '</span>'; }).join(''); }
function strVett(v) { return v.map(fq).join(' '); }
/* tabella HTML di una matrice. op: { cls(i, j) → classe, click(i, j), sep: indice di colonna con la barra (a | I) } */
function tabMat(M, op) {
 op = op || {}; var t = h('table', { class: 'mx' });
 M.forEach(function (riga, i) {
  var tr = h('tr', {}); if (i === 0) tr.appendChild(h('td', { class: 'lb', rowspan: M.length }));
  riga.forEach(function (x, j) {
   var cl = (op.cls ? op.cls(i, j) : '') + (op.sep === j ? ' sep' : '') + (op.click ? ' cl' : '');
   var td = h('td', { class: cl, text: fq(x) }); if (op.click) { td.onclick = function () { op.click(i, j); }; td.setAttribute('data-premi', 'riga ' + (i + 1) + ', colonna ' + (j + 1) + ': ' + fq(x)); } tr.appendChild(td);
  });
  if (i === 0) tr.appendChild(h('td', { class: 'rb', rowspan: M.length })); t.appendChild(tr);
 });
 return t;
}
/* editor di una matrice s × t: valori testuali in st[key] (array 4 × 4) */
function editorMatrice(cont, s, t, valori, disab, onCambio) {
 cont.innerHTML = ''; var tab = h('table', { class: 'mx' });
 for (var i = 0; i < s; i++) {
  var tr = h('tr', {}); if (i === 0) tr.appendChild(h('td', { class: 'lb', rowspan: s }));
  for (var j = 0; j < t; j++) (function (i, j) { var inp = h('input', { type: 'text', value: valori[i][j] }); inp.disabled = disab; inp.onchange = function () { valori[i][j] = inp.value.trim(); onCambio(); }; tr.appendChild(h('td', {}, [inp])); })(i, j);
  if (i === 0) tr.appendChild(h('td', { class: 'rb', rowspan: s })); tab.appendChild(tr);
 }
 cont.appendChild(tab);
}
function leggiValori(valori, s, t) {
 var M = []; for (var i = 0; i < s; i++) { var r = []; for (var j = 0; j < t; j++) { var x = C.parseQ(String(valori[i][j]).replace(/[−–]/g, '-')); if (!x) return null; r.push(x); } M.push(r); } return M;
}
function scriviValori(valori, M) { for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) valori[i][j] = M[i] && M[i][j] !== undefined ? fq(M[i][j]).replace(/−/g, '-') : (i === j ? '1' : '0'); }
function valoriDa(righe) { var v = [['1', '0', '0', '0'], ['0', '1', '0', '0'], ['0', '0', '1', '0'], ['0', '0', '0', '1']]; righe.forEach(function (r, i) { r.split(/\s+/).forEach(function (x, j) { v[i][j] = x; }); }); return v; }
/* griglia deformata: rette k·c2 + λ·c1 e k·c1 + λ·c2 (k intero); c1, c2 = immagini di e₁, e₂ (in virgola mobile, solo disegno) */
function griglia(D, vw, c1, c2, col, kmax) {
 var E = g.AlgVista3D._geo.estensione(vw.W.L, vw.W.zoom), n1 = Math.hypot(c1[0], c1[1]), n2 = Math.hypot(c2[0], c2[1]);
 [[c1, c2, n1], [c2, c1, n2]].forEach(function (z) {
  if (z[2] < 1e-9) return;
  for (var k = -(kmax || 40); k <= (kmax || 40); k++) {
   var s = g.AlgVista3D._geo.tagliaRetta([k * z[1][0], k * z[1][1], 0], [z[0][0], z[0][1], 0], E);
   if (s) D.segmento(s[0], s[1], col, k === 0 ? 1.6 : 0.9);
  }
 });
}
function lerpM(A, B, u) { return [[A[0][0] + (B[0][0] - A[0][0]) * u, A[0][1] + (B[0][1] - A[0][1]) * u], [A[1][0] + (B[1][0] - A[1][0]) * u, A[1][1] + (B[1][1] - A[1][1]) * u]]; }
function numM(M) { return M.map(function (r) { return r.map(C.toNum); }); }
function mv2(M, v) { return [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1], 0]; }
/* animazione di un parametro st[campo] verso un valore, ~0,6 s */
function anima(st, campo, verso, ridisegna, fine) {
 var da = st[campo], t0 = null, raf = g.requestAnimationFrame || function (f) { return setTimeout(function () { f(Date.now()); }, 16); };
 st.animaId = (st.animaId || 0) + 1; var id = st.animaId;
 function passo(ts) { if (id !== st.animaId) return; if (t0 === null) t0 = ts; var u = Math.min(1, (ts - t0) / 600); st[campo] = da + (verso - da) * (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)); ridisegna(); if (u < 1) raf(passo); else if (fine) fine(); }
 raf(passo);
}

/* ======== V11a · Composizione = prodotto di matrici ======== */
var PRESET_PROD = [
 ['q8', 'Appunti, Es. 11.4: ab = b, ba = 0', ['1 0', '0 0'], ['0 1', '0 0']],
 ['rot', 'Rotazione di 90° per sé stessa = rotazione di 180°', ['0 -1', '1 0'], ['0 -1', '1 0']],
 ['q7', 'Domanda breve 7: a destra di una permutazione si scambiano le colonne', ['1 2', '3 4'], ['0 1', '1 0']],
 ['s114a', 'Scheda 11, es. 4 (a): ab ≠ ba', ['1 1', '0 1'], ['1 0', '1 1']],
 ['s114b', 'Scheda 11, es. 4 (b): due diagonali commutano', ['1 0', '0 2'], ['3 0', '0 1']],
 ['s114d', 'Scheda 11, es. 4 (d): ab = ba = 0', ['1 0', '0 0'], ['0 0', '0 1']],
 ['m92', 'Maffei 9.2: A·D (2 × 2 per 2 × 3)', ['1 1', '0 1'], ['1 2 3', '4 5 6']],
 ['n51', 'Maffei 9.2 (7): H·G, diagonale a sinistra', ['2 0 0', '0 3 0', '0 0 -1'], ['1 2 3', '4 5 0', '7 0 1']],
 ['comp', 'Compitino 18/02/2026, es. 1 (4): m_B,B(φ)·m_B,B(φ)', ['0 1 2', '1 -1 2', '0 2 0'], ['0 1 2', '1 -1 2', '0 2 0']]
];
function toolProdotto(el, opts) {
 var st = { s: 2, t: 2, u: 2, A: valoriDa(['1 1', '0 1']), B: valoriDa(['1 0', '1 1']), ordine: 'ab', fase: 0, sel: null, ex: null, n: 0, punti: { ok: 0, tot: 0 } };
 var root = h('div', { class: 'av7' }); root.appendChild(h('style', { text: CSS }));
 var cv = h('canvas', {}), ain = h('div', { class: 'mxin' }), bin = h('div', { class: 'mxin' }), ierr = h('div', { class: 'err' }), psel = h('select', {});
 function selTaglia(campo) { var s = h('select', {}); [1, 2, 3, 4].forEach(function (k) { s.appendChild(h('option', { value: k, text: k })); }); s.value = st[campo]; s.onchange = function () { st[campo] = +s.value; esci(true); costruisci(); upd(); }; return s; }
 var sS = selTaglia('s'), sT = selTaglia('t'), sU = selTaglia('u');
 psel.onchange = function () { var P = PRESET_PROD.filter(function (x) { return x[0] === psel.value; })[0]; if (!P) return; st.A = valoriDa(P[2]); st.B = valoriDa(P[3]); st.s = P[2].length; st.t = P[2][0].split(/\s+/).length; st.u = P[3][0].split(/\s+/).length; st.sel = null; st.fase = 0; esci(true); costruisci(); upd(); };
 var bOrd = h('button', { class: 'eb', onclick: function () { st.ordine = st.ordine === 'ab' ? 'ba' : 'ab'; st.fase = 0; aggiornaOrd(); upd(); } });
 function aggiornaOrd() { bOrd.textContent = st.ordine === 'ab' ? 'Ordine: prima b, poi a (ab)' : 'Ordine: prima a, poi b (ba)'; }
 var bFasi = [0, 1, 2].map(function (k) { return h('button', { class: 'eb', onclick: function () { anima(st, 'fase', k, function () { vw.ridisegna(); }); } }); });
 var bAnim = h('button', { class: 'eb prim', text: '▶ Anima', onclick: function () { st.fase = 0; anima(st, 'fase', 1, function () { vw.ridisegna(); }, function () { setTimeout(function () { anima(st, 'fase', 2, function () { vw.ridisegna(); }); }, 350); }); } });
 var kv = h('div', { class: 'kv' }), mats = h('div', { class: 'mxs' }), dett = h('div', { class: 'nt' }), dati = h('div', {}, [mats, dett, kv]), qbox = h('div', { class: 'qbox' });
 var tipi = [['pent', 'Un\'entrata'], ['pmat', 'Tutto il prodotto'], ['pdef', 'Si può moltiplicare?'], ['pcomm', 'Commutano?']];
 var nota = h('p', { class: 'nt' });
 var left = h('div', { class: 'pan' }, [h('h3', { text: 'Composizione = prodotto di matrici' }), cv, h('div', { class: 'riga' }, [bAnim].concat(bFasi)), h('div', { class: 'riga' }, [bOrd]), nota,
  h('div', { class: 'riga' }, [psel]),
  h('div', { class: 'riga' }, [h('label', { text: 'a:' }), sS, h('label', { text: '×' }), sT, h('label', { text: '   b:' }), h('span', { class: 'nt', text: '(righe = colonne di a) ×' }), sU]),
  h('div', { class: 'mxs' }, [h('div', {}, [h('div', { class: 'nt', text: 'a' }), ain]), h('div', {}, [h('div', { class: 'nt', text: 'b' }), bin])]), ierr]);
 var right = h('div', { class: 'pan' }, [h('h3', { text: 'Dati (esatti)' }), dati, h('h3', { text: '★ Prevedi e verifica', style: 'margin-top:14px' }),
  h('div', {}, tipi.map(function (x) { return h('button', { class: 'eb', text: x[1], onclick: function () { nuova(x[0]); } }); })), qbox]);
 root.appendChild(h('div', { class: 'grid' }, [left, right])); el.appendChild(root);
 var vw = g.AlgVista3D.crea(cv, { L: 4, dim: 2 });
 function aperta() { return !!(st.ex && !st.esito); }
 function esci(silenzioso) { st.ex = null; st.esito = null; if (silenzioso !== true) { costruisci(); upd(); } }
 function leggi() { if (st.ex && st.ex.a && st.ex.b) return [st.ex.a, st.ex.b]; return [leggiValori(st.A, st.s, st.t), leggiValori(st.B, st.t, st.u)]; }
 function costruisci() {
  psel.innerHTML = ''; psel.appendChild(h('option', { value: '', text: 'Esempi degli appunti, della scheda e di Maffei…' })); PRESET_PROD.forEach(function (x) { psel.appendChild(h('option', { value: x[0], text: x[1] })); });
  psel.disabled = aperta(); sS.value = st.s; sT.value = st.t; sU.value = st.u; [sS, sT, sU].forEach(function (x) { x.disabled = aperta(); });
  editorMatrice(ain, st.s, st.t, st.A, aperta(), function () { st.sel = null; upd(); });
  editorMatrice(bin, st.t, st.u, st.B, aperta(), function () { st.sel = null; upd(); });
  aggiornaOrd();
 }
 vw.disegna(function (D) {
  var ab = leggi(), a = ab[0], b = ab[1];
  if (!a || !b || a.length !== 2 || a[0].length !== 2 || b[0].length !== 2) { D.schermo(14, 24, 'Il disegno c\'è quando a e b sono tutte e due 2 × 2.', '#9aa6c8'); return; }
  var primo = numM(st.ordine === 'ab' ? b : a), secondo = numM(st.ordine === 'ab' ? a : b), Id = [[1, 0], [0, 1]], tot = [[0, 0], [0, 0]];
  for (var i = 0; i < 2; i++) for (var j = 0; j < 2; j++) tot[i][j] = secondo[i][0] * primo[0][j] + secondo[i][1] * primo[1][j];
  var f = st.fase, Mt = f <= 1 ? lerpM(Id, primo, f) : lerpM(primo, tot, f - 1);
  var c1 = mv2(Mt, [1, 0]), c2 = mv2(Mt, [0, 1]);
  griglia(D, vw, c1, c2, 'rgba(192,132,252,0.35)');
  D.poligono([[0, 0, 0], c1, [c1[0] + c2[0], c1[1] + c2[1], 0], c2], COLQ, COLX);
  D.vettore([0, 0, 0], c1, COLE[0], f < 0.01 ? 'e₁' : '', 3); D.vettore([0, 0, 0], c2, COLE[1], f < 0.01 ? 'e₂' : '', 3);
  if (f > 1.99) { var nomi = st.ordine === 'ab' ? ['ab', 'a(b(e'] : ['ba', 'b(a(e']; D.schermo(14, 24, 'colonne di ' + nomi[0] + ' = ' + nomi[1] + '₁)) e ' + nomi[1] + '₂))', '#ffd24a'); }
  else if (f > 0.99 && f < 1.01) D.schermo(14, 24, 'dopo ' + (st.ordine === 'ab' ? 'b' : 'a') + ': colonne di ' + (st.ordine === 'ab' ? 'b' : 'a'), '#ffd24a');
 });
 function upd() {
  var ab = leggi(), a = ab[0], b = ab[1]; ierr.textContent = a && b ? '' : 'Scrivi numeri (anche frazioni) in tutte le caselle.';
  bFasi[0].textContent = 'quadrato'; bFasi[1].textContent = st.ordine === 'ab' ? 'dopo b' : 'dopo a'; bFasi[2].textContent = st.ordine === 'ab' ? 'dopo a ∘ b' : 'dopo b ∘ a';
  nota.textContent = 'Il quadrato giallo (lati e₁, e₂) e la griglia si deformano ' + (st.ordine === 'ab' ? 'prima con b e poi con a: alla fine i lati sono le colonne di ab, la matrice di A ∘ B (prima B, poi A).' : 'prima con a e poi con b: alla fine i lati sono le colonne di ba, la matrice di B ∘ A.') + ' Cambia l\'ordine per vedere quando ab ≠ ba.';
  mats.innerHTML = ''; kv.innerHTML = ''; dett.textContent = ''; var r = [];
  if (a && b) {
   var P = prodotto(a, b), Q2 = prodotto(b, a), sel = st.sel;
   var hi = function (tipo) { return function (i, j) { if (!sel) return ''; if (tipo === 'a' && i === sel[0]) return 'hr'; if (tipo === 'b' && j === sel[1]) return 'hc'; if (tipo === 'p' && i === sel[0] && j === sel[1]) return 'hx'; return ''; }; };
   mats.appendChild(h('div', {}, [h('div', { class: 'cap', text: 'a (' + a.length + ' × ' + a[0].length + ')' }), tabMat(a, { cls: hi('a') })]));
   mats.appendChild(h('div', { class: 'op', text: '·' }));
   mats.appendChild(h('div', {}, [h('div', { class: 'cap', text: 'b (' + b.length + ' × ' + b[0].length + ')' }), tabMat(b, { cls: hi('b') })]));
   if (P) {
    mats.appendChild(h('div', { class: 'op', text: '=' }));
    mats.appendChild(h('div', {}, [h('div', { class: 'cap', text: 'ab (' + P.length + ' × ' + P[0].length + ') · tocca un\'entrata' }), tabMat(P, { cls: hi('p'), click: aperta() ? null : function (i, k) { st.sel = [i, k]; upd(); } })]));
    if (sel && sel[0] < P.length && sel[1] < P[0].length) dett.textContent = 'Entrata (' + (sel[0] + 1) + ', ' + (sel[1] + 1) + '): riga ' + (sel[0] + 1) + ' di a per colonna ' + (sel[1] + 1) + ' di b = ' + entrata(a, b, sel[0], sel[1]).testo;
    else dett.textContent = 'Tocca un\'entrata di ab per vedere il conto riga per colonna.';
   }
   r.push(['ab', P ? 'definito: (' + a.length + ' × ' + a[0].length + ')(' + b.length + ' × ' + b[0].length + ') → ' + P.length + ' × ' + P[0].length : 'non definito: a ha ' + a[0].length + ' colonne e b ha ' + b.length + ' righe']);
   r.push(['ba', Q2 ? 'definito, ' + Q2.length + ' × ' + Q2[0].length + (P && Q2.length === P.length && Q2[0].length === P[0].length ? (meq(P, Q2) ? ': ab = ba (commutano)' : ': ab ≠ ba') + ' · ba = ' + strMat(Q2) : ' · ba = ' + strMat(Q2)) : 'non definito (b ha ' + b[0].length + ' colonne, a ha ' + a.length + ' righe)']);
   if (P && P.every(function (rr) { return rr.every(C.isZ); }) && !a.every(function (rr) { return rr.every(C.isZ); }) && !b.every(function (rr) { return rr.every(C.isZ); })) r.push(['attenzione', 'ab = 0 con a ≠ 0 e b ≠ 0: con le matrici succede']);
   r.push(['composizione', 'se B: Rᵘ → Rᵗ ha matrice b e A: Rᵗ → Rˢ ha matrice a, allora A ∘ B (prima B) ha matrice ab: m_F,D(A ∘ B) = m_F,E(A)·m_E,D(B)']);
  }
  kv.innerHTML = kvHtml(r);
  dati.classList.toggle('veil', aperta());
  pannelloDomanda(qbox, st, st.ex, esito, function () { costruisci(); upd(); }, verificaDomanda);
  piedeDomanda(qbox, st, nuova, esci);
  vw.ridisegna();
 }
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b7-' + st.ex.tool + '-' + (++st.n), ok); }
 function nuova(tp) {
  var e = genProdotto(tp); st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; st.sel = null; st.fase = 0;
  if (e.a && e.b) { st.s = e.a.length; st.t = e.a[0].length; st.u = e.b[0].length; scriviValori(st.A, e.a); scriviValori(st.B, e.b); }
  else if (e.dims) { st.s = e.dims[0]; st.t = e.dims[1]; st.u = e.dims[3]; }
  costruisci(); upd();
 }
 costruisci(); upd();
}

/* ======== V11b · Inversa con Gauss passo per passo ======== */
var PRESET_INV = [
 ['a118', 'Appunti, Es. 11.8: [[1, 2], [1, 3]]', ['1 2', '1 3']],
 ['n71', 'Note, Es. 7.1: la 3 × 3 svolta dal prof', ['1 0 2', '-2 1 1', '1 1 1']],
 ['s116a', 'Scheda 11, es. 6: la prima matrice', ['2 3 -1', '0 -1 -1', '2 1 2']],
 ['s115', 'Scheda 11, es. 5: la 4 × 4 con 1 e −1', ['1 -1 -1 -1', '-1 1 -1 -1', '-1 -1 1 -1', '-1 -1 -1 1']],
 ['s116b', 'Scheda 11, es. 6: la 4 × 4', ['3 -3 0 0', '3 2 1 2', '0 2 0 3', '-3 0 -2 0']],
 ['q16', 'Domanda breve 16: [[1, 2], [2, 4]] (non invertibile)', ['1 2', '2 4']],
 ['s112', 'Scheda 11, es. 2: la matrice di A (rango 2)', ['1 -1 2', '3 2 -1', '4 1 1']],
 ['scambio', 'Serve uno scambio: [[0, 1], [2, 3]]', ['0 1', '2 3']]
];
function toolInversa(el, opts) {
 var st = { n: 2, A: valoriDa(['1 2', '1 3']), k: 0, ex: null, nq: 0, punti: { ok: 0, tot: 0 } };
 var root = h('div', { class: 'av7' }); root.appendChild(h('style', { text: CSS }));
 var cv = h('canvas', {}), ain = h('div', { class: 'mxin' }), ierr = h('div', { class: 'err' }), psel = h('select', {}), selN = h('select', {});
 [2, 3, 4].forEach(function (k) { selN.appendChild(h('option', { value: k, text: k + ' × ' + k })); });
 selN.onchange = function () { st.n = +selN.value; st.k = 0; esci(true); costruisci(); upd(); };
 psel.onchange = function () { var P = PRESET_INV.filter(function (x) { return x[0] === psel.value; })[0]; if (!P) return; st.A = valoriDa(P[2]); st.n = P[2].length; st.k = 0; esci(true); costruisci(); upd(); };
 var bPrec = h('button', { class: 'eb', text: '◀ Indietro', onclick: function () { if (st.k > 0) { st.k--; upd(); } } });
 var bSucc = h('button', { class: 'eb prim', text: 'Passo successivo ▶', onclick: function () { st.k++; upd(); } });
 var bTutti = h('button', { class: 'eb', text: 'Tutti i passi', onclick: function () { st.k = 999; upd(); } });
 var bInizio = h('button', { class: 'eb', text: 'Ricomincia', onclick: function () { st.k = 0; upd(); } });
 var stato = h('div', { style: 'font-size:15px;margin:6px 0' }), aug = h('div', { class: 'mxs' }), elem = h('div', { class: 'mxs' }), lista = h('div', { class: 'passi' });
 var kv = h('div', { class: 'kv' }), dati = h('div', {}, [stato, aug, elem, lista, kv]), qbox = h('div', { class: 'qbox' });
 var tipi = [['iinv', 'Calcola l\'inversa'], ['iesiste', 'È invertibile?'], ['ielem', 'Matrice di un\'operazione']];
 var left = h('div', { class: 'pan' }, [h('h3', { text: 'Inversa con Gauss: (a | I) → (I | a⁻¹)' }), cv,
  h('p', { class: 'nt', text: 'Per le 2 × 2: il parallelogramma giallo ha per lati le colonne del blocco sinistro. All\'inizio sono le colonne di a; ogni passo è un prodotto a sinistra per una matrice elementare, e alla fine si torna al quadrato unitario: il prodotto di tutte le matrici elementari è a⁻¹, ed è proprio quello che si accumula nel blocco destro.' }),
  h('div', { class: 'riga' }, [psel]), h('div', { class: 'riga' }, [h('label', { text: 'taglia' }), selN]), ain, ierr]);
 var right = h('div', { class: 'pan' }, [h('h3', { text: 'Passo per passo (esatto)' }), h('div', { class: 'riga' }, [bInizio, bPrec, bSucc, bTutti]), dati, h('h3', { text: '★ Prevedi e verifica', style: 'margin-top:14px' }),
  h('div', {}, tipi.map(function (x) { return h('button', { class: 'eb', text: x[1], onclick: function () { nuova(x[0]); } }); })), qbox]);
 root.appendChild(h('div', { class: 'grid' }, [left, right])); el.appendChild(root);
 var vw = g.AlgVista3D.crea(cv, { L: 4, dim: 2 });
 function aperta() { return !!(st.ex && !st.esito); }
 function esci(silenzioso) { st.ex = null; st.esito = null; if (silenzioso !== true) { costruisci(); upd(); } }
 function leggiA() { return st.ex && st.ex.a ? st.ex.a : leggiValori(st.A, st.n, st.n); }
 function costruisci() {
  psel.innerHTML = ''; psel.appendChild(h('option', { value: '', text: 'Esempi delle note, degli appunti e della scheda…' })); PRESET_INV.forEach(function (x) { psel.appendChild(h('option', { value: x[0], text: x[1] })); });
  psel.disabled = aperta(); selN.value = st.n; selN.disabled = aperta();
  editorMatrice(ain, st.n, st.n, st.A, aperta(), function () { st.k = 0; upd(); });
 }
 function corrente() {
  var a = leggiA(); if (!a) return null; var P = passiInversa(a), k = Math.min(st.k, P.passi.length); st.k = k;
  var X = k === 0 ? a.map(function (r, i) { return r.concat(identita(a.length)[i]); }) : P.passi[k - 1].dopo;
  return { a: a, P: P, k: k, X: X };
 }
 vw.disegna(function (D) {
  var S = corrente(); if (!S || S.a.length !== 2) { D.schermo(14, 24, 'Il disegno c\'è per le matrici 2 × 2.', '#9aa6c8'); return; }
  var L = S.X.map(function (r) { return r.slice(0, 2); }), c1 = F3([L[0][0], L[1][0]]), c2 = F3([L[0][1], L[1][1]]), a = S.a;
  var o1 = F3([a[0][0], a[1][0]]), o2 = F3([a[0][1], a[1][1]]);
  D.poligono([[0, 0, 0], o1, [o1[0] + o2[0], o1[1] + o2[1], 0], o2], 'rgba(255,107,157,0.10)', 'rgba(255,107,157,0.6)');
  griglia(D, vw, c1, c2, 'rgba(192,132,252,0.3)');
  D.poligono([[0, 0, 0], c1, [c1[0] + c2[0], c1[1] + c2[1], 0], c2], COLQ, COLX);
  D.vettore([0, 0, 0], c1, COLE[0], 'colonna 1', 3); D.vettore([0, 0, 0], c2, COLE[1], 'colonna 2', 3);
  D.schermo(14, 24, S.k === 0 ? 'blocco sinistro = a (rosa: le colonne di a)' : 'dopo ' + S.k + (S.k === 1 ? ' passo' : ' passi'), '#ffd24a');
 });
 function upd() {
  var S = corrente(); ierr.textContent = S ? '' : 'Scrivi numeri (anche frazioni) in tutte le caselle.';
  aug.innerHTML = ''; elem.innerHTML = ''; lista.innerHTML = ''; kv.innerHTML = ''; stato.textContent = '';
  if (S) {
   var n = S.a.length, tot = S.P.passi.length, finito = S.k >= tot;
   bPrec.disabled = S.k === 0 || aperta(); bSucc.disabled = finito || aperta(); bTutti.disabled = finito || aperta(); bInizio.disabled = aperta();
   aug.appendChild(h('div', {}, [h('div', { class: 'cap', text: S.k === 0 ? '(a | I)' : 'dopo il passo ' + S.k }), tabMat(S.X, { sep: n, cls: function (i, j) { return finito && S.P.invertibile && j < n && i === j ? 'pv1' : ''; } })]));
   if (S.k > 0) { var p = S.P.passi[S.k - 1]; elem.appendChild(h('div', {}, [h('div', { class: 'cap', text: 'passo ' + S.k + ': ' + p.testo + ' = moltiplicare a sinistra per ' + p.nome }), tabMat(p.E)])); }
   S.P.passi.forEach(function (p, i) { lista.appendChild(h('div', { class: i + 1 === S.k ? 'cur' : i + 1 > S.k ? 'fut' : '', text: (i + 1) + '. ' + p.testo + '  →  ' + p.nome })); });
   if (!tot) lista.appendChild(h('div', { text: S.P.invertibile ? 'a è già I: nessun passo.' : 'Nessun passo possibile.' }));
   var r = [];
   if (finito) {
    if (S.P.invertibile) {
     stato.innerHTML = '<b style="color:var(--ok)">Fatto:</b> a sinistra c\'è I, quindi a destra c\'è a⁻¹.';
     r.push(['a⁻¹', strMat(S.P.inv)]);
     r.push(['controllo', 'a·a⁻¹ = ' + (meq(prodotto(S.a, S.P.inv), identita(n)) ? 'I' : '?') + ' e a⁻¹·a = ' + (meq(prodotto(S.P.inv, S.a), identita(n)) ? 'I' : '?') + ' (l\'inversa sinistra trovata è anche destra)']);
     r.push(['perché', 'blocco destro = ' + (tot ? S.P.passi.map(function (p) { return p.nome; }).reverse().join('·') : 'I') + ', il prodotto delle matrici elementari (l\'ultima a sinistra)']);
    } else {
     stato.innerHTML = '<b style="color:var(--rv)">Non invertibile:</b> la colonna ' + (S.P.colonna + 1) + ' non ha pivot (rango ' + S.P.rango + ' < ' + n + ').';
     r.push(['motivo', 'meno di ' + n + ' pivot: ax = 0 ha soluzioni non nulle, x ↦ ax non è iniettiva, quindi non esiste a⁻¹ (Prop. 11.2)']);
    }
   } else stato.textContent = 'Passo ' + S.k + ' di ' + tot + (S.P.invertibile ? '' : ' (poi Gauss si ferma)') + '. Le stesse operazioni si fanno sui due blocchi.';
   r.push(['notazione', 'Tᵢⱼ(λ) = I + λEᵢⱼ fa Lᵢ ↦ Lᵢ + λLⱼ; Tᵢᵢ(λ) moltiplica la riga i per λ + 1; Sᵢⱼ scambia le righe i e j']);
   kv.innerHTML = kvHtml(r);
  }
  dati.classList.toggle('veil', aperta());
  pannelloDomanda(qbox, st, st.ex, esito, function () { costruisci(); upd(); }, verificaDomanda);
  if (st.ex && aperta() && st.ex.tipo === 'ielem') dati.classList.remove('veil');
  piedeDomanda(qbox, st, nuova, esci);
  vw.ridisegna();
 }
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b7-' + st.ex.tool + '-' + (++st.nq), ok); }
 function nuova(tp) {
  var e = genInversa(tp); st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = '';
  if (e.a) { st.n = e.a.length; scriviValori(st.A, e.a); st.k = 0; } else { st.n = 3; st.A = valoriDa(['1 2 0', '0 1 3', '2 0 1']); st.k = 0; }
  costruisci(); upd();
 }
 costruisci(); upd();
}

/* ======== V11c · Cambiamento di base nel piano ======== */
var PRESET_CB = [
 ['s111', 'Scheda 11, es. 1: in F = {(1, 2), (1, 1)} A diventa diagonale', ['4 -1', '2 1'], ['1 2', '1 1'], '2 3'],
 ['a1110', 'Appunti, Es. 11.10: la riflessione (x, −y) in F = {(1, 1), (1, −1)}', ['1 0', '0 -1'], ['1 1', '1 -1'], '3 1'],
 ['n81', 'Note, Es. 8.1: rotazione di 90° con F = (e₂, e₁) → rotazione di −90°', ['0 -1', '1 0'], ['0 1', '1 0'], '2 1'],
 ['q20', 'Domanda breve 20: (x + y, 2y) con F = {(1, 0), (1, 1)}', ['1 1', '0 2'], ['1 0', '1 1'], '1 2'],
 ['q18', 'Domanda breve 18: coordinate di (1, 2) in F = {(2, 1), (1, 1)}', ['1 0', '0 1'], ['2 1', '1 1'], '1 2'],
 ['m1015', 'Maffei 10.15: M = [[4, 1], [−2, 1]] con F = {(1, −2), (1, −1)}', ['4 1', '-2 1'], ['1 -2', '1 -1'], '1 0']
];
function toolCambio(el, opts) {
 var st = { T: [['4', '-1'], ['2', '1']], F: [V([1, 2]), V([1, 1])], x: V([2, 3]), u: 0, ex: null, n: 0, punti: { ok: 0, tot: 0 } };
 var root = h('div', { class: 'av7' }); root.appendChild(h('style', { text: CSS }));
 var cv = h('canvas', {}), mxin = h('div', { class: 'mxin' }), vbox = h('div', {}), ierr = h('div', { class: 'err' }), psel = h('select', {});
 psel.onchange = function () { var P = PRESET_CB.filter(function (x) { return x[0] === psel.value; })[0]; if (!P) return; st.T = P[2].map(function (r) { return r.split(/\s+/); }); st.F = P[3].map(function (s) { return C.parseVettore(s, 2); }); st.x = C.parseVettore(P[4], 2); st.u = 0; esci(true); costruisci(); upd(); };
 var bOcc = h('button', { class: 'eb prim', onclick: function () { if (!cambioOk()) return; anima(st, 'u', st.u > 0.5 ? 0 : 1, function () { vw.ridisegna(); }, function () { aggiornaOcc(); costruisci(); upd(); }); } });
 function aggiornaOcc() { bOcc.textContent = st.u > 0.5 ? '↩ Torna alla base canonica' : '👓 Guarda con gli occhiali di F'; }
 var kv = h('div', { class: 'kv' }), mats = h('div', { class: 'mxs' }), dati = h('div', {}, [mats, kv]), qbox = h('div', { class: 'qbox' });
 var tipi = [['cb', 'Matrice b'], ['cxf', 'Coordinate in F'], ['caf', 'Matrice in F']];
 var left = h('div', { class: 'pan' }, [h('h3', { text: 'Cambiamento di base nel piano' }), cv, h('div', { class: 'riga' }, [bOcc]),
  h('p', { class: 'nt', text: 'Rosa e verde: f₁, f₂, con la griglia di F in viola. Giallo: x, col percorso tratteggiato lungo f₁ e poi f₂ (le sue coordinate in F). Bianco: A(x). Il parallelogramma giallo è la casella di F, quello arancio la sua immagine con A. Con gli occhiali di F il piano si deforma con b⁻¹: la griglia di F diventa quella a quadretti, le coordinate in F si leggono come coordinate normali e A agisce come m_F,F(A). Trascina f₁, f₂ e x.' }),
  h('div', { class: 'riga' }, [psel]), h('div', { class: 'nt', text: 'Matrice a di A nella base canonica E:' }), mxin, vbox, ierr]);
 var right = h('div', { class: 'pan' }, [h('h3', { text: 'Dati (esatti)' }), dati, h('h3', { text: '★ Prevedi e verifica', style: 'margin-top:14px' }),
  h('div', {}, tipi.map(function (x) { return h('button', { class: 'eb', text: x[1], onclick: function () { nuova(x[0]); } }); })), qbox]);
 root.appendChild(h('div', { class: 'grid' }, [left, right])); el.appendChild(root);
 var vw = g.AlgVista3D.crea(cv, { L: 5, dim: 2 });
 function aperta() { return !!(st.ex && !st.esito); }
 function esci(silenzioso) { st.ex = null; st.esito = null; if (silenzioso !== true) { costruisci(); upd(); } }
 function leggiA() { if (st.ex) return st.ex.a; return leggiValori(st.T, 2, 2); }
 function cambioOk() { var a = leggiA(); return !!a && !cambioBase(a, st.F).err; }
 function daFloat(P) { return [P[0], P[1]].map(function (x) { return C.q(Math.round(x * 2), 2); }); }
 [['F', 0], ['F', 1], ['x']].forEach(function (z) {
  vw.maniglie.push({ get: function () { return F3(z[0] === 'x' ? st.x : st.F[z[1]]); }, set: function (P) { if (z[0] === 'x') st.x = daFloat(P); else st.F[z[1]] = daFloat(P); upd(true); }, fine: function () { costruisci(); upd(); }, col: z[0] === 'x' ? COLX : COLF[z[1]], attiva: function () { return !aperta() && st.u < 0.01; } });
 });
 function costruisci() {
  psel.innerHTML = ''; psel.appendChild(h('option', { value: '', text: 'Esempi della scheda, degli appunti e delle note…' })); PRESET_CB.forEach(function (x) { psel.appendChild(h('option', { value: x[0], text: x[1] })); }); psel.disabled = aperta();
  var vals = st.ex ? st.ex.a.map(function (r) { return r.map(function (x) { return fq(x).replace(/−/g, '-'); }); }) : st.T;
  editorMatrice(mxin, 2, 2, vals, aperta(), function () { if (!st.ex) upd(); });
  vbox.innerHTML = '';
  [['F', 0, 'f₁', COLF[0]], ['F', 1, 'f₂', COLF[1]], ['x', 0, 'x', COLX]].forEach(function (z) {
   var cur = z[0] === 'x' ? st.x : st.F[z[1]], inp = h('input', { type: 'text', value: strVett(cur) }); inp.disabled = aperta();
   inp.onchange = function () { var v = leggiVett(inp.value, 2); if (!v) { ierr.textContent = z[2] + ': scrivi 2 coordinate.'; return; } ierr.textContent = ''; if (z[0] === 'x') st.x = v; else st.F[z[1]] = v; upd(); };
   vbox.appendChild(h('span', { class: 'riga vrow', style: 'display:inline-flex;margin-right:8px' }, [h('label', { html: '<span class="leg" style="background:' + z[3] + '"></span>' + z[2] + ' =' }), inp]));
  });
  aggiornaOcc();
 }
 vw.disegna(function (D) {
  var a = leggiA(); if (!a) return; var R = cambioBase(a, st.F), cop = aperta();
  var Bi = R.err ? [[1, 0], [0, 1]] : numM(R.binv), Mu = lerpM([[1, 0], [0, 1]], Bi, R.err ? 0 : st.u), T = function (v) { return mv2(Mu, F3(v)); };
  griglia(D, vw, T([1, 0]), T([0, 1]), 'rgba(160,170,200,0.22)');
  var f1 = T(st.F[0]), f2 = T(st.F[1]);
  if (!R.err && !cop) griglia(D, vw, f1, f2, 'rgba(192,132,252,0.45)');
  D.poligono([[0, 0, 0], f1, [f1[0] + f2[0], f1[1] + f2[1], 0], f2], COLQ, 'rgba(255,210,74,0.6)');
  var an = numM(a), Af1 = T(mv2(an, F3(st.F[0]))), Af2 = T(mv2(an, F3(st.F[1])));
  D.poligono([[0, 0, 0], Af1, [Af1[0] + Af2[0], Af1[1] + Af2[1], 0], Af2], 'rgba(255,154,60,0.14)', 'rgba(255,154,60,0.8)');
  D.vettore([0, 0, 0], f1, COLF[0], 'f₁', 3); D.vettore([0, 0, 0], f2, COLF[1], 'f₂', 3);
  var X = T(st.x), AX = T(mv2(an, F3(st.x)));
  D.vettore([0, 0, 0], X, COLX, 'x', 3); D.vettore([0, 0, 0], AX, '#ffffff', 'A(x)', 2.4);
  if (!R.err && !cop) { var c = R.coord(st.x).map(C.toNum), P1 = [c[0] * f1[0], c[0] * f1[1], 0]; D.segmento([0, 0, 0], P1, COLF[0], 2, true); D.segmento(P1, X, COLF[1], 2, true); }
  if (st.u > 0.99) D.schermo(14, 24, 'occhiali di F: f₁, f₂ sono diventati (1, 0), (0, 1)', '#ffd24a');
 });
 function upd(soloDisegno) {
  if (!soloDisegno) {
   var a = leggiA(); ierr.textContent = a ? '' : 'Scrivi numeri in tutte le caselle di a.';
   mats.innerHTML = ''; var r = [];
   if (a) {
    var R = cambioBase(a, st.F);
    if (R.err) { r.push(['attenzione', 'f₁ e f₂ sono dipendenti: F non è una base, b non è invertibile']); if (st.u > 0) { st.u = 0; aggiornaOcc(); } }
    else {
     var xF = R.coord(st.x), Ax = C.matvec(a, st.x);
     mats.appendChild(h('div', {}, [h('div', { class: 'cap', text: 'b (f₁, f₂ in colonna)' }), tabMat(R.b)]));
     mats.appendChild(h('div', {}, [h('div', { class: 'cap', text: 'b⁻¹' }), tabMat(R.binv)]));
     mats.appendChild(h('div', {}, [h('div', { class: 'cap', text: 'a = m_E,E(A)' }), tabMat(a)]));
     mats.appendChild(h('div', {}, [h('div', { class: 'cap', text: 'm_F,F(A) = b⁻¹·a·b' }), tabMat(R.aF)]));
     r.push(['[x]_E', fv(st.x)]);
     r.push(['[x]_F', fv(xF) + ' = b⁻¹·[x]_E; infatti ' + (fq(xF[0]) + '·f₁ + ' + fq(xF[1]) + '·f₂ = ' + fv(st.x)).replace(/\+ −/g, '− ')]);
     r.push(['A(x)', 'in E: a·[x]_E = ' + fv(Ax) + '; in F: m_F,F(A)·[x]_F = ' + fv(C.matvec(R.aF, xF)) + ' = b⁻¹·' + fv(Ax)]);
     r.push(['colonne di m_F,F(A)', 'A(f₁) = ' + fv(C.matvec(a, st.F[0])) + ' e A(f₂) = ' + fv(C.matvec(a, st.F[1])) + ', scritti con le coordinate in F']);
     r.push(['controllo', 'b·m_F,F(A) = a·b: ' + (meq(prodotto(R.b, R.aF), prodotto(a, R.b)) ? 'sì' : 'no')]);
     if (diagonale(R.aF)) r.push(['diagonale!', 'in F, A allunga di ' + fq(R.aF[0][0]) + ' lungo f₁ e di ' + fq(R.aF[1][1]) + ' lungo f₂: A(f₁) = ' + fq(R.aF[0][0]) + '·f₁, A(f₂) = ' + fq(R.aF[1][1]) + '·f₂']);
     if (meq(R.aF, a)) r.push(['stessa matrice', 'qui m_F,F(A) = a: b commuta con a']);
    }
   }
   kv.innerHTML = kvHtml(r);
   dati.classList.toggle('veil', aperta());
   pannelloDomanda(qbox, st, st.ex, esito, function () { costruisci(); upd(); }, verificaDomanda);
   piedeDomanda(qbox, st, nuova, esci);
  }
  vw.ridisegna();
 }
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b7-' + st.ex.tool + '-' + (++st.n), ok); }
 function nuova(tp) {
  var e = genCambio(tp); st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; st.u = 0;
  st.F = e.F.slice(); st.x = e.x.slice(); st.T = e.a.map(function (r) { return r.map(function (x) { return fq(x).replace(/−/g, '-'); }); });
  costruisci(); upd();
 }
 costruisci(); upd();
}

var TOOLS = [
 { id: 'prodotto', title: 'Composizione = prodotto di matrici (con il quadrato che si deforma due volte)', units: ['d11-3', 'd11-2'] },
 { id: 'inversa', title: 'Inversa con Gauss passo per passo (matrici elementari)', units: ['d11-5', 'd11-4'] },
 { id: 'cambio', title: 'Cambiamento di base nel piano (gli occhiali di F)', units: ['d11-6', 'd11-1'] },
 // nascosti: servono a rimettere "da rivedere" l'argomento giusto quando una domanda è sbagliata
 { id: 'pent', title: 'Un\'entrata del prodotto', units: ['d11-3'], nascosto: true },
 { id: 'pmat', title: 'Prodotto di matrici', units: ['d11-3'], nascosto: true },
 { id: 'pdef', title: 'Quando il prodotto è definito', units: ['d11-3'], nascosto: true },
 { id: 'pcomm', title: 'Commutano?', units: ['d11-3'], nascosto: true },
 { id: 'iinv', title: 'Calcolare l\'inversa', units: ['d11-5'], nascosto: true },
 { id: 'iesiste', title: 'Invertibile o no', units: ['d11-4'], nascosto: true },
 { id: 'ielem', title: 'Matrici elementari', units: ['d11-5'], nascosto: true },
 { id: 'cb', title: 'Matrice di cambiamento di base', units: ['d11-6'], nascosto: true },
 { id: 'cxf', title: 'Coordinate nella nuova base', units: ['d11-6'], nascosto: true },
 { id: 'caf', title: 'Matrice di un operatore nella nuova base', units: ['d11-6'], nascosto: true }
];
var FN = { prodotto: toolProdotto, inversa: toolInversa, cambio: toolCambio };
g.AtlasAlgB7 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  var fn = FN[opts.tool];
  if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; }
  ['prodotto', 'inversa', 'cambio'].forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); });
 },
 _core: { leggiVett: leggiVett, leggiMatrice: leggiMatrice, identita: identita, meq: meq, prodotto: prodotto, entrata: entrata, taglia: taglia, matT: matT, matS: matS, nomeT: nomeT, nomeS: nomeS, testoOp: testoOp,
  passiInversa: passiInversa, inversa: inversa, cambioBase: cambioBase, diagonale: diagonale, verificaVettore: verificaVettore, verificaMatrice: verificaMatrice, verificaNumero: verificaNumero,
  genProdotto: genProdotto, genInversa: genInversa, genCambio: genCambio, unimodulare: unimodulare, strMat: strMat, valoriDa: valoriDa,
  PRESET_PROD: PRESET_PROD, PRESET_INV: PRESET_INV, PRESET_CB: PRESET_CB, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAlgB7;
})(typeof window !== 'undefined' ? window : globalThis);
