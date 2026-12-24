/* Test della base dei laboratori di algebra (materie/algebra/core/banco.js, parte senza pagina) e delle radici di esatto.js: scritte rilette come le
 * leggerebbe una persona, correzione delle risposte libere con forme equivalenti e con errori tipici. */
globalThis.Lab = globalThis.Lab || {}; var C = require('../materie/algebra/core/esatto.js'); globalThis.AlgCore = C; var B = require('../materie/algebra/core/banco.js'), CS = require('./conti_scritti.js');
var ok = 0, ko = 0; function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function q(a, b) { return C.q(a, b); } function caso(m) { return Math.floor(Math.random() * (2 * m + 1)) - m; } function qc() { return q(caso(9), 1 + Math.floor(Math.random() * (Math.random() < 0.5 ? 1 : 6))); }
/* valore di una combinazione scritta, con i nomi sostituiti da numeri */
function leggi(s, N) { s = s.replace(/−/g, '-'); Object.keys(N).forEach(function (k) { s = s.replace(new RegExp(k, 'g'), '*(' + N[k] + ')'); }); s = s.replace(/(^|[(\s+\-])\s*\*/g, '$1 1*'); return Function('return ' + s)(); }

t('numeri e vettori', B.fq(q(-3, 4)) === '−3/4' && B.fv([q(1), q(-1, 2)]) === '(1, −1/2)' && B.par(q(-2)) === '(−2)' && B.par(q(1, 2)) === '(1/2)' && B.par(q(5)) === '5');
t('frazione in colonna riletta', CS.valore(CS.testo(B.fraz(q(-7, 3)))) === -7 / 3 && /aria-label="−7\/3"/.test(B.fraz(q(-7, 3))) && B.fraz(q(4)) === '4');
t('combinazioni: segni, 1, −1, 0', B.comb([[1, 'u'], [-1, 'v']]) === 'u − v' && B.comb([[-1, 'u'], [q(3, 2), 'v']]) === '−u + (3/2)v' && B.comb([[0, 'u'], [0, 'v']]) === '0' && B.lin(q(0), q(-1), 't') === '−t' && B.lin(q(2), q(0), 't') === '2' && B.lin(q(-1, 2), q(3), 'λ') === '−1/2 + 3λ');
(function () {
 var male = 0, i; for (i = 0; i < 3000; i++) { var a = qc(), b = qc(), c = qc(), N = { u: 1.7, v: -0.9, w: 3.1 }, s = B.comb([[a, 'u'], [b, 'v'], [c, 'w']]), y = C.toNum(a) * N.u + C.toNum(b) * N.v + C.toNum(c) * N.w; if (Math.abs(leggi(s, N) - y) > 1e-9) male++; s = B.lin(a, b, 't'); if (Math.abs(leggi(s, { t: 2.3 }) - C.toNum(a) - 2.3 * C.toNum(b)) > 1e-9) male++; }
 t('combinazioni a caso rilette: stesso valore', male === 0, male);
 male = 0; for (i = 0; i < 1500; i++) { var u = [qc(), qc(), qc()], v = [qc(), qc(), qc()], e = CS.valore(B.esteso(u, v).replace(/−/g, '-')); if (Math.abs(e - C.toNum(C.dot(u, v))) > 1e-9) male++; if (C.isNull(u)) continue; var p = C.parsePiano(B.equazione(u, v[0])); if (!p || !C.veq(p.n, u) || !C.eq(p.d, v[0])) male++; }
 t('prodotto scalare per esteso ed equazioni a caso rilette', male === 0, male);
})();
t('matrici: barra e celle', (B.mat([[q(1), q(2)], [q(3), q(4)]], { barra: 1 }).match(/<td class="br /g) || []).length === 2 && (B.mat([[q(1), 'k']]).match(/<td/g) || []).length === 2);

/* radici */
(function () {
 var male = 0, i; for (i = 0; i < 2000; i++) { var r = q(Math.floor(Math.random() * 4000), 1 + Math.floor(Math.random() * 90)), s = C.strSqrt(r), v = CS.valore(s); if (Math.abs(v - Math.sqrt(C.toNum(r))) > 1e-9 * (1 + v)) male++; var k = C.sqrtQ(r).k, p; for (p = 2; p * p <= Number(k); p++) if (Number(k) % (p * p) === 0) { male++; break; } }
 t('radici: valore giusto e niente quadrati dentro', male === 0, male);
 var g = BigInt('1000003'), G = { n: g * g * BigInt(12), d: BigInt(1) }, a = Date.now(), z = C.sqrtQ(G); t('quadrato di un primo grande riconosciuto', z.k === BigInt(3) && z.c.n === g * BigInt(2), C.strSqrt(G)); C.strSqrt({ n: BigInt('1867563045734319651000000007'), d: BigInt('622521015244773217') }); t('numeri enormi: risposta immediata', Date.now() - a < 1000, (Date.now() - a) + ' ms');
 t('misura sul disegno: esatta se corta, approssimata se lunga', B.misura('d', q(11, 2)) === 'd = √22/2' && /^d ≈ \d+(,\d+)?$/.test(B.misura('d', q(123457, 789))), B.misura('d', q(123457, 789)));
 t('dati troppo lunghi rifiutati', B.corto(q(9999)) && B.corto(q(-9999, 998)) && !B.corto(q(10000)) && !B.corto(q(1, 1000)));
})();

/* correzione delle risposte */
function si(f, x, a) { var v = B.verifica(f, x, a); return v.ok === true; } function no(f, x, a) { return B.verifica(f, x, a).ok === false; } function capito(f, x, a) { return !B.verifica(f, x, a).msg; }
t('numero', si('numero', '-3/4', q(-3, 4)) && si('numero', '−0,75', q(-3, 4)) && si('numero', '6/-8', q(-3, 4)) && no('numero', '3/4', q(-3, 4)) && !capito('numero', '', q(1)) && !capito('numero', '1/0', q(1)));
t('radicale', si('radicale', '√85', { sq: q(85) }) && si('radicale', '√340/2', { sq: q(85) }) && si('radicale', '-√(1/2)', { sq: q(1, 2), segno: -1 }) && no('radicale', '√(1/2)', { sq: q(1, 2), segno: -1 }) && no('radicale', '85', { sq: q(85) }) && si('radicale', '0', { sq: q(0) }) && si('radicale', '7/√74', { sq: q(49, 74) }) && si('radicale', '7√74/74', { sq: q(49, 74) }));
t('vettore', si('vettore', ['5/3', '1,5', '−2'], [q(5, 3), q(3, 2), q(-2)]) && no('vettore', ['5/3', '1,5', '2'], [q(5, 3), q(3, 2), q(-2)]) && !capito('vettore', ['1', '', '2'], C.V([1, 0, 2])) && si('vettore', '5/9(2, 2, 1)', [q(10, 9), q(10, 9), q(5, 9)]));
t('direzione: va bene ogni multiplo non nullo', si('direzione', ['-2', '4', '-6'], C.V([1, -2, 3])) && no('direzione', ['0', '0', '0'], C.V([1, -2, 3])) && no('direzione', ['1', '2', '3'], C.V([1, -2, 3])));
t('piano: equazioni equivalenti', si('piano', '4x − 2y = 6z + 2', C.piano([2, -1, -3], 1)) && si('piano', '-2x+y+3z+1=0', C.piano([2, -1, -3], 1)) && no('piano', '2x − y − 3z = 2', C.piano([2, -1, -3], 1)) && !capito('piano', '2 = 3', C.piano([2, -1, -3], 1)));
(function () {
 function p(e) { var x = C.parsePiano(e); return x && x.n.map(C.str).join(' ') + ' = ' + C.str(x.d); }
 t('piano: coefficienti tra parentesi e x/2', p('(3/2)x − y − (5/4)z = 1/3') === '3/2 -1 -5/4 = 1/3' && p('3x/2 - y = 1') === '3/2 -1 0 = 1' && p('(-1/2)x + (3)y = (−2/3)') === '-1/2 3 0 = -2/3' && p('(1/2)x − (−1/3)z = 0') === '1/2 0 1/3 = 0' && p('1,5x = 3') === '3/2 0 0 = 3' && p('2x = −(1/2)y') === '2 1/2 0 = 0');
 t('piano: scritte senza senso rifiutate', ['2(x) = 1', 'x +- y = 1', '2x(3) = 1', '3(2)x = 1', 'x/0 = 1', '1/2/3x = 1', 'x + y', 'x = y = 1', '(2x = 1', '2w = 1'].every(function (e) { return p(e) === null; }));
})();
(function () { var r = C.retta([1, 2, 3], [6, 2, 3]); t('retta: due equazioni qualunque della stessa retta', si('retta', ['x − 3y = −5', 'x − 2z = −5'], r) && si('retta', ['3y − 2z = 0', '2x − 3y − 2z + 10 = 0'], r) && no('retta', ['x − 3y = 5', 'x − 2z = −5'], r) && !capito('retta', ['x − 3y = −5', '2x − 6y = −10'], r)); })();
t('matrice', si('matrice', [['1', '1/2'], ['0', '-1']], [[q(1), q(1, 2)], [q(0), q(-1)]]) && no('matrice', [['1', '1/2'], ['0', '1']], [[q(1), q(1, 2)], [q(0), q(-1)]]) && !capito('matrice', [['1', ''], ['0', '1']], [[q(1), q(1, 2)], [q(0), q(-1)]]));
(function () { var W = [C.V([1, 0, -1]), C.V([0, 1, 1])]; t('base: un’altra base dello stesso sottospazio va bene, vettori dipendenti no', si('base', [['1', '1', '0'], ['1', '-1', '-2']], W) && no('base', [['1', '0', '-1'], ['2', '0', '-2']], W) && /dipendenti/.test(B.verifica('base', [['1', '0', '-1'], ['2', '0', '-2']], W).perche) && no('base', [['1', '0', '0'], ['0', '1', '0']], W)); })();
console.log(ok + ' PASS, ' + ko + ' FAIL'); process.exit(ko ? 1 : 0);
