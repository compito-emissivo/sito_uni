/* Test dei dati del Blocco 3: coerenza con il registro e RISPOSTE dei quesiti ricalcolate una per una
 * (nucleo di calcolo per formule, n.o., bilanciamenti e stechiometria; ragionamento scritto qui per le definizioni). */
global.window = globalThis;
require('../js/core/registro.js'); require('../materie/chimica/materia.js'); require('../materie/chimica/b3/dati.js');
require('../materie/chimica/b3/core.js'); require('../materie/chimica/b3/atlante.js');
var C = ChimicaB3, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var b = SITO.byMateria.chimica.blocchi.filter(function (x) { return x.id === 'b3'; })[0];
t('blocco b3 registrato', !!b);
t('controlli di coerenza del registro: nessun errore', SITO.controlla().length === 0, SITO.controlla().join('; '));
var unita = {}; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { unita[u.id] = u; }); });
t('13 unità (d7: 2, d8: 5, d9: 6)', Object.keys(unita).length === 13, Object.keys(unita).length);
b.voci.forEach(function (v) {
 if (/^b3-/.test(v.id) || /^ex-/.test(v.id)) {} else t('id con prefisso valido: ' + v.id, false);
 if (v.typ === 'q' || (v.typ === 'ex' && b.quesiti[v.id])) t('quesito presente: ' + v.id, !!b.quesiti[v.id]);
 if (v.typ !== 'q' && !b.quesiti[v.id]) t('testo presente: ' + v.id, !!(b.testi[v.id] && b.testi[v.id].t.length > 20));
});
t('12 recupero attivo, 22 quesiti, 5 domande aperte', b.voci.filter(function (v) { return v.typ === 'ra'; }).length === 12 && b.voci.filter(function (v) { return v.typ === 'q'; }).length === 22 && b.voci.filter(function (v) { return v.typ === 'd'; }).length === 5);
Object.keys(b.quesiti).forEach(function (id) { var q = b.quesiti[id]; t('opzioni con prefisso a) b) ... in ' + id, q.o.every(function (o, i) { return o.indexOf('abcde'[i] + ') ') === 0; })); });
// id unici rispetto agli altri blocchi caricati (b1, b2 se presenti)
try { require('../materie/chimica/b1/dati.js'); } catch (e) {}
try { require('../materie/chimica/b2/dati.js'); } catch (e) {}
t('id unici in tutta la materia (con b1 e b2)', SITO.controlla().filter(function (e) { return /duplicato/.test(e); }).length === 0, SITO.controlla().join('; '));

/* ---- risposte: ogni quesito ricalcolato ---- */
function testo(o) { return o.replace(/^[a-e]\) /, ''); }
function idx(id) { return b.quesiti[id].a; }
function formulaDiOpzione(o) { // "Ca(ClO₃)₂" -> "Ca(ClO3)2"
 var SUB = '₀₁₂₃₄₅₆₇₈₉'; return testo(o).replace(/[₀-₉]/g, function (c) { return String(SUB.indexOf(c)); });
}
function stessaFormula(a, bb) { try { return JSON.stringify(sorted(C.parse(a).atomi)) === JSON.stringify(sorted(C.parse(bb).atomi)); } catch (e) { return false; } }
function sorted(o) { var r = {}; Object.keys(o).sort().forEach(function (k) { r[k] = o[k]; }); return r; }
function unicaFormula(id, giusta) { // l'opzione indicata è l'unica con quella composizione; null = "nessuna"
 var q = b.quesiti[id], hit = q.o.map(function (o, i) { return stessaFormula(formulaDiOpzione(o), giusta) ? i : -1; }).filter(function (i) { return i >= 0; });
 return hit;
}
var cat = function (f, q) { return C.CATIONI.filter(function (x) { return x.f === f && x.q === q; })[0]; }, an = function (f) { return C.ANIONI.filter(function (x) { return x.f === f; })[0]; };
function nomeAFormula(id, c, a, nomeAtteso) {
 var f = C.formulaSale(c, a), n = C.nomiSale(c, a), hit = unicaFormula(id, f);
 t(id + ': il nome «' + nomeAtteso + '» corrisponde a ' + f, n.stock === nomeAtteso || n.trad === nomeAtteso, n.stock + ' / ' + n.trad);
 if (hit.length) t(id + ': risposta = unica opzione ' + f, hit.length === 1 && hit[0] === idx(id), hit);
 else t(id + ': ' + f + ' non è tra le opzioni → "nessuna delle precedenti"', /nessuna/.test(b.quesiti[id].o[idx(id)]));
}
nomeAFormula('b3-Q3.1', cat('Ca', 2), an('ClO3'), 'clorato(V) di calcio');
nomeAFormula('b3-Q3.2', cat('Cu', 2), an('SO3'), 'solfato(IV) di rame(II)');
nomeAFormula('b3-Q3.3', cat('NH4', 1), an('NO3'), 'nitrato(V) di ammonio');
nomeAFormula('b3-Q3.4', cat('NH4', 1), an('NO2'), 'nitrato(III) di ammonio');
nomeAFormula('b3-Q3.5', cat('K', 1), an('HS'), 'idrogenosolfuro di potassio');
nomeAFormula('b3-Q3.13', cat('Na', 1), an('ClO'), 'clorato(I) di sodio');
nomeAFormula('b3-Q3.14', cat('Ca', 2), an('HCO3'), 'idrogenocarbonato(IV) di calcio');
nomeAFormula('ex-T-12012024B-6', cat('Ca', 2), an('SO3'), 'solfato(IV) di calcio');
nomeAFormula('ex-T-12012024D-6', cat('Na', 1), an('S'), 'solfuro di sodio');
nomeAFormula('ex-T-13092024-6', cat('Cu', 2), an('SO3'), 'solfato(IV) di rame(II)');
// Q3.6: n.o. possibili (tabella indipendente, dalle regole: H +1/−1/0; F −1/0; Fr 0/+1; Ca 0/+2)
var POSS = { F: [-1, 0], H: [-1, 0, 1], Fr: [0, 1], Ca: [0, 2] };
var giusti6 = ['F', 'H', 'Fr', 'Ca'].filter(function (e) { return [-1, 0, 1].every(function (v) { return POSS[e].indexOf(v) >= 0; }); });
t('Q3.6: solo H ha −1, 0, +1 → b)', giusti6.join() === 'H' && idx('b3-Q3.6') === 1);
t('Q3.6: H vale −1 in LiH e +1 in HCl (nucleo)', C.fstr(C.noSpecie('LiH').val.H) === '−1' && C.fstr(C.noSpecie('HCl').val.H) === '+1');
// definizioni: ossidante acquista elettroni e diminuisce il n.o.; riducente cede elettroni e aumenta il n.o.
var DEF = { ossidante: ['acquista elettroni', 'diminuisce il suo numero di ossidazione', 'si riduce'], riducente: ['cede elettroni', 'aumenta il suo numero di ossidazione', 'si ossida'] };
function defQ(id, chi) {
 var q = b.quesiti[id], giuste = q.o.map(testo).map(function (o, i) { return DEF[chi].indexOf(o) >= 0 ? i : -1; }).filter(function (i) { return i >= 0; });
 var atteso = giuste.length === 1 ? giuste[0] : q.o.length - 1;
 t(id + ': definizione di ' + chi + ' → ' + 'abcde'[atteso] + ')', idx(id) === atteso && (giuste.length === 1 || /nessuna/.test(q.o[atteso])));
}
defQ('b3-Q3.7', 'ossidante'); defQ('ex-T-12012024C-6', 'riducente'); defQ('ex-T-12012024D-5', 'riducente');
// Q3.8 volumi gassosi: solo specie (g)
t('Q3.8: moli di gas 1 → 1, rapporto 1 → c)', idx('b3-Q3.8') === 2 && testo(b.quesiti['b3-Q3.8'].o[2]) === '1');
// n.o.
function noQ(id, f, el, attesoTesto) { var v = C.fstr(C.noSpecie(f).val[el]); t(id + ': n.o. di ' + el + ' in ' + f + ' = ' + v, testo(b.quesiti[id].o[idx(id)]) === v.replace('\u2212', '−') && v === attesoTesto, v); }
noQ('b3-Q3.9', 'Na2S2O3', 'S', '+2'); noQ('b3-Q3.11', 'H2O2', 'O', '−1');
var mn = ['MnO2', 'K2MnO4', 'KMnO4', 'MnSO4', 'Mn2O3'].map(function (f) { return C.fval(C.noSpecie(f).val.Mn); });
t('Q3.10: Mn +7 solo in KMnO4 → c)', mn.filter(function (v) { return v === 7; }).length === 1 && mn.indexOf(7) === idx('b3-Q3.10'), mn.join());
t('Q3.12: Fe2(SO4)3 = solfato(VI) di ferro(III) → b)', testo(b.quesiti['b3-Q3.12'].o[idx('b3-Q3.12')]) === C.nomiSale(cat('Fe', 3), an('SO4')).stock);
var b15 = C.bilancia(['Al', 'HCl'], ['AlCl3', 'H2']), s15 = b15.c.reduce(function (a, x) { return a + x; }, 0);
t('Q3.15: somma dei coefficienti = ' + s15, testo(b.quesiti['b3-Q3.15'].o[idx('b3-Q3.15')]) === String(s15));
var L16 = C.limitante(C.bilancia(['N2', 'H2'], ['NH3']), { N2: 3, H2: 6 });
t('Q3.16: NH3 massime = ' + L16.prodotti.NH3, Math.abs(+testo(b.quesiti['b3-Q3.16'].o[idx('b3-Q3.16')]).replace(',', '.') - L16.prodotti.NH3) < 1e-9);
var r17 = C.redox(['Ag^+', 'Ag'], ['Cu', 'Cu^2+'], 'acido');
t('Q3.17: Ag+ ossidante (si riduce), Cu riducente → b)', r17.ok && r17.ossidante === 'Ag^+' && idx('b3-Q3.17') === 1);
var r18 = C.redox(['Cl2', 'Cl^-'], ['Cl2', 'ClO3^-'], 'basico');
t('Q3.18: Cl2 si riduce e si ossida (dismutazione) → c)', r18.ok && r18.ossidante === r18.riducente && idx('b3-Q3.18') === 2);
var s19 = C.semireazione('MnO4^-', 'Mn^2+', 'acido');
t('Q3.19: ' + s19.e + ' elettroni acquistati → b)', s19.tipo === 'riduzione' && testo(b.quesiti['b3-Q3.19'].o[idx('b3-Q3.19')]) === s19.e + ' acquistati');
t('Q3.20: propano ' + C.combustione('C3H8').O2 + ' mol O2', testo(b.quesiti['b3-Q3.20'].o[idx('b3-Q3.20')]) === C.combustione('C3H8').O2 + ' mol di O₂');
t('Q3.21: ionica netta senza spettatori (Na+ e Cl-) → a)', /^Ba²⁺ \+ SO₄²⁻ → BaSO₄\(s\)$/.test(testo(b.quesiti['b3-Q3.21'].o[idx('b3-Q3.21')])));
var resa = 3.9 / (10.0 / C.massaMolare('CaCO3') * C.massaMolare('CaO')) * 100, opz22 = b.quesiti['b3-Q3.22'].o.map(function (o) { return +testo(o).replace('%', ''); });
var vicino = opz22.reduce(function (best, v, i) { return Math.abs(v - resa) < Math.abs(opz22[best] - resa) ? i : best; }, 0);
t('Q3.22: resa ' + resa.toFixed(1) + '% → opzione più vicina', vicino === idx('b3-Q3.22') && Math.abs(opz22[vicino] - resa) < 1);
t('ex 12/01 B#2: formazione = elementi nella forma stabile → b)', idx('ex-T-12012024B-2') === 1 && /Na \+ ½ Cl₂ → NaCl/.test(b.quesiti['ex-T-12012024B-2'].o[1]));
t('ex 12/01 B#3: Mg sposta H2 dall\'HCl (bilanciata) → c)', idx('ex-T-12012024B-3') === 2 && C.bilancia(['Mg', 'HCl'], ['MgCl2', 'H2']).ok);
// ogni quesito ha una spiegazione e ogni testo d'esame dei compiti ha la soluzione nel nucleo
Object.keys(b.quesiti).forEach(function (id) { t('spiegazione presente in ' + id, !!b.quesiti[id].f); });
AtlasB3._core.PROB.forEach(function (p) { t('problema ' + p[0] + ' collegato alla voce ' + p[1], !!b.testi[p[1]] && !!C.PROBLEMI[p[0]]); });
b.voci.filter(function (v) { return /^ex-C/.test(v.id); }).forEach(function (v) { t('compito ' + v.id + ' ha la soluzione nello strumento', AtlasB3._core.PROB.some(function (p) { return p[1] === v.id; })); });

console.log(ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
