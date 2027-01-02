/* Algebra lineare, 2° semestre · Blocco 15 · Esercizi del simulatore (window.Alg2Prove).
 * genera(tipo, seme, famiglia) ricostruisce sempre lo stesso esercizio dal seme: la prova in corso salva solo i semi (cambiare i generatori cambia le prove in corso).
 * Esercizio: { tipo, fam, titolo, testo, domande: [{ d, o, ok, s }], dati } con o = opzioni, ok = indice della giusta, s = svolgimento. Matrici scritte [[riga], [riga]].
 * SCRITTO: i tipi tra cui si pesca ciascuno dei due esercizi. VERE: il compitino del 26/05/2026, con le soluzioni del sito.
 * tests/simulatore_algebra2_b15_test.js rilegge i testi e ricalcola tutto in virgola mobile. */
(function (g) {
'use strict';
function rng(seed) { var a = (Number(seed) >>> 0) || 1; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function ri(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
function pick(r, L) { return L[Math.floor(r() * L.length)]; }
function mescola(r, L) { L = L.slice(); for (var i = L.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = L[i]; L[i] = L[j]; L[j] = x; } return L; }
function mcd(a, b) { return b ? mcd(b, a % b) : Math.abs(a); }
function fraz(p, q) { q = q || 1; if (q < 0) { p = -p; q = -q; } var m = mcd(p, q) || 1; p /= m; q /= m; return (p < 0 ? '−' : '') + Math.abs(p) + (q === 1 ? '' : '/' + q); }
/* somma di pezzi [numeratore, lettera, denominatore]: 2x² − xy + 1 */
function somma(L) { var s = ''; L.forEach(function (z) { if (!z[0]) return; var m = fraz(Math.abs(z[0]), z[2] || 1); if (z[1]) m = m === '1' ? z[1] : (/\//.test(m) ? '(' + m + ')' : m) + z[1]; s += (s ? (z[0] < 0 ? ' − ' : ' + ') : z[0] < 0 ? '−' : '') + m; }); return s || '0'; }
function rad(n) { var f = 1; for (var i = 2; i * i <= n; i++) while (n % (i * i) === 0) { n /= i * i; f *= i; } return n === 1 ? String(f) : (f === 1 ? '' : f) + '√' + n; }
function mat(M) { return '[' + M.map(function (R) { return '[' + R.join(', ') + ']'; }).join(', ') + ']'; }
function vet(v, q) { return '(' + v.map(function (x) { return fraz(x, q || 1); }).join(', ') + ')'; }
function cresc(L) { return L.slice().sort(function (a, b) { return a - b; }); }
/* A − vI scritto bene: A − 2I, A + I */
function aI(v) { return 'A' + (v ? (v > 0 ? ' − ' : ' + ') + (Math.abs(v) === 1 ? '' : Math.abs(v)) + 'I' : ''); }
function dot(a, b) { return a.reduce(function (s, x, i) { return s + x * b[i]; }, 0); }
function dom(r, d, giusta, distr, s) { var L = [giusta]; distr.forEach(function (x) { if (L.length < 4 && L.indexOf(x) < 0) L.push(x); }); var o = mescola(r, L); return { d: d, o: o, ok: o.indexOf(giusta), s: s }; }
function per(A, B) { return A.map(function (R) { return B[0].map(function (_, j) { return R.reduce(function (s, x, k) { return s + x * B[k][j]; }, 0); }); }); }
/* P T P⁻¹ con P intera di determinante 1; T = T0 + t·T1 */
var PP = [[[[1, 1, 0], [0, 1, 0], [0, 1, 1]], [[1, -1, 0], [0, 1, 0], [0, -1, 1]]], [[[1, 0, 0], [1, 1, 0], [0, 0, 1]], [[1, 0, 0], [-1, 1, 0], [0, 0, 1]]], [[[1, 0, 1], [0, 1, 0], [0, 1, 1]], [[1, 1, -1], [0, 1, 0], [0, -1, 1]]], [[[1, 0, 0], [0, 1, 0], [1, -1, 1]], [[1, 0, 0], [0, 1, 0], [-1, 1, 1]]]];
function coniuga(r, T0, T1) { var P = pick(r, PP), A = per(per(P[0], T0), P[1]), B = per(per(P[0], T1), P[1]); return A.map(function (R, i) { return R.map(function (x, j) { return somma([[B[i][j], 't'], [x, '']]); }); }); }
/* segnatura nell'ordine delle note: (n₀, n₊, n₋) = (nulli, positivi, negativi), come nel blocco 13 */
function segn(L) { return '(' + L.filter(function (x) { return x === 0; }).length + ', ' + L.filter(function (x) { return x > 0; }).length + ', ' + L.filter(function (x) { return x < 0; }).length + ')'; }
var SEG = ['(0, 3, 0)', '(0, 2, 1)', '(0, 1, 2)', '(1, 2, 0)', '(0, 0, 3)', '(1, 1, 1)'], TT = function (L) { return L.map(function (x) { return 't = ' + x; }).join(', '); };

/* ================= matrici con un parametro ================= */
var F1 = {
 simmetrica: function (r) {
  for (;;) {
   var p = ri(r, -3, 3), u = pick(r, [-4, -2, 2, 4]) + p, q = ri(r, -4, 4), s = q + 2 * ri(r, -3, 3), c = pick(r, [-4, -3, -2, -1, 1, 2, 3, 4]); if (!p || !u || Math.abs(u) > 4) continue;
   var T = [[c - q, p], [c - s, u], [s - q, p - u]], V = T.map(function (x) { return x[0] / x[1]; }); if (V[0] === V[1] || V[1] === V[2] || V[0] === V[2] || T.some(function (x) { return Math.abs(x[1] / (mcd(x[0], x[1]) || 1)) > 3; })) continue;
   var j = ri(r, 0, 2), I = [0, 1, 2].filter(function (i) { return i !== j; }), M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], a = somma([[p + u, 't', 2], [q + s, '', 2]]), b = somma([[p - u, 't', 2], [q - s, '', 2]]);
   M[j][j] = fraz(c); M[I[0]][I[0]] = M[I[1]][I[1]] = a; M[I[0]][I[1]] = M[I[1]][I[0]] = b;
   var e = function (x, y) { var v = [0, 0, 0]; v[I[0]] = x; v[I[1]] = y; return vet(v); }, ej = [0, 0, 0]; ej[j] = 1;
   var S = somma([[p, 't'], [q, '']]), D = somma([[u, 't'], [s, '']]), N = cresc(V).map(function (x) { return T[V.indexOf(x)]; }).map(function (x) { return fraz(x[0], x[1]); }), t0 = pick(r, [0, 1, 2, -1, -2].filter(function (t) { return (p * t + q) * (u * t + s) !== 0; })); if (t0 === undefined) continue;
   var se = segn([p * t0 + q, u * t0 + s, c]), base = vet(ej) + ', ' + e(1, 1) + '/√2, ' + e(1, -1) + '/√2', ne = cresc(V.map(function (x) { return -x; })).map(function (x) { var z = T[V.indexOf(-x)]; return fraz(-z[0], z[1]); });
   return { testo: 'Nello spazio euclideo di dimensione 3, con il prodotto scalare standard, A è associata in una base ortonormale alla matrice\n' + mat(M) + '\ncon t numero reale.', dati: { j: j }, domande: [
    dom(r, 'Per quali t la matrice non ha tre autovalori distinti?', TT(N), [TT(N.slice(0, 2)), TT(N.slice(1)), TT(ne), TT([N[0], N[2]]), 'per nessun t'], 'Il vettore ' + vet(ej) + ' è autovettore con autovalore ' + fraz(c) + '. Nel blocco che resta le righe hanno somma ' + S + ' (autovettore ' + e(1, 1) + ') e differenza ' + D + ' (autovettore ' + e(1, -1) + '). Si uguagliano a due a due: ' + S + ' = ' + fraz(c) + ' dà t = ' + fraz(T[0][0], T[0][1]) + '; ' + D + ' = ' + fraz(c) + ' dà t = ' + fraz(T[1][0], T[1][1]) + '; ' + S + ' = ' + D + ' dà t = ' + fraz(T[2][0], T[2][1]) + '.'),
    dom(r, 'Per quali t A non è diagonalizzabile?', 'per nessun t', [TT(N), TT(N.slice(0, 1)), TT(N.slice(1)), 't = 0'], 'La matrice è simmetrica per ogni t: per il teorema spettrale A è sempre diagonalizzabile. Autovalori coincidenti non vogliono dire non diagonalizzabile.'),
    dom(r, 'Per quali t esiste una base ortonormale di autovettori, e quale?', 'per ogni t: ' + base, ['solo per t diverso da ' + N.join(', ') + ': ' + base, 'per ogni t: ' + vet(ej) + ', ' + e(1, 1) + ', ' + e(1, -1), 'solo per t = 0: ' + base], 'I tre autovettori non dipendono da t e sono ortogonali tra loro. Si dividono per la norma: ' + e(1, 1) + ' ha norma √2. La base ' + e(1, 1) + ', ' + e(1, -1) + ' senza dividere è ortogonale ma non ortonormale.'),
    dom(r, 'Segnatura (n₀, n₊, n₋), cioè nulli, positivi, negativi, della forma quadratica associata per t = ' + fraz(t0), se, SEG, 'Autovalori per t = ' + fraz(t0) + ': ' + [p * t0 + q, u * t0 + s, c].map(function (x) { return fraz(x); }).join(', ') + '. Si contano i segni.')] };
  }
 },
 triangolare: function (r) {
  var a = pick(r, [-3, -2, -1, 1, 2, 3]), b = pick(r, [-3, -2, -1, 1, 2, 3].filter(function (x) { return x !== a && x !== -a; })), w = pick(r, [[1, 1], [1, 0], [0, 1]]), A = coniuga(r, [[a, w[0], 0], [0, 0, w[1]], [0, 0, b]], [[0, 0, 0], [0, 1, 0], [0, 0, 0]]);
  var O = [TT([a, b].map(function (x) { return fraz(x); })), 't = ' + fraz(a), 't = ' + fraz(b), 'per nessun t', 't = 0'], gi = w[0] && w[1] ? O[0] : w[0] ? O[1] : O[2], x = pick(r, [0, 1]), v = [a, b][x], di = w[x] ? 1 : 2, tr = function (L) { return L.join(', '); };
  return { testo: 'L\'applicazione lineare A da R³ in R³ è associata nella base canonica alla matrice\n' + mat(A) + '\ncon t numero reale.', dati: {}, domande: [
   dom(r, 'Autovalori di A', tr([fraz(a), fraz(b), 't']), [tr([fraz(a), fraz(b), '−t']), tr([fraz(-a), fraz(-b), 't']), tr([fraz(a), fraz(b), 't + 1']), tr([fraz(a), fraz(b), '0'])], 'Sviluppando det(A − λI) si raccoglie il fattore t − λ: il polinomio caratteristico è (' + fraz(a) + ' − λ)(' + fraz(b) + ' − λ)(t − λ). Controllo veloce: la traccia vale ' + somma([[1, 't'], [a + b, '']]) + '.'),
   dom(r, 'Per quali t A non è diagonalizzabile?', gi, O, 'Se t è diverso da ' + fraz(a) + ' e da ' + fraz(b) + ' gli autovalori sono distinti e A si diagonalizza. Restano due casi da guardare a mano. Per t = ' + fraz(a) + ' il rango di ' + aI(a) + ' è ' + (1 + w[0]) + ', quindi l\'autospazio ha dimensione ' + (2 - w[0]) + ' contro molteplicità 2. Per t = ' + fraz(b) + ' il rango di ' + aI(b) + ' è ' + (1 + w[1]) + ', dimensione ' + (2 - w[1]) + '.'),
   dom(r, 'Dimensione dell\'autospazio relativo a ' + fraz(v) + ' quando t = ' + fraz(v), String(di), ['0', '1', '2', '3'], 'È 3 meno il rango di ' + aI(v) + ', che vale ' + (3 - di) + '.'),
   dom(r, 'Per quali t A non è invertibile?', 't = 0', ['per nessun t', O[0], 't = ' + fraz(-a), 't = ' + fraz(a * b)], 'Il determinante è il prodotto degli autovalori: ' + somma([[a * b, 't']]) + '. Si annulla solo per t = 0.')] };
 },
 radici: function (r) {
  var d = ri(r, -2, 3), m = pick(r, [-3, -2, -1, 1, 2, 3]), c = d + m, A = coniuga(r, [[d, 0, 0], [1, d, 0], [0, 0, c]], [[0, 1, 0], [0, 0, 0], [0, 0, 0]]), q = m * m, sh = d ? fraz(d) + ' ± √t' : '±√t';
  return { testo: 'L\'applicazione lineare A è associata nella base canonica alla matrice\n' + mat(A) + '\ncon t numero reale.', dati: {}, domande: [
   dom(r, 'Per quali t A è diagonalizzabile su R?', 't > 0', ['t ≥ 0', 't > 0 con t diverso da ' + q, 'per ogni t', 't diverso da 0'], 'Un autovalore è ' + fraz(c) + ', gli altri due sono ' + sh + '. Per t < 0 non sono reali. Per t = 0 l\'autovalore ' + fraz(d) + ' è doppio e il suo autospazio ha dimensione 1. Per t > 0 vanno bene tutti, anche t = ' + q + ': lì ' + fraz(c) + ' è doppio ma l\'autospazio ha dimensione 2.'),
   dom(r, 'Per quali t A è diagonalizzabile su C?', 't diverso da 0', ['t > 0', 'per ogni t', 't diverso da 0 e da ' + q, 'per nessun t'], 'Per t < 0 i tre autovalori sono distinti e complessi: su C si diagonalizza. L\'unico ostacolo è t = 0.'),
   dom(r, 'Per quali t reali il polinomio caratteristico ha una radice multipla?', 't = 0, t = ' + q, ['t = 0', 't = ' + q, 't = 0, t = ' + fraz(m === 1 || m === -1 ? 4 : Math.abs(m)), 'per nessun t'], sh + ' coincidono tra loro per t = 0. Uno dei due è uguale a ' + fraz(c) + ' quando √t = ' + Math.abs(m) + ', cioè t = ' + q + '.'),
   dom(r, 'Dimensione dell\'autospazio relativo a ' + fraz(c) + ' per t = ' + q, '2', ['1', '3', '0'], aI(c) + ' ha rango 1 per t = ' + q + ', quindi il nucleo ha dimensione 2: è il controllo che decide la prima domanda.')] };
 }
};

/* ================= matrici simmetriche e forme quadratiche ================= */
var F2 = {
 spettro: function (r) {
  for (;;) {
   var X = pick(r, [[[1, 1, 1], [1, -1, 0]], [[1, 1, 1], [1, 1, -2]], [[1, 2, 2], [2, 1, -2]], [[1, 1, 0], [1, -1, 1]], [[1, 0, 1], [0, 1, 0]], [[1, -1, 1], [1, 1, 0]]]), v = X[0], w = X[1], al = ri(r, -4, 4), be = pick(r, [-2, -1, 1, 2]), ga = pick(r, [0, 0, 1, -1]), N = dot(v, v), L = [al + be * N, al + ga * dot(w, w), al];
   if (L.indexOf(0) >= 0 && r() < 0.6 || L[0] === L[1] || Math.max.apply(null, L.map(Math.abs)) > 12) continue;
   var A = v.map(function (x, i) { return v.map(function (y, j) { return (i === j ? al : 0) + be * x * y + ga * w[i] * w[j]; }); }), z = [v[1] * w[2] - v[2] * w[1], v[2] * w[0] - v[0] * w[2], v[0] * w[1] - v[1] * w[0]], M = Math.max.apply(null, L), m = Math.min.apply(null, L), tr = L[0] + L[1] + L[2];
   var f = function (a) { return cresc(a).map(function (x) { return fraz(x); }).join(', '); }, ma = Math.max.apply(null, [0, 1, 2].map(function (i) { return A[i][i]; }));
   return { testo: 'Sia A la matrice simmetrica\n' + mat(A.map(function (R) { return R.map(function (x) { return fraz(x); }); })) + '\ne q(x) = ⟨Ax, x⟩ la sua forma quadratica su R³.', dati: {}, domande: [
    dom(r, 'Autovalori di A, ripetuti con la molteplicità', f(L), [f(L.map(function (x) { return -x; })), f([L[0], L[1] + 1, L[2] - 1]), f([L[0], L[0], tr - 2 * L[0]]), f([L[0] - 1, L[1], L[2] + 1]), f([0, 1, tr - 1])], 'A·' + vet(v) + ' = ' + fraz(L[0]) + '·' + vet(v) + ', A·' + vet(w) + ' = ' + fraz(L[1]) + '·' + vet(w) + ', e sul vettore ortogonale a entrambi, ' + vet(z) + ', l\'autovalore è ' + fraz(L[2]) + '. La somma ' + fraz(tr) + ' è la traccia.'),
    dom(r, 'Quale vettore genera l\'autospazio relativo a ' + fraz(L[0]) + '?', vet(v), [vet(w), vet(z), vet([v[0], v[1], -v[2] || 1]), vet([v[0] + 1, v[1], v[2]])], 'Si risolve (' + aI(L[0]) + ')x = 0. Gli autovettori degli altri autovalori sono ortogonali a ' + vet(v) + '.'),
    dom(r, 'Valore massimo di q sui vettori di norma 1', fraz(M), [ma !== M ? fraz(ma) : fraz(M + 1), fraz(tr), fraz(m), fraz(M + 2), fraz(M * M + 1)], 'In una base ortonormale di autovettori q è la media degli autovalori pesata con i quadrati delle coordinate: il massimo è l\'autovalore più grande, raggiunto sui suoi autovettori.'),
    dom(r, 'Per quali s reali la matrice A + sI è definita positiva?', 's > ' + fraz(-m), ['s > ' + fraz(m === 0 ? 1 : m), 's > ' + fraz(-M), 's ≥ ' + fraz(-m), 's < ' + fraz(-m), 'per ogni s'], 'Gli autovalori di A + sI sono quelli di A aumentati di s. Devono essere tutti positivi: basta che lo sia il più piccolo, ' + fraz(m) + ' + s > 0.')] };
  }
 },
 parametro: function (r) {
  var m = ri(r, 1, 4), k = pick(r, [1, 2]), a = 2 * m * m / k, t0 = pick(r, [-1, 1]) * (m + ri(r, 1, 3)), O = pick(r, [0, 1, 2]), n = ['x', 'y', 'z'], y = n.splice(O, 1)[0], x = n[0], z = n[1], M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], I = [0, 1, 2].filter(function (i) { return i !== O; });
  var ke = [0, 0, 0]; ke[O] = -k; ke[I[0]] = ke[I[1]] = m; if (k === 2 && m % 2 === 0) ke = ke.map(function (c) { return c / 2; });
  var pr = function (p, q) { return 't' + (p < q ? p + q : q + p); }, Q = somma([[k, x + '²'], [a, y + '²'], [k, z + '²'], [2, pr(x, y)], [2, pr(y, z)]]), alt = ke.map(function (c, i) { return i === O ? -c : c; });
  return { testo: 'Al variare di t reale si consideri su R³ la forma quadratica\nq(x, y, z) = ' + Q + '.', dati: {}, domande: [
   dom(r, 'Per quali t la forma è definita positiva?', '|t| < ' + m, ['|t| < ' + 2 * m, '|t| ≤ ' + m, '|t| > ' + m, '0 < t < ' + m, 'per ogni t'], 'Si riordinano le variabili ' + [x, y, z].join(', ') + ': minori principali ' + k + ', ' + k * a + ' − t², e determinante ' + (k === 1 ? '' : k) + '(' + k * a + ' − 2t²). Il più esigente è l\'ultimo: 2t² < ' + k * a + ', cioè |t| < ' + m + '.'),
   dom(r, 'Segnatura (n₀, n₊, n₋), cioè nulli, positivi, negativi, per t = ' + fraz(t0), '(0, 2, 1)', SEG, 'Il determinante è negativo, quindi i negativi sono 1 o 3. Il coefficiente di ' + x + '² è positivo, quindi non possono essere 3: segnatura (0, 2, 1).'),
   dom(r, 'Per t = ' + m + ' la forma è (segnatura: nulli, positivi, negativi)', 'semidefinita positiva, con segnatura (1, 2, 0)', ['definita positiva', 'indefinita, con segnatura (1, 1, 1)', 'semidefinita negativa, con segnatura (1, 0, 2)'], 'Il determinante è zero e il minore di ordine 2 nelle variabili ' + x + ', ' + z + ' è ' + k * k + ' > 0: due segni positivi e uno nullo.'),
   dom(r, 'Per t = ' + m + ', quale vettore (x, y, z) sta nel radicale (il nucleo della matrice)?', vet(ke), [vet(alt), vet([1, 1, 1]), vet([1, 0, -1]), vet([0, 1, 0])], 'Le righe di ' + x + ' e di ' + z + ' danno ' + (k === 1 ? '' : k) + x + ' = −' + (m === 1 ? '' : m) + y + ' = ' + (k === 1 ? '' : k) + z + '. Si controlla la riga di ' + y + '.')] };
 }
};

/* ================= proiezioni, minimi quadrati, isometrie ================= */
var F3 = {
 piano: function (r) {
  for (;;) {
   var n = pick(r, [[1, 1, 1], [1, 2, 2], [1, -1, 1], [2, 1, -2], [1, 1, 0], [1, 2, -1], [1, 0, -2]]), p = [ri(r, -4, 5), ri(r, -4, 5), ri(r, -4, 5)], N = dot(n, n), h = dot(p, n); if (!h || p.filter(Boolean).length < 2) continue;
   var ma = function (a, b) { return mat(n.map(function (x, i) { return n.map(function (y, j) { return fraz((i === j ? a * N : 0) + b * x * y, N); }); })); }, pr = function (k) { return vet(p.map(function (x, i) { return x * N - k * h * n[i]; }), N); }, R = rad(N), di = N === 9 ? fraz(Math.abs(h), 3) : fraz(Math.abs(h)) + '/' + R;
   return { testo: 'Nello spazio euclideo R³ sia W il piano di equazione ' + somma([[n[0], 'x'], [n[1], 'y'], [n[2], 'z']]) + ' = 0 e sia p = ' + vet(p) + '.', dati: {}, domande: [
    dom(r, 'Matrice della proiezione ortogonale su W', ma(1, -1), [ma(0, 1), ma(1, -2), ma(1, 1)], 'Con n = ' + vet(n) + ' normale al piano, si toglie la parte lungo n: P = I − n·nᵀ/' + N + '. Controlli: P n = 0, traccia 2 (la dimensione di W), P² = P.'),
    dom(r, 'Punto di W più vicino a p', pr(1), [pr(2), pr(-1), vet(n.map(function (x) { return x * h; }), N), vet(p)], '⟨p, n⟩ = ' + fraz(h) + ', quindi si sottrae (' + fraz(h, N) + ')·n: si ottiene ' + pr(1) + ', che sta in W.'),
    dom(r, 'Distanza di p da W', di, [fraz(Math.abs(h), N), fraz(Math.abs(h)), fraz(2 * Math.abs(h)) + '/' + R, fraz(Math.abs(h) + 1) + '/' + R], 'È la lunghezza della parte tolta, cioè |⟨p, n⟩|/|n| = ' + Math.abs(h) + '/' + R + (N === 9 ? ' = ' + di : '') + '.'),
    dom(r, 'Autovalori della riflessione ortogonale rispetto a W', '1, 1, −1', ['1, −1, −1', '1, 1, 0', '1, 0, 0', '−1, −1, −1'], 'La riflessione S = 2P − I lascia fermi i vettori di W (dimensione 2) e cambia segno a n.')] };
  }
 },
 minimi: function (r) {
  for (;;) {
   var x0 = pick(r, [-1, 0, 1]), k = pick(r, [3, 4]), X = [], Y = [], i; for (i = 0; i < k; i++) { X.push(x0 + i); Y.push(ri(r, -2, 6)); }
   var S = X.reduce(function (a, x) { return a + x; }, 0), S2 = dot(X, X), T = Y.reduce(function (a, x) { return a + x; }, 0), U = dot(X, Y), D = k * S2 - S * S, m = k * U - S * T, q = S2 * T - S * U, E = X.reduce(function (a, x, j) { var e = D * Y[j] - m * x - q; return a + e * e; }, 0); if (!E || !m || !q) continue;
   var ret = function (a, b) { return 'y = ' + somma([[a, 'x', D], [b, '', D]]); };
   return { testo: 'Sono dati i punti ' + X.map(function (x, j) { return vet([x, Y[j]]); }).join(', ') + '. Si cerca la retta y = mx + c che rende minima la somma dei quadrati degli scarti verticali.', dati: {}, domande: [
    dom(r, 'Retta dei minimi quadrati', ret(m, q), [ret(m, q + D), ret(-m, q), ret(m, -q), ret(q, m), ret(m + D, q)], 'Equazioni normali AᵀA(m, c) = Aᵀy: ' + somma([[S2, 'm'], [S, 'c']]) + ' = ' + fraz(U) + ' e ' + somma([[S, 'm'], [k, 'c']]) + ' = ' + fraz(T) + '. Si risolve: m = ' + fraz(m, D) + ', c = ' + fraz(q, D) + '.'),
    dom(r, 'Valore minimo della somma dei quadrati', fraz(E, D * D), [fraz(E + D * D, D * D), fraz(2 * E, D * D), fraz(E, 4 * D * D), '0'], 'Si calcolano gli scarti dei ' + k + ' punti dalla retta e si sommano i quadrati: ' + fraz(E, D * D) + '. È il quadrato della distanza del vettore y dal piano generato dalle colonne di A.'),
    dom(r, 'Il vettore degli scarti è ortogonale', 'alle colonne di A, cioè a ' + vet(X) + ' e a ' + vet(X.map(function () { return 1; })), ['solo al vettore ' + vet(X), 'al vettore y = ' + vet(Y), 'a nessuno di questi vettori'], 'È la caratterizzazione della proiezione ortogonale. In particolare la somma degli scarti è zero. Se fosse ortogonale anche a y sarebbe il vettore nullo, e qui i punti non sono allineati.')] };
  }
 },
 rotazione: function (r) {
  for (;;) {
   var a = pick(r, [1, 2, 3]), v = [ri(r, -1, 2), ri(r, -1, 2), ri(r, -1, 2)], nv = dot(v, v), N = a * a + nv, ep = pick(r, [1, 1, -1]), b = v[0], c = v[1], d = v[2]; if (nv < 1 || N > 12 || a * a === nv || mcd(mcd(b, c), d) !== 1) continue;
   var R = [[a * a + b * b - c * c - d * d, 2 * (b * c - a * d), 2 * (b * d + a * c)], [2 * (b * c + a * d), a * a - b * b + c * c - d * d, 2 * (c * d - a * b)], [2 * (b * d - a * c), 2 * (c * d + a * b), a * a - b * b - c * c + d * d]].map(function (L) { return L.map(function (x) { return fraz(ep * x, N); }); }), co = ep * (a * a - nv), tr = ep * (3 * a * a - nv);
   var TI = ['una rotazione attorno a una retta', 'una rotazione attorno a una retta composta con la riflessione nel piano ortogonale alla retta', 'una riflessione rispetto a un piano', 'una simmetria rispetto all\'origine'], alt = [[v[0], v[1], v[2] - 1], [v[1], v[2], v[0]], [v[0] + 1, v[1], v[2]], [-v[0] || 1, v[1], v[2]], [0, 0, 1], [1, 0, 0], [0, 1, 0], [1, 1, 0], [1, -1, 0]].filter(function (w) { return w.some(Boolean) && Math.abs(dot(w, v) * dot(w, v) - dot(w, w) * nv) > 0; }).map(function (w) { return vet(w); });
   return { testo: 'Si consideri l\'endomorfismo di R³ associato nella base canonica alla matrice\nA = ' + mat(R), dati: {}, domande: [
    dom(r, 'A è un\'isometria. Quale?', TI[ep === 1 ? 0 : 1], TI, 'Le colonne sono ortonormali e il determinante è ' + (ep === 1 ? '1' : '−1') + '. La traccia è ' + fraz(tr, N) + ': ' + (ep === 1 ? 'non è 3, quindi non è l\'identità, ed è una rotazione.' : 'per una riflessione sarebbe 1 e per −I sarebbe −3, quindi nessuna delle due.')),
    dom(r, 'Direzione dell\'asse', vet(v), alt, 'L\'asse è l\'autospazio di ' + (ep === 1 ? '1: si risolve (A − I)x = 0' : '−1: si risolve (A + I)x = 0') + '.'),
    dom(r, 'Coseno dell\'angolo di rotazione nel piano ortogonale all\'asse', fraz(co, N), [fraz(-co, N), fraz(tr, N), fraz(tr, 2 * N), fraz(co + N, 2 * N), '0'], (ep === 1 ? 'traccia = 1 + 2cos θ' : 'traccia = −1 + 2cos θ') + ', con traccia ' + fraz(tr, N) + ': cos θ = ' + fraz(co, N) + '.'),
    dom(r, 'Dimensione dello spazio dei vettori lasciati fermi da A', ep === 1 ? '1' : '0', ['0', '1', '2', '3'], ep === 1 ? 'Restano fermi solo i vettori dell\'asse.' : 'L\'asse viene ribaltato e nel piano ortogonale c\'è una rotazione non banale: resta fermo solo il vettore nullo.')] };
  }
 },
 affine: function (r) {
  var TI = ['una rotazione di 90° in senso antiorario', 'una rotazione di 90° in senso orario', 'una simmetria centrale', 'una riflessione seguita da una traslazione lungo l\'asse (glissoriflessione)'], c = [ri(r, -3, 4), ri(r, -3, 4)], tipo = pick(r, [0, 1, 3]), k = pick(r, [-3, -2, -1, 1, 2, 3]), s;
  if (tipo === 3) {
   var gl = pick(r, [-3, -2, -1, 1, 2, 3].filter(function (x) { return x !== k && x !== -k; })), as = function (q) { return 'y = ' + somma([[1, 'x'], [q, '']]); };
   return { testo: 'Nel piano euclideo si consideri f(x, y) = (' + somma([[1, 'y'], [gl - k, '']]) + ', ' + somma([[1, 'x'], [k + gl, '']]) + ').', dati: {}, domande: [
    dom(r, 'f è', TI[3], TI.slice(0, 3).concat('una riflessione rispetto a una retta'), 'La parte lineare scambia le coordinate: determinante −1, riflessione rispetto alla direzione (1, 1). La traslazione ' + vet([gl - k, gl + k]) + ' ha una componente ' + vet([gl, gl]) + ' lungo (1, 1) che non si può eliminare.'),
    dom(r, 'Asse', as(k), [as(-k), as(gl), as(0), as(2 * k)], 'I punti medi tra P e f(P) stanno sull\'asse: con P = (0, 0) il punto medio è ' + vet([gl - k, gl + k], 2) + ', e la direzione è (1, 1). Si trova y = x + (' + fraz(k) + ').'),
    dom(r, 'f composta con se stessa è', 'la traslazione di vettore ' + vet([2 * gl, 2 * gl]), ['l\'identità', 'la traslazione di vettore ' + vet([gl, gl]), 'la traslazione di vettore ' + vet([2 * gl - 2 * k, 2 * gl + 2 * k]), 'una rotazione di 180°'], 'La riflessione fatta due volte sparisce, la traslazione lungo l\'asse si somma due volte.'),
    dom(r, 'Punti fissi di f', 'nessuno', ['tutti i punti dell\'asse', 'uno solo', 'l\'origine'], 'Se f(P) = P allora anche f(f(P)) = P, ma f composta con se stessa è una traslazione non nulla.')] };
  }
  if (!c[0] && !c[1]) c = [2, 1];
  s = tipo === 0 ? 1 : -1; var b = [c[0] + s * c[1], c[1] - s * c[0]], al = [[-c[0], -c[1]], [c[1], c[0]], b, [c[0] + 1, c[1]], [c[0], c[1] - 1], [c[0] - 1, c[1]], [c[0], c[1] + 1]].filter(function (w) { return w[0] !== c[0] || w[1] !== c[1]; }).map(function (w) { return vet(w); });
  return { testo: 'Nel piano euclideo si consideri f(x, y) = (' + somma([[-s, 'y'], [b[0], '']]) + ', ' + somma([[s, 'x'], [b[1], '']]) + ').', dati: {}, domande: [
   dom(r, 'f è', TI[tipo], TI, 'La parte lineare manda (1, 0) in ' + vet([0, s]) + ' e ha determinante 1: rotazione di 90° in senso ' + (s === 1 ? 'antiorario' : 'orario') + '. Una rotazione seguita da una traslazione è ancora una rotazione dello stesso angolo, con un altro centro.'),
   dom(r, 'Punti fissi di f', 'solo ' + vet(c), al.map(function (x) { return 'solo ' + x; }), 'Si risolve f(x, y) = (x, y): un sistema lineare con determinante 2, quindi una sola soluzione, il centro ' + vet(c) + '.'),
   dom(r, 'f composta con se stessa è', 'la simmetria centrale di centro ' + vet(c), ['l\'identità', 'la simmetria centrale di centro (0, 0)', 'la traslazione di vettore ' + vet([2 * b[0], 2 * b[1]]), 'una rotazione di 90°'], 'Due rotazioni di 90° con lo stesso centro danno una rotazione di 180°.')] };
 }
};

/* ================= coniche ================= */
function con(a, b, c, e) { return somma([[a, 'x²'], [b, 'xy'], [c, 'y²'], [e, 'y']]) + ' = 0'; }
var TC = ['ellisse', 'iperbole', 'parabola', 'coppia di rette'];
/* a x² + b xy + c y² + e y = 0: passa per l'origine con tangente y = 0 */
function fascio(r, quanti) {
 for (;;) {
  var a = ri(r, 1, 3), b = ri(r, -4, 4), c = ri(r, -3, 3), e = pick(r, [-1, 1]) * ri(r, 1, 7), D = 4 * a * c - b * b, L = [], x, y; if (!D || !b || mcd(mcd(a, b), mcd(c, e)) !== 1) continue;
  for (x = -5; x <= 5; x++) for (y = -5; y <= 5; y++) if (y && a * x * x + b * x * y + c * y * y + e * y === 0) L.push([x, y]);
  if (L.length < quanti) continue; L = mescola(r, L).slice(0, quanti); var R = L.map(function (p) { return [p[0] * p[0], p[0] * p[1], p[1] * p[1], p[1]]; }); if (quanti === 1) { R.push([2 * b * e, -2 * a * e, 0, 0], [0, b * e, -4 * a * e, D]); }
  var d3 = function (M) { return M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]); };
  if ([0, 1, 2, 3].every(function (j) { return !d3(R.map(function (z) { return z.filter(function (_, i) { return i !== j; }); })); })) continue;
  var C = [b * e, -2 * a * e], dis = [[a, -b, c, e], [a, b, c, -e], [a, -b, c, -e], [a, b, -c, e], [a + 1, b, c, e]].filter(function (z) { return z.some(function (v, i) { return v !== [a, b, c, e][i]; }); }).map(function (z) { return con.apply(null, z); });
  return { a: a, b: b, c: c, e: e, D: D, P: L, C: C, eq: con(a, b, c, e), dis: dis };
 }
}
function quale(r, k) { return dom(r, 'Tipo della conica', TC[k.D > 0 ? 0 : 1], TC, 'La matrice della parte quadratica ha determinante ' + fraz(k.D, 4) + ', ' + (k.D > 0 ? 'positivo: ellisse, che ha punti reali perché passa per quelli dati.' : 'negativo: iperbole.') + ' La matrice completa 3×3 ha determinante ' + fraz(-k.a * k.e * k.e, 4) + ', diverso da zero: non è degenere.'); }
var F4 = {
 fascio: function (r) {
  var k = fascio(r, 3), c = function (s, q) { return vet([s * k.C[0], q * k.C[1]], k.D); };
  return { testo: 'Determinare, se esiste, una conica che passa per ' + ['P₁ = (0, 0)'].concat(k.P.map(function (p, i) { return 'P' + '₂₃₄'[i] + ' = ' + vet(p); })).join(', ') + ' e che ha in P₁ come tangente l\'asse delle ascisse.', dati: {}, domande: [
   dom(r, 'La conica', k.eq, k.dis.concat('non esiste'), 'Passare per P₁ con tangente y = 0 lascia ax² + bxy + cy² + ey = 0. Gli altri tre punti danno tre equazioni lineari in a, b, c, e: la soluzione è una sola a meno di un fattore, ' + k.eq + '.'), quale(r, k),
   dom(r, 'Centro', c(1, 1), [c(-1, 1), c(1, -1), c(-1, -1), vet([k.C[1], k.C[0]], k.D), '(0, 0)'], 'Si annullano le due derivate: ' + somma([[2 * k.a, 'x'], [k.b, 'y']]) + ' = 0 e ' + somma([[k.b, 'x'], [2 * k.c, 'y'], [k.e, '']]) + ' = 0.')] };
 },
 centro: function (r) {
  var k = fascio(r, 1), C = k.C, re = function (p) { return 'y = ' + fraz(p, k.D); };
  return { testo: 'Determinare, se esiste, una conica che passa per P₁ = (0, 0) e P₂ = ' + vet(k.P[0]) + ', che ha in P₁ come tangente l\'asse delle ascisse e che ha centro in C = ' + vet(C, k.D) + '.', dati: {}, domande: [
   dom(r, 'La conica', k.eq, k.dis.concat('non esiste'), 'Per P₁ con tangente y = 0: ax² + bxy + cy² + ey = 0. Il centro annulla le derivate: 2ax + by = 0 e bx + 2cy + e = 0 in C. Con il passaggio per P₂ sono tre equazioni lineari e resta una sola conica: ' + k.eq + '.'), quale(r, k),
   dom(r, 'Tangente nel punto simmetrico di P₁ rispetto al centro', re(2 * C[1]), [re(C[1]), re(-2 * C[1]), 'x = ' + fraz(2 * C[0], k.D), 'y = 0', re(3 * C[1])], 'La conica è simmetrica rispetto a C: la simmetria porta la tangente in P₁ in una retta parallela, che passa per 2C = ' + vet([2 * C[0], 2 * C[1]], k.D) + '.')] };
 },
 parametro: function (r) {
  var k = ri(r, 1, 4), s = 2 * k * k, d = pick(r, [2, -1]), n = pick(r, [-3, -2, -1, 1, 2, 3]), R2 = k === 1 ? '√2' : k + '√2', eq = somma([[1, 'x²'], [2, 'txy'], [s, 'y²'], [-2 * n, 'x'], [d * n * n, '']]) + ' = 0', z = d === 2 ? k : 2 * k;
  return { testo: 'Al variare di t reale si consideri la conica di equazione\n' + eq, dati: {}, domande: [
   dom(r, 'Per quali t è degenere?', 't = ' + z + ', t = −' + z, ['t = ' + z, 't = ' + R2 + ', t = −' + R2, 't = 0', 'per nessun t', 't = ' + 3 * k + ', t = −' + 3 * k], 'Determinante della matrice 3×3: ' + (n * n === 1 ? '' : n * n + '·(') + (d === 2 ? s + ' − 2t²' : 't² − ' + 2 * s) + (n * n === 1 ? '' : ')') + '. Si annulla per t = ±' + z + '.'),
   dom(r, 'Per quali t è un\'ellisse non degenere con punti reali?', d === 2 ? k + ' < |t| < ' + R2 : '|t| < ' + R2, ['|t| < ' + R2, '|t| < ' + k, '|t| > ' + R2, k + ' < |t| < ' + R2, 'per nessun t'], 'La parte quadratica è definita quando t² < ' + s + ', cioè |t| < ' + R2 + '. ' + (d === 2 ? 'Ci sono punti reali solo se il determinante completo è negativo, t² > ' + k * k + ': per |t| < ' + k + ' l\'insieme è vuoto (per t = 0 è (x ' + (n > 0 ? '− ' : '+ ') + Math.abs(n) + ')² + ' + s + 'y² = −' + n * n + ').' : 'Il determinante completo in quell\'intervallo è sempre negativo, quindi l\'ellisse ha sempre punti reali.')),
   dom(r, 'Per quali t è una parabola?', 't = ' + R2 + ', t = −' + R2, ['per nessun t', 't = ' + z + ', t = −' + z, 't = 0', 't = ' + R2], 'Serve il determinante della parte quadratica uguale a zero, t² = ' + s + ', e lì la matrice completa non è singolare.'),
   dom(r, 'Per t = ' + z + ' che cos\'è?', d === 2 ? 'un punto' : 'due rette incidenti', ['un punto', 'due rette incidenti', 'due rette parallele', 'una retta doppia', 'l\'insieme vuoto'], d === 2 ? 'È degenere e la parte quadratica è definita positiva (' + k * k + ' < ' + s + '): resta un solo punto reale.' : 'È degenere e la parte quadratica è indefinita (' + z * z + ' > ' + s + '): due rette che si incontrano.')] };
 },
 assi: function (r) {
  for (;;) {
   var b = pick(r, [-4, -1, 1, 4]), a = ri(r, 0, 6), m = pick(r, [1, 2]), h = [ri(r, -2, 3), ri(r, -2, 3)], B = Math.abs(b), l1 = a + b, l2 = a - b; if (a === B || !h[0] && !h[1] || Math.abs(l1 * l2) > 40) continue;
   var K = Math.abs(l1 * l2) * m * m, el = a > B, n = m * Math.sqrt(B), u = el === (b > 0) ? [1, -1] : [1, 1], w = [1, -u[1]], S = [rad(Math.abs(l2) * m * m), rad(Math.abs(l1) * m * m)], ql = function (x, y) { return a * x * x + 2 * b * x * y + a * y * y; };
   var fu = function (d) { return vet([h[0] + n * d[0], h[1] + n * d[1]]) + ' e ' + vet([h[0] - n * d[0], h[1] - n * d[1]]); }, eq = somma([[a, 'x²'], [2 * b, 'xy'], [a, 'y²'], [-2 * (a * h[0] + b * h[1]), 'x'], [-2 * (b * h[0] + a * h[1]), 'y'], [ql(h[0], h[1]) - K, '']]) + ' = 0', no = function (z) { return el ? 'semiassi ' + z[0] + ' e ' + z[1] : 'semiasse trasverso ' + z[0] + ', non trasverso ' + z[1]; }, SS = el ? S : l1 > 0 ? S : [S[1], S[0]];
   if (el) SS = Math.abs(l2) > Math.abs(l1) ? S : [S[1], S[0]];
   var K2 = rad(K), xc = function (p, q) { return vet([p, q]); };
   return { testo: 'Si consideri la conica di equazione\n' + eq, dati: {}, domande: [
    dom(r, 'Tipo e centro', (el ? 'ellisse' : 'iperbole') + ' di centro ' + xc(h[0], h[1]), [(el ? 'iperbole' : 'ellisse') + ' di centro ' + xc(h[0], h[1]), (el ? 'ellisse' : 'iperbole') + ' di centro ' + (h[0] === -h[0] && h[1] === -h[1] ? '(1, 1)' : xc(-h[0], -h[1])), 'parabola, senza centro', 'coppia di rette incidenti in ' + xc(h[0], h[1])], 'Il centro annulla le derivate. Trasportando lì l\'origine resta ' + somma([[a, 'X²'], [2 * b, 'XY'], [a, 'Y²']]) + ' = ' + K + '. Gli autovalori della parte quadratica sono ' + fraz(l1) + ' su (1, 1) e ' + fraz(l2) + ' su (1, −1): ' + (el ? 'stesso segno, ellisse.' : 'segni opposti, iperbole.')),
    dom(r, el ? 'Semiassi, dal maggiore' : 'Semiassi', no(SS), [no([SS[1], SS[0]]), no([rad(Math.abs(l1 * l1) || 1), rad(Math.abs(l2 * l2))]), no([K2, '1']), no([rad(4 * Math.abs(l2) * m * m), rad(4 * Math.abs(l1) * m * m)]), no([K2, K2]), no([rad(9 * Math.abs(l2) * m * m), rad(Math.abs(l1) * m * m)]), no([rad(2 * K), rad(3 * K)]), no([rad(5 * K), rad(3 * K)])], 'Nelle coordinate degli assi principali ' + fraz(l1) + 'u² + (' + fraz(l2) + ')v² = ' + K + ': i quadrati dei semiassi sono ' + K + ' diviso il modulo degli autovalori, cioè ' + Math.abs(l2) * m * m + ' lungo (1, 1) e ' + Math.abs(l1) * m * m + ' lungo (1, −1).'),
    dom(r, 'Fuochi', fu(u), [fu(w), fu([1, 0]), fu([0, 1]), fu([2 * u[0], 2 * u[1]])], (el ? 'c² è la differenza' : 'c² è la somma') + ' dei quadrati dei semiassi: ' + 2 * B * m * m + '. I fuochi stanno sull\'asse ' + (el ? 'maggiore' : 'trasverso') + ', di direzione ' + vet(u) + ', a distanza ' + rad(2 * B * m * m) + ' dal centro.')] };
  }
 }
};

/* ================= quadriche ================= */
var TQ = ['ellissoide', 'iperboloide a una falda', 'iperboloide a due falde', 'cilindro ellittico', 'due piani paralleli', 'cono', 'insieme vuoto'];
var F5 = {
 simmetrica: function (r) {
  var m = pick(r, [2, 4, 6]), c = ri(r, 1, 6), v = pick(r, [[1, 1, 1], [1, 1, -1], [1, -1, 1], [-1, 1, 1]]), h = m / 2, su = r() < 0.5, t0 = su ? m + ri(r, 1, 3) : -h - ri(r, 1, 3), sg = [v[0] * v[1], v[1] * v[2], v[0] * v[2]], M = m === 1 ? '' : m;
  return { testo: 'Al variare di t reale si consideri la quadrica di equazione\n' + M + '(x² + y² + z²) + 2t(' + somma([[sg[0], 'xy'], [sg[1], 'yz'], [sg[2], 'xz']]) + ') = ' + c, dati: {}, domande: [
   dom(r, 'Per quali t è un ellissoide?', '−' + h + ' < t < ' + m, ['|t| < ' + m, '|t| < ' + h, '−' + m + ' < t < ' + h, 't > −' + h], 'Autovalori della parte quadratica: ' + m + ' + 2t sul vettore ' + vet(v) + ' e ' + m + ' − t, doppio, sul piano ortogonale. Il termine noto è positivo: servono tutti positivi.'),
   dom(r, 'Che cos\'è per t = ' + fraz(t0) + '?', TQ[su ? 2 : 1], TQ.slice(0, 4), 'Autovalori ' + fraz(m + 2 * t0) + ', ' + fraz(m - t0) + ', ' + fraz(m - t0) + ': ' + (su ? 'uno positivo e due negativi, due falde.' : 'due positivi e uno negativo, una falda.')),
   dom(r, 'Che cos\'è per t = ' + m + '?', TQ[4], [TQ[3], TQ[0], TQ[5], TQ[6]], 'Resta un solo autovalore non nullo, ' + 3 * m + ': l\'equazione diventa ' + (m === 1 ? '' : m) + '(' + somma([[v[0], 'x'], [v[1], 'y'], [v[2], 'z']]) + ')² = ' + c + ', cioè due piani paralleli.'),
   dom(r, 'Che cos\'è per t = −' + h + '?', TQ[3], [TQ[4], TQ[1], TQ[5], TQ[0]], 'Autovalori 0, ' + 3 * h + ', ' + 3 * h + ': un cilindro (qui a sezione circolare) con asse nella direzione ' + vet(v) + '.')] };
 },
 completare: function (r) {
  var h = pick(r, [-3, -2, -1, 1, 2, 3]), b = ri(r, 2, 5), p = ri(r, 3, 6), tm = ri(r, 1, p - 1), tn = -ri(r, 1, 4), q = h * h;
  return { testo: 'Al variare di t reale si consideri la quadrica di equazione\n' + somma([[1, 'x²'], [b, 'y²']]) + ' + (t − ' + p + ')z² ' + (h > 0 ? '− ' : '+ ') + 2 * Math.abs(h) + 'x = t − ' + q, dati: {}, domande: [
   dom(r, 'Per quali t è un cono?', 't = 0', ['t = ' + p, 't = ' + q, 'per nessun t', 't = ' + (p + q)], 'Si completa il quadrato: (x ' + (h > 0 ? '− ' : '+ ') + Math.abs(h) + ')² + ' + b + 'y² + (t − ' + p + ')z² = t. Per t = 0 il secondo membro è zero e i segni sono due positivi e uno negativo.'),
   dom(r, 'Che cos\'è per t = ' + tm + '?', TQ[1], [TQ[0], TQ[2], TQ[5], TQ[3]], 'Segni (+, +, −) e secondo membro ' + tm + ' > 0: una falda.'),
   dom(r, 'Che cos\'è per t = ' + fraz(tn) + '?', TQ[2], [TQ[1], TQ[6], TQ[0], TQ[5]], 'Segni (+, +, −) e secondo membro ' + fraz(tn) + ' < 0. Cambiando segno a tutto: un quadrato positivo e due negativi uguale a un numero positivo, due falde.'),
   dom(r, 'Che cos\'è per t = ' + p + '?', TQ[3], [TQ[0], TQ[4], TQ[1], TQ[5]], 'Il termine in z² sparisce: resta un\'ellisse nel piano xy, ripetuta lungo z.')] };
 }
};

var NOMI = { parametro: 'Matrice con un parametro', spettrale: 'Matrici simmetriche e forme quadratiche', metrica: 'Proiezioni e isometrie', coniche: 'Coniche', quadriche: 'Quadriche' }, TIPI = ['parametro', 'spettrale', 'metrica', 'coniche', 'quadriche'], FAM = { parametro: F1, spettrale: F2, metrica: F3, coniche: F4, quadriche: F5 };
var SCRITTO = [['parametro', 'parametro', 'spettrale', 'metrica'], ['coniche', 'coniche', 'quadriche']];
function genera(tipo, seme, fam) { var r = rng(seme), F = FAM[tipo], f = fam || pick(r, Object.keys(F)), e = F[f](r); e.tipo = tipo; e.fam = f; e.titolo = NOMI[tipo]; e.seme = seme; return e; }
/* i due esercizi di una prova: il seme decide anche il tipo */
function scritto(semi) { return semi.map(function (s, i) { return genera(pick(rng(s + 77), SCRITTO[i]), s); }); }
/* 15 punti a esercizio divisi tra le domande; vale solo la risposta giusta e giustificata sul foglio */
function punti(e, ris, gius) { var n = e.domande.length; return e.domande.reduce(function (p, q, i) { return p + (ris[i] === q.ok && gius[i] ? 15 / n : 0); }, 0); }
var VERE = [{ n: '2° compitino del 26/05/2026', e: [
 { tipo: 'parametro', titolo: 'Esercizio 1', testo: 'Nello spazio euclideo di dimensione 3, con il prodotto scalare standard, A è associata in una base ortonormale alla matrice\n[[(3/2)t, 0, −(1/2)t + 1], [0, −2, 0], [−(1/2)t + 1, 0, (3/2)t]]\ncon t numero reale.', domande: [
  { d: 'Per quali t la matrice non ha tre autovalori distinti?', o: ['t = −3, t = −1/2, t = 2', 't = 2', 't = −3, t = 2', 't = −1/2, t = 1, t = 2'], ok: 0, s: '(0, 1, 0) è autovettore con autovalore −2. Nel blocco che resta le righe hanno somma t + 1 (autovettore (1, 0, 1)) e differenza 2t − 1 (autovettore (1, 0, −1)). t + 1 = −2 dà t = −3; 2t − 1 = −2 dà t = −1/2; t + 1 = 2t − 1 dà t = 2.' },
  { d: 'Per quali t A non è diagonalizzabile?', o: ['t = −3, t = −1/2, t = 2', 'per nessun t', 't = 2', 't = 0'], ok: 1, s: 'La matrice è simmetrica per ogni t: per il teorema spettrale è sempre diagonalizzabile.' },
  { d: 'Per quali t esiste una base ortonormale di autovettori, e quale?', o: ['solo per t diverso da −3, −1/2, 2: (0, 1, 0), (1, 0, 1)/√2, (1, 0, −1)/√2', 'per ogni t: (1, 0, 0), (0, 1, 0), (0, 0, 1)', 'solo per t = 0: (0, 1, 0), (1, 0, 1)/√2, (1, 0, −1)/√2', 'per ogni t: (0, 1, 0), (1, 0, 1)/√2, (1, 0, −1)/√2'], ok: 3, s: 'I tre autovettori non dipendono da t, sono ortogonali e vanno divisi per la norma. Quando due autovalori coincidono la stessa base continua a funzionare.' }] },
 { tipo: 'coniche', titolo: 'Esercizio 2', testo: 'Determinare, se esiste, una conica che passa per P₁ = (0, 0), P₂ = (−1, 2), P₃ = (2, 1), che ha in P₁ come tangente l\'asse delle ascisse e che ha centro in C = (5/2, 5).', domande: [
  { d: 'La conica', o: ['non esiste', '2x² + 2xy + y² − 5y = 0', '2x² − 2xy + y² − 5y = 0', 'x² − 2xy + 2y² − 5y = 0'], ok: 2, s: 'Fascio delle coniche per i tre punti con quella tangente: λy(x + 3y − 5) + μ(2x + y)(x − 2y) = 0. La condizione sul centro dà λ = μ. Controllo: in (5/2, 5) si annullano 4x − 2y e −2x + 2y − 5. Le condizioni sono una in più del necessario, quindi il controllo finale fa parte della risposta.' }] }
] }];
g.Alg2Prove = { TIPI: TIPI, NOMI: NOMI, FAM: FAM, SCRITTO: SCRITTO, VERE: VERE, rng: rng, genera: genera, scritto: scritto, punti: punti };
if (typeof module !== 'undefined') module.exports = g.Alg2Prove;
})(typeof window !== 'undefined' ? window : globalThis);
