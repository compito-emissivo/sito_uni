/* Disegno tecnico · laboratori del Blocco 9 (slide 7, filettature). Cinque strumenti:
 *  disegna  – figura convenzionale da completare: linee grosse, fini, assi e campitura (UNI EN ISO 6410), con correzione
 *  elica    – madrevite che avanza sulla vite: passo, principi, avanzamento, verso dell'elica
 *  profilo  – profili metrico, Whitworth, trapezio, a dente di sega: misure calcolate dal passo
 *  foro     – foro filettato cieco: foratura, svasatura, maschiatura e profondità da quotare
 *  designa  – leggere e scrivere le designazioni
 * Tutti i risultati sono calcolati; prove in tests/atlante_disegno_b9_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var D = g.DisFilett || req('./filetti.js'), F = g.DisFoglio || req('../core/foglio.js'), T = g.DisTavolo || req('../core/tavolo.js'), U = g.FisUI || req('../../fisica/core/ui.js'), N = g.FisNum || req('../../fisica/core/num.js');
var h = U.h, PI = Math.PI;
function n(x, c) { return N.fmt(x, c || 4); }
function dec(x) { return String(Math.round(x * 1000) / 1000).replace('.', ','); }

/* ================= elica ================= */
/* passo P tra due creste vicine, nf principi: in un giro si avanza di nf·P */
function avanzamento(P, nf, giri) { return P * nf * giri; }
/* punto dell'elica i-esima all'angolo a (asse x verso destra, y in alto, z verso chi guarda): destrorsa se dx */
function elica(R, P, nf, dx, i, a) { return [P * nf * a / (2 * PI) + i * P, R * Math.cos(a), (dx ? 1 : -1) * R * Math.sin(a)]; }
/* posizione della madrevite dopo t secondi a un giro al secondo */
function posDado(P, nf, t) { return avanzamento(P, nf, t); }
function genElica(tipo, st) {
 st.P = U.pick([1.5, 2, 2.5, 3, 4]); st.nf = U.rnd(1, 4); st.dx = Math.random() < 0.5; st.giri = U.rnd(2, 6); var L = st.P * st.nf;
 if (tipo === 'verso') return { tool: 'everso', testo: 'Guarda i filetti nella figura: l\'elica è destrorsa o sinistrorsa?', opz: ['Destrorsa', 'Sinistrorsa'], ok: st.dx ? 0 : 1, sol: st.dx ? 'I filetti visibili scendono da sinistra a destra con l\'asse orizzontale (con l\'asse verticale salgono verso destra): elica destrorsa, si avvita in senso orario.' : 'I filetti visibili salgono da sinistra a destra con l\'asse orizzontale (con l\'asse verticale salgono verso sinistra): elica sinistrorsa, si avvita in senso antiorario. In designazione si aggiunge LH.' };
 if (tipo === 'principi') { st.nf = U.rnd(2, 4); L = st.P * st.nf; return { tool: 'eprin', testo: 'Tra due creste vicine ci sono ' + dec(st.P) + ' mm e in un giro la madrevite avanza di ' + dec(L) + ' mm. Quanti principi ha la vite?', opz: ['1', '2', '3', '4'], ok: st.nf - 1, sol: 'principi = avanzamento / passo del profilo = ' + dec(L) + '/' + dec(st.P) + ' = ' + st.nf + '.' }; }
 return { tool: 'eavanz', testo: 'Vite a ' + st.nf + (st.nf === 1 ? ' principio' : ' principi') + ' con passo del profilo ' + dec(st.P) + ' mm. Di quanto avanza la madrevite in ' + st.giri + ' giri?', forma: 'num', atteso: avanzamento(st.P, st.nf, st.giri), unita: 'mm', sol: 'In un giro si avanza di principi · passo = ' + st.nf + ' · ' + dec(st.P) + ' = ' + dec(L) + ' mm; in ' + st.giri + ' giri ' + dec(L * st.giri) + ' mm.' };
}
var COLF = ['#4dd4ff', '#ffd24a', '#ff6b9a', '#51cf66'];
function toolElica(el, opts) {
 var st = U.nuovoStato(), cv = h('canvas', { class: 'basso' }), esito = U.esitoFn('b9', st, opts), an; st.P = 3; st.nf = 1; st.dx = true; st.giri = 3;
 var cP = U.cursore('Passo del profilo P', 1, 5, 0.5, 3, 'mm', function (v) { st.P = v; upd(); }), cn = U.cursore('Principi', 1, 4, 1, 1, '', function (v) { st.nf = v; upd(); }), cg = U.cursore('Giri', 1, 6, 1, 3, '', function (v) { st.giri = v; upd(); });
 var sv = U.selettore([['d', 'Destrorsa'], ['s', 'Sinistrorsa']], 'd', function (v) { st.dx = v === 'd'; upd(); }); an = U.animazione(st, function () { return st.giri; }, upd);
 var S = U.struttura(el, 'La madrevite gira e avanza', [cv, an, cP, cn, cg, h('div', { class: 'riga' }, [h('label', { text: 'Verso dell\'elica' }), sv]), h('div', { class: 'nt', text: 'Un giro al secondo. Ogni colore è un filetto diverso (un principio); la tacca bianca sul dado fa vedere la rotazione. La vite è ferma.' })], [['avanz', 'Avanzamento'], ['principi', 'Quanti principi?'], ['verso', 'Destra o sinistra?']], nuova, 'Avanzamento');
 function nuova(t) { st.ex = genElica(t, st); st.ex.tipo = t; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; upd(); }
 function disegna(t) {
  var dpr = g.devicePixelRatio || 1, W = cv.clientWidth || 600, H = cv.clientHeight || 300; cv.width = W * dpr; cv.height = H * dpr; var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
  var Lt = Math.max(40, st.P * st.nf * st.giri + 34), k = (W - 24) / Lt, R = Math.min(9, (H / 2 - 26) / 1.75 / k), x0 = 12, y0 = H / 2; function X(x) { return x0 + x * k; } function Y(y) { return y0 - y * k; }
  c.fillStyle = '#1b2650'; c.fillRect(X(0), Y(R), Lt * k, 2 * R * k); c.save(); c.beginPath(); c.rect(X(0), Y(R) - 2, Lt * k, 2 * R * k + 4); c.clip();
  var L = st.P * st.nf; for (var i = 0; i < st.nf; i++) { c.strokeStyle = COLF[i]; c.lineWidth = 2.4; for (var j = -2; j * L < Lt; j++) { c.beginPath(); for (var s = 0; s <= 20; s++) { var a = 2 * PI * j + PI * s / 20 + (st.dx ? 0 : PI), p = elica(R, st.P, st.nf, st.dx, i, a); if (s) c.lineTo(X(p[0]), Y(p[1])); else c.moveTo(X(p[0]), Y(p[1])); } c.stroke(); } }
  c.restore(); var z = 6 + posDado(st.P, st.nf, t), w = 12, a0 = 2 * PI * t * (st.dx ? 1 : -1), Re = R * 1.75; // dado: prisma esagonale che ruota attorno all'asse
  var v = [0, 1, 2, 3, 4, 5].map(function (q) { var b = a0 + q * PI / 3 + 0.3; return [Re * Math.cos(b), Re * Math.sin(b)]; }), ys = v.map(function (q) { return q[0]; }), top = Math.max.apply(null, ys), bot = Math.min.apply(null, ys);
  c.fillStyle = 'rgba(126,160,235,0.42)'; c.strokeStyle = '#dfe7ff'; c.lineWidth = 1.6; c.fillRect(X(z), Y(top), w * k, (top - bot) * k); c.strokeRect(X(z), Y(top), w * k, (top - bot) * k); v.forEach(function (q) { if (q[1] > 0) { c.beginPath(); c.moveTo(X(z), Y(q[0])); c.lineTo(X(z + w), Y(q[0])); c.stroke(); } });
  var m = (v[0][0] + v[1][0]) / 2, mz = (v[0][1] + v[1][1]) / 2; if (mz > 0) { c.fillStyle = '#fff'; c.beginPath(); c.arc(X(z + w / 2), Y(m), 5, 0, 2 * PI); c.fill(); }
  if (t > 0.02) { c.strokeStyle = 'rgba(255,255,255,0.5)'; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(X(6), Y(-Re) + 4); c.lineTo(X(6), Y(-Re) + 22); c.stroke(); c.setLineDash([]); U.freccia(c, X(6), Y(-Re) + 15, X(z), Y(-Re) + 15, '#ffd24a', 2); }
 }
 function upd() {
  var cop = !!st.ex && !st.esito, t = an.tempo(cop); disegna(t === null ? 0 : t); if (st.anim) { S.kv.innerHTML = righe(t); return; }
  cP.set(st.P); cn.set(st.nf); cg.set(st.giri); sv.value = st.dx ? 'd' : 's'; [cP.input, cn.input, cg.input, sv].forEach(function (x) { x.disabled = cop; }); [cP, cn, sv.parentNode].forEach(function (r) { r.className = r.className.replace(' veil', '') + (cop ? ' veil' : ''); }); S.dati.className = cop ? 'veil' : ''; S.kv.innerHTML = righe(t);
  U.pannelloDomanda(S.qbox, st, st.ex, esito, upd); U.piedeDomanda(S.qbox, st, nuova, function () { st.ex = null; st.esito = null; upd(); });
 }
 function righe(t) { var L = st.P * st.nf; return U.kvHtml([['Passo del profilo P', dec(st.P) + ' mm'], ['Principi', String(st.nf)], ['Avanzamento in un giro', st.nf + ' · ' + dec(st.P) + ' = ' + dec(L) + ' mm'], ['Giri fatti', t === null ? '0' : n(t, 3)], ['Spostamento del dado', n(t === null ? 0 : posDado(st.P, st.nf, t), 3) + ' mm']]); }
 g.addEventListener('resize', function () { if (cv.isConnected) upd(); }); upd();
}

/* ================= profili ================= */
/* profilo della vite e della madrevite su un passo, come punti [x/P, y/P]; y = 0 sulla linea media, x da 0 (mezzeria di un vano) a 1 */
var PROFILI = {
 metrica: { nome: 'Metrica ISO', ang: '60°', orig: 'triangolo equilatero', uso: 'viti e bulloni di collegamento' },
 whitworth: { nome: 'Whitworth / gas', ang: '55°', orig: 'triangolo isoscele, creste e fondi arrotondati', uso: 'tubi e raccordi per fluidi (gas); la Whitworth è in disuso' },
 trapezia: { nome: 'Trapezia', ang: '30°', orig: 'trapezio, fianchi inclinati di 15°', uso: 'viti di manovra' },
 sega: { nome: 'A dente di sega', ang: '30° + 3°', orig: 'trapezio asimmetrico', uso: 'manovra con carico forte in un solo verso' }
};
var AC = 0.05; // gioco di fondo della trapezia nella figura, in frazioni di passo
function arcoP(cx, cy, r, a0, a1) { var o = []; for (var i = 0; i <= 10; i++) { var a = a0 + (a1 - a0) * i / 10; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; }
function profilo(tipo) {
 var H = Math.sqrt(3) / 2, z, t;
 if (tipo === 'metrica') { // y riferito alla linea media: vertice basso a −H/2; cresta vite a 3H/8, vano arrotondato r = H/6, cresta madrevite a −H/4
  t = 1 / Math.sqrt(3); var xc = (3 * H / 8 + H / 2) * t, g1 = (H / 4) * t, fondo = arcoP(0, -H / 2 + H / 3, H / 6, -PI / 2, -PI / 6);
  return { vite: fondo.concat([[xc, 3 * H / 8], [1 - xc, 3 * H / 8]], fondo.map(function (p) { return [1 - p[0], p[1]]; }).reverse()), madre: [[0, -H / 4], [g1, -H / 4], [xc, 3 * H / 8], [1 - xc, 3 * H / 8], [1 - g1, -H / 4], [1, -H / 4]] };
 }
 if (tipo === 'whitworth') { var a = 27.5 * PI / 180, Hw = 0.5 / Math.tan(a), r = 0.137329, d = r / Math.sin(a), b = arcoP(0, -Hw / 2 + d, r, -PI / 2, -a), c = arcoP(0.5, Hw / 2 - d, r, PI - a, PI / 2), m = b.concat(c); z = m.concat(m.map(function (p) { return [1 - p[0], p[1]]; }).reverse()); return { vite: z, madre: z }; }
 if (tipo === 'trapezia') { t = Math.tan(PI / 12); var x = function (y) { return 0.25 + y * t; }, f = function (lo, hi) { return [[0, lo], [x(lo), lo], [x(hi), hi], [1 - x(hi), hi], [1 - x(lo), lo], [1, lo]]; }; return { vite: f(-0.25 - AC, 0.25), madre: f(-0.25, 0.25 + AC) }; }
 var e = 0.26384, f1 = 0.75, y0 = -f1 / 2, y1 = f1 / 2, q = f1 * Math.tan(PI / 60), w = f1 * Math.tan(PI / 6); z = [[0, y0], [e / 2, y0], [e / 2 + q, y1], [e / 2 + q + e, y1], [e / 2 + q + e + w, y0], [1, y0]]; return { vite: z, madre: z };
}
function figProfilo(tipo) { // tre passi, scala 30 mm per passo
 var p = profilo(tipo), K = 30, k, v = [], m = [], s; for (k = 0; k < 3; k++) { p.vite.forEach(function (q) { v.push([(q[0] + k) * K, q[1] * K]); }); p.madre.forEach(function (q) { m.push([(q[0] + k) * K, q[1] * K]); }); }
 var A = v.concat([[90, -30], [0, -30]]), B = m.concat([[90, 30], [0, 30]]); s = D.campisci(A, 45, 3).concat(D.campisci(B, 135, 3)).map(function (l) { return F.linea([l[0], l[1]], [l[2], l[3]], 'f', [0, 0], '#8b93a8', 0.18); }).join('') + F.curva({ p: m, tipo: 'v' }, [0, 0], '#1c62d1') + F.curva({ p: v, tipo: 'v' }, [0, 0]) + F.linea([-3, 0], [93, 0], 'a', [0, 0]);
 s += '<g font-size="5" text-anchor="middle"><rect x="60" y="-28.5" width="29" height="7" fill="#f6f4ec"/><text x="74.5" y="-23.2" fill="#1c62d1">madrevite</text><rect x="3" y="21.5" width="14" height="7" fill="#f6f4ec"/><text x="10" y="26.8" fill="#1b2233">vite</text></g>'; return F.svg(s, [0, -30, 90, 30], 3);
}
var GRANDI = [6, 8, 10, 12, 16, 20, 24, 30];
function genProfilo(tipo, st) {
 if (tipo === 'riconosci') { var k = Object.keys(PROFILI), v = U.pick(k); st.p = v; var o = U.opzioni(PROFILI[v].nome, k.filter(function (x) { return x !== v; }).map(function (x) { return PROFILI[x].nome; })); return { tool: 'pric', testo: 'Di quale filettatura è questo profilo?', opz: o.opz, ok: o.ok, sol: PROFILI[v].nome + ': angolo del filetto ' + PROFILI[v].ang + ', ' + PROFILI[v].orig + '. Uso: ' + PROFILI[v].uso + '.' }; }
 if (tipo === 'pollici') { var z = U.pick([8, 10, 11, 12, 14, 16, 18, 19, 20, 28]); st.p = 'whitworth'; return { tool: 'ppol', testo: 'Una filettatura Whitworth ha ' + z + ' filetti per pollice. Quanto vale il passo?', forma: 'num', atteso: 25.4 / z, unita: 'mm', sol: 'P = 25,4/z = 25,4/' + z + ' = ' + n(25.4 / z) + ' mm.' }; }
 if (tipo === 'trapezia') { var dt = U.pick([[20, 4], [30, 6], [40, 7], [50, 8], [60, 9]]), w = U.pick([['di nocciolo della madrevite D_1', dt[0] - dt[1], 'D_1 = d − P'], ['medio d_2', dt[0] - 0.5 * dt[1], 'd_2 = d − 0,5·P']]); st.p = 'trapezia'; return { tool: 'ptra', testo: 'Tr ' + dt[0] + ' × ' + dt[1] + ': quanto vale il diametro ' + w[0] + '?', forma: 'num', tol: 0.005, atteso: w[1], unita: 'mm', sol: w[2] + ' = ' + dec(w[1]) + ' mm.' }; }
 var d = U.pick(GRANDI), M = D.metrica(d), c = U.pick([['medio d_2', M.d2, 'd_2 = d − 0,64952·P'], ['di nocciolo della vite d_3', M.d3, 'd_3 = d − 1,22687·P'], ['di nocciolo della madrevite D_1', M.D1, 'D_1 = d − 1,08253·P']]); st.p = 'metrica'; st.d = d;
 return { tool: 'pmis', testo: 'M' + d + ' a passo grosso, P = ' + dec(M.P) + ' mm. Quanto vale il diametro ' + c[0] + '?', forma: 'num', tol: 0.003, atteso: c[1], unita: 'mm', sol: c[2] + ' = ' + d + ' − ' + c[2].split('− ')[1].split('·')[0] + ' · ' + dec(M.P) + ' = ' + n(c[1], 5) + ' mm.' };
}
function toolProfilo(el, opts) {
 T.stile(); var st = U.nuovoStato(), esito = U.esitoFn('b9', st, opts), fo = h('div', { class: 'carta' }); st.p = 'metrica'; st.d = 10;
 var sp = U.selettore(Object.keys(PROFILI).map(function (k) { return [k, PROFILI[k].nome]; }), 'metrica', function (v) { st.p = v; upd(); }), sd = U.selettore(GRANDI.map(function (d) { return [d, 'M' + d]; }), 10, function (v) { st.d = +v; upd(); }), rd = h('div', { class: 'riga' }, [h('label', { text: 'Diametro (passo grosso)' }), sd]);
 var S = U.struttura(el, 'Sezione del filetto', [h('div', { class: 'riga' }, [h('label', { text: 'Filettatura' }), sp]), fo, rd, h('div', { class: 'nt', text: 'Nero: vite. Blu: madrevite. La linea mista è la linea media: lì pieno e vuoto sono uguali. Nella metrica e nella trapezia si vede il gioco sul fondo della vite.' })], [['riconosci', 'Che profilo è?'], ['misure', 'Diametri della metrica'], ['trapezia', 'Trapezia'], ['pollici', 'Filetti per pollice']], nuova, 'Misure'); S.root.classList.add('dis');
 function nuova(t) { st.ex = genProfilo(t, st); st.ex.tipo = t; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; upd(); }
 function upd() {
  var cop = !!st.ex && !st.esito, Q = PROFILI[st.p], M = D.metrica(st.d); sp.value = st.p; sd.value = st.d; sp.disabled = sd.disabled = cop; sp.parentNode.className = 'riga' + (cop && st.ex.tipo === 'riconosci' ? ' veil' : ''); rd.style.display = st.p === 'metrica' ? '' : 'none'; fo.innerHTML = figProfilo(st.p); S.dati.className = cop ? 'veil' : '';
  var r = [['Angolo del filetto', Q.ang], ['Forma', Q.orig], ['Uso', Q.uso]];
  if (st.p === 'metrica') r = r.concat([['Passo P', dec(M.P) + ' mm'], ['H = 0,86603·P', n(M.H) + ' mm'], ['H_1 = 5/8·H', n(M.H1) + ' mm'], ['h_3 = 17/24·H', n(M.h3) + ' mm'], ['d_2 = d − 0,64952·P', M.d2.toFixed(3).replace('.', ',') + ' mm'], ['D_1 = d − 1,08253·P', M.D1.toFixed(3).replace('.', ',') + ' mm'], ['d_3 = d − 1,22687·P', M.d3.toFixed(3).replace('.', ',') + ' mm'], ['Sezione resistente', n(M.As, 3) + ' mm²']]);
  if (st.p === 'whitworth') r = r.concat([['Passo', 'P = 25,4/z, z = filetti per pollice'], ['H', '0,960491·P'], ['Raggio r', '0,137329·P']]);
  if (st.p === 'trapezia') r = r.concat([['d_2 = D_2', 'd − 0,5·P'], ['D_1', 'd − P'], ['Ricoprimento H_1', '0,5·P']]); if (st.p === 'sega') r = r.concat([['Ricoprimento f_1', '0,75·P'], ['Fianco a 3°', 'porta il carico'], ['Fianco a 30°', 'irrobustisce il filetto']]);
  S.kv.innerHTML = U.kvHtml(r); U.pannelloDomanda(S.qbox, st, st.ex, esito, upd); U.piedeDomanda(S.qbox, st, nuova, function () { st.ex = null; st.esito = null; upd(); });
 }
 upd();
}

/* ================= foro filettato cieco ================= */
/* a = lunghezza di avvitamento: filettatura utile f = a + 3P, profondità del preforo L = f + y (UNI 5710), punta Dp = d − P */
function foro(d, a) { var P = D.PASSO[d], y = D.Y5710[P], f = a + 3 * P; return { d: d, P: P, a: a, f: f, y: y, L: f + y, Dp: d - P }; }
/* stato della lavorazione al tempo t (secondi): profondità forata, svasatura fatta, profondità filettata, utensile { tipo, z } (z = quota della punta, 0 = faccia, negativa dentro; per lo svasatore, cono di 90°, la quota a cui il suo diametro è d) */
var DUR = 8;
function lavora(o, t) {
 function tri(u) { return u < 0.65 ? u / 0.65 : (1 - u) / 0.35; } var A = 14;
 if (t <= 3) { var u = t / 3, z = A - (A + o.L) * tri(u); return { fase: 1, for: Math.max(0, Math.min(o.L, u < 0.65 ? -z : o.L)), sva: 0, fil: 0, ut: { tipo: 'punta', z: z } }; }
 if (t <= 4.6) { u = (t - 3) / 1.6; z = A - A * tri(u); return { fase: 2, for: o.L, sva: u < 0.65 ? Math.max(0, Math.min(1, 1 - z / ((o.d - o.Dp) / 2))) : 1, fil: 0, ut: { tipo: 'svasatore', z: z } }; }
 if (t < DUR) { u = (t - 4.6) / (DUR - 4.6); z = A - (A + o.f) * tri(u); return { fase: 3, for: o.L, sva: 1, fil: Math.max(0, Math.min(o.f, u < 0.65 ? -z : o.f)), ut: { tipo: 'maschio', z: z } }; }
 return { fase: 4, for: o.L, sva: 1, fil: o.f, ut: null };
}
function figForo(o, s, quote) {
 var R = o.d / 2, r = o.Dp / 2, W = 1.7 * o.d, B = -(o.L + r + 8), c = R - r, sv = s.sva * c, p = D.punta(r), z = -s.for, out = '', cont = [], v = function (a, b, t) { out += F.linea(a, b, t || 'v', [0, 0]); };
 if (s.for > 0) cont = [[r + sv, 0], [r, -sv], [r, z], [0, z - p], [-r, z], [-r, -sv], [-r - sv, 0]];
 D.campisci([[-W, 0], [-W, B], [W, B], [W, 0]].concat(cont), 45, 2.8).forEach(function (l) { out += F.linea([l[0], l[1]], [l[2], l[3]], 'f', [0, 0], '#8b93a8', 0.2); });
 if (cont.length) { v([-W, 0], [-r - sv, 0]); v([r + sv, 0], [W, 0]); cont.forEach(function (q, i) { if (i && (Math.abs(q[0] - cont[i - 1][0]) + Math.abs(q[1] - cont[i - 1][1]) > 1e-6)) v(cont[i - 1], q); }); v([-r, z], [r, z]); if (sv) { v([-r - sv, 0], [r + sv, 0]); v([-r, -sv], [r, -sv]); } } else v([-W, 0], [W, 0]);
 v([-W, 0], [-W, B]); v([W, 0], [W, B]); v([-W, B], [W, B]);
 if (s.fil > 0) { [-1, 1].forEach(function (k) { v([k * R, 0], [k * R, -s.fil], 'f'); }); v([-R, -s.fil], [R, -s.fil]); }
 v([0, 18], [0, z - p - 4], 'a');
 if (s.ut) { var zt = s.ut.z, col = '#c9d2e6', q = s.ut.tipo === 'punta' ? [[-r, 40], [-r, zt], [0, zt - p], [r, zt], [r, 40]] : s.ut.tipo === 'svasatore' ? [[-R * 1.3, 40], [-R * 1.3, zt + R * 0.3], [0, zt - R], [R * 1.3, zt + R * 0.3], [R * 1.3, 40]] : [[-r, 40], [-R, 40], [-R, zt + 1.5 * o.P], [-r * 0.95, zt], [r * 0.95, zt], [R, zt + 1.5 * o.P], [R, 40], [r, 40]];
  out += '<path d="M' + q.map(function (k) { return k[0].toFixed(2) + ' ' + (-k[1]).toFixed(2); }).join('L') + 'Z" fill="' + col + '" fill-opacity="0.92" stroke="#4a5470" stroke-width="0.35"/>'; if (s.ut.tipo === 'maschio') for (var y = Math.max(zt + 1.5 * o.P, -80); y < 16; y += o.P) out += F.linea([-R, y], [R, y + o.P / 2], 'f', [0, 0], '#6b7694', 0.25); }
 if (quote) { [[W + 6, o.a, 'a = ' + dec(o.a)], [W + 14, o.f, 'f = ' + dec(o.f)], [W + 22, o.L, 'L = ' + dec(o.L)]].forEach(function (k) { out += F.linea([k[1] === o.a ? W : R, -k[1]], [k[0] + 2, -k[1]], 'f', [0, 0], '#1c62d1', 0.18) + F.linea([k[0], 0], [k[0], -k[1]], 'f', [0, 0], '#1c62d1') + '<path d="M' + k[0] + ' 0l-0.8 3h1.6z" fill="#1c62d1"/><path d="M' + k[0] + ' ' + k[1] + 'l-0.8 -3h1.6z" fill="#1c62d1"/><text transform="translate(' + (k[0] - 1) + ' ' + k[1] / 2 + ') rotate(-90)" font-size="4" text-anchor="middle" fill="#1c62d1">' + k[2] + '</text>'; }); out += F.linea([W, 0], [W + 24, 0], 'f', [0, 0], '#1c62d1', 0.18); }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + [-W - 4, -18, 2 * W + 32, 18 - B + 4].map(function (x) { return x.toFixed(2); }).join(' ') + '">' + out + '</svg>';
}
var FD = [6, 8, 10, 12, 16, 20];
function genForo(tipo, st) {
 st.d = U.pick(FD); st.a = Math.round(st.d * U.pick([1, 1.25, 1.5])); var o = foro(st.d, st.a), P = dec(o.P), in1 = 'M' + o.d + ' a passo grosso, P = ' + P + ' mm. ';
 if (tipo === 'punta') return { tool: 'fpunta', testo: in1 + 'Con quale punta si esegue il preforo?', forma: 'num', tol: 0.004, atteso: o.Dp, unita: 'mm', sol: 'D_p = d − P = ' + o.d + ' − ' + P + ' = ' + dec(o.Dp) + ' mm (la slide 7, p. 76 usa ⌀ 8,5 per M10). In officina si prende la punta commerciale più vicina.' };
 if (tipo === 'filetto') return { tool: 'ffil', testo: in1 + 'La vite entra per ' + o.a + ' mm. Quanto deve essere profonda la filettatura utile?', forma: 'num', tol: 0.004, atteso: o.f, unita: 'mm', sol: 'f = avvitamento + 3·P = ' + o.a + ' + 3 · ' + P + ' = ' + dec(o.f) + ' mm.' };
 if (tipo === 'foro') return { tool: 'fforo', testo: in1 + 'La vite entra per ' + o.a + ' mm. Dalla UNI 5710, per questo passo y = ' + dec(o.y) + ' mm. Quanto deve essere profondo il preforo (parte cilindrica)?', forma: 'num', tol: 0.004, atteso: o.L, unita: 'mm', sol: 'f = ' + o.a + ' + 3 · ' + P + ' = ' + dec(o.f) + ' mm; L = f + y = ' + dec(o.f) + ' + ' + dec(o.y) + ' = ' + dec(o.L) + ' mm. Il cono di 120° resta fuori dalla quota.' };
 var g1 = 'Punta, svasatore, maschio', op = U.opzioni(g1, ['Svasatore, maschio, punta', 'Maschio, punta, svasatore', 'Punta, maschio, svasatore']); return { tool: 'ford', testo: 'In che ordine lavorano gli utensili per un foro filettato con smusso d\'imbocco (slide 7, p. 76)?', opz: op.opz, ok: op.ok, sol: 'Prima si fora, poi si svasa, infine si maschia: lo smusso guida il maschio e toglie la bava.' };
}
var FASI = ['', '1 · Foratura con punta ⌀ ', '2 · Svasatura d\'imbocco', '3 · Maschiatura', 'Foro finito'];
function toolForo(el, opts) {
 T.stile(); var st = U.nuovoStato(), esito = U.esitoFn('b9', st, opts), fo = h('div', { class: 'carta' }), fase = h('div', { style: 'margin:6px 0;font-weight:700' }), an; st.d = 10; st.a = 12;
 var sd = U.selettore(FD.map(function (d) { return [d, 'M' + d]; }), 10, function (v) { st.d = +v; st.a = Math.max(st.d, Math.min(st.a, 1.5 * st.d)); ca.input.min = st.d; ca.input.max = 1.5 * st.d; upd(); }), ca = U.cursore('Lunghezza di avvitamento', 10, 15, 1, 12, 'mm', function (v) { st.a = v; upd(); }); an = U.animazione(st, function () { return DUR; }, upd);
 var S = U.struttura(el, 'Dal pieno al foro filettato', [fo, fase, an, h('div', { class: 'riga' }, [h('label', { text: 'Filettatura' }), sd]), ca, h('div', { class: 'nt', text: 'L\'avvitamento di una vite di collegamento va da 1 a 1,5 volte il diametro (slide 8, p. 4).' })], [['punta', 'Che punta serve?'], ['filetto', 'Profondità del filetto'], ['foro', 'Profondità del foro'], ['ordine', 'Ordine degli utensili']], nuova, 'Quote del foro'); S.root.classList.add('dis');
 function nuova(t) { st.ex = genForo(t, st); st.ex.tipo = t; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; upd(); }
 function upd() {
  var cop = !!st.ex && !st.esito, t = an.tempo(cop), o = foro(st.d, st.a), s = lavora(o, t === null ? DUR : t); fo.innerHTML = figForo(o, s, !cop && t === null); fase.textContent = FASI[s.fase] + (s.fase === 1 ? dec(o.Dp) : ''); if (st.anim) return;
  sd.value = st.d; ca.input.min = st.d; ca.input.max = 1.5 * st.d; ca.set(st.a); sd.disabled = ca.input.disabled = cop; S.dati.className = cop ? 'veil' : '';
  S.kv.innerHTML = U.kvHtml([['Passo P', dec(o.P) + ' mm'], ['Punta D_p = d − P', dec(o.Dp) + ' mm'], ['Avvitamento a', o.a + ' mm (' + n(o.a / o.d, 3) + '·d)'], ['Filettatura f = a + 3P', dec(o.f) + ' mm'], ['y (UNI 5710)', dec(o.y) + ' mm'], ['Preforo L = f + y', dec(o.L) + ' mm'], ['Si quotano', 'M' + o.d + ', f, L. Il cono di 120° no']]);
  U.pannelloDomanda(S.qbox, st, st.ex, esito, upd); U.piedeDomanda(S.qbox, st, nuova, function () { st.ex = null; st.esito = null; upd(); });
 }
 upd();
}

/* ================= designazioni ================= */
function num(s) { return parseFloat(String(s).replace(',', '.')); }
/* pollici: "3/4", "1 1/2", "1½", "2" → numero, o null */
function pollici(s) {
 var FR = { '½': '1/2', '¼': '1/4', '¾': '3/4', '⅛': '1/8', '⅜': '3/8', '⅝': '5/8', '⅞': '7/8' }; s = s.replace(/[½¼¾⅛⅜⅝⅞]/g, function (c) { return ' ' + FR[c]; }).trim(); var m = /^(?:(\d+)\s+)?(\d+)\/(\d+)$/.exec(s); if (m) return +m[3] ? (m[1] ? +m[1] : 0) + m[2] / m[3] : null; return /^\d+$/.test(s) ? +s : null;
}
/* legge una designazione; restituisce { fam, d, P (passo del profilo), L (avanzamento), nf, sin, grosso, note... } oppure null */
function leggi(testo) {
 var s = String(testo).replace(/[×X*]/g, 'x').replace(/[–—−]/g, '-').replace(/\s+/g, ' ').trim(), m, sin = false, nf = 1, q;
 s = s.replace(/^UNI EN ISO 228(-1)?\s*/i, '').replace(/^UNI EN 10226(-\d)?\s*/i, '');
 if ((m = /^G ?([\d ½¼¾⅛⅜⅝⅞\/]+?) ?([AB])?$/.exec(s))) { q = pollici(m[1]); return q ? { fam: 'gas', sigla: 'G', pol: q, classe: m[2] || null, forma: 'cilindrica', tenuta: false, pos: m[2] ? 'esterna' : 'interna' } : null; }
 if ((m = /^R([pc])? ?([\d ½¼¾⅛⅜⅝⅞\/]+)$/.exec(s))) { q = pollici(m[2]); return q ? { fam: 'gas', sigla: 'R' + (m[1] || ''), pol: q, forma: m[1] === 'p' ? 'cilindrica' : 'conica', tenuta: true, pos: m[1] ? 'interna' : 'esterna' } : null; }
 if (/ (LH|sin)$/i.test(s)) { sin = true; s = s.replace(/ (LH|sin)$/i, ''); }
 if ((m = / ?-? ?(\d) ?fil$/i.exec(s))) { nf = +m[1]; s = s.slice(0, m.index); if (!nf) return null; }
 if ((m = /^([\d ½¼¾⅛⅜⅝⅞\/]+) ?W$/.exec(s))) { q = pollici(m[1]); return q ? { fam: 'whitworth', pol: q, d: 25.4 * q, nf: nf, sin: sin } : null; }
 if ((m = /^(\d+(?:[.,]\d+)?) ?Sg([nf])$/.exec(s))) return { fam: 'sega', d: num(m[1]), fine: m[2] === 'f', nf: nf, sin: sin };
 if ((m = /^Tr ?(\d+(?:[.,]\d+)?) ?x ?(\d+(?:[.,]\d+)?)(?: ?\( ?P ?(\d+(?:[.,]\d+)?) ?\))?$/i.exec(s))) { var L = num(m[2]), P = m[3] ? num(m[3]) : L; nf = L / P; if (Math.abs(nf - Math.round(nf)) > 1e-6 || nf < 1) return null; return { fam: 'trapezia', d: num(m[1]), P: P, L: L, nf: Math.round(nf), sin: sin }; }
 if ((m = /^(\d+(?:[.,]\d+)?) ?x ?(\d+(?:[.,]\d+)?) ?M$/.exec(s))) return { fam: 'metrica', d: num(m[1]), P: num(m[2]), L: num(m[2]) * nf, nf: nf, sin: sin, nonUnificata: true };
 if ((m = /^M ?(\d+(?:[.,]\d+)?)(?: ?x ?(?:L ?(\d+(?:[.,]\d+)?) ?-? ?P ?(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)))?$/.exec(s))) {
  var d = num(m[1]), pg = D.PASSO[d] || null; if (m[2]) { nf = num(m[2]) / num(m[3]); if (Math.abs(nf - Math.round(nf)) > 1e-6 || nf < 1) return null; return { fam: 'metrica', d: d, P: num(m[3]), L: num(m[2]), nf: Math.round(nf), sin: sin, grosso: num(m[3]) === pg }; }
  var p = m[4] ? num(m[4]) : pg; return { fam: 'metrica', d: d, P: p, L: p === null ? null : p * nf, nf: nf, sin: sin, grosso: !m[4] || p === pg };
 }
 return null;
}
function descrivi(r) {
 var o = []; if (r.fam === 'gas') { o.push(['Filettatura', 'gas ' + (r.tenuta ? 'a tenuta stagna sul filetto (UNI EN 10226)' : 'non a tenuta stagna sul filetto (UNI EN ISO 228-1)')], ['Elemento', r.pos === 'interna' ? 'interno (madrevite)' : 'esterno (vite)'], ['Forma', r.forma], ['Dimensione', dec(r.pol) + ' pollici: diametro interno teorico del tubo, non quello della filettatura']); if (r.classe) o.push(['Classe di tolleranza', r.classe + (r.classe === 'A' ? ' (più stretta)' : ' (più ampia)')]); return o; }
 if (r.fam === 'whitworth') return [['Filettatura', 'Whitworth (55°), in disuso'], ['Diametro nominale', dec(r.pol) + ' pollici = ' + dec(r.d) + ' mm'], ['Principi', String(r.nf)], ['Elica', r.sin ? 'sinistrorsa' : 'destrorsa']];
 o.push(['Filettatura', { metrica: 'metrica ISO' + (r.nonUnificata ? ' non unificata' : r.grosso ? ' a passo grosso' : ' a passo fine'), trapezia: 'trapezia', sega: 'a dente di sega ' + (r.fine ? 'fine' : 'normale') + ' (UNI ritirata)' }[r.fam]], ['Diametro nominale', dec(r.d) + ' mm']);
 if (r.P) o.push(['Passo del profilo', dec(r.P) + ' mm']); o.push(['Principi', String(r.nf)]); if (r.L) o.push(['Avanzamento in un giro', dec(r.L) + ' mm']); o.push(['Elica', r.sin ? 'sinistrorsa (si avvita in senso antiorario)' : 'destrorsa']); return o;
}
function genDesigna(tipo) {
 var d = U.pick([10, 12, 16, 20, 24]), P = U.pick(D.FINI[d]), pg = D.PASSO[d], o, s;
 if (tipo === 'leggi') { var v = U.pick(['fine', 'multi', 'tr', 'grosso']), nf = U.rnd(2, 3);
  if (v === 'grosso') return { tool: 'dleg', testo: 'M' + d + ': quanto vale il passo?', forma: 'num', tol: 0.002, atteso: pg, unita: 'mm', sol: 'Senza indicazione il passo è quello grosso: per M' + d + ' vale ' + dec(pg) + ' mm (slide 7, p. 24).' };
  if (v === 'fine') return { tool: 'dleg', testo: 'M' + d + ' × ' + dec(P) + ' LH: di quanto avanza la vite in 4 giri?', forma: 'num', tol: 0.002, atteso: 4 * P, unita: 'mm', sol: 'Il numero dopo × è il passo, ' + dec(P) + ' mm; un solo principio, quindi 4 · ' + dec(P) + ' = ' + dec(4 * P) + ' mm. LH cambia il verso, non il passo.' };
  if (v === 'multi') return { tool: 'dleg', testo: 'M' + d + ' × L' + dec(P * nf) + ' – P' + dec(P) + ': quanti principi ha?', forma: 'num', tol: 0.002, atteso: nf, unita: '', sol: 'L = avanzamento, P = passo del profilo: ' + dec(P * nf) + '/' + dec(P) + ' = ' + nf + ' principi.' };
  var tr = U.pick([[30, 6], [40, 7], [50, 8]]); return { tool: 'dleg', testo: 'Tr ' + tr[0] + ' × ' + tr[1] * nf + '(P' + tr[1] + '): quanti principi ha?', forma: 'num', tol: 0.002, atteso: nf, unita: '', sol: 'Fuori parentesi c\'è lo spostamento per giro, tra parentesi il passo del profilo: ' + tr[1] * nf + '/' + tr[1] + ' = ' + nf + '.' }; }
 if (tipo === 'gas') { s = U.pick([['filettatura esterna conica a tenuta stagna', 'R'], ['filettatura interna cilindrica a tenuta stagna', 'Rp'], ['filettatura interna conica a tenuta stagna', 'Rc'], ['filettatura interna non a tenuta stagna', 'G']]); o = U.opzioni(s[1] + ' 1 1/2', ['R', 'Rp', 'Rc', 'G'].map(function (x) { return x + ' 1 1/2'; })); return { tool: 'dgas', testo: 'Gas da 1 1/2 pollici, ' + s[0] + ': come si designa?', opz: o.opz, ok: o.ok, sol: 'R: esterna, sempre conica. Rp: interna cilindrica (parallela). Rc: interna conica. G: gas non a tenuta sul filetto, cilindrica.' }; }
 var k = U.rnd(0, 3), q = [['a passo fine ' + dec(P) + ', elica destra', 'M' + d + ' × ' + dec(P), ['M' + d + ' × ' + dec(P) + ' LH', 'M' + d, 'Tr ' + d + ' × ' + dec(P)]], ['a passo fine ' + dec(P) + ', elica sinistra', 'M' + d + ' × ' + dec(P) + ' LH', ['M' + d + ' × ' + dec(P), 'M' + d + ' LH', 'M' + d + ' × L' + dec(P)]], ['a due principi, passo del profilo ' + dec(P), 'M' + d + ' × L' + dec(2 * P) + ' – P' + dec(P), ['M' + d + ' × L' + dec(P) + ' – P' + dec(2 * P), 'M' + d + ' × ' + dec(2 * P), 'M' + d + ' × ' + dec(P) + ' LH']], ['a passo grosso, elica sinistra', 'M' + d + ' LH', ['M' + d, 'M' + d + ' × L' + dec(pg), 'Tr ' + d + ' × ' + dec(pg)]]][k];
 o = U.opzioni(q[1], q[2]); return { tool: 'dscr', testo: 'Metrica ISO, diametro nominale ' + d + ' mm, ' + q[0] + ': come si designa?', opz: o.opz, ok: o.ok, sol: q[1] + '. Il passo grosso non si scrive; L è l\'avanzamento, P il passo del profilo; LH indica l\'elica sinistra.' };
}
var ESEMPI = ['M10', 'M10 × 0,75', 'M20 × L3 – P1,5', 'M12 × 1,25 LH', '10 × 0,5 M', '3/4 W', 'G 1 1/2 A', 'Rp 1 1/2', 'Rc 1 1/2', 'R 1 1/2', 'Tr 50 × 24(P8) LH', '80 Sgn 2 fil sin'];
function toolDesigna(el, opts) {
 var st = U.nuovoStato(), esito = U.esitoFn('b9', st, opts), inp = h('input', { type: 'text', value: 'M20 × L3 – P1,5', 'aria-label': 'designazione', style: 'width:100%;max-width:320px;font-size:18px', 'data-grezzo': '1' }), err = h('div', { class: 'err' }); inp.oninput = function () { upd(); };
 var S = U.struttura(el, 'Scrivi una designazione', [inp, err, h('div', { style: 'margin-top:8px' }, ESEMPI.map(function (e) { return h('button', { class: 'eb', text: e, onclick: function () { inp.value = e; st.ex = null; st.esito = null; upd(); } }); })), h('div', { class: 'nt', text: 'Le slide mostrano anche la scrittura più vecchia (M10 2 fil, M10 sin): quella attuale usa L e P per i principi e LH per l\'elica sinistra.' })], [['scrivi', 'Come si designa?'], ['leggi', 'Che cosa significa?'], ['gas', 'Sigle del gas']], nuova, 'Che cosa vuol dire');
 function nuova(t) { st.ex = genDesigna(t); st.ex.tipo = t; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; upd(); }
 function upd() { var r = leggi(inp.value), cop = !!st.ex && !st.esito; err.textContent = r ? '' : 'Non la riconosco: prova come negli esempi qui sotto.'; S.dati.className = cop ? 'veil' : ''; S.kv.innerHTML = r ? U.kvHtml(descrivi(r)) : ''; U.pannelloDomanda(S.qbox, st, st.ex, esito, upd); U.piedeDomanda(S.qbox, st, nuova, function () { st.ex = null; st.esito = null; upd(); }); }
 upd();
}

/* ================= figure da completare ================= */
var SCELTE = [['vite', 'Vite di fianco'], ['estremita', 'Vite dall\'estremità'], ['passante', 'Foro passante in sezione'], ['cieco', 'Foro cieco in sezione'], ['alto', 'Foro visto dall\'alto'], ['nascosto', 'Foro non in vista'], ['avvitata', 'Vite nel foro, in sezione']];
function toolDisegna(el, opts) {
 var k = 0; D.monta(el, { titolo: 'Completa la filettatura', scelte: SCELTE, genera: function (t) { return D.gira(D.CASI[t](U.pick([16, 20, 24])), U.rnd(0, 3)); }, onEsito: function (ok) { if (opts.onResult) opts.onResult('atlas-b9-disegna-' + (++k), ok); }, nota: 'Il diametro di nocciolo è disegnato a 0,8·d, come si fa a mano. Per le filettature nascoste si segue la slide 7, p. 58: cresta e fondo a tratti fini.' });
}

var TOOLS = [
 { id: 'disegna', title: 'Completa la filettatura', units: ['d7-6'] }, { id: 'elica', title: 'Elica, passo e principi', units: ['d7-2'] }, { id: 'profilo', title: 'Profili a confronto', units: ['d7-3'] }, { id: 'foro', title: 'Foro filettato cieco', units: ['d7-8'] }, { id: 'designa', title: 'Leggi e scrivi le designazioni', units: ['d7-3', 'd7-4'] },
 { id: 'everso', title: 'Verso dell\'elica', units: ['d7-2'], nascosto: true }, { id: 'eprin', title: 'Numero di principi', units: ['d7-2'], nascosto: true }, { id: 'eavanz', title: 'Avanzamento', units: ['d7-2'], nascosto: true },
 { id: 'pric', title: 'Riconosci il profilo', units: ['d7-5'], nascosto: true }, { id: 'ppol', title: 'Filetti per pollice', units: ['d7-4'], nascosto: true }, { id: 'ptra', title: 'Filettatura trapezia', units: ['d7-5'], nascosto: true }, { id: 'pmis', title: 'Diametri della metrica', units: ['d7-3'], nascosto: true },
 { id: 'fpunta', title: 'Punta per il preforo', units: ['d7-8'], nascosto: true }, { id: 'ffil', title: 'Profondità del filetto', units: ['d7-8'], nascosto: true }, { id: 'fforo', title: 'Profondità del foro', units: ['d7-8'], nascosto: true }, { id: 'ford', title: 'Ordine degli utensili', units: ['d7-8'], nascosto: true },
 { id: 'dleg', title: 'Leggere una designazione', units: ['d7-3'], nascosto: true }, { id: 'dscr', title: 'Scrivere una designazione', units: ['d7-3'], nascosto: true }, { id: 'dgas', title: 'Sigle del gas', units: ['d7-4'], nascosto: true }
];
var FN = { disegna: toolDisegna, elica: toolElica, profilo: toolProfilo, foro: toolForo, designa: toolDesigna };
g.AtlasDisB9 = { version: '1.0', tools: TOOLS, mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (FN[opts.tool] || toolDisegna)(a, opts); g.DisBanco.sistema(a); },
 _core: { avanzamento: avanzamento, elica: elica, posDado: posDado, genElica: genElica, profilo: profilo, PROFILI: PROFILI, genProfilo: genProfilo, foro: foro, lavora: lavora, DUR: DUR, figForo: figForo, genForo: genForo, leggi: leggi, descrivi: descrivi, genDesigna: genDesigna, pollici: pollici, ESEMPI: ESEMPI, SCELTE: SCELTE, TOOLS: TOOLS } };
if (typeof module !== 'undefined') module.exports = g.AtlasDisB9;
})(typeof window !== 'undefined' ? window : globalThis);
