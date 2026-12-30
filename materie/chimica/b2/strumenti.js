/* Atlante visivo · Chimica, Blocco 2 · Tappe 2–4.
 *  - 'lewis': strutture di Lewis (procedura della docente, slide 8), cariche formali, risonanza, eccezioni all'ottetto.
 *  - 'ibridi': ibridazione e legami σ/π (teoria del legame di valenza, dispensa 6).
 *  - 'interazioni': tipo di legame da ΔEN (criterio della slide 13 della dispensa 4) e interazioni intermolecolari.
 * Usa i dati verificati di AtlasB2._core (elementi, molecole, conteggio di Lewis).
 * Contratto: window.AtlasB2x = {version, tools, mount(el, opts), _core}; esiti "atlas-b2-<tool>-<n>". */
(function (g) {
'use strict';
function scritte(cv) { var x = cv.getContext('2d'); return g.DISEGNI && DISEGNI.scritte ? DISEGNI.scritte(cv, x) : x; }
var A = g.AtlasB2;
if (!A && typeof require !== 'undefined') { require('./atlante.js'); A = g.AtlasB2; }
var C = A._core, EL = C.EL;

/* ================= LEWIS ================= */
/* procedura della docente: e⁻ di valenza, e⁻ per gusci pieni (8, H 2), elettroni di legame = differenza */
function procedura(m) {
 var L = C.lewis(m), T = m[3], need = 8 + T.reduce(function (a, t) { return a + (t[0] === 'H' ? 2 : 8); }, 0);
 if (m[1] === 'H') need -= 6;
 var eb = need - L.ve, nb = eb / 2;
 return { ve: L.ve, need: need, eb: eb, nLegami: nb, nTerm: T.length, espanso: nb < T.length, sboMostrata: T.reduce(function (a, t) { return a + t[1]; }, 0) };
}
/* strutture limite equivalenti: stessi terminali, legami multipli spostati sugli atomi uguali */
function strutture(m) {
 var T = m[3], out = [], seen = {};
 function perm(arr, k) {
  if (k === arr.length) { var key = arr.map(function (t) { return t[0] + t[1]; }).join('|'); if (!seen[key]) { seen[key] = 1; out.push(arr.map(function (t) { return t.slice(); })); } return; }
  for (var i = k; i < arr.length; i++) {
   if (arr[i][0] !== arr[k][0] && i !== k) continue;
   var a = arr.map(function (t) { return t.slice(); }), tmp = a[k][1]; a[k][1] = a[i][1]; a[i][1] = tmp; perm(a, k + 1);
  }
 }
 perm(T.map(function (t) { return t.slice(); }), 0);
 return out;
}
function ottetto(m) { var e = C.lewis(m).elettroniCentrale; return e < 8 ? 'ottetto incompleto' : e > 8 ? 'guscio espanso' : 'ottetto'; }
var AMBIGUI = ['SO₂', 'SO₃', 'XeO₃']; // con l'ottetto (risonanza, FC ≠ 0) o con il guscio espanso (FC minime): non chiedere "rispetta l'ottetto?"

/* ================= IBRIDI ================= */
/* molecole: atomi [el, x, y, doppietti], legami [i, j, ordine]. Coordinate 2D solo per il disegno. */
var MOLV = {
 'CH₄': { a: [['C', 0, 0, 0], ['H', 0, -1, 0], ['H', 1, 0, 0], ['H', 0, 1, 0], ['H', -1, 0, 0]], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
 'C₂H₆': { a: [['C', -0.6, 0, 0], ['C', 0.6, 0, 0], ['H', -0.6, -1, 0], ['H', -1.6, 0, 0], ['H', -0.6, 1, 0], ['H', 0.6, -1, 0], ['H', 1.6, 0, 0], ['H', 0.6, 1, 0]], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 1], [1, 6, 1], [1, 7, 1]] },
 'C₂H₄': { a: [['C', -0.6, 0, 0], ['C', 0.6, 0, 0], ['H', -1.2, -0.85, 0], ['H', -1.2, 0.85, 0], ['H', 1.2, -0.85, 0], ['H', 1.2, 0.85, 0]], b: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]] },
 'C₂H₂': { a: [['C', -0.6, 0, 0], ['C', 0.6, 0, 0], ['H', -1.7, 0, 0], ['H', 1.7, 0, 0]], b: [[0, 1, 3], [0, 2, 1], [1, 3, 1]] },
 'HCN': { a: [['C', 0, 0, 0], ['H', -1.1, 0, 0], ['N', 1.1, 0, 1]], b: [[0, 1, 1], [0, 2, 3]] },
 'CO₂': { a: [['C', 0, 0, 0], ['O', -1.1, 0, 2], ['O', 1.1, 0, 2]], b: [[0, 1, 2], [0, 2, 2]] },
 'N₂': { a: [['N', -0.55, 0, 1], ['N', 0.55, 0, 1]], b: [[0, 1, 3]] },
 'CH₂O': { a: [['C', 0, 0, 0], ['O', 1.1, 0, 2], ['H', -0.6, -0.85, 0], ['H', -0.6, 0.85, 0]], b: [[0, 1, 2], [0, 2, 1], [0, 3, 1]] },
 'H₂O': { a: [['O', 0, 0, 2], ['H', -0.8, 0.6, 0], ['H', 0.8, 0.6, 0]], b: [[0, 1, 1], [0, 2, 1]] },
 'NH₃': { a: [['N', 0, 0, 1], ['H', -0.9, 0.5, 0], ['H', 0.9, 0.5, 0], ['H', 0, -1, 0]], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] },
 'acrilonitrile CH₂=CH−C≡N': { a: [['C', -1.6, 0, 0], ['C', -0.5, 0, 0], ['C', 0.6, 0, 0], ['N', 1.7, 0, 1], ['H', -2.2, -0.85, 0], ['H', -2.2, 0.85, 0], ['H', -0.5, -1, 0]], b: [[0, 1, 2], [1, 2, 1], [2, 3, 3], [0, 4, 1], [0, 5, 1], [1, 6, 1]] },
 'allene H₂C=C=CH₂': { a: [['C', -1.1, 0, 0], ['C', 0, 0, 0], ['C', 1.1, 0, 0], ['H', -1.7, -0.85, 0], ['H', -1.7, 0.85, 0], ['H', 1.7, -0.85, 0], ['H', 1.7, 0.85, 0]], b: [[0, 1, 2], [1, 2, 2], [0, 3, 1], [0, 4, 1], [2, 5, 1], [2, 6, 1]] },
 'benzene C₆H₆ (una struttura di Kekulé)': (function () {
  var a = [], b = [], i, t;
  for (i = 0; i < 6; i++) { t = Math.PI / 3 * i; a.push(['C', Math.cos(t), Math.sin(t), 0]); }
  for (i = 0; i < 6; i++) { t = Math.PI / 3 * i; a.push(['H', 1.8 * Math.cos(t), 1.8 * Math.sin(t), 0]); b.push([i, (i + 1) % 6, i % 2 ? 1 : 2]); b.push([i, i + 6, 1]); }
  return { a: a, b: b, nota: 'Le tre π non sono localizzate: i 6 elettroni π sono delocalizzati sull\'anello (ibrido di risonanza), tutti i legami C–C sono uguali.' };
 })()
};
function vicini(M, i) { return M.b.filter(function (b) { return b[0] === i || b[1] === i; }).length; }
function ibrido(M, i) { if (M.a[i][0] === 'H') return null; var sn = vicini(M, i) + M.a[i][3]; return ['', 's', 'sp', 'sp²', 'sp³'][sn] || null; }
function sigmaPi(M) { var s = 0, p = 0; M.b.forEach(function (b) { s++; p += b[2] - 1; }); return { s: s, p: p }; }

/* ================= INTERAZIONI ================= */
var ENX = { Li: 0.98, Na: 0.93, K: 0.82, Mg: 1.31, Ca: 1.00, Al: 1.61, Si: 1.90 }; // Pauling, CRC Handbook
function en(e) { return EL[e] ? EL[e][1] : ENX[e]; }
var ELI = ['H', 'Li', 'Na', 'K', 'Mg', 'Ca', 'Al', 'B', 'C', 'Si', 'N', 'P', 'O', 'S', 'F', 'Cl', 'Br', 'I'];
/* criterio della slide 13 (dispensa 4) */
function tipoLegame(a, b) {
 var d = Math.round(Math.abs(en(a) - en(b)) * 100) / 100;
 return { d: d, tipo: d <= 0.4 ? 'covalente puro (apolare)' : d < 1.7 ? 'covalente polare' : d <= 1.9 ? 'zona di confine (la slide non la classifica)' : 'ionico' };
}
/* temperature di ebollizione normali, °C, arrotondate all'unità (CRC Handbook). i: 'L' solo London, 'D' dipolo–dipolo, 'H' legame a idrogeno */
var SOST = {
 'CH₄': [-162, 'L'], 'C₂H₆': [-89, 'L'], 'C₃H₈': [-42, 'L'], 'n-C₄H₁₀': [-1, 'L'], 'n-pentano': [36, 'L'], 'neopentano': [10, 'L'],
 'HF': [20, 'H'], 'HCl': [-85, 'D'], 'HBr': [-66, 'D'], 'HI': [-35, 'D'], 'H₂O': [100, 'H'], 'H₂S': [-60, 'D'],
 'CH₃CH₂OH': [78, 'H'], 'CH₃OCH₃': [-25, 'D'], 'F₂': [-188, 'L'], 'Cl₂': [-34, 'L'], 'Br₂': [59, 'L'], 'I₂': [184, 'L'],
 'CF₄': [-128, 'L'], 'CCl₄': [77, 'L'], 'NH₃': [-33, 'H'], 'PH₃': [-88, 'D'], 'C₆H₆': [80, 'L'], 'C₆H₅Cl': [132, 'D']
};
var GRUPPI = [['CH₄', 'C₂H₆', 'C₃H₈', 'n-C₄H₁₀'], ['n-pentano', 'neopentano'], ['HF', 'HCl', 'HBr', 'HI'], ['H₂O', 'H₂S'], ['CH₃CH₂OH', 'CH₃OCH₃', 'C₃H₈'], ['F₂', 'Cl₂', 'Br₂', 'I₂'], ['CH₄', 'CF₄', 'CCl₄'], ['NH₃', 'PH₃'], ['C₆H₆', 'C₆H₅Cl']];
var INAME = { L: 'solo forze di London', D: 'dipolo–dipolo', H: 'legame a idrogeno' };
function gradi(k) { return String(SOST[k][0]).replace('-', '−'); }
function spiegaEb(a, b) {
 var A1 = SOST[a], B1 = SOST[b], hi = A1[0] > B1[0] ? a : b, lo = hi === a ? b : a, H = SOST[hi], Lw = SOST[lo];
 var r = { H: 3, D: 2, L: 1 };
 if (r[H[1]] > r[Lw[1]]) return hi + ' (' + gradi(hi) + ' °C) ha ' + INAME[H[1]] + ', ' + lo + ' (' + gradi(lo) + ' °C) ' + (Lw[1] === 'L' ? 'solo London' : 'solo ' + INAME[Lw[1]]) + '.';
 if (hi === 'neopentano' || lo === 'neopentano') return 'Stessa formula: il n-pentano è allungato, più superficie di contatto, London più intense (36 contro 10 °C).';
 return hi + ' (' + gradi(hi) + ' °C) contro ' + lo + ' (' + gradi(lo) + ' °C): ' + (H[1] === Lw[1] && H[1] !== 'H' ? 'molecole più grandi e polarizzabili, forze di London più intense.' : 'a parità di tipo di interazione conta la polarizzabilità (London).');
}

/* ================= ESERCIZI ================= */
function pick(a, rng) { return a[Math.floor(rng() * a.length)]; }
function shuffle(a, rng) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function numOpz(v, rng, step) { var s = {}, o = [v]; s[v] = 1; var k = 0; while (o.length < 4 && k++ < 50) { var x = v + step * (Math.floor(rng() * 5) - 2); if (x > 0 && !s[x]) { s[x] = 1; o.push(x); } } return o.sort(function (a, b) { return a - b; }).map(String); }
function genEs(tool, tipo, rng) {
 rng = rng || Math.random; var m, L, M, nome, i, x, y;
 if (tool === 'lewis') {
  if (tipo === 've') { m = pick(C.MOL, rng); L = C.lewis(m); return { tool: tool, mol: m[0], testo: 'Quanti elettroni di valenza in totale ha ' + m[0] + '?', opz: numOpz(L.ve, rng, 2), ok: String(L.ve), spiega: 'Somma delle valenze degli atomi' + (m[2] ? (m[2] < 0 ? ' + ' + (-m[2]) : ' − ' + m[2]) + ' per la carica' : '') + ' = ' + L.ve + '.' }; }
  if (tipo === 'fc') { m = pick(C.MOL, rng); L = C.lewis(m); var f = (L.fcC > 0 ? '+' : '') + L.fcC; return { tool: tool, mol: m[0], testo: 'Nella struttura con le cariche formali minime, che carica formale ha l\'atomo centrale (' + m[1] + ') in ' + m[0] + '?', opz: ['−1', '0', '+1', '+2'], ok: f.replace('-', '−'), spiega: 'FC = valenza − elettroni di non legame − legami = ' + EL[m[1]][0] + ' − ' + (2 * L.lp) + ' − ' + m[3].reduce(function (a, t) { return a + t[1]; }, 0) + ' = ' + f.replace('-', '−') + '.' }; }
  m = pick(C.MOL.filter(function (x) { return AMBIGUI.indexOf(x[0]) < 0; }), rng);
  return { tool: tool, mol: m[0], testo: 'L\'atomo centrale di ' + m[0] + ' come sta con l\'ottetto?', opz: ['ottetto', 'ottetto incompleto', 'guscio espanso'], ok: ottetto(m), spiega: 'Attorno a ' + m[1] + ' ci sono ' + C.lewis(m).elettroniCentrale + ' elettroni (legami + doppietti).' };
 }
 if (tool === 'ibridi') {
  nome = pick(Object.keys(MOLV), rng); M = MOLV[nome]; var sp = sigmaPi(M);
  if (tipo === 'sigma') return { tool: tool, mol: nome, testo: 'Quanti legami σ ci sono in ' + nome + '?', opz: numOpz(sp.s, rng, 1), ok: String(sp.s), spiega: 'Ogni legame (singolo, doppio o triplo) contiene un solo σ: ' + sp.s + ' legami.' };
  if (tipo === 'pi') return { tool: tool, mol: nome, testo: 'Quanti legami π ci sono in ' + nome + '?', opz: ['0', '1', '2', '3'].concat(sp.p > 3 ? [String(sp.p)] : []).slice(0, 4), ok: String(sp.p), spiega: 'Un doppio legame = 1 σ + 1 π; un triplo = 1 σ + 2 π. Totale π: ' + sp.p + '.' };
  var cand = []; M.a.forEach(function (a, k) { if (ibrido(M, k)) cand.push(k); }); i = pick(cand, rng); x = ibrido(M, i);
  return { tool: tool, mol: nome, atomo: i, testo: 'Che ibridazione ha l\'atomo evidenziato (' + M.a[i][0] + ') in ' + nome + '?', opz: ['sp', 'sp²', 'sp³'], ok: x, spiega: 'Domini attorno all\'atomo: ' + vicini(M, i) + ' atomi legati + ' + M.a[i][3] + ' doppietti = ' + (vicini(M, i) + M.a[i][3]) + ' → ' + x + '.' };
 }
 // interazioni
 if (tipo === 'legame') {
  var t, k = 0; do { x = pick(ELI, rng); y = pick(ELI, rng); t = tipoLegame(x, y); k++; } while ((x === y && rng() < 0.7) || /confine/.test(t.tipo) || Math.abs(t.d - 0.4) < 0.04 || Math.abs(t.d - 1.7) < 0.04 || Math.abs(t.d - 1.9) < 0.04);
  return { tool: tool, testo: 'Che tipo di legame si forma tra ' + x + ' (EN ' + en(x).toFixed(2).replace('.', ',') + ') e ' + y + ' (EN ' + en(y).toFixed(2).replace('.', ',') + ')?', opz: ['covalente puro (apolare)', 'covalente polare', 'ionico'], ok: t.tipo, spiega: 'ΔEN = ' + t.d.toFixed(2).replace('.', ',') + ': ≤ 0,4 puro, tra 0,4 e 1,7 polare, > 1,9 ionico (slide 13).' };
 }
 if (tipo === 'eb') {
  var G = pick(GRUPPI, rng), p2 = shuffle(G.slice(), rng).slice(0, 2), hi = SOST[p2[0]][0] > SOST[p2[1]][0] ? p2[0] : p2[1];
  return { tool: tool, testo: 'Quale ha la temperatura di ebollizione più alta?', opz: p2, ok: hi, spiega: spiegaEb(p2[0], p2[1]) };
 }
 nome = pick(Object.keys(SOST), rng);
 return { tool: tool, testo: 'Oltre alle forze di London (sempre presenti), qual è l\'interazione più specifica tra molecole di ' + nome + '?', opz: ['solo forze di London', 'dipolo–dipolo', 'legame a idrogeno'], ok: INAME[SOST[nome][1]], spiega: SOST[nome][1] === 'H' ? 'H legato a N, O o F e doppietti disponibili: legami a idrogeno.' : SOST[nome][1] === 'D' ? 'Molecola polare senza H legato a N, O, F: dipolo–dipolo.' : 'Molecola apolare: solo London.' };
}

/* ================= INTERFACCIA ================= */
function h(tag, attrs, kids) {
 var e = document.createElement(tag), k;
 for (k in attrs || {}) { if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k.slice(0, 2) === 'on') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); }
 (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
 return e;
}
var CSS = '.vx{color:var(--tx)}.vx .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));gap:14px}.vx .pan{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:14px}' +
 '.vx h3{color:var(--hd,#9fb4ff);font-size:15px;margin:0 0 8px}.vx canvas{background:#0b1020;border-radius:10px;width:100%;display:block}.vx .nt{font-size:13px;color:var(--mu);line-height:1.45;margin:6px 0 0}' +
 '.vx .eb{background:#222b4d;color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:7px 12px;margin:2px;cursor:pointer;font:inherit;font-size:14px}.vx .eb.on{background:#ff9a3c;color:#111;border-color:#ff9a3c}.vx .eb.pr{background:var(--ac);border-color:var(--ac);color:#fff}' +
 '.vx .kv{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;font-size:15px}.vx .kv b{color:var(--mu);font-weight:600}.vx select{font:inherit;padding:6px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd)}' +
 '.vx .qbox{background:#0f1730;border:1px solid var(--bd);border-radius:12px;padding:12px;margin-top:8px}.vx .fbk{font-weight:700;margin:8px 0 4px}.vx .fbk.si{color:var(--ok)}.vx .fbk.no{color:var(--rv)}.vx .veil{filter:blur(7px);pointer-events:none;user-select:none}' +
 '.vx .steps{margin:6px 0 0;padding-left:20px;font-size:14px;line-height:1.6}.vx .big{font-size:24px;font-weight:800}';

/* pannello esercizi condiviso */
function esercizi(box, tool, tipi, opts, onNuovo, veil) {
 var st = { e: null, r: null, n: 0, ok: 0, tot: 0 };
 function nuovo(t) { st.e = genEs(tool, t); st.r = null; onNuovo(st.e); draw(); }
 function draw() {
  box.innerHTML = ''; veil(!!(st.e && st.r === null));
  box.appendChild(h('div', {}, tipi.map(function (t) { return h('button', { class: 'eb', text: t[1], onclick: function () { nuovo(t[0]); } }); })));
  var e = st.e; if (!e) { box.appendChild(h('div', { class: 'nt', text: 'Scegli un tipo di esercizio: i dati restano coperti finché non rispondi.' })); return; }
  var q = h('div', { class: 'qbox' }); box.appendChild(q);
  q.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px', text: e.testo }));
  e.opz.forEach(function (o) {
   var b = h('button', { class: 'eb', text: o, onclick: function () { if (st.r !== null) return; st.r = o; st.tot++; var ok = o === e.ok; if (ok) st.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b2-' + tool + '-' + (++st.n), ok); draw(); } });
   if (st.r !== null) { if (o === e.ok) b.style.cssText = 'background:var(--ok);color:#06281a;border-color:var(--ok)'; else if (o === st.r) b.style.cssText = 'background:var(--rv);color:#2b1400;border-color:var(--rv)'; }
   q.appendChild(b);
  });
  if (st.r !== null) { q.appendChild(h('div', { class: 'fbk ' + (st.r === e.ok ? 'si' : 'no'), text: st.r === e.ok ? '✅ Giusto' : '❌ No: ' + e.ok })); q.appendChild(h('div', { class: 'nt', text: e.spiega })); }
  q.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb pr', text: 'Altro', onclick: function () { nuovo(tipi[Math.floor(Math.random() * tipi.length)][0]); } }), h('span', { class: 'nt', style: 'margin-left:8px', text: 'Sessione: ' + st.ok + '/' + st.tot })]));
 }
 draw();
}

function toolLewis(el, opts) {
 var st = { m: C.molByName('CO₃²⁻'), k: 0, fc: true };
 var root = h('div', { class: 'vx' }); root.appendChild(h('style', { text: CSS }));
 var sel = h('select', { onchange: function () { st.m = C.molByName(sel.value); st.k = 0; upd(); } }, C.MOL.map(function (m) { return h('option', { value: m[0], text: m[0] }); }));
 var cv = h('canvas', { width: 600, height: 440 }), kv = h('div', { class: 'kv' }), steps = h('ol', { class: 'steps' }), nota = h('div', { class: 'nt' }), titolo = h('div', { class: 'big' });
 var bRis = h('button', { class: 'eb', onclick: function () { st.k++; upd(); } }), bFc = h('button', { class: 'eb', onclick: function () { st.fc = !st.fc; upd(); } });
 var dati = h('div', {}, [kv, h('h3', { text: 'Procedura della docente (slide 8)', style: 'margin-top:12px' }), steps, nota]), ex = h('div');
 root.appendChild(h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Strutture di Lewis e cariche formali' }), h('div', {}, [sel, bFc, bRis]), cv,
  h('p', { class: 'nt', text: 'Linee = coppie di legame; punti = doppietti solitari; numeri in arancio = cariche formali diverse da zero. La disposizione nel piano non è la geometria reale (per quella usa il VSEPR).' })]),
  h('div', { class: 'pan' }, [titolo, dati, h('h3', { text: '★ Esercizi', style: 'margin-top:12px' }), ex])]));
 el.appendChild(root);
 function upd() {
  sel.value = st.m[0];
  var S = strutture(st.m), T = S[st.k % S.length], m = [st.m[0], st.m[1], st.m[2], T, st.m[4], st.m[5]], L = C.lewis(m), P = procedura(st.m);
  bRis.textContent = S.length > 1 ? 'Struttura limite ' + (st.k % S.length + 1) + '/' + S.length + ' ▶' : 'Una sola struttura';
  bRis.disabled = S.length < 2; bFc.textContent = st.fc ? 'Cariche formali: sì' : 'Cariche formali: no'; bFc.classList.toggle('on', st.fc);
  titolo.textContent = st.m[0];
  kv.innerHTML = [['Elettroni di valenza', L.ve], ['Strutture limite equivalenti', S.length > 1 ? S.length + ' (risonanza: la molecola reale è l\'ibrido)' : 'una'], ['Elettroni attorno al centrale', L.elettroniCentrale + ' (' + ottetto(m) + ')'],
   ['Cariche formali', st.m[1] + ' ' + fmtFc(L.fcC) + ' · ' + T.map(function (t, i) { return t[0] + ' ' + fmtFc(L.fcT[i]); }).join(' · ')]].map(function (r) { return '<b>' + r[0] + '</b><span>' + r[1] + '</span>'; }).join('');
  steps.innerHTML = ['Scheletro: ' + st.m[1] + ' al centro (H e F sempre terminali).', 'Elettroni di valenza totali: ' + P.ve + '.', 'Elettroni per gusci pieni (8 per atomo, 2 per H): ' + P.need + '.', 'Elettroni di legame: ' + P.need + ' − ' + P.ve + ' = ' + P.eb + ' → ' + P.nLegami + ' legami.',
   P.espanso ? 'Servono almeno ' + P.nTerm + ' legami (uno per terminale) ma il metodo ne dà ' + P.nLegami + ': il metodo non funziona, guscio espanso (slide 25–29).' : P.nLegami > P.nTerm ? 'Più legami che terminali: ' + (P.nLegami - P.nTerm) + ' legam' + (P.nLegami - P.nTerm > 1 ? 'i multipli' : 'e multiplo') + '.' : 'Tutti legami singoli.',
   'Gli elettroni rimasti diventano doppietti solitari; poi scegli la struttura con le cariche formali minime.'].map(function (s) { return '<li>' + s + '</li>'; }).join('');
  var diff = !P.espanso && P.nLegami !== P.sboMostrata;
  nota.textContent = (diff ? 'La struttura mostrata ha ' + P.sboMostrata + ' coppie di legame invece delle ' + P.nLegami + ' del metodo: è quella con le cariche formali minime (la scelta sulla FC prevale, slide 23–24). ' : '') + (st.m[5] ? 'Nota: ' + st.m[5] + '.' : '');
  draw(m, L);
 }
 function fmtFc(x) { return x === 0 ? '0' : (x > 0 ? '+' : '−') + Math.abs(x); }
 function draw(m, L) {
  var g2 = scritte(cv), W = 600, H = 440, cx = W / 2, cy = H / 2, R = 125, T = m[3], n = T.length, D = n + L.lp, slots = [], i, used = {};
  g2.clearRect(0, 0, W, H);
  for (i = 0; i < n; i++) { var s = Math.round(i * D / n); while (used[s % D]) s++; used[s % D] = 1; slots.push(s % D); }
  var lpSlots = []; for (i = 0; i < D; i++) if (!used[i]) lpSlots.push(i);
  var angOf = function (s) { return -Math.PI / 2 + 2 * Math.PI * s / D; };
  T.forEach(function (t, k) {
   var a = angOf(slots[k]), x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), nx = -Math.sin(a), ny = Math.cos(a), j, off;
   g2.strokeStyle = '#c9d1ea'; g2.lineWidth = 3;
   for (j = 0; j < t[1]; j++) { off = (j - (t[1] - 1) / 2) * 9; g2.beginPath(); g2.moveTo(cx + 26 * Math.cos(a) + nx * off, cy + 26 * Math.sin(a) + ny * off); g2.lineTo(x - 22 * Math.cos(a) + nx * off, y - 22 * Math.sin(a) + ny * off); g2.stroke(); }
   atomo(x, y, t[0]);
   var npair = t[0] === 'H' ? 0 : (8 - 2 * t[1]) / 2, angs = { 1: [0], 2: [-0.8, 0.8], 3: [-1.57, 0, 1.57] }[npair] || [];
   angs.forEach(function (da) { coppia(x, y, a + da, 28); });
   if (st.fc && L.fcT[k]) fc(x, y, L.fcT[k], [a + Math.PI].concat(angs.map(function (da) { return a + da; })));
  });
  atomo(cx, cy, m[1]); lpSlots.forEach(function (s) { coppia(cx, cy, angOf(s), 30); });
  if (st.fc && L.fcC) fc(cx, cy, L.fcC, slots.concat(lpSlots).map(angOf));
  if (m[2]) { g2.strokeStyle = '#9fb4ff'; g2.lineWidth = 1.5; g2.strokeRect(cx - R - 60, cy - R - 50, 2 * R + 120, 2 * R + 100); g2.fillStyle = '#9fb4ff'; g2.font = 'bold 18px sans-serif'; g2.fillText(Math.abs(m[2]) === 1 ? (m[2] > 0 ? '+' : '−') : fmtFc(m[2]), cx + R + 66, cy - R - 50); }
  function atomo(x, y, e) { g2.fillStyle = '#e8ecf8'; g2.font = 'bold 26px sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(e, x, y); g2.textAlign = 'left'; g2.textBaseline = 'alphabetic'; }
  function coppia(x, y, a, r) { var px = x + r * Math.cos(a), py = y + r * Math.sin(a), nx = -Math.sin(a) * 5, ny = Math.cos(a) * 5; g2.fillStyle = '#c084fc'; g2.beginPath(); g2.arc(px + nx, py + ny, 3.4, 0, 7); g2.arc(px - nx, py - ny, 3.4, 0, 7); g2.fill(); }
  function fc(x, y, v, occ) { // nel settore più largo lasciato libero da legami e doppietti (a parità, il più vicino all'alto a destra)
   var due = 2 * Math.PI, o = occ.map(function (q) { return ((q % due) + due) % due; }).sort(function (p, q) { return p - q; }), best = null;
   o.forEach(function (q, i) { var d = (i + 1 < o.length ? o[i + 1] : o[0] + due) - q, b = q + d / 2, c = Math.cos(b + Math.PI / 4); if (!best || d > best.d + 1e-6 || (d > best.d - 1e-6 && c > best.c)) best = { d: d, b: b, c: c }; });
   g2.fillStyle = '#ff9a3c'; g2.font = 'bold 15px sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(fmtFc(v), x + 31 * Math.cos(best.b), y + 31 * Math.sin(best.b)); g2.textAlign = 'left'; g2.textBaseline = 'alphabetic';
  }
 }
 esercizi(ex, 'lewis', [['ve', 'Elettroni di valenza'], ['fc', 'Carica formale'], ['ott', 'Ottetto?']], opts, function (e) { st.m = C.molByName(e.mol); st.k = 0; upd(); }, function (v) { dati.classList.toggle('veil', v); });
 upd();
}

function toolIbridi(el, opts) {
 var st = { nome: 'C₂H₄', hl: -1 };
 var root = h('div', { class: 'vx' }); root.appendChild(h('style', { text: CSS }));
 var sel = h('select', { onchange: function () { st.nome = sel.value; st.hl = -1; upd(); } }, Object.keys(MOLV).map(function (k) { return h('option', { value: k, text: k }); }));
 var cv = h('canvas', { width: 600, height: 420 }), kv = h('div', { class: 'kv' }), nota = h('div', { class: 'nt' }), box = h('canvas', { width: 600, height: 230 }), ex = h('div');
 var dati = h('div', {}, [kv, nota]);
 var COLH = { 'sp': '#ff6b8b', 'sp²': '#3ccf8e', 'sp³': '#4ad2ff' };
 root.appendChild(h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Ibridazione e legami σ / π' }), sel, cv,
  h('p', { class: 'nt', html: 'Atomi colorati per ibridazione: <b style="color:#ff6b8b">sp</b>, <b style="color:#3ccf8e">sp²</b>, <b style="color:#4ad2ff">sp³</b>. Linea grigia = legame σ (uno per ogni legame); linee arancioni = legami π (uno nel doppio, due nel triplo), formati dagli orbitali p non ibridati.' }),
  h('h3', { text: 'Promozione e ibridazione del carbonio', style: 'margin-top:12px' }), box]),
  h('div', { class: 'pan' }, [dati, h('h3', { text: '★ Esercizi', style: 'margin-top:12px' }), ex])]));
 el.appendChild(root);
 function upd() {
  sel.value = st.nome; var M = MOLV[st.nome], sp = sigmaPi(M), list = [];
  M.a.forEach(function (a, i) { var x = ibrido(M, i); if (x) list.push(a[0] + (M.a.filter(function (b) { return b[0] === a[0]; }).length > 1 ? '(' + (i + 1) + ')' : '') + ': ' + x); });
  kv.innerHTML = [['Legami σ', sp.s], ['Legami π', sp.p], ['Ibridazioni', list.join(' · ')]].map(function (r) { return '<b>' + r[0] + '</b><span>' + r[1] + '</span>'; }).join('');
  nota.textContent = (M.nota || '') + ' Regola: domini attorno all\'atomo (atomi legati + doppietti) = 2 → sp, 3 → sp², 4 → sp³.';
  draw(M); drawBox(M);
 }
 function draw(M) {
  var g2 = scritte(cv), W = 600, H = 420, s = 105, cx = W / 2, cy = H / 2; g2.clearRect(0, 0, W, H);
  var P = M.a.map(function (a) { return [cx + a[1] * s, cy + a[2] * s]; });
  M.b.forEach(function (b) {
   var p = P[b[0]], q = P[b[1]], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, k;
   g2.lineCap = 'round'; g2.strokeStyle = '#c9d1ea'; g2.lineWidth = 5; g2.beginPath(); g2.moveTo(p[0], p[1]); g2.lineTo(q[0], q[1]); g2.stroke();
   for (k = 1; k < b[2]; k++) { var off = (k === 1 ? 1 : -1) * 10; g2.strokeStyle = '#ff9a3c'; g2.lineWidth = 3; g2.beginPath(); g2.moveTo(p[0] + nx * off + dx * 0.18, p[1] + ny * off + dy * 0.18); g2.lineTo(q[0] + nx * off - dx * 0.18, q[1] + ny * off - dy * 0.18); g2.stroke(); }
  });
  M.a.forEach(function (a, i) {
   var x = ibrido(M, i), p = P[i], r = a[0] === 'H' ? 13 : 20;
   g2.fillStyle = x ? COLH[x] : '#e8ecf8'; g2.beginPath(); g2.arc(p[0], p[1], r, 0, 7); g2.fill();
   if (i === st.hl) { g2.strokeStyle = '#fff'; g2.lineWidth = 3; g2.beginPath(); g2.arc(p[0], p[1], r + 6, 0, 7); g2.stroke(); }
   g2.fillStyle = '#111'; g2.font = 'bold 15px sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(a[0], p[0], p[1]); g2.textAlign = 'left'; g2.textBaseline = 'alphabetic';
   for (var j = 0; j < a[3]; j++) { var ang = -Math.PI / 2 + Math.PI * (j - (a[3] - 1) / 2) * 0.6 + (p[0] > cx ? 0.4 : -0.4), px = p[0] + 32 * Math.cos(ang), py = p[1] + 32 * Math.sin(ang); g2.fillStyle = '#c084fc'; g2.beginPath(); g2.arc(px - 4, py, 3, 0, 7); g2.arc(px + 4, py, 3, 0, 7); g2.fill(); }
  });
 }
 /* diagramma a caselle: C fondamentale → promosso → ibridato (tipo del primo C della molecola) */
 function drawBox(M) {
  var g2 = scritte(box); g2.clearRect(0, 0, 600, 230);
  var iC = M.a.map(function (a) { return a[0]; }).indexOf('C'), x = iC >= 0 ? ibrido(M, iC) : 'sp³';
  var col = [['2s² 2p² (fondamentale)', [[2], [1, 1, 0]], ['2s', '2p', '2p', '2p']], ['2s¹ 2p³ (promosso)', [[1], [1, 1, 1]], ['2s', '2p', '2p', '2p']]];
  var nh = { 'sp': 2, 'sp²': 3, 'sp³': 4 }[x], lab = [], i; for (i = 0; i < 4; i++) lab.push(i < nh ? x : '2p');
  col.push([x + (nh < 4 ? ' + ' + (4 - nh) + ' p puri' : ''), [[1], [1, 1, 1]], lab]);
  col.forEach(function (c, k) {
   var y = 30 + k * 66; g2.fillStyle = '#aab4d8'; g2.font = '15px sans-serif'; g2.fillText(c[0], 10, y + 22);
   var occ = c[1][0].concat(c[1][1]);
   for (i = 0; i < 4; i++) {
    var bx = 250 + i * 76; g2.strokeStyle = c[2][i] === '2p' && k === 2 ? '#ff9a3c' : COLH[c[2][i]] || '#7f8ab5'; g2.lineWidth = 2; g2.strokeRect(bx, y, 60, 32);
    g2.fillStyle = '#e8ecf8'; g2.font = '16px sans-serif'; g2.fillText(occ[i] === 2 ? '↑↓' : occ[i] === 1 ? '↑' : '', bx + 18, y + 22);
    g2.fillStyle = '#889'; g2.font = '15px sans-serif'; g2.fillText(c[2][i], bx + 2, y + 48);
   }
  });
 }
 esercizi(ex, 'ibridi', [['sigma', 'Conta σ'], ['pi', 'Conta π'], ['ibr', 'Ibridazione']], opts, function (e) { st.nome = e.mol; st.hl = e.atomo === undefined ? -1 : e.atomo; upd(); }, function (v) { dati.classList.toggle('veil', v); });
 upd();
}

function toolInterazioni(el, opts) {
 var root = h('div', { class: 'vx' }); root.appendChild(h('style', { text: CSS }));
 var s1 = h('select', { onchange: upd }, ELI.map(function (e) { return h('option', { value: e, text: e }); })), s2 = h('select', { onchange: upd }, ELI.map(function (e) { return h('option', { value: e, text: e }); }));
 s1.value = 'H'; s2.value = 'Cl';
 var cv = h('canvas', { width: 600, height: 120 }), out = h('div', { style: 'font-size:16px;margin:8px 0' }), tab = h('div', { class: 'kv' }), ex = h('div');
 var dati = h('div', {}, [out, cv]);
 root.appendChild(h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Tipo di legame dalla differenza di elettronegatività' }), h('div', {}, [s1, h('span', { text: ' — ' }), s2]), dati,
  h('p', { class: 'nt', text: 'Criterio della slide 13 (dispensa 4): ΔEN ≤ 0,4 covalente puro; 0,4–1,7 covalente polare; > 1,9 ionico. Tra 1,7 e 1,9 la slide non dice nulla: le soglie sono convenzioni, il carattere cambia con continuità. EN di Pauling (CRC Handbook).' }),
  h('h3', { text: 'Temperature di ebollizione e interazioni', style: 'margin-top:14px' }), tab,
  h('p', { class: 'nt', text: 'Valori normali in °C arrotondati (CRC Handbook). Legame a idrogeno > dipolo–dipolo > London a parità di dimensioni; a parità di tipo, molecole più grandi e allungate hanno London più intense.' })]),
  h('div', { class: 'pan' }, [h('h3', { text: '★ Esercizi' }), ex])]));
 el.appendChild(root);
 tab.innerHTML = GRUPPI.map(function (G) { return '<b>' + G.map(function (k) { return k; }).join(' · ') + '</b><span>' + G.map(function (k) { return gradi(k) + ' °C (' + { L: 'L', D: 'D', H: 'H' }[SOST[k][1]] + ')'; }).join(' · ') + '</span>'; }).join('') + '<b>Legenda</b><span>L = solo London · D = dipolo–dipolo · H = legame a idrogeno</span>';
 function upd() {
  var t = tipoLegame(s1.value, s2.value), g2 = scritte(cv); g2.clearRect(0, 0, 600, 120);
  out.innerHTML = s1.value + ' (' + en(s1.value).toFixed(2) + ') – ' + s2.value + ' (' + en(s2.value).toFixed(2) + '): ΔEN = <b>' + t.d.toFixed(2) + '</b> → <b>' + t.tipo + '</b>';
  var X = function (d) { return 20 + d / 3.3 * 560; };
  [[0, 0.4, '#4ad2ff', 'puro'], [0.4, 1.7, '#3ccf8e', 'polare'], [1.7, 1.9, '#666', '?'], [1.9, 3.3, '#ff9a3c', 'ionico']].forEach(function (z) { g2.fillStyle = z[2]; g2.fillRect(X(z[0]), 40, X(z[1]) - X(z[0]), 26); g2.fillStyle = '#111'; g2.font = '15px sans-serif'; g2.fillText(z[3], X(z[0]) + 4, 58); });
  g2.fillStyle = '#e8ecf8'; g2.font = '15px sans-serif'; [0, 0.4, 1.7, 1.9, 3.3].forEach(function (v) { g2.fillText(String(v).replace('.', ','), X(v) - 6, 86); });
  var x = X(Math.min(t.d, 3.3)); g2.fillStyle = '#fff'; g2.beginPath(); g2.moveTo(x, 36); g2.lineTo(x - 8, 20); g2.lineTo(x + 8, 20); g2.fill();
 }
 esercizi(ex, 'interazioni', [['legame', 'Tipo di legame'], ['eb', 'Chi bolle prima?'], ['int', 'Interazione']], opts, function (e) {}, function (v) { dati.classList.toggle('veil', v); });
 upd();
}

var TOOLS = [
 { id: 'lewis', title: 'Lewis e cariche formali', units: ['d5-2', 'd5-3', 'd5-4', 'd5-5'] },
 { id: 'ibridi', title: 'Ibridazione e legami σ/π', units: ['d6-4', 'd6-3', 'd6-5', 'd6-6', 'd6-7'] },
 { id: 'interazioni', title: 'Tipo di legame e interazioni', units: ['d4-2', 'd5-8'] }
];
var Atlas = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  var tabs = h('div', { style: 'margin-bottom:10px' }), body = h('div'), cur = TOOLS.some(function (t) { return t.id === opts.tool; }) ? opts.tool : TOOLS[0].id;
  function show(id) {
   cur = id; tabs.innerHTML = ''; body.innerHTML = '';
   TOOLS.forEach(function (t) { var b = h('button', { class: 'pill' + (t.id === id ? ' on' : ''), text: t.title, style: 'margin:2px;cursor:pointer;font:inherit', onclick: function () { show(t.id); } }); tabs.appendChild(b); });
   if (id === 'lewis') toolLewis(body, opts); else if (id === 'ibridi') toolIbridi(body, opts); else toolInterazioni(body, opts);
  }
  el.appendChild(tabs); el.appendChild(body); show(cur);
 },
 _core: { procedura: procedura, strutture: strutture, ottetto: ottetto, AMBIGUI: AMBIGUI, MOLV: MOLV, ibrido: ibrido, sigmaPi: sigmaPi, vicini: vicini, tipoLegame: tipoLegame, en: en, SOST: SOST, GRUPPI: GRUPPI, genEs: genEs, ELI: ELI }
};
g.AtlasB2x = Atlas;
})(typeof window !== 'undefined' ? window : globalThis);
