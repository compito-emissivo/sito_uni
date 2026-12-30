/* Teoria del Blocco 13 di Disegno, parte 1 · definizioni, sistema ISO, gradi, lavorazioni, posizioni, tabelle. Fonte: slide 10, p. 1–28.
   Le figure prendono i valori da iso.js; gli esempi con diametri diversi da quelli delle slide sono costruiti. Da caricare dopo iso.js. */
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
/* quota orizzontale (da x1 a x2, linea a y, riferimenti che partono da y0) e verticale */
function qo(x1, x2, y, y0, t, c) { var k = y > y0 ? 1 : -1; c = c || C.p; return ln(x1, y0 + 3 * k, x1, y + 5 * k, 'f', c) + ln(x2, y0 + 3 * k, x2, y + 5 * k, 'f', c) + T.freccia((x1 + x2) / 2, y, x1, y, c) + T.freccia((x1 + x2) / 2, y, x2, y, c) + s((x1 + x2) / 2, y - 5, t, { a: 'middle', g: 13, c: c }); }
function qv(y1, y2, x, x0, t, c) { var k = x > x0 ? 1 : -1; c = c || C.p; var xm = x - 5, ym = (y1 + y2) / 2; return ln(x0 + 3 * k, y1, x + 5 * k, y1, 'f', c) + ln(x0 + 3 * k, y2, x + 5 * k, y2, 'f', c) + T.freccia(x, ym, x, y1, c) + T.freccia(x, ym, x, y2, c) + '<g transform="rotate(-90 ' + n1(xm) + ' ' + n1(ym) + ')">' + s(xm, ym, t, { a: 'middle', g: 13, c: c }) + '</g>'; }
/* quota orizzontale con i due riferimenti che partono da altezze diverse; verticale allo stesso modo */
function qh(x1, ya, x2, yb, y, t, c) { var k = y > ya ? 1 : -1; c = c || C.p; return ln(x1, ya + 3 * k, x1, y + 5 * k, 'f', c) + ln(x2, yb + 3 * k, x2, y + 5 * k, 'f', c) + T.freccia((x1 + x2) / 2, y, x1, y, c) + T.freccia((x1 + x2) / 2, y, x2, y, c) + s((x1 + x2) / 2, y - 5, t, { a: 'middle', g: 13, c: c }); }
function pp(d, c, w, f) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (c || K[2]) + '" stroke-width="' + (w || 2.6) + '"/>'; }
function lin(P, k, c) { return P.map(function (p, i) { return i ? ln(P[i - 1][0], P[i - 1][1], p[0], p[1], k, c) : ''; }).join(''); }
var Z = g.DisTol, CF = C.p, CA = C.rv; // colore del foro, colore dell'albero
if (!Z) return;
/* zona di tolleranza: rettangolo da sup a inf (µm) con i due scostamenti scritti di fianco; y0 = linea dello zero, k = punti per µm */
function zt(x, w, n, sup, inf, y0, k, c, lato) {
 var a = y0 - sup * k, b = y0 - inf * k, sx = lato === 's', X = sx ? x - 5 : x + w + 5, o = { a: sx ? 'end' : 'start', g: 13, c: c };
 return D.area(rr(x, a, w, b - a), c, 0.22) + '<rect x="' + n1(x) + '" y="' + n1(a) + '" width="' + w + '" height="' + n1(b - a) + '" fill="none" stroke="' + c + '" stroke-width="2"/>' + s(x + w / 2, (a + b) / 2 + 5, n, { a: 'middle', b: 1, c: C.tx }) + (sup ? s(X, a + (b - a < 22 ? 2 : 10), Z.um(sup), o) : '') + (inf ? s(X, b + (inf > 0 && inf * k < 8 ? -1 : b - a < 22 ? 9 : 2), Z.um(inf), o) : '');
}
function zero(x1, x2, y, d) { return ln(x1, y, x2, y, 'g', C.tx) + s(x1 - 5, y + 5, '0', { a: 'end' }) + (d ? s(x2 + 4, y + 5, d, { g: 13 }) : ''); }
function dop(x, y1, y2, c) { return T.freccia(x, (y1 + y2) / 2, x, y1, c) + T.freccia(x, (y1 + y2) / 2, x, y2, c); }

function figLimiti() {
 var y0 = 84, k = 2.4, P = [[4, 1], [-9, 1], [17, 0], [0, 1], [-14, 1], [-24, 0], [8, 1]];
 return T.svg(340, 190, 'Zona di tolleranza attorno alla nominale 64 e sette pezzi misurati: cinque dentro, due fuori.', D.area(rr(40, y0 - 12 * k, 250, 30 * k), C.ok, 0.16) + ln(40, y0 - 12 * k, 290, y0 - 12 * k, 'f', C.ok) + ln(40, y0 + 18 * k, 290, y0 + 18 * k, 'f', C.ok) + zero(24, 290, y0, 'nom.') + s(294, y0 - 12 * k + 3, '+12', { c: C.ok, g: 13 }) + s(294, y0 + 18 * k + 9, '−18', { c: C.ok, g: 13 }) + P.map(function (p, i) { var x = 62 + i * 34, y = y0 - p[0] * k; return p[1] ? '<circle cx="' + x + '" cy="' + n1(y) + '" r="6" fill="' + C.ok + '"/>' : ln(x - 6, y - 6, x + 6, y + 6, 'g', C.rv) + ln(x - 6, y + 6, x + 6, y - 6, 'g', C.rv); }).join('') + s(165, 180, '● buono     × da rifiutare', { a: 'middle', g: 13 }));
}
function figForo() {
 var P = [[20, 90], [70, 90], [70, 60], [50, 60], [50, 26], [140, 26], [140, 60], [120, 60], [120, 90], [170, 90], [170, 130], [20, 130]];
 return [T.svg(190, 176, 'Guida: lo spazio fra le pareti è il foro.', zona([[20, 30], [60, 30], [60, 96], [130, 96], [130, 30], [170, 30], [170, 126], [20, 126]], 9) + T.freccia(95, 60, 60, 60, CF) + T.freccia(95, 60, 130, 60, CF) + s(95, 52, 'foro', { a: 'middle', b: 1, c: CF }) + s(95, 150, 'misura interna', { a: 'middle' }) + s(95, 169, 'ES, EI', { a: 'middle', b: 1, c: CF })),
  T.svg(190, 176, 'Cursore: la larghezza della parte che entra è l’albero.', zona([[20, 30], [170, 30], [170, 60], [130, 60], [130, 120], [60, 120], [60, 60], [20, 60]], 9, -1) + cop(66, 84, 58, 20) + T.freccia(95, 108, 60, 108, CA) + T.freccia(95, 108, 130, 108, CA) + s(95, 100, 'albero', { a: 'middle', b: 1, c: CA }) + s(95, 150, 'misura esterna', { a: 'middle' }) + s(95, 169, 'es, ei', { a: 'middle', b: 1, c: CA }))];
}
function cop(x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="var(--bg)" stroke="none"/>'; }
function figGradi() {
 var y0 = 176, x0 = 44, kx = 2.2, ky = 3.6, F = [3, 6, 10, 18, 30, 50, 80, 120], S = [], C2 = [], i, d;
 F.forEach(function (f, j) { var a = j ? F[j - 1] : 0, t = Z.it(f, 7); S.push([x0 + a * kx, y0 - t * ky], [x0 + f * kx, y0 - t * ky]); });
 for (d = 1; d <= 120; d += 1) C2.push([x0 + d * kx, y0 - 16 * (0.45 * Math.cbrt(d) + 0.001 * d) * ky]);
 return T.svg(330, 216, 'IT7 al variare del diametro: una curva che cresce sempre più piano, sostituita da gradini.', ln(x0, 24, x0, y0, 'f') + ln(x0, y0, 316, y0, 'f') + lin(C2, 'f', C.tx) + lin(S, 'g', CF) + [10, 20, 30].map(function (v) { return ln(x0 - 4, y0 - v * ky, x0, y0 - v * ky, 'f') + s(x0 - 7, y0 - v * ky + 5, String(v), { a: 'end', g: 13 }); }).join('') + [18, 50, 80, 120].map(function (v) { return ln(x0 + v * kx, y0, x0 + v * kx, y0 + 5, 'f') + s(x0 + v * kx, y0 + 20, String(v), { a: 'middle', g: 13 }); }).join('') + s(52, 20, 'IT7, µm', { g: 13 }) + s(180, 212, 'diametro nominale, mm', { a: 'middle', g: 13 }) + s(206, 130, 'gradini: tabella', { c: CF, g: 13 }) + s(206, 148, 'curva: formula', { g: 13 }));
}
function figLav() {
 var L = [['lappatura', 4, 4], ['rettifica', 5, 7], ['alesatura', 6, 9], ['tornitura', 6, 10], ['fresatura', 7, 11], ['trapanatura', 10, 11], ['stampaggio', 11, 11]], x0 = 104, k = 27;
 return T.svg(330, 226, 'Gradi IT raggiunti dalle lavorazioni, da 4 a 11.', [4, 5, 6, 7, 8, 9, 10, 11].map(function (n, i) { return s(x0 + (i + 0.5) * k, 20, String(n), { a: 'middle', b: 1 }) + ln(x0 + i * k, 28, x0 + i * k, 206, 'f', C.mu); }).join('') + ln(x0 + 8 * k, 28, x0 + 8 * k, 206, 'f', C.mu) + L.map(function (l, i) { var y = 34 + i * 25; return s(x0 - 6, y + 13, l[0], { a: 'end', g: 13 }) + D.area(rr(x0 + (l[1] - 4) * k + 2, y, (l[2] - l[1] + 1) * k - 4, 16), i < 2 ? C.rv : i < 5 ? C.p : C.ok, 0.75); }).join('') + s(x0, 222, 'preciso, caro', { g: 13 }) + s(x0 + 8 * k, 222, 'largo, economico', { a: 'end', g: 13 }));
}
function figPos(foro) {
 var L = foro ? ['E', 'F', 'G', 'H', 'JS', 'K', 'N', 'P', 'S'] : ['e', 'f', 'g', 'h', 'js', 'k', 'n', 'p', 's'], y0 = foro ? 92 : 100, k = 0.8, c = foro ? CF : CA;
 return T.svg(340, 190, (foro ? 'Fori' : 'Alberi') + ' da 65 mm in grado 7: posizioni in ordine alfabetico attorno alla linea dello zero.', s(foro ? 300 : 20, 20, foro ? 'fori' : 'alberi', { b: 1, c: c }) + zero(24, 334, y0) + L.map(function (l, i) { var q = Z.classe(65, l + 7), x = 34 + i * 33, a = y0 - q.sup * k, b = y0 - q.inf * k, su = (a + b) / 2 < y0 ; return D.area(rr(x, a, 24, b - a), c, 0.3) + '<rect x="' + x + '" y="' + n1(a) + '" width="24" height="' + n1(b - a) + '" fill="none" stroke="' + c + '" stroke-width="2"/>' + s(x + 12, l.toUpperCase() === 'JS' || su ? a - 6 : b + 16, l, { a: 'middle', b: 1 }); }).join('') + s(180, 184, foro ? 'le prime sopra, le ultime sotto' : 'le prime sotto, le ultime sopra', { a: 'middle', g: 13 }));
}
function figPasso() {
 var q = Z.classe(65, 'f7'), y0 = 40, k = 1.7;
 return T.svg(330, 176, 'Albero 65 f7: prima si scende di 30, poi si aggiunge verso il basso l’ampiezza 30.', zero(24, 230, y0, '⌀65') + zt(150, 56, 'f7', q.sup, q.inf, y0, k, CA) + dop(60, y0, y0 - q.sup * k, C.ok) + s(68, y0 + 30, '1: es', { c: C.ok, b: 1 }) + dop(120, y0 - q.sup * k, y0 - q.inf * k, C.s) + s(112, y0 + 80, '2: IT7', { a: 'end', c: C.s, b: 1 }) + ln(52, y0 - q.sup * k, 150, y0 - q.sup * k, 'f') + ln(112, y0 - q.inf * k, 150, y0 - q.inf * k, 'f') + s(165, 168, 'lettera: dove; numero: quanto alto', { a: 'middle', g: 13 }));
}

SITO.teoria('disegno', 'b13', D.V({
'd10': { filo: 'Nessuno sa fare un pezzo lungo esattamente 64 mm. Le tolleranze sono il modo di dire «quasi 64» con precisione, e di farlo in modo che due pezzi fatti da persone diverse si montino al primo colpo. Il percorso è uno solo: prima che cos’è una zona di tolleranza, poi come la sigla ISO la descrive con una <b>lettera</b> (dove sta) e un <b>numero</b> (quanto è alta), poi che cosa succede quando un foro e un albero si incontrano. Tutte e tre le prove in itinere di esempio hanno un esercizio di questo tipo.' },
'd10-1': { domanda: 'Se scrivi 64 e il pezzo viene 64,008, è giusto o sbagliato?', pezzi: [
 ['p', 'Chiedi a dieci persone di tagliare uno spago «lungo un metro». Avrai dieci lunghezze. Nessuno ha sbagliato: è che <b>esatto</b> non esiste. Anche la macchina più fine fa pezzi un po’ diversi fra loro. Allora la domanda utile non è «è esatto?», ma «è <b>abbastanza vicino</b>?». E abbastanza lo decidi tu, prima, sul disegno.'],
 ['h', 'Perché vale la pena deciderlo'],
 ['p', 'Una volta si costruiva un pezzo, si provava, si limava, si riprovava. È l’<b>aggiustaggio</b>: funziona, ma ogni coppia va bene solo per sé. Se invece ogni pezzo sta dentro limiti scritti, ne prendi due <b>a caso</b> da due scatole e si montano. È l’<b>intercambiabilità</b>, ed è quello che ti permette di comprare un ricambio.'],
 ['h', 'Le parole'],
 ['tab', ['Nome', 'Che cos’è'], [['nominale D', 'la misura scritta: 64'], ['effettiva', 'quella del pezzo vero'], ['limiti S e I', 'la massima e la minima accettate'], ['tolleranza t', 'S − I: quanto spazio dai'], ['scostamenti', 'distanza di ogni limite dalla nominale, con segno']]],
 ['p', 'Per i numeri piccoli si usa il <b>micron</b>: 1 mm = 1000 µm. Un capello è fra 50 e 100 µm.'],
 ['f', 't = S − I = s − i', [['s', 'scostamento superiore: S − D'], ['i', 'scostamento inferiore: I − D']]],
 ['fig', figLimiti(), 'La striscia è la zona di tolleranza. La linea grossa è la linea dello zero, cioè la nominale.'],
 ['p', 'Guarda bene la figura: il pezzo più vicino alla nominale non è «più buono» degli altri. Dentro la striscia vanno <b>tutti bene</b> allo stesso modo. Fuori, nessuno.'],
 ['es', 'dai limiti agli scostamenti (costruito)', 'Nominale 64, limiti 64,012 e 63,982 mm.', [
  ['64,012 − 63,982 = 0,03', 'tolleranza in mm, cioè 30 µm'],
  ['64,012 − 64 = 0,012', 'scostamento superiore: +12 µm'],
  ['63,982 − 64 = −0,018', 'scostamento inferiore: −18 µm'],
  ['12 − (−18) = 30', 'la stessa tolleranza, dagli scostamenti']],
  'Il pezzo da 64,008 della domanda è buono.'],
 ['h', 'Due cose che si confondono'],
 ['p', 'La <b>tolleranza</b> è un’ampiezza: sempre positiva. Gli <b>scostamenti</b> sono posizioni: hanno un segno, e possono essere tutti e due positivi o tutti e due negativi. In quel caso la misura nominale non è fra quelle accettate, e va benissimo. Una zona fra −30 e −60 dice solo «voglio un pezzo un po’ più piccolo di 64».'],
 ['p', 'Sul disegno lo schema è <b>esagerato</b>: i pezzi sono alti millimetri e le zone micron. Si disegna solo la zona, molto ingrandita, attorno a una linea che rappresenta la nominale.'],
 ['h', 'Che cosa resta fuori'],
 ['p', 'Qui si parla solo di <b>dimensioni</b>. Un perno può avere il diametro giusto ovunque ed essere storto come una banana: quello è un errore di <b>forma</b>, e lo controllano le tolleranze geometriche. Le righe finissime lasciate dall’utensile sono la <b>rugosità</b>. Tre controlli diversi sullo stesso pezzo.'],
 ['idea', 'La tolleranza non è un difetto che sopporti: è uno spazio che regali a chi costruisce.'],
 ['err', 'Perdere il segno dello scostamento. Con −18 il limite è 63,982; con +18 è 64,018, un altro pezzo.'],
 ['ricorda', ['Esatto non esiste.', 'Nominale scritta, effettiva misurata.', 'Tolleranza: ampiezza, sempre positiva.', 'Scostamento: posizione, con segno.', 'Dentro la zona i pezzi sono tutti buoni.']],
 ['prova', [['Nominale 32, scostamenti +40 e +15 µm. Limiti e tolleranza?', '32,040 e 32,015 mm; tolleranza 25 µm.'], ['Con quei limiti, un pezzo da 32,000 esatto è buono?', 'No: è più piccolo del minimo. La nominale non è fra i valori accettati.'], ['Un pezzo ha il diametro giusto ma è curvo. Le tolleranze dimensionali bastano?', 'No: serve una tolleranza geometrica.']]]
] },

'd10-2': { domanda: 'Una linguetta è un «albero»?', pezzi: [
 ['p', 'Quando due pezzi si infilano uno nell’altro ci sono sempre due ruoli: chi <b>accoglie</b> e chi <b>entra</b>. Il disegno tecnico li chiama <b>foro</b> e <b>albero</b>, anche se di tondo non c’è niente. Un cassetto è un albero, il suo vano è un foro.'],
 ['fig', figForo(), 'Una guida e il suo cursore. Niente cilindri, eppure c’è un foro e c’è un albero.'],
 ['p', 'Il trucco per riconoscerli: immagina di togliere materiale. Se la misura <b>cresce</b> è un foro, se <b>cala</b> è un albero. Questa prova servirà molto più avanti, con i calibri e con le posizioni.'],
 ['h', 'Quattro sigle'],
 ['tab', ['', 'Foro', 'Albero'], [['scostamento superiore', 'ES', 'es'], ['scostamento inferiore', 'EI', 'ei']]],
 ['p', 'Maiuscole per il foro, minuscole per l’albero. S come superiore, I come inferiore. Tutto il resto del blocco si regge su questa distinzione: scambiare una maiuscola vuol dire scambiare i pezzi.'],
 ['h', 'Perché serve un sistema'],
 ['p', 'Potresti scegliere gli scostamenti a piacere: +13 e −9, perché no. Ma chi fa i fori avrebbe bisogno di un utensile e di un controllo diverso per ogni disegno. Il sistema <b>ISO 286</b> mette ordine: offre un catalogo di zone già pronte, e tu scegli.'],
 ['p', 'Una zona è un rettangolo, e per descrivere un rettangolo appoggiato a una scala bastano due informazioni:'],
 ['ul', ['quanto è <b>alto</b>: il <b>grado</b> di tolleranza, un numero. Ce ne sono 20: IT01, IT0, IT1, e poi fino a IT18;', '<b>dove</b> sta rispetto allo zero: la <b>posizione</b>, una lettera.']],
 ['f', '⌀65 H7', [['65', 'dimensione nominale in mm'], ['H', 'posizione: maiuscola, quindi è un foro'], ['7', 'grado: quanto è larga la zona']]],
 ['p', 'Lettera più numero si chiama <b>classe</b> di tolleranza. Attento: H7 da sola non dice quanti micron. Per saperlo serve anche la nominale, perché su un pezzo grande gli stessi errori sono più grandi.'],
 ['es', 'leggere una sigla prima di fare i conti', '⌀65 f7. Dimmi tutto quello che sai senza tabelle.', [
  ['f minuscola', 'è un albero, quindi scriverai es ed ei'],
  ['7', 'grado medio-preciso, da tornio o rettifica'],
  ['f viene prima di h', 'la zona sta sotto lo zero: il pezzo è più piccolo di 65']],
  'Con le tabelle esce −30 e −60 µm. Il segno lo sapevi già: è un controllo gratis.'],
 ['slide', 'A p. 11 l’elenco dei gradi comincia con «IT 0, IT 01». L’ordine giusto è IT01, poi IT0: lo confermano i valori di p. 12, dove IT01 è il più piccolo.'],
 ['idea', 'Foro è chi accoglie, albero è chi entra. La forma non conta.'],
 ['err', 'Pensare che il numero più alto sia migliore. IT7 è più <b>largo</b> di IT6, quindi meno preciso.'],
 ['ricorda', ['Foro: misura interna, maiuscole.', 'Albero: misura esterna, minuscole.', 'Lettera: dove. Numero: quanto alto.', 'Senza nominale la classe non dà micron.', 'Numero alto: meno preciso.']],
 ['prova', [['La tacca di una chiave inglese e la testa della vite: chi è il foro?', 'La tacca della chiave: accoglie la testa.'], ['In ⌀40 p6 quali due sigle userai per gli scostamenti?', 'es ed ei: la lettera è minuscola.'], ['Togliendo materiale la misura cala. Foro o albero?', 'Albero.']]]
] },

'd10-3': { domanda: 'Perché un pezzo grande ha diritto a un errore più grande?', pezzi: [
 ['p', 'Prova a disegnare a mano un cerchio da un centimetro e uno da mezzo metro. Sul secondo sbagli di più, e non perché sei diventato meno bravo. Anche la macchina: a pari <b>cura</b>, l’errore cresce con la misura. Però cresce piano: dieci volte più grande non vuol dire dieci volte più storto.'],
 ['p', 'Il grado IT misura la <b>cura</b>, non i micron. IT7 vuol dire «la stessa difficoltà», su un perno da 8 come su un albero da 100. I micron si calcolano di conseguenza.'],
 ['h', 'L’unità di tolleranza'],
 ['p', 'Dalle prove in officina è uscita una formula: l’errore va circa come la <b>radice cubica</b> del diametro. Il secondo pezzo, piccolo, tiene conto degli errori di misura e di temperatura, che crescono in proporzione.'],
 ['f', 'i = 0,45 · ∛D + 0,001 · D', [['i', 'unità di tolleranza, in µm'], ['D', 'media geometrica della fascia, in mm; formula valida fino a 500']]],
 ['p', 'Poi il grado dice <b>quante</b> unità prendi.'],
 ['tab', ['Grado', 'Quante i'], [['IT5', '7'], ['IT6', '10'], ['IT7', '16'], ['IT8', '25'], ['IT9', '40'], ['IT10', '64'], ['IT11', '100']]],
 ['p', 'Da IT6 in poi ogni passo moltiplica per circa <b>1,6</b>. Cinque passi fanno dieci: 10, 16, 25, 40, 64, 100. È una scala a gradini uguali, come i semitoni di una tastiera.'],
 ['h', 'Le fasce'],
 ['p', 'Fare una tabella per ogni diametro sarebbe infinito. Allora i diametri si raggruppano in <b>fasce</b>, per esempio «oltre 50 fino a 80», e tutta la fascia ha lo stesso valore. Per non favorire nessuno dei due estremi si usa la <b>media geometrica</b>.'],
 ['f', 'D = √(D_1 · D_2)', [['D_1, D_2', 'estremi della fascia, in mm']]],
 ['fig', figGradi(), 'La formula darebbe una curva. La tabella la sostituisce con gradini larghi quanto le fasce.'],
 ['es', 'IT7 di un pezzo da 65 mm (costruito)', 'Fascia: oltre 50, fino a 80.', [
  ['√(50 · 80) = 63,25', 'media geometrica, in mm'],
  ['0,45 · 3,984 + 0,001 · 63,25 = 1,856', 'unità i, in µm: 3,984 è la radice cubica di 63,25'],
  ['16 · 1,856 = 29,7', 'IT7 calcolato, in µm']],
  'La tabella dà 30: si arrotonda. Il 65 non è mai entrato nel conto, solo la sua fascia.'],
 ['es', 'e uno da 8 mm (costruito)', 'Fascia: oltre 6, fino a 10.', [
  ['√(6 · 10) = 7,746', 'media geometrica, in mm'],
  ['0,45 · 1,979 + 0,001 · 7,746 = 0,898', 'unità i, in µm'],
  ['16 · 0,898 = 14,4', 'IT7 calcolato, in µm'],
  ['65/8 = 8,1', 'rapporto fra i diametri'],
  ['30/15 = 2', 'rapporto fra le tolleranze di tabella']],
  'Tabella: 15 µm. Diametro otto volte più grande, tolleranza solo doppia: è la radice cubica che lavora.'],
 ['h', 'Dove la formula non vale'],
 ['ul', ['Per IT01, IT0 e IT1 ci sono formule lineari a parte.', 'IT2, IT3 e IT4 sono scalati fra IT1 e IT5.', 'Oltre 500 mm cambia la formula di i: 0,004 · D + 2,1.', 'Sotto 1 mm i gradi da IT14 in su non si usano.']],
 ['p', 'All’esame le tabelle di solito sono date, e si leggono direttamente. La formula serve a capire da dove vengono, e a cavarsela se danno solo i moltiplicatori: è successo nella prova del 2023.'],
 ['idea', 'Il grado è la cura che ci metti. I micron dipendono da quanto è grande il pezzo.'],
 ['err', 'Mettere nella formula il diametro della quota. Va la media della fascia, altrimenti due pezzi della stessa fascia avrebbero tolleranze diverse dalla tabella.'],
 ['ricorda', ['Stessa cura, più micron se è grande.', 'i va con la radice cubica.', 'D è la media geometrica della fascia.', 'IT6 = 10 i, poi circa 1,6 a passo.', 'Cinque gradi: dieci volte.']],
 ['prova', [['IT7 vale 30 µm. Senza tabelle, quanto vale circa IT12 nella stessa fascia?', 'Dieci volte tanto: 300 µm.'], ['IT6 per la fascia 50–80, con i = 1,856.', '10 · 1,856 = 18,6 µm; in tabella 19.'], ['80 mm esatti: fascia 50–80 o 80–120?', 'La prima: «fino a 80» comprende l’80.']]]
] },

'd10-4': { domanda: 'Perché non chiedere sempre la massima precisione, così stai tranquillo?', pezzi: [
 ['p', 'Per spostarti in città puoi prendere l’autobus o l’elicottero. L’elicottero arriva prima, ma nessuno lo prende per andare a lezione. La precisione è così: ogni grado in meno costa, e oltre un certo punto cambia <b>mezzo</b>, non solo velocità.'],
 ['h', 'Ogni lavorazione ha il suo intervallo'],
 ['fig', figLav(), 'Gradi raggiungibili, dalla tabella di p. 18. Ogni barra è un intervallo, non un valore garantito.'],
 ['p', 'Leggi la figura in verticale. Vuoi IT7? Hai scelta: tornio curato, alesatore, rettifica. Vuoi IT5? Resta la <b>rettifica</b>. Vuoi IT11? Quasi tutto va bene, e sceglierai la più economica.'],
 ['tab', ['Gradi', 'A che cosa servono'], [['IT1–IT4', 'strumenti di misura, calibri'], ['IT5–IT10', 'pezzi che si accoppiano'], ['IT11–IT18', 'pezzi che non si accoppiano, grezzi']]],
 ['p', 'La maggior parte degli accoppiamenti che incontrerai sta fra IT6 e IT9. IT11 è il confine: qualche accoppiamento molto largo, come un perno di cancello, ci arriva.'],
 ['h', 'La curva dei costi'],
 ['p', 'Il grafico di p. 19 è quasi piatto a destra e quasi <b>verticale</b> vicino allo zero. Passare da un millimetro a mezzo millimetro costa poco. Passare da due centesimi a uno costa tantissimo. Dietro ci sono fatti concreti: una macchina in più, passate più lente, un ambiente a temperatura controllata, controlli su ogni pezzo e più scarti.'],
 ['p', 'Una misura del guaio della temperatura: l’acciaio si allunga di circa 12 milionesimi per grado.'],
 ['es', 'quanto conta la temperatura (costruito)', 'Albero ⌀65 in acciaio appena tolto dalla macchina, 25 °C più caldo dell’ambiente.', [
  ['0,000012 · 65 · 25 = 0,0195', 'dilatazione del diametro, in mm: circa 20 µm'],
  ['20/30 = 0,67', 'frazione di IT7, che qui vale 30 µm'],
  ['20/13 = 1,54', 'rispetto a IT5, che qui vale 13 µm']],
  'Misurato caldo, un pezzo IT5 può sembrare buono e non esserlo. Per questo la temperatura di riferimento delle misure è 20 °C. Il coefficiente è un valore tipico, non delle slide.'],
 ['h', 'Come si sceglie'],
 ['passi', 'Dalla funzione al grado', [
  ['Che cosa deve fare la superficie?', 'Se non tocca niente, tolleranza generale e basta.'],
  ['Che gioco o interferenza minimi e massimi puoi accettare?', 'Sono loro a fissare quanta tolleranza hai da spendere.'],
  ['Prendi la zona <b>più larga</b> che ci sta.', 'Ogni micron regalato è un costo in meno.'],
  ['Controlla la lavorazione che comporta.', 'Se serve una rettifica per un coperchio, hai sbagliato qualcosa.']]],
 ['p', 'Guarda anche la <b>rugosità</b>: non ha senso chiedere IT6 su una superficie con creste alte quanto la tolleranza. Le due richieste viaggiano insieme.'],
 ['slide', 'Le due tabelle non coincidono sempre. La trapanatura, per esempio, compare per IT9 e IT10 a p. 17 e per IT10 e IT11 a p. 18. Sono indicazioni di massima: dipendono da macchina e materiale.'],
 ['idea', 'La precisione si compra. Compra solo quella che usi.'],
 ['err', 'Mettere IT5 «per sicurezza». Non rende il pezzo più sicuro: lo rende più caro e più spesso scartato.'],
 ['ricorda', ['Rettifica per IT5 e IT6.', 'Tornio e alesatore attorno a IT7–IT9.', 'Da IT11 in su: grezzi e non accoppiati.', 'Il costo esplode verso lo zero.', 'La zona più larga che funziona.']],
 ['prova', [['Un foro H7 lo fai con la sola punta del trapano?', 'No: la trapanatura si ferma attorno a IT9–IT11. Poi si alesa.'], ['Il fianco esterno di un carter, libero: che grado?', 'Nessuno in particolare: tolleranza generale.'], ['Perché le barre della figura sono larghe più caselle?', 'Perché lo stesso processo può essere più o meno curato.']]]
] },

'd10-5': { domanda: 'Come fa una lettera a dire se un perno entrerà?', pezzi: [
 ['p', 'Il numero ti ha dato l’altezza del rettangolo. Adesso va <b>appeso</b> da qualche parte. Pensa a un quadro: sapere quanto è alto non basta, devi sapere a che altezza sta il chiodo. La lettera è il chiodo.'],
 ['h', 'Lo scostamento fondamentale'],
 ['p', 'Dei due bordi della zona, la tabella te ne dà uno: quello <b>più vicino alla linea dello zero</b>. Si chiama <b>scostamento fondamentale</b>. L’altro lo trovi tu, allontanandoti dallo zero dell’ampiezza IT.'],
 ['p', 'Perché proprio il più vicino? Perché è quello che decide il gioco minimo o l’interferenza minima, cioè la cosa che ti interessa di più. E non cambia al cambiare del grado, salvo poche eccezioni: f6, f7 e f8 cominciano tutte dallo stesso punto e si allungano.'],
 ['h', 'L’alfabeto'],
 ['fig', figPos(0), 'Alberi da 65 mm, grado 7. Andando avanti nell’alfabeto l’albero ingrassa.'],
 ['fig', figPos(1), 'Fori da 65 mm, grado 7. Andando avanti nell’alfabeto il foro si stringe.'],
 ['p', 'Il disegno è allo specchio, e la frase da ricordare è una sola: <b>all’inizio dell’alfabeto c’è gioco, alla fine c’è interferenza</b>. Alberi: a è magrissimo, z grassissimo. Fori: A è larghissimo, Z strettissimo.'],
 ['tab', ['Lettere', 'Zona', 'La tabella dà'], [['alberi a–g', 'sotto lo zero', 'es'], ['alberi k–zc', 'sopra', 'ei'], ['fori A–G', 'sopra lo zero', 'EI'], ['fori P–ZC', 'sotto', 'ES']]],
 ['h', 'Le lettere speciali'],
 ['ul', ['<b>H</b>: il foro appoggia sullo zero da sopra. Il minimo è esattamente la nominale. EI = 0.', '<b>h</b>: l’albero appoggia da sotto. Il massimo è esattamente la nominale. es = 0.', '<b>JS e js</b>: a cavallo, metà sopra e metà sotto.', '<b>K, M, N</b> dei fori: attorno allo zero. La posizione cambia con il grado, quindi si guarda la tabella con attenzione.']],
 ['p', 'Perché H e h sono le basi? Perché seguono la lavorazione. Un foro si fa <b>allargando</b>: parti piccolo, arrivi alla nominale e da lì hai un margine in su. Un albero si fa <b>dimagrendo</b>: arrivi alla nominale dall’alto e hai un margine in giù.'],
 ['es', 'una zona simmetrica e una appoggiata (costruito)', '⌀65, IT8 = 46 µm. Trova JS8 e h8.', [
  ['46/2 = 23', 'JS8: +23 e −23 µm'],
  ['0 − 46 = −46', 'h8: es = 0, ei = −46 µm']],
  'Con H, h, JS e js non serve la tabella delle posizioni: basta l’ampiezza.'],
 ['h', 'Che cosa la lettera non dice'],
 ['p', 'Una lettera da sola <b>non</b> dice se ci sarà gioco. Un albero k6 in un foro K7 e lo stesso albero in un foro F8 si comportano in modo opposto. Il gioco nasce dal confronto fra <b>due</b> zone.'],
 ['idea', 'Lettera: il chiodo. Numero: l’altezza del quadro. All’inizio dell’alfabeto si sta larghi.'],
 ['err', 'Prendere il valore della tabella e metterlo sempre sopra. Per gli alberi da a a g quello è es, e l’altro bordo sta <b>più in basso</b>.'],
 ['ricorda', ['La tabella dà il bordo vicino allo zero.', 'L’altro si trova allontanandosi di IT.', 'Inizio alfabeto gioco, fine interferenza.', 'H: EI = 0. h: es = 0.', 'JS e js: metà e metà.']],
 ['prova', [['Un foro G7 è più grande o più piccolo della nominale?', 'Più grande, sempre: la zona sta tutta sopra lo zero.'], ['Per un albero s6 la tabella ti dà ei o es?', 'ei: la zona sta sopra, quindi il bordo vicino è quello inferiore.'], ['g6 e g7 dello stesso diametro: che cosa hanno in comune?', 'Il limite superiore. Cambia solo quello inferiore.']]]
] },

'd10-6': { domanda: 'Hai la sigla e due tabelle: in che ordine si aprono?', pezzi: [
 ['p', 'È come trovare un posto a teatro. Prima la <b>fila</b>: la fascia del diametro. Poi il <b>numero</b>: la colonna della lettera. Poi ti siedi, cioè aggiungi l’ampiezza. Se salti la fila arrivi a un posto che esiste, ma non è il tuo.'],
 ['passi', 'Da una sigla ai limiti', [
  ['Guarda se la lettera è maiuscola o minuscola.', 'Ti dice quale tabella aprire e se scriverai ES, EI oppure es, ei.'],
  ['Trova la riga: «oltre … fino a …».', 'Nella tabella delle posizioni le fasce possono essere più strette che in quella dei gradi.'],
  ['Leggi lo scostamento fondamentale.', 'È uno dei due bordi, con il suo segno.'],
  ['Leggi IT dalla tabella dei gradi.', 'È l’altezza della zona.'],
  ['Trova l’altro bordo allontanandoti dallo zero.', 'Se il primo è negativo, togli; se è positivo, aggiungi.'],
  ['Passa in millimetri e somma alla nominale.', 'Ora hai i due limiti da confrontare con il calibro.']]],
 ['es', '⌀65 f7 (costruito)', 'Albero. Fascia 50–80: es = −30 µm, IT7 = 30 µm.', [
  ['−30 − 30 = −60', 'ei, in µm: ci si allontana verso il basso'],
  ['65 − 0,030 = 64,970', 'limite massimo, in mm'],
  ['65 − 0,060 = 64,940', 'limite minimo, in mm']],
  'Il massimo viene dallo scostamento superiore, anche se è negativo.'],
 ['fig', figPasso(), 'I due passi: prima al bordo, poi l’altezza.'],
 ['h', 'Il correttivo Δ dei fori'],
 ['p', 'Per i fori <b>K, M, N</b> fino al grado 8 e <b>P–ZC</b> fino al grado 7, accanto al valore c’è scritto «+ Δ». Che cosa vuol dire?'],
 ['p', 'La norma vuole che H7/p6 e P7/h6 diano <b>la stessa interferenza</b>. Ma il foro è di un grado più largo, e se la sua zona fosse solo lo specchio di quella dell’albero i conti non tornerebbero. Quindi la si sposta un po’ in su, esattamente della differenza fra i due gradi.'],
 ['f', 'Δ = IT_n − IT_{n−1}', [['n', 'grado del foro che stai cercando']]],
 ['es', '⌀65 P7 (costruito)', 'Foro. Fascia 50–80: la tabella dà −32 + Δ. IT7 = 30, IT6 = 19 µm.', [
  ['30 − 19 = 11', 'Δ, in µm'],
  ['−32 + 11 = −21', 'ES, in µm'],
  ['−21 − 30 = −51', 'EI, in µm']],
  'E la verifica: con h6 (0 e −19) l’interferenza va da 2 a 51 µm. Con H7/p6 (foro +30 e 0, albero +51 e +32) va anche da 2 a 51. Il Δ serve a questo.'],
 ['p', 'Se Δ nella tua tabella è già in una colonna a destra, non lo calcoli: lo leggi. Se la tabella dà direttamente gli scostamenti della classe, come nella prova del 2023, è <b>già compreso</b>: non aggiungerlo due volte.'],
 ['h', 'Al contrario: dagli scostamenti alla sigla'],
 ['p', 'A volte hai i numeri e vuoi la classe. Si gira la strada: la differenza dà il <b>grado</b>, il bordo vicino allo zero dà la <b>lettera</b>.'],
 ['es', 'riconoscere la classe (costruito)', 'Albero ⌀65 con +39 e +20 µm.', [
  ['39 − 20 = 19', 'ampiezza: nella fascia 50–80 è IT6'],
  ['bordo vicino: +20', 'ei; nella riga degli alberi è la lettera n']],
  'È n6.'],
 ['h', 'Non tutte le combinazioni'],
 ['p', 'Lettere e numeri si potrebbero combinare a centinaia. A p. 28 c’è l’elenco di quelle <b>consigliate</b>. L’idea generale: posizioni molto larghe con gradi larghi, posizioni vicine allo zero con gradi stretti. Un a5 non avrebbe senso: precisione da orologio per un gioco di decimi.'],
 ['slide', 'A p. 25, nell’ultima colonna zc della riga 250–280, c’è 1150: è un refuso, il valore è 1550. Lo conferma lo stesso numero, con il segno meno, nella tabella dei fori a p. 26. A p. 27, nell’esempio, lo scostamento inferiore dell’albero è scritto Ei: è ei.'],
 ['idea', 'Fila, posto, altezza: fascia, lettera, grado.'],
 ['err', 'Sommare micron e millimetri. −30 µm è −0,030 mm, non −0,3.'],
 ['ricorda', ['Maiuscola o minuscola: quale tabella.', 'Il bordo vicino, poi IT.', 'Negativo: togli. Positivo: aggiungi.', 'Δ = IT del grado meno quello prima.', 'Al contrario: ampiezza, poi bordo.']],
 ['prova', [['⌀65 s6, con ei = +53 e IT6 = 19. Quanto vale es?', '53 + 19 = 72 µm.'], ['⌀65 N7: la tabella dà −20 + Δ, con Δ = 11. Trova ES ed EI.', 'ES = −9 µm, EI = −9 − 30 = −39 µm.'], ['Scostamenti +30 e 0 su un foro ⌀65. Classe?', 'Ampiezza 30, cioè IT7; bordo a zero: H7.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
