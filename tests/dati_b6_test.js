/* Test dei dati del Blocco 6 (risposte dei quesiti) e delle funzioni pure dei laboratori (atlante.js).
 * Le risposte numeriche sono ricalcolate; quelle concettuali sono ricavate dal modello (Δn, segno di ΔH, Q contro K)
 * dove possibile, altrimenti fissate qui con la motivazione. */
global.SITO = undefined;
require('../js/core/registro.js'); require('../materie/chimica/materia.js'); require('../materie/chimica/b6/dati.js');
require('../materie/chimica/b6/core.js'); require('../materie/chimica/b6/atlante.js'); require('../materie/chimica/b6/svolti.js');
var C = B6CORE, A = AtlasB6._core, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var b = SITO.byMateria.chimica.blocchi.filter(function (x) { return x.id === 'b6'; })[0], Q = b.quesiti;
function opz(id, i) { return Q[id].o[i].slice(3); }
function chiusa(id, attesa, perche) { t(id + ' = ' + 'abcde'[attesa] + ') · ' + perche, Q[id].a === attesa, Q[id].a); }

/* ---- struttura ---- */
t('controlli di coerenza del registro: nessun errore', SITO.controlla().length === 0, SITO.controlla().join('; '));
var unita = {}; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { unita[u.id] = 1; }); });
t('4 dispense (17–20) e 17 unità', b.dispense.length === 4 && Object.keys(unita).length === 17);
t('23 quesiti Q6.x del pretest', Object.keys(Q).filter(function (k) { return /^b6-Q6\./.test(k); }).length === 23);
t('ogni voce p/d/ra ha il testo, ogni q/ex a scelta ha il quesito', b.voci.every(function (v) { return v.typ === 'q' ? !!Q[v.id] : v.typ === 'ex' ? !!(Q[v.id] || b.testi[v.id]) : !!b.testi[v.id]; }));
t('opzioni con prefisso "a) "…"e) "', Object.keys(Q).every(function (k) { return Q[k].o.every(function (o, i) { return o.indexOf('abcde'[i] + ') ') === 0; }); }));
t('id d’esame unici in tutta la materia (ex-T-… / ex-C-…)', b.voci.filter(function (v) { return /^ex-/.test(v.id); }).every(function (v) { return /^ex-[TC]-/.test(v.id); }));
t('strumenti: unità esistenti', AtlasB6.tools.concat(SvoltiB6.tools).every(function (tl) { return tl.units.every(function (u) { return unita[u]; }); }));
t('strumenti: id senza trattini (onResult usa split("-"))', AtlasB6.tools.concat(SvoltiB6.tools).every(function (tl) { return tl.id.indexOf('-') < 0; }));
t('blocco registra gli strumenti AtlasB6 e SvoltiB6', b.atlante.join() === 'AtlasB6,SvoltiB6');

/* ---- quesiti numerici: risposta = opzione più vicina al valore calcolato ---- */
function vicina(id, val, parse) { var d = Q[id].o.map(function (o) { var x = parse(o.slice(3)); return isFinite(x) ? Math.abs(x - val) : Infinity; }); return d.indexOf(Math.min.apply(null, d)); }
var num = function (s) { return parseFloat(s.replace(',', '.')); };
var p3 = C.pH(C.hEsatto({ ca: 1e-7 }));
t('Q6.3: pH esatto di HCl 1e-7 = ' + p3.toFixed(3) + ' → b)', Q['b6-Q6.3'].a === vicina('b6-Q6.3', p3, num) && Q['b6-Q6.3'].a === 1);
var p14 = 14 + Math.log10(2 * 0.02);
t('Q6.14: Ba(OH)2 0,020 M → [OH⁻] = 0,040, pH ' + p14.toFixed(2), Q['b6-Q6.14'].a === vicina('b6-Q6.14', p14, num) && Math.abs(num(opz('b6-Q6.14', Q['b6-Q6.14'].a)) - p14) < 0.005);
var m15 = C.metodoDebole(0.1, 1.8e-5);
t('Q6.15: √(KaC) con verifica superata, pH ' + C.pH(m15.x).toFixed(2), m15.approx && Q['b6-Q6.15'].a === vicina('b6-Q6.15', C.pH(m15.x), num));
var E20 = C.pila({ E0: -0.25, n: 2, V: 1, sp: [{ nome: 'Ni', nu: -1, c: 1 }, { nome: 'n', nu: 1, ph: 's' }] }, { E0: 0.8, n: 1, V: 1, sp: [{ nome: 'Ag', nu: -1, c: 1 }, { nome: 'a', nu: 1, ph: 's' }] });
t('Q6.20: E° = 0,80 − (−0,25) = 1,05 V, catodo Ag → b)', Math.abs(E20.E0 - 1.05) < 1e-12 && E20.catodo === 'destra' && Q['b6-Q6.20'].a === 1);
var p21 = C.pila({ E0: -0.76, n: 2, V: 1, sp: [{ nome: 'Zn', nu: -1, c: 1 }, { nome: 'z', nu: 1, ph: 's' }] }, { E0: 0.34, n: 2, V: 1, sp: [{ nome: 'Cu', nu: -1, c: 0.01 }, { nome: 'c', nu: 1, ph: 's' }] });
t('Q6.21: fem ' + p21.fem.toFixed(3) + ' < 1,10 → b) minore', p21.fem < 1.1 && p21.fem > 0 && Q['b6-Q6.21'].a === 1);
var p22 = C.pila({ E0: 0.8, n: 1, V: 1, sp: [{ nome: 'Ag', nu: -1, c: 0.001 }, { nome: 'a', nu: 1, ph: 's' }] }, { E0: 0.8, n: 1, V: 1, sp: [{ nome: 'Ag', nu: -1, c: 0.1 }, { nome: 'a', nu: 1, ph: 's' }] });
t('Q6.22: E° = 0, E > 0, anodo = semicella meno concentrata → a)', p22.E0 === 0 && p22.fem > 0 && p22.catodo === 'destra' && Q['b6-Q6.22'].a === 0);
t('Q6.23: 2,00·965/96485 = 0,0200 → b)', Q['b6-Q6.23'].a === vicina('b6-Q6.23', C.moliElettroni(2, 965), num));
t('Q6.17: Mg(OH)2 1:2 → Kps = 4s³ → c)', Math.abs(C.kpsDaS(1e-3, 1, 2) - 4e-9) < 1e-20 && opz('b6-Q6.17', Q['b6-Q6.17'].a) === 'Kps = 4s³');
t('Q6.10: Δn = −2 → Kp = Kc(RT)⁻² → b)', C.dn({ sp: [{ ph: 'g', nu: -1 }, { ph: 'g', nu: -3 }, { ph: 'g', nu: 2 }] }) === -2 && opz('b6-Q6.10', Q['b6-Q6.10'].a) === 'Kp = Kc(RT)⁻²');
t('Q6.11: solidi esclusi → Kp = pCO₂ → c)', opz('b6-Q6.11', Q['b6-Q6.11'].a) === 'pCO₂');

/* ---- quesiti sul volume: il modello conferma "nessuno spostamento" quando Δn(gas) = 0 ---- */
function versoV(sp, n0, K) { var R = { sp: sp, dH: null }, rx = A.rxDi(R, K), e = C.equilibrio(rx, n0, { V: 10, T: 500 }); return A.versoDopo(R, A.disturbo(R, { n: e.n, V: 10, T: 500, K: K }, 'comprimi')).verso; }
var vHI = versoV([['HI', -2, 'g'], ['H2', 1, 'g'], ['I2', 1, 'g']], [1, 0.1, 0.1], 0.02);
t('Q6.4 e varianti: 2HI ⇌ H2 + I2 compresso → ' + vHI + ' → "la composizione non cambia"', vHI === 'nessuno' && opz('b6-Q6.4', Q['b6-Q6.4'].a) === 'la composizione non cambia' && opz('ex-T-28062024-1', Q['ex-T-28062024-1'].a) === 'la composizione non cambia' && opz('ex-T-31012024-1', Q['ex-T-31012024-1'].a) === 'la composizione non cambia');
var vAB = versoV([['A', -1, 'g'], ['B', -3, 'g'], ['C', 2, 'g'], ['D', 2, 'g']], [1, 1, 0.5, 0.5], 1);
t('Q6.6: A + 3B ⇌ 2C + 2D (Δn = 0) compresso → ' + vAB + ' → e) nessuna delle precedenti', vAB === 'nessuno' && Q['b6-Q6.6'].a === 4);
var vH2S = versoV([['H2S', -1, 'g'], ['H2', 1, 'g'], ['S', 1, 's']], [1, 0.2, 1], 0.5);
t('Q6.8: H2S ⇌ H2 + S(s) compresso → ' + vH2S + ' → c) inalterato', vH2S === 'nessuno' && Q['b6-Q6.8'].a === 2);
t('secondo appello n. 2: la pressione favorisce i prodotti se Δn gas < 0 → b)', versoV([['N2', -1, 'g'], ['H2', -3, 'g'], ['NH3', 2, 'g']], [1, 3, 0.5], 1e-3) === 'destra' && Q['ex-T-secondoappello-2'].a === 1);
t('Q6.13: esotermica, T↑ → K↓ → b)', C.vantHoff(1, -1e4, 300, 350) < 1 && Q['b6-Q6.13'].a === 1);
t('secondo appello n. 8: ΔH < 0, T↓ → K↑ → verso i prodotti → a)', C.vantHoff(1, -1e4, 300, 250) > 1 && Q['ex-T-secondoappello-8'].a === 0);
t('Q6.9: Q < K → verso i prodotti → b)', C.equilibrio({ sp: [{ ph: 'g', nu: -1 }, { ph: 'g', nu: 1 }], K: 2 }, [1, 1], { V: 1, T: 300 }).verso === 'destra' && Q['b6-Q6.9'].a === 1);
t('Q6.16 e secondo appello n. 9: CH3COONa basica, NaCl pH ≈ 7', A.zonaPH(C.pH(C.hEsatto({ cb: 0.1, acidi: [[0.1, 1.75e-5]] }))) === 'basico' && Q['b6-Q6.16'].a === 2 && A.zonaPH(C.pH(C.hEsatto({ ca: 0.1, cb: 0.1 }))) === 'neutro' && Q['ex-T-secondoappello-9'].a === 1);
t('Q6.18: ione comune, AgCl meno solubile in NaCl 0,10 → b)', C.sConIoni(1.8e-10, 1, 1, 0, 0.1) < C.sDaKpsPura(1.8e-10, 1, 1) && Q['b6-Q6.18'].a === 1);
t('Q6.19: Q > Kps precipita finché Q = Kps (non tutto) → b)', C.dopoPrecipitazione(1e-10, 1, 1, 1e-3, 1e-3).A > 0 && Q['b6-Q6.19'].a === 1);

/* ---- quesiti concettuali: risposta fissata con motivazione (dagli appunti) ---- */
chiusa('b6-Q6.1', 4, 'K non dipende da quantità iniziali né da P, vale anche per eterogenei, non è "nulla" coi solidi');
chiusa('b6-Q6.2', 3, 'K dipende solo da T (p. 225)');
chiusa('b6-Q6.5', 2, 'Arrhenius: base = libera OH⁻ (p. 231)');
chiusa('ex-T-31012024-3', 2, 'Arrhenius: base = libera OH⁻');
chiusa('ex-T-secondoappello-1', 2, 'Arrhenius: base = libera OH⁻');
chiusa('b6-Q6.7', 0, 'risposta attesa: deposito sul catodo metallico (con avviso)');
t('Q6.7 ha l’avviso sul catodo inerte', /inerte/.test(Q['b6-Q6.7'].f || ''));
chiusa('b6-Q6.12', 3, 'il catalizzatore non cambia K né la composizione (p. 228)');
chiusa('ex-T-07062024-3', 3, 'ponte salino: elettroneutralità (p. 244)');
chiusa('ex-T-19072024-10', 3, 'ponte salino: elettroneutralità (p. 244)');
chiusa('ex-T-12012024A-8', 1, 'pH 7: catione da base forte, anione da acido forte (p. 235)');
chiusa('ex-T-12012024C-8', 3, 'la pila si scarica quando la reazione è all’equilibrio (E = 0)');
chiusa('ex-T-secondoappello-3', 3, 'K da E° (log K = nE°/0,0592)');
chiusa('ex-T-secondoappello-7', 1, 'condizioni standard: Q = 1; fem 1,10 V, elettroni nel circuito esterno, Zn anodo');
t('test D 12/01/2024 n. 2: opzioni illeggibili → correzione disattivata con avviso', Q['ex-T-12012024D-2'].a === null && /illeggibil/.test(Q['ex-T-12012024D-2'].f));

/* ---- laboratori: funzioni pure ---- */
function R_(id) { return A.REAZIONI.filter(function (r) { return r.id === id; })[0]; }
function prova(id, tipo, i) { var R = R_(id), e = C.equilibrio(A.rxDi(R), R.n0, { V: R.V, T: R.T }); return A.versoDopo(R, A.disturbo(R, { n: e.n, V: R.V, T: R.T, K: R.K }, tipo, i)).verso; }
t('lab: N2O4 compresso → sinistra; espanso → destra', prova('n2o4', 'comprimi') === 'sinistra' && prova('n2o4', 'espandi') === 'destra');
t('lab: N2O4 (endotermica) scaldato → destra; raffreddato → sinistra', prova('n2o4', 'scalda') === 'destra' && prova('n2o4', 'raffredda') === 'sinistra');
t('lab: Haber scaldato → sinistra; compresso → destra', prova('nh3', 'scalda') === 'sinistra' && prova('nh3', 'comprimi') === 'destra');
t('lab: HI compresso → nessuno', prova('hi', 'comprimi') === 'nessuno');
t('lab: + reagente → destra, + prodotto → sinistra (PCl5)', prova('pcl5', 'aggiungi', 0) === 'destra' && prova('pcl5', 'aggiungi', 1) === 'sinistra');
t('lab: catalizzatore e gas inerte a V costante → nessuno', ['hi', 'pcl5', 'nh3', 'cw'].every(function (r) { return prova(r, 'catalizzatore') === 'nessuno' && prova(r, 'inerte') === 'nessuno'; }));
t('lab: aggiungere il solido (presente) → nessuno spostamento', prova('cw', 'aggiungi', 0) === 'nessuno' && prova('nh4hs', 'aggiungi', 0) === 'nessuno');
t('lab: CaCO3 con 0,02 mol (solido esaurito, Q < K), compresso → sinistra', (function () { var R = R_('caco3'), e = C.equilibrio(A.rxDi(R), [0.02, 0, 0], { V: R.V, T: R.T }); return !e.raggiunto && A.versoDopo(R, A.disturbo(R, { n: e.n, V: R.V, T: R.T, K: R.K }, 'comprimi')).verso === 'sinistra'; })());
t('lab: espressione di K senza solidi', A.espressioneK(R_('cw')) === 'p(H₂)·p(CO) / p(H₂O)' && A.espressioneK(R_('caco3')) === 'p(CO₂)');
t('lab: ogni reazione si porta all’equilibrio con i suoi valori iniziali', A.REAZIONI.every(function (R) { var e = C.equilibrio(A.rxDi(R), R.n0, { V: R.V, T: R.T }); return isFinite(e.xi) && (!e.raggiunto || Math.abs(C.lnQ(A.rxDi(R), e.n, { V: R.V, T: R.T }) - Math.log(R.K)) < 1e-9); }));
var zone = { af: 'acido', bf: 'basico', ad: 'acido', bd: 'basico', sa: 'basico', sb: 'acido', sn: 'neutro' }, okz = true;
Object.keys(zone).forEach(function (k) { [1e-1, 1e-3].forEach(function (c) { var r = A.casoPH(k, { C: c, K: 1.75e-5, nOH: 1 }); if (A.zonaPH(C.pH(r.hEx)) !== zone[k] || Math.abs(C.pH(r.h) - C.pH(r.hEx)) > 0.05) okz = false; }); });
t('lab pH: zona corretta e metodo d’esame entro 0,05 dal calcolo esatto (7 casi × 2 C)', okz);
t('lab pH: HCl 1e-8 resta acido (pH 6,98)', A.zonaPH(C.pH(A.casoPH('af', { C: 1e-8 }).hEx)) === 'acido' && Math.abs(C.pH(A.casoPH('af', { C: 1e-8 }).h) - 6.98) < 0.005);
t('lab pH: Ba(OH)2 0,02 → pH 12,60', Math.abs(C.pH(A.casoPH('bf', { C: 0.02, nOH: 2 }).h) - 12.60) < 0.005);
t('lab Kps: soglie solubile/poco solubile/insolubile (p. 237)', A.classeSolubilita(10) === 'solubile' && A.classeSolubilita(0.5) === 'poco solubile' && A.classeSolubilita(0.0019) === 'insolubile');
t('lab Kps: MgF2 da s = 1,17e-3 → s calcolata uguale', Math.abs(C.sDaKpsPura(A.SALI.filter(function (s) { return s[0] === 'MgF₂'; })[0][3], 1, 2) - 1.17e-3) < 1e-12);
t('lab Kps: masse molari di tutti i sali calcolabili', A.SALI.every(function (s) { return C.massaMolare(s[4]) > 0; }));
var cp = function (id) { return A.COPPIE.filter(function (c) { return c.id === id; })[0]; };
var sx = A.semicella(cp('zn'), [1], 1), dx = A.semicella(cp('cu'), [1], 1);
t('lab pila: Zn | Cu standard → catodo destra, 1,10 V', C.pila(sx, dx).catodo === 'destra' && Math.abs(C.pila(sx, dx).fem - 1.1) < 1e-12);
t('lab pila: Fe³⁺/Fe²⁺ (Pt) contro Ag con concentrazioni d’esame → catodo Fe (sinistra)', C.pila(A.semicella(cp('fe32'), [0.75, 0.25], 1), A.semicella(cp('ag'), [0.085], 0.25)).catodo === 'sinistra');
t('lab pila: tutte le coppie si combinano senza errori', A.COPPIE.every(function (a) { return A.COPPIE.every(function (c) { if (a === c) return true; var p = C.pila(A.semicella(a, a.sp.map(function (s) { return 0.1; }), 1), A.semicella(c, c.sp.map(function (s) { return 0.1; }), 1)); var s = C.scarica(A.semicella(a, a.sp.map(function () { return 0.1; }), 1), A.semicella(c, c.sp.map(function () { return 0.1; }), 1)); return isFinite(p.fem) && isFinite(s.q) && Math.abs(s.Efin) < 1e-6; }); }));

console.log('\n' + ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
