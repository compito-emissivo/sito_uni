/* Algebra lineare, 2° semestre · Blocco 15: SIMULATORE DEL SECONDO COMPITINO (window.AtlasAlgB15).
 *  scritto – 2 esercizi in 2 ore su carta; dopo la consegna si segnano i risultati e si dice quali sono giustificati; anche la prova vera del 26/05/2026
 *  un allenamento per ogni tipo di esercizio
 * Stato in localStorage: si può ricaricare la pagina senza perdere la prova. Esercizi in prove.js; controlli in tests/simulatore_algebra2_b15_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var P = g.Alg2Prove || req('./prove.js'), U = g.FisUI || (req ? req('../../fisica/core/ui.js') : {});      // senza interfaccia (test, indice) restano i dati
var h = U.h, KSIM = 'sito_uni_alg2_b15_sim', KSTO = 'sito_uni_alg2_b15_storico', DUR = 120;
var RIP = { parametro: ['b9', 'b10', 'b13'], spettrale: ['b13'], metrica: ['b11', 'b12'], coniche: ['b14'], quadriche: ['b13', 'b14'] };
function leggi(k, d) { try { var v = JSON.parse(g.localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }
function scrivi(k, v) { try { g.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* spazio pieno o vietato */ } }
function seme() { return 1 + Math.floor(Math.random() * 1e6); }
function due(n) { return (n < 10 ? '0' : '') + n; }
function tempo(ms) { var s = Math.max(0, Math.floor(ms / 1000)), o = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (o ? o + ':' + due(m) : m) + ':' + due(s % 60); }
function num(x) { return String(x).replace('-', '−').replace('.', ','); }
function p(cl, L) { return h('div', { class: cl }, L.filter(Boolean)); }
/* le matrici [[a, b], [c, d]] diventano griglie tra parentesi; chi ascolta sente la scrittura per righe */
function griglia(s) { var R = s.slice(2, -2).split('], ['), n = R[0].split(', ').length; return h('span', { role: 'img', 'aria-label': 'matrice con righe ' + R.join('; '), style: 'display:inline-grid;grid-template-columns:repeat(' + n + ',auto);gap:2px 14px;text-align:center;vertical-align:middle;margin:4px 3px;padding:3px 9px;border-left:2px solid currentColor;border-right:2px solid currentColor;border-radius:7px;white-space:nowrap' }, R.join(', ').split(', ').map(function (x) { return h('span', { 'aria-hidden': 'true', text: x }); })); }
function ricco(s) { return String(s).split(/(\[\[.*?\]\])/).map(function (x) { return x.slice(0, 2) === '[[' ? griglia(x) : x; }); }
function testo(s, st) { return h('div', { style: 'white-space:pre-line;line-height:1.55;overflow-x:auto;' + (st || '') }, ricco(s)); }
function riga(L) { return h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center' }, L.filter(Boolean)); }
function bott(t, fn, prim) { return h('button', { class: 'eb' + (prim ? ' prim' : ''), text: t, onclick: fn }); }
function data() { var d = new Date(); return d.getDate() + '/' + (d.getMonth() + 1); }
function storico(n, esito, ms) { var s = leggi(KSTO, []); s.push({ d: data(), n: n, e: esito, m: Math.round(ms / 60000) }); scrivi(KSTO, s.slice(-30)); }
function ripasso(L) { return h('div', { class: 'nt', style: 'margin-top:8px' }, ['Per ripassare: '].concat(L.map(function (b) { return h('a', { href: '#m/algebra2/' + b + '/disp', style: 'margin-right:10px', text: 'Blocco ' + b.slice(1) }); }))); }
/* pulsante che si preme due volte: la prima dice che cosa succede (chiedi() = '' se non c'è niente da chiedere) */
function sicuro(t, chiedi, fn, prim) { return h('button', { class: 'eb' + (prim ? ' prim' : ''), text: t, onclick: function (ev) { var b = ev.currentTarget, d = b.dataset.si ? '' : chiedi(); if (!d) { fn(); return; } b.dataset.si = '1'; b.textContent = d; if (g.SITO && g.SITO.annuncia) g.SITO.annuncia(d); } }); }
function esci(chiave, st, upd) { return sicuro('Abbandona', function () { return 'Sicuro? Perdi questa prova'; }, function () { scrivi(chiave, null); upd(null); }); }
var or = null;
/* conto alla rovescia; scaduto() una volta sola */
function orologio(st, min, scaduto) { clearInterval(or); var n = h('span', { style: 'font-size:20px;font-variant-numeric:tabular-nums' }), fatto = false; function agg() { var r = min * 60000 - (Date.now() - st.t0); n.textContent = r >= 0 ? '⏱ ' + tempo(r) : '⏱ tempo scaduto da ' + tempo(-r); n.style.color = r < 0 ? 'var(--rv)' : r < min * 5000 ? 'var(--ac)' : ''; if (r < 0 && scaduto && !fatto) { fatto = true; clearInterval(or); setTimeout(scaduto, 0); } } agg(); or = setInterval(function () { if (!n.isConnected) { clearInterval(or); return; } agg(); }, 1000); return n; }

/* domande di un problema. fase: 'testo' solo le richieste, 'risposte' si scelgono i risultati, 'voto' con le soluzioni e la spunta "giustificato" */
function domande(e, r, gi, fase, cambia) {
 return h('div', {}, e.domande.map(function (q, i) {
  var ok = r[i] === q.ok, segno = fase === 'voto' ? (r[i] === undefined ? '➖ ' : ok ? '✅ ' : '❌ ') : '', L = [h('div', { style: 'margin-bottom:4px;line-height:1.5' }, ricco(segno + '(' + 'ABCDEFG'[i] + ') ' + q.d))];
  if (fase !== 'testo') q.o.forEach(function (x, k) { L.push(h('button', { class: 'eb' + (r[i] === k ? ' on' : ''), 'aria-pressed': r[i] === k ? 'true' : 'false', style: fase === 'voto' ? (k === q.ok ? 'border-color:var(--ok)' : r[i] === k ? 'border-color:var(--rv)' : '') : '', onclick: function () { if (fase === 'voto') return; if (r[i] === k) delete r[i]; else r[i] = k; cambia(); } }, ricco(x))); });
  if (fase === 'voto') { L.push(testo(q.s, 'margin:6px 0;color:var(--mu)')); if (ok) { var c = h('input', { type: 'checkbox' }); c.checked = !!gi[i]; c.onchange = function () { gi[i] = c.checked; cambia(); }; L.push(h('label', { style: 'display:flex;gap:8px;align-items:center;cursor:pointer' }, [c, h('span', { text: 'Sul foglio ho giustificato i passaggi' })])); } }
  return h('div', { style: 'margin:12px 0' }, L);
 }));
}
function riuscito(q) { return q >= 11; }
function manda(opts, tipo, ok) { if (opts.onResult) opts.onResult('atlas-b15-' + tipo + '-1', ok); }

/* ================= scritto ================= */
function toolScritto(el, opts) {
 var st = leggi(KSIM, null), box = h('div', { class: 'fis' }); el.appendChild(box);
 function salva() { scrivi(KSIM, st); }
 function E() { return st.vera !== undefined ? P.VERE[st.vera].e : P.scritto(st.semi); }
 function nuova(q) { st = Object.assign(q, { t0: Date.now(), fase: 'testo', q: 0, r: [{}, {}], g: [{}, {}] }); salva(); upd(); }
 function upd(tieni) { clearInterval(or); var y = g.scrollY; box.innerHTML = ''; if (!st) inizio(); else ({ testo: faseTesto, risposte: faseRisposte, voto: faseVoto })[st.fase](E()); if (tieni) g.scrollTo(0, y); }
 function via() { st = null; upd(); }
 function inizio() {
  var sto = leggi(KSTO, []), a = p('pan', [h('h3', { text: 'Compitino nuovo' }), testo('Due esercizi in 2 ore, come il secondo compitino del 26/05/2026: il primo su autovalori, matrici simmetriche o isometrie, il secondo su una conica o una quadrica. Si risolve su carta, motivando ogni risposta, senza calcolatrice né appunti.\nDopo la consegna segni i risultati e leggi gli svolgimenti. Un risultato conta solo se sul foglio è giustificato.', 'margin-bottom:10px'), bott('Inizia: 2 ore', function () { nuova({ semi: [seme(), seme()] }); }, true)]);
  var b = p('pan', [h('h3', { text: 'La prova vera' }), testo('È l\'unico secondo compitino che abbiamo. Tienilo per quando hai finito i blocchi: rifarlo la seconda volta vale meno.', 'margin-bottom:10px')].concat(P.VERE.map(function (v, i) { return bott(v.n, function () { nuova({ vera: i }); }); })));
  if (sto.length) { b.appendChild(h('h3', { text: 'Le tue prove', style: 'margin-top:14px' })); b.appendChild(h('ul', { style: 'margin:0;padding-left:20px;line-height:1.6' }, sto.slice(-8).reverse().map(function (x) { return h('li', { text: x.d + ': ' + x.n + ', ' + x.e + ', in ' + x.m + ' minuti.' }); }))); }
  box.appendChild(h('div', { class: 'grid' }, [a, b]));
 }
 function testa(L, clock) { box.appendChild(h('div', { class: 'pan' + (clock ? ' clock' : ''), style: 'margin-bottom:10px' }, [riga(L)])); }
 function faseTesto(L) {
  var e = L[st.q]; testa([h('b', { text: 'Compitino' }), orologio(st, DUR), bott('Consegna', function () { st.fine = Date.now(); st.fase = 'risposte'; salva(); upd(); g.scrollTo(0, 0); }, true)], true);
  box.appendChild(p('pan', [h('div', { style: 'margin-bottom:8px' }, L.map(function (_, i) { var b = bott('Esercizio ' + (i + 1), function () { st.q = i; salva(); upd(true); }); if (i === st.q) b.className += ' on'; return b; })), h('h3', { text: 'Esercizio ' + (st.q + 1) }), testo(e.testo, 'font-size:17px'), domande(e, {}, {}, 'testo')])); box.appendChild(h('div', { style: 'margin-top:10px' }, [esci(KSIM, st, via)]));
 }
 function faseRisposte(L) {
  testa([h('span', { text: 'Segna i risultati che hai scritto sul foglio, senza rifare i conti. Se non hai risposto lascia vuoto.' }), bott('Correggi', function () { st.fase = 'voto'; salva(); upd(); g.scrollTo(0, 0); }, true), bott('Torna al testo', function () { st.t0 += Date.now() - st.fine; delete st.fine; st.fase = 'testo'; salva(); upd(); })]);
  L.forEach(function (e, i) { box.appendChild(h('div', { class: 'pan', style: 'margin-bottom:10px' }, [h('h3', { text: 'Esercizio ' + (i + 1) }), testo(e.testo), domande(e, st.r[i], st.g[i], 'risposte', function () { salva(); upd(true); })])); });
 }
 function faseVoto(L) {
  var Q = L.map(function (e, i) { return P.punti(e, st.r[i], st.g[i]); }), tot = Math.round((Q[0] + Q[1]) * 2) / 2, ms = st.fine - st.t0;
  testa([h('b', { text: num(tot) + ' punti su 30' }), h('span', { text: 'Tempo: ' + Math.round(ms / 60000) + ' minuti.' }), bott('Salva ed esci', function () { storico(st.vera !== undefined ? P.VERE[st.vera].n.toLowerCase() : 'compitino', num(tot) + ' su 30', ms); L.forEach(function (e, i) { manda(opts, e.tipo, riuscito(Q[i])); }); scrivi(KSIM, null); via(); g.scrollTo(0, 0); }, true)]);
  box.appendChild(h('div', { class: 'nt', style: 'margin:0 0 8px', text: 'Leggi gli svolgimenti e spunta solo ciò che hai giustificato davvero: il punteggio si aggiorna. 15 punti a esercizio divisi in parti uguali: è una stima nostra, il punteggio vero di ogni domanda non lo conosciamo.' }));
  L.forEach(function (e, i) { box.appendChild(h('div', { class: 'pan', style: 'margin-bottom:10px' }, [h('h3', { text: 'Esercizio ' + (i + 1) + ': ' + num(Math.round(Q[i] * 10) / 10) + ' punti' }), testo(e.testo), domande(e, st.r[i], st.g[i], 'voto', function () { salva(); upd(true); }), ripasso(RIP[e.tipo])])); });
 }
 upd();
}

/* ================= allenamento per tipo ================= */
function toolTipo(tipo) { return function (el, opts) {
 var box = h('div', { class: 'fis' }), e, r, gi, fase, pt = { ok: 0, tot: 0 }; el.appendChild(box); function nuovo() { e = P.genera(tipo, seme()); r = {}; gi = {}; fase = 'risposte'; upd(); }
 function upd() {
  var y = g.scrollY; box.innerHTML = ''; var giuste = e.domande.filter(function (q, i) { return r[i] === q.ok; }).length, L = [h('h3', { text: e.titolo }), testo(e.testo, 'font-size:17px'), domande(e, r, gi, fase, upd)];
  L.push(riga([fase === 'risposte' ? bott('Correggi', function () { var n = e.domande.filter(function (q, i) { return !q.bonus && r[i] !== q.ok; }).length; fase = 'voto'; pt.tot++; if (!n) pt.ok++; manda(opts, tipo, !n); upd(); }, true) : bott('Altro esercizio', nuovo, true), fase === 'risposte' ? bott('Cambia esercizio', nuovo) : h('span', { text: 'Giuste ' + giuste + ' su ' + e.domande.length + '.' }), pt.tot ? h('span', { class: 'nt', text: 'Esercizi senza errori: ' + pt.ok + ' su ' + pt.tot }) : null]));
  if (fase === 'voto') L.push(ripasso(RIP[tipo])); box.appendChild(p('pan', L)); g.scrollTo(0, y);
 }
 nuovo();
}; }

var TOOLS = [{ id: 'scritto', title: 'Compitino di 2 ore', units: [] }].concat(P.TIPI.map(function (t, i) { return { id: t, title: 'Allenamento: ' + P.NOMI[t].charAt(0).toLowerCase() + P.NOMI[t].slice(1), units: ['sim-' + (i + 1)] }; }));
g.AtlasAlgB15 = { version: '1.0', tools: TOOLS, mount: function (el, opts) { opts = opts || {}; U.stile(); el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (P.TIPI.indexOf(opts.tool) >= 0 ? toolTipo(opts.tool) : toolScritto)(a, opts); },
 _core: { TOOLS: TOOLS, tempo: tempo, riuscito: riuscito, RIP: RIP, DUR: DUR } };
if (typeof module !== 'undefined') module.exports = g.AtlasAlgB15;
})(typeof window !== 'undefined' ? window : globalThis);
