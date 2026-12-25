/* Fisica · Blocco 1 · Vettori nel piano: si tirano le punte di A e B e si girano gli assi. Componenti in fila sulle due rette, modulo della somma tra il minimo e il massimo possibile.
 * Conti da polare(), angolo(), ruota(), modulo() (atlante.js). Componenti (Ax…) e moduli con angoli (mA…) sono gli stessi vettori: li tiene d'accordo vincola(). Test: tests/lab_fisica_b1_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), PI = Math.PI, RAD = PI / 180;
function K1() { return (g.AtlasFisB1 || require('./atlante.js'))._core; }
function n3(x) { return F.n(Math.abs(x) < 5e-10 ? 0 : x); }
function par(x) { return x < -5e-10 ? '(' + n3(x) + ')' : n3(x); }
function tondo(x) { return parseFloat(x.toFixed(9)); }

function coppia(A, B) { var K = K1(); return { Ax: tondo(A[0]), Ay: tondo(A[1]), Bx: tondo(B[0]), By: tondo(B[1]), mA: tondo(K.modulo(A)), tA: tondo(K.angolo(A)), mB: tondo(K.modulo(B)), tB: tondo(K.angolo(B)) }; }
function accorda(p, k) { var K = K1(), q; ['A', 'B'].forEach(function (n) { if (k === n + 'x' || k === n + 'y') { q = [p[n + 'x'], p[n + 'y']]; p['m' + n] = tondo(K.modulo(q)); if (p['m' + n] > 0) p['t' + n] = tondo(K.angolo(q)); } if (k === 'm' + n || k === 't' + n) { q = K.polare(p['m' + n], p['t' + n]); p[n + 'x'] = tondo(q[0]); p[n + 'y'] = tondo(q[1]); } }); }
function modello(p) {
 var K = K1(), A = [p.Ax, p.Ay], B = [p.Bx, p.By], M = { A: A, B: B, S: [A[0] + B[0], A[1] + B[1]], D: [A[0] - B[0], A[1] - B[1]] };
 M.a = K.modulo(A); M.b = K.modulo(B); M.s = K.modulo(M.S); M.d = K.modulo(M.D); M.Ar = K.ruota(A, p.phi); M.Br = K.ruota(B, p.phi); M.tA = K.angolo(A); M.tB = K.angolo(B); M.tS = K.angolo(M.S);
 var g2 = Math.abs(M.tA - M.tB); M.tra = M.a > 1e-9 && M.b > 1e-9 ? Math.min(g2, 360 - g2) : null; M.min = Math.abs(M.a - M.b); M.max = M.a + M.b; return M;
}
function raggio(v) { return [5, 6, 8, 10, 12.5, 16, 20, 25].filter(function (z) { return z >= v; })[0] || Math.ceil(v); }
function quadrante(v) { return Math.abs(v[0]) < 1e-9 || Math.abs(v[1]) < 1e-9 ? 'su un asse' : 'nel ' + (v[0] > 0 ? v[1] > 0 ? 'primo' : 'quarto' : v[1] > 0 ? 'secondo' : 'terzo') + ' quadrante'; }

var CO = { A: '#4dd4ff', B: '#ffd24a', S: '#3ccf8e', D: '#ff8fa8', R: '#c08bff' };
function disegna(S, st) {
 var p = st.p, M = st.M, s2 = S.stretta, x = S.x, cop = st.cop, tipo = cop && st.ex ? st.ex.tipo : '', i, Q = s2 ? { a: 6, b: 6, w: 378, h: 286 } : { a: 12, b: 12, w: 520, h: 496 }, cx = Q.a + Q.w / 2, cy = Q.b + Q.h / 2, solo = tipo === 'vang' || tipo === 'vrot';
 var R = st.tieni || raggio(1.04 * Math.max(M.a, solo ? 0 : M.b, cop ? 0 : M.s, st.vedi.diff && !cop ? M.d : 0, tipo === 'vsom' ? M.max * 0.7 : 0, 4)), k = Q.h / 2 / R; function X(v) { return cx + v * k; } function Y(v) { return cy - v * k; } S.car0 = { X: X, Y: Y, k: k, R: R, cx: cx, cy: cy, Q: Q };
 // quadretti da una unità
 x.save(); x.beginPath(); x.rect(Q.a, Q.b, Q.w, Q.h); x.clip(); x.fillStyle = 'rgba(120,145,215,.05)'; x.fillRect(Q.a, Q.b, Q.w, Q.h); var pg = k < 9 ? 5 : 1, nx = Math.ceil(Q.w / 2 / k); x.strokeStyle = 'rgba(120,145,215,.2)'; x.lineWidth = 1; x.beginPath(); for (i = -Math.ceil(nx / pg) * pg; i <= nx; i += pg) { x.moveTo(X(i), Q.b); x.lineTo(X(i), Q.b + Q.h); x.moveTo(Q.a, Y(i)); x.lineTo(Q.a + Q.w, Y(i)); } x.stroke();
 S.riga(Q.a, cy, Q.a + Q.w, cy, '#9db0ee', 1.6); S.riga(cx, Q.b, cx, Q.b + Q.h, '#9db0ee', 1.6); var pn = [1, 2, 5, 10].filter(function (z) { return z * k >= (s2 ? 26 : 34); })[0] || 10; for (i = -nx + 1; i < nx; i++) if (i && i % pn === 0) { S.scrivi(String(i).replace('-', '−'), X(i), cy + 15, { a: 'center', d: 12, c: '#b8c1e3' }); if (Math.abs(i) < R - 0.4) S.scrivi(String(i).replace('-', '−'), cx - 6, Y(i), { a: 'right', b: 'middle', d: 12, c: '#b8c1e3' }); }
 S.scrivi('x', Q.a + Q.w - 14, cy - 8, { d: 14, p: 700, c: '#dfe7ff' }); S.scrivi('y', cx + 9, Q.b + 15, { d: 14, p: 700, c: '#dfe7ff' });
 // assi ruotati
 var gira = Math.abs(p.phi) > 1e-9 && (!cop || tipo === 'vrot'), e1 = [Math.cos(p.phi * RAD), Math.sin(p.phi * RAD)], e2 = [-e1[1], e1[0]], lun = R * 0.94; if (gira) {
  [[e1, 'x′'], [e2, 'y′']].forEach(function (z) { var l = lun; S.riga(X(-z[0][0] * l), Y(-z[0][1] * l), X(z[0][0] * l), Y(z[0][1] * l), 'rgba(206,170,255,.85)', 1.7, [8, 5]); S.scrivi(z[1], X(z[0][0] * l * 0.86) - z[0][1] * 14, Y(z[0][1] * l * 0.86) - z[0][0] * 14, { a: 'center', b: 'middle', d: 14, p: 700, c: '#dcbcff', f: 'rgba(9,13,30,.84)' }); }); F.angolo(S, cx, cy, s2 ? 24 : 34, Math.min(0, p.phi * RAD), Math.max(0, p.phi * RAD), '', { col: '#dcbcff' });
 }
 function freccia(da, a, nome, col, o) { F.vettore(S, X(da[0]), Y(da[1]), (a[0] - da[0]) * k, (a[1] - da[1]) * k, nome, col, o); }
 // componenti di A sugli assi in uso (quelli ruotati se φ non è zero)
 if (st.vedi.comp && !cop && M.a > 0.05) { var u1 = gira ? e1 : [1, 0], u2 = gira ? e2 : [0, 1], c1 = gira ? M.Ar[0] : M.A[0], c2 = gira ? M.Ar[1] : M.A[1], P1 = [u1[0] * c1, u1[1] * c1], P2 = [u2[0] * c2, u2[1] * c2], cc = gira ? CO.R : '#8fb8ff';
  S.riga(X(M.A[0]), Y(M.A[1]), X(P1[0]), Y(P1[1]), 'rgba(223,231,255,.55)', 1.2, [3, 4]); S.riga(X(M.A[0]), Y(M.A[1]), X(P2[0]), Y(P2[1]), 'rgba(223,231,255,.55)', 1.2, [3, 4]); if (Math.abs(c1) * k > 6) freccia([0, 0], P1, gira ? 'A′ₓ' : 'Aₓ', cc, { sp: 4, d: 13 }); if (Math.abs(c2) * k > 6) freccia([0, 0], P2, gira ? 'A′_{y}' : 'A_{y}', cc, { sp: 4, d: 13 }); }
 // parallelogramma, somma e differenza
 if (!solo && !cop) { if (st.vedi.par && M.b > 1e-9) { S.riga(X(M.A[0]), Y(M.A[1]), X(M.S[0]), Y(M.S[1]), CO.B, 1.6, [7, 5]); S.riga(X(M.B[0]), Y(M.B[1]), X(M.S[0]), Y(M.S[1]), CO.A, 1.6, [7, 5]); } if (p.mf) { x.strokeStyle = 'rgba(255,210,74,.45)'; x.lineWidth = 1.4; x.setLineDash([2, 5]); x.beginPath(); x.arc(X(M.A[0]), Y(M.A[1]), Math.max(0.1, M.b * k), 0, 2 * PI); x.stroke(); x.setLineDash([]); } if (st.vedi.diff && M.d * k > 6) freccia(M.B, M.A, 'A − B', CO.D, { sp: 2.6 }); if (M.s * k > 6 && M.b > 1e-9) freccia([0, 0], M.S, 'A + B', CO.S, { sp: 3.6 }); }
 if (M.a * k > 4) { freccia([0, 0], M.A, 'A', CO.A, { sp: 3.4 }); if (!gira && (tipo === 'vang' || !cop && M.a * k > 44)) F.angolo(S, cx, cy, s2 ? 24 : 34, 0, M.tA * RAD, '', { col: 'rgba(77,212,255,.9)' }); } if (!solo && M.b * k > 4) freccia([0, 0], M.B, 'B', CO.B, { sp: 3.4 }); x.restore();
 x.strokeStyle = 'rgba(150,170,235,.35)'; x.lineWidth = 1; x.strokeRect(Q.a, Q.b, Q.w, Q.h); if (cop) { S.scrivi(tipo === 'vsom' ? '|A + B| = ?' : tipo === 'vang' ? 'θ = ?' : 'A′ₓ = ?', s2 ? 195 : 690, s2 ? 340 : 250, { a: 'center', d: 18, p: 700, c: '#dfe7ff' }); return; }
 // le componenti in fila: A, poi B dalla punta di A; sotto la somma
 var a0 = s2 ? 12 : 552, w0 = s2 ? 366 : 296, z0 = a0 + w0 / 2, kr = w0 / 2 / Math.max(R, Math.abs(M.A[0]), Math.abs(M.A[1]), 1), dy = s2 ? 50 : 104, y0 = s2 ? 312 : 44; [['x', 0], ['y', 1]].forEach(function (z, j) {
  var y = y0 + j * dy, u = z[0] === 'x' ? 'ₓ' : '_{y}', a = M.A[z[1]], b = M.B[z[1]], s = a + b, r = y + (s2 ? 13 : 12), h = s2 ? 8 : 18; S.scrivi('A' + u + ' + B' + u + ' = ' + n3(a) + ' + ' + par(b) + ' = ', a0, y, { d: 13.5, c: '#dfe7ff', p: 600 }); S.scrivi(n3(s), a0 + w0, y, { a: 'right', d: 14, c: '#8df0c0', p: 700 });
  function barra(da, v, yy, col, hh) { x.fillStyle = col; x.fillRect(Math.min(z0 + da * kr, z0 + (da + v) * kr), yy, Math.abs(v) * kr, hh); } barra(0, a, r, CO.A, h); barra(a, b, r + h + 1, CO.B, h); barra(0, s, r + 2 * h + 2, CO.S, h); S.riga(z0, r - 3, z0, r + 3 * h + 5, '#dfe7ff', 1.6); if (!s2) [['A', CO.A], ['B', CO.B], ['A + B', CO.S]].forEach(function (w, e) { S.scrivi(w[0], a0, r + e * (h + 1) + h - 3, { d: 12, p: 700, c: w[1] }); }); S.riga(z0 + a * kr, r, z0 + a * kr, r + 2 * h + 1, 'rgba(223,231,255,.8)', 1.2, [3, 3]);
 });
 // dove cade |A + B| tra il minimo e il massimo possibile con questi moduli
 var ym = s2 ? 428 : 286, l0 = a0 + (s2 ? 4 : 0), lw = w0 - (s2 ? 8 : 0), mm = Math.max(M.max, 1e-9), hh = s2 ? 9 : 14; S.scrivi('|A + B| = ' + n3(M.s), a0, ym, { d: 13.5, p: 700, c: '#8df0c0' }); S.scrivi('tra ' + n3(M.min) + ' e ' + n3(M.max), a0 + w0, ym, { a: 'right', d: 13, c: '#c3ccec' }); x.fillStyle = 'rgba(159,180,255,.13)'; x.fillRect(l0, ym + 10, lw, hh); x.fillStyle = 'rgba(60,207,142,.35)'; x.fillRect(l0 + lw * M.min / mm, ym + 10, lw * (M.max - M.min) / mm, hh); S.riga(l0 + lw * M.s / mm, ym + 6, l0 + lw * M.s / mm, ym + 14 + hh, '#ffffff', 3);
 if (s2) return; var yy = 356; [['θ di A', M.a > 1e-9 ? n3(M.tA) + '°, ' + quadrante(M.A) : '—'], ['tra A e B', M.tra === null ? '—' : n3(M.tra) + '°'], ['assi girati di', n3(p.phi) + '°'], ['A′ₓ, A′_{y}', n3(M.Ar[0]) + ' e ' + n3(M.Ar[1])]].forEach(function (z, j) { S.scrivi(z[0], a0, yy + j * 30, { d: 13.5, c: j > 1 ? '#dcbcff' : '#c3ccec' }); S.scrivi(z[1], a0 + w0, yy + j * 30, { a: 'right', d: 14, p: 700, c: j > 1 ? '#dcbcff' : '#dfe7ff' }); });
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(1, 'vettori', [
 { id: 'b1-Q8', nome: 'A = (−3, −3): che angolo?', par: Object.assign(coppia([-3, -3], [0, 0]), { phi: 0 }), nota: 'arctan(A_{y}/Aₓ) = arctan 1 = 45°, ma A sta nel terzo quadrante: 45° + 180° = 225°.' },
 { id: 'b1-Q9', nome: '|A| = 3, |B| = 5: quanto può fare la somma?', par: Object.assign(coppia([3, 0], [2.5, 2.5 * Math.sqrt(3)]), { mf: true, coord: 'pol' }), nota: 'Gira B: |A + B| va da 5 − 3 = 2 (opposti) a 5 + 3 = 8 (concordi).' },
 { id: 'b1-Q10', nome: 'A = (1, 0) con gli assi girati di 90°', par: Object.assign(coppia([1, 0], [0, 0]), { phi: 90 }), nota: 'A′ₓ = Aₓ cos φ + A_{y} sin φ = 0, A′_{y} = −Aₓ sin φ + A_{y} cos φ = −1. A non si è mosso: sono girati gli assi.' }
]);

function mount(el, rep, dati) {
 var base = coppia([4, 2], [-1, 3]); base.phi = 0; base.mf = false; base.coord = 'xy';
 F.monta(el, rep, dati, {
  id: 'vettori', nome: 'Vettori: componenti, somma, assi ruotati', file: 'vettori',
  intro: 'Tira le punte di A e B. A destra le componenti si sommano una in fila all’altra; il pomello in fondo all’asse x gira gli assi.',
  par: base, larga: [860, 520], stretta: [390, 462], quota: 0.56, rifai: ['coord'], modello: modello, vincola: accorda, disegna: disegna,
  compiti: COMPITI,
  vedi: [['comp', 'Componenti di A'], ['par', 'Parallelogramma'], ['diff', 'A − B', false]],
  comandi: function (C, st) {
   var pol = st.p.coord === 'pol'; function V(n) { return pol ? [C.cur('m' + n, { nome: 'modulo |' + n + '|', sim: n, min: 0, max: 8, maxVero: 11.4, passo: 0.1, dec: 1 }), C.cur('t' + n, { nome: 'angolo di ' + n, sim: 'θ_{' + n + '}', min: 0, max: 360, passo: 1, unita: '°' })] : [C.cur(n + 'x', { nome: n + 'ₓ', min: -8, max: 8, minVero: -11.4, maxVero: 11.4, passo: 0.1, dec: 1 }), C.cur(n + 'y', { nome: n + '_{y}', min: -8, max: 8, minVero: -11.4, maxVero: 11.4, passo: 0.1, dec: 1 })]; }
   return [C.gruppo('Vettori', [C.scelta('coord', { nome: 'scrivi', opzioni: [['xy', 'componenti'], ['pol', 'modulo e angolo']], riga: true })].concat(V('A'), V('B'), [C.int('mf', { nome: 'Trascinando cambia solo la direzione' })])), C.gruppo('Assi', [C.cur('phi', { nome: 'assi girati di φ', min: -180, max: 180, passo: 1, unita: '°' })])];
  },
  maniglie: function (S, st, A) {
   var z = S.car0, p = st.p, K = [], s2 = S.stretta, r = s2 ? 9 : 10; if (!z) return K; function ferma() { st.tieni = z.R; } function sciogli() { st.tieni = null; S.ridisegna(); }
   ['A', 'B'].forEach(function (n) { // punta del vettore: con i moduli fissi gira soltanto
    var kx = n + 'x', ky = n + 'y', kt = 't' + n; if (A.fisso(kx) && A.fisso(kt)) return; function vai(a, b) { if (p.mf || A.fisso('m' + n)) A.imposta(kt, (Math.round(Math.atan2(b, a) / RAD) + 360) % 360); else { A.imposta(kx, F.lim(Math.round(a * 10) / 10, -8, 8)); A.imposta(ky, F.lim(Math.round(b * 10) / 10, -8, 8)); } }
    K.push({ id: n, par: [kx, kt], nome: 'punta di ' + n, x: z.X(p[kx]), y: z.Y(p[ky]), verso: 'xy', r: r, inizio: ferma, fine: sciogli, muovi: function (x, y) { vai((x - z.cx) / z.k, (z.cy - y) / z.k); }, passo: function (dx, dy, gr) { if (p.mf || A.fisso('m' + n)) A.imposta(kt, (Math.round(p[kt] - (dy - dx) * (gr ? 10 : 1)) + 3600) % 360); else vai(p[kx] + dx * (gr ? 1 : 0.1), p[ky] - dy * (gr ? 1 : 0.1)); }, valore: function () { return '(' + n3(st.p[kx]) + ', ' + n3(st.p[ky]) + ')'; } });
   });
   var l = z.R * 0.94; K.push(A.man({ par: 'phi', nome: 'asse x girato', x: F.lim(z.X(l * Math.cos(p.phi * RAD)), z.Q.a + 14, z.Q.a + z.Q.w - 14), y: F.lim(z.Y(l * Math.sin(p.phi * RAD)), z.Q.b + 14, z.Q.b + z.Q.h - 14), verso: 'gira', r: s2 ? 8 : 9, val: function (x, y) { return Math.atan2(z.cy - y, x - z.cx) / RAD; }, passo: 1, min: -180, max: 180, unita: '°' })); return K;
  },
  letture: [{ id: 's', nome: '|A + B|' }, { id: 'ts', nome: 'angolo di A + B', unita: '°' }, { id: 'tra', nome: 'tra A e B', unita: '°' }, { id: 'ar', nome: 'A′ₓ' }, { id: 'br', nome: 'A′_{y}' }],
  valori: function (st) { var M = st.M; return { s: n3(M.s), ts: M.s > 1e-9 ? n3(M.tS) : '—', tra: M.tra === null ? '—' : n3(M.tra), ar: n3(M.Ar[0]), br: n3(M.Ar[1]) }; },
  dipende: [['phi', 's']],
  leggi: function (p) {
   if (p.coord === 'pol') { var g2 = Math.abs(p.tA - p.tB) > 180, d = '|θ_{A} − θ_{B}|'; return { s: '|A + B| = √(A² + B² + 2 A B cos(θ_{A} − θ_{B}))', ts: 'tan θ = (A sin θ_{A} + B sin θ_{B})/(A cos θ_{A} + B cos θ_{B}); $θ$ sta nel quadrante di A + B', tra: 'γ = ' + (g2 ? '360° − ' : '') + d + '; se $' + d + (g2 ? ' >' : ' ≤') + ' 180°$', ar: 'A′ₓ = A cos(θ_{A} − φ)', br: 'A′_{y} = A sin(θ_{A} − φ)' }; }
   return { s: '|A + B| = √((Aₓ + Bₓ)² + (A_{y} + B_{y})²)', ts: 'tan θ = (A_{y} + B_{y})/(Aₓ + Bₓ); $θ$ sta nel quadrante di A + B', tra: 'cos γ = (Aₓ Bₓ + A_{y} B_{y})/(A B); con i moduli $A = √(Aₓ² + A_{y}²)$ e $B = √(Bₓ² + B_{y}²)$', ar: 'A′ₓ = Aₓ cos φ + A_{y} sin φ', br: 'A′_{y} = A_{y} cos φ − Aₓ sin φ' };
  },
  conti: function (st) {
   var p = st.p, M = st.M, A = M.A, B = M.B, K = [], f = p.phi, at = Math.abs(A[0]) > 1e-9 ? Math.atan(A[1] / A[0]) / RAD : null;
   K.push(['modulo e angolo di A', '|A| = √(' + n3(A[0] * A[0]) + ' + ' + n3(A[1] * A[1]) + ') = ' + n3(M.a) + (M.a < 1e-9 ? '' : at === null ? '<br>Aₓ = 0: θ = ' + n3(M.tA) + '°' : '<br>arctan(A_{y}/Aₓ) = ' + n3(at) + '°' + (Math.abs(at - M.tA) < 1e-6 ? ' e A è ' : ', ma A è ') + quadrante(A) + ': θ = <b>' + n3(M.tA) + '°</b>')]);
   K.push(['somma', 'A + B = (' + n3(M.S[0]) + ', ' + n3(M.S[1]) + '), modulo <b>' + n3(M.s) + '</b>']); if (M.tra !== null) K.push(['senza componenti', '|A + B|² = A² + B² + 2AB cos γ = ' + n3(M.a * M.a) + ' + ' + n3(M.b * M.b) + ' + 2·' + n3(M.a) + '·' + n3(M.b) + '·' + par(Math.cos(M.tra * RAD)) + ' = ' + n3(M.s * M.s)]);
   if (st.vedi.diff) K.push(['differenza', 'A − B = (' + n3(M.D[0]) + ', ' + n3(M.D[1]) + '), modulo ' + n3(M.d) + ': va dalla punta di B alla punta di A']);
   K.push(['assi girati di ' + n3(f) + '°', 'A′ₓ = Aₓ cos φ + A_{y} sin φ = ' + n3(M.Ar[0]) + '<br>A′_{y} = −Aₓ sin φ + A_{y} cos φ = ' + n3(M.Ar[1]) + '<br>il modulo resta ' + n3(Math.hypot(M.Ar[0], M.Ar[1]))]); return K;
  },
  grafici: [{ titolo: '|A + B| al variare dell’angolo tra A e B', nome: 'modulo della somma in funzione dell’angolo tra i due vettori', alto: 165,
   dati: function (st) { var M = st.M; return { x: { nome: 'γ', unita: '°', min: 0, max: 180 }, y: { nome: '|A + B|', min: 0, max: Math.max(M.max * 1.1, 1) }, serie: [{ id: 's', nome: 'modulo della somma', colore: CO.S, f: function (a) { return Math.sqrt(Math.max(0, M.a * M.a + M.b * M.b + 2 * M.a * M.b * Math.cos(a * RAD))); } }] }; },
   istante: function (st) { return { punti: st.M.tra === null ? [] : [{ x: st.M.tra, y: st.M.s, colore: CO.S }] }; }, onx: function (x, st, A) { var M = st.M; if (M.tra === null) return; var v = ((M.tB - M.tA) + 360) % 360 > 180 ? -1 : 1; A.imposta('tB', (Math.round(M.tA + v * F.lim(x, 0, 180)) + 720) % 360); } }],
  descrivi: function (st) { var M = st.M; return 'A = (' + n3(M.A[0]) + ', ' + n3(M.A[1]) + '), modulo ' + n3(M.a) + (M.a > 1e-9 ? ', angolo ' + n3(M.tA) + ' gradi' : '') + '. B = (' + n3(M.B[0]) + ', ' + n3(M.B[1]) + '), modulo ' + n3(M.b) + (M.b > 1e-9 ? ', angolo ' + n3(M.tB) + ' gradi' : '') + '. A + B = (' + n3(M.S[0]) + ', ' + n3(M.S[1]) + '), modulo ' + n3(M.s) + '. Assi girati di ' + n3(st.p.phi) + ' gradi: A primo = (' + n3(M.Ar[0]) + ', ' + n3(M.Ar[1]) + ').'; },
  domande: [['vang', 'angolo e quadrante'], ['vsom', 'modulo della somma'], ['vrot', 'assi ruotati']], genera: function (t) { return K1().genVettori(t); },
  daDomanda: function (e, p) { var q = coppia(e.A, e.B || [0, 0]); for (var k in q) p[k] = q[k]; p.phi = e.phi === undefined ? 0 : e.phi; p.mf = false; return p; },
  sfide: function (A, st) {
   function v(a, b, o) { var q = coppia(a, b), k; q.phi = 0; q.mf = false; q.coord = 'xy'; for (k in o || {}) q[k] = o[k]; return q; } var bl = ['Ax', 'Ay', 'mA', 'tA'];
   return [
    { nome: 'Somma su misura', testo: 'A = (2, −1) non si tocca. Scegli B in modo che A + B = (−4, 3).', prepara: A.sfida(v([2, -1], [1, 2]), { fissi: bl.concat(['phi', 'mf']) }),
     verifica: function () { var S = st.M.S; return { ok: Math.hypot(S[0] + 4, S[1] - 3) <= 0.08, testo: 'A + B = (' + n3(S[0]) + ', ' + n3(S[1]) + ').' }; }, aiuto: 'Una componente alla volta: 2 + Bₓ = −4.', mostra: function () { A.metti(coppia([2, -1], [-6, 4])); }, spiega: 'B = (−4, 3) − (2, −1) = (−6, 4): va dalla punta di A alla punta della somma.' },
    { nome: 'Tre, cinque e quattro', testo: '|A| = 3 e |B| = 5: gira B finché |A + B| = 4 (entro 0,05).', prepara: A.sfida(v([3, 0], [2.5, 2.5 * Math.sqrt(3)], { mf: true, coord: 'pol' }), { fissi: bl.concat(['mB', 'phi', 'mf', 'coord']) }),
     verifica: function () { var M = st.M; return { ok: Math.abs(M.s - 4) <= 0.05 && Math.abs(M.b - 5) <= 0.01, testo: '|A + B| = ' + n3(M.s) + ' con ' + (M.tra === null ? '—' : n3(M.tra) + '°') + ' tra i due.' }; }, aiuto: '16 = 9 + 25 + 30 cos γ. Il coseno viene negativo.', mostra: function () { A.metti(Object.assign(coppia([3, 0], K1().polare(5, 127)), { mf: true })); }, spiega: 'cos γ = −18/30 = −0,6: γ = 126,9°. Con questi moduli la somma può stare solo tra 2 e 8.' },
    { nome: 'L’asse comodo', testo: 'A = (−3, 4). Gira gli assi finché A sta tutto sull’asse x′, dalla parte positiva (|A′_{y}| sotto 0,1).', prepara: A.sfida(v([-3, 4], [0, 0]), { fissi: bl.concat(['Bx', 'By', 'mB', 'tB', 'mf']) }),
     verifica: function () { var q = st.M.Ar; return { ok: Math.abs(q[1]) < 0.1 && q[0] > 0, testo: 'A′ = (' + n3(q[0]) + ', ' + n3(q[1]) + ').' }; }, aiuto: 'Gli assi devono girare proprio dell’angolo di A. Occhio al quadrante.', mostra: function () { A.metti({ phi: 127 }); }, spiega: 'arctan(4/−3) = −53,1°, ma A è nel secondo quadrante: 180° − 53,1° = 126,9°. Allora A′ = (5, 0). È quello che si fa sul piano inclinato.' },
    { nome: 'Somma lunga quanto la differenza', testo: 'A = (4, 3). Trova un B lungo almeno 2 per cui |A + B| = |A − B| (entro 0,05).', prepara: A.sfida(v([4, 3], [3, 1]), { fissi: bl.concat(['phi', 'mf']), vedi: { diff: true } }),
     verifica: function () { var M = st.M; return { ok: M.b >= 1.999 && Math.abs(M.s - M.d) <= 0.05, testo: '|A + B| = ' + n3(M.s) + ', |A − B| = ' + n3(M.d) + ', |B| = ' + n3(M.b) + '.' }; }, aiuto: 'Le due diagonali del parallelogramma sono uguali: che figura è?', mostra: function () { A.metti(coppia([4, 3], [-3, 4])); }, spiega: 'Serve un rettangolo: B perpendicolare ad A, per esempio (−3, 4). Infatti 4·(−3) + 3·4 = 0.' }];
  }
 });
}
g.FisLab1 = g.FisLab1 || {}; g.FisLab1.vettori = { mount: mount, compiti: COMPITI, _core: { modello: modello, accorda: accorda, coppia: coppia, quadrante: quadrante, raggio: raggio } };
if (typeof module !== 'undefined') module.exports = g.FisLab1.vettori;
})(typeof window !== 'undefined' ? window : globalThis);
