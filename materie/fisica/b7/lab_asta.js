/* Fisica · Blocco 7 · Asta incernierata a un estremo e lasciata cadere: θ è l'angolo sotto l'orizzontale. Fino alla verticale il moto è motoAsta
 * (atlante.js); dopo l'asta risale dall'altra parte e torna, per simmetria. Accanto cade un sasso lasciato dalla punta nello stesso istante.
 * Forza del perno da asta().reaz. Test: tests/lab_fisica_b7_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), GR = 9.81, PI = Math.PI, RAD = PI / 180;
function K7() { return (g.AtlasFisB7 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }

function modello(p) { var Q = K7().motoAsta(p); return { R: K7().asta(p), T1: Q.T, T: 4 * Q.T, f: Q.f, E: p.m * GR * p.L / 2 * (1 - Math.sin(p.th0 * RAD)) }; }
function stato(p, M, t) {
 var T = M.T1, u = ((t % (4 * T)) + 4 * T) % (4 * T), k, th, w; if (u <= T) { k = M.f(u); th = k[0]; w = k[1]; } else if (u <= 2 * T) { k = M.f(2 * T - u); th = PI - k[0]; w = k[1]; } else if (u <= 3 * T) { k = M.f(u - 2 * T); th = PI - k[0]; w = -k[1]; } else { k = M.f(4 * T - u); th = k[0]; w = -k[1]; }
 var g1 = th / RAD, r = M.R.reaz(g1), ax = Math.cos(th), ay = -Math.sin(th); // versore dell'asta, y verso l'alto
 return { th: th, w: w, al: M.R.al(g1), rx: r[0], ry: r[1], lungo: -(r[0] * ax + r[1] * ay), punta: [p.L * ax, p.L * ay], vPunta: p.L * w, K: 0.5 * p.m * p.L * p.L / 3 * w * w, U: p.m * GR * p.L / 2 * (1 - Math.sin(th)), sasso: [p.L * Math.cos(p.th0 * RAD), -p.L * Math.sin(p.th0 * RAD) - GR * t * t / 2] };
}

function disegna(S, st) {
 var p = st.p, M = st.M, q = stato(p, M, st.t), s2 = S.stretta, x = S.x, cop = st.cop, cx = s2 ? 150 : 240, cy = s2 ? 146 : 232, l = s2 ? 128 : 190, k = l / p.L, i, tip = st.ex && st.ex.tipo; function X(v) { return cx + v * k; } function Y(v) { return cy - v * k; }
 // goniometro
 x.save(); x.strokeStyle = 'rgba(120,145,215,.22)'; x.lineWidth = 1; x.beginPath(); x.arc(cx, cy, l, 0, 7); x.stroke(); x.restore(); for (i = -90; i < 270; i += 15) { var ca = Math.cos(i * RAD), sa = Math.sin(i * RAD); S.riga(cx + (l - 5) * ca, cy + (l - 5) * sa, cx + (l + (i % 45 ? 2 : 6)) * ca, cy + (l + (i % 45 ? 2 : 6)) * sa, 'rgba(160,180,240,.5)', 1.2); }
 S.riga(cx, cy, cx + l + 14, cy, 'rgba(160,180,240,.35)', 1.2, [5, 5]); S.riga(cx, cy, cx, cy + l + 14, 'rgba(160,180,240,.35)', 1.2, [5, 5]); if (Math.abs(q.th) > 0.03) F.angolo(S, cx, cy, s2 ? 34 : 50, -Math.max(q.th, 0), -Math.min(q.th, 0), Math.abs(q.th) > 0.4 ? 'θ' : ''); S.scrivi('θ = ' + g.Lab.dec(q.th / RAD, 0) + '°', S.x0 + (s2 ? 10 : 16), S.y0 + (s2 ? 24 : 32), { d: s2 ? 15 : 18, p: 700, c: '#dfe7ff' });
 if (!cop && st.vedi.traccia && st.t > 0) F.traccia(S, function (t) { var z = stato(p, M, t).punta; return [X(z[0]), Y(z[1])]; }, Math.min(st.t, 2 * M.T1), F.passoTraccia(2 * M.T1), { col: 'rgba(255,210,74,.8)', r: s2 ? 2.4 : 3 });
 // sasso lasciato dalla punta
 if (!cop && st.vedi.sasso) { var xs = X(q.sasso[0]) + (s2 ? 12 : 17), ys = Y(q.sasso[1]); S.riga(xs, Y(-p.L * Math.sin(p.th0 * RAD)), xs, Math.min(ys, S.y1), 'rgba(143,227,255,.4)', 1.4, [3, 5]); if (ys < S.y1 + 8) { F.palla(S, xs, ys, s2 ? 6 : 8, '#8fe3ff'); if (st.t === 0) S.scrivi('sasso', xs + (s2 ? 10 : 13), ys, { b: 'middle', d: 12.5, c: '#8fe3ff' }); } }
 // asta, perno, centro di massa
 var P = [X(q.punta[0]), Y(q.punta[1])], G = [(cx + P[0]) / 2, (cy + P[1]) / 2], sp = s2 ? 11 : 16, an = -q.th; F.blocco(S, G[0], G[1], l + sp * 0.6, sp, { ang: an, col: F.C.legno }); F.solido(S, [[cx - (s2 ? 16 : 24), S.y0], [cx + (s2 ? 16 : 24), S.y0], [cx + (s2 ? 6 : 9), cy], [cx - (s2 ? 6 : 9), cy]], { col: '#4a5da3', alfa: 0.55 }); F.cerchio(S, cx, cy, s2 ? 7 : 10, '#dfe7ff', '#08122b', 2); F.cerchio(S, G[0], G[1], s2 ? 3.5 : 5, '#ffffff', '#08122b', 1.4);
 S.car0 = { cx: cx, cy: cy, l: l, P: P };
 var top = p.m * GR * (1 + 1.5 * (1 - Math.sin(p.th0 * RAD))), kf = (s2 ? 78 : 128) / top;
 if (st.vedi.forze) { F.vettore(S, G[0], G[1], 0, -p.m * GR * kf, 'mg', F.C.peso); if (!cop) F.vettore(S, cx, cy, q.rx * kf, q.ry * kf, 'perno', F.C.tensione, { d: 13 }); }
 if (!cop && st.vedi.v && Math.abs(q.vPunta) > 0.02) { var kv = (s2 ? 48 : 76) / M.R.vPunta; F.vettore(S, P[0], P[1], -Math.sin(q.th) * q.vPunta * kv, -Math.cos(q.th) * q.vPunta * kv, 'v', F.C.v); }
 // riquadro: perno contro peso, energia
 var a = s2 ? 300 : 508, w = s2 ? 80 : 332, y = s2 ? 206 : 26; if (s2) { a = 12; w = 366; y = 316; }
 if (!s2) { y += F.barre(S, a, y, w, [{ nome: 'il perno regge', v: Math.hypot(q.rx, q.ry), col: F.C.tensione, testo: n3(Math.hypot(q.rx, q.ry)) + ' N' }, { nome: 'l’asta pesa', v: p.m * GR, col: F.C.peso, testo: n3(p.m * GR) + ' N' }], { max: top, h: 14, coperto: cop }) + 14; }
 y += F.nastro(S, a, y, w, [{ nome: 'K = ½Iω²', v: q.K, col: F.E.K }, { nome: 'U', v: q.U, col: F.E.U, righe: true }], { titolo: cop ? 'energia' : 'energia ' + n3(M.E) + ' J, contata dal punto più basso', coperto: cop, tot: M.E, h: s2 ? 14 : 24 }) + 22;
 if (!s2 && !cop) {
  F.pannello(S, a - 10, y, w + 20, 128); S.scrivi('la punta contro un corpo che cade', a, y + 22, { d: 13, c: '#b8c1e3' }); var at = Math.abs(p.L * q.al), r2 = at / GR; S.scrivi('accelerazione della punta lungo l’arco: ' + n3(r2) + 'g', a, y + 48, { d: 14.5, p: 600 });
  S.scrivi(r2 > 1 ? 'più di g: è l’asta che tira giù la punta,' : 'meno di g: il braccio del peso si è accorciato.', a, y + 74, { d: 13.5, c: r2 > 1 ? '#ffd24a' : '#dfe7ff' }); if (r2 > 1) S.scrivi('perché vicino al perno cade più piano.', a, y + 94, { d: 13.5, c: '#ffd24a' }); S.scrivi('a = L·α = (3/2)·g·cos θ', a, y + 116, { d: 13, c: '#b8c1e3' });
 }
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(7, 'asta', [
 { id: 'b7-Q13', nome: 'asta di 1 m lasciata orizzontale', par: { L: 1, m: 2, th0: 0 }, nota: 'Massa scelta qui: non conta. α = 3g/(2L) = 14,7 rad/s² appena lasciata; la punta parte a 3g/2, più di un sasso.' },
 { id: 'b7-Q14', nome: 'la punta quando passa in verticale', par: { L: 1, m: 2, th0: 0 }, nota: 'Porta l’asta a θ = 90°: ω = √(3g/L) = 5,42 rad/s, e con L = 1 m la punta va a 5,42 m/s.' },
 { id: 'b7-S9.19', nome: 'asta verticale che cade', par: { L: 2, m: 2, th0: -89 }, nota: 'Parte quasi dritta in piedi (a un grado): la forza verticale del perno si annulla a cos = 1/3 dalla verticale, cioè a θ = −19,5°.' },
 { id: 'ex-A2-2122-2a', nome: 'il tuffatore', par: { L: 2, m: 70, th0: -89 }, nota: 'Il tuffatore è un’asta di 2 m che cade rigida: i piedi si staccano quando si annulla la forza lungo il corpo, a cos = 3/5 dalla verticale (53,1°), cioè θ = −36,9°.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'asta', nome: 'Asta incernierata a un estremo che cade', file: 'asta-che-cade',
  intro: 'Prendi la punta dell’asta, scegli da dove parte e lasciala. Guarda la forza del perno e la gara con il sasso lasciato dalla punta nello stesso istante.',
  par: { L: 1.2, m: 2, th0: 0 }, larga: [860, 466], stretta: [390, 372], quota: 0.5,
  modello: modello, durata: function (p, M) { return M.T; }, ciclo: true, ritmo: function (p, T) { return T < 3 ? 0.5 : 1; }, disegna: disegna,
  compiti: COMPITI,
  vedi: [['forze', 'Forze'], ['v', 'Velocità della punta'], ['sasso', 'Sasso di confronto'], ['traccia', 'Traccia della punta']],
  comandi: function (C) { return [C.gruppo('Asta', [C.cur('th0', { nome: 'parte da θ₀', min: -85, max: 85, passo: 1, unita: '°', dec: 0, minVero: -89.5 }), C.cur('L', { nome: 'lunghezza L', min: 0.2, max: 3, passo: 0.1, unita: 'm', dec: 1 }), C.cur('m', { nome: 'massa m', min: 0.5, max: 100, log: true, cifre: 2, unita: 'kg' }), C.nota('θ = 0 è orizzontale, 90° appesa in basso, negativo sopra l’orizzontale.')])]; },
  maniglie: function (S, st, A) { var z = S.car0; if (!z || st.t > 0) return []; return [A.man({ id: 'th0', par: 'th0', nome: 'punta dell’asta: angolo di partenza', x: z.P[0], y: z.P[1], verso: 'gira', val: function (x, y) { return F.lim(Math.atan2(y - z.cy, Math.max(x - z.cx, 1)) / RAD, -85, 85); }, passo: 1, min: -85, max: 85, unita: '°', dec: 0, segnoY: -1 })]; },
  letture: [{ id: 'w', nome: 'velocità angolare', unita: 'rad/s', t: false }, { id: 'v', nome: 'velocità della punta', unita: 'm/s', t: false }, { id: 'al', nome: 'accel. angolare', unita: 'rad/s²', t: false }, { id: 'ry', nome: 'perno, in verticale', unita: 'N', t: false }, { id: 'l', nome: 'perno, lungo l’asta', unita: 'N', t: false }],
  valori: function (st) { var q = stato(st.p, st.M, st.t); return { w: n3(Math.abs(q.w)), v: n3(Math.abs(q.vPunta)), al: n3(q.al), ry: n3(q.ry), l: n3(q.lungo) }; },
  grandezze: [{ id: 'vp', nome: 'velocità della punta in basso', unita: 'm/s', num: function (st) { return st.M.R.vPunta; } }, { id: 'a0', nome: 'accel. angolare alla partenza', unita: 'rad/s²', num: function (st) { return st.M.R.alfa0; } }, { id: 'r0', nome: 'forza verticale del perno alla partenza', unita: 'N', num: function (st) { return st.M.R.Ry0; } },
   { id: 'rb', nome: 'forza del perno in basso', unita: 'N', num: function (st) { return st.M.R.reaz(90)[1]; } }], dipende: [['L', 'vp']],
  leggi: function () { return { vp: 'v = √(3 g L (1 − sin θ₀))', a0: 'α₀ = 3 g cos θ₀/(2 L)', r0: 'R_{y} = m g (1 − ¾ cos²θ₀)', rb: 'R = m g (5 − 3 sin θ₀)/2' }; },
  conti: function (st) {
   var p = st.p, R = st.M.R; return [['inerzia', 'rispetto al perno I = mL²/3 = <b>' + n3(p.m * p.L * p.L / 3) + ' kg·m²</b>'], ['appena parte', 'momento del peso mg(L/2)cos θ₀ = Iα ⇒ α = 3g cos θ₀/(2L) = <b>' + n3(R.alfa0) + ' rad/s²</b>'], ['perno, all’inizio', 'il CM accelera di (3/4)g cos θ₀: in verticale R = mg(1 − ¾cos²θ₀) = <b>' + n3(R.Ry0) + ' N</b>'],
    ['in basso', '½Iω² = mg(L/2)(1 − sin θ₀) ⇒ la punta passa a √(3gL(1 − sin θ₀)) = <b>' + n3(R.vPunta) + ' m/s</b>'], ['perno, in basso', 'mg + mω²L/2 = <b>' + n3(R.reaz(90)[1]) + ' N</b>, cioè ' + n3(R.reaz(90)[1] / p.m / GR) + ' volte il peso']];
  },
  grafici: [{ titolo: 'Forza del perno durante la caduta', nome: 'componenti della forza del perno in funzione dell’angolo', alto: 170,
   dati: function (st) { var p = st.p, R = st.M.R; return { x: { nome: 'θ', unita: '°', min: p.th0, max: 90 }, y: { nome: 'R/mg', unita: '' }, serie: [{ id: 'y', nome: 'verticale', colore: F.C.tensione, f: function (a) { return R.reaz(a)[1] / p.m / GR; } }, { id: 'x', nome: 'orizzontale', colore: '#8fe3ff', tratto: [6, 4], f: function (a) { return R.reaz(a)[0] / p.m / GR; } }], segni: [{ y: 1, nome: 'peso', colore: F.C.peso }] }; },
   istante: function (st) { var p = st.p, a = stato(p, st.M, st.t).th / RAD, R = st.M.R; if (a > 90) a = 180 - a; a = F.lim(a, p.th0, 90); return { punti: [{ x: a, y: R.reaz(a)[1] / p.m / GR, colore: F.C.tensione }, { x: a, y: R.reaz(a)[0] / p.m / GR, colore: '#8fe3ff' }] }; } },
   { titolo: 'Accelerazione della punta rispetto a g', nome: 'accelerazione della punta divisa per g in funzione dell’angolo', alto: 140,
    dati: function (st) { return { x: { nome: 'θ', unita: '°', min: -90, max: 90 }, y: { nome: 'a/g', unita: '', min: 0, max: 1.6 }, serie: [{ id: 'a', nome: 'a/g', colore: F.C.a, f: function (a) { return 1.5 * Math.cos(a * RAD); } }], segni: [{ y: 1, nome: 'caduta libera', colore: '#8fe3ff' }] }; },
    istante: function (st) { var a = stato(st.p, st.M, st.t).th / RAD; if (a > 90) a = 180 - a; return { punti: [{ x: a, y: 1.5 * Math.cos(a * RAD) }] }; } }],
  descrivi: function (st) { var p = st.p, q = stato(p, st.M, st.t); return 'Asta di ' + n3(p.m) + ' kg lunga ' + n3(p.L) + ' m, partita da ferma a ' + n3(p.th0) + ' gradi sotto l’orizzontale. Adesso è a ' + n3(q.th / RAD) + ' gradi e gira a ' + n3(Math.abs(q.w)) + ' rad/s, la punta va a ' + n3(Math.abs(q.vPunta)) + ' m/s. Il perno spinge con ' + n3(q.ry) + ' N in verticale e ' + n3(q.rx) + ' N in orizzontale; l’asta pesa ' + n3(p.m * GR) + ' N.'; },
  domande: [['aalfa', 'accelerazione angolare'], ['apunta', 'velocità della punta'], ['areaz', 'forza del perno']], genera: function (t) { return K7().genAsta(t); },
  daDomanda: function (e, p) { p.L = e.par.L; p.m = e.par.m; p.th0 = e.par.th0; return p; },
  momento: function (e, st) { return e.tipo === 'apunta' ? st.M.T1 : 0; },
  sfide: function (A, st) {
   return [
    { nome: 'Il perno regge metà', testo: 'Scegli da dove parte l’asta perché, appena lasciata, il perno regga in verticale metà del peso (errore 1%).', prepara: A.sfida({ L: 1.2, m: 2, th0: 0 }, { fissi: ['L', 'm'] }),
     verifica: function () { var r = st.M.R.Ry0 / st.p.m / GR; return { ok: Math.abs(r - 0.5) <= 0.012, testo: 'Regge il ' + g.Lab.dec(100 * r, 1) + '% del peso.' }; },
     aiuto: 'R = mg(1 − ¾cos²θ₀).', mostra: function () { A.metti({ th0: 35 }); }, spiega: 'cos²θ₀ = 2/3 ⇒ θ₀ = ±35,3°. Da orizzontale ne regge solo un quarto.' },
    { nome: 'Dieci metri al secondo', testo: 'Asta di 2 m: fai passare la punta in basso a 10 m/s (errore 1%).', prepara: A.sfida({ L: 2, m: 2, th0: 0 }, { fissi: ['L', 'm'] }),
     verifica: function () { var v = st.M.R.vPunta; return { ok: Math.abs(v - 10) <= 0.1, testo: 'La punta passa a ' + n3(v) + ' m/s.' }; },
     aiuto: 'v² = 3gL(1 − sin θ₀): devi partire più in alto dell’orizzontale.', mostra: function () { A.metti({ th0: -44 }, { via: true }); }, spiega: '1 − sin θ₀ = 100/(3·9,81·2) = 1,70 ⇒ sin θ₀ = −0,70 ⇒ θ₀ = −44,3°.' },
    { nome: 'Tre volte il peso', testo: 'Quando l’asta passa in basso il perno deve reggere 3 volte il suo peso (errore 1%). Da dove la lasci?', prepara: A.sfida({ L: 1.2, m: 2, th0: 30 }, { fissi: ['L', 'm'] }),
     verifica: function () { var r = st.M.R.reaz(90)[1] / st.p.m / GR; return { ok: Math.abs(r - 3) <= 0.03, testo: 'In basso regge ' + n3(r) + ' volte il peso.' }; },
     aiuto: 'In basso R = mg + mω²L/2, con ω² = 3g(1 − sin θ₀)/L.', mostra: function () { A.metti({ th0: -19 }, { via: true }); }, spiega: '1 + 1,5(1 − sin θ₀) = 3 ⇒ sin θ₀ = −1/3 ⇒ θ₀ = −19,5°. Da orizzontale sarebbero 2,5.' },
    { nome: 'Punta contro sasso', testo: 'Trova l’angolo di partenza con cui la punta accelera subito proprio di g lungo il suo arco (errore 1%).', prepara: A.sfida({ L: 1, m: 2, th0: 10 }, { fissi: ['L', 'm'] }),
     verifica: function () { var r = st.p.L * st.M.R.alfa0 / GR; return { ok: Math.abs(r - 1) <= 0.01, testo: 'La punta parte con ' + n3(r) + 'g.' }; },
     aiuto: 'Lα = (3/2)g cos θ₀.', mostra: function () { A.metti({ th0: 48 }); }, spiega: 'cos θ₀ = 2/3 ⇒ θ₀ = ±48,2°. Più vicino all’orizzontale la punta batte il sasso.' }];
  }
 });
}
g.FisLab7 = g.FisLab7 || {}; g.FisLab7.asta = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato } };
if (typeof module !== 'undefined') module.exports = g.FisLab7.asta;
})(typeof window !== 'undefined' ? window : globalThis);
