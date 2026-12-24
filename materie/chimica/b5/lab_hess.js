/* Laboratorio delle entalpie di reazione (Blocco 5): legge di Hess, entalpie di formazione, ΔH a un'altra temperatura.
 *  - "somma": reazioni date come carte da invertire e moltiplicare finché la somma è quella cercata; il percorso si vede sui livelli di entalpia;
 *  - "forma": ΔH° = Σ n·ΔHf°(prodotti) − Σ n·ΔHf°(reagenti), con gli elementi a quota zero, e il calore per una massa data;
 *  - "altraT": Kirchhoff, ΔH°(T) = ΔH°(298,15) + (T − 298,15)·ΔCp.
 * Dati: slide 15 (tabella p. 29), appunti p. 189–193 e testi dei compiti; ogni problema usa i valori del suo testo. cp a 25 °C dalle tabelle comuni (Atkins).
 * B5LAB.entalpie = {mount(el, esito(ok, sotto), dati), _core}: parte senza DOM provata in tests/lab_hess_b5_test.js. */
(function (g) {
'use strict';
var L = g.Lab || (typeof require !== 'undefined' ? require('../../../js/lab/lab.js') : {}), num = L.num, dec = L.dec, TS = 298.15;

/* una reazione è {specie: coefficiente}, negativo per i reagenti */
var CO2 = { 'C': -1, 'O₂': -1, 'CO₂': 1 }, H2O = { 'H₂': -1, 'O₂': -0.5, 'H₂O(l)': 1 };
var PROBLEMI = [
 { id: 'slide 23', nome: 'Slide 23 · da carbonio a CO', u: 'kJ', ob: { 'C': -1, 'O₂': -0.5, 'CO': 1 }, r: [[CO2, -393.5], [{ 'CO': -1, 'O₂': -0.5, 'CO₂': 1 }, -283]], k: [1, -1], nota: 'Questa reazione non si può misurare da sola: si forma sempre anche un po’ di CO₂. Con Hess si ricava.' },
 { id: 'slide 22', nome: 'Slide 22 · ammoniaca, per una mole', u: 'kJ', ob: { 'N₂': -0.5, 'H₂': -1.5, 'NH₃': 1 }, r: [[{ 'N₂': -1, 'H₂': -3, 'NH₃': 2 }, -92.1]], k: [0.5], nota: 'Se dimezzi i coefficienti dimezzi anche ΔH.' },
 { id: 'libro', nome: 'Dal libro · formazione del glucosio', u: 'kJ', ob: { 'C': -6, 'H₂': -6, 'O₂': -3, 'C₆H₁₂O₆': 1 }, r: [[{ 'C₆H₁₂O₆': -1, 'O₂': -6, 'CO₂': 6, 'H₂O(l)': 6 }, -2808], [CO2, -393.51], [H2O, -285.83]], k: [-1, 6, 6], nota: 'La combustione ha il glucosio a sinistra: lo vogliamo a destra.' },
 { id: 'P5.3', nome: 'P5.3 · da etanolo ad acetaldeide (kcal)', u: 'kcal', ob: { 'C₂H₅OH(l)': -1, 'O₂': -0.5, 'CH₃CHO(l)': 1, 'H₂O(l)': 1 }, r: [[{ 'C₂H₅OH(l)': -1, 'O₂': -3, 'CO₂': 2, 'H₂O(l)': 3 }, -326.7], [{ 'CH₃CHO(l)': -1, 'O₂': -2.5, 'CO₂': 2, 'H₂O(l)': 2 }, -278.9]], k: [1, -1], nota: 'Compito del 13/09/2024. Alla fine 1 kcal = 4,184 kJ.' },
 { id: 'P5.4', nome: 'P5.4 · formazione del glicerolo', u: 'kJ', ob: { 'C': -3, 'H₂': -4, 'O₂': -1.5, 'C₃H₈O₃(l)': 1 }, r: [[{ 'C₃H₈O₃(l)': -1, 'O₂': -3.5, 'CO₂': 3, 'H₂O(l)': 4 }, -1655], [CO2, -394], [H2O, -286]], k: [-1, 3, 4], nota: 'Compito del 28/06/2024.' },
 { id: 'P5.5', nome: 'P5.5 · formazione del fruttosio', u: 'kJ', ob: { 'C': -6, 'H₂': -6, 'O₂': -3, 'C₆H₁₂O₆': 1 }, r: [[{ 'C₆H₁₂O₆': -1, 'O₂': -6, 'CO₂': 6, 'H₂O(l)': 6 }, -2826.7], [CO2, -393.5], [H2O, -285.8]], k: [-1, 6, 6], nota: 'Compito del 31/01/2024.' },
 { id: 'P5.12 a', nome: 'P5.12 a · N₂ + 2 O₂ → 2 NO₂', u: 'kJ', ob: { 'N₂': -1, 'O₂': -2, 'NO₂': 2 }, r: [[{ 'N₂': -1, 'O₂': -1, 'NO': 2 }, 180.5], [{ 'NO': -2, 'O₂': -1, 'NO₂': 2 }, -114.1], [{ 'NO₂': -2, 'N₂O₄': 1 }, -57.2]], k: [1, 1, 0], nota: 'Non tutte le carte servono.' },
 { id: 'P5.12 b', nome: 'P5.12 b · formazione di NO₂', u: 'kJ', ob: { 'N₂': -0.5, 'O₂': -1, 'NO₂': 1 }, r: [[{ 'N₂': -1, 'O₂': -1, 'NO': 2 }, 180.5], [{ 'NO': -2, 'O₂': -1, 'NO₂': 2 }, -114.1], [{ 'NO₂': -2, 'N₂O₄': 1 }, -57.2]], k: [0.5, 0.5, 0], nota: 'Formazione vuol dire una mole di prodotto, dagli elementi.' },
 { id: 'P5.12 b2', nome: 'P5.12 b · formazione di N₂O₄', u: 'kJ', ob: { 'N₂': -1, 'O₂': -2, 'N₂O₄': 1 }, r: [[{ 'N₂': -1, 'O₂': -1, 'NO': 2 }, 180.5], [{ 'NO': -2, 'O₂': -1, 'NO₂': 2 }, -114.1], [{ 'NO₂': -2, 'N₂O₄': 1 }, -57.2]], k: [1, 1, 1], nota: 'Tre gradini, uno dopo l’altro.' }
];
function prob(id) { return PROBLEMI.filter(function (p) { return p.id === id; })[0]; }

/* entalpie di formazione: reazioni con i dati del loro testo o della tabella delle slide (kJ/mol). s = [formula, coefficiente, ΔHf°], negativo per i reagenti */
var FORMAZIONI = [
 { id: 'slide 31', nome: 'Slide 31 e P5.8 · metano e ossigeno', s: [['CH₄(g)', -1, -74.9], ['O₂(g)', -2, 0], ['CO₂(g)', 1, -394], ['H₂O(l)', 2, -286]], M: 16.043 },
 { id: 'P5.6', nome: 'P5.6 · propano e ossigeno', s: [['C₃H₈(g)', -1, -103.85], ['O₂(g)', -5, 0], ['CO₂(g)', 3, -394], ['H₂O(g)', 4, -242]], M: 44.097 },
 { id: 'P5.1', nome: 'P5.1 e P5.2 · magnesio e ossido di ferro', s: [['Fe₂O₃(s)', -1, -824], ['Mg(s)', -3, 0], ['MgO(s)', 3, -601.2], ['Fe(s)', 2, 0]], M: 159.687 },
 { id: 'metanolo', nome: 'metanolo e ossigeno', s: [['CH₃OH(l)', -1, -238.6], ['O₂(g)', -1.5, 0], ['CO₂(g)', 1, -393.5], ['H₂O(l)', 2, -285.9]], M: 32.042 },
 { id: 'ammoniaca', nome: 'ammoniaca e ossigeno a NO', s: [['NH₃(g)', -4, -46.19], ['O₂(g)', -5, 0], ['NO(g)', 4, 90.37], ['H₂O(g)', 6, -241.8]], M: 17.031 },
 { id: 'h2o2', nome: 'acqua ossigenata che si decompone', s: [['H₂O₂(l)', -2, -187.6], ['H₂O(l)', 2, -285.9], ['O₂(g)', 1, 0]], M: 34.014 },
 { id: 'nh4cl', nome: 'cloruro d’ammonio che si decompone', s: [['NH₄Cl(s)', -1, -315.4], ['NH₃(g)', 1, -46.19], ['HCl(g)', 1, -92.3]], M: 53.49 },
 { id: 'altoforno', nome: 'ossido di ferro e CO (altoforno)', s: [['Fe₂O₃(s)', -1, -822.2], ['CO(g)', -3, -110.5], ['Fe(s)', 2, 0], ['CO₂(g)', 3, -393.5]], M: 159.687 },
 { id: 'calce', nome: 'calce viva e acqua', s: [['CaO(s)', -1, -635.5], ['H₂O(l)', -1, -285.9], ['Ca(OH)₂(s)', 1, -986.59]], M: 56.077 }
];
function form(id) { return FORMAZIONI.filter(function (p) { return p.id === id; })[0]; }
var VAP = 44.1; // kJ/mol, dalla tabella: −241,8 − (−285,9)

/* ΔH a un'altra temperatura: s = [formula, coefficiente, cp in J/(mol·K)] oppure dCp dato */
var TEMPERATURE = [
 { id: 'appunti', nome: 'Appunti p. 192 · ΔCp = −30 J/K', t: 'N₂ + 3 H₂ → 2 NH₃ (ΔCp inventato)', dH: -92.22, dCp: -30, Cr: 115 },
 { id: 'nh3', nome: 'sintesi dell’ammoniaca', t: 'N₂ + 3 H₂ → 2 NH₃', dH: -92.22, s: [['N₂', -1, 29.12], ['H₂', -3, 28.82], ['NH₃', 2, 35.06]] },
 { id: 'co', nome: 'CO e ossigeno', t: 'CO + ½ O₂ → CO₂', dH: -283, s: [['CO', -1, 29.14], ['O₂', -0.5, 29.36], ['CO₂', 1, 37.11]] },
 { id: 'h2o', nome: 'idrogeno e ossigeno a vapore', t: 'H₂ + ½ O₂ → H₂O(g)', dH: -241.8, s: [['H₂', -1, 28.82], ['O₂', -0.5, 29.36], ['H₂O(g)', 1, 33.58]] },
 { id: 'ch4', nome: 'metano e ossigeno, acqua vapore', t: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O(g)', dH: -802.3, s: [['CH₄', -1, 35.31], ['O₂', -2, 29.36], ['CO₂', 1, 37.11], ['H₂O(g)', 2, 33.58]] }
];
function temp(id) { return TEMPERATURE.filter(function (p) { return p.id === id; })[0]; }

/* ---------- parte pura ---------- */
function coef(c) { c = Math.abs(c); if (Math.abs(c - 1) < 1e-9) return ''; if (Math.abs(c - Math.round(c)) < 1e-9) return Math.round(c) + ' '; if (Math.abs(c - 0.5) < 1e-9) return '½ '; for (var d = 2; d <= 16; d *= 2) if (Math.abs(c * d - Math.round(c * d)) < 1e-9) return Math.round(c * d) + '/' + d + ' '; return num(c) + ' '; }
function scala(r, k) { var o = {}; for (var s in r) if (Math.abs(r[s] * k) > 1e-9) o[s] = r[s] * k; return o; }
function somma(l) { var o = {}; l.forEach(function (r) { for (var s in r) o[s] = (o[s] || 0) + r[s]; }); for (var s in o) if (Math.abs(o[s]) < 1e-9) delete o[s]; return o; }
function lato(r, v) { var a = []; for (var s in r) if (r[s] * v > 0) a.push(coef(r[s]) + s); return a.join(' + '); }
function scritta(r) { return (lato(r, -1) || '…') + ' → ' + (lato(r, 1) || '…'); }
function combina(p, K) { var n0 = somma(p.r.map(function (q, i) { return scala(q[0], K[i]); })), n = {}, s; for (s in p.ob) if (n0[s]) n[s] = n0[s]; for (s in n0) n[s] = n0[s]; var res = somma([n, scala(p.ob, -1)]), H = 0; p.r.forEach(function (q, i) { H += K[i] * q[1]; }); return { netta: n, residuo: res, ok: Object.keys(res).length === 0, dH: H, vuota: K.every(function (k) { return !k; }) }; }
/* percorso sui livelli: l'ordine dei passi che richiede meno roba di partenza; a ogni livello che cosa c'è nel recipiente */
function percorso(p, K) {
 var usati = []; K.forEach(function (k, i) { if (k) usati.push(i); }); var best = null;
 (function perm(a, resto) { if (!resto.length) { var pool = {}, min = {}, s; a.forEach(function (i) { for (s in p.r[i][0]) { pool[s] = (pool[s] || 0) + p.r[i][0][s] * K[i]; min[s] = Math.min(min[s] || 0, pool[s]); } }); var t = 0; for (s in min) t -= min[s]; if (!best || t < best.t - 1e-9) best = { t: t, a: a, da: scala(min, -1) }; return; } resto.forEach(function (i) { perm(a.concat(i), resto.filter(function (j) { return j !== i; })); }); })([], usati);
 var st = best.da, H = 0, L0 = [{ H: 0, c: st }]; best.a.forEach(function (i) { st = somma([st, scala(p.r[i][0], K[i])]); H += K[i] * p.r[i][1]; L0.push({ H: H, c: st, i: i, k: K[i] }); }); return L0;
}
function dHform(f, vapore) { var a = 0, b = 0; f.s.forEach(function (x) { var h = x[2] * Math.abs(x[1]); if (vapore === true && x[0] === 'H₂O(l)') h += VAP * Math.abs(x[1]); if (vapore === false && x[0] === 'H₂O(g)') h -= VAP * Math.abs(x[1]); if (x[1] < 0) a += h; else b += h; }); return { reag: a, prod: b, dH: b - a }; }
function mappa(f) { var o = {}; f.s.forEach(function (x) { o[x[0]] = x[1]; }); return o; }
function kirch(x, T) { var a = 0, b = 0; if (x.s) x.s.forEach(function (q) { if (q[1] < 0) a -= q[1] * q[2]; else b += q[1] * q[2]; }); else { a = x.Cr; b = x.Cr + x.dCp; } return { Cr: a, Cp: b, dCp: b - a, dH: x.dH + (T - TS) * (b - a) / 1000 }; }
/* numeri come si scrivono in un compito: al massimo due decimali, senza zeri inutili */
function kj(v, d) { var s = dec(v, d == null ? 2 : d); if (s.indexOf(',') >= 0) s = s.replace(/0+$/, '').replace(/,$/, ''); return s === '−0' ? '0' : s; }
function segno(v, d) { return (v > 0 ? '+' : '') + kj(v, d); }
function par(v, d) { return v < 0 ? '(' + kj(v, d) + ')' : kj(v, d); }
function rimescola(l, rnd) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
function metodoSomma(p, K) {
 var c = combina(p, K), P = ['Scrivi la reazione che vuoi: ' + scritta(p.ob) + '. Guarda ogni sostanza che compare in una sola delle reazioni date: decide se quella va invertita e per quanto moltiplicarla.'];
 p.r.forEach(function (q, i) { P.push(K[i] ? '(' + (i + 1) + ')' + (K[i] < 0 ? ' invertita' : '') + (Math.abs(K[i]) !== 1 ? ' per ' + (coef(K[i]) || '1').trim() : '') + ': ' + scritta(scala(q[0], K[i])) + ', ΔH = ' + (K[i] === 1 ? '' : (K[i] === -1 ? '−' : kj(K[i]) + '·') + par(q[1]) + ' = ') + segno(K[i] * q[1]) + ' ' + p.u + '.' : '(' + (i + 1) + ') non serve.'); });
 P.push('Somma e semplifica: ' + scritta(c.netta) + '. ΔH = ' + segno(c.dH) + ' ' + p.u + (p.u === 'kcal' ? ' = ' + segno(c.dH * 4.184, 1) + ' kJ' : '') + (c.ok ? '.' : '. Non è ancora la reazione cercata.')); return P;
}
function metodoForma(f, vap, m) {
 var z = dHform(f, vap), r = f.s[0], n = m / f.M, per = Math.abs(r[1]); function v(x) { return x[2] + (vap === true && x[0] === 'H₂O(l)' ? VAP : vap === false && x[0] === 'H₂O(g)' ? -VAP : 0); }
 function el(s) { return f.s.filter(function (x) { return x[1] * s > 0 && v(x); }).map(function (x) { return (Math.abs(x[1]) === 1 ? '' : kj(Math.abs(x[1])) + '·') + par(v(x)); }).join(' + ') || '0'; }
 return ['Gli elementi nella loro forma stabile valgono 0: non compaiono nel conto.', 'Prodotti: ' + el(1) + ' = ' + kj(z.prod) + ' kJ. Reagenti: ' + (el(-1) === par(z.reag) ? kj(z.reag) : el(-1) + ' = ' + kj(z.reag)) + ' kJ.', 'ΔH° = prodotti − reagenti = ' + kj(z.prod) + ' − ' + par(z.reag) + ' = ' + segno(z.dH) + ' kJ per la reazione scritta: ' + (z.dH < 0 ? 'esotermica.' : 'endotermica.'), 'Per ' + num(m) + ' g di ' + r[0].replace(/\((g|l|s)\)/, '') + ': ' + num(m) + '/' + dec(f.M, 2) + ' = ' + num(n) + ' mol' + (per === 1 ? '' : ', diviso ' + kj(per) + ' (il coefficiente) = ' + num(n / per)) + '. ' + num(n / per) + '·' + par(z.dH) + ' = ' + num(n / per * z.dH) + ' kJ.'];
}
function metodoT(x, T) { var k = kirch(x, T), c = (T - TS) * k.dCp / 1000; return [(x.s ? 'ΔCp = Σ n·cp(prodotti) − Σ n·cp(reagenti) = ' + kj(k.Cp) + ' − ' + kj(k.Cr) + ' = ' : 'ΔCp = ') + segno(k.dCp) + ' J/K.', 'Correzione: (T − 298,15)·ΔCp = ' + kj(T - TS) + '·' + par(k.dCp) + ' = ' + segno(c * 1000, 0) + ' J = ' + segno(c) + ' kJ. Attenzione: ΔCp è in J, ΔH in kJ.', 'ΔH°(' + kj(T) + ' K) = ' + kj(x.dH) + (c < 0 ? ' − ' : ' + ') + kj(Math.abs(c)) + ' = ' + kj(k.dH) + ' kJ.']; }

/* domande "Prevedi" */
var ZERO = [['O₂(g)', 'O₃(g)', 'O(g)', 'l’ossigeno sta come O₂ gassoso'], ['C(grafite)', 'C(diamante)', 'CO(g)', 'la forma stabile del carbonio è la grafite'], ['H₂(g)', 'H(g)', 'H₂O(l)', 'l’idrogeno sta come H₂ gassoso'], ['Br₂(l)', 'Br₂(g)', 'HBr(g)', 'a 25 °C il bromo è liquido'], ['N₂(g)', 'NH₃(g)', 'NO(g)', 'l’azoto sta come N₂ gassoso'], ['Fe(s)', 'Fe(l)', 'Fe₂O₃(s)', 'a 25 °C il ferro è solido']];
function domanda(rnd) {
 function p(l) { return l[Math.floor(rnd() * l.length)]; }
 var t = p(['scala', 'scala', 'reale', 'reale', 'catena', 'catena', 'catena', 'forma', 'forma', 'incognita', 'calore', 'zero', 'fase', 'kirch', 'kirch', 'kirsegno']), P, k, z, T, x, i;
 if (t === 'scala') { P = p(PROBLEMI); i = Math.floor(rnd() * P.r.length); k = p([-1, 2, -2, 0.5, -0.5, 3]); return { tipo: t, sotto: 'hess', e: 'somma', solo: [P.r[i][0], P.r[i][1], P.u], K: [k], testo: scritta(P.r[i][0]) + ' ha ΔH = ' + segno(P.r[i][1]) + ' ' + P.u + '. Quanto vale ΔH per ' + scritta(scala(P.r[i][0], k)) + '?', numero: k * P.r[i][1], tollAss: Math.abs(k * P.r[i][1]) * 0.002 + 0.06, unita: P.u, etichetta: 'ΔH =', spiega: (k < 0 ? 'Invertita: il segno cambia. ' : '') + (Math.abs(k) !== 1 ? 'Coefficienti per ' + coef(k).trim() + ': anche ΔH. ' : '') + 'ΔH = ' + segno(k * P.r[i][1]) + ' ' + P.u + '.' }; }
 if (t === 'reale') { P = p(PROBLEMI.slice(0, 1).concat(PROBLEMI.slice(3))); z = combina(P, P.k); return { tipo: t, sotto: 'hess', e: 'somma', p: P.id, K: P.k, testo: 'Dati: ' + P.r.map(function (q, j) { return '(' + (j + 1) + ') ' + scritta(q[0]) + ', ΔH = ' + segno(q[1]) + ' ' + P.u; }).join('; ') + '. Quanto vale ΔH di ' + scritta(P.ob) + '?', numero: z.dH, tollAss: Math.abs(z.dH) * 0.004 + 0.1, unita: P.u, etichetta: 'ΔH =', spiega: P.r.map(function (q, j) { return P.k[j] ? (P.k[j] < 0 ? '−' : '') + (coef(P.k[j]).trim() || '1') + ' × (' + (j + 1) + ')' : ''; }).filter(Boolean).join(' e ') + ': ΔH = ' + P.r.map(function (q, j) { return P.k[j] ? segno(P.k[j] * q[1]) : ''; }).filter(Boolean).join(' ').replace(/ −/g, ' − ').replace(/ \+/g, ' + ') + ' = ' + segno(z.dH) + ' ' + P.u + '.' }; }
 if (t === 'catena') {
  var a = p([-300, -240, -150, -80, 60, 120, 200]), b = p([-260, -180, -90, 40, 100, 160]), n = p([1, 2, 2, 3]), inv = rnd() < 0.7, ob, r1 = { X: -1, Y: n }, r2 = inv ? { Z: -1, Y: 1 } : { Y: -1, Z: 1 }; ob = { X: -1, Z: n }; k = [1, inv ? -n : n]; x = { u: 'kJ', ob: ob, r: [[r1, a], [r2, b]] }; z = combina(x, k);
  return { tipo: t, sotto: 'hess', e: 'somma', p0: x, K: k, testo: 'Dati: (1) ' + scritta(r1) + ', ΔH₁ = ' + segno(a) + ' kJ; (2) ' + scritta(r2) + ', ΔH₂ = ' + segno(b) + ' kJ. Quanto vale ΔH di ' + scritta(ob) + '?', numero: z.dH, tollAss: 0.6, unita: 'kJ', etichetta: 'ΔH =', spiega: 'Serve (1) com’è e (2) ' + (inv ? 'invertita' : n > 1 ? '' : 'com’è') + (n > 1 ? (inv ? ' e ' : '') + 'moltiplicata per ' + n : '') + ', perché Y deve sparire: ΔH = ' + num(a, 3) + (k[1] * b < 0 ? ' − ' : ' + ') + num(Math.abs(k[1] * b), 3) + ' = ' + segno(z.dH) + ' kJ.' };
 }
 if (t === 'forma' || t === 'calore') {
  P = p(FORMAZIONI); z = dHform(P); var dati = P.s.filter(function (q) { return q[2]; }).map(function (q) { return q[0] + ' ' + kj(q[2]); }).join(', ');
  if (t === 'forma') return { tipo: t, sotto: 'formaz', e: 'forma', r: P.id, testo: scritta(mappa(P)) + '. Con ΔHf° (kJ/mol): ' + dati + ', quanto vale ΔH° della reazione come è scritta?', numero: z.dH, tollAss: Math.abs(z.dH) * 0.002 + 0.1, unita: 'kJ', etichetta: 'ΔH° =', spiega: metodoForma(P, undefined, 10).slice(1, 3).join(' ') };
  var m = p([5, 10, 20, 25, 50, 100]), c = Math.abs(P.s[0][1]), q = m / P.M / c * z.dH; return { tipo: t, sotto: 'formaz', e: 'forma', r: P.id, m: m, testo: scritta(mappa(P)) + ' ha ΔH° = ' + kj(z.dH) + ' kJ. Quanto calore ' + (z.dH < 0 ? 'cedono' : 'assorbono') + ' ' + m + ' g di ' + P.s[0][0].replace(/\((g|l|s)\)/, '') + ' (M = ' + dec(P.M, 2) + ' g/mol)? Scrivilo senza segno.', numero: Math.abs(q), toll: 0.02, unita: 'kJ', etichetta: '|q| =', spiega: m + '/' + dec(P.M, 2) + ' = ' + num(m / P.M) + ' mol' + (c === 1 ? '' : '; la reazione scritta ne usa ' + num(c, 1) + ', quindi si divide per ' + num(c, 1)) + '. |q| = ' + num(m / P.M / c) + '·' + kj(Math.abs(z.dH)) + ' = ' + num(Math.abs(q)) + ' kJ.' };
 }
 if (t === 'incognita') {
  x = p([['CH₃OH(l)', 1, 2, 1.5, -726.7], ['C₂H₅OH(l)', 2, 3, 3, -1366.9], ['CH₃CHO(l)', 2, 2, 2.5, -1166.9], ['C₃H₈O₃(l)', 3, 4, 3.5, -1655], ['C₆H₁₂O₆(s)', 6, 6, 6, -2808], ['C₂H₂(g)', 2, 1, 2.5, -1299.6]]); z = -393.5 * x[1] - 285.9 * x[2] - x[4]; var cb = {}; cb[x[0]] = -1; cb['O₂(g)'] = -x[3]; cb['CO₂(g)'] = x[1]; cb['H₂O(l)'] = x[2];
  return { tipo: t, sotto: 'formaz', e: 'forma', f0: { s: [[x[0], -1, z], ['O₂(g)', -x[3], 0], ['CO₂(g)', x[1], -393.5], ['H₂O(l)', x[2], -285.9]], M: 50 }, testo: scritta(cb) + ' ha ΔH° = ' + kj(x[4]) + ' kJ. Con ΔHf°(CO₂) = −393,5 e ΔHf°(H₂O, l) = −285,9 kJ/mol, quanto vale ΔHf° di ' + x[0] + '?', numero: z, tollAss: Math.abs(z) * 0.004 + 0.5, unita: 'kJ/mol', etichetta: 'ΔHf° =', spiega: 'ΔH° = prodotti − ΔHf°(' + x[0] + '), quindi ΔHf° = ' + x[1] + '·(−393,5) + ' + x[2] + '·(−285,9) + ' + kj(-x[4]) + ' = ' + segno(z) + ' kJ/mol.' };
 }
 if (t === 'zero') { x = p(ZERO); var o = rimescola([['a', x[0]], ['b', x[1]], ['c', x[2]]], rnd); return { tipo: t, sotto: 'formaz', e: 'forma', r: 'metanolo', testo: 'Per quale di queste specie ΔHf° è zero per convenzione?', opzioni: o, giusta: 'a', spiega: 'Vale zero solo per un elemento nella sua forma stabile a 25 °C e 1 atm: ' + x[3] + '.' }; }
 if (t === 'fase') { i = p([0, 1]); return { tipo: t, sotto: 'formaz', e: 'forma', r: i ? 'slide 31' : 'P5.6', vapore: i ? true : false, testo: i ? 'La combustione del metano dà più calore se l’acqua alla fine è liquida o vapore?' : 'Bruciando propano si calcola ΔH° con ΔHf° dell’acqua gassosa. Se invece l’acqua condensa, il calore ceduto è…', opzioni: i ? [['l', 'liquida'], ['g', 'vapore'], ['u', 'è uguale']] : [['p', 'maggiore'], ['m', 'minore'], ['u', 'uguale']], giusta: i ? 'l' : 'p', spiega: 'Condensando, l’acqua cede altri 44 kJ per mole: ΔHf° passa da −241,8 a −285,9 kJ/mol. Per questo bisogna sempre guardare la fase scritta nella reazione.' }; }
 x = { id: 'q', t: '', dH: p([-92.2, -241.8, -283, -566, 178.3, 57.2]), dCp: p([-45, -30, -10, 10, 25, 40]), Cr: 110 }; T = p([398.15, 498.15, 598.15, 798.15]); z = kirch(x, T);
 if (t === 'kirch') return { tipo: t, sotto: 'kirch', e: 'altraT', x: x, T: T, testo: 'Una reazione ha ΔH°(298,15 K) = ' + segno(x.dH) + ' kJ e ΔCp = ' + segno(x.dCp, 2).replace(',0', '') + ' J/K. Quanto vale ΔH° a ' + dec(T, 2) + ' K?', numero: z.dH, tollAss: Math.max(0.15, Math.abs(z.dH) * 0.002), unita: 'kJ', etichetta: 'ΔH° =', spiega: metodoT(x, T).slice(1).join(' ') };
 return { tipo: 'kirsegno', sotto: 'kirch', e: 'altraT', x: x, T: T, testo: 'I prodotti hanno capacità termica ' + (x.dCp > 0 ? 'maggiore' : 'minore') + ' dei reagenti (ΔCp ' + (x.dCp > 0 ? '> 0' : '< 0') + '). Alzando la temperatura ΔH°, con il suo segno,…', opzioni: [['s', 'aumenta'], ['g', 'diminuisce'], ['u', 'non cambia']], giusta: x.dCp > 0 ? 's' : 'g', spiega: 'ΔH°(T) = ΔH°(298) + (T − 298)·ΔCp. Scaldando, l’entalpia di chi ha più capacità termica sale di più: qui quella dei ' + (x.dCp > 0 ? 'prodotti, e la differenza cresce.' : 'reagenti, e la differenza cala.') };
}

/* ---------- interfaccia ---------- */
var CSS = '.b5h{border:1px solid var(--bd);border-radius:10px;padding:9px 11px;margin:0 0 8px;background:rgba(159,180,255,.05)}.b5h.via{opacity:.72}.b5h .b5h-r{display:flex;gap:9px;align-items:baseline;flex-wrap:wrap;font-weight:600;line-height:1.45}.b5h .b5h-n{display:inline-flex;align-items:center;justify-content:center;min-width:1.7rem;height:1.7rem;border-radius:50%;font-weight:700;color:#0a1024;flex:none}.b5h .b5h-h{color:var(--mu);font-weight:400;font-size:.92rem;margin:3px 0 7px}.b5h .b5h-b{display:flex;gap:6px;flex-wrap:wrap}.b5h .b5h-b button{min-width:2.9rem}.b5h-o{border:1.5px solid var(--ac);border-radius:10px;padding:8px 11px;margin:0 0 9px;line-height:1.45}.b5h-s{border-radius:10px;padding:8px 11px;margin:2px 0 0;line-height:1.5;background:rgba(159,180,255,.09)}.b5h-s.ok{box-shadow:inset 0 0 0 2px var(--ok)}.b5h-s mark{background:rgba(255,140,120,.2);color:inherit;border-bottom:2px solid var(--rv);padding:0 2px}.b5h-t{width:100%;border-collapse:collapse;margin:0 0 8px;font-variant-numeric:tabular-nums}.b5h-t caption{text-align:left;color:var(--mu);font-size:.92rem;padding:0 0 4px}.b5h-t th,.b5h-t td{border:1px solid var(--bd);padding:6px 8px;text-align:center;font-weight:600}.b5h-t td{font-weight:400}';
function mount(el, esito, dati) {
 var O = L.ogg, h = L.h, Mol = g.ChiMol, C = L.COL, S, W = null, st = { e: 'somma', p: PROBLEMI[0], K: [1, 0], f1: FORMAZIONI[0], vap: undefined, m: 16, x: TEMPERATURE[1], T: 500, cop: false, f: {} }, o = {}, geo = {};
 el.appendChild(h('style', { text: CSS }));
 var B = L.banco(el, { intro: 'Reazioni come carte: <b>invertile, moltiplicale, sommale</b> finché resta quella che cerchi. ΔH segue le stesse operazioni.', modi: ['esplora', 'prevedi', 'sfida'], onModo: function (m) { modi(m); } });
 function calcola() { if (st.e === 'somma') { o = combina(st.p, st.K); o.via = o.vuota ? null : percorso(st.p, st.K); } else if (st.e === 'forma') { o = dHform(st.f1, st.vap); o.n = st.m / st.f1.M; o.q = o.n / Math.abs(st.f1.s[0][1]) * o.dH; } else o = kirch(st.x, st.T); letture(); }
 function senza(s) { return s.replace(/\((g|s)\)/g, ''); }
 /* scritta su più righe, spezzata ai "+" */
 function righe(t, w, d) { var a = t.split(' + '), R = [], r = ''; a.forEach(function (p, i) { var q = r ? r + ' + ' + p : p; if (r && S.largo(q, { d: d, p: 600 }) > w) { R.push(r + ' +'); r = p; } else r = q; }); R.push(r); return R; }
 function livello(x0, x1, y, col, tratto) { S.riga(x0, y, x1, y, col || 'rgba(214,226,255,.9)', 2.5, tratto); }
 function asse(y0, y1) { S.freccia(22, y1, 22, y0, 'rgba(190,205,255,.6)', 2); S.scrivi('H', 22, y0 - 8, { a: 'center', d: 14, p: 700, c: C.mu }); }
 function etichetta(t, x, y, w, su, d) { var R = righe(t, w, d || 13), lh = S.dim(d || 13) * 1.25; R.forEach(function (r, i) { S.scrivi(r, x, su ? y - 8 - (R.length - 1 - i) * lh : y + 17 + i * lh, { a: 'center', d: d || 13, p: 600 }); }); return R.length; }
 function disegna(S) { S.fondo(); if (st.cop) { S.scrivi('?', S.W / 2, S.H / 2 - 14, { a: 'center', b: 'middle', d: 72, p: 700, c: C.mu }); S.scrivi('rispondi: poi qui compare il percorso sui livelli di entalpia', S.W / 2, S.H / 2 + 46, { a: 'center', d: 13.5, c: C.mu, w: S.W - 40 }); return; } ({ somma: figSomma, forma: figForma, altraT: figT })[st.e](S); }
 function lista(c) { var a = []; for (var k in c) if (c[k] > 0) a.push([k, c[k]]); return a; }
 /* i passi già fatti: tutti, oppure solo i primi mentre si segue il percorso (st.av = passi compiuti, anche a metà) */
 function figSomma(S) {
  var l = !S.stretta, y0 = l ? 62 : 56, y1 = S.H - (l ? 48 : 46); asse(y0 - 22, y1 + 14); if (!o.via) { S.scrivi('Metti almeno una carta: qui compare il percorso.', S.W / 2, S.H / 2, { a: 'center', d: 15, c: C.mu }); return; }
  var V = o.via, n = V.length - 1, Hs = V.map(function (q) { return q.H; }), a = Math.max.apply(null, Hs), b = Math.min.apply(null, Hs), sp = Math.max(a - b, 1e-9), Y = function (H) { return y0 + 22 + (a - H) / sp * (y1 - y0 - 22); }, xs = l ? 46 : 34, xf = S.W - (l ? 100 : 58), dx = (xf - xs) / (n + 0.8), av = st.av == null ? n : Math.min(n, st.av), r = l ? 8.6 : 5.4;
  function X0(j) { return xs + j * dx; } function largo(j) { return dx * (j === n ? 0.8 : 0.98); }
  V.forEach(function (q, j) {
   if (av < j - 1 + 1e-6 && j) return; var x0 = X0(j), w = largo(j), y = Y(q.H), f = j ? L.limita(av - (j - 1), 0, 1) : 1;
   if (j) { var pr = V[j - 1], col = L.SERIE[q.i % 8], yp = Y(pr.H), giu = y > yp, X = x0 + (l ? 5 : 3), yf = yp + (y - yp) * f; if (Math.abs(yp - yf) > 6) S.freccia(X, yp + (giu ? 2 : -2), X, yf + (f < 1 ? 0 : giu ? -4 : 4), col, 5);
    // scritta della freccia: a sinistra se scende, a destra se sale, così non finisce sulle molecole né sotto un nome
    var tk = (q.k === 1 ? '' : q.k === -1 ? '−' : (q.k < 0 ? '−' : '') + (coef(q.k).trim() || '1') + '·') + '(' + (q.i + 1) + ')', XX = giu ? X - 11 : X + 11, al = giu ? 'right' : 'left', sotto = giu ? { y: yp, t: V[j - 1].c, w: largo(j - 1) } : { y: y, t: q.c, w: w }, nr = righe(senza(lato(sotto.t, 1)), Math.max(l ? 120 : 74, sotto.w - 10), l ? 13 : 12).length, ym = Math.max((yp + y) / 2, sotto.y + 21 + nr * S.dim(l ? 13 : 12) * 1.25);
    S.scrivi(tk, XX, ym - 3, { d: 13, p: 700, a: al, f: 'rgba(11,16,32,.8)' }); S.scrivi(segno(q.k * st.p.r[q.i][1]), XX, ym + 14, { d: 13, p: 600, a: al, f: 'rgba(11,16,32,.8)' });
    if (f < 1) { var pc = f < 0.5 ? pr.c : q.c, al2 = Math.abs(1 - 2 * f) * 0.85 + 0.15, xa = X0(j - 1) + largo(j - 1) / 2, xb = x0 + w / 2; Mol.fila(S, lista(pc), xa + (xb - xa) * f, yf - 5, w - 34, r, { alfa: al2 }); return; } }
   livello(x0, x0 + w, y); etichetta(senza(lato(q.c, 1)), x0 + w / 2 + 4, y, Math.max(l ? 120 : 74, w - 10), false, l ? 13 : 12);
   if (!(av > j && av < j + 1)) Mol.fila(S, lista(q.c), x0 + w / 2 + (j ? 14 : 0), y - 4, w - (j ? 46 : 16), r, { h: Math.max(26, y - (l ? 16 : 14)) });
  });
  if (av < n) return;
  // strada diretta
  var Xd = S.W - (l ? 54 : 30), ya = Y(0), yb = Y(V[n].H); S.riga(xs, ya, Xd + 14, ya, 'rgba(214,226,255,.4)', 1.5, [5, 5]); S.riga(xf, yb, Xd + 14, yb, 'rgba(214,226,255,.4)', 1.5, [5, 5]); if (Math.abs(ya - yb) > 6) S.freccia(Xd, ya + (yb > ya ? 2 : -2), Xd, yb + (yb > ya ? -4 : 4), o.ok ? '#a9f0c9' : '#c8d4ff', 6);
  var su = Math.min(ya, yb); S.scrivi(o.ok ? 'diretta' : 'somma', Xd, su - 26, { a: 'center', d: 12.5, c: C.mu }); S.scrivi(segno(o.dH), Xd, su - 9, { a: 'center', d: 14, p: 700, c: o.ok ? '#c9f7e0' : C.tx });
 }
 function figForma(S) {
  var l = !S.stretta, f = st.f1, y0 = l ? 76 : 70, y1 = S.H - (l ? 72 : 78), a = Math.max(0, o.reag, o.prod), b = Math.min(0, o.reag, o.prod), Y = function (H) { return y0 + (a - H) / Math.max(1e-9, a - b) * (y1 - y0); }, xs = l ? 46 : 36, w = S.W - xs - (l ? 30 : 14), xr = xs + w * 0.2, xp = xs + w * 0.55, xd = xs + w * 0.86; asse(y0 - 22, y1 + 18);
  function qui(v) { return f.s.filter(function (x) { return x[1] * v > 0; }); } function nome(L0) { return L0.map(function (x) { var fo = x[0]; if (st.vap === true) fo = fo.replace('H₂O(l)', 'H₂O(g)'); if (st.vap === false) fo = fo.replace('H₂O(g)', 'H₂O(l)'); return coef(x[1]) + fo; }).join(' + '); }
  livello(xs, S.W - (l ? 24 : 10), Y(0), 'rgba(214,226,255,.55)', [7, 5]); S.scrivi('elementi nella forma stabile: 0', S.W - (l ? 24 : 10), Y(0) - 9, { a: 'right', d: 12.5, c: C.mu, f: 'rgba(11,16,32,.75)' });
  [[xr, o.reag, 'reagenti', '#338ced', nome(qui(-1)), qui(-1)], [xp, o.prod, 'prodotti', '#d28e05', nome(qui(1)), qui(1)]].forEach(function (q) {
   var y = Y(q[1]), hw = w * 0.165, xa = q[0] - hw + (l ? 14 : 9), su = y > Y(0) - 1, R; livello(q[0] - hw, q[0] + hw, y); if (Math.abs(y - Y(0)) > 5) S.freccia(xa, Y(0) + (su ? 2 : -2), xa, y + (su ? -4 : 4), q[3], 5);
   R = etichetta(q[4], q[0], y, hw * 2 + (l ? 30 : 6), false, l ? 13.5 : 12); S.scrivi(l ? 'Σ ' + q[2] + ' = ' + kj(q[1]) + ' kJ' : 'Σ = ' + kj(q[1]), q[0], y + 17 + R * S.dim(l ? 13.5 : 12) * 1.25, { a: 'center', d: 12.5, c: C.mu });
   var alto = su && y - Y(0) > 34 ? y - Y(0) - 10 : y - 20; Mol.fila(S, q[5], q[0] + (l ? 12 : 7), y - 4, hw * 2 - (l ? 40 : 24), l ? 9 : 5.6, { h: Math.min(l ? 120 : 80, Math.max(26, alto)), max: 12 }); });
  var ya = Y(o.reag), yb = Y(o.prod); S.riga(xr + w * 0.165, ya, xd + 18, ya, 'rgba(214,226,255,.45)', 1.5, [5, 5]); S.riga(xp + w * 0.165, yb, xd + 18, yb, 'rgba(214,226,255,.45)', 1.5, [5, 5]); if (Math.abs(ya - yb) > 6) S.freccia(xd, ya + (yb > ya ? 2 : -2), xd, yb + (yb > ya ? -4 : 4), o.dH < 0 ? '#ff8a5c' : '#7cc4ff', 7);
  var yt = L.limita((ya + yb) / 2, y0 + 16, y1 - 6), at = xd + 40 > S.W - 60 ? 'right' : 'left', xt = at === 'right' ? S.W - 6 : xd + 14; if (l) { S.scrivi('ΔH° = ' + segno(o.dH), xd - 14, yt, { a: 'right', d: 15, p: 700, c: C.s, f: 'rgba(11,16,32,.85)' }); S.scrivi(o.dH < 0 ? 'kJ, esotermica' : 'kJ, endotermica', xd - 14, yt + 19, { a: 'right', d: 12.5, c: C.mu, f: 'rgba(11,16,32,.85)' }); } else S.scrivi('ΔH° ' + segno(o.dH), S.W - 8, 24, { a: 'right', d: 14, p: 700, c: C.s });
 }
 function figT(S) {
  var l = !S.stretta, x = st.x, y0 = l ? 58 : 48, y1 = S.H - (l ? 66 : 60), xs = l ? 74 : 50, xe = S.W - (l ? 200 : 106), k = o, Tm = 900, Hr = function (T) { return k.Cr * (T - TS) / 1000; }, Hp = function (T) { return x.dH + k.Cp * (T - TS) / 1000; }, a = Math.max(Hr(Tm), Hp(Tm)), b = Math.min(0, x.dH), Y = function (H) { return y0 + (a - H) / (a - b) * (y1 - y0); }, X = function (T) { return xs + (T - 250) / (Tm - 250) * (xe - xs); };
  asse(y0 - 14, y1 + 14); S.freccia(xs - 14, y1 + 22, xe + 20, y1 + 22, 'rgba(190,205,255,.6)', 2); S.scrivi('T (K)', xe + 26, y1 + 27, { d: 13, p: 600, c: C.mu }); [298.15, 400, 500, 600, 700, 800].forEach(function (T) { if (!l && T > 298.15 && T % 200) return; S.riga(X(T), y1 + 17, X(T), y1 + 27, 'rgba(190,205,255,.6)', 1.5); S.scrivi(T === 298.15 ? '298' : String(T), X(T), y1 + 43, { a: 'center', d: 12, c: C.mu }); });
  [[Hr, '#338ced', 'reagenti', k.Cr], [Hp, '#d28e05', 'prodotti', k.Cp]].forEach(function (q) { S.riga(X(TS), Y(q[0](TS)), X(Tm), Y(q[0](Tm)), q[1], 3.5); S.scrivi(q[2], xe + 8, Y(q[0](Tm)) - 2, { d: 13.5, p: 700 }); S.scrivi('Cp ' + kj(q[3]) + ' J/K', xe + 8, Y(q[0](Tm)) + 15, { d: 12, c: C.mu }); });
  [[TS, x.dH, 'rgba(200,215,255,.75)'], [st.T, o.dH, '#ffd24a']].forEach(function (q, i) { if (i && Math.abs(st.T - TS) < 1) return; var ya = Y(Hr(q[0])), yb = Y(Hp(q[0])), XX = X(q[0]); S.freccia(XX, ya + (yb > ya ? 3 : -3), XX, yb + (yb > ya ? -4 : 4), q[2], i ? 6 : 3.5); var s = segno(q[1]), ls = S.largo(s, { d: 14, p: 700 }), aD = XX + ls + 24 > xe && i; S.scrivi(s, XX + (aD ? -12 : 12), (ya + yb) / 2 + (i ? 4 : -14), { d: 14, p: 700, a: aD ? 'right' : 'left', c: i ? C.s : C.tx, f: 'rgba(11,16,32,.85)' }); }); geo.x = { X: X(st.T), y: y1 + 22, xs: X(TS), xe: X(Tm) };
 }
 S = L.scena({ nome: 'Livelli di entalpia', file: 'hess', larga: [820, 440], stretta: [420, 344], animata: false, riserva: 78, disegna: disegna,
  passo: function (dt) { if (st.av == null) { S.ferma(false); return; } st.av += dt * 0.55; if (st.av >= (o.via ? o.via.length - 1 : 0) + 0.15) { st.av = null; S.ferma(false); } },
  descrivi: function () { if (st.cop) return 'Risultato coperto: rispondi alla domanda.'; if (st.e === 'somma') return o.vuota ? 'Nessuna carta usata.' : 'Somma: ' + scritta(o.netta) + ', delta H ' + segno(o.dH) + ' ' + st.p.u + (o.ok ? ', è la reazione cercata.' : ', non è ancora quella cercata.'); if (st.e === 'forma') return 'Reagenti a ' + kj(o.reag) + ', prodotti a ' + kj(o.prod) + ' chilojoule rispetto agli elementi: delta H ' + segno(o.dH) + '.'; return 'A ' + kj(st.T) + ' kelvin delta H vale ' + segno(o.dH) + ' chilojoule.'; },
  maniglie: function () { if (st.e !== 'altraT' || !geo.x || st.cop || st.f.T) return []; var q = geo.x; return [{ id: 'T', nome: 'Temperatura', x: q.X, y: q.y, r: 24, segno: 11, verso: 'x', cursore: 'ew-resize', dentro: function (X, Y) { return Y > q.y - 18 && Y < q.y + 26 && X > q.xs - 20 && X < q.xe + 10; }, muovi: function (X) { metteT(TS + (X - q.xs) / (q.xe - q.xs) * (900 - TS)); }, passo: function (dx, dy, big) { metteT(st.T + (dx - dy) * (big ? 50 : 5)); }, valore: function () { return dec(st.T, 0) + ' K'; } }]; }
 });
 var bV = L.pulsante('▶ Segui il percorso', function () { if (S.viva) { st.av = null; S.ferma(false); return; } if (L.quieto() || !o.via) { S.ridisegna(); return; } st.av = 0; S.avvia(); }, { classe: 'pri' }); S.barra.insertBefore(bV, S.barra.firstChild);
 B.sx.appendChild(S.el); var R1 = L.letture('abcd'.split('').map(function (k) { return { id: k, nome: k }; })); B.sx.appendChild(R1.el);
 function letture() {
  var c = st.cop, V = st.e === 'somma' ? [['ΔH della somma', c ? null : o.vuota ? '0' : segno(o.dH), st.p.u]].concat(st.p.u === 'kcal' ? [['in kJ', c ? null : segno(o.dH * 4.184), 'kJ']] : []) : st.e === 'forma' ? [['Σ ΔHf° reagenti', c ? null : kj(o.reag), 'kJ'], ['Σ ΔHf° prodotti', c ? null : kj(o.prod), 'kJ'], ['ΔH° reazione', c ? null : segno(o.dH), 'kJ']].concat(st.f.m ? [] : [['q per ' + num(st.m) + ' g', c ? null : num(o.q, 4), 'kJ']]) : [['T', kj(st.T), 'K'], ['ΔCp', segno(o.dCp), 'J/K'], ['ΔH° a 298,15 K', kj(st.x.dH), 'kJ'], ['ΔH° a T', c ? null : segno(o.dH), 'kJ']];
  'abcd'.split('').forEach(function (k, i) { if (!V[i]) { R1.mostra(k, false); return; } R1.mostra(k, true); R1.nome(k, V[i][0]); R1.metti(k, V[i][1], st.e === 'somma' && o.ok && !c ? 'ok' : '', V[i][2] || ''); });
 }

 /* ----- comandi ----- */
 var boxC = h('div', { style: 'display:contents' }), metodoEl = h('div'), carteEl = h('div'), sommaEl = h('div', { class: 'b5h-s', role: 'status' }), cT, cM, pE = L.scelta({ nome: 'Esperimento', riga: true, opzioni: [['somma', 'Somma reazioni'], ['forma', 'Formazioni'], ['altraT', 'Altra T']], val: 'somma', onch: function (e) { vai(e, {}); } });
 function vai(e, q) {
  st.e = e; pE.metti(e); geo = {}; if (e === 'somma') { st.p = q.p0 || (q.solo ? { u: q.solo[2], ob: scala(q.solo[0], q.K[0]), r: [[q.solo[0], q.solo[1]]] } : prob(q.p) || PROBLEMI[0]); st.K = q.K ? q.K.slice() : st.p.r.map(function (x, i) { return i ? 0 : 1; }); }
  if (e === 'forma') { st.f1 = q.f0 || form(q.r) || FORMAZIONI[0]; st.vap = q.vapore; st.m = q.m || parseFloat(st.f1.M.toPrecision(2)); } if (e === 'altraT') { st.x = q.x || temp(q.t) || TEMPERATURE[1]; st.T = q.T || 500; } comandi(); aggiorna();
 }
 function aggiorna() { if (S.viva) { st.av = null; S.ferma(false); } bV.hidden = st.e !== 'somma' || st.cop; calcola(); carte(); if (B.modoOra === 'esplora') L.passi(metodoEl, st.e === 'somma' ? metodoSomma(st.p, st.K) : st.e === 'forma' ? metodoForma(st.f1, st.vap, st.m) : metodoT(st.x, st.T)); S.ridisegna(); }
 function metteT(v) { st.T = L.limita(v, TS, 900); if (cT) cT.metti(Math.round(st.T)); aggiorna(); }
 function carte() {
  if (st.e !== 'somma' || st.cop) return; var fuoco = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-k'); carteEl.innerHTML = '';
  st.p.r.forEach(function (q, i) {
   var k = st.K[i], b = h('div', { class: 'b5h-b' }), r = h('div', { class: 'b5h' + (k ? '' : ' via'), role: 'group', 'aria-label': 'Reazione ' + (i + 1) }, [h('div', { class: 'b5h-r' }, [h('span', { class: 'b5h-n', style: 'background:' + L.SERIE[i % 8], text: String(i + 1) }), h('span', { text: scritta(k ? scala(q[0], k) : q[0]) })]), h('div', { class: 'b5h-h', text: k ? (k === 1 ? 'com’è' : (k < 0 ? 'invertita' : '') + (Math.abs(k) !== 1 ? (k < 0 ? ', ' : '') + 'per ' + coef(k).trim() : '')) + ': ΔH = ' + segno(k * q[1]) + ' ' + st.p.u : 'non usata (ΔH = ' + segno(q[1]) + ' ' + st.p.u + ')' }), b]);
   [['Inverti', 'inverti la reazione ' + (i + 1), function () { return k ? -k : -1; }], ['−1', 'togli una volta la reazione ' + (i + 1), function () { return k - 1; }], ['+1', 'aggiungi una volta la reazione ' + (i + 1), function () { return k + 1; }], ['×2', 'raddoppia', function () { return k ? k * 2 : 2; }], ['÷2', 'dimezza', function () { return k ? k / 2 : 0.5; }]].forEach(function (z, j) { var p = L.pulsante(z[0], function () { var v = z[2](); if (Math.abs(v) > 12 || (v && Math.abs(v) < 0.24)) return; st.K[i] = v; aggiorna(); L.annuncia('Somma: ' + scritta(o.netta) + (o.ok ? '. È la reazione cercata.' : '')); }, { aria: z[1] }); p.setAttribute('data-k', i + '-' + j); b.appendChild(p); }); carteEl.appendChild(r);
  });
  if (fuoco) { var f = carteEl.querySelector('[data-k="' + fuoco + '"]'); if (f) f.focus(); }
  function pezzo(v) { var a = []; for (var s in o.netta) if (o.netta[s] * v > 0) { var t = L.esc(coef(o.netta[s]) + s); a.push(o.residuo[s] ? '<mark title="non dovrebbe esserci in questa quantità">' + t + '</mark>' : t); } return a.join(' + ') || '…'; }
  sommaEl.className = 'b5h-s' + (o.ok ? ' ok' : ''); sommaEl.innerHTML = '<b>Somma:</b> ' + (o.vuota ? 'nessuna carta' : pezzo(-1) + ' → ' + pezzo(1)) + (o.ok ? '<br><b>✓ È la reazione cercata:</b> ΔH = ' + segno(o.dH) + ' ' + st.p.u : o.vuota ? '' : '<br><span class="lb-nt">Sottolineato: ciò che non torna ancora.</span>');
 }
 function comandi() {
  boxC.innerHTML = ''; cT = cM = null; var f = st.f, A = []; if (!f.exp) A.push(pE.el);
  if (st.e === 'somma') { if (!f.p) { A.push(L.menu({ nome: 'Problema', opzioni: PROBLEMI.map(function (p) { return [p.id, p.nome]; }), val: st.p.id, onch: function (v) { vai('somma', { p: v }); } }).el); if (st.p.nota) A.push(h('p', { class: 'lb-nt', text: st.p.nota })); } A.push(h('div', { class: 'b5h-o', html: '<b>Cerco:</b> ' + L.esc(scritta(st.p.ob)) })); A.push(carteEl); A.push(sommaEl); }
  if (st.e === 'forma') {
   if (!f.r) A.push(L.menu({ nome: 'Reazione', opzioni: FORMAZIONI.map(function (p) { return [p.id, p.nome]; }), val: st.f1.id, onch: function (v) { vai('forma', { r: v }); } }).el); A.push(h('div', { class: 'b5h-o', text: scritta(mappa(st.f1)) }));
   A.push(h('table', { class: 'b5h-t', html: '<caption>ΔHf° in kJ/mol</caption><tr>' + st.f1.s.map(function (x) { return '<th scope="col">' + L.esc(x[0]) + '</th>'; }).join('') + '</tr><tr>' + st.f1.s.map(function (x) { return '<td>' + (x[2] ? kj(x[2]) : '0') + '</td>'; }).join('') + '</tr>' }));
   var acq = st.f1.s.filter(function (x) { return /^H₂O\(/.test(x[0]) && x[1] > 0; })[0]; if (acq && !f.vap) A.push(L.scelta({ nome: 'Acqua che si forma', riga: true, opzioni: [['l', 'acqua liquida'], ['g', 'acqua vapore']], val: (st.vap === undefined ? acq[0] === 'H₂O(g)' : st.vap) ? 'g' : 'l', onch: function (v) { st.vap = v === 'g' ? (acq[0] === 'H₂O(l)' ? true : undefined) : acq[0] === 'H₂O(g)' ? false : undefined; aggiorna(); } }).el);
   if (!f.m) { cM = L.cursore({ nome: 'Massa di ' + st.f1.s[0][0].replace(/\((g|l|s)\)/, ''), min: 1, max: 2000, log: true, val: st.m, unita: 'g', numero: true, minVero: 0.01, onch: function (v) { st.m = v; aggiorna(); } }); A.push(cM.el); }
  }
  if (st.e === 'altraT') { if (!f.x) A.push(L.menu({ nome: 'Reazione', opzioni: TEMPERATURE.map(function (p) { return [p.id, p.nome]; }), val: st.x.id, onch: function (v) { vai('altraT', { t: v, T: v === 'appunti' ? 398.15 : st.T }); } }).el); if (st.x.t) A.push(h('div', { class: 'b5h-o', text: st.x.t })); if (!f.T) { cT = L.cursore({ nome: 'Temperatura', min: 298.15, max: 900, val: st.T, unita: 'K', numero: true, dec: 0, onch: metteT }); A.push(cT.el); } }
  boxC.appendChild(L.gruppo(null, A)); if (f.metodo) return; boxC.appendChild(L.gruppo('Come si fa nel compito', [metodoEl], { chiuso: false }));
  boxC.appendChild(L.gruppo('Come leggere la figura', [h('p', { class: 'lb-nt', html: { somma: 'Ogni tratto orizzontale è <b>ciò che c’è nel recipiente</b> dopo un passo; le frecce colorate sono le carte. La freccia a destra va direttamente dall’inizio alla fine: è lunga come la somma delle altre, perché <b>H è una funzione di stato</b> e non dipende dalla strada. Una sostanza che c’è sia all’inizio sia alla fine (spesso un po’ di O₂ in più) ha fatto solo da spettatrice e si semplifica.', forma: 'Si immagina di smontare i reagenti negli elementi e di rimontarli nei prodotti. La differenza tra i due livelli è ΔH°. Più un composto sta in basso, più è stabile rispetto ai suoi elementi.', altraT: 'Scaldando, l’entalpia di reagenti e prodotti sale, ognuna con pendenza pari alla sua capacità termica. ΔH° a una certa temperatura è la <b>distanza</b> tra le due rette: se sono quasi parallele cambia poco, e per questo spesso si considera costante.' }[st.e] })], { chiuso: true }));
 }

 /* ----- modi ----- */
 function sfidaSomma(id, testo, aiuto, spiega) { return { nome: { 'slide 23': 'Da carbonio a CO', 'P5.12 b': 'Una mole di NO₂', libro: 'Il glucosio dagli elementi', 'P5.3': 'Compito del 13/09/2024' }[id], testo: testo, prepara: function () { st.f = { exp: 1, p: 1, metodo: 1 }; vai('somma', { p: id }); }, verifica: function () { return { ok: o.ok, testo: o.vuota ? 'Nessuna carta usata.' : 'La somma è ' + L.esc(scritta(o.netta)) + '.' }; }, aiuto: aiuto, mostra: function () { st.K = prob(id).k.slice(); aggiorna(); }, spiega: spiega }; }
 var SFIDE = [
  sfidaSomma('slide 23', 'Combina le due carte e ottieni <b>C + ½ O₂ → CO</b>.', 'CO deve stare a destra, e CO₂ deve sparire.', '(1) meno (2): −393,5 + 283,0 = −110,5 kJ.'),
  sfidaSomma('P5.12 b', 'Ottieni la reazione di <b>formazione di una mole di NO₂</b>: ½ N₂ + O₂ → NO₂.', 'Prima ottieni 2 NO₂, poi dimezza tutto.', 'Metà di (1) più metà di (2): 90,25 − 57,05 = +33,2 kJ/mol.'),
  sfidaSomma('P5.3', 'Ottieni <b>C₂H₅OH + ½ O₂ → CH₃CHO + H₂O</b> dalle due combustioni.', 'L’acetaldeide è un prodotto: la sua combustione va invertita.', '−326,7 + 278,9 = −47,8 kcal, cioè −200 kJ.'),
  sfidaSomma('libro', 'Ottieni la <b>formazione del glucosio</b> dagli elementi.', 'Inverti la combustione, poi servono 6 CO₂ e 6 H₂O da far sparire.', '+2808 − 6·393,51 − 6·285,83 = −1268 kJ/mol.'),
  { nome: 'Calore su ordinazione', testo: 'Quanti grammi di <b>metanolo</b> bisogna bruciare per avere <b>500 kJ</b>? (acqua liquida, margine 2%)', prepara: function () { st.f = { exp: 1, r: 1, vap: 1, metodo: 1 }; vai('forma', { r: 'metanolo', m: 5 }); }, verifica: function () { return { ok: Math.abs(o.q / -500 - 1) <= 0.02, testo: num(st.m) + ' g danno ' + num(-o.q) + ' kJ.' }; }, aiuto: 'ΔH° = −726,7 kJ per mole, e una mole sono 32,04 g.', mostra: function () { st.m = 500 / 726.7 * 32.042; if (cM) cM.metti(parseFloat(st.m.toPrecision(3))); aggiorna(); }, spiega: '500/726,7 = 0,688 mol, per 32,04 g/mol fa 22,0 g.' },
  { nome: 'Cento tondi', testo: 'A quale temperatura la sintesi dell’ammoniaca ha <b>ΔH° = −100,0 kJ</b>? (margine 5 K)', prepara: function () { st.f = { exp: 1, x: 1, metodo: 1 }; vai('altraT', { t: 'nh3', T: 330 }); }, verifica: function () { return { ok: Math.abs(st.T - (TS + (-100 + 92.22) * 1000 / o.dCp)) <= 5, testo: 'A ' + dec(st.T, 0) + ' K ΔH° = ' + dec(o.dH, 1) + ' kJ.' }; }, aiuto: 'Serve una correzione di −7,78 kJ con ΔCp = −45,5 J/K.', mostra: function () { metteT(TS + (-100 + 92.22) * 1000 / o.dCp); }, spiega: 'T = 298 + 7780/45,5 = 469 K. In quasi 200 gradi ΔH° è cambiata solo dell’8%.' }
 ];
 var modi = L.guida(B, { esito: esito, domanda: domanda, sfide: SFIDE, prepara: function () { st.cop = false; st.f = {}; }, esplora: function () { vai('somma', {}); },
  copri: function (q) { st.cop = true; st.f = { exp: 1, metodo: 1, p: 1, r: 1, vap: 1, m: q.tipo !== 'calore', x: 1, T: 1 }; vai(q.e, q); boxC.innerHTML = ''; }, scopri: function () { st.cop = false; aggiorna(); } });
 B.dx.appendChild(boxC); var k0 = dati && (prob(dati) ? ['somma', { p: dati }] : form(dati) ? ['forma', { r: dati }] : temp(dati) ? ['altraT', { t: dati }] : null); if (dati === 'P5.8') k0 = ['forma', { r: 'slide 31' }]; if (dati === 'P5.2') k0 = ['forma', { r: 'P5.1' }]; vai(k0 ? k0[0] : 'somma', k0 ? k0[1] : {});
 return { S: S, st: st, B: B };
}

g.B5LAB = g.B5LAB || {};
g.B5LAB.entalpie = { mount: mount, _core: { PROBLEMI: PROBLEMI, prob: prob, FORMAZIONI: FORMAZIONI, form: form, TEMPERATURE: TEMPERATURE, temp: temp, VAP: VAP, ZERO: ZERO, coef: coef, scala: scala, somma: somma, scritta: scritta, combina: combina, percorso: percorso, dHform: dHform, mappa: mappa, kirch: kirch, metodoSomma: metodoSomma, metodoForma: metodoForma, metodoT: metodoT, domanda: domanda } };
if (typeof module !== 'undefined') module.exports = g.B5LAB.entalpie;
})(typeof window !== 'undefined' ? window : globalThis);
