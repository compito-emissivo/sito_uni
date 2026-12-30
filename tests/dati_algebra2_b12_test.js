/* Test dei dati del Blocco 12 di Algebra 2 (isometrie): le matrici si leggono dai testi dei quesiti e si provano con la definizione (trasposta per matrice = I). */
var P = require('./dati_comune_algebra2.js').prova('b12', ['d16'], 5), t = P.t, G = P.giusta, det = P.det, mm = P.mm, tr = P.tr, dot = P.dot, vic = P.vic, geo = P.geo, auto = P.auto, id = P.id, per = P.per, Q = P.b.quesiti;
var r3 = Math.sqrt(3);
function num(s) { s = s.trim().replace(/−/g, '-'); var neg = s[0] === '-'; if (neg) s = s.slice(1); var p = s.split('/').map(function (x) { return x === '√3' ? r3 : +x; }), v = p.length > 1 ? p[0] / p[1] : p[0]; return neg ? -v : v; }
function legge(s) { var m = /(?:\((\d+)\/(\d+)\)·|(\d+)·)?\[\[(.*?)\]\]/.exec(s), k = m[1] ? m[1] / m[2] : m[3] ? +m[3] : 1; return m[4].split('], [').map(function (r) { return r.split(', ').map(function (x) { return k * num(x); }); }); }
function orto(a) { return vic(mm(tr(a), a), id(a.length)); }
function ap(a, v) { return mm(a, v.map(function (x) { return [x]; })).map(function (r) { return r[0]; }); }
function trac(a) { return a.reduce(function (s, r, i) { return s + r[i]; }, 0); }
function rifl(n) { return id(n.length).map(function (r, i) { return r.map(function (x, j) { return x - 2 * n[i] * n[j] / dot(n, n); }); }); }
function gr(x) { return Math.round(Math.acos(x) * 180 / Math.PI); }
t('Q1, Q2', G('b12-Q1') === '5' && G('b12-Q2') === 'una');
t('Q3: ortogonale solo la risposta giusta', Q['b12-Q3'].o.map(function (s) { return orto(legge(s)); }).join() === 'false,false,false,true' && P.A('b12-Q3') === 3);
t('Q4', orto(legge(Q['b12-Q4'].t)) && vic(mm(legge(Q['b12-Q4'].t), legge(G('b12-Q4'))), id(3)));
t('Q5', [1, -1, 2].map(function (k) { return orto(legge(Q['b12-Q5'].t.replace('k]]', k + ']]').replace('-1]]', '−1]]'))); }).join() === 'true,false,false' && G('b12-Q5') === '1');
t('Q6', (function () { var a = legge(Q['b12-Q6'].t); return vic(a, rifl([2, -1])) && auto(a, 1, [1, 2]) && /\(1, 2\)/.test(G('b12-Q6')); })());
t('Q7', vic(ap(legge(Q['b12-Q7'].t), [1, 0]), [0, -1]) && /90° in senso orario/.test(G('b12-Q7')));
t('Q8', (function () { var n = function (g) { g = g * Math.PI / 180; return [-Math.sin(g), Math.cos(g)]; }, a = mm(rifl(n(65)), rifl(n(25))); return gr(a[0][0]) === 80 && vic(det(a), 1); })() && /80°/.test(G('b12-Q8')));
t('Q9, Q10', gr((2 - 1) / 2) === 60 && G('b12-Q9') === '60°' && G('b12-Q10') === '−1 è un autovalore');
t('Q11, Q12', -2 + 4 === 2 && /centro \(2, 2\)/.test(G('b12-Q11')) && /senza punti fissi/.test(G('b12-Q12')));
t('Q13', vic(ap(rifl([1, -2, 2]), [9, 0, 0]), [7, 4, -4]) && G('b12-Q13') === '(7, 4, −4)');
t('scheda 16, es. 1', G('b12-S16.1') === '(ab)ᵀ = bᵀaᵀ' && (function () { var a = [[1, 2, 0], [3, -1, 4]], b = [[1, 0, 2, 5], [2, 1, 1, 0], [0, 3, -1, 2]]; return vic(tr(mm(a, b)), mm(tr(b), tr(a))); })());
(function () { var a = ['a', 'b', 'c', 'd'].map(function (l) { return legge(Q['b12-S16.2' + l].t); }), g = Math.PI / 12;
 t('scheda 16, es. 2: tutte ortogonali', a.every(orto) && a.map(function (m) { return Math.round(det(m)); }).join() === '-1,1,1,-1');
 t('… tipi, assi e angoli', vic(a[0], rifl([1, 0, 0])) && auto(a[1], 1, [0, 1, 0]) && trac(a[1]) === -1 && auto(a[2], 1, [1, 0, 0]) && gr((trac(a[2]) - 1) / 2) === 30 && a[2][2][1] > 0 && vic(a[3], rifl([0, -Math.sin(g), Math.cos(g)])) && auto(a[3], 1, [0, Math.cos(g), Math.sin(g)]));
 t('… risposte', /piano x = 0/.test(G('b12-S16.2a')) && /180° attorno all'asse y/.test(G('b12-S16.2b')) && /30° attorno all'asse x/.test(G('b12-S16.2c')) && /cos 15°/.test(G('b12-S16.2d'))); })();
(function () { var c = [[1, 1, 1], [0, -1, 1], [-2, 1, 1]].map(function (v) { var n = Math.sqrt(dot(v, v)); return v.map(function (x) { return x / n; }); }), a = tr(c), T = trac(a); t('scheda 16, es. 3', orto(a) && vic(det(a), -1) && geo(a, -1) === 1 && geo(a, 1) === 0 && Math.abs(T - 0.278) < 1e-3 && Math.abs((T + 1) / 2 - 0.639) < 1e-3 && /solo l'autovalore reale −1/.test(G('b12-S16.3'))); })();
t('scheda 16, es. 4', (function () { var h = Math.SQRT1_2, f = function (s) { return tr([[h, h, 0], [0, 0, 1], [s * h, -s * h, 0]]); }; return orto(f(1)) && orto(f(-1)) && vic(det(f(1)), 1) && vic(det(f(-1)), -1); })() && G('b12-S16.4') === 'due');
(function () { var a = legge(Q['b12-S16.5a'].t); t('scheda 16, es. 5', orto(a) && vic(det(a), 1) && auto(a, 1, [3, -1, -1]) && vic((trac(a) - 1) / 2, 7 / 18) && gr(7 / 18) === 67 && /\(3, −1, −1\)/.test(G('b12-S16.5a')) && G('b12-S16.5b') === '7/18'); })();
(function () { var pt = [[1, 0, 0], [-1, 2, 0], [2, 1, -2]], a = legge(G('ex-C-20260610-2a')), b = [2 / 3, 2 / 3, 2 / 3], T = function (v) { return ap(a, v).map(function (x, i) { return x + b[i]; }); }; t('10/06/2026 es. 2', pt.every(function (p) { return p[0] + p[1] + p[2] === 1 && vic(T(p), p); }) && vic(a, rifl([1, 1, 1])) && vic(T(T([4, -1, 7])), [4, -1, 7]) && /b = \(2\/3, 2\/3, 2\/3\)/.test(G('ex-C-20260610-2a')) && vic(T([1, 1, -1]), [1, 1, -1]) && geo(a, 1) === 2 && auto(a, -1, [1, 1, 1]) && /^quelle contenute nel piano e/.test(G('ex-C-20260610-2b')));
 var d = tr([[1, 1, 1], [1, -1, 0], [1, 1, -2]].map(function (v) { var n = Math.sqrt(dot(v, v)); return v.map(function (x) { return x / n; }); })); t('21/07/2026 es. 2: l’esempio del prof funziona', orto(d) && [[0, 0, 0], [0, 1, 0], [0, 0, 1], [0, 3, -2]].every(function (v) { var w = ap(d, v); return Math.abs(w[0] + 1 + w[1] + w[2] - 1) < 1e-9; }) && /^quando la prima colonna di a è \(1, 1, 1\)\/√3/.test(G('ex-C-20260721-2'))); })();
(function () { var a = legge(Q['ex-C-20260914-2a'].t); t('14/09/2026 es. 2', orto(a) && vic(det(a), 1) && auto(a, 1, [1, 5, 1]) && vic(mm(rifl([1, 0, -1]), rifl([2, -1, 3])), a) && /\(1, 5, 1\)/.test(G('ex-C-20260914-2a')) && G('ex-C-20260914-2b') === 'b₁ + 5b₂ + b₃ = 0' && /^prima il piano 2x − y \+ 3z = 0, poi il piano x − z = 0/.test(G('ex-C-20260914-2c')));
 t('… l’immagine di T − Id è il piano perpendicolare all’asse', [0, 1, 2].every(function (j) { return Math.abs(dot(tr(P.meno(a, 1))[j], [1, 5, 1])) < 1e-9; }) && P.rk(P.meno(a, 1)) === 2); })();
P.fine();
