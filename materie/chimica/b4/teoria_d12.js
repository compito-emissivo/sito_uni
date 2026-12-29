/* Teoria del Blocco 4 · dispensa 12 (teoria cinetica dei gas), 10 slide della prof.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d12_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C;

function figUrto() {
 var h = T.riq(60, 30, 150, 110, { c: C.tx, r: 0 }) + T.linea(210, 30, 210, 140, C.s, 0, 4);
 h += T.freccia(100, 66, 196, 66, C.p) + T.palla(92, 66, 8, C.p) + s(134, 56, '+v_x', { a: 'middle', c: C.p }) + T.freccia(196, 110, 108, 110, C.d) + T.palla(200, 110, 8, C.d) + s(142, 130, '−v_x', { a: 'middle', c: C.d });
 h += T.linea(60, 154, 210, 154, C.mu) + T.linea(60, 149, 60, 159, C.mu) + T.linea(210, 149, 210, 159, C.mu) + s(135, 172, 'L', { a: 'middle' });
 return T.svg(336, 182, 'Molecola che va verso la parete con velocità più vx e torna con meno vx', h + s(222, 76, 'la parete', { g: 13 }) + s(222, 94, 'riceve 2mv_x', { b: 1, c: C.s }));
}
/* Maxwell per N2; v in centinaia di m/s, f per 100 m/s. */
function mx(TK, M) { var vp = Math.sqrt(2 * 8.31 * TK / M) / 100; return function (v) { return 4 / Math.sqrt(Math.PI) * v * v / (vp * vp * vp) * Math.exp(-v * v / vp / vp); }; }
function figTubo() {
 var h = T.riq(20, 40, 300, 34, { c: C.tx, r: 6 }) + T.riq(196, 41, 6, 32, { f: C.s, r: 0 }) + T.freccia(34, 57, 186, 57, C.p) + T.freccia(306, 57, 212, 57, C.d);
 h += s(24, 28, 'NH₃ (17)', { b: 1, c: C.p }) + s(316, 28, 'HCl (36,5)', { a: 'end', b: 1, c: C.d }) + s(199, 28, 'anello', { a: 'middle', g: 13, c: C.s }) + s(110, 96, '13,4 cm', { a: 'middle', c: C.p }) + s(260, 96, '9,1 cm', { a: 'middle', c: C.d });
 return T.svg(340, 108, 'Tubo lungo 22,5 cm: NH3 percorre 13,4 cm da sinistra, HCl 9,1 cm da destra, e dove si incontrano si forma un anello bianco', h);
}

SITO.teoria('chimica', 'b4', {
'd12': { filo: 'La dispensa 11 dice <b>che cosa</b> fanno i gas, questa dice <b>perché</b>. Prendi delle palline, falle rimbalzare con le leggi di Newton, e salta fuori PV = nRT da solo. Il premio è capire che cosa misura davvero un termometro: la velocità con cui si agitano le molecole. È fisica del primo anno, applicata a qualcosa che non si vede.' },

'd12-1': { domanda: 'Un gas è quasi tutto vuoto. Con che cosa spinge sulle pareti?', pezzi: [
 ['h', 'Grandine su un tetto'],
 ['p', 'Un chicco solo fa «tic». Miliardi di chicchi al secondo fanno una <b>spinta continua</b>. La pressione di un gas è questo: molecole che rimbalzano sulle pareti, così tante e così spesso che sembra una forza costante.'],
 ['p', 'Il modello è quello del gas ideale: puntini, sempre in moto, urti elastici, nessuna attrazione. Vediamo quanta pressione fanno, un passo alla volta. Lo scopo è capire la storia, non ricordare le righe.'],
 ['fig', figUrto(), 'Slide 3. Una scatola cubica di lato L. La molecola arriva a +v_x e rimbalza a −v_x.'],
 ['passi', 'Dal rimbalzo alla pressione (slide 3–5)', [
  ['Δp = 2 · m · v_x', 'rimbalzando inverte la velocità: da +mv_x a −mv_x. La parete riceve la differenza'],
  ['t* = ' + fr('2L', 'v_x'), 'per tornare sulla stessa parete deve fare avanti e indietro'],
  ['f_x = ' + fr('2mv_x', '2L/v_x') + ' = ' + fr('m · v_x²', 'L'), 'forza media = quantità di moto diviso tempo'],
  ['F_x = N · ' + fr('m · (v_x²)_{medio}', 'L'), 'N molecole: uso la media dei quadrati'],
  ['(v²)_{medio} = 3 · (v_x²)_{medio}', 'nessuna direzione è speciale: x, y e z valgono uguale'],
  ['P = ' + fr('F_x', 'L²') + ' = ' + fr('1', '3') + ' · ' + fr('N · m · (v²)_{medio}', 'V'), 'divido per l’area; L² · L è il volume V']]],
 ['f', 'P · V = ' + fr('1', '3') + ' · N · m · (v²)_{medio}', [['N', 'numero di <b>molecole</b>'], ['m', 'massa di <b>una</b> molecola, in kg'], ['(v²)_{medio}', 'media dei quadrati delle velocità; la prof scrive v² con la barra sopra']]],
 ['p', 'La velocità compare al <b>quadrato</b>, e c’è un motivo: una molecola veloce il doppio picchia il doppio <b>e</b> torna in metà tempo. Due per due, quattro.'],
 ['idea', 'Leggi la formula: la pressione cresce se le molecole sono di più (N), più pesanti (m), più veloci (v²) o più strette (V piccolo). Tutto quello che ti aspetti.'],
 ['es', 'controllo: torna davvero 1 atm?', '1 mol di N₂ (0,0280 kg) in 24,6 L a 27 °C. La velocità quadratica media è 517 m/s (la calcoli in d12-3). Pressione?', [
  '<b>N · m</b> è la massa totale: 0,0280 kg. V = 0,0246 m³.',
  '<b>Formula.</b> ' + fr('0,0280 · 517²', '3 · 0,0246') + ' = 1,01 · 10⁵ Pa.'],
  '1,01 · 10⁵ Pa, cioè 1 atm. Una formula nata da palline che rimbalzano dà il numero giusto.'],
 ['err', 'Pensare che la pressione venga dagli urti <b>fra</b> molecole. Viene da quelli sulle <b>pareti</b>.'],
 ['err', 'Scambiare la media dei quadrati con il quadrato della media. Con velocità 1 e 3: la media è 2, il suo quadrato 4; ma la media dei quadrati è (1 + 9)/2 = 5.'],
 ['ricorda', ['Da dove viene la pressione.', 'Perché l’urto dà 2mv e non mv.', 'Perché la velocità è al quadrato.', 'Da dove salta fuori il 3.']],
 ['prova', [
  ['Se la parete assorbisse la molecola invece di farla rimbalzare, quanto riceverebbe?', 'mv_x, la metà: la velocità va a zero invece di invertirsi.'],
  ['Dimezzi V a T costante. Che cosa cambia per le molecole?', 'Non la velocità: hanno meno strada da fare, quindi colpiscono le pareti il doppio delle volte. È Boyle.'],
  ['Che cosa vuol dire urto elastico?', 'Che l’energia cinetica totale prima e dopo è la stessa. Se no il gas si raffredderebbe da solo.']]]
] },

'd12-2': { domanda: 'Che cosa misura davvero un termometro?', pezzi: [
 ['h', 'Due formule per lo stesso prodotto'],
 ['p', 'Per una mole di gas, PV vale RT (dispensa 11). Ma vale anche un terzo di N_A · m · v² (pagina prima). Se due cose sono uguali alla stessa, sono uguali fra loro.'],
 ['passi', 'La temperatura diventa movimento (slide 5)', [
  ['RT = ' + fr('1', '3') + ' · N_A · m · (v²)_{medio}', 'uguaglio le due espressioni di PV'],
  [fr('RT', 'N_A') + ' = ' + fr('1', '3') + ' · m · (v²)_{medio}', 'divido per N_A: ora parlo di una molecola'],
  [fr('1', '2') + ' · m · (v²)_{medio} = ' + fr('3', '2') + ' · ' + fr('R', 'N_A') + ' · T', 'moltiplico per 3/2, così a sinistra appare l’energia cinetica']]],
 ['f', 'E_c = ' + fr('3', '2') + ' · k · T', [['E_c', 'energia cinetica media di <b>una molecola</b>, in J'], ['k', 'costante di Boltzmann: R/N_A = 1,38 · 10⁻²³ J/K'], ['T', 'in kelvin']]],
 ['f', 'E_c = ' + fr('3', '2') + ' · R · T', [['E_c', 'energia cinetica di <b>una mole</b>, in J/mol'], ['R', '8,31 J/(mol·K)']]],
 ['p', 'Guarda che cosa <b>non</b> c’è: né la massa, né il tipo di gas, né P, né V. Solo T. La temperatura <b>è</b> l’energia cinetica media, scritta con altre unità.'],
 ['idea', 'Stessa temperatura vuol dire stessa <b>energia</b>, non stessa velocità. Una pallina da ping pong e una da bowling con la stessa energia vanno a velocità molto diverse. Così He e Ar: l’elio, leggero, deve correre.'],
 ['fig', T.grafico({ alt: 'Energia cinetica media di una mole in funzione della temperatura: una retta sola per tutti i gas, 3,4 kilojoule a 273 kelvin e 6,8 a 546.', x: [0, 640, 'T (K)'], y: [0, 8.4, 'E_c (kJ/mol)'], tx: [[273, '273'], [546, '546']], ty: [[3.4, '3,4'], [6.8, '6,8']], curve: [{ f: function (t) { return 1.5 * 8.31 * t / 1000; }, c: C.p }], punti: [[273, 3.403, C.s], [546, 6.806, C.s]], testi: [[300, 2.4, 'He, N₂, CO₂:', {}], [300, 1.5, 'la stessa retta', { b: 1 }]] }), 'Raddoppi i <b>kelvin</b>, raddoppia l’energia. La retta parte da zero: è lo zero assoluto.'],
 ['p', 'La slide dice che a 0 K cessa il moto molecolare. Nel modello è esatto: energia zero, tutto fermo. (La meccanica quantistica dice che un residuo resta, ma qui non serve.)'],
 ['es', 'quanta energia è', 'Energia cinetica di traslazione di 1 mol di gas a 25 °C, e di una singola molecola.', [
  '<b>Una mole.</b> 1,5 · 8,31 · 298,15 = 3716 J.',
  '<b>Una molecola.</b> 1,5 · 1,38 · 10⁻²³ · 298,15 = 6,17 · 10⁻²¹ J.'],
  '3,7 kJ/mol. Per confronto un legame chimico vale centinaia di kJ/mol: per questo a temperatura ambiente le molecole si urtano senza rompersi.'],
 ['p', 'Ora la dispensa 10 ha un numero: l’attrazione |E_p| va confrontata con circa 3,7 kJ/mol a 25 °C. Le forze di London del metano stanno sotto, e il metano è un gas. I legami a idrogeno dell’acqua, intorno a 20 kJ/mol, stanno sopra: è liquida.'],
 ['err', 'Dire che a pari temperatura il gas più pesante ha più energia. Ha la <b>stessa</b>. Ha meno velocità.'],
 ['err', 'Raddoppiare i °C e pensare di aver raddoppiato l’energia. Da 20 a 40 °C sono 293 e 313 K: +7%.'],
 ['err', 'Usare k con una mole, o R con una molecola. k è R «per una testa sola».'],
 ['ricorda', ['Che cosa misura T secondo questo modello.', 'Le due formule, per molecola e per mole.', 'Che cosa hanno in comune due gas alla stessa T, e che cosa no.', 'Il legame fra k e R.']],
 ['prova', [
  ['He e CO₂ a 300 K: chi ha più energia cinetica media?', 'Uguale. Dipende solo da T.'],
  ['Comprimi un gas a T costante. L’energia cinetica media cambia?', 'No: T è la stessa.'],
  ['A che temperatura l’energia è doppia rispetto a 0 °C?', 'A 546 K, cioè 273 °C.']]]
] },

'd12-3': { domanda: 'Le molecole dell’aria vanno più veloci del suono. Allora perché un profumo ci mette minuti ad attraversare la stanza?', pezzi: [
 ['h', 'La velocità quadratica media'],
 ['p', 'Dall’energia cinetica si ricava la velocità. È solo algebra: metti la massa dall’altra parte e fai la radice.'],
 ['passi', 'Dalla temperatura alla velocità (slide 6)', [
  [fr('1', '2') + ' · m · (v²)_{medio} = ' + fr('3', '2') + ' · ' + fr('RT', 'N_A'), 'dalla pagina prima'],
  ['(v²)_{medio} = ' + fr('3RT', 'm · N_A') + ' = ' + fr('3RT', 'M'), 'la massa di una molecola per N_A è la massa molare'],
  ['v = √' + fr('3RT', 'M'), 'radice']]],
 ['f', 'v = √(3RT/M)', [['v', 'velocità quadratica media, in m/s'], ['R', '<b>8,31</b> J/(mol·K), non 0,082'], ['M', 'in <b>kg/mol</b>: 28 g/mol diventa 0,028'], ['T', 'in kelvin']]],
 ['es', 'azoto a 27 °C', 'Velocità quadratica media di N₂ (M = 28,0 g/mol).', [
  '<b>Unità.</b> M = 0,0280 kg/mol; T = 300,15 K.',
  '<b>Conto.</b> √(3 · 8,31 · 300,15/0,0280) = 517 m/s.'],
  '517 m/s, circa 1860 km/h. Il suono fa 340 m/s.'],
 ['p', 'E il profumo? Ogni molecola va fortissimo ma <b>non va dritta</b>: a pressione normale urta un’altra molecola miliardi di volte al secondo e cambia direzione ogni volta. È come attraversare di corsa una piazza piena di gente a occhi chiusi. A portare l’odore, in pratica, sono soprattutto le correnti d’aria.'],
 ['ul', ['T quadrupla: v <b>raddoppia</b> (c’è la radice).', 'M quattro volte più grande: v <b>si dimezza</b>.', 'P e V non c’entrano.']],
 ['h', 'La legge di Graham'],
 ['p', 'Metti due gas alla stessa temperatura e fai il rapporto: 3RT si semplifica, restano le masse.'],
 ['f', fr('v_A', 'v_B') + ' = √' + fr('PM_B', 'PM_A'), [['PM', 'la massa molare, come la scrive la prof'], ['A, B', 'attento: a destra sono <b>invertiti</b>']]],
 ['idea', 'Controllo a occhio: il più <b>leggero</b> deve risultare più <b>veloce</b>. Se viene il contrario hai girato la frazione. Qui g/mol vanno bene, perché è un rapporto.'],
 ['es', 'il tubo della slide 7', 'NH₃ (17,031) e HCl (36,461) entrano dalle due estremità di un tubo di 22,5 cm. Dove si incontrano, e fanno l’anello bianco di NH₄Cl?', [
  '<b>Stesso tempo.</b> NH₃ percorre x, HCl percorre 22,5 − x. Il rapporto delle strade è quello delle velocità.',
  '<b>Rapporto.</b> v(HCl)/v(NH₃) = √(17,031/36,461) = 0,683.',
  '<b>Strada.</b> x = ' + fr('22,5', '1 + 0,683') + ' = 13,4 cm.'],
  '13,4 cm dalla parte di NH₃: l’anello è più vicino a HCl, che è più lento.'],
 ['fig', figTubo(), 'NH₃ fa più strada nello stesso tempo perché è più leggera.'],
 ['es', 'trovare una massa', 'Un gas X va a metà della velocità di CH₄ (M = 16) alla stessa T. Che massa molare ha?', [
  '<b>Graham.</b> v(CH₄)/v(X) = 2 = √(M/16).',
  '<b>Al quadrato.</b> 4 = M/16, quindi M = 4 · 16 = 64 g/mol.'],
  '64 g/mol: per esempio SO₂.'],
 ['slide', 'Le slide chiamano «velocità quadratica media» due cose: nella 2 la media dei quadrati (in m²/s²), nella 6 la sua radice (in m/s). Il nome giusto è per la <b>radice</b>. Se il risultato ti viene in centinaia di migliaia, hai scordato di farla.'],
 ['err', 'M in g/mol. Viene una velocità circa 32 volte troppo piccola: 16 m/s per l’azoto. Se ti sembra una bicicletta, è quello.'],
 ['err', 'R = 0,082. Qui servono joule e chilogrammi: solo 8,31.'],
 ['ricorda', ['La formula di v, con tutte le unità.', 'Che cosa succede a v se quadruplichi T o M.', 'Graham, e il controllo a occhio.', 'Perché le molecole veloci non arrivano subito.']],
 ['prova', [
  ['H₂ (2) e O₂ (32) alla stessa T: rapporto delle velocità?', '√(32/2) = 4: l’idrogeno va quattro volte più veloce.'],
  ['Perché un palloncino di elio si sgonfia prima di uno d’aria?', 'L’elio è più leggero e più veloce: passa più spesso dai microfori della gomma.'],
  ['Raddoppi P a T costante. La velocità?', 'Non cambia: dipende solo da T e M.']]]
] },

'd12-4': { domanda: 'A 20 °C l’acqua non bolle, ma i panni si asciugano lo stesso. Chi è che se ne va?', pezzi: [
 ['h', 'La media nasconde gli estremi'],
 ['p', 'Le molecole non vanno tutte alla stessa velocità: si urtano di continuo e se la scambiano. Alcune sono quasi ferme, molte sono nel mezzo, poche sono velocissime. Sono queste ultime che scappano dai panni. La <b>distribuzione di Maxwell</b> dice quante ce ne sono per ogni velocità.'],
 ['fig', T.grafico({ alt: 'Distribuzione di Maxwell per l’azoto a zero e a duecento gradi: quella calda è più bassa, più larga e spostata a destra; oltre mille metri al secondo ha un’area molto maggiore.', x: [0, 16, 'v (m/s)'], y: [0, 0.235, 'f(v)'], tx: [[4, '400'], [8, '800'], [10, '1000']], curve: [{ f: mx(273.15, 0.028), c: C.p }, { f: mx(473.15, 0.028), c: C.d }], aree: [{ f: mx(473.15, 0.028), da: 10, a: 15.8, c: C.d }], testi: [[5.4, 0.2, '0 °C', { c: C.p }], [8, 0.115, '200 °C', { c: C.d }], [10.6, 0.055, 'le veloci', {}]] }), 'Azoto, come nella slide 10. Colorata: la parte sopra 1000 m/s a 200 °C.'],
 ['h', 'Come si legge'],
 ['ul', ['L’altezza <b>non</b> è una velocità: dice quanto è affollata quella velocità.', 'L’<b>area</b> sotto un pezzo di curva è la frazione di molecole con quelle velocità.', 'L’area totale è 1, sempre: sono tutte le molecole.', 'Il massimo è la velocità <b>più probabile</b>.']],
 ['f', 'dN/N = f(v) · dv', [['dN/N', 'frazione di molecole con velocità fra v e v + dv'], ['f(v)', 'densità di probabilità: la curva']]],
 ['p', 'La formula completa (slide 9) è f(v) = (4/√π) · (m/2kT)^{3/2} · v² · e^{−mv²/2kT}. Non serve ricordarla, serve capirne la forma. Il v² la fa partire da zero e salire; l’esponenziale la fa crollare alle velocità alte. In mezzo viene la gobba.'],
 ['h', 'Se scaldi, o se cambi gas'],
 ['tab', ['', 'Il massimo', 'La curva'], [['T più alta', 'a destra', 'più bassa e larga'], ['gas più leggero', 'a destra', 'più bassa e larga'], ['gas più pesante', 'a sinistra', 'più alta e stretta']]],
 ['idea', 'Perché si abbassa? Perché l’area deve restare <b>1</b>. Se la stendi in larghezza, per forza cala in altezza. Come la pasta sotto il mattarello.'],
 ['es', 'la coda conta', 'Che frazione delle molecole di N₂ supera i 1000 m/s a 0 °C e a 200 °C? (Aree calcolate sulla curva di Maxwell.)', [
  '<b>A 0 °C:</b> 0,63%.', '<b>A 200 °C:</b> 6,8%.',
  '<b>Confronto.</b> 6,8/0,63 = 11 volte di più.'],
  'I kelvin sono cresciuti di 1,7 volte, le molecole velocissime di 11. Scaldare fa esplodere la <b>coda</b>.'],
 ['p', 'È il motivo per cui un piccolo aumento di temperatura accelera molto le reazioni, l’evaporazione, tutto quello che richiede di superare una soglia: contano le poche veloci, non la media.'],
 ['p', 'E i panni? Le molecole più veloci scappano. Quelle che restano sono in media più lente, cioè più <b>fredde</b>. Per questo il sudore rinfresca.'],
 ['h', 'Tre velocità diverse'],
 ['p', 'Siccome la curva ha la coda a destra, le medie non coincidono con il massimo: <b>più probabile &lt; media &lt; quadratica media</b>. Per N₂ a 27 °C: 422, 476 e 517 m/s. Nelle formule della prof si usa l’ultima.'],
 ['slide', 'Nella legenda della slide 10 «200 °C» è scritto due volte: le curve disegnate sono solo due, 0 °C (più alta) e 200 °C.'],
 ['err', 'Dire «a T più alta la curva è più alta». È più <b>bassa</b> e più a destra.'],
 ['err', 'Dire che scaldando tutte le molecole diventano veloci. Alcune lente ci sono sempre; ce ne sono di meno.'],
 ['ricorda', ['Che cosa rappresenta l’area sotto la curva.', 'Che cosa succede alla curva se scaldi, e perché.', 'Il ruolo della coda.', 'L’ordine delle tre velocità.']],
 ['prova', [
  ['He e Ar a 300 K: quale curva è più stretta e alta?', 'Argon: è più pesante, quindi più lento e con velocità più raccolte.'],
  ['A T più alta l’area totale è maggiore?', 'No, è sempre 1.'],
  ['Perché la curva parte da zero?', 'Per il v²: molecole praticamente ferme sono rarissime.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
