/* Copie dei progressi dentro il browser: una alla fine di ogni giorno di studio e una prima di ogni operazione che cancella o sostituisce.
 * Servono a rimediare a un clic sbagliato; contro un browser svuotato c'è solo il file (pagina Dati).
 * Funzioni sul "cassetto" { leggi(nome), scrivi(nome, testo), togli(nome) }: nel browser è localStorage, nei test un oggetto (tests/copie_test.js).
 * Una copia = { g: giorno, ora: 'HH:MM' | null, q: perché | null (fine giornata), n: voci segnate, S: stato }. */
(function (g) {
'use strict';
var R = g.RIPASSO || (typeof require !== 'undefined' ? require('./ripasso.js') : null), C = {}, KEY = 'sito_uni_copie', KG = 'sito_uni_copie_giorno', KF = 'sito_uni_file';
C.GIORNATE = 5; C.PRIMA = 3;
/* dalla più recente; un cassetto rovinato vale come vuoto */
C.elenco = function (cas) {
 var L = []; try { L = JSON.parse(cas.leggi(KEY) || '[]'); } catch (e) {}
 return (Array.isArray(L) ? L : []).filter(function (c) { try { R.pulisci(c.S); return /^\d{4}-\d\d-\d\d$/.test(c.g); } catch (e) { return false; } });
};
function metti(cas, c) {
 var L = [c].concat(C.elenco(cas).filter(function (x) { return c.q || x.q || x.g !== c.g; })), n = { si: 0, no: 0 };
 L.sort(function (a, b) { var x = a.g + (a.ora || '99'), y = b.g + (b.ora || '99'); return x < y ? 1 : x > y ? -1 : 0; });
 L = L.filter(function (x) { return x.q ? n.si++ < C.PRIMA : n.no++ < C.GIORNATE; });
 for (; L.length; L.pop()) { try { cas.scrivi(KEY, JSON.stringify(L)); return true; } catch (e) {} }      // non ci sta: si rinuncia alle più vecchie
 try { cas.togli(KEY); } catch (e) {}
 return false;
}
/* la prima volta che si apre il sito in un giorno nuovo, mette via lo stato com'era alla fine dell'ultimo giorno di studio */
C.nuovoGiorno = function (cas, S, oggi) {
 try { if (cas.leggi(KG) === oggi) return false; cas.scrivi(KG, oggi); } catch (e) { return false; }
 var u = R.ultimo(S); if (!u || u >= oggi) return false;
 return metti(cas, { g: u, ora: null, q: null, n: R.segnate(S), S: S });
};
/* prima di cancellare o sostituire; uno stato vuoto non si copia */
C.prima = function (cas, S, perche, oggi, ora) { return R.movimenti(S) ? metti(cas, { g: oggi, ora: ora, q: perche, n: R.segnate(S), S: S }) : false; };
C.togliTutte = function (cas) { cas.togli(KEY); };

/* Il file salvato dall'utente: quando, quante cose erano state fatte, fino a quando non ricordarlo. */
C.file = function (cas) { var x = null; try { x = JSON.parse(cas.leggi(KF) || 'null'); } catch (e) {} return x && typeof x === 'object' ? x : {}; };
C.salvato = function (cas, S, oggi) { try { cas.scrivi(KF, JSON.stringify({ g: oggi, n: R.movimenti(S) })); } catch (e) {} };
C.rimanda = function (cas, oggi) { var x = C.file(cas); x.dopo = R.addDays(oggi, C.GIORNI_FILE); try { cas.scrivi(KF, JSON.stringify(x)); } catch (e) {} };
/* si ricorda di salvare un file dopo due settimane di studio e almeno 40 cose fatte dall'ultimo */
C.GIORNI_FILE = 14; C.MOSSE_FILE = 40;
C.serveFile = function (cas, S, oggi) {
 var x = C.file(cas), da = x.g || R.primo(S);
 return !!da && !(x.dopo && x.dopo > oggi) && R.movimenti(S) - (x.n || 0) >= C.MOSSE_FILE && R.dn(oggi) - R.dn(da) >= C.GIORNI_FILE;
};
g.COPIE = C;
if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
