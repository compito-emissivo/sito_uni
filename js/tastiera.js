/* Tasti rapidi: valgono fuori dai campi di testo e fuori dai laboratori (che hanno i loro), e si spengono dal pannello Aa.
 * La scelta del comando è una funzione pura (TASTIERA.comando) controllata in tests/tastiera_test.js. */
(function (g) {
'use strict';
var K = {}, D = g.document;
/* tasto → comando: { fa: 'cerca' | 'aiuto' | 'risposta' | 'sicura' | 'rivedere' | 'prossima', i } oppure null. domanda = c'è una domanda aperta a cui rispondere */
K.comando = function (tasto, domanda) {
 var t = String(tasto || ''), l = t.toLowerCase();
 if (t === '/') return { fa: 'cerca' };
 if (t === '?') return { fa: 'aiuto' };
 if (!domanda || l.length !== 1) return null;
 if (/[a-e]/.test(l)) return { fa: 'risposta', i: l.charCodeAt(0) - 97 };
 if (/[1-5]/.test(l)) return { fa: 'risposta', i: +l - 1 };
 return l === 's' ? { fa: 'sicura' } : l === 'r' ? { fa: 'rivedere' } : l === 'n' ? { fa: 'prossima' } : null;
};
K.ELENCO = [
 ['Dappertutto', [['/', 'cerca argomenti, laboratori, formule e domande'], ['Tab', 'passa al comando successivo, Maiusc + Tab al precedente'], ['Invio', 'apre o preme quello che è selezionato'], ['Esc', 'chiude menu, suggerimenti e finestre'], ['Alt + ←', 'torna indietro e ritrova la pagina com\'era'], ['Ctrl + Z', 'annulla l\'ultima valutazione o l\'ultima risposta data'], ['?', 'apre questo elenco']]],
 ['In una domanda aperta e nel Ripasso rapido', [['A B C D E', 'risponde (vanno bene anche 1–5)'], ['S', 'segna «Sicura»'], ['R', 'segna «Da rivedere»'], ['N', 'passa alla prossima domanda'], ['Invio', 'dopo la risposta passa alla domanda successiva (Ripasso rapido)']]],
 ['Nei laboratori, sul disegno selezionato', [['← ↑ → ↓', 'spostano la mira o il punto scelto, oppure girano la figura; con Maiusc il passo è più lungo'], ['Invio', 'fa clic dove sta la mira, oppure prende e lascia un punto'], ['P', 'passa al punto o al pezzo successivo'], ['+ −', 'ingrandiscono e rimpiccioliscono'], ['0', 'torna alla vista iniziale'], ['Esc', 'lascia quello che si stava facendo'], ['Tab', 'entra nel disegno: in basso compare l\'elenco dei suoi tasti']]]
];
if (!D) { g.TASTIERA = K; if (typeof module !== 'undefined') module.exports = K; return; }

/* domanda a cui si sta rispondendo: la carta del Ripasso rapido, oppure il riquadro aperto in cui si trova la selezione */
function domanda() { var a = D.activeElement; return D.querySelector('#main .rap .raptop') ? D.querySelector('#main .rap') : a && a.closest ? a.closest('#main details.voce[open]') : null; }
D.addEventListener('keydown', function (e) {
 var t = e.target; if (e.defaultPrevented || e.altKey || (t.closest && t.closest('input:not([type=checkbox]):not([type=radio]),select,textarea,[contenteditable],dialog,[id^=atlas]'))) return;
 if (e.ctrlKey || e.metaKey) { if (!e.shiftKey && /^z$/i.test(e.key) && !D.querySelector('#main [id^=atlas]')) { e.preventDefault(); g.App.annulla(); } return; }      // nei laboratori Ctrl + Z è loro
 if (!g.ASPETTO.get('tasti')) return;
 var q = domanda(), c = K.comando(e.key, !!q), x; if (!c) return;
 if (c.fa === 'cerca') { x = D.getElementById('q'); e.preventDefault(); x.focus(); x.select(); return; }
 if (c.fa === 'aiuto') { e.preventDefault(); K.aiuto(); return; }
 if (c.fa === 'risposta') x = q.querySelectorAll('.opts > button')[c.i];
 else if (c.fa === 'prossima') x = [].filter.call(q.querySelectorAll('.si-pross,.go:not(.ok):not(.rv):not(.alt)'), function (e) { return e.getClientRects().length; })[0];
 else x = q.querySelector(c.fa === 'sicura' ? '.val .b.ok,.due .go.ok' : '.val .b.rv,.due .go.rv');
 if (x && !x.disabled) { e.preventDefault(); x.click(); }
});

/* finestra con l'elenco dei tasti */
K.aiuto = function () {
 var d = D.getElementById('si-aiuto');
 if (!d) {
  d = D.createElement('dialog'); d.id = 'si-aiuto'; d.setAttribute('aria-labelledby', 'si-aiuto-t');
  d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-chiudi]')) d.close(); });
  D.body.appendChild(d);
 }
 d.innerHTML = '<div><div class="si-tit"><h2 id="si-aiuto-t">Tasti rapidi</h2><button type="button" class="b" data-chiudi>Chiudi</button></div>' +
  (g.ASPETTO.get('tasti') ? '' : '<p class="warn">I tasti di una sola lettera sono spenti: si riaccendono dal pannello Aa.</p>') +
  K.ELENCO.map(function (s) { return '<h3>' + s[0] + '</h3><dl>' + s[1].map(function (x) { return '<div><dt>' + (x[0] === 'A B C D E' || /←/.test(x[0]) && x[0].length > 6 && !/Alt/.test(x[0]) ? x[0].split(' ') : [x[0]]).map(function (y) { return '<kbd>' + y + '</kbd>'; }).join(' ') + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>'; }).join('') + '</div>';
 d.showModal();
};
g.TASTIERA = K;
})(typeof window !== 'undefined' ? window : globalThis);
