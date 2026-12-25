/* Fisica · Blocco 4 · Piano inclinato con attrito: si gira il piano, si tira il blocco con una forza parallela o lo si lancia. Il blocco parte solo se
 * l'attrito che serve supera quello statico massimo; in movimento l'attrito è μdN contro la velocità. Forze da piano (atlante.js); qui il moto a tratti
 * con velocità iniziale (fasi, stato) e il bilancio dell'energia. Test: tests/lab_fisica_b4_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), PI = Math.PI, GR = 9.81, RAD = PI / 180;
function K4() { return (g.AtlasFisB4 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }
var D = 5, BORDO = 0.5; // lunghezza del piano e distanza dai bordi a cui il moto si ferma (m)

/* tratti di moto uniformemente accelerato; x lungo il piano, verso l'alto */
function modello(p) {
 var r = K4().piano(p), s = p.v0 ? Math.sign(p.v0) : r.fermo ? 0 : Math.sign(r.a), M = { r: r, s: s, x0: D / 2, fasi: [], T: 0, fine: 'fermo' }, fd = p.md * r.N, corsa = D - 2 * BORDO;
 if (!s) return M; M.x0 = s > 0 ? BORDO : D - BORDO;
 var a = (r.Fnet - s * fd) / p.m, v = Math.abs(p.v0), as = a * s, d1 = as < -1e-12 ? v * v / (-2 * as) : Infinity, t1;
 if (d1 >= corsa - 1e-9) { t1 = Math.abs(as) < 1e-12 ? corsa / v : (-v + Math.sqrt(Math.max(0, v * v + 2 * as * corsa))) / as; M.fasi.push({ t0: 0, dt: t1, x0: M.x0, v0: p.v0, a: a }); M.T = t1; M.fine = s > 0 ? 'cima' : 'fondo'; return M; }
 t1 = v / -as; M.fasi.push({ t0: 0, dt: t1, x0: M.x0, v0: p.v0, a: a }); M.T = t1; M.t1 = t1; M.x1 = M.x0 + s * d1; M.fine = 'si ferma';
 if (Math.abs(r.Fnet) <= r.fsMax + 1e-12) return M;
 var b = (r.Fnet + s * fd) / p.m, t2 = Math.sqrt(2 * d1 / Math.abs(b)); M.fasi.push({ t0: t1, dt: t2, x0: M.x1, v0: 0, a: b }); M.T = t1 + t2; M.fine = 'torna'; return M;
}
function stato(p, M, t) {
 var r = M.r, i = M.fasi.length > 1 && t > M.fasi[1].t0 ? 1 : 0, f = M.fasi[i], S = Math.sin(p.th * RAD), base = Infinity, q;
 if (!f) return { x: M.x0, v: 0, a: 0, att: r.attrito, K: 0, U: 0, Q: 0, W: 0, fermo: true };
 var u = Math.min(t - f.t0, f.dt), x = f.x0 + f.v0 * u + f.a * u * u / 2, v = f.v0 + f.a * u, strada = i ? Math.abs(M.x1 - M.x0) + Math.abs(x - M.x1) : Math.abs(x - M.x0), fermo = M.fine === 'si ferma' && t >= M.T - 1e-9;
 [M.x0, M.fasi[M.fasi.length - 1].x0 + pezzo(M.fasi[M.fasi.length - 1]), M.x1 === undefined ? M.x0 : M.x1].forEach(function (z) { base = Math.min(base, z); });
 q = { x: x, v: fermo ? 0 : v, a: fermo ? 0 : f.a, K: 0.5 * p.m * v * v, U: p.m * GR * S * (x - base), Q: p.md * r.N * strada, W: p.F * (x - M.x0), fermo: fermo };
 q.att = fermo ? -r.Fnet : q.a * p.m - r.Fnet; return q;
}
function pezzo(f) { return f.v0 * f.dt + f.a * f.dt * f.dt / 2; }

function disegna(S, st) {
 var p = st.p, M = st.M, r = M.r, s2 = S.stretta, th = p.th * RAD, co = Math.cos(th), si = Math.sin(th), A = s2 ? [18, 268] : [44, 500], L = s2 ? 262 : 540, k = L / D, x = S.x, q = stato(p, M, st.t), lato = (s2 ? 26 : 42) + (s2 ? 7 : 14) * Math.cbrt(p.m);
 var B = [A[0] + L * co, A[1] - L * si], P = [A[0] + q.x * k * co, A[1] - q.x * k * si], C = [P[0] - si * lato / 2, P[1] - co * lato / 2], mg = p.m * GR, nasc = st.cop && st.ex && st.ex.tipo === 'pangolo';
 var kf = st.tieni || Math.min((s2 ? 62 : 132) / mg, (s2 ? 110 : 230) / Math.max(Math.abs(p.F), 1e-9)), kv = s2 ? 13 : 26; S.car0 = { A: A, B: B, C: C, co: co, si: si, lato: lato, kf: kf, kv: kv };
 function lungo(d, n) { return [C[0] + d * co - (n || 0) * si, C[1] - d * si - (n || 0) * co]; } // d verso l'alto lungo il piano, n fuori dal piano
 F.suolo(S, A[1], { h: s2 ? 20 : 28 });
 if (p.th > 0.2) F.solido(S, [A, [B[0], A[1]], B]); S.riga(A[0], A[1], B[0], B[1], '#dfe7ff', 3);
 if (!nasc) { F.angolo(S, A[0], A[1], s2 ? 40 : 62, 0, th); S.scrivi('θ = ' + g.Lab.dec(p.th, p.th % 1 ? 1 : 0) + '°', A[0] + 6, A[1] + S.dim(14) + (s2 ? 0 : 4), { d: 14, p: 700 }); }
 if (st.vedi.traccia && st.t > 0) F.traccia(S, function (t) { var z = stato(p, M, t).x * k; return [A[0] + z * co - si * 5, A[1] - z * si - co * 5]; }, st.t, F.passoTraccia(M.T), { linea: false, col: 'rgba(77,212,255,.8)', r: 3 });
 F.blocco(S, C[0], C[1], lato, lato, { ang: th, col: F.C.uno, testo: s2 ? (st.cop ? 'm' : '') : st.cop || !st.vedi.forze ? n3(p.m) + ' kg' : '', d: 13 });
 var b0;
 if (p.F) { b0 = lungo(Math.sign(p.F) * lato / 2); F.vettore(S, b0[0], b0[1], p.F * kf * co, p.F * kf * si, 'F', F.C.forza); }
 var pv = lungo(0, lato / 2 + (s2 ? 12 : 18)); if (st.cop && p.v0) F.vettore(S, pv[0], pv[1], p.v0 * kv * co, p.v0 * kv * si, 'v_0', F.C.v);
 if (!st.cop) {
  if (st.vedi.vel && Math.abs(q.v) > 0.01) F.vettore(S, pv[0], pv[1], q.v * kv * co, q.v * kv * si, st.t ? 'v' : 'v_0', F.C.v);
  if (st.vedi.forze) {
   if (st.vedi.comp && p.th > 0.2) { var a1 = [C[0] - r.Gpar * kf * co, C[1] + r.Gpar * kf * si], a2 = [C[0], C[1] + mg * kf]; S.riga(C[0], C[1], a1[0], a1[1], F.C.peso, 2, [5, 4]); S.riga(a1[0], a1[1], a2[0], a2[1], F.C.peso, 1.4, [3, 5]); S.riga(C[0], C[1], C[0] + r.N * kf * si, C[1] + r.N * kf * co, F.C.peso, 2, [5, 4]); S.riga(C[0] + r.N * kf * si, C[1] + r.N * kf * co, a2[0], a2[1], F.C.peso, 1.4, [3, 5]); }
   F.vettore(S, C[0], C[1], 0, -mg * kf, 'mg', F.C.peso); F.vettore(S, C[0], C[1], -r.N * kf * si, r.N * kf * co, 'N', F.C.normale);
   var c0 = lungo(0, -lato / 2 + 3); F.vettore(S, c0[0], c0[1], q.att * kf * co, q.att * kf * si, 'attrito', F.C.attrito, { d: 13, lato: q.att > 0 ? -0.9 : 0.9 });
  }
 }
 // quanto attrito serve per star fermo, quanto ce n'è al massimo, quanto ne agisce
 var a = s2 ? 226 : 622, w = s2 ? 150 : 210, serve = Math.abs(r.Fnet), mx = Math.max(serve, r.fsMax, 1e-9) * 1.08, righe = [{ nome: s2 ? 'serve' : 'serve per star fermo', v: serve, col: serve > r.fsMax ? '#ff8fa8' : '#8df0c0', testo: n3(serve) + ' N' }, { nome: s2 ? 'max μ_{s}N' : 'statico massimo μ_{s}N', v: r.fsMax, col: '#ff9a3c', testo: n3(r.fsMax) + ' N' }];
 if (!s2) righe.push({ nome: 'agisce adesso', v: Math.abs(q.att), col: '#ffd0a0', testo: n3(Math.abs(q.att)) + ' N' });
 if (!s2) F.pannello(S, a - 16, 24, w + 32, 34 + 3 * (13 + S.dim(13) * 1.95) + 4); F.barre(S, a, s2 ? 14 : 58, w, righe, { max: mx, coperto: st.cop, h: s2 ? 9 : 13 });
 if (!st.cop) { var fr = r.fermo && !st.T ? 'resta fermo' : q.fermo ? 'si è fermato e resta lì' : q.v > 1e-9 ? 'sale' : q.v < -1e-9 ? 'scende' : r.Fnet > 0 ? 'parte in salita' : 'scivola giù'; if (s2) F.stato(S, fr, r.fermo && !st.T || q.fermo ? '#8df0c0' : '#ffd24a', { x: 14, y: 26 }); else S.scrivi(fr, a, 46, { d: 15, p: 700, c: r.fermo && !st.T || q.fermo ? '#8df0c0' : '#ffd24a' }); } else if (!s2) S.scrivi('attrito', a, 46, { d: 15, p: 700 });
 var tot = Math.max(stato(p, M, 0).K + stato(p, M, 0).U, stato(p, M, M.T).K + stato(p, M, M.T).U + stato(p, M, M.T).Q); // scala fissa per tutto il moto
 if (st.T || st.cop) F.nastro(S, s2 ? 14 : 622, s2 ? 306 : 226, s2 ? 362 : 210, [{ nome: 'K', v: q.K, col: F.E.K }, { nome: 'U', v: q.U, col: F.E.U, righe: true }, { nome: 'calore', v: q.Q, col: F.E.Q }], { titolo: st.cop || !p.F ? 'energia' : 'energia (da F ' + (q.W > 1e-9 ? '+' : '') + n3(q.W) + ' J)', coperto: st.cop, tot: tot, h: s2 ? 18 : 24 });
 else S.scrivi(s2 ? 'niente si muove: nessun lavoro, nessun calore' : 'fermo: nessun lavoro', s2 ? 14 : 622, s2 ? 324 : 240, { d: 13, c: '#b8c1e3' });
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(4, 'piano', [
 { id: 'b3-Q7', nome: 'piano liscio di 30°', par: { th: 30, ms: 0, md: 0, m: 2, F: 0, v0: 0 }, nota: 'Massa scelta qui: non conta. Senza attrito a = g sin 30° = 4,91 m/s².' },
 { id: 'b3-Q8', nome: 'quanto spinge un piano di 30°', par: { th: 30, ms: 0.6, md: 0.5, m: 5, F: 0, v0: 0 }, nota: 'N = mg cos 30° = 42,5 N, meno del peso (49,1 N). Attrito scelto qui, quanto basta a tenerlo fermo: su N non ha effetto.' },
 { id: 'b4-Q1', nome: 'spinto con 6 N, resta fermo', par: { th: 0, ms: 0.5, md: 0.4, m: 2, F: 6, v0: 0 }, nota: 'L’attrito statico può arrivare a μ_s mg = 9,81 N, ma ne usa solo 6, quanto la spinta. Alza F e guarda quando cede.' },
 { id: 'b4-Q2', nome: 'fino a che angolo resta fermo', par: { th: 21, ms: 0.4, md: 0.4, m: 2, F: 0, v0: 0 }, nota: 'Massa scelta qui: non conta. Regge finché tan θ ≤ μ_s, cioè fino a 21,8°. Alza l’angolo da 21° e guarda quando parte.' },
 { id: 'b4-Q3', nome: 'scivola su 30° con μ = 0,2', par: { th: 30, ms: 0.2, md: 0.2, m: 2, F: 0, v0: 0 }, nota: 'a = g(sin 30° − 0,2 cos 30°) = 3,21 m/s² verso il basso. La massa, scelta qui, non conta.' },
 { id: 'b4-Q4', nome: 'salire a velocità costante', par: { th: 30, ms: 0.3, md: 0.3, m: 10, F: 98.1 * (0.5 + 0.3 * Math.cos(Math.PI / 6)), v0: 1 }, nota: 'Peso e attrito tirano tutti e due in giù: F = mg(sin 30° + 0,3 cos 30°) = 74,5 N. Lanciato a 1 m/s resta a 1 m/s; prova a togliere 5 N.' },
 { id: 'b4-Q5', nome: 'fermo su 20°: quanto fa l’attrito', par: { th: 20, ms: 0.5, md: 0.5, m: 3, F: 0, v0: 0 }, nota: 'Bilancia il peso lungo il piano, mg sin 20° = 10,1 N: non il suo massimo, μ_s N = 13,8 N.' },
 { id: 'b4-S5.6', nome: 'lanciato in su, scende nel doppio del tempo', par: { th: 15, ms: 0.16, md: 0.16, m: 1, F: 0, v0: 4 }, nota: 'In salita frenano peso e attrito, in discesa l’attrito aiuta: a↑ = 4a↓, quindi μ = 0,6 tan 15° = 0,16. Guarda le due pendenze nel grafico della velocità.' },
 { id: 'b4-S5.11', nome: 'scende a velocità costante su 30°', par: { th: 30, ms: 0.577, md: 0.577, m: 2, F: 0, v0: -1.5 }, nota: 'Il filo della pallina resta verticale: niente accelerazione, quindi μ_d = tan 30° = 0,577.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'piano', nome: 'Blocco su un piano inclinato con attrito, con forze ed energia', file: 'piano-inclinato',
  intro: 'Gira il piano tirando la punta, tira il blocco con la freccia verde o lancialo con quella gialla. L’attrito statico dà solo quello che serve, fino a μ_{s}N: oltre, il blocco parte.',
  par: { th: 25, ms: 0.6, md: 0.4, m: 2, F: 0, v0: 0 }, larga: [860, 530], stretta: [390, 372], riserva: 92,
  modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna,
  vincola: function (p, k) { if (k === 'ms') p.md = Math.min(p.md, p.ms); if (k === 'md') p.ms = Math.max(p.md, p.ms); },
  compiti: COMPITI,
  vedi: [['forze', 'Forze'], ['comp', 'Peso scomposto'], ['vel', 'Velocità'], ['traccia', 'Traccia del moto']],
  comandi: function (C) {
   return [C.gruppo('Piano e blocco', [C.cur('th', { nome: 'angolo θ', min: 0, max: 60, passo: 0.5, unita: '°', dec: 1 }), C.cur('ms', { nome: 'attrito μ_s', min: 0, max: 1.4, passo: 0.01, dec: 2 }), C.cur('md', { nome: 'attrito μ_d', min: 0, max: 1.4, passo: 0.01, dec: 2 }),
    C.cur('m', { nome: 'massa m', min: 0.5, max: 10, passo: 0.5, unita: 'kg', dec: 1 }), C.cur('F', { nome: 'forza F', min: -200, max: 200, passo: 0.1, unita: 'N', dec: 1 }), C.cur('v0', { nome: 'lancio v₀', min: -6, max: 6, passo: 0.1, unita: 'm/s', dec: 1 }), C.nota('F e v₀ positive verso l’alto del piano. μ_d non supera mai μ_s.')])];
  },
  maniglie: function (S, st, A) {
   var z = S.car0, p = st.p; if (!z) return []; function lungo(d, n) { return [z.C[0] + d * z.co - n * z.si, z.C[1] - d * z.si - n * z.co]; } function proj(x, y) { return (x - z.C[0]) * z.co - (y - z.C[1]) * z.si; }
   var H = [A.man({ par: 'th', nome: 'punta del piano, angolo', x: z.B[0], y: z.B[1], verso: 'gira', val: function (x, y) { return Math.atan2(z.A[1] - y, x - z.A[0]) / RAD; }, passo: 0.5, min: 0, max: 60, unita: '°', dec: 1 })]; if (st.t > 0) return H;
   var df = Math.abs(p.F) * z.kf > 8 ? Math.sign(p.F) * z.lato / 2 + p.F * z.kf : z.lato / 2 + 12, a = lungo(df, 0), dv = p.v0 ? p.v0 * z.kv : 0, b = lungo(Math.abs(dv) < 6 ? (S.stretta ? 20 : 34) : dv, z.lato / 2 + (S.stretta ? 12 : 18));
   H.push(A.man({ par: 'F', nome: 'forza F', x: a[0], y: a[1], inizio: function () { st.tieni = z.kf; }, fine: function () { st.tieni = null; }, val: function (x, y) { var d = proj(x, y); return Math.abs(d) <= z.lato / 2 ? 0 : (d - Math.sign(d) * z.lato / 2) / z.kf; }, passo: 0.1, min: -200, max: 200, unita: 'N', dec: 1, segnoY: 1 }));
   H.push(A.man({ par: 'v0', nome: 'velocità di lancio', x: b[0], y: b[1], val: function (x, y) { var d = proj(x, y); return Math.abs(d) < 6 ? 0 : d / z.kv; }, passo: 0.1, min: -6, max: 6, unita: 'm/s', dec: 1 })); return H;
  },
  letture: [{ id: 'N', nome: 'normale N', unita: 'N' }, { id: 'f', nome: 'attrito', unita: 'N', t: 'avvio' }, { id: 'a', nome: 'accelerazione', unita: 'm/s²', t: 'avvio' }, { id: 'v', nome: 'velocità', unita: 'm/s', t: 'fine' }, { id: 'x', nome: 'strada fatta', unita: 'm', t: 'fine' }],
  valori: function (st) { var q = stato(st.p, st.M, st.t), M = st.M, f1 = M.t1 !== undefined && st.t > M.t1 ? Math.abs(M.x1 - M.x0) + Math.abs(q.x - M.x1) : Math.abs(q.x - M.x0); return { N: n3(M.r.N), f: n3(q.att), a: n3(q.a), v: n3(q.v), x: n3(f1) }; },
  grandezze: [{ id: 'ang', nome: 'angolo a cui parte da solo', unita: '°', num: function (st) { return st.p.F ? NaN : Math.atan(st.p.ms) / RAD; } }], dipende: [['th', 'f']],
  /* su, giu = quanto frenano o spingono peso e attrito insieme quando il blocco sale o scende, per unità di massa; con F si toglie F/m */
  leggi: function (p, M, k) {
   var conF = p.F !== 0 || k === 'F', conV = p.v0 !== 0 || k === 'v0', su = '(sin θ + μ_d cos θ)', giu = '(sin θ − μ_d cos θ)', s = M.s, d = '; con $d = ' + (D - 2 * BORDO) + '$ m, dal blocco alla fine del piano', R = { N: 'N = m g cos θ', ang: 'tan θ_{lim} = μ_s' };
   function a(x) { return conF ? 'F/m − g ' + x : '−g ' + x; } function meno(x) { return conF ? '(g ' + x + ' − F/m)' : 'g ' + x; } var senza = conF ? '|m g sin θ − F| ≤ μ_s m g cos θ' : 'tan θ ≤ μ_s';
   if (!s) { var qui = '; resta fermo: $v₀ = 0$ e $' + senza + '$'; R.f = 'f = m g sin θ' + (conF ? ' − F' : '') + qui; R.a = 'a = 0' + qui; R.v = 'v = 0' + qui; R.x = 's = 0' + qui; return R; }
   var via = p.v0 ? '; lanciato in ' + (s > 0 ? 'su: $v₀ > 0$' : 'giù: $v₀ < 0$') : '; parte da solo: $v₀ = 0$ e $' + (!conF ? 'tan θ > μ_s$' : (s > 0 ? 'F − m g sin θ' : 'm g sin θ − F') + ' > μ_s m g cos θ$'); R.f = 'f = ' + (s > 0 ? '−' : '') + 'μ_d m g cos θ' + via; R.a = 'a = ' + a(s > 0 ? su : giu) + via;
   if (M.fine === 'cima' || M.fine === 'fondo') { R.x = 's = d' + d; R.v = 'v = ' + (s > 0 ? '√(' + (conV ? 'v₀² ' + (conF ? '+ 2 d (' + a(su) + ')' : '− 2 g d ' + su) : '2 d (' + a(su) + ')') : '−√(' + (conV ? 'v₀² + ' : '') + (conF ? '2 d ' + meno(giu) : '2 g d ' + giu)) + ')' + d; return R; }
   var fr = s > 0 ? meno(su) : conF ? '(' + a(giu) + ')' : 'g (μ_d cos θ − sin θ)', ri = s > 0 ? meno(giu) : '(' + a(su) + ')';
   var resta = '; si ferma prima e resta lì, perché $' + senza + '$', torna = '; si ferma e torna al punto di partenza, perché $' + senza.replace('≤', '>') + '$'; if (M.fine === 'torna') { R.x = 's = v₀²/' + (fr[0] === '(' ? fr : '(' + fr + ')') + torna; R.v = 'v = −v₀ √(' + (conF ? ri + '/' + fr : giu + '/' + su) + ')' + torna; } else { R.x = 's = v₀²/(2 ' + fr + ')' + resta; R.v = 'v = 0' + resta; } return R;
  },
  conti: function (st) {
   var p = st.p, r = st.M.r, M = st.M, f0 = M.fasi[0], lim = Math.atan(p.ms) / RAD, mg = p.m * GR; return [
    ['forze normali', 'N = mg cos θ = <b>' + n3(r.N) + ' N</b>'],
    ['lungo il piano', 'mg sin θ = <b>' + n3(r.Gpar) + ' N</b> verso il basso' + (p.F ? ', F = ' + n3(Math.abs(p.F)) + ' N verso ' + (p.F > 0 ? 'l’alto' : 'il basso') : '')],
    ['resta fermo?', 'serve attrito ' + n3(Math.abs(r.Fnet)) + ' N ' + (Math.abs(r.Fnet) <= r.fsMax + 1e-12 ? '≤' : '>') + ' μ_{s}N = ' + n3(r.fsMax) + ' N: <b>' + (Math.abs(r.Fnet) <= r.fsMax + 1e-12 ? 'sì' + (p.v0 ? ', ma è stato lanciato' : '') : 'no') + '</b>'],
    f0 ? ['accelerazione', 'a = (' + (p.F ? 'F ' : '') + '− mg sin θ ' + (M.s > 0 ? '−' : '+') + ' μ_{d}N)/m = <b>' + n3(f0.a) + ' m/s²</b>' + (M.fasi[1] ? ', poi al ritorno <b>' + n3(M.fasi[1].a) + ' m/s²</b>' : '')] : null,
    M.fasi[1] ? ['tempi', 'sale in ' + n3(M.t1) + ' s, torna in ' + n3(M.fasi[1].dt) + ' s: rapporto √(a₁/a₂) = <b>' + n3(M.fasi[1].dt / M.t1) + '</b>'].map(function (z, i) { return i && M.s < 0 ? z.replace('sale', 'scende') : z; }) : null,
    p.F ? ['da solo starebbe', (p.th <= lim ? 'fermo' : 'in moto') + ': senza F il limite è tan θ = μ_s, θ = ' + n3(lim) + '°'] : ['angolo limite', 'tan θ = μ_s ⇒ θ = <b>' + n3(lim) + '°</b>, qualunque sia la massa (mg = ' + n3(mg) + ' N)']];
  },
  grafici: [{ titolo: 'Attrito al variare di F: segue quello che serve, poi cede', nome: 'forza di attrito in funzione della forza applicata', alto: 165,
   dati: function (st) { var p = st.p, r = st.M.r, f = r.fsMax, fd = p.md * r.N, mg = p.m * GR, a = Math.min(r.Gpar - 1.9 * f - 0.15 * mg, p.F - 0.1 * mg), b = Math.max(r.Gpar + 1.9 * f + 0.15 * mg, p.F + 0.1 * mg), F1 = r.Gpar - f, F2 = r.Gpar + f; return { x: { nome: 'F', unita: 'N', min: a, max: b }, y: { nome: 'attrito', unita: 'N' }, serie: [{ id: 'f', nome: 'attrito, + verso l’alto', colore: F.C.attrito, punti: [[a, fd], [F1, fd], [F1, f], [F2, -f], [F2, -fd], [b, -fd]] }], segni: [{ x: r.Gpar, nome: 'mg sin θ', colore: F.C.peso }] }; },
   istante: function (st) { return { punti: [{ x: st.p.F, y: stato(st.p, st.M, st.t).att, colore: '#fff' }] }; } },
   { titolo: 'Velocità nel tempo: la pendenza è l’accelerazione', nome: 'velocità lungo il piano in funzione del tempo', alto: 150,
    dati: function (st) { var p = st.p, M = st.M, T = st.T || 1; return { x: { nome: 't', unita: 's', min: 0, max: T }, y: { nome: 'v', unita: 'm/s' }, serie: [{ id: 'v', nome: 'velocità, + verso l’alto', colore: F.C.v, punti: M.fasi.length ? M.fasi.reduce(function (L, f) { return L.concat([[f.t0, f.v0], [f.t0 + f.dt, f.v0 + f.a * f.dt]]); }, []) : [[0, 0], [1, 0]] }] }; },
    istante: function (st) { return { punti: st.T ? [{ x: st.t, y: stato(st.p, st.M, st.t).v, colore: '#fff' }] : [] }; } }],
  descrivi: function (st) { var p = st.p, q = stato(p, st.M, st.t); return 'Piano a ' + n3(p.th) + '°, blocco di ' + n3(p.m) + ' kg' + (p.F ? ', forza ' + n3(p.F) + ' N lungo il piano' : '') + '. Normale ' + n3(st.M.r.N) + ' N, attrito ' + n3(q.att) + ' N su ' + n3(st.M.r.fsMax) + ' N possibili da fermo. ' + (st.T ? 'Velocità ' + n3(q.v) + ' m/s, accelerazione ' + n3(q.a) + ' m/s².' : 'Resta fermo.'); },
  domande: [['pangolo', 'angolo limite'], ['pacc', 'accelerazione in discesa'], ['pattrito', 'attrito su un corpo fermo'], ['pforza', 'forza per salire']], genera: function (t) { return K4().genPiano(t); },
  daDomanda: function (e, p) { for (var k in e.par) p[k] = e.par[k]; p.v0 = e.tipo === 'pforza' ? 1.2 : 0; if (e.tipo === 'pangolo') p.th = 10; if (e.tipo === 'pforza') p.F = 0; return p; },
  svela: function (e, p) { if (e.tipo === 'pangolo') p.th = Math.ceil(e.atteso * 10 + 0.5) / 10; if (e.tipo === 'pforza') p.F = e.par.F; return p; }, // appena oltre il limite il blocco parte
  sfide: function (A, st) {
   return [
    { nome: 'Appena prima di scivolare', testo: 'Con μ_s = 0,5 porta il piano più in alto possibile senza che il blocco, lasciato fermo, scivoli (margine 1°).', prepara: A.sfida({ th: 10, ms: 0.5, md: 0.35, m: 3 }, { fissi: ['ms', 'md', 'F', 'v0'] }),
     verifica: function () { var r = st.M.r, l = Math.atan(0.5) / RAD; return { ok: r.fermo && st.p.th >= l - 1, testo: r.fermo ? 'Resta fermo a ' + n3(st.p.th) + '°' + (st.p.th < l - 1 ? ', ma si può salire ancora.' : '.') : 'A ' + n3(st.p.th) + '° scivola.' }; },
     aiuto: 'Al limite mg sin θ = μ_s mg cos θ.', mostra: function () { A.metti({ th: 26.5 }); }, spiega: 'tan θ = μ_s = 0,5 ⇒ θ = 26,6°. Cambia la massa: il limite non si muove.' },
    { nome: 'La spinta più piccola', testo: 'Un blocco di 2 kg su 40° con μ_s = 0,3 scivolerebbe. Tienilo fermo con la forza F più piccola possibile (margine 5%).', prepara: A.sfida({ th: 40, ms: 0.3, md: 0.25, m: 2, F: 0 }, { fissi: ['th', 'ms', 'md', 'm', 'v0'] }),
     verifica: function () { var r = st.M.r, f0 = r.Gpar - r.fsMax; return { ok: r.fermo && st.p.F <= f0 * 1.05, testo: r.fermo ? 'Resta fermo con F = ' + n3(st.p.F) + ' N' + (st.p.F > f0 * 1.05 ? ', ma basta meno.' : '.') : r.a < 0 ? 'Scivola ancora giù.' : 'Così sale.' }; },
     aiuto: 'Con la forza minima l’attrito dà tutto quello che può, verso l’alto.', mostra: function () { A.metti({ F: 8.2 }); }, spiega: 'F = mg(sin θ − μ_s cos θ) = 19,6·(0,643 − 0,230) = 8,10 N.' },
    { nome: 'Attrito che non serve', testo: 'Su 30° tieni fermo un blocco di 4 kg in modo che l’attrito sia zero (meno di 0,3 N).', prepara: A.sfida({ th: 30, ms: 0.7, md: 0.5, m: 4, F: 5 }, { fissi: ['th', 'ms', 'md', 'm', 'v0'] }),
     verifica: function () { var r = st.M.r; return { ok: r.fermo && Math.abs(r.attrito) < 0.3, testo: r.fermo ? 'L’attrito vale ' + n3(Math.abs(r.attrito)) + ' N verso ' + (r.attrito > 0 ? 'l’alto.' : 'il basso.') : 'Il blocco si muove.' }; },
     aiuto: 'L’attrito statico copre la differenza tra F e mg sin θ.', mostra: function () { A.metti({ F: 19.6 }); }, spiega: 'F = mg sin 30° = 19,6 N: il piano è ruvido, ma l’attrito non deve fare niente.' },
    { nome: 'Il doppio del tempo', testo: 'Un corpo lanciato in su su 15° deve metterci il doppio a scendere che a salire (errore 3%). Trova l’attrito (scheda 5, es. 6).', prepara: A.sfida({ th: 15, ms: 0.05, md: 0.05, m: 1, v0: 4 }, { fissi: ['th', 'm', 'F', 'v0'] }),
     verifica: function () { var M = st.M, r = M.fasi[1] ? M.fasi[1].dt / M.t1 : null; return { ok: r !== null && Math.abs(r - 2) <= 0.06, testo: r === null ? 'Così in cima si ferma e non scende.' : 'Discesa/salita = ' + n3(r) + '.' }; },
     aiuto: 'Stessa strada: i tempi stanno come √(a in salita / a in discesa), quindi a↑ = 4a↓.', mostra: function () { A.metti({ ms: 0.16, md: 0.16 }, { via: true }); }, spiega: 'sin θ + μ cos θ = 4(sin θ − μ cos θ) ⇒ μ = (3/5) tan 15° = 0,16.' }];
  }
 });
}
g.FisLab4 = g.FisLab4 || {}; g.FisLab4.piano = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, D: D, BORDO: BORDO } };
if (typeof module !== 'undefined') module.exports = g.FisLab4.piano;
})(typeof window !== 'undefined' ? window : globalThis);
