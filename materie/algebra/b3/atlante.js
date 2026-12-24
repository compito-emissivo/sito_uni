/* Algebra lineare · Blocco 3 · Laboratori: Vettori nello spazio (V3) e Rette e piani (V4).
 * Tutti i numeri mostrati e tutti i verdetti vengono da AlgCore (frazioni esatte); il disegno usa AlgVista3D.
 * Domande "prevedi e verifica": i dati del pannello restano coperti finché non rispondi. Le risposte si scrivono libere,
 * come nella prima parte del compitino, e sono corrette nella sostanza (stessa retta, stesso piano, stesso numero).
 * Esiti: opts.onResult('atlas-b3-<tool>-<n>', ok); <tool> è uno dei tool nascosti qui sotto, così un errore rimette
 * "da rivedere" proprio l'argomento della domanda. Test: tests/atlante_algebra_b3_test.js. */
(function (g) {
'use strict';
var C = g.AlgCore || (typeof require !== 'undefined' ? require('../core/esatto.js') : null);
var V = C.V;
function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function rv(k, a, b) { var o = []; for (var i = 0; i < (k || 3); i++) o.push(rnd(a === undefined ? -3 : a, b === undefined ? 3 : b)); return o; }
function rvNZ(a, b) { var v; do { v = rv(3, a, b); } while (!v[0] && !v[1] && !v[2]); return v; }
function fq(x) { return C.str(x).replace('-', '−'); }
function fv(v) { return '(' + v.map(fq).join(', ') + ')'; }
function fsq(sq) { return C.strSqrt(sq); }
function gradi(x) { return (Math.round(x * 10) / 10).toString().replace('.', ',') + '°'; }
function angTesto(c2, segno, gr) { var n = C.angoloNotevole(c2, segno); return n !== null ? n + '°' : '≈ ' + gradi(gr); }

/* ---------- verifiche delle risposte scritte (pure, testate) ---------- */
function verificaNumero(txt, atteso) { var x = C.parseQ(txt); if (!x) return { ok: false, msg: 'Scrivi un numero (anche frazione, es. −3/4).' }; return { ok: C.eq(x, atteso) }; }
function verificaVettore(txt, atteso) { var x = C.parseVettore(txt, atteso.length); if (!x) return { ok: false, msg: 'Scrivi ' + atteso.length + ' coordinate, es. (1, −2, 3/4), 1 −2 3/4 (con gli spazi) oppure 5/9(2, 2, 1).' }; return { ok: C.veq(x, atteso) }; }
function verificaRadicale(txt, sqAtteso, segno) { var x = C.parseRadicale(txt); if (!x) return { ok: false, msg: 'Scrivi un numero, anche con radici: 3, 2/3, √2, 2√3/3, 20/√29.' }; return { ok: C.eq(x.sq, sqAtteso) && x.s === (segno === undefined ? (C.isZ(sqAtteso) ? 0 : 1) : segno) }; }
function verificaPiano(txt, atteso) { var p = C.parsePiano(txt); if (!p) return { ok: false, msg: 'Scrivi un\'equazione come 2x − y + 3z = 4.' }; return { ok: C.stessoPiano(p, atteso) }; }
function verificaRettaCart(t1, t2, r) { // due equazioni cartesiane che descrivono esattamente la retta r
 var p1 = C.parsePiano(t1), p2 = C.parsePiano(t2); if (!p1 || !p2) return { ok: false, msg: 'Scrivi due equazioni come x − 3y = −5.' };
 if (C.proporzionali(p1.n, p2.n)) return { ok: false, msg: 'Le due equazioni descrivono piani paralleli o uguali: non bastano per una retta.' };
 return { ok: C.suPiano(r.P, p1) && C.suPiano(r.P, p2) && C.isZ(C.dot(p1.n, r.v)) && C.isZ(C.dot(p2.n, r.v)) };
}

/* ---------- generatori di esercizi (dati interi piccoli, risposte esatte) ---------- */
var ANG_NOT = [0, 30, 45, 60, 90, 120, 135, 150, 180];
function genVettori(tipo) {
 var u, v, k = 0;
 if (tipo === 'ang') { // coppie con angolo notevole, non banale
  do { u = rvNZ(-2, 2); v = rvNZ(-2, 2); k++; } while ((C.angoloNotevole(C.cos2(V(u), V(v)), C.sgn(C.dot(V(u), V(v)))) === null || C.proporzionali(V(u), V(v)) && Math.random() < 0.8) && k < 500);
 } else if (tipo === 'proj') { u = rv(3, -3, 4); do { v = rvNZ(-2, 2); } while (C.isNull(V(v))); }
 else { u = rvNZ(-3, 3); v = rvNZ(-3, 3); if (tipo === 'cross' || tipo === 'area') while (C.proporzionali(V(u), V(v))) v = rvNZ(-3, 3); }
 u = V(u); v = V(v);
 var e = { tipo: tipo, u: u, v: v };
 if (tipo === 'segno') { var s = C.sgn(C.dot(u, v)); e.testo = 'Guarda u e v nel disegno: il prodotto scalare ⟨u, v⟩ è positivo, nullo o negativo?'; e.opz = ['positivo (angolo acuto)', 'nullo (angolo retto)', 'negativo (angolo ottuso)']; e.ok = s > 0 ? 0 : s === 0 ? 1 : 2; e.tool = 'vang'; e.sol = '⟨u, v⟩ = ' + fq(C.dot(u, v)); }
 if (tipo === 'scal') { e.testo = 'Calcola ⟨u, v⟩.'; e.att = C.dot(u, v); e.forma = 'numero'; e.tool = 'vscal'; e.sol = fq(e.att); }
 if (tipo === 'ang') { var c2 = C.cos2(u, v), sg = C.sgn(C.dot(u, v)); e.testo = 'Che angolo formano u e v?'; e.opz = ANG_NOT.map(function (x) { return x + '°'; }); e.ok = ANG_NOT.indexOf(C.angoloNotevole(c2, sg)); e.tool = 'vang'; e.sol = 'cos θ = ' + C.strCos(u, v) + ' → θ = ' + C.angoloNotevole(c2, sg) + '°'; }
 if (tipo === 'proj') { e.testo = 'Calcola la proiezione ortogonale di u sulla retta generata da v.'; e.att = C.proj(u, v); e.forma = 'vettore'; e.tool = 'vproj'; e.sol = '⟨u, v⟩/‖v‖² · v = ' + fq(C.dot(u, v)) + '/' + fq(C.norm2(v)) + ' · ' + fv(v) + ' = ' + fv(e.att); }
 if (tipo === 'cross') { e.testo = 'Calcola u × v.'; e.att = C.cross(u, v); e.forma = 'vettore'; e.tool = 'vcross'; e.sol = fv(e.att); }
 if (tipo === 'area') { e.testo = 'Area del parallelogramma di lati u e v (puoi scrivere radici: √46, 2√3…).'; e.att = C.norm2(C.cross(u, v)); e.forma = 'radicale'; e.tool = 'vcross'; e.sol = '‖u × v‖ = ‖' + fv(C.cross(u, v)) + '‖ = ' + fsq(e.att); }
 return e;
}
function rettaCasuale() { return C.retta(rv(3, -2, 2), rvNZ(-2, 2)); }
function genRette(tipo) {
 var e = { tipo: tipo }, r1, r2, p, P, k = 0;
 if (tipo === 'pos2r') {
  var caso = ['incidenti', 'parallele', 'sghembe', 'incidenti', 'sghembe', 'coincidenti'][rnd(0, 5)];
  r1 = rettaCasuale();
  do {
   if (caso === 'parallele') r2 = C.retta(C.vadd(r1.P, V(rvNZ(-2, 2))), C.vscale(rnd(1, 2) * (Math.random() < 0.5 ? -1 : 1), r1.v));
   else if (caso === 'coincidenti') r2 = C.retta(C.vadd(r1.P, C.vscale(rnd(-2, 2), r1.v)), C.vscale(rnd(1, 2) * (Math.random() < 0.5 ? -1 : 1), r1.v));
   else if (caso === 'incidenti') { var X = C.vadd(r1.P, C.vscale(rnd(-1, 2), r1.v)), w = V(rvNZ(-2, 2)); r2 = C.retta(C.vsub(X, C.vscale(rnd(-1, 1) || 1, w)), w); }
   else r2 = rettaCasuale();
   k++;
  } while (C.posizioneRette(r1, r2).tipo !== caso && k < 500);
  e.A = { k: 'retta', r: r1 }; e.B = { k: 'retta', r: r2 };
  e.testo = 'Prevedi dalle equazioni: le rette r e s sono…'; e.opz = ['incidenti', 'parallele', 'sghembe', 'coincidenti'];
  e.ok = e.opz.indexOf(C.posizioneRette(r1, r2).tipo); e.tool = 'rpos'; e.coperto = true;
 }
 if (tipo === 'rp') {
  var c = ['incidente', 'incidente', 'parallela', 'contenuta'][rnd(0, 3)];
  do { r1 = rettaCasuale(); var n = V(rvNZ(-2, 2)); if (c !== 'incidente') { // n ⟂ v
    var N = C.nucleo([r1.v]); n = C.primitivo(C.vadd(C.vscale(rnd(-1, 1), N[0]), C.vscale(rnd(1, 2), N[1]))); }
   var Q0 = c === 'contenuta' ? r1.P : C.vadd(r1.P, V(rv(3, -2, 2)));
   p = C.pianoPerPuntoNormale(Q0, n); k++;
  } while (C.posizioneRettaPiano(r1, p).tipo !== c && k < 500);
  e.A = { k: 'retta', r: r1 }; e.B = { k: 'piano', p: p };
  var pos = C.posizioneRettaPiano(r1, p);
  e.testo = 'La retta r e il piano π: si incontrano in un solo punto? Se sì, scrivilo; altrimenti scegli il caso.';
  e.opz = ['in un solo punto', 'r è parallela a π (disgiunta)', 'r è contenuta in π']; e.ok = ['incidente', 'parallela', 'contenuta'].indexOf(pos.tipo);
  if (pos.tipo === 'incidente') { e.att = pos.punto; e.forma = 'vettore'; e.dopo = true; } e.tool = 'rint';
 }
 if (tipo === 'projr') { // come la domanda 3 del compitino
  r1 = C.retta(Math.random() < 0.5 ? [0, 0, 0] : rv(3, -2, 2), rvNZ(-2, 2)); do { P = V(rv(3, -3, 3)); } while (C.suRetta(P, r1));
  e.A = { k: 'retta', r: r1 }; e.P = P; e.testo = 'Calcola la proiezione ortogonale R del punto P sulla retta r (come nella domanda 3 del compitino).'; e.att = C.proiettaSuRetta(P, r1); e.forma = 'vettore'; e.tool = 'rproj';
 }
 if (tipo === 'projp') { p = C.piano(rvNZ(-2, 2), rnd(-4, 4)); do { P = V(rv(3, -3, 3)); } while (C.suPiano(P, p)); e.B = { k: 'piano', p: p }; e.P = P; e.testo = 'Calcola la proiezione ortogonale del punto P sul piano π.'; e.att = C.proiettaSuPiano(P, p); e.forma = 'vettore'; e.tool = 'rproj'; }
 if (tipo === 'distp') { p = C.piano(rvNZ(-2, 2), rnd(-4, 4)); do { P = V(rv(3, -3, 3)); } while (C.suPiano(P, p)); e.B = { k: 'piano', p: p }; e.P = P; e.testo = 'Distanza del punto P dal piano π (puoi scrivere radici: 2/3, √6, 5√14/14…).'; e.att = C.dist2PuntoPiano(P, p); e.forma = 'radicale'; e.tool = 'rdist'; }
 if (tipo === 'piano3') {
  var A0, B0, C0; do { A0 = V(rv(3, -2, 2)); B0 = V(rv(3, -2, 2)); C0 = V(rv(3, -2, 2)); } while (C.isNull(C.cross(C.vsub(B0, A0), C.vsub(C0, A0))));
  p = C.pianoPerTrePunti(A0, B0, C0); e.B = { k: 'piano', p: p }; e.punti = [A0, B0, C0];
  e.testo = 'Scrivi un\'equazione cartesiana del piano per A = ' + fv(A0) + ', B = ' + fv(B0) + ', C = ' + fv(C0) + '.'; e.att = p; e.forma = 'piano'; e.tool = 'rpiano'; e.coperto = true;
 }
 if (tipo === 'cart') {
  var P1 = V(rv(3, -2, 2)), P2; do { P2 = V(rv(3, -2, 2)); } while (C.veq(P1, P2));
  r1 = C.rettaPerPunti(P1, P2); e.A = { k: 'retta', r: r1 }; e.punti = [P1, P2];
  e.testo = 'Scrivi equazioni cartesiane della retta per A = ' + fv(P1) + ' e B = ' + fv(P2) + ' (due equazioni).'; e.att = r1; e.forma = 'retta'; e.tool = 'rpiano'; e.coperto = true;
 }
 if (tipo === 'angpp') {
  var n1, n2; do { n1 = V(rvNZ(-2, 2)); n2 = V(rvNZ(-2, 2)); k++; } while ((C.proporzionali(n1, n2) || C.angoloNotevole(C.cos2(n1, n2), 1) === null) && k < 800);
  e.A = { k: 'piano', p: C.piano(n1, rnd(-2, 2)) }; e.B = { k: 'piano', p: C.piano(n2, rnd(-2, 2)) };
  e.testo = 'Angolo tra i piani π₁ e π₂ (tra 0° e 90°).'; e.opz = ['0°', '30°', '45°', '60°', '90°']; e.ok = e.opz.indexOf(C.angoloNotevole(C.cos2(n1, n2), 1) + '°'); e.tool = 'rang';
 }
 return e;
}

/* ---------- descrizioni (testo) degli oggetti ---------- */
function descrRetta(r) {
 var car = C.cartesianeRetta(r);
 return { vett: fv(r.P) + ' + t' + fv(r.v), par: 'x = ' + lin(r.P[0], r.v[0]) + ', y = ' + lin(r.P[1], r.v[1]) + ', z = ' + lin(r.P[2], r.v[2]), cart: C.strPiano(car[0]) + ' ;  ' + C.strPiano(car[1]) };
 function lin(a, b) { var s = C.isZ(a) ? '' : fq(a); if (C.isZ(b)) return s || '0'; var bb = C.abs(b), seg = C.sgn(b) < 0 ? (s ? ' − ' : '−') : (s ? ' + ' : ''); return s + seg + (C.eq(bb, C.ONE) ? '' : fq(bb)) + 't'; }
}
function descrPiano(p) { return { cart: C.strPiano(p), n: fv(C.primitivo(p.n)) }; }

/* ---------- interfaccia ---------- */
function h(tag, attrs, kids) {
 var e = document.createElement(tag), k;
 for (k in attrs || {}) { if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k.slice(0, 2) === 'on') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); }
 (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
 return e;
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var CSS = '.av{color:var(--tx)}.av .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(360px,100%),1fr));gap:14px}' +
 '.av .pan{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:14px}.av h3{color:var(--hd,#9fb4ff);font-size:15px;margin:0 0 8px}' +
 '.av canvas{background:#0b1020;border-radius:10px;width:100%;aspect-ratio:5/4;display:block}.av .nt{font-size:13px;color:var(--mu);line-height:1.45;margin:6px 0 0}' +
 '.av .eb{background:#222b4d;color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:6px 11px;margin:2px;cursor:pointer;font:inherit;font-size:14px}.av .eb:hover{border-color:var(--hd,#9fb4ff)}' +
 '.av .eb.on{background:#ff9a3c;color:#111;border-color:#ff9a3c}.av .eb.prim{background:var(--ac);border-color:var(--ac);color:#fff}' +
 '.av .kv{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;font-size:15px}.av .kv b{color:var(--mu);font-weight:600}' +
 '.av input[type=text]{font:inherit;font-size:15px;padding:6px 8px;width:150px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd);min-width:0}.av select{font:inherit;padding:6px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd)}' +
 '.av .riga{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}.av .riga label{font-size:14px;color:var(--mu)}.av .qbox{background:#0f1730;border:1px solid var(--bd);border-radius:12px;padding:12px;margin-top:8px}' +
 '.av .fbk{font-weight:700;margin:8px 0 4px}.av .fbk.si{color:var(--ok)}.av .fbk.no{color:var(--rv)}.av .veil{filter:blur(7px);pointer-events:none;user-select:none}.av .err{color:var(--rv);font-size:13px}' +
 '.av input[type=range]{width:120px;vertical-align:middle}.av .leg{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin-right:4px}' +
 '@media (min-width:1000px){.av .grid{grid-template-columns:minmax(0,3fr) minmax(320px,2fr)}}'; // disegno più grande su schermi larghi
var COL = { u: '#ff9a3c', v: '#4dd4ff', s: '#c084fc', c: '#ffd24a', p: '#51cf66', x: '#ff6b9d', A: '#ff9a3c', B: '#4dd4ff', P: '#ffd24a' };

/* pannello domande riusabile: e = esercizio, fatto(ok) = callback */
function pannelloDomanda(qbox, st, e, onEsito, ridisegna) {
 qbox.innerHTML = '';
 if (!e) { qbox.appendChild(h('div', { class: 'nt', text: 'Scegli un tipo di domanda. Finché non rispondi, i dati del pannello restano coperti.' })); return; }
 qbox.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px', text: e.testo }));
 var esito = st.esito;
 function chiudi(ok, msg) { st.esito = { ok: ok, msg: msg }; onEsito(ok); ridisegna(); }
 if (e.opz) {
  var r = h('div', {});
  e.opz.forEach(function (o, i) {
   var b = h('button', { class: 'eb', text: o, onclick: function () {
    if (st.esito || st.scelta !== undefined) return;
    st.scelta = i;
    if (i !== e.ok) return chiudi(false);
    if (e.dopo && i === 0) { st.fase2 = true; ridisegna(); return; } // serve anche il punto
    chiudi(true);
   } });
   if (st.scelta !== undefined) { if (i === e.ok) b.style.cssText = 'background:var(--ok);color:#06281a;border-color:var(--ok)'; else if (i === st.scelta) b.style.cssText = 'background:var(--rv);color:#2b1400;border-color:var(--rv)'; }
   r.appendChild(b);
  });
  qbox.appendChild(r);
 }
 if (e.forma && (!e.opz || st.fase2)) {
  var in1 = h('input', { type: 'text', placeholder: { numero: 'es. −3/4', vettore: 'es. 1 −2 3/4 o (1, −2, 3/4)', radicale: 'es. 2√3/3', piano: 'es. 2x − y + 3z = 4', retta: 'prima equazione' }[e.forma], style: 'flex:1;min-width:180px' });
  var in2 = e.forma === 'retta' ? h('input', { type: 'text', placeholder: 'seconda equazione', style: 'flex:1;min-width:180px' }) : null;
  var msg = h('div', { class: 'err' });
  var bv = h('button', { class: 'eb prim', text: 'Verifica', onclick: function () {
   if (st.esito) return;
   var v = e.forma === 'numero' ? verificaNumero(in1.value, e.att) : e.forma === 'vettore' ? verificaVettore(in1.value, e.att) : e.forma === 'radicale' ? verificaRadicale(in1.value, e.att) : e.forma === 'piano' ? verificaPiano(in1.value, e.att) : verificaRettaCart(in1.value, in2.value, e.att);
   if (v.msg && !v.ok) { msg.textContent = v.msg; return; }
   chiudi(v.ok);
  } });
  [in1, in2].forEach(function (x) { if (x) x.onkeydown = function (ev) { if (ev.key === 'Enter') bv.onclick(); }; });
  if (!st.esito) { qbox.appendChild(h('div', { class: 'riga' }, [in1, in2, bv])); qbox.appendChild(msg); setTimeout(function () { in1.focus(); }, 0); }
  else if (st.ultimaRisposta) qbox.appendChild(h('div', { class: 'nt', text: 'Tua risposta: ' + st.ultimaRisposta }));
  in1.oninput = function () { st.ultimaRisposta = in1.value + (in2 ? ' ; ' + in2.value : ''); };
  if (in2) in2.oninput = in1.oninput;
 }
 if (st.esito) {
  qbox.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto' : '❌ Non è giusto' }));
  if (e.sol || e.att) qbox.appendChild(h('div', { class: 'nt', text: 'Soluzione: ' + (e.sol || solTesto(e)) }));
  if (!st.esito.ok && e.opz && st.scelta !== e.ok) qbox.appendChild(h('div', { class: 'nt', text: 'Risposta giusta: ' + e.opz[e.ok] }));
 }
 if (!st.esito && (e.forma || e.opz)) qbox.appendChild(h('button', { class: 'eb', text: 'Mostra la soluzione', onclick: function () { if (!st.esito) chiudi(false, 'mostrata'); } }));
}
function solTesto(e) {
 if (e.forma === 'vettore') return fv(e.att);
 if (e.forma === 'numero') return fq(e.att);
 if (e.forma === 'radicale') return fsq(e.att);
 if (e.forma === 'piano') return C.strPiano(e.att);
 if (e.forma === 'retta') return descrRetta(e.att).cart;
 if (e.opz) return e.opz[e.ok];
 return '';
}

/* ======== V3 · Vettori nello spazio ======== */
function toolVettori(el, opts) {
 var st = { u: V([1, 3, 0]), v: V([2, 1, 2]), a: 1, b: 1, mostra: { somma: true, comb: false, proj: false, cross: false }, ex: null, n: 0, punti: { ok: 0, tot: 0 } };
 var root = h('div', { class: 'av' }); root.appendChild(h('style', { text: CSS }));
 var cv = h('canvas', {});
 var iu = h('input', { type: 'text', size: 13 }), iv = h('input', { type: 'text', size: 13 }), ierr = h('div', { class: 'err' });
 function leggi() { var a = C.parseVettore(iu.value, 3), b = C.parseVettore(iv.value, 3); if (!a || !b) { ierr.textContent = 'Scrivi tre coordinate per vettore, es. 1 −2 1/2 oppure (1, −2, 1/2).'; return; } ierr.textContent = ''; st.u = a; st.v = b; nessunaDomanda(); upd(); }
 iu.onchange = iv.onchange = leggi;
 var sa = h('input', { type: 'range', min: -3, max: 3, step: 0.5, value: 1 }), sb = h('input', { type: 'range', min: -3, max: 3, step: 0.5, value: 1 }), lab = h('span', { class: 'nt' });
 sa.oninput = sb.oninput = function () { st.a = C.q(Math.round(+sa.value * 2), 2); st.b = C.q(Math.round(+sb.value * 2), 2); upd(); };
 st.a = C.ONE; st.b = C.ONE;
 var bt = {};
 [['somma', 'u + v'], ['comb', 'a·u + b·v'], ['proj', 'proiezione di u su v'], ['cross', 'u × v e area']].forEach(function (x) { bt[x[0]] = h('button', { class: 'eb', text: x[1], onclick: function () { st.mostra[x[0]] = !st.mostra[x[0]]; upd(); } }); });
 var viste = h('span', {}, [['3d', 'Vista 3D'], ['xy', 'dall\'alto'], ['xz', 'di fronte']].map(function (x) { return h('button', { class: 'eb', text: x[1], onclick: function () { vw.vista(x[0]); } }); }));
 var kv = h('div', { class: 'kv' }), qbox = h('div', { class: 'qbox' });
 var left = h('div', { class: 'pan' }, [h('h3', { text: 'Vettori nello spazio · trascina le punte di u e v, o lo sfondo per ruotare' }), cv,
  h('div', { class: 'riga' }, [h('label', { html: '<span class="leg" style="background:' + COL.u + '"></span>u =' }), iu, h('label', { html: '<span class="leg" style="background:' + COL.v + '"></span>v =' }), iv]), ierr,
  h('div', { class: 'riga' }, [bt.somma, bt.comb, bt.proj, bt.cross]),
  h('div', { class: 'riga' }, [h('label', { text: 'a' }), sa, h('label', { text: 'b' }), sb, lab]),
  h('div', { class: 'riga' }, [viste]),
  h('p', { class: 'nt', text: 'Le punte si agganciano a mezzi interi. Rotellina o due dita per lo zoom. I numeri a destra sono esatti (frazioni e radici).' })]);
 var dati = h('div', {}, [kv]);
 var tipi = [['segno', 'Segno di ⟨u, v⟩'], ['scal', 'Calcola ⟨u, v⟩'], ['ang', 'Angolo'], ['proj', 'Proiezione'], ['cross', 'u × v'], ['area', 'Area']];
 var right = h('div', { class: 'pan' }, [h('h3', { text: 'Dati (esatti)' }), dati, h('h3', { text: '★ Prevedi e verifica', style: 'margin-top:14px' }),
  h('div', {}, tipi.map(function (t) { return h('button', { class: 'eb', text: t[1], onclick: function () { nuova(t[0]); } }); })), qbox]);
 root.appendChild(h('div', { class: 'grid' }, [left, right])); el.appendChild(root);

 var vw = g.AlgVista3D.crea(cv, { L: 4 });
 function num(P) { return P.map(C.toNum); }
 function daFloat(P) { return P.map(function (x) { return C.q(Math.round(x * 2), 2); }); }
 vw.maniglie.push({ get: function () { return num(st.u); }, set: function (P) { st.u = daFloat(P); nessunaDomanda(); upd(true); }, col: COL.u, attiva: function () { return !st.ex || !!st.esito; } });
 vw.maniglie.push({ get: function () { return num(st.v); }, set: function (P) { st.v = daFloat(P); nessunaDomanda(); upd(true); }, col: COL.v, attiva: function () { return !st.ex || !!st.esito; } });
 vw.disegna(function (D) {
  var O = [0, 0, 0], u = num(st.u), v = num(st.v), aperto = !st.ex || st.esito;
  if (st.mostra.somma && aperto) { var s = num(C.vadd(st.u, st.v)); D.poligono([O, u, s, v], 'rgba(192,132,252,0.10)'); D.segmento(u, s, COL.s, 1.5, true); D.segmento(v, s, COL.s, 1.5, true); D.vettore(O, s, COL.s, 'u+v'); }
  if (st.mostra.comb && aperto) { var au = num(C.vscale(st.a, st.u)), bv = num(C.vscale(st.b, st.v)), c = num(C.vadd(C.vscale(st.a, st.u), C.vscale(st.b, st.v))); D.segmento(O, au, COL.u, 1.5, true); D.segmento(au, c, COL.v, 1.5, true); D.segmento(O, bv, COL.v, 1.5, true); D.segmento(bv, c, COL.u, 1.5, true); D.vettore(O, c, COL.c, 'au+bv'); }
  if (st.mostra.proj && aperto && !C.isNull(st.v)) { var p = num(C.proj(st.u, st.v)); D.retta(O, v, 'rgba(77,212,255,0.35)', null, true); D.vettore(O, p, COL.p, 'proj'); D.segmento(p, u, COL.p, 1.5, true); if (!C.isNull(C.vsub(st.u, C.proj(st.u, st.v))) && !C.isNull(C.proj(st.u, st.v))) D.angoloRetto(p, [-p[0], -p[1], -p[2]], [u[0] - p[0], u[1] - p[1], u[2] - p[2]], COL.p); }
  if (st.mostra.cross && aperto) { var x = num(C.cross(st.u, st.v)); D.poligono([O, u, num(C.vadd(st.u, st.v)), v], 'rgba(255,107,157,0.16)', 'rgba(255,107,157,0.5)'); D.vettore(O, x, COL.x, 'u×v'); }
  D.vettore(O, u, COL.u, 'u'); D.vettore(O, v, COL.v, 'v');
 });
 function nessunaDomanda() { if (st.ex && !st.esito) return; st.ex = null; st.esito = null; }
 function upd(daTrascinamento) {
  if (!daTrascinamento || document.activeElement !== iu) iu.value = fv(st.u).replace(/[()]/g, '');
  if (!daTrascinamento || document.activeElement !== iv) iv.value = fv(st.v).replace(/[()]/g, '');
  iu.disabled = iv.disabled = !!(st.ex && !st.esito);
  Object.keys(bt).forEach(function (k) { bt[k].classList.toggle('on', st.mostra[k]); });
  lab.textContent = 'a = ' + fq(st.a) + ', b = ' + fq(st.b);
  var u = st.u, v = st.v, d = C.dot(u, v), r = [];
  r.push(['u', fv(u)], ['v', fv(v)], ['u + v', fv(C.vadd(u, v))], ['a·u + b·v', fv(C.vadd(C.vscale(st.a, u), C.vscale(st.b, v)))]);
  r.push(['⟨u, v⟩', fq(d) + (C.isNull(u) || C.isNull(v) ? '' : d.n > 0 ? '  (angolo acuto)' : d.n < 0 ? '  (angolo ottuso)' : '  (ortogonali)')]);
  r.push(['‖u‖, ‖v‖', fsq(C.norm2(u)) + ', ' + fsq(C.norm2(v))]);
  if (!C.isNull(u) && !C.isNull(v)) { var A = C.angoloVettori(u, v); r.push(['cos θ', C.strCos(u, v)], ['θ', angTesto(A.cos2, A.segno, A.gradi)]); }
  if (!C.isNull(v)) { var p = C.proj(u, v); r.push(['proiezione di u su v', fq(d) + '/' + fq(C.norm2(v)) + ' · v = ' + fv(p)], ['residuo u − proiezione', fv(C.vsub(u, p)) + ' ⟂ v']); }
  var x = C.cross(u, v); r.push(['u × v', fv(x) + (C.isNull(x) ? '  (u, v proporzionali)' : '')], ['area parallelogramma', fsq(C.norm2(x))], ['area triangolo', fsq(C.div(C.norm2(x), 4))]);
  kv.innerHTML = r.map(function (z) { return '<b>' + esc(z[0]) + '</b><span>' + esc(z[1]) + '</span>'; }).join('');
  dati.classList.toggle('veil', !!(st.ex && !st.esito));
  pannelloDomanda(qbox, st, st.ex, esito, upd);
  if (st.ex) qbox.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altra domanda', onclick: function () { nuova(st.ex.tipo); } }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Sessione: ' + st.punti.ok + '/' + st.punti.tot : '' })]));
  vw.ridisegna();
 }
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b3-' + st.ex.tool + '-' + (++st.n), ok); }
 function nuova(t) {
  var e = genVettori(t); st.ex = e; st.esito = null; st.scelta = undefined; st.fase2 = false; st.ultimaRisposta = '';
  st.u = e.u; st.v = e.v; st.mostra = { somma: false, comb: false, proj: t === 'proj', cross: t === 'cross' || t === 'area' };
  upd();
 }
 upd();
}

/* ======== V4 · Rette e piani ======== */
var MODI = [
 ['rpd', 'Retta: punto e direttore', ['punto', 'direttore'], ['(1, 0, 2)', '(2, 1, −1)']],
 ['rpp', 'Retta: per due punti', ['A', 'B'], ['(0, 0, 0)', '(2, 2, 1)']],
 ['rc', 'Retta: equazioni cartesiane', ['1ª equazione', '2ª equazione'], ['x − y = 0', 'x − 2z = 0']],
 ['pc', 'Piano: equazione cartesiana', ['equazione'], ['x + y + z = 3']],
 ['ppn', 'Piano: punto e normale', ['punto', 'normale'], ['(0, 0, 1)', '(0, 0, 1)']],
 ['p3', 'Piano: per tre punti', ['A', 'B', 'C'], ['(1, 0, 0)', '(0, 1, 0)', '(0, 0, 1)']]
];
function costruisci(modo, testi) { // → {k:'retta', r} | {k:'piano', p} | {err}
 try {
  var vv = function (i) { var x = C.parseVettore(testi[i], 3); if (!x) throw new Error('coordinate non valide: ' + testi[i]); return x; };
  var pp = function (i) { var x = C.parsePiano(testi[i]); if (!x) throw new Error('equazione non valida: ' + testi[i]); return x; };
  if (modo === 'rpd') { var d = vv(1); if (C.isNull(d)) throw new Error('il direttore non può essere nullo'); return { k: 'retta', r: C.retta(vv(0), d) }; }
  if (modo === 'rpp') { var A = vv(0), B = vv(1); if (C.veq(A, B)) throw new Error('servono due punti distinti'); return { k: 'retta', r: C.rettaPerPunti(A, B) }; }
  if (modo === 'rc') { var r = C.rettaDaPiani(pp(0), pp(1)); if (!r) throw new Error('i due piani sono paralleli o uguali: non definiscono una retta'); return { k: 'retta', r: r }; }
  if (modo === 'pc') return { k: 'piano', p: pp(0) };
  if (modo === 'ppn') { var n = vv(1); if (C.isNull(n)) throw new Error('la normale non può essere nulla'); return { k: 'piano', p: C.pianoPerPuntoNormale(vv(0), n) }; }
  if (modo === 'p3') { var a = vv(0), b = vv(1), c = vv(2); if (C.isNull(C.cross(C.vsub(b, a), C.vsub(c, a)))) throw new Error('i tre punti sono allineati: non individuano un piano'); return { k: 'piano', p: C.pianoPerTrePunti(a, b, c) }; }
 } catch (e) { return { err: e.message }; }
}
/* relazione tra due oggetti: testo e oggetti da disegnare */
function relazione(A, B) {
 var out = { righe: [], disegno: [] };
 if (A.k === 'retta' && B.k === 'retta') {
  var x = C.posizioneRette(A.r, B.r); out.righe.push(['posizione', x.tipo + (x.tipo === 'incidenti' ? ' in ' + fv(x.punto) : '')]);
  if (x.tipo === 'incidenti') { out.disegno.push(['punto', x.punto]); var an = C.angoloRette(A.r.v, B.r.v); out.righe.push(['angolo tra le rette', angTesto(an.cos2, 1, an.gradi) + '  (|cos| = ' + fsq(an.cos2) + ')']); }
  if (x.tipo === 'parallele' || x.tipo === 'sghembe') out.righe.push(['distanza', fsq(C.dist2Rette(A.r, B.r))]);
  if (x.tipo === 'sghembe') { var pc = C.perpendicolareComune(A.r, B.r); out.disegno.push(['seg', pc[0], pc[1]]); out.righe.push(['perpendicolare comune', fv(pc[0]) + ' — ' + fv(pc[1])]); var an2 = C.angoloRette(A.r.v, B.r.v); out.righe.push(['angolo tra i direttori', angTesto(an2.cos2, 1, an2.gradi)]); }
  if (x.tipo === 'parallele') { var H = C.proiettaSuRetta(B.r.P, A.r); out.disegno.push(['seg', B.r.P, H]); }
 } else if (A.k === 'piano' && B.k === 'piano') {
  var y = C.posizionePiani(A.p, B.p); out.righe.push(['posizione', y.tipo]);
  if (y.tipo === 'incidenti') { out.disegno.push(['retta', y.retta]); out.righe.push(['retta comune', descrRetta(y.retta).vett]); var a3 = C.angoloPiani(A.p.n, B.p.n); out.righe.push(['angolo tra i piani', angTesto(a3.cos2, 1, a3.gradi) + '  (|cos| = ' + fsq(a3.cos2) + ')']); }
  if (y.tipo === 'paralleli') { var P0 = C.proiettaSuPiano(V([0, 0, 0]), A.p); out.righe.push(['distanza', fsq(C.dist2PuntoPiano(P0, B.p))]); out.disegno.push(['seg', P0, C.proiettaSuPiano(P0, B.p)]); }
 } else {
  var R = A.k === 'retta' ? A : B, Pn = A.k === 'piano' ? A : B, z = C.posizioneRettaPiano(R.r, Pn.p);
  out.righe.push(['posizione', z.tipo === 'incidente' ? 'la retta incontra il piano in ' + fv(z.punto) : z.tipo === 'parallela' ? 'retta parallela al piano (disgiunta)' : 'retta contenuta nel piano']);
  if (z.tipo === 'incidente') { out.disegno.push(['punto', z.punto]); var a4 = C.angoloRettaPiano(R.r.v, Pn.p.n); out.righe.push(['angolo retta–piano', angTesto(a4.sin2, 1, a4.gradi) + '  (sin = ' + fsq(a4.sin2) + ')']); }
  if (z.tipo === 'parallela') { out.righe.push(['distanza', fsq(C.dist2PuntoPiano(R.r.P, Pn.p))]); out.disegno.push(['seg', R.r.P, C.proiettaSuPiano(R.r.P, Pn.p)]); }
 }
 return out;
}
function toolRette(el, opts) {
 var st = { A: { modo: 'rpp', testi: MODI[1][3].slice() }, B: { modo: 'pc', testi: MODI[3][3].slice() }, P: '(2, 0, 2)', usaP: true, ex: null, n: 0, punti: { ok: 0, tot: 0 } };
 var root = h('div', { class: 'av' }); root.appendChild(h('style', { text: CSS }));
 var cv = h('canvas', {}), boxA = h('div', {}), boxB = h('div', {}), errA = h('div', { class: 'err' }), errB = h('div', { class: 'err' });
 var iP = h('input', { type: 'text', size: 12, value: st.P }), bP = h('button', { class: 'eb', onclick: function () { st.usaP = !st.usaP; upd(); } });
 iP.onchange = function () { st.P = iP.value; upd(); };
 var kv = h('div', { class: 'kv' }), dati = h('div', {}, [kv]), qbox = h('div', { class: 'qbox' });
 var viste = h('span', {}, [['3d', 'Vista 3D'], ['xy', 'dall\'alto'], ['xz', 'di fronte']].map(function (x) { return h('button', { class: 'eb', text: x[1], onclick: function () { vw.vista(x[0]); } }); }));
 var left = h('div', { class: 'pan' }, [h('h3', { text: 'Rette e piani · trascina per ruotare' }), cv,
  boxA, errA, boxB, errB,
  h('div', { class: 'riga' }, [h('label', { html: '<span class="leg" style="background:' + COL.P + '"></span>Punto P =' }), iP, bP]), h('div', { class: 'riga' }, [viste]),
  h('p', { class: 'nt', text: 'Scrivi le equazioni come negli appunti: coordinate con frazioni (1/2), piani come 2x − y + 3z = 4. Il programma calcola posizione, intersezione, distanze e angoli in modo esatto.' })]);
 var tipi = [['pos2r', 'Due rette: posizione'], ['rp', 'Retta e piano'], ['projr', 'Proiezione su retta'], ['projp', 'Proiezione su piano'], ['distp', 'Distanza punto–piano'], ['piano3', 'Piano per 3 punti'], ['cart', 'Cartesiane di una retta'], ['angpp', 'Angolo tra piani']];
 var right = h('div', { class: 'pan' }, [h('h3', { text: 'Dati (esatti)' }), dati, h('h3', { text: '★ Prevedi e verifica', style: 'margin-top:14px' }),
  h('div', {}, tipi.map(function (t) { return h('button', { class: 'eb', text: t[1], onclick: function () { nuova(t[0]); } }); })), qbox]);
 root.appendChild(h('div', { class: 'grid' }, [left, right])); el.appendChild(root);
 function editor(box, S, err) {
  box.innerHTML = '';
  var nome = box === boxA ? 'A' : 'B';
  box.appendChild(h('div', { html: '<b style="color:' + COL[nome] + '">' + (st.ex ? 'Dati della domanda' : 'Oggetto ' + nome) + '</b>', style: 'margin-top:6px' }));
  var sel = h('select', { onchange: function () { S.modo = sel.value; var md = MODI.filter(function (m) { return m[0] === S.modo; })[0]; S.testi = md[3].slice(); nessunaDomanda(); editor(box, S, err); upd(); } }, MODI.map(function (m) { var o = h('option', { value: m[0], text: m[1] }); if (m[0] === S.modo) o.selected = true; return o; }));
  var md = MODI.filter(function (m) { return m[0] === S.modo; })[0], r = h('div', { class: 'riga' }, [sel]);
  md[2].forEach(function (nome, i) { var inp = h('input', { type: 'text', size: md[0] === 'rc' || md[0] === 'pc' ? 16 : 11, value: S.testi[i] || '' }); inp.onchange = function () { S.testi[i] = inp.value; nessunaDomanda(); upd(); }; r.appendChild(h('label', { text: nome })); r.appendChild(inp); });
  box.appendChild(r);
 }
 function daOggetto(S, ob) { // imposta l'editor da un oggetto (per le domande)
  if (!ob) { S.modo = 'pc'; S.testi = ['']; S.vuoto = true; return; }
  S.vuoto = false;
  if (ob.k === 'retta') { S.modo = 'rpd'; S.testi = [fv(ob.r.P), fv(ob.r.v)]; } else { S.modo = 'pc'; S.testi = [C.strPiano(ob.p)]; }
 }
 var vw = g.AlgVista3D.crea(cv, { L: 5 });
 function num(P) { return P.map(C.toNum); }
 var corrente = {};
 vw.disegna(function (D) {
  var A = corrente.A, B = corrente.B, P = corrente.P, aperto = !st.ex || st.esito, cop = st.ex && st.ex.coperto && !st.esito;
  if (cop) { D.schermo(14, 24, 'Il disegno compare dopo la risposta: prevedi dalle equazioni.', '#9fb4ff'); return; }
  [[A, COL.A, st.ex ? (A && A.k === 'retta' ? 'r' : 'π₁') : 'A'], [B, COL.B, st.ex ? (B && B.k === 'retta' ? 's' : (A ? 'π₂' : 'π')) : 'B']].forEach(function (x) {
   var ob = x[0]; if (!ob || ob.err) return;
   if (ob.k === 'retta') D.retta(num(ob.r.P), num(ob.r.v), x[1], x[2]); else D.piano(num(ob.p.n), C.toNum(ob.p.d), x[1], x[2]);
  });
  if (st.ex && st.ex.punti) st.ex.punti.forEach(function (Q, i) { D.punto(num(Q), '#fff', 'ABC'[i]); });
  if (aperto && corrente.rel) corrente.rel.disegno.forEach(function (d) {
   if (d[0] === 'punto') D.punto(num(d[1]), '#fff', null, 6);
   if (d[0] === 'seg') D.segmento(num(d[1]), num(d[2]), '#ffffff', 2, true);
   if (d[0] === 'retta') D.retta(num(d[1].P), num(d[1].v), '#ffffff', null);
  });
  if (P) { D.punto(num(P), COL.P, 'P', 6); if (aperto) (corrente.proiezioni || []).forEach(function (H) { D.segmento(num(P), num(H), COL.P, 1.6, true); D.punto(num(H), COL.P, null, 4); }); }
 });
 function nessunaDomanda() { }
 function upd() {
  bP.textContent = st.usaP ? 'P: sì' : 'P: no'; bP.classList.toggle('on', st.usaP); bP.style.display = st.ex ? 'none' : ''; iP.disabled = !!st.ex;
  var A, B;
  if (st.ex) { // durante una domanda gli oggetti vengono dall'esercizio; quello da trovare resta nascosto fino alla risposta
   var nasc = (st.ex.tipo === 'piano3' || st.ex.tipo === 'cart') && !st.esito;
   A = nasc ? null : st.ex.A || null; B = nasc ? null : st.ex.B || null;
   daOggetto(st.A, A); daOggetto(st.B, B); st.A.vuoto = !A; st.B.vuoto = !B;
  } else { A = costruisci(st.A.modo, st.A.testi); B = costruisci(st.B.modo, st.B.testi); }
  editor(boxA, st.A, errA); editor(boxB, st.B, errB);
  boxA.style.display = st.A.vuoto ? 'none' : ''; boxB.style.display = st.B.vuoto ? 'none' : '';
  if (st.ex) [boxA, boxB].forEach(function (bx) { Array.prototype.forEach.call(bx.querySelectorAll('input,select'), function (x) { x.disabled = true; }); });
  errA.textContent = A && A.err ? A.err : ''; errB.textContent = B && B.err ? B.err : '';
  var P = null; if (st.ex) P = st.ex.P || null; else if (st.usaP) { P = C.parseVettore(st.P, 3); }
  iP.value = P && st.ex ? fv(P) : st.P;
  corrente = { A: A && !A.err ? A : null, B: B && !B.err ? B : null, P: P };
  var r = [];
  [['A', corrente.A], ['B', corrente.B]].forEach(function (x) {
   var ob = x[1]; if (!ob) return; var nm = st.ex ? (ob.k === 'retta' ? (x[0] === 'A' ? 'r' : 's') : (corrente.A && corrente.B ? (x[0] === 'A' ? 'π₁' : 'π₂') : 'π')) : x[0];
   if (ob.k === 'retta') { var d = descrRetta(ob.r); r.push([nm + ' (retta)', d.vett], ['  parametriche', d.par], ['  cartesiane', d.cart]); }
   else { var e = descrPiano(ob.p); r.push([nm + ' (piano)', e.cart], ['  normale', e.n]); }
  });
  corrente.rel = corrente.A && corrente.B ? relazione(corrente.A, corrente.B) : null;
  if (corrente.rel) corrente.rel.righe.forEach(function (x) { r.push(x); });
  corrente.proiezioni = [];
  if (P) [corrente.A, corrente.B].forEach(function (ob) {
   if (!ob) return; var H = ob.k === 'retta' ? C.proiettaSuRetta(P, ob.r) : C.proiettaSuPiano(P, ob.p); corrente.proiezioni.push(H);
   r.push(['proiezione di P su ' + (ob === corrente.A ? (st.ex ? (ob.k === 'retta' ? 'r' : 'π') : 'A') : (st.ex ? 'π' : 'B')), fv(H) + ',  distanza ' + fsq(C.dist2(P, H))]);
  });
  kv.innerHTML = r.map(function (z) { return '<b>' + esc(z[0]) + '</b><span>' + esc(z[1]) + '</span>'; }).join('');
  dati.classList.toggle('veil', !!(st.ex && !st.esito));
  pannelloDomanda(qbox, st, st.ex, esito, upd);
  if (st.ex) qbox.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altra domanda', onclick: function () { nuova(st.ex.tipo); } }), h('button', { class: 'eb', text: 'Esci dalle domande', onclick: function () { st.ex = null; st.esito = null; st.A = { modo: 'rpp', testi: MODI[1][3].slice() }; st.B = { modo: 'pc', testi: MODI[3][3].slice() }; upd(); } }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Sessione: ' + st.punti.ok + '/' + st.punti.tot : '' })]));
  vw.ridisegna();
 }
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b3-' + st.ex.tool + '-' + (++st.n), ok); }
 function nuova(t) {
  var e = genRette(t); st.ex = e; st.esito = null; st.scelta = undefined; st.fase2 = false; st.ultimaRisposta = '';
  upd();
 }
 upd();
}

var TOOLS = [
 { id: 'vettori', title: 'Vettori nello spazio', desc: 'Somma, angolo, proiezione e prodotto vettoriale in 3D: si trascinano le punte e ogni esercizio della scheda si costruisce passo per passo.', largo: true, units: ['d3-1', 'd3-3', 'd3-5', 'd4-1', 'd4-3', 'd4-4'] },
 { id: 'rette', title: 'Rette e piani (posizioni, intersezioni, proiezioni, distanze, angoli)', units: ['d3-2', 'd3-4', 'd4-2', 'd4-3', 'd4-5'] },
 // nascosti: servono a rimettere "da rivedere" l'argomento giusto quando una domanda è sbagliata
 { id: 'vscal', title: 'Prodotto scalare', units: ['d3-3'], nascosto: true },
 { id: 'vang', title: 'Angolo tra vettori', units: ['d4-1'], nascosto: true },
 { id: 'vproj', title: 'Proiezione su un vettore', units: ['d4-3'], nascosto: true },
 { id: 'vcross', title: 'Prodotto vettoriale', units: ['d4-4'], nascosto: true },
 { id: 'rpos', title: 'Posizione di due rette', units: ['d3-4'], nascosto: true },
 { id: 'rint', title: 'Retta e piano', units: ['d4-5'], nascosto: true },
 { id: 'rproj', title: 'Proiezione di un punto', units: ['d4-3'], nascosto: true },
 { id: 'rdist', title: 'Distanza punto–piano', units: ['d4-3'], nascosto: true },
 { id: 'rpiano', title: 'Equazioni di rette e piani', units: ['d3-2'], nascosto: true },
 { id: 'rang', title: 'Angolo tra piani', units: ['d4-2'], nascosto: true }
];
var nEsiti = 0;
g.AtlasAlgB3 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  var a = h('div', {}), b = h('div', { style: 'margin-top:16px' });
  if (opts.tool === 'rette') { el.appendChild(a); toolRette(a, opts); return; }
  if (opts.tool === 'vettori') { el.appendChild(a); g.ALGLAB.vettori.mount(a, function (t, ok) { if (typeof opts.onResult === 'function') opts.onResult('atlas-b3-' + t + '-' + (++nEsiti), ok); }, opts.dati); return; }
  el.appendChild(a); el.appendChild(b); toolVettori(a, opts); toolRette(b, opts);
 },
 _core: { genVettori: genVettori, genRette: genRette, verificaNumero: verificaNumero, verificaVettore: verificaVettore, verificaRadicale: verificaRadicale, verificaPiano: verificaPiano, verificaRettaCart: verificaRettaCart, costruisci: costruisci, relazione: relazione, descrRetta: descrRetta, MODI: MODI }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAlgB3;
})(typeof window !== 'undefined' ? window : globalThis);
