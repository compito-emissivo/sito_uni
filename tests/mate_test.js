/* js/core/mate.js: le formule scritte in una riga (per copiarle) e a parole (per ascoltarle).
 * La riga si controlla in tre modi: esempi scritti a mano; espressioni a caso, rilette da un calcolatore scritto qui e confrontate con il valore vero;
 * tutte le formule del sito, dove non deve sparire nessuna lettera o cifra. */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const M = require('../js/core/mate.js');
let ok = 0, ko = 0;
function t(nome, vero, det) { if (vero) ok++; else { ko++; console.log('NO  ' + nome + (det !== undefined ? '\n      ' + det : '')); } }
function uguale(nome, a, b) { t(nome, a === b, 'atteso:  ' + b + '\n      trovato: ' + a); }
const fr = (a, b) => '<span class="fx-fr"><span>' + a + '</span><span>' + b + '</span></span>', rt = a => '√<span class="fx-rt">' + a + '</span>';

/* ---------- esempi ---------- */
[['<i>v</i><sup>2</sup> = <i>v</i><sub>0</sub><sup>2</sup> + 2<i>a</i>', 'v² = v₀² + 2a'],
 ['1,8·10<sup>−5</sup>', '1,8·10⁻⁵'],
 ['ρ = ' + fr('<i>m</i>', '<i>V</i>'), 'ρ = m/V'],
 ['<i>x</i> = ' + fr('−<i>b</i> ± ' + rt('<i>b</i><sup>2</sup> − 4<i>ac</i>'), '2<i>a</i>'), 'x = (−b ± √(b² − 4ac))/(2a)'],
 ['ln ' + fr('<i>a</i>', '<i>b</i>'), 'ln (a/b)'],
 [fr('sen <i>x</i>', '<i>x</i>') + ' → 1', '(sen x)/x → 1'],
 [fr('log(1 + <i>x</i>)', '<i>x</i>'), 'log(1 + x)/x'],
 [fr('1', '2') + ' <i>m</i>', '(1/2) m'],
 [fr('<i>v</i>', '<i>mgh</i>'), 'v/(mgh)'],
 [fr('<i>n</i>', 'indice'), 'n/indice'],
 [fr('1', '3') + ' + 1', '1/3 + 1'],
 ['4' + fr('3<i>a</i>', '<i>b</i>'), '4·3a/b'],
 [rt('<i>x</i><sup>2</sup>') + ' = |<i>x</i>|', '√(x²) = |x|'],
 ['<i>e</i><sup>−<i>kt</i></sup>', 'e^(−kt)'],
 ['<i>a</i><sup><i>x</i></sup>', 'a^x'],
 ['<i>v</i><sub>max</sub><i>t</i>', 'v_max t'],
 ['<i>x</i><sub><i>n</i> + 1</sub>', 'x_(n + 1)'],
 ['H<sub>3</sub>O<sup>+</sup>', 'H₃O⁺'],
 ['SO<sub>4</sub><sup>2−</sup>', 'SO₄²⁻'],
 ['Δ<i>H</i><sup>°</sup>', 'ΔH°'],
 ['<i>f</i><sup>(<i>n</i>)</sup>(0)', 'f⁽ⁿ⁾(0)'],
 ['Σ<sub><i>k</i>=0</sub><sup><i>n</i></sup> <i>a</i><sup><i>n</i></sup>', 'Σ_(k=0)^n aⁿ'],
 ['a &lt; b &amp; c', 'a < b & c'],
 ['<span class="si-voce">di nascosto</span>x', 'x']
].forEach(x => uguale('riga: ' + x[1], M.riga(x[0]), x[1]));
{ const a = M.appunti(M.albero('ρ = ' + fr('<i>m</i>', '<i>V</i><sup>2</sup>') + '<br> a &lt; b')); uguale('appunti: testo', a.testo, 'ρ = m/V²\na < b'); uguale('appunti: html', a.html, 'ρ = <i>m</i>/<i>V</i><sup>2</sup><br>a &lt; b'); }

[['ρ = ' + fr('<i>m</i>', '<i>V</i>'), 'ro uguale a m fratto V'],
 [fr('<i>a</i> + <i>b</i>', '2'), 'frazione a più b, su 2, fine frazione'],
 [fr('1', '2') + ' <i>mv</i><sup>2</sup>', 'un mezzo m v al quadrato'],
 ['cos<sup>2</sup> θ', 'coseno al quadrato di teta'],
 ['10<sup>−5</sup>', '10 alla meno 5'],
 ['<i>e</i><sup>−<i>kt</i></sup> − 1', 'e elevato a meno k t, fine esponente, meno 1'],
 [rt('<i>x</i> + 1') + ' + 2', 'radice di x più 1, fine radice, più 2'],
 ['|<i>x</i>| ≠ 0', 'modulo di x diverso da 0'],
 ['∃<i>x</i> : <i>f</i>(<i>x</i>) = <i>y</i>', 'esiste x tale che f di x uguale a y'],
 ['x² + 1', 'x al quadrato più 1']
].forEach(x => uguale('voce: ' + x[1], M.voce(x[0]), x[1]));
uguale('chimica: concentrazione', M.voce('[H<sub>3</sub>O<sup>+</sup>]', 'chimica'), 'concentrazione di H 3 O più');
uguale('chimica: la freccia dà', M.voce('A → B', 'chimica'), 'A dà B');
uguale('analisi: la freccia è un limite', M.voce('lim<sub><i>x</i> → 0</sub> <i>f</i>(<i>x</i>)', 'analisi'), 'limite per x che tende a 0 di f di x');
uguale('analisi, 2° semestre, si legge come analisi', M.voce('∫<sub>0</sub><sup>1</sup> <i>f</i> → 0', 'analisi2'), M.voce('∫<sub>0</sub><sup>1</sup> <i>f</i> → 0', 'analisi'));
uguale('fisica: prodotto scalare', M.voce('<i>F</i>·<i>v</i>', 'fisica'), 'F scalare v');
uguale('fisica: tra numeri è una moltiplicazione', M.voce('2·3', 'fisica'), '2 per 3');
uguale('algebra: due vettori', M.voce('⟨v, w⟩', 'algebra'), 'prodotto scalare di v e w');
uguale('algebra: un insieme', M.voce('⟨X⟩', 'algebra'), 'spazio generato da X');
uguale('algebra 2 si legge come algebra', M.voce('⟨v, w⟩ e ~v → ~w', 'algebra2'), M.voce('⟨v, w⟩ e ~v → ~w', 'algebra'));
uguale('testo normale: niente doppioni', M.parlata('n = 3'), 'n = 3');
t('formula: le parole a chi ascolta, il disegno a chi guarda', /^<span class="si-voce">x al quadrato<\/span><span aria-hidden="true">x<sup>2<\/sup><\/span>$/.test(M.parlata('x<sup>2</sup>')), M.parlata('x<sup>2</sup>'));

/* ---------- espressioni a caso: la riga deve valere quanto il disegno ---------- */
let seme = 20261225; const caso = n => { seme = (seme + 0x6D2B79F5) | 0; let z = Math.imul(seme ^ seme >>> 15, 1 | seme); z = z + Math.imul(z ^ z >>> 7, 61 | z) ^ z; return ((z ^ z >>> 14) >>> 0) % n; };
const VAL = { a: 1.7, b: 2.3, c: 0.6, x: 3.1, k: 1.2 };
function lettera() { const l = 'abcxk'[caso(5)]; return caso(4) ? { h: '<i>' + l + '</i>', v: VAL[l] } : { h: '<i>' + l + '</i><sub>' + (l === 'a' ? '1' : '2') + '</sub>', v: VAL[l] + (l === 'a' ? 1 : 2) }; }
function fattore(p) {
 const q = p > 0 ? caso(6) : 0;
 if (q < 2) return lettera();
 if (q === 2) { const b = lettera(), e = 2 + caso(2); return { h: b.h + '<sup>' + e + '</sup>', v: Math.pow(b.v, e) }; }
 if (q === 3) { const e = termine(p - 1); return { h: rt(e.h), v: Math.sqrt(e.v) }; }
 if (q === 4) { const s = somma(p - 1); return { h: '(' + s.h + ')', v: s.v }; }
 const s = lettera(), e = somma(p - 2); return { h: s.h + '<sup>' + e.h + '</sup>', v: Math.pow(s.v, e.v) };
}
function termine(p) {
 let h = caso(3) ? '' : String(2 + caso(7)), v = h ? +h : 1; const n = 1 + caso(3);
 for (let i = 0; i < n; i++) { let f; if (p > 0 && !caso(3)) { const a = somma(p - 1), b = somma(p - 1); f = { h: fr(a.h, b.h), v: a.v / b.v }; } else f = fattore(p); h += f.h; v *= f.v; }
 return { h, v };
}
function somma(p) { let a = termine(p); if (!caso(2)) { const b = termine(p); a = { h: a.h + ' + ' + b.h, v: a.v + b.v }; } return a; }
/* il calcolatore: · e / della stessa precedenza, da sinistra; √ prende un fattore solo, senza esponente */
function calcola(s) {
 const SU = '⁰¹²³⁴⁵⁶⁷⁸⁹', GIU = '₀₁₂₃₄₅₆₇₈₉'; let i = 0; s = s.replace(/ /g, '').replace(/·/g, '*');
 function expr() { let v = term(); while (s[i] === '+') { i++; v += term(); } return v; }
 function term() { let v = fatt(); while (i < s.length && s[i] !== '+' && s[i] !== ')') { if (s[i] === '/') { i++; v /= fatt(); } else if (s[i] === '*') { i++; v *= fatt(); } else v *= fatt(); } return v; }
 function atomo() {
  if (s[i] === '(') { i++; const v = expr(); if (s[i] !== ')') throw Error('parentesi: ' + s); i++; return v; }
  if (s[i] === '√') { i++; return Math.sqrt(atomo()); }
  if (/\d/.test(s[i])) { let n = ''; while (/\d/.test(s[i] || '')) n += s[i++]; return +n; }
  if (!(s[i] in VAL)) throw Error('segno ' + s[i] + ' in ' + s); let v = VAL[s[i++]]; while (GIU.includes(s[i] || ' ')) v += GIU.indexOf(s[i++]); return v;
 }
 function fatt() { let v = atomo(), n = ''; while (SU.includes(s[i] || ' ')) n += SU.indexOf(s[i++]); if (n) v = Math.pow(v, +n); if (s[i] === '^') { i++; v = Math.pow(v, atomo()); } return v; }
 const v = expr(); if (i < s.length) throw Error('avanza ' + s.slice(i)); return v;
}
{ let male = 0, primo = '';
 for (let i = 0; i < 6000; i++) { const e = somma(3); let r = M.riga(e.h), v; try { v = calcola(r); } catch (x) { v = NaN; r += '  (' + x.message + ')'; } if (!isFinite(e.v)) continue; if (!(Math.abs(v - e.v) <= 1e-9 * Math.abs(e.v))) { male++; if (!primo || r.length < primo.length) primo = r + '\n      vale ' + v + ' invece di ' + e.v + '\n      ' + e.h; } }
 t('6000 espressioni a caso: stesso valore (' + male + ' sbagliate)', !male, primo); }

/* ---------- tutte le formule del sito ---------- */
global.window = global; const F = [];
const pagina = fs.readFileSync(path.join(R, 'index.html'), 'utf8'), caricati = [];
(pagina.match(/materie\/\w+\/(?:b\d+\/formule|formulario|core\/formule)\.js/g) || []).forEach(f => { try { require(path.join(R, f)); caricati.push(f); } catch (e) { t('si carica ' + f, false, e.message); } });
Object.keys(global.FORMULARI || {}).forEach(m => FORMULARI[m].formule.forEach(f => F.push([m, f.id, f.f])));
t('formule lette (' + F.length + ', ' + caricati.length + ' file)', F.length >= 500);
const TUTTE = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ⁿ₀₁₂₃₄₅₆₇₈₉', NORM = '0123456789+−()n0123456789';
const lettere = s => s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').split('').map(c => { const i = TUTTE.indexOf(c); return i < 0 ? c : NORM[i]; }).join('').replace(/[\s()^_/]/g, '').replace(/-/g, '−');
const nudo = h => h.replace(/<\/?[a-z][^>]*>/g, '');
const conta = (s, x) => s.split(x).length - 1;
F.forEach(([m, id, h]) => {
 const n = m + '/' + id, r = M.riga(h), v = M.voce(h, m);
 /* le barre di frazione si aggiungono, quelle già scritte restano: si tolgono da tutte e due le parti */
 t(n + ': in riga non manca niente', lettere(nudo(h)) === lettere(r), r);
 t(n + ': tonde in pari', conta(r, '(') - conta(r, ')') === conta(h, '(') - conta(h, ')'), r);
 t(n + ': a parole non restano segni', /^[\wà-ùÀ-Ù\s.,;:’'–]+$/.test(v), v);
 t(n + ': a parole ogni riquadro si chiude', conta(v, 'aperta tonda') === conta(v, 'chiusa tonda') && conta(v + ',', 'fine frazione') === conta(' ' + v, ' frazione ') - conta(v, 'fine frazione ') && conta(v, 'elevato a ') === conta(v, 'fine esponente'), v);
 t(n + ': a parole niente "di" senza seguito', !/\b(di|per|fratto) (uguale a|più|fratto)\b|\bundefined\b|NaN|\b(di|fratto|per)$/.test(v), v);
});
console.log(`${ok} PASS, ${ko} FAIL`); process.exit(ko ? 1 : 0);
