/* Atlante visivo · Chimica, Blocco 5 (soluzioni, termodinamica, energia libera). Codice originale, ispirato alle simulazioni PhET.
 * Strumenti (i valori restano coperti finché non si risponde alla domanda "prevedi e verifica"):
 *  - colligative: soluto in acqua → molalità, fattore di van 't Hoff i = 1 + α(ν − 1), ΔTcr = Kcr·i·m, ΔTeb = Keb·i·m,
 *    ΔP = x_particelle·P° (Raoult, P°(H₂O, 25 °C) = 23,8 mmHg come negli appunti), π = i·c·R·T. Acqua: Kcr 1,86, Keb 0,512 K·kg/mol.
 *  - raoult: soluzione ideale di due liquidi volatili. P_A = x_A P°_A, P_B = x_B P°_B, vapore y_A = P_A/P (Dalton),
 *    curva del vapore P = P°_A P°_B / (P°_A − y_A (P°_A − P°_B)); distillazione a cicli successivi.
 *  - gibbs: ΔG = ΔH − TΔS in funzione di T (ΔH e ΔS costanti, ipotesi del blocco), i quattro casi e la T di inversione.
 *  - primo: segni di q e w (w = −P_est ΔV), ΔU = q + w, ΔH = ΔU + RTΔn_gas, legge di Hess.
 *  - compito: problemi P5.x con correzione numerica (motore in materie/chimica/b4/compito.js).
 * Contratto: window.AtlasB5 = {version, tools, mount(el, opts), _core}; opts.onResult('atlas-b5-<tool>-<k>', ok). */
(function (g) {
'use strict';
var R = 0.08206, RJ = 8.314, K0 = 273.15, KCR = 1.86, KEB = 0.512, P0W = 23.8, MW = 18.015;
var SOLUTI = [
 { nome: 'glucosio', M: 180.16, nu: 1 }, { nome: 'saccarosio', M: 342.30, nu: 1 }, { nome: 'urea', M: 60.06, nu: 1 },
 { nome: 'NaCl', M: 58.44, nu: 2 }, { nome: 'KCl', M: 74.55, nu: 2 }, { nome: 'CaCl₂', M: 110.98, nu: 3 }, { nome: 'MgCl₂', M: 95.21, nu: 3 }, { nome: 'Na₂SO₄', M: 142.04, nu: 3 },
 { nome: 'acido debole HA (M come l\'acido acetico)', M: 60.05, nu: 2, debole: true }
];
function solBy(n) { return SOLUTI.filter(function (s) { return s.nome === n; })[0]; }

/* ---------- funzioni pure ---------- */
function vantHoff(alfa, nu) { return 1 + alfa * (nu - 1); }
/* s = {sol, g (massa soluto, g), acqua (g), alfa, tC (°C per π), Vml (volume della soluzione, mL)} */
function colligative(s) {
 var S = solBy(s.sol), n = s.g / S.M, m = n / (s.acqua / 1000), i = S.debole ? vantHoff(s.alfa, S.nu) : S.nu, mp = i * m, nw = s.acqua / MW, np = i * n;
 var x = np / (np + nw), c = n / (s.Vml / 1000), T = s.tC + K0;
 return { n: n, m: m, i: i, mp: mp, dTcr: KCR * mp, dTeb: KEB * mp, xp: x, dP: x * P0W, P: (1 - x) * P0W, c: c, pi: i * c * R * T };
}
function raoult(pA0, pB0, xA) { var pA = xA * pA0, pB = (1 - xA) * pB0, P = pA + pB; return { pA: pA, pB: pB, P: P, yA: pA / P }; }
function rugiada(pA0, pB0, yA) { return pA0 * pB0 / (pA0 - yA * (pA0 - pB0)); }
function distilla(pA0, pB0, xA, cicli) { var out = [xA], x = xA; for (var k = 0; k < cicli; k++) { x = raoult(pA0, pB0, x).yA; out.push(x); } return out; }
function dG(dH, dS, T) { return dH - T * dS / 1000; } // dH in kJ, dS in J/K
function tInversione(dH, dS) { return dS === 0 ? null : dH / (dS / 1000); }
function caso(dH, dS) {
 if (dH < 0 && dS > 0) return 'sempre';
 if (dH > 0 && dS < 0) return 'mai';
 if (dH > 0 && dS > 0) return 'alta';
 return 'bassa';
}
/* intervallo di T (0 < T ≤ Tmax) in cui ΔG < 0, ricavato numericamente: serve a verificare 'caso' */
function spontaneaA(dH, dS, T) { return dG(dH, dS, T) < 0; }
function dU(q, w) { return q + w; }
function dHdaDU(dUkJ, dng, T) { return dUkJ + dng * RJ * T / 1000; }
var REAZIONI = [
 { nome: 'CaCO₃(s) → CaO(s) + CO₂(g)', dH: 178.3, dS: 160.5, dng: 1, fonte: 'P5.15 degli appunti' },
 { nome: 'N₂(g) + 3 H₂(g) → 2 NH₃(g)', dH: -92.2, dS: -198.7, dng: -2, fonte: 'P5.16 (dati del testo)' },
 { nome: 'NH₄NO₃(s) → NH₄NO₃(aq)', dH: 28.05, dS: 108.72, dng: 0, fonte: 'dal libro (appunti p. 199)' },
 { nome: 'H₂O(l) → H₂O(s)', dH: -6.007, dS: -21.99, dng: 0, fonte: 'slide 15 della dispensa 16' },
 { nome: 'CH₄(g) + 2 O₂(g) → CO₂(g) + 2 H₂O(l)', dH: -891.1, dS: null, dng: -2, fonte: 'Esercitazione 4, es. 1 (ΔS non dato)' },
 { nome: 'C₆H₆(l) + 15/2 O₂(g) → 6 CO₂(g) + 3 H₂O(l)', dH: -3267, dS: null, dng: -1.5, fonte: 'P5.13' }
];

/* ---------- generatori di domande ---------- */
function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function fN(x, n) { return g.CompitoChimica ? g.CompitoChimica._core.fmt(x, n || 3) : String(+x.toPrecision(n || 3)); }
function opzioniNum(v, distr, u) {
 var vals = [v]; distr.forEach(function (d) { if (isFinite(d) && vals.every(function (x) { return Math.abs(x - d) > 0.03 * Math.abs(x); })) vals.push(d); });
 [2, 0.5, 1.5, -1].forEach(function (k) { if (vals.length < 4 && vals.every(function (x) { return Math.abs(x - v * k) > 0.03 * Math.abs(x); })) vals.push(v * k); });
 vals = shuffle(vals.slice(0, 4)); var lab = vals.map(function (x) { return fN(x) + ' ' + u; });
 return { opz: lab, ok: lab[vals.indexOf(v)] };
}
var QTYPES = [
 { id: 'colcong', title: 'Crioscopia ed ebullioscopia', units: ['d14-5'] },
 { id: 'colvh', title: 'Fattore di van \'t Hoff', units: ['d14-6'] },
 { id: 'colosm', title: 'Pressione osmotica', units: ['d14-7'] },
 { id: 'raoultq', title: 'Raoult e composizione del vapore', units: ['d14-2'] },
 { id: 'gcasi', title: 'I quattro casi di ΔG', units: ['d16-5'] },
 { id: 'gcalc', title: 'ΔG a una temperatura', units: ['d16-7'] },
 { id: 'segni', title: 'Segni di q, w e ΔU', units: ['d15-2'] },
 { id: 'dhdu', title: 'ΔH e ΔU', units: ['d15-6'] },
 { id: 'hess', title: 'Legge di Hess', units: ['d15-8'] }
];
function domanda(tipo) {
 var d = { tipo: tipo }, o;
 if (tipo === 'colcong') {
  var scelte = shuffle(SOLUTI.filter(function (s) { return !s.debole; })).slice(0, 3), mol = shuffle([0.05, 0.10, 0.15, 0.20, 0.30]).slice(0, 3);
  var dT = scelte.map(function (s, k) { return KCR * s.nu * mol[k]; }), max = Math.max.apply(null, dT);
  if (dT.filter(function (x) { return Math.abs(x - max) < 1e-9; }).length > 1) return domanda(tipo);
  d.opz = scelte.map(function (s, k) { return s.nome + ' ' + fN(mol[k], 2) + ' m'; }); d.ok = d.opz[dT.indexOf(max)];
  d.testo = 'Quale soluzione acquosa congela alla temperatura più bassa (dissociazione completa)?';
  var k0 = Math.floor(Math.random() * 3); d.stato = { sol: scelte[k0].nome, g: mol[k0] * scelte[k0].M, acqua: 1000, alfa: 0, tC: 25, Vml: 1000 };
  d.spieg = scelte.map(function (s, k) { return s.nome + ': i·m = ' + s.nu + '·' + fN(mol[k], 2) + ' = ' + fN(s.nu * mol[k], 2) + ' → ΔT = ' + fN(dT[k]) + ' K'; }).join(' · ') + '. Conta la molalità delle PARTICELLE.';
 } else if (tipo === 'colvh') {
  if (Math.random() < 0.5) {
   var S = rnd(SOLUTI.filter(function (s) { return !s.debole; }));
   d.testo = 'Fattore di van \'t Hoff di ' + S.nome + ' in acqua, dissociazione completa?'; d.opz = ['1', '2', '3', '4']; d.ok = String(S.nu);
   d.stato = { sol: S.nome, g: 5, acqua: 500, alfa: 0, tC: 25, Vml: 500 }; d.spieg = S.nu === 1 ? 'Non elettrolita: le molecole restano intere, i = 1.' : 'Elettrolita forte: i = ν = numero di ioni per unità formula = ' + S.nu + '.';
  } else {
   var a = rnd([0.05, 0.10, 0.20, 0.25, 0.40, 0.50]), i = vantHoff(a, 2);
   d.testo = 'Un acido debole HA → H⁺ + A⁻ è dissociato con α = ' + fN(a, 2) + '. Quanto vale i?';
   o = opzioniNum(i, [2 * a, 1 + 2 * a, 2], ''); d.opz = o.opz; d.ok = o.ok; d.stato = { sol: SOLUTI[8].nome, g: 6.005, acqua: 1000, alfa: a, tC: 25, Vml: 1000 };
   d.spieg = 'i = 1 + α(ν − 1) con ν = 2: i = 1 + ' + fN(a, 2) + ' = ' + fN(i) + '. Tra 1 (non elettrolita) e 2 (forte).';
  }
 } else if (tipo === 'colosm') {
  var S2 = rnd(SOLUTI.filter(function (s) { return !s.debole; })), c = rnd([0.01, 0.02, 0.05, 0.10]), tC = rnd([20, 25, 37]), pi = S2.nu * c * R * (tC + K0);
  d.testo = 'Soluzione ' + fN(c, 2) + ' M di ' + S2.nome + ' a ' + tC + ' °C: pressione osmotica?';
  o = opzioniNum(pi, [c * R * (tC + K0), S2.nu * c * R * tC, S2.nu * c * 8.314 * (tC + K0)], 'atm'); d.opz = o.opz; d.ok = o.ok;
  d.stato = { sol: S2.nome, g: c * S2.M, acqua: 1000, alfa: 0, tC: tC, Vml: 1000 };
  d.spieg = 'π = i·c·R·T = ' + S2.nu + '·' + fN(c, 2) + '·0,08206·' + fN(tC + K0, 5) + ' = ' + fN(pi) + ' atm (T in K, R in L·atm).';
 } else if (tipo === 'raoultq') {
  var pA = rnd([60, 80, 95.1, 100, 120]), pB = rnd([20, 28.4, 30, 40]), x = rnd([0.2, 0.25, 0.4, 0.5, 0.6, 0.75]), r = raoult(pA, pB, x);
  d.testo = 'Soluzione ideale: P°A = ' + fN(pA) + ' torr, P°B = ' + fN(pB) + ' torr, x_A = ' + fN(x, 2) + '. Frazione molare di A nel VAPORE?';
  o = opzioniNum(r.yA, [x, r.pA / (pA + pB), 1 - r.yA], ''); d.opz = o.opz; d.ok = o.ok; d.stato = { pA0: pA, pB0: pB, xA: x };
  d.spieg = 'P_A = ' + fN(r.pA) + ', P_B = ' + fN(r.pB) + ', P = ' + fN(r.P) + ' torr; y_A = P_A/P = ' + fN(r.yA) + ' > x_A: il vapore si arricchisce del più volatile.';
 } else if (tipo === 'gcasi') {
  var sH = rnd([-1, 1]), sS = rnd([-1, 1]);
  d.testo = 'Una reazione ha ΔH ' + (sH < 0 ? '< 0' : '> 0') + ' e ΔS ' + (sS < 0 ? '< 0' : '> 0') + ' (costanti con T). Quando è spontanea?';
  d.opz = ['a ogni temperatura', 'a nessuna temperatura', 'solo ad alta temperatura', 'solo a bassa temperatura'];
  var dh = 50 * sH, ds = 100 * sS, bassa = spontaneaA(dh, ds, 1), alta = spontaneaA(dh, ds, 1e5); // verifica numerica del caso
  d.ok = bassa && alta ? d.opz[0] : !bassa && !alta ? d.opz[1] : alta ? d.opz[2] : d.opz[3];
  d.stato = { dH: dh, dS: ds, T: 298 };
  d.spieg = 'ΔG = ΔH − TΔS: il termine −TΔS cresce con T. ' + (dh * ds > 0 ? 'Segni concordi: esiste T di inversione = ΔH/ΔS.' : 'Segni discordi: ΔG non cambia mai segno.');
 } else if (tipo === 'gcalc') {
  var re = rnd(REAZIONI.filter(function (x) { return x.dS !== null; })), T = rnd([298, 400, 500, 800, 1000, 1300]), G = dG(re.dH, re.dS, T);
  d.testo = re.nome + ' (ΔH = ' + fN(re.dH, 4) + ' kJ, ΔS = ' + fN(re.dS, 4) + ' J/K): ΔG a ' + T + ' K?';
  o = opzioniNum(G, [re.dH - T * re.dS, re.dH + T * re.dS / 1000, -G], 'kJ'); d.opz = o.opz; d.ok = o.ok; d.stato = { dH: re.dH, dS: re.dS, T: T, re: re.nome };
  d.spieg = 'ΔG = ΔH − TΔS = ' + fN(re.dH, 4) + ' − ' + T + '·(' + fN(re.dS / 1000, 4) + ' kJ/K) = ' + fN(G) + ' kJ: ' + (G < 0 ? 'spontanea' : 'non spontanea') + '. (ΔS va convertito in kJ/K!)';
 } else if (tipo === 'segni') {
  var casi = [
   ['Un gas si espande contro una pressione esterna costante.', 'w < 0', 'Espansione: ΔV > 0, w = −P_est·ΔV < 0 (il sistema cede energia come lavoro).'],
   ['Un gas viene compresso da un pistone.', 'w > 0', 'Compressione: ΔV < 0, w = −P_est·ΔV > 0 (l\'ambiente dà energia al sistema).'],
   ['Una reazione in un recipiente rigido scalda l\'acqua attorno.', 'q < 0', 'Il sistema cede calore all\'ambiente: q < 0 (e w = 0 a volume costante).'],
   ['Il ghiaccio fonde assorbendo calore dall\'ambiente.', 'q > 0', 'Il calore entra nel sistema: q > 0.']];
  var cc = rnd(casi); d.testo = cc[0] + ' Quale segno è corretto (convenzione: positivo se entra nel sistema)?';
  d.opz = ['w < 0', 'w > 0', 'q < 0', 'q > 0']; d.ok = cc[1]; d.stato = null; d.spieg = cc[2];
 } else if (tipo === 'dhdu') {
  var re2 = rnd(REAZIONI), Tq = 298.15, du = re2.dH - re2.dng * RJ * Tq / 1000;
  d.testo = re2.nome + ': ΔH = ' + fN(re2.dH, 4) + ' kJ. Come è ΔU rispetto a ΔH (a 25 °C)?';
  d.opz = ['ΔU < ΔH', 'ΔU = ΔH', 'ΔU > ΔH']; d.ok = re2.dng > 0 ? d.opz[0] : re2.dng < 0 ? d.opz[2] : d.opz[1];
  d.stato = { re: re2.nome };
  d.spieg = 'Δn_gas = ' + fN(re2.dng, 2) + '; ΔU = ΔH − RTΔn = ' + fN(du, 5) + ' kJ. ' + (re2.dng === 0 ? 'Senza variazione di moli di gas coincidono.' : '');
 } else { // hess
  var h1 = rnd([-120, -80, -50, 30, 60, 90]), h2 = rnd([-70, -40, 20, 45, 110]), k1 = rnd([1, 2]), inv = rnd([true, false]);
  var tot = (inv ? -h1 : h1) * k1 + h2;
  d.testo = 'Dati: (1) A → B, ΔH₁ = ' + fN(h1) + ' kJ; (2) ' + (inv ? 'A' : 'B') + ' → C, ΔH₂ = ' + fN(h2) + ' kJ. ΔH di ' + (inv ? k1 + ' B → ' + k1 + ' A' : k1 + ' A → ' + k1 + ' B') + ' seguita da (2)' + (k1 > 1 ? ' (ricorda: la (2) non è moltiplicata)' : '') + '?';
  o = opzioniNum(tot, [h1 * k1 + h2, (inv ? -h1 : h1) + h2, -(tot)], 'kJ'); d.opz = o.opz; d.ok = o.ok; d.stato = null;
  d.spieg = (inv ? 'Invertire cambia segno (' + fN(-h1) + ' kJ)' : 'Stesso verso (' + fN(h1) + ' kJ)') + (k1 > 1 ? ', moltiplicare per ' + k1 + ' moltiplica ΔH' : '') + ', poi si somma ΔH₂: ' + fN(tot) + ' kJ.';
 }
 return d;
}

/* ---------- interfaccia ---------- */
function h(tag, a, kids) {
 var e = document.createElement(tag); a = a || {};
 Object.keys(a).forEach(function (k) { if (k === 'text') e.textContent = a[k]; else if (k === 'html') e.innerHTML = a[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), a[k]); else e.setAttribute(k, a[k]); });
 (kids || []).forEach(function (c) { if (c) e.appendChild(c); }); return e;
}
function tela(w, hh) { var e = h('canvas', { width: w * 2, height: hh * 2 }); e._w = w; e._h = hh; return e; }
function ctx(cv) { var c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); return c; }
var CSS = '.b5{color:var(--tx)}.b5 .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(360px,100%),1fr));gap:14px}' +
 '.b5 .pan{background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:12px;margin-bottom:12px}.b5 h3{color:var(--hd);margin:0 0 8px;font-size:15px}' +
 '.b5 .nt{color:var(--mu);font-size:13px}.b5 .eb{border:1px solid var(--bd);background:#222b4d;color:var(--tx);border-radius:8px;padding:6px 10px;cursor:pointer;margin:3px 4px 3px 0;font:inherit;font-size:14px}' +
 '.b5 .eb.on{background:var(--ac);border-color:var(--ac);color:#fff}.b5 .eb.pr{border-color:var(--hd)}.b5 canvas{width:100%;max-width:760px;height:auto;background:#0b1020;border:1px solid var(--bd);display:block}' +
 '.b5 .kv{display:grid;grid-template-columns:auto 1fr;gap:3px 12px;font-size:14px;margin:8px 0}.b5 .kv b{color:var(--tx)}.b5 .kv span{color:var(--mu)}' +
 '.b5 .ctl{display:grid;grid-template-columns:150px 1fr 110px;gap:4px 8px;align-items:center;font-size:14px}.b5 input[type=range]{width:100%}' +
 '.b5 .veil{filter:blur(6px);pointer-events:none;user-select:none}.b5 .tabs{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:10px}.b5 .qok{color:var(--ok);font-weight:600}.b5 .qno{color:var(--rv);font-weight:600}';
function pannelloDomande(cfg) {
 var st = { d: null, risp: null, punti: { ok: 0, tot: 0 } }, box = h('div'), pan = h('div', { class: 'pan' }, [h('h3', { text: '★ Prevedi e verifica' }),
  h('div', { class: 'nt', text: 'Rispondi prima di guardare: i valori del modello restano coperti finché non scegli. Se sbagli, l\'argomento torna "da rivedere".' }), box]);
 function nuova() { st.d = cfg.genera(); st.risp = null; if (st.d.stato) cfg.applica(st.d); disegna(); cfg.vela(true); }
 function disegna() {
  var d = st.d; box.innerHTML = '';
  box.appendChild(h('div', { style: 'font-size:16px;margin:8px 0', text: d.testo }));
  d.opz.forEach(function (o) {
   var b = h('button', { class: 'eb', text: o, onclick: function () {
    if (st.risp !== null) return; st.risp = o; var ok = o === d.ok; st.punti.tot++; if (ok) st.punti.ok++;
    cfg.risultato(d.tipo, ok); cfg.vela(false); disegna();
   } });
   if (st.risp !== null) { if (o === d.ok) b.style.cssText = 'background:var(--ok);color:#06281a;border-color:var(--ok)'; else if (o === st.risp) b.style.cssText = 'background:var(--rv);color:#2b1400;border-color:var(--rv)'; }
   box.appendChild(b);
  });
  if (st.risp !== null) box.appendChild(h('div', { class: st.risp === d.ok ? 'qok' : 'qno', style: 'margin-top:6px', text: (st.risp === d.ok ? '✓ Giusto. ' : '✗ No. ') + d.spieg }));
  box.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb pr', text: 'Altra domanda', onclick: nuova }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Sessione: ' + st.punti.ok + '/' + st.punti.tot : '' })]));
 }
 return { el: pan, nuova: nuova };
}
function slider(lab, min, max, step, val, fmt, on) {
 var out = h('b'), r = h('input', { type: 'range', min: min, max: max, step: step, value: val });
 r.addEventListener('input', function () { on(+r.value); });
 return { row: [h('span', { text: lab }), r, out], set: function (v) { r.value = v; out.textContent = fmt(v); } };
}
function kvHTML(r) { return r.map(function (x) { return '<span>' + x[0] + '</span><b>' + x[1] + '</b>'; }).join(''); }

function toolColligative(el, opts, risultato) {
 var st = { sol: 'NaCl', g: 5.85, acqua: 1000, alfa: 0.1, tC: 25, Vml: 1000, vel: false }, raf, parts = null;
 var root = h('div', { class: 'b5' }); root.appendChild(h('style', { text: CSS }));
 var sel = h('select'); SOLUTI.forEach(function (s) { sel.appendChild(h('option', { value: s.nome, text: s.nome })); }); sel.value = st.sol;
 var sG = slider('massa soluto (g)', 0, 120, 0.05, st.g, function (v) { return fN(v, 3) + ' g'; }, function (v) { st.g = v; parts = null; upd(); });
 var sA = slider('acqua (g)', 100, 2000, 10, st.acqua, function (v) { return v + ' g'; }, function (v) { st.acqua = v; parts = null; upd(); });
 var sAl = slider('α (solo acido debole)', 0, 1, 0.01, st.alfa, function (v) { return fN(v, 2); }, function (v) { st.alfa = v; parts = null; upd(); });
 var sT = slider('T per π (°C)', 0, 80, 1, st.tC, function (v) { return v + ' °C'; }, function (v) { st.tC = v; upd(); });
 var sV = slider('volume soluzione (mL)', 100, 2000, 10, st.Vml, function (v) { return v + ' mL'; }, function (v) { st.Vml = v; upd(); });
 var cv = tela(560, 260), th = tela(560, 150), kv = h('div', { class: 'kv' });
 var left = h('div', { class: 'pan' }, [h('h3', { text: '1 · Il becher' }), cv, h('div', { class: 'nt', text: 'Puntini grigi = molecole d\'acqua (una ogni tanto), colorati = particelle di soluto: un elettrolita si separa in ioni (i particelle per unità). Il numero di particelle è in scala con le moli.' }),
  h('div', { style: 'margin:8px 0' }, [h('span', { text: 'Soluto ' }), sel]), h('div', { class: 'ctl' }, [].concat(sG.row, sA.row, sAl.row, sT.row, sV.row))]);
 var right = h('div', { class: 'pan' }, [h('h3', { text: '2 · Proprietà colligative' }), kv, th, h('div', { class: 'nt', text: 'Acqua: Kcr = 1,86 e Keb = 0,512 K·kg/mol; P°(25 °C) = 23,8 mmHg (valori degli appunti). Formule per soluzioni diluite: per molalità alte sono solo stime.' })]);
 var dom = pannelloDomande({ genera: function () { return domanda(rnd(['colcong', 'colvh', 'colosm'])); }, applica: function (d) { for (var k in d.stato) st[k] = d.stato[k]; sel.value = st.sol; parts = null; upd(); }, vela: function (v) { st.vel = v; upd(); }, risultato: risultato });
 root.appendChild(dom.el); root.appendChild(h('div', { class: 'grid' }, [left, right])); el.appendChild(root);
 sel.addEventListener('change', function () { st.sol = sel.value; parts = null; upd(); });
 function upd() {
  sG.set(st.g); sA.set(st.acqua); sAl.set(st.alfa); sT.set(st.tC); sV.set(st.Vml);
  var o = colligative(st), S = solBy(st.sol), v = st.vel;
  kv.innerHTML = kvHTML([['Moli di soluto', fN(o.n) + ' mol'], ['Molalità', fN(o.m) + ' mol/kg'], ['Fattore i', v ? '?' : fN(o.i) + (S.debole ? ' = 1 + α(ν − 1)' : S.nu > 1 ? ' (elettrolita forte, ν = ' + S.nu + ')' : ' (non elettrolita)')],
   ['Molalità delle particelle', v ? '?' : fN(o.mp) + ' mol/kg'], ['Congelamento', v ? '?' : fN(-o.dTcr) + ' °C (ΔTcr = ' + fN(o.dTcr) + ' K)'], ['Ebollizione a 1 atm', v ? '?' : fN(100 + o.dTeb, 5) + ' °C (ΔTeb = ' + fN(o.dTeb) + ' K)'],
   ['Tensione di vapore a 25 °C', v ? '?' : fN(o.P, 4) + ' mmHg (ΔP = ' + fN(o.dP) + ')'], ['Pressione osmotica', v ? '?' : fN(o.pi) + ' atm a ' + st.tC + ' °C (c = ' + fN(o.c) + ' M)']]);
  th.classList.toggle('veil', v); termometri(o);
 }
 function termometri(o) {
  var c = ctx(th), W = th._w; c.clearRect(0, 0, W, 150); c.font = '12px sans-serif';
  [[0, -o.dTcr, 'congelamento', -12, 2, '#4ad2ff'], [100, 100 + o.dTeb, 'ebollizione', 98, 108, '#ff8fa8']].forEach(function (q, k) {
   var y = 40 + k * 60, x0 = 120, x1 = W - 20, X = function (t) { return x0 + (t - q[3]) / (q[4] - q[3]) * (x1 - x0); };
   c.fillStyle = '#aab4d8'; c.fillText(q[2], 10, y + 4); c.strokeStyle = '#2a3358'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
   for (var t = Math.ceil(q[3]); t <= q[4]; t += k ? 2 : 2) { c.fillText(String(t), X(t) - 6, y + 18); }
   c.fillStyle = '#e8ecf8'; c.beginPath(); c.arc(X(q[0]), y, 4, 0, 7); c.fill(); c.fillText('acqua', X(q[0]) - 14, y - 10);
   var xs = X(Math.max(q[3], Math.min(q[4], q[1]))); c.fillStyle = q[5]; c.beginPath(); c.arc(xs, y, 6, 0, 7); c.fill(); c.fillText('soluzione', xs - 22, y - 24 + 0);
  });
 }
 function crea() {
  var o = colligative(st), S = solBy(st.sol), Nu = Math.round(Math.min(40, Math.max(o.n > 0 ? 3 : 0, o.m * 60))); parts = [];
  for (var k = 0; k < 220; k++) parts.push({ x: Math.random(), y: Math.random(), a: Math.random() * 6.3, c: 'rgba(170,180,216,.35)', r: 2 });
  for (k = 0; k < Nu; k++) {
   var x = Math.random(), y = Math.random(), diss = S.debole ? Math.random() < st.alfa : S.nu > 1;
   if (!diss) parts.push({ x: x, y: y, a: Math.random() * 6.3, c: '#ffd24a', r: 5 });
   else for (var j = 0; j < S.nu; j++) parts.push({ x: Math.min(1, x + 0.05 * j), y: y, a: Math.random() * 6.3, c: j === 0 ? '#ff8fa8' : '#3ccf8e', r: 4 });
  }
 }
 function frame() {
  if (!document.body.contains(root)) return; if (!parts) crea();
  var c = ctx(cv), W = cv._w, H = cv._h, bx = 150, by = 30, bw = 260, bh = 200; c.clearRect(0, 0, W, H);
  c.strokeStyle = '#9fb4ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx, by + bh); c.lineTo(bx + bw, by + bh); c.lineTo(bx + bw, by); c.stroke(); c.lineWidth = 1;
  c.fillStyle = 'rgba(58,92,255,.12)'; c.fillRect(bx + 1, by + 30, bw - 2, bh - 31);
  parts.forEach(function (p) { p.x += Math.cos(p.a) * 0.004; p.y += Math.sin(p.a) * 0.004; if (p.x < 0 || p.x > 1) p.a = Math.PI - p.a; if (p.y < 0 || p.y > 1) p.a = -p.a; p.x = Math.max(0, Math.min(1, p.x)); p.y = Math.max(0, Math.min(1, p.y));
   c.fillStyle = p.c; c.beginPath(); c.arc(bx + 8 + p.x * (bw - 16), by + 38 + p.y * (bh - 46), p.r, 0, 7); c.fill(); });
  raf = requestAnimationFrame(frame);
 }
 upd(); frame(); dom.nuova();
}

function toolRaoult(el, opts, risultato) {
 var st = { pA0: 95.1, pB0: 28.4, xA: 0.5, cicli: 0, vel: false };
 var root = h('div', { class: 'b5' }); root.appendChild(h('style', { text: CSS }));
 var cv = tela(600, 340), kv = h('div', { class: 'kv' }), pre = h('div');
 var sX = slider('x_A nel liquido', 0, 1, 0.01, st.xA, function (v) { return fN(v, 2); }, function (v) { st.xA = v; st.cicli = 0; upd(); });
 var sPA = slider('P°A (torr)', 1, 200, 0.1, st.pA0, function (v) { return fN(v, 3); }, function (v) { st.pA0 = v; upd(); });
 var sPB = slider('P°B (torr)', 1, 200, 0.1, st.pB0, function (v) { return fN(v, 3); }, function (v) { st.pB0 = v; upd(); });
 [['benzene (A) e toluene (B), 25 °C', 95.1, 28.4], ['A due volte più volatile di B (slide 10)', 100, 50]].forEach(function (p) { pre.appendChild(h('button', { class: 'eb', text: p[0], onclick: function () { st.pA0 = p[1]; st.pB0 = p[2]; st.cicli = 0; upd(); } })); });
 var pan = h('div', { class: 'pan' }, [h('h3', { text: '3 · Soluzione ideale di due liquidi (Raoult e Dalton)' }), pre, h('div', { class: 'ctl' }, [].concat(sX.row, sPA.row, sPB.row)), cv, kv,
  h('div', {}, [h('button', { class: 'eb pr', text: '▶ Un ciclo di distillazione', onclick: function () { st.cicli++; upd(); } }), h('button', { class: 'eb', text: 'Azzera', onclick: function () { st.cicli = 0; upd(); } })]),
  h('div', { class: 'nt', html: 'Rette tratteggiate: P_A e P_B; <span style="color:#4ad2ff">linea del liquido</span> P(x_A); <span style="color:#ff8fa8">linea del vapore</span> P(y_A). Il segmento orizzontale collega il liquido al vapore in equilibrio. Ogni ciclo condensa il vapore e lo fa evaporare di nuovo.' })]);
 var dom = pannelloDomande({ genera: function () { return domanda('raoultq'); }, applica: function (d) { st.pA0 = d.stato.pA0; st.pB0 = d.stato.pB0; st.xA = d.stato.xA; st.cicli = 0; upd(); }, vela: function (v) { st.vel = v; upd(); }, risultato: risultato });
 root.appendChild(dom.el); root.appendChild(pan); el.appendChild(root);
 function upd() {
  sX.set(st.xA); sPA.set(st.pA0); sPB.set(st.pB0);
  var c = ctx(cv), W = cv._w, H = cv._h, x0 = 50, y0 = H - 30, x1 = W - 20, Pm = Math.max(st.pA0, st.pB0) * 1.1, r = raoult(st.pA0, st.pB0, st.xA);
  function X(x) { return x0 + x * (x1 - x0); } function Y(p) { return y0 - p / Pm * (y0 - 15); }
  c.clearRect(0, 0, W, H); c.strokeStyle = '#2a3358'; c.beginPath(); c.moveTo(x0, 10); c.lineTo(x0, y0); c.lineTo(x1, y0); c.stroke();
  c.fillStyle = '#aab4d8'; c.font = '12px sans-serif'; c.fillText('P (torr)', 4, 14); c.fillText('x_A, y_A →', x1 - 60, H - 8); c.fillText('0 (B puro)', x0 - 10, y0 + 14); c.fillText('1 (A puro)', x1 - 50, y0 + 14);
  c.setLineDash([4, 4]); c.strokeStyle = '#aab4d8'; c.beginPath(); c.moveTo(X(0), Y(0)); c.lineTo(X(1), Y(st.pA0)); c.moveTo(X(0), Y(st.pB0)); c.lineTo(X(1), Y(0)); c.stroke(); c.setLineDash([]);
  c.lineWidth = 2; c.strokeStyle = '#4ad2ff'; c.beginPath(); c.moveTo(X(0), Y(st.pB0)); c.lineTo(X(1), Y(st.pA0)); c.stroke();
  c.strokeStyle = '#ff8fa8'; c.beginPath(); for (var k = 0; k <= 100; k++) { var y = k / 100, P = rugiada(st.pA0, st.pB0, y); if (k) c.lineTo(X(y), Y(P)); else c.moveTo(X(y), Y(P)); } c.stroke(); c.lineWidth = 1;
  if (!st.vel) {
   c.fillStyle = '#4ad2ff'; c.beginPath(); c.arc(X(st.xA), Y(r.P), 5, 0, 7); c.fill(); c.fillStyle = '#ff8fa8'; c.beginPath(); c.arc(X(r.yA), Y(r.P), 5, 0, 7); c.fill();
   c.strokeStyle = '#e8ecf8'; c.beginPath(); c.moveTo(X(st.xA), Y(r.P)); c.lineTo(X(r.yA), Y(r.P)); c.stroke();
   var D = distilla(st.pA0, st.pB0, st.xA, st.cicli); c.strokeStyle = '#ffd24a';
   for (k = 0; k < D.length - 1; k++) { var P1 = raoult(st.pA0, st.pB0, D[k]).P, P2 = raoult(st.pA0, st.pB0, D[k + 1]).P; c.beginPath(); c.moveTo(X(D[k]), Y(P1)); c.lineTo(X(D[k + 1]), Y(P1)); c.lineTo(X(D[k + 1]), Y(P2)); c.stroke(); }
  }
  cv.classList.toggle('veil', st.vel);
  var D2 = distilla(st.pA0, st.pB0, st.xA, st.cicli);
  kv.innerHTML = kvHTML([['P_A = x_A·P°A', st.vel ? '?' : fN(r.pA) + ' torr'], ['P_B = x_B·P°B', st.vel ? '?' : fN(r.pB) + ' torr'], ['P totale', st.vel ? '?' : fN(r.P) + ' torr'],
   ['y_A nel vapore', st.vel ? '?' : fN(r.yA) + (r.yA > st.xA ? ' (più ricco di A)' : r.yA < st.xA ? ' (più povero di A)' : '')],
   ['Distillazione', st.cicli ? 'dopo ' + st.cicli + ' cicli x_A = ' + D2.map(function (x) { return fN(x); }).join(' → ') : 'premi "un ciclo"']]);
 }
 upd(); dom.nuova();
}

function toolGibbs(el, opts, risultato) {
 var st = { dH: 178.3, dS: 160.5, T: 298, re: REAZIONI[0].nome, vel: false };
 var root = h('div', { class: 'b5' }); root.appendChild(h('style', { text: CSS }));
 var cv = tela(600, 320), kv = h('div', { class: 'kv' }), pre = h('div');
 var sH = slider('ΔH (kJ)', -300, 300, 0.1, st.dH, function (v) { return fN(v, 4) + ' kJ'; }, function (v) { st.dH = v; st.re = null; upd(); });
 var sS = slider('ΔS (J/K)', -300, 300, 0.1, st.dS, function (v) { return fN(v, 4) + ' J/K'; }, function (v) { st.dS = v; st.re = null; upd(); });
 var sT = slider('T (K)', 50, 2000, 1, st.T, function (v) { return v + ' K'; }, function (v) { st.T = v; upd(); });
 REAZIONI.filter(function (r) { return r.dS !== null; }).forEach(function (r) { pre.appendChild(h('button', { class: 'eb', text: r.nome, title: r.fonte, onclick: function () { st.dH = r.dH; st.dS = r.dS; st.re = r.nome; upd(); } })); });
 var pan = h('div', { class: 'pan' }, [h('h3', { text: '4 · ΔG = ΔH − TΔS' }), pre, h('div', { class: 'ctl' }, [].concat(sH.row, sS.row, sT.row)), cv, kv,
  h('div', { class: 'nt', text: 'Ipotesi del blocco: ΔH e ΔS costanti con T, quindi ΔG(T) è una retta di pendenza −ΔS. Zona verde = spontanea (ΔG < 0). Attenzione alle unità: ΔS in J/K va diviso per 1000.' })]);
 var dom = pannelloDomande({ genera: function () { return domanda(rnd(['gcasi', 'gcalc', 'gcalc'])); }, applica: function (d) { st.dH = d.stato.dH; st.dS = d.stato.dS; st.T = d.stato.T; st.re = d.stato.re || null; upd(); }, vela: function (v) { st.vel = v; upd(); }, risultato: risultato });
 root.appendChild(dom.el); root.appendChild(pan); el.appendChild(root);
 function upd() {
  sH.set(st.dH); sS.set(st.dS); sT.set(st.T);
  var c = ctx(cv), W = cv._w, H = cv._h, x0 = 60, x1 = W - 20, Tm = 2000, vals = [dG(st.dH, st.dS, 0), dG(st.dH, st.dS, Tm)], Gm = Math.max(10, Math.abs(vals[0]), Math.abs(vals[1])) * 1.1, yz = H / 2;
  function X(T) { return x0 + T / Tm * (x1 - x0); } function Y(G) { return yz - G / Gm * (H / 2 - 15); }
  c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(60,207,142,.10)'; c.fillRect(x0, yz, x1 - x0, H / 2 - 5);
  c.strokeStyle = '#2a3358'; c.beginPath(); c.moveTo(x0, 10); c.lineTo(x0, H - 10); c.moveTo(x0, yz); c.lineTo(x1, yz); c.stroke();
  c.fillStyle = '#aab4d8'; c.font = '12px sans-serif'; c.fillText('ΔG (kJ)', 4, 14); c.fillText('T (K) → 2000', x1 - 80, yz - 6); c.fillText('spontanea', x0 + 6, H - 14); c.fillText('non spontanea', x0 + 6, 24);
  if (!st.vel) {
   c.strokeStyle = '#ffd24a'; c.lineWidth = 2; c.beginPath(); c.moveTo(X(0), Y(vals[0])); c.lineTo(X(Tm), Y(vals[1])); c.stroke(); c.lineWidth = 1;
   var Ti = tInversione(st.dH, st.dS); if (Ti && Ti > 0 && Ti < Tm) { c.fillStyle = '#e8ecf8'; c.beginPath(); c.arc(X(Ti), yz, 4, 0, 7); c.fill(); c.fillText('T inv = ' + fN(Ti) + ' K', X(Ti) + 6, yz + 16); }
   c.fillStyle = '#ff8fa8'; c.beginPath(); c.arc(X(st.T), Y(dG(st.dH, st.dS, st.T)), 5, 0, 7); c.fill();
  }
  cv.classList.toggle('veil', st.vel);
  var G = dG(st.dH, st.dS, st.T), Ti2 = tInversione(st.dH, st.dS), cs = caso(st.dH, st.dS);
  var testoCaso = { sempre: 'ΔH < 0, ΔS > 0: spontanea a ogni T', mai: 'ΔH > 0, ΔS < 0: mai spontanea', alta: 'ΔH > 0, ΔS > 0: spontanea sopra T inv', bassa: 'ΔH < 0, ΔS < 0: spontanea sotto T inv' }[cs];
  kv.innerHTML = kvHTML([['Reazione', st.re || 'personalizzata'], ['ΔG a ' + st.T + ' K', st.vel ? '?' : fN(G) + ' kJ → ' + (G < 0 ? 'spontanea' : G > 0 ? 'non spontanea' : 'equilibrio')],
   ['Caso', st.vel ? '?' : testoCaso], ['T di inversione', st.vel ? '?' : (Ti2 && Ti2 > 0 ? fN(Ti2) + ' K' : 'non esiste (segni discordi)')],
   ['ΔS ambiente a T', st.vel ? '?' : fN(-st.dH * 1000 / st.T) + ' J/K (= −ΔH/T); ΔS tot = ' + fN(st.dS - st.dH * 1000 / st.T) + ' J/K']]);
 }
 upd(); dom.nuova();
}

function toolPrimo(el, opts, risultato) {
 var st = { q: 5, w: -2, re: REAZIONI[1].nome, vel: false };
 var root = h('div', { class: 'b5' }); root.appendChild(h('style', { text: CSS }));
 var cv = tela(560, 220), kv = h('div', { class: 'kv' }), kv2 = h('div', { class: 'kv' }), selR = h('select');
 REAZIONI.forEach(function (r) { selR.appendChild(h('option', { value: r.nome, text: r.nome })); }); selR.value = st.re;
 var sQ = slider('q (kJ)', -10, 10, 0.5, st.q, function (v) { return (v > 0 ? '+' : '') + String(v).replace('-', '−').replace('.', ',') + ' kJ'; }, function (v) { st.q = v; upd(); });
 var sW = slider('w (kJ)', -10, 10, 0.5, st.w, function (v) { return (v > 0 ? '+' : '') + String(v).replace('-', '−').replace('.', ',') + ' kJ'; }, function (v) { st.w = v; upd(); });
 var p1 = h('div', { class: 'pan' }, [h('h3', { text: '5 · Primo principio: ΔU = q + w' }), h('div', { class: 'ctl' }, [].concat(sQ.row, sW.row)), cv, kv,
  h('div', { class: 'nt', text: 'Convenzione degli appunti: positivo ciò che ENTRA nel sistema. w = −P_est·ΔV: espansione → w < 0, compressione → w > 0.' })]);
 var p2 = h('div', { class: 'pan' }, [h('h3', { text: '6 · ΔH e ΔU di una reazione' }), selR, kv2, h('div', { class: 'nt', text: 'ΔH = ΔU + RTΔn_gas (gas ideali, T e P costanti): contano solo le moli di GAS. A volume costante (bomba calorimetrica) si misura q_V = ΔU.' })]);
 var dom = pannelloDomande({ genera: function () { return domanda(rnd(['segni', 'dhdu', 'hess'])); }, applica: function (d) { if (d.stato.re) { st.re = d.stato.re; selR.value = st.re; } upd(); }, vela: function (v) { st.vel = v; upd(); }, risultato: risultato });
 root.appendChild(dom.el); root.appendChild(h('div', { class: 'grid' }, [p1, p2])); el.appendChild(root);
 selR.addEventListener('change', function () { st.re = selR.value; upd(); });
 function freccia(c, x, y, dy, col, lab) { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + dy); c.stroke(); c.beginPath(); c.moveTo(x - 7, y + dy - 8 * Math.sign(dy)); c.lineTo(x + 7, y + dy - 8 * Math.sign(dy)); c.lineTo(x, y + dy); c.fill(); c.lineWidth = 1; c.fillText(lab, x + 10, y + dy / 2); }
 function upd() {
  sQ.set(st.q); sW.set(st.w);
  var c = ctx(cv), W = cv._w, H = cv._h, du = dU(st.q, st.w); c.clearRect(0, 0, W, H); c.font = '13px sans-serif';
  c.strokeStyle = '#9fb4ff'; c.lineWidth = 2; c.strokeRect(200, 70, 160, 110); c.lineWidth = 1; c.fillStyle = '#9fb4ff'; c.fillText('sistema', 255, 130);
  var ph = 70 - st.w * 3; c.fillStyle = '#3a5cff'; c.fillRect(200, ph - 8 + 0, 160, 8);
  if (st.q) freccia(c, 120, st.q > 0 ? 90 : 160, st.q > 0 ? 60 : -60, '#ff8fa8', 'q ' + (st.q > 0 ? 'entra' : 'esce'));
  if (st.w) freccia(c, 440, st.w > 0 ? 20 : 60, st.w > 0 ? 40 : -40, '#4ad2ff', 'w ' + (st.w > 0 ? 'sul sistema' : 'del sistema'));
  c.fillStyle = '#e8ecf8'; c.fillText(st.vel ? 'ΔU = ?' : 'ΔU = ' + fN(du, 3) + ' kJ', 230, 205);
  kv.innerHTML = kvHTML([['ΔU = q + w', st.vel ? '?' : (st.q >= 0 ? '+' : '') + st.q + ' + (' + st.w + ') = ' + fN(du, 3) + ' kJ'], ['Volume', st.w > 0 ? 'diminuisce (compressione)' : st.w < 0 ? 'aumenta (espansione)' : 'costante']]);
  var r = REAZIONI.filter(function (x) { return x.nome === st.re; })[0], du2 = r.dH - r.dng * RJ * 298.15 / 1000;
  kv2.innerHTML = kvHTML([['ΔH (25 °C)', fN(r.dH, 5) + ' kJ'], ['Δn_gas', fN(r.dng, 2)], ['ΔU = ΔH − RTΔn', st.vel ? '?' : fN(du2, 6) + ' kJ'], ['Lavoro a P costante', st.vel ? '?' : 'w = −RTΔn = ' + fN(-r.dng * RJ * 298.15 / 1000, 3) + ' kJ'], ['Fonte', r.fonte]]);
  kv.classList.toggle('veil', st.vel); kv2.classList.toggle('veil', st.vel);
 }
 upd(); dom.nuova();
}

var TOOLS = [
 { id: 'colligative', title: 'Proprietà colligative (becher)', units: ['d14-5', 'd14-6', 'd14-7', 'd14-4', 'd14-1'] },
 { id: 'raoult', title: 'Raoult e distillazione', units: ['d14-2', 'd14-3'] },
 { id: 'gibbs', title: 'ΔG = ΔH − TΔS', units: ['d16-5', 'd16-7', 'd16-6', 'd16-2'] },
 { id: 'primo', title: 'Primo principio, ΔH e ΔU, Hess', units: ['d15-4', 'd15-2', 'd15-6', 'd15-8', 'd15-5'] },
 { id: 'compito', title: 'Compito con correzione (problemi P5.x)', units: ['d15-7', 'd15-8', 'd14-2', 'd15-6', 'd14-5', 'd14-7', 'd14-6', 'd16-5', 'd16-4', 'd14-4'] }
];
function mount(el, opts) {
 opts = opts || {}; el.innerHTML = '';
 var n = 0, tool = opts.tool, prob = null, P = g.ProblemiB5 || [];
 P.forEach(function (p) { if (p.tool === tool) { prob = p.tool; tool = 'compito'; } });
 var mappa = { colcong: 'colligative', colvh: 'colligative', colosm: 'colligative', raoultq: 'raoult', gcasi: 'gibbs', gcalc: 'gibbs', segni: 'primo', dhdu: 'primo', hess: 'primo' };
 if (mappa[tool]) tool = mappa[tool];
 if (!TOOLS.some(function (t) { return t.id === tool; })) tool = 'colligative';
 var tabs = h('div', { class: 'tabs' }), area = h('div');
 el.appendChild(h('div', { class: 'b5' }, [h('style', { text: CSS }), tabs, area]));
 function risultato(tipo, ok) { if (typeof opts.onResult === 'function') opts.onResult('atlas-b5-' + tipo + '-' + (++n), ok); }
 function apri(id) {
  area.innerHTML = '';
  Array.prototype.forEach.call(tabs.children, function (b) { b.classList.toggle('on', b.getAttribute('data-t') === id); });
  if (id === 'colligative') toolColligative(area, opts, risultato); else if (id === 'raoult') toolRaoult(area, opts, risultato); else if (id === 'gibbs') toolGibbs(area, opts, risultato); else if (id === 'primo') toolPrimo(area, opts, risultato);
  else if (g.CompitoChimica) g.CompitoChimica.mount(area, P, { onResult: opts.onResult, problema: prob }, 'atlas-b5', 'b5');
  else area.appendChild(h('div', { class: 'nt', text: 'Manca il motore del compito (materie/chimica/b4/compito.js).' }));
 }
 TOOLS.forEach(function (t) { tabs.appendChild(h('button', { class: 'eb', 'data-t': t.id, text: t.title, onclick: function () { apri(t.id); } })); });
 apri(tool);
}
g.AtlasB5 = {
 version: '1.0',
 tools: TOOLS.concat(QTYPES.map(function (q) { return { id: q.id, title: q.title, units: q.units, nascosto: true }; }))
  .concat((g.ProblemiB5 || []).map(function (p) { return { id: p.tool, title: 'Problema ' + p.id, units: [p.u], nascosto: true }; })),
 mount: mount,
 _core: { SOLUTI: SOLUTI, solBy: solBy, vantHoff: vantHoff, colligative: colligative, raoult: raoult, rugiada: rugiada, distilla: distilla, dG: dG, tInversione: tInversione, caso: caso,
  spontaneaA: spontaneaA, dU: dU, dHdaDU: dHdaDU, REAZIONI: REAZIONI, domanda: domanda, QTYPES: QTYPES }
};
})(typeof window !== 'undefined' ? window : globalThis);
