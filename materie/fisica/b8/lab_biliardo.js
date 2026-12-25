/* Fisica · Blocco 8 · Palla da biliardo colpita da una stecca orizzontale a quota h: all'inizio striscia, poi rotola. A sinistra la palla da vicino
 * (la figura la segue: il panno scorre con le sue tacche), sotto il tavolo in scala. Velocità e tempi da biliardo (atlante.js).
 * Test: tests/lab_fisica_b8_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), GR = 9.81, PI = Math.PI;
function K8() { return (g.AtlasFisB8 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }

function modello(p) { var B = K8().biliardo(p), T = B.t > 1e-6 ? 1.6 * B.t : 12 * p.R / Math.max(B.v0, 1e-9); return { B: B, T: T, K0: 0.5 * p.m * B.v0 * B.v0 + 0.2 * p.m * p.R * p.R * B.w0 * B.w0, xf: B.x + B.vf * (T - B.t) }; }
function stato(p, M, t) {
 var B = M.B, u = Math.min(t, B.t), d = Math.max(0, t - B.t), v = B.v(t), wR = B.wR(t), K = 0.5 * p.m * v * v, Kr = 0.2 * p.m * wR * wR;
 return { x: B.v0 * u + 0.5 * B.a * u * u + B.vf * d, fi: B.w0 * u + 0.5 * B.alfa * u * u + B.wf * d, v: v, wR: wR, u: v - wR, Kt: K, Kr: Kr, Q: M.K0 - K - Kr, rotola: t >= B.t - 1e-12 };
}
/* barre con lo zero in mezzo: righe = [{nome, v, col, testo}] tra mn e mx */
function segnate(S, a, b, w, righe, mn, mx, o) {
 var x = S.x, d = S.dim(13), y = b, hh = o.h, z = a + w * (0 - mn) / (mx - mn);
 righe.forEach(function (r) {
  S.scrivi(r.nome, a, y + d * 0.8, { d: 13, c: '#b8c1e3' }); S.scrivi(o.coperto ? '?' : r.testo, a + w, y + d * 0.8, { a: 'right', d: 13, p: 700, c: r.col }); y += d * 1.2; x.save(); x.fillStyle = 'rgba(159,180,255,.13)'; S.tondo(a, y, w, hh, 4); x.fill();
  if (!o.coperto) { var l = r.v / (mx - mn) * w; x.fillStyle = r.col; x.fillRect(Math.min(z, z + l), y, Math.abs(l), hh); } x.restore(); S.riga(z, y - 3, z, y + hh + 3, 'rgba(255,255,255,.8)', 1.6); y += hh + d * 0.75;
 }); return y - b;
}

function disegna(S, st) {
 var p = st.p, M = st.M, B = M.B, q = stato(p, M, st.t), s2 = S.stretta, x = S.x, cop = st.cop, cx = s2 ? 156 : 268, r = s2 ? 52 : 86, yp = s2 ? 146 : 236, cy = yp - r, x1 = s2 ? 390 : 486, k = r / p.R, i;
 // panno con le tacche che scorrono: la figura segue la palla
 x.save(); x.beginPath(); x.rect(S.x0, yp, x1 - S.x0, s2 ? 34 : 46); x.clip(); var gr = x.createLinearGradient(0, yp, 0, yp + 46); gr.addColorStop(0, '#1f7a55'); gr.addColorStop(1, '#0d3a2a'); x.fillStyle = gr; x.fillRect(S.x0, yp, x1 - S.x0, 46);
 var tac = 0.05; while (tac * k < (s2 ? 74 : 90)) tac *= 2; for (i = Math.floor((q.x - cx / k) / tac); i * tac < q.x + (x1 - cx) / k; i++) { var X = cx + (i * tac - q.x) * k; S.riga(X, yp, X, yp + 9, '#d9ffee', 2); if (i >= 0) S.scrivi(g.Lab.dec(i * tac * 100, 0) + ' cm', X, yp + (s2 ? 24 : 30), { a: 'center', d: 12.5, p: 600, c: '#e6fff5' }); } x.restore(); S.riga(S.x0, yp, x1, yp, '#7be0b4', 2.4);
 F.ruota(S, cx, cy, r, -q.fi, 'sfera', F.C.due);
 // stecca
 var ys = cy - (p.hq - 1) * r, xs = cx - Math.sqrt(Math.max(0, r * r - (ys - cy) * (ys - cy))), gap = Math.min(p.J * (s2 ? 70 : 170), s2 ? 48 : 104) + 4; S.car0 = { cx: cx, cy: cy, r: r, xt: xs - gap, ys: ys, xs: xs };
 if (st.t === 0) {
  var L0 = s2 ? 200 : 330, xt = xs - gap; x.save(); x.beginPath(); x.moveTo(xt - L0, ys - (s2 ? 7 : 10)); x.lineTo(xt - 12, ys - 4); x.lineTo(xt - 12, ys + 4); x.lineTo(xt - L0, ys + (s2 ? 7 : 10)); x.closePath(); var gs = x.createLinearGradient(0, ys - 10, 0, ys + 10); gs.addColorStop(0, '#f0c987'); gs.addColorStop(1, '#8a5a24'); x.fillStyle = gs; x.fill(); x.fillStyle = '#f7f7ff'; x.fillRect(xt - 13, ys - 4, 8, 8); x.fillStyle = '#4d8dff'; x.fillRect(xt - 5, ys - 4, 5, 8); x.restore(); S.riga(xt + 2, ys, xs - 2, ys, 'rgba(255,255,255,.55)', 1.6, [4, 5]);
  S.riga(cx + r + 4, ys, cx + r + (s2 ? 14 : 26), ys, 'rgba(255,255,255,.4)', 1.2); F.quota(S, cx + r + (s2 ? 12 : 22), ys, cx + r + (s2 ? 12 : 22), yp, 'h = ' + n3(p.hq) + 'R', 0, '#dfe7ff');
 }
 // velocità del centro, del punto che tocca, attrito
 if (st.t > 0 && !cop) {
  var mxv = Math.max(B.v0, Math.abs(B.w0 * p.R), Math.abs(B.u0)), kv = (s2 ? 96 : 150) / mxv; if (st.vedi.v) F.vettore(S, cx, cy, q.v * kv, 0, 'v', F.C.v);
  if (st.vedi.v && !q.rotola) F.vettore(S, cx, yp + (s2 ? 6 : 8), q.u * kv, 0, 'striscia', '#ffb1b1', { d: 13, sp: 2.8 });
  if (st.vedi.forze && !q.rotola) { var sg = q.u > 0 ? -1 : 1; F.vettore(S, cx, yp - 5, sg * (s2 ? 44 : 70), 0, 'attrito', F.C.attrito, { d: 13, lato: 0.7 * sg }); }
  if (q.rotola && st.vedi.v) S.scrivi('punto che tocca: fermo', cx, yp - (s2 ? 6 : 9), { a: 'center', d: 13, p: 700, c: '#8df0c0', f: 'rgba(9,13,30,.84)' });
 }
 // tavolo in scala: tratto in cui striscia, tratto in cui rotola, foto a intervalli uguali
 var a0 = s2 ? 22 : 40, w0 = s2 ? 346 : 780, yt = s2 ? 236 : 372, k2 = w0 / Math.max(M.xf, 1e-9), r2 = Math.max(s2 ? 6 : 8, Math.min(p.R * k2, s2 ? 15 : 24)); x.save(); x.fillStyle = 'rgba(13,58,42,.9)'; S.tondo(S.x0 + 8, yt, S.x1 - S.x0 - 16, s2 ? 24 : 34, 6); x.fill(); x.restore();
 if (!cop) {
  if (B.t > 1e-6) S.riga(a0, yt + 2, a0 + B.x * k2, yt + 2, '#ff9a3c', 5); S.riga(a0 + B.x * k2, yt + 2, a0 + M.xf * k2, yt + 2, '#3ccf8e', 5);
  if (B.t > 1e-6) S.scrivi('striscia per ' + n3(B.x) + ' m, ' + n3(B.t) + ' s', a0 + 2, yt + (s2 ? 18 : 24), { d: 13, p: 700, c: '#ffcf9d' }); S.scrivi(B.t > 1e-6 ? 'rotola a ' + n3(B.vf) + ' m/s' : 'rotola subito a ' + n3(B.vf) + ' m/s', a0 + w0 - 2, yt + (s2 ? 18 : 24), { a: 'right', d: 13, p: 700, c: '#a9f5d0' });
  if (st.vedi.traccia && st.t > 0) { var dt = F.passoTraccia(M.T), n = 0; for (i = 0; i * dt < st.t - 1e-9 && n < 60; i++, n++) { var z = stato(p, M, i * dt); F.cerchio(S, a0 + z.x * k2, yt - r2, r2, 'rgba(255,143,168,.13)', 'rgba(255,177,194,.55)', 1.2); } }
 } F.ruota(S, a0 + q.x * k2, yt - r2, r2, -q.fi, 'sfera', F.C.due);
 // riquadro
 var a = s2 ? 12 : 512, w = s2 ? 366 : 334, y = s2 ? 270 : 18, mn = Math.min(0, B.w0 * p.R) * 1.08, mx = Math.max(B.v0, B.w0 * p.R) * 1.08;
 y += segnate(S, a, y, w, [{ nome: 'v, quanto avanza il centro', v: q.v, col: F.C.v, testo: n3(q.v) + ' m/s' }, { nome: 'ωR, quanto gira il bordo', v: q.wR, col: F.C.due, testo: n3(q.wR) + ' m/s' }], mn, mx, { h: s2 ? 11 : 17, coperto: cop }) + (s2 ? 4 : 12);
 y += F.nastro(S, a, y, w, [{ nome: 'va avanti', v: q.Kt, col: F.E.K }, { nome: 'gira', v: q.Kr, col: F.E.Kr, righe: true }, { nome: 'calore', v: q.Q, col: F.E.Q }], { titolo: cop ? 'energia' : 'energia data dal colpo: ' + n3(M.K0) + ' J', coperto: cop, tot: M.K0, h: s2 ? 14 : 22 }) + 14;
 if (!cop && !s2) {
  S.scrivi(q.rotola ? 'rotola: v = ωR, l’attrito sparisce' : 'striscia: v e ωR sono diverse', a, y + 14, { d: 15.5, p: 700, c: q.rotola ? '#8df0c0' : '#ffb56b' });
  S.scrivi(q.rotola ? 'Da qui in poi va sempre alla stessa velocità.' : q.u > 0 ? 'L’attrito la frena e la fa girare in avanti.' : 'Gira più di quanto avanza: l’attrito la spinge avanti.', a, y + 36, { d: 13, c: '#dfe7ff' });
 } else if (!cop) F.stato(S, q.rotola ? 'rotola' : 'striscia', q.rotola ? '#8df0c0' : '#ffb56b', { x: S.x1 - 12, y: 26, a: 'right' });
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(8, 'biliardo', [
 { id: 'b8-Q8', nome: 'palla lanciata a 6 m/s senza rotazione', par: { m: 0.17, R: 0.028, J: 1.02, hq: 1, mu: 0.2 }, nota: 'Colpo al centro: v₀ = J/m = 6 m/s e nessun giro. Alla fine v = 5v₀/7 = 4,29 m/s, dopo t = 2v₀/(7μg) = 0,874 s. Massa e raggio non contano.' },
 { id: 'b8-Q9', nome: 'per quanto tempo striscia', par: { m: 0.17, R: 0.028, J: 1.02, hq: 1, mu: 0.2 }, nota: 'L’attrito rallenta il centro e fa girare la palla: si mettono d’accordo dopo 2v₀/(7μg) = 0,874 s. Massa e raggio non contano.' },
 { id: 'ex-A3-2425-1a', nome: 'colpo a quota R/2: per quanto striscia', par: { m: 0.17, R: 0.028, J: 0.3, hq: 0.5, mu: 0.2 }, nota: 'Colpita sotto il centro gira all’indietro: t* = 9J/(14μmg), poi rotola in avanti a 5J/(14m).' },
 { id: 'ex-A3-2425-1b', nome: 'colpo a quota R/2: quanta strada', par: { m: 0.17, R: 0.028, J: 0.3, hq: 0.5, mu: 0.2 }, nota: 'Numeri scelti qui: x = 171J²/(392μm²g) = 0,692 m mentre striscia. Porta il tempo alla fine dello strisciamento.' },
 { id: 'ex-A3-2425-1c', nome: 'colpo a quota R/2: velocità finale', par: { m: 0.17, R: 0.028, J: 0.3, hq: 0.5, mu: 0.2 }, nota: 'Numeri scelti qui: v = 5J/(14m) = 0,630 m/s, ancora in avanti. Da lì rotola senza strisciare e non rallenta più.' },
 { id: 'ex-A2-2526-2', nome: 'parte a v₀ e finisce a 9v₀/7', par: { m: 0.17, R: 0.028, J: 0.3, hq: 1.8, mu: 0.2 }, nota: 'A h = 9R/5 parte a v₀ ma gira troppo in fretta: l’attrito la spinge fino a 9v₀/7.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'biliardo', nome: 'Palla da biliardo: striscia, poi rotola', file: 'palla-da-biliardo',
  intro: 'Alza o abbassa la punta della stecca e tirala indietro per un colpo più forte. La palla striscia finché v e ωR non diventano uguali.',
  par: { m: 0.17, R: 0.028, J: 0.3, hq: 1, mu: 0.2 }, larga: [860, 420], stretta: [390, 424], quota: 0.52,
  modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna,
  compiti: COMPITI,
  vedi: [['v', 'Velocità'], ['forze', 'Attrito'], ['traccia', 'Foto in sequenza']],
  comandi: function (C) { return [C.gruppo('Colpo e palla', [C.cur('hq', { nome: 'quota del colpo h/R', sim: '{h/R}', min: 0.1, max: 1.9, passo: 0.01, dec: 2 }), C.cur('J', { nome: 'forza del colpo J', min: 0.05, max: 0.6, passo: 0.005, unita: 'N·s', dec: 3, maxVero: 2 }), C.cur('mu', { nome: 'attrito μ', min: 0.05, max: 0.5, passo: 0.01, dec: 2 }), C.cur('m', { nome: 'massa m', min: 0.1, max: 0.3, passo: 0.01, unita: 'kg', dec: 2 }), C.cur('R', { nome: 'raggio R', min: 20, max: 40, passo: 1, scala: 1000, unita: 'mm', dec: 0 }), C.nota('Colpo orizzontale e brusco: J è l’impulso della stecca. Sul tavolo in scala la palla è un po’ ingrandita quando serve.')])]; },
  maniglie: function (S, st, A) {
   var z = S.car0, s2 = S.stretta; if (!z || st.t > 0) return [];
   return [A.man({ id: 'hq', par: 'hq', nome: 'punta della stecca: quota del colpo', x: z.xt - 2, y: z.ys, verso: 'y', r: s2 ? 11 : 13, val: function (x, y) { return 1 + (z.cy - y) / z.r; }, passo: 0.01, min: 0.1, max: 1.9, dec: 2, testo: function (v) { return g.Lab.dec(v, 2) + ' R'; } }),
    A.man({ id: 'J', par: 'J', nome: 'stecca: forza del colpo', x: z.xt - (s2 ? 34 : 52), y: z.ys, verso: 'x', r: s2 ? 11 : 13, segnoX: -1, val: function (x) { return (z.xs - x - (s2 ? 34 : 52) - 4) / (s2 ? 70 : 170); }, passo: 0.005, min: 0.05, max: 0.6, unita: 'N·s', dec: 3 })];
  },
  letture: [{ id: 'v0', nome: 'v dopo il colpo', unita: 'm/s' }, { id: 'w0', nome: 'ωR dopo il colpo', unita: 'm/s' }, { id: 't', nome: 'striscia per', unita: 's' }, { id: 'vf', nome: 'v finale', unita: 'm/s' }, { id: 'q', nome: 'calore', unita: 'mJ' }],
  valori: function (st) { var B = st.M.B; return { v0: n3(B.v0), w0: n3(B.w0 * st.p.R), t: n3(B.t), vf: n3(B.vf), q: n3(B.persa * 1000) }; },
  grandezze: [{ id: 'x', nome: 'strada fatta strisciando', unita: 'm', num: function (st) { return st.M.B.x; } }], dipende: [['hq', 'vf']],
  leggi: function (p, M, k) {
   var r = k === 'R' ? '; $R$ non conta: la quota ${h/R}$ resta la stessa' : '', z = '; è zero se h vale 7/5 di R: rotola subito' + r;
   return { v0: 'v₀ = J/m' + r, w0: 'ω₀ R = 5 ({h/R} − 1) J/(2 m)' + r, t: 't = J |7 − 5 {h/R}|/(7 μ m g)' + z, vf: 'v = 5 {h/R} J/(7 m)' + r, q: 'Q = J² (7 − 5 {h/R})²/(28 m)' + z, x: 'x = J² (7 + 5 {h/R}) |7 − 5 {h/R}|/(98 μ g m²)' + z };
  },
  conti: function (st) {
   var p = st.p, B = st.M.B; return [['il colpo', 'mv₀ = J ⇒ v₀ = <b>' + n3(B.v0) + ' m/s</b>; Iω₀ = J(h − R) con I = (2/5)mR² ⇒ ω₀R = (5/2)(h/R − 1)v₀ = <b>' + n3(B.w0 * p.R) + ' m/s</b>'], ['mentre striscia', 'v cambia di μg al secondo e ωR di (5/2)μg, in versi opposti: la differenza cala di (7/2)μg'],
    ['smette quando', 't = |v₀ − ω₀R|/((7/2)μg) = <b>' + n3(B.t) + ' s</b>, dopo ' + n3(B.x) + ' m'], ['v finale', 'il momento angolare rispetto a un punto del tavolo non cambia: 5v₀ + 2ω₀R = 7v ⇒ v = (5/7)(h/R)v₀ = <b>' + n3(B.vf) + ' m/s</b>'], ['calore', n3(B.persa * 1000) + ' mJ, il ' + n3(100 * B.persa / st.M.K0) + '% dell’energia del colpo: non dipende da μ']];
  },
  grafici: [{ titolo: 'v e ωR si incontrano', nome: 'velocità del centro e velocità del bordo nel tempo', alto: 170,
   dati: function (st) { var M = st.M; return { x: { nome: 't', unita: 's', min: 0, max: M.T }, y: { nome: 'v', unita: 'm/s' }, serie: [{ id: 'v', nome: 'v del centro', colore: F.C.v, f: function (t) { return M.B.v(t); } }, { id: 'w', nome: 'ωR', colore: F.C.due, tratto: [7, 4], f: function (t) { return M.B.wR(t); } }], segni: M.B.t > 1e-6 ? [{ x: M.B.t, nome: 'rotola', colore: '#8df0c0' }] : [] }; },
   istante: function (st) { return { punti: [{ x: st.t, y: st.M.B.v(st.t), colore: F.C.v }, { x: st.t, y: st.M.B.wR(st.t), colore: F.C.due }] }; }, onx: function (t, st, A) { A.tempo(t); } },
   { titolo: 'Quanto striscia secondo dove la colpisci', nome: 'durata dello strisciamento in funzione della quota del colpo', alto: 150,
    dati: function (st) { var p = st.p; return { x: { nome: 'h/R', unita: '', min: 0.1, max: 1.9 }, y: { nome: 't', unita: 's', min: 0 }, serie: [{ id: 't', nome: 'tempo in cui striscia', colore: '#ff9a3c', f: function (h) { return K8().biliardo({ m: p.m, R: p.R, J: p.J, hq: h, mu: p.mu }).t; } }], segni: [{ x: 1, nome: 'centro', colore: '#8fa9ff' }] }; },
    istante: function (st) { return { punti: [{ x: st.p.hq, y: st.M.B.t }] }; }, onx: function (h, st, A) { A.imposta('hq', F.lim(Math.round(h * 100) / 100, 0.1, 1.9)); } }],
  descrivi: function (st) { var p = st.p, B = st.M.B, q = stato(p, st.M, st.t); return 'Palla di ' + n3(p.m * 1000) + ' g colpita a quota ' + n3(p.hq) + ' raggi con impulso ' + n3(p.J) + ' N·s. ' + (st.t === 0 ? 'Il colpo le dà ' + n3(B.v0) + ' m/s e fa girare il bordo a ' + n3(B.w0 * p.R) + ' m/s.' : (q.rotola ? 'Rotola senza strisciare' : 'Striscia') + ': il centro va a ' + n3(q.v) + ' m/s, il bordo gira a ' + n3(q.wR) + ' m/s, ha fatto ' + n3(q.x) + ' m.') + ' Striscia in tutto per ' + n3(B.t) + ' s, poi va a ' + n3(B.vf) + ' m/s.'; },
  domande: [['btempo', 'quanto striscia'], ['bvfin', 'velocità finale'], ['bquota', 'dove colpire']], genera: function (t) { return K8().genBiliardo(t); },
  daDomanda: function (e, p) { for (var k in e.par) p[k] = e.par[k]; if (e.tipo === 'bquota') p.hq = 1; return p; }, svela: function (e, p) { if (e.tipo === 'bquota') p.hq = 1.4; return p; },
  momento: function (e, st) { return e.tipo === 'btempo' ? st.M.B.t : st.T; },
  sfide: function (A, st) {
   return [
    { nome: 'Rotola subito', testo: 'Trova la quota del colpo con cui la palla rotola subito, senza strisciare (errore 0,02 R).', prepara: A.sfida({ m: 0.17, R: 0.028, J: 0.3, hq: 1, mu: 0.2 }, { fissi: ['m', 'R', 'mu'] }),
     verifica: function () { var B = st.M.B; return { ok: Math.abs(st.p.hq - 1.4) <= 0.0201, testo: B.t < 1e-6 ? 'Non striscia affatto.' : 'Striscia ancora per ' + n3(B.t) + ' s.' }; },
     aiuto: 'Serve ω₀R = v₀ appena dopo il colpo: guarda le due barre a t = 0.', mostra: function () { A.metti({ hq: 1.4 }, { via: true }); }, spiega: 'J(h − R)R/I = J/m ⇒ h − R = I/(mR) = (2/5)R ⇒ h = 7R/5, qualunque sia la forza del colpo.' },
    { nome: 'Finisce più veloce', testo: 'Colpisci la palla in modo che, quando rotola, vada il 20% più veloce di appena dopo il colpo (errore 1%).', prepara: A.sfida({ m: 0.17, R: 0.028, J: 0.3, hq: 1.2, mu: 0.2 }, { fissi: ['m', 'R'] }),
     verifica: function () { var B = st.M.B, r = B.vf / B.v0; return { ok: Math.abs(r - 1.2) <= 0.012, testo: 'v finale è ' + n3(r) + ' volte quella iniziale.' }; },
     aiuto: 'v finale = (5/7)(h/R)v₀.', mostra: function () { A.metti({ hq: 1.68 }, { via: true }); }, spiega: 'h/R = 1,2·7/5 = 1,68. L’energia in più viene dal giro che le ha dato la stecca.' },
    { nome: 'Metà in calore', testo: 'A che quota la colpisci perché metà dell’energia del colpo finisca in calore nel panno (errore 1%)?', prepara: A.sfida({ m: 0.17, R: 0.028, J: 0.3, hq: 1.2, mu: 0.2 }, { fissi: ['m', 'R'] }),
     verifica: function () { var r = st.M.B.persa / st.M.K0; return { ok: Math.abs(r - 0.5) <= 0.01, testo: 'In calore va il ' + g.Lab.dec(100 * r, 1) + '%.' }; },
     aiuto: 'Al centro se ne perdono i 2/7. Per perderne di più falla partire girando all’indietro.', mostra: function () { A.metti({ hq: 0.86 }, { via: true }); }, spiega: 'Alla fine resta (7/10)mv² con v = (5/7)(h/R)v₀; all’inizio ½mv₀²[1 + (5/2)(h/R − 1)²]. Il rapporto è ½ per h = 0,86R.' },
    { nome: 'Quaranta centimetri', testo: 'Colpo al centro, μ = 0,2: quanto forte devi colpire perché strisci per 40 cm giusti (errore 2%)?', prepara: A.sfida({ m: 0.17, R: 0.028, J: 0.2, hq: 1, mu: 0.2 }, { fissi: ['m', 'R', 'hq', 'mu'] }),
     verifica: function () { var d = st.M.B.x; return { ok: Math.abs(d - 0.4) <= 0.008, testo: 'Striscia per ' + n3(d) + ' m.' }; },
     aiuto: 'La strada cresce come v₀²: raddoppiando il colpo diventa quattro volte tanto.', mostra: function () { A.metti({ J: 0.305 }, { via: true }); }, spiega: 'x = (12/49)·v₀²/(μg) = 0,40 m ⇒ v₀ = 1,79 m/s ⇒ J = mv₀ = 0,304 N·s.' }];
  }
 });
}
g.FisLab8 = g.FisLab8 || {}; g.FisLab8.biliardo = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato } };
if (typeof module !== 'undefined') module.exports = g.FisLab8.biliardo;
})(typeof window !== 'undefined' ? window : globalThis);
