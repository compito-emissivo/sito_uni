/* Fisica · Blocco 5 · Molla con attrito: si tira il blocco e lo si lascia. Forza elastica, attrito, energia che diventa calore, punti d'inversione.
 * Moto a tratti da leggeMolla (atlante.js): ogni mezza oscillazione è un coseno attorno a ±μmg/k. Test: tests/lab_fisica_b5_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), PI = Math.PI, GR = 9.81, MAXMEZZE = 30;
function K5() { return (g.AtlasFisB5 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }

function modello(p) { var Lm = K5().leggeMolla(p); return { L: Lm, M: Lm.M, d: Lm.M.d, mezzo: PI / Lm.M.w }; }
function durata(p, M) { return Math.abs(p.x0) < 1e-9 ? 0 : M.d > 0 ? Math.min(M.M.mezze, MAXMEZZE) * M.mezzo : 6 * M.mezzo; }
/* x, v, forze (positive verso destra) ed energie; ferma = true quando la molla non vince l'attrito statico */
function stato(p, M, t) {
 var q = M.M, n = M.d > 0 ? Math.min(Math.floor(t / M.mezzo + 1e-9), q.mezze) : 0, ferma = M.d > 0 && n >= q.mezze, x, v = 0, xn, s = 0, i;
 if (M.d > 0) { if (ferma) x = q.fine; else { xn = q.punti[n]; var c = Math.sign(xn) * M.d, f = q.w * (t - n * M.mezzo); x = c + (xn - c) * Math.cos(f); v = -(xn - c) * q.w * Math.sin(f); } for (i = 0; i < n; i++) s += Math.abs(q.punti[i + 1] - q.punti[i]); if (!ferma) s += Math.abs(x - xn); }
 else { x = p.x0 * Math.cos(q.w * t); v = -p.x0 * q.w * Math.sin(q.w * t); s = 0; }
 var Fel = -p.k * x, Fd = p.mu * p.m * GR, verso = ferma || Math.abs(v) < 1e-9 ? 0 : Math.sign(v), A = verso ? -verso * Fd : -Math.max(-Fd, Math.min(Fd, Fel));
 return { x: x, v: v, n: n, ferma: ferma, Fel: Fel, A: A, Fd: Fd, K: 0.5 * p.m * v * v, Ue: 0.5 * p.k * x * x, Q: Fd * s, s: s };
}

function disegna(S, st) {
 var p = st.p, M = st.M, s2 = S.stretta, q = stato(p, M, st.t), x = S.x, xm = s2 ? 34 : 60, X0 = s2 ? 214 : 470, k = (s2 ? 165 : 330) / 0.5, yb = s2 ? 196 : 280, lato = (s2 ? 34 : 50) + (s2 ? 4 : 7) * Math.cbrt(p.m), X = function (a) { return X0 + a * k; }, bx = X(q.x), cy = yb - lato / 2;
 S.car0 = { bx: bx, cy: cy, X0: X0, k: k, lato: lato };
 F.suolo(S, yb, { h: s2 ? 20 : 30 }); F.solido(S, [[S.x0, yb - (s2 ? 120 : 170)], [xm, yb - (s2 ? 120 : 170)], [xm, yb], [S.x0, yb]]);
 // fascia in cui l'attrito statico vince la molla
 var wd = M.d * k; if (st.vedi.fascia && M.d > 0 && !st.cop) { x.save(); x.fillStyle = 'rgba(255,154,60,.2)'; x.fillRect(X0 - wd, yb - (s2 ? 104 : 150), 2 * wd, s2 ? 104 : 150); x.restore(); [-1, 1].forEach(function (s) { S.riga(X0 + s * wd, yb - (s2 ? 104 : 150), X0 + s * wd, yb, '#ff9a3c', 1.4, [5, 4]); }); S.scrivi('qui l’attrito la tiene ferma', X0, yb - (s2 ? 112 : 160), { a: 'center', d: 13, c: '#ffc08a' }); }
 S.riga(X0, yb - (s2 ? 100 : 145), X0, yb + 6, 'rgba(255,255,255,.6)', 1.4, [3, 5]);
 F.molla(S, xm, cy, bx - lato / 2, cy, { n: 13, r: s2 ? 9 : 13 });
 // righello in cm
 var i, pc = s2 ? 20 : 10; for (i = -50; i <= 50; i += pc) { S.riga(X(i / 100), yb, X(i / 100), yb + 7, '#dfe7ff', 1.5); S.scrivi(g.Lab.dec(i, 0), X(i / 100), yb + (s2 ? 20 : 25), { a: 'center', d: 12, c: '#dfe7ff' }); } S.scrivi('cm', X(0.5) + (s2 ? 10 : 16), yb + (s2 ? 20 : 25), { d: 12, c: '#dfe7ff' });
 if (st.vedi.traccia && !st.cop) { // punti d'inversione già raggiunti
  for (i = 0; i <= q.n && i < M.M.punti.length && M.d > 0; i++) { var px = X(M.M.punti[i]), ult = i === M.M.mezze; x.save(); x.fillStyle = ult ? '#3ccf8e' : '#fff'; x.beginPath(); x.arc(px, yb - 4, 4.5, 0, 7); x.fill(); x.restore(); if (i < 9) S.scrivi(ult ? 'fine' : String(i), px, yb - 12, { a: 'center', d: 12, p: 700, c: ult ? '#8df0c0' : '#fff', f: 'rgba(9,13,30,.6)' }); }
 }
 F.blocco(S, bx, cy, lato, lato, { col: F.C.uno, testo: 'm' });
 if (!st.cop) {
  var fm = Math.max(p.k * Math.abs(p.x0), q.Fd, 1e-9), kf = (s2 ? 70 : 120) / fm;
  if (st.vedi.forze) { F.vettore(S, bx, cy - lato * 0.18, q.Fel * kf, 0, 'F_el', F.C.forza, { d: 14 }); F.vettore(S, bx, yb - 5, q.A * kf, 0, 'attrito', F.C.attrito, { d: 13 }); }
  if (st.vedi.vel) { var vm = Math.abs(p.x0) * M.M.w; if (vm > 0) F.vettore(S, bx, cy - lato * 0.5 - 14, q.v / vm * (s2 ? 60 : 110), 0, 'v', F.C.v); }
  var t = !st.T ? (Math.abs(p.x0) < 1e-9 ? 'molla a riposo' : 'resta ferma: la molla tira con ' + n3(Math.abs(q.Fel)) + ' N, l’attrito arriva a ' + n3(q.Fd) + ' N') : q.ferma ? 'ferma in x = ' + n3(q.x * 100) + ' cm dopo ' + M.M.mezze + (M.M.mezze === 1 ? ' mezza oscillazione' : ' mezze oscillazioni') : null;
  if (t) F.stato(S, t, q.ferma || !st.T ? '#8df0c0' : '#fff');
 }
 F.nastro(S, s2 ? 14 : 60, s2 ? 236 : 352, s2 ? 362 : 740, [{ nome: 'K', v: q.K, col: F.E.K }, { nome: 'U molla', v: q.Ue, col: F.E.Ue, righe: true }, { nome: 'calore', v: q.Q, col: F.E.Q }], { titolo: st.cop ? 'energia' : 'energia: ½kx₀² = ' + n3(0.5 * p.k * p.x0 * p.x0) + ' J, l’attrito la trasforma in calore', coperto: st.cop, tot: 0.5 * p.k * p.x0 * p.x0, h: s2 ? 18 : 26 });
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(5, 'molla', [
 { id: 'b3-Q11', nome: 'forza a 5 cm dal riposo', par: { k: 200, m: 1, mu: 0, x0: 0.05 }, nota: 'Massa scelta qui. F = kx = 200·0,05 = 10 N, verso la posizione di riposo.' },
 { id: 'b3-Q12', nome: 'velocità al passaggio per il riposo', par: { k: 200, m: 0.5, mu: 0, x0: 0.1 }, nota: 'Senza attrito ½kx₀² = ½mv²: v = 0,1·√(200/0,5) = 2 m/s quando x = 0.' },
 { id: 'b5-S6.6', nome: 'molla compressa di 12μmg/k', par: { k: 100, m: 1, mu: 0.2, x0: -0.23544 }, nota: 'x₀ = −12μmg/k: l’ampiezza passa da 12 a 10, 8, 6, 4, 2, 0 volte μmg/k, quindi 6 mezze oscillazioni e molla a riposo alla fine.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'molla', nome: 'Blocco legato a una molla su un piano con attrito', file: 'molla-attrito',
  intro: 'Prendi il blocco, comprimi o allunga la molla e lascialo con ▶. A ogni mezza oscillazione l’attrito toglie la stessa ampiezza, 2μmg/k, finché la molla non riesce più a muoverlo.',
  par: { k: 100, m: 1, mu: 0.2, x0: -0.23544 }, larga: [860, 440], stretta: [390, 300], riserva: 92,
  modello: modello, durata: durata, ciclo: function (st) { return st.p.mu === 0; }, disegna: disegna,
  compiti: COMPITI,
  vedi: [['forze', 'Forze'], ['vel', 'Velocità'], ['fascia', 'Fascia ±μmg/k'], ['traccia', 'Punti d’inversione']],
  comandi: function (C) {
   return [C.gruppo('Blocco e molla', [C.cur('x0', { nome: 'posizione x₀', min: -50, max: 50, passo: 0.1, scala: 100, unita: 'cm', dec: 1 }), C.cur('mu', { nome: 'attrito μ', min: 0, max: 0.6, passo: 0.01, dec: 2 }),
    C.cur('k', { nome: 'molla k', min: 10, max: 400, passo: 10, unita: 'N/m', dec: 0 }), C.cur('m', { nome: 'massa m', min: 0.5, max: 5, passo: 0.5, unita: 'kg', dec: 1 }), C.nota('x < 0: molla compressa, x > 0: molla allungata. Attrito statico e dinamico sono uguali.')])];
  },
  maniglie: function (S, st, A) { var z = S.car0; return z ? [A.man({ par: 'x0', nome: 'blocco', x: z.bx, y: z.cy, r: z.lato * 0.72, segno: 0, cursore: 'ew-resize', val: function (x) { return (x - z.X0) / z.k; }, passo: 0.001, min: -0.5, max: 0.5, scala: 100, unita: 'cm', dec: 1 })] : []; },
  letture: [{ id: 'x', nome: 'posizione', unita: 'cm', t: false }, { id: 'v', nome: 'velocità', unita: 'm/s', t: false }, { id: 'fe', nome: 'forza della molla', unita: 'N', t: false }, { id: 'fa', nome: 'attrito', unita: 'N', t: false }, { id: 'q', nome: 'calore', unita: 'J', t: false }],
  valori: function (st) { var q = stato(st.p, st.M, st.t); return { x: F.dec(q.x * 100, 1), v: n3(q.v), fe: n3(q.Fel), fa: n3(q.A), q: n3(q.Q) }; },
  grandezze: [{ id: 'T', nome: 'periodo (due mezze oscillazioni)', unita: 's', num: function (st) { return 2 * st.M.mezzo; } }, { id: 'vm', nome: 'velocità più grande', unita: 'm/s', num: function (st) { return Math.max(0, Math.abs(st.p.x0) - st.M.d) * Math.sqrt(st.p.k / st.p.m); } }, { id: 'xf', nome: 'posizione in cui si ferma', unita: 'cm', num: function (st) { return st.M.d > 0 ? 100 * st.M.M.fine : NaN; } },
   { id: 'Q', nome: 'calore in tutto', unita: 'J', num: function (st) { return st.M.d > 0 ? 0.5 * st.p.k * (st.p.x0 * st.p.x0 - st.M.M.fine * st.M.M.fine) : NaN; } }], dipende: [['x0', 'T']],
  leggi: function (p, M) {
   var va = Math.abs(p.x0) > M.d, n = M.M.mezze, si = 'si muove: $k |x₀| > μ m g$', no = 'la molla non vince l’attrito: $k |x₀| ≤ μ m g$'; return { T: 'T = 2 π √(m/k)' + (M.d > 0 ? '; l’attrito non la cambia' : ''), vm: va ? 'v = (|x₀| − μ m g/k) √(k/m); ' + si : 'v = 0; ' + no,
    xf: va ? 'x = (−1)^n (x₀ ' + (p.x0 > 0 ? '−' : '+') + ' 2 n μ m g/k); $n = ' + n + '$ mezze oscillazioni prima di fermarsi' : 'x = x₀; ' + no, Q: va ? 'Q = ½ k (x₀² − x²); $x$ è dove si ferma, $x₀$ da dove parte' : 'Q = 0; ' + no };
  },
  conti: function (st) {
   var p = st.p, M = st.M, q = M.M; if (!(M.d > 0)) return [['senza attrito', 'oscilla per sempre tra ±' + n3(Math.abs(p.x0) * 100) + ' cm con T = 2π√(m/k) = <b>' + n3(2 * M.mezzo) + ' s</b>']];
   return [['μmg/k', n3(p.mu) + '·' + n3(p.m) + '·9,81/' + n3(p.k) + ' = <b>' + n3(M.d * 100) + ' cm</b>; x₀ è ' + n3(Math.abs(p.x0) / M.d) + ' volte tanto'],
    ['si inverte in', q.punti.slice(0, 14).map(function (x) { return n3(x * 100); }).join(' → ') + (q.punti.length > 14 ? ' …' : '') + ' cm (ogni volta 2μmg/k in meno)'],
    ['si ferma', 'dove |x| ≤ μmg/k: x = <b>' + n3(q.fine * 100) + ' cm</b> dopo <b>' + q.mezze + '</b> mezze oscillazioni, in ' + n3(q.mezze * M.mezzo) + ' s'],
    ['ogni mezza oscillazione', 'dura π√(m/k) = <b>' + n3(M.mezzo) + ' s</b>, anche con l’attrito'],
    ['calore in tutto', '½k(x₀² − x_fine²) = <b>' + n3(0.5 * p.k * (p.x0 * p.x0 - q.fine * q.fine)) + ' J</b> = μmg per la strada fatta']];
  },
  grafici: [{ titolo: 'Posizione nel tempo: le ampiezze calano in linea retta', nome: 'posizione del blocco nel tempo', alto: 175,
   dati: function (st) { var p = st.p, M = st.M, T = st.T || M.mezzo * 2, A0 = Math.abs(p.x0) * 100, D = M.d * 100; return { x: { nome: 't', unita: 's', min: 0, max: T * 1.06 }, y: { nome: 'x', unita: 'cm' }, serie: [{ id: 'x', nome: 'x(t)', colore: F.C.uno, f: function (t) { return stato(p, M, Math.min(t, st.T || 0)).x * 100; } }].concat(M.d > 0 && st.T ? [{ id: 'a', nome: 'ampiezza |x₀| − 2nμmg/k', colore: '#b8c1e3', tratto: [3, 5], largo: 1.4, muta: true, f: function (t) { return Math.max(0, A0 - 2 * D * t / M.mezzo); } }, { id: 'b', nome: 'ampiezza', colore: '#b8c1e3', tratto: [3, 5], largo: 1.4, muta: true, f: function (t) { return -Math.max(0, A0 - 2 * D * t / M.mezzo); } }] : []), segni: M.d > 0 ? [{ y: D, nome: 'μmg/k', colore: '#ff9a3c' }, { y: -D, colore: '#ff9a3c' }] : [] }; },
   istante: function (st) { return { punti: [{ x: st.t, y: stato(st.p, st.M, st.t).x * 100, colore: '#fff' }] }; } }],
  descrivi: function (st) { var q = stato(st.p, st.M, st.t); return 'Blocco in x = ' + g.Lab.dec(q.x * 100, 1) + ' cm, velocità ' + n3(q.v) + ' m/s, molla ' + n3(q.Fel) + ' N, attrito ' + n3(q.A) + ' N, calore prodotto ' + n3(q.Q) + ' J.' + (st.T ? st.M.d > 0 ? ' Si ferma in ' + n3(st.M.M.fine * 100) + ' cm dopo ' + st.M.M.mezze + ' mezze oscillazioni.' : ' Senza attrito non si ferma.' : ' Resta fermo.'); },
  domande: [['mstop', 'dove si ferma'], ['mnum', 'quante mezze oscillazioni']], genera: function (t) { return K5().genMolla(t); },
  sfide: function (A, st) {
   return [
    { nome: 'Alla fine, molla a riposo', testo: 'Comprimi la molla di almeno 5 cm e lascia il blocco in modo che si fermi proprio dove la molla è a riposo (errore 1 mm).', prepara: A.sfida({ x0: -0.05 }, { fissi: ['k', 'm', 'mu'] }),
     verifica: function () { var f = st.M.M.fine * 100, ok = Math.abs(f) <= 0.1 && st.p.x0 <= -0.05; return { ok: ok, testo: 'Si ferma in x = ' + n3(f) + ' cm.' + (st.p.x0 > -0.05 ? ' La compressione è meno di 5 cm.' : '') }; },
     aiuto: 'L’ampiezza cala di 2μmg/k = 3,92 cm ogni volta: parti da un multiplo.', mostra: function () { A.metti({ x0: -0.118 }, { via: true }); }, spiega: 'Per esempio x₀ = −3·2μmg/k = −11,8 cm: dopo 3 mezze oscillazioni arriva a 0.' },
    { nome: 'Il massimo senza partire', testo: 'Allunga la molla il più possibile senza che il blocco si muova quando lo lasci (entro il 5% dal limite).', prepara: A.sfida({ k: 60, m: 2, mu: 0.3, x0: 0.02 }, { fissi: ['k', 'm', 'mu'] }),
     verifica: function () { var d = st.M.d, x = st.p.x0; return { ok: x > 0 && x <= d && x >= 0.95 * d, testo: x > d ? 'Si muove: la molla tira con ' + n3(60 * x) + ' N, più dell’attrito massimo.' : 'Resta fermo, con la molla che tira ' + n3(60 * Math.abs(x)) + ' N su ' + n3(d * 60) + ' N possibili.' }; },
     aiuto: 'Al limite kx = μmg.', mostra: function () { A.metti({ x0: 0.098 }); }, spiega: 'x = μmg/k = 0,3·2·9,81/60 = 9,81 cm.' },
    { nome: 'Quattro e stop', testo: 'Con k = 100 N/m, m = 1 kg e μ = 0,2 fai fare al blocco esattamente 4 mezze oscillazioni.', prepara: A.sfida({ x0: -0.3 }, { fissi: ['k', 'm', 'mu'] }),
     verifica: function () { var n = st.M.M.mezze; return { ok: n === 4, testo: 'Ne fa ' + n + '.' }; }, aiuto: 'Dopo 4 mezze oscillazioni deve restare |x| ≤ μmg/k, dopo 3 no.', mostra: function () { A.metti({ x0: -0.157 }, { via: true }); }, spiega: 'Serve 7μmg/k < |x₀| ≤ 9μmg/k, cioè tra 13,7 e 17,7 cm.' },
    { nome: 'Scopri l’attrito', testo: 'Molla da 40 N/m, blocco da 1 kg, lasciato a −30 cm: scegli μ perché si fermi alla prima inversione, a +10 cm (errore 3 mm).', prepara: A.sfida({ k: 40, m: 1, mu: 0.1, x0: -0.3 }, { fissi: ['k', 'm', 'x0'] }),
     verifica: function () { var q = st.M.M; return { ok: q.mezze === 1 && Math.abs(q.fine - 0.1) <= 0.003, testo: 'Si ferma in ' + n3(q.fine * 100) + ' cm dopo ' + q.mezze + (q.mezze === 1 ? ' mezza oscillazione.' : ' mezze oscillazioni.') }; },
     aiuto: 'Energia persa: ½k(0,30² − 0,10²) = μmg·0,40.', mostra: function () { A.metti({ mu: 0.41 }, { via: true }); }, spiega: '|x₀| − 2μmg/k = 10 cm ⇒ μmg/k = 10 cm ⇒ μ = 0,41.' }];
  }
 });
}
g.FisLab5 = g.FisLab5 || {}; g.FisLab5.molla = { mount: mount, compiti: COMPITI, _core: { modello: modello, durata: durata, stato: stato } };
if (typeof module !== 'undefined') module.exports = g.FisLab5.molla;
})(typeof window !== 'undefined' ? window : globalThis);
