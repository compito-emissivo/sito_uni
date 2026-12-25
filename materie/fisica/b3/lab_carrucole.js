/* Fisica · Blocco 3 · Funi e carrucole senza massa: quattro sistemi, un'equazione di Newton per ogni corpo più il vincolo delle funi.
 * Accelerazioni e tensioni da SISTEMI (atlante.js); qui le forze corpo per corpo e lo spostamento da fermi. Test: tests/lab_fisica_b3_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), GR = 9.81, PI = Math.PI, RAD = PI / 180;
function K3() { return (g.AtlasFisB3 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }
var SIS = ['atwood', 'tavolo', 'inclinato', 'mobile'], TIT = { atwood: 'due corpi appesi (Atwood)', tavolo: 'uno sul tavolo liscio', inclinato: 'uno su un piano inclinato liscio', mobile: 'tavolo e carrucola mobile' };
var NOMI = { m1: 'm₁', m2: 'm₂', m3: 'm₃' }, COL = { m1: F.C.uno, m2: F.C.due, m3: F.C.tre };

/* forze lungo il moto di ogni corpo: avanti = nel verso scelto come positivo, dietro = contrarie; w: true = è un peso (serve per l'energia) */
function corpi(p, R) {
 var T = R.ten.T, P = { n: 'T', v: T, c: F.C.tensione }, g1 = { n: 'm₁g', v: p.m1 * GR, c: F.C.peso, w: true }, g2 = { n: 'm₂g', v: p.m2 * GR, c: F.C.peso, w: true };
 if (p.sis === 'atwood') return [{ id: 'm1', eq: 'm₁g − T = m₁a', avanti: [g1], dietro: [P] }, { id: 'm2', eq: 'T − m₂g = m₂a', avanti: [P], dietro: [g2] }];
 if (p.sis === 'tavolo') return [{ id: 'm1', eq: 'T = m₁a', avanti: [P], dietro: [] }, { id: 'm2', eq: 'm₂g − T = m₂a', avanti: [g2], dietro: [P] }];
 if (p.sis === 'inclinato') return [{ id: 'm1', eq: 'T − m₁g sin θ = m₁a', avanti: [P], dietro: [{ n: 'm₁g sin θ', v: p.m1 * GR * Math.sin(p.th * RAD), c: F.C.peso, w: true }] }, { id: 'm2', eq: 'm₂g − T = m₂a', avanti: [g2], dietro: [P] }];
 var T3 = { n: 'T₃', v: R.ten.T3, c: F.C.tensione };
 return [{ id: 'm1', eq: 'm₁g − T = m₁a₁', avanti: [g1], dietro: [P] }, { id: 'm2', eq: 'm₂g − T = m₂a₂', avanti: [g2], dietro: [P] }, { id: 'mob', eq: 'T₃ − 2T = 0', avanti: [T3], dietro: [{ n: 'T', v: T, c: F.C.tensione, dopo: ' per due tratti' }, P] }, { id: 'm3', eq: 'T₃ = m₃a₃', avanti: [T3], dietro: [] }];
}
/* il corpo più veloce fa 1 m; sotto un millesimo di m/s² si considera in equilibrio */
function modello(p) { var R = K3().SISTEMI[p.sis].risolvi(p), am = 0, k; for (k in R.acc) am = Math.max(am, Math.abs(R.acc[k])); return { R: R, am: am, T: am > 1e-3 ? Math.sqrt(2 / am) : 0, C: corpi(p, R) }; }
/* da fermi: spostamenti s, velocità v, energie cinetiche K e lavoro W dei pesi (peso lungo il moto per lo spostamento) */
function stato(p, M, t) {
 var q = { s: {}, v: {}, K: {}, Kt: 0, W: 0 }; function pesi(L) { return L.reduce(function (z, f) { return z + (f.w ? f.v : 0); }, 0); }
 M.C.forEach(function (c) { var a = M.R.acc[c.id]; if (a === undefined) return; var s = a * t * t / 2, v = a * t; q.s[c.id] = s; q.v[c.id] = v; q.K[c.id] = p[c.id] * v * v / 2; q.Kt += q.K[c.id]; q.W += s * (pesi(c.avanti) - pesi(c.dietro)); }); return q;
}

function disegna(S, st) {
 var p = st.p, M = st.M, R = M.R, q = stato(p, M, st.t), s2 = S.stretta, x = S.x, cop = st.cop, sis = p.sis, l = function (m) { return (s2 ? 20 : 26) + (s2 ? 9.5 : 16) * Math.cbrt(m); }, L = { m1: l(p.m1), m2: l(p.m2), m3: l(p.m3) }, B = {}, U = {}, yF = s2 ? 256 : 462, k, r, cx, cy, spA = s2 ? 8 : 11;
 var fm = Math.max(p.m1 * GR, p.m2 * GR, R.ten.T3 || 0, R.ten.T, sis === 'mobile' ? p.m3 * GR : 0), kf = (s2 ? 44 : 74) / fm, K = Object.keys(R.acc); function gira(s) { return -s / r; }
 if (sis === 'atwood') {
  cx = s2 ? 195 : 247; cy = s2 ? 42 : 90; r = s2 ? 30 : 48; k = s2 ? 56 : 130; var su = cy + r + (s2 ? 20 : 32), giu = su + k, a = R.acc.m1, y1 = (a >= 0 ? su : giu) + q.s.m1 * k, y2 = (a >= 0 ? giu : su) - q.s.m1 * k; if (!M.T) y1 = y2 = su + k / 2;
  F.solido(S, [[cx - r - 26, S.y0], [cx + r + 26, S.y0], [cx + r + 26, S.y0 + (s2 ? 7 : 14)], [cx - r - 26, S.y0 + (s2 ? 7 : 14)]], { col: '#4a5da3' }); S.riga(cx, S.y0 + 7, cx, cy, '#8f9fd8', s2 ? 6 : 9);
  F.fune(S, [[cx - r, y1], [cx - r, cy]], { dopo: function (c) { c.arc(cx, cy, r, PI, 0); c.lineTo(cx + r, y2); } }); F.carrucola(S, cx, cy, r, -gira(q.s.m1 * k), {}); B.m1 = [cx - r, y1 + L.m1 / 2]; B.m2 = [cx + r, y2 + L.m2 / 2]; U.m1 = [0, 1]; U.m2 = [0, -1];
 } else if (sis === 'inclinato') {
  var th = p.th * RAD, c = Math.cos(th), s = Math.sin(th), xr = s2 ? 276 : 356, yt = s2 ? 48 : 98, len = s2 ? 196 : 330; r = s2 ? 23 : 34; k = s2 ? 56 : 124; var u = [c, -s], no = [-s, -c], xl = xr - len * c, yl = yt + len * s; if (yl > yF - (s2 ? 14 : 22)) { yl = yF - (s2 ? 14 : 22); xl = xr - (yl - yt) / Math.tan(th); }
  F.solido(S, [[xr, yt], [xr, yF], [Math.min(xl, xr - 30), yF], [xl, yl]], { col: '#4a5da3' }); F.angolo(S, xl, yl, s2 ? 28 : 46, 0, th, ''); S.riga(xl, yl, Math.min(xl + (s2 ? 78 : 116), xr - 6), yl, 'rgba(255,255,255,.4)', 1.3, [4, 4]);
  var tw = 'θ = ' + g.Lab.dec(p.th, 0) + '°', td = s2 ? 13 : 14.5, tx = Math.min(xl + (s2 ? 34 : 54), xr - S.largo(tw, { d: td, p: 700 }) - 6), ty = yl + (s2 ? 14 : 19); S.scrivi(tw, tx, Math.min(ty, yF - 4), { d: td, p: 700, c: '#dfe7ff', f: 'rgba(9,13,30,.6)' }); F.occupa(S, tx - 2, ty - 14, tx + S.largo(tw, { d: td, p: 700 }) + 4, ty + 4);
  var d1 = (s2 ? 38 : 66) + L.m1 / 2, a1 = R.acc.m1, d = (a1 >= 0 ? d1 + k : d1) - q.s.m1 * k; if (!M.T) d = d1 + k / 2; var P1 = [xr - d * c + no[0] * L.m1 / 2, yt + d * s + no[1] * L.m1 / 2]; cx = xr + no[0] * (L.m1 / 2 - r); cy = yt + no[1] * (L.m1 / 2 - r); var X2 = cx + r, su2 = yt + (s2 ? 34 : 66), y2b = (R.acc.m2 >= 0 ? su2 : su2 + k) + q.s.m2 * k; if (!M.T) y2b = su2 + k / 2;
  F.fune(S, [[P1[0] + u[0] * L.m1 / 2, P1[1] + u[1] * L.m1 / 2], [cx + no[0] * r, cy + no[1] * r]], { dopo: function (z) { z.arc(cx, cy, r, -PI / 2 - th, 0); z.lineTo(X2, y2b); } }); F.carrucola(S, cx, cy, r, gira(q.s.m1 * k), {}); B.m1 = P1; B.m2 = [X2, y2b + L.m2 / 2]; U.m1 = u; U.m2 = [0, 1]; S.car0 = { xr: xr, yt: yt, xl: xl, yl: yl };
 } else {
  var mob = sis === 'mobile', id = mob ? 'm3' : 'm1', La = L[id]; k = mob ? (s2 ? 30 : 56) : (s2 ? 64 : 126); r = s2 ? 20 : 33; var yt2 = mob ? (s2 ? 56 : 116) : (s2 ? 68 : 140), xf = s2 ? 224 : mob ? 306 : 322; cx = xf; cy = yt2 - La / 2 + r; var x0 = cx - r - (s2 ? 16 : 28) - La / 2 - k; // il corpo sul tavolo va sempre verso il bordo
  var bt = cx - r - 6, ht = s2 ? 10 : 18, wg = s2 ? 9 : 14; F.solido(S, [[S.x0, yt2], [bt, yt2], [bt, yt2 + ht], [S.x0, yt2 + ht]], { col: '#4a5da3' }); [0.12, 0.86].forEach(function (f) { var xg = S.x0 + (bt - S.x0) * f; F.solido(S, [[xg, yt2 + ht], [xg + wg, yt2 + ht], [xg + wg, yF], [xg, yF]], { col: '#3a4a84' }); }); S.riga(bt - 2, yt2 + 6, cx, cy, '#8f9fd8', s2 ? 5 : 8);
  var xb = x0 + q.s[id] * k, XR = cx + r; B[id] = [xb, yt2 - La / 2]; U[id] = [1, 0]; U.m2 = [0, 1];
  if (!mob) { var yb = yt2 + (s2 ? 24 : 48) + q.s.m2 * k; F.fune(S, [[xb + La / 2, cy - r], [cx, cy - r]], { dopo: function (z) { z.arc(cx, cy, r, -PI / 2, 0); z.lineTo(XR, yb); } }); B.m2 = [XR, yb + L.m2 / 2]; }
  else {
   var rm = s2 ? 23 : 36, ym = yt2 + (s2 ? 36 : 66) + q.s.m3 * k, re = (R.acc.m1 - R.acc.m2) / 2, ro = s2 ? 14 : 24, l1 = ro + (re >= 0 ? 0 : -re / M.am * k), l2 = ro + (re >= 0 ? re / M.am * k : 0), sr = (q.s.m1 - q.s.m2) / 2 * k, ya = ym + rm + l1 + sr, yc = ym + rm + l2 - sr;
   F.fune(S, [[xb + La / 2, cy - r], [cx, cy - r]], { dopo: function (z) { z.arc(cx, cy, r, -PI / 2, 0); z.lineTo(XR, ym); } }); F.fune(S, [[XR - rm, ya], [XR - rm, ym]], { dopo: function (z) { z.arc(XR, ym, rm, PI, 0); z.lineTo(XR + rm, yc); } }); F.carrucola(S, XR, ym, rm, sr / rm, {}); B.m1 = [XR - rm, ya + L.m1 / 2]; B.m2 = [XR + rm, yc + L.m2 / 2]; U.m1 = [0, 1];
  } F.carrucola(S, cx, cy, r, gira(q.s[id] * k), {});
 }
 // posizioni a istanti uguali, accanto ai corpi appesi e sopra quello sul piano
 if (st.t > 0 && !cop) K.forEach(function (i) { var h = L[i] / 2 + (s2 ? 4 : 7), sg = i === 'm1' ? -1 : 1, su = U[i][0] ? [U[i][1] * h, -U[i][0] * h] : [sg * h, 0]; F.traccia(S, function (t) { var e = (M.R.acc[i] * t * t / 2 - q.s[i]) * k; return [B[i][0] + U[i][0] * e + su[0], B[i][1] + U[i][1] * e + su[1]]; }, st.t, M.T / 8, { col: COL[i], r: s2 ? 1.8 : 2.4 }); });
 K.forEach(function (i) { F.blocco(S, B[i][0], B[i][1], L[i], L[i], { col: COL[i], testo: NOMI[i], ang: sis === 'inclinato' && i === 'm1' ? p.th * RAD : 0, d: s2 ? 13 : 15 }); });
 S.car1 = { B: B, L: L, U: U, k: k };
 if (st.vedi.forze) K.forEach(function (i) {
  var b = B[i], h = L[i] / 2, m = p[i], tav = U[i][0] === 1, pi = sis === 'inclinato' && i === 'm1', o = L[i] * 0.31, t = p.th * RAD;
  if (tav) F.vettore(S, b[0] + o, b[1], 0, -m * GR * kf, NOMI[i] + 'g', F.C.peso, { d: 13 }); else if (pi) F.vettore(S, b[0] + o * Math.cos(t), b[1] - o * Math.sin(t), 0, -m * GR * kf, 'm₁g', F.C.peso, { d: 13 }); else F.vettore(S, b[0], b[1] + h, 0, -m * GR * kf, NOMI[i] + 'g', F.C.peso, { d: 13 }); if (cop) return;
  if (tav) { F.vettore(S, b[0] + o, b[1], 0, m * GR * kf, 'N', F.C.normale, { d: 13 }); F.vettore(S, b[0] + h, b[1] - (s2 ? 6 : 9), R.ten[i === 'm3' ? 'T3' : 'T'] * kf, 0, i === 'm3' ? 'T₃' : 'T', F.C.tensione, { d: 13 }); }
  else if (pi) { F.vettore(S, b[0] + o * Math.cos(t), b[1] - o * Math.sin(t), -Math.sin(t) * m * GR * Math.cos(t) * kf, Math.cos(t) * m * GR * Math.cos(t) * kf, 'N', F.C.normale, { d: 13 }); F.vettore(S, b[0] + Math.cos(t) * h - Math.sin(t) * 9, b[1] - Math.sin(t) * h - Math.cos(t) * 9, Math.cos(t) * R.ten.T * kf, Math.sin(t) * R.ten.T * kf, 'T', F.C.tensione, { d: 13 }); }
  else F.vettore(S, b[0] + (i === 'm1' ? -spA : spA), b[1] - h, 0, R.ten.T * kf, 'T', F.C.tensione, { d: 13, lato: i === 'm1' ? 0.8 : -0.8 });
 });
 if (!cop && st.vedi.a) K.forEach(function (i) {
  var a = R.acc[i], la = (s2 ? 28 : 50) * a / M.am, b = B[i], h = L[i] / 2, n = sis === 'mobile' ? 'a' + '₁₂₃'[+i[1] - 1] : 'a', o = h + (s2 ? 11 : 18), t = p.th * RAD, sg = i === 'm1' ? -1 : 1; if (Math.abs(a) < 1e-3) return;
  // il nome sta alla coda della freccia: in punta coprirebbe il corpo
  var u = U[i], dd = o + Math.abs(la) / 2 + (la < 0 ? 16 : 0), P = u[1] === 0 || (sis === 'inclinato' && i === 'm1') ? [b[0] - u[0] * dd - Math.sin(t * (u[1] ? 1 : 0)) * 6, b[1] - u[1] * dd - (u[1] ? Math.cos(t) * 6 : 0)] : [b[0] + sg * o, b[1]];
  F.vettore(S, P[0] - u[0] * la / 2, P[1] - u[1] * la / 2, u[0] * la, -u[1] * la, '', F.C.a, { sp: 2.8 }); var c0 = la > 0 ? 1 : -1, nw = S.largo(n, { d: 13, p: 700 }) / 2; S.scrivi(n, P[0] - u[0] * (la / 2 + c0 * (nw + 5)), P[1] - u[1] * (la / 2 + c0 * 11), { a: 'center', b: 'middle', d: 13, p: 700, c: F.C.a, f: 'rgba(9,13,30,.84)' });
 });
 // un'equazione per corpo: sopra le forze a favore, sotto quelle contrarie più m·a; le due righe sono lunghe uguali
 var a0 = s2 ? 12 : 510, w = s2 ? 366 : 336, y = s2 ? 266 : 14, hh = s2 ? 9 : 13, dd = S.dim(13), mx = 0, som = function (V) { return V.reduce(function (s, z) { return s + z.v; }, 0); }; M.C.forEach(function (c) { mx = Math.max(mx, som(c.avanti), som(c.dietro)); });
 if (cop) { S.scrivi('Scrivi un’equazione per ogni corpo:', a0, y + dd, { d: 14.5, p: 700 }); S.scrivi('forze nel verso del moto meno forze contrarie = m·a.', a0, y + dd * 2.6, { d: 13, c: '#dfe7ff' }); return; }
 M.C.forEach(function (c) {
  var pu = c.id === 'mob'; if (pu && s2) return; var a = pu ? 0 : R.acc[c.id], A = a >= 0 ? c.avanti : c.dietro, D = a >= 0 ? c.dietro : c.avanti; if (!pu) D = D.concat([{ n: NOMI[c.id] + (sis === 'mobile' ? 'a' + '₁₂₃'[+c.id[1] - 1] : 'a'), v: p[c.id] * Math.abs(a), righe: true }]);
  y += F.bilancio(S, a0, y, w, { titolo: pu ? 'carrucola' : NOMI[c.id], col: pu ? '#c3ccec' : COL[c.id], testo: c.eq, dx: pu ? 'non pesa' : (sis === 'mobile' ? 'a' + '₁₂₃'[+c.id[1] - 1] : 'a') + ' = ' + n3(a) + ' m/s²', colDx: pu ? '#c3ccec' : F.C.a, sopra: A, sotto: D, max: mx, h: hh }) + (s2 ? 8 : 13);
 });
 if (s2) return; y += 6;
 if (!M.T) { S.scrivi('In equilibrio: lasciati fermi restano fermi.', a0, y + dd * 0.6, { d: 14.5, p: 700, c: '#8df0c0' }); return; }
 S.scrivi(sis === 'mobile' ? 'Funi che non si allungano: s₁ + s₂ = 2s₃' : 'La fune non si allunga: stesso spostamento, stessa a', a0, y + dd * 0.6, { d: 13, c: '#c3ccec' });
 S.scrivi(sis === 'mobile' ? 's₁ + s₂ = ' + g.Lab.dec(q.s.m1 + q.s.m2, 2) + ' m,  2s₃ = ' + g.Lab.dec(2 * q.s.m3, 2) + ' m' : n3(Math.abs(q.s.m1)) + ' m per tutti e due', a0, y + dd * 2, { d: 13, p: 700 }); y += dd * 3;
 var W1 = stato(p, M, M.T).W, col = { m1: COL.m1, m2: COL.m2, m3: COL.m3 }; F.nastro(S, a0, y, w, K.map(function (i, j) { return { nome: 'K' + '₁₂₃'[+i[1] - 1], v: q.K[i], col: col[i], righe: j === 1 }; }).concat([{ nome: 'U', v: Math.max(W1 - q.W, 0), col: F.E.U }]), { titolo: 'energia: i pesi cedono ' + n3(W1) + ' J in tutta la corsa', tot: W1, h: 18 });
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(3, 'carrucole', [
 { id: 'b3-Q3', nome: 'Atwood con 3 kg e 1 kg', par: { sis: 'atwood', m1: 3, m2: 1 }, nota: 'a = (3 − 1)g/4 = 4,91 m/s²; T = 3(g − a) = 14,7 N: più di un peso, meno dell’altro.' },
 { id: 'b3-S4.9', nome: 'tavolo e carrucola mobile', par: { sis: 'mobile', m1: 2, m2: 1, m3: 3 }, nota: 'Con m₁ = 2, m₂ = 1, m₃ = 3 kg: a₁ = g(4m₁m₂ + m₃(m₁ − m₂))/(4m₁m₂ + m₃(m₁ + m₂)) = 11g/17 = 6,35 m/s².' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'carrucole', nome: 'Corpi legati da funi e carrucole senza massa', file: 'funi-e-carrucole',
  intro: 'Prendi un blocco e spostalo: gli altri lo seguono come vogliono le funi. Tira gli angoli per cambiare le masse.',
  par: { sis: 'atwood', m1: 3, m2: 1, m3: 3, th: 30 }, larga: [860, 462], stretta: [390, 446], quota: 0.56, rifai: ['sis'],
  modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna,
  compiti: COMPITI,
  vedi: [['forze', 'Forze'], ['a', 'Accelerazioni']],
  comandi: function (C, st) {
   var s = st.p.sis; return [C.gruppo('Sistema', [C.menu('sis', { nome: 'sistema', opzioni: SIS.map(function (k) { return [k, TIT[k]]; }) }), C.cur('m1', { nome: s === 'tavolo' ? 'm₁ sul tavolo' : s === 'inclinato' ? 'm₁ sul piano' : 'massa m₁', min: 0.1, max: 10, passo: 0.05, unita: 'kg', dec: 2 }), C.cur('m2', { nome: 'm₂ appesa', min: 0.1, max: 10, passo: 0.05, unita: 'kg', dec: 2 }), s === 'mobile' ? C.cur('m3', { nome: 'm₃ sul tavolo', min: 0.1, max: 10, passo: 0.05, unita: 'kg', dec: 2 }) : null, s === 'inclinato' ? C.cur('th', { nome: 'inclinazione θ', min: 5, max: 80, passo: 1, unita: '°', dec: 0 }) : null, C.nota('Funi e carrucole senza massa, nessun attrito.')].filter(Boolean))];
  },
  maniglie: function (S, st, A) {
   var z = S.car1, s2 = S.stretta, p = st.p, M = st.M, K = [], of = s2 ? 6 : 3; if (!z) return []; var id = Object.keys(z.B);
   function mas(i) { // si tira l'angolo in basso: il lato del blocco segue la mano
    var c = z.B[i], l = z.L[i], t = p.sis === 'inclinato' && i === 'm1' ? p.th * RAD : 0, sg = i === 'm2' ? 1 : -1, e = l / 2 + of, X = c[0] + (sg * Math.cos(t) + Math.sin(t)) * e, Y = c[1] + (-sg * Math.sin(t) + Math.cos(t)) * e;
    return A.man({ id: i, par: i, nome: 'massa ' + NOMI[i], x: X, y: Y, verso: 'x', segnoX: sg, r: s2 ? 8 : 10, val: function (x, y) { var lato = 2 * (sg * ((x - c[0]) * Math.cos(t) - (y - c[1]) * Math.sin(t)) - of); return Math.pow(Math.max(lato - (s2 ? 20 : 26), 0) / (s2 ? 9.5 : 16), 3); }, passo: 0.05, min: 0.1, max: 10, unita: 'kg', dec: 2 });
   }
   if (st.t === 0) { K = id.map(mas); var e = S.car0; if (p.sis === 'inclinato' && e) K.push(A.man({ id: 'th', par: 'th', nome: 'piede del piano: inclinazione', x: e.xl, y: e.yl, verso: 'gira', r: s2 ? 10 : 13, segnoX: 1, val: function (x, y) { return Math.atan2(y - e.yt, Math.max(e.xr - x, 1)) / RAD; }, passo: 1, min: 5, max: 80, unita: '°', dec: 0, segnoY: -1 })); }
   if (M.T) id.forEach(function (i) { // si prende un corpo e si porta avanti e indietro il moto vero
    var a = M.R.acc[i]; if (Math.abs(a) < 0.1 * M.am) return; var u = z.U[i], sg = a > 0 ? 1 : -1; function vai(s) { A.tempo(Math.min(Math.sqrt(Math.max(2 * s / Math.abs(a), 0)), M.T)); }
    K.push({ id: 'pos' + i, nome: 'corpo ' + NOMI[i], x: z.B[i][0], y: z.B[i][1], verso: u[0] === 1 ? 'x' : u[0] ? 'xy' : 'y', r: z.L[i] / 2 + 3, segno: 0, muto: Math.abs(a) < M.am * 0.999 || (i !== 'm1' && Math.abs(M.R.acc.m1) >= M.am * 0.999), muovi: function (x, y, dx, dy) { vai(Math.abs(a) * st.t * st.t / 2 + sg * (dx * u[0] + dy * u[1]) / z.k); }, passo: function (dx, dy, gr) { A.tempo(F.lim(st.t + sg * (dx * u[0] + dy * u[1] > 0 ? 1 : -1) * M.T * (gr ? 0.2 : 0.04), 0, M.T)); }, valore: function () { return 'spostato di ' + n3(Math.abs(stato(p, M, st.t).s[i])) + ' m'; } });
   }); return K;
  },
  letture: [{ id: 'a1', nome: 'accel. di m₁', unita: 'm/s²' }, { id: 'a2', nome: 'accel. di m₂', unita: 'm/s²' }, { id: 'a3', nome: 'accel. di m₃', unita: 'm/s²' }, { id: 'T', nome: 'tensione T', unita: 'N' }, { id: 't', nome: 'per fare 1 m', unita: 's' }],
  valori: function (st) { var R = st.M.R; return { a1: n3(R.acc.m1), a2: n3(R.acc.m2), a3: R.acc.m3 === undefined ? null : n3(R.acc.m3), T: n3(R.ten.T), t: st.M.T ? n3(st.M.T) : '–' }; },
  dipende: [['m1', 'T']],
  leggi: function (p, M) {
   var s = p.sis, D = '(4 m₁ m₂ + m₃ (m₁ + m₂))', d = '; con $d = 1$ m', A, k, w; if (s !== 'mobile') { A = s === 'atwood' ? ['(m₁ − m₂)', '|m₁ − m₂|', '2 m₁ m₂ g'] : s === 'tavolo' ? ['m₂', 'm₂', 'm₁ m₂ g'] : ['(m₂ − m₁ sin θ)', '|m₂ − m₁ sin θ|', 'm₁ m₂ g (1 + sin θ)']; w = A[0] + ' g/(m₁ + m₂)'; return { a1: 'a₁ = ' + w, a2: 'a₂ = ' + w, T: 'T = ' + A[2] + '/(m₁ + m₂)', t: 't = √(2 d (m₁ + m₂)/(' + A[1] + ' g))' + d }; }
   A = { m1: 'g − 2 m₂ m₃ g/' + D, m2: 'g − 2 m₁ m₃ g/' + D, m3: '4 m₁ m₂ g/' + D }; for (w in A) if (!k || Math.abs(M.R.acc[w]) > Math.abs(M.R.acc[k])) k = w; w = { m1: 'a₁', m2: 'a₂', m3: 'a₃' }[k];
   return { a1: 'a₁ = ' + A.m1, a2: 'a₂ = ' + A.m2, a3: 'a₃ = ' + A.m3, T: 'T = 2 m₁ m₂ m₃ g/' + D, t: 't = √(2 d/|' + w + '|)' + d + ' e $' + w + ' = ' + A[k] + '$, la più grande delle tre accelerazioni' };
  },
  conti: function (st) {
   var p = st.p, R = st.M.R, s = p.sis, V = { atwood: 'm₁ positivo in giù, m₂ in su', tavolo: 'm₁ positivo verso il bordo, m₂ in giù', inclinato: 'm₁ positivo su per il piano, m₂ in giù', mobile: 'm₁ e m₂ positivi in giù, m₃ verso il bordo' }[s], E = [['versi', V], ['equazioni', R.eq.join('<br>')]];
   E.push(['risultato', s === 'atwood' ? 'a = (m₁ − m₂)g/(m₁ + m₂) = <b>' + n3(R.acc.m1) + ' m/s²</b>, T = 2m₁m₂g/(m₁ + m₂) = <b>' + n3(R.ten.T) + ' N</b>' : s === 'tavolo' ? 'a = m₂g/(m₁ + m₂) = <b>' + n3(R.acc.m1) + ' m/s²</b>, T = m₁m₂g/(m₁ + m₂) = <b>' + n3(R.ten.T) + ' N</b>' : s === 'inclinato' ? 'a = (m₂ − m₁ sin θ)g/(m₁ + m₂) = <b>' + n3(R.acc.m1) + ' m/s²</b>, T = m₁m₂g(1 + sin θ)/(m₁ + m₂) = <b>' + n3(R.ten.T) + ' N</b>' : 'T = 2m₁m₂m₃g/(4m₁m₂ + m₃(m₁ + m₂)) = <b>' + n3(R.ten.T) + ' N</b>, poi a₁ = g − T/m₁, a₂ = g − T/m₂, a₃ = 2T/m₃']); return E;
  },
  grafici: [{ titolo: 'La tensione al variare di m₂', nome: 'tensione della fune e pesi in funzione della massa m2', alto: 170,
   dati: function (st) { var p = st.p; function f(m) { var o = F.copia(p); o.m2 = m; return K3().SISTEMI[p.sis].risolvi(o).ten.T; } return { x: { nome: 'm₂', unita: 'kg', min: 0.1, max: 10 }, y: { nome: 'T', unita: 'N', min: 0, max: Math.max(p.m1 * GR * 2, 30) }, serie: [{ id: 'T', nome: 'tensione T', colore: F.C.tensione, f: f }, { id: '2', nome: 'peso m₂g', colore: COL.m2, tratto: [6, 4], f: function (m) { var v = m * GR; return v > Math.max(p.m1 * GR * 2, 30) ? NaN : v; } }], segni: [{ y: p.m1 * GR, nome: 'peso m₁g', colore: COL.m1 }] }; },
   istante: function (st) { return { punti: [{ x: st.p.m2, y: st.M.R.ten.T, colore: F.C.tensione }] }; }, onx: function (m, st, A) { A.imposta('m2', F.lim(Math.round(m * 20) / 20, 0.1, 10)); } },
   { titolo: 'Le accelerazioni al variare di m₂', nome: 'accelerazioni dei corpi in funzione della massa m2', alto: 150,
    dati: function (st) { var p = st.p; function f(m, i) { var o = F.copia(p); o.m2 = m; return K3().SISTEMI[p.sis].risolvi(o).acc[i]; } var S1 = p.sis === 'mobile' ? [['m1', 'a₁', undefined], ['m2', 'a₂', [7, 4]], ['m3', 'a₃', [2, 4]]] : [['m1', 'a (positiva: m₁ ' + { atwood: 'scende', tavolo: 'va al bordo', inclinato: 'sale' }[p.sis] + ')', undefined]]; return { x: { nome: 'm₂', unita: 'kg', min: 0.1, max: 10 }, y: { nome: 'a', unita: 'm/s²' }, serie: S1.map(function (z) { return { id: z[0], nome: z[1], colore: p.sis === 'mobile' ? COL[z[0]] : F.C.a, tratto: z[2], f: function (m) { return f(m, z[0]); } }; }), segni: [{ y: 0, nome: 'equilibrio', colore: '#c3ccec' }] }; },
    istante: function (st) { var p = st.p, R = st.M.R; return { punti: (p.sis === 'mobile' ? ['m1', 'm2', 'm3'] : ['m1']).map(function (i) { return { x: p.m2, y: R.acc[i], colore: p.sis === 'mobile' ? COL[i] : F.C.a }; }) }; } }],
  descrivi: function (st) { var p = st.p, R = st.M.R, q = stato(p, st.M, st.t); return 'Sistema: ' + TIT[p.sis] + (p.sis === 'inclinato' ? ' a ' + n3(p.th) + ' gradi' : '') + '. Masse ' + Object.keys(R.acc).map(function (i) { return NOMI[i] + ' ' + n3(p[i]) + ' kg'; }).join(', ') + '. ' + (st.M.T ? 'Accelerazioni ' + Object.keys(R.acc).map(function (i) { return NOMI[i] + ' ' + n3(R.acc[i]) + ' m/s² ' + K3().SISTEMI[p.sis].verso[i]; }).join(', ') + '. ' : 'Sistema in equilibrio. ') + 'Tensione ' + n3(R.ten.T) + ' N.' + (st.t > 0 ? ' Spostamenti: ' + Object.keys(q.s).map(function (i) { return NOMI[i] + ' ' + n3(q.s[i]) + ' m'; }).join(', ') + '.' : ''); },
  domande: [['cacc', 'accelerazione di un corpo'], ['cten', 'tensione di una fune']], genera: function (t) { return K3().genCarrucole(t); },
  daDomanda: function (e, p) { p.sis = e.sistema; for (var k in e.par) p[k] = e.par[k]; return p; }, momento: function (e, st) { return st.T; },
  sfide: function (A, st) {
   return [
    { nome: 'Un decimo di g', testo: 'Macchina di Atwood con m₁ = 3 kg: scegli m₂ perché m₁ scenda con a = 0,1g (errore 3%).', prepara: A.sfida({ sis: 'atwood', m1: 3, m2: 1 }, { fissi: ['sis', 'm1'] }),
     verifica: function () { var a = st.M.R.acc.m1 / GR; return { ok: Math.abs(a - 0.1) <= 0.003, testo: 'm₁ ' + (a >= 0 ? 'scende' : 'sale') + ' con ' + n3(Math.abs(a)) + 'g.' }; },
     aiuto: '(m₁ − m₂)/(m₁ + m₂) = 0,1.', mostra: function () { A.metti({ m2: 2.45 }, { via: true }); }, spiega: 'm₂ = 0,9·3/1,1 = 2,45 kg. Masse quasi uguali rallentano la caduta: così Atwood misurava g.' },
    { nome: 'Tensione metà del peso', testo: 'm₁ = 2 kg sul tavolo liscio: con quale m₂ la fune tira con metà del peso di m₂ (errore 2%)?', prepara: A.sfida({ sis: 'tavolo', m1: 2, m2: 0.5 }, { fissi: ['sis', 'm1'] }),
     verifica: function () { var r = st.M.R.ten.T / st.p.m2 / GR; return { ok: Math.abs(r - 0.5) <= 0.01, testo: 'T è il ' + g.Lab.dec(100 * r, 1) + '% di m₂g.' }; },
     aiuto: 'T/(m₂g) = m₁/(m₁ + m₂).', mostra: function () { A.metti({ m2: 2 }, { via: true }); }, spiega: 'Con masse uguali a = g/2: la fune tira con metà del peso. T è uguale a m₂g solo se niente accelera.' },
    { nome: 'Fermi sul piano', testo: 'm₁ = 4 kg sul piano, m₂ = 2,5 kg appesa: trova l’inclinazione con cui il sistema resta quasi fermo (|a| sotto 0,1 m/s²).', prepara: A.sfida({ sis: 'inclinato', m1: 4, m2: 2.5, th: 20 }, { fissi: ['sis', 'm1', 'm2'] }),
     verifica: function () { var a = st.M.R.acc.m1; return { ok: Math.abs(a) < 0.1, testo: Math.abs(a) < 0.1 ? 'Quasi fermi.' : 'm₁ ' + (a > 0 ? 'sale' : 'scende') + ' con ' + n3(Math.abs(a)) + ' m/s².' }; },
     aiuto: 'Serve m₁g sin θ = m₂g.', mostra: function () { A.metti({ th: 39 }, { via: true }); }, spiega: 'sin θ = 2,5/4 = 0,625 ⇒ θ = 38,7°.' },
    { nome: 'Fermo a mezz’aria', testo: 'Carrucola mobile, m₁ = 1 kg e m₃ = 8 kg: trova m₂ perché m₁ resti fermo mentre gli altri si muovono (|a₁| sotto 0,05 m/s²).', prepara: A.sfida({ sis: 'mobile', m1: 1, m2: 1, m3: 8 }, { fissi: ['sis', 'm1', 'm3'] }),
     verifica: function () { var a = st.M.R.acc.m1; return { ok: Math.abs(a) < 0.05, testo: 'm₁ ' + (Math.abs(a) < 0.05 ? 'non accelera' : (a > 0 ? 'scende' : 'sale') + ' con ' + n3(Math.abs(a)) + ' m/s²') + '; m₃ accelera di ' + n3(st.M.R.acc.m3) + ' m/s².' }; },
     aiuto: 'Se m₁ non accelera, T = m₁g. Da T ricavi a₃ e poi a₂.', mostra: function () { A.metti({ m2: 2 }, { via: true }); }, spiega: 'T = m₁g ⇒ a₃ = 2T/m₃ = g/4 ⇒ a₂ = 2a₃ = g/2 ⇒ m₂(g − g/2) = m₁g ⇒ m₂ = 2 kg.' }];
  }
 });
}
g.FisLab3 = g.FisLab3 || {}; g.FisLab3.carrucole = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, corpi: corpi } };
if (typeof module !== 'undefined') module.exports = g.FisLab3.carrucole;
})(typeof window !== 'undefined' ? window : globalThis);
