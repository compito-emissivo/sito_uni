/* Prova i laboratori in un browser vero (serve Playwright; non fa parte dei test di node).
 *   node strumenti/laboratori.js [materia[/blocco[/strumento]]] [--sec 4] [--largo 1366,390] [--solo caso|sfide]
 * Per ogni laboratorio: comandi premuti a caso (errori JavaScript, "NaN"/"undefined" nei testi, pulsanti senza nome, pagina più larga dello schermo);
 * per quelli con la base js/lab anche le sfide: all'inizio non devono essere già riuscite e "Mostrami come" deve portare davvero alla soluzione. */
'use strict';
var pw = require('playwright'), path = require('path'), arg = process.argv.slice(2);
function opz(n, d) { var i = arg.indexOf('--' + n); if (i < 0) return d; var v = arg[i + 1]; arg.splice(i, 2); return v; }
var SEC = +opz('sec', 4), LARGHI = String(opz('largo', '1366')).split(',').map(Number), SOLO = opz('solo', ''), F = (arg[0] || '').split('/'), PAG = 'file://' + path.resolve(__dirname, '../index.html');

function aCaso() { // un comando a caso; ritorna un problema o null
 var el = document.querySelector('[id^=atlas]'); if (!el) return 'niente laboratorio'; function u() { return Math.random(); }
 var C = [].slice.call(el.querySelectorAll('button,select,input,canvas[tabindex],svg[tabindex],summary')).filter(function (x) { return x.getClientRects().length && !x.disabled && x.textContent !== '📷' && !/schermo intero|stampa/i.test(x.textContent + (x.title || '')); }), c = C[Math.floor(u() * C.length)]; if (!c) return 'nessun comando';
 function ev(t) { c.dispatchEvent(new Event(t, { bubbles: true })); }
 if (c.tagName === 'BUTTON' || c.tagName === 'SUMMARY') { if (!c.textContent.trim() && !c.getAttribute('aria-label') && !c.title) return 'PULSANTE SENZA NOME ' + c.outerHTML.slice(0, 120); c.click(); }
 else if (c.tagName === 'SELECT') { c.selectedIndex = Math.floor(u() * c.options.length); ev('change'); }
 else if (c.type === 'range') { var a = +c.min || 0, z = +c.max || 100; c.value = a + (z - a) * [0, 1, u(), u(), u()][Math.floor(u() * 5)]; ev('input'); ev('change'); }
 else if (c.type === 'checkbox' || c.type === 'radio') c.click();
 else if (c.tagName === 'INPUT') { c.value = ['0', '1', '0,5', '2,5·10^-3', '100', 'abc', '', '-3', '1e6', '7'][Math.floor(u() * 10)]; ev('input'); ev('change'); }
 else { c.focus(); var K = ['p', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', '+', '-', '0', 'Escape', 'Enter']; for (var i = 0; i < 4; i++) c.dispatchEvent(new KeyboardEvent('keydown', { key: K[Math.floor(u() * K.length)], bubbles: true, shiftKey: u() < 0.4 })); }
 if (document.documentElement.scrollWidth - innerWidth > 1 && !window._largo) { window._largo = 1; var chi = [].slice.call(el.querySelectorAll('*')).filter(function (y) { return y.getBoundingClientRect().right > innerWidth + 1 && !y.children.length; }).slice(0, 2).map(function (y) { return y.outerHTML.slice(0, 160); }); return 'PAGINA PIÙ LARGA DELLO SCHERMO di ' + (document.documentElement.scrollWidth - innerWidth) + ' px dopo "' + (c.textContent || c.getAttribute('aria-label') || c.id || '').slice(0, 40) + '": ' + chi.join(' | '); }
 var m = el.innerText.match(/.{0,40}(\bNaN\b|undefined|\[object |Infinity).{0,30}/); return m ? 'TESTO ' + m[0].replace(/\n/g, ' ') : null;
}
function modo(n) { var b = [].slice.call(document.querySelectorAll('.lb-modi button')).filter(function (x) { return x.textContent === n && x.getClientRects().length; })[0]; if (b) b.click(); return !!b; }
function premi(n) { var b = [].slice.call(document.querySelectorAll('.lb-q button')).filter(function (x) { return x.textContent.indexOf(n) === 0 && x.getClientRects().length; })[0]; if (b) b.click(); return !!b; }
function verdetto() { var f = [].slice.call(document.querySelectorAll('.lb-q .fbk')).filter(function (x) { return x.parentNode.getClientRects().length; })[0]; return f ? (f.classList.contains('si') ? 'si ' : 'no ') + f.innerText.slice(0, 160).replace(/\n/g, ' ') : ''; }

(async function () {
 var b = await pw.chromium.launch(), p0 = await b.newPage(); await p0.goto(PAG);
 var L = await p0.evaluate(function () { var R = []; SITO.materie.forEach(function (m) { m.blocchi.forEach(function (k) { (k.atlante ? [].concat(k.atlante) : []).forEach(function (n) { var A = window[n]; if (A) A.tools.forEach(function (t) { if (!t.nascosto) R.push([m.id, k.id, t.id]); }); }); }); }); return R; }); await p0.close();
 L = L.filter(function (l) { return (!F[0] || l[0] === F[0]) && (!F[1] || l[1] === F[1]) && (!F[2] || l[2] === F[2]); }); console.log(L.length + ' laboratori da provare'); var male = 0, coda = []; L.forEach(function (l) { LARGHI.forEach(function (w) { coda.push([l, w]); }); });
 async function uno(l, w) {
  var p = await b.newPage({ viewport: { width: w, height: w < 600 ? 844 : 800 }, hasTouch: w < 600 }), E = {}, nota = ''; function reg(k) { E[k] = (E[k] || 0) + 1; }
  p.on('pageerror', function (e) { reg('ERRORE ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ').slice(0, 200)); }); p.on('dialog', function (d) { d.dismiss(); });
  await p.goto(PAG); async function apri() { await p.evaluate(function (l) { App.openAtlas(l[0], l[1], l[2]); }, l); await p.waitForFunction(function () { return !document.querySelector('#si-aspetta'); }); await p.waitForTimeout(150); }
  await apri();
  if (SOLO !== 'caso' && await p.evaluate(modo, 'Sfida')) {
   var n = await p.evaluate(function () { return document.querySelectorAll('.lb-sf button').length; }), i, v;
   for (i = 0; i < n; i++) {
    await p.evaluate(function (i) { document.querySelectorAll('.lb-sf button')[i].click(); }, i); await p.waitForTimeout(150); await p.evaluate(premi, 'Controlla'); v = await p.evaluate(verdetto); if (v.indexOf('si') === 0) reg('SFIDA ' + (i + 1) + ' già riuscita in partenza: ' + v);
    if (!await p.evaluate(premi, 'Mostrami come')) { reg('SFIDA ' + (i + 1) + ' senza soluzione mostrata'); continue; } var fine = Date.now() + 12000; do { await p.waitForTimeout(400); await p.evaluate(premi, 'Controlla'); v = await p.evaluate(verdetto); } while (v.indexOf('si') !== 0 && Date.now() < fine); if (v.indexOf('si') !== 0) reg('SFIDA ' + (i + 1) + ': la soluzione mostrata non riesce: ' + v);
   } nota = n + ' sfide, '; await apri();
  }
  if (SOLO !== 'sfide') { var t1 = Date.now() + SEC * 1000, k = 0, r; while (Date.now() < t1) { r = await p.evaluate(aCaso); if (r) reg(r); if (++k % 4 === 0) await p.waitForTimeout(40); } nota += k + ' comandi'; }
  await p.close(); var q = Object.keys(E); if (q.length) male++; console.log((q.length ? '✗ ' : '✓ ') + l.join('/') + ' ' + w + ' px, ' + nota); q.forEach(function (e) { console.log('    ' + E[e] + '× ' + e); });
 }
 await Promise.all([0, 1, 2, 3].map(async function () { var c; while ((c = coda.shift())) await uno(c[0], c[1]); })); await b.close(); console.log(male ? male + ' laboratori con problemi' : 'nessun problema'); process.exit(male ? 1 : 0);
})();
