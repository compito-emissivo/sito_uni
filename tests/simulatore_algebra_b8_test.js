/* Test del simulatore del compitino di Algebra (materie/algebra/b8/simulatore.js) e dei dati del Blocco 8.
 * 1) Compitino vero del 18/02/2026: le risposte calcolate dal sito coincidono con le soluzioni del prof (scritte qui a mano dal
 *    PDF "primo parziale_18_02_2026.pdf") e le verifiche accettano le risposte del prof, anche nelle forme diverse che lui ammette.
 * 2) Compitini casuali (molti semi): ogni risposta è ricontrollata con calcoli indipendenti scritti qui, in virgola mobile o con
 *    un'aritmetica razionale propria (non quella del nucleo): MCD con un Euclide scritto qui, complessi in virgola mobile,
 *    proiezione come punto della retta con P − R ortogonale, nucleo con Gauss proprio, matrici di φ dalla definizione,
 *    U + W e U ∩ W con ranghi propri e Grassmann, esistenza di A costruendola davvero (o mostrando il conto che la esclude).
 * 3) Le verifiche delle risposte libere accettano le risposte giuste in altre forme (multipli, altre basi, altre equazioni)
 *    e rifiutano quelle sbagliate. */
var C = require('../materie/algebra/core/esatto.js');
global.AlgCore = C;
global.window = undefined;
global.SITO = undefined; require('../js/core/registro.js'); require('../materie/algebra/materia.js');
[1, 2, 3, 4, 5, 6, 7].forEach(function (n) { require('../materie/algebra/b' + n + '/dati.js'); });
require('../materie/algebra/b8/dati.js');
var A8 = require('../materie/algebra/b8/simulatore.js'), K = A8._core, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; if (!c || process.env.V) console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }

/* ---------- aritmetica indipendente ---------- */
function F(n, d) { n = BigInt(n); d = d === undefined ? 1n : BigInt(d); if (d < 0n) { n = -n; d = -d; } var a = n < 0n ? -n : n, b = d; while (b) { var r = a % b; a = b; b = r; } if (a > 1n) { n /= a; d /= a; } return { n: n, d: d }; }
function fa(x, y) { return F(x.n * y.d + y.n * x.d, x.d * y.d); }
function fs(x, y) { return F(x.n * y.d - y.n * x.d, x.d * y.d); }
function fm(x, y) { return F(x.n * y.n, x.d * y.d); }
function fd(x, y) { return F(x.n * y.d, x.d * y.n); }
function fz(x) { return x.n === 0n; }
function num(x) { return Number(x.n) / Number(x.d); }
function daC(x) { return F(x.n, x.d); } // dal formato del nucleo (stessi campi) a quello di qui
// polinomi: array di F dal grado 0, coefficienti reali
function pn(p) { p = p.slice(); while (p.length && fz(p[p.length - 1])) p.pop(); return p; }
function pmod(a, b) { a = pn(a); b = pn(b); while (a.length >= b.length && a.length) { var c = fd(a[a.length - 1], b[b.length - 1]), k = a.length - b.length; for (var i = 0; i < b.length; i++) a[i + k] = fs(a[i + k], fm(c, b[i])); a = pn(a); } return a; }
function pgcd(a, b) { a = pn(a); b = pn(b); while (b.length) { var r = pmod(a, b); a = b; b = r; } var lc = a[a.length - 1]; return a.map(function (x) { return fd(x, lc); }); }
function dalB2(p) { return p.map(function (c) { return daC(c[0]); }); }
function pTesto(p) { return p.map(function (x) { return x.n + '/' + x.d; }).join(','); }
// virgola mobile: rango, prodotto, soluzione
function rank(M) {
 M = M.map(function (r) { return r.map(function (x) { return typeof x === 'number' ? x : num(x); }); }); if (!M.length) return 0;
 var r = 0, m = M.length, n = M[0].length;
 for (var c = 0; c < n && r < m; c++) {
  var p = r; for (var i = r + 1; i < m; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
  if (Math.abs(M[p][c]) < 1e-9) continue; var tmp = M[p]; M[p] = M[r]; M[r] = tmp;
  for (i = 0; i < m; i++) if (i !== r) { var f = M[i][c] / M[r][c]; for (var j = c; j < n; j++) M[i][j] -= f * M[r][j]; }
  r++;
 }
 return r;
}
function fl(M) { return M.map(function (r) { return r.map(function (x) { return typeof x === 'number' ? x : num(x); }); }); }
function mm(A, B) { return A.map(function (r) { return B[0].map(function (_, j) { return r.reduce(function (s, x, k) { return s + x * B[k][j]; }, 0); }); }); }
function tr(A) { return A[0].map(function (_, j) { return A.map(function (r) { return r[j]; }); }); }
function vicino(A, B) { return A.length === B.length && A.every(function (r, i) { return r.length === B[i].length && r.every(function (x, j) { return Math.abs(x - B[i][j]) < 1e-9; }); }); }
function dotf(a, b) { return a.reduce(function (s, x, i) { return s + x * b[i]; }, 0); }
function inv(M) { // Gauss-Jordan in virgola mobile
 var n = M.length, A = M.map(function (r, i) { return r.concat(M.map(function (_, j) { return i === j ? 1 : 0; })); });
 for (var c = 0; c < n; c++) { var p = c; for (var i = c + 1; i < n; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i; var tmp = A[p]; A[p] = A[c]; A[c] = tmp; var d = A[c][c]; if (Math.abs(d) < 1e-12) return null; for (var j = 0; j < 2 * n; j++) A[c][j] /= d; for (i = 0; i < n; i++) if (i !== c) { var f = A[i][c]; for (j = 0; j < 2 * n; j++) A[i][j] -= f * A[c][j]; } }
 return A.map(function (r) { return r.slice(n); });
}
function canon(i, n) { var e = []; for (var k = 0; k < n; k++) e.push(k === i ? 1 : 0); return e; }
// complessi in virgola mobile
function cm(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
function ci(a) { var d = a[0] * a[0] + a[1] * a[1]; return [a[0] / d, -a[1] / d]; }
function cadd(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
function csub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
var FORME_QUI = [ // stesse forme del sito, riscritte qui: [testo, funzione]
 ['z − w⁻²', function (z, w) { return csub(z, ci(cm(w, w))); }], ['w⁻² − z', function (z, w) { return csub(ci(cm(w, w)), z); }],
 ['z + w⁻²', function (z, w) { return cadd(z, ci(cm(w, w))); }], ['z · w⁻¹', function (z, w) { return cm(z, ci(w)); }],
 ['z⁻¹ + w', function (z, w) { return cadd(ci(z), w); }], ['z² − w⁻¹', function (z, w) { return csub(cm(z, z), ci(w)); }],
 ['(z + w)⁻¹', function (z, w) { return ci(cadd(z, w)); }], ['z · w̄ − w⁻¹', function (z, w) { return csub(cm(z, [w[0], -w[1]]), ci(w)); }]
];

/* ---------- dati del blocco ---------- */
var mat = SITO.byMateria.algebra, err = SITO.controlla();
t('controlli di coerenza dei dati: nessun errore', err.length === 0, err.join('; '));
var b8 = mat.blocchi.filter(function (b) { return b.id === 'b8'; })[0];
t('blocco 8 registrato con n = 8 e atlante AtlasAlgB8', b8 && b8.n === 8 && b8.atlante[0] === 'AtlasAlgB8');
t('il piano della materia elenca il Blocco 8 una volta sola', mat.piano.filter(function (p) { return p[0] === 8; }).length === 1);
var unita = {}; b8.dispense.forEach(function (d) { d.unita.forEach(function (u) { unita[u.id] = 1; }); });
t('7 unità sim-1 … sim-7', Object.keys(unita).join() === 'sim-1,sim-2,sim-3,sim-4,sim-5,sim-6,sim-7');
var altre = {}; mat.blocchi.forEach(function (b) { if (b.id !== 'b8') b.dispense.forEach(function (d) { d.unita.forEach(function (u) { altre[u.id] = 1; }); }); });
t('id delle unità unici nella materia', Object.keys(unita).every(function (u) { return !altre[u]; }));
t('la simulazione completa non ha un\'unità sua (gli esiti vanno alle famiglie)', A8.tools[0].id === 'sim' && A8.tools[0].units.length === 0);
t('ogni strumento punta a unità del Blocco 8', A8.tools.every(function (x) { return x.units.every(function (u) { return unita[u]; }); }));
t('id degli strumenti senza "-" (l\'esito "atlas-b8-<tool>-<n>" si legge con split)', A8.tools.every(function (x) { return x.id.indexOf('-') < 0; }));
t('uno strumento per famiglia, con l\'unità della famiglia', K.FAM.every(function (f) { return A8.tools.some(function (x) { return x.id === f.id && x.units[0] === f.unit; }); }) && K.FAM.length === 7);
t('formato: 5 domande, almeno 4 giuste, 40 e 120 minuti', K.N1 === 5 && K.MIN1 === 4 && K.DUR1 === 40 && K.DUR2 === 120);

/* ---------- compitino vero del 18/02/2026 ---------- */
var SOL = { // soluzioni del prof, prima parte (versioni 1–3)
 V1: ['x + 4', '(53/25, 29/25)', '5/9 (2, 2, 1)', '(0, -1, -1, 1)', '4'],
 V2: ['x - 4', '(28/25, 46/25)', '2/3 (2, 2, 1)', '(-2, -1, -1, 1)', '6'],
 V3: ['1', '(-22/25, -54/25)', '1/3 (2, 2, 1)', '(-2, 1, -1, 1)', '3']
};
var FAMIGLIA4 = { V1: function (a) { return [0, -a, -a, a]; }, V2: function (a) { return [-2 * a, -a, -a, a]; }, V3: function (a) { return [-2 * a, a, -a, a]; } };
['V1', 'V2', 'V3'].forEach(function (v) {
 var cp = K.componi(v);
 t(v + ': cinque domande nell\'ordine d1…d5', cp.prima.map(function (q) { return q.fam; }).join() === 'd1,d2,d3,d4,d5' && cp.vero);
 cp.prima.forEach(function (q, i) { var e = q.verifica(SOL[v][i]); t(v + ' domanda ' + (i + 1) + ': la soluzione del prof è accettata', e.ok && !e.avviso, SOL[v][i] + ' / ' + q.atteso); });
 [1, -3, 2].forEach(function (a) { var x = FAMIGLIA4[v](a); t(v + ' domanda 4: il prof accetta ogni a ≠ 0, anche a = ' + a, cp.prima[3].verifica('{(' + x.join(', ') + ')}').ok); });
 t(v + ' domanda 4: a = 0 (vettore nullo) rifiutato', !cp.prima[3].verifica('(0, 0, 0, 0)').ok);
});
t('V1 domanda 1: 2x + 8 è giusta a meno di costante, con avviso', (function () { var e = K.componi('V1').prima[0].verifica('2x + 8'); return e.ok && /monico/.test(e.avviso); })());
t('V1 domanda 1: x − 4 rifiutato', !K.componi('V1').prima[0].verifica('x - 4').ok);
t('V3 domanda 1: anche "7" va bene (MCD costante, a meno di costante)', K.componi('V3').prima[0].verifica('7').ok);
t('V1 domanda 2: anche "53/25 + 29/25 i" e "(a, b) = (53/25, 29/25)"', K.componi('V1').prima[1].verifica('53/25 + 29/25i').ok && K.componi('V1').prima[1].verifica('(a, b) = (53/25, 29/25)').ok);
t('V1 domanda 2: (53/25, −29/25) rifiutato', !K.componi('V1').prima[1].verifica('(53/25, -29/25)').ok);
t('V1 domanda 3: anche "R = (10/9, 10/9, 5/9)"', K.componi('V1').prima[2].verifica('R = (10/9, 10/9, 5/9)').ok && !K.componi('V1').prima[2].verifica('(2, 2, 1)').ok);
t('V1 domanda 5: "d = 4" accettato, 3 rifiutato', K.componi('V1').prima[4].verifica('d = 4').ok && !K.componi('V1').prima[4].verifica('3').ok);
var sv = K.secondaVera(), e1 = sv[0], e2 = sv[1];
var PROF1 = [[[0, 1, 2], [1, -1, 2], [0, 2, 0]], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[1, 3, 2], [-1, 6, 0], [2, -2, 4]], [[1, 3, 2], [-1, 6, 0], [2, -2, 4]]];
e1.parti.forEach(function (pt, i) { t('compitino vero es. 1 (' + pt.k + '): matrice del prof accettata', pt.verifica(PROF1[i].map(function (r) { return r.map(String); })).ok); });
t('compitino vero es. 1 (1): la trasposta è rifiutata con il messaggio sulle colonne', (function () { var e = e1.parti[0].verifica(tr(PROF1[0]).map(function (r) { return r.map(String); })); return !e.ok && /colonna/.test(e.msg); })());
t('compitino vero es. 2 (1): base del prof {u₁, u₂, w₂} accettata', e2.parti[0].verifica('(-3, 6, 5, 1, 0), (2, -3, -3, 0, 1), (0, 1, 1, 0, -1)').ok);
t('compitino vero es. 2 (1): anche {u₁, u₂, w₁}? no: w₁ ∈ U, sono dipendenti', !e2.parti[0].verifica('(-3, 6, 5, 1, 0), (2, -3, -3, 0, 1), (-1, 3, 2, 1, 1)').ok);
t('compitino vero es. 2 (2): il sistema di 6 equazioni del prof è accettato', e2.parti[1].verifica('x1 + x3 - 2x4 + x5 = 0\nx2 - x3 - x4 = 0\n2x1 + x2 - x5 = 0\nx1 + x2 - x3 = 0\nx1 + x4 = 0\n4x1 + x2 + x5 = 0').ok);
t('compitino vero es. 2 (2): anche la forma ridotta del prof x₁ = −x₅, x₂ = 3x₅, x₃ = 2x₅, x₄ = x₅', e2.parti[1].verifica('x₁ = −x₅; x₂ = 3x₅; x₃ = 2x₅; x₄ = x₅').ok);
t('compitino vero es. 2 (2): solo le equazioni di U non bastano', (function () { var e = e2.parti[1].verifica('x1 + x3 - 2x4 + x5 = 0; x2 - x3 - x4 = 0; 2x1 + x2 - x5 = 0'); return !e.ok && /non bastano/.test(e.msg); })());
t('compitino vero es. 2 (3): risposta del prof "sì"', e2.parti[2].verifica('si').ok && !e2.parti[2].verifica('no').ok);
t('compitino vero es. 2: base di U ∩ W = ⟨w₁⟩ come nella soluzione del prof', e2.info.I.length === 1 && rank([e2.info.I[0], [-1, 3, 2, 1, 1]]) === 1);

/* ---------- compitini casuali: verifiche indipendenti ---------- */
var NS = 250, conta = { d1: 0, d2: 0, d3: 0, d4: 0, d5: 0, e1: 0, e2: 0 }, bad = {}, var5 = {}, var3 = {}, varE2 = {}, sino = { si: 0, no: 0 }, dimD4 = {}, mcdDeg = {}, formeD3 = {}, testiD = {};
function male(k, info) { if (!bad[k]) bad[k] = info || true; }
for (var s = 1; s <= NS; s++) {
 var cp = K.componi(String(s));
 cp.prima.forEach(function (q) { testiD[q.fam + q.testo + (q.sistema || []).join()] = 1; });
 // d1: MCD con Euclide scritto qui
 var q1 = cp.prima[0], f = dalB2(q1.f), g = dalB2(q1.g), m = pgcd(f, g), mS = dalB2(q1.mcd);
 if (pTesto(m) !== pTesto(mS)) male('d1 MCD', q1.testo);
 mcdDeg[m.length - 1] = 1;
 if (!q1.verifica(B2pstr(q1.mcd)).ok) male('d1 accetta la sua risposta');
 if (!q1.verifica('3(' + B2pstr(q1.mcd) + ')').ok) male('d1 accetta 3·MCD');
 if (q1.verifica('(' + B2pstr(q1.mcd) + ')(x - 7)').ok) male('d1 rifiuta MCD·(x − 7)');
 conta.d1++;
 // d2: complessi in virgola mobile
 var q2 = cp.prima[1], z = [num(q2.z[0]), num(q2.z[1])], w = [num(q2.w[0]), num(q2.w[1])], r2 = FORME_QUI[q2.k][1](z, w);
 if (Math.abs(r2[0] - num(q2.val[0])) > 1e-9 || Math.abs(r2[1] - num(q2.val[1])) > 1e-9) male('d2 valore', q2.testo);
 if (!q2.verifica(q2.atteso).ok || q2.verifica('(' + C.str(q2.val[0]) + ', ' + C.str(C.add(q2.val[1], 1)) + ')').ok) male('d2 verifica');
 conta.d2++;
 // d3: R sulla retta e P − R ortogonale alla retta
 var q3 = cp.prima[2], R = q3.val.map(num), P = q3.P.map(num), dir;
 if (q3.forma === 'eq') dir = q3.dati.map(function (a) { return 1 / a; });
 else if (q3.forma === 'par') dir = q3.dati.slice();
 else { var n1 = q3.dati[0], n2 = q3.dati[1]; dir = [n1[1] * n2[2] - n1[2] * n2[1], n1[2] * n2[0] - n1[0] * n2[2], n1[0] * n2[1] - n1[1] * n2[0]]; if (Math.abs(dotf(n1, R)) > 1e-9 || Math.abs(dotf(n2, R)) > 1e-9) male('d3 R sui piani'); }
 if (rank([dir, R]) !== 1) male('d3 R sulla retta', q3.testo);
 if (Math.abs(dotf(P.map(function (x, i) { return x - R[i]; }), dir)) > 1e-9) male('d3 P − R ortogonale', q3.testo);
 if (q3.forma === 'eq') { var vals = q3.dati.map(function (a, i) { return a * R[i]; }); if (Math.abs(vals[0] - vals[1]) > 1e-9 || Math.abs(vals[1] - vals[2]) > 1e-9) male('d3 R soddisfa le equazioni'); }
 if (!q3.verifica(q3.atteso.split(' = ').pop()).ok || !q3.verifica(q3.atteso.split(' = ')[0]).ok || q3.verifica(C.vstr(q3.P)).ok) male('d3 verifica', q3.atteso);
 formeD3[q3.forma] = 1; conta.d3++;
 // d4: nucleo con Gauss proprio
 var q4 = cp.prima[3], Af = fl(q4.A), dim = 4 - rank(Af), B = q4.base.map(function (v) { return v.map(num); });
 if (B.length !== dim) male('d4 dimensione', q4.sistema.join('; '));
 if (B.some(function (v) { return mm(Af, v.map(function (x) { return [x]; })).some(function (r) { return Math.abs(r[0]) > 1e-9; }); })) male('d4 soluzioni');
 if (rank(B) !== B.length) male('d4 indipendenti');
 var txtB = B.map(function (v) { return '(' + v.join(', ') + ')'; });
 if (!q4.verifica(txtB.join(', ')).ok) male('d4 accetta la base');
 if (!q4.verifica('-2' + txtB[0] + (dim === 2 ? ', (' + B[0].map(function (x, i) { return x + B[1][i]; }).join(', ') + ')' : '')).ok) male('d4 accetta un\'altra base');
 if (q4.verifica(txtB.concat([txtB[0]]).join(', ')).ok) male('d4 rifiuta vettori ripetuti');
 if (dim === 2 && q4.verifica(txtB[0]).ok) male('d4 rifiuta una base incompleta');
 if (q4.verifica('(1, 1, 1, 1)').ok && rank(Af.concat([])) && mm(Af, [[1], [1], [1], [1]]).some(function (r) { return Math.abs(r[0]) > 1e-9; })) male('d4 rifiuta una non soluzione');
 dimD4[dim] = 1; conta.d4++;
 // d5: valore estremo raggiunto con una costruzione e bound per ogni rango possibile
 var q5 = cp.prima[4], p = q5.par, d = q5.val, okd = true;
 if (q5.mod === 'minW') { // Im di rango r ≤ n − 1: serve dim W ≥ m − r; con r = n − 1 e W coordinato si raggiunge
  for (var rr = 0; rr <= Math.min(p.n - 1, p.m); rr++) if (p.m - rr < d) okd = false;
  var r0 = Math.min(p.n - 1, p.m), Im = [], Wb = []; for (var i = 0; i < r0; i++) Im.push(canon(i, p.m)); for (i = r0; i < p.m; i++) Wb.push(canon(i, p.m));
  if (rank(Im.concat(Wb)) !== p.m || Wb.length !== d) okd = false;
 } else if (q5.mod === 'minKer') { for (rr = 0; rr <= p.m - 1; rr++) if (p.n - rr < d) okd = false; if (p.n - Math.min(p.m - 1, p.n) !== d) okd = false; }
 else if (q5.mod === 'minInter') { var U5 = [], W5 = []; for (i = 0; i < p.a; i++) U5.push(canon(i, p.n)); for (i = p.n - p.b; i < p.n; i++) W5.push(canon(i, p.n)); if (p.a + p.b - rank(U5.concat(W5)) !== d) okd = false; if (p.a + p.b - p.n > d) okd = false; }
 else if (q5.mod === 'maxSomma') { U5 = []; W5 = []; for (i = 0; i < p.a; i++) U5.push(canon(i, p.n)); for (i = p.n - p.b; i < p.n; i++) W5.push(canon(i, p.n)); if (rank(U5.concat(W5)) !== d || d > p.a + p.b || d > p.n) okd = false; }
 else if (q5.mod === 'maxW') { if (d + p.n > p.m || d !== p.m - p.n) okd = false; }
 else if (q5.mod === 'dimIm') { var Am = []; for (i = 0; i < p.m; i++) { var row = []; for (var j = 0; j < p.n; j++) row.push(i === j && j < p.n - p.k ? 1 : 0); Am.push(row); } if (rank(Am) !== d || p.n - rank(Am) !== p.k) okd = false; }
 if (!okd) male('d5 ' + q5.mod, q5.testo + ' → ' + d);
 if (!q5.verifica('d = ' + d).ok || q5.verifica(String(d + 1)).ok) male('d5 verifica');
 var5[q5.mod] = 1; conta.d5++;
 // e1: matrici dalla definizione
 var q6 = cp.seconda[0], A = fl(q6.A), M = fl(q6.M), imm = q6.imm.map(function (v) { return v.map(num); });
 if (!vicino(tr(imm), A)) male('e1 colonne = immagini');
 var Mi = inv(M), R1 = fl(q6.parti[0].val), R2 = fl(q6.parti[1].val), R3 = fl(q6.parti[2].val), R4 = fl(q6.parti[3].val);
 if (!Mi) male('e1 B′ base');
 if (!vicino(R1, A)) male('e1 (1)');
 if (!vicino(mm(M, R2), A)) male('e1 (2): M·X = A (coordinate in B′ delle immagini)'); // colonna j: coordinate in B′ di φ(bⱼ)
 // (3): colonna j = coordinate in B di φ(b′ⱼ) = A·(coordinate di b′ⱼ in B)
 for (j = 0; j < 3; j++) { var col = mm(A, M.map(function (r) { return [r[j]]; })); if (col.some(function (c, i) { return Math.abs(c[0] - R3[i][j]) > 1e-9; })) male('e1 (3)'); }
 if (q6.quarta === 'comp') { if (!vicino(R4, mm(A, A))) male('e1 (4) composizione'); } else if (!vicino(mm(M, R4), mm(A, M))) male('e1 (4) B′, B′');
 if (q6.Bp === null && !vicino(R2, [[1, 0, 0], [0, 1, 0], [0, 0, 1]])) male('e1 B′ = immagini dà l\'identità');
 if (!q6.parti.every(function (pt) { return pt.verifica(pt.val.map(function (r) { return r.map(C.str); })).ok; })) male('e1 verifica');
 if (q6.parti[3].verifica(q6.parti[3].val.map(function (r, i) { return r.map(function (x, j) { return C.str(i === 0 && j === 0 ? C.add(x, 1) : x); }); })).ok) male('e1 rifiuta una casella sbagliata');
 conta.e1++;
 // e2: U, U + W, U ∩ W, esistenza di A
 var q7 = cp.seconda[1], E = fl(q7.E), Wv = fl(q7.W), info = q7.info, Uv = fl(info.U), dU = 5 - rank(E), dW = rank(Wv);
 if (Uv.length !== dU || Uv.some(function (u) { return mm(E, u.map(function (x) { return [x]; })).some(function (r) { return Math.abs(r[0]) > 1e-9; }); }) || rank(Uv) !== dU) male('e2 base di U');
 var dS = rank(Uv.concat(Wv)), S = fl(info.baseS);
 if (S.length !== dS || rank(S) !== dS || rank(S.concat(Uv).concat(Wv)) !== dS) male('e2 base di U + W');
 var dI = dU + dW - dS, I = fl(info.I);
 if (I.length !== dI || (dI && rank(I) !== dI)) male('e2 dim U ∩ W (Grassmann)', dI + ' vs ' + I.length);
 if (I.some(function (v) { return mm(E, v.map(function (x) { return [x]; })).some(function (r) { return Math.abs(r[0]) > 1e-9; }) || rank(Wv.concat([v])) !== dW; })) male('e2 U ∩ W dentro U e W');
 var eqm = fl(K.eqMinime(info));
 if (rank(eqm) !== 5 - dI || I.some(function (v) { return eqm.some(function (e) { return Math.abs(dotf(e, v)) > 1e-9; }); })) male('e2 equazioni minime');
 if (!q7.parti[0].verifica(S.map(function (v) { return '(' + v.join(', ') + ')'; }).join(', ')).ok) male('e2 (1) accetta la base');
 if (!q7.parti[0].verifica(S.map(function (v, k) { return '(' + v.map(function (x, i) { return x + (k ? S[0][i] : 0); }).join(', ') + ')'; }).join('; ')).ok) male('e2 (1) accetta un\'altra base');
 if (q7.parti[0].verifica(S.slice(1).map(function (v) { return '(' + v.join(', ') + ')'; }).join(', ')).ok) male('e2 (1) rifiuta base incompleta');
 var eqTxt = eqm.map(function (e) { return e.join(' '); }), eqU = fl(q7.E).map(function (e) { return e.map(function (x, i) { return (x >= 0 ? '+' : '') + x + 'x' + (i + 1); }).join(' ') + ' = 0'; });
 if (!q7.parti[1].verifica(eqTxt.join('\n')).ok) male('e2 (2) accetta equazioni giuste');
 if (!q7.parti[1].verifica(eqU.concat(eqTxt).join('\n')).ok) male('e2 (2) accetta equazioni ridondanti');
 if (q7.parti[1].verifica(eqTxt.slice(1).join('\n')).ok) male('e2 (2) rifiuta un\'equazione in meno');
 // (3): costruzione esplicita o conto che la esclude
 var dom = q7.dom, Ker, Tgt, esiste, dimsOk;
 function compl(base, quanti) { var out = []; for (var i = 0; i < 5 && out.length < quanti; i++) { var e = canon(i, 5); if (rank(base.concat(out).concat([e])) > base.length + out.length) out.push(e); } return out; }
 if (dom === 'kerU_imW0') { esiste = (5 - dU) + dW <= 5; Ker = Uv; Tgt = esiste ? compl(Wv, 5 - dU) : null; }
 else if (dom === 'kerW_imU') { esiste = dU + dW === 5; Ker = Wv; Tgt = Uv; }
 else if (dom === 'kerU_imW') { esiste = dU + dW === 5; Ker = Uv; Tgt = Wv; }
 else { esiste = 5 - dS <= dI; Ker = S; Tgt = esiste ? I.slice(0, 5 - dS) : null; }
 if (esiste !== q7.esiste) male('e2 (3) esistenza', dom);
 if (esiste) { // A = [0 | T]·[K | C]⁻¹ e controlli
  var Cc = compl(Ker, 5 - Ker.length), Bm = tr(Ker.concat(Cc)), Im = tr(Ker.map(function () { return [0, 0, 0, 0, 0]; }).concat(Tgt)), Amat = mm(Im, inv(Bm));
  var kerOk = Ker.every(function (k) { return mm(Amat, k.map(function (x) { return [x]; })).every(function (r) { return Math.abs(r[0]) < 1e-9; }); }) && 5 - rank(Amat) === Ker.length;
  var imOk = dom === 'kerU_imW0' ? rank(Wv.concat(tr(Amat))) === dW + rank(Amat) : dom === 'kerSomma_imInter' ? rank(I.concat(tr(Amat))) === dI : rank(Tgt.concat(tr(Amat))) === Tgt.length && rank(Amat) === Tgt.length;
  if (!kerOk || !imOk) male('e2 (3) costruzione', dom);
 }
 if (!q7.parti[2].verifica(esiste ? 'si' : 'no').ok || q7.parti[2].verifica(esiste ? 'no' : 'si').ok) male('e2 (3) verifica');
 sino[esiste ? 'si' : 'no']++; var3[dom] = 1; varE2[dS + '/' + dI + '/' + dW] = 1; conta.e2++;
}
function B2pstr(p) { return global.AtlasAlgB2 ? AtlasAlgB2._core.pstr(p).replace(/−/g, '-') : ''; }
Object.keys(conta).forEach(function (k) { t(k + ': ' + conta[k] + ' compitini casuali ricontrollati in modo indipendente', !Object.keys(bad).some(function (b) { return b.indexOf(k) === 0; }), JSON.stringify(Object.keys(bad).filter(function (b) { return b.indexOf(k) === 0; }).map(function (b) { return b + ': ' + bad[b]; }))); });
t('varietà: MCD di grado 0, 1 e 2', mcdDeg[0] && mcdDeg[1] && mcdDeg[2], Object.keys(mcdDeg));
t('varietà: rette scritte in tre modi', Object.keys(formeD3).length === 3);
t('varietà: soluzioni di dimensione 1 e 2', dimD4[1] && dimD4[2]);
t('varietà: tutti i modelli della domanda 5', Object.keys(var5).length === Object.keys(K.MOD5).length, Object.keys(var5));
t('varietà: tutte le domande (3) dell\'esercizio 2, con risposte sì e no', Object.keys(var3).length === Object.keys(K.DOM3).length && sino.si > 20 && sino.no > 20, JSON.stringify(sino));
t('varietà: più configurazioni di U + W e U ∩ W', Object.keys(varE2).length >= 3, Object.keys(varE2));
var perFam = {}; Object.keys(testiD).forEach(function (k) { perFam[k.slice(0, 2)] = (perFam[k.slice(0, 2)] || 0) + 1; });
t('varietà: domande 1–4 quasi sempre diverse (≥ 80 % su ' + NS + ' compitini), domanda 5 almeno 40 testi diversi', ['d1', 'd2', 'd3', 'd4'].every(function (f) { return perFam[f] >= NS * 0.8; }) && perFam.d5 >= 40, JSON.stringify(perFam));
t('stesso codice = stesso compitino', JSON.stringify(K.componi('4242').prima.map(function (q) { return q.testo; })) === JSON.stringify(K.componi('4242').prima.map(function (q) { return q.testo; })) && K.componi('4242').seconda[1].testo2 === K.componi('4242').seconda[1].testo2);
t('codici diversi = compitini diversi', K.componi('4242').prima[0].testo !== K.componi('4243').prima[0].testo || K.componi('4242').prima[1].testo !== K.componi('4243').prima[1].testo);

/* ---------- lettura delle risposte ---------- */
var L = K.leggiLista('{(0, 1, 1, −1), 2(1, 0, 0, 1/2)}', 4);
t('lista: graffe, meno tipografico, multiplo davanti alla parentesi', !L.err && L.vs.length === 2 && C.veq(L.vs[1], C.V([2, 0, 0, 1])));
t('lista: un vettore per riga o separati da ;', K.leggiLista('0 1 1 -1; 1 0 0 0', 4).vs.length === 2 && K.leggiLista('0 1 1 -1\n1 0 0 0', 4).vs.length === 2);
t('lista: numero sbagliato di coordinate → messaggio', !!K.leggiLista('(1, 2, 3)', 4).err);
t('lista: testo estraneo → messaggio', !!K.leggiLista('(1, 2, 3, 4) boh', 4).err);
var eqq = K.leggiEquazione('x₁ = −x₅', 5);
t('equazione: "x₁ = −x₅" → x₁ + x₅ = 0', eqq && C.veq(eqq.c, C.V([1, 0, 0, 0, 1])));
t('equazione: "2x_1 - 1/2 x3 = 0" e coefficienti "1 0 -1 0 0"', C.veq(K.leggiEquazione('2x_1 - 1/2 x3 = 0', 5).c, C.V([2, 0, '-1/2', 0, 0])) && C.veq(K.leggiEquazione('1 0 -1 0 0', 5).c, C.V([1, 0, -1, 0, 0])));
t('equazione: termine noto ≠ 0 → messaggio sui sottospazi', /termine noto/.test(K.leggiEquazione('x1 + 1 = 0', 5).err));
t('equazione: x₆ in R⁵ → messaggio', /x₁ a x₅/.test(K.leggiEquazione('x6 = 0', 5).err));
t('equazione incomprensibile → null', K.leggiEquazione('x1 + + = 0', 5) === null && K.leggiEquazione('ciao', 5) === null);
t('matrice incompleta → messaggio di formato', K.verificaMatrice([['1', '', '0'], ['0', '1', '0'], ['0', '0', '1']], C.M([[1, 0, 0], [0, 1, 0], [0, 0, 1]])).formato === true);
t('numero: "d = 4", "4", "-3/2"', C.eq(K.leggiNumero('d = 4'), 4) && C.eq(K.leggiNumero('4'), 4) && C.eq(K.leggiNumero('−3/2'), '-3/2'));
t('correzione della prima parte: vuote = sbagliate, conta delle giuste', (function () { var cp = K.componi('V1'), es = K.correggiPrima(cp.prima, { 0: 'x+4', 1: '', 2: '5/9(2,2,1)', 4: '4' }); return K.contaGiuste(es) === 3 && es[1].vuota && es[3].vuota; })());

console.log('simulatore algebra b8: ' + ok + ' ok, ' + ko + ' falliti');
if (ko) process.exitCode = 1;
