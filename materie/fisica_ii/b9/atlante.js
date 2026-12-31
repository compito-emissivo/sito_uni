/* Laboratori del Blocco 9 di Fisica II: due superfici con lo stesso bordo, B fra le armature, condensatore che si carica, i due campi indotti a confronto, onda piana.
 * Impaginazione in materie/analisi/core/banco.js, frecce con materie/algebra2/core/lab.js. Test: tests/atlante_fisica_ii_b9_test.js. */
(function (g) {
'use strict';
var nodo = typeof require !== 'undefined' && typeof module !== 'undefined';
var B = g.AnBanco || (nodo ? require('../../analisi/core/banco.js') : null), A = g.AlgLab2 || (nodo ? require('../../algebra2/core/lab.js') : null), N = g.FisNum || (nodo ? require('../../fisica/core/num.js') : null), R = g.AnGraf || (nodo ? require('../../analisi/core/grafico.js') : null), U = g.FisUI || (nodo ? require('../../fisica/core/ui.js') : null), COL = R.COL;
var M = Math, PI = M.PI, rnd = U.rnd, pick = U.pick, U0 = 4e-7 * PI, POS = '#ff7a6b', FILO = '#aab9cd', BLU = '#6ec3ff';
function f3(x) { return N.fmt(M.abs(x) < 1e-9 ? 0 : x, 3); }
function seq(f, a, b, n) { var P = [], i; for (i = 0; i <= n; i++) P.push(f(a + (b - a) * i / n)); return P; }
function pieno(G, P, col) { var c = G.ctx; c.save(); c.fillStyle = col; c.beginPath(); P.forEach(function (q, i) { c[i ? 'lineTo' : 'moveTo'](G.px(q[0]), G.py(q[1])); }); c.closePath(); c.fill(); c.restore(); }
function rett(a, b, c, d) { return [[a, b], [c, b], [c, d], [a, d]]; }
function giro(r) { return seq(function (t) { return [r * M.cos(t), r * M.sin(t)]; }, 0, 2 * PI, 72); }

var E0 = 8.854e-12, CL = 1 / M.sqrt(E0 * U0), GRI = 'rgba(170,185,205,0.5)', VER = '#6fe0a0';

/* ---------- 1 · stesso bordo, superfici diverse ---------- */
/* I in A, r in cm, B in μT; s = 1 disco sul filo, 2 sacco fra le armature, 3 sacco oltre le due armature */
function sup(p) { var c = p.s === '2' ? 0 : p.I, d = p.s === '2' ? p.I : 0; return { c: c, d: d, B: 20 * (c + d) / p.r, q: p.s === '2' ? p.I : 0 }; }
var SUP = {
 id: 'superfici', title: 'Stesso cerchio, superfici diverse', units: ['e9a-1', 'e9a-2'], dati: 'Attraverso questa superficie',
 desc: 'Il cerchio blu è il bordo e resta fermo. Cambia la superficie: la corrente di cariche salta, la somma no. Il campo sul cerchio non può dipendere dalla superficie che hai in mente.',
 par: [{ id: 's', nome: 'superficie', opz: [['1', 'disco piano'], ['2', 'sacco fra le armature'], ['3', 'sacco oltre il condensatore']], val: '1' }, { id: 'I', nome: 'corrente di carica (A)', min: 0, max: 10, passo: 0.5, val: 2, cifre: 1 }, { id: 'r', nome: 'raggio del cerchio (cm)', min: 2, max: 8, passo: 0.5, val: 6, cifre: 1 }],
 fisse: ['s', 'I'], scorri: 'r',
 figure: [{ titolo: 'il condensatore di lato (cm)', iso: 1, vista: function () { return [-14, 18, -10, 10]; }, disegna: function (G, p) {
  var L = p.s === '2' ? 9 : 15.5, y, h = p.r, H = M.max(h, 6.4), P;
  if (p.s !== '1') { P = seq(function (t) { return [-6 + L * M.sin(t), M.cos(t) * (h + (H - h) * M.min(1, 3 * M.sin(t)))]; }, 0, PI, 160); pieno(G, P, 'rgba(111,224,160,0.13)'); B.spezzata(G, P, { col: VER, larg: 3 }); }
  G.segmento(-13.5, 0, 1, 0, { col: FILO, larg: 4 }); G.segmento(5, 0, 17.5, 0, { col: FILO, larg: 4 }); G.segmento(1, -5, 1, 5, { col: '#dfe7f2', larg: 7 }); G.segmento(5, -5, 5, 5, { col: '#dfe7f2', larg: 7 });
  if (p.I) { A.fr(G, [-12.5, 0], [-9, 0], { col: COL.g, larg: 4 }); A.fr(G, [12, 0], [15.5, 0], { col: COL.g, larg: 4 }); G.testo('I', -11.4, 0.8, { col: COL.g }); for (y = -3.6; y < 4; y += 2.4) A.fr(G, [1.5, y], [4.6, y], { col: VER, larg: 2.4 }); }
  if (p.s === '1') pieno(G, seq(function (t) { return [-6 + 0.9 * M.cos(t), h * M.sin(t)]; }, 0, 2 * PI, 60), 'rgba(111,224,160,0.3)');
  B.spezzata(G, seq(function (t) { return [-6 + 0.9 * M.cos(t), h * M.sin(t)]; }, 0, 2 * PI, 60), { col: BLU, larg: 4 }); } }],
 legenda: 'Blu: il cerchio, visto di lato. Verde: la superficie scelta e il campo E che cresce fra le armature. Giallo: corrente di cariche.',
 valori: function (p) { var q = sup(p); return [['corrente di cariche I', f3(q.c) + ' A'], ['corrente di spostamento I_s', f3(q.d) + ' A'], ['somma', f3(q.c + q.d) + ' A'], ['B sul cerchio', f3(q.B) + ' μT'], ['carica che si accumula fra disco e superficie', f3(q.q) + ' C/s']]; },
 nota: function (p) { return !p.I ? 'Corrente zero: il campo fra le armature non cambia, quindi anche I_s è zero.' : p.s === '1' ? 'Il disco è attraversato dal filo. Conta solo I.' : p.s === '2' ? 'Il sacco passa fra le armature: nessuna carica lo attraversa, ma E cresce e I_s prende il posto di I.' : 'Il sacco taglia il secondo filo: di nuovo solo I. Dentro ci sono due cariche opposte, la somma non cambia.'; },
 casi: { 'b9-RA1': { s: '2', I: 2, r: 6 }, 'b9-Q1': { s: '2', I: 2, r: 6 }, 'b9-RA2': { s: '2', I: 5, r: 6 }, 'b9-D1': { s: '1', I: 2, r: 6 } },
 domande: [
  ['accumulo', 'Il flusso che cresce', 'e9a-1', function () { var a = rnd(2, 20), b = rnd(1, a - 1), t = rnd(1, 20), w = rnd(0, 1), x = w ? (a - b) * 1e-3 / E0 / 1e6 : (a - b) * t; return B.numero('Su un conduttore arrivano ' + a + ' mA e ne ripartono ' + b + ' mA. ' + (w ? 'Quanto vale dΦ_E/dt attraverso una superficie che lo racchiude, in 10⁶ V·m/s?' : 'Quanta carica si accumula in ' + t + ' ms, in microcoulomb?'), x, w ? 'dΦ_E/dt = (I_entra − I_esce)/ε₀ = ' + f3(x) + ' · 10⁶ V·m/s.' : 'ΔQ = (I_entra − I_esce)·Δt = ' + f3(x) + ' μC.', null, x * 0.02); }],
  ['quale', 'Che cosa passa', 'e9a-2', function () { var i = rnd(1, 9), s = rnd(1, 3), w = rnd(0, 1), v = (s === 2) === !!w; return B.scelta('Un condensatore si carica con una corrente di ' + i + ' A. La superficie ' + ['è un disco che taglia il filo', 'è un sacco che passa fra le armature e le copre tutte', 'è un sacco che passa oltre il condensatore e taglia il secondo filo'][s - 1] + '. Quanto vale la corrente di ' + (w ? 'spostamento' : 'cariche') + ' che la attraversa? Trascura gli effetti di bordo.', v ? i + ' A' : '0 A', [v ? '0 A' : i + ' A', 2 * i + ' A'], s === 2 ? 'Fra le armature non passano cariche: è tutta corrente di spostamento.' : 'Nel filo passano le cariche, e il campo elettrico variabile è trascurabile.'); }]
 ]
};

/* ---------- 2 · B fra le armature ---------- */
/* I in A, R e r in cm, B in μT */
function dentro(p) { var k = M.min(1, p.r * p.r / p.R / p.R); return { k: k, i: p.I * k, B: p.r ? 20 * p.I * k / p.r : 0, M: 20 * p.I / p.R, e: p.I / (E0 * PI * p.R * p.R * 1e-4) }; }
var DEN = {
 id: 'dentro', title: 'Il campo magnetico fra le armature', units: ['e9a-3'], dati: 'Sul cerchio di raggio r',
 desc: 'Allarga il cerchio dall’asse verso fuori. Finché sei dentro concateni sempre più flusso e B cresce. Oltre il bordo il flusso è finito e B cala.',
 par: [{ id: 'I', nome: 'corrente di carica (A)', min: 0.5, max: 10, passo: 0.5, val: 2, cifre: 1 }, { id: 'R', nome: 'raggio delle armature (cm)', min: 2, max: 8, passo: 0.5, val: 5, cifre: 1 }, { id: 'r', nome: 'raggio del cerchio r (cm)', min: 0, max: 16, passo: 0.5, val: 2, cifre: 1 }],
 fisse: ['I', 'R'], scorri: 'r',
 figure: [{ titolo: 'visto dall’asse (cm)', iso: 1, vista: function () { return [-22, 22, -16.8, 16.8]; }, disegna: function (G, p) { var q = dentro(p), i, a, l; pieno(G, giro(p.R), 'rgba(111,224,160,0.13)'); pieno(G, giro(M.min(p.r, p.R)), 'rgba(111,224,160,0.28)'); B.spezzata(G, giro(p.R), { col: VER, larg: 2 }); G.testo('⊙', -0.8, -0.8, { col: VER }); if (p.r) { B.spezzata(G, giro(p.r), { col: BLU, larg: 2 }); l = 5 * q.B / q.M; for (i = 0; i < 4; i++) { a = i * PI / 2 + PI / 4; A.fr(G, [p.r * M.cos(a), p.r * M.sin(a)], [p.r * M.cos(a) - l * M.sin(a), p.r * M.sin(a) + l * M.cos(a)], { col: BLU, larg: 3.2 }); } } } },
  { titolo: 'B (μT) in funzione di r (cm)', vista: function (p) { var t = dentro(p).M; return [-0.8, 17, -0.12 * t, 1.2 * t]; }, disegna: function (G, p) { G.vert(p.R, { col: GRI }); B.spezzata(G, seq(function (r) { return [r, dentro({ I: p.I, R: p.R, r: r }).B]; }, 0, 16, 640), { col: BLU, larg: 3.2 }); G.punto(p.r, dentro(p).B, { col: COL.ok }); } }],
 legenda: 'Verde: armatura, con E che esce dal foglio e cresce. Verde più intenso: la parte di flusso concatenata. Blu: B, in senso antiorario.',
 valori: function (p) { var q = dentro(p); return [['parte di flusso concatenata', f3(100 * q.k) + ' %'], ['corrente di spostamento concatenata', f3(q.i) + ' A'], ['B sul cerchio', f3(q.B) + ' μT'], ['B al bordo (massimo)', f3(q.M) + ' μT'], ['dE/dt', f3(q.e / 1e12) + ' · 10¹² V/(m·s)']]; },
 nota: function (p) { return !p.r ? 'Sull’asse il cerchio non concatena niente: B è zero.' : p.r <= p.R ? 'Dentro: la parte concatenata va come r², il giro come r. Resta B proporzionale a r.' : 'Fuori: tutta la corrente è concatenata. B è uguale a quello del filo.'; },
 casi: { 'b9-RA3': { I: 2, R: 5, r: 5 }, 'b9-Q4': { I: 2, R: 5, r: 5 }, 'b9-P3': { I: 2, R: 5, r: 2 }, 'b9-P4': { I: 2, R: 5, r: 10 } },
 domande: [
  ['armature', 'B dentro e fuori', 'e9a-3', function () { var I = rnd(1, 20) / 2, R = rnd(2, 10), r = rnd(1, 20), x = dentro({ I: I, R: R, r: r }).B; return B.numero('Un condensatore ha armature circolari di raggio ' + R + ' cm e si carica con ' + N.fmt(I, 2) + ' A. Quanto vale B a ' + r + ' cm dall’asse, alla quota fra le armature, in microtesla?', x, (r <= R ? 'Il punto è dentro: B = μ₀Ir/(2πR²)' : 'Il punto è fuori: B = μ₀I/(2πr)') + ' = ' + f3(x) + ' μT.', null, x * 0.02); }],
  ['parte', 'La parte di flusso', 'e9a-2', function () { var R = rnd(4, 12), r = rnd(1, R - 1), I = rnd(1, 20) * 100, x = I * r * r / R / R; return B.numero('Un condensatore ad armature circolari di raggio ' + R + ' cm si carica con ' + I + ' mA. Quanta corrente di spostamento attraversa un disco coassiale di raggio ' + r + ' cm messo fra le armature, in milliampere?', x, 'I_s = I·r²/R² = ' + f3(x) + ' mA: conta il rapporto fra le aree.', null, x * 0.02); }]
 ]
};

/* ---------- 3 · condensatore che si carica ---------- */
/* V in V, R in kΩ, a = raggio armature in cm, d in mm, t in ns; C in pF, T in ns, I in mA, E in kV/m, B al bordo in nT */
function carica(p) { var C = E0 * PI * p.a * p.a * 1e-4 / (p.d * 1e-3) * 1e12, T = p.R * C, y = M.exp(-p.t / T), I = p.V / p.R * y, E = p.V / p.d * (1 - y); return { C: C, T: T, I: I, E: E, d: p.V / p.d / T * y, s: E0 * PI * p.a * p.a * 1e-4 * p.V / p.d * 1e3 / (T * 1e-9) * y * 1e3, B: 20 * I / p.a, M: p.V / p.R }; }
function carA(p, t) { return carica({ V: p.V, R: p.R, a: p.a, d: p.d, t: t }); }
var CAR = {
 id: 'carica', title: 'Un condensatore che si carica', units: ['e9a-2', 'e9a-3'], dati: 'In questo istante',
 desc: 'La batteria si collega a zero. Segui il tempo: E sale e si ferma, B invece è massimo all’inizio e poi sparisce. B dipende da quanto in fretta cambia E.',
 par: [{ id: 'V', nome: 'fem della batteria (V)', min: 10, max: 500, passo: 10, val: 100 }, { id: 'R', nome: 'resistenza (kΩ)', min: 0.5, max: 5, passo: 0.5, val: 1, cifre: 1 }, { id: 'a', nome: 'raggio delle armature (cm)', min: 5, max: 20, passo: 1, val: 10 }, { id: 'd', nome: 'distanza fra le armature (mm)', min: 0.5, max: 3, passo: 0.5, val: 1, cifre: 1 }, { id: 't', nome: 'tempo (ns)', min: 0, max: 2000, passo: 20, val: 200 }],
 fisse: ['V', 'R', 'a', 'd'], scorri: 't',
 figure: [{ titolo: 'E fra le armature (kV/m) nel tempo (ns)', vista: function (p) { var t = p.V / p.d; return [-100, 2100, -0.12 * t, 1.2 * t]; }, disegna: function (G, p) { G.oriz(p.V / p.d, { col: GRI }); B.spezzata(G, seq(function (t) { return [t, carA(p, t).E]; }, 0, 2000, 800), { col: VER, larg: 3.2 }); G.punto(p.t, carica(p).E, { col: COL.ok }); } },
  { titolo: 'B al bordo (nT) nel tempo (ns)', vista: function (p) { var t = carA(p, 0).B; return [-100, 2100, -0.12 * t, 1.2 * t]; }, disegna: function (G, p) { var q = carica(p); if (q.T < 2000) G.vert(q.T, { col: GRI }); B.spezzata(G, seq(function (t) { return [t, carA(p, t).B]; }, 0, 2000, 800), { col: BLU, larg: 3.2 }); G.punto(p.t, q.B, { col: COL.ok }); } }],
 legenda: 'Verde: campo elettrico. Blu: campo magnetico al bordo delle armature, che segue la corrente. Linea grigia verticale: la costante di tempo τ.',
 valori: function (p) { var q = carica(p); return [['capacità', f3(q.C) + ' pF'], ['costante di tempo τ', f3(q.T) + ' ns'], ['corrente nel filo', f3(q.I) + ' mA'], ['corrente di spostamento ε₀A dE/dt', f3(q.s) + ' mA'], ['E', f3(q.E) + ' kV/m'], ['B al bordo', f3(q.B) + ' nT']]; },
 nota: function (p) { var q = carica(p); return p.t === 0 ? 'All’inizio E è zero ma cresce alla massima rapidità: B è massimo.' : p.t > 5 * q.T ? 'Carica finita: E è al massimo e non cambia più, quindi B è praticamente zero.' : 'E sale, la corrente scende. Le due correnti restano uguali in ogni istante.'; },
 casi: { 'b9-Q2': { V: 100, R: 1, a: 10, d: 1, t: 0 }, 'b9-Q3': { V: 100, R: 1, a: 10, d: 1, t: 2000 }, 'b9-D2': { V: 100, R: 1, a: 10, d: 1, t: 200 } },
 domande: [
  ['rapido', 'Dal campo alla corrente', 'e9a-2', function () { var a = rnd(1, 20) * 10, e = rnd(1, 40) / 2, x = E0 * a * 1e-4 * e * 1e12 * 1000; return B.numero('Fra due armature di area ' + a + ' cm², nel vuoto, il campo elettrico cresce di ' + N.fmt(e, 3) + ' · 10¹² V/m ogni secondo. Quanto vale la corrente di spostamento, in milliampere?', x, 'I_s = ε₀A·dE/dt = ' + f3(x) + ' mA.', null, x * 0.02); }],
  ['plastica', 'Con un dielettrico', 'e9b-2', function () { var k = rnd(3, 16) / 2, a = rnd(1, 20) * 10, e = rnd(1, 20), w = rnd(0, 1), v = E0 * a * 1e-4 * e * 1e11 * 1000, x = w ? v * (k - 1) : v * k; return B.numero('Un condensatore di area ' + a + ' cm² è riempito da un dielettrico con ε_r = ' + N.fmt(k, 2) + '. Il campo cresce di ' + e + ' · 10¹¹ V/m ogni secondo. ' + (w ? 'Quanta corrente è dovuta alla polarizzazione, in milliampere?' : 'Quanto vale la corrente nei fili, in milliampere?'), x, (w ? 'Parte di P: (ε_r − 1)ε₀A·dE/dt' : 'I = ε_rε₀A·dE/dt') + ' = ' + f3(x) + ' mA.', null, x * 0.02); }],
  ['bordo', 'B mentre si carica', 'e9a-3', function () { var i = rnd(1, 20) * 10, a = rnd(4, 20), T = rnd(1, 10) * 100, t = rnd(1, 20) * 50, x = 20 * i * M.exp(-t / T) / a; return B.numero('Un condensatore con armature circolari di raggio ' + a + ' cm si carica attraverso una resistenza. La corrente iniziale è ' + i + ' mA, la costante di tempo ' + T + ' ns. Quanto vale B al bordo delle armature dopo ' + t + ' ns, in nanotesla?', x, 'I = I₀e^(−t/τ) = ' + f3(i * M.exp(-t / T)) + ' mA, B = μ₀I/(2πR) = ' + f3(x) + ' nT.', null, x * 0.02); }]
 ]
};

/* ---------- 4 · i due campi indotti ---------- */
/* R, r in cm. k = 'B': d in T/s, E in mV/m; k = 'E': d in 10¹² V/(m·s), B in μT. Positivo = antiorario; il campo che cambia esce dal foglio quando d > 0 */
function gemello(p) { var x = p.r <= p.R ? p.r : p.R * p.R / p.r, f = p.k === 'B' ? -5 * p.d : p.d * 1e12 * U0 * E0 / 2 * 0.01 * 1e6; return { x: f * x, M: M.abs(f * p.R), c: f * x * 2 * PI * p.r / 100 }; }
var GEM = {
 id: 'gemelli', title: 'Due leggi, versi opposti', units: ['e9b-1', 'e9a-3'], dati: 'Sul cerchio di raggio r',
 desc: 'Nella zona colorata un campo perpendicolare al foglio cambia. Scegli quale: B crea un E in cerchio, E crea un B in cerchio. L’andamento è lo stesso, il verso è opposto.',
 par: [{ id: 'k', nome: 'che cosa cambia', opz: [['B', 'cambia B (Faraday)'], ['E', 'cambia E (Maxwell)']], val: 'B' }, { id: 'd', nome: 'rapidità verso di te: T/s per B, 10¹² V/(m·s) per E', min: -5, max: 5, passo: 0.5, val: 3, cifre: 1 }, { id: 'R', nome: 'raggio della zona (cm)', min: 2, max: 8, passo: 0.5, val: 5, cifre: 1 }, { id: 'r', nome: 'raggio del cerchio r (cm)', min: 0, max: 16, passo: 0.5, val: 7, cifre: 1 }],
 fisse: ['k', 'd', 'R'], scorri: 'r',
 figure: [{ titolo: 'dall’alto (cm)', iso: 1, vista: function () { return [-22, 22, -16.8, 16.8]; }, disegna: function (G, p) { var q = gemello(p), b = p.k === 'B', i, a, l, c = b ? VER : BLU; pieno(G, giro(p.R), b ? 'rgba(110,195,255,0.25)' : 'rgba(111,224,160,0.22)'); if (p.d) G.testo(p.d > 0 ? '⊙' : '⊗', -0.8, -0.8, { col: b ? BLU : VER }); if (p.r) B.spezzata(G, giro(p.r), { col: c, larg: 2 }); if (p.r && q.x) { l = 5 * q.x / q.M; for (i = 0; i < 4; i++) { a = i * PI / 2 + PI / 4; A.fr(G, [p.r * M.cos(a), p.r * M.sin(a)], [p.r * M.cos(a) - l * M.sin(a), p.r * M.sin(a) + l * M.cos(a)], { col: c, larg: 3.4 }); } } } }],
 legenda: 'Blu: campo magnetico. Verde: campo elettrico. Il simbolo al centro dice dove punta la variazione, non il campo: ⊙ verso di te, ⊗ lontano da te.',
 valori: function (p) { var q = gemello(p), b = p.k === 'B'; return [[b ? 'E in cerchio' : 'B in cerchio', f3(q.x) + (b ? ' mV/m' : ' μT')], ['verso', q.x > 0 ? 'antiorario' : q.x < 0 ? 'orario' : 'nessuno'], ['circuitazione', f3(q.c) + (b ? ' mV' : ' μT·m')], ['valore al bordo', f3(q.M) + (b ? ' mV/m' : ' μT')]]; },
 nota: function (p) { return !p.d ? 'Niente cambia: nessun campo in cerchio.' : p.k === 'B' ? 'Faraday ha il segno meno: con la variazione verso di te E gira in senso orario.' : 'Ampère–Maxwell ha il segno più: con la variazione verso di te B gira in senso antiorario.'; },
 casi: { 'b9-RA4': { k: 'B', d: 3, R: 5, r: 7 }, 'b9-Q6': { k: 'B', d: 3, R: 5, r: 7 }, 'b9-D3': { k: 'E', d: 3, R: 5, r: 7 } },
 domande: [
  ['giri', 'Il verso del campo', 'e9b-1', function () { var b = rnd(0, 1), u = rnd(0, 1), c = rnd(0, 1), o = ((u === c) === !b); return B.scelta('In una zona rotonda c’è un campo ' + (b ? 'magnetico' : 'elettrico') + (u ? ' uscente dal foglio' : ' entrante nel foglio') + ' che ' + (c ? 'aumenta' : 'diminuisce') + '. Il campo ' + (b ? 'elettrico' : 'magnetico') + ' che nasce attorno gira in senso', o ? 'antiorario' : 'orario', [o ? 'orario' : 'antiorario', 'nessuno: non nasce'], 'La variazione punta ' + (u === c ? 'verso di te' : 'lontano da te') + '. ' + (b ? 'Faraday ha il meno: verso opposto alla mano destra.' : 'Ampère–Maxwell ha il più: mano destra, pollice lungo la variazione.')); }],
  ['bordi', 'Circuitazione di E', 'e9b-1', function () { var a = rnd(1, 20) * 10, b = rnd(1, 20) / 10, g = pick([0, 60]), x = a * 1e-4 * b * (g ? 0.5 : 1) * 1000; return B.numero('Una linea chiusa piana racchiude un’area di ' + a + ' cm². Un campo B uniforme, ' + (g ? 'a 60° dalla normale' : 'perpendicolare al piano') + ', cresce di ' + N.fmt(b, 2) + ' T al secondo. Quanto vale la circuitazione di E lungo la linea, in modulo, in millivolt?', x, '|∮E·dl| = A cos θ·dB/dt = ' + f3(x) + ' mV.', null, x * 0.02); }]
 ]
};

/* ---------- 5 · onda piana ---------- */
/* E in V/m, B in μT, f in MHz, x in m, t in frazioni di periodo; va verso x positivo */
function onda(p) { var l = CL / (p.f * 1e6), F = 2 * PI * (p.x / l - p.t), e = p.E * M.cos(F); return { l: l, e: e, b: e / CL * 1e6, ue: E0 * e * e / 2 * 1e9, ub: M.pow(e / CL, 2) / 2 / U0 * 1e9, k: F }; }
function onA(p, x) { return onda({ E: p.E, f: p.f, t: p.t, x: x }); }
var OND = {
 id: 'onda', title: 'Un’onda piana', units: ['e9b-3', 'e9b-4'], dati: 'Nel punto x, in questo istante',
 desc: 'Fai avanzare il tempo: le due curve si spostano insieme verso destra. E e B hanno massimi e zeri negli stessi punti. Il loro rapporto è sempre c.',
 par: [{ id: 'E', nome: 'ampiezza di E (V/m)', min: 10, max: 1000, passo: 10, val: 300 }, { id: 'f', nome: 'frequenza (MHz)', min: 50, max: 500, passo: 10, val: 100 }, { id: 'x', nome: 'posizione x (m)', min: 0, max: 6, passo: 0.05, val: 1, cifre: 2 }, { id: 't', nome: 'tempo (in periodi)', min: 0, max: 2, passo: 0.05, val: 0, cifre: 2 }],
 fisse: ['E', 'f', 'x'], scorri: 't',
 figure: [{ titolo: 'E (V/m) lungo x (m)', vista: function (p) { return [-0.3, 6.3, -1.25 * p.E, 1.25 * p.E]; }, disegna: function (G, p) { B.spezzata(G, seq(function (x) { return [x, onA(p, x).e]; }, 0, 6, 900), { col: VER, larg: 3.2 }); G.vert(p.x, { col: GRI }); G.punto(p.x, onda(p).e, { col: COL.ok }); } },
  { titolo: 'B (μT) lungo x (m)', vista: function (p) { var b = p.E / CL * 1e6; return [-0.3, 6.3, -1.25 * b, 1.25 * b]; }, disegna: function (G, p) { B.spezzata(G, seq(function (x) { return [x, onA(p, x).b]; }, 0, 6, 900), { col: BLU, larg: 3.2 }); G.vert(p.x, { col: GRI }); G.punto(p.x, onda(p).b, { col: COL.ok }); } }],
 legenda: 'Verde: E, lungo y. Blu: B, lungo z. Le due direzioni sono perpendicolari: qui i grafici sono separati per leggerli meglio.',
 valori: function (p) { var q = onda(p); return [['E', f3(q.e) + ' V/m'], ['B', f3(q.b) + ' μT'], ['lunghezza d’onda c/f', f3(q.l) + ' m'], ['densità di energia elettrica', f3(q.ue) + ' nJ/m³'], ['densità di energia magnetica', f3(q.ub) + ' nJ/m³']]; },
 nota: function (p) { var q = onda(p); return M.abs(q.e) < 0.02 * p.E ? 'Qui E e B sono quasi a zero, tutti e due.' : 'Le due densità di energia sono uguali in ogni punto e in ogni istante.'; },
 casi: { 'b9-RA6': { E: 300, f: 100, x: 0, t: 0 }, 'b9-Q9': { E: 300, f: 100, x: 1, t: 0 }, 'b9-P7': { E: 300, f: 100, x: 0, t: 0 } },
 domande: [
  ['rapporto', 'Da un campo all’altro', 'e9b-3', function () { var w = rnd(0, 1), e = rnd(1, 40) * 30, b = rnd(1, 40) / 10, x = w ? b * 1e-6 * CL : e / CL * 1e6; return B.numero(w ? 'In un’onda piana nel vuoto, in un certo istante, B vale ' + N.fmt(b, 2) + ' μT. Quanto vale E nello stesso punto, in volt al metro?' : 'In un’onda piana nel vuoto, in un certo istante, E vale ' + e + ' V/m. Quanto vale B nello stesso punto, in microtesla?', x, (w ? 'E = cB' : 'B = E/c') + ' = ' + f3(x) + (w ? ' V/m.' : ' μT.'), null, x * 0.02); }],
  ['periodo', 'La distanza in un periodo', 'e9b-4', function () { var f = rnd(1, 40) * 25, x = CL / (f * 1e6) * 100; return B.numero('Un circuito lavora a ' + f + ' MHz. Quanta strada fa la luce nel vuoto in un periodo, in centimetri?', x, 'c/f = ' + f3(x) + ' cm. Un circuito molto più piccolo si può trattare come lento.', null, x * 0.02); }],
  ['rame', 'Quanto conta in un filo', 'e9b-4', function () { var m = pick([['rame', 1.7, -8], ['ferro', 10, -8], ['grafite', 1, -5]]), f = pick([50, 400, 1000]), x = 2 * PI * f * E0 * m[1] * M.pow(10, m[2]) * 1e18; return B.numero('In un filo di ' + m[0] + ', con resistività ' + N.fmt(m[1], 2) + ' · 10' + (m[2] === -8 ? '⁻⁸' : '⁻⁵') + ' Ω·m, passa corrente alternata a ' + f + ' Hz. Quanto vale il rapporto fra il massimo della corrente di spostamento e il massimo di quella di conduzione, in unità di 10⁻¹⁸?', x, 'I_s/I = ωε₀ρ = ' + f3(x) + ' · 10⁻¹⁸: trascurabile.', null, x * 0.02); }]
 ]
};

var X = B.atlante(9, [SUP, DEN, CAR, GEM, OND], { sup: sup, dentro: dentro, carica: carica, gemello: gemello, onda: onda }, 'AtlasFisII9');
if (nodo) module.exports = X;
})(typeof window !== 'undefined' ? window : globalThis);
