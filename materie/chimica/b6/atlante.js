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
function numIn(val, step, on, alCambio) { var i = h('input', { type: 'number', step: step || 'any', value: val }); i[alCambio ? 'onchange' : 'oninput'] = function () { var v = parseFloat(i.value.replace(',', '.')); if (isFinite(v) && v >= 0) on(v); }; return i; }
function sel(opts, val, on) { var s = h('select'); opts.forEach(function (o) { var op = h('option', { value: o[0], text: o[1] }); if (String(o[0]) === String(val)) op.selected = true; s.appendChild(op); }); s.onchange = function () { on(s.value); }; return s; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

/* Domanda "prevedi e verifica" generica: opzioni, risposta corretta calcolata, callback per lo svelamento */
function domanda(box, testo, opzioni, giusta, spiega, report, poi) {
 var q = h('div', { class: 'q' }, [h('div', { text: testo })]), riga = h('div', { class: 'ctr' }), es = h('div');
 opzioni.forEach(function (o) {
  riga.appendChild(h('button', { class: 'b', text: o[1], onclick: function () {
   var ok = o[0] === giusta;
   Array.prototype.forEach.call(riga.children, function (b) { b.disabled = true; });
   es.innerHTML = '<div class="esito ' + (ok ? 'ok' : 'no') + '">' + (ok ? '✅ Giusto' : '❌ No: ' + esc(opzioni.filter(function (x) { return x[0] === giusta; })[0][1])) + '</div><div class="nt">' + spiega + '</div>';
   report(ok); if (poi) poi(ok);
  } }));
 });
 q.appendChild(riga); q.appendChild(es); box.appendChild(q);
}

/* ===== strumento 1: laboratorio dell'equilibrio ===== */
function mountEquilibrio(el, rep) {
 var st = { r: 0 }, root = h('div'), ctr = h('div', { class: 'pn' }), out = h('div', { class: 'pn' }), dist = h('div', { class: 'pn' });
 el.appendChild(h('div', { class: 'nt', html: 'Scegli una reazione d’esame, fissa le moli iniziali e il volume, porta all’equilibrio. Poi <b>disturba</b> il sistema: prima di vedere Q prevedi verso dove evolverà.' }));
 root.appendChild(ctr); root.appendChild(out); root.appendChild(dist); el.appendChild(root);
 function reset() {
  var R = REAZIONI[st.r]; giro++;
  st.n0 = R.n0.slice(); st.V = R.V; st.T = R.T; st.K = R.K; st.fase = 'iniziale'; st.eq = null; st.prima = null;
  disegnaCtr(); calcola();
 }
 function disegnaCtr() {
  var R = REAZIONI[st.r]; ctr.innerHTML = '';
  ctr.appendChild(h('div', { class: 'ctr' }, [h('label', { text: 'Reazione ' }), sel(REAZIONI.map(function (x, i) { return [i, x.nome]; }), st.r, function (v) { st.r = +v; reset(); })]));
  ctr.appendChild(h('div', { class: 'nt', text: 'Fonte: ' + R.fonte + '. K con le pressioni in atm (convenzione del corso).' }));
  var r = h('div', { class: 'ctr' });
  R.sp.forEach(function (s, i) { r.appendChild(h('label', { text: s[0] + (s[2] === 's' ? ' (s)' : '') + ' mol' })); r.appendChild(numIn(st.n0[i], 0.01, function (v) { st.n0[i] = v; })); });
  r.appendChild(h('label', { text: 'V (L)' })); r.appendChild(numIn(st.V, 0.5, function (v) { if (v > 0) st.V = v; }));
  r.appendChild(h('button', { class: 'b', text: '⚖ Porta all’equilibrio', onclick: function () { st.fase = 'iniziale'; calcola(); } }));
  ctr.appendChild(r);
 }
 function calcola() {
  var R = REAZIONI[st.r];
  st.prima = { n: st.n0.slice(), V: st.V, T: st.T, K: st.K };
  try { st.eq = C.equilibrio(rxDi(R, st.K), st.n0, { V: st.V, T: st.T }); } catch (e) { out.innerHTML = '<div class="no">Quantità non valide: serve almeno una specie gassosa da entrambi i lati o un solido presente.</div>'; return; }
  st.fase = 'eq'; anima(st.prima.n, st.eq.n, function () { disegnaDist(); });
 }
 function svg(nA, nB, Qv, K, coperto) {
  var R = REAZIONI[st.r], W = 520, H = 205, max = Math.max.apply(null, nA.concat(nB).filter(isFinite).concat([1e-9])), bw = Math.min(70, (W - 40) / R.sp.length - 20), s = '';
  R.sp.forEach(function (sp, i) {
   var x = 30 + i * ((W - 40) / R.sp.length), a = isFinite(nA[i]) ? nA[i] : 0, b = isFinite(nB[i]) ? nB[i] : 0, ha = a / max * 110, hb = b / max * 110;
   s += '<rect x="' + x + '" y="' + (130 - ha) + '" width="' + bw + '" height="' + ha + '" fill="none" stroke="#aab4d8" stroke-dasharray="4 3"/>';
   s += '<rect x="' + (x + 6) + '" y="' + (130 - hb) + '" width="' + (bw - 12) + '" height="' + hb + '" fill="' + (sp[1] < 0 ? '#4ad2ff' : '#ffd24a') + '" opacity=".85"/>';
   s += '<text x="' + (x + bw / 2) + '" y="148" text-anchor="middle">' + sp[0] + '</text><text x="' + (x + bw / 2) + '" y="163" text-anchor="middle">' + (sp[2] === 's' && !isFinite(b) ? 'ecc.' : num(b, 3)) + ' mol</text>';
  });
  // bussola Q/K su scala logaritmica
  var lk = Math.log10(K), lq = Math.log10(Qv), span = 4, px = function (l) { return 260 + Math.max(-span, Math.min(span, l - lk)) / span * 220; };
  s += '<line x1="40" y1="180" x2="480" y2="180" stroke="#2a3358"/><line x1="260" y1="172" x2="260" y2="188" stroke="#3ccf8e" stroke-width="3"/><text x="266" y="176">K</text>';
  if (!coperto && isFinite(lq)) s += '<circle cx="' + px(lq) + '" cy="180" r="6" fill="#ff9a3c"/><text x="' + px(lq) + '" y="200" text-anchor="middle">Q</text>';
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="max-width:560px">' + s + '</svg>';
 }
 var giro = 0; // ogni nuova animazione (o cambio di reazione) annulla la precedente
 function anima(da, a, fine) {
  var t0 = null, dur = 700, mio = ++giro;
  function step(ts) {
   if (mio !== giro) return;
   if (!t0) t0 = ts; var f = Math.min(1, (ts - t0) / dur), m = da.map(function (x, i) { return isFinite(x) ? x + (a[i] - x) * f : x; });
   disegnaOut(m, f < 1); if (f < 1 && g.requestAnimationFrame) g.requestAnimationFrame(step); else { disegnaOut(a, false); if (fine) fine(); }
  }
  if (g.requestAnimationFrame) g.requestAnimationFrame(step); else { disegnaOut(a, false); if (fine) fine(); }
 }
 function disegnaOut(n, inCorso) {
  var R = REAZIONI[st.r], rx = rxDi(R, st.K), stt = { V: st.V, T: st.T }, Qv = C.Q(rx, n, stt), e = st.eq;
  out.innerHTML = '<h3>' + R.nome + ' · T = ' + num(st.T, 4) + ' K · V = ' + num(st.V, 3) + ' L</h3>' +
   '<div class="kv"><b>K</b><span>' + espressioneK(R) + ' = ' + num(st.K) + '</span><b>Q</b><span>' + (inCorso ? '…' : num(Qv)) + '</span>' +
   (e && !inCorso ? '<b>Esito</b><span>' + (e.raggiunto ? 'equilibrio raggiunto (Q = K)' : 'il solido ' + R.sp[e.esaurito][0] + ' si esaurisce prima: equilibrio NON raggiunto (Q ≠ K)') + '</span><b>P totale</b><span>' + num(n.reduce(function (a, x, i) { return a + (R.sp[i][2] === 'g' ? x : 0); }, 0) * C.R_ATM * st.T / st.V) + ' atm</span>' : '') + '</div>' +
   svg(st.prima.n, n, Qv, st.K, false) + '<div class="nt">Barre tratteggiate: prima · piene: adesso. In basso la "bussola": Q a sinistra di K ⇒ la reazione va a destra.</div>';
 }
 function disegnaDist() {
  var R = REAZIONI[st.r]; dist.innerHTML = '<h3>Disturba l’equilibrio</h3>';
  var r = h('div', { class: 'ctr' });
  R.sp.forEach(function (s, i) { r.appendChild(h('button', { class: 'b', text: '+ ' + s[0], onclick: function () { prova('aggiungi', i); } })); });
  r.appendChild(h('button', { class: 'b', text: 'V ÷ 2', onclick: function () { prova('comprimi'); } }));
  r.appendChild(h('button', { class: 'b', text: 'V × 2', onclick: function () { prova('espandi'); } }));
  if (R.dH) { r.appendChild(h('button', { class: 'b', text: 'T + 50 K', onclick: function () { prova('scalda'); } })); r.appendChild(h('button', { class: 'b', text: 'T − 50 K', onclick: function () { prova('raffredda'); } })); }
  r.appendChild(h('button', { class: 'b', text: 'catalizzatore', onclick: function () { prova('catalizzatore'); } }));
  r.appendChild(h('button', { class: 'b', text: 'gas inerte (V cost.)', onclick: function () { prova('inerte'); } }));
  dist.appendChild(r);
  if (!R.dH) dist.appendChild(h('div', { class: 'nt', text: 'Per questa reazione non è dato ΔH°: l’effetto della temperatura si studia su N₂O₄ ⇌ 2 NO₂ e sulla sintesi dell’ammoniaca.' }));
 }
 function prova(tipo, i) {
  var R = REAZIONI[st.r], base = { n: st.eq.n.slice(), V: st.V, T: st.T, K: st.K };
  if (tipo === 'aggiungi' && R.sp[i][2] === 's' && !isFinite(base.n[i])) return;
  var s = disturbo(R, base, tipo, i), v = versoDopo(R, s), rx = rxDi(R, s.K), Qn = C.Q(rx, s.n, { V: s.V, T: s.T });
  dist.innerHTML = '<h3>Disturbo: ' + esc(s.nota) + '</h3>';
  var spieg = 'Q dopo il disturbo = ' + num(Qn) + ', K = ' + num(s.K) + '. ' + (v.verso === 'nessuno' ? 'Q = K: nessuno spostamento.' : (v.verso === 'destra' ? 'Q < K: la reazione procede verso destra (prodotti).' : 'Q > K: la reazione procede verso sinistra (reagenti).')) +
   (tipo === 'comprimi' || tipo === 'espandi' ? ' Le pressioni cambiano tutte dello stesso fattore, quindi Q è moltiplicato per (fattore)^Δn con Δn(gas) = ' + C.dn(rx) + '.' : '') +
   (R.sp[i] && R.sp[i][2] === 's' && tipo === 'aggiungi' ? ' Un solido ha attività 1: aggiungerne non cambia Q.' : '') +
   (v.eq && !v.eq.raggiunto ? ' Attenzione: il solido ' + R.sp[v.eq.esaurito][0] + ' finisce prima, quindi Q resta diverso da K.' : '');
  domanda(dist, 'Prevedi: dopo questo disturbo verso dove evolve il sistema?', [['destra', '→ verso i prodotti'], ['sinistra', '← verso i reagenti'], ['nessuno', '= nessuno spostamento']], v.verso, esc(spieg), rep, function () {
   st.prima = { n: s.n.slice() }; st.V = s.V; st.T = s.T; st.K = s.K; st.eq = v.eq;
   anima(s.n, v.eq.n, function () { var keep = dist.lastChild; disegnaDist(); dist.appendChild(keep); });
  });
 }
 reset();
}

/* ===== strumento 2: laboratorio del pH ===== */
function mountPH(el, rep) {
 var st = { tipo: 'ad', C: 0.1, K: 1.75e-5, nOH: 1, prev: true }, box = h('div', { class: 'pn' }), res = h('div', { class: 'pn' });
 el.appendChild(h('div', { class: 'nt', html: 'Scegli il caso e la concentrazione. Prima prevedi se la soluzione è acida, neutra o basica; poi confronta il <b>metodo d’esame</b> (con la verifica X ≤ A/50) con il calcolo esatto dal bilancio di carica.' }));
 el.appendChild(box); el.appendChild(res);
 var TIPI = [['af', 'acido forte (HCl, HNO₃…)'], ['bf', 'base forte (NaOH, Ba(OH)₂…)'], ['ad', 'acido debole'], ['bd', 'base debole'], ['sa', 'sale di acido debole (es. CH₃COONa)'], ['sb', 'sale di base debole (es. NH₄Cl)'], ['sn', 'sale neutro (es. NaCl)']];
 function ctr() {
  box.innerHTML = '';
  if ((st.tipo === 'ad' || st.tipo === 'sa') && ACIDI.every(function (a) { return a[1] !== st.K; })) st.K = 1.75e-5;
  if ((st.tipo === 'bd' || st.tipo === 'sb') && BASI.every(function (b) { return b[1] !== st.K; })) st.K = 1.75e-5;
  var r = h('div', { class: 'ctr' }, [h('label', { text: 'Caso' }), sel(TIPI, st.tipo, function (v) { st.tipo = v; ctr(); calc(); })]);
  r.appendChild(h('label', { text: 'C (mol/L)' })); r.appendChild(numIn(st.C, 'any', function (v) { if (v > 0) { st.C = v; calc(); } }));
  if (st.tipo === 'bf') { r.appendChild(h('label', { text: 'OH⁻ per unità' })); r.appendChild(sel([[1, '1 (NaOH)'], [2, '2 (Ca(OH)₂, Ba(OH)₂)']], st.nOH, function (v) { st.nOH = +v; calc(); })); }
  if (st.tipo === 'ad' || st.tipo === 'sa') r.appendChild(sel(ACIDI.map(function (a) { return [a[1], a[0] + ' (Ka ' + num(a[1]) + ')']; }), st.K, function (v) { st.K = +v; calc(); }));
  if (st.tipo === 'bd' || st.tipo === 'sb') { r.appendChild(sel(BASI.map(function (a) { return [a[1], a[0] + ' (Kb ' + num(a[1]) + ')']; }), st.K, function (v) { st.K = +v; calc(); })); }
  box.appendChild(r);
  box.appendChild(h('div', { class: 'nt', text: 'Costanti: slide 18 p. 10 (appunti p. 232). Kw = 1,0·10⁻¹⁴ a 25 °C.' }));
 }
 function calc() {
  var c = casoPH(st.tipo, st), pm = C.pH(c.h), pe = C.pH(c.hEx), z = zonaPH(pe);
  res.innerHTML = '';
  var dati = h('div', { class: 'cov' }), x = (pe / 14) * 100;
  dati.innerHTML = '<div style="height:16px;border-radius:8px;background:linear-gradient(90deg,#ff4a4a,#ffd24a 45%,#3ccf8e 50%,#4ad2ff 60%,#7a5cff);position:relative;margin:8px 0"><i style="position:absolute;left:calc(' + x + '% - 2px);top:-4px;width:4px;height:24px;background:#fff"></i></div>' +
   '<div class="kv"><b>Metodo d’esame</b><span>pH = ' + pm.toFixed(2).replace('.', ',') + '</span><b>Calcolo esatto</b><span>pH = ' + pe.toFixed(3).replace('.', ',') + ' ([H₃O⁺] = ' + num(c.hEx) + ' M)</span><b>Differenza</b><span>' + Math.abs(pm - pe).toFixed(3).replace('.', ',') + ' unità di pH</span></div>' +
   '<ol class="pass">' + c.passi.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '<li>pH = −log[H₃O⁺]' + (st.tipo === 'bf' || st.tipo === 'bd' || st.tipo === 'sa' ? ', passando da pOH = −log[OH⁻] e pH = 14 − pOH' : '') + '</li></ol>';
  domanda(res, 'Prevedi: la soluzione (C = ' + num(st.C) + ' M) è…', [['acido', 'acida (pH < 7)'], ['neutro', 'neutra (pH = 7)'], ['basico', 'basica (pH > 7)']], z, 'pH esatto = ' + pe.toFixed(2).replace('.', ',') + '.' + (st.tipo === 'af' && st.C < 1e-6 ? ' Un acido, anche molto diluito, non rende mai basica l’acqua.' : ''), rep, function () { dati.className = ''; });
  res.appendChild(dati);
 }
 ctr(); calc();
}

/* ===== strumento 3: solubilità e Kps ===== */
function mountKps(el, rep) {
 var st = { i: 0, ione: 0, V1: 50, C1: 2e-3, V2: 50, C2: 2e-3 }, a = h('div', { class: 'pn' }), b = h('div', { class: 'pn' });
 el.appendChild(h('div', { class: 'nt', html: 'Solubilità molare dalla stechiometria, effetto dello ione comune, e una miscelazione: prevedi se precipita prima di vedere Q.' }));
 el.appendChild(a); el.appendChild(b);
 function disegna() {
  var S = SALI[st.i], s0 = C.sDaKpsPura(S[3], S[1], S[2]), M = C.massaMolare(S[4]), gL = s0 * M;
  var sC = C.sConIoni(S[3], S[1], S[2], 0, st.ione);
  a.innerHTML = ''; b.innerHTML = '';
  a.appendChild(h('div', { class: 'ctr' }, [h('label', { text: 'Sale' }), sel(SALI.map(function (x, i) { return [i, x[0] + ' (Kps ' + num(x[3]) + ')']; }), st.i, function (v) { st.i = +v; disegna(); })]));
  var esp = S[1] === 1 && S[2] === 1 ? 's²' : S[1] === 1 && S[2] === 2 ? '4s³' : S[1] === 2 && S[2] === 1 ? '4s³' : '';
  a.appendChild(h('div', { class: 'kv', html: '<b>Equilibrio</b><span>' + S[0] + '(s) ⇌ ' + (S[1] > 1 ? S[1] + ' ' : '') + S[5] + ' + ' + (S[2] > 1 ? S[2] + ' ' : '') + S[6] + '</span><b>Kps</b><span>' + num(S[3]) + ' = ' + esp + ' (fonte: ' + S[7] + ')</span>' +
   '<b>s in acqua</b><span>' + num(s0) + ' mol/L = ' + num(gL) + ' g/L → ' + classeSolubilita(gL) + '</span>' }));
  var r = h('div', { class: 'ctr' }, [h('label', { text: 'Ione comune ' + S[6] + ' già presente (mol/L)' }), numIn(st.ione, 'any', function (v) { st.ione = v; disegna(); }, true)]);
  a.appendChild(r);
  a.appendChild(h('div', { class: 'kv', html: '<b>s con ione comune</b><span>' + num(sC) + ' mol/L (' + (st.ione > 0 ? num(s0 / sC, 3) + ' volte meno che in acqua' : 'uguale all’acqua pura') + ')</span>' + (st.ione > 0 ? '<b>verifica</b><span>' + S[2] + 's = ' + num(S[2] * sC) + (S[2] * sC <= st.ione / 50 ? ' ≤ C/50: si può trascurare rispetto a ' + num(st.ione) : ' > C/50: serve l’equazione completa (qui già risolta)') + '</span>' : '') }));
  // miscelazione
  b.appendChild(h('h3', { text: 'Miscelazione: precipita?' }));
  var r2 = h('div', { class: 'ctr' });
  [['V1', 'mL di sale di ' + S[5]], ['C1', 'M'], ['V2', 'mL di sale di ' + S[6]], ['C2', 'M']].forEach(function (k) { r2.appendChild(numIn(st[k[0]], 'any', function (v) { st[k[0]] = v; })); r2.appendChild(h('label', { text: k[1] })); });
  r2.appendChild(h('button', { class: 'b', text: 'Mescola', onclick: disegna }));
  b.appendChild(r2);
  var Vt = st.V1 + st.V2, cA = st.C1 * st.V1 / Vt, cB = st.C2 * st.V2 / Vt, Qv = C.qIonico(cA, cB, S[1], S[2]), fin = C.dopoPrecipitazione(S[3], S[1], S[2], cA, cB);
  var dati = h('div', { class: 'cov', html: '<div class="kv"><b>dopo la diluizione</b><span>[' + S[5] + '] = ' + num(cA) + ' M, [' + S[6] + '] = ' + num(cB) + ' M (volume totale ' + num(Vt, 3) + ' mL)</span><b>Q</b><span>' + num(Qv) + (Qv > S[3] ? ' > ' : ' ≤ ') + 'Kps = ' + num(S[3]) + '</span>' +
   (fin.precipita ? '<b>alla fine</b><span>precipitano ' + num(fin.p) + ' mol/L di sale; restano [' + S[5] + '] = ' + num(fin.A) + ' M, [' + S[6] + '] = ' + num(fin.B) + ' M (e Q = Kps)</span>' : '<b>alla fine</b><span>soluzione insatura: nessun precipitato</span>') + '</div>' });
  domanda(b, 'Prevedi: mescolando si forma un precipitato di ' + S[0] + '?', [['si', 'sì'], ['no', 'no']], fin.precipita ? 'si' : 'no', 'Si confronta Q (con le concentrazioni DOPO la miscelazione) con Kps.', rep, function () { dati.className = ''; });
  b.appendChild(dati);
 }
 disegna();
}

/* ===== strumento 4: costruisci una pila ===== */
function mountPila(el, rep) {
 var st = { sx: 'zn', dx: 'cu', csx: {}, cdx: {}, Vsx: 1, Vdx: 1, I: 0.5, f: 0 }, a = h('div', { class: 'pn' }), b = h('div', { class: 'pn' });
 el.appendChild(h('div', { class: 'nt', html: 'Scegli le due semicelle e le concentrazioni. Prevedi quale elettrodo è il <b>catodo</b> (polo +); poi guarda Nernst, la fem, K e la scarica fino a E = 0.' }));
 el.appendChild(a); el.appendChild(b);
 function cp(id) { return COPPIE.filter(function (c) { return c.id === id; })[0]; }
 function conc(lato) { var c = cp(st[lato]), o = st['c' + lato]; return c.sp.map(function (s, i) { if (o[i] === undefined) o[i] = typeof s[2] === 'number' ? s[2] : null; return o[i]; }); }
 function ctr() {
  a.innerHTML = '';
  ['sx', 'dx'].forEach(function (lato) {
   var c = cp(st[lato]), r = h('div', { class: 'ctr' }, [h('label', { text: lato === 'sx' ? 'Sinistra' : 'Destra' }), sel(COPPIE.map(function (x) { return [x.id, x.nome + ' (' + num(x.E0, 3) + ' V)']; }), st[lato], function (v) { st[lato] = v; st['c' + lato] = {}; st.svelato = false; st.f = 0; ctr(); calc(); })]);
   conc(lato).forEach(function (v, i) { if (v === null) return; r.appendChild(h('label', { text: '[' + c.sp[i][0] + '] M' })); r.appendChild(numIn(v, 'any', function (x) { if (x > 0) { st['c' + lato][i] = x; st.svelato = false; calc(); } })); });
   r.appendChild(h('label', { text: 'V (L)' })); r.appendChild(numIn(st['V' + lato], 'any', function (x) { if (x > 0) { st['V' + lato] = x; st.svelato = false; calc(); } }));
   a.appendChild(r);
   if (c.nota) a.appendChild(h('div', { class: 'nt', text: c.nome + ': ' + c.nota }));
  });
  a.appendChild(h('div', { class: 'nt', text: 'Potenziali standard di riduzione a 25 °C: appunti p. 246 e p. 255. Gli elettrodi metallici sono in eccesso; i gas a 1 atm.' }));
 }
 function calc() {
  b.innerHTML = '';
  if (st.sx === st.dx && conc('sx').join() === conc('dx').join()) { b.appendChild(h('div', { class: 'nt', text: 'Le due semicelle sono identiche: E = 0, non c’è pila.' })); return; }
  var A = semicella(cp(st.sx), conc('sx'), st.Vsx), B = semicella(cp(st.dx), conc('dx'), st.Vdx), p = C.pila(A, B), s;
  try { s = C.scarica(A, B); } catch (e) { s = null; }
  var catN = p.catodo === 'sinistra' ? cp(st.sx) : cp(st.dx), anN = p.catodo === 'sinistra' ? cp(st.dx) : cp(st.sx);
  var catC = p.catodo === 'sinistra' ? A : B, anC = catC === A ? B : A;
  var not = '(−) ' + anN.el + ' | ' + anC.sp.filter(function (x) { return x.ph !== 's' && x.ph !== 'g'; }).map(function (x) { return x.nome + ' ' + num(x.c, 2) + ' M'; }).join(', ') + ' ‖ ' + catC.sp.filter(function (x) { return x.ph !== 's' && x.ph !== 'g'; }).map(function (x) { return x.nome + ' ' + num(x.c, 2) + ' M'; }).join(', ') + ' | ' + catN.el + ' (+)';
  var dati = h('div', { class: 'cov' });
  var html = '<div class="kv"><b>E sinistra</b><span>' + num(p.Esx, 4) + ' V</span><b>E destra</b><span>' + num(p.Edx, 4) + ' V</span><b>catodo (+)</b><span>' + p.catodo + ': ' + catN.nome + ' (si riduce)</span><b>anodo (−)</b><span>' + anN.nome + ' (si ossida)</span>' +
   '<b>notazione</b><span>' + esc(not) + '</span><b>E°</b><span>' + num(p.E0, 3) + ' V</span><b>fem</b><span>' + num(p.fem, 3) + ' V (' + (p.fem > Math.abs(p.E0) + 1e-9 ? 'maggiore' : p.fem < Math.abs(p.E0) - 1e-9 ? 'minore' : 'uguale') + ' della standard)</span>' +
   '<b>n, K</b><span>n = ' + p.n + ', log K = n·E°/0,0592 = ' + num(p.logK, 3) + '</span><b>ΔG</b><span>−nFE = ' + num(p.dG / 1000, 3) + ' kJ (ΔG° = ' + num(p.dG0 / 1000, 3) + ' kJ)</span></div>';
  dati.innerHTML = html;
  if (s) {
   var sc_ = h('div');
   var agg = function () {
    var stt = C.statoPila(A, B, s.q * st.f), t = C.tempoFaraday(s.q, st.I);
    sc_.innerHTML = '<h3>Scarica</h3><div class="kv"><b>a pila scarica</b><span>E = 0 dopo ' + num(s.q, 3) + ' mol di e⁻ (' + num(s.carica, 3) + ' C)</span><b>con I = ' + num(st.I, 3) + ' A</b><span>t = q·F/I = ' + num(t, 3) + ' s ≈ ' + num(t / 3600, 3) + ' h</span>' +
     '<b>avanzamento ' + Math.round(st.f * 100) + '%</b><span>E = ' + num(stt.E, 3) + ' V · ' + Object.keys(stt.cat).map(function (k) { return '[' + k + ']cat = ' + num(stt.cat[k]) + ' M'; }).concat(Object.keys(stt.an).map(function (k) { return '[' + k + ']an = ' + num(stt.an[k]) + ' M'; })).join(' · ') + '</span></div>';
   };
   var sl = h('input', { type: 'range', min: 0, max: 100, value: Math.round(st.f * 100) }); sl.oninput = function () { st.f = sl.value / 100; agg(); };
   dati.appendChild(sc_);
   dati.appendChild(h('div', { class: 'ctr' }, [h('label', { text: 'Scarica 0 → 100%' }), sl, h('label', { text: 'I (A)' }), numIn(st.I, 'any', function (x) { if (x > 0) { st.I = x; agg(); } })]));
   agg();
  }
  if (st.svelato) { dati.className = ''; b.appendChild(dati); return; }
  domanda(b, 'Prevedi: quale semicella è il catodo (polo +)?', [['sinistra', 'quella di sinistra'], ['destra', 'quella di destra']], p.catodo, 'Il catodo è la semicella con il potenziale di riduzione (di Nernst) più alto: ' + num(Math.max(p.Esx, p.Edx), 3) + ' V contro ' + num(Math.min(p.Esx, p.Edx), 3) + ' V.', rep, function () { st.svelato = true; dati.className = ''; });
  b.appendChild(dati);
 }
 ctr(); calc();
}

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
 version: '1.0',
 tools: TOOLS.map(function (t) { return { id: t.id, title: t.title, units: t.units, desc: t.desc }; }),
 mount: mount,
 _core: { C: C, REAZIONI: REAZIONI, ACIDI: ACIDI, BASI: BASI, SALI: SALI, COPPIE: COPPIE, rxDi: rxDi, espressioneK: espressioneK, disturbo: disturbo, versoDopo: versoDopo, casoPH: casoPH, zonaPH: zonaPH, classeSolubilita: classeSolubilita, semicella: semicella }
};
})(typeof window !== 'undefined' ? window : globalThis);
