/* Fisica · interfaccia comune dei laboratori (FisUI): elementi, stile (tema scuro con le variabili CSS del sito), pannello
 * "prevedi e verifica" (i dati restano coperti finché non si risponde), grafici su canvas, cursori.
 * Le domande dei laboratori sono oggetti { tool, testo, opz?, ok?, forma?, atteso?, tol?, unita?, sol }:
 * - opz/ok: scelta multipla, ok = indice dell'opzione giusta;
 * - forma 'num': risposta numerica letta con FisNum.numero e accettata se entro tol (relativa, di norma 1 %) da atteso. */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('./num.js') : null);
var PI = Math.PI;

function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function rndf(a, b, passo) { var k = Math.round((b - a) / passo); return a + rnd(0, k) * passo; }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function mescola(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function uniche(a) { var o = []; a.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
/* opzioni da testi: la giusta più fino a 3 distrattori diversi */
function opzioni(giusta, distr) { var d = uniche(distr.filter(function (x) { return x !== giusta; })).slice(0, 3); var o = mescola([giusta].concat(d)); return { opz: o, ok: o.indexOf(giusta) }; }
/* opzioni numeriche: valori distinti (almeno il 4 % l'uno dall'altro), scritti con 3 cifre significative e l'unità */
function opzioniNum(giusto, distr, unita, cifre) {
 cifre = cifre || 3; var vals = [giusto];
 distr.forEach(function (x) { if (isFinite(x) && vals.every(function (v) { return Math.abs(x - v) > 0.04 * Math.max(Math.abs(v), Math.abs(x), 1e-12); })) vals.push(x); });
 vals = vals.slice(0, 4);
 var testi = vals.map(function (v) { return N.fmt(v, cifre) + (unita ? ' ' + unita : ''); });
 var o = mescola(testi); return { opz: o, ok: o.indexOf(testi[0]), n: vals.length };
}

function h(tag, attrs, kids) {
 var e = document.createElement(tag), k;
 for (k in attrs || {}) { if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k.slice(0, 2) === 'on') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); }
 (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
 return e;
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var CSS = '.fis{color:var(--tx)}.fis .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:14px}' +
 '.fis .pan{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:14px;min-width:0}.fis h3{color:var(--hd,#9fb4ff);font-size:15px;margin:0 0 8px}' +
 '.fis canvas{background:#0b1020;border-radius:10px;width:100%;display:block;max-height:70vh;touch-action:none}.fis canvas.quad{aspect-ratio:1/1}.fis canvas.basso{aspect-ratio:2/1}.fis canvas.medio{aspect-ratio:3/2}' +
 '.fis .nt{font-size:13px;color:var(--mu);line-height:1.45;margin:6px 0 0}' +
 '.fis .eb{background:#222b4d;color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:6px 11px;margin:2px;cursor:pointer;font:inherit;font-size:14px}.fis .eb:hover{border-color:var(--hd,#9fb4ff)}' +
 '.fis .eb.on{background:#33406e;border-color:var(--hd,#9fb4ff)}.fis .eb.prim{background:var(--ac);border-color:var(--ac);color:#fff}.fis .eb:disabled{opacity:.45;cursor:default}' +
 '.fis .kv{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;font-size:15px}.fis .kv b{color:var(--mu);font-weight:600}.fis .kv span{overflow-wrap:anywhere}' +
 '.fis input[type=text]{font:inherit;font-size:15px;padding:6px 8px;width:160px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd);min-width:0}' +
 '.fis select{font:inherit;padding:6px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd);max-width:100%}' +
 '.fis input[type=range]{flex:1;min-width:120px;accent-color:var(--ac)}' +
 '.fis .riga{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}.fis .riga label{font-size:14px;color:var(--mu);min-width:110px}.fis .riga output{font-variant-numeric:tabular-nums;min-width:90px;text-align:right}' +
 '.fis .qbox{background:#0f1730;border:1px solid var(--bd);border-radius:12px;padding:12px;margin-top:8px}' +
 '.fis .fbk{font-weight:700;margin:8px 0 4px}.fis .fbk.si{color:var(--ok)}.fis .fbk.no{color:var(--rv)}.fis .veil{filter:blur(7px);pointer-events:none;user-select:none}.fis .err{color:var(--rv);font-size:13px}' +
 '.fis .leg{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin-right:4px}' +
 '.fis .anima input[type=range]{min-width:90px}.fis .anima output{min-width:84px}' +
 '@media (max-width:600px){.fis .cur{flex-wrap:nowrap}.fis .cur label{flex:0 0 38%;min-width:0;line-height:1.25}.fis .cur input{flex:1 1 0;min-width:0}.fis .cur output{min-width:72px;white-space:nowrap}}' +
 '@media (min-width:1000px){.fis .grid{grid-template-columns:minmax(0,3fr) minmax(320px,2fr)}}';
var COL = { x: '#4dd4ff', v: '#ffd24a', a: '#ff6b9a', s: '#51cf66', ex: '#c084fc', gr: 'rgba(255,255,255,0.55)', area: 'rgba(255,210,74,0.22)', ok: '#51cf66', no: '#ff8a5c' };
function stile() { if (typeof document === 'undefined') return; if (!document.getElementById('fis-css')) { var s = h('style', { id: 'fis-css' }); s.textContent = CSS; document.head.appendChild(s); } }
function selettore(opz, val, onch) { var s = h('select', {}); opz.forEach(function (o) { s.appendChild(h('option', { value: o[0], text: o[1] })); }); s.value = val; s.onchange = function () { onch(s.value); }; return s; }
function kvHtml(r) { return r.map(function (z) { return '<b>' + esc(z[0]) + '</b><span>' + esc(z[1]) + '</span>'; }).join(''); }
/* cursore con etichetta e valore */
function cursore(etichetta, min, max, passo, val, unita, onch, cifre) {
 var out = h('output', {}), r = h('input', { type: 'range', min: min, max: max, step: passo, value: val });
 function mostra() { out.textContent = N.fmt(+(+r.value).toFixed(9), cifre || 3) + (unita ? ' ' + unita : ''); }
 r.oninput = function () { mostra(); onch(+r.value); }; mostra();
 var riga = h('div', { class: 'riga cur' }, [h('label', { text: etichetta }), r, out]);
 riga.set = function (v) { r.value = v; mostra(); }; riga.input = r;
 return riga;
}

/* pannello della domanda */
function pannelloDomanda(qbox, st, e, onEsito, ridisegna) {
 qbox.innerHTML = '';
 if (!e) { qbox.appendChild(h('div', { class: 'nt', text: 'Scegli un tipo di domanda. Finché non rispondi, i dati restano coperti.' })); return; }
 qbox.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px;line-height:1.45', text: e.testo }));
 function chiudi(ok, nota) { st.esito = { ok: ok, nota: nota }; onEsito(ok); ridisegna(); }
 if (e.opz) {
  var r = h('div', {});
  e.opz.forEach(function (o, i) {
   var b = h('button', { class: 'eb', text: o, style: 'display:block;text-align:left', onclick: function () { if (st.esito) return; st.scelta = i; chiudi(i === e.ok); } });
   if (st.esito) { if (i === e.ok) b.style.cssText = 'display:block;text-align:left;background:var(--ok);color:#06281a;border-color:var(--ok)'; else if (i === st.scelta) b.style.cssText = 'display:block;text-align:left;background:var(--rv);color:#2b1400;border-color:var(--rv)'; }
   r.appendChild(b);
  });
  qbox.appendChild(r);
 }
 if (e.forma === 'num' && !st.esito) {
  var in1 = h('input', { type: 'text', placeholder: 'es. 12,5' }), msg = h('div', { class: 'err' });
  var bv = h('button', { class: 'eb prim', text: 'Verifica', onclick: function () {
   if (st.esito) return; var v = N.numero(in1.value);
   if (v === null) { msg.textContent = 'Scrivi un numero: virgola o punto, potenze come 1,2e3 o 1,2·10^3.'; return; }
   st.ultimaRisposta = in1.value + (e.unita ? ' ' + e.unita : '');
   chiudi(N.vicino(v, e.atteso, e.tol === undefined ? 0.01 : e.tol));
  } });
  in1.onkeydown = function (ev) { if (ev.key === 'Enter') bv.onclick(); };
  qbox.appendChild(h('div', { class: 'riga' }, [in1, e.unita ? h('span', { text: e.unita }) : null, bv])); qbox.appendChild(msg);
  qbox.appendChild(h('div', { class: 'nt', text: 'Accettata entro ' + Math.round(100 * (e.tol === undefined ? 0.01 : e.tol)) + ' % dal valore esatto.' }));
 } else if (e.forma && st.ultimaRisposta) qbox.appendChild(h('div', { class: 'nt', text: 'Tua risposta: ' + st.ultimaRisposta }));
 if (st.esito) {
  qbox.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto' : '❌ Non è giusto' }));
  if (e.forma === 'num') qbox.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: 'Valore esatto: ' + N.fmt(e.atteso, 4) + (e.unita ? ' ' + e.unita : '') }));
  if (st.esito.nota) qbox.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: st.esito.nota }));
  if (e.sol) qbox.appendChild(h('div', { class: 'nt', text: 'Soluzione: ' + e.sol }));
 } else qbox.appendChild(h('button', { class: 'eb', text: 'Mostra la soluzione', onclick: function () { if (!st.esito) { st.ultimaRisposta = ''; chiudi(false); } } }));
}
function piedeDomanda(qbox, st, nuova, esci) {
 if (!st.ex) return;
 qbox.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altra domanda', onclick: function () { nuova(st.ex.tipo); } }), h('button', { class: 'eb', text: 'Esci dalle domande', onclick: esci }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Giuste ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
}
function struttura(el, titolo, sinistra, tipi, nuova, titoloDati) {
 stile();
 var root = h('div', { class: 'fis' }), kv = h('div', { class: 'kv' }), extra = h('div', {}), dati = h('div', {}, [kv, extra]), qbox = h('div', { class: 'qbox' });
 var left = h('div', { class: 'pan' }, [h('h3', { text: titolo })].concat(sinistra));
 var right = h('div', { class: 'pan' }, [h('h3', { text: titoloDati || 'Dati' }), dati, h('h3', { text: '★ Prevedi e verifica', style: 'margin-top:14px' }),
  h('div', {}, tipi.map(function (x) { return h('button', { class: 'eb', text: x[1], onclick: function () { nuova(x[0]); } }); })), qbox]);
 root.appendChild(h('div', { class: 'grid' }, [left, right])); el.appendChild(root);
 return { kv: kv, extra: extra, dati: dati, qbox: qbox, root: root };
}
/* esiti: opts.onResult('atlas-<blocco>-<tool>-<n>', ok) */
function esitoFn(blocco, st, opts) { return function (ok) { st.punti.tot++; if (ok) st.punti.ok++; if (opts && typeof opts.onResult === 'function') opts.onResult('atlas-' + blocco + '-' + st.ex.tool + '-' + (++st.n), ok); }; }
function nuovoStato() { return { ex: null, esito: null, scelta: undefined, ultimaRisposta: '', punti: { ok: 0, tot: 0 }, n: 0 }; }

/* ---------- grafici ---------- */
/* serie: [{x:[], y:[], col, larg, tratt, area}] ; opz: {xlab, ylab, xmin, xmax, ymin, ymax, punti:[{x,y,col,et}], vert:[{x,col,et}], oriz:[{y,col,et}], etichette:[[testo,col]]} */
function scala(lo, hi) {
 var r = hi - lo; if (!(r > 0)) { r = Math.abs(hi) || 1; lo -= r / 2; hi += r / 2; r = hi - lo; }
 var p = Math.pow(10, Math.floor(Math.log10(r / 5))), m = r / 5 / p, passo = (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
 return passo;
}
function grafico(cv, serie, opz) {
 opz = opz || {}; var dpr = g.devicePixelRatio || 1, W = cv.clientWidth || 600, H = cv.clientHeight || 300;
 cv.width = W * dpr; cv.height = H * dpr; var ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
 var xs = [], ys = [];
 serie.forEach(function (s) { s.x.forEach(function (x, i) { if (isFinite(x) && isFinite(s.y[i])) { xs.push(x); ys.push(s.y[i]); } }); });
 (opz.punti || []).forEach(function (p) { ys.push(p.y); });
 var x0 = opz.xmin !== undefined ? opz.xmin : Math.min.apply(null, xs.concat([0])), x1 = opz.xmax !== undefined ? opz.xmax : Math.max.apply(null, xs.concat([1]));
 var y0 = opz.ymin !== undefined ? opz.ymin : Math.min.apply(null, ys.concat([0])), y1 = opz.ymax !== undefined ? opz.ymax : Math.max.apply(null, ys.concat([0]));
 if (y1 - y0 < 1e-9) { y0 -= 1; y1 += 1; } var pad = (y1 - y0) * 0.08; if (opz.ymin === undefined) y0 -= pad; if (opz.ymax === undefined) y1 += pad;
 var L = 46, R = 10, T = 12, B = 26;
 function px(x) { return L + (x - x0) / (x1 - x0) * (W - L - R); } function py(y) { return T + (y1 - y) / (y1 - y0) * (H - T - B); }
 ctx.font = '12px system-ui,sans-serif'; ctx.lineWidth = 1;
 var sx = scala(x0, x1), sy = scala(y0, y1), k;
 ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.fillStyle = 'rgba(255,255,255,0.6)';
 for (k = Math.ceil(x0 / sx) * sx; k <= x1 + 1e-9; k += sx) { ctx.beginPath(); ctx.moveTo(px(k), T); ctx.lineTo(px(k), H - B); ctx.stroke(); ctx.fillText(N.fmt(Math.abs(k) < sx * 1e-6 ? 0 : k, 3), px(k) - 8, H - B + 14); }
 for (k = Math.ceil(y0 / sy) * sy; k <= y1 + 1e-9; k += sy) { ctx.beginPath(); ctx.moveTo(L, py(k)); ctx.lineTo(W - R, py(k)); ctx.stroke(); ctx.fillText(N.fmt(Math.abs(k) < sy * 1e-6 ? 0 : k, 3), 4, py(k) + 4); }
 ctx.strokeStyle = COL.gr;
 if (y0 < 0 && y1 > 0) { ctx.beginPath(); ctx.moveTo(L, py(0)); ctx.lineTo(W - R, py(0)); ctx.stroke(); }
 if (x0 < 0 && x1 > 0) { ctx.beginPath(); ctx.moveTo(px(0), T); ctx.lineTo(px(0), H - B); ctx.stroke(); }
 ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L, H - B); ctx.lineTo(W - R, H - B); ctx.stroke();
 if (opz.xlab) { ctx.fillStyle = 'rgba(255,255,255,0.75)'; scrivi(ctx, opz.xlab, W - R - larghezza(ctx, opz.xlab), H - B - 4); }
 if (opz.ylab) { ctx.fillStyle = 'rgba(255,255,255,0.75)'; scrivi(ctx, opz.ylab, L + 4, T + 10); }
 serie.forEach(function (s) {
  if (s.area) {
   ctx.fillStyle = s.area; ctx.beginPath(); var yb = Math.max(y0, Math.min(y1, 0));
   var primo = true;
   s.x.forEach(function (x, i) { if (s.da !== undefined && (x < s.da || x > s.a)) return; if (primo) { ctx.moveTo(px(x), py(yb)); primo = false; } ctx.lineTo(px(x), py(s.y[i])); });
   var ult = s.x.filter(function (x) { return s.da === undefined || (x >= s.da && x <= s.a); }); if (ult.length) ctx.lineTo(px(ult[ult.length - 1]), py(yb));
   ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = s.col; ctx.lineWidth = s.larg || 2.2; ctx.setLineDash(s.tratt ? [6, 5] : []); ctx.beginPath(); var su = false;
  s.x.forEach(function (x, i) { var y = s.y[i]; if (!isFinite(y)) { su = false; return; } var X = px(x), Y = py(y); if (su) ctx.lineTo(X, Y); else { ctx.moveTo(X, Y); su = true; } });
  ctx.stroke(); ctx.setLineDash([]);
 });
 (opz.vert || []).forEach(function (v) { ctx.strokeStyle = v.col || COL.gr; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(px(v.x), T); ctx.lineTo(px(v.x), H - B); ctx.stroke(); ctx.setLineDash([]); if (v.et) { ctx.fillStyle = v.col || COL.gr; scrivi(ctx, v.et, px(v.x) + 3, T + 22); } });
 (opz.oriz || []).forEach(function (v) { ctx.strokeStyle = v.col || COL.gr; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(L, py(v.y)); ctx.lineTo(W - R, py(v.y)); ctx.stroke(); ctx.setLineDash([]); if (v.et) { ctx.fillStyle = v.col || COL.gr; scrivi(ctx, v.et, W - R - larghezza(ctx, v.et), py(v.y) - 3); } });
 (opz.punti || []).forEach(function (p) { ctx.fillStyle = p.col || '#fff'; ctx.beginPath(); ctx.arc(px(p.x), py(p.y), 4.5, 0, 2 * PI); ctx.fill(); if (p.et) scrivi(ctx, p.et, px(p.x) + 6, py(p.y) - 6); });
 (opz.etichette || []).forEach(function (t, i) { ctx.fillStyle = t[1]; ctx.font = 'bold 12px system-ui,sans-serif'; scrivi(ctx, t[0], L + 8 + i * 0, T + 14 + 15 * i); });
 return { px: px, py: py, x0: x0, x1: x1, y0: y0, y1: y1, W: W, H: H, L: L, R: R, T: T, B: B, ctx: ctx };
}
/* testo su canvas con i pedici veri: "v_cm", "I_cm", "f_{t}/m" */
function pezzi(s) { return String(s).split(/(_\{[^}]*\}|_[A-Za-z0-9]+)/).filter(Boolean).map(function (p) { return p[0] === '_' && p.length > 1 ? { t: p.replace(/[_{}]/g, ''), giu: true } : { t: p }; }); }
function larghezza(ctx, s) { return scrivi(ctx, s, null, 0); }
function scrivi(ctx, s, x, y, bordo) { // bordo = colore del contorno, per leggere anche sopra frecce e linee
 var P = pezzi(s), f0 = ctx.font, px = parseFloat((/([\d.]+)px/.exec(f0) || [0, 12])[1]), dx = 0;
 P.forEach(function (p) { ctx.font = p.giu ? f0.replace(/[\d.]+px/, Math.round(px * 0.78 * 10) / 10 + 'px') : f0; if (x !== null) { if (bordo && ctx.strokeText) { var lw = ctx.lineWidth, lj = ctx.lineJoin, ss = ctx.strokeStyle; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = bordo; ctx.strokeText(p.t, x + dx, y + (p.giu ? px * 0.28 : 0)); ctx.lineWidth = lw; ctx.lineJoin = lj; ctx.strokeStyle = ss; } ctx.fillText(p.t, x + dx, y + (p.giu ? px * 0.28 : 0)); } dx += ctx.measureText(p.t).width; });
 ctx.font = f0; return dx;
}
/* freccia su un contesto 2d; la scritta sta oltre la punta, nella direzione della freccia (così due frecce con la stessa punta non la sovrappongono) */
/* posizione corretta perché la scritta s (12 px) non esca dal disegno: serve sugli schermi stretti */
function dentro(ctx, s, x, y) {
 var k = ctx.canvas, W = k && k.clientWidth, H = k && k.clientHeight; if (!W || !H) return [x, y];
 return [Math.max(4, Math.min(x, W - larghezza(ctx, s) - 6)), Math.max(12, Math.min(y, H - 5))];
}
function freccia(ctx, x0, y0, x1, y1, col, larg, testo) {
 var a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0), p = Math.min(11, l * 0.4);
 ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = larg || 2.5;
 ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - p * 0.6 * Math.cos(a), y1 - p * 0.6 * Math.sin(a)); ctx.stroke();
 if (l > 2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - p * Math.cos(a - 0.4), y1 - p * Math.sin(a - 0.4)); ctx.lineTo(x1 - p * Math.cos(a + 0.4), y1 - p * Math.sin(a + 0.4)); ctx.closePath(); ctx.fill(); }
 if (testo) {
  ctx.font = 'bold 13px system-ui,sans-serif'; var w = larghezza(ctx, testo), C = Math.cos(a), S = Math.sin(a), d = 6 + w / 2 * Math.abs(C) + 7 * Math.abs(S), cw = ctx.canvas && ctx.canvas.clientWidth || 1e9, ch = ctx.canvas && ctx.canvas.clientHeight || 1e9;
  scrivi(ctx, testo, Math.max(2, Math.min(cw - w - 2, x1 + d * C - w / 2)), Math.max(12, Math.min(ch - 4, y1 + d * S + 4.5)));
 }
}
/* Animazione nel tempo vero del modello: ▶/⏸, da capo, velocità, cursore del tempo.
 * o = { durata: function () → secondi (0 = niente da animare), vai: function (t) che ridisegna l'istante t,
 *       da: function () → istante di partenza e senzaCursore: true, se il laboratorio ha già il suo cursore del tempo }.
 * Uso con gli stati dei laboratori: var an = U.animazione(st, durata, upd); in upd: var ta = an.tempo(cop) → null (figura ferma) o l'istante.
 * Durante l'animazione st.anim è true: upd ridisegna figura e dati, non il pannello della domanda. */
var ridim = false; // vero mentre i laboratori si ridisegnano perché è cambiata la finestra (anche solo la barra del telefono): l'animazione non si ferma
if (g.addEventListener) g.addEventListener('resize', function () { ridim = true; setTimeout(function () { ridim = false; }, 0); });
var VEL = [[10, '10 volte più veloce'], [1, 'tempo reale'], [0.5, 'rallentato 2×'], [0.25, 'rallentato 4×'], [0.1, 'rallentato 10×'], [0.02, 'rallentato 50×']];
function velocitaAuto(T) { if (T > 20) return 10; var v = [1, 0.5, 0.25, 0.1, 0.02]; for (var i = 0; i < v.length; i++) if (T / v[i] >= 1.6) return v[i]; return 0.02; }
function animazione(st, durata, upd, o) {
 o = o || {}; var raf = null, ultimo = 0, mano = false;
 var b = h('button', { class: 'eb prim', style: 'min-width:92px', onclick: function () { if (raf) ferma(); else parti(); } });
 var r = h('input', { type: 'range', min: 0, max: 1, step: 'any', value: 0, 'aria-label': 'tempo dell\'animazione' }), out = h('output', {});
 var sel = selettore(VEL, 1, function () { mano = true; }); sel.setAttribute('aria-label', 'velocità dell\'animazione'); sel.style.fontSize = '14px';
 var riga = h('div', { class: 'riga anima' }, [b, o.senzaCursore ? null : r, o.senzaCursore ? null : out, sel]);
 function scrivi() { b.textContent = raf ? '⏸ Pausa' : st.ta && st.ta >= durata() - 1e-9 ? '↺ Da capo' : '▶ Avvia'; out.textContent = st.ta === null || st.ta === undefined ? '' : 't = ' + N.fmt(st.ta, 3) + ' s'; }
 function vai(t) { st.ta = t; if (!o.senzaCursore) { r.max = durata() || 1; r.value = t; } st.anim = true; try { upd(); } finally { st.anim = false; } scrivi(); }
 function ferma() { if (raf) g.cancelAnimationFrame(raf); raf = null; scrivi(); }
 function parti() {
  var T = durata(); if (!(T > 0)) return; if (!mano) sel.value = velocitaAuto(T);
  if (o.da) st.ta = o.da(); if (!st.ta || st.ta >= T - 1e-9) st.ta = 0;
  ultimo = 0; raf = g.requestAnimationFrame(passo); scrivi();
 }
 function passo(ms) {
  raf = null; if (!riga.isConnected) return; var T = durata(), dt = ultimo ? Math.min(0.1, (ms - ultimo) / 1000) * +sel.value : 0; ultimo = ms;
  var t = Math.min(T, (st.ta || 0) + dt); if (t < T) raf = g.requestAnimationFrame(passo); vai(t);
 }
 r.oninput = function () { ferma(); r.max = durata() || 1; vai(+r.value); };
 riga.ferma = ferma; riga.parti = parti; riga.vai = vai;
 riga.tempo = function (cop) {
  var T = durata(), spento = !!cop || !(T > 0); b.disabled = r.disabled = spento;
  if ((st.anim || (ridim && typeof st.ta === 'number')) && !spento) return st.ta; // un ridisegno normale (cursori, domande) ferma l'animazione e torna alla figura di partenza
  if (raf) g.cancelAnimationFrame(raf); raf = null; if (!mano && T > 0) sel.value = velocitaAuto(T); st.ta = null; r.value = 0; scrivi(); return null;
 };
 return riga;
}
/* da una tabella (tempi crescenti, righe di valori) alla funzione interpolata t → riga */
function interpola(T, Y) { return function (t) { var a = 0, b = T.length - 1; if (t <= T[0]) return Y[0]; if (t >= T[b]) return Y[b]; while (b - a > 1) { var m = (a + b) >> 1; if (T[m] <= t) a = m; else b = m; } var k = (t - T[a]) / (T[b] - T[a]); return Y[a].map(function (y, i) { return y + k * (Y[b][i] - y); }); }; }
/* terreno che scorre sotto una figura seguita dalla visuale: tacche ogni passo (px), spostate di s (px) */
function terreno(ctx, W, y, passo, s, col) { ctx.strokeStyle = col || 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1; ctx.beginPath(); for (var x = -(((s % passo) + passo) % passo); x < W + passo; x += passo) { ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 7); } ctx.stroke(); }
/* campiona f su [a, b] */
function campiona(f, a, b, n) { n = n || 300; var X = [], Y = []; for (var i = 0; i <= n; i++) { var x = a + (b - a) * i / n; X.push(x); Y.push(f(x)); } return { x: X, y: Y }; }

var FisUI = { rnd: rnd, rndf: rndf, pick: pick, mescola: mescola, uniche: uniche, opzioni: opzioni, opzioniNum: opzioniNum, h: h, esc: esc, stile: stile, selettore: selettore, kvHtml: kvHtml, cursore: cursore,
 pannelloDomanda: pannelloDomanda, piedeDomanda: piedeDomanda, struttura: struttura, esitoFn: esitoFn, nuovoStato: nuovoStato, grafico: grafico, freccia: freccia, scrivi: scrivi, dentro: dentro, larghezza: larghezza, animazione: animazione, velocitaAuto: velocitaAuto, interpola: interpola, terreno: terreno, campiona: campiona, COL: COL };
g.FisUI = FisUI;
if (typeof module !== 'undefined') module.exports = FisUI;
})(typeof window !== 'undefined' ? window : globalThis);
