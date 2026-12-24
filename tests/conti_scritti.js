/* Aiuto per i test dei laboratori di algebra (non è un test): rilegge i conti scritti in HTML e li rifà in virgola mobile.
 * uguaglianze(html) → {provate, male: [testo]}: ogni "espressione = espressione" fatta solo di numeri (+ − · / ² √ parentesi, vettori) deve essere vera. */
'use strict';
function testo(h) {
 var p; h = String(h).replace(/−/g, '-').replace(/<br>/g, '\n').replace(/<table[\s\S]*?<\/table>/g, '\n');
 do { p = h; h = h.replace(/<span class="alg-fr"[^>]*><span>((?:(?!<span).)*?)<\/span><span>((?:(?!<span).)*?)<\/span><\/span>/g, '(($1)/($2))'); } while (h !== p);
 return h.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}
function valore(e) { // numero o vettore; null se dentro ci sono lettere
 e = e.trim().replace(/✓/g, '').trim(); if (!e || /[a-zA-Zα-ωΑ-Ω‖⟨⟩₀-₉∈]/.test(e.replace(/√/g, ''))) return null;
 // somma o differenza di vettori: (1, 2, 3) - 2(0, 1, 1)
 var Q = [], a = '', l = 0, c, i; for (i = 0; i < e.length; i++) { c = e.charAt(i); if (c === '(') l++; if (c === ')') l--; if (l === 0 && (c === '+' || c === '-') && a.trim() && !/[·*/(]\s*$/.test(a)) { Q.push(a); a = c; } else a += c; } Q.push(a);
 if (Q.length > 1 && Q.some(function (x) { return /,\s/.test(x); })) { var z = Q.map(function (x) { x = x.trim(); var g = x.charAt(0) === '-' ? -1 : 1, y = valore(x.replace(/^[+-]\s*/, '')); return Array.isArray(y) ? y.map(function (w) { return g * w; }) : null; }); return z.some(function (x) { return !x || x.length !== z[0].length; }) ? null : z.reduce(function (p, x) { return p.map(function (w, j) { return w + x[j]; }); }); }
 var v = /^(.*?·\s*)?\(([^()]*(?:\([^()]*(?:\([^()]*\)[^()]*)*\)[^()]*)*,.*)\)$/.exec(e);
 if (v && /,\s/.test(e)) { var k = v[1] ? valore(v[1].replace(/·\s*$/, '')) : 1, P = spezza(v[2]).map(valore); return k === null || P.some(function (x) { return x === null || Array.isArray(x); }) ? null : P.map(function (x) { return x * k; }); }
 var s = e.replace(/(\d),(\d)/g, '$1.$2').replace(/·/g, '*').replace(/²/g, '**2').replace(/√\(/g, 'Math.sqrt(').replace(/√(\d+(?:\.\d+)?)/g, 'Math.sqrt($1)').replace(/(\d|\))\s*(?=Math)/g, '$1*').replace(/(\d|\))\s*\(/g, '$1*('); // 2(3) = 2·3
 if (!/^[\d\s.+\-*/()Mathsqr]+$/.test(s)) return null; s = s.replace(/(^|[(+\-*/\s])-(\d+(?:\.\d+)?)\*\*2/g, '$1-($2**2)');
 try { var x = Function('"use strict";return (' + s + ')')(); return typeof x === 'number' && isFinite(x) ? x : null; } catch (er) { return null; }
}
function spezza(s) { var l = 0, a = '', R = []; s.split('').forEach(function (c) { if (c === '(') l++; if (c === ')') l--; if (c === ',' && l === 0) { R.push(a); a = ''; } else a += c; }); R.push(a); return R; }
function uguale(a, b, t) { if (Array.isArray(a) !== Array.isArray(b)) return false; if (Array.isArray(a)) return a.length === b.length && a.every(function (x, i) { return Math.abs(x - b[i]) <= t * (1 + Math.abs(x)); }); return Math.abs(a - b) <= t * (1 + Math.abs(a)); }
function uguaglianze(h) {
 var R = { provate: 0, male: [] }; testo(h).split(/\n|;|: | e (?=[^)]*=)|, quindi |, cioè /).forEach(function (r) {
  var T = r.split(/([=≈])/), i; for (i = 0; i + 2 < T.length; i += 2) { var a = valore(T[i]), b = valore(T[i + 2]); if (a === null || b === null) continue; R.provate++; if (!uguale(a, b, T[i + 1] === '≈' ? 0.006 : 1e-9)) R.male.push(r.trim()); }
 }); return R;
}
module.exports = { testo: testo, valore: valore, uguaglianze: uguaglianze, spezza: spezza };
