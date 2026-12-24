/* Aspetto del sito scelto da chi lo usa: grandezza del testo, righe, contrasto, animazioni, tasti rapidi, piani completi in Oggi.
 * Caricato in <head>, prima di tutto il resto: la pagina nasce già con le scelte salvate.
 * Le scelte stanno in localStorage ('sito_uni_aspetto'), separate dai progressi. Con i valori di partenza non cambia nulla.
 * Funzioni pure (pulisci, scala, scalaCss) controllate in tests/aspetto_test.js.
 *
 * Grandezza del testo: css/app.css usa i rem, quindi basta cambiare la grandezza della radice. I laboratori scrivono anche px:
 * solo quando la scelta non è 100%, scalaStili trasforma i loro "font-size:13px" in calc(13px * var(--si-scala)). */
(function (g) {
'use strict';
var A = {}, KEY = 'sito_uni_aspetto', D = g.document;
A.TESTO = [90, 100, 112, 125, 150];
A.BASE = { testo: 100, righe: false, contrasto: false, fermo: false, tasti: true, piani: false };

/* scelte lette da fuori: si tengono solo quelle valide, il resto torna al valore di partenza */
A.pulisci = function (x) {
 var o = {}; x = x && typeof x === 'object' ? x : {};
 for (var k in A.BASE) o[k] = typeof x[k] === typeof A.BASE[k] ? x[k] : A.BASE[k];
 if (A.TESTO.indexOf(o.testo) < 0) o.testo = A.BASE.testo;
 return o;
};
/* grandezza successiva (verso = 1) o precedente (verso = -1), senza uscire dall'elenco */
A.scala = function (testo, verso) { var i = A.TESTO.indexOf(testo); return A.TESTO[Math.max(0, Math.min(A.TESTO.length - 1, (i < 0 ? 1 : i) + verso))]; };
/* "font-size:13px" e "font:600 13px/1.4 x" → stesse misure moltiplicate per --si-scala; ciò che è già calc, em o rem resta com'è */
A.scalaCss = function (css) {
 var m = function (px) { return 'calc(' + px + '*var(--si-scala,1))'; };
 return String(css).replace(/(font-size\s*:\s*)(\d*\.?\d+px)/gi, function (_, a, px) { return a + m(px); })
  .replace(/(font\s*:\s*(?:(?:normal|italic|oblique|bold|bolder|lighter|\d00)\s+)*)(\d*\.?\d+px)/gi, function (_, a, px) { return a + m(px); });
};

var S = null, VEDE = null;
function leggi() { try { return A.pulisci(JSON.parse(g.localStorage.getItem(KEY) || '{}')); } catch (e) { return A.pulisci(null); } }
A.get = function (k) { S = S || leggi(); return k ? S[k] : S; };
A.set = function (k, v) {
 var n = {}, o = A.get(); for (var x in o) n[x] = o[x];
 n[k] = v; S = A.pulisci(n);
 try { g.localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
 A.applica();
};
A.azzera = function () { S = A.pulisci(null); try { g.localStorage.removeItem(KEY); } catch (e) {} A.applica(); };
/* vero se le animazioni vanno evitate: per scelta nel sito o nel sistema operativo */
A.fermo = function () { return A.get('fermo') || !!(g.matchMedia && g.matchMedia('(prefers-reduced-motion:reduce)').matches); };

A.applica = function () {
 if (!D) return;
 var o = A.get(), h = D.documentElement, si = function (n, v) { if (v) h.setAttribute(n, ''); else h.removeAttribute(n); };
 h.style.fontSize = o.testo === 100 ? '' : o.testo + '%';
 if (o.testo === 100) h.style.removeProperty('--si-scala'); else h.style.setProperty('--si-scala', o.testo / 100);
 si('data-righe', o.righe); si('data-contrasto', o.contrasto); si('data-fermo', o.fermo);
 // gli stili dei laboratori arrivano mentre si naviga (nella testa della pagina o nel laboratorio): si seguono solo se servono
 if (VEDE) { VEDE.disconnect(); if (o.testo !== 100) VEDE.observe(h, { childList: true, subtree: true }); }
 A.scalaStili(h);
 D.dispatchEvent(new g.CustomEvent('aspetto'));
};
/* stili scritti dai laboratori dentro la pagina (<style> e attributi style): una volta sola, e solo se il testo non è al 100% */
A.scalaStili = function (r) {
 if (A.get('testo') === 100 || r.nodeType !== 1) return;
 var L = function (sel) { return (r.matches(sel) ? [r] : []).concat(Array.prototype.slice.call(r.querySelectorAll(sel))); };
 L('style').forEach(function (s) { if (s.siScala || !s.textContent) return; s.siScala = 1; var n = A.scalaCss(s.textContent); if (n !== s.textContent) s.textContent = n; });
 L('[style*="font"]').forEach(function (e) {
  if (e.siScala || e.namespaceURI !== 'http://www.w3.org/1999/xhtml') return; e.siScala = 1;
  if (/^\d*\.?\d+px$/.test(e.style.fontSize)) e.style.fontSize = 'calc(' + e.style.fontSize + '*var(--si-scala,1))';
 });
};

if (D) {
 if (g.MutationObserver) VEDE = new g.MutationObserver(function (M) { M.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, A.scalaStili); }); });
 A.applica();
 // la stessa scelta vale nelle altre schede aperte del sito
 g.addEventListener('storage', function (e) { if (e.key === KEY) { S = null; A.applica(); } });
}
g.ASPETTO = A;
if (typeof module !== 'undefined') module.exports = A;
})(typeof window !== 'undefined' ? window : globalThis);
