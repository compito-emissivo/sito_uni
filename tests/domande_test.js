/* Test di js/core/domande.js (testo diviso in punti, riga che dice di che cosa parla una domanda) su casi a mano e su tutte le domande del sito.
 * Esegui: node tests/run.js */
var fs = require('fs'), path = require('path'), g = globalThis, D = require('../js/core/domande.js');
var ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c || info === undefined ? '' : '  [' + info + ']')); }
var forma = function (P) { return P.map(function (p) { return p.k[0] + (p.g ? '(' + p.g + ')' : '') + (p.l || ''); }).join(' '); };

/* ---------- casi a mano ---------- */
var P = D.pezzi('Problema 5.7 – Una pila. Si uniscono due semicelle. a) Scrivi la reazione. b) Calcola la f.e.m. c) Quale elettrodo è il catodo? [Potenziali standard di riduzione: E°(Cu^{2+}/Cu) = 0,34 V] → Lo svolgimento calcolato è nella scheda "Visuale".');
t('titolo, dati, punti e note', forma(P) === 't t pa pb pc n n', forma(P));
t('... con i loro testi', P[0].t === 'Problema 5.7 – Una pila.' && P[1].t === 'Si uniscono due semicelle.' && P[3].t === 'Calcola la f.e.m.' && P[5].t.indexOf('Potenziali standard di riduzione: E°(Cu^{2+}/Cu)') === 0 && P[6].t.indexOf('Lo svolgimento calcolato') === 0, JSON.stringify(P));
P = D.pezzi('Problema 6.10 – Due casi. (3) Acido debole. a) Trova il pH. b) Trova α. (4) Base debole. a) Trova il pH. b) Trova la concentrazione.');
t('gruppi (3) e (4): le lettere ripartono da a)', P.filter(function (p) { return p.k === 'punto'; }).map(function (p) { return p.g + p.l; }).join() === '3a,3b,4a,4b', forma(P));
t('una lettera sola non è un elenco', forma(D.pezzi('Il composto a) è solubile: perché?')) === 't');
t('lettere fuori ordine: non è un elenco', forma(D.pezzi('Vedi il caso b) e poi il caso d) del libro.')) === 't');
t('f(a) e simili non sono punti', forma(D.pezzi('Se f(a) = 0 e f(b) = 1, allora f si annulla in a? Dimostra a) che è vero.')) === 't');
t('testo vuoto o assente', D.pezzi('').length === 0 && D.pezzi(undefined).length === 0);

var B = { quesiti: { q: { t: 'Quale specie ha geometria planare quadrata?' }, lunga: { t: 'La concentrazione della specie [Cu(NH_3)_{4}]^{2+} in soluzione acquosa dipende da molte cose diverse' } }, testi: { p: { t: 'Problema 2.4 – Temperature di ebollizione [appello 12/01]. Sono dati HF, HCl, HBr. a) Ordina per temperatura; b) Spiega l\'ordine.' }, d: { t: 'Problema 3.4 – Limitante. Fe e O_2. → Ora rispondi alla prima domanda (reagente in eccesso).' } } };
t('riga di un quesito: il suo testo', D.riga({ id: 'q', label: 'Q2.12' }, B) === 'Quale specie ha geometria planare quadrata?');
t('riga di un problema: titolo e punto chiesto, senza fonte e senza ";"', D.riga({ id: 'p', label: 'P2.4 a)' }, B) === 'Temperature di ebollizione · Ordina per temperatura', D.riga({ id: 'p', label: 'P2.4 a)' }, B));
t('... anche con l\'etichetta senza parentesi', D.riga({ id: 'p', label: 'P2.4 b' }, B) === 'Temperature di ebollizione · Spiega l\'ordine.', D.riga({ id: 'p', label: 'P2.4 b' }, B));
t('... e quando il problema dice "Ora rispondi alla prima domanda"', D.riga({ id: 'd', label: 'P3.4 a' }, B) === 'Limitante · prima domanda (reagente in eccesso)', D.riga({ id: 'd', label: 'P3.4 a' }, B));
t('voce senza testo: riga vuota', D.riga({ id: 'x', label: 'x' }, B) === '');
for (var n = 5, sano = true; n < 100; n++) { var c = D.riga({ id: 'lunga', label: 'Q1' }, B, n); if (c.length > n + 1 || (c.match(/\{/g) || []).length !== (c.match(/\}/g) || []).length) sano = false; }
t('riga accorciata: mai un pedice lasciato a metà', sano);

/* ---------- tutte le domande del sito ---------- */
var html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8'), re = /<script src="([^"]+)"/g, m;
t('index.html carica domande.js prima di app.js', html.indexOf('js/core/domande.js') > 0 && html.indexOf('js/core/domande.js') < html.indexOf('js/app.js'));
while ((m = re.exec(html))) if (/^js\/core\/registro\.js|^materie\/[^/]+\/(materia|lezioni)\.js|^materie\/[^/]+\/b\d+\/dati[^/]*\.js/.test(m[1])) require('../' + m[1]);
var tot = 0, perse = [], senzaPunto = [], vuote = [], lunghe = [], rotte = [], senzaPrefisso = [], nudo = function (s) { return s.replace(/\s+/g, ''); };
g.SITO.materie.forEach(function (mat) { mat.blocchi.forEach(function (b) { b.voci.forEach(function (v) {
 var x = b.quesiti[v.id] || b.testi[v.id]; if (!x) return; tot++;
 var pz = D.pezzi(x.t), k = mat.id + '/' + v.id, r = D.riga(v, b);
 // rimettendo insieme i pezzi si ritrovano tutte le lettere del testo (le note possono cambiare posto: si contano i caratteri)
 var conta = function (s) { var C = {}; nudo(s).split('').forEach(function (z) { C[z] = (C[z] || 0) + 1; }); return C; };
 var A = conta(x.t.replace(/→ (?=Ora rispondi al|Lo svolgimento calcolato)/g, '').replace(/\[(Potenziali standard [^\[\]]+)\]/, '$1')), Z = conta(pz.map(function (p) { return (p.l ? p.l + ')' : '') + p.t; }).join(' '));
 var gruppi = {}; pz.forEach(function (p) { if (p.g) gruppi[p.g] = 1; });
 if (Object.keys(A).some(function (z) { return /[()\d]/.test(z) && Object.keys(gruppi).length ? false : A[z] !== Z[z]; })) perse.push(k);
 if (D.punto(v) && !D.chiesto(v, pz)) senzaPunto.push(k);
 if (!r) vuote.push(k); if (r.length > 171) lunghe.push(k + ' ' + r.length);
 if ((r.match(/\{/g) || []).length !== (r.match(/\}/g) || []).length && (x.t.match(/\{/g) || []).length === (x.t.match(/\}/g) || []).length) rotte.push(k + ': ' + r);
 if (/^Problema \d/.test(r)) senzaPrefisso.push(k);
}); }); });
t('ci sono le domande di tutte e cinque le materie', tot > 3700 && g.SITO.materie.length === 5, tot);
t('nessun pezzo di testo si perde', !perse.length, perse.length + ': ' + perse.slice(0, 5));
t('ogni voce "P5.11 a)" trova il suo punto (tranne P3.4 di chimica, che non ha lettere)', senzaPunto.sort().join() === 'chimica/b3-P3.4a,chimica/b3-P3.4b', senzaPunto.join());
t('ogni domanda ha la sua riga', !vuote.length, vuote.slice(0, 5).join());
t('nessuna riga più lunga di 170 caratteri', !lunghe.length, lunghe.slice(0, 5).join());
t('nessun pedice o esponente a metà', !rotte.length, rotte.slice(0, 3).join(' | '));
t('la riga non ripete "Problema 5.7"', !senzaPrefisso.length, senzaPrefisso.slice(0, 3).join());

console.log(ok + ' PASS, ' + ko + ' FAIL');
process.exitCode = ko ? 1 : 0;
