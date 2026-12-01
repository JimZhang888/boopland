const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), crypto = require('node:crypto');
const root = path.resolve(__dirname, '../..'), previous = path.join(root, '.artifacts/expansion-2026-12');
const plan = JSON.parse(fs.readFileSync(path.join(__dirname, 'plan.json'), 'utf8'));
const context = {window:{}}; vm.runInNewContext(fs.readFileSync(path.join(root, 'gamelist.js'), 'utf8'), context);
if (context.window.GAME_LIST.length !== plan.baseline.total) throw Error('Unexpected baseline catalogue');
const digest = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const baseline = {capturedAt:new Date().toISOString(), entries:JSON.parse(JSON.stringify(context.window.GAME_LIST)), hashes:{}};
for (const file of ['gamelist.js','games.html','i18n.js','analytics.js','games-i18n.js','H5_GAME_RULES.md','AGENTS.md']) baseline.hashes[file] = digest(path.join(root,file));
const walk = dir => fs.readdirSync(dir,{withFileTypes:true}).flatMap(d => d.isDirectory() && !['node_modules','.git','verification','test-results','test-artifacts'].includes(d.name) ? walk(path.join(dir,d.name)) : d.isFile() ? [path.join(dir,d.name)] : []);
for (const game of baseline.entries) for (const file of walk(path.dirname(path.resolve(root,game.path)))) if (/\.(html|css|js|cjs|json|svg)$/.test(file)) baseline.hashes[path.relative(root,file).replaceAll('\\','/')] = digest(file);
fs.writeFileSync(path.join(__dirname,'baseline.json'),JSON.stringify(baseline,null,2));
for (const file of ['verify-expansion.cjs','check-locales.cjs','integrate-catalog.cjs','update-lobby-font.py','lobby-integration.cjs']) {
 let source=fs.readFileSync(path.join(previous,file),'utf8');
 if(file==='verify-expansion.cjs') source=source.replace("for(const key of ['path','cover'])", "if(entry.cover!==`./games/${g.slug}/cover.svg`)fail('illustrated cover is required');\n for(const key of ['path','cover'])");
 if(file==='integrate-catalog.cjs') source=source.replace('All 30 deliveries','All 20 deliveries');
 if(file==='lobby-integration.cjs') source=source.replace("),129,'all 129 records visible to lobby'", "),149,'all 149 records visible to lobby'").replace('newGamesSearchable:30','newGamesSearchable:20');
 fs.writeFileSync(path.join(__dirname,file),source);
}
console.log(JSON.stringify({baseline:baseline.entries.length,protectedFiles:Object.keys(baseline.hashes).length,prepared:5}));
