/* Aiuto per i test delle pagine di teoria (non è un test).
 * conti(html) → { provati, male }: rifà ogni "espressione = numero" scritta per esteso, con frazioni, potenze di 10, ln, log, radici e unità (J/kJ, g/kg, mL/L).
 * prova(blocco) → { U, scritto, t, fine }: carica il sito; scritto(unità, 'testo che finisce con il numero', valore ricalcolato) */
'use strict';
var fs = require('fs'), path = require('path'), g = globalThis; g.window = g;
var DIM = { kJ: ['J', 1000], J: ['J', 1], kcal: ['J', 4184], cal: ['J', 4.184], kg: ['g', 1000], g: ['g', 1], mg: ['g', 0.001], mL: ['L', 0.001], L: ['L', 1], m: ['m', 1], nm: ['m', 1e-9], pm: ['m', 1e-12], mV: ['V', 0.001], V: ['V', 1] };
var UN = /(^|[\s\d)⁰¹²³⁴⁵⁶⁷⁸⁹])(kJ|kcal|cal|J|kPa|Pa|atm|torr|bar|mmHg|mol|mmol|°C|K|kg|mg|g|mL|L|dm³|cm³|m³|m²|nm|pm|mV|V|cm|km|m|s|h|C|A|u|N|Hz|F|M|D|eV|ppm)((?:[·\/](?:\((?:[a-zA-Z°³²·]+)\)|[a-zA-Z°]+[²³]?))*)(?![\wÀ-ù′_(°₀-₉⁺⁻])/g;
var SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function lato(e) { // { v: valore, u: ultima unità semplice, d: cifre decimali dell'ultimo numero, m: scala } oppure null
 var u = ''; e = e.replace(UN, function (_, a, b, c) { u = c ? '' : b; return a; }).trim();
 var perc = /%$/.test(e); e = e.replace(/%$/, '').trim(); if (!e) return null;
 var ap = 0, i, k = 0; for (i = e.length - 1; i >= 0; i--) { if (e[i] === ')') ap++; if (e[i] === '(') { if (ap) ap--; else { e = e.slice(i + 1); break; } } }
 if (ap) return null;
 var esp = 0, dec = /(\d+)(?:,(\d+))?(?:\s*·\s*10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))?$/.exec(e);
 if (dec && dec[3]) esp = +dec[3].replace(/⁻/, '-').replace(/⁺/, '').replace(/[⁰¹²³⁴-⁹]/g, function (c) { return SUP.indexOf(c); });
 var j = e.replace(/[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+(?:˙⁵)?/g, function (z) { return '**(' + z.replace('⁻', '-').replace('⁺', '').replace(/[⁰¹²³⁴-⁹]/g, function (c) { return SUP.indexOf(c); }) + ')'; })
  .replace(/(\d),(\d)/g, '$1.$2').replace(/·/g, '*').replace(/:/g, '/').replace(/\bln\s*(?=[\d(])/g, 'L').replace(/\blog\s*(?=[\d(])/g, 'G').replace(/√\s*(?=[\d(])/g, 'R');
 j = j.replace(/([LGR])(\d+(?:\.\d+)?)/g, '$1($2)').replace(/(^|[(+*\/-]\s*)-\s*(\d+(?:\.\d+)?)\*\*/g, '$1-1*$2**').replace(/(\d|\))\s*(?=[LGR(])/g, '$1*').replace(/\*\*\*/g, '**');
 if (!/^[\d\s.+\-*\/()LGR]+$/.test(j) || !/\d/.test(j) || /\d\s+\d/.test(j)) return null;
 try { k = Function('L', 'G', 'R', '"use strict";return (' + j + ')')(Math.log, Math.log10, Math.sqrt); } catch (er) { return null; }
 return typeof k === 'number' && isFinite(k) ? { v: k, u: u, p: perc, toll: 0.6 * Math.pow(10, esp - (dec && dec[2] ? dec[2].length : 0)) } : null;
}
function conti(html) {
 var p, h = html.replace(/<svg[\s\S]*?<\/svg>/g, '\n').replace(/−/g, '-').replace(/<sup>(-?\d+)<\/sup>/g, function (_, n) { return n.replace('-', '⁻').replace(/\d/g, function (c) { return SUP[c]; }); }).replace(/\^\{(-?\d+)\}/g, function (_, n) { return n.replace('-', '⁻').replace(/\d/g, function (c) { return SUP[c]; }); });
 do { p = h; h = h.replace(/<span class="fx-fr"><span>((?:(?!<span)[\s\S])*?)<\/span><span>((?:(?!<span)[\s\S])*?)<\/span><\/span>/g, '(($1)/($2))'); } while (h !== p);
 h = h.replace(/<\/?(b|i)>/g, '').replace(/<[^>]+>/g, '\n');
 var R = { provati: 0, male: [] };
 h.split(/\n|;|:\s|\.\s|\.$|,\s|\s(?:e|cioè|quindi|contro|oppure|invece)\s/).forEach(function (r) {
  var T = r.split(/[=≃≈]/), i, a, b; if (T.length < 2) return;
  for (i = 0; i + 1 < T.length; i++) {
   var sin = T[i].trim(), des = T[i + 1].trim().replace(/[).,]+$/, function (z) { return (T[i + 1].match(/\(/g) || []).length >= (T[i + 1].match(/\)/g) || []).length ? z.replace(/[.,]/g, '') : z.replace(/[.,]/g, '').replace(')', ''); });
   if (i === 0 && !/[+\-*·\/√l⁰¹²³⁴-⁹]/.test(sin) && T.length === 2 && !/%/.test(des)) { a = lato(sin); b = lato(des); if (!a || !b || a.u === b.u) continue; }
   if (i > 0 && /^\d+$/.test(sin)) { }
   a = lato(sin); b = lato(des); if (!a || !b) continue;
   var x = a.v, y = b.v, t = Math.max(b.toll, 1e-9 * Math.abs(y)), A = DIM[a.u], B = DIM[b.u];
   if (a.p) x /= 100; if (b.p) { y /= 100; t /= 100; }
   if (A && B && A[0] === B[0]) { x *= A[1] / B[1]; }
   R.provati++;
   if (Math.abs(x - y) > t && !(b.p && Math.abs(x / 100 - y) <= t)) R.male.push(r.trim().slice(0, 160) + '  → ' + x.toPrecision(5));
  }
 });
 return R;
}
function carica() {
 if (g.SITO) return; var html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
 (html.match(/<script src="[^"]+"/g) || []).map(function (s) { return s.slice(13, -1); }).filter(function (s) { return !/^js\/(app|testata|tastiera)\.js|core\/testo\.js/.test(s); }).forEach(function (s) { require('../' + s); });
}
function prova(materia, blocco) {
 carica(); var ok = 0, ko = 0, B = g.SITO.byMateria[materia].blocchi.filter(function (b) { return b.id === blocco; })[0];
 var t = function (n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); };
 return { t: t, B: B, fine: function () { console.log(ok + ' PASS, ' + ko + ' FAIL'); process.exitCode = ko ? 1 : 0; },
  scritto: function (u, testo, x, toll) { // il testo sta nella pagina e il suo ultimo numero coincide con x fino all'ultima cifra scritta
   var h = g.TEORIA.parole(B.teoria[u].pezzi), m = /(-?\d+(?:,(\d+))?)(?:\s*·\s*10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))?(?!.*\d)/.exec(testo.replace(/−/g, '-')), e = m[3] ? +m[3].replace('⁻', '-').replace('⁺', '').replace(/[⁰¹²³⁴-⁹]/g, function (c) { return SUP.indexOf(c); }) : 0, y = +m[1].replace(',', '.') * Math.pow(10, e);
   t(u + ': «' + testo + '»', h.indexOf(testo) >= 0 && Math.abs(y - x) <= (toll || 0.5001 * Math.pow(10, e - (m[2] || '').length)), (h.indexOf(testo) < 0 ? 'NON SCRITTO, ' : '') + 'ricalcolato ' + x.toPrecision(6));
  } };
}
module.exports = { conti: conti, carica: carica, prova: prova, lato: lato };
