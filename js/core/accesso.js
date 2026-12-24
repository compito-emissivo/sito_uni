/* Rete di sicurezza per tastiera e lettori di schermo: vale per ogni pagina e per ogni laboratorio, senza che debbano saperlo.
 * Quello che un laboratorio dichiara da sé (label, aria-label, role, tabindex) vince sempre: qui si riempiono solo i vuoti.
 *  - nome ai campi, cursori e menu che non ce l'hanno (il testo scritto accanto), ai pulsanti con un solo simbolo, ai disegni;
 *  - i cursori si leggono come sono scritti accanto ("2,5 m/s", non "25");
 *  - gli esiti (.fbk .fb .err [data-annuncia]) vengono letti; da codice: SITO.annuncia(testo);
 *  - quando un pannello si ridisegna il fuoco torna dov'era, invece di ripartire dall'inizio della pagina;
 *  - data-tasti="frecce = gira · 0 = vista iniziale": l'elenco compare sotto il disegno quando ci si arriva con la tastiera;
 *  - le zone che scorrono si raggiungono con la tastiera.
 * Funzioni pure (nome, simbolo, unita, valore, annuncio) controllate in tests/accesso_test.js; il resto con strumenti/accessibilita.js. */
(function (g) {
'use strict';
var A = {}, D = g.document;

/* ---------- testi (funzioni pure) ---------- */
/* testo accanto a un campo → nome: via i due punti e gli uguali finali, via il valore mostrato ("Carica: 0" → "Carica") */
A.nome = function (s) {
 s = String(s || '').replace(/\s+/g, ' ').trim()
  .replace(/\s*[:=]\s*[−+-]?\d[\d.,·×^⁰¹²³⁴⁵⁶⁷⁸⁹⁻\s]*[^\s\d]{0,8}$/, '').replace(/[\s:;,=·→|]+$/, '').replace(/^[\s:;,=·→|]+/, '');
 if (!/[A-Za-zÀ-ÖØ-öø-ÿ\u0370-\u03ff]/.test(s) || /^(oppure|o|e|ed|con|scegli)$/i.test(s)) return '';
 return s.length > 90 ? s.slice(0, 88).replace(/\s+\S*$/, '') + '…' : s;
};
/* pulsanti fatti di un solo simbolo */
var SIMBOLI = { '+': 'Aumenta', '−': 'Diminuisci', '-': 'Diminuisci', '–': 'Diminuisci', '×': 'Togli', '✕': 'Togli', '✖': 'Togli', '▶': 'Avvia', '►': 'Avvia', '⏸': 'Pausa', '⏹': 'Ferma', '↻': 'Ricomincia', '↺': 'Azzera', '⟲': 'Azzera', '⟳': 'Ricomincia', '◀': 'Indietro', '‹': 'Precedente', '›': 'Successivo', '←': 'Sinistra', '→': 'Destra', '↑': 'Su', '↓': 'Giù', '▲': 'Su', '▼': 'Giù', '⏮': 'Inizio', '⏭': 'Fine' };
A.simbolo = function (s) { return SIMBOLI[String(s || '').replace(/[\s\ufe0f]/g, '')] || ''; };
/* unità scritta subito dopo un campo: " mol", "g (±1 %)" → "mol", "g"; altrimenti niente */
A.unita = function (s) {
 var m = /^\s*(mol\/L|mol|mmol|g\/mol|kg\/mol|g\/cm³|kg\/m³|mg|kg|g|mL|cm³|dm³|m³|L|atm|kPa|bar|Pa|torr|kJ\/mol|J\/mol|J\/\(mol·K\)|J\/K|kJ|J|eV|K|°C|°|rad\/s²|rad\/s|rad|m\/s²|m\/s|km\/h|km|cm|mm|nm|pm|m|N\/m|N·m|N|W|V|A|min|s|h|Hz|%|u)(?=$|[\s(),;.])/.exec(String(s || ''));
 return m ? m[1] : '';
};
/* "Carica: 0" → "0": valore scritto insieme al nome, prima del cursore */
A.valore = function (s) { var m = /[:=]\s*([−+-]?\d.{0,40})$/.exec(String(s || '').replace(/\s+/g, ' ').trim()); return m ? m[1] : ''; };
/* esito da leggere: senza faccine e simboli, che i lettori di schermo leggono per esteso */
A.annuncio = function (s) { return String(s || '').replace(/[\u2600-\u27bf\u2b00-\u2bff\ufe0f]|[\ud83c-\ud83e][\udc00-\udfff]/g, ' ').replace(/\s+/g, ' ').trim(); };

if (!D) { g.ACCESSO = A; if (typeof module !== 'undefined') module.exports = A; return; }

/* ---------- annunci ---------- */
var CODA = 0;
A.annuncia = function (t) {
 var e = D.getElementById('annuncio'); t = A.annuncio(t); if (!e || !t) return;
 clearTimeout(CODA); e.textContent = '';               // svuotato e riscritto: anche due esiti uguali di fila vengono letti
 CODA = setTimeout(function () { e.textContent = t; }, 60);
};
if (g.SITO) g.SITO.annuncia = A.annuncia;

/* ---------- ultimo gesto: tastiera o puntatore ---------- */
var GESTO = 0, TASTI = false;
A.daTastiera = function () { return TASTI; };
D.addEventListener('keydown', function (e) { if (!/^(Shift|Control|Alt|Meta|CapsLock)$/.test(e.key)) { TASTI = true; GESTO = Date.now(); } }, true);
D.addEventListener('pointerdown', function (e) { if (!e.isTrusted) return; TASTI = false; GESTO = Date.now(); ULT = null; nascondiTasti(); }, true);   // quelli finti sono clic fatti da tastiera (disegni.js)
['click', 'change', 'input'].forEach(function (n) { D.addEventListener(n, function () { GESTO = Date.now(); }, true); });

/* ---------- nomi ---------- */
var CAMPI = 'input:not([type=hidden]),select,textarea', FUOCO = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[tabindex]';
var SALTA = { STYLE: 1, SCRIPT: 1, CANVAS: 1, SELECT: 1, svg: 1, OUTPUT: 1 };
var N = 0;
/* testo accanto troppo lungo per essere il nome: accanto a una casella può esserci una domanda intera, accanto a un menu è una spiegazione */
function lungo(e, t) { return t.length > (e.nodeName === 'INPUT' ? 90 : 64) || /…$/.test(t); }
/* caselle da spuntare: il testo sta dopo */
function dopo(e) { for (var t = '', n = e.nextSibling; n && !(n.nodeType === 1 && (n.matches(CAMPI + ',button,br') || n.querySelector(CAMPI + ',button'))); n = n.nextSibling) t += testoDi(n); return A.nome(t); }
function dentroDi(n) { var t = ''; for (var c = n.firstChild; c; c = c.nextSibling) t += testoDi(c); return t; }
function testoDi(n) { return n.nodeType === 3 ? n.nodeValue : n.nodeType !== 1 || SALTA[n.nodeName] ? '' : dentroDi(n); }
/* testo scritto subito prima di e, nello stesso contenitore, fino al campo precedente: { t, n } */
function prima(e) {
 for (var n = e.previousSibling; n; n = n.previousSibling) {
  if (n.nodeType === 1 && (n.matches(CAMPI) || n.nodeName === 'BUTTON' || n.querySelector(CAMPI + ',button'))) return null;
  var s = testoDi(n).trim(); if (/^[−+-]?\d/.test(s) && n.nodeType === 1 && n.nodeName !== 'LABEL') continue;   // valore del cursore precedente
  var t = A.nome(s); if (t) return { t: t, n: n };
 }
 return null;
}
var RIQUADRI = '.pan,.card,[id^=atlas]';
function titolo(e) {                                      // ultimo titolo prima di e, senza prendere quello di un altro riquadro
 for (var p = e.parentElement; p && p.id !== 'main'; p = p.parentElement) {
  var L = p.querySelectorAll('h2,h3,h4,summary,legend,.tit');
  for (var i = L.length - 1; i >= 0; i--) {
   var h = L[i], q = h.closest(RIQUADRI); if (h.contains(e) || !(h.compareDocumentPosition(e) & 4) || (q && !q.contains(e))) continue;
   var t = A.nome(testoDi(h).replace(/^[★▸▾\s]*(\d+\s*·\s*)?/, '')); if (t) return t;
  }
 }
 var h1 = D.querySelector('#main h1'); return h1 ? A.nome(testoDi(h1)) : '';
}
function cella(e) {                                       // campo in una tabella: intestazioni di riga e colonna, oppure posizione
 var td = e.closest('td,th'); if (!td) return '';
 var tr = td.parentElement, tab = td.closest('table'), righe = Array.prototype.slice.call(tab.rows), r = righe.indexOf(tr), c = td.cellIndex;
 var tx = function (x) { return x && x !== td && !x.querySelector(CAMPI) ? A.nome(testoDi(x)) : ''; };
 var rr = c > 0 ? tx(tr.cells[0]) : '', cc = r > 0 ? tx(righe[0].cells[c]) : '';
 var p = prima(tab) || (tab.parentElement && prima(tab.parentElement)), pre = p && p.t.length <= 64 ? p.t + ', ' : '';
 if (rr || cc) return pre + [rr, cc].filter(Boolean).join(', ');
 // matrice: righe e colonne contate tra le celle da riempire (le parentesi stanno in celle loro)
 var campo = function (x) { return !!x.querySelector(CAMPI); }, F = righe.filter(function (y) { return Array.prototype.some.call(y.cells, campo); });
 return pre + 'riga ' + (F.indexOf(tr) + 1) + ', colonna ' + (Array.prototype.filter.call(tr.cells, campo).indexOf(td) + 1);
}
function haNome(e) { return !!(e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || (e.labels && e.labels.length)); }
function nominaCampo(e) {
 if (haNome(e) && e.getAttribute('aria-label') !== e.siNome) return;
 var p = prima(e), t = '';
 if (p && p.n.nodeName === 'LABEL' && !p.n.htmlFor && !p.n.querySelector(CAMPI)) { if (!e.id) e.id = 'si-c' + (++N); p.n.htmlFor = e.id; e.removeAttribute('aria-label'); return; }
 if (/^(checkbox|radio)$/.test(e.type)) { t = dopo(e); if (t) { e.siNome = t; e.setAttribute('aria-label', t); return; } }
 if (p && lungo(e, p.t)) p = { t: '' };
 for (var x = e, k = 0; !p && k < 2 && x.parentElement && !x.parentElement.matches('td,#main,' + RIQUADRI); k++) { x = x.parentElement; p = prima(x); }
 t = p && !lungo(e, p.t) ? p.t : cella(e);
 if (!t && e.title) t = A.nome(e.title);
 if (!t && e.type === 'text' && e.closest('.qbox')) t = 'La tua risposta';
 if (!t) {
  // nessun testo accanto: titolo del riquadro, con un numero se i campi così sono più d'uno
  var h = titolo(e), box = e.closest(RIQUADRI) || D.getElementById('main'), L = Array.prototype.filter.call(box.querySelectorAll(e.nodeName), function (y) { return y === e || y.siSolo; });
  e.siSolo = 1; var i = L.indexOf(e) + 1, o = e.options && e.options[0] ? e.options[0].text : '', s = e.placeholder || '';
  if (/^(esemp|scegli)/i.test(o)) t = A.nome(o.replace(/…$/, ''));                       // la prima voce del menu dice che cos'è
  else if (s && !/^(es\.|valore|casuale|oppure)/i.test(s)) t = A.nome(s);                // "n", "ρ (g/cm3)": suggerimento usato come nome
  t = (t || (e.nodeName === 'SELECT' ? 'Scelta' : 'Valore') + (i > 1 ? ' ' + i : '')) + (h ? ', ' + h : '');
 } else { var u = e.nextSibling && A.unita(testoDi(e.nextSibling)); if (u && t.indexOf(u) < 0) t += ' (' + u + ')'; }
 e.siNome = t; e.setAttribute('aria-label', t);
}
function nominaPulsante(e) {
 var tx = testoDi(e).trim(), t = ''; if (tx.length > 3 && !e.siNome) return;              // quasi tutti: il nome è il testo
 if (haNome(e) && e.getAttribute('aria-label') !== e.siNome) return;
 if (!tx) {                                                // casella vuota da riempire: la sua posizione nel gruppo
  if (e.querySelector('img[alt],svg[aria-label],title')) return;
  var F = Array.prototype.filter.call(e.parentElement.children, function (y) { return y.nodeName === e.nodeName; }); t = e.title || 'Casella ' + (F.indexOf(e) + 1) + ' di ' + F.length + ', vuota';
 } else if (/^[^A-Za-zÀ-ÖØ-öø-ÿ\u0370-\u03ff\d]{1,3}$/.test(tx)) {
  t = e.title || A.simbolo(tx); if (!t) return;
  if (!e.title) { var p = prima(e), c = p ? null : e.parentElement.querySelector(CAMPI), nm = p ? p.t : c ? c.getAttribute('aria-label') || (c.labels && c.labels[0] && A.nome(testoDi(c.labels[0]))) || '' : ''; if (nm) t += ' ' + nm; }
 }
 if (t) { e.siNome = t; e.setAttribute('aria-label', t); }
 else if (e.siNome) { e.removeAttribute('aria-label'); e.siNome = ''; }       // la casella ora ha un testo suo
}
function nominaDisegno(e) {
 if (e.getAttribute('aria-hidden') === 'true' || e.parentElement.closest('button,a,[role=img],[role=application],[role=slider],[aria-hidden=true]')) return;
 if (e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || (e.nodeName !== 'CANVAS' && e.querySelector('title'))) { if (!e.getAttribute('role')) e.setAttribute('role', 'img'); return; }
 if (e.nodeName !== 'CANVAS' && parseFloat(e.getAttribute('width')) <= 28 && !/%/.test(e.getAttribute('width'))) { e.setAttribute('aria-hidden', 'true'); return; }     // simbolo in mezzo al testo
 var h = titolo(e); e.setAttribute('aria-label', 'Disegno' + (h ? ': ' + h : ''));
 if (!e.getAttribute('role')) e.setAttribute('role', e.nodeName !== 'CANVAS' && e.querySelector('[tabindex],a,[role=button]') ? 'group' : 'img');
}
/* valore di un cursore letto com'è scritto accanto */
function valore(e) {
 for (var n = e.nextElementSibling, k = 0; n && k < 2; n = n.nextElementSibling, k++) {
  if (n.matches(CAMPI + ',button,label')) break;
  var t = dentroDi(n).replace(/\s+/g, ' ').trim();
  if (/\d/.test(t) && t.length < 60) { if (A.valore(t) && n.nextElementSibling && n.nextElementSibling.matches(CAMPI)) break; return leggi(e, t); }   // "Carica: 0" è già il nome del cursore dopo
 }
 var p = e.previousElementSibling; if (p && !p.matches(CAMPI + ',button')) leggi(e, A.valore(dentroDi(p)));
}
function leggi(e, t) { if (t && e.getAttribute('aria-valuetext') !== t) e.setAttribute('aria-valuetext', t); }
/* zone che scorrono senza niente da raggiungere dentro */
function scorrevole(e) {
 if (e.hasAttribute('tabindex') || !(e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1) || !e.clientWidth) return;
 var c = g.getComputedStyle(e); if (!/auto|scroll/.test(c.overflowX + c.overflowY) || e.querySelector(FUOCO)) return;
 e.tabIndex = 0;
 if (!e.getAttribute('role') && e.nodeName !== 'TABLE') e.setAttribute('role', 'group');
 if (!e.getAttribute('aria-label')) e.setAttribute('aria-label', (titolo(e) || 'Contenuto') + ', si scorre');
}
/* svelta = solo i nomi, senza misurare niente: si può fare a ogni fotogramma di un'animazione che riscrive i comandi */
A.sistema = function (r, svelta) {
 var q = function (s, f) { if (r.matches(s)) f(r); Array.prototype.forEach.call(r.querySelectorAll(s), f); };
 if (g.DISEGNI) g.DISEGNI.sistema(r);
 q(CAMPI, nominaCampo); q('button', nominaPulsante); q('canvas,svg', nominaDisegno); q('input[type=range]', valore);
 if (svelta) return;
 q('[id^=atlas] div,table,pre', scorrevole);
 q('[data-tasti]', function (e) { descrivi(e, 'Tasti: ' + e.getAttribute('data-tasti')); if (e === SOTTO) scriviTasti(); });
 q('[data-altrove]', function (e) { descrivi(e, 'Senza mouse: ' + e.getAttribute('data-altrove')); });
};
D.addEventListener('input', function (e) { if (e.target.type === 'range') g.requestAnimationFrame(function () { valore(e.target); }); });

/* ---------- elenco dei tasti di un disegno ---------- */
/* un testo solo per tutti gli elementi con gli stessi tasti: i disegni vengono riscritti di continuo e non devono lasciare descrizioni orfane */
var TESTI = {};
function descrivi(e, t) {
 if (e.siDescr === t) return;
 var L = D.getElementById('si-descrizioni'), vecchio = TESTI[e.siDescr]; if (!L) { L = D.createElement('div'); L.id = 'si-descrizioni'; L.hidden = true; D.body.appendChild(L); }
 if (!TESTI[t]) { var d = D.createElement('div'); d.id = TESTI[t] = 'si-d' + (++N); d.textContent = t; L.appendChild(d); }
 e.siDescr = t; e.setAttribute('aria-describedby', (e.getAttribute('aria-describedby') || '').split(/\s+/).filter(function (x) { return x && x !== vecchio; }).concat(TESTI[t]).join(' '));
}
var TIP = null, SOTTO = null;
function posaTasti() {
 if (!SOTTO || !SOTTO.isConnected) return nascondiTasti();
 var r = SOTTO.getBoundingClientRect(), h = TIP.offsetHeight;
 TIP.style.left = Math.max(8, Math.min(r.left, g.innerWidth - TIP.offsetWidth - 8)) + 'px';
 TIP.style.top = Math.max(8, Math.min(r.bottom + 6, g.innerHeight - h - 8)) + 'px';
}
function scriviTasti() { TIP.textContent = '⌨ ' + SOTTO.getAttribute('data-tasti'); TIP.hidden = false; posaTasti(); }
function nascondiTasti() { if (TIP) TIP.hidden = true; SOTTO = null; }
D.addEventListener('focusin', function (e) {
 var t = e.target.closest && e.target.closest('[data-tasti]');
 if (!t || !TASTI) return nascondiTasti();
 if (!TIP) { TIP = D.createElement('div'); TIP.className = 'si-tasti'; TIP.setAttribute('aria-hidden', 'true'); D.body.appendChild(TIP); }
 SOTTO = t; scriviTasti();
});
D.addEventListener('focusout', nascondiTasti);
g.addEventListener('scroll', function () { if (SOTTO) posaTasti(); }, true);

/* ---------- il fuoco resta dov'era ---------- */
var ULT = null;
function contenitore(e) { return e.closest('[id^=atlas]') || D.getElementById('main'); }
function impronta(e) {
 var box = contenitore(e), L = box.querySelectorAll(e.nodeName), tx = testoDi(e).trim(), n = 0, i = 0, d = e.closest('details[data-k]');
 var j = d ? Array.prototype.indexOf.call(box.querySelectorAll('details[data-k]'), d) : -1;
 for (; i < L.length && L[i] !== e; i++) if (testoDi(L[i]).trim() === tx) n++;
 return { e: e, id: e.id, pr: e.getAttribute('data-premi'), np: Array.prototype.indexOf.call(box.querySelectorAll('[data-premi]'), e), on: e.getAttribute('onclick'), href: e.getAttribute('href'), k: d ? d.getAttribute('data-k') : null, tag: e.nodeName, tx: tx, n: n, i: i, j: j, box: box.id };
}
function usabile(e) { return e && !e.disabled && e.getClientRects().length > 0; }
/* stesso elemento dopo che la pagina è stata riscritta (null se non c'è più) */
function ritrova(u) {
 var box = D.getElementById(u.box) || D.getElementById('main'), x = u.id && D.getElementById(u.id); if (usabile(x)) return x;
 var L = Array.prototype.slice.call(box.querySelectorAll(u.tag)), dentro = function (y) { var d = y.closest('details[data-k]'); return (d ? d.getAttribute('data-k') : null) === u.k; };
 var stesso = function (att, v) { if (!v) return null; var P = L.filter(function (y) { return y.getAttribute(att) === v && usabile(y); }); return P.filter(dentro)[0] || P[0]; };
 x = stesso('onclick', u.on) || stesso('href', u.href); if (x || u.on || u.href) return x || null;
 if (u.np >= 0) { x = box.querySelectorAll('[data-premi]')[u.np]; if (u.pr && !(x && x.getAttribute('data-premi') === u.pr)) x = stesso('data-premi', u.pr) || x; if (usabile(x)) return x; }   // pezzo di un disegno riscritto
 if (u.tag === 'SUMMARY' && u.k) { x = L.filter(dentro)[0]; if (usabile(x)) return x; }
 x = L.filter(function (y) { return testoDi(y).trim() === u.tx; })[u.n]; if (usabile(x)) return x;
 return usabile(L[u.i]) ? L[u.i] : null;
}
/* il primo punto utile dopo quello sparito: l'esito della stessa domanda, il comando che segue, la riga che ne ha preso il posto */
function vicino(u) {
 var box = D.getElementById(u.box) || D.getElementById('main'), DD = u.k ? Array.prototype.slice.call(box.querySelectorAll('details[data-k]')) : [];
 var d = DD.filter(function (y) { return y.getAttribute('data-k') === u.k; })[0];
 var v = d && d.querySelector('.fb'); if (v) { v.tabIndex = -1; return v; }
 if (u.e.isConnected) { var T = Array.prototype.filter.call(box.querySelectorAll(FUOCO), function (y) { return usabile(y) && (u.e.compareDocumentPosition(y) & 4); }); if (T[0]) return T[0]; }
 d = d || DD[Math.min(u.j, DD.length - 1)]; if (d && usabile(d.querySelector('summary'))) return d.querySelector('summary');
 if (!box.hasAttribute('tabindex')) box.tabIndex = -1; return box;
}
A.ricorda = function () { var a = D.activeElement, m = D.getElementById('main'); return a && m && m.contains(a) && a !== m ? impronta(a) : null; };
A.rimetti = function (u) { var x = u && (ritrova(u) || vicino(u)); if (x) x.focus({ preventScroll: true }); return x || null; };
D.addEventListener('focusin', function (e) { var m = D.getElementById('main'); ULT = m && m.contains(e.target) && e.target !== m ? impronta(e.target) : null; });

/* ---------- pagina che cambia: nomi, esiti, fuoco ---------- */
var ESITI = '[id^=atlas] .fbk,[id^=atlas] .fb,[id^=atlas] .err,[data-annuncia]', CAMBIATI = [], PRIMA = [], TA = 0, TN = 0;
function visti() { return Array.prototype.filter.call(D.querySelectorAll(ESITI), function (e) { return e.getClientRects().length && e !== D.activeElement; }); }
/* si leggono gli esiti riscritti sul posto e quelli nuovi, non quelli che c'erano già prima che il pannello si ridisegnasse */
function leggiEsiti() {
 var C = CAMBIATI, V = visti(), testi = V.map(function (e) { return A.annuncio(testoDi(e)); }), resto = PRIMA.slice(), T = []; CAMBIATI = [];
 V.forEach(function (e, k) {
  var t = testi[k], i = resto.indexOf(t); if (i >= 0) resto.splice(i, 1);
  if (t && (i < 0 || C.indexOf(e) >= 0) && T.indexOf(t) < 0 && !V.some(function (x) { return x !== e && x.contains(e); })) T.push(t);
 });
 PRIMA = testi;
 if (T.length && Date.now() - GESTO < 2500) A.annuncia(T.slice(0, 3).join('. ').slice(0, 400));     // solo dopo un gesto, mai da soli
}
D.addEventListener('DOMContentLoaded', function () {
 var main = D.getElementById('main'); if (!main || !g.MutationObserver) return;
 A.sistema(main);
 new g.MutationObserver(function (M) {
  M.forEach(function (m) {
   var t = m.target.nodeType === 3 ? m.target.parentElement : m.target, x = t && m.type !== 'attributes' && t.closest(ESITI); if (x) CAMBIATI.push(x);
   // i pezzi nuovi di un laboratorio hanno subito un nome (diversi riscrivono i comandi a ogni fotogramma); il resto con calma
   if (m.addedNodes.length && t.closest('[id^=atlas]')) Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1 && n.nodeName !== 'X-MAT' && n.isConnected) A.sistema(n, true); });
  });
  if (!TA) TA = setTimeout(function () { TA = 0; leggiEsiti(); }, 150);
  if (!TN) TN = setTimeout(function () { TN = 0; A.sistema(main); }, 80);
  var a = D.activeElement;
  if (ULT && (!a || a === D.body || a === ULT.e) && (!ULT.e.isConnected || ULT.e.disabled)) { var u = ULT; ULT = null; A.rimetti(u); }
 }).observe(main, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'class', 'data-tasti'] });
});
g.ACCESSO = A;
})(typeof window !== 'undefined' ? window : globalThis);
