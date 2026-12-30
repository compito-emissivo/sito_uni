/* Controllo di accessibilità di tutto il sito nel browser: ogni pagina, ogni blocco, ogni laboratorio (un minuto circa).
 *   NODE_PATH=/opt/node22/lib/node_modules node strumenti/accessibilita.js [opzioni]
 *   --pagine <regex>   solo le pagine il cui indirizzo corrisponde, es. --pagine 'chimica/b6/vis'
 *   --tel              telefono (390 px, tocco)        --largo <px>   larghezza della finestra
 *   --testo <n>        grandezza del testo del pannello Aa: 90, 100, 112, 125, 150
 *   --usa              prima di guardare un laboratorio ne preme una dozzina di pulsanti a caso (sempre gli stessi): si vedono anche gli esiti
 *   --rapporto <file>  scrive anche il dettaglio pagina per pagina (JSON)
 *   --foto <cartella>  dei laboratori con scritte poco leggibili o piccole nei disegni salva una fotografia, con le scritte riquadrate in rosso
 *   --nomi             elenca i campi dei laboratori senza una scritta accanto: hanno un nome generico, meglio dargli un aria-label
 * Regole WCAG 2.2 A e AA con axe-core, se c'è (npm install --prefix /tmp/axe axe-core), più i controlli del sito: comandi e disegni con
 * un nome, comandi abbastanza grandi, testi mai sotto 13 px, niente che esce di lato, un solo titolo principale, nessun errore; nei laboratori,
 * niente che si possa fare solo col mouse (js/core/disegni.js: data-premi, mira, tasti, data-altrove), disegni che rispondono ai tasti che dichiarano e
 * scritte leggibili anche dentro i disegni: almeno 12 px a schermo e contrasto 4,5 : 1 (3 : 1 se grandi) con quello che c'è davvero sotto, letto dai pixel.
 * Esce con codice 1 se trova qualcosa. L'interfaccia (tastiera, ricerca, "Indietro") si prova con strumenti/interfaccia.js. */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n), v = process.argv[i + 1]; return i < 0 ? d : v && !v.startsWith('--') ? v : true; };
const tel = !!arg('tel'), largo = +arg('largo', tel ? 390 : 1366), testo = +arg('testo', 100), filtro = arg('pagine') && new RegExp(arg('pagine')), rapporto = arg('rapporto'), cartella = arg('foto'), NOMI = {};
const URLB = 'file://' + path.join(__dirname, '../index.html');
let AXE = ''; for (const f of [arg('axe'), '/tmp/axe/node_modules/axe-core/axe.min.js', '/tmp/a11y/npm/node_modules/axe-core/axe.min.js']) if (!AXE && f && fs.existsSync(f)) AXE = fs.readFileSync(f, 'utf8');
if (!AXE) console.log('axe-core non trovato: solo i controlli del sito (npm install --prefix /tmp/axe axe-core)');

/* parti che si aprono: si guardano aperte (solo senza --pagine) */
const STATI = [
 ['materie', 'suggerimenti', p => p.fill('#q', 'equilibio').then(() => p.waitForSelector('#q-lista a'))],
 ['materie', 'nessun suggerimento', p => p.fill('#q', 'xyzwkj').then(() => p.waitForSelector('#q-lista .si-nulla'))],
 ['oggi', 'pannello Aa', p => p.click('#si-aa')],
 ['oggi', 'menu Altro', p => p.evaluate(() => { const d = document.querySelector('#nav details.altro'); if (d) d.open = true; })],
 ['oggi', 'piani completi', p => p.evaluate(() => { ASPETTO.set('piani', true); App.ridisegna(); })],
 ['rapido', 'elenco dei tasti', p => p.evaluate(() => TASTIERA.aiuto())],
 ['rapido', 'domanda', p => p.evaluate(() => document.querySelector('.rap .go').click())],
 ['rapido', 'risposta', p => p.evaluate(() => { document.querySelector('.rap .go').click(); document.querySelector('.rap .opt').click(); })],
 ['timer', 'timer acceso', p => p.evaluate(() => [...document.querySelectorAll('#main button')].find(b => /5 min/.test(b.textContent)).click())],
 ['oggi', 'prova in corso', p => p.evaluate(() => { localStorage.setItem('sito_uni_fis_b9_sim', JSON.stringify({ fase: 'prova', fine: Date.now() + 5e6, r: {} })); App.ridisegna(); })],
 ['rapido', 'risposta sbagliata, tipo di errore e nota', p => p.evaluate(() => { document.querySelector('.rap .go').click(); for (let i = 0; i < 40 && !document.querySelector('.si-tipi'); i++) { const d = document.querySelector('.rap .opt:not([disabled])'), a = document.querySelector('.rap .val button,.rap .go'); (d || a).click(); } document.querySelector('.si-tipi button').click(); })],
 ['errori', 'registro pieno', p => p.evaluate(() => { const S = RIPASSO.nuovo(), g = RIPASSO.today(); SITO.byMateria.chimica.blocchi[1].voci.slice(0, 14).forEach((v, i) => ERRORI.segna(S, { key: 'chimica/' + v.id, label: v.label, materia: 'chimica' }, ERRORI.TIPI[i % 3], RIPASSO.addDays(g, -i))); localStorage.setItem('sito_uni_v1', JSON.stringify(S)); dispatchEvent(new StorageEvent('storage', { key: 'sito_uni_v1' })); App.ridisegna(); })],
 ['formule/fisica', 'ricerca', p => p.fill('.fx-cerca', 'omega')],
 ['formule/fisica', 'ricerca senza risultati', p => p.fill('.fx-cerca', 'nernst')],
].concat(['chimica/b7/vis/sim', 'algebra/b8/vis/sim', 'fisica/b9/vis/sim', 'disegno/b12/vis/sim', 'analisi/b11/vis/scritto', 'analisi/b11/vis/test'].map(h => ['m/' + h, 'prova cominciata', p => p.evaluate(() => [...document.querySelectorAll('[id^=atlas] button')].find(b => /Inizia|Prova a caso/.test(b.textContent)).click())]));
/* dentro la pagina */
const usa = async () => {
 let s = 20261224; const caso = n => { s = (s * 16807) % 2147483647; return s % n; }; window.print = window.alert = () => {}; window.confirm = () => true; window.open = () => null;
 for (let i = 0; i < 12; i++) { const B = [...document.querySelectorAll('[id^=atlas] button')].filter(b => !b.disabled && b.getClientRects().length); if (!B.length) return; B[caso(B.length)].click(); await new Promise(r => setTimeout(r, 12)); }
 await new Promise(r => setTimeout(r, 200));
};
const elenco = () => {
 const L = ['oggi', 'materie', 'laboratori', 'laboratori/disegno', 'altro', 'punti', 'errori', 'timer', 'dati', 'rapido', 'cerca/forza', 'cerca/Q2.15', 'cerca/xyzw', 'formule'].map(h => [h]);
 Object.keys(window.FORMULARI || {}).forEach(m => L.push(['formule/' + m, 1]));
 SITO.materie.forEach(m => { L.push(['m/' + m.id]); m.blocchi.forEach(b => {
  L.push(['m/' + m.id + '/' + b.id + '/disp', 1], ['m/' + m.id + '/' + b.id + '/tipo', 1]);
  [].concat(b.atlante || []).map(n => window[n]).filter(Boolean).forEach(A => A.tools.forEach(t => { if (!t.nascosto) L.push(['m/' + m.id + '/' + b.id + '/vis/' + t.id]); }));
 }); });
 return L;
};
/* scritte dentro i disegni. Canvas: ogni fillText mette da parte i pixel che sta per coprire. SVG: si guarda la fotografia del laboratorio */
const spia = () => {
 const P = CanvasRenderingContext2D.prototype, scrivi = P.fillText, pixel = P.getImageData, L = window.siScritte = [];
 const rifatto = cv => { cv.siGiro = (cv.siGiro || 0) + 1; }, W = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'width');               // figura ridisegnata da capo
 Object.defineProperty(HTMLCanvasElement.prototype, 'width', Object.assign({}, W, { set(v) { rifatto(this); W.set.call(this, v); } }));
 ['clearRect', 'fillRect'].forEach(n => { const f = P[n]; P[n] = function (x, y, w, h) { const T = this.getTransform(); if (Math.abs(w * T.a) > this.canvas.width * 0.9 && Math.abs(h * T.d) > this.canvas.height * 0.9) rifatto(this.canvas); return f.apply(this, arguments); }; });
 P.fillText = function (t, x, y) {
  const cv = this.canvas, px0 = parseFloat((/([\d.]+)px/.exec(this.font) || [0, 0])[1]);
  if (px0 && cv.isConnected && cv.clientWidth && typeof this.fillStyle === 'string' && /[\p{L}\p{N}]/u.test(t) && L.length < 3000) {
   const T = this.getTransform(), m = this.measureText(t), k = cv.width / cv.clientWidth, X = [x - m.actualBoundingBoxLeft, x + m.actualBoundingBoxRight], Y = [y - m.actualBoundingBoxAscent, y + m.actualBoundingBoxDescent];
   const q = [[0, 0], [0, 1], [1, 0], [1, 1]].map(i => [T.a * X[i[0]] + T.c * Y[i[1]] + T.e, T.b * X[i[0]] + T.d * Y[i[1]] + T.f]), lim = (i, f, max) => Math.max(0, Math.min(max, Math.round(f(...q.map(p => p[i])))));
   const a = lim(0, Math.min, cv.width), b = lim(1, Math.min, cv.height), w = Math.min(lim(0, Math.max, cv.width) - a, 260), h = Math.min(lim(1, Math.max, cv.height) - b, 60), px = px0 * Math.hypot(T.a, T.b) / k, u = cv.siUltima;
   const pedice = u && px < u.px * 0.9 && Math.abs(q[0][0] - u.fine) < 4 * k && Math.abs(q[0][1] - u.alto) < 30 * k; if (!pedice) cv.siUltima = { px, fine: q[2][0], alto: q[0][1] }; else u.fine = q[2][0];
   const z = L[L.length - 1], doppia = z && z.cv === cv && z.t === String(t) && Math.hypot(z.r[0] - a / k, z.r[1] - b / k) < 2;                              // ridisegnata sopra se stessa
   if (w > 1 && h > 1 && !doppia) L.push({ cv, t: String(t), c: this.fillStyle, op: this.globalAlpha, px, pedice, grosso: /bold|[6-9]00/.test(this.font), r: [a / k, b / k, w / k, h / k], giro: cv.siGiro, d: pixel.call(this, a, b, w, h).data });
  }
  return scrivi.apply(this, arguments);
 };
};
const scritteSvg = () => { const el = document.querySelector('[id^=atlas]'), o = el && el.getBoundingClientRect(); return !el ? [] : [...el.querySelectorAll('svg text')].filter(e => { const r = e.getBoundingClientRect(), k = e.ownerSVGElement.getBoundingClientRect(); return /[\p{L}\p{N}]/u.test(e.textContent) && getComputedStyle(e).visibility !== 'hidden' && r.left > k.left - 1 && r.right < k.right + 1 && r.top > k.top - 1 && r.bottom < k.bottom + 1; }).map(e => {
 const r = e.getBoundingClientRect(), s = getComputedStyle(e), M = e.getScreenCTM(); let op = parseFloat(s.fillOpacity); for (let k = e; k && k !== el; k = k.parentElement) op *= parseFloat(getComputedStyle(k).opacity);
 return { t: e.textContent.trim(), c: s.fill, op, px: parseFloat(s.fontSize) * Math.hypot(M.a, M.b), grosso: +s.fontWeight >= 600, r: [r.left - o.left, r.top - o.top, r.width, r.height].map(Math.round) };
}).filter(s => s.op > 0.05 && s.r[2] > 1 && s.r[3] > 1); };
const leggibili = async ([svg, png]) => {
 const guai = {}, peggio = {}, riquadri = [], una = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), C = {}; una.canvas.width = una.canvas.height = 1;
 const colore = s => { if (!C[s]) { una.clearRect(0, 0, 1, 1); una.fillStyle = s; una.fillRect(0, 0, 1, 1); const d = una.getImageData(0, 0, 1, 1).data; C[s] = [d[0], d[1], d[2], d[3] / 255]; } return C[s]; };
 const lum = c => c.slice(0, 3).map(v => (v /= 255) <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0), con = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
 const fondo = e => { for (; e; e = e.parentElement) { const q = colore(getComputedStyle(e).backgroundColor); if (q[3] > 0.95) return q; } return [15, 20, 36]; };
 const guarda = (s, d, F, dove) => {                                                    // dove: riquadro della scritta, se si vede ancora
  const N = {}; let k = null; for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255, p = [0, 1, 2].map(j => d[i + j] * a + F[j] * (1 - a)), h = p.map(v => v >> 4).join(), q = N[h] = N[h] || [0, 0, 0, 0]; q[0]++; for (let j = 0; j < 3; j++) q[j + 1] += p[j]; if (!k || q[0] > k[0]) k = q; }
  const sotto = [1, 2, 3].map(j => k[j] / k[0]), f = colore(s.c), al = f[3] * s.op, v = con(sotto.map((x, j) => f[j] * al + x * (1 - al)), sotto), min = s.px >= 24 || (s.grosso && s.px >= 18.6) ? 3 : 4.5, che = '«' + s.t.slice(0, 30) + '» ', chi = s.c + (s.op < 1 ? ' al ' + Math.round(s.op * 100) + '%' : '') + ' su rgb(' + sotto.map(Math.round) + ')';
  const dire = (g, t, n) => { const P = peggio[g] = peggio[g] || {}, i = s.t + (g[8] === 's' ? '' : s.c); if (!P[i] || n < P[i].n) P[i] = { n, t }; if (dove) riquadri.push(dove); };
  if (v < min - 0.05) dire('scritta poco leggibile nel disegno', che + v.toFixed(2) + ' : 1, ' + chi, v); if (s.px < 11.9 && !s.pedice) dire('scritta sotto 12 px nel disegno', che + s.px.toFixed(1) + ' px', s.px);
 };
 const el = document.querySelector('[id^=atlas]'), o = el && el.getBoundingClientRect();
 siScritte.forEach(s => { if (!s.cv.isConnected) return; const q = s.cv.getBoundingClientRect(); guarda(s, s.d, fondo(s.cv), s.cv.siGiro === s.giro && [q.left + s.cv.clientLeft - o.left + s.r[0], q.top + s.cv.clientTop - o.top + s.r[1], s.r[2], s.r[3]]); }); siScritte.length = 0;
 if (png) { const im = new Image(); im.src = 'data:image/png;base64,' + png; await im.decode(); const x = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }).getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); svg.forEach(s => { if (s.r[0] >= 0 && s.r[1] >= 0 && s.r[0] + s.r[2] <= im.width && s.r[1] + s.r[3] <= im.height) guarda(s, x.getImageData(...s.r).data, [255, 255, 255], s.r); }); }
 Object.keys(peggio).forEach(g => { guai[g] = Object.values(peggio[g]).sort((a, b) => a.n - b.n).map(z => z.t); }); return { guai, riquadri };
};
const esamina = async tel => {
 const guai = {}, D = document, main = D.querySelector('main'), dire = (k, e) => { (guai[k] = guai[k] || []).push(typeof e === 'string' ? e : e.outerHTML.replace(/\s+/g, ' ').slice(0, 150)); };
 const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('.si-voce'); };
 /* un pezzo di un disegno ingrandito continua fuori dal suo foglio, ma lì è tagliato via: non copre niente */
 const fuoriVista = n => { const L = [].concat(...n.any.map(a => a.relatedNodes || [])), b = D.querySelector(n.target[0]).getBoundingClientRect(); return L.some(q => { const e = D.querySelector(q.target[0]), s = e && e.ownerSVGElement, a = s && s.getBoundingClientRect(); return a && (a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom); }); };
 /* skip-link: per axe ogni "#..." fuori dallo schermo è un salto dentro la pagina, qui sono indirizzi di altre pagine; conta solo quello vero */
 if (window.axe) (await axe.run(D, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }, resultTypes: ['violations'], preload: false })).violations.forEach(v => v.nodes.filter(n => v.id !== 'label-content-name-mismatch' || !D.querySelector(n.target[0] + ' svg')).filter(n => v.id !== 'target-size' || !fuoriVista(n)).filter(n => v.id !== 'skip-link' || /si-salta/.test(n.html)).forEach(n => dire(v.id, n.html.replace(/\s+/g, ' ').slice(0, 150) + (n.any[0] && n.any[0].data && n.any[0].data.contrastRatio ? ' [contrasto ' + n.any[0].data.contrastRatio + ' ' + n.any[0].data.fgColor + ' su ' + n.any[0].data.bgColor + ']' : ''))));
 [...main.querySelectorAll('canvas,svg')].filter(vis).forEach(e => { if (!e.closest('[aria-hidden=true],button,a') && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby') && !e.parentElement.closest('[role=img],[role=application],[role=slider]')) dire('disegno senza nome', e); });
 [...D.querySelectorAll('a[href],button,select,input,textarea,summary')].filter(vis).filter(e => !e.disabled).forEach(e => {
  const r = e.getBoundingClientRect(), c = getComputedStyle(e), min = tel ? 44 : 32; if (e.tagName === 'A' && c.display === 'inline') return;
  if (/checkbox|radio/.test(e.type) || e.tagName === 'SUMMARY' || e.closest('.crumb') || e.type === 'range') { if (r.height < 18) dire('comando troppo piccolo', Math.round(r.width) + '×' + Math.round(r.height) + ' ' + e.outerHTML.slice(0, 110)); return; }
  if (r.height < min - 1 || r.width < 24) dire('comando troppo piccolo', Math.round(r.width) + '×' + Math.round(r.height) + ' ' + e.outerHTML.replace(/\s+/g, ' ').slice(0, 110));
 });
 const w = D.createTreeWalker(D.body, 4); while (w.nextNode()) { const n = w.currentNode, e = n.parentElement; if (!n.nodeValue.trim() || !e || e.closest('svg,script,style,sub,sup,noscript,[hidden]') || !vis(e)) continue; const f = parseFloat(getComputedStyle(e).fontSize); if (f < 12.99) dire('testo sotto 13 px', f + 'px «' + n.nodeValue.trim().slice(0, 40) + '» in ' + e.tagName + '.' + e.className); }
 /* parti che ascoltano il mouse senza essere raggiungibili con Tab e senza tasti (chi ascolta che cosa: lo segna lo script messo prima della pagina) */
 const ascolta = (e, L) => L.some(t => (e.siAscolta && e.siAscolta[t]) || e['on' + t]);
 const soloPulsanti = e => !ascolta(e, ['pointerdown', 'mousedown', 'touchstart']) && !!e.querySelector('button,input,select') && !e.querySelector('svg,canvas');      // un riquadro di pulsanti che ascolta i loro clic
 D.querySelectorAll('[id^=atlas] *').forEach(e => {
  if (soloPulsanti(e) || !ascolta(e, ['click', 'pointerdown', 'mousedown', 'touchstart']) || !vis(e) || e.closest('button,a[href],input,select,textarea,label,summary,[data-premi],[data-altrove]')) return;
  let k = e, tab = false, tasti = false; for (; k && !/^atlas/.test(k.id || ''); k = k.parentElement) { if (k.hasAttribute('tabindex') && k.tabIndex >= 0) tab = true; if (ascolta(k, ['keydown', 'keyup'])) tasti = true; }
  if (!tab || !tasti) dire('solo col mouse', e);
 });
 D.querySelectorAll('[id^=atlas] [role=application][data-tasti]').forEach(e => {
  if (!vis(e)) return; e.focus({ preventScroll: true }); if (!/frecce|←/.test(e.getAttribute('data-tasti'))) return; const k = new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }); e.dispatchEvent(k); if (!k.defaultPrevented) dire('disegno che non risponde alle frecce', e);
 });
 if (D.documentElement.scrollWidth - innerWidth > 1) dire('esce di lato', (D.documentElement.scrollWidth - innerWidth) + ' px');
 if (D.querySelectorAll('h1').length !== 1) dire('titolo principale', D.querySelectorAll('h1').length + ' h1');
 return guai;
};
/* teoria, laboratori e risposte arrivano dopo (js/core/poi.js): si guarda la pagina quando c'è tutto */
const arrivata = p => p.waitForFunction(() => !document.querySelector('#si-aspetta') && ![...document.querySelectorAll('.si-attesa')].some(e => e.checkVisibility()));
(async () => {
 const apri = async () => { const b = await chromium.launch(), c = await b.newContext(tel ? { viewport: { width: largo, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: largo, height: 768 } }); if (testo !== 100) await c.addInitScript(x => localStorage.setItem('sito_uni_aspetto', JSON.stringify({ testo: x })), testo);
  await c.addInitScript(() => { const f = EventTarget.prototype.addEventListener; EventTarget.prototype.addEventListener = function (t) { if (this instanceof Element) (this.siAscolta = this.siAscolta || {})[t] = 1; return f.apply(this, arguments); }; });
  await c.addInitScript(spia); const p = await c.newPage(); p.guai = []; p.on('pageerror', e => p.guai.push(e.message)); p.on('console', m => m.type() === 'error' && p.guai.push(m.text())); await p.goto(URLB); if (AXE) await p.addScriptTag({ content: AXE }); return { b, p }; };
 const uno = await apri(), coda = (await uno.p.evaluate(elenco)).filter(x => !filtro || filtro.test(x[0])), out = [], tot = coda.length + (filtro ? 0 : STATI.length);
 if (!filtro) STATI.forEach(s => coda.push([s[0], 0, s]));
 const lavora = async ({ b, p }) => {
  let x; while ((x = coda.shift())) {
   p.guai.length = 0; let g;
   try {
    await p.evaluate(h => { siScritte.length = 0; location.hash = h; }, x[0]); await p.waitForTimeout(20); await arrivata(p); await p.waitForTimeout(/\/vis\//.test(x[0]) ? 260 : 60);
    if (x[1]) { await p.evaluate(() => document.querySelectorAll('main details').forEach((d, i) => { if (i < 14) d.open = true; })); await p.waitForTimeout(20); await arrivata(p); await p.waitForTimeout(60); }
    if (x[2]) { await p.reload(); if (AXE) await p.addScriptTag({ content: AXE }); await x[2][2](p); await p.waitForTimeout(150); }
    if (arg('usa') && /\/vis\//.test(x[0])) await p.evaluate(usa);
    let L = null; if (/\/vis\//.test(x[0])) {
     const scatta = async file => { await p.evaluate(() => document.querySelectorAll('header,nav,.d3-b').forEach(e => { e.style.visibility = 'hidden'; })); const f = await p.locator('[id^=atlas]').first().screenshot({ scale: 'css', path: file }); await p.evaluate(() => { document.querySelectorAll('header,nav,.d3-b').forEach(e => { e.style.visibility = ''; }); scrollTo(0, 0); }); return f; };
     const svg = await p.evaluate(scritteSvg), R = await p.evaluate(leggibili, [svg, svg.length ? (await scatta()).toString('base64') : '']); L = R.guai;
     if (typeof cartella === 'string' && R.riquadri.length) {
      await p.evaluate(L => { const el = document.querySelector('[id^=atlas]'), o = el.getBoundingClientRect(), d = document.createElement('div'); d.id = 'si-foto'; d.style.cssText = 'position:absolute;pointer-events:none;z-index:99;left:' + (o.left + scrollX) + 'px;top:' + (o.top + scrollY) + 'px'; L.forEach(r => { const q = document.createElement('i'); q.style.cssText = 'position:absolute;outline:2px solid #f00;left:' + (r[0] - 3) + 'px;top:' + (r[1] - 3) + 'px;width:' + (r[2] + 6) + 'px;height:' + (r[3] + 6) + 'px'; d.appendChild(q); }); document.body.appendChild(d); }, R.riquadri);
      fs.mkdirSync(cartella, { recursive: true }); await scatta(path.join(cartella, x[0].replace(/^m\//, '').replace(/\W+/g, '_') + (tel ? '_tel' : '') + '.png')); await p.evaluate(() => document.getElementById('si-foto').remove());
     }
    }
    g = Object.assign(await p.evaluate(esamina, tel), L);
    if (arg('nomi')) { const L = await p.evaluate(() => [...document.querySelectorAll('[id^=atlas] input,[id^=atlas] select,[id^=atlas] textarea')].filter(e => e.siSolo).map(e => e.getAttribute('aria-label'))); if (L.length) NOMI[x[0]] = L; }
   } catch (e) { g = { 'pagina rotta': [e.message.slice(0, 200)] }; }
   if (p.guai.length) g['errore nella console'] = p.guai.slice();
   out.push({ pagina: x[0] + (x[2] ? ' (' + x[2][1] + ')' : ''), guai: g });
  if (x[2]) { await p.evaluate(() => { localStorage.clear(); ASPETTO.azzera(); }); if (testo !== 100) await p.evaluate(x => ASPETTO.set('testo', x), testo); await p.goto('about:blank'); await p.goto(URLB); if (AXE) await p.addScriptTag({ content: AXE }); }
  }
  await b.close();
 };
 await Promise.all([lavora(uno)].concat(Array.from({ length: Math.min(3, tot >> 3) }, async () => lavora(await apri()))));
 const S = {}; out.forEach(o => Object.keys(o.guai).forEach(k => { const s = S[k] = S[k] || { n: 0, pagine: [], es: o.guai[k][0] }; s.n += o.guai[k].length; s.pagine.push(o.pagina); }));
 if (typeof rapporto === 'string') fs.writeFileSync(rapporto, JSON.stringify(out, null, 1));
 console.log(tot + ' pagine · ' + (tel ? 'telefono' : 'computer') + ' ' + largo + ' px' + (testo !== 100 ? ' · testo ' + testo + '%' : ''));
 Object.keys(S).sort((a, b) => S[b].pagine.length - S[a].pagine.length).forEach(k => console.log(k + ': ' + S[k].n + ' in ' + S[k].pagine.length + (S[k].pagine.length === 1 ? ' pagina' : ' pagine') + ' · ' + S[k].pagine.slice(0, 5).join(', ') + '\n   es. ' + S[k].es));
 if (!Object.keys(S).length) console.log('Nessun problema.');
 if (arg('nomi')) Object.keys(NOMI).sort().forEach(k => console.log('nome generico in ' + k + ': ' + NOMI[k].join(' | ')));
 process.exit(Object.keys(S).length ? 1 : 0);
})();
