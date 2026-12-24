/* Disegno tecnico · Blocco 11, laboratorio "Caccia all'errore" (LabErrore): nella sezione di un complessivo si clicca il punto che non va, poi si dice perché;
 * alla fine il disegno sbagliato e quello giusto stanno uno accanto all'altro, con il punto segnato. I casi (CASI) e il luogo dell'errore stanno in insiemi.js:
 * il disegno sbagliato è calcolato, non disegnato. Prove: tests/lab_errore_disegno_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null, D = g.DisInsiemi || req('./insiemi.js'), G = g.DisGruppo || req('./gruppo.js'), U = g.FisUI || req('../../fisica/core/ui.js');
var h = U.h, min = G.min;
var CONTROLLI = ['Viti, dadi, rosette, perni, alberi e linguette interi; tutti gli altri pezzi tagliati e tratteggiati.', 'Tratteggi diversi, per verso o per passo, tra i pezzi che si toccano.', 'Filetti: linea fine del nocciolo sulla vite, del diametro nominale nel foro, e riga di fine filettatura.', 'Fori ciechi filettati più profondi della vite.', 'Fori passanti più larghi della vite.', 'Gioco tra il dorso della linguetta e il fondo della cava del mozzo.', 'Sede dell\'albero un po\' più corta del mozzo, così la rosetta preme sul mozzo.', 'Ogni pezzo fermo anche lungo l\'asse.'];
/* un disegno: k = indice del caso; oltre la fine = nessun errore. Quattro frasi, una sola vera */
function genErrore(rnd, id, k) {
 rnd = rnd || Math.random; var I = id ? D.trova(id) : D.elenco[Math.floor(rnd() * D.elenco.length)], C = D.CASI[I.id]; if (k === undefined) k = Math.floor(rnd() * (C.length + 0.6)); var c = C[k] || null, giusta = c ? c[0] : 'nessuno';
 var altre = C.map(function (x) { return x[0]; }).concat(['nessuno', 'filetto', 'uguale', 'intero', 'manca']).filter(function (x, i, a) { return x !== giusta && a.indexOf(x) === i && (x !== 'filetto' || I.pezzi.some(function (p) { return p.fil; })) && (x !== 'manca' || C.some(function (y) { return y[0] === 'manca'; })); }).sort(function () { return rnd() - 0.5; }).slice(0, 3);
 var o = [giusta].concat(altre).sort(function () { return rnd() - 0.5; }); return { I: I, c: c, opz: o, ok: o.indexOf(giusta), perche: c ? c[2] : 'Il disegno è corretto: tratteggi diversi tra i pezzi a contatto, viti e alberi interi, giochi e filetti al loro posto.' };
}
/* le frasi tra cui scegliere il perché, quando il punto è già segnato: "nessun errore" non serve più */
function perche(e) { return e.opz.filter(function (k) { return k !== 'nessuno'; }); }
/* tutti i disegni, uno per caso più uno corretto per gruppo, mescolati */
function mazzo(gruppo, rnd) { var L = []; D.elenco.forEach(function (I) { if (!gruppo || I.id === gruppo) for (var k = 0; k <= D.CASI[I.id].length; k++) L.push([I.id, k]); }); for (var i = L.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = L[i]; L[i] = L[j]; L[j] = t; } return L; }
/* rettangoli attorno alle macchie di un pezzo, uno per copia */
function riquadri(I, id) { return D.solidi(I, D.pezzo(I, id)).filter(function (s) { return s.box[1][1] > 1e-6; }).map(function (s) { return [s.box[0][0], s.box[0][2], s.box[1][0], s.box[1][2]]; }); }
function segno(e, zone, col) {
 var R = e.luogo, s = R.ids.map(function (id) { return '<path d="' + (zone[id] || '') + '" fill="' + col + '" fill-opacity="0.3"/>'; }).join(''), q = R.box.concat(e.c[0] === 'uguale' ? [] : [].concat.apply([], R.ids.map(function (id) { return riquadri(e.I, id); })));
 return s + q.map(function (b) { return '<rect x="' + (b[0] - 1.5) + '" y="' + (-b[3] - 1.5) + '" width="' + (b[2] - b[0] + 3) + '" height="' + (b[3] - b[1] + 3) + '" rx="2.5" fill="' + col + '" fill-opacity="' + (R.ids.length ? 0 : 0.1) + '" stroke="' + col + '" stroke-width="0.8"/>'; }).join('');
}

function mount(el, opts) {
 var K = g.DisBanco, L = g.Lab, n = 0, st = { punti: { ok: 0, tot: 0 }, gruppo: '', mazzo: [], fatti: 0 }, B = K.banco(el, {});
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b11-errore-' + (++n), ok); }
 function vuoto() { return ''; } var fo = G.foglio({ nome: vuoto, colori: function () { return false; } }), fo2 = G.foglio({ nome: vuoto, colori: function () { return false; } });
 function titolo(t, col) { return h('div', { style: 'font-size:15px;font-weight:600;margin:0 0 6px;color:' + col, text: t }); }
 var t1 = titolo('Disegno sbagliato', 'var(--rv)'), t2 = titolo('Disegno corretto', 'var(--ok)'), b1 = h('div', {}, [t1, fo.el]), b2 = h('div', {}, [t2, fo2.el]), nota = h('div', { class: 'nt', text: 'Clicca il punto che non ti convince. Per guardare da vicino: +, rotellina dopo un clic, oppure due dita. Il gioco sopra le linguette è disegnato più grande del vero.' });
 B.sx.appendChild(K.due(b1, b2)); B.sx.appendChild(nota); fo2.el.setAttribute('aria-label', 'Disegno corretto');
 var mg = L.menu({ nome: 'Gruppi', opzioni: [['', 'Tutti']].concat(D.elenco.map(function (I) { return [I.id, I.nome]; })), val: '', onch: function (v) { st.gruppo = v; st.mazzo = []; nuova(); } }), q = K.compito(), lista = h('ul', { style: 'margin:6px 0;padding-left:20px;font-size:15px;line-height:1.45' }, CONTROLLI.map(function (t) { return h('li', { text: t }); }));
 mg.el.style.order = -2; B.dx.appendChild(mg.el); B.dx.appendChild(q.el); B.dx.appendChild(L.gruppo('Che cosa controllare in un complessivo', [lista], { chiuso: true }));
 function nuova() {
  if (!st.mazzo.length) { st.mazzo = mazzo(st.gruppo, Math.random); st.tot = st.mazzo.length; } var c = st.mazzo.pop(), e = st.e = genErrore(Math.random, c[0], c[1]);
  if (e.c) e.luogo = D.luogo(e.I, e.c); e.opz2 = perche(e); st.fase = 'dove'; st.prove = 0; st.trovato = false; st.scelta = null; st.msg = null; b2.style.display = t1.style.display = 'none'; disegna(); upd();
 }
 function disegna() {
  var e = st.e, c = e.c && e.c[1], solo = c && c.via ? e.I.pezzi.map(function (p) { return p.id; }).filter(function (id) { return id !== c.via; }) : null, giusto = G.pronta(e.I, null), fine = st.fase === 'fine' && e.c; e.M = giusto.mappa;
  fo.metti(e.I, { err: c || null, solo: solo, sopra: e.c && st.fase !== 'dove' ? segno(e, giusto.zone, '#c2255c') : '' }); fo.el.style.cursor = st.fase === 'dove' ? 'crosshair' : '';
  b2.style.display = fine ? '' : 'none'; t1.style.display = fine ? '' : 'none'; nota.style.display = st.fase === 'dove' ? '' : 'none'; if (fine) fo2.metti(e.I, { sopra: segno(e, giusto.zone, '#0f7040') });
 }
 function dove(p, m) { // clic nel punto p = [x, z]
  if (st.fase !== 'dove') return; var e = st.e, id = D.nella(e.M, p[0], p[1]); st.prove++;
  if (e.c && D.nelLuogo(e.luogo, e.M, p[0], p[1], m)) { st.trovato = true; st.fase = 'perche'; st.msg = { ok: true, t: 'Trovato: è qui che qualcosa non va.' }; }
  else if (st.prove < 2) st.msg = { ok: false, t: (id ? 'Lì va tutto bene (' + min(D.pezzo(e.I, id).nome) + ').' : 'Lì non c\'è niente di sbagliato.') + ' Hai ancora un tentativo.' };
  else svela('Neanche lì. '); disegna(); upd();
 }
 function svela(t) { var e = st.e; st.msg = { ok: false, t: t + (e.c ? 'Il punto sbagliato è quello segnato in rosso.' : 'Era tutto giusto: non c\'è nessun errore.') }; if (e.c) st.fase = 'perche'; else { st.fase = 'fine'; esito(false); } }
 function giusto() { var e = st.e; if (e.c) svela('Un errore c\'è. '); else { st.fase = 'fine'; st.trovato = true; st.msg = { ok: true, t: 'Giusto: qui non c\'è nessun errore.' }; esito(true); } disegna(); upd(); }
 function risponde(k) { var e = st.e, ok = k === e.c[0]; st.scelta = k; st.fase = 'fine'; st.msg = { ok: ok, t: ok ? (st.trovato ? 'Giusto' : 'Il perché è giusto') : 'No: ' + min(D.FRASI[e.c[0]]) }; esito(ok && st.trovato); disegna(); upd(); }
 function upd() {
  var e = st.e, f = st.fase, t = q.testo, c = q.fare; t.innerHTML = c.innerHTML = ''; t.appendChild(h('p', { class: 'dom', style: 'margin-bottom:4px', text: f === 'dove' ? 'Dov\'è l\'errore?' : f === 'perche' ? 'Che cosa non va in quel punto?' : e.c ? D.FRASI[e.c[0]] : 'Disegno corretto' }));
  if (f === 'dove') { t.appendChild(h('p', { style: 'margin:0 0 8px;font-size:15px;line-height:1.45', text: e.I.nome + '. ' + e.I.scopo + ' Clicca sul disegno il punto sbagliato: hai due tentativi.' })); c.appendChild(L.pulsante('Per me è tutto giusto', giusto)); }
  if (st.msg && f !== 'fine') c.appendChild(h('div', { class: 'fbk ' + (st.msg.ok ? 'si' : 'no'), style: 'margin:8px 0', text: (st.msg.ok ? '✅ ' : '❌ ') + st.msg.t }));
  if (f === 'perche' || (f === 'fine' && e.c)) { var op = h('div', { class: 'op', role: 'group', 'aria-label': 'Risposte' }); e.opz2.forEach(function (k) { var b = h('button', { type: 'button', class: 'lb-op' + (f === 'fine' ? (k === e.c[0] ? ' si' : k === st.scelta ? ' no' : '') : ''), text: (f === 'fine' ? (k === e.c[0] ? '✓ ' : k === st.scelta ? '✗ ' : '') : '') + D.FRASI[k], onclick: function () { risponde(k); } }); b.disabled = f === 'fine'; op.appendChild(b); }); c.appendChild(op); }
  if (f === 'fine') { c.appendChild(h('div', { class: 'fbk ' + (st.msg.ok ? 'si' : 'no') }, [h('b', { class: 'e', text: (st.msg.ok ? '✅ ' : '❌ ') + st.msg.t }), h('span', { text: e.perche })])); }
  c.appendChild(h('div', { class: 'lb-riga', style: 'margin-top:10px' }, [L.pulsante(f === 'fine' ? 'Prossimo disegno →' : 'Salta', nuova, f === 'fine' ? { classe: 'pri' } : {}), h('span', { style: 'font-size:14px;color:var(--mu)', text: 'Disegno ' + (st.tot - st.mazzo.length) + ' di ' + st.tot + (st.punti.tot ? ' · giusti ' + st.punti.ok + ' su ' + st.punti.tot : '') })]));
 }
 fo.el.addEventListener('click', function (e) { if (!e.target.closest('button')) dove(fo.punto(e), g.matchMedia && g.matchMedia('(pointer:coarse)').matches ? 3 : 1.5); });
 if (g.DISEGNI) g.DISEGNI.mira(fo.el, { nome: 'Sezione del gruppo: scegli il punto sbagliato', passo: 2, grande: 10, punti: function () { return centri(st.e); }, dillo: function (p) { var id = D.nella(st.e.M, p[0], p[1]); return id ? min(D.pezzo(st.e.I, id).nome) : 'fuori dai pezzi'; }, tasti: function () { return 'frecce = spostano la mira di 2 mm (Maiusc = 10) · P = pezzo successivo · Invio = clic · + e − = ingrandimento'; } });
 nuova();
}
/* un punto dentro ogni pezzo, per saltarci con il tasto P */
function centri(e) { return e.centri || (e.centri = D.numeri(e.I, D.sezione(e.I)).map(function (n) { return n.p; })); }

g.LabErrore = { mount: mount, _core: { genErrore: genErrore, perche: perche, mazzo: mazzo, segno: segno, CONTROLLI: CONTROLLI } };
if (typeof module !== 'undefined') module.exports = g.LabErrore;
})(typeof window !== 'undefined' ? window : globalThis);
