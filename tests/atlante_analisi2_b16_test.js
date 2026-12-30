/* Test dei laboratori del Blocco 16 (successioni per ricorrenza): la ricorrenza si rilegge dal testo e si fa girare. */
var K = require('./conti_analisi2.js'), m = K.m, n = K.num;
/* «f(xₙ, xₙ₋₁, n)» letta dal testo; a = xₙ, b = xₙ₋₁ */
function ric(s) { s = s.replace(/ⁿ⁺¹/g, '^(n + 1)').replace(/ⁿ/g, '^(n)').replace(/xₙ₋₁/g, 'b').replace(/xₙ²/g, 'a²').replace(/xₙ/g, 'a').replace(/(\d)([abn(])/g, '$1·$2'); return function (a, b, k) { return K.fz(s, null, { a: a, b: b === undefined ? 0 : b, n: k === undefined ? 0 : k })(0); }; }
function veloce(s) { var c = 'q'; s = s.replace(/xₙ/g, c); return K.fz(s, c); } // senza n: una lettura sola
function dopo(f, x, k) { for (var i = 0; i < k; i++) { x = f(x); if (Math.abs(x) > 1e12) return x; } return x; }
function parla(f, x) { var a = dopo(f, x, 4000), b = f(a); if (Math.abs(a) > 1e11) { var c = Math.abs(f(x)) < 1e11 ? dopo(f, x, 0) : 0; void c; return a > 0 && b > 0 ? 'va a +∞' : a < 0 && b < 0 ? 'va a −∞' : 'non ha limite'; } return Math.abs(a - b) > 1e-3 ? 'non ha limite' : a; }
function testo2(e) { var r = m(e, /^xₙ₊₁ = (.*?), x₀ = (.*?)(?:, x₁ = (.*?))?\. /), f = ric(r[1]), X = [n(r[2])]; if (r[3]) X.push(n(r[3])); while (X.length < 9 && Math.abs(X[X.length - 1]) < 1e9) { var i = X.length - 1; X.push(f(X[i], X[i - 1], i)); } return X; }
function chiusa(e) { var X = testo2(e), F = K.fz(e.soluzione, 'n'); return X.every(function (x, i) { return !isFinite(x) || Math.abs(x) > 1e200 || K.vic(F(i) / x || F(i), x ? 1 : 0, 1e-8); }); }
K.corri(16, {
 dove: function (e) { var r = m(e, /^xₙ₊₁ = (.*), x₀ = (.*)\. La/), p = parla(veloce(r[1]), n(r[2])); return typeof p === 'string' ? p : function (o) { return /^(tende a|è costante|resta)/.test(o) && Math.abs(n(o.replace(/^.* /, '')) - p) < 0.05; }; },
 fissi: function (e) { var r = m(e, /^xₙ₊₁ = (.*), x₀ = (.*)\. A/); return dopo(veloce(r[1]), n(r[2]), 3000); },
 forma: function (e) { var r = m(e, /^xₙ₊₁ = (.*) ha punto fisso l = (.*) e f′\(l\) = (.*)\. Partendo/), f = veloce(r[1]), l = /\d,\d{3}/.test(r[2]) ? dopo(f, n(r[2]), 500) : n(r[2]), d = K.d1(f, l); if (!K.vic(f(l), l) || Math.abs(d - n(r[3])) > 1e-3) throw new Error('punto fisso o pendenza ' + d); var a = f(l + 1e-3) - l; return 'si ' + (Math.abs(a) < 1e-3 ? 'avvicina' : 'allontana') + ' a ' + (a > 0 ? 'scaletta' : 'spirale'); },
 stimadist: function (e) { var r = m(e, /l\| = (\d+) e .*\/(\d+)\. Da .* ≤ (.*)\?/), d = +r[1], k = 0; while (d > n(r[3]) * (1 + 1e-12)) { d /= +r[2]; k++; } return k; },
 paridispari: function (e) { var r = m(e, /^xₙ₊₁ = (.*), x₀ = (.*), e f .* posto (pari|dispari)/), f = veloce(r[1]), x = n(r[2]); if (r[3] === 'dispari') x = f(x); var y = f(f(x)), z = f(f(y)); return y > x && z > y ? 'crescono' : y < x && z < y ? 'decrescono' : 'altro'; },
 puntofisso: function (e) { var r = m(e, /^xₙ₊₁ = (.*), x₀ = (.*)\. Il/); return dopo(veloce(r[1]), n(r[2]), 400); },
 tentlin: function (e) { var r = m(e, /^Per xₙ₊₁ = (.*) il tentativo/), g = ric(r[1]), N = [0, 1, 2, 3, 4, 5]; return function (o) { var col = ['c', 'd'].filter(function (l) { return o.indexOf(l) >= 0; }).map(function (l) { var F = K.fz(o, 'n', { c: l === 'c' ? 1 : 0, d: l === 'd' ? 1 : 0 }); return N.map(function (k) { return F(k + 1) - (g(F(k), 0, k) - g(0, 0, k)); }); }); return K.dentro(col, N.map(function (k) { return g(0, 0, k); })); }; },
 ord2n: function (e) { return testo2(e)[+m(e, /Quanto vale x([₀-₉])\?/)[1].charCodeAt(0) - 8320]; },
 carab: function (e) { var r = m(e, /^xₙ₊₁ = (.*), x₁ = (.*)\. Il/), f = ric(r[1]), x = n(r[2]); for (var k = 1; k < 30; k++) x = f(x, 0, k); var K0 = 1e7; for (k = K0; k < K0 + 40; k++) x = f(x, 0, k); return x; },
 rapp: function (e) { var r = m(e, /^xₙ₊₁ = (.*), x₁ = (.*)\. La/), f = ric(r[1]), q = f(1, 0, 1e7); return q > 1.001 ? 'va a +∞' : q < 0.999 && q > 0 ? 'tende a 0' : 'incerto'; },
 base: function (e) { var r = m(e, /per xₙ₊₁ = (.*)\. Il passo/), f = ric(r[1]), k = 1; while (!(f(1, 0, k) <= 1)) k++; return k; },
 pgeo: chiusa, pesp: chiusa, pdue: chiusa, pind: chiusa
}, 50);
K.fine();
