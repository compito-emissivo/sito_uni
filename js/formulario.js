/* Formulario interattivo: unità di misura, calcolatrici e vista #formule (una cartella per materia, dentro una per blocco).
 * Dati per materia in materie/<materia>/formulario.js (window.FORMULARI[materia]); qui solo il motore, senza contenuti.
 * Rotte: #formule (ultima materia scelta), #formule/<materia>, #formule/<materia>/b<N> (la cartella di un blocco), #formule/<materia>/<id>, e la vecchia #formule/<id>.
 * Dimensione 'txt' (v[6] = esempio nel campo, v[7] = true se facoltativo): campo di testo libero (frazioni, vettori, matrici, polinomi) passato così com'è a F.fn; le uscite di fn
 * possono avere come valore una stringa già scritta (calcolo esatto fatto dai dati della materia).
 * Campi facoltativi: der = "Da dove viene" (HTML), fig = disegno (SVG in linea), mostrati da corpoHTML.
 * Funzioni pure (unità, conversioni, calcolo, formattazione) esposte in window.Formulario._core e verificate in tests/formulario_test.js.
 * La vista è chiamata da js/app.js: Formulario.html(route, ctx) restituisce l'HTML, ctx.row(voce) disegna un esercizio del sito. */
(function (g) {
'use strict';

/* ---------- unità: fattore verso il SI (T e °F a parte, sono affini) ---------- */
var ATM = 101325;
var UNITA = {
 '': { '': 1 },
 x: { '': 1, '%': 0.01 },
 T: { K: 1, '°C': 1 }, tC: { '°C': 1 }, tF: { '°F': 1 }, dT: { K: 1, '°C': 1 },
 P: { atm: ATM, Pa: 1, kPa: 1e3, bar: 1e5, torr: ATM / 760, mmHg: ATM / 760 },
 V: { L: 1e-3, mL: 1e-6, 'cm³': 1e-6, 'dm³': 1e-3, 'm³': 1 },
 n: { mol: 1, mmol: 1e-3 },
 m: { g: 1e-3, kg: 1, mg: 1e-6 },
 mp: { kg: 1, g: 1e-3, u: 1.66054e-27 },
 mu: { u: 1 },
 M: { 'g/mol': 1e-3, 'kg/mol': 1 },
 E: { J: 1, kJ: 1e3, cal: 4.184, kcal: 4184, eV: 1.602176634e-19, 'L·atm': ATM / 1000 },
 Em: { 'J/mol': 1, 'kJ/mol': 1e3, 'cal/mol': 4.184, 'kcal/mol': 4184 },
 S: { 'J/K': 1, 'kJ/K': 1e3 },
 Sm: { 'J/(mol·K)': 1, 'kJ/(mol·K)': 1e3 },
 cs: { 'J/(g·K)': 1e3, 'J/(kg·K)': 1, 'cal/(g·K)': 4184 },
 l: { m: 1, cm: 1e-2, mm: 1e-3, 'µm': 1e-6, nm: 1e-9, pm: 1e-12, 'Å': 1e-10 },
 f: { Hz: 1 },
 v: { 'm/s': 1, 'km/s': 1e3 },
 c: { 'mol/L': 1e3, 'mmol/L': 1, 'mol/m³': 1 },
 bmol: { 'mol/kg': 1 },
 kcol: { 'K·kg/mol': 1 },
 t: { s: 1, min: 60, h: 3600 },
 I: { A: 1, mA: 1e-3 },
 q: { C: 1 },
 qe: { C: 1, e: 1.602176634e-19 },
 Epot: { V: 1, mV: 1e-3 },
 rho: { 'g/cm³': 1e3, 'g/mL': 1e3, 'g/L': 1, 'kg/m³': 1, 'kg/L': 1e3 },
 dPdT: { 'Pa/K': 1, 'kPa/K': 1e3, 'atm/K': ATM },
 Vm: { 'L/mol': 1e-3, 'cm³/mol': 1e-6, 'm³/mol': 1 },
 dip: { 'C·m': 1, D: 3.33564e-30 },
 avdw: { 'L²·atm/mol²': ATM * 1e-6, 'Pa·m⁶/mol²': 1 },
 bvdw: { 'L/mol': 1e-3, 'm³/mol': 1 },
 /* meccanica (fisica) */
 mk: { kg: 1, g: 1e-3, t: 1e3 },
 vm: { 'm/s': 1, 'km/h': 1 / 3.6, 'km/s': 1e3 }, kmh: { 'km/h': 1 }, acc: { 'm/s²': 1 },
 ang: { '°': Math.PI / 180, rad: 1 }, w: { 'rad/s': 1, 'giri/min': Math.PI / 30, 'giri/s': 2 * Math.PI }, alfa: { 'rad/s²': 1 },
 Fz: { N: 1, kN: 1e3 }, tau: { 'N·m': 1 }, In: { 'kg·m²': 1 }, imp: { 'N·s': 1 },
 En: { J: 1, kJ: 1e3, kWh: 3.6e6 }, Pw: { W: 1, kW: 1e3, MW: 1e6, CV: 735.49875 },
 km: { 'N/m': 1, 'N/cm': 100 }, kgs: { 'kg/s': 1 }, kgm: { 'kg/m': 1, 'g/cm': 0.1 }, s1: { '1/s': 1 }, jerk: { 'm/s³': 1 },
 area: { 'm²': 1, 'cm²': 1e-4 }, dens: { 'kg/m³': 1, 'g/cm³': 1e3 },
 txt: { '': 1 }
};
function tab(d) { return UNITA[d]; }

/* valore nell'unità u → SI */
function aSI(x, d, u) {
 if (d === 'T') return u === '°C' ? x + 273.15 : x;
 return x * tab(d)[u];
}
function daSI(x, d, u) {
 if (d === 'T') return u === '°C' ? x - 273.15 : x;
 return x / tab(d)[u];
}
/* conversione tra due unità della stessa dimensione */
function conv(x, d, da, a) { return da === a ? x : daSI(aSI(x, d, da), d, a); }
function unitaDi(d) { var t = tab(d); return t ? Object.keys(t) : ['']; }

/* ---------- numeri: lettura e scrittura all'italiana ---------- */
var SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
var SUPR = { '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
function leggi(s) {
 if (s === null || s === undefined) return NaN;
 s = String(s).trim().replace(/\s/g, '').replace(/−/g, '-');
 if (!s) return NaN;
 s = s.replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, function (m) { return '^' + m.split('').map(function (c) { return SUPR[c]; }).join(''); });
 s = s.replace(/[·×*x]10\^?/i, 'e').replace(/\^/g, '');
 if (/,/.test(s) && /\./.test(s)) s = s.replace(/\./g, '');   // 1.234,5
 s = s.replace(',', '.');
 if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return NaN;
 return parseFloat(s);
}
function num(x, cifre) {
 if (typeof x !== 'number' || !isFinite(x)) return '—';
 if (x === 0) return '0';
 cifre = cifre || 4;
 var a = Math.abs(x);
 if (Number.isInteger(x) && a < 1e7) return String(x).replace('-', '−');
 if (a >= 1e5 || a < 1e-3) {
  var e = Math.floor(Math.log10(a)), m = x / Math.pow(10, e);
  if (Math.abs(parseFloat(m.toFixed(cifre - 1))) >= 10) { e++; m = x / Math.pow(10, e); }
  return (parseFloat(m.toFixed(cifre - 1)) + '').replace('.', ',').replace('-', '−') + '·10' + String(e).split('').map(function (c) { return SUP[c]; }).join('');
 }
 return (parseFloat(x.toPrecision(cifre)) + '').replace('.', ',').replace('-', '−');
}
/* valore da scrivere in un campo di input (più cifre, notazione semplice) */
function numInput(x) {
 if (typeof x !== 'number' || !isFinite(x)) return '';
 var a = Math.abs(x);
 if (a !== 0 && (a >= 1e6 || a < 1e-4)) return x.toExponential(4).replace(/\.?0+e/, 'e').replace('.', ',');
 return (parseFloat(x.toPrecision(6)) + '').replace('.', ',');
}

/* ---------- calcolo ---------- */
function vars(F) { return F.v || []; }
function base(F, k) { var v = vars(F).filter(function (x) { return x[0] === k; })[0]; return v ? v[4] : ''; }
function dim(F, k) { var v = vars(F).filter(function (x) { return x[0] === k; })[0]; return v ? v[3] : ''; }
/* risolve una formula "eq": val = {chiave: numero nell'unità base}; restituisce il valore dell'incognita (unità base) */
function risolvi(F, val, inc) {
 if (!F.eq || !F.eq[inc]) throw new Error(F.id + ': ' + inc + ' non risolvibile');
 return F.eq[inc](val);
}
/* somma o prodotto su righe [lato ('r','p' o 'k'), coefficiente, valore] */
function reazione(F, righe) {
 var R = F.reaz, s = R.modo === 'prodotto' ? 0 : 0, ok = true;
 righe.forEach(function (r) {
  var c = r[1], x = r[2];
  if (!isFinite(c) || !isFinite(x) || c === 0) return;
  if (R.modo === 'hess') s += c * x;
  else if (R.modo === 'somma') s += (r[0] === 'p' ? 1 : -1) * c * x;
  else { if (x <= 0) ok = false; else s += (r[0] === 'p' ? 1 : -1) * c * Math.log(x); }
 });
 if (!ok) return NaN;
 return R.modo === 'prodotto' ? Math.exp(s) : s;
}
/* tutte le uscite di una calcolatrice in forma [simbolo, nome, valore, dim, base] o testo */
function uscite(F, val, inc) {
 var out = [];
 if (F.eq) {
  var x = risolvi(F, val, inc), v2 = {}; for (var k in val) v2[k] = val[k]; v2[inc] = x;
  out.push([sym(F, inc), nome(F, inc), x, dim(F, inc), base(F, inc), true]);
  if (F.extra) out = out.concat(F.extra(v2));
 } else if (F.fn) out = F.fn(val);
 return out;
}
function sym(F, k) { var v = vars(F).filter(function (x) { return x[0] === k; })[0]; return v ? v[1] : k; }
function nome(F, k) { var v = vars(F).filter(function (x) { return x[0] === k; })[0]; return v ? v[2] : ''; }

/* ---------- stato della vista ---------- */
var ST = { q: '', b: 0, nascondi: false, open: {}, calc: {}, mat: null, cart: {} };
var CHIAVE_MAT = 'sito_uni_formule_materia';
/* materie che hanno un formulario, nell'ordine del sito (registro SITO) se c'è */
function materie() {
 var F = g.FORMULARI || {}, ord = g.SITO && g.SITO.materie ? g.SITO.materie.map(function (m) { return m.id; }) : [];
 Object.keys(F).forEach(function (k) { if (ord.indexOf(k) < 0) ord.push(k); });
 return ord.filter(function (k) { return F[k]; });
}
function memo(k, v) { try { if (typeof localStorage === 'undefined') return null; if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
function scegliMat(m) { if ((g.FORMULARI || {})[m]) { ST.mat = m; memo(CHIAVE_MAT, m); } }
function matCorrente() {
 var L = materie();
 if (!ST.mat || L.indexOf(ST.mat) < 0) { var s = memo(CHIAVE_MAT); ST.mat = s && L.indexOf(s) >= 0 ? s : L[0] || null; }
 return ST.mat;
}
/* pagina Formule aperta senza dire la materia: se quella ricordata non è dell'anno scelto si prende la prima che lo è */
function dellAnno() { return g.ANNI ? g.ANNI.materie().map(function (m) { return m.id; }) : materie(); }
function anno(route) { var V = dellAnno(), L = materie().filter(function (m) { return V.indexOf(m) >= 0; }); if (!(route && route[1]) && L.length && L.indexOf(matCorrente()) < 0) scegliMat(L[0]); }
function FD() { var m = matCorrente(); return m ? g.FORMULARI[m] : null; }
function ckey(F) { return ST.mat + '/' + F.id; }
function byId(id) { var D = FD(); return D ? D.formule.filter(function (x) { return x.id === id; })[0] : null; }
function unitaUI(F, k) { return (F.ui && F.ui[k]) || base(F, k); }
function statoCalc(F) {
 var s = ST.calc[ckey(F)];
 if (s) return s;
 s = ST.calc[ckey(F)] = { val: {}, un: {}, inc: null, righe: [], kconf: '' };
 var es = F.es || {};
 if (F.eq) s.inc = es.x && F.eq[es.x] ? es.x : Object.keys(F.eq)[0];
 vars(F).forEach(function (v) {
  var k = v[0]; s.un[k] = unitaUI(F, k);
  if (v[3] === 'txt') s.val[k] = es.d && es.d[k] !== undefined ? String(es.d[k]) : v[5] ? String(v[5][0][0]) : '';
  else if (es.d && es.d[k] !== undefined) s.val[k] = numInput(conv(es.d[k], v[3], v[4], s.un[k]));
  else s.val[k] = v[5] ? String(v[5][0][0]) : '';
 });
 if (F.reaz) {
  s.un._r = F.reaz.b;
  s.righe = (es.righe || []).map(function (r) { return [r[0], numInput(r[1]), numInput(r[2])]; });
  while (s.righe.length < 6) s.righe.push([F.reaz.modo === 'hess' ? 'k' : (s.righe.length % 2 ? 'p' : 'r'), '', '']);
 }
 return s;
}
function valoriBase(F, s, salta) {
 var val = {}, manca = [];
 vars(F).forEach(function (v) {
  var k = v[0]; if (k === salta) return;
  if (v[3] === 'txt') { var t = String(s.val[k] === undefined ? '' : s.val[k]).trim(); if (!t && !v[7]) manca.push(v[1]); else val[k] = t; return; }
  var x = leggi(s.val[k]);
  if (isNaN(x)) manca.push(v[1]); else val[k] = conv(x, v[3], s.un[k], v[4]);
 });
 return { val: val, manca: manca };
}

/* ---------- HTML ---------- */
var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
var CSS = '.fx-f{font-family:"Cambria Math","STIX Two Math","Latin Modern Math",Georgia,serif;font-size:1.125rem;line-height:2.1;color:var(--tx)}' +
 '.fx-fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 2px;line-height:1.25}.fx-fr>span:first-child{border-bottom:1px solid currentColor;padding:0 3px}.fx-fr>span:last-child{padding:0 3px}' +
 '.fx-rt{border-top:1px solid currentColor;padding:0 2px}.fx-f i{font-style:italic}' +
 '.fx-sum{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.fx-sum b{color:var(--hd)}.fx-t{font-size:.8125rem;padding:1px 7px;border-radius:999px;border:1px solid var(--bd);color:var(--mu)}' +
 '.fx-body{margin:8px 0 4px 6px;border-left:3px solid var(--bd);padding-left:12px}.fx-k{color:var(--mu);font-size:.8125rem;text-transform:uppercase;letter-spacing:.4px;margin:10px 0 2px}' +
 '.fx-calc{background:#0f1730;border:1px solid var(--bd);border-radius:10px;padding:10px;margin-top:6px}.fx-calc table{border-collapse:collapse;width:100%}.fx-calc td{padding:3px 4px;vertical-align:middle}' +
 '.fx-calc input[type=text]{width:9.5em}.fx-calc input.fx-inc{border-color:var(--ok);color:var(--ok);font-weight:600}.fx-calc select{max-width:11em}.fx-calc select.fx-opz{max-width:22em}' +
 '.fx-res{margin-top:8px}.fx-res div{padding:2px 0}.fx-res .fx-main{font-size:1.0625rem;color:var(--ok);font-weight:600}.fx-err{color:var(--rv);font-size:.875rem}' +
 '.fx-hid{filter:blur(7px);user-select:none;cursor:pointer}.fx-cost td{padding:4px 8px;border-top:1px solid var(--bd);vertical-align:top}' +
 '.fx-cerca{flex:1;min-width:220px}.fx-calc input.fx-txt{width:min(22em,100%)}.fx-res .fx-s{white-space:pre-wrap}.fx-res .fx-m{display:inline-block;vertical-align:top;white-space:pre;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.9375rem;line-height:1.35}' +
 '.fx-fig svg{display:block;width:100%;max-width:340px;height:auto;margin:8px 0;background:var(--bg);border:1px solid var(--bd);border-radius:10px}.fx-in{font-family:"Cambria Math","STIX Two Math","Latin Modern Math",Georgia,serif;font-size:1.06em}.fx-der{line-height:1.75}' +
 'details.fx-cart>summary{cursor:pointer;list-style:none}details.fx-cart>summary::-webkit-details-marker{display:none}details.fx-cart>summary h2{display:inline;margin:0}details.fx-cart>summary .fx-fr2{color:var(--mu);margin-right:6px}details.fx-cart[open]>summary{margin-bottom:8px}' +
 '.fx-st{display:flex;justify-content:flex-end;margin:-2px 0 4px}' +
 '@media (max-width:700px){.fx-calc{padding:8px 6px}.fx-calc td{padding:3px 2px}.fx-calc td .pg{display:none}.fx-calc input[type=text]{width:6em}.fx-calc input.fx-txt{width:12em}.fx-calc select{max-width:5.5em}.fx-calc select.fx-opz{max-width:min(12.4em,46vw)}.fx-body{padding-left:8px}}';

function voceHTML(F, ctx) {
 var L = (F.voci || []).map(function (id) { return ctx.voce(ST.mat, id); }).filter(Boolean);
 if (!L.length) return '<div class="mu">Nessun esercizio del sito usa direttamente questa formula.</div>';
 return L.map(function (v, k) { return ctx.row(v, k === 0, true); }).join('');
}
function campo(F, s, v) {
 var k = v[0], inc = s.inc === k, opz = v[5];
 var inp = opz ? '<select class="fx-opz" aria-label="' + esc(v[2]) + '" onchange="Formulario.inp(\'' + F.id + '\',\'' + k + '\',this.value)">' + opz.map(function (o) { return '<option value="' + o[0] + '"' + (String(o[0]) === String(s.val[k]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'
  : '<input type="text" inputmode="' + (v[3] === 'txt' ? 'text' : 'decimal') + '" id="fx-' + F.id + '-' + k + '" class="' + (inc ? 'fx-inc' : v[3] === 'txt' ? 'fx-txt' : '') + '" value="' + esc(s.val[k]) + '"' + (v[6] ? ' placeholder="' + esc(v[6]) + '"' : '') + ' aria-label="' + esc(v[2]) + (inc ? ', risultato' : '') + '"' + (inc ? ' readonly' : '') + ' oninput="Formulario.inp(\'' + F.id + '\',\'' + k + '\',this.value)">';
 var us = unitaDi(v[3], v[4]);
 var sel = us.length > 1 ? '<select aria-label="Unità: ' + esc(v[2]) + '" onchange="Formulario.un(\'' + F.id + '\',\'' + k + '\',this.value)">' + us.map(function (u) { return '<option' + (u === s.un[k] ? ' selected' : '') + '>' + esc(u) + '</option>'; }).join('') + '</select>' : '<span class="pg">' + esc(us[0]) + '</span>';
 var radio = F.eq ? (F.eq[k] ? '<input type="radio" name="fx-inc-' + F.id + '" title="Calcola questa grandezza" aria-label="Calcola: ' + esc(v[2]) + '"' + (inc ? ' checked' : '') + ' onchange="Formulario.inc(\'' + F.id + '\',\'' + k + '\')">' : '') : '';
 return '<tr><td>' + radio + '</td><td class="fx-f" style="font-size:1rem;line-height:1.3">' + v[1] + '</td><td class="pg">' + esc(v[2]) + (opz ? '</td><td colspan="2">' + inp : '</td><td>' + inp + '</td><td>' + sel) + '</td></tr>';
}
function calcHTML(F) {
 if (!F.eq && !F.fn && !F.reaz) return '';
 var s = statoCalc(F), res = risultatoHTML(F), h = '<div class="fx-k">Calcolatrice</div><div class="fx-calc">';
 if (F.aiuto) h += '<div class="pg" style="margin-bottom:4px">' + F.aiuto + '</div>';
 else if (F.eq) h += '<div class="pg" style="margin-bottom:4px">Scegli con il pallino la grandezza da calcolare; scrivi le altre (va bene la virgola e 1,8e-5). Le unità si convertono da sole.</div>';
 if (F.reaz) {
  var R = F.reaz, us = unitaDi(R.d, R.b);
  h += '<table><tr><td class="pg">' + (R.modo === 'hess' ? 'fattore k (−1 inverte)' : 'lato') + '</td>' + (R.modo === 'hess' ? '' : '<td class="pg">coefficiente</td>') + '<td class="pg">' + R.g + '</td></tr>';
  s.righe.forEach(function (r, j) {
   h += '<tr>' + (R.modo === 'hess' ? '' : '<td><select aria-label="Lato della riga ' + (j + 1) + '" onchange="Formulario.riga(\'' + F.id + '\',' + j + ',0,this.value)"><option value="r"' + (r[0] === 'r' ? ' selected' : '') + '>reagente</option><option value="p"' + (r[0] === 'p' ? ' selected' : '') + '>prodotto</option></select></td>') +
    '<td><input type="text" inputmode="decimal" value="' + esc(r[1]) + '" placeholder="' + (R.modo === 'hess' ? 'k' : 'ν') + '" aria-label="' + (R.modo === 'hess' ? 'Fattore k' : 'Coefficiente') + ', riga ' + (j + 1) + '" style="width:5em" oninput="Formulario.riga(\'' + F.id + '\',' + j + ',1,this.value)"></td>' +
    '<td><input type="text" inputmode="decimal" value="' + esc(r[2]) + '" aria-label="Valore, riga ' + (j + 1) + '" oninput="Formulario.riga(\'' + F.id + '\',' + j + ',2,this.value)"></td></tr>';
  });
  h += '</table>' + (us.length > 1 ? '<div style="margin-top:6px"><label>Unità dei valori: <select onchange="Formulario.un(\'' + F.id + '\',\'_r\',this.value)">' + us.map(function (u) { return '<option' + (u === s.un._r ? ' selected' : '') + '>' + esc(u) + '</option>'; }).join('') + '</select></label></div>' : '');
  if (R.confronto) h += '<div style="margin-top:6px"><label>K nota (facoltativa, per il confronto con Q): <input type="text" value="' + esc(s.kconf) + '" oninput="Formulario.kconf(\'' + F.id + '\',this.value)"></label></div>';
  h += '<div class="pg">Righe vuote o con coefficiente 0 sono ignorate.</div>';
 } else h += '<table>' + vars(F).map(function (v) { return campo(F, s, v); }).join('') + '</table>';
 return h + '<div class="fx-res" id="fx-res-' + F.id + '">' + res + '</div></div>';
}
function rigaUscita(u, prima) {
 if (typeof u === 'string') return '<div>' + esc(u) + '</div>';
 if (typeof u[2] === 'string') return '<div' + (prima ? ' class="fx-main"' : '') + '><span class="fx-f" style="font-size:inherit;line-height:1.3">' + (u[0] || '') + '</span>' + (u[0] ? ' = ' : '') + '<span class="fx-s' + (/\n/.test(u[2]) ? ' fx-m' : '') + '">' + esc(u[2]) + '</span> <span class="pg">' + esc(u[1] || '') + '</span></div>';
 var x = u[2], us = unitaDi(u[3], u[4]), bu = u[4], extra = '';
 // mostra anche nelle unità più comuni
 if (u[3] === 'T') extra = ' = ' + num(x - 273.15) + ' °C';
 else if (u[3] === 'E' && bu !== 'kJ' && Math.abs(x) >= 1e3 && bu === 'J') extra = ' = ' + num(x / 1000) + ' kJ';
 return '<div' + (prima ? ' class="fx-main"' : '') + '><span class="fx-f" style="font-size:inherit;line-height:1.3">' + (u[0] || '') + '</span>' + (u[0] ? ' = ' : '') + num(x) + (bu ? ' ' + esc(bu) : '') + extra + ' <span class="pg">' + esc(u[1] || '') + '</span></div>';
}
function risultatoHTML(F) {
 var s = statoCalc(F);
 try {
  if (F.reaz) {
   var R = F.reaz, righe = s.righe.map(function (r) { return [r[0], leggi(r[1]), conv(leggi(r[2]), R.d, s.un._r, R.b)]; });
   var x = reazione(F, righe);
   if (!isFinite(x)) return '<div class="fx-err">Controlla i valori (per K servono concentrazioni o pressioni positive).</div>';
   var h = '<div class="fx-main">' + R.ris + ' = ' + num(x) + (R.rb ? ' ' + esc(R.rb) : '') + '</div>';
   if (R.confronto) { var kc = leggi(s.kconf); if (isFinite(kc) && kc > 0) h += '<div>' + (x < kc ? 'Q < K: la reazione procede verso destra (prodotti)' : x > kc ? 'Q > K: la reazione procede verso sinistra (reagenti)' : 'Q = K: equilibrio') + '</div>'; }
   return h;
  }
  var vb = valoriBase(F, s, s.inc);
  if (vb.manca.length) return '<div class="fx-err">Mancano o non sono numeri: ' + vb.manca.join(', ') + '</div>';
  var out = uscite(F, vb.val, s.inc), first = out[0];
  if (F.eq) {
   if (typeof first[2] !== 'number' || !isFinite(first[2])) return '<div class="fx-err">Con questi dati il calcolo non ha soluzione (divisione per zero, logaritmo di un numero ≤ 0 o radice negativa).</div>';
   var el = typeof document !== 'undefined' && document.getElementById('fx-' + F.id + '-' + s.inc);
   s.val[s.inc] = numInput(conv(first[2], first[3], first[4], s.un[s.inc]));
   if (el) el.value = s.val[s.inc];
   out[0] = [first[0], first[1], conv(first[2], first[3], first[4], s.un[s.inc]), '', s.un[s.inc]];
   if (first[3] === 'T' && s.un[s.inc] === 'K') out[0][3] = 'T';
  }
  return out.map(function (u, k) { return rigaUscita(u, k === 0 && (F.eq || F.primo)); }).join('');
 } catch (e) { return '<div class="fx-err">' + esc(e.message) + '</div>'; }
}
function corpoHTML(F, ctx) {
 var D = FD(), bl = 'b' + F.b, dk = '#m/' + ST.mat + '/' + bl + '/disp';
 var h = '<div class="fx-body">';
 h += '<div class="fx-k">Quando vale</div><div>' + F.cond + '</div>';
 if (F.fig) h += '<div class="fx-fig">' + F.fig + '</div>';
 if (F.der) h += '<div class="fx-k">Da dove viene</div><div class="fx-der">' + F.der + '</div>';
 if (F.nota) h += '<div class="warn">⚠ ' + F.nota + '</div>';
 h += '<div class="pg" style="margin-top:6px">Fonte: appunti ' + esc(F.fonte) + (F.int ? ' · <span title="' + esc(D.intTitolo || 'Non scritta così nelle slide: aggiunta negli appunti') + '">' + esc(D.intNome || 'integrazione') + '</span>' : '') + ' · <a href="' + dk + '">teoria del Blocco ' + F.b + '</a></div>';
 h += calcHTML(F);
 if (F.es && F.es.rif) h += '<div class="pg" style="margin-top:4px">Esempio precaricato: ' + esc(F.es.rif) + '</div>';
 h += '<div class="fx-k">Esercizi del sito che la usano (' + (F.voci || []).length + ')</div>' + voceHTML(F, ctx);
 return h + '</div>';
}
/* ricerca: senza accenti, v² come "v2", ω anche come "omega"; la formula si trova anche scritta tutta attaccata ("mv2") */
function piano(s) { return String(s).normalize('NFKD').replace(/[\u0300-\u036f^_{}]/g, '').replace(/[−–]/g, '-').toLowerCase(); }
function testo(F) { var f = F.f.replace(/<[^>]+>/g, ''); return piano(F.t + ' ' + F.id + ' ' + f + ' ' + F.cond + ' ' + (F.nota || '') + ' ' + f.replace(/\s+/g, '') + ' ' + (g.CERCA ? g.CERCA.greche(f + F.cond + (F.nota || '')) : '')); }
function trovate(D, q) { var P = piano(q).trim().split(/\s+/).filter(Boolean); return P.length ? D.formule.filter(function (F) { var x = testo(F); return P.every(function (p) { return x.indexOf(p) >= 0; }); }) : D.formule; }
function visibili() { var D = FD(); return D ? trovate(D, ST.q).filter(function (F) { return !ST.b || F.b === ST.b; }) : []; }
function parlata(h) { return g.MATE ? g.MATE.parlata(h, ST.mat) : h; }                              // il disegno per chi guarda, le parole per chi ascolta
function voceF(F, ctx) {
 var aperto = !!ST.open[ckey(F)], n = (F.voci || []).filter(function (id) { return ctx.voce(ST.mat, id); }).length;
 var calc = F.eq || F.fn || F.reaz;
 return '<details class="fx" data-fx="' + F.id + '" id="f-' + F.id + '"' + (aperto ? ' open' : '') + '><summary><div class="fx-sum"><b>' + esc(F.t) + '</b>' +
  (calc ? '<span class="fx-t">calcolatrice</span>' : '') + (n ? '<span class="fx-t">' + n + (n === 1 ? ' esercizio' : ' esercizi') + '</span>' : '') + '</div>' +
  '<div class="fx-f' + (ST.nascondi && !aperto ? ' fx-hid' : '') + '" title="' + (ST.nascondi ? 'Prova a scriverla a mente, poi apri' : '') + '">' + (ST.nascondi && !aperto ? '<span class="si-voce">Formula coperta: apri la scheda per averla</span><span aria-hidden="true">' + F.f + '</span>' : parlata(F.f)) + '</div></summary>' +
  (aperto ? corpoHTML(F, ctx) : '') + '</details>';
}
/* una cartella (details) per blocco: chiusa di base, aperta se scelta, se c'è una ricerca o se contiene la formula cercata */
function cartAperta(b, L) {
 if (ST.q.trim() || ST.b === +b) return true;
 var k = ST.mat + '/' + b;
 if (ST.cart[k] !== undefined) return ST.cart[k];
 return L.some(function (F) { return ST.open[ckey(F)]; });
}
function listaHTML(ctx) {
 var D = FD(), V = visibili(), q = ST.q.trim(), h = q && V.length ? '<p class="mu" role="status">' + V.length + (V.length === 1 ? ' formula' : ' formule') + ' per «' + esc(q) + '»</p>' : '';
 if (!V.length) {
  var altre = materie().filter(function (m) { return m !== ST.mat; }).map(function (m) { return [m, trovate(g.FORMULARI[m], q).length]; }).filter(function (x) { return x[1]; });
  return '<div class="card"><p class="mu" role="status">Nessuna formula di ' + esc(nomeMat(ST.mat)) + ' per «' + esc(q) + '».</p><div class="row first">' + altre.map(function (x) { return '<button type="button" class="b" onclick="Formulario.materia(\'' + x[0] + '\',true)">' + esc(nomeMat(x[0])) + ': ' + x[1] + (x[1] === 1 ? ' formula' : ' formule') + '</button>'; }).join('') + '<a class="b" href="#cerca/' + encodeURIComponent(q) + '">Cerca in tutto il sito</a></div></div>';
 }
 Object.keys(D.blocchi).forEach(function (b) {
  var L = V.filter(function (F) { return F.b === +b; });
  if (!L.length) return;
  var ap = cartAperta(b, L);
  h += '<details class="card fx-cart" data-cart="' + b + '"' + (ap ? ' open' : '') + '><summary><span class="fx-fr2" aria-hidden="true">' + (ap ? '📂' : '📁') + '</span><h2>Blocco ' + b + ' · ' + esc(D.blocchi[b]) + '</h2> <span class="pg">(' + L.length + (L.length === 1 ? ' formula' : ' formule') + ')</span></summary>' +
   (ap ? cartellaHTML(b, ctx) : '') + '</details>';
 });
 return h;
}
function cartellaHTML(b, ctx) {
 var V = visibili().filter(function (F) { return F.b === +b; });
 return '<div class="fx-st"><button type="button" class="b" onclick="Formulario.stampa(' + +b + ')"><span aria-hidden="true">🖨</span> Stampa queste formule</button></div>' + V.map(function (F) { return voceF(F, ctx); }).join('');
}
/* foglio da stampare: nome, formula e "quando vale", su due colonne; b = blocco, 0 = tutta la materia (con le costanti). Rispetta la ricerca in corso */
function foglioHTML(b) {
 var D = FD(), V = visibili().filter(function (F) { return !b || F.b === b; });
 var tit = 'Formule di ' + nomeMat(ST.mat) + (b ? ' · Blocco ' + b + ', ' + D.blocchi[b] : '');
 return { titolo: tit, n: V.length, html: '<h1>' + esc(tit) + '</h1><div class="col">' + Object.keys(D.blocchi).map(function (k) {
  var L = V.filter(function (F) { return F.b === +k; });
  return !L.length ? '' : (b ? '' : '<h2>Blocco ' + k + ' · ' + esc(D.blocchi[k]) + '</h2>') + L.map(function (F) { return '<section><h3>' + esc(F.t) + '</h3><div class="fx-f">' + F.f + '</div><p class="q">' + F.cond + '</p></section>'; }).join('');
 }).join('') + (!b && !ST.q.trim() && D.costanti && D.costanti.length ? '<h2>' + esc(D.costantiTitolo || 'Costanti e conversioni') + '</h2><table>' + D.costanti.map(function (c) { return '<tr><td class="fx-f">' + c[0] + '</td><td>' + c[1] + '</td></tr>'; }).join('') + '</table>' : '') + '</div>' };
}
var CSS_FOGLIO = '@page{size:A4;margin:11mm}body{font:9.5pt/1.35 system-ui,sans-serif;color:#000;margin:0}h1{font-size:13pt;margin:0 0 3mm}h2{font-size:11pt;margin:3mm 0 1mm;border-bottom:1px solid #000;break-after:avoid}h3{font-size:9.5pt;margin:0}' +
 '.col{columns:2;column-gap:8mm}section{break-inside:avoid;padding:1.4mm 0;border-bottom:.2mm solid #bbb}.fx-f{font-size:11.5pt!important;line-height:1.45!important;color:#000!important;margin:.6mm 0}.q{margin:0;color:#333;font-size:8.5pt}.senza .q{display:none}' +
 'table{border-collapse:collapse}td{padding:.6mm 2mm .6mm 0;vertical-align:top;border-bottom:.2mm solid #ddd}.barra{display:flex;gap:16px;align-items:center;padding:10px;margin-bottom:10px;background:#eef1fb;border-radius:8px;font-size:11pt}.barra button{font:inherit;font-weight:600;padding:8px 18px}@media print{.barra{display:none}}@media screen{body{max-width:190mm;margin:10px auto;padding:0 8px}}';
function stampa(b) {
 var f = foglioHTML(+b || 0), w = g.open('', '_blank');
 if (!w) { if (g.App && g.App.avviso) g.App.avviso('Il browser ha bloccato la finestra di stampa: consenti le finestre popup per questo sito.'); return; }
 var t = document.createElement('div'); t.hidden = true; t.innerHTML = f.html; document.body.appendChild(t); g.SITO.tipografia(t); f.html = t.innerHTML; t.remove();      // pedici ed esponenti veri anche nel foglio
 w.document.write('<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>' + esc(f.titolo) + '</title><style>' + CSS + CSS_FOGLIO + '</style></head><body><div class="barra"><button onclick="print()">Stampa</button><label><input type="checkbox" checked onchange="document.body.className=this.checked?\'\':\'senza\'"> anche quando valgono</label></div>' + f.html + '</body></html>');
 w.document.close(); w.focus();
}
/* rotta → materia e formula da aprire */
function leggiRotta(route) {
 var F = g.FORMULARI || {}, r1 = route && route[1], r2 = route && route[2];
 if (r1 && F[r1]) { scegliMat(r1); return r2 || null; }
 if (r1) { // vecchia rotta #formule/<id>: si cerca l'id nella materia corrente, poi nelle altre
  var L = materie(), cur = matCorrente();
  [cur].concat(L).some(function (m) { if (F[m] && F[m].formule.some(function (x) { return x.id === r1; })) { scegliMat(m); return true; } return false; });
  return r1;
 }
 return null;
}
function introHTML(D) {
 var tot = D.formule.length, conCalc = D.formule.filter(function (F) { return F.eq || F.fn || F.reaz; }).length, bl = Object.keys(D.blocchi);
 var rng = bl.length > 1 ? bl[0] + '–' + bl[bl.length - 1] : bl[0];
 return '<div class="mu">' + tot + ' formule dei blocchi ' + rng + ', ' + conCalc + ' con calcolatrice.</div><details class="note" data-k="fx-come"><summary class="pg"><span aria-hidden="true">ⓘ</span> Che cosa c’è in ogni scheda</summary><div class="mu">' +
  (D.intro || 'Per ognuna: quando vale, errori tipici, pagina degli appunti e gli esercizi del sito che la usano (rispondi lì stesso). Le calcolatrici sono verificate sugli esempi svolti degli appunti.') + '</div></details>';
}
function nomeMat(m) { var M = g.SITO && g.SITO.byMateria && g.SITO.byMateria[m]; return M ? M.nome : (g.FORMULARI[m].nome || m); }
var CTX = null;
function html(route, ctx) {
 CTX = ctx;
 var apri = leggiRotta(route), D = FD();
 if (!D) return '<div class="card">Formulario non disponibile.</div>';
 var cart = /^b(\d+)$/.exec(apri || '');
 if (cart && D.blocchi[cart[1]]) { ST.b = 0; ST.q = ''; ST.cart = {}; ST.cart[ST.mat + '/' + cart[1]] = true; Object.keys(ST.open).forEach(function (k) { delete ST.open[k]; }); }
 else if (apri) { var F = byId(apri); if (F) { ST.open[ckey(F)] = true; ST.b = 0; ST.q = ''; ST.cart[ST.mat + '/' + F.b] = true; } }
 var V = dellAnno(), L = materie().filter(function (m) { return m === ST.mat || V.indexOf(m) >= 0; });
 var h = '<style>' + CSS + '</style><div class="testa"><h1 class="tit">Formule</h1></div>' + (g.ANNI ? g.ANNI.pulsanti() : '') +
  (L.length > 1 ? '<div class="si-filtri" role="group" aria-label="Materia">' + L.map(function (m) { var on = m === ST.mat; return '<button type="button" class="pill' + (on ? ' on' : '') + '" aria-pressed="' + on + '" onclick="Formulario.materia(\'' + m + '\')">' + (ctx.nome ? ctx.nome(m) : esc(nomeMat(m))) + ' (' + g.FORMULARI[m].formule.length + ')</button>'; }).join('') + '</div>' : '') +
  '<div class="card"><h2>' + esc(D.titolo) + '</h2>' + introHTML(D) +
  '<div class="row first" style="margin-top:8px"><input class="fx-cerca" type="search" aria-label="Cerca tra le formule" placeholder="' + esc(D.cerca || 'Cerca (es. Nernst, pH, ΔG, molalità)') + '" value="' + esc(ST.q) + '" oninput="Formulario.cerca(this.value)">' +
  '<label class="pg"><input type="checkbox"' + (ST.nascondi ? ' checked' : '') + ' onchange="Formulario.nascondi(this.checked)"> Ripasso: copri le formule</label><button type="button" class="b" onclick="Formulario.stampa(0)"><span aria-hidden="true">🖨</span> Stampa tutte</button></div></div>';
 if (D.costanti && D.costanti.length) h += '<div class="card"><details data-k="fx-costanti"><summary class="si-ap"><h2><span class="si-fr" aria-hidden="true">▸</span> ' + esc(D.costantiTitolo || 'Costanti e conversioni') + '</h2></summary><table class="fx-cost">' + D.costanti.map(function (c) { return '<tr><td class="fx-f" style="font-size:1rem;line-height:1.3">' + parlata(c[0]) + '</td><td><b>' + parlata(c[1]) + '</b><div class="pg">' + c[2] + ' (appunti ' + c[3] + ')</div></td></tr>'; }).join('') + '</table></details></div>';
 return h + '<div id="fx-lista">' + listaHTML(ctx) + '</div>';
}
function dopo(main, route) {
 var id = route && (route[2] || (route[1] && !(g.FORMULARI || {})[route[1]] ? route[1] : null));
 var el = id && (document.getElementById('f-' + id) || (/^b\d+$/.test(id) && main.querySelector('[data-cart="' + id.slice(1) + '"]')));
 if (el) { el.scrollIntoView({ block: 'start' }); return el.querySelector('summary'); }
}
function ridisegnaLista() { var el = document.getElementById('fx-lista'); if (el && CTX) el.innerHTML = listaHTML(CTX); }
function aggiorna(id) { var F = byId(id), el = document.getElementById('fx-res-' + id); if (F && el) el.innerHTML = risultatoHTML(F); }

if (typeof document !== 'undefined') {
 document.addEventListener('toggle', function (ev) {
  var d = ev.target; if (!d || !d.getAttribute) return;
  var cb = d.getAttribute('data-cart');
  if (cb) {
   ST.cart[ST.mat + '/' + cb] = d.open;
   var ic = d.querySelector('.fx-fr2'); if (ic) ic.textContent = d.open ? '📂' : '📁';
   if (d.open && !d.querySelector('details.fx') && CTX) d.insertAdjacentHTML('beforeend', cartellaHTML(cb, CTX));
   return;
  }
  if (!d.getAttribute('data-fx')) return;
  var id = d.getAttribute('data-fx'), F = byId(id);
  ST.open[ST.mat + '/' + id] = d.open;
  if (d.open && F && !d.querySelector('.fx-body') && CTX) {
   d.insertAdjacentHTML('beforeend', corpoHTML(F, CTX));
   var f = d.querySelector('.fx-f'); if (f && f.classList.contains('fx-hid')) { f.classList.remove('fx-hid'); f.innerHTML = parlata(F.f); }
  }
 }, true);
}

g.Formulario = {
 html: html, dopo: dopo, stampa: stampa,
 materiaDi: function (route) { leggiRotta(route); return matCorrente(); },
 cerca: function (q) { ST.q = q; ridisegnaLista(); },
 blocco: function (b) { ST.b = b; ridisegnaLista(); },
 anno: anno,
 materia: function (m, tieni) { scegliMat(m); if (!tieni) ST.q = ''; ST.b = 0; if (typeof location !== 'undefined' && location.hash !== '#formule/' + m) location.hash = '#formule/' + m; },
 nascondi: function (on) { ST.nascondi = on; ridisegnaLista(); },
 inp: function (id, k, v) { var F = byId(id); if (!F) return; statoCalc(F).val[k] = v; aggiorna(id); },
 un: function (id, k, u) {
  var F = byId(id); if (!F) return; var s = statoCalc(F);
  if (k === '_r') { var R = F.reaz; s.righe.forEach(function (r) { var x = leggi(r[2]); if (isFinite(x)) r[2] = numInput(conv(x, R.d, s.un._r, u)); }); s.un._r = u; var d = document.querySelector('details[data-fx="' + id + '"] .fx-calc'); if (d) d.outerHTML = calcHTML(F); return; }
  var x = leggi(s.val[k]), d2 = dim(F, k);
  if (isFinite(x) && k !== s.inc) { s.val[k] = numInput(conv(x, d2, s.un[k], u)); var el = document.getElementById('fx-' + id + '-' + k); if (el) el.value = s.val[k]; }
  s.un[k] = u; aggiorna(id);
 },
 inc: function (id, k) { var F = byId(id); if (!F) return; statoCalc(F).inc = k; var d = document.querySelector('details[data-fx="' + id + '"] .fx-calc'); if (d) d.outerHTML = calcHTML(F).replace(/^<div class="fx-k">Calcolatrice<\/div>/, ''); },
 riga: function (id, j, c, v) { var F = byId(id); if (!F) return; statoCalc(F).righe[j][c] = v; aggiorna(id); },
 kconf: function (id, v) { var F = byId(id); if (!F) return; statoCalc(F).kconf = v; aggiorna(id); },
 _core: { materie: materie, leggiRotta: leggiRotta, scegliMat: scegliMat, listaHTML: listaHTML, cartellaHTML: cartellaHTML, UNITA: UNITA, aSI: aSI, daSI: daSI, conv: conv, unitaDi: unitaDi, leggi: leggi, num: num, numInput: numInput, risolvi: risolvi, reazione: reazione, uscite: uscite, ST: ST, statoCalc: statoCalc, risultatoHTML: risultatoHTML, html: html, corpoHTML: corpoHTML, foglioHTML: foglioHTML }
};
})(typeof window !== 'undefined' ? window : globalThis);
