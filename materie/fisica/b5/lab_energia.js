/* Fisica · Blocco 5 · Diagramma dell'energia potenziale: si trascinano la riga dell'energia, il corpo (lasciato fermo dove si vuole) e il fondo della buca.
 * Sopra il grafico U(x), sotto il moto vero lungo x con velocità e forza F = −dU/dx. Potenziali e punti d'inversione da atlante.js;
 * qui il moto da qualunque punto d'inversione (moto) e il periodo vero. Test: tests/lab_fisica_b5_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), N = g.FisNum || (typeof require !== 'undefined' ? require('../core/num.js') : null), U = g.FisUI || (typeof require !== 'undefined' ? require('../core/ui.js') : null), PI = Math.PI;
function K5() { return (g.AtlasFisB5 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }

/* p = {pot, U0, a, m, E, lato: 'sx'|'dx' (da quale punto d'inversione parte), pozzo: 1|−1 (doppia buca con E < 0)} */
function tratto(p) { var I = K5().inversioni(p); if (!I) return null; return p.pot === 'doppia' && p.E < 0 && p.pozzo < 0 ? [-I[1], -I[0]] : I; }
function modello(p) {
 var Pt = K5().potenziale(p), I = tratto(p), w = Math.sqrt(Pt.k / p.m), T0 = 2 * PI / w, M = { Pt: Pt, I: I, w: w, T0: T0, moto: null, T: 0, periodo: null, x0: null };
 if (!I) return M; M.x0 = p.lato === 'dx' && isFinite(I[1]) ? I[1] : I[0];
 if (p.E + p.U0 < 1e-9 || Math.abs(Pt.F(M.x0)) < 1e-9) return M;
 var S = N.rk4(function (t, y) { return [y[1], Pt.F(y[0]) / p.m]; }, [M.x0, 0], 0, 3 * T0, 4000), n = S.t.length, i;
 for (i = 0; i < n; i++) if (S.y[i][0] > Pt.a) { n = i; break; }
 for (i = 2; i < n; i++) if (S.y[i][1] * S.y[i - 1][1] < 0) { var f = S.y[i - 1][1] / (S.y[i - 1][1] - S.y[i][1]); M.periodo = 2 * (S.t[i - 1] + f * (S.t[i] - S.t[i - 1])); break; }
 M.T = S.t[n - 1]; M.moto = U.interpola(S.t.slice(0, n), S.y.slice(0, n)); return M;
}
/* x, v, energie e forza in un istante */
function stato(p, M, t) { if (M.x0 === null) return null; var y = M.moto ? M.moto(t) : [M.x0, 0], u = M.Pt.U(y[0]); return { x: y[0], v: y[1], U: u, K: 0.5 * p.m * y[1] * y[1], F: M.Pt.F(y[0]) }; }
/* energia e lato che corrispondono a lasciare il corpo fermo in x */
function fermoIn(p, x) { var Pt = K5().potenziale(p), E = Pt.U(x); return { E: E, lato: p.pot === 'doppia' ? (E >= 0 ? (x > 0 ? 'dx' : 'sx') : Math.abs(x) > p.a === x > 0 ? 'dx' : 'sx') : x > 1 ? 'dx' : 'sx', pozzo: x < 0 ? -1 : 1 }; }
function passa(M, x) { if (!M.moto) return 0; for (var i = 1; i <= 4000; i++) { var a = M.moto(M.T * (i - 1) / 4000)[0] - x, b = M.moto(M.T * i / 4000)[0] - x; if (a * b <= 0 && a !== b) return M.T * (i - 1 + a / (a - b)) / 4000; } return M.T; }

function alto(p) { var k = 1.5; while (p.E > p.U0 * (k - 0.25)) k *= 1.7; return p.U0 * k; }
function disegna(S, st) {
 var p = st.p, M = st.M, Pt = M.Pt, s2 = S.stretta, x = S.x, R = s2 ? { a: 40, b: 14, w: 286, h: 236 } : { a: 60, b: 22, w: 664, h: 366 }, top = st.tieni || alto(p), giu = -1.22 * p.U0, i;
 var m = F.mappa({ a: R.a, b: R.b, w: R.w, h: R.h, x0: Pt.da, x1: Pt.a, y0: giu, y1: top, uguale: false }), q = st.cop ? null : stato(p, M, st.t), I = M.I, P = [], yf = R.b + R.h; S.car0 = { m: m, R: R, top: top };
 function taglia(y) { return Math.max(R.b - 4, Math.min(yf + 4, y)); }
 F.griglia(S, m, { x0: R.a, x1: R.a + R.w, y0: R.b, y1: yf, n: s2 ? 5 : 9, ny: 6, unita: '', numeri: false }); S.scrivi('U (J)', R.a + 6, R.b + S.dim(13), { d: 13, c: '#c3b8ff', p: 600 });
 var py = g.Lab.passoComodo(top - giu, 6), nd = F.dp(py); for (i = Math.ceil(giu / py); i * py < top; i++) if (Math.abs(m.Y(i * py) - R.b) > 14) S.scrivi(g.Lab.dec(i * py, nd), R.a - 7, m.Y(i * py), { a: 'right', b: 'middle', d: 12, c: '#b8c1e3' });
 S.riga(R.a, m.Y(0), R.a + R.w, m.Y(0), 'rgba(190,205,255,.55)', 1.3);
 for (i = 0; i <= 260; i++) { var X = Pt.da + (Pt.a - Pt.da) * i / 260; P.push([m.X(X), taglia(m.Y(Pt.U(X)))]); }
 x.save(); x.beginPath(); x.rect(R.a, R.b, R.w, R.h); x.clip();
 var gr = x.createLinearGradient(0, R.b, 0, yf); gr.addColorStop(0, 'rgba(152,135,239,.42)'); gr.addColorStop(1, 'rgba(70,58,140,.5)'); x.fillStyle = gr; x.beginPath(); P.forEach(function (z, j) { if (j) x.lineTo(z[0], z[1]); else x.moveTo(z[0], z[1]); }); x.lineTo(R.a + R.w, yf); x.lineTo(R.a, yf); x.closePath(); x.fill();
 if (!st.cop && I) { // zona permessa: tra la curva e la riga di E c'è l'energia cinetica
  var x0 = Math.max(I[0], Pt.da), x1 = Math.min(I[1], Pt.a); x.fillStyle = 'rgba(255,210,74,.2)'; x.beginPath(); x.moveTo(m.X(x0), m.Y(p.E)); for (i = 0; i <= 160; i++) { var z = x0 + (x1 - x0) * i / 160; x.lineTo(m.X(z), taglia(m.Y(Math.min(p.E, Pt.U(z))))); } x.lineTo(m.X(x1), m.Y(p.E)); x.closePath(); x.fill();
 }
 x.strokeStyle = '#b4a6ff'; x.lineWidth = 3; x.beginPath(); P.forEach(function (z, j) { if (j) x.lineTo(z[0], z[1]); else x.moveTo(z[0], z[1]); }); x.stroke(); x.restore();
 var yb = s2 ? 300 : 446, sc = null;
 if (!st.cop) {
  Pt.eq.forEach(function (e) { var ex = m.X(e.x), ey = m.Y(Pt.U(e.x)), c = e.stabile ? '#3ccf8e' : '#ff9a3c'; x.save(); x.fillStyle = c; x.strokeStyle = '#0b1020'; x.lineWidth = 1.5; x.beginPath(); if (e.stabile) x.arc(ex, ey, 6, 0, 7); else { x.moveTo(ex, ey - 8); x.lineTo(ex + 7, ey + 5); x.lineTo(ex - 7, ey + 5); x.closePath(); } x.fill(); x.stroke(); x.restore(); if (st.vedi.eq) S.scrivi(e.stabile ? 'stabile' : 'instabile', ex, ey + (e.stabile ? 22 : -14), { a: 'center', d: 12.5, c: c, p: 600, f: 'rgba(9,13,30,.6)' }); });
  S.riga(R.a, m.Y(p.E), R.a + R.w, m.Y(p.E), F.E.K, 2.2, [9, 5]); S.scrivi('E = ' + n3(p.E) + ' J', R.a + R.w - 8, m.Y(p.E) - 8, { a: 'right', d: 14, p: 700, c: F.E.K, f: 'rgba(9,13,30,.6)' });
  if (I) I.filter(function (z) { return isFinite(z) && z >= Pt.da && z <= Pt.a; }).forEach(function (z) { S.riga(m.X(z), m.Y(p.E), m.X(z), yb, 'rgba(255,255,255,.55)', 1.3, [4, 4]); x.save(); x.fillStyle = '#fff'; x.beginPath(); x.arc(m.X(z), m.Y(p.E), 4.5, 0, 7); x.fill(); x.restore(); });
  else F.stato(S, 'E è sotto il minimo di U: impossibile', '#ffb56b', { x: R.a + 60, y: R.b + 30 });
 }
 // il moto vero, lungo x
 S.riga(R.a, yb, R.a + R.w, yb, '#9db0ee', 3); var pp = g.Lab.passoComodo(Pt.a - Pt.da, s2 ? 5 : 9), np = F.dp(pp); for (i = Math.ceil(Pt.da / pp); i * pp <= Pt.a; i++) { S.riga(m.X(i * pp), yb, m.X(i * pp), yb + 7, '#9db0ee', 1.6); S.scrivi(g.Lab.dec(i * pp, np), m.X(i * pp), yb + 9 + S.dim(12), { a: 'center', d: 12, c: '#b8c1e3' }); }
 S.scrivi('x (m)', R.a + R.w + 8, yb + 5, { d: 13, c: '#b8c1e3' });
 if (!q) return;
 var bx = m.X(q.x), by = taglia(m.Y(q.U)), rb = (s2 ? 7 : 8) + 4 * Math.cbrt(p.m); S.car0.bx = bx; S.car0.by = by; S.car0.rb = rb;
 if (st.vedi.traccia && st.t > 0) F.traccia(S, function (t) { return [m.X(M.moto(t)[0]), yb - rb - 2]; }, st.t, F.passoTraccia(M.periodo && M.periodo < 1e3 ? Math.min(M.periodo, st.T) : st.T), { linea: false, col: 'rgba(77,212,255,.55)', r: 3 });
 S.riga(bx, by, bx, m.Y(p.E), F.E.K, 6); if (q.K > 0.02 * p.U0) S.scrivi('K', bx + 10, (by + m.Y(p.E)) / 2, { b: 'middle', d: 14, p: 700, c: F.E.K, f: 'rgba(9,13,30,.84)' });
 S.riga(bx, by, bx, yb, 'rgba(77,212,255,.5)', 1.3, [3, 4]);
 if (st.vedi.pend) { var t0 = 46, pm = -q.F * m.ky / m.kx, l = Math.hypot(1, pm); S.riga(bx - t0 / l, by + t0 * pm / l, bx + t0 / l, by - t0 * pm / l, F.C.forza, 2.4); }
 F.palla(S, bx, by, rb, F.C.uno); F.palla(S, bx, yb - rb - 2, rb, F.C.uno);
 var Fm = 0; for (i = 0; i <= 60; i++) { var zz = I[0] + (Math.min(I[1], Pt.a) - I[0]) * i / 60; Fm = Math.max(Fm, Math.abs(Pt.F(zz))); } var vm = Math.sqrt(2 * (p.E + p.U0) / p.m), lu = s2 ? 60 : 105;
 if (st.vedi.vel && vm > 0) F.vettore(S, bx, yb - rb - 2, q.v / vm * lu, 0, 'v', F.C.v); if (st.vedi.forza && Fm > 0) F.vettore(S, bx, yb - rb - 2 + (s2 ? 0 : 0), q.F / Fm * lu, 0, 'F', F.C.forza, { lato: q.F * q.v > 0 ? -1 : 0 });
 // colonna dell'energia, sulla stessa scala del grafico
 var cx = s2 ? 336 : 748, cw = s2 ? 18 : 30; S.riga(cx - 6, m.Y(0), cx + cw * 2 + 14, m.Y(0), 'rgba(190,205,255,.55)', 1.3); x.save(); x.fillStyle = F.E.U; var u0 = m.Y(0), u1 = taglia(m.Y(q.U)); x.fillRect(cx, Math.min(u0, u1), cw, Math.abs(u1 - u0)); x.fillStyle = F.E.K; x.fillRect(cx + cw + 6, m.Y(p.E), cw, Math.max(0, u1 - m.Y(p.E))); x.strokeStyle = 'rgba(255,255,255,.4)'; x.strokeRect(cx, Math.min(u0, u1), cw, Math.abs(u1 - u0)); x.strokeRect(cx + cw + 6, m.Y(p.E), cw, Math.max(0, u1 - m.Y(p.E))); x.restore();
 S.scrivi('U', cx + cw / 2, yf + S.dim(14) + 2, { a: 'center', d: 14, p: 700, c: '#c3b8ff' }); S.scrivi('K', cx + cw * 1.5 + 6, yf + S.dim(14) + 2, { a: 'center', d: 14, p: 700, c: F.E.K });
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(5, 'energia', [
 { id: 'b5-Q14', nome: 'equilibri di U = x⁴ − 2x²', par: { pot: 'doppia', U0: 1, a: 1, m: 1, E: -0.5, lato: 'sx', pozzo: 1 }, nota: 'È la doppia buca con U₀ = 1 J e a = 1 m. In x = ±1 m la curva ha un minimo, in x = 0 un massimo. Con E = −0,5 J il corpo resta in una sola buca.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'energia', nome: 'Grafico dell’energia potenziale con il corpo che si muove', file: 'energia-potenziale',
  intro: 'Trascina la riga gialla dell’energia, oppure prendi il corpo e lascialo fermo dove vuoi. Tra la curva e la riga c’è l’energia cinetica: dove la curva supera la riga il corpo non può arrivare.',
  par: { pot: 'doppia', U0: 4, a: 1, m: 1, E: -2, lato: 'sx', pozzo: 1 }, larga: [860, 490], stretta: [390, 330],
  modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna, rifai: ['pot'],
  vincola: function (p, k) { if (k === 'pot') { p.lato = 'sx'; p.pozzo = 1; if (p.E < -p.U0) p.E = -p.U0 / 2; } },
  compiti: COMPITI,
  vedi: [['forza', 'Forza F = −dU/dx'], ['vel', 'Velocità'], ['pend', 'Pendenza della curva'], ['eq', 'Nomi degli equilibri'], ['traccia', 'Traccia del moto']],
  comandi: function (C) {
   return [C.gruppo('Energia e buca', [C.menu('pot', { nome: 'potenziale', opzioni: [['doppia', 'doppia buca, U₀((x/a)⁴ − 2(x/a)²)'], ['morse', 'buca di Morse, U₀((1 − e⁻⁽ˣ⁻¹⁾ᐟᵃ)² − 1)']] }),
    C.cur('E', { nome: 'energia E', min: -10, max: 20, passo: 0.05, unita: 'J', dec: 2 }), C.cur('U0', { nome: 'profondità U₀', min: 0.5, max: 10, passo: 0.1, unita: 'J', dec: 1 }),
    C.cur('a', { nome: 'larghezza a', min: 0.2, max: 1.5, passo: 0.05, unita: 'm', dec: 2 }), C.cur('m', { nome: 'massa m', min: 0.1, max: 2, passo: 0.1, unita: 'kg', dec: 1 })])];
  },
  maniglie: function (S, st, A) {
   var z = S.car0, p = st.p; if (!z) return []; var m = z.m, R = z.R; function tieni() { st.tieni = z.top; } function molla() { st.tieni = null; }
   var H = [A.man({ par: 'E', nome: 'energia E', x: R.a + (S.stretta ? 14 : 18), y: Math.max(R.b + 12, m.Y(p.E)), verso: 'y', inizio: tieni, fine: molla, val: function (x, y) { return Math.min(z.top * 0.97, m.y(y)); }, passo: 0.05, min: -10, max: 20, unita: 'J', dec: 2 }),
    { id: 'fondo', par: ['U0', 'a'], nome: 'fondo della buca', x: m.X(p.pot === 'doppia' ? p.a : 1), y: m.Y(-p.U0), verso: p.pot === 'doppia' ? 'xy' : 'y', segno: 9, inizio: function () { tieni(); st.m0 = m; }, fine: molla,
     muovi: function (x, y, dx, dy) { if (p.pot === 'doppia') A.imposta('a', F._core.alPasso(p.a + dx / m.kx, { min: 0.2, max: 1.5 })); A.imposta('U0', F._core.alPasso(p.U0 + dy / m.ky, { min: 0.5, max: 10 })); },
     passo: function (dx, dy, gr) { if (dx && p.pot === 'doppia') A.imposta('a', F._core.alPasso(p.a + dx * 0.05 * (gr ? 4 : 1), { passo: 0.05, min: 0.2, max: 1.5 })); if (dy) A.imposta('U0', F._core.alPasso(p.U0 + dy * 0.1 * (gr ? 5 : 1), { passo: 0.1, min: 0.5, max: 10 })); }, valore: function () { return 'U₀ = ' + n3(p.U0) + ' J, a = ' + n3(p.a) + ' m'; } }];
   if (z.bx !== undefined && st.M.I) H.unshift({ id: 'corpo', par: 'E', nome: 'corpo', x: z.bx, y: z.by, r: z.rb + 7, segno: 0, inizio: tieni, fine: molla,
    muovi: function (x) { posa(m.x(x)); }, passo: function (dx, dy, gr) { posa(stato(p, st.M, st.t).x + dx * 0.02 * (gr ? 5 : 1)); }, valore: function () { var q = st.M.I ? stato(p, st.M, st.t) : null; return q ? 'x = ' + n3(q.x) + ' m, lasciato fermo' : 'energia troppo bassa: non può stare da nessuna parte'; } });
   function posa(x) { var Pt = st.M.Pt, q; x = F.lim(x, Pt.da * (p.pot === 'doppia' ? 0.92 : 1), Pt.a * 0.95); if (Pt.U(x) > z.top * 0.95) return; q = fermoIn(p, x); if (q.E > 20) return; A.metti(q); }
   return H;
  },
  letture: [{ id: 'x', nome: 'posizione x', unita: 'm', t: false }, { id: 'v', nome: 'velocità', unita: 'm/s', t: false }, { id: 'K', nome: 'K = E − U', unita: 'J', t: false }, { id: 'U', nome: 'U(x)', unita: 'J', t: false }, { id: 'F', nome: 'forza', unita: 'N', t: false }],
  valori: function (st) { var q = stato(st.p, st.M, st.t); return q ? { x: F.dec(q.x, 3), v: n3(q.v), K: n3(q.K), U: n3(q.U), F: n3(q.F) } : { x: '–', v: '–', K: '–', U: '–', F: '–' }; },
  grandezze: [{ id: 'vm', nome: 'velocità più grande', unita: 'm/s', num: function (st) { return st.M.I ? Math.sqrt(2 * (st.p.E + st.p.U0) / st.p.m) : NaN; } }, { id: 'Km', nome: 'energia cinetica più grande', unita: 'J', num: function (st) { return st.M.I ? st.p.E + st.p.U0 : NaN; } },
   { id: 'i0', nome: 'punto d’inversione a sinistra', unita: 'm', num: function (st) { return st.M.I ? st.M.I[0] : NaN; } }, { id: 'i1', nome: 'punto d’inversione a destra', unita: 'm', num: function (st) { return st.M.I && isFinite(st.M.I[1]) ? st.M.I[1] : NaN; } }, { id: 'w', nome: 'ω delle piccole oscillazioni', unita: 'rad/s', num: function (st) { return st.M.w; } }, { id: 'T', nome: 'periodo vero', unita: 's', num: function (st) { return st.M.periodo || NaN; } }], dipende: [['m', 'vm']],
  leggi: function (p) {
   var due = p.pot === 'doppia', R = '√(1 + E/U₀)', giu = p.E < 0, sin = giu && p.pozzo < 0, fuori = 'a √(1 + ' + R + ')', dentro = 'a √(1 − ' + R + ')', morse = 'con $x₀ = 1$ m, dove $U$ è più bassa';
   return { vm: 'v = √(2 (E + U₀)/m); dove $U$ è più bassa e vale $−U₀$', Km: 'K = E + U₀', w: 'ω = √(' + (due ? 8 : 2) + ' U₀/(m a²))', T: '; Per il periodo non c’è una formula semplice: il laboratorio somma tanti tratti brevissimi.',
    i0: due ? 'x = ' + (giu && !sin ? dentro + '; resta nella buca di destra: $E < 0$' : '−' + fuori + (sin || p.pozzo < 0 ? '' : '; passa da una buca all’altra: $E ≥ 0$')) : 'x = x₀ − a ln(1 + ' + R + '); ' + morse,
    i1: due ? 'x = ' + (sin ? '−' + dentro + '; resta nella buca di sinistra: $E < 0$' : fuori + (p.pozzo < 0 ? '; passa da una buca all’altra: $E ≥ 0$' : '')) : 'x = x₀ − a ln(1 − ' + R + '); ' + morse };
  },
  conti: function (st) {
   var p = st.p, M = st.M, I = M.I, d = p.pot === 'doppia'; return [
    ['si può arrivare', !I ? 'E < U_min = ' + n3(-p.U0) + ' J: nessun punto è permesso' : 'dove U(x) ≤ E: da <b>' + n3(I[0]) + ' m</b> a <b>' + (isFinite(I[1]) ? n3(I[1]) + ' m' : '∞</b>, il corpo se ne va<b>') + '</b>' + (d && p.E < 0 ? ' (oppure nell’altra buca)' : '')],
    ['equilibri', M.Pt.eq.map(function (e) { return 'x = ' + n3(e.x) + ' m ' + (e.stabile ? 'stabile' : 'instabile'); }).join(', ') + ': dU/dx = 0'],
    I ? ['v nel minimo', '√(2(E − U_min)/m) = <b>' + n3(Math.sqrt(2 * (p.E + p.U0) / p.m)) + ' m/s</b>'] : null,
    ['piccole oscillazioni', 'U″ = ' + (d ? '8U₀/a²' : '2U₀/a²') + ' = ' + n3(M.Pt.k) + ' N/m ⇒ ω = √(U″/m) = <b>' + n3(M.w) + ' rad/s</b>, T = ' + n3(M.T0) + ' s'],
    M.periodo ? ['periodo vero', '<b>' + n3(M.periodo) + ' s</b> con questa energia' + (Math.abs(M.periodo / M.T0 - 1) < 0.02 ? ': quasi quello delle piccole oscillazioni' : ', cioè ' + n3(M.periodo / M.T0) + ' volte quello delle piccole oscillazioni')] : null];
  },
  grafici: [{ titolo: 'Posizione nel tempo', nome: 'posizione x in funzione del tempo', alto: 160,
   dati: function (st) { var M = st.M, P = []; if (M.moto) for (var i = 0; i <= 300; i++) P.push([M.T * i / 300, M.moto(M.T * i / 300)[0]]); return { x: { nome: 't', unita: 's', min: 0, max: M.T || 1 }, y: { nome: 'x', unita: 'm', daZero: false }, serie: [{ id: 'x', nome: 'posizione', colore: F.C.uno, punti: P }], segni: M.Pt.eq.filter(function (e) { return e.stabile; }).map(function (e) { return { y: e.x, colore: '#3ccf8e' }; }) }; },
   istante: function (st) { var q = stato(st.p, st.M, st.t); return { punti: q && st.T ? [{ x: st.t, y: q.x, colore: '#fff' }] : [] }; } }],
  descrivi: function (st) { var p = st.p, M = st.M, q = stato(p, M, st.t); return (p.pot === 'doppia' ? 'Doppia buca' : 'Buca di Morse') + ' profonda ' + n3(p.U0) + ' J, energia ' + n3(p.E) + ' J. ' + (q ? 'Il corpo è in x = ' + n3(q.x) + ' m, velocità ' + n3(q.v) + ' m/s, forza ' + n3(q.F) + ' N; può stare tra ' + n3(M.I[0]) + ' m e ' + (isFinite(M.I[1]) ? n3(M.I[1]) + ' m.' : 'l’infinito.') : 'Energia sotto il minimo: moto impossibile.'); },
  domande: [['einv', 'punto d’inversione'], ['eomega', 'piccole oscillazioni'], ['evel', 'velocità nel minimo']], genera: function (t) { return K5().genEnergia(t); },
  daDomanda: function (e, p) { for (var k in e.par) p[k] = e.par[k]; p.lato = 'sx'; p.pozzo = 1; return p; },
  momento: function (e, st) { var M = st.M; return e.tipo === 'einv' ? M.periodo / 2 : e.tipo === 'evel' ? passa(M, M.Pt.xmin) : null; },
  sfide: function (A, st) {
   return [
    { nome: 'Da una buca all’altra', testo: 'Dai al corpo l’energia più piccola possibile che gli basta per passare nell’altra buca (margine 0,3 J).', prepara: A.sfida({ E: -2 }, { fissi: ['pot', 'U0', 'a', 'm'] }),
     verifica: function () { var E = st.p.E; return { ok: E > 0 && E <= 0.3, testo: E <= 0 ? 'Con E = ' + n3(E) + ' J la collina in mezzo è ' + (E === 0 ? 'alta esattamente quanto E: ci arriverebbe solo in un tempo infinito.' : 'più alta: resta nella sua buca.') : E > 0.3 ? 'Passa, ma con energia in più.' : 'Passa a fatica: in cima alla collina va pianissimo.' }; },
     aiuto: 'Guarda quanto vale U in cima alla collina, in x = 0.', mostra: function () { A.metti({ E: 0.1 }, { via: true }); }, spiega: 'In x = 0 U vale 0: basta E appena maggiore di 0.' },
    { nome: 'Fermati a 1,30 m', testo: 'Regola l’energia perché il corpo, nella buca di destra, arrivi al massimo a x = 1,30 m (errore 5 mm).', prepara: A.sfida({ E: -3.5 }, { fissi: ['pot', 'U0', 'a', 'm'] }),
     verifica: function () { var I = st.M.I; return { ok: !!I && Math.abs(I[1] - 1.3) <= 0.005, testo: I ? 'Adesso arriva a ' + g.Lab.dec(I[1], 3) + ' m.' : 'Adesso non può muoversi.' }; },
     aiuto: 'Nel punto più lontano la velocità è zero: E = U(1,30 m).', mostra: function () { A.metti({ E: -2.1, lato: 'sx', pozzo: 1 }, { via: true }); }, spiega: 'E = U(1,30) = 4·(1,3⁴ − 2·1,3²) = −2,10 J.' },
    { nome: '3 m/s in fondo', testo: 'Un corpo di 2 kg deve passare per il minimo a 3,00 m/s (errore 1%).', prepara: A.sfida({ m: 2, E: 1 }, { fissi: ['pot', 'U0', 'a', 'm'] }),
     verifica: function () { var v = st.p.E >= -st.p.U0 ? Math.sqrt(2 * (st.p.E + st.p.U0) / st.p.m) : 0; return { ok: Math.abs(v - 3) <= 0.03, testo: 'Nel minimo passa a ' + n3(v) + ' m/s.' }; },
     aiuto: 'Nel minimo U = −U₀ = −4 J. Quanta energia cinetica serve?', mostra: function () { A.metti({ E: 5 }, { via: true }); }, spiega: 'K = ½·2·3² = 9 J ⇒ E = K + U_min = 9 − 4 = 5 J.' },
    { nome: 'Un secondo giusto', testo: 'Nella buca di Morse scegli profondità e larghezza perché le piccole oscillazioni di un corpo di 1 kg durino 1,00 s (errore 2%).', prepara: A.sfida({ pot: 'morse', U0: 2, a: 1, E: -1.8 }, { fissi: ['pot', 'm'] }),
     verifica: function () { var T = st.M.T0; return { ok: Math.abs(T - 1) <= 0.02, testo: 'Ora le piccole oscillazioni durano ' + n3(T) + ' s.' }; },
     aiuto: 'Serve U″ = m(2π/T)² = 39,5 N/m, e per Morse U″ = 2U₀/a².', mostra: function () { A.metti({ U0: 5, a: 0.5, E: -4.9 }, { via: true }); }, spiega: 'Per esempio U₀ = 5 J e a = 0,5 m: U″ = 2·5/0,25 = 40 N/m, T = 0,99 s. Contano solo insieme, come U₀/a².' }];
  }
 });
}
g.FisLab5 = g.FisLab5 || {}; g.FisLab5.energia = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, tratto: tratto, fermoIn: fermoIn } };
if (typeof module !== 'undefined') module.exports = g.FisLab5.energia;
})(typeof window !== 'undefined' ? window : globalThis);
