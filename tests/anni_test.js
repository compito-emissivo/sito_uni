/* Anni di corso (ANNI, js/core/registro.js): quali materie si vedono, e i progressi salvati prima della divisione restano gli stessi. */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..'), ok = 0, ko = 0;
function t(n, c, x) { if (c) ok++; else { ko++; console.log('FAIL ' + n + (x !== undefined ? ' [' + JSON.stringify(x) + ']' : '')); } }
require('../js/core/registro.js'); var A = globalThis.ANNI, RIP = require('../js/core/ripasso.js');
RIP = RIP && RIP.pulisci ? RIP : globalThis.RIPASSO;
var m = function (id, anno, n, esame) { return { id: id, anno: anno, blocchi: new Array(n || 0).fill({}), esame: esame }; };
var nomi = function (L) { return L.map(function (x) { return x.id; }).join(' '); };
var solo1 = [m('a', 1, 2, '2027-01-13'), m('b', 1, 1)], due = solo1.concat([m('c', 2, 3), m('d', 2, 1, '2028-01-10')]);

t('una materia senza anno è del primo', A.di({}) === 1);
t('scelta letta da fuori', A.pulisci('2') === 2 && A.pulisci('tutte') === 'tutte' && A.pulisci(null) === 1 && A.pulisci('<x>') === 1 && A.pulisci('4') === 1);
t('anni presenti: solo quelli con dei blocchi', A.presenti(solo1).join() === '1' && A.presenti(due).join() === '1,2' && A.presenti(due.concat([m('e', 3, 0)])).join() === '1,2');
t('un anno vuoto non si può scegliere', A.valida(due, 3) === 1 && A.valida(solo1, 2) === 1 && A.valida(due, 2) === 2);
t('filtro', nomi(A.filtra(due, 1)) === 'a b' && nomi(A.filtra(due, 2)) === 'c d' && nomi(A.filtra(due, 'tutte')) === 'a b c d');
t('Oggi con il primo anno: niente secondo anno senza data', nomi(A.attive(due, 1, '2028-02-01')) === 'a b');
t('Oggi: una prova futura resta in vista da qualunque anno', nomi(A.attive(due, 2, '2027-01-01')) === 'a c d' && nomi(A.attive(due, 2, '2027-01-14')) === 'c d');

/* materie vere */
var html = fs.readFileSync(path.join(R, 'index.html'), 'utf8'), c = { console: console }; c.window = c; c.globalThis = c; vm.createContext(c);
var carica = function (re) { html.replace(/<script src="([^"]+)"/g, function (_, f) { if (re.test(f)) vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), c, { filename: f }); return _; }); };
carica(/^js\/core\/registro\.js|^materie\/[^/]+\/materia\.js|\/dati(_\d)?\.js$/);
var M = c.SITO.materie, PRIMO = ['chimica', 'fisica', 'analisi', 'analisi2', 'algebra', 'algebra2', 'disegno', 'materiali'];
t('ogni materia dice il suo anno', M.every(function (x) { return [1, 2, 3].indexOf(x.anno) >= 0; }));
t('le otto di partenza sono del primo anno', PRIMO.every(function (id) { return c.SITO.byMateria[id] && c.SITO.byMateria[id].anno === 1; }));
t('con la scelta di partenza si vedono solo quelle', A.filtra(M, 1).map(function (x) { return x.id; }).sort().join() === PRIMO.slice().sort().join());

/* progressi salvati prima della divisione (prima voce di ogni blocco, esiti misti, errori): si leggono e non cambiano di una virgola */
var S = RIP.nuovo(), chiavi = [];
PRIMO.forEach(function (id) { c.SITO.byMateria[id].blocchi.forEach(function (b, i) { c.SITO.vociBlocco(b).slice(0, 3).forEach(function (v, j) { var k = id + '/' + v.id; chiavi.push(k); RIP.mark(S, k, (i + j) % 2 ? 'rv' : 'ok', '2026-12-2' + (j + 1)); }); }); });
S.errors = [{ d: '2026-12-22', ref: 'Q1.1', tag: 'segni', note: '', materia: 'chimica' }];
var salvato = JSON.stringify(S), letto = RIP.pulisci(JSON.parse(salvato));
t('progressi: ogni voce si ritrova uguale', chiavi.length > 150 && chiavi.every(function (k) { return JSON.stringify(letto.items[k]) === JSON.stringify(S.items[k]) && letto.items[k]; }), chiavi.length);
t('progressi: anche gli errori', JSON.stringify(letto.errors) === JSON.stringify(S.errors));
var vere = {}; M.forEach(function (x) { x.blocchi.forEach(function (b) { c.SITO.vociBlocco(b).forEach(function (v) { vere[x.id + '/' + v.id] = 1; }); }); });
t('nessuna voce salvata ha perso la sua domanda', chiavi.every(function (k) { return vere[k]; }));
/* la scelta dell'anno sta in una chiave sua */
var CASS = { sito_uni_v1: salvato }; globalThis.localStorage = { getItem: function (k) { return k in CASS ? CASS[k] : null; }, setItem: function (k, v) { CASS[k] = String(v); } }; globalThis.SITO = { materie: due };
A.scegli('2'); t('scegliere un anno non tocca i progressi', CASS.sito_uni_v1 === salvato && CASS.sito_uni_anno === '2' && A.scelta() === 2 && nomi(A.materie()) === 'c d');
t('pulsanti: solo gli anni che ci sono, più tutte', (A.pulsanti().match(/<button/g) || []).length === 3 && /aria-pressed="true"[^>]*>2° anno/.test(A.pulsanti())); globalThis.SITO = { materie: solo1 };
t('con un anno solo la scelta non compare', A.pulsanti() === '' && A.nome() === '');
console.log(ok + ' ok, ' + ko + ' falliti'); process.exitCode = ko ? 1 : 0;
