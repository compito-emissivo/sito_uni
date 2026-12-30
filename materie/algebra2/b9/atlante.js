/* Laboratori del Blocco 9 (determinanti e campi): area orientata, mosse, Laplace, fattore di area, campi.
 * Impaginazione in materie/analisi/core/banco.js, attrezzi in materie/algebra2/core/lab.js. Test: tests/atlante_algebra2_b9_test.js. */
(function (g) {
'use strict';
var nodo = typeof require !== 'undefined' && typeof module !== 'undefined';
if (!nodo && !g.AnBanco) return; // letto da solo, senza impaginazione: niente laboratori
var B = g.AnBanco || (nodo ? require('../../analisi/core/banco.js') : null), A = g.AlgLab2 || (nodo ? require('../core/lab.js') : null), N = g.FisNum || (nodo ? require('../../fisica/core/num.js') : null), U = g.FisUI || (nodo ? require('../../fisica/core/ui.js') : null), COL = A.COL;
var fmt = function (x, c) { return N.fmt(Math.abs(x) < 1e-10 ? 0 : x, c || 4); }, rnd = U.rnd, pick = U.pick, nu = A.nu, mt = A.mt, vt = A.vt, O = [0, 0];
function nz(a, b) { var x; do x = rnd(a, b); while (!x); return x; }
function mat(n, a, b) { var M = [], i, j; for (i = 0; i < n; i++) { M.push([]); for (j = 0; j < n; j++) M[i].push(rnd(a, b)); } return M; }
function par(x) { return x < 0 ? '(' + nu(x) + ')' : nu(x); }

/* ---------- area orientata ---------- */
function uv(p) { return [[p.a, p.c], [p.b, p.d]]; }                 // colonne u = (a, b), v = (c, d)
var AREA = {
 id: 'area', title: 'Area orientata nel piano', units: ['d12-1'], dati: 'Il conto',
 desc: 'Sposta u e v: il parallelogramma è verde quando da u a v si gira in senso antiorario (determinante positivo), arancione quando si gira in senso orario (negativo). Se i due vettori si allineano, l\'area sparisce.',
 par: [{ id: 'a', nome: 'u, prima coordinata', min: -5, max: 5, passo: 0.5, val: 3 }, { id: 'b', nome: 'u, seconda coordinata', min: -5, max: 5, passo: 0.5, val: 1 }, { id: 'c', nome: 'v, prima coordinata', min: -5, max: 5, passo: 0.5, val: 1 }, { id: 'd', nome: 'v, seconda coordinata', min: -5, max: 5, passo: 0.5, val: 2 }],
 figure: [{ titolo: 'il parallelogramma di u e v', iso: 1, vista: function () { return [-6, 6, -5, 6]; }, disegna: function (G, p) { var u = [p.a, p.b], v = [p.c, p.d], D = p.a * p.d - p.b * p.c, c = D >= 0 ? COL.ok : COL.no; if (Math.abs(D) > 1e-9) { A.poli(G, [O, u, A.piu(u, v), v], { col: c, alfa: 0.25 }); A.poli(G, [O, u, v], { col: c, alfa: 0.2, tratt: 1 }); } A.fr(G, O, u, { col: COL.f, et: 'u' }); A.fr(G, O, v, { col: COL.g, et: 'v' }); } }],
 legenda: 'La parte più scura è il triangolo di lati u e v: metà del parallelogramma.',
 valori: function (p) { var D = p.a * p.d - p.b * p.c; return [['det(u, v)', par(p.a) + '·' + par(p.d) + ' − ' + par(p.b) + '·' + par(p.c) + ' = ' + nu(D)], ['area del parallelogramma', nu(Math.abs(D))], ['area del triangolo', nu(Math.abs(D) / 2)], ['da u a v', D > 0 ? 'si gira in senso antiorario' : D < 0 ? 'si gira in senso orario' : 'u e v sono allineati']]; },
 tabella: function (p) { return A.mh([[p.a, p.c], [p.b, p.d]], '(u v)'); },
 nota: function (p) { return p.a * p.d - p.b * p.c === 0 ? 'Determinante zero = vettori linearmente dipendenti: non generano il piano.' : 'Scambiando u e v l\'area resta uguale ma cambia segno.'; },
 casi: { 'b9-Q1': { a: 4, b: 2, c: 1, d: 5 } },
 domande: [
  ['areatri', 'Area di un triangolo', 'd12-1', function () { var P, u, v, D; do { P = [rnd(-3, 3), rnd(-3, 3)]; u = [rnd(-4, 5), rnd(-4, 5)]; v = [rnd(-4, 5), rnd(-4, 5)]; D = u[0] * v[1] - u[1] * v[0]; } while (Math.abs(D) < 3); return B.numero('Un triangolo ha vertici ' + vt(P) + ', ' + vt(A.piu(P, u)) + ' e ' + vt(A.piu(P, v)) + '. Quanto vale la sua area?', Math.abs(D) / 2, 'I lati dal primo vertice sono u = ' + vt(u) + ' e v = ' + vt(v) + '. det(u, v) = ' + par(u[0]) + '·' + par(v[1]) + ' − ' + par(u[1]) + '·' + par(v[0]) + ' = ' + nu(D) + ': il triangolo è metà del suo valore assoluto.', { a: u[0], b: u[1], c: v[0], d: v[1] }); }],
  ['verso', 'Che cosa dice il segno?', 'd12-1', function () { var u, v, D; do { u = [rnd(-5, 5), rnd(-5, 5)]; v = [rnd(-5, 5), rnd(-5, 5)]; D = u[0] * v[1] - u[1] * v[0]; } while (!D && Math.random() < 0.8 || !A.dot(u, u) || !A.dot(v, v)); return B.scelta('Da u = ' + vt(u) + ' a v = ' + vt(v) + ', per l\'angolo più corto, come si gira?', D > 0 ? 'in senso antiorario' : D < 0 ? 'in senso orario' : 'non si può dire: sono allineati', ['in senso antiorario', 'in senso orario', 'non si può dire: sono allineati'].filter(function (s, i) { return i !== (D > 0 ? 0 : D < 0 ? 1 : 2); }), 'det(u, v) = ' + nu(D) + (D ? D > 0 ? ' > 0: antiorario.' : ' < 0: orario.' : ': vettori dipendenti.'), { a: u[0], b: u[1], c: v[0], d: v[1] }); }],
  ['allinea', 'Per quale k sono allineati?', 'd12-1', function () { var q = pick([2, 3, -2]), a = nz(-4, 4), b = nz(-4, 4); return B.numero('Per quale k il parallelogramma di u = ' + vt([a, b]) + ' e v = (' + nu(q * a) + ', k) ha area 0?', q * b, 'Serve det(u, v) = ' + par(a) + '·k − ' + par(b) + '·' + par(q * a) + ' = 0, da cui k = ' + nu(q * b) + ': v è ' + nu(q) + ' volte u.', null, 0.001); }]]
};

/* ---------- mosse ---------- */
var MO = { somma: 'v → v + k·u', scala: 'v → k·v', scambio: 'u e v scambiati', tutto: 'tutti e due per k' };
function mossa(p) { var u = [3, 1], v = [1, 2]; return p.m === 'somma' ? [u, A.piu(v, u, p.k)] : p.m === 'scala' ? [u, A.per(p.k, v)] : p.m === 'scambio' ? [v, u] : [A.per(p.k, u), A.per(p.k, v)]; }
var MOSSE = {
 id: 'mosse', title: 'Che cosa fanno le mosse al determinante', units: ['d12-2', 'd12-3'], dati: 'Prima e dopo',
 desc: 'Si parte da u = (3, 1) e v = (1, 2), con determinante 5. Scegli una mossa e muovi k: sommare a un vettore un multiplo dell\'altro fa scivolare il parallelogramma senza cambiarne l\'area. È il motivo per cui Gauss funziona.',
 par: [{ id: 'm', nome: 'mossa', opz: Object.keys(MO).map(function (k) { return [k, MO[k]]; }) }, { id: 'k', nome: 'k', min: -2, max: 2, passo: 0.25, val: 1, se: function (p) { return p.m !== 'scambio'; } }],
 scorri: 'k', scorriTesto: 'Fai scorrere k',
 figure: [{ titolo: 'prima (grigio) e dopo', iso: 1, vista: function () { return [-7, 9, -5, 6]; }, disegna: function (G, p) { var q = mossa(p), D = q[0][0] * q[1][1] - q[0][1] * q[1][0]; A.poli(G, [O, [3, 1], [4, 3], [1, 2]], { col: '#aab4cf', alfa: 0.12, tratt: 1 }); A.poli(G, [O, q[0], A.piu(q[0], q[1]), q[1]], { col: D >= 0 ? COL.ok : COL.no, alfa: 0.25 }); if (p.m === 'somma') A.retta(G, [1, 2], [3, 1], { col: 'rgba(255,255,255,0.35)', tratt: true, larg: 1.2 }); A.fr(G, O, q[0], { col: COL.f, et: p.m === 'scambio' ? 'primo' : 'u' }); A.fr(G, O, q[1], { col: COL.g, et: p.m === 'scambio' ? 'secondo' : 'v' }); } }],
 valori: function (p) { var q = mossa(p); return [['determinante prima', '5'], ['determinante dopo', nu(q[0][0] * q[1][1] - q[0][1] * q[1][0])], ['regola', { somma: 'non cambia mai', scala: 'si moltiplica per k', scambio: 'cambia segno', tutto: 'si moltiplica per k·k (due vettori)' }[p.m]]]; },
 tabella: function (p) { var q = mossa(p); return A.mh(A.tr([[3, 1], [1, 2]]), 'prima') + A.mh(A.tr(q), 'dopo'); },
 nota: function (p) { return p.m === 'somma' ? 'v si muove lungo una parallela a u: base e altezza restano le stesse.' : p.m === 'tutto' ? 'In una matrice n × n, moltiplicare tutto per k moltiplica il determinante per k alla n.' : p.m === 'scambio' ? 'L\'area è la stessa, il verso è l\'altro.' : 'Con k < 0 cambia anche il verso.'; },
 casi: { 'b9-Q2': { m: 'somma', k: 2 }, 'b9-Q3': { m: 'tutto', k: -2 }, 'b9-Q4': { m: 'scala', k: 0.25 } },
 domande: [
  ['dopomosse', 'Dopo una serie di mosse', 'd12-3', function () { var d = nz(-6, 6), k = pick([2, 3, 4, 5]), f = d, L = [], t = []; U.mescola(['s', 'd', 'c', 'm']).slice(0, 3).forEach(function (o) { if (o === 's') { L.push('scambi R₁ con R₃'); f = -f; t.push('lo scambio cambia segno'); } if (o === 'd') { L.push('sostituisci R₂ con R₂ ' + pick(['− 4', '+ 3', '− 2']) + 'R₁'); t.push('sommare un multiplo di un\'altra riga non cambia niente'); } if (o === 'c') { L.push('scambi C₁ con C₂'); f = -f; t.push('anche lo scambio di colonne cambia segno'); } if (o === 'm') { L.push('moltiplichi R₃ per ' + k); f *= k; t.push('moltiplicare una riga per ' + k + ' moltiplica per ' + k); } }); return B.numero('Una matrice 3 × 3 ha determinante ' + nu(d) + '. Nell\'ordine: ' + L.join(', poi ') + '. Quanto vale il nuovo determinante?', f, t.join('; ') + '. Risultato: ' + nu(f) + '.', null, 0.001); }],
  ['multilin', 'Le tre regole', 'd12-2', function () { var D = nz(-5, 6), a = nz(-3, 4), b = nz(-3, 3), z = pick([['u, v + ' + a + 'u, w', 1, 'il pezzo con due u uguali vale 0'], ['v, u, w', -1, 'uno scambio'], ['w, u, v', 1, 'due scambi'], ['v, w, u', 1, 'due scambi'], [a + 'u, v, ' + b + 'w', a * b, 'i numeri escono, uno per colonna'], ['u, w, ' + a + 'v + w', -a, 'il pezzo con due w vale 0, poi uno scambio'], ['u + v, v, u', 0, 'la prima è somma delle altre due']]), t = z[0].replace(/\+ -/g, '− ').replace(/-/g, '−').replace(/(^|[ +−])1([uvw])/g, '$1$2'); return B.numero('Siano u, v, w vettori di R³ con det(u, v, w) = ' + nu(D) + '. Quanto vale det(' + t + ')?', z[1] * D, 'Il determinante è lineare in ogni colonna e cambia segno a ogni scambio: ' + z[2] + '. Esce ' + nu(z[1] * D) + '.', null, 0.001); }],
  ['scalare', 'det(k·a)', 'd12-2', function () { var n = rnd(2, 4), d = nz(-3, 4), k = pick([-3, -2, -1, 2, 3]); return B.numero('a è una matrice ' + n + ' × ' + n + ' con det(a) = ' + nu(d) + '. Quanto vale det(' + (k === -1 ? '−' : nu(k)) + 'a)?', Math.pow(k, n) * d, 'Si moltiplicano tutte e ' + n + ' le righe: ' + par(k) + '^{' + n + '} · ' + par(d) + ' = ' + nu(Math.pow(k, n) * d) + '.', { m: 'tutto', k: Math.max(-2, Math.min(2, k)) }, 0.001); }]]
};

/* ---------- Laplace e volume ---------- */
var M3 = { a: [[1, 0, 2], [3, 1, 5], [2, 0, 1]], b: [[-1, 5, 3], [4, 0, 0], [2, 7, 8]], c: [[2, 4, 3], [-2, 3, 0], [0, 2, 1]], d: [[2, 0, 0], [0, 2, 1], [0, 1, 2]], e: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] };
function sviluppo(M, r) { return M[r].map(function (x, j) { return { x: x, s: (r + j) % 2 ? -1 : 1, m: A.det(A.minore(M, r, j)), M: A.minore(M, r, j) }; }); }
var LAP = {
 id: 'laplace', title: 'Cofattori, Laplace e il volume', units: ['d12-4', 'd12-6'], dati: 'Lo sviluppo lungo la riga',
 desc: 'Le colonne della matrice sono tre vettori dello spazio e il determinante è il volume, con segno, della scatola che formano. Sotto, lo sviluppo di Laplace lungo la riga che scegli: il risultato non cambia, i conti sì.',
 par: [{ id: 'k', nome: 'matrice', opz: Object.keys(M3).map(function (k) { return [k, mt(M3[k])]; }) }, { id: 'r', nome: 'riga', opz: [['0', 'prima'], ['1', 'seconda'], ['2', 'terza']] }],
 figure: [{ titolo: 'la scatola delle tre colonne', gira: [35, 20], vista: function (p) { var m = Math.max.apply(null, [].concat.apply([], M3[p.k]).map(Math.abs)) * 1.15; return [-m, m, -m, m]; }, disegna: function (G, p) { var M = M3[p.k], T = A.tr(M), D = A.det(M), R = Math.max.apply(null, [].concat.apply([], M).map(Math.abs)) * 1.2; A.assi3(G, R); A.scatola3(G, T[0], T[1], T[2], { col: D > 0 ? COL.ok : D < 0 ? COL.no : '#aab4cf' }); T.forEach(function (v, i) { A.fr3(G, [0, 0, 0], v, { col: [COL.f, COL.g, COL.extra][i], et: 'c' + '₁₂₃'[i] }); }); } }],
 legenda: 'Verde: determinante positivo. Arancione: negativo. Grigio: la scatola è schiacciata, volume 0.',
 valori: function (p) { var M = M3[p.k], S = sviluppo(M, +p.r); return S.map(function (q, j) { return ['elemento ' + (+p.r + 1) + ',' + (j + 1), (q.s > 0 ? '+ ' : '− ') + par(q.x) + ' · ' + par(q.m) + ' = ' + nu(q.s * q.x * q.m)]; }).concat([['determinante', nu(A.det(M))]]); },
 tabella: function (p) { var M = M3[p.k]; return A.mh(M, 'a', function (i) { return i === +p.r; }) + '<div style="font-size:13px;color:var(--mu)">Sottomatrici (si tolgono la riga scelta e la colonna 1, 2, 3):</div>' + sviluppo(M, +p.r).map(function (q) { return A.mh(q.M); }).join(''); },
 nota: function (p) { var z = M3[p.k][+p.r].filter(function (x) { return !x; }).length; return z ? 'In questa riga ' + (z === 1 ? 'c\'è uno zero' : 'ci sono ' + z + ' zeri') + ': ' + (z === 1 ? 'un conto' : z + ' conti') + ' in meno.' : 'Nessuno zero in questa riga: servono tutti e tre i cofattori.'; },
 casi: { 'b9-S12.1a': { k: 'b', r: '1' }, 'b9-S12.1b': { k: 'c', r: '2' } },
 domande: [
  ['det3', 'Un determinante 3 × 3', 'd12-3', function () { var M = mat(3, -3, 4); M[rnd(0, 2)][rnd(0, 2)] = 0; M[rnd(0, 2)][rnd(0, 2)] = 0; var S = sviluppo(M, 0), D = A.det(M); return B.numero('Calcola il determinante di ' + mt(M) + '.', D, 'Lungo la prima riga: ' + S.map(function (q) { return par(q.s * q.x) + '·' + par(q.m); }).join(' + ') + ' = ' + nu(D) + '.', null, 0.001); }],
  ['cofattore', 'Un cofattore', 'd12-4', function () { var M = mat(3, -3, 5), i = rnd(0, 2), j = rnd(0, 2), s = (i + j) % 2 ? -1 : 1, m = A.minore(M, i, j); return B.numero('Nella matrice ' + mt(M) + ' quanto vale il cofattore di posto ' + (i + 1) + ',' + (j + 1) + ' (segno compreso)?', s * A.det(m), 'Tolte riga ' + (i + 1) + ' e colonna ' + (j + 1) + ' resta ' + mt(m) + ', con determinante ' + nu(A.det(m)) + '. Il segno è ' + (s > 0 ? '+' : '−') + ' perché ' + (i + 1) + ' + ' + (j + 1) + (s > 0 ? ' è pari.' : ' è dispari.'), null, 0.001); }],
  ['det4', 'Quattro per quattro, scegliendo bene', 'd12-4', function () { var M = mat(4, -2, 3), i = rnd(0, 3), j = rnd(0, 3); M[i] = [0, 0, 0, 0]; M[i][j] = nz(-3, 3); var m = A.minore(M, i, j), s = (i + j) % 2 ? -1 : 1, D = s * M[i][j] * A.det(m); return B.numero('Calcola il determinante di ' + mt(M) + '.', D, 'La riga ' + (i + 1) + ' ha un solo elemento non nullo: det = ' + (s < 0 ? '−' : '') + par(M[i][j]) + '·det ' + mt(m) + ' = ' + nu(D) + '.', null, 0.001); }],
  ['kinv', 'Quando non è invertibile?', 'd12-5', function () { var M, D0, D1, k, i = rnd(0, 2), j = rnd(0, 2), n = 0; do { M = mat(3, -2, 3); M[i][j] = 0; D0 = A.det(M); M[i][j] = 1; D1 = A.det(M) - D0; k = -D0 / D1; } while (!D1 || k !== Math.round(k) || Math.abs(k) > 6 || ++n > 5000); var T = M.map(function (r, a) { return '[' + r.map(function (x, b) { return a === i && b === j ? 'k' : nu(x); }).join(', ') + ']'; }); return B.numero('Per quale k la matrice [' + T.join(', ') + '] non è invertibile?', k || 0, 'Il determinante è di primo grado in k: vale ' + A.som([D1, D0], ['k', '']) + ' e si annulla per k = ' + nu(k) + '.', null, 0.001); }]]
};

/* ---------- fattore di volume ---------- */
var VOL = {
 id: 'volume', title: 'Il determinante come fattore di area', units: ['d12-5', 'd12-6'], dati: 'La trasformazione',
 desc: 'La trasformazione x ↦ ax porta il quadrato con la F nel parallelogramma e il cerchio nell\'ellisse. Tutte le aree si moltiplicano per lo stesso numero, |det a|. Se il determinante è negativo la F esce rovesciata, come allo specchio.',
 par: [{ id: 'a', nome: 'a₁₁', min: -3, max: 3, passo: 0.25, val: 2 }, { id: 'b', nome: 'a₁₂', min: -3, max: 3, passo: 0.25, val: 1 }, { id: 'c', nome: 'a₂₁', min: -3, max: 3, passo: 0.25, val: 0.5 }, { id: 'd', nome: 'a₂₂', min: -3, max: 3, passo: 0.25, val: 1.5 }],
 figure: [{ titolo: 'quadrato, F e cerchio, prima e dopo', iso: 1, vista: function () { return [-5, 6, -4, 5]; }, disegna: function (G, p) { var M = [[p.a, p.b], [p.c, p.d]], D = A.det(M), c = D >= 0 ? COL.ok : COL.no, m = function (P) { return P.map(function (v) { return A.mv(M, v); }); }, Q = [O, [1, 0], [1, 1], [0, 1]]; A.poli(G, A.cerchio(A.id(2)), { col: '#aab4cf', alfa: 0.05, tratt: 1 }); A.poli(G, Q, { col: '#aab4cf', alfa: 0.12 }); A.poli(G, A.EFFE, { col: '#aab4cf', alfa: 0.35, bordo: 0 }); A.poli(G, A.cerchio(M), { col: c, alfa: 0.08 }); A.poli(G, m(Q), { col: c, alfa: 0.18 }); A.poli(G, m(A.EFFE), { col: c, alfa: 0.6, bordo: 0 }); A.fr(G, O, [p.a, p.c], { col: COL.f, et: 'a e₁' }); A.fr(G, O, [p.b, p.d], { col: COL.g, et: 'a e₂' }); } }],
 valori: function (p) { var D = p.a * p.d - p.b * p.c; return [['det a', nu(D)], ['le aree si moltiplicano per', nu(Math.abs(D))], ['cerchio di area π →', 'ellisse di area ' + nu(Math.abs(D)) + '·π'], ['orientazione', D > 0 ? 'conservata' : D < 0 ? 'rovesciata' : 'tutto è schiacciato su una retta'], ['invertibile?', D ? 'sì, e det(a⁻¹) = ' + nu(1 / D) : 'no']]; },
 tabella: function (p) { return A.mh([[p.a, p.b], [p.c, p.d]], 'a'); },
 nota: function (p) { return p.a * p.d - p.b * p.c === 0 ? 'Area 0: due punti diversi finiscono nello stesso posto, quindi non si torna indietro.' : 'Facendo prima b e poi a i fattori si moltiplicano: det(ab) = det(a)·det(b).'; },
 casi: { 'b9-Q8': { a: 2, b: 1, c: 3, d: -1 }, 'b9-Q6': { a: 2, b: 0, c: 0, d: 1 } },
 domande: [
  ['binet', 'La formula di Binet', 'd12-5', function () { var a = nz(-4, 5), b = pick([-3, -2, -1, 1, 2, 4]), z = pick([['a²·b', a * a * b, par(a) + '²·' + par(b)], ['a·b⁻¹', a / b, nu(a) + '/' + par(b)], ['b⁻¹·a·b', a, 'i due fattori di b si cancellano'], ['aᵀ·b', a * b, 'la trasposta ha lo stesso determinante: ' + par(a) + '·' + par(b)], ['a·b³', a * b * b * b, par(a) + '·' + par(b) + '³']]), n = rnd(2, 4); return B.numero('a e b sono matrici ' + n + ' × ' + n + ' con det(a) = ' + nu(a) + ' e det(b) = ' + nu(b) + '. Quanto vale det(' + z[0] + ')?', z[1], 'Il determinante di un prodotto è il prodotto dei determinanti: ' + z[2] + '. Esce ' + nu(z[1]) + '.', null, 0.005); }],
  ['areaimm', 'Area dell\'immagine', 'd12-6', function () { var M, D, S = rnd(2, 9); do { M = mat(2, -3, 4); D = A.det(M); } while (!D || Math.abs(D) > 12); return B.numero('La trasformazione x ↦ ax con a = ' + mt(M) + ' porta una figura di area ' + S + ' in un\'altra figura. Quanto vale l\'area della nuova figura?', S * Math.abs(D), 'det a = ' + nu(D) + ', quindi le aree si moltiplicano per ' + Math.abs(D) + ': ' + S + '·' + Math.abs(D) + ' = ' + S * Math.abs(D) + '.', { a: Math.max(-3, Math.min(3, M[0][0])), b: Math.max(-3, Math.min(3, M[0][1])), c: M[1][0], d: M[1][1] }, 0.001); }],
  ['conserva', 'Che cosa succede alla figura?', 'd12-6', function () { var M, D, r = rnd(0, 3); do { M = mat(2, -2, 3); D = A.det(M); } while (r === 0 ? D !== 1 : r === 1 ? D !== -1 : r === 2 ? D !== 0 : Math.abs(D) < 2); var T = ['conserva le aree e l\'orientazione', 'conserva le aree e rovescia l\'orientazione', 'schiaccia tutto su una retta o su un punto', 'cambia le aree']; return B.scelta('Che cosa fa la trasformazione del piano con matrice ' + mt(M) + '?', T[r], T.filter(function (_, i) { return i !== r; }), 'Il determinante vale ' + nu(D) + ': il valore assoluto dice le aree, il segno l\'orientazione.', { a: M[0][0], b: M[0][1], c: M[1][0], d: M[1][1] }); }]]
};

/* ---------- campi ---------- */
var r2 = Math.SQRT2;
var CA = {
 N: { n: 'numeri naturali', c: false, t: { somma: 1, opp: 'no: −3 non è naturale', prod: 1, inv: 'no: 1/3 non è naturale' } },
 Z: { n: 'numeri interi Z', c: false, t: { somma: 1, opp: 1, prod: 1, inv: 'no: 1/3 non è intero' } },
 Q: { n: 'numeri razionali Q', c: true, t: { somma: 1, opp: 1, prod: 1, inv: 1 } },
 Q2: { n: 'numeri a + b√2 con a, b razionali', c: true, t: { somma: 1, opp: 1, prod: 1, inv: 1 }, x: '1/(a + b√2) = (a − b√2)/(a² − 2b²): il denominatore non è mai 0, perché √2 non è razionale.' },
 I: { n: 'irrazionali, con lo zero', c: false, t: { somma: 'no: √2 + (1 − √2) = 1', opp: 1, prod: 'no: √2·√2 = 2', inv: 1 } },
 R: { n: 'numeri reali R', c: true, t: { somma: 1, opp: 1, prod: 1, inv: 1 } },
 Gi: { n: 'numeri a + bi con a, b interi', c: false, t: { somma: 1, opp: 1, prod: 1, inv: 'no: 1/2 non ha parte reale intera' } },
 C: { n: 'numeri complessi C', c: true, t: { somma: 1, opp: 1, prod: 1, inv: 1 }, x: '1/(a + bi) = (a − bi)/(a² + b²).' }
};
var OP = { somma: 'le somme restano dentro', opp: 'gli opposti restano dentro', prod: 'i prodotti restano dentro', inv: 'gli inversi (tranne 0) restano dentro' };
function diverso(z) { return pick(Object.keys(CA).filter(function (k) { return CA[k].c === z; })); }
var CAMPI = {
 id: 'campi', title: 'È un campo?', units: ['d12-7'], dati: 'I quattro controlli',
 desc: 'Un campo è un insieme di numeri in cui si può sommare, sottrarre, moltiplicare e dividere (tranne che per 0) senza uscirne. Scegli un insieme e guarda quale controllo salta. Sotto, come cambia la dimensione se cambiano i numeri ammessi come coefficienti.',
 par: [{ id: 'k', nome: 'insieme', opz: Object.keys(CA).map(function (k) { return [k, CA[k].n]; }), val: 'Z' }, { id: 'n', nome: 'n', min: 1, max: 5, passo: 1, val: 2 }],
 valori: function (p) { var t = CA[p.k].t; return Object.keys(OP).map(function (o) { return [OP[o], t[o] === 1 ? 'sì' : t[o]]; }).concat([['quindi', CA[p.k].c ? 'è un campo' : 'non è un campo'], ['dim di Cⁿ con coefficienti complessi', String(p.n)], ['dim di Cⁿ con coefficienti reali', String(2 * p.n)]]); },
 nota: function (p) { return (CA[p.k].x ? CA[p.k].x + ' ' : '') + 'Con coefficienti reali, i non è un multiplo di 1: per ogni coordinata servono due vettori, e la dimensione raddoppia.'; },
 casi: { 'b9-Q9': { k: 'Q' }, 'b9-Q10': { k: 'C', n: 3 } },
 domande: [
  ['qualecampo', 'Quale è un campo?', 'd12-7', function () { var s = pick([true, false]), k = diverso(s), a = U.mescola(Object.keys(CA).filter(function (z) { return CA[z].c !== s; })).slice(0, 3); return B.scelta(s ? 'Quale di questi insiemi, con le operazioni usuali, è un campo?' : 'Quale di questi insiemi, con le operazioni usuali, NON è un campo?', CA[k].n, a.map(function (z) { return CA[z].n; }), s ? 'Somme, opposti, prodotti e inversi restano dentro.' : Object.keys(OP).filter(function (o) { return CA[k].t[o] !== 1; }).map(function (o) { return CA[k].t[o]; }).join('; ') + '.', { k: k }); }],
  ['dimcampo', 'La dimensione dipende dal campo', 'd12-7', function () { var n = rnd(2, 6), m = rnd(1, 3), r = pick([true, false]), z = pick([['Cⁿ', n, n], ['matrici', m * n, m + ' × ' + n], ['polinomi', n + 1, n]]), s = z[0] === 'Cⁿ' ? 'C^{' + n + '}' : z[0] === 'matrici' ? 'lo spazio delle matrici complesse ' + z[2] : 'lo spazio dei polinomi complessi di grado al massimo ' + n; return B.numero('Quanto vale la dimensione ' + (/^lo /.test(s) ? 'del' + s : 'di ' + s) + ' visto come spazio vettoriale su ' + (r ? 'R' : 'C') + '?', z[1] * (r ? 2 : 1), 'Su C la dimensione è ' + z[1] + (r ? '. Su R ogni coordinata complessa vale due coordinate reali: ' + 2 * z[1] + '.' : '.'), null, 0.001); }]]
};

var L = B.atlante(9, [AREA, MOSSE, LAP, VOL, CAMPI], null, 'AtlasAlgB9');
if (nodo) module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
