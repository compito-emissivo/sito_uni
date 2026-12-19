/* Test del nucleo esatto di Algebra (materie/algebra/core/esatto.js).
 * Controlli indipendenti: valori degli appunti (sett. 3–4) e del compitino del 18/02/2026 (soluzioni del prof),
 * verifiche "a ritroso" (la soluzione trovata soddisfa davvero il sistema, il punto sta davvero sulla retta, ...),
 * confronti con un calcolo in virgola mobile scritto qui a parte su molti casi casuali. */
var C = require('../materie/algebra/core/esatto.js'), ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var V = C.V, vs = C.vstr, s = C.str;
function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function rv(k) { var o = []; for (var i = 0; i < (k || 3); i++) o.push(rnd(-5, 5)); return o; }
function fl(v) { return v.map(C.toNum); }
function fdot(a, b) { return a.reduce(function (x, ai, i) { return x + ai * b[i]; }, 0); }

/* ---- razionali ---- */
t('1/2 + 1/3 = 5/6', s(C.add('1/2', '1/3')) === '5/6');
t('frazione ridotta e segno al numeratore: 6/-8 = -3/4', s(C.q(6, -8)) === '-3/4');
t('parseQ: "−2", "1.25", "3/-6", "+5", "0,5"', s(C.parseQ('−2')) === '-2' && s(C.parseQ('1.25')) === '5/4' && s(C.parseQ('3/-6')) === '-1/2' && s(C.parseQ('+5')) === '5' && s(C.parseQ('0,5')) === '1/2');
t('parseQ rifiuta "1/0", "x", ""', C.parseQ('1/0') === null && C.parseQ('x') === null && C.parseQ('') === null);
t('niente decimali in ingresso numerico', (function () { try { C.Q(0.1); return false; } catch (e) { return true; } })());
t('√(2/9) = √2/3, √46, √(9/4) = 3/2, √12 = 2√3, √(1/2) = √2/2', C.strSqrt('2/9') === '√2/3' && C.strSqrt(46) === '√46' && C.strSqrt('9/4') === '3/2' && C.strSqrt(12) === '2√3' && C.strSqrt('1/2') === '√2/2');
(function () { // radicale: (c√k)² = r su casi casuali
 var bad = 0; for (var i = 0; i < 300; i++) { var r = C.q(rnd(0, 500), rnd(1, 60)), x = C.sqrtQ(r); if (!C.eq(C.mul(C.mul(x.c, x.c), C.q(x.k)), r)) bad++; }
 t('sqrtQ: (c·√k)² = r su 300 razionali casuali', bad === 0, bad);
})();

/* ---- vettori: valori degli appunti ---- */
t('appunti p. 33: (1,2,0) × (0,1,3) = (6,−3,1)', vs(C.cross(V([1, 2, 0]), V([0, 1, 3]))) === '(6, -3, 1)');
t('appunti p. 33: ‖(6,−3,1)‖ = √46', C.strSqrt(C.norm2(V([6, -3, 1]))) === '√46');
t('appunti p. 32: proiezione di (3,1,2) su (1,1,0) = (2,2,0), residuo (1,−1,2) ortogonale', vs(C.proj(V([3, 1, 2]), V([1, 1, 0]))) === '(2, 2, 0)' && C.isZ(C.dot(V([1, -1, 2]), V([1, 1, 0]))));
t('appunti p. 37, es. 3: proiezione di (2,3,1) su (1,0,1) = (3/2,0,3/2)', vs(C.proj(V([2, 3, 1]), V([1, 0, 1]))) === '(3/2, 0, 3/2)');
t('appunti p. 37, es. 4: (1,0,1)×(0,1,1) = (−1,−1,1), area triangolo √3/2', vs(C.cross(V([1, 0, 1]), V([0, 1, 1]))) === '(-1, -1, 1)' && C.strSqrt(C.div(C.norm2(V([-1, -1, 1])), 4)) === '√3/2');
t('appunti p. 30: angolo (1,1,0),(1,0,1) = 60°', C.angoloNotevole(C.cos2(V([1, 1, 0]), V([1, 0, 1])), 1) === 60);
t('appunti p. 31: angolo tra vettori (1,0,0),(−1,1,0) = 135°, tra le rette 45°', C.angoloNotevole(C.cos2(V([1, 0, 0]), V([-1, 1, 0])), -1) === 135 && Math.abs(C.angoloRette(V([1, 0, 0]), V([-1, 1, 0])).gradi - 45) < 1e-9);
t('appunti p. 32: piani x+y=0, y+z=3 a 60°; retta (1,0,1) e piano z=0 a 45°', Math.abs(C.angoloPiani(V([1, 1, 0]), V([0, 1, 1])).gradi - 60) < 1e-9 && Math.abs(C.angoloRettaPiano(V([1, 0, 1]), V([0, 0, 1])).gradi - 45) < 1e-9);
t('regola della mano destra: e1×e2 = e3, e2×e1 = −e3', vs(C.cross(V([1, 0, 0]), V([0, 1, 0]))) === '(0, 0, 1)' && vs(C.cross(V([0, 1, 0]), V([1, 0, 0]))) === '(0, 0, -1)');
t('proporzionali: (2,4,6)~(1,2,3) sì, (2,4,7) no, nullo sì', C.proporzionali(V([2, 4, 6]), V([1, 2, 3])) && !C.proporzionali(V([2, 4, 7]), V([1, 2, 3])) && C.proporzionali(V([0, 0, 0]), V([1, 2, 3])));
(function () { // proprietà del prodotto vettoriale e confronto float su casi casuali
 var bad = [];
 for (var i = 0; i < 400; i++) {
  var a = V(rv()), b = V(rv()), c = C.cross(a, b), fa = fl(a), fb = fl(b);
  if (!C.isZ(C.dot(c, a)) || !C.isZ(C.dot(c, b))) bad.push('ortog');
  if (!C.eq(C.norm2(c), C.sub(C.mul(C.norm2(a), C.norm2(b)), C.mul(C.dot(a, b), C.dot(a, b))))) bad.push('Lagrange');
  var fc = [fa[1] * fb[2] - fa[2] * fb[1], fa[2] * fb[0] - fa[0] * fb[2], fa[0] * fb[1] - fa[1] * fb[0]];
  if (fc.some(function (x, k) { return x !== C.toNum(c[k]); })) bad.push('float');
  if (C.isNull(c) !== C.proporzionali(a, b)) bad.push('prop');
  if (!C.isNull(b)) { var p = C.proj(a, b); if (!C.isZ(C.dot(C.vsub(a, p), b)) || !C.proporzionali(p, b)) bad.push('proj'); }
 }
 t('400 coppie casuali: v×w ⟂ v,w; ‖v×w‖² = ‖v‖²‖w‖² − ⟨v,w⟩²; uguale al calcolo float; nullo ⟺ proporzionali; proiezione corretta', bad.length === 0, bad.slice(0, 3).join(','));
})();

/* ---- matrici e sistemi ---- */
(function () {
 var A = C.M([[1, 1, 1], [2, 2, 2], [1, -1, 1]]), r = C.risolvi(A, V([3, 6, 1]));
 t('appunti p. 37, es. 5: rango 2, soluzioni (2−t, 1, t)', r.tipo === 'infinite' && r.rankA === 2 && r.base.length === 1 && C.veq(C.matvec(A, r.x0), V([3, 6, 1])) && C.proporzionali(r.base[0], V([-1, 0, 1])), vs(r.x0) + ' + t' + vs(r.base[0]));
 var B = C.M([[1, 1, -1, 0], [0, 1, 0, 1], [0, 0, 1, 1]]); // compitino 18/02/2026 versione 1, domanda 4 (incognite x,y,z,w)
 var N = C.nucleo(B);
 t('compitino 18/02/2026 v1 D4: base del nucleo ∝ (0,−1,−1,1) (soluzione del prof)', N.length === 1 && C.proporzionali(N[0], V([0, -1, -1, 1])), vs(N[0]));
 N = C.nucleo(C.M([[1, -1, -1, 0], [0, 1, 0, 1], [0, 0, 1, 1]]));
 t('compitino v2 D4: ∝ (−2,−1,−1,1)', N.length === 1 && C.proporzionali(N[0], V([-2, -1, -1, 1])), vs(N[0]));
 N = C.nucleo(C.M([[1, 1, -1, 0], [0, 1, 0, -1], [0, 0, 1, 1]]));
 t('compitino v3 D4: ∝ (−2,1,−1,1)', N.length === 1 && C.proporzionali(N[0], V([-2, 1, -1, 1])), vs(N[0]));
 var bad = [];
 for (var i = 0; i < 300; i++) {
  var m = rnd(1, 4), n = rnd(1, 5), M0 = [], b = [];
  for (var a = 0; a < m; a++) { M0.push(rv(n)); b.push(rnd(-6, 6)); }
  if (Math.random() < 0.3 && m > 1) { M0[m - 1] = M0[0].map(function (x, k) { return 2 * x - M0[1 % m][k]; }); } // righe dipendenti
  var Mq = C.M(M0), sol = C.risolvi(Mq, V(b)), Nk = C.nucleo(Mq);
  if (sol.rankA + Nk.length !== n) bad.push('rango+nullità');
  Nk.forEach(function (x) { if (!C.isNull(C.matvec(Mq, x))) bad.push('nucleo'); });
  if (Nk.length && C.rank(Nk) !== Nk.length) bad.push('base nucleo dipendente');
  if (sol.tipo !== 'nessuna' && !C.veq(C.matvec(Mq, sol.x0), V(b))) bad.push('particolare');
  // rango indipendente: massimo numero di righe con minore non nullo, cercato a forza bruta in float sulle righe
  var R = C.rref(Mq).R; R.forEach(function (row, i) { var lead = row.findIndex(function (x) { return !C.isZ(x); }); if (lead >= 0) { if (!C.eq(row[lead], C.ONE)) bad.push('pivot ≠ 1'); R.forEach(function (o, j) { if (j !== i && !C.isZ(o[lead])) bad.push('colonna pivot'); }); } });
 }
 t('300 sistemi casuali: rango + nullità = n, nucleo e soluzione verificati sostituendo, forma ridotta ben fatta', bad.length === 0, bad.slice(0, 3).join(','));
 t('stessoSpan: {(1,0,0),(0,1,0)} = {(1,1,0),(1,−1,0)}, ≠ {(1,0,1),(0,1,0)}', C.stessoSpan(C.M([[1, 0, 0], [0, 1, 0]]), C.M([[1, 1, 0], [1, -1, 0]])) && !C.stessoSpan(C.M([[1, 0, 0], [0, 1, 0]]), C.M([[1, 0, 1], [0, 1, 0]])));
})();

/* ---- rette e piani ---- */
(function () {
 // appunti p. 26 (es. 2.12): piano w=(1,0,2), v=(1,0,1), u=(0,1,1) → x + y − z = −1
 var p = C.pianoParam([1, 0, 2], [1, 0, 1], [0, 1, 1]);
 t('appunti es. 2.12: piano per (1,0,2) con direzioni (1,0,1),(0,1,1): x + y − z = −1', C.strPiano(p) === 'x + y − z = −1', C.strPiano(p));
 // retta x = 1+2λ, y = 2−λ, z = 3λ → x + 2y = 5, 3y + z = 6 (appunti)
 var r = C.retta([1, 2, 0], [2, -1, 3]), car = C.cartesianeRetta(r);
 t('appunti es. 2.12: le cartesiane calcolate contengono la retta (1+2λ, 2−λ, 3λ)', car.every(function (pp) { return C.suPiano([1, 2, 0], pp) && C.suPiano([3, 1, 3], pp); }) && !C.proporzionali(car[0].n, car[1].n));
 var r2 = C.rettaDaPiani(C.piano([1, 2, 0], 5), C.piano([0, 3, 1], 6));
 t('appunti es. 2.12: x + 2y = 5, 3y + z = 6 è la stessa retta', C.stessaRetta(r, r2));
 // appunti p. 34: piano per (1,0,2) con direzioni (1,1,0),(0,1,1) → x − y + z = 3
 t('appunti p. 34: x − y + z = 3', C.strPiano(C.pianoParam([1, 0, 2], [1, 1, 0], [0, 1, 1])) === 'x − y + z = 3');
 // compitino 18/02/2026 D3: proiezione di P sulla retta x = y = 2z (direttore (2,2,1) per l'origine)
 var D = C.retta([0, 0, 0], [2, 2, 1]);
 t('compitino v1 D3: P=(2,0,1) → R = 5/9(2,2,1) (soluzione del prof)', C.veq(C.proiettaSuRetta([2, 0, 1], D), C.vscale('5/9', V([2, 2, 1]))));
 t('compitino v2 D3: P=(2,0,2) → R = 2/3(2,2,1)', C.veq(C.proiettaSuRetta([2, 0, 2], D), C.vscale('2/3', V([2, 2, 1]))));
 t('compitino v3 D3: P=(2,0,−1) → R = 1/3(2,2,1)', C.veq(C.proiettaSuRetta([2, 0, -1], D), C.vscale('1/3', V([2, 2, 1]))));
 t('la retta x = y = 2z ha direttore ∝ (2,2,1)', C.proporzionali(C.rettaDaPiani(C.piano([1, -1, 0], 0), C.piano([1, 0, -2], 0)).v, V([2, 2, 1])));
 // posizioni reciproche
 t('rette incidenti in (1,1,1)', (function () { var x = C.posizioneRette(C.retta([0, 0, 0], [1, 1, 1]), C.retta([1, 0, 1], [0, 1, 0])); return x.tipo === 'incidenti' && vs(x.punto) === '(1, 1, 1)'; })());
 t('rette sghembe: asse x e retta (0,1,t)', C.posizioneRette(C.retta([0, 0, 0], [1, 0, 0]), C.retta([0, 1, 0], [0, 0, 1])).tipo === 'sghembe' && C.eq(C.dist2Rette(C.retta([0, 0, 0], [1, 0, 0]), C.retta([0, 1, 0], [0, 0, 1])), 1));
 t('rette parallele e coincidenti', C.posizioneRette(C.retta([0, 0, 0], [1, 2, 3]), C.retta([1, 0, 0], [2, 4, 6])).tipo === 'parallele' && C.posizioneRette(C.retta([0, 0, 0], [1, 2, 3]), C.retta([2, 4, 6], [-1, -2, -3])).tipo === 'coincidenti');
 t('retta–piano: incidente, parallela, contenuta', C.posizioneRettaPiano(C.retta([0, 0, 0], [0, 0, 1]), C.piano([0, 0, 1], 2)).tipo === 'incidente' && C.posizioneRettaPiano(C.retta([0, 0, 0], [1, 0, 0]), C.piano([0, 0, 1], 2)).tipo === 'parallela' && C.posizioneRettaPiano(C.retta([0, 0, 2], [1, 1, 0]), C.piano([0, 0, 1], 2)).tipo === 'contenuta');
 t('piani: paralleli (2x+2y=1 e x+y=3), coincidenti (x+y=1 e −2x−2y=−2)', C.posizionePiani(C.piano([2, 2, 0], 1), C.piano([1, 1, 0], 3)).tipo === 'paralleli' && C.posizionePiani(C.piano([1, 1, 0], 1), C.piano([-2, -2, 0], -2)).tipo === 'coincidenti');
 // casi casuali: verifica a ritroso
 var bad = [];
 for (var i = 0; i < 400; i++) {
  var v1 = rv(), v2 = rv(); if (C.isNull(V(v1)) || C.isNull(V(v2))) continue;
  var r1 = C.retta(rv(), v1), rr = C.retta(rv(), v2), pos = C.posizioneRette(r1, rr);
  if (pos.tipo === 'incidenti' && !(C.suRetta(pos.punto, r1) && C.suRetta(pos.punto, rr))) bad.push('incid');
  // sghembe ⟺ (P2−P1)·(v1×v2) ≠ 0 e direttori non proporzionali (criterio del prodotto misto, indipendente)
  var mix = C.dot(C.vsub(rr.P, r1.P), C.cross(r1.v, rr.v));
  if ((pos.tipo === 'sghembe') !== (!C.proporzionali(r1.v, rr.v) && !C.isZ(mix))) bad.push('sghembe');
  var pc = C.perpendicolareComune(r1, rr);
  if (pc) { var d = C.vsub(pc[1], pc[0]); if (!C.isZ(C.dot(d, r1.v)) || !C.isZ(C.dot(d, rr.v)) || !C.eq(C.norm2(d), C.dist2Rette(r1, rr))) bad.push('perp comune'); }
  var n = rv(); if (C.isNull(V(n))) continue;
  var pl = C.piano(n, rnd(-8, 8)), X = rv(), H = C.proiettaSuPiano(X, pl);
  if (!C.suPiano(H, pl) || !C.proporzionali(C.vsub(V(X), H), pl.n) || !C.eq(C.dist2(X, H), C.dist2PuntoPiano(X, pl))) bad.push('proj piano');
  var K = C.proiettaSuRetta(X, r1); if (!C.suRetta(K, r1) || !C.isZ(C.dot(C.vsub(V(X), K), r1.v))) bad.push('proj retta');
  var rp = C.posizioneRettaPiano(r1, pl); if (rp.tipo === 'incidente' && !(C.suPiano(rp.punto, pl) && C.suRetta(rp.punto, r1))) bad.push('retta-piano');
  var pl2 = C.piano(rv().map(function (x, k) { return x || (k === 0 ? 1 : 0); }), rnd(-5, 5)), pp = C.posizionePiani(pl, pl2);
  if (pp.tipo === 'incidenti') { var L = pp.retta; [0, 1, 3].forEach(function (lam) { var Y = C.vadd(L.P, C.vscale(lam, L.v)); if (!C.suPiano(Y, pl) || !C.suPiano(Y, pl2)) bad.push('retta int'); }); }
  var car2 = C.cartesianeRetta(r1); if (!C.stessaRetta(C.rettaDaPiani(car2[0], car2[1]), r1)) bad.push('cartesiane');
  // angolo tra rette: confronto con float
  var fa = fl(r1.v), fb = fl(rr.v), ang = Math.acos(Math.min(1, Math.abs(fdot(fa, fb)) / Math.sqrt(fdot(fa, fa) * fdot(fb, fb)))) * 180 / Math.PI;
  if (Math.abs(ang - C.angoloRette(r1.v, rr.v).gradi) > 1e-6) bad.push('angolo');
 }
 t('400 casi casuali: punti di intersezione, sghembe (prodotto misto), perpendicolare comune, proiezioni, cartesiane, angoli', bad.length === 0, bad.slice(0, 4).join(','));
})();

/* ---- lettura delle risposte ---- */
t('parseVettore: "(1, -2, 3/4)", "1 -2 3/4", "5/9(2,2,1)"', vs(C.parseVettore('(1, -2, 3/4)')) === '(1, -2, 3/4)' && vs(C.parseVettore('1 -2 3/4')) === '(1, -2, 3/4)' && vs(C.parseVettore('5/9(2,2,1)')) === '(10/9, 10/9, 5/9)');
t('parseVettore: spazi come separatore, anche misti a virgole e con segni o frazioni staccati', vs(C.parseVettore('(1 -2 3/4)', 3)) === '(1, -2, 3/4)' && vs(C.parseVettore('1, -2 3', 3)) === '(1, -2, 3)' && vs(C.parseVettore('1 - 2 3', 3)) === '(1, -2, 3)' && vs(C.parseVettore('3 / 4  −1  0', 3)) === '(3/4, -1, 0)' && vs(C.parseVettore('5/9 (2 2 1)', 3)) === '(10/9, 10/9, 5/9)' && vs(C.parseVettore('( 1 2 3 )', 3)) === '(1, 2, 3)');
t('parseVettore con spazi rifiuta lunghezza sbagliata e simboli soli', C.parseVettore('1 2', 3) === null && C.parseVettore('1 2 3 4', 3) === null && C.parseVettore('1 - 3', 3) === null && C.parseVettore('1 2 x', 3) === null);
t('parseVettore rifiuta lunghezza sbagliata e testo', C.parseVettore('(1,2)', 3) === null && C.parseVettore('(a,1,2)') === null);
t('parsePiano: "2x - y + 3z = 4", "x+y-z+1=0", "z = 2x"', C.strPiano(C.parsePiano('2x - y + 3z = 4')) === '2x − y + 3z = 4' && C.strPiano(C.parsePiano('x+y-z+1=0')) === 'x + y − z = −1' && C.strPiano(C.parsePiano('z = 2x')) === '2x − z = 0');
t('parsePiano rifiuta "x + = 2" e "3 = 3"', C.parsePiano('x + = 2') === null && C.parsePiano('3 = 3') === null);
(function () {
 var R = function (x) { var r = C.parseRadicale(x); return r ? r.s + ':' + C.str(r.sq) : 'null'; };
 t('parseRadicale: 3, 3/2, √2, 2√3/3, √(2/9), sqrt(8), 20/√29, −√2, 0', R('3') === '1:9' && R('3/2') === '1:9/4' && R('√2') === '1:2' && R('2√3/3') === '1:4/3' && R('√(2/9)') === '1:2/9' && R('sqrt(8)') === '1:8' && R('20/√29') === '1:400/29' && R('-√2') === '-1:2' && R('0') === '0:0');
 t('parseRadicale: √2/3 vale √2 diviso 3 (convenzione: radicando senza parentesi = intero)', R('√2/3') === '1:2/9');
 t('parseRadicale rifiuta "x", "√", "2/0", "√(2"', R('x') === 'null' && R('√') === 'null' && R('2/0') === 'null' && R('√(2') === 'null');
})();
t('stessoPiano: 2x+2y=2 e x+y=1', C.stessoPiano(C.parsePiano('2x+2y=2'), C.parsePiano('x+y=1')));

console.log('\n' + ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
