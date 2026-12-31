/* Aiuto per i test di Materiali strutturali (non è un test). M = require('./materiali_comune.js')(N, { unita: n }):
 *  M.voce(id, valore, toll)  il numero nell'opzione giusta coincide con quello ricalcolato, e nessuna sbagliata gli va altrettanto vicino (se i numeri sono più d'uno basta che un altro sia lontano: quello si controlla a parte)
 *  M.giusta(id) testo dell'opzione giusta; M.scritto(unità, 'testo che finisce con un numero', valore) conto scritto nella teoria
 *  M.lab({ tipo: function (testo, n) → numero | testo dell'opzione | funzione(opzione) }) rifà ogni domanda dei laboratori rileggendo il testo;
 *     n = numeri del testo nell'ordine in cui compaiono; M.formula(id, dati) → testo dei risultati della calcolatrice */
'use strict';
var C = require('./teoria_comune.js'), SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function numeri(s) { // tutti i numeri di un testo: 1,67·10⁻⁷ → 1.67e-7
 var o = []; String(s).replace(/−/g, '-').replace(/(?:^|[^\w,.\d])(-?\d+(?:,\d+)?)(?:\s?·\s?10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))?/g, function (x, a, e) { o.push(+a.replace(',', '.') * Math.pow(10, e ? +e.replace('⁻', '-').replace('⁺', '').replace(/[⁰¹²³⁴-⁹]/g, function (c) { return SUP.indexOf(c); }) : 0)); return x; }); return o;
}
function numeriTutti(s) { return numeri(String(s).replace(/(\d)\s(?=\d{3}(?!\d))/g, '$1')); }
module.exports = function (n, o) {
 C.carica(); var g = globalThis, S = g.SITO, b = S.byMateria.materiali.blocchi.filter(function (x) { return x.n === n; })[0], Q = b.quesiti, ok = 0, ko = 0, X = { b: b, numeri: numeriTutti };
 var t = X.t = function (nome, c, i) { c ? ok++ : ko++; if (!c) console.log('FAIL ' + nome + (i !== undefined ? '  [' + i + ']' : '')); };
 var U = []; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { U.push(u.id); }); });
 t('unità attese', U.length === o.unita, U.length);
 t('registro coerente', !S.controlla().length, S.controlla().join(' | '));
 U.forEach(function (u) { var v = b.voci.filter(function (x) { return x.u === u; }); t(u + ': recupero attivo e almeno due altre voci', v.some(function (x) { return x.typ === 'ra'; }) && v.length > 2, v.length); });
 b.voci.forEach(function (v) { var ap = v.typ === 'ra' || v.typ === 'd' || (v.typ === 'ex' && !Q[v.id]); t(v.id + ': testo, spiegazione o risposta', ap ? b.testi[v.id] && b.risposte[v.id] && b.risposte[v.id].length > 60 : Q[v.id] && Q[v.id].f && Q[v.id].f.length > 20); });
 var K = Object.keys(Q), lunga = 0, L = [0, 0, 0, 0]; K.forEach(function (i) { var O = Q[i].o.map(function (x) { return x.slice(3); }), l = O.map(function (x) { return x.length; }), a = Q[i].a; L[a]++; t(i + ': quattro opzioni diverse', O.length === 4 && new Set(O).size === 4, O.join(' | ')); if (l.every(function (x, k) { return k === a || x < l[a] - 6; })) lunga++; });
 t('risposte su tutte le lettere', L.every(function (x) { return x >= K.length * 0.12; }), L.join()); t('la giusta non si riconosce dalla lunghezza', lunga <= K.length * 0.3, lunga + ' su ' + K.length);
 t('testi puliti', !/undefined|NaN|\d-\d|\*\*| - |\bnull\b/.test(JSON.stringify([Q, b.testi, b.risposte].map(Object.values))));
 X.giusta = function (i) { return Q[i].o[Q[i].a].slice(3); };
 X.voce = function (id, x, toll) { if (!/^ex-/.test(id)) id = 'b' + n + '-' + id; if (!Q[id]) return t(id + ' esiste', false); var y = numeriTutti(X.giusta(id))[0], G = numeriTutti(X.giusta(id)), z = Q[id].o.map(function (v, i) { var N = numeriTutti(v.slice(3)); return i === Q[id].a || N.some(function (q, k) { return k && G[k] !== undefined && Math.abs(q - G[k]) > 0.018 * Math.abs(G[k]); }) ? Infinity : Math.abs(N[0] - x); }); toll = toll || 0.006; t(id + ': ' + X.giusta(id), Math.abs(y - x) <= toll * Math.abs(x) + 1e-300 && z.every(function (d) { return !(d <= 3 * toll * Math.abs(x)); }), 'ricalcolato ' + x.toPrecision(6)); };
 X.scritto = function (u, testo, x, toll) { var h = g.TEORIA.parole(b.teoria[u].pezzi).replace(/\u200b/g, ''), N = numeriTutti(testo), y = N[N.length - 1]; t(u + ': «' + testo + '»', h.indexOf(testo) >= 0 && Math.abs(y - x) <= (toll || 0.006) * Math.abs(x), (h.indexOf(testo) < 0 ? 'NON SCRITTO, ' : '') + 'ricalcolato ' + x.toPrecision(6)); };
 X.formula = function (id, d) { var F = g.FORMULARI.materiali.formule.filter(function (f) { return f.id === id; })[0], q = {}; Object.keys(F.es.d).forEach(function (k) { q[k] = d && d[k] !== undefined ? String(d[k]) : F.es.d[k]; }); return F.fn(q).map(function (r) { return r[2]; }).join(' ; '); };
 X.lab = function (R, volte) {
  var A = g['AtlasMatB' + n], visti = {}; A._core.LAB.forEach(function (l) {
   t(l.id + ': unità esistenti', l.units.concat((l.domande || []).map(function (d) { return d[2]; })).every(function (u) { return U.indexOf(u) >= 0; }));
   Object.keys(l.casi || {}).forEach(function (k) { t(l.id + ': caso ' + k, b.voci.some(function (v) { return v.id === k; })); });
   t(l.id + ': descrizione', l.desc && l.desc.length > 40 && l.title);
   if (l.valori) { var P = [g.AnBanco.partenza(l)]; l.par.forEach(function (q) { (q.opz ? q.opz.map(function (z) { return z[0]; }) : [q.min, q.max]).forEach(function (v) { var z = {}; z[q.id] = typeof v === 'function' ? v(P[0]) : v; P.push(g.AnBanco.partenza(l, z)); }); }); P.forEach(function (p) { var h = JSON.stringify([l.valori(p), l.nota ? l.nota(p) : '', l.tabella ? l.tabella(p) : '']); t(l.id + ': valori leggibili', !/NaN|undefined|Infinity|null/.test(h), JSON.stringify(p) + ' ' + h.slice(0, 200)); }); }
   (l.domande || []).forEach(function (d) {
    t('tipo ' + d[0] + ' una volta sola', !visti[d[0]]); visti[d[0]] = 1; if (!R[d[0]]) return t('controllo per ' + d[0], false); var male = '', gia = {}, i;
    for (i = 0; i < (volte || 60) && !male; i++) { var e = g.AnBanco.domanda(l, d[0]), x; gia[e.testo] = 1; try { x = R[d[0]](e.testo, numeriTutti(e.testo), e); } catch (er) { male = er.message + ' ← ' + e.testo; break; }
     if (/NaN|undefined|\d-\d/.test(e.testo + e.sol)) male = 'testo sporco: ' + e.testo + ' / ' + e.sol; else if (!e.sol) male = 'senza soluzione';
     else if (e.opz) { var buone = e.opz.filter(function (z) { return typeof x === 'function' ? x(z) : z === x; }); if (buone.length !== 1 || e.opz[e.ok] !== buone[0]) male = e.testo + ' → ' + e.opz[e.ok] + ', ricalcolato ' + (typeof x === 'function' ? buone.join(' / ') : x) + ' fra ' + e.opz.join(' | '); }
     else if (!(Math.abs(e.atteso - x) <= Math.max(0.004 * Math.abs(x), 1e-300))) male = e.testo + ' → ' + e.atteso + ', ricalcolato ' + x; }
    t(d[0] + ': risposte ricalcolate', !male, male); t(d[0] + ': testi vari', Object.keys(gia).length > 3 || e && e.opz, Object.keys(gia).length);
   });
  });
  Object.keys(R).forEach(function (k) { t('il tipo ' + k + ' esiste', visti[k]); });
 };
 X.fine = function () { console.log('blocco ' + n + ': ' + ok + ' PASS, ' + ko + ' FAIL'); process.exitCode = ko ? 1 : 0; };
 return X;
};
