/* Materiali strutturali · Blocco 14 · Esercizi del simulatore (window.MatProve).
 * genera(tipo, seme, famiglia) ricostruisce sempre lo stesso esercizio dal seme: la prova in corso salva solo i semi (cambiare i generatori cambia le prove in corso).
 * Esercizio: { tipo, fam, testo, domande }. Domanda: { d, x, u, s } numero da calcolare · { d, o, ok, s } a scelta · { v: 'b1-RA1' } voce del sito (teoria, oppure domanda di una prova vera).
 * VERE: le otto prove che abbiamo, fatte con le voci ex- dei blocchi. tests/simulatore_materiali_b14_test.js rilegge i testi e ricalcola tutto per un'altra strada. */
(function (g) {
'use strict';
function rng(seed) { var a = (Number(seed) >>> 0) || 1; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function pick(r, L) { return L[Math.floor(r() * L.length)]; }
function mescola(r, L) { L = L.slice(); for (var i = L.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = L[i]; L[i] = L[j]; L[j] = x; } return L; }
/* a, a + p, …, b senza code decimali */
function fra(r, a, b, p) { var k = Math.floor(r() * (Math.round((b - a) / p) + 1)); return +(a + k * p).toFixed(9); }
var SU = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function n(x, c) { // 0,00132 → 0,00132; 1,3e-7 → 1,3·10⁻⁷
 if (!x) return '0'; var a = Math.abs(x), t; c = c || 4; if (a >= 1e6 || a < 1e-3) { t = x.toExponential(c - 1).split('e'); return n(+t[0], c) + '·10' + (+t[1] < 0 ? '⁻' : '') + String(Math.abs(+t[1])).replace(/\d/g, function (d) { return SU[d]; }); }
 t = a >= Math.pow(10, c) ? String(Math.round(x)) : String(+x.toPrecision(c)); return t.replace('-', '−').replace('.', ',');
}
function val(d, x, u, s) { return { d: d, x: x, u: u || '', s: s }; }
function sce(r, d, giusta, altre, s) { var o = mescola(r, [giusta].concat(altre)); return { d: d, o: o, ok: o.indexOf(giusta), s: s }; }
/* articolo davanti alla percentuale: il 35, l’11, lo 0,9 */
function il(x) { x = n(x); return (/^(8|11$|1$|1,)/.test(x) ? 'l’' : /^0/.test(x) ? 'lo ' : 'il ') + x + '%'; }
function lg(x) { return Math.log(x) / Math.LN10; }
function erf(x) { var s = 0, t = x, k = 0; while (Math.abs(t) > 1e-15) { s += t / (2 * k + 1); k++; t *= -x * x / k; } return 2 / Math.sqrt(Math.PI) * s; }
function inv(y) { var a = 0, b = 4, i, c; for (i = 0; i < 80; i++) { c = (a + b) / 2; if (erf(c) < y) a = c; else b = c; } return a; }
var R = 8.314, FA = 96500, NA = 6.022e23, PI = Math.PI;

/* ================= 1 · prove meccaniche ================= */
var PROVE = {
 trazione: function (r) {
  var d = pick(r, [8, 9, 10, 12]), l = 5 * d, A = PI * d * d / 4, dl = +(l * fra(r, 0.001, 0.0016, 0.0002)).toFixed(3), E0 = fra(r, 196, 212, 2), Fe = +(E0 * dl / l * A).toFixed(1), rp = fra(r, 380, 700, 20), F2 = +(rp * A / 1000).toFixed(1), Fm = +(rp * A / 1000 * fra(r, 1.15, 1.45, 0.05)).toFixed(1), lf = +(l * (1 + fra(r, 0.12, 0.28, 0.01))).toFixed(1), E = Fe * l / (A * dl);
  return { testo: 'Provino cilindrico di acciaio, diametro ' + n(d) + ' mm e tratto utile ' + l + ' mm. Sul tratto dritto della curva forza-allungamento si legge ' + n(Fe) + ' kN a ' + n(dl) + ' mm. La parallela che parte da ε = 0,002 taglia la curva a ' + n(F2) + ' kN. La forza massima è ' + n(Fm) + ' kN. Dopo la rottura il tratto utile misura ' + n(lf) + ' mm.', domande: [
   val('Modulo elastico', E, 'GPa', 'A₀ = π·' + d + '²/4 = ' + n(A) + ' mm². σ = ' + n(Fe) + ' kN diviso A₀ = ' + n(1000 * Fe / A) + ' MPa, ε = ' + n(dl) + '/' + l + ' = ' + n(dl / l) + '. E = ' + n(E) + ' GPa.'), val('Rp0,2', 1000 * F2 / A, 'MPa', n(1000 * F2) + '/' + n(A) + ' = ' + n(1000 * F2 / A) + ' MPa.'), val('Rm', 1000 * Fm / A, 'MPa', n(1000 * Fm) + '/' + n(A) + ' = ' + n(1000 * Fm / A) + ' MPa. Si divide sempre per l’area iniziale.'), val('Allungamento a rottura A%', 100 * (lf - l) / l, '%', '(' + n(lf) + ' − ' + l + ')/' + l + ' = ' + n((lf - l) / l) + '.')], teoria: ['b1-RA1', 'b1-RA2', 'b1-RA4'] };
 },
 scarico: function (r) {
  var d = pick(r, [8, 9, 10]), l = pick(r, [22, 25, 40, 50]), A = PI * d * d / 4, E = fra(r, 190, 210, 5), sg = fra(r, 600, 1000, 50), F = +(sg * A / 1000).toFixed(1), el = sg / E / 1000 * l, D = +(el * fra(r, 2, 4, 0.5)).toFixed(3), s = 1000 * F / A, e = D / l;
  return { testo: 'Provino di acciaio con diametro ' + d + ' mm, tratto utile ' + l + ' mm e modulo ' + E + ' GPa. La prova si ferma prima della strizione: la forza è ' + n(F) + ' kN e l’allungamento ' + n(D) + ' mm. Poi si toglie il carico.', domande: [
   val('Allungamento che resta dopo lo scarico', D - s / E / 1000 * l, 'mm', 'σ = ' + n(s) + ' MPa. Si recupera σ/E = ' + n(s / E / 1000) + ', cioè ' + n(s / E / 1000 * l) + ' mm. Restano ' + n(D) + ' − ' + n(s / E / 1000 * l) + ' = ' + n(D - s / E / 1000 * l) + ' mm.'), val('Sforzo reale sotto carico', s * (1 + e), 'MPa', 'ε = ' + n(e) + '. σ·(1 + ε) = ' + n(s * (1 + e)) + ' MPa.'), val('Deformazione reale sotto carico', Math.log(1 + e), '', 'ln(1 + ' + n(e) + ') = ' + n(Math.log(1 + e)) + '.'), val('Energia elastica restituita per unità di volume', s * s / 2 / E / 1000, 'MJ/m³', 'σ²/(2E) = ' + n(s) + '²/(2 · ' + E + '000) = ' + n(s * s / 2 / E / 1000) + ' MPa, cioè MJ/m³.')], teoria: ['b1-RA3', 'b1-RA4', 'b1-RA2'] };
 },
 hollomon: function (r) {
  for (;;) {
   var d = fra(r, 10, 20, 1), A = PI * d * d / 4, m = fra(r, 0.26, 0.45, 0.01), K = fra(r, 500, 1000, 50), e = [0.1, fra(r, 0.2, 0.23, 0.01), 0.25], v = e.map(function (x) { return Math.log(1 + x); }), F = [0, 1].map(function (i) { return +(K * Math.pow(v[i], m) * A / (1 + e[i]) / 1000).toFixed(1); }), s = [0, 1].map(function (i) { return 1000 * F[i] * (1 + e[i]) / A; }); m = Math.log(s[1] / s[0]) / Math.log(v[1] / v[0]); K = s[0] / Math.pow(v[0], m); if (F[1] <= F[0] || m < 0.24) continue; var s3 = K * Math.pow(v[2], m), A3 = A / 1.25;
   return { testo: 'Un provino cilindrico di diametro ' + d + ' mm è tirato con ' + n(F[0]) + ' kN a ε = 0,1 e con ' + n(F[1]) + ' kN a ε = ' + n(e[1]) + ' (deformazioni ingegneristiche, prima della strizione). Vale la legge di Hollomon.', domande: [
    val('Esponente n', m, '', 'Valori reali: ' + n(s[0]) + ' MPa a ' + n(v[0]) + ' e ' + n(s[1]) + ' MPa a ' + n(v[1]) + '. n = ln(' + n(s[1] / s[0]) + ')/ln(' + n(v[1] / v[0]) + ') = ' + n(m) + '.'), val('Costante K', K, 'MPa', n(s[0]) + '/' + n(v[0]) + '^' + n(m) + ' = ' + n(K) + ' MPa.'), val('Forza che serve a ε = 0,25', s3 * A3 / 1000, 'kN', 'ε reale = ' + n(v[2]) + ', σ reale = ' + n(s3) + ' MPa, sezione ' + n(A) + '/1,25 = ' + n(A3) + ' mm². F = ' + n(s3 * A3 / 1000) + ' kN.'), val('Diametro a ε = 0,25', d / Math.sqrt(1.25), 'mm', 'Volume costante: ' + d + '/√1,25 = ' + n(d / Math.sqrt(1.25)) + ' mm.')], teoria: ['b1-RA3', 'b6-RA5'] };
  }
 },
 trafila: function (r) {
  var a = fra(r, 6, 14, 1), b = +(a * pick(r, [0.4, 0.5, 0.6, 0.7])).toFixed(1), K = fra(r, 300, 900, 50), m = fra(r, 0.15, 0.4, 0.01), e = 2 * Math.log(a / b), s = K * Math.pow(e, m), A = PI * b * b / 4;
  return { testo: 'Un filo di diametro ' + a + ' mm viene trafilato a freddo fino a ' + n(b) + ' mm. Il materiale segue Hollomon con K = ' + K + ' MPa e n = ' + n(m) + '. Attriti trascurati.', domande: [
   val('Deformazione reale', e, '', '2·ln(' + a + '/' + n(b) + ') = ' + n(e) + '.'), val('Snervamento del filo finito', s, 'MPa', K + ' · ' + n(e) + '^' + n(m) + ' = ' + n(s) + ' MPa.'), val('Forza di trafilatura (stima del corso: tutto il filo in uscita allo sforzo finale)', s * A / 1000, 'kN', 'Sezione finale ' + n(A) + ' mm². F = ' + n(s * A / 1000) + ' kN.'), val('Lavoro di deformazione per unità di volume', K * Math.pow(e, m + 1) / (m + 1), 'MJ/m³', 'K·ε^(n+1)/(n+1) = ' + n(K * Math.pow(e, m + 1) / (m + 1)) + ' MJ/m³.')], teoria: ['b6-RA4', 'b1-RA3', 'b6-RA6'] };
 }
};

/* ================= 2 · legami e cristalli ================= */
var MET = [['CFC', 'rame', 0.128, 63.55], ['CFC', 'alluminio', 0.143, 26.98], ['CFC', 'nichel', 0.125, 58.69], ['CFC', 'argento', 0.144, 107.9], ['CFC', 'platino', 0.139, 195.1], ['CCC', 'ferro', 0.124, 55.85], ['CCC', 'cromo', 0.125, 52], ['CCC', 'tungsteno', 0.137, 183.8], ['CCC', 'molibdeno', 0.136, 95.94], ['CCC', 'tantalio', 0.143, 180.9]];
var LIN = { CFC: { '[1 0 0]': 1, '[1 1 0]': Math.SQRT2, '[1 1 1]': 1 / Math.sqrt(3) }, CCC: { '[1 0 0]': 1, '[1 1 0]': Math.SQRT1_2, '[1 1 1]': 2 / Math.sqrt(3) } }, PLA = { CFC: { '(1 0 0)': 2, '(1 1 0)': Math.SQRT2, '(1 1 1)': 4 / Math.sqrt(3) }, CCC: { '(1 0 0)': 1, '(1 1 0)': Math.SQRT2 } };
var SIS = { CFC: [[[1, 1, 1], [0, 1, -1]], [[1, 1, 1], [1, 0, -1]], [[1, 1, -1], [1, 0, 1]], [[1, -1, 1], [1, 1, 0]], [[-1, 1, 1], [1, 1, 0]]], CCC: [[[1, 1, 0], [1, -1, 1]], [[1, 0, 1], [1, 1, -1]], [[0, 1, 1], [1, 1, -1]], [[1, -1, 0], [1, 1, 1]]] };
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function ind(v, a, b) { return a + v.map(function (x) { return n(x); }).join(' ') + b; }
var CRISTALLI = {
 cella: function (r) {
  var m = pick(r, MET), c = m[0], N = c === 'CFC' ? 4 : 2, a = c === 'CFC' ? 2 * Math.SQRT2 * m[2] : 4 * m[2] / Math.sqrt(3), P = pick(r, Object.keys(PLA[c])), D = pick(r, Object.keys(LIN[c])), ro = N * m[3] / (Math.pow(a, 3) * 1e-21 * NA);
  return { testo: 'Metallo: ' + m[1] + ', reticolo ' + c + ', raggio atomico ' + n(m[2]) + ' nm, massa atomica ' + n(m[3]) + ' g/mol.', domande: [
   val('Lato della cella', a, 'nm', c === 'CFC' ? 'Contatto sulla diagonale di faccia: a = 2√2·R = ' + n(a) + ' nm.' : 'Contatto sulla diagonale del cubo: a = 4R/√3 = ' + n(a) + ' nm.'), val('Densità teorica', ro, 'g/cm³', N + ' atomi per cella. ' + N + ' · ' + n(m[3]) + '/(' + n(a) + '³·10⁻²¹ · 6,022·10²³) = ' + n(ro) + ' g/cm³.'), val('Densità planare sul piano ' + P, PLA[c][P] / a / a, 'atomi/nm²', 'Si contano gli atomi con il centro sul piano: ' + n(PLA[c][P]) + '/a² = ' + n(PLA[c][P] / a / a) + ' atomi/nm².'), val('Densità lineare lungo ' + D, LIN[c][D] / a, 'atomi/nm', n(LIN[c][D]) + '/a = ' + n(LIN[c][D] / a) + ' atomi/nm.')], teoria: ['b3-RA1', 'b3-RA2', 'b3-RA4', 'b3-RA7'] };
 },
 schmid: function (r) {
  for (;;) {
   var c = pick(r, ['CFC', 'CCC']), S = pick(r, SIS[c]), t = pick(r, [[0, 0, 1], [1, 0, 0], [0, 1, 0], [1, 0, 1], [0, 1, 1], [1, 2, 3], [1, 2, 0], [0, 1, 2]]), f = Math.abs(dot(t, S[0])) / Math.sqrt(dot(t, t) * dot(S[0], S[0])), l = Math.abs(dot(t, S[1])) / Math.sqrt(dot(t, t) * dot(S[1], S[1])), m = f * l; if (m < 0.12) continue;
   var tc = fra(r, 5, 60, 1), A = fra(r, 20, 80, 10), a = fra(r, 0.28, 0.41, 0.01), b = c === 'CFC' ? a / Math.SQRT2 : a * Math.sqrt(3) / 2;
   return { testo: 'Un monocristallo cubico ' + c + ' con lato di cella ' + n(a) + ' nm è tirato lungo ' + ind(t, '[', ']') + '. Lo scorrimento avviene sul piano ' + ind(S[0], '(', ')') + ' nella direzione ' + ind(S[1], '[', ']') + '. Lo sforzo di taglio critico è ' + tc + ' MPa e la sezione ' + A + ' mm².', domande: [
    val('Fattore di Schmid', m, '', 'cos φ = ' + n(f) + ', cos λ = ' + n(l) + '. Prodotto ' + n(m) + '.'), val('Trazione che fa partire lo scorrimento', tc / m, 'MPa', tc + '/' + n(m) + ' = ' + n(tc / m) + ' MPa.'), val('Forza corrispondente', tc / m * A / 1000, 'kN', n(tc / m) + ' · ' + A + ' = ' + n(tc / m * A) + ' N.'), val('Modulo del vettore di Burgers della dislocazione unitaria', b, 'nm', c === 'CFC' ? 'a/√2 = ' + n(b) + ' nm.' : 'a·√3/2 = ' + n(b) + ' nm.')], teoria: ['b6-RA1', 'b6-RA2', 'b4-RA5', 'ex-22giub-1a', 'ex-22giub-1b'] };
  }
 },
 legame: function (r) {
  var A = fra(r, 1.2, 1.8, 0.1), z = pick(r, [8, 9, 10]), r1 = fra(r, 0.26, 0.36, 0.01), B = +(A * Math.pow(r1, z - 1) / z * 1e6).toPrecision(2) * 1e-6, r0 = Math.pow(z * B / A, 1 / (z - 1)), U = A / r0 * (1 - 1 / z), k = z * U / r0 / r0, E = k * 0.1602 / r0, rf = r0 * Math.pow((z + 1) / 2, 1 / (z - 1)), F = (A / rf / rf - z * B / Math.pow(rf, z + 1)) * 0.1602;
  return { testo: 'L’energia potenziale di due atomi è U(r) = −A/r + B/r^' + z + ', con r in nm e U in eV. A = ' + n(A) + ' eV·nm, B = ' + n(B, 2) + ' eV·nm^' + z + '. 1 eV = 1,602·10⁻¹⁹ J.', domande: [
   val('Distanza di equilibrio', r0, 'nm', 'dU/dr = 0: r₀ = (' + z + '·B/A)^(1/' + (z - 1) + ') = ' + n(r0) + ' nm.'), val('Energia di legame (valore positivo)', U, 'eV', 'A/r₀ · (1 − 1/' + z + ') = ' + n(U) + ' eV.'), val('Modulo elastico stimato dalla curvatura', E, 'GPa', 'U″ = ' + z + '·U/r₀² = ' + n(k) + ' eV/nm² = ' + n(k * 0.1602) + ' N/m. Diviso r₀ fa ' + n(E) + ' GPa.'), val('Forza massima che il legame regge', F, 'nN', 'U″ = 0 a r = ' + n(rf) + ' nm. Lì F = ' + n(F / 0.1602) + ' eV/nm = ' + n(F) + ' nN.')], teoria: ['b2-RA3', 'b2-RA4', 'b2-RA6'] };
 }
};

/* ================= 3 · diffusione e ricottura ================= */
var CINETICA = {
 cementazione: function (r) {
  var T = fra(r, 850, 960, 10), c0 = fra(r, 0.1, 0.25, 0.01), cs = fra(r, 0.75, 1.05, 0.05), c = fra(r, 0.3, 0.45, 0.01), x = fra(r, 0.6, 1.6, 0.1), D = 0.23e-4 * Math.exp(-137850 / R / (T + 273)), y = (cs - c) / (cs - c0), z = inv(y), t = Math.pow(x / 1000 / 2 / z, 2) / D, T2 = 1 / (1 / (T + 273) - R * Math.LN2 / 137850) - 273, x2 = +(x * 1.5).toFixed(2), z2 = z * x2 / x, c2 = cs - (cs - c0) * erf(z2);
  return { testo: 'Un acciaio con ' + il(c0) + ' di C si cementa a ' + T + ' °C, con la superficie tenuta a' + il(cs).replace('lo', 'llo').replace('l’', 'll’') + '. Si vuole ' + il(c) + ' a ' + n(x) + ' mm di profondità. D₀ = 0,23·10⁻⁴ m²/s, Q = 137 850 J/mol.', domande: [
   val('Coefficiente di diffusione, in unità di 10⁻¹¹ m²/s', D * 1e11, '·10⁻¹¹ m²/s', '0,23·10⁻⁴ · exp(−137850/(8,314 · ' + (T + 273) + ')) = ' + n(D) + ' m²/s.'), val('Durata del trattamento', t / 3600, 'ore', 'erf z = ' + n(y) + ', z = ' + n(z, 3) + '. t = (x/(2z))²/D = ' + n(t) + ' s = ' + n(t / 3600) + ' h.'), val('Temperatura che dimezza il tempo', T2, '°C', '1/T₂ = 1/' + (T + 273) + ' − 8,314 · 0,693/137850. T₂ = ' + n(T2 + 273) + ' K = ' + n(T2) + ' °C.'), val('Carbonio a ' + n(x2) + ' mm nello stesso istante', c2, '%', 'z cresce come x: ' + n(z2, 3) + ', erf = ' + n(erf(z2)) + '. C = ' + n(cs) + ' − ' + n(cs - c0) + ' · ' + n(erf(z2)) + ' = ' + n(c2, 3) + '%.')], teoria: ['b5-RA1', 'b5-RA3', 'b5-RA4', 'b5-RA5'] };
 },
 avrami: function (r) {
  var m = fra(r, 1.8, 3.5, 0.1), X = fra(r, 0.15, 0.4, 0.05), t = fra(r, 1.5, 6, 0.5), k = -Math.log(1 - X) / Math.pow(t, m), t5 = Math.pow(Math.LN2 / k, 1 / m), t9 = Math.pow(-Math.log(0.05) / k, 1 / m), t2 = +(t * 1.5).toFixed(2), X2 = 1 - Math.exp(-k * Math.pow(t2, m));
  return { testo: 'La ricristallizzazione di una lega incrudita segue l’equazione di Avrami con n = ' + n(m) + '. Dopo ' + n(t) + ' ore la frazione ricristallizzata è ' + n(X) + '.', domande: [
   val('Tempo di ricristallizzazione (frazione 0,5)', t5, 'ore', 't = ' + n(t) + ' · (0,693/' + n(-Math.log(1 - X)) + ')^(1/' + n(m) + ') = ' + n(t5) + ' h.'), val('Frazione ricristallizzata dopo ' + n(t2) + ' ore', X2, '', 'k·t^n cresce di 1,5^' + n(m) + ' volte: ' + n(-Math.log(1 - X2)) + '. f = 1 − e^(−' + n(-Math.log(1 - X2)) + ') = ' + n(X2) + '.'), val('Tempo per arrivare al 95%', t9, 'ore', '−ln 0,05 = 2,996. t = ' + n(t) + ' · (2,996/' + n(-Math.log(1 - X)) + ')^(1/' + n(m) + ') = ' + n(t9) + ' h.')], teoria: ['b6-RA6', 'ex-22giub-2a', 'ex-25set-2'] };
 },
 grani: function (r) {
  var a = fra(r, 10, 19, 1), b = a + fra(r, 4, 7, 1), c = b + fra(r, 3, 6, 1), t2 = fra(r, 5, 8, 1), s1 = fra(r, 520, 640, 10), s2 = s1 - fra(r, 40, 90, 10), m = Math.log(t2) / Math.log(b / a), t3 = Math.pow(c / a, m), k = (s1 - s2) / (1 / Math.sqrt(a) - 1 / Math.sqrt(b)), s0 = s1 - k / Math.sqrt(a); if (m > 6 || s0 < 50) return CINETICA.grani(r);
  return { testo: 'A 700 °C i grani di una lega misurano ' + a + ' µm dopo 1 ora, con snervamento ' + s1 + ' MPa, e ' + b + ' µm dopo ' + t2 + ' ore, con snervamento ' + s2 + ' MPa. Il grano di partenza è trascurabile.', domande: [
   val('Esponente n della crescita, in dⁿ = K·t', m, '', 'ln ' + t2 + '/ln(' + b + '/' + a + ') = ' + n(m) + '.'), val('Tempo per arrivare a ' + c + ' µm', t3, 'ore', '(' + c + '/' + a + ')^' + n(m) + ' = ' + n(t3) + ' h.'), val('Costante k di Hall-Petch', k, 'MPa·√µm', '(' + s1 + ' − ' + s2 + ')/(1/√' + a + ' − 1/√' + b + ') = ' + n(k) + '.'), val('Snervamento con grani da ' + c + ' µm', s0 + k / Math.sqrt(c), 'MPa', 'σ₀ = ' + n(s0) + ' MPa. σ₀ + k/√' + c + ' = ' + n(s0 + k / Math.sqrt(c)) + ' MPa.')], teoria: ['b6-RA3', 'b6-RA7', 'b6-RA4'] };
 }
};

/* ================= 4 · diagrammi di stato e solidificazione ================= */
var NUC = [['oro', 0.1441, 1065, 1160, 132], ['rame', 0.1278, 1085, 1628, 177], ['argento', 0.1445, 962, 965, 126]];
var STATO = {
 eutettico: function (r) {
  var a = fra(r, 5, 20, 1), e = fra(r, 38, 62, 1), b = fra(r, 82, 97, 1), ipo = pick(r, [0, 1]), c = ipo ? fra(r, a + 6, e - 6, 1) : fra(r, e + 6, b - 6, 1), v = ipo ? (c - a) / (e - a) : (b - c) / (b - e), al = (b - c) / (b - a), ae = (b - e) / (b - a);
  return { testo: 'Due metalli A e B formano un eutettico al ' + e + '% di B. Alla temperatura eutettica α scioglie al massimo ' + il(a) + ' di B e β contiene ' + il(b) + ' di B (percentuali in peso). Si raffredda lentamente una lega con ' + il(c) + ' di B.', domande: [
   sce(r, 'Quale fase si forma per prima dal liquido?', ipo ? 'α' : 'β', [ipo ? 'β' : 'α', 'tutte e due insieme'], c + '% è ' + (ipo ? 'a sinistra' : 'a destra') + ' dell’eutettico: la lega è ' + (ipo ? 'ipoeutettica' : 'ipereutettica') + '.'), val('Costituente eutettico appena sotto la temperatura eutettica', 100 * v, '%', 'È il liquido che restava: ' + (ipo ? '(' + c + ' − ' + a + ')/(' + e + ' − ' + a + ')' : '(' + b + ' − ' + c + ')/(' + b + ' − ' + e + ')') + ' = ' + n(v) + '.'), val('Fase α in tutto, appena sotto la temperatura eutettica', 100 * al, '%', '(' + b + ' − ' + c + ')/(' + b + ' − ' + a + ') = ' + n(al) + '.'), val('Fase α dentro il costituente eutettico', 100 * ae, '%', '(' + b + ' − ' + e + ')/(' + b + ' − ' + a + ') = ' + n(ae) + '. Non dipende dalla lega.')], teoria: ['b7-RA2', 'b7-RA3', 'b7-RA6', 'ex-25est-2c'] };
 },
 nucleo: function (r) {
  var m = pick(r, NUC), T = m[2] - fra(r, 280, 560, 10), Tm = m[2] + 273, dT = m[2] - T, al = m[3] * dT / Tm, rs = 2 * m[4] * 1e-7 / al, W = 16 * PI / 3 * Math.pow(m[4] * 1e-7, 3) / al / al, a = 2 * Math.SQRT2 * m[1], N = 4 * 4 / 3 * PI * Math.pow(rs * 1e7, 3) / Math.pow(a, 3);
  return { testo: 'Per l’elemento CFC «' + m[0] + '» il testo fornisce: raggio atomico ' + n(m[1]) + ' nm, temperatura di fusione ' + m[2] + ' °C, calore di fusione ' + m[3] + ' J/cm³, energia superficiale solido-liquido ' + m[4] + '·10⁻⁷ J/cm². Il liquido è sottoraffreddato a ' + T + ' °C. Nucleazione omogenea.', domande: [
   val('Raggio critico', rs * 1e7, 'nm', 'ΔT = ' + dT + ' K. Energia guadagnata per volume: ' + m[3] + ' · ' + dT + '/' + Tm + ' = ' + n(al) + ' J/cm³. r* = 2γ/' + n(al) + ' = ' + n(rs * 1e7) + ' nm.'), val('Energia del nucleo critico, in unità di 10⁻¹⁹ J', W * 1e19, '·10⁻¹⁹ J', '16π·γ³/(3 · ' + n(al) + '²) = ' + n(W) + ' J.'), val('Atomi nel nucleo critico', N, 'atomi', 'a = 2√2·R = ' + n(a) + ' nm. Volume del nucleo diviso a³, per 4 atomi: ' + n(N, 3) + '.')], teoria: ['b7-RA7', 'b7-RA8', 'b7-RA4'] };
 }
};

/* ================= 5 · acciai e leghe leggere ================= */
var ACCIAI = {
 ipo: function (r) {
  var c = fra(r, 0.15, 0.65, 0.01), p = (c - 0.022) / 0.758, f = (6.67 - c) / 6.648;
  return { testo: 'Un acciaio con ' + il(c) + ' di carbonio si raffredda lentamente dal campo austenitico a temperatura ambiente. Usa 0,022%, 0,78% e 6,67% per ferrite, austenite e cementite a 723 °C.', domande: [
   val('Perlite appena sotto 723 °C', 100 * p, '%', '(' + n(c) + ' − 0,022)/(0,78 − 0,022) = ' + n(p) + '.'), val('Ferrite proeutettoidica', 100 * (1 - p), '%', 'È quello che manca alla perlite: ' + n(1 - p) + '.'), val('Ferrite in tutto, appena sotto 723 °C', 100 * f, '%', '(6,67 − ' + n(c) + ')/(6,67 − 0,022) = ' + n(f) + '. Comprende quella dentro la perlite.')], teoria: ['b8-RA1', 'b8-RA3', 'b8-RA6', 'ex-25lug-1a'], teoria2: ['b8-RA4', 'b8-RA5', 'b8-RA7', 'b8-RA8', 'ex-25lug-1c'] };
 },
 iper: function (r) {
  var c = fra(r, 1.02, 1.6, 0.02), g8 = 0.95, v = (c - g8) / (6.67 - g8), k = (c - 0.78) / 5.89, f = (6.67 - c) / 6.648;
  return { testo: 'Un acciaio con ' + il(c) + ' di carbonio si raffredda lentamente da 1150 °C. A 800 °C l’austenite satura contiene lo 0,95% di C. A 723 °C usa 0,022%, 0,78% e 6,67% per ferrite, austenite e cementite.', domande: [
   val('Cementite a 800 °C', 100 * v, '%', '(' + n(c) + ' − 0,95)/(6,67 − 0,95) = ' + n(v) + '.'), val('Perlite appena sotto 723 °C', 100 * (1 - k), '%', '(6,67 − ' + n(c) + ')/(6,67 − 0,78) = ' + n(1 - k) + '.'), val('Ferrite in tutto, appena sotto 723 °C', 100 * f, '%', '(6,67 − ' + n(c) + ')/(6,67 − 0,022) = ' + n(f) + '.')], teoria: ['b8-RA1', 'b8-RA2', 'ex-25set-1a'], teoria2: ['b8-RA8', 'b8-RA9', 'b8-RA10', 'b9-RA6', 'ex-25lug-1d'] };
 },
 alluminio: function (r) {
  var c = fra(r, 3, 5, 0.1), ca = fra(r, 0.1, 0.5, 0.1), v = (c - ca) / (54 - ca), T1 = fra(r, 160, 200, 10), t1 = fra(r, 8, 20, 1), T2 = T1 - fra(r, 20, 40, 10), Q = fra(r, 110, 135, 5), t2 = t1 * Math.exp(Q * 1000 / R * (1 / (T2 + 273) - 1 / (T1 + 273)));
  return { testo: 'Una lega Al-Cu con ' + il(c) + ' di rame in peso si solubilizza, si tempra e si invecchia. A bassa temperatura α scioglie ' + il(ca) + ' di Cu e la fase θ ne contiene il 54%. A ' + T1 + ' °C il massimo di durezza arriva dopo ' + t1 + ' ore. Per la diffusione del rame usa Q = ' + Q + ' kJ/mol.', domande: [
   val('Fase θ all’equilibrio, a bassa temperatura', 100 * v, '%', '(' + n(c) + ' − ' + n(ca) + ')/(54 − ' + n(ca) + ') = ' + n(v) + '.'), val('Tempo per arrivare al massimo a ' + T2 + ' °C', t2, 'ore', 'D·t costante: ' + t1 + ' · exp(' + Q + '000/8,314 · (1/' + (T2 + 273) + ' − 1/' + (T1 + 273) + ')) = ' + n(t2) + ' h.'), sce(r, 'Se lasci la lega in forno molto oltre il massimo, che cosa succede?', 'i precipitati crescono e la durezza cala', ['i precipitati si sciolgono e la durezza resta', 'la durezza continua a salire'], 'È il sovrainvecchiamento: particelle grandi e lontane, più facili da aggirare.')], teoria: ['b9-RA3', 'b9-RA4', 'ex-22lug-1c'], teoria2: ['b9-RA1', 'b9-RA2', 'b9-RA7', 'ex-22lug-1a', 'ex-22lug-1d'] };
 }
};

/* ================= 6 · frattura, fatica, creep ================= */
var ROTTURA = {
 creep: function (r) {
  var T1 = fra(r, 660, 675, 1), s1 = fra(r, 60, 66, 1), v1 = fra(r, 4, 6, 0.1), T2 = pick(r, [610, 615]), v2 = fra(r, 7, 9, 0.1), v3 = fra(r, 4.2, 5, 0.1), v4 = fra(r, 5.5, 6.5, 0.1), T = fra(r, 690, 715, 5), s = fra(r, 90, 115, 5), eR = pick(r, [0.05, 0.1, 0.15]), Q = R * Math.log(10 * v1 / v2) / (1 / (T2 + 273) - 1 / (T1 + 273)), m = Math.log(10 * v3 / v4) / Math.log(75 / 45), v = v1 * 1e-6 * Math.pow(s / s1, m) * Math.exp(Q / R * (1 / (T1 + 273) - 1 / (T + 273)));
  return { testo: 'Quattro prove di creep danno queste velocità nello stadio secondario: ' + T1 + ' °C e ' + s1 + ' MPa, ' + n(v1) + '·10⁻⁶ h⁻¹; ' + T2 + ' °C e ' + s1 + ' MPa, ' + n(v2) + '·10⁻⁷ h⁻¹; 640 °C e 75 MPa, ' + n(v3) + '·10⁻⁶ h⁻¹; 640 °C e 45 MPa, ' + n(v4) + '·10⁻⁷ h⁻¹. Il pezzo si rompe a una deformazione di ' + n(eR) + ' e lavora a ' + T + ' °C con ' + s + ' MPa.', domande: [
   val('Energia di attivazione Q', Q / 1000, 'kJ/mol', 'Due prove alla stessa tensione: 8,314 · ln(' + n(10 * v1 / v2) + ')/(1/' + (T2 + 273) + ' − 1/' + (T1 + 273) + ') = ' + n(Q) + ' J/mol.'), val('Esponente n della tensione', m, '', 'Due prove alla stessa temperatura: ln(' + n(10 * v3 / v4) + ')/ln(75/45) = ' + n(m) + '.'), val('Velocità in esercizio, in unità di 10⁻⁵ h⁻¹', v * 1e5, '·10⁻⁵ h⁻¹', 'Dalla prima prova: ' + n(v1) + '·10⁻⁶ · (' + s + '/' + s1 + ')^' + n(m) + ' · exp(Q/R · (1/' + (T1 + 273) + ' − 1/' + (T + 273) + ')) = ' + n(v, 3) + ' h⁻¹.'), val('Durata, trascurando il primo stadio', eR / v, 'ore', n(eR) + '/' + n(v, 3) + ' = ' + n(eR / v, 3) + ' ore.')], teoria: ['b10-RA8', 'b10-RA9', 'ex-25lug-3a'] };
 },
 paris: function (r) {
  var s = fra(r, 90, 160, 10), c = fra(r, 20, 80, 10), T = pick(r, [20, 30, 40, 60]), y = pick(r, [1, 2, 3]), K = fra(r, 28, 50, 2), C = fra(r, 0.8, 1.6, 0.1), N = y * 3.1536e7 / T, af = Math.pow(K / s, 2) / PI, k = C * 1e-12 * Math.pow(s * Math.sqrt(PI), 3) / 2, a0 = Math.pow(1 / Math.sqrt(af) + N * k, -2);
  return { testo: 'Un pezzo lavora fra ' + s + ' MPa di trazione e ' + c + ' MPa di compressione, un ciclo ogni ' + T + ' secondi, e deve durare ' + y + (y === 1 ? ' anno' : ' anni') + ' (365 giorni l’uno). KIc = ' + K + ' MPa·√m. Legge di Paris con m = 3 e C = ' + n(C) + '·10⁻¹² (MPa, metri). B = 1.', domande: [
   val('Cicli da sopportare, in milioni', N / 1e6, 'milioni', y + ' · 31 536 000/' + T + ' = ' + n(N / 1e6) + ' milioni.'), val('Cricca critica', af * 1000, 'mm', '(' + K + '/' + s + ')²/π = ' + n(af) + ' m.'), val('Cricca iniziale più grande che puoi accettare', a0 * 1000, 'mm', 'Conta solo la trazione: Δσ = ' + s + ' MPa. Con m = 3: 1/√a₀ = 1/√af + N·C·(Δσ·√π)³/2 = ' + n(1 / Math.sqrt(af)) + ' + ' + n(N * k) + '. a₀ = ' + n(a0) + ' m.')], teoria: ['b10-RA3', 'b10-RA4', 'b10-RA5', 'b10-RA6', 'b10-RA7'] };
 },
 larson: function (r) {
  var T1 = fra(r, 850, 950, 10), t1 = fra(r, 200, 900, 50), P = (T1 + 273) * (20 + lg(t1)), T2 = T1 - fra(r, 30, 60, 10), t2 = Math.pow(10, P / (T2 + 273) - 20), t3 = pick(r, [10000, 20000, 50000]), T3 = P / (20 + lg(t3)) - 273;
  return { testo: 'Una superlega sotto carico costante si rompe per creep dopo ' + t1 + ' ore a ' + T1 + ' °C. Usa il parametro di Larson-Miller P = T·(20 + log t), con T in kelvin, t in ore e logaritmo in base 10.', domande: [
   val('Parametro P, in migliaia', P / 1000, '·10³', (T1 + 273) + ' · (20 + ' + n(lg(t1)) + ') = ' + n(P, 5) + '.'), val('Durata a ' + T2 + ' °C, stesso carico', t2, 'ore', 'log t = ' + n(P, 5) + '/' + (T2 + 273) + ' − 20 = ' + n(P / (T2 + 273) - 20) + '. t = ' + n(t2, 3) + ' ore.'), val('Temperatura massima per durare ' + t3 + ' ore', T3, '°C', n(P, 5) + '/(20 + ' + n(lg(t3)) + ') = ' + n(T3 + 273) + ' K = ' + n(T3) + ' °C.')], teoria: ['b10-RA8', 'b10-RA9', 'ex-25lug-3a'] };
 }
};

/* ================= 7 · polimeri e compositi ================= */
var COMPOSITI = {
 rottura: function (r) {
  var A = pick(r, [200, 250, 300, 400]), Em = fra(r, 2.5, 4, 0.1), Ef = fra(r, 70, 85, 1), Rf = fra(r, 1000, 1600, 100), v = fra(r, 0.2, 0.5, 0.05), E = v * Ef + (1 - v) * Em, e = Rf / Ef / 1000, s = 1000 * E * e; if (1000 * Em * e > 72) return COMPOSITI.rottura(r);
  return { testo: 'Un composito a fibre di vetro lunghe, con sezione ' + A + ' mm², è tirato lungo le fibre fino a rottura. Matrice: E = ' + n(Em) + ' GPa, si rompe a 80 MPa. Fibre: E = ' + Ef + ' GPa, si rompono a ' + Rf + ' MPa, frazione in volume ' + n(v) + '.', domande: [
   val('Modulo elastico lungo le fibre', E, 'GPa', n(v) + ' · ' + Ef + ' + ' + n(1 - v) + ' · ' + n(Em) + ' = ' + n(E) + ' GPa.'), val('Deformazione a rottura', 100 * e, '%', 'Cedono prima le fibre: ' + Rf + '/' + Ef + '000 = ' + n(e) + '. La matrice lì è solo a ' + n(1000 * Em * e, 3) + ' MPa.'), val('Forza a rottura', s * A / 1000, 'kN', 'σ = ' + n(E) + '·10³ · ' + n(e) + ' = ' + n(s) + ' MPa. Per ' + A + ' mm² fa ' + n(s * A / 1000) + ' kN.'), val('Parte del carico portata dalle fibre', 100 * v * Ef / E, '%', n(v * Ef) + '/' + n(E) + ' = ' + n(v * Ef / E) + '.')], teoria: ['b12-RA8', 'b12-RA9', 'b12-RA10'] };
 },
 lamina: function (r) {
  var l = pick(r, [200, 300, 400]), b = pick(r, [100, 200, 250]), h = pick(r, [2, 4, 5]), v = fra(r, 0.3, 0.6, 0.05), Ef = fra(r, 200, 240, 10), Em = fra(r, 3, 4, 0.5), F = fra(r, 40, 120, 5), E = v * Ef + (1 - v) * Em, P = 1 / (v / Ef + (1 - v) / Em), e = 1000 * F / (b * h) / E / 1000;
  return { testo: 'Una lamina di resina e fibre di carbonio è lunga ' + l + ' mm nella direzione delle fibre, larga ' + b + ' mm e spessa ' + h + ' mm. Fibre: ' + Ef + ' GPa, frazione ' + n(v) + '. Matrice: ' + n(Em) + ' GPa. Si tira lungo le fibre con ' + F + ' kN.', domande: [
   val('Modulo parallelo alle fibre', E, 'GPa', n(v) + ' · ' + Ef + ' + ' + n(1 - v) + ' · ' + n(Em) + ' = ' + n(E) + ' GPa.'), val('Modulo ortogonale alle fibre', P, 'GPa', '1/E = ' + n(v) + '/' + Ef + ' + ' + n(1 - v) + '/' + n(Em) + ' = ' + n(1 / P) + '. E = ' + n(P) + ' GPa.'), val('Allungamento della lamina', e * l, 'mm', 'σ = ' + n(1000 * F / b / h) + ' MPa, ε = ' + n(e) + '. Per ' + l + ' mm fa ' + n(e * l) + ' mm.'), val('Forza portata dalle fibre', F * v * Ef / E, 'kN', F + ' · ' + n(v * Ef / E) + ' = ' + n(F * v * Ef / E) + ' kN.')], teoria: ['b12-RA7', 'b12-RA8', 'b12-RA9'] };
 },
 gomma: function (r) {
  var G = fra(r, 0.3, 1.2, 0.1), l = fra(r, 1.4, 3, 0.1), A = pick(r, [20, 50, 100]), T = 298, N = G / (1.381e-23 * T) * 1e6;
  return { testo: 'Una gomma ideale ha modulo di taglio G = ' + n(G) + ' MPa a 25 °C. Una striscia con sezione iniziale ' + A + ' mm² si tira fino a λ = ' + n(l) + '. k = 1,381·10⁻²³ J/K.', domande: [
   val('Tensione ingegneristica', G * (l - 1 / l / l), 'MPa', 'G·(λ − 1/λ²) = ' + n(G * (l - 1 / l / l)) + ' MPa.'), val('Forza', G * (l - 1 / l / l) * A, 'N', 'Si moltiplica per la sezione iniziale: ' + n(G * (l - 1 / l / l) * A) + ' N.'), val('Modulo elastico per deformazioni piccolissime', 3 * G, 'MPa', 'Per ε che tende a zero, E = 3·G = ' + n(3 * G) + ' MPa.'), val('Modulo tangente a λ = ' + n(l), G * (1 + 2 / l / l / l), 'MPa', 'dσ/dε = G·(1 + 2/λ³) = ' + n(G * (1 + 2 / l / l / l)) + ' MPa.')], teoria: ['b11-RA4', 'b11-RA6', 'ex-22lug-2a', 'ex-22lug-2b'], N: N };
 },
 polietilene: function (r) {
  var ra = fra(r, 0.85, 0.87, 0.005), rc = fra(r, 0.995, 1.005, 0.005), ro = fra(r, 0.92, 0.965, 0.005), x = (ro - ra) / (rc - ra), s = fra(r, 15, 30, 1), l = fra(r, 4, 8, 0.5), A = pick(r, [20, 40, 60]), M = fra(r, 28, 140, 14) * 1000;
  return { testo: 'Un polietilene ha densità ' + n(ro) + ' g/cm³. La parte amorfa ha densità ' + n(ra) + ' g/cm³ e quella cristallina ' + n(rc) + ' g/cm³. Una striscia di sezione ' + A + ' mm² si stira a freddo a ' + s + ' MPa ingegneristici, fino a λ = ' + n(l) + '. Il peso molecolare medio è ' + M + ' g/mol e il monomero pesa 28 g/mol.', domande: [
   val('Grado di cristallinità in volume', 100 * x, '%', '(' + n(ro) + ' − ' + n(ra) + ')/(' + n(rc) + ' − ' + n(ra) + ') = ' + n(x) + '.'), val('Sezione dopo lo stiro', A / l, 'mm²', 'Volume costante: ' + A + '/' + n(l) + ' = ' + n(A / l) + ' mm².'), val('Tensione vera nel tratto stirato', s * l, 'MPa', s + ' · ' + n(l) + ' = ' + n(s * l) + ' MPa.'), val('Grado di polimerizzazione', M / 28, '', M + '/28 = ' + n(M / 28) + '.')], teoria: ['b11-RA5', 'b11-RA8', 'b11-RA3', 'b11-RA2'] };
 }
};

/* ================= 8 · corrosione ================= */
var EL = [['argento', 0.8, 1, 'Ag⁺'], ['rame', 0.34, 2, 'Cu²⁺'], ['piombo', -0.126, 2, 'Pb²⁺'], ['nichel', -0.25, 2, 'Ni²⁺'], ['cadmio', -0.403, 2, 'Cd²⁺'], ['ferro', -0.44, 2, 'Fe²⁺'], ['zinco', -0.763, 2, 'Zn²⁺']];
var CORROSIONE = {
 pila: function (r) {
  for (;;) {
   var L = mescola(r, EL).slice(0, 2), c = [pick(r, [1, 0.5, 0.1, 0.05, 0.01, 0.002]), pick(r, [1, 0.4, 0.2, 0.05, 0.001])], E = L.map(function (m, i) { return m[1] + 0.059 / m[2] * lg(c[i]); }), f = Math.abs(E[0] - E[1]); if (f < 0.02 || L[0][2] !== 2 && L[1][2] !== 2) continue; var an = E[0] < E[1] ? 0 : 1;
   return { testo: 'Una pila a 25 °C ha due semicelle. ' + L.map(function (m, i) { return m[0].charAt(0).toUpperCase() + m[0].slice(1) + ': E° = ' + n(m[1]) + ' V, ' + m[3] + ' a ' + n(c[i]) + ' mol/L.'; }).join(' ') + ' F = 96 500 C/mol.', domande: [
    val('Potenziale della semicella con ' + L[0][0], E[0], 'V', n(L[0][1]) + ' + 0,059/' + L[0][2] + ' · log(' + n(c[0]) + ') = ' + n(E[0]) + ' V.'), val('Potenziale della semicella con ' + L[1][0], E[1], 'V', n(L[1][1]) + ' + 0,059/' + L[1][2] + ' · log(' + n(c[1]) + ') = ' + n(E[1]) + ' V.'), sce(r, 'Quale elettrodo si consuma?', L[an][0], [L[1 - an][0], 'nessuno dei due'], 'Si ossida quello con il potenziale più basso: ' + n(E[an]) + ' V.'), val('Forza elettromotrice', f, 'V', 'Il più alto meno il più basso: ' + n(f) + ' V.'), val('Energia libera per mole di elettroni, con il segno', -FA * f / 1000, 'kJ/mol', '−96 500 · ' + n(f) + ' = ' + n(-FA * f / 1000) + ' kJ/mol. Negativa: la pila va da sola.')], teoria: ['b13-RA1', 'b13-RA2', 'b13-RA3', 'b13-RA8'] };
  }
 },
 misto: function (r) {
  var M = pick(r, [['nichel', 58.69, 8.9], ['ferro', 55.85, 7.87], ['cadmio', 112.4, 8.65]]), V = -fra(r, 0.2, 0.45, 0.01), i = fra(r, 1, 9, 1), b = fra(r, 0.08, 0.13, 0.01), k = fra(r, 0.09, 0.14, 0.01), j = fra(r, 1, 9, 1), h = pick(r, [0, 1, 2]), W = -0.059 * h, li = lg(i * 1e-9), lj = lg(j * 1e-8), l = (W - V + b * li + k * lj) / (b + k), I = Math.pow(10, l), Vc = V + b * (l - li); if (l <= Math.max(li, lj) + 0.4) return CORROSIONE.misto(r);
  return { testo: 'Un pezzo di ' + M[0] + ' (' + n(M[1]) + ' g/mol, ' + n(M[2]) + ' g/cm³, ione bivalente) è immerso in un acido senza ossigeno. Metallo: equilibrio a ' + n(V) + ' V, corrente di scambio ' + i + '·10⁻⁹ A/cm², β = +' + n(b) + ' V per decade. Idrogeno: equilibrio a ' + n(W) + ' V, corrente di scambio ' + j + '·10⁻⁸ A/cm², β = −' + n(k) + ' V per decade. F = 96 500 C/mol, un anno = 3,156·10⁷ s.', domande: [
   val('Potenziale di corrosione', Vc, 'V', 'Si uguagliano le due rette di Tafel: log i = ' + n(l) + '. V = ' + n(V) + ' + ' + n(b) + ' · (' + n(l) + ' + ' + n(-li) + ') = ' + n(Vc) + ' V.'), val('Corrente di corrosione, in unità di 10⁻⁷ A/cm²', I * 1e7, '·10⁻⁷ A/cm²', '10^(' + n(l) + ') = ' + n(I, 3) + ' A/cm².'), val('Velocità di corrosione, in unità di 10⁻¹³ mol/(cm²·s)', I / 2 / FA * 1e13, '·10⁻¹³ mol/(cm²·s)', n(I, 3) + '/(2 · 96 500) = ' + n(I / 2 / FA, 3) + '.'), val('Spessore perso in un anno', M[1] * I / 2 / FA / M[2] * 3.156e7 * 1e4, 'µm', 'v·M/ρ = ' + n(M[1] * I / 2 / FA / M[2], 3) + ' cm/s, per un anno ' + n(M[1] * I / 2 / FA / M[2] * 3.156e7 * 1e4, 3) + ' µm.')], teoria: ['b13-RA5', 'b13-RA6', 'b13-RA7', 'ex-25est-3c', 'ex-22lug-3c'] };
 },
 concentrazione: function (r) {
  var m = pick(r, EL.slice(3)), a = fra(r, 0.001, 0.004, 0.0005), b = fra(r, 0.02, 0.09, 0.01), E = [a, b].map(function (c) { return m[1] + 0.0295 * lg(c); }), pH = fra(r, 2, 9, 1);
  return { testo: 'Due elettrodi di ' + m[0] + ' (E° = ' + n(m[1]) + ' V, ione ' + m[3] + ') sono in due vasche a 25 °C. Nella prima lo ione è a ' + n(a) + ' mol/L, nella seconda a ' + n(b) + ' mol/L.', domande: [
   val('Potenziale nella prima vasca', E[0], 'V', n(m[1]) + ' + 0,0295 · log(' + n(a) + ') = ' + n(E[0]) + ' V.'), val('Forza elettromotrice, in millivolt', 1000 * (E[1] - E[0]), 'mV', '29,5 · log(' + n(b / a) + ') = ' + n(1000 * (E[1] - E[0]), 3) + ' mV.'), sce(r, 'Quale elettrodo si scioglie?', 'quello nella prima vasca', ['quello nella seconda vasca', 'nessuno: il metallo è lo stesso'], 'Dove ci sono meno ioni il potenziale è più basso: lì il metallo si ossida.'), val('Potenziale dell’idrogeno in un’acqua a pH ' + pH + ', 1 atm', -0.059 * pH, 'V', '−0,059 · ' + pH + ' = ' + n(-0.059 * pH) + ' V.')], teoria: ['b13-RA3', 'b13-RA4', 'b13-RA10', 'b13-RA9'] };
 }
};

var FAM = { prove: PROVE, cristalli: CRISTALLI, cinetica: CINETICA, stato: STATO, acciai: ACCIAI, rottura: ROTTURA, compositi: COMPOSITI, corrosione: CORROSIONE }, TIPI = Object.keys(FAM);
var NOMI = { prove: 'Prove meccaniche', cristalli: 'Legami, cristalli e scorrimento', cinetica: 'Diffusione e ricottura', stato: 'Diagrammi di stato e solidificazione', acciai: 'Acciai e leghe leggere', rottura: 'Fatica e creep', compositi: 'Polimeri e compositi', corrosione: 'Corrosione' };
function genera(tipo, seme, fam) {
 var r = rng(seme * 31 + TIPI.indexOf(tipo) * 7919 + 5), f = pick(r, Object.keys(FAM[tipo])), e; f = fam || f; e = FAM[tipo][f](r);
 e.domande = e.domande.concat([{ v: pick(r, e.teoria) }], e.teoria2 ? [{ v: pick(r, e.teoria2) }] : []);
 return { tipo: tipo, fam: f, testo: e.testo, domande: e.domande };
}
/* tre esercizi di tre tipi diversi, scelti dal primo seme */
function scritto(S) { return mescola(rng(S[0] + 17), TIPI).slice(0, 3).map(function (t, i) { return genera(t, S[i]); }); }

function vera(nome, L) { return { n: nome, e: L.map(function (x) { return { tipo: x[0], testo: '', domande: x[1].split(' ').map(function (v) { return { v: v }; }) }; }) }; }
var VERE = [
 vera('1° appello, 8 giugno 2022', [['stato', 'ex-22giu-1a ex-22giu-1b ex-22giu-1c'], ['compositi', 'ex-22giu-2a ex-22giu-2b ex-22giu-2c'], ['prove', 'ex-22giu-3']]),
 vera('2° appello, 29 giugno 2022', [['cristalli', 'ex-22giub-1a ex-22giub-1b ex-22giub-1c'], ['cinetica', 'ex-22giub-2a ex-22giub-2b'], ['stato', 'ex-22giub-3']]),
 vera('3° appello, luglio 2022', [['acciai', 'ex-22lug-1a ex-22lug-1b ex-22lug-1c ex-22lug-1d'], ['compositi', 'ex-22lug-2a ex-22lug-2b ex-22lug-2c'], ['corrosione', 'ex-22lug-3a ex-22lug-3b ex-22lug-3c']]),
 vera('Settembre 2022', [['rottura', 'ex-22set-1'], ['compositi', 'b11-RA8'], ['rottura', 'ex-22set-3']]),
 vera('1° appello estivo 2025', [['compositi', 'ex-25est-1a ex-25est-1b ex-25est-1c ex-25est-1d'], ['stato', 'ex-25est-2a ex-25est-2c'], ['corrosione', 'ex-25est-3a ex-25est-3b ex-25est-3c']]),
 vera('3° appello estivo, 17 luglio 2025', [['acciai', 'ex-25lug-1a ex-25lug-1b ex-25lug-1c ex-25lug-1d'], ['cristalli', 'ex-25lug-2a ex-25lug-2b ex-25lug-2c ex-25lug-2d'], ['rottura', 'ex-25lug-3a ex-25lug-3b']]),
 vera('10 settembre 2025', [['acciai', 'ex-25set-1a ex-25set-1b ex-25set-1c'], ['cinetica', 'ex-25set-2'], ['cinetica', 'ex-25set-3a ex-25set-3b']]),
 vera('2° appello, febbraio 2026', [['prove', 'ex-26feb-1a ex-26feb-1b'], ['compositi', 'b11-RA8 b11-RA5'], ['cristalli', 'ex-26feb-3a ex-26feb-3b']])
];
/* numero scritto a mano: 0,103 · −2.5 · 5,6e-13 · 5,6·10^-13 · 5,6·10⁻¹³ */
function leggi(t) {
 t = String(t).trim().replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, function (s) { return '^' + s.replace(/⁻/g, '-').replace(/[⁰¹²³⁴-⁹]/g, function (c) { return SU.indexOf(c); }); }).replace(/[−–]/g, '-').replace(/\s/g, '').replace(/,/g, '.').replace(/[·x×*]?10\^\(?([+-]?\d+)\)?$/, function (m, e, k) { return (k ? '' : '1') + 'e' + e; }).replace(/%$/, '');
 return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t) ? +t : NaN;
}
/* giusto se dista meno del 3% (gli arrotondamenti intermedi pesano) */
function esatto(q, r) { if (q.x === undefined) return r === q.ok; var y = leggi(r); return Math.abs(y - q.x) <= 0.03 * Math.abs(q.x); }
/* 10 punti a esercizio divisi in parti uguali. g[i] = quanto vale quello che c'è sul foglio: true/false per i risultati, 0 · 0,5 · 1 per la teoria */
function punti(e, r, g) { var p = 10 / e.domande.length; return e.domande.reduce(function (s, q, i) { return s + p * (q.aperta ? +g[i] || 0 : esatto(q, r[i]) && g[i] ? 1 : 0); }, 0); }

g.MatProve = { TIPI: TIPI, NOMI: NOMI, FAM: FAM, VERE: VERE, genera: genera, scritto: scritto, punti: punti, leggi: leggi, esatto: esatto, n: n };
if (typeof module !== 'undefined') module.exports = g.MatProve;
})(typeof window !== 'undefined' ? window : globalThis);
