/* Formulario di Algebra lineare (blocchi 1–7, settimane 1–11 del primo compitino).
 * Fonte: appunti di Edoardo (00.APPUNTI_algebra lineare_1_11_LATEX.pdf, "p. X") che seguono le note di D'Adderio.
 * Formato delle formule come in materie/chimica/formulario.js (motore e vista in js/formulario.js):
 *   {id, b (blocco), u (unità della settimana), t, f (HTML), cond, nota, fonte, int (true = ricostruzione degli appunti,
 *    non verificata sulle note del prof), v, fn (calcolatrice), es (esempio precaricato: d dati, r risultato principale atteso), voci}.
 * Le calcolatrici lavorano con numeri ESATTI (frazioni con BigInt: AlgCore di core/esatto.js; complessi e polinomi dei
 * laboratori B1 e B2): i campi sono di testo libero (dimensione 'txt') e le uscite sono già scritte.
 * Le funzioni di calcolo sono esposte in FORMULARI.algebra._calc e verificate in tests/formulario_algebra_test.js
 * con calcoli indipendenti (virgola mobile, sostituzione, prodotti di controllo). */
(function (g) {
'use strict';
function C() { return g.AlgCore; }
function B1() { return g.AtlasAlgB1._core; }
function B2() { return g.AtlasAlgB2._core; }

/* ---------- scrittura ---------- */
function fr(a, b) { return '<span class="fx-fr"><span>' + a + '</span><span>' + b + '</span></span>'; }
function rt(a) { return '√<span class="fx-rt">' + a + '</span>'; }
function i(s) { return '<i>' + s + '</i>'; }
function sup(n) { return String(n).split('').map(function (c) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]; }).join(''); }
function nr(s) { return '‖' + s + '‖'; }
function ps(a, b) { return '⟨' + a + ', ' + b + '⟩'; }
function fq(x) { return C().str(x).replace(/-/g, '−'); }
function vs(v) { return '(' + v.map(fq).join(', ') + ')'; }
function dec(x) { return (Math.round(x * 10000) / 10000).toString().replace('-', '−').replace('.', ','); }
function gradi(rad) { return dec(rad * 180 / Math.PI) + '°'; }
/* matrice su più righe, colonne allineate (la vista usa un carattere a larghezza fissa per i testi con a capo) */
function ms(M) {
 if (!M.length) return '()';
 var S = M.map(function (r) { return r.map(fq); }), w = S[0].map(function (_, j) { return Math.max.apply(null, S.map(function (r) { return r[j].length; })); });
 return S.map(function (r) { return '( ' + r.map(function (x, j) { return new Array(w[j] - x.length + 1).join(' ') + x; }).join('  ') + ' )'; }).join('\n');
}
function o(s, n, val) { return [s, n, val]; }
/* combinazione lineare leggibile: [2, −1, 0] → "2·v₁ − v₂" */
function combo(c) {
 var t = '';
 c.forEach(function (x, k) {
  if (C().isZ(x)) return; var neg = C().sgn(x) < 0, a = fq(C().abs(x)), vn = 'v' + '₁₂₃₄₅₆₇₈'[k];
  var term = (a === '1' ? '' : (/\//.test(a) ? '(' + a + ')' : a) + '·') + vn;
  t += t ? (neg ? ' − ' : ' + ') + term : (neg ? '−' : '') + term;
 });
 return t || '0';
}

/* ---------- lettura (errori con messaggio chiaro: la vista li mostra in rosso) ---------- */
function errore(m) { throw new Error(m); }
function leggiQ(t, nome) { var x = C().parseQ(String(t).replace(/[−–]/g, '-')); if (!x) errore((nome || 'Il valore') + ' deve essere un numero o una frazione (es. 3, −1/2).'); return x; }
function leggiInt(t, nome, min, max) {
 var s = String(t).trim().replace(/[−–]/g, '-');
 if (!/^[+-]?\d+$/.test(s)) errore((nome || 'Il valore') + ' deve essere un numero intero.');
 var n = parseInt(s, 10); if (n < min || n > max) errore((nome || 'Il valore') + ' deve stare tra ' + min + ' e ' + max + '.');
 return n;
}
function leggiV(t, n, nome) {
 var v = C().parseVettore(String(t).trim(), n);
 if (!v) errore((nome || 'Il vettore') + ': scrivi ' + (n ? n + ' ' : '') + 'numeri separati da spazi o virgole (anche frazioni), es. ' + (n === 2 ? '(1, −2)' : '(1, −2, 1/2)') + '.');
 return v;
}
/* più vettori (o le righe di una matrice) separati da ";" o da un a capo */
function leggiRighe(t, nome) {
 var R = String(t).split(/[\n;]+/).map(function (r) { return r.trim(); }).filter(Boolean);
 if (!R.length) errore('Scrivi ' + nome + '.');
 var M = R.map(function (r) { return C().parseVettore(r); });
 if (M.some(function (r) { return !r || !r.length; })) errore(nome + ': una riga non si legge. Numeri separati da spazi, righe separate da ";".');
 if (M.some(function (r) { return r.length !== M[0].length; })) errore(nome + ': tutte le righe devono avere lo stesso numero di elementi.');
 if (M.length > 8 || M[0].length > 8) errore(nome + ': al massimo 8 × 8.');
 return M;
}
function leggiZ(t, nome) { var z = B1().parseComplesso(t); if (!z) errore((nome || 'z') + ': scrivi a + bi con a, b frazioni (es. 3 − 2i, −i, 1/2 + i).'); return z; }
function leggiP(t, nome) { var p = B2().parsePoly(t); if (!p) errore((nome || 'Il polinomio') + ': scrivi un polinomio in x (es. 2x^3 − x + 1/2).'); if (p.length > 16) errore('Grado massimo 15.'); return p; }

/* ---------- algebra esatta di supporto ---------- */
function colonne(vs_) { return C().trasposta(vs_); }
function identita(n) { var o_ = []; for (var r = 0; r < n; r++) { o_.push([]); for (var c = 0; c < n; c++) o_[r].push(r === c ? C().ONE : C().ZERO); } return o_; }
function meq(A, B) { return A.length === B.length && A.every(function (r, k) { return C().veq(r, B[k]); }); }
/* inversa con Gauss: (a | I) → (I | a⁻¹); null se a non è invertibile */
function inversa(a) {
 var n = a.length; if (!n || a[0].length !== n) return null;
 var I = identita(n), Ab = a.map(function (r, k) { return r.concat(I[k]); }), R = C().rref(Ab, n);
 if (R.rank < n) return null;
 return R.R.map(function (r) { return r.slice(n); });
}
/* cos θ esatto: segno · √(⟨v,w⟩² / (‖v‖²‖w‖²)) */
function cosTesto(d, n1, n2) {
 var c2 = C().div(C().mul(d, d), C().mul(n1, n2)), s = C().strSqrt(c2);
 return C().sgn(d) < 0 ? '−' + s : s;
}
function eqPiano(n, d) {
 var L = ['x', 'y', 'z'], t = '';
 n.forEach(function (c, k) {
  if (C().isZ(c)) return; var neg = C().sgn(c) < 0, a = fq(C().abs(c)); a = a === '1' ? '' : /\//.test(a) ? '(' + a + ')' : a;
  t += (t ? (neg ? ' − ' : ' + ') : (neg ? '−' : '')) + a + L[k];
 });
 return t + ' = ' + fq(d);
}

/* ================= funzioni di calcolo (pure, testate) ================= */
var K = {};
/* Blocco 1 */
K.trig = function (a) { // a = angolo in unità di π (Q)
 var b = B1(), c = b.cosN(a), s = b.sinN(a), t = C().toNum(a) * Math.PI;
 return { esatto: !!c, cos: c ? b.rstr(c) : '≈ ' + dec(Math.cos(t)), sin: s ? b.rstr(s) : '≈ ' + dec(Math.sin(t)),
  tan: Math.abs(Math.cos(t)) < 1e-12 ? null : c ? tanEsatta(c, s) : '≈ ' + dec(Math.tan(t)), num: [Math.cos(t), Math.sin(t)] };
};
function tanEsatta(c, s) { // s/c con c, s della forma q√k (notevoli: k ∈ {1, 2, 3})
 var q = C().div(C().mul(C().mul(s.c, s.c), C().q(s.k)), C().mul(C().mul(c.c, c.c), C().q(c.k))), sg = C().sgn(s.c) * C().sgn(c.c);
 var r = C().strSqrt(q); return sg < 0 && r !== '0' ? '−' + r : r;
}
K.opComplessi = function (z, w) { var b = B1(); return { somma: b.zadd(z, w), diff: b.zsub(z, w), prod: b.zmul(z, w), quoz: b.zdiv(z, w) }; };
K.inversoComplesso = function (z) { var b = B1(); return { coniugato: b.zconj(z), modulo2: b.zabs2(z), inverso: b.zinv(z) }; };
K.polare = function (z) {
 var b = B1(); if (C().isZ(z[0]) && C().isZ(z[1])) return null;
 var r2 = b.zabs2(z), e = b.argEsatto(z), n = b.znum(z), t = b.argNum(n[0], n[1]);
 return { modulo: C().strSqrt(r2), modulo2: r2, arg: e, argNum: t, argTesto: e ? b.angStr(e) : '≈ ' + gradi(t) + ' (≈ ' + dec(t) + ' rad)' };
};
K.potenza = function (z, n) {
 var b = B1(), base = z, out = [C().ONE, C().ZERO];
 if (n < 0) { base = b.zinv(z); if (!base) return null; n = -n; }
 for (var k = 0; k < n; k++) out = b.zmul(out, base);
 return out;
};
K.radici = function (z, n) {
 var b = B1(); if (C().isZ(z[0]) && C().isZ(z[1])) return null;
 var e = b.argEsatto(z), r2 = b.zabs2(z);
 if (e) { var R = b.radici({ rho2: r2, ang: e }, n); return R.radici.map(function (x) { return { num: x.num, testo: (x.cart || ('≈ ' + numZ(x.num))) + '   (' + x.polare + ')' }; }); }
 var nz = b.znum(z), rho = Math.sqrt(C().toNum(r2)), th = b.argNum(nz[0], nz[1]), m = Math.pow(rho, 1 / n), out = [];
 for (var k = 0; k < n; k++) { var a = (th + 2 * k * Math.PI) / n, x = [m * Math.cos(a), m * Math.sin(a)]; out.push({ num: x, testo: '≈ ' + numZ(x) + '   (argomento ≈ ' + gradi(a) + ')' }); }
 return out;
};
function numZ(x) { return dec(x[0]) + (x[1] < 0 ? ' − ' : ' + ') + dec(Math.abs(x[1])) + 'i'; }
/* Blocco 2 */
K.secondoGrado = function (a, b_, c) { return B2().secondoGrado(a, b_, c); };
K.interi = function (a, b_) { var b = B2(), d = b.idivmod(a, b_), e = b.ieuclide(a, b_); return { q: d.q, r: d.r, mcd: e.mcd, y: e.y, z: e.z, righe: e.righe }; };
K.divisione = function (f, gg) { var d = B2().pdivmod(f, gg); return { q: d.q, r: d.r }; };
K.mcd = function (f, gg) { return B2().peuclide(f, gg); };
K.resto = function (f, z0) { var b = B2(), d = b.pdivmod(f, b.poly([B1().zsub([C().ZERO, C().ZERO], z0), [C().ONE, C().ZERO]])); return { valore: b.peval(f, z0), q: d.q, r: d.r }; };
K.quadratico = function (z0) { var b = B1(); return [b.zabs2(z0), C().neg(C().mul(C().q(2), z0[0])), C().ONE]; }; // coefficienti dal basso: |z0|², −2Re z0, 1
/* Blocco 3 */
K.scalare = function (v, w) { return C().dot(v, w); };
K.angolo = function (v, w, assoluto) {
 var d = C().dot(v, w), n1 = C().norm2(v), n2 = C().norm2(w);
 if (C().isZ(n1) || C().isZ(n2)) return null;
 if (assoluto) d = C().abs(d);
 var x = C().toNum(d) / Math.sqrt(C().toNum(n1) * C().toNum(n2)); x = Math.max(-1, Math.min(1, x));
 return { cos: cosTesto(d, n1, n2), rad: Math.acos(x), rapporto: x };
};
K.proiezione = function (v, w) { var c = C().div(C().dot(v, w), C().norm2(w)), p = C().vscale(c, w); return { coeff: c, proj: p, residuo: C().vsub(v, p) }; };
K.vettoriale = function (v, w) { var x = C().cross(v, w); return { prod: x, norma2: C().norm2(x) }; };
K.pianoNormale = function (n, p) { return { n: n, d: C().dot(n, p) }; };
/* Blocco 4 */
K.ridotta = function (Ab) {
 var n = Ab[0].length - 1, A = Ab.map(function (r) { return r.slice(0, n); }), b = Ab.map(function (r) { return r[n]; });
 var R = C().rref(Ab), sol = C().risolvi(A, b);
 return { R: R.R, pivots: R.pivots, sol: sol, n: n };
};
K.matVett = function (a, x) { return C().matvec(a, x); };
/* Blocchi 5–6 */
K.inSpan = function (X, v) { var r = C().risolvi(colonne(X), v); return r.tipo === 'nessuna' ? null : r.x0; };
K.rango = function (a) {
 var R = C().rref(a), t = a[0].length;
 return { rank: R.rank, pivots: R.pivots, dimKer: t - R.rank, baseKer: C().nucleo(a), baseIm: R.pivots.map(function (j) { return a.map(function (r) { return r[j]; }); }) };
};
K.coordinate = function (E, v) {
 if (E.length !== v.length) return null;
 var b = colonne(E), bi = inversa(b); if (!bi) return null;
 return C().matvec(bi, v);
};
/* Blocchi 6–7 */
K.matriceTrasf = function (a, E, F) { // m_F,E(A) = [F]⁻¹·a·[E] (vettori delle basi in colonna, in coordinate canoniche)
 var e = colonne(E), f = colonne(F), fi = inversa(f); if (!fi || !inversa(e)) return null;
 if (a.length !== f.length || a[0].length !== e.length) return null;
 return C().matmul(C().matmul(fi, a), e);
};
K.prodotto = function (a, b) { return a[0].length === b.length ? C().matmul(a, b) : null; };
K.inversa = inversa;
K.cambioBase = function (aE, F) {
 var b = colonne(F), bi = inversa(b); if (!bi) return null;
 return { b: b, binv: bi, aF: C().matmul(C().matmul(bi, aE), b) };
};

var F = [];
function f(x) { F.push(x); }
var TX = 'txt';

/* =================================== BLOCCO 1 =================================== */
f({ id: 'immagine-preimmagine', b: 1, u: 'd1-1', t: 'Immagine e preimmagine',
 f: i('f') + '(' + i('A') + ') = {' + i('f') + '(' + i('x') + ') | ' + i('x') + ' ∈ ' + i('A') + '} ⊆ ' + i('Y') + ' &nbsp; ; &nbsp; ' + i('f') + '⁻¹(' + i('B') + ') = {' + i('x') + ' ∈ ' + i('X') + ' | ' + i('f') + '(' + i('x') + ') ∈ ' + i('B') + '} ⊆ ' + i('X'),
 cond: 'Per ogni funzione f: X → Y, A ⊆ X, B ⊆ Y. L\'immagine f(X) è contenuta nel codominio, ma in generale non coincide con esso. Per dimostrare che due insiemi sono uguali si fa la doppia inclusione.',
 nota: 'La preimmagine f⁻¹(B) esiste sempre e non presuppone che f sia invertibile: f⁻¹({4}) = {−2, 2} per x², che non ha inversa. Per f(A) con A intervallo non basta elevare gli estremi: f([−2, 1]) = [0, 4].',
 fonte: 'p. 6–7 (D\'Adderio p. 6)' });
f({ id: 'iniettiva-suriettiva', b: 1, u: 'd1-2', t: 'Iniettiva, suriettiva, bigettiva',
 f: 'iniettiva: ' + i('f') + '(' + i('x') + '₁) = ' + i('f') + '(' + i('x') + '₂) ⇒ ' + i('x') + '₁ = ' + i('x') + '₂ &nbsp; ; &nbsp; suriettiva: ∀' + i('y') + ' ∈ ' + i('Y') + ' ∃' + i('x') + ' : ' + i('f') + '(' + i('x') + ') = ' + i('y') + ' &nbsp; ; &nbsp; bigettiva: ∀' + i('y') + ' ∃! ' + i('x'),
 cond: 'Contando gli elementi di f⁻¹({y}): iniettiva = al massimo uno, suriettiva = almeno uno, bigettiva = esattamente uno. Suriettiva ⇔ f(X) = Y. La risposta dipende da dominio e codominio, non solo dalla formula (x² è iniettiva su [0, +∞) ma non su R).',
 nota: 'Errore tipico: dimostrare x₁ = x₂ ⇒ f(x₁) = f(x₂), che vale per ogni funzione. Per negare una proprietà basta un controesempio (q(2) = q(−2)).',
 fonte: 'p. 8–9 (D\'Adderio p. 6)' });
f({ id: 'composizione-inversa', b: 1, u: 'd1-2', t: 'Composizione e funzione inversa',
 f: '(' + i('g') + ' ∘ ' + i('f') + ')(' + i('x') + ') = ' + i('g') + '(' + i('f') + '(' + i('x') + ')) &nbsp; ; &nbsp; ' + i('f') + '⁻¹ ∘ ' + i('f') + ' = Id<sub>' + i('X') + '</sub>, &nbsp; ' + i('f') + ' ∘ ' + i('f') + '⁻¹ = Id<sub>' + i('Y') + '</sub>',
 cond: 'g ∘ f si definisce se i valori di f cadono nel dominio di g; agisce prima la funzione a destra. La composizione è associativa ma non commutativa. L\'inversa esiste solo se f è bigettiva, ed è unica.',
 nota: 'L\'inversa non è il reciproco: per f(x) = 3x − 2, f⁻¹(y) = (y + 2)/3, non 1/(3x − 2).',
 fonte: 'p. 8–9 (D\'Adderio p. 6)' });
f({ id: 'inverse-sinistra-destra', b: 1, u: 'd1-3', t: 'Inverse a sinistra e a destra',
 f: i('f') + ' iniettiva ⇔ ∃' + i('g') + ': ' + i('g') + ' ∘ ' + i('f') + ' = Id<sub>' + i('X') + '</sub> &nbsp; ; &nbsp; ' + i('f') + ' suriettiva ⇔ ∃' + i('g') + ': ' + i('f') + ' ∘ ' + i('g') + ' = Id<sub>' + i('Y') + '</sub>',
 cond: 'Per f: X → Y con X ≠ ∅ (la precisazione su X = ∅ è un\'aggiunta degli appunti). Bigettiva ⇔ esistono entrambe, e allora coincidono con f⁻¹.',
 nota: 'Una sola identità non basta: con f(x) = x² da R a [0, +∞) e g(y) = √y si ha f(g(y)) = y, ma g(f(−2)) = 2 ≠ −2.',
 fonte: 'p. 10–11 (D\'Adderio p. 6)' });
f({ id: 'trigonometria', b: 1, u: 'd1-4', t: 'Seno, coseno e le funzioni inverse',
 f: 'cos²' + i('x') + ' + sin²' + i('x') + ' = 1 &nbsp; ; &nbsp; arccos: [−1, 1] → [0, π], &nbsp; arcsin: [−1, 1] → [−π/2, π/2], &nbsp; arctan: R → ]−π/2, π/2[',
 cond: 'Angoli in radianti, in senso antiorario dal semiasse x positivo; cos e sin hanno periodo 2π. cos(arccos y) = y per ogni y ∈ [−1, 1], ma arccos(cos x) = x solo se x ∈ [0, π] (in generale |x| su [−π, π]).',
 nota: 'arcsin(sin π) = 0, non π. tan x = sin x / cos x è definita su ]−π/2, π/2[.',
 fonte: 'p. 12–14 (D\'Adderio p. 7)',
 aiuto: 'Scrivi l\'angolo come multiplo di π (es. 1/6 per π/6, −3/4 per −3π/4). Per gli angoli notevoli il risultato è esatto.',
 v: [['a', 'θ/π', 'angolo diviso π', TX, '', null, 'es. 1/3']],
 fn: function (v) {
  var a = leggiQ(v.a, 'L\'angolo'), r = K.trig(a);
  return [o('cos θ', r.esatto ? '' : 'non è un angolo notevole', r.cos), o('sin θ', '', r.sin), o('tan θ', '', r.tan === null ? 'non definita (cos θ = 0)' : r.tan)];
 },
 primo: true, es: { d: { a: '1/3' }, r: '1/2', rif: 'tabella dei valori notevoli, p. 13: cos(π/3) = 1/2' } });
f({ id: 'complessi-operazioni', b: 1, u: 'd1-5', t: 'Somma e prodotto di numeri complessi',
 f: '(' + i('a') + ' + ' + i('ib') + ') + (' + i('c') + ' + ' + i('id') + ') = (' + i('a') + ' + ' + i('c') + ') + ' + i('i') + '(' + i('b') + ' + ' + i('d') + ') &nbsp; ; &nbsp; (' + i('a') + ' + ' + i('ib') + ')(' + i('c') + ' + ' + i('id') + ') = (' + i('ac') + ' − ' + i('bd') + ') + ' + i('i') + '(' + i('ad') + ' + ' + i('bc') + ')',
 cond: 'i² = −1. Somma = regola del parallelogramma. Il prodotto è commutativo, associativo e distributivo; due complessi sono uguali se hanno uguali parte reale e parte immaginaria.',
 nota: 'Per dividere si moltiplica per l\'inverso: z/w = z·w̄/|w|² (vedi "Coniugato e inverso").',
 fonte: 'p. 15–16 (D\'Adderio p. 8–9)',
 aiuto: 'Scrivi z e w come a + bi (frazioni ammesse, es. 1/2 − 3i).',
 v: [['z', 'z', 'primo numero', TX, '', null, 'es. 1 + 2i'], ['w', 'w', 'secondo numero', TX, '', null, 'es. 3 − i']],
 fn: function (v) {
  var z = leggiZ(v.z, 'z'), w = leggiZ(v.w, 'w'), r = K.opComplessi(z, w), s = B1().zstr;
  return [o('z + w', '', s(r.somma)), o('z − w', '', s(r.diff)), o('z·w', '', s(r.prod)), o('z / w', '', r.quoz ? s(r.quoz) : 'non definito (w = 0)')];
 },
 primo: true, es: { d: { z: '1 + 2i', w: '3 − i' }, r: '4 + i', rif: 'esempio costruito' } });
f({ id: 'coniugato-inverso', b: 1, u: 'd1-5', t: 'Coniugato e inverso moltiplicativo',
 f: i('z̄') + ' = ' + i('a') + ' − ' + i('ib') + ' &nbsp; ; &nbsp; ' + i('z') + ' ' + i('z̄') + ' = |' + i('z') + '|² &nbsp; ; &nbsp; ' + i('z') + '⁻¹ = ' + fr(i('z̄'), '|' + i('z') + '|²') + ' = ' + fr('1', 'ρ') + i('e') + '<sup>−' + i('iθ') + '</sup>',
 cond: 'L\'inverso esiste per z ≠ 0. Il coniugato è il simmetrico rispetto all\'asse reale: conserva il modulo e cambia segno all\'argomento. Il coniugato di una somma (di un prodotto) è la somma (il prodotto) dei coniugati.',
 nota: 'Il coniugato non è l\'opposto: per z = 2 + 3i, z̄ = 2 − 3i e −z = −2 − 3i.',
 fonte: 'p. 16 (D\'Adderio p. 9–10)',
 v: [['z', 'z', 'numero complesso', TX, '', null, 'es. 1 + i']],
 fn: function (v) {
  var z = leggiZ(v.z, 'z'), r = K.inversoComplesso(z), s = B1().zstr;
  return [o('z⁻¹', '', r.inverso ? s(r.inverso) : 'non esiste (z = 0)'), o('z̄', 'coniugato', s(r.coniugato)), o('|z|²', '= z·z̄', fq(r.modulo2))];
 },
 primo: true, es: { d: { z: '1 + i' }, r: '1/2 − (1/2)i', rif: 'Esempio 1.38, p. 16: (1 + i)⁻¹ = (1 − i)/2' } });
f({ id: 'forma-polare', b: 1, u: 'd1-6', t: 'Modulo, argomento e forma polare',
 f: '|' + i('z') + '| = ' + rt(i('a') + '² + ' + i('b') + '²') + ' &nbsp; ; &nbsp; ' + i('a') + ' = ρ cos θ, &nbsp; ' + i('b') + ' = ρ sin θ &nbsp; ; &nbsp; ' + i('z') + ' = ρ' + i('e') + '<sup>' + i('iθ') + '</sup>, &nbsp; ' + i('e') + '<sup>' + i('iθ') + '</sup> = cos θ + ' + i('i') + ' sin θ',
 cond: 'Per z ≠ 0 (per z = 0 l\'argomento non è definito). Sul sito l\'argomento sta in [0, 2π[ come negli appunti (definito comunque a meno di 2kπ).',
 nota: 'Errore tipico: θ = arctan(b/a) sbaglia quadrante. Per −1 + i dà −π/4, ma il punto è nel secondo quadrante: θ = 3π/4. Servono insieme i segni di cos θ e sin θ.',
 fonte: 'p. 15 (D\'Adderio p. 8–9)',
 v: [['z', 'z', 'numero complesso', TX, '', null, 'es. −1 + i']],
 fn: function (v) {
  var z = leggiZ(v.z, 'z'), r = K.polare(z);
  if (!r) return ['z = 0: il modulo è 0 e l\'argomento non è definito.'];
  var rho = r.modulo === '1' ? '' : /\//.test(r.modulo) ? '(' + r.modulo + ')' : r.modulo;
  return [o('ρ = |z|', 'modulo', r.modulo), o('θ = arg z', 'in [0, 2π[', r.argTesto), o('z', 'forma polare', r.arg ? rho + 'e^{i' + r.argTesto + '}' : rho + 'e^{iθ} con θ ' + r.argTesto)];
 },
 primo: true, es: { d: { z: '-1 + i' }, r: '√2', rif: 'Esempio 1.34, p. 15: −1 + i = √2·e^{i3π/4}' } });
f({ id: 'prodotto-polare', b: 1, u: 'd1-6', t: 'Prodotto e potenze in forma polare',
 f: 'ρ₁' + i('e') + '<sup>' + i('iθ') + '₁</sup> · ρ₂' + i('e') + '<sup>' + i('iθ') + '₂</sup> = ρ₁ρ₂' + i('e') + '<sup>' + i('i') + '(θ₁+θ₂)</sup> &nbsp; ; &nbsp; ' + i('z') + '<sup>' + i('n') + '</sup> = ρ<sup>' + i('n') + '</sup>' + i('e') + '<sup>' + i('inθ') + '</sup>',
 cond: 'I moduli si moltiplicano, gli argomenti si sommano (riducendo modulo 2π). Moltiplicare per ρe^{iφ} = scalare di ρ e ruotare di φ in senso antiorario. La regola delle potenze segue applicando n volte quella del prodotto.',
 nota: 'Esempio: i·i = e^{iπ/2}e^{iπ/2} = e^{iπ} = −1. Con n negativo si usa z⁻¹ = (1/ρ)e^{−iθ}.',
 fonte: 'p. 15–16 (D\'Adderio p. 9)',
 aiuto: 'Calcola zⁿ in forma esatta (n intero tra −40 e 40).',
 v: [['z', 'z', 'numero complesso', TX, '', null, 'es. 1 + i'], ['n', 'n', 'esponente intero', TX, '', null, 'es. 8']],
 fn: function (v) {
  var z = leggiZ(v.z, 'z'), n = leggiInt(v.n, 'n', -40, 40), p = K.potenza(z, n), r = K.polare(z);
  if (!p) return ['z = 0 non ha potenze negative.'];
  var out = [o('zⁿ', '', B1().zstr(p))];
  if (r && r.arg) out.push('Con gli argomenti: arg(zⁿ) = n·arg z = ' + B1().angStr(B1().rid(C().mul(C().q(n), r.arg))) + ' (ridotto in [0, 2π[).');
  return out;
 },
 primo: true, es: { d: { z: '1 + i', n: '8' }, r: '16', rif: 'esempio costruito: (√2·e^{iπ/4})⁸ = 16·e^{i2π} = 16' } });
f({ id: 'radici-n', b: 1, u: 'd1-7', t: 'Radici n-esime di un numero complesso',
 f: i('w') + '<sub>' + i('k') + '</sub> = <sup>' + i('n') + '</sup>√ρ · ' + i('e') + '<sup>' + i('i') + '(θ + 2' + i('k') + 'π)/' + i('n') + '</sup>, &nbsp; ' + i('k') + ' = 0, 1, …, ' + i('n') + ' − 1',
 cond: 'Per z = ρe^{iθ} ≠ 0: xⁿ − z ha esattamente n radici distinte, ai vertici di un poligono regolare di n lati inscritto nella circonferenza di raggio ⁿ√ρ (radice reale positiva).',
 nota: 'Errore tipico: dimenticare il 2kπ (si trova una sola radice) o dividere per n solo θ e non 2kπ. Per k ≥ n gli angoli si ripetono.',
 fonte: 'p. 17 (D\'Adderio p. 10)',
 aiuto: 'Risultato esatto quando l\'argomento è un multiplo di π/4 e le radici cadono su angoli notevoli; altrimenti approssimato.',
 v: [['z', 'z', 'numero complesso ≠ 0', TX, '', null, 'es. 1'], ['n', 'n', 'indice (2–12)', TX, '', null, 'es. 4']],
 fn: function (v) {
  var z = leggiZ(v.z, 'z'), n = leggiInt(v.n, 'n', 2, 12), R = K.radici(z, n);
  if (!R) return ['z = 0: l\'unica radice è 0.'];
  return R.map(function (x, k) { return o('w' + String(k).split('').map(function (c) { return '₀₁₂₃₄₅₆₇₈₉'[+c]; }).join(''), k === 0 ? 'k = 0' : 'k = ' + k, x.testo); });
 },
 primo: true, es: { d: { z: '1', n: '4' }, r: '1   (e^{i0})', rif: 'Esempio 1.39, p. 17: radici quarte di 1 = 1, i, −1, −i' } });

/* =================================== BLOCCO 2 =================================== */
f({ id: 'secondo-grado', b: 2, u: 'd2-1', t: 'Equazione di secondo grado in C', int: true,
 f: i('a') + i('z') + '² + ' + i('b') + i('z') + ' + ' + i('c') + ' = 0 &nbsp; ⇒ &nbsp; ' + i('z') + ' = ' + fr('−' + i('b') + ' ± ' + i('δ'), '2' + i('a')) + ', &nbsp; ' + i('δ') + '² = Δ = ' + i('b') + '² − 4' + i('ac'),
 cond: 'a ≠ 0, coefficienti anche complessi. δ è una qualunque delle due radici quadrate di Δ (radici n-esime con n = 2): in C ci sono sempre due soluzioni, coincidenti se Δ = 0.',
 nota: 'Con Δ complesso non si scrive "√Δ" come se fosse un reale: si cercano le due radici quadrate di Δ. Somma delle radici = −b/a, prodotto = c/a.',
 fonte: 'D\'Adderio p. 10 · appunti p. 17 (formula risolutiva non scritta negli appunti)',
 v: [['a', 'a', 'coefficiente di z²', TX, '', null, 'es. 1'], ['b', 'b', 'coefficiente di z', TX, '', null, 'es. −2'], ['c', 'c', 'termine noto', TX, '', null, 'es. 5']],
 fn: function (v) {
  var a = leggiZ(v.a, 'a'), b = leggiZ(v.b, 'b'), c = leggiZ(v.c, 'c');
  if (C().isZ(a[0]) && C().isZ(a[1])) errore('a deve essere diverso da 0.');
  var r = K.secondoGrado(a, b, c);
  return [o('z₁', '', r.testo[0]), o('z₂', '', r.testo[1]), o('Δ', 'b² − 4ac', B1().zstr(r.delta))];
 },
 primo: true, es: { d: { a: '1', b: '-2', c: '5' }, r: '1 + 2i', rif: 'esempio costruito: z² − 2z + 5 = 0, Δ = −16' } });
f({ id: 'interi-euclide', b: 2, u: 'd2-2', t: 'Interi: divisione euclidea, MCD e Bézout',
 f: i('a') + ' = ' + i('qb') + ' + ' + i('r') + ', &nbsp; 0 ≤ ' + i('r') + ' < |' + i('b') + '| &nbsp; ; &nbsp; MCD(' + i('a') + ', ' + i('b') + ') = MCD(' + i('b') + ', ' + i('r') + ') &nbsp; ; &nbsp; ' + i('ya') + ' + ' + i('zb') + ' = MCD(' + i('a') + ', ' + i('b') + ')',
 cond: 'b ≠ 0. L\'ultimo resto non nullo dell\'algoritmo di Euclide è il MCD (positivo); y e z si trovano risalendo le divisioni.',
 nota: 'Il resto è sempre ≥ 0, anche con a negativo: −7 = (−3)·3 + 2.',
 fonte: 'D\'Adderio p. 11–12',
 v: [['a', 'a', 'dividendo', TX, '', null, 'es. 240'], ['b', 'b', 'divisore ≠ 0', TX, '', null, 'es. 46']],
 fn: function (v) {
  var a = leggiInt(v.a, 'a', -1e12, 1e12), b = leggiInt(v.b, 'b', -1e12, 1e12);
  if (b === 0) errore('b deve essere diverso da 0.');
  var r = K.interi(a, b), s = function (x) { return x.toString().replace('-', '−'); };
  return [o('MCD', '', s(r.mcd)), o('q, r', 'a = q·b + r', s(r.q) + ', ' + s(r.r)), o('y, z', 'y·a + z·b = MCD', s(r.y) + ', ' + s(r.z)),
   'Divisioni: ' + r.righe.map(function (w) { return s(w.a) + ' = ' + s(w.q) + '·' + (w.b < 0 ? '(' + s(w.b) + ')' : s(w.b)) + ' + ' + s(w.r); }).join(' ; ')];
 },
 primo: true, es: { d: { a: '240', b: '46' }, r: '2', rif: 'esempio costruito' } });
f({ id: 'divisione-polinomi', b: 2, u: 'd2-3', t: 'Divisione euclidea tra polinomi',
 f: i('f') + ' = ' + i('q') + ' ' + i('g') + ' + ' + i('r') + ', &nbsp; deg ' + i('r') + ' < deg ' + i('g'),
 cond: 'g ≠ 0; q e r esistono e sono unici, con coefficienti reali se f e g sono reali (in generale complessi). Si divide ogni volta il termine direttore del resto corrente per quello di g. deg 0 = −∞.',
 nota: 'Il quoziente può avere coefficienti frazionari anche se f e g sono interi. g | f ⇔ r = 0.',
 fonte: 'p. 20 (D\'Adderio p. 12–13)',
 v: [['f', 'f', 'dividendo', TX, '', null, 'es. 2x^4 + 5x^3 + 10x^2 + 10x + 3'], ['g', 'g', 'divisore ≠ 0', TX, '', null, 'es. 2x^3 + x^2 + 4x + 2']],
 fn: function (v) {
  var p = leggiP(v.f, 'f'), q = leggiP(v.g, 'g'); if (!q.length) errore('g non può essere il polinomio nullo.');
  var r = K.divisione(p, q), s = B2().pstr;
  return [o('q', 'quoziente', s(r.q)), o('r', 'resto (deg ' + (r.r.length ? r.r.length - 1 : '−∞') + ' < ' + (q.length - 1) + ')', s(r.r))];
 },
 primo: true, es: { d: { f: '2x^4 + 5x^3 + 10x^2 + 10x + 3', g: '2x^3 + x^2 + 4x + 2' }, r: 'x + 2', rif: 'Esempio 2.2, p. 20: q = x + 2, r = 4x² − 1' } });
f({ id: 'mcd-euclide', b: 2, u: 'd2-4', t: 'MCD di polinomi: algoritmo di Euclide',
 f: 'MCD(' + i('f') + ', ' + i('g') + ') = MCD(' + i('g') + ', ' + i('r') + ') &nbsp; ; &nbsp; ' + i('r') + '<sub>' + i('i') + '−2</sub> = ' + i('q') + '<sub>' + i('i') + '</sub>' + i('r') + '<sub>' + i('i') + '−1</sub> + ' + i('r') + '<sub>' + i('i') + '</sub> &nbsp; ⇒ &nbsp; MCD = ' + fr(i('r') + '<sub>' + i('k') + '</sub>', 'coeff. direttore di ' + i('r') + '<sub>' + i('k') + '</sub>'),
 cond: 'r₋₁ = f, r₀ = g ≠ 0; ci si ferma al primo resto nullo: r_k è l\'ultimo resto non nullo. Il MCD è per definizione monico (coefficiente direttore 1).',
 nota: 'Errore tipico: dimenticare di normalizzare, o dividere per un coefficiente sbagliato (nell\'esempio 9/2, non 9/4). Polinomi che differiscono per una costante hanno gli stessi divisori.',
 fonte: 'p. 20–22 (D\'Adderio p. 13–14)',
 v: [['f', 'f', 'primo polinomio', TX, '', null, 'es. x^4 − 1'], ['g', 'g', 'secondo polinomio ≠ 0', TX, '', null, 'es. x^3 − x']],
 fn: function (v) {
  var p = leggiP(v.f, 'f'), q = leggiP(v.g, 'g'); if (!q.length) errore('g non può essere il polinomio nullo.');
  var r = K.mcd(p, q), s = B2().pstr;
  return [o('MCD(f, g)', 'monico', s(r.mcd)), o('r<sub>k</sub>', 'ultimo resto non nullo', s(r.ultimo)),
   'Divisioni: ' + r.righe.map(function (w, k) { return (k + 1) + ') resto ' + s(w.r); }).join(' ; ')];
 },
 primo: true, es: { d: { f: '2x^4 + 5x^3 + 10x^2 + 10x + 3', g: '2x^3 + x^2 + 4x + 2' }, r: 'x + 1/2', rif: 'Esempio 2.4, p. 21–22: MCD = x + 1/2' } });
f({ id: 'bezout-polinomi', b: 2, u: 'd2-5', t: 'Identità di Bézout per i polinomi',
 f: i('y') + '(' + i('x') + ') ' + i('f') + '(' + i('x') + ') + ' + i('z') + '(' + i('x') + ') ' + i('g') + '(' + i('x') + ') = MCD(' + i('f') + ', ' + i('g') + ')',
 cond: 'Si isolano i resti delle divisioni di Euclide e si sostituisce a ritroso; alla fine si moltiplica tutta la relazione per l\'inverso del coefficiente direttore dell\'ultimo resto, così a destra compare il MCD monico.',
 nota: 'y e z non sono unici: y + kg/MCD e z − kf/MCD vanno bene lo stesso. Il sito accetta qualunque coppia corretta.',
 fonte: 'p. 21–22 (D\'Adderio p. 14)',
 v: [['f', 'f', 'primo polinomio', TX, '', null, 'es. x^2 − 1'], ['g', 'g', 'secondo polinomio ≠ 0', TX, '', null, 'es. x^2 + x']],
 fn: function (v) {
  var p = leggiP(v.f, 'f'), q = leggiP(v.g, 'g'); if (!q.length) errore('g non può essere il polinomio nullo.');
  var r = K.mcd(p, q), s = B2().pstr;
  return [o('y', '', s(r.y)), o('z', '', s(r.z)), o('MCD', '= y·f + z·g', s(r.mcd))];
 },
 primo: true, es: { d: { f: '2x^4 + 5x^3 + 10x^2 + 10x + 3', g: '2x^3 + x^2 + 4x + 2' }, r: '−(1/9)x − 1/18', rif: 'Esempio 2.4, p. 22: y = −(2x + 1)/18, z = (2x² + 5x + 6)/18' } });
f({ id: 'resto-radice', b: 2, u: 'd2-6', t: 'Radici e fattori lineari (teorema del resto)',
 f: 'resto di ' + i('f') + ' : (' + i('x') + ' − ' + i('z') + '₀) = ' + i('f') + '(' + i('z') + '₀) &nbsp; ; &nbsp; ' + i('f') + '(' + i('z') + '₀) = 0 ⇔ (' + i('x') + ' − ' + i('z') + '₀) | ' + i('f'),
 cond: 'f di grado ≥ 1, z₀ ∈ C. Da f = q(x − z₀) + r, valutando in z₀ il termine q(z₀)(z₀ − z₀) si annulla qualunque sia q(z₀).',
 fonte: 'p. 22 (D\'Adderio p. 14)',
 v: [['f', 'f', 'polinomio', TX, '', null, 'es. x^3 − 2x + 4'], ['z0', 'z₀', 'numero (anche complesso)', TX, '', null, 'es. −2']],
 fn: function (v) {
  var p = leggiP(v.f, 'f'), z0 = leggiZ(v.z0, 'z₀'), r = K.resto(p, z0), s = B2().pstr;
  var zero = C().isZ(r.valore[0]) && C().isZ(r.valore[1]);
  return [o('f(z₀)', 'resto', B1().zstr(r.valore)), o('q', 'quoziente di f : (x − z₀)', s(r.q)), zero ? 'z₀ è radice: f = (x − z₀)·q.' : 'z₀ non è radice di f.'];
 },
 primo: true, es: { d: { f: 'x^3 - 2x + 4', z0: '-2' }, r: '0', rif: 'esempio costruito' } });
f({ id: 'fattorizzazione', b: 2, u: 'd2-6', t: 'Teorema fondamentale e fattorizzazione',
 f: i('f') + '(' + i('x') + ') = ' + i('a') + '<sub>' + i('n') + '</sub>(' + i('x') + ' − ' + i('z') + '₁)(' + i('x') + ' − ' + i('z') + '₂) ⋯ (' + i('x') + ' − ' + i('z') + '<sub>' + i('n') + '</sub>), &nbsp; ' + i('n') + ' = deg ' + i('f'),
 cond: 'Ogni polinomio di grado positivo a coefficienti complessi ha una radice in C (teorema fondamentale, senza dimostrazione); iterando si ottengono n radici contate con molteplicità (le z_i non sono per forza distinte).',
 nota: 'I fattori sono n, con indici da 1 a n. (x − 2)³(x + 1): radice 2 di molteplicità 3 e −1 di molteplicità 1, totale 4 = grado.',
 fonte: 'p. 23 (D\'Adderio p. 14–15)' });
f({ id: 'radici-coniugate', b: 2, u: 'd2-7', t: 'Polinomi reali: radici coniugate e fattori di grado 2',
 f: i('f') + ' ∈ R[' + i('x') + '], ' + i('f') + '(' + i('z') + '₀) = 0 ⇒ ' + i('f') + '(' + i('z̄') + '₀) = 0 &nbsp; ; &nbsp; (' + i('x') + ' − ' + i('z') + '₀)(' + i('x') + ' − ' + i('z̄') + '₀) = ' + i('x') + '² − 2 Re(' + i('z') + '₀) ' + i('x') + ' + |' + i('z') + '₀|²',
 cond: 'Solo con coefficienti reali (x − i ha la sola radice i). Se Im z₀ ≠ 0 il fattore di grado 2 ha coefficienti reali, non ha radici reali e divide f in R[x]. In R[x] si fattorizza in fattori di grado 1 e di grado 2 senza radici reali; se deg f è dispari c\'è almeno una radice reale.',
 nota: 'Un quadratico con radici reali (x² − 5x + 6) si scompone ancora: non è un fattore finale.',
 fonte: 'p. 23–24 (D\'Adderio p. 15)',
 v: [['z0', 'z₀', 'radice non reale', TX, '', null, 'es. 2 + 3i']],
 fn: function (v) {
  var z0 = leggiZ(v.z0, 'z₀'); if (C().isZ(z0[1])) return ['z₀ è reale: il fattore è x − z₀ (di grado 1), non serve il coniugato.'];
  var c = K.quadratico(z0), p = B2().poly([c[0], c[1], c[2]].map(function (x) { return [x, C().ZERO]; }));
  return [o('(x − z₀)(x − z̄₀)', 'fattore reale di grado 2', B2().pstr(p)), o('z̄₀', 'altra radice', B1().zstr(B1().zconj(z0)))];
 },
 primo: true, es: { d: { z0: '2 + 3i' }, r: 'x² − 4x + 13', rif: 'esempio p. 23: (x − (2 + 3i))(x − (2 − 3i)) = x² − 4x + 13' } });

/* =================================== BLOCCO 3 =================================== */
f({ id: 'vettori-operazioni', b: 3, u: 'd3-1', t: 'Somma, prodotto per scalare, vettore da P a Q',
 f: i('v') + ' + ' + i('u') + ' = (' + i('v') + '₁ + ' + i('u') + '₁, ' + i('v') + '₂ + ' + i('u') + '₂, ' + i('v') + '₃ + ' + i('u') + '₃) &nbsp; ; &nbsp; λ' + i('v') + ' = (λ' + i('v') + '₁, λ' + i('v') + '₂, λ' + i('v') + '₃) &nbsp; ; &nbsp; ' + i('PQ') + ' = ' + i('Q') + ' − ' + i('P'),
 cond: 'Somma: regola del parallelogramma. u e v sono proporzionali se u = λv con lo stesso λ su tutte le coordinate (λ > 0 stesso verso, λ < 0 verso opposto).',
 fonte: 'p. 24–25 (D\'Adderio p. 16–17)' });
f({ id: 'rette-piani-equazioni', b: 3, u: 'd3-2', t: 'Rette e piani: equazioni vettoriali e cartesiane',
 f: 'retta ' + i('D') + ': ' + i('w') + ' + λ' + i('v') + ' &nbsp; ; &nbsp; piano π: ' + i('w') + ' + λ' + i('v') + ' + μ' + i('u') + ' &nbsp; ; &nbsp; per due punti: ' + i('p') + ' + λ(' + i('p') + ' − ' + i('q') + ') &nbsp; ; &nbsp; π: ' + i('ax') + ' + ' + i('by') + ' + ' + i('cz') + ' = ' + i('d'),
 cond: 'Retta: v ≠ 0 (direttore). Piano: v, u non nulli e non proporzionali, altrimenti si ottiene una retta. Piano per tre punti non allineati: p + λ(p − q) + μ(p − r). In forma cartesiana la retta è un sistema di due equazioni (due piani non paralleli).',
 nota: 'Un punto sta sulla retta (sul piano) se lo stesso λ (la stessa coppia λ, μ) soddisfa tutte le equazioni parametriche. Per passare alla forma cartesiana si eliminano i parametri.',
 fonte: 'p. 25–26 (D\'Adderio p. 17–18)' });
f({ id: 'prodotto-scalare', b: 3, u: 'd3-3', t: 'Prodotto scalare e ortogonalità',
 f: ps(i('v'), i('w')) + ' = ' + i('v') + '₁' + i('w') + '₁ + ' + i('v') + '₂' + i('w') + '₂ + ' + i('v') + '₃' + i('w') + '₃ &nbsp; ; &nbsp; ' + i('v') + ' ⊥ ' + i('w') + ' ⇔ ' + ps(i('v'), i('w')) + ' = 0',
 cond: 'Il risultato è un numero. È bilineare e simmetrico, ⟨v, v⟩ ≥ 0 e = 0 solo per v = 0. Il vettore nullo è ortogonale a tutto.',
 fonte: 'p. 26 (D\'Adderio p. 19)',
 v: [['v', 'v', 'primo vettore', TX, '', null, 'es. (1, 2, 3)'], ['w', 'w', 'secondo vettore', TX, '', null, 'es. (2, −1, 0)']],
 fn: function (v) {
  var a = leggiV(v.v, 0, 'v'), b = leggiV(v.w, a.length, 'w (stesse componenti di v)'), d = K.scalare(a, b);
  return [o('⟨v, w⟩', '', fq(d)), C().isZ(d) ? 'v e w sono ortogonali.' : 'Non sono ortogonali: l\'angolo è ' + (C().sgn(d) > 0 ? 'acuto' : 'ottuso') + '.'];
 },
 primo: true, es: { d: { v: '(1, 1, -1)', w: '(1, 0, 1)' }, r: '0', rif: 'controllo p. 26: (1, 1, −1) è ortogonale ai direttori del piano x + y − z = −1' } });
f({ id: 'piano-normale', b: 3, u: 'd3-3', t: 'Piano per un punto con vettore normale',
 f: i('a') + '(' + i('x') + ' − ' + i('w') + '₁) + ' + i('b') + '(' + i('y') + ' − ' + i('w') + '₂) + ' + i('c') + '(' + i('z') + ' − ' + i('w') + '₃) = 0 &nbsp; ⇔ &nbsp; ' + i('ax') + ' + ' + i('by') + ' + ' + i('cz') + ' = ' + i('d') + ', &nbsp; ' + i('d') + ' = ' + ps('(' + i('a') + ', ' + i('b') + ', ' + i('c') + ')', i('w')),
 cond: 'w ∈ π e (a, b, c) ≠ 0 ortogonale a π. Viceversa, in π: ax + by + cz = d il vettore (a, b, c) è normale al piano.',
 fonte: 'p. 26 (D\'Adderio p. 19)',
 v: [['p', 'w', 'punto del piano', TX, '', null, 'es. (1, 0, 2)'], ['n', '(a, b, c)', 'vettore normale ≠ 0', TX, '', null, 'es. (1, 1, −1)']],
 fn: function (v) {
  var p = leggiV(v.p, 3, 'Il punto'), n = leggiV(v.n, 3, 'Il vettore normale'); if (C().isNull(n)) errore('Il vettore normale deve essere non nullo.');
  var r = K.pianoNormale(n, p); return [o('π', '', eqPiano(r.n, r.d)), o('d', '= ⟨(a, b, c), w⟩', fq(r.d))];
 },
 primo: true, es: { d: { p: '(1, 0, 2)', n: '(1, 1, -1)' }, r: 'x + y − z = −1', rif: 'Esempio 2.12, p. 26: piano x + y − z = −1' } });
f({ id: 'parallelismo-ortogonalita', b: 3, u: 'd3-4', t: 'Parallelismo e ortogonalità tra rette e piani',
 f: 'rette: ' + i('v') + '₁ ∥ ' + i('v') + '₂ / ' + ps(i('v') + '₁', i('v') + '₂') + ' = 0 &nbsp; ; &nbsp; piani: ' + i('n') + '₁ ∥ ' + i('n') + '₂ / ' + ps(i('n') + '₁', i('n') + '₂') + ' = 0 &nbsp; ; &nbsp; retta–piano: ' + ps(i('v'), i('n')) + ' = 0 (parallela) / ' + i('v') + ' ∥ ' + i('n') + ' (ortogonale)',
 cond: 'Per le rette si usa il direttore v, per i piani il vettore normale n (coefficienti dell\'equazione cartesiana). Due rette sono parallele se sono disgiunte e hanno direttori proporzionali; ortogonali se si incontrano e ⟨v₁, v₂⟩ = 0.',
 nota: 'Nello spazio due rette disgiunte possono essere sghembe. Direttori proporzionali non distinguono parallele da coincidenti, e ⟨v, n⟩ = 0 non esclude che la retta stia nel piano.',
 fonte: 'p. 26–27 (D\'Adderio p. 20)' });
f({ id: 'norma-distanza', b: 3, u: 'd3-5', t: 'Norma e distanza',
 f: nr(i('v')) + ' = ' + rt(ps(i('v'), i('v'))) + ' = ' + rt(i('v') + '₁² + ' + i('v') + '₂² + ' + i('v') + '₃²') + ' &nbsp; ; &nbsp; ' + i('d') + '(' + i('v') + ', ' + i('w') + ') = ' + nr(i('v') + ' − ' + i('w')) + ' &nbsp; ; &nbsp; ' + nr('λ' + i('v')) + ' = |λ| ' + nr(i('v')),
 cond: '‖v‖ ≥ 0 e ‖v‖ = 0 ⇔ v = 0 (somma di quadrati). Per Pitagora ‖v‖ è la distanza di v dall\'origine.',
 fonte: 'p. 27 (D\'Adderio p. 20–21)',
 v: [['v', 'v', 'primo vettore', TX, '', null, 'es. (3, 4, 0)'], ['w', 'w', 'secondo vettore', TX, '', null, 'es. (0, 0, 0)']],
 fn: function (v) {
  var a = leggiV(v.v, 0, 'v'), b = leggiV(v.w, a.length, 'w (stesse componenti di v)');
  return [o('d(v, w)', '= ‖v − w‖', C().strSqrt(C().norm2(C().vsub(a, b)))), o('‖v‖', '', C().strSqrt(C().norm2(a))), o('‖w‖', '', C().strSqrt(C().norm2(b)))];
 },
 primo: true, es: { d: { v: '(3, 4, 0)', w: '(0, 0, 0)' }, r: '5', rif: 'p. 27: ‖(3, 4, 0)‖ = 5' } });
f({ id: 'cauchy-schwarz', b: 3, u: 'd3-5', t: 'Cauchy–Schwarz e disuguaglianza triangolare',
 f: '|' + ps(i('v'), i('w')) + '| ≤ ' + nr(i('v')) + ' ' + nr(i('w')) + ' &nbsp; ; &nbsp; ' + nr(i('v') + ' + ' + i('w')) + ' ≤ ' + nr(i('v')) + ' + ' + nr(i('w')),
 cond: 'Cauchy–Schwarz: uguaglianza ⇔ v, w proporzionali. Triangolare: uguaglianza ⇔ proporzionali con ⟨v, w⟩ ≥ 0. Dimostrazione: ‖v − λw‖² ≥ 0 è un polinomio di secondo grado in λ con coefficiente direttore > 0, quindi Δ ≤ 0.',
 nota: 'Il verso conta: l\'ipotesi è Δ ≤ 0, non Δ ≥ 0. Nella triangolare si usa ⟨v, w⟩ ≤ |⟨v, w⟩| (proprietà del valore assoluto).',
 fonte: 'p. 27–28 (D\'Adderio p. 21–22)' });
f({ id: 'angolo-vettori', b: 3, u: 'd4-1', t: 'Angolo tra due vettori',
 f: 'cos θ = ' + fr(ps(i('v'), i('w')), nr(i('v')) + ' ' + nr(i('w'))) + ', &nbsp; θ ∈ [0, π] &nbsp; ; &nbsp; ' + ps(i('v'), i('w')) + ' = ' + nr(i('v')) + ' ' + nr(i('w')) + ' cos θ',
 cond: 'v, w non nulli. Il rapporto sta in [−1, 1] per Cauchy–Schwarz. ⟨v, w⟩ > 0 angolo acuto, = 0 retto, < 0 ottuso; stesso verso θ = 0, verso opposto θ = π.',
 nota: 'Tra vettori niente valore assoluto: il verso conta ((1, 0, 0) e (−2, 0, 0) formano 180°). Va diviso per il prodotto delle norme.',
 fonte: 'p. 30–31 (D\'Adderio p. 23)',
 v: [['v', 'v', 'primo vettore ≠ 0', TX, '', null, 'es. (1, 1, 0)'], ['w', 'w', 'secondo vettore ≠ 0', TX, '', null, 'es. (1, 0, 1)']],
 fn: function (v) {
  var a = leggiV(v.v, 0, 'v'), b = leggiV(v.w, a.length, 'w (stesse componenti di v)'), r = K.angolo(a, b, false);
  if (!r) return ['Con un vettore nullo l\'angolo non è definito.'];
  return [o('cos θ', '', r.cos), o('θ', '', gradi(r.rad) + ' (≈ ' + dec(r.rad) + ' rad)')];
 },
 primo: true, es: { d: { v: '(1, 1, 0)', w: '(1, 0, 1)' }, r: '1/2', rif: 'Esempio 4.2, p. 31: cos θ = 1/2, θ = π/3' } });
f({ id: 'angoli-rette-piani', b: 3, u: 'd4-2', t: 'Angoli tra rette e piani',
 f: 'rette: α = arccos ' + fr('|' + ps(i('v'), i('w')) + '|', nr(i('v')) + ' ' + nr(i('w'))) + ' &nbsp; ; &nbsp; piani: α = arccos ' + fr('|' + ps(i('n') + '₁', i('n') + '₂') + '|', nr(i('n') + '₁') + ' ' + nr(i('n') + '₂')) + ' &nbsp; ; &nbsp; retta–piano: α = arcsin ' + fr('|' + ps(i('v'), i('n')) + '|', nr(i('v')) + ' ' + nr(i('n'))),
 cond: 'Rette incidenti (direttori v, w), piani che si tagliano in una retta (normali n₁, n₂), retta che incontra il piano in un punto (direttore v, normale n). Il risultato sta in [0, π/2].',
 nota: 'Retta–piano usa arcsin: è il complementare dell\'angolo tra direttore e normale. I termini noti dei piani non contano.',
 fonte: 'p. 31–32 (D\'Adderio p. 23–24)',
 aiuto: 'Scegli il caso e scrivi i due vettori: direttori per le rette, normali (a, b, c) per i piani.',
 v: [['tipo', 'caso', 'oggetti', TX, '', [['rette', 'due rette'], ['piani', 'due piani'], ['rp', 'retta e piano']]], ['v', 'v₁', 'direttore (o prima normale)', TX, '', null, 'es. (1, 1, 0)'], ['w', 'v₂', 'direttore, normale (o seconda normale)', TX, '', null, 'es. (0, 1, 1)']],
 fn: function (v) {
  var a = leggiV(v.v, 3, 'Primo vettore'), b = leggiV(v.w, 3, 'Secondo vettore'), r = K.angolo(a, b, true);
  if (!r) return ['Servono vettori non nulli.'];
  if (v.tipo === 'rp') { var al = Math.asin(r.rapporto); return [o('sin α', '', r.cos), o('α', 'angolo retta–piano', gradi(al))]; }
  return [o('cos α', '', r.cos), o('α', v.tipo === 'piani' ? 'angolo tra i piani' : 'angolo tra le rette', gradi(r.rad))];
 },
 primo: true, es: { d: { tipo: 'piani', v: '(1, 1, 0)', w: '(0, 1, 1)' }, r: '1/2', rif: 'Esempio 4.4, p. 32: x + y = 0 e y + z = 3 formano 60°' } });
f({ id: 'proiezione', b: 3, u: 'd4-3', t: 'Proiezione ortogonale su un vettore',
 f: 'proj<sub>' + i('w') + '</sub>(' + i('v') + ') = ' + fr(ps(i('v'), i('w')), nr(i('w')) + '²') + ' ' + i('w') + ' &nbsp; ; &nbsp; ' + i('v') + ' − proj<sub>' + i('w') + '</sub>(' + i('v') + ') ⊥ ' + i('w') + ' &nbsp; ; &nbsp; ' + nr('proj<sub>' + i('w') + '</sub>(' + i('v') + ')') + ' = ' + fr('|' + ps(i('v'), i('w')) + '|', nr(i('w'))),
 cond: 'w ≠ 0 (v = 0 è ammesso). Si ricava da p = λw e ⟨v − λw, w⟩ = 0. La proiezione è il punto della retta generata da w più vicino a v. Con ⟨v, w⟩ < 0 il coefficiente è negativo: si proietta sulla retta, non sulla semiretta.',
 nota: 'Errori tipici: dividere per ‖w‖ invece di ‖w‖², o fermarsi al numero ⟨v, w⟩/‖w‖² senza moltiplicare per w.',
 fonte: 'p. 32–33 (D\'Adderio p. 24)',
 v: [['v', 'v', 'vettore da proiettare', TX, '', null, 'es. (3, 1, 2)'], ['w', 'w', 'direzione ≠ 0', TX, '', null, 'es. (1, 1, 0)']],
 fn: function (v) {
  var a = leggiV(v.v, 0, 'v'), b = leggiV(v.w, a.length, 'w (stesse componenti di v)'); if (C().isNull(b)) errore('w deve essere non nullo.');
  var r = K.proiezione(a, b);
  return [o('proj<sub>w</sub>(v)', '', vs(r.proj)), o('⟨v, w⟩/‖w‖²', 'coefficiente', fq(r.coeff)), o('v − proj', 'residuo, ortogonale a w', vs(r.residuo))];
 },
 primo: true, es: { d: { v: '(3, 1, 2)', w: '(1, 1, 0)' }, r: '(2, 2, 0)', rif: 'Esempio 4.6, p. 33: proiezione (2, 2, 0), residuo (1, −1, 2)' } });
f({ id: 'prodotto-vettoriale', b: 3, u: 'd4-4', t: 'Prodotto vettoriale e aree',
 f: i('v') + ' × ' + i('w') + ' = (' + i('v') + '₂' + i('w') + '₃ − ' + i('v') + '₃' + i('w') + '₂, &nbsp;' + i('v') + '₃' + i('w') + '₁ − ' + i('v') + '₁' + i('w') + '₃, &nbsp;' + i('v') + '₁' + i('w') + '₂ − ' + i('v') + '₂' + i('w') + '₁) &nbsp; ; &nbsp; ' + nr(i('v') + ' × ' + i('w')) + ' = ' + nr(i('v')) + ' ' + nr(i('w')) + ' sin θ',
 cond: 'Solo in R³. v × w è ortogonale a v e a w; è bilineare e antisimmetrico (v × w = −w × v), non associativo; v × w = 0 ⇔ v, w proporzionali. ‖v × w‖² = ‖v‖²‖w‖² − ⟨v, w⟩². Area del parallelogramma = ‖v × w‖, del triangolo = ½‖v × w‖.',
 nota: 'La seconda componente è v₃w₁ − v₁w₃ = −(v₁w₃ − v₃w₁): errore di segno frequente. e₁ × e₂ = e₃ (mano destra).',
 fonte: 'p. 33–34 (D\'Adderio p. 25)',
 v: [['v', 'v', 'primo vettore', TX, '', null, 'es. (1, 2, 0)'], ['w', 'w', 'secondo vettore', TX, '', null, 'es. (0, 1, 3)']],
 fn: function (v) {
  var a = leggiV(v.v, 3, 'v'), b = leggiV(v.w, 3, 'w'), r = K.vettoriale(a, b);
  return [o('v × w', '', vs(r.prod)), o('‖v × w‖', 'area del parallelogramma', C().strSqrt(r.norma2)), o('½‖v × w‖', 'area del triangolo', C().strSqrt(C().div(r.norma2, C().q(4))))];
 },
 primo: true, es: { d: { v: '(1, 2, 0)', w: '(0, 1, 3)' }, r: '(6, −3, 1)', rif: 'Esempio 4.8, p. 33–34: (6, −3, 1), norma √46' } });
f({ id: 'piano-prodotto-vettoriale', b: 3, u: 'd4-5', t: 'Equazione di un piano con il prodotto vettoriale',
 f: i('n') + ' = ' + i('v') + ' × ' + i('w') + ' &nbsp; ; &nbsp; ' + ps(i('n'), i('X') + ' − ' + i('P')) + ' = 0',
 cond: 'Piano per P con direzioni v, w non proporzionali (allora n ≠ 0). Per tre punti P, Q, R non allineati si usano v = Q − P e w = R − P.',
 fonte: 'p. 34 (D\'Adderio p. 26)',
 v: [['modo', 'dati', 'come è dato il piano', TX, '', [['dir', 'punto P e due direzioni v, w'], ['punti', 'tre punti P, Q, R']]], ['p', 'P', 'punto', TX, '', null, 'es. (1, 0, 2)'], ['v', 'v (o Q)', 'direzione o secondo punto', TX, '', null, 'es. (1, 1, 0)'], ['w', 'w (o R)', 'direzione o terzo punto', TX, '', null, 'es. (0, 1, 1)']],
 fn: function (v) {
  var p = leggiV(v.p, 3, 'P'), a = leggiV(v.v, 3, 'Secondo dato'), b = leggiV(v.w, 3, 'Terzo dato');
  if (v.modo === 'punti') { a = C().vsub(a, p); b = C().vsub(b, p); }
  var n = C().cross(a, b); if (C().isNull(n)) return ['v × w = 0: ' + (v.modo === 'punti' ? 'i tre punti sono allineati' : 'le direzioni sono proporzionali') + ', il piano non è determinato.'];
  return [o('π', '', eqPiano(n, C().dot(n, p))), o('n = v × w', 'normale', vs(n))];
 },
 primo: true, es: { d: { modo: 'dir', p: '(1, 0, 2)', v: '(1, 1, 0)', w: '(0, 1, 1)' }, r: 'x − y + z = 3', rif: 'esempio p. 34: n = (1, −1, 1), x − y + z = 3' } });

/* =================================== BLOCCO 4 =================================== */
f({ id: 'operazioni-righe', b: 4, u: 'd4s-2', t: 'Operazioni elementari sulle righe',
 f: i('R') + '<sub>' + i('i') + '</sub> ↔ ' + i('R') + '<sub>' + i('j') + '</sub> &nbsp; ; &nbsp; ' + i('R') + '<sub>' + i('i') + '</sub> ← λ' + i('R') + '<sub>' + i('i') + '</sub> (λ ≠ 0) &nbsp; ; &nbsp; ' + i('R') + '<sub>' + i('i') + '</sub> ← ' + i('R') + '<sub>' + i('i') + '</sub> + λ' + i('R') + '<sub>' + i('j') + '</sub> (' + i('i') + ' ≠ ' + i('j') + ')',
 cond: 'Sono reversibili, quindi non cambiano l\'insieme delle soluzioni. Vanno applicate a tutta la riga, termine noto compreso. Pivot = primo coefficiente non nullo di una riga.',
 nota: 'Con λ = 0 si perde un\'equazione. Mai dividere per un pivot nullo: si scambiano le righe.',
 fonte: 'p. 35–36, 39 (D\'Adderio p. 28–29)' });
f({ id: 'sistemi-esiti', b: 4, u: 'd4s-3', t: 'Quante soluzioni: il criterio dopo Gauss',
 f: '0 = ' + i('c') + ' (' + i('c') + ' ≠ 0) ⇒ impossibile &nbsp; ; &nbsp; pivot su ogni incognita ⇒ una sola &nbsp; ; &nbsp; altrimenti ∞, con ' + i('n') + ' − ' + i('r') + ' variabili libere',
 cond: 'n incognite, r pivot sui coefficienti. Il conteggio delle variabili libere descrive le soluzioni solo dopo aver controllato che non ci siano contraddizioni. Un sistema lineare ha 0, 1 o infinite soluzioni, mai esattamente 2.',
 nota: 'Una riga 0 = 0 da sola non garantisce infinite soluzioni: contano le incognite senza pivot. Il numero di equazioni non decide il numero di soluzioni. Un omogeneo non è mai impossibile.',
 fonte: 'p. 35–37, 41 (D\'Adderio p. 27–28)' });
f({ id: 'forma-ridotta', b: 4, u: 'd5-2', t: 'Forma a scalini ridotta e soluzioni di un sistema',
 f: '[' + i('a') + ' | ' + i('b') + '] → forma ridotta &nbsp; ⇒ &nbsp; ' + i('x') + ' = ' + i('p') + ' + λ₁' + i('v') + '₁ + ⋯ + λ<sub>' + i('k') + '</sub>' + i('v') + '<sub>' + i('k') + '</sub>',
 cond: 'Forma ridotta: righe nulle in basso; ogni pivot vale 1 ed è più a destra del precedente; nella colonna di un pivot gli altri coefficienti sono 0. È unica (non dipende dal percorso). Le variabili senza pivot sono libere; ponendole a 0 si trova una soluzione particolare p.',
 nota: 'Forma a scalini ≠ forma ridotta. La riga nulla rappresenta 0 = 0: non significa che le incognite siano nulle.',
 fonte: 'p. 40–41, 54 (D\'Adderio p. 29–30)',
 aiuto: 'Scrivi la matrice completa [a | b] per righe: numeri separati da spazi, righe separate da ";" (l\'ultima colonna è il termine noto).',
 v: [['ab', '[a | b]', 'matrice completa', TX, '', null, 'es. 1 2 −5 2; 2 −3 4 4; 4 1 −6 8']],
 fn: function (v) {
  var Ab = leggiRighe(v.ab, 'La matrice'); if (Ab[0].length < 2) errore('Servono almeno una colonna di coefficienti e il termine noto.');
  var r = K.ridotta(Ab), s = r.sol, out;
  if (s.tipo === 'nessuna') out = [o('soluzioni', '', 'nessuna: compare una riga (0 ⋯ 0 | c) con c ≠ 0')];
  else if (s.tipo === 'unica') out = [o('x', 'soluzione unica', vs(s.x0))];
  else out = [o('x', s.base.length + (s.base.length === 1 ? ' variabile libera' : ' variabili libere'), vs(s.x0) + s.base.map(function (b, k) { return ' + ' + 'λμνστ'[k % 5] + (k >= 5 ? k : '') + '·' + vs(b); }).join(''))];
  out.push(o('forma ridotta', 'pivot nelle colonne ' + r.pivots.map(function (p) { return p + 1; }).join(', '), ms(r.R)));
  return out;
 },
 primo: true, es: { d: { ab: '1 2 -5 2; 2 -3 4 4; 4 1 -6 8' }, r: '(2, 0, 0) + λ·(1, 2, 1)', rif: 'Esempio 5.2, p. 40: x = (2, 0, 0) + τ(1, 2, 1)' } });
f({ id: 'matrice-vettore', b: 4, u: 'd5-4', t: 'Prodotto matrice-vettore e sistema ax = b',
 f: '(' + i('ax') + ')<sub>' + i('i') + '</sub> = Σ<sub>' + i('j') + '</sub> ' + i('a') + '<sub>' + i('ij') + '</sub>' + i('x') + '<sub>' + i('j') + '</sub> &nbsp; ; &nbsp; ' + i('ax') + ' = ' + i('x') + '₁' + i('c') + '₁ + ⋯ + ' + i('x') + '<sub>' + i('t') + '</sub>' + i('c') + '<sub>' + i('t') + '</sub> &nbsp; ; &nbsp; (' + i('s') + ' × ' + i('t') + ')(' + i('t') + ' × 1) = ' + i('s') + ' × 1',
 cond: 'a ∈ M_{s×t}(R), x ∈ Rᵗ (colonna); c_j sono le colonne di a. Il sistema si scrive ax = b con a matrice dei coefficienti (non la completa). Risolvere ax = b = trovare con quali dosi combinare le colonne di a per ottenere b.',
 nota: 'Le colonne di a devono essere tante quante le componenti di x.',
 fonte: 'p. 42 (D\'Adderio p. 30–31)',
 v: [['a', 'a', 'matrice (righe separate da ";")', TX, '', null, 'es. 1 2 −5 2; 2 −3 4 4; 4 1 −6 8'], ['x', 'x', 'vettore', TX, '', null, 'es. (1, 2, 0, 1)']],
 fn: function (v) {
  var a = leggiRighe(v.a, 'La matrice'), x = leggiV(v.x, 0, 'x');
  if (x.length !== a[0].length) errore('x deve avere ' + a[0].length + ' componenti (tante quante le colonne di a).');
  return [o('ax', '(' + a.length + ' × ' + a[0].length + ')·(' + x.length + ' × 1) = ' + a.length + ' × 1', vs(K.matVett(a, x)))];
 },
 primo: true, es: { d: { a: '1 2 -5 2; 2 -3 4 4; 4 1 -6 8', x: '(1, 2, 0, 1)' }, r: '(7, 0, 14)', rif: 'Esempio 5.5, p. 42: (7, 0, 14)' } });
f({ id: 'rotazione', b: 4, u: 'd5-5', t: 'Matrice di rotazione e trasformazioni diagonali del piano',
 f: i('r') + '<sub>θ</sub> = <span style="white-space:nowrap">[cos θ &nbsp;−sin θ ; sin θ &nbsp;cos θ]</span> &nbsp; ; &nbsp; ρ<sub>θ</sub>(' + i('x') + ', ' + i('y') + ') = (' + i('x') + ' cos θ − ' + i('y') + ' sin θ, &nbsp;' + i('x') + ' sin θ + ' + i('y') + ' cos θ) &nbsp; ; &nbsp; diag(α, β): (' + i('x') + ', ' + i('y') + ') ↦ (α' + i('x') + ', β' + i('y') + ')',
 cond: 'Rotazione di θ in senso antiorario attorno all\'origine (come z ↦ e^{iθ}z). diag(k, k) omotetia; diag(1, −1) riflessione rispetto all\'asse x; diag(−1, 1) rispetto all\'asse y; diag(−1, −1) simmetria rispetto all\'origine; diag(1, 0) proiezione sull\'asse x (perde informazione).',
 nota: 'Controllo dei segni: con θ = π/2 si ha (1, 0) ↦ (0, 1). Il segno meno sta in alto a destra.',
 fonte: 'p. 43–44 (D\'Adderio p. 31–32)',
 aiuto: 'Angolo come multiplo di π (es. 1/2 per π/2): la matrice è esatta per gli angoli notevoli; l\'immagine del punto è approssimata se compaiono radici diverse.',
 v: [['a', 'θ/π', 'angolo diviso π', TX, '', null, 'es. 1/2'], ['p', '(x, y)', 'punto da ruotare', TX, '', null, 'es. (1, 0)']],
 fn: function (v) {
  var a = leggiQ(v.a, 'L\'angolo'), p = leggiV(v.p, 2, 'Il punto'), r = K.trig(a), x = C().toNum(p[0]), y = C().toNum(p[1]);
  var neg = function (s) { return s === '0' ? '0' : s[0] === '−' ? s.slice(1) : s[0] === '≈' ? '≈ ' + (s.slice(2)[0] === '−' ? s.slice(3) : '−' + s.slice(2)) : '−' + s; };
  var img = [x * r.num[0] - y * r.num[1], x * r.num[1] + y * r.num[0]];
  var esatta = r.esatto && (r.cos === '0' || r.sin === '0' || !/√/.test(r.cos + r.sin));
  var ix = esatta ? K.ruotaEsatto(a, p) : null;
  return [o('ρ<sub>θ</sub>(x, y)', esatta ? '' : 'approssimata', ix ? vs(ix) : '(' + dec(img[0]) + ', ' + dec(img[1]) + ')'), o('r<sub>θ</sub>', '', '( ' + r.cos + '   ' + neg(r.sin) + ' )\n( ' + r.sin + '   ' + r.cos + ' )')];
 },
 primo: true, es: { d: { a: '1/2', p: '(1, 0)' }, r: '(0, 1)', rif: 'controllo dei segni, p. 44: r_{π/2} manda (1, 0) in (0, 1)' } });
K.ruotaEsatto = function (a, p) { // solo se cos e sin sono razionali (multipli di π/2 o angoli con cos, sin ∈ Q)
 var b = B1(), c = b.cosN(a), s = b.sinN(a); if (!c || !s || (c.k !== BigInt(1) && !C().isZ(c.c)) || (s.k !== BigInt(1) && !C().isZ(s.c))) return null;
 var cq = c.c, sq = s.c;
 return [C().sub(C().mul(p[0], cq), C().mul(p[1], sq)), C().add(C().mul(p[0], sq), C().mul(p[1], cq))];
};
f({ id: 'linearita', b: 4, u: 'd6-3', t: 'Linearità della trasformazione associata',
 f: i('A') + '(' + i('v') + ' + ' + i('w') + ') = ' + i('A') + '(' + i('v') + ') + ' + i('A') + '(' + i('w') + '), &nbsp; ' + i('A') + '(λ' + i('v') + ') = λ' + i('A') + '(' + i('v') + ') &nbsp; ; &nbsp; ' + i('A') + '(λ₁' + i('v') + '₁ + ⋯ + λ<sub>' + i('k') + '</sub>' + i('v') + '<sub>' + i('k') + '</sub>) = λ₁' + i('A') + '(' + i('v') + '₁) + ⋯ + λ<sub>' + i('k') + '</sub>' + i('A') + '(' + i('v') + '<sub>' + i('k') + '</sub>)',
 cond: 'A(v) = av con a ∈ M_{s×t}(R): A va da Rᵗ (colonne) a Rˢ (righe). Conseguenze: A(0) = 0, A(−v) = −A(v), A(v − w) = A(v) − A(w).',
 nota: 'F(x) = 2x + 3 non è lineare (F(0) = 3). F(0) = 0 non basta: x² manda 0 in 0 ma F(1 + 1) = 4 ≠ 2.',
 fonte: 'p. 51 (D\'Adderio p. 35)' });
f({ id: 'sistemi-omogenei', b: 4, u: 'd6-4', t: 'Sistemi omogenei: le soluzioni sono un sottospazio',
 f: i('W') + '₀ = {' + i('x') + ' ∈ R<sup>' + i('t') + '</sup> : ' + i('ax') + ' = 0} &nbsp; ; &nbsp; ' + i('x') + ', ' + i('y') + ' ∈ ' + i('W') + '₀ ⇒ α' + i('x') + ' + β' + i('y') + ' ∈ ' + i('W') + '₀',
 cond: '0 è sempre soluzione: un omogeneo ha solo la soluzione nulla oppure infinite. Gauss dà W₀ = {λ₁v₁ + ⋯ + λ_kv_k}, una per ogni variabile libera: l\'origine, una retta, un piano per l\'origine…',
 fonte: 'p. 51–52 (D\'Adderio p. 36–37)' });
f({ id: 'soluzioni-struttura', b: 4, u: 'd6-5', t: 'Struttura delle soluzioni: W = p + W₀',
 f: i('W') + ' = ' + i('p') + ' + ' + i('W') + '₀ = {' + i('p') + ' + ' + i('v') + ' : ' + i('av') + ' = 0} &nbsp; ; &nbsp; ' + i('ax') + ' = ' + i('ay') + ' = ' + i('b') + ' ⇒ ' + i('a') + '(' + i('x') + ' − ' + i('y') + ') = 0',
 cond: 'p è una soluzione particolare (ap = b). Soluzione generale = particolare + generale dell\'omogeneo. Per b ≠ 0, a(αx + βy) = (α + β)b: una combinazione di soluzioni è soluzione solo se α + β = 1.',
 nota: 'Se b ≠ 0, W non contiene l\'origine: è un traslato (sottospazio affine), non un sottospazio. Soluzioni particolari diverse danno parametrizzazioni diverse dello stesso insieme.',
 fonte: 'p. 52–54 (D\'Adderio p. 38–39)' });

/* =================================== BLOCCO 5 =================================== */
f({ id: 'spazio-vettoriale', b: 5, u: 'd7-1', t: 'Spazio vettoriale: gli otto assiomi',
 f: i('u') + ' + (' + i('v') + ' + ' + i('w') + ') = (' + i('u') + ' + ' + i('v') + ') + ' + i('w') + ', &nbsp; 0<sub>' + i('V') + '</sub> + ' + i('v') + ' = ' + i('v') + ', &nbsp; ' + i('v') + ' + (−' + i('v') + ') = 0<sub>' + i('V') + '</sub>, &nbsp; ' + i('v') + ' + ' + i('w') + ' = ' + i('w') + ' + ' + i('v') + ', &nbsp; λ(μ' + i('v') + ') = (λμ)' + i('v') + ', &nbsp; λ(' + i('v') + ' + ' + i('w') + ') = λ' + i('v') + ' + λ' + i('w') + ', &nbsp; (λ + μ)' + i('v') + ' = λ' + i('v') + ' + μ' + i('v') + ', &nbsp; 1' + i('v') + ' = ' + i('v'),
 cond: 'Un insieme V con somma V × V → V e prodotto R × V → V (i risultati devono stare in V: chiusura). Lo spazio è la terna insieme + operazioni; non serve un prodotto tra vettori. Esempi: Rᵗ, R[x], M_{s×t}(R), C con scalari reali, funzioni Rˣ.',
 nota: '0_V non è per forza una lista di zeri (polinomio nullo, matrice nulla). Una retta che non passa per l\'origine non è uno spazio vettoriale.',
 fonte: 'p. 56–58 (D\'Adderio p. 40–41)' });
f({ id: 'conseguenze-assiomi', b: 5, u: 'd7-3', t: 'Conseguenze degli assiomi',
 f: '0' + i('v') + ' = 0<sub>' + i('V') + '</sub>, &nbsp; λ0<sub>' + i('V') + '</sub> = 0<sub>' + i('V') + '</sub>, &nbsp; (−1)' + i('v') + ' = −' + i('v') + ' &nbsp; ; &nbsp; λ' + i('v') + ' = 0<sub>' + i('V') + '</sub> ⇒ λ = 0 oppure ' + i('v') + ' = 0<sub>' + i('V') + '</sub>',
 cond: 'Si ricavano dagli assiomi con la cancellazione (a + b = a + c ⇒ b = c). Per 0v: (0 + 0)v = 0v + 0v, poi si cancella 0v. L\'opposto è unico.',
 nota: 'In 0v = 0_V a sinistra c\'è lo scalare 0, a destra il vettore nullo.',
 fonte: 'p. 57 (D\'Adderio p. 41–42)' });
f({ id: 'trasformazione-lineare', b: 5, u: 'd7-4', t: 'Trasformazione lineare tra spazi qualsiasi',
 f: i('A') + '(α' + i('v') + ' + β' + i('w') + ') = α' + i('A') + '(' + i('v') + ') + β' + i('A') + '(' + i('w') + ') &nbsp; ; &nbsp; ' + i('A') + '(0<sub>' + i('V') + '</sub>) = 0<sub>' + i('W') + '</sub>',
 cond: 'A: V → W, per ogni v, w ∈ V e α, β ∈ R (equivale ad additività + omogeneità). A(0) = 0 è necessaria ma non sufficiente. Esempi: matrici, derivata D(p) = p′, integrale.',
 nota: 'Va verificata in generale, non su numeri particolari; un controesempio basta per escluderla. T(x, y) = (x + 1, y) non è lineare.',
 fonte: 'p. 59–61 (D\'Adderio p. 42)' });
f({ id: 'criterio-sottospazio', b: 5, u: 'd7-5', t: 'Criterio dei sottospazi',
 f: '0 ∈ ' + i('W') + ', &nbsp; ' + i('v') + ', ' + i('w') + ' ∈ ' + i('W') + ' ⇒ ' + i('v') + ' + ' + i('w') + ' ∈ ' + i('W') + ', &nbsp; λ ∈ R, ' + i('v') + ' ∈ ' + i('W') + ' ⇒ λ' + i('v') + ' ∈ ' + i('W'),
 cond: 'W ⊆ V è un sottospazio se e solo se valgono le tre condizioni (equivale a 0 ∈ W e αu + βv ∈ W). Primo test: se 0 ∉ W non è un sottospazio.',
 nota: 'Controesempi: retta per l\'origine privata di un punto (manca la chiusura per scalari); unione di due rette distinte (manca la chiusura per somma).',
 fonte: 'p. 61–62, 67 (D\'Adderio p. 43)' });
f({ id: 'nucleo-immagine', b: 5, u: 'd8-1', t: 'Nucleo e immagine',
 f: 'Ker ' + i('A') + ' = {' + i('v') + ' ∈ ' + i('V') + ' : ' + i('A') + '(' + i('v') + ') = 0} ⊆ ' + i('V') + ' &nbsp; ; &nbsp; Im ' + i('A') + ' = ' + i('A') + '(' + i('V') + ') ⊆ ' + i('W') + ' &nbsp; ; &nbsp; ' + i('A') + '⁻¹(' + i('Y') + ') = {' + i('v') + ' : ' + i('A') + '(' + i('v') + ') ∈ ' + i('Y') + '}',
 cond: 'A lineare: immagini e preimmagini di sottospazi sono sottospazi; in particolare Ker A (nel dominio) e Im A (nel codominio). Per A(x) = ax: Ker A = soluzioni di ax = 0, Im A = sottospazio generato dalle colonne di a.',
 nota: 'La preimmagine di un vettore non nullo (P⁻¹({(1, 1, 0)})) non è un sottospazio: l\'ipotesi è che Y sia un sottospazio. A⁻¹(Y) non richiede che A sia invertibile.',
 fonte: 'p. 65–66, 68 (D\'Adderio p. 44–45)' });
f({ id: 'somma-sottospazi', b: 5, u: 'd8-2', t: 'Somma di sottospazi e somma diretta',
 f: i('W') + '₁ + ' + i('W') + '₂ = {' + i('w') + '₁ + ' + i('w') + '₂ : ' + i('w') + '<sub>' + i('i') + '</sub> ∈ ' + i('W') + '<sub>' + i('i') + '</sub>} = ⟨' + i('W') + '₁ ∪ ' + i('W') + '₂⟩ &nbsp; ; &nbsp; ' + i('W') + '₁ ⊕ ' + i('W') + '₂ ⇔ ' + i('W') + '₁ ∩ ' + i('W') + '₂ = {0}',
 cond: 'La somma è un sottospazio, contiene W₁ e W₂ ed è il più piccolo che li contiene. Se è diretta, ogni vettore della somma si scrive in modo unico come w₁ + w₂. In pratica: si uniscono i generatori.',
 nota: 'La somma non è l\'unione. Somma diretta non significa somma uguale a V.',
 fonte: 'p. 67, 77 (D\'Adderio p. 45–46)' });
f({ id: 'intersezione-sottospazi', b: 5, u: 'd8-3', t: 'Intersezione di sottospazi',
 f: '⋂ ' + i('W') + '<sub>' + i('i') + '</sub> = {' + i('v') + ' ∈ ' + i('V') + ' : ' + i('v') + ' ∈ ' + i('W') + '<sub>' + i('i') + '</sub> per ogni ' + i('i') + '}',
 cond: 'L\'intersezione di una famiglia qualsiasi di sottospazi è un sottospazio. Se i sottospazi sono dati da equazioni, si mettono a sistema tutte le equazioni insieme.',
 fonte: 'p. 67–68 (D\'Adderio p. 46)' });
f({ id: 'sottospazio-generato', b: 5, u: 'd8-4', t: 'Combinazioni lineari e sottospazio generato',
 f: '⟨' + i('X') + '⟩ = {λ₁' + i('v') + '₁ + ⋯ + λ<sub>' + i('k') + '</sub>' + i('v') + '<sub>' + i('k') + '</sub> : ' + i('v') + '<sub>' + i('i') + '</sub> ∈ ' + i('X') + ', λ<sub>' + i('i') + '</sub> ∈ R} &nbsp; ; &nbsp; ⟨∅⟩ = {0}',
 cond: 'Ogni combinazione usa un numero finito di vettori, anche se X è infinito. ⟨X⟩ è un sottospazio (il più piccolo che contiene X). v ∈ ⟨v₁, …, v_k⟩ ⇔ il sistema con matrice [v₁ ⋯ v_k | v] è compatibile.',
 fonte: 'p. 52, 68 (D\'Adderio p. 46–47)',
 aiuto: 'Scrivi i generatori separati da ";" e il vettore da controllare: se sta nel sottospazio generato, il sito trova i coefficienti.',
 v: [['X', 'v₁; …; v<sub>k</sub>', 'generatori', TX, '', null, 'es. (1, 0, 1); (0, 1, 1)'], ['v', 'v', 'vettore da controllare', TX, '', null, 'es. (2, 3, 5)']],
 fn: function (v) {
  var X = leggiRighe(v.X, 'I generatori'), w = leggiV(v.v, X[0].length, 'v (stesse componenti dei generatori)'), c = K.inSpan(X, w);
  if (!c) return [o('v ∈ ⟨X⟩?', '', 'no: il sistema [v₁ ⋯ v_k | v] è impossibile')];
  return [o('v ∈ ⟨X⟩?', '', 'sì'), o('v', 'una scelta dei coefficienti', combo(c))];
 },
 primo: true, es: { d: { X: '(1, 0, 1); (0, 1, 1)', v: '(2, 3, 5)' }, r: 'sì', rif: 'esempio costruito: (2, 3, 5) = 2(1, 0, 1) + 3(0, 1, 1)' } });
f({ id: 'generatori', b: 5, u: 'd8-5', t: 'Insiemi di generatori', int: true,
 f: i('X') + ' genera ' + i('V') + ' ⇔ ⟨' + i('X') + '⟩ = ' + i('V') + ' &nbsp; ; &nbsp; ⟨' + i('X') + '⟩ = ⟨' + i('X') + ' ∖ {' + i('x') + '}⟩ ⇔ ' + i('x') + ' ∈ ⟨' + i('X') + ' ∖ {' + i('x') + '}⟩',
 cond: 'Ogni v ∈ V si scrive come combinazione dei generatori in almeno un modo (esistenza, non unicità). La domanda "generano?" va riferita a uno spazio preciso: (1, 0, 0), (0, 1, 0) generano il piano xy, non R³. Si può togliere un vettore senza cambiare lo span se e solo se è combinazione dei rimanenti.',
 fonte: 'p. 68 (D\'Adderio p. 47–49)' });
f({ id: 'indipendenza', b: 5, u: 'd8-6', t: 'Indipendenza lineare', int: true,
 f: 'λ₁' + i('v') + '₁ + ⋯ + λ<sub>' + i('k') + '</sub>' + i('v') + '<sub>' + i('k') + '</sub> = 0 ⇒ λ₁ = ⋯ = λ<sub>' + i('k') + '</sub> = 0',
 cond: 'Dipendenti ⇔ uno dei vettori è combinazione degli altri. Una lista con il vettore nullo è dipendente; ∅ è indipendente. In Rⁿ: indipendenti ⇔ ax = 0 ha solo la soluzione nulla, con a la matrice che li ha come colonne (rango = numero di vettori).',
 nota: 'Indipendenza = unicità della scrittura; generazione = esistenza. Sono due condizioni diverse.',
 fonte: 'p. 68–70 (D\'Adderio p. 49–50)',
 aiuto: 'Scrivi i vettori separati da ";". Se sono dipendenti, il sito dà una relazione non banale.',
 v: [['X', 'v₁; …; v<sub>k</sub>', 'vettori', TX, '', null, 'es. (1, 0); (2, 0); (1, 1)']],
 fn: function (v) {
  var X = leggiRighe(v.X, 'I vettori'), r = K.rango(colonne(X));
  if (r.dimKer === 0) return [o('indipendenti?', '', 'sì: rango ' + r.rank + ' = numero di vettori')];
  var rel = combo(r.baseKer[0]);
  return [o('indipendenti?', '', 'no: rango ' + r.rank + ' < ' + X.length + ' vettori'), o('relazione', 'non banale', rel + ' = 0')];
 },
 primo: true, es: { d: { X: '(1, 0); (2, 0); (1, 1)' }, r: 'no: rango 2 < 3 vettori', rif: 'Es. 9.5(3), p. 71: 2(1, 0) − (2, 0) + 0(1, 1) = 0' } });

/* =================================== BLOCCO 6 =================================== */
f({ id: 'base', b: 6, u: 'd9-1', t: 'Base: tre definizioni equivalenti',
 f: i('X') + ' base di ' + i('V') + ' ⇔ indipendente e genera ' + i('V') + ' ⇔ generatori minimali ⇔ indipendenti massimali',
 cond: 'Bisogna sempre dire di quale spazio X è base. Se X è indipendente e v ∉ ⟨X⟩ (non basta v ∉ X), allora X ∪ {v} è indipendente. Completamento: ogni insieme indipendente si completa a una base scegliendo tra i vettori di un insieme di generatori; ogni spazio ha una base.',
 nota: 'La base di {0} è ∅, non {0} (che è dipendente). Base canonica di Rᵗ: e₁, …, e_t; di R[x]: {1, x, x², …} (infinita).',
 fonte: 'p. 70–72 (D\'Adderio p. 51–52)' });
f({ id: 'contare-vettori', b: 6, u: 'd9-3', t: 'Quanti vettori: |X| e dim V',
 f: '|' + i('X') + '| < ' + i('d') + ' ⇒ non genera &nbsp; ; &nbsp; |' + i('X') + '| > ' + i('d') + ' ⇒ dipendente &nbsp; ; &nbsp; |' + i('X') + '| = ' + i('d') + ': base ⇔ indipendente ⇔ genera',
 cond: 'dim V = d < ∞. Con esattamente d vettori basta una sola delle due verifiche (non nessuna: (1, 0, 0), (0, 1, 0), (1, 1, 0) sono 3 ma non sono una base di R³).',
 nota: 'Due vettori di R³ non sono mai una base di R³; in R² due vettori non sulla stessa retta per l\'origine sono una base.',
 fonte: 'p. 73 (D\'Adderio p. 52–53)',
 aiuto: 'Scrivi i vettori di Rⁿ separati da ";": il sito confronta il loro numero con n e calcola il rango.',
 v: [['X', 'v₁; …; v<sub>k</sub>', 'vettori di Rⁿ', TX, '', null, 'es. (1, 0, 0); (0, 1, 0); (1, 1, 0)']],
 fn: function (v) {
  var X = leggiRighe(v.X, 'I vettori'), n = X[0].length, k = X.length, r = K.rango(colonne(X)).rank;
  var ind = r === k, gen = r === n;
  return [o('base di R' + sup(n) + '?', '', ind && gen ? 'sì' : 'no'),
   (k < n ? '|X| = ' + k + ' < ' + n + ': non possono generare. ' : k > n ? '|X| = ' + k + ' > ' + n + ': sono per forza dipendenti. ' : '|X| = n: basta una verifica. ') +
   'Rango ' + r + ': ' + (ind ? 'indipendenti' : 'dipendenti') + ', ' + (gen ? 'generano R' + sup(n) : 'non generano R' + sup(n) + ' (generano un sottospazio di dimensione ' + r + ')') + '.'];
 },
 primo: true, es: { d: { X: '(1, 0, 0); (0, 1, 0); (1, 1, 0)' }, r: 'no', rif: 'p. 73: tre vettori di R³ che non sono una base' } });
f({ id: 'dimensioni-notevoli', b: 6, u: 'd9-3', t: 'Dimensioni da ricordare',
 f: 'dim R<sup>' + i('t') + '</sup> = ' + i('t') + ', &nbsp; dim<sub>R</sub> C = 2, &nbsp; dim M<sub>' + i('s') + '×' + i('t') + '</sub>(R) = ' + i('st') + ', &nbsp; dim R<sub>' + i('n') + '</sub>[' + i('x') + '] = ' + i('n') + ' + 1, &nbsp; dim {0} = 0, &nbsp; dim Hom(' + i('V') + ', ' + i('W') + ') = dim ' + i('V') + ' · dim ' + i('W'),
 cond: 'La dimensione è il numero di vettori di una base (tutte le basi hanno lo stesso numero di elementi). R[x] ha dimensione infinita. Un sottospazio ha dimensione ≤ quella dello spazio, e se sono uguali (in dimensione finita) coincide con esso. Ogni V di dimensione d è isomorfo a Rᵈ.',
 nota: 'R_n[x] = polinomi di grado ≤ n: base 1, x, …, xⁿ, quindi n + 1 vettori. Le soluzioni di ax = 0 con t incognite e r pivot hanno dimensione t − r.',
 fonte: 'p. 72–73, 75, 86 (D\'Adderio p. 52–53)' });
f({ id: 'coordinate', b: 6, u: 'd9-4', t: 'Coordinate in una base ordinata',
 f: i('v') + ' = ' + i('x') + '₁' + i('e') + '₁ + ⋯ + ' + i('x') + '<sub>' + i('d') + '</sub>' + i('e') + '<sub>' + i('d') + '</sub> &nbsp; ⇒ &nbsp; [' + i('v') + ']<sub>' + i('E') + '</sub> = (' + i('x') + '₁, …, ' + i('x') + '<sub>' + i('d') + '</sub>)',
 cond: 'E base ordinata: la generazione dà l\'esistenza delle coordinate, l\'indipendenza la loro unicità. Cambiando l\'ordine dei vettori della base cambia l\'ordine delle coordinate. In Rⁿ si risolve il sistema con i vettori di E in colonna.',
 fonte: 'p. 74 (D\'Adderio p. 53–54)',
 aiuto: 'Scrivi i vettori della base E (in ordine, separati da ";") e il vettore v.',
 v: [['E', 'e₁; …; e<sub>d</sub>', 'base ordinata di Rⁿ', TX, '', null, 'es. (1, 1); (1, 0)'], ['v', 'v', 'vettore', TX, '', null, 'es. (3, 1)']],
 fn: function (v) {
  var E = leggiRighe(v.E, 'La base'), w = leggiV(v.v, E[0].length, 'v (stesse componenti dei vettori della base)');
  if (E.length !== E[0].length) return ['In R' + E[0].length + ' una base ha ' + E[0].length + ' vettori: ne hai scritti ' + E.length + '.'];
  var x = K.coordinate(E, w); if (!x) return ['I vettori scritti sono dipendenti: non sono una base.'];
  return [o('[v]<sub>E</sub>', 'coordinate', vs(x))];
 },
 primo: true, es: { d: { E: '(1, 1); (1, 0)', v: '(3, 1)' }, r: '(1, 2)', rif: 'Es. 9.19(2), p. 74: (3, 1) = 1·(1, 1) + 2·(1, 0)' } });
f({ id: 'isomorfismi', b: 6, u: 'd9-5', t: 'Isomorfismi lineari',
 f: i('A') + ': ' + i('V') + ' → ' + i('W') + ' isomorfismo ⇔ lineare e bigettiva &nbsp; ; &nbsp; ' + i('V') + ' ≅ ' + i('W') + ' ⇔ dim ' + i('V') + ' = dim ' + i('W') + ' &nbsp; ; &nbsp; dim ' + i('V') + ' = ' + i('d') + ' ⇒ ' + i('V') + ' ≅ R<sup>' + i('d') + '</sup>',
 cond: 'L\'inversa di un isomorfismo è lineare. L\'isomorfismo con Rᵈ è dato dalle coordinate in una base (dipende dalla base, d no). Il risultato V ≅ W ⇔ stessa dimensione è per spazi di dimensione finita.',
 nota: 'Esistere un isomorfismo non vuol dire che una trasformazione assegnata lo sia (la trasformazione nulla R² → R² non lo è).',
 fonte: 'p. 74–75, 81 (D\'Adderio p. 54–55)' });
f({ id: 'grassmann', b: 6, u: 'd10-1', t: 'Formula di Grassmann',
 f: 'dim(' + i('W') + '₁ + ' + i('W') + '₂) + dim(' + i('W') + '₁ ∩ ' + i('W') + '₂) = dim ' + i('W') + '₁ + dim ' + i('W') + '₂',
 cond: 'W₁, W₂ sottospazi di V di dimensione finita. Se W₁ ∩ W₂ = {0} la dimensione della somma è la somma delle dimensioni. Se dim V = n: dim(W₁ ∩ W₂) ≥ dim W₁ + dim W₂ − n.',
 nota: 'L\'intersezione corregge il doppio conteggio delle direzioni comuni. Dimostrazione: si completa una base di W₁ ∩ W₂ a basi di W₁ e di W₂.',
 fonte: 'p. 77–78 (D\'Adderio p. 56)',
 v: [['s', 'dim(W₁+W₂)', 'dimensione della somma', '', ''], ['n', 'dim(W₁∩W₂)', 'dimensione dell\'intersezione', '', ''], ['d1', 'dim W₁', '', '', ''], ['d2', 'dim W₂', '', '', '']],
 eq: { s: function (v) { return v.d1 + v.d2 - v.n; }, n: function (v) { return v.d1 + v.d2 - v.s; }, d1: function (v) { return v.s + v.n - v.d2; }, d2: function (v) { return v.s + v.n - v.d1; } },
 extra: function (v) {
  var L = [v.s, v.n, v.d1, v.d2];
  if (L.some(function (x) { return x < 0 || !Number.isInteger(x); })) return ['Attenzione: le dimensioni devono essere interi ≥ 0, questi dati non sono possibili.'];
  if (v.n > Math.min(v.d1, v.d2) || v.s < Math.max(v.d1, v.d2)) return ['Attenzione: deve essere dim(W₁∩W₂) ≤ min(dim W₁, dim W₂) ≤ max(dim W₁, dim W₂) ≤ dim(W₁+W₂).'];
  return [v.n === 0 ? 'Intersezione {0}: la somma è diretta.' : 'Le direzioni comuni sono ' + v.n + '.'];
 },
 es: { d: { d1: 2, d2: 2, n: 1 }, x: 's', r: 3, rif: 'Esempio 10.2, p. 78: due piani distinti di R³, dim(W₁ + W₂) = 2 + 2 − 1 = 3' } });
f({ id: 'formula-dimensione', b: 6, u: 'd10-2', t: 'Formula della dimensione (nucleo e immagine)',
 f: 'dim ' + i('V') + ' = dim Ker ' + i('A') + ' + dim Im ' + i('A') + ' &nbsp; ; &nbsp; per ' + i('a') + ' ∈ M<sub>' + i('s') + '×' + i('t') + '</sub>: dim Ker = ' + i('t') + ' − ' + i('r') + ', &nbsp; dim Im = ' + i('r'),
 cond: 'A: V → W lineare, V di dimensione finita; r = numero di pivot (rango). Non dice che V = Ker A + Im A: nucleo e immagine stanno in spazi diversi.',
 nota: 'Contano le colonne (dimensione del dominio), non le righe.',
 fonte: 'p. 78–79 (D\'Adderio p. 56–59)',
 v: [['V', 'dim V', 'dimensione del dominio (colonne)', '', ''], ['k', 'dim Ker A', 'nucleo', '', ''], ['r', 'rank A', '= dim Im A', '', '']],
 eq: { V: function (v) { return v.k + v.r; }, k: function (v) { return v.V - v.r; }, r: function (v) { return v.V - v.k; } },
 extra: function (v) { return [v.V, v.k, v.r].some(function (x) { return x < 0 || !Number.isInteger(x); }) ? ['Attenzione: le dimensioni devono essere interi ≥ 0.'] : [v.k === 0 ? 'Nucleo nullo: A è iniettiva.' : 'A non è iniettiva (nucleo di dimensione ' + v.k + ').']; },
 es: { d: { V: 3, r: 2 }, x: 'k', r: 1, rif: 'Esempio 10.5, p. 79: matrice 2 × 3 di rango 2, nucleo di dimensione 1' } });
f({ id: 'rango-basi', b: 6, u: 'd10-2', t: 'Rango, basi di nucleo e immagine con Gauss',
 f: 'rank ' + i('a') + ' = n. di pivot ≤ min{' + i('s') + ', ' + i('t') + '} &nbsp; ; &nbsp; base di Im = colonne di ' + i('a') + ' nelle posizioni dei pivot &nbsp; ; &nbsp; base di Ker = un vettore per ogni variabile libera',
 cond: 'Le colonne di a sono le immagini della base canonica e generano Im A. Dalla forma ridotta si leggono gli INDICI delle colonne pivot; i vettori si prendono dalla matrice di partenza (le operazioni di riga conservano le relazioni tra colonne, non lo spazio che generano).',
 nota: 'Errore tipico: prendere le colonne della matrice ridotta come base dell\'immagine.',
 fonte: 'p. 73, 79 (D\'Adderio p. 57–59)',
 aiuto: 'Scrivi la matrice a per righe (numeri separati da spazi, righe separate da ";").',
 v: [['a', 'a', 'matrice', TX, '', null, 'es. 1 0 1; 0 1 1']],
 fn: function (v) {
  var a = leggiRighe(v.a, 'La matrice'), r = K.rango(a);
  return [o('rank a', 'n. di pivot', String(r.rank)), o('dim Ker', '= ' + a[0].length + ' − ' + r.rank, String(r.dimKer)),
   o('base di Im', 'colonne ' + r.pivots.map(function (p) { return p + 1; }).join(', ') + ' di a', r.baseIm.length ? r.baseIm.map(vs).join(', ') : '∅ (Im = {0})'),
   o('base di Ker', '', r.baseKer.length ? r.baseKer.map(vs).join(', ') : '∅ (Ker = {0})')];
 },
 primo: true, es: { d: { a: '1 0 1; 0 1 1' }, r: '2', rif: 'Esempio 10.5, p. 79: rango 2, nucleo di dimensione 1' } });
f({ id: 'criteri-isomorfismo', b: 6, u: 'd10-3', t: 'Criteri di iniettività, suriettività, isomorfismo',
 f: i('A') + ' iniettiva ⇔ Ker ' + i('A') + ' = {0} &nbsp; ; &nbsp; ' + i('A') + ' suriettiva ⇔ rank ' + i('A') + ' = dim ' + i('W') + ' &nbsp; ; &nbsp; dim ' + i('V') + ' = dim ' + i('W') + ': iniettiva ⇔ suriettiva ⇔ isomorfismo',
 cond: 'A: V → W lineare tra spazi di dimensione finita. Se dim V > dim W nessuna A è iniettiva; se dim V < dim W nessuna è suriettiva; con dimensioni diverse nessuna è un isomorfismo. A(v) = A(w) ⇔ A(v − w) = 0.',
 fonte: 'p. 80 (D\'Adderio p. 59–60)',
 aiuto: 'Scrivi le dimensioni di dominio e codominio e il rango (numero di pivot della matrice).',
 v: [['V', 'dim V', 'dominio', '', ''], ['W', 'dim W', 'codominio', '', ''], ['r', 'rank A', 'rango', '', '']],
 fn: function (v) {
  if ([v.V, v.W, v.r].some(function (x) { return x < 0 || !Number.isInteger(x); })) errore('Scrivi interi ≥ 0.');
  if (v.r > Math.min(v.V, v.W)) return ['Impossibile: il rango è al massimo min(dim V, dim W) = ' + Math.min(v.V, v.W) + '.'];
  var k = v.V - v.r, inj = k === 0, sur = v.r === v.W;
  return [o('A', '', inj && sur ? 'isomorfismo' : inj ? 'iniettiva, non suriettiva' : sur ? 'suriettiva, non iniettiva' : 'né iniettiva né suriettiva'), o('dim Ker A', '= dim V − rank', String(k))];
 },
 primo: true, es: { d: { V: 3, W: 2, r: 2 }, r: 'suriettiva, non iniettiva', rif: 'Esempio 10.5, p. 79: R³ → R² di rango 2' } });
f({ id: 'trasformazione-su-base', b: 6, u: 'd10-4', t: 'Una trasformazione è determinata dalle immagini di una base',
 f: i('A') + '(α₁' + i('e') + '₁ + ⋯ + α<sub>' + i('d') + '</sub>' + i('e') + '<sub>' + i('d') + '</sub>) = α₁' + i('A') + '(' + i('e') + '₁) + ⋯ + α<sub>' + i('d') + '</sub>' + i('A') + '(' + i('e') + '<sub>' + i('d') + '</sub>) &nbsp; ; &nbsp; Im ' + i('A') + ' = ⟨' + i('A') + '(' + i('e') + '₁), …, ' + i('A') + '(' + i('e') + '<sub>' + i('d') + '</sub>)⟩',
 cond: 'E base di V: le immagini dei vettori di base si possono assegnare liberamente e determinano un\'unica A lineare. A iniettiva ⇔ A(e_i) indipendenti; suriettiva ⇔ generano W; isomorfismo ⇔ sono una base di W.',
 nota: 'Se i vettori assegnati non sono una base (v₃ = v₁ + v₂), le immagini non sono libere: A(v₃) = A(v₁) + A(v₂).',
 fonte: 'p. 80–81 (D\'Adderio p. 60–61)' });
f({ id: 'matrice-trasformazione', b: 6, u: 'd10-5', t: 'Matrice di una trasformazione nelle basi E e F',
 f: i('A') + '(' + i('e') + '<sub>' + i('j') + '</sub>) = Σ<sub>' + i('i') + '</sub> ' + i('A') + '<sub>' + i('ij') + '</sub>' + i('f') + '<sub>' + i('i') + '</sub> &nbsp; ⇒ &nbsp; ' + i('m') + '<sub>' + i('F') + ',' + i('E') + '</sub>(' + i('A') + ') = [' + i('A') + '<sub>' + i('ij') + '</sub>] ∈ M<sub>' + i('s') + '×' + i('t') + '</sub>(R)',
 cond: 'E base del dominio (t vettori, colonne), F base del codominio (s vettori, righe). La colonna j contiene le coordinate di A(e_j) nella base F ("immagini in colonna"). Procedimento: calcola A(e_j), esprimilo in F, scrivi i coefficienti in colonna.',
 nota: 'Non vanno le componenti canoniche delle immagini ma le loro coordinate in F. In Rⁿ: m_F,E(A) = [F]⁻¹·a·[E], con a la matrice nelle basi canoniche e [E], [F] i vettori delle basi in colonna.',
 fonte: 'p. 82, 91 (D\'Adderio p. 61–62)',
 aiuto: 'a = matrice di A nelle basi canoniche (righe separate da ";"); E e F = vettori delle basi, separati da ";".',
 v: [['a', 'a', 'matrice nelle basi canoniche', TX, '', null, 'es. 1 2; 3 −1'], ['E', 'E', 'base del dominio', TX, '', null, 'es. (1, 0); (1, 1)'], ['F', 'F', 'base del codominio', TX, '', null, 'es. (1, 0); (1, 1)']],
 fn: function (v) {
  var a = leggiRighe(v.a, 'La matrice a'), E = leggiRighe(v.E, 'La base E'), Fb = leggiRighe(v.F, 'La base F');
  if (E.length !== a[0].length || E[0].length !== a[0].length) errore('E deve avere ' + a[0].length + ' vettori con ' + a[0].length + ' componenti (le colonne di a).');
  if (Fb.length !== a.length || Fb[0].length !== a.length) errore('F deve avere ' + a.length + ' vettori con ' + a.length + ' componenti (le righe di a).');
  var m = K.matriceTrasf(a, E, Fb); if (!m) return ['E o F non sono basi (vettori dipendenti).'];
  return [o('m<sub>F,E</sub>(A)', '', ms(m))].concat(E.map(function (e, j) { return 'A(e' + '₁₂₃₄₅₆₇₈'[j] + ') = ' + vs(C().matvec(a, e)) + ', coordinate in F: ' + vs(m.map(function (r) { return r[j]; })); }));
 },
 primo: true, es: { d: { a: '1 2; 3 -1', E: '(1, 0); (1, 1)', F: '(1, 0); (1, 1)' }, r: '( −2  1 )\n(  3  2 )', rif: 'Esempio 10.10, p. 82: colonne (−2, 3) e (1, 2)' } });

/* =================================== BLOCCO 7 =================================== */
f({ id: 'azione-coordinate', b: 7, u: 'd11-1', t: 'La matrice agisce sulle coordinate',
 f: '[' + i('A') + '(' + i('x') + ')]<sub>' + i('F') + '</sub> = ' + i('m') + '<sub>' + i('F') + ',' + i('E') + '</sub>(' + i('A') + ') [' + i('x') + ']<sub>' + i('E') + '</sub> &nbsp; ; &nbsp; ' + i('x') + '′<sub>' + i('i') + '</sub> = Σ<sub>' + i('j') + '</sub> ' + i('A') + '<sub>' + i('ij') + '</sub>' + i('x') + '<sub>' + i('j') + '</sub>',
 cond: 'Due percorsi equivalenti: applicare A e poi prendere le coordinate in F, oppure prendere le coordinate in E e moltiplicare per la matrice. La matrice non agisce sul vettore astratto ma sulle sue coordinate.',
 nota: 'Il primo indice di m_F,E è la base del codominio, il secondo quella del dominio.',
 fonte: 'p. 84–85 (D\'Adderio p. 63)' });
f({ id: 'hom', b: 7, u: 'd11-2', t: 'Lo spazio Hom(V, W)',
 f: '(' + i('A') + ' + ' + i('B') + ')(' + i('v') + ') = ' + i('A') + '(' + i('v') + ') + ' + i('B') + '(' + i('v') + '), &nbsp; (λ' + i('A') + ')(' + i('v') + ') = λ' + i('A') + '(' + i('v') + ') &nbsp; ; &nbsp; ' + i('m') + '<sub>' + i('F') + ',' + i('E') + '</sub>(' + i('A') + ' + ' + i('B') + ') = ' + i('m') + '(' + i('A') + ') + ' + i('m') + '(' + i('B') + '), &nbsp; ' + i('m') + '(λ' + i('A') + ') = λ' + i('m') + '(' + i('A') + ')',
 cond: 'Hom(V, W) = trasformazioni lineari V → W, con operazioni punto per punto: è uno spazio vettoriale. m_F,E: Hom(V, W) → M_{s×t}(R) è un isomorfismo lineare, quindi dim Hom(V, W) = st. Hom(V, V) = operatori (endomorfismi).',
 fonte: 'p. 85–86 (D\'Adderio p. 63–64)' });
f({ id: 'prodotto-matrici', b: 7, u: 'd11-3', t: 'Composizione e prodotto di matrici',
 f: '(' + i('ab') + ')<sub>' + i('ik') + '</sub> = Σ<sub>' + i('j') + '</sub> ' + i('a') + '<sub>' + i('ij') + '</sub>' + i('b') + '<sub>' + i('jk') + '</sub> &nbsp; ; &nbsp; (' + i('s') + ' × ' + i('t') + ')(' + i('t') + ' × ' + i('u') + ') = ' + i('s') + ' × ' + i('u') + ' &nbsp; ; &nbsp; ' + i('m') + '<sub>' + i('F') + ',' + i('D') + '</sub>(' + i('A') + ' ∘ ' + i('B') + ') = ' + i('m') + '<sub>' + i('F') + ',' + i('E') + '</sub>(' + i('A') + ') ' + i('m') + '<sub>' + i('E') + ',' + i('D') + '</sub>(' + i('B') + ')',
 cond: 'Righe di a per colonne di b: le colonne di a devono essere tante quante le righe di b. Nella composizione A ∘ B agisce prima B (a destra) e la base intermedia E deve essere la stessa. Il prodotto è associativo e distributivo; I·a = a.',
 nota: 'Non è commutativo: ab può esistere senza ba, e anche quando esistono entrambi possono essere diversi. Il prodotto di due matrici non nulle può essere la matrice nulla.',
 fonte: 'p. 86–87 (D\'Adderio p. 64–66)',
 aiuto: 'Scrivi a e b per righe (numeri separati da spazi, righe separate da ";").',
 v: [['a', 'a', 'prima matrice', TX, '', null, 'es. 1 2; 0 1'], ['b', 'b', 'seconda matrice', TX, '', null, 'es. 1 0; 3 1']],
 fn: function (v) {
  var a = leggiRighe(v.a, 'La matrice a'), b = leggiRighe(v.b, 'La matrice b'), p = K.prodotto(a, b), q = K.prodotto(b, a);
  var out = [p ? o('ab', a.length + ' × ' + b[0].length, ms(p)) : o('ab', '', 'non definito: a ha ' + a[0].length + ' colonne e b ha ' + b.length + ' righe')];
  out.push(q ? o('ba', b.length + ' × ' + a[0].length, ms(q)) : o('ba', '', 'non definito'));
  if (p && q) out.push(meq(p, q) ? 'In questo caso ab = ba.' : 'ab ≠ ba: il prodotto non è commutativo.');
  return out;
 },
 primo: true, es: { d: { a: '1 2; 0 1', b: '1 0; 3 1' }, r: '( 7  2 )\n( 3  1 )', rif: 'esempio costruito' } });
f({ id: 'matrice-inversa', b: 7, u: 'd11-4', t: 'Matrice inversa e matrici di isomorfismi',
 f: i('ab') + ' = ' + i('I') + ' = ' + i('ba') + ' &nbsp; ⇒ &nbsp; ' + i('b') + ' = ' + i('a') + '⁻¹ &nbsp; ; &nbsp; ' + i('m') + '<sub>' + i('E') + ',' + i('F') + '</sub>(' + i('A') + '⁻¹) = ' + i('m') + '<sub>' + i('F') + ',' + i('E') + '</sub>(' + i('A') + ')⁻¹',
 cond: 'a quadrata. L\'inversa, se esiste, è unica (b = b(ac) = (ba)c = c). a è invertibile ⇔ la trasformazione x ↦ ax è invertibile. La matrice di un isomorfismo è invertibile; passando ad A⁻¹ si scambiano anche le basi di dominio e codominio.',
 nota: 'm_E,E(Id) = I. Per una matrice quadrata un\'inversa sinistra è anche inversa destra.',
 fonte: 'p. 87–89 (D\'Adderio p. 66–67)' });
f({ id: 'inversa-gauss', b: 7, u: 'd11-5', t: 'Inversa con l\'algoritmo di Gauss',
 f: '(' + i('a') + ' | ' + i('I') + ') → (' + i('I') + ' | ' + i('a') + '⁻¹) &nbsp; ; &nbsp; ' + i('b') + '<sub>' + i('k') + '</sub> ⋯ ' + i('b') + '₁ ' + i('a') + ' = ' + i('I') + ' ⇒ ' + i('a') + '⁻¹ = ' + i('b') + '<sub>' + i('k') + '</sub> ⋯ ' + i('b') + '₁',
 cond: 'Le operazioni sulle righe sono prodotti a sinistra per matrici elementari invertibili: T_ij(λ) = I + λE_ij (L_i ↦ L_i + λL_j) e S_ij (scambio). Si applicano le stesse operazioni a entrambi i blocchi. Se il blocco sinistro ha meno di n pivot, a non è invertibile.',
 nota: 'Si controlla sempre a·a⁻¹ = I.',
 fonte: 'p. 88–89 (D\'Adderio p. 67–69)', int: true,
 aiuto: 'Scrivi la matrice quadrata per righe (righe separate da ";").',
 v: [['a', 'a', 'matrice quadrata', TX, '', null, 'es. 1 2; 1 3']],
 fn: function (v) {
  var a = leggiRighe(v.a, 'La matrice'); if (a.length !== a[0].length) errore('La matrice deve essere quadrata (ha ' + a.length + ' righe e ' + a[0].length + ' colonne).');
  var b = K.inversa(a); if (!b) return [o('a⁻¹', '', 'non esiste: la forma ridotta ha meno di ' + a.length + ' pivot (rango ' + C().rank(a) + ')')];
  return [o('a⁻¹', '', ms(b)), 'Controllo: a·a⁻¹ = I ' + (meq(C().matmul(a, b), identita(a.length)) ? '✓' : '✗')];
 },
 primo: true, es: { d: { a: '1 2; 1 3' }, r: '(  3  −2 )\n( −1   1 )', rif: 'Esempio 11.8, p. 89: a⁻¹ = (3 −2; −1 1)' } });
f({ id: 'cambio-base', b: 7, u: 'd11-6', t: 'Cambiamento di base: b, b⁻¹ e b⁻¹·a·b', int: true,
 f: i('b') + ' = ' + i('m') + '<sub>' + i('E') + ',' + i('F') + '</sub>(Id) &nbsp; ; &nbsp; [' + i('x') + ']<sub>' + i('E') + '</sub> = ' + i('b') + '[' + i('x') + ']<sub>' + i('F') + '</sub>, &nbsp; [' + i('x') + ']<sub>' + i('F') + '</sub> = ' + i('b') + '⁻¹[' + i('x') + ']<sub>' + i('E') + '</sub> &nbsp; ; &nbsp; ' + i('a') + '<sub>' + i('F') + '</sub> = ' + i('b') + '⁻¹ ' + i('a') + '<sub>' + i('E') + '</sub> ' + i('b'),
 cond: 'La colonna j di b contiene le coordinate di f_j nella base E (con E canonica: i vettori di F in colonna). Letta da destra: b porta le coordinate da F a E, a_E applica l\'operatore, b⁻¹ riporta in F. Matrici c = b⁻¹ab si dicono simili: stesso operatore in basi diverse.',
 nota: 'Per non sbagliare il verso conviene scrivere l\'equazione fra le coordinate invece di dire "matrice da E a F". Sul sito "b da E a F" = vettori di F in colonna.',
 fonte: 'p. 89–91 (D\'Adderio p. 69–71)',
 aiuto: 'a_E = matrice dell\'operatore nella base canonica E (righe separate da ";"); F = nuova base (vettori separati da ";"); x facoltativo.',
 v: [['a', 'a<sub>E</sub>', 'matrice nella base canonica', TX, '', null, 'es. 1 0; 0 −1'], ['F', 'F', 'nuova base', TX, '', null, 'es. (1, 1); (1, −1)'], ['x', 'x', 'vettore (facoltativo)', TX, '', null, 'es. (3, 1)', true]],
 fn: function (v) {
  var a = leggiRighe(v.a, 'La matrice'), Fb = leggiRighe(v.F, 'La base F'), n = a.length;
  if (a[0].length !== n) errore('La matrice di un operatore è quadrata.');
  if (Fb.length !== n || Fb[0].length !== n) errore('F deve avere ' + n + ' vettori con ' + n + ' componenti.');
  var r = K.cambioBase(a, Fb); if (!r) return ['I vettori di F sono dipendenti: non sono una base.'];
  var out = [o('a<sub>F</sub>', '= b⁻¹·a_E·b', ms(r.aF)), o('b', 'vettori di F in colonna', ms(r.b)), o('b⁻¹', '', ms(r.binv))];
  var x = C().parseVettore(String(v.x).trim(), n);
  if (x) out.push(o('[x]<sub>F</sub>', '= b⁻¹·x', vs(C().matvec(r.binv, x))));
  return out;
 },
 primo: true, es: { d: { a: '1 0; 0 -1', F: '(1, 1); (1, -1)', x: '(3, 1)' }, r: '( 0  1 )\n( 1  0 )', rif: 'Esempi 11.9–11.10, p. 90: a_F scambia le coordinate, [(3, 1)]_F = (2, 1)' } });
f({ id: 'cambio-base-dominio-codominio', b: 7, u: 'd11-6', t: 'Cambio di base in dominio e codominio', int: true,
 f: i('m') + '<sub>' + i('F') + '′,' + i('E') + '′</sub>(' + i('A') + ') = ' + i('q') + '⁻¹ ' + i('m') + '<sub>' + i('F') + ',' + i('E') + '</sub>(' + i('A') + ') ' + i('p') + ', &nbsp; ' + i('p') + ' = ' + i('m') + '<sub>' + i('E') + ',' + i('E') + '′</sub>(Id<sub>' + i('V') + '</sub>), &nbsp; ' + i('q') + ' = ' + i('m') + '<sub>' + i('F') + ',' + i('F') + '′</sub>(Id<sub>' + i('W') + '</sub>)',
 cond: 'A: V → W, basi E, E′ di V e F, F′ di W, con [x]_E = p[x]_E′ e [y]_F = q[y]_F′. Con la stessa base in dominio e codominio (p = q = b) si ritrova b⁻¹ab.',
 nota: 'Deduzione degli appunti, non verificata come enunciato nelle note del prof.',
 fonte: 'p. 91 (D\'Adderio p. 70–71)' });

/* ---------- convenzioni (mostrate nel riquadro in alto) ---------- */
var CONV = [
 ['arg ' + i('z'), 'in [0, 2π[', 'Argomento in senso antiorario dal semiasse reale positivo, come negli appunti.', 'p. 13, 15'],
 ['MCD', 'monico', 'Il MCD di polinomi ha coefficiente direttore 1 (si divide l\'ultimo resto per il suo coefficiente direttore).', 'p. 20–21'],
 [i('a') + ' / ' + i('A'), 'matrice / trasformazione', 'Minuscola = tabella di numeri, maiuscola = funzione A(x) = ax da Rᵗ (colonne) a Rˢ (righe).', 'p. 43, 46'],
 ['[' + i('a') + ' | ' + i('b') + ']', 'matrice completa', 'Sul sito il termine noto sta a destra della barra (D\'Adderio p. 29 scrive la colonna con −b).', 'p. 39'],
 [i('m') + '<sub>' + i('F') + ',' + i('E') + '</sub>', 'F codominio, E dominio', 'Colonna j = coordinate di A(e_j) nella base F. Basi sempre ordinate.', 'p. 82, 84'],
 ['b "da E a F"', 'vettori di F in colonna', '[x]_E = b[x]_F e a_F = b⁻¹·a_E·b.', 'p. 90'],
 ['⟨' + i('X') + '⟩', 'sottospazio generato', 'Anche span(X); per convenzione ⟨∅⟩ = {0}.', 'p. 68']
];

/* ---------- esercizi del sito collegati (stessa unità della settimana; nelle unità con più formule, scelti per contenuto) ---------- */
var VOCI = {
  'immagine-preimmagine': ['b1-RA1', 'b1-RA2', 'b1-Q1', 'b1-Q2', 'b1-S1.4a', 'b1-S1.4c1', 'b1-S1.4c2', 'b1-C2', 'b1-M2.6', 'b1-M2.7'],
  'iniettiva-suriettiva': ['b1-RA4', 'b1-Q3', 'b1-S1.2a', 'b1-S1.2b', 'b1-S1.2c', 'b1-S1.2d', 'b1-C1', 'b1-M2.3', 'b1-M2.5', 'b1-M2.8'],
  'composizione-inversa': ['b1-RA3', 'b1-Q4', 'b1-S1.1a', 'b1-S1.1b', 'b1-S1.3a', 'b1-S1.3b', 'b1-S1.3c', 'b1-M2.11'],
  'inverse-sinistra-destra': ['b1-RA5', 'b1-RA6', 'b1-Q5', 'b1-S1.5a', 'b1-S1.5b', 'b1-S1.5c', 'b1-C3'],
  'trigonometria': ['b1-RA7', 'b1-Q6', 'b1-Q7', 'b1-S1.6g', 'b1-S1.6a', 'b1-S1.6b', 'b1-S1.6c', 'b1-S1.6d', 'b1-S1.6e', 'b1-S1.6f'],
  'complessi-operazioni': ['b1-S1.8a', 'b1-S1.8b', 'b1-S1.8c', 'b1-S1.8d', 'b1-S1.8e', 'b1-S1.8f', 'b1-S1.8k', 'b1-M3.6'],
  'coniugato-inverso': ['b1-Q8', 'b1-Q9', 'b1-Q10', 'b1-S1.8g', 'b1-S1.8h', 'b1-S1.8i', 'b1-S1.8j', 'b1-C5', 'b1-M3.7', 'b1-M3.13', 'b1-M3.14', 'ex-P1-20260218v1-2', 'ex-P1-20260218v2-2', 'ex-P1-20260218v3-2'],
  'forma-polare': ['b1-Q12', 'b1-Q15', 'b1-C4', 'b1-M1.13', 'b1-M1.14', 'b1-S1.10b'],
  'prodotto-polare': ['b1-Q11', 'b1-Q13', 'b1-Q14', 'b1-Q16', 'b1-S1.7a', 'b1-S1.7b', 'b1-S1.7c', 'b1-S1.7d', 'b1-S1.7e', 'b1-S1.7f', 'b1-S1.7g', 'b1-S1.7h', 'b1-S1.9a', 'b1-S1.9b', 'b1-S1.9c', 'b1-S1.9d', 'b1-S1.9e', 'b1-S1.9f', 'b1-S1.9g', 'b1-S1.9h', 'b1-S1.9i', 'b1-S1.9j', 'b1-S1.10c', 'b1-S1.10d'],
  'radici-n': ['b1-RA12', 'b1-Q17', 'b1-Q18', 'b1-Q19', 'b1-Q20', 'b1-C6', 'b1-C7', 'b1-M3.9', 'b1-M3.10b', 'b1-M3.11', 'b1-M3.12', 'b1-M3.16c', 'b1-M3.20'],
  'secondo-grado': ['b2-RA1', 'b2-Q21', 'b2-S2.C1a', 'b2-S2.C1b', 'b2-S2.C1c', 'b2-S2.C1d', 'b2-S2.C1e', 'b2-S2.C1f', 'b2-S2.C2a', 'b2-S2.C2b', 'b2-S2.C2c', 'b2-S2.C2d', 'b2-S2.C2e', 'b2-S2.C2f', 'b2-S2.C2g', 'b2-M3.5', 'b2-M3.19', 'b1-M3.10a', 'b1-M3.16b', 'b1-M3.17'],
  'interi-euclide': ['b2-RA2', 'b2-RA3', 'b2-Q12', 'b2-Q13', 'b2-Q14', 'b2-S2.E1a', 'b2-S2.E1b', 'b2-S2.E1c', 'b2-S2.E2', 'b2-S2.E3', 'b2-S2.E4', 'b2-C3'],
  'divisione-polinomi': ['b2-RA4', 'b2-RA5', 'b2-Q1', 'b2-Q2', 'b2-Q5', 'b2-Q6', 'b2-C1', 'b2-C4'],
  'mcd-euclide': ['b2-RA6', 'b2-RA7', 'b2-Q7', 'b2-Q8', 'b2-Q9', 'b2-Q10', 'b2-Q11', 'ex-P1-20260218v1-1', 'ex-P1-20260218v2-1', 'ex-P1-20260218v3-1'],
  'bezout-polinomi': ['b2-RA8', 'b2-S2.E1d', 'b2-S2.E1e', 'b2-S2.E1f', 'b2-S2.E5', 'b2-S2.E6', 'b2-C2'],
  'resto-radice': ['b2-Q3', 'b2-Q4', 'b2-Q15'],
  'fattorizzazione': ['b2-Q16'],
  'radici-coniugate': ['b2-RA11', 'b2-RA12', 'b2-Q17', 'b2-Q18', 'b2-Q19', 'b2-Q20', 'b2-Q22', 'b2-C5', 'b2-C6'],
  'vettori-operazioni': ['b3-RA1', 'b3-S3.6b'],
  'rette-piani-equazioni': ['b3-RA2', 'b3-RA3', 'b3-S3.1a', 'b3-S3.1b', 'b3-S3.1c', 'b3-S3.1d', 'b3-S3.2a', 'b3-S3.2b', 'b3-S3.2c', 'b3-S3.3a', 'b3-S3.3b', 'b3-S3.3c', 'b3-S3.3g', 'b3-S3.4', 'b3-S3.6a', 'b3-S3.6c'],
  'prodotto-scalare': ['b3-RA4', 'b3-Q2', 'b3-S3.7'],
  'piano-normale': ['b3-Q12', 'b3-S4.1e'],
  'parallelismo-ortogonalita': ['b3-RA5', 'b3-Q1', 'b3-Q3', 'b3-Q6', 'b3-Q9', 'b3-Q10', 'b3-S3.3d', 'b3-S3.3e', 'b3-S3.3f', 'b3-S3.5', 'b3-S4.1d'],
  'norma-distanza': ['b3-RA6', 'b3-S4.1a'],
  'cauchy-schwarz': ['b3-RA7', 'b3-RA8'],
  'angolo-vettori': ['b3-RA9', 'b3-Q11', 'b3-S4.1b', 'b3-C1'],
  'angoli-rette-piani': ['b3-RA10', 'b3-S4.1c', 'b3-S4.2a', 'b3-S4.2b', 'b3-C2'],
  'proiezione': ['b3-RA11', 'b3-Q4', 'b3-Q8', 'b3-S4.4a', 'b3-S4.4b', 'b3-S4.4c', 'b3-C3', 'ex-P1-20260218v1-3', 'ex-P1-20260218v2-3', 'ex-P1-20260218v3-3'],
  'prodotto-vettoriale': ['b3-RA12', 'b3-Q5', 'b3-Q7', 'b3-S4.5', 'b3-C4'],
  'piano-prodotto-vettoriale': ['b3-S4.3', 'b3-C5'],
  'operazioni-righe': ['b4-RA2', 'b4-Q3', 'b4-S4.6c', 'b4-S4.6f', 'b4-S4.6g', 'b4-S4.6h', 'b4-S4.6l', 'b4-C1', 'b4-C6'],
  'sistemi-esiti': ['b4-RA3', 'b4-Q4', 'b4-Q5', 'b4-S4.6a', 'b4-S4.6b', 'b4-S4.6d', 'b4-S4.6e', 'b4-S4.6i', 'b4-S4.6j', 'b4-S4.6k', 'b4-S5.1c', 'b4-S5.1d', 'b4-C2'],
  'forma-ridotta': ['b4-RA5', 'b4-RA6', 'b4-Q6', 'b4-S5.1a', 'b4-S5.1b', 'b4-C3'],
  'matrice-vettore': ['b4-RA7', 'b4-RA8', 'b4-Q7', 'b4-Q13'],
  'rotazione': ['b4-RA9', 'b4-Q9', 'b4-S5.2a1', 'b4-S5.2a2', 'b4-S5.2a3', 'b4-S5.2a4', 'b4-S5.2a5', 'b4-S5.2a6', 'b4-S5.2a7', 'b4-S5.2a8'],
  'linearita': ['b4-RA12', 'b4-Q10'],
  'sistemi-omogenei': ['b4-RA13', 'b4-Q14', 'b4-S5.3', 'b4-S6.2a', 'b4-S6.2b', 'b4-C5', 'ex-P1-20260218v1-4', 'ex-P1-20260218v2-4', 'ex-P1-20260218v3-4', 'ex-P2-20260218-2U'],
  'soluzioni-struttura': ['b4-RA14', 'b4-Q11', 'b4-Q12'],
  'spazio-vettoriale': ['b5-RA1', 'b5-S7.2a', 'b5-S7.2b', 'b5-S7.2c', 'b5-S7.2d', 'b5-S7.3'],
  'conseguenze-assiomi': ['b5-RA3', 'b5-Q2'],
  'trasformazione-lineare': ['b5-RA4', 'b5-RA5', 'b5-Q3', 'b5-Q4', 'b5-Q5', 'b5-S7.8', 'b5-S7.9', 'b5-S7.10', 'b5-S7.11a', 'b5-S7.11d', 'b5-C2', 'b5-C3'],
  'criterio-sottospazio': ['b5-RA6', 'b5-Q6', 'b5-Q7', 'b5-S7.4a', 'b5-S7.4b', 'b5-S7.4c', 'b5-S7.5a', 'b5-S7.5b', 'b5-S7.5c', 'b5-S7.5d', 'b5-S7.5e', 'b5-S7.5f', 'b5-S7.6a', 'b5-S7.6b', 'b5-S7.7'],
  'nucleo-immagine': ['b5-RA7', 'b5-RA8', 'b5-Q8', 'b5-Q9', 'b5-S7.6c', 'b5-S7.11b', 'b5-S7.11c', 'b5-S7.12', 'b5-C4'],
  'somma-sottospazi': ['b5-RA9', 'b5-RA14', 'b5-Q10', 'b5-Q11', 'b5-Q18', 'b5-S8.4a', 'ex-P2-20260218-2S'],
  'intersezione-sottospazi': ['b5-RA10', 'b5-S8.4b', 'ex-P2-20260218-2I'],
  'sottospazio-generato': ['b5-RA11', 'b5-Q12', 'b5-Q13', 'b5-S8.1a', 'b5-S8.1b', 'b5-S8.1c', 'b5-S8.1d', 'b5-S8.2a', 'b5-S8.2b', 'b5-S8.2c', 'b5-S8.2d', 'b5-S8.3'],
  'generatori': ['b5-RA12', 'b5-Q14', 'b5-Q15', 'b5-S8.5', 'b5-S8.6a', 'b5-S8.6b', 'b5-C6'],
  'indipendenza': ['b5-RA13', 'b5-Q16', 'b5-Q17', 'b5-S8.7', 'b5-S8.8a', 'b5-S8.8b', 'b5-S8.8c', 'b5-S8.8d', 'b5-S8.8e', 'b5-S8.8f', 'b5-C5'],
  'base': ['b6-RA1', 'b6-RA2', 'b6-Q1', 'b6-Q2', 'b6-S9.1a', 'b6-S9.1b', 'b6-S9.1c', 'b6-S9.1d', 'b6-S9.3', 'b6-C1', 'b6-C2', 'b6-M6.1'],
  'contare-vettori': ['b6-RA5', 'b6-Q7', 'b6-Q8', 'b6-C4'],
  'dimensioni-notevoli': ['b6-RA4', 'b6-RA6', 'b6-Q4', 'b6-Q5', 'b6-Q6', 'b6-Q9', 'b6-S9.5', 'b6-S9.6', 'b6-C5', 'b6-M7.4'],
  'coordinate': ['b6-RA7', 'b6-Q10', 'b6-S9.2', 'b6-S9.3c', 'b6-S10.10b', 'b6-C6', 'b6-M6.3', 'b6-M6.11', 'b6-M7.5'],
  'isomorfismi': ['b6-RA8', 'b6-Q11', 'b6-Q12', 'b6-S9.7a', 'b6-S9.7b', 'b6-S9.7c'],
  'grassmann': ['b6-RA9', 'b6-Q13', 'b6-Q14', 'b6-S10.1', 'b6-S10.2', 'b6-S10.3', 'b6-M13.5', 'b6-M13.7', 'b6-M13.12', 'ex-C-20260721-1c'],
  'formula-dimensione': ['b6-RA10', 'b6-Q15', 'b6-S10.4a', 'b6-S10.4b', 'b6-S10.4d', 'b6-S10.5a', 'b6-S10.5b', 'b6-S10.5c', 'b6-S10.5d', 'b6-S10.6', 'b6-M13.6', 'ex-P1-20260218v1-5', 'ex-P1-20260218v2-5', 'ex-P1-20260218v3-5'],
  'rango-basi': ['b6-RA11', 'b6-Q16', 'b6-S10.11a', 'b6-S10.11b', 'ex-P2-20260218-2B'],
  'criteri-isomorfismo': ['b6-RA12', 'b6-Q17', 'b6-Q18', 'b6-S10.4c', 'b6-S10.4e', 'b6-S10.4f', 'b6-M10.17', 'b6-M10.18'],
  'trasformazione-su-base': ['b6-RA13', 'b6-Q19', 'b6-Q20', 'b6-S10.7', 'b6-S10.8', 'b6-S10.9', 'b6-S10.10a', 'b6-M10.12', 'ex-P2-20260218-2A'],
  'matrice-trasformazione': ['b6-RA14', 'b6-Q21', 'b6-Q22', 'b6-S10.10c', 'b6-S10.12a', 'b6-S10.12b', 'b6-C7', 'b6-C8', 'ex-P2-20260218-1a', 'ex-P2-20260218-1b', 'ex-P2-20260218-1c'],
  'azione-coordinate': ['b7-RA1', 'b7-Q1', 'b7-Q2', 'ex-C-20260701-1a'],
  'hom': ['b7-RA2', 'b7-Q3', 'b7-Q4', 'b7-M10.7'],
  'prodotto-matrici': ['b7-RA3', 'b7-RA4', 'b7-RA5', 'b7-Q5', 'b7-Q6', 'b7-Q7', 'b7-Q8', 'b7-Q9', 'b7-Q10', 'b7-S11.4a', 'b7-S11.4b', 'b7-S11.4c', 'b7-S11.4d', 'b7-C1', 'b7-M9.2a', 'b7-M9.2b', 'b7-M9.2c', 'b7-M9.2d', 'b7-M9.3', 'b7-M9.6', 'b7-M10.19', 'ex-P2-20260218-1d'],
  'matrice-inversa': ['b7-RA6', 'b7-RA7', 'b7-Q11', 'b7-Q12', 'b7-Q13', 'b7-S11.1c', 'b7-C7', 'b7-M9.4', 'b7-M9.14'],
  'inversa-gauss': ['b7-RA8', 'b7-RA9', 'b7-Q14', 'b7-Q15', 'b7-Q16', 'b7-Q17', 'b7-S11.5', 'b7-S11.6a', 'b7-S11.6b', 'b7-S11.6c', 'b7-C2', 'b7-C3', 'b7-M11.1', 'ex-C-20260914-2c'],
  'cambio-base': ['b7-RA10', 'b7-RA11', 'b7-Q18', 'b7-Q19', 'b7-Q20', 'b7-Q21', 'b7-S11.1a', 'b7-S11.1b', 'b7-S11.2a', 'b7-S11.2b', 'b7-C4', 'b7-C5', 'b7-C6', 'b7-M10.15', 'b7-M10.16'],
  'cambio-base-dominio-codominio': ['b7-RA12', 'b7-Q22', 'b7-S11.3']
 };
F.forEach(function (x) { x.voci = VOCI[x.id] || []; });

g.FORMULARI = g.FORMULARI || {};
g.FORMULARI.algebra = { materia: 'algebra', titolo: 'Formulario di Algebra lineare', formule: F,
 costanti: CONV, costantiTitolo: 'Convenzioni e notazioni',
 intNome: 'ricostruzione', intTitolo: 'Negli appunti è una ricostruzione: non verificata parola per parola sulle note del prof',
 cerca: 'Cerca (es. Grassmann, proiezione, MCD, cambio di base)',
 intro: 'Per ognuna: quando vale, errori tipici, pagina degli appunti e gli esercizi del sito che la usano. Le calcolatrici fanno i conti esatti (frazioni, radici, vettori e matrici scritti a mano) e sono verificate sugli esempi degli appunti.',
 blocchi: { 1: 'Funzioni e numeri complessi', 2: 'Polinomi: Euclide, MCD, radici', 3: 'Vettori, rette e piani in R³', 4: 'Sistemi lineari e matrici', 5: 'Spazi e sottospazi vettoriali', 6: 'Basi e dimensione', 7: 'Matrici, composizione, cambio di base' },
 _calc: K };
})(typeof window !== 'undefined' ? window : globalThis);
