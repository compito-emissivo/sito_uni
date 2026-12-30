/* Laboratori del Blocco 14 (coniche e quadriche): conica dai coefficienti, fuochi, fasci di coniche, quadriche tagliate a fette.
 * Impaginazione in materie/analisi/core/banco.js, attrezzi in materie/algebra2/core/lab.js. Test: tests/atlante_algebra2_b14_test.js. */
(function (g) {
'use strict';
var nodo = typeof require !== 'undefined' && typeof module !== 'undefined';
if (!nodo && !g.AnBanco) return; // letto da solo, senza impaginazione: niente laboratori
var B = g.AnBanco || (nodo ? require('../../analisi/core/banco.js') : null), A = g.AlgLab2 || (nodo ? require('../core/lab.js') : null), N = g.FisNum || (nodo ? require('../../fisica/core/num.js') : null), U = g.FisUI || (nodo ? require('../../fisica/core/ui.js') : null), COL = A.COL;
var fmt = function (x, c) { return N.fmt(Math.abs(x) < 1e-10 ? 0 : x, c || 4); }, rnd = U.rnd, pick = U.pick, nu = A.nu, mt = A.mt, vt = A.vt, O = [0, 0];
function nz(a, b) { var x; do x = rnd(a, b); while (!x); return x; }
function mat(n, a, b) { var M = [], i, j; for (i = 0; i < n; i++) { M.push([]); for (j = 0; j < n; j++) M[i].push(rnd(a, b)); } return M; }
function par(x) { return x < 0 ? '(' + nu(x) + ')' : nu(x); }

function QC(p) { return [[p.a, p.b, p.d / 2], [p.b, p.c, p.e / 2], [p.d / 2, p.e / 2, p.f]]; }
function valC(p) { return function (x, y) { return p.a * x * x + 2 * p.b * x * y + p.c * y * y + p.d * x + p.e * y + p.f; }; }
function scrivi(p) { return A.som([p.a, 2 * p.b, p.c, p.d, p.e, p.f], ['x²', 'xy', 'y²', 'x', 'y', '']) || '0'; }
/* classe di una conica: prima il determinante della parte quadratica, poi quello della matrice 3 × 3 */
function classe(p) {
 var q = [[p.a, p.b], [p.b, p.c]], d = A.det(q), D = A.det(QC(p)), t = p.a + p.c, z = 1e-9;
 if (Math.abs(p.a) + Math.abs(p.b) + Math.abs(p.c) < z) return 'non è una conica: manca la parte quadratica';
 if (d > z) return Math.abs(D) < z ? 'un solo punto' : D * t < 0 ? 'ellisse' : 'insieme vuoto';
 if (d < -z) return Math.abs(D) < z ? 'due rette incidenti' : 'iperbole';
 if (Math.abs(D) > z) return 'parabola';
 var s = p.a * p.f - p.d * p.d / 4 + p.c * p.f - p.e * p.e / 4;
 return s < -z ? 'due rette parallele' : s > z ? 'insieme vuoto' : 'una retta contata due volte';
}
function centroC(p) { var q = [[p.a, p.b], [p.b, p.c]]; return Math.abs(A.det(q)) < 1e-9 ? null : A.mv(A.inv(q), [-p.d / 2, -p.e / 2]); }
/* conica con centro (u, v), parte quadratica [[a, b], [b, c]] e valore s nel centro */
function daCentro(a, b, c, u, v, s) { return { a: a, b: b, c: c, d: -2 * (a * u + b * v) || 0, e: -2 * (b * u + c * v) || 0, f: a * u * u + 2 * b * u * v + c * v * v + s }; }

/* ---------- conica generale ---------- */
var CON = {
 id: 'conica', title: 'Una conica dai coefficienti', units: ['d19-1', 'd20-2'], dati: 'Classe, centro e assi',
 desc: 'Sei numeri decidono la curva. Il determinante della parte quadratica dice la famiglia (positivo ellisse, negativo iperbole, zero parabola), il resto dice se è degenere. Prova a passare da ellisse a iperbole muovendo solo il coefficiente misto.',
 par: [['a', 'coefficiente di x²', 3], ['b', 'metà del coefficiente di xy', 1], ['c', 'coefficiente di y²', 3], ['d', 'coefficiente di x', 0], ['e', 'coefficiente di y', 0], ['f', 'termine noto', -8]].map(function (z) { var r = { a: 5, b: 4, c: 5, d: 8, e: 8, f: 12 }[z[0]]; return { id: z[0], nome: z[1], min: -r, max: r, passo: 0.5, val: z[2] }; }),
 figure: [{ titolo: 'la curva, il centro e gli assi', iso: 1, vista: function () { return [-6, 6, -4.5, 4.5]; }, disegna: function (G, p) { var f = valC(p), c = centroC(p), q = [[p.a, p.b], [p.b, p.c]], k = classe(p); if (c) A.auto2(q).forEach(function (l, i) { if (Math.abs(p.b) < 1e-9 && Math.abs(p.a - p.c) < 1e-9) return; var v = A.nucleo2(q, l); A.retta(G, c, v, { col: i ? COL.g : COL.no, tratt: true, larg: 1.4 }); }); if (/contata/.test(k)) { var P = Math.abs(p.a) > 1e-9 ? [-p.d / 2 / p.a, 0] : [0, -p.e / 2 / p.c]; A.retta(G, P, A.nucleo2(q, 0), { col: COL.f, larg: 2.6 }); } else A.curva(G, f, { col: COL.f }); if (c) { G.punto(c[0], c[1], { col: k === 'un solo punto' ? COL.f : COL.ok }); G.testo('centro', c[0], c[1], COL.ok, 10, -8); } } }],
 legenda: 'Azzurra: la conica. Tratteggiati: gli assi di simmetria. Verde: il centro, quando c\'è.',
 valori: function (p) { var q = [[p.a, p.b], [p.b, p.c]], c = centroC(p), o = [['equazione', scrivi(p) + ' = 0'], ['det della parte quadratica', nu(A.det(q))], ['autovalori', A.auto2(q).map(function (x) { return fmt(x); }).join(' e ')], ['classe', classe(p)]]; if (c) { var s = valC(p)(c[0], c[1]); o.push(['centro', vt(c)], ['valore nel centro', nu(s)]); if (classe(p) === 'ellisse') o.push(['semiassi', A.auto2(q).map(function (l) { return fmt(Math.sqrt(-s / l)); }).join(' e ')]); } else o.push(['centro', classe(p) === 'parabola' ? 'non c\'è' : 'non ce n\'è uno solo']); return o; },
 tabella: function (p) { return A.mh([[p.a, p.b], [p.b, p.c]], 'parte quadratica'); },
 nota: function (p) { return centroC(p) ? 'Il centro si trova annullando le due derivate: un sistema lineare. Spostando lì l\'origine spariscono i termini di primo grado e resta λ₁X² + λ₂Y² + (valore nel centro) = 0.' : 'Con determinante zero il sistema del centro o non ha soluzioni (parabola) o ne ha infinite (rette parallele).'; },
 casi: { 'b14-Q1': {}, 'b14-Q2': { a: 1, b: 2, c: 4, d: 1, e: 0, f: 0 }, 'b14-Q3': { a: 1, b: 0, c: -4, d: 2, e: 8, f: -3 }, 'b14-Q4': { a: 1, b: 0, c: 2, d: -2, e: 0, f: 4 }, 'b14-Q15': { a: 1, b: 0.5, c: 1, d: -3, e: 0, f: 0 }, 'b14-Q17': { a: 5, b: 2, c: 2, d: 0, e: 0, f: -6 }, 'b14-S19.1a': { a: 1, b: 1, c: 1, d: 1, e: 1, f: 0 }, 'b14-S19.1c': { a: 2, b: 1, c: 2, d: 1, e: -1, f: -4 } },
 domande: [
  ['tipoc', 'Che conica è?', 'd19-1', function () { var k = rnd(0, 6), p, a, b, u = rnd(-2, 2), v = rnd(-2, 2), h, m; do { a = rnd(1, 4); b = rnd(-2, 2); h = rnd(1, 4); } while (a * h - b * b <= 0); if (k < 3) p = daCentro(a, b, h, u, v, [-rnd(1, 9), rnd(1, 9), 0][k]); else if (k < 5) p = daCentro(a, rnd(0, 2), -h, u, v, k === 3 ? nz(-8, 8) : 0); else { m = nz(-2, 2); p = { a: 1, b: m, c: m * m, d: 0, e: 0, f: 0 }; if (k === 5) { p.d = nz(-4, 4); p.e = rnd(-3, 3); if (p.e === m * p.d) p.e++; p.f = rnd(-4, 4); } else { h = nz(-3, 3); p.d = 2 * h; p.e = 2 * h * m; p.f = h * h - pick([1, 4, 9]); } } var t = classe(p), T = ['ellisse', 'iperbole', 'parabola', 'insieme vuoto', 'due rette incidenti', 'due rette parallele', 'un solo punto'], d = p.a * p.c - p.b * p.b; return B.scelta('Che luogo del piano è ' + scrivi(p) + ' = 0?', t, U.mescola(T.filter(function (x) { return x !== t; })).slice(0, 3), 'Determinante della parte quadratica: ' + nu(d) + '. ' + (d ? 'Nel centro ' + vt(centroC(p)) + ' il primo membro vale ' + nu(valC(p).apply(null, centroC(p))) + ': si confronta il suo segno con quello degli autovalori.' : 'La parte quadratica è (x' + B.piuMeno(p.b, 'y') + ')²: si guarda se il resto dipende solo da x' + B.piuMeno(p.b, 'y') + '.')); }],
  ['centroc', 'Il centro di una conica', 'd20-2', function () { var a, b, c, u = nz(-4, 4), v = nz(-4, 4), j = rnd(0, 1), p; do { a = rnd(-3, 4); b = nz(-3, 3); c = rnd(-3, 4); } while (!(a * c - b * b) || !a && !c); p = daCentro(a, b, c, u, v, a * c - b * b > 0 ? -rnd(1, 6) * (a > 0 ? 1 : -1) : nz(-6, 6)); return B.numero('Quanto vale la ' + (j ? 'seconda' : 'prima') + ' coordinata del centro della conica ' + scrivi(p) + ' = 0?', j ? v : u, 'Derivate uguali a zero, divise per 2: ' + A.som([a, b, p.d / 2], ['x', 'y', '']) + ' = 0 e ' + A.som([b, c, p.e / 2], ['x', 'y', '']) + ' = 0. Esce (' + nu(u) + ', ' + nu(v) + ').', null, 0.001); }],
  ['semiasse', 'Il semiasse maggiore', 'd19-1', function () { var l = pick([1, 2, 3]), m = l + 2 * rnd(1, 3), r = rnd(2, 4), s = pick([1, -1]), a = (l + m) / 2, b = s * (m - l) / 2, p = { a: a, b: b, c: a, d: 0, e: 0, f: 0 }; return B.numero('Quanto è lungo il semiasse maggiore dell\'ellisse ' + scrivi(p) + ' = ' + l * r * r + '?', r, 'Autovalori ' + l + ' e ' + m + ': ' + A.som([l, m], ['X²', 'Y²']) + ' = ' + l * r * r + '. Il semiasse maggiore va con l\'autovalore minore: √(' + l * r * r + '/' + l + ').', null, 0.004); }]]
};

/* ---------- fuochi ---------- */
function puntoF(p) { var t = p.t; if (p.k === 'e') return [p.a * Math.cos(t * Math.PI), p.b * Math.sin(t * Math.PI)]; if (p.k === 'i') return [(t < 0 ? -1 : 1) * p.a * Math.cosh((Math.abs(t) - 0.5) * 3), p.b * Math.sinh((Math.abs(t) - 0.5) * 3)]; return [t * 5, 25 * t * t / (4 * p.a)]; }
function cfoc(p) { return p.k === 'e' ? Math.sqrt(Math.abs(p.a * p.a - p.b * p.b)) : Math.sqrt(p.a * p.a + p.b * p.b); }
function fuochi(p) { var c = cfoc(p); return p.k === 'p' ? [[0, p.a]] : p.k === 'e' && p.b > p.a ? [[0, -c], [0, c]] : [[-c, 0], [c, 0]]; }
var FUO = {
 id: 'fuochi', title: 'Fuochi: che cosa resta costante', units: ['d19-2'], dati: 'Le distanze',
 desc: 'Muovi il punto sulla curva. Nell\'ellisse la somma delle distanze dai fuochi non cambia, nell\'iperbole non cambia la differenza, nella parabola la distanza dal fuoco è uguale a quella dalla retta direttrice.',
 par: [{ id: 'k', nome: 'curva', opz: [['e', 'ellisse'], ['i', 'iperbole'], ['p', 'parabola']] }, { id: 'a', nome: 'a (per la parabola: altezza del fuoco)', min: 0.5, max: 5, passo: 0.5, val: 5 }, { id: 'b', nome: 'b', min: 0.5, max: 4, passo: 0.5, val: 3, se: function (p) { return p.k !== 'p'; } }, { id: 't', nome: 'posizione del punto', min: -1, max: 1, passo: 0.02, val: 0.3 }],
 scorri: 't', scorriTesto: 'Fai correre il punto', scorriSec: 10,
 figure: [{ titolo: 'curva, fuochi e distanze', iso: 1, vista: function () { return [-7.5, 7.5, -5.5, 6]; }, disegna: function (G, p) { var P = puntoF(p), F = fuochi(p), f = p.k === 'p' ? function (x, y) { return x * x - 4 * p.a * y; } : function (x, y) { return x * x / p.a / p.a + (p.k === 'e' ? 1 : -1) * y * y / p.b / p.b - 1; }; if (p.k === 'i') [1, -1].forEach(function (s) { A.retta(G, O, [p.a, s * p.b], { col: 'rgba(255,255,255,0.35)', tratt: true, larg: 1.3 }); }); A.curva(G, f, { col: COL.f }); F.forEach(function (q, i) { G.segmento(q[0], q[1], P[0], P[1], { col: i ? COL.ok : COL.g, larg: 2.4 }); G.punto(q[0], q[1], { col: i ? COL.ok : COL.g }); }); if (p.k === 'p') { G.oriz(-p.a, { col: COL.no, tratt: true }); G.segmento(P[0], P[1], P[0], -p.a, { col: COL.no, larg: 2.4 }); } G.punto(P[0], P[1], { col: '#fff' }); } }],
 legenda: 'Bianco: il punto. Per l\'iperbole le tratteggiate sono gli asintoti; per la parabola quella arancione è la direttrice.',
 valori: function (p) { var P = puntoF(p), F = fuochi(p), d = F.map(function (q) { return Math.hypot(P[0] - q[0], P[1] - q[1]); }); if (p.k === 'p') return [['equazione', 'y = x²/' + nu(4 * p.a)], ['fuoco', '(0, ' + nu(p.a) + ')'], ['distanza dal fuoco', fmt(d[0])], ['distanza dalla direttrice', fmt(P[1] + p.a)]]; return [['equazione', 'x²/' + nu(p.a * p.a) + (p.k === 'e' ? ' + ' : ' − ') + 'y²/' + nu(p.b * p.b) + ' = 1'], [p.k === 'e' ? 'c² = |a² − b²|' : 'c² = a² + b²', nu(cfoc(p) * cfoc(p))], ['fuochi', F.map(function (q) { return '(' + fmt(q[0]) + ', ' + fmt(q[1]) + ')'; }).join(' e ')], ['distanze', d.map(function (x) { return fmt(x); }).join(' e ')], [p.k === 'e' ? 'somma' : 'differenza (valore assoluto)', fmt(p.k === 'e' ? d[0] + d[1] : Math.abs(d[0] - d[1]))]]; },
 nota: function (p) { return p.k === 'e' ? 'La somma vale il doppio del semiasse maggiore, e i fuochi stanno sempre su quello: con b > a salgono sull\'asse y.' : p.k === 'i' ? 'La differenza vale 2a. Nell\'iperbole c è maggiore di a: il segno dentro c² è il contrario di quello dell\'ellisse.' : 'Se scrivi y = x²/(4p) il fuoco è (0, p) e la direttrice y = −p: quel 4 è l\'unica cosa da ricordare.'; },
 casi: { 'b14-Q5': { k: 'e', a: 5, b: 3 }, 'b14-Q6': { k: 'i', a: 3, b: 4 }, 'b14-Q7': { k: 'p', a: 2 } },
 domande: [
  ['cfuoco', 'Dove sono i fuochi', 'd19-2', function () { var t = pick([[5, 3, 4], [5, 4, 3], [13, 5, 12], [13, 12, 5], [10, 6, 8]]), e = Math.random() < 0.5, i; if (e) { i = Math.random() < 0.5; return B.numero('Quanto dista ciascun fuoco dal centro nell\'ellisse x²/' + (i ? t[1] * t[1] : t[0] * t[0]) + ' + y²/' + (i ? t[0] * t[0] : t[1] * t[1]) + ' = 1?', t[2], 'c² = ' + t[0] * t[0] + ' − ' + t[1] * t[1] + ' = ' + t[2] * t[2] + '. I fuochi stanno sull\'asse maggiore, qui ' + (i ? 'verticale' : 'orizzontale') + '.', null, 0.001); } return B.numero('Quanto dista ciascun fuoco dal centro nell\'iperbole x²/' + t[1] * t[1] + ' − y²/' + t[2] * t[2] + ' = 1?', t[0], 'Nell\'iperbole si somma: c² = ' + t[1] * t[1] + ' + ' + t[2] * t[2] + ' = ' + t[0] * t[0] + '.', null, 0.001); }],
  ['asintoti', 'Gli asintoti', 'd19-2', function () { var a = rnd(2, 7), b; do b = rnd(2, 7); while (b === a); return B.numero('Qual è il coefficiente angolare positivo degli asintoti dell\'iperbole x²/' + a * a + ' − y²/' + b * b + ' = 1?', b / a, 'Si mette 0 al posto di 1: y = ±(' + b + '/' + a + ')x. Va bene scritto come frazione.', null, 0.004); }],
  ['parfuoco', 'Il fuoco della parabola', 'd19-2', function () { var p = pick([0.5, 1, 1.5, 2, 3, 4]) * pick([1, -1]); return B.numero('Quanto vale l\'ordinata del fuoco della parabola y = ' + (p < 0 ? '−' : '') + 'x²/' + nu(4 * Math.abs(p)) + '?', p, 'y = x²/(4p) con 4p = ' + nu(4 * p) + ': il fuoco è (0, ' + nu(p) + ').', null, 0.001); }],
  ['somma', 'La distanza che manca', 'd19-2', function () { var e = Math.random() < 0.5, a = rnd(4, 9), b, d, r; if (e) { b = rnd(2, a - 1); d = rnd(a - Math.floor(Math.sqrt(a * a - b * b)), a); return B.numero('Un punto dell\'ellisse x²/' + a * a + ' + y²/' + b * b + ' = 1 dista ' + d + ' da un fuoco. Quanto dista dall\'altro?', 2 * a - d, 'La somma delle distanze è 2a = ' + 2 * a + '.', null, 0.001); } a = rnd(2, 4); b = rnd(2, 5); r = Math.ceil(Math.sqrt(a * a + b * b)) + a + rnd(0, 4); return B.numero('Un punto del ramo destro dell\'iperbole x²/' + a * a + ' − y²/' + b * b + ' = 1 dista ' + r + ' dal fuoco di sinistra. Quanto dista da quello di destra?', r - 2 * a, 'La differenza delle distanze è 2a = ' + 2 * a + ' e il ramo destro è più vicino al fuoco di destra.', null, 0.001); }]]
};

/* ---------- fasci e tangenti ---------- */
var FA = {
 r: { n: '(±2, ±1), un rettangolo', P: [[2, 1], [-2, 1], [-2, -1], [2, -1]], p: { a: 1, b: 0, c: 0, d: 0, e: 0, f: -4 }, q: { a: 0, b: 0, c: 1, d: 0, e: 0, f: -1 }, t: ['(x − 2)(x + 2)', '(y − 1)(y + 1)'] },
 q: { n: '(0, 0), (1, 0), (0, 1), (1, 1)', P: [[0, 0], [1, 0], [0, 1], [1, 1]], p: { a: 1, b: 0, c: 0, d: -1, e: 0, f: 0 }, q: { a: 0, b: 0, c: 1, d: 0, e: -1, f: 0 }, t: ['x(x − 1)', 'y(y − 1)'] },
 g: { n: '(0, 0), (4, 0), (0, 3), (3, 3)', P: [[0, 0], [4, 0], [0, 3], [3, 3]], p: { a: 3, b: 0.5, c: 0, d: -12, e: 0, f: 0 }, q: { a: 0, b: 0, c: 1, d: 0, e: -3, f: 0 }, t: ['x(3x + y − 12)', 'y(y − 3)'] },
 t: { n: 'tangente a y = 0 in (0, 0), per (2, 2) e (−2, 2)', P: [[0, 0], [2, 2], [-2, 2]], p: { a: -1, b: 0, c: 1, d: 0, e: 0, f: 0 }, q: { a: 0, b: 0, c: 1, d: 0, e: -2, f: 0 }, t: ['(y − x)(y + x)', 'y(y − 2)'] }
};
function mesc(p) { var F = FA[p.k], c = Math.cos(p.s * Math.PI / 180), s = Math.sin(p.s * Math.PI / 180), o = {}; Object.keys(F.p).forEach(function (k) { var v = c * F.p[k] + s * F.q[k]; o[k] = Math.abs(v) < 1e-12 ? 0 : v; }); return o; }
function prodRette(a, b) { return { a: a[0] * b[0], b: (a[0] * b[1] + a[1] * b[0]) / 2, c: a[1] * b[1], d: a[0] * b[2] + a[2] * b[0], e: a[1] * b[2] + a[2] * b[1], f: a[2] * b[2] }; }
var FAS = {
 id: 'fascio', title: 'Un fascio di coniche per quattro condizioni', units: ['d19-3'], dati: 'La conica scelta',
 desc: 'Quattro punti non bastano a fissare una conica: ce n\'è una famiglia intera, λ·C₁ + μ·C₂ = 0. Le due di partenza sono coppie di rette facili da scrivere. Scorri e guarda ellissi, iperboli e parabole passare tutte dagli stessi punti.',
 par: [{ id: 'k', nome: 'condizioni', opz: Object.keys(FA).map(function (k) { return [k, FA[k].n]; }) }, { id: 's', nome: 'mescolanza di C₁ e C₂, gradi', min: 0, max: 180, passo: 1, val: 60 }],
 scorri: 's', scorriTesto: 'Scorri il fascio', scorriSec: 12,
 figure: [{ titolo: 'le due coppie di rette e la conica', iso: 1, segue: 1, vista: function (p) { return p.k === 'q' ? [-3, 4, -2.2, 3] : p.k === 'g' ? [-3, 7, -2.5, 5] : [-6, 6, -4, 5]; }, disegna: function (G, p) { var F = FA[p.k]; A.curva(G, valC(F.p), { col: 'rgba(255,255,255,0.35)', larg: 1.2 }); A.curva(G, valC(F.q), { col: 'rgba(255,255,255,0.35)', larg: 1.2 }); A.curva(G, valC(mesc(p)), { col: COL.f }); F.P.forEach(function (z) { G.punto(z[0], z[1], { col: COL.no }); }); } }],
 legenda: 'Grigie: le due coppie di rette C₁ e C₂. Azzurra: λ·C₁ + μ·C₂ = 0. Arancioni: i punti comuni.',
 valori: function (p) { var m = mesc(p); return [['C₁', FA[p.k].t[0] + ' = 0'], ['C₂', FA[p.k].t[1] + ' = 0'], ['λ e μ', fmt(Math.cos(p.s * Math.PI / 180), 3) + ' e ' + fmt(Math.sin(p.s * Math.PI / 180), 3)], ['det della parte quadratica', fmt(m.a * m.c - m.b * m.b, 3)], ['classe', classe(m)]]; },
 nota: function (p) { return p.k === 't' ? 'La tangenza in un punto vale come due condizioni: C₂ contiene la retta tangente, C₁ passa due volte per il punto di contatto.' : 'Per fissare la conica serve una quinta condizione: si mettono le coordinate del quinto punto e si trova il rapporto fra λ e μ.'; },
 casi: { 'b14-Q10': { k: 'q', s: 162 }, 'b14-RA3': { k: 'r' } },
 domande: [
  ['quinto', 'Il quinto punto', 'd19-3', function () { var a = rnd(1, 3), b = rnd(1, 3), x, y; do { x = rnd(-4, 5); y = rnd(-4, 5); } while (!(x * (x - a)) || !(y * (y - b))); return B.numero('Le coniche per (0, 0), (' + a + ', 0), (0, ' + b + '), (' + a + ', ' + b + ') hanno equazione k·x(x − ' + a + ') + y(y − ' + b + ') = 0, a parte x(x − ' + a + ') = 0. Per quale k la conica passa anche per ' + vt([x, y]) + '?', -y * (y - b) / (x * (x - a)), 'Si sostituisce il punto: ' + nu(x * (x - a)) + 'k ' + (y * (y - b) < 0 ? '−' : '+') + ' ' + Math.abs(y * (y - b)) + ' = 0. Va bene scritto come frazione.', null, 0.003); }],
  ['tangente', 'La retta tangente', 'd19-3', function () { var t = pick([[1, 2], [1, 1], [2, 1], [1, 3], [3, 1], [2, 3]]), P = [nz(-3, 3), nz(-3, 3)], s = pick([1, 1, -1]), r, l, g; do { P = [nz(-3, 3), nz(-3, 3)]; r = t[0] * P[0] * P[0] + s * t[1] * P[1] * P[1]; } while (r <= 0 || Math.abs(t[0] * P[0]) === Math.abs(t[1] * P[1])); l = [t[0] * P[0], s * t[1] * P[1]]; g = function (a, b) { return A.som([a, b], ['x', 'y']) + ' = ' + nu(a * P[0] + b * P[1]); }; return B.scelta('Qual è la retta tangente a ' + A.som([t[0], s * t[1]], ['x²', 'y²']) + ' = ' + r + ' nel punto ' + vt(P) + '?', g(l[0], l[1]), [g(l[1], -l[0]), g(l[0], -l[1]), A.som(l, ['x', 'y']) + ' = ' + nu(2 * r)], 'Il gradiente nel punto è perpendicolare alla tangente: si sdoppiano i quadrati, x² → x₀x e y² → y₀y. Controllo: il punto la soddisfa.'); }],
  ['parafascio', 'Quando è una parabola?', 'd19-3', function () { var b = pick([2, 4, 6]) * pick([1, -1]), c = nz(-3, 3), k = rnd(1, 5), z = nz(-5, 5); return B.numero('Nel fascio x² ' + (b < 0 ? '−' : '+') + ' ' + Math.abs(b) + 'xy + ky² ' + (c < 0 ? '−' : '+') + ' ' + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'x ' + (z < 0 ? '−' : '+') + ' ' + Math.abs(z) + ' = 0 per quale k la conica è una parabola?', b * b / 4, 'Determinante della parte quadratica nullo: k − (' + nu(b) + '/2)² = 0. Il termine in x fa sì che non sia degenere.', null, 0.001); }]]
};

/* ---------- quadriche ---------- */
var QU = {
 e: ['ellissoide', [1 / 4, 1 / 2.25, 1], 0, -1, 'Tutti i segni uguali: superficie chiusa. Le sezioni sono ellissi finché il piano la tocca.'],
 u: ['iperboloide a una falda', [1, 1, -1], 0, -1, 'Un segno diverso e 1 dal lato giusto: è un pezzo solo. A ogni quota c\'è un\'ellisse.'],
 d: ['iperboloide a due falde', [1, 1, -1], 0, 1, 'Due pezzi separati: per |z| < 1 il piano orizzontale non la incontra.'],
 c: ['cono', [1, 1, -1], 0, 0, 'Il caso di confine fra una falda e due: il termine noto è zero.'],
 p: ['paraboloide ellittico', [1, 1, 0], -1, 0, 'Manca un quadrato e resta z di primo grado: niente centro.'],
 s: ['paraboloide iperbolico', [1, -1, 0], -1, 0, 'La sella: sezioni orizzontali iperboli, verticali parabole. A quota 0 due rette.'],
 k: ['cilindro ellittico', [1, 1, 0], 0, -1, 'In R³ z non compare: la stessa ellisse a ogni quota. I centri sono tutti i punti dell\'asse.']
};
var PERCHE = { e: 'Tre quadrati con lo stesso segno e termine noto dello stesso segno.', u: 'Con il termine noto positivo a destra c\'è un solo quadrato negativo: una falda.', d: 'Con il termine noto positivo a destra i quadrati negativi sono due: due falde.', c: 'Segni diversi e termine noto zero: cono.', p: 'Una variabile al primo grado e due quadrati con lo stesso segno.', s: 'Una variabile al primo grado e due quadrati di segno opposto: la sella.', k: 'Una variabile manca del tutto: la stessa ellisse si ripete lungo il suo asse.' };
function fq(k) { var z = QU[k]; return function (v) { return z[1][0] * v[0] * v[0] + z[1][1] * v[1] * v[1] + z[1][2] * v[2] * v[2] + z[2] * v[2] + z[3]; }; }
/* sezione con un piano coordinato: marcia sui quadretti e restituisce segmenti nello spazio */
function sezione(f, asse, h, R, n) {
 var o = [], i, j, V = [], s = 2 * R / n, a = (asse + 1) % 3, b = (asse + 2) % 3;
 function P(x, y) { var v = [0, 0, 0]; v[asse] = h; v[a] = x; v[b] = y; return v; }
 for (i = 0; i <= n; i++) { V.push([]); for (j = 0; j <= n; j++) V[i].push(f(P(-R + i * s, -R + j * s)) || 1e-12); }
 for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
  var C = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], T = [], k;
  for (k = 0; k < 4; k++) { var p = C[k], q = C[(k + 1) % 4], u = V[p[0]][p[1]], w = V[q[0]][q[1]]; if ((u > 0) !== (w > 0)) { var t = u / (u - w); T.push(P(-R + (p[0] + t * (q[0] - p[0])) * s, -R + (p[1] + t * (q[1] - p[1])) * s)); } }
  for (k = 0; k + 1 < T.length; k += 2) o.push([T[k], T[k + 1]]);
 }
 return o;
}
function tratti(G, S, col, larg) { var ctx = G.ctx; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = larg; ctx.beginPath(); S.forEach(function (s) { var p = A.p3(G, s[0]), q = A.p3(G, s[1]); ctx.moveTo(G.px(p[0]), G.py(p[1])); ctx.lineTo(G.px(q[0]), G.py(q[1])); }); ctx.stroke(); ctx.restore(); }
function sezNome(k, h) { var z = QU[k], a = z[1][0], b = z[1][1], n = z[1][2] * h * h + z[2] * h + z[3]; if (Math.abs(n) < 1e-9) return a * b > 0 ? 'un punto' : 'due rette incidenti'; return a * b < 0 ? 'iperbole' : n * a < 0 ? (Math.abs(a - b) < 1e-9 ? 'circonferenza di raggio ' + fmt(Math.sqrt(-n / a)) : 'ellisse') : 'niente'; }
var QUA = {
 id: 'quadriche', title: 'Le quadriche tagliate a fette', units: ['d20-1', 'd20-2'], dati: 'Il taglio',
 desc: 'Per riconoscere una quadrica basta guardarne le fette. Scegli la superficie, muovi la quota del piano orizzontale e guarda che curva resta. Gira la figura per convincerti di quanti pezzi è fatta.',
 par: [{ id: 'k', nome: 'superficie', opz: Object.keys(QU).map(function (k) { return [k, QU[k][0]]; }), val: 'u' }, { id: 'h', nome: 'quota h del taglio z = h', min: -2, max: 2, passo: 0.1, val: 0.5 }],
 scorri: 'h', scorriTesto: 'Fai salire il piano', scorriSec: 8,
 figure: [{ titolo: 'la superficie e il taglio', gira: [30, 20], vista: function () { return [-3.6, 3.6, -3, 3]; }, disegna: function (G, p) { var f = fq(p.k), i, R = 2.2; A.assi3(G, 2.8); for (i = -2; i <= 2; i += 0.5) tratti(G, sezione(f, 2, i || 0.001, R, 26), 'rgba(110,195,255,0.55)', 1.1); for (i = -2; i <= 2; i += 0.5) { tratti(G, sezione(f, 0, i || 0.001, R, 26), 'rgba(110,195,255,0.4)', 1); tratti(G, sezione(f, 1, i || 0.001, R, 26), 'rgba(110,195,255,0.4)', 1); } A.piano3(G, [0, 0, p.h], [1, 0, 0], [0, 1, 0], R, { col: COL.no, alfa: 0.12 }); tratti(G, sezione(f, 2, p.h, R, 60), COL.no, 3.4); } }],
 legenda: 'Azzurre: fette parallele ai piani coordinati. Arancione: il taglio alla quota scelta.',
 valori: function (p) { var z = QU[p.k]; return [['equazione', A.som(z[1].concat([z[2], z[3]]), ['x²', 'y²', 'z²', 'z', '']) + ' = 0'], ['segni dei quadrati', z[1].map(function (x) { return x > 0 ? '+' : x < 0 ? '−' : '0'; }).join(' ')], ['taglio a quota h', sezNome(p.k, p.h)], ['centro', /paraboloide/.test(z[0]) ? 'non c\'è' : p.k === 'k' ? 'tutti i punti dell\'asse z' : 'l\'origine']]; },
 nota: function (p) { return QU[p.k][4]; },
 casi: { 'b14-Q11': { k: 'u' }, 'b14-Q12': { k: 's' }, 'b14-Q13': { k: 'c' }, 'b14-Q14': { k: 'k' }, 'b14-Q16': { k: 'p' } },
 domande: [
  ['tipoquad', 'Che quadrica è?', 'd20-1', function () { var k = pick(Object.keys(QU)), c = [rnd(1, 5), rnd(1, 5), rnd(1, 5)], r = rnd(1, 9), o, s = pick([1, -1]), j = rnd(0, 2), N3 = ['x', 'y', 'z'], sg = { e: [1, 1, 1], u: [1, 1, -1], d: [1, 1, -1], c: [1, 1, -1], p: [1, 1], s: [1, -1], k: [1, 1] }[k], or = [0, 1, 2].map(function (i) { return N3[(i + j) % 3]; }), M = sg.map(function (x, i) { return x * c[i]; }), sx, dx; if (k === 'p' || k === 's') { sx = or[2]; dx = [s * M[0], s * M[1]]; o = sx + ' = ' + A.som(dx, [or[0] + '²', or[1] + '²']); } else { r = k === 'c' ? 0 : k === 'd' ? -r : r; var v = {}; M.forEach(function (x, i) { v[or[i]] = s * x; }); o = A.som(N3.map(function (n) { return v[n] || 0; }), ['x²', 'y²', 'z²']) + ' = ' + nu(s * r || 0); } return B.scelta('Che quadrica è ' + o + '?', QU[k][0], U.mescola(Object.keys(QU).filter(function (x) { return x !== k; })).slice(0, 3).map(function (x) { return QU[x][0]; }), PERCHE[k] + (s < 0 && !/[ps]/.test(k) ? ' Prima conviene cambiare tutti i segni.' : '')); }],
  ['taglio', 'Il raggio di una fetta', 'd20-1', function () { var t = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10]]), k = rnd(0, 2), h = t[1], E; if (k === 0) E = ['x² + y² + z² = ' + t[2] * t[2], t[0]]; if (k === 1) E = ['x² + y² − z² = ' + t[0] * t[0], t[2]]; if (k === 2) { h = t[2]; E = ['x² + y² − z² = −' + t[0] * t[0], t[1]]; } return B.numero('Il piano z = ' + h + ' taglia la superficie ' + E[0] + ' in una circonferenza. Quanto vale il raggio?', E[1], 'Si sostituisce z² = ' + h * h + ': resta x² + y² = ' + E[1] * E[1] + '.', null, 0.001); }],
  ['centroq', 'Il centro di una quadrica', 'd20-2', function () { var c = [nz(-3, 3), nz(-3, 3), nz(-3, 3)], u = [nz(-4, 4), nz(-4, 4), nz(-4, 4)], r = nz(-6, 6), j = rnd(0, 2), k; if (Math.abs(c[0] + c[1] + c[2]) === Math.abs(c[0]) + Math.abs(c[1]) + Math.abs(c[2])) r = -Math.abs(r) * (c[0] > 0 ? 1 : -1); k = c.reduce(function (s, x, i) { return s + x * u[i] * u[i]; }, r); return B.numero('Quanto vale la ' + ['prima', 'seconda', 'terza'][j] + ' coordinata del centro di ' + A.som(c.concat(c.map(function (x, i) { return -2 * x * u[i]; }), [k]), ['x²', 'y²', 'z²', 'x', 'y', 'z', '']) + ' = 0?', u[j], 'Non ci sono termini misti: ogni coordinata del centro è −(coefficiente lineare)/(2·coefficiente del quadrato). Il centro è ' + vt(u) + '.', null, 0.001); }],
  ['nocentro', 'Quale non ha centro?', 'd20-2', function () { var a = rnd(1, 5), b = rnd(1, 5), r = rnd(1, 9); return B.scelta('Quale quadrica non ha centri di simmetria?', pick(['z = ' + A.som([a, b], ['x²', 'y²']), 'y = ' + A.som([a, -b], ['x²', 'z²'])]), [A.som([a, b, -1], ['x²', 'y²', 'z²']) + ' = ' + r, A.som([a, -b, -1], ['x²', 'y²', 'z²']) + ' = 0', A.som([a, b], ['x²', 'y²']) + ' = ' + r], 'Il sistema del centro non ha soluzioni solo quando una variabile compare al primo grado e basta: i paraboloidi.'); }]]
};

var L = B.atlante(14, [CON, FUO, FAS, QUA], null, 'AtlasAlgB14');
if (nodo) module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
