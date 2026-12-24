/* Atlante · Chimica, Blocco 4 (stati di aggregazione, gas, passaggi di stato).
 * I laboratori stanno ognuno nel suo file (B4LAB, fatti con la base js/lab):
 *  - lab_gas.js: il gas nel pistone, pressione contata dagli urti, pesare un gas sconosciuto, unità di misura;
 *  - lab_miscela.js: pressioni parziali, gas raccolto sull'acqua, reazioni in cui si contano i litri;
 *  - lab_maxwell.js: molecole che si urtano fino alla curva di Maxwell, diffusione, effusione;
 *  - lab_reale.js: van der Waals, fattore z, liquefazione della CO₂ (Span e Wagner);
 *  - lab_fasi.js: diagramma P–T di H₂O (IAPWS) e CO₂, curva di riscaldamento, Clapeyron;
 *  - lab_vapore.js: recipiente chiuso, ebollizione, Clausius–Clapeyron;
 *  - compito.js e problemi.js: problemi del compito con correzione numerica.
 * Qui restano le formule dei gas (le usano i test), la mappa strumento → unità e il montaggio.
 * Contratto: window.AtlasB4 = {version, tools, mount(el, opts), _core}; opts.onResult('atlas-b4-<tool>-<k>', ok). */
(function (g) {
'use strict';
var R = 0.08206, RJ = 8.314, K0 = 273.15;
/* costanti di van der Waals (slide 10, dispensa 13): a in L²·atm/mol², b in L/mol; M in g/mol (IUPAC) */
var GAS = [
 ['He', 0.034, 0.0237, 4.0026], ['Ne', 0.211, 0.0171, 20.180], ['Ar', 1.35, 0.0322, 39.948], ['Kr', 2.32, 0.0398, 83.798], ['Xe', 4.19, 0.0511, 131.29],
 ['H₂', 0.244, 0.0266, 2.016], ['N₂', 1.39, 0.0391, 28.014], ['O₂', 1.36, 0.0318, 31.998], ['Cl₂', 6.49, 0.0562, 70.90], ['CO₂', 3.59, 0.0427, 44.009],
 ['CH₄', 2.25, 0.0428, 16.043], ['NH₃', 4.17, 0.0371, 17.031], ['H₂O', 5.46, 0.0305, 18.015]
].map(function (x) { return { nome: x[0], a: x[1], b: x[2], M: x[3] }; });
function gasBy(n) { return GAS.filter(function (x) { return x.nome === n; })[0]; }

/* ---------- gas: funzioni pure ---------- */
function pIdeale(n, V, T) { return n * R * T / V; }
function pVdw(n, V, T, a, b) { return n * R * T / (V - n * b) - a * n * n / (V * V); }
function vrms(T, M) { return Math.sqrt(3 * RJ * T / (M / 1000)); }
function vmedia(T, M) { return Math.sqrt(8 * RJ * T / (Math.PI * M / 1000)); }
function vprob(T, M) { return Math.sqrt(2 * RJ * T / (M / 1000)); }
function maxwell(v, T, M) { var m = M / 1000, c = m / (2 * Math.PI * RJ * T); return 4 * Math.PI * Math.pow(c, 1.5) * v * v * Math.exp(-m * v * v / (2 * RJ * T)); }
function tcVdw(a, b) { return 8 * a / (27 * R * b); }
/* stato di un gas (miscela A + B): pressioni ideali parziali; vdW solo per un gas puro */
function statoGas(s) {
 var A = gasBy(s.gA), B = s.nB > 0 ? gasBy(s.gB) : null, pA = pIdeale(s.nA, s.V, s.T), pB = B ? pIdeale(s.nB, s.V, s.T) : 0, nt = s.nA + (B ? s.nB : 0);
 var o = { pA: pA, pB: pB, pTot: pA + pB, xA: s.nA / nt, xB: B ? s.nB / nt : 0, vA: vrms(s.T, A.M), vB: B ? vrms(s.T, B.M) : 0, Ec: 1.5 * RJ * s.T / 6.02214076e23 };
 if (!B) { o.pv = pVdw(s.nA, s.V, s.T, A.a, A.b); o.z = o.pv * s.V / (s.nA * R * s.T); o.diff = (o.pv - pA) / pA * 100; o.Tc = tcVdw(A.a, A.b); }
 return o;
}

/* strumenti nascosti: l'argomento preciso a cui va l'esito di una domanda */
var QTYPES = [
 { id: 'gasleggi', title: 'Leggi semplici dei gas', units: ['d11-2'] },
 { id: 'gaspv', title: 'PV = nRT con le unità', units: ['d11-1'] },
 { id: 'gasdalton', title: 'Pressioni parziali', units: ['d11-4'] },
 { id: 'gasreale', title: 'Gas reale e gas ideale', units: ['d13-2'] },
 { id: 'mxvel', title: 'Velocità molecolari', units: ['d12-3'] },
 { id: 'mxforma', title: 'Forma della distribuzione', units: ['d12-4'] },
 { id: 'fstato', title: 'Stato sul diagramma P–T', units: ['d10-3'] },
 { id: 'fpercorso', title: 'Passaggi lungo un cammino', units: ['d10-3'] },
 { id: 'fclap', title: 'Segno di dP/dT (Clapeyron)', units: ['d10-4'] },
 { id: 'gasmol', title: 'Massa molare, densità e volume molare', units: ['d11-3'] },
 { id: 'gasurti', title: 'La pressione come urti', units: ['d12-1'] },
 { id: 'gasacqua', title: 'Gas raccolto sull\'acqua', units: ['d11-4'] },
 { id: 'gasvol', title: 'Reazioni tra gas: contare i volumi', units: ['d11-3'] },
 { id: 'gasz', title: 'Fattore z', units: ['d13-1'] },
 { id: 'gascrit', title: 'Temperatura critica e liquefazione', units: ['d13-3'] },
 { id: 'mxec', title: 'Temperatura ed energia cinetica', units: ['d12-2'] },
 { id: 'fcalore', title: 'Passaggi di stato e calore', units: ['d10-2'] },
 { id: 'fener', title: 'Energia cinetica e attrazioni', units: ['d10-1'] },
 { id: 'vappress', title: 'Tensione di vapore ed ebollizione', units: ['d13-4'] },
 { id: 'vapcc', title: 'Clausius–Clapeyron per il vapore', units: ['d13-4'] }
];
/* ---------- strumenti ----------
 * I laboratori stanno in lab_*.js (B4LAB); qui restano i dati, le funzioni pure e la mappa strumento → unità.
 * "sotto" = id dello strumento nascosto a cui va l'esito di una domanda: così torna "da rivedere" proprio l'argomento sbagliato. */
function lab(nome) { return function (el, rep, dati) { g.B4LAB[nome].mount(el, rep, dati); }; }
var TOOLS = [
 { id: 'gas', title: 'Il gas nel pistone: P, V, T, n', desc: 'Boyle, Charles e Gay-Lussac con un pistone da trascinare, la pressione misurata contando gli urti, un gas sconosciuto da pesare e le conversioni di unità.', units: ['d11-2', 'd11-1', 'd11-3', 'd12-1'], largo: true, m: lab('gas') },
 { id: 'miscela', title: 'Miscele: pressioni parziali e reazioni', desc: 'Ogni gas spinge per conto suo: manometri separati, il gas raccolto sull’acqua e le reazioni in cui si contano i litri invece delle moli.', units: ['d11-4', 'd11-3', 'd11-1'], largo: true, m: lab('miscela') },
 { id: 'maxwell', title: 'Quanto corrono le molecole', desc: 'Molecole che si urtano e si scambiano velocità fino alla curva di Maxwell, la gara di ammoniaca e acido cloridrico nel tubo, la fuga dal forellino.', units: ['d12-4', 'd12-2', 'd12-3'], largo: true, m: lab('maxwell') },
 { id: 'reale', title: 'Gas veri: van der Waals e liquefazione', desc: 'Il volume delle molecole e le loro attrazioni, il fattore z, e la CO₂ compressa fino a diventare liquida, sopra e sotto la temperatura critica.', units: ['d13-2', 'd13-1', 'd13-3'], largo: true, m: lab('reale') },
 { id: 'fasi', title: 'Solido, liquido, gas: il diagramma P–T', desc: 'Trascina il punto sul diagramma e guarda le molecole fondere, bollire, sublimare. Poi la curva di riscaldamento e la pendenza di Clapeyron.', units: ['d10-3', 'd10-4', 'd10-2', 'd10-1'], largo: true, m: lab('fasi') },
 { id: 'vapore', title: 'Tensione di vapore ed ebollizione', desc: 'Un liquido chiuso con il suo vapore, l’acqua che bolle in montagna e in pentola a pressione, la retta ln P contro 1/T.', units: ['d13-4', 'd10-2'], largo: true, m: lab('vapore') },
 { id: 'compito', title: 'Compito con correzione (problemi P4.x)', desc: 'I problemi del Blocco 4: scrivi i risultati e il sito li confronta con quelli calcolati.', units: ['d11-1', 'd11-3', 'd11-4', 'd12-2', 'd12-3', 'd13-2', 'd13-4', 'd10-3', 'd10-4'] }
];
var MAPPA = { gasleggi: 'gas', gaspv: 'gas', gasmol: 'gas', gasurti: 'gas', gasdalton: 'miscela', gasacqua: 'miscela', gasvol: 'miscela', gasreale: 'reale', gasz: 'reale', gascrit: 'reale', mxvel: 'maxwell', mxforma: 'maxwell', mxec: 'maxwell', fstato: 'fasi', fpercorso: 'fasi', fclap: 'fasi', fcalore: 'fasi', fener: 'fasi', vappress: 'vapore', vapcc: 'vapore' };
var CSS = '.b4t{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}';
/* Con opts.tool si apre solo quello strumento (una pagina per laboratorio); senza, c'è un menu. */
function mount(el, opts) {
 opts = opts || {}; el.innerHTML = '';
 var n = 0, P = g.ProblemiB4 || [], prob = P.filter(function (p) { return p.tool === opts.tool; })[0], D = g.document, id = prob ? 'compito' : MAPPA[opts.tool] || opts.tool;
 var uno = TOOLS.filter(function (t) { return t.id === id; })[0], nav = D.createElement('div'), area = D.createElement('div'), css = D.createElement('style'); css.textContent = CSS; nav.className = 'b4t'; el.appendChild(css); if (!uno) el.appendChild(nav); el.appendChild(area);
 function rep(t) { return function (ok, sotto) { if (typeof opts.onResult === 'function') opts.onResult('atlas-b4-' + (sotto || t.id) + '-' + (++n), ok); }; }
 function apri(t) {
  if (!uno) { nav.innerHTML = ''; TOOLS.forEach(function (x) { var b = D.createElement('button'); b.type = 'button'; b.className = 'pill' + (x === t ? ' on' : ''); b.textContent = x.title; b.onclick = function () { apri(x); }; nav.appendChild(b); }); }
  area.innerHTML = ''; if (t.m) t.m(area, rep(t), t === uno ? opts.dati : undefined); else g.CompitoChimica.mount(area, P, { onResult: opts.onResult, problema: prob ? prob.tool : opts.dati }, 'atlas-b4', 'b4');
 }
 apri(uno || TOOLS[0]);
}

g.AtlasB4 = {
 version: '2.0',
 tools: TOOLS.map(function (t) { return { id: t.id, title: t.title, units: t.units, desc: t.desc, largo: t.largo }; }).concat(QTYPES.map(function (q) { return { id: q.id, title: q.title, units: q.units, nascosto: true }; }))
  .concat((g.ProblemiB4 || []).map(function (p) { return { id: p.tool, title: 'Problema ' + p.id, units: [p.u], nascosto: true }; })),
 mount: mount,
 _core: { GAS: GAS, gasBy: gasBy, pIdeale: pIdeale, pVdw: pVdw, vrms: vrms, vmedia: vmedia, vprob: vprob, maxwell: maxwell, tcVdw: tcVdw, statoGas: statoGas, QTYPES: QTYPES }
};
})(typeof window !== 'undefined' ? window : globalThis);
