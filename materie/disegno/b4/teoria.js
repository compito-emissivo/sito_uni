/* Teoria del Blocco 4 di Disegno, parte 1 · proiezioni parallele, rapporti di riduzione, isometrica, dimetrica e trimetrica. Fonte: slide 4 (DTI_MEC_4), p. 6-37; Esercitazione 4, p. 31-35.
   Le figure sono calcolate dalle coordinate. Gli esempi "(costruito)" non vengono dalle slide. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGDIS) return;
var T = g.TEORIA, D = g.PAGDIS, s = T.scritta, C = T.C, K = D.COL, li = D.li, tx = D.tx, po = D.po, R = Math.PI / 180;
/* asse(angolo sotto l'orizzontale di X e di Y, rapporti): restituisce p(x, y, z) sullo schermo */
function ax(o, u, a, b, k) { return function (x, y, z) { return [o[0] + u * (-x * k[0] * Math.cos(a * R) + y * k[1] * Math.cos(b * R)), o[1] + u * (x * k[0] * Math.sin(a * R) + y * k[1] * Math.sin(b * R) - z * k[2])]; }; }
function facce(p, F, c) { return F.map(function (f, i) { return D.area(f.map(function (v) { return p(v[0], v[1], v[2]); }), c || K[2], [0.08, 0.2, 0.3, 0.14][i % 4]); }).join(''); }
function cassa(a, b, c) { return [[[0, 0, c], [a, 0, c], [a, b, c], [0, b, c]], [[a, 0, 0], [a, b, 0], [a, b, c], [a, 0, c]], [[0, b, 0], [a, b, 0], [a, b, c], [0, b, c]]]; }

function figCubi() {
 var q = function (x, y, l) { return [[x, y], [x + l, y], [x + l, y + l], [x, y + l]]; }, uno = function (A, B, t, alt) { return T.svg(190, 176, alt, D.area(B, K[1], 0.08) + A.map(function (a, i) { return li(a, B[i], K[1], 0, 2); }).join('') + D.area(A, K[2], 0.18) + s(95, 168, t, { a: 'middle', b: 1 })); };
 return [uno(q(28, 58, 84), q(104, 34, 42), 'prospettiva', 'Cubo in prospettiva: gli spigoli in profondità convergono e la faccia dietro è più piccola.'), uno(q(28, 58, 84), q(66, 20, 84), 'raggi paralleli', 'Cubo con raggi paralleli: gli spigoli in profondità restano paralleli e le due facce sono uguali.')];
}
function figSeno() {
 var O = [88, 150], l = 118, a = 55 * R, A = [O[0] + l * Math.cos(a), O[1] - l * Math.sin(a)], Q = 262;
 return T.svg(320, 196, 'Un asse inclinato proiettato su un quadro verticale con raggi orizzontali: la proiezione è l’asse per il seno dell’angolo con i raggi.', li([Q, 22], [Q, 176], C.mu, 0, 3) + li(O, [Q, O[1]], C.mu, 1, 1.2) + li(A, [Q, A[1]], C.mu, 1, 1.2) + li(O, A, K[1], 0, 3) + li([Q, O[1]], [Q, A[1]], C.ok, 0, 5) + T.via(function (t) { return [O[0] + 30 * Math.cos(t), O[1] - 30 * Math.sin(t)]; }, 0, a, C.tx, 0, 1.4) + po(O, C.tx) + po(A, C.tx) + tx(O, -8, 5, 'O', { a: 'end' }) + tx(A, -8, 0, 'A', { a: 'end', b: 1 }) + tx([O[0] + 30, O[1] - 18], 8, 3, 'α', { b: 1 }) + tx([Q, 100], 9, 4, 'u′', { c: C.ok, b: 1 }) + tx([122, 100], -10, 0, 'u', { a: 'end', c: K[1], b: 1 }) + tx([Q, 190], 0, 0, 'quadro', { a: 'middle', c: C.mu }) + tx([175, 170], 0, 0, 'raggi', { a: 'middle', c: C.mu }));
}
var ISO = [1, 1, 1];
function figIso() {
 var p = ax([172, 118], 2.35, 30, 30, ISO), F = [[[0, 0, 25], [15, 0, 25], [15, 35, 25], [0, 35, 25]], [[15, 0, 25], [45, 0, 10], [45, 35, 10], [15, 35, 25]], [[45, 0, 0], [45, 35, 0], [45, 35, 10], [45, 0, 10]], [[0, 35, 0], [45, 35, 0], [45, 35, 10], [15, 35, 25], [0, 35, 25]]], f = function (a, b) { return li(a, b, C.mu, 1, 1.2); };
 return T.svg(330, 236, 'Blocco con una rampa in isometrica, dentro la sua cassa d’ingombro disegnata a tratti.', facce(p, F) + f(p(15, 0, 25), p(45, 0, 25)) + f(p(45, 0, 25), p(45, 35, 25)) + f(p(45, 35, 25), p(15, 35, 25)) + f(p(45, 0, 10), p(45, 0, 25)) + f(p(45, 35, 10), p(45, 35, 25)) + li(p(15, 35, 25), p(45, 35, 10), C.ok, 0, 3.4) + po(p(15, 35, 25), C.tx) + po(p(45, 35, 10), C.tx) + tx(p(15, 35, 25), 4, -9, 'A', { b: 1 }) + tx(p(45, 35, 10), 9, 12, 'B', { b: 1 })
  + (function () { var o = [276, 196], v = function (a, b, n, x, y) { return T.freccia(o[0], o[1], o[0] + a, o[1] + b, C.rv) + s(o[0] + x, o[1] + y, n, { a: 'middle', c: C.rv }); }; return v(0, -38, 'Z', 0, -44) + v(-33, 19, 'X', -40, 30) + v(33, 19, 'Y', 40, 30); })());
}
function figTre() {
 return [['isometrica', 30, 30, ISO, 'Cubo in isometrica: tre facce uguali.'], ['dimetrica', 7.17, 41.42, [1, 0.5, 1], 'Cubo in dimetrica: due facce strette e una faccia quasi in vera forma.'], ['trimetrica', 16.97, 24.77, [0.811 / 0.927, 0.695 / 0.927, 1], 'Cubo in trimetrica: tre facce diverse.']].map(function (v) {
  var p = ax([v[1] < 10 ? 118 : 95, v[1] < 10 ? 82 : 66], 52, v[1], v[2], v[3]); return T.svg(190, 170, v[4], facce(p, cassa(1, 1, 1)) + s(95, 162, v[0], { a: 'middle', b: 1 }));
 });
}

SITO.teoria('disegno', 'b4', D.V({
'd4': { filo: 'Tre viste dicono tutto, ma vanno lette. Un’assonometria si capisce a colpo d’occhio, ed è una vista sola. Il prezzo è che gli angoli e molte lunghezze non sono più veri. Prima capisci che cosa si salva con i raggi paralleli, poi i vari tipi: ortogonali, dove il pezzo è inclinato, e oblique, dove sono inclinati i raggi. Alla fine il metodo per passare dalle viste al disegno.' },
'd4-1': { domanda: 'Perché nel disegno tecnico i binari non si incontrano all’orizzonte?', pezzi: [
 ['p', 'Fotografa un binario: le rotaie convergono e le traversine rimpiccioliscono. È come vede l’occhio. Per costruire il binario però quella foto è inutile: due rotaie che si avvicinano dicono una cosa falsa, e per sapere quanto è lunga una traversina dovresti conoscere la distanza da cui hai scattato.'],
 ['p', 'La differenza sta nei raggi. Nella foto passano tutti per un punto, l’obiettivo. Nel disegno tecnico sono <b>paralleli</b>, come se guardassi da lontanissimo con un telescopio.'],
 ['fig', figCubi(), 'Lo stesso cubo. Con i raggi da un punto gli spigoli in profondità convergono, con i raggi paralleli no.'],
 ['tab', ['Proiezione', 'Centro', 'Uso'], [['centrale', 'un punto a distanza finita', 'prospettiva, architettura'], ['parallela', 'all’infinito', 'viste e assonometrie']]],
 ['h', 'Quattro richieste'],
 ['p', 'Le slide elencano che cosa si chiede a un disegno tecnico. È utile vederle come un esame, e guardare chi lo passa.'],
 ['tab', ['Requisito', 'Prospettiva', 'Assonometria'], [['proporzioni', 'no', 'sì, lungo ogni direzione'], ['parallelismo', 'no', 'sì'], ['univocità dei punti', 'da sola no', 'sì, con le tre coordinate'], ['angoli', 'no', 'no, salvo le facce parallele al quadro']]],
 ['p', 'Le viste ortogonali, prese insieme, le rispettano tutte. L’assonometria cede sugli angoli e in cambio si legge subito. Per questo il pezzo si costruisce con le viste, e l’assonometria serve a spiegarlo.'],
 ['p', 'Sull’univocità serve una precisazione. Un punto segnato sul foglio, da solo, corrisponde a tutti i punti del suo raggio. Diventa univoco quando sai le coordinate, cioè quando puoi seguire gli spigoli lungo X, Y e Z.'],
 ['h', 'Le tre proprietà dei raggi paralleli'],
 ['ul', ['<b>Parallelo al quadro, vero.</b> Un segmento o una faccia paralleli al quadro si proiettano in vera grandezza, qualunque sia l’inclinazione dei raggi. È ciò su cui si basa la cavaliera.', '<b>Paralleli restano paralleli</b>, e in proporzione: se uno è il triplo dell’altro, lo è anche sul foglio.', '<b>La distanza non conta.</b> Avvicinare il pezzo al quadro sposta il disegno ma non lo cambia.']],
 ['p', 'La seconda è quella che userai di continuo. Vuol dire che basta <b>un solo fattore</b> per ogni direzione: sai quanto si accorcia uno spigolo lungo X e lo sai per tutti.'],
 ['f', 'AB/CD = A′B′/C′D′', [['AB, CD', 'segmenti paralleli nello spazio'], ['A′B′, C′D′', 'le loro proiezioni'], ['vale per', 'raggi paralleli, e segmenti non paralleli ai raggi']]],
 ['es', 'due pali uguali (costruito)', 'Due pali alti 30 mm, paralleli al quadro, a 100 e 200 mm dall’occhio. Il quadro è a 50 mm dall’occhio.', [
  ['30 · 50/100 = 15', 'prospettiva, palo vicino: triangoli simili'],
  ['30 · 50/200 = 7,5', 'prospettiva, palo lontano: la metà, anche se è uguale'],
  ['30 = 30', 'raggi paralleli: i due pali restano uguali e veri']],
  'In prospettiva 15 e 7,5 mm. Con i raggi paralleli 30 e 30 mm.'],
 ['idea', 'Davanti a un disegno, cerca due spigoli che nel pezzo sono paralleli e prolungali. Se si incontrano è una prospettiva, e non ci puoi misurare sopra. Se restano paralleli è un’assonometria, e puoi.'],
 ['h', 'Perché serve una terna'],
 ['p', 'Dal disegno ricavi le proporzioni fra segmenti paralleli, non le misure. Manca un riferimento. Allora si attacca al pezzo una terna di assi cartesiani, allineata con gli spigoli principali, e si proietta anche quella. Le tre linee che ottieni sono gli <b>assi assonometrici</b>: dicono in che direzione vanno gli spigoli e con quale scala.'],
 ['err', 'Pensare che «raggi paralleli» voglia dire «raggi perpendicolari al foglio». Sono due cose diverse: possono essere paralleli fra loro e arrivare storti sul quadro. Le proprietà valgono in tutti e due i casi.'],
 ['ricorda', ['Prospettiva: raggi da un punto. Assonometria: raggi paralleli.', 'Parallelo al quadro: vera forma, sempre.', 'Spigoli paralleli: restano paralleli e proporzionali.', 'La distanza dal quadro non conta.', 'Gli angoli in generale non si conservano.']],
 ['prova', [['Un quadrato inclinato rispetto al quadro, con raggi paralleli. Che figura può venire?', 'Un parallelogramma, perché i lati opposti restano paralleli; un segmento se i raggi sono paralleli al suo piano.'], ['Il punto medio di un segmento resta il punto medio?', 'Sì: le due metà sono parallele e uguali, quindi restano uguali. In prospettiva no.'], ['Quando un segmento diventa un punto?', 'Quando è parallelo ai raggi.']]]
] },

'd4-2': { domanda: 'Di quanto si accorcia uno spigolo quando lo inclini?', pezzi: [
 ['p', 'Tieni una matita davanti a un occhio chiuso. Di traverso la vedi lunga. Se la giri verso di te si accorcia, finché di punta vedi un cerchietto. La matita è sempre uguale: cambia l’angolo con la direzione in cui guardi.'],
 ['h', 'Due famiglie'],
 ['p', 'Per far vedere tre facce insieme bisogna che nessuna sia parallela ai raggi. Ci sono due modi.'],
 ['tab', ['Famiglia', 'Che cosa è inclinato', 'Tipi'], [['ortogonali', 'il pezzo; i raggi sono perpendicolari al quadro', 'isometrica, dimetrica, trimetrica'], ['oblique', 'i raggi; una faccia resta parallela al quadro', 'cavaliera, cavaliera speciale, planometrica']]],
 ['p', 'Il nome del secondo livello dice quante scale diverse ci sono: <b>iso</b>, una per tutti gli assi; <b>di</b>, due; <b>tri</b>, tre. Vale anche per le oblique.'],
 ['h', 'Il rapporto di riduzione'],
 ['p', 'È quanto disegni diviso quanto è vero, lungo un asse. Le slide li chiamano p per X, q per Y, r per Z.'],
 ['fig', figSeno(), 'Vista di fianco: i raggi arrivano orizzontali sul quadro. Il tratto verde è ciò che resta dell’asse.'],
 ['p', 'Dalla figura si legge subito: la proiezione è il cateto opposto ad α, quindi u per il seno di α.'],
 ['f', 'p = u′/u = sen α', [['u', 'unità vera sull’asse'], ['u′', 'la stessa, misurata sul quadro'], ['α', 'angolo fra l’asse e la direzione dei raggi'], ['vale per', 'assonometrie ortogonali; q e r sono uguali con β e γ']]],
 ['p', 'Due casi limite per controllo. Asse perpendicolare ai raggi: seno 1, si vede vero. Asse parallelo ai raggi: seno zero, è un punto. Quindi nelle ortogonali il rapporto non supera mai 1.'],
 ['h', 'I tre rapporti non sono liberi'],
 ['p', 'Se giri il pezzo per allungare un asse, gli altri si accorciano. Il legame è preciso. Per una direzione qualsiasi i tre coseni con assi perpendicolari soddisfano cos²α + cos²β + cos²γ = 1. Siccome sen² = 1 − cos², sommando tre volte ottieni 3 − 1.'],
 ['f', 'p² + q² + r² = 2', [['vale per', 'assonometrie ortogonali con i rapporti veri; non per quelli arrotondati, né per le oblique']]],
 ['es', 'da dove escono i numeri della dimetrica (costruito)', 'Vuoi due assi uguali e il terzo ridotto alla metà di loro. Chiama k il rapporto dei due uguali.', [
  ['k² + k² + k²/4 = 2', 'la somma dei quadrati, con il terzo pari a k/2'],
  ['√(2/2,25) = 0,943', 'il valore di k'],
  ['0,943/2 = 0,471', 'il rapporto dell’asse dimezzato'],
  ['0,943² + 0,943² + 0,471² = 2', 'controllo']],
  'Rapporti 0,943, 0,943 e 0,471: sono quelli delle slide.'],
 ['h', 'Anche gli angoli sono fissati'],
 ['p', 'Una volta scelti i rapporti, le direzioni degli assi sul foglio non si scelgono più. Le slide danno la formula senza dimostrazione.'],
 ['f', 'α′ = arccos(−ctg β · ctg γ)', [['α′', 'angolo sul foglio fra gli assi Y e Z'], ['β, γ', 'angoli di Y e di Z con i raggi'], ['le altre due', 'si ottengono scambiando le lettere'], ['vale per', 'assonometrie ortogonali']]],
 ['p', 'Per l’isometrica i tre angoli sono uguali e valgono 54,7°. La cotangente è 0,707, il prodotto 0,5, e arccos(−0,5) fa 120°. Ecco i 120° fra gli assi. E siccome il coseno è negativo, nelle ortogonali gli angoli fra gli assi sono sempre <b>maggiori di 90°</b>.'],
 ['idea', 'È un modo per riconoscere una cavaliera al volo. Se due assi sul foglio sono a 90°, non può essere ortogonale: una faccia è parallela al quadro e i raggi sono inclinati.'],
 ['p', 'Nelle oblique la regola del seno non vale. L’ombra di un palo al tramonto è più lunga del palo: con i raggi storti il rapporto può essere anche maggiore di 1. Lì si scelgono direzione e rapporto per comodità.'],
 ['err', 'Applicare p² + q² + r² = 2 ai valori pratici. Con 1, ½, 1 la somma è 2,25, e in isometrica con 1, 1, 1 è 3. Non è un errore del disegno: è solo ingrandito.'],
 ['ricorda', ['Ortogonali: pezzo inclinato. Oblique: raggi inclinati.', 'Rapporto: disegnato diviso vero.', 'Nelle ortogonali è il seno dell’angolo con i raggi.', 'Somma dei quadrati uguale a 2.', 'Assi a 90° sul foglio: assonometria obliqua.']],
 ['prova', [['Un asse forma 90° con i raggi. Quanto vale la somma dei quadrati degli altri due rapporti?', 'Il suo rapporto è 1, quindi agli altri resta 2 − 1 = 1.'], ['Può esistere un’ortogonale con rapporti 0,9, 0,9 e 0,9?', 'No: la somma dei quadrati è 2,43.'], ['Perché serve un rapporto per ogni asse e non uno solo?', 'Ogni asse forma in generale un angolo diverso con i raggi.']]]
] },

'd4-3': { domanda: 'Come si disegna un pezzo in isometrica usando solo la squadra?', pezzi: [
 ['p', 'Prendi un cubo e mettilo in equilibrio su un vertice, con quello opposto esattamente sopra. Guardalo dall’alto. Le tre facce che vedi sono uguali e il contorno è un esagono regolare. Quella è l’isometrica: nessuna faccia è privilegiata.'],
 ['p', 'Per simmetria tre angoli uguali fanno 120° l’uno. Metti Z in verticale e gli altri due assi cadono a <b>30°</b> dall’orizzontale. Bastano la riga e la squadra da 30° e 60°, ed è il motivo del suo successo.'],
 ['h', 'Perché il rapporto diventa 1'],
 ['p', 'Il rapporto vero si trova con la somma dei quadrati: tre valori uguali, quindi p² = 2/3 e p = 0,816. Significa che per ogni misura dovresti fare una moltiplicazione. È scomodo, e siccome il fattore è lo stesso su tutti gli assi si può togliere: usi 1 e il disegno viene uguale, solo più grande.'],
 ['f', 'p = q = r = √(2/3) = 0,816 → 1', [['0,816', 'rapporto teorico'], ['1', 'valore usato per convenzione'], ['effetto', 'disegno ingrandito di 1,22 volte in ogni direzione, senza deformazioni']]],
 ['h', 'La regola che non si può saltare'],
 ['p', 'Si misura <b>solo parallelamente agli assi</b>. Lungo X, Y e Z riporti la misura vera. In qualunque altra direzione la lunghezza disegnata non è quella vera, e nemmeno l’angolo.'],
 ['p', 'E allora gli spigoli inclinati? Non li misuri: ne trovi gli <b>estremi</b>. Ogni estremo ha tre coordinate, tutte misurabili lungo gli assi. Poi unisci.'],
 ['fig', figIso(), 'Blocco con una rampa. La cassa a tratti serve a trovare A e B: lo spigolo AB si ottiene unendoli.'],
 ['passi', 'Uno spigolo inclinato', [['parti dalla cassa', 'larghezza, profondità e altezza totali'], ['primo estremo', 'misura lungo gli spigoli della cassa fino ad A'], ['secondo estremo', 'allo stesso modo fino a B'], ['unisci', 'la sua lunghezza non ti serve'], ['parallele', 'gli altri spigoli con la stessa direzione sono paralleli']]],
 ['es', 'il blocco della figura (costruito)', 'Ingombro 45 × 35 × 25 mm. In alto un tratto piano di 15 mm, poi la rampa scende di 15 mm in 30 mm. Rapporti 1.', [
  ['(45 + 35) · 0,866 = 69,3', 'larghezza totale del disegno: X e Y danno il coseno di 30°'],
  ['(45 + 35)/2 + 25 = 65', 'altezza totale: X e Y danno il seno di 30°, cioè metà'],
  ['√(30² + 15²) = 33,5', 'lunghezza vera della rampa'],
  ['√(30² + 15² + 30 · 15) = 39,7', 'lunghezza disegnata: fra i due tratti c’è un angolo di 120°']],
  'Sul foglio servono 69,3 × 65 mm. La rampa vera è 33,5 mm, disegnata è 39,7.'],
 ['p', 'Se la stessa rampa salisse invece di scendere, i due tratti formerebbero 60° e lo spigolo verrebbe lungo 26 mm. Stesso spigolo, due lunghezze diverse secondo il verso. È la prova che misurarlo non ha senso.'],
 ['idea', 'I primi due conti falli sempre, prima di toccare il foglio. Dicono se il disegno ci sta e dove mettere il vertice di partenza. In un formato A4 con la scala 1:1 un pezzo da 120 × 100 è già largo 190 mm.'],
 ['h', 'Il reticolo'],
 ['p', 'La carta isometrica è un reticolo di triangoli equilateri: le tre famiglie di linee sono le direzioni degli assi. Contare i quadretti lungo una linea equivale a misurare. Se in una prova non ce l’hai, basta tracciare fine qualche riga a 30°.'],
 ['p', 'Il punto debole dell’isometrica è la sua simmetria. Un vertice davanti e uno dietro possono cadere nello stesso punto: in un cubo succede proprio al centro dell’esagono. Con certi pezzi quadrati la figura diventa ambigua, e conviene passare alla dimetrica.'],
 ['err', 'Disegnare uno smusso a 45° con la squadra da 45°. Gli angoli non si conservano: si riportano le due misure lungo gli assi e si unisce.'],
 ['ricorda', ['Assi a 120°: X e Y a 30° dall’orizzontale, Z verticale.', 'Rapporto teorico 0,816, usato 1.', 'Si misura solo lungo gli assi.', 'Spigolo inclinato: trova gli estremi e unisci.', 'Prima i conti dell’ingombro.']],
 ['prova', [['Due spigoli inclinati paralleli nel pezzo, come risultano?', 'Ancora paralleli: basta costruirne uno.'], ['Che figura è il contorno di un cubo in isometrica?', 'Un esagono regolare, con il lato pari allo spigolo se il rapporto è 1.'], ['Il rapporto 1 cambia gli angoli del disegno?', 'No: ingrandisce tutto allo stesso modo.']]]
] },

'd4-4': { domanda: 'Quando l’isometrica non va bene, che cosa cambia?', pezzi: [
 ['p', 'L’isometrica dà la stessa importanza a tre facce. Ma un pezzo spesso ha una faccia che conta più delle altre, e certi pezzi quadrati in isometrica sembrano un disegno piatto. Allora lo giri un po’: una faccia si apre, le altre due si stringono.'],
 ['fig', figTre(), 'Lo stesso cubo con i tre tipi di assonometria ortogonale.'],
 ['h', 'Dimetrica'],
 ['p', 'Due assi hanno lo stesso rapporto, il terzo ha la metà. La faccia fra i due assi uguali è quasi in vera forma.'],
 ['tab', ['', 'Teorici', 'Pratici'], [['due assi', '0,943', '1'], ['asse dimezzato', '0,471', '0,5'], ['angoli fra gli assi', '131°25′, 97°10′, 131°25′', 'uguali']]],
 ['p', 'Con Z verticale, l’asse non ridotto sta a 97°10′ − 90° = 7°10′ dall’orizzontale. Quello dimezzato a 131°25′ − 90° = 41°25′. A mano si usano 7° e 42°.'],
 ['p', 'Attenzione a una differenza fra le pagine. A p. 34 le slide dimezzano X, nella tabella di p. 37 dimezzano Y. Non è un errore: si sceglie quale faccia aprire. La regola fissa è un’altra, cioè che <b>l’asse dimezzato è quello più inclinato</b>, a 42°.'],
 ['f', 'p : q : r = 1 : ½ : 1', [['p, r', 'assi della faccia che vuoi mostrare'], ['q', 'asse della profondità'], ['ingrandimento', '1/0,943 = 1,06 rispetto alla proiezione vera']]],
 ['es', 'un blocco in dimetrica (costruito)', 'Blocco largo 70, profondo 50, alto 40 mm. Profondità sull’asse dimezzato, rapporti pratici.', [
  ['50/2 = 25', 'tratto da disegnare in profondità'],
  ['70 · cos 7° + 25 · cos 42° = 88,1', 'larghezza totale del disegno'],
  ['70 · sen 7° + 25 · sen 42° + 40 = 65,3', 'altezza totale'],
  ['70 · 0,943 = 66', 'per confronto: la larghezza con il rapporto teorico']],
  'Si disegnano 70, 25 e 40 mm lungo i tre assi, in un ingombro di 88,1 × 65,3 mm.'],
 ['p', 'Il vantaggio sui cerchi è notevole. Sulla faccia aperta un cerchio diventa un’ellisse così poco schiacciata che a occhio sembra tonda. Sulle altre due invece è molto stretta. Quindi si mettono i fori principali sulla faccia aperta.'],
 ['h', 'Trimetrica'],
 ['p', 'Tre rapporti diversi, tre angoli diversi. Puoi girare il pezzo come vuoi, finché tutto si vede bene. In cambio serve una scala diversa per ogni asse e le ellissi sono tre, tutte diverse. Le slide la definiscono laboriosa e poco usata. A mano è vero; un programma CAD la fa senza fatica, ed è quella che ottieni ruotando il modello.'],
 ['p', 'Nelle tabelle è indicata con tre numeri interi, per esempio 7 : 6 : 8. Sono solo proporzioni: i rapporti veri si ricavano con la somma dei quadrati.'],
 ['es', 'dai numeri 7 : 6 : 8 ai rapporti', 'Trimetrica delle slide. I rapporti sono 7k, 6k e 8k.', [
  ['7² + 6² + 8² = 149', 'somma dei quadrati delle proporzioni'],
  ['√(2/149) = 0,1159', 'il valore di k, dalla somma pari a 2'],
  ['7 · 0,1159 = 0,811', 'rapporto p'],
  ['6 · 0,1159 = 0,695', 'rapporto q'],
  ['8 · 0,1159 = 0,927', 'rapporto r']],
  'p = 0,811, q = 0,695, r = 0,927: i valori di p. 36.'],
 ['p', 'Lo stesso conto funziona per ogni riga della tabella: con 1 : 1 : 1 ritrovi 0,816. Se in una prova hai un vuoto, li ricostruisci in mezzo minuto.'],
 ['slide', 'Nella figura di p. 36 un angolo è scritto 136°15′. Con gli altri due la somma non fa 360°. La tabella di p. 37 riporta 138°15′, che torna.'],
 ['idea', 'Per scegliere fatti una domanda sola: ho una faccia più importante? No: isometrica. Sì, e i suoi cerchi sono pochi: dimetrica. Sì, ed è piena di cerchi: conviene la cavaliera, dove quella faccia è vera.'],
 ['err', 'Dimezzare tutte le misure lungo due assi, o dimezzare quello a 7°. Se la metà va sull’asse sbagliato il cubo diventa un mattone deformato: disegna prima un cubetto di prova e guarda se sembra un cubo.'],
 ['ricorda', ['Dimetrica: 1, ½, 1 in pratica.', 'Assi a 7° e a 42°; il dimezzato è a 42°.', 'Faccia aperta: quella fra gli assi non ridotti.', 'Trimetrica: tre rapporti e tre angoli diversi, usata di rado.', 'Dagli interi ai rapporti con la somma dei quadrati.']],
 ['prova', [['Perché la metà è un valore comodo?', 'Si riporta senza calcoli, e il teorico 0,471 diviso 0,943 è proprio un mezzo.'], ['La dimetrica pratica è deformata rispetto a quella vera?', 'No: i tre rapporti sono tutti moltiplicati per 1,06.'], ['Quanti angoli bastano per disegnare gli assi?', 'Due: il terzo completa i 360°.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
