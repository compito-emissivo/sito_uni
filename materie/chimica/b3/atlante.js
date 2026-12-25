/* Atlante visivo · Chimica, Blocco 3: n.o., nomenclatura, bilanciamento, limitante, semireazioni, combustioni, problemi.
 * Tutti i verdetti vengono da ChimicaB3 (core.js), verificato in tests/core_b3_test.js e tests/atlante_b3_test.js.
 * Ogni strumento ha domande "prevedi e verifica": il risultato resta coperto finché non rispondi.
 * Contratto: window.AtlasB3 = {version, tools, mount(el, opts), _core}; opts.onResult("atlas-b3-<tool>-<n>", ok). */
(function (g) {
'use strict';
var C = g.ChimicaB3;
if (!C && typeof require !== 'undefined') { require('./core.js'); C = g.ChimicaB3; }
var B = C.bella, n3 = C.n3;

/* ---------------- banche dati degli strumenti (fonti tra parentesi) ---------------- */
var NOX = ['H2O', 'NH3', 'CH4', 'CO', 'CO2', 'BF3', 'Na2SO4', 'PO4^3-', 'K2Cr2O7', 'MnO4^-', 'H2O2', 'OF2', 'C3H8', 'C5H12', 'I3^-', 'LiH', 'CaH2', 'KO2',
 'Na2O2', 'NaClO', 'KClO3', 'HClO4', 'Cl2O7', 'SO3^2-', 'H2SO4', 'HNO2', 'NO2^-', 'N2O5', 'NH4^+', 'Fe2(SO4)3', 'FeSO4', 'Cu(NO3)2', 'KMnO4', 'K2MnO4',
 'MnO2', 'Mn2O3', 'Na2S2O3', 'H2C2O4', 'Cr2O7^2-', 'CrO4^2-', 'FeCl3', 'PCl5', 'NH4NO3', '(NH4)2SO4', 'H2SnO3', 'HIO3', 'IO3^-', 'S8', 'Fe^3+', 'P2O7^4-'];
var BIL = [
 { l: 'Al + O₂ (appunti, es. 1)', r: ['Al', 'O2'], p: ['Al2O3'] },
 { l: 'Slide 9 pag. 10 a)', r: ['PCl3', 'H2O'], p: ['H3PO3', 'HCl'] },
 { l: 'Slide 9 pag. 10 b)', r: ['Na2SO4', 'BaCl2'], p: ['BaSO4', 'NaCl'] },
 { l: 'Slide 9 pag. 10 c)', r: ['Cr2(SO4)3'], p: ['Cr2O3', 'SO3'] },
 { l: 'Slide 9 pag. 10 d)', r: ['Al2(SO4)3', 'Ca(OH)2'], p: ['Al(OH)3', 'CaSO4'] },
 { l: 'Slide 9 pag. 10 e)', r: ['NaHCO3'], p: ['Na2CO3', 'CO2', 'H2O'] },
 { l: 'Slide 9 pag. 10 f)', r: ['K2CrO4', 'H2SO4'], p: ['K2Cr2O7', 'H2O', 'K2SO4'] },
 { l: 'Esercitazione 2: alluminato', r: ['Al', 'H2O', 'NaOH'], p: ['NaAlO2', 'H2'] },
 { l: 'Esercitazione 2: fosfato di rame', r: ['H3PO4', 'CuO'], p: ['Cu3(PO4)2', 'H2O'] },
 { l: 'Esercitazione 2: con ioni', r: ['Ca^2+', 'HPO4^2-', 'NH3'], p: ['Ca3(PO4)2', 'NH4^+'] },
 { l: 'Combustione del propano', r: ['C3H8', 'O2'], p: ['CO2', 'H2O'] },
 { l: 'Combustione del benzene', r: ['C6H6', 'O2'], p: ['CO2', 'H2O'] },
 { l: 'Redox slide 41 a)', r: ['HNO3', 'S'], p: ['NO', 'SO2', 'H2O'] },
 { l: 'Redox slide 41 b)', r: ['KMnO4', 'KI', 'H2SO4'], p: ['MnSO4', 'I2', 'K2SO4', 'H2O'] },
 { l: 'Redox slide 41 c)', r: ['KMnO4', 'K2S', 'HCl'], p: ['MnCl2', 'SO2', 'KCl', 'H2O'] },
 { l: 'Redox slide 41 d)', r: ['Cu(NO3)2', 'KI', 'KOH'], p: ['Cu', 'KIO3', 'KNO3', 'H2O'] },
 { l: 'Redox slide 41 e)', r: ['Al', 'KMnO4', 'HCl'], p: ['AlCl3', 'MnCl2', 'KCl', 'H2O'] },
 { l: 'Redox slide 41 f)', r: ['K2Cr2O7', 'FeSO4', 'H2SO4'], p: ['Fe2(SO4)3', 'K2SO4', 'Cr2(SO4)3', 'H2O'] },
 { l: 'Redox slide 41 g)', r: ['MnO2', 'HCl'], p: ['MnCl2', 'Cl2', 'H2O'] },
 { l: 'Iodio e acido nitrico (slide pag. 40)', r: ['I2', 'HNO3'], p: ['HIO3', 'NO2', 'H2O'] },
 { l: 'Argento e acido nitrico (slide pag. 24–27)', r: ['Ag', 'HNO3'], p: ['AgNO3', 'NO', 'H2O'] },
 { l: 'Nitrato ferroso e acido nitrico (esercitazione 3)', r: ['Fe(NO3)2', 'HNO3'], p: ['Fe(NO3)3', 'NO', 'H2O'] },
 { l: 'Solfato rameico e ioduro (esercitazione 3)', r: ['CuSO4', 'KI'], p: ['CuI', 'I2', 'K2SO4'] },
 { l: 'P3.1 idrazina', r: ['NH3', 'NaClO'], p: ['N2H4', 'NaCl', 'H2O'] },
 { l: 'P3.2 KIO₄ + KI', r: ['KIO4', 'KI', 'HCl'], p: ['KCl', 'I2', 'H2O'] },
 { l: 'P3.4 rame e nitrato d\'argento', r: ['Cu', 'AgNO3'], p: ['Cu(NO3)2', 'Ag'] },
 { l: 'P3.7 H₂SO₄ + KI', r: ['H2SO4', 'KI'], p: ['K2SO4', 'K2S', 'I2', 'H2O'] },
 { l: 'Compito: termite con Mg', r: ['Mg', 'Fe2O3'], p: ['MgO', 'Fe'] },
 { l: 'Compito 30/01/2026: stagno', r: ['Sn', 'HNO3', 'H2O'], p: ['H2SnO3', 'NO'] }
];
var RDX = [
 { l: 'Cu²⁺ + Zn (esercitazione 3)', rid: ['Cu^2+', 'Cu'], oss: ['Zn', 'Zn^2+'], amb: 'acido' },
 { l: 'Ag⁺ + Cu (esercitazione 3)', rid: ['Ag^+', 'Ag'], oss: ['Cu', 'Cu^2+'], amb: 'acido' },
 { l: 'Ag + HNO₃ (slide 9, pag. 24–27)', rid: ['NO3^-', 'NO'], oss: ['Ag', 'Ag^+'], amb: 'acido' },
 { l: 'Fe²⁺ + NO₃⁻ (esercitazione 3)', rid: ['NO3^-', 'NO'], oss: ['Fe^2+', 'Fe^3+'], amb: 'acido' },
 { l: 'S + HNO₃ (slide 9, pag. 33)', rid: ['NO3^-', 'NO'], oss: ['S', 'SO2'], amb: 'acido' },
 { l: 'CuSO₄ + KI (esercitazione 3)', rid: ['Cu^2+', 'Cu^+'], oss: ['I^-', 'I2'], amb: 'acido' },
 { l: 'NO₃⁻ + H₂O₂ in ambiente basico (esercitazione 3)', rid: ['NO3^-', 'NO'], oss: ['H2O2', 'O2'], amb: 'basico' },
 { l: 'Cl₂ in ambiente basico: dismutazione (esercitazione 3)', rid: ['Cl2', 'Cl^-'], oss: ['Cl2', 'ClO3^-'], amb: 'basico' },
 { l: 'Cu²⁺ + I⁻ in ambiente basico (slide 9, pag. 19)', rid: ['Cu^2+', 'Cu'], oss: ['I^-', 'IO3^-'], amb: 'basico' },
 { l: 'P3.5 cromato e acido ossalico', rid: ['CrO4^2-', 'Cr^3+'], oss: ['H2C2O4', 'CO2'], amb: 'acido' },
 { l: 'P3.6 permanganato e acqua ossigenata', rid: ['MnO4^-', 'Mn^2+'], oss: ['H2O2', 'O2'], amb: 'acido' },
 { l: 'P3.8 a) dicromato e Fe²⁺', rid: ['Cr2O7^2-', 'Cr^3+'], oss: ['Fe^2+', 'Fe^3+'], amb: 'acido' },
 { l: 'P3.8 b) permanganato e ioduro, basico', rid: ['MnO4^-', 'MnO2'], oss: ['I^-', 'I2'], amb: 'basico' },
 { l: 'P3.8 c) Br₂, dismutazione in ambiente basico', rid: ['Br2', 'Br^-'], oss: ['Br2', 'BrO3^-'], amb: 'basico' },
 { l: 'P3.10 permanganato e Fe²⁺', rid: ['MnO4^-', 'Mn^2+'], oss: ['Fe^2+', 'Fe^3+'], amb: 'acido' },
 { l: 'Compito 12/01/2024: dicromato e ammonio', rid: ['Cr2O7^2-', 'Cr^3+'], oss: ['NH4^+', 'N2'], amb: 'acido' }
];
var COMB = [['CH4', 'metano'], ['C2H6', 'etano'], ['C3H8', 'propano'], ['C4H10', 'butano'], ['C8H18', 'ottano'], ['C6H6', 'benzene'], ['C2H6O', 'etanolo'], ['C12H22O11', 'saccarosio']];
var REAZ = [ // per lo strumento "limitante" (reazioni complete)
 { l: '2 H₂ + O₂ → 2 H₂O (slide 9 pag. 13)', r: ['H2', 'O2'], p: ['H2O'], m: [10, 7], u: 'mol' },
 { l: '4 Al + 3 O₂ → 2 Al₂O₃ (appunti, es. 4)', r: ['Al', 'O2'], p: ['Al2O3'], m: [5.40, 3.20], u: 'g' },
 { l: 'N₂ + 3 H₂ → 2 NH₃ (Q3.16)', r: ['N2', 'H2'], p: ['NH3'], m: [3.0, 6.0], u: 'mol' },
 { l: '2 Al + 3 Cl₂ → 2 AlCl₃ (P3.3)', r: ['Al', 'Cl2'], p: ['AlCl3'], m: [2.80, 4.25], u: 'g' },
 { l: 'Cu + 2 AgNO₃ (P3.4)', r: ['Cu', 'AgNO3'], p: ['Cu(NO3)2', 'Ag'], m: [19.0, 125], u: 'g' },
 { l: 'KIO₄ + 7 KI + 8 HCl (P3.2)', r: ['KIO4', 'KI', 'HCl'], p: ['KCl', 'I2', 'H2O'], m: [23.0, 125, 28.0], u: 'g' },
 { l: '2 NH₃ + NaClO (P3.1)', r: ['NH3', 'NaClO'], p: ['N2H4', 'NaCl', 'H2O'], m: [9, 15], u: 'g' },
 { l: '2 HCl + Ca(OH)₂ (slide 9 pag. 12)', r: ['HCl', 'Ca(OH)2'], p: ['CaCl2', 'H2O'], m: [0.15, 0.05], u: 'mol' },
 { l: 'BaCl₂ + Na₂SO₄ (P3.9)', r: ['BaCl2', 'Na2SO4'], p: ['BaSO4', 'NaCl'], m: [0.0100, 0.00900], u: 'mol' },
 { l: '3 Mg + Fe₂O₃ (compito 12/01/2024)', r: ['Mg', 'Fe2O3'], p: ['MgO', 'Fe'], m: [700, 1800], u: 'g' }
];
var PROB = [ // id del problema in core, voce del sito, strumento nascosto (per mappare l'errore sull'unità giusta)
 ['P3.1', 'b3-P3.1', 'pbst'], ['P3.2', 'b3-P3.2', 'pbst'], ['P3.3', 'b3-P3.3a', 'pbst'], ['P3.4', 'b3-P3.4a', 'pbst'], ['P3.5', 'b3-P3.5', 'pbrx'],
 ['P3.6', 'b3-P3.6', 'pbrx'], ['P3.7', 'b3-P3.7', 'pbrd'], ['P3.8', 'b3-P3.8a', 'pbrx'], ['P3.9', 'b3-P3.9a', 'pbst'], ['P3.10', 'b3-P3.10a', 'pbrx'],
 ['P3.11', 'b3-P3.11a', 'pbcb'], ['C-07062024-2', 'ex-C-07062024-2', 'pbst'], ['C-12012024-2', 'ex-C-12012024-2', 'pbst'], ['C-12012024-4', 'ex-C-12012024-4', 'pbrx'],
 ['C-30012026-2', 'ex-C-30012026-2', 'pbrd'], ['C-08022023-1', 'ex-C-08022023-1', 'pbcb']
];

/* ---------------- funzioni pure per le domande (testate) ---------------- */
function mescola(a, rng) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function unici(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
/* domanda sul n.o.: specie a caso, elemento a caso (escluso quello banale se possibile) */
function domandaNox(rng, f) {
 f = f || NOX[Math.floor(rng() * NOX.length)];
 var r = C.noSpecie(f), el = r.ordine.filter(function (e) { return ['O', 'H', 'F', 'Na', 'K', 'Li', 'Ca'].indexOf(e) < 0; });
 if (!el.length) el = r.ordine;
 var e = el[Math.floor(rng() * el.length)], v = r.val[e], ok = C.fstr(v), cand = [ok], d = 0;
 var base = Math.round(C.fval(v));
 [base + 1, base - 1, base + 2, base - 2, -base, base + 3, base - 3].forEach(function (x) { var s = C.fstr(C.fr(x)); if (cand.length < 5 && cand.indexOf(s) < 0) cand.push(s); });
 return { f: f, el: e, ok: ok, opz: cand.sort(function (a, b) { return val(a) - val(b); }), r: r };
 function val(s) { s = s.replace('\u2212', '-'); var p = s.split('/'); return p.length > 1 ? +p[0] / +p[1] : +s; }
}
/* domanda di nomenclatura: dal nome (della docente o tradizionale) alla formula, con distrattori da errori tipici */
function domandaNome(rng) {
 var cats = C.CATIONI, ans = C.ANIONI.filter(function (a) { return a.s || a.t; }), c, a, k = 0;
 do { c = cats[Math.floor(rng() * cats.length)]; a = ans[Math.floor(rng() * ans.length)]; k++; } while (k < 50 && ((!a.s && rng() < 0.6) || (a.f === 'O' && c.f === 'NH4')));
 var nomi = C.nomiSale(c, a), stile = nomi.stock && rng() < 0.65 ? 'stock' : 'trad', nome = nomi[stile];
 var giusta = C.formulaSale(c, a), dis = [];
 var fratello = C.ANIONI.filter(function (x) { return x !== a && x.poli === a.poli && x.f.replace(/\d/g, '').replace(/^H/, '') === a.f.replace(/\d/g, '').replace(/^H/, '') && x.q === a.q; });
 fratello.forEach(function (x) { dis.push(C.formulaSale(c, x)); });
 var k1 = C.indici(c, a);
 var grezza = function (n1, n2) { var p = function (ion, n) { return n === 1 ? ion.f : (ion.poli ? '(' + ion.f + ')' + n : ion.f + n); }; return p(c, n1) + p(a, n2); };
 dis.push(grezza(1, 1), grezza(k1[1], k1[0]), grezza(-a.q, c.q));
 var altro = C.CATIONI.filter(function (x) { return x.f === c.f && x.q !== c.q; })[0]; if (altro) dis.push(C.formulaSale(altro, a));
 [[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]].forEach(function (z) { dis.push(grezza(z[0], z[1])); });
 var opz = unici([giusta].concat(dis.filter(function (x) { return x !== giusta && chimicamenteDiversa(x, giusta); }))).slice(0, 5);
 return { nome: nome, stile: stile, ok: giusta, opz: mescola(opz, rng), c: c, a: a, nomi: nomi };
}
/* diversa anche nelle PROPORZIONI (Fe2(SO3)2 non è un distrattore valido per FeSO3: stessa composizione) */
function chimicamenteDiversa(x, y) {
 try {
  var a = C.parse(x).atomi, b = C.parse(y).atomi, k, ga = 0, gb = 0;
  for (k in a) ga = C.gcd(ga, a[k]); for (k in b) gb = C.gcd(gb, b[k]);
  for (k in a) if (a[k] / ga !== (b[k] || 0) / gb) return true;
  for (k in b) if (b[k] / gb !== (a[k] || 0) / ga) return true;
  return false;
 } catch (e) { return false; }
}
/* verifica di coefficienti proposti: bilanciata e con i minimi interi */
function verificaCoef(r, p, cr, cp) {
 var c = C.conteggio(r, p, cr, cp), all = cr.concat(cp);
 if (all.some(function (x) { return !(x > 0) || x !== Math.floor(x); })) return { ok: false, msg: 'Tutti i coefficienti devono essere interi positivi.' };
 if (!c.ok) { var bad = c.righe.filter(function (x) { return x.sx !== x.dx; }).map(function (x) { return x.el + ' ' + x.sx + '/' + x.dx; }); return { ok: false, msg: 'Non bilanciata: ' + bad.join(', ') + ' (sinistra/destra).' }; }
 var G = all.reduce(function (a, x) { return C.gcd(a, x); }, 0);
 if (G > 1) return { ok: false, bil: true, msg: 'Bilanciata, ma non con i più piccoli interi: dividi tutto per ' + G + '.' };
 return { ok: true, msg: 'Bilanciata con i più piccoli coefficienti interi.' };
}
function confronta(v, atteso, tol) { tol = tol || 0.02; return isFinite(v) && Math.abs(v - atteso) <= tol * Math.abs(atteso) + 1e-12; }
function leggiNum(s) { s = String(s).trim().replace(/\s/g, '').replace(',', '.').replace(/[×x]10\^?/i, 'e'); return s === '' ? NaN : +s; }

/* ---------------- interfaccia ---------------- */
function h(tag, attrs, kids) {
 var e = document.createElement(tag), k;
 for (k in attrs || {}) { if (attrs[k] == null) continue; if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k.slice(0, 2) === 'on') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); }
 (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
 return e;
}
var CSS = '.a3{color:var(--tx)}.a3 .tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}.a3 .pan{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:14px;margin-bottom:14px}' +
 '.a3 h3{color:var(--hd,#9fb4ff);font-size:15px;margin:0 0 8px}.a3 .nt{font-size:13px;color:var(--mu);line-height:1.45;margin:6px 0 0}' +
 '.a3 .eb{background:#222b4d;color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:6px 11px;margin:2px;cursor:pointer;font:inherit;font-size:14px}.a3 .eb:hover{border-color:var(--hd)}' +
 '.a3 .eb.on{background:#ff9a3c;color:#111;border-color:#ff9a3c}.a3 .eb.pr{background:var(--ac);border-color:var(--ac);color:#fff}.a3 .eb.si{background:var(--ok);color:#06281a;border-color:var(--ok)}.a3 .eb.no{background:var(--rv);color:#2b1400;border-color:var(--rv)}' +
 '.a3 .qbox{background:#0f1730;border:1px solid var(--bd);border-radius:12px;padding:12px;margin-top:8px}.a3 .fbk{font-weight:700;margin:8px 0 4px}.a3 .fbk.si{color:var(--ok)}.a3 .fbk.no{color:var(--rv)}' +
 '.a3 .veil{filter:blur(7px);user-select:none;pointer-events:none}.a3 table{border-collapse:collapse;width:100%;font-size:14px;margin-top:8px}.a3 td,.a3 th{border-bottom:1px solid var(--bd);padding:5px 6px;text-align:left}.a3 th{color:var(--mu);font-weight:600}' +
 '.a3 .big{font-size:24px;font-weight:800;letter-spacing:.3px}.a3 .eq{font-size:20px;margin:10px 0;line-height:1.9}.a3 .sp{display:inline-flex;align-items:center;gap:2px;margin:0 4px}.a3 .sp input{width:46px;text-align:center;font-size:18px;padding:4px}' +
 '.a3 .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:14px}.a3 canvas{background:#0b1020;border-radius:10px;width:100%;display:block}.a3 select,.a3 input{font:inherit;max-width:100%}' +
 '.a3 .bar{height:12px;border-radius:6px;background:#0b1020;overflow:hidden;margin:2px 0}.a3 .bar i{display:block;height:100%}.a3 .ok{color:var(--ok)}.a3 .ko{color:var(--rv)}.a3 .pz{display:inline-block;padding:6px 10px;margin:3px;border-radius:8px;font-weight:700;color:#111}' +
 '.a3 ol{margin:6px 0;padding-left:20px}.a3 li{margin:4px 0}';

function vecchio(el, opts) {
 opts = opts || {};
 var cnt = {}, emit = function (tool, ok) { cnt[tool] = (cnt[tool] || 0) + 1; if (opts.onResult) opts.onResult('atlas-b3-' + tool + '-' + cnt[tool], ok); };
 var rng = Math.random;
 el.innerHTML = '';
 var root = h('div', { class: 'a3' }); root.appendChild(h('style', { text: CSS }));
 var tabs = h('div', { class: 'tabs' }), body = h('div');
 root.appendChild(tabs); root.appendChild(body); el.appendChild(root);
 var VISTE = { nox: vNox, nomi: vNomi, bilancia: vBil, limitante: vLim, redox: vRedox, combustione: vComb, problemi: vProb };
 var cur = VISTE[opts.tool] ? opts.tool : (/^pb/.test(opts.tool || '') ? 'problemi' : 'nox');
 function disegnaTabs() {
  tabs.innerHTML = '';
  TOOLS.filter(function (t) { return !t.nascosto; }).forEach(function (t) { tabs.appendChild(h('button', { class: 'eb' + (t.id === cur ? ' on' : ''), text: t.title, onclick: function () { cur = t.id; disegnaTabs(); body.innerHTML = ''; VISTE[cur](body); } })); });
 }
 disegnaTabs(); VISTE[cur](body);

 /* esito comune a una domanda a scelta: colora i pulsanti, mostra la spiegazione, svela il pannello */
 function scelta(box, opz, ok, tool, dopo) {
  var fb = h('div', { class: 'fbk' }), fatto = false, row = h('div');
  opz.forEach(function (o) {
   var b = h('button', { class: 'eb', html: o.html || null, text: o.html ? null : o, onclick: function () {
    if (fatto) return; fatto = true; var giusto = (o.v || o) === ok;
    Array.prototype.forEach.call(row.children, function (x, i) { var v = opz[i].v || opz[i]; if (v === ok) x.className = 'eb si'; else if (x === b) x.className = 'eb no'; });
    fb.className = 'fbk ' + (giusto ? 'si' : 'no'); fb.textContent = giusto ? '✓ Giusto' : '✗ No: la risposta è ' + (opz.filter(function (x) { return (x.v || x) === ok; })[0].t || ok);
    emit(tool, giusto); if (dopo) dopo(giusto);
   } });
   row.appendChild(b);
  });
  box.appendChild(row); box.appendChild(fb);
 }

 /* ---- 1 · numeri di ossidazione ---- */
 function vNox(body) {
  var inp = h('input', { value: 'K2Cr2O7', size: 14, title: 'Formula: es. Fe2(SO4)3, MnO4^-, NH4^+' }), sel = h('select'), out = h('div'), qbox = h('div', { class: 'qbox' });
  NOX.forEach(function (f) { sel.appendChild(h('option', { value: f, text: B(f) })); });
  sel.onchange = function () { inp.value = sel.value; mostra(); };
  inp.onkeydown = function (e) { if (e.key === 'Enter') mostra(); };
  body.appendChild(h('div', { class: 'pan' }, [h('h3', { text: '★ Prevedi e verifica · numeri di ossidazione' }), h('div', { class: 'nt', text: 'Prima rispondi, poi guarda la tabella con le regole applicate in ordine di priorità (slide 7, pag. 7).' }), qbox,
   h('button', { class: 'eb pr', text: 'Nuova domanda', onclick: nuova })]));
  body.appendChild(h('div', { class: 'pan' }, [h('h3', { text: 'Calcolatore guidato' }), h('div', {}, [inp, ' ', h('button', { class: 'eb pr', text: 'Calcola', onclick: mostra }), ' oppure ', sel]),
   h('div', { class: 'nt', 'data-grezzo': '1', text: 'Scrivi le cariche con ^ in fondo: SO4^2-, NH4^+, Fe^3+. Per un n.o. frazionario il valore è MEDIO: gli atomi reali hanno valori interi diversi (C₃H₈, I₃⁻, Na₂S₂O₃).' }), out]));
  function tabella(f, r) {
   var p = C.parse(f), t = h('table'), s = [];
   t.appendChild(h('tr', {}, ['Elemento', 'Atomi', 'n.o.', 'Perché'].map(function (x) { return h('th', { text: x }); })));
   r.ordine.forEach(function (e) {
    t.appendChild(h('tr', {}, [h('td', { html: '<b>' + e + '</b>' }), h('td', { text: String(p.atomi[e]) }), h('td', { html: '<b>' + C.fstr(r.val[e]) + '</b>' }), h('td', { text: r.regola[e] || '' })]));
    s.push((p.atomi[e] > 1 ? p.atomi[e] + '·' : '') + '(' + C.fstr(r.val[e]) + ')');
   });
   var d = h('div', {}, [h('div', { class: 'big', text: B(f) }), t]);
   if (!r.parti) d.appendChild(h('div', { class: 'nt', text: 'Controllo: ' + s.join(' + ') + ' = ' + p.q + (p.q ? ' (carica dello ione)' : ' (specie neutra)') }));
   else d.appendChild(h('div', { class: 'nt', text: 'Sale di ammonio: si separano NH₄⁺ e l\'anione; l\'azoto ha due n.o. diversi nei due ioni.' }));
   if (r.medio) d.appendChild(h('div', { class: 'nt ko', text: 'Valore medio: con la sola formula non si distinguono atomi non equivalenti. Per il n.o. di un atomo preciso serve la struttura (slide 7, pag. 10–13).' }));
   return d;
  }
  function mostra() {
   out.innerHTML = '';
   try { var f = inp.value.trim(), r = C.noSpecie(f); if (!r.ok) { out.appendChild(h('div', { class: 'ko', text: 'Non riesco con le sole regole: ' + (r.motivo || 'la somma non torna') + '.' })); return; } out.appendChild(tabella(f, r)); }
   catch (e) { out.appendChild(h('div', { class: 'ko', text: 'Formula non valida: ' + e.message })); }
  }
  function nuova() {
   var d = domandaNox(rng); qbox.innerHTML = '';
   qbox.appendChild(h('div', { html: 'Qual è il n.o. di <b>' + d.el + '</b> in <b>' + B(d.f) + '</b>?' }));
   var sol = tabella(d.f, d.r); sol.className = 'veil';
   scelta(qbox, d.opz, d.ok, 'nox', function () { sol.className = ''; });
   qbox.appendChild(sol);
  }
  nuova(); mostra();
 }

 /* ---- 2 · nomenclatura ---- */
 function vNomi(body) {
  var qbox = h('div', { class: 'qbox' }), sc = h('select'), sa = h('select'), out = h('div');
  C.CATIONI.forEach(function (c, i) { sc.appendChild(h('option', { value: i, text: B(c.f + '^' + (c.q > 1 ? c.q : '') + '+') + '  ' + (C.multiValente(c) ? c.n + '(' + C.ROM[c.q] + ')' : c.n) })); });
  C.ANIONI.forEach(function (a, i) { sa.appendChild(h('option', { value: i, text: B(a.f + '^' + (a.q < -1 ? -a.q : '') + '-') + '  ' + (a.s || a.t) })); });
  sc.value = 11; sa.value = 15; sc.onchange = sa.onchange = costruisci;
  body.appendChild(h('div', { class: 'pan' }, [h('h3', { text: '★ Prevedi e verifica · dal nome alla formula (come nei test)' }), h('div', { class: 'nt', text: 'Nei test la docente usa i nomi «radice-ato + n.o.»: solfato(IV) = solfito SO₃²⁻, nitrato(III) = nitrito NO₂⁻, clorato(I) = ipoclorito ClO⁻.' }), qbox, h('button', { class: 'eb pr', text: 'Nuova domanda', onclick: nuova })]));
  body.appendChild(h('div', { class: 'pan' }, [h('h3', { text: 'Costruisci il composto: le cariche devono pareggiarsi' }), h('div', {}, ['Catione ', sc, ' Anione ', sa]), out,
   h('div', { class: 'nt', text: 'Ogni barra è un catione o un anione, lunga quanto la sua carica: servono tanti ioni quanti ne pareggiano la lunghezza (minimo comune multiplo delle cariche). Ione poliatomico con indice > 1 tra parentesi.' })]));
  function costruisci() {
   var c = C.CATIONI[+sc.value], a = C.ANIONI[+sa.value], k = C.indici(c, a), L = k[0] * c.q, n = C.nomiSale(c, a);
   out.innerHTML = '';
   var riga = function (ion, num, q, col) { var d = h('div'); for (var i = 0; i < num; i++) d.appendChild(h('span', { class: 'pz', text: B(ion.f), style: 'background:' + col + ';width:' + (Math.abs(q) * 46) + 'px;text-align:center' })); return d; };
   out.appendChild(riga(c, k[0], c.q, '#ffd24a')); out.appendChild(riga(a, k[1], a.q, '#4ad2ff'));
   out.appendChild(h('div', { class: 'nt', text: k[0] + ' × (' + (c.q > 0 ? '+' : '') + c.q + ') + ' + k[1] + ' × (' + a.q + ') = 0  ·  mcm = ' + L }));
   var t = h('table'); t.appendChild(h('tr', {}, [h('th', { text: 'Formula' }), h('td', { html: '<span class="big">' + B(C.formulaSale(c, a)) + '</span>' })]));
   if (n.stock) t.appendChild(h('tr', {}, [h('th', { text: 'Nome (docente, Stock)' }), h('td', { text: n.stock })]));
   t.appendChild(h('tr', {}, [h('th', { text: 'Tradizionale' }), h('td', { text: n.trad })]));
   if (n.prefissi) t.appendChild(h('tr', {}, [h('th', { text: 'Con prefissi' }), h('td', { text: n.prefissi })]));
   t.appendChild(h('tr', {}, [h('th', { text: 'Massa molare' }), h('td', { text: n3(C.massaMolare(C.formulaSale(c, a)), 5) + ' g/mol' })]));
   out.appendChild(t);
  }
  function nuova() {
   var d = domandaNome(rng); qbox.innerHTML = '';
   qbox.appendChild(h('div', { html: 'La formula di <b>' + d.nome + '</b> è:' }));
   scelta(qbox, d.opz.map(function (x) { return { v: x, html: B(x), t: B(x) }; }), d.ok, 'nomi', function () {
    qbox.appendChild(h('div', { class: 'nt', text: B(d.c.f + '^' + (d.c.q > 1 ? d.c.q : '') + '+') + ' e ' + B(d.a.f + '^' + (d.a.q < -1 ? -d.a.q : '') + '-') + ': ' + C.indici(d.c, d.a).join(' : ') + '. Altri nomi: ' + [d.nomi.stock, d.nomi.trad, d.nomi.prefissi].filter(Boolean).join(' · ') }));
   });
  }
  nuova(); costruisci();
 }

 /* ---- 3 · bilancia l'equazione ---- */
 function vBil(body) {
  var sel = h('select'), libero = h('input', { size: 34, placeholder: 'oppure scrivi: Fe + O2 -> Fe2O3' }), area = h('div'), cv = h('canvas', { width: 640, height: 220 }), tab = h('div'), fb = h('div', { class: 'fbk' });
  BIL.forEach(function (x, i) { sel.appendChild(h('option', { value: i, text: x.l })); });
  sel.onchange = function () { carica(BIL[+sel.value]); };
  libero.onkeydown = function (e) { if (e.key === 'Enter') daTesto(); };
  body.appendChild(h('div', { class: 'pan' }, [h('h3', { text: '★ Bilancia tu: la bilancia si raddrizza quando ogni elemento torna' }), h('div', {}, [sel, ' ', libero, ' ', h('button', { class: 'eb', text: 'Carica', onclick: daTesto })]),
   area, cv, tab, h('div', {}, [h('button', { class: 'eb pr', text: 'Verifica', onclick: verifica }), h('button', { class: 'eb', text: 'Mostra soluzione', onclick: soluzione }), h('button', { class: 'eb', text: 'Azzera', onclick: function () { carica(st.x); } })]), fb,
   h('div', { class: 'nt', text: 'Si cambiano solo i coefficienti, mai gli indici (cambierebbero la sostanza). Ordine consigliato: l\'elemento che compare in meno specie, H e O per ultimi; frazioni → moltiplica tutto. Con gli ioni si conserva anche la carica.' })]));
  var st = { x: null, cr: [], cp: [], inputs: [] };
  function daTesto() {
   var t = libero.value.replace(/→|=/g, '->'), parti = t.split('->');
   if (parti.length !== 2) { fb.className = 'fbk no'; fb.textContent = 'Scrivi reagenti -> prodotti.'; return; }
   var sp = function (s) { return s.split(/\s\+\s|\s\+(?=\s*[A-Z(])/).map(function (x) { return x.trim().replace(/^\d+\s*/, ''); }).filter(Boolean); };
   try { var x = { l: 'libera', r: sp(parti[0]), p: sp(parti[1]) }; x.r.concat(x.p).forEach(C.parse); carica(x); } catch (e) { fb.className = 'fbk no'; fb.textContent = 'Formula non valida: ' + e.message; }
  }
  function carica(x) {
   st.x = x; st.cr = x.r.map(function () { return 1; }); st.cp = x.p.map(function () { return 1; }); fb.textContent = ''; disegna();
  }
  function disegna() {
   area.innerHTML = ''; var eq = h('div', { class: 'eq' });
   var pezzo = function (f, arr, i) {
    var inp = h('input', { type: 'number', min: 1, value: arr[i] });
    inp.oninput = function () { arr[i] = Math.max(0, Math.round(+inp.value || 0)); aggiorna(); };
    return h('span', { class: 'sp' }, [h('button', { class: 'eb', text: '−', onclick: function () { if (arr[i] > 1) { arr[i]--; inp.value = arr[i]; aggiorna(); } } }), inp,
     h('button', { class: 'eb', text: '+', onclick: function () { arr[i]++; inp.value = arr[i]; aggiorna(); } }), h('b', { text: ' ' + B(f) })]);
   };
   st.x.r.forEach(function (f, i) { if (i) eq.appendChild(document.createTextNode(' + ')); eq.appendChild(pezzo(f, st.cr, i)); });
   eq.appendChild(document.createTextNode('  →  '));
   st.x.p.forEach(function (f, i) { if (i) eq.appendChild(document.createTextNode(' + ')); eq.appendChild(pezzo(f, st.cp, i)); });
   area.appendChild(eq); aggiorna();
  }
  function aggiorna() {
   var c = C.conteggio(st.x.r, st.x.p, st.cr, st.cp), t = h('table');
   t.appendChild(h('tr', {}, ['', 'sinistra', 'destra', ''].map(function (x) { return h('th', { text: x }); })));
   var mx = Math.max.apply(null, c.righe.map(function (x) { return Math.max(Math.abs(x.sx), Math.abs(x.dx)); }).concat([1]));
   c.righe.forEach(function (x) {
    var ok = x.sx === x.dx, bar = function (v) { return h('div', { class: 'bar' }, [h('i', { style: 'width:' + (100 * Math.abs(v) / mx) + '%;background:' + (ok ? 'var(--ok)' : '#ff9a3c') })]); };
    t.appendChild(h('tr', {}, [h('td', { html: '<b>' + x.el + '</b>' }), h('td', {}, [h('span', { text: String(x.sx) }), bar(x.sx)]), h('td', {}, [h('span', { text: String(x.dx) }), bar(x.dx)]), h('td', { class: ok ? 'ok' : 'ko', text: ok ? '✓' : '✗' })]));
   });
   tab.innerHTML = ''; tab.appendChild(t);
   // bilancia: inclinazione proporzionale agli elementi non pareggiati (segno = lato più "pesante" in massa)
   var ms = 0, md = 0; st.x.r.forEach(function (f, i) { ms += st.cr[i] * C.massaMolare(f); }); st.x.p.forEach(function (f, i) { md += st.cp[i] * C.massaMolare(f); });
   var sb = c.righe.filter(function (x) { return x.sx !== x.dx; }).length, ang = c.ok ? 0 : Math.max(-0.25, Math.min(0.25, (md - ms) / Math.max(ms, md) * 0.5 || (sb ? 0.12 : 0)));
   var x = cv.getContext('2d'), W = cv.width, H = cv.height; x.clearRect(0, 0, W, H);
   x.fillStyle = '#2a3358'; x.beginPath(); x.moveTo(W / 2 - 26, H - 12); x.lineTo(W / 2 + 26, H - 12); x.lineTo(W / 2, 122); x.closePath(); x.fill();
   x.save(); x.translate(W / 2, 122); x.rotate(ang); x.strokeStyle = c.ok ? '#3ccf8e' : '#ff9a3c'; x.lineWidth = 6; x.beginPath(); x.moveTo(-250, 0); x.lineTo(250, 0); x.stroke();
   [[-210, 'reagenti', ms], [210, 'prodotti', md]].forEach(function (p) { x.fillStyle = '#182039'; x.fillRect(p[0] - 75, -52, 150, 46); x.strokeStyle = '#9fb4ff'; x.lineWidth = 1.5; x.strokeRect(p[0] - 75, -52, 150, 46); x.fillStyle = '#e8ecf8'; x.font = '15px system-ui'; x.textAlign = 'center'; x.fillText(p[1], p[0], -32); x.fillStyle = '#aab4d8'; x.fillText(n3(p[2], 4) + ' g', p[0], -13); });
   x.restore(); x.fillStyle = c.ok ? '#3ccf8e' : '#ff9a3c'; x.font = 'bold 15px system-ui'; x.textAlign = 'center';
   x.fillText(c.ok ? 'Atomi e carica conservati' : (sb + (sb === 1 ? ' riga non pareggiata' : ' righe non pareggiate')), W / 2, H - 22);
  }
  function verifica() {
   var v = verificaCoef(st.x.r, st.x.p, st.cr, st.cp); fb.className = 'fbk ' + (v.ok ? 'si' : 'no'); fb.textContent = (v.ok ? '✓ ' : '✗ ') + v.msg;
   if (st.x.l !== 'libera') emit('bilancia', v.ok);
  }
  function soluzione() {
   var b = C.bilancia(st.x.r, st.x.p);
   if (!b.ok) { fb.className = 'fbk no'; fb.textContent = 'Il calcolo non dà un\'unica soluzione: ' + b.motivo + '.'; return; }
   st.cr = b.c.slice(0, st.x.r.length); st.cp = b.c.slice(st.x.r.length); disegna(); fb.className = 'fbk si'; fb.textContent = 'Soluzione: ' + C.bellaEq(b);
  }
  carica(BIL[0]);
 }

 /* ---- 4 · reagente limitante ---- */
 function vLim(body) {
  var sel = h('select'), campi = h('div'), qbox = h('div', { class: 'qbox' }), out = h('div');
  REAZ.forEach(function (x, i) { sel.appendChild(h('option', { value: i, text: x.l })); });
  sel.onchange = function () { carica(+sel.value); };
  body.appendChild(h('div', { class: 'pan' }, [h('h3', { text: '★ Reagenti, prodotti e avanzi' }), sel, campi, qbox, out,
   h('div', { class: 'nt', text: 'Metodo della docente (slide 9 pag. 12–15, esercitazione 2): moli di ogni reagente divise per il suo coefficiente; il valore più piccolo indica il limitante. Non si confrontano i grammi né le moli senza dividere.' })]));
  var st = { x: null, inp: [] };
  function carica(i) {
   st.x = REAZ[i]; campi.innerHTML = ''; st.inp = [];
   var b = C.bilancia(st.x.r, st.x.p); st.b = b;
   campi.appendChild(h('div', { class: 'eq', text: C.bellaEq(b) }));
   st.x.r.forEach(function (f, k) {
    var inp = h('input', { value: String(st.x.m[k]).replace('.', ','), size: 8 }); st.inp.push(inp);
    campi.appendChild(h('span', { style: 'margin-right:14px' }, [B(f) + ': ', inp, ' ' + st.x.u]));
   });
   campi.appendChild(h('button', { class: 'eb pr', text: 'Usa questi dati', onclick: domanda }));
   domanda();
  }
  function domanda() {
   var mol = {}, err = false;
   st.x.r.forEach(function (f, k) { var v = leggiNum(st.inp[k].value); if (!(v > 0)) err = true; mol[f] = st.x.u === 'g' ? v / C.massaMolare(f) : v; });
   qbox.innerHTML = ''; out.innerHTML = '';
   if (err) { qbox.appendChild(h('div', { class: 'ko', text: 'Inserisci quantità positive.' })); return; }
   var L = C.limitante(st.b, mol);
   var sol = risultato(L, mol); sol.className = 'veil';
   qbox.appendChild(h('div', { text: 'Prevedi: quale reagente è il limitante?' }));
   scelta(qbox, st.x.r.map(function (f) { return { v: f, html: B(f), t: B(f) }; }), L.lim, 'limitante', function () { sol.className = ''; });
   out.appendChild(sol);
  }
  function risultato(L, mol) {
   var d = h('div'), t = h('table'), sp = st.b.r.concat(st.b.p), mx = 0;
   t.appendChild(h('tr', {}, ['Specie', 'Coeff.', 'Iniziale (mol)', 'Variazione', 'Finale (mol)', 'Finale (g)', ''].map(function (x) { return h('th', { text: x }); })));
   sp.forEach(function (x, k) { var f = x[1], ini = k < st.b.r.length ? mol[f] : 0, fin = k < st.b.r.length ? L.resta[f] : L.prodotti[f]; mx = Math.max(mx, ini, fin); });
   sp.forEach(function (x, k) {
    var f = x[1], re = k < st.b.r.length, ini = re ? mol[f] : 0, fin = re ? L.resta[f] : L.prodotti[f], dv = (re ? -1 : 1) * x[0] * L.xi;
    t.appendChild(h('tr', {}, [h('td', { html: '<b>' + B(f) + '</b>' + (f === L.lim ? ' <span class="ko">limitante</span>' : '') }), h('td', { text: String(x[0]) }), h('td', { text: n3(ini, 4) }), h('td', { text: (dv >= 0 ? '+' : '−') + n3(Math.abs(dv), 4) }),
     h('td', { text: n3(fin, 4) }), h('td', { text: n3(fin * C.massaMolare(f), 4) }), h('td', { style: 'width:30%' }, [h('div', { class: 'bar' }, [h('i', { style: 'width:' + (100 * ini / mx) + '%;background:#4ad2ff;opacity:.6' })]), h('div', { class: 'bar' }, [h('i', { style: 'width:' + (100 * fin / mx) + '%;background:' + (re ? '#ff9a3c' : '#3ccf8e') })])])]));
   });
   d.appendChild(h('div', { class: 'nt', text: 'Moli / coefficienti: ' + L.rapporti.map(function (x) { return B(x[0]) + ' ' + n3(x[1], 4); }).join(' · ') + ' → il più piccolo è ' + B(L.lim) + '. Avanzamento ξ = ' + n3(L.xi, 4) + ' mol.' }));
   d.appendChild(t);
   var mi = 0, mf = 0; st.b.r.forEach(function (x) { mi += mol[x[1]] * C.massaMolare(x[1]); mf += L.resta[x[1]] * C.massaMolare(x[1]); }); st.b.p.forEach(function (x) { mf += L.prodotti[x[1]] * C.massaMolare(x[1]); });
   d.appendChild(h('div', { class: 'nt', text: 'Barre: azzurro = inizio, arancio/verde = fine. Massa totale: ' + n3(mi, 4) + ' g all\'inizio, ' + n3(mf, 4) + ' g alla fine (si conserva).' }));
   return d;
  }
  carica(0);
 }

 /* ---- 5 · semireazioni ---- */
 function vRedox(body) {
  var sel = h('select'), qbox = h('div', { class: 'qbox' }), out = h('div');
  RDX.forEach(function (x, i) { sel.appendChild(h('option', { value: i, text: x.l })); });
  sel.onchange = function () { carica(+sel.value); };
  body.appendChild(h('div', { class: 'pan' }, [h('h3', { text: '★ Semireazioni passo per passo (metodo della docente)' }), sel, qbox, out,
   h('div', { class: 'nt', text: 'Ordine delle slide (dispensa 9 pag. 23) e dell\'esercitazione 3: 1 atomi dell\'elemento che cambia n.o.; 2 elettroni; 3 cariche con H⁺ (acido) o OH⁻ (basico); 4 masse con H₂O. Poi si moltiplica per pareggiare gli elettroni e si somma.' })]));
  function carica(i) {
   var x = RDX[i], r = C.redox(x.rid, x.oss, x.amb); qbox.innerHTML = ''; out.innerHTML = '';
   if (!r.ok) { out.appendChild(h('div', { class: 'ko', text: r.motivo })); return; }
   var sol = soluzione(x, r); sol.className = 'veil';
   qbox.appendChild(h('div', { html: 'Reazione (' + x.amb + '): <b>' + B(x.rid[0]) + (x.oss[0] !== x.rid[0] ? ' + ' + B(x.oss[0]) : '') + ' → ' + B(x.rid[1]) + ' + ' + B(x.oss[1]) + '</b>' }));
   qbox.appendChild(h('div', { text: 'Prevedi: quanti elettroni acquista ' + B(x.rid[0]) + ' per formula, nella semireazione di riduzione?' }));
   var e = r.rid.e, opz = unici([e, e + 1, e - 1, e + 2, e * 2, Math.max(1, e - 2)]).filter(function (v) { return v > 0; }).slice(0, 5).sort(function (a, b) { return a - b; }).map(String);
   scelta(qbox, opz, String(e), 'redox', function () { sol.className = ''; });
   out.appendChild(sol);
  }
  function soluzione(x, r) {
   var d = h('div'), blocco = function (tit, S, k) {
    var ol = h('ol'); S.passi.forEach(function (p) { ol.appendChild(h('li', { html: p.t + '<br><b>' + C.bellaEq(p.eq) + '</b>' })); });
    return h('div', { class: 'pan' }, [h('h3', { text: tit + ' (' + S.e + ' e⁻) × ' + k }), ol]);
   };
   d.appendChild(h('div', { class: 'grid' }, [blocco('Riduzione: ' + B(x.rid[0]) + ' → ' + B(x.rid[1]), r.rid, r.kr), blocco('Ossidazione: ' + B(x.oss[0]) + ' → ' + B(x.oss[1]), r.oss, r.ko)]));
   d.appendChild(h('div', { class: 'eq', html: 'Somma' + (r.G > 1 ? ' e semplificazione per ' + r.G : '') + ':<br><b>' + C.bellaEq(r) + '</b>' }));
   d.appendChild(h('div', { class: 'nt', text: 'Ossidante: ' + B(r.ossidante) + ' (si riduce) · riducente: ' + B(r.riducente) + ' (si ossida) · elettroni scambiati: ' + r.e + (x.rid[0] === x.oss[0] ? ' · dismutazione: la stessa specie si ossida e si riduce' : '') + '.' }));
   var ck = C.conteggio(r.r.map(function (y) { return y[1]; }), r.p.map(function (y) { return y[1]; }), r.r.map(function (y) { return y[0]; }), r.p.map(function (y) { return y[0]; }));
   d.appendChild(h('div', { class: 'nt', text: 'Controllo: ' + ck.righe.map(function (y) { return y.el + ' ' + y.sx + '/' + y.dx; }).join(' · ') }));
   return d;
  }
  carica(0);
 }

 /* ---- 6 · combustioni e aria ---- */
 function vComb(body) {
  var sel = h('select'), m = h('input', { value: '10,0', size: 7 }), ecc = h('input', { value: '0', size: 4 }), modo = h('select'), qbox = h('div', { class: 'qbox' }), out = h('div');
  COMB.forEach(function (x, i) { sel.appendChild(h('option', { value: i, text: x[1] + ' ' + B(x[0]) })); });
  [['vol', 'aria al 21% di O₂ in volume (moli)'], ['massa', 'aria al 23,2% di O₂ in massa']].forEach(function (x) { modo.appendChild(h('option', { value: x[0], text: x[1] })); });
  sel.onchange = m.onchange = ecc.onchange = modo.onchange = calcola;
  body.appendChild(h('div', { class: 'pan' }, [h('h3', { text: '★ Combustione completa e aria necessaria' }), h('div', {}, ['Combustibile ', sel, ' massa ', m, ' g · eccesso d\'aria ', ecc, ' % · ', modo]), qbox, out,
   h('div', { class: 'nt', text: 'Bilancio C, poi H, poi O (slide 9 pag. 48). Per CₓHᵧ servono x + y/4 mol di O₂ per mole. Eccesso tipico (slide pag. 46): 4% gas, 10% liquidi, 15% solidi. «Eccesso del 15%» = 15% in più dello stechiometrico.' })]));
  function calcola() {
   var f = COMB[+sel.value][0], mm = leggiNum(m.value), e = leggiNum(ecc.value) || 0, c = C.combustione(f); qbox.innerHTML = ''; out.innerHTML = '';
   if (!(mm > 0)) { out.appendChild(h('div', { class: 'ko', text: 'Massa non valida.' })); return; }
   var n = mm / C.massaMolare(f), o2 = n * c.O2, d = h('div');
   d.appendChild(h('div', { class: 'eq', text: C.bellaEq(c.eq) }));
   var t = h('table'), riga = function (a, b) { t.appendChild(h('tr', {}, [h('th', { text: a }), h('td', { text: b })])); };
   riga('Moli di combustibile', n3(mm) + ' / ' + n3(C.massaMolare(f), 5) + ' = ' + n3(n, 4) + ' mol');
   riga('O₂ stechiometrico', n3(c.O2, 3) + ' × ' + n3(n, 4) + ' = ' + n3(o2, 4) + ' mol = ' + n3(o2 * C.massaMolare('O2'), 4) + ' g');
   if (modo.value === 'vol') { var ar = o2 / 0.21; riga('Aria stechiometrica', n3(o2, 4) + ' / 0,21 = ' + n3(ar, 4) + ' mol'); riga('Aria con eccesso ' + n3(e, 3) + '%', n3(ar * (1 + e / 100), 4) + ' mol (a c.n., 0 °C e 1 atm: ' + n3(ar * (1 + e / 100) * 22.414, 4) + ' L)'); }
   else { var am = o2 * C.massaMolare('O2') / 0.232; riga('Aria stechiometrica', n3(o2 * C.massaMolare('O2'), 4) + ' / 0,232 = ' + n3(am, 4) + ' g'); riga('Aria con eccesso ' + n3(e, 3) + '%', n3(am * (1 + e / 100), 4) + ' g'); }
   riga('CO₂ prodotta', n3(n * c.CO2, 4) + ' mol = ' + n3(n * c.CO2 * C.massaMolare('CO2'), 4) + ' g');
   riga('H₂O prodotta', n3(n * c.H2O, 4) + ' mol = ' + n3(n * c.H2O * C.massaMolare('H2O'), 4) + ' g');
   d.appendChild(t); d.className = 'veil';
   qbox.appendChild(h('div', { text: 'Prevedi: quante moli di O₂ servono per bruciare 1 mol di ' + COMB[+sel.value][1] + '?' }));
   var v = c.O2, opz = unici([v, v + 1, v - 1, v + 0.5, v * 2, v - 0.5].filter(function (x) { return x > 0; })).slice(0, 5).sort(function (a, b) { return a - b; }).map(function (x) { return n3(x, 3); });
   scelta(qbox, opz, n3(v, 3), 'combustione', function () { d.className = ''; });
   out.appendChild(d);
  }
  calcola();
 }

 /* ---- 7 · problemi del compito ---- */
 function vProb(body) {
  var sel = h('select'), box = h('div');
  PROB.forEach(function (x, i) { sel.appendChild(h('option', { value: i, text: (x[0].charAt(0) === 'P' ? 'Problema ' + x[0].slice(1) : 'Esame ' + x[0].slice(2).replace(/(\d\d)(\d\d)(\d{4})-(\d)/, '$1/$2/$3 n. $4')) })); });
  sel.onchange = function () { carica(+sel.value); };
  body.appendChild(h('div', { class: 'pan' }, [h('h3', { text: '★ Problemi del compito: risolvi, poi controlla' }), sel, box,
   h('div', { class: 'nt', text: 'Scrivi i risultati (virgola o punto, anche 1,2e-3). Tolleranza ±2% per le differenze di arrotondamento delle masse atomiche. La soluzione è calcolata passo per passo dal codice e, dove esiste, confrontata con quella della docente.' })]));
  if (opts.tool && /^pb/.test(opts.tool)) { var k = PROB.map(function (x) { return x[2]; }).indexOf(opts.tool); if (k >= 0) sel.value = k; }
  function testo(id) {
   try { var b = g.SITO && g.SITO.byMateria.chimica.blocchi.filter(function (x) { return x.id === 'b3'; })[0]; var t = b && b.testi[id]; return t ? t.t.replace(/ → Ora rispondi.*$/, '').replace(/ \(Soluzione calcolata:.*\)$/, '') : ''; } catch (e) { return ''; }
  }
  function carica(i) {
   var x = PROB[i], s = C.risolvi(x[0]); box.innerHTML = '';
   box.appendChild(h('div', { class: 'qbox', text: testo(x[1]) || 'Testo nella lista del blocco (' + x[1] + ').' }));
   var inps = [], t = h('table');
   s.ris.forEach(function (r) {
    var inp = h('input', { size: 10 }), esito = h('td'); inps.push([inp, esito, r]);
    t.appendChild(h('tr', {}, [h('td', { text: r.lab }), h('td', {}, [inp, ' ' + (r.u || '')]), esito]));
   });
   box.appendChild(t);
   var sol = h('div', { style: 'display:none' }), ol = h('ol'); s.passi.forEach(function (p) { ol.appendChild(h('li', { text: p })); }); sol.appendChild(ol);
   sol.appendChild(h('div', { class: 'nt', text: 'Risultati: ' + s.ris.map(function (r) { return r.lab + ' = ' + (typeof r.v === 'number' ? n3(r.v) : B(r.v)) + ' ' + (r.u || ''); }).join(' · ') }));
   box.appendChild(h('div', {}, [h('button', { class: 'eb pr', text: 'Controlla', onclick: function () {
    var tutti = true, almeno = false;
    inps.forEach(function (z) {
     var r = z[2], v = z[0].value.trim(), ok;
     if (!v) { z[1].textContent = ''; return; }
     almeno = true;
     if (typeof r.v === 'number') { var n = leggiNum(v); ok = confronta(n, r.v) || (r.alt !== undefined && confronta(n, r.alt)); }
     else ok = v.replace(/\s/g, '').toLowerCase() === r.v.toLowerCase() || v.replace(/\s/g, '').toLowerCase() === B(r.v).toLowerCase();
     z[1].className = ok ? 'ok' : 'ko'; z[1].textContent = ok ? '✓' : '✗'; if (!ok) tutti = false;
    });
    if (almeno) emit(x[2], tutti);
   } }), h('button', { class: 'eb', text: 'Mostra soluzione', onclick: function () { sol.style.display = ''; } })]));
   box.appendChild(sol);
  }
  carica(+sel.value);
 }
}

var TOOLS = [
 { id: 'nox', title: 'Numeri di ossidazione: a chi vanno gli elettroni', desc: 'Sposta le coppie di elettroni sulle strutture di Lewis, fai tornare la somma delle cariche gradino per gradino, sali e scendi la scala dei n.o. di un elemento.', units: ['d7-1', 'd7-2', 'd9-4'], largo: true },
 { id: 'nomi', title: 'Nomi e formule: ioni a incastro e desinenze', desc: 'Incastra cationi e anioni finché le cariche pareggiano, aggiungi ossigeni e H⁺ per vedere come cambia il nome, conta gli atomi con i prefissi.', units: ['d8-4', 'd8-1', 'd8-2', 'd8-3', 'd8-5'], largo: true },
 { id: 'bilancia', title: 'Bilanciare con le molecole', desc: 'Due piatti con le molecole disegnate e gli atomi contati uno per uno. Poi la stessa reazione in moli, grammi e volumi di gas, e la reazione di formazione.', units: ['d9-1'], largo: true, compiti: ['b3-Q3.15', 'b3-Q3.8', 'b3-Q3.17'].map(function (v) { return { id: v, dati: v.slice(3) }; }).concat([{ id: 'ex-T-12012024B-2', dati: 'f-NaCl' }]) },
 { id: 'limitante', title: 'Chi finisce prima: limitante e resa', desc: 'Le molecole si mettono in fila, una colonna per ogni volta che la reazione può avvenire: chi riempie meno colonne è il limitante. Poi grammi, moli, avanzi e resa con i numeri dei compiti.', units: ['d9-2'], largo: true, compiti: [{ id: 'b3-Q3.16', dati: 'Q3.16' }, { id: 'b3-Q3.22', dati: 'Q3.22' }, { id: 'b3-P3.1', dati: 'P3.1' }, { id: 'b3-P3.2', dati: 'P3.2' }, { id: 'b3-P3.3a', dati: 'P3.3' }, { id: 'b3-P3.3b', dati: 'P3.3' }, { id: 'b3-P3.4a', dati: 'P3.4' }, { id: 'b3-P3.4b', dati: 'P3.4' }, { id: 'ex-C-07062024-2', dati: 'C-07062024-2' }, { id: 'ex-C-12012024-2', dati: 'C-12012024-2' }] },
 { id: 'ioniche', title: 'Soluzioni che si mescolano', desc: 'Versi una soluzione nell’altra e guardi quali ioni si uniscono (solido, gas o acqua) e quali restano spettatori. Poi l’equazione ionica netta a tessere e i tipi di reazione.', units: ['d9-3'], largo: true, compiti: [{ id: 'b3-Q3.21', dati: 'Q3.21' }, { id: 'b3-P3.9a', dati: 'P3.9a' }, { id: 'b3-P3.9b', dati: 'P3.9' }, { id: 'b3-P3.9c', dati: 'P3.9' }] },
 { id: 'redox', title: 'Bilanciare una redox', desc: 'Costruisci una semireazione trascinando elettroni, H⁺ e H₂O, scegli quante volte avviene ognuna guardando gli elettroni passare, poi il metodo diretto sulle equazioni delle slide.', units: ['d9-5', 'd9-4'], largo: true, compiti: [{ id: 'b3-Q3.17', dati: 'Q3.17' }, { id: 'b3-Q3.18', dati: 'Q3.18' }, { id: 'b3-Q3.19', dati: 'Q3.19' }, { id: 'b3-P3.5', dati: 'P3.5' }, { id: 'b3-P3.6', dati: 'P3.6' }, { id: 'b3-P3.7', dati: 'P3.7' }, { id: 'b3-P3.8a', dati: 'P3.8a' }, { id: 'b3-P3.8b', dati: 'P3.8b' }, { id: 'b3-P3.8c', dati: 'P3.8c' }, { id: 'b3-P3.10a', dati: 'P3.10' }, { id: 'ex-C-12012024-4', dati: 'C-12012024-4' }, { id: 'ex-C-30012026-2', dati: 'C-30012026-2' }] },
 { id: 'elettroni', title: 'Chi cede elettroni a chi', desc: 'Immergi una lamina di metallo in un acido o in un altro sale: gli elettroni passano solo se lo ione sta più in alto nella scala dei potenziali. Poi una titolazione con la buretta, contando gli elettroni.', units: ['d9-4', 'd9-5'], largo: true, compiti: [{ id: 'ex-T-12012024B-3', dati: 'T-12012024B-3' }, { id: 'b3-Q3.17', dati: 'Q3.17' }, { id: 'b3-P3.10b', dati: 'P3.10' }, { id: 'b3-P3.10c', dati: 'P3.10' }, { id: 'b3-P3.5', dati: 'P3.5' }] },
 { id: 'combustione', title: 'Combustioni e aria', desc: 'Smonta la molecola e conta quanti O₂ vogliono i suoi atomi. Poi accendi il bruciatore: aria giusta, scarsa o in eccesso, che cosa esce nei fumi e la massa che si conserva. Alla fine le miscele di due combustibili.', units: ['d9-6'], largo: true, compiti: [{ id: 'b3-Q3.20', dati: 'Q3.20' }, { id: 'b3-P3.11a', dati: 'P3.11' }, { id: 'b3-P3.11b', dati: 'P3.11' }, { id: 'b3-P3.11c', dati: 'P3.11' }, { id: 'ex-C-08022023-1', dati: 'C-08022023-1' }] },
 { id: 'problemi', title: 'Problemi del compito', units: ['d9-2', 'd9-5', 'd9-6'] },
 { id: 'noxmedio', title: 'N.o. medio e carica formale', units: ['d7-2'], nascosto: true },
 { id: 'noscala', title: 'Ossidante, riducente, elettroni scambiati', units: ['d9-4'], nascosto: true },
 { id: 'nomioni', title: 'Ossoanioni: numero romano e desinenza', units: ['d8-1'], nascosto: true }, { id: 'nomibin', title: 'Composti binari: prefissi e numero romano', units: ['d8-2'], nascosto: true },
 { id: 'nomiacidi', title: 'Idrossidi, acidi e anidridi', units: ['d8-3'], nascosto: true }, { id: 'nomiextra', title: 'Perossidi', units: ['d8-5'], nascosto: true },
 { id: 'pbst', title: 'Problemi: stechiometria', units: ['d9-2'], nascosto: true },
 { id: 'pbrx', title: 'Problemi: semireazioni', units: ['d9-5'], nascosto: true },
 { id: 'pbrd', title: 'Problemi: redox', units: ['d9-4'], nascosto: true },
 { id: 'pbcb', title: 'Problemi: combustioni', units: ['d9-6'], nascosto: true }
];
/* strumento nascosto → laboratorio in cui si apre */
var MAPPA = { noxmedio: 'nox', noscala: 'nox', nomioni: 'nomi', nomibin: 'nomi', nomiacidi: 'nomi', nomiextra: 'nomi' };
function mount(el, opts) {
 opts = opts || {}; var id = MAPPA[opts.tool] || opts.tool, n = 0, lab = g.B3LAB && g.B3LAB[id];
 if (!lab) return vecchio(el, opts);
 el.innerHTML = ''; lab.mount(el, function (ok, sotto) { if (typeof opts.onResult === 'function') opts.onResult('atlas-b3-' + (sotto || id) + '-' + (++n), ok); }, opts.dati);
}
g.AtlasB3 = {
 version: '1.0', tools: TOOLS, mount: mount,
 _core: { NOX: NOX, BIL: BIL, RDX: RDX, COMB: COMB, REAZ: REAZ, PROB: PROB, domandaNox: domandaNox, domandaNome: domandaNome, verificaCoef: verificaCoef, confronta: confronta, leggiNum: leggiNum }
};
})(typeof window !== 'undefined' ? window : globalThis);
