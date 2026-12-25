/* Laboratorio "Bilanciare una redox" · Chimica, Blocco 3 (B3LAB.redox).
 * Tre esperimenti, con i due metodi della docente (slide 9, p. 22–41):
 *  semi     una semireazione costruita a mano, nell'ordine delle slide: atomi, elettroni, cariche (H⁺ o OH⁻), masse (H₂O);
 *  somma    quante volte deve avvenire ogni semireazione perché gli elettroni ceduti siano tanti quanti quelli acquistati, poi la somma semplificata;
 *  diretto  metodo diretto sull'equazione molecolare: numeri di ossidazione, elettroni, m.c.m., poi le specie che non cambiano.
 * Parte pura in _core, provata in tests/lab_redox_b3_test.js. */
(function (g) {
'use strict';
var L = g.Lab || {}, K = g.ChimicaB3; if (!K && typeof require !== 'undefined') { require('./core.js'); K = g.ChimicaB3; }
function B(f) { return K.bella(f); }
function scegli(l, r) { return l[Math.floor(r() * l.length)]; }
function mischia(l, r) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
function elenco(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }
function mcd(a, b) { return b ? mcd(b, a % b) : a; } function mcm(a, b) { return a * b / mcd(a, b); }
function carica(f) { return f === 'e^-' ? -1 : K.parse(f).q; }
function atomi(f, e) { return f === 'e^-' ? 0 : K.parse(f).atomi[e] || 0; }
function no(f, e) { var v = K.noSpecie(f).val[e]; return v.n / v.d; }
/* numeri con il segno come si scrivono: +5, 0, −2 */
function seg(v) { return v > 0 ? '+' + v : v < 0 ? '−' + -v : '0'; }
var NOMI = { N: 'azoto', Mn: 'manganese', Cr: 'cromo', S: 'zolfo', Cl: 'cloro', Br: 'bromo', I: 'iodio', Fe: 'ferro', Cu: 'rame', Ag: 'argento', Zn: 'zinco', O: 'ossigeno', C: 'carbonio', Sn: 'stagno', Al: 'alluminio' };

/* ================================================================ semireazioni ================================================================ */
/* coppie di semireazioni: rid = [ossidante, prodotto], oss = [riducente, prodotto]; mol = la stessa reazione con le formule intere */
var COP = [
 { id: 's24', rid: ['NO3^-', 'NO'], oss: ['Ag', 'Ag^+'], amb: 'acido', da: 'slide 9, p. 24', mol: [['Ag', 'HNO3'], ['AgNO3', 'NO', 'H2O']] },
 { id: 's33', rid: ['NO3^-', 'NO'], oss: ['S', 'SO2'], amb: 'acido', da: 'slide 9, p. 31', mol: [['HNO3', 'S'], ['NO', 'SO2', 'H2O']] },
 { id: 'P3.10', rid: ['MnO4^-', 'Mn^2+'], oss: ['Fe^2+', 'Fe^3+'], amb: 'acido', da: 'problema 3.10' },
 { id: 'P3.6', rid: ['MnO4^-', 'Mn^2+'], oss: ['H2O2', 'O2'], amb: 'acido', da: 'problema 3.6' },
 { id: 'P3.5', rid: ['CrO4^2-', 'Cr^3+'], oss: ['H2C2O4', 'CO2'], amb: 'acido', da: 'problema 3.5' },
 { id: 'P3.8a', rid: ['Cr2O7^2-', 'Cr^3+'], oss: ['Fe^2+', 'Fe^3+'], amb: 'acido', da: 'problema 3.8 a' },
 { id: 'C-12012024-4', rid: ['Cr2O7^2-', 'Cr^3+'], oss: ['NH4^+', 'N2'], amb: 'acido', da: 'compito 12/01/2024' },
 { id: 'e3c', rid: ['NO3^-', 'NO'], oss: ['Fe^2+', 'Fe^3+'], amb: 'acido', da: 'esercitazione 3' },
 { id: 'P3.8b', rid: ['MnO4^-', 'MnO2'], oss: ['I^-', 'I2'], amb: 'basico', da: 'problema 3.8 b' },
 { id: 'P3.8c', rid: ['Br2', 'Br^-'], oss: ['Br2', 'BrO3^-'], amb: 'basico', da: 'problema 3.8 c' },
 { id: 'e3e', rid: ['NO3^-', 'NO'], oss: ['H2O2', 'O2'], amb: 'basico', da: 'esercitazione 3' },
 { id: 'e3f', rid: ['Cl2', 'Cl^-'], oss: ['Cl2', 'ClO3^-'], amb: 'basico', da: 'esercitazione 3, quesito 3.18' },
 { id: 's19', rid: ['Cu^2+', 'Cu'], oss: ['I^-', 'IO3^-'], amb: 'basico', da: 'slide 9, p. 41 d' },
 { id: 'e3a', rid: ['Cu^2+', 'Cu'], oss: ['Zn', 'Zn^2+'], amb: '', da: 'esercitazione 3' },
 { id: 'e3b', rid: ['Ag^+', 'Ag'], oss: ['Cu', 'Cu^2+'], amb: '', da: 'esercitazione 3, quesito 3.17' },
 { id: 'e3d', rid: ['Cu^2+', 'Cu^+'], oss: ['I^-', 'I2'], amb: '', da: 'esercitazione 3' }
];
COP.forEach(function (c) { c.R = mezza(c.rid[0], c.rid[1], c.amb); c.O = mezza(c.oss[0], c.oss[1], c.amb); });
function cop(id) { return COP.filter(function (c) { return c.id === id; })[0]; }
function nomeCop(c) { return c.rid[0] === c.oss[0] ? B(c.rid[0]) + ' → ' + B(c.rid[1]) + ' + ' + B(c.oss[1]) : B(c.rid[0]) + ' + ' + B(c.oss[0]) + ' → ' + B(c.rid[1]) + ' + ' + B(c.oss[1]); }
/* semireazione bilanciata: s = {x, y, e, q, w}, con e (elettroni), q (H⁺ o OH⁻) e w (H₂O) negativi se stanno a sinistra */
function mezza(X, Y, amb) {
 var h = K.semireazione(X, Y, amb === 'basico' ? 'basico' : 'acido'), z = amb === 'basico' ? 'OH^-' : 'H^+'; if (!h.ok) throw new Error(X + ' → ' + Y);
 function n(f) { var s = 0; h.r.forEach(function (t) { if (t[1] === f) s -= t[0]; }); h.p.forEach(function (t) { if (t[1] === f) s += t[0]; }); return s; }
 var o = { X: X, Y: Y, E: h.E, nx: no(X, h.E), ny: no(Y, h.E), aX: atomi(X, h.E), aY: atomi(Y, h.E), n: h.e, tipo: h.tipo, z: z, sol: { x: -n(X), y: n(Y), e: n('e^-'), q: n(z), w: n('H2O') } };
 o.amb = o.sol.q || o.sol.w ? (amb === 'basico' ? 'basico' : 'acido') : ''; o.id = X + '>' + Y + (o.amb === 'basico' ? '|b' : ''); return o;
}
/* elenco delle semireazioni diverse, per costruirle una alla volta */
var SEMI = []; COP.forEach(function (c) { [c.R, c.O].forEach(function (h) { if (!SEMI.some(function (k) { return k.X === h.X && k.Y === h.Y && k.amb === h.amb; })) SEMI.push(h); }); });
function semi(id) { return SEMI.filter(function (h) { return h.id === id; })[0]; }
function nomeSemi(h) { return B(h.X) + ' → ' + B(h.Y); }
/* i due lati: specie principale, H⁺ o OH⁻, acqua, elettroni */
function lati(h, s) { var l = [[s.x, h.X]], p = [[s.y, h.Y]]; [['q', h.z], ['w', 'H2O'], ['e', 'e^-']].forEach(function (k) { var v = s[k[0]]; if (v < 0) l.push([-v, k[1]]); else if (v > 0) p.push([v, k[1]]); }); return { r: l, p: p }; }
function somme(l, f) { return l.reduce(function (s, t) { return s + t[0] * f(t[1]); }, 0); }
/* controlli nell'ordine delle slide; serve = elettroni che si scambiano con quegli atomi. Gli atomi del primo passo si contano solo nelle due specie
 * che cambiano: con H₂O₂ → O₂ l'elemento è O, che poi compare anche in OH⁻ e H₂O */
function controlla(h, s) {
 var E = lati(h, s), at = function (e) { return [somme(E.r, function (f) { return atomi(f, e); }), somme(E.p, function (f) { return atomi(f, e); })]; }, A = [s.x * h.aX, s.y * h.aY], O = at('O'), H = at('H'), Q = [somme(E.r, carica), somme(E.p, carica)], serve = (h.ny - h.nx) * s.x * h.aX;
 var R = { A: A, O: O, H: H, Q: Q, serve: serve, atomi: A[0] === A[1], elettroni: s.e === serve, cariche: Q[0] === Q[1], masse: O[0] === O[1] && H[0] === H[1] }; R.tutto = R.atomi && R.elettroni && R.cariche && R.masse; R.passo = !R.atomi ? 1 : !R.elettroni ? 2 : !R.cariche ? 3 : !R.masse ? 4 : 5; return R;
}
/* il prossimo passo già fatto */
function avanza(h, s) { var c = controlla(h, s), n = { x: s.x, y: s.y, e: s.e, q: s.q, w: s.w }, S = h.sol; if (c.passo === 1) { n.x = S.x; n.y = S.y; } else if (c.passo === 2) n.e = c.serve; else if (c.passo === 3 || c.passo === 4) { var k = s.x / S.x; if (c.passo === 3) n.q = S.q * k; else { if (n.q !== S.q * k) n.q = S.q * k; n.w = S.w * k; } } return n; }
function vuota(h) { return { x: 1, y: 1, e: 0, q: 0, w: 0 }; }
function scrivi(E) { function l(a) { return a.map(function (t) { return (t[0] === 1 ? '' : t[0] + ' ') + B(t[1]); }).join(' + '); } return l(E.r) + ' → ' + l(E.p); }
function scriviSemi(h) { return scrivi(lati(h, h.sol)); }
function dove(v) { return v < 0 ? 'a sinistra' : 'a destra'; }
/* somma di cariche scritta per esteso: −1 − 3 = −4 */
function sommaQ(l) { var P = l.map(function (t) { return t[0] * carica(t[1]); }).filter(function (v) { return v; }); if (!P.length) return '0'; var t = P.map(function (v, i) { return i ? (v < 0 ? ' − ' : ' + ') + Math.abs(v) : seg(v); }).join(''); return P.length > 1 ? t + ' = ' + seg(P.reduce(function (a, b) { return a + b; }, 0)) : t; }
function sommaA(l, e) { var P = l.map(function (t) { return t[0] * atomi(t[1], e); }).filter(Boolean), s = P.reduce(function (a, b) { return a + b; }, 0); return P.length > 1 ? P.join(' + ') + ' = ' + s : String(s); }
function metodoSemi(h) {
 var S = h.sol, R = [], E2 = lati(h, { x: S.x, y: S.y, e: S.e, q: 0, w: 0 }), E3 = lati(h, { x: S.x, y: S.y, e: S.e, q: S.q, w: 0 }), F = lati(h, S), d = Math.abs(h.ny - h.nx), quanti = S.x * h.aX, z = B(h.z);
 R.push('<b>Atomi</b> di ' + h.E + ': ' + (h.aX === h.aY ? 'già pari, ' + h.aX + ' e ' + h.aY + '.' : h.aX + ' in ' + B(h.X) + ' e ' + h.aY + ' in ' + B(h.Y) + ', quindi ' + (S.x > 1 ? S.x + ' ' + B(h.X) : S.y + ' ' + B(h.Y)) + '.'));
 R.push('<b>Elettroni</b>: ' + h.E + ' passa da ' + seg(h.nx) + ' a ' + seg(h.ny) + ', ' + (h.tipo === 'riduzione' ? 'acquista ' : 'cede ') + d + ' e⁻' + (quanti > 1 ? ' per atomo, ' + quanti + ' · ' + d + ' = ' + h.n + ' in tutto' : '') + (h.n > 1 ? ': vanno ' : ': va ') + dove(S.e) + '. È ' + (h.tipo === 'riduzione' ? 'la ' : 'l’') + '<b>' + h.tipo + '</b>.');
 R.push('<b>Cariche</b>: a sinistra ' + sommaQ(E2.r) + ', a destra ' + sommaQ(E2.p) + '. ' + (S.q ? 'In ambiente ' + (h.z === 'H^+' ? 'acido' : 'basico') + ' si aggiungono ' + Math.abs(S.q) + ' ' + z + ' ' + dove(S.q) + '.' : 'Sono già pari.'));
 if (S.q || S.w) R.push('<b>Masse</b>: H ' + somme(E3.r, function (f) { return atomi(f, 'H'); }) + ' a sinistra e ' + somme(E3.p, function (f) { return atomi(f, 'H'); }) + ' a destra. ' + (S.w ? 'Si aggiungono ' + Math.abs(S.w) + ' H₂O ' + dove(S.w) + '.' : 'Non serve acqua.') + (somme(F.r, function (f) { return atomi(f, 'O'); }) ? ' Controllo con O: ' + sommaA(F.r, 'O') + ' a sinistra, ' + sommaA(F.p, 'O') + ' a destra.' : '')); else R.push('<b>Masse</b>: non ci sono H e O da pareggiare.');
 R.push('<b>' + scrivi(F) + '</b>'); return R;
}

/* ================================================================ somma ================================================================ */
/* kr e ko = quante volte avvengono riduzione e ossidazione */
function mult(c) { var m = mcm(c.R.n, c.O.n); return { m: m, kr: m / c.R.n, ko: m / c.O.n }; }
var CODA = ['H^+', 'OH^-', 'H2O', 'e^-']; function ord(l) { return l.map(function (t, i) { return [t, CODA.indexOf(t[1]) + 1, i]; }).sort(function (a, b) { return a[1] - b[1] || a[2] - b[2]; }).map(function (t) { return t[0]; }); }
function somma(c, kr, ko) {
 var R = lati(c.R, c.R.sol), O = lati(c.O, c.O.sol), acq = kr * c.R.n, ced = ko * c.O.n; function unisci(k) { var o = []; [[R[k], kr], [O[k], ko]].forEach(function (z) { z[0].forEach(function (t) { var gia = o.filter(function (w) { return w[1] === t[1]; })[0]; if (gia) gia[0] += t[0] * z[1]; else o.push([t[0] * z[1], t[1]]); }); }); return ord(o); }
 var G = { r: unisci('r'), p: unisci('p') }, S = { r: [], p: [] }, tolte = []; function v(l, f) { var t = l.filter(function (w) { return w[1] === f; })[0]; return t ? t[0] : 0; }
 G.r.forEach(function (t) { var a = v(G.p, t[1]), k = Math.min(a, t[0]); if (k) tolte.push([k, t[1], t[0], a]); if (t[0] > k) S.r.push([t[0] - k, t[1]]); }); G.p.forEach(function (t) { var k = Math.min(v(G.r, t[1]), t[0]); if (t[0] > k) S.p.push([t[0] - k, t[1]]); });
 var d = S.r.concat(S.p).reduce(function (a, t) { return mcd(a, t[0]); }, 0) || 1, F = { r: S.r.map(function (t) { return [t[0] / d, t[1]]; }), p: S.p.map(function (t) { return [t[0] / d, t[1]]; }) };
 return { ced: ced, acq: acq, pari: ced === acq, minimo: ced === acq && mcd(kr, ko) === 1, grezza: G, semplice: S, tolte: tolte.filter(function (t) { return t[1] !== 'e^-'; }), div: d, fine: F };
}
function finale(c) { var m = mult(c); return somma(c, m.kr, m.ko).fine; }
function molecolare(c) { if (!c.mol) return ''; var b = K.bilancia(c.mol[0], c.mol[1]); return scrivi({ r: b.r, p: b.p }); }
function metodoSomma(c) {
 var m = mult(c), S = somma(c, m.kr, m.ko), F = S.fine, R = []; R.push('Riduzione: ' + scriviSemi(c.R) + ' (acquista ' + c.R.n + ' e⁻). Ossidante: <b>' + B(c.R.X) + '</b>.'); R.push('Ossidazione: ' + scriviSemi(c.O) + ' (cede ' + c.O.n + ' e⁻). Riducente: <b>' + B(c.O.X) + '</b>.');
 R.push(c.R.n === c.O.n ? 'Gli elettroni sono già pari: ' + c.R.n + ' e ' + c.O.n + '.' : 'm.c.m. di ' + c.R.n + ' e ' + c.O.n + ' = ' + m.m + ': riduzione <b>× ' + m.kr + '</b>, ossidazione <b>× ' + m.ko + '</b>.');
 var T = 'Si somma e si tolgono i ' + m.m + ' e⁻.'; if (S.tolte.length) T += ' ' + S.tolte.map(function (t) { var n = t[2] - t[3]; return B(t[1]) + ': ' + t[2] + ' a sinistra e ' + t[3] + ' a destra, ' + (n ? 'ne resta' + (Math.abs(n) > 1 ? 'no ' : ' ') + Math.abs(n) + ' ' + dove(-n) : 'spariscono'); }).join('; ') + '.'; if (S.div > 1) T += ' Si divide tutto per ' + S.div + '.'; R.push(T);
 R.push('<b>' + scrivi(F) + '</b>. Controllo: carica ' + seg(somme(F.r, carica)) + ' e ' + seg(somme(F.p, carica)) + '.'); if (c.mol) R.push('Con gli ioni spettatori: <b>' + molecolare(c) + '</b>.'); return R;
}

/* ================================================================ metodo diretto ================================================================ */
/* r, p = reagenti e prodotti; ox, red = [formula che cambia, formula in cui finisce] */
var DIR = [
 { id: 'd-s', r: ['HNO3', 'S'], p: ['NO', 'SO2', 'H2O'], red: ['HNO3', 'NO'], ox: ['S', 'SO2'], da: 'slide 9, p. 31' },
 { id: 'd-i', r: ['I2', 'HNO3'], p: ['HIO3', 'NO2', 'H2O'], red: ['HNO3', 'NO2'], ox: ['I2', 'HIO3'], da: 'slide 9, p. 35' },
 { id: 'd-ag', r: ['Ag', 'HNO3'], p: ['AgNO3', 'NO', 'H2O'], red: ['HNO3', 'NO'], ox: ['Ag', 'AgNO3'], da: 'slide 9, p. 24' },
 { id: 'd-b', r: ['KMnO4', 'KI', 'H2SO4'], p: ['MnSO4', 'I2', 'K2SO4', 'H2O'], red: ['KMnO4', 'MnSO4'], ox: ['KI', 'I2'], da: 'slide 9, p. 41 b' },
 { id: 'd-c', r: ['KMnO4', 'K2S', 'HCl'], p: ['MnCl2', 'SO2', 'KCl', 'H2O'], red: ['KMnO4', 'MnCl2'], ox: ['K2S', 'SO2'], da: 'slide 9, p. 41 c' },
 { id: 'd-d', r: ['Cu(NO3)2', 'KI', 'KOH'], p: ['Cu', 'KIO3', 'KNO3', 'H2O'], red: ['Cu(NO3)2', 'Cu'], ox: ['KI', 'KIO3'], da: 'slide 9, p. 41 d' },
 { id: 'd-e', r: ['Al', 'KMnO4', 'HCl'], p: ['AlCl3', 'MnCl2', 'KCl', 'H2O'], red: ['KMnO4', 'MnCl2'], ox: ['Al', 'AlCl3'], da: 'slide 9, p. 41 e' },
 { id: 'd-f', r: ['K2Cr2O7', 'FeSO4', 'H2SO4'], p: ['Fe2(SO4)3', 'K2SO4', 'Cr2(SO4)3', 'H2O'], red: ['K2Cr2O7', 'Cr2(SO4)3'], ox: ['FeSO4', 'Fe2(SO4)3'], da: 'slide 9, p. 41 f' },
 { id: 'd-g', r: ['MnO2', 'HCl'], p: ['MnCl2', 'Cl2', 'H2O'], red: ['MnO2', 'MnCl2'], ox: ['HCl', 'Cl2'], da: 'slide 9, p. 41 g' },
 { id: 'P3.7', r: ['H2SO4', 'KI'], p: ['K2SO4', 'K2S', 'I2', 'H2O'], red: ['H2SO4', 'K2S'], ox: ['KI', 'I2'], da: 'problema 3.7' },
 { id: 'C-30012026-2', r: ['Sn', 'HNO3', 'H2O'], p: ['H2SnO3', 'NO'], red: ['HNO3', 'NO'], ox: ['Sn', 'H2SnO3'], da: 'compito 30/01/2026' },
 { id: 'd-dis', r: ['Cl2', 'NaOH'], p: ['NaCl', 'NaClO', 'H2O'], red: ['Cl2', 'NaCl'], ox: ['Cl2', 'NaClO'], da: 'slide 9, p. 21', nome: 'dismutazione' },
 { id: 'd-sin', r: ['KIO3', 'KI', 'HCl'], p: ['I2', 'KCl', 'H2O'], red: ['KIO3', 'I2'], ox: ['KI', 'I2'], da: 'slide 9, p. 21', nome: 'sinproporzionamento' }
];
/* chi cambia numero di ossidazione passando da X a Y: atomi pareggiati ed elettroni in tutto */
function cambia(X, Y) { var ax = K.parse(X).atomi, ay = K.parse(Y).atomi, E = Object.keys(ax).filter(function (e) { return ay[e] && no(X, e) !== no(Y, e); })[0], L0 = mcm(ax[E], ay[E]); return { E: E, X: X, Y: Y, nx: no(X, E), ny: no(Y, E), at: L0, cx: L0 / ax[E], cy: L0 / ay[E], n: Math.abs(no(Y, E) - no(X, E)) * L0 }; }
DIR.forEach(function (q) { q.O = cambia(q.ox[0], q.ox[1]); q.R = cambia(q.red[0], q.red[1]); q.sol = diretto(q); });
function dir(id) { return DIR.filter(function (q) { return q.id === id; })[0]; }
function nomeDir(q) { return q.r.map(B).join(' + ') + ' → ' + q.p.map(B).join(' + '); }
/* svolgimento: coefficienti delle specie che cambiano, poi una alla volta quelle che mancano (prima gli altri elementi, poi H, O per controllo) */
function diretto(q) {
 var m = mcm(q.O.n, q.R.n), ko = m / q.O.n, kr = m / q.R.n, c = {}, tutte = q.r.concat(q.p), passi = []; function agg(f, k) { c[f] = (c[f] || 0) + k; } agg(q.O.X, ko * q.O.cx); agg(q.O.Y, ko * q.O.cy); agg(q.R.X, kr * q.R.cx); agg(q.R.Y, kr * q.R.cy);
 var primi = {}, doppi = [], f; for (f in c) primi[f] = c[f];
 /* un reagente che in parte non cambia (HNO₃ che dà anche nitrato, HCl che dà anche cloruro): il suo coefficiente si trova dopo */
 [q.O, q.R].forEach(function (z) { if (q.p.some(function (p) { return p !== z.Y && K.parse(p).atomi[z.E] && no(p, z.E) === z.nx; })) { doppi.push(z.X); delete c[z.X]; } });
 var el = []; tutte.forEach(function (f) { Object.keys(K.parse(f).atomi).forEach(function (e) { if (el.indexOf(e) < 0) el.push(e); }); }); function peso(e) { return e === 'O' ? 9 : e === 'H' ? 8 : e === q.O.E || e === q.R.E ? 7 : 1; } el.sort(function (a, b) { return peso(a) - peso(b); });
 var gira = 1; while (gira) { gira = 0; el.some(function (e) { var ign = tutte.filter(function (f) { return c[f] === undefined && atomi(f, e); }); if (ign.length !== 1) return false; var x = ign[0], sx = q.r.indexOf(x) >= 0, S = [[], []]; [q.r, q.p].forEach(function (l, k) { l.forEach(function (f) { if (f !== x && atomi(f, e)) S[k].push([c[f] * atomi(f, e), f]); }); }); var a = S[0].reduce(function (s, t) { return s + t[0]; }, 0), b = S[1].reduce(function (s, t) { return s + t[0]; }, 0), man = sx ? b - a : a - b, k = man / atomi(x, e); passi.push({ e: e, f: x, sx: S[0], dx: S[1], a: a, b: b, man: man, k: k, at: atomi(x, e), doppio: doppi.indexOf(x) >= 0 }); c[x] = k; gira = 1; return true; }); }
 var d = tutte.reduce(function (s, f) { return mcd(s, c[f]); }, 0); return { m: m, ko: ko, kr: kr, primi: primi, doppi: doppi, passi: passi, prima: c, div: d, c: tutte.map(function (f) { return c[f] / d; }) };
}
function eqDir(q, c) { return scrivi({ r: q.r.map(function (f, i) { return [c[i], f]; }), p: q.p.map(function (f, i) { return [c[q.r.length + i], f]; }) }); }
function testoZ(z, tipo) { return '<b>' + z.E + '</b> passa da ' + seg(z.nx) + ' a ' + seg(z.ny) + ': ' + (tipo === 'ox' ? 'si ossida e cede ' : 'si riduce e acquista ') + (z.at > 1 ? z.n / z.at + ' e⁻ per atomo, con ' + z.at + ' atomi ' + z.n + ' e⁻' : z.n + ' e⁻') + '.'; }
/* una riga per una specie che non cambia: "K: 12 a sinistra, quindi 6 K₂SO₄" */
function testoP(p) { function l(S) { return S.length > 1 ? S.map(function (t) { return t[0]; }).join(' + ') + ' = ' + S.reduce(function (a, t) { return a + t[0]; }, 0) : S.length ? String(S[0][0]) : '0'; } var sx = p.sx.length, dx = p.dx.length; return '<b>' + p.e + '</b>: ' + (sx && dx ? l(p.sx) + ' a sinistra e ' + l(p.dx) + ' a destra, ne mancano ' + p.man : sx ? l(p.sx) + ' a sinistra' : l(p.dx) + ' a destra') + ', quindi ' + (p.k === 1 ? '1 ' : p.k + ' ') + B(p.f) + (p.doppio ? ' (in parte cambia, in parte no)' : '') + '.'; }
function metodoDir(q) {
 var S = q.sol, R = ['Ossidazione: ' + testoZ(q.O, 'ox'), 'Riduzione: ' + testoZ(q.R, 'red')]; R.push(q.O.n === q.R.n ? 'Elettroni già pari: ' + q.O.n + ' e ' + q.R.n + '.' : 'm.c.m. di ' + q.O.n + ' e ' + q.R.n + ' = ' + S.m + ': ossidazione <b>× ' + S.ko + '</b>, riduzione <b>× ' + S.kr + '</b>.');
 R.push('Coefficienti di chi cambia: ' + elenco(Object.keys(S.primi).filter(function (f) { return S.doppi.indexOf(f) < 0; }).map(function (f) { return S.primi[f] + ' ' + B(f); })) + '.'); S.passi.forEach(function (p) { R.push(testoP(p)); });
 var n = q.r.length, O = [0, 0]; q.r.concat(q.p).forEach(function (f, i) { O[i < n ? 0 : 1] += S.prima[f] * atomi(f, 'O'); }); R.push((S.div > 1 ? 'Si divide tutto per ' + S.div + '. ' : '') + 'Controllo con O: ' + O[0] / S.div + ' e ' + O[1] / S.div + '. <b>' + eqDir(q, S.c) + '</b>'); return R;
}

/* ================================================================ domande ================================================================ */
/* reazioni in cui nessun numero di ossidazione cambia (slide 9, p. 13, 53, 62–66) */
var FERME = [
 { id: 'f-cao', r: ['CaO', 'H2O'], p: ['Ca(OH)2'], da: 'slide 9, p. 53' }, { id: 'f-neu', r: ['HNO3', 'NaOH'], p: ['NaNO3', 'H2O'], da: 'slide 9, p. 62' }, { id: 'f-ag', r: ['AgNO3', 'NaCl'], p: ['AgCl', 'NaNO3'], da: 'slide 9, p. 63' },
 { id: 'f-co2', r: ['CaCO3', 'HCl'], p: ['CaCl2', 'CO2', 'H2O'], da: 'slide 9, p. 65' }, { id: 'f-ba', r: ['BaCl2', 'Na2SO4'], p: ['BaSO4', 'NaCl'], da: 'slide 9, p. 66' }
].map(function (q) { var b = K.bilancia(q.r, q.p); q.sol = { c: b.c, passi: [] }; return q; });
var TIPI = ['elettroni', 'cariche', 'acqua', 'mult', 'coef', 'chi', 'diretto', 'quanti', 'tipo'];
var CHE = { redox: 'una redox: una specie si ossida e un’altra si riduce', dismutazione: 'una dismutazione: la stessa specie si ossida e si riduce', sinproporzionamento: 'un sinproporzionamento: due specie danno lo stesso prodotto', ferma: 'non è una redox: nessun numero di ossidazione cambia' };
function inAmb(h) { return h.amb ? ', in ambiente ' + h.amb : ''; }
/* opzioni "5 e⁻ a sinistra": la giusta, la stessa dalla parte sbagliata, un altro numero da tutte e due le parti e uno da una sola */
function lato(v, nome, altri, r) { function o(k, s) { return k + ' ' + nome + ' ' + dove(s); } var A = mischia(altri.filter(function (k, i) { return k > 0 && k % 1 === 0 && k !== Math.abs(v) && altri.indexOf(k) === i; }), r), ok = o(Math.abs(v), v), O = [ok, o(Math.abs(v), -v), o(A[0], v), o(A[0], -v)]; if (A[1]) O.push(o(A[1], r() < 0.5 ? v : -v)); return { giusta: ok, opzioni: mischia(O, r).map(function (z) { return [z, z]; }) }; }
function parz(h, s) { return scrivi(lati(h, s)); }
function domanda(r, t) {
 t = t || scegli(TIPI, r); var h, S, O, c, m, q, k, M, i, F;
 if (t === 'elettroni') { h = scegli(SEMI.filter(function (z) { return z.n > 1 || r() < 0.25; }), r); S = h.sol; O = lato(S.e, 'e⁻', [Math.abs(h.ny - h.nx), Math.abs(h.nx), Math.abs(h.ny), h.n + 1, h.n - 1, h.n + 2, h.n * 2], r); return { tipo: t, e: 'semi', h: h, testo: 'Nella semireazione <b>' + nomeSemi(h) + '</b>' + inAmb(h) + ', con i coefficienti interi più piccoli, gli elettroni sono:', giusta: O.giusta, opzioni: O.opzioni, spiega: metodoSemi(h).slice(0, 2).join(' ') }; }
 if (t === 'cariche') { h = scegli(SEMI.filter(function (z) { return z.sol.q; }), r); S = h.sol; O = lato(S.q, B(h.z), [h.n, Math.abs(S.w) || 1, Math.abs(S.q) / 2, Math.abs(S.q) + 1, Math.abs(S.q) + 2, atomi(h.X, 'O') || 2], r); return { tipo: t, e: 'semi', h: h, testo: 'Atomi ed elettroni sono a posto: <b>' + parz(h, { x: S.x, y: S.y, e: S.e, q: 0, w: 0 }) + '</b>. In ambiente ' + h.amb + ', per pareggiare le cariche si aggiungono:', giusta: O.giusta, opzioni: O.opzioni, spiega: metodoSemi(h)[2] }; }
 if (t === 'acqua') { h = scegli(SEMI.filter(function (z) { return z.sol.w; }), r); S = h.sol; O = lato(S.w, 'H₂O', [Math.abs(S.q), h.n, Math.abs(S.w) + 1, Math.abs(S.w) - 1, Math.abs(S.w) + 2, Math.abs(S.w) * 2], r); return { tipo: t, e: 'semi', h: h, testo: 'Atomi, elettroni e cariche sono a posto: <b>' + parz(h, { x: S.x, y: S.y, e: S.e, q: S.q, w: 0 }) + '</b>. Per pareggiare le masse si aggiungono:', giusta: O.giusta, opzioni: O.opzioni, spiega: metodoSemi(h)[3] }; }
 if (t === 'mult') {
  c = scegli(COP, r); m = mult(c); k = m.kr + ' ' + m.ko; O = [m.ko + ' ' + m.kr, '1 1', c.R.n + ' ' + c.O.n, '1 2', '2 1', '3 2', '2 3', '3 1'].filter(function (z, j, l) { var w = z.split(' '); return l.indexOf(z) === j && z !== k && w[0] * m.ko !== w[1] * m.kr; }).slice(0, 4);
  return { tipo: t, e: 'somma', c: c, testo: 'Riduzione: <b>' + scriviSemi(c.R) + '</b>. Ossidazione: <b>' + scriviSemi(c.O) + '</b>. Prima di sommarle si moltiplicano per:', giusta: k, opzioni: mischia([k].concat(O), r).map(function (z) { var w = z.split(' '); return [z, 'riduzione × ' + w[0] + ', ossidazione × ' + w[1]]; }), spiega: metodoSomma(c)[2] + ' Così gli elettroni sono ' + m.m + ' ceduti e ' + m.m + ' acquistati.' };
 }
 if (t === 'coef') { c = scegli(COP.filter(function (z) { return finale(z).r.concat(finale(z).p).some(function (w) { return w[0] > 1; }); }), r); F = finale(c); M = scegli(F.r.concat(F.p), r); return { tipo: t, e: 'somma', c: c, testo: 'Bilancia <b>' + nomeCop(c) + '</b>' + (c.amb ? ' in ambiente ' + c.amb : '') + ', con i coefficienti interi più piccoli. Quanto vale il coefficiente di <b>' + B(M[1]) + '</b>' + (CODA.indexOf(M[1]) >= 0 ? ' (che si trova ' + (F.r.indexOf(M) >= 0 ? 'a sinistra' : 'a destra') + ')' : '') + '?', numero: M[0], toll: 0.001, unita: '', etichetta: 'Coefficiente', spiega: metodoSomma(c).slice(0, 5) }; }
 if (t === 'chi') { c = scegli(COP.filter(function (z) { return z.R.X !== z.O.X; }), r); k = r() < 0.5; M = k ? c.R.X : c.O.X; O = mischia([c.R.X, c.O.X, c.R.Y, c.O.Y], r).map(function (f) { return [f, B(f)]; }); return { tipo: t, e: 'somma', c: c, testo: 'Nella reazione <b>' + scrivi(finale(c)) + '</b> ' + (k ? 'l’<b>ossidante</b>' : 'il <b>riducente</b>') + ' è:', giusta: M, opzioni: O, spiega: (k ? c.R : c.O).E + ' passa da ' + seg((k ? c.R : c.O).nx) + ' a ' + seg((k ? c.R : c.O).ny) + ': ' + B(M) + (k ? ' acquista elettroni, si riduce ed è l’ossidante.' : ' cede elettroni, si ossida ed è il riducente.') + ' I prodotti non sono né l’uno né l’altro.' }; }
 if (t === 'diretto') { q = scegli(DIR, r); do { i = Math.floor(r() * q.sol.c.length); } while (q.sol.c[i] === 1 && r() < 0.7); F = q.r.concat(q.p)[i]; return { tipo: t, e: 'diretto', q: q, testo: 'Bilancia <b>' + nomeDir(q) + '</b> con i coefficienti interi più piccoli. Quanto vale il coefficiente di <b>' + B(F) + '</b>?', numero: q.sol.c[i], toll: 0.001, unita: '', etichetta: 'Coefficiente', spiega: metodoDir(q) }; }
 if (t === 'quanti') { q = scegli(DIR, r); return { tipo: t, e: 'diretto', q: q, testo: 'Nella reazione <b>' + eqDir(q, q.sol.c) + '</b> quanti elettroni passano in tutto dal riducente all’ossidante?', numero: q.sol.m / q.sol.div, toll: 0.001, unita: 'e⁻', etichetta: 'Elettroni', scrivi: String, spiega: metodoDir(q).slice(0, 2).join(' ') + ' Con questi coefficienti: ' + conta(q) + '.' }; }
 /* che reazione è */
 k = scegli(['redox', 'dismutazione', 'sinproporzionamento', 'ferma'], r); q = k === 'ferma' ? scegli(FERME, r) : scegli(DIR.filter(function (z) { return (z.nome || 'redox') === k; }), r);
 return { tipo: 'tipo', e: 'diretto', q: q, testo: 'Guarda i numeri di ossidazione: <b>' + eqDir(q, q.sol.c) + '</b> è', giusta: k, opzioni: ['redox', 'dismutazione', 'sinproporzionamento', 'ferma'].map(function (z) { return [z, CHE[z]]; }), spiega: k === 'ferma' ? 'Ogni elemento ha lo stesso numero di ossidazione prima e dopo: ' + tuttiNo(q) + '.' : testoZ(q.O, 'ox') + ' ' + testoZ(q.R, 'red') + (k === 'redox' ? ' Sono due specie diverse.' : k === 'dismutazione' ? ' È sempre ' + B(q.O.X) + ' a fare tutte e due le cose.' : ' Tutte e due finiscono in ' + B(q.O.Y) + '.') };
}
/* "3 S · 4 e⁻ = 12 e⁻" con i coefficienti finali */
function conta(q) { var S = q.sol, a = S.ko * q.O.at / S.div, d = q.O.n / q.O.at; return a + ' ' + (a > 1 ? 'atomi' : 'atomo') + ' di ' + q.O.E + ' che si ossida' + (a > 1 ? 'no' : '') + ' · ' + d + ' e⁻ = <b>' + a * d + ' e⁻</b>'; }
function tuttiNo(q) { var o = {}; q.r.concat(q.p).forEach(function (f) { Object.keys(K.parse(f).atomi).forEach(function (e) { o[e] = no(f, e); }); }); return Object.keys(o).map(function (e) { return e + ' ' + seg(o[e]); }).join(', '); }

/* ================================================================ parte con il DOM ================================================================ */
function mount(el, esito, dati) {
 var O = L.ogg, CM = g.ChiMol, h = L.h, C0 = L.COL, S, cur = {}, geo = {}, SCURO = '#0b1020', INK = '#0a1024', CG = C0.s, CO = '#ff9a3c', C1 = '#3ccf8e', CH = '#cdd7f6', CE = '#ffd54d', COX = '#6cc0ff', CRE = '#ff938a';
 var st = { e: 'semi', h: SEMI[0], s: vuota(), c: COP[0], q: DIR[0], kr: 1, ko: 1, f: 0, p: 0, vol: null, tr: null, corre: false, cop: false, tipo: '', fz: {} };
 var Bn = L.banco(el, { intro: 'In una redox gli elettroni <b>ceduti</b> sono sempre tanti quanti quelli <b>acquistati</b>. Si costruiscono le due semireazioni, si pareggiano gli elettroni e si somma: qui lo fai pezzo per pezzo, nell’ordine delle slide.', modi: ['esplora', 'prevedi', 'sfida'], onModo: function (m) { modi(m); } });
 function fig(f) { return String(f).replace(/\^(\d*)([+-])$/, function (m, a, b) { return '^{' + a + (b === '+' ? '+' : '−') + '}'; }).replace(/([A-Za-z)])(\d+)/g, '$1_{$2}'); }
 function entra(t, w, a, min) { var d = a.d, b = {}, k; while (d > (min || 12) && S.largo(t, { d: d, p: a.p }) > w) d -= 0.5; for (k in a) b[k] = a[k]; b.d = d; return b; }
 function nudo(t) { return t.replace(/<\/?b>/g, ''); }
 function fila(P, x, y, d, p, centro) { var w = P.reduce(function (s, z) { return s + S.largo(z[0], { d: d, p: p }); }, 0), X = centro ? x - w / 2 : x; P.forEach(function (z) { var l = S.largo(z[0], { d: d, p: p }); S.scrivi(z[0], X, y, { d: d, p: p, c: z[1] }); if (z[2]) S.riga(X, y - d * 0.32, X + l, y - d * 0.32, CO, 2); X += l; }); return w; }
 function filaIn(P, x, y, w, d, p, centro) { while (d > 12 && P.reduce(function (s, z) { return s + S.largo(z[0], { d: d, p: p }); }, 0) > w) d -= 0.5; return fila(P, x, y, d, p, centro); }
 function pezziEq(E, col, via) { var P = []; ['r', 'p'].forEach(function (k) { if (k === 'p') P.push([' → ', C0.mu]); E[k].forEach(function (t, i) { if (i) P.push([' + ', C0.mu]); var s = via && via.indexOf(t[1]) >= 0; P.push([(t[0] === 1 ? '' : t[0] + ' ') + fig(t[1]), s ? '#9fb0e6' : t[1] === 'e^-' ? CE : col || C0.tx, s]); }); }); return P; }
 function disegna(S) { S.fondo(); if (st.e === 'semi') figSemi(S); else if (st.e === 'somma') figSomma(S); else figDiretto(S); }

 /* ----- pezzi disegnati ----- */
 function mis(f, r) { if (f === 'e^-' || f === 'H^+') return [r * 0.66, r * 0.66]; var m = CM.misura(f); return [m[0] * r, m[1] * r]; }
 function una(f, X, Y, r) {
  var q = carica(f), m = mis(f, r); if (f === 'e^-' || f === 'H^+') { O.sfera(S.x, X, Y, m[0], f === 'e^-' ? CE : CM.colore('H')); O.segno(S, X, Y, m[0], q, INK); return; }
  CM.unita(S, f, X, Y, r); if (!q) return;
  /* la carica accanto all'atomo più in alto a destra */
  var b = null; CM.modello(f).forEach(function (a) { var u = a[1] - a[2] + (CM.EL[a[0]] || [0, 1])[1] * 1.4; if (!b || u > b[0]) b = [u, a[1], a[2], (CM.EL[a[0]] || [0, 1])[1]]; }); var d = Math.max(13, Math.min(20, r * 1.05)); S.scrivi((Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−'), X + (b[1] + b[3] * 0.72) * r + 1, Y + (b[2] - b[3] * 0.6) * r + 1, { d: d, p: 700, o: SCURO, w: 3 });
 }
 /* specie in fila dentro un riquadro: ogni specie comincia una riga, tutto alla stessa scala */
 function imballa(l, W, H, r) {
  function prova(r) { var R = [], alto = 0, largo = 0; l.forEach(function (t) { var m = mis(t[1], r), q = carica(t[1]) && t[1] !== 'e^-' && t[1] !== 'H^+' ? r * 0.8 : 0, w = 2 * m[0] + q + r * 0.35, hh = 2 * m[1] + r * 0.45, per = Math.max(1, Math.floor(W / w)), i = 0, k; per = Math.ceil(t[0] / Math.ceil(t[0] / per)); while (i < t[0]) { k = Math.min(per, t[0] - i); R.push({ f: t[1], n: k, da: i, w: w, h: hh, q: q }); alto += hh; largo = Math.max(largo, k * w); i += k; } }); return { R: R, alto: alto, largo: largo }; }
  var P = prova(r); while ((P.alto > H || P.largo > W) && r > 4) { r -= 0.5; P = prova(r); } var Y = (H - P.alto) / 2, out = []; P.R.forEach(function (z) { for (var i = 0; i < z.n; i++) out.push({ f: z.f, i: z.da + i, x: W / 2 - z.n * z.w / 2 + z.w * (i + 0.5) - z.q / 2, y: Y + z.h / 2 }); Y += z.h; }); return { r: r, L: out };
 }

 /* ----- una semireazione ----- */
 function figSemi(S) {
  var l = !S.stretta, x = S.x, q = st.h, s = st.s, cx = l ? 410 : 210; geo.P = null; geo.tr = null;
  if (st.cop) { S.scrivi(fig(q.X) + ' → ' + fig(q.Y), cx, l ? 60 : 46, { a: 'center', d: l ? 32 : 24, p: 700 }); if (q.amb) S.scrivi('in ambiente ' + q.amb, cx, l ? 92 : 72, { a: 'center', d: l ? 16 : 14.5, c: CH }); S.paragrafo('Nell’ordine: atomi dell’elemento che cambia, elettroni, cariche, masse. Qui compaiono i passi dopo la risposta.', cx, l ? 200 : 170, l ? 540 : 350, { a: 'center', d: l ? 20 : 16, p: 600, c: CH }); return; }
  var E = lati(q, s), c = controlla(q, s); filaIn(pezziEq(E, c.tutto ? C1 : null), cx, l ? 38 : 27, l ? 790 : 408, l ? 28 : 19, 700, true);
  var P = geo.P = l ? [{ x: 14, y: 56, w: 350, h: 238 }, { x: 456, y: 56, w: 350, h: 238 }] : [{ x: 6, y: 42, w: 174, h: 198 }, { x: 240, y: 42, w: 174, h: 198 }], tr = geo.tr = {}, yT = l ? [122, 184, 246] : [92, 146, 200], tok = [['e', 'e^-'], ['q', q.z], ['w', 'H2O']], v = st.vol; tok.forEach(function (t, i) { tr[t[0]] = [cx, yT[i]]; });
  P.forEach(function (p, k) {
   var sopra = st.tr && (k ? st.tr.x > p.x : st.tr.x < p.x + p.w), Z = E[k ? 'p' : 'r'], I; x.save(); x.fillStyle = sopra ? 'rgba(255,213,77,.14)' : 'rgba(159,180,255,.07)'; x.strokeStyle = sopra ? CG : 'rgba(159,180,255,.32)'; x.lineWidth = sopra ? 2.5 : 1.5; S.tondo(p.x, p.y, p.w, p.h, 12); x.fill(); x.stroke(); x.restore();
   S.scrivi(l ? (k ? 'a destra' : 'a sinistra') : (k ? 'destra' : 'sinistra'), p.x + 12, p.y + 21, { d: l ? 14 : 13, c: C0.mu }); S.scrivi('carica ' + seg(c.Q[k]), p.x + p.w - 12, p.y + 21, { a: 'right', d: l ? 16 : 13.5, p: 700, c: c.cariche ? C1 : C0.tx });
   I = imballa(Z, p.w - 20, p.h - 40, l ? 27 : 17); I.L.forEach(function (z) { var X = p.x + 10 + z.x, Y = p.y + 30 + z.y, n = Z.filter(function (t) { return t[1] === z.f; })[0][0], b = tok.filter(function (t) { return t[1] === z.f; })[0]; if (v && v.lato === k && b && v.k === b[0] && z.i >= n - v.n) { var u = v.u * v.u * (3 - 2 * v.u); X = tr[b[0]][0] + (X - tr[b[0]][0]) * u; Y = tr[b[0]][1] + (Y - tr[b[0]][1]) * u; } una(z.f, X, Y, I.r); });
  });
  S.scrivi('→', cx, l ? 84 : 66, { a: 'center', b: 'middle', d: l ? 34 : 24, p: 700, c: c.tutto ? C1 : C0.mu });
  if (!st.fz.fermi) tok.forEach(function (t) { var Z = tr[t[0]], in2 = st.tr && st.tr.k === t[0], r = l ? 21 : 15; x.save(); x.strokeStyle = 'rgba(255,213,77,.5)'; x.setLineDash([4, 4]); x.lineWidth = 1.5; x.beginPath(); x.arc(Z[0], Z[1], l ? 25 : 19, 0, 7); x.stroke(); x.restore(); if (l) { S.scrivi('‹', Z[0] - 36, Z[1] + 1, { a: 'center', b: 'middle', d: 20, c: CG }); S.scrivi('›', Z[0] + 36, Z[1] + 1, { a: 'center', b: 'middle', d: 20, c: CG }); } if (!in2) una(t[1], Z[0] - (t[1] === 'OH^-' ? 3 : 0), Z[1], t[1] === 'e^-' || t[1] === 'H^+' ? r : r * 0.8); });
  if (st.tr) una(tok.filter(function (t) { return t[0] === st.tr.k; })[0][1], st.tr.x, st.tr.y, l ? 20 : 15);
  /* i quattro controlli, nell'ordine delle slide */
  var men = Math.abs(q.ny - q.nx), Q4 = [['1  Atomi di ' + q.E, c.A[0] + (c.atomi ? ' = ' : ' ≠ ') + c.A[1], '', c.atomi], ['2  Elettroni', q.E + ': ' + seg(q.nx) + ' → ' + seg(q.ny), s.e ? Math.abs(s.e) + ' ' + dove(s.e) : 'ancora nessuno', c.elettroni], ['3  Cariche', seg(c.Q[0]) + (c.cariche ? ' = ' : ' ≠ ') + seg(c.Q[1]), '', c.cariche], ['4  Masse', 'H  ' + c.H[0] + (c.H[0] === c.H[1] ? ' = ' : ' ≠ ') + c.H[1], 'O  ' + c.O[0] + (c.O[0] === c.O[1] ? ' = ' : ' ≠ ') + c.O[1], c.masse]];
  Q4.forEach(function (k, i) {
   var X = l ? 14 + i * 200 : i % 2 ? 214 : 6, Y = l ? 306 : 250 + Math.floor(i / 2) * 76, w = l ? 192 : 200, hh = l ? 120 : 70, ok = i + 1 < c.passo, ora = c.passo === i + 1, col = ok ? C1 : ora ? CG : 'rgba(159,180,255,.35)'; x.save(); x.fillStyle = ok ? 'rgba(60,207,142,.1)' : ora ? 'rgba(255,217,59,.09)' : 'rgba(159,180,255,.05)'; x.strokeStyle = col; x.lineWidth = ora ? 2.5 : 1.5; S.tondo(X, Y, w, hh, 10); x.fill(); x.stroke(); x.restore();
   S.scrivi(k[0], X + 12, Y + (l ? 25 : 19), { d: l ? 15 : 13.5, p: 700, c: ok ? C1 : ora ? CG : CH }); if (ok) S.scrivi('✓', X + w - 12, Y + (l ? 26 : 20), { a: 'right', d: l ? 19 : 16, p: 700, c: C1 }); var due = !!k[2]; S.scrivi(k[1], X + 12, Y + (l ? (due ? 63 : 76) : due ? 41 : 48), entra(k[1], w - 22, { d: l ? (due ? 21 : 27) : due ? 16 : 20, p: 700 })); if (due) S.scrivi(k[2], X + 12, Y + (l ? 95 : 61), entra(k[2], w - 22, { d: l ? (i === 3 ? 21 : 17) : i === 3 ? 16 : 14, p: i === 3 ? 700 : 600, c: i === 3 ? C0.tx : CH }));
  });
  return men;
 }
 function metti(k, v, animato) {
  var a = st.s[k], b = {}, z; for (z in st.s) b[z] = st.s[z]; b[k] = L.limita(v, k === 'x' || k === 'y' ? 1 : -14, 14); if (b[k] === a) return; st.s = b; if (cur[k]) cur[k].metti(b[k]);
  var d = b[k] - a; if (k !== 'x' && k !== 'y' && Math.abs(b[k]) > Math.abs(a) && a * b[k] >= 0) { st.vol = { k: k, lato: b[k] < 0 ? 0 : 1, n: Math.abs(d), u: 0 }; if (!animato) S.scivola(280, function (u) { if (st.vol) st.vol.u = u; }, function () { st.vol = null; }); } else if (!animato) { S.scivola(); st.vol = null; } aggiorna();
 }
 function passoSemi(animato) { var n = avanza(st.h, st.s); ['x', 'y', 'e', 'q', 'w'].forEach(function (k) { if (n[k] !== st.s[k]) metti(k, n[k], animato); }); }
 function svolgi(ms, fine) { st.s = vuota(); aggiorna(); var n = 0; S.scivola(ms || 4200, function (u) { var t = u * 4.5, k = Math.min(4, Math.floor(t + 0.5)); while (n < k) { passoSemi(true); n++; } if (st.vol) st.vol.u = Math.min(1, (t + 0.5 - n) / 0.7); }, function () { st.vol = null; if (fine) fine(); aggiorna(); }); }

 /* ----- quante volte ognuna ----- */
 function figSomma(S) {
  var l = !S.stretta, x = S.x, c = st.c, kr = st.kr, ko = st.ko, M = somma(c, kr, ko), cx = l ? 410 : 210, W = l ? 792 : 408, re = l ? 13 : 8.5, yo = l ? 26 : 18, dy = l ? 27 : 21;
  if (st.cop) { S.scrivi(nomeFig(c), cx, l ? 60 : 46, entra(nomeFig(c), W, { a: 'center', d: l ? 28 : 20, p: 700 })); if (c.amb) S.scrivi('in ambiente ' + c.amb, cx, l ? 92 : 72, { a: 'center', d: l ? 16 : 14.5, c: CH }); S.paragrafo(st.tipo === 'chi' ? 'Chi acquista elettroni e chi li cede? Guarda i numeri di ossidazione.' : 'Gli elettroni ceduti devono essere tanti quanti quelli acquistati.', cx, l ? 200 : 170, l ? 520 : 340, { a: 'center', d: l ? 20 : 16, p: 600, c: CH }); return; }
  [[c.R, kr, CRE, 'riduzione', 'rid.'], [c.O, ko, COX, 'ossidazione', 'oss.']].forEach(function (z, i) { var y = yo + i * dy, t = '× ' + z[1], wx = S.largo(t, { d: l ? 20 : 16, p: 700 }); S.scrivi(l ? z[3] : z[4], l ? 14 : 6, y, { d: l ? 14 : 13, c: z[2], p: 600 }); var w = filaIn(pezziEq(lati(z[0], z[0].sol)), l ? 112 : 38, y, W - (l ? 100 : 34) - wx - 14, l ? 19 : 15, 600); S.scrivi(t, (l ? 112 : 38) + w + (l ? 16 : 8), y, { d: l ? 20 : 16, p: 700, c: CG }); });
  var yA = l ? 108 : 78, yB = l ? 270 : 206, f = st.f, n = Math.min(M.ced, M.acq), cu = l ? 456 : 210, WU = l ? 700 : 408; [[c.O.n, ko], [c.R.n, kr]].forEach(function (z) { var wu = Math.min(l ? 330 : 220, WU / z[1]); while (re > (l ? 6 : 4.5) && Math.ceil(z[0] / Math.max(1, Math.floor((wu - 4) / (2 * re + 3)))) * (2 * re + 3) > (l ? 34 : 23)) re -= 0.5; });
  var su = unita(c.O, ko, yA, 1), giu = unita(c.R, kr, yB, -1);
  /* unità: molecole e posti degli elettroni, verso = da che parte stanno i posti */
  function unita(z, k, y, verso) { var wu = Math.min(l ? 330 : 220, WU / k), per = Math.max(1, Math.min(z.n, Math.floor((wu - 4) / (2 * re + 3)))), righe = Math.ceil(z.n / per), U = [], x0 = cu - wu * k / 2, j, e, P; for (j = 0; j < k; j++) { P = []; for (e = 0; e < z.n; e++) { var ri = Math.floor(e / per), nr = Math.min(per, z.n - ri * per); P.push([x0 + wu * (j + 0.5) + (e % per - (nr - 1) / 2) * (2 * re + 3), y + verso * ((l ? 24 : 16) + re + ri * (2 * re + 3))]); } U.push({ x: x0 + wu * (j + 0.5), y: y, w: wu, P: P, righe: righe, su: verso > 0 }); } return U; }
  function molecole(z, U, fatti) { U.forEach(function (u, j) { var F = fatti(j) ? [z.Y, z.sol.y] : [z.X, z.sol.x], r = l ? 17 : 11, m = mis(F[0], 1), lar = 2 * m[0] + 0.5 + (carica(F[0]) ? 0.8 : 0); r = Math.min(r, (u.w - 4) / (lar * F[1]), (l ? 21 : 14) / m[1]); for (var a = 0; a < F[1]; a++) una(F[0], u.x + (a - (F[1] - 1) / 2) * lar * r - (carica(F[0]) ? r * 0.35 : 0), u.y, r); if (U.length < (l ? 7 : 4)) { var nm = (F[1] > 1 ? F[1] + ' ' : '') + fig(F[0]); S.scrivi(nm, u.x, u.su ? u.y - (l ? 27 : 18) : u.y + (l ? 38 : 27), entra(nm, u.w - 4, { a: 'center', d: l ? 15 : 13, p: 600, c: CH })); } }); }
  var pieni = f >= 0.999, ceduti = pieni ? n : 0; molecole(c.O, su, function (j) { return (j + 1) * c.O.n <= ceduti; }); molecole(c.R, giu, function (j) { return (j + 1) * c.R.n <= ceduti; });
  if (l) { S.scrivi('chi cede', 14, yA + 5, { d: 14, c: COX, p: 600 }); S.scrivi('chi acquista', 14, yB + 5, { d: 14, c: CRE, p: 600 }); }
  var da = [], a = []; su.forEach(function (u) { da = da.concat(u.P); }); giu.forEach(function (u) { a = a.concat(u.P); });
  a.forEach(function (p, k) { x.save(); x.strokeStyle = pieni && k >= n ? CO : 'rgba(200,212,255,.6)'; x.lineWidth = pieni && k >= n ? 2.2 : 1.4; x.setLineDash([3, 3]); x.beginPath(); x.arc(p[0], p[1], re, 0, 7); x.stroke(); x.restore(); });
  da.forEach(function (p, k) { var u = k < n ? L.limita(f * 1.7 - 0.7 * k / Math.max(1, n), 0, 1) : 0, q = k < n ? a[k] : p, X, Y; u = u * u * (3 - 2 * u); X = p[0] + (q[0] - p[0]) * u; Y = p[1] + (q[1] - p[1]) * u; O.sfera(x, X, Y, re, CE); O.segno(S, X, Y, re, -1, INK); if (pieni && k >= n) { x.save(); x.strokeStyle = CO; x.lineWidth = 2.2; x.beginPath(); x.arc(X, Y, re + 3, 0, 7); x.stroke(); x.restore(); } });
  /* in basso: elettroni pari o no, poi la somma */
  var yr = l ? 328 : 254, tE = 'ceduti ' + M.ced + ' e⁻, acquistati ' + M.acq + ' e⁻'; S.scrivi(tE + (M.pari ? '  ✓' : ''), cx, yr, { a: 'center', d: l ? 18 : 15.5, p: 700, c: M.pari ? C1 : CO });
  if (!M.pari) { S.paragrafo(M.ced < M.acq ? 'Restano posti vuoti: chi cede elettroni deve farlo più volte.' : 'Avanzano elettroni: chi li acquista deve farlo più volte.', cx, yr + (l ? 34 : 28), l ? 640 : 380, { a: 'center', d: l ? 17 : 14.5, p: 600 }); return; }
  if (!M.minimo) { S.paragrafo('Pari, ma tutti e due i numeri si dividono per ' + mcd(kr, ko) + ': basta il minimo comune multiplo, ' + mult(c).m + ' e⁻.', cx, yr + (l ? 34 : 28), l ? 640 : 380, { a: 'center', d: l ? 17 : 14.5, p: 600, c: CG }); return; }
  var via = M.tolte.map(function (t) { return t[1]; }), sg = { r: M.grezza.r.filter(function (t) { return t[1] !== 'e^-'; }), p: M.grezza.p.filter(function (t) { return t[1] !== 'e^-'; }) }, y = yr + (l ? 26 : 26);
  if (via.length || M.div > 1) { filaIn(pezziEq(sg, null, via), cx, y, W, l ? 17 : 13.5, 600, true); y += l ? 18 : 18; S.scrivi((via.length ? via.map(fig).join(' e ') + (via.length > 1 ? ' stanno' : ' sta') + ' da tutte e due le parti: si toglie il di più' : '') + (via.length && M.div > 1 ? '; poi ' : '') + (M.div > 1 ? 'si divide tutto per ' + M.div : ''), cx, y, { a: 'center', d: l ? 14 : 12.5, c: CH }); y += l ? 28 : 25; } else if (l) y += 6;
  filaIn(pezziEq(M.fine, C1), cx, y, W, l ? 24 : 17, 700, true); if (c.mol) { var b = K.bilancia(c.mol[0], c.mol[1]); y += l ? 26 : 24; if (!l) { filaIn(pezziEq({ r: b.r, p: b.p }), cx, y, W, 14.5, 600, true); return; } filaIn([['con gli ioni spettatori:  ', C0.mu]].concat(pezziEq({ r: b.r, p: b.p })), cx, y, W, 17, 600, true); }
 }
 function nomeFig(c) { return c.R.X === c.O.X ? fig(c.R.X) + ' → ' + fig(c.R.Y) + ' + ' + fig(c.O.Y) : fig(c.R.X) + ' + ' + fig(c.O.X) + ' → ' + fig(c.R.Y) + ' + ' + fig(c.O.Y); }

 /* ----- metodo diretto ----- */
 function ultimo(q) { return q.O ? 5 + q.sol.passi.length : 1; }
 /* coefficienti già trovati al passo p */
 function noti(q, p) { var c = {}, f, i; if (!q.O || p >= ultimo(q)) { q.r.concat(q.p).forEach(function (z, i) { c[z] = q.sol.c[i]; }); return c; } if (p < 4) return c; for (f in q.sol.primi) if (q.sol.doppi.indexOf(f) < 0) c[f] = q.sol.primi[f]; for (i = 0; i < p - 4; i++) c[q.sol.passi[i].f] = q.sol.passi[i].k; return c; }
 function testoPasso(q, p) { var M = q.O ? metodoDir(q) : [], n = q.sol.passi.length; if (!p) return ''; if (!q.O) return p ? 'Nessun numero di ossidazione cambia: non è una redox.' : ''; return p === 1 ? 'Cambiano ' + elenco([q.O.E + ' (da ' + seg(q.O.nx) + ' a ' + seg(q.O.ny) + ')', q.R.E + ' (da ' + seg(q.R.nx) + ' a ' + seg(q.R.ny) + ')']) + '. Gli altri elementi restano come sono.' : p === 2 ? nudo(M[0] + ' ' + M[1]) : p === 3 ? nudo(M[2]) : p === 4 ? nudo(M[3]) + (q.sol.doppi.length ? ' ' + elenco(q.sol.doppi.map(B)) + ' si fa dopo: in parte non cambia.' : '') : p < 5 + n ? nudo(M[p - 1]) : nudo(M[M.length - 1]).replace(/\. [^.]*→.*$/, '.'); }
 function figDiretto(S) {
  var l = !S.stretta, x = S.x, q = st.q, p = st.cop ? 0 : st.p, cx = l ? 410 : 210, W = l ? 792 : 408, T = q.r.concat(q.p), nr = q.r.length, c = st.cop ? (st.tipo === 'tipo' || st.tipo === 'quanti' ? noti(q, 99) : {}) : noti(q, p), fine = p >= ultimo(q) || !q.O, d = l ? 25 : 18, pos = {}, pq = l ? 22 : 15, tot;
  function testo(f) { return c[f] === undefined ? '' : fine && c[f] === 1 || st.cop && c[f] === 1 ? '' : c[f] + ' '; } function coda(f) { return p >= 4 && !fine && c[f] === undefined ? '? ' : testo(f); }
  function lunga(a, d) { return a.reduce(function (s, f, i) { return s + (i ? S.largo(' + ', { d: d, p: 700 }) : 0) + S.largo(coda(f) + fig(f), { d: d, p: 700 }); }, 0); }
  function riga(a, X, y) { a.forEach(function (f, i) { if (i) { S.scrivi(' + ', X, y, { d: d, p: 700, c: C0.mu }); X += S.largo(' + ', { d: d, p: 700 }); } var t = coda(f), w = S.largo(t, { d: d, p: 700 }); if (t) S.scrivi(t, X, y, { d: d, p: 700, c: fine ? C1 : t === '? ' ? C0.mu : CG }); X += w; S.scrivi(fig(f), X, y, { d: d, p: 700, c: fine ? C1 : C0.tx }); pos[f + (a === q.p ? '>' : '')] = [X, y]; X += S.largo(fig(f), { d: d, p: 700 }); }); return X; }
  var yE = l ? (q.O ? 122 : 90) : 74, yP = l ? yE : q.O ? 176 : 116; if (l) { while (lunga(q.r, d) + lunga(q.p, d) + S.largo('  →  ', { d: d, p: 700 }) > W) d -= 0.5; tot = lunga(q.r, d) + lunga(q.p, d) + S.largo('  →  ', { d: d, p: 700 }); var X1 = riga(q.r, cx - tot / 2, yE); S.scrivi('  →  ', X1, yE, { d: d, p: 700, c: C0.mu }); riga(q.p, X1 + S.largo('  →  ', { d: d, p: 700 }), yE); } else { while (Math.max(lunga(q.r, d), lunga(q.p, d)) > W - 34) d -= 0.5; riga(q.r, cx - lunga(q.r, d) / 2, yE); riga(q.p, cx - lunga(q.p, d) / 2 + 12, yP); S.scrivi('→', cx - lunga(q.p, d) / 2 - 6, yP, { d: d, p: 700, c: C0.mu, a: 'center' }); }
  if (st.cop) { S.paragrafo(st.tipo === 'tipo' ? 'Scrivi i numeri di ossidazione di tutti gli elementi, prima e dopo.' : 'Chi cambia numero di ossidazione? Quanti elettroni? Poi il minimo comune multiplo.', cx, l ? 230 : 250, l ? 540 : 350, { a: 'center', d: l ? 20 : 16, p: 600, c: CH }); return; }
  function atomo(f, E, dopo) { var z = pos[f + (dopo ? '>' : '')], i = f.search(new RegExp(E + '(?![a-z])')), a = S.largo(fig(f.slice(0, i)), { d: d, p: 700 }); return [z[0] + a + S.largo(E, { d: d, p: 700 }) / 2, z[1]]; }
  /* parentesi quadre: ossidazione sopra, riduzione sotto (sul telefono due frecce dai reagenti ai prodotti) */
  var eti = []; if (q.O && p >= 1) [[q.O, COX, 'OX', '−', st.ko, 0], [q.R, CRE, 'RED', '+', st.kr, 1]].forEach(function (k) {
   var z = k[0], A = atomo(z.X, z.E, false), D = atomo(z.Y, z.E, true), sotto = k[5], te = k[2] + '  ' + k[3] + z.n + ' e⁻' + (p >= 3 ? '  × ' + k[4] : '');
   if (l) { var yn = sotto ? yE + 30 : yE - 27, yb = sotto ? yE + 50 : yE - 54; S.scrivi(seg(z.nx), A[0], yn, { a: 'center', d: 15, p: 700, c: k[1] }); S.scrivi(seg(z.ny), D[0], yn, { a: 'center', d: 15, p: 700, c: k[1] }); if (p >= 2) { var y1 = sotto ? yn + 6 : yn - 15; S.riga(A[0], y1, A[0], yb, k[1], 2); S.riga(A[0], yb, D[0], yb, k[1], 2); S.freccia(D[0], yb, D[0], y1, k[1], 2); S.scrivi(te, (A[0] + D[0]) / 2, sotto ? yb + 20 : yb - 8, { a: 'center', d: 17, p: 700, c: k[1] }); } }
   else { S.scrivi(seg(z.nx), A[0], yE - 19, { a: 'center', d: 13, p: 700, c: k[1] }); S.scrivi(seg(z.ny), D[0], yP + 23, { a: 'center', d: 13, p: 700, c: k[1] }); if (p >= 2) { S.freccia(A[0], yE + 8, D[0], yP - 17, k[1], 2); var u = sotto ? 0.72 : 0.3, xm = A[0] + (D[0] - A[0]) * u, wm = S.largo(te, { d: 13.5, p: 700 }) / 2 + 4; eti.push([te, L.limita(xm, wm + 4, 416 - wm), yE + 8 + (yP - 25 - yE) * u + 5, wm, k[1]]); } }
  });
  eti.forEach(function (z) { x.save(); x.fillStyle = 'rgba(12,18,40,.94)'; S.tondo(z[1] - z[3] - 3, z[2] - 14, 2 * z[3] + 6, 19, 6); x.fill(); x.restore(); S.scrivi(z[0], z[1], z[2], { a: 'center', d: 13.5, p: 700, c: z[4] }); });
  var y0 = l ? 222 : 218, tx = testoPasso(q, p);
  if (p <= 1) {
   /* tutti i numeri di ossidazione, prima e dopo */
   var el2 = []; T.forEach(function (f) { Object.keys(K.parse(f).atomi).forEach(function (e) { if (el2.indexOf(e) < 0) el2.push(e); }); }); var wc = l ? 118 : 94, nc = Math.min(el2.length, l ? 6 : 4), hh = l ? 62 : 50; if (p === 0 && q.O) { S.paragrafo('Premi "Passo successivo": prima i numeri di ossidazione di tutti gli elementi.', cx, y0 + 60, l ? 560 : 360, { a: 'center', d: l ? 18 : 15, p: 600, c: CH }); return; }
   el2.forEach(function (e, i) { var ri = Math.floor(i / nc), nq = Math.min(nc, el2.length - ri * nc), X = cx + (i % nc - (nq - 1) / 2) * (wc + 8) - wc / 2, Y = y0 + (l ? 12 : 0) + ri * (hh + 8), v = function (a) { var o = []; a.forEach(function (f) { if (atomi(f, e)) { var w = no(f, e); if (o.indexOf(w) < 0) o.push(w); } }); return o.map(seg).join(' e '); }, a = v(q.r), b = v(q.p), camb = a !== b; x.save(); x.fillStyle = camb ? 'rgba(255,217,59,.1)' : 'rgba(159,180,255,.06)'; x.strokeStyle = camb ? CG : 'rgba(159,180,255,.3)'; x.lineWidth = camb ? 2 : 1.3; S.tondo(X, Y, wc, hh, 9); x.fill(); x.stroke(); x.restore(); S.scrivi(e, X + wc / 2, Y + (l ? 24 : 20), { a: 'center', d: l ? 18 : 15.5, p: 700, c: camb ? CG : C0.tx }); var t = a + ' → ' + b; S.scrivi(t, X + wc / 2, Y + (l ? 49 : 41), entra(t, wc - 8, { a: 'center', d: l ? 16 : 13.5, p: 600 })); });
   S.paragrafo(tx, cx, l ? 380 : 350, l ? 720 : 396, { a: 'center', d: l ? 17.5 : 14.5, p: 600, c: C0.tx }); return;
  }
  /* elettroni ceduti e acquistati, uno sopra l'altro */
  if (p >= 3) { var dv = fine ? q.sol.div : 1, ced = st.ko * q.O.n / dv, acq = st.kr * q.R.n / dv, mx = Math.max(ced, acq), passoE = Math.min(l ? 24 : 18, (l ? 640 : 282) / mx), re = Math.min(l ? 9 : 6.5, passoE * 0.44), xl = l ? 128 : 92; [[ced, q.O.n, COX, 'ceduti'], [acq, q.R.n, CRE, 'acquistati']].forEach(function (k, i) { var y = y0 + (l ? 30 : 14) + i * (l ? 34 : 26); S.scrivi(k[3], xl - 14, y + 5, { a: 'right', d: l ? 15 : 13, p: 600, c: k[2] }); for (var j = 0; j < k[0]; j++) { var X = xl + passoE * (j + 0.5); if (j && j % k[1] === 0) S.riga(X - passoE / 2, y - re - 3, X - passoE / 2, y + re + 3, 'rgba(200,212,255,.7)', 1.5); O.sfera(x, X, y, re, j < Math.min(ced, acq) ? CE : CO); if (re > 6) O.segno(S, X, y, re, -1, INK); } S.scrivi(String(k[0]), xl + passoE * k[0] + 10, y + 5, { d: l ? 17 : 14.5, p: 700, c: ced === acq ? C1 : CO }); }); if (ced !== acq) tx = ced < acq ? 'Ceduti meno di quanti ne servono: aumenta le ossidazioni.' : 'Acquistati meno di quanti ne vengono ceduti: aumenta le riduzioni.'; else if (mcd(st.ko, st.kr) > 1) tx = 'Pari, ma i due numeri si dividono ancora per ' + mcd(st.ko, st.kr) + '.'; }
  S.paragrafo(tx, cx, p >= 3 ? (l ? 336 : 298) : (l ? 262 : 250), l ? 740 : 398, { a: 'center', d: l ? 18 : 15, p: 600, c: C0.tx }); if (p >= 3) S.scrivi('passo ' + p + ' di ' + ultimo(q), cx, l ? 424 : 396, { a: 'center', d: 13, c: C0.mu });
 }

 S = L.scena({ nome: 'Bilanciare una redox', file: 'redox-semireazioni', larga: [820, 440], stretta: [420, 404], riserva: 78, animata: true, quota: 0.5, disegna: disegna,
  passo: function (dt) { if (st.e !== 'somma' || !st.corre) return; st.f = Math.min(1, st.f + dt / 2.2); if (cur.f) cur.f.metti(Math.round(st.f * 100)); if (st.f >= 1) { st.corre = false; aggiorna(); } },
  daCapo: function () { if (st.e === 'somma') { st.f = 0; st.corre = true; } },
  descrivi: function () {
   if (st.cop) return 'Risposta coperta: rispondi alla domanda.'; if (st.e === 'semi') { var c = controlla(st.h, st.s); return 'Semireazione ' + scrivi(lati(st.h, st.s)) + '. ' + (c.tutto ? 'È bilanciata.' : 'Da sistemare: ' + ['atomi di ' + st.h.E, 'elettroni', 'cariche', 'masse'][c.passo - 1] + '. Cariche: ' + seg(c.Q[0]) + ' a sinistra e ' + seg(c.Q[1]) + ' a destra.'); }
   if (st.e === 'somma') { var M = somma(st.c, st.kr, st.ko); return 'Riduzione per ' + st.kr + ' e ossidazione per ' + st.ko + ': ceduti ' + M.ced + ' elettroni, acquistati ' + M.acq + '.' + (M.minimo ? ' Somma: ' + scrivi(M.fine) + '.' : ''); }
   return nomeDir(st.q) + '. ' + (st.p ? 'Passo ' + st.p + ': ' + testoPasso(st.q, st.p) : ''); },
  altrove: function () { return st.e === 'semi' ? 'gli stessi pezzi si aggiungono con i pulsanti più e meno accanto alla figura' : ''; },
  maniglie: function () {
   if (st.cop || st.e !== 'semi' || !geo.tr || st.fz.fermi) return []; return [['e', 'Elettroni'], ['q', st.h.z === 'H^+' ? 'Ioni H⁺' : 'Ioni OH⁻'], ['w', 'Molecole H₂O']].map(function (k) { var P = st.tr && st.tr.k === k[0] ? [st.tr.x, st.tr.y] : geo.tr[k[0]]; return { id: k[0], nome: k[1], x: P[0], y: P[1], r: S.stretta ? 19 : 25, segno: 0, cursore: 'grab', muovi: function (X, Y) { st.tr = { k: k[0], x: X, y: Y }; S.ridisegna(); }, fine: function () { var t = st.tr, G = geo.P; st.tr = null; if (t && t.x < G[0].x + G[0].w) metti(k[0], st.s[k[0]] - 1, true); else if (t && t.x > G[1].x) metti(k[0], st.s[k[0]] + 1, true); st.vol = null; S.ridisegna(); }, passo: function (dx, dy) { if (dx) metti(k[0], st.s[k[0]] + (dx > 0 ? 1 : -1)); }, valore: function () { var v = st.s[k[0]]; return v ? Math.abs(v) + ' ' + dove(v) : 'nessuno'; } }; });
  } });
 Bn.sx.appendChild(S.el);
 var R1 = L.letture('abcd'.split('').map(function (k) { return { id: k, nome: k }; })); Bn.sx.appendChild(R1.el);
 function letture() {
  var c = st.cop, V, M; if (st.e === 'semi') { M = controlla(st.h, st.s); V = [['Elettroni', st.s.e ? Math.abs(st.s.e) + ' ' + dove(st.s.e) : '0'], ['Cariche', seg(M.Q[0]) + ' e ' + seg(M.Q[1])], ['Passi a posto', (M.passo - 1) + ' su 4'], ['È una', st.h.tipo]]; }
  else if (st.e === 'somma') { M = somma(st.c, st.kr, st.ko); V = [['Ceduti', M.ced + ' e⁻'], ['Acquistati', M.acq + ' e⁻'], ['Ossidante', B(st.c.R.X)], ['Riducente', B(st.c.O.X)]]; }
  else V = st.q.O ? [['Ceduti', st.p >= 3 ? st.ko * st.q.O.n / dvF() + ' e⁻' : '–'], ['Acquistati', st.p >= 3 ? st.kr * st.q.R.n / dvF() + ' e⁻' : '–'], ['Ossidante', st.p ? B(st.q.R.X) : '–'], ['Riducente', st.p ? B(st.q.O.X) : '–']] : [['Ceduti', '0'], ['Acquistati', '0'], ['Ossidante', 'nessuno'], ['Riducente', 'nessuno']];
  'abcd'.split('').forEach(function (k, i) { R1.nome(k, V[i][0]); R1.metti(k, c ? null : V[i][1], '', ''); });
 }
 function dvF() { return st.p >= ultimo(st.q) ? st.q.sol.div : 1; } // all'ultimo passo si è già diviso
 var metodoEl = h('div');
 function aggiorna() { letture(); if (!st.cop) L.passi(metodoEl, st.e === 'semi' ? metodoSemi(st.h) : st.e === 'somma' ? metodoSomma(st.c) : st.q.O ? metodoDir(st.q) : ['Ogni elemento ha lo stesso numero di ossidazione prima e dopo: ' + tuttiNo(st.q) + '.', 'Se nessuno cambia, <b>non è una redox</b> e si bilancia come una reazione qualunque.']); S.ridisegna(); }

 /* ----- comandi ----- */
 var boxC = h('div', { style: 'display:contents' }), pE = L.scelta({ nome: 'Che cosa fai', riga: true, opzioni: [['semi', 'Semireazione'], ['somma', 'Somma'], ['diretto', 'Metodo diretto']], val: 'semi', onch: function (e) { vai(e, {}); } });
 function gruppi(l, nome) { return [['acido', 'Ambiente acido'], ['basico', 'Ambiente basico'], ['', 'Senza H⁺ né OH⁻']].map(function (k) { return { gruppo: k[1], opzioni: l.filter(function (z) { return z.amb === k[0]; }).map(function (z) { return [z.id, nome(z)]; }) }; }).filter(function (k) { return k.opzioni.length; }); }
 function vai(e, o) {
  S.scivola(); st.e = e; pE.metti(e); geo = {}; st.corre = false; st.vol = null; st.tr = null; S.animabile(e === 'somma' && !st.cop);
  if (e === 'semi') { st.h = o.h || semi(o.id || 'NO3^->NO') || SEMI[0]; st.s = o.s || vuota(); }
  if (e === 'somma') { st.c = o.c || cop(o.id || 's24') || COP[0]; st.kr = o.kr || 1; st.ko = o.ko || 1; st.f = o.f || 0; }
  if (e === 'diretto') { st.q = o.q || dir(o.id || 'd-s') || DIR[0]; st.p = o.p || 0; st.kr = o.kr || 1; st.ko = o.ko || 1; }
  comandi(); aggiorna();
 }
 function giusti() { var m = st.e === 'somma' ? mult(st.c) : st.q.sol; st.kr = m.kr; st.ko = m.ko; if (cur.kr) { cur.kr.metti(st.kr); cur.ko.metti(st.ko); } }
 function mettiP(p) { p = L.limita(p, 0, ultimo(st.q)); if (p > 3 && st.q.O) giusti(); if (p === st.p) return; st.p = p; aggiorna(); L.annuncia(testoPasso(st.q, p)); }
 function passaE() { st.f = 0; S.tocca(); if (S.viva) st.corre = true; else { st.f = 1; aggiorna(); } }
 function comandi() {
  boxC.innerHTML = ''; cur = {}; var f = st.fz, A = [], q = st.h; if (!f.exp) A.push(pE.el);
  if (st.e === 'semi') {
   if (!f.eq) A.push(L.menu({ nome: 'Semireazione', opzioni: gruppi(SEMI, nomeSemi), val: st.h.id, onch: function (v) { vai('semi', { id: v }); } }).el);
   var lat = function (v) { return v ? Math.abs(v) + ' ' + dove(v) : 'nessuno'; }, C = [['x', B(q.X) + ' a sinistra', 1, String], ['y', B(q.Y) + ' a destra', 1, String], ['e', 'Elettroni e⁻', -14, lat], ['q', q.z === 'H^+' ? 'Ioni H⁺' : 'Ioni OH⁻', -14, lat], ['w', 'Molecole H₂O', -14, lat]]; C.forEach(function (k) { cur[k[0]] = L.contatore({ nome: k[1], min: k[2], max: 14, passo: 1, val: st.s[k[0]], testo: k[3], onch: function (v) { metti(k[0], v); } }); A.push(cur[k[0]].el); });
   A.push(h('div', { class: 'lb-riga' }, [f.auto ? null : L.pulsante('Passo successivo', function () { passoSemi(); }, { classe: 'pri' }), f.auto ? null : L.pulsante('Mostra tutto', function () { svolgi(); }), L.pulsante('Svuota', function () { vai('semi', { h: st.h }); })].filter(Boolean)));
  } else if (st.e === 'somma') {
   if (!f.eq) A.push(L.menu({ nome: 'Reazione', opzioni: gruppi(COP, function (z) { return nomeCop(z) + ' (' + z.da + ')'; }), val: st.c.id, onch: function (v) { vai('somma', { id: v }); } }).el);
   [['kr', 'Riduzione ×'], ['ko', 'Ossidazione ×']].forEach(function (k) { cur[k[0]] = L.contatore({ nome: k[1], min: 1, max: 10, passo: 1, val: st[k[0]], testo: String, onch: function (v) { st[k[0]] = v; st.corre = false; st.f = 0; if (cur.f) cur.f.metti(0); aggiorna(); } }); A.push(cur[k[0]].el); });
   cur.f = L.cursore({ nome: 'Elettroni passati', unita: '%', min: 0, max: 100, passo: 5, val: Math.round(st.f * 100), testo: String, onch: function (v) { st.corre = false; st.f = v / 100; S.ridisegna(); } }); A.push(cur.f.el);
   A.push(h('div', { class: 'lb-riga' }, [L.pulsante('Fai passare gli elettroni', passaE, { classe: 'pri' }), f.auto ? null : L.pulsante('Usa il m.c.m.', function () { giusti(); passaE(); aggiorna(); })].filter(Boolean)));
  } else {
   if (!f.eq) A.push(L.menu({ nome: 'Equazione', opzioni: DIR.concat(FERME).map(function (z) { return [z.id, nomeDir(z) + ' (' + z.da.replace('slide 9, ', '') + ')']; }), val: st.q.id, onch: function (v) { vai('diretto', { q: dir(v) || FERME.filter(function (z) { return z.id === v; })[0] }); } }).el);
   if (st.q.O) { [['ko', 'Ossidazione ×'], ['kr', 'Riduzione ×']].forEach(function (k) { cur[k[0]] = L.contatore({ nome: k[1], min: 1, max: 10, passo: 1, val: st[k[0]], testo: String, onch: function (v) { st[k[0]] = v; st.p = 3; aggiorna(); } }); A.push(cur[k[0]].el); }); }
   A.push(h('div', { class: 'lb-riga' }, f.auto ? [] : [L.pulsante('Passo successivo', function () { mettiP(st.p + 1); }, { classe: 'pri' }), L.pulsante('Passo prima', function () { mettiP(st.p - 1); }), L.pulsante('Ricomincia', function () { vai('diretto', { q: st.q }); })]));
  }
  if (A.length) boxC.appendChild(L.gruppo(null, A)); if (f.metodo) return; boxC.appendChild(L.gruppo('Come si fa nel compito', [metodoEl]));
  boxC.appendChild(L.gruppo('Come leggere la figura', [h('p', { class: 'lb-nt', html: {
   semi: 'Trascina e⁻, ' + (q.z === 'H^+' ? 'H⁺' : 'OH⁻') + ' e H₂O a sinistra o a destra (o usa più e meno). I quattro riquadri sono i passi delle slide, nell’ordine giusto: ognuno si accende di verde quando i due lati sono pari. Gli elettroni valgono −1 nel conto delle cariche.',
   somma: 'In alto chi cede elettroni, in basso chi li acquista, con i posti da riempire. La semireazione avviene tante volte quante servono perché non avanzino né elettroni né posti. Quello che compare da tutte e due le parti si toglie.',
   diretto: 'Sopra l’ossidazione, sotto la riduzione, come sulle slide. Prima si pareggiano gli elettroni, poi si trovano gli altri coefficienti un elemento alla volta: H quasi alla fine, O serve da controllo.' }[st.e] })], { chiuso: true }));
 }

 /* ----- modi ----- */
 function prep(e, o, f) { return function () { st.fz = f; f.exp = 1; f.metodo = 1; f.eq = 1; f.auto = 1; vai(e, o); }; }
 function semiOk(bene) { return function () { var c = controlla(st.h, st.s), G = mcd(mcd(st.s.x, st.s.y), Math.abs(st.s.e)); return { ok: c.tutto, testo: c.tutto ? (G > 1 ? 'Giusta (puoi anche dividere tutto per ' + G + '). ' : '') + bene : ['Gli atomi di ' + st.h.E + ' non sono pari.', 'Gli elettroni non tornano con il cambio di numero di ossidazione.', 'Le cariche sono ' + seg(c.Q[0]) + ' e ' + seg(c.Q[1]) + '.', 'Mancano le masse: H e O non sono pari.'][c.passo - 1] }; }; }
 function pariOk(bene) { return function () { var a = st.e === 'somma' ? st.c.O.n : st.q.O.n, b = st.e === 'somma' ? st.c.R.n : st.q.R.n, pari = st.ko * a === st.kr * b, G = mcd(st.ko, st.kr); return { ok: pari && G === 1, testo: !pari ? 'Ceduti ' + st.ko * a + ', acquistati ' + st.kr * b + '.' : G > 1 ? 'Pari, ma si può dividere ancora per ' + G + '.' : bene }; }; }
 function mostraP() { giusti(); if (st.e === 'somma') passaE(); else { st.p = 3; S.scivola(3000, function (u) { var p = 3 + Math.floor(u * (ultimo(st.q) - 3) + 0.01); if (p !== st.p) { st.p = p; aggiorna(); } }); } aggiorna(); }
 var SFIDE = [
  { nome: 'Il nitrato', testo: 'Bilancia la semireazione <b>NO₃⁻ → NO</b> in ambiente acido (slide 9, p. 25).', prepara: prep('semi', { id: 'NO3^->NO' }, {}), verifica: semiOk('NO₃⁻ + 4 H⁺ + 3 e⁻ → NO + 2 H₂O.'), aiuto: 'N passa da +5 a +2. Poi conta le cariche: il nitrato vale −1.', mostra: function () { svolgi(3600); }, spiega: '3 e⁻ a sinistra, poi 4 H⁺ per arrivare a carica 0, poi 2 H₂O per l’idrogeno.' },
  { nome: 'Il permanganato', testo: 'Bilancia <b>MnO₄⁻ → Mn²⁺</b> in ambiente acido (quesito 3.19).', prepara: prep('semi', { id: 'MnO4^->Mn^2+' }, {}), verifica: semiOk('MnO₄⁻ + 8 H⁺ + 5 e⁻ → Mn²⁺ + 4 H₂O.'), aiuto: 'A destra la carica è +2: con gli elettroni a sinistra quanti H⁺ servono per arrivarci?', mostra: function () { svolgi(3600); }, spiega: 'A sinistra −1 − 5 = −6; per arrivare a +2 servono 8 H⁺.' },
  { nome: 'Due cromi', testo: 'Bilancia <b>Cr₂O₇²⁻ → Cr³⁺</b> in ambiente acido (problema 3.8 a).', prepara: prep('semi', { id: 'Cr2O7^2->Cr^3+' }, {}), verifica: semiOk('Cr₂O₇²⁻ + 14 H⁺ + 6 e⁻ → 2 Cr³⁺ + 7 H₂O.'), aiuto: 'Prima gli atomi: 2 Cr a sinistra. Ognuno acquista 3 elettroni.', mostra: function () { svolgi(3600); }, spiega: 'Con 2 Cr³⁺ gli elettroni sono 2 · 3 = 6, non 3.' },
  { nome: 'Ambiente basico', testo: 'Bilancia <b>MnO₄⁻ → MnO₂</b> in ambiente <b>basico</b>: qui le cariche si pareggiano con OH⁻.', prepara: prep('semi', { id: 'MnO4^->MnO2|b' }, {}), verifica: semiOk('MnO₄⁻ + 2 H₂O + 3 e⁻ → MnO₂ + 4 OH⁻.'), aiuto: 'A sinistra la carica è −4: gli OH⁻ vanno dove manca carica negativa.', mostra: function () { svolgi(3600); }, spiega: '4 OH⁻ a destra portano 4 H: servono 2 H₂O a sinistra.' },
  { nome: 'Permanganato e acqua ossigenata', testo: 'Scegli quante volte avviene ogni semireazione in <b>MnO₄⁻ + H₂O₂</b> (problema 3.6).', prepara: prep('somma', { id: 'P3.6' }, {}), verifica: pariOk('10 elettroni ceduti e 10 acquistati.'), aiuto: '5 elettroni da una parte e 2 dall’altra: minimo comune multiplo.', mostra: mostraP, spiega: 'm.c.m. di 5 e 2 = 10: riduzione × 2, ossidazione × 5.' },
  { nome: 'Zolfo e acido nitrico', testo: 'Pareggia gli elettroni in <b>S + HNO₃</b> con i numeri più piccoli (slide 9, p. 33).', prepara: prep('somma', { id: 's33' }, {}), verifica: pariOk('12 e 12: 4 HNO₃ + 3 S.'), aiuto: '4 ceduti da S, 3 acquistati da N.', mostra: mostraP, spiega: 'm.c.m. di 4 e 3 = 12: riduzione × 4, ossidazione × 3.' },
  { nome: 'Solfuro e permanganato', testo: 'Metodo diretto: trova i due moltiplicatori di <b>KMnO₄ + K₂S + HCl</b> (slide 9, p. 41 c).', prepara: prep('diretto', { id: 'd-c', p: 1 }, {}), verifica: pariOk('30 elettroni: 6 KMnO₄ e 5 K₂S.'), aiuto: 'S passa da −2 a +4, Mn da +7 a +2.', mostra: mostraP, spiega: 'S cede 6 e⁻ e Mn ne acquista 5: ossidazione × 5, riduzione × 6.' },
  { nome: 'Iodio e acido nitrico', testo: 'Metodo diretto su <b>I₂ + HNO₃ → HIO₃ + NO₂ + H₂O</b> (slide 9, p. 38): attenzione, gli atomi di iodio sono due.', prepara: prep('diretto', { id: 'd-i', p: 1 }, {}), verifica: pariOk('10 elettroni: 1 I₂ e 10 HNO₃.'), aiuto: 'Ogni I passa da 0 a +5, e in I₂ ce ne sono due.', mostra: mostraP, spiega: 'I₂ cede 2 · 5 = 10 e⁻, N ne acquista 1: ossidazione × 1, riduzione × 10.' }
 ];
 var modi = L.guida(Bn, { esito: esito, domanda: domanda, sfide: SFIDE, prepara: function () { st.cop = false; st.fz = {}; st.tipo = ''; }, esplora: function () { vai('semi', {}); },
  copri: function (q) { st.cop = true; st.tipo = q.tipo; st.fz = { exp: 1, metodo: 1, eq: 1, auto: 1 }; vai(q.e, { h: q.h, c: q.c, q: q.q }); boxC.innerHTML = ''; S.ridisegna(); },
  scopri: function (q) { st.cop = false; st.fz.fermi = 1; if (q.e === 'semi') svolgi(4200); else if (q.e === 'somma') { S.animabile(true); giusti(); aggiorna(); passaE(); } else if (!q.q.O) { st.p = 1; aggiorna(); } else { giusti(); aggiorna(); S.scivola(5200, function (u) { var p = Math.min(ultimo(st.q), Math.floor(u * (ultimo(st.q) + 0.6))); if (p !== st.p) { st.p = p; aggiorna(); } }); } } });
 Bn.dx.appendChild(boxC);
 var VAI = { 'Q3.19': ['semi', { id: 'MnO4^->Mn^2+' }], 'Q3.17': ['somma', { id: 'e3b', kr: 2, ko: 1 }], 'Q3.18': ['somma', { id: 'e3f', kr: 5, ko: 1 }] }, D = VAI[dati];
 if (D) vai(D[0], D[1]); else if (dati && cop(dati)) { var m0 = mult(cop(dati)); vai('somma', { id: dati, kr: m0.kr, ko: m0.ko }); } else if (dati && dir(dati)) vai('diretto', { id: dati }); else vai('semi', {});
 return { S: S, st: st, B: Bn };
}
g.B3LAB = g.B3LAB || {}; g.B3LAB.redox = { mount: mount, _core: { COP: COP, SEMI: SEMI, DIR: DIR, cop: cop, semi: semi, dir: dir, lati: lati, controlla: controlla, avanza: avanza, vuota: vuota, scrivi: scrivi, scriviSemi: scriviSemi, metodoSemi: metodoSemi, mult: mult, somma: somma, finale: finale, molecolare: molecolare, metodoSomma: metodoSomma, diretto: diretto, eqDir: eqDir, metodoDir: metodoDir, nomeCop: nomeCop, nomeSemi: nomeSemi, nomeDir: nomeDir, carica: carica, atomi: atomi, no: no, FERME: FERME, TIPI: TIPI, CHE: CHE, domanda: domanda } };
if (typeof module !== 'undefined') module.exports = g.B3LAB.redox;
})(typeof window !== 'undefined' ? window : globalThis);
