/* Blocco 12 di Materiali strutturali. Raggi con distanze fra sfere, tensioni di tempra integrando lo spessore, compositi simulati a strisce, fibra corta integrando l'equilibrio a passi, barre contate una per una: nessuna funzione del sito. */
var M = require('./materiali_comune.js')(12, { unita: 11 }), v = M.voce;
function vic(a, b, t) { return Math.abs(a - b) <= t * Math.abs(b); }
function cerca(fn, y, a, b) { var su = fn(b) > fn(a), i, c; for (i = 0; i < 100; i++) { c = (a + b) / 2; if ((fn(c) < y) === su) a = c; else b = c; } return (a + b) / 2; }
/* composito a strisce: 1000 strisce, k di fibra. Parallelo: impongo ε e sommo le forze. Serie: impongo σ e sommo gli allungamenti */
function strisce(Ef, Em, pc, serie) { var i, s = 0, n = 1000, k = Math.round(pc * 10); for (i = 0; i < n; i++) { var E = i < k ? Ef : Em; s += serie ? 1 / E / n : E / n; } return serie ? 1 / s : s; }
function parte(Ef, Em, pc) { var i, f = 0, t = 0, k = Math.round(pc * 10); for (i = 0; i < 1000; i++) { var F = i < k ? Ef : Em; t += F; if (i < k) f += F; } return f / t; }
/* rottura: allungo piano piano finché la fibra supera il suo limite */
function rompi(Ef, Rf, Em, pc) { var e = cerca(function (x) { return 1000 * Ef * x; }, Rf, 0, 1); return { e: e, s: 1000 * strisce(Ef, Em, pc) * e }; }
/* fibra corta: dσ/dx = 2τ/r dalle estremità, con il tetto della rottura */
function fibra(l, r, tau, R) { var n = 20000, h = l / n, i, a = 0, m = 0, S = []; for (i = 0; i <= n; i++) { var x = Math.min(i, n - i) * h, s = Math.min(R, 2 * tau / r * x); S.push(s); if (s > m) m = s; } for (i = 0; i < n; i++) a += (S[i] + S[i + 1]) / 2 * h; return { max: m, media: a / l }; }
function critica(r, tau, R) { return cerca(function (l) { return 2 * tau / r * l / 2; }, R, 0, 1000 * r * R / tau); }
/* rapporti critici: il catione tocca gli anioni quando la distanza dal centro del poliedro a un vertice, con spigolo 2, è 1 + r */
function dist(P) { var i, j, m = 1e9, c = [0, 0, 0]; P.forEach(function (p) { for (i = 0; i < 3; i++) c[i] += p[i] / P.length; }); for (i = 0; i < P.length; i++) for (j = 0; j < i; j++) m = Math.min(m, Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1], P[i][2] - P[j][2])); return 2 * Math.hypot(P[0][0] - c[0], P[0][1] - c[1], P[0][2] - c[2]) / m - 1; }
var q3 = Math.sqrt(3) / 2, TRI = dist([[1, 0, 0], [-0.5, q3, 0], [-0.5, -q3, 0]]), TET = dist([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]), OTT = dist([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]), CUB = dist([[1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1], [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]]);
M.t('rapporti critici', vic(TRI, 0.155, 0.003) && vic(TET, 0.225, 0.003) && vic(OTT, 0.414, 0.001) && vic(CUB, 0.732, 0.001), [TRI, TET, OTT, CUB].join());
function nv(x) { return x < TRI ? 2 : x < TET ? 3 : x < OTT ? 4 : x < CUB ? 6 : 8; }

v('P1', 100 * (1 - 1 / Math.pow(Math.E, 1.7 * 1.7 / 4)), 0.01); v('P2', nv(0.102 / 0.181)); v('P3', OTT, 0.002); v('P4', 380 - 380 * 0.19 + 380 * 0.009, 0.002); v('P5', 400 / Math.exp(0.4), 0.002);
v('P6', cerca(function (Q) { return Math.exp(Q * 1000 / 8.314 * (1 / 823 - 1 / 1023)); }, 1e5, 1, 2000), 0.002); v('P7', cerca(function (F) { return F - 100; }, 50, 0, 1000)); v('P8', Math.sqrt(30 * 5700 * 5700), 0.002); v('P9', 0.5);
var Em = 2.8, Ef = 72.4, X = rompi(Ef, 1000, Em, 30); v('P10', strisce(Ef, Em, 30), 0.002); v('P11', 100 * parte(Ef, Em, 30), 0.005); v('P12', cerca(function (x) { return 72.5 * x / (72.5 * x + 3 * (1 - x)); }, 0.94, 0, 1), 0.01); v('P13', X.s, 0.002); v('P14', strisce(Ef, Em, 30, 1), 0.01);
v('P15', 100 * cerca(function (x) { return 2000 * x + 10000 * 0.005 * (1 - x); }, 100, 0, 1), 0.02); v('P16', critica(0.005, 30, 3000), 0.001); v('P17', 100 * fibra(5, 0.005, 30, 3000).media / 3000, 0.002); v('P18', 7);
function barre(q, n, d) { var k = 0; while (90000 + (n - 1) * k * Math.PI * d * d / 4 < 90000 * (1 + q)) k++; return k; } v('P19', barre(0.1, 7, 20));
v('ex-22giu-2a', strisce(73, 3, 20)); var G = rompi(73, 1300, 3, 20); v('ex-22giu-2b', G.s, 0.002); v('ex-22giu-2c', 100 * G.e, 0.002); M.t('giugno 2022: 91 kN e matrice ancora sana', Math.round(G.s * 0.3) === 91 && 3000 * G.e < 76);
var LE = strisce(220, 4, 35), le = 67000 / (250 * 5) / LE / 1000; v('ex-25est-1b', 100 * le, 0.006); v('ex-25est-1c', 300 * le, 0.01); v('ex-25est-1d', 67 * parte(220, 4, 35), 0.002); M.t('lamina 2025: E1 = 79,6 ed E2 = 6,09', vic(LE, 79.6, 1e-6) && vic(strisce(220, 4, 35, 1), 6.09, 0.002)); M.t('lamina 2025: venti volte sotto il limite', Math.round(3000 / 220000 / le) === 20);
v('ex-21cov-q', rompi(80, 1100, 2.9, 25).s, 0.002);
M.t('le sviste del libro', vic(72.4 / 2.8, 25.86, 0.001) && vic(0.3 / (0.3 + 0.7 / 28.6), 0.924, 0.001) && vic(0.3 / 72.4 + 0.7 / 2.8, 0.2541, 0.001) && vic(1 / 0.2624, 3.8, 0.004));
M.scritto('m13-2', '= 23,68', strisce(Ef, Em, 30)); M.scritto('m13-2', '1/0,2541 = 3,935', strisce(Ef, Em, 30, 1), 0.002); M.scritto('m13-3', '17000 · 0,017808 = 302,7', G.s, 0.001);
/* idratazione: conto gli atomi */
function somma(A) { var o = { Ca: 0, Si: 0, H: 0, O: 0 }; A.forEach(function (q) { for (var k in q[1]) o[k] += q[0] * q[1][k]; }); return JSON.stringify(o); }
var H2O = { H: 2, O: 1 }, CH = { Ca: 1, O: 2, H: 2 }, CSH = { Ca: 3, Si: 2, O: 10, H: 6 }, C3S = { Ca: 3, Si: 1, O: 5 }, C2S = { Ca: 2, Si: 1, O: 4 };
M.t('reazioni bilanciate', somma([[2, C3S], [6, H2O]]) === somma([[1, CSH], [3, CH]]) && somma([[2, C2S], [4, H2O]]) === somma([[1, CSH], [1, CH]]));

function F(id, d, k) { return M.numeri(M.formula(id, d).split(' ; ')[k || 0])[0]; }
M.t('formula raggi', F('ce-raggi', {}, 1) === 6 && F('ce-raggi', { r: 0.17 }, 1) === 8 && F('ce-raggi', { r: 0.03 }, 1) === 3, M.formula('ce-raggi'));
M.t('formula moduli', vic(F('co-moduli', { f: 220, m: 4, v: 35 }), 79.6, 1e-4) && vic(F('co-moduli', { f: 220, m: 4, v: 35 }, 1), 6.09, 0.002)); M.t('formula rottura', vic(F('co-rottura', { f: 80, s: 1100, m: 2.9, t: 55, v: 25 }), 305, 0.002));
[0.2, 0.5, 1.2, 4].forEach(function (l) { M.t('formula fibre corte, l = ' + l, vic(F('co-corte', { l: l }), 100 * fibra(l, 0.005, 30, 3000).media / 3000, 0.004), M.formula('co-corte', { l: l })); });
M.t('formula area ideale', F('ca-omogeneo', {}, 1) === 99000 || /99.?000/.test(M.formula('ca-omogeneo')), M.formula('ca-omogeneo'));

/* laboratori */
var A = globalThis.AtlasMatB12._core.LAB, P0 = globalThis.AnBanco; function val(id, p, k) { var l = A.filter(function (x) { return x.id === id; })[0]; return l.valori(P0.partenza(l, p)).filter(function (r) { return r[0] === k; })[0][1]; }
function N(s) { return M.numeri(s)[0]; }
M.t('raggi: il giallo comincia al valore critico', /instabile/.test(val('raggi', { r: 0.41 }, 'nel posto a sei')) && /stabile/.test(val('raggi', { r: 0.42 }, 'nel posto a sei')) && [0.12, 0.2, 0.3, 0.5, 0.9].every(function (r) { return N(val('raggi', { r: r }, 'vicini')) === nv(r); }));
var S = 0, i; for (i = 0; i < 2000; i++) { var z = -1 + (i + 0.5) / 1000; S += 0.5 - 1.5 * z * z; } M.t('tempra: la somma delle forze è zero', Math.abs(S / 2000) < 1e-6 && N(val('tempra', { C: 100, F: 0 }, 'cuore')) === 50); M.t('tempra: rompe appena sopra la somma', val('tempra', { C: 100, F: 150 }, 'esito') === 'intera' && val('tempra', { C: 100, F: 155 }, 'esito') === 'rotta' && val('tempra', { C: 0, F: 55 }, 'esito') === 'rotta');
M.t('calcestruzzo: i tre valori del libro', vic(N(val('calcestruzzo', { a: 0.4 }, 'rispetto a 0,40')), 100, 0.01) && vic(N(val('calcestruzzo', { a: 0.5 }, 'rispetto a 0,40')), 85, 0.02) && vic(N(val('calcestruzzo', { a: 0.7 }, 'rispetto a 0,40')), 60, 0.02)); M.t('calcestruzzo: a 28 giorni i due valori coincidono', val('calcestruzzo', { g: 28 }, 'resistenza oggi') === val('calcestruzzo', { g: 28 }, 'a 28 giorni'));
M.t('vetro: 10⁷ a 750 °C', vic(parseFloat(val('vetro', { T: 750 }, 'viscosità').slice(3).replace(',', '.')), 7, 0.01), val('vetro', { T: 750 }, 'viscosità')); M.t('composito: 0,39 di vetro porta il 94%', vic(N(val('composito', { v: 39 }, 'carico nelle fibre')), 94, 0.005));
M.t('composito: sotto il minimo resiste meno della resina', N(val('composito', { v: 1 }, 'rottura')) < 76 && N(val('composito', { v: 6 }, 'rottura')) > 76, val('composito', { v: 1 }, 'rottura')); M.t('fibra: si sfila o si rompe', val('fibra', { l: 0.4 }, 'che cosa succede') === 'si sfila' && val('fibra', { l: 0.6 }, 'che cosa succede') === 'si rompe'); M.t('colonna: cinque barre danno più del 10%', N(val('armato', { b: 5 }, 'rigidezza in più')) > 10 && N(val('armato', { b: 4 }, 'rigidezza in più')) < 10);
function qn(t, r) { return parseFloat(r.exec(t)[1].replace(',', '.')); }
function cp(t) { return [qn(t, /ibre(?: con|:) E = (\d+)/), qn(t, /atrice(?: con|:) E = ([\d,]*\d)/), qn(t, /(\d+)%/)]; }
M.lab({
 ragn: function (t) { return String(nv(qn(t, /catione ([\d,]+\d)/) / qn(t, /anione ([\d,]+\d)/))); }, ragm: function (t) { return qn(t, /raggio ([\d,]+\d) nm/) * { 3: TRI, 4: TET, 6: OTT, 8: CUB }[qn(t, /con (\d) vicini/)]; },
 pore: function (t) { var P = qn(t, /il (\d+)%/) / 100; return qn(t, /= (\d+) GPa/) * (1 - P * (1.9 - 0.9 * P)); }, pors: function (t) { return qn(t, /σ₀ = (\d+)/) / Math.exp(qn(t, /n = (\d+)/) * qn(t, /il (\d+)%/) / 100); }, porq: function (t) { return /bassa/.test(t) ? 'più pori, meno resistente' : 'meno pori, più resistente'; },
 vetq: function (t) { var q = /a (\d+) °C e 10 alla (\d+) Pa·s a (\d+)/.exec(t); return cerca(function (Q) { return Q * 1000 / 8.314 * (1 / (+q[1] + 273) - 1 / (+q[3] + 273)); }, Math.log(1e12) - q[2] * Math.log(10), 1, 5000); }, vetp: function (t) { return Math.log(Math.pow(10, qn(t, /alla (\d+)/)) / 10) / Math.log(10); }, vetc: function (t) { return /gradino/.test(t) ? 'è cristallizzato' : /pendenza/.test(t) ? 'è diventato vetro' : /cento/.test(t) ? 'la transizione vetrosa sale' : 'il rammollimento scende'; },
 temm: function (t) { return qn(t, /con (\d+) MPa di traz/) + qn(t, /lascia (\d+)/); }, tems: function (t) { return qn(t, /aggiunge (\d+)/) - qn(t, /con (\d+)/); }, temt: function (t) { return /0,8|potassio/.test(t) ? 'tempra chimica' : /togliere/.test(t) ? 'ricottura' : 'tempra termica'; },
 cala: function (t) { return qn(t, /usi (\d+)/) * qn(t, /cemento di ([\d,]+\d)/); }, cale: function (t) { return Math.sqrt(qn(t, /= (\d+) N/) * 32.49); }, calc: function (t) { return /primi/.test(t) ? 'C₃S' : /poco calore/.test(t) ? 'C₂S' : /solfati/.test(t) ? 'C₃A' : 'C₄AF'; },
 cpol: function (t) { var q = cp(t); return strisce(q[0], q[1], q[2]); }, cpot: function (t) { var q = cp(t); return strisce(q[0], q[1], q[2], 1); }, cpof: function (t) { return qn(t, /con (\d+) kN/) * parte(qn(t, /Fibre: (\d+)/), qn(t, /Matrice: ([\d,]*\d)/), qn(t, /(\d+)%/)); }, cpor: function (t) { var q = cp(t); return rompi(q[0], qn(t, /rottura (\d+)/), q[1], q[2]).s; }, cpov: function (t) { var a = qn(t, /da (\d+) GPa/), b = qn(t, /atrice da ([\d,]*\d)/), p = qn(t, /il (\d+)%/) / 100; return 100 * cerca(function (x) { return a * x / (a * x + b * (1 - x)); }, p, 0, 1); },
 fibc: function (t) { return critica(qn(t, /diametro (\d+)/) / 2000, qn(t, /interfaccia (\d+)/), qn(t, /rottura (\d+)/)); }, fibr: function (t) { var c = qn(t, /critica ([\d,]+\d|\d)/), l = qn(t, /lunghe ([\d,]*\d)/); return 100 * fibra(l, c * 30 / 3000, 30, 3000).media / 3000; }, fibm: function (t) { return /diametro|resistenti/.test(t) ? 'raddoppia' : /taglio/.test(t) ? 'si dimezza' : 'non cambia'; },
 armn: function (t) { return 210000 / qn(t, /= (\d+) N/); }, arms: function (t) { var a = qn(t, /con (\d+) mm²/), n = qn(t, /n = (\d+)/), P = 1000 * qn(t, /di (\d+) kN/); return cerca(function (s) { return s * (90000 - a) + n * s * a; }, P, 0, 100); }, armb: function (t) { return barre(qn(t, /del (\d+)%/) / 100, qn(t, /n = (\d+)/), qn(t, /da (\d+) mm/)); }, armd: function (t) { return /sbalzo|centrale/.test(t) ? 'in alto' : 'in basso'; }
});
M.fine();
