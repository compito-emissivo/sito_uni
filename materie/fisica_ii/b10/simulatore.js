/* Fisica II · Blocco 10: SIMULATORE DELLO SCRITTO (window.AtlasFisII10). Tre esercizi in 3 ore, uno per parte del programma: è la forma più comune nelle prove di Meccanica 2016–2023,
 *  non un formato attuale confermato. Più un allenamento per ognuna delle tre parti. Il voto non si calcola: i punti cambiavano da prova a prova.
 *  Nelle prove vere si risponde con le lettere; qui si scrive il numero, che si può controllare, e la formula si confronta con lo svolgimento.
 * Stato in localStorage: si può ricaricare la pagina senza perdere la prova. Problemi in prove.js; controlli in tests/simulatore_fisica_ii_b10_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var P = g.FisIIProve || req('./prove.js'), U = g.FisUI || (req ? req('../../fisica/core/ui.js') : {});      // senza interfaccia (test, indice) restano i dati
var h = U.h, KSIM = 'sito_uni_fisii_b10_sim', KSTO = 'sito_uni_fisii_b10_storico', DUR = 180, MIN = 60000;
var RIP = { guscio: ['b2', 'b4'], cilindro: ['b4'], lastra: ['b4'], lineare: ['b2', 'b3'], coassiale: ['b7', 'b8'], resistivo: ['b5'], corona: ['b6', 'b7'], spira: ['b6', 'b7', 'b8'], traferro: ['b7', 'b8'], barretta: ['b8'], rampa: ['b8'], solenoide: ['b8'], rl: ['b8'], spostamento: ['b5', 'b9'] };
/* prove vere i cui tre esercizi sono già nei blocchi: [data, [[blocco, voce, nome]…]] */
var VERE = [['30/01/2019', [['b5', 'ex-190130-1', 'es. 1'], ['b7', 'ex-190130-2', 'es. 2'], ['b8', 'ex-190130-3', 'es. 3']]], ['18/07/2018', [['b3', 'ex-180718-1', 'es. 1'], ['b5', 'ex-180718-2', 'es. 2'], ['b8', 'ex-180718-3', 'es. 3']]], ['28/06/2017', [['b5', 'ex-170628-1', 'es. 1'], ['b7', 'ex-170628-2', 'es. 2'], ['b8', 'ex-170628-3', 'es. 3']]], ['7/06/2019', [['b2', 'ex-190607-1', 'es. 1.1'], ['b7', 'ex-190607-4', 'es. 1.2'], ['b4', 'ex-190607-2', 'es. 2'], ['b8', 'ex-190607-3', 'es. 3']]]];
function leggi(k, d) { try { var v = JSON.parse(g.localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }
function scrivi(k, v) { try { g.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* spazio pieno o vietato */ } }
function seme() { return 1 + Math.floor(Math.random() * 1e6); }
function minu(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
function due(n) { return (n < 10 ? '0' : '') + n; }
function tempo(ms) { var s = Math.max(0, Math.floor(ms / 1000)), o = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (o ? o + ':' + due(m) : m) + ':' + due(s % 60); }
/* testo con indici, esponenti e frazioni disegnati */
function testo(s, st) { return h('div', { style: 'white-space:pre-line;line-height:1.55;' + (st || ''), text: s }); }
function pan(L, st) { return h('div', { class: 'pan', style: st || 'margin-bottom:10px' }, L.filter(Boolean)); }
function riga(L) { return h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center' }, L.filter(Boolean)); }
function bott(t, fn, prim) { return h('button', { class: 'eb' + (prim ? ' prim' : ''), text: t, onclick: fn }); }
function data() { var d = new Date(); return d.getDate() + '/' + (d.getMonth() + 1); }
function ripasso(L) { return h('div', { class: 'nt', style: 'margin-top:8px' }, ['Per ripassare: '].concat(L.map(function (b) { return h('a', { href: '#m/fisica_ii/' + b + '/teoria', style: 'margin-right:10px', text: 'Blocco ' + b.slice(1) }); }))); }
/* pulsante che si preme due volte: la prima dice che cosa succede (chiedi() = '' se non c'è niente da chiedere) */
function sicuro(t, chiedi, fn, prim) { return h('button', { class: 'eb' + (prim ? ' prim' : ''), text: t, onclick: function (ev) { var b = ev.currentTarget, d = b.dataset.si ? '' : chiedi(); if (!d) { fn(); return; } b.dataset.si = '1'; b.textContent = d; if (g.SITO && g.SITO.annuncia) g.SITO.annuncia(d); } }); }
var or = null;
/* conto alla rovescia fino all'ora fine; scaduto() una volta sola */
function orologio(fine, dura, scaduto) { clearInterval(or); var n = h('span', { style: 'font-size:20px;font-variant-numeric:tabular-nums' }), fatto = false; function agg() { var r = fine - Date.now(); n.textContent = r >= 0 ? '⏱ ' + tempo(r) : '⏱ tempo scaduto da ' + tempo(-r); n.style.color = r < 0 ? 'var(--rv)' : r < dura * 5000 ? 'var(--ac)' : ''; if (r < 0 && scaduto && !fatto) { fatto = true; clearInterval(or); setTimeout(scaduto, 0); } } agg(); or = setInterval(function () { if (!n.isConnected) { clearInterval(or); return; } agg(); }, 1000); return n; }

var AIUTO = 'Scrivi il numero nell\'unità chiesta, con tre cifre: va bene se è entro il 2%. Esempi: 12,5 · 3,2·10^-4 · 3/4. Usa ε₀ = 8,854 · 10⁻¹² F/m e μ₀ = 4π · 10⁻⁷ T·m/A.';
/* una domanda. modo: 'testo' solo la richiesta, 'risposte' si scrive, 'voto' con lo svolgimento. giust = { v, fn } mostra la spunta "ricavato con le lettere" */
function domanda(q, nome, r, modo, scritto, giust) {
 var x = P.leggi(q, r), vuota = x === null, L = [], id = 'fisii-' + Math.random().toString(36).slice(2);
 L.push(h('div', { id: id, style: 'margin-bottom:6px;line-height:1.55', text: (modo === 'voto' ? (vuota ? '➖ ' : x.ok ? '✅ ' : '❌ ') : '') + nome + ' ' + q.d }));
 if (modo === 'risposte') {
  if (q.k === 's') { var B = q.o.map(function (o, k) { return h('button', { class: 'eb' + (r === k ? ' on' : ''), 'aria-pressed': r === k ? 'true' : 'false', text: o, onclick: function () { r = r === k ? undefined : k; B.forEach(function (b, j) { b.className = 'eb' + (r === j ? ' on' : ''); b.setAttribute('aria-pressed', r === j ? 'true' : 'false'); }); scritto(r); } }); }); L.push(h('div', { role: 'group', 'aria-labelledby': id }, B)); }
  else {
   var letto = h('span', { class: 'nt', style: 'margin:0', role: 'status', 'data-grezzo': '1' }), dico = function () { var y = P.leggi(q, i.value); letto.textContent = !y ? '' : y.errore || 'Leggo ' + y.mostra; letto.style.color = y && y.errore ? 'var(--rv)' : ''; };
   var i = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-labelledby': id, placeholder: 'numero', style: 'font:inherit;font-size:16px;width:190px;max-width:100%;min-height:44px;box-sizing:border-box;padding:6px 10px;border-radius:8px;border:1px solid var(--bd);background:var(--bg);color:var(--tx)' });
   i.value = r === undefined ? '' : r; i.oninput = function () { scritto(i.value); letto.textContent = ''; }; i.onchange = dico; L.push(riga([i, q.u ? h('span', { text: q.u }) : null, letto])); if (i.value) dico();
  }
 }
 if (modo === 'voto') {
  if (!vuota) L.push(h('div', { style: 'margin:4px 0;color:var(--mu)', text: 'Hai scritto: ' + (q.k === 's' ? q.o[r] : x.errore ? r + ' (non leggibile)' : x.mostra) + (!x.ok && x.segno ? ' – il valore è giusto, il segno no' : '') }));
  L.push(h('div', { style: 'margin:4px 0;font-weight:600', text: 'Risposta: ' + q.m })); L.push(testo(q.s, 'margin:4px 0;color:var(--mu)'));
  if (giust && x && x.ok) { var c = h('input', { type: 'checkbox' }); c.checked = !!giust.v; c.onchange = function () { giust.fn(c.checked); }; L.push(h('label', { style: 'display:flex;gap:8px;align-items:center;cursor:pointer;min-height:32px' }, [c, h('span', { text: 'Sul foglio l\'ho ricavato e motivato' })])); }
 }
 return h('div', { style: 'margin:14px 0' }, L);
}
function nomi(i) { return '(' + 'abcdefg'[i] + ')'; }
function manda(opts, tipo, ok) { if (opts.onResult) opts.onResult('atlas-b10-' + tipo + '-1', ok); }

/* ================= scritto completo ================= */
function toolScritto(el, opts) {
 var st = leggi(KSIM, null), box = h('div', { class: 'fis' }); el.appendChild(box);
 if (st && !({ testo: 1, risposte: 1, voto: 1 })[st.fase]) st = null;
 function salva() { scrivi(KSIM, st); }
 function upd(tieni) { clearInterval(or); var y = g.scrollY; box.innerHTML = ''; if (!st) inizio(); else ({ testo: faseTesto, risposte: faseRisposte, voto: faseVoto })[st.fase](); if (tieni) g.scrollTo(0, y); }
 function vai() { salva(); upd(); g.scrollTo(0, 0); }
 function via() { scrivi(KSIM, null); st = null; upd(); g.scrollTo(0, 0); }
 function esci() { return sicuro('Abbandona', function () { return 'Sicuro? Perdi questa prova'; }, via); }
 function testa(L, clock) { box.appendChild(h('div', { class: 'pan' + (clock ? ' clock' : ''), style: 'margin-bottom:10px' }, [riga(L)])); }
 function inizio() {
  var sto = leggi(KSTO, []);
  var a = pan([h('h3', { text: 'Prova nuova' }), testo('Tre esercizi in 3 ore: elettrostatica, correnti e campo magnetico, induzione. Si risolvono su carta, prima con le lettere e poi con i numeri. Dopo la consegna copi qui i risultati.\nNiente libri né appunti. Tieni pronti fogli bianchi e calcolatrice.', 'margin-bottom:10px'), bott('Inizia: 3 ore', function () { st = { s: [seme(), seme(), seme()], r: [{}, {}, {}], g: [{}, {}, {}], q: 0, fine: Date.now() + DUR * MIN, fase: 'testo' }; vai(); }, true)], '');
  var b = pan([h('h3', { text: 'Che cosa è vero e che cosa no' }), testo('Le prove di Meccanica raccolte, dal 2016 al 2023, duravano 3 ore e avevano quasi sempre tre esercizi. Un formato più recente non lo conosciamo: controlla sulla pagina del tuo corso, anche per la calcolatrice e la soglia per l\'orale.\nI testi sono costruiti per il sito. Le prove vere chiedono formule con le lettere e sono spesso più lunghe: qui metti i numeri perché si possano controllare. I punti cambiavano ogni volta, perciò non c\'è un voto.', 'margin-bottom:8px'), h('h3', { text: 'Prove vere' }), testo('Gli esercizi di queste prove sono nei blocchi, riscritti con parole nostre. Falli di fila per una prova intera.', 'margin-bottom:4px'), h('ul', { style: 'margin:0;padding-left:20px;line-height:1.9' }, VERE.map(function (x) { return h('li', {}, [x[0] + ': '].concat(x[1].map(function (y) { return h('a', { href: '#m/fisica_ii/' + y[0] + '/q/' + y[1], style: 'margin-right:12px', text: y[2] }); }))); }))], '');
  if (sto.length) { b.appendChild(h('h3', { text: 'Le tue prove', style: 'margin-top:14px' })); b.appendChild(h('ul', { style: 'margin:0;padding-left:20px;line-height:1.6' }, sto.slice(-8).reverse().map(function (x) { return h('li', { text: x.d + ': risposte giuste ' + x.a + ' su ' + x.n + ', esercizi completi ' + x.b + ' su 3.' }); }))); }
  box.appendChild(h('div', { class: 'grid' }, [a, b]));
 }
 function faseTesto() {
  var L = P.prova(st.s), e = L[st.q];
  testa([h('b', { text: 'Scritto' }), orologio(st.fine, DUR), sicuro('Consegna', function () { return Date.now() < st.fine ? 'Sicuro? Hai ancora tempo' : ''; }, function () { st.cons = Date.now(); st.fase = 'risposte'; vai(); }, true)], true);
  box.appendChild(pan([h('div', { style: 'margin-bottom:8px' }, L.map(function (_, i) { var b = bott('Esercizio ' + (i + 1), function () { st.q = i; salva(); upd(true); }); b.setAttribute('aria-pressed', i === st.q ? 'true' : 'false'); if (i === st.q) b.className += ' on'; return b; })), h('h3', { text: 'Esercizio ' + (st.q + 1) }), testo(e.testo, 'font-size:17px'), h('div', {}, e.domande.map(function (q, i) { return domanda(q, nomi(i), undefined, 'testo'); })), h('div', { class: 'nt', text: 'Risolvi su carta. I risultati si scrivono dopo la consegna.' })]));
  box.appendChild(esci());
 }
 function faseRisposte() {
  testa([h('span', { text: 'Copia i risultati dal foglio, senza rifare i conti. Se non hai risposto lascia vuoto.' }), bott('Correggi', function () { st.fase = 'voto'; vai(); }, true), bott('Torna al testo', function () { st.fine += Date.now() - st.cons; delete st.cons; st.fase = 'testo'; vai(); })]);
  box.appendChild(h('div', { class: 'nt', style: 'margin:0 0 8px', 'data-grezzo': '1', text: AIUTO }));
  P.prova(st.s).forEach(function (e, j) { box.appendChild(pan([h('h3', { text: 'Esercizio ' + (j + 1) }), testo(e.testo), h('div', {}, e.domande.map(function (q, i) { return domanda(q, nomi(i), st.r[j][i], 'risposte', function (v) { st.r[j][i] = v; salva(); }); }))])); });
 }
 function faseVoto() {
  var L = P.prova(st.s), C = L.map(function (e, j) { return P.completo(e, st.r[j], st.g[j]); }), G = L.map(function (e, j) { return P.giuste(e, st.r[j]); }), n = C.filter(Boolean).length, som = function (V) { return V.reduce(function (a, b) { return a + b; }, 0); }, tot = som(L.map(function (e) { return e.domande.length; }));
  testa([h('b', { text: 'Risposte giuste ' + som(G) + ' su ' + tot + ' · esercizi completi ' + n + ' su 3' }), bott('Salva ed esci', function () { var s = leggi(KSTO, []); s.push({ d: data(), a: som(G), n: tot, b: n }); scrivi(KSTO, s.slice(-30)); L.forEach(function (e, j) { manda(opts, e.tipo, C[j]); }); via(); }, true)]);
  box.appendChild(h('div', { class: 'nt', style: 'margin:0 0 8px', text: 'Un esercizio è completo se tutte le risposte sono giuste e sul foglio le hai ricavate. Confronta la tua formula con quella dello svolgimento, e spunta solo ciò che hai motivato davvero.' }));
  L.forEach(function (e, j) { box.appendChild(pan([h('h3', { text: 'Esercizio ' + (j + 1) + ': ' + minu(e.titolo) + (C[j] ? ', completo' : ', giuste ' + G[j] + ' su ' + e.domande.length) }), testo(e.testo), h('div', {}, e.domande.map(function (q, i) { return domanda(q, nomi(i), st.r[j][i], 'voto', null, { v: st.g[j][i], fn: function (v) { st.g[j][i] = v; salva(); upd(true); } }); })), ripasso(RIP[e.fam])])); });
 }
 upd();
}

/* ================= allenamenti: un esercizio alla volta, senza ripetere un problema finché non sono usciti tutti ================= */
function toolTipo(tipo) { return function (el, opts) {
 var box = h('div', { class: 'fis' }), e, r, fase, giro = [], pt = { ok: 0, tot: 0 }; el.appendChild(box);
 function nuovo() { if (!giro.length) giro = Object.keys(P.PROVE[tipo]).sort(function () { return Math.random() - 0.5; }); e = P.esercizio(tipo, seme(), giro.pop()); r = {}; fase = 'risposte'; upd(); }
 function upd() {
  var y = g.scrollY, n = P.giuste(e, r), tot = e.domande.length; box.innerHTML = '';
  box.appendChild(pan([h('h3', { text: e.titolo }), testo(e.testo, 'font-size:17px'), fase === 'risposte' ? h('div', { class: 'nt', 'data-grezzo': '1', text: AIUTO }) : null, h('div', {}, e.domande.map(function (q, i) { return domanda(q, nomi(i), r[i], fase, function (v) { r[i] = v; }); })), riga([fase === 'risposte' ? bott('Correggi', function () { var ok = P.giuste(e, r) === tot; fase = 'voto'; pt.tot++; if (ok) pt.ok++; manda(opts, tipo, ok); upd(); }, true) : bott('Altro esercizio', nuovo, true), fase === 'risposte' ? bott('Cambia esercizio', nuovo) : h('span', { text: 'Giuste ' + n + ' su ' + tot + '.' }), pt.tot ? h('span', { class: 'nt', style: 'margin:0', text: 'Esercizi senza errori: ' + pt.ok + ' su ' + pt.tot }) : null]), fase === 'voto' ? ripasso(RIP[e.fam]) : null])); g.scrollTo(0, y);
 }
 nuovo();
}; }

var TOOLS = [{ id: 'scritto', title: 'Scritto di 3 ore', units: [] }].concat(P.TIPI.map(function (t, i) { return { id: t, title: 'Allenamento: ' + minu(P.NOMI[t]), units: ['sim-' + (i + 1)] }; }));
g.AtlasFisII10 = { version: '1.0', tools: TOOLS, mount: function (el, opts) { opts = opts || {}; U.stile(); el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (P.TIPI.indexOf(opts.tool) >= 0 ? toolTipo(opts.tool) : toolScritto)(a, opts); },
 _core: { TOOLS: TOOLS, tempo: tempo, RIP: RIP, VERE: VERE, DUR: DUR } };
if (typeof module !== 'undefined') module.exports = g.AtlasFisII10;
})(typeof window !== 'undefined' ? window : globalThis);
