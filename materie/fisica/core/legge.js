/* FisLab.formula: una formula scritta in una riga ("T = m g (3 − 2 cos θ₀)") disegnata con frazioni e radici vere e, se serve, con una grandezza in evidenza.
 *   F.formula.html(testo, segna)   segna = simbolo da mettere in evidenza ('θ₀'); restituisce html con le marcature che MATE sa leggere (.fx-fr, .fx-rt, <sub>, <sup>)
 *   F.formula.nota(testo, segna)   testo con dentro formule tra $...$: "finché $tan θ ≤ μ_s$"
 *   F.formula.parla(html)          la stessa formula anche a parole, per chi ascolta la pagina
 *   F.formula.simboli(testo)       nomi dei simboli che ci sono, in forma unica ('v₀' e 'v_{0}' → 'v_0')
 *   F.formula.simbolo(cursore)     il simbolo di un cursore: `sim`, se c'è, oppure quello che si legge nel suo nome ("massa m₁")
 * Come si scrive: lettere separate da spazi, una per grandezza (m g sin θ); pedici v₀, μ_s, v_{max}; esponenti ², ³, ^(−k t); √(...), |...|, sin, cos, tan, ln, anche sin²θ e sin 2θ.
 * Con / tutto il prodotto che viene prima sta sopra e il fattore che viene dopo sta sotto: m v₀²/(2 g). {h/R} = una grandezza sola, scritta come rapporto.
 * Che ogni formula dia gli stessi numeri del laboratorio lo controlla tests/lab_fisica_prova.js, rileggendo quello che c'è scritto nella pagina. */
(function (g) {
'use strict';
var F = g.FisLab || (typeof require !== 'undefined' ? require('./lab.js') : null);
var PICCOLI = { 'ₓ': 'x', 'ₐ': 'a', 'ₑ': 'e', 'ₙ': 'n', 'ₜ': 't', 'ₛ': 's', 'ₘ': 'm', 'ᵤ': 'u' }, GIU = '₀₁₂₃₄₅₆₇₈₉', SU = '⁰¹²³⁴⁵⁶⁷⁸⁹', MEZZI = { '½': '12', '⅓': '13', '⅔': '23', '¼': '14', '¾': '34' };
var PEZZO = /(sin|cos|tan|ln)(?![a-z])|\d+(?:,\d+)?|[½⅓⅔¼¾]|\{[^{}]+\}|Δ?[A-Za-zα-ωΑ-Ω]′*(?:[₀-₉ₐₑₓₘₙₛₜᵤ]+|_\{[^{}]*\}|_[A-Za-z0-9])?′*|[⁰¹²³⁴-⁹]+|[−+·\/()|√=≤≥<>°^]/g;

/* nome unico di un simbolo: base, pedice dopo _, apici in fondo */
function nome(s) { var ap = (s.match(/′/g) || []).join(''); return s.replace(/′/g, '').replace(/_?\{([^{}]*)\}/, function (x, p) { return x[0] === '_' ? '_' + p : p; }).replace(/[₀-₉ₐₑₓₘₙₛₜᵤ]+$/, function (x) { return '_' + x.split('').map(function (c) { return PICCOLI[c] || GIU.indexOf(c); }).join(''); }) + ap; }

/* ---------- testo → albero ---------- */
function albero(t) {
 var L = [], i = 0, da = 0, m, chiudi = 0; PEZZO.lastIndex = 0;
 while ((m = PEZZO.exec(t))) { if (t.slice(da, m.index).trim()) throw new Error('«' + t + '»: non capisco «' + t.slice(da, m.index) + '»'); L.push({ t: m[0], f: !!m[1], sp: m.index > da }); da = PEZZO.lastIndex; }
 if (t.slice(da).trim()) throw new Error('«' + t + '»: non capisco «' + t.slice(da) + '»');
 function c() { return i < L.length ? L[i].t : ''; }
 function vuole(x) { if (c() !== x) throw new Error('«' + t + '»: manca «' + x + '» prima di «' + c() + '»'); i++; }
 function semplice(x) { return /^[\d½⅓⅔¼¾]/.test(x) ? { n: 'num', v: x } : { n: 'sim', v: x }; }
 function lettera() { return i < L.length && !L[i].f && /^[\dA-Za-zα-ωΑ-Ω½⅓⅔¼¾{]/.test(L[i].t); }
 function esponente(x) {
  while (true) {
   if (/^[⁰¹²³⁴-⁹]/.test(c())) { x = { n: 'pot', x: x, e: { n: 'num', v: c().split('').map(function (k) { return SU.indexOf(k); }).join('') } }; i++; }
   else if (c() === '^') { i++; if (c() === '(') { i++; x = { n: 'pot', x: x, e: somma() }; vuole(')'); } else x = { n: 'pot', x: x, e: semplice(L[i++].t) }; }
   else if (c() === '°') { i++; x = { n: 'gradi', x: x }; } else return x;
  }
 }
 function fattore() {
  var x, k = L[i]; if (!k) throw new Error('«' + t + '»: finisce troppo presto');
  if (k.f) { i++; x = { n: 'fun', f: k.t }; if (/^[⁰¹²³⁴-⁹]/.test(c())) { x.e = c().split('').map(function (z) { return SU.indexOf(z); }).join(''); i++; } if (c() === '(') { i++; x.x = { n: 'par', x: somma() }; vuole(')'); return x; }
   if (!lettera()) throw new Error('«' + t + '»: ' + k.t + ' di che cosa?'); var A = []; do { A.push(semplice(L[i++].t)); } while (lettera() && !L[i].sp); x.x = A.length > 1 ? { n: 'pro', L: A } : A[0]; return x; }
  if (k.t === '(') { i++; x = { n: 'par', x: somma() }; vuole(')'); return esponente(x); }
  if (k.t === '|') { i++; chiudi++; x = { n: 'abs', x: somma() }; chiudi--; vuole('|'); return esponente(x); }
  if (k.t === '√') { i++; if (c() === '(') { i++; x = { n: 'rad', x: somma() }; vuole(')'); } else x = { n: 'rad', x: semplice(L[i++].t) }; return x; }
  if (!lettera()) throw new Error('«' + t + '»: «' + k.t + '» fuori posto'); i++; return esponente(semplice(k.t));
 }
 function termine() {
  var P = [fattore()], x; while (true) {
   if (c() === '·') { i++; P.push(fattore()); } else if (c() === '/') { i++; x = fattore(); P = [{ n: 'fra', a: P.length > 1 ? { n: 'pro', L: P } : P[0], b: x }]; }
   else if (lettera() || (i < L.length && (L[i].f || c() === '(' || c() === '√' || (c() === '|' && !chiudi)))) P.push(fattore()); else return P.length > 1 ? { n: 'pro', L: P } : P[0];
  }
 }
 function somma() { var S = [], s = '+'; if (c() === '−' || c() === '+') s = L[i++].t; S.push({ s: s, x: termine() }); while (c() === '+' || c() === '−') { s = L[i++].t; S.push({ s: s, x: termine() }); } return S.length === 1 && S[0].s === '+' ? S[0].x : { n: 'som', L: S }; }
 function relazione() { var R = [somma()], o = []; while (/^[=≤≥<>]$/.test(c())) { o.push(L[i++].t); R.push(somma()); } return o.length ? { n: 'rel', L: R, o: o } : R[0]; }
 var r = relazione(); if (i < L.length) throw new Error('«' + t + '»: «' + c() + '» in più'); return r;
}
function gira(x, f) { if (!x) return; f(x); ['x', 'a', 'b', 'e'].forEach(function (k) { if (x[k] && x[k].n) gira(x[k], f); }); (x.L || []).forEach(function (y) { gira(y.n ? y : y.x, f); }); }

/* ---------- albero → html ---------- */
function esc(s) { return s.replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function lettere(s) { return /^[A-Za-z]/.test(s) ? '<i>' + s[0] + '</i>' + s.slice(1) : /^Δ[A-Za-z]/.test(s) ? 'Δ<i>' + s[1] + '</i>' + s.slice(2) : s; }
function simbolo(s) {
 if (s[0] === '{') return frazione(lettere(s.slice(1, -1).split('/')[0]), lettere(s.slice(1, -1).split('/')[1]));
 return lettere(s.replace(/_\{([^{}]*)\}/, '<sub>$1</sub>').replace(/_([A-Za-z0-9])/, '<sub>$1</sub>').replace(/[₀-₉ₐₑₓₘₙₛₜᵤ]+/, function (x) { return '<sub>' + x.split('').map(function (c) { return PICCOLI[c] || GIU.indexOf(c); }).join('') + '</sub>'; }));
}
function frazione(a, b) { return '<span class="fx-fr"><span>' + a + '</span><span>' + b + '</span></span>'; }
function nudo(x) { return x.n === 'par' ? x.x : x; } // sopra e sotto una frazione le tonde non servono
/* c'è una frazione dentro? Allora radice, tonde e sbarre si alzano quanto lei (stili .fl-ra e .fl-pa in dipende.js) */
function alto(x) { var si = false; gira(x, function (y) { if (y.n === 'fra' || (y.n === 'num' && MEZZI[y.v]) || (y.n === 'sim' && y.v[0] === '{')) si = true; }); return si; }
function chiuso(a, h, b, x) { return alto(x) ? '<span class="fl-pa' + (a === '|' ? ' fl-ba' : '') + '"><span class="fl-p1">' + a + '</span><span class="fl-pd">' + h + '</span><span class="fl-p2">' + b + '</span></span>' : a + h + b; }
function scrivi(x, segna) {
 function h(y) { return scrivi(y, segna); }
 switch (x.n) {
 case 'num': return MEZZI[x.v] ? frazione(MEZZI[x.v][0], MEZZI[x.v][1]) : x.v;
 case 'sim': return segna && nome(x.v) === segna ? '<b class="fl-x">' + simbolo(x.v) + '</b>' : simbolo(x.v);
 case 'par': return chiuso('(', h(x.x), ')', x.x);
 case 'abs': return chiuso('|', h(x.x), '|', x.x);
 case 'gradi': return h(x.x) + '°';
 case 'rad': return alto(x.x) ? '<span class="fl-ra"><span class="fl-rs">√</span><span class="fx-rt">' + h(x.x) + '</span></span>' : '√<span class="fx-rt">' + h(x.x) + '</span>';
 case 'pot': return h(x.x) + (/^(par|abs)$/.test(x.x.n) && alto(x.x) ? '<sup class="fl-su">' : '<sup>') + h(x.e) + '</sup>';
 case 'fun': return x.f + (x.e ? '<sup>' + x.e + '</sup>' : '') + (x.x.n === 'par' ? '' : ' ') + h(x.x);
 case 'fra': return frazione(h(nudo(x.a)), h(nudo(x.b)));
 case 'pro': return x.L.map(function (y, i) { var p = x.L[i - 1]; return (!p ? '' : p.n === 'fun' || y.n === 'fun' ? ' ' : /^[\d½⅓⅔¼¾]/.test(y.v || (y.x || {}).v || '') ? '·' : '') + h(y); }).join('');
 case 'som': return x.L.map(function (y, i) { return (i ? ' ' + y.s + ' ' : y.s === '+' ? '' : y.s) + h(y.x); }).join('');
 case 'rel': return x.L.map(function (y, i) { return (i ? ' ' + esc(x.o[i - 1]) + ' ' : '') + h(y); }).join('');
 }
}
function html(t, segna) { return scrivi(albero(t), segna ? nome(segna) : ''); }
function parla(h) { return g.MATE ? g.MATE.parlata(h, 'fisica') : h; }
function nota(t, segna) { return t.split('$').map(function (p, i) { return i % 2 ? '<span class="fl-fo">' + parla(html(p, segna)) + '</span>' : esc(p); }).join(''); }
/* i simboli di una formula o di una nota con le formule tra $...$ */
function simboli(t, inNota) { var S = []; (inNota ? t.split('$').filter(function (p, i) { return i % 2; }) : [t]).forEach(function (p) { gira(albero(p), function (x) { var n = x.n === 'sim' && nome(x.v); if (n && S.indexOf(n) < 0) S.push(n); }); }); return S; }

/* il simbolo di un cursore: la prima parola del suo nome fatta come un simbolo (una lettera sola, con o senza pedice); '' se non c'è */
var SOLO = /^Δ?[A-Za-zα-ωΑ-Ω]′*(?:[₀-₉ₐₑₓₘₙₛₜᵤ]+|_\{[^{}]*\}|_[A-Za-z0-9])?′*$/;
function delCursore(s) { return s.sim || String(s.nome || '').split(/[\s,;:]+/).filter(function (x) { return SOLO.test(x); })[0] || ''; }

F.formula = { html: html, nota: nota, parla: parla, simboli: simboli, simbolo: delCursore, nome: nome };
if (typeof module !== 'undefined') module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
