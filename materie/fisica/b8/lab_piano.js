/* Fisica · Blocco 8 · Rotolamento giù per un piano inclinato: gara tra sfera, cilindro, guscio e anello, oppure un corpo solo con le sue forze.
 * Accelerazioni, attrito e tempi da piano (atlante.js); qui posizione, giri ed energia istante per istante. Test: tests/lab_fisica_b8_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), GR = 9.81, PI = Math.PI, RAD = PI / 180;
function K8() { return (g.AtlasFisB8 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }
var ORD = ['sfera', 'cilindro', 'guscio', 'anello'], NOMI = { sfera: 'sfera piena', cilindro: 'cilindro pieno', guscio: 'guscio sferico', anello: 'anello' }, CORTI = { sfera: 'sfera', cilindro: 'cilindro', guscio: 'guscio', anello: 'anello' }, FR = { sfera: '2/5', cilindro: '1/2', guscio: '2/3', anello: '1' };
var COL = { sfera: F.C.due, cilindro: F.C.tre, guscio: F.C.uno, anello: F.C.quattro };

function con(p, k) { return { corpo: k, th: p.th, mu: p.mu, m: p.m, R: p.R, L: p.L }; }
function modello(p) { var o = {}, T = 0; ORD.forEach(function (k) { o[k] = K8().piano(con(p, k)); T = Math.max(T, o[k].tempo); }); return { o: o, R: o[p.corpo], T: T, N: p.m * GR * Math.cos(p.th * RAD), E: p.m * GR * p.L * Math.sin(p.th * RAD) }; }
/* corpo k all'istante t; arrivato in fondo resta sul traguardo con i valori dell'arrivo */
function stato(p, M, k, t) {
 var Q = M.o[k], c = K8().CORPI[k].k, u = Math.min(t, Q.tempo), v = Q.a * u, w = Q.alfa * u, s = 0.5 * Q.a * u * u, fi = 0.5 * Q.alfa * u * u;
 return { s: s, fi: fi, v: v, w: w, Kt: 0.5 * p.m * v * v, Kr: 0.5 * c * p.m * p.R * p.R * w * w, Q: Q.rotola ? 0 : Q.attrito * (s - fi * p.R), U: M.E - p.m * GR * s * Math.sin(p.th * RAD), fine: t >= Q.tempo - 1e-9, striscia: v - w * p.R };
}
/* ordine d'arrivo: 1, 2, 3...; chi arriva insieme ha lo stesso posto */
function posto(M, k) { var n = 1; ORD.forEach(function (j) { if (M.o[j].tempo < M.o[k].tempo - 1e-9) n++; }); return n; }

function disegna(S, st) {
 var p = st.p, M = st.M, s2 = S.stretta, x = S.x, cop = st.cop, gara = st.vedi.gara && !st.ex, n = gara ? 4 : 1, t = p.th * RAD, c = Math.cos(t), s = Math.sin(t), i;
 // corsie disegnate in prospettiva: verso l'alto se il piano è poco inclinato, verso destra se è ripido, così la discesa resta lunga
 var rx = gara ? (s2 ? 12.5 : 22) : (s2 ? 26 : 42), sep = gara ? (s2 ? 27 : 46) : (s2 ? 30 : 46), W = n * sep, fr = st.tieni || {}, u = F.lim((p.th - 30) / 30, 0, 1), ex = fr.ex || 0.2 + 0.58 * u, ey = fr.ey || -0.8 + 0.25 * u, xb = fr.xb || (s2 ? 390 - 10 : 490 - 10) - ex * W - (gara ? (s2 ? 52 : 58) : 6), yb = s2 ? 246 : 424, len = Math.min((xb - (s2 ? 12 : 22)) / c, (yb - (s2 ? 26 : 30) + ey * W - 2 * rx * c) / s);
 var A = [xb - len * c, yb - len * s], B = [xb, yb], k = fr.k || Math.min((len - rx * 2 - (s2 ? 14 : 24)) / p.L, rx / p.R), r = Math.max(p.R * k, s2 ? 6 : 8), s0 = Math.min(rx, len * 0.2) + 4, ord = [p.corpo].concat(ORD.filter(function (q) { return q !== p.corpo; }));
 function P(q, l) { return [A[0] + q * c + l * sep * ex, A[1] + q * s + l * sep * ey]; } // q lungo la discesa, l = corsia (0 = bordo davanti)
 F.suolo(S, yb, s2 ? { h: 14 } : { h: 40, x1: S.x1 });
 // piano: faccia davanti e superficie con le corsie
 F.solido(S, [A, B, [A[0], yb]], { col: '#3d4c8c' }); var a1 = P(0, n), b1 = P(len, n); F.solido(S, [A, B, b1, a1], { col: '#5a6cb4', bordo: 'rgba(200,214,255,.8)' });
 for (i = 1; i < n; i++) S.riga(P(0, i)[0], P(0, i)[1], P(len, i)[0], P(len, i)[1], 'rgba(200,214,255,.28)', 1.2, [5, 6]);
 var q0 = P(s0, 0), q1 = P(s0, n), f0 = P(s0 + p.L * k, 0), f1 = P(s0 + p.L * k, n); S.riga(q0[0], q0[1], q1[0], q1[1], 'rgba(255,255,255,.75)', 2); S.riga(f0[0], f0[1], f1[0], f1[1], '#3ccf8e', s2 ? 3 : 4);
 F.angolo(S, B[0], B[1], s2 ? 34 : 54, PI - t, PI, ''); S.scrivi('θ = ' + g.Lab.dec(p.th, 0) + '°', B[0] - (s2 ? 42 : 64), yb - (s2 ? 6 : 9), { a: 'right', d: s2 ? 13 : 14.5, p: 700, c: '#dfe7ff', f: 'rgba(9,13,30,.55)' });
 // corpi, dal più lontano
 var davanti = null; for (i = n - 1; i >= 0; i--) {
  var K = ord[i], z = stato(p, M, K, st.t), Z = P(s0 + z.s * k, i + 0.5), C = [Z[0] + r * s, Z[1] - r * c]; if (gara) { var e = P(len, i + 0.5); S.scrivi(CORTI[K], e[0] + (s2 ? 7 : 10), e[1] + 4, { d: 12.5, p: i ? 600 : 800, c: COL[K], f: 'rgba(9,13,30,.55)' }); }
  x.save(); x.fillStyle = 'rgba(4,8,20,.35)'; x.beginPath(); x.ellipse(Z[0], Z[1], r * 0.8, r * 0.26, t, 0, 7); x.fill(); x.restore(); F.ruota(S, C[0], C[1], r, -z.fi, K, COL[K], {}); if (!i) davanti = { Z: Z, C: C, z: z };
  if (!cop && gara && z.fine && st.t > 0) F.bollo(S, C[0], C[1], posto(M, K) + '°', s2 ? 12 : 14);
 }
 S.car0 = { A: A, B: B, k: k, ex: ex, ey: ey, xb: xb, gara: gara, r: r, s0: s0, c: c, s: s, Z: davanti.Z, C: davanti.C, f0: f0 };
 var Z0 = davanti.Z, C0 = davanti.C, z0 = davanti.z, R = M.R, arrivo = gara && z0.fine && st.t > 0;
 if (st.vedi.forze && !arrivo) { var kf = (s2 ? 40 : 78) / (p.m * GR); F.vettore(S, C0[0], C0[1], 0, -p.m * GR * kf, 'mg', F.C.peso, { d: 13 }); F.vettore(S, Z0[0], Z0[1], M.N * kf * s, M.N * kf * c, 'N', F.C.normale, { d: 13 }); if (!cop) F.vettore(S, Z0[0], Z0[1], -R.attrito * kf * c, R.attrito * kf * s, 'f', F.C.attrito, { d: 13, lato: -0.7 }); }
 if (!cop && st.vedi.v && z0.v > 1e-6 && !arrivo) { var kv = (s2 ? 30 : 52) / Math.max(R.v, 1e-9), su = z0.v + z0.w * p.R, giu = z0.striscia; F.vettore(S, C0[0], C0[1], z0.v * kv * c, -z0.v * kv * s, 'v', F.C.v, { d: 13 }); F.vettore(S, C0[0] + r * s, C0[1] - r * c, su * kv * c, -su * kv * s, R.rotola ? '2v' : 'v + ωR', '#ffe9a6', { d: 13, sp: 2.6 }); if (!R.rotola) F.vettore(S, Z0[0], Z0[1], giu * kv * c, -giu * kv * s, 'striscia', '#ff9a9a', { d: 13, sp: 2.6, lato: 0.6 }); }
 // riquadro
 var a = s2 ? 12 : 510, w = s2 ? 366 : 336, y = s2 ? 268 : 18, d = S.dim(13);
 if (gara) {
  S.scrivi(cop ? 'energia' : 'dove va l’energia del peso, mgh = ' + n3(M.E) + ' J', a, y + 12, { d: 13, c: '#b8c1e3' }); y += s2 ? 20 : 24; var c1 = s2 ? 66 : 74, c3 = s2 ? 78 : 88, wn = w - c1 - c3, hh = s2 ? 13 : 17;
  ORD.forEach(function (K) {
   var z = stato(p, M, K, st.t), X = a + c1; S.scrivi(CORTI[K], a, y + hh / 2, { b: 'middle', d: 13, p: K === p.corpo ? 800 : 600, c: COL[K] }); x.save(); x.fillStyle = 'rgba(159,180,255,.13)'; S.tondo(X, y, wn, hh, 4); x.fill(); x.clip();
   if (!cop) [[z.Kt, F.E.K], [z.Kr, F.E.Kr], [z.Q, F.E.Q]].forEach(function (q, j) { var l = q[0] / M.E * wn; x.fillStyle = q[1]; x.fillRect(X, y, l, hh); if (j === 1 && l > 3) { x.save(); x.beginPath(); x.rect(X, y, l, hh); x.clip(); x.strokeStyle = 'rgba(8,12,28,.5)'; x.lineWidth = 2; x.beginPath(); for (var u = X - hh; u < X + l; u += 7) { x.moveTo(u, y + hh); x.lineTo(u + hh, y); } x.stroke(); x.restore(); } X += l; });
   x.restore(); x.save(); S.tondo(a + c1, y, wn, hh, 4); x.strokeStyle = K === p.corpo ? 'rgba(255,255,255,.95)' : 'rgba(220,230,255,.45)'; x.lineWidth = K === p.corpo ? 1.8 : 1; x.stroke(); x.restore();
   S.scrivi(cop ? '?' : z.fine ? posto(M, K) + '° · ' + n3(M.o[K].tempo) + ' s' : n3(z.v) + ' m/s', a + w, y + hh / 2, { a: 'right', b: 'middle', d: 13, p: 700, c: z.fine ? '#8df0c0' : '#dfe7ff' }); y += hh + (s2 ? 7 : 10);
  });
  var X = a; [['va avanti', F.E.K], ['gira', F.E.Kr], ['calore', F.E.Q]].forEach(function (q, j) { if (j === 2 && ORD.every(function (K) { return M.o[K].rotola; })) return; x.fillStyle = q[1]; x.fillRect(X, y + 3, 11, 11); if (j === 1) { x.save(); x.beginPath(); x.rect(X, y + 3, 11, 11); x.clip(); x.strokeStyle = 'rgba(8,12,28,.6)'; x.lineWidth = 2; x.beginPath(); x.moveTo(X, y + 14); x.lineTo(X + 11, y + 3); x.stroke(); x.restore(); } S.scrivi(q[0], X + 16, y + 13, { d: 13, p: 600 }); X += S.largo(q[0], { d: 13, p: 600 }) + 32; }); y += s2 ? 26 : 36;
 } else y += F.nastro(S, a, y, w, [{ nome: 'va avanti', v: z0.Kt, col: F.E.K }, { nome: 'gira', v: z0.Kr, col: F.E.Kr, righe: true }].concat(R.rotola || cop ? [] : [{ nome: 'calore', v: z0.Q, col: F.E.Q }], [{ nome: 'U', v: z0.U, col: F.E.U }]), { titolo: cop ? 'energia del ' + CORTI[p.corpo] : 'energia: mgh = ' + n3(M.E) + ' J', coperto: cop, tot: M.E, h: s2 ? 16 : 26 }) + (s2 ? 10 : 22);
 y += F.barre(S, a, y, w, [{ nome: s2 ? 'attrito che serve per rotolare' : 'attrito che serve per rotolare (' + CORTI[p.corpo] + ')', v: R.muMin * M.N, col: F.C.attrito, testo: n3(R.muMin * M.N) + ' N' }, { nome: 'il piano può darne al massimo μN', v: p.mu * M.N, col: '#8fa9ff', testo: n3(p.mu * M.N) + ' N' }], { max: Math.max(R.muMin, p.mu, 1e-6) * M.N * 1.05, h: s2 ? 9 : 13, coperto: cop }) + (s2 ? 0 : 6);
 if (!cop && !s2) { S.scrivi(R.rotola ? 'basta: rotola senza strisciare' : 'non basta: striscia mentre gira', a, y + 14, { d: 15.5, p: 700, c: R.rotola ? '#8df0c0' : '#ffb56b' }); S.scrivi(R.rotola ? 'Il punto che tocca è fermo: l’attrito non fa calore.' : 'Chi striscia scende con la stessa a: la forma non conta.', a, y + 36, { d: 13, c: '#dfe7ff' }); }
 if (!cop && s2) F.stato(S, R.rotola ? 'rotola' : 'striscia', R.rotola ? '#8df0c0' : '#ffb56b', { x: S.x0 + 10, y: 24 });
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(8, 'piano', [
 { id: 'b8-Q1', nome: 'sfera su un piano di 30°', par: { corpo: 'sfera', th: 30, mu: 0.5, m: 2, R: 0.15, L: 2 }, nota: 'a = g sin θ/(1 + k) con k = 2/5: (5/7)·9,81·0,5 = 3,50 m/s².' },
 { id: 'b8-Q2', nome: 'quanta energia va nella rotazione', par: { corpo: 'cilindro', th: 30, mu: 0.5, m: 2, R: 0.15, L: 2 }, nota: 'Con I = ½mR² la parte che gira è un terzo del totale, in ogni istante e su ogni piano: leggi «energia che gira».' },
 { id: 'b8-Q4', nome: 'sfera su 30°: attrito minimo', par: { corpo: 'sfera', th: 30, mu: 0.17, m: 2, R: 0.15, L: 2 }, nota: 'μ minimo = (2/7) tan 30° = 0,165: abbassa μ e guarda quando la prima barra supera la seconda.' },
 { id: 'b8-Q5', nome: 'chi arriva prima', par: { corpo: 'anello', th: 30, mu: 0.5, m: 2, R: 0.15, L: 2 }, nota: 'Sfera in 1,07 s, cilindro in 1,11, anello in 1,28: arriva prima chi mette meno energia nella rotazione. Massa e raggio non contano.' },
 { id: 'b8-Q11', nome: 'cilindro che scende di 1 m', par: { corpo: 'cilindro', th: 30, mu: 0.5, m: 2, R: 0.15, L: 2 }, nota: 'Due metri su un piano di 30° sono 1 m di discesa: v = √(4gh/3) = 3,62 m/s. Cambia θ e L tenendo L·sin θ = 1 m: v non cambia.' },
 { id: 'b8-S9.26a', nome: 'il cilindro non slitta', par: { corpo: 'cilindro', th: 45, mu: 0.34, m: 2, R: 0.15, L: 2 }, nota: 'μ minimo = tan α/3: a 45° fa 0,333.' },
 { id: 'b8-S9.26b', nome: 'energia dopo un tempo t', par: { corpo: 'cilindro', th: 30, mu: 0.5, m: 2, R: 0.15, L: 2 }, nota: 'Con m = 2 kg e α = 30° K = mg² sin²α·t²/3 = 16,0·t²: in fondo, dopo 1,11 s, sono 19,6 J, cioè mgh.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'piano', nome: 'Corpi che rotolano giù per un piano inclinato', file: 'rotolamento-sul-piano',
  intro: 'Alza il piano prendendolo dalla cima, sposta il traguardo verde e fai partire la gara. Arriva prima chi spende meno energia per girare.',
  par: { corpo: 'cilindro', th: 30, mu: 0.5, m: 2, R: 0.15, L: 2 }, larga: [860, 464], stretta: [390, 464], quota: 0.58,
  modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna,
  compiti: COMPITI,
  vedi: [['gara', 'Gara a quattro'], ['forze', 'Forze'], ['v', 'Velocità dei punti']],
  comandi: function (C) { return [C.gruppo('Piano e corpo', [C.menu('corpo', { nome: 'corpo davanti', opzioni: ORD.map(function (k) { return [k, NOMI[k] + ' · I = ' + (k === 'anello' ? '' : FR[k] + '·') + 'mR²']; }) }), C.cur('th', { nome: 'inclinazione θ', min: 5, max: 75, passo: 1, unita: '°', dec: 0 }), C.cur('mu', { nome: 'attrito μ', min: 0, max: 1, passo: 0.01, dec: 2 }), C.cur('L', { nome: 'discesa L', min: 0.5, max: 4, passo: 0.1, unita: 'm', dec: 1 }), C.cur('R', { nome: 'raggio R', min: 0.05, max: 0.4, passo: 0.01, unita: 'm', dec: 2 }), C.cur('m', { nome: 'massa m', min: 0.5, max: 10, passo: 0.5, unita: 'kg', dec: 1 }), C.nota('Attrito statico e dinamico uguali. Massa e raggio sono gli stessi per tutti e quattro: cambiali e guarda i tempi.')])]; },
  maniglie: function (S, st, A) {
   var z = S.car0, s2 = S.stretta; if (!z || st.t > 0) return []; function tieni() { st.tieni = { k: z.k }; } function tutto() { st.tieni = { ex: z.ex, ey: z.ey, xb: z.xb }; } function molla() { st.tieni = null; }
   return [A.man({ id: 'th', par: 'th', nome: 'cima del piano: inclinazione', x: z.A[0], y: z.A[1], verso: 'gira', r: s2 ? 11 : 13, inizio: tutto, fine: molla, val: function (x, y) { return Math.atan2(z.B[1] - y, Math.max(z.B[0] - x, 1)) / RAD; }, passo: 1, min: 5, max: 75, unita: '°', dec: 0 }),
    A.man({ id: 'L', par: 'L', nome: 'traguardo: lunghezza della discesa', x: z.f0[0], y: z.f0[1], verso: 'x', r: s2 ? 11 : 13, inizio: tieni, fine: molla, val: function (x, y) { return ((x - z.A[0]) * z.c + (y - z.A[1]) * z.s - z.s0) / z.k; }, passo: 0.1, min: 0.5, max: 4, unita: 'm', dec: 1 }),
    z.gara ? null : A.man({ id: 'R', par: 'R', nome: 'bordo del corpo: raggio', x: z.C[0] + z.r * z.s, y: z.C[1] - z.r * z.c, verso: 'y', r: s2 ? 9 : 10, inizio: tieni, fine: molla, val: function (x, y) { return Math.max((x - z.Z[0]) * z.s - (y - z.Z[1]) * z.c, 0) / 2 / z.k; }, passo: 0.01, min: 0.05, max: 0.4, unita: 'm', dec: 2 })];
  },
  letture: [{ id: 'a', nome: 'accelerazione', unita: 'm/s²' }, { id: 't', nome: 'tempo di discesa', unita: 's' }, { id: 'v', nome: 'velocità in fondo', unita: 'm/s' }, { id: 'mu', nome: 'μ minimo', unita: '' }, { id: 'q', nome: 'energia che gira', unita: '%' }],
  valori: function (st) { var R = st.M.R; return { a: n3(R.a), t: n3(R.tempo), v: n3(R.v), mu: n3(R.muMin), q: n3(100 * R.Kr / (R.Kt + R.Kr)) }; },
  dipende: [['m', 'a']],
  leggi: function (p, M) {
   var k = '; con $k = ' + FR[p.corpo] + '$, cioè $I = ' + (p.corpo === 'anello' ? '' : 'k ') + 'm R²$', r = k + '; rotola: $μ ≥ k tan θ/(1 + k)$', s = k + '; striscia: $μ < k tan θ/(1 + k)$', u = 'μ_{min} = k tan θ/(1 + k)' + k; if (M.R.rotola) return { a: 'a = g sin θ/(1 + k)' + r, t: 't = √(2 L (1 + k)/(g sin θ))' + r, v: 'v = √(2 g L sin θ/(1 + k))' + r, mu: u, q: 'K_{r}/K = k/(1 + k)' + r };
   return { a: 'a = g (sin θ − μ cos θ)' + s, t: 't = √(2 L/(g (sin θ − μ cos θ)))' + s, v: 'v = √(2 g L (sin θ − μ cos θ))' + s, mu: u, q: 'K_{r}/K = 1/(1 + k (tan θ/μ − 1)²)' + s };
  },
  conti: function (st) {
   var p = st.p, M = st.M, R = M.R, k = K8().CORPI[p.corpo].k; return [['inerzia', 'I = k·mR² con k = ' + FR[p.corpo] + ' (' + NOMI[p.corpo] + ')'], ['se rotola', 'mg sin θ − f = ma e fR = Iα con α = a/R ⇒ f = k·ma, a = g sin θ/(1 + k) = <b>' + n3(R.aPuro) + ' m/s²</b>'], ['può rotolare?', 'serve f = ' + n3(R.muMin * M.N) + ' N, c’è al massimo μN = ' + n3(p.mu * M.N) + ' N: ' + (R.rotola ? 'sì' : 'no') + '. Limite μ = k·tan θ/(1 + k) = <b>' + n3(R.muMin) + '</b>'],
    R.rotola ? ['energia', 'mgh = ½(1 + k)mv² ⇒ v = √(2gh/(1 + k)) = <b>' + n3(R.v) + ' m/s</b>; a girare va k/(1 + k) = ' + n3(100 * k / (1 + k)) + '%'] : ['striscia', 'a = g(sin θ − μ cos θ) = <b>' + n3(R.a) + ' m/s²</b>; calore ' + n3(R.persa) + ' J sui ' + n3(M.E) + ' J del peso']];
  },
  grafici: [{ titolo: 'Velocità dei quattro corpi', nome: 'velocità del centro nel tempo per sfera, cilindro, guscio e anello', alto: 170,
   dati: function (st) { var M = st.M, th = st.p.th * RAD; return { x: { nome: 't', unita: 's', min: 0, max: M.T }, y: { nome: 'v', unita: 'm/s', min: 0 }, serie: ORD.map(function (k, i) { return { id: k, nome: CORTI[k], colore: COL[k], tratto: [null, [9, 4], [5, 4], [2, 4]][i] || undefined, f: function (t) { return t <= M.o[k].tempo + 1e-9 ? M.o[k].a * t : NaN; } }; }).concat([{ id: 'b', nome: 'blocco senza attrito', colore: '#c3ccec', tratto: [1, 5], f: function (t) { return t <= Math.sqrt(2 * st.p.L / GR / Math.sin(th)) ? GR * Math.sin(th) * t : NaN; } }]) }; },
   istante: function (st) { return { punti: ORD.map(function (k) { return { x: Math.min(st.t, st.M.o[k].tempo), y: stato(st.p, st.M, k, st.t).v, colore: COL[k] }; }) }; }, onx: function (t, st, A) { A.tempo(t); } },
   { titolo: 'Attrito che serve per rotolare', nome: 'coefficiente di attrito minimo in funzione dell’inclinazione', alto: 150,
    dati: function (st) { return { x: { nome: 'θ', unita: '°', min: 5, max: 75 }, y: { nome: 'μ', unita: '', min: 0, max: 1.2 }, serie: ORD.map(function (k, i) { var c = K8().CORPI[k].k; return { id: k, nome: CORTI[k], colore: COL[k], tratto: [null, [9, 4], [5, 4], [2, 4]][i] || undefined, f: function (a) { var m = c * Math.tan(a * RAD) / (1 + c); return m > 1.2 ? NaN : m; } }; }), segni: [{ y: st.p.mu, nome: 'μ', colore: '#8fa9ff' }] }; },
    istante: function (st) { return { punti: [{ x: st.p.th, y: Math.min(st.M.R.muMin, 1.2), colore: COL[st.p.corpo] }] }; }, onx: function (a, st, A) { A.imposta('th', F.lim(Math.round(a), 5, 75)); } }],
  descrivi: function (st) {
   var p = st.p, M = st.M, R = M.R, z = stato(p, M, p.corpo, st.t); return 'Piano inclinato di ' + n3(p.th) + ' gradi con attrito ' + n3(p.mu) + ', discesa di ' + n3(p.L) + ' m. Davanti: ' + NOMI[p.corpo] + ' di raggio ' + n3(p.R) + ' m, ' + (R.rotola ? 'rotola senza strisciare' : 'striscia mentre gira') + ', accelerazione ' + n3(R.a) + ' m/s². Ha fatto ' + n3(z.s) + ' m e va a ' + n3(z.v) + ' m/s.' + (st.vedi.gara && !st.ex ? ' Tempi di arrivo: ' + ORD.map(function (k) { return CORTI[k] + ' ' + n3(M.o[k].tempo) + ' s'; }).join(', ') + '.' : '');
  },
  domande: [['pacc', 'accelerazione'], ['pmu', 'attrito minimo'], ['pvel', 'velocità in fondo']], genera: function (t) { return K8().genPiano(t); },
  momento: function (e, st) { return st.M.R.tempo; },
  sfide: function (A, st) {
   return [
    { nome: 'Sul filo', testo: 'Anello su un piano di 40°: trova il più piccolo attrito con cui rotola ancora senza strisciare (entro 0,01).', prepara: A.sfida({ corpo: 'anello', th: 40, mu: 0.8, m: 2, R: 0.15, L: 2 }, { fissi: ['corpo', 'th', 'L'] }),
     verifica: function () { var R = st.M.R; return { ok: R.rotola && st.p.mu - R.muMin <= 0.01, testo: R.rotola ? 'Rotola, ma basterebbe meno attrito: ne avanzano ' + n3((st.p.mu - R.muMin) * st.M.N) + ' N.' : 'Così striscia.' }; },
     aiuto: 'Guarda le due barre dell’attrito: devono essere quasi uguali.', mostra: function () { A.metti({ mu: 0.42 }, { via: true }); }, spiega: 'μ minimo = k·tan θ/(1 + k) = tan 40°/2 = 0,4195. L’anello è quello che ne vuole di più.' },
    { nome: 'Gara pari', testo: 'Piano di 30°: trova un attrito di almeno 0,10 con cui i quattro corpi arrivano tutti insieme.', prepara: A.sfida({ corpo: 'sfera', th: 30, mu: 0.4, m: 2, R: 0.15, L: 2 }, { fissi: ['th'], vedi: { gara: true } }),
     verifica: function () { var o = st.M.o, d = Math.abs(st.M.T - Math.min.apply(null, ORD.map(function (k) { return o[k].tempo; }))); return { ok: d < 1e-9 && st.p.mu >= 0.1 - 1e-9, testo: d < 1e-9 ? 'Arrivano insieme, ma l’attrito è sotto 0,10.' : 'Tra il primo e l’ultimo passano ' + n3(d) + ' s.' }; },
     aiuto: 'Che cosa succede se nessuno riesce a rotolare?', mostra: function () { A.metti({ mu: 0.15 }, { via: true }); }, spiega: 'Se strisciano tutti, a = g(sin θ − μ cos θ) è uguale per tutti. Il primo a riuscire a rotolare è la sfera, da μ = (2/7) tan 30° = 0,165.' },
    { nome: 'Anello a 3 m/s', testo: 'L’anello scende su un piano di 20°: quanto deve essere lunga la discesa per arrivare in fondo a 3 m/s (errore 2%)?', prepara: A.sfida({ corpo: 'anello', th: 20, mu: 0.5, m: 2, R: 0.15, L: 1 }, { fissi: ['corpo', 'th', 'mu'] }),
     verifica: function () { var v = st.M.R.v; return { ok: Math.abs(v - 3) <= 0.06, testo: 'Arriva a ' + n3(v) + ' m/s.' }; },
     aiuto: 'Per l’anello v² = gh, con h = L sin θ.', mostra: function () { A.metti({ L: 2.7 }, { via: true }); }, spiega: 'h = 9/9,81 = 0,917 m ⇒ L = 0,917/sin 20° = 2,68 m. Un blocco senza attrito ne farebbe solo metà.' },
    { nome: 'Cinque metri al secondo quadrato', testo: 'Fai rotolare la sfera piena, senza strisciare, con accelerazione 5 m/s² (errore 1%).', prepara: A.sfida({ corpo: 'sfera', th: 20, mu: 0.2, m: 2, R: 0.15, L: 2 }, { fissi: ['corpo'] }),
     verifica: function () { var R = st.M.R; return { ok: R.rotola && Math.abs(R.a - 5) <= 0.05, testo: (R.rotola ? 'Rotola con ' : 'Striscia con ') + n3(R.a) + ' m/s².' }; },
     aiuto: 'a = (5/7)g sin θ. Poi controlla che l’attrito basti.', mostra: function () { A.metti({ th: 45, mu: 0.4 }, { via: true }); }, spiega: 'sin θ = 7·5/(5·9,81) = 0,714 ⇒ θ ≈ 45,5°, e serve μ ≥ (2/7) tan θ ≈ 0,29.' }];
  }
 });
}
g.FisLab8 = g.FisLab8 || {}; g.FisLab8.piano = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, posto: posto, ORD: ORD } };
if (typeof module !== 'undefined') module.exports = g.FisLab8.piano;
})(typeof window !== 'undefined' ? window : globalThis);
