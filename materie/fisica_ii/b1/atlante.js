/* Laboratori del Blocco 1 di Fisica II: linee di forza di due o tre cariche, elettrone fra due piastre, campo sull'asse di anello, disco e sbarretta.
 * Impaginazione in materie/analisi/core/banco.js, frecce con materie/algebra2/core/lab.js. Test: tests/atlante_fisica_ii_b1_test.js. */
(function (g) {
'use strict';
var nodo = typeof require !== 'undefined' && typeof module !== 'undefined';
var B = g.AnBanco || (nodo ? require('../../analisi/core/banco.js') : null), A = g.AlgLab2 || (nodo ? require('../../algebra2/core/lab.js') : null), N = g.FisNum || (nodo ? require('../../fisica/core/num.js') : null), R = g.AnGraf || (nodo ? require('../../analisi/core/grafico.js') : null), U = g.FisUI || (nodo ? require('../../fisica/core/ui.js') : null), COL = R ? R.COL : {};
if (!B) return;
var M = Math, S = M.sin, C = M.cos, PI = M.PI, rnd = U.rnd, pick = U.pick, K = 8.988e9, E0 = 8.854e-12, QE = 1.602e-19, ME = 9.109e-31, POS = '#ff7a6b', NEG = '#4dd4ff';
function f3(x) { return N.fmt(M.abs(x) < 1e-9 ? 0 : x, 3); }
function seq(f, a, b, n) { var P = [], i; for (i = 0; i <= n; i++) P.push(f(a + (b - a) * i / n)); return P; }

/* ---------- 1 · campo e linee di forza ---------- */
/* posizioni in cm; cariche in nC */
var SET = { due: { t: 'due cariche', P: [[-3, 0], [3, 0]] }, vic: { t: 'due cariche vicine', P: [[-0.8, 0], [0.8, 0]] }, tre: { t: 'tre cariche in fila', P: [[-3, 0], [3, 0], [0, 0]] } };
function sorgenti(p) { return SET[p.s].P.map(function (z, i) { return [z[0], z[1], i === 0 ? p.a : i === 1 ? p.b : -2]; }).filter(function (z) { return z[2] !== 0; }); }
/* campo in N/C nel punto (x, y) in cm */
function campo(Q, x, y) { var a = 0, b = 0; Q.forEach(function (c) { var u = x - c[0], v = y - c[1], r = M.hypot(u, v); a += K * c[2] * 1e-9 * u / r / r / r * 1e4; b += K * c[2] * 1e-9 * v / r / r / r * 1e4; }); return [a, b]; }
var memoria = {};
/* linee ad angoli uguali da ogni carica positiva; dalle negative, all'indietro, solo quelle che vengono da lontano: così nessuna è disegnata due volte */
function linee(Q) {
 var k = JSON.stringify(Q); if (memoria[k]) return memoria[k]; var L = [];
 [1, -1].forEach(function (s) { Q.forEach(function (c, qi) { if (c[2] * s < 0) return; var n = M.round(6 * M.abs(c[2])), i, j; for (i = 0; i < n; i++) {
  var t = 2 * PI * (i + 0.5) / n, p = [c[0] + 0.32 * C(t), c[1] + 0.32 * S(t)], P = [p], preso = -1;
  for (j = 0; j < 2500 && preso < 0; j++) { var f = campo(Q, p[0], p[1]), l = M.hypot(f[0], f[1]), h = M.max(0.05, 0.02 * (M.hypot(p[0], p[1]) - 6)), a; if (!(l > 1e-9)) break; a = [p[0] + h / 2 * s * f[0] / l, p[1] + h / 2 * s * f[1] / l]; f = campo(Q, a[0], a[1]); l = M.hypot(f[0], f[1]); if (!(l > 1e-9)) break; p = [p[0] + h * s * f[0] / l, p[1] + h * s * f[1] / l]; P.push(p); if (M.hypot(p[0], p[1]) > 400) break; Q.forEach(function (z, y) { if (y !== qi && z[2] * s < 0 && M.hypot(z[0] - p[0], z[1] - p[1]) < 0.3) preso = y; }); }
  if (s > 0 || preso < 0) L.push({ P: P, s: s, da: qi, a: preso }); } }); });
 return memoria[k] = L;
}
function parSorg(p) { var Q = sorgenti(p), vicino = Q.some(function (z) { return M.hypot(z[0] - p.x, z[1] - p.y) < 0.35; }), E = vicino ? [0, 0] : campo(Q, p.x, p.y); return { Q: Q, vicino: vicino, E: E, m: M.hypot(E[0], E[1]), tot: Q.reduce(function (s, z) { return s + z[2]; }, 0) }; }
function vq(x) { return (x > 0 ? '+' : '') + A.nu(x); }
var LIN = {
 id: 'linee', title: 'Campo e linee di forza', units: ['e1b-1', 'e1b-2', 'e1b-4'], dati: 'Nel punto P',
 desc: 'Scegli le cariche e guarda come si piegano le linee. Poi sposta il punto P: la freccia gialla è il campo in quel punto, sempre tangente alla linea che passa di lì.',
 par: [{ id: 's', nome: 'disposizione', opz: Object.keys(SET).map(function (k) { return [k, SET[k].t]; }), val: 'due' }, { id: 'a', nome: 'carica a sinistra (nC)', min: -3, max: 3, passo: 1, val: 2 }, { id: 'b', nome: 'carica a destra (nC)', min: -3, max: 3, passo: 1, val: -2 }, { id: 'x', nome: 'x di P (cm)', min: -7, max: 7, passo: 0.5, val: 0, cifre: 1 }, { id: 'y', nome: 'y di P (cm)', min: -5, max: 5, passo: 0.5, val: 2, cifre: 1 }],
 fisse: ['s'],
 figure: [{ titolo: 'linee di forza (distanze in cm)', iso: 1, vista: function () { return [-8, 8, -6, 6]; }, disegna: function (G, p) { var z = parSorg(p); linee(z.Q).forEach(function (l) { B.spezzata(G, l.P, { col: 'rgba(110,195,255,0.62)', larg: 1.5 }); var k = M.min(M.round(l.P.length * 0.45), 46), a = l.P[k], b = l.P[M.min(k + 6, l.P.length - 1)]; if (l.P.length > 24) { if (l.s < 0) { var t = a; a = b; b = t; } A.fr(G, a, b, { col: 'rgba(110,195,255,0.9)', larg: 1.5 }); } }); z.Q.forEach(function (c) { G.punto(c[0], c[1], { col: c[2] > 0 ? POS : NEG, r: 8 + M.abs(c[2]), et: vq(c[2]) + ' nC' }); }); if (!z.vicino && z.m > 1e-6) { var l = 0.8 + 1.7 * z.m / (z.m + 6e3); A.fr(G, [p.x, p.y], [p.x + l * z.E[0] / z.m, p.y + l * z.E[1] / z.m], { col: COL.g, larg: 3.2 }); } G.punto(p.x, p.y, { col: '#fff', et: 'P' }); } }],
 legenda: 'Da ogni carica positiva escono sei linee per nC. Rosso: carica positiva. Azzurro: carica negativa. Il disegno è solo un taglio nel piano, quindi il numero di linee che arriva su una carica negativa è indicativo. La lunghezza della freccia gialla cresce con il campo, ma non è in scala.',
 valori: function (p) { var z = parSorg(p); return [['carica totale', vq(z.tot) + ' nC'], ['E lungo x', z.vicino ? 'P è sulla carica' : f3(z.E[0]) + ' N/C'], ['E lungo y', z.vicino ? '–' : f3(z.E[1]) + ' N/C'], ['modulo di E', z.vicino ? '–' : f3(z.m) + ' N/C'], ['forza su +1 nC', z.vicino ? '–' : f3(z.m * 1e-3) + ' μN']]; },
 nota: function (p) { var z = parSorg(p); if (!z.Q.length) return 'Senza cariche non c’è campo.'; if (z.vicino) return 'Molto vicino a una carica il campo cresce senza limite: sposta P.'; if (z.m < 1e-3) return 'Qui i campi delle singole cariche si cancellano: E = 0.'; if (p.s !== 'tre' && p.a === p.b) return 'Cariche uguali: nel punto di mezzo il campo è zero.'; if (z.tot === 0) return 'Carica totale zero: tutte le linee che escono rientrano. Da lontano il campo cala più in fretta di 1/r².'; return 'Da molto lontano il sistema sembra una sola carica da ' + vq(z.tot) + ' nC.'; },
 casi: { 'b1-RA5': { s: 'due', a: 2, b: -2, x: 0, y: 2 }, 'b1-Q7': { s: 'due', a: 3, b: -1, x: -1.5, y: 0 }, 'b1-Q10': { s: 'vic', a: 2, b: -2, x: 6, y: 0 }, 'b1-P2': { s: 'due', a: 1, b: 3, x: -1, y: 0 }, 'b1-P5': { s: 'due', a: 1, b: 1, x: 0, y: 3 } },
 domande: [
  ['punto', 'Campo di una carica', 'e1b-1', function () { var q = pick([2, 4, 5, 6, 8, 12]), r = pick([10, 20, 30, 40, 50]), v = K * q * 1e-9 / r / r * 1e4; return B.numero('Una carica di ' + q + ' nC. Quanto vale il campo a ' + r + ' cm, in N/C?', v, 'E = kq/r², con r in metri: ' + f3(v) + ' N/C.', null, v * 0.02); }],
  ['asse', 'Due cariche in fila', 'e1b-1', function () { var a = pick([2, 3, 4, 6]), b = pick([-6, -4, -3, 3, 4, 6]), d = pick([2, 3, 4]), x = d + pick([1, 2, 3]), v = K * 1e-9 * (a / x / x + b / (x - d) / (x - d)); return B.numero('q₁ = ' + vq(a) + ' nC è in x = 0 e q₂ = ' + vq(b) + ' nC è in x = ' + d + ' m. Quanto vale la componente x del campo in x = ' + x + ' m, in N/C? Metti il segno.', v, 'Distanze ' + x + ' m e ' + (x - d) + ' m. A destra di tutte e due il campo di una carica positiva va verso +x, quello di una negativa verso −x. Totale: ' + f3(v) + ' N/C.', null, M.max(M.abs(v) * 0.02, 0.02)); }],
  ['zero', 'Dove il campo è zero', 'e1a-3', function () { var n = pick([4, 9, 16]), q = rnd(1, 3), d = pick([10, 12, 15, 20, 30, 60]), r = M.sqrt(n), v = d / (1 + r); return B.numero('Una carica +' + q + ' nC è in x = 0 e una +' + n * q + ' nC è in x = ' + d + ' cm. In quale x fra le due il campo è zero, in cm?', v, 'Il rapporto fra le distanze è √' + n + ' = ' + r + ': x = ' + d + '/' + (1 + r) + ' = ' + f3(v) + ' cm, più vicino alla carica piccola.', null, v * 0.01); }],
  ['conta', 'Contare le linee', 'e1b-2', function () { var a = rnd(2, 6), b = rnd(1, a - 1), u = rnd(1, 4); return B.numero('Dalla carica A escono ' + 4 * a + ' linee di forza, nella carica B ne entrano ' + 4 * b + '. A vale +' + a * u + ' nC. Quanto vale B, in nC? Metti il segno.', -b * u, 'Le linee entrano, quindi B è negativa. Il modulo sta ad A come ' + 4 * b + ' sta a ' + 4 * a + '.'); }],
  ['dipolo', 'Quanto cala il campo', 'e1b-4', function () { var k = pick([2, 3, 4]), dip = rnd(0, 1); return B.numero((dip ? 'Sei molto lontano da un dipolo' : 'Sei vicino a una carica puntiforme') + ' e ti allontani, nella stessa direzione, fino a ' + k + ' volte la distanza iniziale. Per quanto si divide il campo?', dip ? k * k * k : k * k, dip ? 'Il campo del dipolo va come 1/r³: ' + k + '³ = ' + k * k * k + '.' : 'Il campo di una carica va come 1/r²: ' + k + '² = ' + k * k + '.'); }]
 ]
};

/* ---------- 2 · elettrone fra due piastre ---------- */
/* E in kV/m, v in 10⁶ m/s, L in cm; piastre distanti 2 cm, ingresso a metà */
var DI = 2;
function deflessione(p) { var a = QE * p.E * 1e3 / ME * (p.q === 'e' ? 1 : -ME / 1.6726e-27), v = p.v * 1e6, t = p.L * 1e-2 / v, y = a * t * t / 2, h = DI / 200, urta = M.abs(y) > h, tu = urta ? M.sqrt(2 * h / M.abs(a)) : t; return { a: a, t: tu, y: a * tu * tu / 2 * 100, urta: urta, vy: a * tu, x: v * tu * 100, ang: M.atan2(a * tu, v) * 180 / PI, K0: (p.q === 'e' ? ME : 1.6726e-27) * v * v / 2 / QE }; }
var DEF = {
 id: 'deflessione', title: 'Una carica fra due piastre', units: ['e1b-3'], dati: 'All’uscita',
 desc: 'La particella entra a metà fra due piastre distanti 2 cm. Il campo va verso il basso, dalla piastra positiva in alto alla negativa. Cambia campo, velocità e lunghezza e cerca il punto in cui urta la piastra.',
 par: [{ id: 'q', nome: 'particella', opz: [['e', 'elettrone'], ['p', 'protone']], val: 'e' }, { id: 'E', nome: 'campo (kV/m)', min: 0, max: 40, passo: 1, val: 10 }, { id: 'v', nome: 'velocità (10⁶ m/s)', min: 1, max: 25, passo: 1, val: 12 }, { id: 'L', nome: 'lunghezza (cm)', min: 2, max: 8, passo: 1, val: 4 }],
 fisse: ['q'],
 figure: [{ titolo: 'traiettoria (distanze in cm)', vista: function () { return [-2, 13, -2, 2]; }, disegna: function (G, p) { var z = deflessione(p), v = p.v * 1e6, i; G.segmento(0, 1, p.L, 1, { col: POS, larg: 6 }); G.segmento(0, -1, p.L, -1, { col: NEG, larg: 6 }); for (i = 0.5; i < p.L; i += 1) if (p.E) A.fr(G, [i, 0.75], [i, 0.75 - 0.25 - p.E / 60], { col: 'rgba(110,195,255,0.6)', larg: 1.6 }); G.segmento(-2, 0, 13, 0, { col: COL.gr, larg: 1, tratt: 1 }); B.spezzata(G, [[-2, 0], [0, 0]].concat(seq(function (x) { var t = x / 100 / v; return [x, z.a * t * t / 2 * 100]; }, 0, z.x, 80)), { col: COL.g, larg: 3.2 }); if (!z.urta) B.spezzata(G, [[p.L, z.y], [13, z.y + (13 - p.L) * z.vy / v]], { col: COL.g, larg: 3.2 }); G.punto(z.x, z.y, { col: z.urta ? COL.no : COL.ok, et: z.urta ? 'urta' : 'esce' }); } }],
 legenda: 'Le due scale sono diverse: in verticale il disegno è ingrandito. Fuori dalle piastre il campo è preso uguale a zero, quindi la traiettoria è una retta.',
 valori: function (p) { var z = deflessione(p); return [['accelerazione (verso l’alto)', B.pulisci(N.fmt(z.a, 3)) + ' m/s²'], ['tempo fra le piastre', f3(z.t * 1e9) + ' ns'], ['spostamento', f3(z.y * 10) + ' mm'], ['angolo', f3(z.ang) + '°'], ['energia iniziale', f3(z.K0) + ' eV']]; },
 nota: function (p) { var z = deflessione(p); if (!p.E) return 'Senza campo non c’è forza: va dritta.'; if (z.urta) return 'Urta la piastra ' + (z.y > 0 ? 'in alto' : 'in basso') + ' dopo ' + f3(z.x) + ' cm. Aumenta la velocità oppure riduci il campo.'; return p.q === 'e' ? 'L’elettrone devia verso l’alto, contro il campo: la sua carica è negativa.' : 'Il protone devia nel verso del campo, molto meno dell’elettrone: la massa è circa 1836 volte più grande.'; },
 casi: { 'b1-RA6': { q: 'e', E: 10, v: 12, L: 4 }, 'b1-P7': { q: 'e', E: 5, v: 20, L: 4 }, 'b1-Q8': { q: 'e', E: 20, v: 15, L: 6 } },
 domande: [
  ['accel', 'Accelerazione', 'e1b-3', function () { var E = rnd(1, 9) * 100, e = rnd(0, 1), v = QE * E / (e ? ME : 1.6726e-27) / (e ? 1e13 : 1e10); return B.numero('Un ' + (e ? 'elettrone' : 'protone') + ' è in un campo di ' + E + ' N/C. Quanto vale il modulo della sua accelerazione, in unità di ' + (e ? '10¹³' : '10¹⁰') + ' m/s²?', v, 'a = eE/m = ' + f3(v) + ' in quelle unità.', null, v * 0.02); }],
  ['sposta', 'Spostamento laterale', 'e1b-3', function () { var E = rnd(2, 8), v = pick([10, 15, 20, 25]), L = rnd(2, 4), y = QE * E * 1e3 / ME * M.pow(L * 1e-2 / v / 1e6, 2) / 2 * 1e3; return B.numero('Un elettrone entra a ' + v + '·10⁶ m/s, perpendicolare a un campo di ' + E + ' kV/m che occupa ' + L + ' cm. Di quanti millimetri si è spostato di lato all’uscita?', y, 't = L/v₀ e y = (eE/2m)t² = ' + f3(y) + ' mm.', null, y * 0.02); }],
  ['scala', 'Senza rifare il conto', 'e1b-3', function () { var c = pick([['raddoppi il campo', 2, 'È proporzionale a E.'], ['raddoppi la lunghezza delle piastre', 4, 'Il tempo raddoppia e y va come t².'], ['raddoppi la velocità iniziale', 0.25, 'Il tempo si dimezza e y va come t².'], ['raddoppi campo e lunghezza', 8, 'Fattore 2 dal campo e 4 dalla lunghezza.'], ['raddoppi lunghezza e velocità', 1, 'Il tempo fra le piastre non cambia.']]); return B.numero('Un elettrone attraversa due piastre senza toccarle. Se ' + c[0] + ', per quanto si moltiplica lo spostamento all’uscita?', c[1], c[2]); }]
 ]
};

/* ---------- 3 · campo sull'asse di corpi carichi ---------- */
/* Q in nC, R in cm (per la sbarretta mezza lunghezza), z in cm */
var CO = {
 ane: { t: 'anello', E: function (k, R, z) { return k * z / M.pow(z * z + R * R, 1.5); }, n: 'R è il raggio' },
 dis: { t: 'disco', E: function (k, R, z) { return z === 0 ? 0 : 2 * k / R / R * (z > 0 ? 1 : -1) * (1 - M.abs(z) / M.hypot(z, R)); }, n: 'R è il raggio' },
 sba: { t: 'sbarretta, di fianco', E: function (k, R, z) { return z === 0 ? 0 : k / (z * M.hypot(z, R)); }, n: 'R è metà della lunghezza' }
};
function continuo(p, z) { var k = K * p.Q * 1e-9 * 1e4; if (z === undefined) z = p.z; return { E: CO[p.c].E(k, p.R, z), P: k / z / z, L: 2 * k / p.R / p.R }; }
function ds(n) { return (n < 0 ? '−' : '+') + (M.abs(n) === 1 ? '' : M.abs(n)) + 'σ'; }
var CON = {
 id: 'continuo', title: 'Anello, disco e sbarretta', units: ['e1c-1', 'e1c-2', 'e1c-3'], dati: 'Nel punto scelto',
 desc: 'Il campo sull’asse di tre corpi con la stessa carica. La linea tratteggiata è una carica puntiforme uguale messa nel centro: guarda da quale distanza le due curve si confondono.',
 par: [{ id: 'c', nome: 'corpo', opz: Object.keys(CO).map(function (k) { return [k, CO[k].t]; }), val: 'ane' }, { id: 'Q', nome: 'carica (nC)', min: 1, max: 10, passo: 1, val: 5 }, { id: 'R', nome: 'R (cm)', min: 2, max: 10, passo: 1, val: 5 }, { id: 'z', nome: 'distanza (cm)', min: 1, max: 30, passo: 0.5, val: 5, cifre: 1 }],
 fisse: ['c', 'Q', 'R'], scorri: 'z',
 figure: [{ titolo: 'E (kN/C) in funzione della distanza (cm)', vista: function (p) { var m = 0, z; for (z = p.c === 'sba' ? 1 : 0.2; z < 30; z += 0.2) m = M.max(m, continuo(p, z).E); m /= 1000; return [-1.5, 31, -0.12 * m, 1.25 * m]; }, disegna: function (G, p) { B.spezzata(G, seq(function (z) { return [z, continuo(p, z).P / 1000]; }, 0.4, 31, 220), { col: COL.f, larg: 2, tratt: 1 }); B.spezzata(G, seq(function (z) { return [z, continuo(p, z).E / 1000]; }, p.c === 'sba' ? 0.3 : 0.02, 31, 300), { col: COL.g, larg: 3.4 }); if (p.c === 'dis') G.oriz(continuo(p).L / 1000, { col: COL.ok, tratt: 1, et: 'piano infinito' }); if (p.c === 'ane') G.vert(p.R / M.SQRT2, { col: COL.ok, tratt: 1, et: 'R/√2' }); G.punto(p.z, continuo(p).E / 1000, { col: '#fff' }); } }],
 legenda: 'Giallo: il corpo scelto. Azzurro tratteggiato: carica puntiforme. Per la sbarretta R è metà della sua lunghezza e il punto è di fianco, all’altezza del centro.',
 valori: function (p) { var z = continuo(p); return [['campo', f3(z.E) + ' N/C'], ['carica puntiforme', f3(z.P) + ' N/C'], ['rapporto', f3(z.E / z.P)], ['densità', p.c === 'ane' ? 'λ = ' + f3(p.Q / (2 * PI * p.R / 100)) + ' nC/m' : p.c === 'dis' ? 'σ = ' + f3(p.Q / (PI * p.R * p.R / 1e4)) + ' nC/m²' : 'λ = ' + f3(p.Q / (2 * p.R / 100)) + ' nC/m']]; },
 nota: function (p) { var r = continuo(p); r = r.E / r.P; return r > 0.97 ? 'Da qui il corpo si confonde con un punto: la differenza è sotto il 3%.' : p.c === 'ane' ? p.z < p.R / M.SQRT2 ? 'Prima di R/√2 il campo cresce allontanandosi: i contributi laterali si cancellano sempre meno.' : 'Oltre R/√2 il campo diminuisce.' : p.c === 'dis' ? p.z < p.R / 5 ? 'Sei vicino: il valore è quasi quello del piano infinito.' : 'Né vicino né lontano: serve la formula intera.' : p.z < p.R / 5 ? 'Sei vicino: il campo va quasi come 1/distanza, come per il filo infinito.' : 'Né vicino né lontano: serve la formula intera.'; },
 casi: { 'b1-RA9': { c: 'ane', Q: 5, R: 5, z: 3.5 }, 'b1-P12': { c: 'ane', Q: 5, R: 10, z: 7 }, 'b1-P13': { c: 'dis', Q: 5, R: 4, z: 3 }, 'b1-D5': { c: 'dis', Q: 10, R: 10, z: 1 }, 'b1-Q12': { c: 'dis', Q: 10, R: 10, z: 1 } },
 domande: [
  ['anello', 'Campo di un anello', 'e1c-2', function () { var t = pick([[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5]]), Q = rnd(2, 9), v = K * Q * 1e-9 * t[1] * 1e-2 / M.pow(M.hypot(t[0], t[1]) * 1e-2, 3); return B.numero('Un anello di raggio ' + t[0] + ' cm ha carica ' + Q + ' nC. Quanto vale il campo sull’asse a ' + t[1] + ' cm dal centro, in N/C?', v, 'z² + R² = ' + (t[0] * t[0] + t[1] * t[1]) + ' cm², la radice è ' + M.hypot(t[0], t[1]) + ' cm. E = kQz/(z² + R²)^{3/2} = ' + f3(v) + ' N/C.', null, v * 0.02); }],
  ['disco', 'Disco rispetto al piano', 'e1c-3', function () { var t = pick([[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [8, 15], [15, 8]]), h = M.hypot(t[0], t[1]), v = 100 * (1 - t[1] / h); return B.numero('Un disco di raggio ' + t[0] + ' cm è carico uniformemente. A ' + t[1] + ' cm dal centro, sull’asse, che percentuale del campo del piano infinito trovi?', v, '1 − z/√(z² + R²) = 1 − ' + t[1] + '/' + h + ', cioè ' + f3(v) + '%.', null, 0.5); }],
  ['piani', 'Piani carichi', 'e1c-3', function () { var a = pick([-3, -2, -1, 1, 2, 3]), b = pick([-3, -2, -1, 1, 2, 3]), w = rnd(0, 2), v = [a - b, a + b, -a - b][w] / 2; return B.numero('Due piani infiniti perpendicolari all’asse x: quello a sinistra ha densità ' + ds(a) + ', quello a destra ' + ds(b) + '. Quanto vale la componente x del campo ' + ['fra i due piani', 'a destra di tutti e due', 'a sinistra di tutti e due'][w] + ', in unità di σ/ε₀?', v, 'Ogni piano dà la sua densità diviso 2ε₀, verso destra per i punti alla sua destra e verso sinistra per quelli alla sua sinistra. Totale: ' + A.nu(v) + '.'); }],
  ['sbarra', 'Sbarretta sul prolungamento', 'e1c-1', function () { var L = pick([10, 20, 30, 40]), d = pick([5, 10, 20]), Q = rnd(2, 9), v = K * Q * 1e-9 / (d * (d + L)) * 1e4; return B.numero('Una sbarretta lunga ' + L + ' cm ha carica ' + Q + ' nC. Quanto vale il campo sul suo prolungamento, a ' + d + ' cm dall’estremo più vicino, in N/C?', v, 'E = kQ/(d(d + L)), con ' + d + ' cm e ' + (d + L) + ' cm in metri: ' + f3(v) + ' N/C.', null, v * 0.02); }]
 ]
};

var X = B.atlante(1, [LIN, DEF, CON], { SET: SET, CO: CO, campo: campo, linee: linee, sorgenti: sorgenti, deflessione: deflessione, continuo: continuo }, 'AtlasFisII1');
if (nodo) module.exports = X;
})(typeof window !== 'undefined' ? window : globalThis);
