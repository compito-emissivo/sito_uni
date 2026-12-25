/* AlgLab: lo scheletro comune dei laboratori di algebra con la figura nel piano (AlgPiano) o nello spazio (AlgSpazio): Esplora, Guidato, Prevedi e Sfida.
 * Il laboratorio dà solo i suoi conti e i suoi disegni; qui ci sono pannelli, animazioni, matrice degli esercizi, domande e sfide.
 *   AlgLab.monta(el, esito(tool, ok), dati, c)    dati = id di un esercizio o di un esempio da aprire già impostato. c:
 *     intro, nome {2: 'nome della figura nel piano', 3: 'nello spazio'}, file, vista {2: {opzioni di AlgPiano}, 3: {...}}, stato: altri valori di partenza
 *     esempi [{id, n: 2 | 3, nome, ...}], prendi(esempio) → e: i dati, con numeri esatti     (st.d[n] = dati scelti nella dimensione n, st.es[n] = esempio o 'mia')
 *     quadro(e, w, coperto) → q     che cosa si disegna: i dati e, guardati come dice w = {tema, cop, corre, ...}; q.n = 2 o 3; null = niente figura; coperto = prima del primo passo
 *     libera(st) → w                come si guardano i dati in Esplora (q.mano si mette qui)
 *     figura(q) → oggetti, titolo(q) → [frase, spiegazione, [[classe, etichetta]]], legenda(q), descrivi(q), grandezza(q) → mezzo lato, guarda(q) → {dir, nor, punti} per la vista 3D
 *     maniglie(q, Z), clic(q, p, Z), lavagna(q, l) → matrice in un angolo della figura (core/spazio.js), null = niente
 *     comandi(q, Z) → {play(q) → scritta o '', vai(q), svela: ▶ dà la soluzione della sfida, cursori: [{nome, colore, min, max, passo, val(q), testo(x, q), metti(q, x), limiti(q)}], fila: cursori accanto a ▶, uno o due}
 *     parti(q, w, Z)                fa partire l'animazione del passo o della vista (w.corre)     ferma(q): sistema i valori quando un'animazione si interrompe
 *     temi [[id, nome]], dice {id: spiegazione}, pannelli(Z) → [elementi] in Esplora, scritte(q) → HTML dei conti accanto alla figura
 *     esercizi [{id, gr, nome, testo, ...}], calc [[id, nome]], nomeMia, campi(Z) → [elementi] per "con i miei dati", ricetta(e) → passi {t, r, chiedi, tav, vedi: w | null}, colore(nome, j), casella(x, e)
 *     tipi, domanda(tipo) → d = {tool, testo, opz/ok o forma/att..., spiega, e, vedi, dopo, parte}
 *     sfide [{nome, tool, testo, aiuto, spiega, e, vedi, mano, fine: e della soluzione, vediFine, prova(q) → [ok, che cosa manca], mostra(q, Z), campi(Z)}], vinta(q)
 *   Due figure affiancate (dominio e codominio): c.due(q, l) → scritta sopra il riquadro l (0 = dominio, 1 = codominio) e q.n = 10·t + s, per esempio 32 = da R³ a R².
 *     Allora nome = [{2, 3}, {2, 3}], vista = [{2, 3}, {2, 3}] se i riquadri hanno opzioni diverse, dove = {nome, nomi: {22: '...'}} cambia le scritte della scelta, e figura, legenda, descrivi, grandezza, guarda, maniglie(q, Z, l) e clic(q, p, Z, l) ricevono anche il riquadro; Z.ora(l) = la sua vista. AlgLab.lato(q, l) = dimensione di quel riquadro.
 *     Con R⁴ da una parte (43, 34) si disegna solo l'altro riquadro, a tutta larghezza, con le due scritte in fila; c.due può dare anche HTML e si riscrive da solo. Un esempio con tema: 'id' si apre già su quel tema.
 *   AlgLab.compiti(modulo, strumento, blocco, esercizi, no) scrive nell'atlante quali domande del sito si aprono in quello strumento: tutti gli esercizi [{id} | id | {id: domanda, apre: esercizio}] tranne quelli elencati in no,
 *     che esistono solo nel laboratorio. "S8.4a" → b5-S8.4a; gli id che cominciano con "ex-" o con un blocco restano come sono. Vedi tests/compiti_algebra_test.js.
 *   Z = {st, info, ora(): vista in uso, agg(): riscrive tutto, carica(e, w), corri([{dur, fa(f, q), prima(q)}], fine), ferma(), libera(), pannello(), inquadra(), mia(): i dati non sono più quelli dell'esempio,
 *        dove(), menuEsempi(), sezioneTema([elementi]), calcola(parte), allarga(), passi(): rifà la ricetta con i dati nuovi, comandi(): rifà ▶ e cursori} */
(function (g) {
'use strict';
var nodo = typeof require !== 'undefined', L = g.Lab || {}, B = g.AlgBanco || (nodo ? require('./banco.js') : null), S3 = g.AlgSpazio || (nodo ? require('./spazio.js') : null), P2 = g.AlgPiano || (nodo ? require('./piano.js') : null), Q = g.AlgRighe || (nodo ? require('./righe.js') : null);
function nudo(s) { return String(s).replace(/<[^>]*>/g, ''); }
function unisci(a, b) { for (var k in b || {}) a[k] = b[k]; return a; }
/* dati di una domanda: quello che non c'è (null) resta com'era */
function completa(e, base) { var r = unisci({}, base); for (var k in e) if (e[k] !== null && e[k] !== undefined) r[k] = e[k]; return r; }
function dimensioni(E) { return [2, 3, 22, 32, 23, 33, 43, 34].filter(function (n) { return E.some(function (e) { return e.n === n; }); }); }
/* dimensione della figura nel riquadro l */
function lato(q, l) { return q.n > 9 ? (l ? q.n % 10 : Math.floor(q.n / 10)) : q.n; }
var NOMI = { 2: 'piano R²', 3: 'spazio R³', 22: 'R² → R²', 32: 'R³ → R²', 23: 'R² → R³', 33: 'R³ → R³', 43: 'R⁴ → R³', 34: 'R³ → R⁴' };
function compiti(modulo, strumento, blocco, E, no) {
 var V = E.map(function (e) { return e.id ? e : { id: e }; }).filter(function (e) { return (no || []).indexOf(e.id) < 0; }).map(function (e) { var id = /^(ex|b\d)-/.test(e.id) ? e.id : blocco + '-' + e.id; return e.apre ? { id: id, dati: e.apre } : id; });
 ((g[modulo] || {}).tools || []).forEach(function (t) { if (t.id === strumento) t.compiti = (t.compiti || []).concat(V); });
}

function monta(el, esito, dati, c) {
 var h = L.h, DIM = dimensioni(c.esempi), st = { modo: 'esplora', n: c.esempi[0].n, es: {}, d: {}, tema: c.temi ? c.temi[0][0] : null, eg: c.esercizi[0].id, parte: c.calc ? c.calc[0][0] : null, q: null, e: null, dom: null, sf: null, vinta: false, corre: false, E0: null }, RQ = c.due ? [0, 1] : [0];
 DIM.forEach(function (n) { var e = c.esempi.filter(function (x) { return x.n === n; })[0]; st.es[n] = e.id; st.d[n] = c.prendi(e); }); unisci(st, c.stato);
 var b = B.banco(el, { intro: c.intro, modi: ['esplora', 'Guidato', 'prevedi', 'sfida'], modo: 'esplora', onModo: modo }), testa = B.testata(b), alto = testa.el, fig = h('div', { class: 'alg-figk' }), sotto = h('div', { class: 'alg-cmk' }), posto = h('div', { style: 'display:contents' }), info = h('div'), boxP = h('div');
 var PS = null, ric = [], CU = [], K = null, play = null, menuE = null, altezza = 0, quiz, sfide, S = RQ.map(function () { return {}; }), TT = [], TS = [], coppia = null, giro = null; b.sx.appendChild(fig); b.sotto.appendChild(posto);
 var matrice = Q.guida({ b: b, testa: testa, scrivi: function (x) { return c.casella(x, st.e); }, colore: c.colore, attiva: function () { return st.modo === 'Guidato'; }, passi: function () { return PS.el; } });
 var Z = { st: st, b: b, S: S, info: info, ora: ora, agg: agg, carica: function (e, w) { carica(c.quadro(e, w)); tutto(); }, corri: corri, ferma: ferma, libera: function () { libera(); tutto(); inquadra(); }, pannello: pannello, inquadra: inquadra, allarga: allarga, dove: dove, menuEsempi: menuEsempi, sezioneTema: sezioneTema, calcola: calcola, mia: mia, passi: passi, comandi: comandi };

 /* ----- figura ----- */
 function riserva() { return B.riserva(b, alto.parentNode === b.sx ? alto : { offsetHeight: 0 }, sotto) + (c.due ? 26 : 0); }
 function se(f, n, l, no) { return function () { return st.q && lato(st.q, l) === n ? f(l) : no; }; }
 function tutte(f) { RQ.forEach(function (l) { [2, 3].forEach(function (n) { if (S[l][n]) f(S[l][n], l, n); }); }); }
 (function () {
  var LG = [], grandi; coppia = c.due ? h('div', { class: 'alg-coppia' }) : fig;
  RQ.forEach(function (l) {
   var box = coppia, lg = c.due ? h('div') : fig; LG.push(lg); if (c.due) coppia.appendChild(box = h('div', { class: 'alg-rq' }, [TT[l] = h('p', { class: 'alg-rt' })]));
   [2, 3].forEach(function (n) {
    if (!c.esempi.some(function (e) { return lato(e, l) === n; })) return; var V = S[l][n] = (n === 2 ? P2 : S3).vista(unisci({ nome: (c.nome[l] || c.nome)[n], file: c.file + (c.due ? (l ? '_codominio_' : '_dominio_') : '_') + n + 'd', E: n === 2 ? 4 : 3, quota: 0.36, riserva: riserva, oggetti: se(oggetti, n, l, []), maniglie: se(maniglie, n, l, []), descrivi: se(descrivi, n, l, ''), legenda: se(function () { return c.legenda(st.q, l); }, n, l, []), lavagna: c.lavagna ? se(function () { return c.lavagna(st.q, l); }, n, l, null) : null,
     tocco: function () { alto.style.minHeight = alto.offsetHeight + 'px'; }, fine: allarga, clic: n === 2 && c.clic ? function (p) { if (st.q && !st.corre) c.clic(st.q, p, Z, l); } : null }, vistaDi(l, n))); box.appendChild(V.el);
   });
  });
  if (c.due) { fig.appendChild(coppia); grandi = L.pulsante('Figure più grandi, una sotto l’altra', function () { var si = coppia.classList.toggle('alta'); grandi.textContent = si ? 'Figure affiancate' : 'Figure più grandi, una sotto l’altra'; tutte(function (V) { V.misura(); }); }); fig.appendChild(h('div', { class: 'alg-gr' }, [grandi])); }
  fig.appendChild(sotto); tutte(function (V, l) { LG[l].appendChild(V.leg); }); if (c.due) fig.appendChild(h('div', { class: 'alg-leg2' }, LG));
 })();
 function vistaDi(l, n) { var v = Array.isArray(c.vista) ? c.vista[l] : c.vista; return v && v[n]; }
 function ora(l) { return (S[l || 0] || {})[lato(st.q || st, l || 0)]; }
 /* i riquadri che si possono disegnare: R⁴ non ha figura, di lui resta la scritta sopra */
 function viste(f) { RQ.forEach(function (l) { var V = ora(l); if (V) f(V, l); }); }
 function prima() { return ora(0) || ora(1); }
 /* due figure nello spazio: girando una gira anche l'altra, così si confrontano */
 function insieme(q) { return !!RQ[1] && lato(q, 0) === 3 && lato(q, 1) === 3; }
 function oggetti(l) {
  var q = st.q, V = ora(l), W; q.E = V.E; q.R = V.R; if (insieme(q) && (!giro || V.st.yaw !== giro[0] || V.st.pitch !== giro[1])) { giro = [V.st.yaw, V.st.pitch]; W = ora(1 - l); if (W.st.yaw !== giro[0] || W.st.pitch !== giro[1]) { W.st.yaw = giro[0]; W.st.pitch = giro[1]; W.ridisegna(); } } return c.figura(q, l);
 }
 function maniglie(l) { return st.corre || !c.maniglie ? [] : c.maniglie(st.q, Z, l) || []; }
 function descrivi(l) { return nudo(c.descrivi(st.q, l)); }
 function allarga() { alto.style.minHeight = ''; if (!st.q) return; viste(function (V, l) { var E = c.grandezza(st.q, l); if (E > V.E) V.spazio(E); }); misura(); }
 function inquadra(subito) { var q = st.q; if (!q) return; viste(function (V, l) { V.spazio(st.E0 && st.E0[l] || c.grandezza(q, l), null, subito); if (lato(q, l) === 3) { var G = guarda(l), H = insieme(q) ? guarda(1 - l) : { dir: [], nor: [] }, a = l ? [H, G] : [G, H]; V.inquadra(a[0].dir.concat(a[1].dir), a[0].nor.concat(a[1].nor), G.punti, subito); } }); }
 function guarda(l) { var G = c.guarda ? c.guarda(st.q, l) : {}; return { dir: G.dir || [], nor: G.nor || [], punti: G.punti || [] }; }
 function misura() { var r = riserva(), nuova = r !== altezza; altezza = r; viste(function (V) { if (nuova) V.misura(); V.ridisegna(); }); }

 /* ----- ▶ e cursori sotto la figura ----- */
 function comandi() {
  sotto.innerHTML = ''; CU = []; play = K = null; var q = st.q, M = st.modo, box; if (!q || !c.comandi || M === 'prevedi' && !(st.dom && st.dom.chiusa)) return; K = c.comandi(q, Z); if (!K) return;
  if (K.play && !(M === 'sfida' && !st.vinta && K.svela)) play = L.pulsante('', function () { if (st.corre) ferma(); else if (K.play(st.q)) K.vai(st.q, Z); }, { classe: 'pri' });
  (K.cursori || []).forEach(function (k) { var u = L.cursore({ nome: k.nome, min: k.min, max: k.max, passo: k.passo, val: k.val(q), testo: function (x) { return k.testo ? k.testo(x, st.q) : String(Math.round(x * 100) / 100).replace('.', ',').replace('-', '−'); }, onch: function (x) { ferma(); k.metti(st.q, x); agg(); } }); if (k.colore) u.el.querySelector('label').style.color = k.colore; CU.push({ k: k, u: u }); });
  if (CU.length) box = h('div', { class: 'alg-lam' + (CU.some(function (x) { return x.k.nome.length > 8; }) ? ' lungo' : '') }, CU.map(function (x) { return x.u.el; }));
  if (K.fila && CU.length) sotto.appendChild(h('div', { class: 'alg-via' + (CU.length > 1 ? ' piu' : '') }, [play, CU.length > 1 ? box : CU[0].u.el])); else { if (box) sotto.appendChild(box); if (play) sotto.appendChild(h('div', { class: 'lb-riga', style: 'justify-content:center;margin:4px 0 0' }, [play])); } aggiornaCursori(); bottone();
 }
 function aggiornaCursori() { CU.forEach(function (x) { if (x.k.limiti) { var a = x.k.limiti(st.q); x.u.limiti(a[0], a[1]); } x.u.metti(x.k.val(st.q)); }); }
 function bottone() { if (!play) return; var t = st.corre ? '⏸ Ferma' : K.play(st.q); play.style.visibility = t ? '' : 'hidden'; play.classList.toggle('pri', !st.corre); play.textContent = t || play.textContent || '▶'; }
 function ferma() { if (!st.corre) return; st.corre = false; tutte(function (V) { V.togli('via'); }); if (st.q && c.ferma) c.ferma(st.q); agg(); }
 function finisci() { for (var i = 0; st.corre && i < 40; i++) prima().finisci(); }
 /* un pezzo di animazione dopo l'altro; fa(f, q) con f da 0 a 1 */
 function corri(P, fine) {
  ferma(); var i = 0, V = prima(); if (!P.length) { if (fine) fine(st.q); agg(); return; } st.corre = true; bottone();
  (function avanti() {
   if (!st.corre) return; if (i >= P.length) { st.corre = false; if (fine) fine(st.q); agg(); allarga(); L.annuncia(nudo(c.titolo(st.q).slice(0, 2).join('. '))); return; }
   var p = P[i++]; if (p.prima) p.prima(st.q); V.anima(p.dur, function (f) { p.fa(f, st.q); aggiornaCursori(); testata(); if (ora(1) && ora(1) !== V) ora(1).ridisegna(); }, avanti, 'via');
  })();
 }

 /* ----- che cosa si vede ----- */
 function carica(q) { ferma(); if (q) { q.cop = q.cop || {}; tutte(function (V, l, n) { if (n === 3) V.nomi = q.nomi ? (c.due ? q.nomi[l] : q.nomi) || null : null; }); } st.q = q; comandi(); }
 function libera() { st.E0 = null; var w = c.libera(st), q = c.quadro(st.d[st.n], w); if (w.mano !== undefined) q.mano = w.mano; carica(q); }
 function tutto() { var q = st.q; tutte(function (V, l, n) { V.el.style.display = V.leg.style.display = q && lato(q, l) === n ? '' : 'none'; }); if (c.due) { var sola = !!q && !(ora(0) && ora(1)); fig.classList.toggle('vuota', !q); if (coppia.classList.contains('sola') !== sola) { coppia.classList.toggle('sola', sola); altezza = 0; } } sotto.style.display = q ? '' : 'none'; testata(); scritte(); if (q) misura(); }
 function testata() { var G = st.modo === 'Guidato'; TT.forEach(function (e, l) { var x = !st.q ? '' : ora(0) && ora(1) ? c.due(st.q, l) : ora(l) ? c.due(st.q, 0) + '<span class="alg-vs">→</span>' + c.due(st.q, 1) : ''; if (TS[l] === x) return; e.innerHTML = TS[l] = x; e.style.display = x ? '' : 'none'; }); testa.guidata(G); if (!G && st.q) testa.scrivi(c.titolo(st.q)); }
 function scritte() { if (st.modo === 'esplora' && st.q && c.scritte) info.innerHTML = c.scritte(st.q); }
 function agg() { if (!st.q) return; aggiornaCursori(); bottone(); testata(); scritte(); viste(function (V) { V.ridisegna(); }); }

 /* ----- pannelli ----- */
 function mia() { if (st.es[st.n] === 'mia') return; st.es[st.n] = 'mia'; if (menuE) menuE.metti('mia'); }
 function scelto() { if (st.modo === 'Guidato') { pannello(); return; } pannello(); libera(); tutto(); inquadra(); }
 function dove() { return DIM.length < 2 ? null : L.scelta({ nome: c.dove ? c.dove.nome : c.due ? 'Da dove a dove va A' : 'Dimensione', riga: true, opzioni: DIM.map(function (n) { return [n, (c.dove ? c.dove.nomi : NOMI)[n]]; }), val: st.n, onch: function (n) { st.n = +n; scelto(); } }).el; }
 function menuEsempi() {
  var n = st.n; menuE = L.menu({ nome: 'Esempio', opzioni: c.esempi.filter(function (e) { return e.n === n; }).map(function (e) { return [e.id, e.nome]; }).concat([['mia', c.nomeMia || 'i miei dati']]), val: st.es[n], onch: function (id) { st.es[n] = id; if (id === 'mia') return; st.d[n] = c.prendi(c.esempi.filter(function (e) { return e.id === id; })[0]); scelto(); if (st.modo === 'esplora' && c.parti) c.parti(st.q, c.libera(st), Z); } }); return menuE.el;
 }
 function calcola(parte) { st.eg = 'mia'; if (parte) st.parte = parte; b.modo('Guidato'); }
 /* scelta del tema, che cosa vuol dire, altri comandi, conti e "Come si calcola" */
 function sezioneTema(P) {
  return h('section', { class: 'lb-p alg-tema' }, [L.scelta({ nome: 'Che cosa guardare', opzioni: c.temi, val: st.tema, onch: function (v) { st.tema = v; pannello(); libera(); tutto(); inquadra(); if (c.parti) c.parti(st.q, c.libera(st), Z); } }).el, h('p', { class: 'lb-nt', style: 'margin:0 0 6px', text: c.dice[st.tema] })].concat(P || [], [info, c.calc ? h('div', { class: 'lb-riga' }, [L.pulsante('Come si calcola, passo per passo', function () { calcola(c.parteDi ? c.parteDi(st) : st.tema); })]) : null]));
 }
 function menuEsercizi() {
  var A = []; c.esercizi.forEach(function (e) { var a = A.filter(function (y) { return y.gruppo === e.gr; })[0]; if (!a) A.push(a = { gruppo: e.gr, opzioni: [] }); a.opzioni.push([e.id, e.nome]); });
  return L.menu({ nome: 'Esercizio', opzioni: A.concat(c.campi ? [['mia', c.nomeEsercizioMio || 'con i miei dati']] : []), val: st.eg, onch: function (v) { st.eg = v; pannello(); } }).el;
 }
 function esercizio(id) { return c.esercizi.filter(function (e) { return e.id === id || (c.blocco || '') + '-' + e.id === id; })[0]; }
 function pannello() {
  posto.innerHTML = ''; menuE = null; var M = st.modo, d = st.dom, s = st.sf, P;
  if (M === 'esplora') c.pannelli(Z).filter(Boolean).forEach(function (e) { posto.appendChild(e); });
  if (M === 'Guidato') { P = st.eg === 'mia' ? [L.menu({ nome: 'Trova', opzioni: c.calc, val: st.parte, onch: function (v) { st.parte = v; pannello(); } }).el].concat(c.campi(Z)) : [h('p', { class: 'lb-nt', style: 'color:var(--tx)', html: esercizio(st.eg).testo })]; posto.appendChild(L.gruppo('', [menuEsercizi()].concat(P))); posto.appendChild(L.gruppo('Come si fa', [boxP])); passi(); }
  if (M === 'prevedi') { posto.appendChild(quiz.el); if (d && d.chiusa && d.parte) posto.appendChild(h('div', { class: 'lb-riga' }, [L.pulsante('Vedi tutti i passaggi', function () { st.n = d.e.n; st.d[st.n] = completa(d.e, st.d[st.n]); st.es[st.n] = 'mia'; calcola(d.parte); })])); }
  if (M === 'sfida') { posto.appendChild(sfide.el); if (s && s.campi) s.campi(Z).filter(Boolean).forEach(function (e) { posto.appendChild(e); }); }
 }

 /* ----- Guidato: la matrice si riduce davvero, la figura segue ----- */
 function passi() { st.e = st.eg === 'mia' ? unisci(unisci({}, st.d[st.n]), { che: st.parte }) : esercizio(st.eg); ric = c.ricetta(st.e); st.E0 = null; boxP.innerHTML = ''; PS = B.passi({ elenco: ric, onPasso: passo }); boxP.appendChild(PS.el); passo(0, false); }
 function passo(k, av) {
  var p = ric[k - 1], w = (p || ric[0]).vedi, prima = st.q && st.q.n, q, i; for (i = k - 1; w === undefined && i >= 0; i--) w = ric[i].vedi; matrice.mostra(ric, k, av); q = w ? c.quadro(st.e, w, !p) : null;
  carica(q); if (q) sotto.style.visibility = p && !w.zitto ? '' : 'hidden'; tutto(); inquadra(!q || prima !== q.n); if (q && p && av && w.corre) c.parti(q, w, Z);
 }

 /* ----- Prevedi e Sfida ----- */
 function mostra(d) { st.dom = d; st.E0 = null; carica(c.quadro(d.e, d.chiusa ? d.dopo : d.vedi)); }
 quiz = B.quiz({ tipi: c.tipi, genera: c.domanda, onEsito: function (d, ok) { esito(d.tool, ok); }, mostra: function (d) { mostra(d); if (st.modo === 'prevedi') pannello(); tutto(); inquadra(true); },
  svela: function (d) { mostra(d); pannello(); tutto(); inquadra(); if (d.dopo.corre) c.parti(st.q, d.dopo, Z); else L.annuncia(descrivi()); } });
 function vinta() { st.vinta = true; if (c.vinta) c.vinta(st.q); else st.q.cop = {}; comandi(); tutto(); }
 sfide = L.sfide({ onEsito: function (i, ok) { esito(c.sfide[i].tool, ok); }, elenco: c.sfide.map(function (s) {
  return { nome: s.nome.replace(/^\d+ · /, ''), testo: s.testo, aiuto: s.aiuto, spiega: s.spiega,
   prepara: function () { st.sf = s; st.vinta = false; var q = c.quadro(s.e, s.vedi), z = c.quadro(s.fine || s.e, s.vediFine || s.vedi); if (s.mano) q.mano = s.mano; st.E0 = RQ.map(function (l) { return Math.max(c.grandezza(q, l), c.grandezza(z, l)); }); carica(q); if (st.modo === 'sfida') pannello(); tutto(); inquadra(); },
   verifica: function () { prima().finisci(); finisci(); var r = s.prova(st.q); if (r[0] && !st.vinta) vinta(); return { ok: r[0], testo: r[0] ? '' : r[1] }; },
   mostra: function () { ferma(); s.mostra(st.q, Z); } };
 }) });
 function modo(M) {
  ferma(); matrice.ferma(); st.modo = M; st.sf = null; st.vinta = false; sotto.style.visibility = ''; if (M !== 'Guidato') matrice.via();
  if (M === 'prevedi') { if (!quiz.ora() || quiz.ora().chiusa) quiz.nuova(); else { mostra(quiz.ora()); pannello(); tutto(); inquadra(true); } return; } if (M === 'sfida') { sfide.apri(sfide.ora()); return; } if (M === 'Guidato') { pannello(); return; }
  pannello(); libera(); tutto(); inquadra();
 }
 var e0 = dati && esercizio(dati), x0 = dati && !e0 && c.esempi.filter(function (e) { return e.id === dati; })[0]; if (x0) { if (x0.tema) st.tema = x0.tema; st.n = x0.n; st.d[x0.n] = c.prendi(x0); st.es[x0.n] = x0.id; } if (e0) { st.eg = e0.id; b.modo('Guidato', true); } modo(e0 ? 'Guidato' : 'esplora'); inquadra(true);
 return Z;
}

g.AlgLab = { monta: monta, nudo: nudo, unisci: unisci, lato: lato, compiti: compiti };
if (typeof module !== 'undefined') module.exports = g.AlgLab;
})(typeof window !== 'undefined' ? window : globalThis);
