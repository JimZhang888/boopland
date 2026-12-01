const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..');
const plan=JSON.parse(fs.readFileSync(path.join(__dirname,'plan.json'),'utf8'));
const validation=JSON.parse(fs.readFileSync(path.join(__dirname,'expansion-results.json'),'utf8'));
if(validation.pending.length||validation.errors.length||validation.exitCode!==0||validation.summary?.fail!==0)throw Error('All 30 deliveries and independent tests must pass before integration.');
const file=path.join(root,'gamelist.js'),source=fs.readFileSync(file,'utf8'),ctx={window:{}};vm.runInNewContext(source,ctx);
const list=ctx.window.GAME_LIST,added=[];
for(const g of plan.games){
 const entry=JSON.parse(fs.readFileSync(path.join(root,'games',g.slug,'catalog-entry.json'),'utf8'));
 if(list.some(x=>x.path===entry.path))continue;
 if(list.some(x=>x.title===entry.title))throw Error(`Duplicate title: ${entry.title}`);
 added.push({...entry,order:list.length+added.length+1});
}
const marker='  // 新增示例';
if(!source.includes(marker))throw Error('Catalogue insertion point not found; inspect latest file before editing.');
const newline=source.includes('\r\n')?'\r\n':'\n';
const addition=added.map(g=>JSON.stringify(g,null,2).split('\n').map(l=>'  '+l).join(newline)+','+newline).join('');
const updated=source.replace(marker,addition+marker);
const verify={window:{}};vm.runInNewContext(updated,verify);
if(new Set(verify.window.GAME_LIST.map(x=>x.path)).size!==verify.window.GAME_LIST.length)throw Error('Duplicate catalogue paths');
if(added.length)fs.writeFileSync(file,updated);
console.log(JSON.stringify({added:added.length,total:verify.window.GAME_LIST.length}));
