/* Disegno tecnico · laboratori del Blocco 13 (slide 10 ed esercitazione 10): tolleranze dimensionali e accoppiamenti. Otto strumenti:
 *  prova     – esercizio da compito: scostamenti, zone da disegnare trascinando i bordi, tipo, sistema, condizioni; si stampa
 *  vivo      – foro e albero dal vivo: si cambiano classi e diametri effettivi, l'albero entra nel foro
 *  posizioni – le posizioni da c a u attorno alla linea dello zero
 *  tabelle   – leggere le tabelle IT e degli scostamenti fondamentali, casella per casella
 *  sigla     – dagli scostamenti alla classe ISO
 *  progetto  – date le condizioni, scegliere le classi (tutte le soluzioni valide sono accettate)
 *  lotto     – montaggio di un lotto di pezzi: distribuzione dei giochi e delle interferenze
 *  calibro   – calibri passa / non passa: buono, da ripassare, da scartare
 * Valori da iso.js (DisTol). Prove in tests/atlante_disegno_b13_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var O = g.DisTol || req('./iso.js'), T = g.DisTavolo || req('../core/tavolo.js'), U = g.FisUI || req('../../fisica/core/ui.js'), N = g.FisNum || req('../../fisica/core/num.js');
var h = U.h, um = O.um, VERDE = '#0f7040', ROSSO = '#c2255c', BLU = '#1c62d1', INCH = '#1b2233', ARANCIO = '#e8590c', ARANT = '#b84300';
var NOMI = { gioco: 'con gioco', interferenza: 'con interferenza', incerto: 'incerto' };
var SIST = { foro: 'foro base', albero: 'albero base', entrambi: 'foro base e albero base insieme (H/h)', nessuno: 'nessuno dei due' };
var DIAM = [5, 8, 10, 12, 15, 16, 20, 24, 25, 28, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 110];
/* accoppiamenti raccomandati delle slide 38–41 */
var RACC = 'H11/c11 H9/d9 H8/d8 H8/e8 H8/f7 H8/f8 H7/f6 H7/f7 H7/g6 H6/g5 H6/h5 H7/h6 H7/k6 H7/m6 H7/n6 H6/n5 H8/n8 H7/p6 H6/p5 H7/r6 H7/s6 H7/u7 C11/h11 D9/h9 F8/h7 G7/h6 K7/h6 N7/h6 P7/h6 S7/h6 U7/h6'.split(' ');

/* ================= svolgimenti scritti ================= */
function dash(f) { return f[0] + '–' + f[1] + ' mm'; }
function par(x) { return x < 0 ? '(' + um(x) + ')' : um(x).replace('+', ''); }
function num(x) { return um(x).replace('+', ''); }
/* come si trovano i due scostamenti di una classe */
function passiClasse(D, s) {
 var c = O.classe(D, s), S = c.foro ? 'ES' : 'es', I = c.foro ? 'EI' : 'ei', o = (c.foro ? 'Foro' : 'Albero') + ' ⌀' + num(D) + ' ' + s + ': fascia ' + dash(O.fascia(D)) + ', IT' + c.grado + ' = ' + num(O.it(D, c.grado)) + ' µm. ', l = c.lettera, d = c.fond.delta;
 if (c.fond.quale === 'sim') o += 'Posizione ' + l + ': zona simmetrica, ' + S + ' = ' + um(c.sup) + ' µm, ' + I + ' = ' + um(c.inf) + ' µm.';
 else {
  var fv = d ? num(c.fond.v - d) + ' + Δ = ' + num(c.fond.v - d) + ' + ' + d + ' = ' + um(c.fond.v) : um(c.fond.v), nota = d ? ', con Δ = IT' + c.grado + ' − IT' + (c.grado - 1) + ' = ' + d : '';
  o += c.fond.quale === 'sup' ? 'Posizione ' + l + ': ' + S + ' = ' + fv + ' µm' + nota + '; ' + I + ' = ' + S + ' − IT = ' + num(c.sup) + ' − ' + num(c.t) + ' = ' + um(c.inf) + ' µm.'
   : 'Posizione ' + l + ': ' + I + ' = ' + fv + ' µm; ' + S + ' = ' + I + ' + IT = ' + num(c.inf) + ' + ' + num(c.t) + ' = ' + um(c.sup) + ' µm.';
 }
 return o + ' Limiti: ' + O.dmm(D, c.inf) + ' e ' + O.dmm(D, c.sup) + ' mm.';
}
function passiCond(c) {
 var F = c.F, A = c.A, o = [];
 if (c.tipo === 'gioco') { o.push('La zona del foro sta tutta sopra quella dell\'albero: accoppiamento con gioco.'); o.push('G_min = EI − es = ' + num(F.inf) + ' − ' + par(A.sup) + ' = ' + num(c.Gmin) + ' µm (foro minimo, albero massimo).'); o.push('G_max = ES − ei = ' + num(F.sup) + ' − ' + par(A.inf) + ' = ' + num(c.Gmax) + ' µm (foro massimo, albero minimo).'); }
 else if (c.tipo === 'interferenza') { o.push('La zona dell\'albero sta tutta sopra quella del foro: accoppiamento con interferenza.'); o.push('I_min = ei − ES = ' + num(A.inf) + ' − ' + par(F.sup) + ' = ' + num(c.Imin) + ' µm (albero minimo, foro massimo).'); o.push('I_max = es − EI = ' + num(A.sup) + ' − ' + par(F.inf) + ' = ' + num(c.Imax) + ' µm (albero massimo, foro minimo).'); }
 else { o.push('Le due zone si sovrappongono in parte: accoppiamento incerto.'); o.push('G_max = ES − ei = ' + num(F.sup) + ' − ' + par(A.inf) + ' = ' + num(c.Gmax) + ' µm (foro massimo, albero minimo).'); o.push('I_max = es − EI = ' + num(A.sup) + ' − ' + par(F.inf) + ' = ' + num(c.Imax) + ' µm (albero massimo, foro minimo).'); }
 o.push('Controllo: ' + (c.tipo === 'gioco' ? 'G_max − G_min' : c.tipo === 'interferenza' ? 'I_max − I_min' : 'G_max + I_max') + ' = ' + num(c.gmax - c.gmin) + ' µm = IT foro + IT albero (' + num(F.t) + ' + ' + num(A.t) + ').');
 return o;
}
function svolgi(D, f, a) { var c = O.accoppia(D, f, a); return [passiClasse(D, f), passiClasse(D, a)].concat(passiCond(c), ['Sistema: ' + SIST[c.sistema] + '.']).join('\n'); }

/* ================= disegni ================= */
var ID = 0;
function trama(id, col, dir) { return '<pattern id="' + id + '" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(' + dir + ')"><rect width="7" height="7" fill="' + col + '" fill-opacity="0.13"/><line x1="0" y1="0" x2="0" y2="7" stroke="' + col + '" stroke-width="1.6"/></pattern>'; }
function tx(x, y, s, o) { o = o || {}; return '<text x="' + r1(x) + '" y="' + r1(y) + '" font-size="' + (o.f || 13) + '" fill="' + (o.c || INCH) + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + (o.b ? ' font-weight="700"' : '') + (o.alone ? ' stroke="#f6f4ec" stroke-width="4" paint-order="stroke"' : '') + ' font-family="system-ui,sans-serif">' + s + '</text>'; }
function r1(x) { return Math.round(x * 100) / 100; }
function ln(x0, y0, x1, y1, w, c, d) { return '<line x1="' + r1(x0) + '" y1="' + r1(y0) + '" x2="' + r1(x1) + '" y2="' + r1(y1) + '" stroke="' + (c || INCH) + '" stroke-width="' + (w || 1) + '"' + (d ? ' stroke-dasharray="' + d + '"' : '') + '/>'; }
function rc(x, y, w, hh, f, s, sw) { return '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(Math.max(hh, 0)) + '" fill="' + f + '" stroke="' + (s || 'none') + '" stroke-width="' + (sw || 1.6) + '"/>'; }
function quota(x, y0, y1, nome, v, c) { // quota verticale tra due livelli, scritta a destra
 var a = Math.min(y0, y1), b = Math.max(y0, y1), s = '', fuori = b - a < 20;
 function p(y, d) { return '<path d="M' + r1(x) + ' ' + r1(y) + 'l-3.2 ' + 8 * d + 'h6.4z" fill="' + c + '"/>'; }
 s += fuori ? ln(x, a - 16, x, a, 1.2, c) + ln(x, b, x, b + 16, 1.2, c) + p(a, -1) + p(b, 1) : ln(x, a, x, b, 1.2, c) + p(a, 1) + p(b, -1);
 var y = (a + b) / 2; return s + '<text x="' + (x + 7) + '" y="' + r1(y - 1) + '" font-size="13" font-weight="700" fill="' + (c === ARANCIO ? ARANT : c) + '" stroke="#f6f4ec" stroke-width="4" paint-order="stroke" font-family="system-ui,sans-serif">' + nome[0] + '<tspan font-size="10" dy="3">' + nome.slice(1) + '</tspan><tspan x="' + (x + 7) + '" dy="12" font-size="13">' + num(v) + '</tspan></text>';
}
/* zone di tolleranza in scala; o: { quote, nomi: [foro, albero], R: metà campo fissa, maniglie, griglia } */
var ZW = 440, ZH = 300, ZX = { F: 82, A: 192, w: 78 };
function scalaZone(F, A, R) { var su = R || Math.max(F.sup, A.sup, 0), giu = R ? -R : Math.min(F.inf, A.inf, 0), m = (su - giu) * 0.02, k = (ZH - 74) / (su - giu + 2 * m); return { y: function (v) { return 37 + (su + m - v) * k; }, v: function (y) { return su + m - (y - 37) / k; }, k: k, su: su, giu: giu }; }
function zone(D, F, A, o) {
 o = o || {}; var S = scalaZone(F, A, o.R), y = S.y, id = 'tol' + (++ID), s = '<defs>' + trama(id + 'f', VERDE, 45) + trama(id + 'a', ROSSO, -45) + '</defs>', y0 = y(0), scritte = '';
 if (o.griglia) { var p = o.R <= 40 ? 10 : o.R <= 100 ? 20 : o.R <= 200 ? 50 : 100; for (var q = -Math.floor(o.R / p) * p; q <= o.R; q += p) s += ln(44, y(q), ZW - 8, y(q), 0.5, '#b9bfce') + tx(39, y(q) + 4, um(q), { f: 11, a: 'end', c: '#5a6480' }); }
 s += ln(44, 14, 44, ZH - 14, 1.2) + '<path d="M44 8l-4 10h8z" fill="' + INCH + '"/>' + tx(50, 18, '+ µm', { f: 12 }) + tx(50, ZH - 8, '−', { f: 14 }) + ln(o.griglia ? 44 : 34, y0, ZW - 8, y0, 1.8, ARANCIO) + (o.griglia ? '' : tx(30, y0 + 5, '0', { f: 14, a: 'end', b: 1, c: ARANT }));
 s += tx(ZW - 8, y0 - 5, 'linea dello zero', { f: 11, a: 'end', c: ARANT }).replace('<text', o.quote ? '<text opacity="0"' : '<text');
 [[F, ZX.F, 'f', VERDE, 0], [A, ZX.A, 'a', ROSSO, 1]].forEach(function (z) {
  var a = y(z[0].sup), b = y(z[0].inf), n = (o.nomi || [F.sigla, A.sigla])[z[4]], alt = b - a;
  s += rc(z[1], a, ZX.w, alt, 'url(#' + id + z[2] + ')', z[3], 1.8);
  if (alt > 19) s += rc(z[1] + ZX.w / 2 - 17, (a + b) / 2 - 9, 34, 18, '#f6f4ec') + tx(z[1] + ZX.w / 2, (a + b) / 2 + 5, n, { a: 'middle', b: 1, f: 14, c: z[3] }); else s += tx(z[1] - 5, (a + b) / 2 + 5, n, { a: 'end', b: 1, f: 14, c: z[3] });
  scritte += tx(z[1] + ZX.w / 2, a - 5, um(z[0].sup), { a: 'middle', f: 13, alone: 1 }) + tx(z[1] + ZX.w / 2, b + 14, um(z[0].inf), { a: 'middle', f: 13, alone: 1 });
  if (o.maniglie) [a, b].forEach(function (yy) { s += '<circle cx="' + (z[1] + ZX.w) + '" cy="' + r1(yy) + '" r="7" fill="#fff" stroke="' + z[3] + '" stroke-width="2.4"/>'; });
 });
 if (o.quote) {
  var c = O.condizioni(F, A), xs = [306, 374], L = c.tipo === 'gioco' ? [['Gmin', F.inf, A.sup, c.Gmin], ['Gmax', F.sup, A.inf, c.Gmax]] : c.tipo === 'interferenza' ? [['Imin', A.inf, F.sup, c.Imin], ['Imax', A.sup, F.inf, c.Imax]] : [['Gmax', F.sup, A.inf, c.Gmax], ['Imax', A.sup, F.inf, c.Imax]];
  L.forEach(function (q, i) { [q[1], q[2]].forEach(function (v) { var daF = v === F.sup || v === F.inf; s += ln((daF ? ZX.F : ZX.A) + ZX.w, y(v), xs[i] + 4, y(v), 0.7, '#5a6480'); }); s += quota(xs[i], y(q[1]), y(q[2]), q[0], q[3], q[0][0] === 'G' ? BLU : ARANCIO); });
 }
 return s + scritte; // per ultime: nessuna linea le attraversa
}
function svg(s, w, hh, extra) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (w || ZW) + ' ' + (hh || ZH) + '" ' + (extra || '') + '>' + s + '</svg>'; }
/* foro e albero in sezione con gli scostamenti ingranditi; p = 0 fuori, 1 montato */
function sezione(F, A, xf, xa, p) {
 var W = 440, H = 190, cy = 95, R = 46, m = Math.max(Math.abs(F.sup), Math.abs(F.inf), Math.abs(A.sup), Math.abs(A.inf), 1), k = 15 / m, rf = R + xf * k, ra = R + xa * k, id = 'sez' + (++ID), x = 20 + 170 * p, s = '<defs>' + trama(id, VERDE, 45) + '</defs>';
 s += rc(230, 12, 120, cy - rf - 12, 'url(#' + id + ')', INCH) + rc(230, cy + rf, 120, H - 12 - cy - rf, 'url(#' + id + ')', INCH) + ln(230, cy - rf, 230, cy + rf, 1.6) + ln(350, cy - rf, 350, cy + rf, 1.6);
 s += rc(x, cy - ra, 190, 2 * ra, '#dfe5f2', ROSSO, 2);
 var x0 = Math.max(230, x), x1 = Math.min(350, x + 190); if (ra > rf && x1 > x0) s += rc(x0, cy - ra, x1 - x0, ra - rf, ARANCIO, 'none') + rc(x0, cy + rf, x1 - x0, ra - rf, ARANCIO, 'none');
 s += ln(230, cy - R, 350, cy - R, 0.8, ARANCIO, '4 3') + ln(230, cy + R, 350, cy + R, 0.8, ARANCIO, '4 3') + ln(8, cy, W - 8, cy, 0.9, '#5a6480', '16 3 2 3');
 return s + tx(x + 12, cy - 8, 'albero', { f: 13, c: ROSSO, b: 1 }) + tx(358, 30, 'foro', { f: 13, c: VERDE, b: 1 }) + tx(358, 178, 'nominale: a tratti', { f: 9.5, c: ARANT });
}
function finta(sup, inf, sigla) { return { sup: sup, inf: inf, sigla: sigla }; }

/* ================= domande ================= */
function caso(filtro) { for (var i = 0; i < 400; i++) { var D = U.pick(DIAM), s = U.pick(RACC).split('/'), c = O.accoppia(D, s[0], s[1]); if (c && (!filtro || filtro(c, D, s))) return { D: D, f: s[0], a: s[1], c: c }; } return { D: 25, f: 'H7', a: 'g6', c: O.accoppia(25, 'H7', 'g6') }; }
var TIPI3 = ['con gioco', 'con interferenza', 'incerto'];
function genVivo(tipo, st) {
 var q = caso(function (c, D, s) { return tipo !== 'sistema' || !(s[0][0] === 'H' && s[1][0] === 'h'); }), c = q.c, nome = '⌀' + q.D + ' ' + q.f + '/' + q.a; st.D = q.D; st.f = q.f; st.a = q.a;
 if (tipo === 'tipo') return { tool: 'vtipo', testo: 'Che accoppiamento è ' + nome + '?', opz: TIPI3, ok: TIPI3.indexOf(NOMI[c.tipo]), sol: svolgi(q.D, q.f, q.a).split('\n').slice(0, 3).join(' ') };
 if (tipo === 'sistema') return { tool: 'vsis', testo: nome + ': quale sistema di accoppiamento è?', opz: ['Foro base', 'Albero base'], ok: c.sistema === 'foro' ? 0 : 1, sol: 'Foro base = foro in posizione H (EI = 0), albero base = albero in posizione h (es = 0).' };
 var v = c.tipo === 'gioco' ? [['Gmin', 'il gioco minimo'], ['Gmax', 'il gioco massimo']] : c.tipo === 'interferenza' ? [['Imin', 'l\'interferenza minima'], ['Imax', 'l\'interferenza massima']] : [['Gmax', 'il gioco massimo'], ['Imax', 'l\'interferenza massima']], w = U.pick(v);
 return { tool: 'vcond', testo: nome + ' è un accoppiamento ' + NOMI[c.tipo] + '. Foro: ' + um(c.F.sup) + ' / ' + um(c.F.inf) + ' µm; albero: ' + um(c.A.sup) + ' / ' + um(c.A.inf) + ' µm. Quanto vale ' + w[1] + '?', forma: 'num', atteso: c[w[0]], tol: 0.001, unita: 'µm', sol: passiCond(c).join(' ') };
}
var LETT = 'c d e f g h js k m n p r s u'.split(' ');
function dove(c) { return c.sup === 0 || c.inf === 0 ? 3 : c.inf > 0 ? 0 : c.sup < 0 ? 1 : 2; }
var DOVE = ['Tutta sopra la linea dello zero', 'Tutta sotto la linea dello zero', 'A cavallo della linea dello zero', 'Appoggiata alla linea dello zero'];
function genPos(tipo, st) {
 var c, l; do { st.D = U.pick([10, 16, 25, 40, 60, 100]); st.foro = Math.random() < 0.5; st.n = U.pick([6, 7, 8]); l = U.pick(LETT); if (st.foro) l = l.toUpperCase(); c = O.classe(st.D, l + st.n); } while (!c || (tipo === 'fond' && c.fond.quale === 'sim')); st.l = l;
 var chi = (st.foro ? 'un foro' : 'un albero') + ' ⌀' + st.D + ' ' + l + st.n;
 if (tipo === 'fond') { var S = st.foro ? 'ES' : 'es', I = st.foro ? 'EI' : 'ei'; return { tool: 'pfond', testo: 'Per ' + chi + ', quale scostamento danno le tabelle (quello fondamentale)?', opz: ['Il superiore, ' + S, 'L\'inferiore, ' + I], ok: c.fond.quale === 'sup' ? 0 : 1, sol: 'È il limite più vicino alla linea dello zero: ' + (c.fond.quale === 'sup' ? S : I) + ' = ' + um(c.fond.v) + ' µm. L\'altro si trova con IT' + st.n + ' = ' + O.it(st.D, st.n) + ' µm: ' + um(c.fond.quale === 'sup' ? c.inf : c.sup) + '.' }; }
 return { tool: 'pdove', testo: 'Dove sta la zona di tolleranza di ' + chi + '?', opz: DOVE, ok: dove(c), sol: 'Scostamenti ' + um(c.sup) + ' / ' + um(c.inf) + ' µm. Fori: da A a G sopra, H appoggiata; alberi: da a a g sotto, h appoggiata. Dopo JS e js i versi si scambiano.' };
}
var CON = { // classi usate nelle domande: posizioni comuni con gradi previsti
 a: 'd8 d9 e7 e8 f6 f7 f8 g5 g6 h6 h7 h8 h9 k6 m6 n6 p6 r6 s6'.split(' '), f: 'D9 E8 F7 F8 G6 G7 H6 H7 H8 H9 K7 M7 N7 P7 R7 S7'.split(' ')
};
function genClasse() { var foro = Math.random() < 0.4, s = U.pick(foro ? CON.f : CON.a), D = U.pick(DIAM); return { D: D, s: s, c: O.classe(D, s) }; }
function genSigla() { var q = genClasse(); q.val = O.riconosci(q.D, q.c.sup, q.c.inf, q.c.foro); return q; }

/* progetto: condizioni ricavate da un accoppiamento raccomandato con un po' di margine */
function soluzioni(e) {
 var o = []; O.consigliate(true).forEach(function (f) { O.consigliate(false).forEach(function (a) {
  if (e.base === 'foro' ? !/^H\d/.test(f) : !/^h\d/.test(a)) return; var c = O.accoppia(e.D, f, a); if (c && buona(e, c)) o.push({ f: f, a: a, c: c, t: c.F.t + c.A.t }); }); });
 return o.sort(function (x, y) { return y.t - x.t; });
}
function buona(e, c) { return c.gmax <= e.max && c.gmin >= e.min && c.tipo === e.tipo; }
function genProgetto() {
 for (;;) {
  var q = caso(function (c) { return c.sistema !== 'entrambi' && c.sistema !== 'nessuno'; }), c = q.c, m = Math.max(2, Math.round((c.gmax - c.gmin) * 0.08)), e = { D: q.D, base: c.sistema, tipo: c.tipo, max: c.gmax + U.rnd(0, m), min: c.gmin - U.rnd(0, m) };
  if (c.tipo === 'gioco' && e.min < 0) e.min = 0; if (c.tipo === 'interferenza' && e.max > 0) e.max = 0; var s = soluzioni(e); if (s.length && s.length <= 12) { e.sol = s; return e; }
 }
}
function chiede(e) {
 return e.tipo === 'gioco' ? 'gioco minimo almeno ' + num(e.min) + ' µm, gioco massimo non oltre ' + num(e.max) + ' µm' : e.tipo === 'interferenza' ? 'interferenza minima almeno ' + num(-e.max) + ' µm, interferenza massima non oltre ' + num(-e.min) + ' µm' : 'accoppiamento incerto, gioco massimo non oltre ' + num(e.max) + ' µm, interferenza massima non oltre ' + num(-e.min) + ' µm';
}

/* lotto: u = 0 al minimo materiale, 1 al massimo materiale */
var DIST = { normale: ['Centrate (normale, σ = IT/6)', 0.5, 1 / 6], massimo: ['Spostate verso il massimo materiale', 0.7, 0.12], uniforme: ['Uniformi in tutta la zona', 0.5, 1e3] };
function densita(d, u) { var p = DIST[d]; return Math.exp(-0.5 * Math.pow((u - p[1]) / p[2], 2)); }
function estrai(d, rnd) { rnd = rnd || Math.random; for (;;) { var u = rnd(); if (rnd() < densita(d, u)) return u; } }
function reale(c, u) { return c.foro ? c.sup - u * c.t : c.inf + u * c.t; }
/* probabilità di interferenza (albero più grande del foro), per integrazione */
function probInterf(c, d) {
 var n = 400, w = [], tot = 0, cum = [0], i, p = 0; for (i = 0; i < n; i++) { w.push(densita(d, (i + 0.5) / n)); tot += w[i]; cum.push(tot); }
 for (i = 0; i < n; i++) { var x = reale(c.F, (i + 0.5) / n), u = Math.max(0, Math.min(1, (x - c.A.inf) / c.A.t)) * n, k = Math.min(n - 1, Math.floor(u)); p += w[i] * (1 - (cum[k] + (u - k) * w[k]) / tot); }
 return p / tot;
}
var QUANTE = ['Nessuna', 'Meno della metà', 'Più della metà', 'Tutte'];
function genLotto(st) {
 var q, p; do { q = caso(); st.dist = U.pick(['normale', 'massimo', 'uniforme']); p = probInterf(q.c, st.dist); } while ((p > 0.42 && p < 0.58) || (q.c.tipo === 'incerto' && (p < 0.02 || p > 0.98)) || (q.c.tipo !== 'incerto' && Math.random() < 0.6));
 st.D = q.D; st.f = q.f; st.a = q.a;
 return { tool: 'lotto', testo: 'Lotto di ⌀' + q.D + ' ' + q.f + '/' + q.a + ': foro ' + um(q.c.F.sup) + ' / ' + um(q.c.F.inf) + ', albero ' + um(q.c.A.sup) + ' / ' + um(q.c.A.inf) + ' µm. Dimensioni effettive: ' + DIST[st.dist][0].toLowerCase() + '. Quante coppie hanno interferenza?', opz: QUANTE, ok: q.c.tipo === 'gioco' ? 0 : q.c.tipo === 'interferenza' ? 3 : p < 0.5 ? 1 : 2,
  sol: q.c.tipo === 'incerto' ? 'Accoppiamento incerto: in media il ' + Math.round(100 * p) + ' % delle coppie ha interferenza. Conta quanto si sovrappongono le zone e dove cadono le dimensioni effettive.' : 'Accoppiamento ' + NOMI[q.c.tipo] + ': vale per ogni coppia di pezzi in tolleranza, qualunque sia la distribuzione.' };
}

/* calibri */
function verdetto(c, x) { return x > c.sup ? (c.foro ? 'scarto' : 'ripasso') : x < c.inf ? (c.foro ? 'ripasso' : 'scarto') : 'buono'; }
var ESITI = ['Buono', 'Da ripassare', 'Da scartare'], VE = { buono: 0, ripasso: 1, scarto: 2 };
/* i due lati del calibro: passa = massimo materiale, non passa = minimo materiale */
function calibro(c) { return c.foro ? { passa: c.inf, non: c.sup } : { passa: c.sup, non: c.inf }; }
function entra(c, x) { var k = calibro(c); return c.foro ? { passa: x >= k.passa, non: x > k.non } : { passa: x <= k.passa, non: x < k.non }; }
function genCalibro(tipo, st) {
 var q = genClasse(), c = q.c, dove = U.rnd(0, 2), x; do { x = dove === 0 ? c.sup + U.rnd(2, 15) : dove === 1 ? c.inf - U.rnd(2, 15) : c.inf + U.rnd(1, Math.max(1, Math.floor(c.t) - 1)); } while (x === c.sup || x === c.inf); st.D = q.D; st.s = q.s; st.x = x; st.D0 = null;
 var chi = (c.foro ? 'Foro' : 'Albero') + ' ⌀' + q.D + ' ' + q.s, k = calibro(c), e = entra(c, x), at = c.foro ? 'tampone' : 'forcella';
 if (tipo === 'misura') return { tool: 'cmis', testo: chi + ', limiti ' + O.dmm(q.D, c.inf) + ' e ' + O.dmm(q.D, c.sup) + ' mm. Si misura ' + O.dmm(q.D, x) + ' mm. Che fine fa il pezzo?', opz: ESITI, ok: VE[verdetto(c, x)], sol: spiega(c) };
 if (tipo === 'lati') { var o = U.opzioni(O.dmm(q.D, k.passa) + ' mm', [O.dmm(q.D, k.non) + ' mm', O.dmm(q.D, k.passa + (c.foro ? -c.t : c.t)) + ' mm', O.dmm(q.D, k.non + (c.foro ? c.t : -c.t)) + ' mm']); return { tool: 'clati', testo: chi + ' (' + um(c.sup) + ' / ' + um(c.inf) + ' µm), calibro a ' + at + '. Quanto misura il lato PASSA?', opz: o.opz, ok: o.ok, sol: 'Il lato PASSA controlla il massimo materiale: per un foro la dimensione minima, per un albero la massima. Il lato NON PASSA misura ' + O.dmm(q.D, k.non) + ' mm.' }; }
 return { tool: 'cgauge', testo: chi + ', calibro a ' + at + '. Il lato PASSA ' + (e.passa ? 'passa' : 'non passa') + ', il lato NON PASSA ' + (e.non ? 'passa' : 'non passa') + '. Che fine fa il pezzo?', opz: ESITI, ok: VE[verdetto(c, x)], sol: spiega(c) };
}
function spiega(c) { return c.foro ? 'Foro troppo piccolo (il PASSA non entra): c\'è ancora materiale da togliere, si ripassa. Foro troppo grande (il NON PASSA entra): si scarta. Buono: entra solo il PASSA.' : 'Albero troppo grande (il PASSA non lo abbraccia): c\'è ancora materiale da togliere, si ripassa. Albero troppo piccolo (passa anche il NON PASSA): si scarta. Buono: passa solo nel PASSA.'; }

/* ================= interfacce: pezzi comuni ================= */
var CSS = '.tol-t{overflow:auto;max-height:340px;border:1px solid var(--bd);border-radius:8px;margin:6px 0}.tol-t table{border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums;width:100%}.tol-t th,.tol-t td{border:1px solid var(--bd);padding:5px 7px;text-align:center;white-space:nowrap}.tol-t th{background:#1a2342;color:var(--hd,#9fb4ff);position:sticky;top:0;z-index:1}.tol-t th.tol-r{left:0;z-index:0}.tol-t thead th.tol-r{z-index:2}.tol-t td.tol-c{padding:0}.tol-c button{display:block;width:100%;min-width:28px;padding:5px 7px;border:0;background:none;color:inherit;font:inherit;cursor:pointer}.tol-c button:hover{background:#33406e}.tol-t td.tol-ok{background:var(--ok);color:#06281a;font-weight:700}.tol-t td.tol-no{background:var(--rv);color:#2b1400}' +
 '.tol-in{display:grid;grid-template-columns:auto 1fr;gap:6px 10px;align-items:center;margin:8px 0}.fis .tol-in input[type=text]{width:100%;max-width:130px}@media (max-width:999px){.fis .tol-prima{order:-1}}.tol-riga{display:flex;gap:8px;align-items:center}';
function stile() { T.stile(); if (!document.getElementById('tol-css')) { var s = h('style', { id: 'tol-css' }); s.textContent = CSS; document.head.appendChild(s); } }
function selClasse(foro, val, on) {
 var L = 'c d e f g h js j k m n p r s t u'.split(' ').map(function (l) { return foro ? l.toUpperCase() : l; }), c = O.leggi(val), a = U.selettore(L.map(function (l) { return [l, l]; }), c.lettera, m), b = U.selettore([5, 6, 7, 8, 9, 10, 11].map(function (n) { return [n, n]; }), c.grado, m);
 a.setAttribute('aria-label', 'posizione ' + (foro ? 'del foro' : 'dell\'albero')); b.setAttribute('aria-label', 'grado ' + (foro ? 'del foro' : 'dell\'albero')); function m() { on(a.value + b.value); }
 var s = h('span', { style: 'white-space:nowrap' }, [a, b]); s.set = function (v) { var q = O.leggi(v); a.value = q.lettera; b.value = q.grado; }; s.blocca = function (x) { a.disabled = b.disabled = !!x; }; return s;
}
function dom(st, gen) { return function (t) { st.ex = gen(t, st); st.ex.tipo = t; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; }; }
function piede(D, st, nuova, esito, upd) { U.pannelloDomanda(D.qbox, st, st.ex, esito, upd); U.piedeDomanda(D.qbox, st, nuova, function () { st.ex = null; st.esito = null; upd(); }); }
/* caselle delle tabelle */
function cellaF(D, l) { var foro = l === l.toUpperCase(), k = l.toLowerCase(), f; if (foro && 'kmn'.indexOf(k) >= 0 && D > 3) { f = O.fondamentale(D, l, 7); return num(f.v - f.delta) + '+Δ'; } f = O.fondamentale(D, l, foro && 'prstu'.indexOf(k) >= 0 ? 8 : 6); return f ? um(f.v) : ''; }
function tabella(tipo, foro, clic, segni) { // tipo 'it' | 'sc'
 var R = (tipo === 'it' ? O.FASCE : O.FINI), C = tipo === 'it' ? [5, 6, 7, 8, 9, 10, 11] : 'c d e f g h k m n p r s t u'.split(' ').map(function (l) { return foro ? l.toUpperCase() : l; }), tb = h('tbody', {});
 R.forEach(function (f, i) { if (f > 250) return; var r = h('tr', {}, [h('th', { class: 'tol-r', style: 'position:sticky', text: (i ? R[i - 1] : 0) + '–' + f })]); C.forEach(function (c) { var s = tipo === 'it' ? String(O.it(f, c)) : cellaF(f, c), k = f + '|' + c, cl = segni && segni[k]; r.appendChild(h('td', { class: (clic ? 'tol-c ' : '') + (cl === true ? 'tol-ok' : cl === false ? 'tol-no' : ''), text: clic ? '' : s || '·' }, [clic ? h('button', { 'data-premi': (i ? R[i - 1] : 0) + '–' + f + ', ' + (tipo === 'it' ? 'IT' : '') + c + ': ' + (s || 'vuota'), text: s || '·', onclick: function () { clic(f, c, k); } }) : null])); }); tb.appendChild(r); });
 return h('div', { class: 'tol-t' }, [h('table', {}, [h('thead', {}, [h('tr', {}, [h('th', { class: 'tol-r', text: 'oltre–fino a' })].concat(C.map(function (c) { return h('th', { text: (tipo === 'it' ? 'IT' : '') + c }); })))]), tb])]);
}
function campoNum(et, val, on) { var i = h('input', { type: 'text', value: val || '', 'aria-label': et, inputmode: 'text' }); i.oninput = function () { on(i.value); }; return i; }

/* ================= esercizio da compito ================= */
function campoFisso(c) { var m = Math.max(Math.abs(c.F.sup), Math.abs(c.F.inf), Math.abs(c.A.sup), Math.abs(c.A.inf)) * 1.15; return [40, 60, 80, 100, 150, 200, 300, 400, 600].filter(function (x) { return x >= m; })[0] || 1000; }
function chiavi(c) { return c.tipo === 'gioco' ? ['Gmin', 'Gmax'] : c.tipo === 'interferenza' ? ['Imin', 'Imax'] : ['Gmax', 'Imax']; }
function correggiProva(c, r) { // r: { ES, EI, es, ei, tipo, sis, v1, v2 } numeri; restituisce { chiave: ok }
 var k = chiavi(c); function e(a, b) { return a !== null && a !== undefined && Math.abs(a - b) < 0.05; }
 return { ES: e(r.ES, c.F.sup), EI: e(r.EI, c.F.inf), es: e(r.es, c.A.sup), ei: e(r.ei, c.A.inf), tipo: r.tipo === c.tipo, sis: r.sis === c.sistema, v1: r.tipo === c.tipo && e(r.v1, c[k[0]]), v2: r.tipo === c.tipo && e(r.v2, c[k[1]]) };
}
function datiProva(D, s) { var c = O.classe(D, s), f = c.fond, n = c.foro ? (f.quale === 'sup' ? 'ES' : 'EI') : (f.quale === 'sup' ? 'es' : 'ei'); return c.lettera + ': ' + n + ' = ' + (f.delta ? num(f.v - f.delta) + ' + Δ' : um(f.v)); }
function stampaProva(e) {
 var win = g.open('', '_blank'), c = e.c, R = campoFisso(c), nome = '⌀' + e.D + ' ' + e.f + '/' + e.a; if (!win) return false; var vuoto = '', p = R <= 40 ? 10 : R <= 100 ? 20 : R <= 200 ? 50 : 100, S = scalaZone(c.F, c.A, R), q;
 for (q = -Math.floor(R / p) * p; q <= R; q += p) vuoto += ln(44, S.y(q), ZW - 8, S.y(q), q ? 0.5 : 1.6, q ? '#b9bfce' : INCH) + tx(39, S.y(q) + 4, um(q), { f: 11, a: 'end' }); vuoto += ln(44, 14, 44, ZH - 14, 1.2) + tx(50, 14, '+ µm', { f: 12 });
 win.document.write('<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>Accoppiamento ' + nome + '</title><style>@page{size:A4;margin:15mm}body{font:4mm/1.5 system-ui,sans-serif;color:#111;margin:0}section{break-after:page}section:last-child{break-after:auto}h1{font-size:5.5mm;margin:0 0 3mm}svg{width:170mm;display:block;margin:4mm 0}p{margin:2mm 0}@media print{button{display:none}}</style></head><body><button onclick="print()">Stampa</button><section><h1>Accoppiamento ' + nome + '</h1><p>Determina i valori massimi e minimi di foro e albero, rappresenta le zone di tolleranza, di\' tipo e sistema di accoppiamento e calcola le condizioni limite.</p><p>Dati: IT' + c.F.grado + ' = ' + O.it(e.D, c.F.grado) + ' µm; IT' + c.A.grado + ' = ' + O.it(e.D, c.A.grado) + ' µm; ' + datiProva(e.D, e.f) + ' µm; ' + datiProva(e.D, e.a) + ' µm.' + (c.F.fond.delta ? ' Δ = IT' + c.F.grado + ' − IT' + (c.F.grado - 1) + ' = ' + c.F.fond.delta + ' µm.' : '') + '</p>' + svg(vuoto) +
  '</section><section><h1>Soluzione – ' + nome + '</h1>' + svolgi(e.D, e.f, e.a).split('\n').map(function (x) { return '<p>' + U.esc(x).replace(/([GI])_(min|max)/g, '$1<sub>$2</sub>') + '</p>'; }).join('') + svg(zone(e.D, c.F, c.A, { quote: true })) + '</section></body></html>'); win.document.close(); return true;
}
function toolProva(el, opts) {
 stile(); var st = { n: 0, punti: { ok: 0, tot: 0 }, tab: false }, fo = h('div', { class: 'carta', 'data-lente': 'mano', style: 'touch-action:none', 'data-altrove': 'scrivi gli scostamenti nelle caselle: il disegno li segue' }), sx = h('div', {}), dx = h('div', {}), presa = null, inp = {};
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [sx, fo, h('div', { class: 'nt', text: 'Trascina i cerchietti per spostare i bordi delle zone (1 µm alla volta), oppure scrivi gli scostamenti a destra: disegno e numeri vanno insieme.' })]), h('div', { class: 'pan' }, [dx])])]));
 function nuova() { var q = caso(function (c, D, s) { return s[1].indexOf('js') < 0; }); q.R = campoFisso(q.c); st.e = q; st.r = { ES: '', EI: '', es: '', ei: '', tipo: null, sis: null, v1: '', v2: '' }; st.esito = null; upd(); }
 function val(k, d) { var v = N.numero(st.r[k]); return v === null ? d : Math.max(-st.e.R, Math.min(st.e.R, v)); }
 function zz() { var R = st.e.R; return { F: finta(val('ES', R * 0.6), val('EI', R * 0.35)), A: finta(val('es', -R * 0.35), val('ei', -R * 0.6)) }; }
 function figura() { var z = zz(), e = st.e; if (st.esito) fo.innerHTML = svg(zone(e.D, e.c.F, e.c.A, { quote: true })); else fo.innerHTML = svg(zone(e.D, z.F, z.A, { R: e.R, maniglie: true, griglia: true, nomi: [e.f, e.a] })); }
 function punto(ev) { var s = fo.querySelector('svg'), m = s.getScreenCTM(); return [(ev.clientX - m.e) / m.a, (ev.clientY - m.f) / m.d]; }
 fo.addEventListener('pointerdown', function (ev) {
  if (st.esito) return; var p = punto(ev), z = zz(), S = scalaZone(z.F, z.A, st.e.R), M = [['ES', ZX.F, z.F.sup], ['EI', ZX.F, z.F.inf], ['es', ZX.A, z.A.sup], ['ei', ZX.A, z.A.inf]].filter(function (m) { return p[0] > m[1] - 12 && p[0] < m[1] + ZX.w + 14; }); if (!M.length) return;
  M.sort(function (a, b) { return Math.abs(S.y(a[2]) - p[1]) - Math.abs(S.y(b[2]) - p[1]); }); if (Math.abs(S.y(M[0][2]) - p[1]) > 34) return;
  presa = { k: M[0][0], d: S.y(M[0][2]) - p[1], S: S }; ['ES', 'EI', 'es', 'ei'].forEach(function (k, i) { if (st.r[k] === '' && k.charAt(0) === presa.k.charAt(0)) metti(k, Math.round([z.F.sup, z.F.inf, z.A.sup, z.A.inf][i])); }); try { fo.setPointerCapture(ev.pointerId); } catch (x) { /* dito già alzato */ } ev.preventDefault();
 });
 function metti(k, v) { st.r[k] = um(v); if (inp[k]) inp[k].value = st.r[k]; }
 fo.addEventListener('pointermove', function (ev) { if (!presa) return; var v = Math.round(presa.S.v(punto(ev)[1] + presa.d)), z = zz(), R = st.e.R; v = Math.max(-R, Math.min(R, v)); if (presa.k === 'ES') v = Math.max(v, z.F.inf); if (presa.k === 'EI') v = Math.min(v, z.F.sup); if (presa.k === 'es') v = Math.max(v, z.A.inf); if (presa.k === 'ei') v = Math.min(v, z.A.sup); metti(presa.k, v); figura(); });
 ['pointerup', 'pointercancel'].forEach(function (n) { fo.addEventListener(n, function () { presa = null; }); });
 function scelta(k, voci) { var r = h('div', {}); voci.forEach(function (v) { var on = st.r[k] === v[0], b = h('button', { class: 'eb' + (on ? ' on' : ''), text: v[1], onclick: function () { if (st.esito) return; st.r[k] = v[0]; if (k === 'tipo') { st.r.v1 = ''; st.r.v2 = ''; } upd(); } }); r.appendChild(b); }); return r; }
 function upd() {
  var e = st.e, c = e.c, C = st.esito; sx.innerHTML = ''; dx.innerHTML = ''; inp = {};
  sx.appendChild(h('h3', { text: 'Esercizio da compito' })); sx.appendChild(h('div', { style: 'font-size:20px;font-weight:700;margin-bottom:4px', text: '⌀' + e.D + ' ' + e.f + '/' + e.a })); sx.appendChild(h('div', { class: 'nt', style: 'margin:0 0 8px;color:var(--tx);font-size:14px', text: 'Trova gli scostamenti limite, disegna le zone, poi tipo, sistema e condizioni.' + (st.tab ? ' Qui i dati li cerchi tu nelle tabelle.' : ' Dati: IT' + c.F.grado + ' = ' + O.it(e.D, c.F.grado) + ' µm, IT' + c.A.grado + ' = ' + O.it(e.D, c.A.grado) + ' µm; ' + datiProva(e.D, e.f) + ' µm; ' + datiProva(e.D, e.a) + ' µm.' + (c.F.fond.delta ? ' Δ = IT' + c.F.grado + ' − IT' + (c.F.grado - 1) + ' = ' + c.F.fond.delta + ' µm.' : '')) }));
  function seg(k) { return C ? (C[k] ? '✅' : '❌') : ''; }
  dx.appendChild(h('h3', { text: '1 · Scostamenti limite (µm)' })); var gr = h('div', { class: 'tol-in' });
  [['ES', 'Foro ' + e.f + ', superiore ES'], ['EI', 'Foro ' + e.f + ', inferiore EI'], ['es', 'Albero ' + e.a + ', superiore es'], ['ei', 'Albero ' + e.a + ', inferiore ei']].forEach(function (q) { var i = campoNum(q[1], st.r[q[0]], function (v) { st.r[q[0]] = v; figura(); }); i.disabled = !!C; inp[q[0]] = i; gr.appendChild(h('label', { text: q[1] })); gr.appendChild(h('div', { class: 'tol-riga' }, [i, h('span', { text: seg(q[0]) })])); }); dx.appendChild(gr);
  dx.appendChild(h('h3', { text: '2 · Tipo di accoppiamento ' + seg('tipo') })); dx.appendChild(scelta('tipo', [['gioco', 'Con gioco'], ['interferenza', 'Con interferenza'], ['incerto', 'Incerto']]));
  dx.appendChild(h('h3', { style: 'margin-top:10px', text: '3 · Sistema ' + seg('sis') })); dx.appendChild(scelta('sis', [['foro', 'Foro base'], ['albero', 'Albero base'], ['entrambi', 'Tutti e due (H/h)']]));
  dx.appendChild(h('h3', { style: 'margin-top:10px', text: '4 · Condizioni (µm)' }));
  if (!st.r.tipo) dx.appendChild(h('div', { class: 'nt', text: 'Scegli prima il tipo: da quello dipende che cosa calcolare.' }));
  else { var k = chiavi({ tipo: st.r.tipo }), n = { Gmin: 'Gioco minimo', Gmax: 'Gioco massimo', Imin: 'Interferenza minima', Imax: 'Interferenza massima' }, g2 = h('div', { class: 'tol-in' }); ['v1', 'v2'].forEach(function (v, i) { var ip = campoNum(n[k[i]], st.r[v], function (x) { st.r[v] = x; }); ip.disabled = !!C; g2.appendChild(h('label', { text: n[k[i]] })); g2.appendChild(h('div', { class: 'tol-riga' }, [ip, h('span', { text: seg(v) })])); }); dx.appendChild(g2); }
  var msg = h('div', { class: 'err' });
  if (!C) dx.appendChild(h('button', { class: 'eb prim', text: 'Verifica', onclick: function () {
   var r = {}, manca = false; ['ES', 'EI', 'es', 'ei', 'v1', 'v2'].forEach(function (q) { r[q] = N.numero(st.r[q]); if (r[q] === null) manca = true; }); r.tipo = st.r.tipo; r.sis = st.r.sis;
   if (manca || !r.tipo || !r.sis) { msg.textContent = 'Completa tutti e quattro i passi: scostamenti (0 compreso), tipo, sistema, condizioni.'; return; }
   st.esito = correggiProva(c, r); var ok = Object.keys(st.esito).every(function (q) { return st.esito[q]; }); st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b13-prova-' + (++st.n), ok); upd(); } }));
  else { var giu = Object.keys(C).filter(function (q) { return C[q]; }).length; dx.appendChild(h('div', { class: 'fbk ' + (giu === 8 ? 'si' : 'no'), text: giu === 8 ? '✅ Tutto giusto' : '❌ ' + giu + ' risposte giuste su 8' })); svolgi(e.D, e.f, e.a).split('\n').forEach(function (x) { dx.appendChild(h('div', { class: 'nt', style: 'color:var(--tx);font-size:14px', text: x })); }); }
  dx.appendChild(msg);
  dx.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb' + (C ? ' prim' : ''), text: 'Altro esercizio', onclick: nuova }), h('button', { class: 'eb', text: st.tab ? 'Mostra i dati' : 'Nascondi i dati, uso le tabelle', onclick: function () { st.tab = !st.tab; upd(); } }), h('button', { class: 'eb', text: '🖨 Stampa', onclick: function () { if (!stampaProva(e)) msg.textContent = 'Il browser ha bloccato la finestra di stampa: consenti le finestre popup per questo sito.'; } }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Tutti giusti: ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
  if (st.tab) { dx.appendChild(h('h3', { style: 'margin-top:12px', text: 'Gradi IT (µm)' })); dx.appendChild(tabella('it')); [[true, 'Fori: scostamenti fondamentali (µm)'], [false, 'Alberi: scostamenti fondamentali (µm)']].forEach(function (q) { dx.appendChild(h('h3', { text: q[1] })); dx.appendChild(tabella('sc', q[0])); }); dx.appendChild(notaTab(true)); }
  figura();
 }
 nuova();
}
function notaTab(foro) { return h('div', { class: 'nt', text: 'c–h e K–U danno lo scostamento superiore; C–H e k–u quello inferiore. ' + (foro ? 'Fori: K, M, N fino a IT8 e P–U fino a IT7 si aumentano di Δ = IT(n) − IT(n−1). ' : '') + 'La colonna k vale da IT4 a IT7: oltre è 0.' }); }

/* ================= foro e albero dal vivo ================= */
function toolVivo(el, opts) {
 stile(); var st = U.nuovoStato(); st.D = 25; st.f = 'H7'; st.a = 'g6'; st.uf = 0.5; st.ua = 0.5; st.vec = ''; var fo = h('div', { class: 'carta' }), fs = h('div', { class: 'carta', style: 'margin-top:8px' }), esito = U.esitoFn('b13', st, opts), av = h('div', { class: 'err' });
 var sd = U.selettore(DIAM.map(function (d) { return [d, '⌀' + d]; }), 25, function (v) { st.D = +v; upd(); }), sf = selClasse(true, 'H7', function (v) { st.f = v; upd(); }), sa = selClasse(false, 'g6', function (v) { st.a = v; upd(); }); sd.setAttribute('aria-label', 'diametro nominale');
 var cf = U.cursore('Foro effettivo', 0, 1, 0.01, 0.5, '', function (v) { st.uf = v; upd(); }), ca = U.cursore('Albero effettivo', 0, 1, 0.01, 0.5, '', function (v) { st.ua = v; upd(); }), an = U.animazione(st, function () { return O.accoppia(st.D, st.f, st.a) ? 2 : 0; }, upd);
 var D = U.struttura(el, 'Foro e albero, scostamenti ingranditi', [h('div', { class: 'riga' }, [sd, h('span', { text: 'foro' }), sf, h('span', { text: 'albero' }), sa]), av, fo, fs, an, cf, ca, h('div', { class: 'nt', text: '▶ infila l\'albero nel foro. In arancio il materiale in più: se c\'è, serve la pressa o il montaggio a caldo.' })], [['tipo', 'Che tipo è?'], ['cond', 'Calcola le condizioni'], ['sistema', 'Foro base o albero base?']], function (t) { nuova(t); }, 'Condizioni'); D.root.classList.add('dis');
 var gen = dom(st, genVivo); function nuova(t) { gen(t); upd(); }
 function upd() {
  var c = O.accoppia(st.D, st.f, st.a), cop = !!st.ex && !st.esito; sd.value = st.D; sf.set(st.f); sa.set(st.a); sd.disabled = cop; sf.blocca(cop); sa.blocca(cop); cf.input.disabled = ca.input.disabled = cop || !c; var ta = an.tempo(cop || !c);
  av.textContent = c ? '' : 'La norma non prevede ' + (O.classe(st.D, st.f) ? st.a : st.f) + ' per ⌀' + st.D + ': cambia posizione o grado.';
  if (!c) { fo.innerHTML = fs.innerHTML = ''; D.kv.innerHTML = ''; D.dati.className = ''; }
  else {
   var xf = c.F.inf + st.uf * c.F.t, xa = c.A.inf + st.ua * c.A.t, gi = Math.round((xf - xa) * 10) / 10, p = ta === null ? 0.35 : 0.0 + ta / 2; [[cf, xf], [ca, xa]].forEach(function (q) { q[0].querySelector('output').textContent = O.dmm(st.D, Math.round(q[1])) + ' mm'; });
   fo.innerHTML = cop ? svg(tx(220, 150, 'Rispondi: poi le zone compaiono qui', { a: 'middle', f: 15, c: '#5a6480' })) : svg(zone(st.D, c.F, c.A, { quote: true })); fs.innerHTML = cop ? '' : svg(sezione(c.F, c.A, xf, xa, p), 440, 190);
   D.dati.className = cop ? 'veil' : ''; var q = [['Accoppiamento', '⌀' + st.D + ' ' + st.f + '/' + st.a], ['Tipo', cop ? '?' : NOMI[c.tipo]], ['Sistema', cop ? '?' : SIST[c.sistema]], ['Foro', cop ? '?' : O.dmm(st.D, c.F.inf) + ' ÷ ' + O.dmm(st.D, c.F.sup) + ' mm'], ['Albero', cop ? '?' : O.dmm(st.D, c.A.inf) + ' ÷ ' + O.dmm(st.D, c.A.sup) + ' mm']];
   chiavi(c).forEach(function (k) { q.push([k[0] === 'G' ? 'Gioco ' + (k === 'Gmin' ? 'minimo' : 'massimo') : 'Interferenza ' + (k === 'Imin' ? 'minima' : 'massima'), cop ? '?' : num(c[k]) + ' µm']); }); q.push(['Questa coppia', cop ? '?' : gi > 0 ? 'gioco di ' + num(gi) + ' µm' : gi < 0 ? 'interferenza di ' + num(-gi) + ' µm' : 'né gioco né interferenza']); D.kv.innerHTML = U.kvHtml(q);
  }
  if (!st.anim) piede(D, st, nuova, esito, upd);
 }
 upd();
}

/* ================= posizioni ================= */
function toolPosizioni(el, opts) {
 stile(); var st = U.nuovoStato(); st.D = 25; st.n = 7; st.foro = false; st.l = 'g'; st.base = false; var fo = h('div', { class: 'carta' }), esito = U.esitoFn('b13', st, opts);
 var sd = U.selettore([10, 16, 25, 40, 60, 100].map(function (d) { return [d, '⌀' + d]; }), 25, function (v) { st.D = +v; upd(); }), sn = U.selettore([5, 6, 7, 8, 9].map(function (d) { return [d, 'IT' + d]; }), 7, function (v) { st.n = +v; upd(); }), bf = h('button', { class: 'eb', onclick: function () { st.foro = !st.foro; st.l = st.foro ? st.l.toUpperCase() : st.l.toLowerCase(); upd(); } }), bb = h('button', { class: 'eb', onclick: function () { st.base = !st.base; upd(); } }); sd.setAttribute('aria-label', 'diametro'); sn.setAttribute('aria-label', 'grado');
 var D = U.struttura(el, 'Le posizioni attorno alla linea dello zero', [h('div', { class: 'riga' }, [sd, sn, bf, bb]), fo, h('div', { class: 'nt', text: 'Clicca una zona per leggerne gli scostamenti. L\'altezza cambia con il grado IT, la posizione con la lettera.' })], [['dove', 'Dove sta la zona?'], ['fond', 'Quale scostamento danno le tabelle?']], function (t) { nuova(t); }, 'Zona scelta'); D.root.classList.add('dis');
 var gen = dom(st, genPos); function nuova(t) { gen(t); st.base = false; upd(); }
 function upd() {
  var cop = !!st.ex && !st.esito; sd.value = st.D; sn.value = st.n; sd.disabled = sn.disabled = bf.disabled = bb.disabled = cop; bf.textContent = st.foro ? 'Fori (maiuscole) ⇄' : 'Alberi (minuscole) ⇄'; bb.textContent = (st.base ? 'Nascondi ' : 'Confronta con ') + (st.foro ? 'h' + st.n : 'H' + st.n); bb.className = 'eb' + (st.base ? ' on' : '');
  var Z = LETT.map(function (l) { var x = st.foro ? l.toUpperCase() : l; return [x, O.classe(st.D, x + st.n)]; }), B = O.classe(st.D, (st.foro ? 'h' : 'H') + st.n), su = 0, giu = 0, s = '', W = 460, H = 320; Z.forEach(function (z) { if (z[1]) { su = Math.max(su, z[1].sup); giu = Math.min(giu, z[1].inf); } }); su = Math.max(su, B.sup); giu = Math.min(giu, B.inf); var k = (H - 60) / (su - giu); function y(v) { return 30 + (su - v) * k; }
  if (!cop) { if (st.base) s += rc(36, y(B.sup), W - 44, (B.sup - B.inf) * k, st.foro ? ROSSO : VERDE).replace('/>', ' fill-opacity="0.18"/>') + tx(W - 12, y((B.sup + B.inf) / 2) + 5, B.sigla, { a: 'end', b: 1, c: st.foro ? ROSSO : VERDE });
   Z.forEach(function (z, i) { if (!z[1]) return; var x = 40 + i * 28, on = z[0] === st.l, col = st.foro ? VERDE : ROSSO; s += '<g data-l="' + z[0] + '" data-premi="Zona ' + z[0] + (on ? ', scelta' : '') + '" style="cursor:pointer">' + rc(x - 4, 20, 28, H - 30, '#000').replace('/>', ' fill-opacity="0"/>') + rc(x, y(z[1].sup), 20, (z[1].sup - z[1].inf) * k, col, on ? INCH : col, on ? 3 : 1).replace('/>', ' fill-opacity="' + (on ? 0.85 : 0.45) + '"/>') + tx(x + 10, z[1].sup + z[1].inf >= 0 ? y(z[1].sup) - 5 : y(z[1].inf) + 15, z[0], { a: 'middle', b: on, f: 14 }) + '</g>'; }); }
  else s += tx(W / 2, 90, 'Rispondi: poi le zone compaiono qui', { a: 'middle', f: 15, c: '#5a6480' });
  s += ln(28, y(0), W - 6, y(0), 1.8, ARANCIO) + tx(22, y(0) + 5, '0', { a: 'end', b: 1, c: ARANT }) + tx(6, 16, '+ µm', { f: 11 }) + tx(6, H - 6, '−', { f: 13 }); fo.innerHTML = svg(s, W, H);
  Array.prototype.forEach.call(fo.querySelectorAll('[data-l]'), function (x) { x.addEventListener('click', function () { st.l = x.getAttribute('data-l'); upd(); }); });
  var c = O.classe(st.D, st.l + st.n); D.dati.className = cop ? 'veil' : ''; var r = [['Classe', '⌀' + st.D + ' ' + st.l + st.n]]; if (c) r.push(['Superiore', cop ? '?' : um(c.sup) + ' µm'], ['Inferiore', cop ? '?' : um(c.inf) + ' µm'], ['Ampiezza', cop ? '?' : num(c.t) + ' µm'], ['Limiti', cop ? '?' : O.dmm(st.D, c.inf) + ' ÷ ' + O.dmm(st.D, c.sup) + ' mm']); else r.push(['Scostamenti', 'non previsti']);
  if (c && st.base && !cop) { var q = st.foro ? O.accoppia(st.D, st.l + st.n, 'h' + st.n) : O.accoppia(st.D, 'H' + st.n, st.l + st.n); r.push(['Con ' + B.sigla, 'accoppiamento ' + NOMI[q.tipo]]); } D.kv.innerHTML = U.kvHtml(r); piede(D, st, nuova, esito, upd);
 }
 upd();
}

/* ================= leggere le tabelle ================= */
function toolTabelle(el, opts) {
 stile(); var st = { n: 0, punti: { ok: 0, tot: 0 } }, sx = h('div', {}), dx = h('div', {}); el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [sx]), h('div', { class: 'pan tol-prima' }, [dx])])]));
 function nuova() { var q; do { q = genClasse(); } while (/^h/i.test(q.s)); st.q = q; st.passo = 1; st.err = 0; st.s1 = {}; st.s2 = {}; st.a = ''; st.b = ''; st.msg = ''; st.fine = null; upd(); }
 function clic(tab, f, c, k) {
  var q = st.q, l = q.c.lettera, giF = tab === 'it' ? O.fascia(q.D)[1] : O.fasciaFine(q.D)[1], S = tab === 'it' ? st.s1 : st.s2, ok = f === giF && String(c) === String(tab === 'it' ? q.c.grado : l);
  if (!ok && tab === 'sc' && String(c) === l && cellaF(f, l) === cellaF(q.D, l) && O.fascia(f)[1] === O.fascia(q.D)[1]) ok = true; // stessa casella nella tabella della slide: le due mezze fasce hanno un valore solo
  Object.keys(S).forEach(function (x) { delete S[x]; }); S[k] = ok; if (ok) { st.passo++; st.msg = ''; } else { st.err++; st.msg = f !== giF ? 'Riga sbagliata: ' + num(q.D) + ' mm va cercato in "oltre … fino a", il limite superiore è compreso.' : 'Colonna sbagliata: ' + (tab === 'it' ? 'il numero della sigla è il grado IT.' : 'la lettera della sigla è la posizione.'); } upd();
 }
 function upd() {
  var q = st.q, c = q.c, sc = sx.querySelectorAll('.tol-t'), pos = Array.prototype.map.call(sc, function (x) { return [x.scrollTop, x.scrollLeft]; }), S = c.foro ? 'ES' : 'es', I = c.foro ? 'EI' : 'ei'; sx.innerHTML = ''; dx.innerHTML = '';
  sx.appendChild(h('h3', { text: 'Gradi di tolleranza IT (µm), slide 16' })); sx.appendChild(tabella('it', false, st.passo === 1 ? function (f, x, k) { clic('it', f, x, k); } : null, st.s1)); sx.appendChild(h('h3', { text: 'Scostamenti fondamentali ' + (c.foro ? 'dei fori (µm), slide 26' : 'degli alberi (µm), slide 25') })); sx.appendChild(tabella('sc', c.foro, st.passo === 2 ? function (f, x, k) { clic('sc', f, x, k); } : null, st.s2)); sx.appendChild(notaTab(c.foro));
  Array.prototype.forEach.call(sx.querySelectorAll('.tol-t'), function (x, i) { if (pos[i]) { x.scrollTop = pos[i][0]; x.scrollLeft = pos[i][1]; } });
  dx.appendChild(h('h3', { text: 'Trova gli scostamenti di' })); dx.appendChild(h('div', { style: 'font-size:22px;font-weight:700', text: (c.foro ? 'foro' : 'albero') + ' ⌀' + q.D + ' ' + q.s }));
  ['Clicca nella prima tabella la casella del grado IT.', 'Clicca nella seconda tabella la casella dello scostamento fondamentale.', 'Calcola i due scostamenti.'].forEach(function (t, i) { var fatto = st.passo > i + 1; dx.appendChild(h('div', { class: 'nt', style: 'font-size:15px;color:' + (st.passo === i + 1 ? 'var(--tx)' : 'var(--mu)'), text: (fatto ? '✓ ' : st.passo === i + 1 ? '▸ ' : '') + (i + 1) + '. ' + t + (fatto && i === 0 ? ' IT' + c.grado + ' = ' + O.it(q.D, c.grado) + ' µm' : fatto && i === 1 ? ' ' + cellaF(q.D, c.lettera) + ' µm' : '') })); });
  var msg = h('div', { class: 'err', text: st.msg });
  if (st.passo === 3) { var gr = h('div', { class: 'tol-in' }); [['a', S + ' (superiore)'], ['b', I + ' (inferiore)']].forEach(function (z) { gr.appendChild(h('label', { text: z[1] })); gr.appendChild(h('div', { class: 'tol-riga' }, [campoNum(z[1], st[z[0]], function (v) { st[z[0]] = v; }), h('span', { text: 'µm' })])); }); dx.appendChild(gr); if (c.foro && 'KMNPRS'.indexOf(c.lettera) >= 0) dx.appendChild(h('div', { class: 'nt', text: 'Attenzione a Δ: prendi dalla prima tabella anche IT' + (c.grado - 1) + '.' }));
   dx.appendChild(h('button', { class: 'eb prim', text: 'Verifica', onclick: function () { var a = N.numero(st.a), b = N.numero(st.b); if (a === null || b === null) { msg.textContent = 'Scrivi tutti e due gli scostamenti in µm, con il segno.'; return; } var ok = Math.abs(a - c.sup) < 0.05 && Math.abs(b - c.inf) < 0.05; st.fine = { ok: ok && !st.err, calc: ok }; st.passo = 4; st.punti.tot++; if (st.fine.ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b13-tabelle-' + (++st.n), st.fine.ok); upd(); } })); }
  if (st.fine) { dx.appendChild(h('div', { class: 'fbk ' + (st.fine.ok ? 'si' : 'no'), text: st.fine.ok ? '✅ Giusto, senza errori di lettura' : st.fine.calc ? '❌ Il risultato è giusto, ma hai sbagliato casella ' + (st.err === 1 ? 'una volta' : st.err + ' volte') : '❌ Scostamenti sbagliati: hai scritto ' + st.a + ' e ' + st.b })); dx.appendChild(h('div', { class: 'nt', style: 'color:var(--tx);font-size:14px', text: passiClasse(q.D, q.s) })); }
  dx.appendChild(msg); dx.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb' + (st.fine ? ' prim' : ''), text: 'Altra classe', onclick: nuova }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Giuste ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
  var i0 = O.unita(q.D); if (st.fine) dx.appendChild(h('div', { class: 'nt', text: 'Senza la prima tabella: D = √(D₁·D₂) = ' + N.fmt(O.media(q.D), 4) + ' mm, i = 0,45·∛D + 0,001·D = ' + N.fmt(i0, 3) + ' µm, IT' + c.grado + ' ≈ ' + O.MOLT[c.grado] + '·i = ' + N.fmt(i0 * O.MOLT[c.grado], 3) + ' µm; la norma arrotonda a ' + O.it(q.D, c.grado) + '.' }));
 }
 nuova();
}

/* ================= dalla quota alla sigla ================= */
function toolSigla(el, opts) {
 stile(); var st = { n: 0, punti: { ok: 0, tot: 0 } }, sx = h('div', {}), dx = h('div', {}); el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [sx]), h('div', { class: 'pan tol-prima' }, [dx])])]));
 function nuova() { st.q = genSigla(); st.s = st.q.c.foro ? 'H7' : 'h6'; st.fine = null; upd(); }
 function quotaSvg(q) { var s = '⌀' + q.D, w = 200; return svg(tx(w, 72, s, { f: 44, a: 'end', b: 1 }) + tx(w + 10, 48, O.smm(q.c.sup), { f: 25 }) + tx(w + 10, 80, O.smm(q.c.inf), { f: 25 }) + ln(20, 96, 420, 96, 1.4) + '<path d="M20 96l14-4v8zM420 96l-14-4v8z" fill="' + INCH + '"/>', 440, 112); }
 function upd() {
  var q = st.q, c = q.c, S = c.foro ? 'ES' : 'es', I = c.foro ? 'EI' : 'ei'; sx.innerHTML = ''; dx.innerHTML = ''; dx.appendChild(h('h3', { text: 'Quota di un ' + (c.foro ? 'foro' : 'albero') + ' (mm)' })); dx.appendChild(h('div', { class: 'carta', style: 'margin-bottom:10px', html: quotaSvg(q) })); sx.appendChild(h('h3', { text: 'Tabelle' })); sx.appendChild(tabella('it')); sx.appendChild(tabella('sc', c.foro)); sx.appendChild(notaTab(c.foro));
  dx.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px', text: 'Quale classe di tolleranza ISO ha dato questi scostamenti?' })); var s = selClasse(c.foro, st.s, function (v) { st.s = v; }); s.blocca(st.fine); dx.appendChild(h('div', { class: 'riga' }, [h('span', { text: '⌀' + q.D }), s]));
  if (!st.fine) { dx.appendChild(h('div', { class: 'nt', text: 'Traccia: ampiezza = differenza degli scostamenti → grado IT; scostamento più vicino allo zero → lettera.' })); dx.appendChild(h('button', { class: 'eb prim', text: 'Verifica', onclick: function () { var ok = q.val.indexOf(st.s) >= 0; st.fine = { ok: ok }; st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b13-sigla-' + (++st.n), ok); upd(); } })); }
  else { var i = O.unita(q.D), t = O.it(q.D, c.grado); dx.appendChild(h('div', { class: 'fbk ' + (st.fine.ok ? 'si' : 'no'), text: st.fine.ok ? '✅ Giusto: ⌀' + q.D + ' ' + st.s : '❌ Era ⌀' + q.D + ' ' + q.val.join(' oppure ') + ', non ' + st.s })); ['Ampiezza: ' + S + ' − ' + I + ' = ' + num(c.sup) + ' − ' + par(c.inf) + ' = ' + num(c.t) + ' µm. Nella fascia ' + dash(O.fascia(q.D)) + ' è IT' + c.grado + '.', 'Controllo con la formula: i = ' + N.fmt(i, 3) + ' µm, ' + t + '/i = ' + N.fmt(t / i, 3) + ', vicino al moltiplicatore ' + O.MOLT[c.grado] + ' di IT' + c.grado + '.', passiClasse(q.D, q.s)].forEach(function (x) { dx.appendChild(h('div', { class: 'nt', style: 'color:var(--tx);font-size:14px', text: x })); });
   var w = O.classe(q.D, st.s); if (!st.fine.ok) dx.appendChild(h('div', { class: 'nt', text: w ? 'La tua ' + st.s + ' darebbe ' + um(w.sup) + ' / ' + um(w.inf) + ' µm.' : 'La norma non prevede ' + st.s + ' per questo diametro.' })); }
  dx.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb' + (st.fine ? ' prim' : ''), text: 'Altra quota', onclick: nuova }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Giuste ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
 }
 nuova();
}

/* ================= scegliere l'accoppiamento ================= */
function toolProgetto(el, opts) {
 stile(); var st = { n: 0, punti: { ok: 0, tot: 0 } }, sx = h('div', {}), dx = h('div', {}); el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [sx]), h('div', { class: 'pan tol-prima' }, [dx])])]));
 function nuova() { st.e = genProgetto(); st.f = 'H7'; st.a = 'h6'; st.fine = null; st.prove = 0; st.vista = false; upd(); }
 function upd() {
  var e = st.e, c = st.vista ? O.accoppia(e.D, st.f, st.a) : null, i = O.unita(e.D), sp = e.max - e.min; sx.innerHTML = ''; dx.innerHTML = '';
  dx.appendChild(h('h3', { text: 'Richiesta' })); dx.appendChild(h('div', { style: 'font-size:16px;line-height:1.5;margin-bottom:10px', text: '⌀' + e.D + ', sistema ' + (e.base === 'foro' ? 'foro base' : 'albero base') + ': ' + chiede(e) + '. Scegli le classi di foro e albero.' })); if (c) sx.appendChild(h('h3', { text: 'Zone delle classi scelte' })); if (c) sx.appendChild(h('div', { class: 'carta', style: 'margin-bottom:12px', html: svg(zone(e.D, c.F, c.A, { quote: true })) }));
  sx.appendChild(h('h3', { text: 'Tabelle' })); sx.appendChild(tabella('it')); sx.appendChild(tabella('sc', e.base !== 'foro')); sx.appendChild(notaTab(e.base !== 'foro'));
  var sf = selClasse(true, st.f, function (v) { st.f = v; st.vista = false; upd(); }), sa = selClasse(false, st.a, function (v) { st.a = v; st.vista = false; upd(); }); sf.blocca(st.fine); sa.blocca(st.fine); dx.appendChild(h('h3', { text: 'La tua scelta' })); dx.appendChild(h('div', { class: 'riga' }, [h('span', { text: '⌀' + e.D + '  foro' }), sf, h('span', { text: 'albero' }), sa]));
  dx.appendChild(h('div', { class: 'nt', text: 'Traccia: IT foro + IT albero ≤ ' + num(sp) + ' µm, cioè moltiplicatori con somma al massimo circa ' + num(sp) + '/' + N.fmt(i, 3) + ' = ' + N.fmt(sp / i, 3) + ' (IT5: 7, IT6: 10, IT7: 16, IT8: 25, IT9: 40, IT10: 64, IT11: 100). Poi la lettera, dallo scostamento che fissa il limite.' }));
  var msg = h('div', { class: 'err' });
  if (st.vista) { if (!c) msg.textContent = 'La norma non prevede una di queste classi per ⌀' + e.D + '.'; else { var no = []; if (c.tipo !== e.tipo) no.push('è un accoppiamento ' + NOMI[c.tipo]); if (e.base === 'foro' ? st.f[0] !== 'H' : !/^h\d/.test(st.a)) no.push('non è il sistema chiesto'); if (c.gmin < e.min) no.push(e.min >= 0 ? 'il gioco minimo è troppo piccolo' : 'l\'interferenza massima è troppo grande'); if (c.gmax > e.max) no.push(e.max > 0 ? 'il gioco massimo è troppo grande' : 'l\'interferenza minima è troppo piccola'); if (no.length) msg.textContent = 'Non va: ' + no.join('; ') + '.'; } }
  if (!st.fine) dx.appendChild(h('div', {}, [h('button', { class: 'eb prim', text: 'Verifica', onclick: function () { st.vista = true; st.prove++; var q = O.accoppia(e.D, st.f, st.a), ok = !!q && buona(e, q) && (e.base === 'foro' ? st.f[0] === 'H' : /^h\d/.test(st.a)); if (ok || st.prove >= 3) chiudi(ok); upd(); } }), h('button', { class: 'eb', text: 'Mostra le soluzioni', onclick: function () { chiudi(false); upd(); } }), h('span', { class: 'nt', style: 'margin-left:6px', text: st.prove ? 'Tentativi: ' + st.prove + ' su 3' : '' })]));
  dx.appendChild(msg);
  if (st.fine) { dx.appendChild(h('div', { class: 'fbk ' + (st.fine.ok ? 'si' : 'no'), text: st.fine.ok ? '✅ Rispetta la richiesta' + (st.prove > 1 ? ' (al tentativo ' + st.prove + ')' : '') : '❌ Ecco le scelte valide' })); dx.appendChild(h('div', { class: 'nt', style: 'color:var(--tx);font-size:14px', text: 'Scelte valide tra le classi consigliate (slide 28), dalla tolleranza più larga:' })); dx.appendChild(h('ul', { class: 'com' }, e.sol.map(function (s) { return h('li', { text: s.f + '/' + s.a + ': ' + chiavi(s.c).map(function (k) { return { Gmin: 'gioco min', Gmax: 'gioco max', Imin: 'interf. min', Imax: 'interf. max' }[k] + ' ' + num(s.c[k]); }).join(', ') + ' µm' }); }))); dx.appendChild(h('div', { class: 'nt', text: 'A parità di funzione si sceglie la zona più larga: costa meno (slide 42).' })); }
  dx.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb' + (st.fine ? ' prim' : ''), text: 'Altra richiesta', onclick: nuova }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Riuscite ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
 }
 function chiudi(ok) { st.fine = { ok: ok }; st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b13-progetto-' + (++st.n), ok); }
 nuova();
}

/* ================= lotto ================= */
function toolLotto(el, opts) {
 stile(); var NP = 300, st = U.nuovoStato(); st.D = 25; st.f = 'H7'; st.a = 'k6'; st.dist = 'normale'; var cv = h('canvas', { class: 'medio' }), esito = U.esitoFn('b13', st, opts), av = h('div', { class: 'err' });
 var sd = U.selettore(DIAM.map(function (d) { return [d, '⌀' + d]; }), 25, function (v) { st.D = +v; lotto(); upd(); }), sf = selClasse(true, 'H7', function (v) { st.f = v; lotto(); upd(); }), sa = selClasse(false, 'k6', function (v) { st.a = v; lotto(); upd(); }), sg = U.selettore(Object.keys(DIST).map(function (k) { return [k, DIST[k][0]]; }), 'normale', function (v) { st.dist = v; lotto(); upd(); }), an = U.animazione(st, function () { return 6; }, upd); sd.setAttribute('aria-label', 'diametro'); sg.setAttribute('aria-label', 'distribuzione');
 var D = U.struttura(el, 'Si monta un lotto di ' + NP + ' coppie', [h('div', { class: 'riga' }, [sd, h('span', { text: 'foro' }), sf, h('span', { text: 'albero' }), sa]), h('div', { class: 'riga' }, [sg]), av, cv, an, h('div', { class: 'nt', text: 'Ogni colonna conta le coppie con quel gioco (blu, a destra dello zero) o quell\'interferenza (arancio, a sinistra). In officina i pezzi tendono al massimo materiale: per questo un incerto diventa quasi sempre una leggera interferenza (slide 42).' })], [['lotto', 'Quante con interferenza?']], function (t) { nuova(t); }, 'Lotto'); D.root.classList.add('dis');
 function lotto() { st.u = []; for (var i = 0; i < NP; i++) st.u.push([estrai(st.dist), estrai(st.dist)]); }
 function nuova(t) { st.ex = genLotto(st); st.ex.tipo = t; st.esito = null; st.scelta = undefined; lotto(); upd(); }
 function upd() {
  var c = O.accoppia(st.D, st.f, st.a), cop = !!st.ex && !st.esito; sd.value = st.D; sf.set(st.f); sa.set(st.a); sg.value = st.dist; sd.disabled = sg.disabled = cop; sf.blocca(cop); sa.blocca(cop); var ta = an.tempo(cop || !c), n = cop || !c ? 0 : ta === null ? NP : Math.round(NP * ta / 6); av.textContent = c ? '' : 'La norma non prevede questa classe per ⌀' + st.D + ': cambia posizione o grado.';
  var dpr = g.devicePixelRatio || 1, W = cv.clientWidth || 600, H = cv.clientHeight || 400, x = cv.getContext('2d'); cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); x.font = '12px system-ui,sans-serif'; if (!c) { D.kv.innerHTML = ''; piede(D, st, nuova, esito, upd); return; }
  var NB = 24, a = Math.min(c.gmin, 0), b = Math.max(c.gmax, 0), pa = (b - a) * 0.04; a -= pa; b += pa; var hy = 24, bh = H - 60, B = []; function X(v) { return 14 + (v - a) / (b - a) * (W - 28); } for (var i = 0; i < NB; i++) B.push(0);
  var neg = 0, som = 0; for (i = 0; i < n; i++) { var q = reale(c.F, st.u[i][0]) - reale(c.A, st.u[i][1]); if (q < 0) neg++; som += q; B[Math.min(NB - 1, Math.floor((q - c.gmin) / (c.gmax - c.gmin) * NB))]++; }
  var mx = Math.max.apply(null, B.concat([20])), wb = (X(c.gmax) - X(c.gmin)) / NB; B.forEach(function (k, j) { var v0 = c.gmin + (c.gmax - c.gmin) * j / NB, v1 = c.gmin + (c.gmax - c.gmin) * (j + 1) / NB, hh = k / mx * bh; if (!k) return; [[v0, Math.min(v1, 0), '#ff8a5c'], [Math.max(v0, 0), v1, '#4d9bff']].forEach(function (s) { if (s[1] > s[0]) { x.fillStyle = s[2]; x.fillRect(X(s[0]) + (s[0] === v0 ? 0.5 : 0), hy + bh - hh, X(s[1]) - X(s[0]) - (s[1] === v1 ? 0.5 : 0), hh); } }); });
  x.strokeStyle = 'rgba(255,255,255,0.5)'; x.lineWidth = 1; x.beginPath(); x.moveTo(10, hy + bh); x.lineTo(W - 10, hy + bh); x.stroke(); x.strokeStyle = '#ffd24a'; x.lineWidth = 2; x.beginPath(); x.moveTo(X(0), hy - 6); x.lineTo(X(0), hy + bh + 5); x.stroke(); function scr(s, px, y, col) { var w = x.measureText(s).width; x.fillStyle = col; x.fillText(s, Math.max(4, Math.min(W - w - 4, px - w / 2)), y); }
  scr('0', X(0), hy - 10, '#ffd24a'); if (!cop) { scr(um(c.gmin) + ' µm', X(c.gmin), hy + bh + 20, c.gmin < 0 ? '#ffb59a' : '#9ec7ff'); scr(um(c.gmax) + ' µm', X(c.gmax), hy + bh + 20, c.gmax > 0 ? '#9ec7ff' : '#ffb59a'); } else { x.font = '15px system-ui,sans-serif'; scr('Rispondi, poi si monta il lotto', W / 2, H / 2, 'rgba(255,255,255,0.7)'); }
  D.dati.className = cop ? 'veil' : ''; D.kv.innerHTML = U.kvHtml([['Accoppiamento', '⌀' + st.D + ' ' + st.f + '/' + st.a], ['Tipo', cop ? '?' : NOMI[c.tipo]], ['Coppie montate', String(n)], ['Con interferenza', cop ? '?' : neg + (n ? ' (' + Math.round(100 * neg / n) + ' %)' : '')], ['Valore atteso', cop ? '?' : N.fmt(100 * probInterf(c, st.dist), 2) + ' %'], ['Gioco medio', cop || !n ? '—' : um(som / n) + ' µm']]);
  if (!st.anim) piede(D, st, nuova, esito, upd);
 }
 lotto(); upd(); if (g.addEventListener) g.addEventListener('resize', function f() { if (!cv.isConnected) return g.removeEventListener('resize', f); upd(); });
}

/* ================= calibri ================= */
function disCalibro(D, c, x) { // schema: il pezzo con le due zone fuori tolleranza e i due lati del calibro
 var k = calibro(c), e = entra(c, x), W = 440, H = 250, s = '', a = c.sup + c.t * 0.9, b = c.inf - c.t * 0.9; a = Math.max(a, x + c.t * 0.2); b = Math.min(b, x - c.t * 0.2); function X(v) { return 30 + (v - b) / (a - b) * (W - 60); }
 var L = [[b, c.inf, c.foro ? 'da ripassare' : 'da scartare', c.foro ? '#e6a100' : ARANCIO], [c.inf, c.sup, 'buono', VERDE], [c.sup, a, c.foro ? 'da scartare' : 'da ripassare', c.foro ? ARANCIO : '#e6a100']]; L.forEach(function (z) { s += rc(X(z[0]), 92, X(z[1]) - X(z[0]), 36, z[3], INCH, 1).replace('/>', ' fill-opacity="0.35"/>') + tx((X(z[0]) + X(z[1])) / 2, 115, z[2], { a: 'middle', f: 12, b: 1 }); });
 [['PASSA', k.passa, BLU, e.passa], ['NON PASSA', k.non, ROSSO, e.non]].forEach(function (q) { var xx = X(q[1]), sx = q[1] === c.inf; s += ln(xx, 64, xx, 136, 2.4, q[2]) + tx(xx, 40, q[0], { a: 'middle', b: 1, f: 13, c: q[2] }) + tx(xx, 57, O.dmm(D, q[1]), { a: 'middle', f: 13, c: q[2] }) + tx(sx ? 30 : W - 30, 218, 'Lato ' + q[0] + ': ' + (q[3] ? 'passa' : 'non passa'), { a: sx ? 'start' : 'end', f: 13, c: q[2] }); });
 s += '<path d="M' + r1(X(x)) + ' 132l-7 14h14z" fill="' + INCH + '"/>' + tx(Math.max(70, Math.min(W - 70, X(x))), 163, 'pezzo ' + O.dmm(D, x) + ' mm', { a: 'middle', b: 1, f: 14 }); return s + tx(W / 2, 242, c.foro ? 'calibro a tampone, per fori' : 'calibro a forcella, per alberi', { a: 'middle', f: 12, c: '#5a6480' });
}
function toolCalibro(el, opts) {
 stile(); var st = U.nuovoStato(); st.D = 45; st.s = 'H7'; st.x = 12; var fo = h('div', { class: 'carta' }), esito = U.esitoFn('b13', st, opts), CL = CON.f.concat(CON.a), sd = U.selettore(DIAM.map(function (d) { return [d, '⌀' + d]; }), 45, function (v) { st.D = +v; centra(); }), ss = U.selettore(CL.map(function (s) { return [s, s]; }), 'H7', function (v) { st.s = v; centra(); }); sd.setAttribute('aria-label', 'diametro'); ss.setAttribute('aria-label', 'classe');
 var cu = U.cursore('Dimensione effettiva', -200, 200, 1, 12, '', function (v) { st.x = v; upd(); }), D = U.struttura(el, 'Collaudo con i calibri fissi', [h('div', { class: 'riga' }, [sd, ss]), fo, cu, h('div', { class: 'nt', text: 'Sposta la dimensione del pezzo e guarda quale lato del calibro passa. Basta sapere se il pezzo è in tolleranza: la misura esatta non serve (slide 48).' })], [['misura', 'Che fine fa il pezzo?'], ['calibri', 'Leggi il calibro'], ['lati', 'Quanto misura il PASSA?']], function (t) { nuova(t); }, 'Esito'); D.root.classList.add('dis');
 var gen = dom(st, genCalibro); function nuova(t) { gen(t); upd(); } function centra() { var c = O.classe(st.D, st.s); st.x = Math.round((c.sup + c.inf) / 2); upd(); }
 function upd() {
  var c = O.classe(st.D, st.s), cop = !!st.ex && !st.esito, e = entra(c, st.x), m = Math.round(c.t); sd.value = st.D; ss.value = st.s; sd.disabled = ss.disabled = cu.input.disabled = cop; cu.input.min = Math.min(st.x, Math.round(c.inf) - m); cu.input.max = Math.max(st.x, Math.round(c.sup) + m); cu.set(st.x); cu.querySelector('output').textContent = cop ? '?' : O.dmm(st.D, st.x) + ' mm';
  fo.innerHTML = cop ? svg(tx(220, 125, 'Rispondi: poi il controllo compare qui', { a: 'middle', f: 15, c: '#5a6480' }), 440, 250) : svg(disCalibro(st.D, c, st.x), 440, 250); D.dati.className = cop ? 'veil' : '';
  D.kv.innerHTML = U.kvHtml([['Pezzo', (c.foro ? 'foro' : 'albero') + ' ⌀' + st.D + ' ' + st.s], ['Limiti', cop ? '?' : O.dmm(st.D, c.inf) + ' ÷ ' + O.dmm(st.D, c.sup) + ' mm'], ['Lato PASSA', cop ? '?' : e.passa ? 'passa' : 'non passa'], ['Lato NON PASSA', cop ? '?' : e.non ? 'passa' : 'non passa'], ['Esito', cop ? '?' : ESITI[VE[verdetto(c, st.x)]]]]); piede(D, st, nuova, esito, upd);
 }
 upd();
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'prova', title: 'Esercizio da compito: disegna le zone', units: ['d10-7', 'd10-6', 'e10-1'] },
 { id: 'vivo', title: 'Foro e albero dal vivo', units: ['d10-7'] },
 { id: 'posizioni', title: 'Le posizioni, da c a u', units: ['d10-5'] },
 { id: 'tabelle', title: 'Leggi le tabelle', units: ['d10-6', 'd10-3'] },
 { id: 'sigla', title: 'Dalla quota alla sigla ISO', units: ['e10-2', 'd10-6'] },
 { id: 'progetto', title: 'Scegli l\'accoppiamento', units: ['d10-9', 'e10-2', 'd10-11'] },
 { id: 'lotto', title: 'Monta un lotto', units: ['d10-9', 'd10-7'] },
 { id: 'calibro', title: 'Calibri passa / non passa', units: ['d10-11'] },
 { id: 'vtipo', title: 'Tipo di accoppiamento', units: ['d10-7'], nascosto: true }, { id: 'vcond', title: 'Giochi e interferenze', units: ['d10-7'], nascosto: true }, { id: 'vsis', title: 'Sistema di accoppiamento', units: ['d10-8'], nascosto: true },
 { id: 'pdove', title: 'Posizione della zona', units: ['d10-5'], nascosto: true }, { id: 'pfond', title: 'Scostamento fondamentale', units: ['d10-5'], nascosto: true },
 { id: 'cmis', title: 'Pezzo misurato', units: ['d10-11'], nascosto: true }, { id: 'cgauge', title: 'Lettura del calibro', units: ['d10-11'], nascosto: true }, { id: 'clati', title: 'Lati del calibro', units: ['d10-11'], nascosto: true }
];
var FN = { prova: toolProva, vivo: toolVivo, posizioni: toolPosizioni, tabelle: toolTabelle, sigla: toolSigla, progetto: toolProgetto, lotto: toolLotto, calibro: toolCalibro };
g.AtlasDisB13 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (FN[opts.tool] || toolProva)(a, opts); g.DisBanco.sistema(a); },
 _core: { passiClasse: passiClasse, passiCond: passiCond, svolgi: svolgi, zone: zone, scalaZone: scalaZone, sezione: sezione, caso: caso, genVivo: genVivo, genPos: genPos, genClasse: genClasse, genSigla: genSigla, genProgetto: genProgetto, soluzioni: soluzioni, buona: buona, probInterf: probInterf, estrai: estrai, reale: reale, genLotto: genLotto, verdetto: verdetto, calibro: calibro, entra: entra, genCalibro: genCalibro, correggiProva: correggiProva, chiavi: chiavi, cellaF: cellaF, campoFisso: campoFisso, RACC: RACC, DIAM: DIAM, CON: CON, LETT: LETT, DOVE: DOVE, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasDisB13;
})(typeof window !== 'undefined' ? window : globalThis);
