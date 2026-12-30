/* Analisi 2 · Blocco 20: SIMULATORE DEL SECONDO COMPITINO (window.AtlasAnB20). La struttura della prova è un'ipotesi, dichiarata nella pagina.
 *  scritto – 4 problemi in 3 ore su carta; dopo la consegna si segnano i risultati e si dice quali sono giustificati
 *  test    – 16 domande dai blocchi 12–19 in 30 minuti, +2 / 0 / −2
 *  un allenamento per ogni tipo di problema
 * Stato in localStorage: si può ricaricare la pagina senza perdere la prova. Problemi in prove.js; controlli in tests/simulatore_analisi2_b20_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var P = g.An2Prove || req('./prove.js'), U = g.FisUI || (req ? req('../../fisica/core/ui.js') : {});      // senza interfaccia (test, indice) restano i dati
var h = U.h, KSIM = 'sito_uni_an2_b20_sim', KTEST = 'sito_uni_an2_b20_test', KSTO = 'sito_uni_an2_b20_storico', KBL = 'sito_uni_an2_b20_blocchi', DUR = 180, DURT = 30;
var RIP = { integrali: ['b12', 'b13', 'b14'], cauchy: ['b15', 'b18'], lineari: ['b15'], ricorrenze: ['b16'], funzioni: ['b17'] };
function leggi(k, d) { try { var v = JSON.parse(g.localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }
function scrivi(k, v) { try { g.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* spazio pieno o vietato */ } }
function seme() { return 1 + Math.floor(Math.random() * 1e6); }
function due(n) { return (n < 10 ? '0' : '') + n; }
function tempo(ms) { var s = Math.max(0, Math.floor(ms / 1000)), o = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (o ? o + ':' + due(m) : m) + ':' + due(s % 60); }
function num(x) { return String(x).replace('-', '−').replace('.', ','); }
function p(cl, L) { return h('div', { class: cl }, L.filter(Boolean)); }
function testo(s, st) { return h('div', { style: 'white-space:pre-line;line-height:1.55;' + (st || ''), text: s }); }
function riga(L) { return h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center' }, L.filter(Boolean)); }
function bott(t, fn, prim) { return h('button', { class: 'eb' + (prim ? ' prim' : ''), text: t, onclick: fn }); }
function data() { var d = new Date(); return d.getDate() + '/' + (d.getMonth() + 1); }
function storico(n, esito, ms) { var s = leggi(KSTO, []); s.push({ d: data(), n: n, e: esito, m: Math.round(ms / 60000) }); scrivi(KSTO, s.slice(-30)); }
function ripasso(L) { return h('div', { class: 'nt', style: 'margin-top:8px' }, ['Per ripassare: '].concat(L.map(function (b) { return h('a', { href: '#m/analisi2/' + b + '/disp', style: 'margin-right:10px', text: 'Blocco ' + b.slice(1) }); }))); }
/* pulsante che si preme due volte: la prima dice che cosa succede (chiedi() = '' se non c'è niente da chiedere) */
function sicuro(t, chiedi, fn, prim) { return h('button', { class: 'eb' + (prim ? ' prim' : ''), text: t, onclick: function (ev) { var b = ev.currentTarget, d = b.dataset.si ? '' : chiedi(); if (!d) { fn(); return; } b.dataset.si = '1'; b.textContent = d; if (g.SITO && g.SITO.annuncia) g.SITO.annuncia(d); } }); }
function esci(chiave, st, upd) { return sicuro('Abbandona', function () { return 'Sicuro? Perdi questa prova'; }, function () { scrivi(chiave, null); upd(null); }); }
var or = null;
/* conto alla rovescia; scaduto() una volta sola */
function orologio(st, min, scaduto) { clearInterval(or); var n = h('span', { style: 'font-size:20px;font-variant-numeric:tabular-nums' }), fatto = false; function agg() { var r = min * 60000 - (Date.now() - st.t0); n.textContent = r >= 0 ? '⏱ ' + tempo(r) : '⏱ tempo scaduto da ' + tempo(-r); n.style.color = r < 0 ? 'var(--rv)' : r < min * 5000 ? 'var(--ac)' : ''; if (r < 0 && scaduto && !fatto) { fatto = true; clearInterval(or); setTimeout(scaduto, 0); } } agg(); or = setInterval(function () { if (!n.isConnected) { clearInterval(or); return; } agg(); }, 1000); return n; }

/* domande di un problema. fase: 'testo' solo le richieste, 'risposte' si scelgono i risultati, 'voto' con le soluzioni e la spunta "giustificato" */
function domande(e, r, gi, fase, cambia) {
 return h('div', {}, e.domande.map(function (q, i) {
  var ok = r[i] === q.ok, segno = fase === 'voto' ? (r[i] === undefined ? '➖ ' : ok ? '✅ ' : '❌ ') : '', L = [h('div', { style: 'margin-bottom:4px;line-height:1.5', text: segno + '(' + 'abcdefg'[i] + ') ' + (q.bonus ? 'Domanda bonus. ' : '') + q.d })];
  if (fase !== 'testo') q.o.forEach(function (x, k) { L.push(h('button', { class: 'eb' + (r[i] === k ? ' on' : ''), 'aria-pressed': r[i] === k ? 'true' : 'false', style: fase === 'voto' ? (k === q.ok ? 'border-color:var(--ok)' : r[i] === k ? 'border-color:var(--rv)' : '') : '', text: x, onclick: function () { if (fase === 'voto') return; if (r[i] === k) delete r[i]; else r[i] = k; cambia(); } })); });
  if (fase === 'voto') { L.push(testo(q.s, 'margin:6px 0;color:var(--mu)')); if (ok) { var c = h('input', { type: 'checkbox' }); c.checked = !!gi[i]; c.onchange = function () { gi[i] = c.checked; cambia(); }; L.push(h('label', { style: 'display:flex;gap:8px;align-items:center;cursor:pointer' }, [c, h('span', { text: 'Sul foglio ho giustificato i passaggi' })])); } }
  return h('div', { style: 'margin:12px 0' }, L);
 }));
}
function riuscito(q) { return q.p >= 6; }
function manda(opts, tipo, ok) { if (opts.onResult) opts.onResult('atlas-b20-' + tipo + '-1', ok); }

/* ================= scritto ================= */
function toolScritto(el, opts) {
 var st = leggi(KSIM, null), box = h('div', { class: 'fis' }); el.appendChild(box);
 function salva() { scrivi(KSIM, st); }
 function E() { return P.scritto(st.semi); }
 function nuova(q) { st = Object.assign(q, { t0: Date.now(), fase: 'testo', q: 0, r: [{}, {}, {}, {}], g: [{}, {}, {}, {}] }); salva(); upd(); }
 function upd(tieni) { clearInterval(or); var y = g.scrollY; box.innerHTML = ''; if (!st) inizio(); else ({ testo: faseTesto, risposte: faseRisposte, voto: faseVoto })[st.fase](E()); if (tieni) g.scrollTo(0, y); }
 function via() { st = null; upd(); }
 function inizio() {
  var sto = leggi(KSTO, []), a = p('pan', [h('h3', { text: 'Prova nuova' }), testo('Quattro problemi in 3 ore: un integrale, un problema di Cauchy, un\'equazione lineare, una successione per ricorrenza o una funzione integrale. Si risolve su carta. Appunti sì, calcolatrice no.\nLa struttura è un\'ipotesi: del secondo compitino di Meccanica non abbiamo il testo, quindi seguiamo il formato degli altri scritti della prof e gli argomenti delle lezioni 71–120.\nDopo la consegna segni i risultati e leggi gli svolgimenti. Un risultato conta solo se sul foglio è giustificato.', 'margin-bottom:10px'), bott('Inizia: 3 ore', function () { nuova({ semi: [seme(), seme(), seme(), seme()] }); }, true)]);
  var b = p('pan', [h('h3', { text: 'Scritti veri per allenarsi' }), testo('Sono in AM1 Esercizi (versione del 29/09/2026), Ingegneria Meccanica. Valgono per tutto l\'anno: qui c\'è quale problema riguarda il 2° semestre.', 'margin-bottom:6px'), h('ul', { style: 'margin:0;padding-left:20px;line-height:1.6' }, P.VERI.map(function (x) { return h('li', { text: x }); }))]);
  if (sto.length) { b.appendChild(h('h3', { text: 'Le tue prove', style: 'margin-top:14px' })); b.appendChild(h('ul', { style: 'margin:0;padding-left:20px;line-height:1.6' }, sto.slice(-8).reverse().map(function (x) { return h('li', { text: x.d + ': ' + x.n + ', ' + x.e + ', in ' + x.m + ' minuti.' }); }))); }
  box.appendChild(h('div', { class: 'grid' }, [a, b]));
 }
 function testa(L, clock) { box.appendChild(h('div', { class: 'pan' + (clock ? ' clock' : ''), style: 'margin-bottom:10px' }, [riga(L)])); }
 function faseTesto(L) {
  var e = L[st.q]; testa([h('b', { text: 'Compitino' }), orologio(st, DUR), bott('Consegna', function () { st.fine = Date.now(); st.fase = 'risposte'; salva(); upd(); g.scrollTo(0, 0); }, true)], true);
  box.appendChild(p('pan', [h('div', { style: 'margin-bottom:8px' }, L.map(function (_, i) { var b = bott('Problema ' + (i + 1), function () { st.q = i; salva(); upd(true); }); if (i === st.q) b.className += ' on'; return b; })), h('h3', { text: 'Problema ' + (st.q + 1) }), testo(e.testo, 'font-size:17px'), domande(e, {}, {}, 'testo')])); box.appendChild(h('div', { style: 'margin-top:10px' }, [esci(KSIM, st, via)]));
 }
 function faseRisposte(L) {
  testa([h('span', { text: 'Segna i risultati che hai scritto sul foglio, senza rifare i conti. Se non hai risposto lascia vuoto.' }), bott('Correggi', function () { st.fase = 'voto'; salva(); upd(); g.scrollTo(0, 0); }, true), bott('Torna al testo', function () { st.t0 += Date.now() - st.fine; delete st.fine; st.fase = 'testo'; salva(); upd(); })]);
  L.forEach(function (e, i) { box.appendChild(h('div', { class: 'pan', style: 'margin-bottom:10px' }, [h('h3', { text: 'Problema ' + (i + 1) }), testo(e.testo), domande(e, st.r[i], st.g[i], 'risposte', function () { salva(); upd(true); })])); });
 }
 function faseVoto(L) {
  var Q = L.map(function (e, i) { return P.puntiProblema(e, st.r[i], st.g[i]); }), tot = P.puntiScritto(Q), ms = st.fine - st.t0;
  testa([h('b', { text: num(tot) + ' punti su 32' }), h('span', { text: 'Tempo: ' + Math.round(ms / 60000) + ' minuti.' }), bott('Salva ed esci', function () { storico('scritto', num(tot) + ' su 32', ms); L.forEach(function (e, i) { manda(opts, e.tipo, riuscito(Q[i])); }); scrivi(KSIM, null); via(); g.scrollTo(0, 0); }, true)]);
  box.appendChild(h('div', { class: 'nt', style: 'margin:0 0 8px', text: 'Leggi gli svolgimenti e spunta solo ciò che hai giustificato davvero: il punteggio si aggiorna. 8 punti a problema divisi in parti uguali: è una stima nostra, la prof può pesare le domande in modo diverso.' }));
  L.forEach(function (e, i) { box.appendChild(h('div', { class: 'pan', style: 'margin-bottom:10px' }, [h('h3', { text: 'Problema ' + (i + 1) + ': ' + num(Math.round((Q[i].p + Q[i].b) * 10) / 10) + ' punti' }), testo(e.testo), domande(e, st.r[i], st.g[i], 'voto', function () { salva(); upd(true); }), ripasso(RIP[e.tipo])])); });
 }
 upd();
}

/* ================= test ================= */
/* quesiti dei blocchi 1–10 con risposta certa */
function pool(quali) { var m = g.SITO && g.SITO.byMateria && g.SITO.byMateria.analisi2, L = []; if (m) m.blocchi.forEach(function (b) { if (b.id === 'b20' || quali && quali.indexOf(b.id) < 0) return; b.voci.forEach(function (v) { var q = b.quesiti[v.id]; if (q && q.a !== null) L.push({ id: v.id, b: b.id, u: v.u, vf: q.o.length === 2, q: q }); }); }); return L; }
function toolTest(el, opts) {
 var st = leggi(KTEST, null), box = h('div', { class: 'fis' }); el.appendChild(box);
 function salva() { scrivi(KTEST, st); }
 function via() { st = null; upd(); }
 function Q() { var T = {}; pool().forEach(function (x) { T[x.id] = x; }); return st.ids.map(function (i) { return T[i]; }); }
 function upd(tieni) { clearInterval(or); var y = g.scrollY; box.innerHTML = ''; if (st && Q().some(function (x) { return !x; })) { st = null; scrivi(KTEST, null); } if (!st) inizio(); else prova(); if (tieni) g.scrollTo(0, y); }
 function inizio() {
  var m = g.SITO && g.SITO.byMateria.analisi2, B = m ? m.blocchi.filter(function (b) { return b.id !== 'b20'; }).sort(function (a, b) { return a.n - b.n; }) : [], sel = leggi(KBL, B.map(function (b) { return b.id; })), av = h('div', { class: 'nt' });
  var go = bott('Inizia: 30 minuti', function () { var L = P.pesca(pool(sel), seme()); st = { ids: L.map(function (x) { return x.id; }), r: {}, t0: Date.now(), fase: 'prova' }; salva(); upd(); g.scrollTo(0, 0); }, true);
  function contr() { var L = P.pesca(pool(sel), 1); go.disabled = L.length < 16; av.textContent = L.length < 16 ? 'Con questi blocchi non ci sono abbastanza domande: aggiungine uno.' : ''; }
  box.appendChild(p('pan', [h('h3', { text: 'Test di 16 domande' }), testo('Sedici domande a scelta multipla prese dai blocchi 12–19. Giusta +2, vuota 0, sbagliata −2: se non sai, conviene lasciare vuoto. Sufficiente da 16. Niente appunti né calcolatrice, solo fogli bianchi. A 30 minuti la consegna è automatica.\nÈ il formato del test d\'esame del 2024/25: serve per ripassare tutto.', 'margin-bottom:10px'), h('div', { style: 'margin-bottom:6px', text: 'Blocchi da cui pescare:' }), h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:4px 12px;margin-bottom:10px' }, B.map(function (b) { var c = h('input', { type: 'checkbox' }); c.checked = sel.indexOf(b.id) >= 0; c.onchange = function () { sel = sel.filter(function (x) { return x !== b.id; }); if (c.checked) sel.push(b.id); scrivi(KBL, sel); contr(); }; return h('label', { style: 'display:flex;gap:8px;align-items:center;cursor:pointer' }, [c, h('span', { text: b.titolo.replace('Blocco ', '').replace(' – ', '. ') })]); })), go, av])); contr();
 }
 function vuote() { var n = 16 - Object.keys(st.r).length; return n ? 'Sicuro? ' + (n === 1 ? '1 domanda è vuota' : n + ' domande sono vuote') : ''; }
 /* la prima domanda senza risposta dopo quella che si sta guardando, poi da capo */
 function prossima() {
  var D = [].slice.call(box.querySelectorAll('[data-n]')), V = D.filter(function (d) { return st.r[d.dataset.n] === undefined; }), alto = box.querySelector('.clock').getBoundingClientRect().bottom + 10;
  var d = V.filter(function (x) { return x.getBoundingClientRect().top > alto + 5; })[0] || V[0]; if (!d) return;
  g.scrollBy(0, d.getBoundingClientRect().top - alto); d.querySelector('button').focus({ preventScroll: true });
 }
 function consegna() { st.fine = Math.min(Date.now(), st.t0 + DURT * 60000); st.fase = 'voto'; salva(); upd(); g.scrollTo(0, 0); }
 function prova() {
  var L = Q(), voto = st.fase === 'voto', R = L.map(function (x, i) { return st.r[i] === undefined ? null : st.r[i] === x.q.a; }), T = P.puntiTest(R), date = Object.keys(st.r).length;
  var vuote16 = 16 - date, alto = voto ? [h('b', { text: num(T.punti) + ' punti su 32' + (T.passa ? ', sufficiente' : ', non sufficiente') }), h('span', { text: T.ok + ' giuste, ' + T.no + ' sbagliate, ' + T.vuote + ' vuote. Tempo: ' + Math.round((st.fine - st.t0) / 60000) + ' minuti.' }), bott('Salva ed esci', function () { storico('test', num(T.punti) + ' su 32', st.fine - st.t0); manda(opts, 'test', T.passa); scrivi(KTEST, null); via(); g.scrollTo(0, 0); }, true)] : [orologio(st, DURT, consegna), vuote16 ? h('button', { class: 'eb', text: 'Vuote: ' + vuote16 + ' ↓', title: 'Vai alla prossima domanda senza risposta', 'aria-label': 'Vuote: ' + vuote16 + '. Vai alla prossima domanda senza risposta', onclick: prossima }) : h('span', { text: 'Risposte: 16 su 16' }), sicuro('Consegna', vuote, consegna, true)];
  box.appendChild(h('div', { class: 'pan' + (voto ? '' : ' clock'), style: 'margin-bottom:10px' }, [riga(alto)]));
  L.forEach(function (x, i) {
   var r = st.r[i], D = [h('div', { style: 'white-space:pre-line;line-height:1.5;margin-bottom:6px', text: (voto ? (R[i] === null ? '➖ ' : R[i] ? '✅ ' : '❌ ') : '') + (i + 1) + '. ' + x.q.t })];
   x.q.o.forEach(function (o, k) { D.push(h('button', { class: 'eb' + (r === k ? ' on' : ''), 'aria-pressed': r === k ? 'true' : 'false', style: voto ? (k === x.q.a ? 'border-color:var(--ok)' : r === k ? 'border-color:var(--rv)' : '') : '', text: o, onclick: function () { if (voto) return; if (r === k) delete st.r[i]; else st.r[i] = k; salva(); upd(true); } })); });
   if (voto) { D.push(testo(x.q.f || '', 'margin:6px 0;color:var(--mu)')); D.push(h('a', { href: '#m/analisi2/' + x.b + '/disp/' + x.u, text: 'Blocco ' + x.b.slice(1) + ', ripassa questo argomento' })); }
   box.appendChild(h('div', { class: 'pan', style: 'margin-bottom:8px', 'data-n': i }, D));
  });
  if (!voto) box.appendChild(riga([sicuro('Consegna', vuote, consegna, true), esci(KTEST, st, via)]));
 }
 upd();
}

/* ================= allenamento per tipo ================= */
function toolTipo(tipo) { return function (el, opts) {
 var box = h('div', { class: 'fis' }), e, r, gi, fase, pt = { ok: 0, tot: 0 }; el.appendChild(box); function nuovo() { e = P.genera(tipo, seme()); r = {}; gi = {}; fase = 'risposte'; upd(); }
 function upd() {
  var y = g.scrollY; box.innerHTML = ''; var giuste = e.domande.filter(function (q, i) { return r[i] === q.ok; }).length, L = [h('h3', { text: e.titolo }), testo(e.testo, 'font-size:17px'), domande(e, r, gi, fase, upd)];
  L.push(riga([fase === 'risposte' ? bott('Correggi', function () { var n = e.domande.filter(function (q, i) { return !q.bonus && r[i] !== q.ok; }).length; fase = 'voto'; pt.tot++; if (!n) pt.ok++; manda(opts, tipo, !n); upd(); }, true) : bott('Altro problema', nuovo, true), fase === 'risposte' ? bott('Cambia problema', nuovo) : h('span', { text: 'Giuste ' + giuste + ' su ' + e.domande.length + '.' }), pt.tot ? h('span', { class: 'nt', text: 'Problemi senza errori: ' + pt.ok + ' su ' + pt.tot }) : null]));
  if (fase === 'voto') L.push(ripasso(RIP[tipo])); box.appendChild(p('pan', L)); g.scrollTo(0, y);
 }
 nuovo();
}; }

var TOOLS = [{ id: 'scritto', title: 'Compitino di 3 ore', units: [] }, { id: 'test', title: 'Test di 16 domande', units: ['sim-6'] }].concat(P.TIPI.map(function (t, i) { return { id: t, title: 'Allenamento: ' + P.NOMI[t].charAt(0).toLowerCase() + P.NOMI[t].slice(1), units: ['sim-' + (i + 1)] }; }));
g.AtlasAnB20 = { version: '1.0', tools: TOOLS, mount: function (el, opts) { opts = opts || {}; U.stile(); el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (P.TIPI.indexOf(opts.tool) >= 0 ? toolTipo(opts.tool) : opts.tool === 'test' ? toolTest : toolScritto)(a, opts); },
 _core: { TOOLS: TOOLS, tempo: tempo, pool: pool, riuscito: riuscito, RIP: RIP, DUR: DUR, DURT: DURT } };
if (typeof module !== 'undefined') module.exports = g.AtlasAnB20;
})(typeof window !== 'undefined' ? window : globalThis);
