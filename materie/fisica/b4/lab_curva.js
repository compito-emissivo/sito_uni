/* Fisica · Blocco 4 · Curva sopraelevata con attrito: si alza la strada e si cambia la velocità sul tachimetro, con la fascia verde delle velocità
 * che tengono. Velocità limite e attrito che serve da curva (atlante.js); qui il moto: un giro se l'auto tiene, altrimenti lo scivolamento
 * lungo la strada con attrito μN contro il moto (dinamico = statico) e velocità lungo la curva costante. Test: tests/lab_fisica_b4_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), N = g.FisNum || (typeof require !== 'undefined' ? require('../core/num.js') : null), U = g.FisUI || (typeof require !== 'undefined' ? require('../core/ui.js') : null), PI = Math.PI, GR = 9.81, RAD = PI / 180;
function K4() { return (g.AtlasFisB4 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }
function corsia(p) { return p.tipo === 'imbuto' ? 0.45 * p.R : 2.7; } // di quanto può scivolare prima di uscire dalla figura (m, lungo la strada)

/* accelerazione lungo la strada (s verso l'esterno) quando striscia nel verso d = ±1 */
function scivola(p, d, s) { var th = p.th * RAD, r = p.R + s * Math.cos(th), c = p.v * p.v / r; return c * Math.cos(th) - GR * Math.sin(th) - d * p.ms * (GR * Math.cos(th) + c * Math.sin(th)); }
function modello(p) {
 var C = K4().curva(p), M = { C: C, tiene: C.tiene, T: 0, d: 0, moto: null, fine: 'tiene' }, lim = corsia(p);
 if (C.tiene) { M.T = p.v > 0 ? 2 * PI * p.R / p.v : 0; return M; }
 var d = C.f > 0 ? 1 : -1, a0 = Math.abs(scivola(p, d, 0)), T = Math.min(60, 3 * Math.sqrt(2 * lim / Math.max(a0, 1e-6))), S = N.rk4(function (t, y) { return [y[1], scivola(p, d, y[0]), p.v / (p.R + y[0] * Math.cos(p.th * RAD))]; }, [0, 0, 0], 0, T, 3000), i, n = S.t.length;
 M.d = d; M.fine = 'esce'; for (i = 1; i < n; i++) { if (S.y[i][0] * d >= lim) { n = i + 1; break; } if (S.y[i][1] * d < 0) { n = i; M.fine = 'si riassesta'; break; } } // arrivato dove l'attrito basta di nuovo
 M.T = S.t[n - 1]; M.moto = U.interpola(S.t.slice(0, n), S.y.slice(0, n)); return M;
}
function stato(p, M, t) {
 var y = M.moto ? M.moto(t) : [0, 0, p.v / p.R * t], th = p.th * RAD, r = p.R + y[0] * Math.cos(th), c = p.v * p.v / r, Nm = GR * Math.cos(th) + c * Math.sin(th), serve = c * Math.cos(th) - GR * Math.sin(th);
 return { s: y[0], u: y[1], phi: y[2], r: r, ac: c, N: Nm, serve: serve, f: M.moto ? M.d * p.ms * Nm : serve, tiene: !M.moto }; // f per unità di massa, > 0 verso l'interno (in giù)
}
function fondoScala(p, M) { var C = M.C, v = Math.max(isFinite(C.vmax) ? 1.3 * C.vmax : 0, 1.5 * C.videale, 1.12 * p.v, p.tipo === 'imbuto' ? 0.5 : 10), b = Math.pow(10, Math.floor(Math.log10(v))); return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map(function (k) { return k * b; }).filter(function (z) { return z >= v; })[0]; }

function auto(S, k) { // vista da dietro, centrata, appoggiata su y = 0, larga 104·k
 var x = S.x; x.fillStyle = '#141c3a'; [-44, 28].forEach(function (a) { S.tondo(a * k, -20 * k, 16 * k, 20 * k, 4 * k); x.fill(); });
 var q = x.createLinearGradient(0, -70 * k, 0, -8 * k); q.addColorStop(0, '#8be4ff'); q.addColorStop(0.45, '#4dd4ff'); q.addColorStop(1, '#1f6f94'); x.fillStyle = q; x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 1.3;
 x.beginPath(); x.moveTo(-34 * k, -42 * k); x.quadraticCurveTo(-28 * k, -70 * k, -16 * k, -71 * k); x.lineTo(16 * k, -71 * k); x.quadraticCurveTo(28 * k, -70 * k, 34 * k, -42 * k); x.closePath(); x.fill(); x.stroke(); S.tondo(-52 * k, -45 * k, 104 * k, 35 * k, 9 * k); x.fill(); x.stroke();
 x.fillStyle = 'rgba(12,20,46,.82)'; x.beginPath(); x.moveTo(-26 * k, -45 * k); x.lineTo(-19 * k, -64 * k); x.lineTo(19 * k, -64 * k); x.lineTo(26 * k, -45 * k); x.closePath(); x.fill(); x.fillStyle = '#ff5a5a'; S.tondo(-47 * k, -38 * k, 17 * k, 9 * k, 3 * k); x.fill(); S.tondo(30 * k, -38 * k, 17 * k, 9 * k, 3 * k); x.fill(); x.fillStyle = '#eef1fb'; S.tondo(-13 * k, -27 * k, 26 * k, 9 * k, 2 * k); x.fill();
}
function disegna(S, st) {
 var p = st.p, M = st.M, C = M.C, q = stato(p, M, st.t), s2 = S.stretta, x = S.x, th = p.th * RAD, co = Math.cos(th), si = Math.sin(th), imb = p.tipo === 'imbuto';
 var I = s2 ? [70, 214] : [118, 452], L = s2 ? 214 : 430, y0 = s2 ? 224 : 464, z = s2 ? 0.62 : 1, ks = L * 0.36 / corsia(p), O = [I[0] + L * co, I[1] - L * si], P = [I[0] + (L / 2 + q.s * ks) * co, I[1] - (L / 2 + q.s * ks) * si], alto = (imb ? 23 : 36) * z, G = [P[0] - si * alto, P[1] - co * alto], incog = st.cop;
 // sezione della strada: il centro della curva è a sinistra
 F.suolo(S, y0, { x1: s2 ? S.x1 : 590, h: s2 ? 14 : 22 }); F.solido(S, [I, O, [O[0], y0], [I[0], y0]], { col: '#4a5da3' }); S.riga(I[0], I[1], O[0], O[1], '#dfe7ff', 3.4);
 S.riga(s2 ? 24 : 40, 20, s2 ? 24 : 40, y0, 'rgba(255,255,255,.55)', 1.5, [12, 5, 3, 5]); S.scrivi(s2 ? 'asse' : 'asse della curva', s2 ? 30 : 48, s2 ? 30 : 34, { d: 13, c: '#b8c1e3' }); F.angolo(S, I[0], I[1], s2 ? 34 : 56, 0, th); if (p.th > 0) S.riga(I[0], I[1], I[0] + (s2 ? 46 : 76), I[1], 'rgba(223,231,255,.7)', 1.2, [4, 4]); S.scrivi('θ = ' + g.Lab.dec(p.th, p.th % 1 ? 1 : 0) + '°', I[0] + 4, y0 + S.dim(13) + (s2 ? 0 : 3), { d: 14, p: 700 });
 x.save(); x.translate(P[0], P[1]); x.rotate(-th); if (imb) { F.blocco(S, 0, -23 * z, 46 * z, 46 * z, { col: F.C.uno, testo: 'm' }); } else auto(S, z); x.restore();
 S.car0 = { I: I, O: O, tac: null };
 if (!st.cop && st.vedi.forze) {
  var kf = Math.min(s2 ? 66 : 118, (s2 ? 105 : 205) / Math.max(q.N / GR, q.ac / GR)); // px per ogni mg
 if (!st.cop) F.stato(S, M.tiene ? (p.v ? 'tiene: gira a raggio costante' : 'ferma, e resta lì') : M.d > 0 ? 'troppo veloce: scivola verso l’esterno' : 'troppo lenta: scivola verso l’interno', M.tiene ? '#8df0c0' : '#ffb56b', { x: s2 ? 76 : 176, y: s2 ? 30 : 34 });
  F.vettore(S, G[0], G[1], 0, -kf, 'mg', F.C.peso); F.vettore(S, G[0], G[1], -si * q.N / GR * kf, co * q.N / GR * kf, 'N', F.C.normale); F.vettore(S, P[0], P[1], -q.f / GR * kf * co, -q.f / GR * kf * si, 'attrito', F.C.attrito, { d: 13, lato: q.f > 0 ? 0.8 : -0.8 });
  if (st.vedi.ris && q.ac * kf / GR > 3) F.vettore(S, G[0], G[1], -q.ac / GR * kf, 0, 'mv²/R', F.C.ris, { tratto: [7, 5], sp: 2.4, d: 13 });
 }
 // dall'alto: la corsia è allargata, il raggio no
 var cx = s2 ? 92 : 716, cy = s2 ? 326 : 130, r0 = s2 ? 60 : 84, lw = s2 ? 20 : 30, rr = r0 + q.s / corsia(p) * lw * 0.62, ca = Math.cos(q.phi), sa = Math.sin(q.phi), px = cx + rr * ca, py = cy - rr * sa;
 x.save(); x.strokeStyle = '#36447c'; x.lineWidth = lw; x.beginPath(); x.arc(cx, cy, r0, 0, 7); x.stroke(); x.strokeStyle = 'rgba(223,231,255,.75)'; x.lineWidth = 1.4; [-1, 1].forEach(function (d) { x.beginPath(); x.arc(cx, cy, r0 + d * lw / 2, 0, 7); x.stroke(); }); x.setLineDash([7, 8]); x.strokeStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(cx, cy, r0, 0, 7); x.stroke(); x.restore();
 if (st.vedi.traccia && st.t > 0) F.traccia(S, function (t) { var w = stato(p, M, t), a = r0 + w.s / corsia(p) * lw * 0.62; return [cx + a * Math.cos(w.phi), cy - a * Math.sin(w.phi)]; }, st.t, F.passoTraccia(M.T), { col: M.tiene ? 'rgba(60,207,142,.95)' : 'rgba(255,154,60,.95)', r: 2.2 });
 S.riga(cx, cy, px, py, 'rgba(255,255,255,.4)', 1.2, [4, 4]); x.save(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, 3, 0, 7); x.fill(); x.restore(); S.scrivi('R = ' + (imb ? n3(p.R * 100) + ' cm' : n3(p.R) + ' m'), cx, cy + (s2 ? 16 : 22), { a: 'center', d: 13, p: 600 }); S.scrivi('dall’alto', cx, cy - (s2 ? 12 : 14), { a: 'center', d: 12, c: '#b8c1e3' });
 x.save(); x.translate(px, py); x.rotate(-q.phi); x.fillStyle = F.C.uno; x.strokeStyle = '#fff'; x.lineWidth = 1; if (imb) S.tondo(-6, -6, 12, 12, 2); else S.tondo(-6, -11, 12, 22, 4); x.fill(); x.stroke(); x.restore();
 if (!st.cop && p.v > 0) F.vettore(S, px, py, -sa * (s2 ? 30 : 44), ca * (s2 ? 30 : 44), 'v', F.C.v, { sp: 2.8 });
 // tachimetro: verde = velocità a cui l'attrito statico basta
 var tx = s2 ? 286 : 716, ty = s2 ? 326 : 372, tr = s2 ? 60 : 92, vf = st.tieni || fondoScala(p, M), A0 = 210 * RAD, A1 = -30 * RAD; function ang(v) { return A0 + (A1 - A0) * F.lim(v / vf, 0, 1); } function arco(a, b, col, l, r) { x.save(); x.strokeStyle = col; x.lineWidth = l; x.lineCap = 'butt'; x.beginPath(); x.arc(tx, ty, r, -a, -b); x.stroke(); x.restore(); }
 arco(A0, A1, 'rgba(120,145,215,.3)', s2 ? 9 : 13, tr); if (!st.cop) arco(ang(C.vmin), ang(Math.min(C.vmax, vf)), '#3ccf8e', s2 ? 9 : 13, tr);
 var i, np = 5; for (i = 0; i <= np; i++) { var a = ang(vf * i / np), r1 = tr - (s2 ? 8 : 11); S.riga(tx + r1 * Math.cos(a), ty - r1 * Math.sin(a), tx + (tr + (s2 ? 5 : 7)) * Math.cos(a), ty - (tr + (s2 ? 5 : 7)) * Math.sin(a), '#dfe7ff', 1.6); if (!s2 || i === 0 || i === np) S.scrivi(g.Lab.dec(vf * i / np, vf < 5 ? 1 : 0), tx + (tr + (s2 ? 15 : 21)) * Math.cos(a), ty - (tr + (s2 ? 14 : 18)) * Math.sin(a), { a: 'center', b: 'middle', d: 12, c: '#b8c1e3' }); }
 if (!st.cop) { if (C.videale > 0 && C.videale < vf) { var ai = ang(C.videale); S.riga(tx + (tr - 12) * Math.cos(ai), ty - (tr - 12) * Math.sin(ai), tx + (tr + 9) * Math.cos(ai), ty - (tr + 9) * Math.sin(ai), '#ffffff', 3.4); } }
 var av = ang(st.cop ? 0 : p.v), lg = tr - (s2 ? 16 : 22), H = [tx + lg * Math.cos(av), ty - lg * Math.sin(av)]; S.car0.tac = { x: tx, y: ty, vf: vf, H: H, A0: A0, A1: A1 };
 S.riga(tx, ty, H[0], H[1], F.C.v, 3.6); x.save(); x.fillStyle = '#e8eeff'; x.beginPath(); x.arc(tx, ty, 6, 0, 7); x.fill(); x.restore(); S.scrivi(st.cop ? 'v = ?' : g.Lab.dec(p.v, imb ? 2 : 1) + ' m/s', tx, ty + (s2 ? 34 : 46), { a: 'center', d: s2 ? 15 : 19, p: 700, c: F.C.v }); if (!s2 && !st.cop) S.scrivi('verde: l’attrito basta', tx, ty + 68, { a: 'center', d: 12.5, c: '#8df0c0' });
 // attrito che serve rispetto a quello che c'è
 var bx = s2 ? 14 : 610, bw = s2 ? 362 : 212, by = s2 ? 414 : 470, rp = q.serve / q.N, mx = Math.max(p.ms * 1.5, Math.abs(rp) * 1.1, 0.05), X = function (r) { return bx + bw / 2 + r / mx * bw / 2; };
 S.scrivi(s2 ? 'attrito che serve: f/N' : 'serve f/N', bx, by, { d: 13, c: '#b8c1e3' }); S.scrivi(incog ? '?' : g.Lab.dec(rp, 2) + ' (massimo ' + g.Lab.dec(p.ms, 2) + ')', bx + bw, by, { a: 'right', d: 13, p: 700, c: incog ? '#b8c1e3' : Math.abs(rp) <= p.ms + 1e-9 ? '#8df0c0' : '#ffb56b' });
 x.save(); x.fillStyle = 'rgba(159,180,255,.13)'; S.tondo(bx, by + 8, bw, 14, 5); x.fill(); x.fillStyle = 'rgba(60,207,142,.4)'; x.fillRect(X(-p.ms), by + 8, X(p.ms) - X(-p.ms), 14); x.restore(); S.riga(X(0), by + 5, X(0), by + 25, 'rgba(255,255,255,.6)', 1.4); if (!incog) { x.save(); x.fillStyle = Math.abs(rp) <= p.ms + 1e-9 ? '#fff' : '#ff9a3c'; x.beginPath(); x.arc(X(rp), by + 15, 7, 0, 7); x.fill(); x.restore(); }
 if (!s2) { S.scrivi('verso l’esterno', bx, by + 38, { d: 12, c: '#b8c1e3' }); S.scrivi('verso l’interno', bx + bw, by + 38, { a: 'right', d: 12, c: '#b8c1e3' }); }
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(4, 'curva', [
 { id: 'b4-Q10', nome: 'curva piana di 50 m', par: { tipo: 'strada', th: 0, ms: 0.8, R: 50, v: 19.8 }, nota: 'Solo l’attrito tiene in curva: mv²/R ≤ μ_s mg, quindi v ≤ √(0,8·9,81·50) = 19,8 m/s. La massa non conta.' },
 { id: 'b4-Q11', nome: 'quanto inclinare la strada', par: { tipo: 'strada', th: 22.2, ms: 0, R: 100, v: 20 }, nota: 'Senza attrito basta N: tan θ = v²/(gR) = 0,408, cioè 22,2°. Cambia v di poco e l’auto scivola.' },
 { id: 'b4-S5.14', nome: 'corsia interna o esterna', par: { tipo: 'strada', th: 0, ms: 0.8, R: 50, v: 19.8 }, nota: 'Numeri scelti qui: corsie a 50 e 54 m. La massima √(μgR) passa da 19,8 a 20,6 m/s, il 4% in più; l’arco è l’8% più lungo: esce prima l’interna.' },
 { id: 'b4-S5.16', nome: 'massa nell’imbuto che gira', par: { tipo: 'imbuto', th: 30, ms: 0.5, R: 0.0981, v: 0.6 }, nota: 'Pareti a 60° dall’asse = 30° dall’orizzontale, R = 9,81 cm. Tiene tra 0,240 e 1,21 m/s, cioè per ω = v/R tra 2,45 e 12,3 rad/s.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'curva', nome: 'Curva sopraelevata: sezione della strada, vista dall’alto e tachimetro', file: 'curva-sopraelevata',
  intro: 'Alza la strada tirandone il bordo esterno e cambia velocità con la lancetta. Nella fascia verde l’attrito statico basta; il segno bianco è la velocità a cui non serve.',
  par: { tipo: 'strada', th: 20, ms: 0.4, R: 100, v: 15 }, rifai: ['tipo'], larga: [860, 520], stretta: [390, 446], quota: 0.52,
  modello: modello, durata: function (p, M) { return M.T; }, ciclo: function (st) { return st.M.tiene; }, disegna: disegna,
  vincola: function (p, k) { if (k === 'tipo') { if (p.tipo === 'imbuto') { p.R = 0.1; p.v = 0.6; } else { p.R = 100; p.v = 15; } } },
  compiti: COMPITI,
  vedi: [['forze', 'Forze'], ['ris', 'Risultante mv²/R'], ['traccia', 'Traccia dall’alto']],
  comandi: function (C, st) {
   var imb = st.p.tipo === 'imbuto'; return [C.gruppo('Curva e velocità', [C.scelta('tipo', { nome: 'Che cosa gira', riga: true, opzioni: [['strada', 'auto in curva'], ['imbuto', 'massa in un imbuto']] }),
    C.cur('th', { nome: 'pendenza θ', min: 0, max: 70, passo: 0.5, unita: '°', dec: 1 }), C.cur('ms', { nome: 'attrito μ_s', min: 0, max: 1.2, passo: 0.01, dec: 2 }),
    imb ? C.cur('R', { nome: 'raggio R', min: 3, max: 50, passo: 0.01, scala: 100, unita: 'cm', dec: 2 }) : C.cur('R', { nome: 'raggio R', min: 20, max: 500, passo: 1, unita: 'm', dec: 0 }), imb ? C.cur('v', { nome: 'velocità v', min: 0, max: 5, passo: 0.01, unita: 'm/s', dec: 2 }) : C.cur('v', { nome: 'velocità v', min: 0, max: 90, passo: 0.1, unita: 'm/s', dec: 1 })])];
  },
  maniglie: function (S, st, A) {
   var z = S.car0, p = st.p, t = z && z.tac, imb = p.tipo === 'imbuto'; if (!z) return [];
   return [A.man({ par: 'th', nome: 'bordo esterno, pendenza', x: z.O[0], y: z.O[1], verso: 'gira', val: function (x, y) { return Math.atan2(z.I[1] - y, x - z.I[0]) / RAD; }, passo: 0.5, min: 0, max: 70, unita: '°', dec: 1 }),
    A.man({ par: 'v', nome: 'lancetta, velocità', x: t.H[0], y: t.H[1], verso: 'gira', inizio: function () { st.tieni = t.vf; }, fine: function () { st.tieni = null; }, val: function (x, y) { var a = Math.atan2(t.y - y, x - t.x); if (a < -PI / 2) a += 2 * PI; return (a - t.A0) / (t.A1 - t.A0) * t.vf; }, passo: imb ? 0.01 : 0.1, min: 0, max: imb ? 5 : 90, unita: 'm/s', dec: imb ? 2 : 1 })];
  },
  letture: [{ id: 'min', nome: 'v minima', unita: 'm/s' }, { id: 'id', nome: 'senza attrito', unita: 'm/s' }, { id: 'max', nome: 'v massima', unita: 'm/s' }, { id: 'N', nome: 'N rispetto a mg', um: 'mg', t: 'avvio' }, { id: 'a', nome: 'v²/R', unita: 'm/s²', t: 'avvio' }],
  valori: function (st) { var C = st.M.C, q = stato(st.p, st.M, st.t); return { min: n3(C.vmin), id: n3(C.videale), max: isFinite(C.vmax) ? n3(C.vmax) : ['nessuna', undefined, ''], N: n3(q.N / GR) + ' mg', a: n3(q.ac) }; },
  dipende: [['R', 'max']],
  leggi: function (p, M) {
   return { min: M.C.vmin > 0 ? 'v_{min} = √(g R (tan θ − μ_s)/(1 + μ_s tan θ)); più piano scivola verso l’interno, perché $tan θ > μ_s$' : 'v_{min} = 0; non scivola nemmeno da ferma: $tan θ ≤ μ_s$', id: 'v_{ideale} = √(g R tan θ)', max: isFinite(M.C.vmax) ? 'v_{max} = √(g R (tan θ + μ_s)/(1 − μ_s tan θ))' : '', N: 'N/(m g) = cos θ + v² sin θ/(g R)', a: 'a = v²/R' };
  },
  conti: function (st) {
   var p = st.p, C = st.M.C, t = Math.tan(p.th * RAD), q = stato(p, st.M, 0); return [
    ['senza attrito', 'N sin θ = mv²/R e N cos θ = mg ⇒ v = √(gR tan θ) = <b>' + n3(C.videale) + ' m/s</b>'],
    ['massima', isFinite(C.vmax) ? 'attrito verso l’interno, μ_{s}N: v² = gR(tan θ + μ_s)/(1 − μ_s tan θ) ⇒ <b>' + n3(C.vmax) + ' m/s</b>' + (p.tipo === 'strada' ? ' = ' + n3(C.vmax * 3.6) + ' km/h' : '') : 'μ_s·tan θ = ' + n3(p.ms * t) + ' ≥ 1: <b>nessuna velocità è troppo alta</b>'],
    ['minima', C.vmin > 0 ? 'attrito verso l’esterno: v² = gR(tan θ − μ_s)/(1 + μ_s tan θ) ⇒ <b>' + n3(C.vmin) + ' m/s</b>' : 'tan θ = ' + n3(t) + ' ≤ μ_s: non scivola nemmeno da ferma'],
    ['adesso serve', 'f/N = <b>' + n3(q.serve / q.N) + '</b> ' + (Math.abs(q.serve / q.N) <= p.ms + 1e-9 ? '≤' : '>') + ' μ_s = ' + n3(p.ms) + (q.serve >= 0 ? ' (verso l’interno)' : ' (verso l’esterno)')],
    p.tipo === 'imbuto' ? ['velocità angolare', 'ω = v/R = <b>' + n3(p.v / p.R) + ' rad/s</b>; tiene tra ' + n3(C.vmin / p.R) + ' e ' + (isFinite(C.vmax) ? n3(C.vmax / p.R) + ' rad/s' : '∞')] : null];
  },
  grafici: [{ titolo: 'Attrito che serve al variare della velocità', nome: 'rapporto tra attrito necessario e normale in funzione della velocità', alto: 170, onx: function (x, st, A) { A.imposta('v', F._core.alPasso(x, { passo: st.p.tipo === 'imbuto' ? 0.01 : 0.1, min: 0, max: st.p.tipo === 'imbuto' ? 5 : 90 })); },
   dati: function (st) { var p = st.p, C = st.M.C, vf = fondoScala(p, st.M), top = Math.max(p.ms * 1.9, 0.25), th = p.th * RAD; return { x: { nome: 'v', unita: 'm/s', min: 0, max: vf }, y: { nome: 'f/N', unita: '', min: -Math.max(Math.tan(th), p.ms, 0.1) * 1.15, max: top }, fasce: [{ x0: C.vmin, x1: Math.min(C.vmax, vf), nome: 'tiene', colore: 'rgba(60,207,142,.16)' }], serie: [{ id: 'r', nome: 'serve f/N', colore: F.C.attrito, f: function (v) { var c = v * v / p.R, r = (c * Math.cos(th) - GR * Math.sin(th)) / (GR * Math.cos(th) + c * Math.sin(th)); return r <= top ? r : NaN; } }], segni: [{ y: p.ms, nome: 'μₛ', colore: '#8df0c0' }, { y: -p.ms, colore: '#8df0c0' }] }; },
   istante: function (st) { var q = stato(st.p, st.M, st.t); return { punti: q.serve / q.N <= Math.max(st.p.ms * 1.9, 0.25) ? [{ x: st.p.v, y: q.serve / q.N, colore: '#fff' }] : [] }; } }],
  descrivi: function (st) { var p = st.p, C = st.M.C, q = stato(p, st.M, st.t); return (p.tipo === 'imbuto' ? 'Massa in un imbuto' : 'Auto in curva') + ', raggio ' + (p.tipo === 'imbuto' ? n3(p.R * 100) + ' cm' : n3(p.R) + ' m') + ', pendenza ' + n3(p.th) + '°, velocità ' + n3(p.v) + ' m/s. ' + (st.M.tiene ? 'Tiene.' : st.M.d > 0 ? 'Scivola verso l’esterno.' : 'Scivola verso l’interno.') + ' Tiene tra ' + n3(C.vmin) + ' e ' + (isFinite(C.vmax) ? n3(C.vmax) + ' m/s' : 'qualunque velocità') + '; N = ' + n3(q.N / GR) + ' volte il peso.'; },
  domande: [['cmax', 'velocità massima'], ['cideale', 'velocità senza attrito'], ['cmin', 'velocità minima']], genera: function (t) { return K4().genCurva(t); },
  daDomanda: function (e, p) { p.tipo = 'strada'; p.th = e.par.th; p.ms = e.par.ms; p.R = e.par.R; p.v = 0; return p; },
  svela: function (e, p) { var u = Math.pow(10, Math.floor(Math.log10(e.atteso)) - 2); p.v = parseFloat(((e.tipo === 'cmax' ? Math.floor(e.atteso / u) : e.tipo === 'cmin' ? Math.ceil(e.atteso / u) : Math.round(e.atteso / u)) * u).toPrecision(4)); return p; }, // arrotondata dalla parte che tiene
  sfide: function (A, st) {
   return [
    { nome: 'Senza toccare l’attrito', testo: 'Curva di 100 m sopraelevata di 20°: trova la velocità a cui l’attrito non serve (f/N sotto 0,005).', prepara: A.sfida({ tipo: 'strada', th: 20, ms: 0.4, R: 100, v: 8 }, { fissi: ['tipo', 'th', 'ms', 'R'] }),
     verifica: function () { var q = stato(st.p, st.M, 0), r = q.serve / q.N; return { ok: Math.abs(r) < 0.005, testo: 'Adesso serve f/N = ' + g.Lab.dec(r, 3) + (r > 0 ? ', verso l’interno.' : ', verso l’esterno.') }; },
     aiuto: 'La componente orizzontale di N basta da sola: N sin θ = mv²/R, N cos θ = mg.', mostra: function () { A.metti({ v: 18.9 }, { via: true }); }, spiega: 'v = √(gR tan θ) = √(9,81·100·0,364) = 18,9 m/s.' },
    { nome: 'Curva per il ghiaccio', testo: 'Una curva di 250 m va fatta a 110 km/h (30,6 m/s) anche con il ghiaccio, μ_s = 0,05. Alza la strada finché l’auto tiene.', prepara: A.sfida({ tipo: 'strada', th: 5, ms: 0.05, R: 250, v: 30.6 }, { fissi: ['tipo', 'ms', 'R', 'v'] }),
     verifica: function () { var C = st.M.C; return { ok: st.M.tiene, testo: st.M.tiene ? 'Tiene.' : st.M.d > 0 ? 'Scivola fuori: con questa pendenza si può andare al massimo a ' + n3(C.vmax) + ' m/s.' : 'Scivola dentro: con questa pendenza servono almeno ' + n3(C.vmin) + ' m/s.' }; },
     aiuto: 'Con poco attrito la pendenza deve essere quasi quella ideale: tan θ = v²/(gR).', mostra: function () { A.metti({ th: 21 }, { via: true }); }, spiega: 'tan θ = 30,6²/(9,81·250) = 0,382 ⇒ θ = 20,9°; con μ_s = 0,05 si può sbagliare di circa 3°.' },
    { nome: 'La curva più stretta', testo: 'Strada piana, μ_s = 0,7, velocità 25 m/s (90 km/h). Qual è il raggio più piccolo con cui l’auto tiene (margine 3%)?', prepara: A.sfida({ tipo: 'strada', th: 0, ms: 0.7, R: 250, v: 25 }, { fissi: ['tipo', 'th', 'ms', 'v'] }),
     verifica: function () { var r = 625 / (0.7 * GR); return { ok: st.M.tiene && st.p.R <= r * 1.03, testo: st.M.tiene ? 'Con ' + n3(st.p.R) + ' m tiene' + (st.p.R > r * 1.03 ? ', ma si può stringere.' : '.') : 'Con ' + n3(st.p.R) + ' m scivola fuori.' }; },
     aiuto: 'In piano tutta la forza centripeta è attrito: mv²/R ≤ μ_{s}mg.', mostra: function () { A.metti({ R: 92 }, { via: true }); }, spiega: 'R = v²/(μ_{s}g) = 625/6,87 = 91,0 m.' },
    { nome: 'Nessun limite di velocità', testo: 'Con μ_s = 0,6 alza la strada quanto basta perché non esista più una velocità massima (al massimo 2° in più del necessario).', prepara: A.sfida({ tipo: 'strada', th: 25, ms: 0.6, R: 60, v: 30 }, { fissi: ['tipo', 'ms', 'R'] }),
     verifica: function () { var C = st.M.C, l = Math.atan(1 / 0.6) / RAD; return { ok: !isFinite(C.vmax) && st.p.th <= l + 2, testo: isFinite(C.vmax) ? 'La massima ora è ' + n3(C.vmax) + ' m/s.' : 'Nessuna velocità è troppo alta' + (st.p.th > l + 2 ? ', ma basta meno pendenza.' : '.') }; },
     aiuto: 'Ad alta velocità contano solo mv²/R e la strada: serve tan(90° − θ) ≤ μ_s.', mostra: function () { A.metti({ th: 59.5, v: 60 }, { via: true }); }, spiega: '1 − μ_s tan θ = 0 ⇒ tan θ = 1/0,6 ⇒ θ = 59,0°.' }];
  }
 });
}
g.FisLab4 = g.FisLab4 || {}; g.FisLab4.curva = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, corsia: corsia, fondoScala: fondoScala } };
if (typeof module !== 'undefined') module.exports = g.FisLab4.curva;
})(typeof window !== 'undefined' ? window : globalThis);
