/* Laboratorio "Chi cede elettroni a chi" · Chimica, Blocco 3 (B3LAB.elettroni).
 * Due esperimenti (slide 9 della docente, p. 17–20; scala dei potenziali: slide 20, p. 25, 26 e 32; problemi 3.5 e 3.10):
 *  metalli  una lamina di metallo in un acido o in una soluzione di un altro metallo: il metallo cede elettroni solo a uno ione che sta più in alto nella scala.
 *           Atomi che diventano ioni, elettroni che restano nella lamina finché qualcuno li prende, H₂ che esce o metallo che si deposita;
 *  titola   titolazione redox: al punto finale gli elettroni che l'ossidante può prendere sono tanti quanti quelli che il riducente può cedere.
 * Parte pura in _core, provata in tests/lab_elettroni_b3_test.js. */
(function (g) {
'use strict';
var L = g.Lab || {}, K = g.ChimicaB3; if (!K && typeof require !== 'undefined') { require('./core.js'); K = g.ChimicaB3; }
var M = K.massaMolare;
function B(f) { return K.bella(f); }
function scegli(l, r) { return l[Math.floor(r() * l.length)]; }
function mischia(l, r) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
function n3(v, c) { return K.n3(v * (1 + 1e-12), c || 3); }
function elenco(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }
function mcd(a, b) { return b ? mcd(b, a % b) : a; } function mcm(a, b) { return a * b / mcd(a, b); }
function coef(n, f) { return (n === 1 ? '' : n + ' ') + B(f); }
function el(n) { return n + (n === 1 ? ' elettrone' : ' elettroni'); }
function volt(v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + (v ? Math.abs(v).toFixed(2).replace('.', ',') : '0') + ' V'; }

/* ================================================================ metalli e ioni ================================================================ */
/* potenziali standard di riduzione a 25 °C, dal più alto al più basso: slide 20, p. 25 (oro p. 32). Mercurio e magnesio lì non ci sono: valori delle tabelle usuali. */
var SCALA = [
 { m: 'Au', ione: 'Au^+', E: 1.69, n: 1, nome: 'oro' }, { m: 'Hg', ione: 'Hg^2+', E: 0.85, n: 2, nome: 'mercurio' }, { m: 'Ag', ione: 'Ag^+', E: 0.80, n: 1, nome: 'argento' }, { m: 'Cu', ione: 'Cu^2+', E: 0.34, n: 2, nome: 'rame' },
 { m: 'H2', ione: 'H^+', E: 0, n: 1, nome: 'idrogeno' }, { m: 'Ni', ione: 'Ni^2+', E: -0.28, n: 2, nome: 'nichel' }, { m: 'Fe', ione: 'Fe^2+', E: -0.44, n: 2, nome: 'ferro' }, { m: 'Zn', ione: 'Zn^2+', E: -0.76, n: 2, nome: 'zinco' },
 { m: 'Al', ione: 'Al^3+', E: -1.66, n: 3, nome: 'alluminio' }, { m: 'Mg', ione: 'Mg^2+', E: -2.37, n: 2, nome: 'magnesio' }
];
var METALLI = SCALA.filter(function (z) { return z.m !== 'H2'; });
/* soluzioni 1 mol/L: lo ione che può prendere elettroni e quello che sta a guardare */
var SOL = [
 { f: 'HCl', ione: 'H^+', an: 'Cl^-', nome: 'acido cloridrico' }, { f: 'AgNO3', ione: 'Ag^+', an: 'NO3^-', nome: 'nitrato di argento' }, { f: 'CuSO4', ione: 'Cu^2+', an: 'SO4^2-', nome: 'solfato di rame(II)' },
 { f: 'FeSO4', ione: 'Fe^2+', an: 'SO4^2-', nome: 'solfato di ferro(II)' }, { f: 'ZnSO4', ione: 'Zn^2+', an: 'SO4^2-', nome: 'solfato di zinco' }
];
function met(f) { return SCALA.filter(function (z) { return z.m === f; })[0]; }
function sol(f) { return SOL.filter(function (z) { return z.f === f; })[0]; }
function riga(ione) { return SCALA.filter(function (z) { return z.ione === ione; })[0]; }
/* il mercurio con gli ioni argento forma un amalgama: la scala da sola non basta, quindi quella coppia non c'è */
function permesse(m) { return SOL.filter(function (s) { return !(m === 'Hg' && s.f === 'AgNO3'); }); }
var ANIONI = { 'Cl^-': ['Cl', 1, false], 'NO3^-': ['NO3', 1, true], 'SO4^2-': ['SO4', 2, true] };
function sale(m, n, an) { var a = ANIONI[an], k = mcd(n, a[1]), x = a[1] / k, y = n / k; return m + (x > 1 ? x : '') + (y > 1 ? (a[2] ? '(' + a[0] + ')' : a[0]) + y : a[0]); }
/* metallo m nella soluzione s: succede qualcosa? In quali proporzioni? */
function coppia(m, s) {
 var a = met(m), z = sol(s), b = riga(z.ione), H = z.ione === 'H^+', P = { m: a, s: z, i: b, H: H, dE: b.E - a.E, stesso: a.ione === z.ione, k: H ? 1 : b.n, ke: H ? 2 : b.n };
 P.succede = !P.stesso && P.dE > 0; P.e = mcm(a.n, P.ke); P.a = P.e / a.n; P.b = P.e / P.k; P.d = P.e / P.ke; P.dep = H ? 'H2' : b.m;
 if (P.succede) { P.r = [[P.a, m], [P.b, z.ione]]; P.p = [[P.a, a.ione], [P.d, P.dep]]; P.sale = sale(m, a.n, z.an); var q = K.bilancia([m, z.f], [P.sale, P.dep]); P.mol = { r: q.r, p: q.p }; }
 return P;
}
function scrivi(E) { function l(x) { return x.map(function (t) { return coef(t[0], t[1]); }).join(' + '); } return l(E.r) + ' → ' + l(E.p); }
function semiOx(P) { return B(P.m.m) + ' → ' + B(P.m.ione) + ' + ' + coef(P.m.n, 'e^-'); }
function semiRid(P) { return coef(P.H ? 2 : 1, P.s.ione) + ' + ' + coef(P.ke, 'e^-') + ' → ' + B(P.dep); }
function perche(P) {
 var i = B(P.s.ione), m = P.m.m; if (P.stesso) return 'È lo stesso elemento: qualche atomo esce e qualche ione torna, ma alla fine non cambia niente.';
 return i + ' sta più in ' + (P.dE > 0 ? 'alto' : 'basso') + ' di ' + m + ' nella scala (' + volt(P.i.E) + ' contro ' + volt(P.m.E) + '): ' + (P.succede ? 'gli prende gli elettroni.' : 'non riesce a prendergli gli elettroni, quindi non succede niente.');
}
/* che cosa si vede davvero */
function cosa(P) { return !P.succede ? 'non succede niente' : P.m.m + (P.m.m === 'Hg' ? '' : ' si scioglie') + ' e ' + (P.H ? 'si libera H₂' : 'si deposita ' + P.dep); }
function nota(P) {
 if (P.H && (P.m.m === 'Cu' || P.m.m === 'Ag' || P.m.m === 'Hg')) return 'Vale per HCl, dove gli elettroni li può prendere solo H⁺. Con HNO₃ è diverso: a ossidare è NO₃⁻ (+0,96 V), che scioglie anche ' + (P.m.m === 'Ag' ? 'l’' : 'il ') + P.m.nome + '.';
 if (P.m.m === 'Au') return 'L’oro resta com’è: sta sopra a tutti gli ioni di queste soluzioni.';
 if (P.succede && P.m.m === 'Al') return 'L’alluminio è coperto da un velo di ossido: nella realtà all’inizio va piano, finché il velo non si consuma.';
 if (P.succede && P.m.m === 'Fe') return 'Il ferro qui si ferma a Fe²⁺: cede 2 elettroni, non 3.';
 return '';
}
function metodoMet(P) {
 var R = ['Gli elettroni li può cedere solo il metallo, ' + P.m.m + ' (n.o. 0). Li può prendere lo ione ' + B(P.s.ione) + '; ' + B(P.s.an) + ' sta a guardare.', 'Scala dei potenziali: ' + perche(P)]; if (!P.succede) return R;
 R.push(P.m.m + ' si ossida, è il <b>riducente</b>: ' + semiOx(P) + '.'); R.push(B(P.s.ione) + ' si riduce, è l’<b>ossidante</b>: ' + semiRid(P) + '.');
 R.push((P.m.n === P.ke ? 'Gli elettroni sono già pari: ' + P.m.n + ' e ' + P.ke + '. ' : 'm.c.m. di ' + P.m.n + ' e ' + P.ke + ' = ' + P.e + '. ') + '<b>' + scrivi(P) + '</b>'); R.push('Con le formule intere: <b>' + scrivi(P.mol) + '</b>'); return R;
}
/* l'ordine in cui escono gli atomi e arrivano gli ioni, per far passare e elettroni: un ione prende solo quelli già rimasti nella lamina */
function turni(P, e) { var T = [], resto = 0, ced = 0, pre = 0; if (!P.succede) return T; while (pre < e) { if (resto < P.k || ced < e && resto + P.m.n <= 3) { T.push('esce'); resto += P.m.n; ced += P.m.n; } else { T.push('prende'); resto -= P.k; pre += P.k; } } return T; }
var GIRO = 12; // elettroni che passano in un esperimento: divisibile per 1, 2 e 3

/* ================================================================ titolazioni ================================================================ */
/* ox e rid = [specie, in che cosa si trasforma]; Cb mol/L e V mL della buretta, Ca mol/L e Va mL del campione */
var TIT = [
 { id: 'P3.10', ox: ['MnO4^-', 'Mn^2+'], rid: ['Fe^2+', 'Fe^3+'], so: 'KMnO4', sr: 'FeSO4', Cb: 0.02, Ca: 0.0736, Va: 25, da: 'problema 3.10' },
 { id: 'h2o2', ox: ['MnO4^-', 'Mn^2+'], rid: ['H2O2', 'O2'], so: 'KMnO4', sr: 'H2O2', Cb: 0.02, Ca: 0.085, Va: 10, nota: 'Le bollicine sono O₂.' },
 { id: 'ossal', ox: ['MnO4^-', 'Mn^2+'], rid: ['H2C2O4', 'CO2'], so: 'KMnO4', sr: 'H2C2O4', Cb: 0.02, Ca: 0.06, Va: 20, nota: 'Le bollicine sono CO₂. In laboratorio si scalda, perché a freddo è lenta.' },
 { id: 'P3.5', ox: ['CrO4^2-', 'Cr^3+'], rid: ['H2C2O4', 'CO2'], so: 'K2CrO4', sr: 'H2C2O4', Cb: 0.025, Ca: 0.15, Va: 10, da: 'problema 3.5', nota: 'In acido il cromato diventa in parte dicromato, arancione: ogni Cr acquista comunque 3 elettroni.' },
 { id: 'bicr', ox: ['Cr2O7^2-', 'Cr^3+'], rid: ['Fe^2+', 'Fe^3+'], so: 'K2Cr2O7', sr: 'FeSO4', Cb: 0.015, Ca: 0.09, Va: 20, nota: 'Il verde di Cr³⁺ copre il cambio di colore: in laboratorio si aggiunge un indicatore.' }
].map(function (q) { var R = K.redox(q.ox, q.rid, 'acido'); q.R = R; q.eo = R.rid.e / R.rid.r.filter(function (t) { return t[1] === q.ox[0]; })[0][0]; q.er = R.oss.e / R.oss.r.filter(function (t) { return t[1] === q.rid[0]; })[0][0]; q.co = R.r.filter(function (t) { return t[1] === q.ox[0]; })[0][0]; q.cr = R.r.filter(function (t) { return t[1] === q.rid[0]; })[0][0]; q.dx = [0, 1].map(function (i) { var Y = i ? q.rid[1] : q.ox[1]; return R.p.filter(function (t) { return t[1] === Y; })[0][0]; }); return q; });
function tit(id) { return TIT.filter(function (q) { return q.id === id; })[0]; }
var BUR = 50; // mL della buretta
/* moli in mmol (mol/L · mL), elettroni in mmol; o = {Ca, Va, Cb} se cambiati dai comandi, V mL aggiunti */
function titola(q, V, o) {
 o = o || {}; var Ca = o.Ca || q.Ca, Va = o.Va || q.Va, Cb = o.Cb || q.Cb, nA = Ca * Va, nB = Cb * V, eA = nA * q.er, eB = nB * q.eo, e = Math.min(eA, eB), Vf = eA / (q.eo * Cb), piu = nB - e / q.eo; if (piu < 1e-9 * nB) piu = 0;
 return { Ca: Ca, Va: Va, Cb: Cb, V: V, nA: nA, nB: nB, eA: eA, eB: eB, e: e, Vf: Vf, restaA: eB >= eA * (1 - 1e-9) ? 0 : nA - e / q.er, restaB: piu, pB: e / q.eo * q.dx[0] / q.co, pA: e / q.er * q.dx[1] / q.cr, cB: piu / (Va + V), fine: V >= Vf - 1e-9 };
}
function equaz(q) { return scrivi({ r: q.R.r, p: q.R.p }); }
function seg(v) { return v > 0 ? '+' + v : v < 0 ? '−' + -v : '0'; }
function no(f, e) { var v = K.noSpecie(f).val[e]; return v.n / v.d; }
/* elemento che cambia nell'ossidante (0) o nel riducente (1) */
function chiCambia(q, i) { var k = i ? q.rid : q.ox, a = K.parse(k[0]).atomi, b = K.parse(k[1]).atomi, e = Object.keys(a).filter(function (x) { return b[x] && no(k[0], x) !== no(k[1], x); })[0]; return { e: e, da: no(k[0], e), a: no(k[1], e), n: a[e] }; }
function testoCambia(q, i) { var c = chiCambia(q, i), d = Math.abs(c.a - c.da); return c.e + ' da ' + seg(c.da) + ' a ' + seg(c.a) + (c.n > 1 ? ', ' + c.n + ' atomi · ' + d : ''); }
/* svolgimento: dal volume al punto finale alla concentrazione del campione e ai grammi */
function metodoTit(q, o, V) {
 var S = titola(q, V === undefined ? titola(q, 0, o).Vf : V, o), n = S.nB, na = n * q.eo / q.er, a = B(q.ox[0]), b = B(q.rid[0]), R = [];
 R.push(a + ' acquista <b>' + q.eo + ' e⁻</b> (' + testoCambia(q, 0) + '), ' + b + ' ne cede <b>' + q.er + '</b> (' + testoCambia(q, 1) + ').'); R.push('Equazione: <b>' + equaz(q) + '</b>.');
 R.push('Al punto finale gli elettroni sono pari: ' + q.eo + ' · n(' + a + ') = ' + q.er + ' · n(' + b + ').'); R.push('n(' + a + ') = C · V = ' + n3(S.Cb) + ' mol/L · ' + n3(S.V) + ' mL = <b>' + n3(n) + ' mmol</b>.');
 R.push('n(' + b + ') = ' + n3(n) + ' · ' + q.eo + (q.er > 1 ? ' / ' + q.er : '') + ' = <b>' + n3(na) + ' mmol</b>.'); R.push('C(' + b + ') = ' + n3(na) + ' mmol / ' + n3(S.Va) + ' mL = <b>' + n3(na / S.Va) + ' mol/L</b>.');
 R.push('In grammi: ' + n3(na) + ' · 10⁻³ mol · ' + n3(M(q.sr), 4) + ' g/mol = <b>' + n3(na * M(q.sr) / 1000, 4) + ' g</b> di ' + B(q.sr) + '.'); return R;
}

/* ================================================================ domande ================================================================ */
var TIPI = ['h2', 'succede', 'chi', 'def', 'moli', 'rapporto', 'conc', 'massa', 'dopo'];
var DEF = {
 ossidante: { si: ['acquista elettroni', 'diminuisce il suo numero di ossidazione', 'si riduce', 'ossida l’altra specie'], no: ['cede elettroni', 'aumenta il suo numero di ossidazione', 'si ossida', 'riduce l’altra specie', 'acquista ioni', 'non cambia numero di ossidazione'] },
 riducente: { si: ['cede elettroni', 'aumenta il suo numero di ossidazione', 'si ossida', 'riduce l’altra specie'], no: ['acquista elettroni', 'diminuisce il suo numero di ossidazione', 'si riduce', 'ossida l’altra specie', 'acquista ioni', 'non cambia numero di ossidazione'] }
};
var NESSUNA = 'nessuna di queste risposte', NESSUNO = 'nessuno di questi metalli';
function possibili(si) { var l = []; METALLI.forEach(function (m) { permesse(m.m).forEach(function (s) { var P = coppia(m.m, s.f); if (!P.stesso && P.succede === si) l.push(P); }); }); return l; }
var SI = possibili(true), NO = possibili(false);
function tondo(v, c) { return +v.toPrecision(c); }
/* un campione e una buretta con numeri da compito: il volume al punto finale sta tra 8 e 45 mL e ha un decimale */
function casoTit(r) { for (;;) { var q = scegli(TIT, r), Va = scegli([10, 15, 20, 25, 50], r), Cb = scegli([0.01, 0.015, 0.02, 0.025, 0.04, 0.05], r), V = Math.round((8 + 37 * r()) * 10) / 10, Ca = Cb * V * q.eo / q.er / Va; if (Ca > 0.01 && Ca < 0.4) return { q: q, o: { Va: Va, Cb: Cb, Ca: Ca }, V: V }; } }
function dati(c) { return n3(c.o.Va) + ' mL di ' + B(c.q.sr) + ' si titolano in ambiente acido con ' + B(c.q.so) + ' ' + n3(c.o.Cb) + ' mol/L'; }
function domanda(r, t) {
 t = t || scegli(TIPI, r); var P, O, q, c, k, a, b, S, F, m, x;
 if (t === 'h2') {
  var su = ['Cu', 'Ag', 'Hg', 'Au'], giu = ['Mg', 'Al', 'Zn', 'Fe', 'Ni']; k = r() < 0.18; m = r() < 0.6;
  /* m: quale dà H₂ (uno solo sotto H); se no: quale resta com'è (uno solo sopra H) */
  O = mischia(k ? (m ? su : mischia(giu, r).slice(0, 4)) : m ? mischia(su, r).slice(0, 3).concat([scegli(giu, r)]) : mischia(giu, r).slice(0, 3).concat([scegli(su, r)]), r); x = k ? '0' : O.filter(function (f) { return (giu.indexOf(f) >= 0) === m; })[0];
  return { tipo: t, e: 'metalli', P: coppia(k ? O[0] : x, 'HCl'), testo: m ? 'Per ottenere H₂ si può far reagire HCl 1 mol/L con:' : 'Quale di questi metalli, immerso in HCl 1 mol/L, <b>resta com’è</b>?', giusta: x, opzioni: O.map(function (f) { return [f, f + ' (' + met(f).nome + ')']; }).concat([['0', NESSUNO]]), spiega: ['H⁺ (0 V) prende elettroni solo ai metalli che stanno più in basso nella scala dei potenziali.'].concat(O.map(function (f) { var E = met(f).E; return f + ' ' + volt(E) + ': ' + (E < 0 ? 'sta sotto H⁺, si scioglie e libera H₂.' : 'sta sopra H⁺, resta com’è.'); })) };
 }
 if (t === 'succede') {
  P = scegli(r() < 0.62 ? SI : NO, r); a = P.m.m; b = P.H ? 'si libera H₂' : 'si deposita ' + P.dep; O = [['si', a + ' si scioglie e ' + b], ['niente', 'non succede niente'], ['fermo', b + ', ma ' + a + ' non si scioglie'], ['altro', a + ' si scioglie e ' + (P.H ? 'si libera Cl₂' : 'si libera H₂')]];
  return { tipo: t, e: 'metalli', P: P, testo: (a === 'Hg' ? 'Una goccia di <b>mercurio</b>' : 'Una lamina di <b>' + P.m.nome + '</b>') + ' in ' + B(P.s.f) + ' 1 mol/L: che cosa succede?', giusta: P.succede ? 'si' : 'niente', opzioni: mischia(O, r), spiega: perche(P) + (P.succede ? ' ' + a + ' cede elettroni e va in soluzione come ' + B(P.m.ione) + ', ' + B(P.s.ione) + ' li prende: <b>' + scrivi(P) + '</b>.' : '') };
 }
 if (t === 'chi') {
  P = scegli(SI, r); k = r() < 0.5; a = P.m.m; b = P.s.ione; O = mischia([['a c', B(a) + ', perché cede elettroni'], ['a p', B(a) + ', perché acquista elettroni'], ['b c', B(b) + ', perché cede elettroni'], ['b p', B(b) + ', perché acquista elettroni']], r);
  return { tipo: t, e: 'metalli', P: P, testo: 'Nella reazione <b>' + scrivi(P) + '</b> ' + (k ? 'l’<b>ossidante</b>' : 'il <b>riducente</b>') + ' è:', giusta: k ? 'b p' : 'a c', opzioni: O, spiega: semiOx(P) + ': ' + a + ' cede elettroni, si ossida ed è il <b>riducente</b>. ' + semiRid(P) + ': ' + B(b) + ' li acquista, si riduce ed è l’<b>ossidante</b>.' };
 }
 if (t === 'def') {
  k = r() < 0.5 ? 'ossidante' : 'riducente'; F = DEF[k]; m = r() < 0.25; O = m ? mischia(F.no, r).slice(0, 4) : mischia([scegli(F.si, r)].concat(mischia(F.no, r).slice(0, 3)), r); x = O.filter(function (z) { return F.si.indexOf(z) >= 0; })[0] || '0';
  return { tipo: t, e: 'metalli', P: scegli(SI, r), testo: 'In una redox ' + (k === 'ossidante' ? 'l’' : 'il ') + '<b>' + k + '</b> è la specie che:', giusta: x, opzioni: O.map(function (z) { return [z, z]; }).concat([['0', NESSUNA]]), spiega: k === 'ossidante' ? 'L’ossidante acquista elettroni: il suo n.o. diminuisce, quindi si riduce, e intanto ossida l’altra specie.' : 'Il riducente cede elettroni: il suo n.o. aumenta, quindi si ossida, e intanto riduce l’altra specie.' };
 }
 if (t === 'moli') {
  P = scegli(SI.filter(function (z) { return z.a !== z.d || r() < 0.3; }), r); k = tondo(0.1 + 0.05 * Math.floor(r() * 18), 3); m = k * P.a / P.d;
  return { tipo: t, e: 'metalli', P: P, testo: 'Quante moli di <b>' + P.m.nome + '</b> servono per ' + (P.H ? 'liberare ' + n3(k, 2) + ' mol di H₂ da HCl' : 'depositare ' + n3(k, 2) + ' mol di ' + P.dep + ' da ' + B(P.s.f)) + '?', numero: m, toll: 0.01, unita: 'mol', etichetta: 'n(' + P.m.m + ')', spiega: ['Per ogni ' + B(P.dep) + (P.ke === 1 ? ' serve ' : ' servono ') + el(P.ke) + ': ' + n3(k, 2) + ' · ' + P.ke + ' = ' + n3(k * P.ke) + ' mol di e⁻.', 'Ogni ' + P.m.m + ' ne cede ' + P.m.n + ': ' + n3(k * P.ke) + ' / ' + P.m.n + ' = <b>' + n3(m) + ' mol</b>.', 'Con l’equazione è lo stesso: ' + scrivi(P) + '.'] };
 }
 if (t === 'rapporto') {
  q = scegli(TIT, r); k = r() < 0.6; m = k ? q.eo / q.er : q.er / q.eo; a = B(q.ox[0]); b = B(q.rid[0]);
  return { tipo: t, e: 'titola', sotto: 'pbrx', c: { q: q, o: {}, V: titola(q, 0).Vf }, testo: a + ' diventa ' + B(q.ox[1]) + ' e ' + b + ' diventa ' + B(q.rid[1]) + ' (ambiente acido). Quante moli di <b>' + (k ? b : a) + '</b> reagiscono con 1 mol di ' + (k ? a : b) + '?', numero: m, toll: 0.01, unita: 'mol', etichetta: 'n(' + (k ? b : a) + ')', spiega: [a + ' acquista ' + q.eo + ' e⁻ (' + testoCambia(q, 0) + '), ' + b + ' ne cede ' + q.er + ' (' + testoCambia(q, 1) + ').', 'Elettroni pari: 1 mol · ' + (k ? q.eo : q.er) + ' / ' + (k ? q.er : q.eo) + ' = <b>' + n3(m) + ' mol</b>.', equaz(q)] };
 }
 c = casoTit(r); q = c.q; S = titola(q, c.V, c.o);
 if (t === 'conc') return { tipo: t, e: 'titola', sotto: 'pbrx', c: c, testo: dati(c) + ': il punto finale arriva dopo <b>' + n3(c.V) + ' mL</b>. Quanto vale la concentrazione di ' + B(q.sr) + '?', numero: S.Ca, toll: 0.015, unita: 'mol/L', etichetta: 'C(' + B(q.sr) + ')', spiega: metodoTit(q, c.o, c.V).slice(0, 6) };
 if (t === 'massa') return { tipo: t, e: 'titola', sotto: 'pbrx', c: c, testo: dati(c) + ': il punto finale arriva dopo <b>' + n3(c.V) + ' mL</b>. Quanti grammi di ' + B(q.sr) + ' c’erano nel campione? (M = ' + n3(M(q.sr), 4) + ' g/mol)', numero: S.nA * M(q.sr) / 1000, toll: 0.015, unita: 'g', etichetta: 'm(' + B(q.sr) + ')', spiega: metodoTit(q, c.o, c.V).filter(function (z, i) { return i !== 5; }) };
 /* dopo un certo volume: che cosa c'è ancora? */
 k = scegli(['prima', 'giusto', 'troppo'], r); c.o.Ca = tondo(c.o.Ca, 2); S = titola(q, 0, c.o); x = k === 'giusto' ? S.Vf : k === 'prima' ? S.Vf * (0.4 + 0.45 * r()) : S.Vf * (1.15 + 0.4 * r()); x = Math.round(x * 10) / 10; if (k === 'giusto') { c.o.Ca = x * c.o.Cb * q.eo / q.er / c.o.Va; c.o.Ca = tondo(c.o.Ca, 3); if (Math.abs(titola(q, 0, c.o).Vf - x) > 1e-9) return domanda(r, 'dopo'); } S = titola(q, x, c.o); a = B(q.ox[0]); b = B(q.rid[0]); c.V = x;
 return { tipo: 'dopo', e: 'titola', sotto: 'pbrx', c: c, testo: 'A ' + n3(c.o.Va) + ' mL di ' + B(q.sr) + ' ' + n3(c.o.Ca) + ' mol/L si aggiungono, in ambiente acido, <b>' + n3(x) + ' mL</b> di ' + B(q.so) + ' ' + n3(c.o.Cb) + ' mol/L. In soluzione:', giusta: k, opzioni: [['prima', 'c’è ancora ' + b + ', ' + a + ' è finito'], ['troppo', 'c’è ancora ' + a + ', ' + b + ' è finito'], ['giusto', 'sono finiti tutti e due: è il punto finale'], ['tutti', 'ci sono ancora tutti e due']],
  spiega: ['Elettroni che ' + b + ' può cedere: ' + n3(c.o.Ca) + ' · ' + n3(c.o.Va) + ' · ' + q.er + ' = <b>' + n3(S.eA) + ' mmol</b>.', 'Elettroni che ' + a + ' può acquistare: ' + n3(c.o.Cb) + ' · ' + n3(x) + ' · ' + q.eo + ' = <b>' + n3(S.eB) + ' mmol</b>.', k === 'giusto' ? 'Sono pari: è il punto finale.' : k === 'prima' ? 'Ne servono di più di quanti ' + a + ' può prenderne: resta ' + b + '.' : a + ' ne può prendere di più di quanti ce ne sono: resta ' + a + '.' ] };
}

/* ================================================================ parte con il DOM ================================================================ */
/* colori degli atomi e dei loro ioni: vicini a quelli veri, ma scelti in modo che due metalli insieme si distinguano */
var TINTE = { Au: '#f5c542', Hg: '#b4c0da', Ag: '#e8edf8', Cu: '#e07b39', Ni: '#a8c686', Fe: '#8b96ad', Zn: '#8fb0e6', Al: '#cdb8ec', Mg: '#9fe0bb', H2: '#f4f6ff' };
var LASTRA = { Au: '#e7b93a', Hg: '#c3cce0', Ag: '#dfe4ee', Cu: '#c96f3a', Ni: '#b8b49a', Fe: '#767f91', Zn: '#9aa7c0', Al: '#c4c9d4', Mg: '#b9c2bd' };
/* colore dell'acqua, con la trasparenza: rame azzurro, nichel verde, ferro(II) verde pallido, ferro(III) giallo, cromo(III) verde, permanganato viola, cromati gialli */
var ACQUA = { 'Cu^2+': [60, 150, 240, 0.5], 'Ni^2+': [90, 195, 125, 0.4], 'Fe^2+': [150, 210, 165, 0.28], 'Fe^3+': [236, 206, 110, 0.24], 'Cr^3+': [70, 160, 105, 0.55], 'MnO4^-': [176, 44, 190, 0.85], 'CrO4^2-': [245, 200, 50, 0.75], 'Cr2O7^2-': [245, 140, 40, 0.75] }, CHIARA = [120, 160, 230, 0.16];
function tra(a, b, f) { return a.map(function (v, i) { return v + (b[i] - v) * f; }); }
function mount(el, esito, dati) {
 var O = L.ogg, h = L.h, C0 = L.COL, S, G, cur = {}, geo = {}, INK = '#0a1024', SCURO = '#0b1020', CE = '#ffd93b', CG = C0.s, COX = '#7cc0ff', CRE = '#ff8f86', C1 = '#3ccf8e', CO = '#ff9a3c', CH = '#cdd7f6';
 var A0 = 0.115, XS = -0.2, ESCI = [4, 1, 7], ARRIVA = [5, 3, 2, 6, 8, 0], Z = null;
 var st = { e: 'metalli', P: coppia('Mg', 'HCl'), giu: false, u: 0, turno: 0, fino: 0, T: [], ced: 0, pre: 0, H2: 0, ritmo: 1, q: TIT[0], V: 0, o: {}, cop: false, fz: {}, getto: 0, bol: [], stima: 0.1 };
 var Bn = L.banco(el, { intro: 'In una redox qualcuno <b>cede</b> elettroni e qualcun altro li <b>prende</b>. Immergi un metallo e guarda se gli ioni riescono a strapparglieli, poi conta gli elettroni con una buretta.', modi: ['esplora', 'prevedi', 'sfida'], onModo: function (m) { modi(m); } });
 function fig(f) { return String(f).replace(/\^(\d*)([+-])$/, function (m, a, b) { return '^{' + a + (b === '+' ? '+' : '−') + '}'; }).replace(/([A-Za-z)])(\d+)/g, '$1_{$2}'); }
 function figE(E) { function l(x) { return x.map(function (t) { return (t[0] === 1 ? '' : t[0] + ' ') + fig(t[1]); }).join(' + '); } return l(E.r) + ' → ' + l(E.p); }
 function entra(t, w, a, min) { var d = a.d, b = {}, k; while (d > (min || 12) && S.largo(t, { d: d, p: a.p }) > w) d -= 0.5; for (k in a) b[k] = a[k]; b.d = d; return b; }
 function cari(f) { var m = /\^(\d*)([+-])$/.exec(f); return m ? (m[1] ? +m[1] : 1) * (m[2] === '+' ? 1 : -1) : 0; }
 function elem(f) { return f === 'H^+' ? 'H2' : f.replace(/\^.*$/, ''); }
 function colI(f) { return TINTE[elem(f)] || '#6f80b8'; }
 function finito() { return st.T.length > 0 && st.turno >= st.T.length && !Z.ev; }
 function disegna(S) { S.fondo(); if (st.e === 'metalli') figMet(S); else figTit(S); }

 /* ----- la lente: atomi, ioni ed elettroni in unità del raggio della lente ----- */
 function yR(j) { return (j - 4) * 2 * A0; }
 function sup(y) { var j = Math.round(y / (2 * A0) + 4), n = 0; [j - 1, j, j + 1].forEach(function (k) { if (Math.abs(yR(k) - y) < 1.5 * A0) n = Math.max(n, Z.strato[k] || 0); }); return XS + n * 2 * A0; }
 function rag(f) { return f === 'H^+' ? 0.075 : f === 'NO3^-' || f === 'SO4^2-' ? 0.12 : 0.105; }
 function caso(f, bordo) { var x, y, k = 0, r = rag(f); do { if (bordo) { var a = (Math.random() - 0.5) * 1.9; x = 1.06 * Math.cos(a); y = 1.06 * Math.sin(a); } else { x = XS + 0.16 + Math.random() * (0.96 - XS); y = (Math.random() - 0.5) * 1.8; } } while (++k < 90 && ((!bordo && Math.hypot(x, y) > 0.9 - r) || liberi().some(function (p) { return Math.hypot(p.x - x, p.y - y) < rag(p.f) + r + 0.015; }))); return { f: f, x: x, y: y, vx: bordo ? -0.4 * x : 0, vy: bordo ? -0.4 * y : 0, dentro: !bordo }; }
 function liberi() { return Z.ioni.concat(Z.spe, Z.usciti); }
 function daPrendere() { var n = 0; for (var i = st.turno; i < st.T.length; i++) if (st.T[i] === 'prende') n++; return n; }
 function azzera() {
  var P = st.P, i; st.T = turni(P, GIRO); st.turno = 0; st.fino = st.T.length; st.ced = st.pre = st.H2 = 0; Z = { ioni: [], spe: [], usciti: [], el: [], buco: [0, 0, 0, 0, 0, 0, 0, 0, 0], strato: [0, 0, 0, 0, 0, 0, 0, 0, 0], H: [], mol: [], ev: null, pausa: 0.2, nE: 0, nA: 0, croce: null, scala: 0 }; st.bol = [];
  for (i = 0; i < 6; i++) Z.ioni.push(caso(P.s.ione)); for (i = 0; i < 5; i++) Z.spe.push(caso(P.s.an));
 }
 function moto(dt) {
  var A = liberi(), i, j; A.forEach(function (p) {
   p.vx += -3 * p.vx * dt + (Math.random() - 0.5) * 3.4 * Math.sqrt(dt); p.vy += -3 * p.vy * dt + (Math.random() - 0.5) * 3.4 * Math.sqrt(dt); if (p.via) { p.vx += 1.6 * dt; } p.x += p.vx * dt; p.y += p.vy * dt; var r = rag(p.f), d = Math.hypot(p.x, p.y), m = 0.955 - r; if (d < m) p.dentro = true;
   if (d > m && p.dentro && !p.via) { p.x *= m / d; p.y *= m / d; var k = (p.vx * p.x + p.vy * p.y) / (m * m); if (k > 0) { p.vx -= 2 * k * p.x; p.vy -= 2 * k * p.y; } } var s = sup(p.y) + r + 0.02; if (p.x < s) { p.x = s; p.vx = Math.abs(p.vx); }
  });
  for (i = 0; i < A.length; i++) for (j = i + 1; j < A.length; j++) { var a = A[i], b = A[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, m = rag(a.f) + rag(b.f) + 0.01; if (d < m) { var q = (m - d) / d / 2; a.x -= dx * q; a.y -= dy * q; b.x += dx * q; b.y += dy * q; } }
  Z.usciti = Z.usciti.filter(function (p) { return Math.hypot(p.x, p.y) < 1.16; }); Z.mol = Z.mol.filter(function (p) { p.t += dt; p.x += (p.x < 0.1 ? 0.25 : 0) * dt; p.y -= (0.25 + 0.5 * Math.min(1, p.t)) * dt; return Math.hypot(p.x, p.y) < 1.15; });
  /* gli elettroni aspettano nella lamina, vicino al posto dove arriverà il prossimo ione */
  var y0 = yR(ARRIVA[Z.nA % ARRIVA.length]); Z.el.forEach(function (e, k) { if (e.va) return; var tx = XS - 0.055, ty = y0 + (k - (Z.el.length - 1) / 2) * 0.12, q = 1 - Math.exp(-7 * dt); e.x += (tx - e.x) * q; e.y += (ty - e.y) * q; });
 }
 function vicino(y) { var m = null, d0 = 9; Z.ioni.forEach(function (p) { var d = Math.hypot(p.x - XS, p.y - y); if (p.dentro && d < d0) { d0 = d; m = p; } }); return m || Z.ioni[0]; }
 function evento(dt) {
  var P = st.P, E = Z.ev, k, u, w; dt *= st.ritmo; if (Z.croce) { Z.croce.t += dt; if (Z.croce.t > 0.9) Z.croce = null; }
  if (!E) {
   Z.pausa -= dt; if (Z.pausa > 0) return; if (P.succede && st.turno >= st.fino) return;
   if (P.succede && st.T[st.turno] === 'esce') { k = ESCI[Z.nE % ESCI.length]; E = Z.ev = { t: 0, tipo: 'esce', x: XS - A0 - Z.buco[k] * 2 * A0, y: yR(k) }; Z.buco[k]++; Z.nE++; for (w = 0; w < P.m.n; w++) Z.el.push({ x: E.x + 0.03, y: E.y + (w - (P.m.n - 1) / 2) * 0.1 }); st.ced += P.m.n; letture(); }
   else { k = P.succede ? ARRIVA[Z.nA % ARRIVA.length] : 1 + Math.floor(Math.random() * 7); w = vicino(yR(k)); if (!w) return; Z.ioni.splice(Z.ioni.indexOf(w), 1); E = Z.ev = { t: 0, tipo: P.succede ? 'prende' : 'prova', p: w, j: k, x0: w.x, y0: w.y, fase: 0 }; }
   return;
  }
  E.t += dt;
  if (E.tipo === 'esce') { u = Math.min(1, E.t / 0.45); E.xx = E.x + (XS + 0.3 - E.x) * u * u * (3 - 2 * u); if (u === 1) { Z.usciti.push({ f: P.m.ione, x: E.xx, y: E.y, vx: 0.25, vy: 0, dentro: true }); var N = Z.usciti.filter(function (p) { return !p.via; }); if (N.length > 4) N[0].via = true; chiudi(0.05); } return; }
  var r = P.H ? 0.075 : A0, tx = XS + r + Z.strato[E.j] * 2 * A0, ty = yR(E.j) + (P.H && Z.H.length && E.tipo === 'prende' ? 0 : 0);
  if (E.fase === 0) { u = Math.min(1, E.t / (E.tipo === 'prova' ? 0.7 : 0.38)); w = u * u * (3 - 2 * u); E.p.x = E.x0 + (tx - E.x0) * w; E.p.y = E.y0 + (ty - E.y0) * w; if (u === 1) { E.fase = 1; E.t = 0; if (E.tipo === 'prova') { Z.croce = { x: tx + 0.16, y: ty - 0.02, t: 0 }; E.p.vx = 0.9; E.p.vy = 0; Z.ioni.push(E.p); chiudi(1.5); return; } E.el = Z.el.slice().sort(function (a, b) { return Math.abs(a.y - ty) - Math.abs(b.y - ty); }).slice(0, P.k); E.el.forEach(function (e) { e.va = true; e.x0 = e.x; e.y0 = e.y; }); } return; }
  u = Math.min(1, E.t / 0.28); E.el.forEach(function (e, i) { e.x = e.x0 + (tx - e.x0) * u; e.y = e.y0 + (ty - e.y0) * u + Math.sin(Math.PI * u) * (i ? 0.06 : -0.06); }); if (u < 1) return;
  Z.el = Z.el.filter(function (e) { return E.el.indexOf(e) < 0; }); st.pre += P.k; Z.nA++; if (P.H) { Z.H.push({ x: tx, y: ty }); if (Z.H.length === 2) { Z.mol.push({ x: (Z.H[0].x + Z.H[1].x) / 2 + 0.05, y: (Z.H[0].y + Z.H[1].y) / 2, t: 0 }); Z.H = []; st.H2++; } } else Z.strato[E.j]++;
  chiudi(0.04); if (daPrendere() > Z.ioni.length && Z.ioni.length < 6) Z.ioni.push(caso(P.s.ione, true));
 }
 function chiudi(p) { Z.ev = null; Z.pausa = p; if (st.P.succede) st.turno++; letture(); if (st.P.succede && st.turno >= st.fino) { if (st.turno >= st.T.length) setTimeout(function () { aggiorna(); }, 0); } }
 function atomo(X, Y, R, f, testo) { O.sfera(S.x, X, Y, R, colI(f)); if (testo) S.scrivi(testo, X, Y + 0.5, { a: 'center', b: 'middle', d: 12, p: 700, c: INK }); }
 function ione(X, Y, R, f) { var x = S.x; O.sfera(x, X, Y, R, colI(f)); x.save(); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 1.4; x.beginPath(); x.arc(X, Y, R, 0, 7); x.stroke(); x.restore(); O.segno(S, X, Y, R * 0.95, cari(f), INK); }
 function elettr(X, Y, R) { O.sfera(S.x, X, Y, R, CE); O.segno(S, X, Y, R, -1, INK); }
 function dentroLente(q) {
  var x = S.x, R = q[2], P = st.P, m = P.m.m; function X(u) { return q[0] + u * R; } function Y(v) { return q[1] + v * R; }
  x.save(); x.fillStyle = 'rgba(190,200,225,.13)'; x.fillRect(q[0] - R, q[1] - R, R * (1 + XS), 2 * R); x.restore();
  for (var j = 0; j < 9; j++) for (var i = 3; i >= Z.buco[j]; i--) atomo(X(XS - A0 - i * 2 * A0), Y(yR(j)), A0 * R, P.m.ione, i === Z.buco[j] || i === Z.buco[j] + 1 ? m : '');
  for (j = 0; j < 9; j++) for (i = 0; i < Z.strato[j]; i++) atomo(X(XS + A0 + i * 2 * A0), Y(yR(j)), A0 * R, P.s.ione, P.dep);
  Z.spe.forEach(function (p) { ione(X(p.x), Y(p.y), rag(p.f) * R, p.f); }); Z.usciti.forEach(function (p) { ione(X(p.x), Y(p.y), rag(p.f) * R, p.f); }); Z.ioni.forEach(function (p) { ione(X(p.x), Y(p.y), rag(p.f) * R, p.f); });
  Z.H.forEach(function (p) { O.sfera(x, X(p.x), Y(p.y), 0.075 * R, TINTE.H2); S.scrivi('H', X(p.x), Y(p.y) + 0.5, { a: 'center', b: 'middle', d: 12, p: 700, c: INK }); }); Z.mol.forEach(function (p) { [-1, 1].forEach(function (k) { O.sfera(x, X(p.x + k * 0.052), Y(p.y), 0.078 * R, TINTE.H2); }); });
  var E = Z.ev; if (E && E.tipo === 'esce') ione(X(E.xx || E.x), Y(E.y), A0 * R, P.m.ione); if (E && E.p) ione(X(E.p.x), Y(E.p.y), rag(E.p.f) * R, E.p.f); Z.el.forEach(function (e) { elettr(X(e.x), Y(e.y), Math.max(5.5, 0.052 * R)); });
  if (Z.croce) { var a = Math.min(1, 2 * (0.9 - Z.croce.t)); x.save(); x.globalAlpha = a; S.scrivi('no', X(Z.croce.x + 0.1), Y(Z.croce.y), { a: 'center', b: 'middle', d: 15, p: 700, c: CO, o: SCURO, w: 5 }); x.restore(); }
 }

 /* ----- becher, lente e scala ----- */
 function acqua(P, f) { var a = ACQUA[P.s.ione] || CHIARA, b = P.succede ? ACQUA[P.m.ione] || CHIARA : a; return tra(a, b, f); }
 function geoMet() { return S.stretta ? { b: [12, 100, 178, 134], sx: 101, sw: 36, sl: 112, y1: 112, lift: 78, q: [110, 356, 98], s: { x: 284, y: 38, w: 132, d: 38 }, eq: [210, 20, 400], co: [238, 84] } : { b: [20, 180, 226, 222], sx: 133, sw: 46, sl: 184, y1: 200, lift: 152, q: [424, 242, 130], s: { x: 590, y: 12, w: 220, d: 36.5 }, eq: [424, 36, 326], co: [424, 66] }; }
 function forma() { var f = GIRO ? st.pre / GIRO : 0; return P0().H || !st.P.succede ? { via: st.P.succede ? 9 * f : 0, dep: 0 } : { via: 7 * f, dep: 9 * f }; } function P0() { return st.P; }
 function figMet(S) {
  var l = !S.stretta, x = S.x, P = st.P, f = st.pre / GIRO, Q = geo = geoMet(), t = acqua(P, f), Hg = P.m.m === 'Hg' && !st.cela, b = O.becher(S, { x: Q.b[0], y: Q.b[1], w: Q.b[2], h: Q.b[3], f: 0.72, col: t.slice(0, 3).map(Math.round), alfa: t[3], t: S.t }), F = forma(), alto = Q.y1 - (1 - st.u) * Q.lift, w = Q.sw - F.via, yb;
  var rosso = P.succede ? COX : CH; Q.liv = b.y0;
  if (Hg) { var yg = b.y0 - (l ? 46 : 30) + ((b.y1 - (l ? 13 : 10)) - (b.y0 - (l ? 46 : 30))) * st.u, rg = l ? 22 : 16; x.save(); x.fillStyle = O.lin(x, 0, yg - rg, 0, yg + rg * 0.6, [[0, '#f6f8ff'], [0.4, LASTRA.Hg], [1, '#5f6a86']]); x.beginPath(); x.ellipse(Q.sx, yg, rg * (1 + 0.35 * st.u), rg * (1 - 0.4 * st.u), 0, 0, 7); x.fill(); x.restore(); Q.top = yg; if (st.u < 0.5) S.scrivi('Hg', Q.sx, yg + 1, { a: 'center', b: 'middle', d: 14, p: 700, c: INK }); }
  else {
   var c = st.cela ? '#8f99b3' : LASTRA[P.m.m]; yb = alto + Q.sl; Q.top = alto; x.save(); x.fillStyle = O.lin(x, Q.sx - Q.sw / 2, 0, Q.sx + Q.sw / 2, 0, [[0, O.chiaro(c, 0.35)], [0.4, c], [1, O.scuro(c, 0.38)]]); S.tondo(Q.sx - Q.sw / 2, alto, Q.sw, Math.max(8, Math.min(Q.sl, b.y0 - alto + 6)), 5); x.fill(); if (yb > b.y0) { S.tondo(Q.sx - w / 2, Math.max(alto, b.y0), w, yb - Math.max(alto, b.y0), 5); x.fill(); } x.restore();
   if (yb > b.y0 + 4) { var y0 = Math.max(alto, b.y0); x.save(); x.fillStyle = O.rgba(t.slice(0, 3).map(Math.round), t[3] * 0.6); x.fillRect(Q.sx - w / 2, y0, w, yb - y0); x.restore();
    /* il metallo che si deposita: una crosta di granelli sui bordi immersi */
    if (F.dep > 0.2) { x.save(); x.fillStyle = P.dep === 'Ag' ? '#aab1c4' : P.dep === 'Cu' ? '#b5562a' : O.scuro(LASTRA[P.dep], 0.15); var n = l ? 13 : 9; for (var i = 0; i < n; i++) [-1, 1].forEach(function (k) { var yy = y0 + 8 + (yb - y0 - 14) * i / (n - 1), rr = F.dep * (l ? 0.8 : 0.6) * (0.75 + 0.45 * Math.abs(Math.sin(i * 2.3 + k))); x.beginPath(); x.arc(Q.sx + k * (w / 2 + rr * 0.35), yy, Math.max(1.5, rr), 0, 7); x.fill(); }); x.restore(); } }
   S.scrivi(st.cela ? '?' : P.m.m, Q.sx, alto + (l ? 56 : 48), { a: 'center', d: l ? 17 : 15, p: 700, c: INK });
  }
  st.bol.forEach(function (o) { x.save(); x.strokeStyle = 'rgba(232,240,255,.85)'; x.lineWidth = 1.4; x.beginPath(); x.arc(o.x, o.y, o.r, 0, 7); x.stroke(); x.restore(); });
  if (l) S.scrivi(fig(P.s.f) + ' 1 mol/L', Q.b[0] + Q.b[2] / 2, Q.b[1] + Q.b[3] + 22, { a: 'center', d: 15, p: 600, c: CH }); else { S.scrivi(fig(P.s.f), Q.b[0] + Q.b[2] + 6, Q.b[1] + Q.b[3] - 20, { d: 13.5, p: 600, c: CH }); S.scrivi('1 mol/L', Q.b[0] + Q.b[2] + 6, Q.b[1] + Q.b[3] - 3, { d: 13, p: 500, c: CH }); }
  if (!l && Hg === false && st.u < 0.02 && !st.cop) S.scrivi('↓', Q.sx + 34, alto + 30, { a: 'center', d: 20, p: 700, c: CG });
  /* lente */
  var ly = Hg ? Q.top - 6 : Math.min(b.y1 - 20, b.y0 + (b.y1 - b.y0) * 0.5); if (st.u > 0.98 && !st.cop) O.lente(S, Q.q, Q.sx + (Hg ? 0 : w / 2), ly, t.slice(0, 3).map(Math.round), function () { dentroLente(Q.q); }); else { x.save(); x.strokeStyle = 'rgba(207,218,255,.35)'; x.lineWidth = 2; x.setLineDash([6, 6]); x.beginPath(); x.arc(Q.q[0], Q.q[1], Q.q[2], 0, 7); x.stroke(); x.restore(); S.paragrafo(st.cop ? 'Rispondi: poi la lamina entra nella soluzione.' : Hg ? 'Trascina la goccia nel liquido, o premi "Immergi".' : 'Trascina la lamina nel liquido, o premi "Immergi".', Q.q[0], Q.q[1] - 14, Q.q[2] * 1.6, { a: 'center', d: l ? 16 : 14, p: 600, c: CH }); }
  /* equazione e conto degli elettroni */
  if (!st.cop && st.u > 0.98) {
   if (P.succede) { var te = figE(P); S.scrivi(te, Q.eq[0], Q.eq[1], entra(te, Q.eq[2], { a: 'center', d: l ? 21 : 16, p: 700, c: C1 }));
    if (l) { var a = 'ceduti ' + st.ced + ' e^{−}', d = 'acquistati ' + st.pre + ' e^{−}', wa = S.largo(a, { d: 15, p: 600 }), wd = S.largo(d, { d: 15, p: 600 }), xa = Q.co[0] - (wa + wd + 28) / 2; S.scrivi(a, xa, Q.co[1], { d: 15, p: 600, c: COX }); S.scrivi(d, xa + wa + 28, Q.co[1], { d: 15, p: 600, c: CRE }); }
    else [['ceduti', st.ced + ' e^{−}', COX], ['acquistati', st.pre + ' e^{−}', CRE]].forEach(function (k, i) { S.scrivi(k[0], Q.co[0], Q.co[1] + i * 48, { a: 'center', d: 13, p: 600, c: k[2] }); S.scrivi(k[1], Q.co[0], Q.co[1] + 19 + i * 48, { a: 'center', d: 16, p: 700, c: k[2] }); }); }
   else S.scrivi(P.stesso ? 'Alla fine non cambia niente' : 'Non succede niente', Q.eq[0], Q.eq[1], { a: 'center', d: l ? 21 : 16, p: 700, c: CO });
   legenda(Q, l);
  }
  scala(S, Q.s, l);
 }
 function legenda(Q, l) { var P = st.P, V = [[P.m.ione, 0, P.m.m]]; if (P.succede) V.push([P.m.ione, 1]); V.push([P.s.ione, 1]); if (P.succede && !P.H) V.push([P.s.ione, 0, P.dep]); V.push([P.s.an, 1]); var W = V.map(function (v) { return 22 + S.largo(v[2] || fig(v[0]), { d: 13, p: 600 }); }), tot = W.reduce(function (a, b) { return a + b; }, 0) + 12 * (V.length - 1), X = l ? Q.q[0] - tot / 2 : Math.max(8, Q.q[0] - tot / 2), Y = l ? 402 : 474; V.forEach(function (v, i) { if (v[1]) ione(X + 8, Y - 4, 7.5, v[0]); else O.sfera(S.x, X + 8, Y - 4, 7.5, colI(v[0])); S.scrivi(v[2] || fig(v[0]), X + 20, Y + 1, { d: 13, p: 600, c: CH }); X += W[i] + 12; }); if (l && finito()) S.scrivi('ioni ' + fig(P.s.ione) + ' finiti: la reazione si ferma', Q.q[0], Y + 25, { a: 'center', d: 14, p: 600, c: CG }); }
 /* scala dei potenziali come nella slide 20, p. 26: in alto chi prende elettroni più volentieri; a sinistra gli ioni, a destra i metalli */
 function rigaS(i, s) { return s.y + 46 + i * s.d; }
 function colonne(s, l) { return l ? { i: [s.x + 4, 58], m: [s.x + 112, 46], e: s.x + s.w } : { i: [s.x, 38], m: [s.x + 62, 30], e: s.x + s.w }; }
 function scala(S, s, l) {
  var x = S.x, K2 = colonne(s, l), P = st.P, h2 = s.d - (l ? 8 : 9), k; if (st.cop) { x.save(); x.fillStyle = 'rgba(159,180,255,.07)'; x.strokeStyle = 'rgba(159,180,255,.35)'; x.lineWidth = 1.5; S.tondo(s.x, s.y + 6, s.w, 46 + 10 * s.d - 10, 12); x.fill(); x.stroke(); x.restore(); S.scrivi('?', s.x + s.w / 2, s.y + 190, { a: 'center', d: 58, p: 700, c: C0.mu }); S.paragrafo('scala dei potenziali coperta', s.x + s.w / 2, s.y + 228, s.w - 20, { a: 'center', d: 14, p: 600, c: C0.mu }); return; }
  S.scrivi(l ? 'prendono e^{−}' : 'prende', K2.i[0] + K2.i[1] / 2, s.y + 12, { a: 'center', d: 12.5, p: 600, c: CRE }); S.scrivi(l ? 'cedono e^{−}' : 'cede', K2.m[0] + K2.m[1] / 2, s.y + 12, { a: 'center', d: 12.5, p: 600, c: COX }); S.scrivi(l ? 'E° (V)' : 'E°', K2.e, s.y + 12, { a: 'right', d: 12.5, p: 600, c: C0.mu });
  var yi, ym; SCALA.forEach(function (z, i) {
   var y = rigaS(i, s), sceltaI = z.ione === P.s.ione, sceltaM = z.m === P.m.m, qui = permesse(P.m.m).some(function (w) { return w.ione === z.ione; }); if (sceltaI) yi = y; if (sceltaM) ym = y;
   if (z.m === 'H2') { x.save(); x.fillStyle = 'rgba(255,217,59,.07)'; x.fillRect(s.x, y - h2 / 2 - 2, s.w, h2 + 4); x.restore(); }
   [[K2.i, sceltaI, CRE, qui, fig(z.ione)], [K2.m, sceltaM, COX, z.m !== 'H2', fig(z.m)]].forEach(function (c) { x.save(); x.fillStyle = c[1] ? O.rgba(O.parti(c[2]), 0.24) : c[3] ? 'rgba(159,180,255,.12)' : 'rgba(0,0,0,0)'; x.strokeStyle = c[1] ? c[2] : c[3] ? 'rgba(159,180,255,.4)' : 'rgba(0,0,0,0)'; x.lineWidth = c[1] ? 2.4 : 1.2; S.tondo(c[0][0], y - h2 / 2, c[0][1], h2, 7); x.fill(); x.stroke(); x.restore(); S.scrivi(c[4], c[0][0] + c[0][1] / 2, y + 5, { a: 'center', d: l ? 15 : 13, p: c[3] || c[1] ? 700 : 500, c: c[1] ? '#fff' : c[3] ? C0.tx : '#95a3cf' }); });
   S.scrivi(volt(z.E).replace(' V', ''), K2.e, y + 5, { a: 'right', d: l ? 14 : 12.5, p: sceltaI || sceltaM ? 700 : 500, c: sceltaI || sceltaM ? C0.tx : CH });
  });
  /* gli elettroni vanno dal metallo allo ione solo se lo ione sta più in alto */
  if (P.stesso || st.u < 0.98) return; var x1 = K2.m[0] - 2, x2 = K2.i[0] + K2.i[1] + 4, si = P.succede, col = si ? CE : CO, dx = x2 - x1, dy = yi - ym, n = Math.hypot(dx, dy); x.save(); x.strokeStyle = col; x.lineWidth = 2.6; if (!si) x.setLineDash([5, 5]); x.beginPath(); x.moveTo(x1, ym); x.lineTo(x2 - dx / n * (si ? 7 : 0), yi - dy / n * (si ? 7 : 0)); x.stroke(); x.setLineDash([]); if (si) { x.fillStyle = col; x.beginPath(); x.moveTo(x2, yi); x.lineTo(x2 - dx / n * 11 - dy / n * 5, yi - dy / n * 11 + dx / n * 5); x.lineTo(x2 - dx / n * 11 + dy / n * 5, yi - dy / n * 11 - dx / n * 5); x.closePath(); x.fill(); } x.restore();
  if (si) { if (st.u > 0.98 && !finito()) for (k = 0; k < 3; k++) { var u = (Z.scala + k / 3) % 1; elettr(x1 + dx * 0.9 * u, ym + dy * 0.9 * u, l ? 7 : 6); } } else S.scrivi('no', (x1 + x2) / 2, (ym + yi) / 2 + 5, { a: 'center', d: 14, p: 700, c: CO, o: SCURO, w: 6 });
 }

 /* ----- buretta ----- */
 function T0() { return titola(st.q, st.V, st.o); }
 function nomeS(f) { return st.ignota && f === 'Ca' ? '?' : ''; }
 function tinta() { var q = st.q, T = T0(), f = T.eA ? T.e / T.eA : 0, a = ACQUA[q.rid[0]] || CHIARA, b = CHIARA; q.R.p.forEach(function (t) { if (ACQUA[t[1]] && b !== ACQUA['Cr^3+']) b = ACQUA[t[1]]; }); var c = tra(a, b, f); if (T.restaB > 1e-9) { var v = ACQUA[q.ox[0]], k = q.ox[0] === 'MnO4^-' ? 1.4e-4 : 2.5e-3, g2 = 0.28 + 0.72 * (1 - Math.exp(-T.cB / k)); c = tra(c, v, g2); } return c; }
 function geoTit() { return S.stretta ? { bx: 62, by: 26, bw: 26, bh: 214, tip: 270, f: [62, 286, 112, 128], x0: 142, x1: 412, yb: 66, dy: 66, yp: 262, disp: null } : { bx: 134, by: 22, bw: 28, bh: 222, tip: 274, f: [134, 288, 200, 126], x0: 300, x1: 806, yb: 74, dy: 58, yp: 250, disp: [14, 20, 92, 36] }; }
 function beuta(x, cx, y, w, hh) { var nw = Math.max(34, w * 0.24), c = hh * 0.3; x.beginPath(); x.moveTo(cx - nw / 2, y); x.lineTo(cx - nw / 2, y + c); x.lineTo(cx - w / 2 + 4, y + hh - 14); x.quadraticCurveTo(cx - w / 2, y + hh, cx - w / 2 + 16, y + hh); x.lineTo(cx + w / 2 - 16, y + hh); x.quadraticCurveTo(cx + w / 2, y + hh, cx + w / 2 - 4, y + hh - 14); x.lineTo(cx + nw / 2, y + c); x.lineTo(cx + nw / 2, y); }
 function figTit(S) {
  var l = !S.stretta, x = S.x, q = st.q, T = T0(), Q = geo = geoTit(), px = (Q.bh - 14) / BUR, yl = Q.by + 8 + st.V * px, cb = ACQUA[q.ox[0]], ct = tinta(), i, yF, F = Q.f, wF; Q.px = px; Q.yl = yl;
  /* buretta con la scala */
  x.save(); x.fillStyle = 'rgba(200,215,255,.1)'; S.tondo(Q.bx - Q.bw / 2, Q.by, Q.bw, Q.bh, 5); x.fill(); x.fillStyle = O.rgba(cb.slice(0, 3), 0.88); if (st.V < BUR) x.fillRect(Q.bx - Q.bw / 2 + 2, yl, Q.bw - 4, Q.by + Q.bh - yl - 2); x.fillRect(Q.bx - 3.5, Q.by + Q.bh, 7, Q.tip - Q.by - Q.bh); x.strokeStyle = 'rgba(210,222,255,.85)'; x.lineWidth = 2; S.tondo(Q.bx - Q.bw / 2, Q.by, Q.bw, Q.bh, 5); x.stroke(); x.beginPath(); x.moveTo(Q.bx - 4, Q.by + Q.bh); x.lineTo(Q.bx - 3, Q.tip); x.lineTo(Q.bx + 3, Q.tip); x.lineTo(Q.bx + 4, Q.by + Q.bh); x.stroke(); x.fillStyle = '#c9d4f5'; S.tondo(Q.bx - 17, Q.by + Q.bh + 9, 34, 9, 4); x.fill(); x.restore();
  for (i = 0; i <= BUR; i += 2) { var y = Q.by + 8 + i * px, g10 = i % 10 === 0; S.riga(Q.bx + Q.bw / 2 - (g10 ? 13 : 7), y, Q.bx + Q.bw / 2 - 2, y, 'rgba(235,240,255,.9)', g10 ? 1.8 : 1); if (g10) S.scrivi(String(i), Q.bx + Q.bw / 2 + 6, y + 4.5, { d: 12.5, c: CH }); }
  x.save(); x.fillStyle = CG; x.beginPath(); x.moveTo(Q.bx - Q.bw / 2 - 2, yl); x.lineTo(Q.bx - Q.bw / 2 - 12, yl - 6); x.lineTo(Q.bx - Q.bw / 2 - 12, yl + 6); x.closePath(); x.fill(); x.restore();
  if (Q.disp) { O.display(S, Q.disp[0], Q.disp[1], Q.disp[2], Q.disp[3], L.dec(st.V, 2), 'mL'); S.scrivi(fig(q.so), Q.disp[0], Q.disp[1] + 60, { d: 14, p: 700, c: C0.tx }); S.scrivi(n3(T.Cb) + ' mol/L', Q.disp[0], Q.disp[1] + 79, { d: 13, c: CH }); } else S.scrivi(L.dec(st.V, 2) + ' mL', Q.bx, 17, { a: 'center', d: 15, p: 700, c: CG });
  /* beuta */
  yF = F[1] + F[3] * (0.62 - 0.3 * st.V / BUR); x.save(); beuta(x, F[0], F[1], F[2], F[3]); x.closePath(); x.clip(); x.fillStyle = O.rgba(ct.slice(0, 3).map(Math.round), Math.min(0.92, ct[3])); x.fillRect(F[0] - F[2] / 2, yF, F[2], F[1] + F[3] - yF); if (st.nube > 0.02) { var gr = x.createRadialGradient(F[0], yF + 12, 2, F[0], yF + 12, 34); gr.addColorStop(0, O.rgba(cb.slice(0, 3), 0.85 * st.nube)); gr.addColorStop(1, O.rgba(cb.slice(0, 3), 0)); x.fillStyle = gr; x.fillRect(F[0] - 40, yF, 80, 50); } x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(F[0] - F[2] / 2, yF, F[2], 2); st.bol.forEach(function (o) { x.strokeStyle = 'rgba(240,246,255,.85)'; x.lineWidth = 1.3; x.beginPath(); x.arc(F[0] + o.x * F[2] * 0.36, F[1] + F[3] - 6 - o.y * (F[1] + F[3] - 8 - yF), o.r, 0, 7); x.stroke(); }); x.restore(); x.save(); x.strokeStyle = 'rgba(210,222,255,.85)'; x.lineWidth = 2.4; beuta(x, F[0], F[1], F[2], F[3]); x.stroke(); x.restore();
  if (st.getto > 0) O.getto(S, Q.bx, Q.tip, yF, cb.slice(0, 3)); var sotto = n3(T.Va) + ' mL di ' + fig(q.sr); S.scrivi(sotto, l ? F[0] : 8, F[1] + F[3] + 18, { a: l ? 'center' : 'left', d: l ? 14 : 13, p: 600, c: CH });
  if (st.cop) { S.paragrafo('Conta gli elettroni: quelli che ' + fig(q.ox[0]) + ' può prendere e quelli che ' + fig(q.rid[0]) + ' può cedere.', (Q.x0 + Q.x1) / 2, l ? 190 : 170, (Q.x1 - Q.x0) * 0.86, { a: 'center', d: l ? 18 : 15, p: 600, c: CH }); return; }
  /* elettroni: quelli che il riducente può cedere e quelli che l'ossidante può prendere */
  var w = Q.x1 - Q.x0 - (l ? 66 : 50), mx = Math.max(T.eA * 1.3, T.eB * 1.02), nn = st.ignota; if (nn) mx = Math.max(5, T.eB * 1.3); S.scrivi('Elettroni (mmol)', Q.x0, Q.yb - 44, { d: 14, p: 700, c: C0.mu });
  [[fig(q.rid[0]) + ' ne può cedere', T.eA, COX, nn], [fig(q.ox[0]) + ' ne può prendere', T.eB, CRE, false]].forEach(function (k, i) { var y = Q.yb + i * Q.dy, L1 = k[1] / mx * w, p = T.e / mx * w; S.scrivi(k[0], Q.x0, y - 8, { d: l ? 14.5 : 13.5, p: 600, c: k[2] }); x.save(); x.fillStyle = 'rgba(159,180,255,.1)'; S.tondo(Q.x0, y, w, 20, 5); x.fill(); if (!k[3]) { if (L1 > 0.5) { x.fillStyle = O.rgba(O.parti(k[2]), 0.32); S.tondo(Q.x0, y, Math.max(3, L1), 20, 5); x.fill(); } if (p > 0.5) { x.fillStyle = k[2]; S.tondo(Q.x0, y, Math.max(3, p), 20, 5); x.fill(); } if (i && T.eB > T.eA + 1e-9) { x.fillStyle = O.rgba(cb.slice(0, 3), 1); x.fillRect(Q.x0 + p + 2, y, Math.max(3, L1 - p - 2), 20); } } x.restore(); S.scrivi(k[3] ? '?' : n3(k[1]), Q.x1, y + 15, { a: 'right', d: l ? 16 : 14, p: 700, c: C0.tx }); });
  if (!nn) S.riga(Q.x0 + T.eA / mx * w, Q.yb - 4, Q.x0 + T.eA / mx * w, Q.yb + Q.dy + 26, '#fff', 1.6, [4, 4]);
  var ms = nn ? (T.restaB > 1e-9 ? ['il colore resta: ' + fig(q.rid[0]) + ' è finito', CO] : ['il colore sparisce: ' + fig(q.rid[0]) + ' c’è ancora', CH]) : T.eB > T.eA * (1 + 1e-6) ? [fig(q.ox[0]) + ' in più: ' + n3(T.restaB, 2) + ' mmol, il colore resta', CO] : T.fine ? ['pari: è il punto finale', C1] : ['mancano ' + n3(T.eA - T.eB) + ' mmol di elettroni', CH]; S.scrivi(ms[0], l ? Q.x0 : (Q.x0 + Q.x1) / 2, Q.yb + Q.dy + (l ? 44 : 42), entra(ms[0], Q.x1 - Q.x0, { a: l ? 'left' : 'center', d: l ? 16 : 14, p: 700, c: ms[1] }));
  pacchetto(Q, l);
 }
 /* quante particelle reagiscono insieme, con gli elettroni che passano */
 function pacchetto(Q, l) {
  var q = st.q, x = S.x, n = q.co * q.eo, y1 = Q.yp + (l ? 46 : 42), y2 = Q.yp + (l ? 122 : 124), W = Q.x1 - Q.x0, r = l ? 13.5 : 10, passo; x.save(); x.strokeStyle = 'rgba(159,180,255,.25)'; x.lineWidth = 1; x.beginPath(); x.moveTo(Q.x0, Q.yp - 14); x.lineTo(Q.x1, Q.yp - 14); x.stroke(); x.restore();
  var te = (l ? 'Insieme: ' : '') + (q.co > 1 ? q.co + ' ' : '1 ') + fig(q.ox[0]) + ' e ' + (q.cr > 1 ? q.cr + ' ' : '1 ') + fig(q.rid[0]) + ', ' + n + ' e^{−}'; S.scrivi(te, Q.x0, Q.yp + 6, entra(te, W, { d: l ? 15 : 13.5, p: 600, c: C0.tx }));
  function gruppo(f, k, y, giu) { var m = g.ChiMol.misura(f); passo = W / Math.max(k, 1); passo = Math.min(passo, l ? 124 : 92); var X0 = Q.x0 + W / 2 - passo * (k - 1) / 2, c = n / k, rr = Math.min(r, passo * 0.45 / m[0]), alt = (/^[A-Z][a-z]?\^/.test(f) ? r * 1.15 : m[1] * rr) + (l ? 9 : 7.5); for (var i = 0; i < k; i++) { var X = X0 + i * passo; if (/^[A-Z][a-z]?\^/.test(f)) { ione(X, y, r * 1.15, f); } else g.ChiMol.unita(S, f, X, y, rr, 0); for (var j = 0; j < c; j++) { var dd = Math.min(l ? 15 : 12.5, passo / c), ex = X + (j - (c - 1) / 2) * dd, ey = y + (giu ? 1 : -1) * alt; if (giu) { x.save(); x.strokeStyle = 'rgba(255,217,59,.85)'; x.setLineDash([2.5, 2.5]); x.lineWidth = 1.3; x.beginPath(); x.arc(ex, ey, l ? 6 : 5, 0, 7); x.stroke(); x.restore(); } else elettr(ex, ey, l ? 6 : 5); } } }
  gruppo(q.ox[0], q.co, y1, true); gruppo(q.rid[0], q.cr, y2 + (l ? 22 : 18), false);
 }

 S = L.scena({ nome: 'Chi cede elettroni e chi li prende', file: 'elettroni', larga: [820, 444], stretta: [420, 484], animata: true, riserva: 78, quota: 0.52, disegna: disegna,
  descrivi: function () {
   if (st.cop) return 'Figura coperta: prima rispondi.'; var P = st.P, T; if (st.e === 'metalli') return (P.m.m === 'Hg' ? 'Goccia di mercurio' : 'Lamina di ' + P.m.nome) + (st.u > 0.9 ? ' immersa in ' : ' sopra ') + B(P.s.f) + '. ' + (st.u < 0.9 ? 'Non è ancora immersa.' : perche(P) + (P.succede ? ' Elettroni ceduti ' + st.ced + ', acquistati ' + st.pre + '. ' + scrivi(P) + '.' : ''));
   T = T0(); return 'Buretta con ' + B(st.q.so) + ': aggiunti ' + L.dec(st.V, 2) + ' millilitri. ' + (st.ignota ? (T.restaB > 1e-9 ? 'Il colore resta.' : 'Il colore sparisce.') : 'Elettroni che ' + B(st.q.rid[0]) + ' può cedere ' + n3(T.eA) + ' millimoli, che ' + B(st.q.ox[0]) + ' può prendere ' + n3(T.eB) + '. ' + (T.eB > T.eA * (1 + 1e-6) ? 'Il colore resta.' : T.fine ? 'Punto finale.' : 'Il punto finale non è ancora arrivato.'));
  },
  daCapo: function () { if (Bn.modoOra !== 'esplora' && st.cop) return; if (st.e === 'metalli') { var g2 = st.giu; azzera(); st.giu = g2; } else metteV(0); aggiorna(); },
  altrove: 'metallo e soluzione si scelgono con i menu accanto alla figura',
  maniglie: function () {
   if (st.cop) return []; if (st.e === 'metalli') return [{ id: 'lamina', nome: st.P.m.m === 'Hg' ? 'Goccia di mercurio' : 'Lamina di ' + st.P.m.nome, x: geo.sx, y: (geo.top || 60) + (st.P.m.m === 'Hg' ? 0 : 20), r: 26, dentro: function (X, Y) { return Math.abs(X - geo.sx) < geo.sw / 2 + 8 && Y > geo.top - 24 && Y < geo.top + (st.P.m.m === 'Hg' ? 26 : geo.sl); }, cursore: 'ns-resize', muovi: function (X, Y, dx, dy) { st.presa = true; st.u = L.limita(st.u + dy / geo.lift, 0, 1); if (st.u > 0.98 && !st.giu) immergi(true); else if (st.u < 0.9 && st.giu) { st.giu = false; azzera(); aggiorna(); } S.ridisegna(); }, fine: function () { st.presa = false; immergi(st.u > 0.45); }, passo: function (dx, dy) { if (dy) immergi(dy > 0); }, valore: function () { return st.giu ? 'immersa' : 'fuori dal liquido'; } }];
   if (st.fz.fermo) return []; return [{ id: 'liv', nome: 'Volume aggiunto', x: geo.bx, y: geo.yl, r: 17, dentro: function (X, Y) { return Math.abs(X - geo.bx) < 34 && Math.abs(Y - geo.yl) < 24; }, cursore: 'ns-resize', segno: 'v', muovi: function (X, Y) { metteV((Y - geo.by - 8) / geo.px); }, passo: function (dx, dy, big) { metteV(st.V + (dx || dy) * (big ? 1 : 0.05)); }, valore: function () { return L.dec(st.V, 2) + ' mL'; } }];
  },
  clic: function (X, Y) { if (st.e !== 'metalli' || st.cop || st.fz.fermo) return; var s = geo.s, K2 = colonne(s, !S.stretta); SCALA.forEach(function (z, i) { if (Math.abs(Y - rigaS(i, s)) > s.d / 2) return; if (X >= K2.i[0] - 4 && X <= K2.i[0] + K2.i[1] + 4) { var w = permesse(st.P.m.m).filter(function (v) { return v.ione === z.ione; })[0]; if (w) vai('metalli', { m: st.P.m.m, s: w.f }); } else if (X >= K2.m[0] - 4 && X <= K2.m[0] + K2.m[1] + 4 && z.m !== 'H2') vai('metalli', { m: z.m, s: st.P.s.f }); }); },
  passo: function (dt) {
   if (st.e === 'metalli') {
    if (!st.presa) { var a = st.giu ? 1 : 0; if (st.u !== a) { st.u += L.limita(a - st.u, -dt * 1.6, dt * 1.6); return; } } if (st.u < 0.98) { if (!st.presa) { S.ferma(false); if (!st.giu) S.animabile(false); } return; }
    moto(dt); evento(dt); Z.scala += dt * 0.55; if (st.P.H && st.P.succede && !finito() && Math.random() < dt * 9 && geo.b) { var k = Math.random() < 0.5 ? -1 : 1; st.bol.push({ x: geo.sx + k * (geo.sw / 2 + 3 + Math.random() * 5), y: geo.liv + 14 + Math.random() * (geo.y1 + geo.sl - geo.liv - 16), r: 1.6 + Math.random() * 2.2 }); } st.bol = st.bol.filter(function (o) { o.y -= dt * 62; return o.y > geo.liv + 2; });
    if (st.P.succede && st.turno >= st.fino && !Z.ev && !st.bol.length && !Z.mol.length) S.ferma(false);
   }
  } });
 Bn.sx.appendChild(S.el);
 G = L.grafico({ titolo: '', nome: '', alto: 190, x: { nome: 'aggiunti', unita: 'mL', min: 0, max: BUR }, y: { nome: 'quantità', unita: 'mmol', min: 0 }, serie: [] });
 var R1 = L.letture([{ id: 'a', nome: '' }, { id: 'b', nome: '' }, { id: 'c', nome: '' }, { id: 'd', nome: '' }]); Bn.sx.appendChild(R1.el); Bn.sx.appendChild(G.el); var notaEl = h('p', { class: 'lb-nt' }); Bn.sx.appendChild(notaEl);
 var metodoEl = h('div'), boxC = h('div'), pE = L.scelta({ nome: 'Esperimento', riga: true, opzioni: [['metalli', 'Metallo e ioni'], ['titola', 'Titolazione']], val: 'metalli', onch: function (v) { vai(v, {}); } });
 function letture() {
  var c = st.cop, P = st.P, q = st.q, V, T; if (st.e === 'metalli') { var u = st.u > 0.5 || st.giu; V = [['Elettroni ceduti', u ? String(st.ced) : '–', ''], ['Elettroni acquistati', u ? String(st.pre) : '–', ''], ['Atomi di ' + P.m.m + ' sciolti', u ? String(st.ced / P.m.n) : '–', ''], P.succede || P.H ? [P.H ? 'H₂ formate' : 'Atomi di ' + P.dep + ' depositati', u ? String(P.H ? st.H2 : st.pre / P.ke) : '–', ''] : ['Atomi depositati', u ? '0' : '–', '']]; if (c) { V[2] = ['Atomi sciolti', null, '']; V[3] = ['Prodotto', null, '']; } }
  else { T = T0(); V = [['Aggiunti', L.dec(st.V, 2), 'mL'], ['Resta ' + B(q.rid[0]), c || st.ignota ? null : n3(T.restaA), 'mmol'], [B(q.ox[0]) + ' in più', c || st.ignota ? null : n3(T.restaB), 'mmol'], ['Punto finale', c || st.ignota ? null : T.Vf > BUR ? 'oltre ' + BUR : L.dec(T.Vf, 1), 'mL']]; if (c) V[0][1] = null; }
  'abcd'.split('').forEach(function (k, i) { R1.nome(k, V[i][0]); R1.metti(k, c ? null : V[i][1] === '0,00' ? '0' : V[i][1], '', c || V[i][1] === null || V[i][1] === '–' ? '' : V[i][2]); });
 }
 function grafico() {
  var si = st.e === 'titola' && !st.cop && !st.ignota; G.el.style.display = si ? '' : 'none'; if (!si) return; var q = st.q, T = T0(), SER = L.SERIE, f = function (k) { return function (v) { return titola(q, v, st.o)[k]; }; }, cima = Math.max(T.nA, titola(q, BUR, st.o).pA, titola(q, BUR, st.o).restaB);
  G.metti({ titolo: 'Che cosa c’è nella beuta mentre si aggiunge ' + B(q.so), nome: 'Millimoli nella beuta al variare del volume aggiunto', x: { nome: 'aggiunti', unita: 'mL', min: 0, max: BUR }, y: { nome: 'quantità', unita: 'mmol', min: 0, max: cima * 1.2 }, serie: [{ id: 'a', nome: B(q.rid[0]) + ' che resta', breve: B(q.rid[0]), colore: SER[0], f: f('restaA') }, { id: 'p', nome: B(q.rid[1]) + ' formato', breve: B(q.rid[1]), colore: SER[1], tratto: [6, 4], f: f('pA') }, { id: 'b', nome: B(q.ox[0]) + ' in più', breve: B(q.ox[0]), colore: SER[6], tratto: [2, 3], f: f('restaB') }], segni: T.Vf < BUR ? [{ x: T.Vf, nome: 'punto finale', colore: '#cdd7f6' }] : [], punti: [{ x: st.V, y: T.restaA, nome: '', colore: SER[0] }], fasce: [] });
 }
 function aggiorna(corto) { letture(); if (!corto) { grafico(); var no = st.cop ? '' : st.e === 'metalli' ? nota(st.P) : st.q.nota || ''; notaEl.textContent = no; notaEl.hidden = !no; if (!st.cop) L.passi(metodoEl, st.e === 'metalli' ? metodoMet(st.P) : metodoTit(st.q, st.o)); } S.ridisegna(); }
 function immergi(si) { var prima = st.giu; st.giu = si; if (!si && prima) azzera(); if (si && !prima) azzera(); aggiorna(); if (si !== prima || st.u !== (si ? 1 : 0)) parti(); }
 /* parte solo dopo un comando; se l'utente ha chiesto pochi movimenti si vede già com'è finita */
 function parti() { S.animabile(true); if (L.quieto()) { st.u = st.giu ? 1 : 0; if (st.giu) subito(); aggiorna(); return; } S.fermata = false; S.tocca(); }
 function subito() { var P = st.P, k; if (!P.succede) return; azzera(); st.turno = st.T.length; st.ced = st.pre = GIRO; st.H2 = P.H ? GIRO / 2 : 0; for (k = 0; k < GIRO / P.m.n; k++) Z.buco[ESCI[k % 3]]++; if (!P.H) for (k = 0; k < GIRO / P.k; k++) Z.strato[ARRIVA[k % 6]]++; Z.ioni = []; for (k = 0; k < 4; k++) Z.usciti.push(caso(P.m.ione)); }
  /* getto, nuvola di colore che si scioglie e bollicine: solo mentre si versa e per un attimo dopo */
 function acquaT() { var ora = Date.now(), dt = Math.min(0.05, (ora - (st.tw || ora)) / 1000); st.tw = ora; st.getto = Math.max(0, st.getto - dt); st.nube = st.getto > 0 ? 1 : Math.max(0, (st.nube || 0) - dt * 1.8); if (/^(O2|CO2)$/.test(st.q.rid[1]) && st.getto > 0 && T0().restaB < 1e-9) st.bol.push({ x: Math.random() * 1.6 - 0.8, y: Math.random() * 0.4, r: 1.6 + Math.random() * 2 }); st.bol = st.bol.filter(function (o) { o.y += dt * 0.7; return o.y < 1; }); }
 function scia() { S.scivola(1500, function () { acquaT(); S.ridisegna(); }, function () { st.getto = st.nube = 0; st.bol = []; }); }
 function metteV(v, auto) { var a = st.V; st.V = L.limita(auto ? v : Math.round(v * 20) / 20, 0, BUR); if (st.V > a && !L.quieto()) { st.getto = 0.16; if (auto) acquaT(); else scia(); } if (cur.V) cur.V.metti(+st.V.toFixed(2)); st.ks = (st.ks || 0) + 1; aggiorna(auto && st.ks % 5); clearTimeout(st.tm); st.tm = setTimeout(function () { if (st.e === 'titola') aggiorna(); }, 160); }
 function vaiV(v) { var a = st.V; S.scivola(Math.min(4200, 500 + Math.abs(v - a) * 90), function (u) { metteV(a + (v - a) * u, true); }, function () { metteV(v); scia(); }); }
 function vai(e, o) {
  S.scivola(); clearTimeout(st.tm); st.e = e; pE.metti(e); o = o || {}; st.bol = []; st.getto = st.nube = 0; st.ritmo = 1; st.ignota = false; S.fermata = false; S.ferma(false); st.presa = false;
  if (e === 'metalli') { var m = o.m || st.P.m.m, s = o.s || st.P.s.f; if (!permesse(m).some(function (z) { return z.f === s; })) s = 'HCl'; st.P = coppia(m, s); st.giu = false; st.u = 0; azzera(); S.animabile(false); }
  else { if (o.q) { st.q = typeof o.q === 'string' ? tit(o.q) : o.q; st.o = {}; } if (o.o) st.o = o.o; st.V = o.V || 0; S.animabile(false); }
  comandi(); aggiorna();
 }
 function comandi() {
  boxC.innerHTML = ''; cur = {}; var f = st.fz, A = [], P = st.P, q = st.q; if (!f.exp) A.push(pE.el);
  if (st.e === 'metalli') {
   if (!f.met) A.push(L.menu({ nome: 'Metallo', opzioni: METALLI.slice().reverse().map(function (z) { return [z.m, z.m + ' · ' + z.nome]; }), val: P.m.m, onch: function (v) { vai('metalli', { m: v }); } }).el);
   if (!f.sol) A.push(L.menu({ nome: 'Soluzione 1 mol/L', opzioni: permesse(P.m.m).map(function (z) { return [z.f, B(z.f) + ' · ' + z.nome]; }), val: P.s.f, onch: function (v) { vai('metalli', { m: st.P.m.m, s: v }); } }).el);
   A.push(h('div', { class: 'lb-riga' }, [L.pulsante('Immergi', function () { if (st.giu) azzera(); st.giu = true; aggiorna(); parti(); }, { classe: 'pri' }), L.pulsante('Un passo', function () { if (!st.giu) { st.giu = true; aggiorna(); } if (st.fino >= st.T.length) st.fino = st.turno; st.fino = Math.min(st.T.length, Math.max(st.fino, st.turno) + 1); parti(); }, { titolo: 'un atomo che esce o uno ione che prende elettroni' }), L.pulsante('Tira fuori', function () { immergi(false); })]));
  } else {
   if (!f.tit) A.push(L.menu({ nome: 'Titolazione', opzioni: TIT.map(function (z) { return [z.id, B(z.so) + ' su ' + B(z.sr) + (z.da ? ' (' + z.da + ')' : '')]; }), val: q.id, onch: function (v) { vai('titola', { q: v }); } }).el);
   cur.V = L.cursore({ nome: 'Volume aggiunto', unita: 'mL', min: 0, max: BUR, passo: 0.05, val: st.V, testo: function (v) { return L.dec(v, 2); }, onch: function (v) { S.scivola(); metteV(v); } }); A.push(cur.V.el);
   A.push(h('div', { class: 'lb-riga' }, [L.pulsante('Una goccia', function () { S.scivola(); metteV(st.V + 0.05); }), L.pulsante('1 mL', function () { vaiV(Math.min(BUR, st.V + 1)); })].concat(f.auto ? [] : [L.pulsante('Fino al punto finale', function () { vaiV(Math.min(BUR, Math.ceil(T0().Vf * 20 - 1e-9) / 20)); }, { classe: 'pri' })]).concat([L.pulsante('Ricomincia', function () { S.scivola(); metteV(0); })])));
   if (f.stima) A.push(L.cursore({ nome: 'La C che hai calcolato', unita: 'mol/L', numero: true, min: 0.01, max: 0.2, passo: 0.0005, val: st.stima, testo: n3, onch: function (v) { st.stima = v; } }).el);
   if (f.cb) A.push(cCb()); if (f.ca) A.push(cCa());
  }
  if (A.length) boxC.appendChild(L.gruppo(null, A)); if (f.metodo) return;
  if (st.e === 'titola') boxC.appendChild(L.gruppo('Cambia i dati', [cCb(), cCa(), L.cursore({ nome: 'Volume del campione', unita: 'mL', numero: true, min: 5, max: 50, passo: 0.5, val: T0().Va, testo: n3, onch: function (v) { dato('Va', v); } }).el], { chiuso: true }));
  boxC.appendChild(L.gruppo('Come si fa nel compito', [metodoEl])); boxC.appendChild(L.gruppo('Come leggere la figura', [h('p', { class: 'lb-nt', html: st.e === 'metalli' ? 'A sinistra la lamina nella soluzione, nella lente gli atomi del metallo e gli ioni. Gli elettroni non girano da soli nell’acqua: restano nella lamina finché uno ione li prende. A destra la <b>scala dei potenziali</b> (slide 20, p. 25 e 26): uno ione prende elettroni solo ai metalli che stanno <b>più in basso</b>. Clicca una casella per cambiare. La scala dice se la reazione avviene, non quanto è veloce.' : 'Le due barre hanno la stessa unità: millimoli di elettroni. La parte piena sono gli elettroni già passati. Al <b>punto finale</b> le barre sono pari: da lì in poi l’ossidante non trova più a chi prendere elettroni e il suo colore resta.' })], { chiuso: true }));
 }
 function dato(k, v) { st.o[k] = v; ['Ca', 'Va', 'Cb'].forEach(function (z) { if (st.o[z] === undefined) st.o[z] = st.q[z]; }); S.scivola(); aggiorna(); }
 function cCb() { return L.cursore({ nome: 'Concentrazione di ' + B(st.q.so), unita: 'mol/L', numero: true, min: 0.005, max: 0.05, passo: 0.0005, val: T0().Cb, testo: n3, onch: function (v) { dato('Cb', v); } }).el; }
 function cCa() { return L.cursore({ nome: 'Concentrazione di ' + B(st.q.sr), unita: 'mol/L', numero: true, min: 0.01, max: 0.2, passo: 0.0005, val: T0().Ca, testo: n3, onch: function (v) { dato('Ca', v); } }).el; }

 /* ----- modi ----- */
 function prep(e, o, f, poi) { return function () { st.fz = f; f.exp = 1; f.metodo = 1; vai(e, o); if (poi) poi(); }; }
 function fai(m, s, ritmo) { return function () { vai('metalli', { m: m, s: s }); st.ritmo = ritmo || 1.5; st.giu = true; aggiorna(); parti(); }; }
 function deposito(m, s, n) { var P = st.P; return P.m.m === m && P.s.f === s && st.pre / P.ke >= n; }
 var SFIDE = [
  { nome: 'Fai uscire l’idrogeno', testo: 'Con <b>HCl</b> ottieni almeno 2 molecole di H₂ (come nel quesito d’esame del 12/01/2024).', prepara: prep('metalli', { m: 'Ag', s: 'HCl' }, { sol: 1 }), verifica: function () { var ok = st.P.H && st.H2 >= 2; return { ok: ok, testo: ok ? st.P.m.m + ' cede elettroni a H⁺.' : !st.giu ? 'Scegli un metallo e immergilo.' : st.P.succede ? 'Il metallo è giusto: aspetta che escano due H₂.' : 'Con ' + st.P.m.m + ' non esce niente.' }; }, aiuto: 'Serve un metallo che nella scala sta più in basso di H⁺.', mostra: fai('Mg', 'HCl', 1.4), spiega: 'Vanno bene Mg, Al, Zn, Fe e Ni: hanno potenziale negativo. Cu, Ag, Hg e Au no.' },
  { nome: 'Argento sul rame', testo: 'Ricopri di <b>argento</b> una lamina di <b>rame</b>: almeno 4 atomi.', prepara: prep('metalli', { m: 'Cu', s: 'HCl' }, { met: 1 }), verifica: function () { var ok = deposito('Cu', 'AgNO3', 4); return { ok: ok, testo: ok ? 'E intanto l’acqua diventa azzurra: è Cu²⁺.' : st.P.s.f !== 'AgNO3' ? 'Servono ioni argento nella soluzione.' : 'Immergi e aspetta.' }; }, aiuto: 'Quale soluzione contiene Ag⁺?', mostra: fai('Cu', 'AgNO3', 1.4), spiega: 'Cu + 2 Ag⁺ → Cu²⁺ + 2 Ag: ogni atomo di rame ne fa depositare due di argento.' },
  { nome: 'Via l’azzurro', testo: 'Togli tutto il Cu²⁺ da una soluzione di <b>CuSO₄</b>, senza usare magnesio né zinco.', prepara: prep('metalli', { m: 'Ag', s: 'CuSO4' }, { sol: 1 }), verifica: function () { var ok = st.P.s.f === 'CuSO4' && finito() && st.P.m.m !== 'Mg' && st.P.m.m !== 'Zn'; return { ok: ok, testo: ok ? 'Tutto il rame è diventato metallo.' : st.P.m.m === 'Mg' || st.P.m.m === 'Zn' ? 'Questo non vale: prova un altro metallo.' : !st.giu ? 'Scegli un metallo e immergilo.' : st.P.succede ? 'Aspetta: ci sono ancora ioni Cu²⁺.' : st.P.m.m + ' non cede elettroni a Cu²⁺.' }; }, aiuto: 'Vanno bene i metalli più in basso di Cu nella scala: ne restano tre.', mostra: fai('Al', 'CuSO4', 1.6), spiega: 'Al, Fe e Ni stanno sotto Cu²⁺. Con ferro o nichel resta un po’ di verde: sono Fe²⁺ e Ni²⁺.' },
  { nome: 'Tre elettroni alla volta', testo: 'Trova il metallo che cede <b>3 elettroni per atomo</b> e con due atomi libera 3 H₂.', prepara: prep('metalli', { m: 'Zn', s: 'HCl' }, { sol: 1 }), verifica: function () { var ok = st.P.m.n === 3 && st.H2 >= 3; return { ok: ok, testo: ok ? '2 Al cedono 6 elettroni, 6 H⁺ ne prendono uno a testa.' : st.P.m.n !== 3 ? st.P.m.m + ' ne cede ' + st.P.m.n + '.' : 'È lui: immergilo e aspetta 3 H₂.' }; }, aiuto: 'Il suo ione ha carica 3+.', mostra: fai('Al', 'HCl', 1.5), spiega: 'Al → Al³⁺ + 3 e⁻ e 2 H⁺ + 2 e⁻ → H₂: m.c.m. 6, quindi 2 Al + 6 H⁺ → 2 Al³⁺ + 3 H₂.' },
  { nome: 'La goccia giusta', testo: 'Titola il <b>Fe²⁺ del problema 3.10</b> e fermati appena il rosa resta: al massimo 0,1 mL oltre il punto finale.', prepara: prep('titola', { q: 'P3.10' }, { tit: 1, auto: 1 }, function () { st.ignota = true; aggiorna(); }), verifica: function () { var T = T0(), ok = T.restaB > 0 && st.V <= T.Vf + 0.101; return { ok: ok, testo: ok ? L.dec(st.V, 2) + ' mL: da qui si ricava tutto.' : !T.restaB ? 'Il colore sparisce ancora: Fe²⁺ non è finito.' : 'Troppo: il viola è forte. Ricomincia.' }; }, aiuto: 'Quando mancano pochi elettroni aggiungi una goccia alla volta (0,05 mL).', mostra: function () { vaiV(18.45); }, spiega: 'Il punto finale è a 18,4 mL. 0,0200 · 18,4 = 0,368 mmol di MnO₄⁻, per 5 elettroni fa 1,84 mmol di Fe²⁺.' },
  { nome: 'Campione misterioso', testo: 'Non sai quanto H₂O₂ c’è in questi 20,0 mL. Titola con KMnO₄ 0,0200 mol/L, <b>calcola la concentrazione</b> e scrivila qui sotto (entro il 2%).', prepara: prep('titola', { q: 'h2o2', o: { Ca: 0.0675, Va: 20, Cb: 0.02 } }, { tit: 1, auto: 1, stima: 1 }, function () { st.ignota = true; st.stima = 0.1; comandi(); aggiorna(); }), verifica: function () { var ok = Math.abs(st.stima / 0.0675 - 1) <= 0.02; return { ok: ok, testo: ok ? 'Con 27,0 mL: 0,540 mmol · 5 / 2 = 1,35 mmol in 20,0 mL.' : 'La concentrazione non è ' + n3(st.stima) + ' mol/L.' }; }, aiuto: 'Trova il volume a cui il rosa resta, poi 5 · n(MnO₄⁻) = 2 · n(H₂O₂).', mostra: function () { vaiV(27); st.stima = 0.0675; comandi(); }, spiega: 'Il punto finale è a 27,0 mL: 0,0200 · 27,0 · 5 / 2 / 20,0 = 0,0675 mol/L.' },
  { nome: 'Venti millilitri', testo: 'Cambia la concentrazione di <b>KMnO₄</b> in modo che il punto finale cada a <b>20,0 mL</b> (entro 0,3 mL).', prepara: prep('titola', { q: 'P3.10' }, { tit: 1, auto: 1, cb: 1 }), verifica: function () { var T = T0(), ok = Math.abs(T.Vf - 20) <= 0.3; return { ok: ok, testo: ok ? 'C = ' + n3(T.Cb) + ' mol/L.' : 'Così cade a ' + L.dec(T.Vf, 1) + ' mL.' }; }, aiuto: 'Servono sempre 0,368 mmol di MnO₄⁻: in 20,0 mL quanto fa?', mostra: function () { dato('Cb', 0.0185); comandi(); vaiV(20); }, spiega: '0,368 / 20,0 = 0,0184 mol/L.' },
  { nome: 'Cromato e acido ossalico', testo: 'Problema 3.5: servono <b>40,0 mL</b> di cromato 0,0250 mol/L. Imposta la concentrazione di H₂C₂O₄ nel campione (10,0 mL).', prepara: prep('titola', { q: 'P3.5', o: { Ca: 0.05, Va: 10, Cb: 0.025 } }, { tit: 1, auto: 1, ca: 1 }), verifica: function () { var T = T0(), ok = Math.abs(T.Vf - 40) <= 0.4; return { ok: ok, testo: ok ? 'C = ' + n3(T.Ca) + ' mol/L.' : 'Con questa concentrazione bastano ' + L.dec(T.Vf, 1) + ' mL.' }; }, aiuto: '1,00 mmol di cromato prende 3,00 mmol di elettroni, e ogni H₂C₂O₄ ne cede 2.', mostra: function () { dato('Ca', 0.15); comandi(); vaiV(40); }, spiega: '3,00 / 2 = 1,50 mmol in 10,0 mL: 0,150 mol/L.' }
 ];
 var modi = L.guida(Bn, { esito: esito, domanda: domanda, sfide: SFIDE, prepara: function () { st.cop = st.cela = false; st.fz = {}; st.o = {}; }, esplora: function () { vai('metalli', { m: 'Mg', s: 'HCl' }); },
  copri: function (q) { st.cop = true; st.cela = q.tipo === 'h2'; st.fz = { exp: 1, metodo: 1, fermo: 1 }; if (q.e === 'metalli') vai('metalli', { m: q.P.m.m, s: q.P.s.f }); else vai('titola', { q: q.c.q, o: q.c.o }); boxC.innerHTML = ''; S.animabile(false); S.ridisegna(); },
  scopri: function (q) { st.cop = st.cela = false; if (q.e === 'metalli') { S.animabile(true); st.giu = true; aggiorna(); parti(); } else { aggiorna(); vaiV(Math.min(BUR, q.c.V)); } } });
 Bn.dx.appendChild(boxC);
 var DATI = { 'T-12012024B-3': ['metalli', { m: 'Ag', s: 'HCl' }], 'Q3.17': ['metalli', { m: 'Cu', s: 'AgNO3' }], 'Q3.15': ['metalli', { m: 'Al', s: 'HCl' }] };
 if (dati && DATI[dati]) vai(DATI[dati][0], DATI[dati][1]); else if (dati && tit(dati)) vai('titola', { q: dati }); else vai('metalli', { m: 'Mg', s: 'HCl' });
 return { S: S, st: st, B: Bn };
}
g.B3LAB = g.B3LAB || {}; g.B3LAB.elettroni = { mount: mount, _core: { SCALA: SCALA, METALLI: METALLI, SOL: SOL, met: met, sol: sol, permesse: permesse, sale: sale, coppia: coppia, scrivi: scrivi, semiOx: semiOx, semiRid: semiRid, perche: perche, cosa: cosa, nota: nota, metodoMet: metodoMet, turni: turni, GIRO: GIRO, TIT: TIT, tit: tit, BUR: BUR, titola: titola, equaz: equaz, chiCambia: chiCambia, metodoTit: metodoTit, TIPI: TIPI, DEF: DEF, domanda: domanda } };
if (typeof module !== 'undefined') module.exports = g.B3LAB.elettroni;
})(typeof window !== 'undefined' ? window : globalThis);
