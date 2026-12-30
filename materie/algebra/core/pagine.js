/* Attrezzi delle pagine di teoria di algebra: scritture e disegni usati da più blocchi.
 * Nei testi: ~v = v con la freccia; [[1 2|3; 4 5|6]] = matrice per righe, | prima dei termini noti, _ = spazio dentro una casella (cos_θ). */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, F = T.freccia, U = {};
/* matrice nel testo; o.c = 1: colonna sola */
U.mat = function (t) {
 var R = t.split(';').map(function (r) { var q = r.split('|'); return { a: q[0].trim().split(/\s+/), b: q[1] ? q[1].trim().split(/\s+/) : [] }; }), n = R[0].a.length, m = R[0].b.length, h = '';
 R.forEach(function (r) { r.a.concat(r.b).forEach(function (x, j) { h += '<span style="' + (m && j === n ? 'border-left:1px solid;padding-left:.5em' : '') + '">' + x.replace('_', ' ') + '</span> '; }); });
 return '<span style="display:inline-grid;grid-template-columns:repeat(' + (n + m) + ',auto);column-gap:' + (n + m > 4 ? '.5em' : '.7em') + ';text-align:center;line-height:1.35;vertical-align:middle;padding:.05em .4em;margin:.15em .1em;border:solid;border-width:0 1.5px;border-radius:.5em">' + h + '</span>';
};
U.V = function V(o) {
 if (typeof o === 'string') return o.indexOf('<svg') === 0 ? o : o.replace(/\[\[([^\]]*)\]\]/g, function (_, t) { return U.mat(t); }).replace(/~(\w)([₀-₉]*[,.;:)]?)/g, function (_, x, y) { return y ? '<span style="white-space:nowrap">' + T.vet(x) + y + '</span>' : T.vet(x); });
 if (Array.isArray(o)) return o[0] === 'es' ? V.passi(o) : o.map(V);
 var r = {}; Object.keys(o).forEach(function (k) { r[k] = V(o[k]); }); return r;
};
/* negli esempi un passo può essere una coppia [conto, perché], come nei passaggi */
U.V.passi = function (o) { return o.map(function (x, i) { return i === 3 ? x.map(function (y) { return U.V(Array.isArray(y) ? y[0] + '<br><span class="si-te-pq">' + y[1] + '</span>' : y); }) : U.V(x); }); };
U.area = function (Q, c, op) { return '<polygon points="' + Q.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '" fill="' + c + '" fill-opacity="' + (op || 0.16) + '" stroke="' + c + '" stroke-width="1.6"/>'; };
U.fr = function (a, b, c, tr) { return F(a[0], a[1], b[0], b[1], c, tr); };
U.li = function (a, b, c, tr, w) { return L(a[0], a[1], b[0], b[1], c, tr, w); };
U.tx = function (p, dx, dy, t, o) { return s(+(p[0] + dx).toFixed(1), +(p[1] + dy).toFixed(1), t, o || {}); };
/* piano cartesiano: centro (ox, oy), unità u; d(p) disegna; giu = spazio lasciato sotto per una scritta */
U.piano = function (w, h, ox, oy, u, alt, d, giu) { return T.svg(w, h, alt, F(8, oy, w - 6, oy, C.mu) + F(ox, h - (giu || 8), ox, 8, C.mu) + s(w - 8, oy + 16, 'x', { a: 'end', c: C.mu, g: 13 }) + s(ox + 7, 18, 'y', { c: C.mu, g: 13 }) + d(function (a, b) { return [ox + a * u, oy - b * u]; })); };
/* spazio in assonometria: x viene verso chi guarda */
U.spazio = function (w, h, ox, oy, u, alt, l, d) {
 var p = function (x, y, z) { return [ox + u * (y - 0.55 * x), oy - u * (z - 0.4 * x)]; }, a = p(l[0], 0, 0), b = p(0, l[1], 0), c = p(0, 0, l[2]), o = p(0, 0, 0);
 return T.svg(w, h, alt, U.fr(o, a, C.mu) + U.fr(o, b, C.mu) + U.fr(o, c, C.mu) + U.tx(a, -4, 16, 'x', { a: 'middle', c: C.mu }) + U.tx(b, -2, 17, 'y', { a: 'middle', c: C.mu }) + U.tx(c, 9, 8, 'z', { c: C.mu }) + d(p));
};
/* matrice disegnata: M righe di scritte, col(i, j) colore, barra = colonna dei termini noti */
U.tab = function (x, y, M, dx, dy, col, barra) {
 var n = M[0].length, h = M.length * dy, w = n * dx, q = function (a, v) { return T.via(function (k) { return [a + v * 6 * Math.sin(Math.PI * k), y + h * k]; }, 0, 1, C.mu, 0, 2); };
 return q(x - 4, -1) + q(x + w + 4, 1) + (barra ? L(x + barra * dx, y + 2, x + barra * dx, y + h - 2, C.mu, 0, 1.2) : '') + M.map(function (r, i) { return r.map(function (t, j) { var c = col && col(i, j); return s(x + dx * (j + 0.5), y + dy * (i + 0.5) + 5, t, { a: 'middle', c: c || C.tx, b: c ? 1 : 0 }); }).join(''); }).join('');
};
g.PAGALG = U;
})(typeof window !== 'undefined' ? window : globalThis);
