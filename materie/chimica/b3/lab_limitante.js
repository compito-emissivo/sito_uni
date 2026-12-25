/* Laboratorio "Chi finisce prima: reagente limitante e resa" · Chimica, Blocco 3 (B3LAB.limitante).
 * Due esperimenti (slide 9 della docente, p. 11–15 e 68; esercitazione 2; appunti p. 102–104):
 *  pacchi  le molecole dei reagenti si mettono in colonna, ogni colonna è una "volta" della reazione e contiene i coefficienti: finisce prima
 *          chi riempie meno colonne, cioè chi ha meno "moli ÷ coefficiente". Poi la reazione avviene una colonna alla volta e si vede chi avanza;
 *  grammi  gli stessi conti con le masse del compito: grammi, moli, moli ÷ coefficiente, prodotti, avanzi, resa e purezza, con la massa che si conserva.
 * Parte pura in _core, provata in tests/lab_limitante_b3_test.js. */
(function (g) {
'use strict';
var L = g.Lab || {}, K = g.ChimicaB3; if (!K && typeof require !== 'undefined') { require('./core.js'); K = g.ChimicaB3; }
var B = K.bella, M = K.massaMolare, MENO = '−';
function scegli(l, r) { return l[Math.floor(r() * l.length)]; }
function mischia(l, r) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
/* numeri come in un compito: c cifre significative, zeri finali compresi (2,80) */
function n3(v) { return K.n3(v, 3); } function n4(v) { return K.n3(v, 4); }
function mm(f) { return K.n3(M(f) * (1 + 1e-9), 4); } /* 55,845 si scrive 55,85, come nelle tavole */
function rapp(a, b) { return a === b ? '' : ' · ' + a + (b > 1 ? '/' + b : ''); }
function arr3(v) { return +v.toPrecision(3); }
function elenco(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }

/* ================================================================ reazioni ================================================================ */
/* 'Al + Cl2 > AlCl3' → {r, p, sp, c (coefficienti interi più piccoli)} */
function reazione(id, t, da) { var m = t.split(' > '), r = m[0].split(' + '), p = m[1].split(' + '), b = K.bilancia(r, p); return { id: id, da: da || '', r: r, p: p, sp: r.concat(p), c: b.c }; }
function scrivi(q, nudo) { var t = q.sp.map(function (f, i) { return (nudo || q.c[i] === 1 ? '' : q.c[i] + ' ') + B(f); }); return t.slice(0, q.r.length).join(' + ') + ' → ' + t.slice(q.r.length).join(' + '); }

/* ---------- molecole: ogni disegno ne vale una (o una mole) ---------- */
var VOLTE = 8; /* colonne disegnate: di ogni reagente si mettono al massimo 8 volte il coefficiente */
var MOL = [['s12', 'H2 + O2 > H2O', [10, 7], 'slide 9, p. 12'], ['Q3.16', 'N2 + H2 > NH3', [3, 6], 'quesito 3.16'], ['s13a', 'HCl + Ca(OH)2 > CaCl2 + H2O', [10, 5], 'slide 9, p. 13'], ['s13b', 'HCl + Ca(OH)2 > CaCl2 + H2O', [15, 5], 'slide 9, p. 13'],
 ['m-ch4', 'CH4 + O2 > CO2 + H2O', [4, 5], ''], ['m-al', 'Al + O2 > Al2O3', [10, 9], ''], ['m-alcl', 'Al + Cl2 > AlCl3', [7, 6], ''], ['m-mg', 'Mg + Fe2O3 > MgO + Fe', [10, 4], ''], ['m-ag', 'Cu + AgNO3 > Cu(NO3)2 + Ag', [6, 7], ''], ['m-nh3', 'NH3 + NaClO > N2H4 + NaCl + H2O', [9, 3], '']].map(function (x) { var q = reazione(x[0], x[1], x[3]); q.N = x[2]; return q; });
function mol(id) { return MOL.filter(function (q) { return q.id === id; })[0]; }
/* con N[i] molecole di ogni reagente: quante volte avviene, chi finisce, che cosa resta */
function pacchi(q, N) {
 var v = q.r.map(function (f, i) { return N[i] / q.c[i]; }), mi = Math.min.apply(null, v), t = Math.floor(mi + 1e-9), lim = []; v.forEach(function (x, i) { if (x < mi + 1e-9) lim.push(i); });
 return { v: v, volte: t, lim: lim, insieme: lim.length === q.r.length, av: q.r.map(function (f, i) { return N[i] - t * q.c[i]; }), pr: q.p.map(function (f, i) { return t * q.c[q.r.length + i]; }) };
}
function metodoPacchi(q, N) {
 var P = pacchi(q, N), nr = q.r.length, R = ['Bilanciata: <b>' + scrivi(q) + '</b>. I coefficienti dicono quante molecole servono per far avvenire la reazione <b>una volta</b>.'];
 R.push('Quante volte può avvenire? Dividi per il coefficiente: ' + q.r.map(function (f, i) { return B(f) + ' ' + N[i] + '/' + q.c[i] + ' = ' + K.n3(P.v[i], 3).replace(/,0+$|(,\d*?)0+$/, '$1'); }).join('; ') + '.');
 R.push(P.insieme ? 'Vengono uguali: <b>finiscono insieme</b>, le quantità sono in rapporto stechiometrico.' : 'Il numero più piccolo è quello di <b>' + elenco(P.lim.map(function (i) { return B(q.r[i]); })) + '</b>: è il <b>reagente limitante</b>' + (N[P.lim[0]] > Math.min.apply(null, N) ? ', anche se all’inizio le sue molecole erano di più' : '') + '.');
 if (!P.volte) { R.push('Non arriva a 1: non ci sono abbastanza molecole nemmeno per una volta.'); return R; }
 R.push('La reazione avviene ' + (P.volte === 1 ? '1 volta' : P.volte + ' volte') + ': si formano ' + elenco(q.p.map(function (f, i) { return '<b>' + P.pr[i] + ' ' + B(f) + '</b>' + (P.volte > 1 && q.c[nr + i] > 1 ? ' (' + P.volte + ' · ' + q.c[nr + i] + ')' : ''); })) + '.');
 var av = q.r.map(function (f, i) { return P.av[i] ? (P.av[i] + ' ' + B(f) + ' (' + N[i] + ' ' + MENO + ' ' + P.volte * q.c[i] + ')') : ''; }).filter(Boolean); var solo = !P.insieme && P.lim.some(function (i) { return P.av[i]; }); R.push(av.length ? 'Avanzano ' + elenco(av) + '.' + (solo ? ' Il limitante che resta non basta per un’altra volta.' : '') : 'Non avanza niente.'); return R;
}

/* ---------- masse del compito ---------- */
/* id, reazione, masse in grammi, prodotto che interessa, da dove viene, altro: {resa, pur (purezza del primo reagente), duro: si dà già bilanciata} */
var CASI = [['P3.3', 'Al + Cl2 > AlCl3', [2.8, 4.25], 0, 'problema 3.3', {}], ['P3.4', 'Cu + AgNO3 > Cu(NO3)2 + Ag', [19, 125], 1, 'problema 3.4', {}], ['P3.1', 'NH3 + NaClO > N2H4 + NaCl + H2O', [9, 15], 1, 'problema 3.1, appello 16/11/2024', {}],
 ['P3.2', 'KIO4 + KI + HCl > KCl + I2 + H2O', [23, 125, 28], 1, 'problema 3.2', { duro: 1 }], ['C-12012024-2', 'Mg + Fe2O3 > MgO + Fe', [700, 1800], 1, 'compito 12/01/2024', {}], ['C-07062024-2', 'Mg + Fe2O3 > MgO + Fe', [750, 1600], 1, 'compito 07/06/2024', {}],
 ['g-al', 'Al + O2 > Al2O3', [5.4, 3.2], 0, 'appunti, es. 4', {}], ['g-ag', 'AgNO3 + NaCl > AgCl + NaNO3', [0.345, 0.275], 0, 'slide 9, p. 68, es. 8', {}], ['Q3.22', 'CaCO3 > CaO + CO2', [10], 0, 'quesito 3.22', { resa: 0.7 }], ['g-ca', 'CaCO3 > CaO + CO2', [5000], 0, 'slide 9, p. 68, es. 6', { pur: 0.93 }],
 ['g-nh3', 'N2 + H2 > NH3', [28, 10], 0, '', {}], ['g-h2o', 'H2 + O2 > H2O', [4, 16], 0, '', {}]].map(function (x) { var q = reazione(x[0], x[1], x[4]), o = x[5]; q.m = x[2]; q.k = x[3]; q.resa = o.resa || 1; q.pur = o.pur || 1; q.duro = !!o.duro; return q; });
function caso(id) { return CASI.filter(function (q) { return q.id === id; })[0]; }
/* m: grammi dei reagenti; o = {resa, pur}: resa del prodotto che interessa, purezza del primo reagente (tra 0 e 1) */
function conto(q, m, o) {
 o = o || {}; var pur = o.pur === undefined ? 1 : o.pur, resa = o.resa === undefined ? 1 : o.resa, nr = q.r.length, n = q.r.map(function (f, i) { return m[i] * (i ? 1 : pur) / M(f); }), v = n.map(function (x, i) { return x / q.c[i]; }), xi = Math.min.apply(null, v), mx = Math.max.apply(null, v), lim = [];
 v.forEach(function (x, i) { if (x <= xi * (1 + 1e-9)) lim.push(i); }); var an = n.map(function (x, i) { var a = x - xi * q.c[i]; return a < 1e-9 * x ? 0 : a; }), pn = q.p.map(function (f, i) { return xi * q.c[nr + i]; });
 var am = an.map(function (x, i) { return x * M(q.r[i]); }), pm = pn.map(function (x, i) { return x * M(q.p[i]); }), imp = m[0] * (1 - pur), som = function (l) { return l.reduce(function (a, b) { return a + b; }, 0); };
 return { n: n, v: v, xi: xi, lim: lim, insieme: nr > 1 && mx - xi <= 0.005 * mx, an: an, am: am, pn: pn, pm: pm, imp: imp, prima: som(m), dopo: som(am) + som(pm) + imp, teorica: pm[q.k], reale: pm[q.k] * resa, resa: resa, pur: pur };
}
/* grammi di ogni reagente per avere mP grammi del prodotto che interessa, senza avanzi */
function perAvere(q, mP) { var xi = mP / M(q.p[q.k]) / q.c[q.r.length + q.k]; return q.r.map(function (f, i) { return xi * q.c[i] * M(f); }); }
function metodoGrammi(q, m, o) {
 var C = conto(q, m, o), nr = q.r.length, P = q.p[q.k], cP = q.c[nr + q.k], i = C.lim[0], R = ['Bilancia: <b>' + scrivi(q) + '</b>.'], pu = C.pur < 1;
 if (pu) R.push('Solo il ' + K.n3(C.pur * 100, 3).replace(/,0$/, '') + '% del campione è ' + B(q.r[0]) + ': ' + n3(m[0]) + ' · ' + K.n3(C.pur, 3) + ' = ' + n4(m[0] * C.pur) + ' g.');
 R.push('Moli = grammi ÷ massa molare: ' + q.r.map(function (f, j) { return B(f) + ' ' + (pu && !j ? n4(m[0] * C.pur) : n3(m[j])) + '/' + mm(f) + ' = ' + n4(C.n[j]) + ' mol'; }).join('; ') + '.');
 if (nr > 1) R.push('Moli ÷ coefficiente: ' + q.r.map(function (f, j) { return B(f) + ' ' + n4(C.n[j]) + '/' + q.c[j] + ' = ' + n4(C.v[j]); }).join('; ') + '. ' + (C.insieme ? 'Vengono uguali: <b>finiscono insieme</b>.' : 'Il più piccolo è <b>' + B(q.r[i]) + ': è il limitante</b>.'));
 R.push('Prodotto: ' + n4(C.xi) + (cP > 1 ? ' · ' + cP + ' = ' + n4(C.pn[q.k]) : '') + ' mol di ' + B(P) + ' · ' + mm(P) + ' = <b>' + n4(C.teorica) + ' g</b>.');
 q.r.forEach(function (f, j) { if (C.an[j] && !C.insieme) R.push('Avanza ' + B(f) + ': ' + n4(C.n[j]) + ' ' + MENO + ' ' + n4(C.xi) + (q.c[j] > 1 ? ' · ' + q.c[j] : '') + ' = ' + n4(C.an[j]) + ' mol = <b>' + n3(C.am[j]) + ' g</b>.'); });
 if (nr > 1 && !C.insieme) { var j = C.lim[0] ? 0 : 1, serve = C.n[j] * q.c[i] / q.c[j]; R.push('Controllo (metodo 2, slide 9 p. 15): per consumare tutti i ' + n3(m[j]) + ' g di ' + B(q.r[j]) + ' servirebbero ' + n4(C.n[j]) + rapp(q.c[i], q.c[j]) + (q.c[i] === q.c[j] ? '' : ' = ' + n4(serve)) + ' mol di ' + B(q.r[i]) + ', ne hai ' + n4(C.n[i]) + ': non bastano.'); }
 if (C.resa < 1) R.push('Resa ' + K.n3(C.resa * 100, 3).replace(/,0$/, '') + '%: in laboratorio se ne raccolgono ' + n4(C.teorica) + ' · ' + K.n3(C.resa, 3) + ' = <b>' + n3(C.reale) + ' g</b>.');
 return R;
}

/* ================================================================ domande ================================================================ */
var TIPI = ['molecole', 'limite', 'aggiungi', 'massa', 'avanzo', 'resa', 'servono'], ALTRE = { insieme: 'finiscono insieme', dati: 'non si può dire senza il volume del recipiente' };
var PIU = CASI.filter(function (q) { return q.r.length > 1 && q.id !== 'C-07062024-2'; }); /* una sola volta Mg + Fe₂O₃ */
function eqTesto(q) { var uni = q.c.every(function (x) { return x === 1; }); return '<b>' + scrivi(q, !q.duro) + '</b>' + (q.duro || uni ? '' : ' (da bilanciare)'); }
function massemol(l) { return ' (M in g/mol: ' + l.map(function (f) { return B(f) + ' ' + mm(f); }).join('; ') + ')'; }
/* masse arrotondate a tre cifre con rapporti ben distinti; strano = chi pesa di meno non è il limitante */
function masse(r, q, strano, dist) {
 for (var i = 0; i < 400; i++) {
  var xi = scegli([0.02, 0.05, 0.1, 0.15, 0.2, 0.4, 0.5, 1, 2], r), m = q.r.map(function (f, j) { return arr3(xi * q.c[j] * M(f) * scegli([1, 1.15, 1.3, 1.5, 1.8, 2, 2.4], r)); }), C = conto(q, m), v = C.v.slice().sort(function (a, b) { return a - b; });
  if (v[1] / v[0] < (dist || 1.1)) continue; if (strano && i < 200 && m[C.lim[0]] <= Math.min.apply(null, m) * 1.02) continue; return m;
 }
}
function dati(q, m) { return elenco(q.r.map(function (f, i) { return '<b>' + n3(m[i]) + ' g di ' + B(f) + '</b>'; })); }
/* percentuali: quella giusta e quattro sbagliate (prima gli errori tipici), distanti almeno 7 punti e senza che la giusta stia sempre nello stesso posto */
function percentuali(ok, err, r) {
 var alto = Math.min(4, Math.floor((100 - ok) / 7)), basso = Math.min(4, Math.floor((ok - 3) / 7)), n = Math.min(basso, Math.max(4 - alto, Math.floor(r() * 5)));
 function lato(quanti, v1) { var l = []; function va(v) { return v > 2 && v <= 100 && (v - ok) * v1 >= 7 && l.every(function (w) { return Math.abs(w - v) >= 7; }); } mischia(err, r).forEach(function (v) { v = Math.round(v); if (l.length < quanti && va(v) && Math.abs(v - ok) <= 7 * 6) l.push(v); });
  for (var giri = 0; l.length < quanti && giri < 400; giri++) { var v = Math.round(ok + v1 * (7 + r() * (v1 > 0 ? 100 - ok - 7 : Math.min(40, ok - 10)))); if (va(v)) l.push(v); } return l; }
 return [Math.round(ok)].concat(lato(n, -1), lato(4 - n, 1)).sort(function (a, b) { return a - b; }).map(String);
}
function domanda(r, t) {
 t = t || scegli(TIPI, r); var q, m, C, i, j, O, ok, z;
 if (t === 'molecole') {
  do { q = scegli(MOL, r); m = q.r.map(function (f, k) { return 1 + Math.floor(r() * (q.c[k] * 6)); }); C = pacchi(q, m); } while (C.volte < 1 || C.volte > 6 || C.insieme || C.av.every(function (a) { return !a; }));
  var nr = q.r.length, testo = function (pr, av) { var a = q.r.map(function (f, k) { return av[k] ? av[k] + ' ' + B(f) : ''; }).filter(Boolean); return elenco(q.p.map(function (f, k) { return pr[k] + ' ' + B(f); })) + (a.length ? ', avanz' + (a.length > 1 || av.some(function (x) { return x > 1; }) ? 'ano ' : 'a ') + elenco(a) : ', non avanza niente'); };
  ok = testo(C.pr, C.av); O = []; var giu = function (vv, av) { var s = testo(q.p.map(function (f, k) { return vv * q.c[nr + k]; }), av); if (s !== ok && O.indexOf(s) < 0 && vv > 0) O.push(s); };
  var altro = C.lim[0] ? 0 : 1, tA = Math.floor(m[altro] / q.c[altro] + 1e-9); if (tA !== C.volte) giu(tA, [0, 0]); /* usa il reagente in eccesso */
  giu(Math.min.apply(null, m), m.map(function (x) { return x - Math.min.apply(null, m); })); /* conta le molecole senza dividere */ giu(C.volte, [0, 0]); if (C.volte > 1) giu(C.volte - 1, m.map(function (x, k) { return x - (C.volte - 1) * q.c[k]; })); giu(C.volte, C.av.slice().reverse()); giu(C.volte + 1, C.av.map(function (a) { return Math.max(0, a - 1); }));
  O = [ok].concat(O.slice(0, 4)); return { tipo: t, e: 'pacchi', q: q, N: m, testo: 'In un recipiente ci sono ' + elenco(q.r.map(function (f, k) { return '<b>' + m[k] + ' ' + B(f) + '</b>'; })) + ' (contate in molecole o in unità formula). Avviene fino in fondo <b>' + scrivi(q) + '</b>. Alla fine ci sono:', giusta: ok, opzioni: mischia(O, r).map(function (s) { return [s, s]; }), spiega: metodoPacchi(q, m).slice(1).join(' ') };
 }
 if (t === 'aggiungi') {
  do { q = scegli(MOL, r); m = q.r.map(function (f, k) { return q.c[k] * scegli([1, 2, 3, 4, 5, 6], r); }); C = pacchi(q, m); } while (C.insieme && r() < 0.8); z = C.insieme ? 'insieme' : q.r[C.lim[0]];
  return { tipo: t, e: 'pacchi', q: q, N: m, moli: 1, testo: 'Reazione completa <b>' + scrivi(q) + '</b>, con ' + elenco(q.r.map(function (f, k) { return '<b>' + m[k] + ' mol di ' + B(f) + '</b>'; })) + '. Per avere più ' + B(q.p[0]) + ' conviene aggiungere:', giusta: z, opzioni: q.r.map(function (f) { return [f, 'solo ' + B(f)]; }).concat([['insieme', 'tutti e due: uno solo non basta'], ['uguale', 'uno qualsiasi, è lo stesso']]),
   spiega: 'Moli ÷ coefficiente: ' + q.r.map(function (f, k) { return B(f) + ' ' + m[k] + '/' + q.c[k] + ' = ' + C.v[k]; }).join('; ') + '. ' + (C.insieme ? 'Vengono uguali: finiscono insieme, e aggiungendone uno solo quello in più avanza. Servono <b>tutti e due</b>.' : 'Finisce prima <b>' + B(z) + '</b>: è lui che decide quanto prodotto si forma. L’altro avanza già, metterne ancora non cambia niente.') };
 }
 if (t === 'limite') {
  q = scegli(PIU, r); if (r() < 0.12) { do { m = perAvere(q, scegli([1, 2, 5, 10, 20], r)).map(arr3); C = conto(q, m); } while (Math.max.apply(null, C.v) / C.xi - 1 > 0.004); ok = 'insieme'; } else { m = masse(r, q, r() < 0.65); C = conto(q, m); ok = q.r[C.lim[0]]; }
  O = q.r.map(function (f) { return [f, B(f)]; }).concat([['insieme', 'nessuno: ' + ALTRE.insieme], ['dati', ALTRE.dati]]); var chi = m.indexOf(Math.min.apply(null, m));
  return { tipo: t, e: 'grammi', q: q, m: m, testo: 'Si fanno reagire ' + dati(q, m) + ' secondo ' + eqTesto(q) + '. Il reagente limitante è:' + massemol(q.r), giusta: ok, opzioni: O, spiega: metodoGrammi(q, m, {}).slice(0, 3).join(' ') + (ok !== 'insieme' && q.r[chi] !== ok ? ' In grammi il più scarso era ' + B(q.r[chi]) + ', ma i grammi non si confrontano.' : '') };
 }
 if (t === 'massa' || t === 'avanzo') {
  q = scegli(PIU, r); m = masse(r, q, false, t === 'avanzo' ? 1.25 : 0); C = conto(q, m); if (t === 'avanzo') { do { j = Math.floor(r() * q.r.length); } while (!C.am[j]); }
  var F = t === 'massa' ? q.p[q.k] : q.r[j], x = t === 'massa' ? C.teorica : C.am[j];
  return { tipo: t, e: 'grammi', q: q, m: m, j: j, testo: 'Si fanno reagire ' + dati(q, m) + ' secondo ' + eqTesto(q) + '. Quanti grammi di <b>' + B(F) + '</b> ' + (t === 'massa' ? 'si ottengono al massimo' : 'restano alla fine') + '?' + massemol(q.r.concat(t === 'massa' ? [F] : [])), numero: x, toll: t === 'massa' ? 0.015 : 0.03, unita: 'g', etichetta: 'Massa', spiega: metodoGrammi(q, m, {}).slice(0, 4 + (t === 'avanzo' ? q.r.length - 1 : 0)).join(' ') };
 }
 if (t === 'servono') {
  q = scegli(PIU, r); i = Math.floor(r() * q.r.length); do { j = Math.floor(r() * q.r.length); } while (i === j); var a = arr3(scegli([0.05, 0.1, 0.2, 0.25, 0.5, 1, 2], r) * M(q.r[i]) * scegli([1, 1.1, 1.3, 1.7], r)), nA = a / M(q.r[i]), nB = nA * q.c[j] / q.c[i];
  return { tipo: t, e: 'grammi', q: q, m: q.r.map(function (f, k) { return nA / q.c[i] * q.c[k] * M(f); }), i: i, j: j, testo: 'Reazione ' + eqTesto(q) + '. Quanti grammi di <b>' + B(q.r[j]) + '</b> servono per consumare del tutto <b>' + n3(a) + ' g di ' + B(q.r[i]) + '</b>?' + massemol([q.r[i], q.r[j]]), numero: nB * M(q.r[j]), toll: 0.015, unita: 'g', etichetta: 'Massa', spiega: 'Bilanciata: ' + scrivi(q) + '. ' + n3(a) + '/' + mm(q.r[i]) + ' = ' + n4(nA) + ' mol di ' + B(q.r[i]) + '; ' + n4(nA) + rapp(q.c[j], q.c[i]) + ' = ' + n4(nB) + ' mol di ' + B(q.r[j]) + '; · ' + mm(q.r[j]) + ' = <b>' + n3(nB * M(q.r[j])) + ' g</b>. Se ne metti di meno il limitante diventa ' + B(q.r[j]) + '.' };
 }
 /* resa */
 do { q = scegli(CASI.filter(function (w) { return !w.duro && w.id !== 'C-07062024-2' && w.id !== 'g-ca'; }), r); i = 0; if (q.r.length > 1) i = Math.floor(r() * 2); } while (0);
 var mA = arr3(scegli([0.05, 0.1, 0.2, 0.25, 0.5, 1], r) * M(q.r[i]) * scegli([1, 1.2, 1.5], r)), P = q.p[q.k], cP = q.c[q.r.length + q.k], teo = mA / M(q.r[i]) * cP / q.c[i] * M(P), y = 0.5 + Math.floor(r() * 46) / 100, mP = arr3(teo * y), pc = 100 * mP / teo, pT = function (v) { return String(Math.round(v)); };
 O = percentuali(pc, [100 * mP / mA, 100 * M(P) / M(q.r[i]), 100 - pc, 100 * mP / M(P) / (mA / M(q.r[i])), pc * q.c[i] / cP], r);
 return { tipo: 'resa', e: 'grammi', q: q, m: q.r.map(function (f, k) { return k === i ? mA : mA / M(q.r[i]) / q.c[i] * q.c[k] * M(f) * 1.4; }), i: i, resa: pc / 100, testo: 'Da <b>' + n3(mA) + ' g di ' + B(q.r[i]) + '</b>' + (q.r.length > 1 ? ' (' + B(q.r[1 - i]) + ' è in eccesso)' : '') + ' si ottengono <b>' + n3(mP) + ' g di ' + B(P) + '</b> secondo ' + eqTesto(q) + '. La resa percentuale è circa:' + massemol([q.r[i], P]), giusta: pT(pc), opzioni: O.map(function (s) { return [s, s + '%']; }),
  spiega: 'Resa teorica: ' + n3(mA) + '/' + mm(q.r[i]) + rapp(cP, q.c[i]) + ' · ' + mm(P) + ' = ' + n4(teo) + ' g. Resa = ottenuto ÷ teorico = ' + n3(mP) + '/' + n4(teo) + ' = <b>' + pT(pc) + '%</b>. Dividere ' + n3(mP) + ' per ' + n3(mA) + ' non serve: sono sostanze diverse.' };
}

/* ================================================================ parte con il DOM ================================================================ */
function mount(el, esito, dati) {
 var O = L.ogg, h = L.h, Mol = g.ChiMol, C0 = L.COL, S, G, geo = {}, cur = {}, SER = L.SERIE, SCURO = '#0b1020', INK = '#0a1024', CG = C0.s, CO = '#ff9a3c', C1 = '#3ccf8e', CH = '#cdd7f6';
 var st = { e: 'pacchi', q: MOL[0], N: [10, 7], k: 0, kv: 0, ord: 1, corre: false, m: [], um: 'g', resa: 1, pur: 1, x: 0, cop: false, tipo: '', nasc: [], fz: {} };
 var Bn = L.banco(el, { intro: 'Finisce prima chi può far avvenire la reazione <b>meno volte</b>, non chi pesa di meno. Mettilo in fila con le molecole, poi rifai lo stesso conto con i grammi del compito.', modi: ['esplora', 'prevedi', 'sfida'], onModo: function (m) { modi(m); } });
 function fig(f) { return String(f).replace(/([A-Za-z)])(\d+)/g, '$1_{$2}'); }
 function entra(t, w, a, min) { var d = a.d, b = {}, k; while (d > (min || 12) && S.largo(t, { d: d, p: a.p }) > w) d -= 0.5; for (k in a) b[k] = a[k]; b.d = d; return b; }
 function equa(q, cx, y, w, d) { var t = q.sp.map(function (f, i) { return (q.c[i] === 1 ? '' : q.c[i] + ' ') + fig(f); }), nr = q.r.length, P = []; if (st.cop && !st.fz.bil) t = q.sp.map(fig); t.forEach(function (s, i) { if (i) P.push([i === nr ? ' → ' : ' + ', C0.mu]); var m = /^(\d+ )(.*)$/.exec(s); if (m) { P.push([m[1], CG]); P.push([m[2], C0.tx]); } else P.push([s, C0.tx]); }); function largo() { return P.reduce(function (s, p) { return s + S.largo(p[0], { d: d, p: 700 }); }, 0); } while (d > 12.5 && largo() > w) d -= 0.5; var X = cx - largo() / 2; P.forEach(function (p) { S.scrivi(p[0], X, y, { d: d, p: 700, c: p[1] }); X += S.largo(p[0], { d: d, p: 700 }); }); }
 function dolce(u) { u = L.limita(u, 0, 1); return u * u * (3 - 2 * u); }
 function caso1(j, s) { var v = Math.sin(j * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }
 function disegna(S) { S.fondo(); if (st.e === 'grammi') figGrammi(S); else figPacchi(S); }

 /* ----- molecole in colonna: ogni colonna è una volta ----- */
 /* posti di c molecole in una casella w × hh: quante file conviene fare */
 function posti(f, c, w, hh) { var m = Mol.misura(f), best = { r: 0 }; for (var z = 1; z <= c; z++) { var co = Math.ceil(c / z), r = Math.min((w - 3) / co / (2 * m[0]), (hh - 4) / z / (2 * m[1])); if (r > best.r + 1e-6) best = { r: r, z: z, co: co }; } best.m = m; return best; }
 function posto(b, c, s, r) { var ri = Math.floor(s / b.co), nri = Math.min(b.co, c - ri * b.co), co = s % b.co; return [(co - (nri - 1) / 2) * (2 * b.m[0] * r + 1.5), (ri - (Math.ceil(c / b.co) - 1) / 2) * (2 * b.m[1] * r + 1.5)]; }
 function figPacchi(S) {
  var l = !S.stretta, x = S.x, q = st.q, nr = q.r.length, np = q.p.length, N = st.N, P = pacchi(q, N), cop = st.cop, k = cop ? 0 : st.k, or = st.ord, i, j, s, t = P.volte;
  var Z = l ? { x0: 126, cw: 64, y0: 78, h: 326, xr: 680, fine: 812, cx: 410 } : { x0: 64, cw: 32.5, y0: 64, h: 304, xr: 338, fine: 416, cx: 210 }, W = Z.cw * VOLTE, vuoto = l ? 34 : 30, rh = (Z.h - vuoto) / (nr + np), yR = Z.y0 + nr * rh, yM = yR + vuoto / 2, yP = yR + vuoto;
  geo.Z = Z; geo.yM = yM; geo.rh = rh; equa(q, Z.cx, l ? 28 : 19, l ? 780 : 408, l ? 23 : 17);
  /* un raggio solo per tutte le molecole */
  var PS = q.sp.map(function (f, i) { return posti(f, q.c[i], Z.cw - 4, rh - 6); }), r = Math.min.apply(null, PS.map(function (b) { return b.r; }).concat([l ? 13 : 8.5])); function ys(i) { return i < nr ? Z.y0 + (i + 0.5) * rh : yP + (i - nr + 0.5) * rh; }
  /* colonne */
  if (!cop) for (j = 0; j < VOLTE; j++) {
   var pieno = j < t, parte = !pieno && q.r.some(function (f, i) { return N[i] > j * q.c[i]; }), fatta = k >= j + 1 - 1e-6, X = Z.x0 + j * Z.cw; x.save(); x.globalAlpha = or; S.tondo(X + 2, Z.y0, Z.cw - 4, nr * rh, 9); x.fillStyle = fatta ? 'rgba(60,207,142,.07)' : pieno ? 'rgba(90,140,255,.14)' : 'rgba(159,180,255,.03)'; x.fill(); x.lineWidth = 1.5; x.strokeStyle = fatta ? 'rgba(60,207,142,.45)' : pieno ? 'rgba(120,160,255,.75)' : parte ? 'rgba(255,154,60,.6)' : 'rgba(159,180,255,.12)'; if (!pieno) x.setLineDash([4, 4]); x.stroke(); x.setLineDash([]);
   if (pieno) { S.tondo(X + 2, yP, Z.cw - 4, np * rh, 9); x.fillStyle = fatta ? 'rgba(60,207,142,.13)' : 'rgba(159,180,255,.03)'; x.fill(); x.strokeStyle = fatta ? 'rgba(60,207,142,.6)' : 'rgba(159,180,255,.18)'; x.stroke(); } x.restore();
   if (or > 0.5) S.scrivi(fatta ? '✓' : String(j + 1), X + Z.cw / 2, Z.y0 - (l ? 9 : 8), { a: 'center', d: l ? 14 : 13, p: 700, c: fatta ? C1 : pieno ? CH : C0.mu });
  } if (!cop && or > 0.5) S.scrivi('volta', Z.x0 - (l ? 12 : 8), Z.y0 - (l ? 9 : 8), { a: 'right', d: 13, c: C0.mu });
  if (cop || or < 1) { x.save(); x.globalAlpha = cop ? 1 : 1 - or; x.strokeStyle = 'rgba(159,180,255,.5)'; x.lineWidth = 2; S.tondo(Z.x0 + 2, Z.y0, W - 4, nr * rh, 14); x.fillStyle = 'rgba(70,110,220,.1)'; x.fill(); x.stroke(); x.restore(); }
  /* molecole mescolate: caselle uguali per tutte, in ordine sparso */
  var tot = N.reduce(function (a, b) { return a + b; }, 0), mw = Math.max.apply(null, q.r.map(function (f) { return Mol.misura(f)[0]; })) * 2 * r + 3, mh = Math.max.apply(null, q.r.map(function (f) { return Mol.misura(f)[1]; })) * 2 * r + 3, col = Math.max(1, Math.min(Math.floor((W - 14) / mw), Math.ceil(Math.sqrt(tot * (W / mw) / (nr * rh / mh))))), rig = Math.ceil(tot / col), mix = [];
  for (i = 0; i < col * rig; i++) mix.push(i); mix.sort(function (a, b) { return caso1(a, 3) - caso1(b, 3); }); var u = 0;
  q.r.forEach(function (f, i) {
   var y = ys(i), c = q.c[i]; for (s = 0; s < N[i]; s++, u++) {
    j = Math.floor(s / c); var in1 = N[i] - j * c, o = posto(PS[i], c, s % c, r), xa = Z.x0 + (j + 0.5) * Z.cw + o[0], ya = y + o[1], gg = mix[u], xm = Z.x0 + 7 + (W - 14) * ((gg % col) + 0.5) / col + (caso1(u, 7) - 0.5) * Math.min(26, (W - 14) / col - mw * 0.8), ym = Z.y0 + 4 + (nr * rh - 8) * (Math.floor(gg / col) + 0.5) / rig + (caso1(u, 8) - 0.5) * Math.min(26, (nr * rh - 8) / rig - mh * 0.8);
    var F = j < t ? L.limita(k - j, 0, 1) : 0, a = 1, yy = ya, av = !cop && or === 1 && k >= t - 1e-6 && t > 0 && j >= t; if (F > 0) { a = Math.max(0.1, 1 - F * 1.15); yy = F < 1 ? ya + (yM - ya) * dolce(F) : ya; }
    x.save(); x.globalAlpha = a; Mol.unita(S, f, xm + (xa - xm) * or, ym + (yy - ym) * or, r, (caso1(u, 5) - 0.5) * 5 * (1 - or)); x.restore();
    if (av) { x.save(); x.strokeStyle = CG; x.lineWidth = 1.6; x.setLineDash([3, 3]); x.beginPath(); x.ellipse(xa, ya, PS[i].m[0] * r + 2, PS[i].m[1] * r + 2, 0, 0, 7); x.stroke(); x.restore(); }
   }
  });
  if (cop) S.paragrafo(st.tipo === 'aggiungi' ? 'Ogni disegno vale 1 mol. Chi finisce prima?' : 'Tutte mescolate: quante volte può avvenire la reazione?', Z.x0 + W / 2, yP + 26, W - 20, { a: 'center', d: l ? 18 : 15, p: 600, c: CH });
  /* prodotti */
  else q.p.forEach(function (f, i) { var y = ys(nr + i), c = q.c[nr + i]; for (j = 0; j < t && k > j; j++) { var F = L.limita(k - j, 0, 1), e = dolce((F - 0.35) / 0.65); if (e <= 0) continue; for (s = 0; s < c; s++) { var o = posto(PS[nr + i], c, s, r); x.save(); x.globalAlpha = Math.min(1, e * 1.2); Mol.unita(S, f, Z.x0 + (j + 0.5) * Z.cw + o[0], yM + (y + o[1] - yM) * e, r); x.restore(); } } });
  /* linea della reazione */
  if (!cop && or === 1) {
   S.riga(Z.x0, yM, Z.x0 + W, yM, 'rgba(159,180,255,.25)', 4); if (t) { S.riga(Z.x0, yM, Z.x0 + t * Z.cw, yM, 'rgba(159,180,255,.55)', 4); S.riga(Z.x0, yM, Z.x0 + k * Z.cw, yM, CG, 4); }
   j = Math.floor(k); var ff = k - j; if (ff > 0.25 && ff < 0.8) { var aa = (ff - 0.25) / 0.55; x.save(); x.strokeStyle = 'rgba(255,240,170,' + (1 - aa) + ')'; x.lineWidth = 3; x.beginPath(); x.arc(Z.x0 + (j + 0.5) * Z.cw, yM, 6 + (l ? 30 : 17) * aa, 0, 7); x.stroke(); x.restore(); }
   if (l) S.scrivi(t ? Math.round(k * 10) % 10 ? '' : Math.round(k) + (Math.round(k) === 1 ? ' volta su ' : ' volte su ') + t : 'non può avvenire', Z.xr, yM + 5, { d: 14, p: 600, c: CH }); else S.scrivi(t ? Math.floor(k + 1e-6) + ' su ' + t : '0 volte', Z.xr, yM + 5, { d: 13.5, p: 600, c: CH });
  }
  /* nomi a sinistra, conti a destra */
  q.sp.forEach(function (f, i) {
   var y = ys(i), n = i < nr ? N[i] : Math.floor(k + 1e-6) * q.c[i], TF = fig(f), des = i >= nr; if (des && cop) { S.scrivi(l ? '? ' + TF : TF, l ? Z.x0 - 12 : 4, y + 5, entra(l ? '? ' + TF : TF, l ? 108 : 58, { a: l ? 'right' : undefined, d: l ? 17 : 14, p: 700 })); return; }
   if (l) { var wn = S.largo(n + ' ', { d: 20, p: 700 }), a = entra(TF, 104 - wn, { d: 18, p: 700, a: 'right' }); S.scrivi(TF, Z.x0 - 12, y + 6, a); S.scrivi(n + ' ', Z.x0 - 12 - S.largo(TF, { d: a.d, p: 700 }), y + 6, { a: 'right', d: 20, p: 700, c: CG }); } else { S.scrivi(String(n), 4, y - 4, { d: 17, p: 700, c: CG }); S.scrivi(TF, 4, y + 13, entra(TF, 58, { d: 14, p: 700 })); }
   if (cop || or < 1) return; var yt = l ? y : y - 4;
   if (!des) { var li = P.lim.indexOf(i) >= 0, av = P.av[i], T2 = P.insieme ? 'finiscono insieme' : li ? (l ? 'finisce prima' : 'limitante') : 'avanza' + (av === 1 ? ' ' : 'no ') + av, v = P.v[i], vs = v % 1 ? n3(v).replace(/0+$/, '') : String(v); var T1 = N[i] + ' ÷ ' + q.c[i] + ' = ' + vs; S.scrivi(T1, Z.xr, yt - 3, entra(T1, Z.fine - Z.xr, { d: l ? 17 : 14, p: 700, c: li ? CO : C0.tx })); if (P.insieme && !l) T2 = 'insieme'; S.scrivi(T2, Z.xr, yt + (l ? 17 : 14), entra(T2, Z.fine - Z.xr, { d: l ? 14.5 : 13, p: 700, c: li ? CO : CG })); }
   else { var T3 = Math.floor(k + 1e-6) + ' × ' + q.c[i] + ' = ' + n; S.scrivi(T3, Z.xr, y + 5, entra(T3, Z.fine - Z.xr, { d: l ? 17 : 14, p: 700, c: n ? C1 : C0.mu })); }
  });
  /* in una riga che cosa è successo */
  if (!cop) { var T = or < 1 ? (l ? 'Mescolate così non si capisce chi finisce prima: mettile in fila.' : 'Così non si capisce: mettile in fila.') : !t ? 'Manca qualcosa: non riempi nemmeno una colonna.' : k >= t - 1e-6 ? (P.insieme ? 'Finiti tutti e due insieme: non avanza niente.' : 'Finito ' + fig(q.r[P.lim[0]]) + ': la reazione si ferma.') : P.insieme ? 'Riempiono le stesse colonne: finiranno insieme.' : fig(q.r[P.lim[0]]) + ' riempie meno colonne: è il limitante.'; S.scrivi(T, Z.cx, l ? 428 : 394, entra(T, l ? 780 : 408, { a: 'center', d: l ? 16.5 : 14.5, p: 700, c: k >= t - 1e-6 && t ? C1 : CG })); }
 }

 /* ----- gli stessi conti con i grammi ----- */
 function strisce(X, Y, w, hh, col, passo) { var x = S.x; if (w < 1) return; x.save(); S.tondo(X, Y, w, hh, 4); x.clip(); x.fillStyle = O.rgba(O.parti(col), 0.28); x.fillRect(X, Y, w, hh); x.strokeStyle = O.rgba(O.parti(col), 0.95); x.lineWidth = 1.6; for (var a = X - hh; a < X + w; a += passo || 7) { x.beginPath(); x.moveTo(a, Y + hh); x.lineTo(a + hh, Y); x.stroke(); } x.restore(); }
 function barra(X, Y, w, hh, col) { var x = S.x; if (w <= 0) return; x.save(); x.fillStyle = col; S.tondo(X, Y, Math.max(2, w), hh, Math.min(4, hh / 2)); x.fill(); x.restore(); }
 function fondoB(X, Y, w, hh) { barra(X, Y, w, hh, 'rgba(159,180,255,.12)'); }
 function gMax(i) { var q = st.q; return st.mx[i]; }
 function scale() { var q = st.q; st.mx = q.r.map(function (f, i) { var esatto = perAvere(q, conto(q, q.m, { pur: q.pur }).teorica)[i]; return comodo(2.1 * Math.max(q.m[i], esatto)); }); }
 function comodo(v) { var p = Math.pow(10, Math.floor(Math.log10(v))), k = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]; for (var i = 0; i < k.length; i++) if (k[i] * p >= v * 0.999) return k[i] * p; return 10 * p; }
 function pesato(v) { return n3(v) + ' g'; }
 function cof(i) { return st.cop && !st.fz.bil ? '?' : st.q.c[i]; } /* se l’equazione è da bilanciare non si svela il coefficiente */
 function figGrammi(S) {
  var l = !S.stretta, x = S.x, q = st.q, nr = q.r.length, cop = st.cop, C = conto(q, st.m, { resa: st.resa, pur: st.pur }), i, nas = cop ? st.nasc : [];
  geo.m = []; equa(q, l ? 410 : 210, l ? 28 : 19, l ? 780 : 408, l ? 23 : 17);
  var gx = Math.max.apply(null, st.mx), nx = Math.max.apply(null, q.r.map(function (f, i) { return st.mx[i] / M(f); })), vx = Math.max.apply(null, q.r.map(function (f, i) { return st.mx[i] / M(f) / q.c[i]; })), yy, rh, fine;
  if (l) {
   rh = nr === 1 ? 100 : nr === 2 ? 82 : 58; var y0 = nr === 1 ? 104 : 72, X1 = 116, W1 = 178, X2 = 372, W2 = 150, X3 = 584, W3 = 222; S.scrivi('grammi', X1, y0 - 12, { d: 13.5, c: C0.mu }); S.scrivi('moli', X2, y0 - 12, { d: 13.5, c: C0.mu }); S.scrivi(nr > 1 ? 'moli ÷ coefficiente = quante volte' : 'moli ÷ coefficiente', X3, y0 - 12, { d: 13.5, c: C0.mu });
   q.r.forEach(function (f, i) {
    var y = y0 + i * rh, yb = y + 21, hb = 17, m = st.m[i], TF = fig(f), mi = Mol.misura(f), ru = Math.min(11, (rh - 28) / 2 / mi[1], 44 / mi[0]); Mol.unita(S, f, 56, y + 2 + mi[1] * ru, ru); S.scrivi(TF, 56, y + 2 + 2 * mi[1] * ru + 16, entra(TF, 96, { a: 'center', d: 16.5, p: 700 }));
    if (nas.indexOf(i) >= 0) { S.scrivi('? g', X1, y + 14, { d: 18, p: 700, c: CG }); fondoB(X1, yb, W1, hb); } else { S.scrivi(pesato(m), X1, y + 14, { d: 17, p: 700 }); fondoB(X1, yb, W1, hb); if (st.pur < 1 && !i) { barra(X1, yb, W1 * m * st.pur / gx, hb, SER[i]); strisce(X1 + W1 * m * st.pur / gx, yb, W1 * m * (1 - st.pur) / gx, hb, '#9aa6cf'); } else barra(X1, yb, W1 * m / gx, hb, SER[i]); }
    S.scrivi('÷ ' + mm(f), (X1 + W1 + X2) / 2 + 2, yb + 13, { a: 'center', d: 14, c: CH }); S.scrivi('÷ ' + cof(i), (X2 + W2 + X3) / 2, yb + 13, { a: 'center', d: 14, c: CH }); geo.m.push({ i: i, x: X1 + W1 * m / gx, y: yb + hb / 2, w: W1 });
    if (cop) { S.scrivi('? mol', X2, y + 14, { d: 17, p: 700, c: CG }); fondoB(X2, yb, W2, hb); S.scrivi('?', X3, y + 14, { d: 17, p: 700, c: CG }); fondoB(X3, yb, W3, hb); return; }
    S.scrivi(n4(C.n[i]) + ' mol', X2, y + 14, { d: 16, p: 600 }); fondoB(X2, yb, W2, hb); barra(X2, yb, W2 * C.n[i] / nx, hb, SER[i]);
    var li = C.lim.indexOf(i) >= 0 && nr > 1, Tl = C.insieme && nr > 1 ? (i ? '' : 'finiscono insieme') : li ? 'finisce prima' : ''; var wv = S.scrivi(n4(C.v[i]), X3, y + 14, { d: 17, p: 700, c: C.insieme && nr > 1 ? C1 : li ? CO : C0.tx }); wv = S.largo(n4(C.v[i]), { d: 17, p: 700 }); if (Tl) S.scrivi(Tl, X3 + wv + 12, y + 14, { d: 14.5, p: 700, c: C.insieme ? C1 : CO }); fondoB(X3, yb, W3, hb); barra(X3, yb, W3 * C.xi / vx, hb, SER[i]); if (C.v[i] > C.xi * 1.001) { strisce(X3 + W3 * C.xi / vx, yb, W3 * (C.v[i] - C.xi) / vx, hb, SER[i]); }
   });
   if (!cop && nr > 1) q.r.forEach(function (f, i) { S.riga(X3 + W3 * C.xi / vx, y0 + i * rh + 17, X3 + W3 * C.xi / vx, y0 + i * rh + 42, '#fff', 2.5); }); yy = y0 + nr * rh + 10;
  } else {
   rh = nr === 1 ? 104 : nr === 2 ? 92 : 68; var y1 = nr === 1 ? 62 : 32, XB = 48, WB = 246, dz = nr === 3 ? 16 : 23;
   q.r.forEach(function (f, i) {
    var y = y1 + i * rh, TF = fig(f), li = !cop && !C.insieme && nr > 1 && C.lim.indexOf(i) >= 0, m = st.m[i], R; S.scrivi(TF, 6, y + 12, { d: 15, p: 700 }); if (li) S.scrivi('finisce prima', 414, y + 12, { a: 'right', d: 14, p: 700, c: CO }); if (!cop && C.insieme && nr > 1 && !i) S.scrivi('finiscono insieme', 414, y + 12, { a: 'right', d: 14, p: 700, c: C1 });
    R = [['g', nas.indexOf(i) >= 0 ? null : m, gx, nas.indexOf(i) >= 0 ? '? g' : pesato(m)], ['mol', cop ? null : C.n[i], nx, cop ? '? mol' : n4(C.n[i]) + ' mol'], ['÷ ' + cof(i), cop ? null : C.v[i], vx, cop ? '?' : n4(C.v[i])]];
    R.forEach(function (w, z) { var yb = y + 18 + z * dz; S.scrivi(w[0], 6, yb + 11, { d: 13, c: C0.mu }); fondoB(XB, yb + 1, WB, 10); if (w[1] !== null) { if (z === 2) { barra(XB, yb + 1, WB * C.xi / vx, 10, SER[i]); strisce(XB + WB * C.xi / vx, yb + 1, WB * (w[1] - C.xi) / vx, 10, SER[i], 5); if (nr > 1) S.riga(XB + WB * C.xi / vx, yb - 2, XB + WB * C.xi / vx, yb + 14, '#fff', 2); } else barra(XB, yb + 1, WB * w[1] / w[2], 10, SER[i]); } S.scrivi(w[3], 414, yb + 11, { a: 'right', d: 13.5, p: 700, c: w[1] === null ? CG : z === 2 && li ? CO : C0.tx }); if (!z) geo.m.push({ i: i, x: XB + WB * m / gx, y: yb + 6, w: WB }); });
   }); yy = y1 + nr * rh + 6;
  }
  if (cop) { S.paragrafo('Fai i conti sul foglio: moli, moli ÷ coefficiente, chi finisce prima. Qui compare tutto dopo la risposta.', l ? 410 : 210, yy + (l ? 50 : 34), l ? 560 : 380, { a: 'center', d: l ? 18 : 15, p: 600, c: CH }); return; }
  /* la massa si conserva: prima e dopo lunghi uguali */
  var XA = l ? 72 : 48, WA = l ? 640 : 280, hA = l ? 27 : 20, tot = C.prima, seg = [], segP = q.r.map(function (f, i) { return [f, st.m[i] * (i ? 1 : st.pur), SER[i], 0]; }); if (C.imp) segP.push(['impurità', C.imp, '#9aa6cf', 2]);
  q.p.forEach(function (f, i) { seg.push([f, C.pm[i], SER[nr + i], 0]); }); q.r.forEach(function (f, i) { if (C.am[i] && !(C.insieme && C.am[i] < 0.004 * tot)) seg.push([f, C.am[i], SER[i], 1]); }); if (C.imp) seg.push(['impurità', C.imp, '#9aa6cf', 2]);
  [['prima', segP], ['dopo', seg]].forEach(function (R, k) {
   var y = yy + k * (hA + (l ? 9 : 6)), X = XA; S.scrivi(R[0], l ? 14 : 6, y + hA / 2 + 5, { d: l ? 15 : 13.5, p: 600 }); R[1].forEach(function (w) { var ww = WA * w[1] / tot, n = w[3] === 2 ? w[0] : fig(w[0]); if (w[3]) strisce(X, y, ww - 1, hA, w[2]); else barra(X, y, ww - 1.5, hA, w[2]); var dd = l ? 14.5 : 12.5; if (S.largo(n, { d: dd, p: 700 }) < ww - 8) S.scrivi(n, X + ww / 2, y + hA / 2 + 5, { a: 'center', d: dd, p: 700, c: w[3] ? '#fff' : INK, o: w[3] ? SCURO : undefined, w: 4 }); X += ww; }); S.scrivi((k ? '= ' : '') + pesato(tot), l ? 806 : 414, y + hA / 2 + 5, { a: 'right', d: l ? 15.5 : 13.5, p: 700, c: k ? C1 : C0.tx });
  });
  /* elenco di quello che c'è dopo */
  var yl = yy + 2 * hA + (l ? 30 : 23), xl = l ? 72 : 6, dl = l ? 14.5 : 13, lim = l ? 806 : 414; seg.forEach(function (w, i) { var a = (w[3] === 1 ? 'avanza ' : '') + (w[3] === 2 ? w[0] : fig(w[0])) + ' ', b = pesato(w[1]), ww = S.largo(a, { d: dl, p: 600 }) + S.largo(b, { d: dl, p: 700 }) + 16; if (xl + ww > lim && i) { xl = l ? 72 : 6; yl += l ? 20 : 17; } if (w[3]) strisce(xl, yl - 9, 10, 10, w[2], 4); else barra(xl, yl - 9, 10, 10, w[2]); S.scrivi(a, xl + 14, yl, { d: dl, p: 600, c: w[3] ? CG : C0.tx }); S.scrivi(b, xl + 14 + S.largo(a, { d: dl, p: 600 }), yl, { d: dl, p: 700, c: w[3] ? CG : C0.tx }); xl += ww + (l ? 14 : 8); });
  /* resa */
  var yr = yl + (l ? 30 : 18), F = fig(q.p[q.k]), xr = l ? 210 : 96, wr = l ? 330 : 150, hr = l ? 22 : 16, ir = nr + q.k; S.scrivi(l ? F + ' raccolto' : F, l ? 14 : 6, yr + hr / 2 + 5, entra(l ? F + ' raccolto' : F, l ? 186 : 84, { d: l ? 15.5 : 13.5, p: 700 })); x.save(); x.strokeStyle = 'rgba(230,236,255,.75)'; x.lineWidth = 1.5; x.setLineDash([4, 3]); S.tondo(xr, yr, wr, hr, 5); x.stroke(); x.restore(); barra(xr, yr, wr * st.resa, hr, SER[ir]); geo.resa = { x: xr, w: wr, y: yr + hr / 2 };
  var Tr = pesato(C.reale) + (l ? ' su ' + pesato(C.teorica) : '') + ', resa ' + Math.round(st.resa * 1000) / 10 + '%'; Tr = Tr.replace(/(\d)\.(\d)/, '$1,$2'); S.scrivi(Tr, l ? 806 : 414, yr + hr / 2 + 5, entra(Tr, l ? 250 : 156, { a: 'right', d: l ? 15.5 : 13.5, p: 700 }));
 }

 S = L.scena({ nome: 'Reagente limitante e resa', file: 'limitante', larga: [820, 440], stretta: [420, 404], riserva: 78, animata: true, quota: 0.5, disegna: disegna,
  passo: function (dt) { if (st.corre) { var t = pacchi(st.q, st.N).volte; st.k = Math.min(t, st.k + dt / 1.15); if (st.k >= t) st.corre = false; if (Math.floor(st.k + 1e-6) !== st.kv || !st.corre) segnaK(); } },
  daCapo: function () { if (st.e !== 'pacchi') return; st.ord = 1; st.k = 0; st.corre = true; segnaK(); },
  descrivi: function () {
   if (st.cop) return 'Risposta coperta: rispondi alla domanda.'; var q = st.q;
   if (st.e === 'pacchi') { var P = pacchi(q, st.N), k = Math.floor(st.k + 1e-6); return scrivi(q) + '. ' + q.r.map(function (f, i) { return st.N[i] + ' ' + B(f) + ' riempiono ' + n3(P.v[i]).replace(/,?0+$/, '') + ' colonne'; }).join(', ') + '. La reazione può avvenire ' + P.volte + ' volte, ne è avvenuta ' + k + '. ' + (P.insieme ? 'Finiscono insieme.' : 'Limitante: ' + B(q.r[P.lim[0]]) + '.'); }
   var C = conto(q, st.m, { resa: st.resa, pur: st.pur }); return scrivi(q) + '. ' + q.r.map(function (f, i) { return B(f) + ' ' + pesato(st.m[i]) + ', ' + n4(C.n[i]) + ' mol, diviso ' + q.c[i] + ' fa ' + n4(C.v[i]); }).join('; ') + '. ' + (q.r.length > 1 ? C.insieme ? 'Finiscono insieme. ' : 'Limitante: ' + B(q.r[C.lim[0]]) + '. ' : '') + 'Si formano al massimo ' + pesato(C.teorica) + ' di ' + B(q.p[q.k]) + (st.resa < 1 ? ', se ne raccolgono ' + pesato(C.reale) : '') + '.';
  },
  maniglie: function () {
   if (st.cop) return []; var q = st.q;
   if (st.e === 'pacchi') {
    if (st.ord < 1) return []; var Z = geo.Z, H = [], t = pacchi(q, st.N).volte; if (!Z) return [];
    if (!st.fz.N) q.r.forEach(function (f, i) { H.push({ id: 'n' + i, nome: 'Molecole di ' + B(f), x: Z.x0 + Math.min(VOLTE, Math.ceil(st.N[i] / q.c[i] - 1e-9)) * Z.cw + (S.stretta ? 1 : 12), y: Z.y0 + (i + 0.5) * geo.rh, r: S.stretta ? 10 : 11, segno: S.stretta ? 8 : 11, verso: 'x', cursore: 'ew-resize', inizio: function () { st.acc = 0; }, muovi: function (X, Y, dx) { st.acc += dx; var p = Z.cw / q.c[i], z; while (Math.abs(st.acc) >= p) { z = st.acc > 0 ? 1 : -1; st.acc -= z * p; mettiN(i, st.N[i] + z); } }, passo: function (dx, dy, b) { mettiN(i, st.N[i] + (dx - dy) * (b ? q.c[i] : 1)); }, valore: function () { return String(st.N[i]); } }); });
    if (t) H.push({ id: 'k', nome: 'Volte che è avvenuta', x: Z.x0 + st.k * Z.cw, y: geo.yM, r: S.stretta ? 10 : 11, verso: 'x', cursore: 'ew-resize', muovi: function (X) { st.corre = false; st.k = L.limita((X - Z.x0) / Z.cw, 0, t); segnaK(); }, fine: function () { vaiK(Math.round(st.k)); }, passo: function (dx, dy, b) { vaiK(L.limita(Math.round(st.k) + (dx - dy) * (b ? t : 1), 0, t)); }, valore: function () { return Math.round(st.k) + ' su ' + t; } }); return H;
   }
   var gx = Math.max.apply(null, st.mx), A = (geo.m || []).filter(function (w) { return !(st.fz.m && st.fz.m[w.i]); }).map(function (w) { return { id: 'm' + w.i, nome: 'Massa di ' + B(q.r[w.i]), x: w.x, y: w.y, r: S.stretta ? 9 : 11, segno: S.stretta ? 8 : 11, verso: 'x', cursore: 'ew-resize', dentro: true, muovi: function (X, Y, dx) { mettiM(w.i, st.m[w.i] + dx / w.w * gx, true); }, passo: function (dx, dy, b) { mettiM(w.i, st.m[w.i] + (dx - dy) * passoM(w.i) * (b ? 10 : 1)); }, valore: function () { return pesato(st.m[w.i]); } }; });
   if (geo.resa && !st.fz.resa) A.push({ id: 'resa', nome: 'Resa', x: geo.resa.x + geo.resa.w * st.resa, y: geo.resa.y, r: S.stretta ? 9 : 11, segno: S.stretta ? 8 : 11, verso: 'x', cursore: 'ew-resize', muovi: function (X) { mettiResa(Math.round((X - geo.resa.x) / geo.resa.w * 100) / 100); }, passo: function (dx, dy, b) { mettiResa(st.resa + (dx - dy) * (b ? 0.1 : 0.01)); }, valore: function () { return Math.round(st.resa * 100) + '%'; } }); return A;
  } });
 Bn.sx.appendChild(S.el);
 var R1 = L.letture('abcd'.split('').map(function (k) { return { id: k, nome: k }; })); Bn.sx.appendChild(R1.el);
 G = L.grafico({ nome: 'grafico della massa di prodotto', alto: 206, x: { nome: 'x', min: 0, max: 1 }, y: { nome: 'y' }, serie: [], onx: function (v) { if (st.e === 'grammi' && !st.cop && !(st.fz.m && st.fz.m[st.x])) mettiM(st.x, v); } }); Bn.sx.appendChild(G.el);
 function passoM(i) { return Math.pow(10, Math.floor(Math.log10(st.mx[i])) - 2); }
 function grafico() {
  var si = st.e === 'grammi' && !st.cop; G.el.style.display = si ? '' : 'none'; if (!si) return; var q = st.q, nr = q.r.length, j = st.x, o = { pur: st.pur, resa: 1 }, con = function (v) { var m = st.m.slice(); m[j] = Math.max(v, 1e-12); return conto(q, m, o); }, C = conto(q, st.m, o), F = q.p[q.k];
  var serie = [{ id: 'p', nome: B(F) + ' (al massimo)', breve: B(F), colore: SER[nr + q.k], f: function (v) { return con(v).teorica; } }]; if (nr > 1) q.r.forEach(function (f, i) { serie.push({ id: 'a' + i, nome: 'avanza ' + B(f), breve: B(f), colore: SER[i], tratto: [5, 4], f: function (v) { return con(v).am[i]; } }); });
  var altri = Math.min.apply(null, C.v.filter(function (v, i) { return i !== j; }).concat(nr > 1 ? [] : [NaN])), gi = altri * q.c[j] * M(q.r[j]) / (j ? 1 : st.pur), cima = 0; [0, gi || 0, st.mx[j]].forEach(function (v) { var c = con(v); cima = Math.max(cima, c.teorica); if (nr > 1) cima = Math.max(cima, Math.max.apply(null, c.am)); });
  G.metti({ titolo: 'Che cosa ottengo se cambio la massa di ' + B(q.r[j]), nome: 'Massa di prodotto e di reagenti che avanzano al variare della massa di ' + B(q.r[j]), x: { nome: B(q.r[j]), unita: 'g', min: 0, max: st.mx[j] }, y: { nome: 'massa', unita: 'g', min: 0, max: cima * 1.25, daZero: true }, serie: serie, segni: gi && gi < st.mx[j] ? [{ x: gi, nome: 'non avanza niente', colore: '#cdd7f6' }] : [], punti: [{ x: st.m[j], y: C.teorica, nome: 'adesso', colore: '#fff' }], fasce: [] });
 }
 function letture() {
  var c = st.cop, V, q = st.q;
  if (st.e === 'pacchi') { var P = pacchi(q, st.N), av = q.r.map(function (f, i) { return P.av[i] ? P.av[i] + ' ' + B(f) : ''; }).filter(Boolean); V = [['Può avvenire', c ? null : String(P.volte), P.volte === 1 ? 'volta' : 'volte'], ['Limitante', c ? null : P.insieme ? 'nessuno' : B(q.r[P.lim[0]]), ''], ['Prodotto alla fine', c ? null : P.pr[0] + ' ' + B(q.p[0]), ''], ['Avanza alla fine', c ? null : av.length ? av.join(', ') : 'niente', '']]; }
  else { var C = conto(q, st.m, { resa: st.resa, pur: st.pur }), a = []; q.r.forEach(function (f, i) { if (C.am[i] && !C.insieme) a.push(n3(C.am[i]) + ' g ' + B(f)); }); V = [['Limitante', c ? null : q.r.length < 2 ? B(q.r[0]) : C.insieme ? 'nessuno' : B(q.r[C.lim[0]]), ''], ['Al massimo', c ? null : n3(C.teorica), 'g ' + B(q.p[q.k])], ['Avanza', c ? null : a.length ? a.join(', ') : 'niente', ''], ['Raccolto', c ? null : n3(C.reale), 'g ' + B(q.p[q.k])]]; }
  'abcd'.split('').forEach(function (k, i) { R1.nome(k, V[i][0]); R1.metti(k, V[i][1], '', c ? '' : V[i][2]); });
 }
 var metodoEl = h('div');
 function aggiorna() { letture(); grafico(); if (!st.cop) L.passi(metodoEl, st.e === 'pacchi' ? metodoPacchi(st.q, st.N) : metodoGrammi(st.q, st.m, { resa: st.resa, pur: st.pur })); S.ridisegna(); }
 function mettiN(i, v) { v = L.limita(Math.round(v), 1, VOLTE * st.q.c[i]); if (v === st.N[i]) return; st.N = st.N.map(function (n, j) { return j === i ? v : n; }); st.corre = false; st.k = 0; st.kv = 0; if (cur.n && cur.n[i]) cur.n[i].metti(v); if (cur.k) { cur.k.limiti(0, Math.max(1, pacchi(st.q, st.N).volte)); cur.k.metti(0); } aggiorna(); }
 function segnaK() { st.kv = Math.floor(st.k + 1e-6); if (cur.k) cur.k.metti(st.kv); S.ridisegna(); }
 function vaiK(k) { st.corre = false; var a = st.k; if (a === k) return; S.scivola(520 * Math.min(4, Math.abs(k - a)), function (f) { st.k = a + (k - a) * f; if (Math.floor(st.k + 1e-6) !== st.kv) segnaK(); }, segnaK); }
 function mettiM(i, v, grezzo) { var p = passoM(i); v = L.limita(v, p, st.mx[i]); if (!grezzo) v = +v.toPrecision(4); st.m = st.m.map(function (m, j) { return j === i ? v : m; }); if (cur.m && cur.m[i]) cur.m[i].metti(st.um === 'g' ? +v.toPrecision(3) : +(v / M(st.q.r[i])).toPrecision(3)); aggiorna(); }
 function mettiResa(v) { st.resa = L.limita(v, 0.05, 1); if (cur.resa) cur.resa.metti(Math.round(st.resa * 100)); aggiorna(); }
 function inFila(s, poi) { var a = st.ord; st.corre = false; st.k = 0; S.animabile(st.e === 'pacchi' && !st.cop && s === 1); S.scivola(700, function (f) { st.ord = a + (s - a) * f; }, function () { st.ord = s; segnaK(); aggiorna(); if (poi) poi(); }); if (cur.fila) cur.fila.textContent = s ? 'Rimescola' : 'Metti in fila'; }

 /* ----- comandi ----- */
 var boxC = h('div', { style: 'display:contents' }), pE = L.scelta({ nome: 'Che cosa guardi', riga: true, opzioni: [['pacchi', 'Molecole in fila'], ['grammi', 'Grammi e resa']], val: 'pacchi', onch: function (e) { vai(e, {}); } });
 function vai(e, o) {
  S.scivola();
  st.e = e; pE.metti(e); geo = {}; st.corre = false; st.k = 0; st.kv = 0; S.animabile(e === 'pacchi' && !st.cop);
  if (e === 'pacchi') { st.q = o.q || mol(o.id || 's12'); st.N = (o.N || st.q.N).slice(); st.ord = o.ord === undefined ? 1 : o.ord; }
  else { st.q = o.q || caso(o.id || 'P3.3'); st.m = (o.m || st.q.m).slice(); st.resa = o.resa || (o.m ? 1 : st.q.resa); st.pur = o.pur || (o.m ? 1 : st.q.pur); st.x = o.x === undefined ? st.q.r.length > 1 ? 1 : 0 : o.x; st.um = o.um || 'g'; scale(); st.mx = st.mx.map(function (v, i) { return Math.max(v, comodo(1.05 * st.m[i])); }); }
  comandi(); aggiorna();
 }
 function nomeR(q) { return scrivi(q) + (q.da ? '  (' + q.da + ')' : ''); }
 function comandi() {
  boxC.innerHTML = ''; cur = {}; var f = st.fz, A = [], q = st.q; if (!f.exp) A.push(pE.el);
  if (st.e === 'pacchi') {
   if (!f.eq) A.push(L.menu({ nome: 'Reazione', opzioni: MOL.map(function (w) { return [w.id, nomeR(w)]; }), val: q.id, onch: function (v) { vai('pacchi', { id: v }); } }).el);
   cur.n = q.r.map(function (w, i) { return L.cursore({ nome: 'Molecole di ' + B(w), min: 1, max: VOLTE * q.c[i], passo: 1, val: st.N[i], testo: String, onch: function (v) { mettiN(i, v); } }); }); if (!f.N) cur.n.forEach(function (c) { A.push(c.el); });
   cur.k = L.cursore({ nome: 'Volte che è avvenuta', min: 0, max: Math.max(1, pacchi(q, st.N).volte), passo: 1, val: 0, testo: String, onch: function (v) { vaiK(Math.min(v, pacchi(st.q, st.N).volte)); } }); A.push(cur.k.el);
   if (!f.auto) { cur.fila = L.pulsante(st.ord ? 'Rimescola' : 'Metti in fila', function () { inFila(st.ord ? 0 : 1); }); A.push(h('div', { class: 'lb-riga' }, [L.pulsante('Fai avvenire tutto', function () { var va = function () { vaiK(pacchi(st.q, st.N).volte); }; if (st.ord < 1) inFila(1, va); else va(); }, { classe: 'pri' }), cur.fila])); }
  } else {
   if (!f.eq) A.push(L.menu({ nome: 'Reazione e dati', opzioni: CASI.map(function (w) { return [w.id, nomeR(w)]; }), val: q.id, onch: function (v) { vai('grammi', { id: v }); } }).el);
   if (!f.um) A.push(L.scelta({ nome: 'Scrivo i dati in', opzioni: [['g', 'grammi'], ['mol', 'moli']], val: st.um, onch: function (v) { st.um = v; comandi(); } }).el);
   cur.m = q.r.map(function (w, i) { var k = st.um === 'g' ? 1 : 1 / M(w), mx = st.mx[i] * k; return L.cursore({ nome: B(w), unita: st.um === 'g' ? 'g' : 'mol', numero: true, min: +(passoM(i) * k).toPrecision(2), max: +mx.toPrecision(3), passo: st.um === 'g' ? passoM(i) : +(passoM(i) * k).toPrecision(1), val: +(st.m[i] * k).toPrecision(3), testo: n3, onch: function (v) { mettiM(i, v / k); } }); }); cur.m.forEach(function (c, i) { if (!(f.m && f.m[i])) A.push(c.el); });
   if (q.r.length === 1 && !f.pur) A.push(L.cursore({ nome: 'Purezza del campione', unita: '%', min: 50, max: 100, passo: 1, val: Math.round(st.pur * 100), testo: String, onch: function (v) { st.pur = v / 100; aggiorna(); } }).el);
   if (!f.resa) { cur.resa = L.cursore({ nome: 'Resa', unita: '%', min: 5, max: 100, passo: 1, val: Math.round(st.resa * 100), testo: String, onch: function (v) { mettiResa(v / 100); } }); A.push(cur.resa.el); }
   if (!f.auto) A.push(h('div', { class: 'lb-riga' }, [q.r.length > 1 ? L.pulsante('Dosi esatte', function () { var i = conto(q, st.m, { pur: st.pur }).lim[0], xi = st.m[i] * (i ? 1 : st.pur) / M(q.r[i]) / q.c[i]; st.m = q.r.map(function (w, j) { return xi * q.c[j] * M(w) / (j ? 1 : st.pur); }); cur.m.forEach(function (c, j) { c.metti(+(st.um === 'g' ? st.m[j] : st.m[j] / M(q.r[j])).toPrecision(3)); }); aggiorna(); }, { titolo: 'Toglie l’eccesso: restano le quantità che finiscono insieme' }) : null, L.pulsante('Dati di partenza', function () { vai('grammi', { id: caso(q.id) ? q.id : 'P3.3' }); })]));
   if (q.r.length > 1 && !f.auto) A.push(L.scelta({ nome: 'Nel grafico cambia la massa di', opzioni: q.r.map(function (w, i) { return [String(i), B(w)]; }), val: String(st.x), onch: function (v) { st.x = +v; grafico(); } }).el);
  }
  if (A.length) boxC.appendChild(L.gruppo(null, A)); if (f.metodo) return; boxC.appendChild(L.gruppo('Come si fa nel compito', [metodoEl]));
  boxC.appendChild(L.gruppo('Come leggere la figura', [h('p', { class: 'lb-nt', html: st.e === 'pacchi' ? 'Ogni colonna è <b>una volta</b> della reazione: dentro ci sono tante molecole quanti sono i coefficienti. Chi riempie meno colonne finisce prima ed è il <b>limitante</b>; quello che sporge a destra avanza. Ogni disegno può valere anche 1 mol. Se la reazione è un <b>equilibrio</b> si ferma prima dell’ultima colonna, e allora anche un po’ di limitante resta.' : 'Da sinistra a destra ci sono i tre passaggi del compito: grammi, moli, moli ÷ coefficiente. Solo nell’ultima colonna si può confrontare: la riga bianca segna dove finisce il <b>limitante</b>, la parte a strisce avanza. Sotto, la massa totale è la stessa prima e dopo. La <b>resa</b> dice quanta parte del prodotto teorico si raccoglie davvero.' })], { chiuso: true }));
 }

 /* ----- modi ----- */
 function prepara(e, o, f) { return function () { st.fz = f; f.exp = 1; f.metodo = 1; vai(e, o); }; }
 function scorri(i, a) { var b = st.m[i]; S.scivola(900, function (f) { mettiM(i, b + (a - b) * f, true); }, function () { mettiM(i, a); }); }
 var FeMg = perAvere(caso('C-12012024-2'), 0)[0], CG1 = caso('C-12012024-2'), MgEs = 1800 / M('Fe2O3') * 3 * M('Mg'), CuA = (125 - 10) / M('AgNO3') / 2 * M('Cu'), D10 = perAvere(caso('P3.3'), 10);
 var SFIDE = [
  { nome: 'Leggi al contrario', testo: 'Alla fine ci sono <b>10 H₂O</b> e avanzano <b>2 O₂</b> (slide 9, p. 12). Quante molecole c’erano all’inizio?', prepara: prepara('pacchi', { id: 's12', N: [4, 4] }, { eq: 1, auto: 1 }), verifica: function () { var P = pacchi(st.q, st.N); return { ok: P.pr[0] === 10 && P.av[1] === 2 && !P.av[0], testo: P.pr[0] === 10 && P.av[1] === 2 && !P.av[0] ? '10 H₂ e 7 O₂.' : 'Così alla fine ci sono ' + P.pr[0] + ' H₂O e avanzano ' + P.av[0] + ' H₂ e ' + P.av[1] + ' O₂.' }; }, aiuto: '10 H₂O vengono da 5 volte: quanto O₂ si è consumato?', mostra: function () { mettiN(0, 10); mettiN(1, 7); vaiK(5); }, spiega: '5 volte consumano 10 H₂ e 5 O₂; più i 2 O₂ avanzati fanno 7.' },
  { nome: 'Dosi esatte', testo: 'Hai <b>12 H₂</b>. Metti gli N₂ che servono per non avanzare niente.', prepara: prepara('pacchi', { id: 'Q3.16', N: [7, 12] }, { eq: 1, auto: 1 }), verifica: function () { var P = pacchi(st.q, st.N); return { ok: st.N[1] === 12 && P.insieme, testo: st.N[1] !== 12 ? 'Gli H₂ devono restare 12.' : P.insieme ? '12/3 = 4 volte, quindi 4 N₂.' : 'Finisce prima ' + B(st.q.r[P.lim[0]]) + '.' }; }, aiuto: 'Quante colonne riempiono 12 H₂, a 3 per volta?', mostra: function () { mettiN(1, 12); mettiN(0, 4); vaiK(4); }, spiega: 'Rapporto dei coefficienti: 1 N₂ ogni 3 H₂.' },
  { nome: 'Di più, ma finisce prima', testo: 'Fai in modo che <b>Al</b> sia il limitante anche se i suoi atomi sono <b>più numerosi</b> delle molecole di O₂.', prepara: prepara('pacchi', { id: 'm-al', N: [8, 3] }, { eq: 1, auto: 1 }), verifica: function () { var P = pacchi(st.q, st.N), li = !P.insieme && P.lim[0] === 0, pi = st.N[0] > st.N[1]; return { ok: li && pi, testo: li && pi ? st.N[0] + '/4 è più piccolo di ' + st.N[1] + '/3.' : P.insieme ? 'Così finiscono insieme.' : !li ? 'Il limitante adesso è O₂.' : 'Al è il limitante, ma non è il più numeroso.' }; }, aiuto: 'Al si divide per 4 e O₂ per 3: serve Al/4 minore di O₂/3.', mostra: function () { mettiN(0, 8); mettiN(1, 7); }, spiega: '8 Al bastano per 2 volte, 7 O₂ per 2,33: finisce prima Al.' },
  { nome: 'Quanto magnesio serve', testo: 'Con <b>1800 g di Fe₂O₃</b> (compito 12/01/2024) trova la massa di Mg che li consuma tutti senza avanzare. Tolleranza 1%.', prepara: prepara('grammi', { id: 'C-12012024-2' }, { eq: 1, auto: 1, um: 1, resa: 1, m: { 1: 1 } }), verifica: function () { var ok = Math.abs(st.m[0] / MgEs - 1) < 0.01; return { ok: ok, testo: ok ? 'Fe₂O₃ e Mg finiscono insieme.' : st.m[0] < MgEs ? 'Mg è ancora il limitante.' : 'Adesso avanza Mg.' }; }, aiuto: '1800/159,7 = 11,27 mol di Fe₂O₃: quante moli di Mg, a 3 per volta?', mostra: function () { scorri(0, +MgEs.toPrecision(3)); }, spiega: '11,27 · 3 = 33,82 mol di Mg, per 24,31 fanno 822 g. I 700 g del compito non bastavano.' },
  { nome: 'Dieci grammi giusti', testo: 'Prepara <b>10,0 g di AlCl₃</b> consumando del tutto sia Al sia Cl₂. Tolleranza 2%.', prepara: prepara('grammi', { id: 'P3.3' }, { eq: 1, auto: 1, um: 1, resa: 1 }), verifica: function () { var C = conto(st.q, st.m), ok = Math.abs(C.teorica / 10 - 1) < 0.02, av = C.am[0] + C.am[1], pu = av < 0.02 * C.prima; return { ok: ok && pu, testo: ok && pu ? 'Entrano 10 g ed escono 10 g.' : !ok ? 'Così vengono ' + n3(C.teorica) + ' g.' : 'La massa è giusta, ma avanzano ' + n3(av) + ' g di ' + B(st.q.r[C.am[0] > C.am[1] ? 0 : 1]) + '.' }; }, aiuto: '10,0/133,3 = 0,0750 mol di AlCl₃: torna indietro con i coefficienti.', mostra: function () { var a = st.m.slice(); S.scivola(900, function (f) { mettiM(0, a[0] + (D10[0] - a[0]) * f, true); mettiM(1, a[1] + (D10[1] - a[1]) * f, true); }, function () { mettiM(0, D10[0]); mettiM(1, D10[1]); }); }, spiega: '0,0750 mol di Al (2,02 g) e 0,0750 · 3/2 = 0,1125 mol di Cl₂ (7,98 g).' },
  { nome: 'Un avanzo preciso', testo: 'Con <b>125 g di AgNO₃</b> scegli il rame in modo che ne avanzino <b>10,0 g</b>, tra 9 e 11.', prepara: prepara('grammi', { id: 'P3.4' }, { eq: 1, auto: 1, um: 1, resa: 1, m: { 1: 1 } }), verifica: function () { var C = conto(st.q, st.m), a = C.am[1], ok = a >= 9 && a <= 11; return { ok: ok, testo: ok ? 'Si consumano circa 115 g di AgNO₃.' : 'Avanzano ' + (a ? n3(a) + ' g' : '0 g') + ' di AgNO₃.' }; }, aiuto: 'Se ne devono consumare 115 g: quante moli sono, e quanto Cu serve?', mostra: function () { scorri(0, +CuA.toPrecision(3)); }, spiega: '115/169,9 = 0,677 mol di AgNO₃; metà di Cu, 0,338 mol, cioè 21,5 g.' },
  { nome: 'Che resa è?', testo: 'Da <b>10,0 g di CaCO₃</b> hai raccolto <b>3,9 g di CaO</b> (quesito 3.22). Metti la resa giusta.', prepara: prepara('grammi', { id: 'Q3.22', resa: 1 }, { eq: 1, auto: 1, um: 1, pur: 1, m: { 0: 1 } }), verifica: function () { var C = conto(st.q, st.m, { resa: st.resa }), ok = Math.abs(C.reale - 3.9) < 0.06; return { ok: ok, testo: ok ? '3,9 su 5,60 g.' : 'Con questa resa se ne raccolgono ' + n3(C.reale) + ' g.' }; }, aiuto: 'Prima trova quanto CaO si potrebbe ottenere al massimo.', mostra: function () { var a = st.resa; S.scivola(900, function (f) { mettiResa(a + (0.7 - a) * f); }, function () { mettiResa(0.7); }); }, spiega: 'Teorico 10,0/100,1 · 56,08 = 5,60 g; 3,9/5,60 = 70%.' },
  { nome: 'Quale conviene aggiungere', testo: 'Cambiando <b>una sola massa</b> porta I₂ sopra i <b>100 g</b> (problema 3.2).', prepara: prepara('grammi', { id: 'P3.2' }, { eq: 1, auto: 1, um: 1, resa: 1 }), verifica: function () { var q = st.q, C = conto(q, st.m), n = st.m.filter(function (m, i) { return Math.abs(m / q.m[i] - 1) > 0.002; }).length, ok = C.teorica > 100 && n === 1; return { ok: ok, testo: ok ? 'Il limitante era HCl: bastava lui.' : C.teorica <= 100 ? 'I₂ è a ' + n3(C.teorica) + ' g.' : 'Hai cambiato ' + n + ' masse: rimetti a posto le altre.' }; }, aiuto: 'Aggiungere un reagente che avanza non serve: chi finisce prima?', mostra: function () { st.m = st.q.m.slice(); cur.m.forEach(function (c, i) { c.metti(st.m[i]); }); scorri(2, 30); }, spiega: 'HCl: 28,0/36,46/8 = 0,0960, il più piccolo. Con 30 g di HCl diventa limitante KIO₄ e I₂ si ferma a 101,5 g.' }
 ];
 var modi = L.guida(Bn, { esito: esito, domanda: domanda, sfide: SFIDE, prepara: function () { st.cop = false; st.fz = {}; st.tipo = ''; st.nasc = []; }, esplora: function () { vai('pacchi', { id: 's12' }); },
  copri: function (q) { st.cop = true; st.tipo = q.tipo; st.fz = { exp: 1, metodo: 1, bil: q.e === 'pacchi' || q.q.duro }; st.nasc = q.tipo === 'servono' ? q.q.r.map(function (f, i) { return i; }).filter(function (i) { return i !== q.i; }) : q.tipo === 'resa' ? q.q.r.map(function (f, i) { return i; }).filter(function (i) { return i !== q.i; }) : []; vai(q.e, { q: q.q, N: q.N, m: q.m, ord: 0, resa: 1, x: q.q.r.length > 1 ? 1 : 0 }); boxC.innerHTML = ''; S.ridisegna(); },
  scopri: function (q) { st.cop = false; st.fz.bil = 1; if (q.e === 'pacchi') { inFila(1, function () { vaiK(pacchi(st.q, st.N).volte); }); aggiorna(); } else { if (q.resa) st.resa = q.resa; aggiorna(); } } });
 Bn.dx.appendChild(boxC); if (dati && mol(dati)) vai('pacchi', { id: dati }); else if (dati && caso(dati)) vai('grammi', { id: dati }); else vai('pacchi', { id: 's12' });
 return { S: S, st: st, B: Bn };
}
g.B3LAB = g.B3LAB || {};
g.B3LAB.limitante = { mount: mount, _core: { MOL: MOL, mol: mol, CASI: CASI, caso: caso, VOLTE: VOLTE, reazione: reazione, scrivi: scrivi, pacchi: pacchi, metodoPacchi: metodoPacchi, conto: conto, perAvere: perAvere, metodoGrammi: metodoGrammi, TIPI: TIPI, domanda: domanda } };
if (typeof module !== 'undefined') module.exports = g.B3LAB.limitante;
})(typeof window !== 'undefined' ? window : globalThis);
