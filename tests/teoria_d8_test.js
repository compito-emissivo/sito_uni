/* Conti della teoria, Blocco 3, dispense 8 e 8 bis: cariche e numeri di ossidazione delle formule rifatti qui. */
var P = require('./teoria_comune.js').prova('chimica','b3');
/* composto neutro: [nome, quanti cationi, carica, quanti anioni, carica] */
[['Al2O3',2,3,3,-2],['MgO',1,2,1,-2],['CaCl2',1,2,2,-1],['PbO2',1,4,2,-2],['Fe2S3',2,3,3,-2],['Mg3N2',3,2,2,-3],['Fe2(SO4)3',2,3,3,-2],['Cu(NO3)2',1,2,2,-1],['Ca3(PO4)2',3,2,2,-3],['CaHPO4',1,2,1,-2],['(NH4)2SO4',2,1,1,-2],['FeCO3',1,2,1,-2],['Al(OH)3',1,3,3,-1],['[Co(NH3)6]Cl3',1,3,3,-1],['K2[HgCl4]',2,1,1,-2]].forEach(function (c) { P.t('neutro: ' + c[0], c[1] * c[2] + c[3] * c[4] === 0); });
/* n.o. dell'atomo centrale: [ione, ossigeni, H, atomi, carica, n.o.] */
[['NO2-',2,0,1,-1,3],['NO3-',3,0,1,-1,5],['SO3 2-',3,0,1,-2,4],['SO4 2-',4,0,1,-2,6],['CO3 2-',3,0,1,-2,4],['PO4 3-',4,0,1,-3,5],['ClO-',1,0,1,-1,1],['ClO2-',2,0,1,-1,3],['ClO3-',3,0,1,-1,5],['ClO4-',4,0,1,-1,7],['H4P2O7',7,4,2,0,5],['HPO3',3,1,1,0,5],['H3PO4',4,3,1,0,5],['CrO4 2-',4,0,1,-2,6],['Cr2O7 2-',7,0,2,-2,6],['MnO4 2-',4,0,1,-2,6],['MnO4-',4,0,1,-1,7],['HNO3',3,1,1,0,5],['H2SO3',3,2,1,0,4]].forEach(function (c) { P.t('n.o. in ' + c[0], (c[4] + 2 * c[1] - c[2]) / c[3] === c[5]); });
P.fine();
