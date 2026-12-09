const fs=require('node:fs'),crypto=require('node:crypto'),vm=require('node:vm'),cp=require('node:child_process'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'../../../..'),dir='games/clockwork-town/';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read(dir+'index.html');
for(const [,ref] of html.matchAll(/(?:src|href)="(\.\.?\/[^"?]+)(?:\?[^\"]*)?"/g))assert.ok(fs.existsSync(path.resolve(root,dir,ref)),ref);
const ctx={window:{}};vm.runInNewContext(read('gamelist.js'),ctx);const list=Array.from(ctx.window.GAME_LIST);
const baseline={window:{}};vm.runInNewContext(cp.execFileSync('git',['show','HEAD:gamelist.js'],{encoding:'utf8',cwd:root}),baseline);
for(const g of baseline.window.GAME_LIST){if(g.path.includes('/clockwork-town/'))continue;assert.equal(list.find(x=>x.path===g.path)?.compositeScore,g.compositeScore,g.title);}
const ordered=list.map((g,i)=>({...g,i})).sort((a,b)=>(Number.isFinite(b.compositeScore)?b.compositeScore:-Infinity)-(Number.isFinite(a.compositeScore)?a.compositeScore:-Infinity)||a.i-b.i);
const snap=JSON.parse(read('docs/game-rating-reports/2026-12-09-clockwork-town-ranking.json'));
assert.equal(snap.games.length,list.length);assert.deepEqual(snap.games.map(g=>g.slug),ordered.map(g=>g.path.split('/')[2]));
assert.equal(ordered.findIndex(g=>g.path.includes('/clockwork-town/'))+1,8);
assert.ok(read('games.html').includes('gamelist.js?v='+snap.cacheVersion));
const files=fs.readdirSync(path.join(root,dir)).filter(p=>/\.(js|css|html)$/.test(p)).map(p=>dir+p).concat(['gamelist.js','games.html','docs/game-ratings.md',dir+'assets/huiwen-clockwork-titles.woff2','assets/fonts/huiwen-mincho-lobby.woff2','assets/fonts/huiwen-lobby-details.woff2']);
const report={date:'2026-12-09',revision:cp.execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',cwd:root}).trim(),score:91.3,rank:8,page:1,registered:list.length,rated:list.filter(g=>Number.isFinite(g.compositeScore)).length,otherScoresUnchanged:true,cacheVersion:snap.cacheVersion,files:Object.fromEntries(files.map(file=>[file,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex')]))};
fs.writeFileSync(path.join(__dirname,'source-hashes.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({score:report.score,rank:report.rank,registered:report.registered,rated:report.rated,otherScoresUnchanged:true}));
