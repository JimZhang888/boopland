const assert=require('node:assert/strict'), {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const p=await browser.newPage({hasTouch:true,viewport:{width:390,height:844}});
 p.on('pageerror',e=>{throw e});
 const tap=id=>p.locator('#'+id).tap(), act=id=>p.locator('[data-action="'+id+'"]').tap();
 const text=id=>p.locator('#'+id).textContent();
 p.setDefaultTimeout(4000);
 const start=Date.now();
 console.log(browser.version(),require('os').version());
 const src=process.env.BEAR_URL||pathToFileURL(__dirname+'/index.html').href;
 await p.goto(src+'?lang=zh-CN');
 await act('walk17');await act('take32');await p.reload();
 assert.equal(await text('msg'),'点 ＋，把板搭到相距 3 格的桩。');
 await tap('undo');await act('take32');await tap('hint');
 const capture=async key=>{if(process.env.BEAR_SHOTS)await p.screenshot({path:'see'+key+'.png'})};
 await capture('carry');
 const sizes=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
 const issues=[];
 async function check(label){
   const bad=await p.evaluate(()=>{
     const bad=[];
     const w=innerWidth,h=innerHeight;
     if(document.body.scrollWidth>w || document.documentElement.scrollHeight>h)bad.push('page');
     for(const el of document.querySelectorAll('button,#back,#river,#status,dialog')){
       const r=el.getBoundingClientRect();
       if(!r.width)continue;
       if(r.left<-.1||r.right>w+.1||r.bottom>h+.1||r.top<-.1||el.scrollWidth>el.clientWidth+2)bad.push(el.id||el.textContent);
     }
     const b=document.querySelector('#river').getBoundingClientRect();
     for(const sel of ['#controls','#status','#stats','#extras','#tools']){
       const q=document.querySelector(sel).getBoundingClientRect();
       if(Math.min(q.right,b.right)-Math.max(q.left,b.left)>1 && Math.min(q.bottom,b.bottom)-Math.max(q.top,b.top)>1)bad.push(sel);
     }
     return bad;
   });
   if(bad.length)issues.push([label,bad]);
 }
 for(const [width,height] of sizes){
   await p.setViewportSize({width,height});
   await p.waitForTimeout(60);
   for(const lang of ['zh-CN','en','de','ja','ko','fr','es','pt-BR']){
     await p.evaluate(l=>BooplandI18n.setLanguage(l),lang);
     assert.match(await text('msg'),/3/);
     assert.ok((await p.getAttribute('#back','href')).endsWith('lang='+lang));
     await check([width,lang,'carry']);
     await p.locator('#help').evaluate(el=>el.click());
     await check([width,lang,'help']);
     await p.locator('#close').evaluate(el=>el.click());
   }
 }
 await p.setViewportSize({width:320,height:568});
 await p.evaluate(()=>BooplandI18n.setLanguage('zh-CN'));
 await act('lay2');await act('walk2');await p.waitForSelector('dialog[open]');
 await capture('win');
 await p.getByRole('button',{name:'回放',exact:true}).last().tap();
 await p.locator('#playback button').first().tap();
 await p.waitForTimeout(750);assert.equal(await text('count'),'0');
 await p.locator('#playback button').first().tap();
 await p.waitForSelector('dialog[open]');
 await tap('close');await tap('reset');assert.equal(await text('count'),'0');
 await p.locator('[data-action=walk17]').press('Enter');
 await p.keyboard.press('z');assert(await p.locator('[data-action=walk17]').count());
 await act('take17');await act('lay17');await act('walk17');await act('take32');await act('lay2');await act('walk2');
 await p.waitForSelector('dialog[open]');assert.equal(await text('count'),'2');assert.equal(await text('best'),'1');
 await tap('close');await tap('reset');
 await tap('map');await p.locator('dialog button').filter({hasText:'‹'}).tap();
 await p.locator('dialog button').filter({hasText:'‹'}).tap();await p.locator('[data-level="61"]').tap();
 await act('walk22');await act('break12');assert.match(await text('msg'),/无解/);
 await tap('undo');await act('take32');await act('break12');await act('lay2');await act('walk2');
 await p.waitForSelector('dialog[open]');await tap('close');await tap('reset');
 await tap('daily');await tap('hint');await capture('daily');await tap('daily');
 await tap('editor');
 await p.locator('#tools button').nth(7).tap();await p.locator('dialog .primary').tap();
 await p.locator('#tools button').last().tap();assert.match(await text('msg'),/需能过河/);
 await act('cell17');await p.locator('#tools button').nth(1).tap();await act('cell32');await act('cell17');
 await p.reload();await p.locator('#tools button').last().tap();
 assert.equal(await text('par'),'1');
 await act('walk17');await act('take32');await act('lay2');await act('walk2');
 await p.waitForSelector('dialog[open]');await tap('close');await tap('editor');
 for(const [width,height] of sizes){
   await p.setViewportSize({width,height});await p.waitForTimeout(60);
   for(const lang of ['zh-CN','en','de','ja','ko','fr','es','pt-BR']){
     await p.evaluate(l=>BooplandI18n.setLanguage(l),lang);
     await check([width,lang,'editor']);
   }
 }
 console.log('ms',Date.now()-start,'issues',JSON.stringify(issues.slice(0,30)),issues.length);
 assert.equal(issues.length,0);await browser.close();
})().catch(e=>{console.error(e);process.exit(1)})
