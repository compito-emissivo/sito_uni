/* Disegno tecnico · laboratori del Blocco 10 (slide 8, collegamenti filettati). Sei strumenti:
 *  collega    – sezione di un collegamento da completare (vite mordente, bullone, prigioniero) con correzione linea per linea
 *  progetta   – scegli lunghezza della vite, filettatura e foro: il disegno cambia e i controlli dicono che cosa non va
 *  errori     – un collegamento con un errore inserito dal codice: quale?
 *  montaggio  – le fasi del montaggio di un prigioniero, da mettere in ordine
 *  sicura     – dispositivi antisvitamento: riconoscerli e dire come funzionano
 *  resistenza – classi di resistenza delle viti e carico
 * Tutti i verdetti sono calcolati; prove in tests/atlante_disegno_b10_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var D = g.DisFilett || req('../b9/filetti.js'), C = g.DisCollega || req('./collega.js'), F = g.DisFoglio || req('../core/foglio.js'), T = g.DisTavolo || req('../core/tavolo.js'), U = g.FisUI || req('../../fisica/core/ui.js'), N = g.FisNum || req('../../fisica/core/num.js');
var h = U.h, PI = Math.PI, TIPI = ['te', 'tcei', 'svasata', 'bullone', 'prigioniero'];
function dec(x) { return String(Math.round(x * 100) / 100).replace('.', ','); }

/* il termine della filettatura non deve cadere quasi sopra un'altra linea orizzontale: non si potrebbe cliccare */
function staccata(p) { var y = C.figura(p).el.filter(function (e) { return e.id === 'vfine'; })[0].seg[0][1]; return [0, -p.s2, p.s1].every(function (q) { return Math.abs(y - q) >= 0.2 * p.d; }); }
/* collegamento a caso con misure sensate */
function caso(tipo, dd) {
 for (var i = 0; i < 200; i++) { var d = U.pick(dd || [10, 12, 16]), s1 = 5 * U.rnd(Math.ceil((tipo === 'tcei' ? C.MIS[d].kl + 6 : tipo === 'svasata' ? (C.MIS[d].sv - d) / 2 + 5 : 10) / 5), 5), p = C.standard(tipo, d, s1, tipo === 'bullone' ? 5 * U.rnd(2, 5) : 20); if (C.controlla(p).every(function (c) { return c.ok; }) && staccata(p)) return p; }
 return C.standard('te', 12, 15, 45);
}

/* ================= completa il collegamento ================= */
function toolCollega(el, opts) {
 var k = 0; D.monta(el, { titolo: 'Completa il collegamento', scelte: TIPI.map(function (t) { return [t, C.NOMI[t]]; }), genera: function (t) { var p = caso(t); p.dh = C.FORI[p.d][2]; return C.figura(p); }, onEsito: function (ok) { if (opts.onResult) opts.onResult('atlas-b10-collega-' + (++k), ok); }, nota: 'Teste, dadi e rosette sono già disegnati. Nocciolo a 0,8·d e foro passante della serie grossolana, per distinguere bene le linee.' });
}

/* ================= progetta ================= */
function genProgetta(tipo, st) {
 var d = st.d = U.pick([8, 10, 12, 16]), M = C.MIS[d], P = D.PASSO[d], o, L, s1, s2;
 if (tipo === 'foro') { st.tipo = 'te'; o = U.opzioni('⌀ ' + dec(C.FORI[d][1]), ['⌀ ' + d, '⌀ ' + dec(d - P), '⌀ ' + dec(d + 5)]); return { tool: 'pforo', testo: 'Vite mordente M' + d + ': che diametro ha il foro nel pezzo superiore (serie media)?', opz: o.opz, ok: o.ok, sol: 'Foro passante ISO 273, serie media: ⌀ ' + dec(C.FORI[d][1]) + '. ⌀ ' + dec(d - P) + ' è la punta per il foro da filettare; ⌀ ' + d + ' non lascia gioco.' }; }
 if (tipo === 'bullone') {
  st.tipo = 'bullone'; do { s1 = U.rnd(8, 30); s2 = U.rnd(8, 30); L = C.bulloneL(d, s1, s2); } while (C.LUNGHE.indexOf(L) < 2); st.s1 = s1; st.s2 = s2; var i = C.LUNGHE.indexOf(L), q = C.serveL(d, s1, s2);
  o = U.opzioni(L + ' mm', [C.LUNGHE[i - 1] + ' mm', C.LUNGHE[i + 1] + ' mm', C.LUNGHE[i - 2] + ' mm']); return { tool: 'pbull', testo: 'Bullone M' + d + ' che stringe due pezzi da ' + s1 + ' e ' + s2 + ' mm. Rosetta ' + dec(M.rs) + ' mm, dado normale alto ' + dec(M.m) + ' mm, P = ' + dec(P) + ' mm. Qual è la vite unificata più corta che sporge dal dado di almeno 2 filetti?', opz: o.opz, ok: o.ok, sol: 'L ≥ ' + s1 + ' + ' + s2 + ' + ' + dec(M.rs) + ' + ' + dec(M.m) + ' + 2 · ' + dec(P) + ' = ' + dec(q) + ' mm: si prende ' + L + ' mm. Lunghezze unificate vicine: ' + C.LUNGHE.slice(Math.max(0, i - 2), i + 2).join(', ') + '.' };
 }
 var t = U.pick(['te', 'tcei']), a; do { s1 = U.rnd(t === 'tcei' ? M.kl + 5 : 8, 35); a = C.ammesse(t, d, s1); } while (!a.length); st.tipo = t; st.s1 = s1; L = a[0]; var j = C.LUNGHE.indexOf(L), c = C.presa(t, d, s1), no = C.LUNGHE.filter(function (x) { return a.indexOf(x) < 0; }).sort(function (x, y) { return Math.abs(x - L) - Math.abs(y - L); });
 L = U.pick(a); o = U.opzioni(L + ' mm', no.slice(0, 3).map(function (x) { return x + ' mm'; }));
 return { tool: 'pmord', testo: 'Vite mordente M' + d + (t === 'tcei' ? ' a testa cilindrica, in una lamatura profonda ' + M.kl + ' mm' : ' a testa esagonale') + ', pezzo superiore spesso ' + s1 + ' mm. Quale lunghezza dà un avvitamento tra 1 e 1,5 volte d?', opz: o.opz, ok: o.ok, sol: (t === 'tcei' ? 'Sotto la testa restano ' + s1 + ' − ' + M.kl + ' = ' + c + ' mm di pezzo superiore. ' : '') + 'Avvitamento = L − ' + c + ', da tenere tra ' + d + ' e ' + dec(1.5 * d) + ' mm: L tra ' + dec(c + d) + ' e ' + dec(c + 1.5 * d) + '. Con ' + L + ' mm si avvitano ' + (L - c) + ' mm.' };
}
function toolProgetta(el, opts) {
 T.stile(); var st = U.nuovoStato(), esito = U.esitoFn('b10', st, opts), fo = h('div', { class: 'carta' }), lista = h('div', {}); st.tipo = 'te'; st.d = 12; st.s1 = 15; st.s2 = 45; st.L = 25; st.f = 15; st.prof = 20; st.dh = 1;
 var sT = U.selettore([['te', 'Vite mordente, testa esagonale'], ['tcei', 'Vite mordente, testa cilindrica'], ['bullone', 'Bullone']], 'te', function (v) { st.tipo = v; if (v === 'tcei') st.s1 = Math.max(st.s1, C.MIS[st.d].kl + 5); upd(); }), sD = U.selettore([8, 10, 12, 16].map(function (d) { return [d, 'M' + d]; }), 12, function (v) { st.d = +v; if (st.tipo === 'tcei') st.s1 = Math.max(st.s1, C.MIS[st.d].kl + 5); upd(); });
 var sH = U.selettore([['-1', 'uguale alla vite'], ['0', 'serie fine'], ['1', 'serie media'], ['2', 'serie grossolana']], '1', function (v) { st.dh = +v; upd(); });
 function cur(n, k, a, b, passo) { var c = U.cursore(n, a, b, passo || 1, st[k], 'mm', function (v) { st[k] = v; upd(); }); c.k = k; return c; }
 var c1 = cur('Pezzo superiore', 's1', 8, 40), c2 = cur('Pezzo inferiore', 's2', 8, 70), cf = cur('Filettatura del foro', 'f', 5, 50, 0.5), cp = cur('Preforo', 'prof', 5, 65, 0.5), cL = U.cursore('Lunghezza vite', 0, 14, 1, 2, '', function (v) { st.L = C.LUNGHE[v]; upd(); });
 var S = U.struttura(el, 'Dimensiona il collegamento', [h('div', { class: 'riga' }, [sT, sD]), fo, cL, c1, c2, cf, cp, h('div', { class: 'riga' }, [h('label', { text: 'Foro passante' }), sH]), h('button', { class: 'eb', text: 'Mostra un dimensionamento giusto', onclick: function () { var p = C.standard(st.tipo, st.d, st.s1, st.s2); st.L = p.L; st.s2 = Math.min(70, p.s2); if (p.f) { st.f = Math.ceil(p.f * 2) / 2; st.prof = Math.ceil((st.f + D.Y5710[p.P]) * 2) / 2; if (st.s2 < st.prof + p.d) st.s2 = Math.min(70, Math.ceil(st.prof + p.d)); } st.dh = 1; upd(); } })], [['mordente', 'Lunghezza: vite mordente'], ['bullone', 'Lunghezza: bullone'], ['foro', 'Foro passante']], nuova, 'Controlli'); S.root.classList.add('dis'); S.extra.appendChild(lista);
 function nuova(t) { st.ex = genProgetta(t, st); st.ex.tipo = t; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; upd(); }
 function progetto() { // dalle scelte alla figura; restituisce anche i motivi per cui non si può montare
  var p = C.standard(st.tipo, st.d, st.s1, st.s2); p.s2 = st.s2; p.L = st.L; p.dh = st.dh < 0 ? st.d : C.FORI[st.d][st.dh]; p.b = 2 * st.d + 6; if (st.tipo === 'bullone') { p.b = Math.min(p.b, p.L - 1.5 * p.P); return p; } p.a = p.L - C.presa(st.tipo, st.d, st.s1); p.b = Math.min(p.b, p.L - 1.5 * p.P); p.f = st.f; p.prof = st.prof; return p;
 }
 function upd() {
  var cop = !!st.ex && !st.esito, p = progetto(), K = C.controlla(p), M = C.MIS[p.d], no = null, bul = st.tipo === 'bullone';
  if (bul) { if (p.L < p.s1 + p.s2 + M.rs + 2) no = 'La vite è troppo corta: il dado non si avvita nemmeno.'; } else if (p.a < 3) no = 'La vite non raggiunge il foro filettato.'; else if (p.a > p.f) no = 'La vite va in fondo alla filettatura prima di stringere: la testa resta sollevata.'; else if (p.f > p.prof) no = 'La filettatura non può essere più profonda del preforo.'; else if (st.tipo === 'tcei' && st.s1 < M.kl + 3) no = 'Il pezzo superiore è troppo sottile per la lamatura.';
  if (cop) fo.innerHTML = '<div style="padding:30px;color:#5a6480;text-align:center">Il disegno torna dopo la risposta.</div>'; else if (no) fo.innerHTML = '<div style="padding:30px;color:#b02a54;text-align:center;font-weight:700">' + no + '</div>'; else { var f = C.figura(p), s = D.soluzione(f); fo.innerHTML = D.svgDi(f, s.sc, s.ca); }
  sT.value = st.tipo; sD.value = st.d; sH.value = st.dh; cL.set(C.LUNGHE.indexOf(st.L)); cL.lastChild.textContent = st.L + ' mm'; [c1, c2, cf, cp].forEach(function (c) { c.set(st[c.k]); }); cf.style.display = cp.style.display = bul ? 'none' : ''; [cL, c1, c2, cf, cp].forEach(function (c) { c.input.disabled = cop; }); [sT, sD, sH].forEach(function (x) { x.disabled = cop; });
  S.kv.innerHTML = ''; S.dati.className = cop ? 'veil' : ''; lista.innerHTML = ''; K.forEach(function (c) { lista.appendChild(h('div', { style: 'margin:0 0 8px;line-height:1.35' }, [h('div', { style: 'color:' + (c.ok ? 'var(--ok)' : 'var(--rv)') + ';font-weight:600', text: (c.ok ? '✓ ' : '✗ ') + c.nome }), h('div', { class: 'nt', style: 'margin:0', text: c.dice })])); });
  U.pannelloDomanda(S.qbox, st, st.ex, esito, upd); U.piedeDomanda(S.qbox, st, nuova, function () { st.ex = null; st.esito = null; upd(); });
 }
 cL.input.oninput = function () { st.L = C.LUNGHE[+cL.input.value]; upd(); }; upd();
}

/* ================= caccia all'errore ================= */
var CIECHI = ['te', 'tcei', 'svasata', 'prigioniero'], MORD = ['te', 'tcei', 'svasata'];
var ERRORI = {
 punta: { t: 'Il cono in fondo al preforo è troppo aguzzo', in: CIECHI, perche: 'la punta elicoidale lascia un cono di 120°, non di 60°.' },
 fondo: { t: 'La filettatura arriva fino in fondo al preforo', in: CIECHI, perche: 'il maschio non può lavorare fino in fondo: il preforo deve essere più profondo della filettatura.' },
 spessori: { t: 'Linea grossa e fine scambiate nella madrevite', in: CIECHI, perche: 'nella madrevite la grossa è quella interna (cresta), la fine quella esterna (fondo).' },
 campo: { t: 'La campitura si ferma alla linea fine', in: CIECHI, perche: 'la campitura attraversa la linea fine e arriva alla grossa.' },
 vite: { t: 'La vite è campita come se fosse tagliata', in: TIPI, perche: 'viti e prigionieri non si sezionano lungo l\'asse.' },
 stesso: { t: 'I due pezzi hanno la stessa campitura', in: TIPI, perche: 'due pezzi a contatto hanno campiture con inclinazione diversa.' },
 giunz: { t: 'La linea di giunzione attraversa la vite', in: TIPI, perche: 'la vite sta davanti e la copre.' },
 gioco: { t: 'Manca il gioco tra vite e foro passante', in: TIPI, perche: 'il foro passante è più largo della vite: servono due linee distinte.' },
 dentro: { t: 'La vite si vede attraverso il dado', in: ['bullone', 'prigioniero'], perche: 'il dado è disegnato in vista e copre la vite.' },
 corto: { t: 'Il gambo liscio entra nel foro filettato', in: MORD, perche: 'il termine della filettatura della vite deve stare sopra la giunzione, altrimenti la vite si blocca prima di stringere.' },
 sporge: { t: 'La vite non sporge dal dado', in: ['bullone'], perche: 'l\'estremità deve superare il dado di qualche filetto, così tutti i filetti del dado lavorano.' }
};
/* figura con un solo errore: { f, sc, ca } già "disegnata" */
function sbaglia(tipo, err, p) {
 p = p || caso(tipo); var q = {}; for (var k in p) q[k] = p[k];
 if (err === 'punta') q.tan = Math.sqrt(3); if (err === 'fondo') q.prof = q.f; if (err === 'gioco') q.dh = q.d; else q.dh = C.FORI[q.d][2]; if (err === 'corto') q.b = 0.55 * q.a; if (err === 'sporge') q.L = q.s1 + q.s2 + C.MIS[q.d].rs + 0.75 * C.MIS[q.d].m;
 var f = C.figura(q), s = D.soluzione(f), z;
 if (err === 'spessori') { s.sc.mcresta = 'f'; s.sc.mfondo = 'v'; } if (err === 'campo') delete s.ca.banda; if (err === 'stesso') for (z in s.ca) s.ca[z] = 45; if (err === 'giunz') s.sc.giunzv = 'v'; if (err === 'dentro') s.sc.dentro = 'v'; if (err === 'vite') s.ca.vite = 135;
 return { f: f, sc: s.sc, ca: s.ca, p: q };
}
function genErrore() {
 var tipo = U.pick(TIPI), poss = Object.keys(ERRORI).filter(function (k) { return ERRORI[k].in.indexOf(tipo) >= 0; }), e = U.pick(poss), o = U.opzioni(ERRORI[e].t, U.mescola(poss.filter(function (k) { return k !== e; })).map(function (k) { return ERRORI[k].t; }));
 return { tool: 'errori', tipo: tipo, err: e, S: sbaglia(tipo, e), testo: 'Che cosa è sbagliato in questo disegno?', opz: o.opz, ok: o.ok, sol: ERRORI[e].t + '. Regola: ' + ERRORI[e].perche };
}
function toolErrori(el, opts) {
 T.stile(); var st = U.nuovoStato(), esito = U.esitoFn('b10', st, opts), fo = h('div', { class: 'carta' }), q = h('div', {}), tit = h('div', { style: 'margin:0 0 8px' });
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Un disegno, un errore' }), tit, fo]), h('div', { class: 'pan' }, [q])])]));
 function nuova() { st.ex = genErrore(); st.esito = null; st.scelta = undefined; st.giusto = false; upd(); }
 function upd() {
  var S = st.ex.S, G = null; if (st.giusto) { var p = {}; for (var k in S.p) p[k] = S.p[k]; var r = C.standard(st.ex.tipo, p.d, p.s1, p.s2); G = C.figura(r); }
  tit.textContent = C.NOMI[st.ex.tipo] + ', sezione lungo l\'asse' + (st.giusto ? ': versione corretta' : ''); if (G) { var s = D.soluzione(G); fo.innerHTML = D.svgDi(G, s.sc, s.ca); } else fo.innerHTML = D.svgDi(S.f, S.sc, S.ca);
  U.pannelloDomanda(q, st, st.ex, esito, upd); if (st.esito) q.appendChild(h('button', { class: 'eb', text: st.giusto ? 'Torna al disegno sbagliato' : 'Mostra il disegno corretto', onclick: function () { st.giusto = !st.giusto; upd(); } }));
  q.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altro disegno', onclick: nuova }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Giuste ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
 }
 nuova();
}

/* ================= montaggio del prigioniero ================= */
var FASI = ['Fora il pezzo inferiore', 'Maschia il foro', 'Avvita il prigioniero usando dado e controdado', 'Togli dado e controdado', 'Appoggia il pezzo superiore forato', 'Metti la rosetta e serra il dado'];
var PERF = ['Preforo ⌀ d − P, più profondo della filettatura.', 'La filettatura si ferma prima del fondo.', 'I due dadi stretti l\'uno contro l\'altro fanno da falsa testa: la chiave gira il prigioniero fino ai filetti incompleti.', 'La radice resta forzata nel foro.', 'Il suo foro è passante e più largo del prigioniero.', 'Il dado tira il gambo e stringe i due pezzi.'];
/* stato al tempo t (una fase al secondo): quote relative alla posizione finale */
function stato(t) { function u(k) { return Math.max(0, Math.min(1, t - k)); } return { foro: u(0), filo: u(1), prig: 1 - u(2), dadi: t >= 2 ? (t < 3 ? 1 - u(2) : u(3)) : 1, vediPrig: t > 2, vediDadi: t > 2 && t < 4, pezzo: 1 - u(4), vediPezzo: t > 4, dado: 1 - u(5), vediDado: t > 5 }; }
function scena(t) {
 var d = 12, M = C.MIS[d], R = d / 2, n = 0.8 * R, c = R - n, W = 21, s1 = 12, a = 15, f = 20.25, L = 28.75, B = -40, s = stato(t), o = '', up = 34, top = s1 + M.rs + M.m + 5;
 function pol(p, y, riemp, w) { o += '<path d="M' + p.map(function (q) { return q[0].toFixed(2) + ' ' + (-(q[1] + y)).toFixed(2); }).join('L') + 'Z" fill="' + (riemp || '#fffef8') + '" stroke="#1b2233" stroke-width="' + (w || 0.7) + '" stroke-linejoin="round"/>'; } function ln(x0, y0, x1, y1, k) { o += F.linea([x0, y0], [x1, y1], k || 'v', [0, 0]); } function camp(p, y, ang) { D.campisci(p.map(function (q) { return [q[0], q[1] + y]; }), ang, 2.8).forEach(function (l) { o += F.linea([l[0], l[1]], [l[2], l[3]], 'f', [0, 0], '#8b93a8', 0.2); }); }
 function esa(y0, y1) { pol([[-10.97, y0], [10.97, y0], [10.97, y1], [-10.97, y1]], 0, '#dfe5f2'); ln(-5.48, y0, -5.48, y1); ln(5.48, y0, 5.48, y1); }
 var z = -L * s.foro, bl = [[-W, 0], [-W, B], [W, B], [W, 0]], fo = s.foro > 0 ? [[n, 0], [n, z], [0, z - D.punta(n) * s.foro], [-n, z], [-n, 0]] : []; pol(bl.concat(fo), 0); camp(bl.concat(fo), 0, 135); if (s.foro > 0) ln(-n, z, n, z); if (s.filo > 0) { var y = -f * s.filo; ln(-R, 0, -R, y, 'f'); ln(R, 0, R, y, 'f'); ln(-R, y, R, y); }
 if (s.vediPezzo) { var dy = up * s.pezzo, P1 = [[7.25, 0], [W, 0], [W, s1], [7.25, s1]]; [P1, D.specchia(P1)].forEach(function (p) { pol(p, dy); camp(p, dy, 45); }); ln(-7.25, s1 + dy, 7.25, s1 + dy); }
 if (s.vediPrig) { var v = up * s.prig, tb = top - 1; pol([[-R, tb - c], [-n, tb], [0, top], [n, tb], [R, tb - c], [R, -a + c], [n, -a], [-n, -a], [-R, -a + c]], v, '#eef1f8'); [-1, 1].forEach(function (k) { ln(k * n, -a + v, k * n, -1.8 + v, 'f'); ln(k * n, 7 + v, k * n, tb + v, 'f'); }); ln(-R, -1.8 + v, R, -1.8 + v); ln(-R, 7 + v, R, 7 + v); ln(-R, -a + c + v, R, -a + c + v); if (s.vediDadi) { var q = v + (t > 3 ? up * s.dadi : 0); esa(9 + q, 16 + q); esa(16.2 + q, 24 + q); } }
 if (s.vediDado) { var w = up * s.dado; pol([[-12, s1], [12, s1], [12, s1 + M.rs], [-12, s1 + M.rs]], w, '#dfe5f2'); esa(s1 + M.rs + w, s1 + M.rs + M.m + w); }
 if (t > 0 && t < 1) pol([[-n, 30], [-n, z], [0, z - D.punta(n)], [n, z], [n, 30]], 0, '#c9d2e6', 0.35); if (t > 1 && t < 2) pol([[-R, 30], [-R, -f * s.filo + 2], [-n, -f * s.filo], [n, -f * s.filo], [R, -f * s.filo + 2], [R, 30]], 0, '#c9d2e6', 0.35);
 ln(0, B - 3, 0, 60, 'a'); return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -62 80 108">' + o + '</svg>';
}
function toolMontaggio(el, opts) {
 T.stile(); var st = { punti: { ok: 0, tot: 0 }, n: 0 }, fo = h('div', { class: 'carta' }), q = h('div', {}), did = h('div', { style: 'margin:8px 0;font-weight:700;min-height:22px' }), an = U.animazione(st, function () { return st.fatte; }, upd);
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Montare un prigioniero' }), fo, did, an]), h('div', { class: 'pan' }, [h('h3', { text: '★ Metti le fasi in ordine' }), q])])]));
 function nuova() { st.fatte = 0; st.err = 0; st.ord = U.mescola([0, 1, 2, 3, 4, 5]); st.msg = ''; st.fine = false; upd(); }
 function upd() {
  var t = an.tempo(false), x = t === null ? st.fatte : t; fo.innerHTML = scena(x); did.textContent = x > 0 ? Math.ceil(x - 1e-9) + ' · ' + FASI[Math.ceil(x - 1e-9) - 1] : 'Pezzo ancora pieno'; if (st.anim) return;
  q.innerHTML = ''; q.appendChild(h('div', { class: 'nt', style: 'margin:0 0 8px', text: 'Clicca la prossima operazione. Con ▶ rivedi quello che hai già fatto.' }));
  st.ord.forEach(function (k) { var b = h('button', { class: 'eb', style: 'display:block;width:100%;text-align:left;margin:4px 0', text: (k < st.fatte ? (k + 1) + ' ✓ ' : '') + FASI[k], onclick: function () { if (k < st.fatte) return; if (k === st.fatte) { st.fatte++; st.msg = PERF[k]; if (st.fatte === 6) { st.fine = true; st.punti.tot++; if (!st.err) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b10-montaggio-' + (++st.n), !st.err); } } else { st.err++; st.msg = '✗ Non ancora: prima serve un\'altra operazione.'; } upd(); } }); b.disabled = k < st.fatte; q.appendChild(b); });
  q.appendChild(h('div', { class: 'nt', style: 'color:var(--tx);min-height:40px', text: st.msg })); if (st.fine) q.appendChild(h('div', { class: 'fbk ' + (st.err ? 'no' : 'si'), text: st.err ? '❌ Finito, con ' + st.err + (st.err === 1 ? ' errore' : ' errori') : '✅ Ordine giusto al primo colpo' })); q.appendChild(h('button', { class: 'eb', text: 'Ricomincia', onclick: nuova }));
 }
 nuova();
}

/* ================= dispositivi antisvitamento ================= */
/* metodo: 'contatto' = tiene i filetti premuti (garanzia di trazione), 'ostacolo' = impedisce la rotazione (slide 8, p. 55) */
var DISP = {
 spaccata: { nome: 'Rosetta elastica spaccata', m: 'contatto', come: 'schiacciata dal dado, spinge come una molla e tiene i filetti in contatto; gli spigoli del taglio si oppongono allo svitamento', pg: 'p. 56–58' },
 dentata: { nome: 'Rosetta elastica dentata', m: 'contatto', come: 'i denti svergolati si schiacciano sotto il dado e fanno molla', pg: 'p. 59' },
 tazza: { nome: 'Rosetta (o molla) a tazza', m: 'contatto', come: 'è conica: schiacciandosi mantiene la trazione nella vite; se ne possono sovrapporre più d\'una', pg: 'p. 61, 72' },
 controdado: { nome: 'Dado e controdado', m: 'contatto', come: 'stretti l\'uno contro l\'altro premono sui filetti in versi opposti', pg: 'p. 62' },
 tagliato: { nome: 'Dado tagliato con vite', m: 'contatto', come: 'una vite deforma il dado all\'altezza dell\'intaglio e preme i filetti', pg: 'p. 63' },
 inserto: { nome: 'Dado autobloccante con inserto elastico', m: 'contatto', come: 'l\'anello di nylon viene inciso dalla vite e la stringe', pg: 'p. 65' },
 copiglia: { nome: 'Dado a intagli con copiglia', m: 'ostacolo', come: 'la copiglia attraversa la vite e passa in due intagli del dado: il dado non può girare', pg: 'p. 66–67' },
 piastrina: { nome: 'Rosetta di sicurezza', m: 'ostacolo', come: 'una linguetta è piegata sul pezzo e l\'altro bordo contro una faccia del dado', pg: 'p. 68–69' },
 ghiera: { nome: 'Ghiera a intagli con rosetta di sicurezza', m: 'ostacolo', come: 'il dente interno della rosetta sta in una cava dell\'albero, uno di quelli esterni è piegato in un intaglio della ghiera', pg: 'p. 70–71' }
};
var METODO = { contatto: 'Tiene i filetti sempre premuti', ostacolo: 'Impedisce la rotazione con un ostacolo' };
function figDisp(k) {
 var o = '', R = 6, n = 4.8, W = 24; function P(p, col, w) { o += '<path d="M' + p.map(function (q) { return q[0].toFixed(2) + ' ' + (-q[1]).toFixed(2); }).join('L') + 'Z" fill="' + (col || '#fffef8') + '" stroke="#1b2233" stroke-width="' + (w || 0.6) + '" stroke-linejoin="round"/>'; } function l(a, b, c, d, t) { o += F.linea([a, b], [c, d], t || 'v', [0, 0]); } function campo(p, a) { P(p); D.campisci(p, a, 2.6).forEach(function (q) { o += F.linea([q[0], q[1]], [q[2], q[3]], 'f', [0, 0], '#8b93a8', 0.2); }); }
 function rt(x0, y0, x1, y1, c) { P(D.rett(x0, y0, x1, y1), c); }
 function piastra() { [[7, W], [-W, -7]].forEach(function (x) { campo(D.rett(x[0], -14, x[1], 0), 45); }); l(-W, 0, W, 0); } function vite(y0, y1) { P([[-R, y0], [R, y0], [R, y1 - 1.2], [n, y1], [-n, y1], [-R, y1 - 1.2]], '#eef1f8'); l(-n, y0, -n, y1, 'f'); l(n, y0, n, y1, 'f'); l(-R, y1 - 1.2, R, y1 - 1.2); }
 function dado(y0, y1) { C.esagono(y0, y1, 19, true, true).forEach(function (e, i) { if (!i) P([[-10.97, y0 + 0.9], [-9.5, y0], [9.5, y0], [10.97, y0 + 0.9], [10.97, y1 - 0.9], [9.5, y1], [-9.5, y1], [-10.97, y1 - 0.9]], '#dfe5f2'); o += e.curva ? F.curva({ p: e.curva, tipo: 'v' }, [0, 0]) : e.seg.map(function (s) { return F.linea([s[0], s[1]], [s[2], s[3]], 'v', [0, 0]); }).join(''); }); }
 function arc(r, t, c) { o += '<circle r="' + r + '" fill="' + (c || 'none') + '" stroke="#1b2233" stroke-width="' + (t === 'f' ? 0.35 : 0.6) + '"/>'; }
 function corona(r0, r1, z, w) { var p = [], i, a, d = 2 * PI / z; for (i = 0; i < z; i++) { a = i * d; [[r0, a], [r1, a + 0.1 * d], [r1, a + w * d], [r0, a + (w + 0.1) * d]].forEach(function (q) { p.push([q[0] * Math.cos(q[1]), q[0] * Math.sin(q[1])]); }); } return p; }
 var box = [-W, -14, W, 24];
 if (k === 'spaccata') { piastra(); vite(-14, 18); P([[-9.5, 0], [9.5, 0], [9.5, 3], [-9.5, 3]], '#c9d2e6'); P([[-2.2, 0], [-0.8, 0], [2.4, 3], [1, 3]], '#fffef8'); dado(3, 13); }
 if (k === 'dentata') { P(corona(9.5, 14, 12, 0.5), '#dfe5f2'); arc(6.5, 'v', '#f6f4ec'); for (var i = 0; i < 12; i++) { var a = (i + 0.3) * PI / 6; l(9.8 * Math.cos(a - 0.1), 9.8 * Math.sin(a - 0.1), 14 * Math.cos(a + 0.12), 14 * Math.sin(a + 0.12), 'f'); } rt(19, -14, 20.2, 14, '#dfe5f2'); [-11.5, -6, 6, 11.5].forEach(function (y) { P([[18, y - 1.6], [19.4, y - 1.2], [21.2, y + 1.6], [19.8, y + 1.2]], '#c9d2e6'); }); box = [-16, -16, 24, 16]; }
 if (k === 'tazza') { piastra(); vite(-14, 20); [1, -1].forEach(function (s) { campo([[s * 6.6, 3.4], [s * 6.6, 5.4], [s * 15, 2], [s * 15, 0]], s > 0 ? 45 : 135); }); dado(5.4, 15.4); }
 if (k === 'controdado') { piastra(); vite(-14, 23); dado(0, 7); dado(7, 17); box[3] = 27; }
 if (k === 'tagliato') { piastra(); [[-14, -6], [6, 17]].forEach(function (x) { campo(D.rett(x[0], 0, x[1], 14), 135); }); P(D.rett(-9, 6, 17.3, 7.6), '#fffef8'); vite(-14, 19); rt(10, 1.5, 13, 14, '#eef1f8'); l(10.6, 1.5, 10.6, 14, 'f'); l(12.4, 1.5, 12.4, 14, 'f'); rt(9, 14, 14, 17, '#dfe5f2'); }
 if (k === 'inserto') { piastra(); dado(0, 9.6); [[-10, -6], [6, 10]].forEach(function (x) { campo([[x[0], 9.6], [x[1], 9.6], [x[1] - (x[1] > 0 ? 1.4 : 0), 14], [x[0] + (x[0] < 0 ? 1.4 : 0), 14]], 45); }); [[-8, -5.2], [5.2, 8]].forEach(function (x) { rt(x[0], 10.4, x[1], 13.2, '#f2b84b'); }); P([[-R, 9.6], [R, 9.6], [R, 17.8], [n, 19], [-n, 19], [-R, 17.8]], '#eef1f8'); l(-n, 9.6, -n, 19, 'f'); l(n, 9.6, n, 19, 'f'); [[-7.4, -5.4], [5.4, 7.4]].forEach(function (x) { rt(x[0], 10.4, x[1], 13.2, '#f2b84b'); }); rt(-R, -14, R, 0, '#eef1f8'); l(-n, -14, -n, 0, 'f'); l(n, -14, n, 0, 'f'); }
 if (k === 'copiglia') { piastra(); vite(-14, 19); dado(0, 9.6); P([[-9, 9.6], [9, 9.6], [9, 14.5], [-9, 14.5]], '#dfe5f2'); [-9, -1.8, 5.4].forEach(function (x) { rt(x, 10, x + 3.6, 14.5, '#fffef8'); }); P([[-R, 14.5], [R, 14.5], [R, 17.8], [n, 19], [-n, 19], [-R, 17.8]], '#eef1f8'); rt(-15, 11.4, 13, 13.2, '#f2b84b'); o += '<circle cx="15.2" cy="-12.3" r="2.4" fill="none" stroke="#1b2233" stroke-width="0.6"/><circle cx="15.2" cy="-12.3" r="1.2" fill="none" stroke="#1b2233" stroke-width="0.6"/>'; P([[-15, 11.4], [-15, 13.2], [-18, 16], [-19, 14.8]], '#f2b84b'); P([[-15, 11.4], [-15, 13.2], [-19, 9.6], [-18, 8.6]], '#f2b84b'); }
 if (k === 'piastrina') { campo(D.rett(7, -14, 17, 0), 45); campo(D.rett(-W, -14, -7, 0), 45); vite(-14, 18); dado(1.4, 11.4); P([[-14.5, 0], [17, 0], [17, -6], [18.4, -6], [18.4, 1.4], [-11.2, 1.4], [-11.2, 8.5], [-12.6, 8.5], [-12.6, 1.4], [-14.5, 1.4]], '#f2b84b'); }
 if (k === 'ghiera') { P(corona(11.8, 15.5, 12, 0.55), '#f2b84b'); var gh = [], q; for (q = 0; q < 4; q++) { var b0 = q * PI / 2; for (i = 0; i <= 12; i++) { a = b0 + 0.17 + (PI / 2 - 0.34) * i / 12; gh.push([14 * Math.cos(a), 14 * Math.sin(a)]); } [[11.6, PI / 2 - 0.2], [11.6, PI / 2 + 0.2]].forEach(function (z) { gh.push([z[0] * Math.cos(b0 + z[1]), z[0] * Math.sin(b0 + z[1])]); }); } P(gh, '#dfe5f2'); arc(8.6, 'v', '#eef1f8'); P([[-1.6, 5.8], [1.6, 5.8], [1.6, 8.6], [-1.6, 8.6]], '#f2b84b'); P([[-1.7, 11.6], [1.7, 11.6], [1.7, 14.2], [-1.7, 14.2]], '#f2b84b'); l(-18, 0, 18, 0, 'a'); l(0, -18, 0, 18, 'a'); box = [-19, -17, 19, 17]; }
 if (k !== 'ghiera' && k !== 'dentata') l(0, box[1] - 1, 0, box[3], 'a'); return F.svg(o, box, 3);
}
function genSicura(tipo, st) {
 var ks = Object.keys(DISP), k = U.pick(ks), o; st.k = k;
 if (tipo === 'nome') { o = U.opzioni(DISP[k].nome, U.mescola(ks.filter(function (x) { return x !== k; })).map(function (x) { return DISP[x].nome; })); return { tool: 'snome', testo: 'Che dispositivo è?', opz: o.opz, ok: o.ok, sol: DISP[k].nome + ': ' + DISP[k].come + '.' }; }
 return { tool: 'smet', testo: DISP[k].nome + ': come evita l\'allentamento?', opz: [METODO.contatto, METODO.ostacolo], ok: DISP[k].m === 'contatto' ? 0 : 1, sol: DISP[k].come.charAt(0).toUpperCase() + DISP[k].come.slice(1) + '. ' + (DISP[k].m === 'contatto' ? 'Riduce il rischio ma non lo elimina: se il contatto viene meno, non agisce più.' : 'È il metodo più sicuro: si scioglie solo smontando il dispositivo.') };
}
function toolSicura(el, opts) {
 T.stile(); var st = U.nuovoStato(), esito = U.esitoFn('b10', st, opts), fo = h('div', { class: 'carta', style: 'max-width:560px;margin:auto' }), bt = h('div', { style: 'margin-top:8px' }); st.k = 'spaccata';
 var S = U.struttura(el, 'Dispositivi contro lo svitamento', [fo, bt], [['nome', 'Che cos\'è?'], ['metodo', 'Come funziona?']], nuova, 'Scheda'); S.root.classList.add('dis');
 function nuova(t) { st.ex = genSicura(t, st); st.ex.tipo = t; st.esito = null; st.scelta = undefined; upd(); }
 function upd() {
  var cop = !!st.ex && !st.esito, q = DISP[st.k]; fo.innerHTML = figDisp(st.k); bt.innerHTML = ''; bt.style.display = cop ? 'none' : ''; Object.keys(DISP).forEach(function (k) { bt.appendChild(h('button', { class: 'eb' + (st.k === k ? ' on' : ''), text: DISP[k].nome, onclick: function () { st.k = k; st.ex = null; st.esito = null; upd(); } })); });
  S.dati.className = cop ? 'veil' : ''; S.kv.innerHTML = U.kvHtml(cop ? [['Nome', '…'], ['Metodo', '…']] : [['Nome', q.nome], ['Metodo', METODO[q.m]], ['Come', q.come], ['Slide 8', q.pg]]); U.pannelloDomanda(S.qbox, st, st.ex, esito, upd); U.piedeDomanda(S.qbox, st, nuova, function () { st.ex = null; st.esito = null; upd(); });
 }
 upd();
}

/* ================= classi di resistenza ================= */
var CLASSI = ['4.6', '5.6', '5.8', '6.8', '8.8', '9.8', '10.9', '12.9'];
/* prima cifra · 100 = Rm; Rm · seconda/10 = snervamento (MPa) */
function classe(s) { var m = /^(\d+)[.,](\d)$/.exec(s); if (!m) return null; return { Rm: 100 * m[1], Re: 10 * m[1] * m[2] }; }
function sezioneR(d) { return D.metrica(d).As; }
function genResistenza(tipo, st) {
 var c = st.c = U.pick(CLASSI), k = classe(c), d = st.d = U.pick([8, 10, 12, 16, 20]), A = Math.round(sezioneR(d) * 10) / 10; st.F = 10;
 if (tipo === 'rm') return { tool: 'rrm', testo: 'Vite di classe ' + c + ': quanto vale il carico unitario di rottura?', forma: 'num', tol: 0.005, atteso: k.Rm, unita: 'MPa', sol: 'Prima cifra · 100 = ' + c.split('.')[0] + ' · 100 = ' + k.Rm + ' N/mm².' };
 if (tipo === 're') return { tool: 'rre', testo: 'Vite di classe ' + c + ': quanto vale il carico unitario di snervamento?', forma: 'num', tol: 0.005, atteso: k.Re, unita: 'MPa', sol: 'Rottura = ' + k.Rm + ' MPa; la seconda cifra dice che lo snervamento è il ' + 10 * c.split('.')[1] + ' %: ' + k.Re + ' MPa.' };
 return { tool: 'rcar', testo: 'Vite M' + d + ' di classe ' + c + ', sezione resistente ' + dec(A) + ' mm². Con quale forza di trazione arriva allo snervamento?', forma: 'num', tol: 0.02, atteso: k.Re * A / 1000, unita: 'kN', sol: 'F = snervamento · sezione = ' + k.Re + ' · ' + dec(A) + ' = ' + Math.round(k.Re * A) + ' N ≈ ' + N.fmt(k.Re * A / 1000, 3) + ' kN.' };
}
function toolResistenza(el, opts) {
 T.stile(); var st = U.nuovoStato(), esito = U.esitoFn('b10', st, opts), fo = h('div', { class: 'carta' }); st.c = '8.8'; st.d = 10; st.F = 20;
 var sc = U.selettore(CLASSI.map(function (c) { return [c, 'Classe ' + c]; }), '8.8', function (v) { st.c = v; upd(); }), sd = U.selettore([8, 10, 12, 16, 20].map(function (d) { return [d, 'M' + d]; }), 10, function (v) { st.d = +v; upd(); }), cF = U.cursore('Forza di trazione', 0, 300, 1, 20, 'kN', function (v) { st.F = v; upd(); });
 var S = U.struttura(el, 'Quanto regge la vite', [h('div', { class: 'riga' }, [sd, sc]), fo, cF, h('div', { class: 'nt', text: 'Tensione = forza / sezione resistente. È un confronto di massima: i calcoli veri usano coefficienti di sicurezza.' })], [['rm', 'Rottura'], ['re', 'Snervamento'], ['carico', 'Forza massima']], nuova, 'Valori'); S.root.classList.add('dis');
 function nuova(t) { st.ex = genResistenza(t, st); st.ex.tipo = t; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; upd(); }
 function upd() {
  var cop = !!st.ex && !st.esito, k = classe(st.c), A = sezioneR(st.d), s = st.F * 1000 / A, max = 1300, X = function (v) { return 5 + 110 * Math.min(1, v / max); }, col = s > k.Rm ? '#d6336c' : s > k.Re ? '#e8590c' : '#12854a', o = '';
  if (!cop) { o = '<g font-size="4.2" fill="#1b2233"><rect x="5" y="14" width="110" height="9" fill="#e6e9f1"/><rect x="5" y="14" width="' + (X(s) - 5).toFixed(2) + '" height="9" fill="' + col + '"/>'; [[k.Re, 'snervamento ' + k.Re, 9], [k.Rm, 'rottura ' + k.Rm, 33]].forEach(function (z) { o += '<line x1="' + X(z[0]) + '" x2="' + X(z[0]) + '" y1="11" y2="29" stroke="#1b2233" stroke-width="0.5"/><text x="' + Math.min(94, X(z[0])) + '" y="' + z[2] + '" text-anchor="middle">' + z[1] + ' MPa</text>'; }); o += '<text x="60" y="42" text-anchor="middle" font-weight="700" fill="' + col + '">tensione ' + Math.round(s) + ' MPa: ' + (s > k.Rm ? 'si rompe' : s > k.Re ? 'si snerva, resta allungata' : 'regge in campo elastico') + '</text></g>'; } else o = '<text x="60" y="25" font-size="5" text-anchor="middle" fill="#5a6480">Il grafico torna dopo la risposta.</text>';
  fo.innerHTML = '<svg viewBox="0 0 120 47">' + o + '</svg>'; sc.value = st.c; sd.value = st.d; cF.set(st.F); sc.disabled = sd.disabled = cF.input.disabled = cop; S.dati.className = cop ? 'veil' : '';
  S.kv.innerHTML = U.kvHtml([['Classe', st.c], ['Rottura', k.Rm + ' MPa'], ['Snervamento', k.Re + ' MPa'], ['Sezione resistente', N.fmt(A, 3) + ' mm²'], ['Forza allo snervamento', N.fmt(k.Re * A / 1000, 3) + ' kN'], ['Forza a rottura', N.fmt(k.Rm * A / 1000, 3) + ' kN']]); U.pannelloDomanda(S.qbox, st, st.ex, esito, upd); U.piedeDomanda(S.qbox, st, nuova, function () { st.ex = null; st.esito = null; upd(); });
 }
 upd();
}

var TOOLS = [
 { id: 'collega', title: 'Completa il collegamento', units: ['d8-3', 'd8-4', 'd8-5'] }, { id: 'progetta', title: 'Dimensiona il collegamento', units: ['d8-3', 'd8-4'] }, { id: 'errori', title: 'Un disegno, un errore', units: ['d8-8', 'd8-3'] }, { id: 'montaggio', title: 'Montare un prigioniero', units: ['d8-5'] }, { id: 'sicura', title: 'Dispositivi antisvitamento', units: ['d8-6'] }, { id: 'resistenza', title: 'Classi di resistenza', units: ['d8-7'] },
 { id: 'pforo', title: 'Foro passante', units: ['d8-3'], nascosto: true }, { id: 'pbull', title: 'Lunghezza del bullone', units: ['d8-4'], nascosto: true }, { id: 'pmord', title: 'Lunghezza della vite mordente', units: ['d8-3'], nascosto: true }, { id: 'snome', title: 'Riconosci il dispositivo', units: ['d8-6'], nascosto: true }, { id: 'smet', title: 'Come evita l\'allentamento', units: ['d8-6'], nascosto: true },
 { id: 'rrm', title: 'Carico di rottura', units: ['d8-7'], nascosto: true }, { id: 'rre', title: 'Carico di snervamento', units: ['d8-7'], nascosto: true }, { id: 'rcar', title: 'Forza allo snervamento', units: ['d8-7'], nascosto: true }
];
var FN = { collega: toolCollega, progetta: toolProgetta, errori: toolErrori, montaggio: toolMontaggio, sicura: toolSicura, resistenza: toolResistenza };
g.AtlasDisB10 = { version: '1.0', tools: TOOLS, mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (FN[opts.tool] || toolCollega)(a, opts); g.DisBanco.sistema(a); },
 _core: { caso: caso, staccata: staccata, TIPI: TIPI, genProgetta: genProgetta, ERRORI: ERRORI, sbaglia: sbaglia, genErrore: genErrore, FASI: FASI, stato: stato, scena: scena, DISP: DISP, METODO: METODO, figDisp: figDisp, genSicura: genSicura, CLASSI: CLASSI, classe: classe, sezioneR: sezioneR, genResistenza: genResistenza, TOOLS: TOOLS } };
if (typeof module !== 'undefined') module.exports = g.AtlasDisB10;
})(typeof window !== 'undefined' ? window : globalThis);
