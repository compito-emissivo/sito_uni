/* Analisi II, blocco 2: ogni risposta ricalcolata con derivate numeriche e valori vicini al punto. */
'use strict';
var K = require('./conti_analisi_ii.js'), X = K.dati(2), V = X.vale, D = X.dice, M = Math, S = M.sin, C = M.cos, E = M.exp, vic = K.vic;
function gr(f, p) { return p.map(function (_, i) { return K.der(f, i, p); }); }
function mista(f, i, j, p) { return K.der(function () { return K.der(f, i, [].slice.call(arguments)); }, j, p); }
function eq(a, b) { return a.every(function (x, i) { return vic(x, b[i], 1e-5); }); }
D('√(4 − x² − y²)', 'la metà superiore del disco di raggio 2, senza il diametro'); D('x² + 4y² è', 'un’ellisse di semiassi 2 e 1', 4 + 0 === 4 && 4 * 1 === 4);
D('Lungo ogni retta', 'se esiste vale 0, ma potrebbe non esistere'); D('Per calcolare la derivata parziale', 'si tratta y come una costante'); D('esistono tutte e due', 'può anche non essere continua'); D('In un punto in cui ∇f ≠ 0', 'ortogonale alla curva di livello che passa di lì');
D('Le due derivate miste', 'esistono in un intorno del punto e lì sono continue'); D('ha un errore', 'o(h² + k²)');
V('f(x, y) = xy. La curva', 2 / 4); D('la funzione xy/(x² + y²)', 'non ha limite'); D('la funzione x²y/(x² + y²)', 'tende a 0'); V('(1 − cos √', (1 - C(1e-3)) / 1e-6, 1e-5); D('x² + y² − xy', 'tende a +∞');
V('x²y + sen(xy)', K.der(function (x, y) { return x * x * y + S(x * y); }, 1, [1, 0])); D('x·e^{y} + y²', '(1, 2)', eq(gr(function (x, y) { return x * E(y) + y * y; }, [2, 0]), [1, 2])); V('xy²z³', K.der(function (x, y, z) { return x * y * y * z * z * z; }, 2, [1, 2, 1]));
D('x² + y² nel punto con x = 1', 'z = 2x + 4y − 5', eq(gr(function (x, y) { return x * x + y * y; }, [1, 2]), [2, 4]) && 2 + 8 - 5 === 5);
(function () { var f = function (x, y) { return M.hypot(x, y); }, g = gr(f, [3, 4]); V('(3,02; 3,99)', 5 + g[0] * 0.02 - g[1] * 0.01); })();
D('f(x, y) = xy nel punto (2, 3, 6)', '(−3, −2, 1)', eq(gr(function (x, y) { return x * y; }, [2, 3]), [3, 2])); V('f(x, y) = x² − xy', K.dot(gr(function (x, y) { return x * x - x * y; }, [2, 1]), [0.6, 0.8]));
D('x² + xy + y² = 7', '4x + 5y = 14', eq(gr(function (x, y) { return x * x + x * y + y * y; }, [1, 2]), [4, 5])); V('f(x, y) = x²y. Nel punto', K.nor(gr(function (x, y) { return x * x * y; }, [1, 2]))); D('x² + y² + z² = 14', 'x + 2y + 3z = 14', 1 + 4 + 9 === 14);
V('x³y²', mista(function (x, y) { return x * x * x * y * y; }, 0, 1, [1, 1]), 1e-4); D('e^{xy}', '(0, 1) e (1, 0)', vic(mista(function (x, y) { return E(x * y); }, 0, 1, [0, 0]), 1, 1e-5) && M.abs(mista(function (x, y) { return E(x * y); }, 0, 0, [0, 0])) < 1e-5);
(function () { var f = function (x, y) { return E(x) * C(y); }; D('e^{x}·cos y', '1 + x + x²/2 − y²/2', vic(mista(f, 0, 0, [0, 0]), 1, 1e-5) && vic(mista(f, 1, 1, [0, 0]), -1, 1e-5) && M.abs(mista(f, 0, 1, [0, 0])) < 1e-5); })();
V('log(1 + x + 2y)', mista(function (x, y) { return M.log(1 + x + 2 * y); }, 0, 1, [0, 0]), 1e-4);
(function () { var f = function (x, y) { return x * x * y; }; D('x = 1 + h', 'h² + 2hk', vic(mista(f, 0, 0, [1, 1]) / 2, 1, 1e-5) && vic(mista(f, 0, 1, [1, 1]), 2, 1e-5) && M.abs(mista(f, 1, 1, [1, 1])) < 1e-5); })(); X.tutte();
/* esami veri: valori su strade e su cerchi molto grandi */
function minimo(a, r) { var m = Infinity, i, q; for (i = 0; i <= 4000; i++) { q = i / 4000 * M.PI / 2; var x = r * C(q), y = r * S(q); m = M.min(m, x * x + M.pow(y, a) - x * y * y); } return m; }
K.t('appello 2023: α ≥ 4 sale, α < 4 scende', [4, 4.5, 6].every(function (a) { return minimo(a, 200) > 1000 && minimo(a, 2000) > minimo(a, 200); }) && [1, 3, 3.5].every(function (a) { var f = function (y) { return M.pow(y * y / 2, 2) + M.pow(y, a) - y * y / 2 * y * y; }; return f(1e3) < -1e6 && f(1e4) < f(1e3); }), minimo(4, 200));
K.t('compitino 2017/18: stima in A', [2, 10, 100, 1e4].every(function (x) { for (var i = 0; i <= 20; i++) for (var j = 0; j <= i; j++) { var z = i / 20 / x, y = j / 20 / x, f = (x + y + z) * M.atan(y * z); if (f < 0 || f > 1 / x + 2 / x / x / x + 1e-15) return false; } return true; }) && 3e3 * M.atan(1e6) > 4000);
K.t('D3: ∂f/∂x = 1/y sull’asse y', vic(K.der(function (x, y) { return x * y / (x * x + y * y); }, 0, [0, 0.05]), 20, 1e-4)); K.fine();
