/* Disegno tecnico · laboratori del Blocco 3 (slide 3, Esercitazioni 3 e 4). Sei strumenti:
 *  passo    – compenetrazioni passo passo: si sceglie il metodo, si muove il piano (o la sfera, o la generatrice) e si cliccano i punti
 *  curva    – la stessa curva disegnata da soli sul Tavolo da disegno, punto per punto: il sito misura quanto ci si allontana da quella vera
 *  nascosto – la curva è già disegnata: decidere quali linee sono in vista e quali nascoste
 *  cilindri – due cilindri con misure variabili: forma della curva, freccia, rappresentazione semplificata
 *  numeri   – un punto della curva con i conti: piano ausiliario, sfera limite, matita
 *  tavole   – tavole a mano in scala 1:1 con la soluzione, comprese tavola 3 e prove vere
 * I casi e i metodi stanno in casi.js; i verdetti sono calcolati; prove in tests/atlante_disegno_b3_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var S = g.DisSolidi || req('../core/solidi.js'), F = g.DisFoglio || req('../core/foglio.js'), T = g.DisTavolo || req('../core/tavolo.js'), C = g.DisCasi || req('./casi.js'), U = g.FisUI || req('../../fisica/core/ui.js'), N = g.FisNum || req('../../fisica/core/num.js');
var h = U.h, PI = Math.PI, VERDE = '#0f7040', ROSSO = '#c2255c', BLU = '#1c62d1', ARANCIO = '#e8590c', VISTE = ['A', 'B', 'C'];
function n1(x) { return N.fmt(Math.round(x * 100) / 100, 4); }

/* ================= viste senza e con la curva ================= */
var memo = {};
/* linee della vista che appartengono alla curva d'intersezione */
function parti(c, v) {
 var k = c.id + v; if (memo[k]) return memo[k];
 var R = C.vista(c, v), P = C.fitti(c, 600).map(function (p) { return C.pr(v, p); }), si = [], no = []; R.linee.forEach(function (l) { (C.diCurva(c, v, l, P) ? si : no).push(l); });
 return (memo[k] = { R: R, curva: { linee: si, archi: [], curve: R.curve, assi: [], box: R.box }, resto: { linee: no, archi: R.archi, curve: [], assi: R.assi, box: R.box } });
}
/* vista come si trova all'inizio dell'esercizio: senza curve; se coperta (vista da completare) mancano anche i tratti rettilinei della curva */
function iniziale(c, v, coperta) { var p = parti(c, v); return !coperta ? { linee: p.R.linee, archi: p.R.archi, curve: [], assi: p.R.assi, box: p.R.box } : p.resto; }
function linea3(a, b, col, w, tr) { return '<line x1="' + a[0] + '" y1="' + (-a[1]) + '" x2="' + b[0] + '" y2="' + (-b[1]) + '" stroke="' + col + '" stroke-width="' + w + '"' + (tr ? ' stroke-dasharray="' + tr + '"' : '') + ' fill="none"/>'; }
function ausiliari(E, o) { return (E || []).map(function (e) { var col = e.traccia ? BLU : '#5b8def', w = e.traccia ? 0.5 : 0.35, d = e.traccia ? ' stroke-dasharray="6 1.2 1 1.2"' : ''; return e.c ? '<circle cx="' + (o[0] + e.c[0]) + '" cy="' + (-o[1] - e.c[1]) + '" r="' + e.r + '" fill="' + (e.sfera ? BLU : 'none') + '" fill-opacity="0.06" stroke="' + col + '" stroke-width="' + w + '"/>' : '<line x1="' + (o[0] + e.s[0]) + '" y1="' + (-o[1] - e.s[1]) + '" x2="' + (o[0] + e.s[2]) + '" y2="' + (-o[1] - e.s[3]) + '" stroke="' + col + '" stroke-width="' + w + '"' + d + '/>'; }).join(''); }
/* il punto cliccato q (vista v) è la proiezione di uno dei punti P? restituisce quelli che combaciano */
function combacia(P, v, q, tol) { var m = Infinity, d = P.map(function (p) { var z = C.pr(v, p), r = Math.hypot(z[0] - q[0], z[1] - q[1]); m = Math.min(m, r); return r; }); return m <= tol ? P.filter(function (_, i) { return d[i] <= m + 1e-3; }) : []; }
/* valori del parametro ancora da fare che danno almeno un punto, lontani da quelli già fatti */
function proposte(m, fatti) { var o = [], p = m.par, k; for (k = p[0]; k <= p[1] + 1e-9; k += p[2]) { k = Math.round(k * 1000) / 1000; if (m.punti(k).length && fatti.every(function (f) { return Math.abs(f - k) >= Math.min(2 * p[2], (p[1] - p[0]) / 8); })) o.push(k); } return o; }

/* ================= passo passo ================= */
var SPIEGA = {
 piani: 'Un piano orizzontale taglia i due solidi. Nella vista dall\'alto le due sezioni sono in vera forma: dove si incrociano ci sono punti della curva.',
 frontali: 'Un piano parallelo al frontale taglia la sfera in un cerchio e il foro in due generatrici. Nella vista di fronte le due sezioni sono in vera forma.',
 sfere: 'Una sfera con il centro dove si incontrano gli assi taglia ogni solido di rivoluzione lungo cerchi. Di fronte quei cerchi si vedono come segmenti: dove si incrociano ci sono punti della curva.',
 generatrici: 'Una generatrice del cono è una retta: si disegna in tutte le viste. Il punto si legge dove l\'altro solido si vede di taglio e si riporta sulla stessa generatrice.'
};
function toolPasso(el, opts) {
 T.stile(); var st = { c: null, m: null, mk: null, k: 0, fase: 0, scelti: [], fatti: {}, trovati: [], errore: false, mira: null, aiuti: true, curva: false, msg: null, punti: { ok: 0, tot: 0 }, n: 0 }, fo = h('div', { class: 'carta dis-att' }), dx = h('div', {}), cv = h('canvas', { class: 'tred' }), b3 = h('div', { style: 'display:none' }, [cv, h('div', { class: 'nt', text: 'Trascina per girare il pezzo.' })]), tre = null, svg = null, geo = null;
 var sel = U.selettore(C.CASI.map(function (c) { return [c.id, c.nome]; }), 'cilindri', function (v) { apri(C.trova(v)); });
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Costruisci la curva punto per punto' }), h('div', { class: 'riga' }, [h('label', { text: 'Solidi' }), sel]), fo]), h('div', { class: 'pan' }, [dx, b3])])]));
 /* da tastiera: P porta al centro della vista in cui cercare e al punto già trovato */
 function attiva() { var v = st.fase === 1 ? st.m.riporta : st.m.leggi, c = F.campo(st.c.dim, v, geo.pos[v]); return [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2, 'centro della vista in cui cercare']; }
 if (g.DISEGNI) g.DISEGNI.mira(fo, { nome: 'Tre viste con la costruzione', passo: 1, grande: 10, da: function () { return attiva().slice(0, 2); }, dillo: function (p) { return T.leggiPunto(p, st.c.dim, geo.pos); },
  punti: function () { var L = [attiva()], v = st.m.leggi, z; if (st.fase === 1) { z = C.pr(v, st.scelti[0]); L.push([geo.pos[v][0] + z[0], geo.pos[v][1] + z[1], 'punto già trovato']); } return L; } });
 function apri(c) { st.c = c; st.fatti = {}; st.trovati = []; st.curva = false; geo = { pos: F.posti(c.dim), box: null }; geo.box = [-8, geo.pos.B[1] - 11, geo.pos.C[0] + 8, c.dim[2] + 8]; if (c.id === 'semicono') geo.box[0] = -14; svg = null; b3.style.display = 'none'; sel.value = c.id; metodo(Object.keys(c.metodi)[0]); }
 function metodo(k) { st.mk = k; st.m = st.c.metodi[k]; if (!st.fatti[k]) st.fatti[k] = []; vai(aCaso()); }
 function aCaso() { var p = proposte(st.m, st.fatti[st.mk]); return p.length ? U.pick(p) : st.m.par[0]; }
 function vai(k) { st.k = k; st.fase = 0; st.scelti = []; st.errore = false; st.mira = null; st.msg = null; st.aperto = false; upd(); }
 function segnato() { return st.fatti[st.mk].some(function (f) { return Math.abs(f - st.k) < 1e-6; }); }
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b3-passo-' + (++st.n), ok); }
 function chiudi() { st.fatti[st.mk].push(st.k); st.trovati = st.trovati.concat(st.m.punti(st.k)); st.fase = 2; }
 function clic(q, tol) { // q in coordinate del foglio
  if (st.fase > 1 || segnato()) return; var v = st.fase ? st.m.riporta : st.m.leggi, o = geo.pos[v], p = [q[0] - o[0], q[1] - o[1]], P = st.fase ? st.scelti : st.m.punti(st.k); st.mira = { p: q, ok: false };
  if (!st.m.punti(st.k).length) { st.msg = ['no', 'Qui le due sezioni non si incrociano.']; st.errore = true; upd(); return; }
  var z = combacia(P, v, p, tol);
  if (!z.length) { st.errore = true; var altra = VISTE.filter(function (x) { var c = F.campo(st.c.dim, x, geo.pos[x]); return q[0] > c[0] - 5 && q[0] < c[2] + 5 && q[1] > c[1] - 5 && q[1] < c[3] + 5; })[0]; st.msg = ['no', altra && altra !== v ? 'Adesso il punto va cercato nella ' + S.VISTE[v].nome + '.' : st.fase ? 'Non è lì. Il punto riportato sta sulla retta di richiamo e sulla linea ausiliaria di questa vista.' : 'Non è lì. Cerca dove si incrociano le due sezioni.']; upd(); return; }
  st.mira = null; st.msg = null; st.scelti = z;
  if (!st.fase) { st.fase = 1; st.msg = ['si', 'Giusto. Ora riportalo nella ' + S.VISTE[st.m.riporta].nome + '.']; } else { chiudi(); st.msg = ['si', 'Punto riportato. Gli altri punti dello stesso ' + (st.mk === 'sfere' ? 'raggio' : st.mk === 'generatrici' ? 'angolo' : 'piano') + ' si trovano allo stesso modo: li ho segnati io.']; esito(!st.errore); }
  upd();
 }
 function nessuno() { var ok = !st.m.punti(st.k).length; if (ok) { st.fatti[st.mk].push(st.k); st.fase = 2; st.msg = ['si', 'Giusto: a questo valore non c\'è nessun punto della curva.']; esito(!st.errore); } else { st.errore = true; st.msg = ['no', 'Qui dei punti ci sono: guarda dove si incrociano le due sezioni.']; } upd(); }
 function mostra() { if (st.m.punti(st.k).length) chiudi(); else { st.fatti[st.mk].push(st.k); st.fase = 2; } st.msg = ['no', st.m.punti(st.k).length ? 'Ecco i punti di questo passo.' : 'Qui non c\'è nessun punto della curva.']; esito(false); upd(); }
 function richiami(P) { // dal punto P nelle tre viste, passando dalla retta a 45°
  var q = geo.pos, a = C.pr('A', P), b = [q.B[0] + P[0], q.B[1] + P[1]], c = [q.C[0] - P[1], P[2]], w = 0.22, x = q.C[0], s = ''; s += linea3(a, b, BLU, w, '1.4 1') + linea3(a, c, BLU, w, '1.4 1') + linea3(b, [x - P[1], b[1]], BLU, w, '1.4 1') + linea3([x - P[1], b[1]], c, BLU, w, '1.4 1'); return s;
 }
 function disegna() {
  var s = '<rect x="-300" y="-400" width="900" height="900" fill="#f6f4ec"/>', q = geo.pos, D = st.c.dim[1], fine = st.fase === 2 || segnato();
  VISTE.forEach(function (v) { s += F.vista(st.curva ? Object.assign({}, C.vista(st.c, v)) : iniziale(st.c, v, v === st.m.riporta), q[v]); var c = F.campo(st.c.dim, v, q[v]), attiva = !fine && v === (st.fase ? st.m.riporta : st.m.leggi); if (attiva) s += '<rect x="' + (c[0] - 5) + '" y="' + (-c[3] - 5) + '" width="' + (c[2] - c[0] + 10) + '" height="' + (c[3] - c[1] + 10) + '" fill="' + BLU + '" fill-opacity="0.05" stroke="' + BLU + '" stroke-width="0.3" stroke-dasharray="2 1.5"/>'; });
  if (st.curva) VISTE.forEach(function (v) { var p = parti(st.c, v).curva; s += F.vista(p, q[v], { col: VERDE }); });
  if (st.aiuti && !st.curva) { var E = st.m.ausiliari(st.k); VISTE.forEach(function (v) { s += ausiliari(E[v], q[v]); }); }
  s += linea3([q.C[0] - D, q.B[1] + D], [q.C[0], q.B[1]], '#9aa0ad', 0.2);
  if (st.scelti.length && !st.curva && st.aiuti) st.scelti.slice(0, fine ? 1 : 1).forEach(function (P) { if (fine) s += richiami(P); else { var a = st.m.leggi, o = q[a], z = C.pr(a, P); s += parziale(P, a, [o[0] + z[0], o[1] + z[1]]); } });
  st.trovati.forEach(function (P) { VISTE.forEach(function (v) { var z = C.pr(v, P); s += '<circle cx="' + (q[v][0] + z[0]) + '" cy="' + (-q[v][1] - z[1]) + '" r="0.9" fill="' + VERDE + '"/>'; }); });
  if (st.fase === 1) { var z = C.pr(st.m.leggi, st.scelti[0]), o = q[st.m.leggi]; s += '<circle cx="' + (o[0] + z[0]) + '" cy="' + (-o[1] - z[1]) + '" r="1.3" fill="' + VERDE + '"/>'; }
  if (st.mira) s += '<path d="M' + (st.mira.p[0] - 1.6) + ' ' + (-st.mira.p[1] - 1.6) + 'l3.2 3.2m0 -3.2l-3.2 3.2" stroke="' + ROSSO + '" stroke-width="0.7"/>';
  VISTE.forEach(function (v) { var c = F.campo(st.c.dim, v, q[v]); s += '<text x="' + c[0] + '" y="' + (-c[1] + 9) + '" font-size="3.8" font-family="system-ui,sans-serif" fill="#5a6480">' + S.VISTE[v].nome + '</text>'; });
  if (!svg) { fo.innerHTML = F.svg(s, geo.box, 0); svg = fo.firstChild; svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Tre viste con la costruzione'); svg.addEventListener('click', function (e) { var m = svg.getScreenCTM(); if (!m) return; var p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); clic([p.x, -p.y], Math.max(1.5, Math.min(3.5, 9 / m.a))); }); } else svg.innerHTML = s;
 }
 /* prima metà del richiamo: dal punto letto verso la vista in cui va riportato */
 function parziale(P, a, z) { var b = st.m.riporta, q = geo.pos, x = q.C[0], t = '1.4 1'; if (a !== 'B' && b !== 'B') return linea3(z, [b === 'C' ? x + 6 : -6, z[1]], BLU, 0.3, t); if (a !== 'C' && b !== 'C') return linea3(z, [z[0], b === 'A' ? st.c.dim[2] + 6 : q.B[1] - 6], BLU, 0.3, t); return a === 'B' ? linea3(z, [x - P[1], z[1]], BLU, 0.3, t) + linea3([x - P[1], z[1]], [x - P[1], st.c.dim[2] + 6], BLU, 0.3, t) : linea3(z, [z[0], q.B[1] + P[1]], BLU, 0.3, t) + linea3([z[0], q.B[1] + P[1]], [-6, q.B[1] + P[1]], BLU, 0.3, t); }
 function upd() {
  disegna(); dx.innerHTML = ''; var c = st.c, m = st.m, fine = st.fase === 2 || segnato();
  dx.appendChild(h('div', { class: 'nt', style: 'margin:0 0 8px;color:var(--tx)', text: c.dati + ' (' + c.fonte + ')' }));
  dx.appendChild(h('h3', { text: 'Metodo' })); dx.appendChild(h('div', {}, Object.keys(c.metodi).map(function (k) { return h('button', { class: 'eb' + (k === st.mk ? ' on' : ''), text: c.metodi[k].nome, onclick: function () { if (k !== st.mk) metodo(k); } }); })));
  dx.appendChild(h('div', { class: 'nt', text: SPIEGA[st.mk] })); if (!c.metodi.sfere) dx.appendChild(h('div', { class: 'nt', text: c.id === 'sghembi' ? 'Qui le sfere non si possono usare: gli assi non si incontrano.' : c.id === 'sfera' ? 'Qui il foro passa per il centro: sulla sfera la curva è un cerchio, che di fronte si vede come un segmento.' : 'Le sfere servono solo tra solidi di rivoluzione con gli assi incidenti.' }));
  if (c.id === 'semicono') dx.appendChild(h('div', { class: 'nt', text: 'Con le sfere trovi l\'uscita del foro sul cono. Sulla faccia piana il foro è un\'ellisse con il centro a 25 mm dalla base, larga 25 mm e alta 28,9 mm.' }));
  var cur = U.cursore(m.etichetta, m.par[0], m.par[1], m.par[2], st.k, m.unita || 'mm', function (v) { vai(Math.round(v * 1000) / 1000); }); cur.input.oninput = null; cur.input.oninput = function () { cur.querySelector('output').textContent = N.fmt(+cur.input.value, 4) + ' ' + (m.unita || 'mm'); st.k = +cur.input.value; st.fase = 0; st.scelti = []; st.mira = null; disegna(); }; cur.input.onchange = function () { vai(Math.round(+cur.input.value * 1000) / 1000); }; cur.querySelector('output').textContent = n1(st.k) + ' ' + (m.unita || 'mm'); dx.appendChild(cur);
  if (!st.curva) dx.appendChild(h('div', { style: 'font-size:16px;line-height:1.45;margin:8px 0', text: fine ? 'Passo fatto. Scegli un altro valore.' : st.fase ? '2. Clicca lo stesso punto nella ' + S.VISTE[m.riporta].nome + '.' : '1. Clicca un punto della curva nella ' + S.VISTE[m.leggi].nome + '.' }));
  if (st.msg) dx.appendChild(h('div', { class: 'fbk ' + st.msg[0], text: (st.msg[0] === 'si' ? '✅ ' : '❌ ') + st.msg[1] }));
  if (!st.curva) dx.appendChild(h('div', {}, [fine ? h('button', { class: 'eb prim', text: 'Altro passo', onclick: function () { vai(aCaso()); } }) : h('button', { class: 'eb', text: 'Qui non c\'è nessun punto', onclick: nessuno }), fine ? null : h('button', { class: 'eb', text: 'Mostra', onclick: mostra })]));
  dx.appendChild(h('h3', { style: 'margin-top:12px', text: 'Punti notevoli' })); c.notevoli.forEach(function (x) { if (!c.metodi[x[0]]) return; var f = (st.fatti[x[0]] || []).some(function (k) { return Math.abs(k - x[1]) < 1e-6; }); dx.appendChild(h('button', { class: 'eb', style: 'display:block;text-align:left', text: (f ? '✓ ' : '') + n1(x[1]) + ' mm: ' + x[2], onclick: function () { st.mk = x[0]; st.m = c.metodi[x[0]]; if (!st.fatti[x[0]]) st.fatti[x[0]] = []; st.curva = false; vai(x[1]); } })); });
  var tot = Object.keys(st.fatti).reduce(function (s, k) { return s + st.fatti[k].length; }, 0), bt = h('button', { class: 'eb' + (st.curva ? ' on' : ''), text: st.curva ? 'Torna alla costruzione' : 'Raccorda i punti', onclick: function () { st.curva = !st.curva; upd(); } }); bt.disabled = !st.curva && tot < 3;
  dx.appendChild(h('div', { style: 'margin-top:12px' }, [bt, h('button', { class: 'eb', text: st.aiuti ? 'Nascondi la costruzione' : 'Mostra la costruzione', onclick: function () { st.aiuti = !st.aiuti; upd(); } }), c.solido ? h('button', { class: 'eb', text: '🧊 3D', onclick: function () { var on = b3.style.display === 'none'; b3.style.display = on ? '' : 'none'; if (on) { if (!tre) tre = F.gira3D(cv, c.solido, { az: 0.6, el: 0.45 }); else tre.solido(c.solido); tre.disegna(); } } }) : null]));
  dx.appendChild(h('div', { class: 'nt', text: st.curva ? 'In verde la curva calcolata: grossa dove si vede, a tratti dove è nascosta.' : tot < 3 ? 'Dopo almeno 3 passi puoi raccordare i punti e vedere la curva.' : 'Passi fatti: ' + tot + '. Più punti servono dove la curva gira di più.' })); if (st.punti.tot) dx.appendChild(h('div', { class: 'nt', text: 'Giusti al primo colpo: ' + st.punti.ok + ' su ' + st.punti.tot }));
 }
 apri(C.trova('cilindri'));
}

/* ================= la curva disegnata da soli ================= */
var LIVELLO = { prismi: 1, prismacil: 1, cilindri: 1, conopiccolo: 2, conocil: 2, sghembi: 2, matita: 2, dado: 2, raccordo: 2, piramide: 3, semicono: 3, sfera: 3 };
/* caso delle compenetrazioni nel formato del Tavolo da disegno; si può chiedere ogni vista in cui la curva non coincide con altre linee */
function perTavolo(c, liv) {
 var V = VISTE.filter(function (v) { var q = parti(c, v).curva; return q.curve.length || (v === c.chiave && q.linee.length); });
 return { id: c.id, nome: c.nome, liv: liv || LIVELLO[c.id], dim: c.dim, solido: c.solido, chiave: V.indexOf(c.chiave) < 0 ? V[0] : c.chiave, viste: V, dati: c.dati, fonte: c.fonte, vista: function (v) { return C.vista(c, v); }, parti: function (v) { return parti(c, v); } };
}
function toolCurva(el, opts) {
 el.appendChild(h('div', { class: 'nt', style: 'margin:0 0 10px', text: 'Trova i punti della curva con i piani ausiliari e i richiami, poi falla passare con ∿ Curva: 1 mm di scarto va bene. Le rette si fanno con ╱ Retta.' }));
 var n = 0, casi = { livelli: [[1, '1 · prismi e cilindri'], [2, '2 · coni e assi sghembi'], [3, '3 · prove e tavole vere']], elenco: C.CASI.map(function (c) { return perTavolo(c); }), caso: function (l) { return perTavolo(C.genera(l), l); } };
 return T.monta(el, { casi: casi, dati: opts.dati, onEsito: function (ok) { if (opts.onResult) opts.onResult('atlas-b3-curva-' + (++n), ok); } });
}

/* ================= in vista o nascosta ================= */
/* linee della vista da classificare (esclusi gli assi e i pezzetti) */
function elementi(c, v) { var R = C.vista(c, v), L = []; R.linee.forEach(function (l) { if (Math.hypot(l.a[0] - l.b[0], l.a[1] - l.b[1]) > 1.5) L.push({ tipo: l.tipo, l: l }); }); R.archi.forEach(function (a) { if (a.r * (a.a1 - a.a0) > 1.5) L.push({ tipo: a.tipo, a: a }); }); unite(R.curve).forEach(function (k) { L.push({ tipo: k.tipo, k: k }); }); return L; }
/* pezzi di curva dello stesso tipo con un estremo in comune e la stessa direzione: una linea sola */
function unite(K) {
 var o = K.map(function (k) { return { p: k.p.slice(), tipo: k.tipo }; }), fatto = true;
 function vicini(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.08; }
 function dritti(a, b) { var n = Math.min(4, a.length - 1), m = Math.min(4, b.length - 1), e = a[a.length - 1], u = [e[0] - a[a.length - 1 - n][0], e[1] - a[a.length - 1 - n][1]], v = [b[m][0] - b[0][0], b[m][1] - b[0][1]]; return u[0] * v[0] + u[1] * v[1] > 0.8 * Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1]); }
 while (fatto) { fatto = false; for (var i = 0; i < o.length && !fatto; i++) for (var j = 0; j < o.length && !fatto; j++) { if (i === j || o[i].tipo !== o[j].tipo) continue; for (var s = 0; s < 4 && !fatto; s++) { var a = s & 1 ? o[i].p.slice().reverse() : o[i].p, b = s & 2 ? o[j].p.slice().reverse() : o[j].p; if (vicini(a[a.length - 1], b[0]) && dritti(a, b)) { o[i] = { p: a.concat(b.slice(1)), tipo: o[i].tipo }; o.splice(j, 1); fatto = true; } } } }
 return o;
}
/* linee simmetriche rispetto ai due assi della vista (stesso tipo): si scelgono insieme */
function gruppi(E, box) {
 var cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2, G = {};
 E.forEach(function (e, i) { var P = e.l ? [e.l.a, e.l.b] : e.a ? [e.a.a0, e.a.a1].map(function (t) { return [e.a.c[0] + e.a.r * Math.cos(t), e.a.c[1] + e.a.r * Math.sin(t)]; }) : [e.k.p[0], e.k.p[e.k.p.length - 1]], L = e.k ? e.k.p.reduce(function (s, p, j) { return j ? s + Math.hypot(p[0] - e.k.p[j - 1][0], p[1] - e.k.p[j - 1][1]) : 0; }, 0) : e.a ? e.a.r * (e.a.a1 - e.a.a0) : 0, k = (e.l ? 'l' : 'c') + e.tipo + Math.round(L * 4) + P.map(function (p) { return Math.round(Math.abs(p[0] - cx) * 10) + ',' + Math.round(Math.abs(p[1] - cy) * 10); }).sort().join(';'); (G[k] = G[k] || []).push(i); });
 var o = []; Object.keys(G).forEach(function (k) { G[k].forEach(function (i) { o[i] = G[k]; }); }); return o;
}
/* coppie caso-vista con almeno due linee nascoste */
function misti() { var o = []; C.CASI.forEach(function (c) { if (!c.solido) return; VISTE.forEach(function (v) { var n = elementi(c, v).filter(function (e) { return e.tipo === 'n'; }).length; if (n >= 2) o.push([c, v]); }); }); return o; }
function disEl(e, tipo, o, col, w) { return e.l ? F.linea(e.l.a, e.l.b, tipo, o, col, w) : e.a ? F.arco(Object.assign({}, e.a, { tipo: tipo }), o, col, w) : F.curva({ p: e.k.p, tipo: tipo }, o, col, w); }
function toolNascosto(el, opts) {
 T.stile(); var st = U.nuovoStato(), fo = h('div', { class: 'carta' }), dx = h('div', {}), cv = h('canvas', { class: 'tred' }), tre = null, M = misti(), ult = null, esito = U.esitoFn('b3', st, opts);
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'In vista o nascosta?' }), fo]), h('div', { class: 'pan' }, [dx, cv])])]));
 function nuova() { var x; do x = U.pick(M); while (x === ult && M.length > 1); ult = x; st.c = x[0]; st.v = x[1]; st.E = elementi(x[0], x[1]); st.s = st.E.map(function () { return null; }); st.g = gruppi(st.E, C.vista(x[0], x[1]).box); st.ex = { tool: 'nascosto' }; st.esito = null; st.manca = false; upd(); if (!tre) tre = F.gira3D(cv, st.c.solido, { az: 0.6, el: 0.45 }); else tre.solido(st.c.solido); }
 function upd() {
  var pos = F.posti(st.c.dim), s = '', b = [-8, pos.B[1] - 8, pos.C[0] + 8, st.c.dim[2] + 8];
  VISTE.forEach(function (v) { if (v !== st.v) { s += F.vista(iniziale(st.c, v, true), pos[v]); return; } var c = F.campo(st.c.dim, v, pos[v]); s += '<rect x="' + (c[0] - 5) + '" y="' + (-c[3] - 5) + '" width="' + (c[2] - c[0] + 10) + '" height="' + (c[3] - c[1] + 10) + '" fill="' + BLU + '" fill-opacity="0.05" stroke="' + BLU + '" stroke-width="0.3" stroke-dasharray="2 1.5"/>';
   st.E.forEach(function (e, i) { var t = st.esito ? e.tipo : st.s[i], col = st.esito ? (st.s[i] === e.tipo ? VERDE : ROSSO) : t ? F.INCH : st.manca ? ARANCIO : '#8a92a6'; s += '<g data-i="' + i + '"' + (st.esito ? '' : ' data-premi="' + (e.l ? 'Linea ' : 'Curva ') + (i + 1) + ': ' + (st.s[i] ? { v: 'in vista', n: 'nascosta' }[st.s[i]] : 'da scegliere') + '"') + ' style="cursor:pointer">' + disEl(e, t || 'f', pos[v], col) + disEl(e, 'f', pos[v], 'transparent', 3) + '</g>'; }); });
  fo.innerHTML = F.svg(s, b, 0); Array.prototype.forEach.call(fo.querySelectorAll('[data-i]'), function (x) { x.addEventListener('click', function () { if (st.esito) return; var i = +x.getAttribute('data-i'); var t = st.s[i] === 'v' ? 'n' : 'v'; st.g[i].forEach(function (j) { st.s[j] = t; }); upd(); }); });
  dx.innerHTML = ''; dx.appendChild(h('div', { style: 'font-size:16px;margin-bottom:6px;line-height:1.45', text: st.c.nome + ', ' + S.VISTE[st.v].nome + '. Clicca ogni linea nel riquadro: un clic la mette in vista, un altro la rende nascosta. Quelle simmetriche cambiano insieme.' }));
  dx.appendChild(h('div', { class: 'nt', text: 'Gli altri due disegni mostrano i solidi senza la curva. Qui sotto c\'è il pezzo in 3D, visto all\'inizio da davanti a sinistra.' })); var resta = st.s.filter(function (x, i) { return !x && st.g[i][0] === i; }).length;
  if (!st.esito) { dx.appendChild(h('button', { class: 'eb prim', style: 'margin-top:8px', text: 'Verifica', onclick: function () { if (resta) { st.manca = true; upd(); return; } var ok = st.E.every(function (e, i) { return st.s[i] === e.tipo; }); st.esito = { ok: ok }; esito(ok); upd(); } })); dx.appendChild(h('span', { class: 'nt', style: 'margin-left:8px', text: resta ? 'Ancora da scegliere: ' + resta + (st.manca ? ' (in arancio)' : '') : 'Tutte scelte.' })); }
  else { var sb = st.E.filter(function (e, i) { return st.s[i] !== e.tipo; }); dx.appendChild(h('div', { class: 'fbk ' + (sb.length ? 'no' : 'si'), text: sb.length ? '❌ ' + (st.E.length - sb.length) + ' giuste su ' + st.E.length + ': in rosso quelle da correggere' : '✅ Tutte giuste' })); dx.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: 'Regola: un punto della curva si vede solo se sta sulla parte in vista di tutti e due i solidi. La curva passa da vista a nascosta sul contorno di uno dei due.' })); }
  dx.appendChild(h('div', { style: 'margin:8px 0' }, [h('button', { class: 'eb', text: 'Altra vista', onclick: nuova }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Giuste ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
 }
 nuova();
}

/* ================= due cilindri ================= */
/* verticale ⌀D, orizzontale ⌀d passante, assi perpendicolari distanti e */
function curveCil(D, d, e) { // numero di curve chiuse separate
 var R = D / 2, r = d / 2; if (e >= R + r - 1e-9) return { n: 0, t: 'non si toccano' };
 if (e < 1e-9 && Math.abs(R - r) < 1e-9) return { n: 2, t: 'due ellissi che si incrociano', piane: true };
 if (Math.abs(e - Math.abs(R - r)) < 1e-9) return { n: 1, t: 'una curva sola che si incrocia in un punto (cilindri tangenti)' };
 return e < Math.abs(R - r) ? { n: 2, t: 'due curve separate, non piane' } : { n: 1, t: 'una curva sola, non piana (il cilindro morde solo in parte)' };
}
/* quanto la curva rientra oltre la generatrice di contorno del cilindro grande (assi incidenti) */
function freccia(D, d) { var a = Math.max(D, d) / 2, b = Math.min(D, d) / 2; return a - Math.sqrt(a * a - b * b); }
/* rappresentazione semplificata della slide 31 (assi incidenti, d ≤ D) */
var SEMPL = ['un segmento dritto', 'un arco di raggio D/2', 'la curva vera, punto per punto', 'due segmenti incrociati'];
function semplice(D, d) { return Math.abs(D - d) < 1e-9 ? 3 : d <= D / 5 + 1e-9 ? 0 : d <= D / 2 + 1e-9 ? 1 : 2; }
function figuraCil(D, d, tipo) { // vista di fronte ridotta: tipo giusta | rovescia | dritta | vu
 var R = D / 2, r = d / 2, L = R + 22, H = R + 14, o = [0, 0], s = '', f = freccia(D, d), P = []; function l(a, b, c, e, t) { s += F.linea([a, b], [c, e], t || 'v', o); }
 [-1, 1].forEach(function (k) { var q = []; for (var i = -40; i <= 40; i++) { var z = r * i / 40, x = Math.sqrt(R * R - r * r + z * z); if (tipo === 'rovescia') x = 2 * R - x; if (tipo === 'dritta') x = R; if (tipo === 'vu') x = R - 1.8 * Math.max(f, 3) * (1 - Math.abs(i) / 40); q.push([k * x, z]); } s += F.curva({ p: q, tipo: 'v' }, o); P.push(q); l(k * R, r, k * R, H); l(k * R, -r, k * R, -H); l(k * R, r, k * L, r); l(k * R, -r, k * L, -r); l(k * L, -r, k * L, r); });
 l(-R, H, R, H); l(-R, -H, R, -H); l(-L - 4, 0, L + 4, 0, 'a'); l(0, -H - 4, 0, H + 4, 'a'); return F.svg(s, [-L - 4, -H - 4, L + 4, H + 4], 2, 'style="display:block;width:100%"');
}
function genCil(tipo, st) {
 var D, d, e, o;
 if (tipo === 'quante') { do { D = U.rnd(6, 12) * 5; d = Math.random() < 0.25 ? D : U.rnd(2, 12) * 5; e = Math.random() < 0.4 ? 0 : U.rnd(1, 9) * 2.5; } while (e >= (D + d) / 2 - 2); st.D = D; st.d = d; st.e = e; var q = curveCil(D, d, e), T4 = ['due curve separate, non piane', 'una curva sola, non piana (il cilindro morde solo in parte)', 'due ellissi che si incrociano', 'una curva sola che si incrocia in un punto (cilindri tangenti)']; o = U.mescola(T4);
  return { tool: 'cquante', testo: 'Cilindro verticale ⌀' + D + ', cilindro orizzontale passante ⌀' + d + ', assi perpendicolari distanti ' + N.fmt(e, 3) + ' mm. Che intersezione viene?', opz: o, ok: o.indexOf(q.t), sol: 'Raggi ' + N.fmt(D / 2, 4) + ' e ' + N.fmt(d / 2, 4) + ', distanza tra gli assi ' + N.fmt(e, 3) + ', differenza dei raggi ' + N.fmt(Math.abs(D - d) / 2, 4) + '. Distanza minore della differenza: il più piccolo entra ed esce, due curve. Uguale: tangenti. Maggiore: una curva sola. Raggi uguali e assi incidenti: due ellissi.' }; }
 if (tipo === 'freccia') { do { D = U.rnd(4, 12) * 10; d = U.rnd(2, 11) * 5; } while (d >= D || freccia(D, d) < 0.5); st.D = Math.min(D, 60); st.d = Math.min(d, 60); st.e = 0; if (D <= 60) { st.D = D; st.d = d; } return { tool: 'cfreccia', testo: 'Cilindro verticale ⌀' + D + ' e orizzontale ⌀' + d + ', assi perpendicolari e incidenti. Di quanto la curva, a metà altezza, rientra rispetto al contorno del cilindro verticale?', forma: 'num', atteso: freccia(D, d), tol: 0.02, unita: 'mm', misure: [D, d], sol: 'Nel piano dell\'asse orizzontale la generatrice più vicina a chi guarda sta a y = ' + N.fmt(d / 2, 4) + '. Sul cerchio verticale x = √(' + N.fmt(D / 2, 4) + '² − ' + N.fmt(d / 2, 4) + '²) = ' + N.fmt(D / 2 - freccia(D, d), 4) + ' mm, quindi rientra di ' + N.fmt(D / 2, 4) + ' − ' + N.fmt(D / 2 - freccia(D, d), 4) + ' = ' + N.fmt(freccia(D, d), 3) + ' mm.' }; }
 if (tipo === 'semplice') { var z = U.pick([0, 1, 2, 3]); do { D = U.rnd(4, 20) * 5; d = z === 3 ? D : U.rnd(1, 19) * 5; } while (d > D || semplice(D, d) !== z); o = U.mescola(SEMPL); return { tool: 'csemplice', testo: 'Assi perpendicolari e incidenti, D = ' + D + ' mm, d = ' + d + ' mm. Che cosa si disegna al posto della curva, secondo la slide 31?', opz: o, ok: o.indexOf(SEMPL[z]), misure: [D, d], sol: 'd/D = ' + N.fmt(d / D, 3) + '. Fino a 1/5: segmento dritto. Da 1/5 a 1/2: arco di raggio D/2. Oltre 1/2: curva vera. Diametri uguali: due segmenti incrociati, che è anche il risultato esatto.' }; }
}
function toolCilindri(el, opts) {
 T.stile(); var st = U.nuovoStato(); st.D = 50; st.d = 30; st.e = 0; var fo = h('div', { class: 'carta' }), cv = h('canvas', { class: 'tred', style: 'margin-top:8px' }), tre = null, esito = U.esitoFn('b3', st, opts), rit = null;
 function mu(k) { return function (v) { st[k] = v; if (!rit) rit = setTimeout(function () { rit = null; upd(); }, 30); }; }
 var c = [U.cursore('⌀ verticale D', 30, 60, 5, 50, 'mm', mu('D')), U.cursore('⌀ orizzontale d', 10, 60, 5, 30, 'mm', mu('d')), U.cursore('Distanza tra gli assi', 0, 40, 2.5, 0, 'mm', mu('e'))];
 var D = U.struttura(el, 'Due cilindri perpendicolari', [fo].concat(c, [cv]), [['quante', 'Che intersezione viene?'], ['freccia', 'Quanto rientra?'], ['semplice', 'Disegno semplificato'], ['disegno', 'Qual è il disegno giusto?']], nuova, 'La curva'); D.root.classList.add('dis');
 function nuova(t) { if (t === 'disegno') { var a, b; do { a = U.rnd(6, 12) * 5; b = U.rnd(4, 11) * 5; } while (b > a - 5 || b < a * 0.55); st.D = a; st.d = b; st.e = 0; var o = U.mescola(['giusta', 'rovescia', 'dritta', 'vu']); st.ex = { tool: 'cdisegno', fig: o, ok: o.indexOf('giusta') }; } else st.ex = genCil(t, st); st.ex.tipo = t; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; upd(); }
 function upd() {
  var cop = !!st.ex && !st.esito, H = 80, W = Math.max(90, st.D + 40), prof = Math.max(st.D / 2, st.e + st.d / 2), yy = prof, sol = S.unione(S.cilindro([W / 2, yy, 0], [0, 0, 1], st.D / 2, H), S.cilindro([0, yy - st.e, H / 2], [1, 0, 0], st.d / 2, W)), dim = [W, yy + st.D / 2 > yy - st.e + st.d / 2 ? yy + st.D / 2 : yy - st.e + st.d / 2, H], pos = F.posti(dim), s = '';
  c[0].set(st.D); c[1].set(st.d); c[2].set(st.e); c.forEach(function (x) { x.input.disabled = cop; });
  VISTE.forEach(function (v) { var R = S.vista(sol, v); if (cop) R = { linee: [], archi: R.archi, curve: [], assi: R.assi }; s += F.vista(R, pos[v]); });
  fo.innerHTML = F.svg(s, [-4, pos.B[1] - 4, pos.C[0] + 4, H + 4], 4); if (cop) cv.style.visibility = 'hidden'; else { cv.style.visibility = ''; if (!tre) tre = F.gira3D(cv, sol, { az: 0.5, el: 0.4 }); else tre.solido(sol); }
  var q = curveCil(st.D, st.d, st.e), inc = st.e === 0; D.dati.className = cop ? 'veil' : ''; D.kv.innerHTML = U.kvHtml([['Intersezione', q.t], ['Rientro a metà', inc ? N.fmt(freccia(st.D, st.d), 3) + ' mm' + (st.d > st.D ? ' (nel cilindro orizzontale)' : '') : '–'], ['Metodo delle sfere', inc ? 'sì, gli assi si incontrano' : 'no, gli assi sono sghembi'], ['Semplificata', inc && st.d <= st.D ? SEMPL[semplice(st.D, st.d)] : '–']]);
  D.extra.innerHTML = ''; D.extra.appendChild(h('div', { class: 'nt', text: 'La curva piega sempre verso l\'asse del cilindro più grande. Prova a portare d da 10 fino a 60.' }));
  if (st.ex && st.ex.fig) {
   D.qbox.innerHTML = ''; D.qbox.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px', text: 'Cilindro verticale ⌀' + st.D + ', orizzontale ⌀' + st.d + ', assi incidenti. Quale vista di fronte è giusta?' })); var gr = h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:8px' });
   st.ex.fig.forEach(function (t, i) { var col = st.esito ? (i === st.ex.ok ? 'var(--ok)' : i === st.scelta ? 'var(--rv)' : 'transparent') : 'transparent'; gr.appendChild(h('button', { class: 'carta', 'aria-label': 'disegno ' + (i + 1), style: 'padding:0;border:3px solid ' + col + ';cursor:pointer;background:#f6f4ec;border-radius:10px', html: figuraCil(st.D, st.d, t), onclick: function () { if (st.esito) return; st.scelta = i; st.esito = { ok: i === st.ex.ok }; esito(st.esito.ok); upd(); } })); });
   D.qbox.appendChild(gr); if (st.esito) { D.qbox.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto' : '❌ Non è giusto' })); D.qbox.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: 'La generatrice del cilindro piccolo più vicina a chi guarda incontra quello grande più vicino al suo asse: la curva rientra, con tangente verticale a metà, quindi senza spigolo.' })); }
  } else U.pannelloDomanda(D.qbox, st, st.ex, esito, upd);
  U.piedeDomanda(D.qbox, st, nuova, function () { st.ex = null; st.esito = null; upd(); });
 }
 upd();
}

/* ================= un punto con i numeri ================= */
/* cono retto (raggio rb, altezza H) e cilindro orizzontale (raggio r) con asse a quota zc, incidente con quello del cono */
function puntoPiano(rb, H, r, zc, k) { var R = rb * (1 - k / H), w2 = r * r - (k - zc) * (k - zc); return { R: R, w: Math.sqrt(w2), x: R * R - w2 >= 0 ? Math.sqrt(R * R - w2) : null }; }
function sferaMin(rb, H, r, zc) { var c = rb * (1 - zc / H) * H / Math.hypot(H, rb); return { cono: c, cil: r, min: Math.max(c, r) }; }
function matitaMax(l, zb, H) { return zb + H * (1 - Math.sqrt(3) / 2); }
function genNum(tipo, st) {
 var rb, H, r, zc, k, p;
 if (tipo === 'matita') { var l = U.rnd(3, 8) * 5, zb = U.rnd(2, 8) * 5; H = U.rnd(8, 20) * 5; st.fig = { matita: true, l: l, zb: zb, H: H }; return { tool: 'nmatita', testo: 'Prisma esagonale di lato ' + l + ' mm. Cono di raggio ' + l + ' mm, base a quota ' + zb + ' mm, altezza ' + H + ' mm. A che quota sta il punto più alto delle curve sulle facce?', forma: 'num', atteso: matitaMax(l, zb, H), tol: 0.005, unita: 'mm', sol: 'Serve il cerchio del cono tangente ai lati: raggio = apotema = ' + l + '·√3/2 = ' + N.fmt(l * Math.sqrt(3) / 2, 4) + ' mm. Sul cono il raggio scende da ' + l + ' a 0 in ' + H + ' mm, quindi z = ' + zb + ' + ' + H + '·(1 − √3/2) = ' + N.fmt(matitaMax(l, zb, H), 4) + ' mm.' }; }
 do { rb = U.rnd(5, 10) * 5; H = U.rnd(12, 20) * 5; r = U.rnd(4, 9) * 2.5; zc = U.rnd(4, 9) * 5; k = zc + U.rnd(-4, 4) * 2.5; p = puntoPiano(rb, H, r, zc, Math.min(k, zc + r)); } while (zc - r < 2 || zc + r > H * 0.75 || Math.abs(k - zc) >= r || k === zc || p.x === null || p.x < 3 || (tipo === 'sfera' && Math.abs(sferaMin(rb, H, r, zc).cono - r) < 1.5)); st.fig = { rb: rb, H: H, r: r, zc: zc, k: tipo === 'sfera' ? null : k };
 var d = 'Cono con base ⌀' + 2 * rb + ' e altezza ' + H + ' mm; cilindro orizzontale ⌀' + N.fmt(2 * r, 4) + ' con asse a ' + zc + ' mm dalla base, incidente con quello del cono. ';
 if (tipo === 'sfera') { var s = sferaMin(rb, H, r, zc); return { tool: 'nsfera', testo: d + 'Qual è il raggio della più piccola sfera ausiliaria utile?', forma: 'num', atteso: s.min, tol: 0.01, unita: 'mm', sol: 'La sfera deve toccare tutti e due i solidi. Tangente al cilindro: raggio ' + N.fmt(r, 4) + '. Tangente al cono: distanza del centro dalla generatrice = ' + N.fmt(rb * (1 - zc / H), 4) + '·' + H + '/√(' + H + '² + ' + rb + '²) = ' + N.fmt(s.cono, 4) + '. Vale la maggiore: ' + N.fmt(s.min, 4) + ' mm.' }; }
 return { tool: 'npiano', testo: d + 'Piano ausiliario orizzontale a quota ' + N.fmt(k, 4) + ' mm. A che distanza dall\'asse del cono, misurata nella vista di fronte, stanno i punti della curva?', forma: 'num', atteso: p.x, tol: 0.01, unita: 'mm', sol: 'Sezione del cono: cerchio di raggio ' + rb + '·(1 − ' + N.fmt(k, 4) + '/' + H + ') = ' + N.fmt(p.R, 4) + '. Sezione del cilindro: striscia di semilarghezza √(' + N.fmt(r, 4) + '² − ' + N.fmt(Math.abs(k - zc), 4) + '²) = ' + N.fmt(p.w, 4) + '. Si incrociano a x = √(' + N.fmt(p.R, 4) + '² − ' + N.fmt(p.w, 4) + '²) = ' + N.fmt(p.x, 4) + ' mm.' };
}
function toolNumeri(el, opts) {
 T.stile(); var st = U.nuovoStato(), fo = h('div', { class: 'carta' }), esito = U.esitoFn('b3', st, opts); st.fig = { rb: 40, H: 80, r: 15, zc: 30, k: 35 };
 var D = U.struttura(el, 'Un punto con i numeri', [fo, h('div', { class: 'nt', text: 'Disegnare in scala e fare il conto sono due controlli della stessa cosa: se non tornano, c\'è un errore in uno dei due.' })], [['piano', 'Punto con il piano'], ['sfera', 'Sfera più piccola'], ['matita', 'Matita: punto più alto']], nuova, 'Dati'); D.root.classList.add('dis');
 function nuova(t) { st.ex = genNum(t, st); st.ex.tipo = t; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; upd(); }
 function upd() {
  var f = st.fig, s = '', o = [0, 0], cop = st.ex && !st.esito, box, kv; function l(a, b, c, d, t, col, q) { s += F.linea([a, b], [c, d], t || 'v', q || o, col); }
  if (f.matita) { var a = f.l * Math.sqrt(3) / 2, top = f.zb + f.H, y0 = -f.l - 22, zm = matitaMax(f.l, f.zb, f.H), v = [[-f.l, -f.l / 2], [-f.l / 2, f.l / 2], [f.l / 2, f.l]]; [-f.l, -f.l / 2, f.l / 2, f.l].forEach(function (x) { l(x, 0, x, f.zb); }); l(-f.l, 0, f.l, 0); if (!cop) v.forEach(function (I) { var p = [], xm = (I[0] + I[1]) / 2, k = Math.abs(I[1] - I[0]) / f.l; for (var i = 0; i <= 40; i++) { var x = I[0] + (I[1] - I[0]) * i / 40, t = (x - xm) / k; p.push([x, f.zb + f.H * (1 - Math.hypot(a, t) / f.l)]); } s += F.curva({ p: p, tipo: 'v' }, o); }); l(-f.l * (1 - 0.0), f.zb, 0, top, cop ? 'f' : 'f'); l(f.l, f.zb, 0, top, 'f'); l(0, -4, 0, top + 4, 'a'); if (!cop) l(-f.l - 6, zm, f.l + 6, zm, 'a', BLU);
   var E = []; for (var i = 0; i < 6; i++) E.push([f.l * Math.cos(i * PI / 3), f.l * Math.sin(i * PI / 3)]); E.forEach(function (p, i) { var q = E[(i + 1) % 6]; l(p[0], p[1], q[0], q[1], 'v', null, [0, y0]); }); if (!cop) s += F.arco({ c: [0, 0], r: a, tipo: 'f', intero: true }, [0, y0], BLU); box = [-f.l - 6, y0 - f.l, f.l + 6, top + 4]; kv = [['Lato dell\'esagono', f.l + ' mm'], ['Cono', 'base a quota ' + f.zb + ', alto ' + f.H + ' mm']]; }
  else { var L = f.rb + 12, yb = -f.rb - 14, sm = sferaMin(f.rb, f.H, f.r, f.zc); l(-f.rb, 0, f.rb, 0); l(-f.rb, 0, 0, f.H); l(f.rb, 0, 0, f.H); [-1, 1].forEach(function (k) { l(-L, f.zc + k * f.r, L, f.zc + k * f.r, 'f'); }); l(-L, f.zc - f.r, -L, f.zc + f.r, 'f'); l(L, f.zc - f.r, L, f.zc + f.r, 'f'); l(-L - 4, f.zc, L + 4, f.zc, 'a'); l(0, -4, 0, f.H + 4, 'a');
   s += F.arco({ c: [0, 0], r: f.rb, tipo: 'v', intero: true }, [0, yb]); if (f.k === null) { if (!cop) { s += F.arco({ c: [0, f.zc], r: sm.min, tipo: 'f', intero: true }, o, BLU); s += F.arco({ c: [0, f.zc], r: Math.min(sm.cono, sm.cil), tipo: 'n', intero: true }, o, ARANCIO); } }
   else { var P = puntoPiano(f.rb, f.H, f.r, f.zc, f.k); l(-L, f.k, L, f.k, 'a', BLU); if (!cop) { s += F.arco({ c: [0, 0], r: P.R, tipo: 'f', intero: true }, [0, yb], BLU); [-1, 1].forEach(function (k) { l(-L, k * P.w, L, k * P.w, 'f', BLU, [0, yb]); if (P.x !== null) { s += '<circle cx="' + k * P.x + '" cy="' + (-f.k) + '" r="1.2" fill="' + VERDE + '"/>'; [-1, 1].forEach(function (j) { s += '<circle cx="' + k * P.x + '" cy="' + (-yb - j * P.w) + '" r="1.2" fill="' + VERDE + '"/>'; }); } }); } }
   box = [-L - 4, yb - f.rb, L + 4, f.H + 4]; kv = [['Cono', '⌀' + 2 * f.rb + ' × ' + f.H + ' mm'], ['Cilindro', '⌀' + N.fmt(2 * f.r, 4) + ', asse a ' + f.zc + ' mm']]; if (f.k !== null) kv.push(['Piano', 'z = ' + N.fmt(f.k, 4) + ' mm']); }
  fo.innerHTML = F.svg(s, box, 4); D.kv.innerHTML = U.kvHtml(kv); U.pannelloDomanda(D.qbox, st, st.ex, esito, upd); U.piedeDomanda(D.qbox, st, nuova, function () { st.ex = null; st.esito = null; upd(); });
 }
 upd();
}

/* ================= tavole a mano ================= */
/* date = viste stampate sul testo, fare = viste da disegnare */
var TAVOLE = [
 { c: 'cilindri', voce: 'P1.1', date: ['B', 'C'], fare: ['A'] }, { c: 'conopiccolo', voce: 'P1.2', date: ['C'], fare: ['A', 'B'] }, { c: 'conocil', voce: 'P1.3', date: ['C'], fare: ['A', 'B'] }, { c: 'prismacil', voce: 'P1.4', date: ['A'], fare: ['B', 'C'] },
 { c: 'matita', voce: 'P1.5', date: ['B'], fare: ['A', 'C'] }, { c: 'raccordo', voce: 'P1.6', date: ['B', 'C'], fare: ['A'] }, { c: 'semicono', voce: 'P1.7', date: [], fare: ['C'] },
 { c: 'piramide', voce: 'ex-2025-2', date: ['A'], fare: ['B', 'C'] }, { c: 'sfera', voce: 'ex-2023-1', date: [], fare: ['A', 'C'] }
];
function foglioTav(t, sol) { var c = C.trova(t.c), pos = F.posti(c.dim), s = '', b = [0, pos.B[1], pos.C[0], c.dim[2]]; VISTE.forEach(function (v) { var f = F.campo(c.dim, v, pos[v]); if (sol) s += F.vista(C.vista(c, v), pos[v]); else if (t.date.indexOf(v) >= 0) s += F.vista(iniziale(c, v, false), pos[v]); else if (t.fare.indexOf(v) >= 0) s += '<text x="' + f[0] + '" y="' + (-f[3] - 2.5) + '" font-size="3.6" font-family="system-ui,sans-serif" fill="#5a6480">disegna qui</text>' + F.linea([f[0], f[1]], [f[2], f[1]], 'f', [0, 0], '#c3c8d4'); }); return { svg: s, box: b }; }
function consegna(t) { var c = C.trova(t.c), n = function (v) { return S.VISTE[v].nome; }, e = function (a) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : a[0]; }; return c.dati + ' ' + (t.date.length ? 'Date: ' + e(t.date.map(n)) + '. ' : '') + 'Disegna ' + e(t.fare.map(function (v) { return 'la ' + n(v); })) + ' in scala 1:1, con le linee nascoste e le linee di costruzione.'; }
function stampa(t) {
 var c = C.trova(t.c), A = foglioTav(t, false), B = foglioTav(t, true), m = 4, W = A.box[2] - A.box[0] + 2 * m, H = A.box[3] - A.box[1] + 2 * m, vert = H > 160, mm = 'style="width:' + W + 'mm;height:' + H + 'mm"', win = g.open('', '_blank'); if (!win) return false;
 win.document.write('<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>Tavola – ' + U.esc(c.nome) + '</title><style>@page{size:A4 ' + (vert ? 'portrait' : 'landscape') + ';margin:7mm}body{font:3.8mm/1.35 system-ui,sans-serif;color:#111;margin:0}section{break-after:page}section:last-child{break-after:auto}h1{font-size:5mm;margin:0 0 1mm}p{margin:0 0 3mm}svg{display:block;overflow:visible}@media print{button{display:none}}</style></head><body><button onclick="print()">Stampa</button><section><h1>' + U.esc(c.nome) + ' – scala 1:1</h1><p>' + U.esc(consegna(t)) + ' Stampa al 100 %, senza adattare alla pagina.</p>' + F.svg(A.svg, A.box, m, mm) + '</section><section><h1>Soluzione – ' + U.esc(c.nome) + '</h1><p>Controlla: punti notevoli segnati, curva raccordata senza spigoli dove non ce ne sono, tratti nascosti a tratti, assi, linee di costruzione fini.</p>' + F.svg(B.svg, B.box, m, mm) + '</section></body></html>'); win.document.close(); return true;
}
function toolTavole(el) {
 T.stile(); var st = { t: TAVOLE[0], sol: false }, fo = h('div', { class: 'carta' }), dx = h('div', {});
 var sel = U.selettore(TAVOLE.map(function (t) { return [t.c, C.trova(t.c).nome]; }), st.t.c, function (v) { st.t = TAVOLE.filter(function (t) { return t.c === v; })[0]; st.sol = false; upd(); });
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Tavola a mano' }), h('div', { class: 'riga' }, [h('label', { text: 'Tavola' }), sel]), fo]), h('div', { class: 'pan' }, [dx])])]));
 function upd(err) {
  var A = foglioTav(st.t, st.sol), c = C.trova(st.t.c); fo.innerHTML = F.svg(A.svg, A.box, 8); dx.innerHTML = ''; dx.appendChild(h('h3', { text: 'Consegna' })); dx.appendChild(h('div', { style: 'line-height:1.5', text: consegna(st.t) })); dx.appendChild(h('div', { class: 'nt', text: 'Fonte: ' + c.fonte + '.' }));
  dx.appendChild(h('div', { style: 'margin-top:10px' }, [h('button', { class: 'eb prim', text: '🖨 Stampa in scala 1:1', onclick: function () { if (!stampa(st.t)) upd(true); } }), h('button', { class: 'eb', text: st.sol ? 'Nascondi la soluzione' : 'Mostra la soluzione', onclick: function () { st.sol = !st.sol; upd(); } })])); if (err) dx.appendChild(h('div', { class: 'err', text: 'Il browser ha bloccato la finestra di stampa: consenti le finestre popup per questo sito.' }));
  if (st.sol) { dx.appendChild(h('h3', { style: 'margin-top:12px', text: 'Punti notevoli da controllare col righello' })); dx.appendChild(h('ul', { class: 'com' }, c.notevoli.map(function (x) { var P = c.metodi[x[0]].punti(x[1])[0]; return h('li', { text: x[2] + ': altezza ' + n1(P[2]) + ' mm dalla base, ' + n1(P[0]) + ' mm da sinistra, ' + n1(P[1]) + ' mm dal davanti' }); }))); }
  dx.appendChild(h('div', { class: 'nt', text: 'Il foglio stampato ha la soluzione sulla seconda pagina. Il sito non può giudicare un disegno a matita: confrontalo con la soluzione sovrapponendo i fogli.' }));
 }
 upd();
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'passo', title: 'Compenetrazioni passo passo', units: ['d3-8', 'd3-2', 'd3-5'] },
 { id: 'curva', title: 'Disegna tu la curva', units: ['d3-8', 'd3-4', 'd3-2'], largo: true, desc: 'La stessa curva sul Tavolo da disegno: trovi i punti, la tracci e il sito ti dice di quanti millimetri sbagli' },
 { id: 'nascosto', title: 'In vista o nascosta?', units: ['d3-4', 'd3-1'] },
 { id: 'cilindri', title: 'Due cilindri: che curva viene?', units: ['d3-4', 'd3-7'] },
 { id: 'numeri', title: 'Un punto con i numeri', units: ['d3-8', 'd3-3', 'd3-5'] },
 { id: 'tavole', title: 'Tavole a mano 1:1', units: ['d3-8'] },
 { id: 'cquante', title: 'Quante curve', units: ['d3-4'], nascosto: true }, { id: 'cfreccia', title: 'Rientro della curva', units: ['d3-4'], nascosto: true }, { id: 'csemplice', title: 'Disegno semplificato', units: ['d3-7'], nascosto: true }, { id: 'cdisegno', title: 'Disegno giusto', units: ['d3-4'], nascosto: true },
 { id: 'npiano', title: 'Punto con il piano', units: ['d3-8'], nascosto: true }, { id: 'nsfera', title: 'Sfera limite', units: ['d3-5'], nascosto: true }, { id: 'nmatita', title: 'Matita', units: ['d3-3'], nascosto: true }
];
var FN = { passo: toolPasso, curva: toolCurva, nascosto: toolNascosto, cilindri: toolCilindri, numeri: toolNumeri, tavole: toolTavole };
g.AtlasDisB3 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (FN[opts.tool] || toolPasso)(a, opts); g.DisBanco.sistema(a); },
 _core: { perTavolo: perTavolo, parti: parti, iniziale: iniziale, combacia: combacia, proposte: proposte, elementi: elementi, gruppi: gruppi, misti: misti, curveCil: curveCil, freccia: freccia, semplice: semplice, SEMPL: SEMPL, genCil: genCil, puntoPiano: puntoPiano, sferaMin: sferaMin, matitaMax: matitaMax, genNum: genNum, TAVOLE: TAVOLE, consegna: consegna, foglioTav: foglioTav }
};
if (typeof module !== 'undefined') module.exports = g.AtlasDisB3;
})(typeof window !== 'undefined' ? window : globalThis);
