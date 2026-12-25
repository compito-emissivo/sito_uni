/* Test del disegno 3D di algebra (materie/algebra/core/spazio.js): proiezione, ordine di profondità, tagli, trascinamento, vera grandezza.
 * L'ordine dei pezzi è controllato lanciando raggi: in ogni punto dello schermo quello che si disegna dopo deve stare davvero più vicino. */
var S = require('../materie/algebra/core/spazio.js'), K = S._core;
var ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var seme = 20261224; function rnd() { seme = (seme * 16807) % 2147483647; return seme / 2147483647; }
function a(x, y) { return x + (y - x) * rnd(); }
function v3(m) { return [a(-m, m), a(-m, m), a(-m, m)]; }
function dot(p, q) { return p[0] * q[0] + p[1] * q[1] + p[2] * q[2]; }
function cross(p, q) { return [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; }
function norma(p) { return Math.hypot(p[0], p[1], p[2]); }
function dist(p, q) { return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }
function cam(orto, E) { return K.camera({ yaw: a(-3.1, 3.1), pitch: a(-1.3, 1.55), zoom: a(0.6, 2), q: orto ? 0 : 0.2, c: v3(2) }, 860, 540, E || 5); }
function area(v) { var s = [0, 0, 0], i; for (i = 1; i < v.length - 1; i++) { var c = cross([v[i][0] - v[0][0], v[i][1] - v[0][1], v[i][2] - v[0][2]], [v[i + 1][0] - v[0][0], v[i + 1][1] - v[0][1], v[i + 1][2] - v[0][2]]); s = [s[0] + c[0], s[1] + c[1], s[2] + c[2]]; } return norma(s) / 2; }

/* 1. proiezione e raggio sono una l'inversa dell'altra; terna destrorsa */
var male = 0, i, j;
for (i = 0; i < 400; i++) { var C = cam(i % 2), p = v3(5), q = C.px(p), r = C.raggio(q[0], q[1]), z = [0, 1, 2].map(function (k) { return r.o[k] + q[2] * r.d[k]; }); if (dist(z, p) > 1e-8) male++; if (dist(cross(C.u, C.v), C.w) > 1e-12 || Math.abs(norma(C.v) - 1) > 1e-12) male++; }
t('punto → schermo → raggio torna al punto, terna destrorsa', male === 0, male + ' errori su 400');
var C0 = K.camera({ yaw: K.BASE.yaw, pitch: K.BASE.pitch, zoom: 1, q: K.BASE.q }, 860, 540, 5), O = C0.px([0, 0, 0]), X = C0.px([3, 0, 0]), Y = C0.px([0, 3, 0]), Z = C0.px([0, 0, 3]);
t('vista di partenza: x verso chi guarda a sinistra, y a destra, z in su', X[0] < O[0] && X[1] > O[1] && Y[0] > O[0] && Math.abs(Z[0] - O[0]) < 1e-9 && Z[1] < O[1]);
t('più vicino = più grande', C0.px(C0.w)[3] > 1 && C0.px(C0.w.map(function (c) { return -c; }))[3] < 1);

/* 2. ordine: scene con pavimento, 2–4 lastre, un parallelogramma, rette */
function dentro(P, x, y) { var s = 0, k; for (k = 0; k < P.length; k++) { var A = P[k], B = P[(k + 1) % P.length], c = (B[0] - A[0]) * (y - A[1]) - (B[1] - A[1]) * (x - A[0]); if (Math.abs(c) < 1e-6) return false; if (s === 0) s = c > 0 ? 1 : -1; else if (s * c < 0) return false; } return true; }
var sbagli = 0, provati = 0, segBad = 0, segProv = 0, areaBad = 0, lungBad = 0;
for (i = 0; i < 60; i++) {
 var E = 5, orto = i % 3 === 0, CA = cam(orto, E), Og = [], n = 2 + i % 3;
 for (j = 0; j < n; j++) Og.push({ t: 'piano', n: v3(1), d: a(-1, 1), c: '#7d8cff', r: 4 });
 var u = v3(4), w = v3(4); Og.push({ t: 'poligono', v: [[0, 0, 0], u, S.som(u, w), w], c: '#ff8fa8' }); Og.push({ t: 'retta', p: v3(2), v: v3(1), c: '#4ad2ff' }); Og.push({ t: 'segmento', a: v3(4), b: v3(4), c: '#ffd24a' });
 var P = K.componi(Og, { cam: CA, E: E, C: [0, 0, 0], R: 7, pavimento: true, assi: true }), D = K.ordina(P.pol, P.seg, P.pun, CA.lato, 1e-6);
 // aree e lunghezze: i tagli non perdono e non raddoppiano niente
 P.pol.forEach(function (o) { var s = 0; D.forEach(function (e) { if (e.v && (e.src ? e.src === o.src : e.tipo === o.tipo)) s += area(e.v); }); if (Math.abs(s - area(o.v)) > 1e-6 * (1 + s)) areaBad++; });
 var l1 = 0, l2 = 0; P.seg.forEach(function (s) { l1 += dist(s.a, s.b); }); D.forEach(function (e) { if (e.a) l2 += dist(e.a, e.b); }); if (Math.abs(l1 - l2) > 1e-6 * l1) lungBad++;
 var F = []; D.forEach(function (e, k) { if (e.v) F.push({ k: k, P: e.P, px: e.v.map(CA.px) }); });
 function profondita(Pi, x, y) { var r = CA.raggio(x, y); return (Pi.d - dot(Pi.n, r.o)) / dot(Pi.n, r.d); }
 for (j = 0; j < 150; j++) {
  var x = a(60, 800), y = a(30, 510), prec = -Infinity; F.forEach(function (f) { if (!dentro(f.px, x, y)) return; var z = profondita(f.P, x, y); provati++; if (z < prec - 1e-6) sbagli++; prec = Math.max(prec, z); });
 }
 D.forEach(function (e, k) { // ogni tratto di linea contro i poligoni che coprono il suo punto di mezzo
  if (!e.a) return; var m = [0, 1, 2].map(function (h) { return (e.a[h] + e.b[h]) / 2; }), q = CA.px(m);
  F.forEach(function (f) { if (Math.abs(dot(f.P.n, m) - f.P.d) < 1e-5 || !dentro(f.px, q[0], q[1])) return; var z = profondita(f.P, q[0], q[1]); segProv++; if ((f.k < k) !== (z < q[2])) segBad++; });
 });
}
t('poligoni: chi si disegna dopo sta davanti', sbagli === 0 && provati > 5000, sbagli + ' errori su ' + provati);
t('linee: dietro ai piani che le coprono, davanti a quelli che stanno dietro', segBad === 0 && segProv > 5000, segBad + ' errori su ' + segProv);
t('i tagli conservano le aree', areaBad === 0, areaBad); t('i tagli conservano le lunghezze', lungBad === 0, lungBad);

/* 3. geometria degli oggetti */
male = 0; for (i = 0; i < 200; i++) { var nn = v3(3), d = a(-6, 6), Ce = v3(3), T = K.telaio(nn, d, Ce); if (Math.abs(dot(nn, T.c) - d) > 1e-9 || Math.abs(dot(T.h, nn)) > 1e-9 || Math.abs(dot(T.g, nn)) > 1e-9 || Math.abs(T.h[2]) > 1e-12 || T.g[2] < -1e-9 || norma(cross([Ce[0] - T.c[0], Ce[1] - T.c[1], Ce[2] - T.c[2]], nn)) > 1e-8 || Math.abs(dot(T.h, T.g)) > 1e-9) male++; }
t('lastra: centro nel punto del piano più vicino, un lato orizzontale', male === 0, male);
male = 0; for (i = 0; i < 200; i++) { var pp = v3(4), vv = v3(2), I = K.nellaSfera(pp, vv, [1, 0, -1], 7); if (!I) { if (norma(cross([pp[0] - 1, pp[1], pp[2] + 1], vv)) / norma(vv) < 7) male++; continue; } I.forEach(function (s) { if (Math.abs(dist([pp[0] + vv[0] * s, pp[1] + vv[1] * s, pp[2] + vv[2] * s], [1, 0, -1]) - 7) > 1e-8) male++; }); }
t('retta tagliata sul bordo della sfera', male === 0, male);
male = 0; for (i = 0; i < 200; i++) { var oo = v3(2), uu = v3(3), ww = v3(3), A = K.arco(oo, uu, ww, 1.3), th = Math.acos(dot(uu, ww) / norma(uu) / norma(ww)), nor = cross(uu, ww); if (Math.abs(A.th - th) > 1e-7) male++; A.punti.forEach(function (p) { var e = [p[0] - oo[0], p[1] - oo[1], p[2] - oo[2]]; if (Math.abs(norma(e) - 1.3) > 1e-9 || Math.abs(dot(e, nor)) > 1e-7) male++; }); var f = A.punti[A.punti.length - 1], g1 = [f[0] - oo[0], f[1] - oo[1], f[2] - oo[2]]; if (norma(cross(g1, ww)) > 1e-7 || dot(g1, ww) < 0) male++; }
t('arco: nel piano dei due vettori, da uno all’altro, angolo giusto', male === 0, male);
[[[1, 0, 0], [2, 0, 0], 0], [[1, 1, 0], [-2, -2, 0], Math.PI]].forEach(function (c) { var A = K.arco([0, 0, 0], c[0], c[1], 1); t('arco tra vettori proporzionali: ' + Math.round(c[2] * 180 / Math.PI) + '°', Math.abs(A.th - c[2]) < 1e-7 && A.punti.every(function (p) { return p.every(isFinite); })); });
male = 0; for (i = 0; i < 100; i++) { var o1 = v3(3), v1 = v3(4), Q = K.componi([{ t: 'vettore', a: o1, v: v1, c: '#ffd24a' }], { cam: C0, E: 5, C: [0, 0, 0], R: 7 }), co = Q.pun[0], pu = [0, 1, 2].map(function (k) { return co.b[k] + co.dir[k] * co.h; }), min = Infinity, max = 0; if (dist(pu, S.som(o1, v1)) > 1e-9) male++; Q.seg.forEach(function (s) { [s.a, s.b].forEach(function (p) { min = Math.min(min, dist(p, o1)); max = Math.max(max, dist(p, o1)); if (norma(cross([p[0] - o1[0], p[1] - o1[1], p[2] - o1[2]], v1)) > 1e-8) male++; }); }); if (min > 1e-9 || max > norma(v1)) male++; }
t('vettore: parte dall’origine giusta e la punta è esattamente in a + v', male === 0, male);
male = 0; for (i = 0; i < 60; i++) { var n1 = v3(2), d1 = a(-3, 3), Q1 = K.componi([{ t: 'piano', n: n1, d: d1, c: '#7d8cff' }], { cam: C0, E: 5, C: [0, 0, 0], R: 7 }); Q1.pol[0].v.concat(Q1.seg.map(function (s) { return s.a; }), Q1.seg.map(function (s) { return s.b; })).forEach(function (p) { if (Math.abs(dot(n1, p) - d1) > 1e-9 * 50) male++; }); }
t('lastra: vertici, bordo e quadretti stanno tutti sul piano', male === 0, male);

/* 4. trascinare: il punto va dove punta il mouse, senza cambiare altezza */
male = 0; var bassi = 0; for (i = 0; i < 400; i++) { var Cd = cam(i % 2), p0 = [Math.round(a(-4, 4)), Math.round(a(-4, 4)), Math.round(a(-4, 4))], p1 = p0.slice(), k = Math.abs(Cd.w[2]) > 0.26 ? 2 : Math.abs(Cd.w[0]) >= Math.abs(Cd.w[1]) ? 0 : 1, h; if (k !== 2) bassi++; for (h = 0; h < 3; h++) if (h !== k) p1[h] = Math.round(a(-4, 4)); var s1 = Cd.px(p1), R = K.trascinaPunto(Cd, p0, s1[0], s1[1]); if (R.fisso !== k || dist(R.p, p1) > 1e-6) male++; }
t('trascinaPunto arriva nel punto indicato', male === 0 && bassi > 20, male + ' errori, ' + bassi + ' con vista bassa');
male = 0; for (i = 0; i < 300; i++) { var Cr = cam(i % 2), p2 = v3(3), v2 = v3(2), t0 = a(-2, 2), s2 = Cr.px([p2[0] + v2[0] * t0, p2[1] + v2[1] * t0, p2[2] + v2[2] * t0]), tt = K.trascinaSuRetta(Cr, p2, v2, s2[0], s2[1]); if (tt === null || Math.abs(tt - t0) > 1e-5) male++; }
t('trascinaSuRetta trova il parametro giusto', male === 0, male);
male = 0; var viste = 0; for (i = 0; i < 400; i++) { var Cp = cam(i % 2), up = v3(3), wp = v3(3), ap = a(-2, 2), bp = a(-2, 2), sp = Cp.px([0, 1, 2].map(function (k) { return ap * up[k] + bp * wp[k]; })), ab = K.trascinaSuPiano(Cp, up, wp, sp[0], sp[1]); if (ab) { viste++; if (Math.abs(ab[0] - ap) > 1e-5 || Math.abs(ab[1] - bp) > 1e-5) male++; } }
t('trascinaSuPiano trova le coordinate del punto sul piano ⟨u, w⟩', male === 0 && viste > 300, male + ' errori su ' + viste);
male = 0; for (i = 0; i < 300; i++) { var Cf = cam(true), F1 = K.assiFrecce(Cf), z0 = Cf.px([0, 0, 0]), e1 = [0, 0, 0], e2 = [0, 0, 0]; e1[F1.destra[0]] = F1.destra[1]; e2[F1.su[0]] = F1.su[1]; if (Cf.px(e1)[0] < z0[0] || F1.destra[0] === F1.su[0]) male++; if (Cf.w[2] > 0.2 && Cf.px(e2)[1] > z0[1] + 1e-9) male++; }
t('frecce: destra va a destra, su va in su', male === 0, male);
t('arrotonda resta nella griglia e nei limiti', K.arrotonda(7.3, 1, 5) === 5 && K.arrotonda(-1.26, 0.5, 5) === -1.5 && K.arrotonda(-9, 1, 4.5) === -4);

/* 5. vera grandezza: lungo una retta la retta diventa un punto; lungo l'intersezione di due piani l'angolo sullo schermo è quello vero */
male = 0; var peg = 0; for (i = 0; i < 300; i++) {
 var na = v3(2), nb = v3(2), di = cross(na, nb), vs = K.versoDi(di, { yaw: a(-3, 3), pitch: a(-1, 1) }), Cg = K.camera({ yaw: vs.yaw, pitch: vs.pitch, zoom: 1, q: 0, c: [0, 0, 0] }, 860, 540, 5), o0 = Cg.px([0, 0, 0]), pd = Cg.px(di); if (Math.hypot(pd[0] - o0[0], pd[1] - o0[1]) > 1e-6) male++;
 var da = cross(na, di), db = cross(nb, di), qa = Cg.px(da), qb = Cg.px(db), xa = [qa[0] - o0[0], qa[1] - o0[1]], xb = [qb[0] - o0[0], qb[1] - o0[1]], cs = Math.abs(xa[0] * xb[0] + xa[1] * xb[1]) / Math.hypot(xa[0], xa[1]) / Math.hypot(xb[0], xb[1]), cv = Math.abs(dot(na, nb)) / norma(na) / norma(nb); peg = Math.max(peg, Math.abs(cs - cv));
}
t('guardare lungo una direzione: diventa un punto', male === 0, male); t('angolo tra due piani in vera grandezza', peg < 1e-9, peg.toExponential(1));

/* 6. scritte: non si coprono quando c'è posto e restano nella figura */
male = 0; for (i = 0; i < 60; i++) { var Et = [], q0; for (j = 0; j < 6; j++) { q0 = [a(150, 700), a(100, 440)]; Et.push({ id: 'e' + j, px: [q0], w: 60, h: 20, gap: 10, pri: j % 3 }); } K.disponi(Et, [], [], [0, 0, 860, 540], {}); Et.forEach(function (e, k) { if (e.r[0] < 0 || e.r[1] < 0 || e.r[0] + 60 > 860 || e.r[1] + 20 > 540) male++; Et.forEach(function (f, h) { if (h > k && e.r[0] < f.r[0] + 60 && f.r[0] < e.r[0] + 60 && e.r[1] < f.r[1] + 20 && f.r[1] < e.r[1] + 20) male++; }); }); }
t('scritte: nessuna sovrapposizione', male === 0, male);
t('quadretti e semilati comodi', S.quadretto(5) === 1 && S.quadretto(8) === 1 && S.quadretto(12) === 2 && S.quadretto(30) === 5 && S.semilato(4.2) === 5 && S.semilato(10.27) === 12);
t('involucro: solo i vertici esterni', K.involucro([[0, 0], [2, 0], [2, 2], [0, 2], [1, 1], [1, 0]]).length === 4);
console.log(ok + ' PASS, ' + ko + ' FAIL'); process.exit(ko ? 1 : 0);
