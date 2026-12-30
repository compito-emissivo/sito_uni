/* Teoria del Blocco 3 di Disegno: i conti delle pagine rifatti dalle superfici. */
'use strict';
var P = require('./teoria_comune.js').prova('disegno', 'b3'), t = P.t, q = Math.sqrt;
function z(a, b, e) { return Math.abs(a - b) < (e || 1e-9); }
P.scritto('d3-1', '30 + 14 · 12/20 = 38,4', 30 + 14 * 12 / 20);
P.scritto('d3-1', '30 − 14 · 12/20 = 21,6', 30 - 14 * 12 / 20);
P.scritto('d3-2', '√(15² − 9²) = 12', q(225 - 81));
P.scritto('d3-3', '√(17,3² + 5²) = 18', Math.hypot(10 * q(3), 5));
t('d3-3: quota più alta 36,7', z(30 + 50 * (1 - q(3) / 2), 36.7, 0.05));
P.scritto('d3-4', '√(40² − 24²) = 32', q(1600 - 576));
P.scritto('d3-4', '√(40² − 20,8²) = 34,2', q(1600 - 576 + 144));
(function () { var x = q(43 * 43 - 576), y = q(43 * 43 - 1600); P.scritto('d3-5', '√(43² − 24²) = 35,7', x); P.scritto('d3-5', '√(43² − 40²) = 15,8', y); P.scritto('d3-5', '√(40² + 24²) = 46,6', Math.hypot(40, 24)); t('d3-5: il punto sta su tutti e due i cilindri', z(x * x, 1600 - 576 + y * y)); })();
P.scritto('d3-6', '√(40² − 15²) = 37,1', q(1375)); P.scritto('d3-6', '√(25² − 15²) = 20', 20);
P.scritto('d3-7', '45 − √(45² − 15²) = 2,6', 45 - q(1800)); P.scritto('d3-7', '45 − √(45² − 7²) = 0,5', 45 - q(2025 - 49));
P.scritto('d3-8', '√(21² − 10,4²) = 18,2', q(441 - 108));
(function () { var r = 48 / q(5), x = q(r * r - 144), zt = 24 + r / q(5), b = 0, m = 99, k; for (k = 12; k <= 36; k += 0.001) { var R = 36 - k / 2, X = q(R * R - 144 + (k - 24) * (k - 24)); if (X < m) { m = X; b = k; } } t('d3-8: la sfera tangente dà il punto più vicino all’asse', z(r, 21.5, 0.05) && z(x, 17.8, 0.05) && z(m, x, 1e-3) && z(b, zt, 0.02) && z(zt, 33.6, 0.01)); })();
P.scritto('d3-9', '√(52,5² − 35²) = 39,1', q(52.5 * 52.5 - 1225));
P.scritto('d3-9', '52,5 − √(25² − 23²) = 42,7', 52.5 - q(96));
P.scritto('d3-9', '√(42,7² − 35²) = 24,5', q(Math.pow(52.5 - q(96), 2) - 1225));
P.scritto('d3-9', '45 − √(25² − 17,5²) = 27,1', 45 - q(625 - 17.5 * 17.5));
P.fine();
