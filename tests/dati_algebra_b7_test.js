/* Test dei dati del Blocco 7 di Algebra (materie/algebra/b7/dati.js).
 * Ogni risposta è ricontrollata qui in modo indipendente: prodotti di matrici scritti qui (riga per colonna, in frazioni
 * esatte e in parallelo in virgola mobile), inverse verificate moltiplicando (a·a⁻¹ = a⁻¹·a = I) e ricalcolate con un Gauss–Jordan
 * scritto qui; matrici di cambiamento di base controllate in due modi (b⁻¹·a·b e coordinate di A(fⱼ) nella base F, ricombinando);
 * la matrice con α e β controllata su molti valori razionali; i numeri con √2 in Q(√2) esatto; le potenze A¹⁰¹, A¹⁰⁰¹, M¹⁰⁰ con
 * BigInt (quadrati ripetuti) e confrontate con le formule; le opzioni sbagliate degli esercizi "trova a, b" sono davvero sbagliate. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/algebra/materia.js');
require('../materie/algebra/b7/dati.js');
var C = require('../materie/algebra/core/esatto.js'), ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var m = SITO.byMateria.algebra, b = m.blocchi.filter(function (x) { return x.id === 'b7'; })[0], Qz = b.quesiti;
var err = SITO.controlla();
t('controlli di coerenza del registro: nessun errore', err.length === 0, err.join(' | '));
t('opzioni con prefisso "a) ", "b) " …', Object.keys(Qz).every(function (id) { return Qz[id].o.every(function (o, i) { return o.indexOf('abcd'[i] + ') ') === 0; }); }));
t('voci ra/d con testo, q/p/ex con quesito', b.voci.every(function (v) { return (v.typ === 'ra' || v.typ === 'd') ? !!b.testi[v.id] && !Qz[v.id] : !!Qz[v.id]; }));
t('nessun quesito o testo senza voce', Object.keys(Qz).concat(Object.keys(b.testi)).every(function (id) { return b.voci.some(function (v) { return v.id === id; }); }));
t('id nel formato del blocco', b.voci.every(function (v) { return /^(b7-(RA\d+|Q\d+|S11\.\d+[a-d]?|C\d|M\d+\.\d+[a-d]?|D\d+)|ex-P2-20260218-1d|ex-C-20260914-2c|ex-C-20260701-1a)$/.test(v.id); }));
t('nessuna risposta incerta', Object.keys(Qz).every(function (id) { return Qz[id].a !== null && Qz[id].a < Qz[id].o.length; }));
t('ogni unità ha almeno una voce e un recupero attivo', b.dispense[0].unita.every(function (u) { return b.voci.some(function (v) { return v.u === u.id && v.typ === 'ra'; }); }));
t('id delle unità d11-1 … d11-6', b.dispense.length === 1 && b.dispense[0].id === 'd11' && b.dispense[0].unita.map(function (u) { return u.id; }).join() === 'd11-1,d11-2,d11-3,d11-4,d11-5,d11-6');
var idAltri = {};
m.blocchi.filter(function (x) { return x.id !== 'b7'; }).forEach(function (bb) { bb.voci.forEach(function (v) { idAltri[v.id] = 1; }); bb.dispense.forEach(function (d) { idAltri[d.id] = 1; d.unita.forEach(function (u) { idAltri[u.id] = 1; }); }); });
t('nessun id ripetuto rispetto agli altri blocchi di algebra', b.voci.every(function (v) { return !idAltri[v.id]; }) && !idAltri.d11 && b.dispense[0].unita.every(function (u) { return !idAltri[u.id]; }));
t('risposte giuste distribuite su tutte le lettere', [0, 1, 2, 3].every(function (k) { return Object.keys(Qz).some(function (id) { return Qz[id].a === k; }); }));
t('il blocco 7 è nel piano della materia', m.piano.some(function (p) { return p[0] === 7; }));
function A(id) { return Qz[id].a; }
function giusta(id) { var q = Qz[id]; return q.o[q.a].slice(3); }

/* ---------- strumenti indipendenti ---------- */
var Q = C.Q;
function M(r) { return r.map(function (x) { return x.map(Q); }); }
function I(n) { var o = []; for (var i = 0; i < n; i++) { o.push([]); for (var j = 0; j < n; j++) o[i].push(Q(i === j ? 1 : 0)); } return o; }
function prod(a, bb) { // riga per colonna, scritto qui
 if (a[0].length !== bb.length) return null;
 var o = []; for (var i = 0; i < a.length; i++) { o.push([]); for (var k = 0; k < bb[0].length; k++) { var s = Q(0); for (var j = 0; j < bb.length; j++) s = C.add(s, C.mul(a[i][j], bb[j][k])); o[i].push(s); } }
 // controllo in virgola mobile
 for (i = 0; i < a.length; i++) for (k = 0; k < bb[0].length; k++) { var f = 0; for (j = 0; j < bb.length; j++) f += C.toNum(a[i][j]) * C.toNum(bb[j][k]); if (Math.abs(f - C.toNum(o[i][k])) > 1e-6 * (1 + Math.abs(f))) throw new Error('prodotto: esatto e virgola mobile diversi'); }
 return o;
}
function meq(a, bb) { return !!a && !!bb && a.length === bb.length && a.every(function (r, i) { return r.length === bb[i].length && r.every(function (x, j) { return C.eq(x, Q(bb[i][j])); }); }); }
function msc(k, a) { return a.map(function (r) { return r.map(function (x) { return C.mul(Q(k), x); }); }); }
function madd(a, bb) { return a.map(function (r, i) { return r.map(function (x, j) { return C.add(x, bb[i][j]); }); }); }
function msub(a, bb) { return a.map(function (r, i) { return r.map(function (x, j) { return C.sub(x, bb[i][j]); }); }); }
function nulla(a) { return a.every(function (r) { return r.every(C.isZ); }); }
function inversa(a) { // Gauss–Jordan scritto qui, con pivot = primo non nullo
 var n = a.length, X = a.map(function (r, i) { return r.concat(I(n)[i]); });
 for (var c = 0; c < n; c++) {
  var p = -1; for (var i = c; i < n; i++) if (!C.isZ(X[i][c])) { p = i; break; } if (p < 0) return null;
  var tmp = X[p]; X[p] = X[c]; X[c] = tmp; var pv = X[c][c]; X[c] = X[c].map(function (x) { return C.div(x, pv); });
  for (i = 0; i < n; i++) if (i !== c) { var f = X[i][c]; X[i] = X[i].map(function (x, j) { return C.sub(x, C.mul(f, X[c][j])); }); }
 }
 var inv = X.map(function (r) { return r.slice(n); });
 if (!meq(prod(a, inv), I(n)) || !meq(prod(inv, a), I(n))) throw new Error('inversa sbagliata');
 return inv;
}
function inversaDi(a, cand) { return meq(prod(a, cand), I(a.length)) && meq(prod(cand, a), I(a.length)); }
function trasp(a) { return a[0].map(function (_, j) { return a.map(function (r) { return r[j]; }); }); }
function colonne(vs) { return trasp(M(vs)); } // vettori → matrice con i vettori in colonna
function coord(base, v) { var x = prod(inversa(colonne(base)), trasp([v.map(Q)])).map(function (r) { return r[0]; }); // ricombino
 var w = base[0].map(function (_, i) { return base.reduce(function (s, e, j) { return C.add(s, C.mul(x[j], Q(e[i]))); }, Q(0)); });
 if (!w.every(function (y, i) { return C.eq(y, Q(v[i])); })) throw new Error('coordinate'); return x; }
/* m_F,E(A) calcolata come nella definizione: colonna j = coordinate di A(eⱼ) in F */
function matBasi(a, E, F) { var cols = E.map(function (e) { var w = prod(a, trasp([e.map(Q)])).map(function (r) { return r[0]; }); return coord(F, w); }); return trasp(cols); }
function rango(a) { return C.rank(a); }
function pot(a, n) { // potenza con quadrati ripetuti
 var r = I(a.length), x = a; while (n > 0) { if (n & 1) r = prod(r, x); x = prod(x, x); n >>= 1; } return r;
}
/* le matrici scritte nel testo dell'opzione: "[[1, 2], [3, 4]]" → array */
function leggi(s) { return JSON.parse(s.replace(/−/g, '-').replace(/(\d+)\/(\d+)/g, '"$1/$2"')).map(function (r) { return r.map(function (x) { return Q(String(x)); }); }); }
function matriciIn(txt) { var out = [], re = /\[\[[^\]]*\](?:, \[[^\]]*\])*\]/g, mm; while ((mm = re.exec(txt))) out.push(leggi(mm[0])); return out; }

/* ---------- domande brevi ---------- */
t('Q1: [[1, 2], [0, 1]]·(3, −1) = (1, −1)', A('b7-Q1') === 1 && meq(prod(M([[1, 2], [0, 1]]), M([[3], [-1]])), [[1], [-1]]));
t('Q2: una matrice 3 × 2 va da uno spazio di dim 2 a uno di dim 3 (prodotto 3×2 · 2×1 = 3×1)', A('b7-Q2') === 1 && prod(M([[1, 0], [0, 1], [1, 1]]), M([[1], [2]])).length === 3);
(function () { // Q3: base di Hom = matrici elementari 4 × 3: contarle e controllare che siano indipendenti
 var vs = []; for (var i = 0; i < 4; i++) for (var j = 0; j < 3; j++) { var v = []; for (var k = 0; k < 12; k++) v.push(k === i * 3 + j ? 1 : 0); vs.push(v); }
 t('Q3: dim Hom(R≤2[x], M₂ₓ₂) = 3·4 = 12', A('b7-Q3') === 2 && rango(M(vs)) === 12 && /12/.test(giusta('b7-Q3')));
})();
t('Q4: 2·[[1,0],[2,1]] − [[0,1],[1,1]] = [[2,−1],[3,1]]', A('b7-Q4') === 0 && meq(msub(msc(2, M([[1, 0], [2, 1]])), M([[0, 1], [1, 1]])), [[2, -1], [3, 1]]));
(function () { var a = M([[1, 2, 3], [4, 5, 6]]), bb = M([[1, 0, 0, 1], [0, 1, 0, 1], [0, 0, 1, 1]]), p = prod(a, bb);
 t('Q5: (2×3)(3×4) = 2×4, (3×4)(2×3) non definita', A('b7-Q5') === 3 && p.length === 2 && p[0].length === 4 && prod(bb, a) === null); })();
(function () { var p = prod(M([[1, 2, 0], [-1, 3, 1]]), M([[2, 1], [0, -1], [4, 2]]));
 t('Q6: entrata (2, 1) di ab = 2 (ab = [[2, −1], [2, −2]])', A('b7-Q6') === 1 && meq(p, [[2, -1], [2, -2]]) && C.eq(p[1][0], 2)); })();
(function () { var a = M([[1, 2], [3, 4]]), s = M([[0, 1], [1, 0]]);
 t('Q7: ab = [[2, 1], [4, 3]] (colonne scambiate), ba = [[3, 4], [1, 2]] (righe scambiate)', A('b7-Q7') === 2 && meq(prod(a, s), [[2, 1], [4, 3]]) && meq(prod(s, a), [[3, 4], [1, 2]]) && meq(matriciIn(giusta('b7-Q7'))[0], [[2, 1], [4, 3]])); })();
(function () { var a = M([[1, 0], [0, 0]]), bb = M([[0, 1], [0, 0]]);
 t('Q8: ab = b, ba = 0', A('b7-Q8') === 0 && meq(prod(a, bb), bb) && nulla(prod(bb, a))); })();
(function () { // Q9: composizione = prodotto, controllata su vettori: A(B(x)) = (ab)x
 var a = M([[1, 2, 0], [0, 1, -1]]), bb = M([[1, 0], [2, 1], [0, 3]]), okk = true;
 for (var k = 0; k < 20; k++) { var x = M([[k - 7], [3 - 2 * k]]); if (!meq(prod(a, prod(bb, x)), prod(prod(a, bb), x))) okk = false; }
 t('Q9: A ∘ B ha matrice ab (2 × 2): A(B(x)) = (ab)x su 20 vettori', A('b7-Q9') === 1 && okk && prod(a, bb).length === 2 && prod(a, bb)[0].length === 2);
})();
t('Q10: rotazione di 90° al quadrato = −I', A('b7-Q10') === 3 && meq(prod(M([[0, -1], [1, 0]]), M([[0, -1], [1, 0]])), [[-1, 0], [0, -1]]));
t('Q11: [[2, 1], [5, 3]]⁻¹ = [[3, −1], [−5, 2]]; le altre opzioni non sono inverse', A('b7-Q11') === 0 && meq(inversa(M([[2, 1], [5, 3]])), [[3, -1], [-5, 2]]) &&
 Qz['b7-Q11'].o.every(function (o, i) { return i === 0 || !inversaDi(M([[2, 1], [5, 3]]), matriciIn(o)[0]); }));
(function () { var okk = true; for (var k = 0; k < 30; k++) { var a = M([[k % 5 + 1, 1], [2, 3]]), bb = M([[1, k % 3], [k % 4 - 2, 5]]); if (C.isZ(C.sub(C.mul(a[0][0], a[1][1]), C.mul(a[0][1], a[1][0]))) || C.isZ(C.sub(C.mul(bb[0][0], bb[1][1]), C.mul(bb[0][1], bb[1][0])))) continue; if (!meq(inversa(prod(a, bb)), prod(inversa(bb), inversa(a)))) okk = false; }
 t('Q12: (ab)⁻¹ = b⁻¹a⁻¹ su esempi (e in generale ≠ a⁻¹b⁻¹)', A('b7-Q12') === 1 && okk && !meq(inversa(prod(M([[1, 1], [0, 1]]), M([[1, 0], [1, 1]]))), prod(inversa(M([[1, 1], [0, 1]])), inversa(M([[1, 0], [1, 1]]))))); })();
t('Q13: [[1, 1], [0, 1]]⁻¹ = [[1, −1], [0, 1]]', A('b7-Q13') === 2 && meq(inversa(M([[1, 1], [0, 1]])), [[1, -1], [0, 1]]));
(function () { // Q14: T₂₁(−3) = I − 3E₂₁ applicata a una matrice qualunque
 var T = madd(I(3), msc(-3, M([[0, 0, 0], [1, 0, 0], [0, 0, 0]]))), a = M([[1, 2, 3], [4, 5, 6], [7, 8, 10]]), r = prod(T, a);
 t('Q14: T₂₁(−3)·a: L₂ ↦ L₂ − 3L₁, L₁ e L₃ uguali', A('b7-Q14') === 2 && meq([r[1]], [[1, -1, -3]]) && meq([r[0], r[2]], [[1, 2, 3], [7, 8, 10]]));
})();
(function () { var S = madd(msub(msub(I(3), M([[1, 0, 0], [0, 0, 0], [0, 0, 0]])), M([[0, 0, 0], [0, 0, 0], [0, 0, 1]])), M([[0, 0, 1], [0, 0, 0], [1, 0, 0]])), a = M([[1, 2], [3, 4], [5, 6]]);
 t('Q15: S₁₃ = [[0,0,1],[0,1,0],[1,0,0]] scambia le righe 1 e 3; le altre opzioni no', A('b7-Q15') === 0 && meq(S, [[0, 0, 1], [0, 1, 0], [1, 0, 0]]) && meq(prod(S, a), [[5, 6], [3, 4], [1, 2]]) &&
  Qz['b7-Q15'].o.every(function (o, i) { return i === 0 || !meq(prod(matriciIn(o)[0], a), [[5, 6], [3, 4], [1, 2]]); })); })();
t('Q16: [[1, 2], [2, 4]] ha rango 1, nessuna inversa; [[−2, 1], [1, 0]] non lo è', A('b7-Q16') === 1 && inversa(M([[1, 2], [2, 4]])) === null && rango(M([[1, 2], [2, 4]])) === 1 && !inversaDi(M([[1, 2], [2, 4]]), M([[-2, 1], [1, 0]])));
(function () { var T = madd(I(2), msc(Q('-1/2'), M([[0, 0], [0, 1]]))); t('Q17: T₂₂(−1/2) dimezza la riga 2 (λ + 1 = 1/2)', A('b7-Q17') === 1 && meq(prod(T, M([[2, 4], [6, 8]])), [[2, 4], [3, 4]])); })();
t('Q18: coordinate di (1, 2) in ((2, 1), (1, 1)) = (−1, 3); b⁻¹ = [[1, −1], [−1, 2]]', A('b7-Q18') === 2 && meq([coord([[2, 1], [1, 1]], [1, 2])], [[-1, 3]]) && meq(inversa(colonne([[2, 1], [1, 1]])), [[1, -1], [-1, 2]]));
(function () { // Q19: [x]_E = b [x]_F con b = vettori di F in colonna (E qualunque, qui non canonica)
 var E = [[1, 1], [0, 1]], F = [[2, 3], [1, -1]], bb = trasp(F.map(function (f) { return coord(E, f); })), okk = true;
 for (var k = 0; k < 10; k++) { var x = [k - 4, 2 * k + 1], xE = coord(E, x), xF = coord(F, x); if (!meq(prod(bb, trasp([xF])), trasp([xE]))) okk = false; }
 t('Q19: [x]_E = b·[x]_F (E non canonica, 10 vettori); b = m_E,F(Id)', A('b7-Q19') === 1 && okk && meq(bb, matBasi(I(2), F, E)));
})();
(function () { var a = M([[1, 1], [0, 2]]), F = [[1, 0], [1, 1]], bb = colonne(F);
 t('Q20: b⁻¹ab = diag(1, 2) = m_F,F(A) calcolata colonna per colonna', A('b7-Q20') === 3 && meq(prod(prod(inversa(bb), a), bb), [[1, 0], [0, 2]]) && meq(matBasi(a, F, F), [[1, 0], [0, 2]])); })();
(function () { var a = M([[1, 2], [3, 4]]), F = [[0, 1], [1, 0]];
 t('Q21: scambiando la base, [[1,2],[3,4]] diventa [[4,3],[2,1]] = [[A₂₂, A₂₁], [A₁₂, A₁₁]]', A('b7-Q21') === 1 && meq(matBasi(a, F, F), [[4, 3], [2, 1]])); })();
(function () { // Q22: costruzione dell'Oss. 8.1 per una A: R⁴ → R³ di rango 2
 var a = M([[1, 2, 0, 1], [0, 1, 1, 1], [1, 3, 1, 2]]); var Rr = C.rref(a), ker = C.nucleo(a);
 var v = Rr.pivots.map(function (j) { var e = [0, 0, 0, 0]; e[j] = 1; return e; }), w = v.map(function (e) { return prod(a, trasp([e.map(Q)])).map(function (r) { return C.str(r[0]); }).map(Number); });
 var E = v.concat(ker.map(function (k) { return k.map(function (x) { return C.toNum(x); }); })), z = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].filter(function (e) { return rango(M(w.concat([e]))) === 3; })[0], F = w.concat([z]);
 var mm = matBasi(a, E, F);
 t('Q22: rango 2 → in basi adatte m_F,E(A) = 3 × 4 con 1 in (1,1) e (2,2), zeri altrove', A('b7-Q22') === 2 && rango(a) === 2 && meq(mm, [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0]]));
})();

/* ---------- scheda 11 ---------- */
var a1 = M([[4, -1], [2, 1]]), F1 = [[1, 2], [1, 1]], b1 = colonne(F1);
t('S11.1a: a = [[4, −1], [2, 1]] (immagini in colonna)', A('b7-S11.1a') === 1 && meq(trasp(M([[4, 2], [-1, 1]])), [[4, -1], [2, 1]]) && meq(matBasi(a1, [[1, 0], [0, 1]], [[1, 0], [0, 1]]), [[4, -1], [2, 1]]));
t('S11.1b: b = [[1,1],[2,1]], b⁻¹ = [[−1,1],[2,−1]], b⁻¹ab = diag(2, 3) = m_F,F(A); b·a·b⁻¹ no', A('b7-S11.1b') === 2 && meq(b1, [[1, 1], [2, 1]]) && meq(inversa(b1), [[-1, 1], [2, -1]]) &&
 meq(prod(prod(inversa(b1), a1), b1), [[2, 0], [0, 3]]) && meq(matBasi(a1, F1, F1), [[2, 0], [0, 3]]) && !meq(prod(prod(b1, a1), inversa(b1)), [[2, 0], [0, 3]]));
t('S11.1c: A(f₁) = 2f₁, A(f₂) = 3f₂; a⁻¹ = (1/6)[[1, 1], [−2, 4]] = b·diag(1/2, 1/3)·b⁻¹', A('b7-S11.1c') === 1 && meq(prod(a1, M([[1], [2]])), [[2], [4]]) && meq(prod(a1, M([[1], [1]])), [[3], [3]]) &&
 meq(inversa(a1), msc(Q('1/6'), M([[1, 1], [-2, 4]]))) && meq(prod(prod(b1, M([['1/2', 0], [0, '1/3']])), inversa(b1)), inversa(a1)));
var a2 = M([[1, -1, 2], [3, 2, -1], [4, 1, 1]]), F2 = [[1, 1, 0], [2, -3, 0], [1, 2, 3]], b2 = colonne(F2);
(function () { // a ricavata dalla formula di A applicata alla base canonica
 function Af(x, y, z) { return [x - y + 2 * z, 3 * x + 2 * y - z, 4 * x + y + z]; }
 var aa = trasp(M([Af(1, 0, 0), Af(0, 1, 0), Af(0, 0, 1)]));
 t('S11.2a: a dalla formula, b con f₁, f₂, f₃ in colonna', A('b7-S11.2a') === 0 && meq(aa, a2) && meq(b2, [[1, 2, 1], [1, -3, 2], [0, 0, 3]]) && meq(matriciIn(giusta('b7-S11.2a'))[1], b2));
})();
t('S11.2b: b⁻¹ab = m_F,F(A) colonna per colonna; rango 2; A(f₁) = (0, 5, 5)', A('b7-S11.2b') === 1 && meq(prod(prod(inversa(b2), a2), b2), [['-1/3', '2/3', '2/5'], ['-2/3', '4/3', '4/5'], ['5/3', '5/3', 3]]) &&
 meq(matBasi(a2, F2, F2), prod(prod(inversa(b2), a2), b2)) && rango(a2) === 2 && rango(matBasi(a2, F2, F2)) === 2 && meq(prod(a2, M([[1], [1], [0]])), [[0], [5], [5]]));
(function () { var a = M([[1, -1, 2], [3, 2, -1], [4, 1, 1], [7, 3, 0]]), E = [[1, 1, 0], [2, -3, 0], [1, 2, 3]], F = [[0, 1, 1, 2], [1, 0, 1, 1], [0, 0, 1, 1], [0, 0, 0, 1]];
 var viaFormula = prod(prod(inversa(colonne(F)), a), colonne(E)), diretta = matBasi(a, E, F);
 t('S11.3: q⁻¹·a·p = m_F,E(A) (diretta) = righe (5,0,4), (0,5,5), 0, 0; a·p è l\'opzione (a)', A('b7-S11.3') === 2 && meq(viaFormula, [[5, 0, 4], [0, 5, 5], [0, 0, 0], [0, 0, 0]]) && meq(diretta, viaFormula) &&
  meq(prod(a, colonne(E)), [[0, 5, 5], [5, 0, 4], [5, 5, 9], [10, 5, 13]]));
 var b6 = m.blocchi.filter(function (x) { return x.id === 'b6'; })[0];
 t('S11.3: stessa risposta della scheda 10, es. 12 nel Blocco 6', !b6 || b6.quesiti['b6-S10.12b'].o[b6.quesiti['b6-S10.12b'].a].indexOf('(5, 0, 4), (0, 5, 5), (0, 0, 0), (0, 0, 0)') >= 0);
})();
/* es. 4: per ogni opzione si controllano le condizioni; deve soddisfarle solo quella giusta */
var COND = {
 'b7-S11.4a': function (x, y, xy, yx) { return !nulla(xy) && !nulla(yx) && !meq(xy, yx); },
 'b7-S11.4b': function (x, y, xy, yx) { return meq(xy, yx) && !nulla(xy); },
 'b7-S11.4c': function (x, y, xy, yx) { return !nulla(xy) && nulla(yx); },
 'b7-S11.4d': function (x, y, xy, yx) { return nulla(xy) && nulla(yx); }
};
Object.keys(COND).forEach(function (id) {
 var soddisfa = Qz[id].o.map(function (o) { var mm = matriciIn(o), x = mm[0], y = mm[1]; if (!x || !y) return 'illeggibile';
  var base = !nulla(x) && !nulla(y) && !meq(x, y); return base && COND[id](x, y, prod(x, y), prod(y, x)); });
 t(id.slice(3) + ': solo la coppia giusta soddisfa tutte le condizioni', soddisfa.every(function (s, i) { return s === (i === A(id)); }), soddisfa.join(','));
});
var a5 = M([[1, -1, -1, -1], [-1, 1, -1, -1], [-1, -1, 1, -1], [-1, -1, -1, 1]]);
t('S11.5: a·a = 4I, quindi a⁻¹ = a/4; −a/4 e a no', A('b7-S11.5') === 3 && meq(prod(a5, a5), msc(4, I(4))) && meq(inversa(a5), msc(Q('1/4'), a5)) && !inversaDi(a5, a5) && !inversaDi(a5, msc(Q('-1/4'), a5)));
(function () { function cand(id, k) { var o = Qz[id].o[k], mm = matriciIn(o)[0], f = /\(1\/(\d+)\)/.exec(o); return f ? msc(Q('1/' + f[1]), mm) : mm; }
 var a6 = M([[2, 3, -1], [0, -1, -1], [2, 1, 2]]);
 t('S11.6a: inversa giusta (a·a⁻¹ = I) e le opzioni (b), (d) non lo sono', A('b7-S11.6a') === 0 && inversaDi(a6, cand('b7-S11.6a', 0)) && meq(inversa(a6), cand('b7-S11.6a', 0)) && !inversaDi(a6, cand('b7-S11.6a', 1)) && !inversaDi(a6, cand('b7-S11.6a', 3)));
 var a7 = M([[3, -3, 0, 0], [3, 2, 1, 2], [0, 2, 0, 3], [-3, 0, -2, 0]]);
 t('S11.6b: inversa (1/39)[…] giusta; la trasposta e la versione /13 no; rango 4', A('b7-S11.6b') === 2 && rango(a7) === 4 && inversaDi(a7, cand('b7-S11.6b', 2)) && !inversaDi(a7, cand('b7-S11.6b', 1)) && !inversaDi(a7, cand('b7-S11.6b', 3)));
})();
(function () { // α, β razionali: formula (b) è l'inversa, la (c) (trasposta) in generale no; det = 2 + α² + β² > 0
 var okB = true, koC = 0;
 for (var i = -6; i <= 6; i++) for (var j = -6; j <= 6; j++) {
  var al = Q(i + '/3'), be = Q(j + '/2'), D = C.add(Q(2), C.add(C.mul(al, al), C.mul(be, be)));
  var a = [[Q(1), C.neg(al), be], [al, Q(1), Q(-1)], [C.neg(be), Q(1), Q(1)]];
  var adjB = [[Q(2), C.add(al, be), C.sub(al, be)], [C.sub(be, al), C.add(Q(1), C.mul(be, be)), C.add(Q(1), C.mul(al, be))], [C.add(al, be), C.sub(C.mul(al, be), Q(1)), C.add(Q(1), C.mul(al, al))]];
  var inv = msc(C.div(Q(1), D), adjB);
  if (!inversaDi(a, inv) || !meq(inversa(a), inv)) okB = false;
  if (!inversaDi(a, trasp(inv))) koC++;
 }
 t('S11.6c: formula giusta per 169 coppie (α, β) razionali; la trasposta (opzione c) è sbagliata quasi sempre', A('b7-S11.6c') === 1 && okB && koC > 150, koC);
})();

/* ---------- esempi delle note e degli appunti ---------- */
(function () { // Q(√2): [p, q] = p + q√2
 function r2(p, q) { return [Q(p), Q(q)]; } function ad(x, y) { return [C.add(x[0], y[0]), C.add(x[1], y[1])]; } function mu(x, y) { return [C.add(C.mul(x[0], y[0]), C.mul(Q(2), C.mul(x[1], y[1]))), C.add(C.mul(x[0], y[1]), C.mul(x[1], y[0]))]; }
 var a = [[r2(1, 0), r2(2, 0), r2(-5, 0)], [r2(0, 1), r2(3, 0), r2(0, -1)]], bb = [[r2(1, 0), r2(0, 0), r2(-2, 0)], [r2(1, 0), r2(0, 1), r2(0, 0)], [r2(0, 1), r2(0, 0), r2(1, 0)]];
 var p = a.map(function (row) { return [0, 1, 2].map(function (k) { return row.reduce(function (s, x, j) { return ad(s, mu(x, bb[j][k])); }, r2(0, 0)); }); });
 var atteso = [[r2(3, -5), r2(0, 2), r2(-7, 0)], [r2(1, 1), r2(0, 3), r2(0, -3)]];
 t('C1: prodotto con √2 esatto = [[3 − 5√2, 2√2, −7], [1 + √2, 3√2, −3√2]] (note, Es. 5.1)', A('b7-C1') === 0 && p.every(function (row, i) { return row.every(function (x, k) { return C.eq(x[0], atteso[i][k][0]) && C.eq(x[1], atteso[i][k][1]); }); }));
})();
t('C2: inversa dell\'Es. 7.1 = (1/6)[[0, −2, 2], [−3, 1, 5], [3, 1, −1]]; (a) è la trasposta', A('b7-C2') === 1 && meq(inversa(M([[1, 0, 2], [-2, 1, 1], [1, 1, 1]])), msc(Q('1/6'), M([[0, -2, 2], [-3, 1, 5], [3, 1, -1]]))) && !inversaDi(M([[1, 0, 2], [-2, 1, 1], [1, 1, 1]]), msc(Q('1/6'), M([[0, -3, 3], [-2, 1, 1], [2, 5, -1]]))));
t('C3: [[1, 2], [1, 3]]⁻¹ = [[3, −2], [−1, 1]]', A('b7-C3') === 0 && meq(inversa(M([[1, 2], [1, 3]])), [[3, -2], [-1, 1]]));
t('C4: b⁻¹ = ½[[1, 1], [1, −1]], [(3, 1)]_F = (2, 1)', A('b7-C4') === 1 && meq(inversa(colonne([[1, 1], [1, -1]])), msc(Q('1/2'), M([[1, 1], [1, -1]]))) && meq([coord([[1, 1], [1, -1]], [3, 1])], [[2, 1]]));
t('C5: riflessione (x, −y) nella base ((1,1), (1,−1)) = [[0, 1], [1, 0]]', A('b7-C5') === 2 && meq(matBasi(M([[1, 0], [0, -1]]), [[1, 1], [1, -1]], [[1, 1], [1, -1]]), [[0, 1], [1, 0]]));
(function () { // C6: angoli razionali "comodi" con coseni e seni esatti (terne pitagoriche) + controllo numerico con θ qualsiasi
 var okk = true, F = [[0, 1], [1, 0]];
 [[3, 4, 5], [5, 12, 13], [8, 15, 17], [-7, 24, 25]].forEach(function (tr) { var c = Q(tr[0] + '/' + tr[2]), s = Q(tr[1] + '/' + tr[2]);
  var rho = [[c, C.neg(s)], [s, c]], rhoMeno = [[c, s], [C.neg(s), c]]; if (!meq(matBasi(rho, F, F), rhoMeno)) okk = false; });
 var th = 0.7, f = [[Math.cos(-th), -Math.sin(-th)], [Math.sin(-th), Math.cos(-th)]], g2 = [[Math.cos(th), Math.sin(th)], [-Math.sin(th), Math.cos(th)]];
 t('C6: m_F,F(ρθ) = [[cos θ, sin θ], [−sin θ, cos θ]] = ρ₋θ', A('b7-C6') === 1 && okk && f.every(function (r, i) { return r.every(function (x, j) { return Math.abs(x - g2[i][j]) < 1e-12; }); }));
})();
(function () { // C7: polinomi come array di coefficienti (fino a grado 6)
 function D(p) { return p.slice(1).map(function (c, i) { return C.mul(c, Q(i + 1)); }).concat([Q(0)]); }
 function Int(p) { return [Q(0)].concat(p.slice(0, -1).map(function (c, i) { return C.div(c, Q(i + 1)); })); }
 var okk = true, p = [3, -1, 2, 0, 5, 0, 0].map(Q);
 var di = D(Int(p)), id2 = Int(D(p));
 t('C7: D ∘ Int = Id, Int ∘ D toglie la costante (3 + … ↦ 0 + …)', A('b7-C7') === 1 && di.every(function (x, i) { return C.eq(x, p[i]); }) && C.isZ(id2[0]) && !C.eq(id2[0], p[0]) && id2.slice(1).every(function (x, i) { return C.eq(x, p[i + 1]); }));
})();

/* ---------- Maffei ---------- */
var mA = M([[1, 1], [0, 1]]), mB = M([[-1, -4], [-8, -5]]), mC = M([[-5, 4], [8, -1]]), mD = M([[1, 2, 3], [4, 5, 6]]), mG = M([[1, 2, 3], [4, 5, 0], [7, 0, 1]]), mH = M([[2, 0, 0], [0, 3, 0], [0, 0, -1]]);
t('M9.2a: A·A, B·C, A·D; D·A non definita', A('b7-M9.2a') === 0 && meq(prod(mA, mA), [[1, 2], [0, 1]]) && meq(prod(mB, mC), [[-27, 0], [0, -27]]) && meq(prod(mA, mD), [[5, 7, 9], [4, 5, 6]]) && prod(mD, mA) === null);
t('M9.2b: AB − BA = [[−8, −4], [0, 8]], BC = CB, D·G = [[30, 12, 6], [66, 33, 18]]', A('b7-M9.2b') === 1 && meq(msub(prod(mA, mB), prod(mB, mA)), [[-8, -4], [0, 8]]) && nulla(msub(prod(mB, mC), prod(mC, mB))) && meq(prod(mD, mG), [[30, 12, 6], [66, 33, 18]]));
t('M9.2c: A¹⁰¹ = [[1, 101], [0, 1]] (quadrati ripetuti)', A('b7-M9.2c') === 2 && meq(pot(mA, 101), [[1, 101], [0, 1]]));
t('M9.2d: H·G scala le righe, G·H le colonne', A('b7-M9.2d') === 2 && meq(prod(mH, mG), [[2, 4, 6], [12, 15, 0], [-7, 0, -1]]) && meq(prod(mG, mH), [[2, 6, -3], [8, 15, 0], [14, 0, -1]]));
t('M9.3: controesempio [[1,0],[0,0]]·[[0,0],[0,1]] = 0', A('b7-M9.3') === 3 && nulla(prod(M([[1, 0], [0, 0]]), M([[0, 0], [0, 1]]))));
(function () { var okk = true, koB = 0;
 for (var k = 0; k < 60; k++) { var a = k % 7 - 3, bq = (k * 3) % 5 - 2, c = (k * 2) % 9 - 4, d = k % 4 + 1, det = a * d - bq * c; if (!det) continue;
  var X = M([[a, bq], [c, d]]); if (!inversaDi(X, msc(Q('1/' + det), M([[d, -bq], [-c, a]])))) okk = false; if (!inversaDi(X, msc(Q('1/' + det), M([[a, -bq], [-c, d]])))) koB++; }
 t('M9.4: (1/(ad − bc))[[d, −b], [−c, a]] è l\'inversa su molti esempi; (b) no', A('b7-M9.4') === 0 && okk && koB > 30); })();
(function () { var T = M([[1, 2, 3, 4], [0, 3, 5, 6], [0, 0, -1, 7], [0, 0, 0, -3]]), P = pot(T, 1001), tr = P.reduce(function (s, r, i) { return C.add(s, r[i]); }, Q(0));
 t('M9.6: Tr(A¹⁰⁰¹) = 0 (calcolata davvero, numeri con ~480 cifre); A¹⁰⁰¹ triangolare', A('b7-M9.6') === 0 && C.isZ(tr) && C.eq(P[1][1], C.Q(BigInt(3) ** BigInt(1001))) && C.isZ(P[3][0]));
})();
(function () { // polinomi di grado ≤ 3: coefficienti [c0, c1, c2, c3]
 function D(p) { return [p[1], 2 * p[2], 3 * p[3], 0]; }
 function T(p) { var o = [0, 0, 0, 0], bin = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]]; p.forEach(function (c, n) { bin[n].forEach(function (b0, k) { o[k] += c * b0; }); }); return o; } // p(t + 1)
 var base = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]], mD = trasp(M(base.map(D))), mT = trasp(M(base.map(T))), mF = trasp(M(base.map(function (p) { var x = D(p), y = T(p); return x.map(function (v, i) { return v + y[i]; }); })));
 t('M10.7: m(F) = m(D) + m(T) = righe (1,2,1,1), (0,1,4,3), (0,0,1,6), (0,0,0,1)', A('b7-M10.7') === 2 && meq(mF, [[1, 2, 1, 1], [0, 1, 4, 3], [0, 0, 1, 6], [0, 0, 0, 1]]) && meq(madd(mD, mT), mF) && meq(mD, [[0, 1, 0, 0], [0, 0, 2, 0], [0, 0, 0, 3], [0, 0, 0, 0]]));
})();
(function () { var Mm = M([[4, 1], [-2, 1]]), P = pot(Mm, 100), d2 = BigInt(2) ** BigInt(100), d3 = BigInt(3) ** BigInt(100), q = function (x) { return C.Q(x); };
 var atteso = [[q(BigInt(2) * d3 - d2), q(d3 - d2)], [q(BigInt(2) * d2 - BigInt(2) * d3), q(BigInt(2) * d2 - d3)]];
 var bb = M([[1, 1], [-2, -1]]), viaBase = prod(prod(bb, [[q(d2), Q(0)], [Q(0), q(d3)]]), inversa(bb));
 t('M10.15: Mv₁ = 2v₁, Mv₂ = 3v₂ e M¹⁰⁰ (quadrati ripetuti) = b·diag(2¹⁰⁰, 3¹⁰⁰)·b⁻¹ = opzione (d)', A('b7-M10.15') === 3 && meq(prod(Mm, M([[1], [-2]])), [[2], [-4]]) && meq(prod(Mm, M([[1], [-1]])), [[3], [-3]]) &&
  P.every(function (r, i) { return r.every(function (x, j) { return C.eq(x, atteso[i][j]) && C.eq(x, viaBase[i][j]); }); }));
})();
(function () { var a = M([[1, 0, 0], [0, 1, -1], [-1, 1, -1]]), ker = C.nucleo(a)[0].map(C.toNum), u = [[1, 0, 0], [0, 1, 0], ker];
 var w = [u[0], u[1]].map(function (e) { return prod(a, trasp([e.map(Q)])).map(function (r) { return C.toNum(r[0]); }); });
 var z = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].filter(function (e) { return rango(M(w.concat([e]))) === 3; })[0];
 t('M10.16: rango 2 e basi esplicite con matrice diag(1, 1, 0)', A('b7-M10.16') === 1 && rango(a) === 2 && meq(matBasi(a, u, w.concat([z])), [[1, 0, 0], [0, 1, 0], [0, 0, 0]]));
})();

/* ---------- compitino e compiti veri ---------- */
(function () { // polinomi di grado ≤ 2 come coefficienti [c0, c1, c2]
 var phi = [[0, 1, 0], [1, -1, 2], [2, 2, 0]]; // φ(1), φ(x), φ(x²)
 function ap(p) { return [0, 1, 2].map(function (k) { return p.reduce(function (s, c, n) { return s + c * phi[n][k]; }, 0); }); }
 var base = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], P = trasp(M(base.map(ap))), PP = trasp(M(base.map(function (p) { return ap(ap(p)); })));
 var punto3 = matBasi(P, phi, base); // B′ in partenza (vettori φ(1), φ(x), φ(x²) in coordinate B), B in arrivo
 t('compitino 1(4): m_B,B(φ ∘ φ) applicando φ due volte = P² = [[1,3,2],[−1,6,0],[2,−2,4]] (soluzione del prof)', A('ex-P2-20260218-1d') === 1 && meq(P, [[0, 1, 2], [1, -1, 2], [0, 2, 0]]) && meq(PP, [[1, 3, 2], [-1, 6, 0], [2, -2, 4]]) && meq(prod(P, P), PP));
 t('compitino 1(3) = 1(4) perché B′ = φ(B) (controllo: matrice del punto (3) ricalcolata)', meq(punto3, PP));
})();
(function () { var R1 = M([[0, 0, 1], [0, 1, 0], [1, 0, 0]]), Am = msc(Q('1/7'), M([[-6, 3, -2], [2, 6, 3], [3, 2, -6]]));
 t('compito 14/09 2(c): R₁ = R₁⁻¹ e R₁·A = (1/7)[[3,2,−6],[2,6,3],[−6,3,−2]] (soluzione del prof)', A('ex-C-20260914-2c') === 1 && meq(prod(R1, R1), I(3)) && meq(prod(R1, Am), msc(Q('1/7'), M([[3, 2, -6], [2, 6, 3], [-6, 3, -2]]))));
})();
(function () { // γ razionali: colonne = coordinate di A(1), A(t), A(t²)
 var okk = true; [-2, 0, 1, Q('1/2'), Q('-7/3')].forEach(function (g0) { var gg = Q(g0), opz = 1 + C.toNum(gg);
  var col = [[1, 0, 1], [0, C.add(Q(1), gg), 0], [3, 1, 1]].map(function (v) { return v.map(Q); }), Mm = trasp(col);
  var att = [[1, 0, 3], [0, C.add(Q(1), gg), 1], [1, 0, 1]].map(function (r) { return r.map(Q); }); if (!meq(Mm, att) || isNaN(opz)) okk = false; });
 t('compito 01/07 1: matrice [[1, 0, 3], [0, 1 + γ, 1], [1, 0, 1]] (prima riga della soluzione del prof)', A('ex-C-20260701-1a') === 1 && okk && /\[\[1, 0, 3\], \[0, 1 \+ γ, 1\], \[1, 0, 1\]\]/.test(giusta('ex-C-20260701-1a')));
})();

console.log('\n' + ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
