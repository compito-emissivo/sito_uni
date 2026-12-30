/* Test dei laboratori del Blocco 14 (integrali impropri): convergenza decisa dagli esponenti misurati, valori con quadratura dopo x = e^s. */
var K = require('./conti_analisi2.js'), m = K.m, n = K.num;
/* esponente p di f ~ x^p vicino a x0 (0 o +∞) */
function espo(f, x) { return Math.log(Math.abs(f(x * 1.5) / f(x))) / Math.log(1.5); }
K.corri(14, {
 campione: function (e) { var r = m(e, /integrale di (.*) da (.*) a (.*):/), f = K.fz(r[1]), c;
  if (/log/.test(r[1])) { var g = function (s) { return f(Math.exp(s)) * Math.exp(s); }; c = r[3] === '+∞' ? espo(g, 300) < -1.02 : espo(function (s) { return g(-s); }, 300) < -1.02; } // con x = e^s resta una potenza di s
  else c = (r[2] !== '0' || espo(f, 1e-6) > -0.98) && (r[3] !== '+∞' || espo(f, 1e6) < -1.02); return c ? 'converge' : 'diverge a +∞'; },
 valore: function (e) { var r = m(e, /integrale di (.*) da (.*) a (.*)\?/), f = K.fz(r[1]), g = function (s) { return f(Math.exp(s)) * Math.exp(s); }; return K.quad(function (s) { return g(s) || 0; }, r[2] === '0' ? -200 : Math.log(n(r[2])), r[3] === '+∞' ? 200 : Math.log(n(r[3])), 20000); },
 assoluta: function (e) { var r = m(e, /integrale di (\|?)sen x\|?\/(.*) da/), a = -espo(K.fz('1/' + r[2]), 1e4); if (a > 1.02) return 'converge assolutamente'; // archi: area ~ 2/(kπ)^a
  var A = 0, S = 0, B = 0; for (var k = 1; k <= 4000; k++) { var z = K.quad(function (x) { return Math.sin(x) / Math.pow(x, a); }, k * Math.PI, (k + 1) * Math.PI, 4); A += Math.abs(z); S += z; if (k === 1000) B = [A, S]; } if (!(A - B[0] > 0.5 && Math.abs(S - B[1]) < 0.1)) throw new Error('archi ' + [A - B[0], S - B[1]]); return r[1] ? 'diverge a +∞' : 'converge, ma non assolutamente'; },
 espo: function (e) { var r = m(e, /^(A \+∞|Vicino a 0), (.*) si comporta/); return Math.round(-espo(K.fz(r[2]), r[1] === 'A +∞' ? 1e6 : 1e-6) * 100) / 100; },
 soglia: function (e) { var r = m(e, /integrale di (.*) da (.*) a (.*) converge/), A = [1, 2, 3, 0.3, 0.7, 0.95, 1.05, 1.3, 1.7, 1.95, 2.05, 2.5, 2.95, 3.05, 3.6, 4.5];
  var C = A.map(function (a) { var f = K.fz(r[1], 'x', { 'α': a }); function g(s) { return f(Math.exp(s)) * Math.exp(s); } function va(p, k) { return Math.abs(p + 1) < 0.02 ? espo(function (s) { return g(k * s); }, 100) < -1.02 : k * (p + 1) < 0; } return (r[2] !== '0' || va(espo(f, 1e-3), -1)) && (r[3] !== '+∞' || va(espo(f, 1e40), 1)); });
  return function (o) { return A.every(function (a, i) { var v = o === 'per ogni α' ? true : /nessun|mai/.test(o) ? false : o.split(' e ').every(function (z) { var q = z.match(/(\S+) < α < (\S+)/); if (q) return a > n(q[1]) && a < n(q[2]); q = z.match(/α ([<>≤≥]) (.+)/); if (!q) throw new Error('opzione ' + o); return { '<': a < n(q[2]), '>': a > n(q[2]), '≤': a <= n(q[2]), '≥': a >= n(q[2]) }[q[1]]; }); return v === C[i]; }); }; },
 conclude: function (e) { var r = m(e, /f\/g → (\S+) a \+∞ e l'integrale di g da 1 a \+∞ (converge|diverge)/), possibili = {}; // coppie di potenze compatibili con le ipotesi
  [0.5, 0.8, 1.2, 1.5, 2, 3].forEach(function (a) { [0.5, 0.8, 1.2, 1.5, 2, 3].forEach(function (b) { var lim = a > b ? '0' : a < b ? '+∞' : 'num'; if ((b > 1) === (r[2] === 'converge') && (lim === r[1] || lim === 'num' && !/^(0|\+∞)$/.test(r[1]))) possibili[a > 1 ? 'converge' : 'diverge a +∞'] = 1; }); }); var P = Object.keys(possibili); return P.length === 2 ? 'può fare tutte e due le cose' : P[0]; },
 quantik: function (e) { var r = m(e, /al più (.*)\. Qual è .* minore di (.*)\?/), f = K.fz(r[1], 'k'), k = 1; while (!(f(k) < n(r[2]) * (1 - 1e-12))) k++; return k; },
 stima: function (e) { var r = m(e, /k = (\d+), .* resto di Σ (.*) secondo/), f = K.fz(r[2], 'n'); return K.quad(function (s) { return f(Math.exp(s)) * Math.exp(s); }, Math.log(+r[1]), 60, 8000); },
 criterio: function (e) { var f = K.fz(m(e, /serie di (.*), da n/)[1], 'n'), g = function (k) { return f(Math.pow(2, k)) * Math.pow(2, k); }, a = g(200), b = g(400); return !(b > 0) || Math.log(b / a) / Math.LN2 < -1.02 ? 'converge' : 'diverge a +∞'; } // condensazione
});
K.fine();
