/* Fisica · Blocco 2 · Moto relativo: si gira la prua della barca (o si tira la corrente) e si guarda la traversata dalla riva o dalla zattera trascinata dall'acqua.
 * Tempo, deriva e strada da attraversa(), minimoTragitto() (atlante.js); qui l'angolo per un approdo qualsiasi e la figura. Test: tests/lab_fisica_b2_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), PI = Math.PI, RAD = PI / 180;
function K2() { return (g.AtlasFisB2 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }

/* p.vb = barca rispetto all'acqua, p.vc = corrente, p.phi = angolo della prua contato dal verso della corrente, p.X = approdo B sull'altra riva (+ a valle) */
function va(p, phi) { var c = Math.max(p.vc, 1e-9); return K2().attraversa(p.L, c, p.vb / c, phi); }
/* angoli della prua che portano in B: somma delle velocità diretta da A a B. Può non essercene nessuno se la corrente è troppo forte */
function pruePer(p) { var d = Math.hypot(p.X, p.L), s = p.vc * p.L / (p.vb * d), b = Math.atan2(p.L, p.X); if (s > 1) return []; return [b + Math.asin(s), b + PI - Math.asin(s)].map(function (z) { return z / RAD; }).filter(function (z, i, V) { return z > 0.01 && z < 179.99 && (!i || Math.abs(z - V[0]) > 1e-6); }); }
function modello(p) {
 var A = va(p, p.phi), k = p.vb / Math.max(p.vc, 1e-9), pari = Math.abs(k - 1) < 1e-9, c = p.vc < 1e-6 ? 90 : pari ? null : K2().minimoTragitto(k); // k = 1: la strada scende verso L ma non ci arriva mai
 return { A: A, T: A.T, Tmin: p.L / p.vb, k: k, corto: c, smin: k > 1 ? p.L : p.L / k, C: c === null ? null : va(p, c), err: A.drift - p.X };
}
function stato(p, M, t) { return { x: M.A.gx * t, y: M.A.gy * t, acqua: p.vc * t }; }
function campo(w) { var e = Math.pow(10, Math.floor(Math.log10(w))), f = w / e; return [1, 1.25, 1.6, 2, 2.5, 3.2, 4, 5, 6.3, 8, 10].filter(function (z) { return z >= f - 1e-9; })[0] * e; }
function caso(n) { var z = Math.sin(n * 127.1 + 311.7) * 43758.5453; return z - Math.floor(z); }

function barca(S, x, y, ang, l, col, alfa) { // vista dall'alto, prua verso ang
 var c = S.x, w = l * 0.36; c.save(); c.globalAlpha = alfa === undefined ? 1 : alfa; c.translate(x, y); c.rotate(-ang); c.fillStyle = col; c.strokeStyle = 'rgba(9,13,30,.9)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(l * 0.6, 0); c.quadraticCurveTo(l * 0.3, -w * 0.62, -l * 0.1, -w * 0.5); c.lineTo(-l * 0.4, -w * 0.42); c.lineTo(-l * 0.4, w * 0.42); c.lineTo(-l * 0.1, w * 0.5); c.quadraticCurveTo(l * 0.3, w * 0.62, l * 0.6, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(40,24,12,.55)'; c.fillRect(-l * 0.24, -w * 0.28, l * 0.36, w * 0.56); c.restore();
}
function disegna(S, st) {
 var p = st.p, M = st.M, A = M.A, s2 = S.stretta, x = S.x, cop = st.cop, q = stato(p, M, st.t), i, mb = s2 ? 24 : 32, R = s2 ? { a: 0, b: 26, w: 390, h: 214 } : { a: 0, b: 34, w: 860, h: 330 }, d = cop ? 0 : A.drift, gara = st.vedi.gara && !cop && st.modo !== 'sfida', lun = s2 ? 78 : 128, mx = s2 ? 40 : 92;
 var xa = Math.min(0, d, p.X, gara && M.C ? M.C.drift : 0), xb = Math.max(0, d, p.X, gara ? Math.max(M.C ? M.C.drift : 0, p.vc * M.Tmin) : 0), W = st.tieni || campo(Math.max(xb - xa, p.L * (R.w - 2 * mx) / R.h, 1)), k = (R.w - 2 * mx) / W, ox = R.w / 2 - (xa + xb) / 2 * k, y0 = R.b + R.h, off = p.rif === 'acqua' ? -p.vc * st.t * k : 0; if (st.fermo) ox = st.fermo;
 var X = function (v) { return ox + v * k + off; }, Y = function (v) { return y0 - v * k; }, yL = Y(p.L), vv = [p.vb * Math.cos(p.phi * RAD), p.vb * Math.sin(p.phi * RAD)], kv = lun / Math.max(p.vb, p.vc, A.vt); if (st.scale) kv = st.scale;
 S.car0 = { X: X, Y: Y, k: k, W: W, ox: ox, y0: y0, kv: kv, yL: yL };
 // acqua e rive: dalla riva scorre l'acqua, dalla zattera scorrono le rive
 var gr = x.createLinearGradient ? x.createLinearGradient(0, yL, 0, y0) : null; if (gr) { gr.addColorStop(0, '#153a72'); gr.addColorStop(0.5, '#1c4c8f'); gr.addColorStop(1, '#153a72'); } x.fillStyle = gr || '#1c4c8f'; x.fillRect(S.x0, yL, S.x1 - S.x0, y0 - yL);
 x.save(); x.beginPath(); x.rect(S.x0, yL, S.x1 - S.x0, y0 - yL); x.clip(); var largo = S.x1 - S.x0 + 60, sc = p.rif === 'acqua' ? 0 : cop ? 0 : p.vc * st.t * k; x.strokeStyle = 'rgba(170,214,255,.42)'; x.lineWidth = 2; x.lineCap = 'round'; for (i = 0; i < (s2 ? 26 : 52); i++) { var lx = S.x0 - 30 + ((caso(i) * largo + sc) % largo + largo) % largo, ly = yL + (0.04 + 0.92 * caso(i + 90)) * (y0 - yL); x.beginPath(); x.moveTo(lx, ly); x.lineTo(lx + 8 + 14 * caso(i + 40), ly); x.stroke(); } x.restore();
 [[yL - 200, yL, -1], [y0, y0 + mb, 1]].forEach(function (z, j) {
  x.save(); x.beginPath(); x.rect(S.x0, j ? y0 : S.y0, S.x1 - S.x0, j ? mb : yL - S.y0); x.clip(); x.fillStyle = '#25553a'; x.fillRect(S.x0, z[0], S.x1 - S.x0, z[1] - z[0]); x.fillStyle = '#c9b27c'; x.fillRect(S.x0, j ? y0 : yL - 5, S.x1 - S.x0, 5);
  var passo = s2 ? 74 : 104, b = Math.floor((S.x0 - ox - off) / passo) - 1, e = Math.ceil((S.x1 - ox - off) / passo) + 1; for (i = b; i <= e; i++) { var cx = ox + off + (i + 0.2 + 0.6 * caso(i * 3 + j * 17 + 5)) * passo, cy = j ? y0 + mb * 0.62 : yL - (s2 ? 15 : 20), r = (s2 ? 6 : 8) + 3 * caso(i + 7 + j); if (Math.abs(cx - X(j ? 0 : p.X)) < (s2 ? 30 : 46)) continue; F.cerchio(S, cx, cy, r, '#3f8a53', 'rgba(9,13,30,.5)', 1.2); F.cerchio(S, cx - r * 0.25, cy - r * 0.25, r * 0.5, '#5bb173'); } x.restore();
 });
 // partenza A, approdo B
 function molo(px, py, su, nome) { x.fillStyle = '#8a6a3c'; x.fillRect(px - 9, su ? py - 4 : py - 5, 18, 9); F.bollo(S, su ? px : px - (s2 ? 20 : 28), su ? py - (s2 ? 14 : 18) : py + (s2 ? 13 : 17), nome, 13); }
 molo(X(0), y0, false, 'A'); molo(X(p.X), yL, true, 'B'); if (!cop && p.X === 0) S.riga(X(0), y0, X(0), yL, 'rgba(255,255,255,.28)', 1.2, [3, 6]);
 var bx = X(q.x), by = Y(q.y), ang = p.phi * RAD, lb = s2 ? 24 : 36;
 if (!cop) {
  // percorso visto da chi guarda: rispetto alla riva oppure rispetto all'acqua
  var fx = p.rif === 'acqua' ? function (t) { return ox + (A.gx - p.vc) * t * k; } : function (t) { return X(A.gx * t); }; if (st.modo !== 'sfida' || st.t > 0) S.riga(fx(0), y0, fx(st.modo === 'sfida' ? st.t : A.T), Y(st.modo === 'sfida' ? q.y : p.L), 'rgba(255,255,255,.5)', 1.6, [3, 5]);
  F.traccia(S, function (t) { return [fx(t), Y(A.gy * t)]; }, st.t, F.passoTraccia(A.T), { col: '#ffffff', r: s2 ? 2.4 : 3.2 });
  if (gara) [[90, '#ff9a3c', 'più rapida'], [M.corto, '#3ccf8e', 'più corta']].forEach(function (z) { if (z[0] === null || Math.abs(z[0] - p.phi) < 0.3) return; var G = va(p, z[0]), t = Math.min(st.t, G.T); S.riga(X(0), y0, X(G.drift), yL, z[1], 1.4, [7, 5]); barca(S, X(G.gx * t), Y(G.gy * t), z[0] * RAD, lb * 0.8, z[1], 0.85); S.scrivi(z[2], Math.min(X(G.drift) + (s2 ? 8 : 12), S.x1 - S.largo(z[2], { d: 13, p: 700 }) - 6), yL + (s2 ? 16 : 20), { d: 13, p: 700, c: z[1], f: 'rgba(9,13,30,.84)' }); });
  if (st.vedi.zat) { var zx = X(p.vc * st.t) - (s2 ? 22 : 32), zy = y0 - (s2 ? 13 : 17), zl = s2 ? 13 : 18; x.fillStyle = '#c08a5a'; x.strokeStyle = 'rgba(9,13,30,.8)'; x.lineWidth = 1.2; for (i = 0; i < 4; i++) { x.fillRect(zx - zl / 2, zy - zl / 2 + i * zl / 4, zl, zl / 4 - 1); } x.strokeRect(zx - zl / 2, zy - zl / 2, zl, zl); if (st.t > 0) S.scrivi('zattera', zx + zl * 0.8, zy + 5, { d: 12.5, p: 600, c: '#ffd9ae', f: 'rgba(9,13,30,.7)' }); }
 }
 barca(S, bx, by, ang, lb, '#f2f5ff');
 // triangolo delle velocità sulla barca, finché c'è posto sopra; l'angolo sta scritto sulla riva
 var ux = vv[0] * kv, uy = vv[1] * kv, cc = p.vc * kv; if (st.t === 0) F.angolo(S, bx, by, s2 ? 26 : 40, 0, ang, '');
 S.scrivi('prua a ' + (cop && st.ex && st.ex.tipo === 'fangolo' ? '?' : n3(p.phi) + '°'), X(0) + (s2 ? 16 : 24), y0 + (s2 ? 18 : 23), { d: 13, p: 700, c: '#ffe49a', f: 'rgba(9,13,30,.84)' });
 if (st.t === 0 || by - uy > (p.rif === 'acqua' ? yL + 18 : s2 ? 18 : 24)) {
  if (st.t === 0 && !cop) F.occupa(S, bx + ux - 13, by - uy - 13, bx + ux + 13, by - uy + 13); F.vettore(S, bx, by, ux, uy, s2 ? 'barca' : 'barca nell’acqua', F.C.v, { sp: 3, d: 13.5 });
  if (st.vedi.tri && p.rif !== 'acqua') { if (p.vc > 0) F.vettore(S, bx + ux, by - uy, cc, 0, 'corrente', F.C.uno, { sp: 3, d: 13.5 }); if (!cop) { F.vettore(S, bx, by, ux + cc, uy, '', '#ffffff', { sp: 3 }); S.scrivi('vista da riva', bx + (ux + cc) * 0.55 + (s2 ? 9 : 13), by - uy * 0.55 + (s2 ? 10 : 12), { d: 13.5, p: 700, c: '#ffffff', f: 'rgba(9,13,30,.84)' }); } }
 }
 if (p.rif === 'acqua' && p.vc > 0) { var rx = F.lim(X(p.X) + (s2 ? 22 : 34), S.x0 + 6, S.x1 - (s2 ? 176 : 196) - cc * 0.8); F.vettore(S, rx + cc * 0.8, yL - (s2 ? 13 : 18), -cc * 0.8, 0, '', '#ffb27a', { sp: 2.6 }); S.scrivi('le rive scorrono indietro', rx + cc * 0.8 + 8, yL - (s2 ? 9 : 13), { d: 13, p: 600, c: '#ffd9ae', f: 'rgba(9,13,30,.84)' }); }
 if (cop) return;
 var fine = st.t >= A.T - 1e-9; if (fine && p.rif !== 'acqua' && Math.abs(M.err) * k > 6) F.quota(S, X(p.X), yL + (s2 ? 15 : 20), X(A.drift), yL + (s2 ? 15 : 20), n3(Math.abs(M.err)) + ' m', 1);
 if (fine) F.stato(S, Math.abs(M.err) <= 0.01 * p.L ? 'arrivata in B' : n3(Math.abs(M.err)) + ' m a ' + (M.err > 0 ? 'valle' : 'monte') + ' di B', Math.abs(M.err) <= 0.01 * p.L ? '#8df0c0' : '#ffb27a', { x: S.x1 - (s2 ? 10 : 18), y: y0 + (s2 ? 18 : 23), a: 'right' });
 // sotto: tempo e strada, con la tacca del valore più piccolo possibile
 var bw = s2 ? 362 : 384, h = s2 ? 13 : 16, tacca = st.modo !== 'sfida', Z = [['tempo', A.T, M.Tmin, 's', '#ff9a3c'], ['strada vista da riva', A.s, M.smin, 'm', '#3ccf8e']]; Z.forEach(function (z, j) {
  var a = s2 ? 14 : 30 + j * 416, y = s2 ? 292 + j * 42 : 436, mxv = Math.max(z[1], z[2] * 1.6), ad = z[1] * (st.t / A.T); S.scrivi(z[0] + ': ' + n3(ad) + ' ' + z[3] + ' su ' + n3(z[1]), a, y - 6, { d: 13, p: 600, c: '#dfe7ff' }); x.fillStyle = 'rgba(159,180,255,.13)'; x.fillRect(a, y, bw, h); x.fillStyle = 'rgba(159,180,255,.3)'; x.fillRect(a, y, bw * z[1] / mxv, h); x.fillStyle = z[4]; x.fillRect(a, y, bw * ad / mxv, h);
  if (tacca) { var tx = a + bw * z[2] / mxv; S.riga(tx, y - 4, tx, y + h + 4, '#ffffff', 2.4); S.scrivi('minimo ' + n3(z[2]), a + bw, y - 6, { a: 'right', d: 13, c: '#c3ccec' }); }
 });
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(2, 'fiume', [
 { id: 'b2-S3.3a', nome: 'nel minor tempo', par: { L: 100, vc: 2, vb: 3, phi: 90 }, nota: 'Numeri scelti qui, k = 1,5. Prua perpendicolare: tempo L/(kv) = 33,3 s, strada L√(k² + 1)/k = 120 m.' },
 { id: 'b2-S3.3b', nome: 'tragitto più corto', par: { L: 100, vc: 2, vb: 3, phi: 131.81 }, nota: 'Prua a 90° + arcsin(1/k) = 131,8°: va dritta, 100 m in L/(v√(k² − 1)) = 44,7 s.' },
 { id: 'b2-S3.4', nome: 'i due nuotatori', par: { L: 100, vc: 1, vb: 1.5, phi: 90 }, nota: 'Numeri scelti qui. Chi nuota di traverso tocca riva dopo 66,7 s, 66,7 m più a valle; chi va dritto ci mette 89,4 s: restano 22,8 s per tornare a piedi in B, a 2,93 m/s.' },
 { id: 'ex-A6-2223-1', nome: 'barca più lenta della corrente', par: { L: 300, vc: 5, vb: 3, phi: 126.87 }, nota: 'cos φ = −3/5: φ = 126,9°, 500 m in 125 s. A 90° ci metterebbe 100 s ma farebbe più strada.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'fiume', nome: 'Attraversare un fiume', file: 'attraversare-un-fiume',
  intro: 'Tira la punta della freccia gialla per girare la prua e scegliere la velocità; poi parti. Guarda la stessa traversata anche dalla zattera, che va con la corrente.',
  par: { L: 100, vc: 2, vb: 3, phi: 90, X: 0, rif: 'riva' }, larga: [860, 466], stretta: [390, 354], quota: 0.52, tengono: ['rif'],
  modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna,
  compiti: COMPITI,
  vedi: [['tri', 'Triangolo delle velocità', true], ['zat', 'Zattera', true], ['gara', 'Barca più rapida e strada più corta', false]],
  comandi: function (C, st) {
   return [C.gruppo('Barca', [C.cur('phi', { nome: 'prua φ (dalla corrente)', min: 10, max: 170, passo: 0.5, unita: '°', dec: 1 }), C.cur('vb', { nome: 'velocità nell’acqua v_{b}', min: 0.3, max: 10, passo: 0.05, unita: 'm/s', dec: 2 })]),
    C.gruppo('Fiume', [C.cur('vc', { nome: 'corrente v', min: 0, max: 6, passo: 0.05, unita: 'm/s', dec: 2 }), C.cur('L', { nome: 'larghezza L', min: 20, max: 400, passo: 5, unita: 'm' }), C.cur('X', { nome: 'approdo B (+ a valle)', curva: false, min: -200, max: 400, passo: 1, unita: 'm' })]),
    C.gruppo('Punto di vista', [C.scelta('rif', { nome: 'guardi da', opzioni: [['riva', 'riva'], ['acqua', 'zattera (acqua ferma)']], riga: true })])];
  },
  maniglie: function (S, st, A) {
   var z = S.car0, p = st.p, M = st.M, K = [], s2 = S.stretta, r = s2 ? 9 : 10; if (!z) return K; function ferma() { st.tieni = z.W; st.fermo = z.ox; st.scale = z.kv; } function sciogli() { st.tieni = st.fermo = st.scale = null; S.ridisegna(); }
   function prua(v, a) { if (!A.fisso('vb')) A.imposta('vb', F.lim(Math.round(v * 20) / 20, 0.3, 10)); if (!A.fisso('phi')) A.imposta('phi', F.lim(Math.round(a * 2) / 2, 10, 170)); }
   if (st.t === 0) {
    var ux = p.vb * Math.cos(p.phi * RAD) * z.kv, uy = p.vb * Math.sin(p.phi * RAD) * z.kv;
    K.push({ id: 'prua', par: ['vb', 'phi'], nome: 'prua della barca', x: z.X(0) + ux, y: z.y0 - uy, verso: 'xy', r: r, inizio: ferma, fine: sciogli, muovi: function (x, y) { var a = x - z.X(0), b = z.y0 - y; prua(Math.hypot(a, b) / z.kv, Math.atan2(Math.max(b, 0.01), a) / RAD); }, passo: function (dx, dy, gr) { prua(p.vb - dy * (gr ? 0.5 : 0.05), p.phi - dx * (gr ? 5 : 1)); }, valore: function () { return n3(st.p.phi) + '° dalla corrente, ' + n3(st.p.vb) + ' m/s'; } });
    if (st.vedi.tri && p.rif !== 'acqua') K.push(A.man({ par: 'vc', nome: 'corrente', x: z.X(0) + ux + p.vc * z.kv, y: z.y0 - uy, verso: 'x', r: r, inizio: ferma, fine: sciogli, val: function (x) { return (x - z.X(0) - ux) / z.kv; }, passo: 0.05, min: 0, max: 6, unita: 'm/s', dec: 2 }));
    K.push(A.man({ par: 'L', nome: 'larghezza del fiume', x: z.X(p.X) + (s2 ? 60 : 110), y: z.yL, verso: 'y', r: s2 ? 8 : 9, inizio: ferma, fine: sciogli, val: function (x, y) { return (z.y0 - y) / z.k; }, passo: 5, min: 20, max: 400, unita: 'm' }));
    K.push(A.man({ par: 'X', nome: 'approdo B', x: z.X(p.X), y: z.yL, verso: 'x', r: s2 ? 12 : 14, segno: 0, inizio: ferma, fine: sciogli, val: function (x) { return (x - z.X(0)) / z.k; }, passo: 1, min: -200, max: 400, unita: 'm' }));
   }
   var q = stato(p, M, st.t); K.push({ id: 'barca', nome: 'barca: posizione nella traversata', x: z.X(q.x), y: z.Y(q.y), verso: 'xy', r: s2 ? 15 : 20, segno: 0, muto: st.t === 0, muovi: function (x, y) { A.tempo(F.lim((z.y0 - y) / z.k / M.A.gy, 0, M.T)); }, passo: function (dx, dy, gr) { A.tempo(F.lim(st.t + (dx - dy > 0 ? 1 : -1) * M.T * (gr ? 0.1 : 0.02), 0, M.T)); }, valore: function () { return 'dopo ' + n3(st.t) + ' s'; } });
   return K;
  },
  letture: [{ id: 'T', nome: 'tempo', unita: 's' }, { id: 'd', nome: 'deriva a valle', unita: 'm', t: false }, { id: 's', nome: 'strada', unita: 'm' }, { id: 'v', nome: 'velocità da riva', unita: 'm/s' }],
  valori: function (st) { var A = st.M.A; return { T: n3(A.T), d: n3(Math.abs(A.drift) < 5e-4 * st.p.L ? 0 : A.drift), s: n3(A.s), v: n3(A.vt) }; },
  grandezze: [{ id: 'dr', nome: 'deriva a valle', unita: 'm', num: function (st) { return st.M.A.drift; } }, { id: 'co', nome: 'prua del minimo tragitto', unita: '°', num: function (st) { return st.M.corto; } }], dipende: [['vc', 'T']],
  leggi: function (p) {
   var V = '√(v² + v_{b}² + 2 v v_{b} cos φ)'; return { T: 'T = L/(v_{b} sin φ)', v: 'v_{riva} = ' + V, s: 's = L ' + V + '/(v_{b} sin φ)', dr: 'd = L (v + v_{b} cos φ)/(v_{b} sin φ)',
    co: p.vb > p.vc ? 'cos φ_{m} = −v/v_{b}; barca più veloce della corrente ($v_{b} > v$): va dritta' : 'cos φ_{m} = −v_{b}/v; corrente più forte della barca: $v_{b} < v$' };
  },
  conti: function (st) {
   var p = st.p, M = st.M, A = M.A, sf = st.modo === 'sfida', K = [['somma delle velocità', 'lungo la corrente: v + v_{b} cos φ = ' + n3(p.vc) + ' + (' + n3(p.vb * Math.cos(p.phi * RAD)) + ') = ' + n3(A.gx) + ' m/s<br>verso l’altra riva: v_{b} sin φ = ' + n3(A.gy) + ' m/s'], ['tempo', 'L/(v_{b} sin φ) = <b>' + n3(A.T) + ' s</b>: la corrente non lo cambia'], ['deriva e strada', n3(A.gx) + '·' + n3(A.T) + ' = <b>' + n3(A.drift) + ' m</b>, strada √(L² + deriva²) = ' + n3(A.s) + ' m']];
   if (!sf) { var B = pruePer(p); K.push(['minimo tempo', 'prua a 90°: L/v_{b} = ' + n3(M.Tmin) + ' s'], ['minimo tragitto', p.vc < 1e-6 ? 'senza corrente è lo stesso: prua a 90°' : M.corto === null ? 'barca e corrente uguali: più giri la prua a monte e meno strada fai, ma il tempo cresce senza limite' : M.k > 1 ? 'cos φ = −v/v_{b}: φ = ' + n3(M.corto) + '°, va dritta (' + n3(p.L) + ' m)' : 'corrente più forte della barca: cos φ = −v_{b}/v, φ = ' + n3(M.corto) + '° e ' + n3(M.smin) + ' m'], ['per arrivare in B', B.length ? 'prua a ' + B.map(function (b) { return n3(b) + '°'; }).join(' oppure ') : 'impossibile: la corrente è troppo forte']); } return K;
  },
  grafici: [{ titolo: 'Dove arrivi, al variare della prua', nome: 'deriva a valle in funzione dell’angolo della prua', alto: 170,
   dati: function (st) { var p = st.p, M = st.M, c = Math.max(2 * p.L, Math.abs(M.A.drift) * 1.15, Math.abs(p.X) * 1.3); return { x: { nome: 'φ', unita: '°', min: 10, max: 170 }, y: { nome: 'deriva', unita: 'm', min: -c * 0.6, max: c }, serie: [{ id: 'd', nome: 'deriva a valle', colore: '#ffffff', f: function (a) { var d = va(p, a).drift; return d <= c * 1.0001 && d >= -c * 0.6 ? d : NaN; } }, { id: 'B', nome: 'approdo B', colore: '#3ccf8e', tratto: [7, 4], punti: [[10, p.X], [170, p.X]] }] }; },
   istante: function (st) { return { punti: [{ x: st.p.phi, y: st.M.A.drift, colore: '#ffffff' }] }; }, onx: function (x, st, A) { A.imposta('phi', F.lim(Math.round(x * 2) / 2, 10, 170)); } },
   { titolo: 'Tempo e strada, in volte il minimo', nome: 'tempo e strada divisi per i loro valori minimi in funzione dell’angolo della prua', alto: 170,
    dati: function (st) { var p = st.p, M = st.M; function taglia(v) { return v <= 4 ? v : NaN; } return { x: { nome: 'φ', unita: '°', min: 10, max: 170 }, y: { nome: 'volte', min: 1, max: 4 }, serie: st.modo === 'sfida' ? [] : [{ id: 't', nome: 'tempo', colore: '#ff9a3c', f: function (a) { return taglia(va(p, a).T / M.Tmin); } }, { id: 's', nome: 'strada', colore: '#3ccf8e', tratto: [7, 4], f: function (a) { return taglia(va(p, a).s / M.smin); } }] }; },
    istante: function (st) { var M = st.M; return { punti: st.modo === 'sfida' ? [] : [[M.A.T / M.Tmin, '#ff9a3c'], [M.A.s / M.smin, '#3ccf8e']].filter(function (z) { return z[0] <= 4; }).map(function (z) { return { x: st.p.phi, y: z[0], colore: z[1] }; }) }; }, onx: function (x, st, A) { A.imposta('phi', F.lim(Math.round(x * 2) / 2, 10, 170)); } }],
  descrivi: function (st) { var p = st.p, M = st.M, A = M.A, q = stato(p, M, st.t); return 'Fiume largo ' + n3(p.L) + ' m, corrente ' + n3(p.vc) + ' m/s verso destra, barca ' + n3(p.vb) + ' m/s con la prua a ' + n3(p.phi) + ' gradi dalla corrente. Attraversa in ' + n3(A.T) + ' s e arriva ' + n3(Math.abs(M.err)) + ' m a ' + (M.err >= 0 ? 'valle' : 'monte') + ' di B. Adesso è a ' + n3(q.y) + ' m dalla riva di partenza e ' + n3(q.x) + ' m a valle. Vista ' + (p.rif === 'riva' ? 'dalla riva.' : 'dalla zattera: l’acqua è ferma e le rive scorrono indietro.'); },
  domande: [['fderiva', 'minimo tempo: deriva'], ['fangolo', 'minimo tragitto: angolo'], ['ftempo', 'minimo tragitto: tempo']], genera: function (t) { return K2().genFiume(t); },
  daDomanda: function (e, p) { p.L = e.par.L; p.vc = e.par.vc; p.vb = e.par.k * e.par.vc; p.phi = e.tipo === 'fangolo' ? 90 : e.phi; p.X = 0; p.rif = 'riva'; return p; }, svela: function (e, p) { p.phi = e.phi; return p; },
  sfide: function (A, st) {
   return [
    { nome: 'Il più in fretta possibile', testo: 'Corrente 2 m/s, barca 3 m/s. Trova la prua che fa toccare l’altra riva nel minor tempo, non importa dove.', prepara: A.sfida({ L: 100, vc: 2, vb: 3, phi: 125, X: 0, rif: 'riva' }, { fissi: ['L', 'vc', 'vb', 'X'] }),
     verifica: function () { var M = st.M; return { ok: M.A.T <= 1.0003 * M.Tmin, testo: 'Ci mette ' + n3(M.A.T) + ' s.' }; }, aiuto: 'Per avvicinarsi all’altra riva conta solo la parte di velocità perpendicolare alle rive.', mostra: function () { A.metti({ phi: 90 }, { via: true }); }, spiega: 'Prua a 90°: tutta la velocità della barca porta verso l’altra riva. 100/3 = 33,3 s, qualunque sia la corrente.' },
    { nome: 'Dritto in faccia', testo: 'Stessa barca: arriva proprio in B, di fronte ad A (entro 1,5 m).', prepara: A.sfida({ L: 100, vc: 2, vb: 3, phi: 90, X: 0, rif: 'riva' }, { fissi: ['L', 'vc', 'vb', 'X'] }),
     verifica: function () { var e = st.M.err; return { ok: Math.abs(e) <= 1.5, testo: 'Arriva ' + n3(Math.abs(e)) + ' m a ' + (e > 0 ? 'valle' : 'monte') + ' di B.' }; }, aiuto: 'La parte della tua velocità lungo il fiume deve annullare la corrente.', mostra: function () { A.metti({ phi: 132 }, { via: true }); }, spiega: '3 cos φ = −2: φ = 131,8°. Verso l’altra riva restano √(9 − 4) = 2,24 m/s: 44,7 s.' },
    { nome: 'Corrente troppo forte', testo: 'Appello 2022/23: fiume 300 m, corrente 5 m/s, barca 3 m/s. Dritto non si può: trova la prua che fa fare meno strada (entro 2°).', prepara: A.sfida({ L: 300, vc: 5, vb: 3, phi: 90, X: 0, rif: 'riva' }, { fissi: ['L', 'vc', 'vb', 'X'] }),
     verifica: function () { var M = st.M; return { ok: Math.abs(st.p.phi - M.corto) <= 2, testo: 'La strada è lunga ' + n3(M.A.s) + ' m.' }; }, aiuto: 'La strada è più corta quando la velocità vista da riva è perpendicolare alla prua.', mostra: function () { A.metti({ phi: 127 }, { via: true }); }, spiega: 'cos φ = −3/5: φ = 126,9°. Da riva va a 4 m/s, la strada è 300·5/3 = 500 m e dura 125 s.' },
    { nome: 'Attracca al molo', testo: 'Corrente 2 m/s, barca 1,8 m/s, fiume 100 m. Il molo B è 100 m più a valle: arrivaci (entro 2 m).', prepara: A.sfida({ L: 100, vc: 2, vb: 1.8, phi: 60, X: 100, rif: 'riva' }, { fissi: ['L', 'vc', 'vb', 'X'] }),
     verifica: function () { var e = st.M.err; return { ok: Math.abs(e) <= 2, testo: 'Arriva ' + n3(Math.abs(e)) + ' m a ' + (e > 0 ? 'valle' : 'monte') + ' del molo.' }; }, aiuto: 'Da riva la barca deve andare a 45°: le due parti della velocità devono essere uguali.', mostra: function () { A.metti({ phi: 97 }, { via: true }); }, spiega: '2 + 1,8 cos φ = 1,8 sin φ: φ = 96,8°. Ce n’è un’altra, 173°, ma ci mette otto volte tanto.' }];
  }
 });
}
g.FisLab2 = g.FisLab2 || {}; g.FisLab2.fiume = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, pruePer: pruePer, va: va } };
if (typeof module !== 'undefined') module.exports = g.FisLab2.fiume;
})(typeof window !== 'undefined' ? window : globalThis);
