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

/* vettore: la lettera con la freccia sopra (.fx-v in css/app.css) */
T.vet = function (x) { return '<span class="fx-v">' + x + '</span>'; };
T.fr = function (a, b) { return '<span class="fx-fr"><span>' + a + '</span><span>' + b + '</span></span>'; };
/* disegno largo w (al più 340, così sul telefono le scritte restano leggibili); alt = che cosa si vede */
T.svg = function (w, h, alt, dentro) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(alt) + '" style="max-width:' + Math.round(w * 1.3) + 'px">' + dentro + '</svg>'; };
/* scritta di un disegno; con _ e ^ si fanno pedici ed esponenti: "P°_A", "ΔT_{cr}" */
T.scritta = function (x, y, s, o) {
 o = o || {};
 var t = esc(s).replace(/([_^])(?:\{([^}]*)\}|(.))/g, function (_, k, a, b) { return '<tspan dy="' + (k === '_' ? 4 : -5) + '" font-size="12.5">' + (a || b) + '</tspan><tspan dy="' + (k === '_' ? -4 : 5) + '">\u200b</tspan>'; });
 return '<text x="' + x + '" y="' + y + '" font-size="' + (o.g || 14) + '" fill="' + (o.c || 'var(--tx)') + '" text-anchor="' + (o.a || 'start') + '"' + (o.b ? ' font-weight="700"' : '') + '>' + t + '</text>';
};

/* ---- attrezzi per i disegni: le pagine di teoria di ogni materia usano questi ---- */
var C = T.C = { p: 'var(--p)', d: 'var(--d)', s: 'var(--s)', ok: 'var(--ok)', rv: 'var(--rv)', mu: 'var(--mu)', tx: 'var(--tx)' }, n1 = function (x) { return +x.toFixed(1); };
T.linea = function (x1, y1, x2, y2, c, tr, w) { return '<line x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '" stroke="' + (c || C.tx) + '" stroke-width="' + (w || 2) + '"' + (tr ? ' stroke-dasharray="5 4"' : '') + '/>'; };
T.freccia = function (x1, y1, x2, y2, c, tr) {
 var a = Math.atan2(y2 - y1, x2 - x1), p = function (d) { return n1(x2 - 9 * Math.cos(a + d)) + ',' + n1(y2 - 9 * Math.sin(a + d)); };
 return T.linea(x1, y1, x2 - 5 * Math.cos(a), y2 - 5 * Math.sin(a), c, tr) + '<polygon points="' + n1(x2) + ',' + n1(y2) + ' ' + p(0.42) + ' ' + p(-0.42) + '" fill="' + (c || C.tx) + '"/>';
};
/* curva t → [x, y] in punti del disegno; arco di centro (x, y), angoli in gradi in senso antiorario */
T.via = function (f, a, b, c, tr, w) { var Q = [], i, p; for (i = 0; i <= 60; i++) { p = f(a + (b - a) * i / 60); Q.push(p[0].toFixed(1) + ',' + p[1].toFixed(1)); } return '<polyline points="' + Q.join(' ') + '" fill="none" stroke="' + (c || C.p) + '" stroke-width="' + (w || 2.5) + '"' + (tr ? ' stroke-dasharray="6 4"' : '') + '/>'; };
T.arco = function (x, y, r, a, b, c, tr, w) { return T.via(function (q) { q *= Math.PI / 180; return [x + r * Math.cos(q), y - r * Math.sin(q)]; }, a, b, c, tr, w); };
/* terreno; corpo rettangolare con scritta, eventualmente ruotato attorno al suo centro (gradi, orario) */
T.suolo = function (x1, x2, y) { return T.linea(x1, y, x2, y, C.mu, 0, 3); };
T.cassa = function (x, y, w, h, t, gr) { var q = T.riq(x, y, w, h, { c: C.tx, f: C.mu, op: 0.25 }) + (t ? T.scritta(x + w / 2, y + h / 2 + 5, t, { a: 'middle' }) : ''); return gr ? '<g transform="rotate(' + gr + ' ' + (x + w / 2).toFixed(1) + ' ' + (y + h / 2).toFixed(1) + ')">' + q + '</g>' : q; };
/* pallina, con una scritta dentro se serve (scura: il colore di fondo delle palline è chiaro) */
T.palla = function (x, y, r, c, t, o) { return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + r + '" fill="' + (c || C.p) + '"' + (o ? ' opacity="' + o + '"' : '') + '/>' + (t ? T.scritta(x, y + 5, t, { a: 'middle', b: 1, c: 'var(--bg)' }) : ''); };
/* rettangolo; o = { c: colore del bordo, f: riempimento, op: opacità del riempimento, r: arrotondamento } */
T.riq = function (x, y, w, h, o) { o = o || {}; return '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="' + (o.r === undefined ? 4 : o.r) + '" fill="' + (o.f || 'none') + '"' + (o.op ? ' fill-opacity="' + o.op + '"' : '') + ' stroke="' + (o.c || 'none') + '" stroke-width="2"/>'; };
/* scritte su più righe, centrate in x */
T.righe = function (x, y, R, o) { o = Object.assign({ a: 'middle', g: 13 }, o); return R.map(function (t, i) { return T.scritta(x, y + i * 17, t, o); }).join(''); };
/* grafico: o = { w, h, titolo, alt, x: [da, a, nome], y: [da, a, nome], tx / ty: [[valore, scritta]], curve: [{ f, c, da, a, tr }], aree: [{ f, g, da, a, c }],
 *  seg: [[x1, y1, x2, y2, colore, tratteggio]], punti: [[x, y, colore]], testi: [[x, y, scritta, opzioni]], sx: margine a sinistra } */
T.grafico = function (o) {
 var W = o.w || 330, H = o.h || 230, sx = o.sx || 34, su = o.titolo ? 34 : 16, giu = o.tx ? 40 : 26, h = '', X = function (v) { return sx + (v - o.x[0]) / (o.x[1] - o.x[0]) * (W - sx - 16); }, Y = function (v) { return H - giu - (v - o.y[0]) / (o.y[1] - o.y[0]) * (H - giu - su); };
 var via = function (f, da, a) { var P = [], i, x; for (i = 0; i <= 80; i++) { x = da + (a - da) * i / 80; P.push(n1(X(x)) + ',' + n1(Y(f(x)))); } return P; };
 (o.aree || []).forEach(function (a) { h += '<polygon points="' + via(a.f, a.da, a.a).concat(via(a.g || function () { return o.y[0]; }, a.da, a.a).reverse()).join(' ') + '" fill="' + a.c + '" fill-opacity=".28"/>'; });
 h += T.freccia(sx, H - giu, W - 8, H - giu) + T.freccia(sx, H - giu, sx, su - 8);
 if (o.titolo) h += T.scritta(W / 2 + 8, 18, o.titolo, { a: 'middle', b: 1 });
 (o.seg || []).forEach(function (s) { h += T.linea(X(s[0]), Y(s[1]), X(s[2]), Y(s[3]), s[4] || C.mu, s[5]); });
 (o.curve || []).forEach(function (c) { h += '<polyline points="' + via(c.f, c.da === undefined ? o.x[0] : c.da, c.a === undefined ? o.x[1] : c.a).join(' ') + '" fill="none" stroke="' + (c.c || C.p) + '" stroke-width="2.5"' + (c.tr ? ' stroke-dasharray="6 4"' : '') + '/>'; });
 (o.punti || []).forEach(function (p) { h += T.palla(X(p[0]), Y(p[1]), 5, p[2] || C.s); });
 (o.tx || []).forEach(function (t) { h += T.linea(X(t[0]), H - giu - 3, X(t[0]), H - giu + 4) + T.scritta(X(t[0]), H - giu + 17, t[1], { a: 'middle', g: 12.5 }); });
 (o.ty || []).forEach(function (t) { h += T.linea(sx - 4, Y(t[0]), sx + 3, Y(t[0])) + T.scritta(sx - 6, Y(t[0]) + 4, t[1], { a: 'end', g: 12.5 }); });
 (o.testi || []).forEach(function (t) { h += T.scritta(X(t[0]), Y(t[1]), t[2], Object.assign({ g: 13 }, t[3])); });
 h += T.scritta(W - 8, H - (o.tx ? 5 : 8), o.x[2], { a: 'end', g: 13, c: C.mu }) + T.scritta(sx + 8, su + 2, o.y[2], { g: 13, c: C.mu });
 return T.svg(W, H, o.alt, h);
};
/* livelli di energia: L = [[x da, x a, y, scritta, colore]], F = [[x, y1, y2, scritta, colore]] in punti del disegno */
T.livelli = function (w, h, alt, L, F, nome) {
 return T.svg(w, h, alt, (nome ? T.freccia(14, h - 12, 14, 14, C.mu) + T.scritta(22, 20, nome, { g: 13, c: C.mu }) : '') + L.map(function (l) { return T.linea(l[0], l[2], l[1], l[2], l[4] || C.tx, 0, 3) + T.scritta((l[0] + l[1]) / 2, l[2] - 9, l[3], { a: 'middle', g: 13 }); }).join('') +
  F.map(function (f) { return T.freccia(f[0], f[1], f[0], f[2], f[4] || C.s) + T.scritta(f[0] + 7, (f[1] + f[2]) / 2 + 4, f[3], { g: 13, c: f[4] || C.s }); }).join(''));
};

/* nomi = titoli dei riquadri diversi per materia, es. { slide: 'Nel libro qualcosa non torna' } (materia.etichette.riquadri) */
T.pezzo = function (x, k, nomi) {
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
 return c('si-te-box si-te-' + x[0], c('si-te-et', '<span aria-hidden="true">' + NOMI[x[0]][0] + '</span> ' + (nomi && nomi[x[0]] || NOMI[x[0]][1])) + '<p>' + x[1] + '</p>');
};
/* chiave = inizio dei nomi dei riquadri che si aprono: "Indietro" li ritrova aperti */
T.html = function (pezzi, chiave, nomi) { return '<div class="si-te">' + pezzi.map(function (x, i) { return T.pezzo(x, chiave + '-' + i, nomi); }).join('') + '</div>'; };
/* solo le parole, per la ricerca e per i test */
T.parole = function (pezzi) { return T.html(pezzi, '').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' '); };
})(typeof window !== 'undefined' ? window : globalThis);
