/* Esegue tutti i test: node tests/run.js */
var cp = require('child_process'), path = require('path'), fs = require('fs');
var files = fs.readdirSync(__dirname).filter(function (f) { return /_test\.js$/.test(f); }).sort(), fail = 0;
files.forEach(function (f) {
 var r = cp.spawnSync(process.execPath, [path.join(__dirname, f)], { encoding: 'utf8' });
 var out = (r.stdout || '') + (r.stderr || ''), last = out.trim().split('\n').pop();
 out.split('\n').filter(function (l) { return /^FAIL|Error/.test(l); }).forEach(function (l) { console.log('  ' + l); });
 console.log((r.status === 0 ? 'OK   ' : 'KO   ') + f + ' · ' + last);
 if (r.status !== 0) fail++;
});
process.exitCode = fail ? 1 : 0;
