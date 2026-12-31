/* Laboratori del Blocco 6 di Analisi II: mappa del potenziale e lavoro, costruzione di V lungo due spezzate, circuiti intorno a un buco.
 * Impaginazione in materie/analisi/core/banco.js, figure con materie/algebra2/core/lab.js. Test: tests/atlante_analisi_ii_b6_test.js. */
(function (g) {
'use strict';
var nodo = typeof require !== 'undefined' && typeof module !== 'undefined';
var B = g.AnBanco || (nodo ? require('../../analisi/core/banco.js') : null), A = g.AlgLab2 || (nodo ? require('../../algebra2/core/lab.js') : null), N = g.FisNum || (nodo ? require('../../fisica/core/num.js') : null), R = g.AnGraf || (nodo ? require('../../analisi/core/grafico.js') : null), U = g.FisUI || (nodo ? require('../../fisica/core/ui.js') : null), COL = R.COL;
var M = Math, S = M.sin, K = M.cos, PI = M.PI, rnd = U.rnd, pick = U.pick, AZ = 'rgba(110,195,255,0.5)';
function fmt(x, c) { return N.fmt(M.abs(x) < 1e-9 ? 0 : x, c || 4); }
function no0(a, b) { var x; do x = rnd(a, b); while (!x); return x; }
function opz(L) { return Object.keys(L).map(function (k) { return [k, L[k].t]; }); }
function pv(x) { return x < 0 ? '(' + A.nu(x) + ')' : A.nu(x); }
function seq(f, a, b, n) { var P = [], i; for (i = 0; i <= n; i++) P.push(f(a + (b - a) * i / n)); return P; }
/* lavoro di F lungo P fra a e b */
function lavoro(F, P, a, b, n) { if (M.abs(b - a) < 1e-12) return 0; return B.integra(function (t) { var h = 1e-5, p = P(t - h), q = P(t + h), m = P(t), f = F(m[0], m[1]); return (f[0] * (q[0] - p[0]) + f[1] * (q[1] - p[1])) / 2 / h; }, a, b, n || 24); }
/* freccette del campo; se(x, y) falso = saltata */
function frecce(G, F, x, y, d, se) { var i, j; for (i = x[0] + d / 2; i < x[1]; i += d) for (j = y[0] + d / 2; j < y[1]; j += d) { if (se && !se(i, j)) continue; var f = F(i, j), l = M.hypot(f[0], f[1]), k; if (!(l > 1e-6) || !isFinite(l)) continue; k = 0.72 * d * M.min(1, l / 1.5) / l; A.fr(G, [i, j], [i + k * f[0], j + k * f[1]], { col: AZ, larg: 1.6 }); } }
function punta(G, P, s) { var q = P(s), r = P(M.min(1, s + 0.02)), l = M.hypot(r[0] - q[0], r[1] - q[1]) || 1; if (s < 0.98) A.fr(G, q, [q[0] + 0.5 * (r[0] - q[0]) / l, q[1] + 0.5 * (r[1] - q[1]) / l], { col: COL.no }); G.punto(q[0], q[1], { col: '#fff' }); }
function fascia(V, m) { var a = M.min.apply(null, V.concat([0])), b = M.max.apply(null, V.concat([0])), e = M.max(0.15 * (b - a), m || 0.3); return [a - e, b + e]; }

/* ---------- 1 · la mappa del potenziale ---------- */
var PO = {
 mol: { t: 'V = x² + y²', V: function (x, y) { return x * x + y * y; }, F: function (x, y) { return [2 * x, 2 * y]; }, s: '(2x, 2y)' },
 sel: { t: 'V = xy', V: function (x, y) { return x * y; }, F: function (x, y) { return [y, x]; }, s: '(y, x)' },
 pia: { t: 'V = x + 2y', V: function (x, y) { return x + 2 * y; }, F: function () { return [1, 2]; }, s: '(1, 2)' },
 par: { t: 'V = x² − y', V: function (x, y) { return x * x - y; }, F: function (x) { return [2 * x, -1]; }, s: '(2x, −1)' },
 ond: { t: 'V = 2 sen x · cos y', V: function (x, y) { return 2 * S(x) * K(y); }, F: function (x, y) { return [2 * K(x) * K(y), -2 * S(x) * S(y)]; }, s: '(2 cos x cos y, −2 sen x sen y)' }
};
/* tutte le strade vanno da (−2, −1) a (2, 1), tranne il giro */
var ST = {
 seg: { t: 'segmento', P: function (t) { return [-2 + 4 * t, -1 + 2 * t]; } },
 arc: { t: 'giro largo in alto', P: function (t) { return [-2 + 4 * t, -1 + 2 * t + 2 * S(PI * t)]; } },
 ond: { t: 'serpentina', P: function (t) { return [-2 + 4 * t, -1 + 2 * t + 0.9 * S(3 * PI * t)]; } },
 ric: { t: 'con un ricciolo', P: function (t) { return [-2 + 4 * t + 1.1 * S(2 * PI * t), -1 + 2 * t - 1.1 * (1 - K(2 * PI * t)) / 2]; } },
 giro: { t: 'curva chiusa', P: function (t) { return [-2 + 2 * (1 - K(2 * PI * t)), -1 + 1.5 * S(2 * PI * t) + (1 - K(2 * PI * t)) / 2]; } }
};
function mappa(p, s) { var c = PO[p.v], P = ST[p.c].P, a = P(0), q = P(s); return { L: lavoro(c.F, P, 0, s), dV: c.V(q[0], q[1]) - c.V(a[0], a[1]), V: c.V(q[0], q[1]), A: c.V(a[0], a[1]), P: q }; }
var MAP = {
 id: 'mappa', title: 'La mappa del potenziale', units: ['v6a-1', 'v6a-2'], dati: 'Lungo il cammino',
 desc: 'Ogni linea azzurra unisce i punti con lo stesso V. Cammina da A a B e confronta il lavoro accumulato con la differenza V(P) − V(A). Poi cambia strada: gli estremi restano gli stessi.',
 par: [{ id: 'v', nome: 'potenziale', opz: opz(PO), val: 'sel' }, { id: 'c', nome: 'strada', opz: opz(ST), val: 'arc' }, { id: 's', nome: 'strada fatta (%)', min: 0, max: 100, passo: 1, val: 60 }],
 fisse: ['v', 'c'], scorri: 's',
 figure: [{ titolo: 'livelli di V, campo e cammino', iso: 1, vista: function () { return [-3.1, 3.1, -2.7, 2.7]; }, disegna: function (G, p) { var c = PO[p.v], P = ST[p.c].P, s = p.s / 100, k; for (k = -4; k <= 9; k++) A.curva(G, (function (v) { return function (x, y) { return c.V(x, y) - v - 1e-9; }; })(k + 0.001), { col: 'rgba(110,195,255,0.38)', larg: 1.2 }); frecce(G, c.F, [-3.1, 3.1], [-2.7, 2.7], 0.8); B.spezzata(G, seq(P, 0, 1, 160), { col: COL.gr, larg: 2, tratt: 1 }); if (s > 0) B.spezzata(G, seq(P, 0, s, 160), { col: COL.g, larg: 3.6 }); G.punto(-2, -1, { col: COL.ok, et: 'A' }); if (p.c !== 'giro') G.punto(2, 1, { col: COL.ok, et: 'B' }); punta(G, P, s); } },
 { titolo: 'lavoro accumulato e differenza di V', vista: function (p) { return [-6, 106].concat(fascia(seq(function (t) { return mappa(p, t).L; }, 0, 1, 40))); }, disegna: function (G, p) { B.spezzata(G, seq(function (t) { return [100 * t, mappa(p, t).L]; }, 0, 1, 90), { col: COL.f, larg: 5 }); B.spezzata(G, seq(function (t) { return [100 * t, mappa(p, t).dV]; }, 0, 1, 90), { col: COL.g, larg: 2, tratt: 1 }); G.punto(p.s, mappa(p, p.s / 100).L, { col: '#fff' }); } }],
 legenda: 'Secondo grafico: in orizzontale la percentuale di strada. Azzurro: lavoro calcolato con l’integrale. Giallo tratteggiato: V(P) − V(A). Le due linee stanno una sull’altra.',
 valori: function (p) { var z = mappa(p, p.s / 100), t = mappa(p, 1); return [['campo F = ∇V', PO[p.v].s], ['V in A', fmt(z.A)], ['V nel punto', fmt(z.V)], ['lavoro fino a qui', fmt(z.L)], ['lavoro su tutta la strada', fmt(t.L)]]; },
 nota: function (p) { return p.c === 'giro' ? 'La curva torna in A. Strada facendo il lavoro sale e scende, ma alla fine è zero.' : p.c === 'ric' ? 'Il cammino torna anche indietro: quello che guadagna in un tratto lo restituisce in un altro. Conta solo il totale.' : 'Cambia strada e guarda l’ultimo valore: non si muove. Dipende solo da V in A e in B.'; },
 casi: { 'b6-RA1': { v: 'sel', c: 'giro', s: 100 }, 'b6-Q3': { v: 'par', c: 'ond', s: 100 }, 'b6-P4': { v: 'mol', c: 'seg', s: 50 } },
 domande: [
  ['potenziale', 'Dal potenziale al lavoro', 'v6a-2', function () { var a = no0(-3, 3), b = no0(-3, 3), c = no0(-3, 3), P = [rnd(-2, 3), rnd(-2, 3)], Q; do Q = [rnd(-2, 3), rnd(-2, 3)]; while (Q[0] === P[0] && Q[1] === P[1]); function V(z) { return a * z[0] * z[0] + b * z[0] * z[1] + c * z[1]; } return B.numero('F = ∇V con V = ' + A.som([a, b, c], ['x²', 'xy', 'y']) + '. Quanto vale il lavoro di F da (' + P.map(A.nu).join(', ') + ') a (' + Q.map(A.nu).join(', ') + ')?', V(Q) - V(P), 'V all’arrivo vale ' + A.nu(V(Q)) + ', alla partenza ' + A.nu(V(P)) + '. Arrivo meno partenza: ' + A.nu(V(Q) - V(P)) + '.'); }],
  ['campo', 'Dal potenziale al campo', 'v6a-2', function () { var a = no0(-4, 4), b = no0(-4, 4); if (M.abs(a) === 1) a *= 2; function w(p, q) { return '(' + p + ', ' + q + ')'; } var X = A.som([2 * a], ['xy']), Y = A.som([a, b], ['x²', '']); return B.scelta('Quale campo ha potenziale V = ' + A.som([a, b], ['x²y', 'y']) + '?', w(X, Y), [w(Y, X), w(X, A.som([a], ['x²'])), w(A.som([a], ['xy']), Y)], 'Prima componente: derivata in x, ' + X + '. Seconda: derivata in y, ' + Y + '.'); }],
  ['somma', 'Mettere insieme due strade', 'v6a-1', function () { var p = no0(-9, 9), q = no0(-9, 9); return B.numero('F è conservativo. Il suo lavoro da A a B è ' + A.nu(p) + ', da C a B è ' + A.nu(q) + '. Quanto vale il lavoro da A a C?', p - q, 'Vado da A a B e poi da B a C, cioè C → B al contrario: ' + A.nu(p) + ' − ' + pv(q) + ' = ' + A.nu(p - q) + '.'); }],
  ['duestrade', 'Quanto conta la strada', 'v6a-1', function () { var a = no0(-4, 4), b = no0(-4, 4), h = rnd(1, 4), k = rnd(1, 4); return B.numero('F = (' + A.som([a], ['y']) + ', ' + A.som([b], ['x']) + '). Vai da (0, 0) a (' + h + ', ' + k + ') passando per (' + h + ', 0), poi passando per (0, ' + k + '). Quanto vale il primo lavoro meno il secondo?', (b - a) * h * k, 'Primo: solo il tratto verticale, ' + pv(b) + '·' + h + '·' + k + ' = ' + A.nu(b * h * k) + '. Secondo: solo il tratto orizzontale, ' + pv(a) + '·' + k + '·' + h + ' = ' + A.nu(a * h * k) + '.'); }]
 ]
};

/* ---------- 2 · costruire V con due spezzate ---------- */
var CO = {
 buo: { t: '(2xy + 1, x² − y)', F: function (x, y) { return [2 * x * y + 1, x * x - y]; }, r: function () { return 0; }, V: function (x, y) { return x * x * y + x - y * y / 2; }, s: 'x²y + x − y²/2' },
 sci: { t: '(y, x)', F: function (x, y) { return [y, x]; }, r: function () { return 0; }, V: function (x, y) { return x * y; }, s: 'xy' },
 sen: { t: '(cos x, 2y)', F: function (x, y) { return [K(x), 2 * y]; }, r: function () { return 0; }, V: function (x, y) { return S(x) + y * y; }, s: 'sen x + y²' },
 rot: { t: '(−y, x)', F: function (x, y) { return [-y, x]; }, r: function () { return 2; } },
 can: { t: '(y, 0)', F: function (x, y) { return [y, 0]; }, r: function () { return -1; } },
 mis: { t: '(xy, x)', F: function (x, y) { return [x * y, x]; }, r: function (x) { return 1 - x; } }
};
function due(p) { var c = CO[p.f], F = c.F, x = p.x, y = p.y, I = B.integra, a = I(function (s) { return F(s, 0)[0]; }, 0, x, 8), b = I(function (s) { return F(x, s)[1]; }, 0, y, 8), d = I(function (s) { return F(0, s)[1]; }, 0, y, 8), e = I(function (s) { return F(s, y)[0]; }, 0, x, 8); return { or: a, ve: b, L1: a + b, L2: d + e, d: a + b - d - e, R: I(function (u) { return y * c.r(u, 0); }, 0, x, 8) }; }
var COS = {
 id: 'costruisci', title: 'Costruire il potenziale lungo due spezzate', units: ['v6b-1', 'v6b-2'], dati: 'I due lavori',
 desc: 'Vai dall’origine al punto (x, y) per due strade: prima in orizzontale (giallo) oppure prima in verticale (verde). Se i due lavori coincidono per ogni punto, quel numero è il potenziale.',
 par: [{ id: 'f', nome: 'campo F', opz: opz(CO), val: 'buo' }, { id: 'x', nome: 'x', min: -2, max: 2, passo: 0.1, val: 1.5, cifre: 2 }, { id: 'y', nome: 'y', min: -1.6, max: 1.6, passo: 0.1, val: 1.2, cifre: 2 }],
 fisse: ['f'], scorri: 'x',
 figure: [{ titolo: 'il campo e le due spezzate', iso: 1, vista: function () { return [-2.7, 2.7, -2.1, 2.1]; }, disegna: function (G, p) { var x = p.x, y = p.y; frecce(G, CO[p.f].F, [-2.7, 2.7], [-2.1, 2.1], 0.6); if (x && y) A.poli(G, [[0, 0], [x, 0], [x, y], [0, y]], { col: COL.f, alfa: 0.12 }); B.spezzata(G, [[0, 0], [0, y], [x, y]], { col: COL.ok, larg: 3.4 }); B.spezzata(G, [[0, 0], [x, 0], [x, y]], { col: COL.g, larg: 3.4 }); G.punto(0, 0, { col: '#fff', et: 'O' }); G.punto(x, y, { col: COL.no, et: 'P' }); } }],
 legenda: 'Il rettangolo azzurro sta fra le due strade: la differenza dei lavori è l’integrale del rotore lì dentro, con il segno.',
 valori: function (p) { var d = due(p), c = CO[p.f]; return [['tratto orizzontale, giallo', fmt(d.or)], ['tratto verticale, giallo', fmt(d.ve)], ['lavoro giallo', fmt(d.L1)], ['lavoro verde', fmt(d.L2)], ['differenza', fmt(d.d)], ['potenziale con V(O) = 0', c.V ? c.s + ' = ' + fmt(c.V(p.x, p.y)) : 'non esiste']]; },
 nota: function (p) { var c = CO[p.f]; return c.V ? 'Rotore zero ovunque: le due strade danno sempre lo stesso numero, che è il potenziale in P.' : p.f === 'mis' ? 'Rotore 1 − x: le due strade danno valori diversi, tranne in casi particolari. Con x = 2 coincidono, ma non basta: V non esiste.' : 'Rotore costante e diverso da zero: la differenza è il rotore per l’area del rettangolo, con il segno. V non esiste.'; },
 casi: { 'b6-RA4': { f: 'buo', x: 1.5, y: 1.2 }, 'b6-RA3': { f: 'rot', x: 1.5, y: 1.2 }, 'b6-Q5': { f: 'rot', x: 1, y: 1 } },
 domande: [
  ['parametro', 'Il parametro giusto', 'v6b-1', function () { var a = no0(-5, 5), b = no0(-3, 3); return B.numero('Per quale k il campo F = (' + A.som([a, b], ['xy', 'y²']) + ', kx² ' + (b > 0 ? '+ ' : '− ') + A.nu(M.abs(2 * b)) + 'xy) ha un potenziale su tutto il piano? (anche frazione)', a / 2, 'Derivata di F₁ in y: ' + A.som([a, 2 * b], ['x', 'y']) + '. Derivata di F₂ in x: 2kx ' + (b > 0 ? '+ ' : '− ') + A.nu(M.abs(2 * b)) + 'y. Serve 2k = ' + A.nu(a) + '.', null, 0.002); }],
  ['quale', 'Riconoscere il campo giusto', 'v6b-1', function () { var a = no0(-4, 4), b = no0(-4, 4), c = no0(-4, 4), X = function (p, q) { return '(' + p + ', ' + q + ')'; }, z = A.som; if (M.abs(c) === M.abs(a)) c = a + (a > 0 ? 1 : -1); return B.scelta('Quale campo ha un potenziale su tutto il piano?', X(z([a, b], ['y', 'x']), z([a, c], ['x', 'y'])), [X(z([a, b], ['y', 'x']), z([-a, c], ['x', 'y'])), X(z([b, a], ['xy', 'y']), z([b, a], ['x²', 'x'])), X(z([a], ['y²']), z([a], ['xy']))], 'Le derivate incrociate valgono tutte e due ' + A.nu(a) + '. Negli altri casi sono diverse almeno in qualche punto.'); }],
  ['trova', 'Scegliere il potenziale', 'v6b-2', function () { var a = no0(-3, 3), b = no0(-4, 4), c = no0(-3, 3), z = A.som; return B.scelta('Quale funzione è un potenziale di F = (' + z([2 * a, b], ['xy', '']) + ', ' + z([a, 2 * c], ['x²', 'y']) + ')?', z([a, b, c], ['x²y', 'x', 'y²']), [z([2 * a, b, c], ['x²y', 'x', 'y²']), z([a, b, 2 * c], ['x²y', 'x', 'y²']), z([a, b, c], ['x²y', 'y', 'y²'])], 'Il termine misto va contato una volta sola. Deriva la risposta in x e in y: tornano le due componenti.'); }],
  ['valore', 'Il potenziale in un punto', 'v6b-2', function () { var a = no0(-3, 3), b = no0(-4, 4), c = no0(-3, 3), x = no0(-2, 3), y = no0(-2, 3), v = a * x * x * y + b * x + c * y * y; return B.numero('V è il potenziale di F = (' + A.som([2 * a, b], ['xy', '']) + ', ' + A.som([a, 2 * c], ['x²', 'y']) + ') con V(0, 0) = 0. Quanto vale V(' + A.nu(x) + ', ' + A.nu(y) + ')?', v, 'V = ' + A.som([a, b, c], ['x²y', 'x', 'y²']) + '. Nel punto vale ' + A.nu(v) + '.'); }],
  ['tre', 'Tre variabili', 'v6b-2', function () { var a = no0(-3, 3), b = no0(-3, 3), c = no0(-3, 3), P = [no0(-2, 3), no0(-2, 3), no0(-2, 3)], v = a * P[0] * P[1] + b * P[1] * P[2] + c * P[2] * P[2]; return B.numero('Quanto vale il lavoro di F = (' + A.som([a], ['y']) + ', ' + A.som([a, b], ['x', 'z']) + ', ' + A.som([b, 2 * c], ['y', 'z']) + ') dall’origine a (' + P.map(A.nu).join(', ') + ')?', v, 'V = ' + A.som([a, b, c], ['xy', 'yz', 'z²']) + '. Nell’origine vale 0, nel punto ' + A.nu(v) + '.'); }]
 ]
};

/* ---------- 3 · circuiti e buco ---------- */
var BU = {
 vor: { t: 'vortice (−y, x)/r²', F: function (x, y) { var q = x * x + y * y; return [-y / q, x / q]; }, g: 1 },
 rad: { t: 'radiale (x, y)/r²', F: function (x, y) { var q = x * x + y * y; return [x / q, y / q]; }, g: 0 },
 som: { t: 'vortice + (1, 0)', F: function (x, y) { var q = x * x + y * y; return [1 - y / q, x / q]; }, g: 1 },
 due: { t: 'vortice − radiale', F: function (x, y) { var q = x * x + y * y; return [(-y - x) / q, (x - y) / q]; }, g: 1 }
};
function cerchio(p) { var n = p.n * (p.v === '2' ? -1 : 1); return function (t) { return [p.x + p.r * K(2 * PI * n * t), p.r * S(2 * PI * n * t)]; }; }
function tocca(p) { return M.abs(M.abs(p.x) - p.r) < 0.05; }
function gira(p) { return p.r > M.abs(p.x) ? p.n * (p.v === '2' ? -1 : 1) : 0; }
/* lavoro in forma esatta: angolo visto dall'origine (seguito passo passo), log della distanza, spostamento */
function buco(p, s) { var P = cerchio(p), n = 400, i, a = P(0), q = a, th = 0; for (i = 1; i <= n; i++) { var b = P(s * i / n); th += M.atan2(q[0] * b[1] - q[1] * b[0], q[0] * b[0] + q[1] * b[1]); q = b; } var l = M.log(M.hypot(q[0], q[1]) / M.hypot(a[0], a[1])); return { th: th, L: p.f === 'vor' ? th : p.f === 'rad' ? l : p.f === 'som' ? th + q[0] - a[0] : th - l }; }
var BUC = {
 id: 'buco', title: 'Circuiti intorno a un buco', units: ['v6c-1', 'v6c-2'], dati: 'Il circuito',
 desc: 'Il campo ha rotore zero, ma nell’origine non è definito. Sposta il circuito e allargalo: il lavoro totale non cambia, finché non passi sopra il buco.',
 par: [{ id: 'f', nome: 'campo F', opz: opz(BU), val: 'vor' }, { id: 'v', nome: 'verso', opz: [['1', 'antiorario'], ['2', 'orario']], val: '1' }, { id: 'n', nome: 'giri', min: 1, max: 3, passo: 1, val: 1 }, { id: 'x', nome: 'centro del circuito, x', min: 0, max: 2, passo: 0.1, val: 0.5, cifre: 2 }, { id: 'r', nome: 'raggio', min: 0.4, max: 2, passo: 0.1, val: 1.3, cifre: 2 }, { id: 's', nome: 'percorso fatto (%)', min: 0, max: 100, passo: 1, val: 100 }],
 fisse: ['f', 'v'], scorri: 's',
 figure: [{ titolo: 'il campo e il circuito', iso: 1, vista: function () { return [-2.4, 4.2, -2.4, 2.4]; }, disegna: function (G, p) { var P = cerchio(p), s = p.s / 100; frecce(G, BU[p.f].F, [-2.4, 4.2], [-2.4, 2.4], 0.6, function (x, y) { return M.hypot(x, y) > 0.35; }); B.spezzata(G, seq(P, 0, 1, 240), { col: COL.gr, larg: 2, tratt: 1 }); if (!tocca(p)) { if (s > 0) B.spezzata(G, seq(P, 0, s, 240), { col: COL.g, larg: 3.6 }); var q = P(s); G.segmento(0, 0, q[0], q[1], { col: COL.x0, larg: 1.6 }); punta(G, P, s); } G.punto(0, 0, { col: COL.no, et: 'buco' }); } },
 { titolo: 'lavoro accumulato', segue: 1, vista: function (p) { return [-6, 106].concat(tocca(p) ? [-1, 1] : fascia(seq(function (t) { return buco(p, t).L; }, 0, 1, 40), 0.8)); }, disegna: function (G, p) { if (tocca(p)) return; B.spezzata(G, seq(function (t) { return [100 * t, buco(p, t).L]; }, 0, 1, 100), { col: COL.f, larg: 2.6 }); G.oriz(2 * PI * gira(p) * BU[p.f].g, { col: COL.ok, tratt: 1 }); G.punto(p.s, buco(p, p.s / 100).L, { col: COL.g }); } }],
 legenda: 'Viola: il raggio che dall’origine segue il punto. Nel secondo grafico, in orizzontale la percentuale di percorso; verde tratteggiato: il lavoro totale previsto contando i giri.',
 valori: function (p) { if (tocca(p)) return [['lavoro', 'non definito: il circuito passa per il buco']]; var z = buco(p, p.s / 100), t = buco(p, 1); return [['il buco è dentro il circuito', p.r > M.abs(p.x) ? 'sì' : 'no'], ['angolo visto dall’origine', fmt(z.th * 180 / PI) + '°'], ['lavoro fino a qui', fmt(z.L)], ['lavoro totale', fmt(t.L)], ['lavoro totale diviso 2π', fmt(t.L / 2 / PI)]]; },
 nota: function (p) { if (tocca(p)) return 'Il circuito passa per l’origine, dove il campo non è definito. Cambia un poco il raggio o il centro.'; if (!BU[p.f].g) return 'Anche questo campo ha il buco, ma ha un potenziale: (1/2)·log(x² + y²). Ogni circuito dà zero.'; if (p.r <= M.abs(p.x)) return 'Il buco è fuori: l’angolo va avanti e poi torna indietro, il totale è zero.'; return 'Il buco è dentro: ogni giro vale 2π, con il segno del verso. Raggio e centro non contano.'; },
 casi: { 'b6-P11': { f: 'vor', v: '1', n: 2, x: 0, r: 2, s: 100 }, 'b6-P12': { f: 'vor', v: '1', n: 1, x: 2, r: 0.7, s: 100 }, 'b6-P13': { f: 'rad', v: '1', n: 1, x: 0.5, r: 1.3, s: 100 } },
 domande: [
  ['giri', 'Contare i giri', 'v6c-1', function () { var k = no0(-4, 4), n = rnd(1, 3), h, r, o = rnd(0, 1), v; do { h = rnd(0, 6); r = rnd(1, 6); } while (h === r); v = r > h ? 2 * k * n * (o ? -1 : 1) : 0; return B.numero('F = k·(−y, x)/(x² + y²) con k = ' + A.nu(k) + '. Il lavoro lungo (x − ' + h + ')² + y² = ' + r * r + ', percorsa ' + n + (n === 1 ? ' volta' : ' volte') + ' in senso ' + (o ? 'orario' : 'antiorario') + ', è un numero per π. Quale numero?', v, r > h ? 'Il raggio ' + r + ' supera ' + h + ': l’origine è dentro. Ogni giro vale 2πk, con il segno del verso.' : 'Il raggio ' + r + ' è minore di ' + h + ': l’origine è fuori, quindi il lavoro è zero.'); }],
  ['dominio', 'Basta il rotore zero?', 'v6c-1', function () { var q = pick([['il piano senza un punto', 0, 'Una curva che gira intorno al punto non borda nessuna superficie nel dominio.'], ['la corona circolare 1 < x² + y² < 9', 0, 'Le curve che girano intorno al foro sono il problema.'], ['il piano senza la semiretta x = 0, y ≥ 0', 1, 'La semiretta impedisce di girare intorno all’origine.'], ['un rettangolo aperto', 1, 'Non ci sono buchi.'], ['il semipiano x > 0', 1, 'Non ci sono buchi: l’origine è fuori.'], ['lo spazio senza un punto', 1, 'Nello spazio una superficie può sempre evitare un punto.'], ['lo spazio senza l’asse z', 0, 'Una curva intorno all’asse non può essere riempita senza incontrarlo.'], ['lo spazio senza due punti', 1, 'Una superficie può evitare anche due punti.']]), T = ['Sì, il potenziale esiste sempre', 'No, il teorema non lo garantisce']; return B.scelta('Un campo C¹ ha rotore zero su D, con D = ' + q[0] + '. Puoi concludere che ha un potenziale?', T[q[1] ? 0 : 1], [T[q[1] ? 1 : 0], 'No, un campo su D non ha mai un potenziale'], q[2]); }],
  ['arco', 'Un arco del vortice', 'v6c-2', function () { var L = [['(1, 0)', 0], ['(0, 2)', 1], ['(−3, 0)', 2], ['(0, −1)', 3]], a = rnd(0, 3), b, o = rnd(0, 1), n = rnd(0, 1), d; do b = rnd(0, 3); while (b === a); d = o ? -((a - b + 4) % 4) - 4 * n : (b - a + 4) % 4 + 4 * n; return B.numero('F = (−y, x)/(x² + y²). Vai da ' + L[a][0] + ' a ' + L[b][0] + ' girando intorno all’origine in senso ' + (o ? 'orario' : 'antiorario') + (n ? ', dopo un giro completo in più' : ', con meno di un giro') + '. Il lavoro è un numero per π. Quale numero? (anche frazione)', d / 2, 'Conta l’angolo: ' + A.nu(d) + (M.abs(d) === 1 ? ' quarto' : ' quarti') + ' di giro, ognuno vale π/2.', null, 0.002); }],
  ['separa', 'Gradiente più resto', 'v6c-2', function () { var a = no0(-4, 4), b = no0(-4, 4), p = no0(-4, 4), q = no0(-4, 4), r = rnd(1, 4); return B.numero('Il lavoro di F = (' + A.som([a, p], ['x³', 'y']) + ', ' + A.som([q, b], ['x', 'y²']) + ') lungo x² + y² = ' + r * r + ', in senso antiorario, è un numero per π. Quale numero?', (q - p) * r * r, 'I termini in x³ e y² formano un gradiente: su una curva chiusa danno zero. Resta un campo con rotore ' + A.nu(q - p) + ', per l’area ' + r * r + 'π.'); }],
  ['cambia', 'Cambiare circuito', 'v6c-2', function () { var w = no0(-9, 9), n = rnd(1, 3), o = rnd(0, 1), a = rnd(2, 5), b = rnd(2, 5); return B.numero('F ha rotore zero sul piano senza l’origine. Un giro antiorario di x² + y² = 1 dà lavoro ' + A.nu(w) + '. Quanto vale il lavoro lungo x²/' + a * a + ' + y²/' + b * b + ' = 1, percorsa ' + n + (n === 1 ? ' volta' : ' volte') + ' in senso ' + (o ? 'orario' : 'antiorario') + '?', w * n * (o ? -1 : 1), 'Tutte e due girano intorno al buco. Ogni giro antiorario vale ' + A.nu(w) + ', ogni giro orario il suo opposto.'); }]
 ]
};

var X = B.atlante(6, [MAP, COS, BUC], { PO: PO, ST: ST, CO: CO, BU: BU, mappa: mappa, due: due, buco: buco, cerchio: cerchio, lavoro: lavoro }, 'AtlasAnII6');
if (nodo) module.exports = X;
})(typeof window !== 'undefined' ? window : globalThis);
