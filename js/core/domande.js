/* Il testo di una domanda diviso in pezzi (titolo, dati, punti a) b) c), note) e la riga che dice di che cosa parla a domanda chiusa.
 * Funzioni pure (nessun DOM), provate su tutte le domande del sito in tests/domande_test.js. I testi in dati.js restano come sono.
 * DOMANDE.pezzi(testo) -> [{ k: 'titolo' | 'testo' | 'punto' | 'nota', t, l: 'a', g: '4' }]   l = lettera del punto, g = gruppo "(4)" se il problema ne ha
 * DOMANDE.punto(voce)  -> { l, g } se la voce è un solo punto del problema (etichetta "P5.11 a)" o "P6.10 (4) a"), altrimenti null
 * DOMANDE.riga(voce, blocco, max) -> una riga di testo, '' se la voce non ha un testo */
(function (g) {
'use strict';
var D = {}, NOTA = /\s*→ (?=Ora rispondi al|Lo svolgimento calcolato)/, DATI = /\s\[(Potenziali standard [^\[\]]+)\]\s*$/;

/* dove cominciano i punti, in ordine: a) b) c)...; dopo un gruppo "(4)" si riparte da a). Una lettera da sola non conta */
function segni(t) {
 var re = /(^|[\s;:.])(?:\((\d)\)|([a-i])\))(?=\s)/g, S = [], L = 'abcdefghi', att = 0, gr = '', nuovo = null, m;
 while ((m = re.exec(t))) {
  var da = m.index + m[1].length;
  if (m[2]) nuovo = { da: da, dopo: da, g: m[2] };
  else if (m[3] === L[att] || (nuovo && m[3] === 'a')) {
   if (nuovo) { S.push(nuovo); gr = nuovo.g; att = 0; nuovo = null; }
   S.push({ da: da, dopo: da + 2, l: m[3], g: gr }); att++;
  }
  re.lastIndex = m.index + m[0].length;
 }
 return S.filter(function (x) { return x.l; }).length > 1 ? S : [];
}
D.pezzi = function (testo) {
 var K = String(testo || '').split(NOTA), t = K[0].trim(), P = [], m = DATI.exec(t), note = K.slice(1), da = 0;
 if (m) { t = t.slice(0, m.index); note.unshift(m[1]); }
 var metti = function (k, s, altro) { s = s.trim(); if (s) P.push({ k: k, t: s, l: altro && altro.l || '', g: altro && altro.g || '' }); };
 if ((m = /^Problema \d+\.\d+ [–-] .+?\. (?=\S)/.exec(t))) { metti('titolo', m[0]); t = t.slice(m[0].length); }
 var S = segni(t); metti('testo', S.length ? t.slice(0, S[0].da) : t);
 S.forEach(function (s, i) { metti(s.l ? 'punto' : 'testo', t.slice(s.dopo, i + 1 < S.length ? S[i + 1].da : t.length), s); });
 note.forEach(function (n) { metti('nota', n); });
 return P;
};
D.punto = function (v) { var m = /^P\d+\.\d+ (?:\((\d)\) )?([a-i])\)?$/.exec(v.label); return m ? { l: m[2], g: m[1] || '' } : null; };
/* il pezzo che la voce chiede, se c'è davvero nel testo */
D.chiesto = function (v, P) { var x = D.punto(v); return x && P.filter(function (p) { return p.k === 'punto' && p.l === x.l && p.g === x.g; })[0] || null; };

/* accorcia alla fine di una parola, senza lasciare a metà un pedice _{...} o un esponente ^{...} */
function corta(s, max) {
 s = s.replace(/\s+/g, ' ').trim(); if (s.length <= max) return s;
 var x = s.slice(0, max + 1).replace(/\s+\S*$/, ''), a = x.lastIndexOf('{'); if (a > x.lastIndexOf('}')) x = x.slice(0, a).replace(/\S+$/, '').trim();
 return x.replace(/[\s,;:(–-]+$/, '') + '…';
}
D.riga = function (v, b, max) {
 var x = b.quesiti[v.id] || b.testi[v.id]; if (!x || !x.t) return '';
 var P = D.pezzi(x.t), q = D.chiesto(v, P), tit = P.filter(function (p) { return p.k === 'titolo'; })[0], ora = P.filter(function (p) { return /^Ora rispondi alla /.test(p.t); })[0];
 var resto = q ? q.t.replace(/[;,]$/, '') : P.filter(function (p) { return p.k === 'testo' || p.k === 'punto'; }).map(function (p) { return (p.l ? p.l + ') ' : '') + p.t; }).join(' ');
 if (ora) resto = ora.t.replace(/^Ora rispondi alla (.*?)\.?$/, '$1');                 // P3.4: "prima domanda (reagente in eccesso)"
 return corta([tit && tit.t.replace(/^Problema \d+\.\d+ [–-] /, '').replace(/ \[[^\]]*\]/g, '').replace(/\.$/, ''), resto].filter(Boolean).join(' · '), max || 170);
};

g.DOMANDE = D;
if (typeof module !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
