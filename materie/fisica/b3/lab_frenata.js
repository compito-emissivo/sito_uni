/* Fisica · Blocco 3 · Spinta costante contro una resistenza −rv o −kv²: auto, barca a motore, corpo che cade nell'aria.
 * La resistenza cresce con la velocità finché pareggia la spinta (velocità limite); a motore spento frena e basta.
 * Leggi orarie da frenata() (atlante.js); qui energia, confronto con l'altra legge e figura. Test: tests/lab_fisica_b3_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), GR = 9.81, PI = Math.PI;
function K3() { return (g.AtlasFisB3 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }
var BASE = { strada: { legge: 'quadratica', m: 1000, c: 0.8, F: 3000, v0: 0 }, acqua: { legge: 'lineare', m: 500, c: 100, F: 0, v0: 10 }, caduta: { legge: 'quadratica', m: 80, c: 0.25, F: 0, v0: 0 } };
var LIM = { strada: { m: [50, 2000], v0: [0, 80], lineare: [5, 400], quadratica: [0.05, 5] }, caduta: { m: [0.05, 100], v0: [0, 60], lineare: [0.01, 200], quadratica: [0.001, 40] } }; LIM.acqua = LIM.strada;

function forza(p) { return p.sc === 'caduta' ? p.m * GR : p.F; }
function resist(legge, c, v) { return legge === 'lineare' ? c * v : c * v * v; }
/* l'altra legge con lo stesso valore di resistenza alla velocità limite (o a quella iniziale, se il motore è spento) */
function altra(p, vlim) { var v = vlim > 0 ? vlim : p.v0, l2 = p.legge === 'lineare' ? 'quadratica' : 'lineare'; return { legge: l2, c: v > 0 ? resist(p.legge, p.c, v) / (l2 === 'lineare' ? v : v * v) : p.c }; }
function modello(p) {
 var Fm = forza(p), L = K3().frenata(p.legge, { m: p.m, c: p.c, F: Fm, v0: p.v0 }), M = { F: Fm, L: L, vlim: L.vlim, T: Fm > 0 || p.v0 > 0 ? L.T : 0 }, a = altra(p, L.vlim);
 M.xT = M.T ? L.x(M.T) : 0; M.tau = p.legge === 'lineare' ? p.m / p.c : p.m / (p.c * (L.vlim || p.v0 || 1)); M.altra = a; M.L2 = K3().frenata(a.legge, { m: p.m, c: a.c, F: Fm, v0: p.v0 }); M.xm = p.conf && M.T ? Math.max(M.xT, M.L2.x(M.T)) : M.xT;
 return M;
}
/* energia: il lavoro della spinta e l'energia iniziale si dividono in cinetica e dissipata */
function stato(p, M, t) { var v = M.T ? M.L.v(t) : 0, x = M.T ? M.L.x(t) : 0, K = p.m * v * v / 2, W = M.F * x, R = resist(p.legge, p.c, v); return { v: v, x: x, a: (M.F - R) / p.m, R: R, K: K, W: W, K0: p.m * p.v0 * p.v0 / 2, Q: Math.max(p.m * p.v0 * p.v0 / 2 + W - K, 0) }; }
/* istante in cui il corpo ha fatto x metri: lo spazio cresce sempre, basta dimezzare */
function quando(M, x) { var a = 0, b = M.T, i, m; if (x <= 0) return 0; if (x >= M.xT) return M.T; for (i = 0; i < 50; i++) { m = (a + b) / 2; if (M.L.x(m) < x) a = m; else b = m; } return (a + b) / 2; }
/* due tappe: metà e nove decimi della velocità limite partendo da sotto; a motore spento metà e un quarto di v₀. [nome, t, x] */
function tappe(p, M) {
 var su = M.F > 0, L = M.L; if (!M.T || (su && p.v0 >= M.vlim * 0.49)) return []; return (su ? [['metà del limite', 0.5 * M.vlim], ['90% del limite', 0.9 * M.vlim]] : [['metà di v₀', p.v0 / 2], ['un quarto di v₀', p.v0 / 4]]).map(function (z) { var a = 0, b = M.T, i, m; for (i = 0; i < 50; i++) { m = (a + b) / 2; if ((L.v(m) < z[1]) === su) a = m; else b = m; } return [z[0], a, L.x(a)]; });
}

/* ----- disegni */
function auto(S, X, y, l, phi, alfa, col) {
 var x = S.x, r = l * 0.13, h = l * 0.2, b = y - r * 0.8; x.save(); x.globalAlpha *= alfa; x.beginPath(); x.moveTo(X - l * 0.5, b); x.lineTo(X - l * 0.49, b - h * 0.85); x.quadraticCurveTo(X - l * 0.47, b - h, X - l * 0.4, b - h * 1.02); x.lineTo(X - l * 0.29, b - h * 1.08); x.lineTo(X - l * 0.17, b - h * 1.95); x.lineTo(X + l * 0.12, b - h * 1.95); x.lineTo(X + l * 0.27, b - h * 1.08); x.quadraticCurveTo(X + l * 0.5, b - h * 0.95, X + l * 0.5, b - h * 0.4); x.lineTo(X + l * 0.5, b); x.closePath();
 x.fillStyle = col; x.fill(); x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 1.2; x.stroke(); x.fillStyle = 'rgba(8,14,36,.7)'; x.beginPath(); x.moveTo(X - l * 0.24, b - h * 1.1); x.lineTo(X - l * 0.155, b - h * 1.78); x.lineTo(X - l * 0.04, b - h * 1.78); x.lineTo(X - l * 0.04, b - h * 1.1); x.closePath(); x.fill(); x.beginPath(); x.moveTo(X, b - h * 1.1); x.lineTo(X, b - h * 1.78); x.lineTo(X + l * 0.1, b - h * 1.78); x.lineTo(X + l * 0.21, b - h * 1.1); x.closePath(); x.fill(); x.restore();
 [-0.29, 0.29].forEach(function (k) { F.cerchio(S, X + k * l, y - r, r, 'rgba(12,18,40,' + alfa + ')', 'rgba(223,231,255,' + alfa + ')', 1.6); S.riga(X + k * l - Math.cos(phi) * r * 0.8, y - r - Math.sin(phi) * r * 0.8, X + k * l + Math.cos(phi) * r * 0.8, y - r + Math.sin(phi) * r * 0.8, 'rgba(223,231,255,' + 0.7 * alfa + ')', 1.4); });
}
function barca(S, X, y, l, alfa, col, scia) {
 var x = S.x; if (scia > 2) for (var i = 0; i < 3; i++) S.riga(X - l * 0.5 - i * 7, y + 3 + i * 3.4, X - l * 0.5 - i * 7 - scia * (1 - i * 0.24), y + 3 + i * 3.4, 'rgba(214,236,255,' + (0.6 - i * 0.15) * alfa + ')', 1.8);
 x.save(); x.globalAlpha *= alfa; x.beginPath(); x.moveTo(X - l * 0.5, y - l * 0.17); x.lineTo(X + l * 0.55, y - l * 0.21); x.quadraticCurveTo(X + l * 0.42, y + l * 0.05, X + l * 0.26, y + l * 0.08); x.lineTo(X - l * 0.45, y + l * 0.08); x.closePath(); x.fillStyle = col; x.fill(); x.strokeStyle = 'rgba(255,255,255,.65)'; x.lineWidth = 1.3; x.stroke();
 x.fillStyle = 'rgba(223,231,255,.9)'; x.beginPath(); x.moveTo(X - l * 0.16, y - l * 0.18); x.lineTo(X - l * 0.12, y - l * 0.33); x.lineTo(X + l * 0.08, y - l * 0.33); x.lineTo(X + l * 0.18, y - l * 0.19); x.closePath(); x.fill(); x.fillStyle = '#39457a'; x.fillRect(X - l * 0.55, y - l * 0.22, l * 0.09, l * 0.27); x.restore();
}
function acqua(S, y, h) { var x = S.x, q = x.createLinearGradient(0, y, 0, y + h), i; q.addColorStop(0, '#1f5f93'); q.addColorStop(1, '#0d2546'); x.save(); x.beginPath(); x.moveTo(S.x0, y); for (i = S.x0; i <= S.x1 + 4; i += 4) x.lineTo(i, y + 1.6 * Math.sin(i * 0.16)); x.lineTo(S.x1, y + h); x.lineTo(S.x0, y + h); x.closePath(); x.fillStyle = q; x.fill(); x.strokeStyle = '#a9dcff'; x.lineWidth = 1.6; x.beginPath(); for (i = S.x0; i <= S.x1 + 4; i += 4) x.lineTo(i, y + 1.6 * Math.sin(i * 0.16)); x.stroke(); x.restore(); }
/* tacche con i metri lungo il percorso; vert = in verticale */
function metri(S, m0, k, xm, y, cop, vert) {
 if (!(xm > 0)) return; var L = g.Lab, pas = L.passoComodo(xm, vert ? 6 : S.stretta ? 4 : 8), i, dec = Math.max(0, -Math.floor(Math.log10(pas) + 1e-9)); for (i = 0; i * pas <= xm * 1.0001; i++) { var P = m0 + i * pas * k; if (vert) { S.riga(y - 7, P, y, P, '#c3ccec', 1.6); if (!cop) S.scrivi(L.dec(i * pas, dec) + (i ? '' : ' m'), y - 11, P, { a: 'right', b: 'middle', d: 12.5, c: '#c3ccec' }); } else { S.riga(P, y, P, y + 7, '#c3ccec', 1.6); if (!cop) S.scrivi(L.dec(i * pas, dec) + (i ? '' : ' m'), P, y + 20, { a: 'center', d: 12.5, c: '#c3ccec' }); } }
}

function disegna(S, st) {
 var p = st.p, M = st.M, q = stato(p, M, st.t), s2 = S.stretta, cop = st.cop, cad = p.sc === 'caduta', conf = p.conf && !cop && M.T > 0, l = s2 ? (conf ? 58 : 76) : conf ? 92 : 124, xm = M.xm || 1, R0 = resist(p.legge, p.c, p.v0), kf, kv, vm = Math.max(M.vlim, p.v0, 1e-9), C2 = '#c9b3ff', TA = cop ? [] : tappe(p, M);
 var ti = st.tieni || {}; kf = ti.kf || (s2 ? 52 : cad ? 96 : 120) / Math.max(M.F, R0, 1e-9); kv = ti.kv || (s2 ? 60 : cad ? 90 : 120) / vm; if (!(M.F > 0) && !(R0 > 0)) kf = 0.02; if (!M.T) kv = 1; var dt = g.Lab.passoComodo(M.T || 1, 14), x2 = conf ? M.L2.x(st.t) : 0, v2 = conf ? M.L2.v(st.t) : 0;
 if (!cad) {
  var a0 = l / 2 + (s2 ? 30 : 60) + Math.min(R0 * kf, s2 ? 52 : 120), a1 = S.x1 - l / 2 - (s2 ? 22 : 40) - Math.min(M.F * kf, s2 ? 52 : 120), k = (a1 - a0) / xm, y = s2 ? (conf ? 72 : 112) : conf ? 112 : 168, y2 = y + (s2 ? 74 : 104), X = a0 + q.x * k, mare = p.sc === 'acqua', lx = p.legge === 'lineare', hg = s2 ? 26 : 34;
  function corsia(yy, xx, vv, alfa, col, chi) {
   if (mare) { acqua(S, yy, hg); barca(S, xx, yy, l, alfa, col, Math.min(vv * kv * 0.6, l)); } else { F.suolo(S, yy, { h: hg }); auto(S, xx, yy, l, st.t ? (xx - a0) / (l * 0.13) : 0, alfa, col); }
   if (st.vedi.tracce && st.t > 0) F.traccia(S, function (t) { return [a0 + chi.x(t) * k, yy + (s2 ? 6 : 8)]; }, st.t, dt, { col: col, r: s2 ? 2.4 : 3.2, linea: false });
  }
  corsia(y, X, q.v, 1, mare ? '#ff9f6b' : F.C.uno, M.L); if (!conf) { metri(S, a0, k, M.xT, y + 2, cop); TA.forEach(function (z, i) { var P = a0 + z[2] * k, t = z[0] + ': ' + n3(z[1]) + ' s, ' + n3(z[2]) + ' m', w0 = S.largo(t, { d: 13, p: 600 }), yy = y + hg + (s2 ? 17 : 19) * (2 - i); S.riga(P, y + hg, P, yy - 4, F.C.v, 1.8); S.scrivi(t, F.lim(P + 6, S.x0 + 10, S.x1 - w0 - 10), yy, { d: 13, p: 600, c: '#ffe08a', f: 'rgba(11,16,32,.9)' }); }); } // la prima tappa sta nella riga sotto: così la sua riga verticale non attraversa l'altra scritta
  if (conf) { corsia(y2, a0 + x2 * k, v2, 0.85, C2, M.L2); metri(S, a0, k, xm, y2 + 2, cop); S.scrivi('con ' + (lx ? '−k·v²: k = ' + n3(M.altra.c) + ' kg/m' : '−r·v: r = ' + n3(M.altra.c) + ' kg/s') + (M.F > 0 ? ', stessa velocità limite' : ', stessa resistenza all’inizio'), S.x0 + 12, y2 - l * 0.52 - (s2 ? 4 : 12), { d: 13, p: 600, c: C2 }); }
  var hh = y - l * 0.24; S.car0 = { X: X, y: y, k: k, kf: kf, kv: kv, fx: X + l * 0.52, fy: hh, vx: X, vy: y - l * 0.6, l: l };
  if (st.vedi.forze) { F.vettore(S, X + l * 0.52, hh, M.F * kf, 0, 'F', F.C.forza, {}); if (!cop) F.vettore(S, X - l * 0.54, hh, -q.R * kf, 0, s2 ? 'R' : lx ? 'rv' : 'kv²', F.C.attrito, {}); }
  if (st.vedi.v) F.vettore(S, X, S.car0.vy, q.v * kv, 0, 'v', F.C.v, {});
 } else {
  var xb = s2 ? 88 : 150, r = s2 ? 13 : 20, b0 = s2 ? 40 : 64, b1 = s2 ? 440 : 440, kk = (b1 - b0) / xm, Y = b0 + q.x * kk, xr = s2 ? 40 : 66, x = S.x, gr = x.createLinearGradient(0, 0, 0, S.y1); gr.addColorStop(0, 'rgba(70,110,190,.34)'); gr.addColorStop(1, 'rgba(70,110,190,.08)'); x.fillStyle = gr; x.fillRect(S.x0, S.y0, (s2 ? 158 : 316) - S.x0, S.y1 - S.y0);
  S.riga(xr, b0, xr, b1, '#c3ccec', 1.6); metri(S, b0, kk, xm, xr, cop, true);
  if (st.vedi.tracce && st.t > 0) F.traccia(S, function (t) { return [xb, b0 + M.L.x(t) * kk]; }, st.t, dt, { col: F.C.uno, r: s2 ? 2.2 : 3 });
  if (conf) { var x3 = s2 ? 132 : 262; if (st.vedi.tracce && st.t > 0) F.traccia(S, function (t) { return [x3, b0 + M.L2.x(t) * kk]; }, st.t, dt, { col: C2, r: s2 ? 2.2 : 3 }); F.palla(S, x3, b0 + x2 * kk, r * 0.85, C2); S.scrivi(p.legge === 'lineare' ? 'con kv²' : 'con rv', x3, S.y1 - 12, { a: 'center', d: 13, p: 700, c: C2 }); }
  F.palla(S, xb, Y, r, F.C.uno); S.car0 = { X: xb, y: Y, k: kk, kf: kf, kv: kv, fx: xb, fy: Y + r, vx: xb + r + (s2 ? 6 : 14), vy: Y, l: 2 * r };
  if (st.vedi.forze) { F.vettore(S, xb, Y + r, 0, -M.F * kf, 'mg', F.C.peso, {}); if (!cop) F.vettore(S, xb, Y - r, 0, q.R * kf, p.legge === 'lineare' ? 'rv' : 'kv²', F.C.attrito, {}); }
  if (st.vedi.v) F.vettore(S, S.car0.vx, Y, 0, -q.v * kv, 'v', F.C.v, {});
 }
 // confronto delle forze, velocità con la tacca della velocità limite, energia
 var A = s2 ? (cad ? 168 : 12) : cad ? 340 : 20, w = s2 ? (cad ? 212 : 366) : cad ? 496 : 396, y3 = s2 ? (cad ? 14 : 214) : cad ? 22 : 312, fm = Math.max(M.F, R0, 1e-9), lim = M.F > 0 ? M.vlim : undefined, un = q.K0 + M.F * M.xT > 2e4 ? 1000 : 1, chi = cad ? 'il peso' : 'la spinta', hs = s2 ? 11 : cad ? 18 : 15;
 var hB = F.barre(S, A, y3, w, [{ nome: cad ? 'peso mg' : 'spinta F', v: M.F, col: cad ? F.C.peso : F.C.forza, testo: n3(M.F) + ' N' }, { nome: p.legge === 'lineare' ? 'resistenza rv' : 'resistenza kv²', v: q.R, col: F.C.attrito, testo: n3(q.R) + ' N' }, { nome: cop ? 'resta m·a' : 'resta m·a, ' + (M.F >= q.R ? (cad ? 'in giù' : 'in avanti') : cad ? 'in su' : 'all’indietro'), v: Math.abs(M.F - q.R), col: '#ffffff', testo: n3(Math.abs(M.F - q.R)) + ' N' }], { max: fm, h: hs, coperto: cop });
 var aa = cad || s2 ? A : 450, ww = cad || s2 ? w : 390, y4 = cad || s2 ? y3 + hB + (s2 ? 2 : 12) : y3; y4 += F.barre(S, aa, y4, ww, [{ nome: 'velocità' + (lim && !cop ? (s2 && cad ? ' (limite ' + n3(lim) + ')' : ' (tacca: limite ' + n3(lim) + ' m/s)') : ''), v: q.v, col: F.C.v, testo: n3(q.v) + ' m/s' }], { max: vm, limite: lim, h: hs, coperto: cop }) + (s2 ? 2 : cad ? 12 : 8);
 y4 += F.nastro(S, aa, y4, ww, [{ nome: 'K', v: q.K, col: F.E.K, testo: n3(q.K / un) }, { nome: mareNome(p), v: q.Q, col: F.E.Q, righe: true, testo: n3(q.Q / un) }], { titolo: cop ? 'energia' : M.F > 0 ? (cad ? 'il peso ha dato ' : 'il motore ha dato ') + n3(q.W / un) + (un > 1 ? ' kJ' : ' J') + (q.K0 > 0 && !s2 ? ', oltre a K₀ = ' + n3(q.K0 / un) : '') : 'l’energia iniziale va all’' + (p.sc === 'acqua' ? 'acqua' : 'aria'), coperto: cop, tot: q.K0 + M.F * M.xT, h: s2 ? 14 : 20, unita: un > 1 ? 'kJ' : 'J' });
 if (cop) return; var f = M.F > 0 ? q.R / M.F : 0, T = !M.T ? ['fermo: serve una spinta o una velocità iniziale', '#ffd24a'] : !(M.F > 0) ? ['solo resistenza: rallenta sempre meno', '#ffb27a'] : f > 1.02 ? ['la resistenza vince: rallenta', '#ffb27a'] : f > 0.98 ? ['forze quasi pari: velocità costante', '#8df0c0'] : [chi + ' vince: accelera', '#8fd0ff']; S.scrivi(T[0], aa, y4 + (s2 ? 13 : 16), { d: s2 ? 13 : 15, p: 700, c: T[1] });
 if (cad) TA.forEach(function (z, i) { S.scrivi(z[0] + ': ' + n3(z[1]) + ' s, ' + n3(z[2]) + ' m', aa, y4 + (s2 ? 36 : 46) + i * (s2 ? 18 : 22), { d: s2 ? 13 : 14, p: 600, c: '#ffe08a' }); });
}
function mareNome(p) { return p.sc === 'acqua' ? 'data all’acqua' : 'data all’aria'; }

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(3, 'frenata', [
 { id: 'b3-Q14', nome: 'caduta nell’aria: 0,1 kg, k = 0,01 kg/m', par: { sc: 'caduta', legge: 'quadratica', m: 0.1, c: 0.01, v0: 0 }, nota: 'mg = kv² ⇒ v = √(0,1·9,81/0,01) = 9,90 m/s.' },
 { id: 'b3-Q15', nome: 'motoscafo a motore spento', par: { sc: 'acqua', legge: 'lineare', m: 500, c: 100, F: 0, v0: 10 }, nota: 'Si ferma dopo mv₀/r = 500·10/100 = 50 m, ma ci mette un tempo infinito: in 25 s ne ha fatti 49,7.' },
 { id: 'b3-S4.4a', nome: 'per quanto tempo si muove', par: { sc: 'acqua', legge: 'lineare', m: 800, c: 80, F: 0, v0: 12 }, nota: 'Con m/r = 10 s la velocità si divide per 2,72 ogni 10 s: 4,41 m/s, poi 1,62, poi 0,597. Si avvicina a zero senza arrivarci mai.' },
 { id: 'b3-S4.4b', nome: 'la velocità cala in linea retta con lo spazio', par: { sc: 'acqua', legge: 'lineare', m: 800, c: 80, F: 0, v0: 12 }, nota: 'v = v₀ − rs/m: con r/m = 0,1 1/s perde 1 m/s ogni 10 m e si ferma a 120 m.' },
 { id: 'b3-S4.4c', nome: 'quanta strada in tutto', par: { sc: 'acqua', legge: 'lineare', m: 800, c: 80, F: 0, v0: 12 }, nota: 'Il tempo è infinito ma la strada no: tende a mv₀/r = 800·12/80 = 120 m.' },
 { id: 'b3-S4.4d', nome: 'velocità media mentre v si dimezza', par: { sc: 'acqua', legge: 'lineare', m: 800, c: 80, F: 0, v0: 12 }, nota: 'Caso n = 2: da 12 a 6 m/s passano 10 ln 2 = 6,93 s e 60 m, quindi ⟨v⟩ = v₀/(2 ln 2) = 8,66 m/s, meno della media tra 12 e 6.' },
 { id: 'b3-S4.5a', nome: 'da fermo a metà della velocità limite', par: { sc: 'strada', legge: 'quadratica', m: 1000, c: 0.8, F: 3000, v0: 0 }, nota: 'Con M = 1000 kg, F = 3000 N, k = 0,8 kg/m: U = √(F/k) = 61,2 m/s; arriva a U/2 in (ln 3/2)·MU/F = 11,2 s e in (ln(4/3)/2)·MU²/F = 180 m.' },
 { id: 'b3-S4.5b', nome: 'spazio fino a metà della velocità limite', par: { sc: 'strada', legge: 'quadratica', m: 1000, c: 0.8, F: 3000, v0: 0 }, nota: 'Con M = 1000 kg, F = 3000 N, k = 0,8 kg/m arriva a U/2 = 30,6 m/s in (ln(4/3)/2)·MU²/F = 180 m.' },
 { id: 'b3-S4.6', nome: 'quando la velocità si dimezza', par: { sc: 'acqua', legge: 'quadratica', m: 500, c: 5, F: 0, v0: 20 }, nota: 'Al posto del proiettile una barca a motore spento: con m = 500 kg, k = 5 kg/m, V₀ = 20 m/s si dimezza in m/(kV₀) = 5 s.' },
 { id: 'b3-S4.7', nome: 'tempo per attraversare la lastra', par: { sc: 'acqua', legge: 'quadratica', m: 500, c: 5, F: 0, v0: 20 }, nota: 'Una barca al posto del proiettile. Da 20 a 10 m/s fa H = 69,3 m: t = H(V₀ − V₁)/(V₀V₁ ln(V₀/V₁)) = 5 s.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'frenata', nome: 'Spinta costante contro la resistenza del mezzo', file: 'velocita-limite',
  intro: 'La resistenza cresce con la velocità. Tira la freccia F o quella della velocità, poi fai partire: i punti sulla strada sono a tempi uguali.',
  par: { sc: 'strada', legge: 'quadratica', m: 1000, c: 0.8, F: 3000, v0: 0, conf: false }, larga: [860, 466], stretta: [390, 470], quota: 0.58, rifai: ['sc', 'legge'], tengono: [],
  modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna,
  vincola: function (p, k) {
   if (k === 'sc') { for (var j in BASE[p.sc]) p[j] = BASE[p.sc][j]; }
   if (k === 'legge') { var old = p.legge === 'lineare' ? 'quadratica' : 'lineare', Fm = forza(p), v = Fm > 0 ? (old === 'lineare' ? Fm / p.c : Math.sqrt(Fm / p.c)) : p.v0 || 10, l = LIM[p.sc][p.legge]; p.c = parseFloat(F.lim(resist(old, p.c, v) / (p.legge === 'lineare' ? v : v * v), l[0], l[1]).toPrecision(3)); } // si cambia legge tenendo la stessa velocità limite
  },
  compiti: COMPITI,
  vedi: [['forze', 'Forze'], ['v', 'Velocità'], ['tracce', 'Punti a tempi uguali']],
  comandi: function (C, st) {
   var p = st.p, l = LIM[p.sc], li = p.legge === 'lineare', cad = p.sc === 'caduta';
   return [C.gruppo('Chi si muove', [C.scelta('sc', { nome: 'scena', opzioni: [['strada', 'auto'], ['acqua', 'barca'], ['caduta', 'caduta']], riga: true }), C.scelta('legge', { nome: 'resistenza', opzioni: [['lineare', 'r·v'], ['quadratica', 'k·v²']], riga: true }),
    cad ? C.cur('m', { nome: 'massa m', min: l.m[0], max: l.m[1], log: true, cifre: 3, unita: 'kg' }) : C.cur('m', { nome: 'massa m', min: l.m[0], max: l.m[1], passo: 10, unita: 'kg', dec: 0 }),
    C.cur('c', { nome: li ? 'coefficiente r' : 'coefficiente k', min: l[p.legge][0], max: l[p.legge][1], log: true, cifre: 3, unita: li ? 'kg/s' : 'kg/m' }), cad ? null : C.cur('F', { nome: 'spinta F', min: 0, max: 8000, passo: 50, unita: 'N', dec: 0 }), C.cur('v0', { nome: 'velocità iniziale v₀', min: l.v0[0], max: l.v0[1], passo: 0.5, unita: 'm/s', dec: 1 }),
    C.int('conf', { nome: 'Confronta con l’altra legge' })].filter(Boolean))];
  },
  maniglie: function (S, st, A) {
   var z = S.car0, p = st.p, M = st.M, K = [], cad = p.sc === 'caduta'; if (!z) return K; function ferma() { st.tieni = { kf: z.kf, kv: z.kv }; } function sciogli() { st.tieni = null; S.ridisegna(); }
   if (st.t === 0) {
    if (st.vedi.forze) K.push(cad ? A.man({ id: 'm', par: 'm', nome: 'freccia del peso: massa', x: z.fx, y: z.fy + M.F * z.kf, verso: 'y', r: 9, inizio: ferma, fine: sciogli, val: function (x, y) { return parseFloat(F.lim((y - z.fy) / z.kf / GR, 0.05, 100).toPrecision(3)); }, passo: 0.05, min: 0.05, max: 100, unita: 'kg', segnoY: -1 }) : A.man({ id: 'F', par: 'F', nome: 'spinta F', x: z.fx + M.F * z.kf, y: z.fy, verso: 'x', r: 9, inizio: ferma, fine: sciogli, val: function (x) { return (x - z.fx) / z.kf; }, passo: 50, min: 0, max: 8000, unita: 'N', dec: 0 }));
    if (st.vedi.v) { var kv = p.v0 > 0 || M.vlim > 0 ? z.kv : 3; K.push(A.man({ id: 'v0', par: 'v0', nome: 'velocità iniziale', x: cad ? z.vx : z.vx + p.v0 * kv, y: cad ? z.vy + p.v0 * kv : z.vy, verso: cad ? 'y' : 'x', r: 9, inizio: ferma, fine: sciogli, val: function (x, y) { return (cad ? y - z.vy : x - z.vx) / kv; }, passo: 0.5, min: 0, max: LIM[p.sc].v0[1], unita: 'm/s', dec: 1, segnoY: -1 })); }
   }
   if (M.T) K.push({ id: 'pos', nome: cad ? 'corpo che cade' : p.sc === 'acqua' ? 'barca' : 'auto', x: z.X, y: cad ? z.y : z.y - z.l * 0.21, verso: cad ? 'y' : 'x', r: cad ? z.l / 2 + 4 : z.l * 0.32, segno: 0, muovi: function (x, y, dx, dy) { A.tempo(quando(M, M.L.x(st.t) + (cad ? dy : dx) / z.k)); }, passo: function (dx, dy, gr) { A.tempo(F.lim(st.t + (cad ? dy : dx) * M.T * (gr ? 0.1 : 0.02), 0, M.T)); }, valore: function () { return 'a ' + n3(M.L.x(st.t)) + ' m dalla partenza'; } });
   return K;
  },
  letture: [{ id: 'v', nome: 'velocità', unita: 'm/s', t: false }, { id: 'x', nome: 'spazio', unita: 'm', t: false }, { id: 'a', nome: 'accelerazione', unita: 'm/s²', t: 'avvio' }, { id: 'lim', nome: 'velocità limite', unita: 'm/s' }],
  valori: function (st) { var q = stato(st.p, st.M, st.t); return { v: n3(q.v), x: n3(q.x), a: n3(q.a), lim: st.M.F > 0 ? n3(st.M.vlim) : ['nessuna', '', ''] }; },
  grandezze: function (st) { return st.M.F > 0 ? [{ id: 'tau', nome: 'tempo tipico τ', unita: 's', num: function (z) { return z.M.F > 0 ? z.M.tau : NaN; } }] : st.p.legge === 'lineare' ? [{ id: 'sa', nome: 'spazio per fermarsi', unita: 'm', num: function (z) { return z.M.F > 0 ? NaN : z.p.m * z.p.v0 / z.p.c; } }] : []; }, dipende: [['F', 'lim'], ['m', 'lim'], ['m', 'a']],
  leggi: function (p, M) {
   var cad = p.sc === 'caduta', li = p.legge === 'lineare', R = { a: cad ? 'a = g − ' + (li ? 'r v₀/m' : 'k v₀²/m') : 'a = (F − ' + (li ? 'r v₀' : 'k v₀²') + ')/m' };
   if (M.F > 0) { R.lim = 'v_{lim} = ' + (li ? (cad ? 'm g/r' : 'F/r') : cad ? '√(m g/k)' : '√(F/k)'); R.tau = 'τ = ' + (li ? 'm/r' : cad ? '√(m/(k g))' : 'm/√(F k)'); } else if (li) R.sa = 's = m v₀/r'; return R;
  },
  conti: function (st) {
   var p = st.p, M = st.M, li = p.legge === 'lineare', cad = p.sc === 'caduta', R = li ? 'r·v' : 'k·v²', E = [['equazione', 'm·dv/dt = ' + (M.F > 0 ? (cad ? 'mg' : 'F') + ' − ' : '−') + R]];
   if (M.F > 0) { E.push(['velocità limite', (cad ? 'mg' : 'F') + ' = ' + R + ' ⇒ v = ' + (li ? (cad ? 'mg/r' : 'F/r') : '√(' + (cad ? 'mg' : 'F') + '/k)') + ' = <b>' + n3(M.vlim) + ' m/s</b>'], ['tempo tipico', 'τ = ' + (li ? 'm/r' : 'm/(kU)') + ' = ' + n3(M.tau) + ' s']); if (!p.v0) E.push(['metà del limite', li ? 'dopo τ·ln 2 = ' + n3(M.tau * Math.LN2) + ' s' : 'dopo (ln 3/2)·τ = ' + n3(M.tau * Math.log(3) / 2) + ' s, in (ln(4/3)/2)·m/k = ' + n3(Math.log(4 / 3) / 2 * p.m / p.c) + ' m']); }
   else if (p.v0 > 0) E.push(['v dimezzata', li ? 'ogni (m/r)·ln 2 = ' + n3(M.tau * Math.LN2) + ' s, sempre lo stesso tempo' : 'dopo m/(kv₀) = ' + n3(p.m / p.c / p.v0) + ' s, poi il doppio, poi il quadruplo'], ['spazio', li ? 'v = v₀ − rs/m ⇒ si ferma a mv₀/r = <b>' + n3(p.m * p.v0 / p.c) + ' m</b>' : 'v = v₀e^{−ks/m}: dimezza ogni (m/k)·ln 2 = ' + n3(p.m / p.c * Math.LN2) + ' m e non si ferma mai']);
   return E;
  },
  grafici: [{ titolo: 'Forze al crescere della velocità', nome: 'spinta e resistenza in funzione della velocità', alto: 160,
   dati: function (st) { var p = st.p, M = st.M, vm = Math.max(M.vlim, p.v0, 1e-3) * 1.2, a = M.altra, S1 = [{ id: 'R', nome: p.legge === 'lineare' ? 'resistenza rv' : 'resistenza kv²', colore: F.C.attrito, f: function (v) { return resist(p.legge, p.c, v); } }]; if (p.conf) S1.push({ id: 'R2', nome: 'l’altra legge', colore: '#c9b3ff', tratto: [6, 4], f: function (v) { return resist(a.legge, a.c, v); } }); return { x: { nome: 'v', unita: 'm/s', min: 0, max: vm }, y: { nome: 'forza', unita: 'N', min: 0 }, serie: S1, segni: M.F > 0 ? [{ y: M.F, nome: p.sc === 'caduta' ? 'peso' : 'spinta', colore: p.sc === 'caduta' ? F.C.peso : F.C.forza }, { x: M.vlim, nome: 'limite', colore: '#ff9a3c' }] : [] }; },
   istante: function (st) { var q = stato(st.p, st.M, st.t); return { punti: [{ x: q.v, y: q.R, colore: F.C.attrito }] }; } },
   { titolo: 'Velocità nel tempo', nome: 'velocità in funzione del tempo', alto: 160,
    dati: function (st) { var p = st.p, M = st.M, S1 = [{ id: 'v', nome: 'v', colore: F.C.v, f: function (t) { return M.T ? M.L.v(t) : 0; } }]; if (p.conf && M.T) S1.push({ id: 'v2', nome: 'con l’altra legge', colore: '#c9b3ff', tratto: [6, 4], f: M.L2.v }); return { x: { nome: 't', unita: 's', min: 0, max: M.T || 1 }, y: { nome: 'v', unita: 'm/s', min: 0 }, serie: S1, segni: M.F > 0 ? [{ y: M.vlim, nome: 'velocità limite', colore: '#ff9a3c' }] : [] }; },
    istante: function (st) { return { punti: [{ x: st.t, y: stato(st.p, st.M, st.t).v, colore: F.C.v }] }; }, onx: function (t, st, A) { if (st.M.T) A.tempo(F.lim(t, 0, st.M.T)); } },
   { titolo: 'Velocità e spazio percorso', nome: 'velocità in funzione dello spazio', alto: 150,
    dati: function (st) { var p = st.p, M = st.M; function giro(L) { var P = [], i; if (!M.T) return P; for (i = 0; i <= 120; i++) { var t = M.T * i * i / 14400; P.push([L.x(t), L.v(t)]); } return P; } var S1 = [{ id: 'v', nome: 'v', colore: F.C.v, punti: giro(M.L) }]; if (p.conf && M.T) S1.push({ id: 'v2', nome: 'con l’altra legge', colore: '#c9b3ff', tratto: [6, 4], punti: giro(M.L2) }); return { x: { nome: 'x', unita: 'm', min: 0, max: M.xm || 1 }, y: { nome: 'v', unita: 'm/s', min: 0 }, serie: S1 }; },
    istante: function (st) { var q = stato(st.p, st.M, st.t); return { punti: [{ x: q.x, y: q.v, colore: F.C.v }] }; } }],
  descrivi: function (st) { var p = st.p, M = st.M, q = stato(p, M, st.t); return { strada: 'Auto', acqua: 'Barca', caduta: 'Corpo che cade' }[p.sc] + ' di ' + n3(p.m) + ' kg, resistenza ' + (p.legge === 'lineare' ? 'proporzionale alla velocità' : 'proporzionale al quadrato della velocità') + '. ' + (M.F > 0 ? 'Spinta ' + n3(M.F) + ' N, velocità limite ' + n3(M.vlim) + ' m/s. ' : 'Nessuna spinta. ') + 'Adesso velocità ' + n3(q.v) + ' m/s, resistenza ' + n3(q.R) + ' N, spazio ' + n3(q.x) + ' m.'; },
  domande: [['flim', 'velocità limite'], ['fmeta', 'tempo per dimezzare v'], ['fspazio', 'spazio di frenata']], genera: function (t) { return K3().genFrenata(t); },
  daDomanda: function (e, p) { p.sc = e.legge === 'lineare' ? 'acqua' : 'strada'; p.legge = e.legge; p.conf = false; for (var k in e.par) p[k] = e.par[k]; return p; },
  momento: function (e, st) { return e.tipo === 'fmeta' ? e.atteso : e.tipo === 'fspazio' && e.legge !== 'lineare' ? quando(st.M, e.atteso) : st.T; },
  sfide: function (A, st) {
   function vic(v, o, tol) { return Math.abs(v - o) <= tol * o; }
   return [
    { nome: '40 m/s e non di più', testo: 'Auto con resistenza 0,5·v²: scegli la spinta che dà una velocità limite di 40 m/s (errore 1%).', prepara: A.sfida({ sc: 'strada', legge: 'quadratica', m: 1000, c: 0.5, F: 3000, v0: 0, conf: false }, { fissi: ['sc', 'legge', 'c'] }),
     verifica: function () { return { ok: vic(st.M.vlim, 40, 0.01), testo: 'Velocità limite: ' + n3(st.M.vlim) + ' m/s.' }; },
     aiuto: 'Alla velocità limite la spinta pareggia la resistenza: F = kv².', mostra: function () { A.metti({ F: 800 }, { via: true }); }, spiega: 'F = 0,5·40² = 800 N. La massa non conta: cambia solo quanto tempo serve.' },
    { nome: 'Il doppio in caduta', testo: 'Il corpo di 0,1 kg ha velocità limite 9,90 m/s (k = 0,01 kg/m). Trova la massa che la raddoppia (errore 1%).', prepara: A.sfida({ sc: 'caduta', legge: 'quadratica', m: 0.1, c: 0.01, v0: 0, conf: false }, { fissi: ['sc', 'legge', 'c'] }),
     verifica: function () { return { ok: vic(st.M.vlim, 2 * Math.sqrt(0.1 * GR / 0.01), 0.01), testo: 'Velocità limite: ' + n3(st.M.vlim) + ' m/s.' }; },
     aiuto: 'v = √(mg/k): se v raddoppia, che cosa succede a m?', mostra: function () { A.metti({ m: 0.4 }, { via: true }); }, spiega: 'v² ∝ m: per il doppio della velocità serve il quadruplo della massa, 0,4 kg.' },
    { nome: 'Ferma in 30 m', testo: 'Barca di 500 kg a 10 m/s, motore spento, resistenza r·v: scegli r perché si fermi in 30 m (errore 1%).', prepara: A.sfida({ sc: 'acqua', legge: 'lineare', m: 500, c: 60, F: 0, v0: 10, conf: false }, { fissi: ['sc', 'legge', 'm', 'F', 'v0'] }),
     verifica: function () { var p = st.p, d = p.m * p.v0 / p.c; return { ok: vic(d, 30, 0.01), testo: 'Si ferma in ' + n3(d) + ' m.' }; },
     aiuto: 'v = v₀ − rs/m: v = 0 quando s = mv₀/r.', mostra: function () { A.metti({ c: 167 }, { via: true }); }, spiega: 'r = 500·10/30 = 167 kg/s.' },
    { nome: 'Metà del limite in 5 s', testo: 'Auto di 1000 kg con F = 4000 N e resistenza k·v²: scegli k perché arrivi a metà della velocità limite in 5 s (errore 1%).', prepara: A.sfida({ sc: 'strada', legge: 'quadratica', m: 1000, c: 0.8, F: 4000, v0: 0, conf: false }, { fissi: ['sc', 'legge', 'm', 'F', 'v0'] }),
     verifica: function () { var t = st.M.tau * Math.log(3) / 2; return { ok: vic(t, 5, 0.01), testo: 'Ci arriva in ' + n3(t) + ' s.' }; },
     aiuto: 't = (ln 3/2)·mU/F: trova U, poi k = F/U².', mostra: function () { A.metti({ c: 3.02 }, { via: true }); }, spiega: 'U = 2·5·4000/(1000·ln 3) = 36,4 m/s, quindi k = 4000/36,4² = 3,02 kg/m.' }];
  }
 });
}
g.FisLab3 = g.FisLab3 || {}; g.FisLab3.frenata = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, quando: quando, tappe: tappe, altra: altra, resist: resist } };
if (typeof module !== 'undefined') module.exports = g.FisLab3.frenata;
})(typeof window !== 'undefined' ? window : globalThis);
