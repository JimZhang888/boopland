const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=name=>JSON.parse(fs.readFileSync(path.join(__dirname,name),'utf8'));
const root=path.resolve(__dirname,'../..'),plan=read('plan.json'),context={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'gamelist.js'),'utf8'),context);
const games=context.window.GAME_LIST,errors=[],checks=[];
function check(label,fn){try{fn();checks.push({label,status:'passed'});}catch(e){errors.push({label,message:e.message});}}
check('129 unique registered games and no orphan entry pages',()=>{
 assert.equal(games.length,129);assert.equal(new Set(games.map(g=>g.path)).size,129);
 const directories=fs.readdirSync(path.join(root,'games'),{withFileTypes:true}).filter(d=>d.isDirectory()&&fs.existsSync(path.join(root,'games',d.name,'index.html'))).map(d=>d.name).sort();
 assert.deepEqual(Array.from(games,g=>g.path.split('/')[2]).sort(),directories);
});
check('all 30 deliveries integrated',()=>{for(const g of plan.games){assert(games.some(e=>e.path===`./games/${g.slug}/index.html`));assert.equal(JSON.parse(fs.readFileSync(path.join(root,'games',g.slug,'delivery.json'),'utf8')).status,'complete');}});
check('original game test suites passed',()=>{assert.equal(read('baseline-results.json').status,'passed');assert.equal(read('gap-results.json').status,'passed');});
check('new game full test suite and static checks passed',()=>{const r=read('expansion-results.json');assert.equal(r.completed,30);assert.deepEqual(r.pending,[]);assert.deepEqual(r.errors,[]);assert.equal(r.exitCode,0);assert.equal(r.summary.fail,0);assert.equal(r.summary.pass,r.summary.tests);});
check('all language dictionaries passed',()=>{const r=read('locale-results.json');assert.equal(r.results.filter(x=>x.status==='passed').length,30);assert.deepEqual(r.errors,[]);});
check('99 original and 30 new browser loads passed; scroll exceptions independently verified',()=>{
 for(const mode of ['baseline','new']){
  const r=read(`browser-${mode}.json`);assert.equal(r.games.length,mode==='baseline'?99:30);
  const verified=mode==='baseline'?new Set(read('scroll-review.json').filter(c=>c.controlReachable&&c.backRemainsVisible&&c.rootScrollY===0).map(c=>c.slug)):new Set(read('new-scroll-review.json').cases.filter(c=>c.optionInteractive&&c.startAndBackFixed&&c.realTouchStart&&c.rootScrollY===0).map(c=>c.slug));
  for(const game of r.games){
   assert(!game.error,`${game.slug}: ${game.error}`);assert.deepEqual(game.pageErrors,[]);assert.deepEqual(game.resourceErrors,[]);
   for(const c of game.checks){assert(c.overflowX<=1&&c.overflowY<=1,`${game.slug}: document overflow`);assert.equal(c.emptyCanvases,0);assert.deepEqual(c.untranslatedKeys,[]);
    if(c.offscreenControls.length){assert(verified.has(game.slug),`${game.slug}: unreviewed offscreen control`);if(mode==='new')for(const e of c.offscreenControls)assert(e.text==='seed-input'||e.text==='setup-seed'||/三局手记/.test(e.text),`${game.slug}: unreviewed ${e.text}`);}
   }
  }
 }
});
check('60 lobby round trips and eight language searches passed',()=>{const r=read('lobby-results.json');assert.equal(r.routes.length,60);assert.equal(r.locales.length,8);assert.deepEqual(r.errors,[]);});
check('font subsets contain all needed source-supported characters',()=>{assert.equal(read('font-results.json').missingSupportedGlyphs,0);});
check('all catalogue covers exist and new-game illustrations render',()=>{
 for(const game of games){assert(game.cover,`${game.title}: missing illustrated cover`);assert(fs.existsSync(path.resolve(root,game.cover)),`${game.title}: missing cover file`);}
 const r=read('covers/verification.json');assert.equal(r.status,'passed');assert.equal(r.static.length,30);assert.equal(r.renders.length,30);assert.equal(r.lobby.length,120);assert.deepEqual(r.errors,[]);
 const crypto=require('node:crypto');for(const item of r.static)assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.resolve(root,item.path))).digest('hex'),item.sha256,`${item.slug}: verified cover unchanged`);
});
const report={checkedAt:new Date().toISOString(),status:errors.length?'failed':'passed',games:games.length,categories:Object.fromEntries(['休闲','益智','解谜','动作','策略','棋牌'].map(c=>[c,games.filter(g=>g.category===c).length])),checks,errors};
fs.writeFileSync(path.join(__dirname,'final-acceptance.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(errors.length)process.exitCode=1;
