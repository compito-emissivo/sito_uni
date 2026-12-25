/* Aiuto per i test di algebra (non è un test): vettori e matrici in virgola mobile, rango con i minori, lettore di formule con √ e lettore dei nomi delle trasformazioni.
 * Serve a rifare i conti senza AlgCore e senza AlgMappe. */
'use strict';
var CS = require('./conti_scritti.js');
function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); } function uno(a) { return a[ri(0, a.length - 1)]; } function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-9) * (1 + Math.abs(a) + Math.abs(b)); } function vicV(a, b, e) { return a.length === b.length && a.every(function (x, i) { return vic(x, b[i], e); }); }
function per(A, v) { return A.map(function (r) { return r.reduce(function (s, x, j) { return s + x * v[j]; }, 0); }); } function lun(v) { return Math.sqrt(v.reduce(function (s, x) { return s + x * x; }, 0)); } function sca(a, b) { return a.reduce(function (s, x, i) { return s + x * b[i]; }, 0); }
function vet(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function tutti(k, f) { for (var i = 0; i < k; i++) { var r = f(i); if (r !== true) return r; } return true; }
/* determinante con lo sviluppo e rango con i minori, in virgola mobile */
function det(M) { return M.length === 1 ? M[0][0] : M[0].reduce(function (s, x, j) { return s + (j % 2 ? -1 : 1) * x * det(M.slice(1).map(function (r) { return r.filter(function (y, k) { return k !== j; }); })); }, 0); }
function scelte(n, k) { if (!k) return [[]]; if (n < k) return []; return scelte(n - 1, k).concat(scelte(n - 1, k - 1).map(function (s) { return s.concat([n - 1]); })); }
function rango(M) { var k, g = 0; M.forEach(function (r) { r.forEach(function (x) { g = Math.max(g, Math.abs(x)); }); }); if (g < 1e-12) return 0; for (k = Math.min(M.length, M[0].length); k > 0; k--) if (scelte(M.length, k).some(function (R) { return scelte(M[0].length, k).some(function (Q) { return Math.abs(det(R.map(function (i) { return Q.map(function (j) { return M[i][j] / g; }); }))) > 1e-9; }); })) return k; return 0; }
function trasp(M) { return M[0].map(function (x, j) { return M.map(function (r) { return r[j]; }); }); }

/* ---- lettore di formule per il controllo: numeri, √, frazioni, prodotti anche sottintesi, x y z t */
function val(s, N) {
 s = s.replace(/−/g, '-').replace(/\s+/g, ''); var i = 0; N = N || {};
 function somma() { var g = 1, v; if (/[+-]/.test(s[i])) g = s[i++] === '-' ? -1 : 1; v = g * prod(); while (i < s.length && /[+-]/.test(s[i])) { g = s[i++] === '-' ? -1 : 1; v += g * prod(); } return v; }
 function prod() { var v = atomo(); while (i < s.length && /[·*/(√\da-z]/.test(s[i])) { if (s[i] === '/') { i++; v /= atomo(); } else { if (/[·*]/.test(s[i])) i++; v *= atomo(); } } return v; }
 function atomo() { var q, v; if (s[i] === '-') { i++; return -atomo(); } if (s[i] === '(') { i++; v = somma(); if (s[i++] !== ')') throw new Error('parentesi in ' + s); return v; } if (s[i] === '√') { i++; return Math.sqrt(atomo()); } if (/[a-z]/.test(s[i])) { if (!(s[i] in N)) throw new Error('lettera ' + s[i] + ' in ' + s); return N[s[i++]]; } q = /^\d+(,\d+)?/.exec(s.slice(i)); if (!q) throw new Error('non capisco ' + s + ' al posto ' + i); i += q[0].length; return parseFloat(q[0].replace(',', '.')); }
 var r = somma(); if (i !== s.length) throw new Error('resta ' + s.slice(i) + ' in ' + s); return r;
}
function vettore(s, N) { return CS.spezza(s.trim().replace(/^\(/, '').replace(/\)$/, '')).map(function (x) { return val(x, N); }); }

/* ---- nomi delle trasformazioni ritradotti in matrici */
function giro(g) { var a = g * Math.PI / 180; return [[Math.cos(a), -Math.sin(a)], [Math.sin(a), Math.cos(a)]]; } function mm(A, B) { return A.map(function (r) { return trasp(B).map(function (c) { return sca(r, c); }); }); } function sca2(A, k) { return A.map(function (r) { return r.map(function (x) { return x * k; }); }); }
/* "asse x", "bisettrice y = x", "retta y = (1/2)x", "retta generata da (1, 1, 1)", "piano xy", "piano x + y + z = 0" → vettore direzione (o normale) */
function direzione(s, n) {
 var q; if (q = /asse ([xyz])/.exec(s)) return [0, 1, 2].slice(0, n).map(function (i) { return 'xyz'[i] === q[1] ? 1 : 0; }); if (q = /generata da (\(.*\))/.exec(s)) return vettore(q[1]); if (q = /piano ([xyz])([xyz])$/.exec(s)) return [0, 1, 2].map(function (i) { return 'xyz'[i] !== q[1] && 'xyz'[i] !== q[2] ? 1 : 0; });
 q = /(?:retta|bisettrice|piano) ([^a-wA-W]*[xyz(][^=]*) = (.+)$/.exec(s.replace(/schiaccia (il piano|lo spazio) /, '')); if (!q) throw new Error('non capisco ' + s); function L(N) { return val(q[1], N) - val(q[2], N); } var c = L({ x: 0, y: 0, z: 0 }), k = [L({ x: 1, y: 0, z: 0 }) - c, L({ x: 0, y: 1, z: 0 }) - c, L({ x: 0, y: 0, z: 1 }) - c]; if (Math.abs(c) > 1e-9) throw new Error('non passa per 0: ' + s); return n === 2 ? [-k[1], k[0]] : k;
}
function proiez(d) { var q = sca(d, d); return d.map(function (x) { return d.map(function (y) { return x * y / q; }); }); } function I(n) { return [0, 1, 2].slice(0, n).map(function (i) { return [0, 1, 2].slice(0, n).map(function (j) { return +(i === j); }); }); } function comb(A, a, B, b) { return A.map(function (r, i) { return r.map(function (x, j) { return a * x + b * B[i][j]; }); }); }
function intorno(d, g) { var l = lun(d), u = d.map(function (x) { return x / l; }), a = g * Math.PI / 180, K = [[0, -u[2], u[1]], [u[2], 0, -u[0]], [-u[1], u[0], 0]]; return comb(comb(I(3), Math.cos(a), proiez(u), 1 - Math.cos(a)), 1, K, Math.sin(a)); }
function gradi(s) { return /≈ ([\d,]+)°/.test(s) ? parseFloat(/≈ ([\d,]+)°/.exec(s)[1].replace(',', '.')) : parseFloat(/(\d+)°/.exec(s)[1]); }
/* tutte le matrici che il nome può descrivere (nello spazio il verso della rotazione non è scritto nel nome) */
function daNome(s, n) {
 var q, k = 1, B, S = 1; if (s === 'trasformazione nulla') return [sca2(I(n), 0)]; if (s === 'identità') return [I(n)]; if (q = /, poi tutto moltiplicato per (.+)$/.exec(s)) { k = val(q[1]); s = s.slice(0, q.index); } if (q = /(?: seguita da una dilatazione| e omotetia) di fattore (≈ )?(.+)$/.exec(s)) { k = val(q[2]); s = s.slice(0, q.index); }
 if (s === 'simmetria rispetto all’origine') return [sca2(I(n), -k)]; if (q = /^omotetia di fattore (.+)$/.exec(s)) return [sca2(I(n), val(q[1]))]; if (q = /^dilatazione (orizz|vert)\w+ di fattore (.+)$/.exec(s)) { B = I(2); B[q[1] === 'orizz' ? 0 : 1][q[1] === 'orizz' ? 0 : 1] = val(q[2]); return [B]; }
 if (/^moltiplica /.test(s)) { B = I(n); s.replace(/([xyz]) per (.+?)(?=, [xyz] per| e [xyz] per|$)/g, function (_, c, v) { B['xyz'.indexOf(c)]['xyz'.indexOf(c)] = val(v); return ''; }); return [B]; }
 if (q = /^proiezione ortogonale (.+) seguita dalla rotazione di (.+)$/.exec(s)) return [mm(giro(gradi(q[2]) * (/antiorario/.test(q[2]) ? 1 : -1)), proiez(direzione(q[1], 2)))];
 if (q = /^rotazione di (.+)$/.exec(s)) { if (n === 2) { S = / in senso orario/.test(s) ? -1 : 1; return [sca2(giro(S * gradi(s)), k)]; } B = direzione(s.replace(/ e riflessione.*$/, ''), 3); var P = / e riflessione rispetto al piano perpendicolare/.test(s); return [1, -1].map(function (v) { var R = intorno(B, v * gradi(s)); return P ? comb(R, 1, proiez(B), -2) : R; }); }
 if (/^riflessione rispetto /.test(s)) { B = proiez(direzione(s, n)); return [sca2(n === 2 ? comb(B, 2, I(2), -1) : comb(I(3), 1, B, -2), k)]; } if (/^proiezione ortogonale /.test(s)) { B = proiez(direzione(s, n)); return [sca2(/ piano /.test(s) ? comb(I(3), 1, B, -1) : B, k)]; } return null;
}
/* ---- sottospazi scritti a parole: "la retta y = 2x", "il piano xy", "solo l’origine", "tutto R³", "il sottospazio generato da (…) e (…)": descrive proprio ⟨V⟩? */
function rg(V) { return V.length ? rango(V) : 0; } function stesso(A, D) { return rg(A) === rg(D) && rg(A.concat(D)) === rg(A); }
function descrive(s, V, n) {
 var r = rg(V), G, d; s = s.trim(); if (/^(solo l’origine|\{0\}|l’origine)$/.test(s)) return r === 0; if (s === 'tutto R' + '⁰¹²³⁴⁵⁶'[n]) return r === n; if (r === 0 || r === n) return false; if (n > 3) { G = s.match(/\([^()]*\)/g).map(function (x) { return vettore(x); }); return G.length === r && stesso(G, V); }
 d = direzione(s, n); if (lun(d) < 1e-9) return false; return n === 3 && /piano/.test(s) ? r === 2 && V.every(function (v) { return vic(sca(d, v), 0); }) : r === 1 && stesso([d], V);
}
/* "v₁ − 2v₃ + (1/2)v₄" → [1, 0, −2, 1/2]; null se resta qualcosa che non si capisce */
function coefficienti(s, k) { var R = [], i; for (i = 0; i < k; i++) R.push(0); s = s.replace(/([+−]?)\s*(\([−\d/]+\)|\d*)[a-z]([₁-₉])/g, function (_, g, x, i) { R['₀₁₂₃₄₅₆₇₈₉'.indexOf(i) - 1] += (g === '−' ? -1 : 1) * (x ? val(x) : 1); return ''; }); return s.replace(/\s|^0$/g, '') ? null : R; }
function vicM(A, B, e) { return A.length === B.length && A.every(function (r, i) { return vicV(r, B[i], e); }); }
module.exports = { rg: rg, stesso: stesso, descrive: descrive, coefficienti: coefficienti, ri: ri, uno: uno, vic: vic, vicV: vicV, vicM: vicM, per: per, lun: lun, sca: sca, vet: vet, tutti: tutti, det: det, scelte: scelte, rango: rango, trasp: trasp, val: val, vettore: vettore, giro: giro, mm: mm, sca2: sca2, direzione: direzione, proiez: proiez, I: I, comb: comb, intorno: intorno, gradi: gradi, daNome: daNome };
