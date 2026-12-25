/* Fisica · Blocco 5 · Pendolo e giro completo: si prende la pallina e la si lascia, oppure si lancia dal basso tirando la freccia.
 * Moto da motoPendolo (atlante.js); qui energia, tensione e verso della velocità in ogni istante (stato). Test: tests/lab_fisica_b5_test.js */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null), PI = Math.PI, GR = 9.81, RAD = PI / 180;
function K5() { return (g.AtlasFisB5 || require('./atlante.js'))._core; }
function n3(x) { return F.n(x); }

function modello(p) { var C = K5(); return { R: C.pendolo(p), moto: C.motoPendolo(p) }; }
function durata(p, M) { return (p.modo === 'lasciato' ? p.th0 : p.v0) > 0 ? M.moto.T : 0; }
/* tutto quello che serve in un istante: posizione dal perno (m), θ dal basso, velocità (vettore), tensione, energie (U = 0 nel punto più basso) */
function stato(p, M, t) {
 var q = M.moto.f(t), h = M.moto.T / 4000, a = M.moto.f(Math.max(0, t - h)), b = M.moto.f(Math.min(M.moto.T, t + h)), teso = q[2] > 0.5, alto = p.L + q[1], v2 = Math.max(0, M.R.v02 - 2 * GR * alto), v = Math.sqrt(v2), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
 if (t === 0 && p.modo === 'lanciato') { dx = 1; dy = 0; l = 1; }
 return { x: q[0], y: q[1], th: Math.atan2(q[0], -q[1]), teso: teso, h: alto, v: v, vx: v * dx / l, vy: v * dy / l, T: teso ? Math.max(0, p.m * (v2 / p.L - GR * q[1] / p.L)) : 0, K: 0.5 * p.m * v2, U: p.m * GR * alto };
}
/* istante del primo passaggio per il basso, per il punto più alto o del distacco */
function primo(M, cosa) {
 var f = M.moto.f, T = M.moto.T, n = 4000, i, best = 0, by = -Infinity; if (cosa === 'stacco') return M.moto.tStacco;
 for (i = 1; i <= n; i++) { var a = f(T * (i - 1) / n), b = f(T * i / n); if (cosa === 'basso' && a[0] > 0 && b[0] <= 0) return T * (i - 1 + a[0] / (a[0] - b[0])) / n; if (cosa === 'alto') { if (b[1] > by) { by = b[1]; best = T * i / n; } else if (b[1] < by - 1e-3 && by > 0) return best; } }
 return cosa === 'alto' ? best : null;
}
var ESITI = { giro: 'giro completo', oscilla: 'oscilla', allenta: 'il filo si allenta' };

function raggio(p, S) { return (S.stretta ? 78 : 130) + (S.stretta ? 40 : 75) * (p.L - 0.2) / 2.8; }
function disegna(S, st) {
 var p = st.p, M = st.M, R = M.R, st2 = S.stretta, cx = st2 ? 128 : 300, cy = st2 ? 140 : 250, r = raggio(p, S), k = r / p.L, q = stato(p, M, st.t), x = S.x, X = cx + q.x * k, Y = cy - q.y * k, rb = 9 + 7 * Math.cbrt(p.m), dis = !!st.T;
 S.car0 = { cx: cx, cy: cy, r: r, k: k, X: X, Y: Y, rb: rb };
 // guida circolare e parte raggiungibile
 x.save(); x.strokeStyle = 'rgba(170,190,250,.3)'; x.lineWidth = 1.4; x.setLineDash([4, 6]); x.beginPath(); x.arc(cx, cy, r, 0, 2 * PI); x.stroke(); x.restore();
 S.riga(cx, cy, cx, cy + r, 'rgba(170,190,250,.35)', 1.2, [3, 5]);
 if (!st.cop && st.vedi.arco && dis) { x.save(); x.strokeStyle = R.esito === 'allenta' ? '#ff9a3c' : '#3ccf8e'; x.globalAlpha = 0.75; x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, r, PI / 2 - R.thMax, PI / 2 + (p.modo === 'lasciato' || R.esito === 'giro' ? R.thMax : R.esito === 'oscilla' ? R.thMax : 0)); x.stroke(); x.restore(); }
 if (!st.cop && R.esito === 'allenta' && st.vedi.arco) { var xs = cx + r * Math.sin(R.thMax), ys = cy + r * Math.cos(R.thMax); x.save(); x.fillStyle = '#ff9a3c'; x.beginPath(); x.arc(xs, ys, 5, 0, 7); x.fill(); x.restore(); S.scrivi('T = 0', xs + 12, ys - 6, { d: 13, p: 700, c: '#ffb56b' }); }
 // supporto
 F.solido(S, [[cx - 34, S.y0], [cx + 34, S.y0], [cx + 9, cy - 4], [cx - 9, cy - 4]].map(function (z, i) { return i < 2 ? [z[0], Math.min(z[1], cy - r - 200)] : z; }), { alfa: 0.35, bordo: 'rgba(190,205,255,.25)' });
 if (st.vedi.traccia && st.t > 0) F.traccia(S, function (t) { var w = M.moto.f(t); return [cx + w[0] * k, cy - w[1] * k]; }, st.t, F.passoTraccia(st.T / (R.esito === 'oscilla' ? 3 : 1.4)), { col: 'rgba(255,210,74,.75)', linea: !q.teso, da: 0 });
 // filo e pallina
 if (q.teso) F.fune(S, [[cx, cy], [X, Y]]); else { var lente = Math.sqrt(Math.max(0, r * r - Math.pow(Math.hypot(X - cx, Y - cy), 2))); F.fune(S, [[cx, cy]], { dopo: function (c) { c.quadraticCurveTo((cx + X) / 2 + 0.15 * lente, (cy + Y) / 2 + 0.62 * lente, X, Y); } }); }
 x.save(); x.fillStyle = '#e8eeff'; x.strokeStyle = '#26315f'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, 7, 0, 7); x.fill(); x.stroke(); x.restore();
 if (p.modo === 'lasciato' && st.t === 0 && p.th0 > 3) F.angolo(S, cx, cy, Math.min(46, r * 0.45), -PI / 2, -PI / 2 + p.th0 * RAD, Math.round(p.th0) + '°');
 F.palla(S, X, Y, rb, F.C.uno);
 if (!st.cop) {
  var kf = Math.min(st2 ? 34 : 56, (st2 ? 90 : 170) / (R.TBasso / (p.m * GR))) / (p.m * GR), kv = (st2 ? 60 : 88) / Math.max(R.vBasso, 1e-6);
  if (st.vedi.forze) { F.vettore(S, X, Y, 0, -p.m * GR * kf, 'P', F.C.peso); if (q.T * kf > 2) F.vettore(S, X, Y, -Math.sin(q.th) * q.T * kf, Math.cos(q.th) * q.T * kf, 'T', F.C.tensione, { lato: q.th >= 0 ? 0.8 : -0.8 }); }
  if (st.vedi.vel && q.v * kv > 3 && !(st.t === 0 && p.modo === 'lanciato')) F.vettore(S, X, Y, q.vx * kv, q.vy * kv, 'v', F.C.v);
 }
 if (st.t === 0 && p.modo === 'lanciato') { var lv = p.v0 * (st2 ? 7 : 12); F.vettore(S, X, Y, lv, 0, 'v_0', F.C.v); }
 // pannello: tensione e energia
 var a = st2 ? 14 : 540, w = st2 ? 362 : 300, b = st2 ? 296 : 330;
 if (!st2) { F.pannello(S, a - 16, 26, w + 32, 470); }
 var gx = st2 ? 326 : a + w / 2, gy = st2 ? 96 : 130, gr = st2 ? 44 : 74;
 g.Lab.ogg.manometro(S, gx, gy, gr, st.cop ? 0 : q.T / (p.m * GR) / 10, st.cop ? '?' : n3(q.T) + ' N', st.cop ? 'tensione' : 'tensione = ' + g.Lab.dec(q.T / (p.m * GR), 2) + ' mg');
 if (!st2 && !st.cop) S.scrivi(q.teso ? (q.T > p.m * GR ? 'il filo regge più del peso' : 'il filo regge meno del peso') : 'filo lento: volo libero', gx, 268, { a: 'center', d: 13.5, c: q.teso ? '#dfe7ff' : '#ffb56b' });
 F.nastro(S, a, b, w, [{ nome: 'K', v: q.K, col: F.E.K }, { nome: 'U', v: q.U, col: F.E.U, righe: true }], { titolo: 'energia meccanica' + (st.cop ? '' : ' E = ' + n3(q.K + q.U) + ' J, sempre la stessa'), coperto: st.cop, tot: 0.5 * p.m * R.v02, h: st2 ? 18 : 26 });
 if (!st2 && !st.cop) { S.scrivi('K = ½mv²', a, 440, { d: 13, c: F.E.K, p: 600 }); S.scrivi('U = mgh, h dal punto più basso', a + 84, 440, { d: 13, c: '#c3b8ff', p: 600 }); S.scrivi('T = m(v²/L + g cos θ)', a, 466, { d: 13, c: F.C.tensione, p: 600 }); }
 if (!st.cop && st.t >= st.T - 1e-9 && R.esito === 'allenta' && st.T) F.stato(S, 'qui il filo torna teso di colpo', '#ffb56b');
}

/* esercizi veri che si aprono già impostati; i numeri delle note sono rifatti in tests/esercizi_lab_fisica_test.js */
var COMPITI = F.esercizi(5, 'pendolo', [
 { id: 'b5-Q12', nome: 'lasciato 80 cm più in alto', par: { th0: 60, L: 1.6 }, nota: 'Filo scelto qui: a 60° con L = 1,6 m parte 80 cm più in alto. In basso v = √(2g·0,8) = 3,96 m/s con qualunque filo.' },
 { id: 'b5-Q18', nome: 'altezza di partenza per il giro della morte', par: { modo: 'lanciato', L: 1, v0: 7.004 }, nota: 'Il filo fa la parte della guida, con R = 1 m: da 5R/2 arriva in fondo a √(5gR) = 7,00 m/s e in cima la tensione è zero. Con meno si stacca.' },
 { id: 'b5-S7.1', nome: 'stessa accelerazione in basso e agli estremi', par: { th0: 53.13 }, nota: 'Agli estremi a = g sin θ₀, in basso a = v²/L = 2g(1 − cos θ₀): uguali con θ₀ = arccos(3/5) = 53,1°.' },
 { id: 'b5-S7.2a', nome: 'accelerazioni e tensione dal filo orizzontale', par: { th0: 90 }, nota: 'Lasciato con il filo orizzontale: T = 3mg cos θ. Ferma il moto a 54,7°: lì T = √3 mg e la velocità verticale è massima.' },
 { id: 'b5-S7.2b', nome: 'tensione quando la velocità verticale è massima', par: { th0: 90 }, nota: 'La velocità verticale smette di crescere quando T cos θ = mg. Con T = 3mg cos θ è cos θ = 1/√3, 54,7°: lì T = √3 mg = 17,0 N (m = 1 kg).' },
 { id: 'b5-S7.2c', nome: 'quando l’accelerazione è orizzontale', par: { th0: 90 }, nota: 'Serve T cos θ = mg, cioè a verticale nulla: cos θ = √3/3, 54,7°. Porta la massa lì: le due forze in verticale si annullano.' },
 { id: 'b5-S7.3', nome: 'corda che regge 2mg', par: { th0: 90 }, nota: 'La corda si spezza quando T = 2mg, cioè cos θ = 2/3 (θ = 48,2°): cerca quell’istante con il cursore del tempo.' },
 { id: 'b5-S7.5', nome: 'giro completo', par: { modo: 'lanciato', v0: 7.01 }, nota: 'Nel riferimento del punto di sospensione la massa parte in basso a velocità V: serve V = √(5gL). Con il filo orizzontale T = 3mg.' },
 { id: 'b5-L3', nome: 'la liana che regge 2,5 volte il peso', par: { th0: 75.5225, L: 3 }, nota: 'Lunghezza scelta qui: non conta. In basso T = mg(3 − 2 cos θ₀) arriva a 2,5mg con cos θ₀ = 1/4, cioè 75,5°.' }
]);

function mount(el, rep, dati) {
 F.monta(el, rep, dati, {
  id: 'pendolo', nome: 'Pendolo appeso a un filo, con tensione ed energia', file: 'pendolo',
  intro: 'Trascina la pallina e lasciala con ▶, oppure lanciala dal basso tirando la freccia gialla. Il filo può solo tirare: quando dovrebbe spingere, si allenta.',
  par: { modo: 'lasciato', L: 1, m: 1, th0: 60, v0: 6 }, rifai: ['modo'], larga: [860, 520], stretta: [390, 372],
  modello: modello, durata: durata, disegna: disegna,
  compiti: COMPITI,
  vedi: [['forze', 'Forze'], ['vel', 'Velocità'], ['traccia', 'Traccia del moto'], ['arco', 'Arco raggiungibile']],
  comandi: function (C, st) {
   return [C.gruppo('Come parte', [C.scelta('modo', { nome: 'Partenza', riga: true, opzioni: [['lasciato', 'lasciato da fermo'], ['lanciato', 'lanciato dal basso']] }),
    st.p.modo === 'lasciato' ? C.cur('th0', { nome: 'angolo θ₀', min: 0, max: 90, passo: 1, unita: '°', dec: 1 }) : C.cur('v0', { nome: 'velocità v₀', min: 0, max: 15, passo: 0.05, unita: 'm/s', dec: 2 }),
    C.cur('L', { nome: 'filo L', min: 0.2, max: 3, passo: 0.05, unita: 'm', dec: 2 }), C.cur('m', { nome: 'massa m', min: 0.1, max: 2, passo: 0.1, unita: 'kg', dec: 1 })])];
  },
  maniglie: function (S, st, A) {
   var z = S.car0, p = st.p; if (!z) return [];
   if (p.modo === 'lasciato') return [A.man({ par: 'th0', nome: 'pallina, angolo', x: z.X, y: z.Y, r: z.rb + 8, segno: 0, val: function (x, y) { return Math.abs(Math.atan2(x - z.cx, y - z.cy)) / RAD; }, passo: 1, min: 0, max: 90, unita: '°', dec: 1 })];
   var kv = S.stretta ? 7 : 12; return st.t > 0 ? [] : [A.man({ par: 'v0', nome: 'velocità di lancio', x: z.X + Math.max(p.v0 * kv, 24), y: z.Y, verso: 'x', val: function (x) { return (x - z.X) / kv; }, passo: 0.05, min: 0, max: 15, unita: 'm/s', dec: 2 })];
  },
  letture: [{ id: 'th', nome: 'angolo dal basso', unita: '°', t: false }, { id: 'v', nome: 'velocità', unita: 'm/s', t: false }, { id: 'h', nome: 'altezza h', unita: 'm', t: false }, { id: 'T', nome: 'tensione', unita: 'N', t: false }, { id: 'e', nome: 'come va a finire', t: false }],
  valori: function (st) { var q = stato(st.p, st.M, st.t); return { th: F.dec(Math.abs(q.th) / RAD, 1), v: n3(q.v), h: n3(q.h), T: n3(q.T), e: st.T ? ESITI[st.M.R.esito] : 'resta fermo' }; },
  grandezze: [{ id: 'vb', nome: 'velocità in basso', unita: 'm/s', num: function (st) { return st.M.R.vBasso; } }, { id: 'Tb', nome: 'tensione in basso', unita: 'N', num: function (st) { return st.M.R.TBasso; } }, { id: 'hm', nome: 'altezza più grande', unita: 'm', num: function (st) { return st.M.R.esito === 'oscilla' ? st.M.R.v02 / (2 * GR) : st.M.R.esito === 'giro' ? 2 * st.p.L : NaN; } },
   { id: 'vg', nome: 'v in basso che serve per il giro', unita: 'm/s', num: function (st) { return st.M.R.vGiro; } }], dipende: [['L', 'Tb']],
  leggi: function (p, M) {
   var las = p.modo === 'lasciato', come = M.R.esito; return { vb: las ? 'v = √(2 g L (1 − cos θ₀))' : 'v = v₀', Tb: las ? 'T = m g (3 − 2 cos θ₀)' : 'T = m g + m v₀²/L',
    hm: las ? 'h = L (1 − cos θ₀)' : come === 'oscilla' ? 'h = v₀²/(2 g); oscilla: $v₀² ≤ 2 g L$' : 'h = 2 L; fa il giro: $v₀² ≥ 5 g L$', vg: 'v_{giro} = √(5 g L)' };
  },
  conti: function (st) {
   var p = st.p, R = st.M.R, gL = GR * p.L; return [
    ['in basso', p.modo === 'lasciato' ? '½mv² = mgL(1 − cos θ₀) ⇒ v = √(2gL(1 − cos θ₀)) = <b>' + n3(R.vBasso) + ' m/s</b>' : 'v₀ = <b>' + n3(p.v0) + ' m/s</b>, scelta da te'],
    ['tensione lì', 'T = mg + mv²/L = <b>' + n3(R.TBasso) + ' N</b> = ' + n3(R.TBasso / (p.m * GR)) + ' mg'],
    ['giro completo', 'in cima serve v² ≥ gL, cioè in basso v₀ ≥ √(5gL) = <b>' + n3(R.vGiro) + ' m/s</b>'],
    R.esito === 'allenta' ? ['si allenta', 'T = 0 con cos θ = (2gL − v₀²)/(3gL) ⇒ θ = <b>' + n3(R.thMax / RAD) + '°</b>, a ' + n3(R.vStacco) + ' m/s'] : R.esito === 'oscilla' ? ['sale fino a', 'cos θ = 1 − v²/(2gL) ⇒ θ = <b>' + n3(R.thMax / RAD) + '°</b> (h = ' + n3(R.v02 / (2 * GR)) + ' m)'] : ['in cima', 'v = √(v₀² − 4gL) = <b>' + n3(Math.sqrt(R.v02 - 4 * gL)) + ' m/s</b>, T = ' + n3(R.T(PI)) + ' N']];
  },
  grafici: [{ titolo: 'Tensione del filo lungo il giro', nome: 'tensione in funzione dell’angolo dal basso', alto: 170, y: { nome: 'T', unita: 'N' }, x: { nome: 'θ', unita: '°', min: 0, max: 180 },
   dati: function (st) { var p = st.p, R = st.M.R; return { serie: [{ id: 'T', nome: 'tensione', colore: F.C.tensione, f: function (a) { return a <= R.thMax / RAD + 1e-9 ? R.T(a * RAD) : NaN; } }], segni: [{ y: p.m * GR, nome: 'peso mg', colore: F.C.peso }] }; },
   istante: function (st) { var q = stato(st.p, st.M, st.t); return { punti: q.teso ? [{ x: Math.abs(q.th) / RAD, y: q.T, colore: '#fff' }] : [] }; } }],
  descrivi: function (st) { var q = stato(st.p, st.M, st.t); return 'Filo di ' + n3(st.p.L) + ' m, pallina a ' + n3(Math.abs(q.th) / RAD) + '° dal basso, velocità ' + n3(q.v) + ' m/s, tensione ' + n3(q.T) + ' N. ' + ESITI[st.M.R.esito] + '.'; },
  domande: [['pvel', 'velocità in basso'], ['pten', 'tensione in basso'], ['pgiro', 'giro completo'], ['pstacco', 'dove si allenta il filo']],
  genera: function (t) { return K5().genPendolo(t); },
  daDomanda: function (e, p) { for (var k in e.par) p[k] = e.par[k]; if (e.tipo === 'pgiro') p.v0 = Math.ceil(Math.sqrt(5 * GR * p.L) * 100) / 100; return p; }, // arrotondata per eccesso: il giro si vede riuscire
  momento: function (e, st) { return e.tipo === 'pstacco' ? st.M.moto.tStacco : e.tipo === 'pgiro' ? null : primo(st.M, 'basso'); },
  sfide: function (A, st) {
   return [
    { nome: 'Il giro minimo', testo: 'Con un filo di 0,8 m trova la velocità più piccola che fa ancora il giro completo (margine 2%).', prepara: A.sfida({ modo: 'lanciato', L: 0.8, v0: 4 }, { fissi: ['modo', 'L', 'm'] }),
     verifica: function () { var v = st.p.v0, vg = st.M.R.vGiro; return { ok: v >= vg && v <= vg * 1.02, testo: v < vg ? 'Con ' + n3(v) + ' m/s ' + (st.M.R.esito === 'allenta' ? 'il filo si allenta a ' + n3(st.M.R.thMax / RAD) + '°.' : 'non supera nemmeno l’orizzontale.') : v > vg * 1.02 ? 'Il giro riesce, ma si può andare più piano.' : 'Con ' + n3(v) + ' m/s in cima la tensione è quasi nulla.' }; },
     aiuto: 'In cima il filo può anche non tirare: basta il peso a curvare la traiettoria, mg = mv²/L.', mostra: function () { A.metti({ v0: 6.3 }, { via: true }); }, spiega: 'v₀ = √(5gL) = √(5·9,81·0,8) = 6,26 m/s.' },
    { nome: 'Il filo che si spezza', testo: 'Il filo regge al massimo 20 N e la pallina pesa 1 kg. Da che angolo la puoi lasciare senza romperlo, arrivando però il più vicino possibile al limite (entro 0,5 N)?', prepara: A.sfida({ modo: 'lasciato', L: 1.2, m: 1, th0: 20 }, { fissi: ['modo', 'L', 'm'] }),
     verifica: function () { var T = st.M.R.TBasso; return { ok: T <= 20 && T >= 19.5, testo: 'In basso la tensione arriva a ' + n3(T) + ' N' + (T > 20 ? ': il filo si rompe.' : '.') }; },
     aiuto: 'La tensione è massima nel punto più basso: T = mg(3 − 2cos θ₀). La lunghezza del filo non conta.', mostra: function () { A.metti({ th0: 61 }, { via: true }); }, spiega: '3 − 2cos θ₀ = 20/9,81 ⇒ cos θ₀ = 0,481 ⇒ θ₀ = 61°.' },
    { nome: 'Lento al punto giusto', testo: 'Fai allentare il filo a 120° dal basso (tolleranza 1°), con un filo di 1 m.', prepara: A.sfida({ modo: 'lanciato', L: 1, v0: 5 }, { fissi: ['modo', 'L', 'm'] }),
     verifica: function () { var R = st.M.R, a = R.thMax / RAD; return { ok: R.esito === 'allenta' && Math.abs(a - 120) <= 1, testo: R.esito === 'allenta' ? 'Si allenta a ' + n3(a) + '°.' : 'Così il filo non si allenta: ' + ESITI[R.esito] + '.' }; },
     aiuto: 'Dove il filo si allenta T = 0: m v²/L = −mg cos θ. Poi collega v a v₀ con l’energia.', mostra: function () { A.metti({ v0: 5.85 }, { via: true }); }, spiega: 'v₀² = gL(2 − 3cos 120°) = 3,5·gL ⇒ v₀ = 5,86 m/s.' },
    { nome: 'Stessa velocità, filo più lungo', testo: 'Con un filo di 2 m, lasciato da fermo, passa in basso a 4,00 m/s (errore massimo 1%).', prepara: A.sfida({ modo: 'lasciato', L: 2, th0: 90 }, { fissi: ['modo', 'L', 'm'] }),
     verifica: function () { var v = st.M.R.vBasso; return { ok: Math.abs(v - 4) <= 0.04, testo: 'In basso passa a ' + n3(v) + ' m/s.' }; },
     aiuto: 'Conta solo il dislivello: v² = 2gh, con h = L(1 − cos θ₀).', mostra: function () { A.metti({ th0: 54 }, { via: true }); }, spiega: 'h = v²/(2g) = 0,815 m ⇒ cos θ₀ = 1 − h/L = 0,592 ⇒ θ₀ ≈ 54°.' }];
  }
 });
}
g.FisLab5 = g.FisLab5 || {}; g.FisLab5.pendolo = { mount: mount, compiti: COMPITI, _core: { modello: modello, stato: stato, primo: primo } };
if (typeof module !== 'undefined') module.exports = g.FisLab5.pendolo;
})(typeof window !== 'undefined' ? window : globalThis);
