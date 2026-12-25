/* Disegno tecnico · Blocco 11, laboratorio "Numeri di posizione e distinta" (LabDistinta), come si fa sul disegno di un complessivo:
 *  1. i numeri: si cliccano i pezzi della sezione nell'ordine di montaggio (slide 5 p. 42: i numeri seguono un ordine), e nel 3D ogni pezzo va al suo posto;
 *  2. nome e quantità di ogni numero, contando i pezzi anche dove la sezione non li mostra;
 *  3. la sigla dei pezzi unificati, dalle misure lette sul disegno (SIGLE: la sigla giusta sta in insiemi.js, qui gli sbagli più comuni con il loro perché).
 * Prove: tests/lab_distinta_disegno_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null, D = g.DisInsiemi || req('./insiemi.js'), G = g.DisGruppo || req('./gruppo.js'), U = g.FisUI || req('../../fisica/core/ui.js');
var h = U.h, min = G.min, ALTRI = ['Copiglia', 'Ghiera', 'Molla', 'Cuscinetto'];
/* gruppo → pezzo → [misure che si leggono, [sigla sbagliata, perché], [sigla sbagliata, perché]] */
var SIGLE = {
 puleggia: {
  linguetta: ['larga 6 mm, alta 6 mm e lunga 28 mm, con le estremità tonde', ['Linguetta B 6 × 6 × 28 UNI 6604', 'La B indica le estremità diritte: queste sono tonde, cioè forma A.'], ['Linguetta A 6 × 6 × 40 UNI 6604', '40 mm è la lunghezza del mozzo, non quella della linguetta.']],
  rosetta: ['foro da 17 mm, diametro esterno 30 mm, montata sulla filettatura M16', ['Rosetta ISO 7089 - 17', '17 mm è il foro: nella sigla va il diametro della filettatura su cui si monta.'], ['Rosetta ISO 7089 - 30', '30 mm è il diametro esterno: nella sigla va il diametro della filettatura su cui si monta.']],
  dado: ['chiave da 24 mm, alto 14,8 mm, avvitato sulla filettatura M16', ['Dado ISO 4032 - M24', '24 mm è la chiave, cioè la distanza tra due facce opposte: nella sigla va la filettatura.'], ['Dado ISO 4017 - M16', 'La ISO 4017 è la norma delle viti a testa esagonale.']]
 },
 piastrina: {
  linguetta: ['larga 8 mm, alta 7 mm e lunga 22 mm, con le estremità tonde', ['Linguetta A 7 × 8 × 22 UNI 6604', 'Si scrive prima la larghezza, poi l\'altezza e la lunghezza: 8 × 7 × 22.'], ['Linguetta A 8 × 7 × 40 UNI 6604', '40 mm è la lunghezza del mozzo, non quella della linguetta.']],
  vite: ['testa esagonale alta 3,5 mm con chiave da 8 mm, gambo M5 lungo 16 mm', ['Vite ISO 4017 - M5 × 19,5', 'La testa esagonale non si conta: la lunghezza è quella del gambo.'], ['Vite ISO 4762 - M5 × 16', 'La ISO 4762 è la vite a testa cilindrica con esagono incassato.']]
 },
 cilindro: {
  prigioniero: ['barra filettata M6 lunga 85 mm: 10 mm sono avvitati nella piastra, 75 mm sporgono', ['Vite prigioniera M6 × 85', 'La parte avvitata nella piastra non si conta: la lunghezza è quella che sporge.'], ['Vite ISO 4017 - M6 × 75', 'È la sigla di una vite a testa esagonale: il prigioniero non ha testa.']],
  dado: ['chiave da 10 mm, alto 5,2 mm, avvitato sulla filettatura M6', ['Dado ISO 4032 - M10', '10 mm è la chiave: nella sigla va la filettatura.'], ['Dado ISO 7089 - M6', 'La ISO 7089 è la norma delle rosette piane.']],
  controdado: ['chiave da 18 mm, alto 10,8 mm, avvitato sulla filettatura M12', ['Dado ISO 4032 - M18', '18 mm è la chiave: nella sigla va la filettatura.'], ['Dado ISO 4017 - M12', 'La ISO 4017 è la norma delle viti a testa esagonale.']]
 },
 supporto: { vite: ['testa esagonale alta 6,4 mm con chiave da 16 mm, gambo M10 lungo 35 mm', ['Vite ISO 4017 - M10 × 20', '20 mm è lo spessore del coperchio: nella sigla va tutto il gambo.'], ['Vite ISO 4762 - M10 × 35', 'La ISO 4762 è la vite a testa cilindrica con esagono incassato.']] },
 rullo: { spina: ['diametro 5 mm, lunga 35 mm', ['Spina elastica 35 × 5 ISO 13337', 'Si scrive prima il diametro, poi la lunghezza.'], ['Spina elastica 5 × 38 ISO 13337', '38 mm è il diametro del mozzo in cui entra: la spina è un po\' più corta.']] },
 ruota: { anello: ['montato su un perno da 18 mm, in una gola con il fondo da 17 mm', ['Anello elastico 17 UNI 7435', '17 mm è il fondo della gola: nella sigla va il diametro del perno.'], ['Anello elastico 18 UNI 7437', 'La UNI 7437 è la norma degli anelli per fori: qui l\'anello sta su un perno.']] }
};
function unificati(I) { return I.pezzi.filter(function (p) { return p.sigla; }).map(function (p) { return p.id; }); }
/* domanda sulla sigla di un pezzo: { id, testo, opz, ok, perche: [spiegazione di ogni opzione] } */
function sigla(I, id, rnd) {
 var p = D.pezzo(I, id), S = SIGLE[I.id][id], o = G.mescola([0, 1, 2], rnd); return { id: id, testo: p.nome + ': ' + S[0] + '. Come si scrive nella distinta?', opz: o.map(function (i) { return i ? S[i][0] : p.sigla; }), ok: o.indexOf(0), perche: o.map(function (i) { return i ? S[i][1] : 'Giusto.'; }) };
}
/* nomi tra cui scegliere: quelli del gruppo e due che non c'entrano */
function nomi(I, rnd) { return G.mescola(I.pezzi.map(function (p) { return p.nome; }).concat(G.mescola(ALTRI, rnd).slice(0, 2)), rnd); }
/* righe = { id: { nome, q } } → { id: { nome: giusto?, q: giusta? } }, e che cosa dire */
function controlla(I, righe) {
 var o = {}, visti = {}, doppi = []; I.pezzi.forEach(function (p) { var r = righe[p.id] || {}; o[p.id] = { nome: r.nome === p.nome, q: +r.q === p.q }; if (r.nome) { if (visti[r.nome] && doppi.indexOf(r.nome) < 0) doppi.push(r.nome); visti[r.nome] = 1; } });
 var n = 0, q = 0; I.pezzi.forEach(function (p) { if (!o[p.id].nome) n++; if (!o[p.id].q) q++; });
 return { esiti: o, ok: !n && !q, vuote: I.pezzi.filter(function (p) { var r = righe[p.id] || {}; return !r.nome || !r.q; }).length,
  consigli: [doppi.length ? '"' + doppi[0] + '" è in due righe: pezzi uguali hanno un numero solo.' : '', n ? (n === 1 ? 'Un nome è sbagliato' : n + ' nomi sono sbagliati') + ': confronta la sezione con il 3D.' : '', q ? (q === 1 ? 'Una quantità è sbagliata' : q + ' quantità sono sbagliate') + ': conta i pezzi nel 3D.' : ''].filter(Boolean) };
}
/* pallini dei numeri, con la linea di richiamo che finisce con un punto dentro il pezzo */
function pallini(N) {
 return N.map(function (n) {
  var a = Math.atan2(n.p[1] - n.c[1], n.p[0] - n.c[0]), q = [n.c[0] + 4.6 * Math.cos(a), n.c[1] + 4.6 * Math.sin(a)];
  return '<g data-n="' + n.id + '" data-premi="numero ' + n.n + '" pointer-events="all" style="cursor:pointer"><line x1="' + n.p[0] + '" y1="' + -n.p[1] + '" x2="' + q[0] + '" y2="' + -q[1] + '" stroke="#1b2233" stroke-width="0.35"/><circle cx="' + n.p[0] + '" cy="' + -n.p[1] + '" r="0.9" fill="#1b2233"/><circle class="pal" cx="' + n.c[0] + '" cy="' + -n.c[1] + '" r="4.6" fill="#fff" stroke="#1b2233" stroke-width="0.35"/><text x="' + n.c[0] + '" y="' + (-n.c[1] + 1.8) + '" font-size="5" text-anchor="middle" font-family="system-ui,sans-serif" fill="#1b2233">' + n.n + '</text></g>';
 }).join('');
}

function mount(el, opts) {
 var K = g.DisBanco, L = g.Lab, n = 0, st = { punti: { ok: 0, tot: 0 }, colori: true, fatti: {} }, B = K.banco(el, {}), corre = null, q = K.compito(), righeEl = {};
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b11-distinta-' + (++n), ok); }
 function numero(id) { return st.ordine.indexOf(id) + 1; }
 function svelato(id) { return st.fase === 'sigle' || st.fase === 'fine' || (st.fatte && st.fatte[id]); }
 function nomeDi(id) { return svelato(id) ? numero(id) + ' · ' + D.pezzo(st.I, id).nome : ''; }
 var cv = h('canvas', {}), tre = G.tre(cv, { titolo: 'Il gruppo in 3D', nome: nomeDi, clic: scegli, sopra: sopra, vivo: function () { return svelato(st.vivo) ? st.vivo : null; }, acceso: function () { return svelato(st.sel) ? st.sel : null; }, nomi: function () { return true; } });
 var fo = G.foglio({ nome: function (id) { return numero(id) ? 'pezzo numero ' + numero(id) : 'pezzo senza numero'; }, clic: function (id) { if (id) scegli(id); }, sopra: sopra, acceso: function () { return st.sel; }, vivo: function () { return st.vivo; }, colori: function () { return st.colori; } });
 fo.el.setAttribute('aria-label', 'Sezione del gruppo'); fo.el.setAttribute('role', 'group');
 var iC = L.interruttore({ nome: 'Colori', val: true, onch: function (v) { st.colori = v; fo.segna(); } }), mg = L.menu({ nome: 'Gruppo', opzioni: voci(), val: '', onch: apri }); mg.el.style.order = -2;
 var dF = h('div', {}, [fo.el, iC.el]), d3 = h('div', {}, [cv]); B.sx.appendChild(K.due(dF, d3, true)); B.dx.appendChild(mg.el); B.dx.appendChild(q.el);
 function voci() { return D.elenco.map(function (I) { return [I.id, I.nome + (st.fatti[I.id] ? ' ✓' : '')]; }); }
 function tutti(v) { var o = {}; st.I.pezzi.forEach(function (p) { o[p.id] = p.id === st.I.base ? 0 : v; }); return o; }
 function porta(fine, ms) { if (corre) corre.ferma(); var I = st.I; corre = G.porta(cv, st.dove, fine, function (veloce) { if (st.I === I) tre.metti(I, st.dove, veloce); }, { ms: ms || 600, poi: function () { corre = null; } }); }

 function apri(id) {
  if (corre) corre.ferma(); st.I = D.trova(id); st.fase = 'numeri'; st.ordine = [st.I.base]; st.err = 0; st.righe = {}; st.fatte = {}; st.esiti = null; st.sel = st.vivo = null; st.msg = null; st.primo = true; st.nomi = nomi(st.I); st.dove = tutti(1); st.sigle = unificati(st.I); st.dom = null; st.giuste = 0; mg.opzioni(voci(), id);
  st.N = D.numeri(st.I, D.sezione(st.I)); foglio(); tre.metti(st.I, st.dove); upd();
 }
 function foglio() { var b = D.box(st.I); fo.metti(st.I, { sopra: pallini(st.N.filter(function (x) { return (x.n = numero(x.id)) > 0; })), box: [b[0] - 6, b[1] - 19, b[2] + 6, b[3] + 19], margine: 3 }); accendi(); }
 /* pallino e riga del pezzo scelto o indicato */
 function accendi() {
  [].forEach.call(fo.el.querySelectorAll('[data-n]'), function (e) { var id = e.getAttribute('data-n'), su = id === st.sel || id === st.vivo; e.querySelector('.pal').setAttribute('fill', su ? '#cfe0ff' : '#fff'); e.querySelector('.pal').setAttribute('stroke', su ? '#1c62d1' : '#1b2233'); e.querySelector('.pal').setAttribute('stroke-width', su ? 0.8 : 0.35); e.querySelector('line').setAttribute('stroke', su ? '#1c62d1' : '#1b2233'); });
  Object.keys(righeEl).forEach(function (id) { righeEl[id].style.background = id === st.sel || id === st.vivo ? '#26356e' : ''; });
 }
 function sopra(id) { if (id === st.vivo) return; st.vivo = id; fo.segna(); accendi(); tre.disegna(); }
 function scegli(id) {
  if (!id) return; if (st.fase === 'numeri') return numera(id);
  st.sel = id; fo.segna(); accendi(); tre.disegna(); var s = righeEl[id] && righeEl[id].querySelector('select:not(:disabled)'); if (s && st.fase === 'nomi') { s.focus({ preventScroll: true }); if (g.innerWidth < 860) K.inVista(righeEl[id], dF.offsetHeight + 8); else righeEl[id].scrollIntoView({ block: 'nearest' }); }
 }

 /* ----- 1. i numeri, nell'ordine di montaggio ----- */
 function numera(id) {
  if (numero(id)) return; var m = D.mossa(st.I, st.ordine, id); if (!m.ok) { st.err++; st.msg = { ok: false, t: 'Non ancora', s: m.perche }; upd(); return; }
  st.ordine.push(id); st.msg = null; var z = {}; z[id] = 0; foglio(); porta(z, 550);
  if (st.ordine.length === st.I.pezzi.length) { esito(!st.err); st.msg = { ok: true, t: st.err ? 'Numeri a posto' : 'Numeri a posto, senza errori' }; aiNomi(); } upd();
 }
 function aiNomi() { st.fase = 'nomi'; st.primo = true; st.vivo = null; g.setTimeout(function () { if (st.fase === 'nomi' && cv.isConnected) porta(tutti(1), 900); }, 900); } // si riapre, per contare i pezzi

 /* ----- 2. nomi e quantità ----- */
 function verifica() {
  var c = controlla(st.I, st.righe); if (c.vuote) { st.msg = { ok: false, t: 'Completa tutte le righe', s: c.vuote === 1 ? 'Ne manca una.' : 'Ne mancano ' + c.vuote + '.' }; upd(); K.inVista(q.fare, dF.offsetHeight + 8); return; } if (st.primo) { st.primo = false; esito(c.ok); }
  st.esiti = c.esiti; Object.keys(c.esiti).forEach(function (id) { if (c.esiti[id].nome && c.esiti[id].q) st.fatte[id] = 1; }); if (c.ok) return alleSigle(); st.msg = { ok: false, t: 'Correggi le caselle in arancio', s: c.consigli.join(' ') }; upd(); tre.disegna(); K.inVista(q.fare, dF.offsetHeight + 8);
 }
 function alleSigle() { st.fase = 'sigle'; st.sel = null; st.msg = { ok: true, t: 'Nomi e quantità giusti' }; st.sigle = st.sigle.sort(function (a, b) { return numero(a) - numero(b); }); st.k = -1; st.giuste = 0; prossima(); K.inVista(q.fare); }
 function mostrami() {
  if (st.fase === 'numeri') { esito(false); D.ordine(st.I).forEach(function (id) { if (!numero(id) && D.mossa(st.I, st.ordine, id).ok) st.ordine.push(id); }); while (st.ordine.length < st.I.pezzi.length) st.I.pezzi.forEach(function (p) { if (!numero(p.id) && D.mossa(st.I, st.ordine, p.id).ok) st.ordine.push(p.id); }); st.msg = { ok: true, t: 'Ecco un ordine che funziona' }; foglio(); aiNomi(); upd(); }
  else { if (st.primo) { st.primo = false; esito(false); } st.I.pezzi.forEach(function (p) { st.righe[p.id] = { nome: p.nome, q: p.q }; st.fatte[p.id] = 1; }); alleSigle(); st.msg = { ok: true, t: 'Ecco nomi e quantità' }; upd(); }
 }

 /* ----- 3. le sigle ----- */
 function prossima() { st.k++; if (st.k >= st.sigle.length) { esito(st.giuste === st.sigle.length); st.fase = 'fine'; st.sel = null; st.dom = null; st.fatti[st.I.id] = true; mg.opzioni(voci(), st.I.id); st.msg = { ok: true, t: st.sigle.length === 1 ? (st.giuste ? 'Sigla giusta' : 'La sigla da rivedere è qui sotto') : 'Sigle giuste: ' + st.giuste + ' su ' + st.sigle.length }; } else { st.dom = sigla(st.I, st.sigle[st.k]); st.dom.scelta = null; st.sel = st.dom.id; } fo.segna(); accendi(); tre.disegna(); upd(); }
 function risponde(i) { if (st.dom.scelta !== null) return; st.dom.scelta = i; st.msg = null; if (i === st.dom.ok) st.giuste++; upd(); }

 /* ----- riquadro ----- */
 function campo(id, che, voci, w) {
  var r = st.righe[id] || {}, x = U.selettore([['', '—']].concat(voci), r[che] === undefined ? '' : String(r[che]), function (v) { (st.righe[id] = st.righe[id] || {})[che] = che === 'q' && v ? +v : v; st.msg = null; if (st.esiti) st.esiti = null; });
  x.setAttribute('aria-label', (che === 'q' ? 'quantità' : 'nome') + ' del numero ' + numero(id)); x.style.cssText = 'width:' + w + ';min-width:0;font-size:15px;padding:5px 6px' + (st.esiti && !st.esiti[id][che] ? ';border-color:var(--rv);box-shadow:inset 0 0 0 1px var(--rv)' : ''); x.disabled = !!st.fatte[id] || st.fase !== 'nomi'; x.addEventListener('focus', function () { st.sel = id; fo.segna(); accendi(); tre.disegna(); }); return x;
 }
 function tabella() {
  var t = h('table', { style: 'display:table;border-collapse:collapse;width:100%;font-size:15px;margin:0 0 8px' }), c = 'padding:4px 5px;border-bottom:1px solid var(--bd);vertical-align:middle;'; righeEl = {}; t.appendChild(h('tr', {}, ['N.', 'Nome', 'Q.tà'].map(function (x) { return h('th', { scope: 'col', style: c + 'text-align:left;color:var(--mu)', text: x }); })));
  st.ordine.forEach(function (id) {
   var p = D.pezzo(st.I, id), scritta = st.fase !== 'nomi', nota = st.fase === 'fine' || (p.sigla && st.fase === 'sigle' && st.sigle.indexOf(id) < st.k + (st.dom && st.dom.scelta !== null ? 1 : 0)) ? p.sigla || 'materiale: ' + p.mat : '';
   righeEl[id] = h('tr', { onpointerenter: function () { sopra(id); }, onpointerleave: function () { sopra(null); } }, [h('td', { style: c + 'font-weight:700;width:26px', text: String(numero(id)) }), h('td', { style: c }, scritta ? [h('div', { text: p.nome }), nota ? h('div', { style: 'font-size:14px;color:var(--mu)', text: nota }) : null] : [campo(id, 'nome', st.nomi.map(function (x) { return [x, x]; }), '100%')]), h('td', { style: c + 'width:62px' }, scritta ? [h('span', { text: String(p.q) })] : [campo(id, 'q', [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']], '58px')])]); t.appendChild(righeEl[id]);
  }); return t;
 }
 function upd() {
  var f = st.fase, t = q.testo, c = q.fare, i = D.elenco.indexOf(st.I); t.innerHTML = c.innerHTML = ''; righeEl = {}; dF.classList.toggle('dis-resta', f === 'nomi'); d3.classList.toggle('dis-dopo', f !== 'numeri');
  t.appendChild(h('p', { class: 'dom', style: 'margin-bottom:4px', text: { numeri: '1. Metti i numeri di posizione', nomi: '2. Nome e quantità', sigle: '3. Sigle dei pezzi unificati', fine: 'Distinta completa' }[f] }));
  if (!(f === 'nomi' && st.msg && !st.msg.ok)) t.appendChild(h('p', { style: 'margin:0 0 8px;font-size:15px;line-height:1.45', text: { numeri: 'I numeri seguono un ordine: qui quello di montaggio. Il numero 1 è il pezzo di partenza. Clicca nella sezione il pezzo che monteresti dopo, uno alla volta.', nomi: 'Riconosci ogni pezzo e conta quanti ce ne sono. Un clic su un numero porta alla sua riga.', sigle: 'Un pezzo unificato si compra: nella distinta basta la sua sigla. Gli altri si costruiscono e hanno il loro disegno di particolare.', fine: 'Di ogni parte: numero, nome, quantità, sigla oppure materiale. I materiali sono un esempio.' }[f] }));
  if (f === 'numeri') t.appendChild(h('div', { style: 'font-size:15px;font-weight:600', text: 'Numeri messi: ' + st.ordine.length + ' su ' + st.I.pezzi.length + (st.err ? ' · errori ' + st.err : '') }));
  if (st.msg) (f === 'numeri' ? t : c).appendChild(h('div', { class: 'fbk ' + (st.msg.ok ? 'si' : 'no'), style: 'margin:' + (f === 'numeri' ? '8px 0 0' : '0 0 8px') }, [h('b', { class: 'e', text: (st.msg.ok ? '✅ ' : '❌ ') + st.msg.t }), st.msg.s ? h('span', { text: st.msg.s }) : null]));
  if (f === 'sigle') {
   var d = st.dom, op = h('div', { class: 'op', role: 'group', 'aria-label': 'Risposte' }); c.appendChild(h('p', { style: 'margin:0 0 8px;font-weight:600;line-height:1.4', text: numero(d.id) + ' · ' + d.testo }));
   d.opz.forEach(function (x, j) { var fin = d.scelta !== null, b = h('button', { type: 'button', class: 'lb-op' + (fin ? (j === d.ok ? ' si' : j === d.scelta ? ' no' : '') : ''), text: (fin ? (j === d.ok ? '✓ ' : j === d.scelta ? '✗ ' : '') : '') + x, onclick: function () { risponde(j); } }); b.disabled = fin; op.appendChild(b); }); c.appendChild(op);
   if (d.scelta !== null) { c.appendChild(h('div', { class: 'fbk ' + (d.scelta === d.ok ? 'si' : 'no'), style: 'margin:8px 0' }, [h('b', { class: 'e', text: d.scelta === d.ok ? '✅ Giusto' : '❌ Non è quella' }), h('span', { text: d.perche.filter(function (_, j) { return j !== d.ok && (d.scelta === d.ok || j === d.scelta); }).join(' ') })])); c.appendChild(L.pulsante(st.k + 1 < st.sigle.length ? 'Prossimo pezzo →' : 'Completa la distinta →', prossima, { classe: 'pri' })); }
   c.appendChild(h('div', { style: 'height:10px' }));
  }
  if (f !== 'numeri') c.appendChild(tabella());
  c.appendChild(h('div', { class: 'lb-riga', style: f === 'numeri' ? 'margin-top:8px' : '' }, f === 'numeri' ? [L.pulsante('Mostrami', mostrami), L.pulsante('Ricomincia', function () { apri(st.I.id); })] : f === 'nomi' ? [L.pulsante('Verifica', verifica, { classe: 'pri' }), L.pulsante('Mostrami', mostrami), L.pulsante('Ricomincia', function () { apri(st.I.id); })] : f === 'fine' ? [L.pulsante('Prossimo gruppo →', function () { apri(D.elenco[(i + 1) % D.elenco.length].id); }, { classe: 'pri' }), L.pulsante('Rifalla', function () { apri(st.I.id); })] : []));
  if (st.punti.tot) c.appendChild(h('div', { style: 'font-size:14px;color:var(--mu)', text: 'Giusti al primo colpo: ' + st.punti.ok + ' su ' + st.punti.tot })); accendi();
 }
 apri((D.trova(opts.dati) || D.elenco[0]).id);
}

g.LabDistinta = { mount: mount, _core: { SIGLE: SIGLE, ALTRI: ALTRI, unificati: unificati, sigla: sigla, nomi: nomi, controlla: controlla, pallini: pallini } };
if (typeof module !== 'undefined') module.exports = g.LabDistinta;
})(typeof window !== 'undefined' ? window : globalThis);
