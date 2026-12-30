/* Teoria del Blocco 3 di Analisi, seconda parte · lezioni 18-21 della prof.ssa Ghisi (limiti notevoli, successioni monotone, numero e, criteri, gara degli infiniti).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b3_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C, L = T.linea, F = T.freccia, D = g.AnDis;
function suc(f, da, a, c, r) { var o = [], n; for (n = da; n <= a; n++) o.push([n, f(n), typeof c === 'function' ? c(n) : c, 0, r || 3.5]); return o; }
function retta(y) { return function () { return y; }; }
function figRadN() { return D.piano({ w: 330, h: 210, alt: 'Radice ennesima di n chiusa fra 1 e la curva 1 più radice di 2 fratto n meno 1.', x: [-1, 25], y: [0.7, 2.5], nx: 'n', ny: '', assi: true, ty: [[1, '1'], [2, '2']], curve: [{ f: retta(1), da: 0, c: C.p, tr: 1, w: 2 }, { f: function (x) { return 1 + Math.sqrt(2 / (x - 1)); }, da: 1.9, a: 24.5, c: C.p }], punti: suc(function (n) { return Math.pow(n, 1 / n); }, 1, 24, C.s), testi: [[6, 1.85, '1 + √(2/(n − 1))', { c: C.p, b: 1 }], [2.6, 1.1, 'ⁿ√n', { c: C.s, b: 1 }]] }); }
function figComanda() {
 var h = '', q = [1, 10, 100, 1000]; q.forEach(function (n, i) { var y = 34 + i * 32, k = n * n / (n * n + 10 * n), w = 200; h += s(8, y + 16, 'n = ' + n, { g: 13.5 }) + T.riq(80, y, w * k, 22, { c: C.ok, f: C.ok, op: 0.55, r: 3 }) + T.riq(80 + w * k, y, w * (1 - k), 22, { c: C.d, f: C.d, op: 0.45, r: 3 }) + s(288, y + 16, Math.round(k * 100) + '%', { g: 13.5, c: C.ok }); });
 return T.svg(330, 168, 'Quota di n al quadrato nella somma n al quadrato più 10n: 9 per cento, 50, 91, 99.', h + s(80, 20, 'n²', { c: C.ok, b: 1 }) + s(280, 20, '10n', { c: C.d, b: 1, a: 'end' }));
}
function figMono() { var f = function (n) { return 3 - 3 / (n * 0.6 + 1); }; return D.piano({ w: 330, h: 210, alt: 'Successione crescente che sale verso il suo estremo superiore L.', x: [-0.8, 16], y: [-0.5, 3.8], nx: 'n', ny: '', ty: [[3, 'L']], tx: [[8, 'n₀']], aree: [{ f: retta(3), g: retta(2.45), da: 0, a: 15.6, c: C.ok }], seg: [[0, 3, 15.6, 3, C.s, 1], [8, 0, 8, f(8), C.mu, 1]], punti: suc(f, 0, 15, function (n) { return n >= 8 ? C.ok : C.p; }), testi: [[1, 3.25, 'L = sup: nessuno lo supera', { c: C.s, b: 1 }], [8.4, 1.8, 'dentro, e ci resta', { c: C.ok, b: 1 }]] }); }
function figE() { return D.piano({ w: 330, h: 210, alt: 'La successione 1 più 1 su n alla n parte da 2, cresce e si avvicina a e, sotto 3.', x: [-1.5, 21], y: [1.7, 3.3], nx: '', ny: '', assi: false, curve: [{ f: retta(3), da: 0, c: C.d, tr: 1, w: 1.5 }, { f: retta(Math.E), da: 0, c: C.s, tr: 1, w: 2 }, { f: retta(2), da: 0, c: C.d, tr: 1, w: 1.5 }], punti: suc(function (n) { return Math.pow(1 + 1 / n, n); }, 1, 20, C.p), testi: [[-1.4, 2.95, '3', { c: C.d, b: 1 }], [-1.4, 2.68, 'e', { c: C.s, b: 1 }], [-1.4, 1.95, '2', { c: C.d, b: 1 }], [8, 2.32, 'cresce sempre', { c: C.p, b: 1 }], [8, 3.1, 'tetto dal binomio', { g: 13 }], [8, 1.83, 'pavimento da Bernoulli', { g: 13 }]] }); }
function figPerm() { var f = function (n) { return 2 + 3.4 * Math.cos(n * 2.2) / n; }; return D.piano({ w: 330, h: 200, alt: 'Successione che tende a L positivo: definitivamente sta fra L mezzi e tre mezzi di L, quindi sopra lo zero.', x: [-1.9, 16], y: [-1, 3.8], nx: 'n', ny: '', ty: [[2, 'L'], [1, 'L/2'], [3, '3L/2']], aree: [{ f: retta(3), g: retta(1), da: 0, a: 15.6, c: C.ok }], seg: [[0, 2, 15.6, 2, C.mu, 1]], punti: suc(f, 1, 15, function (n) { return Math.abs(f(n) - 2) <= 1 && n > 3 ? C.ok : C.d; }), testi: [[6.5, 0.45, 'qui sotto non torna', { c: C.ok, b: 1 }]] }); }
function figCriterio() { return D.retta({ w: 330, h: 120, y: 62, alt: 'Il limite L della radice o del rapporto sulla retta: sotto 1 la successione va a zero, sopra 1 va a più infinito, in 1 non si sa.', x: [0, 2.4], tacche: [[0, '0'], [1, '1']], tratti: [[0, 1, C.ok, 'a_n → 0'], [1, 2.4, C.s, 'a_n → +∞']], punti: [[1, C.d, '?']], testi: [[1.2, 112, 'il limite L di ⁿ√a_n oppure di a_{n+1}/a_n', {}]] }); }
function figGara() {
 var h = '', R = [['n²', 3], ['2^n', 4], ['n!', 7], ['n^n', 11], ['2^{n²}', 31]]; R.forEach(function (r, i) { var y = 28 + i * 30; h += s(10, y + 16, r[0], { b: 1 }) + T.riq(66, y, r[1] * 6.4, 20, { c: i > 2 ? C.s : C.p, f: i > 2 ? C.s : C.p, op: 0.5, r: 3 }) + s(74 + r[1] * 6.4, y + 16, r[1] + ' cifre', { g: 13 }); });
 return T.svg(340, 184, 'Numero di cifre per n uguale 10: n al quadrato 3, 2 alla n 4, n fattoriale 7, n alla n 11, 2 alla n quadro 31.', s(10, 16, 'con n = 10', { c: C.mu, g: 13 }) + h);
}
function figSuZero() {
 var q = function (f, t, c, alt) { return D.piano({ w: 190, h: 150, alt: alt, x: [-0.6, 11], y: [-11.5, 11.5], nx: '', ny: '', punti: suc(f, 1, 10, c), testi: [[0.7, 9, t, { c: c, b: 1 }]] }); };
 return [q(function (n) { return n; }, 'b_n = 1/n', C.ok, '1 diviso 1 su n va a più infinito.'), q(function (n) { return -n; }, 'b_n = −1/n', C.d, '1 diviso meno 1 su n va a meno infinito.'), q(function (n) { return n % 2 ? -n : n; }, 'b_n = (−1)^n/n', C.s, '1 diviso meno 1 alla n su n salta fra i due lati.')];
}
function figUnoE() { var f = function (n) { var l = 0, k; for (k = 1; k <= n; k++) l += Math.log(k); return Math.exp(l / n) / n; }; return D.piano({ w: 330, h: 180, alt: 'Radice ennesima di n fattoriale divisa per n: scende da 1 verso 1 su e.', x: [-1.5, 31], y: [-0.15, 1.15], nx: 'n', ny: '', ty: [[1, '1']], curve: [{ f: retta(1 / Math.E), da: 0, c: C.s, tr: 1, w: 2 }], punti: suc(f, 1, 30, C.p, 3), testi: [[14, 0.17, '1/e, circa 0,37', { c: C.s, b: 1 }], [7, 0.75, 'ⁿ√(n!)/n', { c: C.p, b: 1 }]] }); }
function figRadSomma() { return D.piano({ w: 330, h: 190, alt: 'Radice ennesima di 2 alla n più 5 alla n: parte da 7 e scende a 5.', x: [-0.8, 13], y: [-0.8, 8], nx: 'n', ny: '', ty: [[5, '5'], [7, '7'], [2, '2']], curve: [{ f: retta(5), da: 0, c: C.s, tr: 1, w: 2 }], punti: suc(function (n) { return Math.pow(Math.pow(2, n) + Math.pow(5, n), 1 / n); }, 1, 12, C.p), testi: [[3, 6.4, 'ⁿ√(2^n + 5^n)', { c: C.p, b: 1 }], [4, 3.9, 'resta solo la base più grande', { c: C.s }]] }); }

SITO.teoria('analisi', 'b3', {
'l18': { filo: 'Due limiti da sapere a memoria (con le radici n-esime) e una tecnica che da sola risolve metà dei limiti d’esame: <b>raccogliere chi comanda</b>. Più un avvertimento della prof su un errore che porta al risultato giusto e ai punti in meno.' },
'l19': { filo: 'Se una successione cresce, il limite c’è <b>sempre</b>, anche se non lo sai calcolare. Sembra poco, invece è così che nasce il numero e: si dimostra che il limite esiste, e poi gli si dà un nome.' },
'l20': { filo: 'Ci sono limiti in cui raccogliere non serve: 2^n contro n!, n^n contro n!. Servono i criteri: guarda la radice n-esima o il rapporto fra un termine e il precedente, e confronta con <b>1</b>.' },
'l21': { filo: 'Esercizi veri. Che cosa fare quando sotto c’è qualcosa che va a 0, come si trattano i fattoriali, e la classifica completa degli infiniti messa al lavoro.' },

'l18-1': { domanda: 'Quanto fa la radice milionesima di un milione?', pezzi: [
 ['p', 'Circa 1,0000138. La radice n-esima tira tutto verso 1 con una forza enorme. Più interessante: vince anche quando il numero sotto cresce insieme all’indice.'],
 ['f', 'a^{1/n} → 1 &nbsp; per ogni a > 0<br>ⁿ√n → 1', [['a^{1/n}', 'è ⁿ√a: qui a è fisso'], ['ⁿ√n', 'qui il radicando va a +∞, e il limite è 1 lo stesso']]],
 ['p', 'Le dimostrazioni sono identiche nell’idea: chiudo la radice fra 1 e «1 + qualcosa che va a 0», poi carabinieri. Il «qualcosa» lo trovo chiedendo a (1 + x)^n di superare il radicando.'],
 ['passi', 'Primo: a^{1/n} con a > 1', [['a^{1/n} ≥ 1', 'la radice di un numero maggiore di 1 è maggiore di 1'], ['(1 + x)^n ≥ 1 + nx', 'Bernoulli; voglio che a destra venga a'], ['x = (a − 1)/n', 'infatti 1 + n · (a − 1)/n = a'], ['(1 + (a − 1)/n)^n ≥ a &nbsp; ⇒ &nbsp; a^{1/n} ≤ 1 + (a − 1)/n', 'radice n-esima dai due lati'], ['1 ≤ a^{1/n} ≤ 1 + (a − 1)/n → 1', 'carabinieri']]],
 ['p', 'Se a = 1 è ovvio. Se 0 < a < 1 scrivi a = 1/b con b > 1: a^{1/n} = 1/b^{1/n} → 1.'],
 ['h', 'Per ⁿ√n Bernoulli non basta'],
 ['p', 'Con lo stesso trucco vorresti 1 + nx = n, cioè x = (n − 1)/n. Ma quello va a 1, non a 0: il carabiniere di sopra finirebbe in 2. Serve una stima più robusta. Sviluppa (1 + x)^n con il binomio: per x ≥ 0 tutti i termini sono ≥ 0, quindi la somma è più grande di uno solo di loro. Scelgo quello con x².'],
 ['f', '(1 + x)^n ≥ C(n, 2) x² = ' + fr('n(n − 1)', '2') + ' x²', [['x ≥ 0', 'serve perché i termini buttati siano ≥ 0'], ['perché k = 2', 'il primo in cui compare n²: cresce abbastanza']]],
 ['passi', 'Secondo: ⁿ√n, per n ≥ 2', [['voglio n(n − 1)x²/2 = n', 'il radicando'], ['x = √(2/(n − 1))', 'e questo <b>va a 0</b>'], ['1 ≤ ⁿ√n ≤ 1 + √(2/(n − 1))', 'radice n-esima dai due lati'], ['ⁿ√n → 1', 'carabinieri']]],
 ['fig', figRadN(), 'I valori veri stanno molto sotto la stima. Non importa: basta che i due lati si chiudano.'],
 ['p', 'Con i teoremi algebrici ne ottieni tanti altri: ⁿ√(n³) = (ⁿ√n)³ → 1, ⁿ√(7n) = ⁿ√7 · ⁿ√n → 1.'],
 ['es', 'una potenza e una costante (costruito)', 'Calcola lim ⁿ√(5n²).', ['ⁿ√(5n²) = ⁿ√5 · (ⁿ√n)².', 'ⁿ√5 → 1 e ⁿ√n → 1.', 'Il 2 è un esponente <b>fisso</b>: (ⁿ√n)² → 1² = 1.'], '1.'],
 ['err', 'Pensare che ⁿ√(qualunque cosa) tenda a 1. ⁿ√(2^n) = 2, e ⁿ√(n^n) = n → +∞. Funziona per costanti e potenze di n, non per esponenziali.'],
 ['ricorda', ['I due limiti notevoli.', 'L’idea: chiudere fra 1 e 1 + x.', 'Quale x si sceglie con Bernoulli.', 'Perché per ⁿ√n serve il termine con x².', 'Un esempio in cui la radice n-esima non tende a 1.']],
 ['prova', [['ⁿ√(1/n)?', '1/ⁿ√n → 1.'], ['ⁿ√(3^n · n)?', '3 · ⁿ√n → 3.'], ['Perché 2^{1/n} è decrescente?', '1/n diminuisce e 2^x è crescente.']]]
] },

'l18-2': { domanda: 'In n² − 10n chi vince?', pezzi: [
 ['p', 'Per n = 5 vince −10n: viene −25. Per n = 1000 non c’è partita: un milione meno diecimila. Al limite conta solo chi cresce più in fretta. La tecnica è renderlo visibile raccogliendolo.'],
 ['fig', figComanda(), 'Quanto pesa n² nella somma n² + 10n. All’inizio quasi niente, poi quasi tutto.'],
 ['f', 'n² − 10n = n² (1 − ' + fr('10', 'n') + ') → +∞ · 1 = +∞', [['prima', '+∞ − ∞: indeterminata'], ['dopo', '+∞ · 1: non più']]],
 ['h', 'La ricetta'],
 ['ul', ['Trova chi comanda sopra e raccoglilo. Trova chi comanda sotto e raccoglilo.', 'Semplifica i due termini raccolti fra loro.', 'Controlla che nelle parentesi tutto il resto vada a 0.', '<b>Solo alla fine</b> passa al limite, tutto insieme.']],
 ['p', 'Con le potenze comanda l’esponente più alto. Con gli esponenziali comanda la base più grande, perché (4/5)^n → 0.'],
 ['f', fr('5^n + 4^n + 3', '6^n + 2^n + 1') + ' = (' + fr('5', '6') + ')^n · ' + fr('1 + (4/5)^n + 3/5^n', '1 + (2/6)^n + 1/6^n') + ' → 0 · 1', [['(5/6)^n', 'è quello che resta: tende a 0 perché la base è minore di 1']]],
 ['h', 'Il limite fatto a metà'],
 ['p', 'La prof scrive in grande «NON SI FA». L’espressione è (n⁵ − 3n + 1)/(n⁴ + 7n³ + 100). Raccogli, mandi a 0 i pezzi nelle parentesi, resta n, e dici «n → +∞».'],
 ['err', 'Scrivere … = n → +∞. Hai fatto andare n all’infinito <b>dentro</b> le parentesi e lasciato fermo quello <b>fuori</b>. I teoremi algebrici fanno passare tutto insieme. Qui il risultato è giusto per fortuna. Con lo stesso ragionamento (1 + 1/n)^n farebbe 1, e invece fa e.'],
 ['f', 'giusto: &nbsp; n · ' + fr('1 − 3/n⁴ + 1/n⁵', '1 + 7/n + 100/n⁴') + ' → +∞ · ' + fr('1', '1') + ' = +∞', [['n', 'resta scritto fino all’ultimo passaggio']]],
 ['h', 'Pezzi che ballano'],
 ['p', 'cos(n!) e arctg(n⁵) non sono potenze, ma sono <b>limitati</b>. Divisi per n⁷ vanno a 0 con i carabinieri:'],
 ['f', '−' + fr('1', 'n⁷') + ' ≤ ' + fr('cos n!', 'n⁷') + ' ≤ ' + fr('1', 'n⁷') + ' &nbsp;&nbsp; 0 ≤ ' + fr('arctg n⁵', 'n⁷') + ' ≤ ' + fr('π', '2n⁷'), [['a lezione', '(n⁷ + cos n! − arctg n⁵)/(3n⁷ + n⁶ + 40) → 1/3']]],
 ['es', 'con una radice (costruito)', 'Calcola lim (√(4n² + n) + n)/(3n − 1).', ['Sotto radice comanda 4n²: √(4n² + n) = √(n²(4 + 1/n)) = n√(4 + 1/n), perché n ≥ 0.', 'Sopra raccolgo n: n(√(4 + 1/n) + 1). Sotto: n(3 − 1/n).', 'Semplifico n e passo al limite: (√4 + 1)/3.'], '1.'],
 ['h', 'Limitata e limite: il punto finale'],
 ['tab', ['affermazione', 'vera?'], [['limitata ⇒ ha limite', 'no'], ['ha limite finito ⇒ limitata', 'sì'], ['limitata e ha limite ⇒ il limite è finito', 'sì']]],
 ['ricorda', ['I quattro passi della ricetta.', 'Chi comanda fra potenze e fra esponenziali.', 'Che cos’è un limite fatto a metà e perché è sbagliato.', 'Come si trattano seno, coseno e arcotangente.', 'Le tre frasi su limitata e limite.']],
 ['prova', [['(2n² + n)/(5n² − 3)?', '2/5.'], ['(3^n + n)/(3^{n+1} + 2^n)?', '1/3: comanda 3^n sopra e 3 · 3^n sotto. n/3^n → 0 lo dimostri nella lezione 20.'], ['(n + sen n)/n²?', '0: sopra comanda n, resta (1/n) · (1 + (sen n)/n).']]]
] },

'l19-1': { domanda: 'Se una successione cresce, può non avere limite?', pezzi: [
 ['p', 'No. Se non può tornare indietro, le restano due destini: sfondare ogni tetto, oppure schiacciarsi contro il più basso dei tetti. Il più basso dei tetti ha già un nome: è l’<b>estremo superiore</b> del blocco 1.'],
 ['f', 'a_n debolmente crescente ⇒ a_n → sup a_n<br>a_n debolmente decrescente ⇒ a_n → inf a_n', [['sup a_n', 'estremo superiore dell’insieme dei valori; può essere +∞'], ['finito', 'quando la successione è limitata superiormente (inferiormente, se decresce)']]],
 ['fig', figMono(), 'Un punto entra nella striscia sotto L. I successivi sono più alti di lui e più bassi di L: non possono più uscire.'],
 ['p', 'Quella didascalia è già la dimostrazione. Vediamola scritta.'],
 ['passi', 'Caso crescente, sup finito', [['a_n ≤ L per ogni n', 'L è un maggiorante'], ['dato ε > 0, esiste n₀ con a_{n₀} ≥ L − ε', 'L è il più piccolo dei maggioranti: L − ε non lo è (caratterizzazione del sup, blocco 1)'], ['per n ≥ n₀: &nbsp; a_n ≥ a_{n₀}', 'la successione cresce'], ['L − ε ≤ a_{n₀} ≤ a_n ≤ L ≤ L + ε', 'metto in fila'], ['a_n → L', 'è la definizione di limite']]],
 ['passi', 'Caso crescente, sup infinito', [['dato M > 0, esiste n₀ con a_{n₀} ≥ M', 'nessun M è un maggiorante'], ['per n ≥ n₀: &nbsp; a_n ≥ a_{n₀} ≥ M', 'la successione cresce'], ['a_n → +∞', 'definizione']]],
 ['p', 'Dove hai usato la monotonia? Nel passaggio da <b>un</b> termine buono a <b>tutti</b> quelli dopo. La caratterizzazione del sup regala un solo n₀; la crescita lo trasforma in «definitivamente». Senza, tutto crolla: (−1)^n ha sup 1 e non tende a 1.'],
 ['h', 'A che cosa serve'],
 ['p', 'A sapere che un limite esiste <b>senza conoscerlo</b>. Fino a ieri dovevi indovinare L prima di dimostrare. Adesso ti bastano due controlli: è monotona? È limitata?'],
 ['es', 'esistenza senza calcolo (costruito)', 'a_n = 1/(n + 1) + 1/(n + 2) + … + 1/(2n), per n ≥ 1. Ha limite?', ['Passando da n a n + 1 perdo 1/(n + 1) e guadagno 1/(2n + 1) + 1/(2n + 2).', 'Differenza: 1/(2n + 1) + 1/(2n + 2) − 1/(n + 1) = 1/(2n + 1) − 1/(2n + 2) > 0: cresce.', 'Sono n addendi, ognuno ≤ 1/(n + 1): la somma è minore di 1.'], 'Cresce ed è limitata: il limite esiste ed è un numero fra 1/2 (il primo termine) e 1. Quale numero? Oggi non lo sai, e il teorema non lo dice. È log 2, circa 0,69.'],
 ['err', 'Concludere che il limite è il numero che hai usato come tetto. Da «cresce e a_n < 7» sai che il limite è ≤ 7, non che è 7. Il limite è il sup, cioè il tetto <b>più basso</b>.'],
 ['idea', 'Se è monotona solo da un certo punto in poi, il teorema funziona lo stesso: butti i primi termini. Il limite è il sup dei termini rimasti.'],
 ['ricorda', ['Enunciato: monotona ⇒ ha limite.', 'Il limite è il sup o l’inf.', 'Quando è finito.', 'Dove si usa la monotonia nella dimostrazione.', 'Il teorema dà l’esistenza, non il valore.']],
 ['prova', [['Una successione decrescente di numeri positivi ha limite?', 'Sì, finito e ≥ 0: è limitata inferiormente da 0.'], ['Se cresce ed è limitata, è vero che il limite è il massimo?', 'Solo se il sup è raggiunto. Per 1 − 1/n il limite 1 non è mai preso.'], ['Crescente e non limitata superiormente?', 'Tende a +∞.']]]
] },

'l19-2': { domanda: 'Se la banca ti accredita gli interessi ogni istante, diventi ricco?', pezzi: [
 ['p', 'Metti 1 euro al 100% annuo. Accredito a fine anno: 2 euro. Due volte l’anno al 50%: (1 + 1/2)² = 2,25. Dodici volte: circa 2,61. n volte: (1 + 1/n)^n. Cresce, ma non esplode: si ferma prima di 3. Il numero a cui tende si chiama <b>e</b>, circa 2,718.'],
 ['fig', figE(), 'Un pavimento, un tetto, e in mezzo una successione che sale: il limite deve esistere.'],
 ['f', 'e = lim (1 + ' + fr('1', 'n') + ')^n', [['non è 1', '«la base va a 1, 1 alla qualunque fa 1» è un limite fatto a metà'], ['non è +∞', 'la base è sempre maggiore di 1, ma lo è sempre meno'], ['è una definizione', 'si dimostra che il limite c’è, e lo si chiama e']]],
 ['p', 'Il piano: dimostro che la successione sta fra 2 e 3 e che cresce. Il teorema della pagina prima fa il resto.'],
 ['h', 'Fra 2 e 3'],
 ['passi', 'Pavimento e tetto', [['(1 + 1/n)^n ≥ 1 + n · (1/n) = 2', 'Bernoulli con x = 1/n'], ['(1 + 1/n)^n = 1 + Σ_{k=1}^{n} C(n, k)/n^k', 'binomio di Newton'], ['C(n, k)/n^k ≤ 1/2^{k−1}', 'si dimostra per induzione su k, sotto'], ['≤ 1 + (1 + 1/2 + 1/4 + … + 1/2^{n−1})', 'sostituisco ogni termine'], ['= 1 + 2(1 − 1/2^n) ≤ 3', 'somma geometrica del blocco 1']]],
 ['h', 'Cresce'],
 ['p', 'Scrivo meglio il termine generico: C(n, k) ha k fattori al numeratore, e li distribuisco sulle k copie di n che stanno sotto.'],
 ['f', fr('C(n, k)', 'n^k') + ' = ' + fr('1', 'k!') + ' · 1 · (1 − ' + fr('1', 'n') + ')(1 − ' + fr('2', 'n') + ') … (1 − ' + fr('k − 1', 'n') + ')', [['da n a n + 1', 'ogni parentesi cresce: si toglie una frazione più piccola'], ['in più', 'con n + 1 c’è un addendo positivo nuovo']]],
 ['p', 'Quindi la somma con n + 1 ha tutti i termini più grandi, e uno in più. La successione cresce.'],
 ['h', 'L’induzione lasciata indietro'],
 ['passi', 'C(n, k) ≤ n^k/2^{k−1}, con n fisso e induzione su k', [['k = 1: &nbsp; C(n, 1) = n = n/2⁰', 'base'], ['C(n, k + 1) = C(n, k) · (n − k)/(k + 1)', 'dalla formula con i fattoriali'], ['≤ (n^k/2^{k−1}) · (n − k)/(k + 1)', 'ipotesi induttiva'], ['= (n^{k+1}/2^k) · [2/(k + 1)] · [(n − k)/n]', 'faccio comparire quello che voglio'], ['≤ n^{k+1}/2^k', 'le due quadre sono ≤ 1, la prima perché k ≥ 1']]],
 ['es', 'varianti che si riportano a e (costruito)', 'Calcola lim (1 + 1/n)^{4n} e lim (1 + 1/n)^{n+4}.', ['(1 + 1/n)^{4n} = ((1 + 1/n)^n)⁴ → e⁴.', '(1 + 1/n)^{n+4} = (1 + 1/n)^n · (1 + 1/n)⁴.', 'Il secondo fattore ha esponente fisso: tende a 1⁴ = 1.'], 'e⁴ e e. Moltiplicare l’esponente cambia il limite, aggiungerci una costante no.'],
 ['err', 'Trattare 1^{∞} come 1. Se la base <b>tende</b> a 1 e l’esponente a +∞, è una forma indeterminata: può uscire e, e⁴, 1 o altro.'],
 ['ricorda', ['La definizione di e.', 'Pavimento con Bernoulli, tetto con il binomio.', 'La stima 1/2^{k−1} e la somma geometrica.', 'Perché la successione cresce.', 'Quale teorema chiude la dimostrazione.']],
 ['prova', [['(n/(n + 1))^n?', '1/e: è il reciproco di (1 + 1/n)^n.'], ['Si può dire e = 3 dal ragionamento?', 'No, solo 2 ≤ e ≤ 3.'], ['(1 + 1/n)^{√n}?', '1: è ((1 + 1/n)^n)^{1/√n}, chiuso fra 1 e 3^{1/√n}, che tende a 1.']]]
] },

'l20-1': { domanda: 'Se il limite è 10, la successione può essere negativa?', pezzi: [
 ['p', 'All’inizio sì, quante volte vuole. Ma con ε = 1 sai che definitivamente 9 ≤ a_n ≤ 11: da lì in poi è positiva. Il segno del limite, prima o poi, diventa il segno della successione.'],
 ['f', 'a_n → L > 0 &nbsp; ⇒ &nbsp; a_n > 0 definitivamente', [['L', 'un numero positivo, oppure +∞'], ['L < 0', 'stessa cosa: a_n < 0 definitivamente']]],
 ['passi', 'Dimostrazione, con L reale', [['prendo ε = L/2', 'è positivo perché L > 0: posso sceglierlo io, la definizione vale per ogni ε'], ['definitivamente a_n ≥ L − L/2 = L/2', 'metà sinistra della striscia'], ['L/2 > 0, quindi a_n > 0', 'fatto']]],
 ['fig', figPerm(), 'La striscia di semiampiezza L/2 non tocca lo zero. Chi ci sta dentro è positivo.'],
 ['h', 'La versione che userai davvero'],
 ['p', 'La dimostrazione dà più del segno: dà una <b>barriera</b>.'],
 ['f', fr('L', '2') + ' ≤ a_n ≤ ' + fr('3L', '2') + ' &nbsp; definitivamente', [['L/2', 'puoi mettere qualunque numero <b>strettamente</b> minore di L'], ['3L/2', 'qualunque numero strettamente maggiore di L']]],
 ['p', 'Perché «strettamente»? 4 − 1/n → 4, ma a_n ≥ 4 non è mai vero. Un po’ di spazio fra il numero e L ci vuole.'],
 ['h', 'Il ritorno è debole'],
 ['p', 'Se a_n > 0 per ogni n e ha limite L, puoi dire solo L <b>≥</b> 0. Esempio: 1/n è sempre positivo e tende a 0. Passando al limite, un < diventa ≤.'],
 ['tab', ['sai', 'concludi'], [['L > 0', 'a_n > 0 definitivamente'], ['a_n > 0 definitivamente', 'L ≥ 0'], ['L = 0', '<b>niente</b> sul segno: 1/n, −1/n, (−1)^n/n']]],
 ['es', 'da limite a barriera (costruito)', 'a_n → 6. Mostra che definitivamente a_n^n ≥ 5^n, e concludi sul limite di a_n^n.', ['5 è strettamente minore di 6: definitivamente a_n ≥ 5.', 'Sono numeri positivi: elevo alla n e mantengo il verso, a_n^n ≥ 5^n.', '5^n → +∞: confronto a due.'], 'a_n^n → +∞. Questo ragionamento, con un numero intermedio, è la dimostrazione del criterio della prossima pagina.'],
 ['err', 'Applicarlo con L = 0. «a_n → 0, quindi a_n è piccola e positiva» non ha senso: su chi va a 0 il teorema non dice niente.'],
 ['idea', 'Quando un limite ti serve dentro una disuguaglianza, sostituiscilo con una barriera: L/2 sotto, 3L/2 sopra. I limiti non si maneggiano nelle disuguaglianze, i numeri fissi sì.'],
 ['ricorda', ['Enunciato e dimostrazione con ε = L/2.', 'La barriera L/2 ≤ a_n ≤ 3L/2.', 'Perché i numeri devono essere strettamente diversi da L.', 'Che cosa si conserva passando al limite.', 'Il caso L = 0.']],
 ['prova', [['a_n → −3: che cosa sai definitivamente?', 'Per esempio −4 ≤ a_n ≤ −2, quindi a_n < 0.'], ['a_n → +∞ e la dimostrazione?', 'Prendo R = 1 nella definizione: a_n ≥ 1 definitivamente.'], ['Se a_n ≤ b_n e tutte e due hanno limite, che cosa sai sui limiti?', 'lim a_n ≤ lim b_n. Il ≤ resta ≤, il < diventa ≤.']]]
] },

'l20-2': { domanda: 'Come capisci dove va a_n guardando solo il passo da un termine al successivo?', pezzi: [
 ['p', 'Se a ogni passo la successione si moltiplica circa per 0,8, muore. Se si moltiplica circa per 1,2, esplode. Il rapporto a_{n+1}/a_n è proprio questo moltiplicatore, e il confine è 1.'],
 ['fig', figCriterio(), 'Sotto 1 va a 0, sopra 1 va a +∞. Sul punto rosso i criteri tacciono.'],
 ['tab', ['criterio', 'ipotesi', 'guardi', 'conclusione'], [['radice', 'a_n ≥ 0 def.', 'ⁿ√a_n → L', 'L < 1: a_n → 0. L > 1: a_n → +∞'], ['rapporto', 'a_n > 0 def.', 'a_{n+1}/a_n → L', 'le stesse'], ['rapporto-radice', 'a_n > 0 def.', 'a_{n+1}/a_n → L', 'anche ⁿ√a_n → L']]],
 ['p', 'L può essere anche +∞, e allora a_n → +∞. Attento al terzo: non parla del limite di a_n, ma di quello della radice. Serve per calcolare le radici n-esime difficili.'],
 ['h', 'Con L = 1 non sai niente'],
 ['tab', ['a_n', 'radice', 'rapporto', 'a_n tende a'], [['1/n', '→ 1', '→ 1', '0'], ['n', '→ 1', '→ 1', '+∞']]],
 ['p', 'Stessi limiti dei criteri, destini opposti: nessuna regola con L = 1 può essere vera.'],
 ['h', 'La dimostrazione: serve un numero in mezzo'],
 ['p', 'L’idea sarebbe «ⁿ√a_n ≈ L, quindi a_n ≈ L^n». Ma con ≈ non si dimostra niente: serve una stima. Prendo il punto medio fra 1 e L.'],
 ['passi', 'Criterio della radice, L > 1 finito', [['1 < (L + 1)/2 < L', 'il punto medio sta strettamente in mezzo'], ['ⁿ√a_n ≥ (L + 1)/2 definitivamente', 'barriera della pagina prima'], ['a_n ≥ ((L + 1)/2)^n', 'elevo alla n'], ['((L + 1)/2)^n → +∞', 'la base è maggiore di 1'], ['a_n → +∞', 'confronto a due']]],
 ['p', 'Con L < 1 il punto medio sta fra L e 1: 0 ≤ a_n ≤ ((L + 1)/2)^n → 0, e chiudi con i carabinieri. Perché non fermarsi a 1? Perché da ⁿ√a_n ≥ 1 ottieni a_n ≥ 1^n = 1, che è vero e inutile.'],
 ['h', 'Rapporto e radice non sono alla pari'],
 ['p', 'Se il rapporto ha limite, ce l’ha anche la radice, uguale. Al contrario no. a_n = n^{(−1)^n} vale n sui pari e 1/n sui dispari: la radice sta fra 1/ⁿ√n e ⁿ√n, quindi tende a 1. Il rapporto invece salta fra valori enormi e minuscoli: non ha limite.'],
 ['es', 'scegliere il criterio (costruito)', 'Calcola lim n³/2^n.', ['Radice: ⁿ√(n³/2^n) = (ⁿ√n)³/2.', '(ⁿ√n)³ → 1, quindi la radice tende a 1/2.', '1/2 < 1.'], '0. Con il rapporto veniva lo stesso: ((n + 1)/n)³ · 1/2 → 1/2.'],
 ['err', 'Concludere a_n → L. Il criterio non dice mai che il limite di a_n è L. Se ⁿ√a_n → 1/2, a_n va a <b>0</b>.'],
 ['idea', 'Vedi tutto elevato alla n? Radice. Vedi fattoriali? Rapporto, perché si semplificano. Vedi una radice n-esima con dentro un fattoriale? Rapporto-radice.'],
 ['ricorda', ['I tre enunciati con le ipotesi di segno.', 'Che cosa succede con L = 1 e i due esempi.', 'Il ruolo di (L + 1)/2.', 'Quale freccia vale fra rapporto e radice.', 'Quale criterio scegliere.']],
 ['prova', [['Il rapporto è sempre < 1. Basta per dire a_n → 0?', 'No: 1 + 1/n ha rapporto < 1 e tende a 1. Serve il <b>limite</b> del rapporto < 1.'], ['a_n = (2n/(3n + 1))^n?', 'Radice: 2n/(3n + 1) → 2/3 < 1, quindi a_n → 0.'], ['Il criterio vale per (−2)^n?', 'No: i termini non sono ≥ 0.']]]
] },

'l20-3': { domanda: 'Fra 100^n e n! chi vince?', pezzi: [
 ['p', 'All’inizio 100^n, di gran lunga: per n = 10 è un 1 con venti zeri contro 3 628 800. Ma il fattoriale, da n = 100 in poi, si moltiplica ogni volta per qualcosa di più grande di 100. Alla lunga <b>vince n!</b>, e nemmeno di poco.'],
 ['f', 'n^b &nbsp; « &nbsp; a^n &nbsp; « &nbsp; n! &nbsp; « &nbsp; n^n &nbsp; « &nbsp; 2^{n²}', [['«', 'il rapporto fra quello a sinistra e quello a destra tende a 0'], ['b > 0', 'esponente fisso, anche enorme'], ['a > 1', 'base fissa, anche appena sopra 1']]],
 ['fig', figGara(), 'Numero di cifre, non valori: se disegnassi i valori le prime quattro barre sparirebbero.'],
 ['p', 'La classifica non si impara e basta: ogni gradino è un esercizio sui criteri.'],
 ['passi', 'a^n batte n^b (a > 1, b > 0)', [['ⁿ√(a^n/n^b) = a/(ⁿ√n)^b', 'criterio della radice'], ['→ a/1^b = a > 1', 'ⁿ√n → 1'], ['a^n/n^b → +∞', 'anche 1,01^n batte n^{100}']]],
 ['passi', 'n! batte a^n', [['(a^{n+1}/(n + 1)!) · (n!/a^n) = a/(n + 1)', 'criterio del rapporto: si semplifica quasi tutto'], ['→ 0 < 1', 'a è fisso'], ['a^n/n! → 0', '']]],
 ['passi', 'ⁿ√(n!) → +∞', [['a_n = n!: &nbsp; a_{n+1}/a_n = n + 1 → +∞', 'criterio rapporto-radice'], ['ⁿ√(n!) → +∞', 'qui non puoi usare a^{1/n} → 1: n! non è una costante']]],
 ['h', 'Tutto elevato alla n'],
 ['p', 'Due limiti della lezione da rifare da solo:'],
 ['ul', ['(1 + 1/n)^{n²}: la radice n-esima è (1 + 1/n)^n → e > 1, quindi tende a +∞.', '2^n/n^n = (2/n)^n: definitivamente 0 ≤ 2/n ≤ 1/2, quindi 0 ≤ (2/n)^n ≤ (1/2)^n → 0.']],
 ['p', 'Il secondo si generalizza, ed è comodo: se a_n ≥ 0 e a_n → 0, allora a_n^n → 0. Un numero piccolo elevato a tanto sparisce.'],
 ['es', 'base appena sopra 1 (costruito)', 'Calcola lim n^{50}/1,2^n.', ['Radice: (ⁿ√n)^{50}/1,2 → 1/1,2.', '1/1,2 è minore di 1.'], '0. Eppure per n = 100 il numeratore è 10^{100} e il denominatore circa 8 · 10^7. Il limite non parla dei primi termini, nemmeno dei primi mille.'],
 ['err', 'Fidarsi dei primi valori calcolati. «Definitivamente» può voler dire da n = 2000 in poi. La calcolatrice suggerisce, il criterio decide.'],
 ['ricorda', ['La classifica completa.', 'Con quale criterio si dimostra ogni gradino.', 'Perché anche 1,01^n batte n^{100}.', 'ⁿ√(n!) → +∞.', 'a_n → 0 con a_n ≥ 0 implica a_n^n → 0.']],
 ['prova', [['3^n/n!?', '0.'], ['n^5/2^n + 2^n/n!?', '0 + 0 = 0.'], ['(n/(2n + 1))^n?', 'Radice → 1/2 < 1: tende a 0.']]]
] },

'l21-1': { domanda: 'Quanto fa 1 diviso qualcosa che va a 0?', pezzi: [
 ['p', 'Qualcosa di enorme, sicuro. Il punto è il <b>segno</b>. 1 : 0,001 fa 1000, 1 : (−0,001) fa −1000. Se il denominatore continua a cambiare lato, il quoziente salta fra due abissi.'],
 ['fig', figSuZero(), '1/b_n in tre casi. Sotto c’è sempre qualcosa che va a 0.'],
 ['h', 'La regola'],
 ['tab', ['b_n → 0', 'a_n → L > 0 (anche +∞)', 'a_n → L < 0'], [['b_n → 0⁺', '+∞', '−∞'], ['b_n → 0⁻', '−∞', '+∞'], ['b_n cambia segno infinite volte', 'il limite <b>non esiste</b>', 'il limite non esiste']]],
 ['p', 'Quindi L/0⁺ e L/0⁻ <b>non</b> sono forme indeterminate, se L ≠ 0. L/0 senza segno sì. Con L = 0 resti a 0/0, e lì il segno non aiuta.'],
 ['passi', 'Perché L > 0 e 0⁺ danno +∞', [['a_n ≥ c > 0 definitivamente', 'permanenza del segno: per esempio c = L/2'], ['fissato R: &nbsp; 0 < b_n ≤ c/R definitivamente', 'b_n → 0⁺, con ε = c/R'], ['a_n/b_n ≥ c · R/c = R', 'divido un numero grande abbastanza per uno abbastanza piccolo']]],
 ['int', 'A lezione la prof indica i due ingredienti (la barriera c e il segno di b_n) senza scrivere la dimostrazione: l’ho completata io.'],
 ['h', 'Raccogliere male crea il problema'],
 ['p', 'La lezione parte da (n² + 3)/(n − 2). Se raccogli n² anche sotto ottieni (1 + 3/n²)/(1/n − 2/n²), cioè 1/0. Così com’è non puoi concludere. Due uscite:'],
 ['ul', ['Guardi il segno: 1/n − 2/n² = (n − 2)/n² è positivo per n > 2. È 0⁺, quindi +∞.', 'Raccogli chi comanda <b>davvero</b> sotto, cioè n: viene n · (1 + 3/n²)/(1 − 2/n) → +∞ · 1. È la strada normale.']],
 ['es', 'il segno decide (costruito)', 'Calcola lim (n + 1)/(cos(1/n) − 1).', ['Sopra: +∞.', 'Sotto: 1/n → 0 e il coseno si avvicina a 1, quindi cos(1/n) − 1 → 0.', 'Per n ≥ 1 l’angolo 1/n è fra 0 e 1, diverso da 0: cos(1/n) < 1. È 0⁻.'], '−∞. Che cos(1/n) → 1 lo giustificherai con la continuità; qui conta il ragionamento sul segno.'],
 ['err', 'Scrivere 1/0 = ∞ e fermarsi. Non è un numero, non è un risultato. Scrivi sempre 0⁺ o 0⁻, e se non sai quale dei due, è lì che devi lavorare.'],
 ['ricorda', ['La tabella dei segni.', 'Quali forme L/0 sono indeterminate.', 'Quando il limite non esiste.', 'I due ingredienti della dimostrazione.', 'Come evitare 1/0 raccogliendo bene.']],
 ['prova', [['2/(1/n − 1/√n)?', '−∞: per n > 1 si ha 1/n < 1/√n, quindi sotto c’è 0⁻.'], ['n · (−1)^n?', 'Non ha limite: è 1 diviso (−1)^n/n.'], ['(1/n)/(1/n²)?', 'È 0/0: semplifico e viene n → +∞.']]]
] },

'l21-2': { domanda: 'Perché con i fattoriali il rapporto funziona così bene?', pezzi: [
 ['p', 'Perché (n + 1)! = (n + 1) · n!. Nel rapporto il fattoriale vecchio si semplifica e resta <b>un solo fattore</b>. Tutto il resto dell’esercizio è scrivere con ordine.'],
 ['f', fr('(n + 1)!', 'n!') + ' = n + 1, &nbsp;&nbsp; ' + fr('(2n + 2)!', '(2n)!') + ' = (2n + 2)(2n + 1), &nbsp;&nbsp; ' + fr('(3n + 3)!', '(3n)!') + ' = (3n + 3)(3n + 2)(3n + 1)', [['(2(n + 1))!', 'è (2n + 2)!, non (2n + 1)!: salti di due'], ['(3(n + 1))!', 'è (3n + 3)!: salti di tre']]],
 ['h', 'Quando la radice si blocca'],
 ['p', 'Con 2^{n²}/n! il criterio della radice porta a 2^n/ⁿ√(n!), che è +∞/+∞: non decide. Il rapporto invece scioglie tutto:'],
 ['passi', '2^{n²}/n! → +∞', [['2^{(n+1)²}/2^{n²} = 2^{2n+1}', '(n + 1)² − n² = 2n + 1'], ['a_{n+1}/a_n = 2^{2n+1}/(n + 1) = 2 · 4^n/(n + 1)', 'dal fattoriale resta n + 1'], ['4^n/(n + 1) = (4^n/n) · (n/(n + 1)) → +∞ · 1', 'mi riporto al limite noto, che ha n e non n + 1'], ['a_n → +∞', 'criterio del rapporto']]],
 ['h', 'Dove compare e'],
 ['passi', 'n!/n^n', [['a_{n+1}/a_n = (n + 1)!/(n + 1)^{n+1} · n^n/n!', 'scrivo tutto'], ['= n^n/(n + 1)^n', '(n + 1)!/n! = n + 1 semplifica una delle n + 1 copie sotto'], ['= 1/(1 + 1/n)^n → 1/e', 'divido sopra e sotto per n^n']]],
 ['p', 'Questo conto dà <b>due</b> risultati. Per il criterio del rapporto, 1/e < 1 dice che n!/n^n → 0. Per il rapporto-radice, la radice n-esima ha lo stesso limite:'],
 ['f', fr('ⁿ√(n!)', 'n') + ' = ⁿ√(' + fr('n!', 'n^n') + ') → ' + fr('1', 'e'), [['trucco', 'n è entrato sotto la radice come n^n'], ['quindi', 'ⁿ√(n!) cresce come n/e']]],
 ['fig', figUnoE(), 'La discesa è lenta: per n = 30 siamo ancora sopra 0,4.'],
 ['h', 'Coefficienti binomiali'],
 ['p', 'C(3n, n)/4^n si apre con la formula: (3n)!/(n!(2n)!) · 1/4^n. Tre fattoriali, tre rapporti.'],
 ['f', fr('a_{n+1}', 'a_n') + ' = ' + fr('(3n + 3)(3n + 2)(3n + 1)', '(n + 1)(2n + 2)(2n + 1)') + ' · ' + fr('1', '4') + ' → ' + fr('27', '16'), [['27', '3 · 3 · 3 dai coefficienti di n sopra'], ['16', '1 · 2 · 2 · 4 sotto'], ['27/16 > 1', 'quindi a_n → +∞']]],
 ['es', 'un binomiale centrale (costruito)', 'Calcola lim C(2n, n)/5^n.', ['C(2n, n) = (2n)!/(n!)².', 'Rapporto: (2n + 2)(2n + 1)/(n + 1)² · 1/5.', 'Al limite: 2 · 2/1 · 1/5 = 4/5 < 1.'], '0. Con 3^n al posto di 5^n veniva 4/3 e il limite era +∞: la soglia per C(2n, n) è 4.'],
 ['err', 'Semplificare (2n)!/n! in 2. (2n)! = 2n(2n − 1)…(n + 1) · n!: restano n fattori, non un 2. I fattoriali si semplificano solo scrivendo i prodotti.'],
 ['ricorda', ['Come si semplificano (n + 1)!/n! e (2n + 2)!/(2n)!.', 'Il limite del rapporto di n!/n^n.', 'Le due conseguenze: n!/n^n e ⁿ√(n!)/n.', 'Il trucco per 4^n/(n + 1).', 'Come si leggono i coefficienti al limite.']],
 ['prova', [['2^n · n!/n^n?', 'Rapporto → 2/e < 1: tende a 0.'], ['4^n · n!/n^n?', '4/e > 1: tende a +∞.'], ['(n!)²/(2n)!?', 'Rapporto → 1/4: tende a 0.']]]
] },

'l21-3': { domanda: 'Quanto fa la radice n-esima di 2^n + 5^n?', pezzi: [
 ['p', 'Non 2 + 5. Per n grande 5^n è così più grande di 2^n che la somma è praticamente 5^n, e la sua radice è 5. Chi comanda si prende tutto.'],
 ['fig', figRadSomma(), 'Parte da 7 per n = 1 e scende subito a 5.'],
 ['p', 'La strada è sempre quella: raccogli chi comanda, <b>portalo fuori</b> dalla radice, e controlla che cosa resta.'],
 ['f', 'ⁿ√(2^n + 5^n) = 5 · ⁿ√(1 + (2/5)^n) → 5 · 1', [['ⁿ√(5^n)', 'esce e diventa 5'], ['il resto', 'sotto radice c’è qualcosa che tende a 1']]],
 ['h', 'Il fatto che serve'],
 ['f', 'a_n → L con 0 < L < +∞ &nbsp; ⇒ &nbsp; ⁿ√a_n → 1', [['L > 0', 'indispensabile: con L = 0 può succedere altro'], ['esempio contrario', '(1/2)^n → 0, ma la sua radice è 1/2']]],
 ['passi', 'Dimostrazione', [['L/2 ≤ a_n ≤ 3L/2 definitivamente', 'permanenza del segno, versione barriera'], ['ⁿ√(L/2) ≤ ⁿ√a_n ≤ ⁿ√(3L/2)', 'la radice è crescente'], ['i due lati tendono a 1', 'a^{1/n} → 1 con costanti positive'], ['ⁿ√a_n → 1', 'carabinieri']]],
 ['p', 'Non puoi dire «a_n → L e L^{1/n} → 1, quindi…»: sarebbe un limite fatto a metà. La barriera serve proprio a sostituire a_n con costanti vere.'],
 ['h', 'Prima domanda: esiste?'],
 ['p', 'Nella lezione c’è ⁿ√(3^n + n − n^{10}). Per n = 2 il radicando è 9 + 2 − 1024: negativo. La successione non è definita subito, ma lo è <b>definitivamente</b>: 3^n(1 + n/3^n − n^{10}/3^n) → +∞, quindi da un certo punto è positivo. Poi il limite è 3 · 1 = 3.'],
 ['h', 'La gara completa'],
 ['p', 'L’ultimo esercizio mette tutti in campo:'],
 ['f', fr('n! + 3^n − 7^n', '2^{n²} − n^n + 10 sen n^{100}') + ' = ' + fr('n!', '2^{n²}') + ' · ' + fr('1 + 3^n/n! − 7^n/n!', '1 − n^n/2^{n²} + 10 sen n^{100}/2^{n²}') + ' → 0 · 1', [['sopra', 'comanda n!'], ['sotto', 'comanda 2^{n²}'], ['n^n/2^{n²} = (n/2^n)^n', 'una base che va a 0, elevata alla n'], ['10 sen n^{100}', 'limitato: diviso per 2^{n²} va a 0 con i carabinieri']]],
 ['es', 'con segni e potenze (costruito)', 'Calcola lim ⁿ√(6^n − 4^n + n³).', ['Comanda 6^n: radicando = 6^n(1 − (2/3)^n + n³/6^n).', 'La parentesi tende a 1, quindi il radicando è definitivamente positivo.', 'ⁿ√ = 6 · ⁿ√(parentesi) → 6 · 1.'], '6.'],
 ['err', 'Spezzare la radice di una somma: ⁿ√(a + b) non è ⁿ√a + ⁿ√b. Solo i <b>prodotti</b> si spezzano, ed è per questo che prima raccogli.'],
 ['idea', 'Ogni volta che scrivi «→ 0» dentro una parentesi, chiediti quale riga della classifica stai usando. Se non la trovi, forse non è vero.'],
 ['ricorda', ['La radice n-esima di una somma: vince la base più grande.', 'a_n → L > 0 finito implica ⁿ√a_n → 1, con dimostrazione.', 'Perché serve L > 0.', 'Controllare che il radicando sia definitivamente positivo.', 'La classifica usata in un esercizio completo.']],
 ['prova', [['ⁿ√(n² + 7^n)?', '7.'], ['ⁿ√(3 + 1/n)?', '1: il radicando tende a 3, positivo e finito.'], ['(n^n + 5^n)/(n! + n^n)?', '1: comanda n^n sopra e sotto.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
