// Optional local smoke test. Set PW to a playwright-core installation if it is not in the Node module path.
const {chromium}=require(process.env.PW||'playwright-core'),url=require('node:url').pathToFileURL(__dirname+'/index.html').href;
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 console.log(browser.version(),require('node:os').release());
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,locale:'zh-CN'});
 const errors=[];
 p.setDefaultTimeout(5000);
 p.on('pageerror',e=>{console.log(e);errors.push(e)});
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
 p.on('requestfailed',r=>errors.push(r.url()));
 const tap=s=>p.locator(s).tap();
 await p.goto(url+'?lang=zh-CN');
 const start=Date.now();
 console.log(await p.locator('body').innerText());
 
 await tap('#start');
 await p.waitForTimeout(930);
 await p.waitForTimeout(250);
 await tap('#pause');await p.waitForTimeout(250);await tap('dialog .primary');
 const sync=async(offset=0,dy=0)=>{
  const coords=await p.evaluate(async({offset,dy})=>{
   const find=s=>document.getElementById(s);
   const matrix=s=>find(s).transform.baseVal.consolidate().matrix;
   const dur=parseFloat(find('result').innerText.split('·')[1]);
   await new Promise((res,rej)=>{
    function tick(){
      if(!find('wait'))return rej(Error('no pitch'));
      if(matrix('needle').e>=300+273*(offset-.022)/dur)return res();
      requestAnimationFrame(tick);
    }
    tick();
   });
   const point=new DOMPoint(0,dy).matrixTransform(find('guide').getScreenCTM());
   return [point.x,point.y];
  },{offset,dy});
  await p.touchscreen.tap(...coords);
 };
 const status=async()=>console.log((await p.locator('main').innerText()).replaceAll('\n',' '));
 await sync(); await status();await p.waitForTimeout(125);
 await p.waitForTimeout(460);
 if(await p.locator('#go').count())await tap('#hold');
 await tap('#start');await sync();await p.waitForTimeout(1100);
  console.log(await p.locator('body').innerText());
 assert.equal(await p.locator('#runs').innerText(),'2 / 2');
 if(process.argv.includes('short'))return;
 if(await p.locator('dialog[open]').count())await tap('#retry');
 else if(await p.locator('#go').count())await tap('#go');
 await tap('#levels');await tap('#club1');
 if(await p.locator('#confirm').count())await tap('#confirm');
 for(let i=0;i<20;i++){
  if(await p.locator('#end').count())break;
  await tap('#start');await p.waitForTimeout(210);await tap('#take');await p.waitForTimeout(410);
 }
 await p.waitForSelector('#retry');assert.equal(await p.locator('#runs').innerText(),'0 / 2');console.log('loss',await p.locator('dialog').innerText());
 await tap('#retry');
 for(const club of [1,3,6]){
  await tap('#levels');await tap('#club'+club);
  if(await p.locator('#confirm').count())await tap('#confirm');
  for(let i=0;i<36;i++){
   if(await p.locator('#end').count())break;
   await tap('#start');
   await p.waitForTimeout(630);
   const ball=await p.locator('#mark').getAttribute('transform');
   if(ball)await tap('#take');else await sync(0,6);
   await status();
   await p.waitForTimeout(445);
   if(await p.locator('#go').count())await tap('#go');
  }
  await p.waitForSelector('#retry');
  assert.match(await p.locator('#caption').innerText(),/达标/);console.log(club,await p.locator('dialog').innerText());await tap('#close');
 }
 await tap('#practice');
 for(let i=0;i<10;i++){
   await tap('#start');await sync(.052,-24);
   await status();await p.waitForTimeout(460);
   if(i===3){await p.reload();await status();await tap('#slow');await p.waitForTimeout(6700)}
 }
 await p.waitForSelector('#retry');console.log(await p.locator('dialog').innerText());
 assert.equal(await p.locator('#runs').innerText(),'10 / 10');
 console.log('duration',Date.now()-start,'errors',errors);assert.equal(errors.length,0);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
