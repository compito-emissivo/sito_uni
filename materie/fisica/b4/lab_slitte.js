/* Fisica · Blocco 4 · Una scatola su un carrello, con attrito tra i due e pavimento liscio: si tira l'uno o l'altra. Fino alla soglia vanno insieme,
 * oltre strisciano e tra loro agisce μmg. Accelerazioni da slitte (atlante.js); qui posizioni, energia e fine del moto (la scatola arriva al
 * bordo del carrello o il carrello in fondo alla pista). Test: tests/lab_fisica_b4_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), GR = 9.81;
function K4() { return (g.AtlasFisB4 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }
var PISTA = 4.6, BORDO = 1.7; // corsa del carrello e strada che la scatola può fare sul carrello (m)

function modello(p) {
 var R = K4().slitte(p), ar = R.aSopra - R.aSotto, t1 = R.aSotto > 0 ? Math.sqrt(2 * PISTA / R.aSotto) : Infinity, t2 = Math.abs(ar) > 1e-12 ? Math.sqrt(2 * BORDO / Math.abs(ar)) : Infinity;
 return { R: R, ar: ar, T: p.F > 0 ? Math.min(t1, t2) : 0, bordo: t2 < t1 };
}
function stato(p, M, t) {
 var R = M.R, q = t * t / 2, x1 = R.aSopra * q, x2 = R.aSotto * q, v1 = R.aSopra * t, v2 = R.aSotto * t;
 return { x1: x1, x2: x2, v1: v1, v2: v2, K1: 0.5 * p.m * v1 * v1, K2: 0.5 * p.M * v2 * v2, Q: R.insieme ? 0 : R.attrito * Math.abs(x1 - x2), W: p.F * (p.dove === 'sopra' ? x1 : x2) };
}

function disegna(S, st) {
 var p = st.p, M = st.M, R = M.R, q = stato(p, M, st.t), s2 = S.stretta, x = S.x, su = p.dove === 'sopra', k = s2 ? 50 : 100, yf = s2 ? 330 : 420, sp = s2 ? 20 : 34, LM = (s2 ? 116 : 240), lato = (s2 ? 20 : 38) + (s2 ? 7 : 12) * Math.cbrt(p.m), X0 = s2 ? 12 : 34, r0 = su ? 4 : LM - lato - 4;
 var cx = X0 + q.x2 * k, yp = yf - (s2 ? 10 : 16), yt = yp - sp, bx = X0 + r0 + q.x1 * k, by = yt - lato / 2, i, cop = st.cop;
 // pavimento liscio (ghiaccio) e carrello
 var gr = x.createLinearGradient(0, yf, 0, S.y1); gr.addColorStop(0, '#9fdcff'); gr.addColorStop(0.12, '#3a6ea8'); gr.addColorStop(1, '#142449'); x.fillStyle = gr; x.fillRect(S.x0, yf, S.x1 - S.x0, S.y1 - yf); S.riga(S.x0, yf, S.x1, yf, '#e6f6ff', 2.4); S.scrivi('pavimento senza attrito', S.x1 - 12, yf + (s2 ? 18 : 24), { a: 'right', d: 12, c: '#d5ebff' });
 for (i = 0; i <= 4; i++) { var gx = X0 + LM / 2 + i * k; S.riga(gx, yf, gx, yf + 6, 'rgba(255,255,255,.7)', 1.4); S.scrivi(i + ' m', gx, yf + (s2 ? 18 : 24), { a: 'center', d: 12, c: '#d5ebff' }); if (s2 && i === 2) break; }
 x.save(); x.strokeStyle = '#dfe7ff'; x.lineWidth = s2 ? 3 : 4; x.beginPath(); x.moveTo(cx + 8, yf - 2); x.lineTo(cx + LM - 14, yf - 2); x.quadraticCurveTo(cx + LM + 4, yf - 3, cx + LM + 6, yp - 6); x.stroke(); [0.2, 0.75].forEach(function (f) { x.beginPath(); x.moveTo(cx + LM * f, yf - 3); x.lineTo(cx + LM * f, yp); x.stroke(); }); x.restore();
 F.blocco(S, cx + LM / 2, yp - sp / 2, LM, sp, { col: F.C.due, testo: 'M', d: 15 }); x.save(); x.strokeStyle = 'rgba(8,14,36,.55)'; x.lineWidth = 1.4; x.beginPath(); for (i = cx + 5; i < cx + LM - 5; i += 9) { x.moveTo(i, yt + 1); x.lineTo(i + 5, yt + 6); } x.stroke(); x.restore();
 if (!cop && st.vedi.traccia && st.t > 0) { F.traccia(S, function (t) { return [X0 + r0 + lato / 2 + stato(p, M, t).x1 * k, yt - lato - (s2 ? 8 : 12)]; }, st.t, F.passoTraccia(M.T), { col: 'rgba(77,212,255,.9)', linea: false, r: 3 }); F.traccia(S, function (t) { return [X0 + LM / 2 + stato(p, M, t).x2 * k, yf + (s2 ? 26 : 36)]; }, st.t, F.passoTraccia(M.T), { col: 'rgba(255,143,168,.95)', linea: false, r: 3 }); }
 F.blocco(S, bx + lato / 2, by, lato, lato, { col: F.C.uno, testo: 'm', d: 15 });
 // freccia della forza, da trascinare
 var kf = st.tieni || Math.min(s2 ? 5 : 9, (s2 ? 90 : 190) / p.F), fx = su ? bx + lato : cx + LM, fy = su ? by : yp - sp / 2; S.car0 = { fx: fx, fy: fy, kf: kf }; F.vettore(S, fx, fy, p.F * kf, 0, 'F', F.C.forza, { sp: 4 });
 if (!cop && st.vedi.acc) { var am = Math.max(R.aSopra, R.aSotto, 1e-9), ka = (s2 ? 48 : 95) / am; F.vettore(S, bx + lato / 2, yt - lato - (s2 ? 18 : 26), R.aSopra * ka, 0, 'a_m', '#9be6ff', { sp: 2.8, d: 13 }); F.vettore(S, bx + lato / 2 < cx + LM / 2 ? Math.max(cx + LM * 0.5, bx + lato + 8) : cx + 6, yt - (s2 ? 9 : 14), R.aSotto * ka, 0, 'a_M', F.C.a, { sp: 2.8, d: 13 }); }
 // i due corpi separati, con le forze orizzontali
 var a = s2 ? 8 : 20, b = s2 ? 8 : 18, w = s2 ? 214 : 440, h = s2 ? 138 : 196; F.pannello(S, a, b, w, h); S.scrivi('forze orizzontali', a + 10, b + S.dim(13) + 4, { d: 13, c: '#b8c1e3' });
 var ex = a + w * (su ? 0.4 : 0.42), e1 = b + (s2 ? 48 : 70), e2 = b + (s2 ? 102 : 146), lw = s2 ? 34 : 62, lh = s2 ? 26 : 42, pw = s2 ? 92 : 200, ph = s2 ? 16 : 28, fm = Math.max(p.F, R.attrito, 1e-9), ke = (s2 ? 56 : 118) / fm;
 F.blocco(S, ex, e1, lw, lh, { col: F.C.uno, testo: 'm' }); F.blocco(S, ex, e2, pw, ph, { col: F.C.due, testo: 'M' });
 if (!cop) { if (su) F.vettore(S, ex + lw / 2, e1, p.F * ke, 0, 'F', F.C.forza); else F.vettore(S, ex + pw / 2, e2, p.F * ke, 0, 'F', F.C.forza); var d = su ? -1 : 1; if (R.attrito > 0) { F.vettore(S, ex, e1 + lh / 2, d * R.attrito * ke, 0, s2 ? 'f' : 'attrito', F.C.attrito, { d: 13 }); F.vettore(S, ex, e2 - ph / 2, -d * R.attrito * ke, 0, s2 ? '−f' : 'attrito', F.C.attrito, { d: 13 }); } }
 else S.scrivi('rispondi per vederle', ex, b + h - 10, { a: 'center', d: 12, c: '#b8c1e3' });
 // soglia e energia
 var c = s2 ? 232 : 488, cw = s2 ? 146 : 352; F.barre(S, c, s2 ? 10 : 28, cw, [{ nome: s2 ? 'F' : 'forza F', v: p.F, col: p.F > R.soglia ? '#ff8fa8' : '#8df0c0', testo: n3(p.F) + ' N' }, { nome: s2 ? 'soglia' : 'soglia: oltre, strisciano', v: R.soglia, col: '#ff9a3c', testo: n3(R.soglia) + ' N' }], { max: Math.max(p.F, R.soglia) * 1.05, h: s2 ? 9 : 14, coperto: cop });
 if (!cop) S.scrivi(R.insieme ? 'vanno insieme' : su ? 'la scatola scappa avanti' : 'la scatola resta indietro', c, s2 ? 92 : 124, { d: s2 ? 13 : 16, p: 700, c: R.insieme ? '#8df0c0' : '#ffb56b' });
 var z = stato(p, M, M.T), nn = [{ nome: 'K_m', v: q.K1, col: '#4dd4ff' }, { nome: 'K_M', v: q.K2, col: '#ff8fa8', righe: true }, { nome: 'calore', v: q.Q, col: F.E.Q }]; F.nastro(S, s2 ? 14 : c, s2 ? 160 : 140, s2 ? 362 : cw, nn, { titolo: cop ? 'energia' : 'lavoro di F = ' + n3(q.W) + ' J, finisce in', coperto: cop, tot: z.W, h: s2 ? 16 : 22 });
 if (!cop && M.T && st.t >= M.T - 1e-9 && M.bordo) S.scrivi('la scatola è al bordo', cx + LM / 2, yt - lato - (s2 ? 34 : 46), { a: 'center', d: 13, p: 700, c: '#ffd24a', f: 'rgba(9,13,30,.7)' });
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(4, 'slitte', [
 { id: 'b4-Q6', nome: 'si tira il carrello', par: { m: 1, M: 3, mu: 0.4, dove: 'sotto', F: 15.696 }, nota: 'Il blocco lo muove solo l’attrito, al più μg = 3,92 m/s². Con tutti e due: F = 4·3,92 = 15,7 N. Un filo di più e resta indietro.' },
 { id: 'b4-Q7', nome: 'si tira il blocco di sopra', par: { m: 1, M: 3, mu: 0.4, dove: 'sopra', F: 5.232 }, nota: 'Ora è il carrello a essere trascinato: μmg = 3,92 N su 3 kg fanno 1,31 m/s², e F = 4·1,31 = 5,23 N, un terzo di prima.' },
 { id: 'b4-S5.3a', nome: 'la scatola comincia a strisciare', par: { m: 2, M: 4, mu: 0.3, dove: 'sopra', F: 8.829 }, nota: 'Con M₁ = 4 kg, M₂ = 2 kg, μ = 0,3 la soglia è F = μgM₂(M₁ + M₂)/M₁ = 8,83 N: con F = kt si raggiunge a t = F/k.' },
 { id: 'b4-S5.3b', nome: 'accelerazioni mentre striscia', par: { m: 2, M: 4, mu: 0.3, dove: 'sopra', F: 20 }, nota: 'Numeri scelti qui, oltre la soglia. La piattaforma resta a μgM₂/M₁ = 1,47 m/s² qualunque sia F; la scatola va a F/M₂ − μg = 7,06 m/s².' },
 { id: 'b4-S5.3c', nome: 'accelerazione tripla', par: { m: 2, M: 4, mu: 0.3, dove: 'sopra', F: 14.715 }, nota: 'F = μgM₂(M₁ + 3M₂)/M₁ = 14,7 N: la scatola accelera a 4,41 m/s², la piattaforma a 1,47 m/s².' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'slitte', nome: 'Scatola su un carrello con attrito, su un pavimento liscio', file: 'corpi-sovrapposti',
  intro: 'Tira la freccia verde. Il corpo che non tiri si muove solo grazie all’attrito: finché basta vanno insieme, poi strisciano e l’attrito resta μmg.',
  par: { m: 2, M: 4, mu: 0.3, dove: 'sopra', F: 6 }, larga: [860, 480], stretta: [390, 376],
  modello: modello, durata: function (p, M) { return M.T; }, disegna: disegna,
  compiti: COMPITI,
  vedi: [['acc', 'Accelerazioni'], ['traccia', 'Traccia del moto']],
  comandi: function (C) {
   return [C.gruppo('Chi tiri e quanto', [C.scelta('dove', { nome: 'La forza tira', riga: true, opzioni: [['sopra', 'la scatola'], ['sotto', 'il carrello']] }), C.cur('F', { nome: 'forza F', min: 0.1, max: 1000, log: true, cifre: 4, unita: 'N', numero: true }), C.cur('mu', { nome: 'attrito μ', min: 0, max: 1, passo: 0.01, dec: 2 }),
    C.cur('m', { nome: 'scatola m', min: 0.5, max: 10, passo: 0.5, unita: 'kg', dec: 1 }), C.cur('M', { nome: 'carrello M', min: 0.5, max: 20, passo: 0.5, unita: 'kg', dec: 1 }), C.nota('μ statico e dinamico uguali. Il pavimento non fa attrito.')])];
  },
  maniglie: function (S, st, A) {
   var z = S.car0, p = st.p; if (!z || st.t > 0) return [];
   return [{ id: 'F', par: 'F', nome: 'forza F', x: z.fx + Math.max(p.F * z.kf, 16), y: z.fy, verso: 'x', inizio: function () { st.tieni = z.kf; }, fine: function () { st.tieni = null; }, muovi: function (x) { A.imposta('F', parseFloat(F.lim((x - z.fx) / z.kf, 0.1, 1000).toPrecision(3))); }, passo: function (dx, dy, gr) { A.imposta('F', parseFloat(F.lim(p.F * Math.pow(1.02, (dx - dy) * (gr ? 5 : 1)), 0.1, 1000).toPrecision(4))); }, valore: function () { return n3(p.F) + ' N'; } }];
  },
  letture: [{ id: 's', nome: 'soglia', unita: 'N' }, { id: 'f', nome: 'attrito tra i due', unita: 'N' }, { id: 'a1', nome: 'a scatola', unita: 'm/s²' }, { id: 'a2', nome: 'a carrello', unita: 'm/s²' }, { id: 'd', nome: 'scivolata', unita: 'm', t: false }],
  valori: function (st) { var R = st.M.R, q = stato(st.p, st.M, st.t); return { s: n3(R.soglia), f: n3(R.attrito), a1: n3(R.aSopra), a2: n3(R.aSotto), d: n3(Math.abs(q.x1 - q.x2)) }; },
  dipende: [['F', 'f']],
  leggi: function (p, M) {
   var su = p.dove === 'sopra', R = { s: su ? 'F_{max} = μ m g (m + M)/M' : 'F_{max} = μ (m + M) g' }, n; if (M.R.insieme) { n = '; vanno insieme: $F ≤ F_{max}$'; R.f = 'f = ' + (su ? 'M' : 'm') + ' F/(m + M)' + n; R.a1 = 'a_m = F/(m + M)' + n; R.a2 = 'a_M = F/(m + M)' + n; }
   else { n = '; strisciano: $F > F_{max}$'; R.f = 'f = μ m g' + n; R.a1 = 'a_m = ' + (su ? 'F/m − μ g' : 'μ g') + n; R.a2 = 'a_M = ' + (su ? 'μ m g/M' : '(F − μ m g)/M') + n; } return R;
  },
  conti: function (st) {
   var p = st.p, R = st.M.R, su = p.dove === 'sopra', tira = su ? 'carrello' : 'scatola'; return [
    ['soglia', su ? 'il carrello è mosso solo dall’attrito: M·a ≤ μmg, quindi F ≤ μmg(m + M)/M = <b>' + n3(R.soglia) + ' N</b>' : 'la scatola è mossa solo dall’attrito: a ≤ μg, quindi F ≤ μg(m + M) = <b>' + n3(R.soglia) + ' N</b>'],
    R.insieme ? ['insieme', 'a = F/(m + M) = <b>' + n3(R.aSopra) + ' m/s²</b> per tutti e due'] : ['strisciano', 'attrito = μmg = ' + n3(R.attrito) + ' N: a_m = <b>' + n3(R.aSopra) + ' m/s²</b>, a_M = <b>' + n3(R.aSotto) + ' m/s²</b>'],
    ['attrito', R.insieme ? 'quello che serve a portare ' + (su ? 'il ' : 'la ') + tira + ': ' + (su ? 'M' : 'm') + '·a = <b>' + n3(R.attrito) + ' N</b>, meno di μmg = ' + n3(p.mu * p.m * GR) + ' N' : 'sulla scatola ' + (su ? 'indietro' : 'in avanti') + ', sul carrello ' + (su ? 'in avanti' : 'indietro') + ': sono azione e reazione'],
    ['calore', R.insieme ? 'zero: non c’è scivolamento, anche se l’attrito c’è' : 'μmg per la strada relativa: ' + n3(R.attrito) + ' N · ' + n3(Math.abs(stato(p, st.M, st.M.T).x1 - stato(p, st.M, st.M.T).x2)) + ' m = <b>' + n3(stato(p, st.M, st.M.T).Q) + ' J</b> alla fine']];
  },
  grafici: [{ titolo: 'Accelerazioni al variare di F', nome: 'accelerazione della scatola e del carrello in funzione della forza', alto: 170,
   dati: function (st) { var p = st.p, R = st.M.R, b = Math.max(R.soglia * 2.4, p.F * 1.25, 1); function a(f, k) { var q = {}; for (var i in p) q[i] = p[i]; q.F = f; return K4().slitte(q)[k]; } return { x: { nome: 'F', unita: 'N', min: 0, max: b }, y: { nome: 'a', unita: 'm/s²' }, serie: [{ id: 'm', nome: 'scatola', colore: F.C.uno, f: function (f) { return a(f, 'aSopra'); } }, { id: 'M', nome: 'carrello', colore: F.C.due, f: function (f) { return a(f, 'aSotto'); } }], segni: [{ x: R.soglia, nome: 'soglia', colore: '#ff9a3c' }] }; },
   istante: function (st) { var R = st.M.R; return { punti: [{ x: st.p.F, y: R.aSopra, colore: F.C.uno }, { x: st.p.F, y: R.aSotto, colore: F.C.due }] }; } },
   { titolo: 'Velocità nel tempo', nome: 'velocità della scatola e del carrello nel tempo', alto: 140,
    dati: function (st) { var p = st.p, M = st.M; return { x: { nome: 't', unita: 's', min: 0, max: M.T || 1 }, y: { nome: 'v', unita: 'm/s' }, serie: [{ id: 'm', nome: 'scatola', colore: F.C.uno, f: function (t) { return stato(p, M, t).v1; } }, { id: 'M', nome: 'carrello', colore: F.C.due, f: function (t) { return stato(p, M, t).v2; } }] }; },
    istante: function (st) { var q = stato(st.p, st.M, st.t); return { punti: [{ x: st.t, y: q.v1, colore: F.C.uno }, { x: st.t, y: q.v2, colore: F.C.due }] }; } }],
  descrivi: function (st) { var p = st.p, R = st.M.R, q = stato(p, st.M, st.t); return 'Scatola di ' + n3(p.m) + ' kg su un carrello di ' + n3(p.M) + ' kg, μ = ' + n3(p.mu) + ', forza di ' + n3(p.F) + ' N ' + (p.dove === 'sopra' ? 'sulla scatola' : 'sul carrello') + '. Soglia ' + n3(R.soglia) + ' N: ' + (R.insieme ? 'vanno insieme a ' + n3(R.aSopra) + ' m/s².' : 'strisciano, scatola ' + n3(R.aSopra) + ' m/s², carrello ' + n3(R.aSotto) + ' m/s².') + ' Lavoro della forza ' + n3(q.W) + ' J, calore ' + n3(q.Q) + ' J.'; },
  domande: [['ssoglia', 'forza di soglia'], ['sacc', 'accelerazioni']], genera: function (t) { return K4().genSlitte(t); },
  svela: function (e, p) { if (e.tipo === 'ssoglia') p.F = parseFloat((e.atteso * 1.25).toPrecision(3)); return p; }, // un quarto oltre la soglia: si vede strisciare
  sfide: function (A, st) {
   return [
    { nome: 'Il massimo tutti insieme', testo: 'Tiri il carrello (6 kg) con sopra una scatola di 2 kg, μ = 0,4. Dai la forza più grande possibile senza far strisciare la scatola (margine 3%).', prepara: A.sfida({ m: 2, M: 6, mu: 0.4, dove: 'sotto', F: 10 }, { fissi: ['m', 'M', 'mu', 'dove'] }),
     verifica: function () { var R = st.M.R; return { ok: R.insieme && st.p.F >= 0.97 * R.soglia, testo: R.insieme ? 'Vanno insieme a ' + n3(R.aSopra) + ' m/s²' + (st.p.F < 0.97 * R.soglia ? ': si può tirare di più.' : '.') : 'La scatola striscia.' }; },
     aiuto: 'La scatola non può accelerare più di μg.', mostra: function () { A.metti({ F: 31 }, { via: true }); }, spiega: 'F = μg(m + M) = 0,4·9,81·8 = 31,4 N.' },
    { nome: 'Tre a uno', testo: 'Tiri la scatola: fai in modo che acceleri il triplo del carrello (errore 2%). È la scheda 5, es. 3.', prepara: A.sfida({ m: 2, M: 4, mu: 0.3, dove: 'sopra', F: 5 }, { fissi: ['m', 'M', 'mu', 'dove'] }),
     verifica: function () { var R = st.M.R, r = R.aSopra / R.aSotto; return { ok: Math.abs(r - 3) <= 0.06, testo: 'Adesso il rapporto è ' + n3(r) + '.' }; },
     aiuto: 'Quando strisciano il carrello ha sempre a = μmg/M. Da lì trovi F.', mostra: function () { A.metti({ F: 14.7 }, { via: true }); }, spiega: '(F − μmg)/m = 3μmg/M ⇒ F = μmg(1 + 3m/M) = 5,89·2,5 = 14,7 N.' },
    { nome: 'Via il carrello da sotto', testo: 'Sfila il carrello (2 kg) da sotto la scatola (1 kg, μ = 0,15): quando arriva al bordo la scatola deve essersi spostata meno di 40 cm.', prepara: A.sfida({ m: 1, M: 2, mu: 0.15, dove: 'sotto', F: 5 }, { fissi: ['m', 'M', 'mu', 'dove'] }),
     verifica: function () { var M = st.M, q = stato(st.p, M, M.T); return { ok: M.bordo && q.x1 < 0.4, testo: M.bordo ? 'Al bordo la scatola si è spostata di ' + n3(q.x1 * 100) + ' cm.' : 'Così il carrello non si sfila.' }; },
     aiuto: 'La scatola accelera sempre di μg = 1,47 m/s²: conta quanto tempo le lasci.', mostra: function () { A.metti({ F: 18 }, { via: true }); }, spiega: '½·1,47·t² < 0,40 ⇒ t < 0,74 s; per farle percorrere 1,70 m di carrello serve a_M ≥ 7,7 m/s², cioè F ≥ 16,9 N.' },
    { nome: 'Attrito appena sufficiente', testo: 'Carrello di 3 kg tirato con 20 N, scatola di 1 kg: scegli il μ più piccolo che la tiene ferma sul carrello (margine 5%).', prepara: A.sfida({ m: 1, M: 3, mu: 0.2, dove: 'sotto', F: 20 }, { fissi: ['m', 'M', 'dove', 'F'] }),
     verifica: function () { var R = st.M.R, m0 = 20 / 4 / GR; return { ok: R.insieme && st.p.mu <= m0 * 1.05, testo: R.insieme ? 'Vanno insieme' + (st.p.mu > m0 * 1.05 ? ', ma basta meno attrito.' : '.') : 'La scatola striscia.' }; },
     aiuto: 'L’accelerazione comune è 20/4 = 5 m/s²: la deve dare tutta l’attrito.', mostra: function () { A.metti({ mu: 0.52 }, { via: true }); }, spiega: 'μg ≥ F/(m + M) = 5 m/s² ⇒ μ ≥ 0,51.' }];
  }
 });
}
g.FisLab4 = g.FisLab4 || {}; g.FisLab4.slitte = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, PISTA: PISTA, BORDO: BORDO } };
if (typeof module !== 'undefined') module.exports = g.FisLab4.slitte;
})(typeof window !== 'undefined' ? window : globalThis);
