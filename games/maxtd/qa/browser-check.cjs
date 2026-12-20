const {browser,url,state,cell,drag,sleep,fs,path,assert}=require('./browser-helper.cjs');
const output=path.join(__dirname,'2026-12-11');fs.mkdirSync(output,{recursive:true});
const report={date:'2026-12-11',checks:[],layouts:[],runs:[],limitations:['Headless Chrome with mouse, keyboard and emulated touch; no physical phone or Safari/Firefox testing.']};
async function screenshot(c,name){const shot=await c.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(shot.data,'base64'));}
async function waitFor(c,fn,timeout=15000){const until=Date.now()+timeout;while(Date.now()<until){if(await c.val(fn))return;await sleep(100);}throw Error('Timed out: '+fn);}
async function restart(c){if(await c.val(()=>document.querySelector('#gameover-dialog').open))await c.click('#play-again-btn');else{await c.click('#records-btn');await c.click('#new-game-btn');await c.click('#confirm-restart');}}
browser(async c=>{
 report.browser=await c.call('Browser.getVersion');await c.size(1280,720);await c.nav(url+'?lang=zh-CN');
 const initial=await state(c);
 const restartVisible=()=>c.val(()=>!!document.querySelector('#pause-restart').getClientRects().length);
 assert.equal(await restartVisible(),false);
 await c.click('[data-type="wall"]');await drag(c,[2,1],[10,1]);
 assert.equal((await state(c)).buildings.length,initial.buildings.length+9);
 await c.click('#note-undo');assert.deepEqual(await state(c),initial);
 await drag(c,[2,2],[10,2]);await c.key('z','KeyZ');assert.deepEqual(await state(c),initial);
 await cell(c,5,5);await c.click('#note-upgrade');assert.equal((await state(c)).buildings[0].level,2);
 await c.click('#note-undo');assert.deepEqual(await state(c),initial);
 await cell(c,5,5);await c.click('#note-sell');await c.click('#note-undo');assert.deepEqual(await state(c),initial);
 report.checks.push('Sparse mouse drag fills 9 cells; one-step undo, keyboard undo, upgrades and sales restore exact funds and units.');
 await c.click('[data-type="rocket"]');await cell(c,3,5);const plan=await state(c);
 await c.nav(url+'?lang=zh-CN&restore=plan');assert.deepEqual(await state(c),plan);assert.equal(await c.val(()=>document.querySelector('#note-undo').disabled),true);
 await c.click('#tools-btn');await c.click('#planning-mode');await screenshot(c,'planning-tools');await c.click('#tools-dialog [data-close]');
 await c.click('#wave-btn');
 assert.equal(await restartVisible(),false);
 await waitFor(c,()=>__battle.shots.length>0);await c.click('#wave-btn');
 const paused=await state(c);assert.ok(paused.time>0);
 assert.equal(await restartVisible(),true);
 await c.click('#pause-restart');
 assert.equal(await c.val(()=>document.activeElement.matches('#restart-dialog [data-i18n="maxtd.keepPlaying"]')),true);
 await c.click('#restart-dialog .modal-buttons [data-close]');
 assert.equal(await restartVisible(),true);assert.deepEqual(await state(c),paused);
 await c.click('[data-type="wall"]');await cell(c,2,0);await c.click('#note-undo');assert.deepEqual(await state(c),paused);
 await c.nav(url+'?lang=zh-CN&restore=battle');assert.deepEqual(await state(c),paused);await sleep(300);assert.deepEqual(await state(c),paused);
 assert.equal(await c.val(()=>document.querySelector('[data-speed="1"]').getAttribute('aria-pressed')),'true');
 await screenshot(c,'restored-battle');await c.click('[data-speed="10"]');await c.click('#wave-btn');
 await waitFor(c,()=>__battle.status==='prep'&&__battle.cleared===1);const intermission=await state(c);await sleep(250);assert.deepEqual(await state(c),intermission);
 await screenshot(c,'intermission');
 report.checks.push('Preparation and live projectile battle survive reload exactly; restored battle stays paused; paused edits undo without changing enemies/time; wave 1 settles once and waits for manual start.');
 await c.click('#tools-btn');await c.click('#planning-mode');await c.click('#tools-dialog [data-close]');await c.click('#wave-btn');await sleep(2300);
 const saved=await c.val(()=>JSON.parse(localStorage.getItem('boopland-maxtd-battle-v1')).battle);assert.ok(saved.time>paused.time);assert.ok((await state(c)).time-saved.time<23);
 await c.click('#wave-btn');assert.equal(await c.val(()=>document.querySelector('#note-undo').disabled),true);
 report.checks.push('Continuous waves remain available; timed combat autosave advances; resuming clears economic undo history.');
 await c.size(390,844);await c.tap('#pause-restart');await c.tap('#confirm-restart');
 assert.deepEqual(await state(c),initial);assert.equal(await restartVisible(),false);
 report.checks.push('Pause-only restart defaults to keeping the game. Cancel preserves the paused state and touch confirmation starts a fresh game.');
 await c.tap('[data-type="wall"]');await drag(c,[2,1],[10,1],true);
 assert.equal((await state(c)).buildings.length,15);await c.tap('#note-undo');assert.equal((await state(c)).buildings.length,6);
 await c.tap('[data-type="rifle"]');await cell(c,3,3,true);assert.equal((await state(c)).money,945);
 await screenshot(c,'touch-construction');report.checks.push('Touch drag fills all 9 cells; touch undo and troop placement work.');
 // All representative sizes, with a selected unit and its economic actions visible.
 for(const [width,height] of [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]]){
  await c.size(width,height);await cell(c,12,7);
  for(const language of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']){
   await c.val(l=>BooplandI18n.setLanguage(l),language);
   const layout=await c.val(()=>{
    const outside=[...document.querySelectorAll('[data-type], .speed, #wave-btn, #tools-btn, #back-link, #note-undo, .note-actions button')].filter(el=>{const r=el.getBoundingClientRect();return r.width<1||r.height<1||r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5;}).map(el=>el.id||el.dataset.type||el.dataset.speed);
    return{overflow:document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1,outside};
   });
   assert.equal(layout.overflow,false,JSON.stringify({width,height,language,...layout}));assert.deepEqual(layout.outside,[],JSON.stringify({width,height,language,...layout}));
   await c.click('#tools-btn');assert.ok(await c.val(()=>document.querySelector('#tools-dialog').textContent.trim().length>100));
   const close=await c.val(()=>{const r=document.querySelector('#tools-dialog .modal-close').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth;});assert.ok(close);
   await c.click('#tools-dialog .modal-close');report.layouts.push({width,height,language,passed:true});
  }
  if([320,390,568,1280].includes(width)){await c.val(()=>BooplandI18n.setLanguage('zh-CN'));await screenshot(c,'layout-'+width+'x'+height);}
 }
 report.checks.push('72 viewport/language combinations: active game, unit actions and tools dialog; all controls remain inside the viewport.');console.log('Interaction, persistence and 72 layout cases passed.');
 await c.size(1280,720);await c.val(()=>BooplandI18n.setLanguage('zh-CN'));
 // Two complete, ordinary-input runs. No direct state injection or artificial kills.
 for(const strategy of ['maze-support','gunline']){
  await restart(c);const started=Date.now();
  async function deploy(type,points){await c.click('[data-type="'+type+'"]');for(const p of points)await cell(c,...p);}
  if(strategy==='maze-support'){
   await c.click('[data-type="wall"]');await drag(c,[7,0],[7,10]);await drag(c,[14,2],[14,12]);
   await deploy('rocket',[[8,9]]);await deploy('disruptor',[[9,9]]);await deploy('sniper',[[10,5]]);await deploy('damage',[[1,1]]);await deploy('speed',[[2,1]]);
  }else{
   await deploy('rifle',[[3,5],[7,5],[9,5],[15,5],[3,7],[7,7],[9,7],[15,7]]);
   await deploy('sniper',[[17,5],[17,7]]);await deploy('damage',[[1,1]]);await deploy('speed',[[2,1]]);
  }
  const setup=await state(c);await screenshot(c,strategy+'-setup');await c.click('[data-speed="10"]');await c.click('#wave-btn');
  const until=Date.now()+240000;let photographed=false;
  while(Date.now()<until){const s=await state(c);if(!photographed&&s.wave>=4){await screenshot(c,strategy+'-battle');photographed=true;}if(s.status==='over')break;await sleep(500);}
  const end=await state(c);assert.equal(end.status,'over',strategy);assert.ok(end.cleared>=3);await screenshot(c,strategy+'-over');
  assert.equal(await c.val(()=>localStorage.getItem('boopland-maxtd-battle-v1')),null);
  const records=await c.val(()=>JSON.parse(localStorage.getItem('boopland-maxtd-records-v1')).records);assert.ok(records.some(r=>r.final&&r.wave===end.cleared&&r.kills===end.kills));
  report.runs.push({strategy,elapsedSeconds:(Date.now()-started)/1000,setup,cleared:end.cleared,reached:end.wave,kills:end.kills,simulationSeconds:end.time});console.log(strategy+': cleared '+end.cleared+' waves; normal defeat recorded.');
 }
 await restart(c);await c.call('Page.addScriptToEvaluateOnNewDocument',{source:`Object.defineProperty(window,'localStorage',{value:{getItem(){throw Error('denied')},setItem(){throw Error('denied')},removeItem(){throw Error('denied')}}});`});
 await c.nav(url+'?lang=zh-CN&storage=blocked');await c.click('[data-type="rifle"]');await cell(c,3,3);assert.equal((await state(c)).money,945);await c.click('#tools-btn');assert.match(await c.val(()=>document.querySelector('#save-status').textContent),/无法保存/);
 report.checks.push('Defeat clears live save and records results; restart works; blocked storage preserves play and shows an explicit notice.');
 assert.deepEqual(c.errors(),[]);report.errors=[];fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2));console.log('Browser review passed.');
}).catch(error=>{report.failure=String(error.stack);fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2));console.error(error);process.exitCode=1;});
