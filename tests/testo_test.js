/* SITO.testo: pedici ed esponenti veri nei quesiti, senza lasciar passare tag. */
global.window = global;
var fs = require('fs'), path = require('path'), vm = require('vm'), R0 = path.join(__dirname, '..');
fs.readFileSync(path.join(R0, 'index.html'), 'utf8').replace(/src="([^"]+)"/g, function (m, s) { if (/^materie|registro|testo/.test(s)) vm.runInThisContext(fs.readFileSync(path.join(R0, s), 'utf8'), s); });
var ok = 0, ko = 0;
function t(a, b) { var r = SITO.testo(a).replace(/<sub>/g, '⟦').replace(/<\/sub>/g, '⟧').replace(/<sup>/g, '⟪').replace(/<\/sup>/g, '⟫'); if (r === b) ok++; else { ko++; console.log('FAIL ' + a + ' → ' + r + ' invece di ' + b); } }
t('ρ₁e^{iθ₁}·e^{−i(a + b)/2}', 'ρ₁e⟪iθ₁⟫·e⟪−i(a + b)/2⟫'); t('m_F,E(A)·m_E,D(B)', 'm⟦F,E⟧(A)·m⟦E,D⟧(B)'); t('m_F′,E′(A)', 'm⟦F′,E′⟧(A)'); t('[x]_F, [x]_E', '[x]⟦F⟧, [x]⟦E⟧');
t('x_{t}c_t, M_{s×t}(R), M_s×t(R)', 'x⟦t⟧c⟦t⟧, M⟦s×t⟧(R), M⟦s×t⟧(R)'); t('a^λb^λ e R^t', 'a⟪λ⟫b⟪λ⟫ e R⟪t⟫'); t('x_{k−1} ≤ x_k', 'x⟦k−1⟧ ≤ x⟦k⟧'); t('0_V = 0, Γ_f', '0⟦V⟧ = 0, Γ⟦f⟧'); t('u_{t−r}}', 'u⟦t−r⟧}');
t('v₀e^(−kt)) e e^(√(g/L)·t)', 'v₀e⟪−kt⟫) e e⟪√(g/L)·t⟫'); t('v_med = v_y/g + V_PΔT', 'v⟦med⟧ = v⟦y⟧/g + V⟦P⟧ΔT'); t('v_P/S = v_P/T + v_T/S', 'v⟦P/S⟧ = v⟦P/T⟧ + v⟦T/S⟧'); t('v_pioggia/auto', 'v⟦pioggia/auto⟧'); t('ω_Rt e V_G²t²', 'ω⟦R⟧t e V⟦G⟧²t²'); t('V_P/(M + m)', 'V⟦P⟧/(M + m)'); t('x_CM, T_AB, m_A)', 'x⟦CM⟧, T⟦AB⟧, m⟦A⟧)');
t('P_CO₂ = x·P_T/3, P_B/P', 'P⟦CO₂⟧ = x·P⟦T⟧/3, P⟦B⟧/P'); t('K = (RT)^Δn, 10^−3, ΔH_vap·R', 'K = (RT)⟪Δn⟫, 10⟪−3⟫, ΔH⟦vap⟧·R'); t('v_X/v_H₂ = √(M_H₂/M_X)', 'v⟦X⟧/v⟦H₂⟧ = √(M⟦H₂⟧/M⟦X⟧)'); t('P°_A', 'P°⟦A⟧'); t('v_σ(1)', 'v⟦σ⟧(1)'); t('v_m′', 'v⟦m′⟧');
t('a < b & <b>x_1</b>', 'a &lt; b &amp; &lt;b&gt;x⟦1⟧&lt;/b&gt;');
/* in tutto il sito non devono restare _ e ^ grezzi */
var resti = {};
SITO.materie.forEach(function (m) { m.blocchi.forEach(function (b) {
 var T = []; Object.keys(b.testi).forEach(function (i) { T.push(b.testi[i].t); }); Object.keys(b.risposte).forEach(function (i) { T.push(b.risposte[i]); });
 Object.keys(b.quesiti).forEach(function (i) { var q = b.quesiti[i]; T.push(q.t, q.f || ''); q.o.forEach(function (o) { T.push(o); }); });
 T.forEach(function (s) { (SITO.testo(s).match(/.{0,8}[_^].{0,8}/g) || []).forEach(function (x) { resti[x] = b.id; }); });
}); });
if (Object.keys(resti).length) { ko++; console.log('FAIL notazione rimasta grezza: ' + JSON.stringify(resti)); } else ok++;
console.log(ok + ' superati, ' + ko + ' falliti'); process.exitCode = ko ? 1 : 0;
