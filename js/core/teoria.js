/* Pagine di teoria: da un elenco di pezzi (materie/<materia>/b<N>/teoria.js) all'HTML. Solo funzioni pure: si provano con node.
 * Un pezzo è un vettore [tipo, ...]:
 *  ['h', titolo]                      titolo di paragrafo
 *  ['p', testo]                       capoverso; il testo è HTML, con pedici ed esponenti scritti P_A, X^2 (js/core/testo.js)
 *  ['ul', [testo, ...]]               elenco
 *  ['f', formula, [[simbolo, che cos'è], ...]]     formula in evidenza con la legenda
 *  ['passi', titolo, [[formula, perché], ...]]     ricavare una formula, un passaggio per riga
 *  ['fig', svg, didascalia]           disegno (TEORIA.svg)
 *  ['tab', [intestazioni], [[cella, ...], ...]]    tabella
 *  ['es', titolo, testo, [passo, ...], risultato]  esempio svolto, con lo svolgimento coperto
 *  ['idea' | 'err' | 'slide' | 'int', testo]       riquadri: idea da tenere, errore tipico, che cosa non torna nella slide, integrazione
 *  ['ricorda', [testo, ...]]          da saper dire a libro chiuso
 *  ['prova', [[domanda, risposta], ...]]           domande di controllo, risposta coperta */
(function (g) {
'use strict';
var T = g.TEORIA = {};
var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
var NOMI = { idea: ['💡', 'L’idea'], err: ['⚠️', 'Errore tipico'], slide: ['🔎', 'Nella slide qualcosa non torna'], 'int': ['➕', 'In più rispetto alle slide'] };
T.TIPI = ['h', 'p', 'ul', 'f', 'passi', 'fig', 'tab', 'es', 'idea', 'err', 'slide', 'int', 'ricorda', 'prova'];

T.fr = function (a, b) { return '<span class="fx-fr"><span>' + a + '</span><span>' + b + '</span></span>'; };
/* disegno largo w (al più 340, così sul telefono le scritte restano leggibili); alt = che cosa si vede */
T.svg = function (w, h, alt, dentro) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(alt) + '" style="max-width:' + Math.round(w * 1.3) + 'px">' + dentro + '</svg>'; };
/* scritta di un disegno; con _ e ^ si fanno pedici ed esponenti: "P°_A", "ΔT_{cr}" */
T.scritta = function (x, y, s, o) {
 o = o || {};
 var t = esc(s).replace(/([_^])(?:\{([^}]*)\}|(.))/g, function (_, k, a, b) { return '<tspan dy="' + (k === '_' ? 4 : -5) + '" font-size="12.5">' + (a || b) + '</tspan><tspan dy="' + (k === '_' ? -4 : 5) + '">\u200b</tspan>'; });
 return '<text x="' + x + '" y="' + y + '" font-size="' + (o.g || 14) + '" fill="' + (o.c || 'var(--tx)') + '" text-anchor="' + (o.a || 'start') + '"' + (o.b ? ' font-weight="700"' : '') + '>' + t + '</text>';
};

T.pezzo = function (x, k) {
 var c = function (nome, dentro, tag) { tag = tag || 'div'; return '<' + tag + ' class="' + nome + '">' + dentro + '</' + tag + '>'; };
 switch (x[0]) {
 case 'h': return '<h3 class="si-te-h">' + x[1] + '</h3>';
 case 'p': return '<p>' + x[1] + '</p>';
 case 'ul': return '<ul>' + x[1].map(function (y) { return '<li>' + y + '</li>'; }).join('') + '</ul>';
 case 'f': return c('si-te-f', c('fx-f', x[1]) + (x[2] ? '<dl>' + x[2].map(function (y) { return '<div><dt class="fx-in">' + y[0] + '</dt><dd>' + y[1] + '</dd></div>'; }).join('') + '</dl>' : ''));
 case 'passi': return c('si-te-passi', c('si-te-et', x[1]) + '<ol>' + x[2].map(function (y) { return '<li><div class="fx-f">' + y[0] + '</div><span class="si-te-pq">' + y[1] + '</span></li>'; }).join('') + '</ol>');
 case 'fig': return '<figure class="si-te-fig">' + c('si-te-dis', [].concat(x[1]).join('')) + '<figcaption>' + x[2] + '</figcaption></figure>';
 case 'tab': return c('si-te-tab', '<table><thead><tr>' + x[1].map(function (y) { return y ? '<th scope="col">' + y + '</th>' : '<td></td>'; }).join('') + '</tr></thead><tbody>' + x[2].map(function (r) { return '<tr>' + r.map(function (y, i) { return i ? '<td>' + y + '</td>' : '<th scope="row">' + y + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>');
 case 'es': return c('si-te-es', c('si-te-et', '<span aria-hidden="true">✏️</span> Esempio · ' + x[1]) + '<p>' + x[2] + '</p><details class="si-te-sv" data-k="' + k + '"><summary>Provaci, poi apri lo svolgimento</summary><ol>' + x[3].map(function (y) { return '<li>' + y + '</li>'; }).join('') + '</ol>' + (x[4] ? '<p class="si-te-ris"><b>Risultato:</b> ' + x[4] + '</p>' : '') + '</details>');
 case 'ricorda': return c('si-te-box si-te-ricorda', c('si-te-et', '<span aria-hidden="true">📌</span> Da saper dire a libro chiuso') + '<ul>' + x[1].map(function (y) { return '<li>' + y + '</li>'; }).join('') + '</ul>');
 case 'prova': return '<h3 class="si-te-h">Controlla se hai capito</h3>' + x[1].map(function (y, i) { return '<details class="si-te-sv si-te-dom" data-k="' + k + '-' + i + '"><summary>' + y[0] + '</summary><p>' + y[1] + '</p></details>'; }).join('');
 }
 if (!NOMI[x[0]]) throw new Error('teoria: pezzo sconosciuto ' + x[0]);
 return c('si-te-box si-te-' + x[0], c('si-te-et', '<span aria-hidden="true">' + NOMI[x[0]][0] + '</span> ' + NOMI[x[0]][1]) + '<p>' + x[1] + '</p>');
};
/* chiave = inizio dei nomi dei riquadri che si aprono: "Indietro" li ritrova aperti */
T.html = function (pezzi, chiave) { return '<div class="si-te">' + pezzi.map(function (x, i) { return T.pezzo(x, chiave + '-' + i); }).join('') + '</div>'; };
/* solo le parole, per la ricerca e per i test */
T.parole = function (pezzi) { return T.html(pezzi, '').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' '); };
})(typeof window !== 'undefined' ? window : globalThis);
