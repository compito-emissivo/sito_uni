/* Fisica · Blocco 3 · Treno con una locomotiva in testa e una in coda: si apre un giunto e si guardano i due pezzi, uno alla volta.
 * Forze sui giunti da giunti() (atlante.js), > 0 trazione; qui le due equazioni dei pezzi e la figura. Test: tests/lab_fisica_b3_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null);
function K3() { return (g.AtlasFisB3 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }
var VIA = 160, DAV = '#ffb27a', DIE = '#7fe3c4', LUNGO = 26; // strada della partenza e lunghezza di una carrozza (m)

/* forze in kN, masse in t. Il pezzo dietro al giunto k: carrozze da k a n e la locomotiva di coda */
function modello(p) {
 var R = K3().giunti({ n: p.n, mv: p.mv * 1000, ML: p.ML * 1000, a: p.a, q: p.q }), T = R.T.map(function (x) { return x / 1000; }), k = Math.min(p.k, p.n + 1), nd = p.n + 1 - k;
 return { G: T, k: k, Tk: T[k - 1], Ftot: R.Ftot / 1000, Ft: R.Ft / 1000, Fc: R.Fc / 1000, M: R.M / 1000, dietro: nd * p.mv + p.ML, davanti: (k - 1) * p.mv + p.ML, nd: nd, na: k - 1, T: Math.sqrt(2 * VIA / p.a) };
}
function stato(p, M, t) { return { x: p.a * t * t / 2, v: p.a * t }; }
function vag(n) { return n === 0 ? 'nessun vagone' : n === 1 ? '1 vagone' : n + ' vagoni'; }
function verso(T) { return Math.abs(T) < 5e-4 ? 'scarico' : T > 0 ? 'tira' : 'spinge'; }

/* carrozza tra x0 e x1 col tetto in y0 e le ruote in y1; muso = +1 (testa), −1 (coda), 0 (vagone) */
function carrozza(S, x0, x1, y0, y1, muso, col, gira) {
 var x = S.x, w = x1 - x0, h = y1 - y0, r = Math.min(h * 0.17, w * 0.12), b = y1 - r * 0.9, q = x.createLinearGradient(0, y0, 0, b), m = Math.min(w * 0.42, h * 0.95); q.addColorStop(0, F.chiaro ? F.chiaro(col, 0.35) : col); q.addColorStop(0.2, col); q.addColorStop(1, 'rgba(20,28,66,.95)');
 x.save(); x.beginPath(); if (muso > 0) { x.moveTo(x0, b); x.lineTo(x0, y0); x.lineTo(x1 - m, y0); x.quadraticCurveTo(x1 - m * 0.2, y0 + h * 0.1, x1, b - h * 0.12); x.lineTo(x1, b); } else if (muso < 0) { x.moveTo(x1, b); x.lineTo(x1, y0); x.lineTo(x0 + m, y0); x.quadraticCurveTo(x0 + m * 0.2, y0 + h * 0.1, x0, b - h * 0.12); x.lineTo(x0, b); } else { x.moveTo(x0, b); x.lineTo(x0, y0 + 2); x.lineTo(x1, y0 + 2); x.lineTo(x1, b); } x.closePath(); x.fillStyle = q; x.fill(); x.strokeStyle = 'rgba(230,236,255,.7)'; x.lineWidth = 1.2; x.stroke();
 x.fillStyle = 'rgba(8,14,36,.72)'; if (muso) { x.beginPath(); var c = muso > 0 ? x1 - m : x0 + m; x.moveTo(c, y0 + h * 0.12); x.lineTo(c + muso * m * 0.5, y0 + h * 0.24); x.lineTo(c + muso * m * 0.42, y0 + h * 0.36); x.lineTo(c, y0 + h * 0.36); x.closePath(); x.fill(); } else { var nf = Math.max(1, Math.floor(w / 15)), pf = w / nf, i; for (i = 0; i < nf; i++) x.fillRect(x0 + (i + 0.22) * pf, y0 + h * 0.2, pf * 0.56, h * 0.22); } x.restore();
 [0.2, 0.8].forEach(function (f) { var cx = x0 + w * f; F.cerchio(S, cx, y1 - r, r, '#141c3d', '#dfe7ff', 1.3); if (r > 3) S.riga(cx, y1 - r, cx + Math.cos(gira) * r * 0.8, y1 - r + Math.sin(gira) * r * 0.8, 'rgba(223,231,255,.8)', 1.2); });
}
/* binario con traversine e pali che scorrono all'indietro mentre il treno va avanti */
function binario(S, y, sp, m) { var x = S.x, d = ((sp % 22) + 22) % 22, i, D = 100 * m, e; S.riga(S.x0, y, S.x1, y, '#c3ccec', 2.4); x.save(); x.strokeStyle = 'rgba(150,170,235,.5)'; x.lineWidth = 3; x.beginPath(); for (i = S.x0 - d; i < S.x1 + 22; i += 22) { x.moveTo(i, y + 3); x.lineTo(i - 4, y + 9); } x.stroke(); x.restore(); e = ((sp % D) + D) % D; for (i = S.x1 - 40 - e + D; i > S.x0 - 20; i -= D) S.riga(i, y - (S.stretta ? 56 : 92), i, y, 'rgba(150,170,235,.28)', 4); }

function disegna(S, st) {
 var p = st.p, M = st.M, q = stato(p, M, st.t), s2 = S.stretta, cop = st.cop, x = S.x, N = p.n + 2, gp = s2 ? 74 : 132, mg = s2 ? 12 : 26, wb = Math.min((S.x1 - S.x0 - 2 * mg - gp) / N, s2 ? 52 : 92), W = wb * N + gp, R = S.x1 - Math.max(mg, (S.x1 - S.x0 - W) / 2), y1 = s2 ? 112 : 150, h = Math.min(s2 ? 34 : 52, Math.max(wb * 0.82, s2 ? 20 : 34)), y0 = y1 - h, sc = Math.min(3, wb / LUNGO), k = M.k, i, d;
 function X(i) { return R - i * wb - (i >= k ? gp : 0); } // lato destro della carrozza i (0 = testa)
 function J(j) { return R - j * wb - (j > k ? gp : j === k ? gp / 2 : 0); }
 var fm = Math.max(M.Ftot, 1e-9), kf = Math.min((s2 ? 74 : 150) / fm, (gp - (s2 ? 14 : 22)) / Math.max(Math.abs(M.G[0]), Math.abs(M.G[p.n]), 1e-9)); // stessa scala per tutte le frecce
 binario(S, y1, q.x * sc, sc);
 for (i = 0; i < N; i++) { d = X(i); var lo = i === 0 || i === N - 1; carrozza(S, d - wb + 1.5, d - 1.5, y0, y1, i === 0 ? 1 : lo ? -1 : 0, lo ? '#ff6b7a' : '#5aa8ff', q.x * sc / (h * 0.17)); }
 [[X(0), X(k - 1) - wb, DAV, 'davanti'], [X(k), X(N - 1) - wb, DIE, 'dietro']].forEach(function (z) { var yy = y1 + (s2 ? 16 : 20), c = (z[0] + z[1]) / 2, t = cop ? 'pezzo ' + z[3] : z[3] + ' ' + (z[3] === 'dietro' ? n3(M.dietro) : n3(M.davanti)) + ' t', w = S.largo(t, { d: 13, p: 700 }); S.riga(z[0] - 2, yy, z[1] + 2, yy, z[2], 2.6); S.riga(z[0] - 2, yy, z[0] - 2, yy - 6, z[2], 2.6); S.riga(z[1] + 2, yy, z[1] + 2, yy - 6, z[2], 2.6); S.scrivi(t, F.lim(c, S.x0 + w / 2 + 6, S.x1 - w / 2 - 6), yy + (s2 ? 15 : 17), { a: 'center', d: 13, p: 700, c: z[2] }); });
 // locomotive e giunto aperto
 var xT = X(0) - wb * 0.62, xC = X(N - 1) - wb * 0.6, yf = y0 - (s2 ? 12 : 17), xj = J(k), ym = (y0 + y1) / 2 - 2, D = X(k - 1) - wb, E = X(k), lt = Math.abs(M.Tk) * kf, o1 = s2 ? 7 : 10; S.car0 = { xT: xT, yf: yf, kf: kf, J: J, wb: wb, R: R, k: k, y1: y1, gp: gp, y0: y0, N: N };
 if (st.vedi.motori && !cop) { F.vettore(S, xT - (M.Ft * kf > (S.x1 - xT - 50) ? M.Ft * kf - (S.x1 - xT - 50) : 0), yf, M.Ft * kf, 0, 'F testa', F.C.forza, { d: 13 }); F.vettore(S, xC, yf, M.Fc * kf, 0, 'F coda', F.C.forza, { d: 13 }); }
 if (cop) { S.scrivi('?', xj, ym, { a: 'center', b: 'middle', d: 24, p: 800, c: F.C.tensione }); }
 else if (M.Tk > 5e-4) { F.vettore(S, E, ym - o1, lt, 0, '', F.C.tensione, {}); F.vettore(S, D, ym + o1, -lt, 0, '', F.C.tensione, {}); }
 else if (M.Tk < -5e-4) { F.vettore(S, E + lt, ym - o1, -lt, 0, '', F.C.tensione, {}); F.vettore(S, D - lt, ym + o1, lt, 0, '', F.C.tensione, {}); }
 else S.riga(E, ym, D, ym, 'rgba(201,179,255,.6)', 2, [4, 4]);
 var tj = 'giunto ' + k + (cop ? '' : ': ' + n3(Math.abs(M.Tk)) + ' kN' + (s2 ? '' : ', ' + verso(M.Tk))), wj = S.largo(tj, { d: 14, p: 700 }); S.scrivi(tj, F.lim(xj, S.x0 + wj / 2 + 8, S.x1 - wj / 2 - 8), s2 ? 24 : 40, { a: 'center', d: 14, p: 700, c: F.C.tensione, f: 'rgba(9,13,30,.8)' });
 if (!s2 && !cop) S.scrivi('v = ' + n3(q.v * 3.6) + ' km/h', S.x1 - 14, 22, { a: 'right', d: 14, p: 700, c: F.C.v });
 // diagramma sotto il treno: una barra per giunto, in su trazione, in giù compressione
 var ya = s2 ? 148 : 192, yb = s2 ? 292 : 330, mxT = Math.max(0, Math.max.apply(null, M.G)), mnT = Math.min(0, Math.min.apply(null, M.G)), sp = Math.max(mxT - mnT, 1e-9), pd = S.dim(13) + 5, ks = (yb - ya - 2 * pd) / sp, yz = ya + pd + mxT * ks; if (cop) yz = (ya + yb) / 2;
 S.riga(X(N - 1) - wb, yz, R, yz, 'rgba(223,231,255,.75)', 1.6); S.scrivi('in su: trazione', S.x0 + 12, ya + 16, { d: 13, c: '#9fe0b6' }); S.scrivi('in giù: compressione', S.x1 - 12, yb - 2, { a: 'right', d: 13, c: '#ff9db0' });
 for (i = 1; i <= p.n + 1; i++) {
  var T = M.G[i - 1], xx = J(i), bw = Math.min(wb * 0.62, 34), su = T >= 0, hb = Math.abs(T) * ks, on = i === k, tutti = wb > (s2 ? 30 : 42) && !(s2 && !on && wb < 40); if (cop) { S.riga(xx, yz - 5, xx, yz + 5, on ? F.C.tensione : 'rgba(223,231,255,.5)', on ? 4 : 1.6); if (on) S.scrivi('?', xx, yz - 12, { a: 'center', d: 18, p: 800, c: F.C.tensione }); continue; }
  x.save(); x.globalAlpha = on ? 1 : 0.62; x.fillStyle = su ? '#4fcf86' : '#ff6b8a'; x.fillRect(xx - bw / 2, su ? yz - hb : yz, bw, Math.max(hb, 1)); if (!su) { x.beginPath(); x.rect(xx - bw / 2, yz, bw, hb); x.clip(); x.strokeStyle = 'rgba(8,12,28,.45)'; x.lineWidth = 2; x.beginPath(); for (d = -bw; d < hb + bw; d += 7) { x.moveTo(xx - bw / 2, yz + d + bw); x.lineTo(xx + bw / 2, yz + d); } x.stroke(); } x.restore();
  if (on) { x.save(); x.strokeStyle = '#ffffff'; x.lineWidth = 2; x.strokeRect(xx - bw / 2 - 2, su ? yz - hb - 2 : yz - 2, bw + 4, hb + 4); x.restore(); } if (on || tutti || i === 1 || i === p.n + 1) S.scrivi(n3(T), xx, su ? yz - hb - 6 : yz + hb + S.dim(13) + 1, { a: 'center', d: 13, p: on ? 800 : 600, c: on ? '#ffffff' : '#c3ccec' });
 }
 // equazione dei due pezzi
 var e1 = s2 ? 304 : 352, wq = s2 ? 366 : 396, ax = [s2 ? 12 : 20, s2 ? 12 : 446], tr = Math.max(M.Tk, 0), co = Math.max(-M.Tk, 0), mx = Math.max(M.Fc + tr, M.Ft + co, 1e-9), TT = { n: 'giunto', v: Math.abs(M.Tk), c: F.C.tensione };
 if (cop) { S.paragrafo('Taglia il treno al giunto e scegli uno dei due pezzi: forze sul pezzo = massa del pezzo · a.', s2 ? 12 : 20, e1 + 14, s2 ? 366 : 820, { d: 14, p: 600 }); return; }
 var hB = F.bilancio(S, ax[0], e1, wq, { titolo: 'dietro', col: DIE, testo: vag(M.nd) + ' e la coda', dx: s2 ? '' : n3(M.dietro) + ' t', sopra: [{ n: 'F coda', v: M.Fc, c: F.C.forza }].concat(M.Tk >= 0 ? [TT] : []), sotto: (M.Tk < 0 ? [TT] : []).concat([{ n: 'm·a', v: M.dietro * p.a, righe: true }]), max: mx, h: s2 ? 10 : 14, unita: 'kN' });
 F.bilancio(S, ax[1], s2 ? e1 + hB + 9 : e1, wq, { titolo: 'davanti', col: DAV, testo: vag(M.na) + ' e la testa', dx: s2 ? '' : n3(M.davanti) + ' t', sopra: [{ n: 'F testa', v: M.Ft, c: F.C.forza }].concat(M.Tk < 0 ? [TT] : []), sotto: (M.Tk >= 0 ? [TT] : []).concat([{ n: 'm·a', v: M.davanti * p.a, righe: true }]), max: mx, h: s2 ? 10 : 14, unita: 'kN' });
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(3, 'treno', [
 { id: 'b3-S4.3', nome: 'Frecciarossa', par: { n: 10, mv: 46, ML: 70, a: 0.5, q: 0.5, k: 1 }, nota: 'Giunto 1: 115 kN in trazione, poi 23 kN in meno a ogni giunto; il 6° è scarico, l’11° spinge con 115 kN. Cambia la massa delle locomotive: non succede niente.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'treno', nome: 'Treno con due locomotive aperto a un giunto', file: 'treno-giunti',
  intro: 'Tocca un giunto o trascina il pomello lungo il treno: il treno si apre lì e vedi che forza si scambiano i due pezzi.',
  par: { n: 10, mv: 46, ML: 70, a: 0.5, q: 0.5, k: 3 }, larga: [860, 440], stretta: [390, 446], quota: 0.56, tengono: ['k', 'q'], modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna,
  vincola: function (p) { p.k = Math.min(p.k, p.n + 1); },
  compiti: COMPITI,
  vedi: [['motori', 'Forze delle locomotive']],
  comandi: function (C, st) { return [C.gruppo('Treno', [C.cur('k', { nome: 'giunto j (dalla testa)', intero: true, una: 'giunto', min: 1, max: st.p.n + 1, passo: 1, dec: 0 }), C.cur('q', { nome: 'quota q data dalla testa', min: 0, max: 100, scala: 100, passo: 1, unita: '%', dec: 0 }), C.cur('a', { nome: 'accelerazione a', min: 0.1, max: 1.5, passo: 0.01, unita: 'm/s²', dec: 2 }), C.cur('n', { nome: 'numero n di vagoni', intero: true, una: 'vagone', min: 1, max: 12, passo: 1, dec: 0 }), C.cur('mv', { nome: 'massa m di un vagone', min: 10, max: 80, passo: 1, unita: 't', dec: 0 }), C.cur('ML', { nome: 'massa M di una locomotiva', min: 20, max: 150, passo: 1, unita: 't', dec: 0 })])]; },
  rifai: ['n'],
  maniglie: function (S, st, A) {
   var z = S.car0, p = st.p; if (!z) return []; function vicino(x) { var b = 1, i; for (i = 2; i <= p.n + 1; i++) if (Math.abs(z.J(i) - x) < Math.abs(z.J(b) - x)) b = i; return b; }
   return [A.man({ id: 'k', par: 'k', nome: 'giunto aperto', x: z.J(z.k), y: z.y1 + (S.stretta ? 1 : 2), verso: 'x', r: S.stretta ? 9 : 11, segnoX: -1, val: vicino, passo: 1, min: 1, max: p.n + 1, dec: 0 }),
    st.vedi.motori ? A.man({ id: 'q', par: 'q', nome: 'quota della locomotiva di coda', x: z.R - z.wb * (z.N - 1) - z.gp - z.wb * 0.6 + st.M.Fc * z.kf, y: z.yf, verso: 'x', r: 9, segnoX: -1, val: function (x) { return 1 - (x - (z.R - z.wb * (z.N - 1) - z.gp - z.wb * 0.6)) / z.kf / st.M.Ftot; }, passo: 0.01, min: 0, max: 1, testo: function (v) { return g.Lab.dec(100 * (1 - v), 0) + ' % dalla coda'; } }) : null].filter(Boolean);
  },
  clic: function (x, y, S, st, A) { var z = S.car0, b = 1, i; if (!z) return; for (i = 2; i <= st.p.n + 1; i++) if (Math.abs(z.J(i) - x) < Math.abs(z.J(b) - x)) b = i; if (Math.abs(z.J(b) - x) < Math.max(z.wb * 0.75, 20)) A.imposta('k', b); },
  letture: [{ id: 'k', nome: 'giunto aperto', unita: 'kN' }, { id: 'tot', nome: 'forza totale', unita: 'kN' }, { id: 'ft', nome: 'dalla testa', unita: 'kN' }, { id: 'fc', nome: 'dalla coda', unita: 'kN' }],
  valori: function (st) { var M = st.M; return { k: [n3(M.Tk), M.Tk < -5e-4 ? 'warn' : '', 'kN' + (Math.abs(M.Tk) < 5e-4 ? ', scarico' : M.Tk > 0 ? ', trazione' : ', compress.')], tot: n3(M.Ftot), ft: n3(M.Ft), fc: n3(M.Fc) }; },
  dipende: [['a', 'k']],
  leggi: function () { return { k: 'T = ((n + 1 − j) m + M) a − (1 − q) (n m + 2 M) a; dietro ci sono $(n + 1 − j)$ vagoni e una locomotiva, che spinge con $(1 − q) (n m + 2 M) a$', tot: 'F = (n m + 2 M) a', ft: 'F_{testa} = q (n m + 2 M) a', fc: 'F_{coda} = (1 − q) (n m + 2 M) a' }; },
  conti: function (st) {
   var p = st.p, M = st.M; return [['tutto il treno', 'F = (nm + 2M)·a = ' + n3(M.M) + ' t · ' + n3(p.a) + ' m/s² = <b>' + n3(M.Ftot) + ' kN</b> (1 t · 1 m/s² = 1 kN)'], ['pezzo dietro', 'T + F_{coda} = m_{dietro}·a ⇒ T = ' + n3(M.dietro) + ' · ' + n3(p.a) + ' − ' + n3(M.Fc) + ' = <b>' + n3(M.Tk) + ' kN</b>'],
    ['pezzo davanti', 'F_{testa} − T = m_{davanti}·a ⇒ T = ' + n3(M.Ft) + ' − ' + n3(M.davanti) + ' · ' + n3(p.a) + ' = ' + n3(M.Tk) + ' kN, lo stesso valore'], ['da un giunto all’altro', 'T cala di m·a = ' + n3(p.mv * p.a) + ' kN']];
  },
  grafici: [{ titolo: 'Che cosa cambia se spinge di più la coda', nome: 'forza su alcuni giunti in funzione della quota di forza data dalla testa', alto: 165,
   dati: function (st) { var p = st.p, k = st.M.k; function f(j) { return function (q) { var o = F.copia(p); o.q = q / 100; o.k = j; return modello(o).G[j - 1]; }; } var S1 = [{ id: 'k', nome: 'giunto ' + k, colore: F.C.tensione, f: f(k) }]; if (k !== 1) S1.push({ id: '1', nome: 'giunto 1', colore: DAV, tratto: [7, 4], f: f(1) }); if (k !== p.n + 1) S1.push({ id: 'n', nome: 'giunto ' + (p.n + 1), colore: DIE, tratto: [2, 4], f: f(p.n + 1) }); return { x: { nome: 'quota della testa', unita: '%', min: 0, max: 100 }, y: { nome: 'forza', unita: 'kN' }, serie: S1, segni: [{ y: 0, nome: 'scarico', colore: '#c3ccec' }] }; },
   istante: function (st) { return { punti: [{ x: st.p.q * 100, y: st.M.Tk, colore: F.C.tensione }] }; }, onx: function (x, st, A) { A.imposta('q', F.lim(Math.round(x) / 100, 0, 1)); } }],
  descrivi: function (st) { var p = st.p, M = st.M; return 'Treno con ' + vag(p.n) + ' da ' + n3(p.mv) + ' tonnellate e due locomotive da ' + n3(p.ML) + ', accelerazione ' + n3(p.a) + ' m/s². Testa ' + n3(M.Ft) + ' kN, coda ' + n3(M.Fc) + ' kN. Aperto al giunto ' + M.k + ': ' + n3(Math.abs(M.Tk)) + ' kN, ' + verso(M.Tk) + '. Giunti dalla testa, positivi se tirano: ' + M.G.map(n3).join('; ') + '.'; },
  domande: [['tgiunto', 'forza su un giunto']], genera: function (t) { return K3().genTreno(t); }, daDomanda: function (e, p) { for (var k in e.par) p[k] = e.par[k]; p.k = e.k; return p; }, momento: function (e, st) { return st.T; },
  sfide: function (A, st) {
   return [
    { nome: 'Terzo giunto scarico', testo: '10 vagoni da 46 t, locomotive da 70 t, a = 0,5 m/s²: che quota deve dare la testa perché il giunto 3 non tiri e non spinga (entro 2 kN)?', prepara: A.sfida({ n: 10, mv: 46, ML: 70, a: 0.5, q: 0.5, k: 3 }, { fissi: ['n', 'mv', 'ML', 'a', 'k'] }),
     verifica: function () { return { ok: Math.abs(st.M.G[2]) <= 2, testo: 'Giunto 3: ' + n3(st.M.G[2]) + ' kN.' }; }, aiuto: 'Se il giunto 3 è scarico, la coda accelera da sola tutto quello che sta dietro.', mostra: function () { A.metti({ q: 0.27 }, { via: true }); }, spiega: 'Dietro ci sono 8·46 + 70 = 438 t su 600: la coda dà il 73% e la testa il 27%.' },
    { nome: 'Giunti da 100 kN', testo: 'Stesso treno con forze uguali in testa e in coda. I giunti reggono 100 kN: qual è l’accelerazione più grande possibile (entro il 2%)?', prepara: A.sfida({ n: 10, mv: 46, ML: 70, a: 0.5, q: 0.5, k: 1 }, { fissi: ['n', 'mv', 'ML', 'q'] }),
     verifica: function () { var m = Math.max.apply(null, st.M.G.map(Math.abs)); return { ok: m <= 100.0001 && m >= 97, testo: 'Il giunto più caricato porta ' + n3(m) + ' kN' + (m > 100 ? ': troppo.' : '.') }; }, aiuto: 'Il più caricato è il primo: tira metà dei vagoni.', mostra: function () { A.metti({ a: 0.43 }, { via: true }); }, spiega: 'T₁ = 5·46·a = 100 ⇒ a = 0,435 m/s².' },
    { nome: 'Nessuno spinge', testo: 'Stesso treno, a = 0,5 m/s²: trova la quota più piccola della testa con cui nessun giunto è compresso.', prepara: A.sfida({ n: 10, mv: 46, ML: 70, a: 0.5, q: 0.5, k: 11 }, { fissi: ['n', 'mv', 'ML', 'a'] }),
     verifica: function () { var m = Math.min.apply(null, st.M.G); return { ok: m >= -1e-9 && m <= 4, testo: m < -1e-9 ? 'C’è ancora un giunto che spinge con ' + n3(-m) + ' kN.' : 'Nessuna compressione; il giunto meno teso tira con ' + n3(m) + ' kN.' }; }, aiuto: 'L’ultimo giunto è scarico se la coda spinge solo se stessa.', mostra: function () { A.metti({ q: 0.89 }, { via: true }); }, spiega: 'La coda pesa 70 t su 600: può dare al massimo l’11,7% della forza, quindi la testa almeno l’88,3%.' },
    { nome: 'Quanti vagoni?', testo: 'Vagoni da 60 t, a = 0,5 m/s², forze uguali: quanti ne puoi agganciare al massimo se i giunti reggono 155 kN?', prepara: A.sfida({ n: 4, mv: 60, ML: 70, a: 0.5, q: 0.5, k: 1 }, { fissi: ['mv', 'ML', 'a', 'q'] }),
     verifica: function () { var m = Math.max.apply(null, st.M.G.map(Math.abs)); return { ok: st.p.n === 10, testo: 'Con ' + vag(st.p.n) + ' il giunto più caricato porta ' + n3(m) + ' kN' + (m > 155 ? ': troppo.' : st.p.n < 10 ? ': ce ne stanno ancora.' : '.') }; }, aiuto: 'Con forze uguali il primo giunto tira metà dei vagoni: T₁ = (n/2)·60·0,5.', mostra: function () { A.metti({ n: 10 }, { via: true }); }, spiega: 'T₁ = 15n kN: con 10 vagoni 150 kN, con 11 sarebbero 165.' }];
  }
 });
}
g.FisLab3 = g.FisLab3 || {}; g.FisLab3.treno = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, verso: verso } };
if (typeof module !== 'undefined') module.exports = g.FisLab3.treno;
})(typeof window !== 'undefined' ? window : globalThis);
