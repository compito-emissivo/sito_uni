/* Test del formulario di Algebra lineare (materie/algebra/formulario.js) e della pagina Formule a cartelle (js/formulario.js).
 * Controlla: integrità dei dati (id, unità, voci collegate), gli esempi degli appunti, e ogni calcolatrice contro
 * calcoli INDIPENDENTI scritti qui in virgola mobile (aritmetica complessa, Horner, eliminazione di Gauss con
 * tolleranza, prodotti di controllo come a·a⁻¹ = I, f = q·g + r, b·a_F = a_E·b), su casi fissi e casuali. */
global.window = global;
var R = '../materie/algebra/';
require('../js/core/registro.js');
require('../materie/chimica/materia.js'); // nell'ordine di index.html: chimica, poi algebra
require(R + 'core/esatto.js');
require(R + 'materia.js');
for (var n = 1; n <= 8; n++) require(R + 'b' + n + '/dati.js');
require(R + 'b1/atlante.js');
require(R + 'b2/atlante.js');
require('../materie/chimica/formulario.js');
require(R + 'formulario.js');
require('../js/formulario.js');

var ok = 0, ko = 0;
function t(nome, c, info) { c ? ok++ : ko++; if (!c || process.env.VERBOSE) console.log((c ? 'PASS ' : 'FAIL ') + nome + (info !== undefined ? '  [' + info + ']' : '')); }
function near(a, b, tol) { return isFinite(a) && isFinite(b) && Math.abs(a - b) <= (tol || 1e-9) * Math.max(1, Math.abs(b)); }

var D = FORMULARI.algebra, K = D._calc, C = AlgCore, Fc = Formulario._core;
function F(id) { return D.formule.filter(function (x) { return x.id === id; })[0]; }
function main(id, d) { var o = F(id).fn(d); return typeof o[0] === 'string' ? o[0] : o[0][2]; }
var seme = 12345; function rnd(a, b) { seme = (seme * 1103515245 + 12345) % 2147483648; return a + seme % (b - a + 1); }
function q(x) { return C.Q(x); }
function num(x) { return C.toNum(x); }
function V(a) { return a.map(q); }
function M(rows) { return rows.map(V); }
function nv(a) { return a.map(num); }
function nm(A) { return A.map(nv); }

/* ---------- aritmetica indipendente in virgola mobile ---------- */
function cm(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
function cnear(a, b, tol) { return near(a[0], b[0], tol) && near(a[1], b[1], tol); }
function mm(A, B) { return A.map(function (r) { return B[0].map(function (_, j) { var s = 0; for (var k = 0; k < r.length; k++) s += r[k] * B[k][j]; return s; }); }); }
function mv(A, x) { return A.map(function (r) { var s = 0; for (var k = 0; k < r.length; k++) s += r[k] * x[k]; return s; }); }
function mnear(A, B, tol) { return A.length === B.length && A.every(function (r, i) { return r.length === B[i].length && r.every(function (x, j) { return near(x, B[i][j], tol); }); }); }
function rangoF(A0) { // Gauss con pivot massimo e tolleranza
 var A = A0.map(function (r) { return r.slice(); }), m = A.length, n = A[0].length, r = 0;
 for (var c = 0; c < n && r < m; c++) {
  var p = r; for (var i = r + 1; i < m; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i;
  if (Math.abs(A[p][c]) < 1e-9) continue;
  var tmp = A[p]; A[p] = A[r]; A[r] = tmp;
  for (i = r + 1; i < m; i++) { var f = A[i][c] / A[r][c]; for (var j = c; j < n; j++) A[i][j] -= f * A[r][j]; }
  r++;
 }
 return r;
}
function trasp(A) { return A[0].map(function (_, j) { return A.map(function (r) { return r[j]; }); }); }
function eye(n) { var o = []; for (var i = 0; i < n; i++) { o.push([]); for (var j = 0; j < n; j++) o[i].push(i === j ? 1 : 0); } return o; }
/* polinomi B2 (coefficienti complessi razionali, dal basso) → valore in un reale x, solo parte reale e immaginaria */
function pv(p, x) { var re = 0, im = 0; for (var k = p.length - 1; k >= 0; k--) { re = re * x + num(p[k][0]); im = im * x + num(p[k][1]); } return [re, im]; }
/* valore di una stringa esatta "−3√2/4", "1/2", "√3", "0" */
function valRad(s) {
 var m = /^(−?)(\d*)(?:√(\d+))?(?:\/(\d+))?$/.exec(s); if (!m) return NaN;
 var c = m[2] === '' ? 1 : +m[2], k = m[3] ? Math.sqrt(+m[3]) : 1, d = m[4] ? +m[4] : 1;
 if (m[2] === '' && !m[3]) return NaN;
 return (m[1] ? -1 : 1) * c * k / d;
}

/* ================= 1) integrità ================= */
var ids = {}, dup = [];
D.formule.forEach(function (f) { if (ids[f.id]) dup.push(f.id); ids[f.id] = 1; });
t('id delle formule unici', !dup.length, dup.join(','));
t('almeno 60 formule', D.formule.length >= 60, D.formule.length);
var voci = {}, unita = {};
SITO.byMateria.algebra.blocchi.forEach(function (b) {
 SITO.vociBlocco(b).forEach(function (v) { voci[v.id] = 1; });
 b.dispense.forEach(function (d) { d.unita.forEach(function (u) { unita[u.id] = b.n; }); });
});
var vm = [], vd = [], um = [], km = [], dm = [], vuote = [];
D.formule.forEach(function (f) {
 var vs = {};
 (f.voci || []).forEach(function (id) { if (!voci[id]) vm.push(f.id + ':' + id); if (vs[id]) vd.push(f.id + ':' + id); vs[id] = 1; });
 if (!(f.voci || []).length) vuote.push(f.id);
 if (unita[f.u] !== f.b) um.push(f.id + ':' + f.u);
 var keys = {}; (f.v || []).forEach(function (v) { keys[v[0]] = 1; if (v[3] && !Fc.UNITA[v[3]]) dm.push(f.id + ':' + v[3]); });
 Object.keys(f.eq || {}).forEach(function (k) { if (!keys[k]) km.push(f.id + ':' + k); });
});
t('tutte le voci collegate esistono nel sito', !vm.length, vm.join(' '));
t('nessuna voce collegata due volte alla stessa formula', !vd.length, vd.join(' '));
t('ogni formula ha almeno un esercizio collegato', !vuote.length, vuote.join(' '));
t('unità della settimana esistente e nel blocco della formula', !um.length, um.join(' '));
t('dimensioni delle variabili esistenti', !dm.length, dm.join(' '));
t('incognite risolvibili sono variabili', !km.length, km.join(' '));
t('ogni formula ha condizioni, fonte con pagina e testo della formula', D.formule.every(function (f) { return f.cond && /p\. \d/.test(f.fonte) && f.f && f.t; }));
t('ogni blocco 1–7 ha formule', [1, 2, 3, 4, 5, 6, 7].every(function (b) { return D.formule.some(function (f) { return f.b === b; }); }));
t('almeno 30 calcolatrici', D.formule.filter(function (f) { return f.fn || f.eq; }).length >= 30);
t('ogni calcolatrice ha un esempio con risultato atteso', D.formule.every(function (f) { return !(f.fn || f.eq) || (f.es && f.es.r !== undefined && f.es.rif); }));

/* ================= 2) esempi degli appunti ================= */
D.formule.forEach(function (f) {
 if (!f.fn && !f.eq) return;
 try {
  if (f.eq) t('esempio ' + f.id, near(Fc.risolvi(f, f.es.d, f.es.x), f.es.r));
  else { var m = main(f.id, Object.assign({}, f.es.d)); t('esempio ' + f.id, m === f.es.r, JSON.stringify(m) + ' vs ' + JSON.stringify(f.es.r)); }
 } catch (e) { t('esempio ' + f.id, false, e.message); }
});
// controlli puntuali sui numeri degli appunti (uscite secondarie)
var o1 = F('bezout-polinomi').fn(F('bezout-polinomi').es.d);
t('Bézout Es. 2.4: z = (2x² + 5x + 6)/18', o1[1][2] === '(1/9)x² + (5/18)x + 1/3', o1[1][2]);
var o2 = F('proiezione').fn(F('proiezione').es.d);
t('proiezione Es. 4.6: residuo (1, −1, 2)', o2[2][2] === '(1, −1, 2)', o2[2][2]);
t('prodotto vettoriale Es. 4.8: norma √46', F('prodotto-vettoriale').fn(F('prodotto-vettoriale').es.d)[1][2] === '√46');
t('forma polare Es. 1.34: arg = 3π/4', F('forma-polare').fn({ z: '-1 + i' })[1][2] === '3π/4');
t('radici quarte di 1 (Es. 1.39): 1, i, −1, −i', F('radici-n').fn({ z: '1', n: '4' }).map(function (u) { return u[2].split(' ')[0]; }).join(',') === '1,i,−1,−i');
t('radici quadrate di i (Es. 1.39): e^{iπ/4}, e^{i5π/4}', /π\/4/.test(F('radici-n').fn({ z: 'i', n: '2' })[0][2]) && /5π\/4/.test(F('radici-n').fn({ z: 'i', n: '2' })[1][2]));
t('MCD Es. 2.4: ultimo resto (9/2)x + 9/4', F('mcd-euclide').fn(F('mcd-euclide').es.d)[1][2] === '(9/2)x + 9/4');
t('divisione Es. 2.2: r = 4x² − 1', F('divisione-polinomi').fn(F('divisione-polinomi').es.d)[1][2] === '4x² − 1');
t('cambio base Es. 11.9: [(3, 1)]_F = (2, 1)', F('cambio-base').fn(F('cambio-base').es.d)[3][2] === '(2, 1)');
t('angolo Es. 4.2: 60°', F('angolo-vettori').fn(F('angolo-vettori').es.d)[1][2].indexOf('60°') === 0);
t('angolo retta–piano Es. 4.5: 45°', F('angoli-rette-piani').fn({ tipo: 'rp', v: '(1, 0, 1)', w: '(0, 0, 1)' })[1][2] === '45°');
t('angolo tra rette Es. 4.3: 45° (non 135°)', F('angoli-rette-piani').fn({ tipo: 'rette', v: '(1, 0, 0)', w: '(-1, 1, 0)' })[1][2] === '45°');
t('angolo tra vettori Es. 4.3: 135°', F('angolo-vettori').fn({ v: '(1, 0, 0)', w: '(-1, 1, 0)' })[1][2].indexOf('135°') === 0);
t('sistema Es. 4.9: soluzione unica (1, 2, 3)', main('forma-ridotta', { ab: '1 1 1 6; 2 3 1 11; 1 2 3 14' }) === '(1, 2, 3)');
t('sistema impossibile p. 36', /nessuna/.test(main('forma-ridotta', { ab: '1 1 1 2; 2 2 2 5' })));
t('sistema Es. 4.10: (1, 1, 0) + λ(−1, 0, 1)', main('forma-ridotta', { ab: '1 1 1 2; 2 2 2 4; 1 -1 1 0' }) === '(1, 1, 0) + λ·(−1, 0, 1)');
t('omogeneo Es. 9.13: dim W₀ = 2', F('rango-basi').fn({ a: '1 2 -1 0; 0 1 -3 1' })[1][2] === '2');
t('Es. 5.7: A(x, y) = (x + 2y, y), A(1, 3) = (7, 3)', main('matrice-vettore', { a: '1 2; 0 1', x: '(1, 3)' }) === '(7, 3)');
t('inverso (1 + i)⁻¹ = (1 − i)/2 (Es. 1.38)', main('coniugato-inverso', { z: '1 + i' }) === '1/2 − (1/2)i');
t('piano con prodotto vettoriale da tre punti', main('piano-prodotto-vettoriale', { modo: 'punti', p: '(1, 0, 2)', v: '(2, 1, 2)', w: '(1, 1, 3)' }) === 'x − y + z = 3');
t('isomorfismo: R³ → R³ di rango 3', main('criteri-isomorfismo', { V: 3, W: 3, r: 3 }) === 'isomorfismo');
t('rango impossibile segnalato', /Impossibile/.test(main('criteri-isomorfismo', { V: 2, W: 3, r: 3 })));
t('Grassmann con dati impossibili avvisa', /Attenzione/.test(F('grassmann').extra({ s: 1, n: 2, d1: 2, d2: 1 })[0]));

/* ================= 3) calcolatrici contro calcoli indipendenti ================= */
var errs = [];
function chk(nome, c) { if (!c) errs.push(nome); }
// complessi: somma, prodotto, quoziente, inverso, potenze
for (var k = 0; k < 200; k++) {
 var z = [q(rnd(-9, 9) + '/' + rnd(1, 4)), q(rnd(-9, 9))], w = [q(rnd(-9, 9)), q(rnd(-9, 9) + '/' + rnd(1, 3))], zn = nv(z), wn = nv(w);
 var r = K.opComplessi(z, w);
 chk('somma', cnear(nv(r.somma), [zn[0] + wn[0], zn[1] + wn[1]]));
 chk('prodotto', cnear(nv(r.prod), cm(zn, wn)));
 if (wn[0] || wn[1]) chk('quoziente', cnear(cm(nv(r.quoz), wn), zn, 1e-9));
 if (zn[0] || zn[1]) {
  chk('inverso', cnear(cm(nv(K.inversoComplesso(z).inverso), zn), [1, 0], 1e-9));
  var P = K.polare(z); chk('modulo', near(Math.sqrt(num(P.modulo2)), Math.hypot(zn[0], zn[1])));
  var a = Math.atan2(zn[1], zn[0]); if (a < 0) a += 2 * Math.PI; chk('argomento in [0, 2π[', near(P.argNum, a));
  if (P.arg) chk('argomento esatto', near(num(P.arg) * Math.PI, a));
  var e = rnd(-6, 6), pw = K.potenza(z, e), ref = [1, 0], base = e < 0 ? [zn[0] / (zn[0] * zn[0] + zn[1] * zn[1]), -zn[1] / (zn[0] * zn[0] + zn[1] * zn[1])] : zn;
  for (var j = 0; j < Math.abs(e); j++) ref = cm(ref, base);
  chk('potenza z^' + e, cnear(nv(pw), ref, 1e-7));
 }
}
// radici n-esime (esatte e approssimate): wₖⁿ = z, tutte distinte
[['1', 4], ['i', 2], ['-16', 4], ['8i', 3], ['1 + 2i', 3], ['-3 + i', 5], ['2', 6], ['-1 + i', 2]].forEach(function (c) {
 var z = B1z(c[0]), Rr = K.radici(z, c[1]);
 chk('radici: numero ' + c[0], Rr.length === c[1]);
 Rr.forEach(function (x) { var p = [1, 0]; for (var j = 0; j < c[1]; j++) p = cm(p, x.num); chk('radice^' + c[1] + ' = ' + c[0], cnear(p, nv(z), 1e-7)); });
 for (var a = 0; a < Rr.length; a++) for (var b = a + 1; b < Rr.length; b++) chk('radici distinte', !cnear(Rr[a].num, Rr[b].num, 1e-6));
});
function B1z(s) { return AtlasAlgB1._core.parseComplesso(s); }
// trigonometria: valori esatti dei 16 angoli notevoli
for (var k12 = -24; k12 <= 24; k12++) {
 if (k12 % 2 && k12 % 3) continue;
 var tr = K.trig(C.q(k12, 12)), th = k12 * Math.PI / 12;
 chk('cos ' + k12 + 'π/12', tr.esatto && near(valRad(tr.cos), Math.cos(th), 1e-12) && near(valRad(tr.sin), Math.sin(th), 1e-12));
 if (tr.tan !== null) chk('tan ' + k12 + 'π/12', near(valRad(tr.tan), Math.tan(th), 1e-9)); else chk('tan non definita', Math.abs(Math.cos(th)) < 1e-12);
}
// secondo grado: le radici soddisfano l'equazione
for (k = 0; k < 60; k++) {
 var a2 = [q(rnd(1, 5)), q(rnd(-2, 2))], b2 = [q(rnd(-9, 9)), q(rnd(-3, 3))], c2 = [q(rnd(-9, 9)), q(rnd(-3, 3))], S2 = K.secondoGrado(a2, b2, c2);
 S2.num.forEach(function (zz) { var val = cm(nv(a2), cm(zz, zz)); val = [val[0] + cm(nv(b2), zz)[0] + num(c2[0]), val[1] + cm(nv(b2), zz)[1] + num(c2[1])]; chk('radice di az² + bz + c', Math.hypot(val[0], val[1]) < 1e-7); });
}
// interi: divisione e Bézout
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var tt = a % b; a = b; b = tt; } return a; }
for (k = 0; k < 300; k++) {
 var A = rnd(-5000, 5000), B = rnd(-300, 300) || 7, I = K.interi(A, B);
 chk('a = qb + r', Number(I.q) * B + Number(I.r) === A && Number(I.r) >= 0 && Number(I.r) < Math.abs(B));
 chk('MCD intero', Number(I.mcd) === gcd(A, B));
 chk('Bézout intero', Number(I.y) * A + Number(I.z) * B === Number(I.mcd));
}
// polinomi: divisione, MCD costruito da fattori noti, Bézout, resto
var B2 = AtlasAlgB2._core;
function rpoly(deg) { var c = []; for (var j = 0; j < deg; j++) c.push(rnd(-6, 6)); c.push(rnd(1, 4) * (rnd(0, 1) ? 1 : -1)); return B2.poly(c); }
for (k = 0; k < 80; k++) {
 var f = rpoly(rnd(0, 6)), g = rpoly(rnd(0, 4)), d = K.divisione(f, g);
 chk('deg r < deg g', d.r.length < g.length);
 [-2, -0.5, 0.3, 1.7, 3].forEach(function (x) { var L = pv(f, x)[0], Rr = pv(d.q, x)[0] * pv(g, x)[0] + pv(d.r, x)[0]; chk('f = qg + r', near(L, Rr, 1e-8)); });
}
function daRadici(rs) { var p = B2.poly([1]); rs.forEach(function (r) { p = B2.pmul(p, B2.poly([-r, 1])); }); return p; }
[[[1, 2, -3], [1, -3, 5], [1, -3]], [[2, 2, 0], [2, 4], [2]], [[1, 4], [2, 3], []], [[-1, -1, -1, 2], [-1, -1, 7], [-1, -1]]].forEach(function (c) {
 var f = B2.pmul(daRadici(c[0]), B2.poly([rnd(2, 5)])), g = B2.pmul(daRadici(c[1]), B2.poly([-rnd(1, 3)])), E = K.mcd(f, g), atteso = daRadici(c[2]);
 chk('MCD da fattori ' + JSON.stringify(c), B2.pstr(E.mcd) === B2.pstr(atteso));
 [-1.3, 0.4, 2.2].forEach(function (x) { chk('Bézout y f + z g = MCD', near(pv(E.y, x)[0] * pv(f, x)[0] + pv(E.z, x)[0] * pv(g, x)[0], pv(atteso, x)[0], 1e-7)); });
});
for (k = 0; k < 40; k++) {
 var fz = rpoly(rnd(1, 5)), z0 = [q(rnd(-3, 3)), q(rnd(-2, 2))], Rz = K.resto(fz, z0), h = [0, 0];
 for (var j = fz.length - 1; j >= 0; j--) h = [cm(h, nv(z0))[0] + num(fz[j][0]), cm(h, nv(z0))[1] + num(fz[j][1])];
 chk('resto = f(z₀) (Horner)', cnear(nv(Rz.valore), h, 1e-9));
}
for (k = 0; k < 30; k++) {
 var zq = [q(rnd(-5, 5)), q(rnd(1, 5) * (rnd(0, 1) ? 1 : -1))], cq = K.quadratico(zq).map(num), zz = nv(zq), sq = cm(zz, zz);
 chk('z₀ radice del fattore reale', Math.hypot(sq[0] + cq[1] * zz[0] + cq[0], sq[1] + cq[1] * zz[1]) < 1e-9);
}
// vettori
function rv(nn) { var o = []; for (var j = 0; j < nn; j++) o.push(q(rnd(-6, 6))); return o; }
for (k = 0; k < 200; k++) {
 var v = rv(3), w = rv(3), vn = nv(v), wn = nv(w), dot = vn[0] * wn[0] + vn[1] * wn[1] + vn[2] * wn[2];
 chk('prodotto scalare', near(num(K.scalare(v, w)), dot));
 var cr = nv(K.vettoriale(v, w).prod);
 chk('prodotto vettoriale', mnear([cr], [[vn[1] * wn[2] - vn[2] * wn[1], vn[2] * wn[0] - vn[0] * wn[2], vn[0] * wn[1] - vn[1] * wn[0]]]));
 var nv2 = vn.reduce(function (s, x) { return s + x * x; }, 0), nw2 = wn.reduce(function (s, x) { return s + x * x; }, 0);
 chk('‖v × w‖² = ‖v‖²‖w‖² − ⟨v,w⟩²', near(num(K.vettoriale(v, w).norma2), nv2 * nw2 - dot * dot));
 if (nv2 && nw2) {
  var an = K.angolo(v, w, false);
  chk('cos θ esatto', near(valRad(an.cos), dot / Math.sqrt(nv2 * nw2), 1e-9));
  chk('θ', near(an.rad, Math.acos(Math.max(-1, Math.min(1, dot / Math.sqrt(nv2 * nw2)))), 1e-9));
  var ab = K.angolo(v, w, true); chk('angolo tra rette in [0, π/2]', ab.rad <= Math.PI / 2 + 1e-12 && near(valRad(ab.cos), Math.abs(dot) / Math.sqrt(nv2 * nw2), 1e-9));
 }
 if (nw2) {
  var pr = K.proiezione(v, w);
  chk('proiezione parallela a w', near(nv(pr.proj)[0] * wn[1] - nv(pr.proj)[1] * wn[0], 0) && near(nv(pr.proj)[0] * wn[2] - nv(pr.proj)[2] * wn[0], 0));
  chk('residuo ortogonale a w', C.isZ(C.dot(pr.residuo, w)));
  chk('coefficiente ⟨v,w⟩/‖w‖²', near(num(pr.coeff), dot / nw2));
 }
 var Pn = K.pianoNormale(w, v); chk('il punto sta sul piano', near(num(Pn.d), dot));
}
// sistemi e forma ridotta: confronto con il rango in virgola mobile e verifica delle soluzioni
var tipi = { nessuna: 0, unica: 0, infinite: 0 };
for (k = 0; k < 300; k++) {
 var m = rnd(2, 4), nn = rnd(2, 4), Ab = [];
 for (var i = 0; i < m; i++) { var riga = []; for (j = 0; j <= nn; j++) riga.push(q(rnd(-3, 3))); Ab.push(riga); }
 if (rnd(0, 2) === 0 && m > 1) Ab[m - 1] = Ab[0].map(function (x, jj) { return jj < nn ? C.mul(x, q(2)) : C.add(C.mul(x, q(2)), q(rnd(0, 1))); }); // righe dipendenti
 var Rs = K.ridotta(Ab), An = nm(Ab).map(function (r) { return r.slice(0, nn); }), bn = nm(Ab).map(function (r) { return r[nn]; });
 var rA = rangoF(An), rAb = rangoF(nm(Ab));
 tipi[Rs.sol.tipo]++;
 if (rA < rAb) chk('impossibile ⇔ rank a < rank [a|b]', Rs.sol.tipo === 'nessuna');
 else {
  chk('compatibile', Rs.sol.tipo !== 'nessuna');
  chk('a·p = b', mnear([mv(An, nv(Rs.sol.x0))], [bn]));
  chk('variabili libere = n − r', Rs.sol.base.length === nn - rA);
  Rs.sol.base.forEach(function (bv) { chk('a·v = 0', mnear([mv(An, nv(bv))], [bn.map(function () { return 0; })])); });
 }
}
t('casi casuali di tutti e tre i tipi di sistema', tipi.nessuna > 10 && tipi.unica > 10 && tipi.infinite > 10, JSON.stringify(tipi));
// rango, basi di nucleo e immagine, indipendenza, span, coordinate
for (k = 0; k < 200; k++) {
 var s = rnd(1, 4), tt = rnd(1, 5), A0 = [];
 for (i = 0; i < s; i++) { var rr = []; for (j = 0; j < tt; j++) rr.push(q(rnd(-2, 2))); A0.push(rr); }
 var Rg = K.rango(A0), An2 = nm(A0);
 chk('rango = rango in virgola mobile', Rg.rank === rangoF(An2));
 chk('dim Ker + rank = colonne', Rg.dimKer + Rg.rank === tt && Rg.baseKer.length === Rg.dimKer);
 Rg.baseKer.forEach(function (bv) { chk('base del nucleo: a·v = 0', mv(An2, nv(bv)).every(function (x) { return Math.abs(x) < 1e-12; })); });
 if (Rg.baseKer.length) chk('base del nucleo indipendente', rangoF(Rg.baseKer.map(nv)) === Rg.baseKer.length);
 if (Rg.baseIm.length) chk('base dell\'immagine: colonne di a, indipendenti, stesso rango', rangoF(Rg.baseIm.map(nv)) === Rg.rank && Rg.baseIm.every(function (c, jj) { return c.every(function (x, ii) { return C.eq(x, A0[ii][Rg.pivots[jj]]); }); }));
 var vtest = []; for (i = 0; i < tt; i++) vtest.push(q(rnd(-3, 3)));
 var X = trasp(A0), cS = K.inSpan(X, vtest.slice(0, s)); // generatori = colonne di a (vettori di Rˢ)
 var dentro = rangoF(nm(A0).map(function (r, ii) { return r.concat([num(vtest[ii] || q(0))]); })) === Rg.rank;
 if (s <= tt) { chk('v ∈ ⟨X⟩ ⇔ rango non cresce', !!cS === dentro); if (cS) chk('combinazione = v', mnear([mv(An2, nv(cS))], [nv(vtest.slice(0, s))])); }
}
for (k = 0; k < 100; k++) {
 var nn3 = rnd(2, 4), E = [];
 for (i = 0; i < nn3; i++) E.push(rv(nn3));
 var vv = rv(nn3), co = K.coordinate(E, vv), invertibile = rangoF(E.map(nv)) === nn3;
 chk('coordinate ⇔ base', !!co === invertibile);
 if (co) { var somma = nv(vv).map(function () { return 0; }); E.forEach(function (e, ii) { nv(e).forEach(function (x, jj) { somma[jj] += num(co[ii]) * x; }); }); chk('Σ xᵢeᵢ = v', mnear([somma], [nv(vv)])); }
}
// matrici: prodotto, inversa, cambio di base, matrice nelle basi E, F
function rmat(s, tt, a, b) { var Mm = []; for (var ii = 0; ii < s; ii++) { Mm.push([]); for (var jj = 0; jj < tt; jj++) Mm[ii].push(q(rnd(a, b))); } return Mm; }
var sing = 0, inv = 0;
for (k = 0; k < 150; k++) {
 var s4 = rnd(1, 4), t4 = rnd(1, 4), u4 = rnd(1, 4), a = rmat(s4, t4, -4, 4), b = rmat(t4, u4, -4, 4);
 chk('prodotto riga per colonna', mnear(nm(K.prodotto(a, b)), mm(nm(a), nm(b))));
 if (u4 !== s4) chk('ba non definito se le taglie non tornano', K.prodotto(b, a) === null || b[0].length === a.length);
 var nq = rnd(1, 4), aq = rmat(nq, nq, -3, 3), ai = K.inversa(aq);
 if (ai) { inv++; chk('a·a⁻¹ = I e a⁻¹·a = I', mnear(mm(nm(aq), nm(ai)), eye(nq), 1e-9) && mnear(mm(nm(ai), nm(aq)), eye(nq), 1e-9)); }
 else { sing++; chk('non invertibile ⇔ rango < n', rangoF(nm(aq)) < nq); }
 var Fb = []; for (i = 0; i < nq; i++) Fb.push(rv(nq));
 var cb = K.cambioBase(aq, Fb);
 if (cb) { chk('b = vettori di F in colonna', mnear(nm(cb.b), trasp(Fb.map(nv)))); chk('b·a_F = a_E·b', mnear(mm(nm(cb.b), nm(cb.aF)), mm(nm(aq), nm(cb.b)), 1e-9)); }
 else chk('F dipendente', rangoF(Fb.map(nv)) < nq);
 var s5 = rnd(1, 3), t5 = rnd(1, 3), a5 = rmat(s5, t5, -3, 3), E5 = [], F5 = [];
 for (i = 0; i < t5; i++) E5.push(rv(t5));
 for (i = 0; i < s5; i++) F5.push(rv(s5));
 var m5 = K.matriceTrasf(a5, E5, F5);
 if (m5) chk('[F]·m_F,E = a·[E] (colonna j = coordinate di A(e_j) in F)', mnear(mm(trasp(F5.map(nv)), nm(m5)), mm(nm(a5), trasp(E5.map(nv))), 1e-9));
 else chk('E o F non basi', rangoF(E5.map(nv)) < t5 || rangoF(F5.map(nv)) < s5);
}
t('casi casuali di matrici invertibili e non', inv > 20 && sing > 5, inv + ' / ' + sing);
// formule con incognita: ogni variabile si ricava dalle altre (Grassmann, dimensione)
['grassmann', 'formula-dimensione'].forEach(function (id) {
 var f = F(id), keys = Object.keys(f.eq);
 for (var kk = 0; kk < 30; kk++) {
  var val = {};
  if (id === 'grassmann') { var d1 = rnd(0, 6), d2 = rnd(0, 6), nI = rnd(0, Math.min(d1, d2)); val = { d1: d1, d2: d2, n: nI, s: d1 + d2 - nI }; }
  else { var Vd = rnd(0, 9), rk = rnd(0, Vd); val = { V: Vd, r: rk, k: Vd - rk }; }
  keys.forEach(function (x) { var dd = Object.assign({}, val); delete dd[x]; chk(id + ' ricava ' + x, Fc.risolvi(f, dd, x) === val[x]); });
 }
});
// criteri di isomorfismo: verdetto = definizioni
for (k = 0; k < 100; k++) {
 var dV = rnd(0, 5), dW = rnd(0, 5), rk2 = rnd(0, Math.min(dV, dW)), ver = main('criteri-isomorfismo', { V: dV, W: dW, r: rk2 });
 var inj = dV - rk2 === 0, sur = rk2 === dW;
 chk('verdetto isomorfismo', ver === (inj && sur ? 'isomorfismo' : inj ? 'iniettiva, non suriettiva' : sur ? 'suriettiva, non iniettiva' : 'né iniettiva né suriettiva'));
}
t('calcolatrici contro calcoli indipendenti (' + errs.length + ' errori)', !errs.length, errs.slice(0, 8).join(' | '));

/* ================= 4) input sbagliati: messaggio, niente crash ================= */
Fc.scegliMat('algebra');
var cattivi = [['complessi-operazioni', { z: 'ciao', w: '1' }], ['forma-ridotta', { ab: '1 2; 3' }], ['inversa-gauss', { a: '1 2 3; 4 5 6' }], ['radici-n', { z: '1', n: '1' }], ['divisione-polinomi', { f: 'x^2', g: '0' }], ['prodotto-scalare', { v: '(1, 2)', w: '(1, 2, 3)' }]];
cattivi.forEach(function (c) {
 var thrown = null; try { F(c[0]).fn(c[1]); } catch (e) { thrown = e.message; }
 t('input sbagliato in ' + c[0] + ' dà un messaggio', thrown && thrown.length > 10, thrown);
});

/* ================= 5) pagina a cartelle ================= */
var ctx = { row: function () { return '<div class="voce"></div>'; }, esc: String, voce: function () { return null; } };
var errHTML = [];
Fc.scegliMat('algebra');
D.formule.forEach(function (f) {
 try { var h = Fc.corpoHTML(f, ctx) + Fc.risultatoHTML(f); if (/fx-err/.test(h)) errHTML.push(f.id + ': ' + h.replace(/<[^>]+>/g, ' ').slice(0, 120)); } catch (e) { errHTML.push(f.id + ':' + e.message); }
});
t('corpo e calcolatrice di ogni formula senza errori', !errHTML.length, errHTML.join(' | '));
t('materie con formulario: chimica e algebra', Fc.materie().join(',') === 'chimica,algebra', Fc.materie().join(','));
var pA = Fc.html(['formule', 'algebra'], ctx);
t('#formule/algebra: cartelle dei 7 blocchi e scelta della materia', (pA.match(/data-cart="/g) || []).length === 7 && /Formulario di Algebra lineare/.test(pA) && /Formulario\.materia\('chimica'\)/.test(pA) && /Convenzioni e notazioni/.test(pA));
t('cartelle chiuse di base (nessuna formula disegnata)', !/data-fx="/.test(pA));
var pP = Fc.html(['formule', 'algebra', 'proiezione'], ctx);
t('#formule/algebra/proiezione apre la cartella e la formula', /data-cart="3" open/.test(pP) && /data-fx="proiezione"[^>]* open/.test(pP));
var pN = Fc.html(['formule', 'nernst'], ctx);
t('vecchia rotta #formule/nernst passa a chimica e apre la formula', /Formulario di Chimica/.test(pN) && /data-fx="nernst"[^>]* open/.test(pN));
var pC = Fc.html(['formule', 'chimica'], ctx);
t('#formule/chimica: 6 cartelle e costanti', (pC.match(/data-cart="/g) || []).length === 6 && /Costanti e conversioni/.test(pC));
Fc.ST.q = 'grassmann'; Fc.scegliMat('algebra');
var lista = Fc.listaHTML(ctx);
t('la ricerca apre le cartelle con i risultati', /data-fx="grassmann"/.test(lista) && (lista.match(/data-cart="/g) || []).length === 1);
Fc.ST.q = '';
t('cartella del blocco 6 con le sue formule', (Fc.cartellaHTML('6', ctx).match(/data-fx="/g) || []).length === D.formule.filter(function (f) { return f.b === 6; }).length);

console.log('\n' + ok + ' OK, ' + ko + ' falliti');
if (ko) process.exit(1);
