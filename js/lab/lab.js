/* Lab: base comune dei laboratori di tutte le materie. Solo DOM e canvas, nessuna libreria, funziona da file://.
 *  Lab.banco(el, o)       impaginazione: figura a sinistra che resta in vista, comandi a destra, modi Esplora/Prevedi/Sfida
 *  Lab.scena(o)           canvas nitido con animazione (parte solo dopo un comando), maniglie da trascinare con mouse, dito e tastiera
 *  Lab.cursore, contatore, scelta, interruttore, pulsante, gruppo   comandi con la loro etichetta
 *  Lab.letture(L)         valori in evidenza sotto la figura (coperti con metti(id, null))
 *  Lab.domanda, domandaNumero, sfide                               "prevedi e verifica" e obiettivi controllati dal codice
 *  Lab.guida(B, o)        i tre modi pronti (Esplora, Prevedi, Sfida); Lab.passi(el, righe) "Come si fa nel compito"
 *  Lab.num, leggiNumero   numeri all'italiana, anche in notazione scientifica
 * Schermo intero: ogni laboratorio del sito (#atlas0, #atlas1...) riceve da solo il pulsante ⛶, anche se non usa Lab.
 * Le classi CSS cominciano tutte con "lb-" (tranne fbk, che fa leggere gli esiti ai lettori di schermo).
 * Le funzioni senza DOM sono in Lab._core e sono provate in tests/lab_test.js. */
(function (g) {
'use strict';
var D = g.document;
var COL = { fondo: '#0b1020', fondo2: '#131c3a', tx: '#eef1fb', mu: '#b8c1e3', griglia: '#25305a', bordo: '#5b6aa6', hd: '#9fb4ff', s: '#ffd24a', ok: '#3ccf8e', rv: '#ff9a3c', p: '#4ad2ff', d: '#ff8fa8' };
/* colori delle serie dei grafici: ordine fisso, distinguibili anche da chi non distingue rosso e verde (controllati sul fondo #0b1020) */
var SERIE = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263'];
var TRATTI = [[], [7, 4], [2, 4], [10, 4, 2, 4], [14, 5], [5, 3], [2, 2], [12, 3, 3, 3]];

/* ---------------------------------------------------------------- numeri */
var SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
function esponente(e) { return String(e).split('').map(function (c) { return SUP[c]; }).join(''); }
/* cifre significative; notazione scientifica fuori da [1e-3, 1e5) */
function num(x, cifre) {
 cifre = cifre || 3;
 if (x === 0) return '0';
 if (x === null || x === undefined || x !== x) return '–';
 if (!isFinite(x)) return x > 0 ? '∞' : '−∞';
 var q = x.toExponential(cifre - 1).split('e'), e = parseInt(q[1], 10), r = parseFloat(x.toPrecision(cifre)); // arrotonda prima, poi sceglie come scriverlo
 if (e >= -3 && e < 5) return r.toFixed(Math.max(0, cifre - 1 - e)).replace('.', ',').replace('-', '−');
 return q[0].replace('.', ',').replace('-', '−') + '·10' + esponente(e);
}
/* decimali fissi, con la virgola e il segno meno vero */
function dec(x, n) { if (x === null || x === undefined || !isFinite(x)) return '–'; var s = x.toFixed(n); if (parseFloat(s) === 0) s = (0).toFixed(n); return s.replace('.', ',').replace('-', '−'); }
/* come si scrive in un compito: al massimo d decimali (2) e niente zeri in fondo. conSegno mette il + davanti, parentesi racchiude i negativi: "3·(−601,2)" */
function corto(x, d) { var s = dec(x, d === undefined ? 2 : d); return s.indexOf(',') < 0 ? s : s.replace(/0+$/, '').replace(/,$/, ''); }
function conSegno(x, d) { return (x > 0 ? '+' : '') + corto(x, d); }
function parentesi(x, d) { return x < 0 ? '(' + corto(x, d) + ')' : corto(x, d); }
/* ordine a caso (Fisher-Yates), senza toccare l'elenco di partenza */
function rimescola(l, rnd) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor((rnd || Math.random)() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
/* "1,2·10⁻⁵", "1.2e-5", "1,2*10^-5", "10^-3", "−0,5", "3/4" → numero (NaN se non si capisce) */
function leggiNumero(s) {
 if (typeof s === 'number') return s;
 s = String(s === null || s === undefined ? '' : s).replace(/[\s ]/g, '').replace(/[−–]/g, '-').replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, function (q) { return '^' + q.split('').map(function (c) { for (var k in SUP) if (SUP[k] === c) return k; return ''; }).join(''); });
 if (/^-?\d{1,3}(\.\d{3})+,\d+$/.test(s)) s = s.replace(/\./g, '');
 s = s.replace(',', '.');
 var m = /^([+-]?\d*\.?\d*)(?:[·x×*]?10\^\(?([+-]?\d+)\)?)$/.exec(s);
 if (m && (m[1] !== '' || m[2] !== undefined)) { var a = m[1] === '' || m[1] === '+' ? 1 : m[1] === '-' ? -1 : parseFloat(m[1]); return parseFloat(a + 'e' + parseInt(m[2], 10)); }
 m = /^([+-]?\d+\.?\d*)\/(\d+\.?\d*)$/.exec(s); if (m) return parseFloat(m[1]) / parseFloat(m[2]);
 return /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s) ? parseFloat(s) : NaN;
}
function limita(v, a, b) { return Math.max(a, Math.min(b, v)); }
function mescola(a, b, f) { return a + (b - a) * f; }
/* passo "comodo" (1, 2, 5 × 10^k) per dividere un intervallo in circa n parti */
function passoComodo(intervallo, n) { var p = intervallo / Math.max(1, n), e = Math.pow(10, Math.floor(Math.log10(p))), f = p / e; return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * e; }
/* "x_1^{2}" → [{t:'x',l:0},{t:'1',l:-1},{t:'2',l:1}] per scrivere pedici ed esponenti veri sui canvas */
function pezzi(s) {
 s = String(s); if (s.indexOf('_') < 0 && s.indexOf('^') < 0) return [{ t: s, l: 0 }];
 var out = [], i = 0, b = '';
 function chiudi(l) { if (b) out.push({ t: b, l: l }); b = ''; }
 while (i < s.length) {
  var c = s.charAt(i);
  if ((c === '_' || c === '^') && i + 1 < s.length && s.charAt(i + 1) !== ' ') {
   chiudi(0); var liv = c === '_' ? -1 : 1; i++;
   if (s.charAt(i) === '{') { var f = s.indexOf('}', i); if (f < 0) f = s.length; b = s.slice(i + 1, f); i = f + 1; }
   else { var m = /^[−+-]?[A-Za-zα-ωΑ-Ω0-9]+/.exec(s.slice(i)); b = m ? m[0] : s.charAt(i); i += b.length; }
   chiudi(liv);
  } else { b += c; i++; }
 }
 chiudi(0); return out;
}

/* ---------------------------------------------------------------- DOM */
function h(tag, attrs, kids) {
 var e = D.createElement(tag), k;
 for (k in attrs || {}) {
  var v = attrs[k]; if (v === undefined || v === null || v === false) continue;
  if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e[k] = v; else e.setAttribute(k, v === true ? '' : v);
 }
 [].concat(kids || []).forEach(function (c) { if (c || c === 0) e.appendChild(typeof c === 'string' || typeof c === 'number' ? D.createTextNode(c) : c); });
 return e;
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var conta = 0; function nuovoId() { return 'lb' + (++conta); }
function annuncia(t) { if (g.SITO && typeof g.SITO.annuncia === 'function') g.SITO.annuncia(t); }
function quieto() { return !!(g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches); }

var CSS =
 '.lb{--lb-top:8px}.lb *{box-sizing:border-box}' +
 '.lb-testa{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;margin:0 0 8px}.lb-testa h2{font-size:1.2rem;margin:0;color:#fff}.lb-testa p{margin:0;flex:1 1 340px;color:var(--mu);font-size:.95rem;line-height:1.4}' +
 '.lb-corpo{display:block}.lb-dx{display:flex;flex-direction:column;gap:10px;margin-top:12px;min-width:0}.lb-sx{min-width:0}' +
 '.lb-scena{background:' + COL.fondo + ';border:1px solid var(--bd2);border-radius:14px;overflow:hidden;min-width:0}' +
 '.lb-cv{display:block;width:100%;border-radius:0;touch-action:pan-y;outline-offset:-3px}' +
 '.lb-barra{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 8px;border-top:1px solid var(--bd);background:#121a33}.lb-barra .sp{flex:1}' +
 '.lb-b{border:1px solid var(--bd2);background:#222b4d;color:var(--tx);border-radius:9px;padding:6px 12px;min-height:34px;font:inherit;font-size:.95rem;cursor:pointer;line-height:1.25}.lb-b:hover:not(:disabled){border-color:var(--hd)}.lb-b:disabled{opacity:.55;cursor:default}' +
 '.lb-b.pri{background:var(--ac);border-color:var(--ac);color:#fff;font-weight:600}.lb-b.on{background:#33427c;border-color:var(--hd);box-shadow:inset 0 0 0 1px var(--hd)}' +
 '.lb-modi{display:flex;gap:4px;background:#0f1730;border:1px solid var(--bd2);border-radius:12px;padding:4px}.lb-modi button{flex:1;border:0;background:transparent;color:var(--mu);border-radius:9px;padding:6px;font:inherit;font-weight:600;cursor:pointer;min-height:34px}.lb-modi button:hover{color:#fff}.lb-modi button.on{background:var(--ac);color:#fff}' +
 '.lb-p{background:#121a33;border:1px solid var(--bd);border-radius:12px;padding:10px 12px;min-width:0}.lb-p>h3{color:var(--hd);font-size:1rem;font-weight:700;margin:0 0 6px}.lb details{border-top:0;padding:0;margin:0}.lb details.lb-p{padding:0 12px;border:1px solid var(--bd)}.lb summary{color:var(--hd);font-size:.95rem;font-weight:600;cursor:pointer;list-style:none;padding:6px 0;margin:0}.lb details.lb-p>summary{font-size:1rem;font-weight:700;padding:10px 0}.lb details.lb-p[open]{padding-bottom:10px}.lb summary::-webkit-details-marker{display:none}.lb summary::before{content:"▸";display:inline-block;width:1.1em}.lb details[open]>summary::before{content:"▾"}' +
 '.lb-riga{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}' +
 '.lb-cur{display:grid;grid-template-columns:fit-content(44%) minmax(110px,1fr) auto;gap:0 10px;align-items:center;margin:5px 0;font-size:.95rem}.lb-cur label{color:var(--tx);min-width:96px;line-height:1.25}.lb-cur .v{min-width:86px;text-align:right;white-space:nowrap}.lb-cur output{font-weight:700;font-variant-numeric:tabular-nums}.lb-cur.due{grid-template-columns:1fr auto}.lb-cur.due input[type=range]{grid-column:1/-1;grid-row:2}' +
 '.lb input[type=range]{-webkit-appearance:none;appearance:none;width:100%;min-width:0;height:28px;margin:0;padding:0;border:0;background:transparent;cursor:pointer;--p:50%}.lb input[type=range]::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(90deg,var(--hd) var(--p),#3a477c var(--p))}.lb input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;border-radius:50%;background:#fff;border:4px solid var(--ac);margin-top:-7px;box-shadow:0 1px 5px rgba(0,0,0,.55)}.lb input[type=range]::-moz-range-track{height:6px;border-radius:3px;background:#3a477c}.lb input[type=range]::-moz-range-progress{height:6px;border-radius:3px;background:var(--hd)}.lb input[type=range]::-moz-range-thumb{width:13px;height:13px;border-radius:50%;background:#fff;border:4px solid var(--ac)}.lb input[type=range]:focus-visible{outline:2px solid #fff;outline-offset:1px;border-radius:8px}.lb input[type=range]:disabled{opacity:.45;cursor:default}' +
 '.lb-num{width:88px;text-align:right;padding:4px 8px;font-size:.95rem}.lb-um{color:var(--mu);font-size:.9rem;margin-left:5px;display:inline-block;min-width:22px;text-align:left}' +
 '.lb-campo{display:flex;align-items:center;gap:8px;font-size:.95rem;margin:4px 0}.lb-campo label{flex:none;max-width:45%}.lb-campo select{flex:1;min-width:0;max-width:100%}' +
 '.lb-seg{border:0;padding:0;margin:8px 0;min-width:0}.lb-seg legend{font-size:.95rem;padding:0;margin-bottom:4px;color:var(--tx)}.lb-seg div{display:flex;flex-wrap:wrap;gap:6px}.lb-seg.riga{display:inline-block;margin:2px 0;vertical-align:middle}.lb-seg.riga legend{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.lb-seg.riga div{gap:0}.lb-seg.riga .lb-b{border-radius:0;margin-left:-1px;font-size:.9rem;padding:5px 11px}.lb-seg.riga .lb-b:first-child{border-radius:9px 0 0 9px;margin-left:0}.lb-seg.riga .lb-b:last-child{border-radius:0 9px 9px 0}.lb-seg.riga .lb-b.on{position:relative;z-index:1}' +
 '.lb-cont{display:flex;align-items:center;gap:6px;margin:4px 0;min-width:0;font-size:.95rem}.lb-cont .n{flex:1 1 56px;min-width:0;font-weight:600;overflow-wrap:anywhere}.lb-cont output{min-width:32px;text-align:center;font-weight:700;font-size:1.05rem;font-variant-numeric:tabular-nums}.lb-cont .lb-b{min-width:34px;padding:4px 0;text-align:center;font-weight:700}.lb-cont .lb-b[aria-disabled=true]{opacity:.55}.lb-due{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 18px}' +
 '.lb-int{display:flex;align-items:center;gap:9px;margin:6px 0;cursor:pointer;font-size:.95rem;line-height:1.25;color:var(--tx)}.lb-int input{-webkit-appearance:none;appearance:none;width:40px;min-width:40px;height:22px;border-radius:11px;background:#2b3663;border:1px solid #7f90cc;position:relative;flex:none;margin:0;padding:0;cursor:pointer;transition:background .15s}.lb-int input::after{content:"";position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;background:#dfe6ff;transition:transform .15s}.lb-int input:checked{background:var(--ac);border-color:#c9d5ff}.lb-int input:checked::after{transform:translateX(18px);background:#fff}.lb-int input:focus-visible{outline:2px solid #fff;outline-offset:2px}.lb-int input:disabled{opacity:.45;cursor:default}@media(prefers-reduced-motion:reduce){.lb-int input,.lb-int input::after{transition:none}}@media(forced-colors:active){.lb-int input{-webkit-appearance:auto;appearance:auto}.lb-int input::after{display:none}}.lb-coppia{display:flex;flex-wrap:wrap;gap:0 18px}' +
 '.lb-lett{display:grid;grid-template-columns:repeat(auto-fit,minmax(98px,1fr));gap:7px;margin:8px 0 0}.lb-lett div{background:#121a33;border:1px solid var(--bd);border-radius:10px;padding:6px 8px;min-width:0}.lb-lett dt{color:var(--mu);font-size:.82rem;line-height:1.45;overflow-wrap:anywhere}.lb-lett dd{margin:1px 0 0;font-size:1rem;font-weight:700;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.lb-lett small{display:inline-block;font-weight:400;color:var(--mu);font-size:.82rem;margin-left:3px}' +
 '.lb-lett .cop dd{color:var(--mu)}.lb-lett .ok{border-color:var(--ok)}.lb-lett .rv{border-color:var(--rv)}' +
 '.lb-q{background:#16204a;border:1px solid #4f6bff;border-radius:12px;padding:12px}.lb-q .dom{font-size:1.05rem;font-weight:600;margin:0 0 10px;line-height:1.4}.lb-q .op{display:flex;flex-direction:column;gap:7px}.lb-op{text-align:left;border:1px solid var(--bd2);background:#222b4d;color:var(--tx);border-radius:10px;padding:9px 12px;font:inherit;cursor:pointer;min-height:42px}.lb-op:hover:not(:disabled){border-color:var(--hd)}.lb-op:disabled{cursor:default;opacity:.75}.lb-op.si{border-color:var(--ok);box-shadow:inset 0 0 0 1px var(--ok);opacity:1}.lb-op.no{border-color:var(--rv);box-shadow:inset 0 0 0 1px var(--rv);opacity:1}' +
 '.lb .fbk{margin:10px 0 0;line-height:1.45;color:var(--tx)}.lb .fbk:empty{margin:0}.lb .fbk b.e{display:block;font-size:1.02rem;margin-bottom:3px}.lb .fbk.si b.e{color:var(--ok)}.lb .fbk.no b.e{color:var(--rv)}' +
 '.lb-nt{color:var(--mu);font-size:.9rem;line-height:1.45;margin:6px 0}.lb-nt b{color:var(--tx)}' +
 '.lb table.lb-t{border-collapse:collapse;width:100%;font-size:.92rem;font-variant-numeric:tabular-nums;display:table}.lb-t th,.lb-t td{border:1px solid var(--bd);padding:5px 8px;text-align:right}.lb-t th{color:var(--hd);font-weight:600;background:#0f1730}.lb-t th:first-child{text-align:left}' +
 '.lb-sf{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.lb-sf button{min-width:38px;min-height:36px;border-radius:10px;border:1px solid var(--bd2);background:#222b4d;color:var(--tx);font:inherit;font-weight:600;cursor:pointer}.lb-sf button.on{border-color:#fff;background:#33427c}.lb-sf button.ok{border-color:var(--ok);color:var(--ok)}' +
 '.lb-passi{margin:6px 0 0;padding-left:20px}.lb-passi li{margin:4px 0;line-height:1.45}' +
 '.lb-gr{background:' + COL.fondo + ';border:1px solid var(--bd);border-radius:12px;padding:8px 8px 4px}.lb-gr .tit{font-size:.95rem;font-weight:600;margin:0 2px 2px}.lb-gr canvas{display:block;width:100%;touch-action:pan-y}.lb-leg{display:flex;flex-wrap:wrap;gap:2px 14px;font-size:.88rem;margin:0 2px 4px;color:var(--tx)}.lb-leg span{display:inline-flex;align-items:center;gap:6px}.lb-leg svg{flex:none}.lb-leg b{font-variant-numeric:tabular-nums}.lb-gr details{padding:0 2px}.lb-gr summary{color:var(--mu);font-size:.85rem;font-weight:400;padding:3px 0}' +
 '.lb-schermo{display:flex;justify-content:flex-end;margin:0 0 8px}.si-pp .lb-schermo{margin:0}.lb-schermo.att{position:fixed;top:10px;right:14px;z-index:203;margin:0}' +
 '.lb-pieno{position:fixed!important;inset:0;z-index:200;overflow:auto;margin:0!important;border-radius:0!important;border:0!important;padding:14px 18px 24px!important;background:var(--bg);overscroll-behavior:contain}html.lb-blocca,html.lb-blocca body{overflow:hidden}' +
 '@media(min-width:860px){.lb-corpo{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(330px,1fr);gap:16px;align-items:start}.lb-dx{margin-top:0}.lb-sx{position:sticky;top:var(--lb-top)}.lb-pieno .lb-corpo{grid-template-columns:minmax(0,1fr) minmax(370px,440px)}.lb-pieno .lb-testa{padding-right:190px}.lb-pieno .fis .grid{align-items:start}.lb-pieno .fis .grid>:first-child{position:sticky;top:0}}' +
 '@media(max-width:859px) and (min-height:560px){.lb-sx{display:contents}.lb-scena{position:sticky;top:0;z-index:4;box-shadow:0 8px 20px rgba(0,0,0,.45)}}' +
 '@media(max-width:700px){.lb-b,.lb-modi button{min-height:44px;padding:9px 13px}.lb-cont{flex-wrap:wrap}.lb-cont .n{flex-basis:100%}.lb-cont .lb-b{min-width:44px;padding:9px 0}.lb-sf button{min-width:44px;min-height:44px}.lb-cur{grid-template-columns:1fr auto}.lb-cur input[type=range]{grid-column:1/-1;grid-row:2;height:36px}.lb input[type=range]::-webkit-slider-thumb{width:26px;height:26px;margin-top:-10px}.lb input[type=range]::-moz-range-thumb{width:18px;height:18px}.lb-int{min-height:44px}.lb summary{padding:11px 0}.lb-lett{grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:6px}.lb-lett div{padding:6px 8px}.lb-barra{padding:5px 6px}.lb-barra .lb-b{min-height:44px;padding:6px 11px}.lb-pieno{padding:58px 10px 20px!important}.lb-num{width:96px}.lb-campo{flex-wrap:wrap}}' +
 '@media print{.lb-barra,.lb-schermo,.lb-modi{display:none}}';
function stile() { if (D && !D.getElementById('labcss')) { var s = D.createElement('style'); s.id = 'labcss'; s.textContent = CSS; D.head.appendChild(s); } }

/* ---------------------------------------------------------------- comandi */
function pulsante(testo, onclick, o) { o = o || {}; return h('button', { type: 'button', class: 'lb-b' + (o.classe ? ' ' + o.classe : ''), text: testo, onclick: onclick, 'aria-label': o.aria, title: o.titolo, 'aria-pressed': o.premuto === undefined ? undefined : String(!!o.premuto) }); }
/* cursore: o = {nome, min, max, passo, val, unita, log, cifre, dec, numero (campo da scrivere), due (sempre su due righe), testo(v), onch(v)} */
function cursore(o) {
 var id = nuovoId(), v = o.val, N = 1000, log = !!o.log;
 var r = h('input', { type: 'range', id: id }), out = h('output', { for: id }), cam = o.numero ? h('input', { type: 'text', inputmode: 'decimal', class: 'lb-num', autocomplete: 'off', 'aria-label': o.nome + ', scrivi il valore' }) : null;
 if (log) { r.min = 0; r.max = N; r.step = 1; } else { r.min = o.min; r.max = o.max; r.step = o.passo || 'any'; }
 function aPos(x) { return log ? Math.round(N * (Math.log(x) - Math.log(o.min)) / (Math.log(o.max) - Math.log(o.min))) : x; }
 function daPos(p) { if (!log) return +p; var x = Math.exp(Math.log(o.min) + (Math.log(o.max) - Math.log(o.min)) * p / N); return parseFloat(x.toPrecision(o.cifre || 3)); }
 function testo(x) { return o.testo ? o.testo(x) : o.corto !== undefined ? corto(x, o.corto) : o.dec !== undefined ? dec(x, o.dec) : num(x, o.cifre || 3); }
 function mostra(daCampo) {
  r.value = aPos(v); var a = +r.min, b = +r.max; r.style.setProperty('--p', (b > a ? limita((r.value - a) / (b - a), 0, 1) * 100 : 0) + '%'); r.setAttribute('aria-valuetext', testo(v) + (o.unita ? ' ' + o.unita : ''));
  if (cam) { if (!daCampo) cam.value = testo(v); } else out.textContent = testo(v) + (o.unita ? ' ' + o.unita : '');
 }
 r.oninput = function () { v = daPos(r.value); mostra(); if (o.onch) o.onch(v); };
 if (cam) {
  var leggi = function () { var x = leggiNumero(cam.value); if (!isFinite(x)) { mostra(); return; } x = limita(x, o.minVero === undefined ? o.min : o.minVero, o.maxVero === undefined ? o.max : o.maxVero); if (x !== v) { v = x; mostra(); if (o.onch) o.onch(v); } else mostra(); };
  cam.onchange = leggi; cam.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); leggi(); } };
 }
 var el = h('div', { class: 'lb-cur' + (o.due ? ' due' : '') }, [h('label', { for: id, text: o.nome }), r, h('span', { class: 'v' }, cam ? [cam, o.unita ? h('span', { class: 'lb-um', text: o.unita }) : null] : out)]);
 mostra();
 return { el: el, val: function () { return v; }, metti: function (x) { v = x; mostra(); }, limiti: function (a, b) { o.min = a; o.max = b; if (!log) { r.min = a; r.max = b; } mostra(); }, attivo: function (b) { r.disabled = !b; if (cam) cam.disabled = !b; }, fuoco: function () { r.focus(); } };
}
/* menu: o = {nome, opzioni: [[valore, testo] o {gruppo, opzioni}], val, onch} */
function menu(o) {
 var id = nuovoId(), s = h('select', { id: id });
 function voce(p) { var x = h('option', { value: p[0], text: p[1] }); if (String(p[0]) === String(o.val)) x.selected = true; return x; }
 function riempi() { s.innerHTML = ''; o.opzioni.forEach(function (p) { if (p.gruppo) s.appendChild(h('optgroup', { label: p.gruppo }, p.opzioni.map(voce))); else s.appendChild(voce(p)); }); }
 riempi(); s.onchange = function () { o.val = s.value; if (o.onch) o.onch(s.value); };
 return { el: h('div', { class: 'lb-campo' }, [h('label', { for: id, text: o.nome }), s]), val: function () { return s.value; }, metti: function (v) { o.val = v; s.value = v; }, opzioni: function (L, v) { o.opzioni = L; o.val = v; riempi(); }, attivo: function (b) { s.disabled = !b; } };
}
/* pochi valori alternativi, come pulsanti: o = {nome, opzioni: [[valore, testo]], val, onch, riga: pulsanti attaccati e nome solo per i lettori di schermo} */
function scelta(o) {
 var box = h('div'), B = [];
 function mostra() { B.forEach(function (b, i) { var on = String(o.opzioni[i][0]) === String(o.val); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); }
 o.opzioni.forEach(function (p) { var b = pulsante(p[1], function () { o.val = p[0]; mostra(); if (o.onch) o.onch(p[0]); }); B.push(b); box.appendChild(b); });
 mostra();
 return { el: h('fieldset', { class: 'lb-seg' + (o.riga ? ' riga' : '') }, [h('legend', { text: o.nome }), box]), val: function () { return o.val; }, metti: function (v) { o.val = v; mostra(); }, attivo: function (b) { B.forEach(function (x) { x.disabled = !b; }); } };
}
/* contatore: − valore + per numeri piccoli (coefficienti, moltiplicatori). o = {nome, aria (nome per i lettori di schermo, se serve più lungo), val (null = ancora da trovare), min, max, passo, testo(v), onch(v)} */
function contatore(o) {
 var v = o.val, T = o.testo || String, p = o.passo || 1, nome = o.aria || o.nome, out = h('output', { text: '' });
 function mostra() { out.textContent = v === null ? '?' : T(v); a.setAttribute('aria-disabled', String(v !== null && v <= o.min)); b.setAttribute('aria-disabled', String(v !== null && v >= o.max)); }
 function vai(d) { var x = v === null ? o.min : limita(v + d * p, o.min, o.max); if (x === v) return; v = x; mostra(); annuncia(nome + ': ' + T(v)); if (o.onch) o.onch(v); }
 var a = pulsante('−', function () { vai(-1); }, { aria: nome + ', diminuisci' }), b = pulsante('+', function () { vai(1); }, { aria: nome + ', aumenta' }); mostra();
 return { el: h('div', { class: 'lb-cont', role: 'group', 'aria-label': nome }, [h('span', { class: 'n', text: o.nome }), a, out, b]), val: function () { return v; }, metti: function (x) { v = x; mostra(); } };
}
function interruttore(o) {
 var c = h('input', { type: 'checkbox', role: 'switch' }); c.checked = !!o.val; c.onchange = function () { if (o.onch) o.onch(c.checked); };
 return { el: h('label', { class: 'lb-int' }, [c, h('span', { text: o.nome })]), val: function () { return c.checked; }, metti: function (v) { c.checked = !!v; }, attivo: function (b) { c.disabled = !b; } };
}
/* pannello con titolo; o.chiuso = true/false lo rende richiudibile */
function gruppo(titolo, kids, o) {
 o = o || {};
 if (o.chiuso === undefined) return h('section', { class: 'lb-p' }, [titolo ? h('h3', { text: titolo }) : null].concat(kids || []));
 return h('details', { class: 'lb-p', open: !o.chiuso }, [h('summary', { text: titolo })].concat(kids || []));
}
/* valori in evidenza: L = [{id, nome, unita}]; metti(id, testo | null = coperto, stato 'ok'|'rv'|'') */
function letture(L) {
 var el = h('dl', { class: 'lb-lett' }), M = {}, ult = {};
 L.forEach(function (r) { var dt = h('dt', { text: r.nome }), dd = h('dd', { text: '–' }), d = h('div', {}, [dt, dd]); el.appendChild(d); M[r.id] = { d: d, dd: dd, dt: dt, r: r }; });
 return { el: el,
  metti: function (id, t, stato, unita) {
   var m = M[id]; if (!m) return; var u = unita === undefined ? m.r.unita : unita, chiave = t + '|' + stato + '|' + u; if (ult[id] === chiave) return; ult[id] = chiave;
   if (t === null) { m.dd.textContent = '?'; m.dd.setAttribute('aria-label', 'coperto'); m.d.className = 'cop'; return; }
   m.dd.removeAttribute('aria-label'); m.dd.textContent = t; if (u) m.dd.appendChild(h('small', { text: u })); m.d.className = stato || '';
  },
  nome: function (id, n) { if (M[id]) M[id].dt.textContent = n; },
  mostra: function (id, si) { if (M[id]) M[id].d.style.display = si ? '' : 'none'; } };
}

/* ---------------------------------------------------------------- impaginazione */
/* o = {titolo (di solito no: lo mette già la pagina), intro, modi: ['esplora','prevedi','sfida'], modo, onModo(id)} */
var NOMI = { esplora: 'Esplora', prevedi: 'Prevedi', sfida: 'Sfida' };
function banco(el, o) {
 stile(); var B = { modoOra: o.modo || 'esplora' }, bt = {};
 B.sx = h('div', { class: 'lb-sx' }); B.dx = h('div', { class: 'lb-dx' });
 B.el = h('div', { class: 'lb' }, [o.titolo || o.intro ? h('div', { class: 'lb-testa' }, [o.titolo ? h('h2', { text: o.titolo }) : null, o.intro ? h('p', { html: o.intro }) : null]) : null, h('div', { class: 'lb-corpo' }, [B.sx, B.dx])]);
 if (o.modi) {
  var m = h('div', { class: 'lb-modi', role: 'group', 'aria-label': 'Modo di usare il laboratorio' });
  o.modi.forEach(function (id) { bt[id] = h('button', { type: 'button', text: NOMI[id] || id, onclick: function () { B.modo(id); } }); m.appendChild(bt[id]); });
  B.dx.appendChild(m); B.sotto = h('div', { style: 'display:contents' }); B.dx.appendChild(B.sotto);
 }
 B.modo = function (id, muto) { B.modoOra = id; for (var k in bt) { bt[k].classList.toggle('on', k === id); bt[k].setAttribute('aria-pressed', String(k === id)); } if (!muto && o.onModo) o.onModo(id); };
 if (o.modi) B.modo(B.modoOra, true);
 function cima() { if (!B.el.isConnected) { g.removeEventListener('resize', cima); return; } var t = D.querySelector('body>header'), a = t && getComputedStyle(t).position === 'sticky' ? t.getBoundingClientRect().height : 0; B.el.style.setProperty('--lb-top', (B.el.closest('.lb-pieno') ? 8 : a + 8) + 'px'); }
 g.addEventListener('resize', cima); B.cima = cima; g.requestAnimationFrame(cima);
 el.appendChild(B.el); return B;
}

/* ---------------------------------------------------------------- domande e sfide */
function spiegato(t) { return h(/^<ol/.test(t || '') ? 'div' : 'span', { html: t || '' }); }
/* o = {testo, opzioni: [[valore, testo]], giusta, spiega (testo o funzione(scelta)), onEsito(ok, scelta), dopo(ok), altra(): pulsante "Un'altra"} */
function domanda(o) {
 var box = h('div', { class: 'lb-q' }, [h('p', { class: 'dom', html: ricco(o.testo) })]), ops = h('div', { class: 'op', role: 'group', 'aria-label': 'Risposte' }), B = [], es = h('div', { class: 'fbk' });
 o.opzioni.forEach(function (p) {
  var b = h('button', { type: 'button', class: 'lb-op', text: p[1], onclick: function () {
   var ok = p[0] === o.giusta, giusto = o.opzioni.filter(function (q) { return q[0] === o.giusta; })[0];
   B.forEach(function (x, i) { x.disabled = true; if (o.opzioni[i][0] === o.giusta) { x.classList.add('si'); x.textContent = '✓ ' + x.textContent; } });
   if (!ok) { b.classList.add('no'); b.textContent = '✗ ' + p[1]; }
   es.className = 'fbk ' + (ok ? 'si' : 'no');
   es.appendChild(h('b', { class: 'e', text: ok ? '✅ Giusto' : '❌ No: ' + giusto[1] }));
   es.appendChild(spiegato(typeof o.spiega === 'function' ? o.spiega(p[0]) : o.spiega));
   if (o.altra) es.appendChild(h('div', { class: 'lb-riga' }, [pulsante('Un’altra domanda →', o.altra, { classe: 'pri' })]));
   if (o.onEsito) o.onEsito(ok, p[0]); if (o.dopo) o.dopo(ok, p[0]);
  } }); B.push(b); ops.appendChild(b);
 });
 box.appendChild(ops); box.appendChild(es); return box;
}
/* o = {testo, unita, giusta (numero), toll (relativa, 0,02 se manca) o tollAss, spiega, onEsito, dopo, altra} */
function domandaNumero(o) {
 var id = nuovoId(), c = h('input', { type: 'text', inputmode: 'decimal', id: id, class: 'lb-num', autocomplete: 'off' }), es = h('div', { class: 'fbk' }), fatto = false;
 var bt = pulsante('Verifica', prova, { classe: 'pri' }), box = h('div', { class: 'lb-q' }, [h('p', { class: 'dom', html: ricco(o.testo) }), h('div', { class: 'lb-riga' }, [h('label', { for: id, text: o.etichetta || 'La tua risposta' }), c, o.unita ? h('span', { class: 'lb-um', text: o.unita }) : null, bt]), es]);
 c.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); prova(); } };
 function prova() {
  if (fatto) return; var x = leggiNumero(c.value); es.innerHTML = '';
  if (!isFinite(x)) { es.className = 'fbk no'; es.appendChild(h('b', { class: 'e', text: 'Scrivi un numero, per esempio 0,025 o 2,5·10^-2' })); return; }
  var t = o.tollAss !== undefined ? o.tollAss : Math.abs(o.giusta) * (o.toll || 0.02), ok = Math.abs(x - o.giusta) <= t * (1 + 1e-9);
  fatto = true; c.disabled = bt.disabled = true; es.className = 'fbk ' + (ok ? 'si' : 'no');
  es.appendChild(h('b', { class: 'e', text: ok ? '✅ Giusto' : '❌ Il valore è ' + (o.scrivi ? o.scrivi(o.giusta) : !o.unita && o.giusta % 1 === 0 && Math.abs(o.giusta) < 1e4 ? num(o.giusta).replace(/,0+$/, '') : num(o.giusta)) + (o.unita ? ' ' + o.unita : '') })); es.appendChild(spiegato(o.spiega));
  if (o.altra) es.appendChild(h('div', { class: 'lb-riga' }, [pulsante('Un’altra domanda →', o.altra, { classe: 'pri' })]));
  if (o.onEsito) o.onEsito(ok, x); if (o.dopo) o.dopo(ok, x);
 }
 return box;
}
/* sfide: o.elenco = [{nome, testo, prepara(), verifica() → {ok, testo}, aiuto, mostra(), spiega}]; onEsito(i, ok) */
function sfide(o) {
 var box = h('div', { class: 'lb-q' }), riga = h('div', { class: 'lb-sf', role: 'group', 'aria-label': 'Sfide' }), corpo = h('div'), stato = {}, i = 0;
 box.appendChild(riga); box.appendChild(corpo);
 function barra() { riga.innerHTML = ''; o.elenco.forEach(function (s, j) { riga.appendChild(h('button', { type: 'button', class: (j === i ? 'on ' : '') + (stato[j] ? 'ok' : ''), text: (stato[j] ? '✓ ' : '') + (j + 1), 'aria-label': 'Sfida ' + (j + 1) + ': ' + s.nome + (stato[j] ? ' (riuscita)' : ''), 'aria-pressed': String(j === i), onclick: function () { apri(j); } })); }); }
 function apri(j) {
  i = j; barra(); var s = o.elenco[j], es = h('div', { class: 'fbk' }), aiutato = false; corpo.innerHTML = '';
  if (s.prepara) s.prepara();
  corpo.appendChild(h('p', { class: 'dom', html: esc(s.nome) + '<br><span style="font-weight:400">' + s.testo + '</span>' }));
  corpo.appendChild(h('div', { class: 'lb-riga' }, [
   pulsante('Controlla', function () {
    var r = s.verifica(); es.innerHTML = ''; es.className = 'fbk ' + (r.ok ? 'si' : 'no');
    es.appendChild(h('b', { class: 'e', text: r.ok ? '✅ Obiettivo raggiunto' : 'Non ancora' })); es.appendChild(h('span', { html: (r.testo || '') + (r.ok && s.spiega ? ' ' + s.spiega : '') }));
    if (r.ok) { if (!aiutato) stato[j] = true; barra(); if (o.onEsito) o.onEsito(j, true); if (j + 1 < o.elenco.length) es.appendChild(h('div', { class: 'lb-riga' }, [pulsante('Prossima sfida →', function () { apri(j + 1); }, { classe: 'pri' })])); }
   }, { classe: 'pri' }),
   s.aiuto ? pulsante('Suggerimento', function () { es.innerHTML = ''; es.className = 'fbk'; es.appendChild(h('span', { html: s.aiuto })); }) : null,
   pulsante('Ricomincia', function () { apri(j); }),
   s.mostra ? pulsante('Mostrami come', function () { aiutato = true; s.mostra(); es.innerHTML = ''; es.className = 'fbk'; es.appendChild(h('span', { html: s.spiega || '' })); if (o.onEsito) o.onEsito(j, false); }) : null]));
  corpo.appendChild(es);
 }
 return { el: box, apri: apri, ora: function () { return i; } };
}

/* passi del metodo in un elenco numerato: scrive in el le righe (testo semplice, con x^(1/n) e simili già leggibili) */
function ricco(t) { return esc(t).replace(/\^\(([^)]+)\)/g, '<sup>$1</sup>').replace(/&lt;(\/?)b&gt;/g, '<$1b>'); } // testo semplice, più ^(…) e <b>…</b>
function ricche(t) { return Array.isArray(t) ? '<ol class="lb-passi">' + t.map(function (r) { return '<li>' + ricco(r) + '</li>'; }).join('') + '</ol>' : ricco(t || ''); } // un elenco di righe diventa un elenco numerato
function passi(el, righe) { el.innerHTML = ricche(righe); }
/* I tre modi, uguali in ogni laboratorio: da passare a banco come onModo. o = {
 *  prepara(modo) riporta tutto allo stato normale, esplora() apre l'esperimento libero, sfide: elenco per Lab.sfide, esito(ok, sotto),
 *  domanda(rnd) → {testo, spiega (testo semplice con <b>…</b>, oppure elenco di righe: esce numerato), sotto (id dello strumento nascosto a cui va l'esito), opzioni + giusta | numero + toll o tollAss + unita + etichetta},
 *  copri(q) prepara la figura e copre i valori, scopri(q, ok) li fa vedere dopo la risposta } */
function guida(B, o) {
 function nuova() {
  var q = o.domanda(Math.random), p; B.sotto.innerHTML = ''; o.copri(q);
  p = { testo: q.testo, spiega: ricche(q.spiega), altra: nuova, onEsito: function (ok) { o.esito(ok, q.sotto); }, dopo: function (ok) { o.scopri(q, ok); } };
  if (q.numero !== undefined) { p.giusta = q.numero; ['toll', 'tollAss', 'unita', 'etichetta', 'scrivi'].forEach(function (k) { p[k] = q[k]; }); B.sotto.appendChild(domandaNumero(p)); } else { p.opzioni = q.opzioni; p.giusta = q.giusta; B.sotto.appendChild(domanda(p)); }
 }
 return function (m) {
  B.sotto.innerHTML = ''; if (o.prepara) o.prepara(m);
  if (m === 'prevedi') nuova(); else if (m === 'sfida') { var s = sfide({ elenco: o.sfide, onEsito: function (i, ok) { if (ok) o.esito(true); } }); B.sotto.appendChild(s.el); s.apri(0); } else o.esplora();
 };
}

/* ---------------------------------------------------------------- scena */
/* o = {nome (che cos'è), larga: [W, H], stretta: [W, H] per il telefono, soglia: 560, disegna(S), passo(dt, S), descrivi(S) → testo,
 *      maniglie(S) → [{id, nome, x, y, r | dentro(px, py), cursore, muovi(x, y, dx, dy), passo(dirx, diry, grande), valore() → testo}],
 *      trascina(dx, dy), frecce(dx, dy, grande), zoom(f), iniziale(), animata: true, daCapo(), riserva: px liberi da lasciare sotto, quota: parte dello schermo occupata sul telefono (0,44),
 *      altrove: 'come si fa senza mouse' quello che sulla figura si fa con un clic} */
function scena(o) {
 stile();
 var cv = h('canvas', { class: 'lb-cv' }), barra = h('div', { class: 'lb-barra' }), el = h('div', { class: 'lb-scena' }, [cv, barra]), x = cv.getContext('2d');
 var S = { el: el, canvas: cv, barra: barra, x: x, W: o.larga[0], H: o.larga[1], k: 1, ox: 0, oy: 0, stretta: false, viva: false, velocita: 1, scelta: null, sopra: null, t: 0, COL: COL, fermata: false };
 var dpr = 1, richiesta = 0, prec = 0, visibile = true, presa = null, tasti = !!(o.maniglie || o.frecce || o.trascina), bPlay = null, bV = null, bDa = null, ultimaDescr = 0, tDescr = null;
 var TASTI = o.tasti || (o.maniglie ? 'P sceglie che cosa muovere, frecce per muoverlo (Maiusc = passo grande), Esc per lasciarlo' : 'frecce per girare la figura') + (o.zoom ? ', + e − ingrandiscono, 0 rimette com’era' : '') + (o.animata ? ', spazio avvia o ferma' : ''), conTasti = null;
 /* i tasti si dichiarano solo quando sulla figura c'è qualcosa da muovere: se no è una figura e basta, e ci si arriva coi comandi accanto */
 function tastiera(si) {
  if (si === conTasti || !si && D.activeElement === cv) return; conTasti = si;
  if (si) { cv.tabIndex = 0; cv.setAttribute('role', 'application'); cv.setAttribute('data-tasti', TASTI); if (o.altrove) cv.setAttribute('data-altrove', o.altrove); else cv.removeAttribute('data-altrove'); }
  else { cv.removeAttribute('tabindex'); cv.removeAttribute('data-tasti'); cv.setAttribute('role', 'img'); if (o.altrove || tasti) cv.setAttribute('data-altrove', o.altrove || 'adesso sulla figura non c’è niente da muovere, si usano i comandi accanto'); }
 }
 tastiera(tasti); cv.setAttribute('aria-label', o.nome || 'Figura del laboratorio');

 function altezzaMax(w) {
  var pieno = !!el.closest('.lb-pieno'), H = g.innerHeight || 700;
  if (g.innerWidth < 860) return H >= 560 ? Math.max(230, H * (pieno ? 0.5 : o.quota || 0.44)) : 1e4;
  var cont = el.closest('.lb-pieno'), top = cont ? Math.min(230, el.getBoundingClientRect().top - cont.getBoundingClientRect().top + cont.scrollTop) : parseFloat(getComputedStyle(el).getPropertyValue('--lb-top')) || 8; return Math.max(300, H - top - 50 - (o.riserva === undefined ? 92 : o.riserva));
 }
 function misura() {
  var w = el.clientWidth; if (!w) return false;
  var st = !!o.stretta && w < (o.soglia || 560), d = st ? o.stretta : o.larga, alt = Math.round(Math.min(w * d[1] / d[0], altezzaMax(w))), k = Math.min(w / d[0], alt / d[1]);
  dpr = Math.min(g.devicePixelRatio || 1, 3); S.stretta = st; S.k = k; S.W = d[0]; S.H = d[1]; S.ox = (w - d[0] * k) / 2; S.oy = (alt - d[1] * k) / 2; S.x0 = -S.ox / k; S.x1 = d[0] + S.ox / k; S.y0 = -S.oy / k; S.y1 = d[1] + S.oy / k;
  var car = parseFloat(getComputedStyle(D.documentElement).fontSize) / 16; S.car = limita(car || 1, 1, 1.35);
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(alt * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(alt * dpr); cv.style.height = alt + 'px'; }
  return true;
 }
 function dipingi() {
  if (!S.pronta && !(S.pronta = misura())) return;
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.setTransform(dpr * S.k, 0, 0, dpr * S.k, dpr * S.ox, dpr * S.oy); x.lineCap = 'round'; x.lineJoin = 'round';
  o.disegna(S); maniglieDisegna();
 }
 function tic(t) {
  richiesta = 0; if (!cv.isConnected) { smonta(); return; }
  var dt = prec ? Math.min(0.05, (t - prec) / 1000) : 0.016; prec = t;
  if (S.viva && visibile && !D.hidden) { S.t += dt * S.velocita; if (o.passo) o.passo(dt * S.velocita, S); }
  dipingi(); if (S.viva && visibile && !D.hidden) chiedi(); else prec = 0;
 }
 function chiedi() { if (!richiesta) richiesta = g.requestAnimationFrame(tic); }
 function ridisegna() { chiedi(); if (!S.viva) descriviFra(); }
 function descriviFra() { clearTimeout(tDescr); tDescr = setTimeout(descrivi, 500); }
 function descrivi() { if (!cv.isConnected) return; var t = o.descrivi ? o.descrivi(S) : ''; if (t && t !== ultimaDescr) { ultimaDescr = t; cv.setAttribute('aria-label', (o.nome ? o.nome + '. ' : '') + t); } }
 function manici() { return o.maniglie ? o.maniglie(S).filter(Boolean) : []; }
 function trova(p, tocco) {
  var M = manici(), best = null, bd = 1e9;
  M.forEach(function (m) { var d = m.dentro && m.dentro(p[0], p[1]) ? 0 : Math.hypot(p[0] - m.x, p[1] - m.y), lim = Math.max(m.r || 14, (tocco ? 26 : 16) / S.k); if ((d === 0 || d <= lim) && d < bd) { bd = d; best = m; } });
  return best;
 }
 function pos(e) { var r = cv.getBoundingClientRect(), sc = r.width / (cv.width / dpr); return [((e.clientX - r.left) / sc - S.ox) / S.k, ((e.clientY - r.top) / sc - S.oy) / S.k]; }
 function maniglieDisegna() {
  if (!o.maniglie) return; var M = manici(), fuoco = D.activeElement === cv; tastiera(!!(M.length || o.frecce || o.trascina));
  M.forEach(function (m) {
   var on = m.id === S.scelta && fuoco, su = m.id === S.sopra || (presa && presa.m && presa.m.id === m.id);
   if (m.muto && !on && !su) return;
   var r = m.segno === undefined ? 11 : m.segno; if (r) S.presa(m.x, m.y, m.verso || 'xy', r, su || on);
   if (on) { x.save(); x.strokeStyle = COL.s; x.lineWidth = 2; x.setLineDash([5, 4]); x.beginPath(); x.arc(m.x, m.y, (r || 11) + 7, 0, 7); x.stroke(); x.restore(); S.scrivi(m.nome + (m.valore ? ': ' + m.valore() : ''), limita(m.x, S.x0 + 90, S.x1 - 90), m.y - (r || 11) - 16 < S.y0 + 14 ? m.y + (r || 11) + 24 : m.y - (r || 11) - 14, { a: 'center', d: 13, p: 600, f: 'rgba(8,12,28,.92)', c: COL.s }); }
  });
 }
 function dillo(m) { clearTimeout(S.tVal); S.tVal = setTimeout(function () { if (m.valore) annuncia(m.nome + ': ' + m.valore()); }, 350); }

 cv.addEventListener('pointerdown', function (e) {
  if (e.button) return; var p = pos(e), m = trova(p, e.pointerType !== 'mouse');
  if (m) { presa = { m: m, p: p }; S.scelta = m.id; if (m.inizio) m.inizio(p[0], p[1]); } else if (o.trascina) { presa = { p: p }; S.scelta = null; } else { S.scelta = null; if (o.clic) o.clic(p[0], p[1], S); ridisegna(); return; }
  try { cv.setPointerCapture(e.pointerId); } catch (er) { /* dito già alzato */ }
  cv.focus({ preventScroll: true }); cv.style.cursor = 'grabbing'; e.preventDefault(); ridisegna();
 });
 cv.addEventListener('pointermove', function (e) {
  var p = pos(e);
  if (!presa) { var m = trova(p), id = m ? m.id : null; cv.style.cursor = m ? m.cursore || 'grab' : o.trascina ? 'grab' : o.clic ? 'default' : ''; if (id !== S.sopra) { S.sopra = id; ridisegna(); } if (o.sorvola) { o.sorvola(p[0], p[1], S); } return; }
  var dx = p[0] - presa.p[0], dy = p[1] - presa.p[1]; presa.p = p;
  if (presa.m) presa.m.muovi(p[0], p[1], dx, dy); else o.trascina(dx, dy, S);
  ridisegna();
 });
 function lascia(e) { if (!presa) return; var m = presa.m; presa = null; cv.style.cursor = ''; if (m && m.fine) m.fine(); if (m) dillo(m); ridisegna(); }
 cv.addEventListener('pointerup', lascia); cv.addEventListener('pointercancel', lascia);
 cv.addEventListener('pointerleave', function () { if (S.sopra) { S.sopra = null; ridisegna(); } if (o.sorvola) o.sorvola(null, null, S); });
 // col dito: se si parte da una maniglia si trascina quella, altrimenti scorre la pagina
 cv.addEventListener('touchstart', function (e) { var t = e.touches[0]; if (t && (o.trascina || trova(pos(t), true))) e.preventDefault(); }, { passive: false });
 if (o.zoom) cv.addEventListener('wheel', function (e) { if (D.activeElement !== cv && !el.closest('.lb-pieno')) return; e.preventDefault(); o.zoom(Math.exp(-e.deltaY * 0.0015)); ridisegna(); }, { passive: false });
 cv.addEventListener('focus', ridisegna); cv.addEventListener('blur', ridisegna);
 cv.addEventListener('keydown', function (e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  var M = manici(), i = -1, dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], fatto = true;
  M.forEach(function (m, j) { if (m.id === S.scelta) i = j; });
  if (dir) { if (i < 0 && M.length && !o.frecce) { S.scelta = M[0].id; i = 0; } if (i >= 0) { M[i].passo(dir[0], dir[1], e.shiftKey); dillo(manici()[i] || M[i]); } else if (o.frecce) o.frecce(dir[0], dir[1], e.shiftKey, S); else fatto = false; }
  else if ((e.key === 'p' || e.key === 'P') && M.length) { S.scelta = M[(i + 1) % M.length].id; dillo(M[(i + 1) % M.length]); }
  else if (e.key === 'Escape' && S.scelta) S.scelta = null;
  else if (e.key === ' ' && o.animata) { if (S.viva) S.ferma(); else S.avvia(); }
  else if ((e.key === '+' || e.key === '=') && o.zoom) o.zoom(1.15); else if ((e.key === '-' || e.key === '−') && o.zoom) o.zoom(1 / 1.15);
  else if (e.key === '0' && o.iniziale) o.iniziale(); else fatto = false;
  if (fatto) { e.preventDefault(); e.stopPropagation(); ridisegna(); }
 });

 /* ----- disegno: tutto in unità della scena, testo mai sotto 12 px veri */
 S.dim = function (d) { return Math.max((d || 14) * S.car, 12 / S.k); };
 function fonte(d, p) { return (p || 400) + ' ' + d + 'px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'; }
 S.largo = function (t, a) { a = a || {}; var d = S.dim(a.d), w = 0; pezzi(t).forEach(function (q) { x.font = fonte(q.l ? d * 0.72 : d, a.p); w += x.measureText(q.t).width; }); return w; };
 /* a = {d: grandezza, p: peso, c: colore, a: 'left'|'center'|'right', b: 'middle' per centrarlo in altezza, f: fondo, o: contorno (per leggerlo su qualunque colore), alfa} */
 S.scrivi = function (t, px, py, a) {
  a = a || {}; var d = S.dim(a.d), w = S.largo(t, a), X = a.a === 'center' ? px - w / 2 : a.a === 'right' ? px - w : px, Y = a.b === 'middle' ? py + d * 0.35 : py;
  x.save(); if (a.alfa !== undefined) x.globalAlpha *= a.alfa;
  if (a.f) { x.fillStyle = a.f; S.tondo(X - 6, Y - d * 0.95, w + 12, d * 1.35, 5); x.fill(); if (a.bordo) { x.strokeStyle = a.bordo; x.lineWidth = 1; x.stroke(); } }
  x.fillStyle = a.c || COL.tx; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  if (a.o) { x.strokeStyle = a.o; x.lineWidth = d * 0.26; x.lineJoin = 'round'; }
  pezzi(t).forEach(function (q) { var y = Y + (q.l < 0 ? d * 0.22 : q.l > 0 ? -d * 0.38 : 0); x.font = fonte(q.l ? d * 0.72 : d, a.p); if (a.o) x.strokeText(q.t, X, y); x.fillText(q.t, X, y); X += x.measureText(q.t).width; });
  x.restore(); return w;
 };
 /* testo che va a capo da solo entro la larghezza w (una riga ogni d·1,3); restituisce quante righe ha scritto */
 S.paragrafo = function (t, px, py, w, a) {
  var R = [], r = ''; String(t).split(' ').forEach(function (p) { var q = r ? r + ' ' + p : p; if (r && S.largo(q, a) > w) { R.push(r); r = p; } else r = q; }); if (r) R.push(r);
  R.forEach(function (q, i) { S.scrivi(q, px, py + i * S.dim((a || {}).d) * 1.3, a); }); return R.length;
 };
 S.tondo = function (a, b, w, hh, r) { r = Math.min(r, Math.abs(w) / 2, Math.abs(hh) / 2); x.beginPath(); x.moveTo(a + r, b); x.lineTo(a + w - r, b); x.arcTo(a + w, b, a + w, b + r, r); x.lineTo(a + w, b + hh - r); x.arcTo(a + w, b + hh, a + w - r, b + hh, r); x.lineTo(a + r, b + hh); x.arcTo(a, b + hh, a, b + hh - r, r); x.lineTo(a, b + r); x.arcTo(a, b, a + r, b, r); x.closePath(); };
 S.riga = function (a, b, c, d, col, sp, tr) { x.save(); x.strokeStyle = col || COL.tx; x.lineWidth = sp || 1.5; if (tr) x.setLineDash(tr); x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); x.restore(); };
 S.freccia = function (a, b, c, d, col, sp, o2) {
  o2 = o2 || {}; var L = Math.hypot(c - a, d - b); if (L < 0.5) return; sp = sp || 2.5; var an = Math.atan2(d - b, c - a), pt = Math.min(o2.punta || 6 + sp * 2.2, L * 0.6), fx = c - Math.cos(an) * pt * 0.8, fy = d - Math.sin(an) * pt * 0.8;
  x.save(); x.strokeStyle = x.fillStyle = col || COL.s; x.lineWidth = sp; if (o2.tratto) x.setLineDash(o2.tratto); x.beginPath(); x.moveTo(a, b); x.lineTo(fx, fy); x.stroke(); x.setLineDash([]);
  x.beginPath(); x.moveTo(c, d); x.lineTo(c - pt * Math.cos(an - 0.45), d - pt * Math.sin(an - 0.45)); x.lineTo(c - pt * Math.cos(an + 0.45), d - pt * Math.sin(an + 0.45)); x.closePath(); x.fill(); x.restore();
 };
 /* pomello che dice "qui si trascina": verso 'x', 'y' o 'xy' */
 S.presa = function (a, b, verso, r, acceso) {
  x.save(); x.fillStyle = acceso ? COL.s : 'rgba(255,210,74,.92)'; x.strokeStyle = '#1a1400'; x.lineWidth = 1.5; x.shadowColor = 'rgba(255,210,74,.6)'; x.shadowBlur = acceso ? 16 * S.k : 6; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.shadowBlur = 0; x.stroke();
  x.strokeStyle = '#1a1400'; x.lineWidth = 1.8; var q = r * 0.55, z = r * 0.3; x.beginPath();
  if (verso !== 'y') { x.moveTo(a - q, b); x.lineTo(a + q, b); x.moveTo(a - q + z, b - z); x.lineTo(a - q, b); x.lineTo(a - q + z, b + z); x.moveTo(a + q - z, b - z); x.lineTo(a + q, b); x.lineTo(a + q - z, b + z); }
  if (verso !== 'x') { x.moveTo(a, b - q); x.lineTo(a, b + q); x.moveTo(a - z, b - q + z); x.lineTo(a, b - q); x.lineTo(a + z, b - q + z); x.moveTo(a - z, b + q - z); x.lineTo(a, b + q); x.lineTo(a + z, b + q - z); }
  x.stroke(); x.restore();
 };
 S.fondo = function () { var gr = x.createLinearGradient(0, S.y0, 0, S.y1); gr.addColorStop(0, '#141d3d'); gr.addColorStop(1, '#0a0f20'); x.fillStyle = gr; x.fillRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0); };

 /* ----- comandi della scena */
 function segnaPlay() { if (!bPlay) return; bPlay.textContent = S.viva ? '⏸ Ferma' : '▶ ' + (S.partita ? 'Riprendi' : 'Avvia'); bPlay.classList.toggle('pri', !S.viva); }
 S.avvia = function () { if (S.bloccata) return; S.fermata = false; S.partita = true; if (S.viva) return; S.viva = true; prec = 0; segnaPlay(); chiedi(); };
 S.ferma = function (mano) { S.viva = false; if (mano !== false) S.fermata = true; segnaPlay(); ridisegna(); };
 /* da chiamare quando l'utente usa un comando: l'animazione parte da sola solo così (mai all'apertura, mai se l'ha fermata lui) */
 S.tocca = function () { if (o.animata && !S.viva && !S.fermata && !quieto()) S.avvia(); else ridisegna(); };
 S.ridisegna = ridisegna; S.dipingi = dipingi; S.descrivi = descrivi; S.pos = pos;
 if (o.animata) {
  bPlay = pulsante('▶ Avvia', function () { if (S.viva) S.ferma(); else S.avvia(); }, { classe: 'pri' }); barra.appendChild(bPlay);
  var vel = [[0.25, '¼×'], [1, '1×'], [3, '3×']]; bV = pulsante('1×', function () { var i = vel.map(function (v) { return v[0]; }).indexOf(S.velocita); i = (i + 1) % 3; S.velocita = vel[i][0]; bV.textContent = vel[i][1]; bV.setAttribute('aria-label', 'Velocità ' + vel[i][1] + ', premi per cambiare'); }, { aria: 'Velocità 1×, premi per cambiare', titolo: 'Velocità' }); barra.appendChild(bV);
 }
 if (o.daCapo) { bDa = pulsante('↺ Da capo', function () { o.daCapo(S); ridisegna(); }); barra.appendChild(bDa); }
 /* laboratori dove solo alcuni esperimenti si muovono: S.animabile(false) toglie ▶, velocità e «da capo» finché non serve */
 S.animabile = function (si) { S.bloccata = !si; [bPlay, bV, bDa].forEach(function (b) { if (b) b.hidden = !si; }); if (!si && S.viva) S.ferma(false); };
 /* movimento breve dopo un comando (una coppia che scivola, una barra che cresce): fa(f) con f da 0 a 1 in ms millisecondi, anche quando ▶ non c'è. Una nuova ferma quella in corso, S.scivola() la ferma e basta (da chiamare quando si cambia esperimento); con le animazioni ridotte si va subito alla fine */
 var scivolo = null;
 S.scivola = function (ms, fa, fine) {
  if (scivolo) scivolo.via = true; scivolo = null; if (!fa) return; if (quieto() || !cv.isConnected) { fa(1); ridisegna(); if (fine) fine(); return; }
  var io = scivolo = { t0: 0 }; g.requestAnimationFrame(function giro(t) { if (io.via || !cv.isConnected) return; io.t0 = io.t0 || t; var f = limita((t - io.t0) / ms, 0, 1); fa(f * f * (3 - 2 * f)); ridisegna(); if (f < 1) g.requestAnimationFrame(giro); else { scivolo = null; if (fine) fine(); } });
 };
 S.spazio = h('span', { class: 'sp' }); barra.appendChild(S.spazio);
 barra.appendChild(pulsante('📷', function () { salva(); }, { aria: 'Salva la figura come immagine', titolo: 'Salva la figura come immagine' }));
 function salva() {
  var c = D.createElement('canvas'); c.width = cv.width; c.height = cv.height; var y = c.getContext('2d'); y.fillStyle = COL.fondo; y.fillRect(0, 0, c.width, c.height); y.drawImage(cv, 0, 0);
  c.toBlob(function (b) { if (!b) return; var a = h('a', { href: URL.createObjectURL(b), download: (o.file || 'laboratorio') + '.png' }); D.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); });
 }

 var RO = g.ResizeObserver ? new ResizeObserver(function () { if (!cv.isConnected) return; if (misura()) { S.pronta = true; if (o.misurata) o.misurata(S); chiedi(); } }) : null, IO = g.IntersectionObserver ? new IntersectionObserver(function (E) { visibile = E[E.length - 1].isIntersecting; if (visibile && S.viva) chiedi(); }) : null;
 if (RO) RO.observe(el); if (IO) IO.observe(cv);
 function rifai() { if (!cv.isConnected) return smonta(); S.pronta = false; chiedi(); }
 g.addEventListener('resize', rifai); D.addEventListener('visibilitychange', rifai);
 function smonta() { g.removeEventListener('resize', rifai); D.removeEventListener('visibilitychange', rifai); if (RO) RO.disconnect(); if (IO) IO.disconnect(); if (o.smontata) o.smontata(); }
 if (!RO) g.requestAnimationFrame(rifai);
 return S;
}

/* ---------------------------------------------------------------- schermo intero per ogni laboratorio */
var aperto = null;
function pieno(el, bt, si) {
 if (si === !!aperto) return;
 if (si) {
  aperto = { el: el, bt: bt, y: g.scrollY }; el.classList.add('lb-pieno'); D.documentElement.classList.add('lb-blocca'); bt.parentNode.classList.add('att'); scrittaPieno(bt, true); el.scrollTop = 0;
  var R = D.documentElement; if (R.requestFullscreen) { var q = R.requestFullscreen(); if (q && q.catch) q.catch(function () { /* il riquadro resta comunque a tutta pagina */ }); }
 } else {
  var a = aperto; aperto = null; a.el.classList.remove('lb-pieno'); D.documentElement.classList.remove('lb-blocca'); if (a.bt.parentNode) a.bt.parentNode.classList.remove('att'); scrittaPieno(a.bt, false);
  if (D.fullscreenElement && D.exitFullscreen) D.exitFullscreen(); g.scrollTo(0, a.y);
 }
 g.dispatchEvent(new Event('resize')); setTimeout(function () { g.dispatchEvent(new Event('resize')); }, 200);
}
/* sul telefono resta solo il simbolo (.si-testo è nascosto dal sito), il nome lo legge comunque chi usa un lettore di schermo */
function scrittaPieno(b, si) { b.innerHTML = '<span aria-hidden="true">' + (si ? '✕' : '⛶') + '</span> <span class="' + (si ? '' : 'si-testo') + '">' + (si ? 'Esci da schermo intero' : 'Schermo intero') + '</span>'; b.setAttribute('aria-label', si ? 'Esci da schermo intero' : 'Schermo intero'); }
function decora() {
 var L = D.querySelectorAll('[id^="atlas"]');
 Array.prototype.forEach.call(L, function (el) {
  if (!/^atlas\d+$/.test(el.id) || el.getAttribute('data-lb')) return; el.setAttribute('data-lb', '1'); stile();
  var b = pulsante('', function () { pieno(el, b, !aperto); }, { titolo: 'Apre il laboratorio a tutto schermo (Esc per uscire)' }), q = h('div', { class: 'lb-schermo' }, [b]), riga = D.querySelector('.si-lab .si-pp'); scrittaPieno(b, false);
  if (riga && !riga.querySelector('.lb-schermo')) riga.appendChild(q); else el.parentNode.insertBefore(q, el);   // accanto a "Precedente" e "Successivo" quando ci sono
 });
 if (aperto && !aperto.el.isConnected) { var bt = aperto.bt; aperto = null; D.documentElement.classList.remove('lb-blocca'); if (D.fullscreenElement && D.exitFullscreen) D.exitFullscreen(); scrittaPieno(bt, false); }
}
if (D && g.MutationObserver) {
 D.addEventListener('DOMContentLoaded', function () { var m = D.getElementById('main') || D.body; new MutationObserver(decora).observe(m, { childList: true }); decora(); });
 D.addEventListener('fullscreenchange', function () { if (!D.fullscreenElement && aperto) pieno(aperto.el, aperto.bt, false); });
 D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && aperto && !D.fullscreenElement && !e.defaultPrevented) pieno(aperto.el, aperto.bt, false); });
}

g.Lab = { COL: COL, SERIE: SERIE, TRATTI: TRATTI, h: h, esc: esc, stile: stile, nuovoId: nuovoId, annuncia: annuncia, quieto: quieto, num: num, dec: dec, corto: corto, conSegno: conSegno, parentesi: parentesi, rimescola: rimescola, leggiNumero: leggiNumero, limita: limita, mescola: mescola, passoComodo: passoComodo, pezzi: pezzi,
 pulsante: pulsante, cursore: cursore, menu: menu, scelta: scelta, contatore: contatore, interruttore: interruttore, gruppo: gruppo, letture: letture, banco: banco, domanda: domanda, domandaNumero: domandaNumero, sfide: sfide, guida: guida, passi: passi, scena: scena,
 _core: { num: num, dec: dec, leggiNumero: leggiNumero, passoComodo: passoComodo, pezzi: pezzi, limita: limita, esponente: esponente } };
if (typeof module !== 'undefined') module.exports = g.Lab;
})(typeof window !== 'undefined' ? window : globalThis);
