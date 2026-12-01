const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..');
const plan=JSON.parse(fs.readFileSync(path.join(__dirname,'plan.json'),'utf8'));
const validation=JSON.parse(fs.readFileSync(path.join(__dirname,'expansion-results.json'),'utf8'));
if(validation.pending.length||validation.errors.length||validation.exitCode!==0||validation.summary?.fail!==0)throw Error('All 20 deliveries and independent tests must pass before integration.');
const file=path.join(root,'gamelist.js'),source=fs.readFileSync(file,'utf8'),ctx={window:{}};vm.runInNewContext(source,ctx);
const list=ctx.window.GAME_LIST,added=[];
const baseline=JSON.parse(fs.readFileSync(path.join(__dirname,'baseline.json'),'utf8'));
const assert=require('node:assert/strict');
const concurrent=JSON.parse(fs.readFileSync(path.join(__dirname,'concurrent-work.json'),'utf8')).games;
for(const old of baseline.entries){const current=list.find(e=>e.path===old.path);assert(current,'Existing game must remain registered');if(!concurrent.some(g=>old.path===`./games/${g.slug}/index.html`))assert.deepEqual(JSON.parse(JSON.stringify(current)),old,'Existing catalogue entries must be preserved');}
const beforeFile=path.join(__dirname,'catalog-before-integration.json');if(!fs.existsSync(beforeFile))fs.writeFileSync(beforeFile,JSON.stringify({entries:JSON.parse(JSON.stringify(list)),sourceSha256:require('node:crypto').createHash('sha256').update(source).digest('hex')},null,2));
for(const g of plan.games){
 const entry=JSON.parse(fs.readFileSync(path.join(root,'games',g.slug,'catalog-entry.json'),'utf8'));
 if(list.some(x=>x.path===entry.path))continue;
 if(list.some(x=>x.title===entry.title))throw Error(`Duplicate title: ${entry.title}`);
 if(entry.cover!==`./games/${g.slug}/cover.svg`||!fs.existsSync(path.resolve(root,entry.cover)))throw Error(`Illustrated cover missing: ${g.slug}`);
 added.push({...entry,order:list.length+added.length+1});
}
const marker='  // 新增示例';
if(!source.includes(marker))throw Error('Catalogue insertion point not found; inspect latest file before editing.');
const newline=source.includes('\r\n')?'\r\n':'\n';
const addition=added.map(g=>JSON.stringify(g,null,2).split('\n').map(l=>'  '+l).join(newline)+','+newline).join('');
const updated=source.replace(marker,addition+marker);
const verify={window:{}};vm.runInNewContext(updated,verify);
for(const existing of list)assert.deepEqual(JSON.parse(JSON.stringify(verify.window.GAME_LIST.find(e=>e.path===existing.path))),JSON.parse(JSON.stringify(existing)),'Append must retain every current catalogue record');
if(new Set(verify.window.GAME_LIST.map(x=>x.path)).size!==verify.window.GAME_LIST.length)throw Error('Duplicate catalogue paths');
if(added.length)fs.writeFileSync(file,updated);
assert.equal(verify.window.GAME_LIST.length,149,'Exactly 20 games added');
const htmlFile=path.join(root,'games.html'),html=fs.readFileSync(htmlFile,'utf8');
const hash=require('node:crypto').createHash('sha256').update(updated).digest('hex').slice(0,12);
assert(/\.\/gamelist\.js\?v=[^"']+/.test(html),'Expected existing catalogue cache key');
fs.writeFileSync(htmlFile,html.replace(/\.\/gamelist\.js\?v=[^"']+/,`./gamelist.js?v=${hash}`));
console.log(JSON.stringify({added:added.length,total:verify.window.GAME_LIST.length}));
