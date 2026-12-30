/* Teoria del Blocco 13 di Disegno, parte 3 · esercizi sulle tolleranze: il perno, dagli scostamenti alla classe, il perno unificato.
   Fonte: esercitazione 10, p. 2–22. Esempi costruiti, con i valori di iso.js (numeri diversi da quelli degli esercizi). Da caricare dopo iso.js. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGDIS) return;
var T = g.TEORIA, D = g.PAGDIS, s = T.scritta, C = T.C, K = D.COL, R = Math.PI / 180;
var TR = { g: ['', 2.6], f: ['', 1.2], t: ['6 3', 1.2], a: ['13 3 2 3', 1.2], A: ['', 3.4] };
var Z = g.DisTol, CF = C.p, CA = C.rv; // colore del foro, colore dell'albero
if (!Z) return;
function n1(v) { return +v.toFixed(1); }
function ln(x1, y1, x2, y2, k, c) { return '<line x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '" stroke="' + (c || (k === 'g' ? K[2] : C.tx)) + '" stroke-width="' + TR[k][1] + '"' + (TR[k][0] ? ' stroke-dasharray="' + TR[k][0] + '"' : '') + '/>'; }
function rr(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
/* zona di tolleranza: rettangolo da sup a inf (µm) con i due scostamenti scritti di fianco; y0 = linea dello zero, k = punti per µm */
function zt(x, w, n, sup, inf, y0, k, c, lato) {
 var a = y0 - sup * k, b = y0 - inf * k, sx = lato === 's', X = sx ? x - 5 : x + w + 5, o = { a: sx ? 'end' : 'start', g: 13, c: c };
 return D.area(rr(x, a, w, b - a), c, 0.22) + '<rect x="' + n1(x) + '" y="' + n1(a) + '" width="' + w + '" height="' + n1(b - a) + '" fill="none" stroke="' + c + '" stroke-width="2"/>' + s(x + w / 2, (a + b) / 2 + 5, n, { a: 'middle', b: 1, c: C.tx }) + (sup ? s(X, a + (b - a < 22 ? 2 : 10), Z.um(sup), o) : '') + (inf ? s(X, b + (inf > 0 && inf * k < 8 ? -1 : b - a < 22 ? 9 : 2), Z.um(inf), o) : '');
}
function zero(x1, x2, y, d) { return ln(x1, y, x2, y, 'g', C.tx) + s(x1 - 5, y + 5, '0', { a: 'end' }) + (d ? s(x2 + 4, y + 5, d, { g: 13 }) : ''); }
function dop(x, y1, y2, c) { return T.freccia(x, (y1 + y2) / 2, x, y1, c) + T.freccia(x, (y1 + y2) / 2, x, y2, c); }

function acc(D0, f, a, x, y0, k) { var q = Z.accoppia(D0, f, a); return zt(x, 44, f, q.F.sup, q.F.inf, y0, k, CF, 's') + zt(x + 48, 44, a, q.A.sup, q.A.inf, y0, k, CA); }
function figPerno() {
 return [['g6', 'lato che gira'], ['n6', 'lato che centra']].map(function (q) { return T.svg(190, 176, 'Foro 25 H7 e albero 25 ' + q[0] + ': ' + q[1] + '.', zero(20, 178, 96) + acc(25, 'H7', q[0], 52, 96, 1.9) + s(95, 168, q[1], { a: 'middle', b: 1 })); });
}
function figInverso() {
 var y0 = 44, k = 2.2; return T.svg(330, 176, 'Zona di un albero fra meno 25 e meno 50 micrometri: il bordo vicino allo zero dà la lettera, l’ampiezza dà il grado.', zero(24, 312, y0) + zt(120, 60, '?', -25, -50, y0, k, CA) + ln(84, y0 + 25 * k, 120, y0 + 25 * k, 'f') + ln(84, y0 + 50 * k, 120, y0 + 50 * k, 'f') + dop(96, y0, y0 + 25 * k, C.s) + s(88, y0 + 32, 'lettera', { a: 'end', b: 1, c: C.s }) + dop(96, y0 + 25 * k, y0 + 50 * k, C.ok) + s(88, y0 + 87, 'grado', { a: 'end', b: 1, c: C.ok }) + s(222, 168, 'valori in µm', { g: 13 }));
}
function figLeva() {
 return [['D11', 'gioco sicuro'], ['H11', 'può toccare']].map(function (q) { return T.svg(190, 176, 'Foro 20 ' + q[0] + ' e albero 20 h11: ' + q[1] + '.', zero(20, 178, 98) + acc(20, q[0], 'h11', 52, 98, 0.4) + s(95, 168, q[1], { a: 'middle', b: 1 })); });
}

SITO.teoria('disegno', 'b13', D.V({
'e10': { filo: 'Qui non c’è niente di nuovo da imparare: ci sono tre situazioni in cui usare quello che sai già. Nella prima hai le sigle e cerchi i giochi. Nella seconda hai i numeri e cerchi la sigla. Nella terza un pezzo è già fatto e devi scegliere l’altro. All’esame ti chiedono sempre una di queste tre.' },
'e10-1': { domanda: 'Lo stesso perno può girare da una parte e stare fermo dall’altra?', pezzi: [
 ['p', 'Pensa al perno di una cerniera. In una metà deve stare ben centrato, per non ballare. Nell’altra deve lasciar girare. Il diametro nominale è lo stesso, ma le due metà del perno hanno <b>classi diverse</b>: è l’unico modo per avere due comportamenti con un pezzo solo.'],
 ['fig', figPerno(), 'Due fori uguali ⌀25 H7, due tratti diversi dello stesso perno. Valori in µm.'],
 ['p', 'I fori sono uguali perché costa meno: stesso alesatore, stesso calibro. Si cambia l’albero, che al tornio e alla rettifica si regola facilmente. È il <b>foro base</b>.'],
 ['h', 'L’ordine che non ti fa sbagliare'],
 ['passi', 'Sempre nello stesso ordine', [['EI = 0 , ES = IT', 'il foro H'], ['es dalla tabella , ei = es − IT', 'l’albero, lettere da a a g'], ['ei dalla tabella , es = ei + IT', 'l’albero, lettere da k in poi'], ['ES − ei , EI − es', 'le due condizioni'], ['differenza = somma degli IT', 'il controllo']]],
 ['p', 'Fra i conti e le condizioni disegna le zone: linea dello zero, foro, albero. Il tipo di accoppiamento si vede già da lì.'],
 ['es', 'il lato che gira, ⌀25 H7/g6 (costruito)', 'IT7 = 21, IT6 = 13, es di g = −7 µm.', [
  ['0 + 21 = 21', 'ES del foro, con EI = 0'],
  ['−7 − 13 = −20', 'ei: per g la tabella dà es, quindi si scende'],
  ['21 − (−20) = 41', 'gioco massimo'],
  ['0 − (−7) = 7', 'gioco minimo'],
  ['41 − 7 = 34', 'e 21 + 13 = 34: torna']],
  'Tutti e due positivi: accoppiamento con gioco, sistema foro base. Valori in µm.'],
 ['es', 'il lato che centra, ⌀25 H7/n6 (costruito)', 'Stesso foro. ei di n = +15 µm.', [
  ['15 + 13 = 28', 'es: per n la tabella dà ei, quindi si sale'],
  ['21 − 15 = 6', 'gioco massimo'],
  ['0 − 28 = −28', 'segno opposto: interferenza massima 28'],
  ['6 + 28 = 34', 'e 21 + 13 = 34: torna']],
  'Un segno più e un segno meno: incerto. Il gioco, se c’è, è di pochi micrometri.'],
 ['h', 'Perché incerto e non con interferenza'],
 ['p', 'Con n6 quasi tutte le coppie hanno una piccola interferenza: il perno si centra e resta al suo posto, ma si può ancora smontare con qualche colpo leggero. Con s6 sarebbe bloccato per sempre. E se deve trasmettere una coppia, a n6 si aggiunge una <b>linguetta</b>: l’interferenza da sola non è garantita.'],
 ['idea', 'Il foro resta uguale, l’albero decide.'],
 ['err', 'Sommare IT dalla parte sbagliata. Per le lettere da a a g ci si allontana dallo zero <b>scendendo</b>, per quelle da k in poi <b>salendo</b>.'],
 ['ricorda', ['H: EI = 0.', 'a–g: la tabella dà es, poi scendi di IT.', 'k–zc: la tabella dà ei, poi sali di IT.', 'Il controllo: somma delle due tolleranze.', 'Incerto: centra, ma non trascina da solo.']],
 ['prova', [['Nel lato n6, quale coppia di pezzi dà il gioco massimo?', 'Il foro più grande con l’albero più piccolo.'], ['Con ⌀25 H7/h6, quanto vale il gioco minimo?', 'Zero: EI = 0 ed es = 0.'], ['Su ⌀25 g6 il pezzo misura 24,985. È buono?', 'Sì: i limiti sono 24,980 e 24,993 mm.']]]
] },
'e10-2': { domanda: 'Hai solo due numeri misurati sul disegno: come risali alla sigla?', pezzi: [
 ['p', 'È come riconoscere una taglia dal vestito senza etichetta. La sigla ISO dice due cose, dove sta la zona e quanto è alta. Dai due scostamenti si leggono tutte e due, senza provare a caso.'],
 ['fig', figInverso(), 'Albero ⌀50 con scostamenti −25 e −50 µm.'],
 ['ul', ['<b>Quanto è alta</b>: la differenza fra i due scostamenti è IT. Ti dà il <b>numero</b>.', '<b>Dove sta</b>: il bordo più vicino allo zero è lo scostamento fondamentale. Ti dà la <b>lettera</b>.', '<b>Foro o albero</b>: maiuscola o minuscola. Lo decide il pezzo, non i numeri.']],
 ['h', 'Il grado si può trovare anche senza tabella'],
 ['p', 'L’unità di tolleranza i dice quanto è «largo» un diametro. Dividi la tolleranza per i e guardi a quale multiplo somiglia: 10 è IT6, 16 è IT7, 25 è IT8, 40 è IT9.'],
 ['f', 'i = 0,45 · ∛D + 0,001 · D', [['i', 'in µm'], ['D', 'media geometrica degli estremi della fascia, in mm']]],
 ['es', 'un albero ⌀50 (costruito)', 'Scostamenti −0,025 e −0,050 mm. Fascia da 30 a 50 mm.', [
  ['−25 − (−50) = 25', 'tolleranza, in µm'],
  ['√(30 · 50) = 38,7', 'D della fascia, in mm'],
  ['0,45 · 3,383 + 0,001 · 38,7 = 1,561', 'i, in µm, con ∛38,7 = 3,383'],
  ['25/1,561 = 16', 'quindi IT7']],
  'Il bordo vicino allo zero è es = −25: in tabella, per 50 mm, è la lettera f. La classe è f7.'],
 ['p', 'Attento agli arrotondamenti: il rapporto quasi mai viene un numero tondo, e nemmeno i valori scritti sul disegno sono sempre quelli esatti della norma. Prendi la classe <b>più vicina</b> e scrivi che è un’approssimazione.'],
 ['h', 'Il problema al contrario: dai giochi alle classi'],
 ['p', 'Qui ti danno il gioco minimo e il massimo. Nel foro base il gioco minimo è tutto dell’albero: EI = 0, quindi es è il gioco minimo con il segno meno. Quello che resta è lo spazio per le due tolleranze.'],
 ['es', 'gioco fra 25 e 90 µm su ⌀45 (costruito)', 'Sistema foro base, foro di un grado più largo dell’albero.', [
  ['0 − 25 = −25', 'es dell’albero, in µm: lettera f'],
  ['90 − 25 = 65', 'spazio per le due tolleranze'],
  ['39 + 25 = 64', 'IT8 per il foro più IT7 per l’albero: ci stanno'],
  ['39 − (−50) = 89', 'gioco massimo vero, sotto 90']],
  'H8/f7. Con H8/f8 la somma sarebbe 78: troppo.'],
 ['idea', 'Ampiezza uguale numero, bordo vicino uguale lettera.'],
 ['err', 'Usare lo scostamento lontano dallo zero per cercare la lettera. Quello dipende anche dal grado, in tabella non c’è.'],
 ['ricorda', ['Differenza: il grado.', 'Bordo vicino allo zero: la lettera.', 'Prima la fascia del diametro, poi la tabella.', 'H e h non hanno bisogno della tabella.', 'Dai giochi: es = −G_min nel foro base.']],
 ['prova', [['Un foro ⌀50 ha scostamenti +25 e 0 µm. Che classe è?', 'H7: bordo a zero, ampiezza 25, cioè IT7.'], ['Un albero ⌀50 ha +18 e +2 µm. Quale dei due cerchi in tabella?', '+2, il più vicino allo zero. È k; con IT6 = 16 la classe è k6.'], ['Lo spazio per le tolleranze è 40 µm su ⌀45. H7/f7 ci sta?', 'No: 25 + 25 = 50. Serve H7/f6: 25 + 16 = 41, quasi; oppure H6/f6: 32.']]]
] },
'e10-3': { domanda: 'Se il perno lo compri già fatto, che cosa ti resta da scegliere?', pezzi: [
 ['p', 'Un perno con testa è un pezzo unificato: esce dalla scatola con il gambo in <b>h11</b>, e nessuno lo rettifica apposta per te. Come con una vite, prendi quello che c’è e fai il foro di conseguenza.'],
 ['p', 'Se l’albero è fisso, tutto il gioco deve venire dal <b>foro</b>. È un caso di <b>albero base</b>: h fermo a zero, e la lettera maiuscola che si sposta.'],
 ['fig', figLeva(), 'Lo stesso perno ⌀20 h11 in due fori diversi. Valori in µm.'],
 ['h', 'Scegliere la lettera'],
 ['ul', ['<b>H11</b>: gioco minimo zero. Se capita il perno più grosso nel foro più piccolo, si toccano.', '<b>D11</b>: un po’ di gioco c’è sempre. Va bene per una leva che gira a mano.', '<b>C11</b> e più lontano: gioco grande, per pezzi grezzi, sporchi o verniciati.']],
 ['p', 'Il grado segue il perno. Accanto a un albero di grado 11 non serve un foro di grado 7: spendi di più e il gioco resta comunque molto variabile, per colpa del perno.'],
 ['es', 'leva ⌀20 D11/h11 (costruito)', 'IT11 = 130, EI di D = +65 µm. Il perno ha es = 0.', [
  ['65 + 130 = 195', 'ES del foro'],
  ['0 − 130 = −130', 'ei del perno'],
  ['195 − (−130) = 325', 'gioco massimo'],
  ['65 − 0 = 65', 'gioco minimo'],
  ['325 − 65 = 260', 'e 130 + 130 = 260: torna']],
  'Fra 0,065 e 0,325 mm: per una leva senza esigenze di precisione va bene. Per un meccanismo preciso no.'],
 ['h', 'Come si scrive sul disegno'],
 ['p', 'Il perno non si quota: si designa in distinta con la sua norma. La tolleranza va sul foro della leva. Nel complessivo, se serve, si scrivono tutte e due le classi.'],
 ['idea', 'Pezzo comprato fermo, pezzo fatto da te che si adatta.'],
 ['err', 'Mettere H per abitudine. Qui H/h dà gioco minimo zero, e una leva che dovrebbe girare può restare dura.'],
 ['ricorda', ['Perno unificato: gambo h11.', 'Albero base: h fisso, si sceglie il foro.', 'Il gioco minimo è l’EI del foro.', 'Grado del foro vicino a quello del perno.', 'La tolleranza si scrive sul particolare che fai tu.']],
 ['prova', [['Perno ⌀20 h11: quali sono i suoi limiti?', '19,870 e 20,000 mm.'], ['Perché nell’albero base il gioco minimo è uguale a EI?', 'Perché G_min = EI − es, ed es è zero.'], ['Passi da D11 a D9 nel foro. Cambia il gioco minimo?', 'No, dipende dalla lettera. Cala solo il massimo.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
