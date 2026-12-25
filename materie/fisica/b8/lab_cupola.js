/* Fisica · Blocco 8 · Corpo che rotola giù dalla cima di una cupola fissa: la forza normale cala fino a zero, il corpo si stacca e vola.
 * Moto da motoCupola e formule da cupola (atlante.js); parte da 3° con la velocità data dall'energia. Test: tests/lab_fisica_b8_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), GR = 9.81, PI = Math.PI, RAD = PI / 180;
function K8() { return (g.AtlasFisB8 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }
var ORD = ['sfera', 'cilindro', 'guscio', 'anello'], NOMI = { sfera: 'sfera piena', cilindro: 'cilindro pieno', guscio: 'guscio sferico', anello: 'anello' }, CORTI = { sfera: 'sfera', cilindro: 'cilindro', guscio: 'guscio', anello: 'anello' }, FR = { sfera: '2/5', cilindro: '1/2', guscio: '2/3', anello: '1' };
var COL = { sfera: F.C.due, cilindro: F.C.tre, guscio: F.C.uno, anello: F.C.quattro }, TR = { sfera: undefined, cilindro: [9, 4], guscio: [5, 4], anello: [2, 4] };

function modello(p) { var Q = K8().motoCupola(p), R = K8().cupola(p), z = Q.f(Q.T); return { R: R, T: Q.T, tS: Q.tStacco, f: Q.f, k: K8().CORPI[p.corpo].k, xt: z[0], E: p.m * GR * (R.D - p.r) }; }
/* origine nel centro della cupola, y verso l'alto; th = angolo dalla verticale (°) finché tocca */
function stato(p, M, t) {
 var z = M.f(t), via = t > M.tS + 1e-12, R = M.R, q = { x: z[0], y: z[1], fi: z[2], via: via }, u; q.th = via ? R.thd : Math.atan2(z[0], z[1]) / RAD;
 if (via) { u = t - M.tS; q.vx = R.vd * Math.cos(R.thd * RAD); q.vy = -R.vd * Math.sin(R.thd * RAD) - GR * u; q.w = R.wd; q.N = 0; q.f = 0; } else { var v = R.v(q.th); q.vx = v * Math.cos(q.th * RAD); q.vy = -v * Math.sin(q.th * RAD); q.w = v / p.r; q.N = Math.max(0, R.N(q.th)); q.f = R.attrito(q.th); }
 q.v = Math.hypot(q.vx, q.vy); q.Kt = 0.5 * p.m * q.v * q.v; q.Kr = 0.5 * M.k * p.m * p.r * p.r * q.w * q.w; q.U = p.m * GR * (q.y - p.r); return q;
}
/* istante in cui il corpo passa per l'angolo th (°), prima del distacco */
function quando(p, M, th) { var a = 0, b = M.tS, i, m; for (i = 0; i < 60; i++) { m = (a + b) / 2; if (stato(p, M, m).th < th) a = m; else b = m; } return (a + b) / 2; }

function disegna(S, st) {
 var p = st.p, M = st.M, R = M.R, cop = st.cop, q = stato(p, M, cop && st.ex && st.ex.tipo === 'dnorm' ? quando(p, M, st.ex.par.th) : st.t), s2 = S.stretta, x = S.x, yf = s2 ? 238 : 378, k = st.tieni || Math.min((s2 ? 362 : 470) / (p.Rc + Math.max(M.xt, p.Rc) + p.r + 0.04), (s2 ? 200 : 322) / (p.Rc + 2 * p.r)), cx = (s2 ? 14 : 22) + p.Rc * k, r = Math.max(p.r * k, s2 ? 6 : 8), D = p.Rc * k + r, i;
 function posto(z) { return z.via ? [cx + z.x * k + (r - p.r * k) * Math.sin(R.thd * RAD), Math.min(yf - z.y * k, yf - r)] : [cx + D * Math.sin(z.th * RAD), yf - D * Math.cos(z.th * RAD)]; }
 // cupola
 F.suolo(S, yf, s2 ? { h: 14 } : { h: 26 }); var gr = x.createRadialGradient(cx - p.Rc * k * 0.3, yf - p.Rc * k * 0.7, 4, cx, yf, p.Rc * k); gr.addColorStop(0, '#7f92dc'); gr.addColorStop(1, '#33407a'); x.save(); x.beginPath(); x.arc(cx, yf, p.Rc * k, PI, 2 * PI); x.closePath(); x.fillStyle = gr; x.fill(); x.strokeStyle = 'rgba(200,214,255,.85)'; x.lineWidth = 1.8; x.stroke(); x.restore();
 var C = posto(q), a0 = q.via ? R.thd : q.th; S.riga(cx, yf, cx, yf - p.Rc * k - (s2 ? 6 : 10), 'rgba(255,255,255,.35)', 1.3, [4, 5]);
 if (!cop && st.vedi.stacco) { S.riga(cx, yf, cx + (D + r + (s2 ? 8 : 16)) * Math.sin(R.thd * RAD), yf - (D + r + (s2 ? 8 : 16)) * Math.cos(R.thd * RAD), 'rgba(255,181,107,.75)', 1.8, [7, 6]); if (s2) S.scrivi(g.Lab.dec(R.thd, 1) + '°', cx + (D + r + 12) * Math.sin(R.thd * RAD), yf - (D + r + 12) * Math.cos(R.thd * RAD), { d: 13, p: 700, c: '#ffb56b', f: 'rgba(9,13,30,.7)' }); else S.scrivi('si stacca a ' + g.Lab.dec(R.thd, 1) + '°', cx + D * 0.6 * Math.sin(R.thd * RAD) + 4, yf - D * 0.6 * Math.cos(R.thd * RAD) + 28, { a: 'center', d: 13, p: 700, c: '#ffb56b', f: 'rgba(9,13,30,.84)' }); }
 if (!q.via) S.riga(cx, yf, C[0], C[1], 'rgba(255,255,255,.35)', 1.3, [4, 5]); F.angolo(S, cx, yf, s2 ? 32 : 54, PI / 2 - a0 * RAD, PI / 2, ''); S.scrivi('θ = ' + g.Lab.dec(a0, 0) + '°', cx - (s2 ? 6 : 9), yf - (s2 ? 34 : 58), { a: 'right', d: s2 ? 13 : 14.5, p: 700, c: '#ffffff', f: 'rgba(9,13,30,.6)' });
 if (!cop && st.vedi.traccia && st.t > 0) F.traccia(S, function (t) { return posto(stato(p, M, t)); }, st.t, F.passoTraccia(M.T), { col: 'rgba(255,255,255,.85)', r: s2 ? 2.2 : 3 });
 F.ruota(S, C[0], C[1], r, -q.fi, p.corpo, COL[p.corpo]); var e = [Math.sin(q.th * RAD), Math.cos(q.th * RAD)], P = [C[0] - r * e[0], C[1] + r * e[1]]; S.car0 = { cx: cx, yf: yf, k: k, C: C, r: r, via: q.via, D: D };
 if (st.vedi.forze) { var kf = (s2 ? 46 : 82) / (p.m * GR); F.vettore(S, C[0], C[1], 0, -p.m * GR * kf, 'mg', F.C.peso, { d: 13 }); if (!cop && !q.via) { F.vettore(S, P[0], P[1], q.N * kf * e[0], q.N * kf * e[1], 'N', F.C.normale, { d: 13 }); F.vettore(S, P[0], P[1], -q.f * kf * e[1], q.f * kf * e[0], 'f', F.C.attrito, { d: 13 }); } }
 if (!cop && st.vedi.v && st.t > 0) { var kv = (s2 ? 40 : 70) / Math.max(R.vd, stato(p, M, M.T).v); F.vettore(S, C[0], C[1], q.vx * kv, q.vy * kv, 'v', F.C.v); }
 // riquadro: chi vince verso il centro
 var a = s2 ? 12 : 512, w = s2 ? 366 : 334, y = s2 ? 264 : 18, P1 = p.m * GR, tira = q.via ? 0 : P1 * Math.cos(q.th * RAD), serve = q.via ? 0 : p.m * Math.pow(R.v(q.th), 2) / R.D;
 y += F.barre(S, a, y, w, [{ nome: 'il peso tira verso il centro: mg cos θ', v: tira, col: F.C.peso, testo: q.via ? '–' : n3(tira) + ' N' }, { nome: 'per curvare serve mv²/(R + r)', v: serve, col: F.C.v, testo: q.via ? '–' : n3(serve) + ' N' }], { max: P1, h: s2 ? 9 : 15, coperto: cop }) + 2;
 if (!cop) S.scrivi(q.via ? 'staccato: N = 0, adesso vola' : (s2 ? 'quello che avanza lo tiene N = ' : 'quello che avanza lo regge la cupola: N = ') + n3(q.N) + ' N', a, y + 12, { d: s2 ? 13 : 14, p: 700, c: q.via ? '#ffb56b' : F.C.normale }); y += s2 ? 22 : 34;
 y += F.nastro(S, a, y, w, [{ nome: 'va avanti', v: q.Kt, col: F.E.K }, { nome: 'gira', v: q.Kr, col: F.E.Kr, righe: true }, { nome: 'U', v: q.U, col: F.E.U }], { titolo: cop ? 'energia' : 'energia ' + n3(M.E) + ' J, contata da terra', coperto: cop, tot: M.E, h: s2 ? 14 : 24 }) + 18;
 if (!cop && !s2) { var ms = q.via ? 0 : R.muServe(q.th); F.pannello(S, a - 10, y, w + 20, 82); S.scrivi(q.via ? 'In volo continua a girare a ' + n3(q.w) + ' rad/s.' : 'Per rotolare qui serve attrito μ ≥ ' + (ms > 99 ? 'enorme' : n3(ms)), a, y + 24, { d: 14, p: 600, c: ms > 1 ? '#ffb56b' : '#dfe7ff' }); S.scrivi('Vicino al distacco N va a zero: nessun attrito basta e', a, y + 47, { d: 13, c: '#b8c1e3' }); S.scrivi('un corpo vero striscia un attimo prima di staccarsi.', a, y + 65, { d: 13, c: '#b8c1e3' }); }
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(8, 'cupola', [
 { id: 'b8-S9.39', nome: 'pallina su una semisfera', par: { corpo: 'sfera', Rc: 1, r: 0.1, m: 1 }, nota: 'Si stacca a cos θ = 10/17 (54,0°) con ω = √(10g(R + r)/(17r²)): con R = 1 m e r = 0,1 m fa 25,2 rad/s.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'cupola', nome: 'Corpo che rotola giù da una cupola', file: 'cupola',
  intro: 'Fai scendere il corpo, oppure prendilo e spostalo lungo la cupola: la spinta N cala finché il corpo si stacca.',
  par: { corpo: 'cilindro', Rc: 1, r: 0.1, m: 1 }, larga: [860, 416], stretta: [390, 414], quota: 0.52,
  modello: modello, durata: function (p, M) { return M.T; }, ritmo: function (p, T) { return T < 2.5 ? 0.5 : 1; }, disegna: disegna,
  compiti: COMPITI,
  vedi: [['forze', 'Forze'], ['v', 'Velocità'], ['stacco', 'Angolo del distacco'], ['traccia', 'Foto in sequenza']],
  comandi: function (C) { return [C.gruppo('Corpo e cupola', [C.menu('corpo', { nome: 'corpo', opzioni: ORD.map(function (k) { return [k, NOMI[k] + ' · I = ' + (k === 'anello' ? '' : FR[k] + '·') + 'mr²']; }) }), C.cur('Rc', { nome: 'cupola R', min: 0.5, max: 3, passo: 0.01, unita: 'm', dec: 2 }), C.cur('r', { nome: 'corpo r', min: 0.02, max: 0.3, passo: 0.01, unita: 'm', dec: 2 }), C.cur('m', { nome: 'massa m', min: 0.5, max: 10, passo: 0.5, unita: 'kg', dec: 1 }), C.nota('Parte quasi da fermo (a 3° dalla cima) e rotola senza strisciare.')])]; },
  maniglie: function (S, st, A) {
   var z = S.car0, s2 = S.stretta, p = st.p, M = st.M, K = []; if (!z) return K; function tieni() { st.tieni = z.k; } function molla() { st.tieni = null; } function vai(th) { A.tempo(quando(p, M, F.lim(th, 3, M.R.thd))); }
   if (!z.via) K.push({ id: 'pos', nome: 'corpo: posizione sulla cupola', x: z.C[0], y: z.C[1], verso: 'gira', r: Math.max(z.r + 4, 16), segno: 0, muovi: function (x, y) { vai(Math.atan2(x - z.cx, Math.max(z.yf - y, 1)) / RAD); }, passo: function (dx, dy, gr) { vai(stato(p, M, st.t).th + (dx + dy) * (gr ? 5 : 1)); }, valore: function () { return g.Lab.dec(stato(p, M, st.t).th, 0) + '° dalla cima'; } });
   if (st.t === 0) K.push(A.man({ id: 'Rc', par: 'Rc', nome: 'bordo della cupola: raggio', x: z.cx - p.Rc * z.k * 0.866, y: z.yf - p.Rc * z.k * 0.5, verso: 'gira', r: s2 ? 10 : 12, segnoX: -1, inizio: tieni, fine: molla, val: function (x, y) { return Math.hypot(x - z.cx, y - z.yf) / z.k; }, passo: 0.01, min: 0.5, max: 3, unita: 'm', dec: 2 }));
   return K;
  },
  letture: [{ id: 'th', nome: 'si stacca a', unita: '°' }, { id: 'vd', nome: 'v al distacco', unita: 'm/s' }, { id: 'wd', nome: 'ω al distacco', unita: 'rad/s' }, { id: 'N', nome: 'N adesso', unita: 'N', t: false }, { id: 'x', nome: 'tocca terra a', unita: 'm' }],
  valori: function (st) { var M = st.M, q = stato(st.p, M, st.t); return { th: F.dec(M.R.thd, 1), vd: n3(M.R.vd), wd: n3(M.R.wd), N: n3(q.N), x: n3(M.xt) }; },
  dipende: [['Rc', 'th']],
  leggi: function (p) {
   var k = '; con $k = ' + FR[p.corpo] + '$, cioè $I = ' + (p.corpo === 'anello' ? '' : 'k ') + 'm r²$'; return { th: 'cos θ = 2/(3 + k)' + k, vd: 'v = √(2 g (R + r)/(3 + k))' + k, wd: 'ω = √(2 g (R + r)/(3 + k))/r' + k, x: '; Una formula breve non c’è: dal distacco in poi è un proiettile, che parte con la velocità e dalla quota di quel momento.' };
  },
  conti: function (st) {
   var p = st.p, R = st.M.R, k = st.M.k; return [['raggio giusto', 'il centro gira su un cerchio di raggio D = R + r = ' + n3(R.D) + ' m, non R'], ['energia', 'mgD(1 − cos θ) = ½(1 + k)mv² con k = ' + FR[p.corpo]], ['verso il centro', 'mg cos θ − N = mv²/D ⇒ N = mg[cos θ − 2(1 − cos θ)/(1 + k)]'],
    ['distacco', 'N = 0 ⇒ cos θ = 2/(3 + k) = ' + n3(R.cd) + ' ⇒ θ = <b>' + g.Lab.dec(R.thd, 1) + '°</b>: non dipende né da raggi né da massa'], ['velocità', 'v² = gD cos θ ⇒ v = <b>' + n3(R.vd) + ' m/s</b>, ω = v/r = <b>' + n3(R.wd) + ' rad/s</b>']];
  },
  grafici: [{ titolo: 'Quanto regge la cupola, corpo per corpo', nome: 'forza normale divisa per il peso in funzione dell’angolo', alto: 180,
   dati: function (st) { var p = st.p; return { x: { nome: 'θ', unita: '°', min: 0, max: 65 }, y: { nome: 'N/mg', unita: '', min: 0, max: 1 }, serie: ORD.map(function (c) { var k = K8().CORPI[c].k; return { id: c, nome: CORTI[c], colore: COL[c], tratto: TR[c], f: function (a) { var u = Math.cos(a * RAD), n = u - 2 * (1 - u) / (1 + k); return n < 0 ? NaN : n; } }; }).concat([{ id: 'p', nome: 'punto che scivola', colore: '#c3ccec', tratto: [1, 5], f: function (a) { var n = 3 * Math.cos(a * RAD) - 2; return n < 0 ? NaN : n; } }]), segni: [{ x: st.M.R.thd, nome: 'distacco', colore: '#ffb56b' }] }; },
   istante: function (st) { var q = stato(st.p, st.M, st.t); return { punti: [{ x: q.th, y: q.N / st.p.m / GR, colore: COL[st.p.corpo] }] }; }, onx: function (a, st, A) { A.tempo(quando(st.p, st.M, F.lim(a, 3, st.M.R.thd))); } },
   { titolo: 'Attrito che serve per continuare a rotolare', nome: 'coefficiente di attrito necessario in funzione dell’angolo', alto: 140,
    dati: function (st) { var R = st.M.R; return { x: { nome: 'θ', unita: '°', min: 0, max: 65 }, y: { nome: 'μ', unita: '', min: 0, max: 2 }, serie: [{ id: 'm', nome: CORTI[st.p.corpo], colore: F.C.attrito, f: function (a) { var m = R.muServe(a); return a >= R.thd || m > 2 ? NaN : m; } }], segni: [{ x: R.thd, nome: 'distacco', colore: '#ffb56b' }] }; },
    istante: function (st) { var q = stato(st.p, st.M, st.t); return { punti: q.via ? [] : [{ x: q.th, y: Math.min(st.M.R.muServe(q.th), 2) }] }; } }],
  descrivi: function (st) { var p = st.p, M = st.M, q = stato(p, M, st.t); return 'Cupola di raggio ' + n3(p.Rc) + ' m con un corpo che rotola: ' + NOMI[p.corpo] + ' di raggio ' + n3(p.r) + ' m e ' + n3(p.m) + ' kg. ' + (q.via ? 'Si è staccato e vola a ' + n3(q.v) + ' m/s, a ' + n3(q.y) + ' m da terra.' : 'È a ' + g.Lab.dec(q.th, 0) + ' gradi dalla cima, va a ' + n3(q.v) + ' m/s, la cupola lo regge con ' + n3(q.N) + ' N.') + ' Si stacca a ' + g.Lab.dec(M.R.thd, 1) + ' gradi e tocca terra a ' + n3(M.xt) + ' m dal centro della cupola.'; },
  domande: [['dang', 'angolo del distacco'], ['dvel', 'velocità al distacco'], ['dnorm', 'forza normale']], genera: function (t) { return K8().genCupola(t); },
  daDomanda: function (e, p) { p.corpo = e.par.corpo; p.Rc = e.par.Rc; p.r = e.par.r; p.m = e.par.m; return p; },
  momento: function (e, st) { return e.tipo === 'dnorm' ? quando(st.p, st.M, e.par.th) : st.M.tS; },
  sfide: function (A, st) {
   return [
    { nome: 'Stacco a 3 m/s', testo: 'Cilindro di raggio 0,10 m: quanto deve essere grande la cupola perché si stacchi a 3,00 m/s (errore 1%)?', prepara: A.sfida({ corpo: 'cilindro', Rc: 1, r: 0.1, m: 1 }, { fissi: ['corpo', 'r'] }),
     verifica: function () { var v = st.M.R.vd; return { ok: Math.abs(v - 3) <= 0.03, testo: 'Si stacca a ' + n3(v) + ' m/s.' }; },
     aiuto: 'Al distacco N = 0, quindi v² = g(R + r)cos θ con cos θ = 2/(3 + k).', mostra: function () { A.metti({ Rc: 1.51 }, { via: true }); }, spiega: 'R + r = 9·3,5/(2·9,81) = 1,606 m ⇒ R = 1,51 m.' },
    { nome: 'Chi resiste di più', testo: 'Trova il corpo che resta attaccato alla cupola fino a 60°.', prepara: A.sfida({ corpo: 'sfera', Rc: 1, r: 0.1, m: 1 }),
     verifica: function () { var a = st.M.R.thd; return { ok: Math.abs(a - 60) <= 0.5, testo: 'Questo si stacca a ' + g.Lab.dec(a, 1) + '°.' }; },
     aiuto: 'Più energia va a girare, più lentamente scende.', mostra: function () { A.metti({ corpo: 'anello' }, { via: true }); }, spiega: 'Per l’anello k = 1: cos θ = 2/4 ⇒ 60°. Con lo stesso angolo ha meno velocità, quindi serve meno forza per curvare.' },
    { nome: 'Metà del peso', testo: 'Sfera piena: spostala (o usa il cursore del tempo) fin dove la cupola la regge con metà del suo peso (errore 0,02·mg).', prepara: A.sfida({ corpo: 'sfera', Rc: 1, r: 0.1, m: 2 }, { fissi: ['corpo', 'm'] }),
     verifica: function () { var q = stato(st.p, st.M, st.t), n = q.N / st.p.m / GR; return { ok: Math.abs(n - 0.5) <= 0.02, testo: 'A ' + g.Lab.dec(q.th, 0) + '° la cupola regge il ' + g.Lab.dec(100 * n, 0) + '% del peso.' }; },
     aiuto: 'N/mg = cos θ − 2(1 − cos θ)/(1 + k) con k = 2/5.', mostra: function () { A.tempo(quando(st.p, st.M, 37.4)); }, spiega: 'cos θ(1 + 2/1,4) = 0,5 + 2/1,4 ⇒ cos θ = 0,794 ⇒ θ = 37,4°.' },
    { nome: 'Atterra a 2 metri', testo: 'Sfera di raggio 0,10 m: scegli la cupola perché la sfera tocchi terra a 2,00 m dal suo centro (errore 2 cm).', prepara: A.sfida({ corpo: 'sfera', Rc: 1, r: 0.1, m: 1 }, { fissi: ['corpo', 'r'] }),
     verifica: function () { var d = st.M.xt; return { ok: Math.abs(d - 2) <= 0.02, testo: 'Tocca terra a ' + n3(d) + ' m.' }; },
     aiuto: 'Se la cupola cresce, tutto il volo cresce quasi in proporzione: fai una prova e correggi.', mostra: function () { A.metti({ Rc: SOL }, { via: true }); }, spiega: 'Con R = 1 m atterra a 1,16 m. In proporzione servirebbe R = 2/1,16 = 1,72 m, che porta a 1,95 m; correggendo si arriva a R = 1,76 m.' }];
  }
 });
}
var SOL = 1.76; // cupola che fa atterrare la sfera di raggio 0,10 m a 2,00 m (ricalcolata nel test)
g.FisLab8 = g.FisLab8 || {}; g.FisLab8.cupola = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, quando: quando, SOL: SOL } };
if (typeof module !== 'undefined') module.exports = g.FisLab8.cupola;
})(typeof window !== 'undefined' ? window : globalThis);
