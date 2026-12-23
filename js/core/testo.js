/* Testo dei quesiti → HTML: esclude ogni tag (escape) e trasforma la notazione lineare in pedici ed esponenti veri.
 * SITO.testo('e^{iθ}, m_F,E(A), v_med, e^(−kt)')  ·  i testi in dati.js restano scritti come sono. */
(function (S) {
 'use strict';
 var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
 var P1 = '\\{([^{}]*)\\}';                                   // _{s×t}, _{k−1}
 var P3 = '(?:x²−y²|z²|x²)(?=$|[^\\w])|CM|AB|BC|vdW|CO₂|CO|He|H₂|[A-Z]′?(?:,[A-Z]′?)?|[a-z]×[a-z]|[a-z]+(?=[a-z]_)|[a-z]+′?|[α-ωµ]|\\d+';
 var ped = new RegExp('([^\\s_])_(?:' + P1 + '|(' + P3 + '))', 'g');
 var rel = /([va])_([A-Z]\/[A-Z](?![\w(₀-₉])|[a-z]{4,}\/(?:auto|suolo|aria|acqua|riva))/g; // v_P/S, v_pioggia/suolo: velocità relative
 function sub(_, prima, graffa, p) { return prima + '<sub>' + (graffa !== undefined ? graffa : p) + '</sub>'; }
 S.testo = function (s) {
  var h = esc(s);
  if (h.indexOf('_') < 0 && h.indexOf('^') < 0) return h;
  return h.replace(rel, '$1<sub>$2</sub>').replace(ped, sub).replace(ped, sub)
   .replace(/\^\{([^{}]*)\}/g, '<sup>$1</sup>')
   .replace(/\^\(((?:[^()]|\([^()]*\))*)\)/g, '<sup>$1</sup>')
   .replace(/\^(Δn|[−-]?\d+|[A-Za-zα-ωµ])/g, '<sup>$1</sup>');
 };
 /* Stessa cosa sui testi scritti dai laboratori e dalle pagine: ogni nodo di testo con _ o ^ diventa un nodo con pedici veri.
  * Restano com'erano: campi e <code>, disegni SVG, nomi di file (parola di 3+ lettere prima di _), tutto ciò che sta in [data-grezzo]. */
 var NO = { INPUT: 1, TEXTAREA: 1, SELECT: 1, OPTION: 1, SCRIPT: 1, STYLE: 1, CODE: 1, PRE: 1, TITLE: 1 }, D = window.document;
 function escluso(e) { for (; e && e !== D.body; e = e.parentNode) if (NO[e.nodeName] || e.namespaceURI !== 'http://www.w3.org/1999/xhtml' || (e.hasAttribute && e.hasAttribute('data-grezzo'))) return true; return !e; }
 function nodo(n) {
  var s = n.nodeValue; if (!s || !/\S_[^\s_]|\^/.test(s) || /[A-Za-z]{3}_[A-Za-z]/.test(s) || escluso(n.parentNode)) return;
  var h = S.testo(s); if (h.indexOf('<su') < 0) return;
  var x = D.createElement('x-mat'); x.innerHTML = h; n.parentNode.replaceChild(x, n);
 }
 S.tipografia = function (r) {
  if (r.nodeType === 3) return nodo(r);
  if (r.nodeType !== 1 || !/_|\^/.test(r.textContent)) return;
  var w = D.createTreeWalker(r, 4), L = []; while (w.nextNode()) L.push(w.currentNode);
  L.forEach(nodo);
 };
 if (D && window.MutationObserver) D.addEventListener('DOMContentLoaded', function () {
  S.tipografia(D.body);
  new MutationObserver(function (M) { M.forEach(function (m) { for (var i = 0; i < m.addedNodes.length; i++) if (m.addedNodes[i].parentNode) S.tipografia(m.addedNodes[i]); if (m.type === 'characterData' && m.target.parentNode) nodo(m.target); }); })
   .observe(D.body, { childList: true, subtree: true, characterData: true });
 });
})(window.SITO);
