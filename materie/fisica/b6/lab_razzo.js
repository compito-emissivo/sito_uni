/* Fisica · Blocco 6 · Razzo che espelle gas a velocità u rispetto a sé, nello spazio o dalla rampa. Velocità e spinta da razzo (atlante.js); qui la
 * quota, l'attesa sulla rampa se la spinta non basta, il gas già uscito (nello spazio il centro di massa di tutto resta fermo) e il confronto con
 * lo stesso propellente sparato in n colpi uguali (scheda 8, es. 14). Test: tests/lab_fisica_b6_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), GR = 9.81, PI = Math.PI;
function K6() { return (g.AtlasFisB6 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }

/* propellente sparato in n colpi uguali, ognuno a u rispetto al razzo prima dello sparo: velocità dopo k colpi */
function colpi(p, n, k) { var mu = p.M0 * (1 - p.fr) / n, v = 0, i; for (i = 0; i < k; i++) v += p.u * mu / (p.M0 - i * mu); return v; }
function modello(p) {
 var R = K6().razzo(p), t0 = 0, mai = false; // t0: quanto resta sulla rampa prima che la spinta superi il peso
 if (p.vert && R.spinta < p.M0 * GR) { t0 = (p.M0 - R.spinta / GR) / p.q; if (t0 >= R.tb) { t0 = R.tb; mai = true; } }
 var M = { R: R, t0: t0, mai: mai, Ms: p.M0 - p.q * t0, g: p.vert ? GR : 0, T: R.tb }; if (!mai) { var z = stato(p, M, R.tb), giu = p.vert ? (z.v + Math.sqrt(Math.max(0, z.v * z.v + 2 * GR * z.y))) / GR : Infinity; M.T = R.tb + Math.min(0.2 * R.tb, giu); } M.fine = stato(p, M, R.tb); return M;
}
function stato(p, M, t) {
 var tb = M.R.tb, tt = Math.min(t, tb), m = p.M0 - p.q * tt, acceso = t < tb, v = 0, y = 0, a = 0, d = tt - M.t0, l;
 if (d > 0) { l = Math.log(M.Ms / m); v = p.u * l - M.g * d; y = p.u * (d - m / p.q * l) - 0.5 * M.g * d * d; }
 if (!M.mai && t >= M.t0) a = (acceso ? p.u * p.q / m : 0) - M.g;
 if (t > tb && !M.mai) { d = t - tb; y += v * d - 0.5 * M.g * d * d; v -= M.g * d; }
 return { m: m, v: v, y: y, a: a, acceso: acceso, prop: 1 - tt / tb, spinta: acceso ? M.R.spinta : 0 };
}
/* gas uscito all'istante te: dove sta all'istante t (solo nello spazio: nessuna forza) */
function gas(p, M, te, t) { var z = stato(p, M, te); return { x: z.y + (z.v - p.u) * (t - te), v: z.v - p.u }; }

function disegna(S, st) {
 var p = st.p, M = st.M, R = M.R, q = stato(p, M, st.t), s2 = S.stretta, x = S.x, cop = st.cop, i, W0 = s2 ? 134 : 270, cx = S.x0 + (s2 ? 68 : 138), basso = s2 ? 300 : 408;
 // cielo con le stelle che scorrono: più veloce va, più lunghe
 x.save(); x.beginPath(); x.rect(S.x0, S.y0, W0 - S.x0, S.y1 - S.y0); x.clip(); var gr = x.createLinearGradient(0, S.y0, 0, S.y1), alto = p.vert ? F.lim(q.y / 60000, 0, 1) : 1; gr.addColorStop(0, '#060a1c'); gr.addColorStop(1, alto < 1 ? 'rgba(' + Math.round(60 - 50 * alto) + ',' + Math.round(110 - 94 * alto) + ',' + Math.round(170 - 130 * alto) + ',1)' : '#0a1030'); x.fillStyle = gr; x.fillRect(S.x0, S.y0, W0 - S.x0, S.y1 - S.y0);
 var corsa = Math.log(1 + Math.abs(q.y) / 40) * 260, coda = F.lim(Math.abs(q.v) / 90, 1.6, s2 ? 22 : 34), hh = S.y1 - S.y0; x.strokeStyle = 'rgba(230,238,255,' + (0.25 + 0.6 * alto) + ')'; x.lineWidth = 1.6; x.beginPath(); for (i = 0; i < 46; i++) { var sx = S.x0 + (i * 73.7) % (W0 - S.x0), sy = S.y0 + (i * 131.3 + corsa * (0.6 + (i % 5) * 0.2)) % hh; x.moveTo(sx, sy); x.lineTo(sx, sy + coda); } x.stroke(); x.restore(); S.riga(W0, S.y0, W0, S.y1, 'rgba(150,170,235,.35)', 1);
 // razzo in sezione: struttura e carico in alto, propellente sotto
 var Lr = s2 ? 170 : 236, lr = s2 ? 40 : 62, top = basso - Lr - (s2 ? 30 : 52), pf = basso - (s2 ? 30 : 52), hs = Lr * p.fr, yb = top + hs, hp = Lr * (1 - p.fr) * q.prop, r2 = lr / 2;
 if (p.vert && q.y < 400) { var ys = basso + (s2 ? 6 : 10) + q.y * 1.2; if (ys < S.y1) { x.save(); x.beginPath(); x.rect(S.x0, S.y0, W0 - S.x0, hh); x.clip(); F.suolo(S, ys, { x0: S.x0, x1: W0 }); S.riga(cx - lr, ys, cx - r2, pf + q.y * 1.2, '#7f8fc4', 4); S.riga(cx + lr, ys, cx + r2, pf + q.y * 1.2, '#7f8fc4', 4); x.restore(); } }
 x.save(); var fl = q.acceso && (st.t > 0 || !cop) ? F.lim(R.spinta / (p.M0 * GR), 0.1, 4) * (s2 ? 26 : 34) + (s2 ? 10 : 18) : 0; if (fl) { var on = 1 + 0.08 * Math.sin(st.t / (M.T || 1) * 900), gf = x.createLinearGradient(0, pf, 0, pf + fl * on + 20); gf.addColorStop(0, '#fff6c9'); gf.addColorStop(0.35, '#ffb03a'); gf.addColorStop(1, 'rgba(255,90,30,0)'); x.fillStyle = gf; x.beginPath(); x.moveTo(cx - r2 * 0.55, pf + 10); x.quadraticCurveTo(cx - r2 * 0.9, pf + fl * 0.5, cx, pf + fl * on + 14); x.quadraticCurveTo(cx + r2 * 0.9, pf + fl * 0.5, cx + r2 * 0.55, pf + 10); x.fill(); }
 x.fillStyle = '#8d9ccb'; x.beginPath(); x.moveTo(cx - r2 * 0.4, pf); x.lineTo(cx + r2 * 0.4, pf); x.lineTo(cx + r2 * 0.62, pf + (s2 ? 9 : 14)); x.lineTo(cx - r2 * 0.62, pf + (s2 ? 9 : 14)); x.closePath(); x.fill(); [-1, 1].forEach(function (l) { x.fillStyle = '#ff8fa8'; x.beginPath(); x.moveTo(cx + l * r2, pf - Lr * 0.17); x.lineTo(cx + l * (r2 + (s2 ? 13 : 20)), pf + (s2 ? 6 : 10)); x.lineTo(cx + l * r2, pf); x.closePath(); x.fill(); });
 function scafo() { x.beginPath(); x.moveTo(cx - r2, pf); x.lineTo(cx - r2, top); x.quadraticCurveTo(cx - r2 * 0.9, top - lr * 0.55, cx, top - lr * 0.85); x.quadraticCurveTo(cx + r2 * 0.9, top - lr * 0.55, cx + r2, top); x.lineTo(cx + r2, pf); x.closePath(); }
 scafo(); x.fillStyle = '#121a3a'; x.fill(); x.save(); scafo(); x.clip(); x.fillStyle = '#c9d5ff'; x.fillRect(cx - r2, top - lr, lr, lr + hs); x.fillStyle = '#ff9a3c'; x.fillRect(cx - r2, pf - hp, lr, hp); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(cx - r2, top - lr, lr * 0.22, Lr + lr); x.restore(); scafo(); x.strokeStyle = '#eef2ff'; x.lineWidth = 2; x.stroke(); x.restore(); S.riga(cx - r2, yb, cx + r2, yb, '#08122b', 2.4);
 if (hs > 34) S.scrivi('resta', cx, top + hs / 2 - 9, { a: 'center', b: 'middle', d: 12, p: 600, c: '#1a2347' }); if (hs > 16) S.scrivi(g.Lab.dec(p.fr * 100, 0) + '%', cx, top + hs / 2 + (hs > 34 ? 7 : 0), { a: 'center', b: 'middle', d: 13, p: 700, c: '#1a2347' }); if (hp > 18) S.scrivi('gas', cx, pf - hp / 2, { a: 'center', b: 'middle', d: 13, p: 700, c: '#3a1c00' });
 S.car0 = { cx: cx, top: top, Lr: Lr, yb: yb, pf: pf, fl: fl, r2: r2 };
 if (!cop && st.vedi.forze) { var kf = (s2 ? 44 : 62) / Math.max(R.spinta, p.vert ? p.M0 * GR : 0); if (q.spinta) F.vettore(S, cx - r2 - (s2 ? 16 : 30), pf - Lr * 0.28, 0, q.spinta * kf, s2 ? 'S' : 'spinta', F.C.forza, { d: 13 }); if (p.vert) F.vettore(S, cx - r2 - (s2 ? 16 : 30), pf - Lr * 0.28 + 8, 0, -q.m * GR * kf, 'Mg', F.C.peso, { d: 13 }); }
 // riquadro di destra: velocità, confronto e quantità di moto (o quota)
 var a = W0 + (s2 ? 12 : 26), w = (s2 ? 390 : 860) - a - (s2 ? 10 : 20), y = s2 ? 8 : 18, n = p.n, ve = p.u * Math.log(1 / p.fr);
 S.scrivi(cop ? 'v = ?' : 'v = ' + n3(q.v) + ' m/s', a, y + S.dim(s2 ? 19 : 26), { d: s2 ? 19 : 26, p: 700, c: F.C.v }); if (!s2 || !cop) S.scrivi(cop ? '' : 'massa ' + n3(q.m) + ' kg   a = ' + n3(q.a) + ' m/s²', a, y + (s2 ? 42 : 54), { d: 13.5, c: '#dfe7ff' }); y += s2 ? 54 : 74;
 y += F.barre(S, a, y, w, [{ nome: s2 ? 'tutto in un colpo' : 'tutto il gas in un colpo solo', v: R.colpo, col: '#8f9fd8', testo: n3(R.colpo) + ' m/s' }, { nome: (s2 ? 'in ' : 'lo stesso gas in ') + n + (n === 1 ? ' colpo' : ' colpi uguali'), v: colpi(p, n, n), col: '#4dd4ff', testo: n3(colpi(p, n, n)) + ' m/s' }, { nome: s2 ? 'getto continuo' : 'getto continuo: u·ln(M₀/M finale)', v: ve, col: F.C.v, testo: n3(ve) + ' m/s' }], { max: Math.max(ve, p.u) * 1.04, h: s2 ? 9 : 14, coperto: cop, limite: p.u });
 if (!cop) S.scrivi(s2 ? 'riga arancione = u' : 'velocità finale nello spazio; la riga arancione è u, la velocità del gas', a, y + (s2 ? 6 : 8), { d: 12, c: '#b8c1e3' }); y += s2 ? 16 : 34;
 if (cop) { S.scrivi('?', a + w / 2, (y + S.y1) / 2, { a: 'center', b: 'middle', d: 24, p: 700, c: '#b8c1e3' }); return; }
 if (!p.vert) {
  // nuvola di gas lungo la rotta, vista da ferma: il centro di massa non si muove
  var T = M.T, x0 = -p.u * T, x1 = Math.max(M.fine.y + M.fine.v * (T - R.tb), p.u * T * 0.15), m2 = F.mappa({ a: a + 6, b: 0, w: w - 12, h: 1, x0: x0, x1: x1, y0: 0, y1: 1, uguale: false }), yl = y + (s2 ? 62 : 92), N = 60, tt = Math.min(st.t, R.tb); S.scrivi(s2 ? 'gas e razzo, da fermo' : 'gas e razzo visti da chi sta fermo, in scala', a, y + S.dim(13), { d: 13, p: 600, c: '#dfe7ff' });
  S.riga(a, yl, a + w, yl, 'rgba(160,180,240,.4)', 1.4); for (i = 0; i < N; i++) { var te = (i + 0.5) / N * R.tb; if (te > tt) break; var G = gas(p, M, te, st.t); x.fillStyle = G.v < 0 ? 'rgba(255,154,60,.8)' : 'rgba(255,226,120,.95)'; x.beginPath(); x.arc(m2.X(G.x), yl + ((i * 7) % 5 - 2) * (s2 ? 2.4 : 4), s2 ? 2 : 3, 0, 7); x.fill(); }
  var xr = m2.X(q.y); x.save(); x.fillStyle = '#c9d5ff'; x.beginPath(); x.moveTo(xr + (s2 ? 9 : 14), yl); x.lineTo(xr - (s2 ? 6 : 8), yl - (s2 ? 5 : 8)); x.lineTo(xr - (s2 ? 6 : 8), yl + (s2 ? 5 : 8)); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.strokeStyle = '#08122b'; x.beginPath(); var xo = m2.X(0); x.moveTo(xo, yl - 7); x.lineTo(xo + 7, yl); x.lineTo(xo, yl + 7); x.lineTo(xo - 7, yl); x.closePath(); x.fill(); x.stroke(); x.restore(); S.scrivi('CM: resta qui', xo, yl + (s2 ? 26 : 34), { a: xo > a + w - 60 ? 'right' : 'center', d: 12.5, p: 700 }); if (st.t > 0 && !s2) S.scrivi('indietro', a, yl - 22, { d: 12, c: '#ffb56b' });
  if (!s2 && st.t > 0 && q.v > p.u) S.scrivi('da qui anche il gas va in avanti: v > u', a + w, yl - 22, { a: 'right', d: 12.5, p: 600, c: '#ffe278' });
  // quantità di moto
  var pr = q.m * q.v, pm = Math.max(p.M0 * p.fr * ve, p.M0 * p.u / Math.E * 1.0001) * 1.05, yq = yl + (s2 ? 42 : 66), ce = a + w / 2, kp = (w / 2 - 10) / pm; if (S.y1 - yq > (s2 ? 26 : 40)) { S.riga(ce, yq, ce, yq + (s2 ? 22 : 34), 'rgba(255,255,255,.6)', 1.4); F.vettore(S, ce, yq + (s2 ? 12 : 18), pr * kp, 0, '', '#4dd4ff', { sp: 5 }); F.vettore(S, ce, yq + (s2 ? 12 : 18), -pr * kp, 0, '', '#ff9a3c', { sp: 5 }); S.scrivi(s2 ? 'p gas' : 'quantità di moto del gas', a, yq + (s2 ? 34 : 54), { d: 12.5, p: 600, c: '#ffb56b' }); S.scrivi(s2 ? 'p razzo' : 'quantità di moto del razzo: uguale e opposta', a + w, yq + (s2 ? 34 : 54), { a: 'right', d: 12.5, p: 600, c: '#8fe3ff' }); }
 } else {
  var ym = Math.max(stato(p, M, M.T).y, 1), aq = a + (s2 ? 62 : 96), b0 = S.y1 - (s2 ? 24 : 34), b1 = y + (s2 ? 24 : 34), ky = (b0 - b1) / ym, pr2 = g.Lab.passoComodo(ym, 4), km = ym > 5000; S.scrivi('quota', a, y + S.dim(13), { d: 13, p: 600, c: '#dfe7ff' }); S.riga(aq, b0, aq, b1, 'rgba(160,180,240,.6)', 1.6); for (i = 0; i * pr2 <= ym; i++) { S.riga(aq - 5, b0 - i * pr2 * ky, aq, b0 - i * pr2 * ky, '#b8c1e3', 1.3); S.scrivi(km ? g.Lab.dec(i * pr2 / 1000, F.dp(pr2 / 1000)) + ' km' : g.Lab.dec(i * pr2, F.dp(pr2)) + ' m', aq - 9, b0 - i * pr2 * ky, { a: 'right', b: 'middle', d: 12, c: '#b8c1e3' }); }
  F.traccia(S, function (t) { return [aq + 20, b0 - stato(p, M, t).y * ky]; }, st.t, F.passoTraccia(M.T), { col: 'rgba(255,210,74,.9)', linea: false, r: 3 }); var yr = b0 - q.y * ky; x.save(); x.fillStyle = '#c9d5ff'; x.beginPath(); x.moveTo(aq + 20, yr - 13); x.lineTo(aq + 14, yr + 3); x.lineTo(aq + 26, yr + 3); x.closePath(); x.fill(); x.restore(); if (!cop && !s2) S.scrivi('punti a intervalli di tempo uguali: si allontanano sempre di più', aq + 44, b0 - 4, { d: 12.5, c: '#b8c1e3' });
  var msg = M.mai ? 'la spinta non basta mai' : M.t0 > 0 ? 'resta sulla rampa ' + n3(M.t0) + ' s: spinta < Mg' : ''; if (msg) S.scrivi(msg, aq + (s2 ? 36 : 44), b1 + (s2 ? 20 : 30), { d: s2 ? 12.5 : 15, p: 700, c: '#ffb56b' });
 }
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(6, 'razzo', [
 { id: 'b6-Q6', nome: 'velocità con un quarto della massa', par: { M0: 1000, fr: 0.25, u: 2000, q: 10, vert: false }, nota: 'Δv = u ln(M₀/M) = 2000·ln 4 = 2,77 km/s. Massa e gas al secondo, scelti qui, non la cambiano.' },
 { id: 'b6-Q7', nome: 'spinta di 10 kg/s a 2500 m/s', par: { M0: 5000, fr: 0.5, u: 2500, q: 10, vert: false }, nota: 'S = qu = 10·2500 = 25 kN per tutto il volo. Massa scelta qui: cambiala, la spinta resta quella.' },
 { id: 'b6-S8.14', nome: 'mitragliatrice sul carrello', par: { M0: 100, fr: 0.8, u: 500, q: 2, vert: false, n: 20 }, nota: 'Al posto del razzo un carrello di 100 kg che spara 20 proiettili da 1 kg a 500 m/s: Vₙ = mu·Σ 1/(M − (k − 1)m) = 111 m/s, quasi come il getto continuo (112).' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'razzo', nome: 'Razzo che espelle gas, in sezione', file: 'razzo',
  intro: 'Sposta la paratia per decidere quanto propellente c’è e tira la fiamma per bruciarne di più al secondo. Il razzo avanza solo perché il gas va indietro.',
  par: { M0: 20000, fr: 0.25, u: 2500, q: 200, vert: false, n: 4 }, larga: [860, 500], stretta: [390, 372], quota: 0.5,
  modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna,
  compiti: COMPITI,
  vedi: [['forze', 'Forze']],
  comandi: function (C) {
   return [C.gruppo('Razzo', [C.scelta('vert', { nome: 'Dove', riga: true, opzioni: [[false, 'nello spazio'], [true, 'dalla rampa']] }), C.cur('fr', { nome: 'massa che resta f', min: 5, max: 95, passo: 1, scala: 100, unita: '%', dec: 0 }), C.cur('u', { nome: 'velocità del gas u', min: 100, max: 5000, passo: 50, unita: 'm/s', dec: 0 }), C.cur('q', { nome: 'gas al secondo q', min: 0.5, max: 3000, log: true, cifre: 3, unita: 'kg/s', numero: true }), C.cur('M0', { nome: 'massa iniziale M₀', min: 50, max: 100000, log: true, cifre: 3, unita: 'kg', numero: true }), C.cur('n', { nome: 'confronto: colpi', curva: false, min: 1, max: 60, passo: 1, dec: 0 })])];
  },
  maniglie: function (S, st, A) {
   var z = S.car0, p = st.p; if (!z || st.t > 0) return [];
   return [A.man({ id: 'fr', par: 'fr', nome: 'paratia: massa che resta alla fine', x: z.cx - z.r2 * 0.1, y: z.yb, verso: 'y', val: function (x, y) { return (y - z.top) / z.Lr; }, passo: 0.01, min: 0.05, max: 0.95, scala: 100, unita: '%', dec: 0, segnoY: -1 }),
    { id: 'q', par: 'q', nome: 'fiamma: gas al secondo', x: z.cx, y: z.pf + z.fl + 12, verso: 'y', muovi: function (x, y) { var s = S.stretta; A.imposta('q', parseFloat(F.lim((y - 12 - z.pf - (s ? 10 : 18)) / (s ? 26 : 34) * p.M0 * GR / p.u, 0.5, 3000).toPrecision(3))); }, passo: function (dx, dy, gr) { A.imposta('q', parseFloat(F.lim(p.q * Math.pow(1.03, (dx + dy) * (gr ? 5 : 1)), 0.5, 3000).toPrecision(3))); }, valore: function () { return n3(p.q) + ' kg/s'; } }];
  },
  letture: [{ id: 'S', nome: 'spinta', unita: 'N' }, { id: 'tb', nome: 'gas finito dopo', unita: 's' }, { id: 'vf', nome: 'v a gas finito', unita: 'm/s' }, { id: 'a0', nome: 'a alla partenza', unita: 'm/s²' }, { id: 'af', nome: 'a alla fine', unita: 'm/s²' }],
  valori: function (st) { var M = st.M, R = M.R, p = st.p; return { S: n3(R.spinta), tb: n3(R.tb), vf: n3(M.fine.v), a0: M.t0 > 0 ? '0' : n3(R.a0), af: M.mai ? '0' : n3(R.af) }; },
  dipende: [['q', 'vf']],
  leggi: function (p, M) {
   var R = { S: 'S = u q', tb: 't = (1 − f) M₀/q' }, g2 = p.vert ? ' − g' : '', su = '; parte subito: $u q ≥ M₀ g$', no = '; non si alza mai: $u q ≤ f M₀ g$', tardi = ': $u q < M₀ g$ e $u q > f M₀ g$'; R.a0 = 'a = u q/M₀' + g2; R.af = 'a = u q/(f M₀)' + g2; R.vf = 'v = u ln(1/f)' + (p.vert ? ' − g (1 − f) M₀/q' + su : ''); if (!p.vert) return R;
   if (M.mai) R.a0 = R.af = 'a = 0' + no, R.vf = 'v = 0' + no; else if (M.t0 > 0) { R.a0 = 'a = 0; all’inizio la spinta non basta: $u q < M₀ g$'; R.vf = 'v = u ln(u q/(f M₀ g)) − u + f M₀ g/q; aspetta sulla rampa e poi parte' + tardi; } else R.a0 += su; return R;
  },
  conti: function (st) {
   var p = st.p, M = st.M, R = M.R; return [
    ['in un attimo dt', 'escono q·dt kg a velocità u verso il basso: la quantità di moto che si portano via dà la spinta u·q = <b>' + n3(R.spinta) + ' N</b>'],
    ['equazione', 'M dv = −u dM' + (p.vert ? ' − Mg dt' : '') + ' ⇒ v = u·ln(M₀/M)' + (p.vert ? ' − gt' : '')],
    p.vert ? (M.mai ? ['rampa', 'la spinta è sempre sotto il peso: non parte'] : M.t0 > 0 ? ['rampa', 'parte quando M scende a u·q/g = ' + n3(M.Ms) + ' kg, dopo ' + n3(M.t0) + ' s: quel gas è sprecato'] : ['partenza', 'a = u·q/M₀ − g = <b>' + n3(R.a0) + ' m/s²</b>']) : ['numeri', 'v = ' + n3(p.u) + '·ln(1/' + n3(p.fr) + ') = <b>' + n3(R.dv) + ' m/s</b>'],
    ['a gas finito', 'dopo ' + n3(R.tb) + ' s: <b>' + n3(M.fine.v) + ' m/s</b>' + (p.vert && !M.mai ? ', la gravità ne ha tolti ' + n3(GR * (R.tb - M.t0)) : '')], ['a colpi', 'n colpi uguali danno u·μ·Σ 1/(M₀ − (k − 1)μ), con μ = propellente/n: più colpi, più ci si avvicina al logaritmo']];
  },
  grafici: [{ titolo: 'Velocità nel tempo', nome: 'velocità del razzo nel tempo, a getto continuo e a colpi', alto: 180,
   dati: function (st) { var p = st.p, M = st.M, tb = M.R.tb, S = [{ id: 'v', nome: 'getto continuo', colore: F.C.v, f: function (t) { return stato(p, M, t).v; } }]; if (!p.vert) S.push({ id: 'n', nome: p.n === 1 ? 'un colpo solo' : p.n + ' colpi', colore: '#4dd4ff', tratto: [6, 4], punti: gradini(p, M) }); return { x: { nome: 't', unita: 's', min: 0, max: M.T }, y: { nome: 'v', unita: 'm/s' }, serie: S, segni: [{ x: tb, nome: 'gas finito', colore: '#ff9a3c' }] }; },
   istante: function (st) { return { punti: [{ x: st.t, y: stato(st.p, st.M, st.t).v }] }; }, onx: function (t, st, A) { A.tempo(t); } },
   { titolo: 'Quanto conviene avere più propellente', nome: 'velocità finale divisa per u in funzione di M₀ su massa finale', alto: 140,
    dati: function (st) { return { x: { nome: 'M₀/M finale', unita: '', min: 1, max: 20 }, y: { nome: 'v/u', unita: '', min: 0 }, serie: [{ id: 'l', nome: 'getto continuo', colore: F.C.v, f: function (r) { return Math.log(r); } }, { id: 'c', nome: 'un colpo solo', colore: '#8f9fd8', tratto: [6, 4], f: function (r) { return 1 - 1 / r; } }], segni: [{ y: 1, nome: 'v = u', colore: '#ff9a3c' }] }; },
    istante: function (st) { return { punti: [{ x: 1 / st.p.fr, y: Math.log(1 / st.p.fr) }] }; }, onx: function (r, st, A) { A.imposta('fr', F.lim(Math.round(100 / r) / 100, 0.05, 0.95)); } }],
  descrivi: function (st) { var p = st.p, M = st.M, q = stato(p, M, st.t); return 'Razzo di ' + n3(p.M0) + ' kg ' + (p.vert ? 'dalla rampa' : 'nello spazio') + ', alla fine ne resta il ' + n3(p.fr * 100) + '%. Gas a ' + n3(p.u) + ' m/s, ' + n3(p.q) + ' kg al secondo, spinta ' + n3(M.R.spinta) + ' N. Dopo ' + n3(st.t) + ' s: massa ' + n3(q.m) + ' kg, velocità ' + n3(q.v) + ' m/s' + (p.vert ? ', quota ' + n3(q.y) + ' m' : '') + '. A gas finito va a ' + n3(M.fine.v) + ' m/s.'; },
  domande: [['rdv', 'nello spazio'], ['racc', 'partenza dalla rampa'], ['rfine', 'velocità dalla rampa']], genera: function (t) { return K6().genRazzo(t); },
  momento: function (e, st) { return e.tipo === 'racc' ? st.M.R.tb * 0.05 : st.M.R.tb; },
  sfide: function (A, st) {
   return [
    { nome: 'Veloce come il gas', testo: 'Nello spazio, u = 3000 m/s: quanta massa deve restare perché il razzo arrivi proprio a 3000 m/s? (errore 2%)', prepara: A.sfida({ M0: 20000, fr: 0.6, u: 3000, q: 200, vert: false }, { fissi: ['M0', 'u', 'q', 'vert'] }),
     verifica: function () { var v = st.M.R.dv; return { ok: Math.abs(v - 3000) <= 60, testo: 'Arriva a ' + n3(v) + ' m/s.' }; },
     aiuto: 'Serve ln(M₀/M) = 1.', mostra: function () { A.metti({ fr: 0.37 }, { via: true }); }, spiega: 'M/M₀ = 1/e = 0,368: per andare veloce come il gas bisogna buttare via il 63% della massa.' },
    { nome: 'Appena si stacca', testo: 'Dalla rampa, 20 tonnellate e u = 2500 m/s: trova il consumo più piccolo con cui parte subito (a iniziale tra 0 e 0,5 m/s²).', prepara: A.sfida({ M0: 20000, fr: 0.25, u: 2500, q: 60, vert: true }, { fissi: ['M0', 'fr', 'u', 'vert'] }),
     verifica: function () { var a = st.M.R.a0; return { ok: a >= 0 && a <= 0.5, testo: a < 0 ? 'La spinta è sotto il peso: resta sulla rampa ' + n3(st.M.t0) + ' s.' : 'Parte con a = ' + n3(a) + ' m/s².' }; },
     aiuto: 'Spinta u·q contro peso M₀g.', mostra: function () { A.metti({ q: 80 }, { via: true }); }, spiega: 'q ≥ M₀g/u = 20 000·9,81/2500 = 78,5 kg/s.' },
    { nome: 'A colpi, ma quasi uguale', testo: 'Con il 30% di massa finale, qual è il numero più piccolo di colpi che arriva almeno al 95% del getto continuo?', prepara: A.sfida({ M0: 20000, fr: 0.3, u: 2500, q: 200, vert: false, n: 2 }, { fissi: ['M0', 'fr', 'u', 'q', 'vert'] }),
     verifica: function () { var p = st.p, r = colpi(p, p.n, p.n) / st.M.R.dv, r1 = p.n > 1 ? colpi(p, p.n - 1, p.n - 1) / st.M.R.dv : 0; return { ok: r >= 0.95 && r1 < 0.95, testo: p.n + ' colpi arrivano al ' + g.Lab.dec(100 * r, 1) + '%' + (r1 >= 0.95 ? ': ne bastano meno.' : '.') }; },
     aiuto: 'Guarda la scaletta azzurra avvicinarsi alla curva, e le barre nella figura.', mostra: function () { var p = st.p, n = 1; while (n < 60 && colpi(p, n, n) < 0.95 * st.M.R.dv) n++; A.metti({ n: n }); A.tempo(st.M.T); }, spiega: 'Ogni colpo spinge anche il propellente che resta: con pochi colpi se ne trascina troppo. Con tanti colpi piccoli la somma diventa l’integrale, cioè il logaritmo.' },
    { nome: 'Meno tempo contro la gravità', testo: 'Dalla rampa con il 25% di massa finale: supera 3000 m/s senza che l’accelerazione finale vada oltre 20g (196 m/s²).', prepara: A.sfida({ M0: 20000, fr: 0.25, u: 2500, q: 120, vert: true }, { fissi: ['M0', 'fr', 'u', 'vert'] }),
     verifica: function () { var M = st.M; return { ok: M.fine.v >= 3000 && M.R.af <= 20 * GR, testo: 'A gas finito ' + n3(M.fine.v) + ' m/s, accelerazione finale ' + n3(M.R.af) + ' m/s².' }; },
     aiuto: 'La gravità toglie g per il tempo di accensione: bruciare in fretta conviene, ma M alla fine è piccola.', mostra: function () { A.metti({ q: 360 }, { via: true }); }, spiega: 'Servono 3466 − 9,81·t ≥ 3000, quindi t ≤ 47,5 s e q ≥ 316 kg/s; con 20g alla fine q ≤ 412 kg/s.' }];
  }
 });
}
/* scaletta dei colpi: il k-esimo a metà del suo intervallo */
function gradini(p, M) { var L = [[0, 0]], k, tb = M.R.tb, v = 0; for (k = 1; k <= p.n; k++) { var t = (k - 0.5) * tb / p.n; L.push([t, v]); v = colpi(p, p.n, k); L.push([t, v]); } L.push([M.T, v]); return L; }
g.FisLab6 = g.FisLab6 || {}; g.FisLab6.razzo = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, colpi: colpi, gas: gas } };
if (typeof module !== 'undefined') module.exports = g.FisLab6.razzo;
})(typeof window !== 'undefined' ? window : globalThis);
