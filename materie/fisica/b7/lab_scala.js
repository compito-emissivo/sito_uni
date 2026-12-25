/* Fisica · Blocco 7 · Scala (asta uniforme) che scivola tra un muro e un pavimento lisci (scheda 9, es. 20). Moto da motoScala e formule da scala
 * (atlante.js): finché tocca il muro il CM corre su un arco di raggio L/2, a sin α = ⅔ sin α₀ la scala si stacca e il CM prosegue a velocità
 * orizzontale costante. Test: tests/lab_fisica_b7_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), GR = 9.81, PI = Math.PI, RAD = PI / 180;
function K7() { return (g.AtlasFisB7 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }

function modello(p) { var Q = K7().motoScala(p); return { R: K7().scala(p), T: Q.T, tS: Q.tStacco, vx: Q.vx, f: Q.f, E: p.m * GR * p.L / 2 * Math.sin(p.a0 * RAD) }; }
function stato(p, M, t) {
 var z = M.f(t), a = z[0], w = z[1], via = t > M.tS + 1e-12, L = p.L, c = Math.cos(a), s = Math.sin(a), q = { a: a, w: w, via: via, x: z[2], y: L / 2 * s };
 // α″ e forze: a contatto dal bilancio dei momenti rispetto allo spigolo, dopo solo peso e pavimento
 q.vx = via ? M.vx : L / 2 * s * w; q.vy = -L / 2 * c * w; q.muro = via ? 0 : Math.max(0, M.R.Nmuro(a / RAD));
 if (via) { var a2 = (-L / 2 * c * GR + L * L / 4 * s * c * w * w) / (L * L / 12 + L * L / 4 * c * c); q.pav = p.m * (GR + L / 2 * (c * a2 - s * w * w)); } else q.pav = M.R.Npav(a / RAD);
 q.piede = [q.x + L / 2 * c, 0]; q.cima = [q.x - L / 2 * c, L * s]; q.vPiede = q.vx + L / 2 * s * w; q.vCima = L * c * w;
 q.Kt = 0.5 * p.m * (q.vx * q.vx + q.vy * q.vy); q.Kr = p.m * L * L / 24 * w * w; q.U = p.m * GR * q.y; return q;
}

function disegna(S, st) {
 var p = st.p, M = st.M, q = stato(p, M, st.t), s2 = S.stretta, x = S.x, cop = st.cop, x0 = s2 ? 40 : 60, yf = s2 ? 268 : 392, k = st.tieni || (s2 ? 200 : 300) / p.L, i, tipo = st.ex && st.ex.tipo; function X(v) { return x0 + v * k; } function Y(v) { return yf - v * k; }
 F.suolo(S, yf, s2 ? { h: 22 } : {}); F.solido(S, [[S.x0, S.y0], [x0, S.y0], [x0, yf], [S.x0, yf]], { col: '#4a5da3' });
 x.save(); x.translate(x0 - (s2 ? 18 : 26), yf - (s2 ? 100 : 150)); x.rotate(-PI / 2); S.scrivi('muro liscio', 0, 0, { d: 12.5, c: '#dfe7ff', a: 'center' }); x.restore();
 // arco del CM finché tocca, poi retta
 x.save(); x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 1.4; x.setLineDash([4, 5]); x.beginPath(); x.arc(x0, yf, p.L / 2 * k, -PI / 2, 0); x.stroke(); x.restore();
 if (!cop && st.vedi.traccia && st.t > 0) F.traccia(S, function (t) { var z = stato(p, M, t); return [X(z.x), Y(z.y)]; }, st.t, F.passoTraccia(M.T), { col: 'rgba(255,255,255,.9)', r: s2 ? 2.4 : 3 });
 if (!cop && st.vedi.stacco && !q.via) { var as = M.R.aStacco * RAD; S.riga(X(0), Y(p.L * Math.sin(as)), X(p.L * Math.cos(as)), Y(0), 'rgba(255,181,107,.6)', 2, [7, 6]); S.scrivi('si stacca a ' + g.Lab.dec(M.R.aStacco, 1) + '°', X(p.L * Math.cos(as)) + 6, Y(0) - 8, { d: 12.5, p: 600, c: '#ffb56b' }); }
 if (!cop && q.via && st.vedi.stacco) { var hs = p.L * Math.sin(q.a), xl = Math.sqrt(Math.max(0, p.L * p.L - hs * hs)); S.riga(X(0), Y(hs), X(xl), Y(0), 'rgba(255,181,107,.35)', 2, [7, 6]); }
 if (cop && st.ex && st.ex.tipo !== 'sstacco') { var ad = st.ex.par.a * RAD; S.riga(X(0), Y(p.L * Math.sin(ad)), X(p.L * Math.cos(ad)), Y(0), 'rgba(255,210,74,.75)', 2.4, [7, 6]); S.scrivi('qui α = ' + n3(st.ex.par.a) + '°', X(p.L * Math.cos(ad)) + 8, Y(0) - 8, { d: 13, p: 700, c: '#ffd24a', f: 'rgba(9,13,30,.84)' }); } // posizione chiesta dalla domanda
 // scala con i pioli
 var A = [X(q.piede[0]), Y(0)], B = [X(q.cima[0]), Y(q.cima[1])], u = [Math.cos(q.a), Math.sin(q.a)], sp = s2 ? 6 : 9; x.save(); x.strokeStyle = 'rgba(20,12,2,.8)'; x.lineWidth = sp + 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(A[0], A[1] - 3); x.lineTo(B[0] + 3, B[1]); x.stroke(); x.strokeStyle = '#d6a15a'; x.lineWidth = sp; x.stroke(); x.strokeStyle = '#7a5522'; x.lineWidth = s2 ? 2 : 3; x.beginPath(); for (i = 1; i < 10; i++) { var f = i / 10, px = A[0] + (B[0] - A[0]) * f, py = A[1] + (B[1] - A[1]) * f; x.moveTo(px - u[1] * sp * 0.5, py - u[0] * sp * 0.5); x.lineTo(px + u[1] * sp * 0.5, py + u[0] * sp * 0.5); } x.stroke(); x.restore();
 var G = [X(q.x), Y(q.y)]; F.cerchio(S, G[0], G[1], s2 ? 4 : 5.5, '#ffffff', '#08122b', 1.5); if (q.a > 0.05) { F.angolo(S, A[0], A[1], s2 ? 28 : 42, PI - q.a, PI, ''); var ax = A[0] - (s2 ? 33 : 50) * Math.cos(q.a / 2), ay = A[1] - (s2 ? 33 : 50) * Math.sin(q.a / 2); S.scrivi('α', ax, ay, { a: 'right', b: 'middle', d: 14, p: 700, c: '#dfe7ff' }); F.occupa(S, ax - 14, ay - 9, ax + 2, ay + 9); }
 S.scrivi('α = ' + g.Lab.dec(q.a / RAD, 0) + '°', s2 ? S.x1 - 12 : x0 + 16, S.y0 + (s2 ? 52 : 32), { a: s2 ? 'right' : 'left', d: s2 ? 15 : 18, p: 700, c: '#dfe7ff' });
 S.car0 = { x0: x0, yf: yf, k: k, A: A, B: B };
 // forze
 var kf = (s2 ? 62 : 104) / (p.m * GR); if (st.vedi.forze) { F.vettore(S, G[0], G[1], 0, -p.m * GR * kf, 'mg', F.C.peso); if (!cop) { F.vettore(S, B[0], B[1], q.muro * kf, 0, 'N muro', F.C.normale, { d: 13 }); F.vettore(S, A[0], A[1], 0, q.pav * kf, 'N pav.', F.C.normale, { d: 13, lato: -0.9 }); } }
 if (!cop && st.vedi.v && q.w > 1e-3) { var vm = Math.max(M.R.vCima(M.R.aStacco), M.R.vPiede(M.R.aStacco), 1e-6), kv = (s2 ? 40 : 66) / vm; F.vettore(S, A[0], A[1] + (s2 ? 9 : 14), q.vPiede * kv, 0, 'v', F.C.v, { d: 13 }); if (!q.via) F.vettore(S, B[0] - 4, B[1], 0, -q.vCima * kv, 'v', F.C.v, { d: 13, lato: -0.9 }); F.vettore(S, G[0], G[1], q.vx * kv, q.vy * kv, 'v_cm', '#ffffff', { d: 13, sp: 2.6 }); }
 // riquadro a destra
 var a = s2 ? 12 : 500, w = s2 ? 366 : 342, y = s2 ? 300 : 26; if (!s2) y += F.barre(S, a, y, w, [{ nome: 'spinta del muro', v: q.muro, col: F.C.normale, testo: n3(q.muro) + ' N' }, { nome: 'spinta del pavimento', v: q.pav, col: '#8fa9ff', testo: n3(q.pav) + ' N' }], { max: p.m * GR * 1.05, limite: p.m * GR, h: 14, coperto: cop }) + 12;
 y += F.nastro(S, a, y, w, [{ nome: 'il CM va', v: q.Kt, col: F.E.K }, { nome: 'gira', v: q.Kr, col: F.E.Kr, righe: true }, { nome: 'U', v: q.U, col: F.E.U }], { titolo: cop ? 'energia' : 'energia ' + n3(M.E) + ' J, sempre la stessa', coperto: cop, tot: M.E, h: s2 ? 14 : 24 }) + 16;
 if (!cop) { var T = st.t === 0 ? ['senza attrito non può stare ferma', '#ffb56b'] : !q.via ? ['tocca muro e pavimento', '#8df0c0'] : [st.t >= M.T - 1e-9 ? 'a terra' : s2 ? 'staccata dal muro' : 'staccata: il muro spinge, non tira', '#ffb56b']; if (s2) F.stato(S, T[0], T[1], { x: S.x1 - 12, y: 26, a: 'right' }); else { S.scrivi(T[0], a, y + 14, { d: 16, p: 700, c: T[1] }); (q.via ? ['Niente spinge più di lato: il centro di massa tiene', 'la sua velocità orizzontale, ' + n3(M.vx) + ' m/s.'] : ['Finché tocca, il centro di massa corre sull’arco', 'tratteggiato, di raggio L/2 attorno allo spigolo.']).concat(['Tacca arancione: il peso, ' + n3(p.m * GR) + ' N.']).forEach(function (r, j) { S.scrivi(r, a, y + 38 + 19 * j, { d: 13, c: j < 2 ? '#dfe7ff' : '#ffb56b' }); }); } }
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(7, 'scala', [
 { id: 'b7-S9.20b', nome: 'che curva fa il centro di massa', par: { L: 3, m: 10, a0: 70 }, nota: 'Finché tocca muro e pavimento il centro di massa resta a L/2 = 1,5 m dallo spigolo: la traccia è un arco di cerchio. Dopo il distacco non più.' },
 { id: 'b7-S9.20d', nome: 'velocità del centro di massa', par: { L: 4, m: 12, a0: 75 }, nota: 'Finché tocca il muro v_cm = ½√(3gL(sin α₀ − sin α)): confronta con la lettura.' },
 { id: 'b7-S9.20f', nome: 'dove si stacca', par: { L: 3, m: 10, a0: 60 }, nota: 'Da α₀ = 60° si stacca quando sin α = ⅔ sin 60°, cioè a 35,3°.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'scala', nome: 'Scala che scivola tra un muro e un pavimento senza attrito', file: 'scala-che-scivola',
  intro: 'Prendi la cima o il piede della scala, scegli l’inclinazione e lasciala. A un certo punto il muro smette di spingere: da lì la scala si stacca.',
  par: { L: 3, m: 10, a0: 70 }, larga: [860, 440], stretta: [390, 356], quota: 0.5,
  modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna,
  compiti: COMPITI,
  vedi: [['forze', 'Forze'], ['v', 'Velocità'], ['stacco', 'Posizione del distacco'], ['traccia', 'Traccia del CM']],
  comandi: function (C) { return [C.gruppo('Scala', [C.cur('a0', { nome: 'parte da α₀', min: 10, max: 89, passo: 1, unita: '°', dec: 0 }), C.cur('L', { nome: 'lunghezza L', min: 0.5, max: 8, passo: 0.1, unita: 'm', dec: 1 }), C.cur('m', { nome: 'massa m', min: 1, max: 60, passo: 0.5, unita: 'kg', dec: 1 }), C.nota('α è l’angolo col pavimento. Muro e pavimento lisci: spingono solo in perpendicolare.')])]; },
  maniglie: function (S, st, A) {
   var z = S.car0; if (!z || st.t > 0) return []; var L = st.p.L; return [A.man({ id: 'cima', par: 'a0', nome: 'cima della scala: angolo di partenza', x: z.B[0] + 4, y: z.B[1], verso: 'y', val: function (x, y) { return Math.asin(F.lim((z.yf - y) / z.k / L, 0, 1)) / RAD; }, passo: 1, min: 10, max: 89, unita: '°', dec: 0 }),
    A.man({ id: 'piede', par: 'a0', nome: 'piede della scala: angolo di partenza', x: z.A[0], y: z.A[1] - 4, verso: 'x', segnoX: -1, val: function (x) { return Math.acos(F.lim((x - z.x0) / z.k / L, 0, 1)) / RAD; }, passo: 1, min: 10, max: 89, unita: '°', dec: 0 })];
  },
  letture: [{ id: 'a', nome: 'angolo α', unita: '°', t: false }, { id: 's', nome: 'si stacca a', unita: '°' }, { id: 'v', nome: 'velocità del CM', unita: 'm/s', t: false }, { id: 'p', nome: 'velocità del piede', unita: 'm/s', t: false }, { id: 'n', nome: 'spinta del muro', unita: 'N', t: false }],
  valori: function (st) { var q = stato(st.p, st.M, st.t); return { a: F.dec(q.a / RAD, 1), s: F.dec(st.M.R.aStacco, 1), v: n3(Math.hypot(q.vx, q.vy)), p: n3(q.vPiede), n: n3(q.muro) }; },
  grandezze: [{ id: 'vx', nome: 'velocità orizzontale dopo il distacco', unita: 'm/s', num: function (st) { return st.M.vx; } }], dipende: [['L', 's']],
  leggi: function () { return { s: 'sin α = ⅔ sin α₀; $α$ è l’angolo col pavimento quando la cima lascia il muro', vx: 'vₓ = ⅓ √(g L sin³α₀)' }; },
  conti: function (st) {
   var p = st.p, M = st.M, R = M.R, s0 = Math.sin(p.a0 * RAD); return [['finché tocca', 'il CM sta a L/2 dallo spigolo: v_cm = (L/2)ω'], ['energia', 'mg(L/2)(sin α₀ − sin α) = ½·(mL²/3)·ω² ⇒ ω² = 3g(sin α₀ − sin α)/L'], ['muro', 'è l’unica forza orizzontale: N = m·a_x = ¾mg cos α(3 sin α − 2 sin α₀)'], ['distacco', 'N = 0 per sin α = ⅔ sin α₀ = ' + n3(2 * s0 / 3) + ': α = <b>' + g.Lab.dec(R.aStacco, 1) + '°</b>, dopo <b>' + n3(M.tS) + ' s</b>'], ['dopo', 'nessuna forza orizzontale: v_x = ⅓√(gL sin³α₀) = <b>' + n3(M.vx) + ' m/s</b>, a terra dopo ' + n3(M.T) + ' s']];
  },
  grafici: [{ titolo: 'Quanto spinge il muro mentre la scala scende', nome: 'spinta del muro divisa per il peso in funzione dell’angolo', alto: 170,
   dati: function (st) { var p = st.p, R = st.M.R; return { x: { nome: 'α', unita: '°', min: 0, max: Math.max(p.a0, 11) }, y: { nome: 'N/mg', unita: '' }, serie: [{ id: 'n', nome: 'muro', colore: F.C.normale, f: function (a) { return a < R.aStacco ? 0 : R.Nmuro(a) / p.m / GR; } }, { id: 'f', nome: 'se restasse attaccata', colore: '#ffb56b', tratto: [6, 4], f: function (a) { return a <= R.aStacco ? R.Nmuro(a) / p.m / GR : NaN; } }], segni: [{ x: R.aStacco, nome: 'distacco', colore: '#ffb56b' }] }; },
   istante: function (st) { var q = stato(st.p, st.M, st.t); return { punti: [{ x: q.a / RAD, y: q.muro / st.p.m / GR }] }; } },
   { titolo: 'Velocità nel tempo', nome: 'velocità del piede, della cima e orizzontale del centro di massa', alto: 150,
    dati: function (st) { var p = st.p, M = st.M; return { x: { nome: 't', unita: 's', min: 0, max: M.T }, y: { nome: 'v', unita: 'm/s', min: 0 }, serie: [{ id: 'p', nome: 'piede', colore: F.C.uno, f: function (t) { return Math.max(0, stato(p, M, t).vPiede); } }, { id: 'c', nome: 'cima, in giù', colore: F.C.due, f: function (t) { return stato(p, M, t).vCima; } }, { id: 'x', nome: 'CM, di lato', colore: '#ffffff', tratto: [6, 4], f: function (t) { return stato(p, M, t).vx; } }], segni: [{ x: M.tS, nome: 'distacco', colore: '#ffb56b' }] }; },
    istante: function (st) { var q = stato(st.p, st.M, st.t); return { punti: [{ x: st.t, y: q.vPiede, colore: F.C.uno }, { x: st.t, y: q.vCima, colore: F.C.due }] }; }, onx: function (t, st, A) { A.tempo(t); } }],
  descrivi: function (st) { var p = st.p, M = st.M, q = stato(p, M, st.t); return 'Scala di ' + n3(p.L) + ' m e ' + n3(p.m) + ' kg partita da ' + n3(p.a0) + ' gradi. Adesso è a ' + g.Lab.dec(q.a / RAD, 1) + ' gradi, ' + (q.via ? 'staccata dal muro' : 'a contatto col muro, che spinge con ' + n3(q.muro) + ' N') + '. Il centro di massa va a ' + n3(Math.hypot(q.vx, q.vy)) + ' m/s, il piede a ' + n3(q.vPiede) + '. Si stacca a ' + g.Lab.dec(M.R.aStacco, 1) + ' gradi.'; },
  domande: [['sstacco', 'distacco dal muro'], ['svcm', 'velocità del CM'], ['spiede', 'velocità del piede']], genera: function (t) { return K7().genScala(t); },
  daDomanda: function (e, p) { p.L = e.par.L; p.m = e.par.m; p.a0 = e.par.a0; return p; },
  momento: function (e, st) { if (e.tipo === 'sstacco') return st.M.tS; var a = e.par.a * RAD, lo = 0, hi = st.M.tS, i; for (i = 0; i < 50; i++) { var m = (lo + hi) / 2; if (st.M.f(m)[0] > a) lo = m; else hi = m; } return lo; },
  sfide: function (A, st) {
   return [
    { nome: 'Distacco a 40 gradi', testo: 'Da che inclinazione deve partire la scala per staccarsi dal muro proprio a 40° (errore 0,5°)?', prepara: A.sfida({ L: 3, m: 10, a0: 55 }, { fissi: ['L', 'm'] }),
     verifica: function () { var a = st.M.R.aStacco; return { ok: Math.abs(a - 40) <= 0.5, testo: 'Si stacca a ' + g.Lab.dec(a, 1) + '°.' }; },
     aiuto: 'sin α₀ = 1,5·sin 40°.', mostra: function () { A.metti({ a0: 74.6 }, { via: true }); }, spiega: 'sin α₀ = 0,964 ⇒ α₀ = 74,6°. Oltre 41,8° non ci si può staccare: servirebbe sin α₀ > 1.' },
    { nome: 'Di lato a 1,8 m/s', testo: 'Scala di 4 m: dopo il distacco il centro di massa deve andare di lato a 1,80 m/s (errore 1%).', prepara: A.sfida({ L: 4, m: 10, a0: 50 }, { fissi: ['L', 'm'] }),
     verifica: function () { var v = st.M.vx; return { ok: Math.abs(v - 1.8) <= 0.018, testo: 'Va a ' + n3(v) + ' m/s.' }; },
     aiuto: 'v_x = ⅓√(gL sin³α₀): ricavala da ω al distacco.', mostra: function () { A.metti({ a0: 65 }, { via: true }); }, spiega: 'sin³α₀ = 9·1,8²/(9,81·4) = 0,743 ⇒ sin α₀ = 0,906 ⇒ α₀ = 64,9°.' },
    { nome: 'Un secondo esatto', testo: 'Da 60° la scala deve toccare terra dopo 1,00 s (errore 1%). Quanto è lunga?', prepara: A.sfida({ L: 5, m: 10, a0: 60 }, { fissi: ['a0', 'm'] }),
     verifica: function () { var T = st.M.T; return { ok: Math.abs(T - 1) <= 0.01, testo: 'Tocca terra dopo ' + n3(T) + ' s.' }; },
     aiuto: 'Tutti i tempi crescono come √L: fai una prova e correggi col quadrato.', mostra: function () { A.metti({ L: parseFloat((st.p.L / st.M.T / st.M.T).toFixed(3)) }, { via: true }); }, spiega: 'Con L = 5 m ci mette 1,085 s: L = 5/1,085² = 4,25 m. La massa non conta.' },
    { nome: 'Spinta massima', testo: 'Con quale inclinazione di partenza il muro spinge di più nell’istante in cui la lasci (errore 1°)?', prepara: A.sfida({ L: 3, m: 10, a0: 75 }, { fissi: ['L', 'm'] }),
     verifica: function () { var N = st.M.R.Nmuro(st.p.a0), r = N / st.p.m / GR; return { ok: Math.abs(st.p.a0 - 45) <= 1, testo: 'Appena lasciata il muro spinge con ' + n3(N) + ' N, il ' + g.Lab.dec(100 * r, 1) + '% del peso.' }; },
     aiuto: 'Appena parte N = ¾mg·sin α₀·cos α₀. Oppure prova e guarda la spinta del muro.', mostra: function () { A.metti({ a0: 45 }); }, spiega: 'sin α₀·cos α₀ = ½ sin 2α₀ è massimo a 45°: N = ⅜mg = 36,8 N. Quasi dritta o quasi a terra il muro spinge poco.' }];
  }
 });
}
g.FisLab7 = g.FisLab7 || {}; g.FisLab7.scala = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato } };
if (typeof module !== 'undefined') module.exports = g.FisLab7.scala;
})(typeof window !== 'undefined' ? window : globalThis);
