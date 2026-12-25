/* Fisica · Blocco 6 · Urto elastico tra due dischi su un tavolo ad aria, bersaglio fermo. Velocità finali e moto da urto2 e posUrto2 (atlante.js):
 * qui si decide di quanto è decentrato l'urto trascinando il disco o il punto sul cerchio delle velocità. Il parametro d'urto è
 * b = (r₁ + r₂)·cos(χ/2), con χ la deviazione vista dal centro di massa. Test: tests/lab_fisica_b6_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), PI = Math.PI, RAD = PI / 180;
function K6() { return (g.AtlasFisB6 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }
function gr(x) { return g.Lab.dec(x, 1) + '°'; }
var AX = -2, BX = 2.5, HY = 1.45, STRADA = 1.45; // tavolo (m) e strada del disco 1 prima dell'urto

function raggio(m) { return 0.15 * Math.cbrt(m); }
function modello(p) {
 var R = K6().urto2(p), r1 = raggio(p.m1), r2 = raggio(p.m2), tc = STRADA / p.v, c = K6().posUrto2(p, r1, r2, 1);
 function esce(q, v) { return Math.min(v[0] > 1e-9 ? (BX - q[0]) / v[0] : v[0] < -1e-9 ? (AX - q[0]) / v[0] : Infinity, v[1] > 1e-9 ? (HY - q[1]) / v[1] : v[1] < -1e-9 ? (-HY - q[1]) / v[1] : Infinity); }
 return { R: R, r1: r1, r2: r2, tc: tc, b: (r1 + r2) * Math.cos(p.chi * RAD / 2), T: tc + Math.min(esce(c[0], R.v1), esce(c[1], R.v2), 2.2 * tc), K0: 0.5 * p.m1 * p.v * p.v };
}
function stato(p, M, t) {
 var P = K6().posUrto2(p, M.r1, M.r2, 1 + t - M.tc), dopo = t >= M.tc - 1e-12, R = M.R, v1 = dopo ? R.v1 : [p.v, 0], v2 = dopo ? R.v2 : [0, 0];
 return { dopo: dopo, a: P[0], b: P[1], v1: v1, v2: v2, K1: 0.5 * p.m1 * (v1[0] * v1[0] + v1[1] * v1[1]), K2: 0.5 * p.m2 * (v2[0] * v2[0] + v2[1] * v2[1]), cm: [(p.m1 * P[0][0] + p.m2 * P[1][0]) / (p.m1 + p.m2), (p.m1 * P[0][1] + p.m2 * P[1][1]) / (p.m1 + p.m2)] };
}

function disegna(S, st) {
 var p = st.p, M = st.M, R = M.R, q = stato(p, M, st.t), s2 = S.stretta, x = S.x, cop = st.cop, k = s2 ? 84 : 112, A0 = s2 ? 6 : 14, B0 = s2 ? 6 : 14, W = (BX - AX) * k, H = 2 * HY * k, cm = p.vista === 'cm', cam = cm ? q.cm : [0, 0], ox = cm ? A0 + W / 2 : A0 - AX * k, oy = B0 + H / 2, i;
 function X(v, c) { return ox + (v[0] - (c || cam)[0]) * k; } function Y(v, c) { return oy - (v[1] - (c || cam)[1]) * k; }
 // tavolo ad aria
 x.save(); S.tondo(A0, B0, W, H, 10); x.fillStyle = '#16244d'; x.fill(); x.clip(); x.fillStyle = 'rgba(170,195,255,.13)'; var ps = 0.25; for (i = Math.floor((AX - 1) / ps); i < 24; i++) for (var j = -9; j <= 9; j++) { var hx = X([i * ps, 0]), hy = Y([0, j * ps]); if (cm) hx = X([i * ps + Math.floor(cam[0] / ps) * ps, 0]); if (hx < A0 - 4 || hx > A0 + W + 4) continue; x.beginPath(); x.arc(hx, hy, 1.5, 0, 7); x.fill(); }
 var P1 = [X(q.a), Y(q.a)], P2 = [X(q.b), Y(q.b)], r1 = M.r1 * k, r2 = M.r2 * k, c1 = K6().posUrto2(p, M.r1, M.r2, 1)[0];
 // linea di mira e distanza tra la mira e il centro del bersaglio
 if (!cm && st.t < M.tc + 1e-9) { S.riga(X([AX, c1[1]]), Y(c1), X([0.3, c1[1]]), Y(c1), 'rgba(77,212,255,.55)', 1.4, [6, 5]); S.riga(X([AX, 0]), Y([0, 0]), X([0.3, 0]), Y([0, 0]), 'rgba(255,143,168,.45)', 1.4, [6, 5]); if (M.b * k > 9) F.quota(S, X([-0.72, 0]), Y([0, 0]), X([-0.72, 0]), Y(c1), 'b', 0, '#ffd24a'); }
 if (!cop && st.vedi.traccia && st.t > 0) [['a', F.C.uno], ['b', F.C.due]].forEach(function (z) { F.traccia(S, function (t) { var w = stato(p, M, t), v = w[z[0]]; return [X(v, cm ? w.cm : null), Y(v, cm ? w.cm : null)]; }, st.t, F.passoTraccia(M.T), { col: z[1], r: s2 ? 2 : 2.6 }); });
 if (!cop && q.dopo) { // congiungente dei centri al momento dell'urto
  var zc = stato(p, M, M.tc), u = [zc.b[0] - zc.a[0], zc.b[1] - zc.a[1]], l = Math.hypot(u[0], u[1]), cc = cm ? zc.cm : null; x.setLineDash([5, 5]); x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 1.3; x.beginPath(); x.arc(X(zc.a, cc), Y(zc.a, cc), r1, 0, 7); x.stroke(); if (!cm) { x.beginPath(); x.arc(X(zc.b), Y(zc.b), r2, 0, 7); x.stroke(); } x.setLineDash([]);
  S.riga(X(zc.a, cc), Y(zc.a, cc), X([zc.b[0] + u[0] / l * 0.5, zc.b[1] + u[1] / l * 0.5], cc), Y([zc.b[0] + u[0] / l * 0.5, zc.b[1] + u[1] / l * 0.5], cc), 'rgba(255,255,255,.55)', 1.3, [3, 4]);
 }
 F.ruota(S, P2[0], P2[1], r2, 0, 'disco', F.C.due); F.ruota(S, P1[0], P1[1], r1, 0, 'disco', F.C.uno); F.bollo(S, P2[0], P2[1], '2'); F.bollo(S, P1[0], P1[1], '1');
 if (!cop && st.vedi.cm) { var xm = X(q.cm), ym = Y(q.cm); x.fillStyle = '#fff'; x.strokeStyle = '#08122b'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(xm, ym - 6); x.lineTo(xm + 6, ym); x.lineTo(xm, ym + 6); x.lineTo(xm - 6, ym); x.closePath(); x.fill(); x.stroke(); S.scrivi('CM', xm, ym + (s2 ? 18 : 21), { a: 'center', d: 12, p: 700 }); }
 var kv = (s2 ? 58 : 84) / p.v, V = cm ? R.vcm : 0; if (st.vedi.vel) { F.vettore(S, P1[0], P1[1], (q.v1[0] - V) * kv, q.v1[1] * kv, 'v₁' + (q.dopo ? '′' : ''), F.C.uno); if (q.dopo || cm) F.vettore(S, P2[0], P2[1], (q.v2[0] - V) * kv, q.v2[1] * kv, 'v₂' + (q.dopo ? '′' : ''), F.C.due); }
 x.restore();
 x.save(); S.tondo(A0, B0, W, H, 10); x.strokeStyle = 'rgba(160,180,240,.5)'; x.lineWidth = 2; x.stroke(); x.restore();
 S.scrivi(cm ? 'visto dal centro di massa' : 'tavolo ad aria, dall’alto', A0 + 10, B0 + H - 9, { d: 12.5, c: '#c3ccec' });
 if (!cop && q.dopo && !cm) S.scrivi('θ₁ = ' + gr(Math.abs(R.th1) / RAD) + (s2 ? '  ' : '     ') + 'θ₂ = ' + gr(Math.abs(R.th2) / RAD), A0 + 10, B0 + (s2 ? 18 : 24), { d: 13.5, p: 700 });
 S.car0 = { P1: [X([c1[0] - STRADA, c1[1]]), Y(c1)], r1: r1, oy: oy, k: k, cm: cm };
 // energia
 F.nastro(S, s2 ? 12 : 20, s2 ? 256 : 356, s2 ? 366 : 490, [{ nome: 'K₁', v: q.K1, col: F.C.uno }, { nome: 'K₂', v: q.K2, col: F.C.due, righe: true }], { titolo: cop ? 'energia cinetica' : 'energia cinetica ' + n3(M.K0) + ' J: l’urto la divide, non la consuma', coperto: cop, tot: M.K0, h: s2 ? 14 : 20 });
 // cerchio delle velocità finali
 var ra = s2 ? { a: 10, b: 336, w: 370, h: 200 } : { a: 536, b: 34, w: 308, h: 392 }, gu = Math.max(R.u1, R.vcm), m = F.mappa({ a: ra.a, b: ra.b, w: ra.w, h: ra.h, x0: Math.min(0, R.vcm - R.u1) - 0.06 * p.v, x1: Math.max(p.v, 2 * R.vcm) + 0.12 * p.v, y0: -R.vcm * 1.04 - 0.04 * p.v, y1: R.u1 * 1.04 + 0.1 * p.v, uguale: true }), O = [m.X(0), m.Y(0)];
 S.scrivi('velocità possibili dopo l’urto', s2 ? 12 : 536, s2 ? 330 : 24, { d: 13.5, p: 600, c: '#dfe7ff' }); if (cop) { S.scrivi('?', ra.a + ra.w / 2, ra.b + ra.h / 2, { a: 'center', b: 'middle', d: 26, p: 700, c: '#b8c1e3' }); S.car0.m = null; return; }
 x.save(); x.strokeStyle = 'rgba(77,212,255,.75)'; x.lineWidth = 2; x.beginPath(); x.arc(m.X(R.vcm), O[1], R.u1 * m.k, 0, 7); x.stroke(); x.strokeStyle = 'rgba(255,143,168,.5)'; x.lineWidth = 1.5; x.setLineDash([5, 5]); x.beginPath(); x.arc(m.X(R.vcm), O[1], R.vcm * m.k, 0, 7); x.stroke(); x.restore();
 if (p.m1 > p.m2 && st.vedi.max) { var ca = Math.cos(R.thMax), sa = Math.sin(R.thMax), lt = Math.sqrt(R.vcm * R.vcm - R.u1 * R.u1) * 1.12; S.riga(O[0], O[1], m.X(lt * ca), m.Y(lt * sa), '#ffd24a', 1.8, [7, 5]); S.scrivi('deviazione massima ' + gr(R.thMax / RAD), ra.a + 2, ra.b + (s2 ? 12 : 14), { d: 12.5, p: 700, c: '#ffd24a' }); }
 F.vettore(S, O[0], O[1], p.v * m.k, 0, 'v', '#ffffff', { tratto: [7, 5], sp: 2.4 }); F.vettore(S, O[0], O[1], R.v2[0] * m.k, R.v2[1] * m.k, 'v₂′', F.C.due); var Q = [m.X(R.v1[0]), m.Y(R.v1[1])];
 S.riga(Q[0], Q[1], m.X(p.v), O[1], '#ff8fa8', 1.8, [4, 4]); S.riga(m.X(R.vcm), O[1], Q[0], Q[1], 'rgba(255,255,255,.55)', 1.4, [3, 4]); F.vettore(S, O[0], O[1], R.v1[0] * m.k, R.v1[1] * m.k, 'v₁′', F.C.uno, { sp: 4 });
 F.palla(S, m.X(R.vcm), O[1], 4, '#ffffff'); S.scrivi('v_cm', m.X(R.vcm) + 2, O[1] + 17, { a: 'center', d: 12, p: 700 }); S.scrivi('(m₂/m₁)·v₂′', (Q[0] + m.X(p.v)) / 2 + 6, (Q[1] + O[1]) / 2, { d: 12, c: '#ffb9c8', f: 'rgba(9,13,30,.6)' });
 S.car0.m = m; S.car0.Q = Q; S.car0.C = [m.X(R.vcm), O[1]];
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(6, 'urto2', [
 { id: 'b6-Q13', nome: 'masse uguali: angolo tra le due', par: { m1: 1, m2: 1, v: 4, chi: 60 }, nota: 'Numeri scelti qui. Dopo l’urto le due velocità fanno sempre 90°: cambia χ e guarda «angolo tra i due».' },
 { id: 'b6-S8.11', nome: 'deviazione massima', par: { m1: 2, m2: 1, v: 4, chi: 120 }, nota: 'Con m₁ = 2m₂ la direzione di v₁′ non può superare arcsin(m₂/m₁) = 30°: è la tangente al cerchio.' },
 { id: 'b6-S8.17', nome: 'deviata di 30°', par: { m1: 2, m2: 2, v: 4, chi: 60 }, nota: 'Caso con masse uguali: chi arriva devia di 30° e l’altra parte a β = 5π/12 − ½arcsin(1/2) = 60°. In tutto fa 90°.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'urto2', nome: 'Urto elastico tra due dischi su un tavolo ad aria', file: 'urto-in-due-dimensioni',
  intro: 'Sposta in su o in giù il disco 1 per colpire più o meno di striscio, oppure trascina il punto sul cerchio: tutte le velocità finali possibili stanno lì sopra.',
  par: { m1: 2, m2: 1, v: 4, chi: 90, vista: 'suolo' }, larga: [860, 440], stretta: [390, 540], quota: 0.58, tengono: ['vista'],
  modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna,
  compiti: COMPITI,
  vedi: [['vel', 'Velocità sul tavolo'], ['cm', 'Centro di massa'], ['max', 'Deviazione massima'], ['traccia', 'Traccia del moto']],
  comandi: function (C) {
   return [C.gruppo('Dischi e mira', [C.cur('m1', { nome: 'massa m₁, in arrivo', min: 0.5, max: 10, passo: 0.5, unita: 'kg', dec: 1 }), C.cur('m2', { nome: 'massa m₂, ferma', min: 0.5, max: 10, passo: 0.5, unita: 'kg', dec: 1 }), C.cur('v', { nome: 'velocità v', min: 1, max: 20, passo: 0.5, unita: 'm/s', dec: 1 }), C.cur('chi', { nome: 'deviazione nel CM χ', min: 2, max: 180, passo: 1, unita: '°', dec: 0 }), C.nota('χ = 180° è l’urto frontale, χ piccolo un urto di striscio. Dischi lisci: la spinta va lungo la congiungente dei centri.')]),
    C.gruppo('Da dove guardi', [C.scelta('vista', { nome: 'Punto di vista', opzioni: [['suolo', 'dal suolo'], ['cm', 'dal centro di massa']] })])];
  },
  maniglie: function (S, st, A) {
   var z = S.car0, M = st.M, L = []; if (!z) return []; if (z.m) L.push({ id: 'punto', par: 'chi', nome: 'punto sul cerchio, deviazione nel CM', x: z.Q[0], y: z.Q[1], muovi: function (x, y) { A.imposta('chi', F.lim(Math.round(Math.abs(Math.atan2(z.C[1] - y, x - z.C[0])) / RAD), 2, 180)); }, passo: function (dx, dy, gr) { A.imposta('chi', F.lim(st.p.chi - (dx - dy) * -1 * (gr ? 10 : 1), 2, 180)); }, valore: function () { return Math.round(st.p.chi) + ' gradi'; } });
   if (st.t === 0 && !z.cm) L.unshift({ id: 'mira', par: 'chi', nome: 'disco 1: quanto è decentrato', x: z.P1[0], y: z.P1[1], r: Math.max(z.r1 + 5, 15), segno: 0, muovi: function (x, y) { A.imposta('chi', F.lim(2 * Math.acos(F.lim((z.oy - y) / z.k / (M.r1 + M.r2), 0, 1)) / RAD, 2, 180)); }, passo: function (dx, dy, gr) { var b = F.lim(M.b / (M.r1 + M.r2) + (dx - dy) * 0.01 * (gr ? 5 : 1), 0, 0.9998); A.imposta('chi', F.lim(2 * Math.acos(b) / RAD, 2, 180)); }, valore: function () { return 'b = ' + n3(M.b * 100) + ' cm, ' + g.Lab.dec(100 * M.b / (M.r1 + M.r2), 0) + '% di r₁ + r₂'; } });
   return L;
  },
  letture: [{ id: 't1', nome: 'θ₁ in laboratorio', unita: '°' }, { id: 't2', nome: 'θ₂ del bersaglio', unita: '°' }, { id: 'v1', nome: 'v₁ dopo', unita: 'm/s' }, { id: 'v2', nome: 'v₂ dopo', unita: 'm/s' }, { id: 'tot', nome: 'angolo tra i due', unita: '°' }],
  valori: function (st) { var R = st.M.R, a = Math.abs(R.th1) / RAD, b = Math.abs(R.th2) / RAD; return { t1: R.s1 < 1e-6 ? '—' : F.dec(a, 1), t2: F.dec(b, 1), v1: n3(R.s1), v2: n3(R.s2), tot: R.s1 < 1e-6 ? 'il primo si ferma' : F.dec(a + b, 1) }; },
  grandezze: [{ id: 'mx', nome: 'θ₁ più grande possibile', unita: '°', num: function (st) { return st.M.R.thMax / RAD; } }], dipende: [['v', 't1']],
  leggi: function (p, M, k) {
   return { t1: 'tan θ₁ = m₂ sin χ/(m₁ + m₂ cos χ)', t2: 'θ₂ = (180° − χ)/2', v1: 'v₁′ = v √(m₁² + m₂² + 2 m₁ m₂ cos χ)/(m₁ + m₂)', v2: 'v₂′ = 2 m₁ v sin(χ/2)/(m₁ + m₂)',
    tot: p.m1 === p.m2 && k !== 'm1' && k !== 'm2' ? 'θ₁ + θ₂ = 90°; masse uguali: $m₁ = m₂$' : '; È $θ₁ + θ₂$: una formula breve c’è solo con masse uguali, e fa sempre 90°.',
    mx: p.m1 > p.m2 ? 'sin θ_{max} = m₂/m₁; il primo è più pesante: $m₁ > m₂$' : p.m1 === p.m2 ? 'θ_{max} = 90°; masse uguali ($m₁ = m₂$): ci si avvicina senza arrivarci' : 'θ_{max} = 180°; il primo è più leggero e può tornare indietro: $m₁ < m₂$' };
  },
  conti: function (st) {
   var p = st.p, M = st.M, R = M.R; return [
    ['centro di massa', 'v_cm = m₁v/(m₁ + m₂) = <b>' + n3(R.vcm) + ' m/s</b>'], ['dal CM', 'il disco 1 va a u = m₂v/(m₁ + m₂) = <b>' + n3(R.u1) + ' m/s</b> prima e dopo: l’urto elastico gira solo la direzione, di χ = ' + n3(p.chi) + '°'],
    ['laboratorio', 'v₁′ = v_cm + u girato di χ = (' + n3(R.v1[0]) + '; ' + n3(R.v1[1]) + ') m/s ⇒ <b>' + n3(R.s1) + ' m/s</b> a ' + gr(Math.abs(R.th1) / RAD)],
    ['quantità di moto', 'm₁v₁′ + m₂v₂′ = m₁v: di lato ' + n3(p.m1 * R.v1[1]) + ' e ' + n3(p.m2 * R.v2[1]) + ' kg·m/s, si annullano'],
    ['massimo', p.m1 > p.m2 ? 'm₁ > m₂: v_cm > u, l’origine è fuori dal cerchio e θ₁ non supera arcsin(m₂/m₁) = <b>' + gr(R.thMax / RAD) + '</b>' : p.m1 === p.m2 ? 'masse uguali: l’origine è sul cerchio, le due velocità finali sono sempre a <b>90°</b>' : 'm₁ < m₂: l’origine è dentro il cerchio, il disco 1 può uscire in ogni direzione, anche indietro']];
  },
  grafici: [{ titolo: 'Angoli al variare di quanto è decentrato l’urto', nome: 'angoli finali dei due dischi in funzione del parametro d’urto', alto: 170,
   dati: function (st) { var p = st.p; function f(b, k) { return Math.abs(K6().urto2({ m1: p.m1, m2: p.m2, v: p.v, chi: Math.max(2 * Math.acos(Math.min(b, 1)) / RAD, 0.01) })[k]) / RAD; } return { x: { nome: 'b/(r₁ + r₂)', unita: '', min: 0, max: 1 }, y: { nome: 'angolo', unita: '°', min: 0 }, serie: [{ id: '1', nome: 'disco 1', colore: F.C.uno, f: function (b) { return f(b, 'th1'); } }, { id: '2', nome: 'disco 2', colore: F.C.due, f: function (b) { return f(b, 'th2'); } }] }; },
   istante: function (st) { var M = st.M, b = M.b / (M.r1 + M.r2); return { punti: [{ x: b, y: Math.abs(M.R.th1) / RAD, colore: F.C.uno }, { x: b, y: Math.abs(M.R.th2) / RAD, colore: F.C.due }] }; }, onx: function (b, st, A) { A.imposta('chi', F.lim(2 * Math.acos(F.lim(b, 0, 1)) / RAD, 2, 180)); } },
   { titolo: 'Energia ceduta al bersaglio', nome: 'parte dell’energia che passa al disco fermo in funzione del parametro d’urto', alto: 140,
    dati: function (st) { var p = st.p, mx = 4 * p.m1 * p.m2 / Math.pow(p.m1 + p.m2, 2); return { x: { nome: 'b/(r₁ + r₂)', unita: '', min: 0, max: 1 }, y: { nome: 'K₂/K', unita: '%', min: 0, max: 105 }, serie: [{ id: 'k', nome: 'K₂/K', colore: F.C.due, f: function (b) { return 100 * mx * (1 - b * b); } }], segni: [{ y: 100 * mx, nome: 'frontale', colore: '#dfe7ff' }] }; },
    istante: function (st) { var p = st.p, M = st.M; return { punti: [{ x: M.b / (M.r1 + M.r2), y: 100 * 0.5 * p.m2 * M.R.s2 * M.R.s2 / M.K0 }] }; } }],
  descrivi: function (st) { var p = st.p, M = st.M, R = M.R; return 'Disco 1 di ' + n3(p.m1) + ' kg a ' + n3(p.v) + ' m/s contro un disco fermo di ' + n3(p.m2) + ' kg, urto decentrato di ' + n3(M.b * 100) + ' cm su ' + n3((M.r1 + M.r2) * 100) + '. Dopo: disco 1 a ' + n3(R.s1) + ' m/s deviato di ' + gr(Math.abs(R.th1) / RAD) + ', disco 2 a ' + n3(R.s2) + ' m/s a ' + gr(Math.abs(R.th2) / RAD) + ' dall’altra parte. Il centro di massa va sempre a ' + n3(R.vcm) + ' m/s.'; },
  domande: [['u2max', 'deviazione massima'], ['u2uguali', 'masse uguali'], ['u2cm', 'dal CM al laboratorio']], genera: function (t) { return K6().genUrto2(t); },
  momento: function (e, st) { return st.M.tc + 0.7 * (st.M.T - st.M.tc); },
  sfide: function (A, st) {
   return [
    { nome: 'Colpo da biliardo', testo: 'Palle uguali: mira in modo che quella colpita parta a 30° (errore 0,5°). Dove va l’altra?', prepara: A.sfida({ m1: 1, m2: 1, v: 5, chi: 40 }, { fissi: ['m1', 'm2', 'v'] }),
     verifica: function () { var a = Math.abs(st.M.R.th2) / RAD; return { ok: Math.abs(a - 30) <= 0.5, testo: 'La palla colpita parte a ' + gr(a) + ', l’altra a ' + gr(Math.abs(st.M.R.th1) / RAD) + '.' }; },
     aiuto: 'La palla colpita parte lungo la congiungente dei centri: sin θ₂ = b/(r₁ + r₂).', mostra: function () { A.metti({ chi: 120 }, { via: true }); }, spiega: 'b è metà di r₁ + r₂: la palla colpita va a 30° e l’altra a 60°, sempre a 90° tra loro.' },
    { nome: 'Più di così non devia', testo: 'Disco da 4 kg contro uno da 2 kg: trova la mira che lo devia il più possibile (a meno di 0,1° dal massimo).', prepara: A.sfida({ m1: 4, m2: 2, v: 6, chi: 60 }, { fissi: ['m1', 'm2', 'v'], vedi: { max: false } }),
     verifica: function () { var R = st.M.R, a = R.th1 / RAD, mx = R.thMax / RAD; return { ok: mx - a <= 0.1, testo: 'Devia di ' + gr(a) + '.' }; },
     aiuto: 'Sul cerchio la direzione più inclinata è quella tangente: lì v₁′ è perpendicolare a u.', mostra: function () { A.metti({ chi: 120 }, { via: true, vedi: { max: true } }); }, spiega: 'sin θ max = u/v_cm = m₂/m₁ = 1/2 ⇒ 30°, e succede per cos χ = −m₂/m₁, cioè χ = 120°.' },
    { nome: 'Metà per uno', testo: 'Il disco da 2 kg deve cedere a quello da 1 kg metà della sua energia (errore 1%).', prepara: A.sfida({ m1: 2, m2: 1, v: 6, chi: 40 }, { fissi: ['m1', 'm2', 'v'] }),
     verifica: function () { var f = 0.5 * st.p.m2 * st.M.R.s2 * st.M.R.s2 / st.M.K0; return { ok: Math.abs(f - 0.5) <= 0.01, testo: 'Gli cede il ' + g.Lab.dec(100 * f, 1) + '%.' }; },
     aiuto: 'Con l’urto frontale passerebbero gli 8/9; di striscio niente.', mostra: function () { A.metti({ chi: 97 }, { via: true }); }, spiega: 'K₂/K = 4m₁m₂/(m₁ + m₂)²·sin²(χ/2) = (8/9)·sin²(χ/2) = 1/2 ⇒ χ = 97°.' },
    { nome: 'Esce a squadra', testo: 'La mira è fissata (χ = 120°): scegli il disco fermo perché quello in arrivo esca a 90° dalla sua direzione (errore 1°).', prepara: A.sfida({ m1: 2, m2: 2, v: 5, chi: 120 }, { fissi: ['m1', 'v', 'chi'] }),
     verifica: function () { var a = st.M.R.th1 / RAD; return { ok: Math.abs(a - 90) <= 1, testo: 'Adesso esce a ' + gr(a) + '.' }; },
     aiuto: 'La parte di v₁′ lungo x deve sparire: v_cm + u cos χ = 0.', mostra: function () { A.metti({ m2: 4 }, { via: true }); }, spiega: 'm₁ + m₂ cos 120° = 0 ⇒ m₂ = 2m₁ = 4 kg.' }];
  }
 });
}
g.FisLab6 = g.FisLab6 || {}; g.FisLab6.urto2 = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, raggio: raggio } };
if (typeof module !== 'undefined') module.exports = g.FisLab6.urto2;
})(typeof window !== 'undefined' ? window : globalThis);
