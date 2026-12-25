/* Disegno tecnico · laboratori del Blocco 2 (slide 1, p. 39–46; slide 2; Esercitazione 2): solidi e loro sezioni. Sei strumenti:
 *  taglia     – Taglia il solido: piano di taglio mobile, sezione nelle tre proiezioni e in vera grandezza (lab_taglia.js)
 *  costruisci – la curva punto per punto con i piani paralleli o con le generatrici
 *  puntosup   – punto su una superficie: data una proiezione, trovare le altre
 *  unavista   – vera grandezza della sezione di un cilindro da una vista sola (tipo tavola 2)
 *  inclinati  – solidi inclinati in tre posizioni e scelta della pianta giusta
 *  tavole     – tavole a mano da stampare in scala 1:1
 * Coordinate delle slide (x a sinistra, y verso chi guarda, z in alto); il piano di taglio è perpendicolare a π2: { Q: [u, z], al }.
 * Calcoli delle sezioni e figura nello spazio: tagli.js (DisTagli). */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var S = g.DisSolidi || req('../core/solidi.js'), F = g.DisFoglio || req('../core/foglio.js'), D = g.DisMonge || req('../b1/monge.js'), U = g.FisUI || req('../../fisica/core/ui.js'), T = g.DisTagli || req('./tagli.js'), LT = g.LabTaglia || req('./lab_taglia.js');
var h = U.h, V = S._vec, PI = Math.PI, GR = PI / 180, C = D.COL, ROSSO = T.ROSSO, BLU = T.BLU, CAT = T.CAT, BT = T.BT, f1 = T.f1, regolare = T.regolare, piramide = T.piramide, solido = T.solido, tagliato = T.tagliato, semi2 = T.semi2, raggio = T.raggio, corda = T.corda;
var involucro = T.involucro, sezione = T.sezione, angGen = T.angGen, curva = T.curva, p3 = T.p3, fronte = T.fronte, sopra = T.sopra, tre = T.tre, tracce = T.tracce, proiezioni = T.proiezioni, disegnaSezione = T.disegnaSezione, ingombro = T.ingombro, cerchioSvg = T.cerchioSvg, punto2 = T.punto2, motivo = T.motivo, TD = LT.TAVOLE;

/* ================= La curva punto per punto ================= */
function genCurva(k) {
 var d, pl; if (k === 'cil') { d = { k: 'cil', c: [40, 40], r: 5 * U.rnd(5, 6), h: 70 }; pl = { Q: [-40, 35], al: U.pick([30, 40, 45]) * GR }; } else if (k === 'sfera') { d = { k: 'sfera', c: [40, 40], r: 30, z0: 35 }; pl = { Q: [-40, U.pick([25, 35, 42])], al: U.pick([30, 45, 60]) * GR }; }
 else { d = { k: 'cono', c: [40, 40], r: U.pick([25, 30]), h: 70 }; pl = { ell: { Q: [-40, U.rnd(30, 36)], al: U.pick([25, 30, 35]) * GR }, par: { Q: [-40 - d.r + U.pick([10, 12, 15]), 0], al: angGen(d) }, ipe: { Q: [-40 - U.pick([10, 12]), 0], al: U.pick([80, 90]) * GR } }[k]; }
 var I = corda(d, pl), pt = [0.25, 0.5, 0.75].map(function (f) { var s = I[0] + f * (I[1] - I[0]); return punto2(d, pl, s); }); return { k: k, d: d, pl: pl, I: I, pt: pt };
}
/* distanza (mm) del clic dalla proiezione i del punto (o del suo simmetrico) */
function scarto(e, j, i, p) { var q = e.pt[j], y = e.d.c[1]; return Math.min.apply(null, [y + q.w, y - q.w].map(function (v) { return D.dist(p, D.pr([q.x, v, q.z], i)); })); }
var TOLL = 2.5;
function guida(d, q, met) { // costruzione ausiliaria del punto q
 var s = '', c = d.c; if (met === 'gen' && d.k === 'cono') { var R = raggio(d, q.z), m = d.r / R, G = [c[0] + (q.x - c[0]) * m, c[1] + q.w * m, 0], G2 = [G[0], c[1] - q.w * m, 0], W = [c[0], c[1], d.h]; s += D.seg(D.pr(W, 2), D.pr(G, 2), D.GIUSTO, 0.4) + [G, G2].map(function (A) { return D.seg(D.pr(W, 1), D.pr(A, 1), D.GIUSTO, 0.4) + D.punto(D.pr(A, 1), D.GIUSTO, 0.7); }).join('') + D.seg(D.pr(G, 2), D.pr(G2, 1), D.GIUSTO, 0.25, '1.5 1'); }
 else s += D.seg([-c[0] - d.r - 8, q.z], [72, q.z], D.GIUSTO, 0.4, '3 1.2') + cerchioSvg([-c[0], -c[1]], raggio(d, q.z), D.GIUSTO, 0.4, '3 1.2');
 return s + D.seg([-q.x, q.z], [-q.x, -c[1] - d.r - 4], D.GIUSTO, 0.25);
}
function toolCostruisci(el, opts) {
 D.stile(); var TIPI = [['ell', 'Cono: ellisse'], ['par', 'Cono: parabola'], ['ipe', 'Cono: iperbole'], ['cil', 'Cilindro'], ['sfera', 'Sfera']], st = { k: 'ell', met: 'par', aiuto: true, n: 0, punti: { ok: 0, tot: 0 } }, cur = null, dx = h('div', {});
 var fo = D.foglio({ box: BT, nome: 'Foglio: costruzione della curva', giu: muovi, muovi: muovi, su: clic, via: function () { cur = null; disegna(); }, mira: { passo: 1, grande: 10, punti: function () { var q = st.e.pt[st.j]; return st.fine ? [] : [[-q.x, q.z, 'P₂']]; } } }); el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'La curva, punto per punto' }), fo.el]), h('div', { class: 'pan' }, [dx])])]));
 function muovi(p) { if (st.fine) return; cur = p; disegna(); }
 function nuova() { st.e = genCurva(st.k); st.j = 0; st.i = 1; st.err = 0; st.qui = 0; st.fine = false; st.msg = null; st.dato = false; cur = null; upd(); }
 function clic(p) {
  if (st.fine) return; cur = null; var s = scarto(st.e, st.j, st.i, p), pos = 'P_' + st.i; if (s <= TOLL) { st.msg = ['si', '✅ ' + pos + ' giusto: c\'è anche il simmetrico Q_' + st.i + '.']; avanti(); }
  else { st.err++; st.qui++; if (st.qui >= 2) { st.msg = ['no', '❌ Fuori di ' + f1(s) + ' mm. ' + pos + ' lo metto io: guarda la costruzione, poi continua.']; st.dato = true; avanti(); } else st.msg = ['no', '❌ Fuori di ' + f1(s) + ' mm. ' + (st.i === 1 ? 'P_1 sta sotto P_2, sulla stessa verticale, e sulla ' + (st.met === 'gen' && st.e.d.k === 'cono' ? 'prima proiezione della generatrice.' : 'circonferenza ausiliaria.') : 'P_3 ha la quota di P_2 e la profondità y di P_1.')]; } upd();
 }
 function avanti() { st.qui = 0; if (st.i === 1) st.i = 3; else { st.i = 1; st.j++; if (st.j >= st.e.pt.length) { st.fine = true; var ok = st.err === 0; st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b2-costruisci-' + (++st.n), ok); } } }
 function disegna() {
  var e = st.e, d = e.d, s = D.sfondo(BT) + tre(solido(d), { nascoste: false }) + tracce(e.pl, BT), q = st.fine ? null : e.pt[st.j], yc = d.c[1];
  if (q && st.aiuto) { s += guida(d, q, st.met); if (st.i === 3) [q.w, -q.w].forEach(function (w) { s += D.richiami([q.x, yc + w, q.z], D.GIUSTO, 0.25); }); }
  e.I.forEach(function (t) { var a = punto2(d, e.pl, t); [a.w, -a.w].forEach(function (w) { [1, 2, 3].forEach(function (i) { s += D.punto(D.pr([a.x, yc + w, a.z], i), '#1b2233', 0.9); }); }); });
  e.pt.forEach(function (a, j) { s += D.punto([-a.x, a.z], ROSSO, 0.9); [1, 3].forEach(function (i) { if (!(st.fine || j < st.j || (j === st.j && i === 1 && st.i === 3))) return; [a.w, -a.w].forEach(function (w) { s += D.punto(D.pr([a.x, yc + w, a.z], i), ROSSO, 1.1); }); }); });
  if (q) s += D.scritta([-q.x + 1.8, q.z - 4], 'P_2', ROSSO); if (st.fine) { var P = proiezioni(d, e.pl, sezione(d, e.pl)); [0, 2].forEach(function (i) { s += (D.area(P[i]) > 1 ? D.ombraDi(P[i], 3, 45, ROSSO) : '') + D.spezzata(P[i], ROSSO, 0.8, true); }); }
  if (cur && !st.fine) s += D.seg([cur[0], BT[1]], [cur[0], BT[3]], C[1], 0.15) + D.seg([BT[0], cur[1]], [BT[2], cur[1]], C[1], 0.15) + cerchioSvg(cur, 1.5, C[1], 0.4); fo.disegna(s);
 }
 function upd() {
  disegna(); var e = st.e, d = e.d, cono = d.k === 'cono'; dx.innerHTML = '';
  dx.appendChild(h('div', { class: 'riga' }, [h('label', { text: 'Solido e curva' }), U.selettore(TIPI, st.k, function (v) { st.k = v; nuova(); })]));
  if (cono) dx.appendChild(h('div', { class: 'riga' }, [h('label', { text: 'Metodo' }), U.selettore([['par', 'piani paralleli'], ['gen', 'generatrici']], st.met, function (v) { st.met = v; upd(); })]));
  if (!st.fine) { var q = e.pt[st.j]; dx.appendChild(h('div', { style: 'font-size:16px;line-height:1.5;margin:8px 0', text: 'Punto ' + (st.j + 1) + ' di 3. ' + (st.i === 1 ? 'Clicca P_1 in pianta.' : 'Clicca P_3 nella vista da sinistra.') }));
   dx.appendChild(h('ol', { class: 'com', style: 'padding-left:20px;font-size:14px;line-height:1.5;color:var(--mu)' }, (cono && st.met === 'gen' ? ['Per V_2 e P_2 passa una generatrice: arriva alla base in G_2.', 'In pianta G_1 sta sulla circonferenza di base, sotto G_2; la generatrice è V_{1}G_1.', 'P_1 è dove la verticale di P_2 incontra V_{1}G_1.', 'P_3: quota di P_2, profondità di P_1 riportata con l\'arco.'] : ['Un piano orizzontale per P_2 (quota ' + f1(q.z) + ' mm) taglia il solido in una circonferenza' + (d.k === 'cil' ? ' uguale alla base' : ' di raggio ' + f1(raggio(d, q.z)) + ' mm') + '.', 'Lo stesso piano taglia il piano di sezione in una retta perpendicolare a π_2, vista come punto in P_2.', 'In pianta: P_1 è dove la verticale di P_2 incontra la circonferenza.', 'P_3: quota di P_2, profondità di P_1 riportata con l\'arco.']).map(function (t) { return h('li', { text: t }); })));
  } else { var c = curva(d, e.pl); dx.appendChild(h('div', { style: 'font-size:16px;margin:8px 0', text: 'Curva completa: ' + c.nome + '. ' + (st.err ? 'Errori: ' + st.err + '.' : 'Nessun errore.') })); dx.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: motivo(d, e.pl, c) })); }
  if (st.msg) dx.appendChild(h('div', { class: 'fbk ' + st.msg[0], text: st.msg[1] }));
  var ai = h('input', { type: 'checkbox' }); ai.checked = st.aiuto; ai.onchange = function () { st.aiuto = ai.checked; disegna(); }; dx.appendChild(h('label', { class: 'nt', style: 'display:flex;gap:8px;align-items:center;margin:8px 0' }, [ai, 'Mostra la costruzione (toglila quando ti senti sicuro)'])); dx.appendChild(h('div', { class: 'nt', text: 'Punti neri: gli estremi della curva, che si leggono subito dalla vista di fronte. Un clic vale entro ' + f1(TOLL) + ' mm.' }));
  dx.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb' + (st.fine ? ' prim' : ''), text: 'Altra curva', onclick: nuova }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Senza errori ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
 }
 nuova();
}

/* ================= Punto su una superficie ================= */
function genPunto() {
 for (;;) {
  var k = U.pick(['prisma3', 'prisma6', 'piramide3', 'piramide4', 'cilindro', 'cono', 'cono', 'sfera', 'sfera']), d = CAT[k][1], alto = Math.random() < 0.5 && ['piramide3', 'piramide4', 'cono', 'sfera'].indexOf(k) >= 0, a = 5 * U.rnd(2, 14), b = 5 * U.rnd(1, 13), P, m = 4, viz;
  if (alto) { viz = [[m, 0], [-m, 0], [0, m], [0, -m]].every(function (v) { return sopra(d, a + v[0], b + v[1]); }); P = viz && sopra(d, a, b); } else { viz = [[m, 0], [-m, 0], [0, m], [0, -m]].every(function (v) { return b + v[1] > 0 && fronte(d, -a + v[0], b + v[1]); }); P = viz && fronte(d, -a, b); }
  if (P && Math.abs(P[1] - 40) > 3) return { k: k, d: d, P: P, dato: alto ? 1 : 2 };
 }
}
function chiede(e) { return e.dato === 1 ? [2, 3] : [1, 3]; }
var COME = {
 prisma: 'La faccia laterale è verticale: in pianta si riduce a un lato della base, quindi P_1 sta su quel lato.', piramide: 'Per il vertice e per P si traccia una retta della faccia: arriva alla base, e sulla sua proiezione sta l\'altra proiezione di P.',
 cilindro: 'La superficie laterale in pianta è la circonferenza di base: P_1 sta lì.', cono: 'Due modi: la generatrice per P (dal vertice alla base) oppure la circonferenza orizzontale alla quota di P.', sfera: 'La sfera non ha generatrici: si usa la circonferenza orizzontale (o frontale) che passa per P.'
};
function toolPunto(el, opts) {
 D.stile(); var st = { n: 0, punti: { ok: 0, tot: 0 } }, cur = null, dx = h('div', {}), fo = D.foglio({ box: BT, nome: 'Foglio: punto sulla superficie', giu: muovi, muovi: muovi, su: function (p) { if (st.esito) return; st.m[st.sel] = p; var k = chiede(st.e).filter(function (i) { return !st.m[i]; }); if (k.length) st.sel = k[0]; cur = null; upd(); }, via: function () { cur = null; disegna(); }, mira: { passo: 1, grande: 10, punti: function () { var a = D.pr(st.e.P, st.e.dato); return [[a[0], a[1], 'P' + ['', '₁', '₂', '₃'][st.e.dato] + ' dato']]; } } });
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Dove sta il punto?' }), fo.el]), h('div', { class: 'pan' }, [dx])])]));
 function muovi(p) { if (st.esito) return; cur = p; disegna(); }
 function nuova() { st.e = genPunto(); st.m = {}; st.sel = chiede(st.e)[0]; st.esito = null; cur = null; upd(); }
 function disegna() {
  var e = st.e, d = e.d, s = D.sfondo(BT) + tre(solido(d), {}), a = D.pr(e.P, e.dato); if (st.esito) { s += D.richiami(e.P, D.GIUSTO, 0.3); if (d.k === 'cono' || d.k === 'sfera') s += guida(d, { x: e.P[0], z: e.P[2], w: Math.abs(e.P[1] - d.c[1]) }, 'par'); if (d.apice) { var W = [d.apice[0], d.apice[1], d.h], t = d.h / (d.h - e.P[2]), G = W.map(function (w, i) { return w + t * (e.P[i] - w); }); s += [1, 2, 3].map(function (i) { return D.seg(D.pr(W, i), D.pr(G, i), D.GIUSTO, 0.4); }).join(''); } }
  s += D.punto(a, ROSSO, 1.2) + D.scritta([a[0] + 1.8, a[1] + 1.6], 'P_' + e.dato, ROSSO); chiede(e).forEach(function (i) { var m = st.m[i], c = st.esito ? (st.esito.v[i] ? D.GIUSTO : D.SBAGLIATO) : C[i]; if (m) s += D.punto(m, c, 1.2) + D.scritta([m[0] + 1.8, m[1] + 1.6], 'P_' + i, c); if (st.esito && !st.esito.v[i]) s += D.punto(D.pr(e.P, i), D.GIUSTO, 1.2) + D.scritta([D.pr(e.P, i)[0] - 1.8, D.pr(e.P, i)[1] + 1.6], 'P_' + i, D.GIUSTO, 4, 'end'); });
  if (cur && !st.esito) s += D.seg([cur[0], BT[1]], [cur[0], BT[3]], C[1], 0.15) + D.seg([BT[0], cur[1]], [BT[2], cur[1]], C[1], 0.15) + cerchioSvg(cur, 1.5, C[1], 0.4); fo.disegna(s);
 }
 function upd() {
  disegna(); var e = st.e, ch = chiede(e); dx.innerHTML = ''; dx.appendChild(h('div', { style: 'font-size:16px;line-height:1.5;margin-bottom:8px', text: CAT[e.k][0] + '. Il punto P sta sulla superficie' + (e.d.k === 'sfera' ? '' : ' laterale') + ', dalla parte che si vede ' + (e.dato === 2 ? 'di fronte' : 'dall\'alto') + '. Data P_' + e.dato + ', trova P_' + ch[0] + ' e P_' + ch[1] + '.' }));
  dx.appendChild(h('div', {}, ch.map(function (i) { return h('button', { class: 'eb' + (st.sel === i && !st.esito ? ' on' : ''), text: 'P_' + i + (st.m[i] ? ' ✓' : ''), onclick: function () { if (!st.esito) { st.sel = i; upd(); } } }); })));
  if (!st.esito) { var b = h('button', { class: 'eb prim', style: 'margin-top:8px', text: 'Verifica', onclick: function () { var v = {}, ok = true; ch.forEach(function (i) { v[i] = D.dist(st.m[i], D.pr(e.P, i)) <= TOLL; ok = ok && v[i]; }); st.esito = { ok: ok, v: v }; st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b2-puntosup-' + (++st.n), ok); upd(); } }); b.disabled = !ch.every(function (i) { return st.m[i]; }); dx.appendChild(b); dx.appendChild(h('div', { class: 'nt', text: 'Un clic vale entro ' + f1(TOLL) + ' mm; un clic nuovo sposta il punto scelto.' })); }
  else { dx.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto' : '❌ Non ancora: in verde la costruzione' })); dx.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: COME[e.k.replace(/\d/, '')] + ' P = (' + e.P.map(f1).join('; ') + ').' })); }
  dx.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb', text: 'Altro punto', onclick: nuova }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Giuste ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
 }
 nuova();
}

/* ================= Vera grandezza da una vista sola =================
 * cilindro orizzontale di raggio r e lunghezza L, centro (0, 0); piano A-A per il centro, inclinato di al sull'asse. La figura vera sta su un
 * asse parallelo alla traccia, a distanza off; per il punto a distanza s dal centro la semicorda è √(r² − (s·sin al)²). */
function semicorda(e, s) { var t = s * Math.sin(e.al); return Math.sqrt(Math.max(0, e.r * e.r - t * t)); }
function genVista() { var r = 5 * U.rnd(4, 6), al = U.pick([40, 45, 50, 55, 60]) * GR, k = Math.sin(al); return { r: r, L: 120, al: al, off: 30 + Math.ceil((r + r) / 5) * 5, st: U.mescola([0, 0.6, -0.6, 0.8, -0.8]).slice(0, 3).map(function (f) { return f * r / k; }) }; }
function suVera(e, s, y) { var c = Math.cos(e.al), k = Math.sin(e.al); return [s * c - (e.off + y) * k, s * k + (e.off + y) * c]; }
function disegnaVista(e) { // vista di fronte con assi, traccia A-A e frecce
 var a = e.L / 2, r = e.r, t = r / Math.sin(e.al) + 12, c = Math.cos(e.al), k = Math.sin(e.al), s = D.spezzata([[-a, -r], [a, -r], [a, r], [-a, r]], '#1b2233', 0.7, true) + D.seg([-a - 5, 0], [a + 5, 0], '#1b2233', 0.35, '8 1 0.5 1') + D.seg([-t * c, -t * k], [t * c, t * k], BLU, 0.35, '8 1 0.5 1');
 [-1, 1].forEach(function (q) { var A = [q * t * c, q * t * k], B = [q * (t - 6) * c, q * (t - 6) * k], T = [A[0] - 9 * k, A[1] + 9 * c]; s += D.seg(A, B, BLU, 0.9) + D.seg(T, A, BLU, 0.4) + '<path d="M' + A[0] + ' ' + (-A[1]) + 'L' + (A[0] - 3 * k - c) + ' ' + (-(A[1] + 3 * c - k)) + 'L' + (A[0] - 3 * k + c) + ' ' + (-(A[1] + 3 * c + k)) + 'Z" fill="' + BLU + '"/>' + D.scritta([A[0] + 2.5 * k + (q > 0 ? 1 : -3), A[1] - 4 * c], 'A', BLU, 5); }); return s;
}
function ellisseVera(e, n) { var H = e.r / Math.sin(e.al), o = [], i; for (i = 0; i < n; i++) { var f = 2 * PI * i / n; o.push([H * Math.cos(f), e.r * Math.sin(f)]); } return o; }
function boxVista(e) { var q = ellisseVera(e, 72).map(function (p) { return suVera(e, p[0], p[1]); }), t = e.r / Math.sin(e.al) + 14, y = t * Math.sin(e.al) + 8; return [Math.min(-e.L / 2 - 6, Math.min.apply(null, q.map(function (p) { return p[0]; })) - 4), -y, e.L / 2 + 6, Math.max(y, Math.max.apply(null, q.map(function (p) { return p[1]; })) + 4)]; }
function toolVista(el, opts) {
 D.stile(); var st = { n: 0, aiuto: true, punti: { ok: 0, tot: 0 } }, cur = null, dx = h('div', {}), fo = D.foglio({ box: BT, nome: 'Foglio: vera grandezza da una vista', giu: muovi, muovi: muovi, su: clic, via: function () { cur = null; disegna(); }, mira: mira() });
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Sezione A-A da una vista sola' }), fo.el]), h('div', { class: 'pan' }, [dx])])]));
 /* da tastiera ci si muove come con le squadre: lungo la traccia e in perpendicolare alla traccia */
 function mira() {
  function sh(p) { var c = Math.cos(st.e.al), k = Math.sin(st.e.al); return [p[0] * c + p[1] * k, -p[0] * k + p[1] * c]; } function xy(q) { var c = Math.cos(st.e.al), k = Math.sin(st.e.al); return [q[0] * c - q[1] * k, q[0] * k + q[1] * c]; }
  return { tasti: 'P = va sul punto P · ↑ ↓ = perpendicolare alla traccia di 1 mm, ← → = lungo la traccia (Maiusc = 10) · Invio = mette il punto', punti: function () { return st.fine ? [] : [xy([st.e.st[st.j], 0]).concat('P')]; },
   muovi: function (p, dx, dy, grande) { var q = sh(p), k = grande ? 10 : 1, H = st.e.off + 2 * st.e.r; return xy([Math.max(-60, Math.min(60, q[0] + dx * k)), Math.max(-H, Math.min(H, q[1] + dy * k))]); }, dillo: function (p) { var q = sh(p); return 'a ' + f1(Math.abs(q[1])) + ' mm dalla traccia, a ' + f1(Math.abs(q[0])) + ' mm dal centro'; } };
 }
 function muovi(p) { if (st.fine) return; cur = p; disegna(); }
 function nuova() { st.e = genVista(); st.b = boxVista(st.e); st.j = 0; st.err = 0; st.qui = 0; st.fine = false; st.msg = null; cur = null; upd(); }
 function clic(p) { if (st.fine) return; cur = null; var e = st.e, s = e.st[st.j], w = semicorda(e, s), q = Math.min(D.dist(p, suVera(e, s, w)), D.dist(p, suVera(e, s, -w))); if (q <= TOLL) { st.msg = ['si', '✅ Giusto: semicorda ' + f1(w) + ' mm, e c\'è anche il simmetrico.']; avanti(); } else { st.err++; if (++st.qui >= 2) { st.msg = ['no', '❌ Fuori di ' + f1(q) + ' mm. La semicorda è ' + f1(w) + ' mm: il punto lo metto io.']; avanti(); } else st.msg = ['no', '❌ Fuori di ' + f1(q) + ' mm. Stai sulla perpendicolare alla traccia, a distanza dall\'asse della figura uguale alla semicorda rossa.']; } upd(); }
 function avanti() { st.qui = 0; st.j++; if (st.j >= st.e.st.length) { st.fine = true; var ok = !st.err; st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b2-unavista-' + (++st.n), ok); } }
 function disegna() {
  var e = st.e, b = st.b, H = e.r / Math.sin(e.al), s = '<rect x="' + (b[0] - 50) + '" y="' + (-b[3] - 50) + '" width="' + (b[2] - b[0] + 100) + '" height="' + (b[3] - b[1] + 100) + '" fill="#f6f4ec"/>' + disegnaVista(e) + cerchioSvg([0, 0], e.r, '#c04bd6', 0.4), A = suVera(e, -H - 5, 0), B = suVera(e, H + 5, 0); s += D.seg(A, B, '#5a6480', 0.3, '8 1 0.5 1');
  [-H, H].forEach(function (z) { var p = [z * Math.cos(e.al), z * Math.sin(e.al)]; s += D.seg(p, suVera(e, z, 0), D.RICH, 0.25) + D.punto(suVera(e, z, 0), '#1b2233', 1); });
  e.st.forEach(function (z, j) { var p = [z * Math.cos(e.al), z * Math.sin(e.al)], w = semicorda(e, z), ora = !st.fine && j === st.j; if (j < st.j || st.fine) { s += D.seg(p, suVera(e, z, w), D.RICH, 0.25); [w, -w].forEach(function (y) { s += D.punto(suVera(e, z, y), ROSSO, 1.1); }); } if (ora) { s += D.punto(p, ROSSO, 1.2) + D.scritta([p[0] + 2, p[1] - 5], 'P', ROSSO); if (st.aiuto) s += D.seg([0, p[1]], [w, p[1]], ROSSO, 0.9) + D.seg([-w, p[1]], [0, p[1]], ROSSO, 0.3) + D.seg(p, suVera(e, z, e.r + 6), D.GIUSTO, 0.3, '2 1'); } });
  if (st.fine) { var P = ellisseVera(e, 90).map(function (q) { return suVera(e, q[0], q[1]); }); s += D.ombraDi(P, 3, e.al / GR + 45, D.GIUSTO) + D.spezzata(P, D.GIUSTO, 0.8, true); }
  if (cur && !st.fine) s += cerchioSvg(cur, 1.6, C[1], 0.5) + D.punto(cur, C[1], 0.4); fo.disegna(s, b);
 }
 function upd() {
  disegna(); var e = st.e; dx.innerHTML = ''; dx.appendChild(h('div', { style: 'font-size:16px;line-height:1.5;margin-bottom:8px', text: 'Cilindro ⌀' + 2 * e.r + ' lungo ' + e.L + ' mm, piano A-A a ' + f1(e.al / GR) + '° dall\'asse, perpendicolare al foglio. ' + (st.fine ? 'Sezione completa.' : 'Punto ' + (st.j + 1) + ' di 3: metti il punto della sezione in vera grandezza che corrisponde a P.') }));
  if (!st.fine) dx.appendChild(h('ol', { class: 'com', style: 'padding-left:20px;font-size:14px;line-height:1.5;color:var(--mu)' }, ['Ribalta sul foglio la sezione retta del cilindro: è il cerchio viola.', 'Alla quota di P la corda del cerchio dice quanto è largo il cilindro in quel punto.', 'Dalla traccia manda la perpendicolare per P: la figura vera ha l\'asse parallelo alla traccia.', 'Su quella perpendicolare riporta la semicorda, da una parte e dall\'altra dell\'asse.'].map(function (t) { return h('li', { text: t }); })));
  if (st.msg) dx.appendChild(h('div', { class: 'fbk ' + st.msg[0], text: st.msg[1] })); if (st.fine) { var H = e.r / Math.sin(e.al); dx.appendChild(h('div', { class: 'kv', html: U.kvHtml([['Asse minore', '⌀ = ' + f1(2 * e.r) + ' mm'], ['Asse maggiore', '⌀/sin ' + f1(e.al / GR) + '° = ' + f1(2 * H) + ' mm'], ['Area', f1(PI * e.r * H) + ' mm²'], ['Errori', String(st.err)]]) })); }
  var ai = h('input', { type: 'checkbox' }); ai.checked = st.aiuto; ai.onchange = function () { st.aiuto = ai.checked; disegna(); }; dx.appendChild(h('label', { class: 'nt', style: 'display:flex;gap:8px;align-items:center;margin:8px 0' }, [ai, 'Mostra la costruzione']));
  dx.appendChild(h('div', {}, [h('button', { class: 'eb' + (st.fine ? ' prim' : ''), text: 'Altro cilindro', onclick: nuova }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Senza errori ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
 }
 nuova();
}

/* ================= Solidi inclinati =================
 * tipo + b (inclinazione della base su π1, attorno a un asse perpendicolare a π2) + c (rotazione attorno alla verticale) */
var INC = { cubo: ['Cubo', 4, 30 * Math.SQRT2 / 2, 30, 45], prisma: ['Prisma esagonale', 6, 18, 42, 30], piramide: ['Piramide quadrata', 4, 24, 50, 45], cilindro: ['Cilindro', 0, 17, 40, 0], cono: ['Cono', 0, 20, 45, 0] };
function inclinato(tipo, b, c) {
 var q = INC[tipo], n = q[1], r = q[2], H = q[3]; function giro(P) { var x = P[0] * Math.cos(b) + P[2] * Math.sin(b), z = -P[0] * Math.sin(b) + P[2] * Math.cos(b); return [x * Math.cos(c) - P[1] * Math.sin(c), x * Math.sin(c) + P[1] * Math.cos(c), z]; }
 var e1 = giro([1, 0, 0]), e2 = giro([0, 1, 0]), e3 = giro([0, 0, 1]), alza = n ? 0 : r * Math.abs(Math.sin(b)), pol = n ? regolare(n, 0, 0, r, q[4] * GR) : null, base; if (n) { base = pol.map(function (p) { return giro([p[0], p[1], 0]); }); alza = -Math.min.apply(null, base.map(function (P) { return P[2]; })); } var o = [0, 0, alza];
 if (!n) return tipo === 'cilindro' ? S.cilindro(o, e3, r, H) : S.cono(o, e3, r, 0, H); var T = { o: o, e1: e1, e2: e2, e3: e3 };
 if (tipo !== 'piramide') return S.prisma(pol, T, 0, H); return piramide(base.map(function (P) { return V.add(P, o); }), V.add(o, V.mul(H, e3)), S.prisma([[-80, -80], [80, -80], [80, 80], [-80, 80]], T, 0, H + 10));
}
function norma(R, f) { // vista spostata nell'origine; f = −1: specchiata
 f = f || 1; var b = R.box, x0 = f > 0 ? b[0] : -b[2], y0 = b[1]; function p(q) { return [f * q[0] - x0, q[1] - y0]; } return { linee: R.linee.map(function (l) { return { a: p(l.a), b: p(l.b), tipo: l.tipo }; }), archi: R.archi.map(function (c) { return { c: p(c.c), r: c.r, a0: f > 0 ? c.a0 : PI - c.a1, a1: f > 0 ? c.a1 : PI - c.a0, intero: c.intero, tipo: c.tipo }; }), curve: R.curve.map(function (c) { return { p: c.p.map(p), tipo: c.tipo }; }), box: [0, 0, b[2] - b[0], b[3] - b[1]] };
}
function firma(R) { return R.linee.map(function (l) { return l.tipo + [l.a, l.b].map(function (p) { return p.map(function (x) { return Math.round(x); }).join(); }).sort().join(';'); }).sort().join('|'); }
function scambia(R) { var o = norma(R), b = [], i; o.linee.forEach(function (l) { b.push(l.a, l.b); }); var J = involucro(b); function bordo(l) { return J.some(function (p, i) { var q = J[(i + 1) % J.length]; return S._geo.distSeg(l.a, p, q) < 0.05 && S._geo.distSeg(l.b, p, q) < 0.05; }); } o.linee.forEach(function (l) { if (!bordo(l)) l.tipo = l.tipo === 'v' ? 'n' : 'v'; }); return o; }
function genInclinato() {
 for (;;) { var t = U.pick(['cubo', 'prisma', 'piramide']), b = 5 * U.rnd(4, 11) * GR, c = 5 * U.rnd(2, 8) * GR * U.pick([1, -1]), R = S.vista(inclinato(t, b, c), 'B'), F4 = [norma(R)], k = [scambia(R), norma(R, -1), norma(S.vista(inclinato(t, PI / 2 - b, c), 'B')), scambia(S.vista(inclinato(t, b, -c), 'B')), norma(S.vista(inclinato(t, b, 0), 'B'))]; k.forEach(function (x) { if (F4.length < 4 && F4.every(function (y) { return firma(y) !== firma(x); })) F4.push(x); }); if (F4.length === 4) return { t: t, b: b, c: c, fig: F4 }; }
}
/* le tre posizioni affiancate, fronte sopra la linea di terra e pianta sotto (come nelle slide 1, p. 44–46) */
function trePosizioni(t, b, c, quante) {
 var s = '', x = 0, su = 0, giu = 0; [[0, 0], [b, 0], [b, c]].slice(0, quante || 3).forEach(function (q) { var K = inclinato(t, q[0], q[1]), A = S.vista(K, 'A', { senzaAssi: true }), B = S.vista(K, 'B', { senzaAssi: true }), dx = x - A.box[0]; s += F.vista(A, [dx, 0]) + F.vista(B, [dx, -45]); var i; [A.box[0], A.box[2]].forEach(function (u) { s += D.seg([dx + u, 0], [dx + u, -45], D.RICH, 0.2); }); su = Math.max(su, A.box[3]); giu = Math.min(giu, B.box[1] - 45); x += A.box[2] - A.box[0] + 14; });
 s += D.seg([-6, 0], [x - 8, 0], '#1b2233', 0.5) + D.scritta([-6, 1.2], 'LT', '#5a6480', 3.4); return { svg: s, box: [-7, giu - 3, x - 7, su + 4] };
}
function toolInclinati(el, opts) {
 D.stile(); var st = U.nuovoStato(), esito = U.esitoFn('b2', st, opts), t = 'prisma', b = 30, c = 35, gir = null, att = null, fo = D.foglio({ box: BT, fermo: true, nome: 'Tre posizioni del solido' }), cv = h('canvas', { class: 'tred' }), q = h('div', { class: 'qbox' }), pos = h('div', { class: 'nt' });
 function presto() { if (!att) att = g.requestAnimationFrame(function () { att = null; upd(); }); }
 var sel = U.selettore(Object.keys(INC).map(function (k) { return [k, INC[k][0]]; }), t, function (v) { t = v; upd(); }), cb = U.cursore('Inclinazione base', 0, 90, 5, b, '°', function (v) { b = v; presto(); }), cc = U.cursore('Rotazione', -90, 90, 5, c, '°', function (v) { c = v; presto(); });
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Un solido, tre posizioni' }), h('div', { class: 'riga' }, [h('label', { text: 'Solido' }), sel]), cb, cc, fo.el, pos]), h('div', { class: 'pan' }, [cv, h('div', { class: 'nt', text: 'Il solido nella terza posizione. La freccia A è la vista di fronte, la B quella dall\'alto.' }), h('h3', { text: '★ Prevedi e verifica', style: 'margin-top:14px' }), q])])]));
 function nuova() { st.ex = genInclinato(); st.ex.tool = 'incl'; var o = U.mescola([0, 1, 2, 3]); st.ex.o = o; st.ex.ok = o.indexOf(0); st.esito = null; st.scelta = undefined; upd(); }
 function upd() {
  var T = trePosizioni(t, b * GR, c * GR); fo.disegna('<rect x="-100" y="-300" width="700" height="600" fill="#f6f4ec"/>' + T.svg, T.box); pos.textContent = 'Da sinistra: base su π₁; base inclinata e asse parallelo a π₂; tutto ruotato attorno alla verticale. Dalla 1 alla 2 la vista di fronte gira senza deformarsi e la pianta si ricostruisce; dalla 2 alla 3 gira la pianta e restano uguali le quote.';
  var K = inclinato(t, b * GR, c * GR); if (!gir) gir = F.gira3D(cv, K, { frecce: { A: true, B: true }, az: 0.5, el: 0.5 }); gir.solido(K); q.innerHTML = ''; var e = st.ex;
  if (!e) { q.appendChild(h('div', { class: 'nt', text: 'Ti do la vista di fronte di un solido inclinato e ruotato: scegli la sua pianta, con le linee nascoste giuste.' })); q.appendChild(h('button', { class: 'eb prim', style: 'margin-top:8px', text: 'Quale pianta è giusta?', onclick: nuova })); return; }
  var A = S.vista(inclinato(e.t, e.b, e.c), 'A', { senzaAssi: true }), bx = A.box; q.appendChild(h('div', { style: 'font-size:16px;line-height:1.45;margin-bottom:8px', text: INC[e.t][0] + ', vista di fronte. Quale pianta le corrisponde?' })); q.appendChild(h('div', { class: 'carta', style: 'max-width:230px;margin-bottom:8px', html: F.svg(F.vista(A, [0, 0]), bx, 4, 'style="display:block;width:100%;max-height:190px"') }));
  var gr = h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:8px' }), la = Math.max.apply(null, e.fig.map(function (f) { return Math.max(f.box[2], f.box[3]); })); e.o.forEach(function (k, i) { var f = e.fig[k], y = f.box, m = la / 2, col = st.esito ? (i === e.ok ? 'var(--ok)' : i === st.scelta ? 'var(--rv)' : 'transparent') : 'transparent'; gr.appendChild(h('button', { class: 'carta', 'aria-label': 'pianta ' + (i + 1), style: 'padding:0;border:3px solid ' + col + ';cursor:pointer;background:#f6f4ec;border-radius:10px', html: F.svg(F.vista(f, [0, 0]), [y[2] / 2 - m, y[3] / 2 - m, y[2] / 2 + m, y[3] / 2 + m], 4, 'style="display:block;width:100%"'), onclick: function () { if (st.esito) return; st.scelta = i; st.esito = { ok: i === e.ok }; esito(i === e.ok); upd(); } })); }); q.appendChild(gr);
  if (st.esito) { q.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto' : '❌ Quella giusta è bordata di verde' })); q.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: 'Dall\'alto si vedono gli spigoli delle facce più in alto: controlla sulla vista di fronte la quota di ogni vertice. Il contorno esterno è sempre in vista. Le altre piante hanno linee nascoste scambiate, sono specchiate o hanno un\'altra inclinazione.' })); }
  q.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altro solido', onclick: nuova }), h('button', { class: 'eb', text: 'Esci dalle domande', onclick: function () { st.ex = null; st.esito = null; upd(); } }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Giuste ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
 }
 upd();
}

/* ================= tavole a mano ================= */
var P5 = { r: 25, L: 120, al: 40 * GR, off: 75 }, P7 = { t: 'prisma', b: 30, c: 45 };
function nudo(b) { return function () { return D.sfondo(b, { nudo: true, assi: false }); }; }
function numeri(id) {
 var T = TD[id], z = T && sezione(T.d, T.pl), i = z && ingombro(z), P = z && z.map(function (q) { return p3(T.pl, q); });
 if (id === 'b2-P1.1') { var a = P.slice().sort(function (A, B) { return A[2] - B[2]; }); return [['Vertici bassi', 'quota ' + f1(a[0][2]) + ' mm, distanti ' + f1(Math.abs(a[0][1] - a[1][1])) + ' mm'], ['Vertici alti', 'quota ' + f1(a[3][2]) + ' mm, distanti ' + f1(Math.abs(a[2][1] - a[3][1])) + ' mm'], ['Forma vera', 'trapezio alto ' + f1(i[0]) + ' mm, area ' + f1(D.area(z)) + ' mm²']]; }
 if (id === 'b2-P1.2') return T.d.base.map(function (b, k) { return ['Quota sullo spigolo ' + 'ABC'[k], f1(60 * (1 - b[0] / 90)) + ' mm']; }).concat([['Lati veri AB, BC, CA', [[0, 1], [1, 2], [2, 0]].map(function (e) { return f1(D.dist(T.d.base[e[0]].concat(60 * (1 - T.d.base[e[0]][0] / 90)), T.d.base[e[1]].concat(60 * (1 - T.d.base[e[1]][0] / 90)))); }).join('; ') + ' mm']]);
 if (id === 'b2-P1.3' || id === 'b2-P1.4') { var I = corda(T.d, T.pl), A = punto2(T.d, T.pl, I[1]), B = punto2(T.d, T.pl, I[0]); return [['Punto più alto', 'x = ' + f1(A.x) + ', quota ' + f1(A.z) + ' mm'], ['Larghezza alla base', f1(2 * B.w) + ' mm'], ['Asse della curva in vera grandezza', f1(I[1] - I[0]) + ' mm']].concat(id === 'b2-P1.3' ? [] : [['Semiapertura del cono', f1(Math.atan2(50, 120) / GR) + '°, maggiore dei 10° del piano']]); }
 if (id === 'b2-P1.5') return [['Asse minore', f1(2 * P5.r) + ' mm'], ['Asse maggiore', f1(2 * P5.r / Math.sin(P5.al)) + ' mm'], ['Semicorda a 15 mm dall\'asse', f1(semicorda(P5, 15 / Math.sin(P5.al))) + ' mm'], ['Area', f1(PI * P5.r * P5.r / Math.sin(P5.al)) + ' mm²']];
 if (id === 'b2-P1.6') return [['Raggio vero del cerchio', f1(i[0] / 2) + ' mm'], ['Ellisse in prima e in terza proiezione', 'semiassi ' + f1(i[1] / 2) + ' e ' + f1(i[0] / 2 * Math.SQRT1_2) + ' mm'], ['Centro del cerchio', '(' + D.suPiano(T.pl, 0, 45).map(f1).join('; ') + ')']];
 var a7 = S.vista(inclinato(P7.t, P7.b * GR, 0), 'A').box, b7 = S.vista(inclinato(P7.t, P7.b * GR, P7.c * GR), 'A').box; return [['Posizione 2, vista di fronte', f1(a7[2] - a7[0]) + ' × ' + f1(a7[3]) + ' mm'], ['Posizione 3, vista di fronte', f1(b7[2] - b7[0]) + ' × ' + f1(b7[3]) + ' mm'], ['Quota massima', f1(b7[3]) + ' mm in tutte e due']];
}
var TAVOLE = ['b2-P1.1', 'b2-P1.2', 'b2-P1.3', 'b2-P1.4', 'b2-P1.5', 'b2-P1.6', 'b2-P1.7'].map(function (id) {
 var T = TD[id], t = { id: id, numeri: function () { return numeri(id); } }; if (T) { t.titolo = T.titolo; t.box = T.box; t.dati = nudo(T.box); t.soluzione = function () { var z = sezione(T.d, T.pl); return disegnaSezione(T.d, T.pl, T.box, { vera: T.vera, nomi: z.filter(function (_, i) { return T.d.k === 'poly' || i % 15 === 0; }) }); }; return t; }
 if (id === 'b2-P1.5') { t.titolo = 'Cilindro: vera grandezza da una vista'; t.libero = true; t.box = boxVista(P5); t.dati = function () { return disegnaVista(P5); }; t.soluzione = function () { var q = ellisseVera(P5, 96), P = q.map(function (p) { return suVera(P5, p[0], p[1]); }), s = cerchioSvg([0, 0], P5.r, '#c04bd6', 0.3); [-25, -20, -15, 0, 15, 20, 25].forEach(function (v) { var z = v / Math.sin(P5.al), w = semicorda(P5, z), p = [z * Math.cos(P5.al), v]; s += D.seg(p, suVera(P5, z, w), D.RICH, 0.25) + D.seg([-w, v], [w, v], '#c04bd6', 0.25) + D.punto(suVera(P5, z, w), D.GIUSTO) + D.punto(suVera(P5, z, -w), D.GIUSTO); }); var H = P5.r / Math.sin(P5.al) + 4; return s + D.seg(suVera(P5, -H, 0), suVera(P5, H, 0), '#5a6480', 0.3, '8 1 0.5 1') + D.ombraDi(P, 3, 85, D.GIUSTO) + D.spezzata(P, D.GIUSTO, 0.8, true); }; return t; }
 t.titolo = 'Prisma esagonale in tre posizioni'; t.libero = true; var Z = trePosizioni(P7.t, P7.b * GR, P7.c * GR); t.box = Z.box; t.dati = function () { return D.seg([Z.box[0], 0], [Z.box[2], 0], '#1b2233', 0.5); }; t.soluzione = function () { return Z.svg; }; return t;
});
function testi(id) { return g.SITO.byMateria.disegno.blocchi.filter(function (x) { return x.id === 'b2'; })[0].testi[id].t; }

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'taglia', title: 'Taglia il solido', units: ['d2-3', 'd2-1', 'd2-2'], largo: true, desc: 'Sposta e inclina il piano di taglio, nello spazio o sul foglio: la sezione compare nelle tre proiezioni e si ribalta in vera grandezza.', compiti: LT.COMPITI.map(function (c) { return c.id; }) },
 { id: 'costruisci', title: 'La curva punto per punto', units: ['d2-4', 'd2-2', 'd2-5'] },
 { id: 'puntosup', title: 'Punto su una superficie', units: ['d1b-1', 'd2-4'] },
 { id: 'unavista', title: 'Vera grandezza da una vista sola', units: ['d2-6'] },
 { id: 'inclinati', title: 'Solidi inclinati: tre posizioni', units: ['d1b-2'] },
 { id: 'tavole', title: 'Tavole a mano da stampare', units: ['d2-1', 'd2-4', 'd2-6'] },
 { id: 'tcur', title: 'Che curva è?', units: ['d2-3'], nascosto: true }, { id: 'tlat', title: 'Lati della sezione', units: ['d2-1'], nascosto: true }, { id: 'tmis', title: 'Misure della sezione', units: ['d2-2'], nascosto: true }, { id: 'incl', title: 'Pianta di un solido inclinato', units: ['d1b-2'], nascosto: true }
];
var FN = { taglia: LT.mount, costruisci: toolCostruisci, puntosup: toolPunto, unavista: toolVista, inclinati: toolInclinati, tavole: function (el) { D.tavole(el, TAVOLE, testi); } };
g.AtlasDisB2 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (FN[opts.tool] || LT.mount)(a, opts); g.DisBanco.sistema(a); },
 _core: { CAT: CAT, solido: solido, tagliato: tagliato, sezione: sezione, corda: corda, curva: curva, semi2: semi2, raggio: raggio, angGen: angGen, genTaglio: LT._core.domanda, genCurva: genCurva, scarto: scarto, genPunto: genPunto, chiede: chiede, genVista: genVista, semicorda: semicorda, suVera: suVera, ellisseVera: ellisseVera, inclinato: inclinato, INC: INC, genInclinato: genInclinato, firma: firma, trePosizioni: trePosizioni, TAVOLE: TAVOLE, TD: TD, P5: P5, P7: P7, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasDisB2;
})(typeof window !== 'undefined' ? window : globalThis);
