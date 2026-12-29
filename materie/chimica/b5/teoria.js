/* Teoria del Blocco 5 · dispensa 14 (soluzioni e proprietà colligative), 28 slide della prof.
 * Testi e disegni scritti per il sito; simboli della prof: A solvente, B soluto, X nel liquido, X′ nel vapore, P° liquido puro, q massa in grammi.
 * Ogni numero scritto qui è ricalcolato in tests/teoria_b5_test.js. Formato dei pezzi: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return; // senza il motore (js/core/teoria.js) il resto del blocco funziona come prima
var T = g.TEORIA, fr = T.fr, s = T.scritta, A = 'var(--p)', B = 'var(--d)', TOT = 'var(--s)', GR = 'var(--mu)';

/* ---------- disegni ---------- */
function pallino(x, y, r, c, o) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" fill="' + c + '"' + (o || '') + '/>'; }
function linea(x1, y1, x2, y2, c, o) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + c + '" stroke-width="2"' + (o || '') + '/>'; }
function freccia(x1, y1, x2, y2, c) {
 var a = Math.atan2(y2 - y1, x2 - x1), p = function (d) { return (x2 - 8 * Math.cos(a + d)).toFixed(1) + ',' + (y2 - 8 * Math.sin(a + d)).toFixed(1); };
 return linea(x1, y1, x2, y2, c) + '<polygon points="' + x2 + ',' + y2 + ' ' + p(0.45) + ' ' + p(-0.45) + '" fill="' + c + '"/>';
}
function curva(f, da, a, c, o) { var P = []; for (var i = 0; i <= 60; i++) { var x = da + (a - da) * i / 60, q = f(x); P.push(q[0].toFixed(1) + ',' + q[1].toFixed(1)); } return '<polyline points="' + P.join(' ') + '" fill="none" stroke="' + c + '" stroke-width="2.5"' + (o || '') + '/>'; }
var TR = ' stroke-dasharray="5 4"';
function becher(x, y, w, h, liv, c, op) { return '<rect x="' + x + '" y="' + (y + h - liv) + '" width="' + w + '" height="' + liv + '" fill="' + c + '" opacity="' + (op || 0.22) + '"/><path d="M' + x + ' ' + y + 'v' + h + 'h' + w + 'v' + -h + '" fill="none" stroke="var(--tx)" stroke-width="2"/>'; }

/* per che cosa si divide: volume della soluzione, massa del solvente, numero di particelle */
function figDividere() {
 var h = '', posti = [[16, 20], [40, 14], [66, 22], [26, 40], [52, 38], [76, 44], [14, 58], [42, 60], [66, 62]];
 [['Molarità', 'il volume di', 'TUTTA la soluzione'], ['Molalità', 'i kg del', 'SOLO solvente'], ['Frazione molare', 'TUTTE le moli,', 'contate insieme']].forEach(function (t, k) {
  var x = 12 + k * 112, y = 34;
  h += s(x + 46, 20, t[0], { a: 'middle', b: 1, g: 13 }) + becher(x, y, 92, 84, 76, k === 2 ? 'none' : A, k === 1 ? 0.5 : 0.3);
  posti.forEach(function (p, i) { var sol = i % 4 === 1; h += pallino(x + p[0], y + 10 + p[1], sol ? 6 : 5, sol ? B : A, sol && k === 1 ? ' opacity=".3"' : k === 2 ? ' stroke="var(--tx)" stroke-width="1.5"' : ''); });
  h += s(x + 46, 138, t[1], { a: 'middle', g: 12.5, c: GR }) + s(x + 46, 155, t[2], { a: 'middle', g: 12.5, c: GR });
 });
 return T.svg(340, 166, 'Tre becher con le stesse particelle. Molarità: si divide per il volume di tutta la soluzione. Molalità: per i chili del solo solvente. Frazione molare: per tutte le moli contate insieme.', h);
}
/* pressioni in funzione di X_A; D = quanto la miscela si allontana dall'ideale (0 = Raoult) */
function pressioni(x, pa, pb, D) { var a = x * pa * Math.exp(D * (1 - x) * (1 - x)), b = (1 - x) * pb * Math.exp(D * x * x); return { A: a, B: b, P: a + b }; }
function figPressioni(D, titolo, alt) {
 var X = function (x) { return 44 + 240 * x; }, Y = function (p) { return 206 - 74 * p; }, f = function (k, d) { return function (x) { return [X(x), Y(pressioni(x, 2, 1, d)[k])]; }; };
 var h = s(164, 20, titolo, { a: 'middle', b: 1 }) + linea(X(0), Y(0), X(0), 34, 'var(--tx)') + linea(X(1), Y(0), X(1), 34, 'var(--tx)') + linea(X(0), Y(0), X(1), Y(0), 'var(--tx)');
 if (D) h += curva(f('A', 0), 0, 1, GR, TR) + curva(f('B', 0), 0, 1, GR, TR) + curva(f('P', 0), 0, 1, GR, TR);
 h += curva(f('A', D), 0, 1, A) + curva(f('B', D), 0, 1, B) + curva(f('P', D), 0, 1, TOT);
 h += s(X(0) - 6, Y(1) + 5, 'P°_B', { a: 'end', c: B }) + s(X(1) + 6, Y(2) + 5, 'P°_A', { c: A });
 var l = function (k, x, dy) { return s(X(x), Y(pressioni(x, 2, 1, D)[k]) + dy, k === 'P' ? 'P' : 'P_' + k, { a: 'middle', b: 1, c: k === 'P' ? TOT : k === 'A' ? A : B }); };
 h += l('P', 0.36, D < 0 ? -8 : -10) + l('A', D ? 0.84 : 0.8, D < 0 ? 30 : D ? 26 : 24) + l('B', D > 0 ? 0.6 : D ? 0.13 : 0.14, D > 0 ? -12 : D ? 26 : 24);
 h += s(X(0), 224, '0', { a: 'middle' }) + s(X(1), 224, '1', { a: 'middle' }) + s(X(0.5), 224, 'X_A nel liquido', { a: 'middle', c: GR, g: 13 });
 return T.svg(330, 234, alt, h);
}
/* cicli di evaporazione e condensazione, P°_A = 2 P°_B, si parte da metà e metà */
function dopo(n, xa) { var r = Math.pow(2, n); return r * xa / (r * xa + 1 - xa); }
function figCicli() {
 var h = '', n, x, a; for (n = 0; n < 6; n++) {
  x = 14 + n * 54; a = 130 * dopo(n, 0.5);
  h += '<rect x="' + x + '" y="28" width="42" height="' + (130 - a).toFixed(1) + '" fill="' + B + '" opacity=".75"/><rect x="' + x + '" y="' + (158 - a).toFixed(1) + '" width="42" height="' + a.toFixed(1) + '" fill="' + A + '" opacity=".75"/>';
  h += s(x + 21, 20, Math.round(100 * dopo(n, 0.5)) + '%', { a: 'middle', b: 1, c: A }) + s(x + 21, 176, n ? n + '°' : 'inizio', { a: 'middle', g: 13 });
 }
 return T.svg(340, 206, 'Percentuale di A dopo ogni ciclo: 50, 67, 80, 89, 94, 97.', h + s(170, 198, 'azzurro (sotto) = A, rosa (sopra) = B', { a: 'middle', g: 13, c: GR }));
}
/* superficie del liquido puro e della soluzione */
function figSuperficie() {
 return [[0, 'Acqua pura', 'evaporano da ogni posto'], [1, 'Con un soluto', 'alcuni posti sono occupati']].map(function (t) {
  var h = s(130, 20, t[1], { a: 'middle', b: 1 }) + becher(30, 34, 200, 136, 76, A, 0.2), i, j, sol;
  for (j = 0; j < 3; j++) for (i = 0; i < 8; i++) { sol = t[0] && (i * 3 + j * 5) % 8 === 2 || t[0] && !j && i === 5; h += pallino(44 + i * 24.5, 106 + j * 23, sol ? 10 : 7, sol ? B : A); if (!j && !sol) h += freccia(44 + i * 24.5, 92, 44 + i * 24.5, 66, A); }
  return T.svg(260, 196, t[1] + ': ' + t[2] + '.', h + s(130, 188, t[2], { a: 'middle', g: 13, c: GR }));
 });
}
/* diagramma di stato del solvente puro e della soluzione (distanze esagerate) */
function figStati() {
 var v = function (x) { return [x, 190 - 140 * Math.pow((x - 110) / 200, 1.5)]; }, w = function (x) { return [x, 198 - 142 * Math.pow((x - 88) / 248, 1.5)]; };
 var h = linea(24, 224, 334, 224, 'var(--tx)') + linea(24, 224, 24, 20, 'var(--tx)') + s(30, 28, 'P') + s(326, 218, 'T', { a: 'end' });
 h += linea(24, 90, 334, 90, GR, TR) + s(170, 84, '1 atm', { a: 'middle', c: GR, g: 13 });
 h += linea(40, 214.5, 110, 190, A) + linea(110, 190, 96, 40, A) + curva(v, 110, 306, A) + curva(w, 88, 322, B, ' stroke-dasharray="8 3"') + linea(88, 197.7, 73.3, 40, B, ' stroke-dasharray="8 3"');
 h += '<path d="M77.9 90H100.7M269.8 90H294.7" stroke="' + TOT + '" stroke-width="6"/>' + s(72, 110, 'ΔT_{cr}', { a: 'end', b: 1, c: TOT }) + s(298, 110, 'ΔT_{eb}', { b: 1, c: TOT });
 h += linea(100.7, 90, 100.7, 224, GR, TR) + linea(269.8, 90, 269.8, 224, GR, TR) + s(101, 241, '0 °C', { a: 'middle', g: 13 }) + s(270, 241, '100 °C', { a: 'middle', g: 13 });
 h += s(34, 160, 'solido', { c: GR }) + s(150, 130, 'liquido', { c: GR }) + s(205, 200, 'vapore', { c: GR });
 return T.svg(340, 268, 'Diagramma di stato dell’acqua pura (linea continua) e della soluzione (tratteggiata). La curva del vapore della soluzione sta più in basso: a 1 atm la soluzione congela sotto 0 °C e bolle sopra 100 °C.', h + s(170, 261, 'continua = acqua pura, tratteggiata = soluzione', { a: 'middle', g: 13, c: GR }));
}
/* quattro unità di soluto sciolte: quante particelle si contano */
var SOLUTI = [['Glucosio', 4, 0, 4], ['NaCl', 0, 4, 8], ['HA debole, α = 0,25', 3, 1, 5]];
function figParticelle() {
 return SOLUTI.map(function (z) {
  var h = s(100, 20, z[0], { a: 'middle', b: 1 }) + becher(20, 32, 160, 104, 92, A, 0.18), P = [[44, 62], [84, 58], [124, 64], [156, 84], [40, 94], [76, 100], [112, 98], [146, 116]], k = 0, i;
  for (i = 0; i < z[1]; i++, k++) h += z[2] ? pallino(P[k][0] - 5, P[k][1], 7, B) + pallino(P[k][0] + 6, P[k][1], 7, TOT) : pallino(P[k][0], P[k][1], 9, TOT);
  for (i = 0; i < z[2]; i++) { h += pallino(P[k][0], P[k][1], 9, B) + s(P[k][0], P[k][1] + 5, '+', { a: 'middle', c: '#0f1424', b: 1 }); k++; h += pallino(P[k][0], P[k][1], 9, TOT) + s(P[k][0], P[k][1] + 5, '−', { a: 'middle', c: '#0f1424', b: 1 }); k++; }
  return T.svg(200, 164, z[0] + ': 4 unità sciolte, ' + z[3] + ' particelle.', h + s(100, 156, '4 sciolte → ' + z[3] + ' particelle', { a: 'middle', g: 13 }));
 });
}
function figOsmosi() {
 return [0, 1].map(function (k) {
  var h = s(130, 20, k ? 'Con la pressione π' : 'Senza spingere', { a: 'middle', b: 1 }), sx = k ? 80 : 96, dx = k ? 80 : 60, i, P = [[158, 116], [196, 104], [224, 126], [170, 144], [206, 150], [184, 126]];
  h += '<rect x="30" y="' + sx + '" width="100" height="' + (166 - sx) + '" fill="' + A + '" opacity=".3"/><rect x="130" y="' + dx + '" width="106" height="' + (166 - dx) + '" fill="' + A + '" opacity=".3"/><path d="M30 36V166H236V36" fill="none" stroke="var(--tx)" stroke-width="2"/>' + linea(130, 40, 130, 166, TOT, ' stroke-dasharray="6 4"');
  P.forEach(function (p) { h += pallino(p[0], p[1], 6, B); });
  if (k) h += '<rect x="133" y="72" width="102" height="8" fill="var(--mu)"/>' + freccia(184, 36, 184, 68, TOT) + s(194, 54, 'π', { b: 1, c: TOT, g: 17 }) + freccia(116, 118, 144, 118, A) + freccia(144, 138, 116, 138, A);
  else for (i = 0; i < 3; i++) h += freccia(112, 112 + i * 18, 148, 112 + i * 18, A);
  h += s(80, 184, 'solvente puro', { a: 'middle', g: 13 }) + s(184, 184, 'soluzione', { a: 'middle', g: 13 });
  return T.svg(260, 194, k ? 'Un pistone preme sulla soluzione con pressione π: il solvente passa in misura uguale nei due versi e i livelli restano pari.' : 'Il solvente attraversa la membrana verso la soluzione, che sale di livello.', h);
 });
}

/* ---------- testi ---------- */
SITO.teoria('chimica', 'b5', {
'd14': { filo: 'Il filo della dispensa è uno solo: <b>quando sciolgo qualcosa in un liquido, le molecole del liquido hanno meno voglia di andarsene</b>. Prima impari a dire quanto soluto c’è (concentrazioni), poi quanto evapora una miscela (Raoult), poi che cosa succede se il soluto non evapora. Da lì escono tutte insieme le proprietà colligative: bolle più in alto, congela più in basso, richiama solvente attraverso una membrana.' },

'd14-1': { domanda: 'Ho un litro di acqua molto salata. In quanti modi posso dire «quanto è salata», e perché non ne basta uno?', pezzi: [
 ['h', 'Che cos’è una soluzione'],
 ['p', 'Una soluzione è un miscuglio <b>omogeneo</b>: i componenti sono mescolati così finemente, molecola per molecola, che non li distingui più, nemmeno con un microscopio. Acqua e sale sì, acqua e sabbia no.'],
 ['p', 'Non deve essere per forza liquida: l’aria è una soluzione gassosa (azoto e ossigeno), una lega metallica è una soluzione solida, l’acqua salata è liquida.'],
 ['p', 'Chi scioglie si chiama <b>solvente</b>, chi viene sciolto <b>soluto</b>. La regola della prof: il solvente è quello che ha <b>la stessa fase della soluzione</b>. L’acqua salata è liquida, l’acqua è liquida e il sale era solido: il solvente è l’acqua. Nell’acqua gassata il soluto è la CO₂, che era un gas.'],
 ['int', 'Se tutti i componenti hanno già la stessa fase (alcol e acqua, azoto e ossigeno), la regola non decide: per convenzione si chiama solvente quello più abbondante.'],
 ['h', 'Perché esistono tanti modi di dire «quanto»'],
 ['p', 'Una concentrazione è sempre una frazione: sopra metti il soluto, sotto metti <b>qualcosa con cui confrontarlo</b>. Cambia solo il qualcosa. Se ti ricordi per che cosa dividi, ti ricordi la formula.'],
 ['fig', figDividere(), 'Le particelle sono sempre le stesse (rosa il soluto, azzurro il solvente). Cambia che cosa metti al denominatore.'],
 ['tab', ['Nome', 'Formula', 'In parole', 'Cambia con T?'], [
  ['Frazione in peso w', 'w_i = ' + fr('q_i', 'q_tot'), 'grammi di quel componente su grammi totali', 'no'],
  ['Frazione molare X', 'X_i = ' + fr('n_i', 'n_tot'), 'su tutte le molecole, quante sono di quel tipo', 'no'],
  ['Molarità M', 'M = ' + fr('n_{soluto}', 'V_{soluzione} (L)'), 'moli di soluto in un litro di soluzione finita', '<b>sì</b>'],
  ['Molalità m', 'm = ' + fr('n_{soluto}', 'q_{solvente} (g)') + ' · 1000', 'moli di soluto per ogni kg di solvente', 'no'],
  ['ppm e ppb', fr('parti di soluto', 'parti di soluzione') + ' · 10⁶ (o 10⁹)', 'come una percentuale, ma su un milione o un miliardo', 'no, se in massa']]],
 ['p', 'Qui q è la massa in grammi, come nelle slide. Il «· 1000» nella molalità serve solo a passare da grammi a chili di solvente.'],
 ['idea', 'Tutte le somme tornano: le frazioni (w e X) dei componenti sommate fanno sempre <b>1</b>. Se conosci X_B, hai già X_A = 1 − X_B.'],
 ['h', 'Molarità o molalità?'],
 ['p', 'La molarità è comoda in laboratorio: misuri un volume e sai subito quante moli hai preso. Ha però un difetto. Se scaldi la soluzione, questa si dilata: le moli sono le stesse, il volume cresce, quindi <b>M diminuisce</b> anche se non hai tolto niente.'],
 ['p', 'La molalità usa una massa, e la massa non si dilata. Per questo, quando si studia che cosa succede al variare della temperatura (ebollizione, congelamento), si usa la molalità.'],
 ['int', 'In acqua, se la soluzione è diluita, M e m sono quasi uguali. Un litro di soluzione diluita pesa circa 1 kg ed è quasi tutta acqua, quindi dividere per i litri o per i kg dà quasi lo stesso numero. Con soluzioni concentrate no: guarda l’esempio qui sotto.'],
 ['h', 'Parti per milione'],
 ['p', 'Quando il soluto è pochissimo, scrivere 0,000002 è scomodo. Si dice allora 2 ppm: due parti su un milione. In massa <b>1 ppm = 1 mg/kg</b> (un chilo è un milione di milligrammi), in volume 1 mL/m³. Un ppb è mille volte più piccolo: 1 µg/kg.'],
 ['es', 'slide 5–6', '1 litro di acqua salata al 30,5% in peso di NaCl, densità 1,030 g/cm³. Trova frazione in peso, frazione molare, molarità e molalità di NaCl. (M(NaCl) = 58,44 g/mol, M(H₂O) = 18,016 g/mol)', [
  '<b>Quanto pesa tutto.</b> La percentuale è in peso ma tu hai un volume: il ponte è la densità. q_tot = 1000 · 1,030 = 1030 g.',
  '<b>Divido tra sale e acqua.</b> w_{NaCl} = 0,305, quindi q_{NaCl} = 0,305 · 1030 = 314,15 g. Il resto è acqua: 1030 − 314,15 = 715,85 g.',
  '<b>Passo alle moli.</b> n_{NaCl} = 314,15/58,44 = 5,376 mol; n_{acqua} = 715,85/18,016 = 39,734 mol. In tutto 45,110 mol.',
  '<b>Frazione molare.</b> X_{NaCl} = 5,376/45,110 = 0,119, e X_{acqua} = 1 − 0,119 = 0,881.',
  '<b>Molarità.</b> La soluzione è 1 L: M = 5,376/1 = 5,376 mol/L.',
  '<b>Molalità.</b> Divido per la sola acqua: m = 5,376/715,85 · 1000 = 7,51 mol/kg.'],
  'w = 0,305 · X = 0,119 · 5,376 M · 7,51 m. Stessa bottiglia, quattro numeri diversi: ecco perché l’unità va sempre scritta.'],
 ['slide', 'Nella slide 5 la seconda frazione di X_{acqua} ha al numeratore 5,376 invece di 39,734. Il risultato 0,881 è giusto, è solo un errore di battitura.'],
 ['int', 'I dati di questo esempio servono a fare il conto, non sono realistici: a temperatura ambiente l’acqua si satura intorno al 26% in peso di NaCl, e una soluzione così carica sarebbe più densa.'],
 ['h', 'Passare da una all’altra'],
 ['p', 'Non imparare una formula per ogni conversione. Il metodo è sempre quello dell’esempio: <b>scegli una quantità comoda e ricostruisci tutto</b>. Se ti danno M o la densità, immagina 1 L di soluzione. Se ti danno la percentuale in peso, immagina 100 g di soluzione. Se ti danno m, immagina 1000 g di solvente.'],
 ['err', 'Dividere per la cosa sbagliata. Nella molalità sotto ci va il <b>solvente</b>, non la soluzione: nell’esempio 715,85 g e non 1030 g. Nella molarità sotto ci va la <b>soluzione</b> finita, non l’acqua che hai versato all’inizio.'],
 ['err', 'Confondere le tre emme: M da sola è la molarità, M(NaCl) con la parentesi è la massa molare, m minuscola è la molalità.'],
 ['ricorda', ['Che cosa vuol dire «omogeneo» e come riconosci il solvente.', 'Per che cosa si divide in M, m, X e w.', 'Quale cambia con la temperatura, e perché.', 'Quale ponte serve per passare da un volume a una massa.']],
 ['prova', [
  ['Scaldi una soluzione in un recipiente chiuso, senza perdere niente. Che cosa succede a M, m e X?', 'M scende, perché il volume cresce. m e X restano uguali: dipendono da masse e moli, che non cambiano.'],
  ['Sciogli 1 mol di zucchero in 1 kg d’acqua. Hai una soluzione 1 M o 1 m?', '1 m, perché hai 1 kg di solvente. Il volume finale supera un litro (c’è anche lo zucchero), quindi M è minore di 1.'],
  ['In una soluzione X_B = 0,02. Quanto vale X_A?', '1 − 0,02 = 0,98.']]]
] },

'd14-2': { domanda: 'Metto due liquidi in un recipiente chiuso. Sopra si forma un vapore: è fatto come il liquido, oppure no?', pezzi: [
 ['h', 'Ripasso: la tensione di vapore'],
 ['p', 'In un recipiente chiuso alcune molecole scappano dal liquido, altre ci ricadono dentro. Quando i due flussi si pareggiano, la pressione del vapore non cambia più. Quella pressione è la <b>tensione di vapore</b>. Per un liquido puro la chiamiamo <b>P°</b> e dipende solo da che liquido è e dalla temperatura. P° alta vuol dire liquido <b>volatile</b>: le sue molecole scappano facilmente.'],
 ['h', 'L’intuizione di Raoult'],
 ['p', 'Ora mescola due liquidi, A e B, tutti e due volatili. Guarda la superficie: prima era tutta di A, adesso i posti sono divisi tra A e B. Se metà delle molecole sono di A, anche in superficie circa metà dei posti è di A, e A evapora la metà di prima.'],
 ['f', 'P_A = X_A · P°_A', [['P_A', 'pressione parziale di A nel <b>vapore</b>'], ['X_A', 'frazione molare di A nel <b>liquido</b>'], ['P°_A', 'tensione di vapore di A puro, alla stessa temperatura']]],
 ['p', 'Leggila così: <b>la pressione che A farebbe da solo, ridotta della quota di A nel liquido</b>. Per B vale lo stesso: P_B = X_B · P°_B.'],
 ['idea', 'Attento agli apici. <b>X</b> è la composizione del liquido, <b>X′</b> quella del vapore. Raoult collega i due mondi: a sinistra dell’uguale c’è il vapore, a destra c’è il liquido.'],
 ['h', 'Quando vale: la soluzione ideale'],
 ['p', 'Il ragionamento sui posti funziona solo se a una molecola di A non importa chi ha accanto. Serve cioè che le attrazioni <b>A–B siano simili a quelle A–A e B–B</b>. Allora A è trattenuta come nel liquido puro, e conta solo quante ce ne sono. Una soluzione così si chiama <b>ideale</b>. Succede con molecole che si somigliano, per esempio benzene e toluene.'],
 ['h', 'La pressione totale'],
 ['p', 'Le due pressioni parziali si sommano (Dalton). Siccome X_B = 1 − X_A, basta una sola variabile:'],
 ['passi', 'Da dove viene la retta', [['P = P_A + P_B', 'il vapore è una miscela di gas'], ['P = X_A · P°_A + (1 − X_A) · P°_B', 'Raoult per ciascuno, e X_B = 1 − X_A'], ['P = P°_B + X_A · (P°_A − P°_B)', 'raccolgo X_A: è l’equazione di una retta']]],
 ['fig', figPressioni(0, 'Soluzione ideale', 'Tre rette in funzione di X_A. P_A sale da zero a P°_A, P_B scende da P°_B a zero, la pressione totale P va da P°_B a P°_A.'), 'A sinistra c’è solo B, a destra solo A. In mezzo P sta sempre tra i due valori dei liquidi puri. In ogni punto la linea gialla è la somma delle altre due.'],
 ['h', 'Com’è fatto il vapore'],
 ['p', 'La quota di A nel vapore è la sua parte di pressione sul totale:'],
 ['f', 'X′_A = ' + fr('P_A', 'P_A + P_B') + ' = ' + fr('X_A · P°_A', 'X_A · P°_A + X_B · P°_B')],
 ['p', 'Prova con liquido metà e metà e A due volte più volatile di B (P°_A = 2 · P°_B). A fa il doppio della pressione di B, quindi nel vapore ci sono 2 parti di A e 1 di B: X′_A = 2/3 e X′_B = 1/3. Il liquido era al 50%, il vapore è al 67% di A.'],
 ['idea', '<b>Il vapore è sempre più ricco del componente più volatile.</b> È la risposta alla domanda iniziale, ed è tutto ciò che serve per capire la distillazione.'],
 ['h', 'La distillazione'],
 ['p', 'Prendi quel vapore al 67%, separalo e raffreddalo: ottieni un liquido che è al 67% di A. Ora fallo evaporare di nuovo. Il vapore sarà ancora più ricco: 4 parti di A e 1 di B, cioè l’80%. Ripeti, e a ogni giro ti avvicini ad A puro.'],
 ['passi', 'Perché compare 2ⁿ', [[fr('X′_A', 'X′_B') + ' = ' + fr('X_A · P°_A', 'X_B · P°_B') + ' = 2 · ' + fr('X_A', 'X_B'), 'divido le due formule: il denominatore sparisce. Ogni ciclo raddoppia il rapporto tra A e B'], ['dopo n cicli il rapporto è 2ⁿ · ' + fr('X_A', 'X_B'), 'raddoppiare n volte = moltiplicare per 2ⁿ'], ['X′_A^{(n)} = ' + fr('2ⁿ · X_A', '2ⁿ · X_A + X_B'), 'torno dal rapporto alla frazione']]],
 ['fig', figCicli(), 'Partendo da metà e metà con P°_A = 2 · P°_B. Dopo 5 cicli il rapporto è 32 a 1, cioè X′_A = 32/33 = 0,97 e X′_B = 0,03. I primi cicli fanno molto, gli ultimi poco.'],
 ['p', 'Nella colonna di distillazione della slide i cicli avvengono da soli: il vapore sale, condensa sul riempimento, rievapora più in alto. In cima arriva quasi solo A (il più volatile, che bolle a temperatura più bassa), nel pallone resta B.'],
 ['int', 'Il 2 della formula non è universale: è il rapporto P°_A/P°_B di quell’esempio. Se A fosse 3 volte più volatile, al posto di 2ⁿ ci sarebbe 3ⁿ. Più i due liquidi hanno volatilità vicine, più cicli servono; se sono uguali, distillare non serve a niente.'],
 ['es', 'inventato per questa pagina', 'Soluzione ideale con X_A = 0,25, P°_A = 120 torr, P°_B = 80 torr. Trova la pressione totale e la composizione del vapore.', [
  '<b>Pressioni parziali, con le X del liquido.</b> P_A = 0,25 · 120 = 30 torr; P_B = 0,75 · 80 = 60 torr.',
  '<b>Totale.</b> P = 30 + 60 = 90 torr. Controllo: sta tra 80 e 120, più vicino a 80 perché c’è più B.',
  '<b>Vapore.</b> X′_A = 30/90 = 0,333, e X′_B = 0,667.'],
  'P = 90 torr, X′_A = 0,333. A è passato dal 25% al 33%: è il più volatile, quindi torna.'],
 ['p', 'Il problema si fa anche al contrario. Se ti danno P e vuoi X_A, usi la retta: X_A = (P − P°_B)/(P°_A − P°_B). Con P = 100 torr verrebbe (100 − 80)/(120 − 80) = 0,5.'],
 ['err', 'Mettere in Raoult la frazione molare del vapore. A destra va sempre quella del <b>liquido</b>. Se il problema ti dà grammi, prima passa alle moli: Raoult non vuole frazioni in peso.'],
 ['ricorda', ['La legge di Raoult a parole, dicendo per ogni simbolo se parla di liquido o di vapore.', 'Che cosa vuol dire «ideale» in termini di forze tra molecole.', 'Perché il vapore è più ricco del componente più volatile.', 'Perché distillando più volte si separano due liquidi.']],
 ['prova', [
  ['Se P°_A = P°_B, com’è il vapore rispetto al liquido?', 'Identico: nella formula di X′_A le P° si semplificano e resta X_A. Non puoi separarli distillando.'],
  ['Mentre distilli, che cosa succede alla temperatura di ebollizione del liquido nel pallone?', 'Sale: se ne va soprattutto A, resta un liquido sempre più ricco di B, che è meno volatile e bolle più in alto.'],
  ['La pressione totale di una soluzione ideale può superare quella di tutti e due i liquidi puri?', 'No, è una retta tra P°_B e P°_A. Se succede, la soluzione non è ideale: è l’argomento della prossima pagina.']]]
] },

'd14-3': { domanda: 'E se ad A importa eccome chi ha accanto? Che cosa succede quando A e B si piacciono troppo, o troppo poco?', pezzi: [
 ['h', 'Dove si rompe Raoult'],
 ['p', 'Raoult dice «conta solo quante molecole di A ci sono». È vero se A è trattenuta allo stesso modo da A e da B. Nella realtà spesso non è così, e la pressione misurata si scosta dalla retta. Tutto dipende da un confronto: <b>le attrazioni A–B contro quelle A–A e B–B</b>.'],
 ['tab', ['', 'Deviazione positiva', 'Deviazione negativa'], [
  ['Forze A–B', 'più <b>deboli</b> di A–A e B–B', 'più <b>forti</b> di A–A e B–B'],
  ['Le molecole…', 'sono trattenute meno, scappano di più', 'sono trattenute di più, scappano meno'],
  ['Pressione di vapore', 'più alta di quella di Raoult', 'più bassa di quella di Raoult'],
  ['Temperatura di ebollizione', 'più bassa del previsto', 'più alta del previsto'],
  ['Mescolando', 'assorbe calore: endotermico', 'libera calore: esotermico'],
  ['Esempi della prof', 'etanolo–benzene, etanolo–esano', 'acetone–acqua (leggi la nota sotto)']]],
 ['p', 'Non è una tabella da imparare a memoria: dalla prima riga ricavi tutte le altre.'],
 ['fig', [figPressioni(1.1, 'Positiva: P più alta', 'Deviazione positiva: le curve di P_A, P_B e P stanno sopra le rette di Raoult.'), figPressioni(-1.1, 'Negativa: P più bassa', 'Deviazione negativa: le curve di P_A, P_B e P stanno sotto le rette di Raoult.')], 'Le linee grigie tratteggiate sono Raoult. Agli estremi curve e rette si toccano sempre: lì il liquido è puro. Nella slide l’asse è girato (X_A = 1 a sinistra), ma il disegno è lo stesso visto allo specchio.'],
 ['h', 'Perché la temperatura di ebollizione va al contrario'],
 ['p', 'Un liquido bolle quando la sua tensione di vapore arriva alla pressione esterna. Se la tensione è già più alta del previsto, manca meno strada: basta una temperatura <b>più bassa</b>. Se è più bassa del previsto, devi scaldare di più.'],
 ['h', 'Da dove viene il calore'],
 ['p', 'Mescolare vuol dire staccare A da A e B da B (costa energia) e poi attaccare A a B (restituisce energia).'],
 ['ul', ['Se i nuovi legami A–B sono deboli, recuperi meno di quanto hai speso: la differenza la prendi dall’ambiente e la soluzione si raffredda. <b>Endotermico</b>.', 'Se sono forti, recuperi più di quanto hai speso: la soluzione si scalda. <b>Esotermico</b>.', 'Se sono uguali, il conto è in pari: è la soluzione ideale, che si mescola senza scambiare calore.']],
 ['h', 'Gli esempi, spiegati'],
 ['p', '<b>Etanolo ed esano.</b> Le molecole di etanolo si tengono strette con legami a idrogeno. L’esano è apolare: si infila in mezzo, ne rompe una parte e non offre niente in cambio. L’etanolo si ritrova meno trattenuto e scappa di più. Deviazione positiva.'],
 ['p', '<b>Il caso opposto.</b> Se due molecole formano tra loro un legame che da sole non avevano, stanno meglio insieme che separate e restano nel liquido. L’esempio classico è acetone–cloroformio: l’idrogeno del cloroformio si lega all’ossigeno dell’acetone (<a href="https://www.britannica.com/science/Why-do-mixtures-of-acetone-and-chloroform-show-negative-deviations-from-ideality" target="_blank" rel="noopener">Britannica</a>). Deviazione negativa.'],
 ['slide', 'La slide 17 porta come esempio di deviazione negativa <b>acetone–acqua</b>, per via dei legami a idrogeno. L’idea dei legami A–B è giusta, l’esempio no: le misure danno per acetone–acqua forti deviazioni <b>positive</b> (<a href="https://pubs.usgs.gov/wsp/2318/report.pdf" target="_blank" rel="noopener">rapporto USGS 2318</a>). L’acqua tra le sue molecole ha già legami fortissimi, e l’acetone ne disturba più di quanti ne formi. Per l’esame ricorda che la prof lo cita come negativo; se devi portare un esempio tuo, acetone–cloroformio non si discute.'],
 ['int', 'Se la deviazione è forte, la curva di P può avere un massimo o un minimo. In quel punto liquido e vapore hanno la <b>stessa composizione</b>: la miscela si chiama <b>azeotropo</b> e distillando non si separa più. È il motivo per cui da una miscela di acqua e alcol, distillando, ci si ferma intorno al 96% di alcol.'],
 ['idea', 'Il parallelo con i gas: il gas ideale fa finta che le attrazioni <b>non ci siano</b>, la soluzione ideale fa finta che siano <b>tutte uguali</b>. In tutti e due i casi il modello cede quando la natura delle molecole comincia a contare.'],
 ['err', 'Pensare che «positiva» voglia dire «forze più forti». Il segno si riferisce alla <b>pressione</b>: positiva = P sopra la retta = forze A–B più deboli.'],
 ['ricorda', ['Il confronto da fare: A–B contro A–A e B–B.', 'La catena: forze → fuga → pressione → temperatura di ebollizione.', 'Perché una deviazione negativa libera calore.', 'Un esempio per ciascun caso, spiegato con i legami.']],
 ['prova', [
  ['Mescoli due liquidi e il becher si scalda da solo. Che deviazione ti aspetti?', 'Negativa. Il calore liberato dice che i legami A–B sono più forti di quelli che hai rotto: le molecole sono più trattenute e P è sotto la retta.'],
  ['Una soluzione ideale con X_A = 0,5, P°_A = 200 torr, P°_B = 100 torr dovrebbe dare 150 torr. Ne misuri 170. Che cosa concludi?', 'La pressione è più alta del previsto: deviazione positiva, quindi forze A–B più deboli. La miscela bolle a temperatura più bassa di quella ideale.'],
  ['Perché agli estremi del grafico la deviazione sparisce?', 'Perché lì c’è un solo liquido, circondato solo da sé stesso: di forze A–B non ce ne sono.']]]
] },

'd14-4': { domanda: 'Sciolgo nell’acqua qualcosa che non evapora, come zucchero o sale. Perché l’acqua evapora meno, se il sale non c’entra niente con il vapore?', pezzi: [
 ['h', 'Un soluto che non evapora'],
 ['p', 'Da qui in poi A è il <b>solvente</b> (di solito acqua) e B un <b>soluto non volatile</b>. Non volatile vuol dire P°_B ≃ 0: B resta tutto nel liquido. Nel vapore c’è <b>solo A</b>. Sopra l’acqua salata trovi vapore d’acqua e basta, niente sale.'],
 ['fig', figSuperficie(), 'Rosa il soluto. Le molecole d’acqua sono trattenute come prima, ma in superficie ce n’è qualcuna in meno, e quindi ne scappano meno.'],
 ['p', 'Il soluto occupa posti senza mandare niente nel vapore. È il ragionamento di Raoult della pagina prima, con P_B = 0.'],
 ['passi', 'Di quanto scende la pressione', [['P = X_A · P°_A', 'nel vapore c’è solo A'], ['P = (1 − X_B) · P°_A = P°_A − X_B · P°_A', 'X_A = 1 − X_B'], ['ΔP = P°_A − P = X_B · P°_A', 'l’abbassamento: quanto manca per arrivare a P°']]],
 ['f', 'ΔP = X_B · P°_A', [['ΔP', 'di quanto si abbassa la tensione di vapore'], ['X_B', 'frazione molare del <b>soluto</b>'], ['P°_A', 'tensione di vapore del <b>solvente</b> puro']]],
 ['idea', 'Nella formula di B compare solo X_B, cioè <b>quante</b> particelle sono. Non compare <b>che cosa</b> sono. Zucchero, urea o glicerina: a parità di moli, l’effetto è lo stesso. Le proprietà fatte così si chiamano <b>colligative</b>.'],
 ['p', 'Due modi di scrivere la stessa cosa, da non mischiare: con <b>P</b> va la X del solvente, con <b>ΔP</b> va la X del soluto.'],
 ['es', 'slide 14, con il conto corretto', '100 g di glucosio (M = 180,16 g/mol) in 1000 g di acqua a 28 °C. L’acqua pura ha P° = 28,35 torr. Quanto vale la pressione di vapore della soluzione?', [
  '<b>Moli.</b> n_{acqua} = 1000/18,016 = 55,5 mol; n_{glucosio} = 100/180,16 = 0,555 mol.',
  '<b>Frazione molare del solvente.</b> X_{acqua} = 55,5/(55,5 + 0,555) = 0,990.',
  '<b>Raoult.</b> P = 0,990 · 28,35 = 28,07 torr.',
  '<b>Ha senso?</b> C’è una molecola di glucosio ogni 100 d’acqua, quindi P scende di circa l’1%: ΔP = 0,28 torr. Torna.'],
  'P = 28,07 torr.'],
 ['slide', 'La slide 14 scrive 1000/18,016 = <b>5,55</b> mol invece di 55,5: è saltata la virgola. Da lì vengono X = 0,909 e P = 25,77 torr, che sono sbagliati. Puoi accorgertene senza rifare il conto: un litro d’acqua sono sempre circa 55,5 mol.'],
 ['h', 'Soluzioni diluite: compare la molalità'],
 ['p', 'Se il soluto è poco (n_B molto minore di n_A), la somma n_A + n_B è praticamente n_A. Con questa approssimazione X_B si scrive con la molalità. Il passaggio serve, perché apre la strada alla pagina su ebollizione e congelamento.'],
 ['passi', 'Da X_B alla molalità (slide 18)', [['X_B = ' + fr('n_B', 'n_A + n_B') + ' ≃ ' + fr('n_B', 'n_A'), 'trascuro n_B vicino a n_A'], ['X_B ≃ ' + fr('n_B', 'q_A') + ' · M(A)', 'n_A = q_A/M(A), e la massa molare sale al numeratore'], ['X_B ≃ m_B · ' + fr('M(A)', '1000'), 'perché m_B = 1000 · n_B/q_A'], ['ΔP ≃ m_B · ' + fr('M(A)', '1000') + ' · P°_A = m_B · K_A', 'metto in K_A tutto ciò che dipende solo dal solvente']]],
 ['p', 'Il succo: <b>in una soluzione diluita ΔP è proporzionale alla molalità</b>. Raddoppi il soluto, raddoppi l’abbassamento. Quanto è buona l’approssimazione? Nell’esempio di prima m_B = 0,555 e ΔP ≃ 0,284 torr, contro 0,281 del conto esatto: un errore dell’1%.'],
 ['h', 'A che cosa serve: pesare le molecole'],
 ['p', 'Se conosci P e P° puoi contare le moli di soluto. Se hai anche pesato il soluto, dividi e trovi la sua <b>massa molare</b>. È un modo per capire che sostanza hai in mano.'],
 ['es', 'slide 22', '15,6 g di un composto non volatile in 200 g di acqua. La soluzione ha P = 4,512 torr, l’acqua pura P° = 4,620 torr. Qual è la massa molare del composto?', [
  '<b>Che cosa cerco.</b> M = grammi/moli. I grammi li ho, mi mancano le moli n_c.',
  '<b>Raoult al contrario.</b> P/P° = X_{acqua} = n_{acqua}/(n_{acqua} + n_c). Capovolgo la frazione: P°/P = 1 + n_c/n_{acqua}.',
  '<b>Isolo n_c.</b> n_c = n_{acqua} · (P°/P − 1).',
  '<b>Numeri.</b> n_{acqua} = 200/18,016 = 11,10 mol. P°/P − 1 = 4,620/4,512 − 1 = 0,02394. Quindi n_c = 0,2657 mol.',
  '<b>Massa molare.</b> M = 15,6/0,2657 = 58,7 g/mol.'],
  '58,7 g/mol. Capovolgere la frazione è il trucco che evita un’equazione brutta.'],
 ['err', 'Arrotondare P°/P troppo presto. Qui vale 1,0239 e a te interessa solo ciò che sta dopo l’1: se scrivi 1,02 sbagli il risultato del 20%. Tieni almeno 4 cifre dopo la virgola.'],
 ['err', 'Usare i grammi di soluzione al posto di quelli di acqua per trovare n_{acqua}. Le moli di solvente si fanno solo con la massa del solvente.'],
 ['int', 'Se il soluto si divide in ioni (come NaCl), in X_B devi contare le <b>particelle</b>, non le unità che hai versato. Lo trovi nella pagina sugli elettroliti.'],
 ['ricorda', ['Che cosa c’è nel vapore sopra una soluzione di un soluto non volatile.', 'Perché P scende, guardando la superficie.', 'Quando usare X_A e quando X_B.', 'Che cosa vuol dire «colligativa».', 'Come si trova una massa molare da P e P°.']],
 ['prova', [
  ['Due bicchieri con la stessa acqua: in uno 0,1 mol di glucosio, nell’altro 0,1 mol di urea. Quale evapora meno?', 'Nessuno dei due: stesse moli, stesso X_B, stesso ΔP. Non conta che molecola è (nessuna delle due si divide in ioni).'],
  ['E se metti 10 g di glucosio in uno e 10 g di urea nell’altro?', 'Adesso sì che c’è differenza. L’urea ha massa molare minore (60 contro 180), quindi 10 g sono il triplo delle moli: con l’urea la pressione scende di più.'],
  ['Perché P di una soluzione di soluto non volatile non può superare P°?', 'Perché P = X_A · P°_A e X_A è sempre minore di 1.']]]
] },

'd14-5': { domanda: 'Perché si butta il sale sulle strade ghiacciate, e perché la stessa soluzione congela più in basso ma bolle più in alto?', pezzi: [
 ['h', 'Una causa, due effetti'],
 ['p', 'Il soluto abbassa la tensione di vapore: lo sai dalla pagina prima. Detto in altro modo, <b>il solvente sta più volentieri nel liquido</b>. Allora per farlo uscire dal liquido, da qualunque parte, devi insistere di più: scaldare di più per farlo bollire, raffreddare di più per farlo congelare. Il liquido allarga il suo territorio dai due lati.'],
 ['h', 'Perché bolle più in alto'],
 ['p', 'Un liquido bolle quando la sua tensione di vapore arriva alla pressione esterna, di solito 1 atm. L’acqua pura ci arriva a 100 °C. La soluzione, a 100 °C, è ancora sotto: va scaldata un po’ di più.'],
 ['h', 'Perché congela più in basso'],
 ['p', 'A 0 °C, tra ghiaccio e acqua pura, c’è uno scambio in pari: tante molecole si staccano dal ghiaccio quante ci si attaccano. Aggiungi sale. Il ghiaccio è fatto di <b>sola acqua</b>, quindi continua a perdere molecole come prima. Dal liquido però ne arrivano meno, perché una parte dei posti è del sale. Il pareggio salta e <b>il ghiaccio si scioglie</b>. Per ritrovarlo bisogna scendere di temperatura. È ciò che succede sulla strada.'],
 ['fig', figStati(), 'Segui la riga di 1 atm da sinistra a destra: incontri prima il congelamento, poi l’ebollizione. Per la soluzione il primo arriva prima dello 0 e il secondo dopo il 100. Le distanze sono esagerate per farle vedere: in acqua ΔT_cr è circa 3,6 volte ΔT_eb.'],
 ['h', 'Le due formule'],
 ['f', 'ΔT_eb = k_eb · m_B &nbsp;&nbsp;&nbsp; ΔT_cr = k_cr · m_B', [['ΔT', 'di quanto si sposta la temperatura, sempre positivo'], ['m_B', 'molalità del soluto (mol per kg di <b>solvente</b>)'], ['k_eb', 'costante ebullioscopica del solvente: per l’acqua 0,512 °C·kg/mol'], ['k_cr', 'costante crioscopica del solvente: per l’acqua 1,86 °C·kg/mol']]],
 ['p', 'La costante si legge così: k_cr = 1,86 vuol dire che <b>ogni mole di particelle in un chilo d’acqua abbassa il congelamento di 1,86 °C</b>. Dipende solo dal solvente: cambi soluto, k resta quella; cambi solvente, cambia.'],
 ['passi', 'Da dove vengono (slide 19–20)', [['ΔP ≃ K_A · m_B', 'soluzione diluita, dalla pagina prima'], ['ΔT ≃ k · ΔP', 'nel grafico, su un tratto così piccolo, le curve sono quasi segmenti dritti: se una scende del doppio, l’incrocio con 1 atm si sposta del doppio'], ['ΔT ≃ k · K_A · m_B', 'metto insieme'], ['ΔT = k_eb · m_B', 'il prodotto di due costanti è una costante. Per il congelamento è uguale, con un’altra k']]],
 ['p', 'Il «quasi segmenti dritti» è il motivo per cui queste formule valgono solo per soluzioni <b>diluite</b>. Con un antigelo molto concentrato danno una stima, non il valore vero.'],
 ['idea', 'Le formule danno lo <b>spostamento</b>, non la temperatura. L’ultimo passo è sempre: T_eb = T_eb del solvente <b>+</b> ΔT_eb, T_cr = T_cr del solvente <b>−</b> ΔT_cr. Per l’acqua a 1 atm: 100 + ΔT_eb e 0 − ΔT_cr.'],
 ['es', 'inventato per questa pagina', '0,20 mol di un soluto non volatile, che non si divide in ioni, in 250 g di acqua. A che temperatura congela e a quale bolle, a 1 atm?', [
  '<b>Molalità.</b> m_B = 0,20/0,250 = 0,80 mol/kg.',
  '<b>Congelamento.</b> ΔT_cr = 1,86 · 0,80 = 1,488 °C, quindi T_cr = 0 − 1,49 = −1,49 °C.',
  '<b>Ebollizione.</b> ΔT_eb = 0,512 · 0,80 = 0,4096 °C, quindi T_eb = 100 + 0,41 = 100,41 °C.'],
  'Congela a −1,49 °C e bolle a 100,41 °C. L’effetto sul congelamento è più grande.'],
 ['es', 'al contrario: trovare la massa molare', '6,00 g di una sostanza che non si divide in ioni, sciolti in 100 g di acqua, fanno congelare la soluzione a −1,86 °C. Qual è la sua massa molare?', [
  '<b>Da ΔT alla molalità.</b> m_B = 1,86/1,86 = 1,00 mol/kg.',
  '<b>Dalla molalità alle moli.</b> In 0,100 kg d’acqua: n = 1,00 · 0,100 = 0,100 mol.',
  '<b>Dalle moli alla massa molare.</b> M = 6,00/0,100 = 60,0 g/mol.'],
  '60,0 g/mol: potrebbe essere urea (60,06 g/mol).'],
 ['int', 'Perché k_cr è più grande di k_eb? Per i due passaggi vale la stessa formula, k = R · T² · M(A)/(1000 · ΔH), dove ΔH è il calore del passaggio di stato. Fondere il ghiaccio costa molto meno che far evaporare l’acqua (6,01 contro 40,66 kJ/mol), e ΔH sta al denominatore. Coi numeri dell’acqua vengono 1,86 e 0,513: praticamente i valori delle tabelle.'],
 ['int', 'Una soluzione non congela tutta alla stessa temperatura. Il ghiaccio che si forma è acqua quasi pura, il liquido che resta è sempre più concentrato e congela sempre più in basso. T_cr è la temperatura a cui compare il <b>primo</b> ghiaccio.'],
 ['err', 'Dare come risposta ΔT invece della temperatura, o sbagliare il segno. Controllo da due secondi: la soluzione deve congelare <b>sotto</b> e bollire <b>sopra</b> il solvente puro.'],
 ['err', 'Trasformare ΔT in kelvin aggiungendo 273. Una <b>differenza</b> di temperatura è uguale in °C e in K: 1,49 °C di differenza sono 1,49 K.'],
 ['err', 'Usare i kg di soluzione. In una miscela al 25% in peso, su 100 g di soluzione il solvente è 75 g.'],
 ['ricorda', ['Perché il soluto alza una temperatura e abbassa l’altra, partendo da una causa sola.', 'Che cosa significa il numero 1,86.', 'Perché si usa la molalità.', 'Perché le formule valgono solo per soluzioni diluite.', 'Come disegnare il diagramma di stato di solvente e soluzione.']],
 ['prova', [
  ['Il ghiaccio che si forma da acqua salata è salato?', 'Quasi per niente: nel cristallo entra solo l’acqua, il sale resta nel liquido. È proprio questo che fa abbassare il punto di congelamento.'],
  ['Il sale nell’acqua della pasta la fa bollire molto più in alto?', 'No. Con 10 g di NaCl in 1 kg d’acqua le particelle sono circa 0,342 mol: ΔT_eb = 0,512 · 0,342 = 0,18 °C. Il sale si mette per il sapore.'],
  ['In montagna P esterna è minore di 1 atm. Le formule valgono ancora?', 'Lo spostamento sì, quasi uguale. Cambia il punto di partenza: l’acqua pura bolle sotto i 100 °C, e ΔT_eb si aggiunge a quella temperatura.']]]
] },

'd14-6': { domanda: 'Sciolgo le stesse moli di zucchero e di sale. Perché il sale abbassa il congelamento il doppio?', pezzi: [
 ['h', 'Le quattro proprietà colligative insieme'],
 ['p', 'Sono quattro effetti diversi con la stessa radice: dipendono da <b>quante particelle</b> di soluto ci sono, non da quali.'],
 ['tab', ['Proprietà', 'Formula (non elettrolita)', 'In parole'], [
  ['Abbassamento della tensione di vapore', 'ΔP = X_B · P°_A', 'evapora meno'],
  ['Innalzamento ebullioscopico', 'ΔT_eb = k_eb · m_B', 'bolle più in alto'],
  ['Abbassamento crioscopico', 'ΔT_cr = k_cr · m_B', 'congela più in basso'],
  ['Pressione osmotica', 'π = c · R · T', 'richiama solvente (pagina successiva)']]],
 ['p', 'La parola chiave è <b>particelle</b>. Finora una mole di soluto dava una mole di particelle. Ma se il soluto si rompe in ioni, le particelle diventano di più, e tutti e quattro gli effetti crescono insieme.'],
 ['h', 'I tre tipi di soluto'],
 ['fig', figParticelle(), 'Hai versato sempre 4 unità. Il glucosio resta intero (giallo), NaCl si divide tutto, un acido debole HA solo in parte: qui una molecola su 4.'],
 ['ul', ['<b>Non elettrolita</b> (glucosio, urea): si scioglie restando intero. Versi n₀, trovi n₀.', '<b>Elettrolita forte</b> (NaCl): si divide <b>tutto</b> in ioni. Da ogni NaCl escono Na⁺ e Cl⁻: versi n₀, trovi 2n₀.', '<b>Elettrolita debole</b>: se ne divide solo una parte, il resto rimane intero. Trovi una via di mezzo.']],
 ['h', 'Quanto si divide: α'],
 ['f', 'α = ' + fr('n₁', 'n₀'), [['α', 'grado di dissociazione: la frazione di unità che si è divisa, tra 0 e 1'], ['n₁', 'moli che si sono divise'], ['n₀', 'moli versate all’inizio']]],
 ['p', 'α = 0 vuol dire non elettrolita, α = 1 elettrolita forte, in mezzo elettrolita debole. Se α = 0,25 se ne è divisa una su quattro.'],
 ['p', 'Contiamo le particelle per HA ⇌ H⁺ + A⁻, come fa la tabella della slide 24:'],
 ['tab', ['', 'HA', 'H⁺', 'A⁻', 'Totale'], [['Appena sciolto', 'n₀', '0', '0', 'n₀'], ['All’equilibrio', 'n₀ − αn₀', 'αn₀', 'αn₀', 'n₀(1 + α)']]],
 ['p', 'Ogni molecola che si divide ne fa sparire una e ne crea due: il guadagno netto è <b>+1</b>. Se si dividono αn₀ molecole, il totale cresce di αn₀.'],
 ['slide', 'La slide 24 usa <b>HI</b> come esempio di elettrolita debole. I conti della tabella sono giusti, l’esempio no: HI è un acido <b>forte</b>, in acqua si divide tutto. Un acido debole vero è per esempio HF o l’acido acetico.'],
 ['h', 'Il caso generale e il fattore di van ’t Hoff'],
 ['p', 'Un soluto qualsiasi A_pB_q si divide in p ioni di un tipo e q dell’altro. In tutto <b>ν = p + q</b> ioni per unità: 2 per NaCl, 3 per CaCl₂.'],
 ['passi', 'Quante particelle in tutto', [['n_tot = n₀(1 − α) + pαn₀ + qαn₀', 'intere rimaste + ioni di un tipo + ioni dell’altro'], ['n_tot = n₀[1 − α + α(p + q)]', 'raccolgo n₀'], ['n_tot = n₀[1 + α(ν − 1)]', 'scrivo ν e raccolgo α. Ogni unità che si divide fa guadagnare ν − 1 particelle']]],
 ['f', 'i = 1 + α(ν − 1)', [['i', 'fattore di van ’t Hoff: <b>quante particelle ottieni per ogni unità versata</b>'], ['ν', 'ioni che escono da un’unità']]],
 ['tab', ['Soluto', 'ν', 'α', 'i'], [['Glucosio', '–', '0', '1'], ['NaCl', '2', '1', '2'], ['CaCl₂, MgCl₂, Na₂SO₄', '3', '1', '3'], ['AlCl₃', '4', '1', '4'], ['HA debole con α = 0,10', '2', '0,10', '1,10']]],
 ['idea', 'Con i, tutte le formule si aggiornano nello stesso modo: <b>dove c’era la quantità di soluto, metti i volte quella quantità</b>. ΔT_cr = i · k_cr · m_B, ΔT_eb = i · k_eb · m_B, π = i · c · R · T. In X_B, conta i · n_B moli di particelle sia sopra sia sotto.'],
 ['h', 'Esempi'],
 ['es', 'slide 28', 'Quanti grammi di NaCl servono in 1 kg d’acqua per abbassare il congelamento di 0,5 °C? E quanti di MgCl₂? (k_cr = 1,86; masse molari della slide: 58,45 e 94,94 g/mol)', [
  '<b>Quante particelle servono.</b> ΔT_cr = k_cr · m, quindi m = 0,5/1,86 = 0,2688 mol di particelle per kg (la slide arrotonda a 0,269). Questo numero non dipende dal sale.',
  '<b>NaCl ne dà 2 per unità.</b> Bastano 0,2688/2 = 0,1344 mol, cioè 0,1344 · 58,45 = 7,86 g.',
  '<b>MgCl₂ ne dà 3.</b> Bastano 0,2688/3 = 0,0896 mol, cioè 0,0896 · 94,94 = 8,51 g.'],
  '7,86 g di NaCl oppure 8,51 g di MgCl₂. Di MgCl₂ servono meno moli ma più grammi, perché ogni mole pesa di più.'],
 ['slide', 'Nel testo della slide 28 c’è scritto <b>CaCl₂</b>, ma lo svolgimento usa <b>MgCl₂</b>. Con CaCl₂ (110,98 g/mol) il risultato sarebbe 0,0896 · 110,98 = 9,94 g. Inoltre la massa molare di MgCl₂ è 95,21, non 94,94: cambia poco, 8,53 g invece di 8,51.'],
 ['es', 'trovare α da una misura', 'Una soluzione 0,100 m di un acido debole HA congela a −0,205 °C. Quanto è dissociato? (k_cr = 1,86)', [
  '<b>Quanto dovrebbe fare se restasse intero.</b> 1,86 · 0,100 = 0,186 °C.',
  '<b>Quanto fa davvero, in proporzione.</b> i = 0,205/0,186 = 1,10.',
  '<b>Da i ad α.</b> Per HA ν = 2, quindi i = 1 + α e α = 0,10.'],
  'α = 0,10: una molecola su dieci è divisa. Un termometro ti ha detto che cosa fanno le molecole.'],
 ['int', 'Nei sali veri i è un po’ più basso di quello teorico. Gli ioni di segno opposto si attraggono, e ogni tanto due si muovono insieme contando come una particella sola. L’effetto cresce con la concentrazione e con la carica degli ioni.'],
 ['err', 'Contare gli atomi invece degli ioni. CaCl₂ dà 3 particelle (Ca²⁺ e due Cl⁻), ma Na₂SO₄ ne dà 3 e non 7: SO₄²⁻ resta un pezzo unico.'],
 ['err', 'Moltiplicare per i due volte. Se hai già calcolato la molalità delle <b>particelle</b>, i è dentro: non rimetterlo.'],
 ['ricorda', ['Le quattro proprietà e che cosa hanno in comune.', 'La differenza tra non elettrolita, forte e debole, in termini di α.', 'Come si arriva a i = 1 + α(ν − 1) contando le particelle.', 'Dove si mette i in ogni formula.']],
 ['prova', [
  ['Metti in ordine di temperatura di congelamento, dalla più bassa: glucosio 0,2 m, NaCl 0,15 m, CaCl₂ 0,08 m.', 'Conta le particelle: 0,2 · 1 = 0,20; 0,15 · 2 = 0,30; 0,08 · 3 = 0,24. Più particelle, più in basso: NaCl, poi CaCl₂, poi glucosio.'],
  ['Se α = 0 quanto vale i? E se α = 1?', 'Con α = 0, i = 1: non è cambiato niente. Con α = 1, i = ν: si è diviso tutto.'],
  ['Perché il sale antighiaccio più efficace a parità di moli è CaCl₂ e non NaCl?', 'Dà 3 ioni invece di 2, quindi a parità di moli l’effetto è una volta e mezzo.']]]
] },

'd14-7': { domanda: 'Condisci l’insalata con il sale e dopo dieci minuti è floscia, in un lago d’acqua. Chi ha tirato fuori l’acqua dalle foglie?', pezzi: [
 ['h', 'La membrana che lascia passare solo il solvente'],
 ['p', 'Una <b>membrana semipermeabile</b> ha pori che fanno passare le molecole di solvente ma non quelle di soluto. La membrana delle cellule, in prima approssimazione, è fatta così. Metti da una parte solvente puro, dall’altra una soluzione: che cosa succede?'],
 ['p', 'Le molecole d’acqua attraversano nei <b>due versi</b>. Ma dal lato della soluzione una parte dei posti davanti ai pori è del soluto, che non passa: da lì ne partono meno. Il bilancio è a favore dell’altro verso, e l’acqua si accumula <b>nella soluzione</b>. Questo flusso si chiama <b>osmosi</b>.'],
 ['idea', 'L’acqua va <b>verso dove c’è più soluto</b>, cioè verso dove di acqua «libera» ce n’è meno. È come se la soluzione cercasse di diluirsi. Sull’insalata, il sale fuori vince e l’acqua esce dalle foglie.'],
 ['fig', figOsmosi(), 'A sinistra: il solvente passa verso la soluzione, che sale. A destra: un pistone preme sulla soluzione quanto basta perché i due flussi si pareggino.'],
 ['h', 'La pressione osmotica'],
 ['p', 'Puoi fermare l’osmosi premendo sulla soluzione: spingi, e le molecole d’acqua tornano indietro più facilmente. La <b>pressione osmotica π</b> è proprio la pressione da applicare alla soluzione per <b>arrestare il flusso netto</b> di solvente.'],
 ['p', 'Due parole contano. «Netto»: le molecole continuano a passare, ma in pari nei due versi. «Da applicare»: π non è una pressione che la soluzione ha sempre dentro di sé, è quella che serve per tenere ferma l’acqua.'],
 ['f', 'π = i · c · R · T', [['c', 'concentrazione <b>molare</b> del soluto (mol/L)'], ['i', 'fattore di van ’t Hoff: 1 per un non elettrolita, e allora π = cRT'], ['R', '0,0821 L·atm/(mol·K), per avere π in atm'], ['T', 'temperatura in <b>kelvin</b>']]],
 ['p', 'Ti ricorda qualcosa? Siccome c = n/V, puoi scriverla πV = nRT: è identica alla legge dei gas ideali. In una soluzione diluita le particelle di soluto sono lontane tra loro e si ignorano, come le molecole di un gas. Anche qui conta solo quante sono.'],
 ['h', 'È un effetto grande'],
 ['es', 'inventato per questa pagina', 'Quanto vale π per una soluzione 0,100 M di glucosio a 25 °C? A che altezza d’acqua corrisponde? (1 atm regge circa 10,3 m d’acqua)', [
  '<b>Temperatura in kelvin.</b> T = 25 + 273,15 = 298,15 K.',
  '<b>Formula, con i = 1.</b> π = 0,100 · 0,0821 · 298,15 = 2,45 atm.',
  '<b>In metri d’acqua.</b> 2,45 · 10,3 = 25 m circa.'],
  '2,45 atm, una colonna d’acqua alta come un palazzo di otto piani.'],
 ['p', 'Confronta: la stessa soluzione congela appena 0,19 °C più in basso (1,86 · 0,100). Pochi decimi di grado contro due atmosfere e mezzo. Per questo la pressione osmotica è il metodo giusto quando le moli sono <b>pochissime</b>: proteine e polimeri hanno molecole enormi, quindi in un grammo ce ne sono poche, e ΔT_cr sarebbe troppo piccolo da misurare.'],
 ['int', 'Per la massa molare si gira la formula: da π trovi c = π/(R · T), poi le moli in quel volume, poi M = grammi/moli. È lo stesso schema delle altre proprietà colligative: <b>misura → moli → massa molare</b>.'],
 ['h', 'Confrontare due soluzioni'],
 ['p', 'Se ai due lati della membrana ci sono due soluzioni, conta chi ha più <b>particelle</b> per litro (i · c).'],
 ['ul', ['Stesso i · c: stessa π, nessun flusso netto. Si dicono <b>isotoniche</b>.', 'Quella con i · c maggiore (<b>ipertonica</b>) riceve acqua.', 'Quella con i · c minore (<b>ipotonica</b>) la perde.']],
 ['es', 'la soluzione fisiologica', 'La soluzione fisiologica contiene 9,0 g di NaCl (58,44 g/mol) in un litro. Quanto vale π a 37 °C?', [
  '<b>Molarità.</b> c = 9,0/58,44 = 0,154 mol/L.',
  '<b>Particelle.</b> NaCl si divide in 2: i · c = 2 · 0,154 = 0,308 mol/L.',
  '<b>Formula.</b> T = 310,15 K, quindi π = 0,308 · 0,0821 · 310,15 = 7,84 atm.'],
  'Circa 7,8 atm, come il sangue: per questo si può mettere in vena. Con acqua pura i globuli rossi si gonfierebbero fino a rompersi.'],
 ['int', 'E se premi <b>più</b> di π? Il flusso si inverte e dalla soluzione esce acqua pura. È l’<b>osmosi inversa</b>, usata per ricavare acqua dolce dal mare.'],
 ['err', 'Dire che l’acqua va «dalla più concentrata alla meno concentrata». È il contrario, se per concentrazione intendi quella del soluto: va dalla soluzione <b>più diluita</b> alla <b>più concentrata</b>.'],
 ['err', 'Lasciare T in gradi Celsius, o usare la molalità. Qui servono kelvin e mol/L. È l’unica delle quattro proprietà che usa la molarità.'],
 ['ricorda', ['Che cosa fa passare e che cosa ferma una membrana semipermeabile.', 'In che verso va il solvente, e perché.', 'La definizione di pressione osmotica, con la parola «netto».', 'Il parallelo con PV = nRT.', 'Perché è adatta a molecole molto grandi.']],
 ['prova', [
  ['Metti un’uva passa nell’acqua: che cosa succede?', 'Si gonfia. Dentro è piena di zuccheri, fuori c’è acqua quasi pura: l’acqua entra, verso dove il soluto è di più.'],
  ['Glucosio 0,2 M e NaCl 0,1 M ai due lati di una membrana. Dove va l’acqua?', 'Da nessuna parte: 0,2 · 1 = 0,2 e 0,1 · 2 = 0,2. Sono isotoniche.'],
  ['Quando il flusso netto si ferma, le molecole stanno ferme?', 'No, passano nei due versi alla stessa velocità. È un equilibrio dinamico, come tra liquido e vapore.']]]
] }
});
g.TEORIA_B5 = { pressioni: pressioni, dopo: dopo, SOLUTI: SOLUTI };
})(typeof window !== 'undefined' ? window : globalThis);
