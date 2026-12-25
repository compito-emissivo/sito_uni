/* Laboratorio "Soluzioni che si mescolano" · Chimica, Blocco 3 (B3LAB.ioniche).
 * Tre esperimenti (slide 9 della docente, p. 13 e 53–67; appunti p. 104 e 109; problema 3.9):
 *  versa  una soluzione si versa nell'altra: gli ioni nuotano, quelli che si uniscono diventano solido, gas o acqua, gli altri restano a guardare.
 *         Millimoli, concentrazioni e massa del precipitato mentre si versa;
 *  netta  equazione ionica completa a tessere: si cancellano gli ioni spettatori e quello che resta è l'equazione ionica netta;
 *  tipi   sintesi, decomposizione, scambio semplice e doppio scambio con i pezzi che cambiano posto (slide 9, p. 53–54).
 * Le reazioni sono solo quelle delle slide e degli appunti (più una coppia in cui non succede niente): nessuna regola di solubilità generale.
 * Parte pura in _core, provata in tests/lab_ioniche_b3_test.js. */
(function (g) {
'use strict';
var L = g.Lab || {}, K = g.ChimicaB3; if (!K && typeof require !== 'undefined') { require('./core.js'); K = g.ChimicaB3; }
var M = K.massaMolare;
function B(f) { return K.bella(f); }
function scegli(l, r) { return l[Math.floor(r() * l.length)]; }
function mischia(l, r) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
function n3(v) { return K.n3(v, 3); } function n4(v) { return K.n3(v, 4); }
function mm(f) { return K.n3(M(f) * (1 + 1e-9), 4); }
function elenco(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }
function mcd(a, b) { return b ? mcd(b, a % b) : a; }

/* ================================================================ sostanze ================================================================ */
/* in acqua si separano del tutto in ioni; quelle che non sono qui restano intere (solidi, gas, acqua) */
var SALI = { BaCl2: [['Ba^2+', 1], ['Cl^-', 2]], Na2SO4: [['Na^+', 2], ['SO4^2-', 1]], NaCl: [['Na^+', 1], ['Cl^-', 1]], AgNO3: [['Ag^+', 1], ['NO3^-', 1]], NaNO3: [['Na^+', 1], ['NO3^-', 1]], 'Pb(NO3)2': [['Pb^2+', 1], ['NO3^-', 2]], KI: [['K^+', 1], ['I^-', 1]], KNO3: [['K^+', 1], ['NO3^-', 1]], KCl: [['K^+', 1], ['Cl^-', 1]],
 HNO3: [['H^+', 1], ['NO3^-', 1]], HCl: [['H^+', 1], ['Cl^-', 1]], H2SO4: [['H^+', 2], ['SO4^2-', 1]], NaOH: [['Na^+', 1], ['OH^-', 1]], 'Ca(OH)2': [['Ca^2+', 1], ['OH^-', 2]], Na2CO3: [['Na^+', 2], ['CO3^2-', 1]], CaCl2: [['Ca^2+', 1], ['Cl^-', 2]], FeCl2: [['Fe^2+', 1], ['Cl^-', 2]] };
var FASI = { BaSO4: 's', AgCl: 's', PbI2: 's', CaCO3: 's', FeS: 's', CO2: 'g', H2S: 'g', H2O: 'l' };
function eIone(f) { return /\^/.test(f); }
function carica(f) { var m = /\^(\d*)([+-])$/.exec(f); return m ? (m[1] ? +m[1] : 1) * (m[2] === '+' ? 1 : -1) : 0; }

/* id, A (nel becher) e B (si versa), prodotti, fonte, {VA mL, CA mol/L oppure mA g se A è solido, CB, VB da versare, Vm massimo, che, col: colore vero del solido} */
var REA = [
 ['P3.9', 'BaCl2', 'Na2SO4', ['BaSO4', 'NaCl'], 'problema 3.9', { VA: 50, CA: 0.2, CB: 0.3, VB: 30, Vm: 60, che: 'solido', col: [244, 246, 252], nc: 'bianco' }],
 ['r-ag', 'AgNO3', 'NaCl', ['AgCl', 'NaNO3'], 'slide 9, p. 63', { VA: 50, CA: 0.1, CB: 0.1, VB: 30, Vm: 100, che: 'solido', col: [240, 242, 250], nc: 'bianco' }],
 ['r-pb', 'Pb(NO3)2', 'KI', ['PbI2', 'KNO3'], 'slide 9, p. 64', { VA: 50, CA: 0.1, CB: 0.2, VB: 25, Vm: 80, che: 'solido', col: [255, 214, 40], nc: 'giallo' }],
 ['r-ba', 'BaCl2', 'H2SO4', ['BaSO4', 'HCl'], 'slide 9, p. 66', { VA: 40, CA: 0.2, CB: 0.25, VB: 20, Vm: 60, che: 'solido', col: [244, 246, 252], nc: 'bianco' }],
 ['r-ca', 'Ca(OH)2', 'Na2CO3', ['CaCO3', 'NaOH'], 'slide 9, p. 67', { VA: 200, CA: 0.02, CB: 0.1, VB: 25, Vm: 80, che: 'solido', col: [242, 244, 250], nc: 'bianco' }],
 ['r-hno', 'HNO3', 'NaOH', ['NaNO3', 'H2O'], 'slide 9, p. 62', { VA: 50, CA: 0.1, CB: 0.1, VB: 30, Vm: 100, che: 'acqua' }],
 ['r-hcl', 'Ca(OH)2', 'HCl', ['CaCl2', 'H2O'], 'slide 9, p. 13', { VA: 200, CA: 0.02, CB: 0.1, VB: 50, Vm: 140, che: 'acqua' }],
 ['r-co2', 'CaCO3', 'HCl', ['CaCl2', 'CO2', 'H2O'], 'slide 9, p. 65', { VA: 50, mA: 1, CB: 0.5, VB: 20, Vm: 60, che: 'gas' }],
 ['r-h2s', 'FeS', 'HCl', ['FeCl2', 'H2S'], 'slide 9, p. 66', { VA: 50, mA: 0.44, CB: 0.5, VB: 10, Vm: 30, che: 'gas', scuro: 1 }],
 ['r-no', 'NaCl', 'KNO3', ['NaNO3', 'KCl'], '', { VA: 50, CA: 0.1, CB: 0.1, VB: 40, Vm: 100, che: 'niente' }]
].map(function (x) { var q = x[5], b = K.bilancia([x[1], x[2]], x[3]); q.id = x[0]; q.A = x[1]; q.B = x[2]; q.p = x[3]; q.da = x[4]; q.c = b.c; q.solA = !SALI[x[1]]; q.ion = completa(q); q.net = netta(q.ion); q.spe = spettatori(q.ion); q.ioni = dissolti(q); q.esce = q.p.filter(function (f) { return FASI[f] && (f !== 'H2O' || q.che === 'acqua'); })[0] || null; q.nA = q.solA ? 1000 * q.mA / M(q.A) : q.VA * q.CA; return q; });
function rea(id) { return REA.filter(function (q) { return q.id === id; })[0]; }

/* ================================================================ equazioni ================================================================ */
/* equazione ionica completa: {r: [[n, specie]], p: [[n, specie]]}, con gli ioni uguali dello stesso lato già sommati */
function completa(q) {
 function lato(l, c) { var o = []; l.forEach(function (f, i) { (SALI[f] || [[f, 1]]).forEach(function (z) { var gia = o.filter(function (w) { return w[1] === z[0]; })[0]; if (gia) gia[0] += z[1] * c[i]; else o.push([z[1] * c[i], z[0]]); }); }); return o; }
 return { r: lato([q.A, q.B], q.c), p: lato(q.p, q.c.slice(2)) };
}
/* ioni che compaiono uguali dalle due parti (nella quantità comune) */
function spettatori(I) { return I.r.filter(function (x) { return eIone(x[1]) && I.p.some(function (y) { return y[1] === x[1]; }); }).map(function (x) { return x[1]; }); }
/* tolti gli ioni in tolti (predefinito: tutti gli spettatori); div = quanto si può ancora semplificare */
function togli(I, tolti) {
 function v(l, f) { var x = l.filter(function (y) { return y[1] === f; })[0]; return x ? x[0] : 0; } var R = { r: [], p: [] };
 ['r', 'p'].forEach(function (k) { I[k].forEach(function (x) { var c = tolti.indexOf(x[1]) >= 0 ? Math.min(v(I.r, x[1]), v(I.p, x[1])) : 0; if (x[0] - c > 0) R[k].push([x[0] - c, x[1]]); }); }); R.div = R.r.concat(R.p).reduce(function (a, x) { return mcd(a, x[0]); }, 0) || 1; return R;
}
function netta(I) { var R = togli(I, spettatori(I)), d = R.div; ['r', 'p'].forEach(function (k) { R[k] = R[k].map(function (x) { return [x[0] / d, x[1]]; }); }); R.r.sort(function (a, b) { return posto(a[1]) - posto(b[1]); }); return { r: R.r, p: R.p, volte: d }; }
/* ordine in cui si scrivono i reagenti: solidi, poi cationi, poi anioni */
function posto(f) { return carica(f) > 0 ? 1 : carica(f) < 0 ? 2 : 0; }
function fase(f) { return FASI[f] ? '(' + FASI[f] + ')' : ''; }
function scrivi(E) { function lato(l) { return l.map(function (x) { return (x[0] === 1 ? '' : x[0] + ' ') + B(x[1]) + fase(x[1]); }).join(' + '); } return E.r.length ? lato(E.r) + ' → ' + lato(E.p) : ''; }
function molecolare(q) { return scrivi({ r: [[q.c[0], q.A], [q.c[1], q.B]], p: q.p.map(function (f, i) { return [q.c[i + 2], f]; }) }); }
/* tutte le specie sciolte che si incontrano, prima quelle di A, poi di B, poi quelle nuove */
function dissolti(q) { var o = []; q.ion.r.concat(q.ion.p).forEach(function (x) { if (eIone(x[1]) && o.indexOf(x[1]) < 0) o.push(x[1]); }); return o; }

/* ================================================================ quantità ================================================================ */
/* v = mL di B versati. Millimoli di ogni ione sciolto, mmol di prodotto che esce, volume e concentrazioni. o = {nA, CB, VA} per cambiare i dati */
function stato(q, v, o) {
 o = o || {}; var nA = o.nA === undefined ? q.nA : o.nA, nB = (o.CB || q.CB) * v, V = (o.VA || q.VA) + v, xi = q.che === 'niente' ? 0 : Math.min(nA / q.c[0], nB / q.c[1]), n = {}; q.ioni.forEach(function (f) { n[f] = 0; });
 function metti(l, k) { (SALI[l] || []).forEach(function (z) { n[z[0]] += z[1] * k; }); } metti(q.A, nA); metti(q.B, nB);
 if (xi) { q.net.r.forEach(function (x) { if (eIone(x[1])) n[x[1]] -= x[0] * q.net.volte * xi; }); q.net.p.forEach(function (x) { if (eIone(x[1])) n[x[1]] += x[0] * q.net.volte * xi; }); } q.ioni.forEach(function (f) { if (n[f] < 1e-9 * (nA + nB)) n[f] = 0; });
 var ce = q.esce ? q.c[2 + q.p.indexOf(q.esce)] : 0, c = {}; q.ioni.forEach(function (f) { c[f] = n[f] / V; });
 return { nA: nA, nB: nB, V: V, xi: xi, n: n, c: c, esce: ce * xi, massa: q.esce ? ce * xi * M(q.esce) / 1000 : 0, restaA: q.solA ? nA - q.c[0] * xi : 0, veq: nA / q.c[0] * q.c[1] / (o.CB || q.CB), finito: xi ? (nA / q.c[0] < nB / q.c[1] * (1 - 1e-9) ? 'A' : nA / q.c[0] > nB / q.c[1] * (1 + 1e-9) ? 'B' : 'AB') : '' };
}
/* disegno: 1 pezzo = u mmol; a formule di A, b di B, e volte che la reazione netta è avvenuta con quei pezzi */
function pezzi(q, u, nA, nB) {
 var a = Math.round(nA / u), b = Math.round(nB / u + 1e-9), n = {}, e; q.ioni.forEach(function (f) { n[f] = 0; }); (SALI[q.A] || []).forEach(function (z) { n[z[0]] += z[1] * a; }); SALI[q.B].forEach(function (z) { n[z[0]] += z[1] * b; });
 e = q.che === 'niente' ? 0 : Math.min.apply(null, q.net.r.map(function (x) { return Math.floor((eIone(x[1]) ? n[x[1]] : a) / x[0]); })); q.net.r.forEach(function (x) { if (eIone(x[1])) n[x[1]] -= x[0] * e; }); q.net.p.forEach(function (x) { if (eIone(x[1])) n[x[1]] += x[0] * e; }); return { a: a, b: b, e: e, n: n, solido: q.che === 'solido' ? e : q.solA ? a - e : 0 };
}
function metodo(q, v, o) {
 var S = stato(q, v, o), R = ['Molecolare: <b>' + molecolare(q) + '</b>.', 'Ionica: ' + scrivi(q.ion) + '. Solidi, gas e acqua restano interi.'];
 if (q.che === 'niente') { R.push('Tutti gli ioni sono uguali dalle due parti: si cancellano tutti e <b>non succede niente</b>. Le due soluzioni si diluiscono soltanto.'); return R; }
 R.push('Spettatori: ' + elenco(q.spe.map(B)) + '. Restano: <b>' + scrivi(q.net) + '</b>.'); if (!v) return R;
 R.push(q.solA ? 'Moli: ' + B(q.A) + ' ' + n3(S.nA * M(q.A) / 1000) + ' g ÷ ' + mm(q.A) + ' = ' + n4(S.nA) + ' mmol; ' + B(q.B) + ' ' + n3(v) + ' mL · ' + n3((o && o.CB) || q.CB) + ' M = ' + n4(S.nB) + ' mmol.' : 'Millimoli = mL · mol/L: ' + B(q.A) + ' ' + n3((o && o.VA) || q.VA) + ' · ' + n3(S.nA / ((o && o.VA) || q.VA)) + ' = ' + n4(S.nA) + '; ' + B(q.B) + ' ' + n3(v) + ' · ' + n3((o && o.CB) || q.CB) + ' = ' + n4(S.nB) + '.');
 var eA = S.nA / q.c[0], eB = S.nB / q.c[1]; R.push('Diviso i coefficienti: ' + n4(eA) + ' e ' + n4(eB) + '. ' + (S.finito === 'AB' ? 'Finiscono insieme.' : 'Limitante: <b>' + B(S.finito === 'A' ? q.A : q.B) + '</b>.'));
 if (q.che === 'acqua') R.push('Si formano ' + n4(S.esce) + ' mmol di ' + B(q.esce) + '.'); else R.push((q.che === 'solido' ? 'Precipitano ' : 'Escono ') + n4(S.esce) + ' mmol di ' + B(q.esce) + ' · ' + mm(q.esce) + ' = <b>' + n3(S.massa) + ' g</b>.');
 var re = q.ioni.filter(function (f) { return S.n[f] > 0; }); R.push('Volume finale ' + n3((o && o.VA) || q.VA) + ' + ' + n3(v) + ' = ' + n3(S.V) + ' mL. ' + re.map(function (f) { return '[' + B(f) + '] = ' + n4(S.n[f]) + '/' + n3(S.V) + ' = ' + n3(S.c[f]) + ' M'; }).join('; ') + '.'); return R;
}

/* ================================================================ tipi di reazione ================================================================ */
/* pezzi [etichetta, gruppo prima, gruppo dopo]; i gruppi sono le formule, nell'ordine in cui compaiono nell'equazione */
var TIPIR = { sintesi: ['Sintesi (o combinazione)', 'più sostanze ne formano una'], decomposizione: ['Decomposizione', 'una sostanza ne dà due o più'], semplice: ['Scambio semplice (o sostituzione)', 'un elemento prende il posto di un altro'], doppio: ['Doppio scambio', 'due composti si scambiano i pezzi'] };
var ESE = [['CaO', 'H2O', 'Ca(OH)2', '', 'sintesi', 'slide 9, p. 53'], ['Mg', 'O2', 'MgO', '', 'sintesi', 'slide 9, p. 53'], ['CuCO3', '', 'CuO', 'CO2', 'decomposizione', 'slide 9, p. 53'], ['CaCO3', '', 'CaO', 'CO2', 'decomposizione', 'appunti p. 104'],
 ['Al', 'CuSO4', 'Al2(SO4)3', 'Cu', 'semplice', 'slide 9, p. 54'], ['Zn', 'CuSO4', 'ZnSO4', 'Cu', 'semplice', 'appunti p. 104'], ['BaCl2', 'Na2SO4', 'BaSO4', 'NaCl', 'doppio', 'slide 9, p. 54'], ['HNO3', 'NaOH', 'H2O', 'NaNO3', 'doppio', 'slide 9, p. 62'], ['AgNO3', 'NaCl', 'AgCl', 'NaNO3', 'doppio', 'slide 9, p. 63'],
 ['Pb(NO3)2', 'KI', 'PbI2', 'KNO3', 'doppio', 'slide 9, p. 64']].map(function (x, i) { var r = [x[0], x[1]].filter(Boolean), p = [x[2], x[3]].filter(Boolean), b = K.bilancia(r, p); return { id: 't' + i, r: r, p: p, c: b.c, tipo: x[4], da: x[5] }; });
/* pezzi da muovere: [scritta, colore 0–3, posto prima [formula, posizione], posto dopo] */
var PZ = { sintesi: [['A', 0, [0, 0], [2, 0]], ['B', 1, [1, 0], [2, 1]]], decomposizione: [['A', 0, [0, 0], [2, 0]], ['B', 1, [0, 1], [3, 0]]], semplice: [['A', 0, [0, 0], [2, 0]], ['B', 1, [1, 0], [3, 0]], ['C', 2, [1, 1], [2, 1]]], doppio: [['A', 0, [0, 0], [2, 0]], ['B', 1, [0, 1], [3, 1]], ['C', 2, [1, 0], [3, 0]], ['D', 3, [1, 1], [2, 1]]] };
/* che cosa sono i pezzi nell'esempio: A, B, C, D */
var COSA = { t0: ['CaO', 'H2O'], t1: ['Mg', 'O2'], t2: ['CuO', 'CO2'], t3: ['CaO', 'CO2'], t4: ['Al', 'Cu', 'SO4^2-'], t5: ['Zn', 'Cu', 'SO4^2-'], t6: ['Ba^2+', 'Cl^-', 'Na^+', 'SO4^2-'], t7: ['H^+', 'NO3^-', 'Na^+', 'OH^-'], t8: ['Ag^+', 'NO3^-', 'Na^+', 'Cl^-'], t9: ['Pb^2+', 'NO3^-', 'K^+', 'I^-'] };
function ese(id) { return ESE.filter(function (x) { return x.id === id; })[0]; }
function eqTipo(x) { function l(a, k) { return a.map(function (f, i) { var c = x.c[i + k]; return (c > 1 ? c + ' ' : '') + B(f); }).join(' + '); } return l(x.r, 0) + ' → ' + l(x.p, x.r.length); }
/* nel doppio scambio A va con D e C con B: per HNO₃ + NaOH il primo prodotto è H₂O (H con OH) */

/* ================================================================ domande ================================================================ */
var TIPI = ['netta', 'spettatori', 'che', 'massa', 'conc', 'finisce', 'tipo'], CHE = { solido: 'si forma un solido che precipita', gas: 'si sviluppa un gas', acqua: 'si forma acqua dagli ioni H⁺ e OH⁻', niente: 'niente, restano tutti ioni in soluzione' };
function dueSol(q) { return q.solA ? 'Su <b>' + B(q.A) + '</b> solido si versa una soluzione di <b>' + B(q.B) + '</b>' : 'Si mescolano una soluzione di <b>' + B(q.A) + '</b> e una di <b>' + B(q.B) + '</b>'; }
function domanda(r, t) {
 t = t || scegli(TIPI, r); var q, O, ok, i, S;
 if (t === 'netta') {
  do { q = scegli(REA, r); } while (q.che === 'niente'); ok = scrivi(q.net); O = [molecolare(q), scrivi(q.ion)]; var sp = q.spe.map(function (f) { return f; });
  if (sp.length === 2) { var ca = carica(sp[0]) > 0 ? sp[0] : sp[1], an = ca === sp[0] ? sp[1] : sp[0], x = carica(ca), y = -carica(an), k = x * y / mcd(x, y); O.push(scrivi({ r: [[k / x, ca], [k / y, an]], p: [[1, Object.keys(SALI).filter(function (s) { return SALI[s].length === 2 && SALI[s].some(function (z) { return z[0] === ca; }) && SALI[s].some(function (z) { return z[0] === an; }); })[0] || q.p[1]]] })); }
  /* errore tipico: spettatore dimenticato, oppure coefficienti che non tornano */ var f = q.spe[0]; O.push(scrivi({ r: q.net.r.concat([[1, f]]), p: q.net.p.concat([[1, f]]) })); var g2 = q.net.r.some(function (z) { return z[0] > 1; }); O.push(scrivi({ r: q.net.r.map(function (z, j) { return [g2 ? 1 : j ? 2 : 1, z[1]]; }), p: q.net.p }));
  O = O.filter(function (s, j) { return s && s !== ok && O.indexOf(s) === j; }).slice(0, 4);
  return { tipo: t, e: 'netta', q: q, testo: dueSol(q) + ' (' + (q.che === 'solido' ? 'precipita ' + B(q.esce) : q.che === 'gas' ? 'si libera ' + B(q.esce) : 'si forma acqua') + '). L’equazione ionica netta è:', giusta: ok, opzioni: mischia([ok].concat(O), r).map(function (s) { return [s, s]; }), spiega: metodo(q, 0).join(' ') };
 }
 if (t === 'spettatori') {
  do { q = scegli(REA, r); } while (q.che === 'niente' || q.spe.length !== 2); var I = q.ion.r.map(function (z) { return z[1]; }).filter(eIone); ok = q.spe.slice().sort().join(' '); O = []; I.forEach(function (a, j) { I.slice(j + 1).forEach(function (b) { var s = [a, b].sort().join(' '); if (s !== ok) O.push(s); }); });
  var no2 = q.net.r.filter(function (z) { return eIone(z[1]); }).map(function (z) { return z[1]; }).sort().join(' '); O = [no2].concat(mischia(O.filter(function (s) { return s !== no2; }), r)).slice(0, 3);
  return { tipo: t, e: 'netta', q: q, testo: dueSol(q) + ' e ' + (q.che === 'solido' ? 'precipita <b>' + B(q.esce) + '</b>' : q.che === 'gas' ? 'esce <b>' + B(q.esce) + '</b>' : 'si forma <b>acqua</b>') + '. Gli ioni spettatori sono:', giusta: ok, opzioni: mischia([ok].concat(O), r).map(function (s) { return [s, elenco(s.split(' ').sort(function (a, b) { return posto(a) - posto(b); }).map(B))]; }).concat([['nessuno', 'nessuno, reagiscono tutti']]), spiega: 'Ionica: ' + scrivi(q.ion) + '. ' + elenco(q.spe.map(B)) + ' compaiono uguali dalle due parti: si cancellano e resta <b>' + scrivi(q.net) + '</b>.' };
 }
 if (t === 'che') {
  q = scegli(REA, r); O = ['solido', 'gas', 'acqua', 'niente'];
  return { tipo: t, e: 'versa', q: q, v: q.VB, testo: dueSol(q) + '. Che cosa succede?', giusta: q.che, opzioni: O.map(function (k) { return [k, CHE[k]]; }), spiega: q.che === 'niente' ? 'I prodotti possibili sarebbero ' + elenco(q.p.map(B)) + ', tutti e due solubili: ' + elenco(q.ioni.map(B)) + ' restano separati, quindi <b>non succede niente</b>.' : 'Si incontrano ' + elenco(q.net.r.map(function (z) { return B(z[1]); })) + ': <b>' + scrivi(q.net) + '</b>. ' + (q.che === 'solido' ? B(q.esce) + ' è poco solubile e va sul fondo (' + q.nc + ').' : q.che === 'gas' ? B(q.esce) + ' è un gas e lascia la soluzione, così la reazione va avanti fino in fondo.' : 'È una neutralizzazione: l’acqua è poco dissociata.') };
 }
 if (t === 'finisce') {
  do { q = scegli(REA.filter(function (w) { return !w.solA && w.che !== 'niente'; }), r); var D = nuovi(q, r); S = stato(q, D.v, D); } while (S.finito === 'AB' || Math.abs(S.nA / q.c[0] / (S.nB / q.c[1]) - 1) < 0.15); ok = q.net.r.filter(function (z) { return S.n[z[1]] === 0; })[0][1];
  return { tipo: t, e: 'versa', q: q, v: D.v, o: D, testo: conDati(q, D) + '. Quale ione è praticamente sparito dalla soluzione?', giusta: ok, opzioni: mischia(q.ioni, r).map(function (f) { return [f, B(f)]; }), spiega: metodo(q, D.v, D).slice(2, 5).join(' ') + ' Sparisce ' + B(ok) + '; gli spettatori restano tutti.' };
 }
 if (t === 'massa' || t === 'conc') {
  do { q = scegli(REA.filter(function (w) { return !w.solA && (t === 'massa' ? w.che === 'solido' : w.che !== 'niente'); }), r); D = nuovi(q, r); S = stato(q, D.v, D); } while (S.finito === 'AB' || Math.abs(S.nA / q.c[0] / (S.nB / q.c[1]) - 1) < 0.2);
  if (t === 'massa') return { tipo: t, e: 'versa', q: q, v: D.v, o: D, testo: conDati(q, D) + '. Quanti grammi di <b>' + B(q.esce) + '</b> precipitano? (M = ' + mm(q.esce) + ' g/mol)', numero: S.massa, toll: 0.015, unita: 'g', etichetta: 'Massa', spiega: metodo(q, D.v, D).slice(2, 6).join(' ') };
  var re = q.ioni.filter(function (f) { return S.n[f] > 0; }); i = scegli(re, r);
  return { tipo: t, e: 'versa', q: q, v: D.v, o: D, i: i, testo: conDati(q, D) + '. Se i volumi si sommano' + (q.che === 'solido' ? ' e il solido non si scioglie per niente' : '') + ', qual è la concentrazione finale di <b>' + B(i) + '</b>?', numero: S.c[i], toll: 0.02, unita: 'mol/L', etichetta: 'Concentrazione', spiega: (q.spe.indexOf(i) >= 0 ? B(i) + ' è uno spettatore: c’è ancora tutto, solo più diluito. ' : B(i) + ' è in eccesso: resta quello che non ha reagito. ') + metodo(q, D.v, D).slice(3, 5).join(' ') + ' ' + B(i) + ': ' + n4(S.n[i]) + ' mmol in ' + n3(S.V) + ' mL = <b>' + n3(S.c[i]) + ' mol/L</b>.' };
 }
 /* tipo di reazione */
 var x1 = scegli(ESE, r); return { tipo: 'tipo', e: 'tipi', x: x1, testo: 'Che tipo di reazione è <b>' + eqTipo(x1) + '</b>?', giusta: x1.tipo, opzioni: ['sintesi', 'decomposizione', 'semplice', 'doppio'].map(function (k) { return [k, TIPIR[k][0]]; }), spiega: '<b>' + TIPIR[x1.tipo][0] + '</b>: ' + TIPIR[x1.tipo][1] + '. ' + ({ sintesi: elenco(x1.r.map(B)) + ' si uniscono in ' + B(x1.p[0]) + '.', decomposizione: B(x1.r[0]) + ' si divide in ' + elenco(x1.p.map(B)) + '.', semplice: B(x1.r[0]) + ' prende il posto di ' + B(x1.p[1]) + ', che resta da solo.', doppio: 'I due composti si scambiano gli ioni: si formano ' + elenco(x1.p.map(B)) + '.' })[x1.tipo] };
}
/* dati nuovi per i problemi: volumi e concentrazioni da compito */
function nuovi(q, r) { var VA = scegli([20, 25, 40, 50, 60, 75, 100], r), CA = scegli(q.A === 'Ca(OH)2' ? [0.01, 0.015, 0.02] : [0.05, 0.1, 0.15, 0.2, 0.25, 0.4], r), v = scegli([10, 15, 20, 25, 30, 40, 50, 80], r), CB = scegli(q.A === 'Ca(OH)2' ? [0.02, 0.04, 0.05, 0.1] : [0.05, 0.1, 0.15, 0.2, 0.3, 0.5], r); return { VA: VA, nA: VA * CA, CA: CA, v: v, CB: CB }; }
function conDati(q, D) { return 'Si mescolano <b>' + n3(D.VA) + ' mL di ' + B(q.A) + ' ' + n3(D.CA) + ' M</b> e <b>' + n3(D.v) + ' mL di ' + B(q.B) + ' ' + n3(D.CB) + ' M</b>'; }

/* ================================================================ parte con il DOM ================================================================ */
function mount(el, esito, dati) {
 var O = L.ogg, h = L.h, C0 = L.COL, SER = L.SERIE, S, G, W = null, box = null, chi = '', cur = {}, geo = {}, SCURO = '#0b1020', INK = '#0a1024', CG = C0.s, CO = '#ff9a3c', C1 = '#3ccf8e', CH = '#cdd7f6', COLP = [SER[0], '#eb6263', SER[5], SER[3]];
 var st = { e: 'versa', q: REA[0], v: 0, o: {}, Vm: 60, u: 1, b0: 0, e0: 0, sol: 0, moti: [], t: 0, getto: 0, corre: false, meta: 0, tolti: [], msg: '', x: ESE[0], k: 0, cop: false, tipo: '', fz: {} };
 var Bn = L.banco(el, { intro: 'Quando due soluzioni si incontrano, di solito <b>solo due ioni</b> fanno qualcosa: gli altri restano a guardare. Versa, guarda chi sparisce dall’acqua e scrivi solo quello che è successo davvero.', modi: ['esplora', 'prevedi', 'sfida'], onModo: function (m) { modi(m); } });
 function fig(f) { return String(f).replace(/\^(\d*)([+-])$/, function (m, a, b) { return '^{' + a + (b === '+' ? '+' : '−') + '}'; }).replace(/([A-Za-z)])(\d+)/g, '$1_{$2}'); }
 function nomeC(f) { return fig(f) + fase(f); }
 function entra(t, w, a, min) { var d = a.d, b = {}, k; while (d > (min || 12) && S.largo(t, { d: d, p: a.p }) > w) d -= 0.5; for (k in a) b[k] = a[k]; b.d = d; return b; }
 function colore(f) { var i = st.q.ioni.indexOf(f); return i >= 0 ? SER[i] : SER[4]; }
 function nA() { return st.o.nA === undefined ? st.q.nA : st.o.nA; } function CB() { return st.o.CB || st.q.CB; } function VA() { return st.o.VA || st.q.VA; }
 function ora() { return stato(st.q, st.v, st.o); }
 function disegna(S) { S.fondo(); if (st.e === 'versa') figVersa(S); else if (st.e === 'netta') figNetta(S); else figTipi(S); }
 /* scritte in fila: [testo, colore, sbarrata]; restituisce la larghezza */
 function fila(P, x, y, d, p, centro) { var w = P.reduce(function (s, z) { return s + S.largo(z[0], { d: d, p: p }); }, 0), X = centro ? x - w / 2 : x; P.forEach(function (z) { var l = S.largo(z[0], { d: d, p: p }); S.scrivi(z[0], X, y, { d: d, p: p, c: z[1] }); if (z[2]) S.riga(X, y - d * 0.32, X + l, y - d * 0.32, CO, 2); X += l; }); return w; }
 function pezziEq(E, via) { var P = []; ['r', 'p'].forEach(function (k) { if (k === 'p') P.push([' → ', C0.mu]); E[k].forEach(function (x, i) { if (i) P.push([' + ', C0.mu]); var s = via && via.indexOf(x[1]) >= 0; P.push([(x[0] === 1 ? '' : x[0] + ' ') + nomeC(x[1]), s ? '#9fb0e6' : C0.tx, s]); }); }); return P; }
 function filaIn(P, x, y, w, d, p, centro) { while (d > 12 && P.reduce(function (s, z) { return s + S.largo(z[0], { d: d, p: p }); }, 0) > w) d -= 0.5; return fila(P, x, y, d, p, centro); }

 /* ----- due soluzioni che si incontrano ----- */
 function molec(q) { return { r: [[q.c[0], q.A], [q.c[1], q.B]], p: q.p.map(function (f, i) { return [q.c[i + 2], f]; }) }; }
 function pallina(f, X, Y, R) { O.sfera(S.x, X, Y, R, colore(f)); O.segno(S, X, Y, R, carica(f), INK); }
 /* unità di solido: gli ioni attaccati se precipita, un granello se era già solido */
 function granello(X, Y, R) { var q = st.q, x = S.x; if (q.solA) { x.save(); x.fillStyle = q.scuro ? '#59607c' : '#dfe4f2'; x.strokeStyle = q.scuro ? '#9aa3c4' : '#8b95b8'; x.lineWidth = 1.2; x.beginPath(); for (var i = 0; i < 6; i++) { var a = i * 1.047 + X, r = R * (1.15 + 0.16 * Math.sin(X * 3 + i * 2)); x[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * r * 1.15, Y + Math.sin(a) * r * 0.9); } x.closePath(); x.fill(); x.stroke(); x.restore(); return; } var c = q.net.r.filter(function (z) { return carica(z[1]) > 0; })[0][1], an = q.net.r.filter(function (z) { return carica(z[1]) < 0; })[0]; if (an[0] > 1) { O.sfera(x, X - R * 0.95, Y + R * 0.3, R * 0.72, colore(an[1])); O.sfera(x, X + R * 0.95, Y + R * 0.3, R * 0.72, colore(an[1])); O.sfera(x, X, Y - R * 0.1, R * 0.82, colore(c)); } else { O.sfera(x, X + R * 0.6, Y, R * 0.82, colore(an[1])); O.sfera(x, X - R * 0.6, Y, R * 0.82, colore(c)); } }
 function nMax() { var q = st.q; return Math.max(1, q.solA ? Math.round(nA() / st.u) : pezzi(q, st.u, nA(), CB() * st.Vm).e); }
 function slot(i) { var r = raggio() * 0.86, du = r * 2.75, dv = r * 1.75, n = nMax(), k = 1; while (k * (k + 1) / 2 < n) k++; k = Math.min(k, Math.floor((box.x1 - box.x0 - 16) / du)); var ri = 0, c = k; while (i >= c && c > 0) { i -= c; ri++; c = Math.max(1, k - ri); } var lato = i % 2 ? 1 : -1, o = Math.ceil(i / 2) * lato; if (c % 2 === 0) o = (Math.floor(i / 2) + 0.5) * lato; return { x: (box.x0 + box.x1) / 2 + o * du, y: box.y1 - r * 0.9 - ri * dv }; }
 function raggio() { return S.stretta ? 7 : 10; }
 function geoVersa() { return S.stretta ? { x: 10, y: 188, w: 164, h: 204, bx: 92, by: 74, bw: 22, bh: 78 } : { x: 42, y: 204, w: 300, h: 222, bx: 192, by: 90, bw: 28, bh: 84 }; }
 function livello(v) { return 0.86 * (VA() + v) / (VA() + st.Vm); }
 function riquadro() { var Z = geoVersa(), yb = Z.y + Z.h; return { x0: Z.x + 4, x1: Z.x + Z.w - 4, y0: yb - (Z.h - 10) * livello(st.v) + 4, y1: yb - 4 }; }
 function prepara0() { var k = st.q.id + '|' + S.stretta; box = riquadro(); if (W && chi === k) return; chi = k; var sp = {}; st.q.ioni.forEach(function (f) { sp[f] = { m: 30, r: raggio() }; }); W = L.sciame({ specie: sp, scala: 120 }); st.moti = []; posa(); }
 function posa() { var P = pezzi(st.q, st.u, nA(), CB() * st.v); W.imposta(P.n, box); st.sol = P.solido; st.b0 = P.b; st.e0 = P.e; st.moti = []; }
 function accorda() {
  if (!W || !S.pronta) return; box = riquadro(); var P = pezzi(st.q, st.u, nA(), CB() * st.v), q = st.q, Z = geoVersa(); if (!S.viva || P.b < st.b0 || P.e < st.e0 || P.b - st.b0 > 7) { posa(); return; }
  for (; st.b0 < P.b; st.b0++) SALI[q.B].forEach(function (z) { W.aggiungi(z[0], z[1], box, [Z.bx, box.y0 + 10, 16]); }); for (; st.e0 < P.e; st.e0++) evento();
 }
 function evento() {
  var q = st.q, presi = [], c = q.solA ? slot(Math.max(0, st.sol - 1 - st.moti.filter(function (m) { return !m.fatto; }).length)) : null;
  q.net.r.forEach(function (x) { if (!eIone(x[1])) return; for (var i = 0; i < x[0]; i++) { var b = null, bd = 1e18; W.p.forEach(function (p) { if (p.sp !== x[1]) return; var d = c ? (p.x - c.x) * (p.x - c.x) + (p.y - c.y) * (p.y - c.y) : (p.x * 13 + p.y * 7) % 101; if (d < bd) { bd = d; b = p; } }); if (!b) return; W.p.splice(W.p.indexOf(b), 1); presi.push({ f: b.sp, x: b.x, y: b.y }); if (!c) c = { x: b.x, y: b.y }; } });
  if (!q.solA && presi.length) { c = { x: 0, y: 0 }; presi.forEach(function (p) { c.x += p.x / presi.length; c.y += p.y / presi.length; }); } st.moti.push({ p: presi, x: c.x, y: c.y, t: 0 });
 }
 function passoMoti(dt) {
  var q = st.q, V = []; st.moti.forEach(function (m) {
   m.t += dt; if (m.t < 0.42) { V.push(m); return; }
   if (!m.fatto) { m.fatto = 1; if (q.solA) { st.sol--; q.net.p.forEach(function (z) { if (eIone(z[1])) W.aggiungi(z[1], z[0], box, [m.x, m.y - 8, 10]); }); } }
   if (q.che === 'solido') { var s = slot(st.sol); m.y += 95 * dt; m.x += (s.x - m.x) * Math.min(1, dt * 3); if (m.y >= s.y) st.sol++; else V.push(m); } else if (q.che === 'gas') { m.y -= 85 * dt; m.x += Math.sin(m.t * 9) * 14 * dt; if (m.y > box.y0 - 26) V.push(m); } else if (m.t < 1.2) V.push(m);
  }); st.moti = V;
 }
 function buretta(Z, f, l) {
  var x = S.x, X = Z.bx, y = Z.by, w = Z.bw, hh = Z.bh; x.save(); x.fillStyle = 'rgba(16,24,54,.95)'; S.tondo(X - w / 2, y, w, hh, 5); x.fill(); x.fillStyle = O.rgba([110, 170, 255], 0.55); var hf = (hh - 6) * f; if (hf > 1) { S.tondo(X - w / 2 + 3, y + hh - 3 - hf, w - 6, hf, 3); x.fill(); } x.strokeStyle = 'rgba(200,215,255,.8)'; x.lineWidth = 2; S.tondo(X - w / 2, y, w, hh, 5); x.stroke(); for (var i = 1; i < 6; i++) S.riga(X + w / 2 - 8, y + 3 + (hh - 6) * i / 6, X + w / 2 - 2, y + 3 + (hh - 6) * i / 6, 'rgba(225,235,255,.7)', 1.2); x.fillStyle = '#8fa0d6'; S.tondo(X - 5, y + hh, 10, l ? 10 : 8, 2); x.fill(); x.fillStyle = CG; S.tondo(X - 13, y + hh + (l ? 3 : 2), 26, l ? 5 : 4, 2); x.fill(); x.fillStyle = '#8fa0d6'; S.tondo(X - 2.5, y + hh + (l ? 10 : 8), 5, l ? 9 : 7, 2); x.fill(); x.restore();
 }
 function figVersa(S) {
  var l = !S.stretta, x = S.x, q = st.q, cop = st.cop, A = ora(), Z = geoVersa(), i; prepara0();
  /* le tre equazioni */
  if (cop) { var t0 = q.solA ? nomeC(q.A) + ' + ' + fig(q.B) : fig(q.A) + ' + ' + fig(q.B); S.scrivi(t0 + ' → ?', l ? 410 : 210, l ? 40 : 34, { a: 'center', d: l ? 24 : 18, p: 700 }); }
  else {
   var Y = l ? [25, 49, 74] : [18, 38, 60], xe = l ? 116 : 6, we = l ? 690 : 408; if (l) ['molecolare', 'ionica', 'ionica netta'].forEach(function (n, k) { S.scrivi(n, 14, Y[k], { d: 13.5, c: C0.mu }); });
   filaIn(pezziEq(molec(q)), xe, Y[0], we, l ? 16 : 14, 600); filaIn(pezziEq(q.ion, q.spe), xe, Y[1], we, l ? 16 : 13.5, 600); if (q.che === 'niente') S.scrivi('non resta niente: non è successo niente', xe, Y[2], { d: l ? 17 : 14.5, p: 700, c: CG }); else filaIn(pezziEq(q.net).map(function (z) { return [z[0], z[1] === C0.tx ? C1 : z[1]]; }), xe, Y[2], we, l ? 19 : 16, 700);
  }
  /* buretta, becher, ioni */
  buretta(Z, 1 - st.v / st.Vm, l); var tB = fig(q.B) + ' ' + n3(CB()) + ' M'; if (l) { S.scrivi(tB, Z.bx + 26, Z.by + 34, { d: 14.5, p: 600 }); S.scrivi(cop ? '' : 'versati ' + n3(st.v) + ' mL', Z.bx + 26, Z.by + 54, { d: 14, c: CH }); } else { S.scrivi(fig(q.B), Z.bx - 18, Z.by + 22, { a: 'right', d: 14, p: 600 }); S.scrivi(n3(CB()) + ' M', Z.bx - 18, Z.by + 40, { a: 'right', d: 13, c: CH }); if (!cop) S.scrivi(n3(st.v) + ' mL', Z.bx + 18, Z.by + 30, { d: 13.5, c: CH }); }
  geo.v = { x: Z.bx, y0: Z.by + 3, h: Z.bh - 6 }; var fatto = nMax() ? st.sol / nMax() : 0, tor = cop || q.che !== 'solido' ? 0 : 0.55 * fatto, k = [96, 156, 255].map(function (c, j) { return Math.round(c + ((q.col || [0, 0, 0])[j] - c) * tor); });
  if (st.getto > 0) { x.save(); x.strokeStyle = O.rgba([130, 185, 255], 0.85); x.lineWidth = l ? 4 : 3; x.beginPath(); x.moveTo(Z.bx, Z.by + Z.bh + (l ? 18 : 14)); x.lineTo(Z.bx, box.y0 + 2); x.stroke(); x.restore(); }
  O.becher(S, { x: Z.x, y: Z.y, w: Z.w, h: Z.h, f: livello(st.v), col: k, alfa: 0.26 + 0.3 * tor }); var tA = q.solA ? nomeC(q.A) : fig(q.A) + ' ' + n3(nA() / VA()) + ' M'; S.scrivi(l ? tA + (q.solA ? ' in acqua' : '') : fig(q.A), l ? Z.x + 14 : Z.x + 8, Z.y + (l ? 18 : 14), { d: l ? 14.5 : 13, p: 600, o: SCURO, w: 4 });
  if (cop) { S.scrivi('?', Z.x + Z.w / 2, Z.y + Z.h * 0.68, { a: 'center', b: 'middle', d: l ? 72 : 50, p: 700, c: CG }); S.paragrafo(st.tipo === 'che' ? 'Quali ioni si incontrano, e che cosa possono formare?' : 'Scrivi l’equazione ionica netta e conta le millimoli: mL · mol/L.', l ? 596 : 296, l ? 200 : 200, l ? 380 : 220, { a: 'center', d: l ? 18 : 15, p: 600, c: CH }); return; }
  if (q.col && st.sol) { x.save(); x.fillStyle = O.rgba(q.col, 0.32); var s0 = slot(0), hs = 0, ws = 0; for (i = 0; i < st.sol; i++) { var s1 = slot(i); hs = Math.max(hs, box.y1 - s1.y); ws = Math.max(ws, Math.abs(s1.x - s0.x)); } x.beginPath(); x.ellipse((box.x0 + box.x1) / 2, box.y1 - 1, ws + raggio() * 3, hs + raggio() * 1.8, 0, Math.PI, 0); x.fill(); x.restore(); }
  for (i = 0; i < st.sol; i++) { var w = slot(i); granello(w.x, w.y, raggio() * 0.86); } W.p.forEach(function (p) { pallina(p.sp, p.x, Math.max(p.y, box.y0 + raggio() * 0.6), raggio()); });
  st.moti.forEach(function (m) { var u = Math.min(1, m.t / 0.42), r = raggio(); if (u < 1) { m.p.forEach(function (p, j) { var a = j * 6.28 / m.p.length; pallina(p.f, p.x + (m.x + Math.cos(a) * r * 0.6 - p.x) * u * u, p.y + (m.y + Math.sin(a) * r * 0.6 - p.y) * u * u, r); }); if (u > 0.7) { x.save(); x.strokeStyle = 'rgba(255,240,170,' + (1 - u) * 3 + ')'; x.lineWidth = 2.5; x.beginPath(); x.arc(m.x, m.y, r * (1 + u), 0, 7); x.stroke(); x.restore(); } return; } if (q.che === 'solido') granello(m.x, m.y, r * 0.86); else if (q.che === 'gas') { x.save(); x.strokeStyle = 'rgba(230,240,255,.95)'; x.fillStyle = 'rgba(230,240,255,.18)'; x.lineWidth = 1.8; x.beginPath(); x.arc(m.x, m.y, r * 1.25, 0, 7); x.fill(); x.stroke(); x.restore(); if (l) S.scrivi(fig(q.esce), m.x, m.y + 4, { a: 'center', d: 12, p: 600, o: SCURO, w: 3 }); } else { x.save(); x.globalAlpha = Math.max(0, 1.2 - m.t); x.fillStyle = '#bfe0ff'; x.beginPath(); x.arc(m.x, m.y, r * 0.95, 0, 7); x.fill(); x.restore(); } });
  tabella(S, A, l);
 }
 /* una riga per ogni specie: millimoli e concentrazione */
 function tabella(S, A, l) {
  var x = S.x, q = st.q, R = q.ioni.map(function (f) { return { f: f, n: A.n[f], c: A.c[f], sp: q.spe.indexOf(f) >= 0, nuovo: q.net.p.some(function (z) { return z[1] === f; }) }; }), mx = Math.max(nA() * 2, CB() * st.Vm * 1.2, 1e-6), y0 = l ? 112 : 90, rh = l ? 44 : 38; if (q.solA) R.unshift({ f: q.A, n: A.restaA, g: A.restaA * M(q.A) / 1000, sol: 1 }); if (q.esce) R.push({ f: q.esce, n: A.esce, g: A.massa, esce: 1 });
  R.forEach(function (w) { mx = Math.max(mx, w.n); }); if (R.length > 5) rh = l ? 42 : 35;
  if (l) { S.scrivi('mmol', 712, y0 - 6, { a: 'right', d: 13, c: C0.mu }); S.scrivi('mol/L', 806, y0 - 6, { a: 'right', d: 13, c: C0.mu }); } else { S.scrivi('mmol', 330, y0 - 6, { a: 'right', d: 12.5, c: C0.mu }); S.scrivi('mol/L', 414, y0 - 6, { a: 'right', d: 12.5, c: C0.mu }); }
  R.forEach(function (w, i) {
   var y = y0 + i * rh, xi = l ? 392 : 190, col = w.sol ? (q.scuro ? '#9aa3c4' : '#dfe4f2') : w.esce ? SER[4] : colore(w.f), T = nomeC(w.f), t3 = w.g !== undefined ? (q.che === 'acqua' ? '' : n3(w.g) + ' g') : n3(w.c), xb = l ? 500 : 200, wb = l ? 146 : 214;
   if (w.sol || w.esce) { if (w.esce && q.che === 'solido') granello(xi, y + 11, l ? 8 : 6.5); else if (w.sol) granello(xi, y + 11, l ? 8 : 6.5); else { x.save(); x.fillStyle = col; x.beginPath(); x.arc(xi, y + 11, l ? 7 : 5.5, 0, 7); x.fill(); x.restore(); } } else pallina(w.f, xi, y + 11, l ? 9 : 7);
   S.scrivi(T, xi + (l ? 16 : 11), y + (l ? 17 : 16), entra(T, l ? 86 : 76, { d: l ? 17 : 14.5, p: 700 })); if (l) S.scrivi(w.esce ? (q.che === 'gas' ? 'uscito' : q.che === 'solido' ? 'sul fondo' : 'formata') : w.sol ? 'resta' : w.sp ? 'spettatore' : w.nuovo ? 'si forma' : 'reagisce', xi + 16, y + 33, { d: 13, p: w.sp ? 400 : 600, c: w.sp ? C0.mu : C1 });
   var yb = l ? y + 5 : y + 21, hb = l ? 13 : 7; x.save(); x.fillStyle = 'rgba(159,180,255,.12)'; S.tondo(xb, yb, wb, hb, 4); x.fill(); if (w.n > 1e-9) { x.fillStyle = col; S.tondo(xb, yb, Math.max(3, wb * Math.min(1, w.n / mx)), hb, 4); x.fill(); } x.restore();
   var quasi = w.n > 1e-9 && w.n < mx * 0.002, zero = w.n <= 1e-9 || quasi, z0 = quasi ? '≈ 0' : '0'; S.scrivi(zero ? z0 : n3(w.n), l ? 712 : 330, y + (l ? 17 : 16), { a: 'right', d: l ? 16 : 14, p: 700, c: zero ? CO : C0.tx }); S.scrivi(zero ? (w.g !== undefined ? (q.che === 'acqua' ? '' : z0 + ' g') : z0) : t3, l ? 806 : 414, y + (l ? 17 : 16), { a: 'right', d: l ? 15.5 : 13.5, c: CH });
  });
  var T1 = 'Volume ' + n3(A.V) + ' mL', T2 = 'ogni pallina vale ' + n3(st.u).replace(/,?0+$/, '') + ' mmol'; if (l) { S.scrivi(T1, 392, 426, { d: 14.5, p: 600 }); S.scrivi(T2, 806, 426, { a: 'right', d: 13.5, c: CH }); } else { S.scrivi(T1, 186, 376, { d: 13.5, p: 600 }); S.scrivi(T2, 186, 394, { d: 13, c: CH }); }
 }

 /* ----- equazione a tessere ----- */
 function figNetta(S) {
  var l = !S.stretta, x = S.x, q = st.q, cop = st.cop, cx = l ? 410 : 210; geo.te = []; filaIn(pezziEq(molec(q)), cx, l ? 34 : 24, l ? 780 : 408, l ? 21 : 15.5, 700, true); if (cop) { S.paragrafo('Separa in ioni quello che è sciolto, poi togli quello che è uguale dalle due parti. Qui compaiono i passaggi dopo la risposta.', cx, l ? 170 : 130, l ? 560 : 360, { a: 'center', d: l ? 20 : 16, p: 600, c: CH }); return; }
  S.scrivi(l ? 'tocca gli ioni uguali dalle due parti per cancellarli' : 'tocca gli ioni uguali dalle due parti', cx, l ? 78 : 56, { a: 'center', d: l ? 14.5 : 13.5, c: CH });
  function tessere(l1, y, w, d) { var P = l1.map(function (z) { return z === '→' ? { t: '→' } : { t: (z[0] === 1 ? '' : z[0] + ' ') + nomeC(z[1]), f: z[1], n: z[0], ion: eIone(z[1]) }; }), pad, sep, tot; do { pad = d * 0.5; sep = d * 1.1; tot = 0; P.forEach(function (p, i) { p.w = p.f ? S.largo(p.t, { d: d, p: 700 }) + pad * 2 : d * 1.6; tot += p.w + (i && p.f && P[i - 1].f ? sep : 0); }); if (tot > w) d -= 0.5; } while (tot > w && d > 12); var X = cx - tot / 2, hh = d * 2.1; P.forEach(function (p, i) { if (i && p.f && P[i - 1].f) { S.scrivi('+', X + sep / 2, y + 1, { a: 'center', b: 'middle', d: d, p: 600, c: C0.mu }); X += sep; } if (!p.f) S.scrivi('→', X + p.w / 2, y + 1, { a: 'center', b: 'middle', d: d * 1.1, p: 700, c: C0.mu }); else { var via = st.tolti.indexOf(p.f) >= 0; x.save(); if (via) x.globalAlpha = 0.5; x.fillStyle = p.ion ? O.rgba(O.parti(colore(p.f)), 0.24) : 'rgba(255,255,255,.1)'; x.strokeStyle = p.ion ? colore(p.f) : '#e6ecff'; x.lineWidth = 2; S.tondo(X, y - hh / 2, p.w, hh, 9); x.fill(); x.stroke(); x.restore(); S.scrivi(p.t, X + p.w / 2, y + 1, { a: 'center', b: 'middle', d: d, p: 700, c: via ? '#9fb0e6' : C0.tx }); if (via) S.riga(X + 5, y + hh / 2 - 6, X + p.w - 5, y - hh / 2 + 6, CO, 3); geo.te.push({ f: p.f, x: X, y: y - hh / 2, w: p.w, h: hh }); } X += p.w; }); }
  if (l) tessere(q.ion.r.concat(['→']).concat(q.ion.p), 134, 790, 24); else { tessere(q.ion.r, 98, 408, 19); S.scrivi('↓', cx, 132, { a: 'center', b: 'middle', d: 20, p: 700, c: C0.mu }); tessere(q.ion.p, 166, 408, 19); }
  /* che cosa resta */
  var R = togli(q.ion, st.tolti), fine = st.tolti.length === q.spe.length, yR = l ? 226 : 222; S.scrivi(fine ? (R.r.length ? 'Resta quello che è successo davvero' : 'Si è cancellato tutto') : 'Resta', cx, yR, { a: 'center', d: l ? 15 : 14, c: CH });
  if (R.r.length) { var P1 = pezziEq(R); filaIn(P1.map(function (z) { return [z[0], z[1] === C0.tx && fine ? C1 : z[1]]; }), cx, yR + (l ? 38 : 32), l ? 780 : 408, l ? 28 : 19, 700, true); if (fine && R.div > 1) { S.scrivi('si divide tutto per ' + R.div, cx, yR + (l ? 64 : 54), { a: 'center', d: l ? 14.5 : 13.5, c: CH }); filaIn(pezziEq(q.net).map(function (z) { return [z[0], z[1] === C0.tx ? C1 : z[1]]; }), cx, yR + (l ? 98 : 82), l ? 780 : 408, l ? 28 : 19, 700, true); } }
  else S.scrivi('nessuna reazione', cx, yR + (l ? 40 : 34), { a: 'center', d: l ? 28 : 20, p: 700, c: CG });
  var T = st.msg || (fine ? (R.r.length ? 'È l’equazione ionica netta ✓' : 'Restano tutti in soluzione: le due soluzioni si mescolano e basta.') : 'Ci sono ancora ioni uguali a sinistra e a destra.'), cT = st.msg ? CO : fine ? C1 : CG, yT = l ? 370 : 336; S.paragrafo(T, cx, yT, l ? 760 : 400, { a: 'center', d: l ? 17 : 14.5, p: 700, c: cT });
  if (fine && R.r.length) { var cr = q.net.r.reduce(function (s, z) { return s + z[0] * carica(z[1]); }, 0), cp = q.net.p.reduce(function (s, z) { return s + z[0] * carica(z[1]); }, 0), sg = function (v) { return v > 0 ? '+' + v : v < 0 ? '−' + -v : '0'; }; S.scrivi('controllo: carica ' + sg(cr) + ' a sinistra e ' + sg(cp) + ' a destra', cx, yT + (l ? 32 : 24), { a: 'center', d: l ? 14.5 : 13.5, c: CH }); }
 }
 function tocca(f) {
  if (!eIone(f)) { st.msg = B(f) + ' non è uno ione libero: resta intero.'; } else if (st.q.spe.indexOf(f) < 0) { var dove = st.q.net.p.map(function (z) { return z[1]; }).filter(function (z) { return !eIone(z); })[0]; var des = st.q.ion.p.some(function (z) { return z[1] === f; }); st.msg = des ? B(f) + ' prima non c’era: è comparso adesso, non si cancella.' : B(f) + ' non si cancella: a destra non è più libero, è finito in ' + B(dove) + '.'; }
  else { st.msg = ''; st.tolti = st.tolti.indexOf(f) >= 0 ? st.tolti.filter(function (z) { return z !== f; }) : st.tolti.concat([f]); }
  if (cur.te) cur.te.forEach(function (b) { b.metti(st.tolti.indexOf(b.f) >= 0); }); aggiorna(); L.annuncia(st.msg || (st.tolti.indexOf(f) >= 0 ? B(f) + ' cancellato' : B(f) + ' rimesso'));
 }

 /* ----- i pezzi cambiano posto ----- */
 function figTipi(S) {
  var l = !S.stretta, x = S.x, X0 = st.x, cop = st.cop, k = cop ? 0 : st.k, cx = l ? 410 : 210, W0 = l ? 776 : 400, P = PZ[X0.tipo], c = COSA[X0.id], d = l ? 88 : 48, gp = l ? 44 : 18, ga = l ? 88 : 30, e = k * k * (3 - 2 * k), nome = TIPIR[X0.tipo], y = l ? 176 : 146, m, tot, posti = [];
  S.scrivi(eqTipoFig(X0), cx, l ? 40 : 28, entra(eqTipoFig(X0), W0, { a: 'center', d: l ? 26 : 18, p: 700 }));
  if (cop) { S.paragrafo('Quante sostanze ci sono prima e quante dopo? Chi cambia compagno?', cx, l ? 190 : 140, l ? 520 : 340, { a: 'center', d: l ? 20 : 16, p: 600, c: CH }); return; }
  /* quanti pezzi al massimo in ogni sostanza: la fila sta sempre in mezzo */
  var gr = [0, 1, 2, 3].map(function (m) { return Math.max(P.filter(function (p) { return p[2][0] === m; }).length, P.filter(function (p) { return p[3][0] === m; }).length); });
  do { d -= 1; tot = gr.reduce(function (s, n) { return s + n * (d + 2); }, 0) + ga + (gr[1] ? gp : 0) + (gr[3] ? gp : 0); } while (tot > W0); var X = cx - tot / 2, fr = 0; for (m = 0; m < 4; m++) { if (m === 2) { fr = X + ga / 2; X += ga; } else if (m % 2 && gr[m]) { S.scrivi('+', X + gp / 2, y, { a: 'center', b: 'middle', d: l ? 28 : 18, c: C0.mu }); X += gp; } posti[m] = X + gr[m] * (d + 2) / 2; X += gr[m] * (d + 2); if (m === 2 && gr[3]) { S.scrivi('+', X + gp / 2, y, { a: 'center', b: 'middle', d: l ? 28 : 18, c: C0.mu }); X += gp; posti[3] = X + gr[3] * (d + 2) / 2; break; } }
  function dove(z) { return posti[z[0]] + (gr[z[0]] === 2 ? (z[1] - 0.5) * (d + 2) : 0); } S.scrivi('→', fr, y, { a: 'center', b: 'middle', d: l ? 40 : 24, p: 700, c: C0.mu });
  P.forEach(function (p) { [p[2], p[3]].forEach(function (z) { x.save(); x.strokeStyle = 'rgba(159,180,255,.4)'; x.setLineDash([4, 4]); x.lineWidth = 1.5; S.tondo(dove(z) - d / 2, y - d / 2, d, d, 10); x.stroke(); x.restore(); }); });
  P.forEach(function (p, i) { var a = dove(p[2]), b = dove(p[3]), Xp = a + (b - a) * e, Y = y - Math.sin(Math.PI * e) * (l ? 78 : 50) * (i % 2 ? -1 : 1) * (Math.abs(b - a) < 1 ? 0 : 1), T = c[i] ? fig(c[i]) : ''; x.save(); x.fillStyle = COLP[p[1]]; x.strokeStyle = '#fff'; x.lineWidth = 1.5; S.tondo(Xp - d / 2, Y - d / 2, d, d, 10); x.fill(); x.stroke(); x.restore(); S.scrivi(p[0], Xp, Y - d * 0.15, { a: 'center', b: 'middle', d: l ? 28 : 17, p: 700, c: INK }); S.scrivi(T, Xp, Y + d * 0.27, entra(T, d - 4, { a: 'center', b: 'middle', d: l ? 17 : 12.5, p: 700, c: INK })); });
  X0.r.concat(X0.p).forEach(function (f, i) { var m = i < X0.r.length ? i : 2 + i - X0.r.length, on = i < X0.r.length ? k < 1 : k > 0; S.scrivi(fig(f), posti[m], y + d / 2 + (l ? 32 : 24), entra(fig(f), Math.max(gr[m] * (d + 2), l ? 90 : 60), { a: 'center', d: l ? 19 : 14.5, p: 600, c: on ? C0.tx : C0.mu })); });
  var a = l ? 150 : 60, w = l ? 520 : 300, yk = l ? 300 : 250; geo.k = { a: a, w: w, y: yk }; x.save(); x.fillStyle = 'rgba(159,180,255,.22)'; S.tondo(a, yk - 3, w, 6, 3); x.fill(); x.fillStyle = C0.s; S.tondo(a, yk - 3, Math.max(1, w * k), 6, 3); x.fill(); x.restore(); S.scrivi('prima', a - 14, yk + 5, { a: 'right', d: l ? 15 : 13.5, c: CH }); S.scrivi('dopo', a + w + 14, yk + 5, { d: l ? 15 : 13.5, c: CH });
  S.scrivi(nome[0], cx, l ? 350 : 300, { a: 'center', d: l ? 23 : 18, p: 700, c: CG }); var sc = ({ sintesi: 'A + B → AB', decomposizione: 'AB → A + B', semplice: 'A + BC → AC + B', doppio: 'AB + CD → AD + CB' })[X0.tipo]; if (l) S.scrivi(sc + ':  ' + nome[1], cx, 382, entra(sc + ':  ' + nome[1], W0, { a: 'center', d: 18, p: 600 })); else { S.scrivi(sc, cx, 326, { a: 'center', d: 16, p: 700 }); S.paragrafo(nome[1], cx, 350, 390, { a: 'center', d: 14.5, p: 600 }); }
  if (l) S.scrivi('Nel disegno conta chi sta con chi: i coefficienti sono nell’equazione.', cx, 418, { a: 'center', d: 14, c: CH });
 }
 function eqTipoFig(X) { function l1(a, k) { return a.map(function (f, i) { var c = X.c[i + k]; return (c > 1 ? c + ' ' : '') + fig(f); }).join(' + '); } return l1(X.r, 0) + ' → ' + l1(X.p, X.r.length); }

 S = L.scena({ nome: 'Soluzioni che si mescolano', file: 'soluzioni-ioniche', larga: [820, 440], stretta: [420, 404], riserva: 78, animata: true, quota: 0.5, disegna: disegna,
  passo: function (dt) {
   st.t += dt; if (st.getto > 0) st.getto -= dt; if (st.e === 'tipi') { if (st.corre) { st.k = Math.min(1, st.k + dt / 1.6); if (st.k >= 1) st.corre = false; if (cur.k) cur.k.metti(Math.round(st.k * 100)); } return; } if (st.e !== 'versa' || !W) return;
   if (st.corre) { var v = Math.min(st.meta, st.v + dt * st.Vm / 12); st.getto = 0.15; metteV(v, true); if (v >= st.meta) st.corre = false; } box = riquadro(); W.passo(dt, box, 'liquido'); passoMoti(dt);
  },
  daCapo: function () { if (st.e === 'tipi') { st.k = 0; st.corre = true; } else if (st.e === 'versa') { metteV(0); st.meta = VBq(); st.corre = true; } },
  descrivi: function () {
   if (st.cop) return 'Risposta coperta: rispondi alla domanda.'; var q = st.q;
   if (st.e === 'tipi') return eqTipo(st.x) + '. ' + TIPIR[st.x.tipo][0] + ': ' + TIPIR[st.x.tipo][1] + '.';
   if (st.e === 'netta') { var R = togli(q.ion, st.tolti); return 'Equazione ionica: ' + scrivi(q.ion) + '. Cancellati: ' + (st.tolti.length ? elenco(st.tolti.map(B)) : 'nessuno') + '. Resta: ' + (R.r.length ? scrivi(R) : 'niente') + '.'; }
   var A = ora(); return molecolare(q) + '. Versati ' + n3(st.v) + ' mL di ' + B(q.B) + '. In soluzione: ' + q.ioni.map(function (f) { return B(f) + ' ' + (A.n[f] ? n3(A.n[f]) : '0') + ' mmol' + (q.spe.indexOf(f) >= 0 ? ', spettatore' : ''); }).join('; ') + '.' + (q.esce ? ' ' + (q.che === 'solido' ? 'Sul fondo ' : q.che === 'gas' ? 'Uscito ' : 'Formata ') + B(q.esce) + ' ' + (A.esce ? n3(A.esce) : '0') + ' mmol.' : ' Non succede niente.');
  },
  clic: function (X, Y) { if (st.e !== 'netta' || st.cop) return; (geo.te || []).some(function (t) { if (X < t.x || X > t.x + t.w || Y < t.y - 4 || Y > t.y + t.h + 4) return false; tocca(t.f); return true; }); },
  altrove: function () { return st.e === 'netta' ? 'gli stessi ioni si cancellano con i pulsanti accanto alla figura' : ''; },
  maniglie: function () {
   if (st.cop) return []; if (st.e === 'versa' && geo.v && !st.fz.v) return [{ id: 'v', nome: 'Volume versato', x: geo.v.x, y: geo.v.y0 + geo.v.h * st.v / st.Vm, r: S.stretta ? 10 : 11, verso: 'y', cursore: 'ns-resize', muovi: function (X, Y) { st.corre = false; metteV((Y - geo.v.y0) / geo.v.h * st.Vm); S.tocca(); }, passo: function (dx, dy, b) { st.corre = false; metteV(st.v + (dx + dy) * passoV() * (b ? 10 : 1)); S.tocca(); }, valore: function () { return n3(st.v) + ' mL'; } }];
   if (st.e === 'tipi' && geo.k) { var a = geo.k.a, w = geo.k.w, y = geo.k.y; return [{ id: 'k', nome: 'Avanzamento', x: a + w * st.k, y: y, r: 11, verso: 'x', cursore: 'ew-resize', muovi: function (X) { st.corre = false; metteK((X - a) / w); }, passo: function (dx, dy, b) { metteK(st.k + (dx - dy) * (b ? 0.25 : 0.05)); }, valore: function () { return Math.round(st.k * 100) + '%'; } }]; } return [];
  } });
 Bn.sx.appendChild(S.el);
 var R1 = L.letture('abcd'.split('').map(function (k) { return { id: k, nome: k }; })); Bn.sx.appendChild(R1.el);
 G = L.grafico({ nome: 'grafico degli ioni', alto: 210, x: { nome: 'x', min: 0, max: 1 }, y: { nome: 'y' }, serie: [], onx: function (v) { if (st.e === 'versa' && !st.cop && !st.fz.v) { st.corre = false; metteV(v); S.tocca(); } } }); Bn.sx.appendChild(G.el);
 function VBq() { return st.vB && st.v < st.vB - 1e-6 ? st.vB : st.Vm; }
 function passoV() { return st.Vm <= 60 ? 0.1 : st.Vm <= 120 ? 0.5 : 1; }
 function grafico() {
  var si = st.e === 'versa' && !st.cop; G.el.style.display = si ? '' : 'none'; if (!si) return; var q = st.q, A = ora(), se = q.ioni.map(function (f) { return { id: f, nome: B(f) + (q.spe.indexOf(f) >= 0 ? ' (spettatore)' : ''), breve: B(f), colore: colore(f), tratto: q.spe.indexOf(f) >= 0 ? [5, 4] : undefined, f: function (v) { return stato(q, v, st.o).n[f]; } }; }); if (q.esce) se.push({ id: 'e', nome: B(q.esce) + ({ solido: ' sul fondo', gas: ' uscito', acqua: ' formata' })[q.che], breve: B(q.esce), colore: SER[4], f: function (v) { return stato(q, v, st.o).esce; } });
  var cima = 0; [0, A.veq, st.Vm].forEach(function (v) { if (v > st.Vm) return; var s = stato(q, v, st.o); q.ioni.forEach(function (f) { cima = Math.max(cima, s.n[f]); }); cima = Math.max(cima, s.esce); }); G.metti({ titolo: 'Millimoli mentre si versa ' + B(q.B), nome: 'Millimoli di ogni ione al variare del volume versato', x: { nome: 'versati', unita: 'mL', min: 0, max: st.Vm }, y: { nome: 'quantità', unita: 'mmol', min: 0, max: cima * 1.18 }, serie: se, segni: q.che !== 'niente' && A.veq < st.Vm ? [{ x: A.veq, nome: 'finiscono insieme', colore: '#cdd7f6' }] : [], punti: q.net.r.filter(function (z) { return eIone(z[1]); }).map(function (z) { return { x: st.v, y: A.n[z[1]], nome: '', colore: colore(z[1]) }; }), fasce: [] });
 }
 function letture() {
  var c = st.cop, q = st.q, V, A = ora(); if (st.e === 'versa') V = [['Versati', c ? null : n3(st.v), 'mL'], [q.esce ? B(q.esce) + (q.che === 'solido' ? ' precipitato' : q.che === 'gas' ? ' uscito' : ' formata') : 'Che cosa succede', c ? null : q.esce ? (q.che === 'acqua' ? n3(A.esce) : n3(A.massa)) : 'niente', q.esce ? (q.che === 'acqua' ? 'mmol' : 'g') : ''], ['Volume totale', c ? null : n3(A.V), 'mL'], ['Finito', c ? null : !A.xi ? '–' : A.finito === 'AB' ? 'tutti e due' : B(A.finito === 'A' ? q.A : q.B), '']];
  else if (st.e === 'netta') { var R = togli(q.ion, st.tolti); V = [['Spettatori trovati', c ? null : st.tolti.length + ' su ' + q.spe.length, ''], ['Ioni rimasti', c ? null : String(R.r.concat(R.p).filter(function (z) { return eIone(z[1]); }).length), ''], ['Che cosa si forma', c ? null : q.esce ? B(q.esce) : 'niente', ''], ['Da dividere per', c ? null : R.r.length ? String(R.div) : '–', '']]; }
  else V = [['Tipo', c ? null : TIPIR[st.x.tipo][0].split(' (')[0], ''], ['Sostanze prima', c ? null : String(st.x.r.length), ''], ['Sostanze dopo', c ? null : String(st.x.p.length), ''], ['Fonte', c ? null : st.x.da, '']];
  if (c && st.e === 'versa') V[1][0] = 'Prodotto'; 'abcd'.split('').forEach(function (k, i) { R1.nome(k, V[i][0]); R1.metti(k, V[i][1], '', c ? '' : V[i][2]); });
 }
 var metodoEl = h('div');
 function aggiorna(corto) { letture(); if (!corto) grafico(); if (!st.cop && !corto) { L.passi(metodoEl, st.e === 'tipi' ? ['Conta le sostanze: da più a una è <b>sintesi</b>, da una a più è <b>decomposizione</b>.', 'Se c’è un <b>elemento da solo</b> che entra e un altro che esce è scambio semplice (ed è anche una redox).', 'Se due <b>composti</b> si scambiano i pezzi è doppio scambio: precipitazioni e neutralizzazioni sono di questo tipo.'] : metodo(st.q, st.e === 'versa' ? st.v : 0, st.o)); } S.ridisegna(); }
 function metteV(v, auto) { var a = st.v; if (!auto) v = Math.round(v / passoV()) * passoV(); st.v = L.limita(+v.toFixed(4), 0, st.Vm); if (st.v > a && S.viva) st.getto = 0.2; if (cur.v) cur.v.metti(+st.v.toFixed(2)); accorda(); clearTimeout(st.tm); if (auto) { st.sk = (st.sk || 0) + 1; aggiorna(st.sk % 6); if (st.v >= st.meta) aggiorna(); else st.tm = setTimeout(function () { aggiorna(); }, 160); } else aggiorna(); }
 function vaiV(v) { st.corre = false; S.tocca(); if (S.viva && v > st.v) { st.meta = v; st.corre = true; } else metteV(v); }
 function metteK(k) { st.k = L.limita(k, 0, 1); if (cur.k) cur.k.metti(Math.round(st.k * 100)); S.ridisegna(); }

 /* ----- comandi ----- */
 var boxC = h('div', { style: 'display:contents' }), pE = L.scelta({ nome: 'Che cosa guardi', riga: true, opzioni: [['versa', 'Mescola'], ['netta', 'Equazione netta'], ['tipi', 'Tipi di reazione']], val: 'versa', onch: function (e) { vai(e, { id: e === 'tipi' ? '' : st.q.id }); } });
 function unita() { var q = st.q, a = nA(), b = CB() * st.Vm, bi = null, l = [0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 4, 5, 10, 20]; function ioni(f) { return (SALI[f] || []).reduce(function (s, z) { return s + z[1]; }, 0); } l.forEach(function (u) { var tot = ioni(q.A) * a / u + ioni(q.B) * b / u - (q.che === 'niente' ? 0 : 2 * Math.min(a, b) / u); if (tot > 66 || a / u < 3.5) return; var e = Math.abs(a / u - Math.round(a / u)) + Math.abs(CB() * (st.vB || st.Vm) / u - Math.round(CB() * (st.vB || st.Vm) / u)); if (!bi || e < bi[1] - 0.05) bi = [u, e]; }); if (bi) return bi[0]; return comodo((ioni(q.A) * a + ioni(q.B) * b) / 55); }
 function comodo(v) { var p = Math.pow(10, Math.floor(Math.log10(v))); return [1, 2, 5, 10].map(function (k) { return k * p; }).filter(function (k) { return k >= v; })[0]; }
 function vai(e, o) {
  S.scivola(); st.e = e; pE.metti(e); geo = {}; st.corre = false; st.msg = ''; st.moti = []; S.animabile(e !== 'netta' && !st.cop);
  if (e === 'tipi') { st.x = o.x || ese(o.id) || ESE[0]; st.k = o.k || 0; }
  else { st.q = o.q || rea(o.id || 'P3.9') || REA[0]; st.o = o.o || {}; st.vB = o.v === undefined ? st.q.VB : o.v; st.Vm = o.o ? comodoV(Math.max(o.v * 1.25, stato(st.q, 1, st.o).veq * 1.15)) : st.q.Vm; st.v = o.v0 === undefined ? 0 : o.v0; st.u = unita(); st.tolti = o.tolti || []; W = null; chi = ''; }
  comandi(); aggiorna();
 }
 function comodoV(v) { return [20, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 800, 1000, 1500, 2000, 3000].filter(function (k) { return k >= v; })[0]; }
 function nomeR(q) { return B(q.A) + ' + ' + B(q.B) + (q.da ? '  (' + q.da + ')' : ''); }
 function comandi() {
  boxC.innerHTML = ''; cur = {}; var f = st.fz, A = [], q = st.q; if (!f.exp) A.push(pE.el);
  if (st.e !== 'tipi' && !f.eq) A.push(L.menu({ nome: 'Che cosa mescoli', opzioni: REA.map(function (w) { return [w.id, nomeR(w)]; }), val: q.id, onch: function (v) { vai(st.e, { id: v }); } }).el);
  if (st.e === 'versa') {
   cur.v = L.cursore({ nome: B(q.B) + ' versato', unita: 'mL', min: 0, max: st.Vm, passo: passoV(), val: st.v, testo: function (v) { return n3(v); }, onch: function (v) { st.corre = false; S.tocca(); metteV(v); } }); A.push(cur.v.el);
   if (!f.auto) A.push(h('div', { class: 'lb-riga' }, [L.pulsante('Versa ' + n3(st.vB) + ' mL', function () { vaiV(st.vB); }, { classe: 'pri' }), L.pulsante('Svuota la buretta', function () { vaiV(st.Vm); }), L.pulsante('Ricomincia', function () { st.corre = false; metteV(0); })]));
  }
  if (st.e === 'netta') {
   var ioni = q.ioni.filter(function (z) { return q.ion.r.concat(q.ion.p).some(function (y) { return y[1] === z; }); }); cur.te = ioni.map(function (z) { var b = L.interruttore({ nome: 'Cancella ' + B(z), val: false, onch: function () { tocca(z); } }); return { f: z, el: b.el, metti: b.metti }; }); A.push(h('div', { class: 'lb-due' }, cur.te.map(function (b) { return b.el; })));
   if (!f.auto) A.push(h('div', { class: 'lb-riga' }, [L.pulsante('Cancella tutti gli spettatori', function () { st.tolti = q.spe.slice(); st.msg = ''; cur.te.forEach(function (b) { b.metti(st.tolti.indexOf(b.f) >= 0); }); aggiorna(); }, { classe: 'pri' }), L.pulsante('Rimetti tutto', function () { st.tolti = []; st.msg = ''; cur.te.forEach(function (b) { b.metti(false); }); aggiorna(); })]));
  }
  if (st.e === 'tipi') {
   A.push(L.menu({ nome: 'Esempio', opzioni: Object.keys(TIPIR).map(function (t) { return { gruppo: TIPIR[t][0], opzioni: ESE.filter(function (w) { return w.tipo === t; }).map(function (w) { return [w.id, eqTipo(w)]; }) }; }), val: st.x.id, onch: function (v) { vai('tipi', { id: v }); } }).el);
   cur.k = L.cursore({ nome: 'Avanzamento', unita: '%', min: 0, max: 100, passo: 5, val: Math.round(st.k * 100), testo: String, onch: function (v) { st.corre = false; metteK(v / 100); } }); A.push(cur.k.el); A.push(h('div', { class: 'lb-riga' }, [L.pulsante('Fai avvenire', function () { var a = st.k >= 1 ? 0 : st.k; S.scivola(1500 * (1 - a) + 100, function (u) { metteK(a + (1 - a) * u); }); }, { classe: 'pri' }), L.pulsante('Un altro', function () { var w; do { w = scegli(ESE, Math.random); } while (w === st.x); vai('tipi', { x: w }); })]));
  }
  if (A.length) boxC.appendChild(L.gruppo(null, A)); if (f.metodo) return;
  if (st.e === 'versa' && !f.dati) { var Dt = []; if (!q.solA) Dt.push(L.cursore({ nome: 'Concentrazione di ' + B(q.A), unita: 'mol/L', numero: true, min: 0.005, max: q.A === 'Ca(OH)2' ? 0.02 : 0.5, passo: 0.005, val: +(nA() / VA()).toPrecision(3), testo: n3, onch: function (v) { st.o.nA = v * VA(); st.o.VA = VA(); st.u = unita(); W = null; aggiorna(); } }).el); Dt.push(L.cursore({ nome: 'Volume di ' + (q.solA ? 'acqua' : B(q.A)), unita: 'mL', numero: true, min: 10, max: 250, passo: 1, val: VA(), testo: n3, onch: function (v) { var c = nA() / VA(); st.o.nA = q.solA ? nA() : c * v; st.o.VA = v; st.u = unita(); W = null; aggiorna(); } }).el); Dt.push(L.cursore({ nome: 'Concentrazione di ' + B(q.B), unita: 'mol/L', numero: true, min: 0.01, max: 1, passo: 0.01, val: CB(), testo: n3, onch: function (v) { st.o.CB = v; st.u = unita(); W = null; aggiorna(); } }).el); boxC.appendChild(L.gruppo('Cambia i dati', Dt, { chiuso: true })); }
  boxC.appendChild(L.gruppo(st.e === 'tipi' ? 'Come si riconosce' : 'Come si fa nel compito', [metodoEl])); boxC.appendChild(L.gruppo('Come leggere la figura', [h('p', { class: 'lb-nt', html: {
   versa: 'Ogni pallina è uno ione sciolto, con la sua carica. Quando si toccano i due ioni giusti escono dalla soluzione: come solido sul fondo, come gas o come acqua. Gli <b>spettatori</b> restano tutti, solo più diluiti. Si trascura il pochissimo solido che si scioglie (di quello si occupa il Kps, blocco 6). H₂SO₄ è scritto come 2 H⁺ + SO₄²⁻, come nelle slide.',
   netta: 'Si separa in ioni solo quello che è <b>sciolto</b>: sali solubili, acidi e basi forti. Solidi (s), gas (g) e acqua (l) restano interi. Quello che è identico dalle due parti non ha fatto niente e si cancella.',
   tipi: 'I quadrati sono i pezzi che restano interi, con le lettere A, B, C, D come nello schema generale. I bordi tratteggiati sono i posti prima e dopo.' }[st.e] })], { chiuso: true }));
 }

 /* ----- modi ----- */
 function prep(e, o, f) { return function () { st.fz = f; f.exp = 1; f.metodo = 1; f.dati = 1; vai(e, o); }; }
 function nettaOk(bene) { return function () { var ok = st.tolti.length === st.q.spe.length; return { ok: ok, testo: ok ? bene : 'Ci sono ancora ' + (st.q.spe.length - st.tolti.length) + ' ioni uguali dalle due parti.' }; }; }
 function cancella() { st.msg = ''; st.tolti = st.q.spe.slice(); cur.te.forEach(function (b) { b.metti(st.tolti.indexOf(b.f) >= 0); }); aggiorna(); }
 var vAg = 0.5 / M('AgCl') * 1000 / 0.1;
 var SFIDE = [
  { nome: 'Chi resta a guardare', testo: 'Dall’equazione ionica di <b>BaCl₂ + Na₂SO₄</b> cancella gli ioni spettatori (problema 3.9, punto a).', prepara: prep('netta', { id: 'P3.9' }, { eq: 1, auto: 1 }), verifica: nettaOk('Ba²⁺ + SO₄²⁻ → BaSO₄(s).'), aiuto: 'Uno ione è spettatore se a destra è ancora libero, uguale a prima.', mostra: cancella, spiega: 'Na⁺ e Cl⁻ sono sciolti prima e dopo: la reazione è solo l’incontro tra Ba²⁺ e SO₄²⁻.' },
  { nome: 'Il marmo che frizza', testo: 'Trova l’equazione ionica netta di <b>CaCO₃ + 2 HCl</b> (slide 9, p. 65).', prepara: prep('netta', { id: 'r-co2' }, { eq: 1, auto: 1 }), verifica: nettaOk('L’unico spettatore è Cl⁻.'), aiuto: 'CaCO₃ è solido, quindi non si separa. Ca²⁺ a sinistra non c’è.', mostra: cancella, spiega: 'CaCO₃(s) + 2 H⁺ → Ca²⁺ + CO₂(g) + H₂O(l): Ca²⁺ prima era nel solido, quindi non è spettatore.' },
  { nome: 'Neutralizzazione', testo: 'Porta <b>Ca(OH)₂ + 2 HCl</b> all’equazione ionica netta (slide 9, p. 13).', prepara: prep('netta', { id: 'r-hcl' }, { eq: 1, auto: 1 }), verifica: nettaOk('Diviso per 2: H⁺ + OH⁻ → H₂O.'), aiuto: 'Cancella quello che non cambia, poi guarda se i coefficienti si dividono.', mostra: cancella, spiega: 'Con qualunque acido e base forte resta sempre H⁺ + OH⁻ → H₂O.' },
  { nome: 'L’ultimo Ba²⁺', testo: 'Versa Na₂SO₄ finché <b>Ba²⁺ è appena finito</b> e SO₄²⁻ non avanza. Tolleranza 0,5 mL.', prepara: prep('versa', { id: 'P3.9' }, { eq: 1, auto: 1 }), verifica: function () { var A = ora(), ok = Math.abs(st.v - A.veq) <= 0.51; return { ok: ok, testo: ok ? 'Con 30 mL, come nel problema 3.9, resta ancora 1 mmol di Ba²⁺.' : A.n['Ba^2+'] > 0 ? 'C’è ancora Ba²⁺ in soluzione.' : 'Adesso avanza SO₄²⁻.' }; }, aiuto: '10,0 mmol di Ba²⁺ vogliono 10,0 mmol di SO₄²⁻: quanti mL di soluzione 0,300 M?', mostra: function () { vaiV(33.3); }, spiega: '10,0/0,300 = 33,3 mL.' },
  { nome: 'Mezzo grammo di AgCl', testo: 'Fai precipitare <b>0,50 g di AgCl</b> da 50,0 mL di AgNO₃ 0,100 M. Tolleranza 0,02 g.', prepara: prep('versa', { id: 'r-ag' }, { eq: 1, auto: 1 }), verifica: function () { var A = ora(), ok = Math.abs(A.massa - 0.5) <= 0.02; return { ok: ok, testo: ok ? '3,49 mmol di AgCl.' : 'Sul fondo ci sono ' + (A.massa ? n3(A.massa) : '0') + ' g.' }; }, aiuto: '0,50/143,3 = 3,49 mmol: quanti mL di NaCl 0,100 M?', mostra: function () { vaiV(+vAg.toFixed(1)); }, spiega: '3,49 mmol ÷ 0,100 M = 34,9 mL.' },
  { nome: 'Non succede niente', testo: 'Trova l’unica coppia dell’elenco in cui <b>non succede niente</b>, e versa almeno 20 mL per vederlo.', prepara: prep('versa', { id: 'r-pb' }, { auto: 1 }), verifica: function () { var ok = st.q.che === 'niente'; return { ok: ok && st.v >= 20, testo: !ok ? 'Qui ' + ({ solido: 'precipita ', gas: 'esce ', acqua: 'si forma ' })[st.q.che] + B(st.q.esce) + '.' : st.v < 20 ? 'È la coppia giusta: adesso versa.' : 'Tutti gli ioni restano in soluzione.' }; }, aiuto: 'Servono due sali che, scambiandosi gli ioni, ne danno altri due solubili.', mostra: function () { vai('versa', { id: 'r-no' }); vaiV(40); }, spiega: 'NaCl e KNO₃ darebbero NaNO₃ e KCl, solubili: quattro spettatori e nessuna reazione.' },
  { nome: 'Tutto il solfuro', testo: 'Quanto HCl 0,500 M serve per sciogliere <b>0,440 g di FeS</b> senza metterne troppo? Tolleranza 0,5 mL.', prepara: prep('versa', { id: 'r-h2s' }, { eq: 1, auto: 1 }), verifica: function () { var A = ora(), ok = Math.abs(st.v - A.veq) <= 0.51; return { ok: ok, testo: ok ? '5,00 mmol di FeS e 10,0 mmol di HCl.' : A.restaA > 0 ? 'Resta ancora FeS sul fondo.' : 'FeS è finito, ma avanza HCl.' }; }, aiuto: '0,440/87,91 = 5,00 mmol di FeS, e ognuno vuole 2 H⁺.', mostra: function () { vaiV(20); }, spiega: '2 · 5,00 = 10,0 mmol; 10,0/0,500 = 20,0 mL.' },
  { nome: 'Più diluito', testo: 'Con Pb(NO₃)₂ e KI porta lo spettatore <b>K⁺ a 0,10 mol/L</b>. Tolleranza 0,003.', prepara: prep('versa', { id: 'r-pb' }, { eq: 1, auto: 1 }), verifica: function () { var A = ora(), c = A.c['K^+'], ok = Math.abs(c - 0.1) <= 0.003; return { ok: ok, testo: ok ? 'Il volume è raddoppiato e la concentrazione si è dimezzata.' : '[K⁺] = ' + (c ? n3(c) : '0') + ' mol/L.' }; }, aiuto: 'KI è 0,200 M: quando si mescola con lo stesso volume, si dimezza.', mostra: function () { vaiV(50); }, spiega: '0,200 · v/(50 + v) = 0,10 dà v = 50 mL. È anche il punto in cui Pb²⁺ e I⁻ finiscono insieme.' }
 ];
 var modi = L.guida(Bn, { esito: esito, domanda: domanda, sfide: SFIDE, prepara: function () { st.cop = false; st.fz = {}; st.tipo = ''; }, esplora: function () { vai('versa', { id: 'P3.9' }); },
  copri: function (q) { st.cop = true; st.tipo = q.tipo; st.fz = { exp: 1, metodo: 1, dati: 1 }; vai(q.e, { q: q.q, x: q.x, v: q.v, o: q.o }); boxC.innerHTML = ''; S.ridisegna(); },
  scopri: function (q) { st.cop = false; S.animabile(q.e !== 'netta'); if (q.e === 'versa') { aggiorna(); vaiV(q.v); } else if (q.e === 'netta') { S.scivola(500, function () { }, function () { st.tolti = st.q.spe.slice(); aggiorna(); }); aggiorna(); } else { aggiorna(); S.scivola(1500, metteK); } } });
 Bn.dx.appendChild(boxC);
 if (dati === 'P3.9') vai('versa', { id: 'P3.9', v0: 30 }); else if (dati === 'P3.9a' || dati === 'Q3.21') vai('netta', { id: 'P3.9' }); else if (dati && rea(dati)) vai('versa', { id: dati }); else if (dati && ese(dati)) vai('tipi', { id: dati }); else vai('versa', { id: 'P3.9' });
 return { S: S, st: st, B: Bn };
}
g.B3LAB = g.B3LAB || {};
g.B3LAB.ioniche = { mount: mount, _core: { SALI: SALI, FASI: FASI, REA: REA, rea: rea, carica: carica, completa: completa, spettatori: spettatori, togli: togli, netta: netta, scrivi: scrivi, molecolare: molecolare, stato: stato, pezzi: pezzi, metodo: metodo, TIPIR: TIPIR, ESE: ESE, PZ: PZ, COSA: COSA, eqTipo: eqTipo, TIPI: TIPI, CHE: CHE, domanda: domanda } };
if (typeof module !== 'undefined') module.exports = g.B3LAB.ioniche;
})(typeof window !== 'undefined' ? window : globalThis);
