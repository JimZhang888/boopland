const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),baseline=JSON.parse(fs.readFileSync(path.join(__dirname,'baseline.json'),'utf8'));
const concurrent=JSON.parse(fs.readFileSync(path.join(__dirname,'concurrent-work.json'),'utf8')).games;
const externalFile=file=>concurrent.some(g=>file.startsWith(`games/${g.slug}/`));
const externalPath=file=>concurrent.some(g=>file===`./games/${g.slug}/index.html`);
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),changed=[];
for(const [file,expected] of Object.entries(baseline.hashes)){
 if(['gamelist.js','games.html'].includes(file))continue;
 if(!fs.existsSync(path.join(root,file))||hash(path.join(root,file))!==expected)changed.push(file);
}
const context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'gamelist.js'),'utf8'),context);
const catalogueChanges=[];for(const old of baseline.entries){try{assert.deepEqual(JSON.parse(JSON.stringify(context.window.GAME_LIST.find(e=>e.path===old.path))),old);}catch{catalogueChanges.push(old.path);}}
const unexpectedChanges=changed.filter(file=>!externalFile(file)),unexpectedCatalogueChanges=catalogueChanges.filter(file=>!externalPath(file));
const report={checkedAt:new Date().toISOString(),status:unexpectedChanges.length||unexpectedCatalogueChanges.length?'changed':'passed',protectedFiles:Object.keys(baseline.hashes).filter(file=>!['gamelist.js','games.html'].includes(file)&&!externalFile(file)).length,originalEntries:baseline.entries.length,concurrentChanges:changed.filter(externalFile),changed,catalogueChanges,unexpectedChanges,unexpectedCatalogueChanges,concurrentWork:concurrent};
fs.writeFileSync(path.join(__dirname,'baseline-protection.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(report.status!=='passed')process.exitCode=1;
