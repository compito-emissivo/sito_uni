/* Atlante visivo · Chimica, Blocco 6: quattro laboratori "prevedi e verifica".
 *  - equilibrio: Q contro K e Le Châtelier su reazioni d'esame (disturbo → previsione → evoluzione calcolata);
 *  - ph: pH di acidi, basi e sali con il metodo d'esame (verifiche X ≤ A/50) confrontato con il calcolo esatto;
 *  - kps: solubilità molare, ione comune, miscelazione con Q contro Kps;
 *  - pila: due semicelle a scelta, Nernst, catodo/anodo, K, ΔG, scarica fino a E = 0 e tempo con Faraday.
 * TUTTI i numeri vengono da B6CORE (core.js), verificato in tests/core_b6_test.js e tests/atlante_b6_test.js.
 * Contratto: window.AtlasB6 = {version, tools, mount(el, opts), _core}; opts.onResult('atlas-b6-<tool>-<n>', ok). */
(function (g) {
'use strict';
var C = g.B6CORE;
if (!C && typeof require !== 'undefined') { require('./core.js'); C = g.B6CORE; }
var num = C.num;

/* ---------- dati degli strumenti (fonti dichiarate) ---------- */
/* Reazioni del laboratorio: K e T dagli appelli, dalle esercitazioni o dagli esempi degli appunti. dH in J/mol se noto. */
var REAZIONI = [
 { id: 'hi', nome: 'H₂ + I₂ ⇌ 2 HI', sp: [['H₂', -1, 'g'], ['I₂', -1, 'g'], ['HI', 2, 'g']], K: 50, T: 730, n0: [1, 1, 0], V: 5, fonte: 'Kc = 50 a 730 K (appunti, problema 6.11); Δn = 0 quindi Kp = Kc', dH: null },
 { id: 'n2o4', nome: 'N₂O₄ ⇌ 2 NO₂', sp: [['N₂O₄', -1, 'g'], ['NO₂', 2, 'g']], K: 0.150, T: 298.15, n0: [0.10, 0], V: 2, fonte: 'Kp = 0,150 a 25 °C (appunti, problema 6.13); ΔH° = +57,2 kJ da ΔH°f di NO₂ (33,2) e N₂O₄ (9,16 kJ/mol), tabelle standard', dH: 57200 },
 { id: 'pcl5', nome: 'PCl₅ ⇌ PCl₃ + Cl₂', sp: [['PCl₅', -1, 'g'], ['PCl₃', 1, 'g'], ['Cl₂', 1, 'g']], K: 0.307, T: 300, n0: [0.2, 0.1, 0.2], V: 15, fonte: 'K = 0,307 a 300 K (appello 16/02/2024)', dH: null },
 { id: 'cocl2', nome: 'COCl₂ ⇌ CO + Cl₂', sp: [['COCl₂', -1, 'g'], ['CO', 1, 'g'], ['Cl₂', 1, 'g']], K: 0.046, T: 668.15, n0: [0, 0.1, 0.1], V: 5, fonte: 'K = 4,6·10⁻² a 395 °C (appello 16/11/2024)', dH: null },
 { id: 'nh3', nome: 'N₂ + 3 H₂ ⇌ 2 NH₃', sp: [['N₂', -1, 'g'], ['H₂', -3, 'g'], ['NH₃', 2, 'g']], K: 1.9e-4, T: 673.15, n0: [0.1, 0.04, 0.02], V: 1, fonte: 'K = 1,9·10⁻⁴ a 400 °C (Esercitazione 4, es. 3); ΔH° = −92,2 kJ (appunti p. 229)', dH: -92200 },
 { id: 'cw', nome: 'C(s) + H₂O ⇌ H₂ + CO', sp: [['C', -1, 's'], ['H₂O', -1, 'g'], ['H₂', 1, 'g'], ['CO', 1, 'g']], K: 10.5, T: 973.15, n0: [1.5, 1.2, 1, 1.2], V: 10, fonte: 'K = 10,5 a 700 °C (appelli 07/06/2024 e 30/01/2026)', dH: null },
 { id: 'caco3', nome: 'CaCO₃(s) ⇌ CaO(s) + CO₂', sp: [['CaCO₃', -1, 's'], ['CaO', 1, 's'], ['CO₂', 1, 'g']], K: 0.25, T: 900, n0: [0.05, 0, 0], V: 10, fonte: 'K = 0,25 a 900 K (appunti, esempio 4: K inventata a scopo didattico)', dH: null },
 { id: 'nh4hs', nome: 'NH₄HS(s) ⇌ NH₃ + H₂S', sp: [['NH₄HS', -1, 's'], ['NH₃', 1, 'g'], ['H₂S', 1, 'g']], K: 0.05, T: 298.15, n0: [0.02, 0.02, 0.04], V: 4, fonte: 'K = 5·10⁻² a 25 °C (appello 28/06/2024)', dH: null }
];
function rxDi(R, K) { return { sp: R.sp.map(function (s) { return { f: s[0], nu: s[1], ph: s[2] }; }), K: K === undefined ? R.K : K }; }
function espressioneK(R) {
 var num_ = [], den = [];
 R.sp.forEach(function (s) { if (s[2] === 's') return; var t = 'p(' + s[0] + ')' + (Math.abs(s[1]) > 1 ? sup(Math.abs(s[1])) : ''); (s[1] > 0 ? num_ : den).push(t); });
 return (num_.join('·') || '1') + (den.length ? ' / ' + den.join('·') : '');
}
var SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function sup(n) { return String(n).split('').map(function (d) { return SUPS[+d]; }).join(''); }

/* Acidi e basi deboli (slide 18 p. 10, appunti p. 232) */
var ACIDI = [['HClO₂', 1.50e-2], ['HF', 6.80e-4], ['HCOOH', 1.80e-4], ['CH₃COOH', 1.75e-5], ['HClO', 2.30e-11]];
var BASI = [['metilammina', 4.60e-4], ['NH₃', 1.75e-5], ['idrazina', 1.70e-6], ['anilina', 4.30e-10]];
/* Sali poco solubili: [nome, x, y, Kps, formula per la massa molare, catione, anione, fonte] */
var SALI = [
 ['AgCl', 1, 1, 1.8e-10, 'AgCl', 'Ag⁺', 'Cl⁻', 'slide 19 p. 6'], ['AgBr', 1, 1, 5.4e-13, 'AgBr', 'Ag⁺', 'Br⁻', 'slide 19 p. 6'], ['AgI', 1, 1, 8.5e-17, 'AgI', 'Ag⁺', 'I⁻', 'slide 19 p. 6'],
 ['BaSO₄', 1, 1, 1.1e-10, 'BaSO4', 'Ba²⁺', 'SO₄²⁻', 'slide 19 p. 6'], ['CaCO₃', 1, 1, 5.0e-9, 'CaCO3', 'Ca²⁺', 'CO₃²⁻', 'slide 19 p. 6'], ['BaCO₃', 1, 1, 8.1e-9, 'BaCO3', 'Ba²⁺', 'CO₃²⁻', 'slide 19 p. 17'],
 ['FeCO₃', 1, 1, 3.1e-11, 'FeCO3', 'Fe²⁺', 'CO₃²⁻', 'appello 19/07/2024'], ['PbCl₂', 1, 2, 1.2e-5, 'PbCl2', 'Pb²⁺', 'Cl⁻', 'slide 19 p. 6'], ['CaF₂', 1, 2, 4.0e-11, 'CaF2', 'Ca²⁺', 'F⁻', 'slide 19 p. 8'],
 ['MgF₂', 1, 2, 4 * Math.pow(1.17e-3, 3), 'MgF2', 'Mg²⁺', 'F⁻', 'da s = 1,17·10⁻³ M (appello 16/11/2024)'], ['Mg(OH)₂', 1, 2, 5.6e-12, 'Mg(OH)2', 'Mg²⁺', 'OH⁻', 'appunti, problema 6.21'],
 ['Ag₂CrO₄', 2, 1, 1.1e-12, 'Ag2CrO4', 'Ag⁺', 'CrO₄²⁻', 'slide 19 p. 6']
];
/* Coppie redox (potenziali standard di riduzione a 25 °C, V): appunti p. 246 e p. 255. */
var COPPIE = [
 { id: 'ag', nome: 'Ag⁺/Ag', E0: 0.80, n: 1, el: 'Ag', sp: [['Ag⁺', -1, 0.1], ['Ag', 1, 's']] },
 { id: 'fe32', nome: 'Fe³⁺/Fe²⁺ (Pt)', E0: 0.77, n: 1, el: 'Pt', sp: [['Fe³⁺', -1, 0.1], ['Fe²⁺', 1, 0.1]] },
 { id: 'cu', nome: 'Cu²⁺/Cu', E0: 0.34, n: 2, el: 'Cu', sp: [['Cu²⁺', -1, 0.1], ['Cu', 1, 's']] },
 { id: 'cu21', nome: 'Cu²⁺/Cu⁺ (Pt)', E0: 0.153, n: 1, el: 'Pt', sp: [['Cu²⁺', -1, 0.1], ['Cu⁺', 1, 0.1]] },
 { id: 'h', nome: 'H⁺/H₂ (Pt, 1 atm)', E0: 0, n: 2, el: 'Pt', sp: [['H⁺', -2, 0.1], ['H₂', 1, 'g']] },
 { id: 'ni', nome: 'Ni²⁺/Ni', E0: -0.25, n: 2, el: 'Ni', sp: [['Ni²⁺', -1, 0.1], ['Ni', 1, 's']], nota: 'valore degli esercizi; la tabella della slide 20 riporta −0,28 V' },
 { id: 'co', nome: 'Co²⁺/Co', E0: -0.28, n: 2, el: 'Co', sp: [['Co²⁺', -1, 0.1], ['Co', 1, 's']] },
 { id: 'fe2', nome: 'Fe²⁺/Fe', E0: -0.44, n: 2, el: 'Fe', sp: [['Fe²⁺', -1, 0.1], ['Fe', 1, 's']] },
 { id: 'zn', nome: 'Zn²⁺/Zn', E0: -0.76, n: 2, el: 'Zn', sp: [['Zn²⁺', -1, 0.1], ['Zn', 1, 's']] },
 { id: 'al', nome: 'Al³⁺/Al', E0: -1.66, n: 3, el: 'Al', sp: [['Al³⁺', -1, 0.1], ['Al', 1, 's']] }
];
function semicella(cp, conc, V) {
 return { E0: cp.E0, n: cp.n, V: V, sp: cp.sp.map(function (s, i) { return s[2] === 's' ? { nome: s[0], nu: s[1], ph: 's' } : s[2] === 'g' ? { nome: s[0], nu: s[1], ph: 'g', p: 1 } : { nome: s[0], nu: s[1], c: conc[i] }; }) };
}

/* ---------- funzioni pure degli strumenti (testate) ---------- */
/* Applica un disturbo allo stato di equilibrio. Restituisce il nuovo stato iniziale {n, V, T, K, nota}. */
function disturbo(R, st, tipo, i) {
 var n = st.n.slice(), V = st.V, T = st.T, K = st.K, nota = '';
 if (tipo === 'aggiungi') { var add = Math.max(0.05, Math.round(n[i] * 0.5 * 1000) / 1000 || 0.05); n[i] += add; nota = 'aggiunte ' + num(add, 2) + ' mol di ' + R.sp[i][0]; }
 else if (tipo === 'comprimi') { V = V / 2; nota = 'volume dimezzato (' + num(V, 3) + ' L)'; }
 else if (tipo === 'espandi') { V = V * 2; nota = 'volume raddoppiato (' + num(V, 3) + ' L)'; }
 else if (tipo === 'scalda' || tipo === 'raffredda') { var T2 = T + (tipo === 'scalda' ? 50 : -50); K = C.vantHoff(K, R.dH, T, T2); nota = 'T da ' + num(T, 3) + ' a ' + num(T2, 3) + ' K: K passa da ' + num(st.K) + ' a ' + num(K); T = T2; }
 else if (tipo === 'catalizzatore') nota = 'aggiunto un catalizzatore: K e Q non cambiano';
 else if (tipo === 'inerte') nota = 'aggiunto gas inerte a volume costante: le pressioni parziali non cambiano';
 return { n: n, V: V, T: T, K: K, nota: nota };
}
/* verso previsto da Q contro K dopo il disturbo (quello che lo studente deve indovinare) */
function versoDopo(R, s) {
 var rx = rxDi(R, s.K), e = C.equilibrio(rx, s.n.map(function (x, i) { return R.sp[i][2] === 's' && x === Infinity ? Infinity : x; }), { V: s.V, T: s.T });
 var rel = Math.abs(e.xi) / (1e-12 + s.n.reduce(function (a, b) { return a + (isFinite(b) ? b : 0); }, 0));
 return { verso: rel < 1e-9 ? 'nessuno' : e.xi > 0 ? 'destra' : 'sinistra', eq: e };
}
/* casi del laboratorio di pH: restituiscono {sistema per hEsatto, metodo d'esame} */
function casoPH(tipo, a) {
 var C1 = a.C, s, m, passi = [], h, oh;
 if (tipo === 'af') { s = { ca: C1 }; m = C.metodoAcidoForte(C1); h = m.h; passi = m.passi; }
 else if (tipo === 'bf') { var cb = C1 * (a.nOH || 1); s = { cb: cb }; m = C.metodoAcidoForte(cb); oh = m.h; h = C.KW / oh; passi = m.passi.map(function (p) { return p.replace(/H₃O⁺/g, 'OH⁻'); }); if ((a.nOH || 1) > 1) passi.unshift('ogni unità libera ' + a.nOH + ' OH⁻: [OH⁻] iniziale = ' + a.nOH + '·C = ' + num(cb)); }
 else if (tipo === 'ad') { s = { acidi: [[C1, a.K]] }; m = C.metodoDebole(C1, a.K); h = m.x; passi = m.passi; }
 else if (tipo === 'bd') { s = { basi: [[C1, a.K]] }; m = C.metodoDebole(C1, a.K); oh = m.x; h = C.KW / oh; passi = m.passi.map(function (p) { return p + ' (qui x = [OH⁻])'; }); }
 else if (tipo === 'sa') { var Ki = C.KW / a.K; s = { cb: C1, acidi: [[C1, a.K]] }; m = C.metodoDebole(C1, Ki); oh = m.x; h = C.KW / oh; passi = ['l’anione è la base coniugata dell’acido debole: Ki = Kw/Ka = ' + num(Ki)].concat(m.passi.map(function (p) { return p + ' (x = [OH⁻])'; })); }
 else if (tipo === 'sb') { var Kj = C.KW / a.K; s = { ca: C1, basi: [[C1, a.K]] }; m = C.metodoDebole(C1, Kj); h = m.x; passi = ['il catione è l’acido coniugato della base debole: Ki = Kw/Kb = ' + num(Kj)].concat(m.passi.map(function (p) { return p + ' (x = [H₃O⁺])'; })); }
 else if (tipo === 'sn') { s = { ca: C1, cb: C1 }; h = 1e-7; passi = ['catione da base forte e anione da acido forte: nessuna idrolisi, pH = 7']; m = { approx: true }; }
 return { s: s, h: h, passi: passi, approx: m.approx, hEx: C.hEsatto(s) };
}
function zonaPH(p) { return p < 6.995 ? 'acido' : p > 7.005 ? 'basico' : 'neutro'; }
function classeSolubilita(gL) { return gL >= 10 ? 'solubile' : gL >= 0.1 ? 'poco solubile' : 'insolubile'; }   // soglie: appunti p. 237

/* ---------- interfaccia ---------- */
var CSS = '.b6 .pn{background:#0f1730;border:1px solid var(--bd);border-radius:12px;padding:12px;margin:10px 0}' +
 '.b6 .kv{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-size:14px}.b6 .kv b{color:var(--hd);font-weight:600}' +
 '.b6 .ctr{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}.b6 label{font-size:14px;color:var(--mu)}' +
 '.b6 input[type=number]{width:105px}.b6 .q{border-left:3px solid var(--ac);padding:6px 10px;margin:8px 0}.b6 .cov{filter:blur(6px);user-select:none}' +
 '.b6 .esito{font-weight:600;margin:6px 0}.b6 .ok{color:var(--ok)}.b6 .no{color:var(--rv)}.b6 .pass{margin:4px 0 0 0;padding-left:18px;font-size:14px}' +
 '.b6 svg text{fill:var(--tx);font:12px system-ui,sans-serif}.b6 .nt{color:var(--mu);font-size:13px}.b6 h3{color:var(--hd);margin:6px 0}';
function h(tag, attrs, kids) {
 var e = document.createElement(tag), k;
 for (k in attrs || {}) { if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k.slice(0, 2) === 'on') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); }
 (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
 return e;
}
function stile() { if (!document.getElementById('b6css')) { var s = document.createElement('style'); s.id = 'b6css'; s.textContent = CSS; document.head.appendChild(s); } }

/* I laboratori stanno in lab_equilibrio.js, lab_ph.js, lab_kps.js e lab_pila.js (B6LAB); qui restano i dati e le funzioni pure. */
var TOOLS = [
 { id: 'equilibrio', title: 'Laboratorio dell’equilibrio (Q contro K, Le Châtelier)', desc: 'Molecole in un recipiente con pistone: disturba il sistema e guarda Q tornare uguale a K. Con i dati dei compiti.', units: ['d17-3', 'd17-1', 'd17-2'], m: function (el, rep, dati) { g.B6LAB.equilibrio.mount(el, rep, dati); } },
 { id: 'ph', title: 'Laboratorio del pH', desc: 'Becher con pH-metro e lente sugli ioni: acidi, basi, sali, diluizioni e miscele, con il metodo del compito.', units: ['d18-3', 'd18-2', 'd18-4'], m: function (el, rep, dati) { g.B6LAB.ph.mount(el, rep, dati); } },
 { id: 'kps', title: 'Solubilità e Kps', desc: 'Sciogli un sale, mescola due soluzioni, separa due ioni: Q contro Kps con il solido che si forma davvero.', units: ['d19-2', 'd19-1', 'd19-3'], m: function (el, rep, dati) { g.B6LAB.kps.mount(el, rep, dati); } },
 { id: 'pila', title: 'Costruisci una pila (Nernst e scarica)', desc: 'Due semicelle, ponte salino e voltmetro: chiudi il circuito e guarda elettroni, ioni, masse e fem fino a pila scarica.', units: ['d20-4', 'd20-1', 'd20-2', 'd20-3'], m: function (el, rep, dati) { g.B6LAB.pila.mount(el, rep, dati); } }
];
function mount(el, opts) {
 opts = opts || {}; stile(); el.innerHTML = ''; el.classList.add('b6');
 var cont = {}, nav = h('div', { class: 'sub' }), body = h('div', { class: 'card' }), cur = opts.tool && TOOLS.some(function (t) { return t.id === opts.tool; }) ? opts.tool : TOOLS[0].id;
 el.appendChild(h('h2', { text: 'Laboratori del Blocco 6' })); el.appendChild(nav); el.appendChild(body);
 function apri(id) {
  cur = id; nav.innerHTML = '';
  TOOLS.forEach(function (t) { nav.appendChild(h('button', { class: 'pill' + (t.id === id ? ' on' : ''), text: t.title, onclick: function () { apri(t.id); } })); });
  body.innerHTML = ''; var t = TOOLS.filter(function (x) { return x.id === id; })[0];
  cont[id] = cont[id] || 0;
  t.m(body, function (ok) { if (typeof opts.onResult === 'function') opts.onResult('atlas-b6-' + id + '-' + (++cont[id]), ok); }, id === opts.tool ? opts.dati : undefined);
 }
 apri(cur);
}

g.AtlasB6 = {
 version: '2.0',
 stile: stile,
 tools: TOOLS.map(function (t) { return { id: t.id, title: t.title, units: t.units, desc: t.desc }; }),
 mount: mount,
 _core: { C: C, REAZIONI: REAZIONI, ACIDI: ACIDI, BASI: BASI, SALI: SALI, COPPIE: COPPIE, rxDi: rxDi, espressioneK: espressioneK, disturbo: disturbo, versoDopo: versoDopo, casoPH: casoPH, zonaPH: zonaPH, classeSolubilita: classeSolubilita, semicella: semicella }
};
})(typeof window !== 'undefined' ? window : globalThis);
