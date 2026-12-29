/* Conti della teoria, Blocco 1, dispensa 2: rifatti qui e confrontati con quello che c'è scritto nella pagina. */
var P = require('./teoria_comune.js').prova('chimica','b1'), s = P.scritto;
var h=6.626e-34,hc=h*2.998e8,E0=2.179e-18;
s('d2a-1','= 4,97 · 10⁻¹⁹',hc/400e-9,1e-21);
s('d2a-1','= 2,84 · 10⁻¹⁹',hc/700e-9,1e-21);
s('d2a-2','= 3,03 · 10⁻¹⁹',E0*(1/4-1/9),1e-21);
s('d2a-2','Circa 656',hc/(E0*(1/4-1/9))*1e9,1);
s('d2a-2','= 5,8 · 10⁵',h/(4*Math.PI*9.109e-31*1e-10),1e4);
s('d2a-2','= 5,3 · 10⁻²⁹',h/(4*Math.PI*.01*1e-4),1e-30);
s('d2a-2','Il primo è 10,2',13.6*(1-1/4),.01);
s('d2a-2','il secondo 1,89',13.6*(1/4-1/9),.01);
s('d2b-2','= 1,26',2*Math.sqrt(5.4/13.6),.005);
/* massimi delle curve disegnate in d2b-1 */
function mass(f,a,b){var m=a,x;for(x=a;x<=b;x+=.001)if(f(x)>f(m))m=x;return m;}
P.t('1s: massimo a 1',Math.abs(mass(function(r){return r*r*Math.exp(-2*r)},0,8)-1)<.01);
P.t('2s: massimo grande a 5,24',Math.abs(mass(function(r){return r*r*Math.pow(2-r,2)*Math.exp(-r)},0,14)-5.236)<.01);
P.t('2p: massimo a 4',Math.abs(mass(function(r){return Math.pow(r,4)*Math.exp(-r)},0,14)-4)<.01);
/* ordine n + l contro quello scritto */
var o=[];for(var n=1;n<8;n++)for(var l=0;l<Math.min(n,4);l++)o.push([n+l,n,n+'spdf'[l]]);o.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});
P.t('ordine di riempimento',o.slice(0,16).map(function(z){return z[2]}).join(' ')==='1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p 7s');
P.fine();
