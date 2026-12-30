/* Teoria del Blocco 6 di Disegno, parte 2 · sezioni parziali, ribaltate, successive, eccezioni, tratteggio. Fonte: slide 5 (DTI_MEC_5), p. 86-117.
   Le figure sono calcolate dalle misure. Gli esempi "(costruito)" non vengono dalle slide. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGDIS) return;
var T = g.TEORIA, D = g.PAGDIS, s = T.scritta, C = T.C, K = D.COL, R = Math.PI / 180;
var TR = { g: ['', 2.6], f: ['', 1.2], t: ['6 3', 1.2], a: ['13 3 2 3', 1.2], A: ['', 3.4] };
function n1(v) { return +v.toFixed(1); }
function ln(x1, y1, x2, y2, k, c) { return '<line x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '" stroke="' + (c || (k === 'g' ? K[2] : C.tx)) + '" stroke-width="' + TR[k][1] + '"' + (TR[k][0] ? ' stroke-dasharray="' + TR[k][0] + '"' : '') + '/>'; }
function ce(x, y, r, k, c) { return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(r) + '" fill="none" stroke="' + (c || (k === 'g' ? K[2] : C.tx)) + '" stroke-width="' + TR[k][1] + '"' + (TR[k][0] ? ' stroke-dasharray="' + TR[k][0] + '"' : '') + '/>'; }
function ret(x, y, w, h, k, c) { return ln(x, y, x + w, y, k, c) + ln(x + w, y, x + w, y + h, k, c) + ln(x + w, y + h, x, y + h, k, c) + ln(x, y + h, x, y, k, c); }
/* tratteggio a 45 gradi di un poligono (anche concavo): incroci di ogni retta x + y = c con i lati */
function hat(P, passo, segno) {
 var k = segno || 1, v = P.map(function (p) { return p[0] + k * p[1]; }), a = Math.min.apply(0, v), b = Math.max.apply(0, v), o = '', c, d = (passo || 8) * Math.SQRT2;
 for (c = Math.ceil(a / d) * d + 0.37; c < b; c += d) {
  var X = [];
  P.forEach(function (p, i) { var q = P[(i + 1) % P.length], u = v[i] - c, w = v[(i + 1) % P.length] - c; if ((u < 0) !== (w < 0)) { var t = u / (u - w); X.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } });
  X.sort(function (m, n) { return m[0] - n[0]; });
  for (var i = 0; i + 1 < X.length; i += 2) o += ln(X[i][0], X[i][1], X[i + 1][0], X[i + 1][1], 'f', C.s);
 }
 return o;
}
function pol(P) { return P.map(function (p, i) { var q = P[(i + 1) % P.length]; return ln(p[0], p[1], q[0], q[1], 'g'); }).join(''); }
function zona(P, passo, segno) { return hat(P, passo, segno) + pol(P); }
function rr(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
/* tratto grosso con freccia e lettera: estremo di una traccia */
function capo(x, y, dx, dy, fx, fy, L, lx, ly) { return ln(x, y, x + dx, y + dy, 'A') + T.freccia(x, y, x + fx, y + fy, C.tx) + s(lx, ly, L, { a: 'middle', b: 1 }); }

/* disco con una spianatura o una cava: contorno campionato */
function disco(cx, cy, r, tipo) {
 var P = [], i, b, a0;
 if (tipo === 'cava') { b = r * 0.3; a0 = Math.asin(b / r) / R; for (i = 0; i <= 60; i++) { var t = (90 - a0 - i * (360 - 2 * a0) / 60) * R; P.push([cx + r * Math.cos(t), cy - r * Math.sin(t)]); } P.push([cx - b, cy - r * 0.45], [cx + b, cy - r * 0.45]); }
 else if (tipo === 'piano') { a0 = Math.acos(0.7) / R; for (i = 0; i <= 60; i++) { var u = (90 - a0 - i * (360 - 2 * a0) / 60) * R; P.push([cx + r * Math.cos(u), cy - r * Math.sin(u)]); } }
 else for (i = 0; i < 60; i++) P.push([cx + r * Math.cos(i * 6 * R), cy - r * Math.sin(i * 6 * R)]);
 return P;
}
function onda(P) { return P.map(function (p, i) { return i ? ln(P[i - 1][0], P[i - 1][1], p[0], p[1], 'f') : ''; }).join(''); }
function figParziale() {
 var x = 20, y = 40, W = 290, H = 84, a = 206, f = y + 26, k = y + 58, L = [], i;
 for (i = 0; i <= 14; i++) L.push([a - 18 + 5 * Math.sin(i * 1.3), y + i * H / 14]);
 var Q = L.slice().concat([[x + W, y + H], [x + W, k], [a, k], [a, f], [x + W, f], [x + W, y]]);
 return T.svg(330, 172, 'Albero pieno con un foro cieco all’estremità: tratteggiata solo la zona attorno al foro, limitata da una linea fine irregolare.', hat(Q) + onda(L) + ret(x, y, W, H, 'g') + ln(a, f, x + W, f, 'g') + ln(a, k, x + W, k, 'g') + ln(a, f, a, k, 'g') + ln(8, y + 42, 322, y + 42, 'a') + s(100, 28, 'in vista', { a: 'middle', c: C.mu }) + s(256, 28, 'in sezione', { a: 'middle', c: C.mu }) + s(165, 158, 'linea fine irregolare: 01.1', { a: 'middle' }));
}
function figLuogo() {
 var br = function (x) { return ln(x, 50, x + 150, 58, 'g') + ln(x, 110, x + 150, 102, 'g'); };
 return [T.svg(190, 176, 'Braccio con la sezione ribaltata in luogo: un rettangolo disegnato sopra il braccio in linea fine.', br(20) + hat(rr(82, 53.7, 24, 52.6), 7) + ret(82, 53.7, 24, 52.6, 'f') + ln(94, 40, 94, 120, 'a') + ln(10, 80, 180, 80, 'a') + s(95, 168, 'in luogo', { a: 'middle', b: 1 })),
  T.svg(190, 176, 'Lo stesso braccio con la sezione in vicinanza: il rettangolo sta fuori, in linea grossa, collegato da una mista fine.', ln(20, 14, 170, 22, 'g') + ln(20, 74, 170, 66, 'g') + ln(10, 44, 180, 44, 'a') + ln(94, 6, 94, 150, 'a') + zona(rr(82, 90, 24, 52.6), 7) + s(95, 168, 'in vicinanza', { a: 'middle', b: 1 }))];
}
function figSuccessive() {
 var y = 60, o = ln(14, y - 24, 110, y - 24, 'g') + ln(14, y + 24, 110, y + 24, 'g') + ln(14, y - 24, 14, y + 24, 'g') + ln(110, y - 34, 110, y + 34, 'g') + ln(110, y - 34, 216, y - 34, 'g') + ln(110, y + 34, 216, y + 34, 'g') + ln(216, y - 34, 216, y + 34, 'g') + ln(216, y - 24, 316, y - 24, 'g') + ln(216, y + 24, 316, y + 24, 'g') + ln(316, y - 24, 316, y + 24, 'g') + ln(6, y, 324, y, 'a');
 o += ret(38, y - 7, 50, 14, 'g') + ln(240, y - 17, 292, y - 17, 'g') + ln(240, y - 24, 240, y - 17, 'g') + ln(292, y - 24, 292, y - 17, 'g');
 [[62, 24, 'cava'], [163, 34, ''], [266, 24, 'piano']].forEach(function (v) {
  o += ln(v[0], y - 50, v[0], y - 38, 'A') + ln(v[0], y + 38, v[0], y + 50, 'A') + T.freccia(v[0], y - 50, v[0] + 20, y - 50, C.tx) + T.freccia(v[0], y + 50, v[0] + 20, y + 50, C.tx);
  var P = disco(v[0], 160, v[1], v[2]); if (v[2] === 'cava') P = P.map(function (p) { return [v[0] - (p[1] - 160), 160 + (p[0] - v[0])]; });
  o += zona(P, 7) + ln(v[0] - v[1] - 8, 160, v[0] + v[1] + 8, 160, 'a') + ln(v[0], 160 - v[1] - 8, v[0], 160 + v[1] + 8, 'a');
 });
 return T.svg(330, 226, 'Albero con una cava, un tratto intero e una spianatura. Sotto ogni piano la sua sezione: disco con intaglio, disco pieno, disco con un lato piatto.', o + s(62, 218, 'cava', { a: 'middle' }) + s(163, 218, 'pieno', { a: 'middle' }) + s(266, 218, 'spianatura', { a: 'middle' }));
}
function figNervatura() {
 var f = function (ok) {
  var x = 95, y = 24, o = ''; [1, -1].forEach(function (k) {
   var X = function (v) { return x + k * v; }, M = [[X(9), y], [X(24), y], [X(24), y + 92], [X(78), y + 92], [X(78), y + 112], [X(9), y + 112]], N = [[X(24), y + 24], [X(72), y + 92], [X(24), y + 92]];
   o += ok ? zona(M, 7) + ln(X(24), y + 24, X(72), y + 92, 'g') : hat([[X(9), y], [X(24), y], [X(24), y + 24], [X(72), y + 92], [X(78), y + 92], [X(78), y + 112], [X(9), y + 112]], 7) + pol(M).replace(/^$/, '') + ln(X(24), y + 24, X(72), y + 92, 'g');
  });
  return o + ln(x - 9, y, x + 9, y, 'g') + ln(x - 9, y + 112, x + 9, y + 112, 'g') + ln(x, y - 10, x, y + 122, 'a');
 };
 return [T.svg(190, 182, 'Mozzo con due nervature lasciate bianche: corretto.', f(1) + s(95, 172, 'corretto', { a: 'middle', b: 1, c: C.ok })), T.svg(190, 182, 'Lo stesso mozzo con le nervature tratteggiate: sembra un cono pieno, sbagliato.', f(0) + s(95, 172, 'sbagliato', { a: 'middle', b: 1, c: C.rv }))];
}
function figTratteggi() {
 var a = [[30, 30], [84, 30], [84, 66], [58, 66], [58, 128], [30, 128]], b = [[84, 30], [134, 30], [134, 128], [58, 128], [58, 66], [84, 66]], c = Math.SQRT1_2, q = function (u, v) { return [246 + (u - v) * c, 26 + (u + v) * c]; };
 var Q = [q(0, 0), q(84, 0), q(84, 58), q(0, 58)], o = '', i; for (i = 1; i < 9; i++) { var h = 26 + i * 11, X = []; Q.forEach(function (p, j) { var r = Q[(j + 1) % 4], u = p[1] - h, w = r[1] - h; if ((u < 0) !== (w < 0)) X.push(p[0] + u / (u - w) * (r[0] - p[0])); }); if (X.length === 2) o += ln(X[0], h, X[1], h, 'f', C.s); }
 return T.svg(330, 176, 'A sinistra due pezzi a contatto con tratteggi di verso opposto. A destra un pezzo con i contorni a 45 gradi, riempito con linee orizzontali.', zona(a, 8, 1) + zona(b, 8, -1) + o + pol(Q) + s(82, 160, 'due pezzi', { a: 'middle', b: 1 }) + s(250, 160, 'contorni a 45°', { a: 'middle', b: 1 }));
}

SITO.teoria('disegno', 'b6', D.V({
'd5-13': { domanda: 'E se ti serve vedere solo un pezzetto?', pezzi: [
 ['p', 'Per controllare se un’anguria è matura il fruttivendolo non la apre in due: fa un <b>tassello</b>. La sezione parziale è questo. Rompi il pezzo, con la fantasia, solo dove c’è qualcosa da vedere, e lasci in vista tutto il resto.'],
 ['fig', figParziale(), 'Un albero pieno con un foro in testa. Il tratteggio copre solo la zona aperta.'],
 ['h', 'Il bordo della rottura'],
 ['p', 'La zona aperta è limitata da una linea <b>continua fine irregolare</b>, tracciata a mano. È irregolare apposta: nessuna lavorazione lascia un bordo così, quindi non si confonde con uno spigolo. Per lo stesso motivo è fine e non grossa.'],
 ['ul', ['Non deve <b>coincidere</b> con uno spigolo, con un asse o con il contorno: sparirebbe.', 'Non deve <b>uscire</b> dal pezzo: si ferma sul contorno.', 'Il piano <b>non si indica</b> con traccia e lettere, perché è evidente: passa per l’asse del dettaglio.']],
 ['p', 'La terza ha una condizione dentro: che sia davvero evidente. Le slide a p. 89 mostrano una piastra piena di fori in cui non si capisce quale piano sia stato usato. Lì la parziale è sbagliata, serve una sezione con la traccia.'],
 ['h', 'Dove serve davvero'],
 ['p', 'Il caso tipico è l’<b>albero</b>. Fra poco vedrai che gli alberi pieni non si sezionano per il lungo. Ma un albero può avere un foro da centro in testa, o una cava per linguetta. La parziale mostra quei due dettagli e lascia il resto intero.'],
 ['p', 'Il secondo caso è il pezzo <b>non simmetrico</b>, dove la semisezione è vietata.'],
 ['es', 'quanto aprire (costruito)', 'Albero ⌀42 mm lungo 145. In testa un foro cieco ⌀16 profondo 52 mm, coassiale.', [
  ['(42 − 16)/2 = 13', 'spessore di materiale sopra e sotto il foro'],
  ['52 + 9 = 61', 'zona da aprire: il foro più un margine di 9 mm, a scelta'],
  ['145 − 61 = 84', 'lunghezza che resta in vista'],
  ['61 · 42 − 52 · 16 = 1730', 'area tratteggiata, circa, in mm²: il bordo è irregolare']],
  'Si aprono circa 61 mm su 145. Il fondo del foro resta dentro la zona, circondato dal tratteggio.'],
 ['p', 'Il margine serve. Se la rottura si fermasse a 52 mm, il bordo irregolare cadrebbe sul fondo del foro: chi legge non saprebbe se il foro finisce lì o continua sotto la parte in vista.'],
 ['h', 'Parziale o semisezione'],
 ['tab', ['Domanda', 'Semisezione', 'Parziale'], [['serve la simmetria?', 'sì', 'no'], ['limite', 'asse, mista fine', 'irregolare, fine'], ['si indica il piano?', 'se c’è un’altra vista', 'no'], ['quanto si vede dentro', 'metà pezzo', 'solo la zona scelta']]],
 ['p', 'Su un pezzo simmetrico a volte vanno bene entrambe. Decide lo <b>spigolo sull’asse</b>: se c’è, la semisezione non si può fare e la parziale sì, spostando il bordo un po’ di lato.'],
 ['h', 'Parziali dentro altre sezioni'],
 ['p', 'Una sezione già fatta può contenerne un’altra. Hai tagliato una leva per il lungo, e un foro trasversale resta fuori dal piano: puoi aprire una rottura locale anche lì, purché non nascano ambiguità. Le slide lo mostrano a p. 94 e 95.'],
 ['idea', 'Se una vista ha una sola zona con linee a tratti, quella zona è la candidata. Aprila e le linee a tratti diventano grosse.'],
 ['err', 'Far passare la linea irregolare esattamente su uno spigolo, per «ordine». Il disegno sembra più pulito e dice una cosa falsa: che lì il pezzo ha un bordo strano.'],
 ['ricorda', ['Rottura locale: apri solo dove serve.', 'Bordo irregolare in continua fine.', 'Mai su spigoli, assi o contorni.', 'Nessuna traccia, se il piano è evidente.', 'Buona per alberi e pezzi non simmetrici.']],
 ['prova', [['La linea di rottura può attraversare uno spigolo?', 'Sì, attraversarlo va bene. Non può seguirlo.'], ['Nella parte in vista si mettono a tratti i fori non aperti?', 'Solo se servono a definire il pezzo e non sono già quotati altrove.'], ['Due rotture sullo stesso albero hanno lo stesso tratteggio?', 'Sì: è lo stesso pezzo, quindi stesso verso e stesso passo.']]]
] },

'd5-14': { domanda: 'Come mostri che un braccio è ovale?', pezzi: [
 ['p', 'Un manico di martello. Di fianco vedi che è lungo e si allarga, ma non sai se è tondo, ovale o squadrato. Ti basterebbe una <b>fetta</b>, come quella del salame, da appoggiare accanto. È esattamente quello che si fa.'],
 ['h', 'La fetta ribaltata'],
 ['p', 'Tagli il braccio di traverso. La fetta la vedresti di costa, una linea. Allora la giri di 90° attorno al suo asse, finché non è piatta sul foglio. Mostra <b>solo</b> quello che il piano tocca: niente di ciò che sta dietro.'],
 ['fig', figLuogo(), 'La stessa fetta in due posti: sul pezzo in linea fine, fuori dal pezzo in linea grossa.'],
 ['tab', ['', 'In luogo', 'In vicinanza'], [['posto', 'sopra la vista, dov’è il taglio', 'fuori, lì accanto'], ['contorno', 'continua fine', 'continua grossa'], ['collegamento', 'nessuno', 'mista fine 04.1'], ['condizione', 'un asse di simmetria', 'nessuna in particolare']]],
 ['p', 'Il contorno cambia per un motivo pratico. In luogo la fetta è <b>sopra</b> altre linee: se fosse grossa sembrerebbe un particolare del pezzo. Fuori è sola, e diventa un disegno normale.'],
 ['p', 'Anche la simmetria ha una ragione. Quando ribalti puoi girare da una parte o dall’altra. Se la fetta è simmetrica viene uguale; se non lo è, chi legge non sa da quale lato l’hai girata. Le slide fanno un’eccezione per i <b>profilati</b>, come i ferri a L: lì la forma è nota.'],
 ['h', 'Una fetta dopo l’altra'],
 ['p', 'Un albero cambia lungo la strada: prima una cava, poi un tratto intero, poi una spianatura. Una fetta sola non basta, se ne fanno diverse.'],
 ['fig', figSuccessive(), 'Tre sezioni successive, ciascuna sotto il proprio piano. Servono le frecce, le lettere no.'],
 ['p', 'La regola delle lettere segue il buon senso. Se la fetta sta <b>sotto il suo piano</b>, si capisce a quale appartiene: bastano le frecce. Se le metti in fila altrove, servono frecce <b>e</b> lettere. Se in più le hai ruotate per raddrizzarle, scrivi anche l’arco e l’angolo, come per le viste.'],
 ['es', 'due fette dello stesso albero (costruito)', 'Albero ⌀38 mm. In un punto ha una cava larga 10 e profonda 5 mm; in un altro una faccia piana a 14 mm dall’asse.', [
  ['38/2 = 19', 'raggio'],
  ['19 − 5 = 14', 'distanza dall’asse al fondo della cava, misurando la profondità dal punto più alto'],
  ['√(19² − 5²) = 18,3', 'altezza a cui la cava, larga 10, taglia il cerchio'],
  ['2 · √(19² − 14²) = 25,7', 'larghezza della faccia piana']],
  'Il fondo della cava e la faccia piana sono alla stessa distanza dall’asse, 14 mm. Le due fette però si distinguono subito: una ha un intaglio largo 10, l’altra un lato piatto largo 25,7.'],
 ['p', 'Di fianco i due dettagli sarebbero facili da confondere: due rettangoli. È il motivo per cui queste sezioni esistono.'],
 ['h', 'Le frecce contano'],
 ['p', 'Con una cava verso chi guarda di fronte, da un lato la fetta mostra l’intaglio a destra, dall’altro a sinistra. Le frecce dicono quale delle due. In un pezzo di rotazione perfetto sarebbe indifferente, ma allora la fetta non servirebbe.'],
 ['h', 'Solo la fetta'],
 ['p', 'Dietro al piano, nell’albero, ci sono gli altri gradini. In una sezione normale andrebbero disegnati come cerchi più grandi. Qui <b>no</b>. Le slide lo fanno notare a p. 103: le parti in vista, non sezionate, non si rappresentano. È la differenza fra sezione e taglio, usata sul serio.'],
 ['idea', 'Per ogni tratto di albero chiediti: ⌀ e lunghezza bastano? Se sì, niente fetta. Se c’è una cava, un foro di traverso o una faccia, una fetta lì.'],
 ['err', 'Fare in linea grossa una sezione in luogo. Si legge come un foro o un rilievo sul braccio.'],
 ['ricorda', ['In luogo: fine, sul pezzo, simmetrica.', 'In vicinanza: grossa, fuori, collegata.', 'Solo ciò che il piano tocca.', 'Allineate: frecce. Spostate: frecce e lettere.', 'Ruotate: aggiungi arco e angolo.']],
 ['prova', [['Un braccio a doppio T: sezione in luogo possibile?', 'Sì, ha due assi di simmetria.'], ['La fetta di un tubo: che cosa disegni?', 'Due cerchi concentrici, con la corona fra i due tratteggiata.'], ['Perché una sezione in vicinanza non richiede simmetria?', 'È staccata e la si può orientare con le frecce, quindi il verso si può dichiarare.']]]
] },

'd5-15': { domanda: 'Perché la vite resta bianca?', pezzi: [
 ['p', 'Un piano attraversa due piastre unite da una vite, passando per il suo asse. Le piastre si tratteggiano. La vite <b>no</b>: si disegna intera, come se il coltello l’avesse saltata. Sembra un errore, e invece è una regola.'],
 ['p', 'Il motivo è semplice. Una vite tagliata per il lungo è un rettangolo tratteggiato: dentro non c’è niente da scoprire. Lasciata intera la <b>riconosci</b> in un colpo d’occhio, con la testa e il filetto. Tagliare serve a vedere di più; qui farebbe vedere di meno.'],
 ['h', 'Chi resta intero'],
 ['tab', ['Famiglia', 'Pezzi'], [['collegamenti', 'viti, bulloni, dadi, rosette, chiodi, perni, spine, chiavette, linguette'], ['pezzi pieni e lunghi', 'alberi, aste'], ['parti sottili di un pezzo', 'nervature, razze, denti di ruote'], ['cuscinetti', 'sfere e rulli']]],
 ['p', 'Vale quando il taglio è <b>longitudinale</b>, cioè per il lungo. Di traverso si taglia tutto. Un albero tagliato di traverso è un disco tratteggiato, come nelle sezioni successive.'],
 ['h', 'Le nervature'],
 ['p', 'La nervatura è il caso più insidioso, perché non è un pezzo a parte: è attaccata al mozzo, dello stesso materiale. Il piano la attraversa davvero. Eppure resta bianca.'],
 ['fig', figNervatura(), 'Lo stesso mozzo. Con le nervature tratteggiate sembra un cono pieno.'],
 ['p', 'Una nervatura è una <b>lamina</b> sottile messa per irrigidire. Se la riempi, chi legge vede un cono massiccio, molto più pesante. Lasciandola bianca, con il contorno in grossa, si capisce che è una parete. La riga verticale del mozzo prosegue fino alla base, come se la nervatura non ci fosse.'],
 ['es', 'quanto inganna il tratteggio (costruito)', 'Mozzo con due nervature triangolari, base 48 mm, altezza 68 mm, spesse 8 mm. Raggio del mozzo 24 mm.', [
  ['48 · 68/2 = 1632', 'area di una nervatura nel piano, in mm²'],
  ['1632 · 8 = 13056', 'volume vero di una nervatura, in mm³'],
  ['2 · 13056 = 26112', 'volume delle due'],
  ['2π · (24 + 48/3) · 1632 = 410166', 'volume se il triangolo girasse tutto intorno al mozzo'],
  ['410166/26112 = 15,7', 'quante volte in più']],
  'Il disegno sbagliato racconta un pezzo con quasi 16 volte il materiale vero in quella zona.'],
 ['p', 'Il quarto conto usa una regola di Analisi: il volume di un solido di rotazione è l’area per la strada percorsa dal suo baricentro. Il baricentro del triangolo sta a un terzo della base dal mozzo.'],
 ['h', 'Ruote e razze'],
 ['p', 'Una ruota con le razze ha lo stesso problema: riempite, la ruota sembrerebbe un disco pieno. Restano bianche. E se le razze sono in numero dispari e una non cade sul piano, la si <b>ruota</b> fino a portarcela, come i fori delle flange. I denti di una ruota dentata seguono la stessa regola: interi.'],
 ['h', 'Alberi cavi'],
 ['p', 'La regola parla di alberi <b>pieni</b>. Se l’albero è cavo per tutta la lunghezza, dentro c’è qualcosa da vedere e si seziona: è un tubo. Se è pieno con un foro in testa, si usa una sezione parziale. Le slide mettono i casi uno accanto all’altro a p. 117.'],
 ['p', 'Per i cuscinetti si tagliano gli anelli, che sono tratteggiati, e si lascia intera la sfera in mezzo.'],
 ['idea', 'Fatti due domande. Il piano lo attraversa per il lungo? È pieno, o è una lamina? Se la risposta è sì a tutte e due, resta bianco.'],
 ['err', 'Lasciare bianca una vite anche quando il piano la taglia di traverso. Lì si vede un cerchio e si tratteggia.'],
 ['ricorda', ['Per il lungo restano interi viti, alberi, perni, linguette.', 'Interi anche nervature, razze, denti, sfere.', 'Di traverso si taglia tutto.', 'Albero con foro: sezione parziale.', 'Albero cavo per intero: si seziona.']],
 ['prova', [['Una boccola infilata su un perno, taglio per l’asse: che cosa è bianco?', 'Solo il perno. La boccola è cava e si tratteggia.'], ['Il piano taglia una nervatura perpendicolarmente alla sua faccia larga. Si tratteggia?', 'Sì: è di traverso, e il taglio ne mostra lo spessore.'], ['Una linguetta nella sezione trasversale dell’albero?', 'Si tratteggia, con verso o passo diverso da quello dell’albero e del mozzo.']]]
] },

'd5-16': { domanda: 'A che serve riempire di righine?', pezzi: [
 ['p', 'Con la sezione fatta resta un problema: su un foglio bianco un pieno e un vuoto sono uguali, tutti e due bianchi. Il <b>tratteggio</b> dice qui il coltello ha trovato materiale. Dove non c’è, il coltello è passato nell’aria oppure la superficie sta dietro.'],
 ['h', 'La regola di base'],
 ['p', 'Righe in continua <b>fine</b>, inclinate di <b>45°</b>, tutte alla stessa distanza, fra <b>1,5 e 4 mm</b>. Più la zona è grande, più il passo è largo. Con la squadra a 45° si fanno in un minuto; a occhio si vede subito che non sono parallele.'],
 ['p', 'Fine, non grossa: il protagonista è il contorno, il riempimento resta sullo sfondo.'],
 ['h', 'Stesso pezzo, stesse righe'],
 ['p', 'È la parte che comunica di più. Un pezzo cavo tagliato dà due zone separate. Come fa chi legge a sapere che sono lo stesso oggetto? Dal tratteggio: <b>stesso verso e stesso passo</b>. Due pezzi diversi che si toccano hanno invece verso opposto, oppure passo diverso.'],
 ['fig', figTratteggi(), 'Verso opposto per due pezzi a contatto. Se i contorni sono a 45° si cambia inclinazione.'],
 ['p', 'Con tre pezzi a contatto i versi sono solo due: il terzo prende lo stesso verso di uno, con un <b>passo diverso</b>. Così un complessivo si legge come una carta geografica, dove ogni stato ha il suo colore.'],
 ['p', 'C’è un caso particolare nelle slide, a p. 114: componenti considerati un <b>gruppo unico</b> si tratteggiano nello stesso modo, come se fossero un pezzo solo.'],
 ['h', 'Quando 45° non va'],
 ['p', 'Se un contorno è già a 45°, le righe gli sarebbero parallele: sembrerebbero altri spigoli. Si cambia inclinazione, fra 30° e 60°. Se tutti i contorni sono a 45° si possono usare righe <b>orizzontali o verticali</b>.'],
 ['p', 'La regola generale è una: le righe non devono essere parallele ai contorni principali, né perpendicolari a tutti.'],
 ['es', 'quante righe servono (costruito)', 'Zona quadrata di lato 36 mm, righe a 45° con passo 3 mm. La stessa zona con passo 1,5 mm.', [
  ['36 · √2 = 50,9', 'larghezza della zona misurata perpendicolarmente alle righe: è la diagonale'],
  ['50,9/3 = 17', 'righe, circa, con passo 3 mm'],
  ['50,9/1,5 = 33,9', 'con passo 1,5 mm: il doppio'],
  ['3 · √2 = 4,2', 'distanza da segnare sul bordo orizzontale per avere un passo di 3 mm']],
  'Con passo 3 mm bastano circa 17 righe. Sul bordo si segnano punti ogni 4,2 mm, non ogni 3.'],
 ['p', 'L’ultimo conto è quello utile. Il passo si misura <b>perpendicolarmente</b> alle righe. Se segni 3 mm sul bordo ottieni 3/√2 = 2,1 mm fra una riga e l’altra: più fitto di quanto volevi.'],
 ['h', 'Zone grandi, sottili, scritte'],
 ['tab', ['Caso', 'Che cosa si fa'], [['zona molto estesa', 'righe solo lungo il bordo'], ['zona sottilissima: lamiere, guarnizioni, profilati', 'tutta annerita'], ['pezzi anneriti a contatto', 'si lascia un filo bianco fra i due'], ['quota o scritta dentro la zona', 'le righe si interrompono attorno']]],
 ['p', 'L’ultima vale per qualunque cosa debba essere letta. Meglio però mettere le quote <b>fuori</b> dalla zona tratteggiata, quando si può.'],
 ['h', 'Il materiale'],
 ['p', 'Esistono motivi diversi per metalli, legno, vetro, liquidi, terreno: le slide ne mostrano una tavola a p. 115. Nel disegno meccanico si usa quasi sempre quello <b>generico</b>, le righe a 45°, e il materiale si scrive nel cartiglio. Un motivo di fantasia direbbe «metallo», ma non quale: sulla scritta c’è la sigla precisa.'],
 ['idea', 'Tratteggia per ultimo e un pezzo alla volta: tutte le zone del primo, poi tutte quelle del secondo. Così non cambi verso a metà.'],
 ['err', 'Cambiare verso fra le due metà della stessa boccola, «per simmetria». Chi legge vede due pezzi diversi.'],
 ['ricorda', ['Fine, 45°, passo da 1,5 a 4 mm.', 'Stesso pezzo: stesso verso e passo.', 'Pezzi a contatto: verso o passo diverso.', 'Mai parallelo ai contorni.', 'Estese: solo il bordo. Sottili: annerite.']],
 ['prova', [['Il tratteggio attraversa una linea grossa?', 'No, si ferma sul contorno. Se deve attraversarlo, quella linea o la zona è sbagliata.'], ['Lo stesso pezzo appare in due sezioni, A–A e B–B. Che tratteggio usi?', 'Lo stesso in entrambe.'], ['Una filettatura in sezione: fin dove arrivano le righe?', 'Fino alla linea grossa. Lo ritrovi con le filettature.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
