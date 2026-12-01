'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const read=name=>JSON.parse(fs.readFileSync(path.join(__dirname,name),'utf8'));
const root=path.resolve(__dirname,'../..'),plan=read('plan.json'),context={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'gamelist.js'),'utf8'),context);
const catalogue=JSON.parse(JSON.stringify(context.window.GAME_LIST)),errors=[],checks=[],hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
function check(label,fn){try{fn();checks.push({label,status:'passed'});}catch(e){errors.push({label,message:e.message});}}
check('149 unique registered games and no orphan entry pages',()=>{
 assert.equal(catalogue.length,149);assert.equal(new Set(catalogue.map(g=>g.path)).size,149);
 const dirs=fs.readdirSync(path.join(root,'games'),{withFileTypes:true}).filter(d=>d.isDirectory()&&fs.existsSync(path.join(root,'games',d.name,'index.html'))).map(d=>d.name).sort();
 assert.deepEqual(catalogue.map(g=>g.path.split('/')[2]).sort(),dirs);
});
check('20 completed deliveries integrated in assigned order',()=>{
 assert.equal(plan.games.length,20);
 for(const [i,g] of plan.games.entries()){
  assert.equal(read(`../../games/${g.slug}/delivery.json`).status,'complete');
  const entry=catalogue.find(e=>e.path===`./games/${g.slug}/index.html`);
  assert(entry,g.slug);assert.equal(entry.order,130+i);assert.equal(entry.category,g.category);
  assert.deepEqual(entry,{...read(`../../games/${g.slug}/catalog-entry.json`),order:130+i});
 }
});
check('combined game test suites pass on unchanged sources',()=>{
 const r=read('expansion-results.json');assert.equal(r.completed,20);assert.deepEqual(r.pending,[]);assert.deepEqual(r.errors,[]);assert.equal(r.exitCode,0);assert.equal(r.summary.fail,0);assert.equal(r.summary.cancelled,0);assert.equal(r.summary.skipped,0);assert.equal(r.summary.pass,r.summary.tests);assert.equal(r.sourcesUnchanged,true);
 assert.equal(Object.keys(r.testedSources).length,20);
 assert.equal(r.standaloneBrowser.length,3);for(const g of r.standaloneBrowser){assert.equal(g.exitCode,0);assert(g.evidence);}
 for(const sources of Object.values(r.testedSources))for(const [file,expected] of Object.entries(sources))assert.equal(hash(path.join(root,file)),expected,`tested source changed: ${file}`);
});
check('20 language dictionaries and all eight locale keys verified',()=>{
 const r=read('locale-results.json');assert.equal(r.results.filter(x=>x.status==='passed').length,20);assert.deepEqual(r.errors,[]);assert.deepEqual(r.unverified,[]);
});
check('100 browser malformed-storage entry checks pass on current sources',()=>{
 const r=read('storage-results.json');assert.equal(r.status,'passed');assert.equal(r.games.length,20);assert.deepEqual(r.errors,[]);assert.deepEqual(r.unverified,[]);assert.deepEqual(r.pending,[]);
 const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()&&!['verification','test-results','test-artifacts','node_modules','qa'].includes(e.name)?walk(path.join(dir,e.name)):e.isFile()?[path.join(dir,e.name)]:[]);
 for(const g of r.games){assert.equal(g.checks.length,5);assert.deepEqual(g.errors,[]);assert(g.keys.length);
  const files=walk(path.join(root,'games',g.slug)).filter(f=>/\.(js|html|css)$/.test(f)&&!/(?:test|verify|audit|smoke)/i.test(path.basename(f))).sort();
  const fp=crypto.createHash('sha256').update(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')).digest('hex');assert.equal(g.sourceFingerprint,fp,`${g.slug}: storage source changed`);
 }
});
check('independent rule reviews cover all 20 games and resolve every confirmed finding',()=>{
 const a=read('rule-review-a.json'),b=read('rule-review-b.json'),support=read('review-support.json'),reviewed=new Set();
 for(const g of plan.games.filter(g=>g.number<=10&&![8,9].includes(g.number))){
  const r=a.reviews[g.slug];assert(r&&/^complete-/.test(r.status),`${g.slug}: rule review incomplete`);assert.equal(r.productionSourceUnchanged,true);
  const snap=read(`rule-review-a-snapshots/${g.slug}/${r.revision}/review-snapshot.json`);
  for(const file of snap.manifest)assert.equal(hash(path.join(root,'games',g.slug,file.name)),file.sha256,`${g.slug}: rule source changed ${file.name}`);
  reviewed.add(g.slug);
 }
 for(const f of a.findings)assert.equal(f.status,'resolved',`${f.id}: unresolved`);
 assert.equal(b.status,'complete');assert.equal(b.summary.unresolvedBugs,0);assert.equal(b.games.length,10);
 for(const g of b.games){assert.equal(g.status,'passed');for(const [file,expected] of Object.entries(g.source.sha256))assert.equal(hash(path.join(root,'games',g.slug,file)),expected,`${g.slug}: review source changed ${file}`);for(const f of g.findings.filter(f=>f.confirmed))assert.equal(f.resolution,'verified_fixed');reviewed.add(g.slug);}
 assert.equal(support.status,'complete');assert.equal(support.summary.unresolvedBugs,0);assert.equal(support.games.length,2);
 for(const g of support.games){assert.equal(g.status,'passed');assert.equal(hash(path.join(root,'games',g.slug,'engine.js')),g.source.engineSha256);for(const f of g.findings)assert.equal(f.resolution,'verified_fixed');reviewed.add(g.slug);}
 assert.deepEqual([...reviewed].sort(),plan.games.map(g=>g.slug).sort());
});
check('120 independent browser scenarios, rotations, real inputs and visual review pass',()=>{
 const r=read('ux-acceptance.json'),raw=read('ux-results.json'),{fingerprint}=require('./ux-audit.cjs');
 assert.equal(r.complete,true);assert.deepEqual(r.issues,[]);assert.equal(r.summary.passedGames,20);assert.equal(r.summary.scenarios,120);assert.equal(r.summary.verifiedGameplayScenarios,120);assert.equal(r.summary.pageErrors,0);assert.equal(r.summary.resourceFailures,0);assert.equal(r.summary.unresolvedCandidates,0);assert.equal(r.summary.confirmedProductDefects,0);assert.equal(raw.acceptance.complete,true);assert(!raw.error);
 for(const g of r.games){assert.equal(g.passed,true);assert.equal(g.sourceFingerprint,fingerprint(g.slug),`${g.slug}: browser source changed`);}
});
check('40 lobby round trips and eight-language searches pass',()=>{
 const r=read('lobby-results.json');assert.equal(r.routes.length,40);assert.equal(r.locales.length,8);assert.deepEqual(r.errors,[]);
 for(const g of plan.games)for(const protocol of ['file','http'])assert(r.routes.some(x=>x.slug===g.slug&&x.protocol===protocol&&x.enter&&x.back&&x.language));
 for(const lang of r.locales)assert.equal(lang.newGamesSearchable,20);
});
check('font subsets contain all source-supported lobby text',()=>{assert.equal(read('font-results.json').missingSupportedGlyphs,0);});
check('all 149 covers exist and 20 original illustrations render in the lobby',()=>{
 for(const g of catalogue){assert(g.cover);assert(fs.existsSync(path.resolve(root,g.cover)));}
 const r=read('covers/verification.json'),visual=read('covers/visual-review.json');assert.equal(r.status,'passed');assert.equal(r.static.length,20);assert.equal(r.renders.length,20);assert.equal(r.lobby.length,80);assert.deepEqual(r.errors,[]);assert.equal(visual.status,'passed');assert.equal(visual.games.length,20);
 for(const g of r.static)assert.equal(hash(path.resolve(root,g.path)),g.sha256,`${g.slug}: cover source changed`);
});
check('existing catalogue and unrelated files preserved, with concurrent work recorded',()=>{
 const r=read('baseline-protection.json');assert.equal(r.status,'passed');assert.deepEqual(r.unexpectedChanges,[]);assert.deepEqual(r.unexpectedCatalogueChanges,[]);assert.equal(r.originalEntries,129);
 for(const old of read('catalog-before-integration.json').entries)assert.deepEqual(catalogue.find(e=>e.path===old.path),old);
});
const report={checkedAt:new Date().toISOString(),status:errors.length?'failed':'passed',games:catalogue.length,newGames:20,categories:Object.fromEntries(['休闲','益智','解谜','动作','策略','棋牌'].map(c=>[c,catalogue.filter(g=>g.category===c).length])),checks,errors,limits:['Only the 20 added games receive this combined test run; independent work in two old games is preserved and tracked separately.','Automated legal campaigns do not measure human session duration or exhaust every possible action sequence.','Browser evidence uses installed Chrome with desktop and touch/viewport emulation, not physical phones or every browser.']};
fs.writeFileSync(path.join(__dirname,'final-acceptance.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));if(errors.length)process.exitCode=1;
