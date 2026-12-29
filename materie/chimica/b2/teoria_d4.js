/* Teoria del Blocco 2 · dispensa 4 (legame ionico, covalente, metallico), 17 slide della prof.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d4_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C;

function griglia(sposta, metallo) {
 var h = '', r, k, x, y, piu;
 for (r = 0; r < 3; r++) for (k = 0; k < 4; k++) { x = 26 + k * 32 + (sposta && r === 0 ? 32 : 0); y = 34 + r * 32; piu = metallo || (r + k) % 2 === 0; if (x > 140) continue; h += T.palla(x, y, metallo ? 12 : 14, piu ? C.d : C.p, '', 0.45) + s(x, y + 5, piu ? '+' : '−', { a: 'middle', b: 1 }); }
 if (metallo) [[42, 20], [75, 19], [107, 21], [10, 50], [43, 48], [73, 52], [106, 49], [140, 51], [9, 83], [41, 81], [75, 83], [105, 81], [139, 84], [43, 115], [74, 116], [107, 114]].forEach(function (e) { h += '<circle cx="' + e[0] + '" cy="' + e[1] + '" r="3" fill="' + C.s + '"/>'; });
 if (sposta && !metallo) for (k = 0; k < 3; k++) h += T.linea(58 + k * 32 - 8, 50, 58 + k * 32 + 8, 50, C.s, 0, 3);
 return h + (sposta ? T.freccia(8, 14, 60, 14, C.s) : '');
}
function figSale() { return [T.svg(160, 158, 'Reticolo ionico: ogni ione ha vicini di segno opposto', griglia(0, 0) + s(80, 146, 'prima: si attraggono', { a: 'middle', g: 13 })), T.svg(160, 158, 'La fila in alto è scivolata di un posto: ora cariche uguali sono una sopra l’altra', griglia(1, 0) + s(80, 146, 'dopo: si respingono', { a: 'middle', g: 13 }))]; }
function figMetallo() { return [T.svg(160, 158, 'Metallo: ioni positivi in un mare di elettroni', griglia(0, 1) + s(80, 146, 'prima', { a: 'middle', g: 13 })), T.svg(160, 158, 'La fila in alto è scivolata, ma gli elettroni sono ancora attorno a tutti gli ioni', griglia(1, 1) + s(80, 146, 'dopo: regge ancora', { a: 'middle', g: 13 }))]; }
function figNuvole() {
 return [['Cl–Cl', 'puro', 0], ['H–Cl', 'polare', 1], ['Na⁺ Cl⁻', 'ionico', 2]].map(function (z, i) {
  var h = i === 0 ? '<ellipse cx="80" cy="62" rx="58" ry="28" fill="var(--p)" fill-opacity=".4" stroke="var(--p)"/>' : i === 1 ? '<path d="M28 62 C34 44 58 44 74 34 C104 16 142 34 142 62 C142 90 104 108 74 90 C58 80 34 80 28 62Z" fill="var(--p)" fill-opacity=".4" stroke="var(--p)"/>' : '<circle cx="42" cy="62" r="16" fill="var(--d)" fill-opacity=".4" stroke="var(--d)"/><circle cx="106" cy="62" r="32" fill="var(--p)" fill-opacity=".4" stroke="var(--p)"/>';
  h += T.palla(i === 2 ? 42 : 46, 62, 4, C.tx) + T.palla(i === 2 ? 106 : i ? 110 : 114, 62, 4, C.tx);
  if (i === 1) h += s(34, 34, 'δ+', { b: 1, c: C.d }) + s(134, 26, 'δ−', { b: 1, c: C.p });
  return T.svg(160, 158, z[0] + ': nuvola ' + ['simmetrica', 'spostata verso il cloro', 'passata tutta al cloro'][i], h + s(80, 124, z[0], { a: 'middle', b: 1 }) + s(80, 146, z[1], { a: 'middle', g: 13 }));
 });
}

SITO.teoria('chimica', 'b2', {
'd4': { filo: 'Sale, rame, diamante: tre solidi, tre caratteri opposti. La domanda è sempre <b>chi tiene insieme che cosa?</b> Ioni che si attraggono, elettroni condivisi, elettroni in comune fra tutti. Se sai rispondere, fragilità, conducibilità e punto di fusione <b>si deducono</b>.' },

'd4-1': { domanda: 'Perché il sale si spacca con un colpo e il rame no?', pezzi: [
 ['h', 'Nasce da un trasferimento'],
 ['p', 'Metti un atomo che molla facilmente gli elettroni (Na, ionizzazione bassa) vicino a uno che li vuole (Cl, affinità alta). Un elettrone passa. Restano Na⁺ e Cl⁻, cioè due cariche opposte che si attirano. Il <b>legame ionico</b> è solo questo: attrazione elettrica.'],
 ['p', 'Quell’attrazione però non ha una direzione preferita. Na⁺ attira tutti i Cl⁻ attorno, e ognuno di loro attira altri Na⁺. Il risultato non è una coppia, è un <b>reticolo</b> che continua in tutte le direzioni.'],
 ['idea', 'Non esiste «la molecola di NaCl». La formula è una <b>ricetta</b>: un Na per ogni Cl. Si chiama <b>unità di formula</b>.'],
 ['h', 'Quanti vicini ci stanno'],
 ['p', 'Il <b>numero di coordinazione</b> (NC) è quanti ioni di segno opposto circondano ogni catione. È un problema di spazio: attorno a un catione piccolo ci stanno pochi anioni prima che si tocchino fra loro. Conta il rapporto dei raggi.'],
 ['f', 'ρ = ' + fr('r⁺', 'r⁻'), [['r⁺', 'raggio del catione'], ['r⁻', 'raggio dell’anione, di solito più grande']]],
 ['tab', ['ρ', 'NC', 'Forma', 'Esempio'], [['0,155–0,225', '3', 'trigonale', ''], ['0,225–0,414', '4', 'tetraedrica', 'ZnS'], ['0,414–0,732', '6', 'ottaedrica', 'NaCl'], ['0,732–1', '8', 'cubica', 'CsCl']]],
 ['es', 'il conto per il sale', 'Con i raggi della dispensa 3: Na⁺ 1,16 Å, Cl⁻ 1,67 Å.', ['<b>Rapporto.</b> ' + fr('1,16', '1,67') + ' = 0,69.', '<b>Tabella.</b> Fra 0,414 e 0,732: NC 6.'], 'Sei Cl⁻ attorno a ogni Na⁺, e infatti è così. La prof avverte che la regola è indicativa: con LiF darebbe 8, ma anche LiF ha NC 6.'],
 ['h', 'Quanto è forte'],
 ['f', 'E = k · ' + fr('Q₊ · Q₋', 'r'), [['Q', 'cariche: più grandi, più attrazione'], ['r', 'distanza fra i centri: più piccola, più attrazione'], ['segno', 'cariche opposte, E negativa: stare vicini conviene']]],
 ['p', 'L’<b>energia reticolare</b> è quella in gioco quando una mole di solido si forma dagli ioni gassosi. In <b>formazione</b> è negativa (si libera), in <b>dissociazione</b> è positiva (la paghi). Stesso numero, segno opposto.'],
 ['es', 'da dove vengono i numeri della slide 7?', 'LiF −1036, LiCl −853, MgO −3938 kJ/mol. Li spiego con carica e distanza?', [
  '<b>Distanze</b> (somma dei raggi). LiF 0,90 + 1,19 = 2,09 Å; LiCl 0,90 + 1,67 = 2,57 Å; MgO 0,85 + 1,26 = 2,11 Å.',
  '<b>LiF e LiCl</b>, stesse cariche. Distanze: 2,57/2,09 = 1,23. Energie: 1036/853 = 1,21. Quasi uguali.',
  '<b>LiF e MgO</b>, stessa distanza. Cariche: 2 · 2 = 4 volte. Energie: 3938/1036 = 3,8.'],
  'Funziona. La <b>carica</b> pesa molto più del raggio: guarda prima quella.'],
 ['h', 'Dal modello alle proprietà'],
 ['tab', ['Proprietà', 'Perché'], [['duro, fonde in alto', 'per muovere uno ione devi vincere l’attrazione di tutti i vicini'], ['solido: non conduce', 'le cariche ci sono, ma sono <b>bloccate</b>'], ['fuso o in acqua: conduce', 'gli ioni sono liberi di muoversi'], ['fragile', 'il disegno qui sotto']]],
 ['fig', figSale(), 'Il colpo fa scivolare una fila di un posto. Ora + sta su + e − su −: si respingono e il cristallo si apre.'],
 ['err', '«Il sale solido non conduce perché è neutro» o «perché non ha cariche». Ne è pieno: non possono muoversi.'],
 ['err', 'Dire «molecole di NaCl».'],
 ['ricorda', ['Perché si forma un reticolo e non coppie.', 'Che cosa decide il numero di coordinazione.', 'I due fattori dell’energia reticolare e quale pesa di più.', 'Fragilità e conducibilità, spiegate col disegno.']],
 ['prova', [
  ['Fonde più in alto NaF o MgO?', 'MgO: cariche 2 e 2 contro 1 e 1, a distanze simili.'],
  ['MgF₂ ha energia reticolare −2957. Perché sta fra LiF e MgO?', 'Le cariche sono 2 e 1: attrazione intermedia.'],
  ['In acqua il sale conduce. Che cosa trasporta la corrente?', 'Gli ioni idratati, non gli elettroni.']]]
] },

'd4-2': { domanda: 'Due atomi condividono due elettroni. Metà per uno?', pezzi: [
 ['h', 'Condividere abbassa l’energia'],
 ['p', 'Due atomi di Cl: nessuno dei due vuole cedere. Però a tutti e due manca un elettrone. Soluzione: ne mettono <b>uno a testa in comune</b>. Quella coppia sta fra i due nuclei, ed è attirata da tutti e due: li tiene insieme come una colla. È il <b>legame covalente</b>.'],
 ['p', 'Tre teorie lo descrivono, dalla più semplice alla più completa: <b>Lewis</b> (dispensa 5), <b>legame di valenza</b> (dispensa 6), <b>orbitali molecolari</b> (solo citata).'],
 ['h', 'Chi tira di più'],
 ['p', 'Fra due atomi uguali la coppia sta in mezzo. Fra atomi diversi no: quello più <b>elettronegativo</b> la tira dalla sua parte. Non se la prende del tutto, ma dal suo lato c’è un po’ più di negativo (<b>δ−</b>) e dall’altro un po’ più di positivo (<b>δ+</b>).'],
 ['fig', figNuvole(), 'Lo stesso legame, tirato sempre di più. Non sono tre scatole: è una scala continua.'],
 ['tab', ['Differenza di EN', 'Legame', 'Esempio (slide 14)'], [['fino a 0,4', 'covalente puro', 'Br–Br: 0'], ['da 0,4 a 1,7', 'covalente polare', 'H–Cl: 0,9; Hg–Cl: 1,1'], ['oltre 1,9', 'ionico', 'NaCl: 2,1; MgO: 2,3']]],
 ['slide', 'La slide 13 non dice niente <b>fra 1,7 e 1,9</b>. Non è un tuo errore: le soglie sono convenzioni e cambiano da libro a libro. Se un valore cade lì, scrivi «al confine fra polare e ionico» e guarda se è metallo con non metallo.'],
 ['es', 'classificare', 'C–H, N–H, K–F. Valori: C 2,5; H 2,1; N 3,0; K 0,8; F 4,0.', [
  '<b>C–H.</b> 2,5 − 2,1 = 0,4: puro, sul confine.', '<b>N–H.</b> 3,0 − 2,1 = 0,9: polare, δ− su N.', '<b>K–F.</b> 4,0 − 0,8 = 3,2: ionico.'],
  'Sempre il più grande meno il più piccolo. Il segno δ− va su chi ha il valore <b>maggiore</b>.'],
 ['h', 'Da dove salta fuori il numero'],
 ['p', 'Pauling notò che un legame fra atomi diversi è <b>più forte</b> della media dei due legami fra uguali. Quel di più viene dall’attrazione fra δ+ e δ−, quindi misura quanto è sbilanciato il legame.'],
 ['f', '|χ_A − χ_B| = 0,102 · √Δ     Δ = E(AB) − √(E(AA) · E(BB))', [['χ', '«chi»: l’elettronegatività'], ['Δ', 'l’energia <b>in più</b>, in kJ/mol'], ['0,102', 'serve solo per la scala']]],
 ['es', 'H e F (esempio della slide 11)', 'Energie dalla dispensa 5, slide 6: H–F 564, H–H 435, F–F 155 kJ/mol.', [
  '<b>Media dei due.</b> √(435 · 155) = 260.', '<b>In più.</b> 564 − 260 = 304.', '<b>Differenza.</b> 0,102 · √304 = 1,78.'],
  '1,78: vicino all’1,9 che trovi sottraendo i valori arrotondati della tabella (4,0 e 2,1). Un numero astratto che nasce da energie misurate.'],
 ['idea', 'HF ha differenza 1,9 eppure è una molecola, un gas. Gli atomi sono tutti e due non metalli. Quando le soglie ti fanno dubitare, metallo o non metallo è un indizio migliore.'],
 ['int', 'Gli stessi elementi hanno valori un po’ diversi nella dispensa 5 (H 2,2, C 2,6, O 3,4): sono arrotondamenti di tabelle diverse. Usa quelli che ti dà il testo.'],
 ['err', 'Pensare che δ+ e δ− siano cariche intere. Sono frazioni: gli elettroni sono ancora condivisi.'],
 ['err', 'Mettere δ− sull’atomo più grande invece che sul più elettronegativo. In SO₂ lo zolfo è più grande, ma δ− sta sugli ossigeni.'],
 ['ricorda', ['Perché condividere una coppia tiene insieme due nuclei.', 'Le tre fasce di differenza di EN e il buco.', 'Dove va δ−.', 'L’idea di Pauling, a parole.']],
 ['prova', [
  ['Il legame più polare fra H–F, H–Cl e H–Br?', 'H–F: F è il più elettronegativo.'],
  ['Si–O: Si 1,8 e O 3,5. Che legame è?', '1,7: covalente molto polare, proprio al limite.'],
  ['Cl₂ ha legami polari?', 'No, atomi identici: differenza zero.']]]
] },

'd4-3': { domanda: 'Che cosa hanno di speciale i metalli, che si piegano, brillano e conducono?', pezzi: [
 ['h', 'Tutti condividono tutto'],
 ['p', 'Un pezzo di sodio: ogni atomo ha un solo elettrone esterno, tenuto debolmente. Non c’è nessuno a cui darlo, e uno solo non basta per tanti legami. Allora lo mettono <b>in comune tutti</b>. Restano ioni positivi in fila, immersi in un <b>mare di elettroni</b> che non appartengono a nessuno: sono <b>delocalizzati</b>.'],
 ['idea', 'Covalente: due persone si dividono un ombrello. Metallico: una piazza con un tendone. Se qualcuno si sposta, il tendone lo copre lo stesso.'],
 ['fig', figMetallo(), 'Lo stesso scivolamento del sale. Qui però sotto e sopra non ci sono segni opposti da rispettare: la colla (gialla) è ovunque.'],
 ['h', 'Le proprietà escono da sole'],
 ['tab', ['Proprietà', 'Causa nel modello'], [['conduce la corrente', 'gli elettroni sono liberi, anche nel solido'], ['conduce il calore', 'gli elettroni portano in giro anche l’energia'], ['malleabile (fogli), duttile (fili)', 'il legame <b>non è direzionale</b>: gli strati scorrono'], ['lucido e opaco', 'gli elettroni liberi rimandano indietro la luce'], ['NC alto, 8 o 12', 'nessuna direzione da rispettare: ci si impacchetta come arance']]],
 ['p', 'Due cause diverse, da non confondere: per <b>conducibilità e lucentezza</b> servono gli elettroni liberi; per <b>malleabilità</b> serve la <b>non direzionalità</b>.'],
 ['h', 'Perché non fondono tutti alla stessa temperatura'],
 ['p', 'Il mercurio è liquido, il tungsteno resiste oltre 3400 °C. Il legame metallico può essere debole o fortissimo: dipende da quanti elettroni ogni atomo mette nel mare e da quanto sono piccoli gli ioni. Na (uno, ione grande) fonde a 98 °C; Mg (due, ione piccolo) a 650 °C.'],
 ['int', 'Le temperature di fusione qui sopra vengono da tabelle generali, non dalle slide. La slide 17 dice solo che l’intensità del legame varia da metallo a metallo.'],
 ['h', 'I tre a confronto'],
 ['tab', ['', 'Ionico', 'Covalente', 'Metallico'], [['fra', 'metallo e non metallo', 'non metalli', 'metalli'], ['elettroni', 'trasferiti', 'condivisi in due', 'di tutti'], ['direzione', 'no', '<b>sì</b>', 'no'], ['solido conduce', 'no', 'di solito no', 'sì'], ['fuso conduce', '<b>sì</b>', 'no', 'sì'], ['se lo colpisci', 'si spacca', 'dipende', 'si deforma']]],
 ['es', 'riconoscere dalle proprietà', 'Tre solidi. A: conduce da solido, si piega. B: non conduce da solido, conduce da fuso, si spacca. C: fonde a 80 °C, non conduce mai.', [
  '<b>A.</b> Cariche libere nel solido: metallico.', '<b>B.</b> Cariche presenti ma bloccate: ionico.', '<b>C.</b> Nessuna carica libera, fonde basso: molecole covalenti tenute insieme da forze deboli (dispensa 5).'],
  'La domanda che decide è la conducibilità: solido e fuso. Due prove, tre risposte.'],
 ['p', 'E il diamante? È covalente, ma fonde altissimo, perché non è fatto di molecole: i legami covalenti continuano per tutto il cristallo. Lo ritrovi alla fine della dispensa 6.'],
 ['err', '«Il metallo è malleabile perché gli elettroni sono liberi» e basta. La parola che serve è <b>non direzionale</b>.'],
 ['err', 'Dire che nel metallo si muovono gli ioni. Si muovono gli elettroni; gli ioni oscillano sul posto.'],
 ['ricorda', ['Il mare di elettroni, disegnato.', 'Quale causa per quale proprietà.', 'Perché lo stesso colpo spacca il sale e piega il rame.', 'La tabella dei tre legami, almeno quattro righe.']],
 ['prova', [
  ['Perché il rame conduce da solido e NaCl no?', 'Nel rame le cariche mobili sono elettroni liberi; nel sale sono ioni bloccati.'],
  ['Fonde più in alto Na o Al?', 'Al: tre elettroni nel mare e ione più piccolo.'],
  ['Il modello spiega tutto?', 'No: per i dettagli serve la teoria delle bande, che la prof cita soltanto.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
