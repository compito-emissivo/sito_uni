/* Fisica · Blocco 8 · Corpo che rotola su un cuneo libero di scivolare sul pavimento liscio. Le accelerazioni sono costanti (cuneo, atlante.js); qui il
 * moto di tutti e due visto da terra: il centro di massa scende dritto, le quantità di moto orizzontali sono uguali e opposte.
 * Test: tests/lab_fisica_b8_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), GR = 9.81, PI = Math.PI, RAD = PI / 180;
function K8() { return (g.AtlasFisB8 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }
var ORD = ['sfera', 'cilindro', 'guscio', 'anello'], NOMI = { sfera: 'sfera piena', cilindro: 'cilindro pieno', guscio: 'guscio sferico', anello: 'anello' }, FR = { sfera: '2/5', cilindro: '1/2', guscio: '2/3', anello: '1' };

function modello(p) {
 var R = K8().cuneo(p), t = p.al * RAD, s = Math.sin(t), c = Math.cos(t), k = K8().CORPI[p.corpo].k, b = p.h / Math.tan(t), nor = (p.m * GR - p.m * R.srel * s - R.attrito * s) / c;
 return { R: R, T: R.tempo, k: k, s: s, c: c, b: b, Xm: p.m * b / (p.M + p.m), E: p.m * GR * p.h, N: nor, beta: Math.atan(Math.tan(t) * (p.M + p.m) / p.M) / RAD };
}
/* da terra, x verso destra (il corpo scende a destra, il cuneo va a sinistra); X = strada del cuneo, positiva verso sinistra */
function stato(p, M, t) {
 var R = M.R, s = 0.5 * R.srel * t * t, w = R.srel * t, V = R.A * t, vx = w * M.c - V, vy = -w * M.s, X = 0.5 * R.A * t * t, xc = s * M.c - X, y = Math.max(0, p.h - s * M.s);
 return { s: s, X: X, x: xc, y: y, w: w, V: V, vx: vx, vy: vy, Kc: 0.5 * p.M * V * V, Kt: 0.5 * p.m * (vx * vx + vy * vy), Kr: 0.5 * M.k * p.m * w * w, U: p.m * GR * y, pc: p.M * V, px: p.m * vx, xcm: (p.M * (M.b / 3 - X) + p.m * xc) / (p.M + p.m), ycm: (p.M * p.h / 3 + p.m * y) / (p.M + p.m), sf: 0.5 * R.fisso * t * t };
}

function disegna(S, st) {
 var p = st.p, M = st.M, R = M.R, q = stato(p, M, st.t), s2 = S.stretta, x = S.x, cop = st.cop, yf = s2 ? 216 : 372, lw = s2 ? 362 : 452, lh = s2 ? 138 : 262, r = (s2 ? 9 : 14) + (s2 ? 5 : 8) * Math.cbrt(p.m), k = st.tieni || Math.min((lw - r - 26) / (M.b + M.Xm), lh / p.h), x0 = (s2 ? 14 : 22) + M.Xm * k + (s2 ? 6 : 10), i;
 function X(v) { return x0 + v * k; } function Y(v) { return yf - v * k; } var xw = X(-q.X), cima = [xw, Y(p.h)], punta = [X(M.b - q.X), yf];
 F.suolo(S, yf, s2 ? { h: 14 } : { h: 26 });
 // posto di partenza del cuneo e, se richiesto, il corpo sul cuneo tenuto fermo
 if (st.t > 0) { x.save(); x.strokeStyle = 'rgba(200,214,255,.4)'; x.setLineDash([5, 5]); x.lineWidth = 1.5; x.beginPath(); x.moveTo(X(0), yf); x.lineTo(X(0), Y(p.h)); x.lineTo(X(M.b), yf); x.stroke(); x.restore(); }
 if (!cop && st.vedi.fisso && st.t > 0) { var gx = X(q.sf * M.c) + r * M.s, gy = Y(p.h - q.sf * M.s) - r * M.c; F.ruota(S, gx, gy, r, -q.sf * k / r, p.corpo, '#c3ccec', { alfa: 0.35 }); }
 F.solido(S, [cima, punta, [xw, yf]], { col: '#5a6cb4' }); F.bollo(S, xw + Math.min(M.b * k * 0.24, 60) + 4, yf - Math.min(p.h * k * 0.26, 60), 'M', s2 ? 13 : 15);
 // corpo: punto di contatto sulla faccia
 var P = [X(q.x), Y(q.y)], C = [P[0] + r * M.s, P[1] - r * M.c];
 if (!cop && st.vedi.traccia && st.t > 0) { F.traccia(S, function (t) { var z = stato(p, M, t); return [X(z.x) + r * M.s, Y(z.y) - r * M.c]; }, st.t, F.passoTraccia(M.T), { col: 'rgba(255,210,74,.85)', r: s2 ? 2.4 : 3.2 }); }
 if (!cop && st.vedi.cm) { var gX = X(q.xcm) + r * M.s * p.m / (p.M + p.m), gY = Y(q.ycm) - r * M.c * p.m / (p.M + p.m); S.riga(gX, Math.max(gY - (s2 ? 40 : 90), S.y0 + 6), gX, yf, 'rgba(255,255,255,.55)', 1.4, [3, 5]); }
 F.ruota(S, C[0], C[1], r, -q.s * k / r, p.corpo, F.C.due); if (!cop && st.vedi.cm) { F.cerchio(S, gX, gY, s2 ? 5 : 7, '#08122b', '#ffffff', 2); F.cerchio(S, gX, gY, 2, '#ffffff'); S.scrivi('CM', gX - (s2 ? 9 : 12), gY + 4, { a: 'right', d: 12.5, p: 700, f: 'rgba(9,13,30,.84)' }); F.occupa(S, gX - 40, gY - 12, gX + 8, gY + 10); }
 F.angolo(S, punta[0], punta[1], s2 ? 26 : 40, PI - p.al * RAD, PI, ''); S.scrivi(g.Lab.dec(p.al, 0) + '°', punta[0] - (s2 ? 34 : 50), yf - (s2 ? 6 : 8), { a: 'right', d: s2 ? 13 : 14, p: 700, c: '#dfe7ff', f: 'rgba(9,13,30,.6)' });
 S.car0 = { x0: x0, yf: yf, k: k, cima: cima, punta: punta, C: C, r: r, s: M.s, c: M.c };
 if (st.vedi.forze) {
  var kf = (s2 ? 44 : 84) / (p.m * GR); F.vettore(S, C[0], C[1], 0, -p.m * GR * kf, 'mg', F.C.peso, { d: 13 }); if (!cop) { F.vettore(S, P[0], P[1], M.N * kf * M.s, M.N * kf * M.c, 'N', F.C.normale, { d: 13 }); F.vettore(S, P[0], P[1], -R.attrito * kf * M.c, R.attrito * kf * M.s, 'f', F.C.attrito, { d: 13 }); }
 }
 if (!cop && st.vedi.v && st.t > 0) { var kv = (s2 ? 44 : 78) / Math.max(R.vrel, R.V); F.vettore(S, C[0], C[1], q.vx * kv, q.vy * kv, 'v', F.C.v); F.vettore(S, xw + M.b * k * 0.55, yf - (s2 ? 9 : 15), -q.V * kv, 0, 'V', F.C.v); }
 // riquadro: quantità di moto orizzontali ed energia
 var a = s2 ? 12 : 512, w = s2 ? 366 : 334, y = s2 ? 238 : 18, hh = s2 ? 12 : 18, d = S.dim(13), z = a + w / 2, pm = Math.max(p.M * R.V, 1e-9) * 1.05; S.scrivi('quantità di moto orizzontale', a, y + d * 0.8, { d: 13, c: '#b8c1e3' }); S.scrivi('somma 0', a + w, y + d * 0.8, { a: 'right', d: 13, p: 700, c: '#8df0c0' }); y += d * 1.35;
 x.save(); x.fillStyle = 'rgba(159,180,255,.13)'; S.tondo(a, y, w, hh, 4); x.fill(); if (!cop) { x.fillStyle = '#8fa9ff'; x.fillRect(z - q.pc / pm * w / 2, y, q.pc / pm * w / 2, hh); x.fillStyle = F.C.due; x.fillRect(z, y, q.px / pm * w / 2, hh); } x.restore(); S.riga(z, y - 3, z, y + hh + 3, '#ffffff', 1.8); y += hh + d * 1.2;
 S.scrivi('← cuneo ' + (cop ? '?' : n3(q.pc)), a, y, { d: 13, p: 600, c: '#b9c8ff' }); S.scrivi((cop ? '?' : n3(q.px) + ' kg·m/s') + ' corpo →', a + w, y, { a: 'right', d: 13, p: 600, c: '#ffb1c2' }); y += s2 ? 10 : 20;
 y += F.nastro(S, a, y, w, [{ nome: 'cuneo', v: q.Kc, col: '#8fa9ff' }, { nome: 'corpo', v: q.Kt, col: F.E.K }, { nome: 'gira', v: q.Kr, col: F.E.Kr, righe: true }, { nome: 'U', v: q.U, col: F.E.U }], { titolo: cop ? 'energia' : 'energia: mgh = ' + n3(M.E) + ' J', coperto: cop, tot: M.E, h: s2 ? 15 : 24 }) + (s2 ? 6 : 18);
 if (!cop && !s2) {
  F.pannello(S, a - 10, y, w + 20, 116); S.scrivi('Visto da terra', a, y + 22, { d: 13, c: '#b8c1e3' }); S.scrivi('il corpo scende a ' + g.Lab.dec(M.beta, 1) + '° dal pavimento,', a, y + 46, { d: 14.5, p: 700, c: F.C.v }); S.scrivi('più ripido della faccia (' + g.Lab.dec(p.al, 0) + '°): il cuneo arretra.', a, y + 66, { d: 13, c: '#dfe7ff' }); S.scrivi('Il centro di massa scende dritto: da fuori', a, y + 88, { d: 13, c: '#dfe7ff' }); S.scrivi('non arriva nessuna forza orizzontale.', a, y + 105, { d: 13, c: '#dfe7ff' });
 } else if (!cop) S.scrivi('da terra il corpo scende a ' + g.Lab.dec(M.beta, 1) + '°, non a ' + g.Lab.dec(p.al, 0) + '°', a, y + 12, { d: 13, p: 600, c: F.C.v });
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(8, 'cuneo', [
 { id: 'ex-C1-2223-3', nome: 'sfera sul cuneo libero', par: { corpo: 'sfera', M: 3, m: 1, al: 35, h: 0.5 }, nota: 'Con questi numeri A = 5mg sin α cos α/(7M + 2m + 5m sin²α) = 0,935 m/s²: è l’accelerazione del cuneo qui sotto.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'cuneo', nome: 'Corpo che rotola su un cuneo libero di scivolare', file: 'cuneo-libero',
  intro: 'Cambia la forma del cuneo tirando la punta e la cima, ingrandisci il corpo e lascialo: scende lui, arretra il cuneo.',
  par: { corpo: 'cilindro', M: 3, m: 1, al: 35, h: 0.5 }, larga: [860, 410], stretta: [390, 386], quota: 0.5,
  modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna,
  compiti: COMPITI,
  vedi: [['forze', 'Forze sul corpo'], ['v', 'Velocità'], ['cm', 'Centro di massa'], ['traccia', 'Traccia'], ['fisso', 'Confronto: cuneo fermo', false]],
  comandi: function (C) { return [C.gruppo('Cuneo e corpo', [C.menu('corpo', { nome: 'corpo', opzioni: ORD.map(function (k) { return [k, NOMI[k] + ' · I = ' + (k === 'anello' ? '' : FR[k] + '·') + 'mR²']; }) }), C.cur('al', { nome: 'inclinazione α', min: 10, max: 75, passo: 1, unita: '°', dec: 0 }), C.cur('M', { nome: 'massa del cuneo M', min: 0.5, max: 20, passo: 0.1, unita: 'kg', dec: 1 }), C.cur('m', { nome: 'massa del corpo m', min: 0.5, max: 10, passo: 0.1, unita: 'kg', dec: 1 }), C.cur('h', { nome: 'altezza h', min: 0.1, max: 1.5, passo: 0.05, unita: 'm', dec: 2 }), C.nota('Pavimento liscio; tra corpo e cuneo l’attrito basta a rotolare. Il raggio del corpo non conta.')])]; },
  maniglie: function (S, st, A) {
   var z = S.car0, s2 = S.stretta; if (!z || st.t > 0) return []; function tieni() { st.tieni = z.k; } function molla() { st.tieni = null; }
   return [A.man({ id: 'al', par: 'al', nome: 'punta del cuneo: inclinazione', x: z.punta[0], y: z.punta[1], verso: 'x', segnoX: -1, r: s2 ? 11 : 13, inizio: tieni, fine: molla, val: function (x) { return Math.atan2(st.p.h * z.k, Math.max(x - z.cima[0], 1)) / RAD; }, passo: 1, min: 10, max: 75, unita: '°', dec: 0 }),
    A.man({ id: 'h', par: 'h', nome: 'cima del cuneo: altezza', x: z.cima[0], y: z.cima[1], verso: 'y', r: s2 ? 11 : 13, inizio: tieni, fine: molla, val: function (x, y) { return (z.yf - y) / z.k; }, passo: 0.05, min: 0.1, max: 1.5, unita: 'm', dec: 2 }),
    A.man({ id: 'm', par: 'm', nome: 'bordo del corpo: massa', x: z.C[0] + z.r * 0.8, y: z.C[1] - z.r * 0.6, verso: 'gira', r: s2 ? 9 : 10, val: function (x, y) { return Math.pow(Math.max(Math.hypot(x - z.C[0], y - z.C[1]) - (s2 ? 9 : 14), 0) / (s2 ? 5 : 8), 3); }, passo: 0.1, min: 0.5, max: 10, unita: 'kg', dec: 1 })];
  },
  letture: [{ id: 'A', nome: 'accel. del cuneo', unita: 'm/s²' }, { id: 's', nome: 'corpo sul cuneo', unita: 'm/s²' }, { id: 'f', nome: 'se fosse fermo', unita: 'm/s²' }, { id: 'V', nome: 'V alla fine', unita: 'm/s' }, { id: 't', nome: 'tempo', unita: 's' }],
  valori: function (st) { var R = st.M.R; return { A: n3(R.A), s: n3(R.srel), f: n3(R.fisso), V: n3(R.V), t: n3(R.tempo) }; },
  dipende: [['M', 'A']],
  leggi: function (p) {
   var k = '; con $k = ' + FR[p.corpo] + '$, cioè $I = ' + (p.corpo === 'anello' ? '' : 'k ') + 'm R²$', D = '((1 + k) (M + m) − m cos²α)', d = k + ' e $D = (1 + k) (M + m) − m cos²α$';
   return { A: 'A = m g sin α cos α/' + D + k, s: 'a_{r} = (M + m) g sin α/' + D + k, f: 'a = g sin α/(1 + k)' + k, V: 'V = m cos α √(2 g h/((M + m) D))' + d, t: 't = √(2 h D/(g (M + m)))/sin α' + d };
  },
  conti: function (st) {
   var p = st.p, M = st.M, R = M.R, k = M.k; return [['orizzontale', 'da fuori nessuna forza: (M + m)A = m·s̈·cos α, con s̈ = accelerazione del corpo lungo la faccia'], ['lungo la faccia', 'visto dal cuneo (che accelera): (1 + k)s̈ = g sin α + A cos α, con k = ' + FR[p.corpo]],
    ['insieme', 's̈ = g sin α(M + m)/((1 + k)(M + m) − m cos²α) = <b>' + n3(R.srel) + ' m/s²</b>, A = <b>' + n3(R.A) + ' m/s²</b>'], ['controllo', 'forza orizzontale sul cuneo: N sin α − f cos α = ' + n3(M.N * M.s - R.attrito * M.c) + ' N = MA = ' + n3(p.M * R.A) + ' N'], ['alla fine', 'il corpo ha fatto h/sin α = ' + n3(R.d) + ' m sulla faccia, il cuneo ' + n3(M.Xm) + ' m sul pavimento, a <b>' + n3(R.V) + ' m/s</b>']];
  },
  grafici: [{ titolo: 'Accelerazioni al variare dell’inclinazione', nome: 'accelerazione del cuneo e del corpo in funzione dell’inclinazione', alto: 170,
   dati: function (st) { var p = st.p; function f(a, i) { return K8().cuneo({ corpo: p.corpo, M: p.M, m: p.m, al: a, h: p.h })[i]; } return { x: { nome: 'α', unita: '°', min: 5, max: 85 }, y: { nome: 'a', unita: 'm/s²', min: 0 }, serie: [{ id: 's', nome: 'corpo sul cuneo', colore: F.C.due, f: function (a) { return f(a, 'srel'); } }, { id: 'A', nome: 'cuneo', colore: '#8fa9ff', tratto: [7, 4], f: function (a) { return f(a, 'A'); } }] }; },
   istante: function (st) { var R = st.M.R; return { punti: [{ x: st.p.al, y: R.srel, colore: F.C.due }, { x: st.p.al, y: R.A, colore: '#8fa9ff' }] }; }, onx: function (a, st, A) { A.imposta('al', F.lim(Math.round(a), 10, 75)); } },
   { titolo: 'Se il cuneo pesa tanto è come se fosse fermo', nome: 'accelerazioni in funzione della massa del cuneo', alto: 150,
    dati: function (st) { var p = st.p; function f(m, i) { return K8().cuneo({ corpo: p.corpo, M: m, m: p.m, al: p.al, h: p.h })[i]; } return { x: { nome: 'M', unita: 'kg', min: 0.2, max: 20 }, y: { nome: 'a', unita: 'm/s²', min: 0 }, serie: [{ id: 's', nome: 'corpo sul cuneo', colore: F.C.due, f: function (m) { return f(m, 'srel'); } }, { id: 'A', nome: 'cuneo', colore: '#8fa9ff', tratto: [7, 4], f: function (m) { return f(m, 'A'); } }], segni: [{ y: st.M.R.fisso, nome: 'cuneo fermo', colore: '#c3ccec' }] }; },
    istante: function (st) { var R = st.M.R; return { punti: [{ x: st.p.M, y: R.srel, colore: F.C.due }, { x: st.p.M, y: R.A, colore: '#8fa9ff' }] }; }, onx: function (m, st, A) { A.imposta('M', F.lim(Math.round(m * 10) / 10, 0.5, 20)); } }],
  descrivi: function (st) { var p = st.p, M = st.M, R = M.R, q = stato(p, M, st.t); return 'Cuneo di ' + n3(p.M) + ' kg inclinato di ' + n3(p.al) + ' gradi, con sopra ' + (p.corpo === 'anello' ? 'un ' : p.corpo === 'sfera' ? 'una ' : 'un ') + NOMI[p.corpo] + ' di ' + n3(p.m) + ' kg. Il cuneo accelera all’indietro di ' + n3(R.A) + ' m/s², il corpo scende sulla faccia con ' + n3(R.srel) + ' m/s². Adesso il cuneo è arretrato di ' + n3(q.X) + ' m e va a ' + n3(q.V) + ' m/s; il corpo è sceso di ' + n3(p.h - q.y) + ' m. Visto da terra scende a ' + g.Lab.dec(M.beta, 1) + ' gradi.'; },
  domande: [['kA', 'accelerazione del cuneo'], ['krel', 'accelerazione del corpo'], ['kvel', 'velocità del cuneo']], genera: function (t) { return K8().genCuneo(t); },
  momento: function (e, st) { return st.T; },
  sfide: function (A, st) {
   return [
    { nome: 'Lo scatto più forte', testo: 'Cuneo di 3 kg, cilindro di 1 kg: a quale inclinazione il cuneo accelera di più (errore 1°)?', prepara: A.sfida({ corpo: 'cilindro', M: 3, m: 1, al: 20, h: 0.5 }, { fissi: ['corpo', 'M', 'm'] }),
     verifica: function () { return { ok: Math.abs(st.p.al - 42.39) <= 1, testo: 'Qui il cuneo accelera di ' + n3(st.M.R.A) + ' m/s².' }; },
     aiuto: 'Il grafico delle accelerazioni ha un massimo: cercalo.', mostra: function () { A.metti({ al: 42 }, { via: true }); }, spiega: 'A = g·tan α/(5 + 6 tan²α) è massima per tan²α = 5/6, cioè α = 42,4°. Troppo piano spinge poco, troppo ripido spinge quasi solo in basso.' },
    { nome: 'Strada a 60 gradi', testo: 'Faccia a 45°, cuneo di 2 kg: scegli la massa del corpo perché, visto da terra, scenda a 60° (errore 0,5°).', prepara: A.sfida({ corpo: 'sfera', M: 2, m: 0.5, al: 45, h: 0.5 }, { fissi: ['M', 'al'] }),
     verifica: function () { var b = st.M.beta; return { ok: Math.abs(b - 60) <= 0.5, testo: 'Scende a ' + g.Lab.dec(b, 1) + '°.' }; },
     aiuto: 'tan β = tan α·(M + m)/M: la forma del corpo non conta.', mostra: function () { A.metti({ m: 1.5 }, { via: true }); }, spiega: '1 + m/M = tan 60° = 1,732 ⇒ m = 0,732·2 = 1,46 kg. Viene solo dal centro di massa che resta sulla stessa verticale.' },
    { nome: 'Cuneo a 1,5 m/s²', testo: 'Faccia a 45°, cuneo di 2 kg, cilindro: che massa deve avere per far accelerare il cuneo di 1,5 m/s² (errore 2%)?', prepara: A.sfida({ corpo: 'cilindro', M: 2, m: 3, al: 45, h: 0.5 }, { fissi: ['corpo', 'M', 'al'] }),
     verifica: function () { var a = st.M.R.A; return { ok: Math.abs(a - 1.5) <= 0.03, testo: 'Il cuneo accelera di ' + n3(a) + ' m/s².' }; },
     aiuto: 'A = mg sin α cos α/((1 + k)(M + m) − m cos²α), con k = ½.', mostra: function () { A.metti({ m: 1.3 }, { via: true }); }, spiega: '4,905·m/(3 + m) = 1,5 ⇒ m = 1,32 kg.' },
    { nome: 'Quasi fermo', testo: 'Cilindro di 1 kg, faccia a 30°: trova il cuneo più leggero con cui il corpo accelera al massimo il 5% in più che sul cuneo fermo.', prepara: A.sfida({ corpo: 'cilindro', M: 2, m: 1, al: 30, h: 0.5 }, { fissi: ['corpo', 'm', 'al'] }),
     verifica: function () { var r = st.M.R.srel / st.M.R.fisso; return { ok: r <= 1.0501 && r >= 1.047, testo: 'Accelera il ' + g.Lab.dec(100 * (r - 1), 1) + '% in più' + (r < 1.047 ? ': basta un cuneo più leggero.' : '.') }; },
     aiuto: 'Guarda il grafico in funzione di M e la lettura «se fosse fermo».', mostra: function () { A.metti({ M: 9.5 }, { via: true }); }, spiega: 's̈/fermo = 1/(1 − m cos²α/((1 + k)(M + m))) = 1,05 ⇒ M + m = 10,5 kg ⇒ M = 9,5 kg.' }];
  }
 });
}
g.FisLab8 = g.FisLab8 || {}; g.FisLab8.cuneo = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato } };
if (typeof module !== 'undefined') module.exports = g.FisLab8.cuneo;
})(typeof window !== 'undefined' ? window : globalThis);
