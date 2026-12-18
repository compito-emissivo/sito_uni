/* Nucleo di calcolo del Blocco 3 di Chimica (nessun DOM): formule, masse molari, numeri di ossidazione,
 * nomenclatura, bilanciamento (atomi + carica), semireazioni redox, reagente limitante, combustioni,
 * e la soluzione passo per passo dei problemi del blocco. Tutte le risposte mostrate nel sito vengono da qui
 * e sono verificate in tests/core_b3_test.js con valori indipendenti (soluzioni della docente, calcoli a mano).
 * Fonti: appunti LaTeX p. 92–126; slide 7 (stati di ossidazione), 8 (nomenclatura), 9 (reazioni); esercitazioni 2 e 3.
 * Masse atomiche: pesi atomici standard IUPAC (valori convenzionali, 4–5 cifre).
 * window.ChimicaB3 = {...} */
(function (g) {
'use strict';

/* ---------------- frazioni (n.o. medi come −8/3) ---------------- */
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }
function fr(n, d) { d = d || 1; if (d < 0) { n = -n; d = -d; } var k = gcd(n, d); return { n: n / k, d: d / k }; }
function fadd(a, b) { return fr(a.n * b.d + b.n * a.d, a.d * b.d); }
function fsub(a, b) { return fr(a.n * b.d - b.n * a.d, a.d * b.d); }
function fmul(a, b) { return fr(a.n * b.n, a.d * b.d); }
function fdiv(a, b) { return fr(a.n * b.d, a.d * b.n); }
function fstr(a) { var s = a.n > 0 ? '+' : a.n < 0 ? '\u2212' : ''; return s + Math.abs(a.n) + (a.d !== 1 ? '/' + a.d : ''); }
function fval(a) { return a.n / a.d; }

/* ---------------- elementi ---------------- */
var MASSA = { H: 1.008, He: 4.0026, Li: 6.94, Be: 9.0122, B: 10.81, C: 12.011, N: 14.007, O: 15.999, F: 18.998, Na: 22.990, Mg: 24.305,
 Al: 26.982, Si: 28.085, P: 30.974, S: 32.06, Cl: 35.45, K: 39.098, Ca: 40.078, Ti: 47.867, V: 50.942, Cr: 51.996, Mn: 54.938, Fe: 55.845,
 Co: 58.933, Ni: 58.693, Cu: 63.546, Zn: 65.38, As: 74.922, Se: 78.971, Br: 79.904, Rb: 85.468, Sr: 87.62, Ag: 107.87, Sn: 118.71,
 Sb: 121.76, I: 126.90, Cs: 132.91, Ba: 137.33, Hg: 200.59, Pb: 207.2, Ne: 20.180, Ar: 39.948 };
var NOME_EL = { H: 'idrogeno', Li: 'litio', Be: 'berillio', B: 'boro', C: 'carbonio', N: 'azoto', O: 'ossigeno', F: 'fluoro', Na: 'sodio',
 Mg: 'magnesio', Al: 'alluminio', Si: 'silicio', P: 'fosforo', S: 'zolfo', Cl: 'cloro', K: 'potassio', Ca: 'calcio', Cr: 'cromo',
 Mn: 'manganese', Fe: 'ferro', Co: 'cobalto', Ni: 'nichel', Cu: 'rame', Zn: 'zinco', As: 'arsenico', Br: 'bromo', Rb: 'rubidio',
 Sr: 'stronzio', Ag: 'argento', Sn: 'stagno', I: 'iodio', Cs: 'cesio', Ba: 'bario', Hg: 'mercurio', Pb: 'piombo' };
var ALC = ['Li', 'Na', 'K', 'Rb', 'Cs'], ALT = ['Be', 'Mg', 'Ca', 'Sr', 'Ba'];
var METALLI = ALC.concat(ALT, ['Al', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ag', 'Sn', 'Hg', 'Pb', 'Ti', 'V']);
var EN = { F: 3.98, O: 3.44, Cl: 3.16, N: 3.04, Br: 2.96, I: 2.66, S: 2.58, C: 2.55, H: 2.20, P: 2.19 }; // Pauling (CRC)

/* ---------------- formule ----------------
 * Sintassi: Fe2(SO4)3, CuSO4*5H2O (idrato con * o ·), cariche in coda con ^: SO4^2-, NH4^+, Fe^3+, e^- (elettrone).
 * Le parentesi quadre o tonde con indice sono gruppi. Restituisce {atomi:{El:n}, q:carica, f:testo}. */
function parse(f) {
 var s = String(f).replace(/\s+/g, ''), q = 0, m = s.match(/\^(\d*)([+-])$/);
 if (m) { q = (m[1] ? +m[1] : 1) * (m[2] === '+' ? 1 : -1); s = s.slice(0, m.index); }
 if (s === 'e') return { atomi: {}, q: q || -1, f: f };
 var tot = {};
 s.split(/[*·]/).forEach(function (part) {
  var k = 1, mm = part.match(/^(\d+)(?=[A-Z(\[])/); if (mm) { k = +mm[1]; part = part.slice(mm[1].length); }
  var pos = 0;
  function gruppo() {
   var out = {};
   while (pos < part.length) {
    var c = part[pos];
    if (c === '(' || c === '[') {
     pos++; var inner = gruppo();
     if (part[pos] !== ')' && part[pos] !== ']') throw new Error('parentesi non chiusa in ' + f);
     pos++; var n = num(); for (var e in inner) out[e] = (out[e] || 0) + inner[e] * n;
    } else if (c === ')' || c === ']') return out;
    else if (/[A-Z]/.test(c)) {
     var sym = c; pos++; if (pos < part.length && /[a-z]/.test(part[pos])) { sym += part[pos]; pos++; }
     if (!MASSA[sym]) throw new Error('elemento sconosciuto ' + sym + ' in ' + f);
     out[sym] = (out[sym] || 0) + num();
    } else throw new Error('carattere non valido "' + c + '" in ' + f);
   }
   return out;
  }
  function num() { var d = ''; while (pos < part.length && /\d/.test(part[pos])) d += part[pos++]; return d ? +d : 1; }
  var a = gruppo(); if (pos !== part.length) throw new Error('parentesi in più in ' + f);
  for (var e in a) tot[e] = (tot[e] || 0) + a[e] * k;
 });
 return { atomi: tot, q: q, f: f };
}
function massaMolare(f) { var p = parse(f), M = 0; for (var e in p.atomi) M += MASSA[e] * p.atomi[e]; return M; }

/* testo con pedici e apici Unicode (solo cifre e segni: esistono tutti) */
var SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function bella(f) {
 var s = String(f), q = '', m = s.match(/\^(\d*)([+-])$/);
 if (m) { s = s.slice(0, m.index); q = (m[1] && m[1] !== '1' ? m[1].replace(/\d/g, function (d) { return SUP[d]; }) : '') + (m[2] === '+' ? '⁺' : '⁻'); }
 if (s === 'e') return 'e⁻';
 s = s.replace(/^(\d+)/, '$1 ').replace(/([A-Za-z\)\]])(\d+)/g, function (x, a, d) { return a + d.replace(/\d/g, function (c) { return SUB[c]; }); });
 return s.replace(/\*/g, '·') + q;
}
function bellaEq(eq) { // eq = {r:[[coef,'f'],...], p:[...]} con coefficienti
 var side = function (L) { return L.filter(function (x) { return x[0]; }).map(function (x) { return (x[0] === 1 ? '' : x[0] + ' ') + bella(x[1]); }).join(' + '); };
 return side(eq.r) + ' \u2192 ' + side(eq.p);
}

/* ---------------- numeri di ossidazione ----------------
 * Regole della slide 7 e degli appunti (p. 94), nell'ordine di priorità:
 * 1 elemento libero 0; 2 ione monoatomico = carica; 3 F −1; 4 alcalini +1, alcalino-terrosi +2;
 * 5 H +1 (−1 se legato solo a metalli: idruri); 6 O −2; 7 alogeni −1 se nel composto non ci sono O né F (solo il più elettronegativo).
 * Si assegnano i valori noti in quest'ordine finché resta UN solo elemento incognito, che si ricava dalla somma = carica.
 * Se restano due incognite si separa uno ione poliatomico noto (es. FeSO4 = Fe2+ + SO4 2−).
 * Il risultato è un n.o. MEDIO quando gli atomi non sono equivalenti (C3H8 −8/3; vedi slide 7 pag. 10–13). */
var ANIONI_NOTI = ['SO4^2-', 'SO3^2-', 'NO3^-', 'NO2^-', 'PO4^3-', 'CO3^2-', 'ClO4^-', 'ClO3^-', 'ClO2^-', 'ClO^-', 'MnO4^-', 'CrO4^2-', 'Cr2O7^2-', 'OH^-', 'CN^-', 'HCO3^-', 'HSO4^-', 'C2O4^2-'];
function noSpecie(f) {
 var p = parse(f), el = Object.keys(p.atomi), passi = [], val = {}, regola = {};
 var amm = String(f).match(/^(?:\(NH4\)(\d+)|NH4(?=[A-Z(]))(.+)$/); // sali di ammonio: NH4+ e anione separati
 if (amm) {
  var kA = amm[1] ? +amm[1] : 1, resto = amm[2], an = resto.replace(/^\((.+)\)(\d+)$/, '$1'), nA = resto === an ? 1 : +resto.match(/(\d+)$/)[1];
  var qa = (p.q - kA) / nA;
  if (qa === Math.floor(qa) && qa < 0) {
   var sAn = noSpecie(an + '^' + (qa === -1 ? '' : -qa) + '-'), sNH = noSpecie('NH4^+');
   if (sAn.ok) {
    var vv = {}, rg = {}, pt = [{ ione: 'NH4^+', val: sNH.val, n: kA }, { ione: an + '^' + (qa === -1 ? '' : -qa) + '-', val: sAn.val, n: nA }];
    el.forEach(function (e) { // media pesata sugli atomi (N può comparire in entrambi gli ioni)
     var s0 = fr(0), cnt = 0; pt.forEach(function (x) { var a = parse(x.ione).atomi[e] || 0; if (a) { s0 = fadd(s0, fmul(x.val[e], fr(a * x.n))); cnt += a * x.n; } });
     vv[e] = fdiv(s0, fr(cnt)); rg[e] = pt.filter(function (x) { return x.val[e]; }).map(function (x) { return 'in ' + bella(x.ione) + ': ' + fstr(x.val[e]); }).join('; ');
    });
    return { val: vv, regola: rg, ordine: el, ok: true, medio: pt.every(function (x) { return x.val.N; }), parti: pt, ione: 'NH4^+' };
   }
  }
 }
 var nota = function (e, v, r) { val[e] = fr(v); regola[e] = r; };
 if (el.length === 1) {
  var e0 = el[0];
  if (!p.q) { nota(e0, 0, 'elemento allo stato libero: n.o. 0'); }
  else { val[e0] = fr(p.q, p.atomi[e0]); regola[e0] = p.atomi[e0] === 1 ? 'ione monoatomico: n.o. = carica' : 'carica ripartita sugli atomi: ' + p.q + '/' + p.atomi[e0]; }
  return { val: val, regola: regola, ordine: el, medio: val[e0].d !== 1, ok: true, eq: null };
 }
 var soloMetalliEH = el.every(function (e) { return e === 'H' || METALLI.indexOf(e) >= 0; });
 var incognite = function () { return el.filter(function (e) { return !val[e]; }); };
 var regole = [
  function (e) { return e === 'F' ? [-1, 'F vale sempre −1'] : null; },
  function (e) { return ALC.indexOf(e) >= 0 ? [1, 'metallo alcalino: +1'] : ALT.indexOf(e) >= 0 ? [2, 'metallo alcalino-terroso: +2'] : null; },
  function (e) { return e === 'H' ? (soloMetalliEH ? [-1, 'H legato a un metallo (idruro): −1'] : [1, 'H vale +1']) : null; },
  function (e) { return e === 'O' ? [-2, 'O vale −2 (salvo perossidi, superossidi e OF₂)'] : null; }
 ];
 for (var r = 0; r < regole.length && incognite().length > 1; r++) {
  incognite().forEach(function (e) { if (incognite().length > 1) { var x = regole[r](e); if (x) nota(e, x[0], x[1]); } });
 }
 if (incognite().length > 1 && !p.atomi.O && !p.atomi.F) { // alogeni −1, solo il più elettronegativo
  var al = incognite().filter(function (e) { return ['Cl', 'Br', 'I'].indexOf(e) >= 0; }).sort(function (a, b) { return EN[b] - EN[a]; });
  if (al.length) nota(al[0], -1, 'alogeno legato a un elemento meno elettronegativo: −1');
 }
 var inc = incognite();
 if (inc.length > 1) { // separa uno ione poliatomico noto
  for (var i = 0; i < ANIONI_NOTI.length; i++) {
   var a = parse(ANIONI_NOTI[i]), resto = {}, k = null, okk = true, e;
   for (e in a.atomi) { if (!p.atomi[e]) { okk = false; break; } var kk = p.atomi[e] / a.atomi[e]; if (k === null || kk < k) k = kk; }
   if (!okk || k < 1 || k !== Math.floor(k)) continue;
   for (e in p.atomi) resto[e] = p.atomi[e] - (a.atomi[e] || 0) * k;
   var cat = Object.keys(resto).filter(function (x) { return resto[x] > 0; });
   if (cat.length !== 1) continue;
   if (inc.indexOf(cat[0]) < 0) continue;
   var sa = noSpecie(ANIONI_NOTI[i]);
   if (!sa.ok || sa.medio) continue;
   var qc = fr(p.q - a.q * k, resto[cat[0]]);
   if (qc.d !== 1) continue;
   var vv = {}, rg = {}, x;
   for (x in sa.val) { vv[x] = sa.val[x]; rg[x] = 'nello ione ' + bella(ANIONI_NOTI[i]) + ': ' + sa.regola[x]; }
   vv[cat[0]] = qc; rg[cat[0]] = 'catione: ' + bella(ANIONI_NOTI[i]) + ' ha carica ' + a.q + ', quindi ' + cat[0] + ' = ' + fstr(qc);
   // coerenza: gli elementi già noti devono avere lo stesso valore
   var coer = true; for (x in val) if (vv[x] && fval(vv[x]) !== fval(val[x])) coer = false;
   if (!coer) continue;
   return { val: vv, regola: rg, ordine: el, medio: false, ok: true, ione: ANIONI_NOTI[i], eq: null };
  }
  return { val: val, regola: regola, ordine: el, ok: false, motivo: 'restano più elementi incogniti: servono la struttura o lo ione' };
 }
 if (inc.length === 0) { // tutti assegnati: controlla la somma
  var s0 = fr(0); el.forEach(function (e) { s0 = fadd(s0, fmul(val[e], fr(p.atomi[e]))); });
  return { val: val, regola: regola, ordine: el, ok: s0.n === p.q * s0.d, medio: false, eq: null };
 }
 var x0 = inc[0], somma = fr(0);
 el.forEach(function (e) { if (e !== x0) somma = fadd(somma, fmul(val[e], fr(p.atomi[e]))); });
 val[x0] = fdiv(fsub(fr(p.q), somma), fr(p.atomi[x0]));
 regola[x0] = 'dalla somma: ' + el.map(function (e) { return (p.atomi[e] > 1 ? p.atomi[e] + '·' : '') + (e === x0 ? 'x' : '(' + fstr(val[e]) + ')'); }).join(' + ') + ' = ' + p.q + ' → x = ' + fstr(val[x0]);
 return { val: val, regola: regola, ordine: el, ok: true, medio: val[x0].d !== 1, incognita: x0 };
}

/* ---------------- nomenclatura ----------------
 * Convenzioni delle slide 8 della docente: per gli ossoanioni il nome "Stock" è radice-ato + n.o. (solfato(VI), nitrato(III),
 * clorato(I)), è la forma usata nei test d'esame; tradizionale -ito/-ato; IUPAC con prefissi (tetraossosolfato(VI)).
 * Cationi con più n.o.: ferro(II)/ferroso, ferro(III)/ferrico (-oso n.o. basso, -ico alto). */
var CATIONI = [
 { f: 'Na', q: 1, n: 'sodio' }, { f: 'K', q: 1, n: 'potassio' }, { f: 'Li', q: 1, n: 'litio' }, { f: 'Ag', q: 1, n: 'argento' },
 { f: 'NH4', q: 1, n: 'ammonio', poli: true }, { f: 'Mg', q: 2, n: 'magnesio' }, { f: 'Ca', q: 2, n: 'calcio' }, { f: 'Ba', q: 2, n: 'bario' },
 { f: 'Zn', q: 2, n: 'zinco' }, { f: 'Al', q: 3, n: 'alluminio' },
 { f: 'Fe', q: 2, n: 'ferro', t: 'ferroso' }, { f: 'Fe', q: 3, n: 'ferro', t: 'ferrico' },
 { f: 'Cu', q: 1, n: 'rame', t: 'rameoso' }, { f: 'Cu', q: 2, n: 'rame', t: 'rameico' },
 { f: 'Pb', q: 2, n: 'piombo', t: 'piomboso' }, { f: 'Pb', q: 4, n: 'piombo', t: 'piombico' },
 { f: 'Sn', q: 2, n: 'stagno', t: 'stannoso' }, { f: 'Sn', q: 4, n: 'stagno', t: 'stannico' },
 { f: 'Co', q: 2, n: 'cobalto', t: 'cobaltoso' }, { f: 'Co', q: 3, n: 'cobalto', t: 'cobaltico' },
 { f: 'Cr', q: 2, n: 'cromo', t: 'cromoso' }, { f: 'Cr', q: 3, n: 'cromo', t: 'cromico' }
];
var ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
// s = nome della docente (radice-ato + n.o.), t = tradizionale, i = IUPAC con prefissi (tabella slide 8 pag. 7), a = acido corrispondente
var ANIONI = [
 { f: 'F', q: -1, s: 'fluoruro', t: 'fluoruro', a: 'acido fluoridrico' }, { f: 'Cl', q: -1, s: 'cloruro', t: 'cloruro', a: 'acido cloridrico' },
 { f: 'Br', q: -1, s: 'bromuro', t: 'bromuro', a: 'acido bromidrico' }, { f: 'I', q: -1, s: 'ioduro', t: 'ioduro', a: 'acido iodidrico' },
 { f: 'S', q: -2, s: 'solfuro', t: 'solfuro', a: 'acido solfidrico' }, { f: 'O', q: -2, s: 'ossido', t: 'ossido' },
 { f: 'OH', q: -1, s: 'idrossido', t: 'idrossido', poli: true }, { f: 'CN', q: -1, s: 'cianuro', t: 'cianuro', poli: true },
 { f: 'HS', q: -1, s: 'idrogenosolfuro', t: 'idrogenosolfuro', poli: true },
 { f: 'CO3', q: -2, s: 'carbonato(IV)', t: 'carbonato', i: 'triossocarbonato', a: 'acido carbonico', poli: true },
 { f: 'HCO3', q: -1, s: 'idrogenocarbonato(IV)', t: 'bicarbonato', i: 'idrogenotriossocarbonato', poli: true },
 { f: 'NO2', q: -1, s: 'nitrato(III)', t: 'nitrito', i: 'diossonitrato(III)', a: 'acido nitroso', poli: true },
 { f: 'NO3', q: -1, s: 'nitrato(V)', t: 'nitrato', i: 'triossonitrato(V)', a: 'acido nitrico', poli: true },
 { f: 'SO3', q: -2, s: 'solfato(IV)', t: 'solfito', i: 'triossosolfato(IV)', a: 'acido solforoso', poli: true },
 { f: 'HSO3', q: -1, s: 'idrogenosolfato(IV)', t: 'bisolfito', i: 'idrogenotriossosolfato(IV)', poli: true },
 { f: 'SO4', q: -2, s: 'solfato(VI)', t: 'solfato', i: 'tetraossosolfato(VI)', a: 'acido solforico', poli: true },
 { f: 'HSO4', q: -1, s: 'idrogenosolfato(VI)', t: 'bisolfato', i: 'idrogenotetraossosolfato(VI)', poli: true },
 { f: 'PO4', q: -3, s: 'fosfato(V)', t: 'fosfato', i: 'tetraossofosfato(V)', a: 'acido (orto)fosforico', poli: true },
 { f: 'ClO', q: -1, s: 'clorato(I)', t: 'ipoclorito', i: 'monossoclorato(I)', a: 'acido ipocloroso', poli: true },
 { f: 'ClO2', q: -1, s: 'clorato(III)', t: 'clorito', i: 'diossoclorato(III)', a: 'acido cloroso', poli: true },
 { f: 'ClO3', q: -1, s: 'clorato(V)', t: 'clorato', i: 'triossoclorato(V)', a: 'acido clorico', poli: true },
 { f: 'ClO4', q: -1, s: 'clorato(VII)', t: 'perclorato', i: 'tetraossoclorato(VII)', a: 'acido perclorico', poli: true },
 { f: 'MnO4', q: -1, t: 'permanganato', poli: true }, { f: 'CrO4', q: -2, t: 'cromato', poli: true }, { f: 'Cr2O7', q: -2, t: 'dicromato', poli: true }
];
var PREF = ['', 'mono', 'di', 'tri', 'tetra', 'penta', 'esa', 'epta'];
function pref(k, parola, mono) { var p = k === 1 ? (mono ? 'mono' : '') : PREF[k]; if (p && /[ao]$/.test(p) && /^o/.test(parola)) p = p.slice(0, -1); return p + parola; }
function multiValente(c) { return CATIONI.filter(function (x) { return x.f === c.f; }).length > 1; }
function nomeCatStock(c) { return multiValente(c) ? c.n + '(' + ROM[c.q] + ')' : c.n; }
function indici(c, a) { var L = lcm(c.q, -a.q); return [L / c.q, L / -a.q]; }
function formulaSale(c, a) {
 var k = indici(c, a), parte = function (ion, n) { return n === 1 ? ion.f : ion.poli ? '(' + ion.f + ')' + n : ion.f + n; };
 return parte(c, k[0]) + parte(a, k[1]);
}
function nomiSale(c, a) {
 var k = indici(c, a), out = {};
 if (a.s) out.stock = a.s + ' di ' + nomeCatStock(c);
 out.trad = c.t ? a.t + ' ' + c.t : a.t + ' di ' + c.n;
 if (!a.poli && !c.poli) out.prefissi = pref(k[1], a.t, multiValente(c)) + ' di ' + pref(k[0], c.n, false);
 return out;
}
/* composti molecolari e acidi (slide 8 pag. 9–14, 8 bis): nomi controllati nei test con il n.o. calcolato */
var MOLECOLARI = [
 { f: 'CO', p: 'monossido di carbonio', s: 'ossido di carbonio(II)', t: 'ossido di carbonio', el: 'C' },
 { f: 'CO2', p: 'diossido di carbonio', s: 'ossido di carbonio(IV)', t: 'anidride carbonica', el: 'C' },
 { f: 'SO2', p: 'diossido di zolfo', s: 'ossido di zolfo(IV)', t: 'anidride solforosa', el: 'S' },
 { f: 'SO3', p: 'triossido di zolfo', s: 'ossido di zolfo(VI)', t: 'anidride solforica', el: 'S' },
 { f: 'N2O5', p: 'pentossido di diazoto', s: 'ossido di azoto(V)', t: 'anidride nitrica', el: 'N' },
 { f: 'N2O3', p: 'triossido di diazoto', s: 'ossido di azoto(III)', t: 'anidride nitrosa', el: 'N' },
 { f: 'Cl2O', p: 'monossido di dicloro', s: 'ossido di cloro(I)', t: 'anidride ipoclorosa', el: 'Cl' },
 { f: 'Cl2O3', p: 'triossido di dicloro', s: 'ossido di cloro(III)', t: 'anidride clorosa', el: 'Cl' },
 { f: 'Cl2O5', p: 'pentossido di dicloro', s: 'ossido di cloro(V)', t: 'anidride clorica', el: 'Cl' },
 { f: 'Cl2O7', p: 'eptossido di dicloro', s: 'ossido di cloro(VII)', t: 'anidride perclorica', el: 'Cl' },
 { f: 'H2SO4', s: 'solfato(VI) di idrogeno', t: 'acido solforico', el: 'S' }, { f: 'H2SO3', s: 'solfato(IV) di idrogeno', t: 'acido solforoso', el: 'S' },
 { f: 'HNO3', s: 'nitrato(V) di idrogeno', t: 'acido nitrico', el: 'N' }, { f: 'HNO2', s: 'nitrato(III) di idrogeno', t: 'acido nitroso', el: 'N' },
 { f: 'HClO', s: 'clorato(I) di idrogeno', t: 'acido ipocloroso', el: 'Cl' }, { f: 'HClO2', s: 'clorato(III) di idrogeno', t: 'acido cloroso', el: 'Cl' },
 { f: 'HClO3', s: 'clorato(V) di idrogeno', t: 'acido clorico', el: 'Cl' }, { f: 'HClO4', s: 'clorato(VII) di idrogeno', t: 'acido perclorico', el: 'Cl' },
 { f: 'H2CO3', s: 'carbonato(IV) di idrogeno', t: 'acido carbonico', el: 'C' }, { f: 'H3PO4', s: 'fosfato(V) di idrogeno', t: 'acido (orto)fosforico', el: 'P' },
 { f: 'HCl', s: 'cloruro di idrogeno', t: 'acido cloridrico', el: 'Cl' }, { f: 'HF', s: 'fluoruro di idrogeno', t: 'acido fluoridrico', el: 'F' },
 { f: 'H2S', s: 'solfuro di diidrogeno', t: 'acido solfidrico', el: 'S' },
 { f: 'NH3', t: 'ammoniaca', el: 'N' }, { f: 'CH4', t: 'metano', el: 'C' }, { f: 'H2O2', t: 'perossido di idrogeno (acqua ossigenata)', el: 'O' }
];

/* ---------------- bilanciamento (atomi + carica) ----------------
 * Coefficienti = vettore del nucleo della matrice (righe: elementi e carica; colonne: specie, prodotti con segno −),
 * con aritmetica razionale esatta. Se il nucleo ha dimensione > 1 la sola conservazione non basta (servono le semireazioni). */
function nucleo(M) { // M: righe di interi; restituisce una base del nucleo (vettori razionali)
 var r = M.length, c = M[0].length, A = M.map(function (row) { return row.map(function (x) { return fr(x); }); }), piv = [], riga = 0, j, i, k;
 for (j = 0; j < c && riga < r; j++) {
  var p = -1; for (i = riga; i < r; i++) if (A[i][j].n !== 0) { p = i; break; }
  if (p < 0) continue;
  var t = A[p]; A[p] = A[riga]; A[riga] = t;
  var inv = A[riga][j]; for (k = 0; k < c; k++) A[riga][k] = fdiv(A[riga][k], inv);
  for (i = 0; i < r; i++) if (i !== riga && A[i][j].n !== 0) { var f = A[i][j]; for (k = 0; k < c; k++) A[i][k] = fsub(A[i][k], fmul(f, A[riga][k])); }
  piv.push(j); riga++;
 }
 var liberi = []; for (j = 0; j < c; j++) if (piv.indexOf(j) < 0) liberi.push(j);
 return liberi.map(function (lj) {
  var v = []; for (j = 0; j < c; j++) v.push(fr(j === lj ? 1 : 0));
  piv.forEach(function (pj, ri) { v[pj] = fr(-A[ri][lj].n, A[ri][lj].d); });
  return v;
 });
}
function interi(v) { var D = v.reduce(function (a, x) { return lcm(a, x.d); }, 1), w = v.map(function (x) { return x.n * D / x.d; }), G = w.reduce(function (a, x) { return gcd(a, x); }, 0) || 1; return w.map(function (x) { return x / G; }); }
function matrice(r, p) {
 var sp = r.concat(p).map(parse), el = {};
 sp.forEach(function (s) { for (var e in s.atomi) el[e] = 1; });
 var righe = Object.keys(el).map(function (e) { return sp.map(function (s, j) { return (s.atomi[e] || 0) * (j < r.length ? 1 : -1); }); });
 if (sp.some(function (s) { return s.q; })) righe.push(sp.map(function (s, j) { return s.q * (j < r.length ? 1 : -1); }));
 return { M: righe, el: Object.keys(el) };
}
function bilancia(r, p) {
 var m = matrice(r, p), N = nucleo(m.M);
 if (N.length !== 1) return { ok: false, dim: N.length, motivo: N.length === 0 ? 'nessuna combinazione bilancia atomi e carica: controlla le formule' : 'la conservazione di atomi e carica ammette più soluzioni: bilancia con le semireazioni' };
 var c = interi(N[0]); if (c[0] < 0) c = c.map(function (x) { return -x; });
 if (c.some(function (x) { return x <= 0; })) return { ok: false, dim: 1, motivo: 'una specie risulta dalla parte sbagliata della freccia (coefficiente ≤ 0)' };
 return { ok: true, c: c, r: r.map(function (f, i) { return [c[i], f]; }), p: p.map(function (f, i) { return [c[r.length + i], f]; }) };
}
/* conteggio di atomi e carica a sinistra e a destra con coefficienti dati (per lo strumento "bilancia" e i test) */
function conteggio(r, p, cr, cp) {
 var tot = function (L, C) { var o = { q: 0 }; L.forEach(function (f, i) { var s = parse(f); for (var e in s.atomi) o[e] = (o[e] || 0) + s.atomi[e] * C[i]; o.q += s.q * C[i]; }); return o; };
 var a = tot(r, cr), b = tot(p, cp), el = {}, e;
 for (e in a) el[e] = 1; for (e in b) el[e] = 1;
 var righe = Object.keys(el).filter(function (x) { return x !== 'q'; }).map(function (x) { return { el: x, sx: a[x] || 0, dx: b[x] || 0 }; });
 var carica = r.concat(p).some(function (f) { return parse(f).q; });
 if (carica) righe.push({ el: 'carica', sx: a.q, dx: b.q });
 return { righe: righe, ok: righe.every(function (x) { return x.sx === x.dx; }) };
}

/* ---------------- semireazioni (metodo della docente, esercitazione 3 e slide 9 pag. 24–27) ----------------
 * 1 bilancio degli atomi dell'elemento che cambia n.o.; 2 elettroni (Δn.o. × atomi); 3 carica con H+ (acido) o OH− (basico);
 * 4 masse con H2O. Le specie della semireazione devono contenere solo l'elemento redox, O e H. */
function elRedox(X, Y) {
 var a = parse(X).atomi, b = parse(Y).atomi, e = Object.keys(a).filter(function (x) { return x !== 'O' && x !== 'H' && b[x]; })[0];
 return e || (a.O && b.O ? 'O' : a.H && b.H ? 'H' : undefined); // es. H2O2 -> O2: l'elemento redox è l'ossigeno
}
function semireazione(X, Y, amb) {
 var E = elRedox(X, Y), px = parse(X), py = parse(Y);
 if (!E) return { ok: false, motivo: 'manca un elemento comune' };
 var L = lcm(px.atomi[E], py.atomi[E]), a = L / px.atomi[E], b = L / py.atomi[E];
 var nx = noSpecie(X).val[E], ny = noSpecie(Y).val[E];
 var dE = fmul(fsub(ny, nx), fr(L)); if (dE.d !== 1) return { ok: false, motivo: 'variazione di n.o. non intera' };
 var ne = dE.n; // >0 ossidazione (elettroni a destra), <0 riduzione (elettroni a sinistra)
 var passi = [];
 var sx = [[a, X]], dx = [[b, Y]];
 passi.push({ t: 'Atomi di ' + E + ': ' + (a > 1 ? a + ' ' : '') + bella(X) + ' → ' + (b > 1 ? b + ' ' : '') + bella(Y) + ' (n.o. ' + fstr(nx) + ' → ' + fstr(ny) + ')', eq: copia() });
 if (ne > 0) dx.push([ne, 'e^-']); else if (ne < 0) sx.push([-ne, 'e^-']);
 passi.push({ t: ne > 0 ? 'Ossidazione: ' + E + ' cede ' + ne + ' e⁻ (elettroni a destra)' : 'Riduzione: ' + E + ' acquista ' + (-ne) + ' e⁻ (elettroni a sinistra)', eq: copia() });
 var q = function (L2) { return L2.reduce(function (s, x) { return s + x[0] * parse(x[1]).q; }, 0); };
 var dq = q(sx) - q(dx); // da compensare
 if (amb === 'basico') { if (dq > 0) sx.push([dq, 'OH^-']); else if (dq < 0) dx.push([-dq, 'OH^-']); }
 else { if (dq > 0) dx.push([dq, 'H^+']); else if (dq < 0) sx.push([-dq, 'H^+']); }
 passi.push({ t: 'Carica: ' + (dq === 0 ? 'già pari' : 'si aggiungono ' + Math.abs(dq) + (amb === 'basico' ? ' OH⁻' : ' H⁺') + ' a ' + ((amb === 'basico') === (dq > 0) ? 'sinistra' : 'destra')), eq: copia() });
 var cnt = function (L2, e) { return L2.reduce(function (s, x) { return s + x[0] * (parse(x[1]).atomi[e] || 0); }, 0); };
 var dH = cnt(dx, 'H') - cnt(sx, 'H'); // H mancanti a sinistra
 if (dH % 2) return { ok: false, motivo: 'H dispari: impossibile con H2O' };
 if (dH > 0) sx.push([dH / 2, 'H2O']); else if (dH < 0) dx.push([-dH / 2, 'H2O']);
 passi.push({ t: 'Masse: ' + (dH === 0 ? 'H e O già pari' : 'si aggiungono ' + Math.abs(dH / 2) + ' H₂O a ' + (dH > 0 ? 'sinistra' : 'destra')), eq: copia() });
 var ok = cnt(sx, 'O') === cnt(dx, 'O') && cnt(sx, 'H') === cnt(dx, 'H') && q(sx) === q(dx) && cnt(sx, E) === cnt(dx, E);
 return { ok: ok, r: sx, p: dx, e: Math.abs(ne), tipo: ne > 0 ? 'ossidazione' : 'riduzione', E: E, nx: nx, ny: ny, passi: passi };
 function copia() { return { r: sx.map(function (x) { return x.slice(); }), p: dx.map(function (x) { return x.slice(); }) }; }
}
/* somma di due semireazioni (una riduzione e una ossidazione) con mcm degli elettroni, poi semplifica */
function redox(rid, oss, amb) {
 var R = semireazione(rid[0], rid[1], amb), O = semireazione(oss[0], oss[1], amb);
 if (!R.ok || !O.ok) return { ok: false, r: [], p: [], motivo: (R.motivo || O.motivo || 'semireazione non bilanciabile') };
 if (R.tipo !== 'riduzione' || O.tipo !== 'ossidazione') return { ok: false, r: [], p: [], motivo: 'controlla quale specie si riduce e quale si ossida' };
 var L = lcm(R.e, O.e), kr = L / R.e, ko = L / O.e, net = {};
 var add = function (L2, k, s) { L2.forEach(function (x) { net[x[1]] = (net[x[1]] || 0) + s * k * x[0]; }); };
 add(R.r, kr, 1); add(R.p, kr, -1); add(O.r, ko, 1); add(O.p, ko, -1);
 var sx = [], dx = [];
 Object.keys(net).forEach(function (f) { if (f === 'e^-') return; if (net[f] > 0) sx.push([net[f], f]); else if (net[f] < 0) dx.push([-net[f], f]); });
 var G = sx.concat(dx).reduce(function (a, x) { return gcd(a, x[0]); }, 0);
 sx.forEach(function (x) { x[0] /= G; }); dx.forEach(function (x) { x[0] /= G; });
 var ord = function (A) { var o = ['H2O', 'H^+', 'OH^-']; return A.sort(function (a, b) { return o.indexOf(a[1]) - o.indexOf(b[1]); }); };
 sx = ord(sx); dx = ord(dx);
 var chk = conteggio(sx.map(function (x) { return x[1]; }), dx.map(function (x) { return x[1]; }), sx.map(function (x) { return x[0]; }), dx.map(function (x) { return x[0]; }));
 return { ok: chk.ok, rid: R, oss: O, kr: kr, ko: ko, e: L / G, G: G, r: sx, p: dx, ossidante: rid[0], riducente: oss[0] };
}

/* ---------------- stechiometria ---------------- */
function limitante(eq, moli) { // eq: {r:[[coef,f]],p:[[coef,f]]}; moli: {f: mol} dei reagenti
 var xi = Infinity, lim = null;
 eq.r.forEach(function (x) { var v = moli[x[1]] / x[0]; if (v < xi - 1e-15) { xi = v; lim = x[1]; } });
 var res = {}, prod = {};
 eq.r.forEach(function (x) { res[x[1]] = moli[x[1]] - x[0] * xi; if (Math.abs(res[x[1]]) < 1e-12) res[x[1]] = 0; });
 eq.p.forEach(function (x) { prod[x[1]] = x[0] * xi; });
 return { xi: xi, lim: lim, resta: res, prodotti: prod, rapporti: eq.r.map(function (x) { return [x[1], moli[x[1]] / x[0]]; }) };
}
function combustione(f) { // CxHyOz (+ eventualmente N come N2) completa a CO2 e H2O
 var a = parse(f).atomi, x = a.C || 0, y = a.H || 0, z = a.O || 0;
 var o2 = fr(4 * x + y - 2 * z, 4); // per mole di combustibile
 var r = bilancia([f, 'O2'], ['CO2', 'H2O'].concat(a.N ? ['N2'] : []));
 return { O2: fval(o2), CO2: x, H2O: y / 2, eq: r };
}

/* ---------------- problemi del blocco: soluzioni passo per passo ----------------
 * Ogni problema restituisce {passi:[testo], ris:[{id, lab, v, u, tol}]} con i valori calcolati da qui. */
var R_GAS = 0.082057; // L·atm/(mol·K)
function n3(x, c) { c = c || 3; if (x === 0) return '0'; var e = Math.floor(Math.log10(Math.abs(x))); var d = Math.max(0, c - 1 - e); return d > 8 ? x.toExponential(c - 1).replace('.', ',') : x.toFixed(d).replace('.', ','); }
function M(f) { return massaMolare(f); }
function stechio(eqR, eqP, masse, cerca) {
 var b = bilancia(eqR, eqP), mol = {}, passi = [];
 passi.push('Reazione bilanciata: ' + bellaEq(b));
 Object.keys(masse).forEach(function (f) { mol[f] = masse[f] / M(f); passi.push('n(' + bella(f) + ') = ' + n3(masse[f]) + ' g / ' + n3(M(f), 5) + ' g/mol = ' + n3(mol[f], 4) + ' mol'); });
 var L = limitante(b, mol);
 passi.push('Moli divise per i coefficienti: ' + L.rapporti.map(function (x) { return bella(x[0]) + ' ' + n3(x[1], 4); }).join(' · ') + ' → limitante: ' + bella(L.lim));
 return { b: b, mol: mol, L: L, passi: passi };
}
var PROBLEMI = {
 'P3.1': function () {
  var s = stechio(['NH3', 'NaClO'], ['N2H4', 'NaCl', 'H2O'], { NH3: 9, NaClO: 15 });
  var nNaCl = s.L.prodotti.NaCl, m = nNaCl * M('NaCl');
  s.passi.push('NaCl: ' + n3(nNaCl, 4) + ' mol × ' + n3(M('NaCl'), 4) + ' g/mol = ' + n3(m) + ' g');
  return { passi: s.passi, ris: [{ id: 'a', lab: 'massa di NaCl', v: m, u: 'g' }] };
 },
 'P3.2': function () {
  var s = stechio(['KIO4', 'KI', 'HCl'], ['KCl', 'I2', 'H2O'], { KIO4: 23.0, KI: 125, HCl: 28.0 });
  var n = s.L.prodotti.I2, m = n * M('I2');
  s.passi.push('I₂: ' + n3(n, 4) + ' mol × ' + n3(M('I2'), 5) + ' g/mol = ' + n3(m) + ' g (la docente: 97,5 g)');
  return { passi: s.passi, ris: [{ id: 'a', lab: 'massa di I₂', v: m, u: 'g' }] };
 },
 'P3.3': function () {
  var s = stechio(['Al', 'Cl2'], ['AlCl3'], { Al: 2.80, Cl2: 4.25 });
  var mP = s.L.prodotti.AlCl3 * M('AlCl3'), mR = s.L.resta.Al * M('Al');
  s.passi.push('AlCl₃: ' + n3(s.L.prodotti.AlCl3, 4) + ' mol × ' + n3(M('AlCl3'), 5) + ' g/mol = ' + n3(mP) + ' g');
  s.passi.push('Al consumato: ' + n3(s.mol.Al - s.L.resta.Al, 4) + ' mol; resta ' + n3(s.L.resta.Al, 4) + ' mol = ' + n3(mR) + ' g');
  return { passi: s.passi, ris: [{ id: 'a', lab: 'reagente limitante', v: 'Cl2', u: '' }, { id: 'b1', lab: 'massa di AlCl₃', v: mP, u: 'g' }, { id: 'b2', lab: 'Al in eccesso che resta', v: mR, u: 'g' }] };
 },
 'P3.4': function () {
  var s = stechio(['Cu', 'AgNO3'], ['Cu(NO3)2', 'Ag'], { Cu: 19.0, AgNO3: 125 });
  var mR = s.L.resta.AgNO3 * M('AgNO3'), mAg = s.L.prodotti.Ag * M('Ag');
  s.passi.push('AgNO₃ che resta: ' + n3(s.L.resta.AgNO3, 3) + ' mol × ' + n3(M('AgNO3'), 5) + ' g/mol = ' + n3(mR) + ' g (la docente: 23,4 g)');
  s.passi.push('Ag: ' + n3(s.L.prodotti.Ag, 4) + ' mol × ' + n3(M('Ag'), 5) + ' g/mol = ' + n3(mAg) + ' g');
  return { passi: s.passi, ris: [{ id: 'a', lab: 'AgNO₃ in eccesso che resta', v: mR, u: 'g' }, { id: 'b', lab: 'massa di Ag', v: mAg, u: 'g' }] };
 },
 'P3.5': function () {
  var r = redox(['CrO4^2-', 'Cr^3+'], ['H2C2O4', 'CO2'], 'acido'), cr = coef(r, 'CrO4^2-'), ox = coef(r, 'H2C2O4');
  var nCr = 0.040 * 0.025, nOx = nCr * ox / cr, C = nOx / 0.010;
  return { passi: passiRedox(r).concat(['n(CrO₄²⁻) = 0,040 L × 0,025 mol/L = ' + n3(nCr) + ' mol', 'n(H₂C₂O₄) = ' + n3(nCr) + ' × ' + ox + '/' + cr + ' = ' + n3(nOx) + ' mol', 'C = ' + n3(nOx) + ' mol / 0,010 L = ' + n3(C) + ' M (la docente: 0,15 M)']),
   ris: [{ id: 'a', lab: 'concentrazione dell\'acido ossalico', v: C, u: 'M' }] };
 },
 'P3.6': function () {
  var r = redox(['MnO4^-', 'Mn^2+'], ['H2O2', 'O2'], 'acido'), mn = coef(r, 'MnO4^-'), pe = coef(r, 'H2O2');
  var nP = 10.0 / M('H2O2'), nK = nP * mn / pe, m = nK * M('KMnO4');
  return { passi: passiRedox(r).concat(['n(H₂O₂) = 10,0 / ' + n3(M('H2O2'), 4) + ' = ' + n3(nP, 4) + ' mol', 'n(KMnO₄) = ' + n3(nP, 4) + ' × ' + mn + '/' + pe + ' = ' + n3(nK, 4) + ' mol', 'massa = ' + n3(nK, 4) + ' × ' + n3(M('KMnO4'), 5) + ' = ' + n3(m, 4) + ' g (la docente: 18,58 g)']),
   ris: [{ id: 'a', lab: 'massa di KMnO₄', v: m, u: 'g' }] };
 },
 'P3.7': function () {
  var b = bilancia(['H2SO4', 'KI'], ['K2SO4', 'K2S', 'I2', 'H2O']), nA = 0.250 * 0.34, nK = 120 / M('KI');
  var L = limitante(b, { H2SO4: nA, KI: nK }), m = L.prodotti.I2 * M('I2');
  return { passi: ['Reazione bilanciata (S da +6 a −2, I da −1 a 0): ' + bellaEq(b), 'n(KI) = 120 / ' + n3(M('KI'), 5) + ' = ' + n3(nK, 4) + ' mol; n(H₂SO₄) = 0,250 L × 0,34 M = ' + n3(nA) + ' mol',
   'Moli / coefficienti: ' + L.rapporti.map(function (x) { return bella(x[0]) + ' ' + n3(x[1], 4); }).join(' · ') + ' → limitante ' + bella(L.lim), 'I₂ = ' + n3(L.prodotti.I2, 3) + ' mol × ' + n3(M('I2'), 5) + ' g/mol = ' + n3(m, 4) + ' g (la docente: 21,57 g)'],
   ris: [{ id: 'a', lab: 'massa di I₂', v: m, u: 'g' }] };
 },
 'P3.8': function () {
  var a = redox(['Cr2O7^2-', 'Cr^3+'], ['Fe^2+', 'Fe^3+'], 'acido'), b = redox(['MnO4^-', 'MnO2'], ['I^-', 'I2'], 'basico'), c = redox(['Br2', 'Br^-'], ['Br2', 'BrO3^-'], 'basico');
  return { passi: ['a) ' + bellaEq(a) + ' · ossidante Cr₂O₇²⁻, riducente Fe²⁺, ' + a.e + ' e⁻', 'b) ' + bellaEq(b) + ' · ossidante MnO₄⁻, riducente I⁻, ' + b.e + ' e⁻', 'c) ' + bellaEq(c) + ' · Br₂ è sia ossidante sia riducente (dismutazione), ' + c.e + ' e⁻'],
   ris: [{ id: 'a', lab: 'elettroni scambiati in a)', v: a.e, u: '' }, { id: 'b', lab: 'elettroni scambiati in b)', v: b.e, u: '' }, { id: 'c', lab: 'elettroni scambiati in c)', v: c.e, u: '' }], eq: { a: a, b: b, c: c } };
 },
 'P3.9': function () {
  var nBa = 0.0500 * 0.200, nS = 0.0300 * 0.300, V = 0.0800, b = bilancia(['BaCl2', 'Na2SO4'], ['BaSO4', 'NaCl']);
  var L = limitante(b, { BaCl2: nBa, Na2SO4: nS }), m = L.prodotti.BaSO4 * M('BaSO4');
  var ba = L.resta.BaCl2 / V, cl = 2 * nBa / V, na = 2 * nS / V;
  return { passi: ['Molecolare: ' + bellaEq(b) + '; ionica netta: Ba²⁺ + SO₄²⁻ → BaSO₄(s)', 'n(Ba²⁺) = 0,0500 × 0,200 = ' + n3(nBa) + ' mol; n(SO₄²⁻) = 0,0300 × 0,300 = ' + n3(nS) + ' mol → limitante ' + bella(L.lim),
   'BaSO₄ = ' + n3(L.prodotti.BaSO4) + ' mol × ' + n3(M('BaSO4'), 5) + ' g/mol = ' + n3(m) + ' g', 'Volume finale 80,0 mL: [Ba²⁺] = ' + n3(L.resta.BaCl2) + '/0,0800 = ' + n3(ba) + ' M; [Cl⁻] = ' + n3(cl) + ' M; [Na⁺] = ' + n3(na) + ' M; [SO₄²⁻] ≈ 0'],
   ris: [{ id: 'b', lab: 'massa di BaSO₄', v: m, u: 'g' }, { id: 'c1', lab: '[Ba²⁺] finale', v: ba, u: 'M' }, { id: 'c2', lab: '[Cl⁻] finale', v: cl, u: 'M' }, { id: 'c3', lab: '[Na⁺] finale', v: na, u: 'M' }] };
 },
 'P3.10': function () {
  var r = redox(['MnO4^-', 'Mn^2+'], ['Fe^2+', 'Fe^3+'], 'acido'), k = coef(r, 'Fe^2+') / coef(r, 'MnO4^-');
  var nMn = 0.0184 * 0.0200, nFe = nMn * k, C = nFe / 0.0250, m = nFe * M('FeSO4');
  return { passi: passiRedox(r).concat(['n(MnO₄⁻) = 0,0184 L × 0,0200 M = ' + n3(nMn) + ' mol', 'n(Fe²⁺) = ' + k + ' × ' + n3(nMn) + ' = ' + n3(nFe) + ' mol → [Fe²⁺] = ' + n3(nFe) + '/0,0250 L = ' + n3(C) + ' M', 'FeSO₄: ' + n3(nFe) + ' mol × ' + n3(M('FeSO4'), 5) + ' g/mol = ' + n3(m) + ' g']),
   ris: [{ id: 'b', lab: 'molarità di Fe²⁺', v: C, u: 'M' }, { id: 'c', lab: 'massa di FeSO₄', v: m, u: 'g' }] };
 },
 'P3.11': function () {
  var c = combustione('C8H18'), n = 100 / M('C8H18'), mO2 = n * c.O2 * M('O2'), aria = mO2 / 0.232, mC = n * c.CO2 * M('CO2'), mH = n * c.H2O * M('H2O');
  return { passi: ['a) ' + bellaEq(c.eq) + ' (per mole di ottano: ' + c.O2 + ' O₂)', 'n(C₈H₁₈) = 100 / ' + n3(M('C8H18'), 5) + ' = ' + n3(n, 4) + ' mol', 'O₂ = ' + n3(n * c.O2, 4) + ' mol = ' + n3(mO2, 4) + ' g; aria = ' + n3(mO2, 4) + ' / 0,232 = ' + n3(aria, 4) + ' g',
   'CO₂ = ' + n3(n * c.CO2, 4) + ' mol = ' + n3(mC, 4) + ' g; H₂O = ' + n3(n * c.H2O, 4) + ' mol = ' + n3(mH, 4) + ' g', 'c) 100 + ' + n3(mO2, 4) + ' = ' + n3(100 + mO2, 4) + ' g; ' + n3(mC, 4) + ' + ' + n3(mH, 4) + ' = ' + n3(mC + mH, 4) + ' g'],
   ris: [{ id: 'b1', lab: 'massa di O₂', v: mO2, u: 'g' }, { id: 'b2', lab: 'massa di aria', v: aria, u: 'g' }, { id: 'b3', lab: 'massa di CO₂', v: mC, u: 'g' }, { id: 'b4', lab: 'massa di H₂O', v: mH, u: 'g' }] };
 },
 /* esami reali (compiti) del blocco 3 non già negli appunti */
 'C-07062024-2': function () { return mgFe(1600, 750, 'la docente non riporta soluzione'); },
 'C-12012024-2': function () { return mgFe(1800, 700, 'la docente non riporta soluzione'); },
 'C-12012024-4': function () {
  var r = redox(['Cr2O7^2-', 'Cr^3+'], ['NH4^+', 'N2'], 'acido'), P = 720 / 760, V = 0.45, T = 18 + 273.15, nN2 = P * V / (R_GAS * T), nS = nN2, m = nS * M('(NH4)2SO4'), pur = m / 4.92 * 100;
  return { passi: passiRedox(r).concat(['N₂ (gas ideale): n = PV/RT = (' + n3(P, 4) + ' atm × 0,45 L)/(0,082057 × ' + n3(T, 5) + ' K) = ' + n3(nN2, 4) + ' mol', 'Ogni (NH₄)₂SO₄ contiene 2 N, cioè dà 1 N₂: n((NH₄)₂SO₄) = ' + n3(nS, 4) + ' mol', 'massa = ' + n3(nS, 4) + ' × ' + n3(M('(NH4)2SO4'), 5) + ' = ' + n3(m, 4) + ' g → purezza = ' + n3(m, 4) + '/4,92 × 100 = ' + n3(pur) + ' %']),
   ris: [{ id: 'a', lab: 'purezza', v: pur, u: '%' }] };
 },
 'C-30012026-2': function () {
  var b = bilancia(['Sn', 'HNO3', 'H2O'], ['H2SnO3', 'NO']), k = b.c[1] / b.c[4], n0 = 25 / 22.414, n25 = 25 / (R_GAS * 298.15);
  return { passi: ['Reazione bilanciata (Sn da 0 a +4, N da +5 a +2): ' + bellaEq(b), 'Moli di NO: il testo dice "condizioni standard". Con le condizioni normali del corso (0 °C, 1 atm, 22,414 L/mol): n = 25/22,414 = ' + n3(n0, 4) + ' mol. Con 25 °C e 1 atm: n = ' + n3(n25, 4) + ' mol.', 'HNO₃/NO = ' + b.c[1] + '/' + b.c[4] + ' → M = n/5 L = ' + n3(n0 * k / 5) + ' M (0 °C) oppure ' + n3(n25 * k / 5) + ' M (25 °C)'],
   ris: [{ id: 'a', lab: 'molarità di HNO₃ (0 °C, 1 atm)', v: n0 * k / 5, u: 'M', alt: n25 * k / 5 }] };
 },
 'C-08022023-1': function () { // CH4 (x) + C2H6 (1−x): CO2 = 2 − x, H2O = 3 − x; (2−x)/(3−x) = 0,645
  var r = 0.645, x = (2 - 3 * r) / (1 - r);
  return { passi: ['Per 1 mol di miscela: x mol CH₄ danno x CO₂ e 2x H₂O; (1 − x) mol C₂H₆ danno 2(1 − x) CO₂ e 3(1 − x) H₂O', 'A pari T e V le pressioni stanno come le moli: (2 − x)/(3 − x) = 0,645 → x = (2 − 3·0,645)/(1 − 0,645) = ' + n3(x), 'x(CH₄) = ' + n3(x) + ', x(C₂H₆) = ' + n3(1 - x)],
   ris: [{ id: 'a', lab: 'frazione molare di CH₄', v: x, u: '' }] };
 }
};
function mgFe(mFe2O3, mMg, nota) {
 var s = stechio(['Mg', 'Fe2O3'], ['MgO', 'Fe'], { Fe2O3: mFe2O3, Mg: mMg });
 var mFe = s.L.prodotti.Fe * M('Fe'), dH = 3 * -601.2 - (-824), Q = s.L.xi * -dH;
 s.passi.push('Fe: ' + n3(s.L.prodotti.Fe, 4) + ' mol × ' + n3(M('Fe'), 5) + ' g/mol = ' + n3(mFe, 4) + ' g');
 s.passi.push('ΔH° della reazione (legge di Hess, blocco 5) = 3·(−601,2) − (−824) = ' + n3(dH, 4) + ' kJ per ' + 'mole di reazione; moli di reazione = ' + n3(s.L.xi, 4) + ' → calore sviluppato = ' + n3(Q, 4) + ' kJ');
 return { passi: s.passi, ris: [{ id: 'a', lab: 'massa di Fe', v: mFe, u: 'g' }, { id: 'b', lab: 'calore sviluppato', v: Q, u: 'kJ' }] };
}
function coef(r, f) { var x = r.r.concat(r.p).filter(function (y) { return y[1] === f; })[0]; return x ? x[0] : 0; }
function passiRedox(r) {
 var sr = function (S) { return bellaEq(S) + ' (' + S.e + ' e⁻)'; };
 return ['Riduzione: ' + sr(r.rid) + ' × ' + r.kr, 'Ossidazione: ' + sr(r.oss) + ' × ' + r.ko, 'Somma' + (r.G > 1 ? ' e semplificazione per ' + r.G : '') + ': ' + bellaEq(r)];
}
function risolvi(id) { return PROBLEMI[id] ? PROBLEMI[id]() : null; }

g.ChimicaB3 = {
 fr: fr, fstr: fstr, fval: fval, gcd: gcd, lcm: lcm,
 MASSA: MASSA, NOME_EL: NOME_EL, parse: parse, massaMolare: massaMolare, bella: bella, bellaEq: bellaEq,
 noSpecie: noSpecie, CATIONI: CATIONI, ANIONI: ANIONI, MOLECOLARI: MOLECOLARI, ROM: ROM, formulaSale: formulaSale, nomiSale: nomiSale, indici: indici, multiValente: multiValente,
 nucleo: nucleo, bilancia: bilancia, conteggio: conteggio, semireazione: semireazione, redox: redox,
 limitante: limitante, combustione: combustione, PROBLEMI: PROBLEMI, risolvi: risolvi, n3: n3, R_GAS: R_GAS
};
})(typeof window !== 'undefined' ? window : globalThis);
