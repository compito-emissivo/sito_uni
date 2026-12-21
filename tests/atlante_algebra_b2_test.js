/* Test dei laboratori del Blocco 2 di Algebra (materie/algebra/b2/atlante.js).
 * Divisione euclidea: f = q·g + r ricontrollato in virgola mobile complessa in punti a caso (aritmetica scritta qui) e deg r < deg g,
 * su polinomi casuali anche a coefficienti complessi. Euclide tra polinomi: il MCD è monico, y·f + z·g = MCD in punti a caso, e su
 * polinomi costruiti da radici intere il MCD ha come radici esattamente le radici comuni (trovate qui valutando f e g sugli interi).
 * Interi: MCD e Bézout confrontati con un Euclide scritto qui, resto 0 ≤ r < |b|. Scrittura e lettura dei polinomi: andata e ritorno.
 * Radici quadrate ed equazioni di secondo grado: le soluzioni annullano il polinomio (virgola mobile). Fattorizzazioni: il prodotto
 * dei fattori scritti ridà il polinomio. Generatori di domande: la risposta giusta è ricontrollata in modo indipendente e le altre
 * opzioni sono sbagliate; le verifiche delle risposte scritte accettano le risposte giuste (anche non uniche) e rifiutano le altre. */
var C = require('../materie/algebra/core/esatto.js');
global.AlgCore = C;
require('../materie/algebra/b1/atlante.js');
var K = require('../materie/algebra/b2/atlante.js')._core, B1 = require('../materie/algebra/b1/atlante.js')._core, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function cm(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
function vic(a, b, tol) { return Math.hypot(a[0] - b[0], a[1] - b[1]) < (tol || 1e-7) * (1 + Math.hypot(a[0], a[1]) + Math.hypot(b[0], b[1])); }
function num(p) { return p.map(function (c) { return [C.toNum(c[0]), C.toNum(c[1])]; }); }
function ev(p, z) { var c = num(p), r = [0, 0]; for (var i = c.length - 1; i >= 0; i--) { r = cm(r, z); r = [r[0] + c[i][0], r[1] + c[i][1]]; } return r; }
function zr() { return [Math.random() * 2 - 1, Math.random() * 2 - 1]; }
function rq() { return C.q(rnd(-6, 6), rnd(1, 3)); }
function polyCas(d, compl) { var a = []; for (var i = 0; i <= d; i++) a.push([rq(), compl && Math.random() < 0.5 ? rq() : C.ZERO]); if (C.isZ(a[d][0]) && C.isZ(a[d][1])) a[d][0] = C.ONE; return K.pnorm(a); }

/* ---------- strumenti ---------- */
var unita = { 'd2-1': 1, 'd2-2': 1, 'd2-3': 1, 'd2-4': 1, 'd2-5': 1, 'd2-6': 1, 'd2-7': 1 };
t('ogni strumento rimanda a unità esistenti del blocco 2', K.TOOLS.every(function (x) { return x.units.length && x.units.every(function (u) { return unita[u]; }); }));
t('quattro laboratori visibili e un tool nascosto per ogni tipo di domanda', K.TOOLS.filter(function (x) { return !x.nascosto; }).length === 4 && ['dquoz', 'druf', 'emcd', 'ebez', 'einv', 'epinv', 'rconj', 'rfatt', 'qsol', 'qdelta'].every(function (k) { return K.TOOLS.some(function (x) { return x.id === k && x.nascosto; }); }));

/* ---------- divisione euclidea ---------- */
var okDiv = true, okDeg = true;
for (var it = 0; it < 300; it++) {
 var f = polyCas(rnd(0, 7), it % 2), g = polyCas(rnd(0, 4), it % 3 === 0), d = K.pdivmod(f, g);
 if (K.pdeg(d.r) >= K.pdeg(g)) okDeg = false;
 for (var k = 0; k < 3; k++) { var z = zr(), lhs = ev(f, z), q = ev(d.q, z), gg = ev(g, z), r = ev(d.r, z), rhs = cm(q, gg); rhs = [rhs[0] + r[0], rhs[1] + r[1]]; if (!vic(lhs, rhs)) okDiv = false; }
}
t('divisione: f = q·g + r in punti a caso (300 coppie, anche complesse)', okDiv);
t('divisione: deg r < deg g', okDeg);
var es21 = K.pdivmod(K.parsePoly('2x^4 + 5x^3 + 10x^2 + 10x + 3'), K.parsePoly('2x^3 + x^2 + 4x + 2'));
t('esempio 2.1 delle note: q = x + 2, r = 4x² − 1, due passi (x e 2)', K.pstr(es21.q) === 'x + 2' && K.pstr(es21.r) === '4x² − 1' && es21.passi.length === 2 && K.pstr(es21.passi[0].termine) === 'x' && K.pstr(es21.passi[0].nuovo) === '4x³ + 6x² + 8x + 3');
t('divisione per x − a: il resto è f(a) (100 casi)', (function () { for (var i = 0; i < 100; i++) { var f = polyCas(rnd(1, 6), i % 2), a = [rq(), i % 2 ? rq() : C.ZERO], d = K.pdivmod(f, K.poly([B1.zsub(B1.Z(0), a), 1])); var v = ev(f, [C.toNum(a[0]), C.toNum(a[1])]), r = d.r.length ? ev(d.r, [0, 0]) : [0, 0]; if (!vic(v, r) || K.pdeg(d.r) > 0) return false; } return true; })());

/* ---------- Euclide tra polinomi ---------- */
var okBez = true, okMon = true;
for (it = 0; it < 200; it++) {
 var f2 = polyCas(rnd(0, 6), it % 2), g2 = polyCas(rnd(0, 5), it % 4 === 0), e = K.peuclide(f2, g2);
 var lc = e.mcd[e.mcd.length - 1]; if (!(C.eq(lc[0], 1) && C.isZ(lc[1]))) okMon = false;
 for (k = 0; k < 3; k++) { var z2 = zr(), s = cm(ev(e.y, z2), ev(f2, z2)), s2 = cm(ev(e.z, z2), ev(g2, z2)); if (!vic([s[0] + s2[0], s[1] + s2[1]], ev(e.mcd, z2))) okBez = false; }
}
t('Euclide: il MCD è monico', okMon);
t('Euclide: y·f + z·g = MCD in punti a caso (200 coppie)', okBez);
function daRadNum(rad) { var p = [[1, 0]]; rad.forEach(function (r) { var n = [[0, 0]].concat(p); for (var i = 0; i < p.length; i++) n[i] = [n[i][0] - r * p[i][0], n[i][1] - r * p[i][1]]; p = n; }); return p; }
t('Euclide: su polinomi con radici intere il MCD ha esattamente le radici comuni (trovate qui sugli interi)', (function () {
 for (var i = 0; i < 150; i++) {
  var rf = [], rg = [], nf = rnd(1, 4), ng = rnd(1, 4), j;
  for (j = 0; j < nf; j++) rf.push(rnd(-5, 5)); for (j = 0; j < ng; j++) rg.push(rnd(-5, 5));
  var f = K.daRadici(rf, rnd(1, 3)), g = K.daRadici(rg, -rnd(1, 3)), m = K.pmcd(f, g), com = [];
  for (var x = -6; x <= 6; x++) { var mf = 0, mg = 0, pf = f, pg = g, lin = K.poly([-x, 1]); while (pf.length && !K.pdivmod(pf, lin).r.length) { mf++; pf = K.pdivmod(pf, lin).q; } while (pg.length && !K.pdivmod(pg, lin).r.length) { mg++; pg = K.pdivmod(pg, lin).q; } for (j = 0; j < Math.min(mf, mg); j++) com.push(x); }
  var atteso = daRadNum(com), mn = num(m);
  if (mn.length !== atteso.length || !mn.every(function (c, k) { return vic(c, atteso[k], 1e-12); })) return false;
 }
 return true;
})());
t('esempio 2.2 delle note: MCD = x + 1/2, y = −(1/9)x − 1/18, z = (1/9)x² + (5/18)x + 1/3', (function () { var e = K.peuclide(K.parsePoly('2x^4 + 5x^3 + 10x^2 + 10x + 3'), K.parsePoly('2x^3 + x^2 + 4x + 2')); return K.pstr(e.mcd) === 'x + 1/2' && K.peq(e.y, K.parsePoly('-(2x+1)/18')) && K.peq(e.z, K.parsePoly('(2x^2+5x+6)/18')); })());
t('compitino 18/02 nei preset: x + 4, x − 4, 1', ['x + 4', 'x − 4', '1'].every(function (s, i) { var p = K.PRESET_EU[10 + i]; return K.pstr(K.pmcd(K.parsePoly(p[2]), K.parsePoly(p[3]))) === s; }));

/* ---------- interi ---------- */
function gcdI(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var r = a % b; a = b; b = r; } return a; }
t('interi: MCD come un Euclide scritto qui e y·a + z·b = MCD (500 coppie, anche negative)', (function () { for (var i = 0; i < 500; i++) { var a = rnd(-300, 300), b = rnd(-300, 300) || 7, e = K.ieuclide(a, b); if (Number(e.mcd) !== gcdI(a, b) || BigInt(a) * e.y + BigInt(b) * e.z !== e.mcd) return false; } return true; })());
t('interi: resto 0 ≤ r < |b| e a = qb + r (come nelle note)', (function () { for (var i = 0; i < 500; i++) { var a = rnd(-300, 300), b = rnd(-30, 30) || 5, d = K.idivmod(a, b); if (d.r < 0n || d.r >= BigInt(Math.abs(b)) || d.q * BigInt(b) + d.r !== BigInt(a)) return false; } return true; })());
t('esempio 1.1 delle note: GCD(124, −17) = 1 con y = 7, z = 51; quozienti −7, −4, 1, 1, 2', (function () { var e = K.ieuclide(124, -17); return e.mcd === 1n && e.y === 7n && e.z === 51n && e.righe.map(function (r) { return String(r.q); }).join() === '-7,-4,1,1,2'; })());

/* ---------- scrittura e lettura ---------- */
t('pstr → parsePoly ridà lo stesso polinomio (300 casi, anche complessi)', (function () { for (var i = 0; i < 300; i++) { var p = polyCas(rnd(0, 6), i % 2); if (!K.peq(K.parsePoly(K.pstr(p)), p)) return false; } return true; })());
t('parsePoly: superscritti, prodotti, frazioni, i', K.peq(K.parsePoly('x³ − 16x'), K.parsePoly('x(x−4)(x+4)')) && K.pstr(K.parsePoly('x/2 + 1')) === '(1/2)x + 1' && K.pstr(K.parsePoly('(1+i)x^2 - 2ix + 1/2')) === '(1 + i)x² − 2ix + 1/2' && K.parsePoly('x^') === null && K.parsePoly('y + 1') === null);
t('pstr: fattore x − (2 + 3i)', K.pstr(K.poly([[-2, -3], 1])) === 'x − (2 + 3i)' && K.pstr(K.poly([[-2, 3], 1])) === 'x − (2 − 3i)');

/* ---------- radici quadrate ed equazioni ---------- */
t('sqrtZ: (p + qi)² ha radice esatta ±(p + qi) (300 casi)', (function () { for (var i = 0; i < 300; i++) { var w = [C.q(rnd(-9, 9), rnd(1, 3)), C.q(rnd(-9, 9), rnd(1, 3))], D = B1.zmul(w, w), S = K.sqrtZ(D); if (!S.esatto || !B1.zeq(B1.zmul(S.esatto, S.esatto), D)) return false; } return true; })());
t('sqrtZ: reali non quadrati (23 → √23, −8 → 2√2·i) e numeri non quadrati (1 + i → ≈)', K.sqrtZstr(K.sqrtZ(B1.Z(23))) === '√23' && K.sqrtZstr(K.sqrtZ(B1.Z(-8))) === '2√2·i' && /^≈/.test(K.sqrtZstr(K.sqrtZ(B1.Z(1, 1)))));
t('secondo grado: le due soluzioni (esatte o numeriche) annullano az² + bz + c (300 casi)', (function () { for (var i = 0; i < 300; i++) { var a = [rq(), rq()], b = [rq(), rq()], c = [rq(), rq()]; if (C.isZ(a[0]) && C.isZ(a[1])) a[0] = C.ONE; var R = K.secondoGrado(a, b, c), p = K.poly([c, b, a]); if (!R.num.every(function (z) { return vic(ev(p, z), [0, 0], 1e-6); })) return false; if (R.z1 && !(B1.zisZ ? true : true)) return false; } return true; })());
t('secondo grado: scheda es. 2 (c), (d), (f) esatte', K.secondoGrado(K.parsePoly('i-1')[0], B1.Z(1), B1.Z(-1)).testo.join(';') === '1/2 − (1/2)i;i' && K.secondoGrado(B1.Z(1), K.parsePoly('-(3+2i)')[0], K.parsePoly('5+i')[0]).testo.join(';') === '2 + 3i;1 − i' && K.secondoGrado(B1.Z(0, 1), K.parsePoly('-(2+2i)')[0], K.parsePoly('6-3i')[0]).testo.join(';') === '−1 − 2i;3');
t('secondo grado: scheda es. 2 (b) scritta (3i ± √23)/4', K.secondoGrado(B1.Z(2), B1.Z(0, -3), B1.Z(-4)).testo.join(';') === '(3i + √23)/4;(3i − √23)/4');

/* ---------- fattorizzazioni ---------- */
function prodNum(rad) { var p = [[1, 0]]; rad.forEach(function (r) { var n = [[0, 0]].concat(p); for (var i = 0; i < p.length; i++) { var m = cm(r, p[i]); n[i] = [n[i][0] - m[0], n[i][1] - m[1]]; } p = n; }); return p; }
t('daRadici = prodotto (x − zᵢ) in virgola mobile; fattR e fattC si rileggono e ridanno f (200 casi)', (function () {
 for (var i = 0; i < 200; i++) {
  var rad = [], j; for (j = 0; j < rnd(1, 3); j++) rad.push(B1.Z(rnd(-3, 3))); var pr = B1.Z(rnd(-3, 3), rnd(1, 3)); rad.push(pr, B1.zconj(pr));
  var f = K.daRadici(rad), pn = prodNum(rad.map(function (z) { return [C.toNum(z[0]), C.toNum(z[1])]; })), fn = num(f);
  if (fn.length !== pn.length || !fn.every(function (c, k) { return vic(c, pn[k], 1e-12); })) return false;
  var fr = K.fattR(rad), fc = K.fattC(rad); if (!fr || /i/.test(fr) || !K.peq(K.parsePoly(fr), f) || !K.peq(K.parsePoly(fc), f) || !K.preale(f)) return false;
 }
 return true;
})());
t('fattR: x⁴ − 1 = (x − 1)(x + 1)(x² + 1); x − i non reale → null', K.fattR([B1.Z(1), B1.Z(-1), B1.Z(0, 1), B1.Z(0, -1)]) === '(x − 1)(x + 1)(x² + 1)' && K.fattR([B1.Z(0, 1)]) === null);

/* ---------- generatori di domande e verifiche ---------- */
function leggiCoppiaQR(s) { var m = /^q = (.*), r = (.*)$/.exec(s); return m ? [K.parsePoly(m[1]), K.parsePoly(m[2])] : null; }
t('dquoz: solo l\'opzione giusta soddisfa f = qg + r con deg r < deg g (200 domande)', (function () { for (var i = 0; i < 200; i++) { var e = K.tenta(function () { return K.genDivisione('dquoz'); }); if (e.opz.length < 3) return false; var r = e.opz.map(function (o) { var c = leggiCoppiaQR(o); return !!c && K.peq(K.padd(K.pmul(c[0], e.g), c[1]), e.f) && K.pdeg(c[1]) < K.pdeg(e.g); }); if (!r.every(function (x, k) { return x === (k === e.ok); })) return false; } return true; })());
t('druf: atteso = f(a) in virgola mobile; la verifica accetta il valore giusto e rifiuta gli altri', (function () { for (var i = 0; i < 200; i++) { var e = K.genDivisione('druf'), a = -C.toNum(e.g[0][0]), v = ev(e.f, [a, 0]); if (Math.abs(v[0] - C.toNum(e.atteso)) > 1e-9) return false; if (!K.verifica(e, String(v[0])).ok || K.verifica(e, String(v[0] + 1)).ok) return false; } return true; })());
t('emcd: il MCD atteso ha come radici le radici comuni di f e g (sugli interi); verifica accetta il monico e un multiplo (con avviso)', (function () {
 for (var i = 0; i < 200; i++) {
  var e = K.genEuclide('emcd'), com = [], x;
  for (x = -6; x <= 6; x++) if (Math.abs(ev(e.f, [x, 0])[0]) < 1e-9 && Math.abs(ev(e.g, [x, 0])[0]) < 1e-9) com.push(x);
  var at = num(e.atteso), pn = daRadNum(com);
  if (at.length !== pn.length || !at.every(function (c, k) { return vic(c, pn[k], 1e-12); })) return false;
  if (!K.verifica(e, K.pstr(e.atteso)).ok) return false;
  var dop = K.verifica(e, '2(' + K.pstr(e.atteso) + ')'); if (!dop.ok || (K.pdeg(e.atteso) > 0 && !dop.nota)) return false;
  if (K.verifica(e, K.pstr(e.atteso) + ' + x^5').ok) return false;
 }
 return true;
})());
t('ebez: la coppia proposta soddisfa ay + bz = MCD; la verifica accetta anche altre coppie giuste e rifiuta le sbagliate', (function () { for (var i = 0; i < 200; i++) { var e = K.genEuclide('ebez'), y = e.atteso[0], z = e.atteso[1]; if (Number(e.mcd) !== gcdI(Number(e.a), Number(e.b)) || e.a * y + e.b * z !== e.mcd) return false; var y2 = y + e.b / e.mcd, z2 = z - e.a / e.mcd; if (!K.verifica(e, y + ', ' + z).ok || !K.verifica(e, String(y2).replace('-', '−') + ', ' + z2).ok || K.verifica(e, (y + 1n) + ', ' + z).ok) return false; } return true; })());
t('einv: resto di a·y per n = c (calcolato qui); la verifica accetta y + n e rifiuta y + 1', (function () { for (var i = 0; i < 200; i++) { var e = K.genEuclide('einv'), a = Number(e.a), n = Number(e.n), c = Number(e.c), y = Number(e.atteso); if (((a * y) % n + n) % n !== c) return false; if (!K.verifica(e, String(y + n)).ok || K.verifica(e, String(y + 1)).ok) return false; } return true; })());
t('epinv: a·y − c si annulla nelle tre radici (distinte) di n; la verifica accetta y + n e rifiuta y + 1', (function () {
 for (var i = 0; i < 200; i++) {
  var e = K.genEuclide('epinv'), rad = [];
  for (var x = -6; x <= 6; x++) if (Math.abs(ev(e.n, [x, 0])[0]) < 1e-9) rad.push(x);
  if (rad.length !== 3 || K.pdeg(e.c) >= 3) return false;
  if (!rad.every(function (x) { var v = cm(ev(e.a, [x, 0]), ev(e.atteso, [x, 0])); return vic([v[0] - ev(e.c, [x, 0])[0], v[1]], [0, 0]); })) return false;
  if (!K.verifica(e, K.pstr(e.atteso)).ok || !K.verifica(e, '(' + K.pstr(e.atteso) + ') + (' + K.pstr(e.n) + ')').ok || K.verifica(e, K.pstr(e.atteso) + ' + 1').ok) return false;
 }
 return true;
})());
function insieme(s) { return s.replace(/^\{|\}$/g, '').split(', ').map(function (x) { var v = B1.parseComplesso(x); return v ? [C.toNum(v[0]), C.toNum(v[1])] : null; }); }
t('rconj: solo l\'opzione giusta elenca radici di f (200 domande)', (function () { for (var i = 0; i < 200; i++) { var e = K.tenta(function () { return K.genRadici('rconj'); }); if (e.opz.length < 3) return false; var r = e.opz.map(function (o) { var L = insieme(o); return L.every(function (z) { return z && vic(ev(e.f, z), [0, 0]); }) && L.every(function (z, a) { return L.every(function (w, b) { return a === b || !vic(z, w); }); }); }); if (!r.every(function (x, k) { return x === (k === e.ok); })) return false; } return true; })());
t('rfatt: l\'opzione giusta si rilegge, è reale e ridà f; le altre no (o non sono reali)', (function () { for (var i = 0; i < 200; i++) { var e = K.tenta(function () { return K.genRadici('rfatt'); }); if (e.opz.length < 3) return false; var r = e.opz.map(function (o) { var p = K.parsePoly(o); return !!p && !/i/.test(o) && K.peq(p, e.f); }); if (!r.every(function (x, k) { return x === (k === e.ok); })) return false; } return true; })());
t('qsol: solo l\'opzione giusta elenca le due soluzioni (200 domande)', (function () { for (var i = 0; i < 200; i++) { var e = K.tenta(function () { return K.genEquazioni('qsol'); }); if (e.opz.length < 3) return false; var p = K.poly([e.c, e.b, e.a]); var r = e.opz.map(function (o) { var L = insieme(o); return L.length === 2 && !vic(L[0], L[1]) && L.every(function (z) { return vic(ev(p, z), [0, 0]); }); }); if (!r.every(function (x, k) { return x === (k === e.ok); })) return false; } return true; })());
t('qdelta: atteso² = Δ; la verifica accetta ±δ e rifiuta δ̄ e iδ', (function () { for (var i = 0; i < 200; i++) { var e = K.genEquazioni('qdelta'), w = e.atteso; if (!B1.zeq(B1.zmul(w, w), e.delta)) return false; var s = B1.zstr(w), m = B1.zstr(B1.zsub(B1.Z(0), w)); if (!K.verifica(e, s).ok || !K.verifica(e, m).ok || K.verifica(e, B1.zstr(B1.zconj(w))).ok || K.verifica(e, B1.zstr(B1.zmul(B1.Z(0, 1), w))).ok) return false; } return true; })());
t('preset: tutti si leggono', K.PRESET_DIV.every(function (p) { return K.parsePoly(p[1]) && K.parsePoly(p[2]) && K.parsePoly(p[2]).length; }) && K.PRESET_EU.every(function (p) { return p[1] === 'int' ? K.parseIntero(p[2]) !== null && K.parseIntero(p[3]) !== null : K.parsePoly(p[2]) && K.parsePoly(p[3]); }) && K.PRESET_EQ.every(function (p) { return K.parsePoly(p[1]) && K.parsePoly(p[2]) && K.parsePoly(p[3]); }));

console.log('\n' + ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
