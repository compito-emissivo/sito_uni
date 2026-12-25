/* Fisica · Blocco 7 · Momento d'inerzia: un corpo che gira attorno a un asse perpendicolare alla figura, da avvicinare o allontanare dal centro di massa.
 * I da inerzia (atlante.js). Il corpo è diviso in pezzi (celle: massa e distanza quadratica media esatte) colorati secondo r², cioè secondo quanto
 * conta ogni grammo che sta lì. Test: tests/lab_fisica_b7_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), PI = Math.PI;
function K7() { return (g.AtlasFisB7 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }
var NOMI = { asta: 'asta sottile', disco: 'disco pieno', anello: 'anello', sfera: 'sfera piena', guscio: 'guscio sferico', quadrato: 'lastra quadrata' };
var COEF = { asta: '1/12·ML²', disco: '½MR²', anello: 'MR²', sfera: '2/5·MR²', guscio: '2/3·MR²', quadrato: '1/6·Ma²' };

/* pezzi del corpo in unità della misura D, CM nell'origine. Tondi: [r1, r2, a1, a2, frazione di massa, r² medio]; altri: [x, y, lx, ly, frazione] */
function celle(forma) {
 var C = [], i, j;
 if (forma === 'asta') { for (i = 0; i < 24; i++) C.push([(i + 0.5) / 24 - 0.5, 0, 1 / 24, 0, 1 / 24]); return { rett: C }; }
 if (forma === 'quadrato') { for (i = 0; i < 12; i++) for (j = 0; j < 12; j++) C.push([(i + 0.5) / 12 - 0.5, (j + 0.5) / 12 - 0.5, 1 / 12, 1 / 12, 1 / 144]); return { rett: C }; }
 if (forma === 'anello') { for (j = 0; j < 36; j++) C.push([0.93, 1, 2 * PI * j / 36, 2 * PI * (j + 1) / 36, 1 / 36, 1]); return { tondi: C }; }
 var n = 7; for (i = 0; i < n; i++) { // sfera e guscio si vedono lungo l'asse: ogni pezzo è una colonna; u = 1 − r²
  var r1 = i / n, r2 = (i + 1) / n, u1 = 1 - r1 * r1, u2 = 1 - r2 * r2, f, q, s = 6 + 6 * i; // f = massa nella corona, q = ∫ r² dm
  if (forma === 'disco') { f = r2 * r2 - r1 * r1; q = (Math.pow(r2, 4) - Math.pow(r1, 4)) / 2; } else if (forma === 'sfera') { f = Math.pow(u1, 1.5) - Math.pow(u2, 1.5); q = f - 0.6 * (Math.pow(u1, 2.5) - Math.pow(u2, 2.5)); } else { f = Math.sqrt(u1) - Math.sqrt(u2); q = f - (Math.pow(u1, 1.5) - Math.pow(u2, 1.5)) / 3; }
  for (j = 0; j < s; j++) C.push([r1, r2, 2 * PI * j / s, 2 * PI * (j + 1) / s, f / s, q / f]);
 } return { tondi: C };
}
/* massa e r² dall'asse di ogni pezzo, asse a distanza d dal CM lungo x */
function pezzi(p) {
 var c = celle(p.forma), L = []; (c.tondi || []).forEach(function (z) { var r = Math.sqrt(z[5]) * p.D, a = (z[2] + z[3]) / 2; L.push([z[4] * p.M, r * r + p.d * p.d + 2 * p.d * r * Math.cos(a)]); });
 (c.rett || []).forEach(function (z) { var x = z[0] * p.D + p.d, y = z[1] * p.D; L.push([z[4] * p.M, x * x + y * y + (z[2] * z[2] + z[3] * z[3]) * p.D * p.D / 12]); }); return L;
}
function ext(p) { return p.forma === 'asta' ? p.D / 2 : p.forma === 'quadrato' ? p.D / Math.SQRT2 : p.D; }
function modello(p) { var R = K7().inerzia(p); return { R: R, C: celle(p.forma), T: 4 * PI / p.w, vcm: p.w * p.d, bordo: ext(p) + p.d }; }
function col(f) { // da blu scuro a giallo chiaro
 var a = [34, 48, 104], b = [255, 176, 64], c = [255, 244, 190], u = f < 0.55 ? f / 0.55 : (f - 0.55) / 0.45, A = f < 0.55 ? a : b, B = f < 0.55 ? b : c; return 'rgb(' + A.map(function (v, i) { return Math.round(v + (B[i] - v) * u); }).join(',') + ')';
}

function disegna(S, st) {
 var p = st.p, M = st.M, R = M.R, s2 = S.stretta, x = S.x, cop = st.cop, cx = s2 ? 195 : 244, cy = s2 ? 166 : 238, rm = s2 ? 146 : 212, k = st.tieni || rm / Math.max(M.bordo, ext(p) * 1.35), phi = p.w * st.t, m2 = Math.pow(M.bordo, 2), D = p.D * k, i;
 // il corpo gira attorno all'asse, che sta fermo
 F.cerchio(S, cx, cy, Math.max(M.bordo * k, 1), null, 'rgba(120,145,215,.25)', 1.2); x.save(); x.beginPath(); x.rect(S.x0, S.y0, s2 ? S.x1 - S.x0 : 488 - S.x0, s2 ? 334 : S.y1 - S.y0); x.clip(); x.translate(cx, cy); x.rotate(-phi); x.translate(p.d * k, 0); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 10 * S.k;
 (M.C.tondi || []).forEach(function (z) { var r = Math.sqrt(z[5]) * p.D, a = (z[2] + z[3]) / 2, q = r * r + p.d * p.d + 2 * p.d * r * Math.cos(a); x.fillStyle = col(Math.min(1, q / m2)); x.beginPath(); x.arc(0, 0, z[1] * D, -z[3], -z[2]); x.arc(0, 0, z[0] * D, -z[2], -z[3], true); x.closePath(); x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = 'rgba(8,14,36,.35)'; x.lineWidth = 0.8; x.stroke(); });
 var sp = s2 ? 13 : 20; (M.C.rett || []).forEach(function (z) { var X = z[0] * p.D + p.d, Y = z[1] * p.D, l = z[2] * D, hh = z[3] ? z[3] * D : sp; x.fillStyle = col(Math.min(1, (X * X + Y * Y) / m2)); x.fillRect(z[0] * D - l / 2, -z[1] * D - hh / 2, l + 0.6, hh + 0.6); x.shadowColor = 'transparent'; x.strokeStyle = 'rgba(8,14,36,.35)'; x.lineWidth = 0.8; x.strokeRect(z[0] * D - l / 2, -z[1] * D - hh / 2, l, hh); });
 x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 1.8; x.beginPath(); if (p.forma === 'asta') x.rect(-D / 2, -sp / 2, D, sp); else if (p.forma === 'quadrato') x.rect(-D / 2, -D / 2, D, D); else { x.arc(0, 0, D, 0, 7); if (p.forma === 'anello') { x.moveTo(D * 0.93, 0); x.arc(0, 0, D * 0.93, 0, 7); } } x.stroke(); x.restore();
 // centro di massa, distanza, asse
 var gx = cx + p.d * k * Math.cos(phi), gy = cy - p.d * k * Math.sin(phi); if (p.d * k > 6) { S.riga(cx, cy, gx, gy, '#ffffff', 2, [6, 4]); if (p.d * k > 40) S.scrivi('d = ' + n3(p.d) + ' m', (cx + gx) / 2 + 12 * Math.sin(phi), (cy + gy) / 2 - 12 * Math.cos(phi), { a: 'center', b: 'middle', d: 13, p: 700, f: 'rgba(9,13,30,.75)' }); }
 if (!cop && st.vedi.giro) { F.cerchio(S, cx, cy, R.raggio * k, null, '#8df0c0', 2.2, [8, 6]); S.scrivi('√(I/M) = ' + n3(R.raggio) + ' m', cx - R.raggio * k * 0.707, cy + R.raggio * k * 0.707 + (s2 ? 13 : 18), { a: 'center', d: 12.5, p: 700, c: '#8df0c0', f: 'rgba(9,13,30,.75)' }); }
 F.cerchio(S, gx, gy, s2 ? 4 : 5, '#ffffff', '#08122b', 1.5); S.scrivi('CM', gx + 9, gy + (s2 ? 13 : 17), { d: 12.5, p: 700, f: 'rgba(9,13,30,.6)' }); F.cerchio(S, cx, cy, s2 ? 8 : 11, '#0b1020', '#ffd24a', 3); F.cerchio(S, cx, cy, s2 ? 2.5 : 3.5, '#ffd24a'); S.scrivi('asse', cx - (s2 ? 12 : 16), cy - (s2 ? 11 : 15), { a: 'right', d: 13, p: 700, c: '#ffd24a', f: 'rgba(9,13,30,.6)' });
 if (!cop && st.vedi.v && M.vcm > 0) { var kv = Math.min((s2 ? 46 : 80) / M.vcm, s2 ? 14 : 24); F.vettore(S, gx, gy, -Math.sin(phi) * M.vcm * kv, Math.cos(phi) * M.vcm * kv, 'v = ωd', F.C.v, { d: 13 }); }
 S.car0 = { cx: cx, cy: cy, k: k, gx: gx, gy: gy, D: D };
 // legenda dei colori, Steiner, energia
 var a = s2 ? 12 : 512, w = s2 ? 366 : 332, y = s2 ? 344 : 26; if (!s2) { S.scrivi(NOMI[p.forma], a, y + 14, { d: 19, p: 700 }); y += 32; for (i = 0; i < 40; i++) { x.fillStyle = col(i / 39); x.fillRect(a + i * w / 40, y, w / 40 + 0.5, 10); } S.scrivi('conta poco', a, y + 25, { d: 12, c: '#b8c1e3' }); S.scrivi('ogni grammo conta r²', a + w / 2, y + 25, { a: 'center', d: 12, c: '#b8c1e3' }); S.scrivi('conta tanto', a + w, y + 25, { a: 'right', d: 12, c: '#b8c1e3' }); y += 48; }
 y += F.nastro(S, a, y, w, [{ nome: 'I del CM', v: R.Icm, col: '#4dd4ff' }, { nome: 'Md²', v: R.I - R.Icm, col: '#c08bff', righe: true }], { titolo: cop ? 'momento d’inerzia' : 'momento d’inerzia I = ' + n3(R.I) + ' kg·m²', coperto: cop, tot: Math.max(R.I, 1e-9), h: s2 ? 15 : 24, unita: 'kg·m²' }) + (s2 ? 6 : 20);
 if (!s2) { y += F.nastro(S, a, y, w, [{ nome: 'gira su di sé', v: 0.5 * R.Icm * p.w * p.w, col: F.E.Kr }, { nome: 'il CM si sposta', v: 0.5 * p.M * M.vcm * M.vcm, col: F.E.K, righe: true }], { titolo: cop ? 'energia cinetica' : 'energia cinetica ½Iω² = ' + n3(R.K) + ' J', coperto: cop, tot: Math.max(R.K, 1e-9), h: 24 }) + 18;
  if (!cop) { S.scrivi(p.d > 0 ? 'Le due strisce sono divise allo stesso modo: v = ωd,' : 'Asse per il centro di massa: è il più piccolo possibile.', a, y + 6, { d: 13, c: '#dfe7ff' }); if (p.d > 0) S.scrivi('quindi ½Mv² = ½(Md²)ω².', a, y + 24, { d: 13, c: '#dfe7ff' }); } }
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(7, 'inerzia', [
 { id: 'b7-Q4', nome: 'asta attorno a un estremo', par: { forma: 'asta', M: 2, D: 1.2, d: 0.6 }, nota: 'Asse a L/2 = 0,6 m dal centro: ML²/12 + Md² = 0,24 + 0,72 = 0,96 kg·m².' },
 { id: 'b7-Q5', nome: 'disco attorno a un punto del bordo', par: { forma: 'disco', M: 3, D: 0.2, d: 0.2 }, nota: 'Asse sul bordo, d = R: ½MR² + MR² = 0,06 + 0,12 = 0,18 kg·m².' },
 { id: 'b7-Q11', nome: 'energia di un disco che gira', par: { forma: 'disco', M: 4, D: 0.5, d: 0, w: 10 }, nota: 'I = ½·4·0,5² = 0,5 kg·m², quindi ½Iω² = 25 J. Sposta l’asse dal centro: a parità di ω l’energia cresce.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'inerzia', nome: 'Corpo che gira attorno a un asse', file: 'momento-di-inerzia',
  intro: 'Prendi il corpo e allontanalo dall’asse, o allargalo dal bordo. Il colore dice quanto conta ogni grammo: il doppio della distanza vale quattro volte tanto.',
  par: { forma: 'asta', M: 2, D: 1, d: 0.5, w: 5 }, larga: [860, 476], stretta: [390, 398], quota: 0.52,
  modello: modello, durata: function (p, M) { return M.T; }, ciclo: true, disegna: disegna,
  compiti: COMPITI,
  vedi: [['giro', 'Raggio d’inerzia'], ['v', 'Velocità del CM']],
  comandi: function (C, st) {
   var mis = { asta: 'lunghezza L', quadrato: 'lato a' }[st.p.forma] || 'raggio R'; return [C.gruppo('Corpo e asse', [C.menu('forma', { nome: 'corpo', opzioni: Object.keys(NOMI).map(function (k) { return [k, NOMI[k] + ' · ' + COEF[k]]; }) }), C.cur('d', { nome: 'distanza asse–CM d', min: 0, max: 2, passo: 0.01, unita: 'm', dec: 2 }), C.cur('D', { nome: mis, min: 0.1, max: 2, passo: 0.05, unita: 'm', dec: 2 }), C.cur('M', { nome: 'massa M', min: 0.1, max: 20, passo: 0.1, unita: 'kg', dec: 1 }), C.cur('w', { nome: 'velocità angolare ω', min: 0.5, max: 30, passo: 0.5, unita: 'rad/s', dec: 1 }), C.nota('L’asse esce dalla figura, sempre parallelo a quello indicato per il centro di massa.')])];
  }, rifai: ['forma'],
  maniglie: function (S, st, A) {
   var z = S.car0, p = st.p, fr = S.stretta; if (!z || st.t > 0) return []; function tieni() { st.tieni = z.k; } function molla() { st.tieni = null; } var bx = p.forma === 'asta' || p.forma === 'quadrato' ? 0.5 : 1;
   return [A.man({ id: 'd', par: 'd', nome: 'corpo: distanza del CM dall’asse', x: z.gx, y: z.gy, r: Math.max(18, Math.min(z.D * 0.4, 40)), verso: 'x', segno: 0, inizio: tieni, fine: molla, val: function (x) { return (x - z.cx) / z.k; }, passo: 0.01, min: 0, max: 2, unita: 'm', dec: 2 }),
    A.man({ id: 'D', par: 'D', nome: 'bordo: dimensione del corpo', x: z.gx + z.D * bx, y: z.cy, r: fr ? 10 : 12, verso: 'x', inizio: tieni, fine: molla, val: function (x) { return (x - z.gx) / z.k / bx; }, passo: 0.05, min: 0.1, max: 2, unita: 'm', dec: 2 })];
  },
  letture: [{ id: 'c', nome: 'I del CM', unita: 'kg·m²' }, { id: 's', nome: 'Md²', unita: 'kg·m²' }, { id: 'I', nome: 'I in tutto', unita: 'kg·m²' }, { id: 'r', nome: 'raggio d’inerzia', unita: 'm' }, { id: 'K', nome: 'energia ½Iω²', unita: 'J' }],
  valori: function (st) { var R = st.M.R; return { c: n3(R.Icm), s: n3(R.I - R.Icm), I: n3(R.I), r: n3(R.raggio), K: n3(R.K) }; },
  dipende: [['D', 'c']],
  leggi: function (p) {
   var x = { asta: 'L²/12', disco: 'R²/2', anello: 'R²', sfera: '2 R²/5', guscio: '2 R²/3', quadrato: 'a²/6' }[p.forma], c = x.replace(/([LRa]²)/, 'M $1'); return { c: 'I_{cm} = ' + c, s: 'I − I_{cm} = M d²; teorema di Steiner', I: 'I = ' + c + ' + M d²', r: 'r = √(' + x + ' + d²); è $√(I/M)$, e la massa sparisce', K: 'K = ½ M (' + x + ' + d²) ω²' };
  },
  conti: function (st) { var p = st.p, R = st.M.R; return [['asse per il CM', 'I_cm = ' + COEF[p.forma] + ' = <b>' + n3(R.Icm) + ' kg·m²</b>'], ['Steiner', 'I = I_cm + Md² = ' + n3(R.Icm) + ' + ' + n3(p.M * p.d * p.d) + ' = <b>' + n3(R.I) + ' kg·m²</b>'], ['raggio d’inerzia', '√(I/M) = <b>' + n3(R.raggio) + ' m</b>: se tutta la massa stesse a quella distanza, I sarebbe lo stesso'], ['energia', '½Iω² = ½·' + n3(R.I) + '·' + n3(p.w) + '² = <b>' + n3(R.K) + ' J</b>, cioè ½I_cmω² + ½M(ωd)²']]; },
  grafici: [{ titolo: 'Momento d’inerzia al variare della distanza dell’asse', nome: 'momento d’inerzia in funzione della distanza dell’asse dal centro di massa', alto: 170,
   dati: function (st) { var p = st.p, R = st.M.R; return { x: { nome: 'd', unita: 'm', min: 0, max: Math.max(1, p.d * 1.3, p.D) }, y: { nome: 'I', unita: 'kg·m²', min: 0 }, serie: [{ id: 'I', nome: 'I', colore: '#4dd4ff', f: function (d) { return R.Icm + p.M * d * d; } }], segni: [{ y: R.Icm, nome: 'minimo: asse per il CM', colore: '#8df0c0' }] }; },
   istante: function (st) { return { punti: [{ x: st.p.d, y: st.M.R.I }] }; }, onx: function (d, st, A) { A.imposta('d', F.lim(Math.round(d * 100) / 100, 0, 2)); } },
   { titolo: 'Quanta massa e quanta inerzia stanno entro la distanza r', nome: 'parte della massa e del momento d’inerzia entro una distanza dall’asse', alto: 150,
    dati: function (st) { var p = st.p, L = pezzi(p).sort(function (a, b) { return a[1] - b[1]; }), M = 0, I = 0, tI = 0, A = [[0, 0]], B = [[0, 0]]; L.forEach(function (z) { tI += z[0] * z[1]; }); L.forEach(function (z) { var r = Math.sqrt(z[1]); M += z[0]; I += z[0] * z[1]; A.push([r, 100 * M / p.M]); B.push([r, 100 * I / tI]); }); var mx = Math.max(st.M.bordo, 0.01); A.push([mx, 100]); B.push([mx, 100]); return { x: { nome: 'r', unita: 'm', min: 0, max: mx }, y: { nome: 'quota', unita: '%', min: 0, max: 105 }, serie: [{ id: 'm', nome: 'massa', colore: '#c9d5ff', tratto: [6, 4], punti: A }, { id: 'I', nome: 'momento d’inerzia', colore: '#ffb040', punti: B }] }; } }],
  descrivi: function (st) { var p = st.p, R = st.M.R; return NOMI[p.forma] + ' di ' + n3(p.M) + ' kg e misura ' + n3(p.D) + ' m, asse a ' + n3(p.d) + ' m dal centro di massa. Momento d’inerzia ' + n3(R.I) + ' kg·m², di cui ' + n3(R.Icm) + ' attorno al centro di massa. Gira a ' + n3(p.w) + ' rad/s con ' + n3(R.K) + ' J.'; },
  domande: [['isteiner', 'teorema di Steiner'], ['iestremo', 'asse sul bordo'], ['ienergia', 'energia']], genera: function (t) { return K7().genInerzia(t); },
  momento: function (e, st) { return e.tipo === 'ienergia' ? st.T : 0; },
  sfide: function (A, st) {
   return [
    { nome: 'Quattro volte tanto', testo: 'Asta di 2 m: dove metti l’asse perché I sia 4 volte quello del centro? (errore 2%)', prepara: A.sfida({ forma: 'asta', M: 1, D: 2, d: 0.2 }, { fissi: ['forma', 'M', 'D'] }),
     verifica: function () { var R = st.M.R, r = R.I / R.Icm; return { ok: Math.abs(r - 4) <= 0.08, testo: 'Adesso è ' + n3(r) + ' volte.' }; },
     aiuto: 'Serve Md² = 3·ML²/12.', mostra: function () { A.metti({ d: 1 }); }, spiega: 'd = L/2: l’asse passa per un estremo e I = ML²/3, quattro volte ML²/12.' },
    { nome: 'Disco come un anello', testo: 'Un anello di raggio 0,50 m e un disco hanno la stessa massa. Che raggio deve avere il disco per avere lo stesso I attorno al centro? (errore 1%)', prepara: A.sfida({ forma: 'disco', M: 2, D: 0.5, d: 0 }, { fissi: ['forma', 'M', 'd'] }),
     verifica: function () { var I = st.M.R.I; return { ok: Math.abs(I - 0.5) <= 0.01, testo: 'Il disco ha ' + n3(I) + ' kg·m², l’anello 0,500.' }; },
     aiuto: '½R² = 0,50².', mostra: function () { A.metti({ D: 0.707 }); }, spiega: 'R = 0,50·√2 = 0,707 m: nell’anello tutta la massa sta lontano, quindi il disco deve essere più grande.' },
    { nome: 'Cinquanta joule', testo: 'L’asta di 1 m e 2 kg gira a 10 rad/s. Sposta l’asse perché abbia 50 J (errore 1%).', prepara: A.sfida({ forma: 'asta', M: 2, D: 1, d: 0, w: 10 }, { fissi: ['forma', 'M', 'D', 'w'] }),
     verifica: function () { var K = st.M.R.K; return { ok: Math.abs(K - 50) <= 0.5, testo: 'Ha ' + n3(K) + ' J.' }; },
     aiuto: 'K = ½Iω² ⇒ I = 1 kg·m². Togli I_cm = 0,167 e trova d.', mostra: function () { A.metti({ d: 0.6455 }); }, spiega: 'Md² = 1 − 0,167 = 0,833 ⇒ d = 0,645 m: l’asse è fuori dall’asta.' },
    { nome: 'Come un punto a distanza R', testo: 'Sfera piena di raggio 0,50 m: sposta l’asse finché il raggio d’inerzia è proprio 0,50 m (errore 1%).', prepara: A.sfida({ forma: 'sfera', M: 3, D: 0.5, d: 0.1 }, { fissi: ['forma', 'M', 'D'] }),
     verifica: function () { var r = st.M.R.raggio; return { ok: Math.abs(r - 0.5) <= 0.005, testo: 'Il raggio d’inerzia è ' + n3(r) + ' m.' }; },
     aiuto: 'I/M = 2/5·R² + d².', mostra: function () { A.metti({ d: 0.387 }); }, spiega: 'd² = R² − 0,4R² = 0,6R² ⇒ d = 0,775R = 0,387 m: l’asse passa ancora dentro la sfera.' }];
  }
 });
}
g.FisLab7 = g.FisLab7 || {}; g.FisLab7.inerzia = { mount: mount, compiti: COMPITI, _core: { modello: modello, celle: celle, pezzi: pezzi } };
if (typeof module !== 'undefined') module.exports = g.FisLab7.inerzia;
})(typeof window !== 'undefined' ? window : globalThis);
