'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const U=require('./review-b-utils.cjs'),O=require('./independent-seat-harmony.cjs');
const dir=path.join(U.root,'games/seat-harmony'),levels=require(path.join(dir,'levels.js'));
const report={slug:'seat-harmony',framework:'real Chrome, independently solved answers, physical Playwright clicks',checks:0,levels:[],injectedGameState:false};
async function main(){
 assert.match(JSON.parse(fs.readFileSync(path.join(dir,'delivery.json'),'utf8')).status,/^complete/);
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 const context=await browser.newContext({viewport:{width:1280,height:720}}),page=await context.newPage();const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(pathToFileURL(path.join(dir,'index.html')).href+'?lang=zh-CN');await page.locator('#modal-actions .primary').click();
  for(const l of levels){
   const solution=O.independentlySolve(l,1).solutions[0];
   for(let i=0;i<solution.length;i++){
    await page.locator('[data-person="'+i+'"]').click();await page.locator('[data-seat="'+solution[i]+'"]').click();
    const snap=await page.evaluate(()=>SeatHarmonyApp.snapshot());assert.equal(snap.state.placements[i],solution[i]);report.checks++;
   }
   const snap=await page.evaluate(()=>SeatHarmonyApp.snapshot());assert.equal(snap.stars[l.id],3);report.checks++;report.levels.push(l.id);
   if([7,15,23,31].includes(l.id)){await page.reload();const reload=await page.evaluate(()=>SeatHarmonyApp.snapshot());assert.deepEqual(reload,snap);report.checks++;}
   if(l.id<31)await page.locator('#modal-actions .primary').click();
  }
  assert.equal((await page.evaluate(()=>SeatHarmonyApp.snapshot())).stars.reduce((a,b)=>a+b,0),96);report.checks++;
  assert.deepEqual(errors,[]);report.checks++;report.status='passed';
 }catch(e){report.status='failed';report.error=e.stack;process.exitCode=1;}
 finally{await browser.close();fs.writeFileSync(path.join(__dirname,'independent-seat-harmony-browser-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
