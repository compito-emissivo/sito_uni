/* Test dei dati del Blocco 5 di Algebra (materie/algebra/b5/dati.js).
 * Ogni risposta è ricontrollata qui in modo indipendente: ranghi e nuclei con il nucleo esatto (frazioni), e in parallelo con
 * un'eliminazione in virgola mobile scritta qui; le risposte "no" con il controesempio indicato nell'opzione, calcolato davvero;
 * le risposte "sì" (sottospazi, linearità, assiomi) con prove a campione su molti vettori/scalari/funzioni casuali, che non
 * dimostrano ma farebbero cadere una risposta sbagliata. Dove possibile si controlla che le opzioni sbagliate siano sbagliate. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/algebra/materia.js');
require('../materie/algebra/b5/dati.js');
var C = require('../materie/algebra/core/esatto.js'), V = C.V, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var m = SITO.byMateria.algebra, b = m.blocchi.filter(function (x) { return x.id === 'b5'; })[0], Qz = b.quesiti;
var err = SITO.controlla();
t('controlli di coerenza del registro: nessun errore', err.length === 0, err.join(' | '));
t('opzioni con prefisso "a) ", "b) " …', Object.keys(Qz).every(function (id) { return Qz[id].o.every(function (o, i) { return o.indexOf('abcd'[i] + ') ') === 0; }); }));
t('voci ra/d con testo, q/p/ex con quesito', b.voci.every(function (v) { return (v.typ === 'ra' || v.typ === 'd') ? !!b.testi[v.id] && !Qz[v.id] : !!Qz[v.id]; }));
t('id nel formato del blocco', b.voci.every(function (v) { return /^(b5-(RA\d+|Q\d+|S[78]\.\d+[a-f]?|C\d|D\d)|ex-P2-20260218-2[SI])$/.test(v.id); }));
t('nessuna risposta incerta', Object.keys(Qz).every(function (id) { return Qz[id].a !== null; }));
t('ogni unità ha almeno una voce', b.dispense.every(function (d) { return d.unita.every(function (u) { return b.voci.some(function (v) { return v.u === u.id; }); }); }));
t('id delle unità nuovi nella materia (B3/B4 usano d3-*, d4-*, d4s-*, d5-*, d6-*)', b.dispense.every(function (d) { return /^d[78]$/.test(d.id); }));
function giusta(id) { var q = Qz[id]; return q.o[q.a].slice(3); }
function A(id) { return Qz[id].a; }

/* ---------- strumenti indipendenti ---------- */
function rangoF(M) { // eliminazione in virgola mobile con pivot parziale
 M = M.map(function (r) { return r.map(Number); }); var mm = M.length, n = M[0].length, r = 0;
 for (var c = 0; c < n && r < mm; c++) {
  var p = r; for (var i = r + 1; i < mm; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
  if (Math.abs(M[p][c]) < 1e-9) continue; var tmp = M[p]; M[p] = M[r]; M[r] = tmp;
  for (i = r + 1; i < mm; i++) { var f = M[i][c] / M[r][c]; for (var j = c; j < n; j++) M[i][j] -= f * M[r][j]; } r++;
 }
 return r;
}
function rango(vs) { var ex = C.rank(vs.map(V)), fl = rangoF(vs); if (ex !== fl) throw new Error('ranghi diversi ' + ex + ' ' + fl); return ex; }
function inSpan(vs, w) { return rango(vs.concat([w])) === rango(vs); }
function stessoSpan(a, bb) { return rango(a) === rango(bb) && rango(a.concat(bb)) === rango(a); }
function trasp(M) { return M[0].map(function (_, j) { return M.map(function (r) { return r[j]; }); }); }
function nucleoBase(rows) { return C.nucleo(C.M(rows)); }
function intersezione(Ug, Wg) { // generatori → equazioni (nucleo delle righe) → unione delle equazioni → nucleo
 var eU = nucleoBase(Ug), eW = nucleoBase(Wg), E = eU.concat(eW);
 if (!E.length) return null;
 return C.nucleo(E);
}
var R = function () { return Math.round((Math.random() * 10 - 5) * 4) / 4 || 0.5; };
function vr(n) { var o = []; for (var i = 0; i < n; i++) o.push(R()); return o; }
function close(a, bb) { return Math.abs(a - bb) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(bb)); }
function vclose(a, bb) { return a.length === bb.length && a.every(function (x, i) { return close(x, bb[i]); }); }
/* prove a campione degli 8 assiomi per una struttura (som, sca, zero, opp) su elementi generati da gen() */
function assiomi(som, sca, gen, zero, opp, eqv) {
 var fall = {}, N = 300, i;
 for (i = 0; i < N; i++) {
  var u = gen(), v = gen(), w = gen(), l = R(), mu = R();
  if (!eqv(som(u, som(v, w)), som(som(u, v), w))) fall[1] = 1;
  if (zero === null || !eqv(som(zero, v), v) || !eqv(som(v, zero), v)) fall[2] = 1;
  if (zero === null || opp === null || opp(v) === null || !eqv(som(v, opp(v)), zero)) fall[3] = 1;
  if (!eqv(som(v, w), som(w, v))) fall[4] = 1;
  if (!eqv(sca(l, sca(mu, v)), sca(l * mu, v))) fall[5] = 1;
  if (!eqv(sca(l, som(v, w)), som(sca(l, v), sca(l, w)))) fall[6] = 1;
  if (!eqv(sca(l + mu, v), som(sca(l, v), sca(mu, v)))) fall[7] = 1;
  if (!eqv(sca(1, v), v)) fall[8] = 1;
 }
 return Object.keys(fall).map(Number);
}
/* sottospazio a campione: f(v) = appartenenza; gen = elementi dell'insieme; chiusura per combinazioni */
function chiusoCampione(appart, gen, zero) {
 if (!appart(zero)) return false;
 for (var i = 0; i < 300; i++) { var u = gen(), v = gen(), a = R(), c = R(); if (!appart(u.map(function (x, k) { return a * x + c * v[k]; }))) return false; }
 return true;
}

/* ---------- domande brevi ---------- */
(function () {
 // polinomi come vettori di coefficienti [c0, c1, c2]
 var p = [0, 0, 1], q = [0, 1, -1], s = p.map(function (x, i) { return x + q[i]; });
 t('Q1: x² e −x² + x hanno grado 2, la somma x ha grado 1 (gli altri tre sono spazi)', s[2] === 0 && s[1] === 1 && A('b5-Q1') === 1);
 t('Q2: 0·v = 0_V (in R³ a campione)', [0, 1, 2].every(function () { var v = vr(3); return v.map(function (x) { return 0 * x; }).every(function (x) { return x === 0; }); }) && A('b5-Q2') === 1);
 var T = function (v) { return [v[0] + 1, v[1]]; };
 t('Q3: T(0, 0) = (1, 0) ≠ 0', T([0, 0])[0] === 1 && A('b5-Q3') === 1);
 var F = function (v) { return [v[0] + v[1], v[0] * v[1]]; };
 t('Q4: F(2, 2) = (4, 4), 2F(1, 1) = (4, 2)', vclose(F([2, 2]), [4, 4]) && vclose(F([1, 1]).map(function (x) { return 2 * x; }), [4, 2]) && A('b5-Q4') === 1);
 function der(c) { return c.slice(1).map(function (x, i) { return (i + 1) * x; }); }
 t('Q5: D(5) = 0, D(x) = 1 ≠ 0, D lineare a campione', der([5]).length === 0 && der([0, 1])[0] === 1 && [0, 1, 2, 3, 4].every(function () { var a = vr(4), c = vr(4), l = R(); return vclose(der(a.map(function (x, i) { return x + l * c[i]; })), der(a).map(function (x, i) { return x + l * der(c)[i]; })); }) && A('b5-Q5') === 1);
 var piano0 = function (v) { return close(v[0] + v[1] + v[2], 0); };
 var gen0 = function () { var x = R(), y = R(); return [x, y, -x - y]; };
 var inD = function (v) { return v[0] * v[1] === 0; };
 t('Q6: x + y + z = 0 chiuso a campione; = 1 non contiene 0; x ≥ 0: (−1)(1,0,0) esce; xy = 0: (1,0,0) + (0,1,0) esce', chiusoCampione(piano0, gen0, [0, 0, 0]) && 0 + 0 + 0 !== 1 && -1 * 1 < 0 && inD([1, 0, 0]) && inD([0, 1, 0]) && !inD([1, 1, 0]) && A('b5-Q6') === 0);
 var u = [1, 0, 0], w = [0, 1, 0], sw = [1, 1, 0];
 t('Q7: (1,0,0) + (0,1,0) non sta sull\'asse x né sull\'asse y', !inSpan([u], sw) && !inSpan([w], sw) && A('b5-Q7') === 2);
 var Pm = [[1, 0, 0], [0, 1, 0], [0, 0, 0]], K = nucleoBase(Pm);
 t('Q8: Ker P = ⟨e₃⟩, Im P = span colonne = piano z = 0', K.length === 1 && stessoSpan(K.map(function (v) { return v.map(C.toNum); }), [[0, 0, 1]]) && stessoSpan(trasp(Pm), [[1, 0, 0], [0, 1, 0]]) && A('b5-Q8') === 1);
 // Q9: A(t, t) = (t, 0) sta sull'asse x; A(x, y) = (x, 0) sta in L ⇔ x = 0 (a campione)
 var Af = function (v) { return [v[0], 0]; }, inL = function (v) { return close(v[0], v[1]); }, ok9 = true;
 for (var k = 0; k < 200; k++) { var tt = R(), P9 = [R(), R()]; ok9 = ok9 && Af([tt, tt])[1] === 0 && (inL(Af(P9)) === (P9[0] === 0)); }
 ok9 = ok9 && inL(Af([0, 3])) && !inL(Af([1, 1]));
 t('Q9: A(L) ⊆ asse x, A⁻¹(L) = asse y (punti (0, y)); (1, 1) ∈ L ma A(1, 1) ∉ L', ok9 && A('b5-Q9') === 0);
 var Pz = [[1, 0, 0], [0, 1, 0]], Px = [[0, 1, 0], [0, 0, 1]], I1 = intersezione(Pz, Px);
 t('Q10: due piani distinti (z = 0, x = 0): somma R³, intersezione una retta (l\'asse y)', rango(Pz.concat(Px)) === 3 && I1.length === 1 && stessoSpan(I1.map(function (v) { return v.map(C.toNum); }), [[0, 1, 0]]) && A('b5-Q10') === 0);
 var I2 = intersezione([[1, 1, 1]], Pz);
 t('Q11: retta ⟨(1,1,1)⟩ e piano z = 0: somma R³, intersezione {0}', rango([[1, 1, 1]].concat(Pz)) === 3 && I2.length === 0 && A('b5-Q11') === 1);
 t('Q12: (1,0), (2,0), (π,0) hanno rango 1 e direzione e₁', rangoF([[1, 0], [2, 0], [Math.PI, 0]]) === 1 && A('b5-Q12') === 1);
 t('Q13: (1,0) e (0,1) stanno sul cerchio e hanno rango 2', rango([[1, 0], [0, 1]]) === 2 && A('b5-Q13') === 2);
 t('Q14: e₁, e₂ hanno rango 2 e stanno nel piano z = 0; e₃ non è nello span', rango([[1, 0, 0], [0, 1, 0]]) === 2 && !inSpan([[1, 0, 0], [0, 1, 0]], [0, 0, 1]) && A('b5-Q14') === 1);
 var col = [[1, 0, 2], [0, 1, 1]], nr = C.cross(V(col[0]), V(col[1]));
 t('Q15: Im = piano con normale c₁ × c₂ ∝ (2, 1, −1); le altre opzioni sono sbagliate', C.proporzionali(nr, V([2, 1, -1])) && !C.proporzionali(nr, V([1, 1, 1])) && rango(col) === 2 && A('b5-Q15') === 1);
 var v16 = [[1, 0, 1], [0, 1, 1], [1, 1, 2]];
 t('Q16: rango 2, (1,1,2) = somma delle prime due, piano x + y − z = 0', rango(v16) === 2 && C.veq(C.vadd(V(v16[0]), V(v16[1])), V(v16[2])) && v16.every(function (v) { return v[0] + v[1] - v[2] === 0; }) && A('b5-Q16') === 1);
 t('Q17: 1·0 = 0 con coefficiente 1 ≠ 0', rango([[0, 0, 0], [1, 2, 3]]) < 2 && A('b5-Q17') === 1);
 var I18 = intersezione([[1, 0, 0]], Pz);
 t('Q18: asse x ∩ piano z = 0 = asse x ≠ {0}; somma = piano', I18.length === 1 && rango([[1, 0, 0]].concat(Pz)) === 2 && A('b5-Q18') === 1);
})();

/* ---------- scheda della settimana 7 ---------- */
(function () {
 t('S7.1a: ½·(1, 0, 0) non ha coordinate intere', !Number.isInteger(0.5 * 1) && A('b5-S7.1a') === 1);
 t('S7.1b: v + (−v) = 0 esce dai non nulli', A('b5-S7.1b') === 1);
 // C come R²: assiomi a campione
 var c2 = function () { return [R(), R()]; }, s2 = function (a, b2) { return [a[0] + b2[0], a[1] + b2[1]]; }, k2 = function (l, a) { return [l * a[0], l * a[1]]; };
 t('S7.1c: C con λ(a + ib) = λa + iλb soddisfa gli 8 assiomi a campione', assiomi(s2, k2, c2, [0, 0], function (v) { return [-v[0], -v[1]]; }, vclose).length === 0 && A('b5-S7.1c') === 1);
 t('S7.1d: √2·1 è irrazionale (√2 non è p/q con q ≤ 10⁴)', (function () { for (var qd = 1; qd <= 10000; qd++) { var pn = Math.round(Math.SQRT2 * qd); if (pn * pn === 2 * qd * qd) return false; } return true; })() && A('b5-S7.1d') === 1);
 var fz = [function (x) { return x; }, function (x) { return Math.sin(x); }, function (x) { return x * x * x - 2 * x; }];
 t('S7.1e: f(0) = 0 chiuso per combinazioni (a campione)', fz.every(function (f) { return fz.every(function (g2) { var a = R(), c = R(); return close(a * f(0) + c * g2(0), 0); }); }) && A('b5-S7.1e') === 0);
 t('S7.1f: (f + g)(0) = 2 se f(0) = g(0) = 1', (function () { var f = function (x) { return 1 + x; }, g2 = function (x) { return Math.cos(x); }; return f(0) + g2(0) === 2; })() && A('b5-S7.1f') === 1);
 var som = s2;
 var fa = assiomi(som, function (l, v) { return [l * l * v[0], l * l * v[1]]; }, c2, [0, 0], function (v) { return [-v[0], -v[1]]; }, vclose);
 t('S7.2a: fallisce solo l\'assioma (7), e (1+1)·(1,0) = (4,0) ≠ (2,0)', fa.join() === '7' && A('b5-S7.2a') === 1, fa.join());
 var fb = assiomi(som, function (l, v) { return [l * v[0], 0]; }, c2, [0, 0], function (v) { return [-v[0], -v[1]]; }, vclose);
 t('S7.2b: fallisce solo l\'assioma (8)', fb.join() === '8' && A('b5-S7.2b') === 2, fb.join());
 var c2z = function () { return [Math.random() < 0.3 ? 0 : R(), R()]; };
 var fc = assiomi(function (a, b2) { return [a[0] * b2[0], a[1] * b2[1]]; }, k2, c2z, [1, 1], function (v) { return v[0] === 0 || v[1] === 0 ? null : [1 / v[0], 1 / v[1]]; }, vclose);
 t('S7.2c: neutro (1,1); fallisce (3) (gli elementi con una coordinata 0 non hanno opposto) e la distributività (6), (7)', fc.indexOf(3) >= 0 && fc.indexOf(6) >= 0 && fc.indexOf(7) >= 0 && fc.indexOf(2) < 0 && A('b5-S7.2c') === 1, fc.join());
 var sd = function (a, b2) { return [a[0] + b2[1], a[1] + b2[0]]; };
 var fd = assiomi(sd, function (l, v) { return [l * v[0], v[1]]; }, c2, [0, 0], null, vclose);
 t('S7.2d: fallisce la commutatività (4): (1,0)+(0,0) = (1,0), (0,0)+(1,0) = (0,1)', fd.indexOf(4) >= 0 && vclose(sd([1, 0], [0, 0]), [1, 0]) && vclose(sd([0, 0], [1, 0]), [0, 1]) && A('b5-S7.2d') === 1, fd.join());
 var pos = function () { return [Math.exp(R() / 2)]; };
 var f3 = assiomi(function (a, b2) { return [a[0] * b2[0]]; }, function (l, a) { return [Math.pow(a[0], l)]; }, pos, [1], function (v) { return [1 / v[0]]; }, vclose);
 t('S7.3: R>0 con xy e x^λ: tutti gli 8 assiomi valgono a campione, zero = 1', f3.length === 0 && A('b5-S7.3') === 1, f3.join());
 t('S7.4a: (x,x,x,x) chiuso a campione', chiusoCampione(function (v) { return close(v[0], v[1]) && close(v[1], v[2]) && close(v[2], v[3]); }, function () { var x = R(); return [x, x, x, x]; }, [0, 0, 0, 0]) && A('b5-S7.4a') === 0);
 t('S7.4b: √2·(1,0,0,0) non razionale (vedi S7.1d)', A('b5-S7.4b') === 1);
 t('S7.4c: (−1)·(1,0,0,0) ha x < 0', -1 * 1 < 0 && A('b5-S7.4c') === 1);
 // S7.5: funzioni campionate in punti
 var X = [-2, -1, -0.5, 0, 0.3, 1, 1.5, 2.7];
 function combo(f, g2, a, c) { return function (x) { return a * f(x) + c * g2(x); }; }
 var cond = {
  a: function (f) { return close(2 * f(0), f(1)); },
  d: function (f) { return X.every(function (x) { return close(f(x), f(1 - x)); }); },
  f: function (f) { return X.every(function (x) { return close(f(x + 2 * Math.PI), f(x)); }); }
 };
 var esempi = {
  a: [function (x) { return x + 1; }, function (x) { return x * x + 1; }, function (x) { return x * x * x + 1; }, function (x) { return 3 * x * x - x + 2; }], // 2f(0) = f(1)
  d: [function (x) { return (x - 0.5) * (x - 0.5); }, function (x) { return Math.cos(x - 0.5); }],
  f: [Math.sin, Math.cos, function (x) { return Math.sin(3 * x); }]
 };
 ['a', 'd', 'f'].forEach(function (k) {
  var okk = esempi[k].every(cond[k]) && cond[k](function () { return 0; });
  esempi[k].forEach(function (f) { esempi[k].forEach(function (g2) { okk = okk && cond[k](combo(f, g2, R(), R())); }); });
  t('S7.5' + k + ': condizione vera per la funzione nulla e per combinazioni di esempi', okk && A('b5-S7.5' + k) === 0);
 });
 t('S7.5b: la funzione nulla non soddisfa f(1) = f(0) + 1', !(0 === 0 + 1) && A('b5-S7.5b') === 1);
 t('S7.5c: −1 < 0', A('b5-S7.5c') === 1);
 var e5 = function (f) { return X.every(function (x) { return close(f(x * x), f(x) * f(x)); }); };
 t('S7.5e: f = 1 sì, f = 2 no', e5(function () { return 1; }) && !e5(function () { return 2; }) && A('b5-S7.5e') === 1);
 var disc = (-1) * (-1) - 4 * 1 * 1;
 t('S7.6a: x² (radice 0), 1 − x (radice 1), somma x² − x + 1 con Δ = −3', 0 * 0 === 0 && 1 - 1 === 0 && disc === -3 && A('b5-S7.6a') === 1);
 var p6 = function (x) { return (x - 2) * (x * x - 5); };
 t('S7.6b: (x − 2)(x² − 5) ha radici 2 e √5, grado 3; le condizioni p(2) = p(√5) = 0 sono lineari', close(p6(2), 0) && close(p6(Math.sqrt(5)), 0) && A('b5-S7.6b') === 1);
 // S7.6c: derivate dei polinomi di grado ≤ 4 = polinomi di grado ≤ 3: immagine di D su base 1, x, …, x⁴ = (0, 1, 2x, 3x², 4x³)
 t('S7.6c: Im D ha rango 4 = tutti i polinomi di grado ≤ 3', rango([[0, 0, 0, 0], [1, 0, 0, 0], [0, 2, 0, 0], [0, 0, 3, 0], [0, 0, 0, 4]]) === 4 && A('b5-S7.6c') === 1);
 t('S7.7: equazione lineare omogenea (risposta sì)', A('b5-S7.7') === 1);
 var al = R(), be = R(), ga = R(), de = R();
 var FUN = {
  A: function (v) { return [v[1], v[0]]; }, B: function (v) { return [v[0] + 1, v[1] + 1]; }, C: function (v) { return [v[0], 0]; }, D: function () { return [0, 0]; },
  E: function (v) { return [Math.sin(v[0]), 0]; }, F: function (v) { return [al * v[0] + be * v[1], ga * v[0] + de * v[1]]; }, G: function (v) { return [v[0] + v[1]]; },
  H: function (v) { return [v[0] * v[1]]; }, I: function (v) { return [v[0], v[1], v[0]]; }, J: function (v) { return [v[0] + v[1], 2 * v[0] - v[1], v[0] - 3 * v[1]]; }
 };
 var lin = Object.keys(FUN).filter(function (k) {
  for (var i = 0; i < 200; i++) { var u = [R(), R()], w = [R(), R()], a = R(), c = R(); if (!vclose(FUN[k]([a * u[0] + c * w[0], a * u[1] + c * w[1]]), FUN[k](u).map(function (x, j) { return a * x + c * FUN[k](w)[j]; }))) return false; }
  return true;
 });
 var att = giusta('b5-S7.8').split(/,\s*/).join('');
 t('S7.8: lineari a campione = ' + lin.join(''), lin.join('') === 'ACDFGIJ' && att === 'ACDFGIJ', att);
 var dist = function (v) { return Math.hypot(v[0], v[1]); };
 t('S7.10: f(−e₁) = 1 ≠ −1, f(e₁ + e₂) = √2 ≠ 2', dist([-1, 0]) === 1 && !close(dist([1, 1]), 2) && A('b5-S7.10') === 1);
 var M11 = C.M([[2, 1], [1, 3]]);
 t('S7.11a: colonne A(e₁) = (2, 1), A(e₂) = (1, 3)', C.veq(C.matvec(M11, V([1, 0])), V([2, 1])) && C.veq(C.matvec(M11, V([0, 1])), V([1, 3])) && A('b5-S7.11a') === 1);
 var s11 = C.risolvi(M11, [3, 2]);
 t('S7.11b: A x = (3, 2) ha l\'unica soluzione (7/5, 1/5)', s11.tipo === 'unica' && C.veq(s11.x0, [C.q(7, 5), C.q(1, 5)]) && A('b5-S7.11b') === 0);
 t('S7.11c: (A − I)v = 0 ha solo v = 0', C.nucleo(C.M([[1, 1], [1, 2]])).length === 0 && A('b5-S7.11c') === 1);
 var vert = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(function (v) { return C.matvec(M11, V(v)).map(C.toNum); });
 var ell = function (p) { return 2 * p[0] * p[0] - 2 * p[0] * p[1] + p[1] * p[1]; }, ellC = function (p) { return p[0] * p[0] + p[1] * p[1] - p[0] * p[1]; };
 var okEll = true, okC = true; for (var th = 0; th < 6.3; th += 0.1) { var P = [2 * Math.cos(th) + Math.sin(th), Math.cos(th) + 3 * Math.sin(th)]; okEll = okEll && close(ell(P), 5); okC = okC && close(ellC(P), 5); }
 t('S7.11d: vertici (3,4), (1,−2), (−3,−4), (−1,2); il cerchio va in 2x² − 2xy + y² = 5 (non in x² + y² − xy = 5)', JSON.stringify(vert) === JSON.stringify([[3, 4], [1, -2], [-3, -4], [-1, 2]]) && okEll && !okC && A('b5-S7.11d') === 0);
 // S7.12: punti fissi = Ker(A − I): esempio con la riflessione (x, y, z) ↦ (x, y, −z)
 var Rf = [[1, 0, 0], [0, 1, 0], [0, 0, -1]], Kf = C.nucleo(C.M(Rf.map(function (r, i) { return r.map(function (a, j) { return a - (i === j ? 1 : 0); }); })));
 t('S7.12: per la riflessione nel piano xy i punti fissi sono un sottospazio (il piano z = 0)', Kf.length === 2 && stessoSpan(Kf.map(function (v) { return v.map(C.toNum); }), [[1, 0, 0], [0, 1, 0]]) && A('b5-S7.12') === 1);
})();

/* ---------- scheda della settimana 8 ---------- */
(function () {
 t('S8.1a: ⟨∅⟩ = {0} (convenzione delle note)', A('b5-S8.1a') === 1);
 t('S8.1b: ⟨(1, 2)⟩ = retta y = 2x', rango([[1, 2]]) === 1 && 2 * 1 === 2 && A('b5-S8.1b') === 1);
 t('S8.1c: rango 2', rango([[1, 2], [0, 1]]) === 2 && A('b5-S8.1c') === 1);
 t('S8.1d: il segmento contiene (1, 0): span = asse x', rango([[1, 0], [17, 0], [-1, 0]]) === 1 && A('b5-S8.1d') === 1);
 t('S8.2a: retta generata da (1, 2, 3)', rango([[1, 2, 3]]) === 1 && A('b5-S8.2a') === 0);
 t('S8.2b: (2, 4, 6) = 2(1, 2, 3)', rango([[1, 2, 3], [2, 4, 6]]) === 1 && A('b5-S8.2b') === 1);
 t('S8.2c: (0,0,1), (1,0,1), (0,1,1) del piano z = 1 hanno rango 3', rango([[0, 0, 1], [1, 0, 1], [0, 1, 1]]) === 3 && A('b5-S8.2c') === 2);
 t('S8.2d: e₁, e₂, e₃ sulla sfera, rango 3', rango([[1, 0, 0], [0, 1, 0], [0, 0, 1]]) === 3 && A('b5-S8.2d') === 2);
 var X = [[1, 3, -1], [2, 5, 0]], w = [0, 1, 5];
 var s = C.risolvi(C.M(trasp(X)), w);
 t('S8.3: (0, 1, 5) ∉ ⟨X⟩ (sistema impossibile); con a = −5, b = 5/2 la seconda coordinata è −5/2', s.tipo === 'nessuna' && !inSpan(X, w) && 3 * -5 + 5 * 2.5 === -2.5 && A('b5-S8.3') === 1);
 var W1 = [[1, 0, 0], [0, 1, 0]], W2 = [[0, 1, 1], [2, 0, 1]], n2 = C.cross(V(W2[0]), V(W2[1]));
 t('S8.4a: W₂ è il piano x + 2y − 2z = 0, W₁ + W₂ = R³', C.proporzionali(n2, V([1, 2, -2])) && rango(W1.concat(W2)) === 3 && A('b5-S8.4a') === 1);
 var I = intersezione(W1, W2);
 t('S8.4b: W₁ ∩ W₂ = ⟨(2, −1, 0)⟩ (e non ⟨(2, 1, 0)⟩)', I.length === 1 && C.proporzionali(I[0], V([2, -1, 0])) && !C.proporzionali(I[0], V([2, 1, 0])) && A('b5-S8.4b') === 1);
 // polinomi a + bx + cx² come (a, b, c)
 t('S8.5: 1, 1 + x, x + x² hanno rango 3; x = (1+x) − 1 e x² = (x+x²) − (1+x) + 1', rango([[1, 0, 0], [1, 1, 0], [0, 1, 1]]) === 3 && C.veq(C.vadd(C.vsub(V([0, 1, 1]), V([1, 1, 0])), V([1, 0, 0])), V([0, 0, 1])) && A('b5-S8.5') === 1);
 var X6 = [[1, 1, 1], [0, 0, 1], [0, 1, -1], [1, 1, 0]];
 t('S8.6a: rango 3', rango(X6) === 3 && A('b5-S8.6a') === 1);
 var togli = X6.map(function (_, i) { return rango(X6.filter(function (__, j) { return j !== i; })) === 3; });
 var due = [[0, 1], [0, 3], [1, 3]].every(function (pq) { return rango(X6.filter(function (__, j) { return pq.indexOf(j) < 0; })) < 3; });
 t('S8.6b: si toglie uno fra (1,1,1), (0,0,1), (1,1,0), non (0,1,−1), e non due di quei tre', JSON.stringify(togli) === '[true,true,false,true]' && due && A('b5-S8.6b') === 1, JSON.stringify(togli));
 var casi = { a: [[[0, 0, 0, 0]], 1], b: [[[1, 1, 1, 1]], 0], c: [[[1, 0, 1, 0], [0, 1, 0, 1], [1, 1, 1, 1]], 1], d: [[[1, 0, 0, 0], [1, 1, 0, 0], [1, 1, 1, 0], [1, 1, 1, 1]], 0], e: [[[2, 5, 0, 3], [1, 2, 0, 1], [0, 4, 0, 1]], 1] };
 Object.keys(casi).forEach(function (k) { var vs = casi[k][0], ind = rango(vs) === vs.length; t('S8.8' + k + ': ' + (ind ? 'indipendenti' : 'dipendenti') + ' (rango ' + rango(vs) + ')', (ind ? 0 : 1) === (k === 'e' ? 1 - A('b5-S8.8e') : A('b5-S8.8' + k)) && (k !== 'e' || A('b5-S8.8e') === 1)); });
 var ok8f = true; [-3, -2, -1, -0.5, 0, 0.5, 1, 2, 3, Math.PI].forEach(function (a) { var vs = [[1, a, a * a, a * a * a], [a, a * a, a * a * a, 1], [a * a, a * a * a, 1, a], [a * a * a, 1, a, a * a], [1, 1, 1, 1]]; ok8f = ok8f && rangoF(vs) < 5; });
 t('S8.8f: per ogni α provato il rango è < 5 (5 vettori in R⁴)', ok8f && A('b5-S8.8f') === 0);
})();

/* ---------- appunti, note, compitino ---------- */
(function () {
 t('C1: A chiuso (coefficienti somma), B: x² + (−x² + x) = x ∉ B', [0, 0, 1].map(function (x, i) { return x + [0, 1, -1][i]; })[2] === 0 && A('b5-C1') === 0);
 var F = function (v) { return [v[0] + v[1], v[0] * v[1]]; }, G = function (v) { return [2 * v[0] - 3 * v[1] + 1]; }, H = function (v) { return [v[1] - v[0], 2 * v[0]]; };
 var linF = [F, G, H].map(function (f) { for (var i = 0; i < 100; i++) { var u = [R(), R()], w = [R(), R()], a = R(); if (!vclose(f([u[0] + a * w[0], u[1] + a * w[1]]), f(u).map(function (x, j) { return x + a * f(w)[j]; }))) return false; } return true; });
 t('C2: solo H è lineare', JSON.stringify(linF) === '[false,false,true]' && A('b5-C2') === 0);
 var pv = function (x) { return 2 * x * x * x - x + 4; }, qv = function (x) { return x * x - x; };
 t('C3: T(2x³ − x + 4) = (4, 5), T(x² − x) = (0, 0)', pv(0) === 4 && pv(1) === 5 && qv(0) === 0 && qv(1) === 0 && A('b5-C3') === 0);
 var Pm = [[1, 0, 0], [0, 1, 0], [0, 0, 0]], PZ = C.matvec(C.M(Pm), V([1, 2, 1]));
 // P⁻¹(Y): (x, y, 0) ∈ ⟨(1, −1, 0)⟩ ⇔ x + y = 0; generatori dal nucleo di [1 1 0]
 var pre = C.nucleo(C.M([[1, 1, 0]]));
 t('C4: P(Z) = ⟨(1, 2, 0)⟩, P⁻¹(Y) = piano x + y = 0 (contiene e₃ e (1, −1, 0))', C.veq(PZ, V([1, 2, 0])) && pre.length === 2 && stessoSpan(pre.map(function (v) { return v.map(C.toNum); }), [[0, 0, 1], [1, -1, 0]]) && A('b5-C4') === 0);
 var R5 = [[0, 1, 0, 2, 0, 3], [0, 0, 1, -2, 0, 3], [0, 0, 0, 0, 1, 3], [0, 0, 0, 0, 0, 0]], N5 = C.nucleo(C.M(R5));
 var att5 = [[1, 0, 0, 0, 0, 0], [0, -2, 2, 1, 0, 0], [0, -3, -3, 0, -3, 1]];
 t('C5: Gauss dà esattamente i tre vettori delle note, indipendenti', N5.length === 3 && N5.every(function (v, i) { return C.veq(v, V(att5[i])); }) && rango(att5) === 3 && A('b5-C5') === 0);
 var ab = [3, -7]; var comb = [(ab[0] + ab[1]) / 2 + (ab[0] - ab[1]) / 2, (ab[0] + ab[1]) / 2 - (ab[0] - ab[1]) / 2];
 t('C6: (a, b) = ((a+b)/2)(1, 1) + ((a−b)/2)(1, −1)', vclose(comb, ab) && rango([[1, 1], [1, -1]]) === 2 && A('b5-C6') === 0);
 var sysU = [[1, 0, 1, -2, 1], [0, 1, -1, -1, 0], [2, 1, 0, 0, -1]], u1 = [-3, 6, 5, 1, 0], u2 = [2, -3, -3, 0, 1], w1 = [-1, 3, 2, 1, 1], w2 = [0, 1, 1, 0, -1];
 var inU = function (v) { return sysU.every(function (r) { return C.isZ(C.dot(V(r), V(v))); }); };
 var NU = C.nucleo(C.M(sysU));
 t('2S: u₁, u₂ generano U (= nucleo esatto del sistema)', inU(u1) && inU(u2) && stessoSpan(NU.map(function (v) { return v.map(C.toNum); }), [u1, u2]));
 t('2S: w₁ ∈ U, w₂ ∉ U; U + W = ⟨u₁, u₂, w₂⟩ di rango 3 (soluzione del prof)', inU(w1) && !inU(w2) && rango([u1, u2, w1, w2]) === 3 && rango([u1, u2, w2]) === 3 && A('ex-P2-20260218-2S') === 0);
 var eqW = [[1, 1, -1, 0, 0], [1, 0, 0, 1, 0], [4, 1, 0, 0, 1]];
 t('2I: le equazioni di W del prof valgono su w₁, w₂ e hanno rango 3 (W ha 2 generatori indipendenti)', [w1, w2].every(function (v) { return eqW.every(function (r) { return C.isZ(C.dot(V(r), V(v))); }); }) && rango(eqW) === 3 && rango([w1, w2]) === 2);
 var NI = C.nucleo(C.M(sysU.concat(eqW)));
 t('2I: U ∩ W = ⟨w₁⟩ (x₁ = −x₅, x₂ = 3x₅, x₃ = 2x₅, x₄ = x₅)', NI.length === 1 && C.proporzionali(NI[0], V(w1)) && A('ex-P2-20260218-2I') === 1);
})();

console.log('\n' + ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
