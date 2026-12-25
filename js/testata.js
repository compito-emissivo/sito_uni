/* Comportamento della testata: resta su una riga sola, suggerisce mentre si cerca, pannello "Aa" con l'aspetto del sito.
 * Le pagine e i menu li scrive app.js (App.suggerimenti, App.aiuto); le scelte di aspetto stanno in core/aspetto.js. */
(function (g) {
'use strict';
var D = g.document; if (!D) return;
var el = function (id) { return D.getElementById(id); }, TT = {};
var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

/* ---------- una riga sola ----------
 * Se il menu non ci sta (finestra stretta, testo ingrandito) si toglie un pezzo alla volta: nome del sito e simboli delle pagine (si-1),
 * simboli delle materie e spazio della ricerca (si-2), Ripasso, Laboratori e Formule dentro "Altro" (si-3), le materie dentro "Materie" (si-4). --testata = altezza da
 * lasciare libera quando si scorre a un punto della pagina. */
TT.adatta = function () {
 var h = el('testata'), b = h.firstElementChild, k = 0, c = [];
 h.className = '';
 while (k < 4 && b.scrollWidth > b.clientWidth + 1) { c.push('si-' + (++k)); h.className = c.join(' '); }
 var S = D.documentElement.style; S.setProperty('--testata', g.getComputedStyle(h).position === 'sticky' ? h.offsetHeight + 'px' : '0px');
 S.setProperty('--piede', el('bnav').offsetHeight + 'px'); S.setProperty('--striscia', striscia() + 'px');
};
/* telefono: in basso stanno fermi il menu (--piede) e, quando va un timer o una prova, la striscia con il tempo (--striscia) */
function striscia() { return Math.max.apply(null, ['si-timer', 'si-prova'].map(function (i) { var e = el(i); return !e.hidden && g.getComputedStyle(e).position === 'fixed' ? e.offsetHeight : 0; })); }
TT.sotto = function () { return el('bnav').offsetHeight + striscia(); };
g.addEventListener('resize', TT.adatta);
g.addEventListener('load', TT.adatta);
if (g.ResizeObserver) { var misura = new g.ResizeObserver(TT.adatta); misura.observe(el('nav')); misura.observe(el('si-aa')); }      // scritte più larghe per i caratteri o la spaziatura scelti nel browser

/* ---------- suggerimenti: la pagina cambia solo quando si sceglie ---------- */
var q = el('q'), lista = el('q-lista'), scelto = -1, attesa = 0;
function opzioni() { return lista.querySelectorAll('a[role=option]'); }
function chiudi() { clearTimeout(attesa); lista.hidden = true; lista.innerHTML = ''; scelto = -1; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); }
function segna(i) {
 var L = opzioni(); if (!L.length) return;
 scelto = (i + L.length) % L.length;
 L.forEach(function (o, k) { o.setAttribute('aria-selected', k === scelto); });
 q.setAttribute('aria-activedescendant', L[scelto].id); L[scelto].scrollIntoView({ block: 'nearest' });
}
function mostra() {
 var t = q.value.trim(); if (t.length < 2 || D.activeElement !== q) return chiudi();
 var x = g.App.suggerimenti(t), n = 0;
 var riga = function (h, ico, titolo, sotto) { return '<a role="option" aria-selected="false" tabindex="-1" id="q-o' + (n++) + '" href="#' + esc(h) + '"><span aria-hidden="true">' + ico + '</span><span><b>' + esc(titolo) + '</b><small>' + esc(sotto) + '</small></span></a>'; };
 scelto = -1; q.removeAttribute('aria-activedescendant');
 lista.innerHTML = x.righe.map(function (r) { return riga(r.h, r.ico, r.titolo, r.sotto); }).join('') +
  (x.n ? riga('cerca/' + encodeURIComponent(t), '🔎', 'Tutti i ' + x.n + ' risultati', 'per «' + (x.corretta ? x.corretta + '» (hai scritto «' + t + '»)' : t + '»')) : '<div class="si-nulla" role="option" aria-disabled="true" aria-selected="false">Nessun risultato per «' + esc(t) + '»</div>');
 lista.hidden = false; q.setAttribute('aria-expanded', 'true');
 clearTimeout(TT.voce); TT.voce = setTimeout(function () { g.ACCESSO.annuncia(x.n ? x.righe.length + ' suggerimenti, frecce per sceglierne uno' : 'Nessun risultato'); }, 700);
}
q.addEventListener('input', function () { clearTimeout(attesa); attesa = setTimeout(mostra, 90); });
q.addEventListener('focus', function () { if (q.value.trim().length > 1 && !/^#cerca/.test(g.location.hash)) mostra(); });
q.addEventListener('blur', function () { clearTimeout(TT.voce); chiudi(); });
q.addEventListener('keydown', function (e) {
 var aperta = !lista.hidden;
 if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!aperta) mostra(); segna(e.key === 'ArrowDown' ? scelto + 1 : scelto < 0 ? -1 : scelto - 1); }
 else if (e.key === 'Enter') { if (aperta && scelto >= 0) { e.preventDefault(); opzioni()[scelto].click(); } else chiudi(); }
 else if (e.key === 'Escape') { if (aperta) { e.preventDefault(); chiudi(); } else q.value = ''; }
});
lista.addEventListener('mousedown', function (e) { e.preventDefault(); });      // il campo resta attivo finché non si sceglie
lista.addEventListener('click', function (e) { if (e.target.closest('a')) { q.blur(); chiudi(); } });

/* ---------- pannello Aa ---------- */
var aa = el('si-aa'), pan = el('si-aspetto');
var SCELTE = [['righe', 'Righe più distanti'], ['contrasto', 'Contrasto più alto'], ['fermo', 'Niente animazioni'], ['tasti', 'Tasti rapidi (A–E, S, R, /, ?)'], ['piani', 'Piani completi nella pagina Oggi']];
function scriviPannello() {
 var o = g.ASPETTO.get(), T = g.ASPETTO.TESTO;
 pan.innerHTML = '<div class="si-riga"><span>Grandezza del testo</span><span class="si-mis"><button type="button" class="b" data-v="-1" aria-label="A−, testo più piccolo"' + (o.testo === T[0] ? ' disabled' : '') + '>A−</button><output aria-live="polite">' + o.testo + '%</output><button type="button" class="b" data-v="1" aria-label="A+, testo più grande"' + (o.testo === T[T.length - 1] ? ' disabled' : '') + '>A+</button></span></div>' +
  SCELTE.map(function (x) { return '<label class="si-riga"><input type="checkbox" data-s="' + x[0] + '"' + (o[x[0]] ? ' checked' : '') + '> ' + x[1] + '</label>'; }).join('') +
  '<div class="si-riga"><button type="button" class="b" data-a="aiuto">Elenco dei tasti</button><button type="button" class="b" data-a="azzera">Valori di partenza</button></div>';
}
function apri(si) { pan.hidden = !si; aa.setAttribute('aria-expanded', si); if (si) { scriviPannello(); pan.querySelector('button:not([disabled])').focus(); } }
aa.addEventListener('click', function () { apri(pan.hidden); });
pan.addEventListener('click', function (e) {
 var b = e.target.closest('button'); if (!b) return;
 if (b.dataset.v) {
  g.ASPETTO.set('testo', g.ASPETTO.scala(g.ASPETTO.get('testo'), +b.dataset.v)); scriviPannello();
  (pan.querySelector('[data-v="' + b.dataset.v + '"]:not([disabled])') || pan.querySelector('[data-v]:not([disabled])')).focus();
 } else if (b.dataset.a === 'aiuto') { apri(false); aa.focus(); g.App.aiuto(); }
 else { var piani = g.ASPETTO.get('piani'); g.ASPETTO.azzera(); scriviPannello(); pan.querySelector('[data-a=azzera]').focus(); if (piani) g.App.ridisegna(); }
});
pan.addEventListener('change', function (e) { var k = e.target.dataset.s; if (!k) return; g.ASPETTO.set(k, e.target.checked); if (k === 'piani') g.App.ridisegna(); });
D.addEventListener('pointerdown', function (e) { if (!pan.hidden && !e.target.closest('#si-aspetto,#si-aa')) apri(false); });
D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pan.hidden) { apri(false); aa.focus(); } });
pan.addEventListener('focusout', function (e) { if (e.relatedTarget && !pan.contains(e.relatedTarget) && e.relatedTarget !== aa) apri(false); });
g.TESTATA = TT;
})(typeof window !== 'undefined' ? window : globalThis);
