/* Atlante visivo · Chimica, Blocco 2 · Tappa 1: forma delle molecole (VSEPR 3D).
 * Codice originale (ispirato all'idea di PhET "Molecule Shapes", nessun codice riusato).
 * MODELLO: atomo centrale + 2..6 domini elettronici. Un legame multiplo conta come UN dominio.
 * Posizioni IDEALI: lineare 180°, trigonale planare 120°, tetraedrica 109,47°, bipiramidale trigonale 90/120/180°,
 * ottaedrica 90/180°. Doppietti (LP): nella bipiramidale in posizione equatoriale; nell'ottaedrica il secondo è trans al primo.
 * Nomi delle forme come nelle slide della dispensa 5 (angolare, piramidale trigonale, altalena, a T, piramidale a base quadrata, planare quadrata).
 * LP sull'atomo centrale CALCOLATI dal conteggio degli elettroni (Lewis): e_LP centrale = e_valenza totali − 2·Σ(ordini di legame)
 *   − Σ(elettroni dei doppietti dei terminali, che completano l'ottetto; H il duetto). Struttura scelta: cariche formali minime (regola del corso).
 * Polarità: somma vettoriale dei dipoli di legame (modulo ∝ ΔEN di Pauling, CRC Handbook), i doppietti non contribuiscono;
 *   |somma| < 1e-6 → apolare. Per gli ioni la polarità non si valuta.
 * API: window.AtlasB2 = {version, tools, mount(el, opts), _core}; opts.onResult("atlas-b2-vsepr-<n>", ok). */
(function (g) {
'use strict';
function scritte(cv) { var x = cv.getContext('2d'); return g.DISEGNI && DISEGNI.scritte ? DISEGNI.scritte(cv, x) : x; }
var S3 = Math.sqrt(3), TET = Math.acos(-1 / 3);
function nrm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function angDeg(a, b) { return Math.acos(Math.max(-1, Math.min(1, dot(nrm(a), nrm(b))))) * 180 / Math.PI; }

/* posizioni ideali (y verticale). L'ORDINE conta: i doppietti occupano le prime posizioni della lista. */
var POS = {
 2: [[1, 0, 0], [-1, 0, 0]],
 3: [[0, 1, 0], [S3 / 2, -0.5, 0], [-S3 / 2, -0.5, 0]],
 4: [[0, 1, 0]].concat([0, 1, 2].map(function (k) { var f = 2 * Math.PI * k / 3 + Math.PI / 2; return [Math.sin(TET) * Math.cos(f), Math.cos(TET), Math.sin(TET) * Math.sin(f)]; })),
 5: [[1, 0, 0], [-0.5, 0, S3 / 2], [-0.5, 0, -S3 / 2], [0, 1, 0], [0, -1, 0]],      // prima le 3 equatoriali, poi le 2 assiali
 6: [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]]           // il secondo LP va trans al primo
};
var GEO_E = { 2: 'lineare', 3: 'trigonale planare', 4: 'tetraedrica', 5: 'bipiramidale trigonale', 6: 'ottaedrica' };
var HYB = { 2: 'sp', 3: 'sp²', 4: 'sp³', 5: 'sp³d', 6: 'sp³d²' };
var GEO_M = {
 '2,0': 'lineare', '3,0': 'trigonale planare', '2,1': 'angolata', '4,0': 'tetraedrica', '3,1': 'piramidale trigonale', '2,2': 'angolata',
 '5,0': 'bipiramidale trigonale', '4,1': 'ad altalena (see-saw)', '3,2': 'a T', '2,3': 'lineare',
 '6,0': 'ottaedrica', '5,1': 'piramidale a base quadrata', '4,2': 'planare quadrata'
};
var ANG = { // angoli ideali e tendenze, come nelle slide (dispensa 5, slide 41–50)
 '2,0': '180°', '3,0': '120°', '2,1': '< 120°', '4,0': '109,5°', '3,1': '< 109,5°', '2,2': '<< 109,5°',
 '5,0': '90° e 120° (e 180° tra gli assiali)', '4,1': '< 120° e < 90°', '3,2': '< 90°', '2,3': '180°',
 '6,0': '90° (e 180°)', '5,1': '< 90°', '4,2': '90°'
};
function supported(nb, nl) { return !!GEO_M[nb + ',' + nl]; }
function info(nb, nl) {
 var k = nb + ',' + nl, sn = nb + nl;
 if (!GEO_M[k]) return null;
 return { sn: sn, ax: 'AX' + (nb > 1 ? nb : '') + (nl ? 'E' + (nl > 1 ? nl : '') : ''), geoE: GEO_E[sn], geoM: GEO_M[k], hyb: HYB[sn], ang: ANG[k] };
}
/* posizioni dei domini: restituisce {lp:[vettori], b:[vettori]} */
function positions(nb, nl) { var p = POS[nb + nl]; return { lp: p.slice(0, nl), b: p.slice(nl, nl + nb) }; }

/* elementi: valenza (gruppo principale), EN di Pauling (CRC Handbook), colore */
var EL = {
 H: [1, 2.20, '#f2f2f2'], Be: [2, 1.57, '#c2ff00'], B: [3, 2.04, '#ffb5b5'], C: [4, 2.55, '#555b66'], N: [5, 3.04, '#3050f8'], O: [6, 3.44, '#ff0d0d'],
 F: [7, 3.98, '#90e050'], P: [5, 2.19, '#ff8000'], S: [6, 2.58, '#ffff30'], Cl: [7, 3.16, '#1ff01f'], Br: [7, 2.96, '#a62929'], I: [7, 2.66, '#940094'], Xe: [8, 2.60, '#429eb0']
};
/* molecole e ioni: [nome, centrale, carica, terminali [[el, ordine]], LP attesi (tabella), note]
 * Struttura con cariche formali minime (regola del corso, dispensa 5 slide 23–29). */
var MOL = [
 ['H₂O', 'O', 0, [['H', 1], ['H', 1]], 2, ''],
 ['H₂S', 'S', 0, [['H', 1], ['H', 1]], 2, ''],
 ['NH₃', 'N', 0, [['H', 1], ['H', 1], ['H', 1]], 1, ''],
 ['CH₄', 'C', 0, [['H', 1], ['H', 1], ['H', 1], ['H', 1]], 0, ''],
 ['CO₂', 'C', 0, [['O', 2], ['O', 2]], 0, ''],
 ['SO₂', 'S', 0, [['O', 2], ['O', 2]], 1, 'risonanza: con l\'ottetto su S servono due strutture limite O=S–O (FC +1 su S); con le FC minime si scrive O=S=O (guscio espanso)'],
 ['SO₃', 'S', 0, [['O', 2], ['O', 2], ['O', 2]], 0, 'risonanza: con l\'ottetto su S tre strutture limite (FC +2 su S); con le FC minime tre S=O (guscio espanso)'],
 ['O₃', 'O', 0, [['O', 2], ['O', 1]], 1, 'risonanza: due strutture limite equivalenti, la reale è l\'ibrido (legami uguali, 1,28 Å). È debolmente polare (circa 0,5 D) anche se gli atomi sono uguali: il centrale porta carica formale +1 e la forma è angolata; qui la sola ΔEN non basta', true],
 ['NO₂⁻', 'N', -1, [['O', 2], ['O', 1]], 1, 'risonanza: due strutture limite, ordine di legame medio 3/2'],
 ['NO₃⁻', 'N', -1, [['O', 2], ['O', 1], ['O', 1]], 0, 'risonanza: tre strutture limite, ordine di legame medio 4/3'],
 ['CO₃²⁻', 'C', -2, [['O', 2], ['O', 1], ['O', 1]], 0, 'risonanza: tre strutture limite, ordine di legame medio 4/3'],
 ['NH₄⁺', 'N', 1, [['H', 1], ['H', 1], ['H', 1], ['H', 1]], 0, ''],
 ['H₃O⁺', 'O', 1, [['H', 1], ['H', 1], ['H', 1]], 1, ''],
 ['BF₃', 'B', 0, [['F', 1], ['F', 1], ['F', 1]], 0, 'ottetto incompleto su B: la struttura con FC tutte 0 prevale sull\'ottetto'],
 ['BH₃', 'B', 0, [['H', 1], ['H', 1], ['H', 1]], 0, 'ottetto incompleto su B'],
 ['BeCl₂', 'Be', 0, [['Cl', 1], ['Cl', 1]], 0, 'ottetto incompleto su Be'],
 ['CCl₄', 'C', 0, [['Cl', 1], ['Cl', 1], ['Cl', 1], ['Cl', 1]], 0, ''],
 ['CF₄', 'C', 0, [['F', 1], ['F', 1], ['F', 1], ['F', 1]], 0, ''],
 ['CHCl₃', 'C', 0, [['H', 1], ['Cl', 1], ['Cl', 1], ['Cl', 1]], 0, ''],
 ['CH₂Cl₂', 'C', 0, [['H', 1], ['H', 1], ['Cl', 1], ['Cl', 1]], 0, ''],
 ['PCl₃', 'P', 0, [['Cl', 1], ['Cl', 1], ['Cl', 1]], 1, ''],
 ['PCl₅', 'P', 0, [['Cl', 1], ['Cl', 1], ['Cl', 1], ['Cl', 1], ['Cl', 1]], 0, 'guscio espanso (10 elettroni attorno a P)'],
 ['SF₄', 'S', 0, [['F', 1], ['F', 1], ['F', 1], ['F', 1]], 1, 'guscio espanso'],
 ['SF₆', 'S', 0, [['F', 1], ['F', 1], ['F', 1], ['F', 1], ['F', 1], ['F', 1]], 0, 'guscio espanso'],
 ['ClF₃', 'Cl', 0, [['F', 1], ['F', 1], ['F', 1]], 2, 'guscio espanso'],
 ['XeF₂', 'Xe', 0, [['F', 1], ['F', 1]], 3, 'guscio espanso'],
 ['XeF₄', 'Xe', 0, [['F', 1], ['F', 1], ['F', 1], ['F', 1]], 2, 'guscio espanso'],
 ['XeO₃', 'Xe', 0, [['O', 2], ['O', 2], ['O', 2]], 1, 'guscio espanso (struttura a FC minime)'],
 ['BrF₅', 'Br', 0, [['F', 1], ['F', 1], ['F', 1], ['F', 1], ['F', 1]], 1, 'guscio espanso'],
 ['ICl₄⁻', 'I', -1, [['Cl', 1], ['Cl', 1], ['Cl', 1], ['Cl', 1]], 2, 'guscio espanso'],
 ['I₃⁻', 'I', -1, [['I', 1], ['I', 1]], 3, 'guscio espanso (slide 29)'],
 ['HCN', 'C', 0, [['H', 1], ['N', 3]], 0, ''],
 ['CH₂O', 'C', 0, [['H', 1], ['H', 1], ['O', 2]], 0, ''],
 ['SOCl₂', 'S', 0, [['O', 2], ['Cl', 1], ['Cl', 1]], 1, 'guscio espanso: S=O con tutte le FC 0 è più stabile (slide 24)']
];
function molByName(n) { return MOL.filter(function (m) { return m[0] === n; })[0]; }
/* elettroni di non legame sul centrale, dal conteggio di Lewis (indipendente dalla colonna "LP attesi") */
function lewis(m) {
 var c = m[1], q = m[2], T = m[3], ve = EL[c][0] - q, sbo = 0, eTerm = 0, i, fcT = [];
 T.forEach(function (t) { ve += EL[t[0]][0]; sbo += t[1]; eTerm += t[0] === 'H' ? 0 : 8 - 2 * t[1]; });
 var eC = ve - 2 * sbo - eTerm;
 for (i = 0; i < T.length; i++) fcT.push(EL[T[i][0]][0] - (T[i][0] === 'H' ? 0 : 8 - 2 * T[i][1]) - T[i][1]);
 var fcC = EL[c][0] - eC - sbo;
 return { ve: ve, lp: eC / 2, fcC: fcC, fcT: fcT, elettroniCentrale: eC + 2 * sbo };
}
/* dipolo risultante (unità: ΔEN); terminali nell'ordine delle posizioni di legame */
function dipolo(m) {
 var L = lewis(m), p = positions(m[3].length, L.lp).b, s = [0, 0, 0];
 m[3].forEach(function (t, i) { var d = EL[t[0]][1] - EL[m[1]][1]; s[0] += d * p[i][0]; s[1] += d * p[i][1]; s[2] += d * p[i][2]; });
 return s;
}
/* m[6] = eccezione dichiarata in tabella (O₃: polare per la distribuzione di carica, non per ΔEN) */
function polare(m) { if (m[6] !== undefined) return m[6]; var s = dipolo(m); return Math.hypot(s[0], s[1], s[2]) > 1e-6; }
function descr(m) { var L = lewis(m); return info(m[3].length, L.lp); }

/* ---------- esercizi (verdetti calcolati) ---------- */
var GEO_ALL = ['lineare', 'angolata', 'trigonale planare', 'piramidale trigonale', 'tetraedrica', 'ad altalena (see-saw)', 'a T', 'bipiramidale trigonale', 'planare quadrata', 'piramidale a base quadrata', 'ottaedrica'];
function shuffle(a, rng) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function genEsercizio(tipo, rng) {
 rng = rng || Math.random;
 var pool = tipo === 'polare' ? MOL.filter(function (m) { return m[2] === 0; }) : MOL, m = pool[Math.floor(rng() * pool.length)], d = descr(m), L = lewis(m);
 if (tipo === 'geometria') {
  var opz = [d.geoM], altri = shuffle(GEO_ALL.filter(function (x) { return x !== d.geoM; }), rng);
  // distrattore tipico: la geometria elettronica, se diversa
  if (d.geoE !== d.geoM && GEO_ALL.indexOf(d.geoE) >= 0) opz.push(d.geoE);
  altri.forEach(function (x) { if (opz.length < 4 && opz.indexOf(x) < 0) opz.push(x); });
  return { tipo: tipo, mol: m[0], testo: 'Qual è la geometria molecolare di ' + m[0] + '?', opz: shuffle(opz, rng), ok: d.geoM, spiega: d.ax + ': ' + (L.lp ? L.lp + ' doppiett' + (L.lp > 1 ? 'i' : 'o') + ' sul centrale, ' : '') + 'domini ' + d.geoE + ', forma ' + d.geoM + '.' };
 }
 if (tipo === 'lp') return { tipo: tipo, mol: m[0], testo: 'Quanti doppietti di non legame ha l\'atomo centrale (' + m[1] + ') in ' + m[0] + '?', opz: ['0', '1', '2', '3'], ok: String(L.lp), spiega: 'Elettroni di valenza ' + L.ve + '; legami e doppietti dei terminali li usano tutti tranne ' + 2 * L.lp + ' → ' + L.lp + ' doppietti sul centrale (' + d.ax + ').' };
 if (tipo === 'polare') { var p = polare(m); return { tipo: tipo, mol: m[0], testo: m[0] + ' è polare?', opz: ['sì', 'no'], ok: p ? 'sì' : 'no', spiega: (p ? 'Polare: ' : 'Apolare: ') + 'forma ' + d.geoM + (m[6] !== undefined ? '. ' + m[5] + '.' : p ? ', i dipoli di legame non si annullano.' : (m[3].every(function (t) { return t[0] === m[1]; }) ? ', legami apolari.' : ', i dipoli di legame si annullano per simmetria.')) }; }
 // costruisci
 return { tipo: 'costruisci', mol: m[0], testo: 'Costruisci ' + m[0] + ' (atomo centrale ' + m[1] + '): aggiungi legami (con l\'ordine giusto) e doppietti, poi premi Verifica.', target: m };
}
/* verifica di una costruzione: legami come lista di ordini, nl doppietti */
function verificaCostruzione(m, ordini, nl) {
 var L = lewis(m), att = m[3].map(function (t) { return t[1]; }).sort(), dat = ordini.slice().sort(), err = [];
 if (dat.length !== att.length) err.push('domini di legame: ne servono ' + att.length + ', ne hai ' + dat.length);
 else if (att.join() !== dat.join()) err.push('ordine dei legami: servono ' + att.map(function (x) { return ['', 'singolo', 'doppio', 'triplo'][x]; }).join(', '));
 if (nl !== L.lp) err.push('doppietti sul centrale: ne servono ' + (nl > L.lp ? 'meno' : 'di più'));
 return { ok: !err.length, err: err };
}

/* ---------- interfaccia ---------- */
function h(tag, attrs, kids) {
 var e = document.createElement(tag), k;
 for (k in attrs || {}) { if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k.slice(0, 2) === 'on') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); }
 (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
 return e;
}
var CSS = '.vs{color:var(--tx)}.vs .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));gap:14px}' +
 '.vs .pan{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:14px}.vs h3{color:var(--hd,#9fb4ff);font-size:15px;margin:0 0 8px}' +
 '.vs canvas{background:#0b1020;border-radius:10px;width:100%;display:block;touch-action:none;cursor:grab}.vs .nt{font-size:13px;color:var(--mu);line-height:1.45;margin:6px 0 0}' +
 '.vs .eb{background:#222b4d;color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:7px 12px;margin:2px;cursor:pointer;font:inherit;font-size:14px}.vs .eb:hover{border-color:var(--hd,#9fb4ff)}' +
 '.vs .eb.on{background:#ff9a3c;color:#111;border-color:#ff9a3c}.vs .eb.pr{background:var(--ac);border-color:var(--ac);color:#fff}.vs .eb.lp{border-color:#c084fc}' +
 '.vs .kv{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;font-size:15px}.vs .kv b{color:var(--mu);font-weight:600}.vs .big{font-size:26px;font-weight:800}' +
 '.vs select{font:inherit;padding:6px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd)}.vs .qbox{background:#0f1730;border:1px solid var(--bd);border-radius:12px;padding:12px;margin-top:8px}' +
 '.vs .fbk{font-weight:700;margin:8px 0 4px}.vs .fbk.si{color:var(--ok)}.vs .fbk.no{color:var(--rv)}.vs .veil{filter:blur(7px);pointer-events:none;user-select:none}';

function toolVsepr(el, opts) {
 var st = { centro: 'C', carica: 0, dom: [], solo: false, dip: true, mol: null, ex: null, risp: null, n: 0, punti: { ok: 0, tot: 0 }, nuovoEl: 'H', prev: true, svel: true };
 var ang = { ry: 0.5, rx: 0.25, auto: true };
 var root = h('div', { class: 'vs' }); root.appendChild(h('style', { text: CSS }));
 var cv = h('canvas', { width: 620, height: 520 });
 var sel = h('select', { onchange: function () { if (sel.value) carica(molByName(sel.value)); else libero(); } }, [h('option', { value: '', text: 'Costruttore libero' })].concat(MOL.map(function (m) { return h('option', { value: m[0], text: m[0] }); })));
 var elSel = h('select', { onchange: function () { st.nuovoEl = elSel.value; } }, Object.keys(EL).filter(function (e) { return e !== 'Xe'; }).map(function (e) { return h('option', { value: e, text: e }); }));
 var kv = h('div', { class: 'kv' }), note = h('div', { class: 'nt' }), titolo = h('div', { class: 'big' });
 var bSolo = h('button', { class: 'eb', onclick: function () { st.solo = !st.solo; upd(); } });
 var bDip = h('button', { class: 'eb', onclick: function () { st.dip = !st.dip; upd(); } });
 var ctr = h('div', {}, [
  h('button', { class: 'eb', text: '+ legame singolo', onclick: function () { add('b', 1); } }), h('button', { class: 'eb', text: '+ doppio', onclick: function () { add('b', 2); } }),
  h('button', { class: 'eb', text: '+ triplo', onclick: function () { add('b', 3); } }), h('button', { class: 'eb lp', text: '+ doppietto (LP)', onclick: function () { add('lp'); } }),
  h('button', { class: 'eb', text: '− togli ultimo', onclick: function () { st.dom.pop(); st.mol = null; sel.value = ''; layout(); upd(); } }),
  h('span', { class: 'nt', text: ' atomo terminale: ' }), elSel]);
 var qbox = h('div', { class: 'qbox' }), msg = h('div', { class: 'nt', style: 'color:var(--rv)' });
 var left = h('div', { class: 'pan' }, [h('h3', { text: 'Forma delle molecole (VSEPR) · trascina per ruotare' }), h('div', {}, [sel, bSolo, bDip]), cv, ctr, msg,
  h('p', { class: 'nt', html: 'Le sferette sono gli atomi; i <b style="color:#c084fc">lobi viola con due punti</b> sono i doppietti di non legame (LP). Un legame doppio o triplo conta come <b>un solo</b> dominio. Posizioni ideali: con i doppietti gli angoli reali si stringono.' })]);
 var datiBox = h('div', {}, [kv, note]);
 var right = h('div', { class: 'pan' }, [titolo, datiBox, h('h3', { text: '★ Esercizi · prevedi e verifica', style: 'margin-top:14px' }),
  h('div', {}, ['geometria', 'lp', 'polare', 'costruisci'].map(function (t) { return h('button', { class: 'eb', text: { geometria: 'Geometria', lp: 'Doppietti', polare: 'Polare?', costruisci: 'Costruisci' }[t], onclick: function () { nuovo(t); } }); })), qbox]);
 root.appendChild(h('div', { class: 'grid' }, [left, right])); el.appendChild(root);

 function add(tipo, ordine) {
  var nb = st.dom.filter(function (d) { return d.t === 'b'; }).length + (tipo === 'b' ? 1 : 0), nl = st.dom.length + 1 - nb;
  if (nb + nl > 6) { msg.textContent = 'Al massimo 6 domini attorno all\'atomo centrale.'; return; }
  msg.textContent = '';
  var nd = { t: tipo, o: ordine || 0, el: st.nuovoEl, p: [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5] };
  st.dom.push(nd); if (!st.ex || st.ex.tipo !== 'costruisci') { st.mol = null; sel.value = ''; }
  layout(); upd();
 }
 function counts() { var nb = st.dom.filter(function (d) { return d.t === 'b'; }).length; return { nb: nb, nl: st.dom.length - nb }; }
 /* assegna a ogni dominio la posizione ideale di destinazione (LP nelle prime posizioni) */
 function layout() {
  var c = counts(), n = st.dom.length; if (n < 2) { st.dom.forEach(function (d) { d.target = [0, 1, 0]; }); return; }
  if (!supported(c.nb, c.nl)) { msg.textContent = c.nb < 2 ? 'Servono almeno 2 legami per parlare di forma.' : 'Combinazione non trattata (più di 3 doppietti o troppi domini).'; return; }
  var P = positions(c.nb, c.nl), il = 0, ib = 0;
  st.dom.forEach(function (d) { d.target = d.t === 'lp' ? P.lp[il++] : P.b[ib++]; });
 }
 function libero() { st.mol = null; st.centro = 'C'; st.carica = 0; st.dom = []; add('b', 1); add('b', 1); }
 function carica(m, nascondi) {
  var L = lewis(m), i; st.mol = m; st.centro = m[1]; st.carica = m[2]; st.dom = [];
  for (i = 0; i < L.lp; i++) st.dom.push({ t: 'lp', o: 0, p: [Math.random() - 0.5, Math.random(), Math.random() - 0.5] });
  m[3].forEach(function (t) { st.dom.push({ t: 'b', o: t[1], el: t[0], p: [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5] }); });
  if (!nascondi) sel.value = m[0];
  msg.textContent = ''; layout(); upd();
 }
 function upd() {
  bSolo.textContent = st.solo ? 'Mostra anche i doppietti' : 'Mostra solo gli atomi'; bSolo.classList.toggle('on', st.solo);
  bDip.textContent = st.dip ? 'Dipoli: sì' : 'Dipoli: no'; bDip.classList.toggle('on', st.dip);
  var c = counts(), I = supported(c.nb, c.nl) && c.nb >= 2 ? info(c.nb, c.nl) : null, m = st.mol;
  titolo.textContent = m ? m[0] : 'Atomo centrale ' + st.centro;
  var r = [['Domini di legame', c.nb], ['Doppietti (non legame)', c.nl], ['Domini totali (numero sterico)', c.nb + c.nl]];
  if (I) r = r.concat([['Notazione', I.ax], ['Geometria dei domini', I.geoE], ['Geometria molecolare', '<b style="color:var(--tx)">' + I.geoM + '</b>'], ['Angoli', I.ang], ['Ibridazione prevista', I.hyb]]);
  if (m) {
   var L = lewis(m), pol = m[2] ? 'ione: non si valuta' : (polare(m) ? 'polare' : 'apolare');
   r.push(['Elettroni di valenza', L.ve], ['Carica formale del centrale', (L.fcC > 0 ? '+' : '') + String(L.fcC).replace('-', '−')], ['Elettroni attorno al centrale', L.elettroniCentrale + (L.elettroniCentrale > 8 ? ' (guscio espanso)' : L.elettroniCentrale < 8 ? ' (ottetto incompleto)' : '')], ['Polarità', pol]);
   note.textContent = m[5] ? 'Nota: ' + m[5] + '.' : '';
  } else note.textContent = 'Scegli una molecola dal menu oppure costruiscine una: aggiungi legami e doppietti e guarda come cambia la forma.';
  kv.innerHTML = r.map(function (x) { return '<b>' + x[0] + '</b><span>' + x[1] + '</span>'; }).join('');
  var vel = st.ex && st.risp === null && st.ex.tipo !== 'costruisci';
  datiBox.classList.toggle('veil', !!vel);
  drawQ();
 }
 /* esercizi */
 function nuovo(t) {
  st.ex = genEsercizio(t); st.risp = null;
  if (t === 'costruisci') { st.mol = null; sel.value = ''; st.centro = st.ex.target[1]; st.carica = st.ex.target[2]; st.dom = []; msg.textContent = ''; layout(); }
  else carica(molByName(st.ex.mol), false);
  upd();
 }
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b2-vsepr-' + (++st.n), ok); }
 function drawQ() {
  qbox.innerHTML = ''; var e = st.ex;
  if (!e) { qbox.appendChild(h('div', { class: 'nt', text: 'Scegli un tipo di esercizio. Nelle domande i dati del pannello restano coperti finché non rispondi.' })); return; }
  qbox.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px', text: e.testo }));
  if (e.tipo === 'costruisci') {
   qbox.appendChild(h('button', { class: 'eb pr', text: 'Verifica', onclick: function () {
    if (st.risp !== null) return;
    var c = counts(), v = verificaCostruzione(e.target, st.dom.filter(function (d) { return d.t === 'b'; }).map(function (d) { return d.o; }), c.nl);
    st.risp = v; esito(v.ok); drawQ();
   } }));
   qbox.appendChild(h('button', { class: 'eb', text: 'Mostra soluzione', onclick: function () { if (st.risp === null) { st.risp = { ok: false, err: ['soluzione mostrata'] }; esito(false); } carica(e.target); } }));
   if (st.risp !== null) qbox.appendChild(h('div', { class: 'fbk ' + (st.risp.ok ? 'si' : 'no'), text: st.risp.ok ? '✅ Corretto: ' + descr(e.target).ax + ', ' + descr(e.target).geoM : '❌ Da sistemare: ' + st.risp.err.join('; ') }));
  } else {
   e.opz.forEach(function (o) {
    var b = h('button', { class: 'eb', text: o, onclick: function () { if (st.risp !== null) return; st.risp = o; esito(o === e.ok); upd(); } });
    if (st.risp !== null) { if (o === e.ok) b.style.cssText = 'background:var(--ok);color:#06281a;border-color:var(--ok)'; else if (o === st.risp) b.style.cssText = 'background:var(--rv);color:#2b1400;border-color:var(--rv)'; }
    qbox.appendChild(b);
   });
   if (st.risp !== null) { qbox.appendChild(h('div', { class: 'fbk ' + (st.risp === e.ok ? 'si' : 'no'), text: st.risp === e.ok ? '✅ Giusto' : '❌ No: ' + e.ok })); qbox.appendChild(h('div', { class: 'nt', text: e.spiega })); }
  }
  qbox.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb pr', text: 'Altro esercizio', onclick: function () { nuovo(e.tipo); } }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Sessione: ' + st.punti.ok + '/' + st.punti.tot : '' })]));
 }

 /* disegno 3D */
 function step() { // avvicina i domini alle posizioni ideali
  st.dom.forEach(function (d) { if (!d.target) return; var k = 0.12; d.p = nrm([d.p[0] + (d.target[0] - d.p[0]) * k, d.p[1] + (d.target[1] - d.p[1]) * k, d.p[2] + (d.target[2] - d.p[2]) * k]); });
 }
 function draw() {
  var g2 = scritte(cv), W = 620, H = 520, cx = W / 2, cy = H / 2 - 10, R = 150; g2.clearRect(0, 0, W, H);
  if (ang.auto) ang.ry += 0.006;
  var cyy = Math.cos(ang.ry), syy = Math.sin(ang.ry), cxx = Math.cos(ang.rx), sxx = Math.sin(ang.rx);
  function pr(v, s) { s = s || 1; var x = v[0] * s, y = v[1] * s, z = v[2] * s, X = x * cyy + z * syy, Z = -x * syy + z * cyy, Y = y * cxx - Z * sxx; Z = y * sxx + Z * cxx; var f = 1 / (1 - Z * 0.18); return [cx + X * R * f, cy - Y * R * f, Z, f]; }
  function ball(p, r, col) { var gr = g2.createRadialGradient(p[0] - r * 0.35, p[1] - r * 0.35, r * 0.1, p[0], p[1], r); gr.addColorStop(0, '#fff'); gr.addColorStop(0.25, col); gr.addColorStop(1, shade(col)); g2.fillStyle = gr; g2.beginPath(); g2.arc(p[0], p[1], r, 0, 7); g2.fill(); }
  var items = [], c0 = pr([0, 0, 0]);
  st.dom.forEach(function (d) {
   var e = pr(d.p, 1);
   if (d.t === 'lp') { if (!st.solo) items.push({ z: e[2] * 0.6, f: function () { lobe(d.p); } }); return; }
   items.push({ z: e[2] * 0.5, f: function () { bond(c0, e, d.o); } });
   items.push({ z: e[2], f: function () { ball(e, (d.el === 'H' ? 17 : 24) * e[3], EL[d.el] ? EL[d.el][2] : '#999'); label(e, d.el); } });
  });
  items.push({ z: 0, f: function () { ball(c0, 32, EL[st.centro] ? EL[st.centro][2] : '#888'); label(c0, st.centro); } });
  items.sort(function (a, b) { return a.z - b.z; }).forEach(function (it) { it.f(); });
  if (st.dip && st.mol && !st.mol[2] && st.dom.length) { // freccia del dipolo risultante (verso il polo negativo)
   var s = [0, 0, 0]; st.dom.forEach(function (d) { if (d.t !== 'b') return; var dd = EL[d.el][1] - EL[st.centro][1]; s[0] += dd * d.p[0]; s[1] += dd * d.p[1]; s[2] += dd * d.p[2]; });
   var mag = Math.hypot(s[0], s[1], s[2]);
   if (st.mol[6] !== undefined) { g2.fillStyle = '#9fb4ff'; g2.font = '16px sans-serif'; g2.fillText('caso speciale: vedi la nota (polarità non dovuta alla ΔEN)', 12, H - 12); }
   else if (mag > 1e-3) { var a = pr([0, 0, 0]), b = pr(nrm(s), 1.45); arrow(a, b, '#ffd24a'); g2.fillStyle = '#ffd24a'; g2.font = '16px sans-serif'; g2.lineWidth = 4; g2.lineJoin = 'round'; g2.strokeStyle = '#0b1020'; g2.strokeText('dipolo', b[0] + 10, b[1]); g2.fillText('dipolo', b[0] + 10, b[1]); }
   else { g2.fillStyle = '#9fb4ff'; g2.font = '16px sans-serif'; g2.fillText('dipoli di legame che si annullano: molecola apolare', 12, H - 12); }
  }
  function shade(c) { var n = parseInt(c.slice(1), 16), r = (n >> 16) * 0.35, gg = (n >> 8 & 255) * 0.35, b = (n & 255) * 0.35; return 'rgb(' + (r | 0) + ',' + (gg | 0) + ',' + (b | 0) + ')'; }
  function label(p, t) { var scuro = t === 'H' || t === 'S' || t === 'F' || t === 'Cl' || t === 'Be' || t === 'O'; g2.font = 'bold 16px sans-serif'; g2.textAlign = 'center'; g2.lineWidth = 3; g2.lineJoin = 'round'; g2.strokeStyle = scuro ? 'rgba(255,255,255,.8)' : 'rgba(0,0,0,.7)'; g2.strokeText(t, p[0], p[1] + 5); g2.fillStyle = scuro ? '#111' : '#fff'; g2.fillText(t, p[0], p[1] + 5); g2.textAlign = 'left'; }
  function bond(a, b, o) {
   var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, k, off;
   g2.strokeStyle = '#c9d1ea'; g2.lineWidth = o > 1 ? 4 : 7; g2.lineCap = 'round';
   for (k = 0; k < o; k++) { off = (k - (o - 1) / 2) * 8; g2.beginPath(); g2.moveTo(a[0] + nx * off, a[1] + ny * off); g2.lineTo(b[0] + nx * off, b[1] + ny * off); g2.stroke(); }
  }
  function lobe(v) {
   var tip = pr(v, 0.95), mid = pr(v, 0.6), dx = tip[0] - c0[0], dy = tip[1] - c0[1], l = Math.hypot(dx, dy), a = Math.atan2(dy, dx), len = Math.max(l * 0.62, 26), wid = 26 * mid[3];
   g2.save(); g2.translate(c0[0] + Math.cos(a) * (l * 0.5 + 6), c0[1] + Math.sin(a) * (l * 0.5 + 6)); g2.rotate(a);
   var gr = g2.createRadialGradient(len * 0.2, 0, 2, 0, 0, len); gr.addColorStop(0, 'rgba(216,180,254,0.85)'); gr.addColorStop(1, 'rgba(147,51,234,0.35)');
   g2.fillStyle = gr; g2.strokeStyle = 'rgba(216,180,254,0.9)'; g2.lineWidth = 1.5; g2.beginPath(); g2.ellipse(0, 0, Math.max(len * 0.55, 18), wid, 0, 0, 7); g2.fill(); g2.stroke();
   g2.fillStyle = '#fff'; g2.beginPath(); g2.arc(len * 0.12, -6, 3.2, 0, 7); g2.arc(len * 0.12, 6, 3.2, 0, 7); g2.fill();
   g2.restore();
   g2.fillStyle = '#e9d5ff'; g2.font = 'bold 16px sans-serif'; var lx0 = tip[0] + 14, ly0 = tip[1] - 14; g2.fillStyle = '#0b1020'; g2.fillRect(lx0 - 3, ly0 - 15, 28, 20); g2.fillStyle = '#e9d5ff'; g2.fillText('LP', lx0, ly0);
  }
  function arrow(a, b, col) { g2.strokeStyle = col; g2.fillStyle = col; g2.lineWidth = 3; g2.beginPath(); g2.moveTo(a[0], a[1]); g2.lineTo(b[0], b[1]); g2.stroke(); var t = Math.atan2(b[1] - a[1], b[0] - a[0]); g2.beginPath(); g2.moveTo(b[0], b[1]); g2.lineTo(b[0] - 14 * Math.cos(t - 0.4), b[1] - 14 * Math.sin(t - 0.4)); g2.lineTo(b[0] - 14 * Math.cos(t + 0.4), b[1] - 14 * Math.sin(t + 0.4)); g2.fill(); }
 }
 var drag = false, lx = 0, ly = 0;
 cv.onpointerdown = function (e) { drag = true; ang.auto = false; lx = e.clientX; ly = e.clientY; cv.setPointerCapture(e.pointerId); };
 cv.onpointermove = function (e) { if (!drag) return; ang.ry += (e.clientX - lx) * 0.01; ang.rx += (e.clientY - ly) * 0.01; lx = e.clientX; ly = e.clientY; };
 cv.onpointerup = cv.onpointercancel = function () { drag = false; };
 cv.ondblclick = function () { ang.auto = !ang.auto; };
 if (g.DISEGNI && DISEGNI.tasti) DISEGNI.tasti(cv, { nome: 'Molecola in 3D', tasti: 'frecce: gira · spazio: ferma o fa ripartire · 0: vista iniziale', frecce: function (dx, dy, gr) { var q = gr ? 0.5 : 0.15; ang.auto = false; ang.ry += dx * q; ang.rx -= dy * q; }, iniziale: function () { ang.auto = false; ang.ry = 0.5; ang.rx = 0.25; }, altri: { ' ': function () { ang.auto = !ang.auto; } }, dillo: function () { return ang.auto ? 'gira da sola' : 'ferma'; } });
 (function loop() { if (!document.body.contains(root)) return; step(); draw(); requestAnimationFrame(loop); })();
 carica(molByName('H₂O'));
}

var TOOLS = [{ id: 'vsepr', title: 'Forma delle molecole (VSEPR)', units: ['d5-6', 'd5-7'] }];
var Atlas = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; toolVsepr(el, opts); },
 _core: { POS: POS, positions: positions, info: info, supported: supported, angDeg: angDeg, EL: EL, MOL: MOL, molByName: molByName, lewis: lewis, dipolo: dipolo, polare: polare, descr: descr, genEsercizio: genEsercizio, verificaCostruzione: verificaCostruzione, GEO_ALL: GEO_ALL }
};
g.AtlasB2 = Atlas;
})(typeof window !== 'undefined' ? window : globalThis);
