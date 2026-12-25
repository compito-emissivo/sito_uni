/* Fisica · Blocco 4 · Perlina su una guida circolare che ruota attorno al diametro verticale. A sinistra il piano della guida, che ruota con lei
 * (la perlina si prende e si lascia dove si vuole); a destra la guida vista da fuori e gli equilibri al variare di ω. Equilibri e forza tangente
 * da anello (atlante.js); qui il moto e la reazione della guida. Test: tests/lab_fisica_b4_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), N = g.FisNum || (typeof require !== 'undefined' ? require('../core/num.js') : null), U = g.FisUI || (typeof require !== 'undefined' ? require('../core/ui.js') : null), PI = Math.PI, GR = 9.81, RAD = PI / 180;
function K4() { return (g.AtlasFisB4 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }

function modello(p) {
 var An = K4().anello(p), w0 = An.w0, b = p.smorza ? 0.45 * w0 : 0, M = { A: An, w0: w0, b: b, T: 0, moto: null }, a0 = p.th0 * RAD;
 M.lato = An.eq.length > 2 ? An.eq[2].th : null;
 if (Math.abs(An.ft(a0)) < 1e-9 * GR || Math.abs(p.th0) >= 180) return M; // già in equilibrio (anche instabile)
 M.T = 5 * 2 * PI / w0; var S = N.rk4(function (t, y) { return [y[1], An.ft(y[0]) / p.R - b * y[1]]; }, [a0, 0], 0, M.T, 5000); M.moto = U.interpola(S.t, S.y); return M;
}
/* per unità di massa: N verso il centro (nel piano della guida), centrifuga orizzontale, forza tangente (> 0 verso θ crescente), energia nel riferimento che ruota */
function stato(p, M, t) {
 var y = M.moto ? M.moto(t) : [p.th0 * RAD, 0], s = Math.sin(y[0]), c = Math.cos(y[0]), r = p.R * s;
 return { th: y[0], om: y[1], v: p.R * y[1], r: r, cf: p.w * p.w * r, N: GR * c + p.w * p.w * p.R * s * s + p.R * y[1] * y[1], ft: M.A.ft(y[0]), U: energia(p, y[0]), K: 0.5 * p.R * p.R * y[1] * y[1] };
}
function energia(p, th) { var s = Math.sin(th); return -GR * p.R * Math.cos(th) - 0.5 * p.w * p.w * p.R * p.R * s * s; } // potenziale efficace per unità di massa

function disegna(S, st) {
 var p = st.p, M = st.M, q = stato(p, M, st.t), s2 = S.stretta, x = S.x, cx = s2 ? 134 : 234, cy = s2 ? 158 : 268, r = s2 ? 98 : 180, X = cx + r * Math.sin(q.th), Y = cy + r * Math.cos(q.th), cop = st.cop, i, tipo = st.ex && st.ex.tipo;
 // guida nel suo piano, con l'asse
 S.riga(cx, cy - r - (s2 ? 34 : 52), cx, cy + r + (s2 ? 30 : 46), 'rgba(255,255,255,.55)', 1.6, [12, 5, 3, 5]);
 x.save(); x.strokeStyle = 'rgba(8,12,28,.9)'; x.lineWidth = s2 ? 9 : 12; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); var gr = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r); gr.addColorStop(0, '#dfe8ff'); gr.addColorStop(0.5, '#8296d6'); gr.addColorStop(1, '#c9d5ff'); x.strokeStyle = gr; x.lineWidth = s2 ? 5 : 7; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); x.restore();
 S.riga(cx, cy, X, Y, 'rgba(223,231,255,.55)', 1.4, [5, 5]); if (Math.abs(q.th) > 0.05) F.angolo(S, cx, cy, s2 ? 28 : 46, -PI / 2, -PI / 2 + q.th, ''); if (!cop) S.scrivi('θ', cx + (s2 ? 40 : 64) * Math.sin(q.th / 2), cy + (s2 ? 40 : 64) * Math.cos(q.th / 2), { a: 'center', b: 'middle', d: 15, p: 700 });
 S.scrivi('R = ' + n3(p.R) + ' m', cx + (s2 ? 6 : 10), cy - (s2 ? 8 : 12), { d: 13, c: '#b8c1e3' });
 // equilibri sulla guida
 if (!cop && st.vedi.eq) M.A.eq.forEach(function (e) { var ex = cx + r * Math.sin(e.th), ey = cy + r * Math.cos(e.th), c = e.stabile ? '#3ccf8e' : '#ff9a3c', l = s2 ? 20 : 30; x.save(); x.strokeStyle = c; x.lineWidth = 2.4; if (!e.stabile) x.setLineDash([4, 4]); x.beginPath(); x.arc(ex, ey, s2 ? 12 : 16, 0, 7); x.stroke(); x.restore(); var sen = Math.sin(e.th), dentro = s2 && sen < -0.2, sotto = Math.abs(sen) <= 0.2 && !e.th, dx = sen > 0.2 || dentro ? l : sen < -0.2 ? -l : (s2 ? 18 : 24) * (sotto && q.th >= 0 ? -1 : 1); S.scrivi(e.stabile ? 'stabile' : 'instabile', ex + dx, ey + (Math.abs(sen) > 0.2 ? 0 : e.th ? -(s2 ? 16 : 20) : s2 ? 20 : 28), { a: dx < 0 ? 'right' : 'left', b: 'middle', d: 12.5, p: 600, c: c }); });
 if (!cop && st.vedi.traccia && st.t > 0) F.traccia(S, function (t) { var w = M.moto(t)[0]; return [cx + r * Math.sin(w), cy + r * Math.cos(w)]; }, st.t, F.passoTraccia(2 * PI / M.w0), { linea: false, col: 'rgba(255,210,74,.7)', r: 3 });
 var rb = s2 ? 10 : 15; F.palla(S, X, Y, rb, F.C.uno); S.car0 = { cx: cx, cy: cy, X: X, Y: Y, rb: rb };
 if (!cop && st.vedi.forze) {
  var top = Math.max(GR, Math.abs(q.cf), Math.abs(q.N)), kf = Math.min((s2 ? 31 : 78) / GR, (s2 ? 74 : 122) / top); F.vettore(S, X, Y, 0, -GR * kf, 'mg', F.C.peso); F.vettore(S, X, Y, q.cf * kf, 0, 'mω²r', '#ff8fa8', { tratto: [6, 4], sp: 2.8, d: 13 }); F.vettore(S, X, Y, -Math.sin(q.th) * q.N * kf, Math.cos(q.th) * q.N * kf, 'N', F.C.normale);
  if (Math.abs(q.ft) * kf > 3) F.vettore(S, X, Y, Math.cos(q.th) * q.ft * kf, Math.sin(q.th) * q.ft * kf, 'somma', F.C.ris, { sp: 4, d: 13, lato: q.ft > 0 ? -0.7 : 0.7 });
 }
 // la guida vista da fuori, un po' dall'alto
 var ax = s2 ? 314 : 682, ay = s2 ? 74 : 116, ar = s2 ? 48 : 84, phi = p.w * st.t, inc = 0.26, B; function P(th, f) { var h = Math.sin(th); return [ax + ar * h * Math.cos(f), ay + ar * Math.cos(th) * Math.cos(inc) + ar * h * Math.sin(f) * Math.sin(inc)]; }
 S.riga(ax, ay - ar - 16, ax, ay + ar + 14, 'rgba(223,231,255,.8)', 3); x.save(); x.lineWidth = 1.3; x.strokeStyle = 'rgba(255,210,74,.75)'; x.setLineDash([4, 4]); x.beginPath(); for (i = 0; i <= 60; i++) { B = P(q.th, i * PI / 30); if (i) x.lineTo(B[0], B[1]); else x.moveTo(B[0], B[1]); } x.stroke(); x.setLineDash([]);
 [Math.sin(phi) > 0 ? -1 : 1, Math.sin(phi) > 0 ? 1 : -1].forEach(function (lato, j) { x.strokeStyle = j ? '#dfe8ff' : '#5f70ab'; x.lineWidth = s2 ? 3 : 4.5; x.beginPath(); for (i = 0; i <= 50; i++) { B = P(lato * PI * i / 50, phi); if (i) x.lineTo(B[0], B[1]); else x.moveTo(B[0], B[1]); } x.stroke(); }); x.restore(); B = P(q.th, phi); F.palla(S, B[0], B[1], s2 ? 5 : 8, F.C.uno);
 var gx = ax + ar * 0.42, gy = ay - ar - 9; x.save(); x.strokeStyle = F.C.v; x.lineWidth = 2.2; x.beginPath(); x.ellipse(ax, gy, ar * 0.42, 6, 0, -0.2, PI * 1.25); x.stroke(); x.restore(); S.scrivi(cop && tipo === 'acrit' ? 'ω = ?' : 'ω = ' + n3(p.w) + ' rad/s', s2 ? S.x1 - 8 : gx + 14, s2 ? ay + ar + 30 : gy + 2, { d: 14, p: 700, c: F.C.v, a: s2 ? 'right' : 'left' });
 // equilibri al variare di ω
 var R = s2 ? { a: 46, b: 320, w: 326, h: 144 } : { a: 556, b: 262, w: 284, h: 210 }, wm = st.tieni || Math.max(3 * M.w0, p.w * 1.15), m = F.mappa({ a: R.a, b: R.b, w: R.w, h: R.h, x0: 0, x1: wm, y0: -95, y1: 95, uguale: false }); S.car0.R = R; S.car0.m = m; S.car0.wm = wm;
 S.scrivi('dove sta in equilibrio, al variare di ω', s2 ? R.a + R.w : R.a, R.b - (s2 ? 7 : 10), { d: 13, c: '#dfe7ff', p: 600, a: s2 ? 'right' : 'left' }); x.save(); x.fillStyle = 'rgba(12,18,40,.7)'; x.fillRect(R.a, R.b, R.w, R.h); x.restore(); [-90, -45, 0, 45, 90].forEach(function (a) { S.riga(R.a, m.Y(a), R.a + R.w, m.Y(a), 'rgba(120,145,215,.2)', 1); S.scrivi(g.Lab.dec(a, 0) + '°', R.a - 7, m.Y(a), { a: 'right', b: 'middle', d: 12, c: '#b8c1e3' }); });
 S.riga(R.a, R.b, R.a, R.b + R.h, '#9db0ee', 1.5); S.riga(R.a, R.b + R.h, R.a + R.w, R.b + R.h, '#9db0ee', 1.5); S.scrivi('ω (rad/s)', R.a + R.w, R.b + R.h + (s2 ? 30 : 34), { a: 'right', d: 12.5, c: F.C.v }); if (cop) { S.scrivi('?', R.a + R.w / 2, m.Y(0), { a: 'center', b: 'middle', d: 22, p: 700, c: '#b8c1e3' }); return; }
 var pw = g.Lab.passoComodo(wm, 6); for (i = 0; i * pw <= wm; i++) S.scrivi(g.Lab.dec(i * pw, F.dp(pw)), m.X(i * pw), R.b + R.h + (s2 ? 14 : 17), { a: 'center', d: 12, c: '#b8c1e3' });
 S.riga(m.X(0), m.Y(0), m.X(M.w0), m.Y(0), '#3ccf8e', 3.6); S.riga(m.X(M.w0), m.Y(0), m.X(wm), m.Y(0), '#ff9a3c', 2.6, [6, 5]); [1, -1].forEach(function (s) { x.save(); x.strokeStyle = '#3ccf8e'; x.lineWidth = 3.6; x.beginPath(); for (i = 0; i <= 80; i++) { var w = M.w0 + (wm - M.w0) * Math.pow(i / 80, 2), a = s * Math.acos(Math.min(1, GR / (w * w * p.R))) / RAD; if (i) x.lineTo(m.X(w), m.Y(a)); else x.moveTo(m.X(w), m.Y(a)); } x.stroke(); x.restore(); });
 S.riga(m.X(M.w0), R.b, m.X(M.w0), R.b + R.h, 'rgba(255,255,255,.45)', 1.2, [3, 4]); S.scrivi('ω₀ = ' + n3(M.w0), m.X(M.w0) + 5, R.b + S.dim(12) + 2, { d: 12, c: '#dfe7ff' });
 S.riga(m.X(p.w), R.b, m.X(p.w), R.b + R.h, F.C.v, 2); var g1 = q.th / RAD; if (Math.abs(g1) <= 95) F.palla(S, m.X(p.w), m.Y(g1), s2 ? 6 : 8, F.C.uno);
 var fermo = !st.T, su = M.A.eq.filter(function (e) { return Math.abs(e.th - Math.abs(q.th)) < 1e-6; })[0]; if (fermo && su) F.stato(S, su.stabile ? 'equilibrio stabile: resta qui' : 'equilibrio instabile: basta un soffio', su.stabile ? '#8df0c0' : '#ffb56b', { x: s2 ? 10 : 16, y: s2 ? 26 : 32 }); else F.stato(S, p.w > M.w0 ? 'ω > ω₀: il fondo non è più stabile' : 'ω < ω₀: torna verso il fondo', '#dfe7ff', { x: s2 ? 10 : 16, y: s2 ? 26 : 32 });
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(4, 'anello', [
 { id: 'ex-A1-2526-1a', nome: 'posizioni di equilibrio', par: { R: 0.4, w: 7, th0: 90 }, nota: 'Il testo è a lettere; qui R = 0,4 m e ω = 7 rad/s, più di √(g/R) = 4,95 rad/s: equilibri a θ = 0, 180° e ±60,0°, con cos θ = g/(ω²R).' },
 { id: 'ex-A1-2526-1b', nome: 'quali equilibri sono stabili', par: { R: 0.4, w: 4, th0: 35 }, nota: 'Con ω = 4 rad/s < √(g/R) = 4,95 rad/s c’è solo il fondo, stabile. Alza ω e riprova: il fondo diventa instabile.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'anello', nome: 'Perlina su una guida circolare che ruota', file: 'guida-rotante',
  intro: 'Prendi la perlina, lasciala con ▶ e guarda dove torna. Poi sposta ω nel grafico: oltre ω₀ = √(g/R) il fondo diventa instabile e nascono due equilibri ai lati.',
  par: { R: 0.4, w: 7, th0: 20, smorza: false }, larga: [860, 530], stretta: [390, 498], quota: 0.56,
  modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna,
  compiti: COMPITI,
  vedi: [['forze', 'Forze nel piano che ruota'], ['eq', 'Punti di equilibrio'], ['traccia', 'Traccia del moto']],
  comandi: function (C) {
   return [C.gruppo('Guida e perlina', [C.cur('w', { nome: 'rotazione ω', min: 0, max: 35, passo: 0.01, unita: 'rad/s', dec: 2 }), C.cur('R', { nome: 'raggio R', min: 0.1, max: 2, passo: 0.01, unita: 'm', dec: 2 }), C.cur('th0', { nome: 'parte da θ₀', min: -180, max: 180, passo: 0.5, unita: '°', dec: 1 }),
    C.int('smorza', { nome: 'Un po’ di attrito nell’aria: si vede dove si ferma' })])];
  },
  maniglie: function (S, st, A) {
   var z = S.car0, p = st.p; if (!z || !z.m) return [];
   return [A.man({ par: 'th0', nome: 'perlina, angolo dal basso', x: z.X, y: z.Y, r: z.rb + 8, segno: 0, val: function (x, y) { return Math.atan2(x - z.cx, y - z.cy) / RAD; }, passo: 0.5, min: -180, max: 180, unita: '°', dec: 1 }),
    A.man({ par: 'w', nome: 'velocità angolare ω', x: z.m.X(p.w), y: z.R.b + z.R.h, verso: 'x', segno: 9, inizio: function () { st.tieni = z.wm; }, fine: function () { st.tieni = null; }, val: function (x) { return z.m.x(x); }, passo: 0.01, min: 0, max: 35, unita: 'rad/s', dec: 2 })];
  },
  letture: [{ id: 'th', nome: 'θ dal basso', unita: '°', t: false }, { id: 'w0', nome: 'ω₀ = √(g/R)', unita: 'rad/s' }, { id: 'eq', nome: 'equilibrio stabile', um: '°' }, { id: 'N', nome: 'N rispetto a mg', t: false }, { id: 'ft', nome: 'forza tangente', unita: 'N/kg', t: false }],
  valori: function (st) { var M = st.M, q = stato(st.p, M, st.t); return { th: F.dec(q.th / RAD, 1), w0: n3(M.w0), eq: M.lato === null ? '0° (il fondo)' : '±' + n3(M.lato / RAD) + '°', N: n3(q.N / GR) + ' mg', ft: n3(q.ft) }; },
  grandezze: [{ id: 'Ne', nome: 'N nell’equilibrio', unita: 'mg', num: function (st) { return st.M.lato === null ? 1 : 1 / Math.cos(st.M.lato); } }], dipende: [['w', 'eq']],
  leggi: function (p, M) { var giu = M.lato === null, n = giu ? '; resta in fondo: $ω ≤ ω₀$' : '; di lato: $ω > ω₀$'; return { w0: 'ω₀ = √(g/R)', eq: (giu ? 'θ = 0' : 'cos θ = g/(ω² R)') + n, Ne: 'N/(m g) = ' + (giu ? '1' : 'ω² R/g') + n }; },
  conti: function (st) {
   var p = st.p, M = st.M, q = stato(p, M, 0), k = p.w * p.w * p.R; return [
    ['forza tangente', '−m sin θ (g − ω²R cos θ): qui sotto g = 9,81 e ω²R = <b>' + n3(k) + ' m/s²</b>'],
    ['equilibri', 'si annulla per sin θ = 0 (fondo e cima)' + (M.lato === null ? '; cos θ = g/(ω²R)' + (k > 0 ? ' = ' + n3(GR / k) + ' > 1' : '') + ' non ha soluzione' : ' e per cos θ = g/(ω²R) = ' + n3(GR / k) + ' ⇒ θ = <b>±' + n3(M.lato / RAD) + '°</b>')],
    ['il fondo', 'vicino a θ = 0 la forza è −m(g − ω²R)θ: ' + (p.w < M.w0 ? 'riporta indietro, <b>stabile</b>' : 'allontana, <b>instabile</b>') + '. Il cambio è a ω₀ = √(g/R) = <b>' + n3(M.w0) + ' rad/s</b>'],
    M.lato !== null ? ['attorno al lato', 'oscilla con pulsazione ω sin θ = <b>' + n3(p.w * Math.sin(M.lato)) + ' rad/s</b>, se si sposta poco'] : ['attorno al fondo', p.w < M.w0 ? 'oscilla con pulsazione √(g/R − ω²) = <b>' + n3(Math.sqrt(M.w0 * M.w0 - p.w * p.w)) + ' rad/s</b>, se si sposta poco' : 'proprio al limite'],
    ['reazione N', 'g cos θ + ω²R sin²θ + v²/R: alla partenza ' + n3(q.N) + ' N per ogni kg']];
  },
  grafici: [{ titolo: 'Angolo nel tempo', nome: 'angolo dal basso in funzione del tempo', alto: 150,
   dati: function (st) { var M = st.M, T = M.T || 1; return { x: { nome: 't', unita: 's', min: 0, max: T }, y: { nome: 'θ', unita: '°' }, serie: [{ id: 'th', nome: 'θ', colore: F.C.uno, f: function (t) { return stato(st.p, M, Math.min(t, M.T)).th / RAD; } }], segni: M.A.eq.filter(function (e) { return e.stabile; }).map(function (e) { return { y: e.th / RAD, nome: 'stabile', colore: '#3ccf8e' }; }) }; },
   istante: function (st) { return { punti: [{ x: st.t, y: stato(st.p, st.M, st.t).th / RAD, colore: '#fff' }] }; } },
   { titolo: 'Energia nel riferimento che ruota: gli equilibri stabili sono i minimi', nome: 'energia potenziale efficace in funzione dell’angolo', alto: 160,
    dati: function (st) { var p = st.p; return { x: { nome: 'θ', unita: '°', min: -180, max: 180 }, y: { nome: 'U/m', unita: 'J/kg', daZero: false }, serie: [{ id: 'u', nome: 'peso e centrifuga', colore: '#b4a6ff', f: function (a) { return energia(p, a * RAD); } }], segni: st.T && !p.smorza ? [{ y: energia(p, p.th0 * RAD), nome: 'energia', colore: F.C.v }] : [] }; },
    istante: function (st) { var q = stato(st.p, st.M, st.t); return { punti: [{ x: q.th / RAD, y: q.U, colore: '#fff' }] }; } }],
  descrivi: function (st) { var p = st.p, M = st.M, q = stato(p, M, st.t); return 'Guida di raggio ' + n3(p.R) + ' m che ruota a ' + n3(p.w) + ' rad/s, perlina a ' + g.Lab.dec(q.th / RAD, 1) + '° dal basso. ' + (M.lato === null ? 'Solo il fondo è stabile (ω₀ = ' + n3(M.w0) + ' rad/s).' : 'Equilibri stabili a ±' + n3(M.lato / RAD) + '°, il fondo è instabile (ω₀ = ' + n3(M.w0) + ' rad/s).'); },
  domande: [['acrit', 'ω critica'], ['aeq', 'equilibrio laterale']], genera: function (t) { return K4().genAnello(t); },
  daDomanda: function (e, p) { p.R = e.par.R; p.w = e.tipo === 'aeq' ? e.par.w : 0; p.th0 = e.tipo === 'aeq' ? 0 : 5; return p; },
  svela: function (e, p) { if (e.tipo === 'acrit') { p.w = Math.min(35, Math.ceil(e.atteso * 125) / 100); p.th0 = 3; } else p.th0 = Math.round(Math.min(150, e.atteso + 40)); p.smorza = true; return p; }, // un quarto oltre ω₀ il fondo lascia andare la perlina; per l'equilibrio la si vede fermarsi
  sfide: function (A, st) {
   function lato() { return st.M.lato === null ? null : st.M.lato / RAD; }
   return [
    { nome: 'Equilibrio a 60°', testo: 'Guida di 50 cm: scegli ω perché l’equilibrio laterale stia a 60° (errore 0,5°).', prepara: A.sfida({ R: 0.5, w: 3, th0: 20 }, { fissi: ['R'] }),
     verifica: function () { var a = lato(); return { ok: a !== null && Math.abs(a - 60) <= 0.5, testo: a === null ? 'Con ω sotto ' + n3(st.M.w0) + ' rad/s c’è solo il fondo.' : 'Adesso è a ' + n3(a) + '°.' }; },
     aiuto: 'cos 60° = g/(ω²R).', mostra: function () { A.metti({ w: 6.26, th0: 20, smorza: true }, { via: true }); }, spiega: 'ω = √(g/(R cos 60°)) = √(9,81/0,25) = 6,26 rad/s.' },
    { nome: 'Appoggiala dove non si muove', testo: 'Guida di 60 cm che ruota a 6 rad/s: metti la perlina in un punto in cui resta ferma, che non sia né il fondo né la cima (errore 1°).', prepara: A.sfida({ R: 0.6, w: 6, th0: 20 }, { fissi: ['R', 'w', 'smorza'] }),
     verifica: function () { var a = Math.abs(st.p.th0), d = a - lato(); return { ok: Math.abs(d) <= 1, testo: Math.abs(d) <= 1 ? 'Qui peso, centrifuga e reazione si fanno equilibrio.' : a < 1 || a > 179 ? 'Qui sta ferma, ma è un equilibrio instabile.' : 'Lasciata qui parte verso ' + (d > 0 ? 'il basso.' : 'l’alto.') }; },
     aiuto: 'Guarda la freccia bianca: è la somma delle forze lungo la guida.', mostra: function () { A.metti({ th0: 63 }); }, spiega: 'cos θ = 9,81/(36·0,6) = 0,454 ⇒ θ = 63,0°.' },
    { nome: 'Il fondo al limite', testo: 'Con R = 80 cm trova la rotazione più veloce per cui il fondo è ancora stabile (margine 2%).', prepara: A.sfida({ R: 0.8, w: 1.5, th0: 15 }, { fissi: ['R'] }),
     verifica: function () { var w0 = st.M.w0, w = st.p.w; return { ok: w < w0 && w >= 0.98 * w0, testo: w >= w0 ? 'Il fondo è già instabile.' : 'Il fondo è stabile' + (w < 0.98 * w0 ? ', ma si può girare più in fretta.' : ', quasi al limite.') }; },
     aiuto: 'Il limite è quando g − ω²R si annulla.', mostra: function () { A.metti({ w: 3.5 }); }, spiega: 'ω₀ = √(9,81/0,8) = 3,50 rad/s.' },
    { nome: 'La guida giusta', testo: 'La guida gira a 5 rad/s: scegli il raggio perché la perlina stia ferma a 45° (errore 1°).', prepara: A.sfida({ R: 0.3, w: 5, th0: 10 }, { fissi: ['w'] }),
     verifica: function () { var a = lato(); return { ok: a !== null && Math.abs(a - 45) <= 1, testo: a === null ? 'Con questo raggio c’è solo il fondo.' : 'Adesso l’equilibrio è a ' + n3(a) + '°.' }; },
     aiuto: 'R = g/(ω² cos θ).', mostra: function () { A.metti({ R: 0.56, smorza: true }, { via: true }); }, spiega: 'R = 9,81/(25·0,707) = 0,555 m.' }];
  }
 });
}
g.FisLab4 = g.FisLab4 || {}; g.FisLab4.anello = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, energia: energia } };
if (typeof module !== 'undefined') module.exports = g.FisLab4.anello;
})(typeof window !== 'undefined' ? window : globalThis);
