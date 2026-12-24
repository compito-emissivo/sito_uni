/* Disegno tecnico · laboratori del Blocco 5 (slide 5, p. 1–66): viste, tipi di linea, fogli e scale. Sei strumenti:
 *  tavolo    – Tavolo da disegno: due viste date, si disegna la terza; il confronto è con la vista calcolata dal pezzo in 3D
 *  riconosci – pezzo in 3D e freccia di osservazione: quale dei quattro disegni è la vista giusta?
 *  disponi   – le viste al loro posto secondo il simbolo del metodo di proiezione (primo o terzo diedro)
 *  errore    – tre viste, una ha un errore inserito dal codice: trovarlo confrontando con il 3D
 *  linee     – pennello dei tipi di linea: un disegno tutto uguale a cui dare i tipi giusti (UNI EN ISO 128-2)
 *  foglio    – formati, zona di disegno e scala più grande che ci sta (UNI EN ISO 5457 e 5455)
 * Tutti i verdetti sono calcolati; prove in tests/atlante_disegno_b5_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var S = g.DisSolidi || req('../core/solidi.js'), P = g.DisPezzi || req('../core/pezzi.js'), F = g.DisFoglio || req('../core/foglio.js'), T = g.DisTavolo || req('../core/tavolo.js'), U = g.FisUI || req('../../fisica/core/ui.js'), N = g.FisNum || req('../../fisica/core/num.js');
var h = U.h;

/* ================= viste come disegni confrontabili ================= */
/* riporta la vista con l'angolo in basso a sinistra in (0, 0) */
function sposta(R, f) {
 function p(q) { return [f * q[0], q[1]]; } var o = { linee: R.linee.map(function (l) { return { a: p(l.a), b: p(l.b), tipo: l.tipo }; }), archi: R.archi.map(function (c) { return { c: p(c.c), r: c.r, a0: f > 0 ? c.a0 : Math.PI - c.a1, a1: f > 0 ? c.a1 : Math.PI - c.a0, intero: c.intero, tipo: c.tipo }; }), curve: R.curve.map(function (c) { return { p: c.p.map(p), tipo: c.tipo }; }), assi: (R.assi || []).map(function (l) { return { a: p(l.a), b: p(l.b), tipo: 'a' }; }) };
 var b = R.box, x0 = f > 0 ? b[0] : -b[2], y0 = b[1]; function s(q) { q[0] -= x0; q[1] -= y0; } o.linee.concat(o.assi).forEach(function (l) { s(l.a); s(l.b); }); o.archi.forEach(function (c) { s(c.c); }); o.curve.forEach(function (c) { c.p.forEach(s); }); o.box = [0, 0, b[2] - b[0], b[3] - b[1]]; return o;
}
function normale(R) { return sposta(R, 1); }
function specchio(R) { return sposta(R, -1); }
function uguali(A, B) { // stesso disegno (a meno della posizione), assi esclusi
 return A.curve.length === 0 && B.curve.length === 0 && Math.abs(A.box[2] - B.box[2]) < 0.1 && Math.abs(A.box[3] - B.box[3]) < 0.1 && T.confronta({ linee: A.linee, archi: A.archi }, T.soluzione({ linee: B.linee, archi: B.archi }), { assi: false }).ok;
}
/* tutte le linee interne nascoste ↔ in vista */
function scambia(R) { var o = normale(R), b = o.box; function bordo(l) { return [0, 1].some(function (i) { return [b[i], b[i + 2]].some(function (v) { return Math.abs(l.a[i] - v) < 0.01 && Math.abs(l.b[i] - v) < 0.01; }); }); }
 o.linee.forEach(function (l) { if (l.tipo === 'n') l.tipo = 'v'; else if (!bordo(l)) l.tipo = 'n'; }); o.archi.forEach(function (c) { if (c.intero) c.tipo = c.tipo === 'v' ? 'n' : 'v'; }); return o; }
/* quattro disegni diversi: il primo è quello giusto */
function genRiconosci(p, v) {
 var V = {}; 'ABCDEF'.split('').forEach(function (k) { V[k] = normale(S.vista(p.solido, k)); });
 var opp = { A: 'F', F: 'A', B: 'E', E: 'B', C: 'D', D: 'C' }[v], cand = [V[opp], specchio(S.vista(p.solido, v)), scambia(S.vista(p.solido, v)), specchio(S.vista(p.solido, opp))].concat('ABCDEF'.split('').filter(function (k) { return k !== v && k !== opp; }).map(function (k) { return V[k]; }));
 var out = [V[v]]; cand.forEach(function (c) { if (out.length < 4 && out.every(function (o) { return !uguali(o, c); })) out.push(c); }); return out.length === 4 ? out : null;
}
function figura(R, lato) { var b = R.box, m = 6, k = Math.max(b[2], b[3], lato || 0); return F.svg(F.vista(R, [0, 0]), [b[2] / 2 - k / 2, b[3] / 2 - k / 2, b[2] / 2 + k / 2, b[3] / 2 + k / 2], m, 'style="display:block;width:100%"'); }
function pezzoCaso(ok, liv) { for (var i = 0; i < 200; i++) { var p = Math.random() < 0.45 ? U.pick(P.tutti) : P.casuale(1 + U.rnd(0, 9998), liv || U.rnd(1, 3)); if (ok(p)) return p; } return P.tutti[0]; }
function senzaCurve(p) { return 'ABCDEF'.split('').every(function (v) { return !S.vista(p.solido, v).curve.length; }); }

/* ================= errori inseriti ================= */
/* una vista con un errore: tipo 'manca' | 'tipo' | 'troppo'; restituisce { R, e } oppure null */
function guasta(R, tipo, rnd) {
 var o = normale(R), i, l, b = o.box; rnd = rnd || Math.random; function pick(a) { return a[Math.floor(rnd() * a.length)]; }
 function interna(l) { return ![0, 1].some(function (i) { return [b[i], b[i + 2]].some(function (v) { return Math.abs(l.a[i] - v) < 0.01 && Math.abs(l.b[i] - v) < 0.01; }); }); }
 var el = o.linee.filter(interna).filter(function (l) { return Math.hypot(l.a[0] - l.b[0], l.a[1] - l.b[1]) >= 8; }).concat(o.archi.filter(function (c) { return c.intero; }));
 if (tipo === 'manca') { if (!el.length) return null; l = pick(el); o.linee = o.linee.filter(function (x) { return x !== l; }); o.archi = o.archi.filter(function (x) { return x !== l; }); return { R: o, e: l }; }
 if (tipo === 'tipo') { if (!el.length) return null; l = pick(el); l.tipo = l.tipo === 'v' ? 'n' : 'v'; return { R: o, e: l }; }
 var vero = normale(R), xs = [], ys = []; o.linee.forEach(function (l) { [l.a, l.b].forEach(function (p) { if (xs.indexOf(p[0]) < 0) xs.push(p[0]); if (ys.indexOf(p[1]) < 0) ys.push(p[1]); }); }); xs.sort(function (a, b) { return a - b; }); ys.sort(function (a, b) { return a - b; });
 for (i = 0; i < 80; i++) {
  var vert = rnd() < 0.5, A = vert ? xs : ys, B = vert ? ys : xs, c = pick(A), k = Math.floor(rnd() * (B.length - 1)), s = B[k], z = B[k + 1]; if (z - s < 10) continue;
  l = { a: vert ? [c, s] : [s, c], b: vert ? [c, z] : [z, c], tipo: 'v' }; var q = T.confronta({ linee: vero.linee, archi: vero.archi }, [{ k: 'l', t: 'v', a: l.a, b: l.b }], { assi: false });
  if (!q.giuste.length && !q.sbagliate.length && q.troppo.length === 1) { o.linee.push(l); return { R: o, e: l }; }
 }
 return null;
}
var ERR = { manca: 'manca una linea', tipo: 'una linea ha il tipo sbagliato', troppo: 'c\'è una linea di troppo' };

/* ================= foglio e scala ================= */
var FORMATI = { A0: [1189, 841, 1159, 821], A1: [841, 594, 811, 574], A2: [594, 420, 564, 400], A3: [420, 297, 390, 277], A4: [297, 210, 267, 190] }; // orizzontale: base, altezza; zona di disegno con margini 20 e 10 mm
var ZONA_A4 = [180, 277]; // A4 verticale (UNI EN ISO 5457)
var SCALE = [[10, 1], [5, 1], [2, 1], [1, 1], [1, 2], [1, 5], [1, 10], [1, 20], [1, 50], [1, 100]];
function scritta(s) { return s[0] + ':' + s[1]; }
function zona(f) { return f === 'A4' ? ZONA_A4 : [FORMATI[f][2], FORMATI[f][3]]; }
/* ingombro sul foglio di fronte, dall'alto e da sinistra, distanziate di gap mm (mm sul foglio) */
function ingombro(d, s, gap) { var k = s[0] / s[1]; return [(d[0] + d[1]) * k + gap, (d[2] + d[1]) * k + gap]; }
function entra(d, s, f, gap) { var z = zona(f), i = ingombro(d, s, gap); return i[0] <= z[0] + 1e-9 && i[1] <= z[1] + 1e-9; }
function scalaMax(d, f, gap) { for (var i = 0; i < SCALE.length; i++) if (entra(d, SCALE[i], f, gap)) return SCALE[i]; return null; }
function genFoglio(tipo, st) {
 if (tipo === 'scala') { var i, d, f, s; do { f = U.pick(['A2', 'A3', 'A4']); d = [U.rnd(4, 60) * 10, U.rnd(2, 30) * 10, U.rnd(2, 40) * 10]; s = scalaMax(d, f, 20); i = SCALE.indexOf(s); } while (i < 1 || i > SCALE.length - 3); st.d = d; st.f = f; st.s = [1, 1];
  var o = U.opzioni(scritta(s), [scritta(SCALE[i - 1]), scritta(SCALE[i + 1]), scritta(SCALE[i > 1 ? i - 2 : i + 2])]), a = ingombro(d, s, 20), b = ingombro(d, SCALE[i - 1], 20), z = zona(f);
  return { tool: 'fscala', testo: 'Pezzo di ' + d[0] + ' × ' + d[1] + ' × ' + d[2] + ' mm (larghezza × profondità × altezza), tre viste: di fronte, dall\'alto, da sinistra, distanti 20 mm. Foglio ' + f + (f === 'A4' ? ' verticale' : ' orizzontale') + '. Qual è la scala raccomandata più grande che ci sta?', opz: o.opz, ok: o.ok, sol: 'In larghezza servono (' + d[0] + ' + ' + d[1] + ')·scala + 20, in altezza (' + d[2] + ' + ' + d[1] + ')·scala + 20. Zona di disegno: ' + z[0] + ' × ' + z[1] + ' mm. Con ' + scritta(s) + ' servono ' + N.fmt(a[0], 4) + ' × ' + N.fmt(a[1], 4) + ' mm; con ' + scritta(SCALE[i - 1]) + ' ne servirebbero ' + N.fmt(b[0], 4) + ' × ' + N.fmt(b[1], 4) + '.' }; }
 if (tipo === 'misura') { var e = U.pick([[10, 1], [5, 1], [2, 1], [1, 2], [1, 5], [1, 10], [1, 20]]), vero = U.rnd(3, 40) * (e[1] > 1 ? 20 : 1), dis = vero * e[0] / e[1], dir = Math.random() < 0.5;
  return dir ? { tool: 'fmis', testo: 'Uno spigolo è lungo ' + vero + ' mm. Quanto è lungo il segmento disegnato in scala ' + scritta(e) + '?', forma: 'num', atteso: dis, unita: 'mm', sol: 'scala = disegno : pezzo, quindi disegno = ' + vero + ' · ' + e[0] + '/' + e[1] + ' = ' + N.fmt(dis, 5) + ' mm. La quota scritta resta ' + vero + '.' }
   : { tool: 'fmis', testo: 'Su un disegno in scala ' + scritta(e) + ' un segmento misura ' + N.fmt(dis, 5) + ' mm. Quale quota va scritta?', forma: 'num', atteso: vero, unita: 'mm', sol: 'Si quota sempre il pezzo vero: ' + N.fmt(dis, 5) + ' · ' + e[1] + '/' + e[0] + ' = ' + vero + ' mm.' }; }
 var n = U.pick(['A1', 'A2', 'A3', 'A4']), q = FORMATI[n], t = q[1] + ' × ' + q[0] + ' mm', op = U.opzioni(t, ['A0', 'A1', 'A2', 'A3', 'A4'].filter(function (x) { return x !== n; }).map(function (x) { return FORMATI[x][1] + ' × ' + FORMATI[x][0] + ' mm'; }).sort(function () { return Math.random() - 0.5; }));
 return { tool: 'fform', testo: 'Quanto misura un foglio ' + n + ' rifilato?', opz: op.opz, ok: op.ok, sol: 'A0 = 841 × 1189 mm (1 m², lati in rapporto √2). Ogni formato è la metà del precedente, tagliato sul lato lungo: per ' + n + ' ' + t + '.' };
}

/* ================= pennello dei tipi di linea ================= */
/* figura inventata: albero con flangia. Ogni gruppo: { id, nome, tipo giusto, perche, seg: [[x0, y0, x1, y1], ...] } */
var TIPI = { '01.1': ['Continua fine', 'f'], '01.2': ['Continua grossa', 'v'], '02.1': ['A tratti fine', 'n'], '04.1': ['Mista fine a punto e tratto', 'a'], '04.2': ['Mista grossa a punto e tratto', 'g'], '05.1': ['Mista fine a due punti', 'p'] };
function onda(x, y0, y1) { var o = [], n = 12, i; for (i = 0; i < n; i++) o.push([x + 1.1 * Math.sin(i * 1.7) * (i ? 1 : 0), y0 + (y1 - y0) * i / n, x + (i + 1 < n ? 1.1 * Math.sin((i + 1) * 1.7) : 0), y0 + (y1 - y0) * (i + 1) / n]); return o; }
var GRUPPI = [
 { id: 'contorno', nome: 'Contorno della flangia e dell\'albero', tipo: '01.2', perche: 'spigoli e contorni in vista', seg: [[40, -30, 40, 30], [55, -30, 55, 30], [40, 30, 55, 30], [40, -30, 55, -30], [0, 15, 40, 15], [0, -15, 40, -15], [55, 12, 80, 12], [55, -12, 80, -12]] },
 { id: 'cresta', nome: 'Cresta della filettatura', tipo: '01.2', perche: 'le creste della filettatura sono il contorno in vista della vite', seg: [[80, 12, 104, 12], [80, -12, 104, -12], [104, -12, 104, 12]] },
 { id: 'fondo', nome: 'Fondo della filettatura', tipo: '01.1', perche: 'i fondi della filettatura si disegnano con la continua fine', seg: [[80, 10, 104, 10], [80, -10, 104, -10]] },
 { id: 'termine', nome: 'Termine del tratto utile filettato', tipo: '01.2', perche: 'il termine della filettatura a filetto completo è una continua grossa', seg: [[80, -12, 80, 12]] },
 { id: 'fori', nome: 'Fori della flangia (dentro il materiale)', tipo: '02.1', perche: 'spigoli e contorni nascosti', seg: [[40, 26, 55, 26], [40, 18, 55, 18], [40, -26, 55, -26], [40, -18, 55, -18]] },
 { id: 'asse', nome: 'Asse dell\'albero', tipo: '04.1', perche: 'assi e linee di simmetria', seg: [[-6, 0, 110, 0]] },
 { id: 'assifori', nome: 'Assi dei fori della flangia', tipo: '04.1', perche: 'assi e linee di simmetria', seg: [[36, 22, 59, 22], [36, -22, 59, -22]] },
 { id: 'rottura', nome: 'Interruzione dell\'albero a mano libera', tipo: '01.1', perche: 'limite di vista interrotta: continua fine irregolare (01.1.18)', seg: onda(0, -15, 15) },
 { id: 'misura', nome: 'Linea di misura', tipo: '01.1', perche: 'linee di misura', seg: [[40, 42, 55, 42]] },
 { id: 'riferimento', nome: 'Linee di riferimento della quota', tipo: '01.1', perche: 'linee di riferimento', seg: [[40, 31, 40, 44], [55, 31, 55, 44]] },
 { id: 'spianatura', nome: 'Diagonali della spianatura', tipo: '01.1', perche: 'diagonali che indicano una superficie piana su un cilindro', seg: [[60, -6, 75, 6], [60, 6, 75, -6]] },
 { id: 'bordospian', nome: 'Contorno della spianatura', tipo: '01.2', perche: 'spigoli in vista', seg: [[60, -6, 75, -6], [75, -6, 75, 6], [75, 6, 60, 6], [60, 6, 60, -6]] },
 { id: 'adiacente', nome: 'Contorno del pezzo adiacente (carter)', tipo: '05.1', perche: 'contorni di pezzi adiacenti, disegnati solo come riferimento', seg: [[40, 36, 30, 36], [30, 36, 30, 17], [30, 17, 40, 17], [40, -36, 30, -36], [30, -36, 30, -17], [30, -17, 40, -17]] },
 { id: 'traccia', nome: 'Posizione del piano di sezione', tipo: '04.2', perche: 'posizione dei piani di taglio e di sezione (04.2.2, slide 36)', seg: [[14, 19, 14, 31], [14, -19, 14, -31]] }
];
function correggiLinee(scelte) { return GRUPPI.map(function (q) { return { id: q.id, ok: scelte[q.id] === q.tipo, data: scelte[q.id] || null }; }); }

/* ================= interfacce ================= */
function toolTavolo(el, opts) {
 el.appendChild(h('div', { class: 'nt', style: 'margin:0 0 10px', text: 'Due viste sono date: disegna la terza nel campo azzurro. Le linee tratteggiate ti portano da una vista all\'altra. Un quadretto = 5 mm.' }));
 var n = 0; return T.monta(el, { dati: opts.dati, onEsito: function (ok) { if (opts.onResult) opts.onResult('atlas-b5-tavolo-' + (++n), ok); } });
}
function opzioniFigure(q, st, figure, ok, onEsito, upd) { // quattro disegni cliccabili
 var gr = h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:8px' }), lato = Math.max.apply(null, figure.map(function (f) { return Math.max(f.box[2], f.box[3]); }));
 figure.forEach(function (f, i) { var col = st.esito ? (i === ok ? 'var(--ok)' : i === st.scelta ? 'var(--rv)' : 'transparent') : 'transparent'; var b = h('button', { class: 'carta', 'aria-label': 'disegno ' + (i + 1), style: 'padding:0;border:3px solid ' + col + ';cursor:pointer;background:#f6f4ec;border-radius:10px', html: figura(f, lato), onclick: function () { if (st.esito) return; st.scelta = i; st.esito = { ok: i === ok }; onEsito(i === ok); upd(); } }); gr.appendChild(b); });
 q.appendChild(gr); if (st.esito) q.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto' : '❌ Non è giusto: quella verde è la vista calcolata dal pezzo.' }));
}
/* pulsante spento finché manca qualcosa */
function attivo(si, a) { var b = h('button', a); b.disabled = !si; return b; }
function toolRiconosci(el, opts) {
 T.stile(); var st = U.nuovoStato(), cv = h('canvas', { class: 'tred' }), tre = null, esito = U.esitoFn('b5', st, opts), q = h('div', {});
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Che cosa si vede lungo la freccia?' }), cv, h('div', { class: 'nt', text: 'Trascina per girare il pezzo. La freccia gialla indica da dove si guarda; la vista di fronte è la A.' })]), h('div', { class: 'pan' }, [q])])]));
 function nuova() {
  var f = null, p, v; while (!f) { p = pezzoCaso(senzaCurve); v = U.pick(['B', 'C', 'D', 'E', 'F', 'A']); f = genRiconosci(p, v); }
  var o = U.mescola([0, 1, 2, 3]); st.ex = { tool: 'riconosci', p: p, v: v, fig: o.map(function (i) { return f[i]; }), ok: o.indexOf(0) }; st.esito = null; st.scelta = undefined;
  var fr = {}; fr[v] = true; if (v !== 'A') fr.A = true; var az = { D: -0.6, F: 2.5 }[v] || 0.6, ele = v === 'E' ? -0.5 : 0.5; if (!tre) tre = F.gira3D(cv, p.solido, { frecce: fr, az: az, el: ele }); else { tre.frecce(fr); tre.solido(p.solido); tre.vista(az, ele); } upd();
 }
 function upd() {
  q.innerHTML = ''; var e = st.ex; q.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px', text: 'Quale disegno è la ' + S.VISTE[e.v].nome + ' (freccia ' + e.v + ')?' })); opzioniFigure(q, st, e.fig, e.ok, esito, upd);
  if (st.esito) q.appendChild(h('div', { class: 'nt', text: 'Le altre sono la vista opposta, la vista specchiata, quella con linee nascoste e in vista scambiate o una vista da un\'altra direzione.' }));
  q.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altro pezzo', onclick: nuova }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Giuste ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
 }
 nuova();
}
function toolDisponi(el, opts) {
 T.stile(); var st = { punti: { ok: 0, tot: 0 }, n: 0 }, fo = h('div', { class: 'carta' }), dx = h('div', {}), POSTI = ['sopra', 'sotto', 'sinistra', 'destra'];
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Metti ogni vista al suo posto' }), fo]), h('div', { class: 'pan' }, [dx])])]));
 function attesa(m) { return m === 'I' ? { sopra: 'E', sotto: 'B', sinistra: 'D', destra: 'C' } : { sopra: 'B', sotto: 'E', sinistra: 'C', destra: 'D' }; }
 function nuova() {
  var p = pezzoCaso(function (p) { if (!senzaCurve(p)) return false; var v = ['B', 'C', 'D', 'E'].map(function (k) { return normale(S.vista(p.solido, k)); }); return v.every(function (a, i) { return v.every(function (b, j) { return i === j || !uguali(a, b); }); }); });
  st.p = p; st.m = Math.random() < 0.6 ? 'I' : 'III'; st.ord = U.mescola(['B', 'C', 'D', 'E']); st.posti = {}; st.sel = null; st.esito = null; upd();
 }
 function upd() {
  var d = st.p.dim, m = 12, box = [-d[1] - 34, -d[1] - 34, d[0] + d[1] + 34, d[2] + d[1] + 34], C = { sopra: [0, d[2] + 17, d[0], d[1]], sotto: [0, -17 - d[1], d[0], d[1]], sinistra: [-17 - d[1], 0, d[1], d[2]], destra: [d[0] + 17, 0, d[1], d[2]] }, s = F.vista(S.vista(st.p.solido, 'A'), [0, 0]), at = attesa(st.m);
  s += '<text x="' + d[0] / 2 + '" y="7" font-size="4" text-anchor="middle" fill="#5a6480">A</text>';
  POSTI.forEach(function (k) { var c = C[k], v = st.posti[k], col = st.esito ? (v === at[k] ? '#12854a' : '#e8590c') : '#1c62d1', w = c[2], alt = c[3];
   s += '<g data-posto="' + k + '"' + (st.esito ? '' : ' data-premi="Posto ' + { sopra: 'sopra', sotto: 'sotto', sinistra: 'a sinistra', destra: 'a destra' }[k] + (v ? ': vista ' + (st.ord.indexOf(v) + 1) : ', vuoto') + '"') + ' style="cursor:pointer"><rect x="' + (c[0] - 4) + '" y="' + (-c[1] - alt - 4) + '" width="' + (w + 8) + '" height="' + (alt + 8) + '" fill="' + col + '" fill-opacity="0.06" stroke="' + col + '" stroke-width="' + (st.esito ? 0.8 : 0.35) + '" stroke-dasharray="' + (st.esito ? '' : '2 1.5') + '"/>';
   if (v) { var R = normale(S.vista(st.p.solido, v)), kx = Math.min(1, w / R.box[2], alt / R.box[3]); s += '<g transform="translate(' + (c[0] + (w - kx * R.box[2]) / 2) + ' ' + (-c[1] - (alt - kx * R.box[3]) / 2) + ') scale(' + kx + ')">' + F.vista(R, [0, 0]) + '</g>'; }
   s += '</g>'; });
  fo.innerHTML = F.svg(s, box, m); Array.prototype.forEach.call(fo.querySelectorAll('[data-posto]'), function (e) { e.addEventListener('click', function () { if (st.esito) return; var k = e.getAttribute('data-posto'); if (st.sel) { POSTI.forEach(function (q) { if (st.posti[q] === st.sel) delete st.posti[q]; }); st.posti[k] = st.sel; st.sel = null; } else delete st.posti[k]; upd(); }); });
  dx.innerHTML = ''; dx.appendChild(h('div', { style: 'font-size:16px;margin-bottom:6px', text: 'Il foglio porta questo simbolo. La vista A è quella di fronte.' })); dx.appendChild(h('div', { class: 'carta', style: 'max-width:190px;margin-bottom:10px', html: F.simbolo(st.m) }));
  dx.appendChild(h('div', { class: 'nt', style: 'margin:0 0 6px', text: st.sel ? 'Ora clicca il posto sul foglio.' : 'Clicca una vista, poi il suo posto. Un clic su un posto occupato lo libera.' }));
  var gr = h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:8px' }), lato = Math.max(d[0], d[1], d[2]);
  st.ord.forEach(function (v, i) { var messa = POSTI.some(function (k) { return st.posti[k] === v; }), R = normale(S.vista(st.p.solido, v)); gr.appendChild(h('button', { class: 'carta', 'aria-label': 'Vista ' + (i + 1) + (st.esito ? ': ' + S.VISTE[v].nome : messa ? ', già sul foglio' : ''), 'aria-pressed': String(st.sel === v), style: 'padding:0;cursor:pointer;border:3px solid ' + (st.sel === v ? 'var(--ac)' : 'transparent') + ';border-radius:10px;opacity:' + (messa ? 0.35 : 1), html: figura(R, lato) + (st.esito ? '<div style="color:#1b2233;font-size:13px;padding:2px 6px 6px">' + S.VISTE[v].nome + '</div>' : ''), onclick: function () { if (st.esito) return; st.sel = st.sel === v ? null : v; upd(); } })); }); dx.appendChild(gr);
  if (st.esito) { dx.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Tutte al loro posto' : '❌ Non tutte: in arancio quelle fuori posto' })); dx.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: st.m === 'I' ? 'Primo diedro (europeo): il pezzo sta tra chi guarda e il piano, quindi ogni vista finisce dalla parte opposta. Da sinistra → a destra, dall\'alto → sotto.' : 'Terzo diedro (americano): il piano sta tra chi guarda e il pezzo, quindi ogni vista resta dalla sua parte. Da sinistra → a sinistra, dall\'alto → sopra.' })); }
  else dx.appendChild(attivo(POSTI.every(function (k) { return st.posti[k]; }), { class: 'eb prim', style: 'margin-top:8px', text: 'Verifica', onclick: function () { if (POSTI.some(function (k) { return !st.posti[k]; })) return; var ok = POSTI.every(function (k) { return st.posti[k] === at[k]; }); st.esito = { ok: ok }; st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b5-disponi-' + (++st.n), ok); upd(); } }));
  dx.appendChild(h('button', { class: 'eb', style: 'margin-top:8px', text: 'Altro pezzo', onclick: nuova })); if (st.punti.tot) dx.appendChild(h('span', { class: 'nt', style: 'margin-left:8px', text: 'Giuste ' + st.punti.ok + ' su ' + st.punti.tot }));
 }
 nuova();
}
function toolErrore(el, opts) {
 T.stile(); var st = U.nuovoStato(), esito = U.esitoFn('b5', st, opts), cv = h('canvas', { class: 'tred' }), tre = null, fo = h('div', { class: 'carta' }), q = h('div', {});
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Tre viste, un solo errore' }), fo]), h('div', { class: 'pan' }, [cv, q])])]));
 function nuova() { var z = null, p, v, t; while (!z) { p = pezzoCaso(senzaCurve); v = U.pick(['A', 'B', 'C']); t = U.pick(['manca', 'tipo', 'troppo']); z = guasta(S.vista(p.solido, v), t); } st.ex = { tool: 'errore', p: p, v: v, t: t, z: z }; st.esito = null; st.sv = null; st.et = null; if (!tre) tre = F.gira3D(cv, p.solido, { frecce: { A: true } }); else { tre.solido(p.solido); tre.vista(0.6, 0.5); } upd(); }
 function upd() {
  var e = st.ex, pos = F.posti(e.p.dim), s = '', box = [0, pos.B[1], pos.C[0], e.p.dim[2]];
  ['A', 'B', 'C'].forEach(function (v) { var c = F.campo(e.p.dim, v, pos[v]), o = [c[0], c[1]], col = st.esito ? (v === e.v ? '#12854a' : v === st.sv ? '#e8590c' : null) : v === st.sv ? '#1c62d1' : null; s += '<g data-v="' + v + '"' + (st.esito ? '' : ' data-premi="' + S.VISTE[v].nome + (v === st.sv ? ', scelta' : '') + '"') + ' style="cursor:pointer"><rect x="' + (c[0] - 6) + '" y="' + (-c[3] - 6) + '" width="' + (c[2] - c[0] + 12) + '" height="' + (c[3] - c[1] + 12) + '" fill="' + (col || '#fff') + '" fill-opacity="' + (col ? 0.08 : 0.01) + '" stroke="' + (col || 'none') + '" stroke-width="0.5"/>' + F.vista(v === e.v && !st.esito ? e.z.R : normale(S.vista(e.p.solido, v)), o);
   if (v === e.v && st.esito) { var l = e.z.e; s += l.a ? F.linea(l.a, l.b, l.tipo === 'n' ? 'n' : 'v', o, '#d6336c', 1.3) : F.arco({ c: l.c, r: l.r, a0: 0, a1: 2 * Math.PI, intero: true, tipo: l.tipo }, o, '#d6336c', 1.3); } s += '</g>'; });
  fo.innerHTML = F.svg(s, box, 10); Array.prototype.forEach.call(fo.querySelectorAll('[data-v]'), function (x) { x.addEventListener('click', function () { if (st.esito) return; st.sv = x.getAttribute('data-v'); upd(); }); });
  q.innerHTML = ''; q.appendChild(h('div', { style: 'font-size:16px;margin:8px 0', text: 'Confronta con il pezzo in 3D: clicca la vista sbagliata, poi scegli l\'errore.' }));
  Object.keys(ERR).forEach(function (k) { q.appendChild(h('button', { class: 'eb' + (st.et === k ? ' on' : ''), text: ERR[k], onclick: function () { if (st.esito) return; st.et = k; upd(); } })); });
  if (!st.esito) q.appendChild(h('div', { style: 'margin-top:8px' }, [attivo(st.sv && st.et, { class: 'eb prim', text: 'Verifica', onclick: function () { if (!st.sv || !st.et) return; var ok = st.sv === e.v && st.et === e.t; st.esito = { ok: ok }; esito(ok); upd(); } }), h('span', { class: 'nt', text: st.sv ? ' Vista scelta: ' + S.VISTE[st.sv].nome : '' })]));
  else { q.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: (st.esito.ok ? '✅ Trovato' : '❌ Non è questo') })); q.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: 'Errore nella ' + S.VISTE[e.v].nome + ': ' + { manca: 'mancava la linea rossa.', tipo: 'la linea rossa era disegnata ' + (e.z.e.tipo === 'v' ? 'in vista, ma è nascosta.' : 'a tratti, ma è in vista.'), troppo: 'la linea rossa non corrisponde a nessuno spigolo.' }[e.t] + ' Ora la vista è corretta.' })); }
  q.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb', text: 'Altro disegno', onclick: nuova }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Giuste ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
 }
 nuova();
}
function toolLinee(el, opts) {
 T.stile(); var st = { pen: '01.2', sc: {}, esito: null, ult: null, n: 0 }, fo = h('div', { class: 'carta' }), pal = h('div', {}), q = h('div', {});
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Pennello dei tipi di linea' }), fo, h('div', { class: 'nt', text: 'Disegno di un albero con flangia, tutto tracciato uguale. Scegli un tipo di linea e clicca le linee a cui spetta.' })]), h('div', { class: 'pan' }, [pal, q])])]));
 function upd() {
  var C = st.esito ? correggiLinee(st.sc) : null, s = '', u = null;
  GRUPPI.forEach(function (G, i) { var t = st.sc[G.id], stl = t ? TIPI[t][1] : null, col = C ? (C[i].ok ? '#12854a' : '#d6336c') : t ? '#1b2233' : '#8a92a6'; s += '<g data-g="' + G.id + '" data-premi="' + G.nome + ': ' + (t ? t + ' ' + TIPI[t][0].toLowerCase() : 'tipo da scegliere') + '" style="cursor:pointer">' + (st.ult === G.id ? G.seg.map(function (l) { return F.linea([l[0], l[1]], [l[2], l[3]], 'f', [0, 0], '#ffd24a', 2.2); }).join('') : '');
   if (G.id === 'rottura') s += F.curva({ p: G.seg.map(function (l) { return [l[0], l[1]]; }).concat([[0, 15]]), tipo: stl || 'f' }, [0, 0], col); else G.seg.forEach(function (l) { s += F.linea([l[0], l[1]], [l[2], l[3]], stl || 'f', [0, 0], col); });
   G.seg.forEach(function (l) { s += '<line x1="' + l[0] + '" y1="' + (-l[1]) + '" x2="' + l[2] + '" y2="' + (-l[3]) + '" stroke="#000" stroke-opacity="0" stroke-width="2.6"/>'; }); s += '</g>'; if (st.ult === G.id) u = G; });
  s += '<text x="47.5" y="-43" font-size="3.6" text-anchor="middle" fill="#1b2233">15</text>'; // quota della flangia
  [[14, 31, 1], [14, -31, 1]].forEach(function (a) { s += F.linea([a[0], a[1]], [a[0] + 9, a[1]], 'v', [0, 0]) + '<path d="M' + (a[0] + 9) + ' ' + (-a[1]) + 'l-3 -1v2z" fill="#1b2233"/><text x="' + (a[0] - 5) + '" y="' + (-a[1] + 1.5) + '" font-size="4" fill="#1b2233">A</text>'; });
  [[40, 42, 1], [55, 42, -1]].forEach(function (a) { s += '<path d="M' + a[0] + ' ' + (-a[1]) + 'l' + 3 * a[2] + ' -0.7v1.4z" fill="#1b2233"/>'; });
  fo.innerHTML = F.svg(s, [-6, -38, 110, 48], 4); Array.prototype.forEach.call(fo.querySelectorAll('[data-g]'), function (x) { x.addEventListener('click', function () { var k = x.getAttribute('data-g'); st.ult = k; if (!st.esito) st.sc[k] = st.pen; upd(); }); });
  pal.innerHTML = ''; Object.keys(TIPI).forEach(function (k) { pal.appendChild(h('button', { class: 'eb' + (st.pen === k ? ' on' : ''), style: 'display:flex;align-items:center;gap:10px;width:100%', html: '<span class="carta" style="width:90px;flex:0 0 90px;border-radius:4px"><svg viewBox="0 -4 36 8" style="display:block;width:100%">' + F.linea([1, 0], [35, 0], TIPI[k][1], [0, 0], null, F.STILE[TIPI[k][1]].w * 1.4) + '</svg></span><span>' + k + ' · ' + TIPI[k][0] + '</span>', onclick: function () { st.pen = k; upd(); } })); });
  q.innerHTML = ''; var mess = GRUPPI.filter(function (G) { return st.sc[G.id]; }).length;
  if (u) q.appendChild(h('div', { class: 'nt', style: 'color:var(--tx);font-size:15px', text: u.nome + (st.esito ? ': ' + u.tipo + ' (' + TIPI[u.tipo][0].toLowerCase() + '), ' + u.perche + '.' + (st.sc[u.id] !== u.tipo ? ' Tu: ' + (st.sc[u.id] || 'niente') + '.' : '') : st.sc[u.id] ? ' → ' + st.sc[u.id] : '') }));
  if (!st.esito) { q.appendChild(h('div', { class: 'nt', text: 'Gruppi di linee già scelti: ' + mess + ' su ' + GRUPPI.length })); q.appendChild(h('button', { class: 'eb prim', style: 'margin-top:8px', text: 'Verifica', onclick: function () { var g1 = GRUPPI.filter(function (G) { return !st.sc[G.id]; })[0]; if (g1) { st.ult = g1.id; upd(); q.appendChild(h('div', { class: 'err', text: 'Manca ancora: ' + g1.nome.toLowerCase() + ' (evidenziato in giallo).' })); return; } var ok = correggiLinee(st.sc).every(function (x) { return x.ok; }); st.esito = { ok: ok }; if (opts.onResult) opts.onResult('atlas-b5-linee-' + (++st.n), ok); st.ult = null; upd(); } })); }
  else { var sb = C.filter(function (x) { return !x.ok; }); q.appendChild(h('div', { class: 'fbk ' + (sb.length ? 'no' : 'si'), text: sb.length ? '❌ ' + (GRUPPI.length - sb.length) + ' giusti su ' + GRUPPI.length : '✅ Tutti i tipi di linea giusti' })); if (sb.length) q.appendChild(h('ul', { class: 'com' }, GRUPPI.filter(function (G, i) { return !C[i].ok; }).map(function (G) { return h('li', { text: G.nome + ': ' + G.tipo + ', non ' + st.sc[G.id] + ' (' + G.perche + ').' }); }))); else q.appendChild(h('div', { class: 'nt', text: 'Clicca una linea per rileggere il motivo.' })); }
  q.appendChild(h('button', { class: 'eb', style: 'margin-top:8px', text: 'Ricomincia', onclick: function () { st.sc = {}; st.esito = null; st.ult = null; upd(); } }));
 }
 upd();
}
function toolFoglio(el, opts) {
 T.stile(); var st = U.nuovoStato(); st.d = [120, 60, 80]; st.f = 'A3'; st.s = [1, 1]; var fo = h('div', { class: 'carta' }), esito = U.esitoFn('b5', st, opts);
 var sf = U.selettore([['A4', 'A4'], ['A3', 'A3'], ['A2', 'A2'], ['A1', 'A1'], ['A0', 'A0']], 'A3', function (v) { st.f = v; upd(); }), ss = U.selettore(SCALE.map(function (s) { return [scritta(s), scritta(s)]; }), '1:1', function (v) { st.s = v.split(':').map(Number); upd(); });
 var c = ['Larghezza', 'Profondità', 'Altezza'].map(function (n, i) { return U.cursore(n, 10, 600, 10, st.d[i], 'mm', function (v) { st.d[i] = v; upd(); }); });
 var D = U.struttura(el, 'Il foglio e le tre viste', [fo, h('div', { class: 'riga' }, [h('label', { text: 'Foglio' }), sf, h('label', { text: 'Scala', style: 'min-width:0' }), ss])].concat(c), [['scala', 'Che scala ci sta?'], ['misura', 'Misure in scala'], ['formato', 'Formati']], nuova, 'Ingombro'); D.root.classList.add('dis');
 function nuova(t) { st.ex = genFoglio(t, st); st.ex.tipo = t; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; upd(); }
 function upd() {
  var A4 = st.f === 'A4', W = A4 ? 210 : FORMATI[st.f][0], H = A4 ? 297 : FORMATI[st.f][1], z = zona(st.f), k = st.s[0] / st.s[1], i = ingombro(st.d, st.s, 20), ok = entra(st.d, st.s, st.f, 20), cop = st.ex && st.ex.tipo === 'scala' && !st.esito;
  sf.value = st.f; ss.value = scritta(st.s); c.forEach(function (r, j) { r.set(st.d[j]); r.input.disabled = !!cop; }); sf.disabled = ss.disabled = !!cop;
  var x0 = 20, y0 = 10, w = W / 420, col = ok ? '#12854a' : '#d6336c', s = '<rect x="0" y="' + (-H) + '" width="' + W + '" height="' + H + '" fill="#fffef8" stroke="#8a92a6" stroke-width="' + 0.6 * w + '"/><rect x="' + x0 + '" y="' + (-y0 - z[1]) + '" width="' + z[0] + '" height="' + z[1] + '" fill="none" stroke="#1b2233" stroke-width="' + 1.2 * w + '"/>';
  var ct = Math.min(190, z[0]); s += '<rect x="' + (x0 + z[0] - ct) + '" y="' + (-y0 - 36) + '" width="' + ct + '" height="36" fill="none" stroke="#1b2233" stroke-width="' + 0.7 * w + '"/><text x="' + (x0 + z[0] - ct + 5) + '" y="' + (-y0 - 14) + '" font-size="9" fill="#5a6480">riquadro delle iscrizioni</text>';
  if (!cop) { var X = x0 + Math.max(0, (z[0] - i[0]) / 2), Y = y0 + z[1] - Math.max(0, (z[1] - i[1]) / 2), a = st.d[0] * k, p = st.d[1] * k, q = st.d[2] * k; [[X, Y - q, a, q, 'fronte'], [X, Y - q - 20 - p, a, p, 'alto'], [X + a + 20, Y - q, p, q, 'sinistra']].forEach(function (r) { s += '<rect x="' + r[0] + '" y="' + (-r[1] - r[3]) + '" width="' + r[2] + '" height="' + r[3] + '" fill="' + col + '" fill-opacity="0.12" stroke="' + col + '" stroke-width="' + 1.2 * w + '"/><text x="' + (r[0] + r[2] / 2) + '" y="' + (-r[1] - r[3] / 2 + 4 * w) + '" font-size="' + 11 * w + '" text-anchor="middle" fill="' + col + '">' + r[4] + '</text>'; }); }
  fo.innerHTML = F.svg(s, [0, 0, W, H], 8 * w); D.dati.className = cop ? 'veil' : '';
  D.kv.innerHTML = U.kvHtml([['Foglio ' + st.f, (A4 ? '210 × 297' : H + ' × ' + W) + ' mm'], ['Zona di disegno', z[0] + ' × ' + z[1] + ' mm'], ['Le viste occupano', N.fmt(i[0], 4) + ' × ' + N.fmt(i[1], 4) + ' mm'], ['Ci stanno?', cop ? '?' : ok ? 'sì' : 'no: scala più piccola o foglio più grande'], ['Scala più grande', cop ? '?' : scalaMax(st.d, st.f, 20) ? scritta(scalaMax(st.d, st.f, 20)) : 'oltre 1:100']]);
  U.pannelloDomanda(D.qbox, st, st.ex, esito, upd); U.piedeDomanda(D.qbox, st, nuova, function () { st.ex = null; st.esito = null; upd(); });
 }
 upd();
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'tavolo', title: 'Tavolo da disegno: la vista che manca', units: ['d5-5', 'd5-3'], largo: true, desc: 'Date due viste, disegna la terza con riga, compasso e linee di richiamo: il sito la confronta con il pezzo' },
 { id: 'riconosci', title: 'Riconosci la vista lungo la freccia', units: ['d5-5'] },
 { id: 'disponi', title: 'Metti le viste al loro posto', units: ['d5-5'] },
 { id: 'errore', title: 'Caccia all\'errore', units: ['d5-3', 'd5-5'] },
 { id: 'linee', title: 'Pennello dei tipi di linea', units: ['d5-3'] },
 { id: 'foglio', title: 'Foglio e scala', units: ['d5-2'] },
 { id: 'fscala', title: 'Scala più grande che ci sta', units: ['d5-2'], nascosto: true }, { id: 'fmis', title: 'Misure in scala', units: ['d5-2'], nascosto: true }, { id: 'fform', title: 'Formati dei fogli', units: ['d5-2'], nascosto: true }
];
var FN = { tavolo: toolTavolo, riconosci: toolRiconosci, disponi: toolDisponi, errore: toolErrore, linee: toolLinee, foglio: toolFoglio };
g.AtlasDisB5 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { // senza strumento scelto si apre il tavolo: uno alla volta, perché i disegni sono grandi
  opts = opts || {}; el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (FN[opts.tool] || toolTavolo)(a, opts); g.DisBanco.sistema(a);
 },
 _core: { normale: normale, specchio: specchio, uguali: uguali, scambia: scambia, genRiconosci: genRiconosci, senzaCurve: senzaCurve, guasta: guasta, genFoglio: genFoglio, scalaMax: scalaMax, ingombro: ingombro, entra: entra, zona: zona, FORMATI: FORMATI, SCALE: SCALE, GRUPPI: GRUPPI, TIPI: TIPI, correggiLinee: correggiLinee, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasDisB5;
})(typeof window !== 'undefined' ? window : globalThis);
