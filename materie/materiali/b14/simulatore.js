/* Materiali strutturali · Blocco 14: SIMULATORE DELLO SCRITTO (window.AtlasMatB14).
 *  scritto – 3 esercizi in 90 minuti su carta; dopo la consegna si scrivono i risultati, si leggono gli svolgimenti e si dà un voto alla teoria; anche le otto prove vere
 *  un allenamento per ogni tipo di esercizio
 * Le domande { v: id } sono voci del sito (teoria e prove vere): testo dai dati dei blocchi, risposta svolta da b<N>/risposte.js, che si carica solo alla correzione.
 * Stato in localStorage: si può ricaricare la pagina senza perdere la prova. Esercizi in prove.js; controlli in tests/simulatore_materiali_b14_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var P = g.MatProve || req('./prove.js'), U = g.FisUI || (req ? req('../../fisica/core/ui.js') : {});      // senza interfaccia (test, indice) restano i dati
var h = U.h, KSIM = 'sito_uni_mat_b14_sim', KSTO = 'sito_uni_mat_b14_storico', DUR = 90;
var RIP = { prove: ['b1', 'b6'], cristalli: ['b2', 'b3', 'b4', 'b6'], cinetica: ['b5', 'b6'], stato: ['b7'], acciai: ['b8', 'b9'], rottura: ['b10'], compositi: ['b11', 'b12'], corrosione: ['b13'] };
var REGOLE = 'Esercizi con numeri sempre nuovi e una domanda di teoria ciascuno. Si risolve su carta, con la calcolatrice, scrivendo i passaggi.\nDopo la consegna segni i risultati, leggi gli svolgimenti e dai un voto alle tue risposte di teoria.';
function leggi(k, d) { try { var v = JSON.parse(g.localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }
function scrivi(k, v) { try { g.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* spazio pieno o vietato */ } }
function seme() { return 1 + Math.floor(Math.random() * 1e6); }
function due(n) { return (n < 10 ? '0' : '') + n; }
function tempo(ms) { var s = Math.max(0, Math.floor(ms / 1000)), o = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (o ? o + ':' + due(m) : m) + ':' + due(s % 60); }
function num(x) { return String(x).replace('-', '−').replace('.', ','); }

/* ---- voci del sito ---- */
function blocchi() { return g.SITO && g.SITO.byMateria.materiali ? g.SITO.byMateria.materiali.blocchi : []; }
function blocco(id) { return blocchi().filter(function (b) { return b.voci.some(function (v) { return v.id === id; }); })[0]; }
/* { v } → domanda completa: a scelta se la voce è un quesito, altrimenti aperta */
function risolvi(e) {
 return Object.assign({}, e, { domande: e.domande.map(function (q) {
  if (!q.v) return q; var b = blocco(q.v), Q = b && b.quesiti[q.v]; if (!b) return { v: q.v, d: 'Domanda non trovata', aperta: true };
  return Q ? { v: q.v, b: b.id, d: Q.t, o: Q.o.map(function (x) { return x.slice(3); }), ok: Q.a, s: Q.f } : { v: q.v, b: b.id, d: b.testi[q.v].t, aperta: true };
 }) });
}
function ripassi(e) { var L = (RIP[e.tipo] || []).slice(); if (!e.testo) L = []; e.domande.forEach(function (q) { if (q.b && L.indexOf(q.b) < 0) L.push(q.b); }); return L.sort(function (a, b) { return a.slice(1) - b.slice(1); }); }

/* ---- pezzi di pagina ---- */
function p(cl, L) { return h('div', { class: cl }, L.filter(Boolean)); }
function html(s) { return g.SITO && g.SITO.testo ? g.SITO.testo(s) : String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function testo(s, st) { return h('div', { style: 'white-space:pre-line;line-height:1.55;overflow-x:auto;' + (st || ''), html: html(s) }); }
function riga(L) { return h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center' }, L.filter(Boolean)); }
function bott(t, fn, prim) { return h('button', { class: 'eb' + (prim ? ' prim' : ''), text: t, onclick: fn }); }
function data() { var d = new Date(); return d.getDate() + '/' + (d.getMonth() + 1); }
function storico(n, esito, ms) { var s = leggi(KSTO, []); s.push({ d: data(), n: n, e: esito, m: Math.round(ms / 60000) }); scrivi(KSTO, s.slice(-30)); }
function ripasso(L) { return h('div', { class: 'nt', style: 'margin-top:8px' }, ['Per ripassare: '].concat(L.map(function (b) { return h('a', { href: '#m/materiali/' + b + '/disp', style: 'margin-right:10px', text: 'Blocco ' + b.slice(1) }); }))); }
/* pulsante che si preme due volte: la prima dice che cosa succede */
function sicuro(t, d, fn) { return h('button', { class: 'eb', text: t, onclick: function (ev) { var b = ev.currentTarget; if (b.dataset.si) { fn(); return; } b.dataset.si = '1'; b.textContent = d; if (g.SITO && g.SITO.annuncia) g.SITO.annuncia(d); } }); }
var or = null;
function orologio(st) { clearInterval(or); var n = h('span', { style: 'font-size:20px;font-variant-numeric:tabular-nums' }); function agg() { var r = DUR * 60000 - (Date.now() - st.t0); n.textContent = r >= 0 ? '⏱ ' + tempo(r) : '⏱ tempo scaduto da ' + tempo(-r); n.style.color = r < 0 ? 'var(--rv)' : r < DUR * 5000 ? 'var(--ac)' : ''; } agg(); or = setInterval(function () { if (!n.isConnected) { clearInterval(or); return; } agg(); }, 1000); return n; }

/* risposta svolta di una voce aperta: il blocco si carica adesso, se manca */
var CADUTI = {};
function svolta(q, cambia) {
 var b = blocco(q.v), r = b && b.risposte[q.v]; if (r) return testo(r, 'margin:6px 0;color:var(--mu)');
 var gr = 'materiali/' + q.b; if (!CADUTI[gr] && g.POI) { g.POI.apri(gr, function (ok) { if (!ok) CADUTI[gr] = 1; cambia(); }); return h('div', { class: 'nt', text: 'Carico la risposta svolta…' }); }
 return riga([h('span', { class: 'nt', text: 'La risposta svolta non è arrivata: manca la rete.' }), bott('Riprova', function () { delete CADUTI[gr]; cambia(); })]);
}
/* unità accanto al campo; nel testo si scrive solo se la domanda non la dice già */
function unita(q) { return q.u && !/in unità|millivolt|milioni|migliaia/.test(q.d) && q.u !== 'atomi' ? ' [' + q.u + ']' : ''; }
/* domande di un esercizio. fase: 'testo' solo le richieste, 'risposte' si scrivono i risultati, 'voto' con soluzioni, spunta "giustificato" e voto alla teoria */
function domande(e, r, gi, fase, cambia, salva) {
 return h('div', {}, e.domande.map(function (q, i) {
  var ok = !q.aperta && P.esatto(q, r[i]), vuota = r[i] === undefined || r[i] === '', nome = '(' + 'ABCDEFG'[i] + ')', segno = fase === 'voto' && !q.aperta ? (vuota ? '➖ ' : ok ? '✅ ' : '❌ ') : '', L = [testo(segno + nome + ' ' + q.d + (q.x !== undefined ? unita(q) : ''), 'margin-bottom:4px')];
  if (q.aperta) {
   if (fase === 'risposte') L.push(h('div', { class: 'nt', text: 'Domanda aperta: la valuti tu dopo, con la risposta svolta davanti.' }));
   if (fase === 'voto') L.push(svolta(q, cambia), h('div', { role: 'group', 'aria-label': 'La tua risposta alla domanda ' + nome }, [['Completa', 1], ['A metà', 0.5], ['No', 0]].map(function (z) { return h('button', { class: 'eb' + (gi[i] === z[1] ? ' on' : ''), 'aria-pressed': gi[i] === z[1] ? 'true' : 'false', text: z[0], onclick: function () { gi[i] = z[1]; cambia(); } }); })));
  } else if (q.o) {
   if (fase !== 'testo') q.o.forEach(function (x, k) { L.push(h('button', { class: 'eb' + (r[i] === k ? ' on' : ''), 'aria-pressed': r[i] === k ? 'true' : 'false', style: fase === 'voto' ? (k === q.ok ? 'border-color:var(--ok)' : r[i] === k ? 'border-color:var(--rv)' : '') : '', html: html(x), onclick: function () { if (fase === 'voto') return; if (r[i] === k) delete r[i]; else r[i] = k; cambia(); } })); });
  } else if (fase === 'risposte') {
   var c = h('input', { type: 'text', inputmode: 'text', autocomplete: 'off', 'aria-label': 'Risultato ' + nome + ', ' + q.d, style: 'width:150px;font:inherit;padding:8px 10px;border:1px solid var(--bd);border-radius:8px;background:var(--bg);color:inherit' }), av = h('span', { class: 'nt' }), prova = function () { av.textContent = c.value.trim() && isNaN(P.leggi(c.value)) ? 'Scrivi solo il numero, per esempio 0,25 oppure 5,6·10^-13' : ''; };
   c.value = r[i] === undefined ? '' : r[i]; c.oninput = function () { if (c.value.trim()) r[i] = c.value; else delete r[i]; salva(); }; c.onchange = prova; prova(); L.push(riga([c, h('span', { text: q.u }), av]));
  } else if (fase === 'voto') L.push(h('div', {}, ['Risultato: ', h('b', { text: P.n(q.x) + (q.u ? (q.u.charAt(0) === '·' ? '' : ' ') + q.u : '') }), vuota ? '. Non hai risposto.' : '. Hai scritto ' + r[i] + '.']));
  if (fase === 'voto' && !q.aperta) {
   if (q.s) L.push(testo(q.s, 'margin:6px 0;color:var(--mu)'));
   if (ok) { var k = h('input', { type: 'checkbox' }); k.checked = !!gi[i]; k.onchange = function () { gi[i] = k.checked; cambia(); }; L.push(h('label', { style: 'display:flex;gap:8px;align-items:center;cursor:pointer' }, [k, h('span', { text: 'Sul foglio ci sono i passaggi' })])); }
  }
  return h('div', { style: 'margin:14px 0' }, L);
 }));
}
function riuscito(q) { return q >= 7; }
function manda(opts, tipo, ok) { if (opts.onResult) opts.onResult('atlas-b14-' + tipo + '-1', ok); }

/* ================= scritto ================= */
function toolScritto(el, opts) {
 var st = leggi(KSIM, null), box = h('div', { class: 'fis' }); el.appendChild(box);
 function salva() { scrivi(KSIM, st); }
 function E() { return (st.vera !== undefined ? P.VERE[st.vera].e : P.scritto(st.semi)).map(risolvi); }
 function nuova(q) { st = Object.assign(q, { t0: Date.now(), fase: 'testo', q: 0, r: [{}, {}, {}], g: [{}, {}, {}] }); salva(); upd(); g.scrollTo(0, 0); }
 function upd(tieni) { if (!box.isConnected && box.childNodes.length) return; clearInterval(or); var y = g.scrollY; box.innerHTML = ''; if (!st) inizio(); else ({ testo: faseTesto, risposte: faseRisposte, voto: faseVoto })[st.fase](E()); if (tieni) g.scrollTo(0, y); }
 function via() { scrivi(KSIM, null); st = null; upd(); g.scrollTo(0, 0); }
 function abbandona() { return h('div', { style: 'margin-top:10px' }, [sicuro('Abbandona', 'Sicuro? Perdi questa prova', via)]); }
 function inizio() {
  var sto = leggi(KSTO, []), a = p('pan', [h('h3', { text: 'Scritto nuovo' }), testo('Tre esercizi in 90 minuti, di tre argomenti diversi.\n' + REGOLE, 'margin-bottom:10px'), bott('Inizia: 90 minuti', function () { nuova({ semi: [seme(), seme(), seme()] }); }, true)]);
  var b = p('pan', [h('h3', { text: 'Le prove vere' }), testo('Le otto prove che abbiamo, con i loro numeri e le domande riscritte. Qualche domanda ridà il risultato di quella prima, così un errore non si trascina.\nTienine da parte almeno due per la fine: rifarle la seconda volta vale meno.', 'margin-bottom:10px')].concat(P.VERE.map(function (v, i) { return bott(v.n, function () { nuova({ vera: i }); }); })));
  if (sto.length) { a.appendChild(h('h3', { text: 'Le tue prove', style: 'margin-top:14px' })); a.appendChild(h('ul', { style: 'margin:0;padding-left:20px;line-height:1.6' }, sto.slice(-8).reverse().map(function (x) { return h('li', { text: x.d + ': ' + x.n + ', ' + x.e + ', in ' + x.m + ' minuti.' }); }))); }
  box.appendChild(h('div', { class: 'grid' }, [a, b]));
 }
 function testa(L, clock) { box.appendChild(h('div', { class: 'pan' + (clock ? ' clock' : ''), style: 'margin-bottom:10px' }, [riga(L)])); }
 function faseTesto(L) {
  var e = L[st.q]; testa([h('b', { text: st.vera !== undefined ? P.VERE[st.vera].n : 'Scritto' }), orologio(st), bott('Consegna', function () { st.fine = Date.now(); st.fase = 'risposte'; salva(); upd(); g.scrollTo(0, 0); }, true)], true);
  box.appendChild(p('pan', [h('div', { style: 'margin-bottom:8px' }, L.map(function (_, i) { var b = bott('Esercizio ' + (i + 1), function () { st.q = i; salva(); upd(true); }); b.setAttribute('aria-pressed', i === st.q ? 'true' : 'false'); if (i === st.q) b.className += ' on'; return b; })), h('h3', { text: 'Esercizio ' + (st.q + 1) }), e.testo ? testo(e.testo, 'font-size:17px') : null, domande(e, {}, {}, 'testo')])); box.appendChild(abbandona());
 }
 function faseRisposte(L) {
  testa([h('span', { text: 'Copia i risultati dal foglio, senza rifare i conti. Se non hai risposto lascia vuoto.' }), bott('Correggi', function () { st.fase = 'voto'; salva(); upd(); g.scrollTo(0, 0); }, true), bott('Torna al testo', function () { st.t0 += Date.now() - st.fine; delete st.fine; st.fase = 'testo'; salva(); upd(); })]);
  L.forEach(function (e, i) { box.appendChild(h('div', { class: 'pan', style: 'margin-bottom:10px' }, [h('h3', { text: 'Esercizio ' + (i + 1) }), e.testo ? testo(e.testo) : '', domande(e, st.r[i], st.g[i], 'risposte', function () { salva(); upd(true); }, salva)])); });
 }
 function faseVoto(L) {
  var Q = L.map(function (e, i) { return P.punti(e, st.r[i], st.g[i]); }), tot = Math.round((Q[0] + Q[1] + Q[2]) * 2) / 2, ms = st.fine - st.t0;
  testa([h('b', { text: num(tot) + ' punti su 30' }), h('span', { text: 'Tempo: ' + Math.round(ms / 60000) + ' minuti.' }), bott('Salva ed esci', function () { storico(st.vera !== undefined ? 'prova vera, ' + P.VERE[st.vera].n : 'scritto', num(tot) + ' su 30', ms); L.forEach(function (e, i) { manda(opts, e.tipo, riuscito(Q[i])); }); via(); }, true)]);
  box.appendChild(h('div', { class: 'nt', style: 'margin:0 0 8px', text: 'Spunta solo i risultati con i passaggi scritti e dai un voto alla teoria: il punteggio si aggiorna. Un numero è buono entro il 3%. 10 punti a esercizio divisi in parti uguali: è una stima nostra, i punti veri di ogni domanda non li conosciamo.' }));
  L.forEach(function (e, i) { box.appendChild(h('div', { class: 'pan', style: 'margin-bottom:10px' }, [h('h3', { text: 'Esercizio ' + (i + 1) + ': ' + num(Math.round(Q[i] * 10) / 10) + ' punti' }), e.testo ? testo(e.testo) : '', domande(e, st.r[i], st.g[i], 'voto', function () { if (!st) return; salva(); upd(true); }), ripasso(ripassi(e))])); });
 }
 upd();
}

/* ================= allenamento per tipo ================= */
function toolTipo(tipo) { return function (el, opts) {
 var box = h('div', { class: 'fis' }), e, r, gi, fase, pt = { ok: 0, tot: 0 }; el.appendChild(box); function nuovo() { e = risolvi(P.genera(tipo, seme())); r = {}; gi = {}; fase = 'risposte'; upd(); }
 function upd() {
  if (!box.isConnected && box.childNodes.length) return; var y = g.scrollY; box.innerHTML = ''; var N = e.domande.filter(function (q) { return !q.aperta; }), sb = e.domande.filter(function (q, i) { return !q.aperta && !P.esatto(q, r[i]); }).length, L = [h('h3', { text: P.NOMI[tipo] }), testo(e.testo, 'font-size:17px'), domande(e, r, gi, fase, upd, function () {})];
  L.push(riga([fase === 'risposte' ? bott('Correggi', function () { var n = e.domande.filter(function (q, i) { return !q.aperta && !P.esatto(q, r[i]); }).length; fase = 'voto'; pt.tot++; if (!n) pt.ok++; manda(opts, tipo, !n); upd(); }, true) : bott('Altro esercizio', nuovo, true), fase === 'risposte' ? bott('Cambia esercizio', nuovo) : h('span', { text: 'Risultati giusti: ' + (N.length - sb) + ' su ' + N.length + '.' }), pt.tot ? h('span', { class: 'nt', text: 'Esercizi senza errori: ' + pt.ok + ' su ' + pt.tot }) : null]));
  if (fase === 'voto') L.push(ripasso(ripassi(e))); box.appendChild(p('pan', L)); g.scrollTo(0, y);
 }
 nuovo();
}; }

var TOOLS = [{ id: 'scritto', title: 'Scritto di 90 minuti', units: [] }].concat(P.TIPI.map(function (t, i) { return { id: t, title: 'Allenamento: ' + P.NOMI[t].charAt(0).toLowerCase() + P.NOMI[t].slice(1), units: ['sim-' + (i + 1)] }; }));
g.AtlasMatB14 = { version: '1.0', tools: TOOLS, mount: function (el, opts) { opts = opts || {}; U.stile(); el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (P.TIPI.indexOf(opts.tool) >= 0 ? toolTipo(opts.tool) : toolScritto)(a, opts); },
 _core: { TOOLS: TOOLS, tempo: tempo, riuscito: riuscito, risolvi: risolvi, ripassi: ripassi, RIP: RIP, DUR: DUR } };
if (typeof module !== 'undefined') module.exports = g.AtlasMatB14;
})(typeof window !== 'undefined' ? window : globalThis);
