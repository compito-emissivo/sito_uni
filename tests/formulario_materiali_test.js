/* Test del formulario di Materiali strutturali: legami con unità e voci, testi, esempi delle calcolatrici, errori sui dati impossibili.
 * I conti dei singoli esercizi sono rifatti nei test dei blocchi (tests/materiali_b<N>_test.js). */
var C = require('./teoria_comune.js'); C.carica();
var g = globalThis, D = g.FORMULARI.materiali, ok = 0, ko = 0;
function t(n, c, i) { c ? ok++ : ko++; if (!c) console.log('FAIL ' + n + (i !== undefined ? '  [' + i + ']' : '')); }
var unita = {}, voci = {}, uU = {}, uV = {}, ids = {}, B = g.SITO.byMateria.materiali.blocchi;
B.forEach(function (b) { b.dispense.forEach(function (d) { d.unita.forEach(function (u) { unita[u.id] = b.n; }); }); b.voci.forEach(function (v) { voci[v.id] = v; }); });
D.formule.forEach(function (F) {
 t(F.id + ': id unico', !ids[F.id]); ids[F.id] = 1; uU[F.u] = 1; F.voci.forEach(function (v) { uV[v] = 1; });
 t(F.id + ': unità e voci', unita[F.u] === F.b && F.voci.length && F.voci.every(function (v) { return voci[v]; }), F.u + ' ' + F.voci.filter(function (v) { return !voci[v]; }).join());
 t(F.id + ': testi', F.f && F.cond && /\d/.test(F.fonte) && !/[§$]|undefined|\*\*/.test([F.f, F.cond, F.nota, F.der].join(' ')));
 if (!F.fn) return;
 var h = ''; try { h = JSON.stringify(F.fn(F.es.d)); } catch (e) { h = 'errore ' + e.message; }
 t(F.id + ': esempio', h.indexOf(F.es.r) >= 0 && !/NaN|undefined|Infinity/.test(h), h);
 t(F.id + ': campi ed esempio', F.v.every(function (c) { return F.es.d[c[0]] !== undefined; }) && Object.keys(F.es.d).every(function (k) { return F.v.some(function (c) { return c[0] === k; }); }));
 F.v.forEach(function (c) { ['', 'ciao'].forEach(function (z) { var d = Object.assign({}, F.es.d), m = 'nessun errore', r; d[c[0]] = z; try { r = JSON.stringify(F.fn(d)); if (r && !/NaN|undefined|Infinity/.test(r)) m = ''; } catch (e) { m = /undefined|not a function|of null/.test(e.message) ? e.message : ''; } t(F.id + ': ' + c[0] + ' = "' + z + '" gestito', !m, m + ' ' + r); }); });
});
t('ogni blocco ha formule', B.every(function (b) { return b.sim || b.n === 14 || D.blocchi[b.n]; }));
var m = Object.keys(unita).filter(function (u) { return !uU[u] && !/^sim-/.test(u); }); t('ogni unità ha una formula', !m.length, m.join());
m = Object.keys(voci).filter(function (v) { return !uV[v] && !/^sim-/.test(voci[v].u); }); t('ogni voce richiama una formula', !m.length, m.join());
console.log(ok + ' PASS, ' + ko + ' FAIL'); process.exitCode = ko ? 1 : 0;
