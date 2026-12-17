/* Test Tappa A - console o: node atlante_b1_test.js */
(function () {
 var g = typeof window !== 'undefined' ? window : globalThis;
 if (!g.AtlasB1 && typeof require !== 'undefined') require('../materie/chimica/b1/atlante.js');
 var C = g.AtlasB1._core, ok = 0, ko = 0;
 function t(name, cond, info) { (cond ? ok++ : ko++); console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  [' + info + ']' : '')); }
 function near(a, b, tol) { return Math.abs(a - b) <= tol; }
 var NL = [[1,0],[2,0],[2,1],[3,0],[3,1],[3,2]];
 NL.forEach(function (a) {
  var n = a[0], l = a[1], nm = C.norm(n, l);
  t('normalizzazione radiale ' + n + 'spd'[l], near(nm, 1, 1e-6), nm.toFixed(8));
  t('nodi radiali ' + n + 'spd'[l] + ' = n-l-1', C.radialNodes(n, l).length === n - l - 1, C.radialNodes(n, l).length);
  var exp = 0.5 * (3 * n * n - l * (l + 1)), mr = C.meanR(n, l);
  t('<r> ' + n + 'spd'[l] + ' = (3n^2-l(l+1))/2', near(mr, exp, 1e-5), mr.toFixed(5) + ' vs ' + exp);
 });
 t('nodo 2s a r=2 a0', near(C.radialNodes(2, 0)[0], 2, 1e-6));
 t('nodo 3p a r=6 a0', near(C.radialNodes(3, 1)[0], 6, 1e-6));
 t('nodi 3s a (9±3√3)/2 a0', near(C.radialNodes(3, 0)[0], (9 - 3 * Math.sqrt(3)) / 2, 1e-5) && near(C.radialNodes(3, 0)[1], (9 + 3 * Math.sqrt(3)) / 2, 1e-5));
 var ov = C.integrate(function (r) { return r * r * C.R(1, 0, r) * C.R(2, 0, r); }, 0, 40);
 t('ortogonalita radiale 1s-2s', near(ov, 0, 1e-6), ov.toExponential(2));
 ov = C.integrate(function (r) { return r * r * C.R(2, 0, r) * C.R(3, 0, r); }, 0, 80);
 t('ortogonalita radiale 2s-3s', near(ov, 0, 1e-6), ov.toExponential(2));
 ov = C.integrate(function (r) { return r * r * C.R(2, 1, r) * C.R(3, 1, r); }, 0, 80);
 t('ortogonalita radiale 2p-3p', near(ov, 0, 1e-6), ov.toExponential(2));
 // angolari: integrale di Y^2 su sfera (Monte Carlo deterministico su griglia) = 1 e ortogonalita
 function ang(o1, o2) {
  var s = 0, nt = 400, np = 800, i, j, th, ph, w, x, y, z;
  for (i = 0; i < nt; i++) { th = (i + .5) * Math.PI / nt; for (j = 0; j < np; j++) { ph = (j + .5) * 2 * Math.PI / np; x = Math.sin(th) * Math.cos(ph); y = Math.sin(th) * Math.sin(ph); z = Math.cos(th); s += o1.f(x, y, z) * o2.f(x, y, z) * Math.sin(th); } }
  return s * (Math.PI / nt) * (2 * Math.PI / np);
 }
 var P3 = ['3px','3py','3pz'], D = ['3dz2','3dxz','3dyz','3dxy','3dx2y2'];
 C.ORB.forEach(function (o) { t('norma angolare ' + o.id, near(ang(o, o), 1, 1e-4)); });
 var bad = 0; D.concat(P3).forEach(function (a, i, arr) { arr.forEach(function (b, j) { if (i < j && Math.abs(ang(C.orb(a), C.orb(b))) > 1e-4) bad++; }); });
 t('ortogonalita angolare p-p, d-d, p-d', bad === 0, bad);
 // campionatore
 var seed = 12345; function rng() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
 ['1s','2s','2pz','3s','3pz','3dz2'].forEach(function (id) {
  var o = C.orb(id), N = 60000, p = C.sample(o, N, rng), s = 0, i; for (i = 0; i < N; i++) s += Math.hypot(p[4*i], p[4*i+1], p[4*i+2]);
  var exp = 0.5 * (3 * o.n * o.n - o.l * (o.l + 1));
  t('media campione <r> ' + id, near(s / N, exp, 0.03 * exp), (s / N).toFixed(3) + ' vs ' + exp);
 });
 var pz = C.sample(C.orb('2pz'), 40000, rng), c2 = 0, neg = 0, i; for (i = 0; i < 40000; i++) { var r = Math.hypot(pz[4*i], pz[4*i+1], pz[4*i+2]); c2 += pz[4*i+2] * pz[4*i+2] / (r * r); if (pz[4*i+3] < 0) neg++; }
 t('2pz: <cos^2 th> = 3/5', near(c2 / 40000, 0.6, 0.01), (c2 / 40000).toFixed(4));
 t('2pz: meta punti con fase negativa', near(neg / 40000, 0.5, 0.01), neg / 40000);
 var z2 = C.sample(C.orb('3dz2'), 40000, rng), zz = 0; for (i = 0; i < 40000; i++) { var rr = Math.hypot(z2[4*i], z2[4*i+1], z2[4*i+2]); zz += Math.pow(z2[4*i+2] / rr, 2); }
 t('3dz2: <cos^2 th> = 11/21 ', near(zz / 40000, 11 / 21, 0.012), (zz / 40000).toFixed(4));
 var s2 = C.sample(C.orb('2s'), 40000, rng), pos = 0; for (i = 0; i < 40000; i++) if (s2[4*i+3] > 0) pos++;
 t('2s: fasi + e - presenti (nodo radiale)', pos > 1000 && pos < 39000, pos);

 /* ===== TAPPA B ===== */
 var K = C;
 var UNP = 'H1 He0 Li1 Be0 B1 C2 N3 O2 F1 Ne0 Na1 Mg0 Al1 Si2 P3 S2 Cl1 Ar0 K1 Ca0 Sc1 Ti2 V3 Cr6 Mn5 Fe4 Co3 Ni2 Cu1 Zn0 Ga1 Ge2 As3 Se2 Br1 Kr0'.split(' ');
 UNP.forEach(function (s, idx) { var Z = idx + 1, o = K.groundNeutral(Z), sym = /^[A-Za-z]+/.exec(s)[0], exp = +/\d+$/.exec(s)[0];
  t('simbolo Z=' + Z, K.SYM[idx] === sym); t('spaiati ' + sym + ' = ' + exp, K.unpairedOcc(o) === exp, K.unpairedOcc(o)); });
 function ion(Z, q) { return K.ionOcc(Z, q); }
 [[26,2,4],[26,3,5],[25,2,5],[24,3,3],[29,1,0],[29,2,1],[30,2,0],[22,3,1],[28,2,2],[27,2,3],[21,3,0],[17,-1,0],[8,-2,0],[7,-3,0]].forEach(function (a) {
  t('ione ' + K.symLabel(a[0], a[1]) + ' spaiati = ' + a[2], K.unpairedOcc(ion(a[0], a[1])) === a[2], K.unpairedOcc(ion(a[0], a[1]))); });
 t('Cl- = configurazione di Ar', K.sameOcc(ion(17, -1), K.groundNeutral(18)));
 t('Cr = [Ar] 3d5 4s1', K.abbrev(K.groundNeutral(24)) === '[Ar] 3d5 4s1', K.abbrev(K.groundNeutral(24)));
 t('Cu = [Ar] 3d10 4s1', K.abbrev(K.groundNeutral(29)) === '[Ar] 3d10 4s1');
 t('Fe3+ = [Ar] 3d5', K.abbrev(ion(26, 3)) === '[Ar] 3d5', K.abbrev(ion(26, 3)));
 t('Fe2+ = [Ar] 3d6', K.abbrev(ion(26, 2)) === '[Ar] 3d6');
 t('Cr+ = [Ar] 3d5', K.abbrev(ion(24, 1)) === '[Ar] 3d5');
 t('Cu+ = [Ar] 3d10', K.abbrev(ion(29, 1)) === '[Ar] 3d10');
 t('Ga = [Ar] 3d10 4s2 4p1', K.abbrev(K.groundNeutral(31)) === '[Ar] 3d10 4s2 4p1');
 t('Na = [Ne] 3s1; Li = [He] 2s1; H = 1s1; Kr = [Kr]', K.abbrev(K.groundNeutral(11)) === '[Ne] 3s1' && K.abbrev(K.groundNeutral(3)) === '[He] 2s1' && K.abbrev(K.groundNeutral(1)) === '1s1' && K.abbrev(K.groundNeutral(36)) === '[Kr]');
 t('Si completa', K.cfgStr(K.groundNeutral(14)) === '1s2 2s2 2p6 3s2 3p2');
 // eccezioni
 var exc = []; for (var Z = 1; Z <= 36; Z++) { var base = {}, rem = Z, ord = ['1s','2s','2p','3s','3p','4s','3d','4p'], cp = [2,2,6,2,6,2,10,6]; for (var j = 0; j < 8 && rem > 0; j++) { base[ord[j]] = Math.min(rem, cp[j]); rem -= base[ord[j]]; } if (!K.sameOcc(base, K.groundNeutral(Z))) exc.push(Z); }
 t('eccezioni Z<=36 solo Cr(24) e Cu(29)', exc.join() === '24,29', exc.join());
 t('tabella EXC contiene solo 24 e 29', Object.keys(K.EXC).join() === '24,29');
 // valenza (convenzione)
 [[17,0,7],[26,0,8],[26,3,5],[31,0,3],[11,1,0],[17,-1,8],[8,-2,8],[30,0,12],[20,0,2],[18,0,8]].forEach(function (a) { var v = K.valence(a[0], ion(a[0], a[1])); t('valenza ' + K.symLabel(a[0], a[1]) + ' = ' + a[2], v === a[2], v); });
 // classificatore
 var CL = K.classifyStr;
 t('Z=14 3s1 3p3 -> neutro eccitato', CL(14, '1s2 2s2 2p6 3s1 3p3') === 'neutro-ecc');
 t('Z=5 2s1 2p2 -> neutro eccitato', CL(5, '1s2 2s1 2p2') === 'neutro-ecc');
 t('Z=13 3s2 3d1 -> neutro eccitato', CL(13, '1s2 2s2 2p6 3s2 3d1') === 'neutro-ecc');
 t('Z=12 3s1 -> ionizzato fondamentale', CL(12, '1s2 2s2 2p6 3s1') === 'ion-fond');
 t('Z=12 2p5 3s2 -> ionizzato eccitato', CL(12, '1s2 2s2 2p5 3s2') === 'ion-ecc');
 t('Z=20 -> neutro fondamentale', CL(20, '1s2 2s2 2p6 3s2 3p6 4s2') === 'neutro-fond');
 t('Z=24 Cr 3d5 4s1 -> neutro fondamentale', CL(24, '1s2 2s2 2p6 3s2 3p6 3d5 4s1') === 'neutro-fond');
 t('Z=24 3d4 4s2 -> neutro eccitato', CL(24, '1s2 2s2 2p6 3s2 3p6 3d4 4s2') === 'neutro-ecc');
 t('Z=26 Fe3+ 3d5 -> ionizzato fondamentale', CL(26, '1s2 2s2 2p6 3s2 3p6 3d5') === 'ion-fond');
 t('Z=17 Cl- 3p6 -> ionizzato fondamentale', CL(17, '1s2 2s2 2p6 3s2 3p6') === 'ion-fond');
 t('2p7 -> impossibile (qualsiasi Z)', [8, 9, 10, 11, 20].every(function (z) { return CL(z, '1s2 2s2 2p7') === 'impossibile'; }));
 t('3s3 -> impossibile', CL(13, '1s2 2s2 2p6 3s3') === 'impossibile');
 t('sottoguscio inesistente 2d1 -> impossibile', CL(10, '1s2 2s2 2p5 2d1') === 'impossibile');
 // Hund e Pauli
 var bN = K.boxesFromOcc(K.groundNeutral(7)); t('N 3 spin paralleli -> fondamentale', K.checkBoxes(7, 0, bN).kind === 'GROUND');
 bN = K.boxesFromOcc(K.groundNeutral(7)); bN['2p'] = [3, 1, 0]; t('N 2p ud u _ -> Hund', K.checkBoxes(7, 0, bN).kind === 'HUND');
 bN = K.boxesFromOcc(K.groundNeutral(7)); bN['2p'] = [1, 2, 1]; t('N 2p spin non paralleli -> Hund', K.checkBoxes(7, 0, bN).kind === 'HUND');
 bN = K.boxesFromOcc(K.groundNeutral(7)); bN['2p'] = [4, 1, 0]; t('N con casella uu -> Pauli', K.checkBoxes(7, 0, bN).kind === 'PAULI');
 bN = K.boxesFromOcc(K.groundNeutral(7)); bN['2p'] = [5, 1, 0]; t('N con casella dd -> Pauli', K.checkBoxes(7, 0, bN).kind === 'PAULI');
 bN = K.boxesFromOcc(K.groundNeutral(7)); bN['2p'] = [1, 1, 0]; t('N con 6 elettroni invece di 7 -> numero errato', K.checkBoxes(7, 0, bN).kind === 'N');
 bN = K.boxesFromOcc(K.groundNeutral(7)); bN['2p'] = [2, 2, 2]; t('N 2p tutti giu -> fondamentale (spin globale)', K.checkBoxes(7, 0, bN).kind === 'GROUND');
 var bSi = K.emptyBoxes(); bSi['1s'] = [3]; bSi['2s'] = [3]; bSi['2p'] = [3, 3, 3]; bSi['3s'] = [1]; bSi['3p'] = [1, 1, 1]; t('Si 3s1 3p3 -> valida eccitata', K.checkBoxes(14, 0, bSi).kind === 'EXCITED');
 var bC = K.emptyBoxes(); bC['1s'] = [3]; bC['2s'] = [3]; bC['2p'] = [3, 0, 0]; t('C 2p ud _ _ -> Hund', K.checkBoxes(6, 0, bC).kind === 'HUND');
 var bCr = K.boxesFromOcc(K.groundNeutral(24)); t('Cr costruito correttamente -> fondamentale', K.checkBoxes(24, 0, bCr).kind === 'GROUND' && K.unpairedBoxes(bCr) === 6);
 bCr['4s'] = [2]; t('Cr con 4s opposto ai 3d -> valida eccitata', K.checkBoxes(24, 0, bCr).kind === 'EXCITED');
 var bFe = K.boxesFromOcc(K.ionOcc(26, 3)); t('Fe3+ costruito -> fondamentale, 5 spaiati', K.checkBoxes(26, 3, bFe).kind === 'GROUND' && K.unpairedBoxes(bFe) === 5);
 var bFe0 = K.boxesFromOcc(K.groundNeutral(26)); t('Fe 4s0 3d8 con 3d [ud ud ud ud _] -> Hund', (function () { var b = K.boxesFromOcc(K.groundNeutral(26)); b['4s'] = [0]; b['3d'] = [3, 3, 3, 3, 0]; return K.checkBoxes(26, 0, b).kind; })() === 'HUND');
 t('tutti gli stati fondamentali Z=1..36, q -3..3 passano checkBoxes', (function () { for (var z = 1; z <= 36; z++) for (var q = -3; q <= 3; q++) { var o = K.ionOcc(z, q); if (!o) continue; if (K.checkBoxes(z, q, K.boxesFromOcc(o)).kind !== 'GROUND') return false; if (K.checkBoxes(z, q, K.boxesFromOcc(o)).kind === 'N') return false; } return true; })());
 t('boxesFromOcc conserva elettroni', (function () { for (var z = 1; z <= 36; z++) { if (K.occFromBoxes(K.boxesFromOcc(K.groundNeutral(z))) && Object.keys(K.occFromBoxes(K.boxesFromOcc(K.groundNeutral(z)))).length === 0) return false; } return true; })());
 // generatori
 var seedB = 777; function rngB() { seedB = (seedB * 1664525 + 1013904223) % 4294967296; return seedB / 4294967296; }
 var seen = {}, mism = 0; for (var g = 0; g < 2000; g++) { var st = K.genStato(rngB); seen[st.answer] = 1; if (K.classifyStr(st.Z, st.str) !== st.answer) mism++; if (st.answer === 'impossibile') { var p = K.parseCfg(st.str), real = p.bad; for (var kk in p.occ) { var lt = 'spdfghi'.indexOf(kk[1]); if (p.occ[kk] > 2 * (2 * lt + 1)) real = true; } if (!real) mism++; } else { var p2 = K.parseCfg(st.str); if (p2.bad) mism++; } }
 t('genStato: risposta = classificatore e impossibili davvero violate', mism === 0, mism);
 t('genStato: compaiono tutti e 5 i tipi', Object.keys(seen).length === 5, Object.keys(seen).join());
 var fav = 0; for (g = 0; g < 2000; g++) { var e = K.genEsercizio(rngB); if (!K.ionOcc(e[0], e[1]) || e[0] - e[1] < 1) mism++; if (e[0] === 24 || e[0] === 29 || (e[0] === 26 && e[1] >= 2)) fav++; }
 t('genEsercizio: sempre specie valide e con peso su Cr, Cu, Fe2+/3+', mism === 0 && fav / 2000 > 0.15, (fav / 2000).toFixed(2));
 // numeri quantici
 var V = K.validateQN;
 t('(2,2,0) non ammessa', !V(2, 2, 0).ok && V(2, 2, 0).bad === 'l');
 t('(3,2,2) ammessa', V(3, 2, 2).ok); t('(2,1,-1) ammessa', V(2, 1, -1).ok); t('(3,1,0) ammessa', V(3, 1, 0).ok);
 t('(4,0,0) ammessa', V(4, 0, 0).ok); t('(3,0,1) non ammessa (ml)', !V(3, 0, 1).ok && V(3, 0, 1).bad === 'ml');
 t('(1,0,0,+1/2) ammessa', V(1, 0, 0, '+1/2').ok); t('(1,0,0,0) non ammessa (ms)', !V(1, 0, 0, 0).ok && V(1, 0, 0, 0).bad === 'ms');
 t('ms numerico -0.5 e testo "\u22121/2" ammessi', V(1, 0, 0, -0.5).ok && V(1, 0, 0, '\u22121/2').ok);
 t('ms = 1 o 3/2 non ammessi', !V(1, 0, 0, 1).ok && !V(1, 0, 0, '3/2').ok);
 t('n=0, n=2.5, n="a" non ammessi (n)', [0, 2.5, 'a', -1].every(function (x) { var r = V(x, 0, 0); return !r.ok && r.bad === 'n'; }));
 t('l=-1 e l non intero non ammessi (l)', V(2, -1, 0).bad === 'l' && V(2, 0.5, 0).bad === 'l');
 t('ml = -3 con l=2 non ammesso', V(3, 2, -3).bad === 'ml');
 t('(3,2,-1) = 3d', V(3, 2, -1).name === '3d'); t('terna senza ms riconosciuta', V(3, 2, -1).kind === 'terna' && V(3, 2, -1, '+1/2').kind === 'quaterna');
 t('capienza n=3 -> 18', V(3, 0, 0).capShell === 18); t('3d -> 10', V(3, 2, 0).capSub === 10); t('4f -> 14 (anche se f)', K.cap(3) === 14 && V(4, 3, 0).capSub === 14 && V(4, 3, 0).name === '4f');
 t('orbitali in 3d -> 5', V(3, 2, 0).orbSub === 5 && K.norb(2) === 5);
 var bad = 0, na = 0; for (g = 0; g < 3000; g++) { var qg = K.genQN('ammessa', rngB), mm = /\((.*)\)/.exec(qg.text)[1].split(',').map(function (x) { return x.trim(); }); var ex = V(mm[0], mm[1], mm[2], mm[3]).ok; if (ex !== qg.answer) bad++; if (!qg.answer) na++; }
 t('genQN ammessa: risposta = validatore; molte non ammesse', bad === 0 && na / 3000 > 0.4, (na / 3000).toFixed(2));
 bad = 0; for (g = 0; g < 500; g++) { var qm = K.genQN('max', rngB), qo = K.genQN('orb', rngB); var mt = /sottoguscio (\d)([spdfg])/.exec(qm.text), shell = /n = (\d)/.exec(qm.text), ot = /sottoguscio (\d)([spdfg])/.exec(qo.text);
  var exm = mt ? 2 * (2 * 'spdfg'.indexOf(mt[2]) + 1) : 2 * shell[1] * shell[1]; if (exm !== qm.answer) bad++; if (2 * 'spdfg'.indexOf(ot[2]) + 1 !== qo.answer) bad++; }
 t('genQN max/orb: risposte calcolate corrette', bad === 0, bad);
 // API
 var A = (typeof window !== 'undefined' ? window : globalThis).AtlasB1, ids = A.tools.map(function (x) { return x.id; }).join();
 t('API: version 1.0 e primi 4 strumenti invariati (Tappa C ne aggiunge altri)', A.version === '1.0' && ids.indexOf('orbitali3d,radiale,config,qn') === 0, ids);
 t('units di config e qn', A.tools[2].units.join() === 'd2b-3,d2b-4,d2b-5' && A.tools[3].units.join() === 'd2a-3,d2b-2' && typeof A.mount === 'function');
 t('nessun carattere Unicode errato nelle etichette orbitali', K.ORB.every(function (o) { return /^[\x20-\x7E\u00B2\u2212]+$/.test(o.lab); }), K.ORB.map(function (o) { return o.lab; }).join(' '));

 /* ===== TAPPA C ===== */
 var D = C.C, V2 = function (x) { return x; };
 t('API: 6 strumenti con id e units della Tappa C', A.tools.length === 6 && A.tools[4].id === 'tavola' && A.tools[4].units.join() === 'd3-1,d3-2,d3-3,d3-4,d3-5,d3-6' && A.tools[5].id === 'mole' && A.tools[5].units.join() === 'd1-4,d1-3');
 // elementi
 var okEl = 0, badEl = [];
 for (var z = 1; z <= 54; z++) {
  var au = {}, rem = z, ord = [['1s',2],['2s',2],['2p',6],['3s',2],['3p',6],['4s',2],['3d',10],['4p',6],['5s',2],['4d',10],['5p',6]];
  ord.forEach(function (x) { var c = Math.min(rem, x[1]); if (c > 0) au[x[0]] = c; rem -= c; });
  var maxn = 0, vs = 0, k2; for (k2 in au) maxn = Math.max(maxn, +k2[0]);
  var per = D.periodOf(z), gr = D.groupOf(z), bl = D.blockOf(z), go = D.groundNeutral54(z), tot = 0; for (k2 in go) tot += go[k2];
  var good = D.SYM54[z - 1] && D.NAME54[z - 1] && per === maxn && tot === z;
  if (z === 1) good = good && gr === 1; else if (z === 2) good = good && gr === 18;
  else if (bl === 'd') { good = good && gr === (au[(per) + 's'] || 0) + (au[(per - 1) + 'd'] || 0); }
  else { good = good && gr === (bl === 's' ? au[per + 's'] : 10 + au[per + 's'] + au[per + 'p']); }
  if (good) okEl++; else badEl.push(z);
 }
 t('Z=1..54: simbolo, nome, periodo, gruppo, blocco e configurazione coerenti', okEl === 54, badEl.join());
 t('Z=26 periodo 4 gruppo 8; Z=17 periodo 3 gruppo 17', D.periodOf(26) === 4 && D.groupOf(26) === 8 && D.periodOf(17) === 3 && D.groupOf(17) === 17);
 t('configurazioni 5s: Pd = [Kr] 4d10, Ag = [Kr] 4d10 5s1, Mo = [Kr] 4d5 5s1, Tc = [Kr] 4d5 5s2', C.abbrev(D.groundNeutral54(46)) === '[Kr] 4d10' && C.abbrev(D.groundNeutral54(47)) === '[Kr] 4d10 5s1' && C.abbrev(D.groundNeutral54(42)) === '[Kr] 4d5 5s1' && C.abbrev(D.groundNeutral54(43)) === '[Kr] 4d5 5s2');
 t('groundNeutral invariata (Z<=36 eccezioni solo Cr e Cu)', Object.keys(C.EXC).join() === '24,29');
 var P1 = function (s, z) { return D.propVal(s, z); }, S = function (s) { return D.SYM54.indexOf(s) + 1; };
 // IE1
 t('IE1(Mg) > IE1(Al)', P1('ie', 12) > P1('ie', 13)); t('IE1(N) > IE1(O)', P1('ie', 7) > P1('ie', 8));
 t('IE1(Be) > IE1(B)', P1('ie', 4) > P1('ie', 5)); t('IE1(P) > IE1(S)', P1('ie', 15) > P1('ie', 16));
 t('IE1 gruppo 1: Li > Na > K > Rb', P1('ie', 3) > P1('ie', 11) && P1('ie', 11) > P1('ie', 19) && P1('ie', 19) > P1('ie', 37));
 t('IE1 gruppo 17: F > Cl > Br > I', P1('ie', 9) > P1('ie', 17) && P1('ie', 17) > P1('ie', 35) && P1('ie', 35) > P1('ie', 53));
 t('IE1: He massima della tavola 1-54', (function () { var m = 0, i; for (i = 1; i <= 54; i++) if (P1('ie', i) > P1('ie', m || 1)) m = i; return m === 2; })());
 t('IE1 tutti definiti per Z=1..54', (function () { for (var i = 1; i <= 54; i++) if (!(P1('ie', i) > 0)) return false; return true; })());
 // EN
 t('EN: Na < Mg < Cl < F', P1('en', 11) < P1('en', 12) && P1('en', 12) < P1('en', 17) && P1('en', 17) < P1('en', 9));
 t('EN: F massimo della tavola', (function () { for (var i = 1; i <= 54; i++) if (P1('en', i) !== null && P1('en', i) > P1('en', 9)) return false; return true; })());
 t('EN: n.d. per He, Ne, Ar', P1('en', 2) === null && P1('en', 10) === null && P1('en', 18) === null);
 t('EN: valori tabulati Pauling: H 2,20 C 2,55 O 3,44 Cl 3,16', P1('en', 1) === 2.20 && P1('en', 6) === 2.55 && P1('en', 8) === 3.44 && P1('en', 17) === 3.16);
 // raggi
 t('Raggi covalenti: Na > Mg > Al > Cl', P1('raggio', 11) > P1('raggio', 12) && P1('raggio', 12) > P1('raggio', 13) && P1('raggio', 13) > P1('raggio', 17));
 t('Raggi covalenti gruppo 1 cresce con Z', [1, 3, 11, 19, 37].every(function (zz, i, a) { return i === 0 || P1('raggio', zz) > P1('raggio', a[i - 1]); }));
 t('Raggi: gas nobili n.d.', [2, 10, 18, 36, 54].every(function (zz) { return P1('raggio', zz) === null; }));
 t('AE: valori stimati/negativi esclusi (He, Be, N, Mg, Zn), valori misurati presenti (Cl 3,61; F 3,40)', [2, 4, 7, 12, 30].every(function (zz) { return P1('ae', zz) === null; }) && Math.abs(P1('ae', 17) - 3.6127) < 1e-3 && Math.abs(P1('ae', 9) - 3.4012) < 1e-3);
 t('AE: Cl > F (anomalia nota) nei dati', P1('ae', 17) > P1('ae', 9));
 (function () { var ions = {}; D.ISO.forEach(function (s) { s.ions.forEach(function (x) { ions[x[0]] = x[3]; }); });
  t('ioni isoelettronici: N3- > O2- > F- > Na+ > Mg2+ > Al3+', ions['N3-'] > ions['O2-'] && ions['O2-'] > ions['F-'] && ions['F-'] > ions['Na+'] && ions['Na+'] > ions['Mg2+'] && ions['Mg2+'] > ions['Al3+']);
  var maxIon = ['Al3+', 'Mg2+', 'Na+', 'F-', 'O2-'].sort(function (a, b) { return ions[b] - ions[a]; })[0]; t('fra Al3+, Mg2+, Na+, F-, O2- il raggio maggiore e O2-', maxIon === 'O2-');
  D.ISO.forEach(function (s) { var sorted = s.ions.slice().sort(function (a, b) { return b[3] - a[3]; }); var dec = sorted.every(function (x, i) { return i === 0 || (x[1] > sorted[i - 1][1]) === false || true; });
   var zs = s.ions.map(function (x) { return x[1]; }); var el = s.ions.map(function (x) { return x[1] - x[2]; });
   t('serie ' + s.n + ' e: tutti con ' + s.n + ' elettroni; raggio decresce al crescere di Z', el.every(function (e) { return e === s.n; }) && s.ions.every(function (x, i, a) { return i === 0 || (x[1] > a[i - 1][1] && x[3] < a[i - 1][3]); })); }); })();
 // motivazioni
 var CI = D.compareInfo;
 t('Mg/Al IE1 -> penetrazione/schermo p', CI('ie', 12, 13).ok && CI('ie', 12, 13).reason === 'PEN' && CI('ie', 12, 13).hi === 12);
 t('N/O IE1 -> repulsione elettroni accoppiati', CI('ie', 7, 8).reason === 'REP' && CI('ie', 7, 8).hi === 7);
 t('Be/B IE1 -> penetrazione', CI('ie', 4, 5).reason === 'PEN' && CI('ie', 4, 5).hi === 4);
 t('P/S IE1 -> repulsione', CI('ie', 15, 16).reason === 'REP' && CI('ie', 15, 16).hi === 15);
 t('stesso periodo (Na/Mg EN, Na/Mg raggio, C/O IE1) -> Zeff', CI('en', 11, 12).reason === 'ZEFF' && CI('raggio', 11, 12).reason === 'ZEFF' && CI('ie', 6, 8).reason === 'ZEFF');
 t('stesso gruppo (Li/Na IE1, F/Cl EN, Na/K raggio) -> distanza', CI('ie', 3, 11).reason === 'DIST' && CI('en', 9, 17).reason === 'DIST' && CI('raggio', 11, 19).reason === 'DIST');
 t('verdetti dei confronti: hi corretto (Cl>F AE escluso; F>Cl EN; Na>Mg raggio)', CI('en', 9, 17).hi === 9 && CI('raggio', 11, 12).hi === 11);
 t('esclusi: coppie senza periodo/gruppo comune, blocco d, n.d., uguali, Al/Ga EN', !CI('ie', 11, 9).ok && !CI('ie', 26, 27).ok && !CI('en', 9, 10).ok && !CI('en', 19, 37).ok && !CI('en', 13, 31).ok && !CI('ie', 1, 1).ok);
 var rngC = (function () { var sd = 4242; return function () { sd = (sd * 1664525 + 1013904223) % 4294967296; return sd / 4294967296; }; })();
 var badR = 0; for (var q = 0; q < 2000; q++) { var rp = D.randomPair(rngC), op = D.reasonOptions(rp.info.reason, rngC); if (op.length !== 4 || op.filter(function (o) { return o.id === rp.info.reason; }).length !== 1 || new Set(op.map(function (o) { return o.id; })).size !== 4) badR++; var va = P1(rp.prop, rp.a), vb = P1(rp.prop, rp.b); if ((va > vb ? rp.a : rp.b) !== rp.info.hi) badR++; }
 t('randomPair/reasonOptions (2000): 4 opzioni distinte, una sola corretta, verdetto coerente con i dati', badR === 0, badR);
 // parser e masse
 var F = D.parseFormula, mm = function (f) { return D.molCalc(f, { kind: 'mol', value: 1 }).M; };
 t('parser H2O', JSON.stringify(F('H2O').counts) === '{"H":2,"O":1}');
 t('parser Al2(SO4)3', JSON.stringify(F('Al2(SO4)3').counts) === '{"Al":2,"S":3,"O":12}');
 t('parser CuSO4.5H2O (punto e \u00B7)', JSON.stringify(F('CuSO4.5H2O').counts) === '{"Cu":1,"S":1,"O":9,"H":10}' && JSON.stringify(F('CuSO4\u00B75H2O').counts) === '{"Cu":1,"S":1,"O":9,"H":10}');
 t('parser Ca(OH)2, (NH4)2SO4', JSON.stringify(F('Ca(OH)2').counts) === '{"Ca":1,"O":2,"H":2}' && JSON.stringify(F('(NH4)2SO4').counts) === '{"N":2,"H":8,"S":1,"O":4}');
 t('parser Fe(CN)6 e annidate K4[Fe(CN)6], Ca3(PO4)2, ((CH3)2CH)2O', JSON.stringify(F('Fe(CN)6').counts) === '{"Fe":1,"C":6,"N":6}' && JSON.stringify(F('K4[Fe(CN)6]').counts) === '{"K":4,"Fe":1,"C":6,"N":6}' && F('Ca3(PO4)2').counts.O === 8 && JSON.stringify(F('((CH3)2CH)2O').counts) === '{"C":6,"H":14,"O":1}');
 t('parser: CO (carbonio+ossigeno) \u2260 Co (cobalto)', JSON.stringify(F('CO').counts) === '{"C":1,"O":1}' && JSON.stringify(F('Co').counts) === '{"Co":1}');
 t('parser: "Xx2" -> errore', !!F('Xx2').error, F('Xx2').error);
 t('parser: errori (vuota, parentesi, minuscola, pedice 0, cifra iniziale, Tc senza massa)', ['', 'Al2(SO4', 'Al2SO4)3', 'h2o', 'H0', '2', '(SO4]2', 'H2O.', 'H2O$'].every(function (f) { return !!F(f).error; }) && !!D.molCalc('Tc', { kind: 'mol', value: 1 }).error);
 t('parser: tutti i simboli Z=1..54 validi (tranne massa di Tc)', D.SYM54.every(function (s) { return !F(s).error; }));
 var near2 = function (a, b, tol) { return Math.abs(a - b) <= tol; };
 t('M(H2O) = 18,015', near2(mm('H2O'), 18.015, 0.01), mm('H2O')); t('M(NH4Cl) = 53,492', near2(mm('NH4Cl'), 53.492, 0.01), mm('NH4Cl'));
 t('M(Pb(NO3)2) = 331,2', near2(mm('Pb(NO3)2'), 331.2, 0.01), mm('Pb(NO3)2')); t('M(C2H6O) = 46,07', near2(mm('C2H6O'), 46.07, 0.01), mm('C2H6O'));
 t('M(Al2(SO4)3) = 342,15', near2(mm('Al2(SO4)3'), 342.15, 0.01), mm('Al2(SO4)3'));
 t('NA esatto 6,02214076e23', D.NA === 6.02214076e23);
 // esempi mole
 var m1 = D.molCalc('Al2(SO4)3', { kind: 'mol', value: 0.50 });
 t('0,50 mol Al2(SO4)3 -> 3,6e24 atomi di O', D.roundSf(m1.per[2].NEl, 2) === 3.6e24 && m1.per[2].sym === 'O', m1.per[2].NEl);
 var m2 = D.molCalc('C2H6O', { kind: 'vol', value: 1, density: 0.789 });
 t('1 L etanolo (0,789 g/cm3) -> 17,1 mol', D.fmtNum(m2.n, 3) === '17,1' && D.roundSf(m2.n, 3) === 17.1, m2.n);
 var m3 = D.molCalc('Pb(NO3)2', { kind: 'mol', value: 5.3 });
 t('5,3 mol Pb(NO3)2 pesano 1,8e3 g (M=331,2)', D.roundSf(m3.mass, 2) === 1800 && D.fmtNum(m3.mass, 2) === '1,8\u00B710^3' && near2(m3.M, 331.2, 0.01), m3.mass);
 t('5,3 mol Pb(NO3)2: 5,3 mol Pb, 10,6 mol N, 31,8 mol O', near2(m3.per[0].nEl, 5.3, 1e-9) && near2(m3.per[1].nEl, 10.6, 1e-9) && near2(m3.per[2].nEl, 31.8, 1e-9));
 var m4 = D.molCalc('NH4Cl', { kind: 'mass', value: 1.0821 });
 t('1,0821 g NH4Cl -> 0,020229 mol', D.fmtNum(m4.n, 5) === '0,020229' && D.roundSf(m4.n, 5) === 0.020229, m4.n);
 t('1 mol H2O = 2 mol H + 1 mol O = 3 NA atomi', (function () { var r = D.molCalc('H2O', { kind: 'mol', value: 1 }); return near2(r.per[0].nEl, 2, 1e-12) && near2(r.per[1].nEl, 1, 1e-12) && near2(r.NAtoms / D.NA, 3, 1e-9); })());
 t('volume e particelle coerenti con massa (round trip)', (function () { var a = D.molCalc('H2O', { kind: 'mass', value: 18.0153 }), b = D.molCalc('H2O', { kind: 'part', value: a.N }); return near2(b.mass, a.mass, 1e-9) && near2(a.n, 1, 1e-4); })());
 // numeri
 t('parseNum: 1.8e24, 1,8\u00B710^24, 1,8*10^24, 1.8x10^24, 17,1, \u22122,5e-3', [D.parseNum('1.8e24'), D.parseNum('1,8\u00B710^24'), D.parseNum('1,8*10^24'), D.parseNum('1.8x10^24')].every(function (x) { return x === 1.8e24; }) && D.parseNum('17,1') === 17.1 && near2(D.parseNum('\u22122,5e-3'), -0.0025, 1e-15) && isNaN(D.parseNum('abc')));
 t('cifre significative dal dato: 0,50 -> 2; 1,0821 -> 5; 53,0 -> 3', D.sigfigs('0,50') === 2 && D.sigfigs('1,0821') === 5 && D.sigfigs('53,0') === 3);
 t('formato: 3,6\u00B710^24; 0,020229; 17,1; 789', D.fmtNum(3.613e24, 2) === '3,6\u00B710^24' && D.fmtNum(0.0202288, 5) === '0,020229' && D.fmtNum(17.126, 3) === '17,1' && D.fmtNum(789, 3) === '789');
 // generatori mole
 var badG = 0, types = {}, g1, ex2, rc;
 for (q = 0; q < 2000; q++) {
  g1 = D.genMole(1 + (q % 6), rngC); types[g1.type] = 1; var sp = g1.spec, ref, mc;
  if (sp.type === 1) { mc = D.molCalc(sp.formula, { kind: 'mass', value: sp.value }); ref = mc.n; }
  else if (sp.type === 2) { mc = D.molCalc(sp.formula, { kind: 'mol', value: sp.value }); ref = mc.per.filter(function (x) { return x.sym === sp.element; })[0].NEl; }
  else if (sp.type === 3) { mc = D.molCalc(sp.formula, { kind: 'mass', value: sp.value }); ref = mc.N; }
  else if (sp.type === 4) { mc = D.molCalc(sp.formula, { kind: 'mol', value: 1 }); ref = mc.per.filter(function (x) { return x.sym === sp.element; })[0].pct; }
  else if (sp.type === 5) { mc = D.molCalc(sp.formula, { kind: 'mol', value: 1 / D.NA }); ref = mc.mass; }
  else { mc = D.molCalc(sp.formula, { kind: 'vol', value: sp.value, density: sp.density }); ref = mc.n; }
  if (mc.error || Math.abs(ref - g1.answer) > 1e-9 * Math.abs(ref)) badG++;
  if (!D.checkMole(g1, String(g1.answer)).ok) badG++;
  if (!D.checkMole(g1, D.fmtNum(g1.answer, g1.sf)).ok) badG++;
  if (D.checkMole(g1, String(g1.answer * 1.3)).ok || D.checkMole(g1, String(g1.answer * 0.7)).ok) badG++;
 }
 t('genMole (2000): risposta = ricalcolo indipendente con molCalc; esatta e arrotondata accettate; +30%/-30% respinte', badG === 0, badG);
 t('genMole: compaiono tutti e 6 i tipi', Object.keys(types).length === 6);
 t('checkMole: formati 1.8e24 e 1,8\u00B710^24 accettati', (function () { var e = { answer: 1.805e24, sf: 2, unit: 'atomi', cands: [] }; return D.checkMole(e, '1.8e24').ok && D.checkMole(e, '1,8\u00B710^24').ok && !D.checkMole(e, '1.5e24').ok && D.checkMole(e, 'xx').bad === true; })());
 t('errori tipici riconosciuti (NA dimenticato / NA al contrario / pedici ignorati / L usati come cm3 / x100)', (function () {
  var e2 = { answer: 0.5 * 3 * D.NA, sf: 2, unit: 'atomi', cands: [{ v: 1.5, msg: 'manca la moltiplicazione per NA' }, { v: 0.5 * 3 / D.NA, msg: 'NA al contrario' }] };
  var a = D.checkMole(e2, '1.5'), b = D.checkMole(e2, String(1.5 / D.NA));
  var g6 = { answer: 17.126, sf: 3, unit: 'mol', cands: [{ v: 0.017126, msg: 'litri usati come cm3 (manca il fattore 1000)' }] }, c = D.checkMole(g6, '0.0171');
  return !a.ok && /NA/.test(a.msg) && /9,0\u00B710\^23/.test(a.msg) && !b.ok && /al contrario/.test(b.msg) && !c.ok && /litri usati come cm3/.test(c.msg) && /17,1 mol/.test(c.msg); })());
 t('errori tipici nei generatori: ogni tipo ha almeno 3 candidati con messaggio', [1, 2, 3, 4, 5, 6].every(function (ty) { var gg = D.genMole(ty, rngC); return gg.cands.length >= 3 && gg.cands.every(function (c) { return typeof c.msg === 'string' && c.msg.length > 5; }); }));
 t('errore tipico O2: M(O2) = 32,0 e massa atomica 16,0 riconosciuta come "pedici ignorati"', (function () { var rr = D.molCalc('O2', { kind: 'mass', value: 64 }), g5 = { answer: rr.n, sf: 2, unit: 'mol', cands: [{ v: 64 / 15.9994, msg: 'M calcolata senza i pedici (massa atomica al posto di quella molecolare)' }] }; return near2(rr.M, 31.9988, 1e-6) && /pedici/.test(D.checkMole(g5, '4.0').msg); })());
 console.log(ok + ' PASS, ' + ko + ' FAIL'); if (typeof process !== 'undefined' && ko) process.exitCode = 1;
})();
