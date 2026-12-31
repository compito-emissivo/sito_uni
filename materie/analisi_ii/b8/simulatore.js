/* Analisi II · Blocco 8: SIMULATORE DELLO SCRITTO (window.AtlasAnII8). Formato dal programma 2025/26:
 *  prima parte   – 8 domande in 1 ora, solo la risposta; per passare alla seconda servono almeno 5 giuste
 *  seconda parte – 4 esercizi motivati in 2 ore; sufficienza piena con almeno 2 esercizi completi
 * più un allenamento sulle domande brevi e uno per ogni tipo di esercizio. Il voto non si calcola: il programma non dice i punti.
 * Stato in localStorage: si può ricaricare la pagina senza perdere la prova. Problemi in prove.js; controlli in tests/simulatore_analisi_ii_b8_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var P = g.AnIIProve || req('./prove.js'), U = g.FisUI || (req ? req('../../fisica/core/ui.js') : {});      // senza interfaccia (test, indice) restano i dati
var h = U.h, KSIM = 'sito_uni_anii_b8_sim', KSTO = 'sito_uni_anii_b8_storico', KTE = 'sito_uni_anii_b8_temi', DUR1 = 60, DUR2 = 120, MIN = 60000;
var RIP = { curve: ['b1'], derivate: ['b2'], estremi: ['b3'], campi: ['b4'], doppi: ['b5'], tripli: ['b5'], conservativi: ['b6'], superfici: ['b7'], massimi: ['b3', 'b2'], integrali: ['b5'], lavoro: ['b6', 'b1'], flussi: ['b7', 'b4'] };
/* esercizi di prove vere già nei blocchi: utili per gli argomenti, non per il formato */
var VERE = [['b1', 'ex-17c2-3', 'curve, 2017/18'], ['b2', 'ex-23-1', 'un limite, 2023'], ['b3', 'ex-23-2', 'massimi e minimi, 2023'], ['b5', 'ex-23-3', 'un integrale triplo, 2023'], ['b5', 'ex-17c2-1', 'un integrale doppio, 2017/18'], ['b6', 'ex-18a3-4', 'un lavoro con parametro, 2018'], ['b7', 'ex-23-4', 'il flusso di un rotore, 2023']];
function leggi(k, d) { try { var v = JSON.parse(g.localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }
function scrivi(k, v) { try { g.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* spazio pieno o vietato */ } }
function seme() { return 1 + Math.floor(Math.random() * 1e6); }
function semi(n) { var L = []; while (L.length < n) L.push(seme()); return L; }
function minu(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
function due(n) { return (n < 10 ? '0' : '') + n; }
function tempo(ms) { var s = Math.max(0, Math.floor(ms / 1000)), o = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (o ? o + ':' + due(m) : m) + ':' + due(s % 60); }
/* testo con indici, esponenti e frazioni disegnati */
function testo(s, st) { return h('div', { style: 'white-space:pre-line;line-height:1.55;' + (st || ''), text: s }); }
function pan(L, st) { return h('div', { class: 'pan', style: st || 'margin-bottom:10px' }, L.filter(Boolean)); }
function riga(L) { return h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center' }, L.filter(Boolean)); }
function bott(t, fn, prim) { return h('button', { class: 'eb' + (prim ? ' prim' : ''), text: t, onclick: fn }); }
function data() { var d = new Date(); return d.getDate() + '/' + (d.getMonth() + 1); }
function ripasso(L) { return h('div', { class: 'nt', style: 'margin-top:8px' }, ['Per ripassare: '].concat(L.map(function (b) { return h('a', { href: '#m/analisi_ii/' + b + '/teoria', style: 'margin-right:10px', text: 'Blocco ' + b.slice(1) }); }))); }
/* pulsante che si preme due volte: la prima dice che cosa succede (chiedi() = '' se non c'è niente da chiedere) */
function sicuro(t, chiedi, fn, prim) { return h('button', { class: 'eb' + (prim ? ' prim' : ''), text: t, onclick: function (ev) { var b = ev.currentTarget, d = b.dataset.si ? '' : chiedi(); if (!d) { fn(); return; } b.dataset.si = '1'; b.textContent = d; if (g.SITO && g.SITO.annuncia) g.SITO.annuncia(d); } }); }
var or = null;
/* conto alla rovescia fino all'ora fine; scaduto() una volta sola */
function orologio(fine, dura, scaduto) { clearInterval(or); var n = h('span', { style: 'font-size:20px;font-variant-numeric:tabular-nums' }), fatto = false; function agg() { var r = fine - Date.now(); n.textContent = r >= 0 ? '⏱ ' + tempo(r) : '⏱ tempo scaduto da ' + tempo(-r); n.style.color = r < 0 ? 'var(--rv)' : r < dura * 5000 ? 'var(--ac)' : ''; if (r < 0 && scaduto && !fatto) { fatto = true; clearInterval(or); setTimeout(scaduto, 0); } } agg(); or = setInterval(function () { if (!n.isConnected) { clearInterval(or); return; } agg(); }, 1000); return n; }

var AIUTO = 'Numeri: 3/4, −2π, 5√2. Vettori: (1, −2, 3/4). Puoi scrivere pi al posto di π, radq(2) al posto di √2, x^2 al posto di x². Scrivi il valore esatto, non quello arrotondato.';
/* una domanda. modo: 'testo' solo la richiesta, 'risposte' si scrive, 'voto' con lo svolgimento. giust = { v, fn } mostra la spunta "motivato" */
function domanda(q, nome, r, modo, scritto, giust) {
 var x = P.leggi(q, r), vuota = x === null, L = [], id = 'anii-' + Math.random().toString(36).slice(2);
 L.push(h('div', { id: id, style: 'margin-bottom:6px;line-height:1.55', text: (modo === 'voto' ? (vuota ? '➖ ' : x.ok ? '✅ ' : '❌ ') : '') + nome + ' ' + q.d }));
 if (modo === 'risposte') {
  if (q.k === 's') { var B = q.o.map(function (o, k) { return h('button', { class: 'eb' + (r === k ? ' on' : ''), 'aria-pressed': r === k ? 'true' : 'false', text: o, onclick: function () { r = r === k ? undefined : k; B.forEach(function (b, j) { b.className = 'eb' + (r === j ? ' on' : ''); b.setAttribute('aria-pressed', r === j ? 'true' : 'false'); }); scritto(r); } }); }); L.push(h('div', { role: 'group', 'aria-labelledby': id }, B)); }
  else {
   var letto = h('span', { class: 'nt', style: 'margin:0', role: 'status', 'data-grezzo': '1' }), dico = function () { var y = P.leggi(q, i.value); letto.textContent = !y ? '' : y.errore || (q.k === 'f' ? 'Formula letta.' : 'Leggo ' + y.mostra); letto.style.color = y && y.errore ? 'var(--rv)' : ''; };
   var i = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-labelledby': id, placeholder: q.k === 'v' ? '(…, …)' : q.k === 'f' ? 'formula in x e y' : 'risposta', style: 'font:inherit;font-size:16px;width:260px;max-width:100%;min-height:44px;box-sizing:border-box;padding:6px 10px;border-radius:8px;border:1px solid var(--bd);background:var(--bg);color:var(--tx)' });
   i.value = r === undefined ? '' : r; i.oninput = function () { scritto(i.value); letto.textContent = ''; }; i.onchange = dico; L.push(riga([i, letto])); if (i.value) dico();
  }
 }
 if (modo === 'voto') {
  if (!vuota) L.push(h('div', { style: 'margin:4px 0;color:var(--mu)', text: 'Hai scritto: ' + (q.k === 's' ? q.o[r] : r) + (x.errore ? ' (non leggibile)' : '') }));
  L.push(h('div', { style: 'margin:4px 0;font-weight:600', text: 'Risposta: ' + q.m })); L.push(testo(q.s, 'margin:4px 0;color:var(--mu)'));
  if (giust && x && x.ok) { var c = h('input', { type: 'checkbox' }); c.checked = !!giust.v; c.onchange = function () { giust.fn(c.checked); }; L.push(h('label', { style: 'display:flex;gap:8px;align-items:center;cursor:pointer;min-height:32px' }, [c, h('span', { text: 'Sul foglio ho motivato i passaggi' })])); }
 }
 return h('div', { style: 'margin:14px 0' }, L);
}
function nomi(i) { return '(' + 'abcdef'[i] + ')'; }
function manda(opts, tipo, ok) { if (opts.onResult) opts.onResult('atlas-b8-' + tipo + '-1', ok); }

/* ================= scritto completo ================= */
function toolScritto(el, opts) {
 var st = leggi(KSIM, null), box = h('div', { class: 'fis' }); el.appendChild(box);
 if (st && !({ p1: 1, esito1: 1, p2: 1, risposte: 1, voto: 1 })[st.fase]) st = null;
 function salva() { scrivi(KSIM, st); }
 function upd(tieni) { clearInterval(or); var y = g.scrollY; box.innerHTML = ''; if (!st) inizio(); else ({ p1: fase1, esito1: esito1, p2: fase2, risposte: faseRisposte, voto: faseVoto })[st.fase](); if (tieni) g.scrollTo(0, y); }
 function vai() { salva(); upd(); g.scrollTo(0, 0); }
 function via() { scrivi(KSIM, null); st = null; upd(); g.scrollTo(0, 0); }
 function esci() { return sicuro('Abbandona', function () { return 'Sicuro? Perdi questa prova'; }, via); }
 function testa(L, clock) { box.appendChild(h('div', { class: 'pan' + (clock ? ' clock' : ''), style: 'margin-bottom:10px' }, [riga(L)])); }
 function inizio() {
  var sto = leggi(KSTO, []);
  var a = pan([h('h3', { text: 'Prova nuova' }), testo('Prima parte: 8 domande in 1 ora. Scrivi solo la risposta. Con almeno 5 giuste passi alla seconda.\nSeconda parte: 4 esercizi in 2 ore, da risolvere su carta motivando i passaggi. Per la sufficienza piena ne servono almeno 2 completi.\nNiente libri, appunti o calcolatrici grafiche. Tieni pronti i fogli bianchi.', 'margin-bottom:10px'), bott('Inizia la prima parte: 1 ora', function () { st = { s1: semi(8), s2: semi(4), r1: {}, r2: [{}, {}, {}, {}], g: [{}, {}, {}, {}], q: 0, fine1: Date.now() + DUR1 * MIN, fase: 'p1' }; salva(); upd(); g.scrollTo(0, 0); }, true)], '');
  var b = pan([h('h3', { text: 'Che cosa è vero e che cosa no' }), testo('Tempi, numero di domande e soglie vengono dal programma 2025/26. I testi sono inventati per il sito: di quell\'anno non abbiamo prove, quindi la difficoltà è una stima. Il programma non dice quanti punti vale ogni domanda, perciò qui non c\'è un voto.\nPoi c\'è l\'orale. Con almeno 20 allo scritto si può evitare, tranne per chi ha partecipato allo scritto tre o più volte.', 'margin-bottom:8px'), h('h3', { text: 'Esercizi di prove vere' }), testo('Sono del 2017/18 e del 2023, con un altro formato. Servono per gli argomenti.', 'margin-bottom:4px'), h('ul', { style: 'margin:0;padding-left:20px;line-height:1.9' }, VERE.map(function (x) { return h('li', {}, [h('a', { href: '#m/analisi_ii/' + x[0] + '/q/' + x[1], text: 'Blocco ' + x[0].slice(1) + ', ' + x[2] })]); }))], '');
  if (sto.length) { b.appendChild(h('h3', { text: 'Le tue prove', style: 'margin-top:14px' })); b.appendChild(h('ul', { style: 'margin:0;padding-left:20px;line-height:1.6' }, sto.slice(-8).reverse().map(function (x) { return h('li', { text: x.d + ': prima parte ' + x.a + ' su 8' + (x.b === null ? ', seconda non fatta.' : ', esercizi completi ' + x.b + ' su 4.') }); }))); }
  box.appendChild(h('div', { class: 'grid' }, [a, b]));
 }
 function vuote1() { var Q = P.prima(st.s1), n = 0, e = 0; Q.forEach(function (q, i) { var x = P.leggi(q, st.r1[i]); if (!x) n++; else if (x.errore) e++; }); return n || e ? 'Sicuro? ' + [n ? (n === 1 ? '1 domanda vuota' : n + ' domande vuote') : '', e ? (e === 1 ? '1 risposta non leggibile' : e + ' risposte non leggibili') : ''].filter(Boolean).join(', ') : ''; }
 function consegna1() { st.fine1 = Math.min(Date.now(), st.fine1); st.fase = 'esito1'; vai(); }
 function fase1() {
  testa([h('b', { text: 'Prima parte' }), orologio(st.fine1, DUR1, consegna1), sicuro('Consegna', vuote1, consegna1, true)], true);
  box.appendChild(h('div', { class: 'nt', style: 'margin:0 0 8px', 'data-grezzo': '1', text: AIUTO }));
  P.prima(st.s1).forEach(function (q, i) { box.appendChild(pan([domanda(q, (i + 1) + '.', st.r1[i], 'risposte', function (v) { st.r1[i] = v; salva(); })], 'margin-bottom:8px;padding-top:0;padding-bottom:0')); });
  box.appendChild(riga([sicuro('Consegna', vuote1, consegna1, true), esci()]));
 }
 function chiudi(b) { var e = P.esitoPrima(P.prima(st.s1), st.r1), s = leggi(KSTO, []); s.push({ d: data(), a: e.giuste, b: b }); scrivi(KSTO, s.slice(-30)); manda(opts, 'prima', e.passa); }
 function esito1() {
  var Q = P.prima(st.s1), e = P.esitoPrima(Q, st.r1);
  box.appendChild(pan([h('h3', { text: 'Prima parte: ' + e.giuste + ' su 8' }), testo(e.passa ? 'Bastano 5 risposte giuste: sei alla seconda parte. Le soluzioni le leggi alla fine.' : 'Ne servivano almeno 5: all\'esame ti fermeresti qui. Puoi leggere gli svolgimenti, oppure fare lo stesso la seconda parte per allenarti.', 'margin-bottom:10px'),
   riga([bott('Comincia la seconda parte: 2 ore', function () { st.fine2 = Date.now() + DUR2 * MIN; st.fase = 'p2'; vai(); }, e.passa), sicuro('Fermati e leggi gli svolgimenti', function () { return e.passa ? 'Sicuro? La seconda parte non si fa più' : ''; }, function () { st.solo1 = true; st.fase = 'voto'; vai(); }, !e.passa)])]));
 }
 function fase2() {
  var L = P.seconda(st.s2), e = L[st.q];
  testa([h('b', { text: 'Seconda parte' }), orologio(st.fine2, DUR2), bott('Consegna', function () { st.cons = Date.now(); st.fase = 'risposte'; vai(); }, true)], true);
  box.appendChild(pan([h('div', { style: 'margin-bottom:8px' }, L.map(function (_, i) { var b = bott('Esercizio ' + (i + 1), function () { st.q = i; salva(); upd(true); }); b.setAttribute('aria-pressed', i === st.q ? 'true' : 'false'); if (i === st.q) b.className += ' on'; return b; })), h('h3', { text: 'Esercizio ' + (st.q + 1) }), testo(e.testo, 'font-size:17px'), h('div', {}, e.domande.map(function (q, i) { return domanda(q, nomi(i), undefined, 'testo'); })), h('div', { class: 'nt', text: 'Risolvi su carta e motiva ogni passaggio. I risultati si scrivono dopo la consegna.' })]));
  box.appendChild(esci());
 }
 function faseRisposte() {
  testa([h('span', { text: 'Copia i risultati dal foglio, senza rifare i conti. Se non hai risposto lascia vuoto.' }), bott('Correggi', function () { st.fase = 'voto'; vai(); }, true), bott('Torna al testo', function () { st.fine2 += Date.now() - st.cons; delete st.cons; st.fase = 'p2'; vai(); })]);
  box.appendChild(h('div', { class: 'nt', style: 'margin:0 0 8px', 'data-grezzo': '1', text: AIUTO }));
  P.seconda(st.s2).forEach(function (e, j) { box.appendChild(pan([h('h3', { text: 'Esercizio ' + (j + 1) }), testo(e.testo), h('div', {}, e.domande.map(function (q, i) { return domanda(q, nomi(i), st.r2[j][i], 'risposte', function (v) { st.r2[j][i] = v; salva(); }); }))])); });
 }
 function faseVoto() {
  var Q = P.prima(st.s1), e1 = P.esitoPrima(Q, st.r1), L = st.solo1 ? [] : P.seconda(st.s2), C = L.map(function (e, j) { return P.completo(e, st.r2[j], st.g[j]); }), n = C.filter(Boolean).length;
  testa([h('b', { text: 'Prima parte ' + e1.giuste + ' su 8' + (st.solo1 ? '' : ' · esercizi completi ' + n + ' su 4') }), bott('Salva ed esci', function () { chiudi(st.solo1 ? null : n); L.forEach(function (e, j) { manda(opts, e.tipo, C[j]); }); via(); }, true)]);
  if (!st.solo1) box.appendChild(h('div', { class: 'nt', style: 'margin:0 0 8px', text: 'Un esercizio è completo se tutte le risposte sono giuste e sul foglio le hai motivate: leggi gli svolgimenti e spunta solo ciò che hai motivato davvero. ' + (n >= P.SOGLIA2 ? 'Con ' + n + ' completi la seconda parte ha la sufficienza piena.' : 'Per la sufficienza piena ne servono almeno 2.') + (e1.passa ? '' : ' All\'esame però la prima parte non ti avrebbe fatto arrivare qui.') }));
  L.forEach(function (e, j) { box.appendChild(pan([h('h3', { text: 'Esercizio ' + (j + 1) + ': ' + minu(e.titolo) + (C[j] ? ', completo' : '') }), testo(e.testo), h('div', {}, e.domande.map(function (q, i) { return domanda(q, nomi(i), st.r2[j][i], 'voto', null, { v: st.g[j][i], fn: function (v) { st.g[j][i] = v; salva(); upd(true); } }); })), ripasso(RIP[e.tipo])])); });
  box.appendChild(pan([h('h3', { text: 'Prima parte: svolgimenti' })].concat(Q.map(function (q, i) { return h('div', {}, [domanda(q, (i + 1) + '.', st.r1[i], 'voto'), ripasso(RIP[q.tema])]); }))));
 }
 upd();
}

/* ================= allenamenti ================= */
function toolPrima(el, opts) {
 var box = h('div', { class: 'fis' }), sel = leggi(KTE, P.TEMI).filter(function (t) { return P.TEMI.indexOf(t) >= 0; }), q, r, fase, pt = { ok: 0, tot: 0 }, giro = []; el.appendChild(box); if (!sel.length) sel = P.TEMI.slice();
 function nuova() { giro = giro.filter(function (t) { return sel.indexOf(t) >= 0; }); if (!giro.length) giro = sel.slice().sort(function () { return Math.random() - 0.5; }); q = P.domanda(giro.pop(), seme()); r = undefined; fase = 'risposte'; upd(); }
 function upd() {
  var y = g.scrollY; box.innerHTML = '';
  box.appendChild(pan([h('h3', { text: 'Una domanda alla volta: ' + minu(P.NOMI[q.tema]) }), domanda(q, '', r, fase, function (v) { r = v; }), riga([fase === 'risposte' ? bott('Correggi', function () { var x = P.leggi(q, r), ok = !!(x && x.ok); fase = 'voto'; pt.tot++; if (ok) pt.ok++; manda(opts, 'prima', ok); upd(); }, true) : bott('Altra domanda', nuova, true), fase === 'risposte' ? bott('Cambia domanda', nuova) : null, pt.tot ? h('span', { class: 'nt', style: 'margin:0', text: 'Giuste ' + pt.ok + ' su ' + pt.tot }) : null]), fase === 'voto' ? ripasso(RIP[q.tema]) : h('div', { class: 'nt', 'data-grezzo': '1', text: AIUTO })]));
  box.appendChild(pan([h('h3', { text: 'Argomenti' }), h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:4px 12px' }, P.TEMI.map(function (t) { var c = h('input', { type: 'checkbox' }); c.checked = sel.indexOf(t) >= 0; c.onchange = function () { var S = sel.filter(function (x) { return x !== t; }); if (c.checked) S.push(t); if (!S.length) { c.checked = true; return; } sel = S; scrivi(KTE, sel); }; return h('label', { style: 'display:flex;gap:8px;align-items:center;cursor:pointer;min-height:32px' }, [c, h('span', { text: P.NOMI[t] })]); }))]));
  g.scrollTo(0, y);
 }
 nuova();
}
function toolTipo(tipo) { return function (el, opts) {
 var box = h('div', { class: 'fis' }), e, r, fase, pt = { ok: 0, tot: 0 }; el.appendChild(box); function nuovo() { e = P.esercizio(tipo, seme()); r = {}; fase = 'risposte'; upd(); }
 function giuste() { return e.domande.filter(function (q, i) { var x = P.leggi(q, r[i]); return x && x.ok; }).length; }
 function upd() {
  var y = g.scrollY; box.innerHTML = '';
  box.appendChild(pan([h('h3', { text: e.titolo }), testo(e.testo, 'font-size:17px'), h('div', {}, e.domande.map(function (q, i) { return domanda(q, nomi(i), r[i], fase, function (v) { r[i] = v; }); })), riga([fase === 'risposte' ? bott('Correggi', function () { var ok = giuste() === e.domande.length; fase = 'voto'; pt.tot++; if (ok) pt.ok++; manda(opts, tipo, ok); upd(); }, true) : bott('Altro esercizio', nuovo, true), fase === 'risposte' ? bott('Cambia esercizio', nuovo) : h('span', { text: 'Giuste ' + giuste() + ' su ' + e.domande.length + '.' }), pt.tot ? h('span', { class: 'nt', style: 'margin:0', text: 'Esercizi senza errori: ' + pt.ok + ' su ' + pt.tot }) : null]), fase === 'voto' ? ripasso(RIP[tipo]) : h('div', { class: 'nt', 'data-grezzo': '1', text: AIUTO })])); g.scrollTo(0, y);
 }
 nuovo();
}; }

var TOOLS = [{ id: 'scritto', title: 'Scritto in due parti', units: [] }, { id: 'prima', title: 'Allenamento: domande della prima parte', units: ['sim-1'] }].concat(P.TIPI.map(function (t, i) { return { id: t, title: 'Allenamento: ' + minu(P.NOMI[t]), units: ['sim-' + (i + 2)] }; }));
g.AtlasAnII8 = { version: '1.0', tools: TOOLS, mount: function (el, opts) { opts = opts || {}; U.stile(); el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (P.TIPI.indexOf(opts.tool) >= 0 ? toolTipo(opts.tool) : opts.tool === 'prima' ? toolPrima : toolScritto)(a, opts); },
 _core: { TOOLS: TOOLS, tempo: tempo, RIP: RIP, VERE: VERE, DUR1: DUR1, DUR2: DUR2 } };
if (typeof module !== 'undefined') module.exports = g.AtlasAnII8;
})(typeof window !== 'undefined' ? window : globalThis);
