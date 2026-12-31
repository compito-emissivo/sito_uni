/* Analisi II · Blocco 8 · Problemi del simulatore (window.AnIIProve). Sono tutti inventati per il sito: nessun testo viene da una prova vera.
 * domanda(tema, seme, famiglia) = una domanda della prima parte: { d, k, a, m, s }; esercizio(tipo, seme, famiglia) = un esercizio della seconda: { testo, domande: [idem] }.
 * k = come si risponde: 'n' numero, 'v' vettore, 'f' funzione di x e y, 's' scelta tra le voci o. a = risposta giusta (numero, elenco di numeri, funzione scritta, indice), m = come si scrive, s = svolgimento.
 * Dal seme si ricostruisce sempre lo stesso problema: la prova in corso salva solo i semi (cambiare i generatori cambia le prove in corso).
 * leggi(q, testo) → { ok, v, mostra } oppure { errore }. tests/simulatore_analisi_ii_b8_test.js rilegge i testi e rifà i conti per via numerica: una famiglia nuova vuole il suo controllo. */
(function (g) {
'use strict';
var M = Math, PI = M.PI;
function calc() { if (!g.AnCalc && typeof require !== 'undefined') g.AnCalc = require('../../analisi/core/calc.js'); return g.AnCalc; }
function rng(seed) { var a = (Number(seed) >>> 0) || 1; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = M.imul(t ^ (t >>> 15), t | 1); t ^= t + M.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function ri(r, a, b) { return a + M.floor(r() * (b - a + 1)); }
function pick(r, L) { return L[M.floor(r() * L.length)]; }
function nz(r, n) { return ri(r, 1, n) * (r() < 0.5 ? -1 : 1); }
function mescola(r, L) { L = L.slice(); for (var i = L.length - 1; i > 0; i--) { var j = M.floor(r() * (i + 1)), x = L[i]; L[i] = L[j]; L[j] = x; } return L; }
function mcd(a, b) { return b ? mcd(b, a % b) : M.abs(a); }
/* ---------- scrittura ---------- */
function fr(p, q) { q = q || 1; if (q < 0) { p = -p; q = -q; } var m = mcd(p, q) || 1; p /= m; q /= m; return (p < 0 ? '−' : '') + M.abs(p) + (q === 1 ? '' : '/' + q); }
function par(a) { return a < 0 ? '(' + fr(a) + ')' : fr(a); }
/* p/q volte una lettera o una radice: 3π, −π/2, 4√2/3 */
function volte(p, q, c) { var m, n = p < 0; p = M.abs(p); m = mcd(p, q) || 1; p /= m; q /= m; return !p ? '0' : (n ? '−' : '') + (p === 1 ? '' : p) + c + (q === 1 ? '' : '/' + q); }
function pi(p, q) { return volte(p, q || 1, 'π'); }
/* somma di pezzi [coefficiente intero, lettere] */
function som(L) { var s = ''; L.forEach(function (z) { if (!z[0]) return; var a = M.abs(z[0]), m = z[1] ? (a === 1 ? '' : a) + z[1] : String(a); s += (s ? (z[0] < 0 ? ' − ' : ' + ') : z[0] < 0 ? '−' : '') + m; }); return s || '0'; }
function vet(L) { return '(' + L.map(function (x) { return typeof x === 'number' ? fr(x) : x; }).join(', ') + ')'; }
function rad(n) { var f = 1; for (var i = 2; i * i <= n; i++) while (n % (i * i) === 0) { n /= i * i; f *= i; } return n === 1 ? String(f) : (f === 1 ? '' : f) + '√' + n; }
function N(d, a, m, s) { return { d: d, k: 'n', a: a, m: m, s: s }; }
function V(d, a, m, s) { return { d: d, k: 'v', a: a, m: m, s: s }; }
function F(d, a, s) { return { d: d, k: 'f', a: a, m: a, s: s }; }
function O(r, d, giusta, altre, s) { var o = mescola(r, [giusta].concat(altre)); return { d: d, k: 's', o: o, a: o.indexOf(giusta), m: giusta, s: s }; }
var TERNE = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 6, 10], [6, 8, 10], [8, 15, 17]];

/* ================= prima parte: otto temi, una domanda per tema ================= */
var PRIMA = {
curve: {
 elica: function (r) { var t = pick(r, TERNE), k = ri(r, 1, 4); return N('Quanto è lunga la curva P(t) = (' + t[0] + ' cos t, ' + t[0] + ' sen t, ' + t[1] + 't), 0 ≤ t ≤ ' + pi(k) + '?', t[2] * k * PI, pi(t[2] * k), 'La velocità ha modulo costante: √(' + t[0] * t[0] + ' + ' + t[1] * t[1] + ') = ' + t[2] + '. Lunghezza = ' + t[2] + ' · ' + pi(k) + '.'); },
 curvatura: function (r) { var a = ri(r, 1, 6), p = nz(r, 4), c = nz(r, 5); return N('Quanto vale la curvatura della parabola y = ' + som([[a, 'x²'], [-2 * a * p, 'x'], [c, '']]) + ' nel suo vertice?', 2 * a, String(2 * a), 'Per un grafico la curvatura è |f″|/(1 + f′²)^{3/2}. Nel vertice f′ = 0, quindi resta |f″| = ' + 2 * a + '.'); },
 velocita: function (r) { var a = nz(r, 5), b = nz(r, 3), c = nz(r, 5), t = ri(r, 1, 3), v = [2 * t + a, 3 * b * t * t, c]; return V('Un punto si muove con P(t) = (' + som([[1, 't²'], [a, 't']]) + ', ' + som([[b, 't³']]) + ', ' + som([[c, 't']]) + '). Scrivi il vettore velocità per t = ' + t + '.', v, vet(v), 'P′(t) = (' + som([[2, 't'], [a, '']]) + ', ' + som([[3 * b, 't²']]) + ', ' + fr(c) + '). Poi si mette t = ' + t + '.'); },
 segmento: function (r) { var t = pick(r, TERNE), a = ri(r, 1, 4), b = ri(r, 1, 4), x = (a * t[0] + b * t[1]) * t[2]; return N('Calcola ∫_{C} (' + som([[a, 'x'], [b, 'y']]) + ') dλ, dove C è il segmento da (0, 0) a (' + t[0] + ', ' + t[1] + ').', x / 2, fr(x, 2), 'P(t) = (' + t[0] + 't, ' + t[1] + 't), 0 ≤ t ≤ 1, e dλ = ' + t[2] + ' dt. L\'integrale è ∫_{0}^{1} ' + (a * t[0] + b * t[1]) + 't · ' + t[2] + ' dt.'); }
},
derivate: {
 gradiente: function (r) { var a = nz(r, 4), b = nz(r, 4), c = nz(r, 5), p = nz(r, 3), q = nz(r, 3), v = [2 * a * p * q + b * q, a * p * p + b * p + 2 * c * q]; return V('f(x, y) = ' + som([[a, 'x²y'], [b, 'xy'], [c, 'y²']]) + '. Scrivi ∇f nel punto ' + vet([p, q]) + '.', v, vet(v), '∇f = (' + som([[2 * a, 'xy'], [b, 'y']]) + ', ' + som([[a, 'x²'], [b, 'x'], [2 * c, 'y']]) + ').'); },
 direzionale: function (r) { var t = pick(r, [[3, 4], [4, 3], [-3, 4], [3, -4], [4, -3]]), a = nz(r, 4), b = nz(r, 4), c = nz(r, 4), p = nz(r, 3), q = nz(r, 3), u = 2 * a * p + b * q, w = b * p + 2 * c * q, n = u * t[0] + w * t[1]; return N('f(x, y) = ' + som([[a, 'x²'], [b, 'xy'], [c, 'y²']]) + '. Quanto vale la derivata di f nel punto ' + vet([p, q]) + ' lungo il versore (' + fr(t[0], 5) + ', ' + fr(t[1], 5) + ')?', n / 5, fr(n, 5), '∇f nel punto è ' + vet([u, w]) + '. Il prodotto scalare con il versore è (' + som([[u * t[0], '']]) + (w * t[1] < 0 ? ' − ' : ' + ') + M.abs(w * t[1]) + ')/5.'); },
 tangente: function (r) { var a = nz(r, 3), b = nz(r, 3), p = nz(r, 3), q = nz(r, 3), u = 2 * p + b * q, w = 2 * a * q + b * p, z = p * p + a * q * q + b * p * q; return F('Scrivi l\'equazione z = … del piano tangente al grafico di f(x, y) = ' + som([[1, 'x²'], [a, 'y²'], [b, 'xy']]) + ' nel punto con (x, y) = ' + vet([p, q]) + '.', som([[u, 'x'], [w, 'y'], [z - u * p - w * q, '']]), 'f = ' + fr(z) + ' e ∇f = ' + vet([u, w]) + ' nel punto. Piano: z = ' + fr(z) + ' + ' + par(u) + '(' + som([[1, 'x'], [-p, '']]) + ') + ' + par(w) + '(' + som([[1, 'y'], [-q, '']]) + ').'); },
 taylor: function (r) { var a = nz(r, 4), b = ri(r, 1, 4), c = 2 * nz(r, 3); return F('Scrivi il polinomio di Taylor di ordine 2 in (0, 0) di f(x, y) = ' + som([[c, '']]) + 'e^{' + som([[a, 'x']]) + '} cos(' + som([[b, 'y']]) + ').', som([[c, ''], [c * a, 'x'], [c * a * a / 2, 'x²'], [-c * b * b / 2, 'y²']]), 'e^{s} ≈ 1 + s + s²/2 e cos s ≈ 1 − s²/2. Si moltiplica tenendo solo i termini fino al grado 2, poi si moltiplica per ' + fr(c) + '.'); }
},
estremi: {
 critico: function (r) { var a = nz(r, 3), c = nz(r, 3), b = nz(r, 3), p = nz(r, 4), q = nz(r, 4); while (4 * a * c === b * b) b++; return V('Trova il punto critico di f(x, y) = ' + som([[a, 'x²'], [b, 'xy'], [c, 'y²'], [-2 * a * p - b * q, 'x'], [-b * p - 2 * c * q, 'y']]) + '.', [p, q], vet([p, q]), 'Il gradiente si annulla per ' + som([[2 * a, 'x'], [b, 'y']]) + ' = ' + fr(2 * a * p + b * q) + ' e ' + som([[b, 'x'], [2 * c, 'y']]) + ' = ' + fr(b * p + 2 * c * q) + '. Il determinante del sistema non è zero: la soluzione è una sola.'); },
 natura: function (r) { var a = nz(r, 4), c = nz(r, 4), b = nz(r, 7); while (4 * a * c === b * b) b++; var D = 4 * a * c - b * b, L = ['punto di minimo', 'punto di massimo', 'sella'], x = D < 0 ? 2 : a > 0 ? 0 : 1; return O(r, 'Per f(x, y) = ' + som([[a, 'x²'], [b, 'xy'], [c, 'y²']]) + ' l\'origine è', L[x], L.filter(function (_, i) { return i !== x; }), 'La Hessiana ha determinante ' + fr(4 * a * c) + ' − ' + b * b + ' = ' + fr(D) + (D < 0 ? ', negativo: sella.' : ', positivo. In alto a sinistra c\'è ' + fr(2 * a) + ': ' + L[x] + '.')); },
 vincolo: function (r) { var t = pick(r, TERNE), R = ri(r, 2, 6), s = pick(r, [1, -1]), mx = r() < 0.5; return N('Quanto vale il ' + (mx ? 'massimo' : 'minimo') + ' di f(x, y) = ' + som([[t[0], 'x'], [s * t[1], 'y']]) + ' sulla circonferenza x² + y² = ' + R * R + '?', (mx ? 1 : -1) * R * t[2], fr((mx ? 1 : -1) * R * t[2]), 'Per Lagrange (x, y) è parallelo a ' + vet([t[0], s * t[1]]) + ', lungo ' + t[2] + '. Il valore è ±' + R + ' · ' + t[2] + '.'); },
 disco: function (r) { var p = nz(r, 3), R = ri(r, 4, 7), mx = r() < 0.6; return N('Quanto vale il ' + (mx ? 'massimo' : 'minimo') + ' di f(x, y) = ' + som([[1, 'x²'], [1, 'y²'], [-2 * p, 'x']]) + ' sul disco x² + y² ≤ ' + R * R + '?', mx ? R * R + 2 * R * M.abs(p) : -p * p, fr(mx ? R * R + 2 * R * M.abs(p) : -p * p), 'f = distanza al quadrato da ' + vet([p, 0]) + ', meno ' + p * p + '. ' + (mx ? 'Il punto del disco più lontano è ' + vet([p > 0 ? -R : R, 0]) + '.' : 'Il punto ' + vet([p, 0]) + ' è dentro il disco: lì la distanza è zero.')); }
},
campi: {
 divergenza: function (r) { var a = nz(r, 3), b = nz(r, 3), c = nz(r, 5), P = [nz(r, 2), nz(r, 2), nz(r, 3)], v = 2 * a * P[0] * P[1] + 2 * b * P[1] * P[2] + c * P[0]; return N('F(x, y, z) = (' + som([[a, 'x²y']]) + ', ' + som([[b, 'y²z']]) + ', ' + som([[c, 'xz']]) + '). Quanto vale div F nel punto ' + vet(P) + '?', v, fr(v), 'div F = ' + som([[2 * a, 'xy'], [2 * b, 'yz'], [c, 'x']]) + '.'); },
 rotore: function (r) { var a = nz(r, 3), b = nz(r, 3), c = nz(r, 3), P = [nz(r, 2), nz(r, 2), nz(r, 2)], v; if (a === c) c = -c; v = [c * P[0], (a - c) * P[1], 2 * b * P[0] - a * P[2]]; return V('F(x, y, z) = (' + som([[a, 'yz']]) + ', ' + som([[b, 'x²']]) + ', ' + som([[c, 'xy']]) + '). Scrivi rot F nel punto ' + vet(P) + '.', v, vet(v), 'rot F = (' + som([[c, 'x']]) + ', ' + som([[a - c, 'y']]) + ', ' + som([[2 * b, 'x'], [-a, 'z']]) + '). La prima componente è ∂F₃/∂y − ∂F₂/∂z.'); },
 jacobiano: function (r) { var k = ri(r, 1, 4), p = nz(r, 3), q = nz(r, 3), v = 2 * k * (p * p + q * q); return N('Per il cambio di variabili x = u² − v², y = ' + som([[k, 'uv']]) + ', quanto vale |det J| nel punto (u, v) = ' + vet([p, q]) + '?', v, fr(v), 'J ha righe (2u, −2v) e (' + som([[k, 'v']]) + ', ' + som([[k, 'u']]) + '). Il determinante è ' + som([[2 * k, 'u²'], [2 * k, 'v²']]) + '.'); },
 sferiche: function (r) { var R = 2 * ri(r, 1, 5), i = ri(r, 0, 3), f = [['π/6', 1, 3], ['π/3', 3, 1], ['π/2', 4, 0], ['2π/3', 3, -1]][i], t = pick(r, [['0', 1, 0], ['π/2', 0, 1], ['π', -1, 0], ['3π/2', 0, -1]]), s = R / 2 * M.sqrt(f[1]), z = (f[2] < 0 ? -1 : 1) * R / 2 * M.sqrt(M.abs(f[2])), S = f[1] === 1 ? fr(R / 2) : f[1] === 4 ? fr(R) : volte(R / 2, 1, '√3'), Z = f[2] === 3 ? volte(R / 2, 1, '√3') : fr(f[2] * R / 2), c = function (k) { return k ? (k < 0 ? '−' : '') + S : '0'; }; return V('In coordinate sferiche (φ è l\'angolo dall\'asse z) un punto ha ρ = ' + R + ', φ = ' + f[0] + ', θ = ' + t[0] + '. Scrivi le sue coordinate (x, y, z).', [t[1] * s, t[2] * s, z], vet([c(t[1]), c(t[2]), Z]), 'Distanza dall\'asse: ρ sen φ = ' + S + '. Quota: ρ cos φ = ' + Z + '. Poi x = ρ sen φ cos θ e y = ρ sen φ sen θ.'); }
},
doppi: {
 disco: function (r) { var a = ri(r, 1, 6), R = ri(r, 1, 3); return N('Calcola ∫_{D} ' + (a === 1 ? '' : a) + '(x² + y²) dxdy, con D = {x² + y² ≤ ' + R * R + '}.', a * PI * R * R * R * R / 2, pi(a * R * R * R * R, 2), 'In polari: 2π ∫_{0}^{' + R + '} ' + (a === 1 ? '' : a) + 'ρ² · ρ dρ. Il fattore ρ in più viene da dxdy = ρ dρdθ.'); },
 rettangolo: function (r) { var k = ri(r, 1, 6), a = ri(r, 1, 4), b = ri(r, 1, 3), n = k * a * a * b * b * b; return N('Calcola ∫_{D} ' + som([[k, 'xy²']]) + ' dxdy, con D = {0 ≤ x ≤ ' + a + ', 0 ≤ y ≤ ' + b + '}.', n / 6, fr(n, 6), 'È il prodotto di due integrali: ' + k + ' · ' + fr(a * a, 2) + ' · ' + fr(b * b * b, 3) + '.'); },
 triangolo: function (r) { var k = ri(r, 1, 6), a = ri(r, 1, 4), n = k * a * a * a; return N('Calcola ∫_{D} ' + som([[k, 'y']]) + ' dxdy, con D = {0 ≤ y ≤ x ≤ ' + a + '}.', n / 6, fr(n, 6), 'Per x fisso y va da 0 a x: resta ∫_{0}^{' + a + '} ' + (k === 1 ? '' : k + '·') + 'x²/2 dx.'); },
 quarto: function (r) { var k = ri(r, 1, 6), R = ri(r, 1, 3), n = k * R * R * R * R; return N('Calcola ∫_{D} ' + som([[k, 'xy']]) + ' dxdy, con D = {x² + y² ≤ ' + R * R + ', x ≥ 0, y ≥ 0}.', n / 8, fr(n, 8), 'In polari: ' + (k === 1 ? '' : k + ' · ') + '∫_{0}^{' + R + '} ρ³ dρ · ∫_{0}^{π/2} cos θ sen θ dθ. Il secondo integrale vale 1/2.'); }
},
tripli: {
 scodella: function (r) { var h = ri(r, 1, 6); return N('Quanto vale il volume del solido x² + y² ≤ z ≤ ' + h + '?', PI * h * h / 2, pi(h * h, 2), 'A quota z la sezione è un disco di area πz. Il volume è ∫_{0}^{' + h + '} πz dz.'); },
 palla: function (r) { var k = ri(r, 1, 5), R = ri(r, 1, 3), n = 4 * k * M.pow(R, 5); return N('Calcola ∫_{B} ' + (k === 1 ? '' : k) + '(x² + y² + z²) dxdydz, con B = {x² + y² + z² ≤ ' + R * R + '}.', n * PI / 5, pi(n, 5), 'In sferiche: 4π ∫_{0}^{' + R + '} ' + (k === 1 ? '' : k) + 'ρ² · ρ² dρ.'); },
 cono: function (r) { var h = ri(r, 1, 4), n = M.pow(h, 4); return N('Calcola ∫_{E} z dxdydz, con E = {√(x² + y²) ≤ z ≤ ' + h + '}.', n * PI / 4, pi(n, 4), 'A quota z la sezione è un disco di raggio z, area πz². Resta ∫_{0}^{' + h + '} πz³ dz.'); },
 tetraedro: function (r) { var a = ri(r, 2, 6), b = ri(r, 2, 6), c = ri(r, 2, 6); return N('Quanto vale il volume del solido x ≥ 0, y ≥ 0, z ≥ 0, x/' + a + ' + y/' + b + ' + z/' + c + ' ≤ 1?', a * b * c / 6, fr(a * b * c, 6), 'È una piramide: base di area ' + fr(a * b, 2) + ', altezza ' + c + '. Volume = base · altezza/3.'); }
},
conservativi: {
 parametro: function (r) { var a = 2 * nz(r, 5), b = nz(r, 5), c = nz(r, 4); return N('Per quale numero k il campo F = (' + som([[a, 'xy'], [b, 'x']]) + ', kx² ' + (c < 0 ? '−' : '+') + ' ' + som([[M.abs(c), 'y']]) + ') è conservativo su tutto il piano?', a / 2, fr(a / 2), 'Serve ∂F₂/∂x = ∂F₁/∂y, cioè 2kx = ' + som([[a, 'x']]) + '. Il piano non ha buchi, quindi basta.'); },
 lavoro: function (r) { var a = nz(r, 3), b = nz(r, 3), p = nz(r, 3), q = nz(r, 3), v = a * p * p * q + b * q * q; return N('Quanto vale il lavoro di F = (' + som([[2 * a, 'xy']]) + ', ' + som([[a, 'x²'], [2 * b, 'y']]) + ') lungo una curva qualunque da (0, 0) a ' + vet([p, q]) + '?', v, fr(v), 'F = ∇V con V = ' + som([[a, 'x²y'], [b, 'y²']]) + '. Il lavoro è V alla fine meno V all\'inizio.'); },
 giro: function (r) { var a = nz(r, 5), b = nz(r, 5), R = ri(r, 1, 4), o = r() < 0.7; if (a === b) b = -b; var n = (o ? 1 : -1) * (b - a) * R * R; return N('Quanto vale il lavoro di F = (' + som([[a, 'y']]) + ', ' + som([[b, 'x']]) + ') lungo la circonferenza x² + y² = ' + R * R + ' percorsa una volta in senso ' + (o ? 'antiorario' : 'orario') + '?', n * PI, pi(n), 'Per Gauss-Green in senso antiorario è (' + som([[b, ''], [-a, '']]) + ') per l\'area ' + pi(R * R) + '.' + (o ? '' : ' In senso orario cambia segno.')); },
 vortice: function (r) { var k = nz(r, 5), n = ri(r, 1, 3), R = ri(r, 1, 5); return N('F(x, y) = ' + (k === 1 ? '' : k === -1 ? '−' : fr(k)) + '(−y, x)/(x² + y²). Quanto vale il lavoro lungo la circonferenza x² + y² = ' + R * R + ' percorsa ' + (n === 1 ? 'una volta' : n + ' volte') + ' in senso antiorario?', 2 * k * n * PI, pi(2 * k * n), 'Sulla circonferenza F·v = ' + fr(k) + ' in ogni istante, qualunque sia il raggio. Ogni giro vale ' + pi(2 * k) + '. L\'origine è un buco: il lavoro non è zero.'); }
},
superfici: {
 tetto: function (r) { var t = pick(r, [[2, 2], [4, 8], [8, 4], [1, 1], [2, 1], [1, 2], [2, 4], [3, 1], [-2, 2]]), n = 1 + t[0] * t[0] + t[1] * t[1], a = ri(r, 1, 5), b = ri(r, 1, 5), R = rad(n), q = M.round(M.sqrt(n)), c = ri(r, 1, 9); return N('Quanto vale l\'area della parte del piano z = ' + som([[t[0], 'x'], [t[1], 'y'], [c, '']]) + ' sopra il rettangolo 0 ≤ x ≤ ' + a + ', 0 ≤ y ≤ ' + b + '?', a * b * M.sqrt(n), q * q === n ? String(a * b * q) : volte(a * b * (/^(\d+)√/.test(R) ? +RegExp.$1 : 1), 1, R.replace(/^\d+/, '')), 'Il fattore è costante: √(1 + ' + t[0] * t[0] + ' + ' + t[1] * t[1] + ') = ' + R + '. Il rettangolo ha area ' + a * b + '.'); },
 palla: function (r) { var a = nz(r, 5), b = nz(r, 5), c = nz(r, 5), R = ri(r, 1, 3), s; if (a + b + c === 0) c++; if (!c) { c = 1; } if (a + b + c === 0) b++; s = a + b + c; return N('Quanto vale il flusso di F = (' + som([[a, 'x']]) + ', ' + (b ? som([[b, 'y']]) : '0') + ', ' + som([[c, 'z']]) + ') uscente dalla sfera x² + y² + z² = ' + R * R + '?', s * 4 * PI * R * R * R / 3, pi(4 * s * R * R * R, 3), 'div F = ' + fr(s) + ', costante. Il volume della palla è ' + pi(4 * R * R * R, 3) + '.'); },
 cupola: function (r) { var a = nz(r, 4), b = nz(r, 4), R = ri(r, 1, 4), s; if (a + b === 0) b = a; s = (a + b) * R * R; return N('S è la semisfera x² + y² + z² = ' + R * R + ', z ≥ 0, con normale verso l\'alto. Quanto vale il flusso attraverso S del rotore di F = (' + som([[-a, 'y']]) + ', ' + som([[b, 'x']]) + ', xyz)?', s * PI, pi(s), 'Per Stokes conta solo il bordo, quindi si può usare il disco z = 0. Lì la terza componente del rotore è ' + fr(b) + ' + ' + par(a) + ' = ' + fr(a + b) + ' e l\'area è ' + pi(R * R) + '.'); },
 normale: function (r) { var a = nz(r, 3), b = nz(r, 3), p = nz(r, 3), q = nz(r, 3), v = [-(2 * a * p + b * q), -b * p, 1]; return V('Scrivi il vettore normale alla superficie z = ' + som([[a, 'x²'], [b, 'xy']]) + ' nel punto con (x, y) = ' + vet([p, q]) + ', scelto con terza componente uguale a 1.', v, vet(v), 'Per un grafico la normale è (−∂g/∂x, −∂g/∂y, 1), con ∂g/∂x = ' + som([[2 * a, 'x'], [b, 'y']]) + ' e ∂g/∂y = ' + som([[b, 'x']]) + '.'); }
}
};

/* ================= seconda parte: quattro esercizi ================= */
var CENTRI = [[3, 4], [-3, 4], [3, -4], [-4, 3], [4, -3], [-4, -3]];
var SECONDA = {
massimi: {
 disco: function (r) {
  var c = pick(r, CENTRI), R = pick(r, [10, 15]), k = nz(r, 9), P = c.map(function (x) { return -x * R / 5; });
  return { testo: 'Si consideri f(x, y) = ' + som([[1, 'x²'], [1, 'y²'], [-2 * c[0], 'x'], [-2 * c[1], 'y'], [k, '']]) + ' sul disco D = {x² + y² ≤ ' + R * R + '}.', domande: [
   V('Trova il punto critico di f interno a D.', c, vet(c), '∇f = (' + som([[2, 'x'], [-2 * c[0], '']]) + ', ' + som([[2, 'y'], [-2 * c[1], '']]) + '). Si annulla in ' + vet(c) + ', che dista 5 dall\'origine: è dentro D.'),
   N('Quanto vale il minimo di f su D?', k - 25, fr(k - 25), 'D è chiuso e limitato e f è continua: massimo e minimo esistono per Weierstrass. Completando i quadrati f = |P − ' + vet(c) + '|² ' + (k - 25 < 0 ? '− ' : '+ ') + M.abs(k - 25) + '. Il minimo è nel punto critico.'),
   V('In quale punto di D la funzione f è massima?', P, vet(P), 'Dentro D c\'è solo il minimo, quindi il massimo sta sul bordo. Con Lagrange (' + som([[1, 'x'], [-c[0], '']]) + ', ' + som([[1, 'y'], [-c[1], '']]) + ') è parallelo a (x, y): i candidati sono i punti di bordo sulla retta che passa per l\'origine e per ' + vet(c) + '. Il più lontano dal centro ' + vet(c) + ' è ' + vet(P) + '.'),
   N('Quanto vale il massimo di f su D?', (R + 5) * (R + 5) + k - 25, fr((R + 5) * (R + 5) + k - 25), 'La distanza fra i due punti è ' + R + ' + 5 = ' + (R + 5) + '. Quindi f = ' + (R + 5) * (R + 5) + ' ' + (k - 25 < 0 ? '− ' : '+ ') + M.abs(k - 25) + '.')] };
 },
 cubica: function (r) {
  var a = ri(r, 1, 4), b = ri(r, 1, 4), c = nz(r, 4), z = b * c * c, k = nz(r, 5);
  return { testo: 'Si consideri f(x, y) = ' + som([[1, 'x³'], [-3 * a * a, 'x'], [b, 'y²'], [-2 * b * c, 'y'], [k, '']]) + ' su tutto il piano.', domande: [
   V('Trova il punto di minimo locale.', [a, c], vet([a, c]), '∇f = (' + som([[3, 'x²'], [-3 * a * a, '']]) + ', ' + som([[2 * b, 'y'], [-2 * b * c, '']]) + '). I punti critici sono ' + vet([a, c]) + ' e ' + vet([-a, c]) + '. La Hessiana è diagonale con elementi 6x e ' + 2 * b + ': sono tutti e due positivi solo dove x = ' + a + '.'),
   V('Trova la sella.', [-a, c], vet([-a, c]), 'In ' + vet([-a, c]) + ' gli elementi della Hessiana sono ' + fr(-6 * a) + ' e ' + 2 * b + ': segni opposti, quindi sella.'),
   N('Quanto vale f nel punto di minimo locale?', -2 * a * a * a - z + k, fr(-2 * a * a * a - z + k), 'La parte in x vale ' + a * a * a + ' − ' + 3 * a * a * a + ' = ' + fr(-2 * a * a * a) + '. La parte in y vale ' + fr(-z) + '. Si aggiunge ' + par(k) + '.'),
   O(r, 'Su tutto il piano f ha massimo o minimo assoluto?', 'Nessuno dei due', ['Solo il minimo', 'Solo il massimo', 'Tutti e due'], 'Per y = 0 e x → −∞ f tende a −∞, per x → +∞ tende a +∞. Il minimo trovato è solo locale. Weierstrass non si applica: il piano non è limitato.')] };
 },
 ellisse: function (r) {
  var a = ri(r, 2, 6), b = ri(r, 2, 6), k = ri(r, 1, 4), n = k * a * b; while (a === b) { b = b % 6 + 1; n = k * a * b; }
  return { testo: 'Si consideri f(x, y) = ' + som([[k, 'xy']]) + ' sull\'ellisse E = {x²/' + a * a + ' + y²/' + b * b + ' = 1}.', domande: [
   N('Quanto vale il massimo di f su E?', n / 2, fr(n, 2), 'E è chiusa e limitata: il massimo c\'è. Si può parametrizzare con x = ' + a + ' cos t, y = ' + (b === 1 ? '' : b + ' ') + 'sen t: f = ' + n + ' cos t sen t = ' + fr(n, 2) + ' sen 2t, che arriva al massimo a ' + fr(n, 2) + '.'),
   V('Trova il punto di massimo con x > 0.', [a / M.SQRT2, b / M.SQRT2], vet([volte(a, 2, '√2'), volte(b, 2, '√2')]), 'sen 2t = 1 per t = π/4 e t = 5π/4. Il primo ha x > 0. Con Lagrange si ritrova la condizione x²/' + a * a + ' = y²/' + b * b + ' = 1/2.'),
   N('Quanto vale il minimo di f su E?', -n / 2, fr(-n, 2), 'Si raggiunge dove sen 2t = −1, nei due punti con x e y di segno opposto.'),
   O(r, 'Sull\'ellisse piena x²/' + a * a + ' + y²/' + b * b + ' ≤ 1 il massimo di f', 'è lo stesso', ['è più grande', 'è più piccolo', 'non esiste'], 'All\'interno l\'unico punto critico è l\'origine, dove f = 0 ed è una sella. Il massimo resta sul bordo.')] };
 }
},
integrali: {
 lente: function (r) {
  var a = ri(r, 1, 4), A = a * a;
  return { testo: 'Sia E il solido compreso fra le superfici z = x² + y² e z = ' + 2 * A + ' − x² − y².', domande: [
   N('L\'ombra di E sul piano xy è un disco. Quanto vale il suo raggio?', a, String(a), 'Le due superfici si incontrano dove ρ² = ' + 2 * A + ' − ρ², cioè ρ² = ' + A + '.'),
   N('Quanto vale il volume di E?', PI * A * A, pi(A * A), 'Per colonne: 2π ∫_{0}^{' + a + '} (' + 2 * A + ' − 2ρ²)·ρ dρ = 2π·(' + A * A + ' − ' + fr(A * A, 2) + ').'),
   V('Trova il baricentro di E, con densità costante.', [0, 0, A], vet([0, 0, A]), 'Il solido non cambia girando attorno all\'asse z: x e y del baricentro sono 0. È anche simmetrico rispetto al piano z = ' + A + ', quindi la quota è ' + A + '.')] };
 },
 lamina: function (r) {
  var a = ri(r, 1, 6), b = ri(r, 1, 6), k = ri(r, 1, 5), z = fr(b, a), bx = z === '1' ? 'x' : /\//.test(z) ? '(' + z + ')x' : z + 'x';
  return { testo: 'Una lamina occupa il triangolo T di vertici (0, 0), (' + a + ', 0), (' + a + ', ' + b + '), con lunghezze in metri. La densità è μ(x, y) = ' + som([[k, 'x']]) + ', in kg/m².', domande: [
   N('Quanto vale la massa, in kg?', k * a * a * b / 3, fr(k * a * a * b, 3), 'T = {0 ≤ x ≤ ' + a + ', 0 ≤ y ≤ ' + bx + '}. Massa = ∫_{0}^{' + a + '} ' + (k === 1 ? '' : k + '') + 'x·' + bx + ' dx.'),
   N('Quanto vale la coordinata x del baricentro, in metri?', 3 * a / 4, fr(3 * a, 4), '∫_{T} xμ dxdy = ' + fr(k * a * a * a * b, 4) + '. Si divide per la massa.'),
   N('Quanto vale la coordinata y del baricentro, in metri?', 3 * b / 8, fr(3 * b, 8), '∫_{T} yμ dxdy = ' + fr(k * a * a * b * b, 8) + '. Si divide per la massa. Il baricentro è spostato verso il lato x = ' + a + ', più pesante.')] };
 },
 corona: function (r) {
  var a = ri(r, 1, 3), b = a + ri(r, 1, 3), c3 = b * b * b - a * a * a, c2 = b * b - a * a, m = mcd(4 * c3, 3 * c2);
  return { testo: 'Sia D = {' + a * a + ' ≤ x² + y² ≤ ' + b * b + ', y ≥ |x|}.', domande: [
   N('Quanto vale l\'area di D?', PI * c2 / 4, pi(c2, 4), 'In polari ' + a + ' ≤ ρ ≤ ' + b + ' e π/4 ≤ θ ≤ 3π/4: è un quarto di corona.'),
   N('Quanto vale ∫_{D} y dxdy?', M.SQRT2 * c3 / 3, volte(c3, 3, '√2'), '∫_{' + a + '}^{' + b + '} ρ² dρ = ' + fr(c3, 3) + ' e ∫_{π/4}^{3π/4} sen θ dθ = √2.'),
   V('Trova il baricentro di D.', [0, 4 * M.SQRT2 * c3 / 3 / PI / c2], '(0, ' + volte(4 * c3, 1, '√2').replace(/^\d+/, String(4 * c3 / m)).replace(/^1√/, '√') + '/' + (3 * c2 / m === 1 ? 'π' : '(' + 3 * c2 / m + 'π)') + ')', 'D è simmetrico rispetto all\'asse y, quindi la prima coordinata è 0. La seconda è l\'integrale di y diviso per l\'area.')] };
 },
 gelato: function (r) {
  var R = ri(r, 1, 4), n = 2 * R * R * R;
  return { testo: 'Sia E = {x² + y² + z² ≤ ' + R * R + ', z ≥ √(x² + y²)}.', domande: [
   N('In coordinate sferiche, qual è il valore più grande dell\'angolo φ dall\'asse z?', PI / 4, 'π/4', 'z ≥ √(x² + y²) diventa cos φ ≥ sen φ.'),
   N('Quanto vale il volume di E?', n * PI / 3 * (1 - M.SQRT1_2), volte(n / 2, 3, 'π') + '·(2 − √2)', '2π · ' + fr(R * R * R, 3) + ' · ∫_{0}^{π/4} sen φ dφ, e l\'ultimo integrale è 1 − √2/2.'),
   N('Quanto vale ∫_{E} z dxdydz?', PI * M.pow(R, 4) / 8, pi(M.pow(R, 4), 8), 'z = ρ cos φ. Resta 2π · ' + fr(M.pow(R, 4), 4) + ' · ∫_{0}^{π/4} cos φ sen φ dφ, e l\'ultimo integrale è 1/4.')] };
 }
},
lavoro: {
 potenziale: function (r) {
  var a = nz(r, 3), b = nz(r, 5), c = nz(r, 2), p = nz(r, 3), q = nz(r, 2), v = a * p * p * q + b * p + c * q * q * q;
  return { testo: 'Si consideri, al variare del numero k, il campo F(x, y) = (' + som([[2 * a, 'xy'], [b, '']]) + ', kx² ' + (c < 0 ? '− ' : '+ ') + 3 * M.abs(c) + 'y²).', domande: [
   N('Per quale k il campo è conservativo?', a, fr(a), 'Serve ∂F₂/∂x = ∂F₁/∂y: 2kx = ' + som([[2 * a, 'x']]) + '. Il campo è definito su tutto il piano, che non ha buchi: la condizione basta.'),
   F('Per quel k scrivi il potenziale V(x, y) con ∇V = F e V(0, 0) = 0.', som([[a, 'x²y'], [b, 'x'], [c, 'y³']]), 'Integrando F₁ in x: V = ' + som([[a, 'x²y'], [b, 'x']]) + ' + h(y). Derivando in y si trova h′(y) = ' + som([[3 * c, 'y²']]) + '.'),
   N('Per quel k calcola il lavoro lungo P(t) = (' + som([[p, 't²']]) + ', ' + som([[q, 'sen(πt/2)']]) + '), 0 ≤ t ≤ 1.', v, fr(v), 'La curva parte da (0, 0) e arriva in ' + vet([p, q]) + '. Il lavoro è V' + vet([p, q]) + ' − V(0, 0) = ' + fr(a * p * p * q) + ' + ' + par(b * p) + ' + ' + par(c * q * q * q) + '.')] };
 },
 vortice: function (r) {
  var k = nz(r, 6), R = ri(r, 1, 4), d = R + ri(r, 1, 3), K = k === 1 ? '' : k === -1 ? '−' : fr(k);
  return { testo: 'Si consideri F(x, y) = ' + K + '(−y, x)/(x² + y²), definito fuori dall\'origine.', domande: [
   N('Quanto vale ∂F₂/∂x − ∂F₁/∂y fuori dall\'origine?', 0, '0', '∂F₂/∂x = ' + K + '(y² − x²)/(x² + y²)² e ∂F₁/∂y è uguale. La differenza è zero.'),
   N('Quanto vale il lavoro lungo la circonferenza x² + y² = ' + R * R + ', in senso antiorario?', 2 * PI * k, pi(2 * k), 'Con P(t) = ' + (R === 1 ? '' : R) + '(cos t, sen t) si ha F·P′ = ' + fr(k) + ' per ogni t. Si integra su un giro.'),
   N('E lungo la circonferenza di centro (' + d + ', 0) e raggio ' + R + '?', 0, '0', 'L\'origine dista ' + d + ' dal centro, più di ' + R + ': il disco non la contiene. Lì dentro F è regolare e per Gauss-Green il lavoro è zero.'),
   O(r, 'Sul piano senza l\'origine F è conservativo?', 'No', ['Sì', 'Solo per k = 1', 'Solo lontano dall\'origine'].filter(function (x) { return !/k = 1/.test(x); }), 'Il lavoro su una curva chiusa attorno all\'origine non è zero. La condizione sulle derivate basta solo se il dominio non ha buchi.')] };
 },
 arco: function (r) {
  var a = nz(r, 4), b = nz(r, 4), R = ri(r, 1, 3), s, n; if (a + b === 0) b = a; s = (a + b) * R * R; n = 2 * R * R * R;
  return { testo: 'Si consideri F(x, y) = (' + som([[1, 'x²'], [-a, 'y']]) + ', ' + som([[b, 'x'], [1, 'y³']]) + '). Sia D il mezzo disco x² + y² ≤ ' + R * R + ', y ≥ 0.', domande: [
   N('Quanto vale il lavoro lungo tutto il bordo di D, in senso antiorario?', s * PI / 2, pi(s, 2), '∂F₂/∂x − ∂F₁/∂y = ' + fr(b) + ' + ' + par(a) + ' = ' + fr(a + b) + '. Per Gauss-Green si moltiplica per l\'area di D, ' + pi(R * R, 2) + '.'),
   N('Quanto vale il lavoro lungo il diametro, da (−' + R + ', 0) a (' + R + ', 0)?', n / 3, fr(n, 3), 'Sul diametro y = 0 e ci si muove in orizzontale: resta ∫_{−' + R + '}^{' + R + '} x² dx.'),
   N('Quanto vale il lavoro lungo la sola semicirconferenza, da (' + R + ', 0) a (−' + R + ', 0)?', s * PI / 2 - n / 3, pi(s, 2) + ' − ' + fr(n, 3), 'Il bordo di D è diametro più arco. Lavoro sull\'arco = lavoro totale − lavoro sul diametro.')] };
 }
},
flussi: {
 tappo: function (r) {
  var a = nz(r, 3), b = nz(r, 3), c = nz(r, 3), d = nz(r, 6), h = ri(r, 1, 3), s; while (a + b + c === 0 || b === 0) b++; s = a + b + c; var H = h * h, t = s * H * H, u = t + 2 * d * H;
  return { testo: 'Sia S la superficie z = ' + H + ' − x² − y², z ≥ 0, con normale verso l\'alto. Sia F(x, y, z) = (' + som([[a, 'x']]) + ', ' + som([[b, 'y']]) + ', ' + som([[c, 'z'], [d, '']]) + ').', domande: [
   N('Quanto vale div F?', s, fr(s), 'È la somma delle derivate ∂F₁/∂x, ∂F₂/∂y, ∂F₃/∂z.'),
   N('Quanto vale il flusso uscente dal bordo completo del solido 0 ≤ z ≤ ' + H + ' − x² − y²?', t * PI / 2, pi(t, 2), 'Il volume è ' + pi(H * H, 2) + '. Per il teorema della divergenza il flusso è div F per il volume.'),
   N('Quanto vale il flusso attraverso S?', u * PI / 2, pi(u, 2), 'Il tappo è il disco z = 0 con normale (0, 0, −1): lì F·n = ' + fr(-d) + ' e il flusso è ' + pi(-d * H) + '. Si toglie dal flusso totale.')] };
 },
 stokes: function (r) {
  var a = nz(r, 4), b = nz(r, 4), R = ri(r, 1, 3), c = nz(r, 4), s; if (a + b === 0) b = a; s = (a + b) * R * R;
  return { testo: 'Sia S la superficie z = (' + R * R + ' − x² − y²)·e^{xy}, con x² + y² ≤ ' + R * R + ', e normale verso l\'alto. Sia F(x, y, z) = (' + som([[-a, 'y'], [c, 'z']]) + ', ' + som([[b, 'x']]) + ', xyz).', domande: [
   V('Quanto vale rot F nell\'origine (0, 0, 0)?', [0, c, a + b], vet([0, c, a + b]), 'rot F = (xz, ' + fr(c) + ' − yz, ' + fr(b) + ' + ' + par(a) + ').'),
   N('Quanto vale il lavoro di F lungo il bordo di S, con il verso legato alla normale?', s * PI, pi(s), 'Il bordo è la circonferenza di raggio ' + R + ' nel piano z = 0, in senso antiorario visto dall\'alto. Con P(t) = ' + (R === 1 ? '' : R) + '(cos t, sen t, 0) si ha F·P′ = ' + (R === 1 ? '' : R * R + '·') + '(' + som([[a, 'sen² t'], [b, 'cos² t']]) + ').'),
   N('Quanto vale il flusso di rot F attraverso S?', s * PI, pi(s), 'Per Stokes è uguale al lavoro lungo il bordo. Controllo con il disco piano: terza componente ' + fr(a + b) + ' per area ' + pi(R * R) + '.'),
   N('E se la normale di S fosse verso il basso?', -s * PI, pi(-s), 'Cambiano insieme il verso del bordo e il segno del flusso.')] };
 },
 cono: function (r) {
  var k = pick(r, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13]]), R = k[1] * (k[1] > 5 ? 1 : ri(r, 1, 2)), H = k[0] * R / k[1], L = k[2] * R / k[1];
  return { testo: 'Sia S la superficie conica z = (' + fr(k[0], k[1]) + ')·√(x² + y²), con x² + y² ≤ ' + R * R + '.', domande: [
   N('Quanto vale dσ diviso dxdy?', k[2] / k[1], fr(k[2], k[1]), 'La pendenza è costante: |∇g| = ' + fr(k[0], k[1]) + '. Il fattore è √(1 + ' + fr(k[0] * k[0], k[1] * k[1]) + ').'),
   N('Quanto vale l\'area di S?', PI * R * L, pi(R * L), 'Fattore per area del disco: ' + fr(k[2], k[1]) + ' · ' + pi(R * R) + '. Torna con π · raggio · apotema.'),
   N('Quanto vale ∫_{S} z dσ?', 2 * PI * R * L * H / 3, pi(2 * R * L * H, 3), 'In polari: ' + fr(k[2], k[1]) + ' · 2π ∫_{0}^{' + R + '} (' + fr(k[0], k[1]) + ')ρ · ρ dρ.'),
   V('Trova il baricentro di S, con densità costante.', [0, 0, 2 * H / 3], vet(['0', '0', fr(2 * H, 3)]), 'Per simmetria sta sull\'asse z. La quota è l\'integrale di z diviso per l\'area.')] };
 },
 sorgente: function (r) {
  var k = nz(r, 6), R = ri(r, 1, 4), d = R + ri(r, 1, 3), K = k === 1 ? '' : k === -1 ? '−' : fr(k);
  return { testo: 'Con P = (x, y, z), si consideri il campo F = ' + K + 'P/|P|³, definito fuori dall\'origine.', domande: [
   N('Quanto vale div F fuori dall\'origine?', 0, '0', '∂F₁/∂x = ' + K + '(|P|² − 3x²)/|P|⁵. Sommando le tre derivate si ottiene ' + K + '(3|P|² − 3|P|²)/|P|⁵ = 0.'),
   N('Quanto vale il flusso uscente dalla sfera di centro l\'origine e raggio ' + R + '?', 4 * PI * k, pi(4 * k), 'Sulla sfera F·n = ' + fr(k, R * R) + ', costante. L\'area è ' + pi(4 * R * R) + '. Il raggio si semplifica.'),
   N('E dalla sfera di centro (0, 0, ' + d + ') e raggio ' + R + '?', 0, '0', 'L\'origine è fuori: dentro la sfera F è regolare e ha divergenza zero.'),
   N('Quanto vale il flusso attraverso la sola semisfera |P| = ' + R + ', z ≥ 0, verso l\'esterno?', 2 * PI * k, pi(2 * k), 'F·n è lo stesso in ogni punto della sfera: metà area, metà flusso.')] };
 }
}
};
var TEMI = ['curve', 'derivate', 'estremi', 'campi', 'doppi', 'tripli', 'conservativi', 'superfici'], TIPI = ['massimi', 'integrali', 'lavoro', 'flussi'];
var NOMI = { curve: 'Curve', derivate: 'Derivate, piano tangente, Taylor', estremi: 'Massimi e minimi', campi: 'Divergenza, rotore, coordinate', doppi: 'Integrali doppi', tripli: 'Integrali tripli', conservativi: 'Lavoro e campi conservativi', superfici: 'Superfici e flussi',
 massimi: 'Massimi e minimi', integrali: 'Integrali, volumi, baricentri', lavoro: 'Campi e lavoro', flussi: 'Superfici, divergenza e Stokes' };
function domanda(tema, seme, fam) { var r = rng(seme), A = PRIMA[tema], f = fam || pick(r, Object.keys(A)), q = A[f](r); q.tema = tema; q.fam = f; q.seme = seme; return q; }
function esercizio(tipo, seme, fam) { var r = rng(seme), A = SECONDA[tipo], f = fam || pick(r, Object.keys(A)), e = A[f](r); e.tipo = tipo; e.fam = f; e.seme = seme; e.titolo = NOMI[tipo]; return e; }
function prima(semi) { return TEMI.map(function (t, i) { return domanda(t, semi[i]); }); }
function seconda(semi) { return TIPI.map(function (t, i) { return esercizio(t, semi[i]); }); }

/* ================= lettura delle risposte ================= */
/* 2√5π lo intendiamo come (2√5)·π: chi lo scrive vuole quello */
function pulisci(s) { return String(s === undefined || s === null ? '' : s).replace(/[\u2212–]/g, '-').replace(/√\s*(\d+)\s*(?=π|pi|p\b)/g, '√($1)·').trim(); }
function numero(s) { s = pulisci(s); return s ? calc().numero(s) : null; }
function corto(x) { return String(M.round(x * 1000) / 1000).replace('-', '−').replace('.', ','); }
/* funzione di x e y: ogni lettera diventa un numero tra parentesi */
function funzione(s) { s = pulisci(s); var dopo = s.lastIndexOf('='); if (dopo >= 0) s = s.slice(dopo + 1); s = s.replace(/\*/g, '·'); return function (x, y) { var q = s.replace(/([xy])/g, function (_, c) { return '(' + String(c === 'x' ? x : y).replace('.', ',') + ')'; }).replace(/(\d|\))\s*\(/g, '$1·('); return calc().numero(q); }; }
var PROVA = [[0.7, 0.3], [1.3, 2.1], [2.2, 0.6]];
function leggi(q, s) {
 if (q.k === 's') return typeof s === 'number' ? { v: s, ok: s === q.a, mostra: q.o[s] } : null;
 var t = String(s === undefined || s === null ? '' : s).trim(), x; if (!t) return null;
 if (q.k === 'n') { x = numero(t.slice(t.lastIndexOf('=') + 1)); if (x === null || !isFinite(x)) return { errore: 'Non leggo il numero. Esempi: 3/4, −2π, 5√2, (1 + √3)/2.' }; return { v: x, ok: vicino(x, q.a), mostra: corto(x) }; }
 if (q.k === 'v') {
  var n = q.a.length, u = t.slice(t.lastIndexOf('=') + 1).trim().replace(/^\((.*)\)$/, '$1'), L = u.indexOf(';') >= 0 ? u.split(';') : u.split(/,\s*/), W = L.map(numero);
  if (W.length !== n || W.some(function (w) { return w === null || !isFinite(w); })) return { errore: 'Scrivi ' + n + ' numeri separati da virgola, per esempio (' + ['1', '−2', '3/4'].slice(0, n).join(', ') + '). Niente numeri con la virgola: usa le frazioni.' };
  return { v: W, ok: W.every(function (w, i) { return vicino(w, q.a[i]); }), mostra: '(' + W.map(corto).join('; ') + ')' };
 }
 var f = funzione(t), g = funzione(q.a), Y = PROVA.map(function (p) { return f(p[0], p[1]); }); if (Y.some(function (y) { return y === null || !isFinite(y); })) return { errore: 'Non leggo la formula. Usa x e y, per esempio 3x²y − 2x + 1 oppure 3x^2·y − 2x + 1.' };
 return { v: Y, ok: Y.every(function (y, i) { return vicino(y, g(PROVA[i][0], PROVA[i][1])); }), mostra: 'formula letta' };
}
function vicino(a, b) { return M.abs(a - b) <= 1e-6 * M.max(1, M.abs(b)); }

/* ================= esiti ================= */
var SOGLIA1 = 5, SOGLIA2 = 2;
function esitoPrima(Q, r) { var n = 0; Q.forEach(function (q, i) { var x = leggi(q, r[i]); if (x && x.ok) n++; }); return { giuste: n, passa: n >= SOGLIA1 }; }
/* un esercizio è completo se ogni risposta è giusta e sul foglio è motivata */
function completo(e, r, gi) { return e.domande.every(function (q, i) { var x = leggi(q, r[i]); return !!(x && x.ok && gi[i]); }); }

g.AnIIProve = { TEMI: TEMI, TIPI: TIPI, NOMI: NOMI, PRIMA: PRIMA, SECONDA: SECONDA, SOGLIA1: SOGLIA1, SOGLIA2: SOGLIA2, rng: rng, domanda: domanda, esercizio: esercizio, prima: prima, seconda: seconda, leggi: leggi, esitoPrima: esitoPrima, completo: completo };
if (typeof module !== 'undefined') module.exports = g.AnIIProve;
})(typeof window !== 'undefined' ? window : globalThis);
