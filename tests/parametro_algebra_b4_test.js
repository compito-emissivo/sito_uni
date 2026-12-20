/* Test del laboratorio "Sistemi con parametro k" del Blocco 4 di Algebra (materie/algebra/b4/atlante.js).
 * Controlli indipendenti: le entrate lette vengono confrontate con le formule calcolate a mano; per ogni sistema l'esito
 * dichiarato (generico o nei valori speciali) viene confrontato, k per k su una griglia di razionali, con un Gauss in
 * virgola mobile scritto qui; gli esempi delle schede danno le stesse risposte di materie/algebra/b4/dati.js. */
var C = require('../materie/algebra/core/esatto.js');
global.AlgCore = C;
var B4 = require('../materie/algebra/b4/atlante.js'), A = B4._core, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function rangoF(M) {
 M = M.map(function (r) { return r.slice(); }); var m = M.length, n = M[0].length, r = 0;
 for (var c = 0; c < n && r < m; c++) {
  var p = r; for (var i = r + 1; i < m; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
  if (Math.abs(M[p][c]) < 1e-9) continue; var tmp = M[p]; M[p] = M[r]; M[r] = tmp;
  for (i = r + 1; i < m; i++) { var f = M[i][c] / M[r][c]; for (var j = c; j < n; j++) M[i][j] -= f * M[r][j]; } r++;
 }
 return r;
}
// valuta un polinomio in virgola mobile direttamente dai coefficienti (Horner scritto qui)
function evF(p, x) { var s = 0; for (var i = p.length - 1; i >= 0; i--) s = s * x + C.toNum(p[i]); return s; }
function esitoF(M, n, x) {
 var F = M.map(function (r) { return r.map(function (p) { return evF(p, x); }); });
 var rA = rangoF(F.map(function (r) { return r.slice(0, n); })), rAb = rangoF(F);
 return rAb > rA ? { tipo: 'nessuna', dim: -1 } : { tipo: rA === n ? 'unica' : 'infinite', dim: n - rA };
}
function dichiarato(an, x) { var s = an.speciali.filter(function (z) { return C.eq(z.k, x); })[0]; return s ? { tipo: s.tipo, dim: s.dim } : an.gen; }
var GRIGLIA = []; for (var i = -24; i <= 24; i++) GRIGLIA.push(C.q(i, 4));
function coerente(P) { // ogni k della griglia e ogni valore speciale: esito dichiarato = esito in virgola mobile
 var an = A.analizzaK(P.M, P.n), bad = [];
 GRIGLIA.concat(an.speciali.map(function (s) { return s.k; })).forEach(function (x) {
  var d = dichiarato(an, x), f = esitoF(P.M, P.n, C.toNum(x)), e = A.esitoIn(P.M, P.n, x);
  if (d.tipo !== f.tipo || d.dim !== f.dim || e.tipo !== f.tipo || e.dim !== f.dim) bad.push(C.str(x));
 });
 return bad;
}

/* --- polinomi ed entrate --- */
var casi = [['1-k', function (k) { return 1 - k; }], ['2k+1', function (k) { return 2 * k + 1; }], ['k^2-1', function (k) { return k * k - 1; }], ['k(k-1)', function (k) { return k * (k - 1); }],
 ['(k+1)/2', function (k) { return (k + 1) / 2; }], ['-k²+3', function (k) { return -k * k + 3; }], ['3/4', function () { return 0.75; }], ['−2k', function (k) { return -2 * k; }], ['2*(k-3)^2', function (k) { return 2 * (k - 3) * (k - 3); }]];
t('parsePoly: 9 entrate tipiche, valori uguali alle formule in 7 punti', casi.every(function (c) { var p = A.parsePoly(c[0], 'k'); return p && [-3, -1, 0, 0.5, 1, 2, 5].every(function (x) { return Math.abs(evF(p, x) - c[1](x)) < 1e-12; }); }));
t('parsePoly: rifiuta testo sbagliato', ['', 'k+', '2**k', '(k', 'x', '1/k', 'k^9'].every(function (s) { return A.parsePoly(s, 'k') === null; }));
t('pstr: k² − 3k + 2, (1/2)k − 1, −k', A.pstr(A.parsePoly('k^2-3k+2', 'k')) === 'k² − 3k + 2' && A.pstr(A.parsePoly('k/2-1', 'k')) === '(1/2)k − 1' && A.pstr(A.parsePoly('-k', 'k')) === '−k');
t('pgcd((k−1)²(k+2), (k−1)(k+5)) = k − 1', A.pstr(A.pgcd(A.parsePoly('(k-1)^2(k+2)', 'k'), A.parsePoly('(k-1)(k+5)', 'k'))) === 'k − 1');
(function () { var p = A.parsePoly('(2k-1)(k+3)^2(k^2+1)', 'k'), R = A.radiciRazionali(p);
 t('radici razionali di (2k−1)(k+3)²(k²+1): −3 e 1/2, resta k² + 1', R.radici.map(C.str).join(',') === '-3,1/2' && A.pstr(R.resto) === 'k² + 1' && R.completo); })();
t('radici razionali di k³ − k: −1, 0, 1', A.radiciRazionali(A.parsePoly('k^3-k', 'k')).radici.map(C.str).join(',') === '-1,0,1');
t('detP 2×2 con k: det [[1, k], [k, 1]] = 1 − k²', A.pstr(A.detP([[A.parsePoly('1', 'k'), A.parsePoly('k', 'k')], [A.parsePoly('k', 'k'), A.parsePoly('1', 'k')]])) === '−k² + 1');

/* --- lettura del sistema --- */
var p1 = A.parseSistemaK('k 1 1 | 0\n1 k 1 | 0\n1 1 k | 0');
t('parseSistemaK: 3×3 con k', p1.M && p1.n === 3 && p1.sym === 'k');
t('parseSistemaK: λ e c accettati come nome del parametro', A.parseSistemaK('λ 1 | 1; 1 λ | 1').sym === 'λ' && A.parseSistemaK('1 c | c^2').sym === 'c');
t('parseSistemaK: errori (due parametri, niente |, nessun parametro, termine noto con spazi)', !!A.parseSistemaK('k t | 1').err && !!A.parseSistemaK('1 k 2').err && !!A.parseSistemaK('1 2 | 3').err && !!A.parseSistemaK('1 k | 2 k').err);
t('parseSistemaK: entrate tra parentesi con spazi interni', (function () { var q = A.parseSistemaK('(1 - k) 2 | (k + 1)'); return q.M && q.n === 2 && Math.abs(evF(q.M[0][0], 3) + 2) < 1e-12; })());
t('testoSistemaK → parseSistemaK dà la stessa matrice', (function () { var q = A.parseSistemaK(A.testoSistemaK(p1.M, 'k')); return q.M.every(function (r, i) { return r.every(function (p, j) { return A.pstr(p) === A.pstr(p1.M[i][j]); }); }); })());

/* --- esempi: risultati attesi calcolati a mano --- */
function an(txt) { var P = A.parseSistemaK(txt); return { P: P, an: A.analizzaK(P.M, P.n) }; }
function sp(a) { return a.an.speciali.map(function (s) { return C.str(s.k) + ':' + s.tipo + s.dim; }).join(' '); }
var E = {}; A.ESEMPI_K.forEach(function (x) { E[x[0]] = an(x[2]); });
// Scheda 5 es. 1a (dati.js, risposta b): solo 0 per λ ≠ 1, −2; λ = 1 piano; λ = −2 retta
t('Scheda 5, 1a: unica per k ≠ 1, −2; k = 1 piano (2 parametri); k = −2 retta', E.S51a.an.gen.tipo === 'unica' && sp(E.S51a) === '-2:infinite1 1:infinite2', sp(E.S51a));
// Scheda 5 es. 1b (risposta b): retta per λ ≠ −1/2, piano per λ = −1/2
t('Scheda 5, 1b: 1 parametro per k ≠ −1/2, 2 parametri per k = −1/2', E.S51b.an.gen.tipo === 'infinite' && E.S51b.an.gen.dim === 1 && sp(E.S51b) === '-1/2:infinite2', sp(E.S51b));
(function () { var e = A.esitoIn(E.S51b.P.M, 4, C.q(-1, 2)); t('Scheda 5, 1b con k = −1/2: (−2, 1, 1, 0) e (−2, 1, 0, 1) sono soluzioni', C.stessoSpan(e.s.base, C.M([[-2, 1, 1, 0], [-2, 1, 0, 1]]))); })();
// Scheda 5 es. 1c (risposta a): λ = −2 sola soluzione (−1, −1), altrimenti nessuna
(function () { var e = A.esitoIn(E.S51c.P.M, 2, C.Q(-2)); t('Scheda 5, 1c: nessuna per k ≠ −2; k = −2 sola soluzione (−1, −1)', E.S51c.an.gen.tipo === 'nessuna' && sp(E.S51c) === '-2:unica0' && C.vstr(e.s.x0) === '(-1, -1)'); })();
// costruiti: [[1,k],[k,1]] | (1,1): det 1 − k²; k = 1 righe uguali (retta), k = −1 x − y = 1 e −x + y = 1 (impossibile)
t('k22: unica per k ≠ ±1, k = 1 retta, k = −1 nessuna', E.k22.an.gen.tipo === 'unica' && sp(E.k22) === '-1:nessuna-1 1:infinite1', sp(E.k22));
t('kpar: piani paralleli (nessuna) tranne k = 2 (stesso piano)', E.kpar.an.gen.tipo === 'nessuna' && sp(E.kpar) === '2:infinite2', sp(E.kpar));
t('kret: 2·(1, 2) = (2, 4) e 2·3 = 6: unica tranne k = 4 (stessa retta)', E.kret.an.gen.tipo === 'unica' && sp(E.kret) === '4:infinite1', sp(E.kret));
// Maffei 11.3: R2 − R4 ... somma R3 + R4 = (1,1,5,4 | c+7); il conto a mano dà compatibilità solo per c² = 4
t('Maffei 11.3: soluzioni solo per c = ±2 (una retta), altrimenti nessuna', E.M113.an.gen.tipo === 'nessuna' && sp(E.M113) === '-2:infinite1 2:infinite1', sp(E.M113));
(function () { // controllo diretto: con c = 2 la soluzione particolare trovata soddisfa le 4 equazioni originali scritte qui
 var e = A.esitoIn(E.M113.P.M, 4, C.Q(2)), x = e.s.x0.map(C.toNum), c = 2;
 var eq = [2 * x[0] - x[1] + x[2] + 6 * x[3] - 13, x[0] + x[1] + 5 * x[2] + 3 * x[3] - (c * c + 4), x[1] + 3 * x[2] + x[3] - c, x[0] + 2 * x[2] + 3 * x[3] - 7];
 t('Maffei 11.3, c = 2: la soluzione soddisfa il sistema originale', eq.every(function (v) { return Math.abs(v) < 1e-9; }));
})();
Object.keys(E).forEach(function (k) { var bad = coerente(E[k].P); t('esempio ' + k + ': esito dichiarato = Gauss in virgola mobile su 49 valori di k e nei valori speciali', !bad.length, bad.join(' ')); });

/* --- radici irrazionali: segnalate, non classificate --- */
(function () { var a = an('1 k | 1\nk 2 | 1');
 t('k² = 2: nessun valore speciale razionale, segnalato k² − 2', !a.an.speciali.length && a.an.irrazionali.length === 1 && A.pstr(a.an.irrazionali[0]) === 'k² − 2');
 t('k² = 2: il riassunto lo dice', /radici irrazionali di k² − 2 = 0/.test(A.riassuntoK(a.an, 2, 'k').join(' ')));
 t('k² = 2: esiti razionali coerenti', !coerente(a.P).length); })();

/* --- sistemi casuali: coerenza esatta / virgola mobile --- */
(function () {
 var bad = 0, tot = 0;
 for (var it = 0; it < 150; it++) {
  var S = A.genSistemaK(); if (!S) { bad++; continue; } tot++;
  if (coerente(S).length) bad++;
 }
 t('150 sistemi generati: esito dichiarato coerente su tutta la griglia', bad === 0 && tot === 150, bad + ' errati');
 // sistemi casuali generici (anche con k di grado 2 e radici irrazionali), non filtrati
 var bad2 = 0;
 for (it = 0; it < 120; it++) {
  var n = 2 + (it % 2), m = 2 + (it % 3 === 0 ? 1 : 0), M = [];
  for (var i = 0; i < m; i++) { var r = []; for (var j = 0; j <= n; j++) r.push(A.parsePoly(String(Math.floor(Math.random() * 7) - 3), 'k')); M.push(r); }
  M[it % m][it % (n + 1)] = A.parsePoly(['k', 'k^2-2', '2k-1', 'k^2-k', '1-k'][it % 5], 'k');
  if (coerente({ M: M, n: n }).length) bad2++;
 }
 t('120 sistemi casuali non filtrati (anche grado 2): coerenti', bad2 === 0, bad2 + ' errati');
})();

/* --- domande --- */
(function () {
 var bad = [];
 for (var it = 0; it < 60; it++) {
  var e = A.genParametro(['kvalore', 'kgenerico', 'knessuna', 'kinfinite'][it % 4]); if (!e) { bad.push('null'); continue; }
  var OPZ = ['nessuna', 'unica', 'infinite'];
  if (e.tipo === 'kvalore' && OPZ[e.ok] !== esitoF(e.M, e.n, C.toNum(e.k0)).tipo) bad.push('kvalore');
  if (e.tipo === 'kgenerico') { var x = 0.3141; if (OPZ[e.ok] !== esitoF(e.M, e.n, x).tipo) bad.push('kgenerico'); }
  if (e.tipo === 'knessuna' || e.tipo === 'kinfinite') {
   var vol = e.tipo === 'knessuna' ? 'nessuna' : 'infinite';
   // controllo indipendente: tra i valori a passo 1/2 in [−5, 5] quelli con l'esito voluto sono esattamente e.att
   var trov = []; for (var i = -10; i <= 10; i++) if (esitoF(e.M, e.n, i / 2).tipo === vol) trov.push(C.q(i, 2));
   if (!A.verificaValori(trov.map(C.str).join(', '), e.att).ok) bad.push(e.tipo);
  }
 }
 t('60 domande generate: la risposta giusta coincide con il Gauss in virgola mobile', !bad.length, bad.join(','));
})();
t('verificaValori: ordine e ripetizioni non contano', A.verificaValori('1, -2', [C.Q(-2), C.Q(1)]).ok && A.verificaValori('-2; 1; 1', [C.Q(-2), C.Q(1)]).ok && A.verificaValori('1 e −2', [C.Q(-2), C.Q(1)]).ok);
t('verificaValori: valori mancanti o in più sono sbagliati, testo dà un messaggio', !A.verificaValori('1', [C.Q(-2), C.Q(1)]).ok && !A.verificaValori('1, -2, 3', [C.Q(-2), C.Q(1)]).ok && !!A.verificaValori('boh', [C.Q(1)]).msg);
t('verificaValori: frazioni e "nessuno"', A.verificaValori('-1/2', [C.q(-1, 2)]).ok && A.verificaValori('0.5', [C.q(1, 2)]).ok && A.verificaValori('nessuno', []).ok);

/* --- strumenti e unità --- */
(function () {
 global.SITO = { blocco: function (b) { global._b4 = b; } }; require('../materie/algebra/b4/dati.js');
 var unita = []; global._b4.dispense.forEach(function (d) { d.unita.forEach(function (u) { unita.push(u.id); }); });
 var T = {}; B4.tools.forEach(function (x) { T[x.id] = x; });
 t('tool "parametro" visibile, "kesito" e "kvalori" nascosti', T.parametro && !T.parametro.nascosto && T.kesito.nascosto && T.kvalori.nascosto);
 t('le unità dei nuovi tool esistono nel Blocco 4', ['parametro', 'kesito', 'kvalori'].every(function (id) { return T[id].units.every(function (u) { return unita.indexOf(u) >= 0; }); }));
})();

console.log(ok + ' passati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
