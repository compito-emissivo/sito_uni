/* Disegno tecnico · laboratori del Blocco 4 (slide 4, Esercitazione 4). Cinque strumenti:
 *  disegna   – date le tre viste, si disegna l'assonometria (isometrica sul reticolo a 30°, o cavaliera); il codice controlla gli spigoli
 *  riconosci – il contrario: dalle viste all'assonometria giusta e dall'assonometria alla vista giusta
 *  assi      – un cubo con i suoi cerchi: assi, angoli e rapporti di riduzione di ogni assonometria
 *  ovale     – il cerchio in isometrica: costruzione dell'ovale a quattro centri e confronto con l'ellisse vera
 *  tavole    – tavole a mano in scala 1:1 con la soluzione, comprese tavola 4 e la leva della prova 2025
 * Proiezioni e pezzi stanno in assono.js; i verdetti sono calcolati; prove in tests/atlante_disegno_b4_test.js.
 * Elementi disegnati, in mm sul foglio dell'assonometria (origine = spigolo (0, 0, 0) del pezzo):
 *  { k: 'l', t: 'v' | 'f', a, b } linea in vista o di costruzione; { k: 'e', t: 'v', i, c, r } cerchio perpendicolare all'asse i. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var S = g.DisSolidi || req('../core/solidi.js'), P = g.DisPezzi || req('../core/pezzi.js'), F = g.DisFoglio || req('../core/foglio.js'), T = g.DisTavolo || req('../core/tavolo.js'), A = g.DisAssono || req('./assono.js'), U = g.FisUI || req('../../fisica/core/ui.js'), N = g.FisNum || req('../../fisica/core/num.js');
var h = U.h, PI = Math.PI, VERDE = '#12854a', ROSSO = '#d6336c', BLU = '#1c62d1', ARANCIO = '#e8590c', GRIGIO = '#8a92a6', NASSI = ['X', 'Y', 'Z'], PR = A.PROI, CON = ['iso', 'cav'], NOMI = { iso: 'isometrica', cav: 'cavaliera' };
function n1(x) { return N.fmt(Math.round(x * 100) / 100, 4); }
function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
function cr(a, b) { return a[0] * b[1] - a[1] * b[0]; }
function versore(V, i) { var e = [0, 0, 0]; e[i] = 1; return A.pr(V, e); }
var CSS = '.das-g{display:grid;grid-template-columns:minmax(0,1fr);gap:14px}.das-c{touch-action:none}.das-f{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.das-f button{padding:0;border:3px solid transparent;cursor:pointer;background:#f6f4ec;border-radius:10px;min-width:0}.das-f svg{display:block;width:100%;height:auto;max-height:260px}.das-m svg{max-height:340px}' +
 '@media (min-width:900px){.das-g{grid-template-columns:minmax(0,3fr) minmax(320px,2fr);align-items:start}.das-1{grid-column:1;grid-row:1/span 2}.das-2{grid-column:2;grid-row:1}.das-3{grid-column:2;grid-row:2}}@media (max-width:899px){.das-2{order:-1}}';
function stile() { T.stile(); if (!document.getElementById('das-css')) { var s = h('style', { id: 'das-css' }); s.textContent = CSS; document.head.appendChild(s); } }

/* ================= geometria del foglio ================= */
/* punto dell'ellisse e al parametro t */
function puntoEl(V, e, t) { var a = versore(V, (e.i + 1) % 3), b = versore(V, (e.i + 2) % 3); return [e.c[0] + e.r * (a[0] * Math.cos(t) + b[0] * Math.sin(t)), e.c[1] + e.r * (a[1] * Math.cos(t) + b[1] * Math.sin(t))]; }
/* parametri dell'ellisse in cui la tangente è parallela all'asse del foro o del cilindro: da lì partono le generatrici di contorno */
function contorno(V, e) { var a = versore(V, (e.i + 1) % 3), b = versore(V, (e.i + 2) % 3), d = versore(V, e.i), t = Math.atan2(cr(b, d), cr(a, d)); return Math.abs(cr(a, d)) + Math.abs(cr(b, d)) < 1e-9 ? [] : [t, t + PI]; }
/* parametri (0..1) lungo la linea m in cui la taglia l'elemento e */
function tagliano(V, m, e) {
 var d = [m.b[0] - m.a[0], m.b[1] - m.a[1]], L = Math.hypot(d[0], d[1]), z = 0.02 / L;
 if (e.k === 'l') { var f = [e.b[0] - e.a[0], e.b[1] - e.a[1]], D = cr(d, f), w = [e.a[0] - m.a[0], e.a[1] - m.a[1]]; if (Math.abs(D) < 1e-6 * L * Math.hypot(f[0], f[1])) return []; var s = cr(w, f) / D, t = cr(w, d) / D, y = 0.02 / Math.hypot(f[0], f[1]); return s > -z && s < 1 + z && t > -y && t < 1 + y ? [s] : []; }
 var a = versore(V, (e.i + 1) % 3), b = versore(V, (e.i + 2) % 3), K = cr(a, b) * e.r; function loc(p) { return [cr(p, b) / K, cr(a, p) / K]; }
 var o = loc([m.a[0] - e.c[0], m.a[1] - e.c[1]]), q = loc(d), aa = q[0] * q[0] + q[1] * q[1], bb = o[0] * q[0] + o[1] * q[1], cc = o[0] * o[0] + o[1] * o[1] - 1, R = bb * bb - aa * cc; if (R < 0) { if (R > -1e-3 * aa) R = 0; else return []; } R = Math.sqrt(R); return [(-bb - R) / aa, (-bb + R) / aa].filter(function (s) { return s > -z && s < 1 + z; });
}
function sulla(m, s) { return [m.a[0] + s * (m.b[0] - m.a[0]), m.a[1] + s * (m.b[1] - m.a[1])]; }
/* cassa d'ingombro come linee di costruzione */
function cassa(p, V) { var d = p.dim, o = []; [0, 1, 2].forEach(function (i) { var j = (i + 1) % 3, k = (i + 2) % 3; [0, 1].forEach(function (a) { [0, 1].forEach(function (b) { var x = [0, 0, 0]; x[j] = a * d[j]; x[k] = b * d[k]; var y = x.slice(); y[i] = d[i]; o.push({ k: 'l', t: 'f', a: A.pr(V, x), b: A.pr(V, y) }); }); }); }); return o; }
/* punti sicuri (estremi, incroci, centri, punti di contorno) */
function forti(V, E) {
 var o = [[0, 0]], i, j; E.forEach(function (e) { if (e.k === 'l') o.push(e.a, e.b); else { o.push(e.c); contorno(V, e).concat([0, PI / 2, PI, 1.5 * PI]).forEach(function (t) { o.push(puntoEl(V, e, t)); }); } });
 for (i = 0; i < E.length; i++) if (E[i].k === 'l') for (j = 0; j < E.length; j++) if (j !== i && (E[j].k === 'e' || j > i)) tagliano(V, E[i], E[j]).forEach(function (s) { o.push(sulla(E[i], s)); });
 return o;
}
/* aggancio del punto q; ini = primo estremo della linea che si sta tracciando (o null) */
function aggancia(V, E, sicuri, q, ini, reticolo) {
 var best = null, m = Infinity; function prova(p, peso) { var d = dist(p, q) - peso; if (d < m) { m = d; best = p; } }
 sicuri.forEach(function (p) { prova(p, 0.7); });
 [0, 1, 2].forEach(function (i) {
  var d = versore(V, i), L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L], ps = 5 * L;
  E.forEach(function (e) { if (e.k !== 'l') return; var w = [e.b[0] - e.a[0], e.b[1] - e.a[1]], l = Math.hypot(w[0], w[1]); if (l < 1e-6 || Math.abs(cr(w, u)) > 1e-3 * l) return; var s = w[0] * u[0] + w[1] * u[1] > 0 ? 1 : -1, k = Math.round(((q[0] - e.a[0]) * u[0] + (q[1] - e.a[1]) * u[1]) * s / ps), z = k * ps; if (z >= 0 && z <= l + 1e-6) prova([e.a[0] + s * z * u[0], e.a[1] + s * z * u[1]], 0.15); });
  if (!ini) return; var t = (q[0] - ini[0]) * u[0] + (q[1] - ini[1]) * u[1], n = Math.round(t / ps); if (n) prova([ini[0] + n * ps * u[0], ini[1] + n * ps * u[1]], 0.25);
  var raggio = { a: [ini[0] - 400 * u[0], ini[1] - 400 * u[1]], b: [ini[0] + 400 * u[0], ini[1] + 400 * u[1]] }; E.forEach(function (e) { tagliano(V, raggio, e).forEach(function (s) { var p = sulla(raggio, s); if (dist(p, ini) > 0.3) prova(p, 0.5); }); });
 });
 if (reticolo) { var a = versore(V, 0), b = versore(V, 2), D = cr(a, b), i0 = Math.round(cr(q, b) / D / 5), j0 = Math.round(cr(a, q) / D / 5), x, y; for (x = -1; x <= 1; x++) for (y = -1; y <= 1; y++) prova([5 * ((i0 + x) * a[0] + (j0 + y) * b[0]), 5 * ((i0 + x) * a[1] + (j0 + y) * b[1])], 0); }
 return best && (ini || reticolo || m < 6) ? [Math.round(best[0] * 1e6) / 1e6, Math.round(best[1] * 1e6) / 1e6] : null;
}
/* lunghezza vera e asse di una linea: null se non è parallela a un asse */
function lungo(V, a, b) { var w = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(w[0], w[1]), r = null; if (l < 1e-6) return null; [0, 1, 2].forEach(function (i) { var d = versore(V, i), L = Math.hypot(d[0], d[1]); if (Math.abs(cr(w, d)) < 2e-3 * l * L) r = { asse: i, mm: l / L }; }); return r; }
/* pezzi che restano della linea m dopo aver tolto il tratto tra due incroci che contiene il punto q */
function accorcia(V, m, E, q) {
 var s = [0, 1]; E.forEach(function (e) { if (e !== m) s = s.concat(tagliano(V, m, e)); }); var L = dist(m.a, m.b), d = [m.b[0] - m.a[0], m.b[1] - m.a[1]], t = ((q[0] - m.a[0]) * d[0] + (q[1] - m.a[1]) * d[1]) / L / L; s = s.filter(function (x) { return x >= -1e-9 && x <= 1 + 1e-9; }).sort(function (a, b) { return a - b; });
 var a = 0, b = 1; s.forEach(function (x) { if (x <= t) a = Math.max(a, x); }); s.slice().reverse().forEach(function (x) { if (x > t) b = Math.min(b, x); });
 return [[0, a], [b, 1]].filter(function (I) { return (I[1] - I[0]) * L > 0.3; }).map(function (I) { return { k: 'l', t: m.t, a: sulla(m, I[0]), b: sulla(m, I[1]) }; });
}

/* ================= confronto con l'assonometria calcolata ================= */
var memo = {};
function attesa(p, k) { var id = p.nome + k; if (memo[id]) return memo[id]; var V = PR[k], R = S.vista(p.solido, V, { soloVisibili: true, senzaAssi: true }), C = S.vista(p.solido, V, { senzaAssi: true }); return (memo[id] = { V: V, linee: R.linee, curve: tratteggi(R), box: R.box, R: R, nascoste: C.linee.filter(function (l) { return l.tipo === 'n'; }) }); }
/* curve e archi in vista come spezzate fitte (passo al massimo 0,6 mm) */
function tratteggi(R) {
 return R.curve.map(function (c) { return c.p; }).concat(R.archi.map(function (a) { var n = Math.max(8, Math.ceil(a.r * (a.a1 - a.a0) / 0.5)), o = []; for (var i = 0; i <= n; i++) { var t = a.a0 + (a.a1 - a.a0) * i / n; o.push([a.c[0] + a.r * Math.cos(t), a.c[1] + a.r * Math.sin(t)]); } return o; }))
  .map(function (p) { var o = [p[0]]; for (var i = 1; i < p.length; i++) { var d = dist(p[i - 1], p[i]), n = Math.ceil(d / 0.6); for (var j = 1; j <= n; j++) o.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * j / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * j / n]); } return o; });
}
/* distanza (al primo ordine, precisa vicino alla curva) del punto p dall'ellisse e */
function distEl(V, e, p) { var a = versore(V, (e.i + 1) % 3), b = versore(V, (e.i + 2) % 3), K = cr(a, b) * e.r, w = [p[0] - e.c[0], p[1] - e.c[1]], x = cr(w, b) / K, y = cr(a, w) / K, gx = 2 * (x * b[1] - y * a[1]) / K, gy = 2 * (y * a[0] - x * b[0]) / K, G = Math.hypot(gx, gy); return G < 1e-9 ? Infinity : Math.abs(x * x + y * y - 1) / G; }
function lung(p) { var s = 0; for (var i = 1; i < p.length; i++) s += dist(p[i - 1], p[i]); return s; }
function confronta(Q, dis) {
 var L = dis.filter(function (e) { return e.k === 'l' && e.t === 'v'; }), E = dis.filter(function (e) { return e.k === 'e'; }), c = T.confronta({ linee: Q.linee, archi: [], assi: [] }, L, { assi: false }), o = { giuste: c.giuste, mancanti: c.mancanti, troppo: [], nascoste: [], curveMancanti: [], ellissiTroppo: [], ellissi: [] }, uso = E.map(function () { return 0; });
 c.troppo.forEach(function (e) { var m = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2]; (Q.nascoste.some(function (l) { return S._geo.distSeg(m, l.a, l.b) < 0.1 && S._geo.distSeg(e.a, l.a, l.b) < 0.7 && S._geo.distSeg(e.b, l.a, l.b) < 0.7; }) ? o.nascoste : o.troppo).push(e); });
 Q.curve.forEach(function (p) {
  var fila = [], vicini = E.map(function (e) { return p.map(function (x) { return distEl(Q.V, e, x) < 0.1; }); });
  p.forEach(function (x, i) { if (vicini.some(function (v) { return v[i]; })) { if (lung(fila) > 1) o.curveMancanti.push(fila); fila = []; } else fila.push(x); }); if (lung(fila) > 1) o.curveMancanti.push(fila);
  vicini.forEach(function (v, j) { var run = 0; p.forEach(function (x, i) { run = i && v[i] && v[i - 1] ? run + dist(p[i - 1], x) : 0; uso[j] = Math.max(uso[j], run); }); });
 });
 E.forEach(function (e, j) { (uso[j] > 1.5 ? o.ellissi : o.ellissiTroppo).push(e); });
 o.ok = !o.mancanti.length && !o.troppo.length && !o.nascoste.length && !o.curveMancanti.length && !o.ellissiTroppo.length; return o;
}
function conta(n, uno, tanti) { return n === 1 ? '1 ' + uno : n + ' ' + tanti; }
function commenti(c) {
 var f = []; if (c.mancanti.length) f.push((c.mancanti.length === 1 ? 'Manca ' : 'Mancano ') + conta(c.mancanti.length, 'tratto', 'tratti') + ' di spigolo.');
 if (c.curveMancanti.length) f.push((c.curveMancanti.length === 1 ? 'Manca ' : 'Mancano ') + conta(c.curveMancanti.length, 'pezzo', 'pezzi') + ' di curva: controlla piano, centro e diametro dei cerchi. Se il foro è poco profondo si vede anche un pezzo del bordo di sotto.');
 if (c.nascoste.length) f.push(conta(c.nascoste.length, 'tratto è uno spigolo coperto', 'tratti sono spigoli coperti') + ': nelle assonometrie le linee nascoste di regola non si disegnano.');
 if (c.troppo.length) f.push(conta(c.troppo.length, 'tratto non corrisponde', 'tratti non corrispondono') + ' a nessuno spigolo.');
 if (c.ellissiTroppo.length) f.push(conta(c.ellissiTroppo.length, 'cerchio non corrisponde', 'cerchi non corrispondono') + ' a nessun bordo in vista.'); return f;
}
/* elementi che disegnano la soluzione; le ellissi si riconoscono dalle superfici del pezzo (cerchi dei cilindri verticali o orizzontali) */
function daMettere(p, k) { var Q = attesa(p, k), o = Q.linee.map(function (l) { return { k: 'l', t: 'v', a: l.a, b: l.b }; }); cerchi(p, k).forEach(function (e) { o.push(e); }); return o; }
function cerchi(p, k) {
 var Q = attesa(p, k), C = [], o = []; S.superfici(p.solido).forEach(function (s) { if (s.t !== 'C') return; var i = [0, 1, 2].filter(function (j) { return Math.abs(s.a[j]) > 0.999; })[0]; if (i === undefined) return; for (var z = 0; z <= p.dim[i]; z += 5) { var c = s.c.slice(); c[i] = z; C.push({ k: 'e', t: 'v', i: i, c: A.pr(Q.V, c), r: s.r }); } });
 C.forEach(function (e) { if (!confronta({ V: Q.V, linee: [], nascoste: [], curve: Q.curve }, [e]).ellissiTroppo.length && !o.some(function (x) { return x.i === e.i && x.r === e.r && dist(x.c, e.c) < 0.01; })) o.push(e); }); return o;
}
/* pezzi adatti al foglio: tutte le curve in vista sono cerchi perpendicolari a un asse e nessun trattino è più corto di 1 mm */
function adatto(p, k) { return attesa(p, k).linee.every(function (l) { return dist(l.a, l.b) > 1; }) && confronta(attesa(p, k), daMettere(p, k)).ok; }
var ELENCO = { 1: ['elle', 'gradini', 'cavau', 'cuneo', 'angolo', 'ti', 'smusso', 'cavacieca', 'ponte'], 2: ['piastra', 'gradinoforo', 'spallato', 'squadraforata', 'supporto', 'boccola', 's-lamato', 's-paralleli'] };
function delLivello(l, k) { return ELENCO[l].map(function (id) { return id === 'boccola' ? P.trova(id) : A.trova(id); }).filter(function (p) { return !k || adatto(p, k); }); }
function reticolo(b, k) { // righe da 5 mm: triangolare per l'isometrica, a quadretti per la cavaliera
 var s = '', V = PR[k], x0 = b[0], y0 = b[1], x1 = b[2], y1 = b[3], D = k === 'iso' ? [versore(V, 0), versore(V, 1), versore(V, 2)] : [[1, 0], [0, 1]], pas = 5 * (k === 'iso' ? Math.cos(PI / 6) : 1);
 D.forEach(function (d) { var L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L], n = [-u[1], u[0]], q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(function (p) { return p[0] * n[0] + p[1] * n[1]; }), i; for (i = Math.ceil(Math.min.apply(null, q) / pas); i * pas <= Math.max.apply(null, q); i++) { var c = i * pas, lo = -1e9, hi = 1e9, o = [c * n[0], c * n[1]]; [[0, x0, x1], [1, y0, y1]].forEach(function (z) { if (Math.abs(u[z[0]]) < 1e-9) return; var a = (z[1] - o[z[0]]) / u[z[0]], e = (z[2] - o[z[0]]) / u[z[0]]; lo = Math.max(lo, Math.min(a, e)); hi = Math.min(hi, Math.max(a, e)); }); if (hi > lo) s += 'M' + (o[0] + lo * u[0]).toFixed(2) + ' ' + (-o[1] - lo * u[1]).toFixed(2) + 'L' + (o[0] + hi * u[0]).toFixed(2) + ' ' + (-o[1] - hi * u[1]).toFixed(2); } });
 return '<path d="' + s + '" stroke="#c9d3e6" stroke-width="0.15" fill="none"/>';
}
function segno(V, e, col, w) { if (e.k === 'l') return F.linea(e.a, e.b, e.t, [0, 0], col, w); var p = []; for (var i = 0; i <= 90; i++) p.push(puntoEl(V, e, i * PI / 45)); return F.curva({ p: p, tipo: 'v' }, [0, 0], col, w); }
function terna(V, o, L) { var s = ''; [0, 1, 2].forEach(function (i) { var d = versore(V, i), m = Math.hypot(d[0], d[1]), u = [d[0] / m, d[1] / m], b = [o[0] + L * u[0], o[1] + L * u[1]]; s += '<line x1="' + o[0] + '" y1="' + (-o[1]) + '" x2="' + b[0] + '" y2="' + (-b[1]) + '" stroke="' + BLU + '" stroke-width="0.5"/><text x="' + (b[0] + 2.6 * u[0]) + '" y="' + (-b[1] - 2.6 * u[1] + 1.3) + '" text-anchor="middle" font-size="3.8" font-family="system-ui,sans-serif" font-weight="700" fill="' + BLU + '">' + NASSI[i] + '</text>'; }); return s; }
/* tre viste su quadretti da 5 mm */
function treViste(p, opz) { var f = T.foglio(p, ['A', 'B', 'C'], null, opz), s = '', d = ''; ['A', 'B', 'C'].forEach(function (v) { var c = F.campo(p.dim, v, f.pos[v]), i; for (i = c[0]; i <= c[2] + 1e-6; i += 5) d += 'M' + i + ' ' + -c[1] + 'V' + -c[3]; for (i = c[1]; i <= c[3] + 1e-6; i += 5) d += 'M' + c[0] + ' ' + -i + 'H' + c[2]; s += '<text x="' + c[0] + '" y="' + (-c[3] - 2.2) + '" font-size="4" font-family="system-ui,sans-serif" fill="#5a6480">' + S.VISTE[v].nome.replace('vista ', '') + '</text>'; }); return F.svg('<path d="' + d + '" stroke="#c9d3e6" stroke-width="0.15" fill="none"/>' + s + f.svg, f.box, 8); }

/* ================= dalle viste all'assonometria ================= */
var RAGGI = [2.5, 5, 7.5, 10, 12.5, 15, 20, 25, 30, 35, 40];
function toolDisegna(el, opts) {
 stile(); var st = { liv: 1, k: 'iso', p: null, dis: [], f: 'v', i: 2, r: 10, ini: null, cur: null, cassa: true, esito: null, sol: false, primo: true, aiuto: false, sugg: null, punti: { ok: 0, tot: 0 }, n: 0 }, Q = null, V = null, svg = null, box = null, fissi = [], sicuri = [], tre = null;
 var carta = h('div', { class: 'carta dis-att das-c' }), barra = h('div', { class: 'barra' }), nota = h('div', { class: 'nt', style: 'min-height:38px' }), viste = h('div', { class: 'carta' }), com = h('div', {}), cv = h('canvas', { class: 'tred' }), box3 = h('div', { style: 'display:none' }, [cv, h('div', { class: 'nt', text: 'Trascina per girare il pezzo.' })]);
 var selP = h('select', { 'aria-label': 'Pezzo' }), titV = h('h3', {}), misV = h('div', { class: 'nt' }); selP.onchange = function () { nuovo(st.liv === 2 && selP.value === 'boccola' ? P.trova('boccola') : A.trova(selP.value)); };
 function elenco() { selP.innerHTML = ''; delLivello(st.liv, st.k).forEach(function (p) { selP.appendChild(h('option', { value: p.id, text: p.nome })); }); }
 function caso() { for (var i = 0; i < 40; i++) { var p = P.casuale(U.rnd(1, 9999), st.liv); if (adatto(p, st.k)) return p; } return delLivello(st.liv, st.k)[0]; }
 function nuovo(p) {
  st.p = p; st.dis = []; st.primo = true; st.aiuto = false; pulisci(); V = PR[st.k]; Q = attesa(p, st.k); if (!selP.querySelector('option[value="' + p.id + '"]')) selP.appendChild(h('option', { value: p.id, text: p.nome })); selP.value = p.id;
  var c = cassa(p, V), x = [], y = []; c.forEach(function (e) { x.push(e.a[0], e.b[0]); y.push(e.a[1], e.b[1]); }); box = [Math.min.apply(null, x) - 12, Math.min.apply(null, y) - 12, Math.max.apply(null, x) + 12, Math.max.apply(null, y) + 12]; svg = null; viste.innerHTML = treViste(p); misV.textContent = 'Ingombro ' + p.dim.map(n1).join(' × ') + ' mm (larghezza × profondità × altezza). Un quadretto vale 5 mm.'; titV.textContent = p.nome; if (box3.style.display !== 'none' && tre) tre.solido(p.solido); aggiorna(); faiBarra(); disegna();
 }
 function pulisci() { st.ini = null; st.esito = null; st.sol = false; st.sugg = null; com.innerHTML = ''; }
 function aggiorna() { fissi = st.cassa ? cassa(st.p, V) : []; sicuri = forti(V, fissi.concat(st.dis)); }
 function cambia() { st.esito = null; st.sugg = null; com.innerHTML = ''; aggiorna(); }
 function base() { var s = '<rect x="-500" y="-500" width="1000" height="1000" fill="#f6f4ec"/>' + reticolo(box, st.k); fissi.forEach(function (e) { s += F.linea(e.a, e.b, 'f', [0, 0], '#9fb0cf', 0.22); }); return s; }
 function disegna() {
  var s = base(), c = st.esito;
  if (st.sol) { st.dis.forEach(function (e) { s += segno(V, e, '#b9bfcc'); }); s += F.vista(Q.R, [0, 0], { col: VERDE }); }
  else if (c && c.ok) s += F.vista(Q.R, [0, 0], { col: VERDE });
  else { st.dis.forEach(function (e) { s += segno(V, e, e.t === 'f' ? '#5b8def' : c && e.k === 'e' ? (c.ellissiTroppo.indexOf(e) >= 0 ? ROSSO : VERDE) : null, e.t === 'f' ? 0.3 : 0); }); if (c) { c.giuste.forEach(function (e) { s += F.linea(e.a, e.b, 'v', [0, 0], VERDE); }); c.troppo.concat(c.nascoste).forEach(function (e) { s += F.linea(e.a, e.b, 'v', [0, 0], ROSSO, 0.9); }); } }
  if (st.sugg) s += st.sugg.k === 'e' ? segno(V, st.sugg, ARANCIO, 0.9) : F.linea(st.sugg.a, st.sugg.b, 'v', [0, 0], ARANCIO, 1);
  s += '<circle cx="0" cy="0" r="1.3" fill="none" stroke="' + BLU + '" stroke-width="0.4"/>' + (st.k === 'iso' ? terna(V, [box[0] + 9, box[3] - 18], 9) : terna(V, [box[2] - 17, box[1] + 5], 9));
  if (!st.sol) { var a = anteprima(); if (a) s += segno(V, a, BLU, a.t === 'f' ? 0.35 : 0.7); if (st.ini) s += punto(st.ini, true); if (st.cur && st.f !== 'x' && st.f !== 't') s += punto(st.cur); }
  if (!svg) { carta.innerHTML = F.svg(s, box, 0); svg = carta.firstChild; svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Foglio per l\'assonometria'); svg.style.touchAction = 'none'; collega(); } else svg.innerHTML = s;
  scrivi();
 }
 function punto(p, pieno) { return '<circle cx="' + p[0] + '" cy="' + (-p[1]) + '" r="' + (pieno ? 0.9 : 1.1) + '" fill="' + (pieno ? BLU : 'none') + '" stroke="' + BLU + '" stroke-width="0.4"/>'; }
 function anteprima() { if (!st.cur || st.f === 'x' || st.f === 't') return null; if (st.f === 'e') return { k: 'e', t: 'v', i: st.i, c: st.cur, r: st.r }; return st.ini && dist(st.ini, st.cur) > 0.3 ? { k: 'l', t: st.f, a: st.ini, b: st.cur } : null; }
 function scrivi() {
  var t, z; if (st.sol) t = 'In verde l\'assonometria calcolata, in grigio il tuo disegno.'; else if (st.f === 'x') t = 'Clicca una linea o un cerchio per toglierlo.'; else if (st.f === 't') t = 'Clicca il pezzo di linea da togliere: sparisce solo fino agli incroci più vicini.'; else if (st.f === 'e') t = 'Clicca il centro. Disegna il cerchio intero: la parte coperta la toglie il sito quando il disegno è giusto.';
  else if (st.ini && st.cur) { z = lungo(V, st.ini, st.cur); t = z ? n1(z.mm) + ' mm lungo ' + NASSI[z.asse] : dist(st.ini, st.cur) < 0.3 ? 'Ora il secondo punto.' : 'Linea non parallela agli assi: qui la lunghezza non è quella vera.'; } else t = 'Clicca i due estremi, oppure trascina. Il cerchietto blu è lo spigolo in basso a sinistra, davanti.';
  nota.textContent = t;
 }
 function dove(e) { var m = svg.getScreenCTM(); if (!m) return null; var q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [q.x, -q.y]; }
 function snap(q) { return aggancia(V, fissi.concat(st.dis), sicuri, q, st.f === 'e' ? null : st.ini, st.k === 'iso'); }
 /* da tastiera ci si muove lungo gli assi: ← → X, ↑ ↓ Z, Pag↑ Pag↓ Y. Se l'aggancio riporta al punto di prima, il passo raddoppia */
 function libera() { return st.f === 'x' || st.f === 't'; }
 if (g.DISEGNI) g.DISEGNI.mira(carta, {
  nome: 'Foglio per l\'assonometria', terza: true, da: function () { return [0, 0]; }, limiti: function () { return box; }, aggancio: function () { return libera() ? null : st.cur; },
  muovi: function (p, dx, dy, grande, dy2) { var d = versore(V, dx ? 0 : dy ? 2 : 1), v = (dx || dy || dy2) * (libera() ? 2.5 : 5) * (grande ? 4 : 1), n = 1, q, s; do { q = [p[0] + n * v * d[0], p[1] + n * v * d[1]]; s = libera() ? q : snap(q); n++; } while (n < 6 && s && dist(s, p) < 0.3); return q; },
  punti: function () { var L = []; function piu(p, nome) { if (!L.some(function (q) { return dist(q, p) < 0.1; })) L.push([p[0], p[1], nome]); } piu([0, 0], 'spigolo in basso a sinistra, davanti'); fissi.forEach(function (e) { piu(e.a, 'vertice della cassa'); piu(e.b, 'vertice della cassa'); }); st.dis.forEach(function (e) { if (e.k === 'l') { piu(e.a, 'estremo di una linea'); piu(e.b, 'estremo di una linea'); } else piu(e.c, 'centro di un cerchio'); }); return L; },
  dillo: function (p) { var z = st.ini && st.cur && lungo(V, st.ini, st.cur), D = g.DISEGNI; return st.ini ? (z ? n1(z.mm) + ' mm lungo ' + NASSI[z.asse] : dist(st.ini, p) < 0.3 ? 'inizio della linea' : 'non parallela agli assi') : D.posto(p[0], p[1]); },
  esc: function () { if (!st.ini) return false; st.ini = null; disegna(); },
  tasti: function () { return '← → = lungo X, ↑ ↓ = lungo Z, Pag↑ Pag↓ = lungo Y, di ' + (libera() ? '2,5 mm (Maiusc = 10)' : '5 mm (Maiusc = 20)') + ' · P = vertice successivo · Invio = clic · Esc = stacca la linea'; }
 });
 function vicino(q, solo) { var m = 3, k = -1; st.dis.forEach(function (e, i) { if (solo && e.k !== 'l') return; var d = e.k === 'l' ? S._geo.distSeg(q, e.a, e.b) : distEl(V, e, q); if (d < m) { m = d; k = i; } }); return k; }
 function collega() {
  var giu = null, fresco = false;
  svg.addEventListener('pointerdown', function (e) {
   if (e.button) return; e.preventDefault(); var q = dove(e); if (!q || st.sol) return; try { svg.setPointerCapture(e.pointerId); } catch (x) { /* niente */ }
   if (st.f === 'x' || st.f === 't') { var k = vicino(q, st.f === 't'); if (k >= 0) { var m = st.dis[k], r = st.f === 't' ? accorcia(V, m, st.dis, q) : []; Array.prototype.splice.apply(st.dis, [k, 1].concat(r)); cambia(); } disegna(); return; }
   if (st.esito) cambia(); st.cur = snap(q); giu = st.cur; if (st.f !== 'e' && giu) { fresco = !st.ini; if (fresco) st.ini = giu; } disegna();
  });
  svg.addEventListener('pointermove', function (e) { if (st.sol) return; var q = dove(e); if (!q) return; st.cur = snap(q); disegna(); });
  svg.addEventListener('pointerup', function (e) {
   if (!giu || st.sol) return; var q = dove(e), a; st.cur = snap(q) || st.cur; a = anteprima(); giu = null;
   if (st.f === 'e') { if (a) { st.dis.push(a); cambia(); } } else if (!a) { if (!fresco) st.ini = null; } else { st.dis.push(a); cambia(); st.ini = fresco ? null : st.cur; } if (e.pointerType === 'touch') st.cur = null; disegna();
  });
  svg.addEventListener('pointerleave', function () { if (!giu) { st.cur = null; disegna(); } }); svg.addEventListener('pointercancel', function () { giu = null; st.cur = null; if (fresco) st.ini = null; disegna(); });
  svg.addEventListener('contextmenu', function (e) { e.preventDefault(); st.ini = null; disegna(); });
 }
 function faiBarra() {
  barra.innerHTML = ''; function b(t, on, f, tit) { var x = h('button', { class: 'eb' + (on ? ' on' : ''), text: t, onclick: f }); if (tit) x.title = tit; barra.appendChild(x); }
  [['v', 'Linea in vista'], ['f', 'Costruzione'], ['e', 'Cerchio'], ['t', 'Accorcia'], ['x', 'Gomma']].forEach(function (z) { b(z[1], st.f === z[0], function () { st.f = z[0]; st.ini = null; st.cur = null; faiBarra(); disegna(); }); });
  b('Annulla', false, function () { if (st.ini) st.ini = null; else st.dis.pop(); cambia(); disegna(); }); b('Cassa d\'ingombro', st.cassa, function () { st.cassa = !st.cassa; aggiorna(); faiBarra(); disegna(); }, 'Parallelepipedo che contiene il pezzo');
  if (st.f === 'e') { var r = h('div', { class: 'riga', style: 'width:100%' }, [h('label', { text: 'Asse del cerchio', style: 'min-width:0' })]); NASSI.forEach(function (n, i) { r.appendChild(h('button', { class: 'eb' + (st.i === i ? ' on' : ''), text: n, onclick: function () { st.i = i; faiBarra(); } })); }); r.appendChild(h('label', { text: 'Diametro', style: 'min-width:0' })); r.appendChild(U.selettore(RAGGI.map(function (x) { return [x, n1(2 * x) + ' mm']; }), st.r, function (v) { st.r = +v; })); barra.appendChild(r); }
 }
 function esito(ok) { if (!st.primo) return; st.primo = false; st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b4-disegna-' + (++st.n), ok); }
 function verifica() {
  st.ini = null; st.cur = null; st.sugg = null; st.sol = false; com.innerHTML = ''; if (!st.dis.some(function (e) { return e.t === 'v'; })) { com.appendChild(h('div', { class: 'nt', text: 'Il foglio è ancora vuoto: disegna gli spigoli in vista, poi verifica.' })); disegna(); return; }
  var c = confronta(Q, st.dis); st.esito = c; esito(c.ok && !st.aiuto); com.appendChild(h('div', { class: 'fbk ' + (c.ok ? 'si' : 'no'), text: c.ok ? '✅ Assonometria giusta' + (st.aiuto ? ' (con un aiuto)' : '') : '❌ Non ancora' }));
  if (!c.ok) { com.appendChild(h('ul', { class: 'com' }, commenti(c).map(function (x) { return h('li', { text: x }); }))); com.appendChild(h('div', { class: 'nt', text: 'In verde le parti giuste, in rosso quelle da togliere. Correggi e verifica di nuovo: conta il primo tentativo.' })); } fine();
 }
 function fine() { com.appendChild(h('div', { class: 'nt', text: 'Giuste al primo tentativo: ' + st.punti.ok + ' su ' + st.punti.tot })); disegna(); }
 function suggerisci() { st.aiuto = true; st.sol = false; st.ini = null; var c = confronta(Q, st.dis), x = c.mancanti.slice().sort(function (a, b) { return dist(b.a, b.b) - dist(a.a, a.b); })[0]; st.esito = null; com.innerHTML = ''; if (!x && c.curveMancanti.length) x = cerchi(st.p, st.k).filter(function (e) { return !st.dis.some(function (d) { return d.k === 'e' && d.i === e.i && d.r === e.r && dist(d.c, e.c) < 0.05; }); })[0]; st.sugg = x || null; com.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: x ? 'In arancio una linea che manca ancora' + (x.k === 'e' ? ': cerchio con asse ' + NASSI[x.i] + ', diametro ' + n1(2 * x.r) + ' mm.' : '.') : c.ok ? 'Non manca niente: verifica.' : 'Non manca niente, ma c\'è qualcosa di troppo: verifica per vederlo in rosso.' })); disegna(); }
 function soluzione() { esito(false); st.sol = !st.sol; st.ini = null; st.esito = null; st.sugg = null; com.innerHTML = ''; disegna(); }
 var b3 = h('button', { class: 'eb', text: '🧊 3D', onclick: function () { var on = box3.style.display === 'none'; box3.style.display = on ? '' : 'none'; b3.textContent = on ? 'Nascondi il 3D' : '🧊 3D'; if (on) { if (st.primo) st.aiuto = true; if (!tre) tre = F.gira3D(cv, st.p.solido, { az: -0.6, el: 0.45 }); else tre.solido(st.p.solido); tre.disegna(); } } });
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'das-g' }, [
  h('div', { class: 'pan das-1' }, [barra, carta, nota]), h('div', { class: 'pan das-2' }, [titV, viste, misV]),
  h('div', { class: 'pan das-3' }, [h('div', { class: 'riga' }, [h('label', { text: 'Assonometria' }), U.selettore([['iso', 'isometrica (30°)'], ['cav', 'cavaliera (Y a 45°, metà)']], 'iso', function (v) { st.k = v; elenco(); nuovo(adatto(st.p, v) ? st.p : delLivello(st.liv, v)[0]); })]),
   h('div', { class: 'riga' }, [h('label', { text: 'Livello' }), U.selettore([[1, '1 · solo facce piane'], [2, '2 · con fori e cilindri']], 1, function (v) { st.liv = +v; elenco(); nuovo(delLivello(st.liv, st.k)[0]); })]), h('div', { class: 'riga' }, [h('label', { text: 'Pezzo' }), selP]),
   h('div', { class: 'riga' }, [h('button', { class: 'eb prim', text: '🎲 Pezzo sempre nuovo', onclick: function () { nuovo(caso()); } }), b3]), box3, h('div', { class: 'riga', style: 'margin-top:12px' }, [h('button', { class: 'eb prim', text: 'Verifica', onclick: verifica }), h('button', { class: 'eb', text: 'Suggerimento', onclick: suggerisci }), h('button', { class: 'eb', text: 'Soluzione', onclick: soluzione })]), com])])]));
 elenco(); nuovo(delLivello(1, 'iso')[0]); return { stato: st, vai: nuovo };
}

/* ================= riconoscere: viste ↔ assonometria ================= */
function firma(R, soloV) { function a(x) { return Math.round(x * 2) / 2; } var b = R.box; return R.linee.filter(function (l) { return !soloV || l.tipo === 'v'; }).map(function (l) { var p = [l.a, l.b].map(function (q) { return a(q[0] - b[0]) + ',' + a(q[1] - b[1]); }).sort(); return l.tipo + p.join(';'); }).concat(R.archi.concat(R.curve).filter(function (c) { return !soloV || c.tipo === 'v'; }).map(function (c) { return c.tipo + (c.p ? 'k' + a(c.p[0][0] + c.p[c.p.length - 1][0] - 2 * b[0]) + ',' + a(c.p[0][1] + c.p[c.p.length - 1][1] - 2 * b[1]) + ',' + Math.round(lung(c.p)) : 'c' + a(c.c[0] - b[0]) + ',' + a(c.c[1] - b[1]) + ',' + c.r); })).sort().join('|'); }
/* solidi simili: specchiati, girati di 180°, con una lavorazione in meno */
function varianti(p) { var s = p.solido, d = p.dim, x = A.specchia(s, 0, d[0]), o = [{ s: x, che: 'specchiato: destra e sinistra scambiate' }, { s: A.specchia(s, 1, d[1]), che: 'davanti e dietro scambiati' }, { s: A.specchia(x, 1, d[1]), che: 'girato di mezzo giro' }]; if (s.tipo === 'm') s.figli.slice(1).forEach(function (_, i) { o.push({ s: S.meno.apply(null, s.figli.filter(function (_, j) { return j !== i + 1; })), che: 'senza una delle cave o dei fori' }); }); return o; }
function guarda(s, v) { return S.vista(s, v, { senzaAssi: true }); }
function genRic(tipo, st, p) {
 for (var giro = 0; giro < 80; giro++) {
  var q = p || (Math.random() < 0.35 ? U.pick(P.tutti) : P.casuale(U.rnd(1, 9999), U.pick([1, 1, 2]))), k = U.pick(CON), V = PR[k], as = S.vista(q.solido, V, { soloVisibili: true, senzaAssi: true }), fa = firma(as), visti = {}, D = [], v = U.pick(['A', 'B', 'D']), W = U.mescola(varianti(q));
  if (tipo === 'viste') { var fv = ['A', 'B', 'C'].map(function (z) { return firma(guarda(q.solido, z)); }).join('#'); visti[fa] = 1; W.forEach(function (w) { if (D.length > 2) return; var R = S.vista(w.s, V, { soloVisibili: true, senzaAssi: true }), f = firma(R); if (visti[f] || ['A', 'B', 'C'].map(function (z) { return firma(guarda(w.s, z)); }).join('#') === fv) return; visti[f] = 1; D.push({ R: R, che: w.che }); }); }
  else { var giusta = S.vista(q.solido, v, { soloVisibili: true, senzaAssi: true }); visti[firma(giusta)] = 1; W.forEach(function (w) { if (D.length > 2) return; var R = S.vista(w.s, v, { soloVisibili: true, senzaAssi: true }), f = firma(R); if (visti[f] || firma(S.vista(w.s, V, { soloVisibili: true, senzaAssi: true })) === fa) return; visti[f] = 1; D.push({ R: R, che: w.che }); }); as = giusta; }
  if (D.length < 3) continue; var o = U.mescola([{ R: as, ok: true }].concat(D)); return { tool: tipo === 'viste' ? 'rviste' : 'rvista', p: q, k: k, v: v, fig: o, ok: o.findIndex(function (x) { return x.ok; }) };
 }
 return null;
}
function toolRiconosci(el, opts) {
 stile(); var st = U.nuovoStato(), fo = h('div', { class: 'carta' }), cv = h('canvas', { class: 'tred', style: 'margin-top:8px' }), tre = null, esito = U.esitoFn('b4', st, opts), tit = h('h3', {}), dx = h('div', {});
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'das-g' }, [h('div', { class: 'pan das-m' }, [tit, fo, cv]), h('div', { class: 'pan' }, [dx])])]));
 function nuova(t) { st.ex = genRic(t, st); st.ex.tipo = t; st.esito = null; st.scelta = undefined; upd(); }
 function upd() {
  var e = st.ex, q = e.tipo === 'viste'; tit.textContent = q ? 'Le tre viste' : 'Assonometria ' + NOMI[e.k]; if (q) fo.innerHTML = treViste(e.p); else { var R = attesa(e.p, e.k).R; fo.innerHTML = F.svg(F.vista(R, [0, 0]) + terna(PR[e.k], e.k === 'iso' ? [R.box[0] - 4, R.box[3] - 4] : [R.box[0] - 24, R.box[1] + 4], 9), [R.box[0] - (e.k === 'iso' ? 8 : 26), R.box[1], R.box[2], R.box[3] + 8], 6); }
  dx.innerHTML = ''; dx.appendChild(h('div', { style: 'margin-bottom:8px' }, [['viste', 'Dalle viste all\'assonometria'], ['vista', 'Dall\'assonometria alla vista']].map(function (z) { return h('button', { class: 'eb' + (e.tipo === z[0] ? ' on' : ''), text: z[1], onclick: function () { nuova(z[0]); } }); })));
  dx.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px;line-height:1.45', text: q ? 'Quale di queste assonometrie ' + (e.k === 'iso' ? 'isometriche' : 'cavaliere') + ' ha queste viste?' : 'Quale è la vista ' + { A: 'di fronte', B: 'dall\'alto', D: 'da destra' }[e.v] + '? Sono disegnate solo le linee in vista.' }));
  var gr = h('div', { class: 'das-f' }), b = [Infinity, Infinity, -Infinity, -Infinity]; e.fig.forEach(function (x) { var c = x.R.box; b = [Math.min(b[0], c[0]), Math.min(b[1], c[1]), Math.max(b[2], c[2]), Math.max(b[3], c[3])]; });
  e.fig.forEach(function (x, i) { var col = st.esito ? (i === e.ok ? 'var(--ok)' : i === st.scelta ? 'var(--rv)' : 'transparent') : 'transparent', bt = h('button', { 'aria-label': 'disegno ' + (i + 1), html: F.svg(F.vista(x.R, [0, 0]), b, 5), onclick: function () { if (st.esito) return; st.scelta = i; st.esito = { ok: i === e.ok }; esito(st.esito.ok); upd(); } }); bt.style.borderColor = col; gr.appendChild(bt); }); dx.appendChild(gr);
  if (st.esito) { dx.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto' : '❌ Non è giusto' + (e.fig[st.scelta].che ? ': quello scelto è ' + e.fig[st.scelta].che + '.' : '.') })); dx.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: q ? 'Metodo: parti dalla vista dall\'alto e segna dove il pezzo è alto e dove è basso. X va a destra, Y verso il fondo. Poi controlla una lavorazione per volta.' : e.v === 'D' ? 'La vista da destra guarda lungo X, dalla parte delle X grandi: il davanti del pezzo sta a sinistra.' : e.v === 'B' ? 'Nella vista dall\'alto il davanti del pezzo sta in basso.' : 'La vista di fronte guarda lungo Y, dalla parte più vicina a te.' })); }
  dx.appendChild(h('div', { style: 'margin:10px 0' }, [h('button', { class: 'eb prim', text: st.esito ? 'Un\'altra' : 'Cambia pezzo', onclick: function () { nuova(e.tipo); } }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Giuste ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
  cv.style.display = st.esito ? '' : 'none'; if (st.esito) { if (!tre) tre = F.gira3D(cv, e.p.solido, { az: -0.6, el: 0.45 }); else tre.solido(e.p.solido); tre.disegna(); }
 }
 nuova('viste');
}

/* ================= assi e rapporti ================= */
function ortog(p, q) { var r = Math.sqrt(2 - p * p - q * q), l = [-Math.sqrt(1 - p * p), Math.sqrt(1 - q * q), -Math.sqrt(1 - r * r)], M = S._vec, d = M.unit(M.cross(l, [0, 0, 1])); return { l: l, r: d, u: M.cross(d, l) }; }
function daAngoli(az, inc) { return F.sguardo(-az * PI / 180, inc * PI / 180); }
var q2 = Math.SQRT1_2, SIS = [
 { id: 'iso', nome: 'Isometrica', V: (function () { var i = PR.iso; return { l: i.l, r: i.r, u: i.u }; })(), tipo: 'ortogonale', nota: 'Tre riduzioni uguali, tre angoli di 120°. Si disegna con rapporti 1, 1, 1: il pezzo viene più grande di 1,22 volte, ma non deforma nulla.' },
 { id: 'dim', nome: 'Dimetrica', V: ortog(2 * Math.SQRT2 / 3, Math.SQRT2 / 3), tipo: 'ortogonale', nota: 'Due riduzioni uguali e una metà. In pratica 1, ½, 1 con X a 7° e Y a 42° dall\'orizzontale.' },
 { id: 'tri', nome: 'Trimetrica (7 : 6 : 8)', V: ortog(7 * Math.sqrt(2 / 149), 6 * Math.sqrt(2 / 149)), tipo: 'ortogonale', nota: 'Tre riduzioni diverse. È laboriosa e si usa poco.' },
 { id: 'cav', nome: 'Cavaliera dimetrica', V: PR.cav, tipo: 'obliqua', nota: 'Piano XZ parallelo al foglio: le facce davanti restano in vera forma. Y a 45°, ridotto a metà.' },
 { id: 'cavs', nome: 'Cavaliera isometrica (speciale)', V: PR.cavs, tipo: 'obliqua', nota: 'Come la cavaliera, ma Y non è ridotto: il pezzo sembra più profondo di quanto è.' },
 { id: 'pla', nome: 'Planometrica (militare)', V: A.obliqua([q2, -q2], [q2, q2], [0, 2 / 3], 'planometrica'), tipo: 'obliqua', nota: 'Piano XY parallelo al foglio: la pianta resta in vera forma, girata. Z ridotto a 2/3.' }];
function misura(V) { var a = [0, 1, 2].map(function (i) { return versore(V, i); }), L = a.map(function (x) { return Math.hypot(x[0], x[1]); }); function an(i, j) { return Math.acos(Math.max(-1, Math.min(1, (a[i][0] * a[j][0] + a[i][1] * a[j][1]) / L[i] / L[j]))) * 180 / PI; } var v = [an(1, 2), an(0, 2), an(0, 1)];
 return { p: L, ang: v, quad: L[0] * L[0] + L[1] * L[1] + L[2] * L[2] }; }
/* angoli della terna disegnata come nelle slide: assi con i versi che vengono verso chi guarda (X, −Y, Z) */
function terne(V) { var m = misura(V).ang; return [180 - m[0], m[1], 180 - m[2]]; }
function classe(p) { var e = [Math.abs(p[0] - p[1]), Math.abs(p[1] - p[2]), Math.abs(p[0] - p[2])].filter(function (x) { return x < 0.006; }).length; return e === 3 ? 'isometrica' : e ? 'dimetrica' : 'trimetrica'; }
var VOCI = [ // spigolo di L mm: rapporto usato
 ['nell\'isometrica unificata (rapporti 1, 1, 1)', [1, 1, 1]], ['nell\'isometrica teorica, senza semplificare i rapporti', [Math.sqrt(2 / 3), Math.sqrt(2 / 3), Math.sqrt(2 / 3)]], ['nella dimetrica pratica (1, ½, 1)', [1, 0.5, 1]], ['nella dimetrica teorica (0,943, 0,471, 0,943)', [2 * Math.SQRT2 / 3, Math.SQRT2 / 3, 2 * Math.SQRT2 / 3]], ['nella cavaliera dimetrica', [1, 0.5, 1]], ['nella planometrica con Z a 2/3', [1, 1, 2 / 3]]];
function genAssi(tipo, st) {
 var x, i, L, V, m, o;
 if (tipo === 'nome') { x = U.pick(SIS); st.V = x.V; st.sis = x.id; m = misura(x.V); o = U.opzioni(x.nome, U.mescola(SIS.map(function (s) { return s.nome; }))); return { tool: 'anome', testo: 'Il cubo ha lo spigolo di 40 mm. Sul foglio gli spigoli lungo X, Y e Z misurano ' + m.p.map(function (k) { return N.fmt(40 * k, 3); }).join(', ') + ' mm. Che assonometria è?', opz: o.opz, ok: o.ok, sis: x.id, sol: x.nota }; }
 if (tipo === 'lunghezza') { x = U.pick(VOCI); do { i = U.rnd(0, 2); } while (i !== 1 && /^nella (dim|cav)/.test(x[0]) && Math.random() < 0.6); L = U.rnd(4, 30) * 5; return { tool: 'alunghezza', testo: 'Uno spigolo di ' + L + ' mm è parallelo all\'asse ' + NASSI[i] + '. Quanto è lungo sul foglio ' + x[0] + ', in scala 1:1?', forma: 'num', atteso: L * x[1][i], tol: 0.01, unita: 'mm', dati: [L, i, x[0]], sol: 'Rapporto lungo ' + NASSI[i] + ' = ' + N.fmt(x[1][i], 3) + '. Lunghezza = ' + L + '·' + N.fmt(x[1][i], 3) + ' = ' + N.fmt(L * x[1][i], 4) + ' mm.' }; }
 if (tipo === 'terzo') { do { V = daAngoli(U.rnd(10, 60), U.rnd(12, 55)); m = misura(V); } while (m.p.some(function (k) { return k < 0.35; })); var p = m.p.map(function (k) { return Math.round(k * 1000) / 1000; }), r = Math.sqrt(2 - p[0] * p[0] - p[1] * p[1]); return { tool: 'aterzo', testo: 'Assonometria ortogonale: il rapporto su X è ' + N.fmt(p[0], 3) + ', quello su Y è ' + N.fmt(p[1], 3) + '. Quanto vale il rapporto su Z?', forma: 'num', atteso: r, tol: 0.01, dati: p, sol: 'In ogni assonometria ortogonale la somma dei quadrati dei tre rapporti è 2. Quindi √(2 − ' + N.fmt(p[0], 3) + '² − ' + N.fmt(p[1], 3) + '²) = ' + N.fmt(r, 3) + '.' }; }
 do { V = daAngoli(U.rnd(12, 60), U.rnd(12, 50)); m = misura(V); } while (m.p.some(function (k) { return k < 0.45; })); L = m.p.map(function (k) { return Math.acos(Math.min(1, Math.sqrt(1 - k * k))) * 180 / PI; }).map(Math.round); i = 90 + Math.asin(1 / Math.tan(L[0] * PI / 180) / Math.tan(L[1] * PI / 180)) * 180 / PI;
 return { tool: 'aangolo', testo: 'Assonometria ortogonale: l\'asse X forma ' + L[0] + '° con la direzione di proiezione, l\'asse Y ' + L[1] + '°. Che angolo formano sul foglio X e Y disegnati?', forma: 'num', atteso: i, tol: 0.01, unita: 'gradi', dati: L, sol: 'γ\' = arccos(−ctg α·ctg β) = arccos(−' + N.fmt(1 / Math.tan(L[0] * PI / 180), 3) + '·' + N.fmt(1 / Math.tan(L[1] * PI / 180), 3) + ') = ' + N.fmt(i, 4) + '°.' };
}
var cubo = null;
function figCubo(V) {
 if (!cubo) cubo = S.scatola(0, 0, 0, 40, 40, 40); var R = S.vista(cubo, V, { soloVisibili: true, senzaAssi: true }), s = F.vista(R, [0, 0]);
 [0, 1, 2].forEach(function (i) { var c = [20, 20, 20], d = V.l[i] > 0 ? 0 : 40; if (Math.abs(V.l[i]) < 0.02) return; c[i] = d; s += segno({ r: V.r, u: V.u }, { k: 'e', t: 'v', i: i, c: A.pr(V, c), r: 20 }, BLU, 0.35); });
 var O = [0, 0]; [[62, 0, 0], [40, 62, 0], [0, 0, 62]].forEach(function (X, i) { var a = X.map(function (x) { return Math.min(x, 40); }), b = A.pr(V, X), z = A.pr(V, a); s += F.linea(z, b, 'f', O, ARANCIO, 0.5) + '<text x="' + (b[0] + (b[0] - z[0]) * 0.22) + '" y="' + (-b[1] - (b[1] - z[1]) * 0.22 + 1.6) + '" text-anchor="middle" font-size="5" font-weight="700" font-family="system-ui,sans-serif" fill="' + ARANCIO + '">' + NASSI[i] + '</text>'; });
 return F.svg(s, [-22, -52, 82, 76], 2, 'style="display:block;width:100%;max-height:52vh"');
}
function toolAssi(el, opts) {
 stile(); var st = U.nuovoStato(); st.V = SIS[0].V; st.sis = 'iso'; st.az = 45; st.inc = 35.3; var fo = h('div', { class: 'carta' }), esito = U.esitoFn('b4', st, opts), pre = h('div', {}), nota = h('div', { class: 'nt', style: 'color:var(--tx)' });
 function gira() { st.V = daAngoli(st.az, st.inc); st.sis = null; upd(); }
 var c1 = U.cursore('Gira attorno a Z', 0, 90, 1, 45, '°', function (v) { st.az = v; gira(); }), c2 = U.cursore('Inclinazione', 0, 90, 0.5, 35.5, '°', function (v) { st.inc = v; gira(); });
 var D = U.struttura(el, 'Un cubo e i suoi assi', [fo, pre, c1, c2, nota], [['nome', 'Che assonometria è?'], ['lunghezza', 'Quanto è lungo?'], ['terzo', 'Terzo rapporto'], ['angolo', 'Angolo tra gli assi']], nuova, 'Rapporti e angoli'); D.root.classList.add('dis');
 function nuova(t) { st.ex = genAssi(t, st); st.ex.tipo = t; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; upd(); }
 function upd() {
  var cop = !!st.ex && !st.esito, m = misura(st.V), t = terne(st.V), sis = SIS.filter(function (s) { return s.id === st.sis; })[0], nome = cop && st.ex.tipo === 'nome';
  fo.innerHTML = figCubo(st.V); pre.innerHTML = ''; SIS.forEach(function (s) { var b = h('button', { class: 'eb' + (s.id === st.sis && !nome ? ' on' : ''), text: s.nome, onclick: function () { st.sis = s.id; st.V = s.V; upd(); } }); b.disabled = nome; pre.appendChild(b); }); [c1, c2].forEach(function (c) { c.input.disabled = nome; });
  nota.textContent = nome ? 'Guarda quali facce restano in vera forma e confronta le lunghezze.' : sis ? sis.nome + ': ' + sis.nota : 'Proiezione ortogonale qualunque: ' + classe(m.p) + '. Gira il cubo e cerca la posizione in cui i tre rapporti sono uguali.';
  D.dati.className = cop ? 'veil' : ''; D.kv.innerHTML = U.kvHtml([['Rapporti X, Y, Z', m.p.map(function (x) { return N.fmt(x, 3); }).join(' · ')], ['Somma dei quadrati', N.fmt(m.quad, 3) + (Math.abs(m.quad - 2) < 1e-6 ? ' (sempre 2: è ortogonale)' : ' (non è 2: è obliqua)')], ['Angolo Y–Z', N.fmt(t[0], 4) + '°'], ['Angolo X–Z', N.fmt(t[1], 4) + '°'], ['Angolo X–Y', N.fmt(t[2], 4) + '°'], ['Cerchi in vera forma', [0, 1, 2].filter(function (i) { var e = A.ellisse({ r: st.V.r, u: st.V.u }, i); return Math.abs(e.a - e.b) < 1e-3; }).map(function (i) { return 'perpendicolari a ' + NASSI[i]; }).join(', ') || 'nessuno']]);
  U.pannelloDomanda(D.qbox, st, st.ex, esito, upd); U.piedeDomanda(D.qbox, st, nuova, function () { st.ex = null; st.esito = null; upd(); });
 }
 upd();
}

/* ================= ovale a quattro centri ================= */
var FACCE = [['Z', 0, 'faccia di sopra (asse Z)'], ['X', PI / 3, 'faccia di destra (asse X)'], ['Y', -PI / 3, 'faccia davanti (asse Y)']];
function ruota(p, a) { return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; }
/* passi della costruzione: punti da cliccare (tutti o uno qualsiasi) */
function passiOvale(D) { var o = A.ovale(D); return [
 { t: '1. Il quadrato circoscritto diventa un rombo di lato D. Clicca i punti medi dei quattro lati: lì il cerchio tocca il quadrato.', P: o.medi, tutti: true, si: 'Giusto: sono i punti di tangenza, e lì si uniranno gli archi.' },
 { t: '2. Clicca un centro degli archi grandi.', P: o.grandi, si: 'Giusto: i centri degli archi grandi sono i due vertici con l\'angolo di 120°. La linea da lì al punto medio opposto è perpendicolare al lato.', no: 'Non è lì. Il centro di un arco tangente a un lato sta sulla perpendicolare al lato nel punto di tangenza: cerca dove si incontrano le due perpendicolari.' },
 { t: '3. Clicca un centro degli archi piccoli.', P: o.piccoli, si: 'Giusto: sta dove la linea dal vertice ottuso al punto medio opposto taglia la diagonale maggiore.', no: 'Non è lì. Deve stare sulla diagonale maggiore e sulla stessa linea che unisce il centro grande al punto di tangenza, così gli archi si raccordano.' }]; }
/* distanza massima e minima tra ovale ed ellisse, misurate lungo il raggio (mm) */
function scarto(D) { var o = A.ovale(D), m = 0, a = D * Math.sqrt(1.5) / 2, b = D * Math.SQRT1_2 / 2; for (var i = 0; i < 720; i++) { var t = i * PI / 360, c = Math.cos(t), s = Math.sin(t), e = 1 / Math.hypot(c / a, s / b), k = Math.abs(o.medi[0][1] / o.medi[0][0]), piccolo = Math.abs(s) < k * Math.abs(c), C = piccolo ? [o.piccoli[0][0] * (c > 0 ? 1 : -1), 0] : [0, (s > 0 ? -1 : 1) * D / 2], R = piccolo ? o.r : o.R, cu = C[0] * c + C[1] * s, z = cu + Math.sqrt(R * R - C[0] * C[0] - C[1] * C[1] + cu * cu); m = Math.max(m, Math.abs(z - e)); } return { max: m, ovMag: o.piccoli[0][0] + o.r, ovMin: o.R - D / 2, elMag: a, elMin: b }; }
function genOvale(tipo) {
 var D = U.rnd(3, 24) * 5, o = A.ovale(D), z = { grande: ['Che raggio hanno i due archi grandi dell\'ovale?', o.R, 'Raggio = dal vertice ottuso al punto medio del lato opposto = altezza del triangolo equilatero di lato D = D·√3/2 = '], piccolo: ['Che raggio hanno i due archi piccoli dell\'ovale?', o.r, 'È un terzo di quello grande: D/(2√3) = '], maggiore: ['Quanto è lungo l\'asse maggiore dell\'ellisse vera, con i rapporti 1, 1, 1?', D * Math.sqrt(1.5), 'L\'asse maggiore è un diametro che non si accorcia; con i rapporti portati a 1 tutto si ingrandisce di √(3/2) = 1,225: '], minore: ['Quanto è lungo l\'asse minore dell\'ellisse vera, con i rapporti 1, 1, 1?', D * Math.SQRT1_2, 'Asse minore = D·√(1/2) = 0,707·D = '] }[tipo];
 return { tool: 'o' + tipo, D: D, testo: 'Cerchio di diametro ' + D + ' mm in assonometria isometrica unificata. ' + z[0], forma: 'num', atteso: z[1], tol: 0.01, unita: 'mm', sol: z[2] + N.fmt(z[1], 4) + ' mm.' };
}
function toolOvale(el, opts) {
 stile(); var st = U.nuovoStato(); st.f = 0; st.passo = 0; st.fatti = []; st.D = 60; st.err = false; st.msg = null; st.vera = false; var fo = h('div', { class: 'carta dis-att' }), testo = h('div', {}), svg = null, esito = U.esitoFn('b4', st, opts), nc = 0;
 var bf = h('div', {}), D = U.struttura(el, 'Dal cerchio all\'ovale', [bf, fo, testo], [['grande', 'Raggio grande'], ['piccolo', 'Raggio piccolo'], ['maggiore', 'Asse maggiore'], ['minore', 'Asse minore']], nuova, 'Misure (D = 60 mm)'); D.root.classList.add('dis');
 function nuova(t) { st.ex = genOvale(t); st.ex.tipo = t; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; upd(); }
 function riparti() { st.passo = 0; st.fatti = []; st.err = false; st.msg = null; st.vera = false; upd(); }
 /* con P si arriva ai vertici e al centro del rombo: i punti medi li deve trovare chi disegna */
 if (g.DISEGNI) g.DISEGNI.mira(fo, { nome: 'Costruzione dell\'ovale', passo: 1, grande: 10, da: function () { return [0, 0]; }, punti: function () { return [[0, 0, 'centro del rombo']].concat(A.ovale(st.D).vertici.map(function (p, i) { p = ruota(p, FACCE[st.f][1]); return [p[0], p[1], 'vertice ' + (i + 1) + ' del rombo']; })); }, dillo: function (p) { return g.DISEGNI.posto(p[0], p[1]) + ' dal centro'; } });
 function clic(q, tol) {
  if (st.passo > 2) return; var ps = passiOvale(st.D)[st.passo], a = FACCE[st.f][1], x = ps.P.map(function (p) { return ruota(p, a); }), i = -1, m = tol; x.forEach(function (p, j) { var d = dist(p, q); if (d < m) { m = d; i = j; } });
  if (i < 0) { st.err = true; st.msg = ['no', ps.no || 'Non è lì: serve il punto medio di un lato del rombo.']; upd(); return; } st.msg = null; if (ps.tutti) { if (st.fatti.indexOf(i) < 0) st.fatti.push(i); if (st.fatti.length < x.length) { upd(); return; } }
  st.msg = ['si', ps.si]; st.passo++; if (st.passo === 3 && opts.onResult) opts.onResult('atlas-b4-ovale-c' + (++nc), !st.err); upd();
 }
 function upd() {
  var o = A.ovale(st.D), a = FACCE[st.f][1], s = '<rect x="-200" y="-200" width="400" height="400" fill="#f6f4ec"/>', O = [0, 0]; function R(p) { return ruota(p, a); } function l(p, q, t, c, w) { s += F.linea(R(p), R(q), t, O, c, w); } function pt(p, c, r) { p = R(p); s += '<circle cx="' + p[0] + '" cy="' + (-p[1]) + '" r="' + (r || 1.1) + '" fill="' + c + '"/>'; } function arco(C, r, p, q, c, w) { var t0 = Math.atan2(p[1] - C[1], p[0] - C[0]), t1 = Math.atan2(q[1] - C[1], q[0] - C[0]); if (t1 < t0) t1 += 2 * PI; s += F.arco({ c: R(C), r: r, a0: t0 + a, a1: t1 + a, tipo: 'v' }, O, c, w); }
  o.vertici.forEach(function (p, i) { l(p, o.vertici[(i + 1) % 4], 'v'); }); l(o.vertici[0], o.vertici[2], 'a'); l(o.vertici[1], o.vertici[3], 'a'); l(o.medi[0], o.medi[2], 'a', GRIGIO); l(o.medi[1], o.medi[3], 'a', GRIGIO);
  if (st.passo > 1) { [[1, 2], [1, 3]].forEach(function (z) { l(o.vertici[z[0]], o.medi[z[1]], 'f', BLU); }); [[3, 0], [3, 1]].forEach(function (z) { l(o.vertici[z[0]], o.medi[z[1]], 'f', BLU); }); o.grandi.forEach(function (p) { pt(p, BLU); }); }
  if (st.passo > 2) { arco(o.grandi[1], o.R, o.medi[0], o.medi[1], VERDE, 0.8); arco(o.grandi[0], o.R, o.medi[2], o.medi[3], VERDE, 0.8); arco(o.piccoli[1], o.r, o.medi[1], o.medi[2], BLU, 0.8); arco(o.piccoli[0], o.r, o.medi[3], o.medi[0], BLU, 0.8); o.piccoli.forEach(function (p) { pt(p, BLU); }); }
  if (st.passo > 0) o.medi.forEach(function (p) { pt(p, VERDE); }); else st.fatti.forEach(function (i) { pt(o.medi[i], VERDE); });
  if (st.vera) { var e = []; for (var i = 0; i <= 120; i++) { var t = i * PI / 60; e.push(R([st.D * Math.sqrt(1.5) / 2 * Math.cos(t), st.D * Math.SQRT1_2 / 2 * Math.sin(t)])); } s += F.curva({ p: e, tipo: 'v' }, O, ROSSO, 0.45); }
  var B = 57; if (!svg) { fo.innerHTML = F.svg(s, [-B, -B * 0.95, B, B * 0.95], 2); svg = fo.firstChild; svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Costruzione dell\'ovale'); svg.addEventListener('click', function (e) { var m = svg.getScreenCTM(); if (!m) return; var p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); clic([p.x, -p.y], Math.max(2, Math.min(4.5, 10 / m.a))); }); } else svg.innerHTML = s;
  bf.innerHTML = ''; FACCE.forEach(function (f, i) { bf.appendChild(h('button', { class: 'eb' + (i === st.f ? ' on' : ''), text: f[2], onclick: function () { st.f = i; riparti(); } })); });
  testo.innerHTML = ''; testo.appendChild(h('div', { style: 'font-size:16px;line-height:1.45;margin:8px 0', text: st.passo < 3 ? passiOvale(st.D)[st.passo].t : '4. Archi grandi (verdi) e piccoli (blu) si uniscono nei punti medi, con la stessa tangente.' })); if (st.msg) testo.appendChild(h('div', { class: 'fbk ' + st.msg[0], text: (st.msg[0] === 'si' ? '✅ ' : '❌ ') + st.msg[1] }));
  testo.appendChild(h('div', {}, [st.passo > 2 ? h('button', { class: 'eb' + (st.vera ? ' on' : ''), text: 'Ellisse vera in rosso', onclick: function () { st.vera = !st.vera; upd(); } }) : null, h('button', { class: 'eb', text: 'Ricomincia', onclick: riparti })])); var z = scarto(st.D); if (st.vera) testo.appendChild(h('div', { class: 'nt', text: 'Scarto massimo ' + N.fmt(z.max, 2) + ' mm su un cerchio di ' + st.D + ' mm: l\'ovale è un po\' più corto e un po\' più largo dell\'ellisse. A mano va bene.' }));
  var cop = !!st.ex && !st.esito; D.dati.className = cop ? 'veil' : ''; D.kv.innerHTML = U.kvHtml(st.passo < 3 ? [['Lato del rombo', st.D + ' mm'], ['Raggi e assi', 'finisci la costruzione']] : [['Raggio grande', N.fmt(o.R, 4) + ' mm'], ['Raggio piccolo', N.fmt(o.r, 4) + ' mm'], ['Asse maggiore', 'ovale ' + N.fmt(2 * z.ovMag, 4) + ', ellisse ' + N.fmt(2 * z.elMag, 4) + ' mm'], ['Asse minore', 'ovale ' + N.fmt(2 * z.ovMin, 4) + ', ellisse ' + N.fmt(2 * z.elMin, 4) + ' mm']]);
  U.pannelloDomanda(D.qbox, st, st.ex, esito, upd); U.piedeDomanda(D.qbox, st, nuova, function () { st.ex = null; st.esito = null; upd(); });
 }
 upd();
}

/* ================= tavole a mano ================= */
var TAVOLE = [
 { c: 'ponte', voce: 'P1.1', k: 'iso' }, { c: 'piastraasola', voce: 'P1.2', k: 'iso' }, { c: 'mensola', voce: 'P1.3', k: 'iso' }, { c: 'boccola', voce: 'P1.4', k: 'cav' }, { c: 'forcella', voce: 'P1.5', k: 'iso' }, { c: 'vu', voce: 'P1.6', k: 'cav' }, { c: 'cavecrociate', voce: 'P1.7', k: 'iso' }, { c: 'leva', voce: 'ex-2025-1', k: 'cav' }];
function pezzoTav(t) { return A.trova(t.c); }
function consegna(t) { var p = pezzoTav(t); return (p.dati || 'Pezzo dato con le tre viste quotate sui quadretti da 5 mm. Ingombro ' + p.dim.join(' × ') + ' mm.') + ' Disegna l\'assonometria ' + (t.k === 'iso' ? 'isometrica (rapporti 1, 1, 1)' : 'cavaliera (Y a 45°, ridotto a metà)') + ' in scala 1:1, senza linee nascoste. Lascia le linee di costruzione fini.'; }
/* misure da controllare col righello sulla tavola finita */
function numeriTav(t) {
 var p = pezzoTav(t), Q = attesa(p, t.k), b = Q.box, o = [['Larghezza totale del disegno', b[2] - b[0]], ['Altezza totale del disegno', b[3] - b[1]]], vis = {}; S.superfici(p.solido).forEach(function (s) { if (s.t !== 'C') return; var i = [0, 1, 2].filter(function (j) { return Math.abs(s.a[j]) > 0.999; })[0]; if (i === undefined || vis[i + '-' + s.r]) return; vis[i + '-' + s.r] = 1; var e = A.ellisse(PR[t.k], i); if (Math.abs(e.a - e.b) < 1e-3) o.push(['Cerchio ⌀' + n1(2 * s.r) + ' perpendicolare a ' + NASSI[i] + ', in vera forma', 2 * s.r]); else { o.push(['Ellisse del ⌀' + n1(2 * s.r) + ' (asse ' + NASSI[i] + '), asse maggiore', 2 * s.r * e.a]); o.push(['stessa ellisse, asse minore', 2 * s.r * e.b]); } }); return o;
}
function stampa(t) {
 var p = pezzoTav(t), f = T.foglio(p, ['A', 'B', 'C'], null), Q = attesa(p, t.k), m = 6, b = Q.box, W = b[2] - b[0] + 2 * m, H = b[3] - b[1] + 2 * m, vert = W < 180 && H > 150, L = vert ? 194 : 281, Hh = vert ? 250 : 168, sc = Math.min(1, L / (f.box[2] - f.box[0] + 16), Hh / (f.box[3] - f.box[1] + 16)) < 1 ? 0.5 : 1, win = g.open('', '_blank'); if (!win) return false;
 function mm(w, a) { return 'style="width:' + w + 'mm;height:' + a + 'mm"'; } var nome = U.esc(p.nome), R = [b[0] - 4, b[1] - 4, b[2] + 4, b[3] + 4], v = treViste(p).replace('<svg ', '<svg ' + mm((f.box[2] - f.box[0] + 16) * sc, (f.box[3] - f.box[1] + 16) * sc) + ' ');
 win.document.write('<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>Tavola – ' + nome + '</title><style>@page{size:A4 ' + (vert ? 'portrait' : 'landscape') + ';margin:7mm}body{font:3.8mm/1.35 system-ui,sans-serif;color:#111;margin:0}section{break-after:page}section:last-child{break-after:auto}h1{font-size:5mm;margin:0 0 1mm}p{margin:0 0 2mm}svg{display:block;overflow:visible}@media print{button{display:none}}</style></head><body><button onclick="print()">Stampa</button><section><h1>' + nome + ' – viste in scala ' + (sc === 1 ? '1:1' : '1:2') + '</h1><p>' + U.esc(consegna(t)) + ' Stampa al 100 %, senza adattare alla pagina.</p>' + v + '</section><section><h1>' + nome + ' – foglio per l\'assonometria</h1><p>' + (t.k === 'iso' ? 'Reticolo isometrico da 5 mm.' : 'Quadretti da 5 mm: la diagonale di un quadretto vale 14,1 mm lungo Y.') + ' Il puntino è lo spigolo in basso a sinistra, davanti, dell\'ingombro.</p>' + F.svg(reticolo(R, t.k) + '<circle cx="0" cy="0" r="0.8" fill="' + BLU + '"/>', b, m, mm(W, H)) + '</section><section><h1>Soluzione – ' + nome + '</h1><p>Sovrapponi i fogli in controluce. ' + U.esc(numeriTav(t).slice(0, 2).map(function (x) { return x[0] + ': ' + n1(x[1]) + ' mm'; }).join('. ')) + '.</p>' + F.svg(F.vista(Q.R, [0, 0]) + '<circle cx="0" cy="0" r="0.8" fill="' + BLU + '"/>', b, m, mm(W, H)) + '</section></body></html>'); win.document.close(); return true;
}
function toolTavole(el) {
 stile(); var st = { t: TAVOLE[0], sol: false }, fo = h('div', { class: 'carta' }), dx = h('div', {}), sel = U.selettore(TAVOLE.map(function (t) { return [t.c, pezzoTav(t).nome + (/cavaliera|isometrica/.test(pezzoTav(t).nome) ? '' : ' (' + NOMI[t.k] + ')')]; }), st.t.c, function (v) { st.t = TAVOLE.filter(function (t) { return t.c === v; })[0]; st.sol = false; upd(); });
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Tavola a mano' }), h('div', { class: 'riga' }, [h('label', { text: 'Tavola' }), sel]), fo]), h('div', { class: 'pan' }, [dx])])]));
 function upd(err) {
  var p = pezzoTav(st.t); fo.innerHTML = st.sol ? F.svg(F.vista(attesa(p, st.t.k).R, [0, 0]), attesa(p, st.t.k).box, 8) : treViste(p); dx.innerHTML = ''; dx.appendChild(h('h3', { text: 'Consegna' })); dx.appendChild(h('div', { style: 'line-height:1.5', text: consegna(st.t) })); if (p.fonte) dx.appendChild(h('div', { class: 'nt', text: 'Fonte: ' + p.fonte + '. Disegno e testo rifatti per il sito.' }));
  dx.appendChild(h('div', { style: 'margin-top:10px' }, [h('button', { class: 'eb prim', text: '🖨 Stampa in scala 1:1', onclick: function () { if (!stampa(st.t)) upd(true); } }), h('button', { class: 'eb', text: st.sol ? 'Torna alle viste' : 'Mostra la soluzione', onclick: function () { st.sol = !st.sol; upd(); } })])); if (err) dx.appendChild(h('div', { class: 'err', text: 'Il browser ha bloccato la finestra di stampa: consenti le finestre popup per questo sito.' }));
  if (st.sol) { dx.appendChild(h('h3', { style: 'margin-top:12px', text: 'Misure da controllare col righello' })); dx.appendChild(h('ul', { class: 'com' }, numeriTav(st.t).map(function (x) { return h('li', { text: x[0] + ': ' + n1(x[1]) + ' mm' }); }))); }
  dx.appendChild(h('div', { class: 'nt', text: 'Si stampano tre fogli: viste, reticolo vuoto e soluzione. Il sito non può giudicare un disegno a matita: confrontalo con la soluzione sovrapponendo i fogli.' }));
 }
 upd();
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'disegna', title: 'Dalle viste all\'assonometria', units: ['d4-8', 'd4-3', 'd4-6'] },
 { id: 'riconosci', title: 'Riconosci il pezzo', units: ['d4-8'] },
 { id: 'assi', title: 'Assi, angoli e rapporti', units: ['d4-2', 'd4-3', 'd4-4', 'd4-6', 'd4-7'] },
 { id: 'ovale', title: 'Dal cerchio all\'ovale', units: ['d4-5'] },
 { id: 'tavole', title: 'Tavole a mano 1:1', units: ['d4-8'] },
 { id: 'rviste', title: 'Viste → assonometria', units: ['d4-8'], nascosto: true }, { id: 'rvista', title: 'Assonometria → vista', units: ['d4-8'], nascosto: true },
 { id: 'anome', title: 'Nome dell\'assonometria', units: ['d4-2'], nascosto: true }, { id: 'alunghezza', title: 'Lunghezza sul foglio', units: ['d4-2'], nascosto: true }, { id: 'aterzo', title: 'Terzo rapporto', units: ['d4-4'], nascosto: true }, { id: 'aangolo', title: 'Angolo tra gli assi', units: ['d4-4'], nascosto: true },
 { id: 'ogrande', title: 'Raggio grande', units: ['d4-5'], nascosto: true }, { id: 'opiccolo', title: 'Raggio piccolo', units: ['d4-5'], nascosto: true }, { id: 'omaggiore', title: 'Asse maggiore', units: ['d4-5'], nascosto: true }, { id: 'ominore', title: 'Asse minore', units: ['d4-5'], nascosto: true }];
var FN = { disegna: toolDisegna, riconosci: toolRiconosci, assi: toolAssi, ovale: toolOvale, tavole: toolTavole };
g.AtlasDisB4 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (FN[opts.tool] || toolDisegna)(a, opts); g.DisBanco.sistema(a); },
 _core: { puntoEl: puntoEl, contorno: contorno, tagliano: tagliano, cassa: cassa, forti: forti, aggancia: aggancia, lungo: lungo, accorcia: accorcia, attesa: attesa, confronta: confronta, commenti: commenti, daMettere: daMettere, cerchi: cerchi, adatto: adatto, ELENCO: ELENCO, delLivello: delLivello, firma: firma, varianti: varianti, genRic: genRic, SIS: SIS, misura: misura, terne: terne, classe: classe, daAngoli: daAngoli, genAssi: genAssi, FACCE: FACCE, ruota: ruota, passiOvale: passiOvale, scarto: scarto, genOvale: genOvale, TAVOLE: TAVOLE, pezzoTav: pezzoTav, consegna: consegna, numeriTav: numeriTav }
};
if (typeof module !== 'undefined') module.exports = g.AtlasDisB4;
})(typeof window !== 'undefined' ? window : globalThis);
