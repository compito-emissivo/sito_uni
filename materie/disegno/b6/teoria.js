/* Teoria del Blocco 6 di Disegno, parte 1 · piano di sezione, esecuzione, piani paralleli e concorrenti, semisezioni. Fonte: slide 5 (DTI_MEC_5), p. 67-93.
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

/* blocco 120 x 60 (in unita' di figura), alto 60, foro cieco largo 40 e profondo 38 */
function figTraccia() {
 var x = 96, y = 28, y2 = 134;
 return T.svg(330, 236, 'Blocco con un foro cieco. Sotto, la vista dall’alto con la traccia A–A e le frecce verso l’alto; sopra, la sezione A–A tratteggiata sul solo materiale.',
  zona([[x, y], [x + 40, y], [x + 40, y + 40], [x + 80, y + 40], [x + 80, y], [x + 120, y], [x + 120, y + 62], [x, y + 62]]) + ln(x + 40, y, x + 80, y, 'g') + ln(x + 60, y - 8, x + 60, y + 48, 'a') + s(x + 60, 18, 'A–A', { a: 'middle', b: 1 })
  + ret(x, y2, 120, 64, 'g') + ce(x + 60, y2 + 32, 20, 'g') + ln(x + 60, y2 + 4, x + 60, y2 + 60, 'a') + ln(x - 14, y2 + 32, x + 134, y2 + 32, 'a')
  + capo(x - 28, y2 + 32, 18, 0, 0, -26, 'A', x - 42, y2 + 26) + capo(x + 148, y2 + 32, -18, 0, 0, -26, 'A', x + 162, y2 + 26) + s(x + 60, 226, 'si guarda nel verso delle frecce', { a: 'middle', c: C.mu }));
}
/* boccola a gradini: corretta e con le righe dimenticate */
function figErrore() {
 var f = function (ok) { var x = 35, y = 30; return zona([[x, y], [x + 28, y], [x + 28, y + 44], [x + 44, y + 44], [x + 44, y + 100], [x, y + 100]]) + zona([[x + 92, y], [x + 120, y], [x + 120, y + 100], [x + 76, y + 100], [x + 76, y + 44], [x + 92, y + 44]]) + ln(x + 60, y - 10, x + 60, y + 110, 'a') + (ok ? ln(x + 28, y, x + 92, y, 'g') + ln(x + 44, y + 44, x + 76, y + 44, 'g') + ln(x + 44, y + 100, x + 76, y + 100, 'g') : ''); };
 return [T.svg(190, 176, 'Sezione corretta di un foro a due diametri: si vedono anche le righe degli orli dietro il piano.', f(1) + s(95, 168, 'corretta', { a: 'middle', b: 1, c: C.ok })), T.svg(190, 176, 'La stessa sezione senza le righe degli orli: due pezzi staccati, sbagliata.', f(0) + s(95, 168, 'sbagliata', { a: 'middle', b: 1, c: C.rv }))];
}
/* piastra 200 x 80 con due fori sfalsati, piani paralleli */
function figParalleli() {
 var x = 65, y = 24, a = 50, b = 150, y2 = 112, h = 40;
 return T.svg(330, 232, 'Piastra con due fori su rette diverse. La traccia passa per il primo, gira ad angolo retto e passa per il secondo. La sezione mostra i due fori senza riga dove il piano cambia.',
  zona(rr(x, y, a - 16, h)) + zona(rr(x + a + 16, y, b - a - 28, h)) + zona(rr(x + b + 12, y, 200 - b - 12, h)) + ln(x + a - 16, y, x + a + 16, y, 'g') + ln(x + a - 16, y + h, x + a + 16, y + h, 'g') + ln(x + b - 12, y, x + b + 12, y, 'g') + ln(x + b - 12, y + h, x + b + 12, y + h, 'g') + ln(x + a, y - 7, x + a, y + h + 7, 'a') + ln(x + b, y - 7, x + b, y + h + 7, 'a') + s(x + 100, 15, 'A–A', { a: 'middle', b: 1 })
  + ret(x, y2, 200, 96, 'g') + ce(x + a, y2 + 28, 16, 'g') + ce(x + b, y2 + 68, 12, 'g') + ln(x - 10, y2 + 28, x + 92, y2 + 28, 'a') + ln(x + 100, y2 + 38, x + 100, y2 + 58, 'a') + ln(x + 108, y2 + 68, x + 210, y2 + 68, 'a') + ln(x + a, y2 + 6, x + a, y2 + 50, 'a') + ln(x + b, y2 + 48, x + b, y2 + 88, 'a')
  + ln(x + 90, y2 + 28, x + 100, y2 + 28, 'A') + ln(x + 100, y2 + 28, x + 100, y2 + 38, 'A') + ln(x + 100, y2 + 58, x + 100, y2 + 68, 'A') + ln(x + 100, y2 + 68, x + 110, y2 + 68, 'A')
  + capo(x - 26, y2 + 28, 16, 0, 0, -24, 'A', x - 40, y2 + 24) + capo(x + 226, y2 + 68, -16, 0, 0, -24, 'A', x + 240, y2 + 64));
}
/* flangia: foro a 60 gradi dalla verticale, riportato sulla verticale */
function figConcorrenti() {
 var c = [118, 112], r = 58, p = [c[0] + r * Math.sin(60 * R), c[1] + r * Math.cos(60 * R)], q = [c[0], c[1] + r], X = 262, w = 26, Z = function (a, b) { return zona(rr(X, c[1] + a, w, b - a), 7); };
 return T.svg(330, 226, 'Flangia con un foro in alto e uno a 60 gradi dalla verticale. Il secondo piano ruota sulla verticale: nella sezione il foro sta alla sua distanza vera dall’asse.',
  ce(c[0], c[1], 82, 'g') + ce(c[0], c[1], 20, 'g') + ce(c[0], c[1], r, 'a') + ce(c[0], c[1] - r, 10, 'g') + ce(p[0], p[1], 10, 'g') + ce(q[0], q[1], 10, 'f', C.rv)
  + ln(c[0], 20, c[0], c[1], 'a') + ln(c[0], c[1], c[0] + 92 * Math.sin(60 * R), c[1] + 92 * Math.cos(60 * R), 'a') + T.via(function (t) { return [c[0] + 42 * Math.sin(t), c[1] + 42 * Math.cos(t)]; }, 56 * R, 6 * R, C.rv, 0, 1.6) + s(c[0] + 5, c[1] + 33, '60°', { c: C.rv, g: 13 })
  + ln(q[0], q[1], X - 6, q[1], 'f', C.rv) + ln(c[0], c[1] - r, X - 6, c[1] - r, 'f', C.mu)
  + Z(-82, -r - 10) + Z(-r + 10, -20) + Z(20, r - 10) + Z(r + 10, 82) + ln(X, c[1] - 82, X, c[1] + 82, 'g') + ln(X + w, c[1] - 82, X + w, c[1] + 82, 'g') + ln(X - 10, c[1], X + w + 10, c[1], 'a') + ln(X - 6, q[1], X + w + 6, q[1], 'a') + ln(X - 6, c[1] - r, X + w + 6, c[1] - r, 'a')
  + s(X + 13, 20, 'A–A', { a: 'middle', b: 1 }) + ln(c[0], 12, c[0], 26, 'A') + T.freccia(c[0], 12, c[0] + 24, 12, C.tx) + s(c[0] - 12, 18, 'A', { a: 'middle', b: 1 }) + ln(c[0] + 86 * Math.sin(60 * R), c[1] + 86 * Math.cos(60 * R), c[0] + 100 * Math.sin(60 * R), c[1] + 100 * Math.cos(60 * R), 'A') + T.freccia(c[0] + 100 * Math.sin(60 * R), c[1] + 100 * Math.cos(60 * R), c[0] + 100 * Math.sin(60 * R) + 12, c[1] + 100 * Math.cos(60 * R) - 20.8, C.tx) + s(c[0] + 100 * Math.sin(60 * R) + 2, c[1] + 100 * Math.cos(60 * R) + 18, 'A', { a: 'middle', b: 1 }) + s(c[0], 220, 'foro ruotato', { a: 'middle', c: C.rv }));
}
/* boccola flangiata in semisezione */
function figSemi() {
 var x = 165, y = 20, P = [[x + 22, y], [x + 46, y], [x + 46, y + 80], [x + 92, y + 80], [x + 92, y + 112], [x + 22, y + 112]];
 return T.svg(330, 178, 'Boccola con flangia: a sinistra dell’asse la vista esterna, a destra la sezione. In mezzo solo la linea d’asse.', zona(P) + ln(x, y, x + 22, y, 'g') + ln(x, y + 112, x + 22, y + 112, 'g') + ln(x, y, x - 46, y, 'g') + ln(x - 46, y, x - 46, y + 80, 'g') + ln(x - 46, y + 80, x - 92, y + 80, 'g') + ln(x - 92, y + 80, x - 92, y + 112, 'g') + ln(x - 92, y + 112, x, y + 112, 'g') + ln(x - 46, y + 80, x, y + 80, 'g') + ln(x, y - 10, x, y + 124, 'a') + s(x - 52, 162, 'fuori', { a: 'middle', b: 1 }) + s(x + 52, 162, 'dentro', { a: 'middle', b: 1 }));
}

SITO.teoria('disegno', 'b6', D.V({
'd5s': { filo: 'Le linee a tratti dicono che cosa c’è dentro un pezzo, ma quando sono tante non si leggono più. La soluzione è tagliare il pezzo con la fantasia, togliere la parte davanti e disegnare quello che resta. Le prime due unità spiegano come si fa e come si segnala. Le altre quattro sono modi diversi di scegliere il taglio, per mostrare il più possibile con il minor numero di viste. Alla fine le eccezioni: che cosa resta intero anche quando il piano lo attraversa, e come si riempie il materiale.' },
'd5-9': { domanda: 'Come fai a vedere dentro un pezzo senza romperlo?', pezzi: [
 ['p', 'Taglia a metà un peperone e guarda una metà: vedi la polpa, dove è passato il coltello, e i semi più in fondo, che il coltello non ha toccato. Una sezione è questo. Il coltello è un <b>piano immaginario</b>. Il pezzo vero resta intero: le altre viste si disegnano complete, come se nessuno avesse tagliato niente.'],
 ['p', 'Il vantaggio è concreto. Quello che prima era nascosto, e andava a tratti, ora è <b>in vista</b>: diventa continua grossa e si può quotare bene.'],
 ['h', 'Le parole della norma'],
 ['tab', ['Parola', 'Che cos’è'], [['piano di sezione', 'il coltello: piano immaginario che taglia'], ['traccia', 'la linea che dice dove passa il piano'], ['sezione', 'solo il contorno di ciò che il piano tocca'], ['taglio', 'la sezione più tutto quello che si vede dietro']]],
 ['p', 'Nel peperone: la sezione è la sola polpa tagliata, il taglio comprende i semi in fondo. In meccanica però si dice <b>sezione</b> in tutti e due i casi. Le slide lo precisano a p. 75: «taglio» è la parola dei costruttori di case. In pratica, se qualcuno ti chiede una sezione, disegna anche ciò che sta dietro.'],
 ['fig', figTraccia(), 'Il blocco con foro cieco. Le frecce puntano verso l’alto del foglio: si guarda da sotto in su, e la sezione prende il posto della vista di fronte.'],
 ['h', 'Come si segnala il taglio'],
 ['p', 'Il taglio si dichiara su una vista in cui il piano si vede <b>di taglio</b>, cioè ridotto a una linea. Servono quattro cose.'],
 ['ul', ['La <b>traccia</b>: mista fine 04.1, con due tratti grossi 04.2 alle estremità.', 'Le <b>frecce</b>, una per estremità, nel verso in cui si guarda.', 'La stessa <b>lettera maiuscola</b> vicino alle due frecce.', 'Sopra la sezione le due lettere, per esempio <b>A–A</b>.']],
 ['p', 'A che servono le frecce, se la linea dice già dove si taglia? A dire quale metà butti via. Il piano divide il pezzo in due: resta quella <b>verso cui puntano</b>, sparisce quella alle loro spalle. Con le frecce al contrario vedresti l’altra metà.'],
 ['p', 'Il parallelo con le viste è completo: frecce e lettera sono quelle del metodo delle frecce, con in più il piano che taglia.'],
 ['h', 'Quanto materiale tocca il piano'],
 ['p', 'Prima di disegnare conviene chiedersi che cosa attraversa il piano, in larghezza. Quello che è materiale si riempie, quello che è vuoto resta bianco.'],
 ['es', 'leggere una sezione dalla vista dall’alto (costruito)', 'Blocco largo 90 mm e alto 45, con un foro cieco ⌀30 al centro, profondo 28 mm. Il piano passa per l’asse del foro.', [
  ['90 − 30 = 60', 'larghezza di materiale nella zona del foro'],
  ['60/2 = 30', 'per parte, perché il foro è al centro'],
  ['45 − 28 = 17', 'spessore del fondo'],
  ['90 · 45 − 30 · 28 = 3210', 'area da tratteggiare, in mm²: rettangolo meno vuoto']],
  'Una sola zona, a forma di U: due pareti da 30 mm unite da un fondo da 17 mm. Area 3210 mm².'],
 ['p', 'L’area non si scrive sul disegno. È un controllo: se la zona riempita non è un pezzo unico e il foro è cieco, hai sbagliato. Con un foro passante invece le zone sarebbero due.'],
 ['p', 'E se il piano passasse a 10 mm dall’asse? La larghezza del vuoto sarebbe una corda: 2 · √(15² − 10²) = 22,4 mm. Il disegno mostrerebbe un foro più stretto del vero. Per questo il piano si fa passare <b>per gli assi</b>.'],
 ['idea', 'Quando la traccia è ovvia si può anche non indicarla: un pezzo tornito tagliato per l’asse non lascia dubbi. Se devi pensarci anche solo un momento, indicala.'],
 ['err', 'Disegnare a metà anche la vista dall’alto, «perché il pezzo è stato tagliato». Il taglio vale per una sola figura: tutte le altre mostrano il pezzo intero.'],
 ['ricorda', ['Il piano è immaginario, le altre viste restano intere.', 'Traccia mista fine con estremi grossi.', 'Frecce: nel verso in cui guardi.', 'Lettere uguali, e A–A sopra la sezione.', 'Il piano passa per gli assi dei fori.']],
 ['prova', [['Due sezioni diverse sullo stesso pezzo: possono chiamarsi tutte e due A–A?', 'No, la seconda prende un’altra lettera, per esempio B–B.'], ['Un cubo pieno sezionato al centro: che cosa aggiunge?', 'Niente: è un quadrato pieno. La sezione serve solo se dentro c’è qualcosa.'], ['Se inverto le frecce su un pezzo simmetrico rispetto al piano, cambia il disegno?', 'La figura può venire uguale, ma cambia il posto che le spetta sul foglio.']]]
] },

'd5-10': { domanda: 'Perché sparisce sempre la stessa riga?', pezzi: [
 ['p', 'Nelle prime sezioni tutti disegnano bene il materiale tagliato e dimenticano il resto. È naturale: ti concentri sul coltello e perdi il fondo. Ma un foro aperto a metà è un <b>mezzo tubo</b>, e il suo orlo, dietro il piano, si vede benissimo.'],
 ['fig', figErrore(), 'Foro a due diametri. Senza le righe degli orli il disegno rappresenta due pezzi separati.'],
 ['p', 'Guarda la seconda figura come farebbe un’officina: due profilati staccati, senza niente fra loro. Non è una versione meno curata della prima, è <b>un altro oggetto</b>.'],
 ['h', 'L’ordine che evita gli errori'],
 ['passi', 'Sette passi, sempre uguali', [['Scegli il piano', 'per gli assi di ciò che vuoi mostrare.'], ['Togli la parte davanti', 'con la mente: quella alle spalle delle frecce.'], ['Contorno esterno', 'in continua grossa. Di solito è quello della vista normale.'], ['Bordi del materiale tagliato', 'pareti dei fori, fondi, spallamenti.'], ['Tutto quello che si vede dietro', 'orli, spigoli, fori sulla parete di fondo.'], ['Assi', 'in mista fine.'], ['Tratteggio', 'per ultimo, solo dove il piano tocca materiale.']]],
 ['p', 'Il quinto passo è quello che salta. Un trucco: metti il dito su ogni zona <b>bianca</b> e chiediti che cosa c’è là in fondo. Se è una superficie curva, dove finisce c’è una riga.'],
 ['h', 'Gli errori delle slide'],
 ['tab', ['Errore', 'Che cosa comunica'], [['manca lo spigolo dietro', 'il pezzo è diviso, o è aperto'], ['frecce al contrario', 'si guarda l’altra metà'], ['sezione nel posto sbagliato', 'viste e frecce si contraddicono'], ['linee nascoste ovunque', 'troppe cose, non si legge niente']]],
 ['p', 'Il quarto merita una regola: nelle sezioni le linee <b>nascoste</b> di norma non si mettono. Hai tagliato apposta per eliminarle. Si tengono solo se un particolare non si vede in nessun altro modo.'],
 ['h', 'Quando non serve'],
 ['p', 'Una sezione si fa solo se <b>aggiunge informazioni</b>. Tagliare un perno pieno dà un rettangolo tratteggiato: prima sapevi la forma, dopo sai la stessa cosa con più inchiostro.'],
 ['es', 'una boccola con foro a gradino (costruito)', 'Boccola ⌀70 mm alta 50. Foro ⌀40 per i primi 20 mm dall’alto, poi ⌀24 fino in fondo.', [
  ['(70 − 40)/2 = 15', 'spessore della parete in alto'],
  ['(70 − 24)/2 = 23', 'spessore in basso'],
  ['50 − 20 = 30', 'altezza del tratto stretto'],
  ['15 · 20 + 23 · 30 = 990', 'area di una delle due zone, in mm²'],
  ['2 · 990 = 1980', 'materiale tagliato in tutto']],
  'Due zone a L. Le righe orizzontali fra le due sono tre: orlo in alto larga 40, spallamento larga 40, orlo in basso larga 24.'],
 ['p', 'Attenzione allo spallamento. È la corona piana fra ⌀40 e ⌀24. Vista di fianco è una riga larga <b>40</b>, da parete a parete, non due pezzetti: dietro il foro stretto la corona continua. Ai lati è il bordo del materiale tagliato, in mezzo è il bordo in vista. Sul foglio è un segmento solo.'],
 ['h', 'Controllo finale'],
 ['p', 'Copri il tratteggio e guarda solo le linee grosse. Ogni linea deve <b>finire</b> su un’altra, e ogni zona dev’essere chiusa. Se una riga si ferma nel vuoto, o ne manca una o ce n’è una di troppo.'],
 ['idea', 'Prima di togliere la parte davanti prova a dire la frase completa: «guardo da qui, tolgo questa metà, vedo tagliato questo e dietro vedo quest’altro». Se riesci a finirla, il disegno è già fatto.'],
 ['err', 'Tratteggiare la parete di un foro perché «è materiale». È materiale, ma sta dietro: il coltello non l’ha toccata.'],
 ['ricorda', ['Dietro il piano si disegna tutto ciò che si vede.', 'Orli dei fori: una riga da parete a parete.', 'Il tratteggio va per ultimo.', 'Niente linee nascoste, salvo necessità.', 'Una sezione che non aggiunge niente non si fa.']],
 ['prova', [['Foro passante dritto: quante righe orizzontali nel vuoto?', 'Due, l’orlo in alto e quello in basso.'], ['Foro cieco fatto con la punta: che cosa cambia in basso?', 'C’è il cono lasciato dalla punta, disegnato a 120°, più la riga dove il cilindro finisce.'], ['Dietro il piano c’è un secondo foro, parallelo, tutto dentro il materiale. Si disegna?', 'Di norma no: resta nascosto. Lo si mostra con un altro piano o in un’altra vista.']]]
] },

'd5-11': { domanda: 'E se i fori non stanno in fila?', pezzi: [
 ['p', 'Hai una piastra con due fori diversi, uno in alto a sinistra e uno in basso a destra. Un piano dritto parallelo al bordo ne prende uno solo. Fare due sezioni sarebbe corretto, ma sono due figure per dire poco. Soluzione: un coltello con lo <b>scalino</b>.'],
 ['h', 'Piani paralleli'],
 ['p', 'Il taglio parte lungo il primo foro, gira ad angolo retto dove non c’è niente, e riparte lungo il secondo. Nella sezione i due pezzi si affiancano come se il piano fosse uno.'],
 ['fig', figParalleli(), 'I cambi di direzione della traccia sono ingrossati. Nella sezione, in quel punto, non c’è nessuna riga.'],
 ['p', 'Perché <b>nessuna riga</b>? Perché lo scalino è del coltello, non del pezzo. Una riga lì direbbe che la piastra ha uno spigolo, e non ce l’ha. È l’errore più comune.'],
 ['ul', ['I cambi di direzione della traccia si segnano <b>ingrossati</b>.', 'Lo scalino passa nel pieno, lontano da fori e bordi.', 'Se il cambio cade su un <b>asse di simmetria</b>, nella sezione si mette lì la mista fine 04.1.', 'Sfalsare il tratteggio fra le due parti è permesso, non più obbligatorio.']],
 ['es', 'due fori con un taglio solo (costruito)', 'Piastra lunga 110 mm, spessa 18. Foro ⌀20 a 30 mm dal bordo sinistro, foro ⌀12 a 80 mm, su rette parallele diverse.', [
  ['30 − 20/2 = 20', 'prima zona piena'],
  ['80 − 30 − 20/2 − 12/2 = 34', 'zona fra i due fori'],
  ['110 − 80 − 12/2 = 24', 'ultima zona'],
  ['20 + 20 + 34 + 12 + 24 = 110', 'controllo: pieni e vuoti ridanno la lunghezza']],
  'Tre zone piene da 20, 34 e 24 mm. I fori si vedono tutti e due con il diametro vero.'],
 ['h', 'Piani concorrenti'],
 ['p', 'Per i pezzi tondi lo scalino non va bene: i fori stanno a raggiera. Si usano due piani che si incontrano <b>sull’asse</b>, come una fetta di torta. Uno è parallelo al foglio. L’altro è storto, e guardato così com’è accorcerebbe tutto: allora lo si <b>ruota</b> attorno all’asse finché non si allinea, e solo dopo si proietta.'],
 ['fig', figConcorrenti(), 'Il foro in basso viene portato sulla verticale. Nella sezione sta alla sua distanza vera dall’asse.'],
 ['es', 'quanto sbaglieresti senza ruotare (costruito)', 'Fori con i centri a 58 mm dall’asse. Uno è in alto, l’altro a 60° dalla verticale verso il basso.', [
  ['58 · cos 60° = 29', 'altezza a cui il foro apparirebbe senza rotazione'],
  ['58 · cos 0° = 58', 'distanza dopo la rotazione: è il raggio, non cambia'],
  ['58 − 29 = 29', 'errore di lettura che la rotazione evita']],
  'Senza ribaltare, chi legge vedrebbe il foro a metà strada: 29 mm invece di 58.'],
 ['p', 'La rotazione è una <b>convenzione</b>, non una proiezione. La sezione non corrisponde più, punto per punto, alla vista dall’altra parte. È un prezzo che si paga volentieri: dà le misure che servono.'],
 ['h', 'Piani concorrenti in un tubo'],
 ['p', 'Una curva di tubazione si taglia seguendone l’asse, con piani uno dopo l’altro. Se poi si proietta tutto sul foglio, i tratti storti vengono accorciati: le slide avvertono a p. 81 che la sezione <b>non rappresenta lo sviluppo reale</b>. Un tratto lungo 80 mm inclinato di 40° apparirebbe di 80 · cos 40° = 61,3 mm.'],
 ['tab', ['Pezzo', 'Taglio', 'Che cosa fai alla parte fuori piano'], [['piastra con fori sfalsati', 'piani paralleli', 'la avvicini, è già vera'], ['disco, flangia, ruota', 'piani concorrenti sull’asse', 'la ruoti'], ['tubo curvo, leva', 'più piani in fila', 'la proietti: accorciata']]],
 ['idea', 'Per scegliere guarda i centri. Stanno su rette parallele ai bordi? Scalino. Stanno su un cerchio? Fetta di torta.'],
 ['err', 'Disegnare la riga dello scalino nella sezione. La traccia piega, il pezzo no.'],
 ['ricorda', ['Paralleli: traccia a scalino, angoli ingrossati.', 'Nessuna riga al cambio di piano.', 'Mista fine solo se cade su un asse.', 'Concorrenti: si ruota e poi si proietta.', 'La distanza dall’asse resta quella vera.']],
 ['prova', [['Lo scalino può passare dentro un foro?', 'Meglio di no: ne mostreresti mezzo da un piano e mezzo dall’altro. L’eccezione è quando cade su un asse di simmetria, segnato con la mista fine.'], ['Tre fori a 120°: quanti piani servono per vederne due?', 'Due, che si incontrano sull’asse.'], ['Dopo la rotazione cambia il diametro del foro?', 'No, torna vero: si ruota l’intero piano, senza deformare niente.']]]
] },

'd5-12': { domanda: 'Come mostri dentro e fuori nello stesso disegno?', pezzi: [
 ['p', 'La sezione fa vedere l’interno, ma cancella l’esterno. Se il pezzo è simmetrico c’è un modo per avere tutti e due: disegni <b>metà fuori e metà dentro</b>. L’altra metà di ciascuna la completa chi legge, perché è uguale e specchiata.'],
 ['fig', figSemi(), 'Una boccola flangiata. Da una parte dell’asse la vista, dall’altra la sezione.'],
 ['h', 'Che taglio è'],
 ['p', 'Immagina di togliere al pezzo un <b>quarto</b>, non una metà: due piani perpendicolari che si incontrano sull’asse. Guardando di fronte vedi l’esterno da una parte e il taglio dall’altra. È il motivo per cui la traccia, quando va indicata, sulla vista dall’alto <b>si ferma all’asse</b>, e non prosegue lungo il secondo piano.'],
 ['p', 'Anche lì, come all’altra estremità, ci vanno la <b>freccia</b> e la stessa <b>lettera</b>. Il tratto grosso finisce poco prima dell’asse, senza toccarlo: le slide lo mostrano a p. 85.'],
 ['h', 'La linea in mezzo'],
 ['p', 'Le due metà sono divise dall’<b>asse</b>, in mista fine. Mai da una continua grossa. Il motivo lo sai già: il taglio non crea spigoli. Dove il quarto è stato tolto ci sarebbe uno spigolo vivo, ma il quarto in realtà non manca.'],
 ['p', 'E se proprio sull’asse cade uno <b>spigolo vero</b> del pezzo? Succede con un prisma esagonale messo di punta. Lì lo spigolo andrebbe in grossa e l’asse in mista, sullo stesso posto: chi legge non capisce. In quel caso si rinuncia alla semisezione e si usa una sezione parziale, spostando il limite di lato.'],
 ['h', 'Che cosa non si ripete'],
 ['p', 'Nella metà in vista <b>non</b> si mettono a tratti i fori interni: sono già nell’altra. Nella metà in sezione non si aggiunge l’esterno nascosto. Se ripeti tutto da tutte e due le parti, la semisezione perde il suo senso.'],
 ['es', 'leggere una semisezione (costruito)', 'Boccola come in figura: flangia ⌀92 mm spessa 16, collo ⌀46, altezza totale 56, foro passante ⌀22.', [
  ['46/2 = 23', 'dall’asse al bordo del collo, nella metà in vista'],
  ['22/2 = 11', 'dall’asse alla parete del foro, nella metà in sezione'],
  ['23 − 11 = 12', 'spessore del collo: zona tratteggiata in alto'],
  ['92/2 − 11 = 35', 'larghezza della zona tratteggiata nella flangia'],
  ['12 · 40 + 35 · 16 = 1040', 'area tratteggiata, in mm²']],
  'Una zona sola, a L, di 1040 mm². Nella metà in vista ci sono solo linee grosse e nessun tratteggio.'],
 ['p', 'Nota la quota del foro. La parete disegnata è <b>una</b>, quindi non puoi appoggiare due linee di riferimento. Si traccia la linea di misura oltre l’asse, con una freccia sola, e si scrive comunque <b>⌀22</b>: il valore intero, non 11.'],
 ['h', 'Quando sceglierla'],
 ['tab', ['Situazione', 'Scelta'], [['simmetrico, interno ed esterno interessanti', 'semisezione'], ['simmetrico, esterno banale', 'sezione completa'], ['non simmetrico', 'sezione completa, o parziale'], ['un solo dettaglio interno', 'sezione parziale']]],
 ['p', 'La seconda riga è spesso ignorata. Un cilindro liscio fuori, pieno di gradini dentro: la metà in vista sarebbe un rettangolo vuoto. Tanto vale sezionarlo tutto.'],
 ['p', 'Con un pezzo di rotazione la semisezione può bastare <b>da sola</b>, senza altre viste. L’asse e il simbolo ⌀ dicono il resto. Le slide lo mostrano a p. 85.'],
 ['idea', 'Copri con un foglio la metà in vista e completa a mente l’altra per simmetria: ottieni la sezione intera. Poi il contrario. Se una delle due letture non funziona, il pezzo non era adatto.'],
 ['err', 'Separare le due metà con una linea grossa, oppure mettere il limite fuori dall’asse. In un pezzo di rotazione la divisione è sempre sull’asse.'],
 ['ricorda', ['Metà vista e metà sezione, solo se simmetrico.', 'In mezzo c’è l’asse, mista fine.', 'Traccia ferma all’asse, con freccia e lettera.', 'Niente linee nascoste nella metà in vista.', 'La quota è quella intera, con una freccia sola.']],
 ['prova', [['In una semisezione l’orlo superiore del foro si disegna?', 'Sì, nella metà in sezione: va dall’asse alla parete. Dall’altra parte la faccia superiore è già in vista.'], ['Quanto del pezzo hai tolto con la fantasia?', 'Un quarto.'], ['Una flangia con tre fori a 120° è adatta?', 'Con cautela: ha una simmetria a tre, quindi se un foro è da una parte dell’asse dall’altra non ce n’è uno uguale di fronte. Il foro si può portare nel piano ruotandolo.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
