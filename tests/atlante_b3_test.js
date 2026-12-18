/* Test degli strumenti del Blocco 3 (materie/chimica/b3/atlante.js): banche dati, domande generate, verdetti. */
require('../materie/chimica/b3/core.js'); require('../materie/chimica/b3/atlante.js');
var C = ChimicaB3, A = AtlasB3._core, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var seed = 4242, rng = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

t('contratto: version, tools, mount, _core', AtlasB3.version && typeof AtlasB3.mount === 'function' && AtlasB3.tools.length > 0);
AtlasB3.tools.forEach(function (x) { t('id strumento senza trattini (mappatura onResult): ' + x.id, !/-/.test(x.id) && x.units.length > 0); });
var UNITA = ['d7-1', 'd7-2', 'd8-1', 'd8-2', 'd8-3', 'd8-4', 'd8-5', 'd9-1', 'd9-2', 'd9-3', 'd9-4', 'd9-5', 'd9-6'];
AtlasB3.tools.forEach(function (x) { t('unità esistenti per ' + x.id, x.units.every(function (u) { return UNITA.indexOf(u) >= 0; })); });

// banca del n.o.: ogni specie risolta, somma = carica
A.NOX.forEach(function (f) { var r = C.noSpecie(f); t('n.o. risolvibile: ' + f, r.ok); });
// banca del bilanciamento: soluzione unica, positiva, verificata da verificaCoef
A.BIL.forEach(function (x) {
 var b = C.bilancia(x.r, x.p);
 t('bilanciabile in modo unico: ' + x.l, b.ok, b.motivo);
 if (b.ok) {
  var v = A.verificaCoef(x.r, x.p, b.c.slice(0, x.r.length), b.c.slice(x.r.length));
  t('  verificaCoef accetta la soluzione', v.ok);
  var dop = A.verificaCoef(x.r, x.p, b.c.slice(0, x.r.length).map(function (k) { return 2 * k; }), b.c.slice(x.r.length).map(function (k) { return 2 * k; }));
  t('  il doppio è bilanciato ma non minimo', !dop.ok && dop.bil === true);
  var uno = A.verificaCoef(x.r, x.p, x.r.map(function () { return 1; }), x.p.map(function () { return 1; }));
  t('  tutti 1 rifiutato (se non è già la soluzione)', b.c.every(function (k) { return k === 1; }) ? uno.ok : !uno.ok);
 }
});
t('verificaCoef: coefficienti non interi o nulli rifiutati', !A.verificaCoef(['H2', 'O2'], ['H2O'], [2, 0], [2]).ok && !A.verificaCoef(['H2', 'O2'], ['H2O'], [1, 0.5], [1]).ok);
// banca redox: tutte risolte, atomi e carica conservati
A.RDX.forEach(function (x) { var r = C.redox(x.rid, x.oss, x.amb); t('semireazioni ok: ' + x.l, r.ok, r.motivo); });
// banca del limitante: le reazioni si bilanciano e le quantità sono positive
A.REAZ.forEach(function (x) {
 var b = C.bilancia(x.r, x.p); t('reazione del limitante bilanciata: ' + x.l, b.ok && x.m.length === x.r.length && x.m.every(function (v) { return v > 0; }));
 var mol = {}; x.r.forEach(function (f, i) { mol[f] = x.u === 'g' ? x.m[i] / C.massaMolare(f) : x.m[i]; });
 var L = C.limitante(b, mol), mi = 0, mf = 0;
 b.r.forEach(function (y) { mi += mol[y[1]] * C.massaMolare(y[1]); mf += L.resta[y[1]] * C.massaMolare(y[1]); }); b.p.forEach(function (y) { mf += L.prodotti[y[1]] * C.massaMolare(y[1]); });
 t('  massa conservata e limitante esaurito', Math.abs(mi - mf) < 1e-9 * mi + 1e-9 && L.resta[L.lim] === 0 && b.r.every(function (y) { return L.resta[y[1]] >= 0; }));
});
A.COMB.forEach(function (x) { var c = C.combustione(x[0]); t('combustione bilanciata: ' + x[1], c.eq.ok && c.O2 > 0); });
// domande generate: risposta tra le opzioni, opzioni distinte, risposta = ricalcolo
var bad = [];
for (var i = 0; i < 2000; i++) {
 var d = A.domandaNox(rng);
 if (d.opz.indexOf(d.ok) < 0) bad.push('nox risposta assente ' + d.f);
 if (d.opz.length !== new Set(d.opz).size || d.opz.length < 4) bad.push('nox opzioni ' + d.f + ' ' + d.opz);
 if (C.fstr(C.noSpecie(d.f).val[d.el]) !== d.ok) bad.push('nox ricalcolo ' + d.f);
 var n = A.domandaNome(rng), nomi = C.nomiSale(n.c, n.a);
 if (n.opz.indexOf(n.ok) < 0) bad.push('nome risposta assente ' + n.nome);
 if (n.opz.length < 4) bad.push('nome poche opzioni ' + n.nome + ': ' + n.opz);
 if (n.ok !== C.formulaSale(n.c, n.a) || (nomi.stock !== n.nome && nomi.trad !== n.nome)) bad.push('nome incoerente ' + n.nome);
 // nessun distrattore con la stessa composizione (anche in proporzione) della risposta
 n.opz.forEach(function (o) { if (o !== n.ok) { var a = C.parse(o).atomi, bb = C.parse(n.ok).atomi, ga = 0, gb = 0, k, same = true; for (k in a) ga = C.gcd(ga, a[k]); for (k in bb) gb = C.gcd(gb, bb[k]); for (k in a) if (a[k] / ga !== (bb[k] || 0) / gb) same = false; for (k in bb) if (bb[k] / gb !== (a[k] || 0) / ga) same = false; if (same) bad.push('distrattore equivalente ' + o + ' per ' + n.ok); } });
 // la somma delle cariche della formula giusta è zero
 var nc = C.indici(n.c, n.a); if (nc[0] * n.c.q + nc[1] * n.a.q !== 0) bad.push('cariche non neutre ' + n.ok);
}
t('4000 domande generate (n.o. e nomi): risposte coerenti e opzioni valide', bad.length === 0, bad.slice(0, 5).join(' | '));
// lettura dei numeri e tolleranza
t('leggiNum: "0,15" "1,2e-3" "18.58"', A.leggiNum('0,15') === 0.15 && A.leggiNum('1,2e-3') === 0.0012 && A.leggiNum('18.58') === 18.58 && isNaN(A.leggiNum('')));
t('confronta: ±2%', A.confronta(97.4, 97.46) && !A.confronta(90, 97.46) && A.confronta(0.150, 0.15));
console.log(ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
