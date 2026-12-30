/* Test dei laboratori del Blocco 19 (complementi): serie sommate termine a termine, integrali con la quadratura, punti fissi fatti girare. */
var K = require('./conti_analisi2.js'), m = K.m, n = K.num;
/* termine generale, con n e x al loro posto */
function term(s) { s = s.replace(/ⁿ/g, '^(n)').replace(/\^\{([^}]*)\}/g, '^($1)').replace(/(\d)n/g, '$1·n').replace(/n\(/g, 'n·('); return function (k, x) { return K.fz(s, null, { n: k, x: x })(0); }; }
function somma(e) { var r = m(e, /Σ_\{n=(\d)\}\^\{\+∞\} (.*)\. Scrivi/), a = term(r[2]), F = K.fz(e.soluzione); return [0.05, -0.08, 0.11].every(function (x) { for (var k = +r[1], s = 0; k < 28; k++) s += a(k, x); return K.vic(F(x), s, 1e-7); }); }
K.corri(19, {
 rapFf: function (e) { if (/Il limite/.test(e.testo)) { var h = K.fz(m(e, /^f\(x\) = (.*), F/)[1]); return K.quad(h, 0, 9) / h(9); } var f = K.fz(m(e, /^f\(x\) = (.*), F/)[1]), x = 1.3; return K.quad(f, 0, x) / x / f(x); },
 vinceq: function (e) { var r = m(e, /^f\(x\) = (.*) e F\(x\) = ∫_\{1\}/), f = K.fz(r[1]); function q(x) { return K.quad(f, 1, x, 20000) / f(x); } var X = isFinite(f(200)) ? [150, 300] : isFinite(f(20)) ? [12, 24] : [4, 8]; X = X.filter(function (x) { return isFinite(f(x)); }); var a = q(X[0]), b = q(X[X.length - 1]); if (X.length < 2) b = a; return function (o) { return o === '+∞' ? b > 1.3 * a && b > 5 : o === '0' ? b < 0.08 : Math.abs(b - n(o)) < 0.05; }; },
 attraeq: function (e) { var r = m(e, /^f\(x\) = (.*) ha punto fisso (.*)\. Per/), f = K.fz(r[1]), l = n(r[2]), d = Math.abs(K.d1(f, l)); if (!K.vic(f(l), l)) throw new Error('non è fisso'); return Math.abs(d - 1) < 1e-6 ? 'f′ vale ±1: non si decide' : d < 1 ? 'attira chi parte vicino' : 'respinge chi parte vicino'; },
 pendfis: function (e) { var f = K.fz(m(e, /^f\(x\) = (.*)\. Quanto/)[1]), x = 3; for (var i = 0; i < 300; i++) x = f(x); return K.d1(f, x); },
 gammaq: function (e) { var r = e.testo.match(/Γ\((.*?)\)\/Γ\((.*?)\)\?/); if (r) { var G = function (p) { return K.quad(function (s) { return Math.exp(p * s - Math.exp(s)); }, -60, 6, 20000); }; return G(n(r[1])) / G(n(r[2])); } return K.quad(K.fz(m(e, /\} (.*) dt\?/)[1], 't'), 0, 80, 20000); },
 stirq: function (e) { var s = m(e, /\+∞ di (.*) è:/)[1]; function L(k) { for (var i = 2, a = 0; i <= k; i++) a += Math.log(i); return a; } var l = Math.log, V = { 'n!/n^{n}': function (k) { return L(k) - k * l(k); }, 'n!/(n^{n}·e^{−n}·√n)': function (k) { return L(k) - k * l(k) + k - l(k) / 2; }, 'ⁿ√(n!)/n': function (k) { return L(k) / k - l(k); }, '(2n)!·√n/(4^{n}·(n!)²)': function (k) { return L(2 * k) + l(k) / 2 - k * l(4) - 2 * L(k); } }, z = Math.exp(V[s](200000)); return function (o) { return o === '+∞' ? z > 1e6 : Math.abs(z - (o === 'e' ? Math.E : K.fz(o.replace('2π', '2·π'))(0))) < 2e-3; }; },
 limsupq: function (e) { var r = e.testo.match(/convergenza di Σ \((.*)\)ⁿ·xⁿ è/); if (r) return 1 / Math.max.apply(null, [1, -1].map(function (z) { return Math.abs(K.fz(r[1].replace(/\(−1\)ⁿ/, 'z'), null, { z: z })(0)); })); var s = m(e, /^aₙ = \((.*)\)ⁿ\. Il/)[1].replace(/\(−1\)ⁿ/, 'z'); return Math.max(K.fz(s, null, { z: 1 })(0), K.fz(s, null, { z: -1 })(0)); },
 decideq: function (e) { var r = m(e, /lim(sup|inf) (.*) = (.*)\. La/), l = n(r[3]); if (r[1] === 'inf') return l > 1 ? 'diverge' : 'può fare tutte e due le cose'; return l < 1 ? 'converge' : l > 1 && /√/.test(r[2]) ? 'diverge' : 'può fare tutte e due le cose'; },
 sommaq: function (e) { var r = m(e, /Σ_\{n=(\d)\}\^\{\+∞\} (.*)\?/), a = term(r[2]); for (var k = +r[1], s = 0; k < 90; k++) s += a(k, 0); return s; },
 raggioq: function (e) { return n(m(e, /ha raggio (\d+)\./)[1]); },
 psost: somma, pderiv: somma, pinteg: somma
}, 40);
/* Gamma e Stirling del disegno */
var A = require('../materie/analisi2/b19/atlante.js')._core;
K.t('Γ(1/2) = √π, Γ(6) = 120, Γ(x + 1) = x·Γ(x)', K.vic(A.gamma(0.5), Math.sqrt(Math.PI), 1e-5) && K.vic(A.gamma(6), 120, 1e-5) && K.vic(A.gamma(3.7), 2.7 * A.gamma(2.7), 1e-5));
K.fine();
