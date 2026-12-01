const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=path.join(__dirname,'covers');fs.mkdirSync(out,{recursive:true});
const plan=JSON.parse(fs.readFileSync(path.join(__dirname,'plan.json'),'utf8'));
const file=path.join(root,'gamelist.js'),source=fs.readFileSync(file,'utf8'),context={window:{}};
vm.runInNewContext(source,context);
const entries=JSON.parse(JSON.stringify(context.window.GAME_LIST));
const beforeFile=path.join(out,'catalog-before.json');
if(!fs.existsSync(beforeFile))fs.writeFileSync(beforeFile,JSON.stringify({capturedAt:new Date().toISOString(),entries},null,2));
const missing=plan.games.filter(g=>!entries.find(e=>e.path===`./games/${g.slug}/index.html`)?.cover);
if(process.argv.includes('--snapshot')){console.log(JSON.stringify({total:entries.length,newGames:plan.games.length,missing:missing.map(g=>g.slug)}));process.exit(0);}
let updated=source;const changed=[];
// Validate the entire batch before touching the shared catalogue.
for(const game of plan.games){
 const cover=`./games/${game.slug}/cover.svg`,svg=fs.readFileSync(path.resolve(root,cover),'utf8');
 assert(/<svg\b/.test(svg)&&/<(?:path|rect|circle|ellipse|polygon)\b/.test(svg),`${game.slug}: missing illustration`);
 assert(!/<(?:script|foreignObject|iframe)\b|(?:href|src)\s*=\s*["'](?:https?:|\/\/|data:)/i.test(svg),`${game.slug}: cover must be self-contained SVG`);
 const entry=entries.find(e=>e.path===`./games/${game.slug}/index.html`);assert(entry,`missing game ${game.slug}`);
 if(entry.cover){assert.equal(entry.cover,cover);continue;}
 const needle=`"path": "${entry.path}",`;assert.equal(updated.split(needle).length,2,`${game.slug}: unique source entry`);
 const newline=source.includes('\r\n')?'\r\n':'\n';updated=updated.replace(needle,needle+newline+`    "cover": "${cover}",`);changed.push(game.slug);
}
const check={window:{}};vm.runInNewContext(updated,check);assert.equal(check.window.GAME_LIST.length,entries.length);
if(updated!==source)fs.writeFileSync(file,updated);
for(const game of plan.games){
 const catalogFile=path.join(root,'games',game.slug,'catalog-entry.json'),catalog=JSON.parse(fs.readFileSync(catalogFile,'utf8'));
 const cover=`./games/${game.slug}/cover.svg`;
 if(catalog.cover!==cover){catalog.cover=cover;fs.writeFileSync(catalogFile,JSON.stringify(catalog,null,2)+'\n');}
}
const digest=crypto.createHash('sha256').update(updated).digest('hex').slice(0,12);
const lobbyFile=path.join(root,'games.html'),lobby=fs.readFileSync(lobbyFile,'utf8');
assert(/\.\/gamelist\.js(?:\?v=[^"']+)?/.test(lobby),'lobby list script exists');
const newLobby=lobby.replace(/\.\/gamelist\.js(?:\?v=[^"']+)?/,`./gamelist.js?v=${digest}`);
if(newLobby!==lobby)fs.writeFileSync(lobbyFile,newLobby);
const original=JSON.parse(fs.readFileSync(beforeFile,'utf8'));
const supplied=plan.games.filter(g=>!original.entries.find(e=>e.path===`./games/${g.slug}/index.html`)?.cover).map(g=>g.slug);
const report={updatedAt:new Date().toISOString(),added:supplied.length,changedThisRun:changed.length,slugs:supplied,totalNewCovers:plan.games.length,totalGames:entries.length,catalogVersion:digest};
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const gallery=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>30 款新增游戏封面</title><style>*{box-sizing:border-box}body{margin:0;padding:36px;background:#f5f3eb;color:#424c40;font:15px/1.6 "Segoe UI","Microsoft YaHei",sans-serif}h1{font:32px KaiTi,serif;margin:0 0 8px}p{margin:0 0 28px;color:#68715f}main{max-width:1500px;margin:auto}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}a{display:block;color:inherit;text-decoration:none;background:#fffef7;border:1px solid #d2d5c7;padding:12px;border-radius:6px;box-shadow:2px 3px #424c4008}img{display:block;width:100%;aspect-ratio:1.65;object-fit:cover;background:#dce5d8}h2{font:23px KaiTi,serif;margin:12px 4px 4px}small{display:block;margin:0 4px;color:#737c6d}@media(max-width:700px){body{padding:16px}.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}h2{font-size:20px}}</style><main><h1>30 款新增游戏封面</h1><p>按游戏玩法分别绘制，点击图片可进入游戏。</p><div class="grid">${plan.games.map(g=>`<a href="../../../games/${g.slug}/index.html?lang=zh-CN"><img src="../../../games/${g.slug}/cover.svg" alt="${escape(g.title)}"><h2>${escape(g.title)}</h2><small>${escape(g.category)}</small></a>`).join('')}</div></main></html>`;
fs.writeFileSync(path.join(out,'index.html'),gallery);
fs.writeFileSync(path.join(out,'integration.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
