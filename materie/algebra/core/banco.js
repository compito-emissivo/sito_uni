/* AlgBanco: comandi e scritte comuni ai laboratori di algebra, sopra la base js/lab/lab.js. Numeri sempre esatti (AlgCore).
 *  AlgBanco.vettore({nome, colore, val, onch})   campo con una casella per coordinata (frazioni e decimali, frecce ↑ ↓ = ±1, si può incollare "(1, 2, 3)")
 *  AlgBanco.numero, AlgBanco.piano, AlgBanco.matrice({nome, val, barra, onch})   gli altri campi
 *  AlgBanco.rispondi({testo, forma, att, spiega, onEsito, altra})   risposta libera corretta nella sostanza; forma: numero, radicale, vettore, direzione, soluzione, piano, retta, matrice, base, testo
 *  AlgBanco.passi({elenco: [{t, r, chiedi}], onPasso(k, avanti)})   la ricetta passo per passo: si può provare a scrivere ogni risultato prima di vederlo
 *  AlgBanco.quiz({tipi, genera(tipo), onEsito(domanda, ok), mostra(domanda), svela()})   "Prevedi": domande a caso, sempre con lo stesso aspetto
 *  AlgBanco.testata(b)   la riga sopra la figura: due frasi e le etichette, oppure la matrice degli esercizi guidati
 *  AlgBanco.fq, fv, fraz, mat, comb, lin   numeri, vettori, frazioni in colonna, matrici e combinazioni scritte bene
 * La parte senza DOM (leggi, verifica, comb, lin) è provata in tests/banco_algebra_test.js. Classi CSS: alg-. */
(function (g) {
'use strict';
var L = g.Lab || {}, C = g.AlgCore || (typeof require !== 'undefined' ? require('./esatto.js') : null), D = g.document;
var COL = { u: '#ff9a3c', v: '#4ad2ff', w: '#c79bff', ris: '#ffd24a', r: '#4ad2ff', s: '#ff8fa8', p1: '#8b7dff', p2: '#00c49a', p3: '#ff9a6b', P: '#ffd24a', H: '#ff9a3c', bianco: '#eef1fb', verde: '#5fdca0' };

/* ---------------------------------------------------------------- scritte */
function meno(s) { return String(s).replace(/-/g, '−'); }
function fq(x) { return meno(C.str(x)); }
function fv(v) { return '(' + v.map(fq).join(', ') + ')'; }
/* frazione in colonna (HTML); il lettore di schermo legge "a/b" */
function fraz(x) { x = C.Q(x); if (x.d === BigInt(1)) return fq(x); var neg = x.n < BigInt(0); return sopra((neg ? -x.n : x.n).toString(), x.d.toString(), neg, fq(C.abs(x))); }
/* il segno meno sta davanti alla frazione ma dentro la scritta letta: "−7/3" */
function sopra(a, b, neg, letto) {
 letto = (letto || a + ' fratto ' + b).replace(/<[^>]*>/g, ''); var f = '><span>' + a + '</span><span>' + b + '</span></span>'; if (!neg) return '<span class="alg-fr" role="img" aria-label="' + letto + '"' + f;
 return '<span class="alg-fn" role="img" aria-label="' + (/\s/.test(letto) ? 'meno ' : '−') + letto + '">−<span class="alg-fr"' + f + '</span>';
}
/* scritta per il disegno: "d = √22/2", o "d ≈ 3,27" se la forma esatta è troppo lunga (sq = quadrato del numero) */
function misura(n, sq) { var t = C.strSqrt(sq); return t.length > 12 ? n + ' ≈ ' + meno((Math.round(Math.sqrt(C.toNum(sq)) * 100) / 100).toString().replace('.', ',')) : n + ' = ' + t; }
/* √ di un razionale non semplificata: √85, √(85/4) */
function radice(x) { x = C.Q(x); return '√' + (x.d === BigInt(1) ? fq(x) : '(' + fq(x) + ')'); }
function fvh(v) { return '(' + v.map(fraz).join(', ') + ')'; }
function nome(t, c) { return '<b class="alg-n" style="color:' + c + '">' + t + '</b>'; }
/* combinazione lineare: [[k, 'u'], [h, 'v']] → "2u − v"; vuota → "0" */
function comb(T, zeri) {
 var s = ''; T.forEach(function (t) { var k = C.Q(t[0]); if (C.isZ(k) && !zeri) return; var a = C.abs(k), n = C.sgn(k) < 0, u = t[1] === '' || t[1] === undefined; s += (n ? (s ? ' − ' : '−') : s ? ' + ' : '') + (C.eq(a, C.ONE) && !u ? '' : a.d === BigInt(1) || u ? fq(a) : '(' + fq(a) + ')') + (u ? '' : t[1]); });
 return s || '0';
}
/* "a + b·t" */
function lin(a, b, t) { return comb([[a, ''], [b, t || 't']]); }
/* prodotto scalare scritto per esteso: 1·2 + 3·(−1) */
function esteso(a, b) { return a.map(function (x, i) { return par(x) + '·' + par(b[i]); }).join(' + '); }
function par(x) { x = C.Q(x); return C.sgn(x) < 0 || x.d !== BigInt(1) ? '(' + fq(x) + ')' : fq(x); }
/* equazione a·x + b·y + ... = k con i nomi dati */
function equazione(a, k, nomi) { nomi = nomi || ['x', 'y', 'z']; return comb(a.map(function (c, i) { return [c, nomi[i]]; })) + ' = ' + fq(k); }
/* matrice in HTML: o = {barra: indice della colonna dei termini noti, cl: funzione(i, j) → classe, cella: funzione(x, i, j) → testo} */
function mat(M, o) {
 o = o || {}; var R = M.map(function (r, i) { return '<tr>' + r.map(function (x, j) { return '<td class="' + (o.barra === j ? 'br ' : '') + (o.cl ? o.cl(i, j) || '' : '') + '">' + (o.cella ? o.cella(x, i, j) : typeof x === 'string' ? x : fraz(x)) + '</td>'; }).join('') + '</tr>'; }).join('');
 return '<table class="alg-mat"' + (o.letto ? ' aria-label="' + o.letto + '"' : '') + '><tbody>' + R + '</tbody></table>';
}
function colonna(v, o) { return mat(v.map(function (x) { return [x]; }), o); }

/* ---------------------------------------------------------------- lettura e correzione delle risposte */
var ESEMPI = { numero: 'un numero, anche frazione: −3/4', radicale: 'un numero, anche con radici: 2√3/3', vettore: 'numeri o frazioni: −3/4', direzione: 'numeri o frazioni: −3/4', piano: 'un’equazione come 2x − y + 3z = 4', retta: 'due equazioni come x − 3y = −5', matrice: 'numeri o frazioni in tutte le caselle', base: 'numeri o frazioni in tutte le caselle', soluzione: 'numeri o frazioni: −3/4' };
/* att: numero → Q; radicale → {sq, segno}; vettore → [Q]; direzione → [Q] (va bene ogni multiplo; att.nullo = che cosa dire se sono tutti 0); piano → {n, d}; retta → {P, v}; matrice → [[Q]]; base → [[Q]] (stesso sottospazio e vettori indipendenti); soluzione → righe [a | b] (va bene ogni soluzione del sistema)
 * testo → la corregge il laboratorio: att è una funzione(testo) → {ok} o {msg}, con "sol" e "esempio" scritti a parte
 * t: testo, elenco di testi (vettore, retta) o tabella di testi (matrice, base) → {ok} oppure {msg} se non si capisce. vuote: in una base le righe lasciate vuote non contano (così il numero di righe non svela la dimensione) */
function verifica(forma, t, att, vuote) {
 var x, no = { msg: 'Scrivi ' + ESEMPI[forma] + '.' };
 if (forma === 'numero') { x = C.parseQ(t); return x ? { ok: C.eq(x, att), letto: x } : no; }
 if (forma === 'radicale') { x = C.parseRadicale(t); if (!x) return no; var s = att.segno === undefined ? (C.isZ(att.sq) ? 0 : 1) : att.segno; return { ok: C.eq(x.sq, att.sq) && x.s === s, letto: x }; }
 if (forma === 'vettore') { x = typeof t === 'string' ? C.parseVettore(t, att.length) : leggiFila(t); if (!x || x.length !== att.length) return no; return { ok: C.veq(x, att), letto: x }; }
 if (forma === 'soluzione') { var nn = att[0].length - 1; x = typeof t === 'string' ? C.parseVettore(t, nn) : leggiFila(t); if (!x || x.length !== nn) return no; return { ok: att.every(function (r) { return C.eq(C.dot(r.slice(0, nn), x), r[nn]); }), letto: x }; }
 if (forma === 'direzione') { x = typeof t === 'string' ? C.parseVettore(t, att.length) : leggiFila(t); if (!x || x.length !== att.length) return no; if (C.isNull(x)) return { ok: false, letto: x, perche: att.nullo || 'il vettore nullo non dà una direzione' }; return { ok: C.proporzionali(x, att), letto: x }; }
 if (forma === 'piano') { x = C.parsePiano(t); return x ? { ok: C.stessoPiano(x, att), letto: x } : no; }
 if (forma === 'retta') {
  var a = C.parsePiano(t[0]), b = C.parsePiano(t[1]); if (!a || !b) return no; if (C.proporzionali(a.n, b.n)) return { msg: 'Le due equazioni descrivono piani paralleli o uguali: insieme non danno una retta.' };
  return { ok: [a, b].every(function (p) { return C.suPiano(att.P, p) && C.isZ(C.dot(p.n, att.v)); }), letto: [a, b] };
 }
 if (forma === 'matrice') { x = t.map(leggiFila); if (x.some(function (r) { return !r; })) return no; return { ok: x.length === att.length && x.every(function (r, i) { return r.length === att[i].length && C.veq(r, att[i]); }), letto: x }; }
 if (forma === 'base') { if (vuote) { t = t.filter(function (r) { return r.some(function (s) { return String(s).trim(); }); }); if (!t.length) return no; } x = t.map(leggiFila); if (x.some(function (r) { return !r; })) return no; var k = C.rank(x); if (k < x.length) return { ok: false, letto: x, perche: 'i vettori scritti sono linearmente dipendenti' }; return { ok: C.stessoSpan(x, att), letto: x }; }
 if (forma === 'testo') return att(t);
 throw new Error('forma sconosciuta: ' + forma);
}
function leggiFila(r) { var o = r.map(function (s) { return typeof s === 'string' ? C.parseQ(s) : s; }); return o.some(function (q) { return !q; }) ? null : o; }

/* ---------------------------------------------------------------- stile */
var CSS =
 '.alg-n{font-weight:700}.alg-fn{white-space:nowrap}.alg-fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.12;font-size:.92em;margin:0 2px}.alg-fr>span{padding:0 3px}.alg-fr>span:first-child{border-bottom:1.5px solid currentColor}' +
 '.alg-ca{margin:7px 0}.alg-ca .r{display:flex;align-items:center;flex-wrap:wrap;gap:3px 6px}.alg-ca .r>.nm{min-width:34px;font-weight:700}.alg-ca input{padding:5px 4px;text-align:center;font-size:1rem;font-variant-numeric:tabular-nums;width:54px;min-height:36px}.alg-ca input.lungo{width:auto;flex:1;min-width:150px;text-align:left;padding:5px 10px}.alg-ca input[aria-invalid=true]{border-color:var(--rv);box-shadow:0 0 0 1px var(--rv)}.alg-ca .pa{color:var(--mu);font-size:1.15rem}.alg-ca .er{color:var(--rv);font-size:.88rem;margin:3px 0 0}.alg-ca .er:empty{display:none}.alg-ca .av{color:var(--mu);font-size:.88rem}' +
 '.lb table.alg-mat,table.alg-mat{display:inline-table;width:auto;max-width:none;border-collapse:separate;border-spacing:0;vertical-align:middle;margin:3px 2px;border-left:2px solid var(--mu);border-right:2px solid var(--mu);border-radius:9px;font-variant-numeric:tabular-nums;overflow:visible}.alg-mat td{border:0;padding:2px 9px;text-align:center;min-width:30px;background:transparent}.alg-mat td.br{border-left:1.5px solid var(--bd2);padding-left:13px}.alg-mat td.piv{background:rgba(255,210,74,.2);color:#ffe28a;font-weight:700;border-radius:7px}.alg-mat td.zero{color:var(--mu)}.alg-mat td.nuovo{background:rgba(60,207,142,.18);border-radius:7px}.alg-mat td.err{background:rgba(255,154,60,.2);border-radius:7px}' +
 '.alg-ed td{padding:3px}.alg-ed td.br{padding-left:11px}.alg-ed input{width:50px;min-height:36px;padding:4px 2px;text-align:center;font-size:1rem;font-variant-numeric:tabular-nums}.alg-ed input[aria-invalid=true]{border-color:var(--rv);box-shadow:0 0 0 1px var(--rv)}.alg-ed th{border:0;background:transparent;color:var(--mu);font-weight:600;font-size:.88rem;padding:0 4px;text-align:center}' +
 '.alg-ps{counter-reset:p;list-style:none;margin:4px 0 0;padding:0}.alg-ps>li{counter-increment:p;position:relative;padding:5px 0 7px 34px;color:var(--mu);line-height:1.45}.alg-ps>li::before{content:counter(p);position:absolute;left:0;top:5px;width:23px;height:23px;border-radius:50%;border:1.5px solid var(--bd2);display:grid;place-items:center;font-size:.86rem;font-weight:700;color:var(--mu)}.alg-ps>li::after{content:"";position:absolute;left:11px;top:32px;bottom:-3px;border-left:2px solid var(--bd)}.alg-ps>li:last-child::after{display:none}.alg-ps>li.fatto,.alg-ps>li.ora{color:var(--tx)}.alg-ps>li.fatto::before{background:#234d3d;border-color:var(--ok);color:#c9f7df}.alg-ps>li.ora::before{background:var(--ac);border-color:#c9d5ff;color:#fff}.alg-ps .t{font-weight:600}.alg-ps .ris{margin:2px 0 0}.alg-ps .ris .cal{overflow-x:auto;padding:2px 0}.alg-ps>li.ultimo .ris{background:#16204a;border-radius:9px;padding:5px 9px;margin-left:-9px}' +
 '.alg-pc2{scroll-margin:90px 0 26px}.alg-cg{margin:8px 0 2px}.alg-cg .fbk{margin:6px 0 0}.alg-eti{font-weight:600;margin:0 0 2px}.alg-pt{color:var(--mu);font-size:.9rem;margin:0 0 6px}' +
 '@media(max-width:700px){.alg-pc2{scroll-margin:46vh 0 84px}.alg-ca input,.alg-ed input{min-height:44px;font-size:1rem}.alg-ca input{width:58px}.alg-ed input{width:46px}.alg-ed td{padding:2px}}';
function stile() { if (D && !D.getElementById('algbancocss')) { var s = D.createElement('style'); s.id = 'algbancocss'; s.textContent = CSS; D.head.appendChild(s); } }
function h(t, a, k) { return L.h(t, a, k); }
var conta = 0;

/* ---------------------------------------------------------------- campi */
/* i dati si scrivono con al massimo 4 cifre sopra e 3 sotto: bastano per ogni esercizio e i risultati restano leggibili */
function corto(x) { return x.n < BigInt(10000) && x.n > BigInt(-10000) && x.d < BigInt(1000); }
var LUNGO = 'Numero troppo lungo: al massimo 4 cifre, e 3 al denominatore.';
/* casella che contiene un razionale: si aggiorna mentre si scrive, frecce ↑ ↓ = ±1 */
function casella(nomeLetto, val, onch, o) {
 var e = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': nomeLetto, value: val === null || val === undefined ? '' : fq(val) }), v = val === undefined ? null : val; o = o || {};
 function segna(x) { if (x) e.removeAttribute('aria-invalid'); else e.setAttribute('aria-invalid', 'true'); }
 e.oninput = function () { var x = C.parseQ(e.value), g1 = x && !o.vuota && !corto(x); if (g1) x = null; segna(x || (o.vuota && !e.value.trim())); v = x; if (x) onch(x); else if (o.sbagliata) o.sbagliata(g1); };
 e.onchange = function () { if (!v && !o.vuota) { v = o.ultimo ? o.ultimo() : val; e.value = v ? fq(v) : ''; segna(true); if (o.sistemata) o.sistemata(); } else if (v) e.value = fq(v); };
 e.addEventListener('keydown', function (ev) { var d = ev.key === 'ArrowUp' ? 1 : ev.key === 'ArrowDown' ? -1 : 0; if (!d || o.senzaFrecce) return; ev.preventDefault(); var x = C.parseQ(e.value) || C.ZERO, y = C.add(x, C.q(d)); if (!o.vuota && !corto(y)) return; v = y; e.value = fq(v); segna(true); onch(v); });
 return { el: e, val: function () { return v; }, metti: function (x) { v = x; e.value = x === null || x === undefined ? '' : fq(x); segna(true); } };
}
/* o = {nome: 'u', colore, val: [Q], onch(val), coord: ['x', 'y', 'z'], aiuto, risposta: caselle vuote} */
function vettore(o) {
 stile(); var n = o.n || (o.val ? o.val.length : 3), val = o.val ? o.val.slice() : null, er = h('p', { class: 'er' }), nomi = o.coord || ['x', 'y', 'z', 't', 's'], B = [], i, r = h('div', { class: 'r' }, [h('span', { class: 'nm', html: (o.colore ? nome(o.nome, o.colore) : L.esc(o.nome)) + ' =' }), h('span', { class: 'pa', text: '(' })]);
 function cambia() { var x = B.map(function (b) { return b.val(); }); if (x.some(function (q) { return !q; })) return; er.textContent = ''; val = x; if (o.onch) o.onch(x); }
 for (i = 0; i < n; i++) (function (i) {
  var b = casella(o.nome.replace(/_/g, ' ') + ', coordinata ' + nomi[i], val ? val[i] : null, cambia, { vuota: o.risposta, ultimo: function () { return val[i]; }, sbagliata: function (lungo) { if (!o.risposta) er.textContent = lungo ? LUNGO : 'Scrivi un numero, anche frazione: −3/4.'; }, sistemata: function () { er.textContent = ''; } });
  b.el.addEventListener('paste', function (e) { var t = (e.clipboardData || g.clipboardData).getData('text'), v = C.parseVettore(t, n); if (!v || !o.risposta && !v.every(corto)) return; e.preventDefault(); B.forEach(function (c, j) { c.metti(v[j]); }); cambia(); });
  B.push(b); r.appendChild(b.el); if (i < n - 1) r.appendChild(h('span', { class: 'pa', text: ',' }));
 })(i);
 r.appendChild(h('span', { class: 'pa', text: ')' })); if (o.dopo) r.appendChild(o.dopo);
 return { el: h('div', { class: 'alg-ca', role: 'group', 'aria-label': o.aria || o.nome.replace(/_/g, ' ') }, [r, er]), val: function () { return o.risposta ? B.map(function (b) { return b.el.value; }) : val; }, metti: function (v) { if (val && B.every(function (b, j) { return b.val() && C.eq(b.val(), v[j]); }) && D.activeElement && r.contains(D.activeElement)) { val = v.slice(); return; } val = v.slice(); B.forEach(function (b, j) { b.metti(v[j]); }); er.textContent = ''; }, attivo: function (si) { B.forEach(function (b) { b.el.disabled = !si; }); }, fuoco: function () { B[0].el.focus({ preventScroll: true }); }, tasto: function (fn) { B.forEach(function (b) { b.el.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); fn(); } }); }); } };
}
function numero(o) {
 stile(); var er = h('p', { class: 'er' }), b = casella(o.aria || o.nome, o.val, function (x) { er.textContent = ''; o.val = x; if (o.onch) o.onch(x); }, { ultimo: function () { return o.val; }, sbagliata: function (lungo) { er.textContent = lungo ? LUNGO : 'Scrivi un numero, anche frazione: −3/4.'; }, sistemata: function () { er.textContent = ''; } });
 return { el: h('div', { class: 'alg-ca' }, [h('div', { class: 'r' }, [h('span', { class: 'nm', html: (o.colore ? nome(o.nome, o.colore) : L.esc(o.nome)) + ' =' }), b.el]), er]), val: function () { return o.val; }, metti: function (x) { o.val = x; if (D.activeElement !== b.el) b.metti(x); }, attivo: function (si) { b.el.disabled = !si; } };
}
/* riga di testo che descrive un piano o una retta: o = {nome, colore, testo, leggi(testo) → {val} | {err}, onch(val, testo), segnaposto} */
function riga(o) {
 stile(); var er = h('p', { class: 'er' }), e = h('input', { type: 'text', class: 'lungo', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': o.aria || o.nome, value: o.testo || '', placeholder: o.segnaposto });
 function leggi(fine) { var x = o.leggi(e.value); if (x.err) { e.setAttribute('aria-invalid', 'true'); if (fine) er.textContent = x.err; return; } e.removeAttribute('aria-invalid'); er.textContent = ''; if (o.onch) o.onch(x.val, e.value); }
 e.oninput = function () { leggi(false); }; e.onchange = function () { leggi(true); };
 return { el: h('div', { class: 'alg-ca' }, [h('div', { class: 'r' }, [h('span', { class: 'nm', html: o.colore ? nome(o.nome, o.colore) + ':' : L.esc(o.nome) }), e]), er]), val: function () { return e.value; }, metti: function (t) { if (D.activeElement !== e) { e.value = t; e.removeAttribute('aria-invalid'); er.textContent = ''; } }, attivo: function (si) { e.disabled = !si; }, input: e };
}
/* piano scritto come 2x − y + 3z = 4 */
function piano(o) {
 return riga({ nome: o.nome, colore: o.colore, aria: 'equazione di ' + o.nome.replace(/_/g, ' '), testo: o.val ? C.strPiano(o.val) : '', segnaposto: '2x − y + 3z = 4', leggi: function (t) { var p = C.parsePiano(t); if (p && !p.n.concat([p.d]).every(corto)) return { err: LUNGO }; return p ? { val: p } : { err: 'Scrivi un’equazione come 2x − y + 3z = 4 (almeno un coefficiente diverso da 0).' }; }, onch: function (p) { if (o.onch) o.onch(p); } });
}
/* tabella di caselle: o = {nome, val: [[Q]], barra: colonna dei termini noti, testa: ['x', 'y', 'z', ''], onch(M), incolla(testo) → true se l'ha usato, risposta: caselle vuote, righe, colonne} */
function matrice(o) {
 stile(); var box = h('div', { class: 'alg-ca' }), er = h('p', { class: 'er' }), M, T, testo = o.nome ? h('div', { class: 'alg-eti', html: o.nome }) : null; if (testo) box.appendChild(testo); var posto = h('div', { style: 'overflow-x:auto' }); box.appendChild(posto); box.appendChild(er);
 function cambia() { if (o.risposta) return; var x = T.map(function (r) { return r.map(function (c) { return c.val(); }); }); if (x.some(function (r) { return r.some(function (q) { return !q; }); })) return; er.textContent = ''; M = x; if (o.onch) o.onch(x); }
 function fai(A, m, n) {
  M = A; T = []; posto.innerHTML = ''; var tab = h('table', { class: 'alg-mat alg-ed', 'aria-label': o.aria || 'matrice' }), tb = h('tbody'); if (o.testa) posto.appendChild(tab), tab.appendChild(h('thead', {}, [h('tr', {}, o.testa.slice(0, n).map(function (t) { return h('th', { scope: 'col', text: t }); }))]));
  for (var i = 0; i < m; i++) { var tr = h('tr'); T.push([]); for (var j = 0; j < n; j++) (function (i, j) {
   var c = casella('riga ' + (i + 1) + ', ' + (o.barra === j ? 'termine noto' : 'colonna ' + (j + 1)), A ? A[i][j] : null, cambia, { vuota: o.risposta, senzaFrecce: true, ultimo: function () { return M[i][j]; }, sbagliata: function (lungo) { if (!o.risposta) er.textContent = lungo ? LUNGO : 'Scrivi numeri o frazioni: −3/4.'; }, sistemata: function () { er.textContent = ''; } });
   c.el.addEventListener('keydown', function (e) { var k = { ArrowUp: [-1, 0], ArrowDown: [1, 0], Enter: [1, 0] }[e.key]; if (!k) return; if (e.key === 'Enter' && o.invio) { e.preventDefault(); o.invio(); return; } var a = T[i + k[0]]; if (a) { e.preventDefault(); a[j].el.focus(); a[j].el.select(); } });
   if (o.incolla) c.el.addEventListener('paste', function (e) { var t = (e.clipboardData || g.clipboardData).getData('text'); if (/[\s|;,]/.test(t.trim()) && o.incolla(t)) e.preventDefault(); });
   T[i].push(c); tr.appendChild(h('td', { class: o.barra === j ? 'br' : '' }, [c.el]));
  })(i, j); tb.appendChild(tr); }
  tab.appendChild(tb); posto.appendChild(tab); er.textContent = '';
 }
 fai(o.val || null, o.righe || o.val.length, o.colonne || o.val[0].length);
 return { el: box, val: function () { return o.risposta ? T.map(function (r) { return r.map(function (c) { return c.el.value; }); }) : M; }, metti: function (A, barra) { if (barra !== undefined) o.barra = barra; if (T.length === A.length && T[0].length === A[0].length && barra === undefined) { M = A; T.forEach(function (r, i) { r.forEach(function (c, j) { if (D.activeElement !== c.el) c.metti(A[i][j]); }); }); er.textContent = ''; } else fai(A, A.length, A[0].length); }, attivo: function (si) { T.forEach(function (r) { r.forEach(function (c) { c.el.disabled = !si; }); }); }, fuoco: function () { T[0][0].el.focus({ preventScroll: true }); } };
}

/* ---------------------------------------------------------------- risposta libera */
/* campi per scrivere una risposta della forma data: {el, val(), attivo, fuoco} */
function campiRisposta(o, invio) {
 if (o.forma === 'vettore' || o.forma === 'direzione' || o.forma === 'soluzione') { var v = vettore({ nome: o.etichetta || 'risposta', n: o.forma === 'soluzione' ? o.att[0].length - 1 : o.att.length, coord: o.coord, risposta: true, aria: 'la tua risposta' }); v.tasto(invio); return v; }
 if (o.forma === 'matrice' || o.forma === 'base') return matrice({ nome: L.esc(o.etichetta || ''), righe: o.righe || o.att.length, colonne: o.colonne || o.att[0].length, risposta: true, invio: null, aria: 'la tua risposta' });
 var N = o.forma === 'retta' ? 2 : 1, I = [], box = h('div', { class: 'alg-ca' }), i;
 for (i = 0; i < N; i++) { var e = h('input', { type: 'text', class: N > 1 || o.forma === 'piano' ? 'lungo' : '', style: N > 1 || o.forma === 'piano' ? null : 'width:' + (o.forma === 'testo' ? 170 : 130) + 'px', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': (o.etichetta || 'la tua risposta') + (N > 1 ? ', equazione ' + (i + 1) : ''), placeholder: 'es. ' + (o.esempio || { numero: '−3/4', radicale: '2√3/3', piano: '2x − y + 3z = 4', retta: 'x − 3y = −5' }[o.forma]) }); e.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); invio(); } }); I.push(e); box.appendChild(h('div', { class: 'r', style: i ? 'margin-top:5px' : null }, [h('span', { class: 'nm', html: i ? '' : L.esc(o.etichetta || 'Risposta') + (o.forma === 'numero' || o.forma === 'radicale' || o.forma === 'testo' && o.uguale !== false ? ' =' : '') }), e, o.forma === 'radicale' && !i ? L.pulsante('√', function () { inserisci(I[0], '√'); }, { aria: 'inserisci il simbolo di radice' }) : null])); }
 return { el: box, val: function () { return N > 1 ? I.map(function (e) { return e.value; }) : I[0].value; }, attivo: function (si) { I.forEach(function (e) { e.disabled = !si; }); }, fuoco: function () { I[0].focus({ preventScroll: true }); } };
}
function inserisci(e, t) { var a = e.selectionStart || 0, b = e.selectionEnd || 0; e.value = e.value.slice(0, a) + t + e.value.slice(b); e.focus(); e.setSelectionRange(a + t.length, a + t.length); }
function scriviAtt(o) {
 if (o.sol) return o.sol; var a = o.att;
 return o.forma === 'numero' ? fraz(a) : o.forma === 'radicale' ? (a.segno < 0 ? '−' : '') + C.strSqrt(a.sq) : o.forma === 'vettore' || o.forma === 'direzione' ? fvh(a) : o.forma === 'piano' ? C.strPiano(a) : o.forma === 'retta' ? C.cartesianeRetta(a).map(C.strPiano).join(' e ') : o.forma === 'matrice' ? mat(a) : a.map(fvh).join(', ');
}
/* domanda a risposta libera, con lo stesso aspetto di Lab.domanda: o = {testo, forma, att, sol, etichetta, spiega, onEsito(ok), dopo, altra} */
function rispondi(o) {
 stile(); var fatto = false, es = h('div', { class: 'fbk' }), cam = campiRisposta(o, prova), bV = L.pulsante('Verifica', prova, { classe: 'pri' }), bS = L.pulsante('Mostra la risposta', function () { chiudi(false, true); });
 function prova() { if (fatto) return; var v = verifica(o.forma, cam.val(), o.att, o.vuote); if (v.msg) { es.className = 'fbk no'; es.innerHTML = ''; es.appendChild(h('b', { class: 'e', text: v.msg })); return; } chiudi(v.ok, false, v.perche); }
 function chiudi(ok, vista1, perche) {
  fatto = true; cam.attivo(false); bV.disabled = bS.disabled = true; es.className = 'fbk ' + (ok ? 'si' : 'no'); es.innerHTML = '';
  es.appendChild(h('b', { class: 'e', html: ok ? '✅ Giusto' : (vista1 ? 'Risposta: ' : '❌ No' + (perche ? ' (' + perche + ')' : '') + ': ') + scriviAtt(o) })); if (o.spiega) es.appendChild(h('div', { html: typeof o.spiega === 'function' ? o.spiega() : o.spiega }));
  if (o.altra) es.appendChild(h('div', { class: 'lb-riga' }, [L.pulsante('Un’altra domanda →', o.altra, { classe: 'pri' })])); if (o.onEsito) o.onEsito(ok); if (o.dopo) o.dopo(ok);
 }
 return h('div', { class: 'lb-q' }, [h('p', { class: 'dom', html: o.testo }), cam.el, h('div', { class: 'lb-riga' }, [bV, bS]), es]);
}

/* ---------------------------------------------------------------- passo per passo */
/* o = {elenco: [{t: che cosa si fa, r: risultato (HTML o funzione), chiedi: {forma, att, etichetta}, nota}], onPasso(k, avanti): k passi già mostrati, chiusa: HTML in fondo, da: passi già aperti} */
function passi(o) {
 stile(); var k = o.da || 0, N = o.elenco.length, lista = h('ol', { class: 'alg-ps' }), sotto = h('div'), bI = L.pulsante('◀ Indietro', function () { vai(k - 1); }), bA = L.pulsante('Avanti ▶', function () { vai(k + 1); }, { classe: 'pri' }), bT = L.pulsante('Tutti', function () { vai(N); }), dove = h('span', { class: 'lb-um' }), voce = h('div', { 'data-annuncia': '', class: 'fbk', style: 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0' });
 function vai(n, muto) { n = Math.max(0, Math.min(N, n)); var av = n > k; k = n; mostra(); if (!muto && o.onPasso) o.onPasso(k, av); if (!muto && comandi.isConnected) aPortata();
  if (!muto && av) voce.textContent = 'Passo ' + k + ': ' + lista.children[k - 1].textContent; }
 /* scorre il meno possibile perché si vedano i pulsanti e, se ci sta, anche l'inizio dell'ultimo passo (i margini sono quelli di .alg-pc2) */
 function aPortata() {
  var c = comandi.getBoundingClientRect(), u = k ? lista.children[k - 1].getBoundingClientRect() : c, s = getComputedStyle(comandi), min = c.bottom - g.innerHeight + parseFloat(s.scrollMarginBottom), max = u.top - parseFloat(s.scrollMarginTop), y = Math.max(min, Math.min(max, 0)); if (Math.abs(y) > 1) g.scrollBy({ top: y, behavior: L.quieto() ? 'auto' : 'smooth' });
 }
 function mostra() {
  lista.innerHTML = '';
  o.elenco.forEach(function (p, i) {
   var li = h('li', { class: i < k ? 'fatto' + (i === k - 1 ? ' ultimo' : '') : i === k ? 'ora' : '' }, [h('span', { class: 't', html: p.t })]);
   if (i < k) li.appendChild(h('div', { class: 'ris', html: '<div class="cal">' + (typeof p.r === 'function' ? p.r() : p.r) + '</div>' }));
   if (i === k && p.chiedi) li.appendChild(chiedi(p.chiedi));
   lista.appendChild(li);
  });
  bI.disabled = !k; bA.disabled = bT.disabled = k >= N; dove.textContent = 'Passo ' + k + ' di ' + N; sotto.innerHTML = k >= N && o.chiusa ? '<p class="lb-nt" style="color:var(--tx)">' + (typeof o.chiusa === 'function' ? o.chiusa() : o.chiusa) + '</p>' : '';
 }
 function chiedi(c) {
  var es = h('div', { class: 'fbk' }), cam = campiRisposta(c, prova);
  function prova() { var v = verifica(c.forma, cam.val(), c.att); es.className = 'fbk ' + (v.ok ? 'si' : 'no'); es.innerHTML = ''; es.appendChild(h('b', { class: 'e', text: v.msg || (v.ok ? '✅ Giusto' : 'Non ancora: ' + (c.aiuto || 'ricontrolla i conti, oppure premi Avanti per vedere il passaggio.')) })); if (v.ok) setTimeout(function () { if (lista.contains(es)) vai(k + 1); }, 650); }
  return h('div', { class: 'alg-cg' }, [cam.el, h('div', { class: 'lb-riga', style: 'margin:3px 0' }, [L.pulsante('Verifica', prova)]), es]);
 }
 mostra(); var comandi = h('div', { class: 'lb-riga alg-pc2' }, [bI, bA, bT, dove]);
 return { el: h('div', {}, [lista, comandi, sotto, voce]), vai: vai, ora: function () { return k; } };
}

/* ---------------------------------------------------------------- domande a caso ("Prevedi") */
/* o = {tipi: [[id, nome]], genera(tipo) → d, mostra(d): prepara la figura coperta, svela(d, ok), onEsito(d, ok), avviso}
 * d = {tipo, testo, opz: [testi], ok: indice} oppure {testo, forma, att, sol, etichetta}; in più spiega (HTML). Con opz e poi: la risposta giusta apre una seconda domanda. */
function quiz(o) {
 stile(); var tipo = '', box = h('div'), punti = { ok: 0, tot: 0 }, conto = h('p', { class: 'alg-pt' }), ora = null;
 var m = L.menu({ nome: 'Domande su', opzioni: [['', 'un po’ di tutto']].concat(o.tipi), val: '', onch: function (v) { tipo = v; nuova(); } });
 function nuova() {
  var t = tipo || o.tipi[Math.floor(Math.random() * o.tipi.length)][0], d = o.genera(t); d.tipo = d.tipo || t; ora = d; d.chiusa = false; box.innerHTML = ''; o.mostra(d); box.appendChild(domanda(d));
 }
 function esito(d, ok) { if (d.chiusa) return; d.chiusa = true; punti.tot++; if (ok) punti.ok++; conto.textContent = 'In questa sessione: ' + punti.ok + ' giuste su ' + punti.tot; if (o.onEsito) o.onEsito(d, ok); if (o.svela) o.svela(d, ok); }
 function domanda(d) {
  if (!d.opz) return rispondi({ testo: d.testo, forma: d.forma, att: d.att, sol: d.sol, etichetta: d.etichetta, coord: d.coord, righe: d.righe, colonne: d.colonne, vuote: d.vuote, esempio: d.esempio, uguale: d.uguale, spiega: d.spiega, onEsito: function (ok) { esito(d, ok); }, altra: nuova });
  return L.domanda({ testo: d.testo, opzioni: d.opz.map(function (t, i) { return [i, t]; }), giusta: d.ok, spiega: d.poi ? function (s) { return s === d.ok ? d.poi.prima || '' : d.spiega || ''; } : d.spiega, altra: d.poi ? null : nuova, dopo: function (ok, s) {
   if (d.poi && ok) { box.appendChild(rispondi({ testo: d.poi.testo, forma: d.poi.forma, att: d.poi.att, sol: d.poi.sol, etichetta: d.poi.etichetta, spiega: d.spiega, onEsito: function (ok2) { esito(d, ok2); }, altra: nuova })); return; }
   esito(d, ok, s); if (d.poi) box.appendChild(h('div', { class: 'lb-riga' }, [L.pulsante('Un’altra domanda →', nuova, { classe: 'pri' })]));
  } });
 }
 return { el: h('div', {}, [m.el, conto, box]), nuova: nuova, ora: function () { return ora; }, aperta: function () { return !!ora && !ora.chiusa; } };
}

/* elenco di numeri esatti con il loro nome: [[nome HTML, valore HTML]] */
function dati(R) { return '<dl class="alg-dl">' + R.filter(Boolean).map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>'; }
/* i vettori di una base contati uno per uno: P = [{s: 'u₁', c: 'k' | 'r' | 'x' | ''}], k = finisce in 0 (oro), r = conta nel rango (verde), x = da scoprire, '' = posto vuoto; letto = come si legge */
function caselle(P, letto) { return '<span class="alg-dm" role="img" aria-label="' + letto + '">' + P.map(function (p) { return '<i class="' + (p.c || 'v') + '">' + (p.s || '') + '</i>'; }).join('') + '</span>'; }
CSS += '.alg-dm{display:inline-flex;gap:3px;vertical-align:middle;margin-left:8px}.alg-dm i{font-style:normal;font-weight:700;min-width:24px;height:23px;line-height:21px;padding:0 2px;border:1px dashed #6d779c;border-radius:5px;text-align:center;font-size:.86rem;color:var(--mu);box-sizing:border-box}.alg-dm .k{border:1px solid #ffd24a;color:#ffd24a;background:#ffd24a1f}.alg-dm .r{border:1px solid #5fdca0;color:#8ff0c0;background:#5fdca01f}';
/* L.banco che, quando il modo cambia da un pulsante più in basso (o da tastiera) e l'inizio del pannello è fuori dallo schermo, torna all'inizio del laboratorio */
function banco(el, o) {
 var f = o.onModo, b; if (f) o.onModo = function (id) { f(id); inVista(); }; b = L.banco(el, o); return b;
 function inVista() {
  g.scrollTo({ left: g.scrollX, top: g.scrollY, behavior: 'instant' }); // ferma uno scorrimento ancora in corso (quello di "Avanti")
  var m = b.el.querySelector('.lb-modi'), r = m && m.getBoundingClientRect(), sopra1 = r && r.width && g.document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!r || !r.width || sopra1 && m.contains(sopra1)) return;
  b.el.style.scrollMarginTop = 'var(--lb-top, 8px)'; b.el.scrollIntoView({ block: 'start', behavior: L.quieto() ? 'auto' : 'smooth' });
 }
}
/* altezza da lasciare libera attorno alla figura (o.riserva di AlgPiano e AlgSpazio): la striscia sopra, i comandi sotto e, sul computer, quello che sta in cima
 * alla pagina: così figura e comandi si vedono tutti senza scorrere. A schermo intero la striscia l'ha già contata Lab. b = Lab.banco */
function riserva(b, sopra, sotto) {
 var testa = b.el.querySelector('.lb-testa'), y = 0; if (b.el.closest('.lb-pieno')) return 22 + sotto.offsetHeight;
 if (g.innerWidth >= 860) y = b.el.getBoundingClientRect().top + g.pageYOffset + (testa ? testa.offsetHeight + 8 : 0) - (parseFloat(getComputedStyle(b.el).getPropertyValue('--lb-top')) || 8); return 16 + sopra.offsetHeight + sotto.offsetHeight + Math.max(0, Math.min(150, y));
}
/* striscia sopra la figura (.alg-alto: matrice a sinistra, che cosa vuol dire a destra), etichette (.alg-tag), figura con i comandi attaccati (.alg-figk, .alg-cmk), avviso al posto della figura (.alg-vuoto) */
CSS += '.alg-alto{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:0 30px;margin:0 0 6px}.alg-pal{margin:0 0 8px}.alg-alto .alg-pal{margin:0;flex:0 1 auto;min-width:0}.alg-esi{margin:0;flex:0 1 310px;min-height:4.6em;line-height:1.45;display:flex;flex-direction:column;justify-content:center}.alg-esi b{color:var(--tx)}.alg-esi .pos{color:var(--mu);font-size:.95rem}.alg-vuoto{color:var(--mu);text-align:center;padding:14px 10px;margin:0}.alg-figk{display:flex;flex-direction:column}.alg-figk>.alg-leg{order:3}.alg-figk>.alg-cmk{order:2}' +
 '.alg-tag{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin:2px 0 6px;min-height:26px;padding:0;list-style:none}.alg-tag li{border:1px solid var(--bd2);border-radius:999px;padding:1px 10px;font-size:.88rem;color:var(--mu)}.alg-tag li.si{border-color:var(--ok);color:#c9f7df}.alg-tag li.no{border-color:var(--rv);color:#ffc48f}@media(max-width:859px) and (min-height:560px){.alg-figk{display:contents}}@media(max-width:700px){.alg-esi{flex:1 1 100%;min-height:3em;text-align:center}}';
/* due figure affiancate, dominio e codominio (.alg-coppia, .alg-rq, .alg-rt); sul telefono restano piccole e in vista, con .alta una sotto l'altra e grandi */
CSS += '.alg-coppia{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 12px}.alg-coppia.sola{grid-template-columns:minmax(0,1fr)}.alg-rq{min-width:0}.alg-vs{margin:0 14px;color:var(--mu)}.alg-rt{margin:0 0 4px;text-align:center;font-weight:700;color:var(--tx);font-size:.95rem}.alg-coppia .alg-pc,.alg-gr,.alg-figk.vuota>.alg-coppia,.alg-figk.vuota>.alg-gr{display:none}.alg-leg2{order:3;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 12px}' +
 '@media(max-width:859px) and (min-height:560px){.alg-coppia{position:sticky;top:0;z-index:4;gap:0 6px;background:var(--bg);padding-bottom:4px}.alg-coppia .lb-scena{position:static;box-shadow:none}}@media(max-width:859px){.alg-coppia .lb-barra{display:none}.alg-coppia.alta{position:static;grid-template-columns:minmax(0,1fr);gap:10px}.alg-coppia.alta .lb-barra{display:flex}.alg-gr{display:block;text-align:center;margin:8px 0 0}}';
/* striscia di una riga sola (.alg-tr), ▶ con il suo cursore (.alg-via), menu e numeri affiancati (.alg-due), scelta di che cosa guardare (.alg-tema) */
CSS += '.alg-tr{min-height:88px}.alg-tr .alg-pal{white-space:nowrap}.alg-tr .alg-esi{flex:0 1 auto;max-width:560px;min-height:0}.alg-tr .alg-tag{justify-content:flex-start;margin:5px 0 0}.alg-via{display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 16px;align-items:center;margin:8px 0 0}.alg-via .lb-b{min-width:126px}.alg-via .lb-cur,.alg-via .alg-lam{margin:0}.alg-due{display:flex;flex-wrap:wrap;gap:4px 18px;align-items:flex-start}.alg-due>div:first-child{flex:1 1 190px;min-width:0}.alg-due .lb-campo{display:block}.alg-due .lb-campo label{display:block;max-width:none;margin:0 0 3px}.alg-due .lb-campo select{width:100%}.alg-due .alg-ca{margin:0}.alg-due table.alg-mat{margin:0}.alg-tema .lb-seg{margin:0 0 6px}' +
 '@media(max-width:700px){.alg-tr{min-height:0}.alg-tr .alg-esi{min-height:74px}.alg-tr .alg-tag{justify-content:center}.alg-via{gap:2px 10px}.alg-via .lb-b{min-width:118px}}';
CSS += '.alg-lett .lb-lett dd,.alg-lett .lb-lett dt{white-space:normal;overflow:visible}.alg-lett .lb-lett dd,.alg-dl dd,.alg-dl dt,.alg-ps .cal{overflow-wrap:anywhere;min-width:0}.alg-lett .lb-lett{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}.alg-dl{margin:0}.alg-dl>div{display:flex;gap:4px 12px;flex-wrap:wrap;justify-content:space-between;padding:5px 0;border-top:1px solid var(--bd)}.alg-dl>div:first-child{border-top:0}.alg-dl dt{color:var(--mu);font-size:.93rem}.alg-dl dd{margin:0;font-weight:600;font-variant-numeric:tabular-nums;text-align:right}';

/* riga sopra la figura dei laboratori sui sottospazi: scrivi([che cosa si vede, che cosa vuol dire, [[classe, etichetta]]]). In Guidato lo stesso posto è della matrice (AlgRighe.guida) */
function testata(b) {
 stile(); var palco = h('div', { class: 'alg-pal', style: 'display:none' }), dice = h('div', { class: 'alg-esi' }), alto = h('div', { class: 'alg-alto alg-tr alg-ts' }, [palco, dice]); b.sx.appendChild(alto);
 return { el: alto, palco: palco, dice: dice, guidata: function (si) { alto.classList.toggle('alg-ts', !si); alto.classList.toggle('alg-tm', si); },
  scrivi: function (r) { dice.innerHTML = '<div class="r1">' + r[0] + '</div><div class="r2">' + r[1] + '</div>' + (r[2].length ? '<ul class="alg-tag" aria-label="Proprietà">' + r[2].map(function (t) { return '<li class="' + t[0] + '">' + t[1] + '</li>'; }).join('') + '</ul>' : ''); } };
}
/* .alg-ts, .alg-tm: la testata; .alg-lam: cursori dei coefficienti; .alg-vet: vettori da scrivere, con ✕ */
CSS += '.alg-tr.alg-ts{min-height:58px}.alg-tr.alg-ts .alg-esi{flex:1 1 auto;max-width:none;flex-flow:row wrap;align-items:center;justify-content:center;gap:0 12px;text-align:center}.alg-tr.alg-ts .alg-tag{margin:0;min-height:0;order:1}.alg-ts .r1{font-size:1.08rem}.alg-ts .r2{color:var(--mu);flex:1 1 100%;order:2;min-height:1.45em}.alg-tr.alg-tm{min-height:0;align-items:center}.alg-tr.alg-tm .alg-esi{flex:0 1 230px;text-align:left}.alg-tm .r1{min-height:2.9em;display:flex;align-items:center}' +
 '.alg-lam{display:grid;grid-template-columns:repeat(auto-fit,minmax(168px,1fr));gap:0 20px;margin:6px 0 0}.alg-lam .lb-cur{grid-template-columns:auto minmax(70px,1fr) auto;margin:0}.alg-lam .lb-cur label{min-width:0;font-weight:700}.alg-lam .lb-cur .v{min-width:44px}.alg-lam.lungo{grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}.alg-lam.lungo .lb-cur label{white-space:nowrap}.alg-vet .alg-ca{margin:4px 0}.alg-vet .r>.nm{min-width:32px}.alg-vet .r>.lb-b{margin-left:auto;padding:4px 11px}' +
 '@media(max-width:700px){.alg-tr.alg-ts .alg-esi{min-height:104px;align-content:center}.alg-tr.alg-ts .alg-tag{order:3}.alg-ts .r1{flex:1 1 100%}.alg-ts .r2{min-height:0}.alg-tr.alg-tm .alg-esi{min-height:0;flex:1 1 100%;text-align:center;align-items:center}.alg-tm .r1{min-height:1.6em}.alg-lam{grid-template-columns:1fr 1fr;gap:0 14px}.alg-lam.lungo,.alg-via.piu{grid-template-columns:minmax(0,1fr)}.alg-lam .lb-cur input[type=range]{grid-column:auto;grid-row:auto;height:44px}.alg-lam .lb-cur .v{min-width:36px}.alg-vet .alg-ca input{width:50px}}';

g.AlgBanco = { testata: testata, COL: COL, fq: fq, fv: fv, fraz: fraz, sopra: sopra, radice: radice, fvh: fvh, misura: misura, corto: corto, nome: nome, comb: comb, lin: lin, esteso: esteso, par: par, equazione: equazione, mat: mat, colonna: colonna, meno: meno, verifica: verifica, vettore: vettore, numero: numero, riga: riga, piano: piano, matrice: matrice, rispondi: rispondi, passi: passi, quiz: quiz, caselle: caselle, dati: dati, banco: banco, riserva: riserva, stile: stile };
if (typeof module !== 'undefined') module.exports = g.AlgBanco;
})(typeof window !== 'undefined' ? window : globalThis);
