/* Formule fuori dalla pagina: il disegno di una formula (frazioni, radici, pedici, esponenti) riscritto in una riga di testo o a parole.
 * MATE.riga(html)  testo da incollare altrove senza perdere niente: 'v² = v₀² + 2a(x − x₀)', 'ρ = m/V', 'x = (−b ± √(b² − 4ac))/(2a)', '1,8·10⁻⁵'
 * MATE.voce(html)  la stessa formula letta: 'ro uguale a m fratto V'. Per i lettori di schermo, che altrimenti dicono "m V"
 * MATE.parlata(html)  html da mettere nella pagina: il disegno per chi guarda, le parole per chi ascolta
 * Marcature capite: <sub>, <sup>, .fx-fr (frazione: due span), .fx-rt (radicando, dopo √ o ∛). Funzioni pure, testate in tests/mate_test.js.
 * Quando si copia un pezzo di pagina, negli appunti va la versione in una riga, senza i colori del tema scuro (in fondo al file). */
(function (g) {
'use strict';
var M = {};

/* ---------- html → albero: stringhe e { t: tag, c: classi, f: [figli] } ---------- */
var ENT = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', '#39': '\'' }, VUOTI = /^(br|hr|img|input|wbr)$/;
function testo(s) { return s.replace(/&(\w+|#\d+);/g, function (x, n) { return ENT[n] || (n[0] === '#' ? String.fromCharCode(+n.slice(1)) : x); }); }
M.albero = function (html) {
 var su = { f: [] }, pila = [su], re = /<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g, da = 0, m, s = String(html || '');
 function metti(x) { if (x) pila[pila.length - 1].f.push(testo(x)); }
 while ((m = re.exec(s))) {
  metti(s.slice(da, m.index)); da = re.lastIndex; var t = m[2].toLowerCase();
  if (m[1]) { for (var i = pila.length - 1; i > 0; i--) if (pila[i].t === t) { pila.length = i; break; } } else {
   var n = { t: t, c: ' ' + ((/class="([^"]*)"/.exec(m[3]) || [])[1] || '') + ' ', f: [] }; pila[pila.length - 1].f.push(n); if (!VUOTI.test(t) && !/\/$/.test(m[3])) pila.push(n);
  }
 }
 metti(s.slice(da)); return su.f;
};
function ha(n, c) { return n.c.indexOf(' ' + c + ' ') >= 0; }
function parti(n) { return n.f.filter(function (x) { return x.t; }); }                          // numeratore e denominatore
/* il primo carattere che viene dopo il pezzo i: serve a sapere se un prodotto è attaccato */
function dopo(L, i) { for (var k = i + 1; k < L.length; k++) { var x = typeof L[k] === 'string' ? L[k] : L[k].t === 'br' ? '\n' : piatto(L[k].f); if (/^[ \u00a0]*[\n\r]/.test(x)) return ''; if (x.trim()) return x.trim()[0]; } return ''; }
function piatto(L) { return L.map(function (x) { return typeof x === 'string' ? x : piatto(x.f); }).join(''); }

/* ---------- in una riga ---------- */
var SU = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '−': '⁻', '-': '⁻', n: 'ⁿ' }, GIU = '₀₁₂₃₄₅₆₇₈₉';
function tutti(s, f) { var r = ''; for (var i = 0; i < s.length; i++) { var c = f(s[i]); if (!c) return ''; r += c; } return r; }
function apice(s) { s = s.trim(); return tutti(s.replace(/\s/g, ''), function (c) { return SU[c] || { '(': '⁽', ')': '⁾' }[c]; }) || (/^[°′″⊥*]$/.test(s) ? s : alzato(s)); }
function alzato(s) { return '^' + (s.length === 1 ? s : '(' + s + ')'); }
function pedice(s) { s = s.trim(); return tutti(s, function (c) { return c >= '0' && c <= '9' ? GIU[+c] : ''; }) || '_' + (/^[A-Za-z0-9α-ωΑ-Ω]+$/.test(s) ? s : '(' + s + ')'); }
var NOMI = '(ln|log|exp|sinh?|senh?|cosh?|tanh?|tgh?|cot|arc(sin|sen|cos|tan|tg)|ar(sin|cos|tan)h)', FUNZIONE = new RegExp('(^|[^A-Za-z])' + NOMI + '\\s*$'), APERTA = new RegExp('(^|[^A-Za-z])' + NOMI + '[⁰-⁹²³]?\\s*[^\\s(⁰-⁹²³A-Za-z]|(^|[^A-Za-z])' + NOMI + '[⁰-⁹²³]?\\s+[A-Za-z]');
/* un fattore solo: un numero o una lettera, con i suoi pedici ed esponenti; oppure una parentesi, una radice, un modulo */
var UNO = /^(\d+(,\d+)?|[dΔδ∂]?[A-Za-zα-ωΑ-Ωħ∞]′?)([₀-₉⁰¹²³⁴-⁹⁺⁻ⁿ°]|[_^](\([^()]*\)|[\wα-ω]+))*!?$/;
function chiuso(s) {
 if (UNO.test(s) || /^(\|[^|]+\||‖[^‖]+‖)[²³]?$/.test(s)) return true;
 if (!/^[√∛]?\(.*\)$/.test(s)) return /^[√∛]\d+$/.test(s);
 for (var i = s.indexOf('('), p = 0; i < s.length - 1; i++) { if (s[i] === '(') p++; if (s[i] === ')' && !--p) return false; }
 return true;
}
/* c'è una somma (o un'altra frazione) fuori dalle parentesi */
function somma(s) { var p = 0; for (var i = 0; i < s.length; i++) { if (/[([{]/.test(s[i])) p++; else if (/[)\]}]/.test(s[i])) p--; else if (!p && (/[/=<>≤≥]/.test(s[i]) || (/[+−±∓-]/.test(s[i]) && s.slice(0, i).trim()))) return true; } return false; }
function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>'); }
function tonde(x) { return { t: '(' + x.t + ')', h: '(' + x.h + ')' }; }
/* t = solo testo, h = la stessa riga con <sub>, <sup>, <i>, <b>: le parentesi si decidono su t e valgono per tutti e due */
function riga(L) {
 var s = '', h = '';
 L.forEach(function (n, i) {
  var x, a, b, p = L[i - 1];
  if (typeof n === 'string') x = { t: n, h: esc(n) };
  else if (ha(n, 'si-voce')) return;
  else if (n.t === 'br') x = { t: '\n', h: '<br>' };
  else if (n.t === 'sup' || n.t === 'sub') {
   a = riga(n.f); if (!a.t.trim()) return;
   x = { t: n.t === 'sub' ? pedice(a.t) : p && p.t === 'sub' && typeof L[i - 2] === 'string' && /[Σ∑]\s*$/.test(L[i - 2]) ? alzato(a.t.trim()) : apice(a.t), h: '<' + n.t + '>' + a.h.trim() + '</' + n.t + '>' };
  } else if (ha(n, 'fx-fr') && parti(n).length === 2) {
   a = riga(parti(n)[0].f); b = riga(parti(n)[1].f); a = { t: a.t.trim(), h: a.h.trim() }; b = { t: b.t.trim(), h: b.h.trim() };
   if (somma(a.t) || APERTA.test(a.t)) a = tonde(a);                                                                                                                      // (sen x)/x, non sen x/x
   if (!chiuso(b.t) && !(/^[a-zà-ù]{3,}$/.test(b.t) && !/<i>/.test(b.h))) b = tonde(b);                                                                                    // una parola sì (indice), tre lettere in corsivo no (mgh)
   x = { t: a.t + '/' + b.t, h: a.h + '/' + b.h }; if (/[\wα-ωΑ-Ω(√∛]/.test(dopo(L, i)) || FUNZIONE.test(s)) x = tonde(x); else if (/\d$/.test(s) && /^\d/.test(x.t)) x = { t: '·' + x.t, h: '·' + x.h };                                                       // (v₀/k)(1 − …), ln(a/b)
  } else if (ha(n, 'fx-rt')) { x = riga(n.f); x = { t: x.t.trim(), h: x.h.trim() }; if (!/^(\d+(,\d+)?|[A-Za-zα-ω])([₀-₉]|_\w+)*$/.test(x.t)) x = tonde(x); }                       // √(x²) non è √x²
  else { x = riga(n.f); if (/^(i|b|em|strong)$/.test(n.t)) x.h = '<' + n.t + '>' + x.h + '</' + n.t + '>'; }
  s += (/[_^][A-Za-zα-ω0-9]+$/.test(s) && /^[A-Za-zα-ωΑ-Ω0-9]/.test(x.t) ? ' ' : '') + x.t; h += x.h;                                                                                  // v_max t, non v_maxt
 });
 return { t: s, h: h };
}
M.riga = function (html) { return riga(M.albero(html)).t; };
/* \r = dove comincia o finisce un blocco: va a capo una volta sola; \n = un a capo scritto: due di fila lasciano una riga vuota */
function pulisci(s) { return s.replace(/[ \t\u00a0]*[\n\r][ \t\u00a0\n\r]*/g, function (x) { return x.split('\n').length > 2 ? '\n\n' : '\n'; }).replace(/\u00a0/g, ' ').replace(/^\s+|\s+$/g, ''); }
/* un albero intero (testo e formule, a capo = '\n') pronto per gli appunti */
M.appunti = function (L) { var x = riga(L); return { testo: pulisci(x.t), html: pulisci(x.h.replace(/<br>/g, '\n')).replace(/\n/g, '<br>') }; };

/* ---------- a parole ---------- */
var GR = { α: 'alfa', β: 'beta', γ: 'gamma', δ: 'delta', ε: 'epsilon', ζ: 'zeta', η: 'eta', θ: 'teta', κ: 'cappa', λ: 'lambda', μ: 'mu', µ: 'mu', ν: 'nu', ξ: 'csi', π: 'pi greco', ρ: 'ro', σ: 'sigma', τ: 'tau', φ: 'fi', χ: 'chi', ψ: 'psi', ω: 'omega', Δ: 'delta', Γ: 'gamma', Θ: 'teta', Λ: 'lambda', Π: 'pi', Φ: 'fi', Ψ: 'psi', Ω: 'omega', ℝ: 'R', ℂ: 'C', ℕ: 'N', ℤ: 'Z', ℚ: 'Q', ħ: 'acca tagliato' };
var SEGNI = { '=': 'uguale a', '≠': 'diverso da', '≈': 'circa uguale a', '≅': 'isomorfo a', '~': 'equivalente a', '∝': 'proporzionale a', '<': 'minore di', '>': 'maggiore di', '≤': 'minore o uguale a', '≥': 'maggiore o uguale a', '≪': 'molto minore di', '≫': 'molto maggiore di',
 '+': 'più', '−': 'meno', '±': 'più o meno', '∓': 'meno o più', '·': 'per', '×': 'per', '*': 'per', '/': 'fratto', '∘': 'composto con', '½': 'un mezzo', '%': 'per cento', '∞': 'infinito', '∇': 'nabla', '∂': 'de', '!': 'fattoriale',
 '⇒': 'implica', '⇔': 'se e solo se', '→': 'freccia', '←': 'diventa', '↦': 'va in', '⇌': 'in equilibrio con', '↔': 'scambiata con', '∈': 'appartiene a', '∉': 'non appartiene a', '∀': 'per ogni', '∃': 'esiste', '⊆': 'contenuto in', '⊂': 'contenuto in', '∪': 'unione', '∩': 'intersezione', '⋂': 'intersezione', '∖': 'privato di', '\\': 'privato di', '∅': 'insieme vuoto', '⊕': 'somma diretta', '⊥': 'ortogonale a', '∥': 'parallelo a',
 '′': 'primo', '″': 'secondo', '⋯': 'puntini', '…': 'puntini', '(': 'aperta tonda', ')': 'chiusa tonda', '[': 'aperta quadra', ']': 'chiusa quadra', '{': 'aperta graffa', '}': 'chiusa graffa', '⟨': 'aperta angolare', '⟩': 'chiusa angolare', '√': 'radice di', '∛': 'radice cubica di', '∫': 'integrale di', '∑': 'somma di', Σ: 'somma di', '|': '|', '‖': '‖', '\u0304': 'barra', '\u0307': 'punto', '\u0308': 'due punti', '\u0303': 'tilde' };
var FUNZ = { deg: 'grado di', rank: 'rango di', proj: 'proiezione di', diag: 'matrice diagonale di', sin: 'seno di', sen: 'seno di', cos: 'coseno di', tan: 'tangente di', tg: 'tangente di', cot: 'cotangente di', ln: 'logaritmo naturale di', log: 'logaritmo di', exp: 'esponenziale di', arctan: 'arcotangente di', arccos: 'arcocoseno di', arcsin: 'arcoseno di', sinh: 'seno iperbolico di', cosh: 'coseno iperbolico di', tanh: 'tangente iperbolica di', senh: 'seno iperbolico di', tgh: 'tangente iperbolica di', arctg: 'arcotangente di', arcsen: 'arcoseno di', liminf: 'limite inferiore di', artanh: 'arcotangente iperbolica di',
 det: 'determinante di', dim: 'dimensione di', ker: 'nucleo di', Ker: 'nucleo di', Im: 'immagine di', Re: 'parte reale di', rk: 'rango di', rg: 'rango di', tr: 'traccia di', lim: 'limite di', limsup: 'limite superiore di', sup: 'estremo superiore di', inf: 'estremo inferiore di', max: 'massimo', min: 'minimo' };
var PEDICI = { max: 'massimo', min: 'minimo', med: 'medio', tot: 'totale', rel: 'relativo', eff: 'efficace', cm: 'centro di massa', lim: 'limite' };
var APICI = { '2': 'al quadrato', '3': 'al cubo', '+': 'più', '−': 'meno', '-': 'meno', '⊥': 'ortogonale', '*': 'asterisco', '′': 'primo', '″': 'secondo', '°': 'zero' };
var PARTI = ['', '', 'mezz', 'terz', 'quart', 'quint', 'sest', 'settim', 'ottav', 'non', 'decim', 'undicesim', 'dodicesim'], NUMERI = ['', 'un', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci'];
var SUGIU = {}; Object.keys(SU).forEach(function (c) { SUGIU[SU[c]] = '<sup>' + (c === '-' ? '−' : c) + '</sup>'; }); GIU.split('').forEach(function (c, i) { SUGIU[c] = '<sub>' + i + '</sub>'; });
/* c'è un'operazione fuori dalle parentesi? conP: anche un prodotto o una frazione */
function composto(s, conP) { s = ' ' + s.replace(/^(più|meno) /, '').replace(/aperta tonda .*? chiusa tonda/g, '') + ' '; return / (più|meno|uguale a|minore|maggiore|frazione|implica|appartiene) /.test(s) || (conP && / (per|fratto) /.test(s)); }
/* dopo queste parole non si sa dove finisce quello a cui si riferiscono: 'seno di teta fratto g' */
var APERTE = /(seno|tangente|logaritmo|esponenziale|radice|integrale|somma|limite)( \S+){0,4} di |, fine /;
/* testo semplice → parole. corsivo = lettere di una formula: "mgh" sono tre lettere, non una parola */
var PRODOTTO = 'per', CROCE = 'per';                                                                                                                                       // in fisica · e × tra lettere sono prodotti di vettori
function dillo(s, corsivo) {
 return s.replace(/[\u0100-\u024f\u1e00-\u1eff]/g, function (c) { return c.normalize('NFD'); }).replace(/ \/ /g, '; oppure ').replace(/([a-zà-ù]{3,}) → (?=[a-zà-ù]{3,})/g, '$1, poi ')   // ẋ e z̄: la lettera, poi 'punto' o 'barra'
  .replace(/(\S*)([\s\u00a0]{3,})(?=(\S))/g, function (x, a, b, c) { return !a || /[,;:.=⇒⇔→]$|^(con|se|per|e|in)$/.test(a) || /[,;:.=⇒⇔→]/.test(c) ? a + ' ' : a + '; '; }).replace(/([a-zà-ù]{3,}) · (?=[a-zà-ù]{3,})/g, '$1; ').replace(/°([CF])\b/g, function (x, c) { return c === 'C' ? ' gradi Celsius ' : ' gradi Fahrenheit '; })
  .replace(/⌀/g, ' diametro ').replace(/□/g, ' quadro ').replace(/(\d)°/g, '$1 gradi ').replace(/°/g, ' zero ').replace(/∃!/g, ' esiste un solo ').replace(/(^|[^\d\s])-(?=[\d\w])/g, '$1−')
  .replace(/[A-Za-z]+/g, function (w) { return FUNZ[w] ? ' ' + FUNZ[w] + ' ' : corsivo && w.length > 1 && w.length < 4 ? w.split('').join(' ') : w; })
  .replace(/[^\s\wà-ù.,;:’']/g, function (c) { return GR[c] ? ' ' + GR[c] + ' ' : c === '·' ? ' ' + PRODOTTO + ' ' : c === '×' ? ' ' + CROCE + ' ' : SEGNI[c] ? ' ' + SEGNI[c] + ' ' : c; });
}
var spazi = function (s) { return s.replace(/[\s\u00a0]+/g, ' ').replace(/ ([,;:.])/g, '$1'); };
function apiceVoce(n, s) {
 var a = pulito(voce(n.f)), t = piatto(n.f).trim();
 if (/(somma|integrale) (per|da) [^,]*$/.test(s) && n.dopoSub) return 'a ' + a + ' di';
 if (/^\(.+\)$/.test(t) && /[a-zA-Z]\s*$/.test(s)) return 'derivata di ordine ' + a.replace(/^aperta tonda | chiusa tonda$/g, '') + ',';                                              // f⁽ⁿ⁾
 return APICI[t] || (composto(a, true) || /^(?:(?:più|meno) )?(?!(?:più|meno) )\S+ \S/.test(a) ? 'elevato a ' + a + ', fine esponente,' : 'alla ' + a);
}
function voce(L) {
 var s = '';
 L.forEach(function (n, i) {
  var x, a, b, m;
  if (typeof n === 'string') x = /^[\s\u00a0]{4,}$/.test(n) ? '; ' : dillo(n, false);
  else if (ha(n, 'si-voce')) x = '';
  else if (n.t === 'sup') {
   n.dopoSub = L[i - 1] && L[i - 1].t === 'sub'; x = apiceVoce(n, s);
   if ((m = /(seno|coseno|tangente|cotangente|logaritmo naturale|logaritmo) di\s*$/.exec(s)) && x.slice(0, 2) !== 'a ') { s = s.replace(/ di\s*$/, ' '); x += ' di'; }                    // cos² θ: coseno al quadrato di teta
  } else if (n.t === 'sub') {
   b = piatto(n.f).trim(); a = PEDICI[b] || (/^[a-z]{3,}$/.test(b) ? b : pulito(voce(n.f)).replace(/ di$/, '').replace(/^(\S+) fratto (\S+)$/, '$1 rispetto a $2'));
   if (/limite( superiore| inferiore)? di\s*$/.test(s)) { s = s.replace(/ di\s*$/, ' per '); x = a.replace(' freccia ', ' che tende a ') + ' di'; }
   else if ((m = /(logaritmo|dimensione|proiezione) di\s*$/.exec(s))) { s = s.replace(/ di\s*$/, m[1] === 'logaritmo' ? ' in base ' : ' su '); x = a + ' di'; }
   else if (/(somma|integrale) di\s*$/.test(s)) {
    b = L[i + 1] && L[i + 1].t === 'sup'; m = /^(\S+) uguale a (.*)$/.exec(a); s = s.replace(/ di\s*$/, m && b ? ' per ' : b ? ' da ' : ' su '); x = (m && b ? m[1] + ' da ' + m[2] : a) + (b ? '' : ' di');
   } else x = a;
  } else if (ha(n, 'fx-fr') && parti(n).length === 2) {
   a = pulito(voce(parti(n)[0].f)); b = pulito(voce(parti(n)[1].f)); var seguito = /[\wα-ωΑ-Ω(√∛|]/.test(dopo(L, i));
   if (/^\d+$/.test(a) && /^\d+$/.test(b) && +a && NUMERI[+a] && PARTI[+b]) x = NUMERI[+a] + ' ' + PARTI[+b] + (+a === 1 ? 'o' : 'i');                                                    // 1/2: un mezzo
   else x = composto(a) || APERTE.test(a + ' ') || composto(b, true) || /aperta tonda/.test(b) || seguito || FUNZIONE.test(piatto(L.slice(0, i))) ? 'frazione ' + a + ', su ' + b + ', fine frazione,' : a + ' fratto ' + b;
  } else if (ha(n, 'fx-rt')) { a = pulito(voce(n.f)); x = composto(a, true) || / /.test(a) || /[\wα-ωΑ-Ω(√∛]/.test(dopo(L, i)) ? a + ', fine radice,' : a; }
  else if (n.t === 'i' || n.t === 'em') x = n.f.every(function (y) { return typeof y === 'string'; }) ? dillo(piatto(n.f), true) : voce(n.f);
  else x = voce(n.f);
  s += ' ' + x + ' ';
 });
 return s;
}
/* quello che può stare tra le tonde di una funzione: f(x), f′(x₀), S°(prodotti), m_{F,E}(A). Tutto il resto è una parentesi vera */
var LETTERA = '(?:[A-Za-z]|alfa|beta|gamma|delta|epsilon|teta|lambda|mu|ro|sigma|tau|fi|psi|omega)', ARG = LETTERA + '(?: barra)?(?: primo| [a-z0-9])?|\\d+(?:,\\d+)?|Id|prodotti|reagenti';
var CHIAMA = new RegExp('(^| )(' + LETTERA + '(?: \\d)?|primo|secondo|zero|meno 1|E|di) aperta tonda (' + ARG + ') chiusa tonda', 'g');
var UNITA = { K: 'kelvin', L: 'litri', 'gradi Celsius': 'gradi Celsius', 'gradi Fahrenheit': 'gradi Fahrenheit', 'g fratto L': 'grammi per litro', 'mol fratto L': 'moli per litro' };
function pulito(s) {
 return spazi(s).replace(/aperta tonda ([^()]{1,16}?) chiusa tonda/g, function (x, a) { return UNITA[a] ? 'in ' + UNITA[a] : x; })
  .replace(new RegExp('(di ordine .{1,8}?), aperta tonda (' + ARG + ') chiusa tonda', 'g'), '$1 in $2').replace(/alla n radice di/g, 'radice ennesima di')
  .replace(CHIAMA, function (x, p, f, a) { return f === 'a' && /^\d/.test(a) ? x : p + (f === 'di' ? '' : f + ' ') + 'di ' + a; })
  .replace(/aperta angolare (.*?) chiusa angolare/g, function (x, a) {                                                                                                  // ⟨v, w⟩ prodotto scalare; ⟨X⟩, ⟨v₁, …, vₙ⟩ spazio generato
   var p = a.replace(/aperta tonda .*? chiusa tonda/g, function (y) { return y.replace(/,/g, '\u0001'); }).split(', ').map(function (y) { return y.replace(/\u0001/g, ','); });
   return p.length === 2 ? 'prodotto scalare di ' + p[0] + ' e ' + p[1] + (composto(p[1]) ? ', fine prodotto,' : '') : 'spazio generato da ' + a + (p.length > 2 || composto(a) ? ', fine elenco,' : '');
  })
  .replace(/aperta graffa ([^|]*?) \| ([^|]*?) chiusa graffa/g, 'aperta graffa $1 tale che $2 chiusa graffa').replace(/aperta graffa ([^:]*?): (.*?) chiusa graffa/g, 'aperta graffa $1 tale che $2 chiusa graffa').replace(/aperta (quadra|tonda) ([^|]*?) \| ([^|]*?) chiusa \1/g, 'aperta $1 $2, barra, $3 chiusa $1')
  .replace(/‖ ([^‖]+?) ‖/g, function (x, a) { return 'norma di ' + a + (composto(a) ? ', fine norma,' : ''); })
  .replace(/\| ([^|]+?) \|/g, function (x, a) { return (/^([A-Z]|P di [A-Z])$/.test(a) ? 'numero di elementi di ' : 'modulo di ') + a + (composto(a, true) ? ', fine modulo,' : ''); }).replace(/ \| /g, ' divide ')
  .replace(/(esiste[^:]*): /g, '$1 tale che ').replace(/\bdi (di|dei)\b/g, '$1').replace(/(coseno|seno|tangente|immagine|nucleo|grado|rango|dimensione) di(?= uguale a| minore| maggiore| appartiene| chiusa|[,;:]|$)/g, '$1').replace(/\b(uguale|rispetto) a (?=[aA]\b)/g, '$1 ad ').replace(/(,\s*)+(?=[,;:.]|$)/g, '').replace(/\s+/g, ' ').trim();
}
/* materia: in chimica [A] è una concentrazione e la freccia una reazione, in analisi la freccia è un limite */
M.voce = function (html, materia) {
 if (materia === 'analisi2') materia = 'analisi';   // secondo semestre: si legge allo stesso modo
 var t = String(html || '').replace(/[⁰¹²³⁴-⁹⁺⁻ⁿ]+|[₀-₉]+/g, function (s) { return s.split('').map(function (c) { return SUGIU[c]; }).join('').replace(/<\/sup><sup>|<\/sub><sub>/g, ''); });   // x² e H₂ già scritti così
 PRODOTTO = materia === 'fisica' ? 'scalare' : 'per'; CROCE = materia === 'fisica' ? 'vettoriale' : 'per';
 var s = pulito(voce(M.albero(t))).replace(/ freccia /g, { chimica: ' dà ', analisi: ' tende a ' }[materia] || ' freccia ');
 if (/^algebra/.test(materia)) s = s.replace(/: ([^:;]*?) freccia /g, ': da $1 a ').replace(/ freccia /g, ' diventa ').replace(/\b([vwu]) per (?=[vwu]\b)/g, '$1 vettoriale ').replace(/aperta quadra ([^,;]+?) chiusa quadra ([A-Z](?: primo)?)\b/g, 'coordinate di $1 nella base $2');
 if (materia === 'analisi') s = s.replace(/ diventa /g, ' a cui tende ');
 if (materia === 'fisica') s = s.replace(/(\d) (scalare|vettoriale) (?=\d)/g, '$1 per ');
 if (materia === 'chimica') s = s.replace(/aperta quadra ([^,;]*?) chiusa quadra/g, 'concentrazione di $1').replace(/ di s in equilibrio/, ' solido in equilibrio').replace(/ di (prodotti|reagenti)\b/g, ' dei $1').replace(/aperta tonda (prodotti|reagenti) chiusa tonda/g, 'dei $1');
 return s;
};
/* le parole servono solo se nel disegno c'è qualcosa che letto di seguito cambia senso */
M.parlata = function (html, materia) { return /<su[bp]>|fx-fr|fx-rt|[⁰¹²³⁴-⁹⁺⁻√∫∑]/.test(html) ? '<span class="si-voce">' + M.voce(html, materia).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span><span aria-hidden="true">' + html + '</span>' : html; };

g.MATE = M;
if (typeof module !== 'undefined') module.exports = M;
if (!g.document || !g.document.addEventListener) return;

/* ---------- copiare dalla pagina ----------
 * Il browser da solo perde gli esponenti nel testo semplice (10⁻⁵ diventa 10−5, m/V diventa "m V") e in Word o Google Documenti porta con sé lettere chiare su fondo scuro.
 * Qui la selezione diventa lo stesso albero delle formule: solo quello che si vede, un blocco per riga, le celle di una tabella separate da un tab. */
var SALTA = /^(SCRIPT|STYLE|TEMPLATE|SELECT|INPUT|TEXTAREA|CANVAS|SVG)$/i, COMANDI = '.si-voce,.si-fr,.apri,.val,.si-pross', FORMULA = /^(SUB|SUP|I|B|EM|STRONG)$/;
function leggi(r, n, su, intero) {
 for (var c = n.firstChild; c; c = c.nextSibling) {
  if (!r.intersectsNode(c)) continue;
  if (c.nodeType === 3) {
   var s = c.data.slice(c === r.startContainer ? r.startOffset : 0, c === r.endContainer ? r.endOffset : c.data.length);
   if (s) su.push(intero ? s : s.replace(/[ \t\n\r]+/g, ' '));
   continue;
  }
  if (c.nodeType !== 1 || SALTA.test(c.tagName) || c.matches(COMANDI) || (n.tagName === 'DETAILS' && !n.open && c.tagName !== 'SUMMARY')) continue;                        // chiuso: non si vede (e può essere la risposta)
  if (c.getAttribute('aria-hidden') === 'true' && !/[\w\u0370-\u03ff]/.test(c.textContent)) continue;                                                                          // disegnini
  if (c.tagName === 'BR') { su.push('\n'); continue; }
  var st = g.getComputedStyle(c); if (st.display === 'none' || st.visibility === 'hidden' || (st.userSelect || st.webkitUserSelect) === 'none') continue;
  var f = []; leggi(r, c, f, /^(pre|break-spaces)/.test(st.whiteSpace)); if (!f.length) continue;
  var fx = c.classList.contains('fx-fr') || c.classList.contains('fx-rt') || FORMULA.test(c.tagName) || (c.parentNode.classList && c.parentNode.classList.contains('fx-fr'));
  var riga = !fx && /^(block|flex|grid|table|list-item|flow-root|table-row|table-caption)$/.test(st.display);
  var a = /^(P|H[1-4])$/.test(c.tagName) ? '\n\n' : '\r'; if (riga) su.push(a);
  su.push({ t: c.tagName.toLowerCase(), c: ' ' + (typeof c.className === 'string' ? c.className : '') + ' ', f: f });
  if (riga) su.push(a); else if (st.display === 'table-cell' && c.nextElementSibling) su.push('\t');
 }
 return su;
}
g.document.addEventListener('copy', function (e) {
 var S = g.getSelection && g.getSelection(), a = g.document.activeElement;
 if (e.defaultPrevented || !e.clipboardData || !S || !S.rangeCount || S.isCollapsed || (a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) || (e.target.closest && e.target.closest('input,textarea,svg,[contenteditable]'))) return;
 try {
  var L = [];
  for (var i = 0; i < S.rangeCount; i++) {
   var r = S.getRangeAt(i), n = r.commonAncestorContainer; if (n.nodeType === 3) return;                          // dentro una parola sola: fa già bene il browser
   if (i) L.push('\n'); leggi(r, n, L, /^(pre|break-spaces)/.test(g.getComputedStyle(n).whiteSpace));
  }
  var x = M.appunti(L); if (!x.testo) return;
  e.clipboardData.setData('text/plain', x.testo); e.clipboardData.setData('text/html', x.html); e.preventDefault();
 } catch (x2) { /* resta la copia del browser */ }
});
})(typeof window !== 'undefined' ? window : globalThis);
