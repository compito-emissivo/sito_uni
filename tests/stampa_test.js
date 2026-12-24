/* Foglio delle formule da stampare (Formulario._core.foglioHTML) per ogni materia: ci sono tutte le formule del blocco scelto, nell'ordine, ognuna con
 * il suo "quando vale", e nessun comando dello schermo. Più lo stile di stampa di css/app.css: colori chiari al posto di quelli del tema scuro. */
var fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
global.window = global;
require('../js/core/registro.js');
/* gli script delle materie nell'ordine di index.html, solo quelli che servono alle formule */
var html = fs.readFileSync(R + '/index.html', 'utf8'), src = []; html.replace(/<script src="([^"]+)"/g, function (_, s) { src.push(s); });
src.filter(function (s) { return /^materie\/[^/]+\/(materia|formulario)\.js$|\/formule\.js$|^materie\/[^/]+\/core\/|^materie\/[^/]+\/formule\//.test(s) || s === 'js/formulario.js'; }).forEach(function (s) { require('../' + s); });

var ok = 0, ko = 0; function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c || info === undefined ? '' : '  [' + info + ']')); }
var C = Formulario._core, esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
var mat = Object.keys(FORMULARI); t('ci sono i formulari di almeno quattro materie', mat.length >= 4, mat.join());
mat.forEach(function (m) {
 C.scegliMat(m); var D = FORMULARI[m], tutte = C.foglioHTML(0);
 t(m + ': il foglio intero ha tutte le ' + D.formule.length + ' formule', D.formule.length > 0 && tutte.n === D.formule.length && (tutte.html.match(/<section>/g) || []).length === D.formule.length);
 t(m + ': ogni formula con nome, formula e quando vale', D.formule.every(function (F) { return tutte.html.indexOf('<h3>' + esc(F.t) + '</h3><div class="fx-f">' + F.f + '</div><p class="q">' + F.cond + '</p>') >= 0; }));
 t(m + ': niente comandi né parti dello schermo', !/<(button|input|select|summary|details|a)\b|onclick|undefined|NaN/.test(tutte.html), (/<(button|input|select|summary|details|a)\b[^>]*>|onclick|undefined|NaN/.exec(tutte.html) || [])[0]);
 var somma = 0; Object.keys(D.blocchi).forEach(function (b) {
  var f = C.foglioHTML(+b), L = D.formule.filter(function (F) { return F.b === +b; }); somma += f.n;
  if (f.n !== L.length || f.titolo.indexOf('Blocco ' + b + ', ' + D.blocchi[b]) < 0) t(m + ' b' + b + ': solo le sue formule', false, f.n + '/' + L.length);
 });
 t(m + ': i fogli dei blocchi insieme fanno il foglio intero', somma === D.formule.length, somma);
 C.ST.q = D.formule[0].t; var c = C.foglioHTML(0); t(m + ': con una ricerca escono solo le formule trovate', c.n >= 1 && c.n < D.formule.length && c.html.indexOf(esc(D.formule[0].t)) > 0, c.n); C.ST.q = '';
});

/* stile di stampa: ogni colore del testo ridefinito deve avere contrasto almeno 4,5 : 1 sul bianco */
var css = fs.readFileSync(R + '/css/app.css', 'utf8'), st = css.slice(css.indexOf('@media print')), v = {}; st.replace(/--([a-z0-9]+):#([0-9a-f]{3,6})/g, function (_, k, h) { v[k] = h.length === 3 ? h.replace(/./g, '$&$&') : h; });
function lum(h) { return [0, 2, 4].map(function (i) { var x = parseInt(h.slice(i, i + 2), 16) / 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }).reduce(function (s, x, i) { return s + x * [0.2126, 0.7152, 0.0722][i]; }, 0); }
t('stampa: fondo bianco', v.bg === 'ffffff' && v.card === 'ffffff');
['tx', 'mu', 'hd', 'ac', 'ok', 'rv', 's', 'p', 'd'].forEach(function (k) { var c = v[k] ? 1.05 / (lum(v[k]) + 0.05) : 0; if (c < 4.5) t('stampa: --' + k + ' leggibile sul bianco', false, c); });
t('stampa: tutti i colori del testo leggibili sul bianco', !ko);
console.log(ok + ' PASS, ' + ko + ' FAIL'); process.exit(ko ? 1 : 0);
