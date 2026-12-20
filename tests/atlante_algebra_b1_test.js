/* Test dei laboratori del Blocco 1 di Algebra (materie/algebra/b1/atlante.js).
 * Complessi razionali: somma, prodotto, quoziente, inverso confrontati con un'aritmetica in virgola mobile scritta qui; la
 * scrittura "a + bi" si rilegge e ridà lo stesso numero. Angoli notevoli: cos e sin esatti = Math.cos, Math.sin sui 16 angoli.
 * Forma polare e potenze: le stringhe esatte (cartesiane e polari) rilette con un valutatore scritto qui coincidono con il calcolo
 * in virgola mobile. Radici n-esime: ogni radice elevata alla n dà w, sono n e distinte, il modulo esatto è giusto.
 * Insiemi: la descrizione della preimmagine (formula) coincide con la definizione T(z) ∈ B su migliaia di punti a caso.
 * Funzioni: immagini e preimmagini esatte di intervalli confrontate con un campionamento fitto; soluzioni di f(x) = c verificate.
 * Generatori di domande: l'opzione giusta è ricontrollata con un calcolo indipendente e le altre sono diverse. */
var C = require('../materie/algebra/core/esatto.js');
global.AlgCore = C;
var A = require('../materie/algebra/b1/atlante.js')._core, ok = 0, ko = 0, PI = Math.PI;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function rq() { return C.q(Math.floor(Math.random() * 13) - 6, 1 + Math.floor(Math.random() * 4)); }
function vic(a, b, tol) { return Math.hypot(a[0] - b[0], a[1] - b[1]) < (tol || 1e-9) * (1 + Math.hypot(b[0], b[1])); }
function fm(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
function fd(a, b) { var d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
function fp(a, n) { var r = [1, 0]; for (var i = 0; i < n; i++) r = fm(r, a); return r; }

/* valutatore scritto qui (diverso da quello del laboratorio): √n, frazioni, i, π, e^{iθ}, prodotti impliciti, "a·i" */
function val(s0) {
 var s = String(s0).replace(/−/g, '-').replace(/·/g, '*').replace(/\s+/g, ''), p = 0;
 function E() { var v = Tm(); while (s[p] === '+' || s[p] === '-') { var o = s[p++], w = Tm(); v = o === '+' ? [v[0] + w[0], v[1] + w[1]] : [v[0] - w[0], v[1] - w[1]]; } return v; }
 function Tm() { var v = U(); for (;;) { if (s[p] === '*') { p++; v = fm(v, U()); } else if (s[p] === '/') { p++; v = fd(v, U()); } else if (p < s.length && /[0-9√iπe(]/.test(s[p])) v = fm(v, Pw()); else break; } return v; }
 function U() { if (s[p] === '-') { p++; var v = U(); return [-v[0], -v[1]]; } return Pw(); }
 function Pw() { if (s[p] === 'e' && s[p + 1] === '^') { p += 2; if (s[p] !== '{') throw new Error('e^'); p++; var x = E(); p++; return [Math.exp(x[0]) * Math.cos(x[1]), Math.exp(x[0]) * Math.sin(x[1])]; } return Pr(); }
 function N() { var m = /^\d+/.exec(s.slice(p)); if (!m) throw new Error('num ' + s + ' @' + p); p += m[0].length; return [+m[0], 0]; }
 function Pr() { if (s[p] === '(') { p++; var v = E(); p++; return v; } if (s[p] === '√') { p++; var r = N(); return [Math.sqrt(r[0]), 0]; } if (s[p] === 'i') { p++; return [0, 1]; } if (s[p] === 'π') { p++; return [PI, 0]; } return N(); }
 var v = E(); if (p !== s.length) throw new Error('resto: ' + s.slice(p)); return v;
}

/* ---------- complessi razionali ---------- */
(function () {
 var bad = 0, rt = 0;
 for (var k = 0; k < 400; k++) {
  var z = [rq(), rq()], w = [rq(), rq()], zf = A.znum(z), wf = A.znum(w);
  if (!vic(A.znum(A.zadd(z, w)), [zf[0] + wf[0], zf[1] + wf[1]])) bad++;
  if (!vic(A.znum(A.zmul(z, w)), fm(zf, wf))) bad++;
  if (!(C.isZ(w[0]) && C.isZ(w[1]))) { if (!vic(A.znum(A.zdiv(z, w)), fd(zf, wf))) bad++; if (!A.zeq(A.zmul(w, A.zinv(w)), A.Z(1, 0))) bad++; }
  if (!A.zeq(A.zmul(z, A.zconj(z)), [A.zabs2(z), C.ZERO])) bad++;
  var back = A.parseComplesso(A.zstr(z)); if (!back || !A.zeq(back, z)) rt++;
  if (!vic(val(A.zstr(z)), zf)) rt++;
 }
 t('complessi razionali: somma, prodotto, quoziente, inverso, z·z̄ = |z|² (400 prove)', bad === 0, bad);
 t('"a + bi" si rilegge (parseComplesso e valutatore del test) e ridà lo stesso numero', rt === 0, rt);
})();
t('parseComplesso: forme accettate e rifiutate', A.zeq(A.parseComplesso('3 − 2i'), A.Z(3, -2)) && A.zeq(A.parseComplesso('−i'), A.Z(0, -1)) && A.zeq(A.parseComplesso('1/2 + 3/4i'), A.Z('1/2', '3/4')) &&
 A.zeq(A.parseComplesso('(1/2)i'), A.Z(0, '1/2')) && A.zeq(A.parseComplesso('(53/25, 29/25)'), A.Z('53/25', '29/25')) && A.zeq(A.parseComplesso('i/2'), A.Z(0, '1/2')) && A.parseComplesso('boh') === null && A.parseComplesso('2√3') === null);
t('valutaNum del laboratorio: √, e^{iθ}, potenze, coppie', vic(A.valutaNum('−1/2 + (√3/2)i'), [-0.5, Math.sqrt(3) / 2]) && vic(A.valutaNum('2e^{i5π/6}'), [-Math.sqrt(3), 1]) && vic(A.valutaNum('(1+i)^8'), [16, 0]) && vic(A.valutaNum('(1 − i)⁶'), [0, 8]) && vic(A.valutaNum('sqrt(2)·i'), [0, Math.SQRT2]) && A.valutaNum('2+') === null);
t('verificaComplesso: esatto sì, decimali "quasi", formato sbagliato con messaggio', A.verificaComplesso('-1/2+(√3/2)i', [-0.5, Math.sqrt(3) / 2]).ok && A.verificaComplesso('(53/25, 29/25)', A.Z('53/25', '29/25')).ok &&
 !A.verificaComplesso('-0.5+0.866i', [-0.5, Math.sqrt(3) / 2]).ok && !!A.verificaComplesso('-0.5+0.866i', [-0.5, Math.sqrt(3) / 2]).msg && !A.verificaComplesso('1+i', [1, -1]).ok && !A.verificaComplesso('1+i', [1, -1]).msg && !!A.verificaComplesso('ciao', [1, 0]).msg);

/* ---------- angoli notevoli e argomento ---------- */
t('16 angoli notevoli in [0, 2π[, cos e sin esatti = Math.cos/Math.sin', A.NOTEVOLI.length === 16 && A.NOTEVOLI.every(function (a) { var x = C.toNum(a) * PI; return Math.abs(A.rnum(A.cosN(a)) - Math.cos(x)) < 1e-12 && Math.abs(A.rnum(A.sinN(a)) - Math.sin(x)) < 1e-12 && C.cmp(a, C.q(2)) < 0 && C.sgn(a) >= 0; }));
t('π/12 e 5π/12 non sono notevoli (cos non della forma c·√k semplice)', !A.notevole(C.q(1, 12)) && !A.notevole(C.q(5, 12)) && A.cosN(C.q(1, 12)) === null);
t('argomento in [0, 2π[ (convenzione delle note) e formula con arccos', [[1, 1], [-1, 1], [-1, -1], [1, -1], [0, -2], [-3, 0], [3, 4], [-3, -4]].every(function (p) {
 var th = A.argNum(p[0], p[1]), rho = Math.hypot(p[0], p[1]), note = p[1] >= 0 ? Math.acos(p[0] / rho) : 2 * PI - Math.acos(p[0] / rho); return th >= 0 && th < 2 * PI && Math.abs(th - note) < 1e-12; }));
t('argEsatto: solo i multipli di π/4 per punti a coordinate razionali', A.angStr(A.argEsatto(A.Z(-2, 2))) === '3π/4' && A.angStr(A.argEsatto(A.Z(0, -1))) === '3π/2' && A.angStr(A.argEsatto(A.Z(-5, 0))) === 'π' && A.argEsatto(A.Z(3, 4)) === null && /≈ 53,13°/.test(A.argTesto(A.Z(3, 4))));

/* ---------- forma polare e potenze ---------- */
(function () {
 var bad = 0, RHO = [A.R(1), A.R(1, 2), A.R(2), A.R('1/2'), A.R(1, 3), A.R('3/2', 2)];
 RHO.forEach(function (rho) { A.NOTEVOLI.forEach(function (a) { for (var n = 1; n <= 12; n++) {
  var z = A.P(rho, a), zn = A.ppow(z, n), atteso = fp(A.pnum(z), n);
  if (!vic(A.pnum(zn), atteso, 1e-9)) bad++;
  if (!vic(val(A.pcartStr(zn)), atteso, 1e-9)) bad++;
  if (!vic(val(A.polStr(zn)), atteso, 1e-9)) bad++;
 } }); });
 t('potenze esatte (ρ ∈ {1, √2, 2, 1/2, √3, 3√2/2}, 16 angoli, n = 1…12): cartesiana e polare rilette = calcolo in virgola mobile', bad === 0, bad);
 t('esempi della scheda: (1 + i)⁸ = 16, (1 − i)⁶ = 8i, (1/2 − i√3/2)²⁰ = −1/2 − (√3/2)i', A.pcartStr(A.ppow(A.P(A.R(1, 2), C.q(1, 4)), 8)) === '16' && A.pcartStr(A.ppow(A.P(A.R(1, 2), C.q(7, 4)), 6)) === '8i' && A.pcartStr(A.ppow(A.P(A.R(1), C.q(5, 3)), 20)) === '−1/2 − (√3/2)i');
 t('prodotto e inverso in polare: moduli × e argomenti +; (2e^{iπ/3})⁻¹ = 1/4 − (√3/4)i', vic(A.pnum(A.pmul(A.P(A.R(2), C.q(2, 3)), A.P(A.R(2), C.q(1, 6)))), fm(A.pnum(A.P(A.R(2), C.q(2, 3))), A.pnum(A.P(A.R(2), C.q(1, 6))))) && A.pcartStr(A.pinv(A.P(A.R(2), C.q(1, 3)))) === '1/4 − (√3/4)i');
})();

/* ---------- radici n-esime ---------- */
(function () {
 var bad = 0, info = '';
 A.W_PRESET.forEach(function (p) {
  if (p[2] === null) return;
  for (var n = 2; n <= 8; n++) {
   var w = { rho2: C.Q(p[1]), ang: C.Q(p[2]) }, R = A.radici(w, n), wf = [Math.sqrt(C.toNum(w.rho2)) * Math.cos(C.toNum(w.ang) * PI), Math.sqrt(C.toNum(w.rho2)) * Math.sin(C.toNum(w.ang) * PI)];
   if (R.radici.length !== n) bad++;
   R.radici.forEach(function (r, i) {
    if (!vic(fp(r.num, n), wf, 1e-8)) { bad++; info = p[0] + ' n=' + n; }
    R.radici.forEach(function (s, j) { if (i !== j && vic(r.num, s.num, 1e-9)) bad++; });
    if (r.cart && !vic(val(r.cart), r.num, 1e-9)) { bad++; info = 'cart ' + r.cart; }
    if (R.modulo.esatto && !vic(val(r.polare), r.num, 1e-9)) { bad++; info = 'pol ' + r.polare; }
   });
   if (R.modulo.esatto && Math.abs(Math.pow(A.rnum(R.modulo.esatto), 2 * n) - C.toNum(w.rho2)) > 1e-9 * C.toNum(w.rho2)) bad++;
   if (Math.abs(Math.pow(R.modulo.num, 2 * n) - C.toNum(w.rho2)) > 1e-8 * C.toNum(w.rho2)) bad++;
  }
 });
 t('radici n-esime dei preset (n = 2…8): rⁿ = w, n radici distinte, forme esatte rilette giuste, modulo esatto', bad === 0, info);
 var r4 = A.radici({ rho2: C.Q(256), ang: C.Q(1) }, 4).radici.map(function (r) { return r.cart; });
 t('radici quarte di −16 (Maffei 3.11): √2 + √2·i, −√2 + √2·i, −√2 − √2·i, √2 − √2·i', r4.join('; ') === '√2 + √2·i; −√2 + √2·i; −√2 − √2·i; √2 − √2·i');
 t('radiceModulo: 64^(1/3) = 4, 16^(1/4) = 2, 2^(1/2) non razionale ma √ esatta, 5^(1/3) approssimata', A.radiceModulo(4096, 3).testo === '4' && A.radiceModulo(256, 4).testo === '2' && A.radiceModulo(4, 2).testo === '√2' && A.radiceModulo(25, 3).esatto === null && /≈/.test(A.radiceModulo(25, 3).testo));
})();

/* ---------- insiemi: descrizione della preimmagine = definizione ---------- */
(function () {
 var casi = A.B_PRESET.map(function (p) { return [p[1], p[2]]; }), M = Object.keys(A.MAPPE), RR = [['1', '2'], ['1/2', '3'], ['1', '9'], ['1/4', '1'], ['2', '4']], AA = [['0', '1/2'], ['1/4', '3/4'], ['1/2', '1'], ['1', '7/4'], ['3/4', '2'], ['0', '2'], ['3/2', '2']];
 RR.forEach(function (r) { AA.forEach(function (a) { M.forEach(function (m) { casi.push([{ r1: r[0], r2: r[1], a1: a[0], a2: a[1] }, m]); }); }); });
 var bad = 0, info = '', N = 0;
 casi.forEach(function (cs) {
  var B = A.settoreB(cs[0]), PR = A.preimmagine(cs[0], cs[1]), f = A.MAPPE[cs[1]].f, L = Math.max(B.r2, PR.r2) * 1.3;
  for (var k = 0; k < 1500; k++) {
   var x = (Math.random() * 2 - 1) * L, y = (Math.random() * 2 - 1) * L, q = f(x, y);
   // lontano dai bordi (raggi e semirette) sia di B (per T(z)) sia della preimmagine (per z)
   var rz = Math.hypot(x, y), rq2 = Math.hypot(q[0], q[1]); if (rz < 1e-3) continue;
   if ([PR.r1, PR.r2].some(function (r) { return Math.abs(rz - r) < 1e-6; }) || [B.r1, B.r2].some(function (r) { return Math.abs(rq2 - r) < 1e-6; })) continue;
   var az = A.argNum(x, y), aq = A.argNum(q[0], q[1]), vicinoA = function (a, lista) { return lista.some(function (ar) { return [ar[0], ar[1]].some(function (e) { var d = Math.abs(((a - e * PI) % (2 * PI) + 2 * PI) % (2 * PI)); return Math.min(d, 2 * PI - d) < 1e-6; }); }); };
   if (vicinoA(az, PR.arcs) || vicinoA(aq, B.arcs)) continue;
   N++; if (A.inSettore(q[0], q[1], B) !== A.inSettore(x, y, PR)) { bad++; info = JSON.stringify(cs) + ' ' + PR.testo; }
  }
 });
 t('preimmagini {z : T(z) ∈ B} per ' + casi.length + ' coppie (B, T): formula = definizione (' + N + ' punti)', bad === 0 && N > 100000, info);
 t('scheda es. 10 (c) e (d): le descrizioni del laboratorio coincidono con le risposte dei dati', A.preimmagine({ r1: 1, r2: 4, a1: '1/2', a2: 1 }, 'z2').testo === '1 ≤ |z| ≤ 2 e arg z ∈ [π/4, π/2] oppure arg z ∈ [5π/4, 3π/2]' && A.preimmagine({ r1: 1, r2: 4, a1: '1/2', a2: 1 }, 'inv').testo === '1/4 ≤ |z| ≤ 1 e arg z ∈ [π, 3π/2]');
 t('B fino a 2π: testo con "arg z = 0" (arg ∈ [0, 2π[)', /arg z < 2π oppure arg z = 0/.test(A.testoB({ r1: 1, r2: 2, a1: '3/2', a2: 2 })) && /2π\[ oppure arg z = 0/.test(A.preimmagine({ r1: 1, r2: 2, a1: 0, a2: '1/2' }, 'inv').testo));
})();

/* ---------- funzioni ---------- */
var INF = A.INF;
function fNum(F, x) { // valore in virgola mobile, scritto qui dalle formule dei tratti
 for (var i = 0; i < F.tratti.length; i++) { var tr = F.tratti[i], lo = tr.lo === -INF ? -INF : C.toNum(tr.lo), hi = tr.hi === INF ? INF : C.toNum(tr.hi);
  if ((x > lo || (x === lo && tr.loC)) && (x < hi || (x === hi && tr.hiC))) { var p = tr.p; if (tr.tipo === 'lin') return C.toNum(C.Q(p.m)) * x + C.toNum(C.Q(p.q)); if (tr.tipo === 'inv') return 1 / x; return C.toNum(C.Q(p.s)) * Math.pow(x - C.toNum(C.Q(p.v)), 2) + C.toNum(C.Q(p.k)); } }
 return null;
}
function inUnione(L, y) { return L.some(function (I) { var lo = A.eNum(I.lo), hi = A.eNum(I.hi); return (y > lo || (y === lo && I.loC)) && (y < hi || (y === hi && I.hiC)); }); }
function vicinoEstremi(L, y, tol) { return L.some(function (I) { return Math.abs(A.eNum(I.lo) - y) < tol || Math.abs(A.eNum(I.hi) - y) < tol; }); }
(function () {
 var bad = 0, info = '', prove = 0;
 A.FUNZIONI.forEach(function (F) {
  for (var k = 0; k < 40; k++) {
   var a = Math.floor(Math.random() * 9) - 5, b = a + 1 + Math.floor(Math.random() * 6), I = { lo: C.Q(a), loC: Math.random() < 0.5, hi: C.Q(b), hiC: Math.random() < 0.5 };
   var Im = A.immagineF(F, I), Pre = A.preimmagineF(F, I); prove++;
   // immagine: ogni f(x) con x ∈ I sta in Im; e i punti di Im (campionati) sono raggiunti
   for (var j = 0; j <= 4000; j++) { var x = a + (b - a) * j / 4000; if ((x === a && !I.loC) || (x === b && !I.hiC)) continue; var y = fNum(F, x); if (y === null) continue; if (!inUnione(Im, y) && !vicinoEstremi(Im, y, 1e-9)) { bad++; info = F.id + ' f(' + A.intStr(I) + ') = ' + A.unioneStr(Im) + ' manca ' + y; } }
   // preimmagine: x ∈ Pre ⇔ f(x) ∈ I (lontano dagli estremi)
   for (j = 0; j <= 6000; j++) { var x2 = -12 + 24 * j / 6000 + 1e-7, y2 = fNum(F, x2); if (y2 === null) { if (inUnione(Pre, x2)) bad++; continue; } if (vicinoEstremi(Pre, x2, 1e-6) || Math.abs(y2 - a) < 1e-6 || Math.abs(y2 - b) < 1e-6) continue; var dentro = (y2 > a || (y2 === a && I.loC)) && (y2 < b || (y2 === b && I.hiC)); if (dentro !== inUnione(Pre, x2)) { bad++; info = F.id + ' f⁻¹(' + A.intStr(I) + ') = ' + A.unioneStr(Pre) + ' in x = ' + x2; } }
   // estremi esatti: gli estremi finiti della preimmagine stanno nel dominio e f vi vale un estremo di I (o sono estremi di un tratto)
   Pre.forEach(function (J) { [J.lo, J.hi].forEach(function (e) { if (e === INF || e === -INF) return; var ex = A.eNum(e), ye = fNum(F, ex); var estrTratto = F.tratti.some(function (tr) { return (tr.lo !== -INF && Math.abs(C.toNum(tr.lo) - ex) < 1e-12) || (tr.hi !== INF && Math.abs(C.toNum(tr.hi) - ex) < 1e-12); }); if (!estrTratto && (ye === null || (Math.abs(ye - a) > 1e-9 && Math.abs(ye - b) > 1e-9))) { bad++; info = 'estremo ' + A.eStr(e) + ' in ' + F.id; } }); });
  }
  // soluzioni di f(x) = c
  for (var c4 = -24; c4 <= 40; c4++) { var cc = C.q(c4, 4), S = A.soluzioni(F, cc); S.forEach(function (x) { var y = fNum(F, A.eNum(x)); if (y === null || Math.abs(y - C.toNum(cc)) > 1e-9) { bad++; info = 'sol ' + F.id; } }); }
 });
 t('funzioni: immagini e preimmagini esatte = campionamento, estremi giusti, soluzioni di f(x) = c (' + prove + ' intervalli)', bad === 0, info);
 var s4 = A.FUNZIONI.filter(function (f) { return f.id === 's4'; })[0];
 t('scheda es. 4 (c) con il laboratorio: stesse risposte dei dati', A.unioneStr(A.immagineF(s4, { lo: C.Q(-1), loC: true, hi: C.Q(2), hiC: true })) === ']−∞, −1] ∪ [0, 4]' && A.unioneStr(A.immagineF(s4, { lo: C.Q(-1), loC: true, hi: C.Q(3), hiC: false })) === ']−∞, −1] ∪ [0, 5[' &&
  A.unioneStr(A.preimmagineF(s4, { lo: C.Q(-1), loC: true, hi: C.Q(2), hiC: true })) === ']−∞, −1] ∪ [0, √2]' && A.unioneStr(A.preimmagineF(s4, { lo: C.Q(-1), loC: true, hi: C.Q(3), hiC: false })) === ']−∞, −1] ∪ [0, √3[' && A.unioneStr(A.immagineTot(s4)) === 'R');
 var tab = {}; A.FUNZIONI.forEach(function (f) { tab[f.id] = (A.iniettiva(f) ? 'I' : '-') + (A.suriettiva(f) ? 'S' : '-'); });
 t('iniettiva/suriettiva: x² su R no/no, su [0, ∞[ sì/sì, scheda es. 2 no/no, es. 4 sì/sì, 3x − 2 sì/sì, Maffei 2.8 sì/sì', tab.x2 === '--' && tab.x2p === 'IS' && tab.s2 === '--' && tab.s4 === 'IS' && tab.h === '--' && tab.lin === 'IS' && tab.m7 === '--' && tab.m8 === 'IS', JSON.stringify(tab));
 var m7 = A.FUNZIONI.filter(function (f) { return f.id === 'm7'; })[0];
 t('Maffei 2.7 con il laboratorio: f⁻¹([−5, 5]) = [−2, 4]', A.unioneStr(A.preimmagineF(m7, { lo: C.Q(-5), loC: true, hi: C.Q(5), hiC: true })) === '[−2, 4]');
})();

/* ---------- generatori di domande ---------- */
(function () {
 var bad = { aprod: 0, aquoz: 0, amod: 0, ppot: 0, ppol: 0, ptrig: 0, rarg: 0, rcart: 0, ipre: 0, fimm: 0, fpre: 0, finj: 0 }, info = {};
 function opzOk(e) { return e.opz && e.opz.length >= 3 && e.ok >= 0 && e.ok < e.opz.length && e.opz.every(function (o, i) { return e.opz.indexOf(o) === i; }); }
 for (var k = 0; k < 150; k++) {
  var e = A.tenta(function () { return A.genArgand('aprod'); }); if (!A.verificaComplesso(A.zstr(e.atteso), fm(A.znum(e.z), A.znum(e.w))).ok) bad.aprod++;
  e = A.tenta(function () { return A.genArgand('aquoz'); }); var at = e.op === 'inverso' ? fd([1, 0], A.znum(e.z)) : fd(A.znum(e.z), A.znum(e.w)); if (!vic(A.znum(e.atteso), at)) bad.aquoz++;
  e = A.tenta(function () { return A.genArgand('amod'); }); if (!opzOk(e)) bad.amod++; else { var zz = A.znum(e.z), giu = e.opz[e.ok].match(/\|z\| = (.+), arg = (.+)$/), rho = val(giu[1])[0], th = val(giu[2])[0]; if (Math.abs(rho - Math.hypot(zz[0], zz[1])) > 1e-9 || Math.abs(th - A.argNum(zz[0], zz[1])) > 1e-9) bad.amod++; if (e.opz.some(function (o, i) { if (i === e.ok) return false; var m = o.match(/\|z\| = (.+), arg = (.+)$/); return Math.abs(val(m[1])[0] - rho) < 1e-9 && Math.abs(val(m[2])[0] - th) < 1e-9; })) bad.amod++; }
  e = A.tenta(function () { return A.genPolare('ppot'); }); var zp = A.pnum(A.P(e.rho, e.ang)); if (!vic(e.atteso, fp(zp, e.n), 1e-9) || !A.verificaComplesso(e.esatto, e.atteso).ok) { bad.ppot++; info.ppot = e.testo; }
  e = A.tenta(function () { return A.genPolare('ppol'); }); if (!opzOk(e)) bad.ppol++; else { var z0 = A.pnum(A.P(e.rho, e.ang)); e.opz.forEach(function (o, i) { if ((i === e.ok) !== vic(val(o), z0, 1e-9)) { bad.ppol++; info.ppol = e.testo + ' ' + o; } }); }
  e = A.tenta(function () { return A.genPolare('ptrig'); }); if (!opzOk(e)) bad.ptrig++; else {
   var fn = e.usaCos ? Math.cos : Math.sin, v = fn(C.toNum(e.ang) * PI), giusti = []; for (var j = 0; j < 24; j++) if (Math.abs(fn(j * PI / 12) - v) < 1e-12) giusti.push(j * PI / 12);
   e.opz.forEach(function (o, i) { var L = o.replace(/[{}]/g, '').split(', ').map(function (x) { return val(x)[0]; }); var same = L.length === giusti.length && giusti.every(function (g2) { return L.some(function (x) { return Math.abs(x - g2) < 1e-12; }); }); if ((i === e.ok) !== same) { bad.ptrig++; info.ptrig = e.testo + ' ' + o; } });
  }
  e = A.tenta(function () { return A.genRadici('rarg'); }); if (!opzOk(e)) bad.rarg++; else { var th0 = (C.toNum(e.w.ang) * PI + 2 * e.k * PI) / e.n; e.opz.forEach(function (o, i) { var x = val(o)[0]; if ((i === e.ok) !== (Math.abs(x - th0) < 1e-12)) { bad.rarg++; info.rarg = e.testo + ' ' + o; } }); }
  e = A.tenta(function () { return A.genRadici('rcart'); });
  if (!e || !opzOk(e)) bad.rcart++; else {
   var wf = [Math.sqrt(C.toNum(e.w.rho2)) * Math.cos(C.toNum(e.w.ang) * PI), Math.sqrt(C.toNum(e.w.rho2)) * Math.sin(C.toNum(e.w.ang) * PI)];
   e.opz.forEach(function (o, i) { var L = o.replace(/[{}]/g, '').split(', ').map(val); var tutte = L.length === e.n && L.every(function (z) { return vic(fp(z, e.n), wf, 1e-9); }) && L.every(function (z, a) { return L.every(function (u, b) { return a === b || !vic(z, u, 1e-9); }); }); if ((i === e.ok) !== tutte) { bad.rcart++; info.rcart = e.testo + ' ' + o; } });
  }
  e = A.tenta(function () { return A.genInsiemi(); }); if (!opzOk(e) || e.opz[e.ok] !== A.preimmagine(e.B, e.mappa).testo) bad.ipre++;
  ['fimm', 'fpre'].forEach(function (tp) { var e2 = A.tenta(function () { return A.genFunzioni(tp); }), F = A.FUNZIONI.filter(function (f) { return f.id === e2.fid; })[0], g2 = A.unioneStr(tp === 'fimm' ? A.immagineF(F, e2.A) : A.preimmagineF(F, e2.A)); if (!opzOk(e2) || e2.opz[e2.ok] !== g2) { bad[tp]++; info[tp] = e2.testo + ' ' + e2.opz; } });
  e = A.tenta(function () { return A.genFunzioni('finj'); }); var Fj = A.FUNZIONI.filter(function (f) { return f.id === e.fid; })[0]; if (e.ok !== (A.iniettiva(Fj) && A.suriettiva(Fj) ? 0 : A.iniettiva(Fj) ? 1 : A.suriettiva(Fj) ? 2 : 3)) bad.finj++;
 }
 Object.keys(bad).forEach(function (k2) { t('domande "' + k2 + '": risposta giusta ricontrollata, opzioni distinte (150 prove)', bad[k2] === 0, info[k2] || bad[k2]); });
})();

/* ---------- strumenti e unità ---------- */
global.SITO = undefined; require('../js/core/registro.js'); require('../materie/algebra/materia.js'); require('../materie/algebra/b1/dati.js');
var b1 = SITO.byMateria.algebra.blocchi.filter(function (b) { return b.id === 'b1'; })[0], unita = {}; b1.dispense[0].unita.forEach(function (u) { unita[u.id] = 1; });
t('ogni strumento rimanda a unità esistenti del blocco 1', A.TOOLS.every(function (x) { return x.units.length && x.units.every(function (u) { return unita[u]; }); }));
t('cinque laboratori visibili e tool nascosti per ogni tipo di domanda', A.TOOLS.filter(function (x) { return !x.nascosto; }).length === 5 && ['aprod', 'aquoz', 'amod', 'ppot', 'ppol', 'ptrig', 'rarg', 'rcart', 'ipre', 'fimm', 'fpre', 'finj'].every(function (k) { return A.TOOLS.some(function (x) { return x.id === k && x.nascosto; }); }));

console.log('\n' + ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
