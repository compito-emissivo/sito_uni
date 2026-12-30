/* Teoria del Blocco 2 di algebra: divisioni, MCD, Bézout e fattorizzazioni scritte nelle pagine, rifatte con i coefficienti. */
'use strict';
var P = require('./teoria_comune.js').prova('algebra', 'b2'), t = P.t, s = P.scritto;
/* polinomi = liste di coefficienti dal termine noto in su */
function pul(a) { a = a.slice(); while (a.length && Math.abs(a[a.length - 1]) < 1e-9) a.pop(); return a; }
function som(a, b, k) { var r = [], i; for (i = 0; i < Math.max(a.length, b.length); i++) r.push((a[i] || 0) + (k === undefined ? 1 : k) * (b[i] || 0)); return pul(r); }
function mol(a, b) { var r = []; a.forEach(function (x, i) { b.forEach(function (y, j) { r[i + j] = (r[i + j] || 0) + x * y; }); }); return pul(r); }
function div(a, b) { var q = [], r = pul(a); while (r.length >= b.length) { var k = r.length - b.length, c = r[r.length - 1] / b[b.length - 1], m = []; m[k] = c; for (var i = 0; i < k; i++) m[i] = 0; q[k] = c; r = pul(som(r, mol(m, b), -1).slice(0, r.length - 1)); } for (var j = 0; j < q.length; j++) q[j] = q[j] || 0; return [q, r]; }
function ug(a, b) { return som(a, b, -1).length === 0; }
function mcd(a, b) { while (b.length) { var r = div(a, b)[1]; a = b; b = r; } return a.map(function (x) { return x / a[a.length - 1]; }); }
function cm(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
function val(f, z) { return f.reduceRight(function (r, c) { r = cm(r, z); return [r[0] + (c.length ? c[0] : c), r[1] + (c.length ? c[1] : 0)]; }, [0, 0]); }
function zero(z) { return Math.hypot(z[0], z[1]) < 1e-9; }
var testo = function (u, x) { t(u + ' scrive «' + x + '»', globalThis.TEORIA.parole(P.B.teoria[u].pezzi).indexOf(x) >= 0); };
/* d2-1 */
t('z² − (4+i)z + 5+5i', [[3, -1], [1, 2]].every(function (z) { return zero(val([[5, 5], [-4, -1], 1], z)); })); t('δ² = −5 − 12i', ug(cm([2, -3], [2, -3]), [-5, -12]));
t('z⁴ − 3z² − 4', [[2, 0], [-2, 0], [0, 1], [0, -1]].every(function (z) { return zero(val([-4, 0, -3, 0, 1], z)); })); t('z² − 6z + 10', zero(val([10, -6, 1], [3, 1])));
/* d2-2 */
function gi(a, b) { return b ? gi(b, a % b) : a; }
t('GCD(391, 221) = 17', gi(391, 221) === 17); s('d2-2', '4 · 391 = 1564', 4 * 391); s('d2-2', '7 · 221 = 1547', 7 * 221); t('Bézout', 4 * 391 - 7 * 221 === 17 && 3 * 40 - 7 * 17 === 1);
s('d2-2', '17 · 33 = 561', 561); t('resti', 561 % 40 === 1 && 85 % 40 === 5 && -4 * 6 + 1 === -23); t('mattonelle: le aree tornano', 221 * 221 + 170 * 170 + 3 * 51 * 51 + 3 * 17 * 17 === 391 * 221);
/* d2-3 */
(function () { var r = div([4, 2, -5, 3], [3, -2, 1]); t('divisione svolta', ug(r[0], [1, 3]) && ug(r[1], [1, -5])); testo('d2-3', 'q = 3x + 1, r = −5x + 1'); })(); t('2x + 1 divide x² + x/2', ug(mol([1, 2], [0, 0.5]), [0, 0.5, 1]));
/* d2-4 */
(function () { var f = [-6, -5, 2, 1], q = [-20, 6, 2], r = div(f, q); t('MCD = x − 2', ug(mcd(f, q), [-2, 1])); t('primo resto 8x − 16', ug(r[1], [-16, 8]) && ug(r[0], [-0.5, 0.5])); t('figura dei fattori', ug(mol(mol([1, 1], [3, 1]), [-2, 1]), f) && ug(mol([-4, 2], [5, 1]), q)); })();
/* d2-5 */
(function () { var f = [0, 2, 0, 1], q = [1, 0, 1], r; t('Bézout polinomi', ug(som(mol([1, 0, 1], q), mol([0, -1], f)), [1])); r = div(mol(q, [3, -1, 3]), f); t('resto x + 3', ug(r[1], [3, 1]) && ug(r[0], [-1, 3])); r = div([0, 1, 1], [0, -1, 1]); t('resto 2x', ug(r[1], [0, 2])); })();
/* d2-6 */
t('(x − 1)²(x − 2)', ug(mol(mol([-1, 1], [-1, 1]), [-2, 1]), [-2, 5, -4, 1])); s('d2-6', '2²⁰ = 1048576', Math.pow(2, 20)); t('resto di x²⁰', (function () { var f = []; for (var i = 0; i < 20; i++) f.push(0); f.push(1); return ug(div(f, [2, -3, 1])[1], [-1048574, 1048575]); })());
/* d2-7 */
t('fattorizzazione reale', ug(mol([5, -2, 1], [-3, 2, 1]), [-15, 16, -2, 0, 1]) && zero(val([-15, 16, -2, 0, 1], [1, 2]))); t('(x² + 1)(x² + 4)', ug(mol([1, 0, 1], [4, 0, 1]), [4, 0, 5, 0, 1])); t('radici 3 e i', ug(mol([-3, 1], [1, 0, 1]), [-3, 1, -3, 1]));
t('x² − (1+i)x + i', zero(val([[0, 1], [-1, -1], 1], [0, 1])) && zero(val([[0, 1], [-1, -1], 1], [1, 0])) && ug(val([[0, 1], [-1, -1], 1], [0, -1]), [-2, 2]));
P.fine();
