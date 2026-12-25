/* Disegno tecnico · Blocco 11, laboratorio "Catene di quote" (LabCatene): si parte da una faccia della quota cercata e si arriva all'altra cliccando una quota dopo
 * l'altra; poi i segni, i tre valori (nominale, massimo, minimo) e i cursori, che spostano ogni quota dentro la sua tolleranza finché il gruppo non si monta più.
 *  CATENE   casi con misure a caso; pun[nome] = ascissa vera di ogni superficie, quote [nome, da, a, tolleranza], ris = [nome, da, a] quota cercata,
 *           pezzi { n: nome, ct: verso del tratteggio (0 = intero), p: contorni con vertici [x, y] }. Una x è il nome di una superficie, [nome, pixel in più] oppure
 *           [nome, nome, frazione]: così il disegno segue le superfici anche quando le quote cambiano. fisse[nome] = [PC, telefono]: pixel fino alla superficie dopo
 *           fa(rnd, v): le misure che ci sono in v non sono a caso (ESERCIZI: quelle di una domanda del sito)
 *           gioco = che cosa succede se la quota cercata è negativa (assente: non è un gioco), urto = [y0, y1, limite] altezze dove i due pezzi si coprono
 *  Lo schizzo non è in scala: gli spessori piccoli e il gioco sono allargati (base), l'ordine delle superfici è quello vero.
 * Prove: tests/lab_catene_disegno_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null, G = g.DisGruppo || req('./gruppo.js'), U = g.FisUI || req('../../fisica/core/ui.js');
var h = U.h, esc = U.esc, INK = '#1b2233', VIA = '#6a3fb5', PIU = '#0f7040', MENO = '#1c62d1', ARA = '#b03f06', ROSSO = '#c2255c', CARTA = '#f6f4ec';
var TINTE = { forcella: '#d3ddf6', braccio: '#d3ddf6', base: '#d3ddf6', albero: '#e2d8f3', perno: '#e2d8f3', vite: '#e2d8f3', tirante: '#e2d8f3', ruota: '#f7e0b8', mozzo: '#f7e0b8', coperchio: '#f7e0b8', traversa: '#f7e0b8', rosetta: '#cfead2', dado: '#cfe9ee', barra: '#d3ddf6', anello: '#3c4560' };
function num(x) { var v = Math.round(x * 1000) / 1000; return String(v === 0 ? 0 : v).replace('.', ',').replace('-', '−'); }
function tondo(x) { return Math.round(x * 1000) / 1000; }
function rn(r, a, b, p) { p = p || 1; return tondo(a + p * Math.floor(r() * ((b - a) / p + 1))); }
function ret(a, b, y0, y1) { return [[a, y0], [b, y0], [b, y1], [a, y1]]; }
function sotto(P) { return P.map(function (q) { return [q[0], -q[1]]; }); }

/* ================= casi ================= */
var CATENE = [
 { id: 'forcella', nome: 'Ruota nella forcella', fa: function (r, v) {
  v = v || {}; var C = v.C || rn(r, 2, 5), B = v.B || rn(r, 30, 50), J = v.J || rn(r, 2, 8) / 10, W = rn(r, 10, 15), P = { p0: -W - 6, f0: -W, a: 0, b: C, c: C + B, d: 2 * C + B, e: 2 * C + B + J, f1: 2 * C + B + J + W, p1: 2 * C + B + J + W + 8, r0: C + B / 2 - 8, r1: C + B / 2 + 8 }, ru = [['b', 7], ['c', 7], ['c', 15], ['r1', 15], ['r1', 36], ['r0', 36], ['r0', 15], ['b', 15]];
  return { d: 'La ruota gira tra i due bracci della forcella, con una rosetta per parte. Quanto gioco J resta a destra?', pun: P, radice: 'a', segue: { r0: 'b', r1: 'b', p0: 'a', p1: 'a' }, gioco: 'La ruota con le due rosette è più larga della forcella: non entra.', urto: [7, 14],
   pezzi: [{ n: 'forcella', ct: 135, p: [[['f0', 7], ['a', 7], ['a', 44], ['e', 44], ['e', 7], ['f1', 7], ['f1', 56], ['f0', 56]], ret('f0', 'a', -20, -7), ret('e', 'f1', -20, -7)], et: ['f0', 'a', 0.5, 50] }, { n: 'ruota', ct: 45, p: [ru, sotto(ru)], et: ['r0', 'r1', 0.5, 27] },
    { n: 'perno', ct: 0, p: [[['p0', -13], ['f0', -13], ['f0', -7], ['p1', -7], ['p1', 7], ['f0', 7], ['f0', 13], ['p0', 13]]], et: ['f1', 'p1', 0.6, 3] }, { n: 'rosetta', ct: 0, p: [ret('a', 'b', -14, 14)], et: ['a', 'b', 0.5, 10] }, { n: 'rosetta', ct: 0, p: [ret('c', 'd', -14, 14)], et: ['c', 'd', 0.5, 10] }],
   assi: [[['p0', -8], 0, ['p1', 8], 0]], nomi: { a: 'faccia interna del braccio sinistro', b: 'faccia tra rosetta sinistra e mozzo', c: 'faccia tra mozzo e rosetta destra', d: 'faccia libera della rosetta destra', e: 'faccia interna del braccio destro', f1: 'faccia esterna del braccio destro', r0: 'fianco sinistro della corona', r1: 'fianco destro della corona' },
   quote: [['A', 'a', 'e', 0.1], ['B', 'b', 'c', 0.1], ['C₁', 'a', 'b', 0.05], ['C₂', 'c', 'd', 0.05], ['S', 'e', 'f1', 0.2], ['L', 'r0', 'r1', 0.2]], ris: ['J', 'd', 'e'] }; } },
 { id: 'anello', nome: 'Anello elastico sul perno', fa: function (r) {
  var S = rn(r, 10, 16), I = rn(r, 30, 60), J = rn(r, 2, 8) / 10, d = 2 * S + I, P = { h: -6, a: 0, b: S, c: S + I, d: d, e: d + J, f: d + J + 1.2, g: d + J + 6.2 }, su = [['a', 9], ['b', 9], ['b', 32], ['c', 32], ['c', 9], ['d', 9], ['d', 46], ['a', 46]];
  return { d: 'Il perno ha la testa a sinistra e, a destra, una gola con l\'anello elastico. Quanto gioco J resta tra l\'anello e la forcella?', pun: P, radice: 'a', segue: { f: 'e' }, fisse: { e: [16, 10] }, gioco: 'La forcella arriva oltre la gola: l\'anello non entra.', urto: [9, 15, 'f'],
   pezzi: [{ n: 'forcella', ct: 135, p: [su, ret('a', 'b', -24, -9), ret('c', 'd', -24, -9)], et: ['b', 'c', 0.5, 39] }, { n: 'perno', ct: 0, p: [[['h', -17], ['a', -17], ['a', -9], ['e', -9], ['e', -6], ['f', -6], ['f', -9], ['g', -9], ['g', 9], ['f', 9], ['f', 6], ['e', 6], ['e', 9], ['a', 9], ['a', 17], ['h', 17]]], et: ['b', 'c', 0.2, 4] }, { n: 'anello', ct: -1, p: [ret('e', 'f', 6, 15), ret('e', 'f', -15, -6)], et: ['e', 'f', 0.5, 13] }],
   assi: [[['h', -8], 0, ['g', 8], 0]], nomi: { h: 'faccia esterna della testa', a: 'faccia tra testa e forcella', b: 'faccia interna del braccio sinistro', c: 'faccia interna del braccio destro', d: 'faccia esterna del braccio destro', e: 'fianco della gola, dove appoggia l\'anello', g: 'estremità del perno' },
   quote: [['G', 'a', 'e', 0.1], ['S₁', 'a', 'b', 0.1], ['I', 'b', 'c', 0.1], ['S₂', 'c', 'd', 0.1], ['P', 'a', 'g', 0.3], ['T', 'h', 'a', 0.2]], ris: ['J', 'd', 'e'] }; } },
 { id: 'vite', nome: 'Vite nel foro cieco', fa: function (r, v) {
  v = v || {}; var R = v.R || rn(r, 1, 3), S = v.S || rn(r, 10, 20), A = v.A || rn(r, 12, 20), J = v.J || rn(r, 2, 5), P = { t: -R - 7, a: -R, b: 0, c: S, d: S + A, e: S + A + J, f: S + A + J + 12 };
  return { d: 'La vite stringe il coperchio sulla base, con una rosetta sotto la testa. Quanto spazio J resta tra la punta della vite e il fondo del foro cieco?', pun: P, radice: 'c', segue: {}, gioco: 'La vite tocca il fondo prima di stringere il coperchio.', urto: [0, 7.5],
   pezzi: [{ n: 'coperchio', ct: 45, p: [ret('b', 'c', 11, 40), ret('b', 'c', -40, -11)], et: ['b', 'c', 0.5, 32] }, { n: 'base', ct: 135, p: [[['c', 7.5], ['e', 7.5], [['e', 7], 0], ['e', -7.5], ['c', -7.5], ['c', -40], ['f', -40], ['f', 40], ['c', 40]]], et: ['c', 'f', 0.7, 32] },
    { n: 'vite', ct: 0, p: [[['t', -15], ['a', -15], ['a', -9], ['d', -9], ['d', 9], ['a', 9], ['a', 15], ['t', 15]]], et: ['t', 'a', 0.4, 11] }, { n: 'rosetta', ct: 0, p: [ret('a', 'b', -18, 18)], et: ['a', 'b', 0.5, 15] }],
   fini: [['c', 9, ['d', 'e', 0.5], 9], ['c', -9, ['d', 'e', 0.5], -9], [['a', 'd', 0.3], 7.5, 'd', 7.5], [['a', 'd', 0.3], -7.5, 'd', -7.5]], grosse: [[['d', 'e', 0.5], -9, ['d', 'e', 0.5], 9], ['t', 7.5, 'a', 7.5], ['t', -7.5, 'a', -7.5], [['a', 'd', 0.3], -9, ['a', 'd', 0.3], 9]], assi: [[['t', -8], 0, ['f', 8], 0]],
   nomi: { t: 'faccia superiore della testa', a: 'faccia tra testa e rosetta', b: 'faccia tra rosetta e coperchio', c: 'faccia tra coperchio e base', d: 'punta della vite', e: 'fondo del foro cieco', f: 'faccia opposta della base' },
   quote: [['L', 'a', 'd', 0.3], ['R', 'a', 'b', 0.1], ['S', 'b', 'c', 0.2], ['F', 'c', 'e', 0.5], ['K', 't', 'a', 0.1], ['H', 'c', 'f', 0.3]], ris: ['J', 'd', 'e'] }; } },
 { id: 'mozzo', nome: 'Mozzo stretto da rosetta e dado', fa: function (r) {
  var B = rn(r, 30, 60), J = rn(r, 10, 20) / 10, P = { s0: -30, s: -20, a: 0, b: B - J, c: B, d: B + 3, e: B + 17.8, f: B + 26 };
  return { d: 'Il mozzo appoggia allo spallamento dell\'albero. Di quanto J sporge oltre la sua sede, così che la rosetta prema proprio su di lui?', pun: P, radice: 'a', segue: { s0: 's' }, gioco: 'La rosetta appoggia sull\'albero e il mozzo resta lento.', urto: [9, 13],
   pezzi: [{ n: 'mozzo', ct: 45, p: [ret('a', 'c', 13, 36), ret('a', 'c', -36, -13)], et: ['a', 'c', 0.6, 28] }, { n: 'albero', ct: 0, p: [[['s0', -13], ['s', -13], ['s', -21], ['a', -21], ['a', -13], ['b', -13], ['b', -9], ['f', -9], ['f', 9], ['b', 9], ['b', 13], ['a', 13], ['a', 21], ['s', 21], ['s', 13], ['s0', 13]]], et: ['s', 'a', 0.5, 15] },
    { n: 'rosetta', ct: 0, p: [ret('c', 'd', -20, 20)], et: ['c', 'd', 0.5, 16] }, { n: 'dado', ct: 0, p: [ret('d', 'e', -17, 17)], et: ['d', 'e', 0.6, 13] }],
   fini: [['e', 7.5, 'f', 7.5], ['e', -7.5, 'f', -7.5]], grosse: [['d', 8.5, 'e', 8.5], ['d', -8.5, 'e', -8.5]], assi: [[['s0', -8], 0, ['f', 8], 0]],
   nomi: { s: 'faccia sinistra dello spallamento', a: 'faccia tra spallamento e mozzo', b: 'fine della sede', c: 'faccia tra mozzo e rosetta', d: 'faccia tra rosetta e dado', e: 'faccia esterna del dado' },
   quote: [['B', 'a', 'c', 0.1], ['S', 'a', 'b', 0.1], ['R', 'c', 'd', 0.1], ['D', 'd', 'e', 0.2], ['G', 's', 'a', 0.3]], ris: ['J', 'b', 'c'] }; } },
 { id: 'perno', nome: 'Interasse perno e tirante', corso: 'b11-P2.2', fa: function (r, v) {
  v = v || {}; var R = v.R || rn(r, 6, 10), T = v.T || rn(r, 1, 3), S1 = v.S1 || rn(r, 9, 14), I1 = v.I1 || rn(r, 3, 5), L = v.L || rn(r, 60, 100, 4), I2 = v.I2 || rn(r, 3, 5), S2 = v.S2 || rn(r, 9, 14), D = v.D || rn(r, 18, 30, 2);
  var p = R, q = p - T, e = q + S1, t1 = e - I1, t2 = t1 + L, u = t2 - I2, f = u + S2, w = f + D, P = { o0: -R, o: 0, q: q, p: p, t1: t1, r: e, u: u, t2: t2, v: f, w: w, w1: w + 6 };
  return { d: 'Il perno appoggia nella scanalatura della prima barra; la traversa entra un po\' in tutte e due le barre. Quanto vale l\'interasse J tra perno e tirante?', pun: P, radice: 'o', segue: { o0: 'o', w1: 'w' }, fisse: { o0: [58, 36], o: [36, 22], q: [22, 14], w: [42, 24] },
   pezzi: [{ n: 'perno', ct: 45, tondi: [['o', 'o', 'p']], et: ['o0', 'o', 0.6, 0] }, { n: 'barra', ct: 135, p: [[['q', 44], ['r', 44], ['r', 11], ['t1', 11], ['t1', -11], ['r', -11], ['r', -44], ['q', -44], ['q', -29], ['p', -29], ['p', 29], ['q', 29]]], et: ['q', 'r', 0.6, 38] }, { n: 'traversa', ct: 45, p: [ret('t1', 't2', -11, 11)], et: ['t1', 't2', 0.5, 4] },
    { n: 'barra', ct: 135, p: [[['u', 44], ['v', 44], ['v', -44], ['u', -44], ['u', -11], ['t2', -11], ['t2', 11], ['u', 11]]], et: ['u', 'v', 0.6, 38] }, { n: 'tirante', ct: 135, tondi: [['w', 'w', 'w1']], et: ['w', 'w1', 0.4, 0] }],
   assi: [[['o0', -8], 0, 'q', 0], ['o', -30, 'o', 30], ['v', 0, ['w1', 8], 0], ['w', -24, 'w', 24]], giu: { o: 0, w: 0 },
   nomi: { o: 'centro del perno', p: 'fondo della scanalatura, dove tocca il perno', q: 'faccia esterna della prima barra', r: 'faccia interna della prima barra', t1: 'estremità sinistra della traversa', u: 'faccia interna della seconda barra', t2: 'estremità destra della traversa', v: 'faccia esterna della seconda barra', w: 'centro del tirante' },
   quote: [['R', 'o', 'p', 0.05], ['T', 'q', 'p', 0.05], ['S₁', 'q', 'r', 0.05], ['I₁', 't1', 'r', 0.05], ['L', 't1', 't2', 0.1], ['I₂', 'u', 't2', 0.05], ['S₂', 'u', 'v', 0.05], ['D', 'v', 'w', 0.1]], ris: ['J', 'o', 'w'] }; } },
 { id: 'traversa', nome: 'Traversa tra due piastre', corso: 'b11-P2.3', fa: function (r, v) {
  v = v || {}; var B = v.B || rn(r, 100, 160, 10), E = v.E || rn(r, 4, 8), S = v.S || rn(r, 8, 14), I = v.I || rn(r, 2, 4), k = rn(r, 40, 50, 5), P = { a: 0, b: E, i: E + S - I, c: E + S, k: k, f: B - E - S, j: B - E - S + I, g: B - E, h: B };
  return { d: 'Due piastre stanno in piedi su una barra; la traversa interna entra un po\' in tutte e due. Quanto deve essere lunga?', pun: P, radice: 'a', segue: {},
   pezzi: [{ n: 'barra', ct: 45, p: [ret('a', ['k', -7], -44, -28), ret(['k', 7], 'h', -44, -28)], et: ['k', 'f', 0.5, -36] }, { n: 'piastra', ct: 135, p: [[['b', -28], ['c', -28], ['c', 2], ['i', 2], ['i', 20], ['c', 20], ['c', 42], ['b', 42]]], et: ['b', 'c', 0.4, 34] }, { n: 'piastra', ct: 135, p: [[['f', -28], ['g', -28], ['g', 42], ['f', 42], ['f', 20], ['j', 20], ['j', 2], ['f', 2]]], et: ['f', 'g', 0.6, 34] }, { n: 'traversa', ct: 45, p: [ret('i', 'j', 2, 20)], et: ['i', 'j', 0.5, 14] }],
   grosse: [[['k', -7], -28, ['k', 7], -28], [['k', -7], -44, ['k', 7], -44]], assi: [['k', -52, 'k', -20]], giu: { k: -46 },
   nomi: { a: 'estremità sinistra della barra', b: 'faccia esterna della piastra sinistra', i: 'fondo della cava sinistra, dove inizia la traversa', c: 'faccia interna della piastra sinistra', k: 'asse del foro', f: 'faccia interna della piastra destra', j: 'fondo della cava destra, dove finisce la traversa', g: 'faccia esterna della piastra destra', h: 'estremità destra della barra' },
   quote: [['B', 'a', 'h', 0.1], ['E₁', 'a', 'b', 0.05], ['S₁', 'b', 'c', 0.05], ['I₁', 'i', 'c', 0.05], ['I₂', 'f', 'j', 0.05], ['S₂', 'f', 'g', 0.05], ['E₂', 'g', 'h', 0.05], ['F', 'a', 'k', 0.1]], ris: ['L', 'i', 'j'] }; } }
];
TINTE.piastra = '#cfead2';
/* domande del sito che si aprono qui con i loro numeri: [caso, misure, da dove vengono, le tolleranze sono nella domanda] */
var ESERCIZI = {
 'b11-P2.2': ['perno', { R: 8, T: 2, S1: 10, I1: 4, L: 88, I2: 4, S2: 10, D: 24 }, 'dell\'Esercitazione 7, p. 5 e 16'], 'b11-P2.3': ['traversa', { B: 120, E: 5, S: 10, I: 3 }, 'dell\'Esercitazione 7, p. 6'],
 'b11-Q7.2': ['forcella', { C: 2.3, B: 45, J: 0.4 }, 'della domanda 7.2', true], 'b11-Q7.4': ['vite', { R: 2, S: 15, A: 13, J: 7 }, 'della domanda 7.4']
};
function trova(id) { return CATENE.filter(function (K) { return K.id === id; })[0]; }

/* ================= conti ================= */
/* tutti i cammini semplici da ris.da a ris.a lungo le quote: segno + se percorsa da sinistra a destra */
function cammini(c) {
 var out = []; (function va(p, us) {
  if (p === c.ris[2]) { out.push(us); return; }
  c.quote.forEach(function (q) { if (us[q[0]]) return; var v = q[1] === p ? q[2] : q[2] === p ? q[1] : null; if (!v) return; var n = Object.assign({}, us); n[q[0]] = q[1] === p ? 1 : -1; if (Object.keys(n).length <= c.quote.length) va(v, n); });
 })(c.ris[1], {}); return out;
}
function misura(c, q) { return tondo(c.pun[q[2]] - c.pun[q[1]]); }
function valore(c, seg) { var v = 0, t = 0; c.quote.forEach(function (q) { var s = seg[q[0]] || 0; v += s * misura(c, q); t += Math.abs(s) * q[3]; }); return { v: tondo(v), t: tondo(t) }; }
function quota(c, n) { return c.quote.filter(function (q) { return q[0] === n; })[0]; }
/* passo dalla superficie p lungo la quota q → dove si arriva, null se la quota non parte da lì */
function passo(q, p) { return q[1] === p ? q[2] : q[2] === p ? q[1] : null; }
/* le quote della catena nell'ordine in cui si percorrono, con dove si parte e dove si arriva */
function percorso(c, seg) {
 var p = c.ris[1], L = [], us = {}; while (p !== c.ris[2]) { var q = c.quote.filter(function (x) { return seg[x[0]] && !us[x[0]] && passo(x, p); })[0]; if (!q) return null; us[q[0]] = 1; L.push({ n: q[0], da: p, a: passo(q, p), s: q[1] === p ? 1 : -1 }); p = passo(q, p); } return L;
}
/* di quanto si sposta ogni superficie se le quote hanno gli scarti dev (mm): la radice sta ferma, le superfici senza quote seguono il loro pezzo */
function spostamenti(c, dev) {
 var s = {}, coda = [c.radice]; s[c.radice] = 0;
 while (coda.length) { var p = coda.shift(); c.quote.forEach(function (q) { var v = passo(q, p); if (v && s[v] === undefined) { s[v] = s[p] + (q[1] === p ? 1 : -1) * (dev[q[0]] || 0); coda.push(v); } }); }
 for (var k = 0; k < 3; k++) for (var n in c.pun) if (s[n] === undefined) { var a = c.segue && c.segue[n]; if (a && s[a] !== undefined) s[n] = s[a]; else if (k === 2) s[n] = 0; }
 c.quote.forEach(function (q) { if (c.segue && c.segue[q[1]] !== undefined && c.segue[q[2]] === c.segue[q[1]] && dev[q[0]]) s[q[2]] = s[q[1]] + dev[q[0]]; }); return s;
}
function giocoCon(c, dev) { var s = spostamenti(c, dev); return tondo(c.pun[c.ris[2]] - c.pun[c.ris[1]] + s[c.ris[2]] - s[c.ris[1]]); }
/* scarti che portano la quota cercata al massimo (v = 1) o al minimo (v = −1) */
function estremo(c, seg, v) { var d = {}; c.quote.forEach(function (q) { if (seg[q[0]]) d[q[0]] = v * seg[q[0]] * q[3]; }); return d; }
/* n gruppi con le quote prese a caso dentro la tolleranza */
function aCaso(c, seg, n, rnd) { var o = []; for (var i = 0; i < n; i++) { var d = {}; c.quote.forEach(function (q) { if (seg[q[0]]) d[q[0]] = (2 * rnd() - 1) * q[3]; }); o.push(giocoCon(c, d)); } return o; }
/* "J = A − B − C₁", prima le quote con il più; con i numeri se num è vero */
function formula(c, seg, numeri) {
 var L = c.quote.filter(function (q) { return seg[q[0]]; }), t = L.filter(function (q) { return seg[q[0]] > 0; }).concat(L.filter(function (q) { return seg[q[0]] < 0; })).map(function (q, i) { return (seg[q[0]] < 0 ? (i ? ' − ' : '−') : i ? ' + ' : '') + (numeri ? num(misura(c, q)) : q[0]); }).join(''); return t;
}
function vicino(a, b) { return Math.abs(a - b) < 0.006; }
/* che errore può essere: quale = 'v' nominale, 'M' massimo, 'm' minimo; dati = i tre valori scritti */
function diagnosi(c, seg, quale, dati) {
 var V = valore(c, seg), x = dati[quale], L = c.quote.filter(function (q) { return seg[q[0]]; }), alg = 0, max = 0; L.forEach(function (q) { alg += seg[q[0]] * q[3]; max = Math.max(max, q[3]); });
 if (quale === 'v') {
  for (var i = 0; i < L.length; i++) { var m = seg[L[i][0]] * misura(c, L[i]); if (vicino(x, V.v - 2 * m)) return 'Esce così se cambi il segno di ' + L[i][0] + '.'; if (vicino(x, V.v - m)) return 'Esce così se dimentichi ' + L[i][0] + '.'; }
  return 'Rifai la somma: ' + formula(c, seg, true) + '.';
 }
 var n = isFinite(dati.v) && !vicino(dati.v, V.v) ? dati.v : V.v, t = Math.abs(x - n), giusto = quale === 'M' ? V.v + V.t : V.v - V.t;
 if (vicino(x, 2 * V.v - giusto)) return 'Hai scambiato massimo e minimo.';
 if (vicino(t, V.t)) return 'La tolleranza è giusta, ma parti da un nominale sbagliato.';
 if (vicino(t, Math.abs(alg)) && !vicino(V.t, Math.abs(alg))) return 'Le tolleranze si sommano sempre, anche quelle delle quote con il meno.';
 if (vicino(t, max) && !vicino(V.t, max)) return 'Hai usato una tolleranza sola: vanno sommate tutte.';
 return 'La tolleranza di ' + c.ris[0] + ' è la somma: ' + L.map(function (q) { return num(q[3]); }).join(' + ') + ' = ' + num(V.t) + '.';
}

/* ================= schizzo ================= */
/* misure dello schizzo largo W pixel: le superfici nell'ordine vero, gli spessori piccoli allargati, il gioco largo quanto basta per vederlo */
function base(c, W) {
 var st = W < 560, N = Object.keys(c.pun).sort(function (a, b) { return c.pun[a] - c.pun[b]; }), m = st ? 11 : 15, marg = st ? 22 : 34, J = c.pun[c.ris[2]] - c.pun[c.ris[1]], gj = c.gioco ? Math.max(st ? 22 : 30, Math.min(st ? 42 : 72, (st ? 55 : 90) * J)) : 0, L = [], X = {}, x = marg, i, f;
 for (i = 1; i < N.length; i++) { var d = c.pun[N[i]] - c.pun[N[i - 1]], g0 = c.gioco && c.pun[N[i - 1]] >= c.pun[c.ris[1]] - 1e-9 && c.pun[N[i]] <= c.pun[c.ris[2]] + 1e-9; f = c.fisse && c.fisse[N[i - 1]]; L.push(d < 1e-9 ? { w: 0 } : f ? { w: f[st ? 1 : 0] } : g0 ? { w: gj * d / J } : { m: m, p: Math.pow(d, 0.75) }); }
 var fissi = 0, pesi = 0; L.forEach(function (l) { if (l.w !== undefined) fissi += l.w; else { fissi += l.m; pesi += l.p; } }); var k = Math.max(0, W - 2 * marg - fissi) / (pesi || 1); X[N[0]] = x;
 L.forEach(function (l, j) { x += l.w !== undefined ? l.w : l.m + k * l.p; X[N[j + 1]] = x; });
 return { W: W, X: X, st: st, ky: st ? 1.2 : 1.65, fs: st ? 13 : 14, riga: st ? 34 : 33, M: c.gioco ? gj / J : (st ? 16 : 26) / c.quote.reduce(function (a, q) { return a + q[3]; }, 0) };
}
function largo(t, fs) { return String(t).length * fs * 0.56; } // larghezza stimata di una scritta, un po' abbondante
/* quote su righe parallele: le corte vicino al pezzo, mai due scritte o due linee sovrapposte → { nome: { a, z, y (numero di riga), tx } } */
function righe(voci, X, W, fs) {
 var R = [], o = {}; voci.slice().sort(function (p, q) { return Math.abs(X[p.a] - X[p.da]) - Math.abs(X[q.a] - X[q.da]); }).forEach(function (v) {
  var a = Math.min(X[v.da], X[v.a]), z = Math.max(X[v.da], X[v.a]), l = largo(v.t, fs), cx = Math.max(l / 2 + 4, Math.min(W - l / 2 - 4, (a + z) / 2)), i0 = Math.min(a - (z - a < 34 ? 18 : 0), cx - l / 2) - 7, i1 = Math.max(z + (z - a < 34 ? 18 : 0), cx + l / 2) + 7, y = 0;
  while (R[y] && R[y].some(function (r) { return i0 < r[1] && i1 > r[0]; })) y++; (R[y] = R[y] || []).push([i0, i1]); o[v.n] = { a: X[v.da], z: X[v.a], y: y, tx: cx, i0: i0, i1: i1, l: l };
 }); o.n = R.length; return o;
}
/* nomi dei pezzi sopra il disegno, in ordine e senza coprirsi: una riga se ci stanno, se no due */
function schiera(L, W, fs) {
 L = L.map(function (e) { return { t: e.t, ax: e.ax, ay: e.ay, l: largo(e.t, fs) }; }).sort(function (a, b) { return a.ax - b.ax; }); var tot = L.reduce(function (s, e) { return s + e.l + 12; }, 0), n = tot > W - 8 ? 2 : 1;
 for (var r = 0; r < n; r++) { var F = L.filter(function (e, i) { return i % n === r; }), i; F.forEach(function (e) { e.r = r; e.x = e.ax; }); for (i = 0; i < F.length; i++) F[i].x = Math.max(F[i].x, i ? F[i - 1].x + (F[i - 1].l + F[i].l) / 2 + 12 : F[i].l / 2 + 4); for (i = F.length - 1; i >= 0; i--) F[i].x = Math.min(F[i].x, i < F.length - 1 ? F[i + 1].x - (F[i + 1].l + F[i].l) / 2 - 12 : W - F[i].l / 2 - 4); }
 return { L: L, n: n };
}
function f1(x) { return Math.round(x * 10) / 10; }
/* o = { W, vis: { nome: segno } o null, via: passi già fatti, tutto: segni già verificati, dev: scarti, val: testo accanto alla quota cercata, solo: solo la catena, qui: superficie dove si è,
 *       scala: { V, J, nuvola } riga dei valori possibili, clic: quote da cliccare, zitto: senza i nomi dei pezzi } → { svg, W, H, L (riquadri), X } */
function disegna(c, o) {
 var B = base(c, o.W || 700), dev = o.dev || {}, sp = spostamenti(c, dev), X = {}, n, ky = B.ky, fs = B.fs, s = '', def = '';
 for (n in B.X) X[n] = B.X[n] + B.M * sp[n];
 function x(q) { return typeof q === 'string' ? X[q] : typeof q[1] === 'number' ? X[q[0]] + q[1] * (B.st ? 0.75 : 1) : X[q[0]] + (X[q[1]] - X[q[0]]) * q[2]; }
 var Y = [], giu = {}, su = {}; c.pezzi.forEach(function (p) { (p.p || []).forEach(function (P) { P.forEach(function (v) { Y.push(v[1]); if (typeof v[0] !== 'string') return; giu[v[0]] = Math.min(giu[v[0]] === undefined ? 1e9 : giu[v[0]], v[1]); su[v[0]] = Math.max(su[v[0]] === undefined ? -1e9 : su[v[0]], v[1]); }); }); }); for (n in c.giu || {}) { giu[n] = c.giu[n]; su[n] = c.su && c.su[n] !== undefined ? c.su[n] : 30; }
 var alto = Math.max.apply(null, Y), basso = Math.min.apply(null, Y), et = schiera(c.pezzi.map(function (p) { return { t: p.n, ax: X[p.et[0]] + (X[p.et[1]] - X[p.et[0]]) * p.et[2], ay: p.et[3] }; }), B.W, fs), y0 = (o.zitto ? -4 : et.n * (fs + 6)) + 20 + alto * ky;
 function y(v) { return y0 - v * ky; }
 function linea(L, w, dash, col) { return '<path d="M' + f1(x(L[0])) + ' ' + f1(y(L[1])) + 'L' + f1(x(L[2])) + ' ' + f1(y(L[3])) + '" fill="none" stroke="' + (col || INK) + '" stroke-width="' + w + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; }
 /* pezzi: fondo, tratteggio, contorno */
 c.pezzi.forEach(function (p, i) {
  var d = (p.p || []).map(function (P) { return 'M' + P.map(function (v) { return f1(x(v[0])) + ' ' + f1(y(v[1])); }).join('L') + 'Z'; }).join(''), dx = x((p.p ? p.p[0][0] : p.tondi[0])[0]) - B.X[(p.p ? [].concat(p.p[0][0][0]) : p.tondi[0])[0]];
  (p.tondi || []).forEach(function (t) { var r = Math.abs(X[t[2]] - X[t[1]]); d += 'M' + f1(X[t[0]] - r) + ' ' + y(0) + 'a' + f1(r) + ' ' + f1(r) + ' 0 1 0 ' + f1(2 * r) + ' 0a' + f1(r) + ' ' + f1(r) + ' 0 1 0 ' + f1(-2 * r) + ' 0Z'; });
  s += '<path d="' + d + '" fill="' + (TINTE[p.n] || '#dfe3ea') + '" stroke="' + INK + '" stroke-width="1.9" stroke-linejoin="round"/>';
  if (p.ct > 0) { var id = 'disct' + c.id + i; def += '<pattern id="' + id + '" patternUnits="userSpaceOnUse" width="9" height="9" patternTransform="translate(' + f1(dx) + ' 0) rotate(' + (p.ct === 45 ? 45 : 135) + ')"><path d="M0 -1V10" stroke="' + INK + '" stroke-width="1.1" stroke-opacity="0.6"/></pattern>'; s += '<path d="' + d + '" fill="url(#' + id + ')"/>'; }
 });
 (c.grosse || []).forEach(function (l) { s += linea(l, 1.7); }); (c.fini || []).forEach(function (l) { s += linea(l, 0.9); }); (c.assi || []).forEach(function (l) { s += linea(l, 0.9, '12 3 2 3', '#5a6480'); });
 /* due pezzi nello stesso posto */
 if (c.gioco && X[c.ris[1]] > X[c.ris[2]] + 0.3) [y(c.urto[1]), y(-c.urto[0])].forEach(function (y1) { s += '<rect x="' + f1(X[c.ris[2]]) + '" y="' + f1(y1) + '" width="' + f1(Math.min(X[c.ris[1]], c.urto[2] ? X[c.urto[2]] : 1e9) - X[c.ris[2]]) + '" height="' + f1((c.urto[1] - c.urto[0]) * ky) + '" fill="' + ROSSO + '"/>'; });
 /* nomi */
 if (!o.zitto) et.L.forEach(function (e) { var yy = e.r * (fs + 6) + fs + 5; s += '<path d="M' + f1(e.x) + ' ' + f1(yy + 4) + 'L' + f1(e.ax) + ' ' + f1(y(e.ay)) + '" fill="none" stroke="' + INK + '" stroke-width="0.8"/><circle cx="' + f1(e.ax) + '" cy="' + f1(y(e.ay)) + '" r="2.4" fill="' + INK + '" stroke="' + CARTA + '" stroke-width="0.8"/><text x="' + f1(e.x) + '" y="' + f1(yy) + '" text-anchor="middle" font-size="' + fs + '" font-family="system-ui,sans-serif" fill="' + INK + '" paint-order="stroke" stroke="' + CARTA + '" stroke-width="3">' + e.t + '</text>'; });
 /* quote */
 var via = o.via || [], in_ = {}, voci = c.quote.filter(function (q) { return !o.solo || (o.vis && o.vis[q[0]]); }).map(function (q) { return { n: q[0], da: q[1], a: q[2], t: o.dev && o.solo ? q[0] + ' = ' + num(misura(c, q) + (dev[q[0]] || 0)) : q[0] + ' = ' + num(misura(c, q)) + ' ± ' + num(q[3]) }; });
 via.forEach(function (p) { in_[p.n] = p; }); voci.push({ n: '*', da: c.ris[1], a: c.ris[2], t: c.ris[0] + ' = ' + (o.val || '?') }); var X0 = o.solo && o.dev ? B.X : X, R = righe(voci.map(function (v) { return o.solo ? Object.assign({}, v, { t: v.t + '00' }) : v; }), X0, B.W, fs), yq = y(basso) + 14 + fs, fondo = {}, H;
 function yr(i) { return yq + 6 + i * B.riga; }
 voci.forEach(function (v) { [v.da, v.a].forEach(function (k) { fondo[k] = Math.max(fondo[k] || 0, yr(R[v.n].y) + 5); }); });
 Object.keys(fondo).forEach(function (k) { s += '<path d="M' + f1(X[k]) + ' ' + f1(y(giu[k] === undefined ? 0 : giu[k]) + 2) + 'V' + f1(fondo[k]) + '" stroke="#6d7690" stroke-width="0.9"/>'; });
 /* collegamenti tra una quota e la successiva: stessa superficie, nessuna misura */
 var yj = yr(R['*'].y), prec = yj, seg = '';
 via.forEach(function (p) { var yy = yr(R[p.n].y); seg += 'M' + f1(X[p.da]) + ' ' + f1(prec) + 'V' + f1(yy); prec = yy; }); var chiusa = via.length && via[via.length - 1].a === c.ris[2]; if (chiusa) seg += 'M' + f1(X[c.ris[2]]) + ' ' + f1(prec) + 'V' + f1(yj);
 if (seg) s += '<path d="' + seg + '" fill="none" stroke="' + VIA + '" stroke-width="2.6" stroke-dasharray="3 3"/>';
 voci.forEach(function (v) {
  var r = R[v.n], a = X[v.da], z = X[v.a], yy = yr(r.y), J = v.n === '*', p = in_[v.n], sg = p && o.tutto ? p.s : 0, col = J ? ARA : p ? (sg > 0 ? PIU : sg < 0 ? MENO : VIA) : INK, cor = Math.abs(z - a) < 34, t = (sg ? (sg > 0 ? '+ ' : '− ') : '') + v.t, m = '';
  if (o.clic && !J) m += '<rect x="' + f1(r.i0) + '" y="' + f1(yy - fs - 9) + '" width="' + f1(r.i1 - r.i0) + '" height="' + (B.riga - 1) + '" rx="6" fill="' + CARTA + '" fill-opacity="0.01"/>';
  if (p) { var da = X[p.da], a2 = X[p.a], v0 = a2 > da ? 1 : -1, pt = Math.min(10, Math.abs(a2 - da) * 0.6); m += '<path d="M' + f1(da) + ' ' + f1(yy) + 'H' + f1(a2 - v0 * pt * 0.8) + '" stroke="' + col + '" stroke-width="3.6"/><path d="M' + f1(a2) + ' ' + f1(yy) + 'l' + f1(-v0 * pt) + ' -5.5v11z" fill="' + col + '"/>'; }
  else { var sx = Math.min(a, z), dx = Math.max(a, z); m += '<path d="' + (cor ? 'M' + f1(sx - 16) + ' ' + f1(yy) + 'H' + f1(sx) + 'M' + f1(dx) + ' ' + f1(yy) + 'H' + f1(dx + 16) : 'M' + f1(sx) + ' ' + f1(yy) + 'H' + f1(dx)) + '" stroke="' + col + '" stroke-width="' + (J ? 2.2 : 1) + '"/><path d="M' + f1(sx) + ' ' + f1(yy) + 'l' + (cor ? -8 : 8) + ' -3.4v6.8zM' + f1(dx) + ' ' + f1(yy) + 'l' + (cor ? 8 : -8) + ' -3.4v6.8z" fill="' + col + '"/>'; }
  m += '<rect x="' + f1(r.tx - largo(t, fs) * 0.47) + '" y="' + f1(yy - fs - 5) + '" width="' + f1(largo(t, fs) * 0.94) + '" height="' + (fs + 1) + '" fill="' + CARTA + '"/><text x="' + f1(r.tx) + '" y="' + f1(yy - 6) + '" text-anchor="middle" font-size="' + fs + '" font-weight="' + (J || p ? 700 : 400) + '" font-family="system-ui,sans-serif" fill="' + col + '" paint-order="stroke" stroke="' + CARTA + '" stroke-width="4" stroke-linejoin="round">' + t + '</text>';
  s += J || !o.clic ? '<g>' + m + '</g>' : '<g data-q="' + v.n + '" data-premi="' + esc('Quota ' + v.t.replace('±', 'più o meno') + ', da ' + c.nomi[v.da] + ' a ' + c.nomi[v.a] + (p ? '; già percorsa' : '')) + '" style="cursor:pointer">' + m + '</g>';
 });
 H = yr(R.n - 1) + 14;
 /* dove si è arrivati */
 if (o.qui) { var xq = X[o.qui], yy = via.length ? prec : yj, a0 = y(su[o.qui]), a1 = y(giu[o.qui]); s += '<g pointer-events="none"><path d="M' + f1(xq) + ' ' + f1(a0) + 'V' + f1(a1) + '" stroke="#e8590c" stroke-width="5" stroke-linecap="round"/><path d="M' + f1(xq) + ' ' + f1(a1) + 'V' + f1(yy) + '" stroke="#e8590c" stroke-width="2"/><circle cx="' + f1(xq) + '" cy="' + f1(yy) + '" r="6" fill="#e8590c" stroke="#fff" stroke-width="1.8"/></g>'; }
 if (o.scala) { var sc = scala(c, o.scala, B, H + 4); s += sc.s; H = sc.H; }
 return { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + f1(B.W) + ' ' + Math.ceil(H) + '" role="group" aria-label="' + esc(o.nome || 'Schizzo della catena di quote') + '"><defs>' + def + '</defs>' + s + '</svg>', W: B.W, H: Math.ceil(H), R: R, X: X, et: et, B: B };
}
/* riga dei valori possibili di J: minimo, nominale, massimo, valore di adesso e, se ci sono, i gruppi montati a caso (un punto ciascuno) */
function scala(c, q, B, y0) {
 var V = q.V, lo = V.v - V.t, hi = V.v + V.t, am = hi - lo, a = lo - 0.16 * am, b = hi + 0.16 * am, W = B.W, m = B.st ? 14 : 34, s = '', yA = y0 + 64, fs = 13; if (c.gioco && lo < 0.35 * am) a = Math.min(a, -0.14 * am);
 function X(v) { return m + (Math.max(a, Math.min(b, v)) - a) / (b - a) * (W - 2 * m); }
 function tx(x, y, t, col, w) { return '<text x="' + f1(x) + '" y="' + f1(y) + '" text-anchor="middle" font-size="' + fs + '" font-weight="' + (w || 400) + '" font-family="system-ui,sans-serif" fill="' + col + '" paint-order="stroke" stroke="' + CARTA + '" stroke-width="3">' + t + '</text>'; }
 if (c.gioco && a < 0) s += '<rect x="' + f1(X(a)) + '" y="' + f1(yA - 40) + '" width="' + f1(X(0) - X(a)) + '" height="40" fill="' + ROSSO + '" fill-opacity="0.16"/><path d="M' + f1(X(0)) + ' ' + f1(yA - 42) + 'V' + f1(yA + 6) + '" stroke="' + ROSSO + '" stroke-width="1.6"/>' + tx(Math.max(largo('non si monta', fs) / 2 + 2, (X(0) + X(a)) / 2), yA + 37, 'non si monta', ROSSO);
 s += '<path d="M' + f1(X(a)) + ' ' + f1(yA) + 'H' + f1(X(b)) + '" stroke="' + INK + '" stroke-width="1.4"/>';
 var pila = {}; (q.nuvola || []).forEach(function (v) { var k = Math.round(X(v) / 5); pila[k] = (pila[k] || 0) + 1; s += '<circle cx="' + k * 5 + '" cy="' + f1(yA - 1 - pila[k] * 4.4) + '" r="2" fill="' + (c.gioco && v < 0 ? ROSSO : MENO) + '"/>'; });
 [[lo, 'min ' + num(lo)], [V.v, 'nominale ' + num(V.v)], [hi, 'max ' + num(hi)]].forEach(function (p) { s += '<path d="M' + f1(X(p[0])) + ' ' + f1(yA - 6) + 'v12" stroke="' + INK + '" stroke-width="1.6"/>' + tx(Math.max(largo(p[1], fs) / 2 + 2, Math.min(W - largo(p[1], fs) / 2 - 2, X(p[0]))), yA + 21, p[1], INK); });
 if (q.J !== null) { var xj = X(q.J), neg = c.gioco && q.J < 0, t = c.ris[0] + ' = ' + num(q.J), l = largo(t, 14) / 2 + 2; s += '<path d="M' + f1(xj) + ' ' + f1(yA - 1) + 'l-6 -11h12z" fill="' + (neg ? ROSSO : ARA) + '"/><path d="M' + f1(xj) + ' ' + f1(yA - 11) + 'V' + f1(y0 + 17) + '" stroke="' + (neg ? ROSSO : ARA) + '" stroke-width="1.6"/>' + tx(Math.max(l, Math.min(W - l, xj)), y0 + 13, t, neg ? ROSSO : ARA, 700); }
 return { s: s, H: yA + (c.gioco && a < 0 ? 46 : 30) };
}
function schizzo(c, seg) { return disegna(c, { W: 700, via: seg ? percorso(c, seg) || [] : [], tutto: true }).svg; }

/* ================= laboratorio ================= */
function stile() { var d = g.document; if (d.getElementById('dis-cat-css')) return; d.head.appendChild(h('style', { id: 'dis-cat-css', text: '.dis .carta.dis-cat svg{max-height:none;touch-action:manipulation}.dis-cat [data-q]:hover path{stroke-width:2.6}.dis-eq{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:17px;margin:8px 0}.dis-eq .lb-b{min-width:62px;font-weight:700;font-size:17px;padding:6px 10px}.dis-eq .lb-b.no{border-color:var(--rv);box-shadow:inset 0 0 0 1px var(--rv)}@media(max-width:859px) and (min-height:700px){.dis .dis-resta{position:sticky;top:0;z-index:4;background:var(--bg);box-shadow:0 8px 20px rgba(0,0,0,.45)}.dis-resta .nt{display:none}}.dis-val{display:grid;grid-template-columns:auto 96px auto;gap:7px 10px;align-items:center;justify-content:start;font-size:16px}.dis-val small{grid-column:1/-1;font-size:14px;line-height:1.4;color:var(--tx);margin:-3px 0 3px}' })); }

function mount(el, opts) {
 stile(); var K = g.DisBanco, L = g.Lab, n = 0, st = { punti: { ok: 0, tot: 0 }, fatti: {}, mazzo: [], visti: {} }, B = K.banco(el, {}), q = K.compito(), c = null, giusti, V, ult = 0;
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b11-catene-' + (++n), ok); }
 var fo = h('div', { class: 'carta dis-cat', 'aria-label': 'Schizzo della catena di quote' }), nota = h('div', { class: 'nt' }), fig = h('div', {}, [fo, nota]); B.sx.appendChild(fig);
 function voci() { return CATENE.map(function (k) { return [k.id, k.nome + (st.fatti[k.id] ? ' ✓' : '')]; }); }
 var mg = L.menu({ nome: 'Gruppo', opzioni: voci(), val: '', onch: function (v) { apri(trova(v)); } }); mg.el.style.order = -2; B.dx.appendChild(mg.el); B.dx.appendChild(q.el);
 var pas = h('div'); L.passi(pas, ['Segna la quota che cerchi e le due facce che la chiudono.', 'Parti da una faccia e arriva all\'altra: ogni quota ti porta da una faccia a un\'altra, e dove due pezzi si toccano la faccia è la stessa.', '+ per le quote percorse verso destra, − per quelle verso sinistra.', 'Nominale: la somma con i segni. Tolleranza: la somma di tutte le tolleranze, senza segni.', 'Massimo e minimo: nominale più e meno la tolleranza. Se il gioco minimo è negativo, qualche gruppo non si monta.']);
 B.dx.appendChild(L.gruppo('Come si fa nel compito', [pas], { chiuso: true }));

 /* k = caso; es = domanda da cui prendere le misure (i casi del corso la prima volta usano le loro) */
 function apri(k, es) {
  es = ESERCIZI[es || (!st.visti[k.id] && k.corso)]; st.visti[k.id] = true; st.mazzo = st.mazzo.filter(function (x) { return x !== k; }); c = k.fa(Math.random, es && es[1]); c.id = k.id; c.nome = k.nome; c.corso = es ? 'Le misure sono quelle ' + es[2] + (es[3] ? '.' : '; le tolleranze sono un esempio nostro.') : ''; giusti = cammini(c)[0]; V = valore(c, giusti);
  st.fase = 'via'; st.via = []; st.sbagli = 0; st.msg = null; st.segni = {}; st.dev = {}; st.nuvola = null; st.scritti = null; mg.opzioni(voci(), k.id); tutto();
 }
 function prossima() { if (!st.mazzo.length) st.mazzo = G.mescola(CATENE).filter(function (k) { return k.id !== c.id; }); apri(st.mazzo[st.mazzo.length - 1]); K.inVista(q.testo, 8); }
 function tutto() { figura(); upd(); }
 function dove() { return st.via.length ? st.via[st.via.length - 1].a : c.ris[1]; }
 function figura() {
  var W = Math.max(300, Math.round(fo.clientWidth || 700)), f = st.fase, prova = f === 'prova', J = prova ? giocoCon(c, st.dev) : null; ult = W; fig.classList.toggle('dis-resta', prova);
  fo.innerHTML = disegna(c, { W: W, via: st.via, tutto: f === 'conti' || prova, qui: f === 'via' ? dove() : null, clic: f === 'via', vis: prova ? giusti : null, solo: prova, zitto: prova && W < 560, dev: prova ? st.dev : null, val: prova ? num(J) : null, scala: prova ? { V: V, J: J, nuvola: st.nuvola } : null, nome: 'Schizzo: ' + c.nome + (prova ? ', con ' + c.ris[0] + ' = ' + num(J) + ' mm' : '') }).svg;
  nota.textContent = f === 'via' ? 'Schizzo non in scala: gli spessori piccoli' + (c.gioco ? ' e il gioco' : '') + ' sono allargati.' : prova ? 'Gli scarti sono ingranditi: sul pezzo vero sono decimi di millimetro.' : '';
 }
 function tocca(nome) {
  if (st.fase !== 'via') return; var u = quota(c, nome), p = dove(), v = passo(u, p), fatta = st.via.filter(function (x) { return x.n === nome; })[0];
  if (fatta) { if (fatta === st.via[st.via.length - 1]) return indietro(); st.msg = { ok: false, t: 'Da ' + nome + ' sei già passato.' }; return tutto(); }
  if (!v) { st.sbagli++; st.msg = { ok: false, t: nome + ' non parte da dove sei. I suoi estremi: ' + c.nomi[u[1]] + '; ' + c.nomi[u[2]] + '.' }; return tutto(); }
  st.via.push({ n: nome, da: p, a: v, s: u[1] === p ? 1 : -1 }); var fine = v === c.ris[2], cieca = !fine && !c.quote.some(function (x) { return x[0] !== nome && !st.via.some(function (y) { return y.n === x[0]; }) && passo(x, v); });
  if (cieca) st.sbagli++; if (fine) { st.fase = 'segni'; st.msg = { ok: true, t: 'Catena chiusa: sei passato da un estremo all\'altro di ' + c.ris[0] + ' con ' + st.via.length + ' quote.' }; } else st.msg = cieca ? { ok: false, t: 'Vicolo cieco: da qui (' + c.nomi[v] + ') non parte nessun\'altra quota. Torna indietro.' } : null;
  tutto(); if (fine) K.inVista(q.fare, 0);
 }
 function indietro() { st.via.pop(); st.msg = null; tutto(); }
 function aiuto() { var P = percorso(c, giusti), i = 0; st.sbagli += 2; while (st.via[i] && st.via[i].n === P[i].n) i++; st.via.length = i; tocca(P[i].n); if (st.fase === 'via') { st.msg = { ok: true, t: P[i].n + ' parte proprio da lì e ti porta qui: ' + c.nomi[P[i].a] + '.' }; tutto(); } }
 function controllaSegni() {
  var M = st.via.filter(function (p) { return !st.segni[p.n]; }), N = st.via.filter(function (p) { return st.segni[p.n] && st.segni[p.n] !== p.s; }); st.male = {};
  if (M.length) { st.msg = { ok: false, t: 'Manca il segno di ' + G.fila(M.map(function (p) { return p.n; })) + '.' }; return upd(); }
  if (N.length) { st.sbagli += 2; N.forEach(function (p) { st.male[p.n] = 1; }); st.msg = { ok: false, t: 'Guarda la freccia di ' + N[0].n + ': va verso ' + (N[0].s > 0 ? 'destra' : 'sinistra') + '.' }; return upd(); }
  st.fase = 'conti'; st.msg = null; tutto(); K.inVista(q.fare, 0); if (g.innerWidth >= 860) q.fare.querySelector('input').focus({ preventScroll: true });
 }
 function controllaConti(I) {
  var d = { v: L.leggiNumero(I.v.value), M: L.leggiNumero(I.M.value), m: L.leggiNumero(I.m.value) }; if (!isFinite(d.v) || !isFinite(d.M) || !isFinite(d.m)) { st.msg = { ok: false, t: 'Scrivi tutti e tre i valori, in millimetri.' }; st.scritti = { v: I.v.value, M: I.M.value, m: I.m.value }; return upd(); }
  var ok = { v: vicino(d.v, V.v), M: vicino(d.M, V.v + V.t), m: vicino(d.m, V.v - V.t) }, giusto = ok.v && ok.M && ok.m && st.sbagli < 2; st.scritti = { v: I.v.value, M: I.M.value, m: I.m.value, ok: ok, d: d }; if (giusto) { st.fatti[c.id] = true; mg.opzioni(voci(), c.id); }
  st.fase = 'prova'; st.msg = null; esito(giusto); tutto(); K.inVista(q.fare, fig.offsetHeight + 10);
 }
 function paragrafo(t) { return h('p', { style: 'margin:0 0 8px;font-size:15px;line-height:1.45', text: t }); }
 function esitoRiga(m) { return h('div', { class: 'fbk ' + (m.ok ? 'si' : 'no'), style: 'margin:8px 0', text: (m.ok ? '✅ ' : '❌ ') + m.t }); }
 function upd() {
  var t = q.testo, f = q.fare, F = st.fase, r = c.ris[0]; t.innerHTML = f.innerHTML = ''; st.vivi = null;
  t.appendChild(h('p', { class: 'dom', style: 'margin-bottom:4px', text: c.d })); if (c.corso && F === 'via') t.appendChild(paragrafo(c.corso));
  if (F === 'via') {
   t.appendChild(paragrafo('Parti dall\'estremo sinistro di ' + r + ', in arancio, e clicca una quota dopo l\'altra fino all\'estremo destro.')); if (st.msg) f.appendChild(esitoRiga(st.msg));
   f.appendChild(h('p', { style: 'margin:6px 0;font-size:15px', text: 'Sei qui: ' + c.nomi[dove()] + '.' })); var b = L.pulsante('↶ Togli l\'ultima', indietro); b.disabled = !st.via.length; f.appendChild(h('div', { class: 'lb-riga' }, [b, L.pulsante('Fammi vedere un passo', aiuto)]));
  }
  if (F === 'segni') {
   f.appendChild(esitoRiga(st.msg || { ok: true, t: 'Catena chiusa.' })); f.appendChild(h('p', { class: 'dom', style: 'margin-bottom:2px', text: 'Che segno ha ogni quota?' })); f.appendChild(paragrafo('+ se la freccia va verso destra, − se va verso sinistra. Ogni clic cambia il segno.'));
   var eq = h('div', { class: 'dis-eq', role: 'group', 'aria-label': 'Segni delle quote' }, [h('b', { text: r + ' =' })]); st.via.forEach(function (p) { var s = st.segni[p.n], bt = L.pulsante((s ? (s > 0 ? '+ ' : '− ') : '? ') + p.n, function () { st.segni[p.n] = s === 1 ? -1 : 1; if (st.male) delete st.male[p.n]; st.msg = null; upd(); var x = q.fare.querySelector('[data-s="' + p.n + '"]'); if (x) x.focus({ preventScroll: true }); }, { aria: p.n + ': ' + (s ? (s > 0 ? 'segno più' : 'segno meno') : 'segno da scegliere') }); bt.setAttribute('data-s', p.n); if (st.male && st.male[p.n]) bt.classList.add('no'); eq.appendChild(bt); }); f.appendChild(eq);
   f.appendChild(h('div', { class: 'lb-riga' }, [L.pulsante('Verifica i segni', controllaSegni, { classe: 'pri' })]));
  }
  if (F === 'conti' || F === 'prova') {
   var S = st.scritti, I = {}, G2 = h('div', { class: 'dis-val' }); if (F === 'conti') { f.appendChild(esitoRiga({ ok: true, t: r + ' = ' + formula(c, giusti) })); f.appendChild(h('p', { class: 'dom', style: 'margin-bottom:6px', text: 'Quanto vale ' + r + ', e tra quali limiti?' })); }
   if (F === 'conti') {
    [['v', r + ' nominale'], ['M', r + ' massimo'], ['m', r + ' minimo']].forEach(function (k) { var id = 'discat-' + k[0], e = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', class: 'lb-num', id: id }); if (S) e.value = S[k[0]]; e.onkeydown = function (x) { if (x.key === 'Enter') { x.preventDefault(); controllaConti(I); } }; I[k[0]] = e; G2.appendChild(h('label', { for: id, text: k[1] })); G2.appendChild(e); G2.appendChild(h('span', { style: 'color:var(--mu)', text: 'mm' })); });
    f.appendChild(G2); if (st.msg) f.appendChild(esitoRiga(st.msg)); f.appendChild(h('div', { class: 'lb-riga' }, [L.pulsante('Verifica i valori', function () { controllaConti(I); }, { classe: 'pri' })]));
   } else prova(f, S, r);
  }
  if (st.punti.tot) f.appendChild(h('div', { style: 'font-size:14px;color:var(--mu);margin-top:8px', text: 'Giuste al primo colpo: ' + st.punti.ok + ' su ' + st.punti.tot }));
 }
 /* esito dei conti, poi i cursori */
 function prova(f, S, r) {
  var tutti = S.ok.v && S.ok.M && S.ok.m, E = h('div', { class: 'fbk ' + (tutti ? 'si' : 'no'), style: 'margin:0' }, [h('b', { class: 'e', text: tutti ? '✅ Conti giusti' : '❌ Da rivedere: ' + G.fila([['v', 'nominale'], ['M', 'massimo'], ['m', 'minimo']].filter(function (k) { return !S.ok[k[0]]; }).map(function (k) { return k[1]; })) })]);
  if (!tutti) ['v', 'M', 'm'].filter(function (k) { return !S.ok[k]; }).slice(0, 1).forEach(function (k) { E.appendChild(h('div', { text: diagnosi(c, giusti, k, S.d) })); });
  var lun = c.quote.filter(function (x) { return giusti[x[0]]; });
  E.appendChild(h('div', { style: 'margin-top:4px', text: r + ' = ' + formula(c, giusti, true) + ' = ' + num(V.v) + ' mm' })); E.appendChild(h('div', { text: 'Tolleranza: ' + lun.map(function (x) { return num(x[3]); }).join(' + ') + ' = ' + num(V.t) })); E.appendChild(h('div', { text: r + ' va da ' + num(V.v - V.t) + ' a ' + num(V.v + V.t) + ' mm.' + (c.gioco && V.v - V.t < 0 ? ' Il minimo è negativo: qualche gruppo non si monta, anche se ogni pezzo rispetta il suo disegno.' : '') }));
  f.appendChild(E); f.appendChild(h('div', { class: 'lb-riga' }, [L.pulsante('Prossima catena →', prossima, { classe: 'pri' })]));
  f.appendChild(h('p', { class: 'dom', style: 'margin:12px 0 2px', text: 'Prova i pezzi peggiori' })); f.appendChild(paragrafo('Ogni quota può stare ovunque nella sua tolleranza. Porta ' + r + ' al minimo con i cursori: quali quote vuoi grandi e quali piccole?'));
  var C = {}, es = h('div', { class: 'fbk', style: 'margin:6px 0' }); lun.forEach(function (x) { C[x[0]] = L.cursore({ nome: x[0] + ' (' + (giusti[x[0]] > 0 ? '+' : '−') + ')', min: -x[3], max: x[3], passo: x[3] / 5, val: st.dev[x[0]] || 0, unita: 'mm', testo: function (v) { return num(misura(c, x) + v); }, onch: function (v) { st.dev[x[0]] = Math.abs(v) < 1e-9 ? 0 : v; mossa(); } }); f.appendChild(C[x[0]].el); });
  function frase() {
   var J = giocoCon(c, st.dev), giu = vicino(J, V.v - V.t), su = vicino(J, V.v + V.t), t = ''; if (V.t < 1e-9) return;
   if (giu || su) { var gr = lun.filter(function (x) { return (giusti[x[0]] > 0) === su; }).map(function (x) { return x[0]; }), pi = lun.filter(function (x) { return (giusti[x[0]] > 0) !== su; }).map(function (x) { return x[0]; }); t = (giu ? 'È il minimo' : 'È il massimo') + ': ' + (gr.length ? G.fila(gr) + ' al valore più grande' : '') + (gr.length && pi.length ? ', ' : '') + (pi.length ? G.fila(pi) + ' al più piccolo' : '') + '.'; }
   if (c.gioco && J < -1e-9) t += (t ? ' ' : '') + c.gioco; var cl = 'fbk' + (c.gioco && J < -1e-9 ? ' no' : giu || su ? ' si' : ''); if (es.textContent !== t) es.textContent = t; if (es.className !== cl) es.className = cl;
  }
  function mossa() { figura(); frase(); }
  function metti(d) { st.dev = d; for (var k in C) C[k].metti(d[k] || 0); mossa(); }
  f.appendChild(es); var nu = h('div', { class: 'nt' }); f.appendChild(h('div', { class: 'lb-riga' }, [L.pulsante('Al minimo', function () { metti(estremo(c, giusti, -1)); }), L.pulsante('Al massimo', function () { metti(estremo(c, giusti, 1)); }), L.pulsante('Nominali', function () { metti({}); }), L.pulsante('Monta 100 gruppi a caso', function () { st.nuvola = aCaso(c, giusti, 100, Math.random); figura(); contaNuvola(); })])); f.appendChild(nu);
  function contaNuvola() { if (!st.nuvola) return; var N = st.nuvola, k = N.filter(function (v) { return c.gioco && v < 0; }).length; nu.textContent = 'Ogni punto è un gruppo con le quote prese a caso nella tolleranza: ' + r + ' va da ' + num(Math.round(Math.min.apply(null, N) * 100) / 100) + ' a ' + num(Math.round(Math.max.apply(null, N) * 100) / 100) + ' mm. ' + (k ? (k === 1 ? 'Uno non si monta.' : k + ' non si montano.') : 'Gli estremi capitano di rado, ma il disegno deve reggere anche quelli.'); }
  contaNuvola(); frase();
 }
 fo.addEventListener('click', function (e) { var x = e.target.closest ? e.target.closest('[data-q]') : null; if (x) { var nome = x.getAttribute('data-q'), tast = g.document.activeElement === x; tocca(nome); if (tast) { var y = fo.querySelector('[data-q="' + nome + '"]') || q.fare.querySelector('button'); if (y) y.focus({ preventScroll: true }); } } });
 if (g.ResizeObserver) new g.ResizeObserver(function () { if (c && fo.isConnected && Math.abs(fo.clientWidth - ult) > 1) figura(); }).observe(fo);
 var es = ESERCIZI[opts.dati]; st.mazzo = G.mescola(CATENE); apri(trova(es ? es[0] : opts.dati) || st.mazzo[st.mazzo.length - 1], es && opts.dati);
}

g.LabCatene = { mount: mount, ESERCIZI: ESERCIZI, _core: { CATENE: CATENE, trova: trova, cammini: cammini, misura: misura, valore: valore, quota: quota, passo: passo, percorso: percorso, spostamenti: spostamenti, giocoCon: giocoCon, estremo: estremo, aCaso: aCaso, formula: formula, diagnosi: diagnosi, base: base, righe: righe, schiera: schiera, largo: largo, disegna: disegna, schizzo: schizzo, num: num } };
if (typeof module !== 'undefined') module.exports = g.LabCatene;
})(typeof window !== 'undefined' ? window : globalThis);
