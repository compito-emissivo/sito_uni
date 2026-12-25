/* Fisica · Blocco 6 · Due carrelli sulla stessa rotaia che si urtano, con coefficiente di restituzione e. Velocità finali da urto1 (atlante.js);
 * qui le posizioni nel tempo, le quantità di moto messe in fila e l'energia (del centro di massa, del moto relativo, persa).
 * Si può guardare dal suolo o dal centro di massa. Test: tests/lab_fisica_b6_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null);
function K6() { return (g.AtlasFisB6 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }
var DA1 = -3, DA2 = 1, BORDO = 6.8, KCM = '#9887ef'; // facce che si urtano all'inizio, fine della rotaia (m)

function modello(p) {
 var R = K6().urto1(p), dv = p.v1 - p.v2, tc = dv > 1e-9 ? (DA2 - DA1) / dv : Infinity;
 function esce(x, v) { return v > 1e-12 ? (BORDO - x) / v : v < -1e-12 ? (-BORDO - x) / v : Infinity; }
 var te = Math.min(esce(DA1, p.v1), esce(DA2, p.v2)), M = { R: R, urto: tc <= te, tc: tc, xc: 0, T: te === Infinity ? 0 : te };
 if (M.urto) { M.xc = DA1 + p.v1 * tc; var rel = Math.max(Math.abs(R.v1f - R.vcm), Math.abs(R.v2f - R.vcm)); M.T = tc + Math.min(esce(M.xc, R.v1f), esce(M.xc, R.v2f), 2.5 * tc, rel > 0 ? 6 / rel : Infinity); }
 return M;
}
function stato(p, M, t) {
 var R = M.R, d = t - M.tc, dopo = M.urto && d >= -1e-12, v1 = dopo ? R.v1f : p.v1, v2 = dopo ? R.v2f : p.v2;
 var q = { dopo: dopo, v1: v1, v2: v2, x1: dopo ? M.xc + v1 * d : DA1 + v1 * t, x2: dopo ? M.xc + v2 * d : DA2 + v2 * t, p1: p.m1 * v1, p2: p.m2 * v2, K1: 0.5 * p.m1 * v1 * v1, K2: 0.5 * p.m2 * v2 * v2, Kcm: R.Kcm, Krel: 0.5 * R.mu * (v1 - v2) * (v1 - v2) };
 q.persa = dopo ? R.Ki - q.K1 - q.K2 : 0; return q;
}

function disegna(S, st) {
 var p = st.p, M = st.M, R = M.R, q = stato(p, M, st.t), s2 = S.stretta, x = S.x, cop = st.cop, k = (s2 ? 390 : 860) / 14, yf = s2 ? 276 : 398, cm = p.vista === 'cm', i, V = cm ? R.vcm : 0;
 var w1 = (s2 ? 34 : 62) + (s2 ? 12 : 24) * Math.cbrt(p.m1), w2 = (s2 ? 34 : 62) + (s2 ? 12 : 24) * Math.cbrt(p.m2), h1 = (s2 ? 22 : 36) + (s2 ? 15 : 28) * Math.cbrt(p.m1), h2 = (s2 ? 22 : 36) + (s2 ? 15 : 28) * Math.cbrt(p.m2);
 function centri(z) { return [z.x1 - w1 / 2 / k, z.x2 + w2 / 2 / k]; }
 function xcm(z) { var c = centri(z); return (p.m1 * c[0] + p.m2 * c[1]) / (p.m1 + p.m2); }
 var cam = cm ? xcm(q) : 0, X0 = s2 ? 195 : 430; function X(m, c) { return X0 + (m - (c === undefined ? cam : c)) * k; }
 var c = centri(q), X1 = X(c[0]), X2 = X(c[1]);
 // rotaia con i metri
 F.suolo(S, yf, { h: s2 ? 62 : S.y1 - yf, scorre: cam * k }); for (i = Math.ceil((S.x0 - X0) / k + cam); i <= (S.x1 - X0) / k + cam; i++) { var gx = X(i); S.riga(gx, yf, gx, yf + 6, 'rgba(255,255,255,.6)', 1.3); if (!cm && (s2 ? i % 2 === 0 : true) && gx > S.x0 + 14 && gx < S.x1 - 16) S.scrivi(g.Lab.dec(i, 0) + (i === 6 ? ' m' : ''), gx, yf + (s2 ? 18 : 22), { a: 'center', d: 12, c: '#c3ccec' }); }
 if (!cop && st.vedi.traccia && st.t > 0) [[0, F.C.uno, w1], [1, F.C.due, w2]].forEach(function (a) { F.traccia(S, function (t) { var z = stato(p, M, t); return [X(centri(z)[a[0]], cm ? xcm(z) : 0), yf + (s2 ? 28 : 36) + a[0] * (s2 ? 9 : 11)]; }, st.t, F.passoTraccia(M.T), { col: a[1], linea: false, r: s2 ? 2.4 : 3 }); });
 // tra i due: molla (rimbalza), gomma o velcro (e = 0)
 var gap = Math.max(0, (q.x2 - q.x1) * k), lb = Math.min(gap, s2 ? 13 : 24), yb = yf - Math.min(h1, h2) * 0.5 - (s2 ? 5 : 9), f2 = X(q.x2);
 if (p.e >= 0.05) { F.molla(S, f2 - lb, yb, f2, yb, { n: 4, r: (s2 ? 6 : 10) * (0.45 + 0.55 * p.e) }); S.riga(f2 - lb, yb - (s2 ? 8 : 13), f2 - lb, yb + (s2 ? 8 : 13), '#eef2ff', 4); }
 else { [[X(q.x1), 1], [f2, -1]].forEach(function (z) { x.save(); x.strokeStyle = '#ffd24a'; x.lineWidth = 2; x.beginPath(); for (var j = -3; j <= 3; j++) { x.moveTo(z[0], yb + j * (s2 ? 3 : 5)); x.lineTo(z[0] + z[1] * Math.min(s2 ? 4 : 7, gap / 2 + 1), yb + j * (s2 ? 3 : 5) + 1.5); } x.stroke(); x.restore(); }); }
 F.carrello(S, X1, yf, w1, h1, { col: F.C.uno, testo: 'm₁', gira: q.x1 * k }); F.carrello(S, X2, yf, w2, h2, { col: F.C.due, testo: 'm₂', gira: q.x2 * k });
 if (!cop && q.dopo && st.t - M.tc < 0.09 * M.T) { var u = (st.t - M.tc) / (0.09 * M.T), xb = X(M.xc, cm ? xcm(stato(p, M, M.tc)) : 0); x.save(); x.globalAlpha *= 1 - u; x.strokeStyle = p.e < 0.999 ? '#ff9a3c' : '#ffffff'; x.lineWidth = 2.4; x.beginPath(); for (i = 0; i < 9; i++) { var an = -Math.PI * (0.08 + 0.105 * i), ra = (s2 ? 10 : 18) * (1 + 2 * u); x.moveTo(xb + ra * Math.cos(an), yf - Math.min(h1, h2) - 12 + ra * Math.sin(an)); x.lineTo(xb + 1.7 * ra * Math.cos(an), yf - Math.min(h1, h2) - 12 + 1.7 * ra * Math.sin(an)); } x.stroke(); x.restore(); }
 // velocità
 var vm = Math.max(Math.abs(p.v1 - V), Math.abs(p.v2 - V), Math.abs(R.v1f - V), Math.abs(R.v2f - V), 1e-9), kv = st.tieni || Math.min(s2 ? 8 : 16, (s2 ? 52 : 120) / vm), y1 = yf - h1 - (s2 ? 22 : 40), y2 = yf - h2 - (s2 ? 22 : 40); S.car0 = { X1: X1, X2: X2, y1: y1, y2: y2, kv: kv, h1: h1, h2: h2, w1: w1, w2: w2, yf: yf, cm: cm };
 if (st.vedi.vel) { F.vettore(S, X1, y1, (q.v1 - V) * kv, 0, 'v₁' + (q.dopo ? '′' : ''), F.C.v); F.vettore(S, X2, y2, (q.v2 - V) * kv, 0, 'v₂' + (q.dopo ? '′' : ''), F.C.v); }
 // centro di massa
 if (!cop && st.vedi.cm) { var xm = X(xcm(q)), ym = yf + (s2 ? 48 : 62); x.save(); x.fillStyle = '#fff'; x.strokeStyle = '#08122b'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(xm, ym - 7); x.lineTo(xm + 7, ym); x.lineTo(xm, ym + 7); x.lineTo(xm - 7, ym); x.closePath(); x.fill(); x.stroke(); x.restore(); S.riga(xm, yf, xm, ym - 7, 'rgba(255,255,255,.4)', 1.2, [3, 4]); S.scrivi('CM', xm + (R.vcm < -1e-9 && !cm ? 12 : -12), ym, { a: R.vcm < -1e-9 && !cm ? 'left' : 'right', b: 'middle', d: 12.5, p: 700 }); if (!cm) F.vettore(S, xm, ym, R.vcm * kv, 0, 'v_cm', '#ffffff', { sp: 2.8, d: 12.5 }); }
 // quantità di moto in fila: prima e adesso
 var a = s2 ? 6 : 16, b = s2 ? 6 : 14, w = s2 ? 378 : 512, hh = s2 ? 108 : 138, P = cm ? 0 : p.m1 * p.v1 + p.m2 * p.v2, i1 = p.m1 * (p.v1 - V), f1 = p.m1 * (R.v1f - V), som = [0, i1, P].concat(cop ? [] : [f1]), lo = Math.min.apply(null, som), hi = Math.max.apply(null, som), et = s2 ? 54 : 70, kp = (w - et - (s2 ? 44 : 70)) / Math.max(hi - lo, 1e-9), z0 = a + et + (s2 ? 10 : 20) - lo * kp;
 if (hi - lo < 1e-9) { kp = 0; z0 = a + w / 2; } F.pannello(S, a, b, w, hh); S.scrivi(s2 ? 'quantità di moto, in fila' : 'quantità di moto, una in fila all’altra', a + 10, b + S.dim(13) + 5, { d: 13, c: '#b8c1e3' }); if (!cop) S.scrivi('P = ' + n3(P) + ' kg·m/s', a + w - 10, b + S.dim(13) + 5, { a: 'right', d: 13, p: 700 });
 [['prima', i1, P - i1], ['adesso', p.m1 * (q.v1 - V), p.m2 * (q.v2 - V)]].forEach(function (r, j) {
  var y = b + (s2 ? 44 : 60) + j * (s2 ? 38 : 48); S.scrivi(r[0], a + 10, y, { d: 13, b: 'middle', p: 600, c: '#dfe7ff' }); if (cop && j) { S.scrivi('?', a + w / 2, y, { a: 'center', b: 'middle', d: 16, p: 700, c: '#b8c1e3' }); return; }
  S.riga(z0, y - 12, z0, y + 14, 'rgba(255,255,255,.5)', 1.4); F.vettore(S, z0, y - 4, r[1] * kp, 0, '', F.C.uno, { sp: 4 }); F.vettore(S, z0 + r[1] * kp, y + 5, r[2] * kp, 0, '', F.C.due, { sp: 4 });
  if (Math.abs(r[1] * kp) > 24) S.scrivi('p₁' + (j && q.dopo ? '′' : ''), z0 + r[1] * kp / 2, y - 9, { a: 'center', d: 12, p: 700, c: F.C.uno }); if (Math.abs(r[2] * kp) > 24) S.scrivi('p₂' + (j && q.dopo ? '′' : ''), z0 + r[1] * kp + r[2] * kp / 2, y + (s2 ? 18 : 20), { a: 'center', d: 12, p: 700, c: F.C.due });
 });
 if (!cop && Math.abs(P * kp) > 2) S.riga(z0 + P * kp, b + (s2 ? 28 : 38), z0 + P * kp, b + hh - 8, '#ffffff', 1.4, [4, 4]);
 // energia
 var ea = s2 ? 12 : 548, eb = s2 ? 350 : 18, ew = s2 ? 366 : 296, nota = cm ? 'energia vista dal CM' : 'energia cinetica: prima ' + n3(R.Ki) + ' J', K1 = 0.5 * p.m1 * (q.v1 - V) * (q.v1 - V), K2 = 0.5 * p.m2 * (q.v2 - V) * (q.v2 - V);
 var alto = F.nastro(S, ea, eb, ew, [{ nome: 'K₁', v: K1, col: F.C.uno }, { nome: 'K₂', v: K2, col: F.C.due, righe: true }, { nome: 'persa', v: q.persa, col: F.E.Q }], { titolo: cop ? 'energia cinetica' : nota, coperto: cop, tot: cm ? R.Ki - R.Kcm : R.Ki, h: s2 ? 14 : 18 });
 if (!s2 && !cm) F.nastro(S, ea, eb + alto + 14, ew, [{ nome: 'del CM', v: R.Kcm, col: KCM }, { nome: 'relativa', v: q.Krel, col: F.E.K }, { nome: 'persa', v: q.persa, col: F.E.Q }], { coperto: cop, tot: R.Ki, h: 18 });
 if (!cop) { var t = !M.urto ? (M.T ? 'non si raggiungono sulla rotaia' : 'fermi: dai una velocità') : !q.dopo ? '' : p.e === 0 ? 'attaccati: vanno a v_cm' : p.e >= 0.999 ? 'elastico: si allontanano come si avvicinavano' : 'si allontanano a ' + n3(p.e) + ' volte la velocità con cui si avvicinavano'; if (t) S.scrivi(t, s2 ? 195 : 430, s2 ? 138 : 182, { a: 'center', d: s2 ? 13 : 15, p: 600, c: M.urto ? '#8df0c0' : '#ffb56b', f: 'rgba(12,18,40,.82)' }); }
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(6, 'urto1', [
 { id: 'b5-Q9', nome: 'energia nel riferimento del centro di massa', par: { m1: 2, m2: 1, v1: 2, v2: -1, e: 1, vista: 'cm' }, nota: 'Il centro di massa va a 1 m/s: visti da lì i carrelli vanno a 1 e −2 m/s, quindi K = ½·2·1² + ½·1·2² = 3 J.' },
 { id: 'b6-Q8', nome: 'restano attaccati: energia persa', par: { m1: 2, m2: 1, v1: 6, v2: 0, e: 0 }, nota: 'Vanno insieme a 4 m/s: da 36 J a 24 J, 12 J persi.' },
 { id: 'b6-Q9', nome: 'elastico contro massa doppia ferma', par: { m1: 1, m2: 2, v1: 6, v2: 0, e: 1 }, nota: 'Il primo torna indietro a −2 m/s, il secondo parte a 4 m/s: quantità di moto 6 kg·m/s e 18 J, prima e dopo.' },
 { id: 'b6-Q10', nome: 'elastico tra masse uguali', par: { m1: 1, m2: 1, v1: 5, v2: -3, e: 1 }, nota: 'Massa scelta qui. Uguali ed elastico: si scambiano le velocità, −3 e 5 m/s. Cambia una massa e non succede più.' },
 { id: 'b6-S8.7a', nome: 'i due pendoli: m₁ dopo il primo urto', par: { m1: 3, m2: 1, v1: 2.2147, v2: -2.2147, e: 1 }, nota: 'Con L = 1 m e cos θ₀ = 0,75 arrivano in basso tutte e due a √(gL/2) = 2,21 m/s. m₁ = 3m₂ si ferma, m₂ riparte al doppio.' },
 { id: 'b6-S8.7b', nome: 'i due pendoli: m₂ dopo il primo urto', par: { m1: 3, m2: 1, v1: 2.2147, v2: -2.2147, e: 1 }, nota: 'Con L = 1 m: m₂ riparte a 4,43 m/s, il doppio di prima, e sale di v²/(2g) = 1 m, cioè fino al filo orizzontale.' },
 { id: 'b6-S8.7c', nome: 'i due pendoli: secondo urto', par: { m1: 3, m2: 1, v1: 0, v2: -4.4294, e: 1 }, nota: 'm₂ ripassa in basso a 4,43 m/s e trova m₁ ferma: ripartono tutte e due a 2,21 m/s, la velocità di partenza, e risalgono a θ₀.' },
 { id: 'b6-S8.9', nome: 'biliardo, si perde l’1%', par: { m1: 0.2, m2: 0.2, v1: 10, v2: 0, e: 0.98995 }, nota: 'Con masse uguali si perde (1 − e²)/2 dell’energia: 1% vuol dire e = √0,98 = 0,990. La prima palla resta a (1 − e)·5 = 0,05 m/s.' },
 { id: 'ex-A6-2324-1', nome: 'velocità opposte: massa migliore', par: { m1: 0.928, m2: 2, v1: 3, v2: -3, e: 1 }, nota: 'M = 2 kg. m = (2√3 − 3)M = 0,928 kg torna indietro con la massima energia: prova a cambiare m₁ e guarda K₁ alla fine.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'urto1', nome: 'Due carrelli che si urtano sulla stessa rotaia', file: 'urto-in-una-dimensione',
  intro: 'Tira le frecce gialle per dare le velocità e il bordo alto dei carrelli per cambiare le masse. Le due quantità di moto si scambiano, la loro somma no.',
  par: { m1: 2, m2: 1, v1: 6, v2: 0, e: 1, vista: 'suolo' }, larga: [860, 482], stretta: [390, 420], quota: 0.52, tengono: ['vista'],
  modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna,
  compiti: COMPITI,
  vedi: [['vel', 'Velocità'], ['cm', 'Centro di massa'], ['traccia', 'Traccia del moto']],
  comandi: function (C) {
   return [C.gruppo('Carrelli', [C.cur('m1', { nome: 'massa m₁', min: 0.1, max: 20, log: true, cifre: 3, unita: 'kg', numero: true }), C.cur('m2', { nome: 'massa m₂', min: 0.1, max: 20, log: true, cifre: 3, unita: 'kg', numero: true }), C.cur('v1', { nome: 'velocità v₁', min: -20, max: 20, passo: 0.5, unita: 'm/s', dec: 1 }), C.cur('v2', { nome: 'velocità v₂', min: -20, max: 20, passo: 0.5, unita: 'm/s', dec: 1 }),
    C.cur('e', { nome: 'restituzione e', min: 0, max: 1, passo: 0.01, dec: 2 }), C.nota('e = 0: restano attaccati. e = 1: elastico, l’energia si conserva. Positivo = verso destra.')]),
    C.gruppo('Da dove guardi', [C.scelta('vista', { nome: 'Punto di vista', opzioni: [['suolo', 'dal suolo'], ['cm', 'dal centro di massa']] })])];
  },
  maniglie: function (S, st, A) {
   var z = S.car0, p = st.p, L = []; if (!z || st.t > 0 || z.cm) return [];
   [['1', z.X1, z.y1, z.h1, z.w1], ['2', z.X2, z.y2, z.h2, z.w2]].forEach(function (a) {
    var s = S.stretta, sg = p['v' + a[0]] < 0 ? -1 : 1; if (st.vedi.vel) L.push(A.man({ id: 'v' + a[0], par: 'v' + a[0], nome: 'velocità v' + (a[0] === '1' ? '₁' : '₂'), x: a[1] + p['v' + a[0]] * z.kv, y: a[2], verso: 'x', inizio: function () { st.tieni = z.kv; }, fine: function () { st.tieni = null; }, val: function (x) { return (x - a[1]) / z.kv; }, passo: 0.5, min: -20, max: 20, unita: 'm/s', dec: 1 }));
    L.push(A.man({ id: 'm' + a[0], par: 'm' + a[0], nome: 'massa m' + (a[0] === '1' ? '₁' : '₂'), x: a[1] - (a[0] === '1' ? 1 : -1) * (a[4] / 2 - (s ? 6 : 10)), y: z.yf - (s ? 4 : 8) - a[3], r: s ? 9 : 10, verso: 'y', val: function (x, y) { return Math.pow(Math.max(z.yf - (s ? 4 : 8) - y - (s ? 22 : 36), 0) / (s ? 15 : 28), 3); }, passo: 0.1, min: 0.1, max: 20, unita: 'kg', dec: 1 }));
   }); return L;
  },
  letture: [{ id: 'v1', nome: 'v₁ dopo', unita: 'm/s' }, { id: 'v2', nome: 'v₂ dopo', unita: 'm/s' }, { id: 'cm', nome: 'velocità del CM', unita: 'm/s' }, { id: 'Q', nome: 'energia persa', unita: 'J' }, { id: 'J', nome: 'spinta scambiata', unita: 'N·s' }],
  valori: function (st) { var p = st.p, R = st.M.R, u = st.M.urto; return { v1: u ? n3(R.v1f) : 'nessun urto', v2: u ? n3(R.v2f) : 'nessun urto', cm: n3(R.vcm), Q: u ? n3(R.persa) + '' : '0', J: u ? n3(R.mu * (1 + p.e) * (p.v1 - p.v2)) : '0' }; },
  grandezze: [{ id: 'pc', nome: 'parte di energia persa', unita: '%', num: function (st) { return st.M.urto && st.M.R.Ki > 0 ? 100 * st.M.R.persa / st.M.R.Ki : NaN; } }], dipende: [['m2', 'v2']],
  leggi: function (p, M) {
   var R = { cm: 'v_{cm} = (m₁ v₁ + m₂ v₂)/(m₁ + m₂)' }, no = '; non si urtano'; if (!M.urto) { R.Q = 'Q = 0' + no; R.J = 'J = 0' + no; return R; }
   R.v1 = 'v₁′ = (m₁ v₁ + m₂ v₂ − e m₂ (v₁ − v₂))/(m₁ + m₂)'; R.v2 = 'v₂′ = (m₁ v₁ + m₂ v₂ + e m₁ (v₁ − v₂))/(m₁ + m₂)'; R.Q = 'Q = (1 − e²) m₁ m₂ (v₁ − v₂)²/(2 (m₁ + m₂))'; R.J = 'J = (1 + e) m₁ m₂ (v₁ − v₂)/(m₁ + m₂)'; R.pc = 'Q/K = (1 − e²) m₁ m₂ (v₁ − v₂)²/((m₁ + m₂) (m₁ v₁² + m₂ v₂²)); $K$ è l’energia cinetica prima dell’urto'; return R;
  },
  conti: function (st) {
   var p = st.p, R = st.M.R, P = p.m1 * p.v1 + p.m2 * p.v2; return [
    ['si conserva', 'P = m₁v₁ + m₂v₂ = <b>' + n3(P) + ' kg·m/s</b>: durante l’urto agiscono solo forze interne'], ['centro di massa', 'v_cm = P/(m₁ + m₂) = <b>' + n3(R.vcm) + ' m/s</b>, prima, durante e dopo'],
    st.M.urto ? ['dopo', 'dal CM ogni velocità si inverte e si riduce di e: v₁′ = v_cm − e(v₁ − v_cm) = <b>' + n3(R.v1f) + ' m/s</b>, v₂′ = v_cm − e(v₂ − v_cm) = <b>' + n3(R.v2f) + ' m/s</b>'] : null,
    st.M.urto ? ['energia', 'quella del CM (' + n3(R.Kcm) + ' J) non si può perdere; della parte relativa ½μ(v₁ − v₂)² = ' + n3(R.Ki - R.Kcm) + ' J resta e²: persa = <b>' + n3(R.persa) + ' J</b>' + (R.Ki > 0 ? ' (' + g.Lab.dec(100 * R.persa / R.Ki, 1) + '%)' : '')] : null];
  },
  grafici: [{ titolo: 'Velocità finali al variare di e', nome: 'velocità dopo l’urto in funzione del coefficiente di restituzione', alto: 170,
   dati: function (st) { var R = st.M.R; return { x: { nome: 'e', unita: '', min: 0, max: 1 }, y: { nome: 'v', unita: 'm/s' }, serie: [{ id: '1', nome: 'v₁ dopo', colore: F.C.uno, f: function (e) { return R.w1(e); } }, { id: '2', nome: 'v₂ dopo', colore: F.C.due, f: function (e) { return R.w2(e); } }], segni: [{ y: R.vcm, nome: 'v_cm', colore: '#dfe7ff' }] }; },
   istante: function (st) { var R = st.M.R; return { punti: [{ x: st.p.e, y: R.v1f, colore: F.C.uno }, { x: st.p.e, y: R.v2f, colore: F.C.due }] }; } },
   { titolo: 'Posizioni nel tempo: il centro di massa non si accorge dell’urto', nome: 'posizione dei due carrelli e del centro di massa', alto: 160, sotto: true,
    dati: function (st) { var p = st.p, M = st.M; return { x: { nome: 't', unita: 's', min: 0, max: M.T || 1 }, y: { nome: 'x', unita: 'm' }, serie: [{ id: '1', nome: 'carrello 1', colore: F.C.uno, f: function (t) { return stato(p, M, t).x1; } }, { id: '2', nome: 'carrello 2', colore: F.C.due, f: function (t) { return stato(p, M, t).x2; } }, { id: 'c', nome: 'CM', colore: '#ffffff', f: function (t) { var z = stato(p, M, t); return (p.m1 * z.x1 + p.m2 * z.x2) / (p.m1 + p.m2); } }] }; },
    istante: function (st) { var q = stato(st.p, st.M, st.t); return { punti: [{ x: st.t, y: q.x1, colore: F.C.uno }, { x: st.t, y: q.x2, colore: F.C.due }] }; }, onx: function (x, st, A) { A.tempo(x); } }],
  descrivi: function (st) { var p = st.p, M = st.M, R = M.R, q = stato(p, M, st.t); return 'Carrello 1 di ' + n3(p.m1) + ' kg a ' + n3(p.v1) + ' m/s, carrello 2 di ' + n3(p.m2) + ' kg a ' + n3(p.v2) + ' m/s, e = ' + n3(p.e) + '. ' + (M.urto ? 'Dopo l’urto: ' + n3(R.v1f) + ' e ' + n3(R.v2f) + ' m/s. Quantità di moto totale ' + n3(p.m1 * p.v1 + p.m2 * p.v2) + ' kg·m/s, energia persa ' + n3(R.persa) + ' J. ' + (q.dopo ? 'L’urto è già avvenuto.' : 'Devono ancora urtarsi.') : 'Non si raggiungono.'); },
  domande: [['u1el', 'urto elastico'], ['u1persa', 'energia persa'], ['u1e', 'con la restituzione']], genera: function (t) { return K6().genUrto1(t); },
  momento: function (e, st) { return st.M.tc + 0.55 * (st.M.T - st.M.tc); },
  sfide: function (A, st) {
   function mio(p) { var q = {}; for (var k in st.p) q[k] = st.p[k]; for (k in p) q[k] = p[k]; return K6().urto1(q); }
   return [
    { nome: 'Passa tutto', testo: 'Urto elastico contro un carrello fermo: scegli m₂ perché il primo si fermi e il secondo parta con tutta l’energia (resto sotto 0,1 m/s).', prepara: A.sfida({ m1: 2, m2: 0.6, v1: 5, v2: 0, e: 1 }, { fissi: ['m1', 'v1', 'v2', 'e'] }),
     verifica: function () { var R = st.M.R; return { ok: Math.abs(R.v1f) < 0.1, testo: 'Il primo resta a ' + n3(R.v1f) + ' m/s e il secondo prende il ' + g.Lab.dec(100 * 0.5 * st.p.m2 * R.v2f * R.v2f / R.Ki, 1) + '% dell’energia.' }; },
     aiuto: 'v₁′ = v₁(m₁ − m₂)/(m₁ + m₂).', mostra: function () { A.metti({ m2: 2 }, { via: true }); }, spiega: 'Con masse uguali i due carrelli si scambiano le velocità: è il pendolo di Newton.' },
    { nome: 'Il rimbalzo più forte', testo: 'm₁ e un carrello di 2 kg si vengono incontro tutti e due a 3 m/s, urto elastico. Scegli m₁ perché torni indietro con la massima energia (99,8% del massimo). È l’appello 6 del 2023/24.', prepara: A.sfida({ m1: 4, m2: 2, v1: 3, v2: -3, e: 1 }, { fissi: ['m2', 'v1', 'v2', 'e'] }),
     verifica: function () { var m = (2 * Math.sqrt(3) - 3) * 2, X = mio({ m1: m }), mx = 0.5 * m * X.v1f * X.v1f, R = st.M.R, K = R.v1f < 0 ? 0.5 * st.p.m1 * R.v1f * R.v1f : 0; return { ok: K >= 0.998 * mx, testo: R.v1f < 0 ? 'Torna indietro con ' + n3(K) + ' J.' : 'Non torna indietro: va a ' + n3(R.v1f) + ' m/s.' }; },
     aiuto: 'Troppo leggero: è veloce ma pesa poco. Troppo pesante: non torna indietro. Cerca in mezzo e guarda K₁.', mostra: function () { A.metti({ m1: 0.928 }, { via: true }); }, spiega: 'K₁′ ∝ m(3M − m)²/(M + m)² è massima per m = (2√3 − 3)M = 0,928 kg.' },
    { nome: 'Fermi tutti e due', testo: 'I carrelli restano attaccati (e = 0). Scegli v₂ perché dopo l’urto stiano fermi: tutta l’energia va persa.', prepara: A.sfida({ m1: 3, m2: 1.5, v1: 2, v2: 0, e: 0 }, { fissi: ['m1', 'm2', 'v1', 'e'] }),
     verifica: function () { var R = st.M.R; return { ok: Math.abs(R.vcm) < 0.02 && st.M.urto, testo: 'Dopo l’urto vanno a ' + n3(R.vcm) + ' m/s.' }; },
     aiuto: 'Attaccati vanno a v_cm: deve essere zero la quantità di moto totale.', mostra: function () { A.metti({ v2: -4 }, { via: true }); }, spiega: '3·2 + 1,5·v₂ = 0 ⇒ v₂ = −4 m/s.' },
    { nome: 'Un quarto in calore', testo: 'Masse uguali, il secondo è fermo: regola la restituzione perché si perda un quarto dell’energia (errore 1%).', prepara: A.sfida({ m1: 2, m2: 2, v1: 6, v2: 0, e: 1 }, { fissi: ['m1', 'm2', 'v1', 'v2'] }),
     verifica: function () { var R = st.M.R, f = R.persa / R.Ki; return { ok: Math.abs(f - 0.25) <= 0.01, testo: 'Si perde il ' + g.Lab.dec(100 * f, 1) + '%.' }; },
     aiuto: 'Dal CM ogni carrello ha metà dell’energia relativa: si perde la frazione 1 − e² di quella.', mostra: function () { A.metti({ e: 0.71 }, { via: true }); }, spiega: 'Con masse uguali e uno fermo la parte relativa è metà del totale: (1 − e²)/2 = 1/4 ⇒ e = 0,707.' }];
  }
 });
}
g.FisLab6 = g.FisLab6 || {}; g.FisLab6.urto1 = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, DA1: DA1, DA2: DA2, BORDO: BORDO } };
if (typeof module !== 'undefined') module.exports = g.FisLab6.urto1;
})(typeof window !== 'undefined' ? window : globalThis);
