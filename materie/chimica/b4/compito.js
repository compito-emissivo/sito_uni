/* Compito con correzione · motore comune ai blocchi 4 e 5 di Chimica (lo usano AtlasB4 e AtlasB5).
 * Ogni problema è descritto da {id, voce, u, titolo, calc()}: calc() CALCOLA dai dati del testo i risultati
 * ({r:[risposte], passi:[righe della soluzione]}). Risposte numeriche {k, lab, u, v, tol} (tol relativa, default 1 %)
 * oppure a scelta {k, lab, scelte:[...], v:indice}. Il testo completo viene dalla voce del blocco (SITO, testi[voce]).
 * Lo studente scrive il numero (virgola o punto, anche 3,6e4 o 3,6·10^4) e preme Verifica o Invio; diagnosi(x, v) prova a dire che errore è;
 * la soluzione si apre un passo alla volta. Un problema con lab: [strumento, dati] porta al laboratorio già impostato con i suoi numeri.
 * Funzioni pure in _core (parseNum, verifica, fmt, diagnosi) testate in tests/dati_b4_test.js e tests/compito_chimica_test.js. Usa la base js/lab/lab.js. */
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

/* che errore può essere: x scritto, v giusto, u unità. Un consiglio che non svela il risultato: vince la spiegazione che torna meglio */
function diagnosi(x, v, tol, u) {
 if (!v || !x) return 'non torna: ricontrolla i passaggi.';
 var m = Math.max(tol === undefined ? 0.01 : tol, 0.012), s = Math.abs(x / v), k = Math.round(Math.log10(s)), seg = x * v < 0 ? ' E controlla anche il segno.' : '', V = [];
 if (/^(K|°C)$/.test(u || '') && Math.abs(Math.abs(x - v) - 273.15) <= 0.6) return 'differisce di 273: kelvin o gradi Celsius?';
 if (Math.abs(s - 1) <= m) return 'il numero è giusto, il segno no.';
 function prova(f, t) { [f, 1 / f].forEach(function (a) { var e = Math.abs(s / a - 1); if (e <= m) V.push([e, t]); }); }
 if (k !== 0 && Math.abs(k) <= 9) prova(Math.pow(10, k), 'le cifre sono giuste, ma il risultato è 10' + supStr(Math.abs(k)) + ' volte più ' + (k > 0 ? 'grande' : 'piccolo') + ' del dovuto: controlla le unità (g e kg, J e kJ, mL e L).');
 prova(101.325, 'c’è di mezzo un fattore 101,3: stai mescolando atmosfere e pascal (R = 0,0821 vuole atm e litri, R = 8,314 vuole pascal e metri cubi).');
 prova(760, 'c’è di mezzo un fattore 760: atmosfere o torr?'); prova(4.184, 'c’è di mezzo un fattore 4,184: calorie o joule?'); prova(2, 'è ' + (s > 1 ? 'il doppio' : 'la metà') + ' del dovuto: controlla i coefficienti della reazione.');
 if (Math.abs(Math.abs(x * v) - 1) <= m) V.push([m, 'sembra l’inverso: controlla che cosa va diviso per che cosa.']);
 V.sort(function (a, b) { return a[0] - b[0]; }); if (V.length) return V[0][1] + seg;
 return (s > 0.94 && s < 1.06 ? 'ci sei quasi: tieni più cifre nei passaggi e controlla le costanti.' : 'non torna: ricontrolla unità e passaggi.') + seg;
}
function maiuscola(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

var CSS = '.cp .cp-tx{background:#0f1730;border:1px solid var(--bd);border-radius:9px;padding:10px 13px;margin:8px 0;line-height:1.55}.cp .cp-r{display:grid;grid-template-columns:1fr auto;gap:4px 12px;align-items:center;padding:9px 0;border-top:1px solid var(--bd)}.cp .cp-c{display:flex;flex-wrap:wrap;align-items:center;gap:7px}.cp .cp-c input{width:128px}.cp .cp-e{grid-column:1/-1;margin:0;font-weight:600}.cp .cp-e:empty{display:none}.cp .cp-e.ok{color:var(--ok)}.cp .cp-e.no{color:var(--rv)}.cp .cp-u{color:var(--mu);font-size:.88rem}' +
 '.cp .cp-t{display:flex;flex-wrap:wrap;gap:8px;align-items:end}.cp .cp-t .lb-campo{flex:1;min-width:220px;margin:0}.cp ol{margin:6px 0 10px;padding-left:22px}.cp li{margin:6px 0;line-height:1.5}.cp .cp-f{color:var(--mu);margin:0 0 2px;font-size:.9rem}.cp .lb-corpo{margin-top:10px}.cp .cp-a{display:inline-block;padding:11px 0;line-height:1.4;font-weight:600}@media(max-width:700px){.cp .cp-r{grid-template-columns:1fr}}';

/* problemi: lista; opts.onResult(id, ok); prefisso: 'atlas-b4' → itemId 'atlas-b4-<toolProblema>-<k>'.
 * Un problema con lab: [strumento, dati] ha il collegamento al laboratorio già impostato con i suoi numeri. */
function mount(el, problemi, opts, prefisso, bloccoId) {
 opts = opts || {}; el.innerHTML = '';
 var L = g.Lab, h = L.h, n = 0, STATO = {}, cur = null; L.stile();
 var sx = h('div', { class: 'lb-sx' }), dx = h('div', { class: 'lb-dx' }), conto = h('p', { class: 'cp-f' });
 var scegli = L.menu({ nome: 'Problema', opzioni: problemi.map(function (p) { return [p.id, p.id + ' · ' + p.titolo]; }), onch: function (id) { apri(trova(id)); } });
 function vicino(d) { return L.pulsante(d < 0 ? '◀' : '▶', function () { var i = problemi.indexOf(cur) + d; apri(problemi[(i + problemi.length) % problemi.length]); }, { aria: d < 0 ? 'Problema precedente' : 'Problema successivo' }); }
 el.appendChild(h('div', { class: 'lb cp' }, [h('style', { text: CSS }), h('div', { class: 'lb-testa' }, [h('p', { html: 'Risolvi <b>su carta</b>, poi scrivi i risultati: il sito li confronta con quelli calcolati (la tolleranza è scritta accanto). Se sbagli prova a dirti <b>che tipo di errore</b> può essere, e l’argomento torna «da rivedere».' })]), h('div', { class: 'cp-t' }, [scegli.el, vicino(-1), vicino(1)]), conto, h('div', { class: 'lb-corpo' }, [sx, dx])]));
 function trova(id) { return problemi.filter(function (p) { return p.id === id; })[0]; }
 function testo(p) {
  if (p.testo) return p.testo;
  try { var b = g.SITO.byMateria.chimica.blocchi.filter(function (x) { return x.id === bloccoId; })[0]; return b.testi[p.voce].t; } catch (e) { return ''; }
 }
 function riporta(p, ok) { if (typeof opts.onResult === 'function') opts.onResult(prefisso + '-' + p.tool + '-' + (++n), ok); }
 function contaTutti() { var f = problemi.filter(function (p) { var s = STATO[p.id]; return s && s.fatto.length && s.fatto.every(function (x) { return x !== undefined; }); }), b = f.filter(function (p) { return STATO[p.id].fatto.every(Boolean); }); conto.textContent = f.length ? 'In questa sessione: ' + f.length + (f.length === 1 ? ' problema finito' : ' problemi finiti') + ' su ' + problemi.length + ', ' + b.length + ' senza errori.' : ''; }
 function apri(p) {
  cur = p; scegli.metti(p.id); sx.innerHTML = ''; dx.innerHTML = '';
  var S = p.calc(), st = STATO[p.id] = STATO[p.id] || { val: [], fatto: S.r.map(function () { return undefined; }), esito: [], passi: 0 }, righe = [], tot = h('p', { class: 'cp-e fbk' });
  function segna(i, ok, t) { if (st.fatto[i] === undefined) { st.fatto[i] = ok; riporta(p, ok); contaTutti(); } st.esito[i] = [ok, t]; }
  S.r.forEach(function (r, i) {
   var es = h('p', { class: 'cp-e fbk' }), c = h('div', { class: 'cp-c' }), nome = String(r.lab).replace(/<[^>]+>/g, ''); function scrivi(ok, t) { es.className = 'cp-e fbk ' + (ok ? 'ok' : 'no'); es.textContent = t; }
   if (r.scelte) {
    var B = r.scelte.map(function (s, k) { var b = L.pulsante(s, function () { if (st.scelta && st.scelta[i] !== undefined) return; (st.scelta = st.scelta || [])[i] = k; var ok = k === r.v; segna(i, ok, ok ? '✅ Giusto' : '❌ No: ' + r.scelte[r.v]); dopo(); }); c.appendChild(b); return b; });
    var dopo = function () { if (!st.scelta || st.scelta[i] === undefined) return; B.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === st.scelta[i])); b.classList.toggle('on', k === st.scelta[i]); }); scrivi(st.esito[i][0], st.esito[i][1]); }; dopo();
    righe.push({ guarda: function () { return st.scelta && st.scelta[i] !== undefined ? st.esito[i][0] : null; }, manca: function () { scrivi(false, 'Scegli una risposta.'); } });
   } else {
    var inp = h('input', { type: 'text', inputmode: 'decimal', class: 'lb-num', autocomplete: 'off', placeholder: 'valore', 'aria-label': nome + (r.u ? ', in ' + r.u : '') }), verificaRiga = function () {
     st.val[i] = inp.value; var x = parseNum(inp.value); if (isNaN(x)) { scrivi(false, 'Scrivi un numero, per esempio 0,25 oppure 3,6e4.'); return null; }
     var ok = verifica(x, r.v, r.tol); segna(i, ok, ok ? '✅ Giusto: il valore calcolato è ' + fmt(r.v) + (r.u ? ' ' + r.u : '') : '❌ ' + maiuscola(diagnosi(x, r.v, r.tol, r.u))); scrivi(ok, st.esito[i][1]); return ok;
    };
    inp.value = st.val[i] || ''; inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); verificaRiga(); } }; if (st.esito[i]) scrivi(st.esito[i][0], st.esito[i][1]);
    c.appendChild(inp); c.appendChild(h('span', { class: 'cp-u', text: (r.u ? r.u + ' ' : '') + '(±' + String(Math.round((r.tol === undefined ? 0.01 : r.tol) * 1000) / 10).replace('.', ',') + '%)' })); c.appendChild(L.pulsante('Verifica', verificaRiga, { aria: 'Verifica: ' + nome }));
    righe.push({ guarda: function () { return inp.value.trim() ? verificaRiga() : null; }, manca: function () { scrivi(false, 'Manca la risposta.'); } });
   }
   r.riga = h('div', { class: 'cp-r' }, [h('div', { html: '<b>' + r.k + ')</b> ' + r.lab }), c, es]);
  });
  var tutto = L.pulsante('Correggi tutto', function () { var g0 = 0; righe.forEach(function (q) { var e = q.guarda(); if (e === null) q.manca(); else if (e) g0++; }); tot.className = 'cp-e fbk ' + (g0 === righe.length ? 'ok' : 'no'); tot.textContent = g0 + ' giuste su ' + righe.length + (g0 === righe.length ? ': problema risolto.' : '.'); }, { classe: 'pri' });
  sx.appendChild(h('section', { class: 'lb-p' }, [h('h3', { text: p.id + ' · ' + p.titolo }), p.fonte ? h('p', { class: 'cp-f', text: p.fonte }) : null, h('div', { class: 'cp-tx', text: testo(p) })].concat(S.r.map(function (r) { return r.riga; })).concat([h('div', { class: 'cp-r' }, [h('div', {}, [tutto]), h('span'), tot])])));
  // soluzione, un passo alla volta
  var ol = h('ol'), avanti = L.pulsante('', function () { st.passi++; mostra(true); }), fine = L.pulsante('Tutta la soluzione', function () { st.passi = S.passi.length; mostra(); }), via = L.pulsante('Nascondi', function () { st.passi = 0; mostra(); });
  function mostra(ult) { ol.innerHTML = ''; S.passi.slice(0, st.passi).forEach(function (s) { ol.appendChild(h('li', { html: s })); }); ol.hidden = !st.passi; avanti.textContent = st.passi ? 'Passo successivo (' + Math.min(st.passi + 1, S.passi.length) + ' di ' + S.passi.length + ')' : 'Mostra il primo passo'; avanti.hidden = fine.hidden = st.passi >= S.passi.length; via.hidden = !st.passi; if (ult && ol.lastChild) L.annuncia(ol.lastChild.textContent); }
  mostra(); dx.appendChild(h('section', { class: 'lb-p' }, [h('h3', { text: 'Soluzione, un passo alla volta' }), h('p', { class: 'cp-f', text: 'Se ti blocchi, scopri solo il passo che ti serve.' }), ol, h('div', { class: 'cp-c' }, [avanti, fine, via])]));
  if (p.lab) { var t = nomeLab(p.lab[0]); dx.appendChild(h('section', { class: 'lb-p' }, [h('h3', { text: 'Con la figura' }), h('p', { class: 'cp-f', text: 'Gli stessi numeri, già impostati, in un laboratorio che si muove.' }), h('a', { class: 'cp-a', href: '#m/chimica/' + bloccoId + '/vis/' + p.lab[0] + (p.lab[1] ? '/' + encodeURIComponent(p.lab[1]) : ''), text: '▶ Apri in «' + t + '»' })])); }
 }
 function nomeLab(id) { var A = g['Atlas' + bloccoId.toUpperCase()], t = A && A.tools.filter(function (x) { return x.id === id; })[0]; return t ? t.title : 'laboratorio'; }
 apri(problemi.filter(function (p) { return p.tool === opts.problema || p.id === opts.problema; })[0] || problemi[0]);
}
g.CompitoChimica = { mount: mount, _core: { parseNum: parseNum, verifica: verifica, fmt: fmt, diagnosi: diagnosi } };
})(typeof window !== 'undefined' ? window : globalThis);
