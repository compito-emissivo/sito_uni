/* Fisica · Blocco 5 · Motore a potenza costante: il veicolo accelera sempre meno perché F = P/v. Il punto di lavoro scorre sull'iperbole F·v = P e il
 * rettangolo F × v cambia forma ma non area. Formule chiuse da potenza (atlante.js). Test: tests/lab_fisica_b5_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), PI = Math.PI;
function K5() { return (g.AtlasFisB5 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }
var GUADAGNO = 30; // il moto si mostra finché la velocità cresce di 30 m/s

function modello(p) { var W = K5().potenza(p); return { W: W, T: Math.min(3600, W.tempo(p.v0 + GUADAGNO)) }; }
function stato(p, M, t) { var v = M.W.v(t); return { v: v, x: M.W.x(t), F: v > 0 ? p.P / v : Infinity, a: v > 0 ? p.P / v / p.m : Infinity, W: p.P * t, K: 0.5 * p.m * v * v, K0: 0.5 * p.m * p.v0 * p.v0 }; }
function kW(P) { return P >= 1e6 ? n3(P / 1e6) + ' MW' : n3(P / 1e3) + ' kW'; }
function newton(f) { return !isFinite(f) ? '∞' : f >= 1e4 ? n3(f / 1e3) + ' kN' : n3(f) + ' N'; }
function massa(m) { return m >= 1e4 ? n3(m / 1e3) + ' t' : n3(m) + ' kg'; }

function veicolo(S, X, y, p, gira, z) { // z = grandezza
 var x = S.x, col = p.m >= 5e4 ? '#e2574c' : p.m >= 3000 ? '#3ccf8e' : '#4dd4ff'; x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 8 * S.k;
 function ruota(a, r) { x.save(); x.shadowColor = 'transparent'; x.translate(X + a, y - r); x.rotate(gira / r); x.fillStyle = '#141c3a'; x.strokeStyle = '#dfe7ff'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.stroke(); x.lineWidth = 1.4; x.beginPath(); for (var i = 0; i < 3; i++) { x.moveTo(-r * 0.75 * Math.cos(i * PI / 3), -r * 0.75 * Math.sin(i * PI / 3)); x.lineTo(r * 0.75 * Math.cos(i * PI / 3), r * 0.75 * Math.sin(i * PI / 3)); } x.stroke(); x.restore(); }
 x.fillStyle = col;
 if (p.m >= 5e4) { [0, 1].forEach(function (c) { x.fillStyle = c ? '#6f80bd' : col; S.tondo(X - 60 * z - c * 132 * z, y - 58 * z, 124 * z, 48 * z, c ? 5 : 12 * z); x.fill(); x.fillStyle = 'rgba(215,232,255,.85)'; if (c) for (var i = 0; i < 4; i++) { S.tondo(X - 180 * z + i * 28 * z, y - 48 * z, 18 * z, 15 * z, 2); x.fill(); } else { S.tondo(X + 34 * z, y - 50 * z, 20 * z, 17 * z, 4); x.fill(); } }); [-172, -98, -40, -14, 30, 48].forEach(function (a) { ruota(a * z, 9 * z); }); }
 else if (p.m >= 3000) { S.tondo(X - 46 * z, y - 46 * z, 72 * z, 32 * z, 5); x.fill(); S.tondo(X - 44 * z, y - 78 * z, 40 * z, 36 * z, 5); x.fill(); x.fillStyle = 'rgba(215,232,255,.85)'; S.tondo(X - 36 * z, y - 71 * z, 26 * z, 20 * z, 3); x.fill(); ruota(-26 * z, 21 * z); ruota(26 * z, 13 * z); }
 else { x.beginPath(); x.moveTo(X - 62 * z, y - 12 * z); x.lineTo(X - 62 * z, y - 30 * z); x.quadraticCurveTo(X - 40 * z, y - 36 * z, X - 30 * z, y - 52 * z); x.lineTo(X + 14 * z, y - 52 * z); x.quadraticCurveTo(X + 34 * z, y - 36 * z, X + 60 * z, y - 30 * z); x.quadraticCurveTo(X + 66 * z, y - 20 * z, X + 62 * z, y - 12 * z); x.closePath(); x.fill(); x.fillStyle = 'rgba(215,232,255,.85)'; x.beginPath(); x.moveTo(X - 24 * z, y - 47 * z); x.lineTo(X + 10 * z, y - 47 * z); x.lineTo(X + 24 * z, y - 33 * z); x.lineTo(X - 32 * z, y - 33 * z); x.closePath(); x.fill(); ruota(-36 * z, 12 * z); ruota(36 * z, 12 * z); }
 x.restore();
}
function disegna(S, st) {
 var p = st.p, M = st.M, q = stato(p, M, st.t), s2 = S.stretta, x = S.x, y = s2 ? 118 : 176, vx = s2 ? 190 : 400, px = q.x * 9, i, vmax = p.v0 + GUADAGNO, fine = st.T;
 // paesaggio che scorre (monti lontani più piano)
 [[0.12, 58, '#1c2752', 240], [0.35, 30, '#26346b', 150]].forEach(function (w) { x.fillStyle = w[2]; var s = (px * w[0]) % w[3], h = w[1] * (s2 ? 0.7 : 1); x.beginPath(); x.moveTo(S.x0, y); for (i = -1; S.x0 - s + i * w[3] < S.x1 + w[3]; i++) { var a = S.x0 - s + i * w[3]; x.lineTo(a, y); x.quadraticCurveTo(a + w[3] / 2, y - 2 * h, a + w[3], y); } x.closePath(); x.fill(); });
 F.suolo(S, y, { h: s2 ? 18 : 26, scorre: px }); var pd = 50, s1 = px % (pd * 9); for (i = -1; i < 4; i++) { var pal = S.x0 + i * pd * 9 - s1 + (S.x1 - S.x0) / 2; if (pal > S.x0 && pal < S.x1) { S.riga(pal, y, pal, y - 26, '#dfe7ff', 2.4); S.scrivi(g.Lab.dec(Math.round((q.x + (pal - vx) / 9) / pd) * pd, 0) + ' m', pal, y + S.dim(12) + (s2 ? 2 : 6), { a: 'center', d: 12, c: '#dfe7ff', f: 'rgba(20,28,58,.8)' }); } }
 veicolo(S, vx, y, p, px, s2 ? 0.72 : 1); if (st.cop) S.scrivi('v_0 = ' + n3(p.v0) + ' m/s', vx, y - (s2 ? 62 : 88), { a: 'center', d: 14, p: 700, c: F.C.v });
 var naso = vx + (s2 ? 48 : 66), Fr = p.P / Math.max(vmax * 0.35, 1); if (!st.cop) { F.vettore(S, naso, y - (s2 ? 20 : 28), Math.min(s2 ? 105 : 250, (s2 ? 60 : 130) * Math.min(q.F, 1e12) / Fr), 0, 'F = P/v', F.C.forza); F.vettore(S, vx, y - (s2 ? 58 : 84), q.v / vmax * (s2 ? 90 : 170), 0, 'v', F.C.v); }
 // piano (v, F) con l'iperbole F·v = P e il rettangolo di area P
 var R = s2 ? { a: 46, b: 164, w: 326, h: 128 } : { a: 84, b: 236, w: 716, h: 208 }, Fmax = p.P / Math.max(p.v0, vmax * 0.12) * 1.12, m = F.mappa({ a: R.a, b: R.b, w: R.w, h: R.h, x0: 0, x1: vmax * 1.06, y0: 0, y1: Fmax, uguale: false }), mk = Fmax >= 2e3; S.car0 = { m: m, R: R, Fmax: Fmax, vmax: vmax };
 F.griglia(S, m, { x0: R.a, x1: R.a + R.w, y0: R.b, y1: R.b + R.h, n: s2 ? 5 : 9, numeri: false }); var pv = g.Lab.passoComodo(vmax, s2 ? 5 : 9), pf = g.Lab.passoComodo(Fmax, 4), sc = mk ? 1e3 : 1, nd = F.dp(pf / sc);
 var ye = R.b + R.h + S.dim(12) + 5, lv = S.largo('v (m/s)', { d: 13, p: 600 }); for (i = 0; m.X(i * pv) < R.a + R.w - lv - 14; i++) S.scrivi(g.Lab.dec(i * pv, F.dp(pv)), m.X(i * pv), ye, { a: 'center', d: 12, c: '#b8c1e3' }); for (i = 1; i * pf <= Fmax; i++) S.scrivi(g.Lab.dec(i * pf / sc, nd), R.a - 7, m.Y(i * pf), { a: 'right', b: 'middle', d: 12, c: '#b8c1e3' });
 S.scrivi('v (m/s)', R.a + R.w, ye, { a: 'right', d: 13, p: 600, c: F.C.v }); S.scrivi('F (' + (mk ? 'kN' : 'N') + ')', R.a, R.b - 7, { a: 'center', d: 13, p: 600, c: '#8df0c0' }); S.riga(R.a, R.b, R.a, R.b + R.h, '#9db0ee', 1.6); S.riga(R.a, R.b + R.h, R.a + R.w, R.b + R.h, '#9db0ee', 1.6);
 if (st.cop) { S.scrivi('F · v = P', R.a + R.w / 2, R.b + R.h / 2, { a: 'center', d: 15, c: '#b8c1e3' }); return; }
 var yF = Math.max(R.b, isFinite(q.F) ? m.Y(q.F) : R.b); if (isFinite(q.F)) { x.save(); x.fillStyle = 'rgba(60,207,142,.24)'; x.strokeStyle = '#3ccf8e'; x.lineWidth = 1.6; x.fillRect(R.a, yF, m.X(q.v) - R.a, R.b + R.h - yF); x.strokeRect(R.a, yF, m.X(q.v) - R.a, R.b + R.h - yF); x.restore(); }
 x.save(); x.beginPath(); x.rect(R.a, R.b, R.w, R.h); x.clip(); x.strokeStyle = '#ffd24a'; x.lineWidth = 2.6; x.beginPath(); for (i = 0; i <= 200; i++) { var v = p.P / Fmax + (vmax * 1.06 - p.P / Fmax) * i / 200; if (i) x.lineTo(m.X(v), m.Y(p.P / v)); else x.moveTo(m.X(v), m.Y(p.P / v)); } x.stroke(); x.restore();
 if (st.vedi.rett && q.v > 0) { var ar = 'area F·v = P = ' + kW(p.P), oa = { d: 14, p: 700, c: '#c9f7e0' }, wr = m.X(q.v) - R.a, hr = R.b + R.h - yF; // dentro il rettangolo se ci sta, se no in alto a destra, dove la curva non passa mai
  if (wr > S.largo(ar, oa) + 20 && hr > S.dim(14) + 12) { oa.a = 'center'; oa.b = 'middle'; S.scrivi(ar, R.a + wr / 2, yF + hr / 2, oa); } else { oa.a = 'right'; S.scrivi(ar, R.a + R.w - 4, R.b + S.dim(14) + 2, oa); } }
 if (isFinite(q.F) && q.F <= Fmax) { x.save(); x.fillStyle = '#fff'; x.beginPath(); x.arc(m.X(q.v), m.Y(q.F), 6, 0, 7); x.fill(); x.restore(); var tf = newton(q.F), bordo = m.X(q.v) + 15 + S.largo(tf, { d: 14, p: 700 }) > S.x1; S.scrivi(tf, m.X(q.v) + (bordo ? 6 : 11), m.Y(q.F) - (bordo ? 14 : 8), { a: bordo ? 'right' : 'left', d: 14, p: 700, f: 'rgba(9,13,30,.6)' }); }
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(5, 'potenza', [
 { id: 'b5-Q7', nome: 'da ferma a 6 m/s con 6 kW', par: { P: 6000, m: 1000, v0: 0 }, nota: 'Pt = ½mv²: servono 18 kJ, a 6 kW fanno 3 s. Ferma il tempo a 3 s e leggi v.' },
 { id: 'b5-S6.7b', nome: 'trattore da fermo: quanto tempo', par: { P: 6e4, m: 5000, v0: 0 }, nota: 'Il testo è a lettere: qui P = 60 kW e massa equivalente M + 4m = 5000 kg (i cingoli contano di più: K = (M/2 + 2m)v²). v cresce come √t, x come t^(3/2).' },
 { id: 'b5-S6.7c', nome: 'trattore da fermo: legge oraria', par: { P: 6e4, m: 5000, v0: 0 }, nota: 'Numeri scelti qui: P = 60 kW, M/2 + 2m = 2500 kg. x = (2/3)√24·t^(3/2) = 3,27·t^(3/2): dopo 10 s 103 m.' },
 { id: 'ex-A1-2223-1a', nome: 'locomotiva: massa del treno', par: { P: 1.5e6, m: 2.0571e6, v0: 10 }, nota: 'P = 1,5 MW, treno da 2,06·10⁶ kg: da 10 a 25 m/s ci mette 6 minuti e fa 6,69 km. Fermati a 360 s con il cursore del tempo.' },
 { id: 'ex-A1-2223-1b', nome: 'locomotiva: v(t)', par: { P: 1.5e6, m: 2.0571e6, v0: 10 }, nota: 'È v² a crescere in modo uniforme: a metà tempo, 180 s, v = √((10² + 25²)/2) = 19,0 m/s, più dei 17,5 della media.' },
 { id: 'ex-A1-2223-1c', nome: 'locomotiva: forza', par: { P: 1.5e6, m: 2.0571e6, v0: 10 }, nota: 'F = P/v: 150 kN alla partenza, 60 kN quando va a 25 m/s. Il rettangolo F × v cambia forma ma non area.' },
 { id: 'ex-A1-2223-1d', nome: 'locomotiva: strada', par: { P: 1.5e6, m: 2.0571e6, v0: 10 }, nota: 'x = m(V₂³ − V₁³)/(3P) = 6,69 km. Fermati a 360 s, quando arriva a 25 m/s, e leggi la strada.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'potenza', nome: 'Veicolo spinto da un motore a potenza costante, con il grafico forza e velocità', file: 'potenza-costante',
  intro: 'Il motore dà sempre la stessa potenza: più il veicolo va forte, meno forza gli resta. Il rettangolo F × v cambia forma, non area. Trascina i pomelli.',
  par: { P: 1.5e6, m: 2.06e6, v0: 10 }, larga: [860, 480], stretta: [390, 318],
  modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna,
  compiti: COMPITI,
  vedi: [['rett', 'Area = potenza'], ['cost', 'Confronto a forza costante']],
  comandi: function (C) {
   return [C.gruppo('Motore e veicolo', [C.cur('P', { nome: 'potenza P', um: 'W', min: 1e3, max: 3e6, log: true, testo: function (v) { return kW(v); } }), C.cur('m', { nome: 'massa m', um: 'kg', min: 100, max: 3e6, log: true, testo: massa }), C.cur('v0', { nome: 'parte da v₀', min: 0, max: 30, passo: 0.5, unita: 'm/s', dec: 1 })])];
  },
  maniglie: function (S, st, A) {
   var z = S.car0, p = st.p; if (!z) return []; var vp = z.vmax * 0.8;
   return [{ id: 'P', par: 'P', nome: 'potenza, curva F·v = P', x: z.m.X(vp), y: z.m.Y(p.P / vp), verso: 'y', segno: 10, muovi: function (x, y) { var f = Math.max(z.m.y(y), z.Fmax * 0.01); A.imposta('P', F.lim(parseFloat((f * vp).toPrecision(3)), 1e3, 3e6)); }, passo: function (dx, dy, gr) { A.imposta('P', F.lim(parseFloat((p.P * Math.pow(1.05, (dx - dy) * (gr ? 5 : 1))).toPrecision(3)), 1e3, 3e6)); }, valore: function () { return kW(p.P); } },
    A.man({ par: 'v0', nome: 'velocità di partenza', x: z.m.X(p.v0), y: z.R.b + z.R.h, verso: 'x', segno: 9, val: function (x) { return z.m.x(x); }, passo: 0.5, min: 0, max: 30, unita: 'm/s', dec: 1 })];
  },
  letture: [{ id: 'v', nome: 'velocità', unita: 'm/s', t: false }, { id: 'F', nome: 'forza P/v', t: false }, { id: 'a', nome: 'accelerazione', unita: 'm/s²', t: false }, { id: 'x', nome: 'strada', unita: 'm', t: false }, { id: 'W', nome: 'energia data P·t', unita: 'J', t: false }],
  valori: function (st) { var q = stato(st.p, st.M, st.t); return { v: n3(q.v), F: newton(q.F), a: n3(q.a), x: n3(q.x), W: n3(q.W) }; },
  grandezze: [{ id: 'T', nome: 'tempo per guadagnare ' + GUADAGNO + ' m/s', unita: 's', num: function (st) { return st.M.W.tempo(st.p.v0 + GUADAGNO); } }, { id: 'd', nome: 'strada per guadagnare ' + GUADAGNO + ' m/s', unita: 'm', num: function (st) { return st.M.W.strada(st.p.v0 + GUADAGNO); } },
   { id: 'E', nome: 'energia per guadagnare ' + GUADAGNO + ' m/s', unita: 'J', num: function (st) { return st.p.P * st.M.W.tempo(st.p.v0 + GUADAGNO); } }, { id: 'F0', nome: 'forza alla partenza', unita: 'N', num: function (st) { return st.p.v0 > 0 ? stato(st.p, st.M, 0).F : NaN; } }, { id: 'a0', nome: 'accelerazione alla partenza', unita: 'm/s²', num: function (st) { return st.p.v0 > 0 ? stato(st.p, st.M, 0).a : NaN; } }], dipende: [['P', 'T']],
  leggi: function () { var v = '; con $v₁ = v₀ + ' + GUADAGNO + '$ m/s'; return { T: 'T = m (v₁² − v₀²)/(2 P)' + v, d: 'd = m (v₁³ − v₀³)/(3 P)' + v, E: 'E = ½ m (v₁² − v₀²)' + v, F0: 'F = P/v₀', a0: 'a = P/(m v₀)' }; },
  conti: function (st) {
   var p = st.p, M = st.M, W = M.W, v = p.v0 + 15; return [
    ['velocità', 'P·t = ½m(v² − v₀²) ⇒ v = √(v₀² + 2Pt/m); dopo ' + n3(M.T) + ' s: <b>' + n3(W.v(M.T)) + ' m/s</b>'],
    ['strada', 'x = m(v³ − v₀³)/(3P); dopo ' + n3(M.T) + ' s: <b>' + n3(W.x(M.T)) + ' m</b>'],
    ['forza', p.v0 > 0 ? 'all’inizio P/v₀ = <b>' + newton(p.P / p.v0) + '</b>, poi cala' : 'da fermo P/v sarebbe infinita: un motore vero, da fermo, non riesce a dare tutta la potenza'],
    ['per arrivare a ' + n3(v) + ' m/s', 't = m(v² − v₀²)/(2P) = <b>' + n3(W.tempo(v)) + ' s</b>, in ' + n3(W.strada(v)) + ' m']];
  },
  grafici: [{ titolo: 'Velocità nel tempo', nome: 'velocità in funzione del tempo', alto: 170,
   dati: function (st) { var p = st.p, M = st.M, a0 = p.v0 > 0 ? p.P / p.v0 / p.m : 0; return { x: { nome: 't', unita: 's', min: 0, max: M.T }, y: { nome: 'v', unita: 'm/s', max: (p.v0 + GUADAGNO) * 1.08 }, serie: [{ id: 'v', nome: 'potenza costante', colore: F.C.v, f: M.W.v }].concat(st.vedi.cost && a0 ? [{ id: 'c', nome: 'se la forza restasse P/v₀', colore: '#b8c1e3', f: function (t) { var v = p.v0 + a0 * t; return v <= (p.v0 + GUADAGNO) * 1.1 ? v : NaN; } }] : []) }; },
   istante: function (st) { return { punti: [{ x: st.t, y: st.M.W.v(st.t), colore: '#fff' }] }; } }],
  descrivi: function (st) { var q = stato(st.p, st.M, st.t); return 'Potenza ' + kW(st.p.P) + ', massa ' + massa(st.p.m) + ': velocità ' + n3(q.v) + ' m/s, forza ' + newton(q.F) + ', strada ' + n3(q.x) + ' m.'; },
  domande: [['ptempo', 'tempo per arrivare a v'], ['pforza', 'forza a una certa velocità'], ['pstrada', 'strada percorsa']], genera: function (t) { return K5().genPotenza(t); },
  momento: function (e, st) { var m = /a (\d+) m\/s|è (\d+) m\/s/g, k, v = null; while ((k = m.exec(e.testo.replace(/.*Quant/, 'Quant')))) v = +(k[1] || k[2]); return v === null ? null : st.M.W.tempo(v); },
  sfide: function (A, st) {
   return [
    { nome: 'In 10 secondi a 100 km/h', testo: 'Un’auto di 1200 kg parte da ferma: che potenza costante serve per arrivare a 100 km/h (27,8 m/s) in 10 s? (errore 3%)', prepara: A.sfida({ P: 2e4, m: 1200, v0: 0 }, { fissi: ['m', 'v0'] }),
     verifica: function () { var t = st.M.W.tempo(27.78); return { ok: Math.abs(t - 10) <= 0.3, testo: 'Così ci mette ' + n3(t) + ' s.' }; }, aiuto: 'Tutta l’energia del motore diventa cinetica: P·t = ½mv².', mostra: function () { A.metti({ P: 46300 }, { via: true }); }, spiega: 'P = ½·1200·27,8²/10 = 46,3 kW.' },
    { nome: 'Quanto pesa il treno?', testo: 'Con P = 1,5 MW il treno passa da 10 a 25 m/s in 6 minuti (appello dell’08/06/2023). Trova la massa (errore 2%).', prepara: A.sfida({ P: 1.5e6, m: 5e5, v0: 10 }, { fissi: ['P', 'v0'] }),
     verifica: function () { var t = st.M.W.tempo(25); return { ok: Math.abs(t - 360) <= 7.2, testo: 'Così a 25 m/s arriva dopo ' + n3(t) + ' s, non 360.' }; }, aiuto: 'm = 2P·t/(v² − v₀²).', mostra: function () { A.metti({ m: 2.06e6 }, { via: true }); }, spiega: 'm = 2·1,5·10⁶·360/(625 − 100) = 2,06·10⁶ kg.' },
    { nome: 'La forza che resta', testo: 'Un trattore di 5 t deve avere ancora 4,0 kN di forza motrice quando va a 15 m/s (errore 2%). Che potenza serve?', prepara: A.sfida({ P: 2e4, m: 5000, v0: 2 }, { fissi: ['m', 'v0'] }),
     verifica: function () { var f = st.p.P / 15; return { ok: Math.abs(f - 4000) <= 80, testo: 'A 15 m/s la forza è ' + newton(f) + '.' }; }, aiuto: 'P = F·v, nello stesso istante.', mostra: function () { A.metti({ P: 6e4 }, { via: true }); }, spiega: 'P = 4000·15 = 60 kW.' }];
  }
 });
}
g.FisLab5 = g.FisLab5 || {}; g.FisLab5.potenza = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato } };
if (typeof module !== 'undefined') module.exports = g.FisLab5.potenza;
})(typeof window !== 'undefined' ? window : globalThis);
