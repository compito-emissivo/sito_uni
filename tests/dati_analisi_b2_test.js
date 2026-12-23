/* Test dei dati del Blocco 2 di Analisi (materie/analisi/b2/dati.js, risposte.js, formule.js), senza AnCalc.
 * Le funzioni sono valutate su molti punti: iniettive e surgettive per elenco, soluzioni contate dai cambi di segno, immagini e controimmagini per campioni.
 * Solo l'opzione giusta deve coincidere. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/analisi/materia.js');
require('../materie/analisi/b2/dati.js');
require('../materie/analisi/b2/risposte.js');
var ok = 0, ko = 0, M = Math, PI = M.PI, E = M.E, sin = M.sin, cos = M.cos, tg = M.tan, at = M.atan, ln = M.log, l1 = M.log1p, e1 = M.expm1, sq = M.sqrt, abs = M.abs, exp = M.exp, pow = M.pow;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined && info !== '' ? '  [' + info + ']' : '')); }
var b = SITO.byMateria.analisi.blocchi.filter(function (x) { return x.id === 'b2'; })[0], Q = b.quesiti, ID = Object.keys(Q);
function opz(id) { return Q[id].o.map(function (o) { return o.slice(3); }); }
function giusta(id) { return opz(id)[Q[id].a]; }
function una(id, F, info) { id = 'b2-' + id; var bu = opz(id).filter(F); t(id + ': ' + giusta(id), bu.length === 1 && bu[0] === giusta(id), bu.length === 1 ? info : bu.join(' | ')); }

/* ---------- struttura ---------- */
var err = SITO.controlla(); t('nessun errore di coerenza', !err.length, err.join(' | '));
t('prefissi a) b) c) d)', ID.every(function (i) { return Q[i].o.every(function (o, k) { return o.indexOf('abcd'[k] + ') ') === 0; }); }));
t('opzioni diverse e nessuna risposta incerta', ID.every(function (i) { var o = opz(i); return Q[i].a !== null && Q[i].f && o.every(function (x, k) { return o.indexOf(x) === k; }); }));
t('id nel formato', b.voci.every(function (v) { return /^b2-(RA\d+|Q\d+|P\d[a-z]|D\d+)$/.test(v.id); }));
(function () { var senza = []; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { ['ra', 'q'].forEach(function (ty) { if (!b.voci.some(function (v) { return v.u === u.id && (ty === 'ra' ? v.typ === 'ra' : Q[v.id]); })) senza.push(u.id + ' ' + ty); }); }); }); t('ogni unità ha recupero attivo e quesiti', !senza.length, senza.join()); })();
t('ogni domanda aperta ha la risposta svolta', Object.keys(b.testi).every(function (i) { return b.risposte[i]; }) && Object.keys(b.risposte).every(function (i) { return b.testi[i]; }));
var pos = [0, 0, 0, 0], vf = { Vero: 0, Falso: 0 }; ID.forEach(function (i) { if (Q[i].o.length === 2) vf[giusta(i)]++; else pos[Q[i].a]++; });
t('risposte giuste distribuite', pos.every(function (n) { return n >= 7; }) && vf.Vero >= 5 && vf.Falso >= 5, pos + ' · ' + JSON.stringify(vf));
(function () { var L = ID.filter(function (i) { return Q[i].o.length === 4; }), n = L.filter(function (i) { var g = giusta(i).length; return opz(i).every(function (o) { return o === giusta(i) || o.length < g; }); }).length; t('l\'opzione giusta non è quasi sempre la più lunga', n / L.length < 0.45, n + ' su ' + L.length); })();


/* ---------- strumenti ---------- */
var INF = Infinity;
/* scrittura → funzione di x */
function J(s) {
 s = s.replace(/−/g, '-').replace(/^\((∛\([^)]*\))\)/, '($1)').replace(/arctg/g, 'at').replace(/arcsen/g, 'M.asin').replace(/arccos/g, 'M.acos').replace(/log₂/g, 'L2').replace(/log/g, 'ln').replace(/sen²x/g, 'pow(sen x,2)').replace(/sen/g, 'sin').replace(/\{/g, '(').replace(/\}/g, ')')
  .replace(/sin\|x\|/g, 'sin(|x|)').replace(/\|([^|]*)\|/g, 'abs($1)').replace(/([a-z2]) ?x/g, function (m, a) { return /[a-z2]/.test(a) ? a + '@x' : m; }).replace(/(sin|cos|at|ln|L2|tg)@x/g, '$1(x)').replace(/2@x/g, '2*x').replace(/@/g, ' ')
  .replace(/∛\(/g, 'M.cbrt(').replace(/∛(\w)/g, 'M.cbrt($1)').replace(/√\(/g, 'sq(').replace(/√(\w+)/g, 'sq($1)').replace(/π/g, 'PI').replace(/²/g, '**2').replace(/³/g, '**3').replace(/⁴/g, '**4').replace(/\be\^/g, 'E**').replace(/\^/g, '**').replace(/·/g, '*').replace(/(\d)(PI|x|sq|\()/g, '$1*$2').replace(/L2\*/g, 'L2');
 return Function('x', 'var M=Math,PI=M.PI,E=M.E,sin=M.sin,cos=M.cos,tg=M.tan,at=M.atan,ln=M.log,L2=M.log2,sq=M.sqrt,abs=M.abs,pow=M.pow;return ' + s);
}
function V(s) { return s === '+∞' ? INF : s === '−∞' ? -INF : J(s)(0); }
function vale(id, v) { una(id, function (o) { return abs(V(o) - v) < 1e-9 * M.max(1, abs(v)); }, v); }
function g(id, s) { return giusta('b2-' + id) === s; }
function VF(id, v, prova) { t(id + ': ' + (v ? 'vero' : 'falso, con il controesempio'), giusta('b2-' + id) === (v ? 'Vero' : 'Falso') && prova); }
function nat(n, da) { var L = []; for (var i = da || 0; i <= n; i++) L.push(i); return L; }
function lin(a, b, n) { return nat(n).map(function (i) { return a + (b - a) * i / n; }); }
var XR = lin(-7.3, 7.1, 997), XS = lin(-7, 7, 1400);
function circa(a, b) { return abs(a - b) < 1e-9 * M.max(1, abs(a), abs(b)); }
function stessa(f, h, X) { return X.every(function (x) { var a = f(x), c = h(x); return isNaN(a) === isNaN(c) && (isNaN(a) || circa(a, c)); }); }
function par(f) { return stessa(f, function (x) { return f(-x); }, XR); }
function dis(f) { return stessa(f, function (x) { return -f(-x); }, XR); }
function perio(f, T) { return stessa(f, function (x) { return f(x + T); }, XR); }
/* soluzioni di f = 0 in [a, b]: zeri esatti sulla griglia, cambi di segno, e minimi del modulo che arrivano a 0 */
function zeri(f, a, b) {
 var n = 6000, X = lin(a, b, n), Y = X.map(f), L = []; function met(z) { if (!L.some(function (w) { return abs(w - z) < 1e-5; })) L.push(z); }
 X.forEach(function (x, i) { if (abs(Y[i]) < 1e-12) met(x); if (!i) return; if (Y[i - 1] * Y[i] < 0 && abs(Y[i] - Y[i - 1]) < 50) { var p = X[i - 1], q = x, s = Y[i - 1]; for (var k = 0; k < 60; k++) { var m = (p + q) / 2; if (f(m) * s > 0) p = m; else q = m; } met(p); }
  if (i < n && abs(Y[i]) < abs(Y[i - 1]) && abs(Y[i]) < abs(Y[i + 1])) { var u = X[i - 1], v = X[i + 1]; for (k = 0; k < 200; k++) { var c = u + (v - u) * 0.382, d = u + (v - u) * 0.618; if (abs(f(c)) < abs(f(d))) v = d; else u = c; } if (abs(f((u + v) / 2)) < 1e-9) met((u + v) / 2); } }); return L.sort(function (x, y) { return x - y; });
}
/* insieme scritto come unione di intervalli → appartenenza */
function ins(s) { if (s === 'ogni x reale' || s === 'ℝ') return function () { return true; }; var P = s.split(' ∪ ').map(function (z) { var m = /^([\[\]])(.+), (.+)([\[\]])$/.exec(z); return [V(m[2]), V(m[3]), m[1] === '[', m[4] === ']']; }); return function (x) { return P.some(function (I) { return (I[2] ? x >= I[0] - 1e-12 : x > I[0] + 1e-12) && (I[3] ? x <= I[1] + 1e-12 : x < I[1] - 1e-12); }); }; }
/* disuguaglianze: "−2 < x < 2", "x < −2 oppure x > 2" */
function dsg(s) { if (s === 'ogni x reale') return function () { return true; }; var P = s.split(' oppure ').map(function (z) { z = z.replace(/−/g, '-').replace(/≤/g, '<=').replace(/≥/g, '>='); var m = /^(\S+) (<=?) x (<=?) (\S+)$/.exec(z); return Function('x', 'return ' + (m ? m[1] + m[2] + 'x && x' + m[3] + m[4] : z)); }); return function (x) { return P.some(function (p) { return p(x); }); }; }
var ISR = ['iniettiva e surgettiva', 'iniettiva, non surgettiva', 'surgettiva, non iniettiva', 'né iniettiva né surgettiva'];
/* per funzioni su interi: A campione del dominio, B quello del codominio */
function classe(f, A, B) { var S = {}, inj = true; A.forEach(function (a) { var y = f(a); if (S[y]) inj = false; S[y] = 1; }); var sur = B.every(function (y) { return S[y]; }); return ISR[inj ? (sur ? 0 : 1) : sur ? 2 : 3]; }

/* ---------- domande brevi ---------- */
VF('Q1', true, classe(function (n) { return 2 * n; }, nat(40), nat(40)) === ISR[1] && classe(function (n) { return 2 * n; }, nat(40), nat(40).map(function (n) { return 2 * n; })) === ISR[0]);
/* tutte le funzioni {0,1,2} → {0,1,2} */
var F27 = nat(26).map(function (m) { return [m % 3, M.floor(m / 3) % 3, M.floor(m / 9)]; }), T3 = [0, 1, 2]; function inj(f) { return new Set(f).size === 3; }
var CP = T3.reduce(function (L, a) { return L.concat(T3.filter(function (b) { return b !== a; }).map(function (b) { return [a, b]; })); }, []);
una('Q2', function (o) { return F27.every(function (f) { return !inj(f) === { 'trovare a₁ ≠ a₂ con f(a₁) = f(a₂)': CP.some(function (p) { return f[p[0]] === f[p[1]]; }), 'mostrare che f(a₁) = f(a₂) per ogni a₁, a₂': CP.every(function (p) { return f[p[0]] === f[p[1]]; }), 'trovare un elemento del codominio che non viene raggiunto': false, 'trovare a₁ ≠ a₂ con f(a₁) ≠ f(a₂)': CP.some(function (p) { return f[p[0]] !== f[p[1]]; }) }[o]; }); });
VF('Q3', true, F27.some(function (f) { return !inj(f); })); VF('Q4', false, 4 * 9 !== 2 * 9); t('Q5', g('Q5', 'è iniettiva e surgettiva'));
VF('Q6', false, !circa(pow(1 / 8, 3), 2) && circa(pow(M.cbrt(2), 3), 2)); VF('Q7', true, [-2, 2].every(function (x) { return x * x === 4; })); VF('Q8', true, true);
una('Q9', function (o) { var f = sin; return { 'f(0) = 0': f(0) === 0, 'f è strettamente crescente': f(3) > f(2), 'f è iniettiva': f(0) !== f(PI) && abs(f(PI)) > 1e-9, 'f non è periodica': !perio(f, 2 * PI) }[o]; });
VF('Q10', true, true); VF('Q11', false, (function () { var f = function (x) { return x ? 1 / x : 0; }; return new Set(XS.map(f)).size === XS.length && f(-1) > f(-0.5) && f(1) < f(0) + 2 && f(0) < f(1); })());
una('Q12', function (o) { var Y = XR.map(J(o)), deb = Y.every(function (y, i) { return !i || y >= Y[i - 1] - 1e-13; }), str = Y.every(function (y, i) { return !i || y > Y[i - 1] + 1e-13; }); return deb && !str; });
t('Q13', g('Q13', 'al più una volta')); VF('Q14', true, true);
una('Q15', function (o) { return o === '±x' ? false : stessa(J(o.replace(' per ogni x', '')), function (x) { return sq(x * x); }, XR); });
una('Q16', function (o) { return lin(0.01, 0.99, 98).every(function (x) { var v = o.split(' < ').map(function (z) { return J(z)(x); }); return v[0] < v[1] && v[1] < v[2]; }); });
VF('Q17', false, isNaN(pow(-8, 2 / 3)) && circa(M.cbrt(64), 4)); VF('Q18', false, pow(2, 1) !== pow(2, 2));
una('Q19', function (o) { var I = ins(o); return XS.concat([-60, 60]).every(function (x) { return I(pow(1 / 3, x) + (x > 20 ? 1e-9 : 0)); }) && !I(0) && [1e-3, 0.5, 1, 7, 1000].every(I); });
VF('Q20', true, XS.filter(function (x) { return x > 0; }).every(function (x) { return ln(x + 0.1) / ln(0.5) < ln(x) / ln(0.5); }));
una('Q21', function (o) { var I = ins(o); return lin(-1, 1, 200).every(function (x) { return I(M.acos(x)); }) && !I(-0.01) && !I(PI + 0.01) && I(0) && I(PI); });
VF('Q22', false, abs(M.asin(sin(3)) - 3) > 1); VF('Q23', true, lin(-1, 1, 200).every(function (x) { return circa(sin(M.asin(x)), x); }));
t('Q24', at(1e9) < PI / 2 && XS.every(function (x) { return at(x) < at(x + 0.01); }) && g('Q24', 'è definita su ℝ, strettamente crescente e limitata')); VF('Q25', false, pow(-3, 2) === pow(3, 2));
una('Q26', function (o) { var f = function (x) { return -pow(x, 3) - x; }, r = function (a, b) { return Function('g', 'h', 'return ' + o.replace(/−/g, '-').replace(/\(x\)/g, '').replace('≤', '<=').replace('≥', '>='))(a, b); }; return [-2, -1, 0, 1, 2].every(function (a) { return [-2, -1, 0, 1, 2].every(function (b) { return (f(a) >= f(b)) === r(a, b); }); }); });
t('Q27', [-1, 0, 2].every(function (x) { return exp((x - 3) + 3) === exp(x); }) && g('Q27', 'spostandolo di 3 a sinistra')); VF('Q28', false, abs(-1 - 4) !== abs(-1) - 4); VF('Q29', true, perio(function (x) { return exp(sin(x)); }, 2 * PI));
t('Q30', (function () { var f = function (x) { return exp(pow(x, 3)); }; return f(-1) !== f(1) && f(-1) !== -f(1) && par(function (x) { return pow(x * x * x, 2); }) && g('Q30', 'può non essere né pari né dispari'); })());
/* il più piccolo periodo tra le frazioni kπ/12 */
function minimo(f) { for (var k = 1; k <= 400; k++) if (perio(f, k * PI / 12)) return k * PI / 12; return NaN; }
vale('Q31', minimo(function (x) { return abs(sin(x)); })); vale('P2c', minimo(function (x) { return sin(3 * x); })); vale('P2d', minimo(function (x) { return abs(cos(2 * x)); })); vale('P2e', minimo(function (x) { return sin(x / 2) + cos(x / 3); }));
VF('Q32', false, 1 - 2 < 0); una('Q33', function (o) { return classe(function (n) { return n * n; }, nat(40), nat(40)) === o; }); VF('Q34', true, zeri(function (x) { return abs(x * x - 4) - 4; }, -5, 5).length === 3);
/* tutte le funzioni da {0,1,2} a {0,1} */
una('Q35', function (o) { return nat(7).every(function (m) { var f = [m & 1, m >> 1 & 1, m >> 2 & 1], c = [0, 1].map(function (l) { return f.filter(function (y) { return y === l; }).length; }), k = /^almeno/.test(o) ? function (n) { return n >= 1; } : /^al più/.test(o) ? function (n) { return n <= 1; } : function (n) { return n === 1; }; return new Set(f).size === 2 === c[/qualche/.test(o) ? 'some' : 'every'](k); }); });
VF('Q36', false, circa(M.asin(sin(2 * PI / 3)), PI / 3)); vale('Q37', at(-3) + at(-1 / 3)); VF('Q38', true, lin(-1, 1, 300).every(function (x) { return circa(M.asin(x) + M.acos(x), PI / 2); }));

/* ---------- esercizi 1–3 ---------- */
una('P1a', function (o) { return classe(function (n) { return 3 * n - 1; }, nat(200).map(function (n) { return n - 100; }), nat(60).map(function (n) { return n - 30; })) === o; }); una('P1b', function (o) { return classe(function (n) { return abs(n - 2); }, nat(100), nat(50)) === o; });
una('P1c', function (o) { return stessa(J(o), function (x) { var y = 2 * x - 3; return y * y + 1; }, XR); });
function inversa(id, f, X) { una(id, function (o) { var h = J(o); return X.every(function (x) { return abs(h(f(x)) - x) < 1e-7; }); }); }
inversa('P1d', function (x) { return (2 * x + 1) / (x - 3); }, [-5, -1, 0, 1, 2, 4, 7.5]); inversa('P1f', function (x) { return 2 * x * x * x - 1; }, [-3, -1, 0.5, 2]); inversa('P3b', function (x) { return pow(2, x - 1) + 3; }, [-3, 0, 1, 4]);
una('P1e', function (o) { var f = { 1: 'a', 2: 'b', 3: 'a', 4: 'd', 5: 'd' }, L = Object.keys(f).filter(function (k) { return f[k] === 'a' || f[k] === 'c'; }); return o === (L.length ? '{' + L.join(', ') + '}' : '∅'); });
una('P2a', function (o) { return par(J(o)); }); una('P2b', function (o) { return dis(J(o)); });
una('P2f', function (o) { return isNaN(minimo(J(o))); });
una('P2g', function (o) { var f = function (x) { return ln((1 - x) / (1 + x)); }, X = lin(-0.97, 0.98, 50), P = stessa(f, function (x) { return f(-x); }, X), D = stessa(f, function (x) { return -f(-x); }, X); return { pari: P, dispari: D, 'né pari né dispari': !P && !D, periodica: false }[o]; });
una('P3a', function (o) { return /^±/.test(o) ? false : stessa(J(o), function (x) { return sq((x - 2) * (x - 2)); }, XR.filter(function (x) { return x < 2; })); });
una('P3c', function (o) { var L = zeri(function (x) { return x * x - 2 * x; }, -5, 5), m = o.match(/x = (\d)/g) || []; return circa(pow(2, 4), pow(4, 2)) && !circa(pow(2, 1), 4) && m.length === L.length && m.every(function (z, i) { return abs(+z.slice(4) - L[i]) < 1e-6; }); });
function disug(id, P, X) { una(id, function (o) { var D = dsg(o); return X.every(function (x) { return D(x) === P(x); }); }); }
disug('P3d', function (x) { return pow(0.5, x * x) > pow(0.5, 4); }, XR); disug('P3e', function (x) { return x > 0 && ln(x) / ln(0.5) > 3; }, lin(-1.003, 10, 5000)); disug('P5d', function (x) { return abs(2 * x) <= 1 && abs(x) <= 1 && M.acos(2 * x) >= M.acos(x) - 1e-12; }, lin(-2, 2, 800));

/* ---------- esercizi 4–6 ---------- */
vale('P4a', M.asin(sin(5 * PI / 6))); vale('P4b', M.acos(cos(7 * PI / 5))); vale('P4c', at(tg(3 * PI / 4))); vale('P4d', M.asin(sin(12 * PI / 7))); vale('P4e', M.asin(cos(2 * PI / 3))); vale('P4f', cos(M.asin(3 / 5))); vale('P4g', tg(M.acos(5 / 13))); vale('P4h', M.acos(sin(9 * PI / 5)));
/* insieme esatto delle soluzioni */
function sol(id, f, a, b) { var L = zeri(f, a, b); una(id, function (o) { if (/nessuna/.test(o)) return !L.length; if (/nove/.test(o)) return L.length === 9; var m = (o.match(/x = −?[\d\/]+/g) || []).map(function (z) { return V(z.slice(4)); }).sort(function (x, y) { return x - y; }); return m.length === L.length && m.every(function (z, i) { return abs(z - L[i]) < 1e-4; }); }, L.map(function (x) { return x.toFixed(3); }).join()); }
/* le potenze si confrontano con la radice, che è monotona: stesso zero, numeri più piccoli */
sol('P5a', function (x) { return M.cbrt(M.cbrt(pow(x + 7, 9))) - M.cbrt(M.cbrt(pow(2 * x - 5, 9))); }, -30, 30); sol('P5b', function (x) { return sq(sq(pow(x - 1, 4))) - sq(sq(pow(2 * x + 3, 4))); }, -10, 10); sol('P5c', function (x) { return at(x * x) - at(3 * x + 4); }, -10, 10);
una('P6a', function (o) { var m = /^\((.*), (.*)\)$/.exec(o), v = V(m[1]), w = V(m[2]), f = function (x) { return (x + 2) * (x + 2) - 5; }; return circa(f(v), w) && XR.every(function (x) { return f(x) >= w; }); });
vale('P6b', zeri(function (x) { return x * x - 4 * abs(x); }, -9, 9).length);
/* un parametro: per i λ di prova il numero di soluzioni deve essere n solo dove lo dice l'opzione */
function perK(id, F, n, Ks, a, b, lett) { una(id, function (o) { var D = /^(per )?nessun/.test(o) ? function () { return false; } : dsg(o.replace(/ = /, ' == ').replace(new RegExp(lett, 'g'), 'x')); return Ks.every(function (k) { return (zeri(function (x) { return F(x) - k; }, a, b).length === n) === D(k); }); }); }
perK('P6c', function (x) { return abs(x * x - 4 * x); }, 3, [-1, 0, 1, 2.5, 3.5, 4, 5, 8], -10, 14, 'k');
una('P8a', function (o) { var f = function (x) { return x - abs(x + 2); }, D = /nessun/.test(o) ? function () { return false; } : dsg(o.replace(/ = /, ' == ').replace(/λ/g, 'x')); return [-5, -3, -2, -1, 0, 2].every(function (k) { return (lin(-20, 20, 4000).filter(function (x) { return abs(f(x) - k) < 1e-12; }).length > 100) === D(k); }); });

/* ---------- immagini e controimmagini ---------- */
/* I = immagine: campioni dentro (anche vicino ai bordi) e valori fuori */
function immagine(id, f, X, fuori) { var Y = X.map(f), lo = M.min.apply(null, Y), hi = M.max.apply(null, Y); una(id, function (o) { var I = ins(o); return Y.every(I) && fuori.every(function (y) { return !I(y); }); }, lo.toFixed(3) + ' … ' + hi.toFixed(3)); }
immagine('P7a', function (x) { return x * x - 2 * x; }, lin(-1, 4, 500), [-1.001, 8.001]); immagine('P7b', function (x) { return x * x; }, lin(-2 + 1e-6, 1, 500).concat([0]), [-0.001, 4]); immagine('P7f', at, lin(-1, 60, 500).concat([1e6]), [-PI / 4 - 0.001, PI / 2]); immagine('P7g', sin, lin(PI / 6, PI, 600), [-0.001, 1.001]);
function contro(id, f, E) { una(id, function (o) { var I = ins(o); return XS.every(function (x) { return I(M.round(x * 100) / 100) === E(f(M.round(x * 100) / 100)); }); }); }
contro('P7c', function (x) { return M.round(x * x * 1e6) / 1e6; }, function (y) { return y >= 1 && y <= 4; }); contro('P7d', function (x) { return M.round((x * x - 2 * x) * 1e6) / 1e6; }, function (y) { return y <= 3; });
una('P7e', function (o) { var m = /(sup|max) A = ([^,]*)/.exec(o), s = V(m[2]); return m[1] === 'sup' && circa(s * s - 2 * s, 2) && !(s * s - 2 * s < 2 - 1e-9) && (s - 1e-4) * (s - 1e-4) - 2 * (s - 1e-4) < 2; });
vale('P8b', zeri(function (x) { return sin(x) - 1 / 3; }, 0, 3 * PI).length); vale('P8c', [[-PI / 2 + 1e-4, PI / 2 - 1e-4], [PI / 2 + 1e-4, 3 * PI / 2 - 1e-4]].reduce(function (n, z) { return n + zeri(function (x) { return pow(at(abs(tg(x))), 1) - PI / 3; }, z[0], z[1]).length; }, 0));
t('P8d', abs(abs(18 - 9) - 9) < 1e-12 && [0, 0.5, 4, 9, 100].every(function (y) { return circa(abs(pow(sq(9 + y), 2) - 9), y); }) && g('P8d', ISR[2]));
una('P8e', function (o) { var f = function (x) { return x * x - 4 * x; }, m = function (a) { return nat(300).every(function (i) { return f(a + (i + 1) / 50) > f(a + i / 50); }); }; return m(V(o)) && !m(V(o) - 0.1); });
perK('P8f', cos, 1, [-1, -0.5, 0, 0.5, 1], 0, 2 * PI, 'λ');

/* ---------- risposte svolte e formule ---------- */
t('RA20: f(0) = f(√8) = 4; RA17: 3 e 5; RA22: 3π/7', circa(abs(8 - 4), 4) && abs(1 - 4) === 3 && abs(-1 - 4) === 5 && circa(M.asin(sin(18 * PI / 7)), 3 * PI / 7));
t('RA23, D8–D10: uguaglianze su molti punti', lin(-0.99, 0.99, 199).every(function (x) { return circa(sin(M.acos(x)), sq(1 - x * x)) && circa(cos(M.asin(x)), sq(1 - x * x)) && abs(tg(M.asin(x)) - x / sq(1 - x * x)) < 1e-9; }) && XR.every(function (x) { return circa(at(x) + at(1 / x), x > 0 ? PI / 2 : -PI / 2); }));
t('RA8, D5: x² − 2x cambia per ogni T provato', lin(0.1, 20, 200).every(function (T) { return !perio(function (x) { return x * x - 2 * x; }, T); }));
global.AnCalc = require('../materie/analisi/core/calc.js');
(function () { var L = {}; global.FORMULARI = { analisi: { blocco: function (n, ti, cb) { cb(function (id, u, ti, f, o) { L[id] = { u: u, o: o }; }); } } }; require('../materie/analisi/b2/formule.js'); var U = {}; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { U[u.id] = 1; }); });
 t('formule: unità e voci esistenti', Object.keys(L).every(function (k) { return /^fu-/.test(k) && U[L[k].u] && L[k].o.cond && (L[k].o.voci || '').split(' ').every(function (v) { return !v || b.voci.some(function (z) { return z.id === 'b2-' + v; }); }); }), Object.keys(L).length);
 var F = L['fu-angoli'].o, er = 0, male = ''; nat(60).forEach(function (i) { var p = i * 7 % 61 - 25, q = i % 9 + 1, a = p * PI / q, r = F.fn({ p: String(p).replace('-', '−'), q: String(q) }), v = [M.asin(sin(a)), M.acos(cos(a)), at(tg(a))]; r.forEach(function (z, k) { if (k === 2 && abs(cos(a)) < 1e-9) { if (z[2] !== 'non esiste') male = p + '/' + q; return; } if (abs(V(z[2]) - v[k]) > 1e-7) male = p + '/' + q + ' ' + z[1] + ' ' + z[2]; }); }); t('calcolatrice degli angoli: 60 casi con Math', !male, male);
 [{ p: '1,5', q: '2' }, { p: '1', q: '0' }, { p: 'x', q: '3' }].forEach(function (d) { try { F.fn(d); } catch (e) { er++; } }); t('dati sbagliati: messaggio', er === 3, er); })();
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
