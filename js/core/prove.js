/* Prove simulate in corso. Ogni simulatore salva da solo la propria prova in localStorage: qui la si legge soltanto, per dire da ogni pagina quanto manca e riportarci.
 * PROVE.ELENCO: k = chiave, m = materia, h = pagina, nome, fasi = { fase: { parte, fine: ora di fine in ms, dal: per le fasi senza orologio, da quando è ferma lì } }
 * PROVE.inCorso(leggi, ora) -> [{ k, m, h, nome, parte, fine }], prima quella che scade prima; fine = null se in quella fase il tempo non corre.
 * Funzioni pure, testate in tests/prove_test.js: se un simulatore cambia chiave, fasi o durata il test lo dice. */
(function (g) {
'use strict';
var P = {}, MIN = 60000, campo = function (c) { return function (s) { return s[c]; }; }, dopo = function (min) { return function (s) { return s.t0 + min * MIN; }; };
P.ELENCO = [
 { k: 'sito_uni_b7_sim', m: 'chimica', h: 'm/chimica/b7/vis/sim', nome: 'simulazione d\'esame', fasi: { test: { parte: 'parte A', fine: campo('fineT') }, compito: { parte: 'parte B', fine: campo('fineC') } } },
 { k: 'sito_uni_alg_b8_sim', m: 'algebra', h: 'm/algebra/b8/vis/sim', nome: 'simulazione del compitino', fasi: { p1: { parte: 'prima parte', fine: campo('fine1') }, esito1: { parte: 'seconda parte da cominciare', dal: campo('fine1') }, p2: { parte: 'seconda parte', fine: campo('fine2') } } },
 { k: 'sito_uni_fis_b9_sim', m: 'fisica', h: 'm/fisica/b9/vis/sim', nome: 'simulazione del compitino', fasi: { prova: { parte: '', fine: campo('fine') } } },
 { k: 'sito_uni_dis_b12_sim', m: 'disegno', h: 'm/disegno/b12/vis/sim', nome: 'simulazione del parziale', fasi: { testo: { parte: '', fine: dopo(240) }, controlli: { parte: 'controlli da segnare', dal: campo('fine') } } },
 { k: 'sito_uni_an_b11_sim', m: 'analisi', h: 'm/analisi/b11/vis/scritto', nome: 'compitino di 3 ore', fasi: { testo: { parte: '', fine: dopo(180) }, risposte: { parte: 'risultati da segnare', dal: campo('fine') } } },
 { k: 'sito_uni_an_b11_test', m: 'analisi', h: 'm/analisi/b11/vis/test', nome: 'test di 16 domande', fasi: { prova: { parte: '', fine: dopo(30) } } },
 { k: 'sito_uni_alg2_b15_sim', m: 'algebra2', h: 'm/algebra2/b15/vis/scritto', nome: 'secondo compitino', fasi: { testo: { parte: '', fine: dopo(120) }, risposte: { parte: 'risultati da segnare', dal: campo('fine') } } },
 { k: 'sito_uni_an2_b20_sim', m: 'analisi2', h: 'm/analisi2/b20/vis/scritto', nome: 'secondo compitino di 3 ore', fasi: { testo: { parte: '', fine: dopo(180) }, risposte: { parte: 'risultati da segnare', dal: campo('fine') } } },
 { k: 'sito_uni_an2_b20_test', m: 'analisi2', h: 'm/analisi2/b20/vis/test', nome: 'test di 16 domande', fasi: { prova: { parte: '', fine: dopo(30) } } },
 { k: 'sito_uni_anii_b8_sim', m: 'analisi_ii', h: 'm/analisi_ii/b8/vis/scritto', nome: 'scritto in due parti', fasi: { p1: { parte: 'prima parte', fine: campo('fine1') }, esito1: { parte: 'seconda parte da cominciare', dal: campo('fine1') }, p2: { parte: 'seconda parte', fine: campo('fine2') }, risposte: { parte: 'risultati da scrivere', dal: campo('cons') } } },
 { k: 'sito_uni_fisii_b10_sim', m: 'fisica_ii', h: 'm/fisica_ii/b10/vis/scritto', nome: 'scritto di 3 ore', fasi: { testo: { parte: '', fine: campo('fine') }, risposte: { parte: 'risultati da scrivere', dal: campo('cons') } } },
 { k: 'sito_uni_mat_b14_sim', m: 'materiali', h: 'm/materiali/b14/vis/scritto', nome: 'scritto di 90 minuti', fasi: { testo: { parte: '', fine: dopo(90) }, risposte: { parte: 'risultati da segnare', dal: campo('fine') } } }
];
/* una prova lasciata a metà da più di due giorni non si ricorda più; una scaduta da più di dieci minuti si ricorda solo in Oggi */
P.VECCHIA = 48 * 60 * MIN; P.TARDI = 10 * MIN;
P.inCorso = function (leggi, ora) {
 return P.ELENCO.map(function (x) {
  var s = null; try { s = JSON.parse(leggi(x.k)); } catch (e) {}
  var f = s && x.fasi[s.fase], t = f ? +(f.fine || f.dal)(s) : NaN; if (!isFinite(t) || !t || ora - t > P.VECCHIA) return null;
  return { k: x.k, m: x.m, h: x.h, nome: x.nome, parte: f.parte, fine: f.fine ? t : null };
 }).filter(Boolean).sort(function (a, b) { return a.fine === null || b.fine === null ? (a.fine === null) - (b.fine === null) : a.fine - b.fine; });
};
/* quella di cui mostrare l'orologio in cima alle pagine */
P.conOrologio = function (L, ora) { return L.filter(function (x) { return x.fine !== null && ora - x.fine <= P.TARDI; })[0] || null; };
/* quanto manca, per l'orologio: "2:45:10", "9:05" */
P.orologio = function (ms) { var s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), due = function (n) { return (n < 10 ? '0' : '') + n; }; return (h ? h + ':' + due(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + due(s % 60); };
/* a parole: "mancano 2 ore e 45 minuti", "manca 1 minuto", "tempo scaduto" */
P.manca = function (ms) {
 if (ms <= 0) return 'tempo scaduto';
 var m = Math.ceil(ms / MIN), h = Math.floor(m / 60), n = function (x, uno, piu) { return x + ' ' + (x === 1 ? uno : piu); }; m -= h * 60;
 return (h + m === 1 ? 'manca ' : 'mancano ') + (h ? n(h, 'ora', 'ore') + (m ? ' e ' + n(m, 'minuto', 'minuti') : '') : n(m, 'minuto', 'minuti'));
};
/* pagina di un simulatore; blocco fatto di simulatori: lì non ci sono domande "prevedi e verifica" */
P.eProva = function (h) { return P.ELENCO.some(function (x) { return x.h === h; }); };
P.diProve = function (m, b) { return P.ELENCO.some(function (x) { return x.h.indexOf('m/' + m + '/' + b + '/') === 0; }); };

g.PROVE = P;
if (typeof module !== 'undefined') module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
