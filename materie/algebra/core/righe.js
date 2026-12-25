/* AlgRighe: una matrice con le righe che si muovono (Gauss, sistemi con parametro, rango, inversa).
 *   var T = AlgRighe.tavola({M, barra: 3, nomi: ['x', 'y', 'z'], colori: ['#..', ...], scrivi: function (x) → HTML, classe: function (i, j) → classi della casella,
 *                            eq: function (i) → scritta accanto alla riga, clic: function (i, j), sposta: function (i, j) (una riga portata col mouse su un'altra)});
 *   T.el; T.metti(M, {colori, nomi, barra}) cambia tutto subito; T.segna({su: i, da: j}) evidenzia la riga che cambia e quella che aiuta;
 *   T.mossa(mv, M1, {multiplo: riga λ·Rj già calcolata, nome: 'λRj' in HTML, dur, cambia: {colori}, su: function (f), fine}) fa vedere la mossa:
 *     somma    una copia di Rj diventa λ·Rj, scende (o sale) sotto Ri e si somma casella per casella; su(f) segue la somma, da 0 a 1
 *     scala    la riga si moltiplica sul posto          scambia   le due righe si danno il cambio
 *   T.scritte() riscrive solo le equazioni accanto alle righe (quando cambia un parametro)
 *   AlgRighe.catena(T, passi, {su(k), fine}): più mosse di fila, passi = [{mv, M, multiplo}]; ha finisci() e viva()
 *   AlgRighe.guida({b, testa, scrivi, colore, attiva, passi})   la matrice di un esercizio guidato, che si riduce mentre si va avanti con i passi
 *   AlgRighe.scriviMossa(mv) → "R_2 ← R_2 − 3R_1";  AlgRighe.etichetta(mv) → "−3R_1", "× 2" (il nome scritto sulla riga che si muove)
 *   T.finisci() porta subito alla fine la mossa in corso. Se si è chiesto meno movimento le mosse sono istantanee.
 * mv = {op: 'scambia' | 'scala' | 'somma', i, j, k}. Qui non si fanno conti: i numeri arrivano già pronti. Classi CSS: alg-rg. */
(function (g) {
'use strict';
var L = g.Lab || {}, Z = g.AlgSpazio || (typeof require !== 'undefined' ? require('./spazio.js') : null), C = g.AlgCore || (typeof require !== 'undefined' ? require('./esatto.js') : null), D = g.document;
var CSS = '.alg-rg{position:relative;overflow-x:auto;overflow-y:hidden;padding:0 2px 6px}.alg-rg .cp{position:relative;width:max-content;min-width:100%;display:flex;justify-content:center}.lb .alg-rg table,.alg-rg table{width:auto;max-width:none;border-collapse:separate;border-spacing:0 3px;font-variant-numeric:tabular-nums;font-size:1.14rem;overflow:visible;display:table;margin:0}' +
 '.alg-rg td,.alg-rg th{border:0;background:transparent;padding:0;text-align:center;min-width:46px;height:40px;will-change:auto}.alg-rg thead th{height:22px;color:var(--mu);font-size:.92rem;font-weight:600}.alg-rg tbody th{min-width:44px;padding-right:8px;text-align:right}' +
 '.alg-rg .n{display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:38px;padding:0 7px;margin:0;border:1.5px solid transparent;border-radius:8px;background:transparent;color:var(--tx);font:inherit;box-sizing:border-box}.alg-rg button.n{cursor:pointer}.alg-rg button.n:hover{border-color:var(--bd2);background:#1b2550}.alg-rg button.n:focus-visible{outline:3px solid #ffd24a;outline-offset:-1px}' +
 '.alg-rg td.pa{min-width:9px;width:9px}.alg-rg td.pa i{display:block;height:46px;margin:-3px 0;border:2px solid var(--mu);border-width:0 0 0 2.5px}.alg-rg td.pd i{border-width:0 2.5px 0 0}.alg-rg tr.pr td.pa i{border-top-width:2.5px;border-radius:9px 0 0 0;height:43px;margin-top:0}.alg-rg tr.pr td.pd i{border-radius:0 9px 0 0}.alg-rg tr.ul td.pa i{border-bottom-width:2.5px;border-radius:0 0 0 9px;height:43px;margin-bottom:0}.alg-rg tr.ul td.pd i{border-radius:0 0 9px 0}.alg-rg tr.pr.ul td.pa i{border-radius:9px 0 0 9px;height:40px}.alg-rg tr.pr.ul td.pd i{border-radius:0 9px 9px 0}' +
 '.alg-rg td.br{border-left:1.5px dashed var(--mu)}.alg-rg .mn{display:inline-flex;align-items:center;justify-content:center;min-width:38px;min-height:34px;padding:0 6px;margin:0;border:1.5px solid;border-radius:9px;background:#131c3a;font:inherit;font-weight:700;font-size:1rem;box-sizing:border-box}.alg-rg button.mn{cursor:grab;touch-action:none}.alg-rg button.mn:focus-visible{outline:3px solid #ffd24a;outline-offset:1px}' +
 '.alg-rg .piv .n{border-color:#ffd24a;background:rgba(255,210,74,.16);color:#ffe28a;font-weight:700}.alg-rg .zi .n{background:rgba(120,140,220,.13);color:var(--mu);border-radius:0}.alg-rg .nuovo .n{background:rgba(60,207,142,.2);color:#c9f7df}.alg-rg .male .n{background:rgba(255,154,60,.18);color:#ffc48f}.alg-rg .spento .n{color:var(--mu)}.alg-rg .par .n{color:#ff9cc6;font-weight:700}' +
 '.alg-rg tr.su .mn{box-shadow:0 0 0 3px rgba(255,210,74,.75)}.alg-rg tr.da .mn{box-shadow:0 0 0 2px var(--bd2)}.alg-rg tr.bersaglio td .n{background:rgba(255,210,74,.2)}.alg-rg .eq{min-width:0;padding-left:20px;text-align:left;white-space:nowrap;font-size:1rem;color:var(--mu)}.alg-rg .eq b{color:var(--tx);font-weight:600}' +
 '.alg-rg .fan{position:absolute;z-index:3;pointer-events:none;background:#1c2756;border:1.5px solid var(--bd2);border-radius:11px;box-shadow:0 6px 20px rgba(0,0,0,.45)}.alg-rg .fan table{border-spacing:0;table-layout:fixed}.alg-rg .fan th,.alg-rg .fan td{border:0;min-width:0;height:40px}.alg-rg .fan th{font-size:.95rem;white-space:nowrap;padding:0 4px 0 6px;text-align:right;color:#ffe28a}.alg-rg .piu{position:absolute;z-index:4;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:#ffd24a;color:#1a1400;font-weight:700}' +
 '@media(max-width:700px){.alg-rg .eq{display:none}.alg-rg td{min-width:44px}.alg-rg .n{padding:0 4px;min-height:44px}.alg-rg .mn{min-width:44px;min-height:44px}}';
function stile() { if (D && !D.getElementById('algrighecss')) { var s = D.createElement('style'); s.id = 'algrighecss'; s.textContent = CSS; D.head.appendChild(s); } }
function h(t, a, k) { return L.h(t, a, k); }
function limita(v, a, b) { return v < a ? a : v > b ? b : v; }
/* quota della fase [a, b] a tempo f, con partenza e arrivo dolci */
function fase(f, a, b) { var t = limita((f - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
/* fn(f) con f da 0 a 1 in "dur" secondi; {finisci(), viva()} */
function corri(dur, fn, fine) {
 var viva = true, t0 = null, id;
 function chiudi() { if (!viva) return; viva = false; if (id) g.cancelAnimationFrame(id); fn(1); if (fine) fine(); }
 if (!dur || Z._comune.fermo()) { chiudi(); return { finisci: chiudi, viva: function () { return false; } }; }
 function tic(t) { if (!viva) return; if (t0 === null) t0 = t; var f = (t - t0) / (dur * 1000); if (f >= 1) { id = 0; chiudi(); return; } fn(f); id = g.requestAnimationFrame(tic); }
 fn(0); id = g.requestAnimationFrame(tic); return { finisci: chiudi, viva: function () { return viva; } };
}

function tavola(o) {
 stile(); var box = h('div', { class: 'alg-rg', role: 'group', 'aria-label': o.aria || 'Matrice completa' }), cp = h('div', { class: 'cp' }), tab, TR = [], M = [], corsa = null, attiva = true, segni = {}; box.appendChild(cp);
 function casella(i, j) {
  var cl = 'n', x = M[i][j], html = o.scrivi(x, i, j), e, dice = 'riga ' + (i + 1) + ', ' + (o.barra === j ? 'termine noto' : 'colonna ' + nudo(o.nomi[j] || String(j + 1))) + ': ';
  e = o.clic && attiva ? h('button', { type: 'button', class: cl, html: html, 'aria-label': dice + nudo(o.leggi ? o.leggi(x) : html), onclick: function () { o.clic(i, j); } }) : h('span', { class: cl, html: html }); return e;
 }
 function nudo(t) { return String(t).replace(/<[^>]*>/g, '').replace(/[_{}]/g, ''); }
 function classi(i, j) { return (o.barra === j ? 'br ' : '') + (o.classe ? o.classe(i, j) || '' : ''); }
 function disegna() {
  var fuoco = D.activeElement && cp.contains(D.activeElement) ? D.activeElement.getAttribute('data-k') : null, m = M.length, tb = h('tbody'); TR = []; cp.innerHTML = '';
  tab = h('table', { 'aria-label': o.aria || 'Matrice completa' }); tab.appendChild(h('thead', {}, [h('tr', {}, [h('td'), h('td', { class: 'pa' })].concat(M[0].map(function (x, j) { return h('th', { scope: 'col', html: o.barra === j ? '=' : o.nomi[j] || '', 'aria-label': o.barra === j ? 'termini noti' : null }); }), [h('td', { class: 'pa' }), o.eq ? h('td', { class: 'eq' }) : null]))]));
  M.forEach(function (r, i) {
   var c = o.colori ? o.colori[i] : '#9fb4ff', nm = h(o.sposta && attiva ? 'button' : 'span', { class: 'mn', style: 'color:' + c + ';border-color:' + c, html: 'R_' + (i + 1), type: o.sposta && attiva ? 'button' : null, 'aria-label': o.sposta && attiva ? 'R' + (i + 1) + ', scegli questa riga' : null, 'data-altrove': o.sposta && attiva ? 'le righe si scambiano anche con la mossa Rᵢ ↔ Rⱼ' : null, 'data-k': 'r' + i, title: o.sposta && attiva ? 'Trascina la riga su un’altra per scambiarle' : null });
   var tr = h('tr', { class: (i ? '' : 'pr') + (i === m - 1 ? ' ul' : '') }, [h('th', { scope: 'row' }, [nm]), h('td', { class: 'pa', 'aria-hidden': 'true' }, [h('i')])].concat(r.map(function (x, j) { var e = casella(i, j); e.setAttribute('data-k', i + '.' + j); return h('td', { class: classi(i, j) }, [e]); }), [h('td', { class: 'pa pd', 'aria-hidden': 'true' }, [h('i')]), o.eq ? h('td', { class: 'eq', html: o.eq(i) }) : null]));
   if (o.sposta && attiva) trascina(nm, i); TR.push(tr); tb.appendChild(tr);
  });
  tab.appendChild(tb); cp.appendChild(tab); segna(segni); if (fuoco) { var f = cp.querySelector('[data-k="' + fuoco + '"]'); if (f && f.focus) f.focus({ preventScroll: true }); }
 }
 function segna(s) { segni = s || {}; TR.forEach(function (tr, i) { tr.classList.toggle('su', segni.su === i); tr.classList.toggle('da', segni.da === i); }); }
 function sposta(tr, y, sopra) { [].forEach.call(tr.children, function (c) { c.style.transform = y ? 'translateY(' + y.toFixed(1) + 'px)' : ''; c.style.position = y && sopra ? 'relative' : ''; c.style.zIndex = y && sopra ? 2 : ''; }); }
 /* una riga presa per il nome e portata su un'altra */
 function trascina(e, i) {
  var p = null; function dove(y) { var b = -1; TR.forEach(function (tr, k) { var r = tr.getBoundingClientRect(); if (y > r.top && y < r.bottom && k !== i) b = k; }); return b; }
  e.addEventListener('pointerdown', function (ev) { if (ev.button || corsa && corsa.viva()) return; p = { y: ev.clientY, mossa: false }; try { e.setPointerCapture(ev.pointerId); } catch (er) { /* dito già alzato */ } });
  e.addEventListener('pointermove', function (ev) { if (!p) return; var dy = ev.clientY - p.y; if (Math.abs(dy) > 6) p.mossa = true; if (!p.mossa) return; sposta(TR[i], dy, true); var k = dove(ev.clientY); TR.forEach(function (tr, q) { tr.classList.toggle('bersaglio', q === k); }); });
  function fine(ev, via) { if (!p) return; var k = p.mossa && !via ? dove(ev.clientY) : -1, era = p.mossa; p = null; sposta(TR[i], 0); TR.forEach(function (tr) { tr.classList.remove('bersaglio'); }); if (era) { e.dataset.mosso = '1'; setTimeout(function () { delete e.dataset.mosso; }, 60); } if (k >= 0) o.sposta(i, k); }
  e.addEventListener('pointerup', function (ev) { fine(ev); }); e.addEventListener('pointercancel', function (ev) { fine(ev, true); });
  e.addEventListener('click', function () { if (!e.dataset.mosso && o.riga) o.riga(i); });
 }
 function copia(k, nome, valori) { // riga fantasma con le stesse larghezze
  var tr = h('tr', {}, [h('th', { html: nome }), h('td')].concat(valori.map(function (x, j) { return h('td', { class: o.barra === j ? 'br' : '' }, [h('span', { class: 'n', html: o.scrivi(x, k, j) })]); }))), t = h('table', { 'aria-hidden': 'true' }, [h('tbody', {}, [tr])]), f = h('div', { class: 'fan', 'aria-hidden': 'true' }, [t]), R = TR[k].children, tot = 0, i;
  for (i = 0; i < tr.children.length; i++) { var w = R[i].getBoundingClientRect().width; tr.children[i].style.width = w + 'px'; tot += w; } t.style.width = tot + 'px'; cp.appendChild(f); f.style.left = (TR[k].getBoundingClientRect().left - cp.getBoundingClientRect().left - 1.5) + 'px'; return f;
 }
 function alto(k) { return TR[k].getBoundingClientRect().top - cp.getBoundingClientRect().top; }
 function opaca(i, a) { for (var j = 0; j < M[i].length; j++) TR[i].children[j + 2].firstChild.style.opacity = a; }
 function nuovi(M1, i) { for (var j = 0; j < M1[i].length; j++) { var td = TR[i].children[j + 2]; td.firstChild.innerHTML = o.scrivi(M1[i][j], i, j); td.classList.add('nuovo'); } }
 function mossa(mv, M1, p) {
  p = p || {}; finisci(); var pulisci = [], girata = false; segna({ su: mv.i, da: mv.op === 'scala' ? undefined : mv.j });
  function fine() { pulisci.forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); }); M = M1; corsa = null; for (var k in p.cambia || {}) o[k] = p.cambia[k]; disegna(); if (p.fine) p.fine(); }
  if (!box.isConnected || !TR.length) { if (p.su) p.su(1); fine(); return; }
  if (mv.op === 'scambia') {
   var a = alto(mv.i), b = alto(mv.j); corsa = corri(p.dur || 0.8, function (f) { var e = fase(f, 0.05, 0.95); sposta(TR[mv.i], (b - a) * e, true); sposta(TR[mv.j], (a - b) * e); if (p.su) p.su(e); }, fine); return;
  }
  if (mv.op === 'scala') {
   var bd = h('div', { class: 'fan', 'aria-hidden': 'true', style: 'padding:5px 9px;font-weight:700;color:#ffe28a;white-space:nowrap', html: p.nome || '' }); cp.appendChild(bd); pulisci.push(bd); bd.style.top = (alto(mv.i) + 2) + 'px'; bd.style.left = Math.max(0, TR[mv.i].getBoundingClientRect().left - cp.getBoundingClientRect().left - bd.offsetWidth * 0.35) + 'px';
   corsa = corri(p.dur || 1.1, function (f) { bd.style.opacity = fase(f, 0, 0.15) * (1 - fase(f, 0.85, 1)); if (f >= 0.5 && !girata) { girata = true; nuovi(M1, mv.i); } opaca(mv.i, girata ? fase(f, 0.5, 0.68) : 1 - fase(f, 0.32, 0.5)); if (p.su) p.su(fase(f, 0.35, 0.8)); }, fine); return;
  }
  var y0 = alto(mv.j), y1 = alto(mv.i), H = TR[mv.i].getBoundingClientRect().height + 3, f0 = copia(mv.j, 'R_' + (mv.j + 1), M[mv.j]), f1 = copia(mv.j, p.nome || '', p.multiplo || M[mv.j]), pi = h('div', { class: 'piu', 'aria-hidden': 'true', text: '+' }); cp.appendChild(pi); pulisci.push(f0, f1, pi);
  var arrivo = y1 + H * (mv.i === M.length - 1 ? -1 : 1); if (mv.i !== M.length - 1 && mv.j === mv.i + 1) arrivo = y1 + H; pi.style.left = (TR[mv.i].children[2].getBoundingClientRect().left - cp.getBoundingClientRect().left - 13) + 'px';
  corsa = corri(p.dur || 2.2, function (f) {
   var gira = fase(f, 0.12, 0.24), va = fase(f, 0.27, 0.5), giu = fase(f, 0.66, 0.8), y = y0 + (arrivo - y0) * va + (y1 - arrivo) * giu; f0.style.opacity = fase(f, 0, 0.08) * (1 - gira); f1.style.opacity = gira * (1 - fase(f, 0.72, 0.82));
   f0.style.top = f1.style.top = (y - 1.5) + 'px'; pi.style.top = ((arrivo + y1) / 2 + H / 2 - 14) + 'px'; pi.style.opacity = fase(f, 0.48, 0.55) * (1 - fase(f, 0.66, 0.74));
   if (f >= 0.78 && !girata) { girata = true; nuovi(M1, mv.i); } opaca(mv.i, girata ? 0.25 + 0.75 * fase(f, 0.78, 0.9) : 1); if (p.su) p.su(fase(f, 0.55, 0.95));
  }, fine);
 }
 function finisci() { if (corsa) { var c = corsa; corsa = null; c.finisci(); } }
 M = o.M; disegna();
 return { el: box, metti: function (N, a) { finisci(); for (var k in a || {}) o[k] = a[k]; M = N; disegna(); }, mossa: mossa, finisci: finisci, viva: function () { return !!corsa && corsa.viva(); }, segna: segna, scritte: function () { if (o.eq) TR.forEach(function (tr, i) { var c = tr.lastChild; if (c.className === 'eq') c.innerHTML = o.eq(i); }); }, attiva: function (si) { if (si !== attiva) { attiva = si; finisci(); disegna(); } }, matrice: function () { return M; } };
}

/* ---------------------------------------------------------------- mosse scritte e mosse di fila */
function R(i) { return 'R_' + (i + 1); }
function fq(x) { return C.str(x).replace(/-/g, '−'); }
/* coefficiente davanti a una riga: "", "2", una frazione in colonna (HTML) o "(3/2)" (testo per i disegni) */
function coef(k, piana) { var a = C.abs(k); return C.eq(a, C.ONE) ? '' : a.d === BigInt(1) ? fq(a) : piana ? '(' + fq(a) + ')' : frazione(a); }
function frazione(a) { return '<span class="alg-fr" role="img" aria-label="' + fq(a) + '"><span>' + a.n + '</span><span>' + a.d + '</span></span>'; }
function scriviMossa(mv, piana) {
 if (mv.op === 'scambia') return R(mv.i) + ' ↔ ' + R(mv.j);
 if (mv.op === 'scala') return R(mv.i) + ' ← ' + (C.sgn(mv.k) < 0 ? '−' : '') + coef(mv.k, piana) + R(mv.i);
 return R(mv.i) + ' ← ' + R(mv.i) + (C.sgn(mv.k) < 0 ? ' − ' : ' + ') + coef(mv.k, piana) + R(mv.j);
}
function etichetta(mv) { return mv.op === 'scambia' ? '' : mv.op === 'scala' ? '× ' + (mv.k.d === BigInt(1) && C.sgn(mv.k) > 0 ? fq(mv.k) : '(' + (C.sgn(mv.k) < 0 ? '−' : '') + (mv.k.d === BigInt(1) ? fq(C.abs(mv.k)) : frazione(C.abs(mv.k))) + ')') : (C.sgn(mv.k) < 0 ? '−' : '') + coef(mv.k) + R(mv.j); }
var DURATE = { somma: 1.7, scala: 0.95, scambia: 0.8 };
function catena(T, passi, o) {
 var i = 0, viva = true; o = o || {};
 function avanti() { if (!viva) return; if (i >= passi.length) { viva = false; if (o.fine) o.fine(); return; } var p = passi[i++]; if (o.su) o.su(i - 1); T.mossa(p.mv, p.M, { nome: etichetta(p.mv), multiplo: p.multiplo, dur: DURATE[p.mv.op], fine: avanti }); }
 avanti(); return { finisci: function () { while (viva) T.finisci(); }, ferma: function () { viva = false; T.finisci(); }, viva: function () { return viva; } };
}

/* ---------------------------------------------------------------- la matrice di un esercizio guidato */
/* posto del pivot nelle prime k colonne (−1 se la riga lì è nulla); la matrice è a scalini in quelle colonne? */
function pivotDi(r, k) { for (var c = 0; c < k; c++) if (r[c] && r[c].n !== undefined && !C.isZ(r[c])) return c; return -1; }
function aScalini(M, k) { var p = -1; return M.every(function (r) { if (!r.slice(0, k).every(function (x) { return x.n !== undefined; })) return false; // lettere: non si può dire
  var q = pivotDi(r, k); if (q < 0) { p = k; return true; } var ok = q > p; p = q; return ok; }); }
/* Sta sopra la figura (testa = AlgBanco.testata); sul telefono va dentro il passo che la cambia, accanto ai pulsanti, e la figura resta in alto.
 * Nella ricetta un passo può avere tav = {R: righe alla fine del passo, da: righe all'inizio, passi: mosse, k: colonne dei coefficienti, barra, nomi, forti: righe da accendere, nota}.
 * o = {b: banco, testa, scrivi(x) → HTML, colore(nome, j) → colore della colonna, attiva() → siamo in Guidato?, passi() → pannello dei passi}
 * → {mostra(ricetta, k, vai): la matrice dopo k passi, con le mosse dell'ultimo se vai; ferma(); via(): la testata torna sopra la figura} */
function guida(o) {
 var t = o.testa, tav = null, spec = null, cat = null, coperta = false, ric = [], ora = 0, rivedi = L.pulsante('▶ Rivedi le mosse', function () { mostra(ric, ora, true); });
 function colloca(i) { var stretto = g.innerWidth < 860 && o.attiva(), li = stretto && i >= 0 && o.passi().querySelectorAll('.alg-ps>li')[i], b = o.b; if (li) li.appendChild(t.el); else if (t.el.parentNode !== b.sx) b.sx.insertBefore(t.el, b.sx.firstChild); t.el.style.display = stretto && !li ? 'none' : ''; }
 function ferma() { if (cat) { cat.ferma(); cat = null; } }
 function mostra(r, k, vai) {
  ric = r; ora = k; var s = null, nuova = false, i, qui = -1; for (i = 0; i < k; i++) if (ric[i].tav) { s = ric[i].tav; qui = i; nuova = i === k - 1; } coperta = !s; colloca(qui); for (i = 0; i < ric.length && !s; i++) s = ric[i].tav; ferma(); spec = s; t.palco.style.display = s ? '' : 'none'; t.dice.innerHTML = ''; if (!s) return;
  var a = { nomi: s.nomi.map(function (x, j) { var c = o.colore && o.colore(x, j); return c ? '<span style="color:' + c + '">' + x + '</span>' : x; }), barra: s.barra, scrivi: function (x) { return coperta ? '<span aria-label="da scrivere">?</span>' : o.scrivi(x); }, classe: classe, aria: s.aria || 'Matrice' }, r1 = h('div', { class: 'r1' }), ci = !coperta && nuova && !!s.passi && s.passi.length > 0;
  if (!tav) { a.M = s.da; tav = tavola(a); t.palco.appendChild(tav.el); } var via1 = ci && vai; tav.segna({}); tav.metti(via1 ? s.da : s.R, a); if (coperta) return; t.dice.appendChild(r1); if (ci) t.dice.appendChild(h('div', {}, [rivedi]));
  function detto() { tav.segna({}); r1.innerHTML = s.nota ? '<span>' + s.nota + '</span>' : s.k && aScalini(s.R, s.k) ? '<span>' + (ci || s.passi && s.passi.length ? 'Fatto: i' : 'A scalini: i') + ' pivot sono in giallo.</span>' : ''; }
  if (via1) cat = catena(tav, s.passi, { su: function (j) { r1.innerHTML = '<b>' + scriviMossa(s.passi[j].mv) + '</b>'; }, fine: detto }); else detto();
 }
 function classe(i, j) {
  if (!tav && !spec || coperta) return ''; var M = tav ? tav.matrice() : spec.da, r = M[i]; if (spec.forti) return spec.forti.indexOf(i) >= 0 ? 'piv' : 'spento'; if (!r || !spec.k || !aScalini(M, spec.k)) return ''; var p = pivotDi(r, spec.k);
  if (p < 0) return j === spec.barra && !(r[j].n !== undefined && C.isZ(r[j])) ? 'male' : 'spento'; return j === p ? 'piv' : j < p ? 'zi' : '';
 }
 return { mostra: mostra, ferma: ferma, via: function () { ferma(); t.palco.style.display = 'none'; t.dice.innerHTML = ''; colloca(-1); } };
}

g.AlgRighe = { tavola: tavola, corri: corri, catena: catena, guida: guida, aScalini: aScalini, pivotDi: pivotDi, scriviMossa: scriviMossa, etichetta: etichetta, _core: { fase: fase, coef: coef } };
if (typeof module !== 'undefined') module.exports = g.AlgRighe;
})(typeof window !== 'undefined' ? window : globalThis);
