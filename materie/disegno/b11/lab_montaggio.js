/* Disegno tecnico · Blocco 11, laboratorio "Monta il gruppo" (LabMontaggio): dall'esploso alla sezione del complessivo.
 *  Esplora: cursore che monta un pezzo alla volta, nell'ordine trovato dalla geometria, mentre la sezione si costruisce accanto; pezzi da cliccare, gruppo tagliato a metà.
 *  Prevedi: che pezzo è quello evidenziato in sezione, si tratteggia o resta intero, quale si può montare adesso.
 *  Sfida: montare i sei gruppi senza sbagliare un pezzo; la sezione si scopre alla fine.
 * Chi non passa e chi resterebbe chiuso fuori lo dice DisInsiemi.mossa. Prove: tests/lab_montaggio_disegno_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null, D = g.DisInsiemi || req('./insiemi.js'), G = g.DisGruppo || req('./gruppo.js'), U = g.FisUI || req('../../fisica/core/ui.js');
var h = U.h, min = G.min;
function mesc(L, rnd) { L = L.slice(); for (var i = L.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = L[i]; L[i] = L[j]; L[j] = t; } return L; }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

/* ================= domande ================= */
var TIPI = [['zona', 'Che pezzo è?'], ['tratteggio', 'Si tratteggia?'], ['adesso', 'Che cosa si monta adesso?']];
var COME = ['Tagliato, con il tratteggio', 'Intero, senza tratteggio', 'Intero, ma aperto in parte da una sezione parziale'];
/* { I, id: pezzo della domanda, mont: pezzi montati, testo, opz, ok, sol } */
function domanda(tipo, rnd) {
 rnd = rnd || Math.random; function uno(L) { return L[Math.floor(rnd() * L.length)]; }
 var I = uno(D.elenco), tutti = I.pezzi.map(function (p) { return p.id; }), q = { tipo: tipo, I: I, mont: tutti }, p, L;
 if (tipo === 'zona') {
  p = uno(I.pezzi); L = mesc([p].concat(mesc(I.pezzi.filter(function (x) { return x !== p; }), rnd).slice(0, 3)), rnd); q.testo = 'Che pezzo è quello evidenziato nella sezione?'; q.opz = L.map(function (x) { return x.nome; }); q.ok = L.indexOf(p);
  q.sol = p.nome + ' (' + (p.sigla || p.mat) + '). In sezione è ' + G.comeSezione(I, p.id) + '. Tocca ' + G.fila(G.vicini(I, p.id).map(function (x) { return min(x.nome); })) + '.';
 } else if (tipo === 'tratteggio') {
  var a = I.aperti || {}, gr = [I.pezzi.filter(function (x) { return !x.intero; }), I.pezzi.filter(function (x) { return x.intero && !a[x.id]; }), I.pezzi.filter(function (x) { return a[x.id]; })], r = rnd(); q.ok = r < 0.4 ? 0 : r < 0.7 || !gr[2].length ? 1 : 2; p = uno(gr[q.ok]); q.opz = COME.slice();
  q.testo = 'Il piano di taglio passa per l\'asse del gruppo. Come si disegna il pezzo evidenziato (' + min(p.nome) + ')?';
  q.sol = q.ok === 0 ? 'Il piano lo attraversa, e non è un elemento pieno né unificato: si taglia. Il tratteggio deve essere diverso, per verso o per passo, da quello dei pezzi tagliati che tocca.' : cap(p.intero.split(':')[0]) + (q.ok === 1 ? ': resta bianco, anche se il piano lo attraversa.' : '. Si apre solo attorno ' + I.apre + ': lì si vede il tratteggio, chiuso da una linea fine irregolare.');
 } else {
  for (;;) { // gruppo montato a metà: tra i pezzi che restano uno solo delle risposte si può montare
   var o = D.ordine(I, rnd), n = 1 + Math.floor(rnd() * (o.length - 2)), m = o.slice(0, n), v = I.pezzi.filter(function (x) { return m.indexOf(x.id) < 0; }).map(function (x) { return { p: x, r: D.mossa(I, m, x.id) }; }), si = v.filter(function (x) { return x.r.ok; }), no = v.filter(function (x) { return !x.r.ok; });
   if (si.length && no.length) { p = uno(si).p; no = mesc(no, rnd).slice(0, 3); L = mesc([{ p: p }].concat(no), rnd); break; } I = q.I = uno(D.elenco);
  }
  q.mont = m; q.testo = 'Il gruppo è montato a metà. Quale di questi pezzi si può montare adesso?'; q.opz = L.map(function (x) { return x.p.nome; }); q.ok = L.findIndex(function (x) { return x.p === p; });
  q.sol = no.map(function (x) { return x.p.nome + ': ' + min(x.r.perche); }).join(' ');
 }
 q.id = p.id; return q;
}

/* ================= sfide ================= */
/* s = { I, mont, err, aiuto }: '' quando il gruppo è montato senza errori */
function manca(s) {
 var n = s.I.pezzi.length - s.mont.length; return n ? (n === 1 ? 'Manca ancora un pezzo.' : 'Mancano ancora ' + n + ' pezzi.') : s.aiuto ? 'Questa volta l\'ho montato io: premi "Ricomincia" e rifallo da solo.' : s.err ? 'Il gruppo è montato, ma con ' + (s.err === 1 ? 'un errore' : s.err + ' errori') + ': ricomincia e rifallo senza sbagliare.' : '';
}
var SFIDE = D.elenco.map(function (I) {
 var o = D.ordine(I).map(function (id) { return min(D.pezzo(I, id).nome); });
 return { nome: I.nome, testo: 'Monta un pezzo alla volta senza sbagliare: cliccalo nel 3D o nell\'elenco.', da: { id: I.id }, sol: { id: I.id, mostra: true }, manca: manca, aiuto: 'Un pezzo che resterebbe chiuso fuori va montato prima di chi gli chiude la strada. Il primo è: ' + o[1] + '.', spiega: 'Un ordine che funziona: ' + G.fila(o) + '. Adesso prova a rifare la sezione su carta e confrontala.' };
});

/* ================= laboratorio ================= */
function mount(el, opts) {
 var K = g.DisBanco, L = g.Lab, n = 0, st = { I: D.trova(opts.dati) || D.elenco[0], ord: [], dove: {}, mont: [], err: 0, scelto: null, vivo: null, modo: 'esplora', nomi: true, meta: false, colori: true, muto: false, solo2D: false }, corre = 0, guida, fk = '', bott = {}, msg = null;
 function esito(ok, sotto) { if (opts.onResult) opts.onResult('atlas-b11-' + (sotto || 'montaggio') + '-' + (++n), ok); }
 function nomeDi(id) { return st.muto ? '' : D.pezzo(st.I, id).nome; }
 var B = K.banco(el, { modi: ['esplora', 'prevedi', 'sfida'], onModo: function (m) { st.modo = m; guida(m); } });
 var mg = L.menu({ nome: 'Gruppo', opzioni: D.elenco.map(function (I) { return [I.id, I.nome]; }), val: st.I.id, onch: function (v) { apri(v); } });
 var iN = L.interruttore({ nome: 'Nomi', val: true, onch: function (v) { st.nomi = v; tre.disegna(); } }), iM = L.interruttore({ nome: 'Taglia a metà', val: false, onch: function (v) { st.meta = v; mostra(); } }), iC = L.interruttore({ nome: 'Colori', val: true, onch: function (v) { st.colori = v; fo.segna(); } });
 var riga = h('div', { class: 'riga', style: 'gap:4px 18px' }, [mg.el, iN.el, iM.el, iC.el]), cv = h('canvas', {});
 var corsa = K.corsa('Monta', avanza, { ms: 7000, indietro: 'Smonta' }), passi = [['‹', 'Togli l\'ultimo pezzo', -1], ['›', 'Monta il pezzo successivo', 1]].map(function (a) { var b = L.pulsante(a[0], function () { var N = st.ord.length - 1; corsa.vai(Math.round(a[2] > 0 ? Math.floor(st.v * N + 1e-6) + 1 : Math.ceil(st.v * N - 1e-6) - 1) / N); }, { aria: a[1], titolo: a[1] }); b.style.minWidth = '44px'; corsa.appendChild(b); return b; });
 var ora = h('div', { class: 'nt', 'data-annuncia': '' }), spazio = h('div', {}, [cv, corsa, ora]);
 var tre = G.tre(cv, { titolo: 'Gruppo in 3D', nome: nomeDi, clic: clic, sopra: function (id) { st.vivo = id; fo.segna(); }, vivo: function () { return st.muto ? null : st.vivo; }, acceso: function () { return st.solo2D ? null : st.scelto; }, nomi: function () { return st.nomi && !st.muto; }, meta: function () { return st.meta; } });
 var fo = G.foglio({ nome: nomeDi, clic: clic, sopra: function (id) { sopra(id); }, acceso: function () { return st.scelto; }, vivo: function () { return st.vivo; }, colori: function () { return st.colori && !st.muto; } }), sez = h('div', {}, [fo.el]);
 fo.el.setAttribute('aria-label', 'Sezione del gruppo'); fo.el.setAttribute('role', 'group');
 B.sx.appendChild(riga); B.sx.appendChild(K.due(spazio, sez));
 var elenco = h('div', { style: 'display:grid;gap:6px' }), kv = h('div', { class: 'kv', style: 'margin-top:10px' }), avviso = h('div', {}), pan = L.gruppo('Pezzi', [elenco, kv]); B.dx.appendChild(pan); spazio.appendChild(avviso);

 function apri(id, vuoto) { // gruppo nuovo, tutto da montare
  ferma(); st.I = D.trova(id); st.ord = D.ordine(st.I); st.dove = {}; st.ord.forEach(function (i) { st.dove[i] = i === st.I.base ? 0 : 1; }); st.mont = [st.I.base]; st.err = 0; st.aiuto = false; st.scelto = null; st.vivo = null; msg = null; mg.metti(id); costruisci(); if (!vuoto) corsa.zero(); st.v = 0; mostra();
  if (st.modo === 'esplora') G.prepara(el, st.I, st.ord.map(function (_, i) { return i + 1 < st.ord.length ? st.ord.slice(0, i + 1) : null; }));
 }
 /* posizione del cursore → quanto è montato ogni pezzo */
 function avanza(v) {
  if (!st.ord.length) return; var N = st.ord.length - 1, x = v * N; st.v = v; st.mont = []; st.ord.forEach(function (id, i) { var t = i ? Math.max(0, Math.min(1, x - i + 1)) : 1; st.dove[id] = i ? 1 - t * t * (3 - 2 * t) : 0; if (t > 1 - 1e-6) st.mont.push(id); }); mostra(corsa.va());
 }
 function mostra(veloce) {
  tre.metti(st.I, st.dove, veloce); var tutti = st.mont.length === st.I.pezzi.length, k = st.I.id + '/' + (tutti ? '' : st.mont.join()) + '/' + st.muto; if (k !== fk) { fk = k; fo.metti(st.I, { solo: tutti ? null : st.mont.slice() }); segnaElenco(); racconta(); } else fo.segna();
 }
 function racconta() {
  var k = st.mont.length, N = st.I.pezzi.length, p = D.pezzo(st.I, st.mont[k - 1]); ora.textContent = st.modo !== 'esplora' ? '' : 'Montati: ' + k + ' su ' + N + '. ' + (k > 1 ? 'Ultimo: ' + min(p.nome) + '. ' : '') + (k < N ? 'Il prossimo: ' + min(D.pezzo(st.I, st.ord[k]).nome) + '.' : '');
 }
 function costruisci() { // elenco dei pezzi: in ordine di montaggio in Esplora, mescolato nella sfida
  elenco.innerHTML = ''; bott = {}; elenco.style.gridTemplateColumns = 'repeat(auto-fill,minmax(145px,1fr))';
  (st.modo === 'sfida' ? mesc(st.ord, Math.random) : st.ord).forEach(function (id) { var t = h('span', { style: 'flex:1;min-width:0' }), s = h('span', { 'aria-hidden': 'true' }); bott[id] = { b: h('button', { type: 'button', class: 'lb-b', style: 'display:flex;gap:8px;align-items:center;text-align:left', onclick: function () { clic(id); }, onpointerenter: function () { sopra(id); }, onpointerleave: function () { sopra(null); } }, [h('span', { style: 'flex:none;width:14px;height:14px;border-radius:4px;background:' + G.rgb(G.colore(st.I, id)) }), t, s]), t: t, s: s }; elenco.appendChild(bott[id].b); });
  segnaElenco();
 }
 function segnaElenco() {
  Object.keys(bott).forEach(function (id) { var su = st.mont.indexOf(id) >= 0, q = bott[id], c = st.scelto === id; q.t.textContent = G.conQ(D.pezzo(st.I, id)); q.s.textContent = su ? '✓' : ''; q.b.classList.toggle('on', c); q.b.setAttribute('aria-pressed', String(c)); q.b.setAttribute('aria-label', G.conQ(D.pezzo(st.I, id)) + (su ? ', montato' : ', da montare')); });
  avviso.innerHTML = ''; if (msg) avviso.appendChild(h('div', { class: 'fbk ' + (msg.ok ? 'si' : 'no'), text: (msg.ok ? '✅ ' : '❌ ') + msg.t }));
  var id = st.scelto; kv.innerHTML = ''; if (!id || st.modo !== 'esplora') { if (st.modo === 'esplora') kv.innerHTML = '<span style="grid-column:1/-1;color:var(--mu)">Clicca un pezzo, nel 3D, nella sezione o qui sopra: si accende dappertutto e leggi com\'è fatto.</span>'; return; }
  var r = G.scheda(st.I, id); if (st.mont.indexOf(id) < 0) { var m = D.mossa(st.I, st.mont, id); r.push(['Adesso', m.ok ? 'si può montare' : min(m.perche)]); } kv.innerHTML = U.kvHtml(r);
 }
 function sopra(id) { if (id === st.vivo) return; st.vivo = id; fo.segna(); tre.disegna(); }
 function clic(id) {
  if (st.modo === 'prevedi') return; if (st.modo === 'sfida') { if (id && !st.aiuto) prova(id); return; }
  st.scelto = id === st.scelto ? null : id; tre.disegna(); fo.segna(); segnaElenco();
 }

 /* ----- montare con le proprie mani ----- */
 function ferma() { if (corre) g.cancelAnimationFrame(corre); corre = 0; }
 function fermo() { return !!(g.ASPETTO && g.ASPETTO.fermo && g.ASPETTO.fermo()); }
 function muovi(id, da, a, fine) {
  var t0 = null; ferma(); if (fermo()) { st.dove[id] = a; tre.metti(st.I, st.dove); fine(); return; }
  function passo(t) { corre = 0; if (!cv.isConnected) return; if (t0 === null) t0 = t; var k = Math.min(1, (t - t0) / 650), e = k * k * (3 - 2 * k); st.dove[id] = da + (a - da) * e; tre.metti(st.I, st.dove, k < 1); if (k < 1) corre = g.requestAnimationFrame(passo); else fine(); } corre = g.requestAnimationFrame(passo);
 }
 function entra(id, poi) { muovi(id, st.dove[id], 0, function () { st.mont.push(id); if (st.mont.length === st.I.pezzi.length) scopri(); mostra(); segnaElenco(); if (poi) poi(); }); }
 function prova(id) {
  if (corre || st.mont.indexOf(id) >= 0) return; var m = D.mossa(st.I, st.mont, id), p = D.pezzo(st.I, id);
  if (m.ok) { msg = { ok: true, t: G.conQ(p) + ': al suo posto' }; entra(id); } else { st.err++; msg = { ok: false, t: p.nome + ': ' + min(m.perche) }; muovi(id, 1, 0.72, function () { muovi(id, 0.72, 1, function () {}); }); } segnaElenco();
 }
 function scopri() { K.copri(sez, null); }
 function daSolo() { var i = st.ord.filter(function (id) { return st.mont.indexOf(id) < 0; })[0]; if (i && st.modo === 'sfida' && st.aiuto) entra(i, daSolo); }

 guida = K.guida(B, { tipi: TIPI, domanda: function (t) { return domanda(t); }, esito: esito,
  prepara: function (m) { ferma(); st.muto = false; st.solo2D = false; st.meta = false; iM.metti(false); fk = ''; scopri(); mg.el.style.display = m === 'esplora' ? '' : 'none'; riga.style.display = m === 'prevedi' ? 'none' : ''; iC.el.style.display = m === 'sfida' ? 'none' : ''; corsa.style.display = m === 'esplora' ? '' : 'none'; pan.style.display = m === 'prevedi' ? 'none' : ''; msg = null; },
  esplora: function () { apri(st.I.id); },
  copri: function (q) {
   var e = q.e; ferma(); st.I = e.I; st.ord = D.ordine(e.I); st.dove = {}; st.ord.forEach(function (id) { st.dove[id] = id === e.I.base || (e.tipo === 'adesso' && e.mont.indexOf(id) >= 0) ? 0 : 1; }); st.mont = e.mont.slice(); st.scelto = e.tipo === 'adesso' ? null : e.id; st.vivo = null; st.meta = false; fk = '';
   st.muto = e.tipo !== 'adesso'; st.solo2D = e.tipo === 'zona'; costruisci(); K.copri(sez, e.tipo === 'tratteggio' ? 'La sezione si scopre dopo la risposta.' : null); mostra();
  },
  scopri: function (q) {
   var e = q.e; st.muto = false; st.solo2D = false; scopri(); if (e.tipo === 'adesso') { st.scelto = e.id; entra(e.id); return; } if (e.tipo === 'tratteggio') { st.meta = true; st.ord.forEach(function (id) { st.dove[id] = 0; }); } mostra(); segnaElenco();
  },
  sfide: SFIDE.map(function (s) { return K.sfida(s, { metti: function (x) { apri(x.id, true); if (x.mostra) { st.aiuto = true; daSolo(); } else K.copri(sez, st.I.scopo + '\n\nLa sezione si scopre a gruppo montato: intanto prova a farla su carta, pezzo per pezzo.'); }, stato: function () { return st; } }); }) });
 guida('esplora');
}

g.LabMontaggio = { mount: mount, _core: { domanda: domanda, TIPI: TIPI, SFIDE: SFIDE, manca: manca, COME: COME } };
if (typeof module !== 'undefined') module.exports = g.LabMontaggio;
})(typeof window !== 'undefined' ? window : globalThis);
