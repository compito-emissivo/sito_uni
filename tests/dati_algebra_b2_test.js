/* Test dei dati del Blocco 2 di Algebra (materie/algebra/b2/dati.js).
 * Ogni risposta è ricontrollata qui in modo indipendente dal laboratorio (materie/algebra/b2/atlante.js non viene usato):
 * - polinomi a coefficienti razionali: divisione euclidea, algoritmo di Euclide e MCD monico scritti qui (frazioni esatte
 *   di AlgCore); le opzioni si rileggono con un lettore di polinomi scritto qui e si confrontano con il risultato: l'opzione
 *   giusta coincide, le altre no;
 * - interi: Euclide e Bézout scritti qui; ogni coppia y, z o ogni y proposto si verifica direttamente;
 * - radici ed equazioni in C: per ogni opzione si elencano qui i valori proposti; si controlla in virgola mobile che SOLO quelli
 *   dell'opzione giusta siano tutte (e tutte distinte) le soluzioni;
 * - fattorizzazioni: si moltiplicano i fattori e si confronta con il polinomio. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/algebra/materia.js');
require('../materie/algebra/b2/dati.js');
var C = require('../materie/algebra/core/esatto.js'), ok = 0, ko = 0, PI = Math.PI;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var m = SITO.byMateria.algebra, b = m.blocchi.filter(function (x) { return x.id === 'b2'; })[0], Qz = b.quesiti;
function A(id) { return Qz[id].a; }
function giusta(id) { var q = Qz[id]; return q.o[q.a].slice(3); }
function opz(id, k) { return Qz[id].o[k].slice(3); }

/* ---------- struttura ---------- */
var err = SITO.controlla();
t('controlli di coerenza del registro: nessun errore', err.length === 0, err.join(' | '));
t('opzioni con prefisso "a) ", "b) " …', Object.keys(Qz).every(function (id) { return Qz[id].o.every(function (o, i) { return o.indexOf('abcd'[i] + ') ') === 0; }); }));
t('voci ra/d con testo, q/p/ex con quesito', b.voci.every(function (v) { return (v.typ === 'ra' || v.typ === 'd') ? !!b.testi[v.id] && !Qz[v.id] : !!Qz[v.id]; }));
t('nessun quesito o testo senza voce', Object.keys(Qz).concat(Object.keys(b.testi)).every(function (id) { return b.voci.some(function (v) { return v.id === id; }); }));
t('id nel formato del blocco', b.voci.every(function (v) { return /^(b2-(RA\d+|Q\d+|S2\.[CE]\d[a-g]?|C\d|M3\.\d+|D\d+)|ex-P1-20260218v[123]-1)$/.test(v.id); }));
t('nessuna risposta incerta', Object.keys(Qz).every(function (id) { return Qz[id].a !== null && Qz[id].a < Qz[id].o.length; }));
t('ogni unità ha almeno una voce e un recupero attivo', b.dispense[0].unita.every(function (u) { return b.voci.some(function (v) { return v.u === u.id && v.typ === 'ra'; }); }));
t('id delle unità d2-1 … d2-7', b.dispense.length === 1 && b.dispense[0].id === 'd2' && b.dispense[0].unita.map(function (u) { return u.id; }).join() === 'd2-1,d2-2,d2-3,d2-4,d2-5,d2-6,d2-7');
var idAltri = {};
['b1', 'b3', 'b4', 'b5', 'b6', 'b7'].forEach(function (k) { try { require('../materie/algebra/' + k + '/dati.js'); } catch (e) { } });
m.blocchi.filter(function (x) { return x.id !== 'b2'; }).forEach(function (bb) { bb.voci.forEach(function (v) { idAltri[v.id] = 1; }); bb.dispense.forEach(function (d) { idAltri[d.id] = 1; d.unita.forEach(function (u) { idAltri[u.id] = 1; }); }); });
t('caricati anche gli altri blocchi di algebra per il confronto degli id', m.blocchi.length >= 7, m.blocchi.length);
t('nessun id ripetuto rispetto agli altri blocchi di algebra', b.voci.every(function (v) { return !idAltri[v.id]; }) && !idAltri.d2 && b.dispense[0].unita.every(function (u) { return !idAltri[u.id]; }));
t('risposte giuste distribuite su tutte le lettere', [0, 1, 2, 3].every(function (k) { return Object.keys(Qz).filter(function (id) { return Qz[id].a === k; }).length >= 10; }), [0, 1, 2, 3].map(function (k) { return Object.keys(Qz).filter(function (id) { return Qz[id].a === k; }).length; }).join('/'));
t('il blocco 2 è nel piano della materia', m.piano.some(function (p) { return p[0] === 2; }));
t('scheda: complessi es. 1 (a)–(e) + disegno, es. 2 (a)–(g); Euclide es. 1 (a)–(f), es. 2–6', 'abcdef'.split('').every(function (l) { return !!Qz['b2-S2.C1' + l] && !!Qz['b2-S2.E1' + l]; }) && 'abcdefg'.split('').every(function (l) { return !!Qz['b2-S2.C2' + l]; }) && [2, 3, 4, 5, 6].every(function (k) { return !!Qz['b2-S2.E' + k]; }));
t('compitino 18/02: domanda 1 nelle tre versioni', [1, 2, 3].every(function (v) { return !!Qz['ex-P1-20260218v' + v + '-1']; }));

/* ---------- polinomi a coefficienti razionali (scritti qui): array dal grado 0 ---------- */
function P(arr) { return norm(arr.map(C.Q)); } // dal grado 0
function norm(p) { p = p.slice(); while (p.length && C.isZ(p[p.length - 1])) p.pop(); return p; }
function add(a, b) { var o = []; for (var i = 0; i < Math.max(a.length, b.length); i++) o.push(C.add(a[i] || C.ZERO, b[i] || C.ZERO)); return norm(o); }
function scal(c, a) { return norm(a.map(function (x) { return C.mul(c, x); })); }
function sub(a, b) { return add(a, scal(C.q(-1), b)); }
function mul(a, b) { if (!a.length || !b.length) return []; var o = []; for (var i = 0; i < a.length + b.length - 1; i++) o.push(C.ZERO); a.forEach(function (x, i) { b.forEach(function (y, j) { o[i + j] = C.add(o[i + j], C.mul(x, y)); }); }); return norm(o); }
function divmod(f, g) { var q = [], r = norm(f); while (r.length >= g.length) { var k = r.length - g.length, c = C.div(r[r.length - 1], g[g.length - 1]), mon = []; for (var i = 0; i < k; i++) mon.push(C.ZERO); mon.push(c); q = add(q, mon); r = sub(r, mul(mon, g)); } return { q: q, r: r }; }
function monico(p) { return scal(C.div(C.ONE, p[p.length - 1]), p); }
function mcd(f, g) { var a = norm(f), bb = norm(g); while (bb.length) { var r = divmod(a, bb).r; a = bb; bb = r; } return monico(a); }
function eq(a, b) { a = norm(a); b = norm(b); return a.length === b.length && a.every(function (x, i) { return C.eq(x, b[i]); }); }
function pw(a, n) { var r = P([1]); for (var i = 0; i < n; i++) r = mul(r, a); return r; }
/* lettore di polinomi scritto qui: "x³ − 16x", "5x + 20", "(1/2)x + 1", "−(2x + 1)/18", "x/2 + 1", "1" */
var SUPS = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
function leggi(s0) {
 var s = String(s0).replace(/−/g, '-').replace(/\s+/g, '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, function (x) { return '^' + x.split('').map(function (c) { return SUPS[c]; }).join(''); }), p = 0;
 function E() { var v = T(); while (s[p] === '+' || s[p] === '-') { var o = s[p++], w = T(); v = o === '+' ? add(v, w) : sub(v, w); } return v; }
 function T() { var v = U(); for (;;) { if (s[p] === '/') { p++; var d = F(); v = scal(C.div(C.ONE, d[0]), v); } else if (p < s.length && /[0-9x(]/.test(s[p])) v = mul(v, F()); else break; } return v; }
 function U() { if (s[p] === '-') { p++; return scal(C.q(-1), U()); } return F(); }
 function F() { var v = Pr(); if (s[p] === '^') { p++; var mm = /^\d+/.exec(s.slice(p)); p += mm[0].length; v = pw(v, +mm[0]); } return v; }
 function Pr() { if (s[p] === '(') { p++; var v = E(); if (s[p] !== ')') throw new Error('paren ' + s0); p++; return v; } if (s[p] === 'x') { p++; return P([0, 1]); } var mm = /^\d+/.exec(s.slice(p)); if (!mm) throw new Error('lettura ' + s0 + ' @' + p); p += mm[0].length; return P([mm[0]]); }
 var v = E(); if (p !== s.length) throw new Error('resto ' + s0 + ': ' + s.slice(p)); return v;
}
function primoPoly(txt) { return leggi(txt.split(/[:;]/)[0].replace(/^GCD = /, '').trim()); }

/* MCD: domande brevi, compitino ed esempi */
[['b2-Q7', 'x² − 1', 'x² + 2x + 1'], ['b2-Q8', '2x + 2', '4x² − 4'], ['b2-Q9', 'x² + 1', 'x − 1'], ['b2-Q10', 'x³ − 8', 'x² − 4'], ['b2-Q11', 'x³ − 4x', 'x² + x − 2'],
 ['ex-P1-20260218v1-1', 'x³ − 16x', 'x² + 5x + 4'], ['ex-P1-20260218v2-1', 'x³ − 16x', 'x² − 5x + 4'], ['ex-P1-20260218v3-1', 'x³ + 16x', 'x² − 5x + 4']].forEach(function (c) {
 var d = mcd(leggi(c[1]), leggi(c[2])), altri = Qz[c[0]].o.map(function (o, k) { return k === A(c[0]) ? true : !eq(primoPoly(opz(c[0], k)), d); });
 t(c[0] + ': GCD(' + c[1] + ', ' + c[2] + ') calcolato qui = opzione giusta, le altre diverse', eq(primoPoly(giusta(c[0])), d) && altri.every(Boolean), giusta(c[0]));
});
t('compitino: le risposte coincidono con le soluzioni del prof (x + 4, x − 4, 1)', /^x \+ 4/.test(giusta('ex-P1-20260218v1-1')) && /^x − 4/.test(giusta('ex-P1-20260218v2-1')) && /^1$/.test(giusta('ex-P1-20260218v3-1')));

/* resti */
function resto(f, g) { return divmod(leggi(f), leggi(g)).r; }
t('Q3: resto di x³ + 2x + 1 per x − 1 = 4 (e = f(1)), le altre opzioni no', eq(resto('x³ + 2x + 1', 'x − 1'), P([4])) && [1, 2, 3].every(function (k) { return !eq(primoPoly(opz('b2-Q3', k)), P([4])); }) && A('b2-Q3') === 0);
t('Q4: resto di x¹⁰⁰ per x + 1 = 1', eq(resto('x^100', 'x + 1'), P([1])) && primoPoly(giusta('b2-Q4')).length === 1 && C.eq(primoPoly(giusta('b2-Q4'))[0], 1) && [0, 1, 3].every(function (k) { return !eq(primoPoly(opz('b2-Q4', k)), P([1])); }));
t('Q5: resto di x⁵ per x² + 1 = x, con quoziente x³ − x', eq(resto('x⁵', 'x² + 1'), P([0, 1])) && eq(divmod(leggi('x⁵'), leggi('x² + 1')).q, leggi('x³ − x')) && eq(primoPoly(giusta('b2-Q5')), P([0, 1])) && [0, 1, 3].every(function (k) { return !eq(primoPoly(opz('b2-Q5', k)), P([0, 1])); }));
t('Q6: x³ − 1 = (x − 1)(x² + x + 1), resto 0', eq(resto('x³ − 1', 'x² + x + 1'), []) && eq(divmod(leggi('x³ − 1'), leggi('x² + x + 1')).q, leggi('x − 1')) && A('b2-Q6') === 0);
t('Q1: deg(f + g) = 1 e deg(fg) = 4', sub(leggi('x² + 3x'), leggi('x² − 1')).length - 1 === 1 && mul(leggi('x² + 3x'), leggi('−x² + 1')).length - 1 === 4 && A('b2-Q1') === 1);
t('Q2: solo x³ − 7x + 2 è monico', A('b2-Q2') === 3 && [opz('b2-Q2', 0), opz('b2-Q2', 1)].every(function (s) { var p = leggi(s); return !C.eq(p[p.length - 1], 1); }) && (function () { var p = primoPoly(giusta('b2-Q2')); return C.eq(p[p.length - 1], 1); })());
t('C1 (esempio 2.1): quoziente x + 2, resto 4x² − 1', (function () { var d = divmod(leggi('2x⁴ + 5x³ + 10x² + 10x + 3'), leggi('2x³ + x² + 4x + 2')); return eq(d.q, leggi('x + 2')) && eq(d.r, leggi('4x² − 1')); })() && A('b2-C1') === 0);
t('C1: le altre coppie non sono quoziente e resto', (function () { var f = leggi('2x⁴ + 5x³ + 10x² + 10x + 3'), g = leggi('2x³ + x² + 4x + 2'); return [['x', '4x³ + 6x² + 8x + 3'], ['x + 2', '4x² + 1'], ['2x + 1', '0']].every(function (c) { var q = leggi(c[0]), r = leggi(c[1]); return !(eq(add(mul(q, g), r), f) && r.length < g.length); }); })());
t('C4: 5x² + 5 = (5/3)(3x² + 3) = (5/2)(2x² + 2)', eq(resto('5x² + 5', '3x² + 3'), []) && eq(resto('5x² + 5', '2x² + 2'), []) && A('b2-C4') === 3);

/* Bézout tra polinomi (scheda Euclide es. 1 (d)–(f), esempio 2.2) */
function bez(id, a, bb, dS, yS, zS) {
 var fa = leggi(a), fb = leggi(bb), d = mcd(fa, fb), y = leggi(yS), z = leggi(zS);
 t(id + ': GCD = ' + dS + ' e ' + yS + '·a + ' + zS + '·b = GCD', eq(d, leggi(dS)) && eq(add(mul(y, fa), mul(z, fb)), d) && giusta(id).indexOf('GCD = ' + dS) >= 0 || (id === 'b2-C2' && eq(d, leggi(dS)) && eq(add(mul(y, fa), mul(z, fb)), d)));
}
bez('b2-S2.E1d', 'x³ + x² + x + 1', 'x² − 2x − 3', 'x + 1', '1/10', '−(x + 3)/10');
bez('b2-S2.E1e', 'x³ + 1', 'x² − 1', 'x + 1', '1', '−x');
bez('b2-S2.E1f', 'x⁵ + 2x³', 'x⁴', 'x³', '1/2', '−x/2');
bez('b2-C2', '2x⁴ + 5x³ + 10x² + 10x + 3', '2x³ + x² + 4x + 2', 'x + 1/2', '−(2x + 1)/18', '(2x² + 5x + 6)/18');
t('C2: l\'opzione giusta è "MCD = x + 1/2" con quegli y, z', /^MCD = x \+ 1\/2; y = −\(2x \+ 1\)\/18, z = \(2x² \+ 5x \+ 6\)\/18/.test(giusta('b2-C2')));
t('scheda Euclide es. 1 (d)–(f): le altre opzioni hanno GCD o y, z sbagliati', [['b2-S2.E1d', 'x³ + x² + x + 1', 'x² − 2x − 3'], ['b2-S2.E1e', 'x³ + 1', 'x² − 1'], ['b2-S2.E1f', 'x⁵ + 2x³', 'x⁴']].every(function (c) {
 var fa = leggi(c[1]), fb = leggi(c[2]), d = mcd(fa, fb);
 return Qz[c[0]].o.every(function (o, k) {
  var mm = /GCD = ([^;]+); y = ([^,]+), z = ([^:]+?)(:|$)/.exec(o.slice(3)); if (!mm) return false;
  var giu = eq(leggi(mm[1]), d) && eq(add(mul(leggi(mm[2]), fa), mul(leggi(mm[3]), fb)), d);
  return k === A(c[0]) ? giu : !giu;
 });
}));

/* scheda Euclide es. 5–6: resto di a·y per n */
function restoProd(a, y, n) { return divmod(mul(leggi(a), leggi(y)), leggi(n)).r; }
t('scheda es. 5: (x² − 5x + 6)·(−(3/10)x − 3/2) ha resto 3x − 9 nella divisione per x³ − 9x; le altre opzioni no', eq(restoProd('x² − 5x + 6', '−(3/10)x − 3/2', 'x³ − 9x'), leggi('3x − 9')) && A('b2-S2.E5') === 2 &&
 ['3', 'x − 3', '(3/10)x + 3/2'].every(function (y) { return !eq(restoProd('x² − 5x + 6', y, 'x³ − 9x'), leggi('3x − 9')); }) && giusta('b2-S2.E5').indexOf('y(x) = −(3/10)x − 3/2') === 0);
t('scheda es. 6: (x² + 2x + 1)·((1/2)x + 1) ha resto x + 1 nella divisione per x³ + 4x² + 3x; le altre opzioni no', eq(restoProd('x² + 2x + 1', '(1/2)x + 1', 'x³ + 4x² + 3x'), leggi('x + 1')) && A('b2-S2.E6') === 1 &&
 ['1', 'x + 1', '−(1/2)x + 1'].every(function (y) { return !eq(restoProd('x² + 2x + 1', y, 'x³ + 4x² + 3x'), leggi('x + 1')); }));

/* ---------- interi (scritti qui) ---------- */
function rmod(a, n) { var r = a % n; return r < 0 ? r + Math.abs(n) : r; }
function gcdI(a, bb) { a = Math.abs(a); bb = Math.abs(bb); while (bb) { var r = a % bb; a = bb; bb = r; } return a; }
[['b2-S2.E1a', 12, 34], ['b2-S2.E1b', 13, 34], ['b2-S2.E1c', 13, 31]].forEach(function (c) {
 var g = gcdI(c[1], c[2]);
 var buone = Qz[c[0]].o.map(function (o) { var mm = /GCD = (−?\d+); y = (−?\d+), z = (−?\d+)/.exec(o.replace(/−/g, '−')); var n = function (s) { return +s.replace('−', '-'); }; return mm && n(mm[1]) === g && c[1] * n(mm[2]) + c[2] * n(mm[3]) === g; });
 t(c[0] + ': GCD(' + c[1] + ', ' + c[2] + ') = ' + g + ' e solo la coppia giusta soddisfa ay + bz = GCD', buone.every(function (x, k) { return x === (k === A(c[0])); }), buone.join());
});
t('Q12: GCD(84, 36) = 12', gcdI(84, 36) === 12 && A('b2-Q12') === 1);
t('Q13: −17 = (−4)·5 + 3 con 0 ≤ 3 < 5; le altre coppie violano la condizione o l\'uguaglianza', -4 * 5 + 3 === -17 && A('b2-Q13') === 1 && [[-3, -2], [-3, 2], [4, 3]].every(function (c) { return !(c[0] * 5 + c[1] === -17 && c[1] >= 0 && c[1] < 5); }));
t('Q14: solo y = 15 dà resto 1 per 7y diviso 26', [4, 11, 15, 19].map(function (y) { return rmod(7 * y, 26) === 1; }).join() === 'false,false,true,false' && A('b2-Q14') === 2);
t('scheda es. 2: solo y = 27 dà resto 1 per 50y diviso 71', [19, 27, 44, 21].map(function (y) { return rmod(50 * y, 71) === 1; }).join() === 'false,true,false,false' && A('b2-S2.E2') === 1);
t('scheda es. 3: solo y = 68 dà resto 63 per 50y diviso 71', [63, 27, 50, 68].map(function (y) { return rmod(50 * y, 71) === 63; }).join() === 'false,false,false,true' && A('b2-S2.E3') === 3);
t('scheda es. 4: solo y = 3 dà resto 1 per 43y diviso 64', [3, 2, -3, 21].map(function (y) { return rmod(43 * y, 64) === 1; }).join() === 'true,false,false,false' && A('b2-S2.E4') === 0);
t('C3 (esempio 1.1 delle note): 124·7 + (−17)·51 = 1 = GCD(124, −17); le altre opzioni no', gcdI(124, -17) === 1 && 124 * 7 + -17 * 51 === 1 && 124 * -7 + -17 * 51 !== 1 && A('b2-C3') === 1);
t('Q15: x − 2 divide x³ − kx + 2 solo per k = 5', [3, 4, -5, 5].map(function (k) { return 8 - 2 * k + 2 === 0; }).join() === 'false,false,false,true' && A('b2-Q15') === 3);

/* ---------- complessi in virgola mobile (scritti qui) ---------- */
function cm(a, b2) { return [a[0] * b2[0] - a[1] * b2[1], a[0] * b2[1] + a[1] * b2[0]]; }
function cd(a, b2) { var d = b2[0] * b2[0] + b2[1] * b2[1]; return [(a[0] * b2[0] + a[1] * b2[1]) / d, (a[1] * b2[0] - a[0] * b2[1]) / d]; }
function cpw(a, n) { var r = [1, 0]; for (var i = 0; i < n; i++) r = cm(r, a); return r; }
function vic(a, b2) { return Math.hypot(a[0] - b2[0], a[1] - b2[1]) < 1e-9 * (1 + Math.hypot(b2[0], b2[1])); }
function ev(coef, z) { var r = [0, 0]; for (var i = coef.length - 1; i >= 0; i--) { r = cm(r, z); r = [r[0] + coef[i][0], r[1] + coef[i][1]]; } return r; } // coef dal grado 0, complessi
var S3 = Math.sqrt(3), S2 = Math.sqrt(2), S5 = Math.sqrt(5);
function E(a) { return [Math.cos(a), Math.sin(a)]; }
function sc(k, z) { return [k * z[0], k * z[1]]; }
/* "sono esattamente le soluzioni": ogni valore annulla il polinomio, sono distinti, e sono tanti quanto il grado */
function soluzioni(coef, vals) { var dist = vals.every(function (v, i) { return vals.every(function (w, j) { return i === j || !vic(v, w); }); }); return dist && vals.length === coef.length - 1 && vals.every(function (v) { return vic(ev(coef, v), [0, 0]); }); }
function soloGiusta(id, coef, liste) { var r = liste.map(function (L) { return soluzioni(coef, L); }); return r.every(function (x, k) { return x === (k === A(id)); }); }
function radN(w, n) { var c = [[-w[0], -w[1]]]; for (var i = 1; i < n; i++) c.push([0, 0]); c.push([1, 0]); return c; } // xⁿ − w
var I = [0, 1];
t('S2.C1a: radici quadrate di i', soloGiusta('b2-S2.C1a', radN(I, 2), [[[S2 / 2, S2 / 2], [-S2 / 2, -S2 / 2]], [[0.5, 0.5], [-0.5, -0.5]], [[0, 1], [0, -1]], [E(PI / 4), E(3 * PI / 4)]]));
t('S2.C1b: radici cubiche di 27i', soloGiusta('b2-S2.C1b', radN([0, 27], 3), [[[0, 3], [-3 * S3 / 2, -1.5], [3 * S3 / 2, -1.5]], [sc(9, E(PI / 6)), sc(9, E(5 * PI / 6)), sc(9, E(3 * PI / 2))], [[3 * S3 / 2, 1.5], [-3 * S3 / 2, 1.5], [0, -3]], [sc(3, E(PI / 2)), sc(3, E(7 * PI / 6)), sc(3, E(11 * PI / 6))]]));
t('S2.C1b: forme polari e cartesiane dell\'opzione giusta coincidono', vic(sc(3, E(PI / 6)), [3 * S3 / 2, 1.5]) && vic(sc(3, E(5 * PI / 6)), [-3 * S3 / 2, 1.5]) && vic(sc(3, E(3 * PI / 2)), [0, -3]));
t('S2.C1c: radici seste di −1', soloGiusta('b2-S2.C1c', radN([-1, 0], 6), [[[1, 0], [-1, 0], [0.5, S3 / 2], [0.5, -S3 / 2], [-0.5, S3 / 2], [-0.5, -S3 / 2]], [[S3 / 2, 0.5], [S3 / 2, -0.5], [-S3 / 2, 0.5], [-S3 / 2, -0.5], [0, 1], [0, -1]], [[0, 1], [0, -1]], [[S3 / 2, 0.5], [S3 / 2, -0.5], [-S3 / 2, 0.5], [-S3 / 2, -0.5]]]));
var W4 = [-8, -8 * S3];
t('S2.C1d: radici quarte di −8 − 8i√3', soloGiusta('b2-S2.C1d', radN(W4, 4), [[sc(4, E(PI / 3)), sc(4, E(5 * PI / 6)), sc(4, E(4 * PI / 3)), sc(4, E(11 * PI / 6))], [sc(2, E(PI / 6)), sc(2, E(2 * PI / 3)), sc(2, E(7 * PI / 6)), sc(2, E(5 * PI / 3))], [[1, S3], [-1, -S3], [1, -S3], [-1, S3]], [[1, S3], [-S3, 1], [-1, -S3], [S3, -1]]]));
t('S2.C1d: |w| = 16, arg w = 4π/3 e forme polari = cartesiane', vic(sc(16, E(4 * PI / 3)), W4) && vic(sc(2, E(5 * PI / 6)), [-S3, 1]) && vic(sc(2, E(11 * PI / 6)), [S3, -1]));
t('S2.C1e: radici quinte di 1 (con cos(2π/5) = (√5 − 1)/4)', soloGiusta('b2-S2.C1e', radN([1, 0], 5), [[[1, 0], [(S5 - 1) / 4, Math.sqrt(10 + 2 * S5) / 4], [(S5 - 1) / 4, -Math.sqrt(10 + 2 * S5) / 4], [-(S5 + 1) / 4, Math.sqrt(10 - 2 * S5) / 4], [-(S5 + 1) / 4, -Math.sqrt(10 - 2 * S5) / 4]], [[1, 0]], [0, 1, 2, 3, 4].map(function (k) { return E(k * PI / 5); }), [[1, 0], [0, 1], [0, -1], [-1, 0], [-0.5, 0]]]));
t('S2.C1f: le radici quarte di 1 sono 1, i, −1, −i', soluzioni(radN([1, 0], 4), [[1, 0], [0, 1], [-1, 0], [0, -1]]) && A('b2-S2.C1f') === 2);
function quad(a, bb, c) { return [c, bb, a]; }
t('S2.C2a: 2z² − 2z + 1 = 0', soloGiusta('b2-S2.C2a', quad([2, 0], [-2, 0], [1, 0]), [[[1, 1], [1, -1]], [[0.5, 0.5], [0.5, -0.5]], [[-0.5, 0.5], [-0.5, -0.5]], [[0.5, 1], [0.5, -1]]]));
var R23 = Math.sqrt(23);
t('S2.C2b: 2z² − 3iz − 4 = 0', soloGiusta('b2-S2.C2b', quad([2, 0], [0, -3], [-4, 0]), [[[R23 / 4, 0.75], [-R23 / 4, 0.75]], [[R23 / 4, -0.75], [-R23 / 4, -0.75]], [[Math.sqrt(41) / 4, 0.75], [-Math.sqrt(41) / 4, 0.75]], [[0, (3 + R23) / 4], [0, (3 - R23) / 4]]]));
t('S2.C2c: (i − 1)z² + z − 1 = 0', soloGiusta('b2-S2.C2c', quad([-1, 1], [1, 0], [-1, 0]), [[[0, -1], [-0.5, 0.5]], [[1, 1], [1, -1]], [[1, 0], [0, 1]], [[0, 1], [0.5, -0.5]]]));
t('S2.C2c: Δ = −3 + 4i = (1 + 2i)²', vic(cm([1, 2], [1, 2]), [-3, 4]));
t('S2.C2d: z² − (3 + 2i)z + 5 + i = 0', soloGiusta('b2-S2.C2d', quad([1, 0], [-3, -2], [5, 1]), [[[2, -3], [1, 1]], [[-2, -3], [-1, 1]], [[2, 3], [1, -1]], [[3, 0], [0, 2]]]));
var ra = Math.sqrt(2 + 2 * S2) / 2, rb = Math.sqrt(2 * S2 - 2) / 2;
t('S2.C2e: z⁴ − 2iz² + 1 = 0 (quattro soluzioni)', soloGiusta('b2-S2.C2e', [[1, 0], [0, 0], [0, -2], [0, 0], [1, 0]], [[[0, 1], [0, -1], [1, 0], [-1, 0]], [[ra, ra], [-ra, -ra], [rb, -rb], [-rb, rb]], [[1 / S2, 1 / S2], [-1 / S2, -1 / S2]], [[ra, -ra], [-ra, ra], [rb, rb], [-rb, -rb]]]));
t('S2.C2f: iz² − (2 + 2i)z + 6 − 3i = 0', soloGiusta('b2-S2.C2f', quad([0, 1], [-2, -2], [6, -3]), [[[3, 0], [-1, -2]], [[-3, 0], [1, 2]], [[0, 3], [2, -1]], [[3, 0], [1, -2]]]));
t('S2.C2g: z⁴ + (1 − 2i)z² − 2i = 0', soloGiusta('b2-S2.C2g', [[0, -2], [0, 0], [1, -2], [0, 0], [1, 0]], [[[1, 0], [-1, 0], [1, -1], [-1, 1]], [[0, 1], [0, -1], [S2, 0], [-S2, 0]], [[0, 1], [0, -1], [1, -1], [-1, 1]], [[0, 1], [0, -1], [1, 1], [-1, -1]]]));
t('Q21: z² + 2z + 5 = 0', soloGiusta('b2-Q21', quad([1, 0], [2, 0], [5, 0]), [[[-1, 2], [-1, -2]], [[1, 2], [1, -2]], [[-1, 4], [-1, -4]], []]));

/* fattorizzazioni e radici di polinomi reali */
function prodotto(fatt) { return fatt.reduce(function (p, s) { return mul(p, leggi(s)); }, P([1])); }
t('Q16: (x − 1)²(x + 2) = x³ − 3x + 2', eq(prodotto(['(x − 1)^2', 'x + 2']), leggi('x³ − 3x + 2')) && A('b2-Q16') === 0);
t('Q17: (x − (2 − i))(x − (2 + i)) = x² − 4x + 5 e solo quello si annulla in 2 − i', [['x² + 4x + 5'], ['x² − 4x + 3'], ['x² − 4x + 5'], ['x² + 1']].map(function (s, k) { var p = leggi(s[0]); return vic(ev(p.map(function (q) { return [C.toNum(q), 0]; }), [2, -1]), [0, 0]); }).join() === 'false,false,true,false' && A('b2-Q17') === 2);
t('Q18: grado 5 ⇒ 1, 3 o 5 radici reali (coppie coniugate)', A('b2-Q18') === 1 && /1, 3 o 5/.test(giusta('b2-Q18')));
t('Q19: (x² + 2x + 2)(x² − 2x + 2) = x⁴ + 4, (x² + 2)² no', eq(prodotto(['x² + 2x + 2', 'x² − 2x + 2']), leggi('x⁴ + 4')) && !eq(prodotto(['(x² + 2)^2']), leggi('x⁴ + 4')) && [[1, 1], [1, -1], [-1, 1], [-1, -1]].every(function (z) { return vic(ev([[4, 0], [0, 0], [0, 0], [0, 0], [1, 0]], z), [0, 0]); }) && A('b2-Q19') === 3);
t('Q20: x − i si annulla solo in i (non in −i)', vic(ev([[0, -1], [1, 0]], [0, 1]), [0, 0]) && !vic(ev([[0, -1], [1, 0]], [0, -1]), [0, 0]) && A('b2-Q20') === 1);
t('Q22: (x − 1)(x² + x + 1) = x³ − 1; (x − 1)³, (x − 1)(x + 1)², (x − 1)(x² − x + 1) no', eq(prodotto(['x − 1', 'x² + x + 1']), leggi('x³ − 1')) && ['(x − 1)^3', '(x − 1)(x + 1)^2', '(x − 1)(x² − x + 1)'].every(function (s) { return !eq(leggi(s), leggi('x³ − 1')); }) && A('b2-Q22') === 2);
t('C5: (x − (2 + 3i))(x − (2 − 3i)) = x² − 4x + 13', vic(ev([[13, 0], [-4, 0], [1, 0]], [2, 3]), [0, 0]) && vic(ev([[13, 0], [-4, 0], [1, 0]], [2, -3]), [0, 0]) && !vic(ev([[-5, 0], [-4, 0], [1, 0]], [2, 3]), [0, 0]) && !vic(ev([[13, 0], [4, 0], [1, 0]], [2, 3]), [0, 0]) && A('b2-C5') === 0);
t('C6: x⁴ − 1 = (x − 1)(x + 1)(x² + 1), e x² + 1 = (x − i)(x + i)', eq(prodotto(['x − 1', 'x + 1', 'x² + 1']), leggi('x⁴ − 1')) && !eq(prodotto(['(x − 1)^2', '(x + 1)^2']), leggi('x⁴ − 1')) && vic(ev([[1, 0], [0, 0], [1, 0]], [0, 1]), [0, 0]) && A('b2-C6') === 1);

/* Maffei */
(function () {
 var x = [0, 1]; for (var n = 1; n < 15; n++) x.push(2 * x[n] - 2 * x[n - 1]);
 var f = function (n) { return cd([cpw([1, 1], n)[0] - cpw([1, -1], n)[0], cpw([1, 1], n)[1] - cpw([1, -1], n)[1]], [0, 2]); };
 var okF = x.every(function (v, n) { var z = f(n); return Math.abs(z[0] - v) < 1e-9 && Math.abs(z[1]) < 1e-9 && Math.abs(Math.pow(2, n / 2) * Math.sin(n * PI / 4) - v) < 1e-9; });
 var noA = x.some(function (v, n) { return Math.abs(Math.pow(2, n - 1) - v) > 1e-9; }), noB = x.some(function (v, n) { return Math.abs((cpw([1, 1], n)[0] + cpw([1, -1], n)[0]) / 2 - v) > 1e-9; }), noC = x.some(function (v, n) { return Math.abs(n * Math.pow(2, n / 2) - v) > 1e-9; });
 t('Maffei 3.21: xₙ = ((1 + i)ⁿ − (1 − i)ⁿ)/(2i) = 2^{n/2}sin(nπ/4) per n = 0…15; le altre formule sbagliano', okF && noA && noB && noC && A('b2-M3.21') === 3);
})();
(function () {
 var dentro = 0, giu = 0, tot = 0;
 for (var i = 0; i < 20000; i++) {
  var x = -6 + 14 * Math.random(), y = -9 + 12 * Math.random(), def = Math.abs(y + 4) <= 1 && Math.hypot(x - 1, y + 3) > 3, desc = y >= -5 && y <= -3 && Math.hypot(x - 1, y + 3) > 3;
  tot++; if (def === desc) giu++; if (def) dentro++;
 }
 t('Maffei 3.19: la descrizione giusta coincide con la definizione su 20000 punti (e l\'insieme non è vuoto)', giu === tot && dentro > 0 && A('b2-M3.19') === 2);
})();

console.log('\n' + ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
