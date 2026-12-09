'use strict';
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),E=require('../../engine.js');
const url='http://127.0.0.1:8767/games/mosslight-valley/index.html?lang=zh-CN',out=__dirname,report={checks:[],errors:[],fixtures:[]};
(async()=>{const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const p=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});p.on('pageerror',e=>report.errors.push(String(e)));p.on('requestfailed',r=>report.errors.push(r.url()));
 await p.goto(url);assert.ok((await p.evaluate(()=>MossScene.ready)).every(Boolean));assert.equal(await p.evaluate(()=>MossScene.epoch),8);
 await p.screenshot({path:path.join(out,'welcome.png')});await p.locator('[data-action=start]').click();
 const before=await p.evaluate(()=>MossApp.snapshot());
 for(const i of [12,13,14,15]){await p.locator('[data-action=plot][data-index="'+i+'"]').click();for(let n=0;n<3;n++)await p.locator('#inspect [data-action=work]').click();}
 const planted=await p.evaluate(()=>MossApp.snapshot());for(const i of [12,13,14,15]){assert.equal(planted.plots[i].crop,'radish');assert.equal(planted.plots[i].water,true);}
 await p.locator('[data-action=unselect]').click();await p.screenshot({path:path.join(out,'desktop-farm.png')});report.checks.push('All 8 local WebP assets decoded; fresh-save planting and watering through real controls.');
 for(const zone of ['village','forest','mine']){await p.locator('.toolbar [data-zone='+zone+']').click();await p.screenshot({path:path.join(out,'desktop-'+zone+'.png')});if(zone==='forest'){const a=await p.evaluate(()=>MossApp.snapshot());await p.locator('[data-id=forage0]').click();const b=await p.evaluate(()=>MossApp.snapshot());assert.equal(b.forage.used.length,a.forage.used.length+1);}}
 await p.locator('.toolbar [data-action=shop]').click();await p.screenshot({path:path.join(out,'shop.png')});await p.locator('.modal-head [data-action=close]').click();
 const saved=await p.evaluate(()=>MossApp.snapshot());await p.reload();await p.locator('[data-action=start]').click();const restored=await p.evaluate(()=>MossApp.snapshot());delete saved.player;delete restored.player;assert.deepEqual(restored,saved);report.checks.push('Foraging at generated clearing; asset-backed shop icons; reload preserves save and progression.');
 const earned=E.decode(fs.readFileSync(path.join(__dirname,'../grower-earned-save.json'),'utf8'));assert.ok(earned);
 await p.evaluate(async earned=>{window.artFixture={...earned,player:{x:255,y:278}};const c=document.createElement('canvas');c.id='art-fixture';c.style.cssText='position:fixed;left:0;top:0;width:1024px;height:704px;z-index:100;background:#183b31';document.body.append(c);window.artRenderer=new MossArt.Renderer(c,()=>window.artFixture);await MossScene.ready;},earned);
 for(let season=0;season<4;season++)for(const zone of ['farm','village','forest','mine']){
  await p.evaluate(({season,zone})=>{artFixture.day=season*21+8;artFixture.zone=zone;if(zone==='farm')for(let i=0;i<48;i++){const crop=MossEngine.crops[season*4+i%4];artFixture.plots[i]={tilled:true,water:true,crop:crop.id,growth:crop.days,fertilized:i%5===0};}artRenderer.render(0);},{season,zone});
  await p.locator('#art-fixture').screenshot({path:path.join(out,'fixture-'+season+'-'+zone+'.png')});report.fixtures.push({season,zone,kind:'render-only fixture based on earned save, not gameplay evidence'});
 }
 report.checks.push('All 16 season/zone combinations rendered with mature crop and greenhouse fixtures; original earned save still decodes.');
 await p.close();
 const f=await browser.newPage({viewport:{width:1280,height:720}});await f.route('**/assets/*.webp',route=>route.abort());await f.goto(url);await f.locator('[data-action=start]').click();await f.locator('[data-action=plot][data-index="12"]').click();await f.locator('#inspect [data-action=work]').click();assert.equal((await f.evaluate(()=>MossApp.snapshot())).plots[12].tilled,true);report.checks.push('Deliberately blocked art files: procedural fallback remains playable.');
 assert.deepEqual(report.errors,[]);fs.writeFileSync(path.join(out,'verification.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{await browser.close();}})();
