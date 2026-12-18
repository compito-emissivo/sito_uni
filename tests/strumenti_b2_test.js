/* Test degli strumenti Lewis / ibridi / interazioni del Blocco 2 */
require('../materie/chimica/b2/atlante.js'); require('../materie/chimica/b2/strumenti.js');
var X = AtlasB2x._core, C = AtlasB2._core, ok = 0, ko = 0;
function t(n, c, i) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? '  [' + i + ']' : '')); }
var m = C.molByName;
// procedura della docente: esempi degli appunti
var p = X.procedura(m('CO₂')); t('CO₂: 16 e⁻, 24 per gusci pieni, 8 di legame, 4 legami', p.ve === 16 && p.need === 24 && p.eb === 8 && p.nLegami === 4);
p = X.procedura(m('HCN')); t('HCN: 10 e⁻, 18 per gusci pieni (H=2), 4 legami', p.ve === 10 && p.need === 18 && p.nLegami === 4);
p = X.procedura(m('CO₃²⁻')); t('CO₃²⁻: 24 e⁻, 32, 4 legami (un doppio)', p.ve === 24 && p.need === 32 && p.nLegami === 4);
p = X.procedura(m('SF₄')); t('SF₄: il metodo dà 3 legami < 4: guscio espanso', p.ve === 34 && p.nLegami === 3 && p.espanso);
t('PCl₅, SF₆, I₃⁻, XeF₂: metodo non funziona', ['PCl₅', 'SF₆', 'I₃⁻', 'XeF₂'].every(function (k) { return X.procedura(m(k)).espanso; }));
t('BF₃: il metodo (ottetto) dà 4 legami, la struttura a FC minime ne ha 3', X.procedura(m('BF₃')).nLegami === 4 && X.procedura(m('BF₃')).sboMostrata === 3);
// risonanza
t('strutture limite: NO₃⁻ 3, CO₃²⁻ 3, O₃ 2, NO₂⁻ 2, CO₂ 1, CH₄ 1', X.strutture(m('NO₃⁻')).length === 3 && X.strutture(m('CO₃²⁻')).length === 3 && X.strutture(m('O₃')).length === 2 && X.strutture(m('NO₂⁻')).length === 2 && X.strutture(m('CO₂')).length === 1 && X.strutture(m('CH₄')).length === 1);
t('HCN e SOCl₂: nessuna risonanza (terminali diversi)', X.strutture(m('HCN')).length === 1 && X.strutture(m('SOCl₂')).length === 1);
X.strutture(m('NO₃⁻')).forEach(function (T, i) { var L = C.lewis(['x', 'N', -1, T, 0, '']); t('NO₃⁻ struttura ' + (i + 1) + ': FC N +1, somma −1', L.fcC === 1 && L.fcC + L.fcT.reduce(function (a, b) { return a + b; }, 0) === -1); });
t('ottetto: BF₃ incompleto, SF₆ espanso, CH₄ ottetto, BeCl₂ incompleto', X.ottetto(m('BF₃')) === 'ottetto incompleto' && X.ottetto(m('SF₆')) === 'guscio espanso' && X.ottetto(m('CH₄')) === 'ottetto' && X.ottetto(m('BeCl₂')) === 'ottetto incompleto');
// ibridi
var M = X.MOLV, sp = function (k) { return X.sigmaPi(M[k]); };
[['CH₄', 4, 0], ['C₂H₆', 7, 0], ['C₂H₄', 5, 1], ['C₂H₂', 3, 2], ['HCN', 2, 2], ['CO₂', 2, 2], ['N₂', 1, 2], ['CH₂O', 3, 1], ['acrilonitrile CH₂=CH−C≡N', 6, 3], ['allene H₂C=C=CH₂', 6, 2], ['benzene C₆H₆ (una struttura di Kekulé)', 12, 3]].forEach(function (x) { var s = sp(x[0]); t(x[0] + ': ' + x[1] + ' σ, ' + x[2] + ' π', s.s === x[1] && s.p === x[2], s.s + '/' + s.p); });
var ib = function (k, i) { return X.ibrido(M[k], i); };
t('ibridazioni: CH₄ sp³, C₂H₄ sp², C₂H₂ sp, HCN C sp e N sp, CO₂ C sp', ib('CH₄', 0) === 'sp³' && ib('C₂H₄', 0) === 'sp²' && ib('C₂H₂', 1) === 'sp' && ib('HCN', 0) === 'sp' && ib('HCN', 2) === 'sp' && ib('CO₂', 0) === 'sp');
t('allene sp², sp, sp² (Q2.20)', ib('allene H₂C=C=CH₂', 0) === 'sp²' && ib('allene H₂C=C=CH₂', 1) === 'sp' && ib('allene H₂C=C=CH₂', 2) === 'sp²');
t('acrilonitrile: C1 sp², C2 sp², C3 sp, N sp (P2.2)', ['sp²', 'sp²', 'sp', 'sp'].every(function (v, i) { return ib('acrilonitrile CH₂=CH−C≡N', i) === v; }));
t('benzene: tutti i C sp²', [0, 1, 2, 3, 4, 5].every(function (i) { return ib('benzene C₆H₆ (una struttura di Kekulé)', i) === 'sp²'; }));
t('H₂O e NH₃: centrale sp³', ib('H₂O', 0) === 'sp³' && ib('NH₃', 0) === 'sp³');
// coerenza con Q2.19 (etene 5σ 1π → b)
global.SITO = undefined; require('../js/core/registro.js'); require('../materie/chimica/materia.js'); require('../materie/chimica/b2/dati.js');
var Q = SITO.byMateria.chimica.blocchi[0].quesiti;
t('Q2.19 = b (5σ, 1π) come il modello', Q['b2-Q2.19'].a === 1 && sp('C₂H₄').s === 5 && sp('C₂H₄').p === 1);
t('Q2.20 = b (sp², sp, sp²)', Q['b2-Q2.20'].a === 1);
t('Q2.3, Q2.7: le molecole con C=C sono sp², C₂H₂ sp', Q['b2-Q2.7'].a === 2 && ib('C₂H₄', 0) === 'sp²' && Q['b2-Q2.6'].a === 1 && ib('C₂H₂', 0) === 'sp');
// ΔEN, slide 13 e problema 2.3
var tl = function (a, b) { return X.tipoLegame(a, b).tipo; };
t('P2.3: NaCl ionico (2,23), MgO ionico (2,13), HCl polare (0,96), Cl₂ puro (0), C–F polare (1,43)', tl('Na', 'Cl') === 'ionico' && tl('Mg', 'O') === 'ionico' && tl('H', 'Cl') === 'covalente polare' && tl('Cl', 'Cl') === 'covalente puro (apolare)' && tl('C', 'F') === 'covalente polare');
t('C–H 0,35: covalente puro secondo la slide', tl('C', 'H') === 'covalente puro (apolare)');
t('H–F 1,78: zona di confine della slide', /confine/.test(tl('H', 'F')));
t('ΔEN Na–Cl = 2,23', X.tipoLegame('Na', 'Cl').d === 2.23);
// ebollizione: ordini noti
var S = X.SOST, gt = function (a, b) { return S[a][0] > S[b][0]; };
t('alcani: CH₄ < C₂H₆ < C₃H₈ < C₄H₁₀', gt('C₂H₆', 'CH₄') && gt('C₃H₈', 'C₂H₆') && gt('n-C₄H₁₀', 'C₃H₈'));
t('n-pentano > neopentano (Q2.21)', gt('n-pentano', 'neopentano'));
t('HF anomalo: HF > HI > HBr > HCl (P2.4 b)', gt('HF', 'HI') && gt('HI', 'HBr') && gt('HBr', 'HCl'));
t('H₂O > H₂S (P2.4 c)', gt('H₂O', 'H₂S'));
t('etanolo > dimetiletere > propano (P2.4 a)', gt('CH₃CH₂OH', 'CH₃OCH₃') && gt('CH₃OCH₃', 'C₃H₈'));
t('alogeni: F₂ < Cl₂ < Br₂ < I₂', gt('Cl₂', 'F₂') && gt('Br₂', 'Cl₂') && gt('I₂', 'Br₂'));
t('C₆H₅Cl > C₆H₆ > CCl₄ > CF₄ > CH₄ (Q2.10)', gt('C₆H₅Cl', 'C₆H₆') && gt('C₆H₆', 'CCl₄') && gt('CCl₄', 'CF₄') && gt('CF₄', 'CH₄') && Q['b2-Q2.10'].a === 1);
t('legami a idrogeno: HF, H₂O, etanolo, NH₃; non CH₃OCH₃', ['HF', 'H₂O', 'CH₃CH₂OH', 'NH₃'].every(function (k) { return S[k][1] === 'H'; }) && S['CH₃OCH₃'][1] === 'D');
// generatori
var seed = 3, rng = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }, bad = [];
for (var i = 0; i < 3000; i++) {
 var tool = ['lewis', 'ibridi', 'interazioni'][i % 3], tipo = { lewis: ['ve', 'fc', 'ott'], ibridi: ['sigma', 'pi', 'ibr'], interazioni: ['legame', 'eb', 'int'] }[tool][Math.floor(i / 3) % 3], e = X.genEs(tool, tipo, rng);
 if (e.opz.indexOf(e.ok) < 0) bad.push(tool + '/' + tipo + ' risposta assente ' + e.ok + ' ' + e.opz);
 if (e.opz.some(function (o, j) { return e.opz.indexOf(o) !== j; })) bad.push('opzioni doppie ' + e.opz);
 if (tool === 'lewis' && tipo === 'ott' && X.AMBIGUI.indexOf(e.mol) >= 0) bad.push('ottetto su molecola ambigua ' + e.mol);
 if (tool === 'interazioni' && tipo === 'legame' && /confine/.test(e.ok)) bad.push('legame in zona di confine');
 if (tool === 'interazioni' && tipo === 'eb' && S[e.ok][0] < Math.max(S[e.opz[0]][0], S[e.opz[1]][0])) bad.push('eb sbagliata');
}
t('3000 esercizi coerenti', bad.length === 0, bad.slice(0, 4).join(' | '));
console.log(ok + ' PASS, ' + ko + ' FAIL'); if (ko) process.exitCode = 1;
