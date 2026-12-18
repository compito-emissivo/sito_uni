/* Chimica · Blocco 7: SIMULATORE D'ESAME (window.SimEsameB7) ed ESERCIZI CON DATI NUOVI (window.EserciziB7).
 * Formato dell'esame dalla slide 1 della prof ("Modalità di verifica finale"): A) test, 10 domande a risposta multipla,
 * fino a 10 punti, 20 minuti, punteggio minimo 6; B) 4 esercizi da 5 punti; voto = somma arrotondata per eccesso.
 * Scelte nostre, dichiarate nella pagina: 1 punto per risposta giusta e 0 per sbagliata o vuota (la slide non parla di
 * penalità); ogni esercizio vale 5 punti divisi in parti uguali fra le sue domande; la durata della parte B non è indicata
 * nella slide, la sceglie lo studente (proposta 2 ore).
 * Il test pesca dalle domande a risposta multipla dei Blocchi 1–6 con risposta verificata (a ≠ null), con quote per blocco
 * vicine a quelle dei test reali (esami_estratti.json: b1 25, b2 24, b6 22, b3 14, b4 9, b5 9 su 103).
 * Il compito pesca da b7/generatori.js: una pila, due problemi fra equilibri gassosi/pH/solubilità, uno fra
 * stechiometria/termochimica/soluzioni (come nei compiti reali: su 40 problemi 26 del Blocco 6, 13 dei Blocchi 3 e 5).
 * Lo stato della simulazione in corso è salvato nel browser (localStorage 'sito_uni_b7_sim'): si può ricaricare la pagina
 * o cambiare scheda senza perderla; il timer usa l'ora di fine, non un conto alla rovescia. Storico in 'sito_uni_b7_storico'.
 * Funzioni pure in _core, verificate in tests/simulatore_b7_test.js. */
(function (g) {
'use strict';
var G = g.GenB7;
if (!G && typeof require !== 'undefined') { require('./generatori.js'); G = g.GenB7; }

/* ======================= funzioni pure ======================= */
var QUOTE = { b1: 2, b2: 2, b3: 2, b4: 1, b5: 1, b6: 2 };
var GRUPPI = [['pila', 'pconc'], ['ph', 'gas', 'kps'], ['ph', 'gas', 'kps'], ['stech', 'hess', 'raoult']];
var DUR_TEST = 20, N_TEST = 10, MIN_TEST = 6;

function parseNum(s) {
 if (typeof s === 'number') return s;
 if (g.CompitoChimica) return g.CompitoChimica._core.parseNum(s);
 s = String(s || '').trim().replace(/\s+/g, '').replace(/−/g, '-').replace(',', '.');
 return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s) ? parseFloat(s) : NaN;
}
function shuffle(rnd, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function norm(t) { return String(t).toLowerCase().replace(/[^a-z0-9àèéìòù]/g, ''); }

/* domande disponibili: [{blocco, id, label, q}] con risposta verificata, senza testi doppi */
function poolTest(materia) {
 var out = [], visti = {};
 (materia.blocchi || []).forEach(function (b) {
  if (!QUOTE[b.id]) return;
  b.voci.forEach(function (v) {
   var q = b.quesiti[v.id];
   if (!q || q.a === null || q.a === undefined || (v.typ !== 'q' && v.typ !== 'ex')) return;
   var k = norm(q.t + '|' + q.o.join('|'));
   if (visti[k]) return; visti[k] = 1;
   out.push({ blocco: b.id, id: v.id, label: v.label, q: q });
  });
 });
 return out;
}
function scegliTest(rnd, pool) {
 var scelti = [];
 Object.keys(QUOTE).forEach(function (b) {
  var dis = shuffle(rnd, pool.filter(function (x) { return x.blocco === b; }));
  scelti = scelti.concat(dis.slice(0, QUOTE[b]));
 });
 if (scelti.length < N_TEST) {   // se un blocco ha poche domande, completa con le altre
  var resto = shuffle(rnd, pool.filter(function (x) { return scelti.indexOf(x) < 0; }));
  scelti = scelti.concat(resto.slice(0, N_TEST - scelti.length));
 }
 return shuffle(rnd, scelti).slice(0, N_TEST);
}
/* il compito completo di un seme: {seed, test:[...], problemi:[...]} */
function componi(seed, materia) {
 var rnd = G.rng(seed), test = materia ? scegliTest(rnd, poolTest(materia)) : [];
 var usate = [], fams = GRUPPI.map(function (gr) {
  var lib = gr.filter(function (f) { return usate.indexOf(f) < 0; }), f = lib[Math.floor(rnd() * lib.length)];
  usate.push(f); return f;
 });
 fams = shuffle(rnd, fams);
 var problemi = fams.map(function (f) { return G.genera(f, rnd); });
 return { seed: seed, test: test, problemi: problemi };
}
/* una risposta a un sottopunto: numero (stringa) o indice di scelta */
function giusta(r, x) {
 if (r.scelte) return x === r.v;
 var y = parseNum(x); if (typeof y !== 'number' || isNaN(y)) return false;
 var cand = [r.v].concat(r.alt || []);
 return cand.some(function (v) {
  var ys = r.segnoLibero ? [y, -y] : [y];
  return ys.some(function (z) { return r.abs !== undefined ? Math.abs(z - v) <= r.abs + 1e-12 : (v === 0 ? Math.abs(z) <= (r.tol || 0.01) : Math.abs(z - v) / Math.abs(v) <= (r.tol === undefined ? 0.01 : r.tol) + 1e-12); });
 });
}
function puntiProblema(p, risp) {
 var ok = p.r.filter(function (r) { return giusta(r, risp ? risp[r.k] : undefined); }).length;
 return p.punti * ok / p.r.length;
}
function puntiTest(test, risp) { return test.filter(function (t, i) { return risp && risp[i] === t.q.a; }).length; }
function voto(pt, pc) {
 var tot = pt + pc, v = Math.min(30, Math.ceil(tot - 1e-9));
 return { totale: tot, voto: v, testOk: pt >= MIN_TEST, esito: pt < MIN_TEST ? 'test sotto il minimo (6/10)' : v >= 18 ? 'sufficiente' : 'insufficiente' };
}

/* ======================= interfaccia ======================= */
function h(tag, a, kids) {
 var e = document.createElement(tag); a = a || {};
 Object.keys(a).forEach(function (k) { if (k === 'text') e.textContent = a[k]; else if (k === 'html') e.innerHTML = a[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), a[k]); else e.setAttribute(k, a[k]); });
 (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }); return e;
}
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
var CSS = '.b7{color:var(--tx)}.b7 .pan{background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:12px 14px;margin-bottom:12px}' +
 '.b7 h3{color:var(--hd);margin:0 0 6px}.b7 .nt{color:var(--mu);font-size:13px}.b7 .eb{border:1px solid var(--bd);background:#222b4d;color:var(--tx);border-radius:8px;padding:6px 10px;cursor:pointer;margin:3px 4px 3px 0;font:inherit;font-size:14px}' +
 '.b7 .eb.on{background:var(--ac);border-color:var(--ac);color:#fff}.b7 .eb.pr{border-color:var(--hd);font-weight:600}.b7 .eb:disabled{opacity:.6;cursor:default}' +
 '.b7 .tx{background:#0f1730;border:1px solid var(--bd);border-radius:8px;padding:8px 10px;margin:6px 0;font-size:15px;line-height:1.45}' +
 '.b7 .rq{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:6px 0;border-top:1px solid var(--bd)}.b7 .rq .l{flex:1;min-width:220px}.b7 input{width:140px}' +
 '.b7 .ok{color:var(--ok);font-weight:600}.b7 .no{color:var(--rv);font-weight:600}.b7 ol{margin:6px 0;padding-left:22px}.b7 li{margin:3px 0}' +
 '.b7 .clock{position:sticky;top:0;z-index:5;display:flex;justify-content:space-between;align-items:center;background:var(--card);border:1px solid var(--hd);border-radius:10px;padding:8px 12px;margin-bottom:10px}' +
 '.b7 .clock b{font-size:22px;font-variant-numeric:tabular-nums}.b7 .clock.poco b{color:var(--rv)}.b7 .op{display:block;width:100%;text-align:left}' +
 '.b7 .op.good{border-color:var(--ok);color:var(--ok)}.b7 .op.bad{border-color:var(--rv);color:var(--rv)}.b7 table{border-collapse:collapse;width:100%}.b7 td,.b7 th{border-bottom:1px solid var(--bd);padding:4px 6px;text-align:left;font-size:14px}' +
 '.b7 .voto{font-size:40px;font-weight:700;color:var(--hd)}';

function store() { try { return g.localStorage; } catch (e) { return null; } }
function leggi(k, d) { var s = store(); if (!s) return d; try { var v = JSON.parse(s.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }
function scrivi(k, v) { var s = store(); if (s) s.setItem(k, JSON.stringify(v)); }
var KSIM = 'sito_uni_b7_sim', KSTO = 'sito_uni_b7_storico';
function mmss(ms) { var s = Math.max(0, Math.round(ms / 1000)), hh = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return (hh ? hh + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(ss).padStart(2, '0'); }
function materia() { return g.SITO && g.SITO.byMateria && g.SITO.byMateria.chimica; }
function oggi() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function tolTxt(r) { return r.abs !== undefined ? '±' + String(r.abs).replace('.', ',') : '±' + Math.round((r.tol === undefined ? 0.01 : r.tol) * 1000) / 10 + ' %'; }

/* riga di una risposta: numerica o a scelta; cb(valore) a ogni modifica */
function rigaRisposta(r, iniziale, cb, bloccata) {
 var row = h('div', { class: 'rq' }), sel = iniziale;
 row.appendChild(h('div', { class: 'l', html: '<b>' + esc(r.k) + ')</b> ' + esc(r.lab) }));
 if (r.scelte) {
  var bs = r.scelte.map(function (s, i) {
   var b = h('button', { class: 'eb' + (sel === i ? ' on' : ''), text: s, onclick: function () { if (bloccata && bloccata()) return; sel = i; bs.forEach(function (x, j) { x.classList.toggle('on', j === i); }); cb(i); } });
   row.appendChild(b); return b;
  });
 } else {
  var inp = h('input', { inputmode: 'decimal', placeholder: 'valore', value: iniziale === undefined ? '' : iniziale });
  inp.addEventListener('input', function () { cb(inp.value); });
  row.appendChild(inp); row.appendChild(h('span', { class: 'nt', text: (r.u || '') + ' (' + tolTxt(r) + ')' }));
  row._inp = inp;
 }
 return row;
}

/* ----------------------------- SIMULATORE ----------------------------- */
var SIM_TOOLS = [{ id: 'sim', title: 'Simulazione d\'esame completa', units: ['sim-1'] }];
[1, 2, 3, 4, 5, 6].forEach(function (n) { SIM_TOOLS.push({ id: 'tb' + n, title: 'Test della simulazione: Blocco ' + n, units: ['sim-' + n], nascosto: true }); });

function mountSim(el, opts) {
 opts = opts || {}; el.innerHTML = '';
 var root = h('div', { class: 'b7' }); root.appendChild(h('style', { text: CSS })); el.appendChild(root);
 var corpo = h('div'); root.appendChild(corpo);
 var timer = null, n = 0;
 function report(tool, ok) { if (typeof opts.onResult === 'function') opts.onResult('atlas-b7-' + tool + '-' + (++n), ok); }
 function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
 function orologio(label, fine, scaduto) {
  var c = h('div', { class: 'clock' }), b = h('b');
  c.appendChild(h('span', { text: label })); c.appendChild(b);
  function tick() {
   if (!document.body.contains(c)) { stopTimer(); return; }
   var rest = fine - Date.now(); b.textContent = mmss(rest); c.classList.toggle('poco', rest < 5 * 60000);
   if (rest <= 0) { stopTimer(); scaduto(); }
  }
  stopTimer(); timer = setInterval(tick, 1000); setTimeout(tick, 0);
  b.textContent = mmss(fine - Date.now());
  return c;
 }
 var st = leggi(KSIM, null), C = null;
 function salva() { scrivi(KSIM, st); }
 function carica() { C = componi(st.seed, materia()); }

 function inizio() {
  stopTimer(); corpo.innerHTML = '';
  var p = h('div', { class: 'pan' });
  p.appendChild(h('h3', { text: '⏱ Simulazione d\'esame' }));
  p.appendChild(h('div', { html: 'Come l\'esame vero (slide 1 della prof, <i>Modalità di verifica finale</i>):<ol>' +
   '<li><b>Parte A – test</b>: 10 domande a risposta multipla in <b>20 minuti</b>, fino a 10 punti, <b>minimo 6</b>.</li>' +
   '<li><b>Parte B – compito</b>: 4 esercizi da <b>5 punti</b> ciascuno, con dati sempre nuovi.</li>' +
   '<li><b>Voto</b> = somma delle due parti arrotondata per eccesso (massimo 30).</li></ol>' +
   '<div class="nt">Scelte del sito (la slide non le specifica): 1 punto per risposta giusta e 0 per sbagliata o vuota; in ogni esercizio i 5 punti sono divisi in parti uguali fra le domande, e un risultato vale se rientra nella tolleranza indicata. Le domande del test vengono dai Blocchi 1–6 (solo quelle con risposta verificata), con più domande dai blocchi che la prof chiede di più. Lavora su carta con la calcolatrice e scrivi solo i risultati: correzione e soluzioni arrivano alla fine.</div>' }));
  var dur = h('input', { type: 'number', min: '30', max: '240', value: String(leggi('sito_uni_b7_durata', 120)), style: 'width:80px' });
  var cod = h('input', { placeholder: 'casuale', style: 'width:110px' });
  p.appendChild(h('div', { class: 'rq' }, [h('div', { class: 'l', html: 'Durata della parte B (minuti) <span class="nt">· la slide non la indica: proposta 2 ore</span>' }), dur]));
  p.appendChild(h('div', { class: 'rq' }, [h('div', { class: 'l', html: 'Codice del compito <span class="nt">· lascia vuoto per uno nuovo, oppure scrivi un codice per rifare lo stesso compito</span>' }), cod]));
  p.appendChild(h('button', { class: 'eb pr', text: '▶ Inizia la simulazione (parte A, 20 minuti)', onclick: function () {
   var d = Math.max(10, Math.min(300, parseInt(dur.value, 10) || 120)); scrivi('sito_uni_b7_durata', d);
   var seed = parseInt(String(cod.value).replace(/\D/g, ''), 10) || (1 + Math.floor(Math.random() * 99999));
   st = { seed: seed, fase: 'test', durC: d, fineT: Date.now() + DUR_TEST * 60000, rT: {}, rC: {} }; salva(); carica(); faseTest();
  } }));
  corpo.appendChild(p);
  var sto = leggi(KSTO, []);
  if (sto.length) {
   var t = '<table><tr><th>Data</th><th>Codice</th><th>Test</th><th>Compito</th><th>Voto</th></tr>' + sto.slice().reverse().map(function (x) {
    return '<tr><td>' + esc(x.d.split('-').reverse().join('/')) + '</td><td>' + x.seed + '</td><td>' + x.t + '/10</td><td>' + String(Math.round(x.c * 100) / 100).replace('.', ',') + '/20</td><td><b>' + (x.tOk ? x.v + '/30' : '—') + '</b>' + (x.tOk ? '' : ' <span class="nt">test &lt; 6</span>') + '</td></tr>';
   }).join('') + '</table>';
   corpo.appendChild(h('div', { class: 'pan' }, [h('h3', { text: 'Le tue simulazioni' }), h('div', { html: t })]));
  }
 }

 function faseTest() {
  corpo.innerHTML = '';
  corpo.appendChild(orologio('Parte A · test · compito n. ' + st.seed, st.fineT, consegnaTest));
  C.test.forEach(function (it, i) {
   var p = h('div', { class: 'pan' });
   p.appendChild(h('div', { class: 'nt', text: 'Domanda ' + (i + 1) + ' di ' + C.test.length }));
   p.appendChild(h('div', { class: 'tx', text: it.q.t }));
   var bs = it.q.o.map(function (o, j) {
    return h('button', { class: 'eb op' + (st.rT[i] === j ? ' on' : ''), text: o, onclick: function () {
     if (st.rT[i] === j) delete st.rT[i]; else st.rT[i] = j;
     salva(); bs.forEach(function (b, k) { b.classList.toggle('on', st.rT[i] === k); });
    } });
   });
   bs.forEach(function (b) { p.appendChild(b); });
   corpo.appendChild(p);
  });
  corpo.appendChild(h('div', { class: 'pan' }, [h('div', { class: 'nt', text: 'Puoi cambiare risposta fino alla consegna; un secondo clic sulla stessa risposta la toglie (lasciare in bianco vale 0). Allo scadere dei 20 minuti il test viene consegnato da solo.' }),
   h('button', { class: 'eb pr', text: 'Consegna il test e passa al compito', onclick: function () { if (!g.confirm || g.confirm('Consegnare il test? Non potrai più cambiare le risposte.')) consegnaTest(); } })]));
  g.scrollTo && g.scrollTo(0, 0);
 }
 function consegnaTest() {
  stopTimer(); if (st.fase !== 'test') return;
  st.fase = 'compito'; st.fineC = Date.now() + st.durC * 60000; salva(); faseCompito();
 }
 function faseCompito() {
  corpo.innerHTML = '';
  corpo.appendChild(orologio('Parte B · compito n. ' + st.seed, st.fineC, consegnaCompito));
  corpo.appendChild(h('div', { class: 'pan' }, [h('h3', { text: 'Compito di Chimica per Ingegneria Meccanica · simulazione' }),
   h('div', { class: 'nt', text: 'Scrivi i risultati (virgola o punto; es. 0,25 oppure 3,6e-4 o 3,6·10^-4). Una approssimazione del tipo X ≪ A può essere ritenuta accettabile se risulta X ≤ A/50. Puoi lasciare campi vuoti e tornarci; tutto resta salvato anche se ricarichi la pagina.' })]));
  C.problemi.forEach(function (p, i) {
   var box = h('div', { class: 'pan' });
   box.appendChild(h('h3', { text: (i + 1) + ') ' + p.titolo }));
   box.appendChild(h('div', { class: 'tx', text: p.testo + ' (PUNTI 5)' }));
   p.r.forEach(function (r) {
    var key = i + '-' + r.k;
    box.appendChild(rigaRisposta(r, st.rC[key], function (v) { st.rC[key] = v; salva(); }));
   });
   corpo.appendChild(box);
  });
  corpo.appendChild(h('div', { class: 'pan' }, [h('button', { class: 'eb pr', text: 'Consegna il compito e vedi il voto', onclick: function () { if (!g.confirm || g.confirm('Consegnare il compito?')) consegnaCompito(); } })]));
  g.scrollTo && g.scrollTo(0, 0);
 }
 function risposteProblema(i, p) { var o = {}; p.r.forEach(function (r) { o[r.k] = st.rC[i + '-' + r.k]; }); return o; }
 function consegnaCompito() {
  stopTimer(); if (st.fase !== 'compito') return;
  st.fase = 'fine'; salva();
  var pt = puntiTest(C.test, st.rT), pc = 0;
  C.problemi.forEach(function (p, i) { pc += puntiProblema(p, risposteProblema(i, p)); });
  var V = voto(pt, pc), sto = leggi(KSTO, []);
  sto.push({ d: oggi(), seed: st.seed, t: pt, c: Math.round(pc * 100) / 100, v: V.voto, tOk: V.testOk }); scrivi(KSTO, sto.slice(-50));
  // esiti al ripasso: domanda sbagliata → unità del suo blocco; esercizio con un errore → unità della famiglia
  C.test.forEach(function (it, i) { report('tb' + it.blocco.slice(1), st.rT[i] === it.q.a); });
  C.problemi.forEach(function (p, i) { report('g' + p.unit.split('-')[1], puntiProblema(p, risposteProblema(i, p)) === p.punti); });
  fine();
 }
 function fine() {
  stopTimer(); corpo.innerHTML = '';
  var pt = puntiTest(C.test, st.rT), pcs = C.problemi.map(function (p, i) { return puntiProblema(p, risposteProblema(i, p)); }), pc = pcs.reduce(function (a, b) { return a + b; }, 0), V = voto(pt, pc);
  var f2 = function (x) { return String(Math.round(x * 100) / 100).replace('.', ','); };
  var top = h('div', { class: 'pan' });
  top.appendChild(h('h3', { text: 'Risultato · compito n. ' + st.seed }));
  top.appendChild(h('div', { html: (V.testOk ? '<div class="voto">' + V.voto + '/30</div>' : '<div class="voto" style="color:var(--rv)">test non superato</div>') +
   '<div>Parte A (test): <b>' + pt + '/10</b> ' + (V.testOk ? '<span class="ok">≥ 6 ✓</span>' : '<span class="no">sotto il minimo di 6: all\'esame vero lo scritto non sarebbe sufficiente</span>') + '</div>' +
   '<div>Parte B (compito): <b>' + f2(pc) + '/20</b> (' + pcs.map(f2).join(' + ') + ')</div>' +
   '<div>Somma ' + f2(V.totale) + ' → arrotondata per eccesso: <b>' + V.voto + '</b> · ' + (V.testOk ? (V.voto >= 18 ? '<span class="ok">sufficiente</span>' : '<span class="no">insufficiente (servono 18)</span>') : '') + '</div>' +
   '<div class="nt" style="margin-top:6px">Gli errori hanno rimesso "da rivedere" gli argomenti di questo blocco (scheda "Per dispensa"). Sotto trovi la correzione con le soluzioni passo passo.</div>' }));
  top.appendChild(h('button', { class: 'eb pr', text: 'Nuova simulazione', onclick: function () { st = null; scrivi(KSIM, null); inizio(); } }));
  var seed = st.seed;
  top.appendChild(h('button', { class: 'eb', text: 'Rifai lo stesso compito (n. ' + seed + ')', onclick: function () { st = { seed: seed, fase: 'test', durC: leggi('sito_uni_b7_durata', 120), fineT: Date.now() + DUR_TEST * 60000, rT: {}, rC: {} }; salva(); carica(); faseTest(); } }));
  corpo.appendChild(top);
  var tp = h('div', { class: 'pan' }); tp.appendChild(h('h3', { text: 'Correzione del test' }));
  C.test.forEach(function (it, i) {
   var d = h('details', {}), mia = st.rT[i], ok = mia === it.q.a;
   d.appendChild(h('summary', { html: (ok ? '<span class="ok">✓</span>' : '<span class="no">✗</span>') + ' ' + (i + 1) + '. ' + esc(it.q.t.length > 90 ? it.q.t.slice(0, 90) + '…' : it.q.t) + ' <span class="nt">(' + esc(it.label) + ', Blocco ' + it.blocco.slice(1) + ')</span>' }));
   it.q.o.forEach(function (o, j) { d.appendChild(h('div', { class: 'eb op' + (j === it.q.a ? ' good' : j === mia ? ' bad' : ''), text: o + (j === mia ? '  ← tua' : '') })); });
   if (mia === undefined) d.appendChild(h('div', { class: 'nt', text: 'Lasciata in bianco.' }));
   if (it.q.f) d.appendChild(h('div', { class: 'nt', text: '⚠ ' + it.q.f }));
   d.appendChild(h('div', { class: 'nt', html: '<a href="#m/chimica/' + it.blocco + '/tipo">Vai alle domande del Blocco ' + it.blocco.slice(1) + '</a>' }));
   tp.appendChild(d);
  });
  corpo.appendChild(tp);
  g.scrollTo && g.scrollTo(0, 0);
  C.problemi.forEach(function (p, i) {
   var box = h('div', { class: 'pan' });
   box.appendChild(h('h3', { text: (i + 1) + ') ' + p.titolo + ' · ' + f2(pcs[i]) + '/5' }));
   box.appendChild(h('div', { class: 'tx', text: p.testo }));
   p.r.forEach(function (r) {
    var x = st.rC[i + '-' + r.k], ok = giusta(r, x), tua = r.scelte ? (x === undefined ? '—' : r.scelte[x]) : (x === undefined || x === '' ? '—' : x);
    box.appendChild(h('div', { class: 'rq', html: '<div class="l"><b>' + esc(r.k) + ')</b> ' + esc(r.lab) + '</div><span>tua: ' + esc(tua) + '</span> <span class="' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓' : '✗') + ' atteso ' + esc(r.scelte ? r.scelte[r.v] : G.nf(r.v, 4) + (r.u ? ' ' + r.u : '')) + '</span>' }));
   });
   box.appendChild(h('details', {}, [h('summary', { class: 'nt', text: 'Soluzione passo passo · ' + p.modello }), h('ol', { html: p.passi.map(function (s) { return '<li>' + s + '</li>'; }).join('') })]));
   corpo.appendChild(box);
  });
 }

 if (st && st.seed) {
  carica();
  if (st.fase === 'test') { if (Date.now() >= st.fineT) consegnaTest(); else faseTest(); }
  else if (st.fase === 'compito') { if (Date.now() >= st.fineC) consegnaCompito(); else faseCompito(); }
  else fine();
 } else inizio();
}
g.SimEsameB7 = { version: '1.0', tools: SIM_TOOLS, mount: mountSim,
 _core: { QUOTE: QUOTE, GRUPPI: GRUPPI, DUR_TEST: DUR_TEST, N_TEST: N_TEST, MIN_TEST: MIN_TEST, poolTest: poolTest, scegliTest: scegliTest, componi: componi, giusta: giusta, puntiProblema: puntiProblema, puntiTest: puntiTest, voto: voto, parseNum: parseNum } };

/* ----------------------------- ESERCIZI CON DATI NUOVI ----------------------------- */
var ES_TOOLS = G.FAM.map(function (f) { return { id: 'g' + f.unit.split('-')[1], fam: f.id, title: 'Dati nuovi: ' + f.titolo, units: [f.unit] }; });
function mountEs(el, opts) {
 opts = opts || {}; el.innerHTML = '';
 var root = h('div', { class: 'b7' }); root.appendChild(h('style', { text: CSS })); el.appendChild(root);
 var nav = h('div'), corpo = h('div'), n = 0;
 root.appendChild(h('div', { class: 'pan' }, [h('h3', { text: '🎲 Esercizi d\'esame con dati sempre nuovi' }),
  h('div', { class: 'nt', text: 'Stesso testo dei compiti della prof, numeri diversi a ogni prova (cambiano masse, volumi, concentrazioni; le costanti restano quelle del corso). Risolvi su carta, scrivi i risultati e verifica: il sito li confronta con quelli calcolati dal codice. Se sbagli, l\'argomento torna "da rivedere".' }), nav]));
 root.appendChild(corpo);
 function apri(t) {
  Array.prototype.forEach.call(nav.children, function (b) { b.classList.toggle('on', b.getAttribute('data-t') === t.id); });
  var p = G.genera(t.fam, 1 + Math.floor(Math.random() * 1e9)), box = h('div', { class: 'pan' }), fatto = {};
  box.appendChild(h('h3', { text: p.titolo }));
  box.appendChild(h('div', { class: 'nt', text: p.modello }));
  box.appendChild(h('div', { class: 'tx', text: p.testo }));
  p.r.forEach(function (r) {
   var val, esito = h('span'), row = rigaRisposta(r, undefined, function (v) { val = v; if (r.scelte) verifica(); }, function () { return fatto[r.k]; });
   function verifica() {
    if (!r.scelte && isNaN(parseNum(val))) { esito.className = 'no'; esito.textContent = 'scrivi un numero (es. 0,25 oppure 3,6e-4)'; return; }
    var ok = giusta(r, val);
    esito.className = ok ? 'ok' : 'no';
    esito.textContent = ok ? '✓ giusto (calcolato ' + (r.scelte ? r.scelte[r.v] : G.nf(r.v, 4)) + ')' : r.scelte ? '✗ no: ' + r.scelte[r.v] : '✗ non torna' + (parseNum(val) * r.v < 0 && !r.segnoLibero ? ': controlla il segno' : ': ricontrolla passaggi e unità');
    if (!fatto[r.k]) { fatto[r.k] = 1; if (typeof opts.onResult === 'function') opts.onResult('atlas-b7-' + t.id + '-' + (++n), ok); }
   }
   if (!r.scelte) row.appendChild(h('button', { class: 'eb pr', text: 'Verifica', onclick: verifica }));
   row.appendChild(esito); box.appendChild(row);
  });
  var sol = h('ol', { html: p.passi.map(function (s) { return '<li>' + s + '</li>'; }).join('') }); sol.style.display = 'none';
  box.appendChild(h('button', { class: 'eb', text: 'Mostra / nascondi soluzione', onclick: function () { sol.style.display = sol.style.display === 'none' ? '' : 'none'; } }));
  box.appendChild(h('button', { class: 'eb pr', text: '🎲 Nuovi dati', onclick: function () { apri(t); } }));
  box.appendChild(sol);
  corpo.innerHTML = ''; corpo.appendChild(box);
 }
 ES_TOOLS.forEach(function (t) { nav.appendChild(h('button', { class: 'eb', 'data-t': t.id, text: t.title.replace('Dati nuovi: ', ''), onclick: function () { apri(t); } })); });
 apri(ES_TOOLS.filter(function (t) { return t.id === opts.tool; })[0] || ES_TOOLS[0]);
}
g.EserciziB7 = { version: '1.0', tools: ES_TOOLS, mount: mountEs, _core: {} };
})(typeof window !== 'undefined' ? window : globalThis);
