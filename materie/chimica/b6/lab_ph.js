/* Laboratorio del pH (Blocco 6): becher con pH-metro, lente sugli ioni, diluizione e miscele, metodo del compito.
 *  - il pH viene sempre dal bilancio di carica esatto (B6CORE.hEsatto); il "metodo del compito" è scritto accanto con la verifica X ≤ A/50;
 *  - nel becher c'è la soluzione A; ci si può versare acqua oppure una soluzione B (COMPITI: P6.14, P6.15, P6.19, P6.20 e gli esempi 7–11);
 *  - lente: un cubetto di soluzione con le particelle in proporzione vera alle concentrazioni.
 * B6LAB.ph = {mount(el, esito(ok), dati), _core}: la parte senza DOM è provata in tests/lab_ph_b6_test.js. */
(function (g) {
'use strict';
var C = g.B6CORE, M = g.B6MOD;
if (!M && typeof require !== 'undefined') { require('./modelli.js'); C = g.B6CORE; M = g.B6MOD; require('./atlante.js'); require('../../../js/lab/lab.js'); }
var L = g.Lab || {}, num = L.num, dec = L.dec, KW = C.KW;

/* ---------- soluti ---------- tipo: af/bf acido o base forte, ad/bd deboli, sa/sb/sn sale di acido debole, di base debole, neutro */
var IONI = { 'HClO₂': 'ClO₂⁻', 'HF': 'F⁻', 'HCOOH': 'HCOO⁻', 'CH₃COOH': 'CH₃COO⁻', 'HClO': 'ClO⁻' }, BASI = { 'metilammina': ['CH₃NH₂', 'CH₃NH₃⁺'], 'NH₃': ['NH₃', 'NH₄⁺'], 'idrazina': ['N₂H₄', 'N₂H₅⁺'], 'anilina': ['C₆H₅NH₂', 'C₆H₅NH₃⁺'] };
var SOL = [
 { id: 'hcl', nome: 'HCl', tipo: 'af', an: 'Cl⁻' }, { id: 'hno3', nome: 'HNO₃', tipo: 'af', an: 'NO₃⁻' },
 { id: 'naoh', nome: 'NaOH', tipo: 'bf', cat: 'Na⁺', nOH: 1 }, { id: 'koh', nome: 'KOH', tipo: 'bf', cat: 'K⁺', nOH: 1 }, { id: 'caoh2', nome: 'Ca(OH)₂', tipo: 'bf', cat: 'Ca²⁺', nOH: 2 }, { id: 'baoh2', nome: 'Ba(OH)₂', tipo: 'bf', cat: 'Ba²⁺', nOH: 2 }
];
(function () {
 var A = g.AtlasB6._core; A.ACIDI.forEach(function (a) { SOL.push({ id: 'a:' + a[0], nome: a[0], tipo: 'ad', K: a[1], HA: a[0], A: IONI[a[0]] }); });
 A.BASI.forEach(function (b) { SOL.push({ id: 'b:' + b[0], nome: BASI[b[0]][0] === b[0] ? b[0] : BASI[b[0]][0] + ' (' + b[0] + ')', tipo: 'bd', K: b[1], B: BASI[b[0]][0], BH: BASI[b[0]][1] }); });
 function K(l, n) { return l.filter(function (x) { return x[0] === n; })[0][1]; }
 SOL.push({ id: 'ch3coona', nome: 'CH₃COONa', tipo: 'sa', K: K(A.ACIDI, 'CH₃COOH'), HA: 'CH₃COOH', A: 'CH₃COO⁻', cat: 'Na⁺' }, { id: 'naf', nome: 'NaF', tipo: 'sa', K: K(A.ACIDI, 'HF'), HA: 'HF', A: 'F⁻', cat: 'Na⁺' }, { id: 'naclo', nome: 'NaClO', tipo: 'sa', K: K(A.ACIDI, 'HClO'), HA: 'HClO', A: 'ClO⁻', cat: 'Na⁺' }, { id: 'nh4cl', nome: 'NH₄Cl', tipo: 'sb', K: K(A.BASI, 'NH₃'), B: 'NH₃', BH: 'NH₄⁺', an: 'Cl⁻' }, { id: 'nacl', nome: 'NaCl', tipo: 'sn', cat: 'Na⁺', an: 'Cl⁻' });
 // costanti diverse scritte nei testi dei compiti
 SOL.push({ id: 'boh', nome: 'BOH (Kb = 7,0·10⁻⁴)', tipo: 'bd', K: 7e-4, B: 'BOH', BH: 'B⁺', compito: true }, { id: 'nh3c', nome: 'NH₃ (Kb = 1,80·10⁻⁵)', tipo: 'bd', K: 1.8e-5, B: 'NH₃', BH: 'NH₄⁺', compito: true }, { id: 'acetc', nome: 'CH₃COOH (Ka = 1,80·10⁻⁵)', tipo: 'ad', K: 1.8e-5, HA: 'CH₃COOH', A: 'CH₃COO⁻', compito: true }, { id: 'acetatoc', nome: 'CH₃COONa (Ka = 1,80·10⁻⁵)', tipo: 'sa', K: 1.8e-5, HA: 'CH₃COOH', A: 'CH₃COO⁻', cat: 'Na⁺', compito: true });
})();
var ACQUA = { id: 'acqua', nome: 'acqua', tipo: 'h2o' };
function sol(id) { return id === 'acqua' ? ACQUA : SOL.filter(function (s) { return s.id === id; })[0]; }
var GRUPPI = [['af', 'Acidi forti'], ['bf', 'Basi forti'], ['ad', 'Acidi deboli'], ['bd', 'Basi deboli'], ['s', 'Sali']];
/* a = nel becher {id, C (mol/L), V (mL)}; b = si versa {id, C}; VB = mL già versati; Vm = massimo che si può versare */
var COMPITI = [
 { id: 'P6.14', nome: 'P6.14 · base debole + NaOH (07/06/2024)', a: { id: 'boh', C: 2.2e-3, V: 90 }, b: { id: 'naoh', C: 1.5e-4 }, VB: 60, Vm: 160, vista: 'V', prova: 'Mescolando cambiano tutte e due le concentrazioni: prima la diluizione, poi l’equazione con l’OH⁻ del NaOH già presente.' },
 { id: 'P6.15', nome: 'P6.15 · ammoniaca + NaOH (13/09/2024)', a: { id: 'nh3c', C: 0.025, V: 110 }, b: { id: 'naoh', C: 2.2e-5 }, VB: 40, Vm: 140, vista: 'V', prova: 'Il NaOH è così diluito che quasi non conta: controllalo leggendo il grado di dissociazione.' },
 { id: 'P6.19', nome: 'P6.19 · acido acetico e diluizione', a: { id: 'acetc', C: 0.1, V: 10 }, b: { id: 'acqua', C: 0 }, VB: 0, Vm: 990, vista: 'C', prova: 'Versa 990 mL d’acqua: C scende da 0,100 a 1,00·10⁻³ M. Guarda α crescere e la formula semplice smettere di funzionare.' },
 { id: 'P6.20a', nome: 'P6.20 a · acetato di sodio', a: { id: 'acetatoc', C: 0.2, V: 100 }, b: { id: 'acqua', C: 0 }, VB: 0, Vm: 900, vista: 'C', prova: 'Un sale può essere basico: l’acetato strappa H⁺ all’acqua. Prova a cambiare il sale con NaCl.' },
 { id: 'P6.20b', nome: 'P6.20 b · HCl + NaOH', a: { id: 'hcl', C: 0.05, V: 80 }, b: { id: 'naoh', C: 0.08 }, VB: 40, Vm: 120, vista: 'V', prova: 'Vince chi ha più moli: 4,0 mmol di H₃O⁺ contro 3,2 mmol di OH⁻. Continua a versare e trova dove il pH fa il salto.' },
 { id: 'es. 7', nome: 'Esempio 7 · HCl 10⁻⁸ M ha pH 8?', a: { id: 'hcl', C: 1e-8, V: 100 }, b: { id: 'acqua', C: 0 }, VB: 0, Vm: 900, vista: 'C', prova: 'Nessun acido rende basica l’acqua: sotto 10⁻⁶ M la curva vera si stacca da −log C e va a 7.' },
 { id: 'es. 10', nome: 'Esempio 10 · acido acetico + HCl', a: { id: 'a:CH₃COOH', C: 0.2, V: 100 }, b: { id: 'hcl', C: 2e-3 }, VB: 100, Vm: 300, vista: 'V', prova: 'Con 100 mL + 100 mL si ha acido acetico 0,10 M e HCl 10⁻³ M: l’H₃O⁺ dell’acido forte fa calare α (ione comune).' }
];

/* ---------- parte pura ---------- */
/* L0 = [[soluto, concentrazione dopo il mescolamento], ...] → sistema per B6CORE.hEsatto */
function sistema(L0) {
 var s = { ca: 0, cb: 0, acidi: [], basi: [] };
 L0.forEach(function (x) { var q = x[0], c = x[1]; if (!(c > 0)) return; if (q.tipo === 'af' || q.tipo === 'sb' || q.tipo === 'sn') s.ca += c; if (q.tipo === 'bf') s.cb += c * q.nOH; if (q.tipo === 'sa' || q.tipo === 'sn') s.cb += c; if (q.tipo === 'ad' || q.tipo === 'sa') s.acidi.push([c, q.K]); if (q.tipo === 'bd' || q.tipo === 'sb') s.basi.push([c, q.K]); });
 return s;
}
/* concentrazioni di tutte le specie: [{nome, c, ruolo: 'H'|'OH'|'HA'|'A'|'B'|'BH'|'sp'}] (acqua esclusa) */
function specie(L0, h) {
 var oh = KW / h, out = [], di = {}; function metti(nome, c, ruolo) { if (!nome || !(c > 0)) return; if (di[nome]) di[nome].c += c; else { di[nome] = { nome: nome, c: c, ruolo: ruolo }; out.push(di[nome]); } }
 metti('H₃O⁺', h, 'H'); metti('OH⁻', oh, 'OH');
 L0.forEach(function (x) { var q = x[0], c = x[1]; if (q.K && q.HA) { metti(q.HA, c * h / (q.K + h), 'HA'); metti(q.A, c * q.K / (q.K + h), 'A'); } if (q.K && q.B) { metti(q.B, c * oh / (q.K + oh), 'B'); metti(q.BH, c * q.K / (q.K + oh), 'BH'); } });
 L0.forEach(function (x) { metti(x[0].cat, x[1], 'sp'); metti(x[0].an, x[1], 'sp'); }); return out;
}
/* tutto quello che serve sapere del becher */
function becher(a, b, VB) {
 var qa = sol(a.id), qb = sol(b.id), Vt = a.V + VB, L0 = [[qa, a.C * a.V / Vt]]; if (qb.tipo !== 'h2o' && VB > 0) { if (qb.id === qa.id) L0[0][1] += b.C * VB / Vt; else L0.push([qb, b.C * VB / Vt]); }
 var h = C.hEsatto(sistema(L0)), deb = L0.filter(function (x) { return x[0].K; })[0], al = null; if (deb) al = deb[0].HA ? (deb[0].tipo === 'ad' ? deb[0].K / (deb[0].K + h) : h / (deb[0].K + h)) : (deb[0].tipo === 'bd' ? deb[0].K / (deb[0].K + KW / h) : KW / h / (deb[0].K + KW / h));
 return { L: L0, V: Vt, h: h, oh: KW / h, pH: C.pH(h), sp: specie(L0, h), alfa: al, debole: deb ? deb[0] : null };
}
/* pH esatto di un soluto solo */
function pHdi(q, c) { return C.pH(C.hEsatto(sistema([[q, c]]))); }
function M_(x) { return num(x) + ' M'; }
/* metodo del compito per una soluzione sola: {passi, pH, ok (false se serve il calcolo esatto)} */
function metodo(q, c) {
 var P = [], K, m, h, base = q.tipo === 'bf' || q.tipo === 'bd' || q.tipo === 'sa', X = base ? 'OH⁻' : 'H₃O⁺';
 if (q.tipo === 'sn') return { passi: ['Il catione viene da una base forte e l’anione da un acido forte: nessuno dei due reagisce con l’acqua, pH = 7.'], pH: 7, ok: true };
 if (q.tipo === 'af' || q.tipo === 'bf') {
  var n = q.nOH || 1, cc = c * n; if (n > 1) P.push('Ogni unità libera ' + n + ' OH⁻: [OH⁻] = ' + n + '·C = ' + M_(cc) + '.');
  if (cc >= 1e-5) { h = cc; P.push((base ? 'Base' : 'Acido') + ' forte, tutto dissociato, e C ≥ 10⁻⁵ M: gli ioni dell’acqua non contano, [' + X + '] = ' + M_(cc) + '.'); }
  else { h = (cc + Math.sqrt(cc * cc + 4 * KW)) / 2; P.push('C < 10⁻⁵ M: contano anche gli ioni dell’acqua. [' + X + '] = (C + √(C² + 4·Kw))/2 = ' + M_(h) + '.'); }
 } else {
  K = q.K; if (q.tipo === 'sa' || q.tipo === 'sb') { K = KW / q.K; P.push((q.tipo === 'sa' ? q.A + ' è la base coniugata di un acido debole' : q.BH + ' è l’acido coniugato di una base debole') + ': Ki = Kw/' + (q.tipo === 'sa' ? 'Ka' : 'Kb') + ' = ' + num(K) + '.'); }
  h = Math.sqrt(K * c); var nk = q.tipo === 'ad' ? 'Ka' : q.tipo === 'bd' ? 'Kb' : 'Ki'; P.push('Formula semplice: x = [' + X + '] = √(' + nk + '·C) = ' + M_(h) + '.');
  if (50 * h <= c) P.push('Verifica: 50·x = ' + M_(50 * h) + ' ≤ C = ' + M_(c) + ', si può usare.');
  else { var h1 = h; h = (-K + Math.sqrt(K * K + 4 * K * c)) / 2; P.push('Verifica: 50·x = ' + M_(50 * h1) + ' > C = ' + M_(c) + ': non si può trascurare x.'); P.push('Equazione completa ' + nk + ' = x²/(C − x): x = (−' + nk + ' + √(' + nk + '² + 4·' + nk + '·C))/2 = ' + M_(h) + '.'); }
  if (h < 1e-6) m = 'Attenzione: x è sotto 10⁻⁶ M, quindi conta anche l’acqua: per questo il valore esatto è un po’ diverso.';
 }
 var pX = -Math.log10(h), p = base ? 14 - pX : pX; P.push(base ? 'pOH = −log[OH⁻] = ' + dec(pX, 2) + ', quindi pH = 14 − pOH = ' + dec(p, 2) + '.' : 'pH = −log[H₃O⁺] = ' + dec(p, 2) + '.'); if (m) P.push(m);
 return { passi: P, pH: p, ok: !m };
}
/* metodo del compito per una miscela di A e B (concentrazioni già diluite ca, cb); null se non è tra i casi del corso */
function metodoMiscela(a, b, VB) {
 var A = sol(a.id), B = sol(b.id), Vt = a.V + VB, c1 = a.C * a.V / Vt, c2 = b.C * VB / Vt, P = [], z = { af: 1, bf: -1 }, x, tot;
 P.push('Volume totale ' + num(Vt) + ' mL. Dopo il mescolamento: ' + A.nome.replace(/ \(.*/, '') + ' ' + num(a.C) + '·' + num(a.V) + '/' + num(Vt) + ' = ' + M_(c1) + ' e ' + B.nome.replace(/ \(.*/, '') + ' ' + num(b.C) + '·' + num(VB) + '/' + num(Vt) + ' = ' + M_(c2) + '.');
 if (z[A.tipo] && z[B.tipo]) {
  var e = z[A.tipo] * c1 * (A.nOH || 1) + z[B.tipo] * c2 * (B.nOH || 1), ae = Math.abs(e); if (ae < 1e-9 * Math.max(c1, c2)) { P.push('H₃O⁺ e OH⁻ sono in quantità uguali: si neutralizzano del tutto, pH = 7.'); return { passi: P, pH: 7 }; }
  P.push(z[A.tipo] === z[B.tipo] ? 'Sono dello stesso tipo: si sommano, [' + (e > 0 ? 'H₃O⁺' : 'OH⁻') + '] = ' + M_(ae) + '.' : 'H₃O⁺ + OH⁻ → 2 H₂O: resta l’eccesso di ' + (e > 0 ? 'H₃O⁺' : 'OH⁻') + ' = ' + M_(ae) + '.');
  x = ae >= 1e-5 ? ae : (ae + Math.sqrt(ae * ae + 4 * KW)) / 2; if (ae < 1e-5) P.push('È sotto 10⁻⁵ M: contando anche l’acqua diventa ' + M_(x) + '.'); tot = e > 0 ? -Math.log10(x) : 14 + Math.log10(x);
  P.push((e > 0 ? 'pH = −log[H₃O⁺] = ' : 'pOH = ' + dec(-Math.log10(x), 2) + ', pH = ') + dec(tot, 2) + '.'); return { passi: P, pH: tot };
 }
 var coppia = { adaf: 1, afad: 1, bdbf: -1, bfbd: -1 }[A.tipo + B.tipo]; if (!coppia) return { passi: P.concat(['Qui reagiscono tra loro un acido e una base di cui almeno uno debole: è un caso che nel corso non c’è. Il pH del becher viene dal bilancio di carica completo.']), pH: null };
 var deb = A.K ? A : B, cw = A.K ? c1 : c2, cs = (A.K ? c2 * (B.nOH || 1) : c1 * (A.nOH || 1)), K = deb.K, X = coppia > 0 ? 'H₃O⁺' : 'OH⁻', nk = coppia > 0 ? 'Ka' : 'Kb';
 x = (-(cs + K) + Math.sqrt((cs + K) * (cs + K) + 4 * K * cw)) / 2; P.push('Lo ione ' + X + ' viene da tutti e due: sia x quello dato dall’elettrolita debole. ' + nk + ' = (Cs + x)·x/(Cd − x), cioè x² + (Cs + ' + nk + ')·x − ' + nk + '·Cd = 0.');
 tot = cs + x; P.push('x = ' + M_(x) + ' e [' + X + '] = Cs + x = ' + M_(tot) + '; grado di dissociazione α = x/Cd = ' + num(x / cw) + '.'); var p = coppia > 0 ? -Math.log10(tot) : 14 + Math.log10(tot); P.push((coppia > 0 ? 'pH = ' : 'pOH = ' + dec(-Math.log10(tot), 2) + ', pH = ') + dec(p, 2) + '.'); return { passi: P, pH: p };
}
/* domande di "Prevedi": rnd() in [0, 1). {tipo, testo, opzioni, giusta | numero, spiega, a, b, VB0, VB1} */
function domanda(rnd) {
 function p(l) { return l[Math.floor(rnd() * l.length)]; } var W = { id: 'acqua', C: 0 }, dueCifre = function (e0, e1) { var m = Math.floor(10 + rnd() * 90) / 10; return parseFloat((m * Math.pow(10, p(e0 === e1 ? [e0] : [e0, e1]))).toPrecision(2)); };
 var libere = SOL.filter(function (s) { return !s.compito; }), t = p(['zona', 'zona', 'diluisci', 'diluisci', 'alfa', 'confronta', 'approx', 'numero', 'numero', 'miscela']), q, c, r, d;
 if (t === 'zona') {
  q = p(libere); c = q.tipo === 'af' || q.tipo === 'bf' ? p([0.1, 1e-3, 1e-7, 1e-8]) : p([0.1, 0.05, 0.01]); r = pHdi(q, c); d = metodo(q, c);
  return { tipo: t, testo: 'Nel becher c’è ' + q.nome + ' ' + M_(c) + '. La soluzione è…', opzioni: [['acido', 'acida'], ['neutro', 'neutra'], ['basico', 'basica']], giusta: g.AtlasB6._core.zonaPH(r), spiega: (c < 1e-6 ? 'Quando C è più piccola di 10⁻⁷ M contano gli ioni dell’acqua: un acido, anche diluitissimo, non rende mai basica la soluzione (e una base non la rende acida). ' : d.passi[0] + ' ') + 'pH = ' + dec(r, 2) + '.', a: { id: q.id, C: c, V: 100 }, b: W, VB0: 0, VB1: 0, pH: r };
 }
 if (t === 'diluisci' || t === 'alfa') {
  q = p(libere.filter(function (s) { return t === 'alfa' ? s.tipo === 'ad' || s.tipo === 'bd' || s.id === 'hcl' : (s.tipo === 'af' || s.tipo === 'bf' || s.tipo === 'ad' || s.tipo === 'bd') && !(s.K < 1e-9); })); c = p([0.1, 0.05, 0.02]); var a = { id: q.id, C: c, V: 100 }, i = becher(a, W, 0), f = becher(a, W, 900);
  if (t === 'alfa') { var a0 = i.alfa === null ? 1 : i.alfa, a1 = f.alfa === null ? 1 : f.alfa; return { tipo: t, testo: 'Porto 100 mL di ' + q.nome + ' ' + M_(c) + ' a 1000 mL con acqua. Il grado di dissociazione α…', opzioni: [['su', 'aumenta'], ['giu', 'diminuisce'], ['ug', 'resta uguale']], giusta: a1 > a0 * 1.0001 ? 'su' : a1 < a0 * 0.9999 ? 'giu' : 'ug', spiega: q.K ? 'Diluendo, l’equilibrio si sposta verso il lato con più particelle (gli ioni): α passa da ' + num(a0) + ' a ' + num(a1) + '. Le moli di ioni aumentano, la loro concentrazione però cala.' : q.nome + ' è un acido forte: è già tutto dissociato (α = 1) e lo resta.', a: a, b: W, VB0: 0, VB1: 900 }; }
  d = f.pH - i.pH; var O = [['p1', 'sale di 1 unità', 1], ['p5', 'sale di circa mezza unità', 0.5], ['m5', 'scende di circa mezza unità', -0.5], ['m1', 'scende di 1 unità', -1]], v = O.slice().sort(function (x, y) { return Math.abs(x[2] - d) - Math.abs(y[2] - d); })[0]; if (Math.abs(v[2] - d) > 0.07) return domanda(rnd);
  return { tipo: t, testo: 'Porto 100 mL di ' + q.nome + ' ' + M_(c) + ' a 1000 mL con acqua. Il pH…', opzioni: O.map(function (o) { return [o[0], o[1]]; }), giusta: v[0], spiega: 'Da ' + dec(i.pH, 2) + ' a ' + dec(f.pH, 2) + '. C cala di 10 volte: ' + (q.K ? 'per un elettrolita debole x = √(K·C) cala solo di √10 = 3,2 volte, cioè mezza unità di pH, perché α aumenta.' : 'per un elettrolita forte lo ione cala anche lui di 10 volte, cioè 1 unità di pH.') + ' Diluendo il pH si avvicina sempre a 7.', a: a, b: W, VB0: 0, VB1: 900 };
 }
 if (t === 'confronta') {
  c = p([0.1, 0.01]); var A = p(libere.filter(function (s) { return s.tipo === 'ad' || s.id === 'hcl'; })), B = p(libere.filter(function (s) { return s.tipo === 'ad' || s.id === 'hno3'; })), pa = pHdi(A, c), pb = pHdi(B, c); if (Math.abs(pa - pb) < 0.1) return domanda(rnd);
  return { tipo: t, testo: 'Due soluzioni alla stessa concentrazione, ' + M_(c) + ': ' + A.nome + (A.K ? ' (Ka = ' + num(A.K) + ')' : ' (acido forte)') + ' e ' + B.nome + (B.K ? ' (Ka = ' + num(B.K) + ')' : ' (acido forte)') + '. Quale ha il pH più basso?', opzioni: [['a', A.nome], ['b', B.nome], ['ug', 'hanno lo stesso pH']], giusta: pa < pb ? 'a' : 'b', spiega: 'A parità di C è più acido quello che si dissocia di più, cioè con Ka più grande: ' + A.nome + ' pH ' + dec(pa, 2) + ', ' + B.nome + ' pH ' + dec(pb, 2) + '.', a: { id: A.id, C: c, V: 100 }, b: W, VB0: 0, VB1: 0, altro: B.id };
 }
 if (t === 'approx') {
  q = p(libere.filter(function (s) { return s.tipo === 'ad' || s.tipo === 'bd'; })); c = p([1, 0.5, 0.1, 0.05, 0.01, 1e-3]); var x = Math.sqrt(q.K * c); if (Math.abs(50 * x / c - 1) < 0.12 || x < 1e-6) return domanda(rnd); d = metodo(q, c);
  return { tipo: t, testo: q.nome + ' ' + M_(c) + ', ' + (q.HA ? 'Ka' : 'Kb') + ' = ' + num(q.K) + '. Per il pH basta la formula semplice x = √(K·C)?', opzioni: [['si', 'sì, x ≤ C/50'], ['no', 'no, serve l’equazione completa']], giusta: 50 * x <= c ? 'si' : 'no', spiega: d.passi.slice(0, 2).join(' ') + ' pH = ' + dec(pHdi(q, c), 2) + '.', a: { id: q.id, C: c, V: 100 }, b: W, VB0: 0, VB1: 0 };
 }
 if (t === 'numero') {
  q = p(libere.filter(function (s) { return s.tipo !== 'sn' && !(s.K < 1e-9) && s.id !== 'naclo'; })); c = dueCifre(q.K ? -2 : -4, q.K ? -1 : -2); if (c > 1) c = c / 10; d = metodo(q, c); r = pHdi(q, c);
  return { tipo: t, testo: 'Calcola il pH di ' + q.nome + ' ' + M_(c) + (q.K ? ' (' + (q.HA ? 'Ka di ' + q.HA : 'Kb di ' + q.B) + ' = ' + num(q.K) + ')' : '') + '. Due decimali.', numero: r, spiega: d.passi.join(' '), a: { id: q.id, C: c, V: 100 }, b: W, VB0: 0, VB1: 0 };
 }
 var ac = { id: p(['hcl', 'hno3']), C: p([0.02, 0.05, 0.1]), V: p([50, 80, 100]) }, ba = { id: p(['naoh', 'koh', 'caoh2']), C: p([0.02, 0.05, 0.08]) }, vb = p([20, 40, 60, 100]), inv = rnd() < 0.5, aa = inv ? { id: ba.id, C: ba.C, V: ac.V } : ac, bb = inv ? { id: ac.id, C: ac.C } : ba; d = metodoMiscela(aa, bb, vb); r = becher(aa, bb, vb).pH; if (d.pH === null || (Math.abs(r - 7) < 4 && Math.abs(r - 7) > 1e-3)) return domanda(rnd);
 return { tipo: 'miscela', testo: 'A ' + num(aa.V) + ' mL di ' + sol(aa.id).nome + ' ' + M_(aa.C) + ' si aggiungono ' + num(vb) + ' mL di ' + sol(bb.id).nome + ' ' + M_(bb.C) + '. Calcola il pH, due decimali.', numero: r, spiega: d.passi.join(' '), a: aa, b: bb, VB0: 0, VB1: vb };
}
/* colore di un indicatore universale (rosso → giallo → verde → blu → viola) */
var TINTE = [[0, 214, 40, 60], [2, 232, 62, 48], [4, 244, 142, 44], [6, 226, 214, 70], [7, 84, 190, 96], [8.5, 44, 160, 170], [10, 56, 110, 226], [12, 98, 70, 206], [14, 128, 44, 170]];
function tinta(p) { p = Math.max(0, Math.min(14, p)); for (var i = 1; i < TINTE.length; i++) if (p <= TINTE[i][0]) { var a = TINTE[i - 1], b = TINTE[i], f = (p - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * f); }); } return TINTE[8].slice(1); }

/* ---------- interfaccia ---------- */
var COL = { H: '#eb6263', OH: '#338ced', HA: '#d28e05', A: '#f3c65f', B: '#00a888', BH: '#6fdcc3', sp: '#8391b8' };
function mount(el, esito, dati) {
 var O = L.ogg, h = L.h, Mol = g.ChiMol, st = { a: { id: 'a:CH₃COOH', C: 0.1, V: 100 }, b: { id: 'acqua', C: 0.1 }, VB: 0, Vm: 900, vista: 'C', ind: true, gelo: false, flusso: 0 }, W = null, S, G, ora, geo = { lente: [413, 212, 110] }, chiave = '';
 var B = L.banco(el, { intro: 'Sciogli un acido, una base o un sale e versa acqua o un’altra soluzione: il <b>pH-metro</b> e la <b>lente</b> si aggiornano subito. Accanto trovi il metodo da usare nel compito.', modi: ['esplora', 'prevedi', 'sfida'], onModo: cambiaModo });

 function capienza() { var v = st.a.V + st.Vm; return [100, 200, 250, 500, 1000, 2000, 5000].filter(function (c) { return c >= v * 0.999; })[0] || v; }
 function calcola() { ora = becher(st.a, st.b, st.VB); st.cap = capienza(); lente(); aggiorna(); }
 function versa(v) { v = L.limita(v, 0, st.Vm); if (v > st.VB) st.flusso = 0.35; st.VB = v; if (cVB) cVB.metti(parseFloat(v.toPrecision(3))); calcola(); S.tocca(); }
 function versaFino(v) { if (L.quieto()) { versa(v); return; } st.verso = v; S.fermata = false; S.avvia(); }

 /* ----- lente: particelle in proporzione vera ----- */
 function lente() {
  var tot = 0, k = ora.sp.map(function (s) { tot += s.c; return s.nome; }).join(), N = S && S.stretta ? 80 : 110; st.lato = M.cubetto(tot, N); st.medie = {}; ora.sp.forEach(function (s) { st.medie[s.nome] = s.c / tot * N; });
  if (!W || k !== chiave) { chiave = k; var sp = {}; ora.sp.forEach(function (s) { sp[s.nome] = { m: 30, r: 6 }; }); W = L.sciame({ specie: sp, scala: 120 }); W.T = 300; }
  var c = {}; ora.sp.forEach(function (s) { c[s.nome] = Math.round(st.medie[s.nome]); }); W.imposta(c, quadro()); st.scambio = 0;
 }
 function quadro() { var q = geo.lente; return { x0: q[0] - q[2], x1: q[0] + q[2], y0: q[1] - q[2], y1: q[1] + q[2] }; }
 /* scambi continui della coppia debole: all'equilibrio c'è sempre chi si dissocia e chi si ricombina */
 function scambia() {
  var q = ora.debole; if (!q) return; var neutro = q.HA || q.B, ione = q.HA ? q.A : q.BH, altro = (q.HA ? 'H₃O⁺' : 'OH⁻'), da = {}, a = {}; if (q.tipo === 'sa' || q.tipo === 'sb') { var t = neutro; neutro = ione; ione = t; altro = q.tipo === 'sa' ? 'OH⁻' : 'H₃O⁺'; }
  var att = st.medie[ione] || 0, vuoi = Math.floor(att) + (Math.random() < att - Math.floor(att) ? 1 : 0), n = W.conta(ione); da[neutro] = 1; a[ione] = 1; a[altro] = 1;
  if (n < vuoi) W.converti(da, a, quadro()); else if (n > vuoi) W.converti(a, da, quadro()); else if (n > 0 && W.converti(da, a, quadro())) W.converti(a, da, quadro());
 }
 function icona(S, r, x, y, R) { // stessa figura nella lente e nelle barre
  var c = COL[r.ruolo] || COL.sp, X = S.x; function carica(t) { X.save(); X.strokeStyle = '#fff'; X.lineWidth = Math.max(1.3, R * 0.24); X.beginPath(); X.moveTo(x - R * 0.42, y); X.lineTo(x + R * 0.42, y); if (t > 0) { X.moveTo(x, y - R * 0.42); X.lineTo(x, y + R * 0.42); } X.stroke(); X.restore(); }
  if (r.ruolo === 'H') { [[-0.95, 0.35], [0.95, 0.35], [0, -1]].forEach(function (p) { O.sfera(X, x + p[0] * R * 0.9, y + p[1] * R * 0.9, R * 0.5, '#eef2ff'); }); O.sfera(X, x, y, R, c); carica(1); }
  else if (r.ruolo === 'OH') { O.sfera(X, x + R * 0.95, y - R * 0.3, R * 0.5, '#eef2ff'); O.sfera(X, x, y, R, c); carica(-1); }
  else if (r.ruolo === 'HA') { O.sfera(X, x, y, R * 1.12, c); O.sfera(X, x + R * 1.15, y - R * 0.35, R * 0.5, '#eef2ff'); }
  else if (r.ruolo === 'A') { O.sfera(X, x, y, R * 1.12, c); X.save(); X.strokeStyle = '#1c1500'; X.lineWidth = Math.max(1.3, R * 0.24); X.beginPath(); X.moveTo(x - R * 0.45, y); X.lineTo(x + R * 0.45, y); X.stroke(); X.restore(); }
  else if (r.ruolo === 'B') O.sfera(X, x, y, R * 1.12, c); else if (r.ruolo === 'BH') { O.sfera(X, x, y, R * 1.12, c); O.sfera(X, x + R * 1.1, y - R * 0.4, R * 0.5, '#eef2ff'); X.save(); X.strokeStyle = '#04201a'; X.lineWidth = Math.max(1.3, R * 0.24); X.beginPath(); X.moveTo(x - R * 0.45, y); X.lineTo(x + R * 0.45, y); X.moveTo(x, y - R * 0.45); X.lineTo(x, y + R * 0.45); X.stroke(); X.restore(); }
  else { O.sfera(X, x, y, R * 0.92, c); carica(/⁻/.test(r.nome) ? -1 : 1); }
 }

 /* ----- figura ----- */
 function disegna(S) {
  var l = !S.stretta, x = S.x, q; geo.bk = l ? { x: 36, y: 112, w: 214, h: 232 } : { x: 14, y: 86, w: 178, h: 188 }; var nl = l ? [413, 212, 110] : [312, 174, 84]; if (nl[0] !== geo.lente[0]) { var q0 = quadro(); geo.lente = nl; W.riporta(q0, quadro()); } geo.lente = nl;
  S.fondo(); var b = geo.bk, f = L.limita(ora.V / st.cap, 0.03, 1), col = st.gelo || !st.ind ? [96, 150, 235] : tinta(ora.pH), t = [], ps = L.passoComodo(st.cap, l ? 5 : 4); for (var v = ps; v <= st.cap * 0.999; v += ps) t.push([v / st.cap, num(v, 3).replace(/,0+$/, '') + (v + ps > st.cap * 0.999 ? ' mL' : '')]);
  var z = O.becher(S, { x: b.x, y: b.y, w: b.w, h: b.h, f: f, col: col, alfa: 0.5, tacche: t, t: S.t, agita: st.flusso > 0 ? 1 : 0 }); geo.pelo = z.y0;
  // rubinetto o pallone con la soluzione da versare
  var rx = b.x + 46, Bq = sol(st.b.id), ry = l ? 58 : 44, cb = Bq.tipo === 'h2o' ? [120, 180, 255] : st.gelo || !st.ind ? [140, 190, 160] : tinta(pHdi(Bq, st.b.C));
  if (Bq.tipo === 'h2o') { x.save(); x.fillStyle = O.lin(x, 0, ry - 16, 0, ry + 2, [[0, '#dfe7ff'], [1, '#67749c']]); S.tondo(b.x - 6, ry - 14, 60, 13, 5); x.fill(); S.tondo(rx - 9, ry - 14, 18, 26, 5); x.fill(); S.tondo(rx - 26, ry - 26, 36, 8, 4); x.fill(); x.restore(); }
  else { x.save(); x.strokeStyle = 'rgba(200,215,255,.8)'; x.lineWidth = 2.5; x.fillStyle = O.rgba(cb, 0.75); x.beginPath(); x.moveTo(rx - 32, ry - 34); x.lineTo(rx + 32, ry - 34); x.lineTo(rx + 32, ry - 8); x.lineTo(rx + 4, ry + 4); x.lineTo(rx + 4, ry + 14); x.lineTo(rx - 4, ry + 14); x.lineTo(rx - 4, ry + 4); x.lineTo(rx - 32, ry - 8); x.closePath(); x.fill(); x.stroke(); x.restore(); }
  S.scrivi(Bq.tipo === 'h2o' ? 'acqua' : Bq.nome.replace(/ \(.*/, '') + ' ' + num(st.b.C, 2) + ' M', rx + (Bq.tipo === 'h2o' ? 18 : 40), ry - 14, { d: 13, p: 600, b: 'middle' });
  if (st.flusso > 0) { x.save(); x.strokeStyle = O.rgba(cb, 0.85); x.lineWidth = 6; x.beginPath(); x.moveTo(rx, ry + 12); x.lineTo(rx + Math.sin(S.t * 30) * 0.8, geo.pelo); x.stroke(); x.restore(); }
  // sonda e pH-metro
  var sx = b.x + b.w * 0.52, dy = l ? 14 : 8, dx = l ? 318 : 214, dw = l ? 190 : 192; x.save(); x.strokeStyle = '#59658d'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(sx, b.y - 34); x.bezierCurveTo(sx + 4, b.y - 62, dx - 60, dy + (l ? 104 : 84), dx + 16, dy + (l ? 52 : 46)); x.stroke(); x.fillStyle = O.lin(x, sx - 7, 0, sx + 7, 0, [[0, '#6f7ca6'], [0.5, '#eef2ff'], [1, '#6f7ca6']]); S.tondo(sx - 7, b.y - 36, 14, b.h * 0.72 + 36, 6); x.fill(); x.fillStyle = 'rgba(150,220,255,.9)'; x.beginPath(); x.arc(sx, b.y + b.h * 0.72 + 2, 8, 0, 7); x.fill(); x.restore();
  O.display(S, dx, dy, dw, l ? 54 : 48, 'pH ' + (st.gelo ? '?' : dec(ora.pH, 2)), ''); S.scrivi(sol(st.a.id).nome.replace(/ \(.*/, '') + (st.VB > 0 && Bq.tipo !== 'h2o' ? ' + ' + Bq.nome.replace(/ \(.*/, '') : '') + ' ' + (st.VB > 0 && Bq.tipo !== 'h2o' ? '' : num(ora.L[0][1]) + ' M'), b.x + b.w / 2, b.y + b.h + 20, { a: 'center', d: 13.5, p: 600 });
  // lente
  q = geo.lente; var lx = b.x + b.w * 0.24, ly = b.y + b.h - Math.max(16, (b.y + b.h - geo.pelo) * 0.45); x.save(); x.strokeStyle = 'rgba(220,230,255,.45)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(lx, ly - 9); x.lineTo(q[0] - q[2] * 0.5, q[1] - q[2] * 0.866); x.moveTo(lx, ly + 9); x.lineTo(q[0] - q[2] * 0.5, q[1] + q[2] * 0.866); x.stroke(); x.beginPath(); x.arc(lx, ly, 9, 0, 7); x.strokeStyle = '#fff'; x.lineWidth = 1.6; x.stroke();
  x.beginPath(); x.arc(q[0], q[1], q[2], 0, 7); x.fillStyle = '#0c1836'; x.fill(); x.fillStyle = O.rgba(col, 0.16); x.fill(); x.save(); x.clip();
  if (!st.gelo) { var di = {}; ora.sp.forEach(function (s) { di[s.nome] = s; }); W.p.forEach(function (p) { if (di[p.sp]) icona(S, di[p.sp], p.x, p.y, l ? 6.2 : 5.6); }); W.lampi.forEach(function (w) { var k = w.t / 0.55; x.strokeStyle = 'rgba(255,240,170,' + (1 - k) + ')'; x.lineWidth = 2.5; x.beginPath(); x.arc(w.x, w.y, 7 + 16 * k, 0, 7); x.stroke(); }); } x.restore();
  x.beginPath(); x.arc(q[0], q[1], q[2], 0, 7); x.strokeStyle = '#cfdaff'; x.lineWidth = 4; x.stroke(); x.restore(); if (st.gelo) S.scrivi('?', q[0], q[1], { a: 'center', b: 'middle', d: 60, p: 700, c: L.COL.mu });
  var lato = 'cubetto di ' + num(st.lato, 2).replace(/,0$/, '') + ' nm di lato'; S.scrivi(lato, q[0], q[1] + q[2] + 20, { a: 'center', d: 12.5, c: L.COL.mu }); if (l) S.scrivi('(acqua non disegnata: ' + num(55.3 * 6.022e26 * Math.pow(st.lato * 1e-9, 3), 2) + ' molecole)', q[0], q[1] + q[2] + 37, { a: 'center', d: 12, c: L.COL.mu });
  // barre delle concentrazioni in scala logaritmica
  if (l) { barre(S, 556, 30, 250); if (!st.gelo && !st.cela) verifica(S, 556, 30 + Math.min(7, ora.sp.length) * (ora.sp.length > 5 ? 36 : 42) + 34, 250); } else { // telefono: legenda sotto la lente
   var n = 0; ora.sp.filter(function (s) { return s.ruolo !== 'sp'; }).slice(0, 4).forEach(function (s) { var X = 214 + (n % 2) * 100, Y = q[1] + q[2] + 42 + Math.floor(n / 2) * 20; icona(S, s, X, Y - 4, 4.6); S.scrivi(s.nome, X + 11, Y, { d: 12 }); n++; }); }
  scala(S, l ? 40 : 16, l ? 420 : 366, l ? 740 : 388);
 }
 function barre(S, a, b, w) {
  var x = S.x, R = ora.sp.slice(0, 7), dy = R.length > 5 ? 36 : 42, x0 = a, ww = w - 4; S.scrivi('concentrazioni (mol/L), ogni tacca = ×100', a, b - 8, { d: 12.5, c: L.COL.mu });
  R.forEach(function (s, i) {
   var y = b + i * dy + 4; icona(S, s, a + 8, y + 7, 5.4); S.scrivi(s.nome, a + 24, y + 12, { d: 14, p: 600 }); if (s.ruolo === 'sp') S.scrivi('spettatore', a + 30 + S.largo(s.nome, { d: 14, p: 600 }), y + 12, { d: 11.5, c: L.COL.mu }); S.scrivi(st.gelo ? '?' : num(s.c), a + w, y + 12, { d: 13.5, p: 600, a: 'right' });
   x.save(); x.fillStyle = 'rgba(159,180,255,.12)'; S.tondo(x0, y + 18, ww, 9, 4); x.fill(); if (!st.gelo) { var f = L.limita((Math.log10(s.c) + 14) / 14, 0, 1); x.fillStyle = COL[s.ruolo] || COL.sp; S.tondo(x0, y + 18, Math.max(3, f * ww), 9, 4); x.fill(); } x.strokeStyle = 'rgba(10,15,32,.75)'; x.lineWidth = 1; x.beginPath(); for (var k = 1; k < 7; k++) { x.moveTo(x0 + ww * k / 7, y + 18); x.lineTo(x0 + ww * k / 7, y + 27); } x.stroke(); x.restore();
  });
  if (!st.gelo) S.scrivi('[H₃O⁺]·[OH⁻] = 1,0·10⁻¹⁴ sempre', a, b + R.length * dy + 14, { d: 12.5, c: L.COL.mu });
 }
 /* regola del compito, a colpo d'occhio: 50·x contro C */
 function verifica(S, a, b, w) {
  if (b > 330 || (st.b.id !== 'acqua' && st.VB > 0)) return; var q = sol(st.a.id), c = ora.L[0][1], x = S.x, K = q.tipo === 'sa' || q.tipo === 'sb' ? KW / q.K : q.K, v, ok, t; if (q.tipo === 'sn') return;
  if (!q.K) { ok = c * (q.nOH || 1) >= 1e-5; S.scrivi(ok ? '✓ C ≥ 10⁻⁵ M: l’acqua non conta' : '✗ C < 10⁻⁵ M: conta anche l’acqua', a, b + 12, { d: 13, p: 600, c: ok ? L.COL.ok : L.COL.rv }); return; }
  v = 50 * Math.sqrt(K * c); ok = v <= c; var m = Math.max(v, c) * 1.02; S.scrivi('regola X ≤ A/50, con x = √(K·C)', a, b, { d: 12.5, c: L.COL.mu });
  [['C', c, '#9fb4ff'], ['50·x', v, ok ? L.COL.ok : L.COL.rv]].forEach(function (r, i) { var y = b + 8 + i * 22; S.scrivi(r[0], a + 34, y + 12, { d: 13, p: 600, a: 'right' }); x.fillStyle = r[2]; S.tondo(a + 42, y + 2, Math.max(2, (w - 130) * r[1] / m), 13, 3); x.fill(); S.scrivi(num(r[1]) + ' M', a + w, y + 12, { d: 13, p: 600, a: 'right' }); });
  t = ok ? '✓ basta la formula semplice' : '✗ serve l’equazione completa'; S.scrivi(t, a, b + 70, { d: 13, p: 600, c: ok ? L.COL.ok : L.COL.rv });
 }
 function scala(S, a, b, w) {
  var x = S.x, i, gr = []; for (i = 0; i <= 14; i++) gr.push([i / 14, 'rgb(' + tinta(i).join(',') + ')']); x.save(); x.fillStyle = O.lin(x, a, 0, a + w, 0, gr); S.tondo(a, b, w, 16, 8); x.fill(); x.restore(); function px(p) { return a + w * L.limita(p, 0, 14) / 14; }
  for (i = 0; i <= 14; i += S.stretta ? 2 : 1) S.scrivi(String(i), px(i), b + 33, { a: 'center', d: 12.5, c: i === 7 ? '#fff' : L.COL.mu, p: i === 7 ? 700 : 400 }); S.scrivi('acida', a, b + 51, { d: 12.5, c: L.COL.mu }); S.scrivi('neutra', px(7), b + 51, { a: 'center', d: 12.5, c: L.COL.mu }); S.scrivi('basica', a + w, b + 51, { a: 'right', d: 12.5, c: L.COL.mu });
  if (st.prima !== undefined && st.prima !== null) { x.save(); x.strokeStyle = '#fff'; x.setLineDash([3, 3]); x.lineWidth = 2; x.beginPath(); x.moveTo(px(st.prima), b - 6); x.lineTo(px(st.prima), b + 20); x.stroke(); x.restore(); S.scrivi('prima', px(st.prima), b - 10, { a: 'center', d: 12, c: L.COL.mu }); }
  if (st.gelo) return; var p = px(ora.pH); x.save(); x.fillStyle = '#fff'; x.strokeStyle = '#0a0f20'; x.lineWidth = 2; x.beginPath(); x.moveTo(p, b + 3); x.lineTo(p - 9, b - 12); x.lineTo(p + 9, b - 12); x.closePath(); x.fill(); x.stroke(); x.restore(); if (st.prima === undefined || st.prima === null || Math.abs(px(st.prima) - p) > 60) S.scrivi(dec(ora.pH, 2), p, b - 17, { a: 'center', d: 14, p: 700 });
 }
 S = L.scena({ nome: 'Becher con pH-metro e lente sulle particelle', file: 'ph', larga: [820, 478], stretta: [420, 430], animata: true, riserva: 78, disegna: disegna,
  descrivi: function () { return 'Nel becher ' + num(ora.V) + ' millilitri, ' + ora.L.map(function (x) { return x[0].nome + ' ' + num(x[1]) + ' molare'; }).join(' e ') + '. ' + (st.gelo ? 'pH coperto.' : 'pH ' + dec(ora.pH, 2) + (ora.alfa !== null ? ', grado di dissociazione ' + num(ora.alfa) : '') + '.'); },
  daCapo: function () { if (B.modoOra === 'esplora') { st.prima = null; versa(0); } else B.modo(B.modoOra); },
  maniglie: function () { if (st.gelo || !geo.bk) return []; var b = geo.bk; return [{ id: 'liv', nome: 'Livello: versa ' + sol(st.b.id).nome.replace(/ \(.*/, ''), x: b.x + 2, y: geo.pelo, r: 22, segno: 11, verso: 'y', cursore: 'ns-resize', dentro: function (X, Y) { return X > b.x - 12 && X < b.x + b.w && Math.abs(Y - geo.pelo) < 8; }, muovi: function (X, Y, dx, dy) { versa(st.VB - dy / (b.h - 10) * st.cap); }, passo: function (dx, dy, big) { versa(st.VB + (dx - dy) * st.Vm * (big ? 0.1 : 0.01)); }, valore: function () { return num(st.VB) + ' mL versati'; } }]; },
  passo: function (dt) {
   if (st.flusso > 0) st.flusso -= dt; if (st.verso !== undefined && st.verso !== null) { var d = st.verso - st.VB, m = st.Vm * dt / 1.6; if (Math.abs(d) <= m) { var v = st.verso; st.verso = null; versa(v); if (st.poi) { var f = st.poi; st.poi = null; f(); } } else versa(st.VB + (d > 0 ? m : -m)); }
   W.passo(dt, quadro(), 'liquido'); st.scambio = (st.scambio || 0) + dt; if (st.scambio > 0.75) { st.scambio = 0; scambia(); }
  } });
 B.sx.appendChild(S.el);
 var R1 = L.letture([{ id: 'pH', nome: 'pH' }, { id: 'pOH', nome: 'pOH' }, { id: 'h', nome: '[H₃O⁺] (M)' }, { id: 'oh', nome: '[OH⁻] (M)' }, { id: 'a', nome: 'α' }, { id: 'c', nome: 'C', unita: 'M' }, { id: 'V', nome: 'Volume', unita: 'mL' }]); B.sx.appendChild(R1.el);

 /* ----- grafico ----- */
 G = L.grafico({ nome: 'pH', alto: 200, x: { nome: 'C', unita: 'mol/L', min: 1e-9, max: 1, log: true }, y: { nome: 'pH', min: 0, max: 14 }, serie: [], onx: function (v) { if (st.gelo || B.modoOra === 'prevedi') return; if (st.vista === 'V') versa(v); else if (st.b.id === 'acqua') { st.a.C = parseFloat(v.toPrecision(3)) * (st.a.V + st.VB) / st.a.V; if (st.a.C > 1) { st.a.C = 1; } cC.metti(st.a.C); calcola(); S.tocca(); } } });
 var pV = L.scelta({ nome: 'Grafico', riga: true, opzioni: [['C', 'pH e C'], ['V', 'pH e volume versato'], ['a', 'α e C']], val: 'C', onch: function (v) { st.vista = v; grafico(); } }), nota = h('p', { class: 'lb-nt' }), pannG = L.gruppo(null, [h('div', { class: 'lb-riga', style: 'margin:0 0 6px' }, [pV.el]), G.el, nota]);
 function serieC(q) {
  var base = q.tipo === 'bf' || q.tipo === 'bd' || q.tipo === 'sa', K = q.tipo === 'sa' || q.tipo === 'sb' ? KW / q.K : q.K, R = [{ id: 'e', nome: 'pH esatto di ' + q.nome.replace(/ \(.*/, ''), colore: L.SERIE[0], tratto: [], f: function (c) { return pHdi(q, c); } }];
  if (q.tipo !== 'sn') R.push({ id: 's', nome: q.K ? 'formula semplice √(K·C)' : base ? '14 + log[OH⁻]' : '−log C', colore: L.SERIE[3], tratto: [6, 4], f: function (c) { var x = q.K ? Math.sqrt(K * c) : c * (q.nOH || 1); return base ? 14 + Math.log10(x) : -Math.log10(x); } }); if (q.K) R.push({ id: 'f', nome: base ? 'base forte' : 'acido forte', colore: L.SERIE[1], tratto: [2, 4], f: function (c) { return pHdi(sol(base ? 'naoh' : 'hcl'), c); } }); return R;
 }
 function grafico() {
  var q = sol(st.a.id), c = ora.L[0][1], due = st.b.id !== 'acqua' && st.VB > 0, v = st.vista, P, i; nota.textContent = '';
  if (v === 'V') {
   P = []; if (!st.gelo) for (i = 0; i <= 160; i++) { var x = st.Vm * i / 160; P.push([x, becher(st.a, st.b, x).pH]); } var Bq = sol(st.b.id), z = { af: 1, ad: 1, bf: -1, bd: -1 }, eq = z[q.tipo] && z[Bq.tipo] && z[q.tipo] !== z[Bq.tipo] ? st.a.C * st.a.V * (q.nOH || 1) / (st.b.C * (Bq.nOH || 1)) : null; if (eq && eq < st.Vm && !st.gelo) { [-1, -0.3, -0.1, -0.01, 0, 0.01, 0.1, 0.3, 1].forEach(function (u) { P.push([eq * (1 + u * 0.01), becher(st.a, st.b, eq * (1 + u * 0.01)).pH]); }); P.sort(function (a, b) { return a[0] - b[0]; }); }
   G.metti({ x: { nome: 'volume versato', unita: 'mL', min: 0, max: st.Vm }, y: { nome: 'pH', min: 0, max: 14 }, serie: [{ id: 'v', nome: 'pH', colore: L.SERIE[0], tratto: [], punti: P }], segni: [{ y: 7, nome: 'neutro' }].concat(eq && eq < st.Vm && B.modoOra === 'esplora' ? [{ x: eq, nome: 'moli uguali' }] : []), punti: st.gelo ? [] : [{ x: st.VB, y: ora.pH, nome: 'adesso' }] });
  } else if (v === 'a') {
   if (!q.K) { nota.textContent = q.nome + ' è un elettrolita forte: è sempre tutto dissociato (α = 1). Scegli un acido o una base debole per vedere la curva.'; } var F = function (cc) { if (!q.K) return 1; return becher({ id: q.id, C: cc, V: 1 }, ACQUA, 0).alfa; };
   G.metti({ x: { nome: 'C', unita: 'mol/L', min: 1e-9, max: 1, log: true }, y: { nome: q.tipo === 'sa' || q.tipo === 'sb' ? 'frazione idrolizzata' : 'α', min: 0, max: 1.05 }, serie: [{ id: 'a', nome: 'α', colore: L.SERIE[0], tratto: [], f: F }], segni: [], punti: st.gelo || due ? [] : [{ x: c, y: F(c), nome: 'adesso' }] });
  } else { var lim = q.tipo === 'ad' || q.tipo === 'bd' ? 2500 * q.K : null; G.metti({ x: { nome: 'C', unita: 'mol/L', min: 1e-9, max: 1, log: true }, y: { nome: 'pH', min: 0, max: 14 }, serie: st.gelo ? [] : serieC(q), segni: [{ y: 7, nome: 'neutro' }].concat(lim && lim < 1 && !st.gelo && !st.cela ? [{ x: lim, nome: 'C = 2500·K' }] : []), punti: st.gelo || due ? [] : [{ x: c, y: ora.pH, nome: 'adesso' }] }); if (due) nota.textContent = 'Le curve valgono per ' + q.nome + ' da solo: per la miscela guarda «pH e volume versato».'; else if (lim && !st.cela) nota.textContent = 'A sinistra di C = 2500·K la regola X ≤ A/50 non vale più e la formula semplice si stacca dalla curva vera.'; }
 }

 /* ----- comandi ----- */
 var mA, mB, cC, cV, cCB, cVB, bVersa, boxC = h('div', { style: 'display:contents' }), metodoEl = h('div'), pannM = L.gruppo('Come si fa nel compito', [metodoEl], { chiuso: false });
 function voci(conCompiti) { var R = GRUPPI.map(function (G0) { return { gruppo: G0[1], opzioni: SOL.filter(function (s) { return !s.compito && (G0[0] === 's' ? s.tipo.charAt(0) === 's' : s.tipo === G0[0]); }).map(function (s) { return ['s:' + s.id, s.nome + (s.K && s.tipo !== 'sa' && s.tipo !== 'sb' ? ', ' + (s.HA ? 'Ka' : 'Kb') + ' = ' + num(s.K) : '')]; }) }; }); if (conCompiti) R.push({ gruppo: 'Dati di un compito', opzioni: COMPITI.map(function (c) { return ['c:' + c.id, c.nome]; }) }); return R; }
 function carica(o) { st.compito = o.nome ? o : null; st.a = { id: o.a.id, C: o.a.C, V: o.a.V }; st.b = { id: o.b.id, C: o.b.C || 0.1 }; st.VB = o.VB || 0; st.Vm = o.Vm || 900; st.verso = null; st.prima = null; if (o.vista) { st.vista = o.vista; pV.metti(o.vista); } comandi(); calcola(); S.ridisegna(); }
 function apri(v) { if (v[0] === 'c') carica(COMPITI.filter(function (c) { return c.id === v.slice(2); })[0]); else { var id = v.slice(2), c0 = st.a.C; carica({ a: { id: id, C: c0, V: st.a.V }, b: st.b, VB: st.VB, Vm: st.Vm }); } }
 function comandi() {
  boxC.innerHTML = ''; var fissi = st.fissi || {}, q = sol(st.a.id), comp = q.compito || st.compito;
  mA = L.menu({ nome: 'Nel becher', opzioni: comp ? [{ gruppo: 'Adesso', opzioni: [['c:' + (st.compito ? st.compito.id : ''), st.compito ? st.compito.nome : q.nome]] }].concat(voci(true).slice(0, 5)).concat([voci(true)[5]]) : voci(true), val: st.compito ? 'c:' + st.compito.id : 's:' + st.a.id, onch: apri });
  cC = L.cursore({ nome: 'Concentrazione', min: 1e-8, max: 1, val: st.a.C, unita: 'M', log: true, numero: true, onch: function (v) { st.a.C = v; calcola(); S.tocca(); } });
  cV = L.cursore({ nome: 'Volume', min: 10, max: 500, passo: 1, val: st.a.V, unita: 'mL', numero: true, onch: function (v) { st.a.V = v; calcola(); S.tocca(); } });
  mB = L.menu({ nome: 'Versa', opzioni: [['s:acqua', 'acqua']].concat(voci(false)).concat(sol(st.b.id).compito ? [['s:' + st.b.id, sol(st.b.id).nome]] : []), val: 's:' + st.b.id, onch: function (v) { st.b.id = v.slice(2); st.VB = 0; st.Vm = st.b.id === 'acqua' ? 900 : 150; if (st.b.id !== 'acqua') { st.vista = 'V'; pV.metti('V'); } comandi(); calcola(); S.tocca(); } });
  cCB = L.cursore({ nome: 'Concentrazione', min: 1e-6, max: 1, val: st.b.C, unita: 'M', log: true, numero: true, onch: function (v) { st.b.C = v; calcola(); S.tocca(); } });
  cVB = L.cursore({ nome: 'Volume versato', min: 0, max: st.Vm, val: st.VB, unita: 'mL', numero: true, cifre: 3, onch: function (v) { st.verso = null; versa(v); } });
  var A = []; if (!fissi.a) A.push(mA.el); if (st.compito && !fissi.a) A.push(h('p', { class: 'lb-nt', text: st.compito.prova })); if (!fissi.C) A.push(cC.el); if (!fissi.V) A.push(cV.el); if (fissi.testo) A.unshift(h('p', { class: 'lb-nt', html: fissi.testo }));
  if (A.length) boxC.appendChild(L.gruppo(null, A)); var P = []; if (!fissi.b) P.push(mB.el); if (st.b.id !== 'acqua' && !fissi.CB) P.push(cCB.el); if (!fissi.VB) P.push(cVB.el); if (P.length) boxC.appendChild(L.gruppo(null, P));
  boxC.appendChild(pannG); if (!fissi.metodo) boxC.appendChild(pannM); boxC.appendChild(L.gruppo('Come leggere la figura', [h('p', { class: 'lb-nt', html: 'La <b>lente</b> mostra un cubetto di soluzione con le particelle in proporzione vera: se α è 1,3% quasi tutte le molecole sono intere. I lampi sono molecole che si dissociano e si ricombinano: all’equilibrio succede di continuo. Le <b>barre</b> sono in scala logaritmica, altrimenti le concentrazioni piccole non si vedrebbero.' }), L.interruttore({ nome: 'Indicatore universale (colora la soluzione)', val: st.ind, onch: function (v) { st.ind = v; S.ridisegna(); } }).el, h('p', { class: 'lb-nt', text: 'Costanti: slide 18 p. 10. Kw = 1,0·10⁻¹⁴ a 25 °C. Per NH₄⁺ qui Ki = Kw/Kb = 5,71·10⁻¹⁰.' })], { chiuso: true }));
 }
 function aggiorna() {
  var due = st.b.id !== 'acqua' && st.VB > 0, q = sol(st.a.id), c = ora.L[0][1], gl = st.gelo; R1.metti('pH', gl ? null : dec(ora.pH, 2)); R1.metti('pOH', gl ? null : dec(14 - ora.pH, 2)); R1.metti('h', gl ? null : num(ora.h)); R1.metti('oh', gl ? null : num(ora.oh)); R1.metti('V', num(ora.V)); R1.metti('c', num(c)); R1.nome('c', due ? 'C di ' + q.nome.replace(/ \(.*/, '') : 'C');
  R1.nome('a', ora.debole && (ora.debole.tipo === 'sa' || ora.debole.tipo === 'sb') ? 'Idrolizzato' : 'α'); R1.metti('a', gl ? null : ora.alfa === null ? (q.tipo === 'sn' ? '–' : '1') : num(ora.alfa));
  if (!gl && B.modoOra === 'esplora') { var m = due ? metodoMiscela(st.a, st.b, st.VB) : metodo(q, c); metodoEl.innerHTML = '<ol class="lb-passi">' + m.passi.map(function (p) { return '<li>' + L.esc(p) + '</li>'; }).join('') + '</ol><p class="lb-nt">pH esatto del becher: <b>' + dec(ora.pH, 2) + '</b>' + (m.pH !== null && Math.abs(m.pH - ora.pH) >= 0.02 ? ', differenza ' + dec(Math.abs(m.pH - ora.pH), 2) : '') + '.</p>'; }
  grafico();
 }

 /* ----- prevedi ----- */
 function nuovaDomanda() {
  var q = domanda(Math.random); boxM.innerHTML = ''; st.compito = null; st.fissi = {}; st.a = q.a; st.b = { id: q.b.id, C: q.b.C || 0.1 }; st.VB = q.VB0; st.Vm = Math.max(q.VB1 * 1.2, st.b.id === 'acqua' ? 900 : 100); st.verso = null; st.prima = null; st.vista = q.VB1 && st.b.id !== 'acqua' ? 'V' : q.tipo === 'alfa' ? 'a' : 'C'; pV.metti(st.vista);
  var mostraPrima = q.tipo === 'diluisci' || q.tipo === 'alfa'; st.gelo = !mostraPrima; boxC.innerHTML = ''; calcola(); S.ridisegna();
  var base = { testo: q.testo, onEsito: esito, altra: nuovaDomanda, spiega: L.esc(q.spiega), dopo: function () { st.gelo = false; if (q.VB1 > 0) { if (mostraPrima) st.prima = ora.pH; versaFino(q.VB1); } boxC.appendChild(pannG); calcola(); S.tocca(); } }; // il grafico compare dopo la risposta
  if (q.numero !== undefined) { base.giusta = q.numero; base.tollAss = 0.03; base.etichetta = 'pH ='; base.scrivi = function (v) { return dec(v, 2); }; boxM.appendChild(L.domandaNumero(base)); } else { base.opzioni = q.opzioni; base.giusta = q.giusta; boxM.appendChild(L.domanda(base)); }
 }
 /* ----- sfide ----- */
 function pronta(o, fissi) { return function () { st.fissi = fissi; st.gelo = false; st.cela = !!(fissi && fissi.cela); carica(o); st.compito = null; }; }
 var AC = 'a:CH₃COOH', KA = sol(AC).K, SFIDE = [
  { nome: 'Un pH su misura', testo: 'Trova la concentrazione di <b>acido acetico</b> che dà pH = 3,50 (errore massimo 0,02).', prepara: pronta({ a: { id: AC, C: 0.1, V: 100 }, b: { id: 'acqua' }, vista: 'C' }, { a: 1, V: 1, b: 1, VB: 1, metodo: 1 }), verifica: function () { return { ok: Math.abs(ora.pH - 3.5) <= 0.02, testo: 'Adesso pH = ' + dec(ora.pH, 2) + ' con C = ' + num(ora.L[0][1]) + ' M.' }; }, aiuto: '[H₃O⁺] = 10^−3,5 = 3,16·10⁻⁴ M. Da Ka = x²/(C − x) ricava C = x + x²/Ka.', mostra: function () { var x = Math.pow(10, -3.5); st.a.C = x + x * x / KA; cC.metti(st.a.C); calcola(); S.tocca(); }, spiega: 'C = x + x²/Ka = 6,03·10⁻³ M. Con la formula semplice x²/Ka verrebbe 5,71·10⁻³ M: qui x non è trascurabile.' },
  { nome: 'Debole ma concentrato', testo: 'HCl 1,0·10⁻³ M ha pH 3,00. Quanto deve essere concentrato l’acido acetico per avere <b>lo stesso pH</b>? (errore massimo 0,02)', prepara: pronta({ a: { id: AC, C: 1e-3, V: 100 }, b: { id: 'acqua' }, vista: 'C' }, { a: 1, V: 1, b: 1, VB: 1, metodo: 1 }), verifica: function () { return { ok: Math.abs(ora.pH - 3) <= 0.02, testo: 'Adesso pH = ' + dec(ora.pH, 2) + ' con C = ' + num(ora.L[0][1]) + ' M.' }; }, aiuto: 'Serve [H₃O⁺] = 10⁻³ M: C = x + x²/Ka.', mostra: function () { st.a.C = 1e-3 + 1e-6 / KA; cC.metti(st.a.C); calcola(); S.tocca(); }, spiega: 'Servono 0,0581 M, cioè 58 volte l’HCl: stesso pH non vuol dire stessa concentrazione.' },
  { nome: 'Acqua quanto basta', testo: 'Nel becher ci sono 100 mL di HCl 0,10 M (pH 1,00). Versa acqua fino a pH <b>1,70</b> (errore massimo 0,02).', prepara: pronta({ a: { id: 'hcl', C: 0.1, V: 100 }, b: { id: 'acqua' }, vista: 'V' }, { a: 1, C: 1, V: 1, b: 1, metodo: 1 }), verifica: function () { return { ok: Math.abs(ora.pH - 1.7) <= 0.02, testo: 'Adesso pH = ' + dec(ora.pH, 2) + ' con ' + num(ora.V) + ' mL in tutto.' }; }, aiuto: 'Serve [H₃O⁺] = 10^−1,7 = 0,020 M: di quante volte devi diluire?', mostra: function () { versaFino(401); }, spiega: 'Da 0,10 a 0,020 M: 5 volte, cioè 500 mL in tutto e 400 mL d’acqua.' },
  { nome: 'Il limite della formula semplice', testo: 'Abbassa la concentrazione dell’acido acetico fino al punto in cui la verifica <b>X ≤ A/50</b> vale ancora <b>per un pelo</b> (errore massimo 4%).', prepara: pronta({ a: { id: AC, C: 0.5, V: 100 }, b: { id: 'acqua' }, vista: 'C' }, { a: 1, V: 1, b: 1, VB: 1, metodo: 1, cela: 1 }), verifica: function () { var c = ora.L[0][1], x = Math.sqrt(KA * c), r = 50 * x / c; return { ok: Math.abs(c / (2500 * KA) - 1) <= 0.04, testo: '50·√(Ka·C) = ' + num(50 * x) + ' M contro C = ' + num(c) + ' M' + (r > 1 ? ': la verifica è già fallita.' : '.') }; }, aiuto: 'Scrivi 50·√(Ka·C) = C ed eleva al quadrato.', mostra: function () { st.a.C = 2500 * KA; cC.metti(st.a.C); calcola(); S.tocca(); }, spiega: '50·√(Ka·C) = C dà C = 2500·Ka = 0,0438 M: è un conto da fare a mente prima di scegliere la formula.' },
  { nome: 'Neutralizza', testo: 'Nel becher ci sono 40 mL di NaOH 0,080 M. Versa HCl 0,050 M fino ad avere pH <b>7</b> (tra 6 e 8).', prepara: pronta({ a: { id: 'naoh', C: 0.08, V: 40 }, b: { id: 'hcl', C: 0.05 }, Vm: 120, vista: 'V' }, { a: 1, C: 1, V: 1, b: 1, CB: 1, metodo: 1 }), verifica: function () { return { ok: ora.pH >= 6 && ora.pH <= 8, testo: 'Adesso pH = ' + dec(ora.pH, 2) + ' con ' + num(st.VB) + ' mL di HCl.' }; }, aiuto: 'Le moli devono essere uguali: 0,080·40 = 0,050·V. Puoi scrivere il volume nel campo.', mostra: function () { versaFino(64); }, spiega: 'V = 0,080·40/0,050 = 64 mL. Attorno a quel punto basta una goccia per saltare di molte unità di pH.' }
 ];
 var boxM = B.sotto;
 function cambiaModo(m) { boxM.innerHTML = ''; st.gelo = false; st.fissi = null; st.cela = false; st.verso = null; st.poi = null; if (m === 'prevedi') { nuovaDomanda(); return; } if (m === 'sfida') { var sf = L.sfide({ elenco: SFIDE, onEsito: function (i, ok) { if (ok) esito(true); } }); boxM.appendChild(sf.el); sf.apri(0); return; } carica({ a: { id: AC, C: 0.1, V: 100 }, b: { id: 'acqua' }, vista: 'C' }); }
 B.dx.appendChild(boxC);
 var c0 = dati && COMPITI.filter(function (c) { return c.id === dati; })[0]; carica(c0 || { a: st.a, b: st.b, vista: 'C' });
 return { S: S, st: st, B: B };
}

g.B6LAB = g.B6LAB || {};
g.B6LAB.ph = { mount: mount, _core: { SOL: SOL, sol: sol, COMPITI: COMPITI, sistema: sistema, specie: specie, becher: becher, pHdi: pHdi, metodo: metodo, metodoMiscela: metodoMiscela, domanda: domanda, tinta: tinta } };
if (typeof module !== 'undefined') module.exports = g.B6LAB.ph;
})(typeof window !== 'undefined' ? window : globalThis);
