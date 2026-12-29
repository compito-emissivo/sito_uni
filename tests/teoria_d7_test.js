/* Conti della teoria, Blocco 3, dispensa 7: rifatti qui e confrontati con quello che c'è scritto nella pagina. */
var P = require('./teoria_comune.js').prova('chimica','b3'), s = P.scritto;
/* n.o. incognito: (carica - somma degli altri)/quanti */
function x(carica, altri, n) { return (carica - altri.reduce(function (a, b) { return a + b[0] * b[1]; }, 0)) / n; }
P.t('Na2SO4, PO4 3-, K2Cr2O7', x(0,[[2,1],[4,-2]],1)===6 && x(-3,[[4,-2]],1)===5 && x(0,[[2,1],[7,-2]],2)===6);
P.t('H2O2, KO2', x(0,[[2,1]],2)===-1 && x(0,[[1,1]],2)===-.5);
P.t('MnO4-, NH4+, HClO', x(-1,[[4,-2]],1)===7 && x(1,[[4,1]],1)===-3 && x(0,[[1,1],[1,-2]],1)===1);
P.t('C3H8 e pentani', x(0,[[8,1]],3)===(-3-2-3)/3 && x(0,[[12,1]],5)===(-3-2-2-2-3)/5 && (-3*4)/5===-12/5 && -3-3-3-2-1===-12);
P.t('etanolo: media -2 da -3 e -1', x(0,[[6,1],[1,-2]],2)===-2 && (-3-1)/2===-2);
s('d7-2','4 − 2 = +2',2); s('d7-2','6 − 8 = −2',-2);
P.fine();
