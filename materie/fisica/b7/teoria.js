/* Teoria del Blocco 7 di fisica · capitolo 9 (corpo rigido: rotazioni, momento d'inerzia, equilibrio, energia). Fonti: lezioni del prof (libro delle lezioni,
 * p. 197-218), appunti di Edoardo p. 25-27, Tipler cap. 9 e 12. Testi, disegni ed esempi scritti da capo: gli esempi con "numeri inventati" non vengono dalle schede.
 * Ricalcoli in tests/teoria_fisica_b7_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, V = T.vet, fr = T.fr, s = T.scritta, C = T.C, G = T.grafico, L = T.linea, F = T.freccia, P = T.palla, via = T.via, arco = T.arco, suolo = T.suolo, cassa = T.cassa, R = Math.PI / 180;

function figRuota() {
 var o = [80, 104], q = 30 * R, u = [Math.cos(q), -Math.sin(q)], t = [-Math.sin(q), -Math.cos(q)], p = function (r, k) { return [o[0] + r * u[0] + k * t[0], o[1] + r * u[1] + k * t[1]]; }, f = function (r, k, c) { var a = p(r, 0), b = p(r, k); return F(a[0], a[1], b[0], b[1], c) + P(a[0], a[1], 4, C.tx); }, a = p(62, 0), c = p(12, 0), b = p(62, 40);
 return [T.svg(190, 190, 'Ruota che gira: due punti sullo stesso raggio, uno a metà e uno sul bordo; la velocità del secondo è il doppio.', arco(o[0], o[1], 62, 0, 360, C.mu, 0, 2) + L(o[0], o[1], a[0], a[1], C.mu, 1) + P(o[0], o[1], 3, C.tx) + f(31, 30, C.p) + f(62, 60, C.p) + s(80, 36, 'ωr/2', { a: 'end', c: C.p }) + s(118, 18, 'ωr', { c: C.p, b: 1 }) + s(80, 186, 'stesso ω, v diverse', { a: 'middle' })),
  T.svg(190, 190, 'Accelerazione di un punto del bordo: una parte lungo il cerchio e una verso il centro.', arco(o[0], o[1], 62, 0, 360, C.mu, 0, 2) + P(o[0], o[1], 3, C.tx) + F(a[0], a[1], b[0], b[1], C.s) + F(a[0], a[1], c[0], c[1], C.d) + P(a[0], a[1], 4, C.tx) + s(130, 34, 'a_t = αr', { c: C.s }) + s(80, 124, 'a_c = ω²r', { a: 'middle', c: C.d }) + s(80, 186, 'le due accelerazioni', { a: 'middle' }))];
}
function figFrenate() {
 return G({ h: 205, sx: 40, alt: 'Velocità angolare nel tempo da 40 radianti al secondo: con frenata costante si ferma a 5 secondi, con l’aria scende sempre più piano e non arriva a zero.', x: [0, 11, 't (s)'], y: [0, 46, 'ω (rad/s)'], tx: [[2.5, '2,5'], [5, '5'], [10, '10']], ty: [[20, '20'], [40, '40']], curve: [{ f: function (t) { return 40 - 8 * t; }, da: 0, a: 5, c: C.d }, { f: function (t) { return 40 / (1 + 0.4 * t); }, da: 0, a: 10, c: C.p }], seg: [[0, 20, 2.5, 20, C.mu, 1], [2.5, 0, 2.5, 20, C.mu, 1]], punti: [[2.5, 20, C.tx]], testi: [[3.2, 29, 'α costante: una retta', { c: C.d }], [5.6, 16, 'aria: α = −cω²', { c: C.p }]] });
}
function figAnello() {
 var f = function (t, alt, d, x) { return T.svg(190, 160, alt, d + P(95, 78, 3, C.tx) + s(95, 16, t, { a: 'middle', b: 1 }) + s(95, 152, x, { a: 'middle', c: C.ok, b: 1 })); };
 return [f('anello', 'Anello: tutta la massa sta alla distanza R dall’asse.', '<circle cx="95" cy="78" r="48" fill="none" stroke="' + C.p + '" stroke-width="9"/>' + F(95, 78, 141, 78, C.mu) + s(114, 71, 'R', {}), 'I = MR²'),
  f('disco pieno', 'Disco pieno con la stessa massa: una parte sta vicino all’asse e conta poco.', '<circle cx="95" cy="78" r="52" fill="' + C.p + '" fill-opacity="0.35" stroke="' + C.p + '" stroke-width="2"/>' + F(95, 78, 146, 78, C.tx) + s(114, 71, 'R', {}), 'I = ½MR²')];
}
function figSteiner() {
 return G({ h: 215, sx: 48, alt: 'Momento d’inerzia di un’asta al variare della posizione dell’asse: una parabola, minima al centro con un dodicesimo e massima agli estremi con un terzo.', x: [-0.55, 0.62, 'asse in'], y: [0, 0.4, 'I / ML²'], tx: [[-0.5, '−L/2'], [0, 'CM'], [0.5, 'L/2']], ty: [[1 / 12, '1/12'], [1 / 3, '1/3']], curve: [{ f: function (x) { return 1 / 12 + x * x; }, da: -0.5, a: 0.5, c: C.p }], seg: [[-0.55, 1 / 12, 0.55, 1 / 12, C.mu, 1], [0.35, 1 / 12, 0.35, 1 / 12 + 0.1225, C.s, 0]], punti: [[0, 1 / 12, C.ok], [-0.5, 1 / 3, C.d], [0.5, 1 / 3, C.d]], testi: [[0.37, 0.12, 'd²', { c: C.s, b: 1 }], [-0.2, 0.25, 'I = I_{CM} + Md²', {}]] });
}
function figBraccio() {
 var o = [44, 92], a = [204, 92], q = 50 * R, h = 160 * Math.cos(q), f = [a[0] - h * Math.cos(q), a[1] + h * Math.sin(q)], w = 8, u = [Math.cos(q), -Math.sin(q)], n = [-Math.sin(q), -Math.cos(q)];
 return T.svg(330, 200, 'Forza applicata in un punto di una porta vista dall’alto: il braccio è la perpendicolare calata dall’asse sulla retta della forza.', L(o[0], o[1], a[0], a[1], C.tx, 0, 5) + L(a[0], a[1], f[0] - 14 * u[0], f[1] - 14 * u[1], C.mu, 1) + L(a[0], a[1], 262, 92, C.mu, 1) + L(o[0], o[1], f[0], f[1], C.ok, 0, 2.5) + L(f[0] + w * u[0], f[1] + w * u[1], f[0] + w * (u[0] + n[0]), f[1] + w * (u[1] + n[1]), C.ok) + L(f[0] + w * (u[0] + n[0]), f[1] + w * (u[1] + n[1]), f[0] + w * n[0], f[1] + w * n[1], C.ok) + F(a[0], a[1], a[0] + 74 * u[0], a[1] + 74 * u[1], C.d) + arco(a[0], a[1], 26, 0, 50, C.s) + P(o[0], o[1], 6, C.s) + P(a[0], a[1], 4, C.tx) + s(44, 76, 'asse', { a: 'middle', c: C.s }) + s(124, 82, 'r', { a: 'middle' }) + s(258, 40, 'F', { c: C.d, b: 1 }) + s(236, 82, 'β', { c: C.s }) + s(166, 176, 'braccio b = r sin β', { c: C.ok }));
}
function figArgano() {
 return [T.svg(190, 190, 'Forze sul tamburo: il momento del motore da una parte, la tensione della fune dall’altra.', '<circle cx="80" cy="84" r="42" fill="' + C.p + '" fill-opacity="0.2" stroke="' + C.p + '" stroke-width="2"/>' + P(80, 84, 4, C.tx) + arco(80, 84, 56, 60, 150, C.s, 0, 2.5) + F(35.5, 50, 29.5, 61, C.s) + F(122, 84, 122, 146, C.d) + s(80, 16, 'motore τ', { a: 'middle', c: C.s }) + s(130, 136, 'T', { c: C.d, b: 1 }) + s(80, 182, 'τ − TR = Iα', { a: 'middle' })),
  T.svg(190, 190, 'Forze sul carico: tensione in su, peso in giù.', cassa(70, 74, 50, 40, 'm') + F(95, 74, 95, 24, C.d) + F(95, 114, 95, 154, C.s) + F(140, 112, 140, 74, C.p) + s(104, 38, 'T', { c: C.d, b: 1 }) + s(104, 148, 'mg', { c: C.s, b: 1 }) + s(150, 98, 'a', { c: C.p, b: 1 }) + s(95, 182, 'T − mg = ma', { a: 'middle' }))];
}
function figNormale() {
 var f = function (x, k, n, t) { return cassa(x - 26, 40, 52, 92) + F(x, 86, x, 118, C.s) + F(x + n, 172, x + n, 136, C.d) + (k ? F(x - 28 - k, 58, x - 28, 58, C.p) : '') + s(x, 24, t, { a: 'middle', g: 13 }); };
 return T.svg(330, 196, 'Cassa spinta sempre di più: la normale si sposta dal centro della base verso lo spigolo, e quando ci arriva la cassa sta per ribaltarsi.', suolo(6, 326, 133) + f(48, 0, 0, 'ferma') + f(162, 22, 12, 'spinta piano') + f(282, 46, 26, 'al limite') + s(48, 190, 'N', { a: 'middle', c: C.d, b: 1 }) + s(174, 190, 'N', { a: 'middle', c: C.d, b: 1 }) + s(308, 190, 'N', { a: 'middle', c: C.d, b: 1 }));
}
function figScala() {
 var a = [66, 36], b = [152, 185], m = [109, 110.5];
 return T.svg(330, 205, 'Scala appoggiata a un muro liscio: il muro spinge in orizzontale, il pavimento regge il peso e l’attrito tiene il piede.', L(60, 14, 60, 187, C.mu, 0, 4) + suolo(60, 250, 187) + L(a[0], a[1], b[0], b[1], C.tx, 0, 5) + F(a[0] + 4, a[1], 118, a[1], C.p) + F(m[0], m[1], m[0], m[1] + 50, C.s) + F(b[0] + 4, 184, b[0] + 4, 118, C.d) + F(b[0], 180, 100, 180, C.ok) + P(m[0], m[1], 4, C.s) + s(124, 40, 'R del muro', { c: C.p }) + s(102, 144, 'mg', { a: 'end', c: C.s }) + s(166, 132, 'N', { c: C.d, b: 1 }) + s(94, 176, 'f', { a: 'end', c: C.ok, b: 1 }) + s(200, 70, 'orizzontale:', {}) + s(200, 88, 'R = f', {}) + s(200, 112, 'verticale:', {}) + s(200, 130, 'N = mg', {}));
}
function figGara() {
 var r = function (y, n, k, t) { return s(8, y + 17, n, {}) + '<rect x="98" y="' + y + '" width="' + 150 * k + '" height="24" fill="' + C.p + '" fill-opacity="0.75"/><rect x="' + (98 + 150 * k) + '" y="' + y + '" width="' + 150 * (1 - k) + '" height="24" fill="' + C.d + '" fill-opacity="0.75"/>' + s(258, y + 17, t, { b: 1 }); };
 return T.svg(330, 178, 'Come si divide l’energia di chi rotola: la sfera ne usa cinque settimi per avanzare, il disco due terzi, l’anello solo metà.', s(98, 20, 'avanzare', { c: C.p }) + s(248, 20, 'girare', { c: C.d, a: 'end' }) + r(34, 'sfera', 5 / 7, 'prima') + r(78, 'cilindro', 2 / 3, 'secondo') + r(122, 'tubo', 0.5, 'ultimo') + s(165, 170, 'stessa altezza, stessa energia', { a: 'middle' }));
}
function figPerno() {
 return [T.svg(190, 190, 'Asta orizzontale appena lasciata: il perno regge solo un quarto del peso.', L(24, 80, 164, 80, C.tx, 0, 6) + P(24, 80, 6, C.s) + F(94, 84, 94, 144, C.s) + F(24, 72, 24, 57, C.d) + F(130, 84, 130, 116, C.p) + s(104, 138, 'mg', { c: C.s }) + s(34, 58, 'mg/4', { c: C.d, b: 1 }) + s(138, 112, 'a', { c: C.p, b: 1 }) + s(95, 182, 'appena lasciata', { a: 'middle' })),
  T.svg(190, 190, 'La stessa asta quando passa in basso: il perno regge due volte e mezzo il peso.', L(95, 82, 95, 164, C.tx, 0, 6) + F(95, 76, 95, 20, C.d) + P(95, 82, 6, C.s) + F(108, 122, 108, 150, C.s) + s(106, 34, '5mg/2', { c: C.d, b: 1 }) + s(118, 142, 'mg', { c: C.s }) + s(95, 184, 'nel punto più basso', { a: 'middle' }))];
}
function figGhiaccio() {
 var y = function (k) { return 100 - 70 * k; };
 return T.svg(330, 200, 'Asta sul ghiaccio colpita a un estremo, vista dall’alto: quell’estremo parte forte in avanti, il centro meno, l’altro estremo all’indietro.', L(130, 30, 130, 170, C.tx, 0, 6) + F(66, 30, 122, 30, C.d) + F(136, 30, 256, 30, C.p) + F(136, 100, 166, 100, C.p) + F(124, 170, 64, 170, C.p) + P(130, 100, 5, C.ok) + P(130, y(-1 / 3), 5, C.s) + s(60, 35, 'F', { a: 'end', c: C.d, b: 1 }) + s(264, 35, '4F/m', { c: C.p }) + s(174, 105, 'CM: F/m', { c: C.ok }) + s(142, 129, 'per ora fermo', { c: C.s }) + s(56, 175, '2F/m', { a: 'end', c: C.p }));
}
function figGuide() {
 var o = [50, 172], l = 136, f = function (q, c, w) { return L(o[0], o[1] - l * Math.cos(q * R), o[0] + l * Math.sin(q * R), o[1], c, 0, w); }, m = function (q) { return P(o[0] + l / 2 * Math.sin(q * R), o[1] - l / 2 * Math.cos(q * R), 5, C.ok); };
 return T.svg(330, 195, 'Asta che scivola con un estremo sul muro e uno sul pavimento: in tutte le posizioni il centro sta su un arco di cerchio centrato nell’angolo.', L(o[0], 20, o[0], o[1], C.mu, 0, 4) + suolo(o[0], 226, o[1]) + arco(o[0], o[1], l / 2, 0, 90, C.ok, 1, 2) + f(18, C.p, 3) + f(42, C.p, 3) + f(68, C.p, 3) + m(18) + m(42) + m(68) + L(o[0], o[1], o[0] + l / 2 * Math.sin(42 * R), o[1] - l / 2 * Math.cos(42 * R), C.s, 1) + P(o[0], o[1], 4, C.s) + s(196, 62, 'il centro sta', { c: C.ok }) + s(196, 80, 'a L/2 dall’angolo', { c: C.ok }) + s(36, 178, 'O', { a: 'middle', c: C.s, b: 1 }));
}

SITO.teoria('fisica', 'b7', {
'c9': { filo: 'Finora un corpo era un punto. Adesso ha una forma e può girare. La buona notizia è che le formule sono quelle che conosci, con altri nomi: la massa diventa <b>momento d’inerzia</b>, la forza diventa <b>momento della forza</b>, F = ma diventa τ = Iα. La novità vera è una sola: conta <b>dove</b> spingi, non solo quanto. Libro, p. 197–218.' },

'c9-1': { domanda: 'Su una giostra tu stai sul bordo e un amico vicino al centro. Chi va più veloce?', pezzi: [
 ['p', 'Dipende da che cosa chiedi. Fate un giro nello stesso tempo, quindi l’<b>angolo</b> cresce uguale per tutti e due. Ma tu in quel giro fai molta più strada, quindi in metri al secondo vai più forte.'],
 ['p', 'Un corpo rigido è comodo proprio per questo: miliardi di punti con velocità diverse, e un solo numero che li descrive tutti.'],
 ['h', 'I tre numeri della rotazione'],
 ['f', 'ω = ' + fr('dθ', 'dt') + ' &nbsp; α = ' + fr('dω', 'dt') + ' = ω ' + fr('dω', 'dθ'), [['θ', 'angolo in <b>radianti</b>: arco diviso raggio'], ['ω', 'velocità angolare, rad/s'], ['α', 'accelerazione angolare, rad/s²'], ['ipotesi', 'corpo rigido, asse fisso, un verso scelto come positivo']]],
 ['p', 'La seconda forma di α è lo stesso passaggio di a = v dv/dx: serve quando il tempo non ti interessa.'],
 ['h', 'Dal giro alla strada'],
 ['f', 'v = ωr &nbsp; a_t = αr &nbsp; a_c = ω²r = ' + fr('v²', 'r'), [['r', 'distanza dall’<b>asse</b>, non dal centro del corpo'], ['a_t', 'lungo il cerchio: cambia quanto vai veloce'], ['a_c', 'verso l’asse: cambia la direzione. C’è anche se ω è costante'], ['totale', 'a = √(a_t² + a_c²), sono perpendicolari']]],
 ['fig', figRuota(), 'Raddoppi la distanza dall’asse e raddoppiano v, a_t e a_c. Gli angoli restano gli stessi.'],
 ['es', 'il seggiolino (numeri inventati)', 'Giostra che parte: a 2 m dall’asse, in un certo istante ω = 1,5 rad/s e α = 2 rad/s². Accelerazione?', [
  'a_t = 2 · 2 = 4 m/s².',
  'a_c = 1,5² · 2 = 4,5 m/s².',
  'a = √(4² + 4,5²) = 6,02 m/s².'],
  '6,02 m/s², un po’ in avanti e un po’ verso il centro.'],
 ['h', 'Quando α è costante'],
 ['tab', ['In linea', 'In rotazione'], [['v = v₀ + at', 'ω = ω₀ + αt'], ['x = x₀ + v₀t + ½at²', 'θ = θ₀ + ω₀t + ½αt²'], ['v² = v₀² + 2aΔx', 'ω² = ω₀² + 2αΔθ']]],
 ['es', 'la ventola che si spegne (numeri inventati)', 'Gira a 1200 giri al minuto e si ferma in 20 s con α costante. Quanti giri fa?', [
  'In rad/s: 1200 · 6,2832/60 = 125,7.',
  'Velocità media: metà di quella iniziale, 62,83 rad/s.',
  'Angolo: 62,83 · 20 = 1257 rad.',
  'Giri: 1257/6,2832 = 200.'],
  '200 giri. I giri si trovano alla fine: nelle formule solo radianti.'],
 ['h', 'Quando α cambia'],
 ['p', 'Le tre formule qui sopra non valgono più. Torni alla definizione e scegli la strada guardando <b>da che cosa dipende</b> α.'],
 ['tab', ['Conosci', 'Che cosa fai'], [['α(t)', 'integri: ω = ω₀ + ∫α dt'], ['α(ω)', 'separi: dω/α(ω) = dt'], ['α(θ)', 'usi ω dω = α dθ']]],
 ['es', 'frenata dall’aria (numeri inventati)', 'Una ventola parte da 40 rad/s e l’aria la frena con α = −cω², c = 0,01 (per radiante). Quando arriva a metà velocità?', [
  'Separi: dω/ω² = −c dt.',
  'Integri: 1/ω − 1/ω₀ = ct, cioè ω = ω₀/(1 + cω₀t).',
  'Metà quando cω₀t = 1: t = 1/(0,01 · 40) = 2,5 s.'],
  '2,5 s. Per dimezzare di nuovo ne servono altri 5: più va piano, meno l’aria frena.'],
 ['fig', figFrenate(), 'Le due frenate passano dallo stesso punto a 2,5 s, ma poi una si ferma e l’altra no.'],
 ['es', 'quando dipende dall’angolo (numeri inventati)', 'Un disco attaccato a un filo che si torce: α = −9θ, passa da θ = 0 a 6 rad/s. Dove si ferma?', [
  'ω dω = −9θ dθ.',
  '½ω² − ½ · 6² = −½ · 9θ².',
  'Con ω = 0: θ² = 36/9 = 4.'],
  'A 2 rad. Poi torna indietro.'],
 ['h', 'Due cose in più'],
 ['p', '<b>ω è un vettore</b> lungo l’asse: chiudi le dita della mano destra nel verso del giro e il pollice te lo indica. Con lui ' + V('v') + ' = ' + V('ω') + ' × ' + V('r') + '. Gli angoli grandi invece vettori non sono: gira un libro di 90° attorno a un asse e poi a un altro, rifallo nell’ordine opposto e finisce orientato diversamente (libro, p. 198).'],
 ['p', '<b>Rotolare senza strisciare</b> vuol dire che il punto che tocca terra in quell’istante è fermo. Da qui v_{CM} = ωR. Il punto più alto va al doppio, 2ωR (libro, p. 206–207; il segno dipende dal verso che scegli per ω).'],
 ['err', 'Usare i giri o i gradi in v = ωr. E usare le formule con α costante quando il testo ti dà α che dipende da qualcosa.'],
 ['ricorda', ['Definizioni di ω e α, con la forma ω dω/dθ.', 'v, a_t, a_c di un punto e la loro direzione.', 'Le tre formule con α costante e la loro ipotesi.', 'Che strada prendi per α(t), α(ω), α(θ).', 'La condizione di rotolamento.']],
 ['prova', [
  ['Una ruota gira a velocità costante. Un punto del bordo accelera?', 'Sì: a_t è zero ma a_c = ω²r no.'],
  ['La lancetta dei secondi: quanto vale ω?', 'Un giro in 60 s: 6,2832/60 = 0,105 rad/s.'],
  ['Un’auto va a 20 m/s. A che velocità si muove, da terra, il punto più alto del pneumatico? E quello in basso?', '40 m/s e zero, se non slitta.']]]
] },

'c9-2': { domanda: 'Prendi una scopa e falla roteare: è più facile tenendola a metà o da un’estremità?', pezzi: [
 ['p', 'A metà, e la differenza si sente. La scopa è la stessa e la massa pure. Quello che cambia è <b>quanto lontano dall’asse</b> sta la massa: tenendola da un’estremità, l’altra deve fare un giro enorme e quindi andare fortissimo.'],
 ['h', 'Da dove viene'],
 ['passi', 'Energia di un corpo che gira', [['K = Σ ½ m_i v_{i}²', 'sommi l’energia di tutti i pezzetti'], ['v_{i} = ω r_{i}', 'ω è lo stesso per tutti'], ['K = ½ (Σ m_i r_{i}²) ω²', 'ω esce dalla somma: resta un numero che dipende solo da corpo e asse']]],
 ['f', 'I = Σ m_i r_{i}² = ∫ r² dm', [['r', 'distanza dall’<b>asse</b>'], ['kg·m²', 'unità'], ['dm', 'λ dx per una sbarra, σ dA per una lastra, ρ dV per un solido'], ['attento', 'non esiste «il» momento d’inerzia: esiste quello <b>rispetto a un asse</b>']]],
 ['p', 'Il quadrato fa tutto: sposti un pezzo al doppio della distanza e conta quattro volte.'],
 ['fig', figAnello(), 'Stessa massa e stesso raggio. Nel disco metà dell’inerzia sparisce, perché tanta massa sta vicino all’asse.'],
 ['h', 'I due conti da saper fare'],
 ['passi', 'Asta omogenea, asse al centro', [['dm = (M/L) dx', 'pezzetto lungo dx, a distanza x dall’asse'], ['I = (M/L) ∫ x² dx', 'da −L/2 a L/2'], ['I = (M/L) · 2(L/2)³/3', 'primitiva x³/3'], ['I = ML²/12', 'se parti da 0 e arrivi a L, l’asse è all’estremo e viene ML²/3']]],
 ['passi', 'Cilindro pieno, asse del cilindro', [['dm = ρ h 2πr dr', 'lo tagli a gusci: ogni guscio ha tutta la massa alla stessa r'], ['I = 2πρh ∫ r³ dr', 'r² della definizione per r del guscio, da 0 a R'], ['I = ½ πρh R⁴', 'primitiva r⁴/4'], ['I = ½ MR²', 'perché M = ρπR²h']]],
 ['p', 'Il trucco è sempre quello: <b>scegli pezzi che stanno tutti alla stessa distanza dall’asse</b>.'],
 ['tab', ['Corpo omogeneo', 'Asse', 'I'], [['anello o tubo sottile', 'il suo', 'MR²'], ['disco o cilindro', 'il suo', '½MR²'], ['cilindro cavo', 'il suo', '½M(R_e² + R_i²)'], ['asta', 'al centro', 'ML²/12'], ['asta', 'a un estremo', 'ML²/3'], ['lastra a × b', 'al centro, perp.', 'M(a² + b²)/12'], ['sfera piena', 'per il centro', '⅖MR²'], ['guscio sferico', 'per il centro', '⅔MR²']]],
 ['p', 'Nel cilindro cavo c’è un <b>più</b>, e sembra strano. Ma M è la massa che c’è davvero, senza il buco: a parità di M, più il buco è grande più la massa sta fuori. Con R_i = R_e torna l’anello.'],
 ['h', 'Spostare l’asse: Huygens–Steiner'],
 ['f', 'I = I_{CM} + M d²', [['I_{CM}', 'rispetto all’asse <b>parallelo</b> che passa per il centro di massa'], ['d', 'distanza fra i due assi'], ['quindi', 'fra tutti gli assi paralleli, quello per il CM dà il valore più piccolo']]],
 ['passi', 'Perché: l’energia vista in due modi', [['K = ½ I ω²', 'il corpo gira attorno all’asse a distanza d'], ['K = ½ M v_{CM}² + ½ I_{CM} ω²', 'König: moto del CM più moto attorno al CM'], ['v_{CM} = ω d', 'anche il CM fa un cerchio'], ['I = M d² + I_{CM}', 'uguagli e semplifichi ½ω²']]],
 ['fig', figSteiner(), 'Per l’asta: dal centro all’estremo I diventa quattro volte più grande. È la scopa della domanda.'],
 ['es', 'il pendolo con la palla (numeri inventati)', 'Sfera piena da 2 kg e raggio 0,1 m, appesa col centro a 0,5 m dal perno (filo leggero). Quanto vale I? Potevo trattarla come un punto?', [
  'Attorno al centro: 0,4 · 2 · 0,1² = 0,008 kg·m².',
  'Steiner: 2 · 0,5² = 0,5 kg·m².',
  'Totale: 0,508 kg·m².'],
  '0,508. Come punto sbagliavi dell’1,6%: ecco quando si può fare.'],
 ['h', 'Corpi fatti di pezzi'],
 ['p', 'I è una somma, quindi si somma pezzo per pezzo: tutti rispetto <b>allo stesso asse</b>. Un foro conta come un pezzo tolto, col segno meno.'],
 ['es', 'il martello (numeri inventati)', 'Manico da 0,5 kg lungo 0,6 m, testa da 2 kg (quasi un punto) in cima. I rispetto all’estremo che tieni in mano?', [
  'Manico: 0,5 · 0,6²/3 = 0,06 kg·m².',
  'Testa: 2 · 0,6² = 0,72 kg·m².'],
  '0,78 kg·m². Preso dalla testa resterebbe solo 0,06: tredici volte meno.'],
 ['p', 'Per i corpi <b>piatti</b> c’è una scorciatoia: I_z = I_x + I_y, con x e y nel piano e z perpendicolare, tutti per lo stesso punto. Viene da r² = x² + y². Per una sfera o un cilindro lungo non vale (libro, p. 200–202).'],
 ['err', 'Applicare Steiner fra due assi che non passano per il CM. Dall’estremo a un altro punto si passa <b>sempre</b> dal centro: prima togli Md², poi aggiungi quello nuovo.'],
 ['ricorda', ['Definizione di I e perché compare r².', 'Il conto dell’asta e quello del cilindro a gusci.', 'La tabella: almeno asta, disco, anello, sfera.', 'Steiner con la dimostrazione.', 'Additività, fori, assi perpendicolari: con le ipotesi.']],
 ['prova', [
  ['Una porta alta 2 m e una alta 1 m, stessa larghezza e stessa massa. Quale ha I maggiore rispetto ai cardini?', 'Uguale: conta solo la distanza dall’asse. L’altezza non c’entra.'],
  ['Un pattinatore chiude le braccia. Che cosa succede a I?', 'Diminuisce: la massa delle braccia si avvicina all’asse.'],
  ['Un uovo sodo e una sfera di ferro con la stessa massa: quale ha I minore?', 'La sfera di ferro: è più densa, quindi più piccola.']]]
] },

'c9-3': { domanda: 'Perché la maniglia sta dalla parte opposta ai cardini?', pezzi: [
 ['p', 'Prova a chiudere una porta spingendo vicino ai cardini: serve una forza assurda. La stessa spinta sulla maniglia la muove con un dito. Per far girare conta la forza, ma anche <b>quanto lontano</b> dall’asse la metti e <b>con che inclinazione</b>.'],
 ['h', 'Il momento di una forza'],
 ['f', 'τ = r F sin β = F b', [['r', 'dall’asse al punto dove spingi'], ['β', 'angolo fra ' + V('r') + ' e ' + V('F')], ['b', '<b>braccio</b>: distanza fra l’asse e la retta della forza'], ['segno', 'più se fa girare nel verso scelto, meno se al contrario'], ['N·m', 'unità; non si chiama joule']]],
 ['p', 'Due letture dello stesso numero: tieni tutto r e solo la parte di forza che gira, F sin β. Oppure tieni tutta F e solo il braccio. Usa quella che si vede meglio nel disegno.'],
 ['fig', figBraccio(), 'Se la retta della forza passa per l’asse, il braccio è zero: puoi spingere quanto vuoi, non gira.'],
 ['p', 'Il <b>peso</b> si tratta come se fosse tutto applicato nel centro di massa.'],
 ['h', 'La legge'],
 ['passi', 'Da F = ma a τ = Iα', [['F_{t} = m_i r_{i} α', 'per un pezzetto, lungo il suo cerchio'], ['r_{i} F_{t} = m_i r_{i}² α', 'moltiplichi per il raggio: compare il momento'], ['Σ τ = (Σ m_i r_{i}²) α', 'sommi tutti: α è comune'], ['Σ τ_{est} = I α', 'i momenti interni si annullano a coppie: forze opposte sulla stessa retta, stesso braccio']]],
 ['f', 'Σ τ_{est} = I α', [['ipotesi', 'corpo rigido, <b>asse fisso</b> (oppure asse per il CM: ultima pagina del blocco)'], ['I e τ', 'rispetto allo <b>stesso</b> asse'], ['forza del perno', 'braccio zero: qui non compare, ma c’è']]],
 ['es', 'la porta (numeri inventati)', 'Porta da 20 kg larga 0,9 m, spinta di 30 N perpendicolare. α se spingi sul bordo? E a 0,3 m dai cardini?', [
  'I = 20 · 0,9²/3 = 5,4 kg·m².',
  'Bordo: τ = 30 · 0,9 = 27 N·m, α = 27/5,4 = 5 rad/s².',
  'Vicino: τ = 30 · 0,3 = 9 N·m, α = 9/5,4 = 1,67 rad/s².'],
  '5 contro 1,67 rad/s²: un terzo del braccio, un terzo dell’effetto.'],
 ['h', 'Carrucole con massa'],
 ['p', 'Finora la fune aveva la stessa tensione dalle due parti. Era vero perché la carrucola non pesava. Se ha massa, qualcuno la deve far girare: può essere solo la <b>differenza</b> fra le due tensioni.'],
 ['f', '(T₁ − T₂) R = I α<br>a = α R', [['T₁', 'dalla parte verso cui gira'], ['a = αR', 'la fune <b>non slitta</b>: i due corpi e il bordo vanno insieme'], ['I → 0', 'T₁ = T₂, come prima']]],
 ['p', 'La ricetta: un corpo libero per ogni massa e uno per la carrucola, F = ma per chi trasla, τ = Iα per chi gira, a = αR per legarli. Positivo per tutti il verso in cui si muove il sistema.'],
 ['es', 'l’argano (numeri inventati)', 'Tamburo a disco da 10 kg e raggio 0,2 m. Un motore gli dà 15 N·m e solleva 5 kg. Accelerazione e tensione?', [
  'Tamburo: τ − TR = ½MR² α, e con α = a/R: τ/R − T = ½Ma.',
  'Carico: T − mg = ma. Sommi: τ/R − mg = (m + ½M)a.',
  'τ/R = 15/0,2 = 75 N; mg = 5 · 9,81 = 49,05 N.',
  'a = (75 − 49,05)/(5 + 5) = 2,595 m/s².',
  'T = 5 · (9,81 + 2,595) = 62,0 N.'],
  '2,60 m/s² e 62,0 N. Il tamburo «pesa» sul moto come mezza massa sua.'],
 ['fig', figArgano(), 'Sul tamburo ci sono anche peso e perno, ma passano per l’asse: braccio zero.'],
 ['h', 'Lavoro e potenza'],
 ['f', 'W = ∫ τ dθ &nbsp; P = τ ω', [['τ costante', 'W = τΔθ, con Δθ in radianti'], ['analogia', 'forza per spazio, forza per velocità']]],
 ['es', 'il motore (numeri inventati)', 'Un motore dà 100 N·m a 3000 giri al minuto. Che potenza?', [
  'ω = 3000 · 6,2832/60 = 314,2 rad/s.',
  'P = 100 · 314,2 = 31420 W.'],
  '31,4 kW.'],
 ['h', 'La scopa in equilibrio sulla mano'],
 ['p', 'Asta con il piede fermo, inclinata di poco (θ dalla verticale): il peso la fa cadere <b>di più</b>. mg(L/2) sin θ = ⅓mL² θ̈, cioè per angoli piccoli θ̈ = λ²θ con λ² = 3g/(2L).'],
 ['f', 'ẍ = λ² x &nbsp; → &nbsp; x = A e^{λt} + B e^{−λt}', [['segno più', 'non oscilla: scappa'], ['A e B', 'dalle condizioni iniziali; da fermo A = B = x₀/2']]],
 ['p', 'Con L = 1,2 m, λ = √(1,5 · 9,81/1,2) = 3,50 per secondo: da 1° a 10° ci mette circa 0,86 s. Un fiammifero, molto più corto, cade molto più in fretta: ecco perché la scopa la tieni e il fiammifero no.'],
 ['h', 'Fune su un cilindro bloccato'],
 ['p', 'Se la carrucola <b>non gira</b> e la fune ci striscia, la tensione cambia per attrito. Su un arco dΘ la normale vale T dΘ, quindi dT = μ_d T dΘ e T₁ = T₀ e^{μ_d Θ}, con Θ in radianti (libro, p. 213–214). Con μ = 0,3 e tre giri il fattore è e^{5,65}, circa 286: così una persona ferma una nave.'],
 ['err', 'Mettere T uguale dalle due parti di una carrucola con massa. Oppure mettere T = mg per il carico appeso: è vero solo se non accelera.'],
 ['ricorda', ['Le due letture di τ, con il disegno.', 'La dimostrazione di τ = Iα e dove spariscono i momenti interni.', 'Le tre equazioni per una carrucola con massa.', 'Lavoro e potenza in rotazione.', 'Che cosa cambia fra ẍ = λ²x e ẍ = −ω²x.']],
 ['prova', [
  ['Un bullone non si svita. Perché un tubo infilato sulla chiave aiuta?', 'Allunga il braccio: stessa forza, più momento.'],
  ['Una carrucola con massa gira a velocità costante. Le due tensioni?', 'Uguali: α = 0, quindi momento totale zero (perno senza attrito).'],
  ['Tiri una porta lungo la sua larghezza, verso l’esterno. Gira?', 'No: la forza passa per l’asse, braccio zero.']]]
] },

'c9-4': { domanda: 'Spingi un armadio in basso e scivola. Lo spingi in alto e si rovescia. Perché?', pezzi: [
 ['p', 'Perché per un corpo esteso non basta che le forze si annullino. Due mani che spingono un volante, una su e una giù, hanno somma zero ma il volante gira. Servono <b>due</b> equilibri: niente spinta netta e niente rotazione netta.'],
 ['h', 'Le due condizioni'],
 ['f', 'Σ ' + V('F') + '<sub>est</sub> = 0 &nbsp; e &nbsp; Σ τ_{est} = 0', [['prima', 'il centro di massa non accelera'], ['seconda', 'il corpo non comincia a girare'], ['nel piano', 'tre equazioni: x, y e un momento. Al massimo <b>tre</b> incognite']]],
 ['p', 'I momenti rispetto a quale punto? <b>Quello che vuoi</b>. Se la somma delle forze è zero, spostare il polo di ' + V('d') + ' aggiunge ' + V('d') + ' × Σ' + V('F') + ' = 0. Quindi scegli il punto dove passano più forze che non conosci: hanno braccio zero e spariscono.'],
 ['es', 'il trampolino (numeri inventati)', 'Asse di 4 m e 40 kg appoggiata a terra in 0 e su un sostegno a 3 m. Fin dove può andare, oltre il sostegno, una persona da 60 kg?', [
  'Al limite l’altro appoggio non spinge più: N = 0.',
  'Momenti rispetto al sostegno, così la sua reazione sparisce. Peso dell’asse: nel centro, a 1 m.',
  '40 · 1 = 60 · x (g si semplifica).'],
  'x = 0,667 m. Un passo più in là e l’asse si alza.'],
 ['h', 'Dove sta la normale?'],
 ['p', 'La domanda più importante del capitolo. La normale è una somma di tante spintarelle distribuite sulla base. Con il corpo fermo e senza altre forze sta sotto il CM. Se spingi, <b>si sposta</b> per compensare il momento della tua spinta. Ma può arrivare solo fino allo spigolo: oltre, non c’è più base.'],
 ['fig', figNormale(), 'Quando la normale arriva allo spigolo ha finito le possibilità. Ancora un po’ e la cassa ruota attorno a quello. (L’attrito sotto non è disegnato.)'],
 ['idea', 'Il punto di applicazione della normale è un’<b>incognita</b>. Non disegnarla al centro per abitudine.'],
 ['h', 'Scivola o si ribalta?'],
 ['p', 'Due limiti diversi, da calcolare separati:'],
 ['ul', ['<b>Scivola</b> quando serve un attrito maggiore di μ_s N.', '<b>Si ribalta</b> quando la normale dovrebbe uscire dalla base: la metti allo spigolo e fai i momenti rispetto a quello.', 'Succede per primo quello con la soglia <b>più bassa</b>.']],
 ['es', 'la cassa sulla rampa (numeri inventati)', 'Cassa omogenea larga 0,4 m e alta 1 m su una rampa che si alza piano, μ_s = 0,5. Che cosa succede prima?', [
  'Scivola quando tan φ = μ_s = 0,5: φ = 26,6°.',
  'Si ribalta quando la verticale dal CM passa per lo spigolo basso: tan φ = (0,4/2)/(1/2) = 0,4, φ = 21,8°.'],
  'Si ribalta, a 21,8°. Una cassa bassa e larga farebbe il contrario.'],
 ['p', 'Con una spinta orizzontale il metodo è lo stesso: le due soglie diventano due forze, e quella del ribaltamento dipende dall’<b>altezza</b> a cui spingi. Il conto te lo chiede la scheda.'],
 ['h', 'La scala appoggiata'],
 ['es', 'muro liscio, pavimento scabro (numeri inventati)', 'Scala omogenea da 10 kg, a 60° dal pavimento. Quanto attrito serve?', [
  'Verticale: N = mg. Orizzontale: f = R del muro.',
  'Momenti rispetto al piede: R · L sin 60° = mg · (L/2) cos 60°.',
  'R = mg/(2 tan 60°) = 98,1/3,464 = 28,3 N.',
  'μ_s minimo = f/N = 28,3/98,1 = 0,289.'],
  '28,3 N, quindi serve μ_s ≥ 0,289. La lunghezza non conta; più è inclinata verso terra, più attrito vuole.'],
 ['fig', figScala(), 'Polo nel piede: N e attrito spariscono e resta una sola equazione con una sola incognita.'],
 ['p', 'Se anche il pavimento è liscio, l’attrito manca e niente bilancia R: ferma non può restare, a meno che qualcuno la tenga.'],
 ['h', 'Se il riferimento accelera'],
 ['p', 'Una cassa su un camion che frena è ferma <b>rispetto al camion</b>. Aggiungi la forza apparente −m' + V('A') + ', applicata nel CM, e usi le stesse due condizioni.'],
 ['p', 'Se il riferimento <b>ruota</b>, attenzione: la centrifuga cresce con la distanza, quindi non agisce «nel CM». Per una sbarra che gira inclinata, attaccata in alto all’asse, ogni pezzo sente ω²r dm e l’effetto totale è come se la forza fosse applicata a ⅔L dal perno: ∫x · x dx/∫x dx = (L³/3)/(L²/2). Il peso invece resta a L/2. Con questi due bracci si imposta il pendolo conico a sbarra (libro, p. 216–218; il conto è l’esercizio 22 della scheda).'],
 ['h', 'La scaletta'],
 ['ul', ['Disegna <b>solo</b> il corpo e tutte le forze, ognuna dove è applicata.', 'Scrivi ΣF_x = 0 e ΣF_y = 0.', 'Scegli il polo che cancella più incognite e scrivi Στ = 0.', 'Controlla: N ≥ 0, normale dentro la base, attrito ≤ μ_s N.']],
 ['err', 'Scrivere f = μ_s N appena vedi un attrito. In equilibrio f lo decidono le equazioni; vale μ_s N solo se il testo dice «sul punto di scivolare».'],
 ['ricorda', ['Le due condizioni e perché il polo è libero.', 'Che cosa fa la normale quando spingi e che cosa succede allo spigolo.', 'Come confronti scivolamento e ribaltamento.', 'La scala con il muro liscio, dal disegno al μ minimo.', 'Dove si applica la forza apparente se il riferimento trasla e se ruota.']],
 ['prova', [
  ['Sali su una scala appoggiata. È più pericoloso in basso o in alto?', 'In alto: il tuo peso ha più braccio rispetto al piede, il muro spinge di più e serve più attrito.'],
  ['Perché la torre di Pisa non cade?', 'La verticale dal suo CM passa ancora dentro la base (e il terreno la regge).'],
  ['Un corpo con somma delle forze zero può accelerare in rotazione?', 'Sì: due forze uguali e opposte su rette diverse, una coppia.']]]
] },

'c9-5': { domanda: 'Una sfera, un cilindro pieno e un tubo rotolano giù dalla stessa rampa. Chi arriva prima?', pezzi: [
 ['p', 'La sfera, sempre. Non importano massa e raggio. Tutti spendono la stessa altezza, ma chi rotola deve dividere: un po’ di energia per <b>avanzare</b>, un po’ per <b>girare</b>. Il tubo ha la massa tutta fuori, spende tanto per girare e resta indietro.'],
 ['h', 'Due formule, da non mescolare'],
 ['f', 'K = ½ I ω²<br>K = ½ M v_{CM}² + ½ I_{CM} ω²', [['la prima', 'asse <b>fisso</b>: I rispetto a quell’asse, e c’è già dentro tutto'], ['la seconda', 'vale <b>sempre</b> (König): I rispetto al centro di massa'], ['ponte', 'con v_{CM} = ωd la seconda diventa la prima: è Steiner']]],
 ['es', 'la gara (altezza h, senza strisciare)', 'Scrivi I_{CM} = kMR² e trova v in fondo.', [
  'Rotola: ω = v/R, quindi ½I_{CM}ω² = ½kMv².',
  'Energia: Mgh = ½Mv² (1 + k).',
  'v² = 2gh/(1 + k).'],
  'k = 2/5 sfera, 1/2 cilindro, 1 tubo. Vince chi ha k più piccolo; M e R sono spariti.'],
 ['fig', figGara(), 'Un blocco che scivola senza attrito userebbe tutto per avanzare: batterebbe anche la sfera.'],
 ['p', 'E l’attrito? C’è, ed è lui che li fa girare. Ma è <b>statico</b>: il punto di contatto è fermo, quindi non fa lavoro e l’energia si conserva (libro, p. 206–210).'],
 ['h', 'Aste incernierate'],
 ['p', 'Il perno è fermo: la sua forza non lavora. L’altezza che conta è quella del <b>centro di massa</b>.'],
 ['es', 'l’albero che cade (numeri inventati)', 'Tronco sottile e omogeneo alto 20 m, tagliato alla base, cade ruotando attorno al piede. Velocità della cima quando arriva a terra?', [
  'Il CM scende di L/2: mg(L/2) = ½ · ⅓mL² · ω².',
  'ω² = 3g/L, e la cima va a v = ωL = √(3gL).',
  'v = √(3 · 9,81 · 20) = 24,3 m/s.'],
  '24,3 m/s. Un sasso lasciato dalla stessa altezza arriva a 19,8: la cima arriva più veloce di lui.'],
 ['p', 'Con un attrito al perno il bilancio è quello di sempre: ΔE = −τ_a Δθ.'],
 ['es', 'la mola (numeri inventati)', 'Disco da 8 kg e raggio 0,3 m a 50 rad/s. Spenta, si ferma in 40 giri. Momento d’attrito (costante)?', [
  'I = ½ · 8 · 0,3² = 0,36 kg·m².',
  'K = ½ · 0,36 · 50² = 450 J.',
  'Angolo: 40 · 6,2832 = 251,3 rad.',
  'τ_a = 450/251,3 = 1,79 N·m.'],
  '1,79 N·m.'],
 ['h', 'Quanto tira il perno'],
 ['p', 'L’energia non te lo dice. Serve F = ma per il <b>centro di massa</b>, che fa un cerchio di raggio d attorno al perno:'],
 ['ul', ['lungo il raggio: a_c = ω²d, con ω dall’<b>energia</b>;', 'lungo il cerchio: a_t = αd, con α da <b>τ = Iα</b>.']],
 ['es', 'asta lasciata orizzontale', 'Asta omogenea di massa m incernierata a un estremo. Forza del perno appena la lasci, e quando passa in basso?', [
  'Appena lasciata: α = mg(L/2)/(⅓mL²) = 3g/(2L). Il CM accelera di αL/2 = ¾g.',
  'mg − R = ¾mg.',
  'In basso: ω² = 3g/L (il CM è sceso di L/2). Verso l’alto: R − mg = mω²L/2 = 3mg/2.'],
  'mg/4 e poi 5mg/2, dieci volte tanto. Non dipendono da L.'],
 ['fig', figPerno(), 'La stessa asta e lo stesso perno. In mezzo la forza ha anche una parte lungo l’altra direzione.'],
 ['h', 'Quando un corpo si stacca'],
 ['p', 'Un appoggio può solo spingere. Finché N > 0 c’è contatto; quando le equazioni ti darebbero N negativa, in realtà si è già staccato.'],
 ['passi', 'Il metodo, sempre uguale', [['energia → ω²(θ)', 'la velocità in funzione dell’angolo'], ['F = ma lungo il raggio → N(θ)', 'la direzione di N, verso il centro del cerchio'], ['N = 0 → θ', 'primo angolo in cui succede. Prima dev’essere N > 0']]],
 ['es', 'pallina che rotola giù da una sfera grande', 'Parte quasi ferma dalla cima e rotola senza strisciare. A che angolo dalla verticale si stacca? (D = distanza fra i centri)', [
  'Energia: gD(1 − cos θ) = ½v²(1 + ⅖), cioè v² = (10/7) gD(1 − cos θ).',
  'Raggio: mg cos θ − N = mv²/D.',
  'N = 0: cos θ = (10/7)(1 − cos θ), quindi cos θ = 10/17.'],
  '54,0°. Un punto che scivola si stacca a 48,2° (cos θ = ⅔): chi rotola va più piano e resta attaccato di più.'],
 ['p', 'Un dettaglio onesto: vicino al distacco N va a zero, quindi anche l’attrito disponibile. Una pallina vera comincia a slittare un po’ prima. Il risultato vale con aderenza perfetta fino in fondo.'],
 ['err', 'Scrivere K = ½Mv_{CM}² + ½Iω² con I rispetto al <b>perno</b>: conti due volte la traslazione. O usi la formula dell’asse fisso, o quella di König. Mai un misto.'],
 ['ricorda', ['Le due formule per K e quando si usa ognuna.', 'v² = 2gh/(1 + k) e chi vince la gara.', 'Perché l’attrito statico e il perno non fanno lavoro.', 'Come trovi la forza del perno.', 'I tre passi del distacco.']],
 ['prova', [
  ['Due cilindri pieni, uno da 1 kg e uno da 10 kg con raggio doppio. Chi vince?', 'Pari: hanno lo stesso k.'],
  ['Una lattina piena di brodo liquido e una di passata densa: chi arriva prima?', 'Quella liquida: il brodo quasi non gira, scende e basta.'],
  ['Rotolando in salita con la stessa v, chi arriva più in alto: sfera o tubo?', 'Il tubo: a parità di v ha più energia, quella di rotazione.']]]
] },

'c9-6': { domanda: 'Metti una matita in piedi su un tavolo perfettamente liscio e lasciala cadere. Il suo centro dove va?', pezzi: [
 ['p', 'Dritto <b>in giù</b>. In orizzontale nessuno spinge, quindi il centro di massa non può spostarsi di lato. È il piede a scappare via. Non c’è nessun perno: τ = Iα «rispetto al piede» qui è sbagliata, perché il piede si muove.'],
 ['h', 'Due leggi, una accanto all’altra'],
 ['f', V('F') + '<sub>est</sub> = M ' + V('a') + '<sub>CM</sub><br>τ_{CM} = I_{CM} α', [['la prima', 'dove va il centro'], ['la seconda', 'come gira attorno al centro; vale <b>anche se il centro accelera</b>'], ['nel piano', 'tre equazioni: x, y, rotazione'], ['α', 'è lo stesso qualunque punto guardi']]],
 ['p', 'Perché il CM è speciale? Nel suo riferimento le forze apparenti sono −m_i' + V('a') + '<sub>CM</sub>: tutte parallele e proporzionali alla massa, come un peso. Agiscono nel CM, quindi rispetto al CM hanno braccio zero.'],
 ['idea', 'I momenti si prendono rispetto a un punto <b>fermo</b> (un perno vero) o rispetto al <b>centro di massa</b>. Con qualunque altro punto che accelera compare in genere un termine in più.'],
 ['es', 'il colpo all’asta sul ghiaccio', 'Asta omogenea ferma sul ghiaccio liscio. Una forza F perpendicolare agisce su un estremo. Come parte?', [
  'Centro: a = F/m, come se spingessi nel mezzo.',
  'Rotazione: F · L/2 = (mL²/12) α, quindi α = 6F/(mL).',
  'Estremo spinto: a + αL/2, cioè F/m più 3F/m: in tutto 4F/m.',
  'Altro estremo: a − αL/2, cioè F/m meno 3F/m: resta −2F/m.'],
  'L’estremo lontano parte <b>all’indietro</b>. C’è un punto che all’inizio resta fermo: dove αx = a, cioè x = L/6 oltre il centro.'],
 ['fig', figGhiaccio(), 'Le accelerazioni iniziali lungo l’asta: cambiano in modo lineare, come vuole un corpo rigido.'],
 ['h', 'I vincoli: la terza gamba'],
 ['p', 'Le due leggi hanno dentro forze che non conosci. Le equazioni che mancano le dà la <b>geometria</b>: scrivi le coordinate del CM in funzione di un solo angolo e derivi due volte.'],
 ['passi', 'Asta che cade su un piano liscio (θ dalla verticale)', [['y = (L/2) cos θ', 'il piede resta a terra'], ['ẏ = −(L/2) sin θ · θ̇', 'prima derivata'], ['ÿ = −(L/2)(sin θ · θ̈ + cos θ · θ̇²)', 'seconda: due pezzi, non perderne uno'], ['ẋ = 0', 'niente forze orizzontali, ed era ferma']]],
 ['p', 'Se ti chiedono solo <b>l’istante iniziale</b> c’è un regalo: θ̇ = 0, e il termine con θ̇² sparisce. Attenzione: θ̇ è zero, θ̈ no.'],
 ['es', 'quanto spinge il pavimento all’inizio', 'La stessa asta lasciata da ferma a 30° dalla verticale. Quanto vale N appena la lasci?', [
  'Rotazione: N (L/2) sin θ = (mL²/12) θ̈.',
  'Verticale: mg − N = m (L/2) sin θ · θ̈.',
  'Dalla prima (L/2) sin θ · θ̈ = 3 sin²θ · N/m. Sostituisci: mg − N = 3N sin²θ.',
  'N = mg/(1 + 3 sin²θ), con sin²30° = 0,25: mg/1,75.'],
  '0,571 mg. Appena la lasci, il pavimento porta poco più di metà del peso.'],
 ['p', 'Controlla i casi limite: quasi dritta (θ = 0) N = mg, giusto. Quasi sdraiata N = mg/4, lo stesso quarto dell’asta incernierata della pagina prima: lì il piede non può muoversi, qui all’inizio non ne ha motivo.'],
 ['h', 'La scala fra muro e pavimento lisci'],
 ['p', 'Qui i vincoli sono due: un estremo sul muro, uno sul pavimento. Il centro sta in x = (L/2) sin θ, y = (L/2) cos θ, quindi x² + y² = L²/4: <b>un cerchio attorno all’angolo</b> (libro, p. 210–212).'],
 ['fig', figGuide(), 'La mediana di un triangolo rettangolo è metà dell’ipotenusa: per questo la distanza dall’angolo non cambia mai.'],
 ['p', 'Muro e pavimento lisci sono fermi e spingono perpendicolari al moto degli estremi: <b>zero lavoro</b>. Quindi energia. Il centro va a (L/2)θ̇:'],
 ['f', 'E = ½m' + fr('L²', '4') + 'θ̇² + ½' + fr('mL²', '12') + 'θ̇² + mg' + fr('L', '2') + 'cos θ', [['primi due', 'insieme fanno mL²θ̇²/6'], ['vale finché', 'l’asta tocca <b>tutti e due</b>'], ['derivando', 'θ̈ = (3g/2L) sin θ']]],
 ['p', 'Sembra l’asta incernierata al piede, e i numeri sono gli stessi perché anche qui il centro fa un cerchio di raggio L/2. Ma le forze sono altre: qui la forza orizzontale la dà il <b>muro</b>. E il muro spinge, non tira. Quando dalle equazioni R = mẍ arriva a zero, la scala si stacca e da lì in poi queste formule non valgono più: il centro continua con ẋ costante.'],
 ['p', 'Il metodo è quello del distacco della pagina prima: energia per θ̇², vincolo per ẍ, R = 0. L’angolo te lo chiede l’esercizio 20 della scheda, quindi qui mi fermo.'],
 ['h', 'Da dove comincio'],
 ['tab', ['Situazione', 'Strumento'], [['un punto è davvero fermo', 'τ = Iα su quel punto, o energia'], ['nessun punto fermo', 'F = Ma_{CM} e τ_{CM} = I_{CM}α'], ['vincoli lisci, chiede velocità', 'energia con König'], ['chiede forze o accelerazioni', 'le leggi, con i vincoli derivati'], ['«subito dopo il taglio»', 'leggi con θ̇ = 0']]],
 ['p', 'Due aste simmetriche, come una scala a libretto a cui tagli il cordino, si studiano a metà: per simmetria la cerniera si muove solo in verticale e le due parti si scambiano una forza <b>orizzontale</b>.'],
 ['err', 'Trattare il piede che scivola come un perno. Lì non puoi scrivere K = ½(⅓mL²)ω², e in generale il risultato viene sbagliato senza che niente ti avvisi.'],
 ['ricorda', ['Le due leggi senza asse fisso e perché il CM è speciale.', 'L’asta colpita sul ghiaccio: dove va ogni punto.', 'Come derivi un vincolo due volte e che cosa sparisce all’inizio.', 'Perché il centro della scala fa un cerchio.', 'Quando la scala smette di toccare il muro e che cosa cambia.']],
 ['prova', [
  ['Lanci una chiave inglese che gira. Che traiettoria fa?', 'Il suo CM una parabola perfetta; tutti gli altri punti ci girano attorno.'],
  ['Un’asta è appesa in orizzontale a due fili e ne tagli uno. La tensione dell’altro resta mg/2?', 'No: subito dopo vale mg/4, per un’asta omogenea appesa agli estremi.'],
  ['Spingi un’asta sul ghiaccio esattamente nel centro. α?', 'Zero: braccio zero rispetto al CM. Trasla e basta.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
