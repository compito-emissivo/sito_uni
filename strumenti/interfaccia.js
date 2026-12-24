/* Prova dell'interfaccia nel browser: menu, ricerca, tastiera, "Indietro", timer, pannello Aa, laboratori, esiti salvati.
 * node strumenti/interfaccia.js        (serve Playwright, già installato nel contenitore: NODE_PATH=/opt/node22/lib/node_modules)
 * Non sta in tests/ perché run.js gira anche dove il browser non c'è (GitHub Actions del calendario). */
const path = require('path'), { chromium } = require('playwright');
const URLB = 'file://' + path.join(__dirname, '../index.html');
let ok = 0, ko = 0;
const t = (n, c, x) => { c ? ok++ : ko++; if (!c) console.log('FAIL ' + n + (x !== undefined ? '  [' + (typeof x === 'string' ? x : JSON.stringify(x)) + ']' : '')); };
(async () => {
 const b = await chromium.launch();
 const nuova = async (hash, o) => { const c = await b.newContext(Object.assign({ viewport: { width: 1366, height: 768 } }, o)), p = await c.newPage(); p.errori = []; p.on('pageerror', e => p.errori.push(e.message)); p.on('console', m => m.type() === 'error' && p.errori.push(m.text())); await p.goto(URLB + (hash ? '#' + hash : '')); return p; };
 const fuoco = p => p.evaluate(() => { const e = document.activeElement; return e === document.body ? 'BODY' : (e.tagName + (e.className ? '.' + e.className : '') + ' ' + (e.textContent || e.value || '').trim().replace(/\s+/g, ' ').slice(0, 60)); });
 const attesa = p => p.waitForTimeout(120), hash = p => p.evaluate(() => decodeURIComponent(location.hash));
 const vai = async (p, h) => { await p.evaluate(h => { location.hash = h; }, h); await attesa(p); };

 /* testata e menu */
 let p = await nuova('oggi');
 t('testata su una riga (≤ 70 px) a 1366', await p.evaluate(() => document.getElementById('testata').offsetHeight) <= 70);
 t('un conto alla rovescia per ogni materia con una prova futura', await p.evaluate(() => [...document.querySelectorAll('#nav .si-m')].every((a, i) => { const m = SITO.materie[i]; return !m.esame || m.esame < RIPASSO.today() || !!a.querySelector('small'); })));
 for (const w of [1920, 1600, 1366, 1200, 1100, 1000, 920]) {
  await p.setViewportSize({ width: w, height: 768 }); await attesa(p);
  const r = await p.evaluate(() => { const h = document.getElementById('testata'), b = h.firstElementChild; return { h: h.offsetHeight, fuori: b.scrollWidth - b.clientWidth, cl: h.className }; });
  t('testata intera a ' + w, r.h <= 70 && r.fuori <= 1, r);
 }
 await p.setViewportSize({ width: 1000, height: 768 }); await attesa(p); await p.click('#nav .altro summary');
 const menu = await p.evaluate(() => [...document.querySelectorAll('#nav > a, #nav .menu a')].filter(a => a.offsetWidth).map(a => a.getAttribute('href')));
 t('stretta: ogni pagina resta raggiungibile dal menu', ['#oggi', '#rapido', '#laboratori', '#formule', '#punti', '#errori', '#timer', '#dati'].every(h => menu.includes(h)) && (menu.includes('#materie') || menu.includes('#m/chimica')), menu);
 await p.keyboard.press('Escape'); t('Esc chiude "Altro"', !(await p.evaluate(() => !!document.querySelector('#nav .altro[open]'))));
 await p.setViewportSize({ width: 1366, height: 768 }); await attesa(p);

 /* salto al contenuto, titolo e fuoco sulla pagina nuova */
 await p.reload(); await p.keyboard.press('Tab'); t('primo Tab: "Vai al contenuto"', /Vai al contenuto/.test(await fuoco(p)), await fuoco(p));
 await p.keyboard.press('Enter'); t('... porta al titolo senza cambiare pagina', /^H1/.test(await fuoco(p)) && await hash(p) === '#oggi', await fuoco(p) + ' ' + await hash(p));
 await p.focus('#nav a[href="#m/chimica"]'); await p.keyboard.press('Enter'); await attesa(p);
 t('pagina nuova: il fuoco va sul titolo', /^H1.*Chimica/.test(await fuoco(p)), await fuoco(p)); t('titolo della scheda', await p.title() === 'Chimica · Studio', await p.title());
 const pagine = ['oggi', 'materie', 'laboratori', 'laboratori/disegno', 'm/fisica', 'm/fisica/b1', 'm/fisica/b1/tipo', 'm/fisica/b1/vis', 'm/fisica/b1/vis/moto', 'formule', 'formule/fisica/b3', 'cerca/pila', 'rapido', 'punti', 'errori', 'timer', 'dati', 'altro'];
 for (const h of pagine) { await vai(p, h); const x = await p.evaluate(() => [document.querySelectorAll('h1').length, document.title]); t('un solo h1 e un titolo: ' + h, x[0] === 1 && / · Studio$/.test(x[1]), x); }

 /* ricerca: suggerimenti, scelta da tastiera, pagina dei risultati */
 await vai(p, 'oggi'); await p.keyboard.press('/'); t('"/" porta alla ricerca', await p.evaluate(() => document.activeElement.id === 'q'));
 await p.keyboard.type('nernst'); await p.waitForTimeout(400);
 const s = await p.evaluate(() => [document.getElementById('q').getAttribute('aria-expanded'), [...document.querySelectorAll('#q-lista [role=option]')].map(o => o.textContent)]);
 t('suggerimenti con argomento, formula e laboratorio', s[0] === 'true' && /Argomento/.test(s[1].join()) && /Formula/.test(s[1].join()) && /Laboratorio/.test(s[1].join()), s);
 t('scrivendo la pagina non cambia', await hash(p) === '#oggi');
 await p.keyboard.press('ArrowDown'); const at = await p.evaluate(() => { const q = document.getElementById('q'), o = document.getElementById(q.getAttribute('aria-activedescendant')); return o && [o.getAttribute('aria-selected'), o.getAttribute('href')]; });
 await p.keyboard.press('Enter'); await attesa(p); t('freccia e Invio aprono il suggerimento', at && at[0] === 'true' && await hash(p) === at[1], [at, await hash(p)]);
 await p.keyboard.press('/'); await p.keyboard.type('forza'); await p.keyboard.press('Enter'); await attesa(p);
 t('Invio senza scegliere: pagina dei risultati', await hash(p) === '#cerca/forza' && /risultati/.test(await fuoco(p)), await fuoco(p));
 await p.click('.si-filtri button:has-text("Formule")'); const nf = await p.evaluate(() => [document.querySelectorAll('.si-ris').length, document.querySelectorAll('#main .card').length, document.querySelector('.si-filtri .on').textContent]);
 t('filtro per tipo', nf[0] > 5 && nf[1] === 1 && /Formule/.test(nf[2]), nf);
 await vai(p, 'cerca/Q2.15'); await p.click('.si-ris a:has-text("vai all\'argomento")'); await attesa(p);
 const q215 = await p.evaluate(() => { const d = document.querySelector('details[data-k="chimica/b2-Q2.15"]') || [...document.querySelectorAll('details.voce[open]')].pop(); return d && [d.open, /Q2\.15/.test(d.textContent), Math.round(d.getBoundingClientRect().top)]; });
 t('dal codice alla domanda aperta nel suo argomento, sotto la testata', q215 && q215[0] && q215[1] && q215[2] >= 60 && q215[2] < 200, q215);

 /* quiz con la tastiera: risposta, esito, valutazione, riprova */
 await vai(p, 'm/chimica/b2/tipo');
 await p.evaluate(() => { document.querySelectorAll('#main > .card > details').forEach(d => { d.open = true; }); const v = [...document.querySelectorAll('details.voce')].find(d => d.querySelector('.opts button')); v.open = true; v.querySelector('summary').focus(); });
 const k = await p.evaluate(() => document.activeElement.closest('details').dataset.k);
 await p.keyboard.press('b'); await attesa(p); t('tasto B risponde e il fuoco va sull\'esito', /^DIV\.fb/.test(await fuoco(p)), await fuoco(p));
 t('esito salvato', await p.evaluate(k => !!JSON.parse(localStorage.getItem('sito_uni_v1')).items[k], k));
 t('le opzioni dicono a parole qual è giusta', await p.evaluate(k => /giusta/.test(document.querySelector('details[data-k="' + k + '"] .opt.good').textContent), k));
 await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await attesa(p); t('"Riprova": si riparte dalle risposte', /^BUTTON\.opt/.test(await fuoco(p)), await fuoco(p));
 await p.keyboard.press('s'); await attesa(p); t('tasto S segna "Sicura" (o fa avanzare il ripasso)', await p.evaluate(k => /^ok/.test(JSON.parse(localStorage.getItem('sito_uni_v1')).items[k].log.pop()[1]), k));
 await p.focus('details[data-k="' + k + '"] .val .b.rv'); await p.keyboard.press('Enter'); await attesa(p); t('dopo un clic il fuoco resta sul pulsante', /Da rivedere/.test(await fuoco(p)), await fuoco(p));

 /* ripasso rapido tutto da tastiera */
 await vai(p, 'rapido'); await p.focus('.go'); await p.keyboard.press('Enter'); await attesa(p); t('ripasso: il fuoco è sulla domanda', /^DIV\.rq/.test(await fuoco(p)), await fuoco(p));
 await p.keyboard.press('a'); await p.waitForTimeout(200); t('ripasso: dopo la risposta il fuoco è su Avanti', /Avanti/.test(await fuoco(p)), await fuoco(p));
 t('ripasso: l\'esito viene annunciato', /Corretta|Sbagliata/.test(await p.textContent('#annuncio')), await p.textContent('#annuncio'));
 await p.keyboard.press('Enter'); await attesa(p); t('ripasso: Invio passa alla domanda 2', /2 \/ 10/.test(await p.textContent('.raptop')));

 /* Indietro ritrova posizione e riquadri aperti */
 await vai(p, 'm/fisica/b2'); await p.evaluate(() => { const D = document.querySelectorAll('details.arg'); D[3].open = true; D[3].scrollIntoView(); }); await attesa(p);
 const y = await p.evaluate(() => Math.round(scrollY)); await vai(p, 'timer'); t('pagina nuova dall\'alto', await p.evaluate(() => scrollY) === 0); await p.goBack(); await attesa(p);
 const y2 = await p.evaluate(() => [Math.round(scrollY), document.querySelectorAll('details.arg')[3].open]); t('Indietro: stessa posizione, stesso argomento aperto', y > 200 && Math.abs(y2[0] - y) < 3 && y2[1], [y, y2]);
 await p.reload(); await attesa(p); const y3 = await p.evaluate(() => [Math.round(scrollY), document.querySelectorAll('details.arg')[3].open]); t('ricaricando la pagina si resta lì', Math.abs(y3[0] - y) < 3 && y3[1], y3);
 await vai(p, 'oggi'); t('"Continua" porta all\'ultimo argomento aperto', await p.evaluate(() => [...document.querySelectorAll('.si-mat')].some(m => /Fisica/.test(m.textContent) && /m\/fisica\/b2\/disp\//.test(m.querySelector('.si-cont').getAttribute('href')))));

 /* laboratori: indirizzo diretto, precedente/successivo, menu interno, dati, esito che torna da rivedere */
 await vai(p, 'm/fisica/b1/vis/moto'); t('laboratorio: solo quello, con titolo', await p.evaluate(() => document.querySelectorAll('[id^=atlas]').length === 1 && document.querySelector('[id^=atlas]').children.length > 0));
 t('laboratorio in vista sotto la testata', await p.evaluate(() => { const y = document.querySelector('[id^=atlas]').getBoundingClientRect().top; return y > 60 && y < 220; }));
 await p.click('.si-pp a[rel=next]'); await attesa(p); t('laboratorio successivo', await hash(p) === '#m/fisica/b1/vis/vettori', await hash(p));
 await p.selectOption('#si-scelta', 'eulero'); await attesa(p); t('menu dei laboratori del blocco', await hash(p) === '#m/fisica/b1/vis/eulero', await hash(p));
 await vai(p, 'm/chimica/b3/vis/nox'); const altro = await p.evaluate(() => { const T = SITO.byMateria.chimica.blocchi[2].atlante, L = [].concat(T).map(n => window[n].tools).flat().filter(x => !x.nascosto && x.id !== 'nox'), b = [...document.querySelectorAll('[id^=atlas] button')].find(b => L.some(x => x.title === b.textContent.trim())); if (!b) return null; b.click(); return [b.textContent.trim(), document.querySelector('h1').textContent, location.hash]; });
 t('menu interno di un laboratorio: titolo e indirizzo lo seguono', !altro || (altro[0] === altro[1] && altro[2] !== '#m/chimica/b3/vis/nox'), altro);
 t('dati passati al laboratorio', await p.evaluate(async () => { let o = null; const N = SITO.byMateria.fisica.blocchi[0].atlante, A = window[[].concat(N)[0]], m = A.mount; A.mount = (e, x) => { o = x; return m(e, x); }; App.openAtlas('fisica', 'b1', 'moto', 'P6.24 a/b'); await new Promise(r => setTimeout(r, 150)); A.mount = m; return o && o.dati; }) === 'P6.24 a/b');
 await vai(p, 'laboratori'); await p.fill('#si-labq', 'pila'); await attesa(p); t('pagina Laboratori: filtro per parola', await p.evaluate(() => { const L = [...document.querySelectorAll('#si-labs .lab-b')].map(a => a.textContent); return L.length >= 3 && L.length < 30 && /pila/i.test(L[0]); }));
 const nl = await p.evaluate(() => { App.labFiltro(''); return [document.querySelectorAll('#si-labs .lab-b').length, SITO.materie.reduce((n, m) => n + m.blocchi.reduce((k, b) => k + [].concat(b.atlante || []).map(x => window[x]).filter(Boolean).reduce((a, A) => a + A.tools.filter(x => !x.nascosto).length, 0), 0), 0)]; }); t('pagina Laboratori: ci sono tutti', nl[0] === nl[1] && nl[0] > 200, nl);

 /* disegni usati solo con i tasti (js/core/disegni.js) */
 const mira = () => p.evaluate(() => { const m = document.querySelector('.si-mira'); return m && !m.hidden ? m.getAttribute('data-dove') : null; }), tasti = async L => { for (const x of L.split(' ')) await p.keyboard.press(x); await attesa(p); };
 const entra = async s => { await p.keyboard.press('Tab'); await p.focus(s); await attesa(p); }, voce = async () => { await p.waitForTimeout(400); return p.textContent('#annuncio'); };
 await vai(p, 'm/disegno/b5/vis/tavolo'); await entra('[id^=atlas] .carta[role=application]'); t('tavolo: con Tab compare la mira con le coordinate', /^[xyz] /.test(await mira() || ''), await mira());
 const linee = () => p.evaluate(() => document.querySelectorAll('[id^=atlas] .carta[role=application] svg line, [id^=atlas] .carta[role=application] svg path').length), n0 = await linee(); await tasti('Enter ArrowUp ArrowUp ArrowUp ArrowUp Enter Escape ArrowUp'); t('... Invio, frecce, Invio disegnano una linea', await linee() > n0, [n0, await linee()]);
 t('... e la posizione si sente', /z 25/.test(await voce()), await voce()); await tasti('Shift+ArrowUp'); t('... Maiusc = passo grande', /z 45|z 5/.test(await mira()), await mira());
 await p.mouse.move(300, 400); await p.mouse.move(320, 420); await attesa(p); t('... col mouse la mira sparisce', await mira() === null, await mira());
 await vai(p, 'm/disegno/b1/vis/diedro'); await entra('[id^=atlas] .carta[role=application]'); await tasti('p'); const d0 = await mira(); await tasti('ArrowRight Enter'); t('diedro: P prende un punto, le frecce lo spostano, Invio lo lascia', d0 && await mira() !== d0 && await p.evaluate(() => !document.querySelector('.si-mira.preso')), [d0, await mira()]);
 await vai(p, 'm/disegno/b5/vis/linee'); await entra('[id^=atlas] [data-premi]'); const l0 = await fuoco(p).then(() => p.evaluate(() => document.activeElement.getAttribute('data-premi'))); await tasti('p Enter'); const l1 = await p.evaluate(() => document.activeElement.getAttribute('data-premi'));
 t('pezzi di un disegno: P passa al successivo, Invio lo preme e il fuoco resta lì', /da scegliere/.test(l0) && l1 && !/da scegliere/.test(l1) && l1.split(':')[0] !== l0.split(':')[0], [l0, l1]);
 t('... tutti raggiungibili con P', await p.evaluate(async () => { const V = new Set(), n = document.querySelectorAll('[id^=atlas] [data-premi]').length; for (let i = 0; i < n; i++) { document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'p', bubbles: true, cancelable: true })); V.add([...document.querySelectorAll('[id^=atlas] [data-premi]')].indexOf(document.activeElement)); } return V.size === n && !V.has(-1); }));
 await vai(p, 'm/analisi/b6/vis/taylor'); await entra('[id^=atlas] canvas'); await tasti('ArrowRight'); const g2 = await voce(); await tasti('0'); const g3 = await voce(); t('grafico: le frecce lo spostano, 0 lo rimette a posto', /^x da/.test(g2) && /^x da/.test(g3) && g2 !== g3, [g2, g3]);
 const scorre = () => p.evaluate(() => { const c = document.querySelector('[id^=atlas] canvas'), e = new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true }); c.dispatchEvent(e); return !e.defaultPrevented; }); const su = await scorre(); await p.evaluate(() => document.activeElement.blur()); t('grafico: la rotella ingrandisce solo dopo un clic, altrimenti scorre la pagina', !su && await scorre());
 const quadro = () => p.evaluate(() => { const c = document.querySelector('[id^=atlas] canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 97) n = (n * 31 + d[i]) | 0; return n; }); await p.evaluate(() => document.querySelector('[id^=atlas] canvas').scrollIntoView({ block: 'center' })); const q0 = await quadro(), cb = await p.locator('[id^=atlas] canvas').first().boundingBox(); await p.mouse.dblclick(cb.x + cb.width * 0.8, cb.y + cb.height * 0.3); await attesa(p); t('grafico: doppio clic porta lì la vista, senza trascinare', await quadro() !== q0);

 /* stampa: foglio delle formule di un blocco, e pagina normale su carta bianca */
 await vai(p, 'formule/chimica/b6'); const [fo] = await Promise.all([p.context().waitForEvent('page'), p.click('.fx-st button')]); await fo.waitForSelector('section'); t('formule: il foglio da stampare ha tutte le formule del blocco e nessun comando in mezzo', await fo.evaluate(() => document.querySelectorAll('section .fx-f').length) === await p.evaluate(() => FORMULARI.chimica.formule.filter(f => f.b === 6).length) && await fo.evaluate(() => !document.querySelector('.col button,.col input')), await fo.title());
 await fo.uncheck('.barra input'); t('... "quando valgono" si può togliere', !await fo.isVisible('section .q')); await fo.close();
 await vai(p, 'm/chimica/b6/disp'); await p.emulateMedia({ media: 'print' }); t('stampa di una pagina: carta bianca, testo nero, niente menu', (await p.evaluate(() => [getComputedStyle(document.body).backgroundColor, getComputedStyle(document.querySelector('main .lab')).color, getComputedStyle(document.getElementById('testata')).display, getComputedStyle(document.querySelector('main .apri')).display])).join('|') === 'rgb(255, 255, 255)|rgb(0, 0, 0)|none|none'); await p.emulateMedia({ media: null });

 /* timer: sempre in vista, avvisa su ogni pagina, giusto anche dopo una sospensione */
 await vai(p, 'timer'); await p.click('#main button:has-text("5 min")'); await vai(p, 'm/algebra'); t('timer nella testata sulle altre pagine', await p.isVisible('#si-timer') && /0[45]:\d\d/.test(await p.textContent('#si-timer')), await p.textContent('#si-timer'));
 await p.evaluate(() => { const d = Date.now; Date.now = () => d() + 6 * 60000; }); await p.waitForTimeout(700); t('tempo scaduto: avviso anche fuori dalla pagina Timer', /Tempo scaduto/.test(await p.textContent('#si-avviso')) && !(await p.isVisible('#si-timer')));
 await p.click('#si-avviso button'); t('l\'avviso si chiude', !(await p.textContent('#si-avviso')));

 /* pannello Aa */
 p = await nuova('m/chimica/b2'); const f0 = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.mu')).fontSize));
 await p.click('#si-aa'); await p.click('[data-v="1"]'); await p.click('[data-v="1"]'); const f1 = await p.evaluate(() => [parseFloat(getComputedStyle(document.querySelector('.mu')).fontSize), document.querySelector('#si-aspetto output').textContent]);
 t('testo più grande', f1[1] === '125%' && Math.abs(f1[0] / f0 - 1.25) < .02, [f0, f1]);
 t('la testata resta intera col testo ingrandito', await p.evaluate(() => { const b = document.querySelector('.si-barra'); return b.scrollWidth <= b.clientWidth + 1; }));
 await vai(p, 'm/fisica/b1/vis/moto'); const g1 = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('[id^=atlas] .nt, [id^=atlas] label, [id^=atlas] h3')).fontSize)); await p.evaluate(() => ASPETTO.azzera()); const g0 = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('[id^=atlas] .nt, [id^=atlas] label, [id^=atlas] h3')).fontSize));
 t('anche dentro i laboratori', Math.abs(g1 / g0 - 1.25) < .03, [g0, g1]);
 await p.evaluate(() => { ASPETTO.set('contrasto', true); }); t('contrasto più alto', await p.evaluate(() => getComputedStyle(document.body).backgroundColor) === 'rgb(0, 0, 0)'); await p.reload(); t('le scelte restano salvate', await p.evaluate(() => document.documentElement.hasAttribute('data-contrasto')));
 await p.evaluate(() => { ASPETTO.azzera(); ASPETTO.set('tasti', false); }); await vai(p, 'oggi'); await p.keyboard.press('/'); t('tasti rapidi spenti: "/" non fa niente', !(await p.evaluate(() => document.activeElement.id === 'q'))); await p.evaluate(() => ASPETTO.azzera());
 await p.keyboard.press('?'); t('"?" apre l\'elenco dei tasti', await p.isVisible('#si-aiuto')); await p.keyboard.press('Escape'); t('Esc lo chiude', !(await p.isVisible('#si-aiuto')));

 /* pagina Oggi: in breve o con i piani completi */
 t('Oggi: una riga per ogni materia', await p.evaluate(() => document.querySelectorAll('.si-mat').length === SITO.materie.length)); await p.click('button:has-text("Mostra i piani completi")'); await attesa(p);
 t('Oggi: piani completi come prima', await p.evaluate(() => !document.querySelector('.si-mat') && document.querySelectorAll('#main .piano').length === SITO.materie.filter(m => m.esame).length)); await p.click('button:has-text("Mostra le materie in breve")'); await attesa(p); t('... e si torna indietro', await p.evaluate(() => !!document.querySelector('.si-mat')));
 t('nessun errore nella console (PC)', !p.errori.length, p.errori);

 /* due schede aperte insieme; scheda rimasta aperta da ieri */
 const c2 = await b.newContext({ viewport: { width: 1366, height: 768 } }), u = await c2.newPage(), d = await c2.newPage(); await u.goto(URLB + '#m/chimica/b2'); await d.goto(URLB + '#m/fisica/b1/vis/moto');
 const segna = (q, i) => q.evaluate(i => { const m = SITO.materie[i], k = SITO.key(m.id, SITO.vociBlocco(m.blocchi[0])[0].id); App.mark(k, 'ok'); return k; }, i);
 const k1 = await segna(d, 0); await u.waitForTimeout(250); const k2 = await segna(u, 1); await d.waitForTimeout(250); const k3 = await segna(d, 2);
 t('due schede: restano i progressi di tutte e due', await u.evaluate(K => { const I = JSON.parse(localStorage.getItem('sito_uni_v1')).items; return K.every(k => I[k] && I[k].s === 'ok'); }, [k1, k2, k3]), [k1, k2, k3]);
 await d.evaluate(() => { const e = document.querySelector('[id^=atlas] input[type=range]'); e.value = e.max; e.dispatchEvent(new Event('input', { bubbles: true })); e.siProva = 1; }); await segna(u, 3); await d.waitForTimeout(250);
 t('... e il laboratorio aperto nell\'altra scheda non si azzera', await d.evaluate(() => { const e = document.querySelector('[id^=atlas] input[type=range]'); return e.value === e.max; }));
 const mancano = q => q.evaluate(() => +/(\d+) giorni/.exec(document.getElementById('nav').textContent)[1]), domani = q => q.evaluate(() => { const o = RIPASSO.today(), x = new Date(o + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + 1); RIPASSO.today = () => x.toISOString().slice(0, 10); document.dispatchEvent(new Event('visibilitychange')); });
 const m0 = await mancano(u); await domani(u); await domani(d); t('scheda rimasta aperta da ieri: i giorni che mancano si aggiornano', await mancano(u) === m0 - 1 && await mancano(d) === m0 - 1, [m0, await mancano(u), await mancano(d)]); await c2.close();

 /* telefono */
 p = await nuova('oggi', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
 const bn = await p.evaluate(() => [...document.querySelectorAll('#bnav a')].map(a => [a.textContent, a.offsetHeight >= 44, a.scrollWidth <= a.clientWidth + 1])); t('telefono: cinque voci in basso, intere e grandi', bn.length === 5 && bn.every(x => x[1] && x[2]), bn);
 await p.tap('#bnav a[href="#materie"]'); await attesa(p); t('telefono: pagina Materie', await p.evaluate(() => document.querySelectorAll('.si-materie .card').length === SITO.materie.length));
 t('telefono: un conto alla rovescia per prova', await p.evaluate(() => document.querySelectorAll('#cd a').length === SITO.materie.filter(m => m.esame && m.esame >= RIPASSO.today()).length));
 await p.tap('#q'); await p.keyboard.type('attrito'); await p.waitForTimeout(400); t('telefono: suggerimenti dentro lo schermo', await p.evaluate(() => { const r = document.getElementById('q-lista').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.height > 200; })); await p.tap('#q-lista a'); await attesa(p); t('telefono: si apre il suggerimento', !/oggi|materie/.test(await hash(p)), await hash(p));
 t('nessun errore nella console (telefono)', !p.errori.length, p.errori);
 await b.close(); console.log(ok + ' PASS, ' + ko + ' FAIL'); process.exit(ko ? 1 : 0);
})();
