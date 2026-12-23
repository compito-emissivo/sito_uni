/* Test delle tolleranze ISO del Blocco 13 di disegno: le tabelle sono confrontate con la formula dell'unità di tolleranza, con la tabella
 * della prova del 2023, con quella dell'Esempio 5 e con gli esercizi risolti del prof (esercitazione 10, Esempio 1, Esercizi vari 2). */
const T = require('../materie/disegno/b13/iso.js');
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : JSON.stringify(i)); } }
/* gradi IT: entro il 6 % (18 % fino a 3 mm, dove la norma arrotonda di più) da i · moltiplicatore, con i ricalcolata qui */
const F = [1, 3, 6, 10, 18, 30, 50, 80, 120, 180, 250, 315, 400, 500], M = { 5: 7, 6: 10, 7: 16, 8: 25, 9: 40, 10: 64, 11: 100, 12: 160, 13: 250, 14: 400, 15: 640, 16: 1000, 17: 1600, 18: 2500 };
for (let k = 1; k < F.length; k++) { const m = Math.sqrt(F[k - 1] * F[k]), i = 0.45 * m ** (1 / 3) + 0.001 * m; for (const n in M) { const v = T.it(F[k], +n); t('IT' + n + ' fino a ' + F[k], Math.abs(v - i * M[n]) <= (k === 1 ? 0.18 : 0.06) * i * M[n] + 0.6, [v, i * M[n]]); }
 for (let n = 1; n < 18; n++) t('IT crescente', T.it(F[k], n) < T.it(F[k], n + 1)); if (k > 1) for (let n = 5; n <= 18; n++) t('IT cresce con D', T.it(F[k], n) >= T.it(F[k - 1], n)); }
t('fasce: 18 è nella fascia 10–18, 18,1 in quella 18–30', T.it(18, 7) === 18 && T.it(18.1, 7) === 21 && T.it(501, 7) === null);
/* IT1 = 0,8 + 0,020 D (slide 13) */
for (let k = 2; k < F.length; k++) { const D = Math.sqrt(F[k - 1] * F[k]); t('IT1 ' + F[k], Math.abs(T.it(F[k], 1) - (0.8 + 0.02 * D)) < 0.4 + 0.15 * (0.8 + 0.02 * D), [T.it(F[k], 1), 0.8 + 0.02 * D]); }
/* scostamenti fondamentali: leggi empiriche ISO 286-1 con la media geometrica della fascia (riscritte qui) */
const FF = [6, 10, 14, 18, 24, 30, 40, 50, 65, 80, 100, 120, 140, 160, 180, 200, 225, 250, 280, 315, 355, 400, 450, 500], principale = d => { let j = 0; while (F[j] < d) j++; return Math.sqrt(F[j - 1] * F[j]); };
const LEGGI = { d: x => -16 * x ** 0.44, e: x => -11 * x ** 0.41, f: x => -5.5 * x ** 0.41, g: x => -2.5 * x ** 0.34, n: x => 5 * x ** 0.34 };
FF.forEach((d, i) => { const g = principale(d), fine = Math.sqrt((i ? FF[i - 1] : 3) * d);
 for (const l in LEGGI) { const v = T.fondamentale(d, l, 7).v; t(l + ' a ' + d, Math.abs(v - LEGGI[l](g)) <= 0.05 * Math.abs(v) + 1, [v, LEGGI[l](g)]); }
 const I7 = T.it(d, 7), g2 = d <= 50 ? T.it(d, 8) + (d <= 6 ? 1 : 2) : null, m = T.fondamentale(d, 'm', 7).v; t('m = IT7 − IT6 a ' + d, Math.abs(m - (I7 - T.it(d, 6))) <= 1, m);
 const C = { u: 1, x: 1.6, z: 2.5, za: 3.15, zb: 4, zc: 5, v: 1.25, y: 2, t: 0.63 }; for (const l in C) { const f = T.fondamentale(d, l, 7), teor = (l === 'za' ? T.it(d, 8) : l === 'zb' ? T.it(d, 9) : l === 'zc' ? T.it(d, 10) : I7) + C[l] * fine; if (f && d > 10) t(l + ' a ' + d, Math.abs(f.v - teor) <= 0.045 * teor + 2, [f.v, teor]); }
 const s = T.fondamentale(d, 's', 7).v, ts = d <= 50 ? g2 : I7 + 0.4 * fine; t('s a ' + d, Math.abs(s - ts) <= 0.04 * ts + 1.5, [s, ts]);
 const p = T.fondamentale(d, 'p', 7).v, r = T.fondamentale(d, 'r', 7).v; t('p a ' + d, p - I7 >= 0 && p - I7 <= 5, [p, I7]); t('r = media geometrica di p e s a ' + d, Math.abs(r - Math.sqrt(p * s)) <= 2, [r, Math.sqrt(p * s)]);
 const a = -T.fondamentale(d, 'a', 11).v, ta = fine <= 120 ? 265 + 1.3 * fine : 3.5 * fine, b = -T.fondamentale(d, 'b', 11).v, tb = fine <= 160 ? 140 + 0.85 * fine : 1.8 * fine, c = -T.fondamentale(d, 'c', 11).v, tc = fine <= 40 ? 52 * fine ** 0.2 : 95 + 0.8 * fine;
 t('a a ' + d, Math.abs(a - ta) <= 0.03 * ta + 5, [a, ta]); t('b a ' + d, Math.abs(b - tb) <= 0.03 * tb + 5, [b, tb]); t('c a ' + d, Math.abs(c - tc) <= (fine <= 40 ? 0.16 : 0.03) * tc + 5, [c, tc]); });
/* ordine delle posizioni: gli scostamenti crescono da a a zc */
[2, 5, 9, 12, 16, 20, 27, 35, 45, 60, 75, 90, 110, 130, 150, 170, 190, 210, 240, 270, 300, 340, 380, 420, 480].forEach(D => { let u = -1e9; T.LETTERE.filter(l => l !== 'j' && l !== 'js').forEach(l => { const c = T.classe(D, l + 6); if (!c) return; t('ordine ' + l + ' a ' + D, c.inf > u, [c.inf, u]); u = c.inf; }); });
/* tabella della prova 2023: ES dei fori con Δ, e IT con i moltiplicatori */
const P23 = { 3: [0, 0, -4, -4, -6, -6, -10, -10, -14, -14], 6: [2, 3, -5, -4, -9, -8, -12, -11, -16, -15], 10: [2, 5, -7, -4, -12, -9, -16, -13, -20, -17], 18: [2, 6, -9, -5, -15, -11, -20, -16, -25, -21], 30: [2, 6, -11, -7, -18, -14, -24, -20, -31, -27], 50: [3, 7, -12, -8, -21, -17, -29, -25, -38, -34] };
for (const D in P23) 'K6 K7 N6 N7 P6 P7 R6 R7 S6 S7'.split(' ').forEach((s, i) => { if (+D === 50 && s === 'K6') return; t('prova 2023 ' + D + ' ' + s, T.classe(+D, s).sup === P23[D][i], [T.classe(+D, s).sup, P23[D][i]]); });
t('K6 tra 30 e 50: −2 + Δ = +3 (norma); la tabella della prova scrive 2', T.classe(40, 'K6').sup === 3);
/* tabellina dell'Esempio 5 (p. 14) */
[['d', -50, -65], ['e', -32, -40], ['f', -16, -20], ['g', -6, -7], ['m', 7, 8], ['n', 12, 15], ['p', 18, 22], ['r', 23, 28], ['D', 50, 65], ['E', 32, 40], ['F', 16, 20], ['G', 6, 7]].forEach(r => { t('Esempio 5 ' + r[0], T.fondamentale(15, r[0], 8).v === r[1] && T.fondamentale(25, r[0], 8).v === r[2]); });
/* esercizi del prof */
const L = (D, s) => { const c = T.classe(D, s); return [c.sup, c.inf].join(); };
[[15, 'H7', '18,0'], [15, 'n6', '23,12'], [15, 'g6', '-6,-17'], [20, 'e7', '-40,-61'], [20, 'f7', '-20,-41'], [40, 'H8', '39,0'], [40, 'h8', '0,-39'], [30, 'f8', '-20,-53'], [30, 'p6', '35,22'], [28, 'h6', '0,-13'], [50, 'm6', '25,9'], [45, 'F7', '50,25'], [90, 'h5', '0,-15'], [90, 'JS6', '11,-11'], [30, 'g6', '-7,-20']].forEach(r => t(r[0] + ' ' + r[1], L(r[0], r[1]) === r[2], L(r[0], r[1])));
[[15, 'H7', 'g6', 'gioco', 35, 6], [15, 'H7', 'n6', 'incerto', 6, -23], [20, 'H7', 'f7', 'gioco', 62, 20], [40, 'H8', 'h8', 'gioco', 78, 0], [30, 'H8', 'f7', 'gioco', 74, 20], [30, 'H8', 'f8', 'gioco', 86, 20], [30, 'H7', 'p6', 'interferenza', -1, -35], [25, 'H8', 'g7', 'gioco', 61, 7], [90, 'JS6', 'h5', 'incerto', 26, -11], [50, 'H6', 'm6', 'incerto', 7, -25]].forEach(r => { const c = T.accoppia(r[0], r[1], r[2]); t(r.slice(0, 3).join(' '), c.tipo === r[3] && c.gmax === r[4] && c.gmin === r[5], c); t('Gmax − Gmin = somma delle tolleranze', c.gmax - c.gmin === c.F.t + c.A.t); });
t('js dispari si arrotonda (nota 2)', L(25, 'js7') === '10,-10' && L(25, 'js6') === '6.5,-6.5'); t('M6 250–315 (nota 1)', T.classe(300, 'M6').sup === -9); t('80 −30/−75 della slide: la tabella dà −76', L(80, 'f8') === '-30,-76');
/* accoppiamenti equivalenti (slide 43): stesse condizioni scambiando le posizioni */
[8, 15, 25, 40, 70, 100, 150].forEach(D => { ['f', 'g', 'e', 'd'].forEach(l => { const x = T.accoppia(D, 'H7', l + 6), y = T.accoppia(D, l.toUpperCase() + 7, 'h6'); t('equivalenti ' + D + l, x.gmax === y.gmax && x.gmin === y.gmin); }); ['k', 'm', 'n', 'p', 'r', 's', 'u'].forEach(l => { const x = T.accoppia(D, 'H7', l + 6), y = T.accoppia(D, l.toUpperCase() + 7, 'h6'); t('equivalenti con Δ ' + D + l, x.gmax === y.gmax && x.gmin === y.gmin, [x.gmax, y.gmax]); }); });
/* raccomandati delle slide 38–39: il gruppo scritto a sinistra è quello calcolato (Ø25 e Ø40) */
[25, 40].forEach(D => { const G = { gioco: 'H11/c11 H9/d9 H8/f7 H7/g6 H7/h6 C11/h11 D9/h9 F8/h7 G7/h6', incerto: 'H7/k6 H7/n6 K7/h6 N7/h6', interferenza: 'H7/p6 H7/s6 H7/u6 P7/h6 S7/h6 U7/h6' }; for (const k in G) G[k].split(' ').forEach(s => { const [f, a] = s.split('/'), c = T.accoppia(D, f, a); t(D + ' ' + s, c && c.tipo === k, c && c.tipo); t('sistema ' + s, c.sistema === (s === 'H7/h6' ? 'entrambi' : f[0] === 'H' ? 'foro' : 'albero')); }); });
t('riconosci', T.riconosci(80, -30, -76, false).join() === 'f8' && T.riconosci(30, 21, 0, true).join() === 'H7'); t('sigle non valide', T.leggi('i7') === null && T.leggi('Hh7') === null && T.classe(20, 't6') === null && T.classe(20, 'j9') === null);
t('consigliate: tutte lette', T.consigliate(true).concat(T.consigliate(false)).every(s => T.leggi(s)));
t('scritture', T.um(-6.5) === '−6,5' && T.smm(18) === '+0,018' && T.smm(-6.5) === '−0,0065' && T.dmm(15, -17) === '14,983' && T.um(0) === '0');
console.log('iso_disegno_b13: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
