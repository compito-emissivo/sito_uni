/* Compito con correzione · motore comune ai blocchi 4 e 5 di Chimica (lo usano AtlasB4 e AtlasB5).
 * Ogni problema è descritto da {id, voce, u, titolo, calc()}: calc() CALCOLA dai dati del testo i risultati
 * ({r:[risposte], passi:[righe della soluzione]}). Risposte numeriche {k, lab, u, v, tol} (tol relativa, default 1 %)
 * oppure a scelta {k, lab, scelte:[...], v:indice}. Il testo completo viene dalla voce del blocco (SITO, testi[voce]).
 * Lo studente scrive il numero (virgola o punto, anche 3,6e4 o 3,6·10^4), preme Verifica; "Mostra soluzione" svela i passi.
 * Funzioni pure in _core (parseNum, verifica, fmt) testate in tests/compito_b4_test.js. */
(function (g) {
'use strict';
function parseNum(s) {
 if (typeof s === 'number') return s;
 s = String(s || '').trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/[×x*·]10\^?\(?([+-]?\d+)\)?$/i, 'e$1').replace(/[×x*·]10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/, function (m, e) { return 'e' + sup(e); });
 if (/^[+-]?\d{1,3}(\.\d{3})+,\d+$/.test(s)) s = s.replace(/\./g, ''); // 1.234,5 → 1234,5
 s = s.replace(',', '.');
 if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return NaN;
 return parseFloat(s);
}
function sup(e) { var m = '⁰¹²³⁴⁵⁶⁷⁸⁹', o = ''; for (var i = 0; i < e.length; i++) { var c = e.charAt(i); o += c === '⁻' ? '-' : c === '⁺' ? '+' : m.indexOf(c); } return o; }
function verifica(x, v, tol) {
 if (typeof x !== 'number' || isNaN(x)) return false;
 tol = tol === undefined ? 0.01 : tol;
 if (v === 0) return Math.abs(x) <= tol;
 return Math.abs(x - v) / Math.abs(v) <= tol + 1e-12;
}
/* numero all'italiana con n cifre significative (default 4); notazione scientifica fuori da [1e-3, 1e6) */
function fmt(x, n) {
 n = n || 4; if (!isFinite(x)) return String(x); if (x === 0) return '0';
 var a = Math.abs(x), s;
 if (a >= 1e6 || a < 1e-3) { var e = Math.floor(Math.log10(a)), m = x / Math.pow(10, e); s = m.toFixed(n - 1); if (Math.abs(parseFloat(s)) >= 10) { e++; s = (x / Math.pow(10, e)).toFixed(n - 1); } return s.replace('.', ',').replace('-', '−') + '·10' + supStr(e); }
 var dec = Math.max(0, n - 1 - Math.floor(Math.log10(a)));
 s = x.toFixed(dec); return s.replace('.', ',').replace('-', '−');
}
function supStr(e) { var m = '⁰¹²³⁴⁵⁶⁷⁸⁹'; return String(e).split('').map(function (c) { return c === '-' ? '⁻' : m.charAt(+c); }).join(''); }

function h(tag, a, kids) {
 var e = document.createElement(tag); a = a || {};
 Object.keys(a).forEach(function (k) { if (k === 'text') e.textContent = a[k]; else if (k === 'html') e.innerHTML = a[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), a[k]); else e.setAttribute(k, a[k]); });
 (kids || []).forEach(function (c) { if (c) e.appendChild(c); }); return e;
}
var CSS = '.cp{color:var(--tx)}.cp .pan{background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:12px;margin-bottom:12px}' +
 '.cp h3{color:var(--hd);margin:0 0 6px}.cp .nt{color:var(--mu);font-size:13px}.cp .eb{border:1px solid var(--bd);background:#222b4d;color:var(--tx);border-radius:8px;padding:6px 10px;cursor:pointer;margin:3px 4px 3px 0;font:inherit;font-size:14px}' +
 '.cp .eb.on{background:var(--ac);border-color:var(--ac);color:#fff}.cp .eb.pr{border-color:var(--hd)}.cp .tx{background:#0f1730;border:1px solid var(--bd);border-radius:8px;padding:8px 10px;margin:6px 0;font-size:15px}' +
 '.cp .rq{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:6px 0;border-top:1px solid var(--bd)}.cp .rq .l{flex:1;min-width:200px}.cp input{width:130px}' +
 '.cp .ok{color:var(--ok);font-weight:600}.cp .no{color:var(--rv);font-weight:600}.cp ol{margin:6px 0;padding-left:20px}.cp li{margin:3px 0}';

/* problemi: lista; opts.onResult(id, ok); prefisso: 'atlas-b4' → itemId 'atlas-b4-<toolProblema>-<k>' */
function mount(el, problemi, opts, prefisso, bloccoId) {
 opts = opts || {}; el.innerHTML = '';
 var root = h('div', { class: 'cp' }); root.appendChild(h('style', { text: CSS }));
 var lista = h('div'), corpo = h('div'), n = 0, cur = null;
 root.appendChild(h('div', { class: 'pan' }, [h('h3', { text: '✎ Compito con correzione' }),
  h('div', { class: 'nt', text: 'Risolvi su carta, poi scrivi i risultati: il sito li confronta con quelli calcolati dal codice (tolleranza indicata accanto, per gli arrotondamenti). Se sbagli, l\'argomento torna "da rivedere". La soluzione passo passo si apre solo quando la chiedi.' }), lista]));
 root.appendChild(corpo); el.appendChild(root);
 function testo(p) {
  if (p.testo) return p.testo;
  try { var b = g.SITO.byMateria.chimica.blocchi.filter(function (x) { return x.id === bloccoId; })[0]; return b.testi[p.voce].t; } catch (e) { return ''; }
 }
 problemi.forEach(function (p) {
  lista.appendChild(h('button', { class: 'eb', 'data-p': p.id, text: p.id, title: p.titolo, onclick: function () { apri(p); } }));
 });
 function apri(p) {
  cur = p; Array.prototype.forEach.call(lista.children, function (b) { b.classList.toggle('on', b.getAttribute('data-p') === p.id); });
  var S = p.calc(), box = h('div', { class: 'pan' });
  box.appendChild(h('h3', { text: p.id + ' · ' + p.titolo })); box.appendChild(h('div', { class: 'nt', text: p.fonte || '' }));
  box.appendChild(h('div', { class: 'tx', text: testo(p) }));
  S.r.forEach(function (r) {
   var esito = h('span'), row = h('div', { class: 'rq' }), inp;
   row.appendChild(h('div', { class: 'l', html: '<b>' + r.k + ')</b> ' + r.lab }));
   if (r.scelte) {
    r.scelte.forEach(function (s, i) {
     row.appendChild(h('button', { class: 'eb', text: s, onclick: function () {
      if (row.getAttribute('data-fatto')) return; row.setAttribute('data-fatto', 1);
      var ok = i === r.v; esito.className = ok ? 'ok' : 'no'; esito.textContent = ok ? '✓ giusto' : '✗ no: ' + r.scelte[r.v];
      riporta(p, ok);
     } }));
    });
   } else {
    inp = h('input', { inputmode: 'decimal', placeholder: 'valore' });
    row.appendChild(inp); row.appendChild(h('span', { class: 'nt', text: (r.u || '') + ' (±' + Math.round((r.tol === undefined ? 0.01 : r.tol) * 1000) / 10 + ' %)' }));
    row.appendChild(h('button', { class: 'eb pr', text: 'Verifica', onclick: function () {
     var x = parseNum(inp.value);
     if (isNaN(x)) { esito.className = 'no'; esito.textContent = 'scrivi un numero (es. 0,25 oppure 3,6e4)'; return; }
     var ok = verifica(x, r.v, r.tol);
     esito.className = ok ? 'ok' : 'no';
     esito.textContent = ok ? '✓ giusto (valore calcolato ' + fmt(r.v) + ')' : '✗ non torna' + (Math.sign(x) !== Math.sign(r.v) && r.v !== 0 ? ': controlla il segno' : ': ricontrolla unità e conversioni');
     if (!row.getAttribute('data-fatto')) { row.setAttribute('data-fatto', 1); riporta(p, ok); }
    } }));
   }
   row.appendChild(esito); box.appendChild(row);
  });
  var sol = h('ol'); sol.style.display = 'none';
  S.passi.forEach(function (s) { sol.appendChild(h('li', { html: s })); });
  box.appendChild(h('button', { class: 'eb', text: 'Mostra / nascondi soluzione', onclick: function () { sol.style.display = sol.style.display === 'none' ? '' : 'none'; } }));
  box.appendChild(sol);
  corpo.innerHTML = ''; corpo.appendChild(box);
 }
 function riporta(p, ok) { if (typeof opts.onResult === 'function') opts.onResult(prefisso + '-' + p.tool + '-' + (++n), ok); }
 var start = problemi.filter(function (p) { return p.tool === opts.problema || p.id === opts.problema; })[0] || problemi[0];
 if (start) apri(start);
}
g.CompitoChimica = { mount: mount, _core: { parseNum: parseNum, verifica: verifica, fmt: fmt } };
})(typeof window !== 'undefined' ? window : globalThis);
