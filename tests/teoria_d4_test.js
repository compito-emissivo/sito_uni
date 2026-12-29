/* Conti della teoria, Blocco 2, dispensa 4: rifatti qui e confrontati con quello che c'è scritto nella pagina. */
var P = require('./teoria_comune.js').prova('chimica','b2'), s = P.scritto;
s('d4-1','1,16 1,67 = 0,69',1.16/1.67,.006);
s('d4-1','2,57/2,09 = 1,23',2.57/2.09,.005);
s('d4-1','1036/853 = 1,21',1036/853,.006);
s('d4-1','3938/1036 = 3,8',3938/1036,.05);
s('d4-2','√(435 · 155) = 260',Math.sqrt(435*155),.5);
s('d4-2','564 − 260 = 304',304);
s('d4-2','0,102 · √304 = 1,78',.102*Math.sqrt(304),.005);
P.t('distanze ioniche',Math.abs(.9+1.19-2.09)<1e-9&&Math.abs(.9+1.67-2.57)<1e-9&&Math.abs(.85+1.26-2.11)<1e-9);
P.fine();
