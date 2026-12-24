/* Test del laboratorio "Vettori nello spazio" (materie/algebra/b3/lab_vettori.js): i conti sono rifatti in virgola mobile a parte,
 * le domande rilette dal testo, i passaggi scritti ricalcolati, le sfide provate dalla partenza e dalla soluzione. */
var T = require('../materie/algebra/b3/lab_vettori.js')._core, C = AlgCore, CS = require('./conti_scritti.js'), fs = require('fs'), path = require('path');
var ok = 0, ko = 0; function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function n(v) { return v.map(C.toNum); } function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; } function nor(a) { return Math.sqrt(dot(a, a)); }
function cro(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function vic(a, b, e) { return Array.isArray(a) ? a.every(function (x, i) { return Math.abs(x - b[i]) < (e || 1e-9) * (1 + Math.abs(b[i])); }) : Math.abs(a - b) < (e || 1e-9) * (1 + Math.abs(b)); }
function caso(m, d) { return [0, 1, 2].map(function () { return C.q(Math.floor(Math.random() * (2 * m + 1)) - m, d && Math.random() < 0.3 ? 2 : 1); }); }
function piano0(v) { return v.every(function (x) { return C.isZ(x); }); }
function rad(a) { return a.segno === 0 ? 0 : (a.segno < 0 ? -1 : 1) * Math.sqrt(C.toNum(a.sq)); }

/* numeri di partenza */
var male = 0, i, k, u, v, a, b; for (i = 0; i < 400; i++) { u = caso(4, 1); v = caso(4, 1); k = T.conti(u, v); a = n(u); b = n(v); if (!vic(n(k.x), cro(a, b)) || !vic(C.toNum(k.d), dot(a, b)) || !vic(C.toNum(k.dist2), dot([a[0] - b[0], a[1] - b[1], a[2] - b[2]], [a[0] - b[0], a[1] - b[1], a[2] - b[2]]))) male++; if (!piano0(v)) { var l = dot(a, b) / dot(b, b); if (!vic(n(k.p), b.map(function (x) { return x * l; }), 1e-8) || Math.abs(dot(n(k.q), b)) > 1e-8) male++; } if (!piano0(u) && !piano0(v) && Math.abs(k.gradi - Math.acos(Math.max(-1, Math.min(1, dot(a, b) / nor(a) / nor(b)))) * 180 / Math.PI) > 1e-5) male++; }
t('prodotto scalare, vettoriale, proiezione, angolo, distanza', male === 0, male);

/* passaggi guidati: risposte chieste e uguaglianze scritte */
var attesi = {
 dist: function (a, b) { var d = [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; return [d, dot(d, d), nor(d)]; },
 ang: function (a, b) { var c = dot(a, b) / nor(a) / nor(b); return [dot(a, b), dot(a, a) * dot(b, b), c, Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI]; },
 proj: function (a, b) { var l = dot(a, b) / dot(b, b), p = b.map(function (x) { return l * x; }); return [dot(a, b), dot(b, b), l, p, [a[0] - p[0], a[1] - p[1], a[2] - p[2]]]; },
 cross: function (a, b) { return cro(a, b); }, area: function (a, b) { var x = cro(a, b); return x.concat([nor(x), nor(x) / 2]); }
};
Object.keys(attesi).forEach(function (calc) {
 var male = 0, passi = 0, prov = 0, brutte = [], j; for (i = 0; i < 300; i++) {
  u = caso(4, 1); v = caso(4, 1); var R = T.ricetta(calc, u, v), at = !piano0(u) && !piano0(v) ? attesi[calc](n(u), n(v)) : null;
  R.forEach(function (p, j) { var h = p.r; if (typeof h !== 'string' || /undefined|NaN|\[object/.test(h) || !p.t) male++; var q = CS.uguaglianze(h); prov += q.provate; brutte = brutte.concat(q.male); if (p.chiedi && at) { passi++; var x = p.chiedi, y = x.forma === 'radicale' ? rad(x.att) : x.forma === 'vettore' ? n(x.att) : C.toNum(x.att); if (!vic(y, at[j], 1e-6)) { male++; if (male < 3) console.log(calc, j, y, at[j], n(u), n(v)); } } });
 }
 t('guidato, ' + calc + ': risposte giuste e conti scritti veri', male === 0 && !brutte.length && passi > 500 && prov > 500, passi + ' risposte, ' + prov + ' uguaglianze' + (brutte.length ? ', false: ' + brutte.slice(0, 3).join(' | ') : ''));
});

/* figura: gli oggetti disegnati sono quelli giusti */
male = 0; for (i = 0; i < 200; i++) {
 u = caso(4); v = caso(4); a = n(u); b = n(v); if (piano0(u) || piano0(v)) continue; k = T.conti(u, v);
 var F = T.figura({ tema: 'proj', u: u, v: v, a: C.ONE, b: C.ONE, t: C.q(1, 2), vedi: T.TUTTO.proj }), P = F.filter(function (o) { return o.s === 'p'; })[0], D = F.filter(function (o) { return o.s === 'u − p'; })[0]; if (P && !piano0(k.p) && (!vic(P.v, n(k.p), 1e-6) || Math.abs(dot(cro(P.v, b), cro(P.v, b))) > 1e-9)) male++; if (D && (!vic(D.b, a, 1e-6) || Math.abs(dot([D.b[0] - D.a[0], D.b[1] - D.a[1], D.b[2] - D.a[2]], b)) > 1e-6)) male++;
 F = T.figura({ tema: 'cross', u: u, v: v, vedi: T.TUTTO.cross }); var X = F.filter(function (o) { return o.id === 'x'; })[0]; if (X) { var m = /accorciato (\d+) volte/.exec(X.s), f = m ? +m[1] : 1; if (!vic(X.v.map(function (x) { return x * f; }), cro(a, b), 1e-6)) male++; if (!m && f === 1 && Math.max.apply(null, cro(a, b).map(Math.abs)) > 1.6 * Math.max.apply(null, a.concat(b).map(Math.abs)) + 5) male++; } else if (!piano0(k.x)) male++;
 F = T.figura({ tema: 'somma', u: u, v: v, a: C.q(-3, 2), b: C.q(2), vedi: {} }); var G = F.filter(function (o) { return o.id === 'ris'; })[0]; if (!vic(G.v, [0, 1, 2].map(function (j) { return -1.5 * a[j] + 2 * b[j]; }))) male++; if (G.s !== '−(3/2)u + 2v') male++;
 F = T.figura({ tema: 'coord', u: u, v: v, vedi: T.TUTTO.coord }); G = F.filter(function (o) { return /‖u − v‖/.test(o.s); })[0]; if (G && !vic(C.toNum(C.parseRadicale(G.s.split('= ')[1]).sq), Math.pow(Math.hypot(G.a[0] - G.b[0], G.a[1] - G.b[1], G.a[2] - G.b[2]), 2), 1e-6)) male++;
}
t('figura: proiezione, residuo, u × v (anche accorciato), combinazione, distanza', male === 0, male);

/* domande a caso rilette dal testo */
T.TIPI.forEach(function (tp) {
 var male = 0, N = 1500, giuste = {}; for (i = 0; i < N; i++) {
  var d = T.domanda(tp[0]), a = n(d.u), b = n(d.v), m = d.testo.replace(/−/g, '-').match(/u = \(([^)]*)\), v = \(([^)]*)\)/); if (m) { a = m[1].split(',').map(Number); b = m[2].split(',').map(Number); if (!vic(a, n(d.u)) || !vic(b, n(d.v))) male++; } else if (tp[0] !== 'segno' && tp[0] !== 'mano') male++;
  if (/undefined|NaN/.test(d.testo + d.spiega)) male++; if (d.opz) { giuste[d.ok] = 1; if (d.opz.some(function (o, j) { return d.opz.indexOf(o) !== j; })) male++; }
  var s = dot(a, b); if (tp[0] === 'segno' && d.ok !== (s > 0 ? 0 : s === 0 ? 1 : 2)) male++; if (tp[0] === 'scal' && C.toNum(d.att) !== s) male++; if (tp[0] === 'ang' && Math.abs(parseInt(d.opz[d.ok], 10) - Math.acos(Math.max(-1, Math.min(1, s / nor(a) / nor(b)))) * 180 / Math.PI) > 1e-4) male++;
  if (tp[0] === 'proj' && !vic(n(d.att), b.map(function (x) { return x * s / dot(b, b); }))) male++; if (tp[0] === 'cross' && !vic(n(d.att), cro(a, b))) male++; if (tp[0] === 'area' && !vic(C.toNum(d.att.sq), dot(cro(a, b), cro(a, b)))) male++; if (tp[0] === 'mano' && (cro(a, b)[2] === 0 || d.ok !== (cro(a, b)[2] > 0 ? 0 : 1))) male++;
  if (!AtlasAlgB3.tools.some(function (x) { return x.id === d.tool; })) male++; var q = CS.uguaglianze(d.spiega); if (q.male.length) { male++; if (male < 3) console.log(q.male); }
 }
 t('domande «' + tp[1] + '»: risposta giusta rifatta dal testo', male === 0 && (!Object.keys(giuste).length || Object.keys(giuste).length > 1), N + ' provate, ' + male + ' errori');
});

/* sfide */
T.SFIDE.forEach(function (s) {
 var d = T.daTesti(s.da), z = T.daTesti(s.vai), st = { u: d.u, v: d.v, a: d.a || C.ONE, b: d.b || C.ONE }, r0 = s.prova(st), x; for (x in z) st[x] = z[x]; var r1 = s.prova(st);
 t('sfida «' + s.nome + '»: non riesce in partenza, riesce con la soluzione', !r0[0] && r0[1].length > 5 && r1[0] === true && AtlasAlgB3.tools.some(function (q) { return q.id === s.tool; }));
 var liberi = Object.keys(s.vai).filter(function (x) { return x === 'u' || x === 'v'; }); t('  si muove solo quello che serve', liberi.every(function (x) { return s.muovi.indexOf(x) >= 0; }) && s.muovi.every(function (x) { return liberi.indexOf(x) >= 0; }));
});

/* esercizi: stesso risultato delle risposte del sito */
var B3; globalThis.SITO = { blocco: function (b) { B3 = b; } }; eval(fs.readFileSync(path.join(__dirname, '../materie/algebra/b3/dati.js'), 'utf8'));
function giusta(id) { var q = B3.quesiti[id]; return q.o[q.a].replace(/^.\) /, ''); }
var FV = AlgBanco.fv, casi = { 'S4.1a': function (k) { return C.strSqrt(k.dist2); }, 'S4.1b': function (k) { return 'arccos(−7/√74) ≈ ' + (Math.round(k.gradi * 10) / 10 + '').replace('.', ',') + '°'; }, C1: function (k) { return k.ang; }, C3: function (k) { return 'p = ' + FV(k.p) + ', residuo ' + FV(k.q); }, C4: function (k) { return FV(k.x) + ', area ' + C.strSqrt(C.div(k.xx, 4)); } };
T.ESERCIZI.forEach(function (e) { var k = T.conti(C.V(e.u), C.V(e.v)), id = 'b3-' + e.id, m; if (casi[e.id]) t('esercizio ' + e.id + ' = risposta del sito', giusta(id) === casi[e.id](k), casi[e.id](k)); else { m = /v(\d)/.exec(e.id); var g1 = giusta('ex-P1-20260218v' + m[1] + '-3').replace('R = ', '').replace('−', '-'), x = C.parseVettore(g1, 3); t('esercizio ' + e.id + ' = soluzione del compitino', C.veq(x, k.p), g1); } });
t('coseno di S4.1b', C.eq(T.conti(C.V(['-1', '6', '0']), C.V(['1', '-1', '0'])).cos2, C.q(49, 74)));
console.log(ok + ' PASS, ' + ko + ' FAIL'); process.exit(ko ? 1 : 0);
