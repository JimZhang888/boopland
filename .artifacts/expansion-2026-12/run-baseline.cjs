const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const cp = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const freezePath = path.join(__dirname, 'baseline-snapshot.json');
const resultPath = path.join(__dirname, 'baseline-results.json');
const logPath = path.join(__dirname, 'baseline-tests.tap');
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}
function relative(p) { return path.relative(root, p).replaceAll('\\', '/'); }
let snapshot;
if (fs.existsSync(freezePath)) snapshot = JSON.parse(fs.readFileSync(freezePath, 'utf8'));
else {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'gamelist.js'), 'utf8'), sandbox);
  const games = JSON.parse(JSON.stringify(sandbox.window.GAME_LIST));
  const tests = games.flatMap(g => walk(path.dirname(path.join(root, g.path))).filter(p => /\.test\.(?:cjs|js)$/.test(p)).map(p => ({
    path: relative(p), title: g.title, game: g.path.split('/')[2],
    format: /(?:require\(['"]node:test['"]\)|from\s*['"]node:test['"])/.test(fs.readFileSync(p, 'utf8')) ? 'node:test' : 'assert-script'
  })));
  snapshot = { frozenAt: new Date().toISOString(), games, tests };
  fs.writeFileSync(freezePath, JSON.stringify(snapshot, null, 2));
}
const registered = snapshot.games;
const paths = registered.map(g => g.path);
const titles = registered.map(g => g.title);
const counts = registered.reduce((a, g) => { a[g.category] = (a[g.category] || 0) + 1; return a; }, {});
const results = {
  snapshotAt: snapshot.frozenAt, startedAt: new Date().toISOString(), status: 'running',
  gameCount: registered.length, categoryCounts: counts,
  testFiles: snapshot.tests.length,
  nodeTestFiles: snapshot.tests.filter(x => x.format === 'node:test').length,
  assertScriptFiles: snapshot.tests.filter(x => x.format === 'assert-script').length,
  gamesWithTestFiles: new Set(snapshot.tests.map(x => x.game)).size,
  gamesWithoutTestFiles: registered.filter(g => !snapshot.tests.some(t => t.game === g.path.split('/')[2])).map(g => ({title:g.title,path:g.path})),
  integrity: {
    missingEntries: registered.filter(g => !fs.existsSync(path.join(root, g.path))),
    duplicatePaths: paths.filter((x, i) => paths.indexOf(x) !== i),
    duplicateTitles: titles.filter((x, i) => titles.indexOf(x) !== i),
    invalidPaths: paths.filter(x => !/^\.\/games\/[a-z0-9-]+\/index\.html$/.test(x)),
    invalidCategories: registered.filter(g => !['休闲','益智','解谜','动作','策略','棋牌'].includes(g.category))
  },
  limitations: ['Existing automated tests only: not exhaustive proofs of bug-free gameplay.', 'No browser/visual/touch/device checks are claimed by this baseline run.', 'Plain assert scripts are counted separately; Node TAP reports each such file as one subtest, not as a known count of assertions.'],
  tests: snapshot.tests
};
fs.writeFileSync(resultPath, JSON.stringify(results, null, 2));
console.log(JSON.stringify({games:results.gameCount,testFiles:results.testFiles,nodeTestFiles:results.nodeTestFiles,assertScriptFiles:results.assertScriptFiles,gamesWithTestFiles:results.gamesWithTestFiles,untested:results.gamesWithoutTestFiles,integrity:results.integrity},null,2));
const args = ['--test', '--test-concurrency=2', '--test-timeout=120000', '--test-reporter=tap', ...snapshot.tests.map(t => t.path)];
results.command = ['node', ...args];
const log = fs.openSync(logPath, 'w');
const child = cp.spawn(process.execPath, args, {cwd:root, windowsHide:true, stdio:['ignore',log,log]});
const timeout = setTimeout(() => child.kill(), 600000);
child.on('exit', (code, signal) => {
  clearTimeout(timeout);
  fs.closeSync(log);
  const output = fs.readFileSync(logPath,'utf8');
  results.finishedAt = new Date().toISOString();
  results.exitCode = code; results.signal = signal;
  results.status = code === 0 ? 'passed' : 'failed';
  results.tapSummary = {};
  for (const key of ['tests','suites','pass','fail','cancelled','skipped','todo','duration_ms']) {
    const m = output.match(new RegExp('^# '+key+' ([\\d.]+)$','m'));
    if (m) results.tapSummary[key] = Number(m[1]);
  }
  results.failedTestNames = [...output.matchAll(/^not ok \d+ - (.+)$/gm)].map(x => x[1]);
  fs.writeFileSync(resultPath, JSON.stringify(results,null,2));
  console.log(JSON.stringify({status:results.status,exitCode:code,signal,tapSummary:results.tapSummary,failedTestNames:results.failedTestNames},null,2));
  process.exitCode = code || (signal ? 1 : 0);
});
