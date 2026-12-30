/* Ricerca nel sito: trova argomenti e domande dal codice (Q2.15, P1.1 c, D2.3) o da parole del testo.
 * Funzioni pure (nessun DOM): testate in tests/cerca_test.js.
 * CERCA.indice(SITO) -> [{key, voce, blocco, codice, titolo, testo}]
 * CERCA.trova(indice, domanda, max) -> [{key, voce, blocco, punti}] dal più pertinente.
 *
 * Ricerca in tutto il sito (argomenti, laboratori, formule, blocchi, pagine, domande), testata in tests/cerca_tutto_test.js:
 * CERCA.tutto(SITO, {formule, moduli, pagine, teoria}) -> { righe: [{tipo, h, titolo, sotto, mat, n, key}], parole }
 * CERCA.cerca(tutto, domanda, {tipo, mat, max}) -> { righe, n, perTipo, perMat, corretta }
 * CERCA.suggerisci(tutto, domanda, max) -> come cerca, con i tipi mescolati (al più 3 per tipo)
 * Singolare e plurale si equivalgono (vettore/vettori); una parola che non c'è da nessuna parte viene sostituita con la più
 * simile del sito, e `corretta` dice quale. */
(function (g) {
'use strict';
var C = {};

/* minuscole, senza accenti, trattini e spazi uniformi */
C.norm = function (s) {
 return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[\u2010-\u2015]/g, '-').replace(/[·•]/g, ' ').replace(/\s+/g, ' ').trim();
};
/* nomi delle lettere greche scritte in s: chi cerca "omega" non ha ω sulla tastiera */
var GRECHE = { α: 'alfa alpha', β: 'beta', γ: 'gamma', δ: 'delta', ε: 'epsilon', η: 'eta', θ: 'theta teta', λ: 'lambda', μ: 'mu', ν: 'nu', π: 'pi', ρ: 'rho', σ: 'sigma', τ: 'tau', φ: 'phi', χ: 'chi', ψ: 'psi', ω: 'omega' };
C.greche = function (s) {
 s = String(s || '').normalize('NFKD').toLowerCase().replace(/ς/g, 'σ'); return Object.keys(GRECHE).filter(function (x) { return s.indexOf(x) >= 0; }).map(function (x) { return GRECHE[x]; }).join(' ');
};
/* codice compatto di un'etichetta: "Q2.15" -> "q2.15", "P1.1 c" -> "p1.1c" */
var compatto = function (s) { return C.norm(s).replace(/\s+/g, ''); };
var CODICE = /^(q|p|d)\s*\d+\.\d+(\s*[a-z])?$/;

C.indice = function (SITO) {
 var out = [];
 SITO.materie.forEach(function (m) { m.blocchi.forEach(function (b) {
  var disp = {};
  b.dispense.forEach(function (d) { d.unita.forEach(function (u) { disp[u.id] = d.nome; }); });
  SITO.vociBlocco(b).forEach(function (v) {
   var q = b.quesiti[v.id], tx = b.testi[v.id], parti = [v.label, v.pg || ''];
   if (q) parti.push(q.t, (q.o || []).join(' '));
   if (tx) parti.push(tx.t);
   if (v.u && disp[v.u]) parti.push(disp[v.u]);
   out.push({ key: SITO.key(m.id, v.id), voce: v, blocco: b, codice: compatto(v.label), titolo: C.norm(v.label), testo: C.norm(parti.join(' ')) });
  });
 }); });
 return out;
};

C.trova = function (indice, domanda, max) {
 var q = C.norm(domanda); if (q.length < 2) return [];
 var qc = q.replace(/\s+/g, ''), parole = q.split(' ').filter(function (p) { return p.length > 1 || /\d/.test(p); });
 if (!parole.length) return [];
 var codice = CODICE.test(q);
 var out = [];
 indice.forEach(function (x) {
  var p = 0;
  if (x.codice === qc) p = 1000;                                    // codice esatto
  else if (codice && x.codice.indexOf(qc) === 0 && /^[a-z]$/.test(x.codice.slice(qc.length))) p = 800; // "P1.1" trova P1.1 a, b, c (non P1.10)
  else if (codice) return;                                           // un codice cerca solo codici
  else {
   if (!parole.every(function (w) { return x.testo.indexOf(w) >= 0; })) return;
   p = 100;
   if (x.titolo.indexOf(q) >= 0) p += 200;                           // la frase intera nel titolo
   parole.forEach(function (w) { if (x.titolo.indexOf(w) >= 0) p += 20; });
   if (x.voce.typ === 'u') p += 10;                                  // a parità, prima l'argomento
  }
  out.push({ key: x.key, voce: x.voce, blocco: x.blocco, punti: p });
 });
 out.sort(function (a, b) { return b.punti - a.punti || a.blocco.n - b.blocco.n; });
 return typeof max === 'number' ? out.slice(0, max) : out;
};

/* ---------- tutto il sito ---------- */
C.TIPI = [['pag', 'Pagine e blocchi'], ['arg', 'Argomenti'], ['teo', 'Teoria'], ['lab', 'Laboratori'], ['for', 'Formule'], ['dom', 'Domande ed esercizi']];
var PESO = { pag: 6, arg: 5, teo: 4.5, lab: 4, 'for': 3, dom: 0 };
/* solo lettere e cifre, una spazio tra una parola e l'altra e ai due capi: " legge di hess " */
var parole = function (s) { return C.norm(s).replace(/[^a-z0-9\u0370-\u03ff.]+/g, ' ').replace(/\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim(); };
var senzaTag = function (s) { return String(s || '').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;|&#\d+;/g, ' '); };
/* parola senza le vocali finali: vettore, vettori → vettor */
var radice = function (w) { return w.length > 3 ? w.replace(/[aeiou]+$/, '') : w; };
var senzaNumero = function (s) { return String(s).replace(/^Blocco \d+\s*[–·-]\s*/, '').replace(/^\d+ · /, ''); };

C.tutto = function (SITO, opz) {
 opz = opz || {};
 var L = [], W = {};
 var metti = function (tipo, h, titolo, sotto, mat, n, testo, altro) {
  var r = { tipo: tipo, h: h, titolo: titolo, sotto: sotto, mat: mat, n: n, cod: compatto(titolo), tit: ' ' + parole(titolo) + ' ', txt: ' ' + parole(testo.join(' ')) + ' ' };
  for (var k in altro || {}) r[k] = altro[k];
  L.push(r);
 };
 (opz.pagine || []).forEach(function (p) { metti('pag', p[0], p[1], p[2], null, 0, [p[1], p[2]]); });
 SITO.materie.forEach(function (m) {
  var mb = m.breve || m.nome;
  metti('pag', 'm/' + m.id, m.nome, 'Materia', m.id, 0, [m.nome, mb, m.id]);
  m.blocchi.forEach(function (b) {
   var nome = {}, disp = {}, dove = mb + ', Blocco ' + b.n, tb = senzaNumero(b.titolo);
   b.dispense.forEach(function (d) { d.unita.forEach(function (u) { nome[u.id] = senzaNumero(u.nome); disp[u.id] = d.nome; }); });
   metti('pag', 'm/' + m.id + '/' + b.id, 'Blocco ' + b.n + ' · ' + tb, mb, m.id, b.n, ['Blocco ' + b.n, tb, m.nome, mb].concat(b.dispense.map(function (d) { return d.nome; })));
   SITO.vociBlocco(b).forEach(function (v) {
    var q = b.quesiti[v.id], tx = b.testi[v.id], key = SITO.key(m.id, v.id), base = 'm/' + m.id + '/' + b.id + '/disp/' + v.u;
    if (v.typ === 'u') metti('arg', base, nome[v.u], dove, m.id, b.n, [v.label, v.pg, disp[v.u]], { key: key });
    else metti('dom', v.u ? base + '/' + v.id : 'm/' + m.id + '/' + b.id + '/tipo', v.label, dove, m.id, b.n, [v.label, v.pg, q ? q.t + ' ' + q.o.join(' ') : '', tx ? tx.t : '', disp[v.u]], { key: key });
   });
   // pagine di teoria, solo se chi chiama dà la funzione che ne ricava le parole
   if (opz.teoria) Object.keys(b.teoria || {}).forEach(function (u) { if (nome[u]) metti('teo', 'm/' + m.id + '/' + b.id + '/teoria/' + u, nome[u], dove, m.id, b.n, [nome[u], b.teoria[u].domanda, opz.teoria(b.teoria[u].pezzi, b, u)]); });
   (opz.moduli ? opz.moduli(b) : []).forEach(function (A) { A.tools.forEach(function (t) {
    if (!t.nascosto) metti('lab', 'm/' + m.id + '/' + b.id + '/vis/' + t.id, t.title, dove, m.id, b.n, [t.title, t.desc].concat((t.units || []).map(function (u) { return nome[u]; })), { desc: t.desc });
   }); });
  });
  var F = (opz.formule || {})[m.id];
  if (F) F.formule.forEach(function (f) { metti('for', 'formule/' + m.id + '/' + f.id, senzaTag(f.t), mb + ', Blocco ' + f.b, m.id, f.b, [senzaTag(f.t), f.id, senzaTag(f.f), senzaTag(f.cond), senzaTag(f.nota), C.greche(senzaTag(f.f) + senzaTag(f.cond) + senzaTag(f.nota))]); });
 });
 L.forEach(function (r) { (r.tit + r.txt).split(' ').forEach(function (w) { if (w.length > 3 && /^[a-z]+$/.test(w)) W[w] = (W[w] || 0) + 1; }); });
 var rad = {}; Object.keys(W).forEach(function (w) { var k = radice(w); (rad[k] = rad[k] || []).push(w); });
 return { righe: L, parole: W, radici: rad };
};

/* distanza tra due parole: lettere sbagliate, mancanti, in più o scambiate; oltre max si ferma */
C.distanza = function (a, b, max) {
 if (Math.abs(a.length - b.length) > max) return max + 1;
 var p2 = null, p = [], c, i, j; for (j = 0; j <= b.length; j++) p[j] = j;
 for (i = 1; i <= a.length; i++) {
  c = [i]; var min = i;
  for (j = 1; j <= b.length; j++) {
   c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
   if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
   if (c[j] < min) min = c[j];
  }
  if (min > max) return max + 1;
  p2 = p; p = c;
 }
 return p[b.length];
};
/* parola del sito più simile a w (null se nessuna è abbastanza vicina): a parità di errori la più usata */
C.simile = function (T, w) {
 if (w.length < 4 || !/^[a-z]+$/.test(w)) return null;
 var max = w.length < 7 ? 1 : 2, best = null, bd = max + 1;
 Object.keys(T.parole).forEach(function (x) { var d = C.distanza(w, x, Math.min(max, bd)); if (d < bd || (d === bd && best && T.parole[x] > T.parole[best])) { bd = d; best = x; } });
 return bd <= max ? best : null;
};
/* quanto una riga risponde a una parola: titolo prima del testo, parola intera prima di un pezzo; 0 = non c'è */
function peso(r, w, uguali) {
 var i, x = 0;
 for (i = 0; i < uguali.length; i++) {
  if (r.tit.indexOf(' ' + uguali[i] + ' ') >= 0) return i ? 9 : 10;
  if (!x && r.txt.indexOf(' ' + uguali[i] + ' ') >= 0) x = 3;
 }
 if (r.tit.indexOf(' ' + w) >= 0) return 8;
 if (w.length > 2 && r.tit.indexOf(w) >= 0) return 5;
 return x || (r.txt.indexOf(' ' + w) >= 0 ? 2 : w.length > 2 && r.txt.indexOf(w) >= 0 ? 1 : 0);
}
function trovate(T, W) {
 var U = W.map(function (w) { return [w].concat((T.radici[radice(w)] || []).filter(function (x) { return x !== w; })); }), frase = ' ' + W.join(' '), out = [];
 T.righe.forEach(function (r) {
  var p = 0; for (var i = 0; i < W.length; i++) { var x = peso(r, W[i], U[i]); if (!x) return; p += x; }
  p = p / W.length + PESO[r.tipo] / 10 + (r.tit === frase + ' ' ? 6 : r.tit.indexOf(frase) === 0 ? 3 : r.tit.indexOf(frase) > 0 ? 2 : 0) - Math.min(r.tit.length, 80) / 100;
  out.push({ r: r, p: p });
 });
 return out;
}
C.cerca = function (T, domanda, opz) {
 opz = opz || {};
 var vuoto = { righe: [], n: 0, perTipo: {}, perMat: {}, corretta: null }, q = C.norm(domanda), qc = q.replace(/\s+/g, ''), out, corretta = null;
 if (q.length < 2) return vuoto;
 if (CODICE.test(q)) out = T.righe.filter(function (r) { return r.cod === qc || (r.cod.indexOf(qc) === 0 && /^[a-z]$/.test(r.cod.slice(qc.length))); }).map(function (r) { return { r: r, p: r.cod === qc ? 2 : 1 }; });
 else {
  var W = parole(domanda).split(' ').filter(function (w) { return w.length > 1 || /[\d\u0370-\u03ff]/.test(w); }); if (!W.length) return vuoto;
  // le paroline contano solo se da sole: "legge di hess" = "legge hess"
  var forti = W.filter(function (w) { return !/^(il|lo|la|le|gli|un|una|di|del|dei|della|delle|dell|da|dal|in|nel|con|su|per|tra|fra|ed|al|allo|alla|come|che|si|cosa)$/.test(w); }); if (forti.length) W = forti;
  out = trovate(T, W);
  if (!out.length) {
   var N = W.map(function (w) { return trovate(T, [w]).length ? w : C.simile(T, w) || w; });
   if (N.join(' ') !== W.join(' ')) { out = trovate(T, N); if (out.length) corretta = N.join(' '); }
  }
 }
 out.sort(function (a, b) { return b.p - a.p || a.r.n - b.r.n; });
 var perTipo = {}, perMat = {}, righe = [];
 out.forEach(function (x) {
  var t = !opz.tipo || x.r.tipo === opz.tipo, m = !opz.mat || x.r.mat === opz.mat;
  if (m) perTipo[x.r.tipo] = (perTipo[x.r.tipo] || 0) + 1;
  if (t && x.r.mat) perMat[x.r.mat] = (perMat[x.r.mat] || 0) + 1;
  if (t && m) righe.push(x.r);
 });
 return { righe: typeof opz.max === 'number' ? righe.slice(0, opz.max) : righe, n: righe.length, perTipo: perTipo, perMat: perMat, corretta: corretta };
};
C.suggerisci = function (T, domanda, max) {
 var x = C.cerca(T, domanda), per = {}, L = [];
 x.righe.forEach(function (r) { if (L.length < max && (per[r.tipo] = (per[r.tipo] || 0) + 1) <= 3) L.push(r); });
 return { righe: L, n: x.n, corretta: x.corretta };
};

C.parole = parole;
g.CERCA = C;
if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
