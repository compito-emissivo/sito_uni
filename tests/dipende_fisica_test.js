/* Pannello "Come dipende?" dei laboratori di fisica (materie/fisica/core/dipende.js).
 * 1) le funzioni che riconoscono una legge, provate su curve di cui si sa tutto;
 * 2) le leggi che il pannello scrive, confrontate con quelle ricavate a mano dai principi (qui sotto, senza usare i calcoli del sito).
 * Che i numeri siano quelli delle letture e che ogni legge valga anche partendo da valori a caso lo controlla lab_fisica_prova.js, laboratorio per laboratorio. */
var P = require('./lab_fisica_prova.js'), D = P.F.DIPENDE, ok = 0, ko = 0, G = 9.81, RAD = Math.PI / 180;
function t(nome, cond, info) { if (cond) ok++; else { ko++; console.log('KO ' + nome + (info !== undefined ? '\n     ' + info : '')); } }
function vicino(a, b, e) { return Math.abs(a - b) <= (e || 1e-6) * Math.max(1e-9, Math.abs(b)); }

/* ---------- 1) curve note ---------- */
function curva(f, a, b, n, intero) { var L = [], i; n = n || 120; for (i = 0; i <= n; i++) { var x = parseFloat((a + (b - a) * i / n).toPrecision(12)); L.push([x, f(x)]); } return D.andamento(L, f, intero); }
var r;
[1, 2, 3, -1, -2, -3, 0.5, -0.5, 1.5, -1.5].forEach(function (e) { r = curva(function (x) { return 3.7 * Math.pow(x, e); }, e < 0 ? 0.2 : 0, 8); t('potenza ' + e, r.tipo === 'potenza' && r.e === e && vicino(r.k, 3.7) && !r.manca, JSON.stringify(r)); });
r = curva(function (x) { return -2 * x; }, -5, 5); t('proporzione anche con x negativo', r.tipo === 'potenza' && r.e === 1 && r.k === -2 && !r.mod, JSON.stringify(r));
r = curva(function (x) { return 5 * Math.abs(x); }, -5, 5); t('proporzione al modulo', r.tipo === 'potenza' && r.e === 1 && r.mod === true, JSON.stringify(r));
r = curva(function (x) { return x ? 8 / Math.abs(x) : NaN; }, -4, 4); t('inversa col modulo, con un buco nello zero', r.tipo === 'potenza' && r.e === -1 && r.mod && r.manca === 1, JSON.stringify(r));
r = curva(function () { return 6; }, 0, 3); t('costante', r.tipo === 'costante' && r.y === 6); r = curva(function () { return 0; }, 0, 3); t('zero', r.tipo === 'zero');
r = curva(function (x) { return 100 + 0.05 * x; }, 0, 3); t('quasi costante', r.tipo === 'quasi'); r = curva(function (x) { return 4 - 3 * x; }, 0, 3); t('retta', r.tipo === 'retta' && vicino(r.a, -3) && vicino(r.b, 4), JSON.stringify(r));
r = curva(function (x) { return 1 - Math.exp(-x); }, 0, 5); t('cresce sempre più piano', r.tipo === 'sempre' && r.v === 1 && r.c === -1, JSON.stringify(r)); r = curva(function (x) { return -Math.exp(x); }, 0, 2); t('cala sempre più in fretta', r.tipo === 'sempre' && r.v === -1 && r.c === -1);
r = curva(function (x) { return Math.tanh(x); }, -3, 3); t('cresce ma piega da tutte e due le parti', r.tipo === 'sempre' && r.v === 1 && r.c === 0);
r = curva(function (x) { return Math.max(0, x - 1.2345); }, 0, 4); t('soglia', r.tipo === 'tratti' && r.p.length === 2 && r.p[0].v === 0 && r.p[1].v === 1 && r.b[0].tipo === 'piega' && vicino(r.b[0].x, 1.2345, 1e-5), JSON.stringify(r));
r = curva(function (x) { return x < 2 ? 5 : 1 + x; }, 0, 4); t('salto', r.tipo === 'tratti' && r.b[0].tipo === 'salto' && vicino(r.b[0].x, 2) && vicino(r.b[0].y0, 5) && vicino(r.b[0].y1, 3, 1e-5) && r.p[1].v === 1, JSON.stringify(r));
r = curva(function (x) { return 7 - (x - 1.7) * (x - 1.7); }, 0, 4); t('massimo', r.tipo === 'tratti' && r.b[0].tipo === 'punta' && vicino(r.b[0].x, 1.7, 1e-4) && vicino(r.b[0].y, 7), JSON.stringify(r));
r = curva(function (x) { return Math.sqrt(Math.abs(x - 3)); }, 0, 4); t('minimo a punta, zero esatto', r.tipo === 'tratti' && r.p[0].v === -1 && r.b[0].x === 3 && r.b[0].y === 0, JSON.stringify(r));
r = curva(function (x) { return 1 / Math.sqrt(Math.abs(x - 2.05)); }, 0, 4); t('cresce senza limite', r.tipo === 'tratti' && r.b[0].tipo === 'infinito' && vicino(r.b[0].x, 2.05, 1e-3), JSON.stringify(r));
r = curva(Math.sin, 0, 6 * Math.PI); t('troppe gobbe: nessuna legge', r.tipo === 'vario'); r = curva(function (x) { return 3 * x * x * (1 + 1e-3 * Math.sin(Math.PI * 40 * x)); }, 0, 3); t('una curva a denti che passa per i punti giusti non è una potenza', r.tipo !== 'potenza', JSON.stringify(r));
r = curva(function (x) { return x < 4 ? 10 * x : 0; }, 0, 4); t('ultimo punto staccato da un salto', r.tipo === 'sempre' && r.v === 1 && r.soli.length === 1 && r.soli[0] === 4, JSON.stringify(r));
[[2, 4, 5, 2], [4, 2, 1, 0.5], [3, 3, 3, 1], [2, 3, 4, 1.5], [3, 2, 2, 2 / 3], [1, 5, 6, 5], [5, 1, 0, 0.2], [-2, -4, 5, 2], [3, 3.0006, 3, 1]].forEach(function (z) { var k = D.classe(z[0], z[1]); t('classe ' + z[0] + ' → ' + z[1], k && k.i === z[2] && vicino(k.r, z[3], 1e-3) && k.vanno.indexOf(z[2]) >= 0, JSON.stringify(k)); });
t('classe: vicino a un confine valgono le due risposte', D.classe(10, 19.9).vanno.join() === '4,5' && D.classe(10, 9.95).vanno.join() === '2,3' && D.classe(10, 15).vanno.join() === '4'); t('classe: zero o segno che cambia non danno un rapporto', D.classe(0, 3) === null && D.classe(2, -1) === null && D.classe(NaN, 1) === null && D.classe(0, 0) === null);
t('raddoppio: dal valore di adesso, se il doppio ci sta', D.raddoppio({ passo: 0.1 }, 2, { a: 0, b: 5 }).join() === '2,4' && D.raddoppio({ passo: 0.1 }, 4, { a: 0, b: 5 }).join() === '2,4' && D.raddoppio({ passo: 0.1 }, 0, { a: 0, b: 5 }).join() === '1.3,2.6' && D.raddoppio({ passo: 0.1 }, 2, { a: 1.5, b: 2.5 }) === null && D.raddoppio({ intero: true }, 5, { a: 1, b: 9 }).join() === '3,6', JSON.stringify([D.raddoppio({ passo: 0.1 }, 4, { a: 0, b: 5 }), D.raddoppio({ passo: 0.1 }, 0, { a: 0, b: 5 }), D.raddoppio({ intero: true }, 5, { a: 1, b: 9 })]));
t('il grafico tiene lo zero e taglia una curva che scappa', D.asse([[0, 3], [1, 4]], []).join() === [0, 4 * 1.08].join() && D.asse(Array.apply(null, Array(100)).map(function (z, i) { return [i, 1 / (i + 0.01)]; }), [2])[1] < 3);

/* ---------- 2) leggi ricavate a mano ---------- */
/* [cursore, grandezza, legge]: numero = esponente, 0 = non dipende, {a} retta di pendenza a (unità del cursore), {x, y, che} = dove cambia: 'max', 'min', 'soglia', 'salto', 'infinito' */
var LEGGI = {
 'b1/eulero': [['v0', 'vd', 1], ['dt', 'vd', 0], ['dt', 'xd', 0], ['v0', 'ev', 1], ['v0', 'ex', 1]], // v = v₀ e^{−kt}: tutto è in proporzione a v₀, l'errore anche
 'b1/moto': [['n0', 'dx', { a: 1 }], ['n1', 'dx', { a: 2 }], ['n5', 'dx', { a: 1 }], ['n1', 'vm', { a: 0.2 }], ['n1', 's', { x: 0, che: 'min' }]], // area di v(t): i nodi in mezzo contano per 2 s, quelli in fondo per 1 s
 'b1/moto {"id":"verticale"}': [['v0', 'tt', 1], ['v0', 'xm', 2], ['v0', 's', 2], ['v0', 'rm', 1], ['v0', 'dx', 0]], // sale v²/2g, torna dopo 2v/g
 'b1/moto {"id":"tratti"}': [['acc', 'dx', 1], ['tu', 'tt', { a: 1 }], ['ta', 'tt', { a: 2 }], ['tu', 'dx', { a: 50 }]], // accelera 5 s a 10 m/s², 15 s a 50 m/s, frena in altri 5 s
 'b1/vettori': [['Ax', 's', { x: 1, y: 5, che: 'min' }], ['Ay', 's', { x: -3, y: 3, che: 'min' }], ['phi', 's', 0], ['phi', 'tra', 0], ['Ax', 'ar', 1]], // |A + B| è minimo quando le componenti si annullano
 'b2/curvo': [['u', 'rho', 2], ['an', 'rho', -1], ['at', 'rho', 0], ['at', 'a', { x: 0, y: 4, che: 'min' }], ['u', 'a', 0]], // ρ = v²/aₙ, a = √(aₜ² + aₙ²)
 'b2/fiume': [['vc', 'T', 0], ['vb', 'T', -1], ['L', 'T', 1], ['vc', 'dr', 1], ['vb', 'dr', -1], ['L', 'v', 0], ['L', 's', 1], ['phi', 'T', { x: 90, y: 100 / 3, che: 'min' }], ['phi', 's', { x: Math.acos(-2 / 3) / RAD, y: 100, che: 'min' }], ['vb', 'co', { x: 2, che: 'max' }]], // T = L/(v_b sin φ); si va dritti con cos φ = −v/v_b
 'b2/proiettile': [['v0', 'R', 2], ['v0', 'h', 2], ['v0', 'T', 1], ['v0', 'vt', 1], ['v0', 'am', 0], ['th', 'R', { x: 45, y: 400 / G, che: 'max' }], ['th', 'vt', 0], ['h0', 'h', { a: 1 }]], // R = v₀² sin 2θ/g
 'b3/carrucole': [['m1', 't', { x: 1, che: 'infinito' }], ['m2', 't', { x: 3, che: 'infinito' }]], // masse uguali: non parte mai
 'b3/frenata': [['m', 'lim', 0], ['F', 'lim', 0.5], ['c', 'lim', -0.5], ['m', 'a', -1], ['F', 'a', 1], ['c', 'a', 0], ['m', 'tau', 1], ['v0', 'lim', 0]], // F = kv²
 'b3/frenata {"legge":"lineare","c":40}': [['m', 'lim', 0], ['F', 'lim', 1], ['c', 'lim', -1], ['m', 'tau', 1], ['c', 'tau', -1], ['F', 'tau', 0]], // F = kv
 'b3/treno': [['a', 'k', 1], ['mv', 'k', 1], ['ML', 'k', 0], ['q', 'ft', 1], ['q', 'tot', 0], ['k', 'k', { a: -46 * 0.5 }], ['q', 'k', { a: 300 / 100 }], ['ML', 'tot', { a: 2 * 0.5 }], ['mv', 'tot', { a: 10 * 0.5 }]], // forza totale = (10·46 + 2·70)·0,5 = 300 kN
 'b4/anello': [['R', 'w0', -0.5], ['w', 'w0', 0], ['w', 'eq', { x: Math.sqrt(G / 0.4), che: 'soglia' }], ['R', 'eq', { x: G / 49, che: 'soglia' }], ['w', 'Ne', { x: Math.sqrt(G / 0.4), che: 'soglia' }], ['th0', 'eq', 0]], // cos θ = g/(ω²R), solo se ω²R > g
 'b4/curva': [['R', 'max', 0.5], ['R', 'id', 0.5], ['v', 'a', 2], ['R', 'a', -1], ['v', 'max', 0], ['ms', 'id', 0], ['th', 'min', { x: Math.atan(0.4) / RAD, che: 'soglia' }], ['ms', 'min', { x: Math.tan(20 * RAD), che: 'soglia' }], ['th', 'N', { x: Math.atan(225 / 100 / G) / RAD, che: 'max' }]], // N = mg cos θ + m(v²/R) sin θ
 'b4/eulero': [['c', 'vl', -1], ['c', 'tau', -1], ['dt', 'vl', 0], ['dt', 'tau', 0]], // v lim = g/c, τ = 1/c
 'b4/piano': [['m', 'N', 1], ['m', 'f', 1], ['m', 'ang', 0], ['ms', 'N', 0], ['th', 'f', { x: Math.atan(0.6) / RAD, y0: 2 * G * Math.sin(Math.atan(0.6)), y1: 0.4 * 2 * G * Math.cos(Math.atan(0.6)), che: 'salto' }], ['ms', 'f', { x: Math.tan(25 * RAD), y0: 0.4 * 2 * G * Math.cos(25 * RAD), y1: 2 * G * Math.sin(25 * RAD), che: 'salto' }], ['F', 'f', { x: 2 * G * (Math.sin(25 * RAD) - 0.6 * Math.cos(25 * RAD)), che: 'salto' }]], // si stacca a tan θ = μ_s, poi conta μ_d
 'b4/slitte': [['F', 's', 0], ['mu', 's', 1], ['F', 'f', { x: 0.3 * G * 2 * 6 / 4, y: 0.3 * 2 * G, che: 'soglia' }], ['F', 'a2', { x: 0.3 * G * 2 * 6 / 4, che: 'soglia' }], ['mu', 'f', { x: 6 * 4 / (2 * 6 * G), y: 4, che: 'soglia' }], ['mu', 'a1', { x: 6 * 4 / (2 * 6 * G), y: 1, che: 'soglia' }]], // insieme finché F ≤ μ m g (m + M)/M
 'b5/energia': [['m', 'vm', -0.5], ['m', 'Km', 0], ['m', 'i0', 0], ['E', 'Km', { a: 1 }], ['U0', 'w', 0.5], ['a', 'w', -1], ['m', 'w', -0.5], ['E', 'w', 0], ['a', 'T', 1], ['m', 'T', 0.5], ['a', 'i1', 1], ['a', 'vm', 0]], // ½mv² = E − U: la massa non sposta i punti d'inversione
 'b5/molla': [['x0', 'T', 0], ['mu', 'T', 0], ['k', 'T', -0.5], ['m', 'T', 0.5], ['mu', 'vm', { a: -G * Math.sqrt(1 / 100) }], ['x0', 'vm', { x: -100 * 0.2 * G / 100, che: 'soglia' }]], // v massima = ω(|x₀| − μmg/k); fermo se k|x₀| ≤ μmg
 'b5/pendolo': [['L', 'vb', 0.5], ['L', 'Tb', 0], ['L', 'hm', 1], ['L', 'vg', 0.5], ['m', 'vb', 0], ['m', 'Tb', 1], ['m', 'vg', 0], ['th0', 'vg', 0]], // T in basso = mg(3 − 2cos θ₀)
 'b5/potenza': [['P', 'T', -1], ['P', 'd', -1], ['P', 'E', 0], ['P', 'F0', 1], ['m', 'T', 1], ['m', 'E', 1], ['m', 'F0', 0], ['m', 'a0', -1], ['v0', 'F0', -1], ['v0', 'T', { a: 2.06e6 * 30 / 1.5e6 }], ['v0', 'E', { a: 2.06e6 * 30 }]], // Pt = ½m[(v₀ + 30)² − v₀²]
 'b6/corda': [['L', 'M', 0], ['L', 'tf', 0.5], ['m', 'M', 1], ['m', 'tf', 0]],
 'b6/razzo': [['q', 'vf', 0], ['q', 'S', 1], ['q', 'tb', -1], ['u', 'vf', 1], ['u', 'tb', 0], ['M0', 'vf', 0], ['M0', 'a0', -1], ['M0', 'tb', 1], ['fr', 'af', -1], ['fr', 'S', 0], ['fr', 'tb', { a: -1 }]], // Δv = u ln(M₀/M): la portata q non c'entra
 'b6/urto1': [['v1', 'cm', 1], ['e', 'cm', 0], ['e', 'v2', { a: 2 * 6 / 3 }], ['e', 'v1', { a: -6 / 3 }], ['e', 'J', { a: 2 * 6 / 3 }], ['v2', 'cm', { a: 1 / 3 }], ['v2', 'J', { x: 5, che: 'altro' }]], // μ(1 + e)(v₁ − v₂)
 'b6/urto2': [['v', 't1', 0], ['v', 't2', 0], ['v', 'v1', 1], ['v', 'v2', 1], ['m1', 't2', 0], ['chi', 't1', { x: 120, y: 30, che: 'max' }], ['chi', 't2', { a: -0.5 }], ['m1', 'mx', { x: 1, che: 'salto' }], ['m2', 'mx', { x: 2, che: 'salto' }]], // sin θ₁ massimo = m₂/m₁, con cos χ = −m₂/m₁
 'b7/asta': [['L', 'vp', 0.5], ['L', 'a0', -1], ['L', 'r0', 0], ['L', 'rb', 0], ['m', 'vp', 0], ['m', 'a0', 0], ['m', 'r0', 1], ['m', 'rb', 1]], // dall'orizzontale: α = 3g/2L, forza del perno mg/4, poi 5mg/2
 'b7/carrucola': [['h', 'v', 0.5], ['h', 'a', 0], ['h', 'T1', 0], ['M', 's', 0], ['m1', 'v', { x: 3, y: 0, che: 'min' }]],
 'b7/inerzia': [['D', 'c', 2], ['d', 's', 2], ['d', 'c', 0], ['D', 's', 0], ['M', 'c', 1], ['M', 'r', 0], ['w', 'K', 2], ['w', 'I', 0]],
 'b7/scala': [['L', 's', 0], ['L', 'vx', 0.5], ['m', 's', 0], ['m', 'vx', 0]],
 'b8/biliardo': [['hq', 'v0', 0], ['hq', 'vf', 1], ['hq', 't', { x: 1.4, y: 0, che: 'min' }], ['hq', 'q', { x: 1.4, y: 0, che: 'min' }], ['J', 'v0', 1], ['J', 'vf', 1], ['J', 'q', 2], ['J', 'x', 2], ['mu', 't', -1], ['mu', 'vf', 0], ['mu', 'q', 0], ['mu', 'x', -1], ['m', 'vf', -1], ['m', 'x', -2], ['R', 'vf', 0]], // colpita a 7/5 R rotola subito: v finale = 5hJ/7mR
 'b8/cuneo': [['h', 'A', 0], ['h', 's', 0], ['h', 'V', 0.5], ['h', 't', 0.5], ['M', 'f', 0], ['m', 'f', 0]],
 'b8/cupola': [['Rc', 'th', 0], ['r', 'th', 0], ['m', 'th', 0], ['m', 'vd', 0], ['m', 'wd', 0], ['m', 'x', 0]],
 'b8/piano': [['L', 'a', 0], ['L', 't', 0.5], ['L', 'v', 0.5], ['R', 'a', 0], ['R', 't', 0], ['m', 'a', 0], ['m', 'v', 0], ['mu', 'mu', 0], ['mu', 'a', { x: Math.tan(30 * RAD) / 3, y: G / 3, che: 'soglia' }], ['th', 'q', { x: Math.atan(3 * 0.5) / RAD, y: 100 / 3, che: 'soglia' }]] // cilindro: rotola se μ ≥ tan θ/3, a = ⅔ g sin θ, un terzo dell'energia gira
};
var visti = {};
Object.keys(LEGGI).forEach(function (chi) {
 var m = /^b(\d)\/(\w+)(?: (.+))?$/.exec(chi), X = P.apri(+m[1], m[2]), c = X.c, st = X.st, S, Y; visti['b' + m[1] + '/' + m[2]] = 1; if (m[3]) { var q = JSON.parse(m[3]); for (var k in q) st.p[k] = q[k]; X.modello(); }
 S = P.cursori(X); Y = D.grandezze(c, st);
 LEGGI[chi].forEach(function (z) {
  var s = S.filter(function (a) { return a.k === z[0]; })[0], y = Y.filter(function (a) { return a.id === z[1]; })[0], nome = chi + ': ' + z[0] + ' → ' + z[1], a = z[2]; if (!s || !y) { t(nome + ' (coppia che non c’è)', false); return; }
  var f = function (x) { return D.misura(c, st, s, x, [y])[0]; }, I = D.intervallo(s, st.p[s.k] * (s.scala || 1)), r = D.andamento(D.ascisse(s, I, 120).map(function (x) { return [x, f(x)]; }), f, s.intero), b = r && (r.tipo === 'tratti' ? r.b : []).filter(function (q) { return vicino(q.x, a.x, 2e-4) || Math.abs(q.x - a.x) < 1e-6; })[0];
  if (typeof a === 'number') t(nome + (a ? ' come potenza ' + a : ' non dipende'), a ? r.tipo === 'potenza' && r.e === a : r.tipo === 'costante' || r.tipo === 'zero', JSON.stringify(r));
  else if (a.a !== undefined) t(nome + ' retta di pendenza ' + a.a, r.tipo === 'retta' && vicino(r.a, a.a, 1e-5), JSON.stringify(r));
  else if (a.che === 'altro') t(nome + ' ha più tratti', r.tipo === 'tratti', JSON.stringify(r));
  else t(nome + ': ' + a.che + ' in ' + a.x, r.tipo === 'tratti' && b && ({ max: 'punta', min: 'punta', soglia: 'piega', salto: 'salto', infinito: 'infinito' })[a.che] === b.tipo && (a.che !== 'max' || r.p[r.b.indexOf(b)].v === 1) && (a.che !== 'min' || r.p[r.b.indexOf(b)].v === -1) && (a.y === undefined || Math.abs((b.y === undefined ? r.p.filter(function (p) { return p.v === 0; })[0].y : b.y) - a.y) <= 1e-5 * Math.max(1, Math.abs(a.y))) && (a.y0 === undefined || (vicino(b.y0, a.y0, 1e-4) && vicino(b.y1, a.y1, 1e-4))), JSON.stringify(r));
 });
});
var fs = require('fs'), path = require('path'); for (var n = 1; n <= 8; n++) fs.readdirSync(path.join(__dirname, '../materie/fisica/b' + n)).filter(function (f) { return /^lab_/.test(f); }).forEach(function (f) { t('leggi scritte a mano per b' + n + '/' + f, visti['b' + n + '/' + f.slice(4, -3)]); });

/* le frasi */
var X = P.apri(5, 'pendolo'), S = P.cursori(X), Y = D.grandezze(X.c, X.st); function dice(k, id) { var s = S.filter(function (a) { return a.k === k; })[0], y = Y.filter(function (a) { return a.id === id; })[0], f = function (x) { return D.misura(X.c, X.st, s, x, [y])[0]; }; return D.frase(D.andamento(D.ascisse(s, D.intervallo(s, X.st.p[k]), 120).map(function (x) { return [x, f(x)]; }), f), s, y).replace(/<[^>]+>/g, ''); }
t('frase: non dipende', dice('L', 'Tb') === 'Non dipende da «filo L»: resta 19,6 N.', dice('L', 'Tb')); t('frase: radice', /^È proporzionale alla radice di «filo L»/.test(dice('L', 'vb')), dice('L', 'vb'));
function dove2(f) { return D.frase(curva(f, 0, 3), { nome: 'q', min: 0, max: 3 }, { nome: 'y' }).replace(/<[^>]+>/g, ''); }
t('frase: chi cresce restando negativo si avvicina a zero', / valore assoluto cala\.$/.test(dove2(function (x) { return -Math.exp(-x); })) && / valore assoluto cresce\.$/.test(dove2(function (x) { return 1 - Math.exp(x); })) && !/assoluto/.test(dove2(Math.exp) + dove2(function (x) { return Math.exp(x) - 2; })), dove2(function (x) { return -Math.exp(-x); }));
t('nei menu niente pedici a trattino', D.piano('attrito μ_s') === 'attrito μs' && D.piano('A_{y}') === 'Ay');
console.log('Come dipende (fisica): ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
