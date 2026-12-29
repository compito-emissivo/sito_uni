/* Teoria del Blocco 6 di fisica · capitolo 8 (centro di massa, quantità di moto, urti). Fonti: lezioni del prof (libro delle lezioni, p. 183-196), appunti
 * di Edoardo p. 22-24, Tipler cap. 8. Testi, disegni ed esempi scritti da capo: gli esempi con "numeri inventati" non vengono dalle schede.
 * Ricalcoli in tests/teoria_fisica_b6_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, V = T.vet, fr = T.fr, s = T.scritta, C = T.C, G = T.grafico, L = T.linea, F = T.freccia, P = T.palla, Q = T.riq, via = T.via, arco = T.arco, suolo = T.suolo, cassa = T.cassa, R = Math.PI / 180;

function figParabola() {
 var p = function (x) { return [20 + 290 * x, 150 - 440 * x * (1 - x)]; }, c = function (a, b, k, tr) { return via(p, a, b, k, tr, 3); }, m = p(0.5), h = 150 - m[1];
 return T.svg(330, 185, 'Proiettile che esplode nel punto più alto: un pezzo va più avanti, l’altro cade dritto; il centro di massa segue la parabola di prima.', suolo(8, 326, 151) + c(0, 0.5, C.tx) + c(0.5, 0.8, C.ok, 1) + L(m[0], m[1], m[0], m[1] + h * 0.64, C.d, 1, 2) + via(function (t) { return [m[0] + 174 * t, m[1] + h * t * t]; }, 0, 0.8, C.p, 1, 2) + P(m[0], m[1], 7, C.s) + P(m[0], m[1] + h * 0.36, 6, C.d) + P(m[0] + 174 * 0.6, m[1] + h * 0.36, 6, C.p) + P(m[0] + 87 * 0.6, m[1] + h * 0.36, 5, C.ok) + s(m[0], 24, 'esplosione', { a: 'middle', c: C.s }) + s(m[0] - 10, m[1] + h * 0.36 + 5, 'pezzo 1', { a: 'end', c: C.d }) + s(276, m[1] + h * 0.36 - 6, 'pezzo 2', { c: C.p }) + s(204, 116, 'CM', { c: C.ok, b: 1 }) + s(165, 176, 'il CM tira dritto', { a: 'middle' }));
}
function figForo() {
 return T.svg(330, 160, 'Disco con un foro spostato a destra: il centro di massa si sposta a sinistra di un sesto del raggio.', '<circle cx="90" cy="80" r="66" fill="' + C.p + '" fill-opacity="0.25" stroke="' + C.p + '" stroke-width="2"/><circle cx="123" cy="80" r="33" fill="var(--sfondo,#0f1424)" stroke="' + C.p + '" stroke-width="2"/>' + P(90, 80, 4, C.tx) + P(79, 80, 5, C.ok) + s(72, 70, 'CM', { c: C.ok, b: 1, a: 'end' }) + s(123, 85, 'foro', { a: 'middle' }) + s(180, 54, 'intero: +A in 0', {}) + s(180, 80, 'foro: −A/4 in R/2', {}) + s(180, 106, 'CM in −R/6', { c: C.ok, b: 1 }));
}
function figCarrelli() {
 return T.svg(330, 140, 'Due carrelli di 1 e 3 chili lanciati da una molla: velocità 3 e 1 metri al secondo in versi opposti, quantità di moto uguali, energie diverse.', suolo(8, 322, 88) + cassa(96, 58, 40, 30, '1 kg') + cassa(196, 44, 64, 44, '3 kg') + F(92, 72, 26, 72, C.p) + F(264, 66, 288, 66, C.p) + s(56, 62, '3 m/s', { a: 'middle', c: C.p }) + s(290, 56, '1 m/s', { a: 'middle', c: C.p }) + s(116, 110, 'p = 3', { a: 'middle' }) + s(116, 130, 'K = 4,5 J', { a: 'middle', c: C.s }) + s(228, 110, 'p = 3', { a: 'middle' }) + s(228, 130, 'K = 1,5 J', { a: 'middle', c: C.s }));
}
function figImpulso() {
 var b = function (a, w, h) { return function (t) { var u = (t - a) / w; return u < 0 || u > 1 ? 0 : h * Math.pow(Math.sin(Math.PI * u), 2); }; }, x = b(1, 2, 30), y = b(1, 8, 7.5);
 return G({ h: 205, sx: 44, alt: 'Forza nel tempo per due urti con la stessa area: uno di 2 millisecondi con picco alto, uno di 8 millisecondi con picco quattro volte più basso.', x: [0, 11, 't (ms)'], y: [0, 34, 'F (kN)'], tx: [[1, '1'], [3, '3'], [9, '9']], ty: [[7.5, '7,5'], [30, '30']], aree: [{ f: x, da: 1, a: 3, c: C.d }, { f: y, da: 1, a: 9, c: C.p }], curve: [{ f: x, da: 0, a: 3, c: C.d }, { f: y, da: 1, a: 10, c: C.p }], testi: [[3.1, 25, 'senza imbottitura', { c: C.d }], [5.6, 9.2, 'con imbottitura', { c: C.p }]] });
}
function figRimbalzo() {
 var o = [120, 76], q = 30 * R, l = 90, f = function (sg, da) { var x = o[0] - l * Math.cos(q), y = o[1] - sg * l * Math.sin(q); return da ? F(x, y, o[0] - 6, o[1] - sg * 4, C.p) : F(o[0] - 6, o[1] - sg * 4, x, y, C.s); };
 return T.svg(330, 155, 'Pallina che rimbalza su una parete: la parte di velocità lungo la parete resta, quella perpendicolare cambia segno; l’impulso è perpendicolare alla parete.', L(124, 10, 124, 142, C.mu, 0, 5) + f(1, 1) + f(-1, 0) + L(20, 76, 118, 76, C.mu, 1) + F(116, 76, 60, 76, C.d, 0) + s(18, 24, 'arriva', { c: C.p }) + s(18, 142, 'riparte', { c: C.s }) + s(60, 96, 'I', { c: C.d, b: 1 }) + s(146, 54, 'perpendicolare: si ribalta', { g: 13 }) + s(146, 80, 'lungo la parete: resta', { g: 13 }) + s(146, 106, 'I = 2mv cos 30°', { c: C.d, b: 1 }));
}
function figRazzo() {
 return G({ h: 205, sx: 40, alt: 'Guadagno di velocità diviso la velocità del gas in funzione del rapporto fra massa iniziale e finale: cresce sempre più piano. Vale 1 a 2,7, 2 a 7,4.', x: [0, 11, 'M_i / M_f'], y: [0, 3, 'Δv / u'], tx: [[1, '1'], [2.718, 'e'], [7.389, 'e²']], ty: [[1, '1'], [2, '2']], curve: [{ f: Math.log, da: 1, a: 10.6, c: C.p }], seg: [[2.718, 0, 2.718, 1, C.mu, 1], [0, 1, 2.718, 1, C.mu, 1], [7.389, 0, 7.389, 2, C.mu, 1], [0, 2, 7.389, 2, C.mu, 1]], punti: [[2.718, 1, C.d], [7.389, 2, C.d]], testi: [[0.4, 2.55, 'il doppio di Δv costa', { g: 13 }], [0.4, 2.2, 'il rapporto al quadrato', { g: 13 }]] });
}
function figNastro() {
 return T.svg(330, 150, 'Sabbia che cade da una tramoggia su un nastro che scorre a velocità costante: per mantenerla serve una forza in avanti.', L(50, 100, 290, 100, C.tx, 0, 5) + arco(50, 112, 12, 90, 270, C.tx, 0, 3) + arco(290, 112, 12, -90, 90, C.tx, 0, 3) + L(50, 124, 290, 124, C.tx, 0, 3) + L(84, 16, 104, 44, C.mu, 0, 3) + L(136, 16, 116, 44, C.mu, 0, 3) + [50, 62, 74, 86].map(function (y, i) { return P(110 + (i % 2 ? 3 : -3), y, 3, C.s); }).join('') + [128, 146, 166, 188, 212, 238, 264].map(function (x) { return P(x, 94, 3, C.s) + P(x + 7, 91, 3, C.s); }).join('') + F(190, 74, 244, 74, C.p) + s(252, 79, 'v', { c: C.p, b: 1 }) + s(146, 34, 'sabbia: 20 kg al secondo', { c: C.s }) + s(170, 144, 'F = 20 v', { a: 'middle', c: C.d, b: 1 }));
}
function figUrti() {
 var r = function (y, t, a, b) { var f = function (x, v, c, w) { return v ? F(x + (v > 0 ? w : -w), y, x + (v > 0 ? w : -w) + v * 6, y, c) : ''; }; return s(8, y + 5, t, {}) + P(170, y, 9, C.p) + P(236, y, 13, C.d) + f(170, a, C.p, 11) + f(236, b, C.d, 15) + s(170, y - 15, String(a).replace('-', '−'), { a: 'middle', c: C.p }) + s(236, y - 18, String(b), { a: 'middle', c: C.d }); };
 return T.svg(330, 215, 'Lo stesso urto, 2 chili a 6 metri al secondo contro 4 chili fermi, con tre esiti: elastico meno 2 e 4, parziale 0 e 3, totalmente anelastico 2 e 2.', r(34, 'prima', 6, 0).replace('>0<', '>fermo<') + L(8, 56, 322, 56, C.mu, 1) + r(88, 'elastico, e = 1', -2, 4) + r(138, 'e = 0,5', 0, 3) + r(188, 'attaccati, e = 0', 2, 2));
}
function figMondo() {
 return G({ h: 215, sx: 40, alt: 'Posizioni nel tempo in un urto elastico: il primo corpo arriva e torna indietro, il secondo parte; il centro di massa segue una retta unica senza spigoli.', x: [0, 4.4, 't (s)'], y: [-7, 9, 'x (m)'], tx: [[2, 'urto']], ty: [[0, '0']], asseX: 0, curve: [{ f: function (t) { return 6 * (t - 1.9) + 0; }, da: 0.8, a: 1.9, c: C.p }, { f: function (t) { return -2 * (t - 1.9); }, da: 1.9, a: 4, c: C.p }, { f: function () { return 0; }, da: 0.2, a: 1.9, c: C.d }, { f: function (t) { return 4 * (t - 1.9); }, da: 1.9, a: 3.95, c: C.d }, { f: function (t) { return 2 * (t - 1.9); }, da: 0.2, a: 4, c: C.ok, tr: 1 }], testi: [[1.4, -5.6, '2 kg', { c: C.p }], [2.55, 7.2, '4 kg', { c: C.d }], [3.5, 1.4, 'CM', { c: C.ok }]] });
}
function figTriangolo() {
 return [T.svg(190, 150, 'Prima e dopo: la quantità di moto iniziale è la somma vettoriale delle due finali, che chiudono un triangolo.', s(95, 16, 'le p si sommano', { a: 'middle', b: 1 }) + F(16, 104, 172, 104, C.tx) + F(16, 104, 98, 46, C.p) + F(98, 46, 172, 101, C.d) + s(95, 124, 'p₁ prima', { a: 'middle' }) + s(34, 68, 'p₁′', { c: C.p }) + s(146, 68, 'p₂′', { c: C.d })),
  T.svg(190, 150, 'Con masse uguali e urto elastico il triangolo delle velocità ha un angolo retto.', s(95, 16, 'masse uguali, elastico', { a: 'middle', b: 1 }) + F(16, 104, 172, 104, C.tx) + F(16, 104, 133, 36.5, C.p) + F(133, 36.5, 172, 104, C.d) + L(124.3, 41.5, 129.3, 50.2, C.tx) + L(129.3, 50.2, 138, 45.2, C.tx) + s(95, 124, 'v₁ prima', { a: 'middle' }) + s(52, 64, 'v₁′', { c: C.p }) + s(160, 64, 'v₂′', { c: C.d }))];
}
function figCM2D() {
 var o = [120, 96], u = 38;
 return T.svg(330, 190, 'Riferimento del centro di massa: le due velocità finali sono opposte su due cerchi; sommando la velocità del centro di massa si torna al laboratorio.', arco(o[0], o[1], 2 * u, 0, 360, C.mu, 1) + arco(o[0], o[1], u, 0, 360, C.mu, 1) + F(o[0], o[1], o[0], o[1] - 2 * u, C.p) + F(o[0], o[1], o[0], o[1] + u, C.d) + F(o[0] - u, o[1], o[0], o[1], C.ok) + F(o[0] - u, o[1], o[0], o[1] - 2 * u, C.p, 1) + F(o[0] - u, o[1], o[0], o[1] + u, C.d, 1) + P(o[0], o[1], 4, C.tx) + s(o[0] + 8, o[1] - 44, '2', { c: C.p, b: 1 }) + s(o[0] + 8, o[1] + 26, '1', { c: C.d, b: 1 }) + s(212, 44, 'intere: dal CM', {}) + s(212, 70, 'tratteggiate:', {}) + s(212, 88, 'da terra', {}) + s(212, 120, 'orizzontale:', { c: C.ok }) + s(212, 138, 'v del CM', { c: C.ok }));
}
function figStadi() {
 return T.svg(330, 165, 'Tre stadi: il blocco scende da 80 centimetri, urta e si attacca, poi i due risalgono solo di 5 centimetri.', via(function (x) { return [x, 40 + 90 * Math.pow(Math.sin((x - 20) / 90 * Math.PI / 2), 2)]; }, 20, 110, C.mu, 0, 3) + L(110, 130, 220, 130, C.mu, 0, 3) + via(function (x) { return [x, 130 - 90 * Math.pow(Math.sin((x - 220) / 90 * Math.PI / 2), 2)]; }, 220, 310, C.mu, 0, 3) + P(26, 31, 9, C.p) + cassa(150, 104, 30, 26) + P(228, 121, 8, C.p) + P(244, 114, 9, C.d) + s(44, 32, '1 kg, 80 cm', {}) + s(165, 96, '3 kg', { a: 'middle' }) + s(222, 98, '5 cm', { b: 1, c: C.s }) + s(62, 156, '1: energia', { a: 'middle', c: C.p }) + s(165, 156, '2: P', { a: 'middle', c: C.d }) + s(264, 156, '3: energia', { a: 'middle', c: C.p }));
}
function figCuneo() {
 return T.svg(330, 160, 'Corpo che scende da uno scivolo libero di muoversi: il corpo va da una parte, lo scivolo dall’altra; la normale fa lavoro.', suolo(8, 322, 132) + via(function (a) { return [80 + 84 * (1 - Math.cos(a)), 40 + 90 * Math.sin(a)]; }, 0, 1.5708, C.p, 0, 3) + L(80, 40, 80, 130, C.p, 0, 3) + L(80, 130, 164, 130, C.p, 0, 3) + P(232, 122, 9, C.d) + F(246, 122, 306, 122, C.d) + F(76, 100, 52, 100, C.p) + s(276, 108, '3,43', { a: 'middle', c: C.d, b: 1 }) + s(46, 88, '1,14', { a: 'middle', c: C.p, b: 1 }) + s(46, 122, '3 kg', { a: 'middle' }) + s(232, 104, '1 kg', { a: 'middle' }) + s(165, 24, 'P orizzontale: 1 · 3,43 = 3 · 1,14', { a: 'middle' }) + s(165, 154, 'velocità in m/s, viste da terra', { a: 'middle', g: 13 }));
}

SITO.teoria('fisica', 'b6', {
'c8': { filo: 'In un urto non sai quale forza agisce, né per quanto. Ma se guardi i corpi <b>insieme</b>, quella forza sparisce dal conto. Quello che resta è la quantità di moto, e il punto che la rappresenta: il centro di massa. Quasi tutto il capitolo è capire quando si conserva, lungo quale direzione, e quando invece devi usare l’energia. Libro, p. 183–196.' },

'c8-1': { domanda: 'Un fuoco d’artificio esplode in cento pezzi. C’è qualcosa che continua come se niente fosse?', pezzi: [
 ['p', 'Sì: il <b>centro di massa</b>. Prosegue sulla parabola di prima, perché l’esplosione è tutta fatta di forze interne e la gravità da fuori è sempre la stessa.'],
 ['h', 'Che cos’è'],
 ['f', V('r') + '<sub>CM</sub> = ' + fr('Σ m_i ' + V('r') + '<sub>i</sub>', 'M') + ' &nbsp; corpo continuo: ' + V('r') + '<sub>CM</sub> = ' + fr('1', 'M') + ' ∫ ' + V('r') + ' dm', [['M', 'massa totale'], ['in parole', 'media delle posizioni, ma chi pesa di più conta di più'], ['due corpi', 'sta sul segmento che li unisce, a distanze inverse alle masse']]],
 ['p', 'Trucchi che risparmiano conti: se c’è una <b>simmetria</b>, il CM ci sta sopra. Se il corpo è fatto di pezzi, ogni pezzo vale come un punto nel <b>suo</b> CM. Un foro è un pezzo con massa negativa.'],
 ['es', 'disco con un foro', 'Disco omogeneo di raggio R, foro di raggio R/2 con il centro a R/2 a destra. Dov’è il CM?', [
  'Le masse vanno come le aree: disco A in 0, foro −A/4 in R/2.',
  'x = (0 − (A/4) · (R/2))/(A − A/4) = −(R/8)/(3/4).'],
  '−R/6: un po’ a sinistra, dalla parte dove c’è più materiale.'],
 ['fig', figForo(), 'Il foro conta come massa negativa. Il CM può anche cadere dove non c’è materia: pensa a una ciambella.'],
 ['p', 'Con densità che cambia si integra. Sbarra lunga L con λ = cx (vuota all’inizio, pesante in fondo): x_{CM} = ∫ x · cx dx / ∫ cx dx = (L³/3)/(L²/2) = ' + fr('2', '3') + ' L.'],
 ['h', 'Come si muove'],
 ['passi', 'Perché le forze interne spariscono', [['M ' + V('v') + '<sub>CM</sub> = Σ m_i ' + V('v') + '<sub>i</sub> = ' + V('P'), 'derivi la definizione: è la quantità di moto totale'], ['M ' + V('a') + '<sub>CM</sub> = Σ ' + V('F') + '<sub>i</sub>', 'derivi ancora: tutte le forze su tutti i punti'], ['Σ ' + V('F') + '<sub>int</sub> = 0', 'terza legge: a coppie, opposte'], ['M ' + V('a') + '<sub>CM</sub> = ' + V('F') + '<sub>est</sub>', 'restano solo quelle da fuori']]],
 ['f', V('F') + '<sub>est</sub> = ' + fr('d' + V('P'), 'dt') + ' = M ' + V('a') + '<sub>CM</sub>', [['nome', 'prima equazione cardinale'], ['ipotesi', 'riferimento inerziale, sistema <b>chiuso</b>: sempre gli stessi punti'], ['conta', 'la somma delle forze esterne, non dove sono applicate']]],
 ['fig', figParabola(), 'I due pezzi hanno masse uguali: in ogni istante il CM è a metà fra loro, e quella metà sta sulla vecchia parabola.'],
 ['p', 'Vale finché un pezzo non tocca terra. Da lì c’è una forza esterna in più e il CM cambia strada.'],
 ['h', 'Se era fermo, resta fermo'],
 ['p', 'Forza esterna zero e CM fermo all’inizio: qualunque cosa facciano dentro, <b>il CM non si sposta</b>. È il modo più rapido di risolvere tutti i «si muovono uno verso l’altro».'],
 ['f', 'm₁ Δx₁ + m₂ Δx₂ = 0', [['Δx', 'spostamenti visti <b>da terra</b>, con il segno'], ['se cammina su qualcosa', 'Δx dell’uomo = Δx rispetto al carrello + Δx del carrello']]],
 ['es', 'la corda sul ghiaccio (numeri inventati)', 'Due amici di 60 e 80 kg, fermi sul ghiaccio liscio a 7 m, si tirano con una corda. Dove si incontrano?', [
  'Nel CM, che non si muove.',
  'Distanza dal più leggero: 80 · 7/140 = 4 m.'],
  'A 4 m dal più leggero, 3 m dal più pesante. Non importa chi tira.'],
 ['err', 'Mettere nella formula lo spostamento <b>rispetto al carrello</b> o alla barca. La somma vale zero solo con gli spostamenti visti da terra.'],
 ['ricorda', ['Definizione, discreta e continua.', 'I trucchi: simmetria, pezzi, foro.', 'La dimostrazione di F_{est} = Ma_{CM}, dicendo dove usi la terza legge.', 'Che cosa succede al CM se la forza esterna è zero e se era già fermo.']],
 ['prova', [
  ['Sei fermo al centro di un lago ghiacciato perfettamente liscio. Come esci?', 'Lanci via qualcosa. Il CM di te più l’oggetto resta lì, quindi tu vai dall’altra parte.'],
  ['Un’esplosione in volo può far arrivare il CM più lontano?', 'No, finché tutti i pezzi sono in aria e l’aria non conta.'],
  ['Spingi un’asta sul ghiaccio al centro o a un’estremità, stessa forza. Il CM accelera di più in quale caso?', 'Uguale. Nel secondo in più ruota.']]]
] },

'c8-2': { domanda: 'Su un carrello che corre lasci cadere della sabbia dall’alto. Rallenta, accelera o resta uguale?', pezzi: [
 ['p', 'Rallenta. La sabbia non aveva velocità in avanti e gliela deve dare il carrello. Nessuno spinge da fuori in orizzontale, quindi la quantità di moto orizzontale totale è fissa: stessa P, più massa, meno velocità.'],
 ['h', 'Conservazione di P'],
 ['f', V('F') + '<sub>est</sub> = 0 &nbsp; → &nbsp; ' + V('P') + ' = Σ m_i ' + V('v') + '<sub>i</sub> costante', [['vale per componenti', 'se F_{est,x} = 0, si conserva P_x anche se P_y cambia'], ['per tutto il sistema', 'le p dei singoli cambiano eccome']]],
 ['es', 'la sabbia (numeri inventati)', 'Carrello da 20 kg a 3 m/s, senza attrito. Ci cadono dentro 10 kg in verticale.', [
  'In orizzontale: 20 · 3 = (20 + 10) · v.',
  'v = 60/30 = 2 m/s.',
  'Energia: ½ · 20 · 3² = 90 J prima, ½ · 30 · 2² = 60 J dopo.'],
  '2 m/s. P uguale, energia no: 30 J finiti in calore.'],
 ['p', 'La P <b>verticale</b> invece non si conserva: la sabbia si ferma perché il pavimento spinge in su.'],
 ['h', 'La domanda da farti sempre'],
 ['p', '«Nella direzione che mi interessa, <b>da fuori</b> spinge qualcuno?»'],
 ['tab', ['Situazione', 'Si conserva?'], [['due corpi su piano liscio', 'P_x sì, P_y no (normale)'], ['urto contro un muro', 'no: il muro spinge'], ['carrello con ammortizzatore a terra', 'no nel moto lungo; sì nell’istante della separazione'], ['urto in aria', 'sì durante l’urto, anche se c’è il peso'], ['auto che accelera', 'no per l’auto sola; sì con la Terra']]],
 ['h', 'Perché in un urto il peso non conta'],
 ['p', 'Il peso è finito: in 0,002 s dà una p piccolissima, mg · 0,002. La forza d’urto è enorme e nello stesso tempo cambia tutto. Quindi trascuri il peso <b>durante</b>, ma prima e dopo torna in gioco.'],
 ['p', 'I vincoli invece possono dare colpi enormi anche loro: un muro, il pavimento, una fune che si tende di botto. Quelle sono forze esterne <b>impulsive</b> e nella loro direzione P non si conserva (libro, p. 186).'],
 ['h', 'P ed energia sono due cose diverse'],
 ['tab', ['', 'P', 'E meccanica'], [['che cos’è', 'vettore: fino a 3 equazioni', 'numero: 1 equazione'], ['si conserva se', 'forza esterna totale zero', 'le forze non conservative non fanno lavoro'], ['forze interne', 'non la cambiano mai', 'la possono cambiare']]],
 ['p', 'Con König si vede bene: K = P²/(2M) + K_{rel}. Il primo pezzo è bloccato da P. Le forze interne possono agire solo sul secondo: una molla lo aumenta, un urto lo consuma.'],
 ['es', 'la molla che separa (numeri inventati)', 'Due carrelli fermi, 1 kg e 3 kg, con in mezzo una molla carica di 6 J. Velocità dopo?', [
  'P = 0: 1 · v₁ = 3 · v₂ (in modulo).',
  'Energia: ½v₁² + ½ · 3 · v₂² = 6. Con v₁ = 3v₂: 4,5v₂² + 1,5v₂² = 6.'],
  'v₂ = 1 m/s e v₁ = 3 m/s.'],
 ['fig', figCarrelli(), 'Quantità di moto uguali e opposte. Ma il leggero si prende i tre quarti dell’energia, perché K = p²/(2m).'],
 ['p', 'È lo stesso motivo per cui il fucile ti dà una spinta e il proiettile fa il danno: stessa p, energie molto diverse.'],
 ['err', 'Scrivere «P si conserva» senza dire <b>di quale sistema</b> e <b>lungo quale asse</b>. Oppure usare la conservazione dell’energia in un urto solo perché «non c’è attrito»: nell’urto l’energia si perde nella deformazione.'],
 ['ricorda', ['La condizione per conservare P, per componenti.', 'Tre casi in cui non si conserva e perché.', 'Perché il peso si trascura durante l’urto e non dopo.', 'K = P²/(2M) + K_{rel}: chi cambia che cosa.', 'Come si divide l’energia fra due pezzi con p opposte.']],
 ['prova', [
  ['Il carrello pieno di sabbia ha un buco sotto e la perde. Cambia velocità?', 'No. La sabbia che esce ha già la velocità del carrello: non gli toglie e non gli dà niente.'],
  ['Una palla cade verso terra e accelera. La conservazione di P è violata?', 'No: il peso è esterno. Con la Terra nel sistema, anche lei si muove verso la palla, pochissimo.'],
  ['Due pezzi con p opposte, masse 1 e 9. Rapporto delle energie?', '9 a 1 per il più leggero.']]]
] },

'c8-3': { domanda: 'Cadi in moto: la testa si ferma comunque. Allora a che serve il casco?', pezzi: [
 ['p', 'A fermarla <b>più lentamente</b>. La quantità di moto da togliere è quella e non si discute. Ma se la togli in un tempo quattro volte più lungo, la forza è quattro volte più piccola.'],
 ['h', 'Impulso'],
 ['f', V('I') + ' = ∫ ' + V('F') + ' dt = Δ' + V('p'), [['N·s', 'unità, la stessa di kg·m/s'], ['forza media', V('F') + '<sub>med</sub> = Δ' + V('p') + '/Δt'], ['grafico', 'area sotto F(t), con il segno'], ['per un sistema', 'solo forze esterne: ' + V('I') + '<sub>est</sub> = Δ' + V('P')]]],
 ['p', 'Non è una legge nuova: è F = dp/dt integrata nel <b>tempo</b>. Il lavoro era la stessa forza integrata nello <b>spazio</b>. Da una esce la velocità come vettore, dall’altra solo il quadrato.'],
 ['p', 'Occhio ai simboli: qui I è l’impulso, un vettore. Nel prossimo blocco I sarà il momento d’inerzia.'],
 ['es', 'il casco (numeri inventati)', 'Testa da 5 kg a 6 m/s. Forza media se si ferma in 2 ms? E in 8 ms?', [
  'Δp = 5 · 6 = 30 N·s.',
  '30/0,002 = 15000 N.',
  '30/0,008 = 3750 N.'],
  '15000 contro 3750 N. Stessa area, forma diversa.'],
 ['fig', figImpulso(), 'Le due aree valgono 30 N·s tutte e due. Il picco è il doppio della media perché la forza sale e scende.'],
 ['h', 'È un vettore'],
 ['p', 'Rimbalzare costa <b>di più</b> che fermarsi: la velocità passa da +v a −v e la variazione è 2mv. In diagonale lavori per componenti.'],
 ['es', 'il rimbalzo (numeri inventati)', 'Pallina da 0,06 kg a 30 m/s contro una parete liscia, a 30° dalla perpendicolare. Torna con la stessa rapidità. Impulso?', [
  'Lungo la parete: niente attrito, non cambia.',
  'Perpendicolare: da 30 cos 30° a −30 cos 30°.',
  'I = 2 · 0,06 · 30 · 0,8660 = 3,12 N·s.'],
  '3,12 N·s, perpendicolare alla parete.'],
 ['fig', figRimbalzo(), 'Una parete liscia può spingere solo dritto fuori da sé: l’impulso ha quella direzione per forza.'],
 ['h', 'Rinculo: rispetto a chi?'],
 ['p', 'Un cannone, un ragazzo che salta da un carrello, un lancio da una barca: si parte tutti fermi, quindi P resta zero. Il punto delicato è che la velocità di lancio di solito è data <b>rispetto al carrello</b>, che intanto si sta muovendo.'],
 ['passi', 'Carrello M, corpo m lanciato a u rispetto al carrello', [['v = u − V', 'V è quanto arretra il carrello; v è da terra'], ['m(u − V) − MV = 0', 'P in un riferimento solo: la terra'], ['V = ' + fr('m u', 'M + m'), 'al denominatore c’è la somma, non M']]],
 ['es', 'il salto dal carrello (numeri inventati)', 'Ragazzo di 50 kg, carrello di 100 kg, salta a 3 m/s rispetto al carrello.', [
  'V = 50 · 3/(100 + 50) = 1 m/s indietro.',
  'Lui, da terra: 3 − 1 = 2 m/s.',
  'Controllo: 50 · 2 = 100 · 1.'],
  '1 e 2 m/s. Con l’errore classico verrebbe 1,5.'],
 ['p', 'Se il carrello si muoveva già a V₀, la stessa cosa si somma: V finale = V₀ − mu/(M + m).'],
 ['p', 'Se il lancio è <b>inclinato</b>, il rinculo toglie solo alla parte orizzontale. Da terra l’angolo è più ripido di quello del cannone: tan = u_y/(u_x − V). In verticale P non si conserva, perché il terreno regge il cannone.'],
 ['h', 'Molla o smorzatore attaccati al carrello'],
 ['p', 'Durante lo sparo, brevissimo, la loro forza è limitata: impulso trascurabile, P orizzontale si conserva. Dopo, tutto il tempo del frenamento, no. Con una molla usi l’energia. Con uno smorzatore −bv c’è un trucco: il suo impulso è −b∫v dt = −bΔx, e quindi lo spazio di arresto è MV/b senza risolvere niente (libro, p. 193).'],
 ['err', 'Usare u nella conservazione al posto di u − V. E in un rimbalzo fare mv − mv = 0: i versi sono opposti, il risultato è 2mv.'],
 ['ricorda', ['Definizione di impulso, unità, significato sul grafico.', 'Impulso e lavoro: stessa forza, integrata in due modi.', 'Il rimbalzo per componenti.', 'La formula del rinculo ricavata, con le velocità da terra.', 'Perché lo smorzatore si trascura durante e non dopo.']],
 ['prova', [
  ['Un uovo cade su un cuscino e uno sul marmo, dalla stessa altezza. Impulsi?', 'Uguali, se si fermano tutti e due. Cambia il tempo, quindi la forza.'],
  ['Una forza vale 10 N per 3 s e poi −10 N per 3 s. Δp?', 'Zero. Ma nel frattempo il corpo si è spostato.'],
  ['Salti giù da un muretto: perché pieghi le ginocchia?', 'Allunghi il tempo di arresto: stessa Δp, forza più piccola.']]]
] },

'c8-4': { domanda: 'Nello spazio non c’è niente su cui spingere. Allora come accelera un razzo?', pezzi: [
 ['p', 'Spinge sul suo stesso gas. Lo butta indietro, e il gas butta avanti lui. È un rinculo continuo: ogni istante spara un pezzettino.'],
 ['h', 'Perché F = ma non va bene così com’è'],
 ['p', 'F = ma vale per un sistema con sempre gli stessi punti. Se la massa entra o esce, scegli un istante, prendi <b>razzo più il gas che sta per uscire</b> (quello sì è chiuso) e fai il bilancio di P fra t e t + dt.'],
 ['passi', 'Il razzo, senza forze esterne', [['prima: M v', 'dM è la variazione di massa del razzo: <b>negativa</b>'], ['dopo: (M + dM)(v + dv) + (−dM)(v − u)', 'il gas è uscito a u rispetto al razzo, all’indietro: da terra v − u'], ['0 = M dv + u dM', 'sviluppi e butti dM · dv, che è trascurabile'], ['dv = −u ' + fr('dM', 'M'), 'variabili separate'], ['Δv = u ln ' + fr('M_i', 'M_f'), 'integri']]],
 ['f', 'M ' + fr('dv', 'dt') + ' = F_{est} + spinta, &nbsp; spinta = u |' + fr('dM', 'dt') + '|', [['u', 'velocità del gas <b>rispetto al razzo</b> (appunti). Nel libro u è da terra e scrive u − v: stessa cosa'], ['F_{est}', 'peso, aria'], ['per partire da terra', 'la spinta deve superare Mg']]],
 ['es', 'quanto carburante (numeri inventati)', 'Gas a 3000 m/s. Massa finale un quarto di quella iniziale. Δv?', [
  'ln 4 = 1,3863.',
  'Δv = 3000 · 1,3863 = 4159 m/s.'],
  '4,16 km/s: più veloce del gas stesso, e non c’è niente di strano.'],
 ['fig', figRazzo(), 'Il logaritmo è crudele: per raddoppiare la velocità non basta raddoppiare il carburante. Da qui i razzi a stadi, che buttano via i serbatoi vuoti.'],
 ['p', 'Quanto in fretta bruci non conta per Δv, se sei lontano da tutto. In salita contro la gravità invece sì: perdi g · t, quindi conviene fare presto.'],
 ['h', 'La regola generale'],
 ['f', 'm ' + fr('d' + V('v'), 'dt') + ' = ' + V('F') + '<sub>est</sub> + ' + fr('dm', 'dt') + ' ' + V('u'), [['dm/dt', 'positivo se la massa entra, negativo se esce'], [V('u'), 'velocità della materia che passa, <b>rispetto al corpo</b>'], ['se u = 0', 'nessuna spinta: la materia aveva già la velocità del corpo']]],
 ['tab', ['Caso', 'u', 'Effetto'], [['razzo', 'indietro, esce', 'spinta avanti'], ['pioggia dritta in un vagone', 'indietro, entra', 'frena'], ['sabbia che cola da un buco', '0', 'niente']]],
 ['h', 'Getti e nastri'],
 ['p', 'Qui è più semplice ragionare al secondo: forza = <b>massa al secondo per quanto cambia la sua velocità</b>.'],
 ['es', 'il getto sul muro (numeri inventati)', '5 kg/s d’acqua a 12 m/s contro un muro, poi cola giù. Forza?', [
  'La velocità verso il muro passa da 12 a 0: 5 · 12 = 60 N.',
  'Se rimbalzasse indietro uguale: 5 · 24 = 120 N.'],
  '60 N.'],
 ['es', 'il nastro (numeri inventati)', 'Su un nastro a 1,5 m/s cadono 20 kg/s di sabbia. Forza e potenza per tenerlo a velocità costante?', [
  'F = 20 · 1,5 = 30 N.',
  'P = 30 · 1,5 = 45 W.',
  'Energia cinetica data alla sabbia al secondo: ½ · 20 · 1,5² = 22,5 W.'],
  '30 N e 45 W. Metà della potenza va in calore, mentre la sabbia striscia prima di prendere velocità.'],
 ['fig', figNastro(), 'Il nastro non accelera, eppure serve una forza: serve alla sabbia nuova, che arriva senza velocità orizzontale.'],
 ['h', 'La corda sulla bilancia'],
 ['p', 'Una corda che cade su un piatto pesa due volte: per la parte <b>già ferma</b> (il suo peso) e per quella che <b>si sta fermando</b>, che ogni secondo consegna λv · v di quantità di moto. Sotto metti v in funzione di quanta ne è caduta e hai la lettura. Il risultato sorprende: prova prima da solo.'],
 ['err', 'Scrivere F = d(mv)/dt per il razzo da solo, come se fosse un punto con m che cambia: dimentichi la quantità di moto che si porta via il gas. E sbagliare il segno di dM: se il razzo si alleggerisce, dM è negativa.'],
 ['ricorda', ['Il bilancio fra t e t + dt, scritto da zero.', 'Δv = u ln(M_i/M_f) e la spinta.', 'Perché per raddoppiare Δv il rapporto delle masse va al quadrato.', 'Forza di un getto che si ferma o che rimbalza.', 'I due contributi della corda che cade.']],
 ['prova', [
  ['Vagone aperto senza attrito sotto la pioggia verticale. Poi smette e apri un buco sotto. Velocità?', 'Cala finché piove. Quando svuoti non torna su: resta quella.'],
  ['Il gas esce a 3000 m/s dal razzo che va già a 5000. Da terra, il gas dove va?', 'In avanti a 2000 m/s. Spinge lo stesso: conta la velocità relativa.'],
  ['Una spinta di 1000 N con gas a 2500 m/s: quanti kg al secondo?', '0,4 kg/s.']]]
] },

'c8-5': { domanda: 'Una biglia ne colpisce una ferma. Sai le masse e la velocità. Puoi dire come vanno dopo?', pezzi: [
 ['p', 'No, non ancora. P che si conserva dà <b>una</b> equazione e le incognite sono due. Devi sapere anche <b>che tipo di urto è</b>: palline d’acciaio e palline di pongo, con gli stessi numeri, finiscono in modo diverso.'],
 ['h', 'I tre tipi'],
 ['tab', ['Urto', 'Energia', 'e'], [['elastico', 'K si conserva', '1'], ['parzialmente anelastico', 'ne perdi una parte', 'fra 0 e 1'], ['totalmente anelastico', 'restano attaccati: perdita massima', '0']]],
 ['f', 'm₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′<br>v₂′ − v₁′ = e (v₁ − v₂)', [['e', 'coefficiente di restituzione: quanto si allontanano rispetto a quanto si avvicinavano'], ['v', 'con il <b>segno</b>, lungo un asse'], ['ipotesi', 'impulsi esterni trascurabili lungo l’asse']]],
 ['p', 'Due equazioni di primo grado: risolvi sempre così, qualunque sia il tipo.'],
 ['h', 'Da dove viene la seconda, se è elastico'],
 ['passi', 'Dal quadrato alla retta', [['m₁(v₁ − v₁′) = m₂(v₂′ − v₂)', 'P, raccogliendo le masse'], ['m₁(v₁² − v₁′²) = m₂(v₂′² − v₂²)', 'K, senza gli ½'], ['v₁ + v₁′ = v₂ + v₂′', 'dividi: differenza di quadrati. Puoi, se un urto c’è stato davvero'], ['v₂′ − v₁′ = v₁ − v₂', 'la velocità relativa si <b>ribalta</b>']]],
 ['f', 'v₁′ = ' + fr('(m₁ − m₂)v₁ + 2m₂v₂', 'm₁ + m₂') + '<br>v₂′ = ' + fr('(m₂ − m₁)v₂ + 2m₁v₁', 'm₁ + m₂'), [['masse uguali', 'si scambiano le velocità'], ['m₂ enorme e ferma', 'v₁′ = −v₁: è un muro'], ['m₁ enorme, m₂ ferma', 'm₂ parte a 2v₁']]],
 ['h', 'Il modo furbo: mettersi nel CM'],
 ['p', 'Visto dal centro di massa ogni urto è banale: i due arrivano da parti opposte, e dopo ripartono con <b>−e volte</b> la velocità che avevano. Poi riaggiungi v_{CM}.'],
 ['es', 'un urto, tre finali (numeri inventati)', '2 kg a 6 m/s contro 4 kg fermi. Trova le velocità con e = 1, 0,5 e 0.', [
  'v_{CM} = 2 · 6/6 = 2 m/s. Nel CM: 4 e −2.',
  'e = 1: −4 e 2, più 2: −2 e 4 m/s.',
  'e = 0,5: −2 e 1, più 2: 0 e 3 m/s.',
  'e = 0: 0 e 0, più 2: 2 e 2 m/s.'],
  'Controllo di P ogni volta: −4 + 16, 0 + 12, 4 + 8. Sempre 12.'],
 ['fig', figUrti(), 'Stessa partenza, tre finali. In alto dopo la riga il primo rimbalza, in mezzo si ferma, sotto restano attaccati.'],
 ['fig', figMondo(), 'L’urto elastico visto nel tempo. Le strade dei due corpi hanno uno spigolo, quella del centro di massa no.'],
 ['h', 'Quanta energia si perde'],
 ['f', 'ΔK = −½ μ v_{rel}² (1 − e²)<br>μ = ' + fr('m₁m₂', 'm₁ + m₂'), [['μ', 'massa ridotta, <b>non</b> un attrito'], ['v_{rel}', 'velocità relativa prima dell’urto'], ['½μv_{rel}²', 'è K_{rel}: il massimo che si può perdere']]],
 ['p', 'Il massimo, non tutta: ½Mv_{CM}² è bloccata da P. Con e = 0 perdi tutta la K_{rel} e nient’altro. Qui μ = 8/6 = 1,33 kg e K_{rel} = ½ · 1,333 · 36 = 24 J sui 36 di partenza. Con e = 0,5 ne perdi 24 · 0,75 = 18.'],
 ['p', 'Contro il pavimento è tutto più corto: v′ = ev, quindi l’altezza diventa e² volte. Una palla che da 1 m risale a 0,64 m ha e = √0,64 = 0,8.'],
 ['p', 'Molti urti in fila: li fai <b>uno per volta</b>, il finale di uno è la partenza del successivo. E controlla se si riprendono: succede se quello dietro va più veloce.'],
 ['err', 'Usare la conservazione di K senza che il testo dica «elastico». Oppure perdere un segno: se si vengono incontro, uno dei due è negativo, e v_{rel} è la <b>somma</b> dei moduli.'],
 ['ricorda', ['Le due equazioni, valide per ogni e.', 'La dimostrazione che la velocità relativa si ribalta.', 'I casi limite: masse uguali, muro, corpo pesantissimo.', 'Perché attaccati = perdita massima (König).', 'La formula dell’energia persa.', 'e dal rimbalzo a terra.']],
 ['prova', [
  ['Due corpi uguali a +5 e −5 m/s, urto totalmente anelastico. Quanta energia resta?', 'Zero: v_{CM} = 0, era tutta K_{rel}.'],
  ['Racchetta pesante a 20 m/s contro pallina ferma, elastico. La pallina?', 'Parte a circa 40: vista dalla racchetta rimbalza a 20, più i 20 della racchetta.'],
  ['Urto elastico: il primo si ferma. Che cosa sai?', 'Masse uguali, se il secondo era fermo.']]]
] },

'c8-6': { domanda: 'A biliardo prendi la palla di taglio. Perché le due escono a L?', pezzi: [
 ['p', 'Non è bravura, è Pitagora. Con masse uguali, urto elastico e una ferma, le due velocità finali sono sempre perpendicolari. (Sul tavolo vero le palle rotolano, e l’angolo viene un po’ diverso.)'],
 ['h', 'P è un vettore: due equazioni'],
 ['f', 'x: m₁v_{1x} + m₂v_{2x} = m₁v_{1x}′ + m₂v_{2x}′<br>y: m₁v_{1y} + m₂v_{2y} = m₁v_{1y}′ + m₂v_{2y}′', [['consiglio', 'asse x lungo la velocità di arrivo: con il bersaglio fermo la somma in y fa zero']]],
 ['p', 'Conta le incognite. Dopo l’urto sono quattro (due per corpo). Se restano attaccati diventano due: risolto. Se è elastico hai tre equazioni e <b>ne manca una</b>: come si sono toccati. Te la danno come un angolo, o come punto di contatto.'],
 ['es', 'attaccati (numeri inventati)', '1 kg a 4 m/s lungo x, 2 kg a 1,5 m/s lungo y, si agganciano.', [
  'P = (4, 3) kg·m/s, modulo 5.',
  'v = 5/3 = 1,67 m/s, a 36,9° da x.',
  'K: 8 + 2,25 = 10,25 J prima; ½ · 3 · 1,667² = 4,17 J dopo.'],
  '1,67 m/s a 36,9°, persi 6,08 J.'],
 ['h', 'L’angolo retto'],
 ['passi', 'Masse uguali, elastico, bersaglio fermo', [[V('v') + '<sub>1</sub> = ' + V('v') + '′<sub>1</sub> + ' + V('v') + '′<sub>2</sub>', 'P, con m semplificata: un triangolo'], ['v₁² = v₁′² + v₂′²', 'K: è Pitagora per lo stesso triangolo'], [V('v') + '′<sub>1</sub> · ' + V('v') + '′<sub>2</sub> = 0', 'quindi fra le due ci sono 90°, salvo l’urto in pieno dove una resta ferma']]],
 ['fig', figTriangolo(), 'Il triangolo delle p vale sempre. L’angolo retto solo con le tre condizioni insieme.'],
 ['h', 'Dove si toccano decide tutto'],
 ['p', 'Due dischi lisci si spingono solo lungo la <b>retta dei centri</b> nel momento del contatto. Quindi il bersaglio fermo parte proprio in quella direzione. E lungo la retta dei centri è un normale urto in una dimensione; di traverso non cambia niente per nessuno.'],
 ['ul', ['Asse n lungo la retta dei centri, asse t di traverso.', 'Lungo t: ognuno tiene la sua velocità.', 'Lungo n: le due equazioni della pagina scorsa, con e.', 'Ricomponi.']],
 ['p', 'Con la stessa idea tratti il rimbalzo su un piano liscio inclinato: n è la perpendicolare al piano.'],
 ['h', 'Il riferimento del centro di massa'],
 ['p', 'Visto dal CM, prima e dopo, le due p sono <b>opposte</b>. Se è elastico i moduli non cambiano: l’urto non fa altro che <b>girare</b> la linea lungo cui si muovono. Di quanto, dipende dal contatto.'],
 ['es', 'giriamo di 90° (numeri inventati)', '1 kg a 3 m/s contro 2 kg fermi, elastico. Nel CM la direzione gira di 90°. Velocità da terra?', [
  'v_{CM} = 3/3 = 1 m/s lungo x. Nel CM: 2 e −1.',
  'Girate: (0, 2) e (0, −1). Aggiungi (1, 0).',
  'Da terra: (1, 2), modulo √5 = 2,24, a 63,4°; e (1, −1), modulo 1,41, a −45°.'],
  'Controllo K: ½ · 1 · 5 + ½ · 2 · 2 = 2,5 + 2 = 4,5 J, come ½ · 1 · 3².'],
 ['fig', figCM2D(), 'Le punte delle velocità finali stanno su due cerchi. L’urto sceglie il punto, la conservazione sceglie il raggio.'],
 ['p', 'Da questo disegno si risponde anche alla domanda «di quanto può deviare al massimo?»: se la freccia di v_{CM} è più lunga del raggio del cerchio, certi angoli da terra non si possono raggiungere, e il limite è la <b>tangente</b>. Succede quando chi arriva è più pesante del bersaglio. Un camion non lo fai tornare indietro.'],
 ['err', 'Sommare i moduli: 4 + 3 non fa 7 se sono perpendicolari, fa 5. Scrivere «K lungo x»: l’energia è un numero solo, non ha componenti. E usare la regola dei 90° con masse diverse.'],
 ['ricorda', ['Quante equazioni e quante incognite, nei due casi.', 'La dimostrazione dei 90° e le sue tre condizioni.', 'Retta dei centri: che cosa succede lungo n e lungo t.', 'Che cosa fa un urto elastico visto dal CM.', 'Perché esiste una deviazione massima se chi arriva è più pesante.']],
 ['prova', [
  ['Masse uguali, elastico, bersaglio fermo. Una esce a 30° da x. L’altra?', 'A 60° dall’altra parte.'],
  ['Una bomba ferma si divide in tre pezzi. Le tre velocità stanno in un piano?', 'Sì: la somma delle p è zero, e tre vettori con somma zero stanno in un piano.'],
  ['Perché con masse uguali non puoi far rimbalzare indietro la tua palla?', 'Visto dal CM il raggio è uguale a v_{CM}: da terra al massimo arrivi a 90°, dove ti fermi.']]]
] },

'c8-7': { domanda: 'Un blocco scende da 80 cm, si attacca a un altro tre volte più pesante e risalgono insieme. Fin dove?', pezzi: [
 ['p', 'A 5 cm. Se avessi usato l’energia dall’inizio alla fine avresti detto 20, sbagliando di quattro volte. In mezzo c’è un urto, e lì l’energia si perde. Il problema va <b>spezzato</b>.'],
 ['h', 'Un film a scene'],
 ['tab', ['Scena', 'Che cosa usi', 'Perché'], [['scende o sale, liscio', 'energia', 'il peso è conservativo; P non si conserva'], ['urto, brevissimo', 'P', 'le forze esterne finite non hanno tempo; l’energia si perde'], ['tratto con attrito', 'ΔE = −μ_d N s', 'P non si conserva'], ['urto elastico', 'P <b>e</b> K', 'te lo deve dire il testo']]],
 ['idea', 'Il collegamento fra una scena e l’altra è sempre lo stesso: la <b>velocità</b> finale di una è quella iniziale della prossima.'],
 ['es', 'i tre stadi (numeri inventati)', '1 kg scende da 0,80 m, si attacca a 3 kg fermi, risalgono. Altezza?', [
  'Discesa: v = √(2 · 9,81 · 0,80) = 3,96 m/s.',
  'Urto: 1 · 3,962 = 4 · v′, v′ = 0,990 m/s.',
  'Salita: h = 0,9905²/(2 · 9,81) = 0,050 m.'],
  '5 cm. In lettere: h · (m/(m + M))², cioè 0,80/16.'],
 ['fig', figStadi(), 'Ogni scena ha la sua legge. L’energia non passa intatta attraverso la seconda.'],
 ['p', 'Il pendolo balistico è questo: misuri quanto sale e torni indietro fino alla velocità del proiettile. Durante l’urto il filo è verticale, quindi la tensione non dà niente in orizzontale e P_x si conserva. Dopo non più.'],
 ['h', 'Vincoli che si muovono'],
 ['p', 'Un corpo su una rampa <b>libera di scorrere</b>. La normale adesso fa lavoro sul corpo, perché la rampa si sposta. Ma fa il lavoro opposto sulla rampa: sul sistema intero sparisce. Quindi, se è tutto liscio, hai due leggi che valgono <b>insieme</b> per tutto il moto:'],
 ['f', 'P_x totale costante &nbsp; ed &nbsp; energia totale costante', [['P_x', 'niente da fuori in orizzontale. P_y no'], ['energia', 'somma dei due corpi, velocità viste da terra']]],
 ['es', 'lo scivolo libero (numeri inventati)', 'Corpo da 1 kg, fermo in cima a uno scivolo da 3 kg alto 0,80 m e libero di scorrere. In fondo il corpo esce orizzontale. Velocità?', [
  'P_x = 0: 1 · v = 3 · V.',
  'Energia: 1 · 9,81 · 0,80 = ½v² + ½ · 3 · V². Con V = v/3: ½v² (1 + 1/3) = 7,848.',
  'v = √(2 · 7,848 · 0,75) = 3,43 m/s; V = 1,14 m/s.'],
  '3,43 e 1,14 m/s. Con lo scivolo fisso sarebbero 3,96: una parte dell’energia l’ha presa lui.'],
 ['fig', figCuneo(), 'Il corpo va avanti, lo scivolo indietro. Le quantità di moto orizzontali sono opposte.'],
 ['p', '<b>Il punto più alto su un vincolo mobile.</b> Quando il corpo che sale sulla rampa è al massimo, non è fermo: è fermo <b>rispetto alla rampa</b>. I due hanno la stessa velocità, e per P è quella del CM. Con questa frase risolvi metà della scheda.'],
 ['h', 'Urto contro un corpo inclinato e libero'],
 ['p', 'Una palla rimbalza su un cuneo liscio che può scorrere. Le equazioni giuste sono tre:'],
 ['ul', ['<b>Per la palla, lungo la superficie</b>: la sua velocità non cambia, perché il cuneo spinge solo lungo la perpendicolare.', '<b>Per il sistema, in orizzontale</b>: P_x si conserva.', '<b>Tipo di urto</b>: K se è elastico, oppure e lungo la perpendicolare.']],
 ['p', 'Non usare P_y: il pavimento sotto il cuneo dà un colpo anche lui.'],
 ['h', 'Fili che si tendono di colpo'],
 ['p', 'Se un filo lento si tende all’improvviso, la tensione è impulsiva <b>lungo il filo</b>. La velocità lungo il filo si annulla (se l’altro capo è fisso), quella di traverso resta. È un altro stadio, e anche lì si perde energia.'],
 ['err', 'Un’unica conservazione dell’energia dall’inizio alla fine. E dire che nel punto più alto la velocità è zero, quando sotto c’è un carrello che si muove.'],
 ['ricorda', ['Che cosa si conserva in ciascuna scena e perché.', 'Perché la tensione del pendolo non disturba l’urto.', 'Le due leggi con un vincolo mobile liscio.', 'La condizione nel punto più alto su una rampa libera.', 'Le tre equazioni della palla sul cuneo.']],
 ['prova', [
  ['Il blocco che si attacca pesa quanto quello fermo. Quanto risalgono, in frazione di h?', 'Un quarto: (1/2)².'],
  ['Nell’urto dei due blocchi, quanta energia si perde in frazione?', 'M/(m + M): con 1 e 3 kg, tre quarti.'],
  ['Scivolo libero fra due pareti alte uguali, tutto liscio, si parte fermi. Sull’altro lato risale alla stessa altezza?', 'Sì: in cima hanno la stessa velocità, che per P è zero, quindi tutta l’energia è di nuovo quota.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
