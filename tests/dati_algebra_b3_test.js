/* Test dei dati del Blocco 3 di Algebra (materie/algebra/b3/dati.js).
 * Ogni risposta è ricalcolata qui: con il nucleo esatto e, dove possibile, con un controllo diretto (sostituzione dei punti,
 * calcolo in virgola mobile scritto a parte). Per le opzioni "equazioni di una retta/piano" si controlla anche che le opzioni
 * sbagliate siano davvero sbagliate (una sola risposta giusta). */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/algebra/materia.js');
require('../materie/algebra/b3/dati.js');
var C = require('../materie/algebra/core/esatto.js'), V = C.V, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var m = SITO.byMateria.algebra, b = m.blocchi.filter(function (x) { return x.id === 'b3'; })[0], Qz = b.quesiti;
var err = SITO.controlla();
t('controlli di coerenza del registro: nessun errore', err.length === 0, err.join(' | '));
t('opzioni con prefisso "a) ", "b) " …', Object.keys(Qz).every(function (id) { return Qz[id].o.every(function (o, i) { return o.indexOf('abcd'[i] + ') ') === 0; }); }));
t('tutte le voci ra/d hanno il testo, tutte le q/p/ex hanno il quesito', b.voci.every(function (v) { return (v.typ === 'ra' || v.typ === 'd') ? !!b.testi[v.id] : !!Qz[v.id]; }));
t('id unici e nel formato del blocco', b.voci.every(function (v) { return /^(b3-(RA\d+|Q\d+|S[34]\.\d+[a-g]?|C\d|D\d)|ex-P1-20260218v[123]-3)$/.test(v.id); }));
function giusta(id) { var q = Qz[id]; return q.o[q.a].slice(3); }
function opz(id) { return Qz[id].o.map(function (o) { return o.slice(3); }); }
function solo(id, pred, info) { // la sola opzione che soddisfa pred è quella indicata come giusta
 var ok1 = opz(id).map(pred), idx = []; ok1.forEach(function (x, i) { if (x) idx.push(i); });
 t(id + ': unica opzione corretta = quella segnata' + (info ? ' (' + info + ')' : ''), idx.length === 1 && idx[0] === Qz[id].a, 'corrette: ' + idx.join(','));
}
/* --- lettura delle opzioni --- */
function retta2D(s) { // "ax + by + c = 0" o "y = 0" ecc. nel piano → [a, b, c] (ax + by = c) tramite parsePiano senza z
 var p = C.parsePiano(s); return p && C.isZ(p.n[2]) ? p : null;
}
function passa2D(r, P) { return C.eq(C.add(C.mul(r.n[0], P[0]), C.mul(r.n[1], P[1])), r.d); }
function vettori(s) { return (s.match(/\(([^()]*)\)/g) || []).map(function (x) { return C.parseVettore(x); }); }

/* domande brevi */
(function () {
 var x = C.posizioneRette(C.retta([0, 0, 0], [1, 1, 1]), C.retta([1, 0, 1], [0, 1, 0]));
 t('Q1: incidenti in (1,1,1)', x.tipo === 'incidenti' && C.vstr(x.punto) === '(1, 1, 1)' && giusta('b3-Q1').indexOf('incidenti nel punto (1, 1, 1)') === 0);
 t('Q2: ⟨(1,2,−1),(3,−1,1)⟩ = 0 → ortogonali', C.isZ(C.dot(V([1, 2, -1]), V([3, -1, 1]))) && giusta('b3-Q2') === 'sono ortogonali');
 var y = C.posizioneRettaPiano(C.retta([1, 0, 0], [1, 3, 1]), C.piano([2, -1, 1], 5));
 t('Q3: retta parallela (disgiunta)', y.tipo === 'parallela' && giusta('b3-Q3').indexOf('parallela') >= 0);
 t('Q4: distanza 1', C.eq(C.dist2PuntoPiano([1, 1, 1], C.piano([1, 2, 2], 2)), 1) && giusta('b3-Q4') === '1');
 t('Q5: area 3', C.eq(C.div(C.norm2(C.cross(V([2, 0, 0]), V([0, 3, 0]))), 4), 9) && giusta('b3-Q5') === '3');
 t('Q6: contenuta o parallela (esempi di entrambi i casi con ⟨v,n⟩ = 0)', C.posizioneRettaPiano(C.retta([0, 0, 0], [1, 0, 0]), C.piano([0, 0, 1], 0)).tipo === 'contenuta' && C.posizioneRettaPiano(C.retta([0, 0, 1], [1, 0, 0]), C.piano([0, 0, 1], 0)).tipo === 'parallela' && giusta('b3-Q6').indexOf('oppure contenuta') > 0);
 t('Q7: (1,0,0)×(0,0,1) = (0,−1,0)', C.veq(C.cross(V([1, 0, 0]), V([0, 0, 1])), vettori(giusta('b3-Q7'))[0]));
 t('Q8: proiezione (0,0,3)', C.veq(C.proj(V([1, 2, 3]), V([0, 0, 1])), vettori(giusta('b3-Q8'))[0]));
 var r1 = C.retta([0, 0, 0], [1, 0, 0]), r2 = C.retta([0, 1, 0], [0, 0, 1]);
 t('Q9: sghembe a distanza 1', C.posizioneRette(r1, r2).tipo === 'sghembe' && C.eq(C.dist2Rette(r1, r2), 1) && giusta('b3-Q9') === 'sghembe, a distanza 1');
 t('Q10: normali proporzionali → paralleli o coincidenti (esempi)', C.posizionePiani(C.piano([1, 1, 0], 1), C.piano([2, 2, 0], 5)).tipo === 'paralleli' && C.posizionePiani(C.piano([1, 1, 0], 1), C.piano([2, 2, 0], 2)).tipo === 'coincidenti' && Qz['b3-Q10'].a === 0);
 t('Q11: 180°', C.angoloNotevole(C.cos2(V([1, 0, 0]), V([-2, 0, 0])), C.sgn(C.dot(V([1, 0, 0]), V([-2, 0, 0])))) === 180 && giusta('b3-Q11') === '180°');
 solo('b3-Q12', function (o) { var v = vettori(o)[0]; return C.proporzionali(v, V([3, -1, 2])); });
})();

/* scheda 3 */
(function () {
 solo('b3-S3.1a', function (o) { var r = retta2D(o); return r && passa2D(r, [0, 0]) && passa2D(r, [5, 0]); });
 solo('b3-S3.1b', function (o) { var r = retta2D(o); return r && passa2D(r, [0, 0]) && passa2D(r, [0, 5]); });
 solo('b3-S3.1c', function (o) { var r = retta2D(o); return r && passa2D(r, [0, 0]) && passa2D(r, [1, 1]); });
 solo('b3-S3.1d', function (o) { var r = retta2D(o); return r && passa2D(r, [1, 4]) && passa2D(r, [-1, 2]); });
 function kVal(o) { return C.parseQ(o.replace(/^k = /, '')); }
 solo('b3-S3.2a', function (o) { var k = kVal(o); return C.isZ(C.add(C.add(C.mul(C.mul(3, k), -1), 20), k)); }, '3k(−1) + 5·4 + k = 0');
 solo('b3-S3.2b', function (o) { var k = kVal(o); return !C.isZ(k) && C.eq(C.div(4, k), 3); }, 'pendenza 4/k = 3');
 solo('b3-S3.2c', function (o) { var k = kVal(o); return C.eq(C.mul(k, 5), C.sub(C.mul(3, k), 6)); }, 'y = 0, x = 5');
 var D = C.rettaPerPunti([7, 4, 6], [1, 2, 3]);
 solo('b3-S3.3a', function (o) { var w = vettori(o); return C.stessaRetta(C.retta(w[0], w[1]), D); });
 solo('b3-S3.3b', function (o) { // x = a + bλ, ...
  var mm = o.match(/= (-?\d+) ([+−]) (\d*)λ/g); if (!mm || mm.length !== 3) return false;
  var P = [], v = []; mm.forEach(function (s) { var z = /= (-?\d+) ([+−]) (\d*)λ/.exec(s); P.push(+z[1]); v.push((z[2] === '−' ? -1 : 1) * (z[3] ? +z[3] : 1)); });
  return C.stessaRetta(C.retta(P, v), D);
 });
 function cart2(o) { var e = o.split(' e '); var p1 = C.parsePiano(e[0]), p2 = C.parsePiano(e[1]); if (!p1 || !p2) return null; return C.rettaDaPiani(p1, p2); }
 solo('b3-S3.3c', function (o) { var r = cart2(o); return r && C.stessaRetta(r, D); });
 var L1 = C.rettaPerPunti([3, -1, 7], [1, 3, 1]), L2 = C.rettaPerPunti([-1, 8, -2], [7, 12, -4]);
 var p1 = C.posizioneRette(D, L1).tipo, p2 = C.posizioneRette(D, L2).tipo;
 t('S3.3d: non parallele (' + p1 + '), risposta "No"', p1 !== 'parallele' && p1 !== 'coincidenti' && giusta('b3-S3.3d').indexOf('No') === 0 && !C.proporzionali(V([6, 2, 3]), V([2, -4, 6])));
 t('S3.3e: non parallele (' + p2 + '), risposta "No"', p2 !== 'parallele' && p2 !== 'coincidenti' && giusta('b3-S3.3e').indexOf('No') === 0 && !C.proporzionali(V([6, 2, 3]), V([8, 4, -2])));
 var Df = C.retta([-1, 3, -5], [6, 2, 3]);
 solo('b3-S3.3f', function (o) { var r = cart2(o); return r && C.stessaRetta(r, Df); });
 solo('b3-S3.3g', function (o) { var z = /m = (-?[\d/]+), n = (-?[\d/]+)/.exec(o.replace(/−/g, '-')); return z && C.suRetta([-2, z[1], z[2]], D); });
 solo('b3-S3.4', function (o) { var p = C.parsePiano(o); return p && C.suPiano([1, 2, 3], p) && C.suPiano([0, 0, 0], p) && C.suPiano([2, 4, 1], p); }, 'contiene (1,2,3), O e (2,4,1)');
 solo('b3-S3.5', function (o) { var r = retta2D(o); return r && passa2D(r, [3, -2]) && C.isZ(C.add(C.mul(r.n[0], 2), C.mul(r.n[1], -3))) && C.proporzionali([r.n[0], r.n[1]], V([3, 2])); }, 'per (3,−2), normale ∝ (3,2)');
 var Lr = [[1, -1, 2], [2, 3, 9], [4, 1, -7]].map(function (c) { return C.piano([c[0], c[1], 0], -c[2]); });
 function inter(a, c) { var s = C.risolvi([a.n.slice(0, 2), c.n.slice(0, 2)], [a.d, c.d]); return s.x0; }
 var Vt = [inter(Lr[0], Lr[1]), inter(Lr[0], Lr[2]), inter(Lr[1], Lr[2])];
 solo('b3-S3.6a', function (o) { var w = vettori(o); return w.length === 3 && Vt.every(function (P) { return w.some(function (q) { return C.veq(q, P); }); }); });
 var A = Vt[0], B = Vt[1], Cc = Vt[2], mid = function (P, R) { return C.vscale('1/2', C.vadd(P, R)); };
 var Mi = [mid(A, B), mid(B, Cc), mid(A, Cc)];
 solo('b3-S3.6b', function (o) { var w = vettori(o); return w.length === 3 && Mi.every(function (P) { return w.some(function (q) { return C.veq(q, P); }); }); });
 var med = [[Cc, Mi[0]], [A, Mi[1]], [B, Mi[2]]];
 solo('b3-S3.6c', function (o) { var eqs = o.split(', ').map(retta2D); return eqs.length === 3 && eqs.every(Boolean) && med.every(function (sg) { return eqs.some(function (r) { return passa2D(r, sg[0]) && passa2D(r, sg[1]); }); }); }, 'ogni mediana passa per vertice e punto medio opposto');
})();

/* scheda 4 */
(function () {
 var p = V([1, 2, 3]), q = V([2, -4, 3]), r = V([0, 3, 3]);
 t('S4.1a: |pr| = √2', C.strSqrt(C.dist2(p, r)) === '√2' && giusta('b3-S4.1a') === '√2');
 var u = C.vsub(p, q), w = C.vsub(p, r), fa = C.toNum(C.dot(u, w)) / Math.sqrt(C.toNum(C.norm2(u)) * C.toNum(C.norm2(w)));
 t('S4.1b: cos = −7/√74, ≈ 144,5° (float indipendente)', C.eq(C.dot(u, w), -7) && C.eq(C.mul(C.norm2(u), C.norm2(w)), 74) && Math.abs(Math.acos(fa) * 180 / Math.PI - 144.46) < 0.01 && giusta('b3-S4.1b').indexOf('arccos(−7/√74) ≈ 144,5°') === 0);
 t('S4.1c: retta: |cos| → ≈ 35,5°', Math.abs(Math.acos(Math.abs(fa)) * 180 / Math.PI - 35.54) < 0.01 && giusta('b3-S4.1c').indexOf('≈ 35,5°') > 0);
 var bad = 0; for (var l = -50; l <= 50; l++) { var s = V([4, -2, l]); if (C.isZ(C.dot(C.vsub(q, p), C.vsub(s, r)))) bad++; if (!C.eq(C.dot(C.vsub(q, p), C.vsub(s, r)), 34)) bad++; }
 t('S4.1d: ⟨q − p, s − r⟩ = 34 per ogni λ (provati λ = −50…50): mai ortogonali', bad === 0 && giusta('b3-S4.1d').indexOf('per nessun λ') === 0);
 solo('b3-S4.1e', function (o) { var pl = C.parsePiano(o); return pl && C.suPiano(q, pl) && C.proporzionali(pl.n, q); });
 var nA = V([2, 1, 6]), nB = V([2, 3, -1]);
 t('S4.2a: ⟨nA, nB⟩ = 1, ‖nA‖²‖nB‖² = 574, ≈ 87,6°', C.eq(C.dot(nA, nB), 1) && C.eq(C.mul(C.norm2(nA), C.norm2(nB)), 574) && Math.abs(C.angoloPiani(nA, nB).gradi - 87.608) < 0.001 && giusta('b3-S4.2a').indexOf('arccos(1/√574)') === 0);
 var Cr = C.rettaDaPiani(C.piano([4, 3, -1], 2), C.piano([-2, 0, 1], 3));
 t('S4.2b: direttore di C ∝ (3,−2,6), sin = 3√14/49 ≈ 13,2°', C.proporzionali(Cr.v, V([3, -2, 6])) && C.strSqrt(C.cos2(Cr.v, nB)) === '3√14/49' && Math.abs(C.angoloRettaPiano(Cr.v, nB).gradi - 13.243) < 0.001 && giusta('b3-S4.2b').indexOf('arcsin(6/(7√14))') >= 0);
 var L = C.rettaPerPunti([2, 3, 5], [3, 1, -2]), pl = C.piano([8, -1, 3], 4), x = C.posizioneRettaPiano(L, pl), P = vettori(giusta('b3-S4.3'))[0];
 t('S4.3: incidente in (46/11, −15/11, −113/11), punto su retta e piano', x.tipo === 'incidente' && C.veq(x.punto, P) && C.suPiano(P, pl) && C.suRetta(P, L));
 var pi = C.piano([2, 3, 4], 0);
 solo('b3-S4.4a', function (o) { var H = vettori(o)[0]; return C.suPiano(H, pi) && C.proporzionali(C.vsub(p, H), pi.n); });
 t('S4.4b: distanza 20/√29', C.strSqrt(C.dist2PuntoPiano(p, pi)) === '20√29/29' && giusta('b3-S4.4b').indexOf('20√29/29') > 0);
 // 4c: controllo numerico della formula su casi casuali (solo la formula giusta coincide con la distanza esatta)
 var forme = [function (a, b0, c, d, X) { return Math.abs(a * X[0] + b0 * X[1] + c * X[2] + d) / (a * a + b0 * b0 + c * c); }, function (a, b0, c, d, X) { return Math.abs(a * X[0] + b0 * X[1] + c * X[2]) / Math.hypot(a, b0, c); }, function (a, b0, c, d, X) { return Math.abs(a * X[0] + b0 * X[1] + c * X[2] + d) / Math.hypot(a, b0, c); }, function (a, b0, c, d, X) { return Math.pow(a * X[0] + b0 * X[1] + c * X[2] + d, 2) / Math.hypot(a, b0, c); }];
 var giuste = forme.map(function (f) { for (var i = 0; i < 50; i++) { var a = 1 + i % 4, b0 = (i * 7) % 5 - 2, c = (i * 3) % 4 - 1, d = (i * 5) % 9 - 4, X = [i % 3, (i * 2) % 5 - 2, (i * 7) % 4]; var vero = Math.sqrt(C.toNum(C.dist2PuntoPiano(X, C.piano([a, b0, c], -d)))); if (Math.abs(f(a, b0, c, d, X) - vero) > 1e-9) return false; } return true; });
 t('S4.4c: solo la formula segnata coincide con la distanza esatta su 50 casi', giuste.filter(Boolean).length === 1 && giuste[Qz['b3-S4.4c'].a]);
})();

/* esercizi di controllo (risultati degli appunti p. 37) */
(function () {
 t('C1: 90°', C.isZ(C.dot(V([1, 1, 0]), V([1, -1, 0]))) && giusta('b3-C1') === '90°');
 t('C2: 90° (appunti: direttore parallelo alla normale)', Math.abs(C.angoloRettaPiano(V([1, 1, 1]), V([1, 1, 1])).gradi - 90) < 1e-9 && giusta('b3-C2').indexOf('90°') === 0);
 var pp = C.proj(V([2, 3, 1]), V([1, 0, 1]));
 solo('b3-C3', function (o) { var w = vettori(o); return C.veq(w[0], pp) && C.veq(w[1], C.vsub(V([2, 3, 1]), pp)); });
 solo('b3-C4', function (o) { var w = vettori(o), cr = C.cross(V([1, 0, 1]), V([0, 1, 1])); return C.veq(w[0], cr) && /area √3\/2$/.test(o) && C.strSqrt(C.div(C.norm2(cr), 4)) === '√3/2'; });
 var s = C.risolvi(C.M([[1, 1, 1], [2, 2, 2], [1, -1, 1]]), V([3, 6, 1]));
 t('C5: retta di soluzioni (2 − t, 1, t)', s.tipo === 'infinite' && s.base.length === 1 && C.stessaRetta(C.retta(s.x0, s.base[0]), C.retta([2, 1, 0], [-1, 0, 1])) && giusta('b3-C5').indexOf('(2 − t, 1, t)') > 0);
})();

/* compitino 18/02/2026, D3: confronto con la soluzione del prof */
(function () {
 var D = C.rettaDaPiani(C.piano([1, -1, 0], 0), C.piano([1, 0, -2], 0)); // x = y, x = 2z
 [['ex-P1-20260218v1-3', [2, 0, 1], '5/9'], ['ex-P1-20260218v2-3', [2, 0, 2], '2/3'], ['ex-P1-20260218v3-3', [2, 0, -1], '1/3']].forEach(function (c) {
  var R = C.proiettaSuRetta(c[1], D), prof = C.vscale(c[2], V([2, 2, 1]));
  function val(o) { var z = /R = ([\d/]*) ?\(([^)]*)\)/.exec(o.replace(/−/g, '-')); if (!z) return null; return C.vscale(z[1] || '1', C.parseVettore('(' + z[2] + ')')); }
  t(c[0] + ': calcolo = soluzione del prof ' + c[2] + '(2,2,1)', C.veq(R, prof));
  solo(c[0], function (o) { var x = val(o); return x && C.veq(x, R); });
 });
})();

console.log('\n' + ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
