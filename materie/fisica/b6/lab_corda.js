/* Fisica · Blocco 6 · Una corda appesa che sfiora il piatto della bilancia e viene lasciata cadere (scheda 8, es. 15). La bilancia regge la parte
 * arrivata (λxg) e ferma gli anelli che arrivano (λv² = 2λgx): segna sempre il triplo del peso già arrivato. Formule da corda (atlante.js).
 * Test: tests/lab_fisica_b6_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), GR = 9.81, PI = Math.PI;
function K6() { return (g.AtlasFisB6 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }

function modello(p) { var R = K6().corda(p); return { R: R, T: 1.45 * R.tf, lam: p.m / p.L, peso: p.m * GR }; }
function stato(p, M, t) { var R = M.R, x = R.x(t), giu = t >= R.tf; return { x: x, v: giu ? 0 : GR * t, N: R.N(t), pesa: M.lam * x * GR, urto: giu ? 0 : 2 * M.lam * x * GR, giu: giu, max: t >= R.tf ? R.Nmax : R.N(t) }; }

function anelli(S, x, y0, y1, sp, sfasa) { // anelli da y0 (alto) a y1 (basso), alternati di piatto e di taglio
 var c = S.x, n = 0, y; c.save(); c.strokeStyle = '#ffd98a'; for (y = y1 - sfasa; y > y0 + sp * 0.2; y -= sp) { c.lineWidth = Math.max(2, sp * 0.24); c.beginPath(); c.ellipse(x, y - sp / 2, n % 2 ? sp * 0.14 : sp * 0.42, sp * 0.66, 0, 0, 7); c.stroke(); n++; } c.restore();
}
function disegna(S, st) {
 var p = st.p, M = st.M, R = M.R, q = stato(p, M, st.t), s2 = S.stretta, x = S.x, cop = st.cop, k = s2 ? 58 : 98, cx = s2 ? 118 : 232, yp = s2 ? 226 : 338, sp = (s2 ? 7 : 11) * (0.8 + 0.12 * Math.cbrt(p.m)), alto = yp - p.L * k, cima = alto + q.x * k, i;
 // aste e metro
 var xm = s2 ? 26 : 74; S.riga(xm, yp, xm, yp - 3.1 * k, 'rgba(200,212,255,.6)', 1.6); for (i = 0; i <= 30; i += s2 ? 5 : 1) { var yy = yp - i / 10 * k; S.riga(xm, yy, xm + (i % 10 ? i % 5 ? 4 : 7 : 11), yy, 'rgba(200,212,255,.7)', 1.2); if (i % 10 === 0) S.scrivi(i / 10 + (i === 30 ? ' m' : ''), xm - 5, yy, { a: 'right', b: 'middle', d: 12, c: '#b8c1e3' }); }
 // mano che tiene e poi lascia
 var my = alto - (s2 ? 8 : 12), ap = st.t > 0 ? (s2 ? 8 : 13) : 2; x.save(); x.strokeStyle = '#d9e2ff'; x.lineWidth = s2 ? 4 : 6; x.lineCap = 'round'; [-1, 1].forEach(function (l) { x.beginPath(); x.moveTo(cx + l * (s2 ? 13 : 20), my - (s2 ? 13 : 20)); x.quadraticCurveTo(cx + l * (ap + (s2 ? 9 : 14)), my + 2, cx + l * ap, my + (s2 ? 9 : 13)); x.stroke(); }); x.restore(); S.riga(cx - (s2 ? 18 : 27), my - (s2 ? 14 : 21), cx + (s2 ? 18 : 27), my - (s2 ? 14 : 21), '#d9e2ff', s2 ? 4 : 6);
 // corda ancora in aria e mucchio sul piatto
 if (!q.giu) { x.save(); x.beginPath(); x.rect(cx - 60, cima - 2, 120, yp - cima + 2); x.clip(); anelli(S, cx, cima, yp - 1, sp, 0); x.restore(); }
 var nm = Math.round(q.x * k / sp * 1.6), base = 1, file = 0; while (base * (base + 1) / 2 < nm / 3) base++; x.save(); x.strokeStyle = '#ffd98a'; x.lineWidth = Math.max(2, sp * 0.24); var fatti = 0; for (file = 0; fatti < nm && file < 40; file++) for (i = 0; i < base * 3 - 3 * file && fatti < nm; i++, fatti++) { var ex = cx + (i - (base * 3 - 3 * file - 1) / 2) * sp * 0.62; x.beginPath(); x.ellipse(ex, yp - sp * 0.3 - file * sp * 0.42, sp * 0.5, sp * 0.24, (i * 1.7 + file) % 1 - 0.5, 0, 7); x.stroke(); } x.restore();
 // bilancia: piatto, colonna, quadrante
 var fs = st.tieni || g.Lab.passoComodo(3 * M.peso * 1.25, 2) * 2, rq = s2 ? 50 : 76, qy = yp + (s2 ? 66 : 96), an = function (N) { return -PI * 1.25 + PI * 1.5 * F.lim(N / fs, 0, 1); }, off = 2; F.solido(S, [[cx - (s2 ? 62 : 100), yp + 1], [cx + (s2 ? 62 : 100), yp + 1], [cx + (s2 ? 50 : 84), yp + (s2 ? 9 : 13)], [cx - (s2 ? 50 : 84), yp + (s2 ? 9 : 13)]], { col: '#a9b8de' });
 x.save(); x.fillStyle = '#2a3767'; S.tondo(cx - rq - 14, yp + (s2 ? 13 : 19), 2 * rq + 28, qy - yp + rq * 0.86, 14); x.fill(); x.strokeStyle = 'rgba(190,205,255,.6)'; x.lineWidth = 1.6; x.stroke(); x.fillStyle = '#0d1430'; x.beginPath(); x.arc(cx, qy, rq, 0, 7); x.fill(); x.stroke(); x.restore();
 for (i = 0; i <= 20; i++) { var a0 = an(fs * i / 20), l0 = i % 5 ? rq * 0.9 : rq * 0.82; S.riga(cx + l0 * Math.cos(a0), qy + l0 * Math.sin(a0), cx + rq * 0.97 * Math.cos(a0), qy + rq * 0.97 * Math.sin(a0), '#c9d5ff', i % 5 ? 1.2 : 2); if (i % 10 === 0 && (!s2 || i === 10)) S.scrivi(n3(fs * i / 20), cx + rq * 0.6 * Math.cos(a0), qy + rq * 0.6 * Math.sin(a0) + (i === 10 ? 3 : 0), { a: 'center', b: 'middle', d: 12, c: '#b8c1e3' }); }
 if (!cop) { var ap2 = an(M.peso); S.riga(cx + rq * 0.8 * Math.cos(ap2), qy + rq * 0.8 * Math.sin(ap2), cx + rq * 1.02 * Math.cos(ap2), qy + rq * 1.02 * Math.sin(ap2), F.C.peso, 4); if (q.max > 0) { var am = an(q.max); S.riga(cx + rq * 0.86 * Math.cos(am), qy + rq * 0.86 * Math.sin(am), cx + rq * 1.02 * Math.cos(am), qy + rq * 1.02 * Math.sin(am), '#ff5a5a', 4); } }
 var ag = an(cop ? 0 : q.N); S.riga(cx, qy, cx + rq * 0.78 * Math.cos(ag), qy + rq * 0.78 * Math.sin(ag), F.C.attrito, s2 ? 3 : 4); F.palla(S, cx, qy, s2 ? 4 : 6, '#ffffff'); S.scrivi(cop ? '? N' : n3(q.N) + ' N', cx, qy + rq * 0.62, { a: 'center', b: 'middle', d: s2 ? 14 : 17, p: 700, c: '#ffffff' });
 S.car0 = { cx: cx, my: my, yp: yp, k: k, fs: fs };
 if (!q.giu && !cop && q.v > 0.05 && st.vedi.v) F.vettore(S, cx + (s2 ? 22 : 34), cima + (yp - cima) * 0.25, 0, -Math.min(q.v * (s2 ? 7 : 11), (yp - cima) * 0.55), 'v = ' + n3(q.v) + ' m/s', F.C.v, { lato: 0.9 });
 // che cosa regge la bilancia
 var a = s2 ? 214 : 452, b = s2 ? 14 : 30, w = s2 ? 164 : 384, y = b + F.nastro(S, a, b, w, [{ nome: s2 ? 'peso arrivato' : 'peso della parte arrivata', v: q.pesa, col: F.C.peso }, { nome: s2 ? 'fermare gli anelli' : 'spinta per fermare gli anelli', v: q.urto, col: F.C.attrito, righe: true }], { titolo: s2 ? 'la bilancia regge' : 'la bilancia regge, su una scala fino a 3mg = ' + (cop ? '?' : n3(R.Nmax)) + ' N', coperto: cop, tot: R.Nmax, h: s2 ? 18 : 26, unita: 'N' });
 if (!cop) { S.scrivi(q.giu ? (s2 ? 'tutta giù: segna mg' : 'tutta sul piatto: resta solo il peso mg = ' + n3(M.peso) + ' N') : st.t ? (s2 ? 'segna il triplo del peso' : 'segna 3 volte il peso arrivato') : 'lascia andare la corda', a, y + (s2 ? 18 : 26), { d: s2 ? 13 : 15.5, p: 700, c: q.giu ? '#8df0c0' : '#ffd24a' });
  if (st.vedi.imp && !s2) { var yy2 = y + 62; F.pannello(S, a, yy2, w, 118); S.scrivi('in ogni millesimo di secondo', a + 12, yy2 + 22, { d: 13, c: '#b8c1e3' }); S.scrivi('arrivano λv·Δt = ' + n3(M.lam * q.v) + ' g di corda a ' + n3(q.v) + ' m/s', a + 12, yy2 + 46, { d: 14 }); S.scrivi('per fermarli serve λv²·Δt di impulso, cioè', a + 12, yy2 + 70, { d: 14 }); S.scrivi('una forza λv² = ' + n3(q.urto) + ' N', a + 12, yy2 + 96, { d: 15, p: 700, c: F.C.attrito }); } }
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(6, 'corda', [
 { id: 'b6-Q15', nome: 'quando tocca l’ultimo pezzo', par: { m: 2, L: 1.5 }, nota: 'Lunghezza scelta qui: non conta. Alla fine segna 3mg = 58,9 N: un terzo è peso già arrivato, il resto ferma gli anelli che cadono.' },
 { id: 'b6-S8.15', nome: 'quanto segna la bilancia', par: { m: 2, L: 1.5 }, nota: 'N = 3mg²t²/(2L): cresce come t², arriva a 3mg quando tocca l’ultimo anello e un attimo dopo torna a mg.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'corda', nome: 'Corda che cade sul piatto di una bilancia', file: 'corda-sulla-bilancia',
  intro: 'La corda sfiora il piatto. Lasciala con ▶ o porta avanti il tempo: la bilancia non regge solo il peso arrivato, deve anche fermare gli anelli che arrivano.',
  par: { m: 2, L: 1.5 }, larga: [860, 520], stretta: [390, 356], quota: 0.5,
  modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna,
  compiti: COMPITI,
  vedi: [['v', 'Velocità degli anelli'], ['imp', 'Impulso anello per anello']],
  comandi: function (C) { return [C.gruppo('Corda', [C.cur('L', { nome: 'lunghezza L', min: 0.2, max: 3, passo: 0.05, unita: 'm', dec: 2 }), C.cur('m', { nome: 'massa m', min: 0.1, max: 10, log: true, cifre: 3, unita: 'kg', numero: true }), C.nota('Gli anelli arrivati si fermano subito e non spingono quelli ancora in aria, che cadono liberi.')])]; },
  maniglie: function (S, st, A) { var z = S.car0; if (!z || st.t > 0) return []; return [A.man({ par: 'L', nome: 'lunghezza della corda', x: z.cx, y: z.my - (S.stretta ? 14 : 21), r: 15, verso: 'y', val: function (x, y) { return (z.yp - y - (S.stretta ? 22 : 33)) / z.k; }, passo: 0.05, min: 0.2, max: 3, unita: 'm', dec: 2 })]; },
  letture: [{ id: 'N', nome: 'la bilancia segna', unita: 'N', t: false }, { id: 'p', nome: 'peso arrivato', unita: 'N', t: false }, { id: 'x', nome: 'corda arrivata', unita: 'm', t: false }, { id: 'M', nome: 'massimo 3mg', unita: 'N' }, { id: 'tf', nome: 'tutta giù dopo', unita: 's' }],
  valori: function (st) { var q = stato(st.p, st.M, st.t); return { N: n3(q.N), p: n3(q.pesa), x: n3(q.x), M: n3(st.M.R.Nmax), tf: n3(st.M.R.tf) }; },
  dipende: [['L', 'M']],
  leggi: function () { return { M: 'N_{max} = 3 m g', tf: 't = √(2 L/g)' }; },
  conti: function (st) { var p = st.p, M = st.M; return [['massa per metro', 'λ = m/L = <b>' + n3(M.lam) + ' kg/m</b>'], ['dopo t', 'gli anelli cadono liberi: x = ½gt² è arrivata, con v² = 2gx'], ['peso', 'della parte arrivata: λxg'], ['fermare', 'in dt arriva λv·dt di corda a velocità v: forza λv² = 2λxg'], ['somma', 'N = 3λxg = 3mg²t²/(2L); all’ultimo anello 3mg = <b>' + n3(M.R.Nmax) + ' N</b>, poi mg = <b>' + n3(M.peso) + ' N</b>']]; },
  grafici: [{ titolo: 'Quanto segna la bilancia', nome: 'forza letta sulla bilancia nel tempo', alto: 200,
   dati: function (st) { var p = st.p, M = st.M; return { x: { nome: 't', unita: 's', min: 0, max: M.T }, y: { nome: 'N', unita: 'N', min: 0 }, serie: [{ id: 'N', nome: 'bilancia', colore: F.C.attrito, f: function (t) { return stato(p, M, t).N; } }, { id: 'p', nome: 'solo peso arrivato', colore: F.C.peso, tratto: [6, 4], f: function (t) { return stato(p, M, t).pesa; } }], segni: [{ x: M.R.tf, nome: 'ultimo anello', colore: '#ffd24a' }] }; },
   istante: function (st) { var q = stato(st.p, st.M, st.t); return { punti: [{ x: st.t, y: q.N, colore: F.C.attrito }, { x: st.t, y: q.pesa, colore: F.C.peso }] }; }, onx: function (t, st, A) { A.tempo(t); } }],
  descrivi: function (st) { var p = st.p, M = st.M, q = stato(p, M, st.t); return 'Corda di ' + n3(p.m) + ' kg lunga ' + n3(p.L) + ' m sopra una bilancia. Dopo ' + n3(st.t) + ' s sono arrivati ' + n3(q.x) + ' m: la bilancia segna ' + n3(q.N) + ' N, di cui ' + n3(q.pesa) + ' di peso e ' + n3(q.urto) + ' per fermare gli anelli. Il massimo sarà ' + n3(M.R.Nmax) + ' N, il peso di tutta la corda è ' + n3(M.peso) + ' N.'; },
  domande: [['cmax', 'il massimo'], ['cmezzo', 'a metà corda'], ['ct', 'dopo un certo tempo']], genera: function (t) { return K6().genCorda(t); },
  daDomanda: function (e, p) { p.m = e.par.m; p.L = e.par.L; return p; },
  momento: function (e, st) { return e.par.t !== undefined && e.tipo !== 'cmax' ? e.par.t : st.M.R.tf * 0.9999; },
  sfide: function (A, st) {
   return [
    { nome: 'Segna il peso giusto', testo: 'Mentre la corda cade c’è un istante in cui la bilancia segna proprio il peso di tutta la corda. Porta lì il tempo (errore 2%).', prepara: A.sfida({ m: 2, L: 1.5 }, { fissi: ['m', 'L'] }),
     verifica: function () { var q = stato(st.p, st.M, st.t); return { ok: !q.giu && Math.abs(q.N - st.M.peso) <= 0.02 * st.M.peso, testo: q.giu ? 'La corda è già tutta giù: cerca prima.' : 'Segna ' + n3(q.N) + ' N, la corda pesa ' + n3(st.M.peso) + ' N.' }; },
     aiuto: 'Segna il triplo di quello che è arrivato: quanta corda deve essere arrivata?', mostra: function () { A.tempo(st.M.R.tf / Math.sqrt(3)); }, spiega: 'Serve un terzo della corda: ½gt² = L/3 ⇒ t = √(2L/(3g)) = 0,319 s, cioè il 58% del tempo di caduta.' },
    { nome: 'Corda sconosciuta', testo: 'Una corda ci mette 0,60 s a cadere tutta e la bilancia arriva a 90 N. Quanto è lunga e quanto pesa? (errore 1%)', prepara: A.sfida({ m: 1, L: 0.8 }),
     verifica: function () { var R = st.M.R; return { ok: Math.abs(R.tf - 0.6) <= 0.006 && Math.abs(R.Nmax - 90) <= 0.9, testo: 'La tua ci mette ' + n3(R.tf) + ' s e arriva a ' + n3(R.Nmax) + ' N.' }; },
     aiuto: 'Il tempo dipende solo dalla lunghezza: L = ½gt². Poi la massa dal massimo 3mg.', mostra: function () { A.metti({ L: 1.77, m: 3.06 }, { via: true }); }, spiega: 'L = ½·9,81·0,36 = 1,77 m; m = 90/(3·9,81) = 3,06 kg.' },
    { nome: 'Bilancia da 100 N', testo: 'La bilancia si rompe oltre 100 N. Qual è la corda più pesante che può cadere senza romperla? (entro 2 N dal limite)', prepara: A.sfida({ m: 1, L: 1 }, { fissi: ['L'] }),
     verifica: function () { var N = st.M.R.Nmax; return { ok: N <= 100 && N >= 98, testo: 'Al massimo segna ' + n3(N) + ' N' + (N > 100 ? ': si rompe.' : '.') }; },
     aiuto: 'Non conta il peso ma il triplo del peso.', mostra: function () { A.metti({ m: 3.39 }, { via: true }); }, spiega: '3mg ≤ 100 N ⇒ m ≤ 3,40 kg, anche se da ferma una corda così pesa solo 33 N.' }];
  }
 });
}
g.FisLab6 = g.FisLab6 || {}; g.FisLab6.corda = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato } };
if (typeof module !== 'undefined') module.exports = g.FisLab6.corda;
})(typeof window !== 'undefined' ? window : globalThis);
