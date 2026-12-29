/* Teoria del Blocco 6 · dispensa 19 (prodotto di solubilità), 19 slide della prof.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d19_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C;

function figSatura() {
 var h = '<path d="M30 24V150H190V24" fill="none" stroke="var(--tx)" stroke-width="2"/>' + T.riq(31, 44, 158, 105, { f: C.p, op: 0.12, r: 0 }), i;
 for (i = 0; i < 12; i++) h += T.palla(66 + (i % 6) * 16, 141 - Math.floor(i / 6) * 15, 7, i % 2 === Math.floor(i / 6) % 2 ? C.p : C.d);
 [[52, 66, 1], [160, 62, 0], [100, 58, 0], [128, 84, 1], [54, 100, 0], [172, 108, 1]].forEach(function (z) { h += T.palla(z[0], z[1], 7, z[2] ? C.p : C.d); });
 h += T.freccia(84, 118, 84, 84, C.s) + T.freccia(146, 88, 146, 118, C.ok);
 h += s(204, 66, 'ioni sciolti:', { g: 13 }) + s(204, 84, 's di ciascuno', { b: 1 }) + s(204, 112, 'si scioglie =', { g: 13, c: C.s }) + s(204, 130, 'si deposita', { g: 13, c: C.ok });
 return T.svg(330, 160, 'Bicchiere con solido sul fondo e ioni in soluzione; tanti ne escono dal solido quanti ne tornano', h);
}
function figIntervallo() {
 var X = function (l) { return 20 + (l + 9) * 45; }, a = X(-7.66), b = X(-3.82), h = T.riq(a, 46, b - a, 26, { f: C.p, op: 0.25, r: 0 }) + T.riq(b, 46, 316 - b, 26, { f: C.d, op: 0.25, r: 0 }) + T.freccia(20, 72, 322, 72, C.tx);
 h += s((20 + a) / 2, 64, 'niente', { a: 'middle', g: 13 }) + s((a + b) / 2, 64, 'solo Cu(OH)_2', { a: 'middle', b: 1, c: C.p }) + s((b + 318) / 2, 64, '+ AgOH', { a: 'middle', g: 13, c: C.d });
 h += T.linea(a, 40, a, 78, C.p, 0, 2) + T.linea(b, 40, b, 78, C.d, 0, 2) + s(a, 32, '2,2 · 10⁻⁸', { a: 'middle', g: 13, c: C.p }) + s(b, 32, '1,5 · 10⁻⁴', { a: 'middle', g: 13, c: C.d });
 return T.svg(334, 108, 'Asse della concentrazione di OH: sotto 2,2 per dieci alla meno 8 non precipita niente, fino a 1,5 per dieci alla meno 4 precipita solo il rame, oltre anche l’argento', h + s(168, 98, '[OH⁻] in mol/L, scala a potenze di 10', { a: 'middle', g: 13 }));
}

SITO.teoria('chimica', 'b6', {
'd19': { filo: 'Un sale «insolubile» in realtà si scioglie, pochissimo, e poi si ferma: è di nuovo un equilibrio, e la sua costante si chiama Kps. Con quella rispondi a tre domande: <b>quanto</b> se ne scioglie, <b>se</b> si forma il precipitato, e <b>come</b> separare due ioni facendone cadere uno solo. Non c’è teoria nuova rispetto alla dispensa 17: ci sono gli esponenti da non sbagliare.' },

'd19-1': { domanda: 'L’AgCl ha una costante più grande dell’Ag₂CrO₄. Allora perché è quello che si scioglie di meno?', pezzi: [
 ['h', '«Insolubile» vuol dire «poco poco»'],
 ['p', 'Metti dell’AgCl in acqua. Una piccola parte si scioglie e dà Ag⁺ e Cl⁻; intanto gli ioni sciolti ogni tanto ritrovano il solido e ci si riattaccano. Quando i due flussi si pareggiano la soluzione è <b>satura</b>: può esserci un chilo di solido sul fondo, ma non se ne scioglie più.'],
 ['fig', figSatura(), 'Azzurro e rosa: i due ioni. Il solido sul fondo c’è, ma nella costante non entra.'],
 ['tab', ['Si chiama', 'Se in un litro va'], [['solubile', 'almeno 10 g'], ['poco solubile', 'fra 0,1 e 10 g'], ['insolubile', 'meno di 0,1 g']]],
 ['p', 'Sono i limiti della slide 4. Regole da sapere: sono solubili i sali di Na⁺, K⁺, NH₄⁺ e i nitrati; quasi tutti i cloruri, <b>tranne</b> AgCl e PbCl₂. Sono quasi tutti insolubili carbonati, fosfati e idrossidi, tranne quelli dei metalli alcalini.'],
 ['h', 'Il prodotto di solubilità'],
 ['p', 'Il solido è puro, quindi vale 1. Resta solo il numeratore, cioè un prodotto. Per A_aB_b(s) ⇌ aA + bB:'],
 ['f', 'K_{ps} = [A]^a · [B]^b', [['[A], [B]', 'concentrazioni degli ioni nella soluzione <b>satura</b>'], ['a, b', 'quanti ioni dà la formula: diventano esponenti']]],
 ['h', 'Dalla K alla solubilità'],
 ['p', 'La <b>solubilità molare s</b> è quante moli di <b>sale</b> si sciolgono in un litro. K_{ps} e s sono parenti, ma non la stessa cosa. Il passaggio dipende dalla formula.'],
 ['tab', ['Tipo', 'Ioni', 'K_{ps}', 's'], [['AgCl', 's e s', 's²', '√K_{ps}'], ['CaF₂, Ag₂CrO₄', 's e 2s', 's · (2s)² = 4s³', '∛(K_{ps}/4)'], ['Fe(OH)₃', 's e 3s', 's · (3s)³ = 27s⁴', '⁴√(K_{ps}/27)']]],
 ['idea', 'Non imparare 4s³ a memoria. Scrivi la reazione, metti s, 2s, 3s sotto agli ioni e sostituisci: ci vogliono dieci secondi e non sbagli.'],
 ['es', 'due sali a confronto', 'K_{ps} di AgCl 1,8 · 10⁻¹⁰, di Ag₂CrO₄ 1,1 · 10⁻¹². Chi è più solubile?', [
  '<b>AgCl.</b> s² = 1,8 · 10⁻¹⁰, quindi s = 1,34 · 10⁻⁵ M.',
  '<b>Ag₂CrO₄.</b> Dà 2Ag⁺ e CrO₄²⁻: K_{ps} = (2s)² · s = 4s³.',
  '<b>Ricavo s.</b> 1,1 · 10⁻¹²/4 = 2,75 · 10⁻¹³; s = ∛(2,75 · 10⁻¹³) = 6,5 · 10⁻⁵ M.'],
  'Ag₂CrO₄, circa 5 volte di più, pur avendo la K 160 volte più piccola.'],
 ['p', 'È la risposta alla domanda. In 4s³ ci sono <b>tre</b> numeri piccoli moltiplicati, in s² solo due: è normale che venga più piccolo. Le K_{ps} si confrontano direttamente solo tra sali <b>dello stesso tipo</b>.'],
 ['es', 'in grammi', 'Quanti grammi di AgCl si sciolgono in un litro? M = 143,3 g/mol.', [
  '<b>Moli per massa molare.</b> 1,34 · 10⁻⁵ · 143,3 = 1,9 · 10⁻³ g.'],
  'Circa 2 milligrammi per litro.'],
 ['es', 'slide 7', 'CaF₂, K_{ps} = 4,0 · 10⁻¹¹. Trova s.', [
  '<b>Ioni.</b> Ca²⁺ s, F⁻ 2s: K_{ps} = 4s³.', '<b>Radice cubica.</b> 4,0 · 10⁻¹¹/4 = 1,0 · 10⁻¹¹; s = ∛(1,0 · 10⁻¹¹) = 2,2 · 10⁻⁴ M.'],
  's = 2,2 · 10⁻⁴ M, e [F⁻] è il doppio: 4,3 · 10⁻⁴ M.'],
 ['err', 'Scrivere 2s² invece di (2s)². Il 2 compare <b>due volte</b>: dentro, perché gli ioni sono il doppio, e fuori come esponente. Per questo viene 4s³.'],
 ['err', 'Dire che K_{ps} cambia se aggiungi altro solido o un altro sale. Cambia solo con la <b>temperatura</b>. Quella che cambia è s.'],
 ['ricorda', ['Che cos’è una soluzione satura.', 'L’espressione di K_{ps} per AgCl, PbCl₂, Ag₂CrO₄.', 'Il legame fra K_{ps} e s nei primi due tipi.', 'Quando puoi confrontare due K_{ps} a colpo d’occhio.']],
 ['prova', [
  ['Scrivi K_{ps} di PbCl₂ e il suo legame con s.', '[Pb²⁺] · [Cl⁻]² = s · (2s)² = 4s³.'],
  ['AgCl 1,8 · 10⁻¹⁰, AgBr 5,4 · 10⁻¹³, AgI 8,5 · 10⁻¹⁷: chi è il meno solubile?', 'AgI. Sono dello stesso tipo, quindi basta guardare le K.'],
  ['Un sale AB ha s = 10⁻⁴ M. K_{ps}?', '(10⁻⁴)² = 10⁻⁸.']]]
] },

'd19-2': { domanda: 'Mescoli due soluzioni limpide. Diventa torbido oppure no?', pezzi: [
 ['h', 'Di nuovo Q contro K'],
 ['p', 'È la dispensa 17 pari pari. Q ha la forma di K_{ps}, ma con le concentrazioni che hai <b>adesso</b>.'],
 ['tab', ['Confronto', 'La soluzione è', 'Succede'], [['Q < K_{ps}', 'insatura', 'niente; altro sale si scioglie'], ['Q = K_{ps}', 'satura', 'al limite'], ['Q > K_{ps}', 'sovrassatura', '<b>precipita</b>, finché Q torna a K_{ps}']]],
 ['fig', T.grafico({ alt: 'Concentrazione di argento contro concentrazione di cloruro: sopra la curva precipita, sotto resta tutto sciolto.', x: [0, 6, '[Cl⁻]'], y: [0, 6, '[Ag⁺]'], curve: [{ f: function (x) { return 1.8 / x; }, c: C.s, da: 0.31, a: 5.9 }], punti: [[1.342, 1.342, C.ok]], testi: [[2.9, 4, 'precipita', { c: C.rv }], [0.35, 0.45, 'sciolto', { c: C.p }], [1.6, 1.6, 'acqua pura', { c: C.ok }], [3.6, 0.95, 'Q = K_{ps}', { c: C.s }]] }), 'AgCl, concentrazioni in unità di 10⁻⁵ M. La curva sono tutte le coppie possibili all’equilibrio: tanto Ag⁺ e poco Cl⁻, o il contrario.'],
 ['idea', 'Conta il <b>prodotto</b>, non le singole concentrazioni. Puoi avere moltissimo Ag⁺ in soluzione, purché ci sia pochissimo Cl⁻.'],
 ['h', 'Il metodo, in quattro mosse'],
 ['ul', ['Chi può precipitare? Scambia gli ioni e cerca il sale poco solubile.', '<b>Diluisci</b>: dopo il mescolamento il volume è la somma.', 'Calcola Q, con gli esponenti giusti.', 'Confronta con K_{ps}.']],
 ['es', 'slide 9', '50 mL di AgNO₃ 0,0020 M e 50 mL di NaCl 0,0020 M. Precipita AgCl?', [
  '<b>Diluizione.</b> Il volume raddoppia: [Ag⁺] = [Cl⁻] = 0,0010 M.',
  '<b>Q.</b> 0,0010 · 0,0010 = 1,0 · 10⁻⁶.',
  '<b>Confronto.</b> 1,0 · 10⁻⁶ è molto più grande di 1,8 · 10⁻¹⁰.'],
  'Sì, precipita.'],
 ['es', 'slide 10', '25 mL di CaCl₂ 2,0 · 10⁻³ M e 25 mL di NaF 2,0 · 10⁻⁴ M. Precipita CaF₂ (K_{ps} = 4,0 · 10⁻¹¹)?', [
  '<b>Diluizione.</b> [Ca²⁺] = 1,0 · 10⁻³ M, [F⁻] = 1,0 · 10⁻⁴ M.',
  '<b>Q.</b> 1,0 · 10⁻³ · (1,0 · 10⁻⁴)² = 1,0 · 10⁻¹¹.',
  '<b>Confronto.</b> È minore di 4,0 · 10⁻¹¹.'],
  'No: resta limpida, ma manca solo un fattore 4.'],
 ['p', 'Nota: il <b>2</b> di F⁻ va a esponente, ma [F⁻] <b>non</b> si raddoppia. Il 2s serviva quando gli ioni venivano dal solido che si scioglie. Qui F⁻ arriva da NaF, e quello che c’è, c’è.'],
 ['es', 'slide 13, al contrario', 'Hai 100 mL di AgNO₃ 1,50 · 10⁻⁵ M. Quanto NaCl solido puoi aggiungere prima che cominci a precipitare?', [
  '<b>Al limite Q = K_{ps}.</b> [Cl⁻] = ' + fr('1,8 · 10⁻¹⁰', '1,50 · 10⁻⁵') + ' = 1,20 · 10⁻⁵ M.',
  '<b>Moli.</b> 1,20 · 10⁻⁵ · 0,100 = 1,20 · 10⁻⁶ mol.',
  '<b>Massa.</b> 1,20 · 10⁻⁶ · 58,44 = 7,0 · 10⁻⁵ g.'],
  '70 microgrammi: meno di un granello di sale.'],
 ['int', 'È così che si riconoscono i cloruri nell’acqua: una goccia di nitrato d’argento e diventa bianca. Funziona perché K_{ps} è minuscola e bastano tracce.'],
 ['err', 'Usare le concentrazioni delle bottiglie, senza diluire. Qui ti cambia Q di 4 o di 8 volte: abbastanza da sbagliare risposta.'],
 ['err', 'Raddoppiare la concentrazione <b>e</b> metterla al quadrato quando lo ione viene da un’altra soluzione. Solo l’esponente.'],
 ['ricorda', ['I tre casi Q contro K_{ps}.', 'Le quattro mosse, con la diluizione al secondo posto.', 'Quando si scrive 2s e quando no.', 'Come trovi la quantità massima prima che precipiti.']],
 ['prova', [
  ['Q = 3 · 10⁻⁹, K_{ps} = 5 · 10⁻⁹. Precipita?', 'No, è ancora insatura.'],
  ['Mescoli 10 mL di A con 90 mL di B. Di quanto si diluisce A?', 'Di 10 volte: da 10 a 100 mL.'],
  ['Mescoli KNO₃ e NaCl. Serve il conto?', 'No: anche KCl e il nitrato di sodio sono molto solubili, non c’è niente che possa precipitare.']]]
] },

'd19-3': { domanda: 'Come fai a far sciogliere ancora meno un sale che già non si scioglie?', pezzi: [
 ['h', 'Aggiungi uno dei suoi ioni'],
 ['p', 'Hai una soluzione satura di AgCl e ci versi NaCl. I Cl⁻ aumentano, Q supera K_{ps}, e un po’ di AgCl torna solido. In equilibrio, più Cl⁻ vuol dire meno Ag⁺: il prodotto è fisso. È l’<b>effetto dello ione comune</b>, cioè Le Châtelier.'],
 ['idea', 'È lo stesso trucco dell’acido acetico con HCl (d18). Là lo ione comune era H₃O⁺, qui è Cl⁻. Una sola idea, due capitoli.'],
 ['h', 'Il conto'],
 ['p', 'Tabella a tre righe, dove uno ione <b>non parte da zero</b>. AgCl in NaCl di concentrazione C:'],
 ['tab', ['', 'Ag⁺', 'Cl⁻'], [['inizio', '0', 'C'], ['si scioglie', '+s', '+s'], ['equilibrio', 's', 'C + s']]],
 ['passi', 'Dalla tabella a s', [
  ['s · (C + s) = K_{ps}', 'metto i valori di equilibrio'],
  ['s · C ≈ K_{ps}', 's è minuscola rispetto a C: la tolgo dalla somma'],
  ['s = ' + fr('K_{ps}', 'C'), 'e poi controllo che s · 50 sia minore di C']]],
 ['fig', T.grafico({ alt: 'La solubilità di AgCl scende rapidamente aumentando il cloruro già presente in soluzione.', x: [0, 10, 'Cl⁻ già presente'], y: [0, 1.6, 's'], ty: [[1.342, '1,34'], [0.5, '0,5']], tx: [[5, '5'], [10, '10']], curve: [{ f: function (c) { return (-c + Math.sqrt(c * c + 7.2)) / 2; }, c: C.p, a: 9.8 }], punti: [[0, 1.342, C.s], [9.8, 0.1804, C.s]], testi: [[0.7, 1.36, 'acqua pura', { c: C.s }], [6.7, 0.33, '7 volte meno', { c: C.s }]] }), 'AgCl a 25 °C; tutti e due gli assi in unità di 10⁻⁵ M. Basta 10⁻⁴ M di Cl⁻ per tagliare s di più di sette volte.'],
 ['es', 'slide 11', 'Solubilità di AgCl in NaCl 0,010 M (in acqua pura era 1,34 · 10⁻⁵ M).', [
  '<b>Formula.</b> s = ' + fr('1,8 · 10⁻¹⁰', '0,010') + ' = 1,8 · 10⁻⁸ M.',
  '<b>Controllo.</b> 1,8 · 10⁻⁸ è niente rispetto a 0,010: approssimazione ottima.'],
  'Circa 700 volte meno che in acqua pura.'],
 ['es', 'con l’esponente', 'Solubilità di CaF₂ (K_{ps} = 4,0 · 10⁻¹¹) in NaF 0,010 M.', [
  '<b>Tabella.</b> [Ca²⁺] = s; [F⁻] vale 0,010 + 2s, in pratica 0,010.',
  '<b>K.</b> s · (0,010)² = 4,0 · 10⁻¹¹.',
  '<b>Ricavo.</b> s = ' + fr('4,0 · 10⁻¹¹', '1,0 · 10⁻⁴') + ' = 4,0 · 10⁻⁷ M.'],
  '4,0 · 10⁻⁷ M contro 2,2 · 10⁻⁴ in acqua pura: 500 volte meno.'],
 ['p', 'Con lo ione che ha l’esponente l’effetto è più forte: aumentarlo di 10 volte abbassa s di 100.'],
 ['h', 'Quando l’approssimazione non vale'],
 ['p', 'Se C è piccola, simile a s, non puoi buttarla. Per AgCl in NaCl 10⁻⁴ M la formula corta dà 1,80 · 10⁻⁶, l’equazione completa s² + 10⁻⁴s − 1,8 · 10⁻¹⁰ = 0 dà 1,77 · 10⁻⁶. Il criterio del 50 passa per un pelo e infatti la differenza è sotto il 2%.'],
 ['int', 'Vale anche il trucco opposto: per <b>sciogliere</b> un sale, togli uno dei suoi ioni. Il calcare CaCO₃ si scioglie negli acidi perché H₃O⁺ si mangia CO₃²⁻ e fa CO₂, che se ne va. Q resta bassa e il solido continua a sciogliersi. È quello che fa l’aceto sul rubinetto.'],
 ['err', 'Trovare s = K_{ps}/C e poi dire che [Cl⁻] = s. [Cl⁻] è <b>C</b>, quasi tutto dal sale aggiunto. È [Ag⁺] che vale s.'],
 ['err', 'Con CaF₂ in NaF scrivere (2s)². Domina il F⁻ di NaF, quindi al quadrato va <b>C</b>, non 2s.'],
 ['err', 'Pensare che lo ione comune abbassi K_{ps}. Abbassa <b>s</b>. K_{ps} resta lì.'],
 ['ricorda', ['Che cos’è l’effetto dello ione comune, con le tue parole.', 'La tabella: chi parte da zero e chi da C.', 'La formula approssimata e il suo controllo.', 'Perché un acido scioglie il calcare.']],
 ['prova', [
  ['AgCl si scioglie meno in NaCl o in AgNO₃, stessa concentrazione?', 'Uguale: tutti e due portano uno ione comune, e la formula è simmetrica.'],
  ['E in KNO₃?', 'Nessuno ione comune: per noi s non cambia.'],
  ['CaF₂ in CaCl₂ 0,010 M: come scrivi K_{ps}?', 'K_{ps} = 0,010 · (2s)². Qui F⁻ viene solo dal solido, quindi 2s ci vuole.']]]
] },

'd19-4': { domanda: 'In un bicchiere hai rame e argento sciolti insieme. Come ne tiri fuori uno solo?', pezzi: [
 ['h', 'Precipitazione selettiva'],
 ['p', 'Aggiungi piano piano uno ione che fa precipitare tutti e due, ma a concentrazioni <b>diverse</b>. Il primo che raggiunge la sua K_{ps} cade. Se ti fermi prima che cominci il secondo, li hai separati: filtri e via.'],
 ['es', 'slide 15–16', 'Ag⁺ e Cu²⁺ entrambi 1,0 · 10⁻⁴ M. Aggiungi OH⁻. K_{ps}: AgOH 1,52 · 10⁻⁸, Cu(OH)₂ 4,80 · 10⁻²⁰. Chi cade per primo?', [
  '<b>Soglia dell’argento.</b> [OH⁻] = ' + fr('1,52 · 10⁻⁸', '1,0 · 10⁻⁴') + ' = 1,52 · 10⁻⁴ M.',
  '<b>Soglia del rame.</b> [OH⁻]² = ' + fr('4,80 · 10⁻²⁰', '1,0 · 10⁻⁴') + ' = 4,80 · 10⁻¹⁶, quindi [OH⁻] = 2,19 · 10⁻⁸ M.',
  '<b>Confronto.</b> Al rame ne basta molto meno: cade per primo.',
  '<b>Quanto rame resta</b> quando l’argento sta per cominciare? ' + fr('4,80 · 10⁻²⁰', '(1,52 · 10⁻⁴)²') + ' = 2,08 · 10⁻¹² M.'],
  'Prima Cu(OH)₂. Quando parte l’argento, di rame ne resta una parte su 48 milioni: separazione perfetta.'],
 ['fig', figIntervallo(), 'Nella fascia azzurra cade solo il rame. Più è larga, più è facile fermarsi nel punto giusto.'],
 ['idea', 'Per ogni ione calcola la <b>soglia</b> del reagente. La più bassa vince. Poi metti la soglia del secondo nella K_{ps} del primo: ti dice quanto ne è rimasto.'],
 ['err', 'Scegliere chi precipita prima guardando solo le K_{ps}. Con formule di tipo diverso (AgOH e Cu(OH)₂) serve la soglia. E la soglia dipende anche da quanto ione c’è.'],
 ['h', 'Quanto resta dopo una precipitazione'],
 ['p', 'Quando mescoli quantità vere, di solito uno ione è in <b>eccesso</b>. Si fa in due tempi: prima fai cadere <b>tutto</b>, come in un problema di reagente limitante, poi chiedi a K_{ps} quanto si riscioglie.'],
 ['es', 'slide 17–18', '20 mL di Ba(NO₃)₂ 0,10 M e 50 mL di Na₂CO₃ 0,10 M. K_{ps} di BaCO₃ 8,1 · 10⁻⁹. Quanto Ba²⁺ resta in soluzione?', [
  '<b>Moli.</b> Ba²⁺ 0,0020; CO₃²⁻ 0,0050. Volume 0,070 L.',
  '<b>Tutto giù.</b> Precipitano 0,0020 mol di BaCO₃; avanzano 0,0030 mol di CO₃²⁻.',
  '<b>Eccesso.</b> 0,0030/0,070 = 4,29 · 10⁻² M.',
  '<b>Ione comune.</b> [Ba²⁺] = ' + fr('8,1 · 10⁻⁹', '4,29 · 10⁻²') + ' = 1,89 · 10⁻⁷ M.'],
  '[Ba²⁺] = 1,89 · 10⁻⁷ M: è caduto più del 99,999%.'],
 ['slide', 'Nella slide 17 la concentrazione finale di Ba²⁺ viene zero. È solo l’arrotondamento della calcolatrice: con una K diversa da zero non può mai essere zero. La slide 18 lo ricalcola nel modo giusto, ed è quello da usare.'],
 ['p', 'Il precipitato, se te lo chiedono in grammi, viene dal primo tempo: 0,0020 mol · 197,3 g/mol = 0,39 g.'],
 ['h', 'E la temperatura?'],
 ['p', 'Cambia proprio K_{ps}, con van ’t Hoff (d17). Se sciogliere <b>assorbe</b> calore, scaldando si scioglie di più: è il caso più comune. Se lo <b>libera</b>, si scioglie di meno.'],
 ['tab', ['Sale', 'a 20 °C', 'a 100 °C', 'Sciogliersi è'], [['PbCl₂', '9,9 g/L', '33,4 g/L', 'endotermico'], ['Ca(OH)₂', '1,65 g/L', '0,68 g/L', 'esotermico']]],
 ['int', 'Per questo il PbCl₂ si purifica sciogliendolo a caldo e lasciando raffreddare: i cristalli ricompaiono puliti. E per separarlo da AgCl basta acqua calda, che scioglie solo il primo.'],
 ['err', 'Fare subito l’equazione completa con l’eccesso dentro. Viene un secondo grado con numeri quasi uguali che si sottraggono, e la calcolatrice ti dà zero. Prima tutto giù, poi si riscioglie.'],
 ['ricorda', ['Come trovi chi precipita per primo.', 'Come calcoli quanto resta del primo quando parte il secondo.', 'I due tempi del problema con l’eccesso.', 'Che cosa dice la temperatura sul segno di ΔH.']],
 ['prova', [
  ['Cl⁻ e I⁻ alla stessa concentrazione, aggiungi Ag⁺. Chi cade per primo?', 'AgI: stesso tipo, K_{ps} molto più piccola (8,5 · 10⁻¹⁷ contro 1,8 · 10⁻¹⁰).'],
  ['Moli uguali di Ag⁺ e Cl⁻: dopo la precipitazione quanto vale [Ag⁺]?', 'Nessuno in eccesso: √K_{ps} = 1,34 · 10⁻⁵ M, come in acqua pura.'],
  ['Un sale si scioglie meglio a caldo. Segno di ΔH di dissoluzione?', 'Positivo: endotermica.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
