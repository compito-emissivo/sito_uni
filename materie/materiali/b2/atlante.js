/* Laboratori del Blocco 2 di Materiali strutturali (atomi e legami): conteggio degli atomi, gusci, curva U(r), Pauling, dilatazione.
 * Test: tests/materiali_b2_test.js. */
(function (g) {
'use strict';
var L = g.MatLab || (typeof require !== 'undefined' ? require('../core/lab.js') : null); if (!L) return;
var w = L.w, K = L.COL, num = L.num, sce = L.sce, caso = L.caso, pick = L.pick;

/* nome, densità g/cm³, massa molare */
var EL = { Al: ['alluminio', 2.70, 26.98], Ti: ['titanio', 4.51, 47.87], Fe: ['ferro', 7.87, 55.85], Cu: ['rame', 8.96, 63.55], W: ['tungsteno', 19.3, 183.8], Pb: ['piombo', 11.34, 207.2], Mg: ['magnesio', 1.74, 24.31], Si: ['silicio', 2.33, 28.09], C: ['diamante', 3.51, 12.01], Au: ['oro', 19.3, 197.0] };
function nn(e) { return EL[e][1] * L.NA / EL[e][2]; }
function dist(e) { return Math.pow(nn(e), -1 / 3) * 1e7; }
var ATO = {
 id: 'atomi', title: 'Quanti atomi, quanto vicini', units: ['m3-1'], dati: 'Il materiale',
 desc: 'Una finestra larga 2 nm su ogni materiale, con gli atomi alla distanza media. Il disegno è una griglia comoda: la disposizione vera è nel blocco 3.',
 par: [{ id: 'e', nome: 'materiale', opz: Object.keys(EL).map(function (k) { return [k, EL[k][0]]; }) }, { id: 'V', nome: 'quanti cm³ prendi', min: 0.5, max: 20, passo: 0.5, val: 1 }],
 figure: [{ titolo: 'finestra di 2 nm per 2 nm', iso: 1, vista: function () { return [-0.15, 2.15, -0.15, 2.15]; }, disegna: function (G, p, cop) { if (cop) return; var d = dist(p.e), i, j, r = 0.36 * d; L.scatola(G, 0, 0, 2, 2, { col: '#aab4cf' }); for (i = d / 2; i < 2; i += d) for (j = d / 2; j < 2; j += d) L.cerchio(G, i, j, r, { fill: K.f, col: K.f, alfa: 0.35 + 0.5 * Math.min(1, EL[p.e][2] / 200) }); G.segmento(d / 2, d / 2, 1.5 * d, d / 2, { col: K.g, larg: 3 }); } }],
 legenda: 'Colore più pieno = atomo più pesante. Il trattino giallo è la distanza media L.',
 valori: function (p) { var e = EL[p.e]; return [['densità', w(e[1]) + ' g/cm³'], ['massa molare', w(e[2]) + ' g/mol'], ['atomi per cm³', w(nn(p.e), 3)], ['distanza media', w(dist(p.e), 3) + ' nm'], ['massa presa', w(e[1] * p.V, 4) + ' g'], ['moli', w(e[1] * p.V / e[2], 3)], ['atomi presi', w(nn(p.e) * p.V, 3)]]; },
 nota: function (p) { return p.e === 'C' ? 'Il diamante è il più fitto di tutti: legami corti e fortissimi.' : p.e === 'Pb' ? 'Il piombo pesa tanto perché pesano i suoi atomi, non perché siano fitti.' : 'Confronta alluminio e oro: distanze quasi uguali, densità sette volte diversa.'; },
 casi: { 'b2-P1': { e: 'Cu', V: 1 }, 'b2-Q2': { e: 'Fe', V: 1 } },
 domande: [
  ['contatomi', 'Conta gli atomi', 'm3-1', function () { var e = pick(Object.keys(EL)), x = EL[e]; return num('Densità ' + w(x[1]) + ' g/cm³ e massa molare ' + w(x[2]) + ' g/mol (' + x[0] + '). Quanti atomi ci sono in un centimetro cubo, in unità di 10²²?', nn(e) / 1e22, 'n = ' + w(x[1]) + ' · 6,022·10²³/' + w(x[2]) + ' = ' + w(nn(e)) + ' atomi/cm³.', null, 0.01); }],
  ['distmedia', 'La distanza media', 'm3-1', function () { var n = caso(2, 18, 0.5); return num('Un solido ha ' + w(n) + '·10²² atomi per cm³. Quanto vale la distanza media fra atomi, in nm?', Math.pow(n * 1e22, -1 / 3) * 1e7, 'L = (1/n) alla 1/3 = ' + w(Math.pow(n * 1e22, -1 / 3)) + ' cm = ' + w(Math.pow(n * 1e22, -1 / 3) * 1e7) + ' nm.', null, 0.01); }],
  ['moli', 'Quante moli?', 'm3-1', function () { var e = pick(Object.keys(EL)), V = caso(2, 30), x = EL[e]; return num('Quante moli ci sono in ' + V + ' cm³ di ' + x[0] + ' (ρ = ' + w(x[1]) + ' g/cm³, M = ' + w(x[2]) + ' g/mol)?', V * x[1] / x[2], 'Massa ' + w(V * x[1]) + ' g, divisa per ' + w(x[2]) + ' g/mol: ' + w(V * x[1] / x[2]) + ' mol.', null, 0.01); }]]
};

/* ---------- gusci ---------- */
var SIM = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar'.split(' ');
function gusci(Z) { var c = [2, 8, 8], o = []; c.forEach(function (k) { var q = Math.min(k, Z); if (q > 0) o.push(q); Z -= q; }); return o; }
function valenza(Z) { var q = gusci(Z); return q[q.length - 1]; }
function tende(Z) { var v = valenza(Z); if (Z === 1) return 'cede o condivide il suo elettrone'; if (Z === 2 || v === 8) return 'non fa niente: è già stabile'; return v <= 3 && Z !== 5 ? 'cede ' + v + (v === 1 ? ' elettrone' : ' elettroni') + ' e diventa ' + SIM[Z - 1] + (v > 1 ? '⁺²⁺³'.slice(v === 2 ? 1 : 2, v === 2 ? 2 : 4).replace('⁺³', '³') : '') + '⁺' : v <= 5 ? 'condivide elettroni' : 'prende ' + (8 - v) + (v === 7 ? ' elettrone' : ' elettroni') + ', oppure li condivide'; }
var GUS = {
 id: 'gusci', title: 'Riempi i gusci', units: ['m3-2', 'm3-4'], dati: 'L’atomo',
 desc: 'Aggiungi un protone e un elettrone alla volta, dall’idrogeno all’argon. Guarda quando il guscio esterno arriva a 8.',
 par: [{ id: 'Z', nome: 'numero atomico Z', min: 1, max: 18, passo: 1, val: 11 }], scorri: 'Z', scorriTesto: 'Riempi',
 figure: [{ titolo: 'gusci occupati', iso: 2, vista: function () { return [-4, 4, -3.8, 3.8]; }, disegna: function (G, p, cop) { if (cop) return; var q = gusci(p.Z); L.cerchio(G, 0, 0, 0.55, { fill: K.g }); q.forEach(function (n, k) { var r = 1.3 + k * 1.05, i, a, u = k === q.length - 1; L.cerchio(G, 0, 0, r, { col: '#8a95b5' }); for (i = 0; i < n; i++) { a = Math.PI / 2 + 2 * Math.PI * i / n; L.cerchio(G, r * Math.cos(a), r * Math.sin(a), 0.17, { fill: u ? K.x0 : K.f }); } }); } }],
 legenda: 'In viola gli elettroni di valenza. Modello semplificato: funziona bene fino all’argon.',
 valori: function (p) { return [['elemento', SIM[p.Z - 1]], ['gusci', gusci(p.Z).join(' + ')], ['elettroni di valenza', String(valenza(p.Z))], ['che cosa fa', tende(p.Z)]]; },
 casi: { 'b2-Q4': { Z: 17 }, 'b2-Q9': { Z: 7 } },
 domande: [
  ['capienza', 'Capienza di un livello', 'm3-2', function () { var n = caso(1, 6); return num('Quanti elettroni può contenere al massimo il livello con n = ' + n + '?', 2 * n * n, '2n² = 2 · ' + n * n + ' = ' + 2 * n * n + '.', null, 0.001); }],
  ['valenza', 'Elettroni di valenza', 'm3-2', function () { var Z = caso(3, 18); return num('Quanti elettroni ha nel guscio esterno l’elemento con Z = ' + Z + '?', valenza(Z), 'Gusci: ' + gusci(Z).join(' + ') + '. L’ultimo ne ha ' + valenza(Z) + '.', null, 0.001); }],
  ['legami', 'Quanti legami covalenti?', 'm3-4', function () { var v = pick([4, 5, 6, 7]); return num('Un non metallo ha ' + v + ' elettroni di valenza. Quanti legami covalenti fa al massimo, per la regola dell’ottetto?', 8 - v, '8 − ' + v + ' = ' + (8 - v) + '.', null, 0.001); }],
  ['ione', 'Che cosa diventa?', 'm3-2', function () { var z = pick([['Li', 3, 'cede un elettrone e diventa catione'], ['Na', 11, 'cede un elettrone e diventa catione'], ['F', 9, 'prende un elettrone e diventa anione'], ['Cl', 17, 'prende un elettrone e diventa anione'], ['Ne', 10, 'resta com’è'], ['Ar', 18, 'resta com’è']]); return sce('L’elemento ' + z[0] + ' ha Z = ' + z[1] + '. Per arrivare a una configurazione stabile', z[2], ['cede un elettrone e diventa catione', 'prende un elettrone e diventa anione', 'resta com’è', 'cede un elettrone e diventa anione'].filter(function (x) { return x !== z[2]; }), 'Gusci: ' + gusci(z[1]).join(' + ') + '. Chi perde elettroni resta positivo.'); }]]
};

/* ---------- curva U(r) ---------- */
function cop1(p) { var A = p.A, B = p.B * 1e-6, n = +p.n, r = Math.pow(n * B / A, 1 / (n - 1)), U = A / r * (1 - 1 / n), k = n * U / r / r * 0.1602, x = r * Math.pow((n + 1) / 2, 1 / (n - 1)); return { A: A, B: B, n: n, r: r, U: U, k: k, E: k / r, x: x, F: A / x / x * (1 - 2 / (n + 1)) * 0.1602, u: function (q) { return -A / q + B / Math.pow(q, n); }, f: function (q) { return (A / q / q - n * B / Math.pow(q, n + 1)) * 0.1602; } }; }
var par1 = [{ id: 'A', nome: 'A (attrazione, eV·nm)', min: 0.8, max: 3, passo: 0.1, val: 1.4 }, { id: 'B', nome: 'B (repulsione, milionesimi)', min: 3, max: 20, passo: 0.1, val: 5.9 }, { id: 'n', nome: 'esponente n', opz: [['8', '8'], ['9', '9'], ['10', '10'], ['11', '11']] }, { id: 'r', nome: 'distanza r (nm)', min: 0.18, max: 0.7, passo: 0.002, val: 0.4 }];
var COP = {
 id: 'coppia', title: 'Avvicina due atomi', units: ['m3-3', 'm3-6'], dati: 'La coppia',
 desc: 'U(r) = −A/r + B/rⁿ. Muovi la distanza e segui energia e forza insieme: dove la prima è minima, la seconda vale zero.',
 par: par1, scorri: 'r', scorriTesto: 'Allontana',
 figure: [
  { titolo: 'energia U (eV)', vista: function (p) { var c = cop1(p); return [0.12, 0.72, -1.35 * c.U, 0.8 * c.U]; }, disegna: function (G, p, cop) { if (cop) return; var c = cop1(p); G.funzione(function (x) { return x < 0.12 ? NaN : -c.A / x; }, { col: K.ok, larg: 1.6, tratt: true }); G.funzione(function (x) { return x < 0.12 ? NaN : c.B / Math.pow(x, c.n); }, { col: K.no || '#ff8a8a', larg: 1.6, tratt: true }); G.funzione(function (x) { return x < 0.12 ? NaN : c.u(x); }, { col: K.f, larg: 3 }); G.vert(c.r, { col: K.x0, et: 'r₀' }); G.punto(p.r, c.u(p.r), { col: K.g }); } },
  { titolo: 'forza F (nN), positiva se si attraggono', vista: function (p) { var c = cop1(p); return [0.12, 0.72, -1.2 * c.F, 1.4 * c.F]; }, disegna: function (G, p, cop) { if (cop) return; var c = cop1(p); G.funzione(function (x) { return x < 0.12 ? NaN : c.f(x); }, { col: K.f, larg: 3 }); G.vert(c.r, { col: K.x0 }); G.punto(c.x, c.F, { col: K.ok, et: 'massimo' }); G.punto(p.r, c.f(p.r), { col: K.g }); } }],
 legenda: 'Tratteggiate: attrazione in verde, repulsione in rosso. Continua: la somma.',
 valori: function (p) { var c = cop1(p); return [['r₀', w(c.r, 3) + ' nm'], ['energia di legame', w(c.U, 3) + ' eV = ' + w(c.U * 96.485, 3) + ' kJ/mol'], ['forza massima', w(c.F, 3) + ' nN a ' + w(c.x, 3) + ' nm'], ['rigidezza U″', w(c.k, 3) + ' N/m'], ['E stimato', w(c.E, 3) + ' GPa'], ['qui: U', w(c.u(p.r), 3) + ' eV'], ['qui: F', w(c.f(p.r), 3) + ' nN']]; },
 nota: function (p) { var c = cop1(p); return Math.abs(p.r - c.r) < 0.004 ? 'Sei nel minimo: forza nulla.' : p.r < c.r ? 'Troppo vicini: la repulsione spinge fuori con una forza enorme.' : p.r < c.x ? 'Gli atomi si tirano, e più li allontani più tirano: come una molla.' : 'Oltre il massimo la forza cala: da qui il legame cede da solo.'; },
 casi: { 'b2-P4': { A: 1.4, B: 7.3, n: '9', r: 0.29 }, 'ex-26feb-3a': { A: 2.2, B: 17, n: '10', r: 0.35 }, 'ex-26feb-3b': { A: 2.2, B: 17, n: '10', r: 0.42 }, 'ex-21cov-u': { A: 2.4, B: 8.4, n: '8', r: 0.224 } },
 domande: [
  ['erre0', 'Trova la distanza', 'm3-3', function () { var c = cop1({ A: caso(1, 2.8, 0.1), B: caso(4, 18, 0.5), n: caso(8, 11) }); return num('U(r) = −' + w(c.A) + '/r + ' + w(c.B * 1e6) + '·10⁻⁶/r alla ' + c.n + ' (eV, nm). Quanto vale la distanza di equilibrio, in nm?', c.r, 'r₀ alla ' + (c.n - 1) + ' = ' + c.n + ' · ' + w(c.B * 1e6) + '·10⁻⁶/' + w(c.A) + ' = ' + w(c.n * c.B / c.A) + '; r₀ = ' + w(c.r) + ' nm.', null, 0.01); }],
  ['enleg', 'Trova l’energia di legame', 'm3-3', function () { var A = caso(1, 2.8, 0.1), r = caso(0.2, 0.4, 0.005), n = caso(8, 11); return num('Attrazione −' + w(A) + '/r (eV, nm), repulsione con esponente ' + n + '. La distanza di equilibrio è ' + w(r) + ' nm. Quanto vale l’energia di legame, in eV?', A / r * (1 - 1 / n), 'U_b = ' + w(A) + '/' + w(r) + ' · (1 − 1/' + n + ') = ' + w(A / r * (1 - 1 / n)) + ' eV.', null, 0.01); }],
  ['molla', 'Dal legame a E', 'm3-6', function () { var U = caso(2, 9, 0.5), r = caso(0.22, 0.36, 0.01), n = caso(8, 11), k = n * U / r / r * 0.1602; return num('Energia di legame ' + w(U) + ' eV, r₀ = ' + w(r) + ' nm, esponenti 1 e ' + n + '. Con il modello dei piani, quanto vale E in GPa?', k / r, 'U″ = ' + n + ' · ' + w(U) + '/' + w(r) + '² = ' + w(n * U / r / r) + ' eV/nm² = ' + w(k) + ' N/m; diviso r₀: ' + w(k / r) + ' GPa.', null, 0.015); }],
  ['segnoforza', 'Tirano o spingono?', 'm3-3', function () { var r = caso(0.2, 0.32, 0.01), z = pick([-1, 0, 1]), x = +(r + z * caso(0.02, 0.05, 0.01)).toFixed(3); return sce('La distanza di equilibrio è ' + w(r) + ' nm e i due atomi si trovano a ' + w(x) + ' nm. La forza netta è', z < 0 ? 'repulsiva' : z > 0 ? 'attrattiva' : 'nulla', ['repulsiva', 'attrattiva', 'nulla'].filter(function (q, i) { return i !== z + (z < 0 ? 1 : z > 0 ? 0 : 2); }), 'Più vicini di r₀ si respingono, più lontani si attraggono, in r₀ la forza è zero.'); }]]
};

/* ---------- Pauling ---------- */
var X = { Li: 0.98, Na: 0.93, K: 0.82, Mg: 1.31, Ca: 1.00, Al: 1.61, Ti: 1.54, Zr: 1.33, Fe: 1.83, Si: 1.90, B: 2.04, H: 2.20, C: 2.55, N: 3.04, O: 3.44, F: 3.98, Cl: 3.16, Zn: 1.65 }, CAT = ['Na', 'K', 'Li', 'Mg', 'Ca', 'Al', 'Ti', 'Zr', 'Fe', 'Zn', 'Si', 'B'], AN = ['O', 'F', 'Cl', 'N', 'C'];
function ion(d) { return 100 * (1 - Math.exp(-d * d / 4)); }
var PAU = {
 id: 'pauling', title: 'Ionico o covalente?', units: ['m3-4'], dati: 'Il legame',
 desc: 'Scegli due elementi e leggi quanto pende la bilancia. La formula è una stima e nasce per i ceramici.',
 par: [{ id: 'a', nome: 'chi cede', opz: CAT.map(function (k) { return [k, k + ' (' + w(X[k]) + ')']; }), val: 'Mg' }, { id: 'b', nome: 'chi prende', opz: AN.map(function (k) { return [k, k + ' (' + w(X[k]) + ')']; }), val: 'O' }],
 figure: [{ titolo: 'percentuale ionica e differenza di elettronegatività', vista: function () { return [-0.25, 3.5, -12, 112]; }, disegna: function (G, p, cop) { if (cop) return; var d = X[p.b] - X[p.a]; G.funzione(function (x) { return x < 0 ? NaN : ion(x); }, { col: K.f, larg: 3 }); G.segmento(d, 0, d, ion(d), { col: K.g, tratt: true }); G.punto(d, ion(d), { col: K.g, et: p.a + '–' + p.b }); } }],
 valori: function (p) { var d = X[p.b] - X[p.a]; return [['ΔX', w(d, 3)], ['ionico', w(ion(d), 3) + '%'], ['covalente', w(100 - ion(d), 3) + '%'], ['quindi', ion(d) > 50 ? 'prevale l’ionico' : 'prevale il covalente']]; },
 nota: function (p) { return p.b === 'C' ? 'I carburi sono quasi tutti covalenti: durissimi, usati per utensili e abrasivi.' : p.b === 'F' ? 'Il fluoro è il più elettronegativo di tutti: fluoruri molto ionici.' : 'La metà esatta cade a ΔX = 1,67.'; },
 casi: { 'b2-P7': { a: 'Mg', b: 'O' } },
 domande: [
  ['percion', 'Percentuale ionica', 'm3-4', function () { var a = pick(CAT), b = pick(AN), d = X[b] - X[a]; return num('Elettronegatività: ' + a + ' ' + w(X[a]) + ', ' + b + ' ' + w(X[b]) + '. Quale percentuale ionica stima Pauling?', ion(d), 'ΔX = ' + w(d) + '; covalente = 100 · exp(−' + w(d * d / 4) + ') = ' + w(100 - ion(d)) + '%; ionico ' + w(ion(d)) + '%.', null, 0.015); }],
  ['tipoleg', 'Che legame è?', 'm3-4', function () { var z = pick([['rame puro', 'metallico'], ['una lega ferro-nichel', 'metallico'], ['cloruro di sodio', 'ionico'], ['fluoruro di litio', 'ionico'], ['diamante', 'covalente'], ['una molecola di azoto', 'covalente'], ['due molecole di metano vicine', 'secondario'], ['due atomi di argon', 'secondario']]); return sce('Quale legame prevale in questo caso: ' + z[0] + '?', z[1], ['metallico', 'ionico', 'covalente', 'secondario'].filter(function (x) { return x !== z[1]; }), 'Metalli fra loro: metallico. Metallo e non metallo: ionico. Non metalli: covalente. Fra molecole apolari o gas nobili: secondario.'); }]]
};

/* ---------- dilatazione ---------- */
function buca(U, r0) { var n = 8; return function (r) { var q = r0 / r; return U / (n - 1) * (Math.pow(q, n) - n * q); }; }
function giri(p) { var h = buca(p.U, 0.3), e = -p.U + p.T / 1000 * 1.1; return { h: h, e: e, a: L.zero(function (r) { return h(r) - e; }, 0.15, 0.3), b: L.zero(function (r) { return h(r) - e; }, 0.3, 4) }; }
var DIL = {
 id: 'dilatazione', title: 'Scalda la buca', units: ['m3-6', 'm3-5'], dati: 'L’oscillazione',
 desc: 'Un atomo oscilla fra le due pareti della buca. Scaldando sale, e il punto medio si sposta verso destra. L’energia termica è ingrandita, per vedere l’effetto.',
 par: [{ id: 'U', nome: 'profondità della buca (eV)', min: 2, max: 9, passo: 0.5, val: 3 }, { id: 'T', nome: 'temperatura (K)', min: 50, max: 1500, passo: 25, val: 600 }], scorri: 'T', scorriTesto: 'Scalda',
 figure: [{ titolo: 'energia (eV) e distanza (nm)', vista: function (p) { return [0.18, 0.72, -1.12 * p.U, 0.35 * p.U]; }, disegna: function (G, p, cop) { if (cop) return; var c = giri(p), m = (c.a + c.b) / 2; G.funzione(function (r) { return r < 0.15 ? NaN : c.h(r); }, { col: K.f, larg: 3 }); G.vert(0.3, { col: '#aab4cf', et: 'r₀' }); G.segmento(c.a, c.e, c.b, c.e, { col: K.no || '#ff8a8a', larg: 3 }); G.punto(m, c.e, { col: K.g, et: 'media' }); } }],
 valori: function (p) { var c = giri(p), m = (c.a + c.b) / 2; return [['oscilla fra', w(c.a, 3) + ' e ' + w(c.b, 3) + ' nm'], ['distanza media', w(m, 4) + ' nm'], ['spostamento', w(100 * (m / 0.3 - 1), 3) + '% (ingrandito)'], ['rigidezza U″', w(8 * p.U / 0.09 * 0.1602, 3) + ' N/m']]; },
 nota: function (p) { return p.U > 6 ? 'Buca profonda: a pari temperatura si dilata poco, ed è anche più rigida.' : 'Buca bassa: basta poco calore per spostare il centro. Alza la profondità e confronta.'; },
 casi: { 'b2-Q12': { U: 8, T: 600 }, 'b2-Q13': { U: 3, T: 1200 } },
 domande: [
  ['confronto', 'Due materiali a confronto', 'm3-6', function () { var a = caso(3, 5), b = a + caso(2, 4), q = pick([['ha il modulo elastico più alto', 1], ['fonde a temperatura più bassa', 0], ['si dilata di più scaldandolo', 0], ['fonde a temperatura più alta', 1]]), g = q[1] ? 'il secondo' : 'il primo'; return sce('Due materiali hanno la stessa distanza di equilibrio e la stessa forma di U(r). L’energia di legame è ' + a + ' eV nel primo e ' + b + ' eV nel secondo. Quale ' + q[0] + '?', g, ['il primo', 'il secondo', 'nessuno: sono uguali'].filter(function (x) { return x !== g; }), 'Buca più profonda: più rigida, fonde più tardi, si dilata meno.'); }],
  ['termica', 'Contro il calore', 'm3-5', function () { var U = caso(5, 45, 5), T = pick([293, 350, 400, 450]); return num('Un legame secondario vale ' + U + ' kJ/mol. Quante volte supera l’energia termica RT a ' + T + ' K (R = 8,314 J/(mol·K))?', U * 1000 / 8.314 / T, 'RT = 8,314 · ' + T + ' = ' + w(8.314 * T) + ' J/mol; rapporto ' + w(U * 1000 / 8.314 / T) + '.', null, 0.01); }]]
};
L.atlante(2, [ATO, GUS, COP, PAU, DIL]);
})(typeof window !== 'undefined' ? window : globalThis);
