/* Fisica · Blocco 7 · Due corpi legati da un filo su una carrucola con massa (disco pieno), appesi tutti e due oppure uno sul tavolo con attrito.
 * Accelerazione e tensioni da carrucola (atlante.js); qui il moto fino a fine corsa, la rotazione, il lavoro del peso diviso tra i corpi, la
 * carrucola e il calore. Test: tests/lab_fisica_b7_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), GR = 9.81, PI = Math.PI;
function K7() { return (g.AtlasFisB7 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }

function modello(p) { var R = K7().carrucola(p), a = Math.abs(R.a); return { R: R, T: a > 1e-9 ? Math.sqrt(2 * p.h / a) : 0, W: a > 1e-9 ? (p.modo === 'atwood' ? Math.abs(p.m2 - p.m1) : p.m2) * GR * p.h : 0 }; }
/* x: strada fatta da m₂ verso il basso (negativa se sale) */
function stato(p, M, t) {
 var a = M.R.a, x = a * t * t / 2, v = a * t, tav = p.modo === 'tavolo'; return { x: x, v: v, K1: 0.5 * p.m1 * v * v, K2: 0.5 * p.m2 * v * v, Kr: 0.25 * p.M * v * v, Q: tav ? p.mu * p.m1 * GR * x : 0, W: (tav ? p.m2 : p.m2 - p.m1) * GR * x };
}

function disegna(S, st) {
 var p = st.p, M = st.M, R = M.R, q = stato(p, M, st.t), s2 = S.stretta, x = S.x, cop = st.cop, tav = p.modo === 'tavolo', rp = (s2 ? 20 : 34) + (s2 ? 8 : 15) * Math.sqrt(p.M), cx = tav ? (s2 ? 214 : 344) : (s2 ? 104 : 200), cy = s2 ? 82 : 118, k = Math.min(s2 ? 72 : 120, (s2 ? 118 : 170) / p.h), i;
 function l(m) { return (s2 ? 18 : 30) + (s2 ? 11 : 18) * Math.cbrt(m); } var l1 = l(p.m1), l2 = l(p.m2); if (tav) k = Math.min(k, (cx - rp - l1 - (s2 ? 70 : 118)) / p.h); var phi = -q.x * k / rp;
 // attacco e carrucola
 if (tav) {
  var yt = cy - rp + l1 / 2, fine = cx - rp - (s2 ? 6 : 10); F.solido(S, [[S.x0, yt], [fine, yt], [fine, yt + (s2 ? 13 : 20)], [S.x0, yt + (s2 ? 13 : 20)]], { col: '#4a5da3' }); (s2 ? [[S.x0, fine - 16]] : [0.14, 0.72].map(function (f) { return [S.x0 + (fine - S.x0) * f, S.x0 + (fine - S.x0) * f + 14]; })).forEach(function (z) { var su = yt + (s2 ? 13 : 20), giu = s2 ? 188 : S.y1; F.solido(S, [[z[0], su], [z[1], su], [z[1], giu], [z[0], giu]], { col: '#3a4a84' }); }); S.riga(fine - 4, yt + 6, cx, cy, '#8f9fd8', s2 ? 6 : 9);
 } else { F.solido(S, [[cx - rp - 30, S.y0], [cx + rp + 30, S.y0], [cx + rp + 30, S.y0 + (s2 ? 10 : 15)], [cx - rp - 30, S.y0 + (s2 ? 10 : 15)]], { col: '#4a5da3' }); S.riga(cx, S.y0 + 10, cx, cy, '#8f9fd8', s2 ? 6 : 9); }
 var y0 = cy + rp + (s2 ? 30 : 46), y2 = tav ? y0 + q.x * k : (R.a >= 0 ? y0 + q.x * k : y0 + p.h * k + q.x * k), y1 = R.a >= 0 ? y0 + p.h * k - q.x * k : y0 - q.x * k, xb = cx - rp - (s2 ? 26 : 44) - l1 / 2 - p.h * k + q.x * k, X1 = tav ? xb : cx - rp, X2 = cx + rp;
 if (R.ferma || !M.T) { y1 = y0 + 20; y2 = y0 + 20; if (tav) y2 = y0 + 20; }
 if (tav) F.fune(S, [[X1 + l1 / 2, cy - rp], [cx, cy - rp]], { dopo: function (c) { c.arc(cx, cy, rp, -PI / 2, 0); c.lineTo(X2, y2); } }); else F.fune(S, [[X1, y1], [X1, cy]], { dopo: function (c) { c.arc(cx, cy, rp, PI, 0); c.lineTo(X2, y2); } });
 F.carrucola(S, cx, cy, rp, phi, {}); F.bollo(S, cx, cy, 'M', s2 ? 12.5 : 14);
 if (tav) { x.save(); x.strokeStyle = 'rgba(255,154,60,.7)'; x.lineWidth = 1.6; x.beginPath(); for (i = S.x0 + 6; i < cx - rp - 16; i += 10) { x.moveTo(i, yt + 1); x.lineTo(i + 5, yt + 6); } if (p.mu > 0) x.stroke(); x.restore(); }
 var c1 = tav ? [X1, cy - rp] : [X1, y1 + l1 / 2], c2 = [X2, y2 + l2 / 2]; F.blocco(S, c1[0], c1[1], l1, l1, { col: F.C.uno, testo: 'm₁' }); F.blocco(S, c2[0], c2[1], l2, l2, { col: F.C.due, testo: 'm₂' });
 // forze: su ogni corpo e sulla carrucola, stessa scala
 var kf = (s2 ? 50 : 84) / Math.max(R.T1, R.T2, p.m2 * GR, tav ? 0 : p.m1 * GR); S.car0 = { cx: cx, cy: cy, rp: rp, c1: c1, c2: c2, l1: l1, l2: l2, tav: tav, s2: s2 };
 if (st.vedi.forze) {
  F.vettore(S, c2[0], c2[1] + l2 / 2, 0, -p.m2 * GR * kf, 'm₂g', F.C.peso, { d: 13 }); if (!tav) F.vettore(S, c1[0], c1[1] + l1 / 2, 0, -p.m1 * GR * kf, 'm₁g', F.C.peso, { d: 13 });
  if (!cop) {
   var o = s2 ? 7 : 11; F.vettore(S, c2[0] + o, c2[1] - l2 / 2, 0, R.T2 * kf, 'T₂', F.C.tensione, { d: 13, lato: -0.8 }); if (tav) { F.vettore(S, c1[0] + l1 / 2, c1[1] - o, R.T1 * kf, 0, 'T₁', F.C.tensione, { d: 13 }); var at = R.ferma ? R.T1 : p.mu * p.m1 * GR; if (at * kf > 2) F.vettore(S, c1[0] - l1 / 2, yt - 3, -at * kf, 0, 'attrito', F.C.attrito, { d: 13 }); } else F.vettore(S, c1[0] - o, c1[1] - l1 / 2, 0, R.T1 * kf, 'T₁', F.C.tensione, { d: 13, lato: 0.8 });
  }
 }
 if (!cop && st.vedi.v && Math.abs(q.v) > 1e-6) { var kv = Math.min(s2 ? 12 : 18, (s2 ? 34 : 60) / Math.abs(M.R.a * M.T)); F.vettore(S, c2[0] + l2 / 2 + (s2 ? 8 : 14), c2[1], 0, -q.v * kv, 'v', F.C.v, { d: 13 }); if (tav) F.vettore(S, c1[0], c1[1] - l1 / 2 - (s2 ? 10 : 16), q.v * kv, 0, 'v', F.C.v, { d: 13 }); else F.vettore(S, c1[0] - l1 / 2 - (s2 ? 8 : 14), c1[1], 0, q.v * kv, 'v', F.C.v, { d: 13 }); }
 // pannello: momento sulla carrucola ed energia
 var a = s2 ? 214 : 508, w = s2 ? 166 : 336, b = s2 ? 176 : 20; if (tav && s2) { a = 10; w = 166; b = 196; }
 F.pannello(S, a - (s2 ? 6 : 12), b - (s2 ? 4 : 8), w + (s2 ? 12 : 24), s2 ? 126 : 148); b += F.barre(S, a, b, w, [{ nome: s2 ? 'T₁' : 'T₁, dalla parte di m₁', v: R.T1, col: F.C.tensione, testo: n3(R.T1) + ' N' }, { nome: s2 ? 'T₂' : 'T₂, dalla parte di m₂', v: R.T2, col: F.C.tensione, testo: n3(R.T2) + ' N' }], { max: Math.max(R.T1, R.T2) * 1.05, h: s2 ? 9 : 14, coperto: cop });
 S.scrivi(cop ? 'differenza ?' : (s2 ? 'T₂ − T₁ = ' : 'la differenza T₂ − T₁ = ') + n3(R.T2 - R.T1) + ' N', a, b + 12, { d: s2 ? 13 : 14.5, p: 700, c: '#dfe7ff' }); S.scrivi(R.ferma ? (s2 ? 'non parte' : 'l’attrito statico la tiene ferma') : s2 ? 'fa girare M' : 'è quella che fa girare la carrucola: = Ma/2', a, b + (s2 ? 30 : 33), { d: 13, c: R.ferma ? '#ffb56b' : '#b8c1e3' });
 var ye = s2 ? 328 : 200, ae = s2 ? 12 : 496, we = s2 ? 366 : 348, nn = [{ nome: 'm₁', v: q.K1, col: F.C.uno }, { nome: 'm₂', v: q.K2, col: F.C.due, righe: true }, { nome: s2 ? 'M' : 'carrucola', v: q.Kr, col: '#ffd24a' }]; if (tav) nn.push({ nome: 'calore', v: q.Q, col: F.E.Q, righe: true });
 var al = F.nastro(S, ae, ye, we, nn, { titolo: cop ? 'lavoro del peso' : 'lavoro del peso ' + n3(q.W) + ' J: diventa energia di', coperto: cop, tot: M.W, h: s2 ? 15 : 24 });
 if (!s2 && !cop) (M.T ? ['La carrucola prende la stessa parte che prenderebbe', 'una massa M/2 attaccata al filo.'] : ['Ferma: nessun lavoro.']).forEach(function (r, j) { S.scrivi(r, ae, ye + al + 16 + 19 * j, { d: 13, c: '#b8c1e3' }); });
 if (!s2 && !cop && M.T) { S.scrivi('ω = v/R', tav ? cx - rp * 0.2 : cx - rp * 0.82 - 10, tav ? cy - rp - 10 : cy - rp * 0.6, { a: tav ? 'center' : 'right', d: 13, p: 600, c: F.C.v }); }
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(7, 'carrucola', [
 { id: 'b7-Q8', nome: 'le due tensioni', par: { modo: 'atwood', m1: 2, m2: 3, M: 2, h: 1 }, nota: 'Numeri scelti qui. Per far girare la carrucola serve T₂ > T₁: la differenza è ½Ma = 1,64 N. Con M = 0 tornano uguali.' },
 { id: 'b7-S9.10a', nome: 'accelerazione angolare', par: { modo: 'atwood', m1: 2, m2: 3, M: 2, h: 1 }, nota: 'Con m₁ = 2, m₂ = 3 e m = 2 kg: αR = g(m₂ − m₁)/(m/2 + m₁ + m₂) = g/6 = 1,64 m/s², l’accelerazione dei due corpi.' },
 { id: 'b7-S9.10b', nome: 'rapporto tra le tensioni', par: { modo: 'atwood', m1: 2, m2: 3, M: 2, h: 1 }, nota: 'Con m₁ = 2, m₂ = 3 e m = 2 kg: T₁/T₂ = m₁(m/2 + 2m₂)/(m₂(m/2 + 2m₁)) = 14/15. Con la carrucola senza massa sarebbe 1.' },
 { id: 'b7-S9.11', nome: 'lavoro dell’attrito', par: { modo: 'tavolo', m1: 2, m2: 2, M: 1, mu: 0.3, h: 1.526 }, nota: 'Con m₁ = m₂ = 2 kg, m = 1 kg, μ = 0,3 e τ = 1 s: W = −μm₁g²τ²(m₂ − μm₁)/(m + 2(m₁ + m₂)) = −8,98 J, cioè il calore a fine corsa.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'carrucola', nome: 'Due corpi legati da un filo su una carrucola con massa', file: 'carrucola-con-massa',
  intro: 'Ingrandisci la carrucola tirandone il bordo: diventa più pesante, tutto rallenta e le due tensioni si separano. Anche i blocchi si ingrandiscono dall’angolo.',
  par: { modo: 'atwood', m1: 2, m2: 3, M: 2, mu: 0.2, h: 1 }, larga: [860, 470], stretta: [390, 412], quota: 0.5, rifai: ['modo'],
  modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna,
  compiti: COMPITI,
  vedi: [['forze', 'Forze'], ['v', 'Velocità']],
  comandi: function (C, st) {
   return [C.gruppo('Corpi e carrucola', [C.scelta('modo', { nome: 'Come sono messi', riga: true, opzioni: [['atwood', 'tutti e due appesi'], ['tavolo', 'uno sul tavolo']] }), C.cur('m1', { nome: st.p.modo === 'tavolo' ? 'm₁ sul tavolo' : 'massa m₁', min: 0.5, max: 10, passo: 0.1, unita: 'kg', dec: 1 }), C.cur('m2', { nome: 'massa m₂', min: 0.5, max: 10, passo: 0.1, unita: 'kg', dec: 1 }), C.cur('M', { nome: 'carrucola M', min: 0, max: 20, passo: 0.1, unita: 'kg', dec: 1 }), st.p.modo === 'tavolo' ? C.cur('mu', { nome: 'attrito μ', min: 0, max: 1, passo: 0.01, dec: 2 }) : null, C.cur('h', { nome: 'corsa h', min: 0.2, max: 3, passo: 0.1, unita: 'm', dec: 1 }), C.nota('Il filo non scivola e non si allunga. Il raggio della carrucola non conta: qui è disegnata più grande quando pesa di più.')].filter(Boolean))];
  },
  maniglie: function (S, st, A) {
   var z = S.car0, s2 = S.stretta; if (!z || st.t > 0) return []; function mas(id, nome, c, l, sg) { // si tira l'angolo in basso: il lato del blocco segue la mano (sul tavolo resta fermo il lato destro)
    var fermo = z.tav && id === 'm1' ? c[0] + l / 2 : null; return A.man({ id: id, par: id, nome: nome, x: c[0] + sg * l / 2, y: c[1] + l / 2, r: s2 ? 9 : 10, verso: 'x', segnoX: sg, val: function (x) { var lato = fermo === null ? 2 * sg * (x - c[0]) : fermo - x; return Math.pow(Math.max(lato - (s2 ? 18 : 30), 0) / (s2 ? 11 : 18), 3); }, passo: 0.1, min: 0.5, max: 10, unita: 'kg', dec: 1 });
   }
   return [A.man({ id: 'M', par: 'M', nome: 'bordo della carrucola: massa M', x: z.cx + z.rp * 0.707, y: z.cy - z.rp * 0.707, r: s2 ? 10 : 12, verso: 'gira', val: function (x, y) { var r = Math.hypot(x - z.cx, y - z.cy); return Math.pow(Math.max(r - (s2 ? 20 : 34), 0) / (s2 ? 8 : 15), 2); }, passo: 0.1, min: 0, max: 20, unita: 'kg', dec: 1 }), mas('m1', 'massa m₁', z.c1, z.l1, -1), mas('m2', 'massa m₂', z.c2, z.l2, 1)];
  },
  letture: [{ id: 'a', nome: 'accelerazione', unita: 'm/s²' }, { id: 's', nome: 'senza massa di M', unita: 'm/s²' }, { id: 'T1', nome: 'tensione T₁', unita: 'N' }, { id: 'T2', nome: 'tensione T₂', unita: 'N' }, { id: 'v', nome: 'v a fine corsa', unita: 'm/s' }],
  valori: function (st) { var R = st.M.R; return { a: n3(R.a), s: R.ferma ? '0' : n3(R.senza), T1: n3(R.T1), T2: n3(R.T2), v: n3(st.M.T ? R.vh : 0) }; },
  dipende: [['M', 'a']],
  leggi: function (p, M) {
   var D = '(m₁ + m₂ + M/2)', tav = p.modo === 'tavolo', n = '; l’attrito la tiene ferma: $m₂ ≤ μ m₁$', si = tav ? '; si muove: $m₂ > μ m₁$' : '', w = tav ? '(m₂ − μ m₁)' : '(m₂ − m₁)'; if (M.R.ferma) return { a: 'a = 0' + n, s: 'a₀ = 0' + n, T1: 'T₁ = m₂ g' + n, T2: 'T₂ = m₂ g' + n, v: 'v = 0' + n };
   return { a: 'a = ' + w + ' g/' + D + si, s: 'a₀ = ' + w + ' g/(m₁ + m₂)' + si, T1: 'T₁ = m₁ g ' + (tav ? '(m₂ (1 + μ) + μ M/2)' : '(2 m₂ + M/2)') + '/' + D + si, T2: 'T₂ = m₂ g ' + (tav ? '(m₁ (1 + μ) + M/2)' : '(2 m₁ + M/2)') + '/' + D + si, v: 'v = √(2 g h ' + (tav ? w : '|m₂ − m₁|') + '/' + D + ')' + si };
  },
  conti: function (st) {
   var p = st.p, R = st.M.R, tav = p.modo === 'tavolo'; return [
    ['m₂', 'm₂a = m₂g − T₂ ⇒ T₂ = <b>' + n3(R.T2) + ' N</b>'], tav ? ['m₁', R.ferma ? 'l’attrito statico basta: T₁ = T₂ = m₂g' : 'm₁a = T₁ − μm₁g ⇒ T₁ = <b>' + n3(R.T1) + ' N</b>'] : ['m₁', 'm₁a = T₁ − m₁g ⇒ T₁ = <b>' + n3(R.T1) + ' N</b>'],
    ['carrucola', 'Iα = (T₂ − T₁)R con I = ½MR² e α = a/R ⇒ T₂ − T₁ = Ma/2 = <b>' + n3(R.T2 - R.T1) + ' N</b>'],
    ['sommando', R.ferma ? 'm₂ ≤ μm₁: resta ferma' : 'a = ' + (tav ? '(m₂ − μm₁)g' : '(m₂ − m₁)g') + '/(m₁ + m₂ + M/2) = <b>' + n3(R.a) + ' m/s²</b>: la carrucola conta come M/2 = ' + n3(p.M / 2) + ' kg in più']];
  },
  grafici: [{ titolo: 'Le due tensioni al variare della massa della carrucola', nome: 'tensioni dei due rami in funzione della massa della carrucola', alto: 170,
   dati: function (st) { var p = st.p, b = Math.max(10, p.M * 1.2); function f(M, k) { var q = {}; for (var i in p) q[i] = p[i]; q.M = M; return K7().carrucola(q)[k]; } return { x: { nome: 'M', unita: 'kg', min: 0, max: b }, y: { nome: 'T', unita: 'N', min: 0 }, serie: [{ id: '1', nome: 'T₁', colore: F.C.uno, f: function (M) { return f(M, 'T1'); } }, { id: '2', nome: 'T₂', colore: F.C.due, f: function (M) { return f(M, 'T2'); } }] }; },
   istante: function (st) { var R = st.M.R; return { punti: [{ x: st.p.M, y: R.T1, colore: F.C.uno }, { x: st.p.M, y: R.T2, colore: F.C.due }] }; }, onx: function (M, st, A) { A.imposta('M', F.lim(Math.round(M * 10) / 10, 0, 20)); } },
   { titolo: 'Accelerazione al variare della massa della carrucola', nome: 'accelerazione in funzione della massa della carrucola', alto: 140,
    dati: function (st) { var p = st.p; function f(M) { var q = {}; for (var i in p) q[i] = p[i]; q.M = M; return Math.abs(K7().carrucola(q).a); } return { x: { nome: 'M', unita: 'kg', min: 0, max: Math.max(10, p.M * 1.2) }, y: { nome: 'a', unita: 'm/s²', min: 0 }, serie: [{ id: 'a', nome: 'a', colore: F.C.a, f: f }] }; },
    istante: function (st) { return { punti: [{ x: st.p.M, y: Math.abs(st.M.R.a) }] }; } }],
  descrivi: function (st) { var p = st.p, R = st.M.R, q = stato(p, st.M, st.t); return (p.modo === 'tavolo' ? 'Blocco di ' + n3(p.m1) + ' kg su un tavolo con attrito ' + n3(p.mu) + ', legato a ' : 'Masse appese di ' + n3(p.m1) + ' kg e ') + n3(p.m2) + ' kg, carrucola di ' + n3(p.M) + ' kg. ' + (R.ferma ? 'Resta tutto fermo.' : 'Accelerazione ' + n3(R.a) + ' m/s², tensioni ' + n3(R.T1) + ' e ' + n3(R.T2) + ' N. Strada fatta ' + n3(Math.abs(q.x)) + ' m, velocità ' + n3(Math.abs(q.v)) + ' m/s.'); },
  domande: [['cacc', 'accelerazione'], ['cdiff', 'differenza delle tensioni'], ['cvel', 'velocità']], genera: function (t) { return K7().genCarrucola(t); },
  momento: function (e, st) { return st.T; },
  sfide: function (A, st) {
   return [
    { nome: 'A metà velocità', testo: 'Masse di 1 e 2 kg: quanto deve pesare la carrucola perché l’accelerazione sia metà di quella con la carrucola senza massa? (errore 1%)', prepara: A.sfida({ modo: 'atwood', m1: 1, m2: 2, M: 1, h: 1 }, { fissi: ['modo', 'm1', 'm2'] }),
     verifica: function () { var R = st.M.R, r = R.a / R.senza; return { ok: Math.abs(r - 0.5) <= 0.005, testo: 'Adesso è il ' + g.Lab.dec(100 * r, 1) + '%.' }; },
     aiuto: 'Al denominatore c’è m₁ + m₂ + M/2: quando raddoppia?', mostra: function () { A.metti({ M: 6 }, { via: true }); }, spiega: 'M/2 = m₁ + m₂ = 3 kg ⇒ M = 6 kg.' },
    { nome: 'Cinque newton di differenza', testo: 'Masse di 2 e 3 kg: scegli la carrucola perché T₂ − T₁ sia 5 N (errore 1%).', prepara: A.sfida({ modo: 'atwood', m1: 2, m2: 3, M: 2, h: 1 }, { fissi: ['modo', 'm1', 'm2'] }),
     verifica: function () { var d = st.M.R.T2 - st.M.R.T1; return { ok: Math.abs(d - 5) <= 0.05, testo: 'T₂ − T₁ = ' + n3(d) + ' N.' }; },
     aiuto: 'T₂ − T₁ = Ma/2 e a = g/(5 + M/2). Chiama y = M/2.', mostra: function () { A.metti({ M: 10.4 }, { via: true }); }, spiega: '9,81·y/(5 + y) = 5 ⇒ y = 5,20 ⇒ M = 10,4 kg.' },
    { nome: 'Appena parte', testo: 'Blocco di 4 kg sul tavolo, μ = 0,5: trova un peso m₂ che lo faccia muovere, ma con meno di 0,2 m/s².', prepara: A.sfida({ modo: 'tavolo', m1: 4, m2: 1, M: 2, mu: 0.5, h: 1 }, { fissi: ['modo', 'm1', 'M', 'mu'] }),
     verifica: function () { var R = st.M.R; return { ok: !R.ferma && R.a > 0.001 && R.a < 0.2, testo: R.ferma || R.a < 0.001 ? 'Non si muove.' : 'Accelera a ' + n3(R.a) + ' m/s².' }; },
     aiuto: 'Il peso di m₂ deve superare μm₁g, di poco.', mostra: function () { A.metti({ m2: 2.1 }, { via: true }); }, spiega: 'Serve m₂ > μm₁ = 2 kg; con 2,1 kg a = 0,1·9,81/7,1 = 0,138 m/s². La massa della carrucola non cambia la soglia.' },
    { nome: 'Quasi caduta libera', testo: 'Blocco di 1 kg sul tavolo (μ = 0,2), carrucola di 1 kg: con che peso m₂ si scende a 0,8g? (errore 1%)', prepara: A.sfida({ modo: 'tavolo', m1: 1, m2: 2, M: 1, mu: 0.2, h: 2 }, { fissi: ['modo', 'm1', 'M', 'mu'] }),
     verifica: function () { var r = st.M.R.a / GR; return { ok: Math.abs(r - 0.8) <= 0.008, testo: 'Scende a ' + n3(r) + 'g.' }; },
     aiuto: '(m₂ − μm₁)/(m₁ + m₂ + M/2) = 0,8.', mostra: function () { A.metti({ m2: 7 }, { via: true }); }, spiega: 'm₂ − 0,2 = 0,8(m₂ + 1,5) ⇒ 0,2·m₂ = 1,4 ⇒ m₂ = 7 kg.' }];
  }
 });
}
g.FisLab7 = g.FisLab7 || {}; g.FisLab7.carrucola = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato } };
if (typeof module !== 'undefined') module.exports = g.FisLab7.carrucola;
})(typeof window !== 'undefined' ? window : globalThis);
