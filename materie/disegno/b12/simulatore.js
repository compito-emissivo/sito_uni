/* Disegno tecnico · Blocco 12: SIMULATORE DEL PRIMO PARZIALE (window.AtlasDisB12).
 *  sim    – prova intera: testo, timer, controlli dopo la consegna, soluzione e autovalutazione; anche le tre prove vere
 *  un allenamento per ogni tipo di esercizio
 * Si disegna su carta: il sito controlla solo i numeri letti sul disegno, il resto lo giudica chi disegna con la griglia.
 * Stato in localStorage: si può ricaricare la pagina senza perdere la prova. Esercizi in prove.js; prove in tests/simulatore_disegno_b12_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var F = g.DisFoglio || req('../core/foglio.js'), T = g.DisTavolo || req('../core/tavolo.js'), D = g.DisInsiemi || req('../b11/insiemi.js'), M = g.DisProve || req('./prove.js'), U = g.FisUI || req('../../fisica/core/ui.js');
var h = U.h, KSIM = 'sito_uni_dis_b12_sim', KSTO = 'sito_uni_dis_b12_storico', DUR = 240, BLOCCHI = { assonometria: ['b4'], geometria: ['b3', 'b2'], complessivo: ['b11', 'b10'], particolare: ['b11', 'b7', 'b9'], sezione: ['b6'], iso: ['b13'] };
function leggi(k, d) { try { var v = JSON.parse(g.localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }
function scrivi(k, v) { try { g.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* spazio pieno o vietato */ } }
function seme() { return 1 + Math.floor(Math.random() * 1e6); }
function tempo(ms) { var s = Math.max(0, Math.floor(ms / 1000)), o = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return o + ':' + (m < 10 ? '0' : '') + m + ':' + (s % 60 < 10 ? '0' : '') + s % 60; }
function num(x) { return String(x).replace('.', ','); }
function dis() { return g.SITO && g.SITO.byMateria && g.SITO.byMateria.disegno; }
/* voce di una prova vera: testo, risposta e blocco in cui sta */
function vera(id) { var m = dis(), o = null; if (m) m.blocchi.forEach(function (b) { if (b.testi[id]) o = { t: b.testi[id].t, r: b.risposte[id], b: b.id }; }); return o || { t: 'Apri il PDF della prova.', r: '', b: '' }; }
function carta(L) { return h('div', { class: 'carta', style: 'display:flex;flex-wrap:wrap;gap:6px;margin:8px 0', html: L.map(function (f) { return '<div style="flex:1 1 260px;min-width:0;padding:6px"><div style="color:#1b2233;font-size:13px">' + U.esc(f[0]) + '</div>' + f[1].replace('<svg ', '<svg style="display:block;width:100%;max-height:440px" ') + '</div>'; }).join('') }); }
/* esploso da girare; il pezzo da disegnare è colorato, gli altri grigi */
function scena(sc) { var I = D.trova(sc.gruppo), dove = {}; I.pezzi.forEach(function (p) { dove[p.id] = p.id === I.base ? 0 : 1; }); var gr = {}; if (sc.evidenzia) I.pezzi.forEach(function (p) { gr[p.id] = p.id === sc.evidenzia ? [240, 176, 84] : [150, 158, 176]; }); return g.AtlasDisB11._core.scena(I, dove, gr); }
function esploso(sc) { var cv = h('canvas', { class: 'tred', style: 'height:420px' }), I = D.trova(sc.gruppo), COL = [[126, 160, 235], [240, 176, 84], [122, 200, 140], [226, 122, 122], [180, 142, 230], [96, 200, 210], [214, 206, 110]], leg = sc.evidenzia ? null : h('div', { class: 'leg2' }, I.pezzi.map(function (p, i) { return h('span', {}, [h('i', { style: 'height:10px;background:rgb(' + COL[i % 7].join() + ')' }), p.nome + (p.q > 1 ? ' × ' + p.q : '') + (p.sigla ? ' (' + p.sigla + ')' : '')]); })); setTimeout(function () { if (cv.isConnected) F.gira3D(cv, scena(sc), { az: -0.55, el: 0.35 }).disegna(); }, 30); return h('div', {}, [cv, h('div', { class: 'nt', text: 'Trascina per girare.' }), leg].filter(Boolean)); }
function testo(e) { return h('div', { style: 'white-space:pre-line;line-height:1.5', text: e.testo }); }
function mostraDato(e) { return h('div', {}, [testo(e), e.scena ? esploso(e.scena) : null, e.dato.length ? carta(e.dato) : null].filter(Boolean)); }

/* controlli: r = risposte salvate, chiuso = già verificati */
function controlli(e, r, chiuso, cambia) {
 return h('div', {}, e.controlli.map(function (c, i) {
  var ok = chiuso && M.giusto(c, r[i]), segno = chiuso ? (ok ? '✅ ' : '❌ ') : '', riga = h('div', { style: 'margin:10px 0' }, [h('div', { style: 'margin-bottom:4px', text: segno + c.d })]);
  if (c.fig) riga.appendChild(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px' }, c.fig.map(function (f, k) { return h('button', { class: 'carta', 'aria-label': 'disegno ' + (k + 1), style: 'padding:0;font:inherit;text-align:left;cursor:pointer;border:3px solid ' + (chiuso ? (k === c.ok ? 'var(--ok)' : +r[i] === k ? 'var(--rv)' : 'transparent') : r[i] === k ? 'var(--ac)' : 'transparent'), html: f.replace('<svg ', '<svg style="display:block;width:100%;max-height:220px" ') + (chiuso ? '<div style="color:#1b2233;font-size:13px;padding:0 8px 8px">' + U.esc(c.per[k]) + '</div>' : ''), onclick: function () { if (!chiuso) { r[i] = k; cambia(true); } } }); })));
  else if (c.o) c.o.forEach(function (x, k) { riga.appendChild(h('button', { class: 'eb' + (r[i] === k ? ' on' : ''), style: chiuso ? (k === c.ok ? 'border-color:var(--ok)' : r[i] === k ? 'border-color:var(--rv)' : '') : '', text: x, onclick: function () { if (!chiuso) { r[i] = k; cambia(true); } } })); });
  else { var f = h('input', { type: 'text', inputmode: 'decimal', style: 'width:100px', 'aria-label': c.d }); f.value = r[i] || ''; if (chiuso) f.disabled = true; f.addEventListener('input', function () { r[i] = f.value; cambia(false); }); riga.appendChild(h('span', {}, [f, h('span', { class: 'nt', text: ' ' + c.u + (chiuso ? '  risposta: ' + num(c.v) + ' ' + c.u + (c.tol >= 1 ? ' (tolleranza ± ' + num(c.tol) + ')' : '') : '') })])); }
  return riga;
 }));
}
function griglia(voci, s, cambia) { return h('div', {}, [h('div', { class: 'nt', text: 'Segna solo ciò che nel tuo disegno c\'è davvero.' })].concat(voci.map(function (v, i) { var c = h('input', { type: 'checkbox' }); c.checked = !!s[i]; c.addEventListener('change', function () { s[i] = c.checked; cambia(); }); return h('label', { style: 'display:flex;gap:8px;align-items:flex-start;margin:6px 0;cursor:pointer;min-width:0' }, [c, h('span', { text: v })]); }))); }
function conta(e, r, s) { return { c: e.controlli.filter(function (c, i) { return M.giusto(c, r[i]); }).length, ct: e.controlli.length, g: e.griglia.filter(function (_, i) { return s[i]; }).length, gt: e.griglia.length }; }
/* esercizio riuscito: tutti i controlli giusti e almeno tre quarti della griglia */
function riuscito(q) { return q.c === q.ct && q.g >= 0.75 * q.gt; }
/* prove vere con una linguetta: il resto dell'esercizio vale, la cava no */
function avviso(e) { return e.extra ? h('div', { style: 'margin-top:8px;padding:8px 10px;border:1px solid var(--ac);border-radius:8px;line-height:1.5', text: 'Fuori dal parziale: la linguetta con le sue cave. Il resto dell\'esercizio vale. Se vuoi farla lo stesso, c\'è il Blocco 14.' }) : null; }
var GVERA = ['Ho risposto a tutto quello che chiede il testo', 'Viste, sezioni e linee seguono le norme', 'I collegamenti e i dettagli della traccia ci sono tutti', 'Il disegno è pulito: tipi di linea, assi, tratteggi'];

function stampa(titolo, L) { // L: [{ titolo, testo, dato, scena }]
 var w = g.open('', '_blank'); if (!w) return false; var html = L.map(function (e, i) { var im = ''; if (e.scena) { var cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;left:-3000px;top:0;width:900px;height:620px'; document.body.appendChild(cv); F.gira3D(cv, scena(e.scena), { az: -0.55, el: 0.35 }).disegna(); im = '<img src="' + sbianca(cv) + '" style="width:165mm">'; cv.remove(); }
  return '<section><h2>Esercizio ' + (i + 1) + '. ' + U.esc(e.titolo) + '</h2><p>' + U.esc(e.testo).replace(/\n/g, '<br>') + '</p>' + im + (e.dato || []).map(function (f) { return '<p class="e">' + U.esc(f[0]) + '</p>' + mm(f[1]); }).join('') + '</section>'; }).join('');
 function mm(s) { var b = /viewBox="([^"]+)"/.exec(s)[1].split(/[ ,]+/).map(Number), k = Math.min(1, 180 / b[2], 150 / b[3]); return s.replace('<svg ', '<svg style="width:' + b[2] * k + 'mm;height:' + b[3] * k + 'mm" ') + (k < 1 ? '<p class="e">Figura ridotta: usa le misure del testo.</p>' : ''); }
 w.document.write('<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>' + U.esc(titolo) + '</title><style>@page{size:A4;margin:12mm}body{font:4mm/1.4 system-ui,sans-serif;color:#111;margin:0}h1{font-size:6mm}h2{font-size:4.6mm;margin:4mm 0 1mm}section{break-inside:avoid}.e{color:#555;font-size:3.2mm;margin:1mm 0}svg{display:block}@media print{button{display:none}}</style></head><body><button onclick="print()">Stampa</button><h1>' + U.esc(titolo) + '</h1><p>Tempo: 4 ore. Stampa al 100 %.</p>' + html + '</body></html>'); w.document.close(); return true;
}
function sbianca(cv) { var o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height; var x = o.getContext('2d'); x.drawImage(cv, 0, 0); var d = x.getImageData(0, 0, o.width, o.height), p = d.data; for (var i = 0; i < p.length; i += 4) { if (p[i + 3] < 40) { p[i] = p[i + 1] = p[i + 2] = 255; } else if (p[i] > 225 && p[i + 1] > 225) { p[i] = p[i + 1] = p[i + 2] = 20; } else { p[i] = 255 - (255 - p[i]) * 0.6; p[i + 1] = 255 - (255 - p[i + 1]) * 0.6; p[i + 2] = 255 - (255 - p[i + 2]) * 0.6; } p[i + 3] = 255; } x.putImageData(d, 0, 0); return o.toDataURL('image/png'); }

/* ================= simulazione ================= */
function toolSim(el, opts) {
 T.stile(); var st = leggi(KSIM, null), box = h('div', { class: 'fis dis' }), or = null; el.appendChild(box);
 function salva() { scrivi(KSIM, st); }
 function eser() { return st.vera === undefined ? st.es.map(function (x) { return M.genera(x[0], x[1], x[2]); }) : M.VERE[st.vera].e.map(function (x) { var V = x[1].map(vera); return { tipo: x[0], titolo: M.NOMI[x[0]], testo: V.map(function (v) { return v.t; }).join('\n'), dato: [], controlli: [], soluzione: [], spiega: V.map(function (v) { return v.r; }).join('\n\n'), griglia: GVERA, blocco: V[0].b, extra: x[1].some(function (id) { return M.CON_LINGUETTA.indexOf(id) >= 0; }) }; }); }
 function nuova(p) { st = Object.assign(p, { t0: Date.now(), fase: 'testo', q: 0, r: {}, s: {} }); salva(); upd(); }
 function resta() { return DUR * 60000 - ((st.fine || Date.now()) - st.t0); }
 function orologio(n) { clearInterval(or); function agg() { if (!n.isConnected) { clearInterval(or); return; } var r = resta(); n.textContent = r >= 0 ? '⏱ ' + tempo(r) : '⏱ tempo scaduto da ' + tempo(-r); n.style.color = r < 0 ? 'var(--rv)' : r < 900000 ? 'var(--ac)' : ''; } agg(); or = setInterval(agg, 1000); }
 function upd(tieni) {
  clearInterval(or); var y = g.scrollY; box.innerHTML = ''; if (!st) { inizio(); return; } var E = eser(), tit = st.vera === undefined ? 'Prova generata, ' + M.PIANI[st.piano].n : 'Prova vera: ' + M.VERE[st.vera].n; ({ testo: faseTesto, controlli: faseControlli, voto: faseVoto })[st.fase](E, tit); if (tieni) g.scrollTo(0, y);
 }
 function inizio() {
  var sto = leggi(KSTO, []), a = h('div', { class: 'pan' }, [h('h3', { text: 'Prova nuova' }), h('div', { style: 'line-height:1.5;margin-bottom:8px', text: 'Come le prove in itinere vere: da quattro a cinque esercizi, su carta, con matita e squadre. Alla fine controlli i numeri del tuo disegno e lo confronti con la soluzione. Hai 4 ore. Le tabelle necessarie sono già nel testo, come nel parziale. Le linguette non ci sono.' }), h('button', { class: 'eb prim', text: 'Prova a caso', onclick: function () { nuova(M.componi(seme())); } })].concat(M.PIANI.map(function (p, i) { return h('button', { class: 'eb', text: p.n.charAt(0).toUpperCase() + p.n.slice(1) + ' (' + p.t.length + ' esercizi)', onclick: function () { nuova(M.componi(seme(), i)); } }); })));
  var b = h('div', { class: 'pan' }, [h('h3', { text: 'Prove vere' }), h('div', { style: 'line-height:1.5;margin-bottom:8px', text: 'Usa il PDF per le figure. Dopo la consegna compaiono le tracce di soluzione scritte per il sito: quelle ufficiali non ci sono. Nelle prime due qualche esercizio ha una linguetta, che nel tuo parziale non c\'è: lo trovi segnalato.' })].concat(M.VERE.map(function (v, i) { return h('button', { class: 'eb', text: v.n, onclick: function () { nuova({ vera: i }); } }); })));
  if (sto.length) { b.appendChild(h('h3', { text: 'Le tue prove', style: 'margin-top:14px' })); b.appendChild(h('ul', { class: 'com' }, sto.slice(-8).reverse().map(function (x) { return h('li', { text: x.d + ': ' + x.n + '. Esercizi riusciti ' + x.ok + ' su ' + x.t + ', in ' + x.m + ' minuti.' }); }))); }
  box.appendChild(h('div', { class: 'grid' }, [a, b]));
 }
 function testa(tit, dx) { return h('div', { class: 'pan', style: 'margin-bottom:10px' }, [h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center' }, [h('b', { text: tit })].concat(dx))]); }
 function schede(E) { return h('div', { style: 'margin-bottom:8px' }, E.map(function (e, i) { return h('button', { class: 'eb' + (i === st.q ? ' on' : ''), text: 'Es. ' + (i + 1), 'aria-label': 'Es. ' + (i + 1) + ', esercizio', onclick: function () { st.q = i; salva(); upd(true); } }); })); }
 function abbandona() { return h('button', { class: 'eb', text: 'Abbandona', onclick: function (ev) { var b = ev.currentTarget; if (b.dataset.si) { st = null; scrivi(KSIM, null); upd(); } else { b.dataset.si = '1'; b.textContent = 'Sicuro? Perdi questa prova'; } } }); }
 function faseTesto(E, tit) {
  var o = h('span', { style: 'font-size:20px;font-variant-numeric:tabular-nums' }), e = E[st.q]; box.appendChild(testa(tit, [o, h('button', { class: 'eb', text: 'Stampa il testo', onclick: function () { stampa(tit, E); } }), h('button', { class: 'eb prim', text: 'Ho finito di disegnare', onclick: function () { st.fine = Date.now(); st.fase = st.vera === undefined ? 'controlli' : 'voto'; st.q = 0; salva(); upd(); } }), abbandona()])); orologio(o);
  box.appendChild(h('div', { class: 'pan' }, [schede(E), h('h3', { text: 'Esercizio ' + (st.q + 1) + ' · ' + e.titolo }), mostraDato(e), avviso(e), st.vera !== undefined ? h('div', { class: 'nt', style: 'margin-top:8px', text: 'Figure nel file "' + M.VERE[st.vera].f + '".' }) : null].filter(Boolean)));
 }
 function faseControlli(E, tit) {
  box.appendChild(testa(tit, [h('span', { text: 'Rispondi guardando e misurando il tuo disegno, senza rifare i conti.' }), h('button', { class: 'eb prim', text: 'Consegna e vedi le soluzioni', onclick: function () { st.fase = 'voto'; salva(); upd(); g.scrollTo(0, 0); } }), h('button', { class: 'eb', text: 'Torna al testo', onclick: function () { st.t0 += Date.now() - st.fine; delete st.fine; st.fase = 'testo'; salva(); upd(); } })]));
  E.forEach(function (e, i) { var r = st.r[i] = st.r[i] || {}; box.appendChild(h('div', { class: 'pan', style: 'margin-bottom:10px' }, [h('h3', { text: 'Esercizio ' + (i + 1) + ' · ' + e.titolo }), controlli(e, r, false, function (rid) { salva(); if (rid) upd(true); })])); });
 }
 function faseVoto(E, tit) {
  var Q = E.map(function (e, i) { return conta(e, st.r[i] || {}, st.s[i] || {}); }), n = Q.filter(riuscito).length, min = Math.round((st.fine - st.t0) / 60000); function som(k) { return Q.reduce(function (a, q) { return a + q[k]; }, 0); }
  box.appendChild(testa(tit, [h('span', { text: 'Tempo: ' + min + ' minuti.' + (som('ct') ? ' Controlli giusti ' + som('c') + ' su ' + som('ct') + '.' : '') + ' Griglia ' + som('g') + ' su ' + som('gt') + '. Esercizi riusciti ' + n + ' su ' + E.length + '.' }), h('button', { class: 'eb prim', text: 'Salva ed esci', onclick: function () { var sto = leggi(KSTO, []), d = new Date(); sto.push({ d: d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(), n: tit, ok: n, t: E.length, m: min }); scrivi(KSTO, sto.slice(-30)); if (opts.onResult) E.forEach(function (e, i) { opts.onResult('atlas-b12-' + e.tipo + '-' + (i + 1), riuscito(Q[i])); }); st = null; scrivi(KSIM, null); upd(); } })]));
  box.appendChild(h('div', { class: 'nt', style: 'margin:0 0 8px', text: 'Un esercizio è riuscito se i controlli sono tutti giusti e hai almeno tre quarti della griglia. È un metro nostro: i punteggi veri non sono scritti sulle prove.' }));
  E.forEach(function (e, i) { var s = st.s[i] = st.s[i] || {}; box.appendChild(h('div', { class: 'pan', style: 'margin-bottom:10px' }, [h('h3', { text: 'Esercizio ' + (i + 1) + ' · ' + e.titolo + (riuscito(Q[i]) ? ' ✅' : '') }), avviso(e), e.soluzione.length ? carta(e.soluzione) : null, e.controlli.length ? controlli(e, st.r[i] || {}, true) : null, h('div', { style: 'white-space:pre-line;line-height:1.5;margin:8px 0', text: e.spiega }), h('h3', { text: 'Confronta il tuo disegno' }), griglia(e.griglia, s, function () { salva(); upd(true); }), ripasso(e.tipo)].filter(Boolean))); });
 }
 upd();
}
function ripasso(t) { return h('div', { class: 'nt', style: 'margin-top:8px' }, ['Per ripassare: '].concat(BLOCCHI[t].map(function (b) { return h('a', { href: '#m/disegno/' + b + '/vis', style: 'margin-right:10px', text: 'Blocco ' + b.slice(1) }); }))); }

/* ================= allenamento per tipo ================= */
function toolTipo(tipo) { return function (el, opts) {
 T.stile(); var st = U.nuovoStato(), box = h('div', { class: 'fis dis' }), e, r, s, fase, n = 0; el.appendChild(box); function nuovo() { e = M.genera(tipo, seme(), {}); r = {}; s = {}; fase = 0; upd(); }
 function upd() {
  box.innerHTML = ''; var p = h('div', { class: 'pan' }, [h('h3', { text: M.NOMI[tipo] + ' · ' + e.titolo }), mostraDato(e)]); box.appendChild(p); var b = h('div', { class: 'pan', style: 'margin-top:10px' }); box.appendChild(b);
  if (!fase) { b.appendChild(h('div', { style: 'margin-bottom:8px', text: 'Fai il disegno su carta, poi passa ai controlli.' })); b.appendChild(h('button', { class: 'eb prim', text: 'Ho disegnato: controlliamo', onclick: function () { fase = 1; upd2(); } })); }
  if (fase === 1) { b.appendChild(h('h3', { text: 'Misura il tuo disegno' })); b.appendChild(controlli(e, r, false, function (rid) { if (rid) upd2(); })); b.appendChild(h('button', { class: 'eb prim', text: 'Verifica e mostra la soluzione', onclick: function () { fase = 2; upd2(); } })); }
  if (fase === 2) { b.appendChild(h('h3', { text: 'Soluzione' })); b.appendChild(carta(e.soluzione)); b.appendChild(controlli(e, r, true)); b.appendChild(h('div', { style: 'white-space:pre-line;line-height:1.5;margin:8px 0', text: e.spiega })); b.appendChild(h('h3', { text: 'Confronta il tuo disegno' })); b.appendChild(griglia(e.griglia, s, function () {})); b.appendChild(h('button', { class: 'eb prim', text: 'Registra e fanne un altro', onclick: function () { var ok = riuscito(conta(e, r, s)); st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b12-' + tipo + '-' + (++n), ok); nuovo(); g.scrollTo(0, 0); } })); b.appendChild(ripasso(tipo)); }
  b.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb', text: 'Cambia esercizio', onclick: nuovo }), h('button', { class: 'eb', text: 'Stampa il testo', onclick: function () { stampa(M.NOMI[tipo], [e]); } }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Riusciti ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
 }
 function upd2() { var y = g.scrollY; upd(); g.scrollTo(0, y); }
 nuovo();
}; }

var TIPI = ['complessivo', 'particolare', 'geometria', 'iso', 'sezione', 'assonometria'];
var TOOLS = [{ id: 'sim', title: 'Simulazione del parziale', units: [] }].concat(TIPI.map(function (t) { return { id: t, title: 'Allenamento: ' + (t === 'iso' ? 'accoppiamento ISO' : M.NOMI[t].charAt(0).toLowerCase() + M.NOMI[t].slice(1)), units: [M.UNIT[t]] }; }));
g.AtlasDisB12 = { version: '1.0', tools: TOOLS, mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (TIPI.indexOf(opts.tool) >= 0 ? toolTipo(opts.tool) : toolSim)(a, opts); g.DisBanco.sistema(a); },
 _core: { TOOLS: TOOLS, tempo: tempo, vera: vera, conta: conta, riuscito: riuscito, DUR: DUR, BLOCCHI: BLOCCHI, GVERA: GVERA } };
if (typeof module !== 'undefined') module.exports = g.AtlasDisB12;
})(typeof window !== 'undefined' ? window : globalThis);
