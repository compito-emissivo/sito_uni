/* Teoria del Blocco 1 · dispensa 2a (struttura quantistica dell'atomo), slide 1–61 della dispensa 2 della prof.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d2_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C;

function figOro() {
 function sc(vero) {
  var h = s(80, 20, vero ? 'quello che successe' : 'quello atteso', { a: 'middle', b: 1, g: 13 }), y = [44, 66, 88, 110, 132], i;
  h += '<circle cx="80" cy="88" r="42" fill="var(--s)" fill-opacity="' + (vero ? '.08' : '.3') + '" stroke="var(--mu)"/>';
  for (i = 0; i < 5; i++) if (!vero || i !== 2) h += vero && (i === 1 || i === 3) ? T.linea(8, y[i], 80, y[i], C.p) + T.freccia(80, y[i], 152, y[i] + (i === 1 ? -20 : 20), C.p) : T.freccia(8, y[i], 152, y[i], C.p);
  if (vero) h += T.freccia(8, 90, 68, 90, C.d) + T.freccia(68, 83, 14, 76, C.d) + T.palla(80, 88, 6, C.s);
  return T.svg(160, 176, vero ? 'Quasi tutte le particelle passano, alcune deviano, una torna indietro contro il nucleo' : 'Nell’atomo a panettone tutte le particelle passano dritte', h + s(80, 164, vero ? 'carica in un punto' : 'carica spalmata', { a: 'middle', g: 13 }));
 }
 return [sc(0), sc(1)];
}
function figLivelli() {
 var Y = { 1: 196, 2: 112, 3: 78, 4: 60 }, E = { 1: '−13,6', 2: '−3,40', 3: '−1,51', 4: '−0,85' }, h = '', n;
 for (n = 1; n <= 4; n++) h += T.linea(66, Y[n], 292, Y[n], C.tx) + s(60, Y[n] + 5, E[n], { a: 'end', g: 13 }) + s(300, Y[n] + 5, 'n=' + n, { g: 13 });
 h += T.linea(66, 40, 292, 40, C.mu, 1) + s(60, 44, '0', { a: 'end', g: 13 }) + s(300, 36, 'libero', { g: 12.5, a: 'middle' }) + s(8, 18, 'E (eV)', { g: 13, c: C.mu });
 [[2, 90], [3, 112], [4, 134]].forEach(function (z) { h += T.freccia(z[1], Y[z[0]], z[1], 195, C.rv || C.p); });
 [[3, 184], [4, 210]].forEach(function (z) { h += T.freccia(z[1], Y[z[0]], z[1], 111, C.d); }); h += T.freccia(266, 60, 266, 77, C.mu);
 return T.svg(336, 236, 'Livelli dell’idrogeno a meno 13,6, 3,40, 1,51 e 0,85 elettronvolt con i salti verso n=1 (ultravioletto), n=2 (visibile) e n=3 (infrarosso)', h + s(112, 220, 'Lyman: UV', { a: 'middle', g: 13 }) + s(198, 134, 'Balmer: si vede', { a: 'middle', g: 13, c: C.d }) + s(252, 96, 'Paschen: IR', { a: 'middle', g: 12.5 }));
}
function figNumeri() {
 var h = s(168, 18, 'n = 3: nove orbitali', { a: 'middle', b: 1 }), R = [['l = 0', '3s', 1, C.p], ['l = 1', '3p', 3, C.s], ['l = 2', '3d', 5, C.d]];
 R.forEach(function (r, i) { var y = 34 + i * 50, k, m; h += s(8, y + 21, r[0]) + s(60, y + 21, r[1], { b: 1, c: r[3] }); for (k = 0; k < r[2]; k++) { m = k - i; h += T.riq(100 + k * 45, y, 38, 32, { c: r[3] }) + s(119 + k * 45, y + 21, (m > 0 ? '+' : m < 0 ? '−' : '') + Math.abs(m), { a: 'middle' }); } });
 return T.svg(336, 190, 'Con n uguale 3: un orbitale 3s, tre orbitali 3p, cinque orbitali 3d, ognuno col suo valore di m', h);
}

SITO.teoria('chimica', 'b1', {
'd2a': { filo: 'È una storia di modelli che si rompono. Ognuno spiega quello che il precedente non riusciva a spiegare, poi cade su un fatto nuovo. Se segui <b>il fatto che ha rotto ogni modello</b>, non devi memorizzare niente. Il punto di arrivo: l’elettrone non ha una traiettoria, ha una <b>mappa di probabilità</b>, e quella mappa si chiama orbitale.' },

'd2a-1': { domanda: 'Perché una luce rossa fortissima non fa quello che fa una luce blu debole?', pezzi: [
 ['h', 'Prima parte: com’è fatto l’atomo'],
 ['tab', ['Chi', 'Dice', 'Che cosa lo rompe'], [['Dalton', 'palline indivisibili', 'dentro ci sono elettroni'], ['Thomson', 'panettone: + diffuso, uvetta −', 'la lamina d’oro'], ['Rutherford', 'nucleo piccolo, elettroni attorno', 'gli elettroni dovrebbero cadere']]],
 ['p', '<b>Thomson</b> devia i raggi catodici con un campo elettrico, poi aggiunge un campo magnetico finché il raggio torna dritto. In quel momento le due forze sono uguali: e · E = e · v · B, quindi v = E/B. Nota v, dalla deviazione ricava il rapporto carica/massa: e/m = 1,76 · 10¹¹ C/kg. <b>Millikan</b> misura la carica da sola (1,602 · 10⁻¹⁹ C), e la massa viene per divisione.'],
 ['p', '<b>Rutherford</b> spara particelle α, pesanti e positive, su una foglia d’oro. Se la carica fosse spalmata passerebbero tutte. Invece qualcuna <b>torna indietro</b>: come sparare un proiettile contro la carta velina e vederselo tornare addosso.'],
 ['fig', figOro(), 'Quasi tutte passano: l’atomo è vuoto. Poche tornano: massa e carica positiva stanno in un punto.'],
 ['p', 'Ma c’è un guaio. Secondo la fisica classica una carica che gira <b>irradia</b> energia: l’elettrone dovrebbe spiraleggiare sul nucleo in un attimo. Gli atomi però esistono. Serve qualcosa di nuovo, e arriva dalla luce.'],
 ['h', 'Seconda parte: la luce arriva a pacchetti'],
 ['f', 'c = λ · ν     E = h · ν = ' + fr('h · c', 'λ'), [['λ', 'lunghezza d’onda, in <b>metri</b>'], ['ν', 'frequenza, in Hz = s⁻¹'], ['h', 'costante di Planck, 6,626 · 10⁻³⁴ J·s'], ['h · c', '1,986 · 10⁻²⁵ J·m: comodo tenerlo pronto']]],
 ['p', 'Onda corta, frequenza alta, energia alta. Il blu ha pacchetti più grossi del rosso. Il pacchetto si chiama <b>fotone</b>.'],
 ['p', 'L’<b>effetto fotoelettrico</b> è la prova. La luce strappa elettroni da un metallo, ma solo se la frequenza supera una <b>soglia</b> ν₀. Sotto la soglia puoi usare un faro da stadio: niente.'],
 ['idea', 'Un elettrone prende <b>un fotone alla volta</b>. È come un distributore che accetta solo monete da 1 €: con un secchio di monete da 10 centesimi non compri niente. La frequenza è il <b>valore</b> della moneta, l’intensità è <b>quante</b> monete hai.'],
 ['f', '½ · m · v² = h · ν − h · ν₀', [['h · ν', 'quello che porta il fotone'], ['h · ν₀', 'il prezzo per uscire dal metallo'], ['½ · m · v²', 'il resto: energia cinetica dell’elettrone']]],
 ['fig', T.grafico({ alt: 'Energia cinetica dell’elettrone in funzione della frequenza: zero fino alla soglia, poi una retta che sale.', x: [0, 10, 'ν'], y: [0, 6, 'E cinetica'], tx: [[4, 'ν₀']], curve: [{ f: function () { return 0.04; }, c: C.mu, a: 4 }, { f: function (x) { return x - 4; }, c: C.p, da: 4, a: 9.6 }], punti: [[4, 0.04, C.s]], testi: [[0.6, 0.7, 'non esce niente', {}], [5, 4.3, 'pendenza = h', { c: C.p }]] }), 'Slide 36. La pendenza è la stessa per tutti i metalli; cambia solo la soglia.'],
 ['es', 'escono o no?', 'Un metallo ha h · ν₀ = 3,6 · 10⁻¹⁹ J (valore d’esempio). Lo illumini a 400 nm e poi a 700 nm.', [
  '<b>400 nm.</b> E = ' + fr('1,986 · 10⁻²⁵', '4,00 · 10⁻⁷') + ' = 4,97 · 10⁻¹⁹ J. Supera la soglia.',
  '<b>Il resto.</b> 4,97 · 10⁻¹⁹ − 3,6 · 10⁻¹⁹ = 1,4 · 10⁻¹⁹ J.',
  '<b>700 nm.</b> E = ' + fr('1,986 · 10⁻²⁵', '7,00 · 10⁻⁷') + ' = 2,84 · 10⁻¹⁹ J. Sotto soglia.'],
  'A 400 nm escono con 1,4 · 10⁻¹⁹ J. A 700 nm non esce nessuno, a qualunque intensità.'],
 ['slide', 'Slide 21: la foto è di <b>Gustav</b> Hertz (1887–1975). L’unità hertz però prende il nome da suo zio <b>Heinrich</b> Hertz, quello della slide 11 della dispensa 1.'],
 ['err', 'Lasciare λ in nm nella formula. 400 nm sono 4,00 · 10⁻⁷ m.'],
 ['err', 'Dire che più intensità dà elettroni più veloci. Dà <b>più</b> elettroni, alla stessa velocità.'],
 ['ricorda', ['Quale fatto ha rotto ciascun modello.', 'Perché le α che tornano indietro dimostrano il nucleo.', 'Energia, frequenza, lunghezza d’onda: chi cresce con chi.', 'L’effetto fotoelettrico con l’esempio delle monete.']],
 ['prova', [
  ['Ha più energia un fotone UV o uno infrarosso?', 'UV: lunghezza d’onda minore, frequenza maggiore.'],
  ['Sei sopra soglia e raddoppi l’intensità. Che cosa cambia?', 'Escono il doppio degli elettroni, con la stessa energia massima.'],
  ['Perché Rutherford non poteva essere la parola finale?', 'Un elettrone che orbita classicamente irradia e cadrebbe sul nucleo.']]]
] },

'd2a-2': { domanda: 'Un tubo pieno di idrogeno fa solo quattro righe colorate. Dove sono finiti gli altri colori?', pezzi: [
 ['h', 'La luce arriva a righe'],
 ['p', 'Una lampadina a filamento fa l’arcobaleno intero. Un gas di atomi fa solo <b>alcune righe</b>, sempre quelle, come un codice a barre. Bohr: se la luce esce solo in certe quantità è perché l’elettrone può avere solo <b>certe energie</b>. Una scala, non una rampa: puoi stare sul primo gradino o sul secondo, mai a metà.'],
 ['f', 'E_n = −' + fr('Z² · E_0', 'n²'), [['n', '1, 2, 3…: il gradino'], ['E_0', '2,179 · 10⁻¹⁸ J, cioè 13,6 eV'], ['Z', 'vale solo con <b>un</b> elettrone: H, He⁺, Li²⁺'], ['meno', 'zero è l’elettrone libero; legato sta <b>sotto</b> zero']]],
 ['f', 'r_n = ' + fr('n² · a_0', 'Z'), [['a_0', 'raggio di Bohr, 0,529 Å: il raggio di H nello stato più stabile']]],
 ['fig', figLivelli(), 'I gradini si <b>stringono</b> salendo. Il colore dipende da dove l’elettrone atterra.'],
 ['p', 'Sale: <b>assorbe</b> un fotone. Scende: lo <b>emette</b>. In tutti e due i casi il fotone vale <b>esattamente</b> la differenza fra i gradini.'],
 ['f', 'h · ν = E_0 · Z² · (' + fr('1', 'n_1²') + ' − ' + fr('1', 'n_2²') + ')', [['n_1', 'il gradino <b>basso</b>'], ['n_2', 'il gradino <b>alto</b>: così viene positivo']]],
 ['p', 'È la formula che Rydberg aveva trovato a tentativi: 1/λ = R · (1/n₁² − 1/n₂²), con R = 109678 cm⁻¹. Bohr spiega <b>da dove viene</b> R.'],
 ['es', 'la riga rossa', 'Che luce esce quando in H l’elettrone scende da n = 3 a n = 2?', [
  '<b>Salto.</b> 2,179 · 10⁻¹⁸ · (1/4 − 1/9) = 3,03 · 10⁻¹⁹ J.',
  '<b>Lunghezza d’onda.</b> ' + fr('1,986 · 10⁻²⁵', '3,03 · 10⁻¹⁹') + ' = 6,55 · 10⁻⁷ m.'],
  'Circa 656 nm senza arrotondare: rosso. È la prima riga di Balmer.'],
 ['slide', 'La slide 45 intitola «righe visibili in emissione» tutti e sei i salti che partono da n = 4. Di visibili ce ne sono <b>due</b>: 4→2 e 3→2. Quelli che finiscono a n = 1 sono ultravioletti, 4→3 è infrarosso. E nella slide 40 «n = 1 → E₁ = E₀» va letto con il meno: E₁ = −E₀.'],
 ['h', 'Perché anche Bohr cade'],
 ['p', 'Funziona solo con un elettrone, e dice «orbite stabili» senza spiegare perché. Poi arrivano due scoperte che rendono l’idea stessa di orbita sbagliata.'],
 ['f', 'λ = ' + fr('h', 'm · v'), [['de Broglie', 'ogni cosa che si muove è anche un’onda. Massa grande, onda piccolissima']]],
 ['f', 'Δx · Δv ≥ ' + fr('h', '4π · m'), [['Δx', 'incertezza sulla posizione'], ['Δv', 'incertezza sulla velocità'], ['m', 'al denominatore: conta solo per le masse minuscole']]],
 ['es', 'elettrone contro proiettile (slide 49)', 'Conosci la posizione dell’elettrone entro 10⁻¹⁰ m (la taglia di un atomo). Quanto è incerta la velocità? h/4π = 5,27 · 10⁻³⁵ J·s.', [
  '<b>Elettrone.</b> ' + fr('5,27 · 10⁻³⁵', '9,109 · 10⁻³¹ · 10⁻¹⁰') + ' = 5,8 · 10⁵ m/s.',
  '<b>Proiettile</b> da 10 g, entro 0,1 mm: ' + fr('5,27 · 10⁻³⁵', '10⁻² · 10⁻⁴') + ' = 5,3 · 10⁻²⁹ m/s.'],
  'Per il proiettile è niente. Per l’elettrone è enorme, circa quanto la sua velocità: dire «gira su quell’orbita» non ha senso.'],
 ['idea', 'Non è colpa degli strumenti. Un’onda <b>non ha</b> un punto preciso in cui sta, come un’onda del mare non è «in» un punto. L’orbita chiusa di Bohr è un’onda che torna su sé stessa: ci sta solo se il giro è un numero intero di lunghezze d’onda. Ecco da dove viene n.'],
 ['err', 'Usare Bohr per He o Na neutri. Ha senso solo con un elettrone.'],
 ['err', 'Pensare che da n = 1 a 2 e da n = 2 a 3 il salto sia uguale. Il primo è 10,2 eV, il secondo 1,89.'],
 ['ricorda', ['Che cosa dimostrano le righe.', 'La formula di E_n e il senso del meno.', 'Lyman, Balmer, Paschen: dove atterrano.', 'Heisenberg, e perché vale per gli elettroni e non per le palle.']],
 ['prova', [
  ['Quanta energia serve per strappare l’elettrone a H?', '13,6 eV: da n = 1 fino a zero.'],
  ['E a He⁺?', 'Z = 2, quindi 4 volte tanto: 54,4 eV. Lo ritrovi nella dispensa 3.'],
  ['Righe di assorbimento ed emissione cadono negli stessi punti?', 'Sì: i gradini sono gli stessi, cambia solo il verso del salto.']]]
] },

'd2a-3': { domanda: 'Se l’elettrone non ha un’orbita, che cosa puoi sapere di lui?', pezzi: [
 ['h', 'Una mappa, non una traiettoria'],
 ['p', 'Fotografa mille volte un gatto in casa, a caso, e segna un puntino ogni volta. Non sai dov’è <b>ora</b>, ma la nuvola di puntini dice dove è probabile trovarlo: tanti sul divano, pochi nella vasca. Per l’elettrone si può fare solo questo. L’equazione di Schrödinger calcola la nuvola.'],
 ['f', '−' + fr('ħ²', '2m') + ' · ∇²Ψ + V · Ψ = E · Ψ', [['Ψ', 'funzione d’onda: l’<b>orbitale</b>'], ['V', 'energia potenziale: l’attrazione del nucleo'], ['E', 'energia totale dell’elettrone'], ['ħ', 'h/2π']]],
 ['p', 'Non devi risolverla. Devi sapere che cosa ne esce: ha soluzioni sensate <b>solo per certi valori di E</b>. La quantizzazione, che Bohr aveva messo a mano, qui viene fuori da sola. Come una corda di chitarra: fissata agli estremi, fa solo certe note.'],
 ['ul', ['<b>Ψ</b> da sola non ha un significato diretto, e può essere negativa.', '<b>|Ψ|²</b> è la densità di probabilità: quanto è fitta la nuvola in quel punto.', 'Sommata su tutto lo spazio fa <b>1</b>: da qualche parte l’elettrone c’è (normalizzazione).']],
 ['idea', '<b>Orbita</b>: una linea, il binario di un treno. <b>Orbitale</b>: una nuvola. Una lettera di differenza, due mondi.'],
 ['h', 'I tre numeri che danno il nome a un orbitale'],
 ['p', 'Ogni soluzione è etichettata da tre numeri interi. Pensali come un indirizzo: città, via, civico.'],
 ['tab', ['Numero', 'Valori', 'Che cosa dice'], [['n, principale', '1, 2, 3, …', '<b>quanto</b> è grande e che energia ha'], ['l, secondario', 'da 0 a n − 1', 'che <b>forma</b> ha'], ['m, magnetico', 'da −l a +l', 'com’è <b>orientato</b>']]],
 ['p', 'l si scrive con una lettera: 0 è <b>s</b>, 1 è <b>p</b>, 2 è <b>d</b>, 3 è <b>f</b>. Quindi «3p» vuol dire n = 3, l = 1.'],
 ['fig', figNumeri(), 'Le regole contano gli orbitali da sole. Dentro ogni casella il valore di m.'],
 ['f', 'orbitali per sottolivello = 2l + 1     orbitali per livello = n²', [['2l + 1', '1, 3, 5, 7: da −l a +l passando per lo zero'], ['n²', '1, 4, 9, 16']]],
 ['es', 'terne lecite', 'Quali esistono? (2, 1, −1); (2, 2, 0); (3, 0, 1); (4, 3, −3).', [
  '<b>(2, 1, −1).</b> l < n sì, |m| ≤ l sì. Esiste: è un 2p.',
  '<b>(2, 2, 0).</b> l deve essere al massimo 1. Non esiste: niente 2d.',
  '<b>(3, 0, 1).</b> Con l = 0, m può essere solo 0. Non esiste.',
  '<b>(4, 3, −3).</b> Tutto in regola: è un 4f.'],
  'Due controlli, sempre in quest’ordine: prima l contro n, poi m contro l.'],
 ['p', 'Nell’idrogeno l’energia dipende <b>solo da n</b>: 3s, 3p e 3d stanno sullo stesso gradino. Si dicono <b>degeneri</b>. Con più elettroni non sarà più vero, ed è la chiave della dispensa 2b.'],
 ['p', 'La soluzione è esatta solo con un elettrone. Gli altri atomi si fanno per approssimazione, ma gli orbitali restano simili e i tre numeri sono gli stessi.'],
 ['err', 'Dire che l’elettrone «gira dentro l’orbitale». L’orbitale non è un contenitore: è la descrizione di dove può stare.'],
 ['err', 'Mettere l = n. Il massimo è n − 1: niente 1p, 2d, 3f.'],
 ['ricorda', ['Che cosa rappresenta |Ψ|².', 'Orbita contro orbitale.', 'I tre numeri: valori permessi e significato.', 'Perché con n = 3 gli orbitali sono nove.']],
 ['prova', [
  ['Quanti orbitali ha il sottolivello 4f?', 'Sette: 2 · 3 + 1.'],
  ['Che nome ha l’orbitale con n = 5 e l = 2?', '5d.'],
  ['Perché |Ψ|² e non Ψ?', 'Ψ può essere negativa; una probabilità no.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
