/* Fisica · strumenti numerici comuni a tutti i blocchi (FisNum).
 * - rk4: integrazione di un sistema di equazioni differenziali y' = f(t, y) (Runge–Kutta del 4° ordine, passo fisso);
 * - simpson: integrale definito; zero: zero di una funzione per bisezione; minimo: minimo su un intervallo (sezione aurea);
 * - numero: lettura di un numero scritto a mano (virgola o punto, 1,2e3, 1,2·10^3, 1.2×10^-3, frazioni a/b);
 * - fmt / sig: scrittura all'italiana con un numero fissato di cifre significative;
 * - vicino: confronto con tolleranza relativa (le risposte numeriche si accettano entro l'1 %, salvo indicazione diversa).
 * Servono ai laboratori (b<N>/atlante.js) e ai test, che però ricontrollano i risultati con calcoli scritti a parte. */
(function (g) {
'use strict';

function rk4(f, y0, t0, t1, n) {
 var h = (t1 - t0) / n, t = t0, y = y0.slice(), T = [t], Y = [y.slice()];
 function add(a, b, s) { return a.map(function (x, i) { return x + s * b[i]; }); }
 for (var i = 0; i < n; i++) {
  var k1 = f(t, y), k2 = f(t + h / 2, add(y, k1, h / 2)), k3 = f(t + h / 2, add(y, k2, h / 2)), k4 = f(t + h, add(y, k3, h));
  y = y.map(function (x, j) { return x + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); });
  t = t0 + (i + 1) * h; T.push(t); Y.push(y.slice());
 }
 return { t: T, y: Y };
}
/* integra finché cond(t, y) diventa vera (evento), poi affina l'istante con bisezione sul passo */
function rk4Evento(f, y0, t0, h, cond, tmax) {
 var t = t0, y = y0.slice();
 function passo(t, y, h) {
  function add(a, b, s) { return a.map(function (x, i) { return x + s * b[i]; }); }
  var k1 = f(t, y), k2 = f(t + h / 2, add(y, k1, h / 2)), k3 = f(t + h / 2, add(y, k2, h / 2)), k4 = f(t + h, add(y, k3, h));
  return y.map(function (x, j) { return x + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); });
 }
 while (t < tmax) {
  var y2 = passo(t, y, h);
  if (cond(t + h, y2)) {
   var a = 0, b = h;
   for (var k = 0; k < 60; k++) { var m = (a + b) / 2; if (cond(t + m, passo(t, y, m))) b = m; else a = m; }
   return { t: t + b, y: passo(t, y, b) };
  }
  t += h; y = y2;
 }
 return null;
}
function simpson(f, a, b, n) {
 n = n || 2000; if (n % 2) n++;
 var h = (b - a) / n, s = f(a) + f(b);
 for (var i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
 return s * h / 3;
}
function zero(f, a, b, tol) {
 var fa = f(a), fb = f(b); tol = tol || 1e-13;
 if (fa === 0) return a; if (fb === 0) return b;
 if (fa * fb > 0) return NaN;
 for (var i = 0; i < 200 && Math.abs(b - a) > tol * Math.max(1, Math.abs(a)); i++) {
  var m = (a + b) / 2, fm = f(m);
  if (fm === 0) return m;
  if (fa * fm < 0) { b = m; fb = fm; } else { a = m; fa = fm; }
 }
 return (a + b) / 2;
}
function minimo(f, a, b) {
 var r = (Math.sqrt(5) - 1) / 2, c = b - r * (b - a), d = a + r * (b - a);
 for (var i = 0; i < 200; i++) { if (f(c) < f(d)) b = d; else a = c; c = b - r * (b - a); d = a + r * (b - a); }
 return (a + b) / 2;
}
function vicino(x, y, rel) {
 rel = rel === undefined ? 0.01 : rel;
 if (!isFinite(x) || !isFinite(y)) return false;
 if (y === 0) return Math.abs(x) <= 1e-9;
 return Math.abs(x - y) <= rel * Math.abs(y);
}
/* lettura di un numero scritto dallo studente */
function numero(txt) {
 if (txt === null || txt === undefined) return null;
 var s = String(txt).trim().replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/[×·*]10\^?\(?([+-]?\d+)\)?/g, 'e$1').replace(/x10\^?\(?([+-]?\d+)\)?/gi, 'e$1');
 if (!s) return null;
 var frac = s.match(/^([+-]?\d+(?:[.,]\d+)?)\/(\d+(?:[.,]\d+)?)$/);
 if (frac) { var p = parseFloat(frac[1].replace(',', '.')), q = parseFloat(frac[2].replace(',', '.')); return q ? p / q : null; }
 if (/^\d{1,3}(\.\d{3})+,\d+$/.test(s)) s = s.replace(/\./g, '');        // 1.234,5
 s = s.replace(',', '.');
 if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return null;
 var v = parseFloat(s); return isFinite(v) ? v : null;
}
/* cifre significative; le metà esatte vanno in su come sulla carta, anche con il meno davanti: 9,81·sin 30° = 4,905 → 4,91, che per il computer sarebbe 4,90499999… */
function sig(x, n) { if (!isFinite(x) || x === 0) return x; var a = Math.abs(x), f = Math.pow(10, n - 1 - Math.floor(Math.log10(a))), r = Math.round(a * f * (1 + 1e-12)) / f; return x < 0 ? -r : r; }
function fmt(x, n) {
 if (x === null || x === undefined || isNaN(x)) return '—';
 if (!isFinite(x)) return x > 0 ? '∞' : '−∞';
 n = n || 3; if (x === 0) return '0';
 var a = Math.abs(x), e = Math.floor(Math.log10(a)), s;
 if (e >= 6 || e <= -4) { var m = sig(x, n) / Math.pow(10, e); if (Math.abs(m) >= 10) { m /= 10; e++; } s = m.toFixed(Math.max(0, n - 1)).replace(/\.?0+$/, '') + '·10^' + e; s = s.replace(/\^(-?\d+)/, function (_, k) { return sup(k); }); }
 else { var dec = Math.max(0, n - 1 - e); s = sig(x, n).toFixed(dec); if (dec > 0 && s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, ''); }
 return s.replace('.', ',').replace('-', '−');
}
function sup(k) { var m = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }; return String(k).split('').map(function (c) { return m[c] || c; }).join(''); }
/* numero di cifre significative di un numero scritto come testo (regole degli appunti p. 4) */
function cifreSig(txt) {
 var s = String(txt).replace(/\s/g, '').replace(',', '.').replace(/[·×]10\^?.*$/, '').replace(/e[+-]?\d+$/i, '').replace(/^[+-]/, '');
 var dec = s.indexOf('.') >= 0, d = s.replace('.', '').replace(/^0+/, '');
 if (!dec) d = d.replace(/0+$/, '') || d; // senza virgola gli zeri finali sono ambigui: qui non si contano
 return d.length;
}
var G = 9.81;
var FisNum = { rk4: rk4, rk4Evento: rk4Evento, simpson: simpson, zero: zero, minimo: minimo, vicino: vicino, numero: numero, sig: sig, fmt: fmt, sup: sup, cifreSig: cifreSig, G: G };
g.FisNum = FisNum;
if (typeof module !== 'undefined') module.exports = FisNum;
})(typeof window !== 'undefined' ? window : globalThis);
