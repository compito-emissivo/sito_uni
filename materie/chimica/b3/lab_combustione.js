/* Laboratorio "Combustioni e aria" · Chimica, Blocco 3 (B3LAB.combustione).
 * Tre esperimenti (slide 9 della docente, p. 42–52; problema 3.11; compito 08/02/2023):
 *  conta    la molecola si smonta: ogni C vuole un O₂, ogni 4 H ne vogliono un altro, l'ossigeno che c'è già si toglie: n(O₂) = x + y/4 − z/2;
 *  aria     il bruciatore: combustibile e aria che entrano, fumi che escono. Eccesso o difetto d'aria, azoto che passa e basta, massa che si conserva;
 *  miscela  due combustibili insieme: dal rapporto tra CO₂ e H₂O si torna alla composizione.
 * Parte pura in _core, provata in tests/lab_combustione_b3_test.js. */
(function (g) {
'use strict';
var L = g.Lab || {}, K = g.ChimicaB3; if (!K && typeof require !== 'undefined') { require('./core.js'); K = g.ChimicaB3; }
var M = K.massaMolare, R_GAS = K.R_GAS || 0.082057;
function B(f) { return K.bella(f); }
function scegli(l, r) { return l[Math.floor(r() * l.length)]; }
function mischia(l, r) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
function n3(v, c) { return K.n3(v * (1 + 1e-12), c || 3); }
function dec(v) { return String(Math.round(v * 1e6) / 1e6).replace('.', ',').replace('-', '−'); } /* numero esatto, senza zeri in fondo: 12,5 · 5 */
function perc(v, c) { return (v < 0 ? '−' : '') + (Math.abs(v) * 100).toFixed(c === undefined ? 0 : c).replace('.', ',') + '%'; }
function il(p) { return (/^(8|11%|11,|1%|1,)/.test(p) ? 'l’' : 'il ') + p; } /* il 20%, l’80% */
function coef(n, f) { return (n === 1 ? '' : dec(n) + ' ') + B(f); }

/* ================================================================ combustibili ================================================================ */
/* ecc = eccesso d'aria tipico, slide 9 p. 46: 4% per i gas, 10% per i liquidi, 15% per i solidi */
var ECC = { gas: 0.04, liquido: 0.10, solido: 0.15 };
var COMB = [
 { f: 'H2', nome: 'idrogeno', stato: 'gas' }, { f: 'CH4', nome: 'metano', stato: 'gas' }, { f: 'C2H6', nome: 'etano', stato: 'gas' }, { f: 'C3H8', nome: 'propano', stato: 'gas' }, { f: 'C4H10', nome: 'butano', stato: 'gas' },
 { f: 'C5H12', nome: 'pentano', stato: 'liquido' }, { f: 'C8H18', nome: 'ottano', stato: 'liquido' }, { f: 'C6H6', nome: 'benzene', stato: 'liquido' }, { f: 'C2H5OH', nome: 'etanolo', stato: 'liquido' },
 { f: 'C', nome: 'carbonio', stato: 'solido' }, { f: 'C12H22O11', nome: 'saccarosio', stato: 'solido' }
].map(function (q) { var a = K.parse(q.f).atomi; q.x = a.C || 0; q.y = a.H || 0; q.z = a.O || 0; q.O2 = q.x + q.y / 4 - q.z / 2; q.CO2 = q.x; q.H2O = q.y / 2; q.k = q.O2 % 1 ? 2 : 1; q.M = M(q.f); return q; });
function comb(f) { return COMB.filter(function (q) { return q.f === f; })[0]; }
/* equazione per k molecole di combustibile (k = 1 può dare mezze molecole di O₂) */
function equaz(q, k) { k = k || q.k; var p = []; if (q.CO2) p.push(coef(k * q.CO2, 'CO2')); if (q.H2O) p.push(coef(k * q.H2O, 'H2O')); return coef(k, q.f) + ' + ' + coef(k * q.O2, 'O2') + ' → ' + p.join(' + '); }
/* chi prende l'ossigeno: nF molecole di combustibile e n molecole di O₂. Prima l'O che c'è già (va nell'acqua), poi un O₂ per ogni C, poi un O₂ ogni due H₂O */
function assegna(q, nF, n) {
 var C = nF * q.x, W = nF * q.y / 2, suo = Math.min(W, nF * q.z), serve = nF * q.O2, usati = Math.min(n, serve), co2 = Math.min(C, Math.floor(usati + 1e-9)), h2o = suo + Math.round(2 * (usati - co2)); if (co2 < C) h2o = suo;
 return { C: C, W: W, suo: suo, serve: serve, usati: usati, CO2: co2, H2O: Math.min(W, h2o), avanza: n - usati, manca: serve - usati, ok: Math.abs(n - serve) < 1e-9 };
}
function tot(q) { var A = [], n = q.O2; if (!q.y && !q.z) return dec(n); if (q.x) A.push(String(q.x)); if (q.y) A.push((A.length ? '+ ' : '') + q.y + '/4'); if (q.z) A.push('− ' + q.z + '/2'); return A.join(' ') + ' = ' + dec(n); }
function metodoConta(q) {
 var R = []; if (q.x) R.push('<b>C</b>: ' + q.x + (q.x === 1 ? ' atomo dà 1 CO₂ e vuole 1 O₂.' : ' atomi danno ' + q.x + ' CO₂ e vogliono ' + q.x + ' O₂.')); if (q.y) R.push('<b>H</b>: ' + q.y + ' atomi danno ' + q.y + '/2 = ' + dec(q.H2O) + ' H₂O. Ogni H₂O vuole mezza O₂: ' + q.y + '/4 = ' + dec(q.y / 4) + ' O₂.');
 if (q.z) R.push('<b>O</b>: nella molecola ce n’è già ' + q.z + ', cioè ' + dec(q.z / 2) + ' O₂ in meno da prendere.'); R.push('O₂ per ogni ' + (q.y ? 'molecola' : 'atomo') + ': ' + tot(q) + '.'); R.push('Equazione: <b>' + equaz(q, 1) + '</b>.'); if (q.k > 1) R.push('Per non avere mezze molecole si raddoppia tutto: <b>' + equaz(q, 2) + '</b>.'); return R;
}

/* ================================================================ bruciatore ================================================================ */
/* due modi di dire la stessa aria: 21% di O₂ in volume (cioè in moli) o 23,2% in massa. Il resto si conta tutto come N₂ */
var ARIA = { vol: { v: 0.21, testo: '21% in volume' }, mas: { v: 0.232, testo: '23,2% in massa' }, puro: { v: 1, testo: 'O₂ puro' } }, GAS = ['f', 'O2', 'N2', 'CO2', 'H2O'];
function azoto(nO2, base) { return base === 'puro' ? 0 : base === 'mas' ? nO2 * M('O2') * (1 - 0.232) / 0.232 / M('N2') : nO2 * 0.79 / 0.21; }
function litri(n, T) { return n * R_GAS * (T === undefined ? 293.15 : T + 273.15); } /* gas ideale a 1 atm, 20 °C se non si dice altro */
/* m g di combustibile q con l'aria che contiene ecc in più (0,04 = +4%, −0,2 = ne manca il 20%). Moli e grammi di quello che entra e di quello che esce.
 * Se l'aria manca, qui brucia del tutto la parte che trova ossigeno e il resto esce com'è. */
function brucia(q, m, ecc, base) {
 var n = m / q.M, o = n * q.O2, lam = 1 + (ecc || 0), arso = Math.min(1, lam), aO = o * lam, aN = azoto(aO, base), nO = n * q.O2, sN = azoto(nO, base), e = { f: n, O2: aO, N2: aN, CO2: 0, H2O: 0 }, u = { f: n * (1 - arso), O2: Math.max(0, aO - o), N2: aN, CO2: n * q.CO2 * arso, H2O: n * q.H2O * arso }, mm = { f: q.M, O2: M('O2'), N2: M('N2'), CO2: M('CO2'), H2O: M('H2O') };
 function grammi(a) { var g0 = {}; GAS.forEach(function (k) { g0[k] = a[k] * mm[k]; }); return g0; } function somma(a) { return GAS.reduce(function (s, k) { return s + a[k]; }, 0); }
 if (u.f < 1e-12 * n) u.f = 0; if (u.O2 < 1e-12 * o) u.O2 = 0;
 var eg = grammi(e), ug = grammi(u), T = somma(u), x = {}; GAS.forEach(function (k) { x[k] = u[k] / T; });
 return { n: n, m: m, ecc: lam - 1, arso: arso, serveO: nO, serveOg: nO * mm.O2, serveA: nO + sN, serveAg: nO * mm.O2 + sN * mm.N2, aria: aO + aN, ariaG: eg.O2 + eg.N2, entra: { n: e, g: eg }, esce: { n: u, g: ug }, totE: { n: somma(e), g: somma(eg) }, totU: { n: T, g: somma(ug) }, fumi: x };
}
/* aria (g) → eccesso */
function eccesso(q, m, ariaG, base) { return ariaG / brucia(q, m, 0, base).serveAg - 1; }
/* esercizi già scritti: la slide (p. 52) usa il metano, il problema 3.11 l'ottano */
var CASI = [
 { id: 'P3.11', f: 'C8H18', m: 100, base: 'mas', da: 'problema 3.11' }, { id: 'es3', f: 'CH4', m: 480, base: 'vol', da: 'slide 9, p. 52' }, { id: 'c-h2', f: 'H2', m: 10, base: 'vol' }, { id: 'c-c3', f: 'C3H8', m: 100, base: 'vol' }, { id: 'c-c4', f: 'C4H10', m: 100, base: 'vol' },
 { id: 'c-bz', f: 'C6H6', m: 100, base: 'mas' }, { id: 'c-et', f: 'C2H5OH', m: 100, base: 'mas' }, { id: 'c-c', f: 'C', m: 100, base: 'mas' }, { id: 'c-sa', f: 'C12H22O11', m: 100, base: 'mas' }
];
function caso(id) { return CASI.filter(function (c) { return c.id === id; })[0]; }
function gr(v) { return v >= 1000 ? n3(v / 1000) + ' kg' : n3(v) + ' g'; }
function vol(l) { return l >= 1000 ? n3(l / 1000) + ' m³' : n3(l) + ' L'; }
/* svolgimento del compito, con i numeri di adesso */
function metodoAria(q, m, ecc, base, T) {
 T = T === undefined ? 20 : T;
 var A = brucia(q, m, ecc, base), f = B(q.f), R = [], e = Math.abs(A.ecc) < 0.0005 ? 0 : A.ecc;
 R.push('Equazione: <b>' + equaz(q, 1) + '</b>.'); R.push('n(' + f + ') = ' + n3(m, 4) + ' / ' + n3(q.M, 5) + ' = <b>' + n3(A.n, 4) + ' mol</b>.'); R.push('n(O₂) = ' + dec(q.O2) + ' · ' + n3(A.n, 4) + ' = <b>' + n3(A.serveO, 4) + ' mol</b>, cioè ' + n3(A.serveO, 4) + ' · 32,00 = <b>' + n3(A.serveOg, 4) + ' g</b>.');
 if (base === 'puro') R.push('Con O₂ puro non serve altro: non entra azoto.'); else if (base === 'mas') R.push('L’aria è O₂ per il 23,2% <b>in massa</b>: m(aria) = ' + n3(A.serveOg, 4) + ' / 0,232 = <b>' + n3(A.serveAg, 4) + ' g</b>.'); else R.push('L’aria è O₂ per il 21% <b>in volume</b>, cioè in moli: n(aria) = ' + n3(A.serveO, 4) + ' / 0,21 = <b>' + n3(A.serveA, 4) + ' mol</b>. A ' + T + ' °C e 1 atm: V = nRT/P = <b>' + vol(litri(A.serveA, T)) + '</b>.');
 if (e > 0) R.push('Con ' + il(perc(e, e < 0.0995 ? 1 : 0)) + ' in più si moltiplica per ' + n3(1 + e, 4) + ': ' + (base === 'vol' ? vol(litri(A.aria, T)) : gr(A.ariaG)) + (base === 'puro' ? ' di O₂' : ' di aria') + '. L’O₂ in più esce com’è entrato.'); if (e < 0) R.push('Qui ne manca ' + il(perc(-e, -e < 0.0995 ? 1 : 0)) + ': può bruciare solo ' + il(perc(A.arso, 1)) + ' del combustibile.');
 var P = []; if (q.CO2) P.push('CO₂: ' + n3(A.esce.n.CO2, 4) + ' mol = <b>' + n3(A.esce.g.CO2, 4) + ' g</b>'); if (q.H2O) P.push('H₂O: ' + n3(A.esce.n.H2O, 4) + ' mol = <b>' + n3(A.esce.g.H2O, 4) + ' g</b>'); R.push('Prodotti. ' + P.join('; ') + '.');
 var a = A.m * A.arso, b = A.serveOg * A.arso, d = []; if (q.CO2) d.push(n3(A.esce.g.CO2, 4)); if (q.H2O) d.push(n3(A.esce.g.H2O, 4)); R.push('Conservazione della massa: ' + n3(a, 4) + ' + ' + n3(b, 4) + ' = ' + n3(a + b, 4) + ' g e ' + d.join(' + ') + (d.length > 1 ? ' = ' + n3(A.esce.g.CO2 + A.esce.g.H2O, 4) : '') + ' g.' + (base === 'puro' ? '' : ' L’azoto non c’entra: esce quanto ne è entrato.')); return R;
}

/* ================================================================ miscele ================================================================ */
var MIX = [
 { id: 'C-08022023-1', a: 'CH4', b: 'C2H6', r: 0.645, x0: 0.5, da: 'compito 08/02/2023' }, { id: 'es2', a: 'C5H12', b: 'C8H18', r: 11.8 / 13.8, x0: 0.5, da: 'slide 9, p. 52', mg: [519.2, 248.4, 169.2] },
 { id: 'm-gpl', a: 'C3H8', b: 'C4H10', x0: 0.5 }, { id: 'm-c13', a: 'CH4', b: 'C3H8', x0: 0.5 }, { id: 'm-h2', a: 'H2', b: 'CH4', x0: 0.5 }
];
function mix(id) { return MIX.filter(function (c) { return c.id === id; })[0]; }
/* 1 mol di miscela con x mol di a: moli di CO₂ e H₂O, quelle di a e quelle di b */
function miscela(a, b, x) { var A = comb(a), D = comb(b), c = [x * A.CO2, (1 - x) * D.CO2], w = [x * A.H2O, (1 - x) * D.H2O], C = c[0] + c[1], W = w[0] + w[1]; return { x: x, C: c, W: w, CO2: C, H2O: W, r: C / W, xm: x * A.M / (x * A.M + (1 - x) * D.M), O2: x * A.O2 + (1 - x) * D.O2 }; }
/* composizione dal rapporto CO₂/H₂O: (x·Ca + (1 − x)·Cb) = r·(x·Wa + (1 − x)·Wb) */
function xDa(a, b, r) { var A = comb(a), D = comb(b); return (D.CO2 - r * D.H2O) / ((D.CO2 - r * D.H2O) - (A.CO2 - r * A.H2O)); }
/* masse arrotondate come nella slide: C 12, H 1, O 16. Pentano e ottano danno quasi la stessa CO₂ per grammo e con altri decimali il risultato si sposta di un punto */
function M12(f) { var a = K.parse(f).atomi; return 12 * (a.C || 0) + (a.H || 0) + 16 * (a.O || 0); }
function lin(c, d) { /* c + d·x, scritto bene */ return dec(c) + (d ? (d > 0 ? ' + ' : ' − ') + (Math.abs(d) === 1 ? '' : dec(Math.abs(d))) + 'x' : ''); }
function volte(n, t) { return (n === 1 ? '' : dec(n)) + t; }
function metodoMix(c, r) {
 var A = comb(c.a), D = comb(c.b), x = xDa(c.a, c.b, r), R = [], a = B(c.a), b = B(c.b), xm;
 if (c.mg) R.push('Moli dei prodotti: CO₂ ' + dec(c.mg[0]) + '/44 = 11,8 mmol; H₂O ' + dec(c.mg[1]) + '/18 = 13,8 mmol. Rapporto 11,8/13,8 = <b>' + n3(r) + '</b>.');
 R.push('In 1 mol di miscela ci sono x mol di ' + a + ' e (1 − x) mol di ' + b + '.'); R.push(A.CO2 ? 'CO₂: ' + volte(A.CO2, 'x') + ' + ' + volte(D.CO2, '(1 − x)') + ' = ' + lin(D.CO2, A.CO2 - D.CO2) + '.' : 'CO₂ viene solo da ' + b + ': ' + lin(D.CO2, -D.CO2) + '.'); R.push('H₂O: ' + volte(A.H2O, 'x') + ' + ' + volte(D.H2O, '(1 − x)') + ' = ' + lin(D.H2O, A.H2O - D.H2O) + '.');
 R.push((c.mg ? 'Il rapporto tra le moli è' : 'Nello stesso recipiente, a pari T, le pressioni stanno come le moli') + ': (' + lin(D.CO2, A.CO2 - D.CO2) + ') / (' + lin(D.H2O, A.H2O - D.H2O) + ') = ' + dec(Math.round(r * 1e4) / 1e4) + '.'); R.push('Si ricava <b>x(' + a + ') = ' + n3(x) + '</b> e x(' + b + ') = ' + n3(1 - x) + '.');
 if (c.mg) { xm = x * M12(c.a) / (x * M12(c.a) + (1 - x) * M12(c.b)); R.push('In massa: ' + n3(x) + ' · ' + M12(c.a) + ' = ' + n3(x * M12(c.a)) + ' g e ' + n3(1 - x) + ' · ' + M12(c.b) + ' = ' + n3((1 - x) * M12(c.b)) + ' g, quindi <b>' + perc(xm, 1) + '</b> di ' + a + '.'); }
 var ra = A.CO2 / A.H2O, rb = D.CO2 / D.H2O; R.push('Controllo: il rapporto deve stare tra ' + n3(Math.min(ra, rb)) + ' (solo ' + (ra < rb ? a : b) + ') e ' + n3(Math.max(ra, rb)) + ' (solo ' + (ra < rb ? b : a) + ').'); return R;
}

/* ================================================================ domande ================================================================ */
var TIPI = ['o2', 'coef', 'confronto', 'mO2', 'aria', 'vol', 'prod', 'fumi', 'ecc', 'resto', 'mix'];
var ORG = COMB.filter(function (q) { return q.x && q.y; });
function di(q) { return 'di <b>' + q.nome + '</b>, ' + B(q.f); }
function del(q) { return (/^[aeiou]/.test(q.nome) ? 'dell’' : 'del ') + '<b>' + q.nome + '</b>, ' + B(q.f); }
function emme(q) { return '(M = ' + n3(q.M, 4) + ' g/mol)'; }
/* tre risposte sbagliate che nascono dagli errori tipici: H₂O contate come se volessero un O₂ intero, atomi al posto di molecole, H dimenticati, O della molecola non tolto */
function sbagliate(q, r) {
 var v = q.O2, L0 = [q.x + q.y / 2, 2 * v, q.x, q.z ? q.x + q.y / 4 : 0, q.z ? q.x + q.y / 4 - q.z : 0].filter(function (w, i, A) { return w > 0 && Math.abs(w - v) > 1e-9 && A.indexOf(w) === i; }), O = mischia(L0, r).slice(0, 3), k = [v + 1, v - 1, v + 2, v + 0.5], i;
 if (v % 1 && !O.some(function (w) { return w % 1; })) O.splice(2, 1); for (i = 0; O.length < 3; i++) if (k[i] > 0 && O.indexOf(k[i]) < 0) O.push(k[i]); return O;
}
function domanda(r, t) {
 t = t || scegli(TIPI, r); var q, O, m, A, x, k, e, T, v, c, a, b, base;
 if (t === 'o2') { q = scegli(ORG, r); O = mischia([q.O2].concat(sbagliate(q, r)), r); return { tipo: t, e: 'conta', q: q, testo: 'Per bruciare completamente una mole ' + di(q) + ', a CO₂ e H₂O servono:', giusta: String(q.O2), opzioni: O.map(function (w) { return [String(w), dec(w) + ' mol di O₂']; }), spiega: metodoConta(q).slice(0, q.z ? 4 : 3) }; }
 if (t === 'coef') { q = scegli(COMB.filter(function (w) { return w.k > 1 || r() < 0.4; }), r); return { tipo: t, e: 'conta', q: q, testo: 'Scrivi la combustione completa ' + del(q) + ', con i coefficienti interi più piccoli. Quale coefficiente ha O₂?', numero: q.k * q.O2, toll: 0.001, scrivi: String, etichetta: 'O₂', spiega: metodoConta(q) }; }
 if (t === 'confronto') { O = mischia(COMB, r).slice(0, 4); k = r() < 0.6 ? 1 : -1; O.sort(function (w, z) { return k * (z.O2 - w.O2); }); if (O[0].O2 === O[1].O2) return domanda(r, t); q = O[0]; O = mischia(O, r); return { tipo: t, e: 'conta', q: q, elenco: O, testo: 'A parità di moli, quale di questi combustibili vuole <b>' + (k > 0 ? 'più' : 'meno') + ' O₂</b> per bruciare completamente?', giusta: q.f, opzioni: O.map(function (w) { return [w.f, w.nome + ', ' + B(w.f)]; }), spiega: ['Per ogni mole servono x + y/4 − z/2 mol di O₂.'].concat(O.map(function (w) { return w.nome + ': ' + tot(w) + '.'; })) }; }
 if (t === 'fumi') {
  q = scegli(ORG.filter(function (w) { return w.stato !== 'solido'; }), r); k = scegli(['giusta', 'troppa', 'poca', 'puro'], r); e = scegli([10, 15, 20, 30], r); O = [['giusta', 'CO₂, H₂O e N₂'], ['troppa', 'CO₂, H₂O, N₂ e O₂'], ['poca', 'CO₂, H₂O, N₂ e ' + B(q.f)], ['puro', 'solo CO₂ e H₂O']];
  return { tipo: t, e: 'aria', q: q, m: 100, base: k === 'puro' ? 'puro' : 'vol', ecc: k === 'troppa' ? e / 100 : k === 'poca' ? -e / 100 : 0, testo: 'Si brucia ' + B(q.f) + ' con <b>' + (k === 'giusta' ? 'l’aria giusta, né più né meno' : k === 'troppa' ? 'il ' + e + '% di aria in più del necessario' : k === 'poca' ? 'il ' + e + '% di aria in meno del necessario' : 'O₂ puro, nella quantità giusta') + '</b>. Quello che brucia dà solo CO₂ e H₂O. Che gas ci sono nei fumi?', giusta: k, opzioni: mischia(O, r), spiega: [k === 'puro' ? 'Con O₂ puro non entra azoto, quindi non ne esce.' : 'L’azoto dell’aria non reagisce: entra ed esce uguale.', k === 'troppa' ? 'C’è più O₂ di quello che serve: il ' + e + '% che avanza esce con i fumi.' : k === 'poca' ? 'L’O₂ finisce prima: una parte del combustibile resta senza e non brucia. Nella realtà si formano anche CO e fuliggine.' : 'La quantità è quella esatta: O₂ e combustibile finiscono insieme, nei fumi non resta né uno né l’altro.'] };
 }
 if (t === 'mix') {
  do { c = scegli([['CH4', 'C2H6'], ['CH4', 'C3H8'], ['C2H6', 'C3H8'], ['C3H8', 'C4H10'], ['H2', 'CH4']], r); x = 0.1 + 0.05 * Math.floor(r() * 17); v = Math.round(miscela(c[0], c[1], x).r * 1e4) / 1e4; } while (v < 0.05); x = xDa(c[0], c[1], v); a = B(c[0]); b = B(c[1]);
  return { tipo: t, e: 'miscela', c: { a: c[0], b: c[1], r: v, x0: 0.5 }, x: x, testo: 'Una miscela gassosa di ' + a + ' e ' + b + ' brucia completamente. Alla fine la pressione di CO₂ è <b>' + dec(v) + '</b> volte quella del vapore d’acqua. Qual era la <b>frazione molare di ' + a + '</b>?', numero: x, toll: 0.03, unita: '', etichetta: 'x(' + a + ')', spiega: metodoMix({ a: c[0], b: c[1] }, v) };
 }
 q = scegli(ORG, r); a = B(q.f);
 if (t === 'ecc' || t === 'resto') {
  k = scegli([1, 2, 3, 5, 10], r); e = scegli([10, 15, 20, 25, 30, 40, 50], r); A = brucia(q, k * q.M, e / 100, 'vol');
  if (t === 'ecc') { v = +A.aria.toPrecision(4); x = v / A.serveA - 1; return { tipo: t, e: 'aria', q: q, m: k * q.M, base: 'vol', un: 'n', ecc: x, testo: 'Nel bruciatore entrano <b>' + k + ' mol di ' + a + '</b> e <b>' + n3(v, 4) + ' mol di aria</b> (21% di O₂ in volume). Quanto vale l’eccesso d’aria?', numero: x * 100, toll: 0.05, unita: '%', etichetta: 'eccesso', spiega: ['O₂ che serve: ' + k + ' · (' + tot(q).split(' = ')[0] + ') = <b>' + n3(A.serveO) + ' mol</b>.', 'Aria che serve: ' + n3(A.serveO) + ' / 0,21 = <b>' + n3(A.serveA, 4) + ' mol</b>.', 'Eccesso: (' + n3(v, 4) + ' − ' + n3(A.serveA, 4) + ') / ' + n3(A.serveA, 4) + ' = <b>' + perc(x) + '</b>. Si divide per l’aria che serve, non per quella che entra.'] }; }
  c = r() < 0.5 ? 'O2' : 'N2'; v = A.esce.n[c];
  return { tipo: t, e: 'aria', q: q, m: k * q.M, base: 'vol', un: 'n', ecc: e / 100, testo: 'Si bruciano completamente <b>' + k + ' mol di ' + a + '</b> con il <b>' + e + '%</b> di aria in più (aria: 21% di O₂ e 79% di N₂ in volume). Quante moli di <b>' + B(c) + '</b> escono nei fumi?', numero: v, toll: 0.015, unita: 'mol', etichetta: 'n(' + B(c) + ')', spiega: ['O₂ che serve: ' + k + ' · (' + tot(q).split(' = ')[0] + ') = <b>' + n3(A.serveO) + ' mol</b>. Ne entra il ' + e + '% in più: ' + n3(A.entra.n.O2, 4) + ' mol.', c === 'O2' ? 'Esce quello che non ha reagito: ' + n3(A.entra.n.O2, 4) + ' − ' + n3(A.serveO, 4) + ' = <b>' + n3(v) + ' mol</b>.' : 'Per ogni 21 O₂ entrano 79 N₂, che non reagiscono: ' + n3(A.entra.n.O2, 4) + ' · 79/21 = <b>' + n3(v) + ' mol</b>.'] };
 }
 m = scegli([20, 25, 50, 80, 100, 150, 200, 250, 400, 500], r);
 if (t === 'mO2') { A = brucia(q, m, 0, 'mas'); return { tipo: t, e: 'aria', q: q, m: m, base: 'mas', ecc: 0, testo: 'Quanti grammi di <b>O₂</b> servono per bruciare completamente ' + m + ' g ' + di(q) + ' ' + emme(q) + '?', numero: A.serveOg, toll: 0.015, unita: 'g', etichetta: 'm(O₂)', spiega: metodoAria(q, m, 0, 'mas').slice(0, 3) }; }
 if (t === 'aria') { A = brucia(q, m, 0, 'mas'); return { tipo: t, e: 'aria', q: q, m: m, base: 'mas', ecc: 0, testo: 'L’aria contiene il <b>23,2% in massa</b> di O₂. Quanta aria serve per bruciare completamente ' + m + ' g ' + di(q) + ' ' + emme(q) + '?', numero: A.serveAg / 1000, toll: 0.015, unita: 'kg', etichetta: 'm(aria)', spiega: metodoAria(q, m, 0, 'mas').slice(0, 4) }; }
 if (t === 'prod') { A = brucia(q, m, 0, 'mas'); c = r() < 0.5 ? 'CO2' : 'H2O'; v = q[c]; return { tipo: t, e: 'aria', q: q, m: m, base: 'mas', ecc: 0, testo: 'Quanti grammi di <b>' + B(c) + '</b> si formano bruciando completamente ' + m + ' g ' + di(q) + ' ' + emme(q) + '?', numero: A.esce.g[c], toll: 0.015, unita: 'g', etichetta: 'm(' + B(c) + ')', spiega: metodoAria(q, m, 0, 'mas').slice(0, 2).concat(['Ogni ' + a + ' dà ' + dec(v) + ' ' + B(c) + ': ' + dec(v) + ' · ' + n3(A.n, 4) + ' = ' + n3(A.esce.n[c], 4) + ' mol.', n3(A.esce.n[c], 4) + ' · ' + n3(M(c), 4) + ' g/mol = <b>' + n3(A.esce.g[c]) + ' g</b>.']) }; }
 /* volume d'aria, come negli esercizi 3 e 4 della slide */
 k = scegli([0, 15, 20, 25], r); e = r() < 0.5 ? 0 : ECC[q.stato]; A = brucia(q, m, e, 'vol'); v = litri(A.aria, k) / 1000;
 return { tipo: 'vol', e: 'aria', q: q, m: m, base: 'vol', ecc: e, T: k, testo: 'Quanti m³ di aria a ' + k + ' °C e 1 atm servono per bruciare completamente ' + n3(m / 1000, 2) + ' kg ' + di(q) + ' ' + emme(q) + (e ? ', con un <b>eccesso d’aria del ' + perc(e) + '</b>' : '') + '? L’aria contiene il <b>21% in volume</b> di O₂.', numero: v, toll: 0.015, unita: 'm³', etichetta: 'V', spiega: metodoAria(q, m, 0, 'vol').slice(0, 2).concat(['n(O₂) = ' + dec(q.O2) + ' · ' + n3(A.n, 4) + ' = ' + n3(A.serveO, 4) + ' mol; n(aria) = ' + n3(A.serveO, 4) + ' / 0,21 = <b>' + n3(A.serveA, 4) + ' mol</b>.'], e ? ['Con il ' + perc(e) + ' in più: ' + n3(A.serveA, 4) + ' · ' + dec(1 + e) + ' = ' + n3(A.aria, 4) + ' mol.'] : [], ['V = nRT/P = ' + n3(A.aria, 4) + ' · 0,08206 · ' + (k + 273) + ' = ' + n3(v * 1000) + ' L = <b>' + n3(v) + ' m³</b>.']) };
}

/* ================================================================ parte con il DOM ================================================================ */
/* un colore per ogni gas, lo stesso nella figura e nel grafico */
var TINTA = { f: '#d28e05', O2: '#e24d8b', N2: '#338ced', CO2: '#9887ef', H2O: '#00a888' };
function mount(el, esito, dati) {
 var O = L.ogg, h = L.h, Mol = g.ChiMol, C0 = L.COL, SER = L.SERIE, S, G, cur = {}, geo = {}, INK = '#0a1024', SCURO = '#0b1020', CG = C0.s, C1 = '#3ccf8e', CO = '#ff9a3c', CH = '#cdd7f6';
 var st = { e: 'conta', q: comb('C3H8'), nF: 1, n: 0, on: 0, sm: 1, m: 100, m0: 100, mA: 0, base: 'mas', un: 'g', T: 20, c: MIX[0], x: 0.5, xv: 0.5, t: 0, cop: false, tipo: '', elenco: null, ignota: 0, fz: {} };
 var Bn = L.banco(el, { intro: 'Quanto ossigeno vuole un combustibile? <b>Smonta la molecola</b> e contalo atomo per atomo, poi accendi il bruciatore e regola l’aria.', modi: ['esplora', 'prevedi', 'sfida'], onModo: function (m) { modi(m); } });
 function fig(f) { return String(f).replace(/([A-Za-z)])(\d+)/g, '$1_{$2}'); }
 function entra(t, w, a, min) { var d = a.d, b = {}, k; while (d > (min || 12) && S.largo(t, { d: d, p: a.p }) > w) d -= 0.5; for (k in a) b[k] = a[k]; b.d = d; return b; }
 function dolce(u) { u = L.limita(u, 0, 1); return u * u * (3 - 2 * u); }
 function caso1(j, s) { var v = Math.sin(j * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }
 function pezzi(P, cx, y, w, d) { function largo() { return P.reduce(function (s, p) { return s + S.largo(p[0], { d: d, p: 700 }); }, 0); } while (d > 12.5 && largo() > w) d -= 0.5; var X = cx - largo() / 2; P.forEach(function (p) { S.scrivi(p[0], X, y, { d: d, p: 700, c: p[1] }); X += S.largo(p[0], { d: d, p: 700 }); }); }
 function disegna(S) { S.fondo(); if (st.e === 'aria') figAria(S); else if (st.e === 'miscela') figMix(S); else figConta(S); }

 /* ----- la molecola smontata: ogni C e ogni H al suo posto, con i buchi per l'ossigeno ----- */
 function griglia(n, a, b, W, H, max) { var best = { r: 0, co: 1, ri: 1 }; for (var co = 1; co <= Math.max(1, n); co++) { var ri = Math.ceil(n / co), r = Math.min(max, W / (co * a), H / (ri * b)); if (r > best.r + 1e-6) best = { r: r, co: co, ri: ri }; } return best; }
 function atomo(e, X, Y, r) { var ra = Mol.EL[e][1] * r, x = S.x; O.sfera(x, X, Y, ra, Mol.EL[e][0]); x.strokeStyle = 'rgba(6,10,24,.45)'; x.lineWidth = Math.max(0.6, r * 0.07); x.beginPath(); x.arc(X, Y, ra, 0, 7); x.stroke(); }
 function buco(X, Y, r) { var x = S.x; x.save(); x.setLineDash([3, 3]); x.lineWidth = 1.6; x.strokeStyle = '#ff8f86'; x.beginPath(); x.arc(X, Y, 0.8 * r, 0, 7); x.stroke(); x.restore(); }
 function area(S) {
  var l = !S.stretta, q = st.q, n = st.nF, C = n * q.x, W = n * q.y / 2, suo = Math.min(W, n * q.z), cs = Math.ceil(suo / 2), cw = cs + Math.ceil((W - suo) / 2), X = l ? 272 : 6, w = l ? 534 : 408, Y0 = l ? 78 : 152, Y1 = l ? 402 : 402, tit = l ? 34 : 28, AC = 4.9, BC = 2.8, AW = 6.5, BW = 3.1, max = l ? 30 : 20;
  var due = C && W, H = Y1 - Y0 - (due ? tit : 0), hc = !C ? 0 : !W ? H : H * 0.47, hw = H - hc, gc = C ? griglia(C, AC, BC, w, hc, max) : null, gw = cw ? griglia(cw, AW, BW, w, hw, max) : null, r = Math.min(gc ? gc.r : 99, gw ? gw.r : 99), P = { r: r, C: [], W: [], cs: cs, cw: cw, suo: suo, yC: Y0 - (l ? 12 : 8), yW: Y0 + hc + (due ? tit : 0) - (l ? 12 : 8), X: X, w: w, BC: BC, AC: AC, AW: AW, BW: BW }, i, co, y0;
  if (C) { co = Math.min(C, Math.floor(w / (AC * r) + 1e-6)); for (i = 0; i < C; i++) P.C.push([X + (i % co + 0.5) * AC * r, Y0 + (Math.floor(i / co) + 0.5) * BC * r]); }
  if (W) { co = Math.min(cw, Math.floor(w / (AW * r) + 1e-6)); y0 = Y0 + hc + (due ? tit : 0); P.cas = []; for (i = 0; i < cw; i++) P.cas.push([X + (i % co + 0.5) * AW * r, y0 + (Math.floor(i / co) + 0.5) * BW * r]); for (i = 0; i < W; i++) { var k = i < suo ? i : 2 * cs + (i - suo), c = P.cas[Math.floor(k / 2)]; P.W.push([c[0] + (k % 2 ? 1.5 : -1.5) * r, c[1]]); } }
  return P;
 }
 function postiMol(l) { var q = st.q, m = Mol.misura(q.f), n = st.nF, W = l ? 236 : 200, H = l ? 108 : 64, gr = griglia(n, 2 * m[0] + 0.5, 2 * m[1] + 0.5, W, H, l ? 22 : 14), P = [], i; for (i = 0; i < n; i++) P.push([(l ? 132 : 108) + ((i % gr.co) - (gr.co - 1) / 2) * (2 * m[0] + 0.5) * gr.r, (l ? 112 : 66) + (Math.floor(i / gr.co) - (gr.ri - 1) / 2) * (2 * m[1] + 0.5) * gr.r]); return { r: gr.r, P: P }; }
 function bombola(X, Y, w, hh, T) { var x = S.x, gr = x.createLinearGradient(X, 0, X + w, 0); gr.addColorStop(0, '#5c6b98'); gr.addColorStop(0.35, '#aab8e2'); gr.addColorStop(1, '#3d4a74'); x.fillStyle = gr; S.tondo(X, Y, w, hh, w * 0.32); x.fill(); x.strokeStyle = 'rgba(8,12,28,.6)'; x.lineWidth = 1.2; x.stroke(); x.fillStyle = '#8f9cc6'; S.tondo(X + w / 2 - 5, Y - 11, 10, 13, 3); x.fill(); x.fillStyle = '#c94b43'; S.tondo(X + w / 2 - 11, Y - 15, 22, 6, 3); x.fill(); S.scrivi(T, X + w / 2, Y + hh * 0.56, { a: 'center', d: Math.min(18, w * 0.42), p: 700, c: INK }); }
 function figConta(S) {
  var l = !S.stretta, x = S.x, q = st.q, i, j, cop = st.cop;
  if (cop) { figDomanda(S, l); return; }
  var A = assegna(q, st.nF, st.n), P = area(S), T = postiMol(l), M0 = Mol.modello(q.f), C = A.C, W = A.W, sm = st.sm, r = P.r, tk = l ? [154, 262, 15] : [300, 62, 11], on = st.on, dv = assegna(q, st.nF, Math.floor(on + 1e-6)); geo.tk = tk; geo.P = P;
  /* equazione: C e H sono già pari, manca solo O₂ */
  var fin = A.manca === 0 && sm === 1 && on >= A.usati - 1e-6, dx = [], EQ = [[(st.nF > 1 ? st.nF + ' ' : '') + fig(q.f) + ' + ', C0.tx], [fin ? (A.serve === 1 ? '' : dec(A.serve) + ' ') : '? ', fin ? C1 : CG], ['O_{2} → ', C0.tx]]; if (C) dx.push((C > 1 ? C + ' ' : '') + 'CO_{2}'); if (W) dx.push((W > 1 ? dec(W) + ' ' : '') + 'H_{2}O'); EQ.push([dx.join(' + '), C0.tx]); if (fin) EQ.push(['  ✓', C1]); pezzi(EQ, l ? 410 : 210, l ? 30 : 20, l ? 780 : 404, l ? 24 : 18);
  /* molecola intera: resta l'ombra quando è smontata */
  x.save(); x.fillStyle = 'rgba(120,150,235,.07)'; S.tondo(l ? 12 : 4, l ? 50 : 30, l ? 240 : 206, l ? 148 : 98, 12); x.fill(); x.restore(); T.P.forEach(function (p) { x.save(); x.globalAlpha = 0.34 + 0.66 * (1 - sm); Mol.unita(S, q.f, p[0], p[1], T.r); x.restore(); }); S.scrivi(q.nome + ' ' + fig(q.f), l ? 132 : 108, l ? 188 : 120, entra(q.nome + ' ' + fig(q.f), l ? 226 : 196, { a: 'center', d: l ? 16.5 : 14.5, p: 700 }));
  /* titoli e caselle */
  x.save(); x.globalAlpha = sm; var xr = P.X + P.w, dt = l ? 15.5 : 14; function titolo(y, a, b, si) { S.scrivi(a, P.X, y, entra(a, P.w - S.largo(b, { d: dt, p: 700 }) - 10, { d: dt, p: 600, c: CH })); if (si) S.scrivi(b, xr, y, { a: 'right', d: dt, p: 700, c: C1 }); }
  var tC = dv.CO2 >= C, tW = dv.H2O >= W && dv.manca === 0; if (C) titolo(P.yC, C + (C > 1 ? ' C: ognuno vuole un O_{2}' : ' C: vuole un O_{2}'), '= ' + C + ' O_{2}', tC && !st.fz.conti); if (W) titolo(P.yW, 2 * W + ' H: un O_{2} ogni 4' + (A.suo ? (l ? ' (' + A.suo + ' H_{2}O ' + (A.suo > 1 ? 'hanno già il loro O)' : 'ha già il suo O)') : ' (' + A.suo + ' H_{2}O ' + (A.suo > 1 ? 'hanno' : 'ha') + ' già O)') : ''), '= ' + dec((W - A.suo) / 2) + ' O_{2}', tW && !st.fz.conti);
  P.C.forEach(function (c, i) { var si = i < dv.CO2; x.fillStyle = si ? 'rgba(60,207,142,.12)' : 'rgba(159,180,255,.05)'; S.tondo(c[0] - (P.AC / 2 - 0.12) * r, c[1] - (P.BC / 2 - 0.12) * r, (P.AC - 0.24) * r, (P.BC - 0.24) * r, 7); x.fill(); });
  (P.cas || []).forEach(function (c, i) { var w0 = i < P.cs, k0 = w0 ? 2 * i : P.suo + 2 * (i - P.cs), k1 = Math.min(w0 ? P.suo : W, k0 + 2), si = dv.H2O >= k1, me = k1 - k0 < 2; x.fillStyle = w0 ? 'rgba(124,192,255,.14)' : si ? 'rgba(60,207,142,.12)' : 'rgba(159,180,255,.05)'; S.tondo(c[0] - (P.AW / 2 - 0.12) * r, c[1] - (P.BW / 2 - 0.12) * r, (me ? 0.5 : 1) * (P.AW - 0.24) * r, (P.BW - 0.24) * r, 7); x.fill(); });
  x.restore();
  /* dove vanno gli atomi di ossigeno del combustibile e delle O₂ */
  function poO(k) { return [P.W[k][0], P.W[k][1] - 0.16 * r]; } function meta(i) { if (i < C) return [[P.C[i][0] - 1.2 * r, P.C[i][1]], [P.C[i][0] + 1.2 * r, P.C[i][1]]]; var k = P.suo + 2 * (i - C); return [k < W ? poO(k) : null, k + 1 < W ? poO(k + 1) : null]; }
  if (sm === 1) {
   P.C.forEach(function (c, i) { if (i < dv.CO2) Mol.unita(S, 'CO2', c[0], c[1], r); else { buco(c[0] - 1.2 * r, c[1], r); buco(c[0] + 1.2 * r, c[1], r); atomo('C', c[0], c[1], r); } });
   P.W.forEach(function (c, i) { if (i < dv.H2O) Mol.unita(S, 'H2O', c[0], c[1], r); else { buco(c[0], c[1] - 0.16 * r, r); atomo('H', c[0] - 0.74 * r, c[1] + 0.42 * r, r); atomo('H', c[0] + 0.74 * r, c[1] + 0.42 * r, r); } });
  } else {
   var nC = 0, nH = 0, nO = 0, f = dolce(sm); T.P.forEach(function (p) { M0.forEach(function (a) { var X, Y; if (a[0] === 'C') { X = P.C[nC][0]; Y = P.C[nC][1]; nC++; } else if (a[0] === 'H') { j = Math.floor(nH / 2); X = P.W[j][0] + (nH % 2 ? 0.74 : -0.74) * r; Y = P.W[j][1] + 0.42 * r; nH++; } else { var z = nO < W ? poO(nO) : [p[0], p[1]]; X = z[0]; Y = z[1]; nO++; } atomo(a[0], p[0] + a[1] * T.r + (X - p[0] - a[1] * T.r) * f, p[1] + a[2] * T.r + (Y - p[1] - a[2] * T.r) * f, T.r + (r - T.r) * f); }); });
  }
  /* bombola, O₂ in volo, O₂ che avanzano */
  bombola(l ? 26 : 224, l ? 236 : 46, l ? 46 : 32, l ? 112 : 70, 'O_{2}'); var fl = Math.floor(on + 1e-6), ff = on - fl, da = st.da || tk; Mol.disegna(S, 'O2', tk[0], tk[1], 0, tk[2]);
  if (ff > 1e-3 && fl < Math.ceil(A.serve - 1e-6)) { var Q = meta(fl), u = dolce(ff); [0, 1].forEach(function (k) { var z = Q[k] || [tk[0] + (k ? 30 : -30), tk[1] + 40], s = da[0] + (k ? 0.62 : -0.62) * tk[2], y0 = da[1]; atomo('O', s + (z[0] - s) * u, y0 + (z[1] - y0) * u, tk[2] + (r - tk[2]) * u); }); }
  if (st.presa) { if (st.n < A.serve - 1e-6) meta(st.n).forEach(function (z) { if (!z) return; x.strokeStyle = CG; x.lineWidth = 2.5; x.beginPath(); x.arc(z[0], z[1], 0.98 * r, 0, 7); x.stroke(); }); Mol.disegna(S, 'O2', st.presa[0], st.presa[1], 0, tk[2]); }
  var av = Math.max(0, on - A.serve), X0 = l ? 96 : 268; S.scrivi(l ? 'O_{2} presi: ' + st.n : st.n + ' O_{2} presi', X0, l ? 312 : 100, { d: l ? 17 : 14.5, p: 700 }); if (l) S.scrivi('trascinalo sugli atomi', 96, 292, { d: 13, c: C0.mu });
  if (av > 1e-6 && st.on === st.n) { var in1 = Math.floor(av + 1e-6), me = av - in1 > 0.4, ra = l ? 7 : 5, vis = Math.min(in1, l ? 6 : 5), X1 = l ? 96 : 268, Y2 = l ? 356 : 118; S.scrivi((av < 1 ? 'avanza ' : 'avanzano ') + (av === 0.5 ? 'mezza O_{2}' : dec(av) + ' O_{2}'), X1, l ? 338 : 120, { d: l ? 15.5 : 14, p: 700, c: CG }); if (l) { for (i = 0; i < vis; i++) { Mol.disegna(S, 'O2', X1 + 12 + i * 25, Y2, 0, ra); } if (me) atomo('O', X1 + 12 + vis * 25 - 3, Y2, ra); if (in1 > vis) S.scrivi('…', X1 + vis * 25 + 4, Y2 + 4, { d: 14, c: CG }); } }
  /* in una riga che cosa manca */
  var mc = C - dv.CO2, mh = 2 * (W - dv.H2O), Tx, ok = false; if (sm < 1) Tx = 'La molecola si smonta: C da una parte, H a due a due dall’altra.'; else if (A.manca > 0) Tx = st.n ? 'Ancora senza ossigeno: ' + [mc ? mc + ' C' : '', mh ? mh + ' H' : ''].filter(Boolean).join(' e ') + '.' : l ? 'I cerchi tratteggiati aspettano un O. Prima i C, poi gli H.' : 'I cerchi vuoti aspettano un O.'; else if (st.on < st.n) Tx = '…'; else if (A.avanza === 0) { ok = true; Tx = l ? 'Tutti a posto: ' + dec(A.serve) + ' O_{2} per ' + (st.nF > 1 ? st.nF + ' molecole' : q.y ? 'ogni molecola' : 'ogni atomo') + '.' : 'Tutti a posto con ' + dec(A.serve) + ' O_{2}.'; } else if (A.avanza < 1 && st.nF === 1) Tx = l ? 'Dell’ultimo O_{2} serve solo metà: con 2 molecole i conti tornano interi.' : 'Dell’ultimo O_{2} serve solo metà.'; else Tx = 'Tutti a posto, ma hai preso ' + (A.avanza === 1 ? 'un O_{2}' : dec(A.avanza) + ' O_{2}') + ' in più.'; S.scrivi(Tx, l ? 410 : 210, l ? 428 : 422, entra(Tx, l ? 780 : 408, { a: 'center', d: l ? 16.5 : 14.5, p: 700, c: ok ? C1 : CG }));
 }
 function figDomanda(S, l) {
  var q = st.q, E = st.elenco, cx = l ? 410 : 210, i;
  if (E) { E.forEach(function (w, i) { var X = l ? 215 + (i % 2) * 390 : 108 + (i % 2) * 204, Y = (l ? 100 : 90) + Math.floor(i / 2) * (l ? 190 : 180), m = Mol.misura(w.f), r = Math.min(l ? 21 : 14, (l ? 300 : 180) / 2 / m[0], (l ? 112 : 96) / 2 / m[1]); Mol.unita(S, w.f, X, Y, r); S.scrivi(w.nome + ' ' + fig(w.f), X, Y + (l ? 84 : 76), entra(w.nome + ' ' + fig(w.f), l ? 330 : 196, { a: 'center', d: l ? 18 : 15, p: 700 })); }); S.scrivi('Quanti O_{2} per ogni molecola?', cx, l ? 424 : 418, { a: 'center', d: l ? 17 : 15, p: 700, c: CG }); return; }
  var m = Mol.misura(q.f), r = Math.min(l ? 40 : 26, (l ? 560 : 360) / 2 / m[0], (l ? 210 : 190) / 2 / m[1]); Mol.unita(S, q.f, cx, l ? 176 : 170, r); S.scrivi(q.nome + ' ' + fig(q.f), cx, l ? 326 : 312, { a: 'center', d: l ? 22 : 18, p: 700 }); S.paragrafo('Quanti O_{2} vogliono i suoi C, e quanti i suoi H? La molecola si smonta dopo la risposta.', cx, l ? 366 : 350, l ? 620 : 380, { a: 'center', d: l ? 17 : 15, p: 600, c: CG });
 }

 /* ----- il bruciatore: strisce larghe quanto la massa (o le moli) che passa ----- */
 function adesso() { return brucia(st.q, st.m, st.mA / brucia(st.q, st.m, 0, st.base).serveAg - 1, st.base); }
 function quanto(v) { return st.un === 'g' ? gr(v) : n3(v) + ' mol'; }
 function scala(l) { var A = brucia(st.q, st.m0, 0.6, st.base); return (l ? 300 : 268) / A.totE[st.un]; }
 function sparpaglia(Y, d, lo, hi) { var i, k; for (k = 0; k < 40; k++) { for (i = 0; i < Y.length; i++) Y[i] = L.limita(Y[i], lo + i * d * 0, hi); for (i = 1; i < Y.length; i++) { var g0 = d - (Y[i] - Y[i - 1]); if (g0 > 0) { Y[i - 1] -= g0 / 2; Y[i] += g0 / 2; } } if (Y.length && Y[0] < lo) { var s = lo - Y[0]; Y[0] += s; } } return Y; }
 function corrente(f, X0, X1, Y0, Y1, sfa) {
  var l = !S.stretta, x = S.x, r = l ? 4.8 : 3.8, m = Mol.misura(f), hx = m[0] * r, hy = m[1] * r, th = Y1 - Y0, la = Math.max(1, Math.floor(th / (2 * hy + (l ? 6 : 4)))), hL = th / la, a = (l ? 15 : 10.5) * (st.un === 'g' ? M(f) : 28), sx = Math.max(2 * hx + 4, a / hL), Lt = X1 - X0, n = Math.ceil((Lt + 2 * hx) / sx) + 1, T = n * sx, j, i;
  x.save(); x.beginPath(); x.rect(X0, Y0 - 14, Lt, th + 28); x.clip(); x.globalAlpha = 0.92; for (j = 0; j < la; j++) { var of = (caso1(j + 1, sfa) * 0.35 + (j % 2) * 0.5) * sx + st.t * 58; for (i = 0; i < n; i++) { var X = X0 - hx + ((i * sx + of) % T); if (X < X1 + hx) Mol.unita(S, f, X, Y0 + (j + 0.5) * hL + (la > 1 ? (caso1(i * 7 + j, sfa + 3) - 0.5) * Math.max(0, hL - 2 * hy - 1) * 0.7 : 0), r); } } x.restore();
 }
 function goccia(cx, y, w, hh, p) { var x = S.x; x.beginPath(); x.moveTo(cx + p, y - hh); x.bezierCurveTo(cx + p * 0.6 + w * 0.1, y - hh * 0.74, cx + w * 0.5, y - hh * 0.56, cx + w * 0.5, y - hh * 0.27); x.bezierCurveTo(cx + w * 0.5, y - hh * 0.06, cx + w * 0.26, y, cx, y); x.bezierCurveTo(cx - w * 0.26, y, cx - w * 0.5, y - hh * 0.06, cx - w * 0.5, y - hh * 0.27); x.bezierCurveTo(cx - w * 0.5, y - hh * 0.56, cx + p * 0.6 - w * 0.1, y - hh * 0.74, cx + p, y - hh); x.fill(); }
 function fiamma(cx, y, w, hh, blu, fumo) {
  var x = S.x, t = st.t, k = 1 + 0.05 * Math.sin(t * 11) + 0.03 * Math.sin(t * 17 + 1), p = w * 0.06 * Math.sin(t * 6), i; x.save(); x.shadowBlur = 26; x.shadowColor = blu ? 'rgba(80,150,255,.8)' : 'rgba(255,150,40,.8)';
  if (fumo > 0) for (i = 0; i < 7; i++) { var u = (t * 0.35 + i / 7) % 1; x.save(); x.shadowBlur = 0; x.globalAlpha = 0.5 * Math.min(1, fumo * 4) * (1 - u) * Math.min(1, u * 5); x.fillStyle = '#7d8398'; x.beginPath(); x.arc(cx + Math.sin(i * 2.1 + t) * w * 0.22 * (0.4 + u), y - hh * 0.95 - u * hh * 0.34, 6 + 13 * u, 0, 7); x.fill(); x.restore(); }
  (blu ? ['rgba(60,120,255,.55)', 'rgba(110,185,255,.75)', 'rgba(225,245,255,.95)'] : ['rgba(255,110,30,.6)', 'rgba(255,180,50,.8)', 'rgba(255,243,170,.95)']).forEach(function (c, i) { x.fillStyle = c; goccia(cx, y, w * [1, 0.68, 0.34][i], hh * k * [1, 0.7, 0.4][i], p * (1 - i * 0.3)); x.shadowBlur = 0; }); x.restore();
 }
 function figAria(S) {
  var l = !S.stretta, x = S.x, q = st.q, cop = st.cop, A = adesso(), k = scala(l), y0 = l ? 66 : 54, u = st.un, XL = l ? 160 : 78, XC = l ? 322 : 146, XD = l ? 498 : 274, XR = l ? 660 : 342, W0 = l ? 820 : 420, i;
  pezzi([[(cop ? fig(q.f) + ' + O_{2} → ' + [q.CO2 ? 'CO_{2}' : '', q.H2O ? 'H_{2}O' : ''].filter(Boolean).join(' + ') : (q.f === 'C' ? 'C' : fig(q.f)) + ' + ' + (q.O2 === 1 ? '' : dec(q.O2) + ' ') + 'O_{2} → ' + [q.CO2 ? (q.CO2 > 1 ? q.CO2 + ' ' : '') + 'CO_{2}' : '', q.H2O ? (q.H2O > 1 ? q.H2O + ' ' : '') + 'H_{2}O' : ''].filter(Boolean).join(' + ')), C0.tx]], l ? 410 : 210, l ? 30 : 20, l ? 780 : 404, l ? 22 : 17);
  var E = [['f', A.entra], ['O2', A.entra], ['N2', A.entra]], U = [['f', A.esce], ['CO2', A.esce], ['H2O', A.esce], ['O2', A.esce], ['N2', A.esce]], yb = []; function val(w) { return w[1][u][w[0]]; } function nome(k) { return k === 'f' ? fig(q.f) : fig(k); }
  E = E.filter(function (w) { return val(w) > 0; }); U = U.filter(function (w) { return val(w) > 1e-6 * A.totU[u]; });
  if (cop) { E = [['f', null], ['aria', null]]; U = [['fumi', null]]; }
  /* camera di combustione */
  var hC = l ? 346 : 304, yC = y0 - 12, cx = (XC + XD) / 2, gr0 = x.createRadialGradient(cx, yC + hC * 0.62, 10, cx, yC + hC * 0.62, hC * 0.62), blu = cop || A.ecc > -0.0005; gr0.addColorStop(0, cop ? 'rgba(120,140,200,.25)' : blu ? 'rgba(60,110,235,.42)' : 'rgba(225,120,40,.42)'); gr0.addColorStop(1, 'rgba(14,20,44,.95)');
  function lato(B0, X0, X1, dx) {
   var y = y0, Y = [], tt = 0; B0.forEach(function (w, i) { var c = TINTA[w[0]] || '#6f80b8', th = cop ? (w[0] === 'f' ? 16 : w[0] === 'aria' ? 210 : 228) : k * val(w), tm = Math.max(th - 1.5, 2.2), gr = x.createLinearGradient(X0, 0, X1, 0); gr.addColorStop(0, O.rgba(O.parti(c), dx ? 0.62 : 0.4)); gr.addColorStop(1, O.rgba(O.parti(c), dx ? 0.4 : 0.62)); x.fillStyle = gr; x.fillRect(X0, y, X1 - X0, tm); if (!cop) corrente(w[0] === 'f' ? q.f : w[0], X0, X1, y, y + tm, w[0] === 'f' ? 2 : i + (dx ? 9 : 2)); Y.push(y + th / 2); y += th; }); return { Y: Y, y: y };
  }
  var a = lato(E, XL, XC, false), b = lato(U, XD, XR, true); geo.a = { x: XL, y: a.y, k: k, yf: y0 + (cop ? 0 : k * val(E[0])) };
  x.fillStyle = '#0e142c'; S.tondo(XC, yC, XD - XC, hC, 14); x.fill(); x.fillStyle = gr0; x.fill(); x.lineWidth = 2; x.strokeStyle = 'rgba(159,180,255,.4)'; x.stroke();
  var arde = A.m * A.arso / st.m0, hF = (l ? 210 : 168) * Math.min(1.15, 0.45 + 0.55 * arde), yF = yC + hC - (l ? 34 : 28); x.fillStyle = '#8b98c4'; S.tondo(cx - 20, yF, 40, 10, 4); x.fill(); x.fillStyle = '#5a6694'; x.fillRect(cx - 7, yF + 10, 14, l ? 14 : 10);
  if (cop) { S.scrivi('?', cx, yC + hC * 0.6, { a: 'center', d: l ? 84 : 60, p: 700, c: CG }); } else if (A.arso > 0.01) fiamma(cx, yF, l ? 92 : 66, hF, blu, 1 - A.arso); else S.scrivi('spenta', cx, yF - 20, { a: 'center', d: 16, c: C0.mu });
  if (!cop) { var T1 = A.arso > 0.9995 ? 'brucia tutto' : 'brucia ' + (l ? 'solo ' : '') + il(perc(A.arso)); S.scrivi(T1, cx, yC + 26, entra(T1, XD - XC - 12, { a: 'center', d: l ? 17 : 14.5, p: 700, c: blu ? '#bcd8ff' : '#ffc48a' })); }
  /* nomi e quantità accanto alle strisce, senza coprirsi */
  function nomi(B0, R, X, al, XB) { var d = l ? 24 : 34, Y = sparpaglia(R.Y.slice(), d, y0 + (l ? 4 : 6), l ? 384 : 340); B0.forEach(function (w, i) { var n = w[0] === 'f' ? fig(q.f) : w[0] === 'aria' ? (st.base === 'puro' ? 'O_{2} puro' : 'aria') : w[0] === 'fumi' ? 'fumi' : fig(w[0]), v = cop ? '?' : quanto(val(w)), y = Y[i]; if (l) { var wn = S.largo(n + '  ', { d: 16.5, p: 700 }), wv = S.largo(v, { d: 15.5, p: 600 }), dd = Math.min(1, 140 / (wn + wv)), X0 = al === 'right' ? X - (wn + wv) * dd : X; S.scrivi(n, X0, y + 6, { d: 16.5 * dd, p: 700 }); S.scrivi(v, X0 + wn * dd, y + 6, { d: 15.5 * dd, p: 600, c: cop ? CG : CH }); } else { S.scrivi(n, X, y - 1, entra(n, 70, { a: al, d: 14, p: 700 }, 11)); S.scrivi(v, X, y + 14, entra(v, 72, { a: al, d: 13, p: 600, c: cop ? CG : CH })); } if (Math.abs(y - R.Y[i]) > 5) S.riga(al === 'right' ? X + 2 : X - 2, y, XB, R.Y[i], 'rgba(159,180,255,.45)', 1); }); }
  nomi(E, a, l ? 150 : 72, 'right', XL); nomi(U, b, l ? 670 : 348, undefined, XR);
  if (cop) { S.scrivi(l ? 'Fai il conto sul foglio: qui compare tutto dopo la risposta.' : 'I conti compaiono dopo la risposta.', l ? 410 : 210, l ? 428 : 404, { a: 'center', d: l ? 16.5 : 14.5, p: 700, c: CG }); return; }
  /* totali: in grammi le due pile sono alte uguali */
  var g1 = u === 'g'; if (g1) S.riga(XL, a.y, XR, b.y, 'rgba(230,236,255,.5)', 1.4, [5, 4]); var ta = quanto(A.totE[u]), tb = quanto(A.totU[u]), yt = Math.max(a.y, b.y) + (l ? 22 : 24), pa = l ? 'entrano ' : '', pb = l ? 'escono ' : ''; S.scrivi(pa + ta, XC - (l ? 8 : 4), yt, entra(pa + ta, l ? 200 : 100, { a: 'right', d: l ? 16 : 13.5, p: 700 })); S.scrivi(pb + tb, XD + (l ? 8 : 4), yt, entra(pb + tb, l ? 200 : 100, { d: l ? 16 : 13.5, p: 700, c: g1 ? C1 : C0.tx }));
  /* che cosa sta succedendo */
  var e = A.ecc, T, c = CG; if (st.ignota) T = A.arso < 0.9995 ? 'Manca ossigeno: una parte del combustibile esce senza bruciare.' : A.ecc < 0.002 ? 'Giusta: non avanza niente.' : 'Brucia tutto, e nei fumi c’è ancora O_{2}.'; else if (Math.abs(e) < 0.002) { T = l ? (st.base === 'puro' ? 'O_{2} giusto: finiscono insieme, non avanza niente.' : 'Aria giusta: O_{2} e combustibile finiscono insieme.') : 'Quantità giusta: non avanza niente.'; c = C1; } else if (e > 0) T = (st.base === 'puro' ? 'O_{2}' : 'Aria') + ' in eccesso del ' + perc(e, e < 0.0995 ? 1 : 0) + (l ? ': brucia tutto, ma nei fumi resta O_{2}.' : ': resta O_{2} nei fumi.'); else T = (st.base === 'puro' ? 'O_{2} scarso' : 'Aria scarsa') + ', manca ' + il(perc(-e, -e < 0.0995 ? 1 : 0)) + (l ? ': una parte del combustibile esce senza bruciare.' : '.'); T = T.replace('del 8', 'dell’8').replace('del 11%', 'dell’11%').replace('del 1%', 'dell’1%').replace('del 1,', 'dell’1,').replace('del 11,', 'dell’11,'); S.scrivi(T, l ? 410 : 210, l ? 430 : 404, entra(T, l ? 780 : 408, { a: 'center', d: l ? 16.5 : 14.5, p: 700, c: e < -0.002 ? CO : c }));
 }

 /* ----- miscela di due combustibili: da dove vengono CO₂ e H₂O ----- */
 function figMix(S) {
  var l = !S.stretta, x = S.x, c = st.c, a = comb(c.a), b = comb(c.b), X = st.x, R = miscela(c.a, c.b, X), cop = st.cop, x0 = l ? 122 : 12, w = l ? 676 : 396, CA = SER[0], CB = SER[1], fa = fig(c.a), fb = fig(c.b), y1 = l ? 60 : 50, h1 = l ? 46 : 38, i;
  S.scrivi(cop ? 'Quanto ' + fa + ' c’era nella miscela?' : l ? '1 mol di miscela' : '1 mol di miscela: ' + fa + ' e ' + fb, l ? 410 : 210, l ? 28 : 20, { a: 'center', d: l ? 19 : 16, p: 700 }); geo.x = { x0: x0, w: w, y: y1 + h1 / 2 };
  function seg(X0, Y, ww, hh, col, T, d) { if (ww < 0.8) return; x.fillStyle = col; S.tondo(X0, Y, ww, hh, Math.min(5, ww / 2)); x.fill(); if (T && S.largo(T, { d: d, p: 700 }) < ww - 8) S.scrivi(T, X0 + ww / 2, Y + hh / 2 + d * 0.35, { a: 'center', d: d, p: 700, c: INK }); } function vuoto(X0, Y, ww, hh, T) { x.save(); x.setLineDash([5, 4]); x.strokeStyle = 'rgba(159,180,255,.6)'; x.lineWidth = 1.6; S.tondo(X0, Y, ww, hh, 5); x.stroke(); x.restore(); S.scrivi(T, X0 + ww / 2, Y + hh / 2 + 7, { a: 'center', d: 20, p: 700, c: CG }); }
  if (l) S.scrivi('prima', 14, y1 + h1 / 2 + 6, { d: 16, p: 600, c: CH });
  if (cop) vuoto(x0, y1, w, h1, '?'); else {
   var wa = w * X; seg(x0, y1, wa - 1, h1, O.rgba(O.parti(CA), 0.55)); seg(x0 + wa + 1, y1, w - wa - 1, h1, O.rgba(O.parti(CB), 0.55));
   [[c.a, x0, wa, 1], [c.b, x0 + wa, w - wa, 2]].forEach(function (z) { var m = Mol.misura(z[0]), r = Math.min(l ? 7 : 5.4, (h1 - 6) / 2 / m[1]), p = 2 * m[0] * r + (l ? 12 : 8), n = Math.floor((z[2] - 6) / p); for (i = 0; i < n; i++) Mol.unita(S, z[0], z[1] + z[2] * (i + 0.5) / n, y1 + h1 / 2, r); });
   var ta = fa + '  ' + n3(X) + ' mol', tb = fb + '  ' + n3(1 - X) + ' mol', yt = y1 + h1 + (l ? 20 : 18); S.scrivi(ta, x0, yt, { d: l ? 16 : 14, p: 700, c: C0.tx }); S.scrivi(tb, x0 + w, yt, { a: 'right', d: l ? 16 : 14, p: 700, c: C0.tx });
  }
  /* dopo: una riga per la CO₂, una per l'acqua, con la stessa scala */
  var y2 = l ? 172 : 158, h2 = l ? 40 : 36, dy = l ? 56 : 58, mx = Math.max(a.H2O, b.H2O, a.CO2, b.CO2), sx = (l ? 560 : 300) / mx, X2 = l ? 122 : 58; if (l) { S.scrivi('dopo', 14, y2 - 12, { d: 16, p: 600, c: CH }); } S.scrivi(l ? 'brucia tutta: ogni C dà una CO_{2}, ogni 2 H danno una H_{2}O' : 'ogni C dà CO_{2}, ogni 2 H danno H_{2}O', l ? 122 : 12, y2 - 12, { d: l ? 14.5 : 13.5, c: C0.mu });
  [['CO2', R.C, a.CO2, b.CO2, R.CO2], ['H2O', R.W, a.H2O, b.H2O, R.H2O]].forEach(function (z, i) {
   var Y = y2 + i * dy; if (l) { Mol.unita(S, z[0], 38, Y + h2 / 2, 9); S.scrivi(fig(z[0]), 66, Y + h2 / 2 + 6, { d: 17, p: 700 }); } else S.scrivi(fig(z[0]), 8, Y + h2 / 2 + 5, { d: 15, p: 700 }); if (cop) { vuoto(X2, Y, sx * mx * (i ? 1 : 0.62), h2, '?'); return; }
   var wa = sx * z[1][0], wb = sx * z[1][1], d = l ? 14.5 : 13; seg(X2, Y, wa - (wa > 2 ? 1 : 0), h2, CA, n3(X, 2) + ' · ' + dec(z[2]), d); seg(X2 + wa, Y, wb, h2, CB, n3(1 - X, 2) + ' · ' + dec(z[3]), d); S.scrivi(n3(z[4]) + (l ? ' mol' : ''), X2 + wa + wb + 8, Y + h2 / 2 + 6, { d: l ? 17 : 14, p: 700 });
  });
  /* il rapporto sta sempre tra quelli dei due combustibili da soli */
  var ra = a.CO2 / a.H2O, rb = b.CO2 / b.H2O, y3 = l ? 366 : 344, xs = l ? 150 : 40, ws = l ? 520 : 340, lo = Math.min(ra, rb), hi = Math.max(ra, rb), px = function (r) { return xs + ws * (r - lo) / (hi - lo); }, su = c.r && Math.abs(R.r - c.r) < 0.0012; if (cop) { S.scrivi('CO_{2} / H_{2}O = ' + dec(Math.round(c.r * 1e4) / 1e4), l ? 410 : 210, y3 - 26, { a: 'center', d: l ? 22 : 18, p: 700, c: CG }); }
  else { var F = [['CO_{2} / H_{2}O = ' + n3(R.CO2) + ' / ' + n3(R.H2O) + ' = ', C0.tx], [n3(R.r), su ? C1 : CG]]; pezzi(F, l ? 410 : 210, y3 - (l ? 48 : 46), l ? 780 : 408, l ? 21 : 17); }
  S.riga(xs, y3, xs + ws, y3, 'rgba(159,180,255,.55)', 4); [[lo, ra < rb ? fa : fb], [hi, ra < rb ? fb : fa]].forEach(function (z, i) { var X4 = px(z[0]); S.riga(X4, y3 - 8, X4, y3 + 8, CH, 2.5); S.scrivi((l ? 'solo ' : '') + z[1] + ' ' + n3(z[0]), i ? X4 + (l ? 60 : 36) : X4 - (l ? 60 : 36), y3 + 27, { a: i ? 'right' : undefined, d: l ? 15 : 13.5, p: 600, c: CH }); });
  if (!cop) { if (c.r) { var pt = px(c.r); S.riga(pt, y3 - 17, pt, y3 + 12, C1, 3); x.fillStyle = C1; x.beginPath(); x.moveTo(pt, y3 - 25); x.lineTo(pt + 13, y3 - 20); x.lineTo(pt, y3 - 15); x.fill(); var des = pt > (l ? 640 : 280); S.scrivi('compito ' + n3(c.r), pt + (des ? -8 : 18), y3 - (l ? 15 : 14), { a: des ? 'right' : undefined, d: l ? 14.5 : 13.5, p: 700, c: C1, o: SCURO, w: 4 }); } var pr = px(R.r); x.fillStyle = '#fff'; x.beginPath(); x.arc(pr, y3, l ? 8 : 7, 0, 7); x.fill(); x.strokeStyle = SCURO; x.lineWidth = 2; x.stroke(); }
  var T, ct = CG; if (cop) T = l ? 'Scrivi CO_{2} e H_{2}O in funzione di x, poi fai il rapporto.' : 'Scrivi CO_{2} e H_{2}O in funzione di x.'; else if (!c.r) T = l ? 'Sposta il confine: il rapporto resta sempre tra i due valori estremi.' : 'Sposta il confine e guarda il rapporto.'; else if (su) { T = 'È la miscela del compito: x(' + fa + ') = ' + n3(X) + (c.mg ? ', cioè ' + perc(X * M12(c.a) / (X * M12(c.a) + (1 - X) * M12(c.b)), 1) + ' in massa.' : '.'); ct = C1; } else T = (l ? 'Il compito vuole ' + n3(c.r) + ': ' : 'Serve ' + n3(c.r) + ': ') + 'ci vuole più ' + ((R.r < c.r) === (ra < rb) ? fb : fa) + '.'; S.scrivi(T, l ? 410 : 210, l ? 430 : 416, entra(T, l ? 780 : 408, { a: 'center', d: l ? 16.5 : 14.5, p: 700, c: ct }));
 }

 S = L.scena({ nome: 'Combustioni e aria', file: 'combustione', larga: [820, 440], stretta: [420, 430], riserva: 78, animata: true, quota: 0.5, disegna: disegna,
  passo: function (dt) { st.t += dt; },
  descrivi: function () {
   if (st.cop) return 'Risposta coperta: rispondi alla domanda.'; var q = st.q, A;
   if (st.e === 'conta') { A = assegna(q, st.nF, st.n); return (st.nF > 1 ? st.nF + ' molecole di ' : 'Una molecola di ') + q.nome + ', ' + B(q.f) + ', smontata: ' + A.C + ' C e ' + 2 * A.W + ' H. O₂ presi: ' + st.n + '. ' + (A.manca > 0 ? 'Ancora senza ossigeno: ' + (A.C - A.CO2) + ' C e ' + 2 * (A.W - A.H2O) + ' H.' : 'Tutti gli atomi hanno il loro ossigeno: ne servono ' + dec(A.serve) + '.' + (A.avanza ? ' Avanzano ' + dec(A.avanza) + ' O₂.' : '')); }
   if (st.e === 'miscela') { var R = miscela(st.c.a, st.c.b, st.x); return '1 mol di miscela: ' + n3(st.x) + ' di ' + B(st.c.a) + ' e ' + n3(1 - st.x) + ' di ' + B(st.c.b) + '. Bruciando dà ' + n3(R.CO2) + ' mol di CO₂ e ' + n3(R.H2O) + ' mol di H₂O, rapporto ' + n3(R.r) + '.' + (st.c.r ? ' Il compito vuole ' + n3(st.c.r) + '.' : ''); }
   A = adesso(); function el0(a) { return GAS.filter(function (k) { return a.g[k] > 1e-9; }).map(function (k) { return B(k === 'f' ? q.f : k) + ' ' + quanto(a[st.un][k]); }).join(', '); } return 'Bruciatore. Entrano: ' + el0(A.entra) + '. Escono: ' + el0(A.esce) + '. ' + (st.ignota ? '' : Math.abs(A.ecc) < 0.002 ? 'Aria giusta.' : A.ecc > 0 ? 'Aria in eccesso: ' + perc(A.ecc, 1) + '.' : 'Aria scarsa: ne manca ' + il(perc(-A.ecc, 1)) + '.');
  },
  maniglie: function () {
   if (st.cop) return []; var l = !S.stretta;
   if (st.e === 'conta') { if (st.sm < 1 || st.fz.n) return []; var tk = geo.tk; if (!tk) return []; var P = st.presa || tk; return [{ id: 'o2', nome: 'O₂ da portare sugli atomi', x: P[0], y: P[1], r: l ? 24 : 20, segno: 0, cursore: 'grab', inizio: function () { S.scivola(); st.on = st.n; st.presa = [tk[0], tk[1]]; }, muovi: function (X, Y) { st.presa = [X, Y]; S.ridisegna(); }, fine: function () { var p = st.presa, via = p && (l ? p[0] > 256 : p[1] > 128); st.presa = null; if (via) mettiO(st.n + 1, p); else S.ridisegna(); }, passo: function (dx, dy, b) { mettiO(st.n + (dx - dy) * (b ? 5 : 1)); }, valore: function () { return st.n + ' presi'; } }]; }
   if (st.e === 'miscela') { if (!geo.x) return []; var z = geo.x; return [{ id: 'x', nome: 'Confine tra ' + B(st.c.a) + ' e ' + B(st.c.b), x: z.x0 + z.w * st.x, y: z.y, r: l ? 12 : 10, verso: 'x', cursore: 'ew-resize', muovi: function (X) { mettiX((X - z.x0) / z.w); }, passo: function (dx, dy, b) { mettiX(st.x + (dx - dy) * (b ? 0.05 : 0.005)); }, valore: function () { return 'x di ' + B(st.c.a) + ' ' + n3(st.x); } }]; }
   var a = geo.a, H = []; if (!a) return []; if (!st.fz.aria) H.push({ id: 'aria', nome: st.base === 'puro' ? 'O₂ che entra' : 'Aria che entra', x: a.x + (l ? 26 : 16), y: a.y, r: l ? 11 : 10, verso: 'y', cursore: 'ns-resize', muovi: function (X, Y, dx, dy) { var u = brucia(st.q, st.m, 0, st.base); mettiA(st.mA + dy / a.k * (st.un === 'g' ? 1 : u.serveAg / u.serveA)); }, passo: function (dx, dy, b) { mettiA(st.mA + (dx - dy) * passoA() * (b ? 10 : 1)); }, valore: function () { return gr(st.mA); } });
   if (!st.fz.m) H.push({ id: 'f', nome: 'Massa di ' + B(st.q.f), x: a.x + (l ? 126 : 54), y: a.yf, r: l ? 10 : 9, segno: l ? 9 : 8, verso: 'y', cursore: 'ns-resize', muovi: function (X, Y, dx, dy) { mettiM(st.m + dy / a.k * (st.un === 'g' ? 1 : st.q.M)); }, passo: function (dx, dy, b) { mettiM(st.m + (dx - dy) * passoM() * (b ? 10 : 1)); }, valore: function () { return gr(st.m); } }); return H;
  } });
 Bn.sx.appendChild(S.el);
 var R1 = L.letture('abcd'.split('').map(function (k) { return { id: k, nome: k }; })); Bn.sx.appendChild(R1.el);
 G = L.grafico({ nome: 'grafico delle combustioni', alto: 214, x: { nome: 'x', min: 0, max: 1 }, y: { nome: 'y' }, serie: [], onx: function (v) { if (st.cop) return; if (st.e === 'aria' && !st.fz.aria) mettiA((1 + v / 100) * brucia(st.q, st.m, 0, st.base).serveAg); else if (st.e === 'miscela') mettiX(v); } }); Bn.sx.appendChild(G.el);
 function passoM() { return st.m0 >= 100 ? 1 : 0.1; } function passoA() { return Math.pow(10, Math.floor(Math.log10(maxA())) - 2); } function maxA() { return 1.6 * brucia(st.q, st.m0, 0, st.base).serveAg; }
 function grafico() {
  var si = st.e !== 'conta' && !st.cop && !st.ignota; G.el.style.display = si ? '' : 'none'; if (!si) return;
  if (st.e === 'miscela') { var c = st.c, a = comb(c.a), b = comb(c.b), ra = a.CO2 / a.H2O, rb = b.CO2 / b.H2O, lo = Math.min(ra, rb), hi = Math.max(ra, rb), p = (hi - lo) * 0.22, se = [{ id: 'r', nome: 'rapporto CO₂ / H₂O della miscela', breve: 'CO₂ / H₂O', colore: SER[0], f: function (x) { return miscela(c.a, c.b, x).r; } }]; if (c.r) se.push({ id: 't', nome: 'rapporto del compito', breve: 'compito', colore: C1, tratto: [5, 4], f: function () { return c.r; } });
   G.metti({ titolo: 'Rapporto CO₂ / H₂O al variare della miscela', nome: 'Rapporto tra CO₂ e H₂O al variare della frazione molare di ' + B(c.a), x: { nome: 'x(' + B(c.a) + ')', min: 0, max: 1 }, y: { nome: 'CO₂ / H₂O', min: Math.max(0, lo - p), max: hi + p }, serie: se, segni: [], fasce: [], punti: [{ x: st.x, y: miscela(c.a, c.b, st.x).r, nome: 'adesso', colore: '#fff' }] }); return; }
  var q = st.q, A = adesso(), F = function (k) { return function (v) { return 100 * brucia(q, st.m, v / 100, st.base).fumi[k]; }; }, k1 = q.CO2 ? 'CO2' : 'H2O', serie = [{ id: 'p', nome: B(k1), breve: B(k1), colore: TINTA[k1], f: F(k1) }, { id: 'o', nome: 'O₂ che avanza', breve: 'O₂', colore: TINTA.O2, f: F('O2') }, { id: 'i', nome: B(q.f) + ' senza bruciare', breve: B(q.f), colore: TINTA.f, tratto: [5, 4], f: F('f') }], cima = Math.max(F(k1)(0), F('O2')(100), F('f')(-50)), v = L.limita(A.ecc * 100, -50, 100);
  G.metti({ titolo: 'Che cosa c’è nei fumi (in volume, con l’acqua ancora vapore)', nome: 'Percentuale in volume dei gas nei fumi al variare dell’eccesso d’aria', x: { nome: st.base === 'puro' ? 'eccesso di O₂' : 'eccesso d’aria', unita: '%', min: -50, max: 100 }, y: { nome: 'nei fumi', unita: '%', min: 0, max: cima * 1.5, daZero: true }, serie: serie, segni: [{ x: 0, nome: 'quantità giusta', colore: '#cdd7f6' }], fasce: [], punti: [{ x: v, y: F(k1)(v), nome: 'adesso', colore: '#fff' }] });
 }
 function letture() {
  var c = st.cop, V, q = st.q, A;
  if (st.e === 'conta') { A = assegna(q, st.nF, st.n); V = [['O₂ presi', c ? null : String(st.n), ''], ['C senza ossigeno', c ? null : String(A.C - A.CO2), ''], ['H senza ossigeno', c ? null : String(2 * (A.W - A.H2O)), ''], ['O₂ per ogni ' + (q.y || c ? 'molecola' : 'atomo'), c || A.manca > 0 ? null : dec(q.O2), '']]; }
  else if (st.e === 'miscela') { var R = miscela(st.c.a, st.c.b, st.x), mg = st.c.mg, xm = mg ? st.x * M12(st.c.a) / (st.x * M12(st.c.a) + (1 - st.x) * M12(st.c.b)) : R.xm; V = [['CO₂ / H₂O', c ? null : n3(R.r), ''], ['x(' + B(st.c.a) + ')', c ? null : n3(st.x), ''], [B(st.c.a) + ' in massa', c ? null : perc(xm, 1).slice(0, -1), '%'], ['O₂ per 1 mol', c ? null : n3(R.O2), 'mol']]; }
  else { A = adesso(); var v = st.base === 'vol' && st.un === 'g', f = function (n, m) { return (st.un === 'n' ? n3(n) + ' mol' : v ? vol(litri(n, st.T)) : gr(m)).split(' '); }, a = f(A.serveA, A.serveAg), b = f(A.aria, A.ariaG), ig = c || st.ignota, N = st.base === 'puro' ? 'O₂' : 'Aria', Z = v ? ' (' + st.T + ' °C)' : ''; V = [[N + ' che serve' + Z, ig ? null : a[0], a[1]], [N + ' che entra' + Z, c ? null : b[0], b[1]], ['Eccesso', ig ? null : (A.ecc > 0.0005 ? '+' : '') + perc(Math.abs(A.ecc) < 0.0005 ? 0 : A.ecc, 1).slice(0, -1), '%'], ['Bruciato', ig ? null : perc(A.arso, A.arso > 0.9995 ? 0 : 1).slice(0, -1), '%']]; }
  'abcd'.split('').forEach(function (k, i) { R1.nome(k, V[i][0]); R1.metti(k, V[i][1], '', c ? '' : V[i][2]); });
 }
 var metodoEl = h('div');
 function aggiorna() { letture(); grafico(); if (!st.cop && !st.fz.metodo) L.passi(metodoEl, st.e === 'conta' ? metodoConta(st.q) : st.e === 'aria' ? metodoAria(st.q, st.m, adesso().ecc, st.base, st.T) : metodoMix(st.c, st.c.r || +miscela(st.c.a, st.c.b, st.x).r.toFixed(4))); S.ridisegna(); }

 /* ----- comandi ----- */
 function maxO() { return Math.ceil(st.nF * st.q.O2) + 5; }
 function mettiO(n, da) { n = L.limita(Math.round(n), 0, maxO()); var a = st.on; st.presa = null; if (n === st.n && a === n) return; st.n = n; if (cur.o) cur.o.metti(n); if (st.sm < 1) st.sm = 1; if (n > a) { st.da = da || null; S.scivola(Math.min(3600, 460 + 170 * (n - a)), function (f) { st.on = a + (n - a) * f; if (st.on > a + 0.98) st.da = null; }, function () { st.on = n; st.da = null; aggiorna(); }); } else { S.scivola(); st.on = n; st.da = null; } aggiorna(); }
 function smonta(poi) { S.scivola(); st.n = st.on = 0; st.sm = 0; if (cur.o) cur.o.metti(0); aggiorna(); S.scivola(1100, function (f) { st.sm = f; }, function () { st.sm = 1; aggiorna(); if (poi) poi(); }); }
 function mettiF(n) { S.scivola(); st.nF = n; if (cur.f) cur.f.metti(n); smonta(); if (cur.o) comandi(); }
 function mettiA(v) { st.mA = L.limita(v, 0.02 * maxA() / 1.6, maxA()); if (cur.a) cur.a.metti(+st.mA.toPrecision(4)); S.tocca(); aggiorna(); }
 function mettiM(v) { var a = st.fz.aria ? st.mA : st.mA; st.m = L.limita(v, 0.05 * st.m0, 2 * st.m0); st.mA = a; if (cur.m) cur.m.metti(+st.m.toPrecision(4)); S.tocca(); aggiorna(); }
 function mettiX(v) { st.x = L.limita(v, 0, 1); if (cur.x) cur.x.metti(+st.x.toFixed(3)); aggiorna(); }
 function portaA(v) { var a = st.mA; S.scivola(900, function (f) { mettiA(a + (v - a) * f); }, function () { mettiA(v); }); }
 function portaX(v) { var a = st.x; S.scivola(900, function (f) { mettiX(a + (v - a) * f); }, function () { mettiX(v); }); }
 var boxC = h('div', { style: 'display:contents' }), pE = L.scelta({ nome: 'Che cosa fai', riga: true, opzioni: [['conta', 'Conta l’O₂'], ['aria', 'Aria e fumi'], ['miscela', 'Miscele']], val: 'conta', onch: function (e) { vai(e, {}); } });
 function vai(e, o) {
  S.scivola(); st.e = e; pE.metti(e); geo = {}; st.presa = st.da = null; S.animabile(e === 'aria' && !st.cop);
  if (e === 'conta') { st.q = o.q || comb('C3H8'); st.nF = o.nF || 1; st.n = st.on = o.n || 0; st.sm = 1; }
  else if (e === 'aria') { var c = o.c ? caso(o.c) : o.q ? null : CASI[0]; st.q = o.q || comb(c ? c.f : 'C8H18'); st.m = st.m0 = o.m || (c ? c.m : 100); st.base = o.base || (c ? c.base : 'mas'); st.un = o.un || 'g'; st.T = o.T === undefined ? 20 : o.T; st.id = c ? c.id : ''; st.mA = o.mA || (1 + (o.ecc || 0)) * brucia(st.q, st.m, 0, st.base).serveAg; }
  else { st.c = o.c || MIX[0]; st.x = o.x === undefined ? st.c.x0 : o.x; }
  comandi(); aggiorna();
 }
 function gruppi(L0, voce) { return [['gas', 'Gas'], ['liquido', 'Liquidi'], ['solido', 'Solidi']].map(function (s) { return { gruppo: s[1], opzioni: L0.filter(function (w) { return comb(w.f).stato === s[0]; }).map(voce) }; }).filter(function (w) { return w.opzioni.length; }); }
 function nomeC(w) { var q = comb(w.f); return q.nome + ' ' + B(q.f); }
 function comandi() {
  boxC.innerHTML = ''; cur = {}; var f = st.fz, A = [], q = st.q; if (!f.exp) A.push(pE.el);
  if (st.e === 'conta') {
   if (!f.q) A.push(L.menu({ nome: 'Combustibile', opzioni: gruppi(COMB, function (w) { return [w.f, nomeC(w)]; }), val: q.f, onch: function (v) { vai('conta', { q: comb(v) }); smonta(); } }).el);
   if (!f.nF) { cur.f = L.contatore({ nome: q.y ? 'Molecole di ' + B(q.f) : 'Atomi di C', val: st.nF, min: 1, max: 2, testo: String, onch: mettiF }); A.push(cur.f.el); }
   cur.o = L.contatore({ nome: 'O₂ presi dalla bombola', val: st.n, min: 0, max: maxO(), testo: String, onch: function (v) { mettiO(v); } }); A.push(cur.o.el);
   if (!f.auto) A.push(h('div', { class: 'lb-riga' }, [L.pulsante('Riempi tutto', function () { mettiO(Math.ceil(st.nF * st.q.O2 - 1e-9)); }, { classe: 'pri' }), L.pulsante('Rismonta', function () { smonta(); })]));
  } else if (st.e === 'aria') {
   if (!f.q) A.push(L.menu({ nome: 'Combustibile e dati', opzioni: gruppi(CASI, function (w) { return [w.id, nomeC(w) + ', ' + gr(w.m) + (w.da ? '  (' + w.da + ')' : '')]; }), val: st.id, onch: function (v) { vai('aria', { c: v }); } }).el);
   if (!f.base) A.push(L.scelta({ nome: 'Che cosa mandi', opzioni: [['vol', 'aria, 21% in volume'], ['mas', 'aria, 23,2% in massa'], ['puro', 'O₂ puro']], val: st.base, onch: function (v) { var e = adesso().ecc; st.base = v; st.mA = (1 + e) * brucia(st.q, st.m, 0, v).serveAg; comandi(); aggiorna(); } }).el);
   if (!f.m) { cur.m = L.cursore({ nome: 'Massa di ' + B(q.f), unita: 'g', numero: true, min: +(0.05 * st.m0).toPrecision(2), max: 2 * st.m0, passo: passoM(), val: +st.m.toPrecision(4), testo: n3, onch: mettiM }); A.push(cur.m.el); }
   if (!f.aria) { cur.a = L.cursore({ nome: st.base === 'puro' ? 'O₂ che entra' : 'Aria che entra', unita: 'g', numero: true, min: +(0.0125 * maxA()).toPrecision(2), max: +maxA().toPrecision(3), passo: passoA(), val: +st.mA.toPrecision(4), testo: function (v) { return n3(v, 4); }, onch: mettiA }); A.push(cur.a.el); }
   if (!f.auto) A.push(h('div', { class: 'lb-riga' }, [L.pulsante('Quantità giusta', function () { portaA(brucia(st.q, st.m, 0, st.base).serveAg); }, { classe: 'pri' }), L.pulsante('+' + perc(ECC[q.stato]) + ' (' + { gas: 'gas', liquido: 'liquidi', solido: 'solidi' }[q.stato] + ')', function () { portaA((1 + ECC[st.q.stato]) * brucia(st.q, st.m, 0, st.base).serveAg); }, { titolo: 'Eccesso d’aria consigliato per i combustibili di questo tipo (slide 9, p. 46)' }), L.pulsante('−20%', function () { portaA(0.8 * brucia(st.q, st.m, 0, st.base).serveAg); })]));
   if (!f.un) A.push(L.scelta({ nome: 'Strisce larghe quanto', opzioni: [['g', 'la massa'], ['n', 'le moli']], val: st.un, onch: function (v) { st.un = v; aggiorna(); } }).el);
  } else {
   if (!f.q) A.push(L.menu({ nome: 'Miscela', opzioni: MIX.map(function (w) { return [w.id, B(w.a) + ' e ' + B(w.b) + (w.da ? '  (' + w.da + ')' : '')]; }), val: st.c.id, onch: function (v) { vai('miscela', { c: mix(v) }); } }).el);
   cur.x = L.cursore({ nome: 'Frazione molare di ' + B(st.c.a), numero: true, min: 0, max: 1, passo: 0.001, val: +st.x.toFixed(3), testo: n3, onch: mettiX }); A.push(cur.x.el);
   if (!f.auto && st.c.r) A.push(h('div', { class: 'lb-riga' }, [L.pulsante('Vai alla miscela del compito', function () { portaX(xDa(st.c.a, st.c.b, st.c.r)); }, { classe: 'pri' })]));
  }
  if (A.length) boxC.appendChild(L.gruppo(null, A)); if (f.metodo) return; boxC.appendChild(L.gruppo('Come si fa nel compito', [metodoEl]));
  boxC.appendChild(L.gruppo('Come leggere la figura', [h('p', { class: 'lb-nt', html: st.e === 'conta' ? 'A sinistra la molecola intera, a destra gli stessi atomi già divisi: ogni <b>C</b> aspetta due O, ogni <b>coppia di H</b> ne aspetta uno. Un O₂ sistema un C, oppure quattro H. Se nella molecola c’è già ossigeno, alcune H₂O sono complete da subito (sfondo azzurro).' : st.e === 'aria' ? 'Ogni striscia è larga quanto la <b>massa</b> che passa: le due pile hanno sempre la stessa altezza, perché la massa si conserva. Con le <b>moli</b> no: le molecole cambiano numero. L’azoto entra ed esce uguale. Se l’aria manca, qui il combustibile in più esce com’è; nella realtà si formano anche CO e fuliggine. Il colore della fiamma è indicativo.' : 'In alto 1 mol di miscela, sotto quello che produce: blu la parte che viene da ' + B(st.c.a) + ', arancio quella che viene da ' + B(st.c.b) + '. Il rapporto tra CO₂ e H₂O sta sempre tra quelli dei due combustibili da soli: se il numero del compito fosse fuori, ci sarebbe un errore.' })], { chiuso: true }));
 }

 /* ----- modi ----- */
 function prepara(e, o, f) { return function () { st.fz = f; st.ignota = f.ignota || 0; f.exp = 1; f.metodo = 1; vai(e, o); if (e === 'conta') smonta(); }; }
 var OT = brucia(comb('C8H18'), 100, 0, 'mas').serveAg, ME = 1.04 * brucia(comb('CH4'), 480, 0, 'vol').serveAg, OT2 = 1200 / OT * 100, XC = xDa('CH4', 'C2H6', 0.645), XP = xDa('C5H12', 'C8H18', 11.8 / 13.8);
 function contaOk(n, si) { return function () { var A = assegna(st.q, st.nF, st.n), ok = A.ok && st.nF === n; return { ok: ok, testo: ok ? si : A.ok ? 'I conti tornano, ma i coefficienti non sono interi.' : A.manca > 0 ? 'Ci sono ancora atomi senza ossigeno.' : 'Avanza ' + (A.avanza === 0.5 ? 'mezza O₂' : dec(A.avanza) + ' O₂') + '.' }; }; }
 var SFIDE = [
  { nome: 'Né uno di più né uno di meno', testo: 'Dai al <b>propano</b> l’O₂ esatto per bruciare tutto (quesito 3.20).', prepara: prepara('conta', { q: comb('C3H8') }, { q: 1, nF: 1, auto: 1, conti: 1 }), verifica: contaOk(1, '3 per i C e 2 per gli 8 H.'), aiuto: 'Un O₂ per ogni C e uno ogni 4 H.', mostra: function () { mettiO(5); }, spiega: '3 + 8/4 = 5: C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O.' },
  { nome: 'Ossigeno già in casa', testo: 'L’<b>etanolo</b> ha già un O nella molecola. Quanti O₂ gli servono?', prepara: prepara('conta', { q: comb('C2H5OH') }, { q: 1, nF: 1, auto: 1, conti: 1 }), verifica: contaOk(1, '3, non 3,5.'), aiuto: 'Una delle tre H₂O ha già il suo O.', mostra: function () { mettiO(3); }, spiega: '2 + 6/4 − 1/2 = 3: C₂H₅OH + 3 O₂ → 2 CO₂ + 3 H₂O.' },
  { nome: 'Senza mezze molecole', testo: 'Brucia il <b>benzene</b> con i <b>coefficienti interi più piccoli</b> (slide 9, p. 50).', prepara: prepara('conta', { q: comb('C6H6') }, { q: 1, auto: 1, conti: 1 }), verifica: contaOk(2, '2 C₆H₆ e 15 O₂.'), aiuto: 'Per una molecola ne servono 7 e mezza: quante molecole di benzene devi prendere?', mostra: function () { S.scivola(); st.nF = 2; comandi(); st.n = st.on = 0; mettiO(15); }, spiega: '2 C₆H₆ + 15 O₂ → 12 CO₂ + 6 H₂O. Con una molecola sola sarebbe 15/2.' },
  { nome: 'Cento grammi di ottano', testo: 'Manda l’aria che basta per bruciare tutti i <b>100 g di ottano</b> senza avanzi (problema 3.11: O₂ è il 23,2% in massa). Tolleranza 1%.', prepara: prepara('aria', { c: 'P3.11', mA: 1000 }, { q: 1, m: 1, base: 1, un: 1, auto: 1, ignota: 1 }), verifica: function () { var e = adesso().ecc, ok = Math.abs(e) < 0.01; return { ok: ok, testo: ok ? 'Circa 1,51 kg di aria.' : e < 0 ? 'Non basta: esce ottano senza bruciare.' : 'Troppa: nei fumi c’è ancora O₂.' }; }, aiuto: '0,875 mol di ottano vogliono 12,5 volte tanto O₂, poi si divide per 0,232.', mostra: function () { portaA(OT); }, spiega: '0,8754 · 12,5 = 10,94 mol di O₂, 350 g; 350/0,232 = 1509 g di aria.' },
  { nome: 'Il 4% in più', testo: 'Per <b>480 g di metano</b> manda l’aria con un <b>eccesso del 4%</b> (slide 9, esercizio 4). Tolleranza 1%.', prepara: prepara('aria', { c: 'es3', mA: 6000 }, { q: 1, m: 1, base: 1, un: 1, auto: 1, ignota: 1 }), verifica: function () { var e = adesso().ecc, ok = Math.abs(e - 0.04) < 0.0104; return { ok: ok, testo: ok ? 'Circa 7,13 m³ a 20 °C e 1 atm.' : 'Così l’eccesso è ' + perc(e, 1) + '.' }; }, aiuto: 'Prima l’aria giusta: 29,9 mol di metano, 59,8 di O₂, diviso 0,21. Poi per 1,04.', mostra: function () { portaA(ME); }, spiega: '59,84/0,21 = 284,9 mol, per 1,04 = 296 mol: a 20 °C e 1 atm sono 7,13 m³.' },
  { nome: 'Poca aria: quanto ne brucia?', testo: 'Hai solo <b>1200 g di aria</b> (23,2% in massa di O₂). Metti la massa di <b>ottano</b> che brucia tutta senza lasciare O₂. Tolleranza 1%.', prepara: prepara('aria', { c: 'P3.11', mA: 1200 }, { q: 1, aria: 1, base: 1, un: 1, auto: 1, ignota: 1 }), verifica: function () { var e = adesso().ecc, ok = Math.abs(e) < 0.01; return { ok: ok, testo: ok ? 'Circa 79,5 g.' : e < 0 ? 'Troppo ottano: una parte non brucia.' : 'Puoi metterne di più: c’è ancora O₂.' }; }, aiuto: 'Grammi di O₂ nell’aria, poi moli, poi diviso 12,5.', mostra: function () { var a = st.m; S.scivola(900, function (f) { mettiM(a + (OT2 - a) * f); }, function () { mettiM(OT2); }); }, spiega: '1200 · 0,232 = 278 g di O₂, 8,70 mol; diviso 12,5 = 0,696 mol di ottano, 79,5 g.' },
  { nome: 'La miscela del compito', testo: 'Compito 08/02/2023: <b>CH₄ e C₂H₆</b> bruciano e la pressione di CO₂ è <b>0,645</b> volte quella dell’acqua. Trova la frazione molare di CH₄, con un errore al massimo di 0,01.', prepara: prepara('miscela', { c: { a: 'CH4', b: 'C2H6', x0: 0.6 } }, { q: 1, auto: 1 }), verifica: function () { var ok = Math.abs(st.x - XC) < 0.0101, r = miscela('CH4', 'C2H6', st.x).r; return { ok: ok, testo: ok ? 'x(CH₄) = 0,183.' : 'Così il rapporto è ' + n3(r) + '.' }; }, aiuto: 'CO₂ = 2 − x, H₂O = 3 − x.', mostra: function () { portaX(XC); }, spiega: '(2 − x)/(3 − x) = 0,645 dà x = (2 − 1,935)/(1 − 0,645) = 0,183.' },
  { nome: 'Pentano e ottano', testo: 'Slide 9, esercizio 2: una miscela di <b>C₅H₁₂ e C₈H₁₈</b> dà 519,2 mg di CO₂ e 248,4 mg di H₂O. Metti la composizione giusta, con un errore al massimo di 0,02 su x.', prepara: prepara('miscela', { c: { a: 'C5H12', b: 'C8H18', x0: 0.3, mg: [519.2, 248.4, 169.2] } }, { q: 1, auto: 1 }), verifica: function () { var ok = Math.abs(st.x - XP) < 0.0201; return { ok: ok, testo: ok ? '0,70 in moli, 59,6% in massa.' : 'Così il rapporto tra le moli è ' + n3(miscela('C5H12', 'C8H18', st.x).r) + '.' }; }, aiuto: 'Passa alle moli: 519,2/44 = 11,8 e 248,4/18 = 13,8. Il rapporto è 0,855.', mostra: function () { portaX(XP); }, spiega: '(8 − 3x)/(9 − 3x) = 0,855 dà x = 0,700. In massa 0,7 · 72 = 50,4 su 84,6, cioè 59,6%.' }
 ];
 var modi = L.guida(Bn, { esito: esito, domanda: domanda, sfide: SFIDE, prepara: function () { st.cop = false; st.fz = {}; st.tipo = ''; st.elenco = null; st.ignota = 0; }, esplora: function () { vai('conta', { q: comb('C3H8') }); smonta(); },
  copri: function (q) { st.cop = true; st.tipo = q.tipo; st.fz = { exp: 1, metodo: 1 }; st.elenco = q.elenco || null; vai(q.e, { q: q.q, m: q.m, base: q.base, ecc: q.ecc, T: q.T, un: q.un, c: q.c, x: 0.5 }); boxC.innerHTML = ''; S.ridisegna(); },
  scopri: function (q) { st.cop = false; st.elenco = null; S.animabile(q.e === 'aria'); if (q.e === 'conta') { st.nF = q.tipo === 'coef' ? q.q.k : 1; smonta(function () { mettiO(Math.ceil(st.nF * st.q.O2 - 1e-9)); }); } else if (q.e === 'miscela') { aggiorna(); portaX(q.x); } else { aggiorna(); S.tocca(); } } });
 Bn.dx.appendChild(boxC);
 if (dati === 'Q3.20') vai('conta', { q: comb('C3H8') }); else if (dati && caso(dati)) vai('aria', { c: dati }); else if (dati === 'es4') vai('aria', { c: 'es3', ecc: 0.04 }); else if (dati && mix(dati)) vai('miscela', { c: mix(dati) }); else vai('conta', { q: comb('C3H8') });
 return { S: S, st: st, B: Bn };
}
g.B3LAB = g.B3LAB || {}; g.B3LAB.combustione = { mount: mount, _core: { ECC: ECC, COMB: COMB, comb: comb, equaz: equaz, assegna: assegna, metodoConta: metodoConta, ARIA: ARIA, GAS: GAS, brucia: brucia, eccesso: eccesso, litri: litri, CASI: CASI, caso: caso, metodoAria: metodoAria, MIX: MIX, mix: mix, miscela: miscela, xDa: xDa, M12: M12, metodoMix: metodoMix, TIPI: TIPI, domanda: domanda } };
if (typeof module !== 'undefined') module.exports = g.B3LAB.combustione;
})(typeof window !== 'undefined' ? window : globalThis);
