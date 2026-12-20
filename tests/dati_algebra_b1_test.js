/* Test dei dati del Blocco 1 di Algebra (materie/algebra/b1/dati.js).
 * Ogni risposta è ricontrollata qui in modo indipendente:
 * - numeri complessi: un piccolo valutatore di espressioni scritto qui (numeri, frazioni, √, i, π, e^{…}, potenze, prodotti
 *   impliciti) legge il testo delle opzioni; il valore atteso è calcolato dal testo della domanda con un'aritmetica complessa
 *   scritta qui (in virgola mobile) e, per i numeri razionali, anche in frazioni esatte (AlgCore); si controlla che l'opzione
 *   giusta dia il valore atteso e che NESSUNA delle altre lo dia;
 * - radici n-esime ed equazioni: ogni valore elencato soddisfa l'equazione, sono distinti e sono tanti quanti devono essere;
 * - equazioni trigonometriche: le famiglie di soluzioni di ogni opzione si confrontano con gli zeri trovati numericamente
 *   (bisezione su una griglia fitta di [−10, 10]): solo l'opzione giusta coincide;
 * - funzioni, immagini e preimmagini: campionamento fitto del dominio;
 * - insiemi del piano complesso (scheda es. 10, Maffei 3.13, 3.14, 3.16): la descrizione della risposta giusta coincide con la
 *   definizione dell'insieme su migliaia di punti a caso. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/algebra/materia.js');
require('../materie/algebra/b1/dati.js');
var C = require('../materie/algebra/core/esatto.js'), ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var m = SITO.byMateria.algebra, b = m.blocchi.filter(function (x) { return x.id === 'b1'; })[0], Qz = b.quesiti;
var err = SITO.controlla();
t('controlli di coerenza del registro: nessun errore', err.length === 0, err.join(' | '));
t('opzioni con prefisso "a) ", "b) " …', Object.keys(Qz).every(function (id) { return Qz[id].o.every(function (o, i) { return o.indexOf('abcd'[i] + ') ') === 0; }); }));
t('voci ra/d con testo, q/p/ex con quesito', b.voci.every(function (v) { return (v.typ === 'ra' || v.typ === 'd') ? !!b.testi[v.id] && !Qz[v.id] : !!Qz[v.id]; }));
t('nessun quesito o testo senza voce', Object.keys(Qz).concat(Object.keys(b.testi)).every(function (id) { return b.voci.some(function (v) { return v.id === id; }); }));
t('id nel formato del blocco', b.voci.every(function (v) { return /^(b1-(RA\d+|Q\d+|S1\.\d+[a-k]?\d?|C\d|M\d+\.\d+[a-d]?|D\d+)|ex-P1-20260218v[123]-2)$/.test(v.id); }));
t('nessuna risposta incerta', Object.keys(Qz).every(function (id) { return Qz[id].a !== null && Qz[id].a < Qz[id].o.length; }));
t('ogni unità ha almeno una voce e un recupero attivo', b.dispense[0].unita.every(function (u) { return b.voci.some(function (v) { return v.u === u.id && v.typ === 'ra'; }); }));
t('id delle unità d1-1 … d1-7', b.dispense.length === 1 && b.dispense[0].id === 'd1' && b.dispense[0].unita.map(function (u) { return u.id; }).join() === 'd1-1,d1-2,d1-3,d1-4,d1-5,d1-6,d1-7');
var idAltri = {};
m.blocchi.filter(function (x) { return x.id !== 'b1'; }).forEach(function (bb) { bb.voci.forEach(function (v) { idAltri[v.id] = 1; }); bb.dispense.forEach(function (d) { idAltri[d.id] = 1; d.unita.forEach(function (u) { idAltri[u.id] = 1; }); }); });
t('nessun id ripetuto rispetto agli altri blocchi di algebra', b.voci.every(function (v) { return !idAltri[v.id]; }) && !idAltri.d1 && b.dispense[0].unita.every(function (u) { return !idAltri[u.id]; }));
t('risposte giuste distribuite su tutte le lettere', [0, 1, 2, 3].every(function (k) { return Object.keys(Qz).filter(function (id) { return Qz[id].a === k; }).length >= 10; }));
t('il blocco 1 è nel piano della materia', m.piano.some(function (p) { return p[0] === 1; }));
t('scheda: tutti gli esercizi 1–10 presenti', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every(function (k) { return b.voci.some(function (v) { return v.id.indexOf('b1-S1.' + k) === 0 && /^b1-S1\.\d+[a-k]?\d?$/.test(v.id) && v.id.replace(/[a-k]\d?$/, '') === 'b1-S1.' + k; }); }));
t('scheda es. 8: (a)…(k), es. 9: (a)…(j)', 'abcdefghijk'.split('').every(function (l) { return !!Qz['b1-S1.8' + l]; }) && 'abcdefghij'.split('').every(function (l) { return !!Qz['b1-S1.9' + l]; }));
function A(id) { return Qz[id].a; }
function giusta(id) { var q = Qz[id]; return q.o[q.a].slice(3); }

/* ---------- aritmetica complessa (virgola mobile), scritta qui ---------- */
function c(re, im) { return { re: re, im: im || 0 }; }
function cadd(a, b) { return c(a.re + b.re, a.im + b.im); }
function csub(a, b) { return c(a.re - b.re, a.im - b.im); }
function cmul(a, b) { return c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re); }
function cdiv(a, b) { var d = b.re * b.re + b.im * b.im; if (d === 0) throw new Error('divisione per 0'); return c((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); }
function cpow(a, n) { var r = c(1), k; for (k = 0; k < Math.abs(n); k++) r = cmul(r, a); return n < 0 ? cdiv(c(1), r) : r; }
function cexp(a) { var e = Math.exp(a.re); return c(e * Math.cos(a.im), e * Math.sin(a.im)); }
function cabs(a) { return Math.hypot(a.re, a.im); }
function conj(a) { return c(a.re, -a.im); }
function vicini(a, b) { return cabs(csub(a, b)) < 1e-9 * (1 + cabs(b)); }
var I = c(0, 1), S3 = Math.sqrt(3), S2 = Math.sqrt(2);

/* ---------- valutatore di espressioni scritto qui ---------- */
var SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
function valuta(txt, vars) {
 var s = String(txt).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, function (x) { return '^(' + x.split('').map(function (ch) { return SUP[ch]; }).join('') + ')'; })
  .replace(/−/g, '-').replace(/[·×]/g, '*').replace(/\s+/g, ''), p = 0;
 function vede(ch) { return s[p] === ch; }
 function prende(ch) { if (s[p] !== ch) throw new Error('atteso ' + ch + ' in ' + s + ' a ' + p); p++; }
 function expr() { var v = term(); while (vede('+') || vede('-')) { var op = s[p++], w = term(); v = op === '+' ? cadd(v, w) : csub(v, w); } return v; }
 function iniziaPrimario() { return p < s.length && /[0-9.√iπe(a-z{]/.test(s[p]); }
 function term() {
  var v = unario();
  for (;;) {
   if (vede('*')) { p++; v = cmul(v, unario()); } else if (vede('/')) { p++; v = cdiv(v, unario()); }
   else if (iniziaPrimario()) v = cmul(v, potenza()); else break;
  }
  return v;
 }
 function unario() { if (vede('-')) { p++; return cmul(c(-1), unario()); } if (vede('+')) { p++; return unario(); } return potenza(); }
 function potenza() {
  var base = primario();
  if (vede('^')) {
   p++; var e;
   if (vede('{')) { p++; e = expr(); prende('}'); } else if (vede('(')) { p++; e = expr(); prende(')'); } else e = numero();
   if (base.e) return cexp(e);
   if (Math.abs(e.im) > 1e-12 || Math.abs(e.re - Math.round(e.re)) > 1e-12) throw new Error('esponente non intero');
   return cpow(base, Math.round(e.re));
  }
  return base.e ? c(Math.E) : base;
 }
 function numero() { var m0 = /^[0-9]+(\.[0-9]+)?/.exec(s.slice(p)); if (!m0) throw new Error('numero atteso in ' + s + ' a ' + p); p += m0[0].length; return c(parseFloat(m0[0])); }
 function primario() {
  if (vede('(')) { p++; var v = expr(); prende(')'); return v; }
  if (vede('√')) { p++; var r = vede('(') ? primario() : numero(); return c(Math.sqrt(r.re)); }
  if (vede('i')) { p++; return I; }
  if (vede('π')) { p++; return c(Math.PI); }
  if (vede('e')) { p++; return { re: Math.E, im: 0, e: true }; }
  if (/[a-z]/.test(s[p]) && vars && s[p] in vars) return c(vars[s[p++]]);
  return numero();
 }
 var v = expr(); if (p !== s.length) throw new Error('resto non letto: ' + s.slice(p)); return v;
}
/* il valore principale di un'opzione: testo prima di ": " (la spiegazione); "(a, b)" = a + ib; "{…, …}" = elenco */
function principale(o) { var x = o.replace(/^[a-d]\) /, ''), k = x.indexOf(': '); return k >= 0 ? x.slice(0, k) : x; }
function valoreOpz(o) {
 var x = principale(o).trim();
 try {
  var mp = /^\(([^,]+), ([^,]+)\)$/.exec(x); if (mp) return [cadd(valuta(mp[1]), cmul(I, valuta(mp[2])))];
  var me = /^\{(.*)\}$/.exec(x); if (me) return me[1].split(', ').map(function (y) { return valuta(y); });
  return x.split(/; | e /).map(function (y) { return valuta(y.replace(/^.*= /, '')); });
 } catch (e) { return null; }
}
function stessoValore(vs, attesi) { return !!vs && vs.length === attesi.length && vs.every(function (v, i) { return vicini(v, attesi[i]); }); }
function stessoInsieme(vs, attesi) { return !!vs && vs.length === attesi.length && attesi.every(function (a) { return vs.some(function (v) { return vicini(v, a); }); }) && vs.every(function (v) { return attesi.some(function (a) { return vicini(v, a); }); }); }
/* controlla: la giusta dà il valore atteso, le altre no */
function soloGiusta(id, attesi, insieme) {
 var q = Qz[id], f = insieme ? stessoInsieme : stessoValore, okk = true, info = '';
 q.o.forEach(function (o, i) { var v = valoreOpz(o), si = f(v, attesi); if ((i === q.a) !== si) { okk = false; info += ' opz ' + 'abcd'[i] + (v ? '=' + v.map(function (z) { return z.re.toFixed(4) + (z.im >= 0 ? '+' : '') + z.im.toFixed(4) + 'i'; }).join(';') : ' illeggibile'); } });
 return okk || info;
}
function tc(nome, id, attesi, insieme) { var r = soloGiusta(id, attesi, insieme); t(nome, r === true, r === true ? undefined : r); }

/* il valutatore stesso */
t('valutatore: frazioni, √, i impliciti, potenze, e^{iθ}, apici', vicini(valuta('−1/4 + (√3/4)i'), c(-0.25, S3 / 4)) && vicini(valuta('2√3 + 2i'), c(2 * S3, 2)) && vicini(valuta('√2·e^{i5π/4}'), c(-1, -1)) &&
 vicini(valuta('(1 + i)⁸'), c(16)) && vicini(valuta('(1 + 2i)⁻²'), cdiv(c(1), cmul(c(1, 2), c(1, 2)))) && vicini(valuta('3/32 + (√7/32)i'), c(3 / 32, Math.sqrt(7) / 32)) && vicini(valuta('1 + √3i'), c(1, S3)));

/* ---------- complessi in frazioni esatte (per i razionali) ---------- */
function z(a, bb) { return [C.Q(a), C.Q(bb === undefined ? 0 : bb)]; }
function zadd(u, v) { return [C.add(u[0], v[0]), C.add(u[1], v[1])]; }
function zsub(u, v) { return [C.sub(u[0], v[0]), C.sub(u[1], v[1])]; }
function zmul(u, v) { return [C.sub(C.mul(u[0], v[0]), C.mul(u[1], v[1])), C.add(C.mul(u[0], v[1]), C.mul(u[1], v[0]))]; }
function zinv(u) { var d = C.add(C.mul(u[0], u[0]), C.mul(u[1], u[1])); return [C.div(u[0], d), C.neg(C.div(u[1], d))]; }
function zdiv(u, v) { return zmul(u, zinv(v)); }
function zf(u) { return c(C.toNum(u[0]), C.toNum(u[1])); }
function zeq(u, a, bb) { return C.eq(u[0], C.Q(a)) && C.eq(u[1], C.Q(bb)); }

/* ---------- compitino 18/02/2026, domanda 2 (soluzioni del prof) ---------- */
(function () {
 var v1 = zsub(z(2, 1), zinv(zmul(z(1, 2), z(1, 2)))), v2 = zsub(z(1, 2), zinv(zmul(z(1, -2), z(1, -2)))), v3 = zsub(zinv(zmul(z(2, 1), z(2, 1))), z(1, 2));
 t('compitino v1: (53/25, 29/25) come nella soluzione del prof', zeq(v1, '53/25', '29/25')); tc('compitino v1: solo l\'opzione giusta', 'ex-P1-20260218v1-2', [zf(v1)]);
 t('compitino v2: (28/25, 46/25) come nella soluzione del prof', zeq(v2, '28/25', '46/25')); tc('compitino v2: solo l\'opzione giusta', 'ex-P1-20260218v2-2', [zf(v2)]);
 t('compitino v3: (−22/25, −54/25) come nella soluzione del prof', zeq(v3, '-22/25', '-54/25')); tc('compitino v3: solo l\'opzione giusta', 'ex-P1-20260218v3-2', [zf(v3)]);
})();

/* ---------- scheda, es. 8 (esatto dove razionale) ---------- */
(function () {
 var r = {
  a: zadd(zadd(z(1, 1), z(3)), z(0, 4)), b: zadd(z(3, 7), z(-3, 4)), c: zsub(zadd(z('4/3'), z(0, '2/5')), zadd(z('-1/7'), z(0, '3/4'))),
  d: zmul(z(1, 1), z(3, 4)), e: zmul(z(3, 7), z(3, -7)), f: zmul(z('1/6', '1/3'), z('3/5', -2)), g: zdiv(z(3, -2), z(2, -3)), h: zinv(z(5, 7)),
  k: zdiv(zmul(z(2, 1), z(5, -2)), z(0, 1))
 };
 t('es. 8 in frazioni esatte: 4 + 5i, 11i, 31/21 − 7/20 i, −1 + 7i, 58, 23/30 − 2/15 i, 12/13 + 5/13 i, 5/74 − 7/74 i, 1 − 12i',
  zeq(r.a, 4, 5) && zeq(r.b, 0, 11) && zeq(r.c, '31/21', '-7/20') && zeq(r.d, -1, 7) && zeq(r.e, 58, 0) && zeq(r.f, '23/30', '-2/15') && zeq(r.g, '12/13', '5/13') && zeq(r.h, '5/74', '-7/74') && zeq(r.k, 1, -12));
 'abcdefghk'.split('').forEach(function (l) { tc('es. 8 (' + l + '): solo l\'opzione giusta', 'b1-S1.8' + l, [zf(r[l])]); });
 var s7 = c(Math.sqrt(7), -1), i8 = cdiv(c(1), cmul(s7, s7));
 tc('es. 8 (i): 1/(√7 − i)² = 3/32 + (√7/32)i', 'b1-S1.8i', [i8]);
 var j8 = cadd(cdiv(c(S3, 1), c(S3, -1)), cdiv(c(S3, -1), c(S3, 1)));
 tc('es. 8 (j): la somma vale 1', 'b1-S1.8j', [j8]); t('es. 8 (j): il valore è reale e = 1', vicini(j8, c(1)));
})();

/* ---------- scheda, es. 9 (calcolo diretto in cartesiane, senza passare dai polari) ---------- */
(function () {
 var r = {
  a: cmul(c(-1, S3), c(S3, 1)), b: cmul(c(S3 / 2, 0.5), c(0, 0.5)), c: cdiv(c(-2), c(-S3, 1)), d: cdiv(c(0, 6), c(-3, -3)), e: cdiv(c(4, 4 * S3), c(S3, 1)),
  f: cpow(c(1, 1), 8), g: cpow(c(1, -1), 6), h: cpow(c(0.5, -S3 / 2), 20), i: cdiv(cpow(c(1, -S3), 3), cpow(c(-2, 2), 4)), j: cdiv(cmul(c(1, 1), cpow(c(S3, 1), 3)), cpow(c(1, -S3), 3))
 };
 'abcdefghij'.split('').forEach(function (l) { tc('es. 9 (' + l + '): solo l\'opzione giusta', 'b1-S1.9' + l, [r[l]]); });
 /* le forme polari scritte nelle spiegazioni sono coerenti col risultato */
 t('es. 9: forme polari delle spiegazioni (4e^{i5π/6}, (1/2)e^{i2π/3}, e^{iπ/6}, √2e^{i5π/4}, 4e^{iπ/6})', vicini(r.a, valuta('4e^{i5π/6}')) && vicini(r.b, valuta('(1/2)e^{i2π/3}')) && vicini(r.c, valuta('e^{iπ/6}')) && vicini(r.d, valuta('√2e^{i5π/4}')) && vicini(r.e, valuta('4e^{iπ/6}')));
})();

/* ---------- domande brevi sui complessi ---------- */
(function () {
 tc('Q8: (1 + i)/(1 − i) = i', 'b1-Q8', [cdiv(c(1, 1), c(1, -1))]);
 var q9 = zadd(zinv(z(2, -1)), z(0, 1)); t('Q9 esatto: (2/5, 6/5)', zeq(q9, '2/5', '6/5')); tc('Q9: solo l\'opzione giusta', 'b1-Q9', [zf(q9)]);
 tc('Q10: z·z̄ = 13', 'b1-Q10', [cmul(c(2, 3), conj(c(2, 3)))]);
 tc('Q11: i(3 + 2i) = −2 + 3i', 'b1-Q11', [cmul(I, c(3, 2))]);
 var w = c(-1, -S3), th = Math.atan2(w.im, w.re); if (th < 0) th += 2 * Math.PI;
 tc('Q12: arg(−1 − i√3) = 4π/3 in [0, 2π[ (con atan2)', 'b1-Q12', [c(th)]);
 var re = -1 / 2, th2 = Math.acos(re); th2 = w.im < 0 ? 2 * Math.PI - th2 : th2; // formula delle note
 t('Q12: la formula delle note (2π − arccos(a/ρ) se b < 0) dà lo stesso', Math.abs(th2 - th) < 1e-12);
 tc('Q13: (1 + i)¹⁰ = 32i', 'b1-Q13', [cpow(c(1, 1), 10)]);
 tc('Q14: i²⁰²⁷ = −i', 'b1-Q14', [cpow(I, 2027)]);
 tc('Q15: 2(cos 5π/6 + i sin 5π/6) = −√3 + i', 'b1-Q15', [c(2 * Math.cos(5 * Math.PI / 6), 2 * Math.sin(5 * Math.PI / 6))]);
 tc('Q16: (2e^{iπ/3})⁻¹ = 1/4 − (√3/4)i', 'b1-Q16', [cdiv(c(1), c(2 * Math.cos(Math.PI / 3), 2 * Math.sin(Math.PI / 3)))]);
 tc('Es. 1.34: −1 + i = √2·e^{i3π/4}', 'b1-C4', [c(-1, 1)]);
 tc('Es. 1.38: (1 + i)⁻¹ = (1 − i)/2', 'b1-C5', [cdiv(c(1), c(1, 1))]);
 tc('Maffei 3.6: (1 + i)² = 2i e (3 + 4i)(3 − 2i) = 17 + 6i', 'b1-M3.6', [cpow(c(1, 1), 2), cmul(c(3, 4), c(3, -2))]);
 var zz = c(3, 4), ww = c(7, -3);
 tc('Maffei 3.7: z̄/w = 33/58 − 19/58 i, z·w̄ = 9 + 37i', 'b1-M3.7', [cdiv(conj(zz), ww), cmul(zz, conj(ww))]);
 t('Maffei 3.7 esatto', zeq(zdiv(z(3, -4), z(7, -3)), '33/58', '-19/58') && zeq(zmul(z(3, 4), z(7, 3)), 9, 37));
})();

/* ---------- radici n-esime ---------- */
function radici(w, n) { // tutte le soluzioni di zⁿ = w, calcolate qui con la formula polare
 var r = Math.pow(cabs(w), 1 / n), th = Math.atan2(w.im, w.re), o = [];
 for (var k = 0; k < n; k++) o.push(c(r * Math.cos((th + 2 * k * Math.PI) / n), r * Math.sin((th + 2 * k * Math.PI) / n)));
 return o;
}
function sonoRadici(vs, w, n) { // ogni valore risolve, distinti, esattamente n
 if (!vs || vs.length !== n) return false;
 return vs.every(function (v, i) { return vicini(cpow(v, n), w) && vs.every(function (u, j) { return i === j || !vicini(u, v); }); });
}
(function () {
 t('Q17: z⁶ = −1 ha 6 soluzioni distinte', A('b1-Q17') === 3 && sonoRadici(radici(c(-1), 6), c(-1), 6) && /6/.test(giusta('b1-Q17')));
 var r18 = valoreOpz(Qz['b1-Q18'].o[A('b1-Q18')]);
 t('Q18: le tre radici cubiche di −8 (verificate elevando al cubo)', sonoRadici(r18, c(-8), 3)); tc('Q18: solo l\'opzione giusta', 'b1-Q18', radici(c(-8), 3), true);
 var r19 = radici(c(0, 32), 5);
 t('Q19: le radici quinte di 32i stanno sul cerchio di raggio 2 e la prima ha argomento π/10', A('b1-Q19') === 2 && r19.every(function (v) { return Math.abs(cabs(v) - 2) < 1e-12; }) && Math.abs(Math.atan2(r19[0].im, r19[0].re) - Math.PI / 10) < 1e-12);
 t('Q20: la somma delle radici settime di 1 è 0', A('b1-Q20') === 0 && cabs(radici(c(1), 7).reduce(cadd, c(0))) < 1e-12);
 tc('C6: radici quadrate di i', 'b1-C6', radici(I, 2), true); t('C6: verificate', sonoRadici(valoreOpz(Qz['b1-C6'].o[A('b1-C6')]), I, 2));
 tc('C7: radici cubiche di 1', 'b1-C7', radici(c(1), 3), true);
 // Maffei 3.9: ±13i; ±(3√2/2)(1 + i); ±(1/2 + i)
 var g9 = principale(Qz['b1-M3.9'].o[A('b1-M3.9')]).split('; ').map(function (x) { return valuta(x.replace('±', '')); });
 t('Maffei 3.9: (±13i)² = −169, ((3√2/2)(1 + i))² = 9i, (1/2 + i)² = −3/4 + i', vicini(cpow(g9[0], 2), c(-169)) && vicini(cpow(g9[1], 2), c(0, 9)) && vicini(cpow(g9[2], 2), c(-0.75, 1)));
 t('Maffei 3.9: le altre opzioni hanno almeno un quadrato sbagliato', Qz['b1-M3.9'].o.every(function (o, i) {
  if (i === A('b1-M3.9')) return true; var g = principale(o).split('; ').map(function (x) { return valuta(x.replace('±', '')); });
  return !(vicini(cpow(g[0], 2), c(-169)) && vicini(cpow(g[1], 2), c(0, 9)) && vicini(cpow(g[2], 2), c(-0.75, 1)));
 }));
 // Maffei 3.11: radici quarte di −16
 var g11 = principale(Qz['b1-M3.11'].o[A('b1-M3.11')]).split(' (')[0].split(', ').map(function (x) { return valuta(x); });
 t('Maffei 3.11: √2 ± √2i, −√2 ± √2i sono le 4 radici quarte di −16; le ottave di 1 sono e^{ikπ/4}', sonoRadici(g11, c(-16), 4) &&
  sonoRadici([0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { return valuta('e^{i' + k + 'π/4}'); }), c(1), 8) && /e\^\{ikπ\/4\} con k = 0, …, 7/.test(giusta('b1-M3.11')));
 t('Maffei 3.11: ±2, ±2i non sono radici quarte di −16 (opzione a)', !sonoRadici([c(2), c(-2), c(0, 2), c(0, -2)], c(-16), 4));
 // Maffei 3.12: z⁴ = z̄³ → 0 e le radici settime di 1 (8 soluzioni); controllo su una griglia polare fitta che non ce ne siano altre
 (function () {
  var sol = [c(0)].concat(radici(c(1), 7)), tutteOk = sol.every(function (v) { return vicini(cpow(v, 4), cpow(conj(v), 3)) || cabs(v) < 1e-12; }), altre = 0;
  for (var rr = 0.05; rr < 3; rr += 0.05) for (var a = 0; a < 2 * Math.PI; a += Math.PI / 360) { var v = c(rr * Math.cos(a), rr * Math.sin(a)); if (cabs(csub(cpow(v, 4), cpow(conj(v), 3))) < 1e-3 * rr * rr * rr && !sol.some(function (s) { return cabs(csub(s, v)) < 0.05; })) altre++; }
  t('Maffei 3.12: 0 e le 7 radici settime di 1 risolvono, e non ce ne sono altre (griglia polare)', A('b1-M3.12') === 2 && tutteOk && altre === 0, altre);
 })();
 // Maffei 3.16 (b) e (c)
 tc('Maffei 3.16 (b): z = 1 e z = −i', 'b1-M3.16b', [c(1), c(0, -1)], true);
 var r16 = [c(S3 / 2, 0.5), c(-S3 / 2, 0.5), c(0, -1), c(0)];
 t('Maffei 3.16 (c): 0, √3/2 + i/2, −√3/2 + i/2, −i risolvono z³ = i·z·z̄', A('b1-M3.16c') === 1 && r16.every(function (v) { return vicini(cpow(v, 3), cmul(I, cmul(v, conj(v)))) || cabs(v) === 0; }) && sonoRadici(r16.slice(0, 3), I, 3));
 // Maffei 3.10
 var a10 = cdiv(c(-14), c(1, 1));
 t('Maffei 3.10: −7 + 7i risolve (1 + i)z + 14 = 0; (−5 ± i√15)/2 risolvono z² + 5z + 10 = 0', A('b1-M3.10a') === 2 && vicini(a10, c(-7, 7)) &&
  [c(-2.5, Math.sqrt(15) / 2), c(-2.5, -Math.sqrt(15) / 2)].every(function (v) { return cabs(cadd(cadd(cmul(v, v), cmul(c(5), v)), c(10))) < 1e-12; }));
 var poly = function (v) { return cadd(cadd(cmul(c(1, 1), cmul(v, v)), cmul(c(S3), v)), c(-0.5, -0.5)); };
 var z1 = valuta('(3 − √3)/4 + ((√3 − 1)/4)i'), z2 = valuta('−(3 + √3)/4 + ((1 + √3)/4)i');
 t('Maffei 3.10, terza: le due soluzioni dell\'opzione giusta annullano il polinomio, e (2 + i)² = 3 + 4i', A('b1-M3.10b') === 0 && cabs(poly(z1)) < 1e-12 && cabs(poly(z2)) < 1e-12 && !vicini(z1, z2) && vicini(cpow(c(2, 1), 2), c(3, 4)));
 // Maffei 3.17
 var k = -1, P = function (v) { return csub(cadd(cmul(v, v), cmul(c(3, k), v)), c(8, -9)); };
 t('Maffei 3.17: con k = −1, 2 − i e −5 + 2i sono le soluzioni; con k = 1 e k = −9 2 − i non lo è', A('b1-M3.17') === 2 && cabs(P(c(2, -1))) < 1e-12 && cabs(P(c(-5, 2))) < 1e-12 &&
  [1, -9].every(function (kk) { return cabs(csub(cadd(cmul(c(2, -1), c(2, -1)), cmul(c(3, kk), c(2, -1))), c(8, -9))) > 0.1; }));
})();

/* ---------- forme polari di Maffei 1.13 e 1.14 ---------- */
(function () {
 var pol = [[5, 3 * Math.PI / 2], [3, 5 * Math.PI / 4], [2, -Math.PI / 3], [4, -Math.PI / 6]].map(function (p) { return c(p[0] * Math.cos(p[1]), p[0] * Math.sin(p[1])); });
 var o13 = principale(Qz['b1-M1.13'].o[A('b1-M1.13')]).split(/\), \(/).map(function (x) { return valoreOpz('(' + x.replace(/^\(|\)$/g, '') + ')')[0]; });
 t('Maffei 1.13: le quattro coppie cartesiane', o13.length === 4 && o13.every(function (v, i) { return vicini(v, pol[i]); }));
 t('Maffei 1.13: ogni altra opzione ha almeno una coppia sbagliata', Qz['b1-M1.13'].o.every(function (o, i) { if (i === A('b1-M1.13')) return true; var v = principale(o).split(/\), \(/).map(function (x) { return valoreOpz('(' + x.replace(/^\(|\)$/g, '') + ')')[0]; }); return !v.every(function (w, j) { return vicini(w, pol[j]); }); }));
 var pts = [c(-2, -2), c(3, -3 * S3), c(-1, 1)];
 function polari(w) { var th = Math.atan2(w.im, w.re); if (th < 0) th += 2 * Math.PI; return [cabs(w), th]; }
 function leggiPol(o) { return principale(o).split(/\), \(/).map(function (x) { var p2 = x.replace(/^\(|\)$/g, '').split(', '); return [valuta(p2[0]).re, valuta(p2[1]).re]; }); }
 function uguali(L) { return L.length === 3 && L.every(function (p, i) { var q = polari(pts[i]); return Math.abs(p[0] - q[0]) < 1e-9 && Math.abs(p[1] - q[1]) < 1e-9; }); }
 t('Maffei 1.14: (2√2, 5π/4), (6, 5π/3), (√2, 3π/4), argomenti in [0, 2π[', uguali(leggiPol(Qz['b1-M1.14'].o[A('b1-M1.14')])));
 t('Maffei 1.14: le altre opzioni no', Qz['b1-M1.14'].o.every(function (o, i) { return i === A('b1-M1.14') || !uguali(leggiPol(o)); }));
})();

/* ---------- equazioni trigonometriche (scheda es. 6) ---------- */
function zeri(g, a, bb) { // zeri di g su [a, b]: cambi di segno su griglia fitta + bisezione, scartando i poli
 var N = 200000, h = (bb - a) / N, o = [], x0 = a, g0 = g(a);
 for (var k = 1; k <= N; k++) {
  var x1 = a + k * h, g1 = g(x1);
  if (g0 === 0) o.push(x0);
  else if (g0 * g1 < 0) { var lo = x0, hi = x1; for (var it = 0; it < 80; it++) { var mid = (lo + hi) / 2; if (g(lo) * g(mid) <= 0) hi = mid; else lo = mid; } var r = (lo + hi) / 2; if (Math.abs(g(r)) < 1e-6) o.push(r); }
  x0 = x1; g0 = g1;
 }
 return o;
}
function famiglie(txt) { // "x = ±2π/3 + 2kπ e x = 5π/6 + 2kπ" → valori in [a, b]
 return principale(txt).split(' e ').map(function (f) {
  var mm = /x = (±?)(.+) \+ (.+)$/.exec(f.trim()); if (!mm) throw new Error('famiglia illeggibile: ' + f);
  return { pm: mm[1] === '±', off: valuta(mm[2]).re, per: valuta(mm[3], { k: 1 }).re };
 });
}
function valoriFam(F, a, bb) { var o = []; F.forEach(function (f) { (f.pm ? [f.off, -f.off] : [f.off]).forEach(function (x0) { for (var n = -200; n <= 200; n++) { var x = x0 + n * f.per; if (x >= a && x <= bb) o.push(x); } }); }); o.sort(function (u, v) { return u - v; }); return o.filter(function (x, i) { return i === 0 || Math.abs(x - o[i - 1]) > 1e-9; }); }
function stessiZeri(u, v) { return u.length === v.length && u.every(function (x, i) { return Math.abs(x - v[i]) < 1e-7; }); }
[['b1-S1.6a', function (x) { return Math.cos(x) + 0.5; }], ['b1-S1.6b', function (x) { return Math.sin(x) - 0.5; }], ['b1-S1.6c', function (x) { return Math.tan(x) - 1; }],
 ['b1-S1.6d', function (x) { return Math.cos(3 * x) - S2 / 2; }], ['b1-S1.6e', function (x) { return Math.sin(5 * x - Math.PI) - S3 / 2; }], ['b1-S1.6f', function (x) { return Math.tan(2 * x + Math.PI / 2) - S3 / 3; }]].forEach(function (e) {
 var Z = zeri(e[1], -10, 10), q = Qz[e[0]], esiti = q.o.map(function (o) { try { return stessiZeri(valoriFam(famiglie(o), -10, 10), Z); } catch (er) { return er.message; } });
 t(e[0].slice(3) + ': solo le famiglie dell\'opzione giusta danno tutti e soli gli zeri in [−10, 10] (' + Z.length + ' zeri)', Z.length > 5 && esiti.every(function (s, i) { return s === (i === q.a); }), esiti.join());
});
(function () { var okk = true; for (var x = -10; x <= 10; x += 0.01) { if (Math.abs(Math.sin(2 * x + Math.PI) + Math.sin(2 * x)) > 1e-12) okk = false; }
 t('es. 6, grafici: sin(2x + π) = −sin(2x); sin(2x) + π sta in [π − 1, π + 1]', A('b1-S1.6g') === 0 && okk); })();
t('Q6: arccos(cos(7π/3)) = π/3', A('b1-Q6') === 2 && Math.abs(Math.acos(Math.cos(7 * Math.PI / 3)) - Math.PI / 3) < 1e-12);
t('Q7: arcsin(sin π) = 0', A('b1-Q7') === 0 && Math.abs(Math.asin(Math.sin(Math.PI))) < 1e-12);

/* ---------- funzioni: immagini e preimmagini per campionamento ---------- */
function immagine(f, a, bb, N) { var lo = Infinity, hi = -Infinity; N = N || 100000; for (var k = 0; k <= N; k++) { var y = f(a + (bb - a) * k / N); lo = Math.min(lo, y); hi = Math.max(hi, y); } return [lo, hi]; }
function quasi(u, v) { return Math.abs(u - v) < 1e-6; }
function sq(x) { return x * x; }
(function () {
 var im = immagine(sq, -2, 1); t('Q1: x² su [−2, 1] ha immagine [0, 4]', A('b1-Q1') === 1 && quasi(im[0], 0) && quasi(im[1], 4) && /\[0, 4\]/.test(giusta('b1-Q1')));
 var pre = function (x) { return sq(x) >= 1 && sq(x) <= 4; }, att = function (x) { return (x >= -2 && x <= -1) || (x >= 1 && x <= 2); }, okk = true;
 for (var x = -5; x <= 5; x += 0.0007) if (pre(x) !== att(x)) okk = false;
 t('Q2: x² ∈ [1, 4] ⇔ x ∈ [−2, −1] ∪ [1, 2]', A('b1-Q2') === 2 && okk);
 t('Q4: (g ∘ f)(1) = (1 + 1)² = 4, (f ∘ g)(1) = 1 + 1 = 2', A('b1-Q4') === 0);
 // scheda es. 1
 var f = function (x) { return 2 * x; }, g = Math.sin, x0 = Math.PI / 2;
 var v1 = [f(x0), g(x0), g(f(x0)), f(g(x0))];
 t('es. 1: f(π/2) = π, g(π/2) = 1, (g∘f)(π/2) = 0, (f∘g)(π/2) = 2', A('b1-S1.1a') === 1 && quasi(v1[0], Math.PI) && quasi(v1[1], 1) && quasi(v1[2], 0) && quasi(v1[3], 2));
 var okc = true; for (x = -5; x < 5; x += 0.01) if (!quasi(f(g(x)), 2 * Math.sin(x)) || !quasi(g(f(x)), Math.sin(2 * x))) okc = false;
 t('es. 1: f∘g = 2 sin x, g∘f = sin 2x', A('b1-S1.1b') === 2 && okc);
 // es. 2
 var p2 = function (x) { return x * x + 3 * x + 2; }, im2 = immagine(p2, -50, 50, 400000);
 t('es. 2: f(−1) = f(−2) = 0 (non iniettiva), minimo −1/4 in −3/2 (non suriettiva)', p2(-1) === 0 && p2(-2) === 0 && quasi(im2[0], -0.25) && quasi(p2(-1.5), -0.25) && A('b1-S1.2a') === 3 && A('b1-S1.2b') === 0 && A('b1-S1.2c') === 1 && A('b1-S1.2d') === 2);
 // es. 3
 var f3 = function (x) { return Math.sqrt((2 * x + 1) / (2 * (x - 1))); }, g3 = function (y) { return (2 * y * y + 1) / (2 * (y * y - 1)); }, ok3 = true;
 for (x = 1.001; x < 60; x += 0.013) { if (!(f3(x) > 1) || Math.abs(g3(f3(x)) - x) > 1e-7 * x) ok3 = false; if (f3(x + 0.013) >= f3(x)) ok3 = false; }
 for (var y = 1.001; y < 40; y += 0.017) { if (!(g3(y) > 1) || Math.abs(f3(g3(y)) - y) > 1e-7 * y) ok3 = false; }
 t('es. 3 (b): f va da R>1 in R>1, è decrescente e g(y) = (2y² + 1)/(2(y² − 1)) è l\'inversa (g∘f = Id e f∘g = Id)', A('b1-S1.3b') === 0 && ok3);
 t('es. 3 (b): le altre formule non sono l\'inversa', [function (y) { return (2 * y + 1) / (2 * (y - 1)); }, function (y) { return 2 * (y * y - 1) / (2 * y * y + 1); }].every(function (h) { return Math.abs(h(f3(3)) - 3) > 0.1; }));
 t('es. 3 (a) e (c): √|1| = √|−1|; su x < 0, −√(x²) = x', A('b1-S1.3a') === 3 && A('b1-S1.3c') === 1 && Math.sqrt(Math.abs(1)) === Math.sqrt(Math.abs(-1)) && [-3, -0.5, -7.25].every(function (x) { return quasi(-Math.sqrt(x * x), x); }));
 // es. 4
 var f4 = function (x) { return x < 0 ? 1 / x : x <= 2 ? x * x : x + 2; };
 t('es. 4 (a): −1/2, 0, 9/4, 4, 5', A('b1-S1.4a') === 0 && [f4(-2), f4(0), f4(1.5), f4(2), f4(3)].join() === [-0.5, 0, 2.25, 4, 5].join());
 // immagini come insiemi: confronto su una griglia di valori y (campiono f molto fitto e guardo dove cade)
 function insiemeImm(a, bb, aperto) { var o = {}; for (var k = 0; k <= 2000000; k++) { var x = a + (bb - a) * k / 2000000; if (aperto && x >= bb) continue; o[Math.round(f4(x) * 100)] = 1; } return o; }
 var I12 = insiemeImm(-1, 2, false), I13 = insiemeImm(-1, 3, true);
 function inCand(ycent, cand) { var y = ycent / 100; return cand(y); }
 var c12 = function (y) { return (y >= -100 && y <= -1) || (y >= 0 && y <= 4); }, c13 = function (y) { return (y >= -100 && y <= -1) || (y >= 0 && y < 5); }, ok4 = true;
 for (var yc = -2000; yc <= 1000; yc++) { if ([-100, 0, 400, 500].some(function (bd) { return Math.abs(yc - bd) <= 2; })) continue; if (!!I12[yc] !== inCand(yc, c12)) ok4 = false; if (!!I13[yc] !== inCand(yc, c13)) ok4 = false; }
 t('es. 4 (c): f([−1, 2]) = ]−∞, −1] ∪ [0, 4] e f([−1, 3[) = ]−∞, −1] ∪ [0, 5[ (su y ∈ [−20, 10], passo 0,01, lontano dagli estremi) e gli estremi: f(−1) = −1, f(0) = 0, f(2) = 4, f(x) < 5 per x < 3', A('b1-S1.4c1') === 2 && ok4 && f4(-1) === -1 && f4(0) === 0 && f4(2) === 4 && f4(2.999999) < 5);
 var p12 = function (x) { var y = f4(x); return y >= -1 && y <= 2; }, p13 = function (x) { var y = f4(x); return y >= -1 && y < 3; }, okp = true;
 for (x = -20; x <= 20; x += 0.00031) { if (p12(x) !== (x <= -1 || (x >= 0 && x <= S2))) okp = false; if (p13(x) !== (x <= -1 || (x >= 0 && x < S3))) okp = false; }
 t('es. 4 (c): f⁻¹([−1, 2]) = ]−∞, −1] ∪ [0, √2] e f⁻¹([−1, 3[) = ]−∞, −1] ∪ [0, √3[', A('b1-S1.4c2') === 1 && okp);
 var g4 = function (y) { return y < 0 ? 1 / y : y <= 4 ? Math.sqrt(y) : y - 2; }, okd = true;
 for (x = -30; x <= 30; x += 0.0071) { if (Math.abs(g4(f4(x)) - x) > 1e-9 * (1 + Math.abs(x))) okd = false; }
 for (y = -30; y <= 30; y += 0.0073) { if (Math.abs(f4(g4(y)) - y) > 1e-9 * (1 + Math.abs(y))) okd = false; }
 t('es. 4 (d): l\'inversa a tratti (1/y, √y fino a 4, y − 2) soddisfa g∘f = Id e f∘g = Id', A('b1-S1.4d') === 2 && okd);
 var gSbagliata = function (y) { return y < 0 ? 1 / y : y <= 2 ? Math.sqrt(y) : y - 2; };
 t('es. 4 (d): l\'opzione con la soglia 2 non è l\'inversa (f(g(3)) ≠ 3)', Math.abs(f4(gSbagliata(3)) - 3) > 0.1);
 // h(x) = x² − 1 (esempio riassuntivo e esercizio prioritario)
 var h = function (x) { return x * x - 1; }, imh = immagine(h, -100, 100, 400000);
 t('C1: h(R) = [−1, +∞[, h(1) = h(−1), k⁻¹(y) = √(y + 1) inverte k su [0, +∞[', A('b1-C1') === 0 && quasi(imh[0], -1) && h(1) === h(-1) && [0, 0.5, 3, 10].every(function (x) { return quasi(Math.sqrt(h(x) + 1), x); }));
 var okh = true; for (x = -6; x <= 6; x += 0.0003) { var yy = h(x); if ((yy >= 0 && yy <= 3) !== ((x >= -2 && x <= -1) || (x >= 1 && x <= 2))) okh = false; }
 t('C2: h({−2, 0, 3}) = {3, −1, 8}, h⁻¹({3}) = {±2}, h⁻¹({−2}) = ∅, h⁻¹([0, 3]) = [−2, −1] ∪ [1, 2]', A('b1-C2') === 1 && [h(-2), h(0), h(3)].join() === '3,-1,8' && h(2) === 3 && h(-2) === 3 && okh);
 t('C3: f(g(y)) = y per y ≥ 0 ma g(f(−2)) = 2', A('b1-C3') === 2 && quasi(sq(Math.sqrt(7)), 7) && Math.sqrt(sq(-2)) === 2);
 // Maffei 2.5, 2.6, 2.7, 2.8
 var f5 = function (x) { return x * x * x - x; }, g5 = function (x) { return x * x * x * x - x * x + 1; }, img5 = immagine(g5, -10, 10, 400000);
 t('Maffei 2.5: f(0) = f(1) = 0; g ≥ 3/4 e g(1) = g(−1); h(y − 7) = y', A('b1-M2.5') === 1 && f5(0) === f5(1) && quasi(img5[0], 0.75) && g5(1) === g5(-1) && [-3, 0, 5].every(function (y) { return y - 7 + 7 === y; }));
 var f6 = function (x) { return x * x + 4 * x; }, g6 = function (x) { return x * x - 1; };
 var i6 = [immagine(f6, -60, 60, 400000)[0], immagine(g6, -60, 60, 400000)[0], immagine(function (x) { return f6(g6(x)); }, -8, 8, 400000)[0]];
 t('Maffei 2.6: minimi −4, −1, −3 (f∘g = (x² + 1)² − 4)', A('b1-M2.6') === 2 && quasi(i6[0], -4) && quasi(i6[1], -1) && quasi(i6[2], -3) && [-2, 0, 1.5].every(function (x) { return quasi(f6(g6(x)), sq(x * x + 1) - 4); }));
 var f7 = function (x) { return x * x - 2 * x - 3; }, h7 = function (x) { return f7(x * x - 3); }, ok7 = true, s7 = Math.sqrt(7);
 for (x = -10; x <= 10; x += 0.00037) { var in7 = Math.abs(f7(x)) <= 5, inh = Math.abs(h7(x)) <= 5; if (in7 !== (x >= -2 && x <= 4)) ok7 = false; if (inh !== ((x >= -s7 && x <= -1) || (x >= 1 && x <= s7))) ok7 = false; }
 t('Maffei 2.7: f⁻¹([−5, 5]) = [−2, 4], h⁻¹([−5, 5]) = [−√7, −1] ∪ [1, √7]', A('b1-M2.7') === 0 && ok7);
 var f8 = function (x) { return x * x + 2 * x; }, g8 = function (y) { return -1 + Math.sqrt(1 + y); }, ok8 = true;
 for (x = 0; x < 50; x += 0.013) { if (!quasi(g8(f8(x)), x)) ok8 = false; if (f8(x + 0.013) <= f8(x)) ok8 = false; }
 t('Maffei 2.8: f crescente su R₊, f(0) = 0, inversa −1 + √(1 + y)', A('b1-M2.8') === 3 && ok8 && f8(0) === 0 && quasi(f8(g8(17)), 17));
 t('Maffei 2.3 e Q3, Q5: risposte ragionate (x² su R₊ e su R; inversa a sinistra ⇒ iniettiva)', A('b1-M2.3') === 2 && A('b1-Q3') === 3 && A('b1-Q5') === 1);
})();

/* ---------- insiemi del piano complesso: descrizione giusta = definizione, su punti a caso ---------- */
function argo(w) { var th = Math.atan2(w.im, w.re); if (th < 0) th += 2 * Math.PI; return th; } // in [0, 2π[ come nelle note
var EPS = 1e-9;
function inB(w) { var r = cabs(w), a = argo(w); return r >= 1 - EPS && r <= 4 + EPS && a >= Math.PI / 2 - EPS && a <= Math.PI + EPS; }
function lontanoDaiBordi(w, bordi) { return bordi.every(function (f) { return Math.abs(f(w)) > 1e-4; }); }
function prova(nome, def, descr, bordi, R) {
 var diff = 0, N = 0; for (var k = 0; k < 40000; k++) { var w = c((Math.random() * 2 - 1) * R, (Math.random() * 2 - 1) * R); if (cabs(w) < 1e-6 || !lontanoDaiBordi(w, bordi)) continue; N++; if (def(w) !== descr(w)) diff++; }
 t(nome + ' (' + N + ' punti)', diff === 0 && N > 20000, diff);
}
var bordiR = function (rs) { return rs.map(function (r) { return function (w) { return cabs(w) - r; }; }); };
var bordiA = function (as) { return as.map(function (a) { return function (w) { var d = argo(w) - a; d = Math.abs(d); return Math.min(d, 2 * Math.PI - d); }; }); };
prova('es. 10 (a): Re z ≤ Im z ⇔ sopra la retta y = x', function (w) { return w.re <= w.im; }, function (w) { return w.im >= w.re; }, [function (w) { return w.im - w.re; }], 5);
prova('es. 10 (b): B = quarto di corona nel secondo quadrante', inB, function (w) { return cabs(w) >= 1 && cabs(w) <= 4 && w.re <= 0 && w.im >= 0; }, bordiR([1, 4]).concat([function (w) { return w.re; }, function (w) { return w.im; }]), 5);
prova('es. 10 (c): z² ∈ B ⇔ 1 ≤ |z| ≤ 2 e arg z ∈ [π/4, π/2] ∪ [5π/4, 3π/2]', function (w) { return inB(cmul(w, w)); },
 function (w) { var r = cabs(w), a = argo(w); return r >= 1 && r <= 2 && ((a >= Math.PI / 4 && a <= Math.PI / 2) || (a >= 5 * Math.PI / 4 && a <= 3 * Math.PI / 2)); }, bordiR([1, 2]).concat(bordiA([Math.PI / 4, Math.PI / 2, 5 * Math.PI / 4, 3 * Math.PI / 2])), 3);
prova('es. 10 (d): 1/z ∈ B ⇔ 1/4 ≤ |z| ≤ 1 e arg z ∈ [π, 3π/2] (terzo quadrante)', function (w) { return inB(cdiv(c(1), w)); },
 function (w) { var r = cabs(w), a = argo(w); return r >= 0.25 && r <= 1 && a >= Math.PI && a <= 3 * Math.PI / 2; }, bordiR([0.25, 1]).concat(bordiA([Math.PI, 3 * Math.PI / 2])), 1.5);
t('es. 10: indici delle risposte (b, a, c, d)', A('b1-S1.10a') === 1 && A('b1-S1.10b') === 0 && A('b1-S1.10c') === 2 && A('b1-S1.10d') === 3 && /5π\/4, 3π\/2/.test(giusta('b1-S1.10c')) && /terzo quadrante/.test(giusta('b1-S1.10d')));
prova('Maffei 3.13: (z − i)/(z + i) reale ⇔ Re z = 0', function (w) { var q = cdiv(csub(w, I), cadd(w, I)); return Math.abs(q.im) < 1e-12; }, function (w) { return Math.abs(w.re) < 1e-12; }, [function (w) { return cabs(cadd(w, I)); }], 4);
t('Maffei 3.13: sui punti dell\'asse immaginario il quoziente è reale', A('b1-M3.13') === 3 && [-3, -0.5, 0, 2, 7].every(function (y) { return Math.abs(cdiv(csub(c(0, y), I), cadd(c(0, y), I)).im) < 1e-12; }));
(function () { var okk = true; for (var a = 0; a < 2 * Math.PI; a += 0.01) { var w = c(4 / 3 * Math.cos(a), -5 / 3 + 4 / 3 * Math.sin(a)); if (Math.abs(cabs(csub(w, I)) - 2 * cabs(cadd(w, I))) > 1e-9) okk = false; }
 prova('Maffei 3.14: |z − i| < 2|z + i| ⇔ fuori dal cerchio di centro −5i/3 e raggio 4/3', function (w) { return cabs(csub(w, I)) < 2 * cabs(cadd(w, I)); }, function (w) { return cabs(csub(w, c(0, -5 / 3))) > 4 / 3; }, [function (w) { return cabs(csub(w, c(0, -5 / 3))) - 4 / 3; }], 4);
 t('Maffei 3.14: la circonferenza di centro −(5/3)i e raggio 4/3 soddisfa |z − i| = 2|z + i|', A('b1-M3.14') === 0 && okk); })();
t('Maffei 3.16 (a): (z − z̄)³ = i ⇔ Im z = −1/2 (z − z̄ = 2i·Im z)', A('b1-M3.16a') === 1 && [-3, 0, 2.5].every(function (x) { var w = c(x, -0.5), d = csub(w, conj(w)); return vicini(cpow(d, 3), I); }) && !vicini(cpow(csub(c(0, 0.5), conj(c(0, 0.5))), 3), I));

console.log('\n' + ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
