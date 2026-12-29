/* Optional real Chromium smoke test. Uses only Node built-ins and a private headless process. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http');
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');
const E=require('./engine.js'),L=require('./locales-west.js');
const out=path.resolve(process.env.POCKET_CIV_TEST_OUTPUT||path.join(__dirname,'verification'));fs.mkdirSync(out,{recursive:true});
const browserPath=process.env.POCKET_CIV_BROWSER||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p=>fs.existsSync(p));
if(!browserPath)throw new Error('No Chromium browser found; set POCKET_CIV_BROWSER.');
const profile=fs.mkdtempSync(path.join(out,'profile-'));
const browser=spawn(browserPath,['--headless=new','--disable-gpu','--no-first-run','--disable-extensions','--disable-component-update','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']});
let id=0,buffer='',sessionId;const pending=new Map(),events=[];
browser.stdio[4].on('data',chunk=>{buffer+=chunk;let cut;while((cut=buffer.indexOf('\0'))>=0){const line=buffer.slice(0,cut);buffer=buffer.slice(cut+1);if(!line)continue;const m=JSON.parse(line);if(m.id){const p=pending.get(m.id);if(!p)continue;pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(new Error(m.error.message)):p.resolve(m.result);}else events.push(m);}});
function call(method,params={},session=sessionId){return new Promise((resolve,reject)=>{const n=++id,timer=setTimeout(()=>{pending.delete(n);reject(new Error('CDP timeout: '+method));},20000);pending.set(n,{resolve,reject,timer});browser.stdio[3].write(JSON.stringify({id:n,method,params,...(session?{sessionId:session}:{})})+'\0');});}
async function evaluate(fn,...args){const expression=typeof fn==='string'?fn:'('+fn.toString()+')('+args.map(v=>JSON.stringify(v)).join(',')+')';const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function waitFor(fn,description){for(let i=0;i<100;i++){if(await evaluate(fn))return;await sleep(30);}throw new Error('Timed out: '+description);}
async function navigate(lang='zh-CN'){await call('Page.navigate',{url:pathToFileURL(path.join(__dirname,'index.html')).href+'?lang='+lang});await waitFor(()=>!!window.PocketCivGame&&document.querySelector('#dialog')?.open,'initial game');await sleep(40);}
async function resize(w,h){await call('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<500});await call('Emulation.setTouchEmulationEnabled',{enabled:w<500,maxTouchPoints:1});await sleep(40);}
async function click(selector,touch=false){const r=await evaluate(sel=>{const e=document.querySelector(sel);if(!e)throw Error('Missing '+sel);e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,disabled:e.disabled};},selector);assert(!r.disabled,selector+' enabled');await point(r,touch);}
async function point(p,touch=false){if(touch){await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}else{await call('Input.dispatchMouseEvent',{type:'mousePressed',...p,button:'left',clickCount:1});await call('Input.dispatchMouseEvent',{type:'mouseReleased',...p,button:'left',clickCount:1});}await sleep(25);}
async function tile(n,touch=false){await point(await evaluate(n=>window.PocketCivGame.tilePoint(n),n),touch);}
async function swipeMap(from,to){
  const [start,end]=await evaluate((from,to)=>{
    const r=document.querySelector('#map').getBoundingClientRect();
    return [from,to].map(x=>({x:r.left+r.width*x,y:r.top+r.height/2}));
  },from,to);
  await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});
  for(let step=1;step<=4;step++)await call('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:start.x+(end.x-start.x)*step/4,y:start.y}]});
  await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(25);
}
async function mapView(){return evaluate(()=>{
  const {tilePoint}=window.PocketCivGame, E=window.PocketCiv;
  const r=document.querySelector('#map').getBoundingClientRect(),button=document.querySelector('#zoom');
  const first=tilePoint(0),last=tilePoint(E.idx(E.W-1,E.H-1));
  return {cell:tilePoint(1).x-first.x,first,last,left:r.left,right:r.right,top:r.top,bottom:r.bottom,detail:button.getAttribute('aria-pressed')==='true'};
});}
const snapshot=()=>evaluate(()=>window.PocketCivGame.snapshot());
async function start(seed=20261201){await evaluate(seed=>{document.querySelector('#setup-seed').value=seed;document.querySelector('#setup-difficulty').value='calm';},seed);await click('#start-game');if(await evaluate(()=>!!document.querySelector('#confirm-new')))await click('#confirm-new');await waitFor(()=>!document.querySelector('#dialog').open,'game started');}
async function screen(file){await evaluate(async()=>{await Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{})));});const r=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(out,file),Buffer.from(r.data,'base64'));}
async function bounds(){return evaluate(()=>{
  const ids=['map','help','menu','research','empire','policy','agenda','undo','next-unit','end-turn'];
  const elements=ids.map(id=>{const e=document.getElementById(id),r=e.getBoundingClientRect();return{id,x:r.x,y:r.y,w:r.width,h:r.height,visible:r.width>0&&r.height>0,out:r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5};});
  const inspector=document.querySelector('.inspector');return{width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,inspectorOverflow:Math.max(inspector.scrollHeight-inspector.clientHeight,inspector.scrollWidth-inspector.clientWidth),elements,title:document.title,lang:document.documentElement.lang,back:document.querySelector('.back').href,text:document.body.innerText};
});}
async function importState(file){await click('#menu');await click('#menu-importSave');const doc=await call('DOM.getDocument');const node=await call('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'#import-file'});await call('DOM.setFileInputFiles',{nodeId:node.nodeId,files:[file]});await waitFor(()=>!document.querySelector('#dialog').open,'import complete');}
function fixture(seed,winner,reason){let s=E.create({seed,scenario:E.SCENARIOS[seed%3],difficulty:E.DIFFICULTIES[seed%3]});while(!s.result){const a=E.runAI(s,0);if(a.result)break;const n=E.endTurn(a).state;if(n.result){assert.equal(n.result.winner,winner);assert.equal(n.result.reason,reason);return a;}s=n;}throw Error('Fixture not found');}
const report={browser:path.basename(browserPath),mode:'private headless Chromium / real CDP mouse, touch and keyboard input',protocol:'file://',layouts:[],checks:[],screenshots:[],errors:[]};
let succeeded=false;
(async()=>{
  const target=await call('Target.createTarget',{url:'about:blank'},null);sessionId=(await call('Target.attachToTarget',{targetId:target.targetId,flatten:true},null)).sessionId;
  for(const domain of ['Page','Runtime','DOM','Network'])await call(domain+'.enable');
  await call('Page.setInterceptFileChooserDialog',{enabled:true});
  await call('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:out},null);
  await resize(1280,720);await navigate('zh-CN');
  await waitFor(()=>window.PocketCivArt.ready&&document.querySelector('.intro-art')?.complete&&document.querySelector('.intro-art')?.naturalWidth===1536,'local illustrated assets decoded');
  await screen('intro-1280x720.png');report.screenshots.push('intro-1280x720.png');
  for(const [w,h] of [[320,568],[390,844],[568,320]]){
    await resize(w,h);assert(await evaluate(()=>{const r=document.querySelector('#start-game').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth;}),'intro submit stays visible '+w+'x'+h);
    if(w===390){await screen('intro-390x844.png');report.screenshots.push('intro-390x844.png');}
  }
  report.checks.push('Local terrain, character and scout illustrations decode; illustrated setup keeps submit visible on desktop, portrait and short landscape');
  // Follow the opening on a phone, then return to manual play.
  await resize(360,640);await start(3);
  const initial=await snapshot();
  assert.equal(await evaluate(()=>document.querySelector('#suggestion').dataset.action),'scout');
  await click('#suggestion',true);const east=await snapshot();assert.equal(east.units[0].tile,E.idx(4,4));
  await sleep(560);await screen('east.png');report.screenshots.push('east.png');
  await click('#suggestion',true);const ruin=await snapshot();
  assert.equal(ruin.players[0].gold,50);assert.equal(ruin.players[0].science,12);assert.equal(ruin.units[0].moves,0);
  await click('#undo',true);assert.deepEqual(await snapshot(),east);
  await click('#suggestion',true);await click('#suggestion',true);await click('#suggestion',true);
  const plan=await snapshot();assert.equal(plan.players[0].research,'agriculture');assert.equal(plan.cities[0].project,'warrior');
  await click('#end-turn',true);await waitFor(()=>window.PocketCivGame.snapshot().turn===2,'opening complete');
  assert(await evaluate(()=>document.querySelector('#notice').hidden),'ruin reward is not announced twice');
  await navigate();await click('#start-game',true);assert(await evaluate(()=>document.querySelector('#confirm-new')?.isConnected));
  await click('.replace-note button',true);await click('#continue-game',true);assert.equal((await snapshot()).turn,2);
  await navigate();await resize(1280,720);await start(3);
  await tile(E.idx(2,4));assert.deepEqual(await snapshot(),initial);
  await click('#enter-city');assert.equal((await snapshot()).units[0].tile,E.idx(2,4));await click('#undo');assert.deepEqual(await snapshot(),initial);
  await tile(E.idx(2,4));await click('#city-production');await click('#project-wealth');await click('#agenda');
  assert(await evaluate(()=>document.querySelector('.production-list').textContent.includes('贸易')));await click('#dialog-close');
  await navigate();
  report.checks.push('Guided exploration, ruin reward, undo, research and production. Cancel replacement, inspect city without moving, garrison, undo and trade agenda.');
  // Reproduce the player's grey options using real clicks from a new game.
  await resize(1280,720);await start(20261201);await tile(E.idx(2,3));await click('#improve-land');
  await click('#dialog-body details summary');
  assert(await evaluate(()=>['farm','mine','academy','market'].every(id=>document.querySelector('#improve-'+id).disabled)),'new worker has no unlocked improvement');
  assert(await evaluate(()=>{const text=document.querySelector('#improve-farm').textContent;return text.includes('未完成科技：农耕')&&text.includes('需要草原；当前是森林');}),'farm explains both technology and terrain');
  await screen('worker-blocked-1280x720.png');report.screenshots.push('worker-blocked-1280x720.png');
  for(const lang of Object.keys(L)){
    await evaluate(lang=>window.BooplandI18n.setLanguage(lang,false),lang);
    for(const [w,h] of [[320,568],[568,320]]){await resize(w,h);assert(await evaluate(()=>{const d=document.querySelector('#dialog'),r=d.getBoundingClientRect(),b=document.querySelector('#dialog-body');return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1&&b.scrollWidth<=b.clientWidth+1&&!d.textContent.includes('pocketCiv.');}),lang+' worker reasons fit '+w+'x'+h);}
  }
  await evaluate(()=>window.BooplandI18n.setLanguage('zh-CN',false));await resize(390,844);await screen('worker-blocked-390x844.png');report.screenshots.push('worker-blocked-390x844.png');await resize(1280,720);
  await click('#work-research');await click('#tech-agriculture');
  for(let count=0;count<20&&!(await snapshot()).players[0].tech.includes('agriculture');count++){const turn=(await snapshot()).turn;await click('#end-turn');await waitFor(()=>!document.querySelector('#end-turn').disabled,'research turn finished');assert.equal((await snapshot()).turn,turn+1);}
  assert((await snapshot()).players[0].tech.includes('agriculture'));
  await click('#improve-land');assert(await evaluate(()=>document.querySelector('#improve-farm').disabled));assert(await evaluate(()=>{const text=document.querySelector('#improve-farm').textContent;return text.includes('需要草原；当前是森林')&&!text.includes('未完成科技');}),'finished Agriculture still requires grassland');await click('#dialog-close');
  const beforeQuick=await snapshot();assert(await evaluate(()=>document.querySelector('#suggestion')?.dataset.action==='build'));
  await click('#suggestion');const quick=await snapshot();
  assert.equal(quick.players[0].gold,beforeQuick.players[0].gold-12);
  const laborer=quick.units.find(u=>u.owner===0&&u.kind==='worker');
  assert.notEqual(laborer.tile,E.idx(2,3));assert.equal(quick.tiles[laborer.tile].improvement,'farm');
  await click('#undo');assert.deepEqual(await snapshot(),beforeQuick);
  report.checks.push('Combined worker movement and construction spends exactly 12 gold and is undone in one step.');
  await tile(E.idx(3,3));const farmBefore=await snapshot(),farmWorker=farmBefore.units.find(u=>u.owner===0&&u.kind==='worker');assert.equal(farmWorker.moves,1);
  await click('#improve-land');assert.equal(await evaluate(()=>document.querySelector('#improve-farm').disabled),false);await screen('worker-ready-1280x720.png');report.screenshots.push('worker-ready-1280x720.png');await click('#improve-farm');
  const farmAfter=await snapshot();assert.equal(farmAfter.tiles[E.idx(3,3)].improvement,'farm');assert.equal(farmAfter.players[0].gold,farmBefore.players[0].gold-12);assert.equal(farmAfter.units.find(u=>u.id===farmWorker.id).moves,0);
  assert.equal(E.cityYield(farmAfter,farmAfter.cities[0]).food,E.cityYield(farmBefore,farmBefore.cities[0]).food+2);
  await click('#undo');assert.deepEqual(await snapshot(),farmBefore);await click('#improve-land');await click('#improve-farm');assert.deepEqual(await snapshot(),farmAfter);
  await navigate('zh-CN');await click('#continue-game');assert.deepEqual(await snapshot(),farmAfter);await tile(E.idx(3,3));await click('#improve-land');assert(await evaluate(()=>{const text=document.querySelector('#improve-farm').textContent;return text.includes('行动力已用完')&&text.includes('已有农田');}),'zero moves still permits inspecting conditions');await click('#dialog-close');
  report.checks.push('From fresh game using real clicks: all-grey worker options explain terrain and technology; research Agriculture, move, build farm for 12 gold, spend moves, gain 2 actual city food, undo/rebuild and reload exactly; reasons fit 16 multilingual small-screen dialogs');
  const sizes=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
  for(const lang of Object.keys(L)){
    await resize(1280,720);await navigate(lang);await start();await tile(E.idx(2,4));
    for(const [w,h] of sizes){await resize(w,h);const r=await bounds();assert(r.scrollWidth<=w+1&&r.scrollHeight<=h+1,lang+' '+w+'x'+h+' page overflow '+r.scrollWidth+'x'+r.scrollHeight);assert(r.elements.every(e=>e.visible&&!e.out),lang+' '+w+'x'+h+' clipped controls');assert(r.inspectorOverflow<=2,lang+' '+w+'x'+h+' inspector overflow '+r.inspectorOverflow);assert.equal(r.title,L[lang].pageTitle);assert.equal(r.lang,lang);assert(r.back.includes('games.html?lang='+encodeURIComponent(lang)));assert(!r.text.includes('pocketCiv.'));report.layouts.push({lang,width:w,height:h,pageOverflow:false,inspectorOverflow:r.inspectorOverflow});}
    for(const [w,h] of [[320,568],[568,320]]){await resize(w,h);for(let u=0;u<3;u++){await click('#next-unit');const r=await bounds();assert(r.inspectorOverflow<=2,lang+' '+w+'x'+h+' unit panel overflow '+r.inspectorOverflow);assert(r.scrollWidth<=w+1&&r.scrollHeight<=h+1);}}
    await click('#wait-unit');for(const [w,h] of [[320,568],[568,320]]){await resize(w,h);const r=await bounds();assert(r.inspectorOverflow<=2,lang+' '+w+'x'+h+' resting unit overflow '+r.inspectorOverflow);}
  }
  report.checks.push('72 city layout checks plus 64 unit/resting panels: 14 languages, 9 viewports, no document/inspector scroll');
  await resize(1280,720);await navigate('zh-CN');await start(20261201);await screen('desktop-1280x720.png');report.screenshots.push('desktop-1280x720.png');
  const policyStart=await snapshot();
  await click('#agenda');await click('.agenda-list button');assert.equal(await evaluate(()=>document.querySelector('#dialog-title').textContent),L['zh-CN'].research);await click('#dialog-close');
  await click('#policy');await click('#policy-scholarship');assert.equal((await snapshot()).players[0].policy,'scholarship');assert.equal((await snapshot()).players[0].gold,32);
  assert((await evaluate(()=>document.querySelector('#science').textContent)).includes('+4'));
  await click('#policy');assert(await evaluate(()=>document.querySelector('#policy-growth').disabled));await screen('civic-policy-1280x720.png');report.screenshots.push('civic-policy-1280x720.png');await click('#dialog-close');
  await click('#undo');assert.deepEqual(await snapshot(),policyStart);
  for(const lang of Object.keys(L)) {
    await evaluate(lang=>window.BooplandI18n.setLanguage(lang,false),lang);
    for(const [w,h] of [[320,568],[568,320]]) {
      await resize(w,h);
      for(const selector of ['#policy','#agenda']) {
        await click(selector);
        assert(await evaluate(()=>{const d=document.querySelector('#dialog'),r=d.getBoundingClientRect(),body=document.querySelector('#dialog-body');return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1&&body.scrollWidth<=body.clientWidth+1&&!d.textContent.includes('pocketCiv.');}),lang+' '+selector+' dialog fits');
        await click('#dialog-close');
      }
    }
  }
  await evaluate(()=>window.BooplandI18n.setLanguage('zh-CN',false));await resize(1280,720);
  report.checks.push('Policy tradeoffs, once-per-turn lock, exact undo, actionable agenda and 32 small-screen policy/agenda dialogs across all 14 languages');
  await click('#research');await click('#tech-agriculture');assert.equal((await snapshot()).players[0].research,'agriculture');
  await tile(E.idx(2,4));await click('#city-production');
  await evaluate(async()=>{await Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{})));});
  for(const lang of Object.keys(L)){
    await evaluate(lang=>window.BooplandI18n.setLanguage(lang,false),lang);
    if(lang==='zh-CN'){
      assert(await evaluate(()=>!document.querySelector('#project-guard').closest('details').open));
      await screen('production-first.png');
    }
    await evaluate(()=>{document.querySelector('#project-guard').closest('details').open=true;});
    for(const [w,h] of [[320,568],[390,844],[568,320],[768,1024],[1280,720]]){
      await resize(w,h);
      assert(await evaluate(()=>{
        const body=document.querySelector('#dialog-body'),cards=[...body.querySelectorAll('.project-card')];
        return cards.length===14&&body.scrollWidth<=body.clientWidth+1&&cards.every(card=>{
          const art=card.querySelector('canvas'),text=card.querySelector('.project-copy');
          return art.clientWidth>=68&&art.clientHeight>=68&&art.getBoundingClientRect().right<=text.getBoundingClientRect().left&&card.scrollWidth<=card.clientWidth+1&&card.scrollHeight<=card.clientHeight+1;
        });
      }),lang+' production illustrations and text fit '+w+'x'+h);
      if(lang==='zh-CN'&&(w===390||w===1280)){
        const file='production-'+w+'x'+h+'.png';await screen(file);report.screenshots.push(file);
      }
    }
  }
  await evaluate(()=>window.BooplandI18n.setLanguage('zh-CN',false));
  assert(await evaluate(()=>['settler','archer','guard','study'].every(id=>document.querySelector('#project-'+id+':disabled .project-requirement'))));
  await resize(390,844);await click('#project-scout',true);assert.equal((await snapshot()).cities[0].project,'scout');
  await click('#city-production',true);assert(await evaluate(()=>document.querySelector('#project-scout').getAttribute('aria-pressed')==='true'));
  await click('#dialog-close',true);await resize(1280,720);
  report.checks.push('Production cards: 14 languages and 5 sizes, disabled requirements, touch selection and queue highlight');
  const before=await snapshot();await tile(E.idx(3,4));await tile(E.idx(4,4));assert.equal((await snapshot()).units[0].tile,E.idx(4,4));await click('#undo');assert.deepEqual(await snapshot(),before);
  await tile(E.idx(3,4));await call('Runtime.evaluate',{expression:'document.querySelector("#map").focus()'});await call('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});await call('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await call('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});assert.equal((await snapshot()).units[0].tile,E.idx(4,4));
  await click('#end-turn');await waitFor(()=>window.PocketCivGame.snapshot().turn===2,'AI round ended');assert(await evaluate(()=>document.querySelector('#undo').disabled));const resume=await snapshot();
  await navigate('zh-CN');await click('#continue-game');assert.deepEqual(await snapshot(),resume);report.checks.push('Mouse and keyboard movement, research, production, undo, AI round end and exact reload continuation');
  await evaluate(()=>window.BooplandI18n.setLanguage('ja',false));assert.deepEqual(await snapshot(),resume);assert.equal((await bounds()).title,L.ja.pageTitle);assert((await bounds()).back.includes('lang=ja'));await evaluate(()=>window.BooplandI18n.setLanguage('zh-CN',false));report.checks.push('Global language change updates labels and return URL without resetting progress');
  for(const [w,h] of [[320,568],[390,844],[568,320],[844,390]]){
    await resize(w,h);const view=await mapView();
    assert(view.detail&&view.cell>=48,w+'x'+h+' defaults to large tiles');
    assert(await evaluate(()=>{
      const map=document.querySelector('#map').getBoundingClientRect(),zoom=document.querySelector('#zoom').getBoundingClientRect();
      return zoom.width>=44&&zoom.height>=44&&(zoom.bottom<=map.top||zoom.left>=map.right);
    }),w+'x'+h+' zoom control does not cover tiles');
  }
  await resize(390,844);await tile(E.idx(4,4),true);
  const scoutLabel=await evaluate(()=>document.querySelector('#selection-head h2').textContent),beforeDrag=await snapshot(),beforePan=await mapView();
  await swipeMap(.84,.16);await swipeMap(.84,.16);
  const afterPan=await mapView();
  assert(afterPan.first.x<beforePan.first.x&&afterPan.last.x<=afterPan.right,'drag reveals the eastern edge');
  assert.deepEqual(await snapshot(),beforeDrag,'drag does not move the unit');
  assert.equal(await evaluate(()=>document.querySelector('#selection-head h2').textContent),scoutLabel,'drag preserves selection');
  await swipeMap(.16,.84);await swipeMap(.16,.84);await tile(E.idx(5,4),true);
  assert.equal((await snapshot()).units[0].tile,E.idx(5,4),'tap after panning still moves to the intended tile');
  await screen('portrait-390x844.png');report.screenshots.push('portrait-390x844.png');
  await click('#zoom',true);const overview=await mapView();
  assert(!overview.detail&&overview.cell<beforePan.cell&&overview.first.x>=overview.left&&overview.first.y>=overview.top&&overview.last.x<=overview.right&&overview.last.y<=overview.bottom,'overview fits the full island');
  await screen('overview-390x844.png');report.screenshots.push('overview-390x844.png');
  await click('#zoom',true);assert.equal((await mapView()).cell,beforePan.cell);
  await resize(568,320);await screen('landscape-568x320.png');report.screenshots.push('landscape-568x320.png');
  await click('#help');assert.equal(await evaluate(()=>document.querySelector('#dialog-title').textContent),L['zh-CN'].help);await evaluate(()=>document.querySelector('#dialog-body').scrollTop=99999);assert(await evaluate(()=>{const r=document.querySelector('#dialog-close').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;}));await click('#dialog-close');report.checks.push('Default 48px or larger tiles on phones, real touch pans and taps, full island overview, landscape resize and scrollable handbook');
  await resize(1280,720);assert.equal((await mapView()).detail,false,'desktop retains the whole-island default');
  await resize(1280,720);await click('#menu');const exportName='pocket-civilization-'+(await snapshot()).seed+'-t'+(await snapshot()).turn+'.json',exportPath=path.join(out,exportName);assert.equal(path.dirname(exportPath),out);if(fs.existsSync(exportPath))fs.unlinkSync(exportPath);await click('#menu-exportSave');for(let i=0;i<30&&!fs.existsSync(exportPath);i++)await sleep(50);assert.deepEqual(E.deserialize(fs.readFileSync(exportPath,'utf8')),await snapshot());await click('#dialog-close');report.checks.push('Exported JSON matches complete live state');
  let farm=E.create({seed:33,difficulty:'calm'});farm=E.act(farm,{type:'research',tech:'agriculture'}).state;while(!farm.players[0].tech.includes('agriculture'))farm=E.endTurn(farm).state;const farmFile=path.join(out,'fixture-worker.json');fs.writeFileSync(farmFile,E.serialize(farm));await importState(farmFile);await tile(E.idx(2,3));await tile(E.idx(3,3));const gold=(await snapshot()).players[0].gold;await click('#improve-land');await click('#improve-farm');assert.equal((await snapshot()).tiles[E.idx(3,3)].improvement,'farm');assert.equal((await snapshot()).players[0].gold,gold-12);report.checks.push('Imported legal campaign state; real worker movement and farm spending');
  let battle=E.create({seed:2,scenario:'orchard',difficulty:'bold'}),attack=null;
  while(!battle.result){attack=E.legalActions(battle).find(a=>a.type==='attack');if(attack)break;battle=E.runAI(battle,0);if(!battle.result)battle=E.endTurn(battle).state;}
  assert(attack,'a legal campaign reaches combat');const battleFile=path.join(out,'fixture-combat.json');fs.writeFileSync(battleFile,E.serialize(battle));await importState(battleFile);await tile(battle.units.find(u=>u.id===attack.unit).tile);await tile(attack.to);assert(await evaluate(()=>!!document.querySelector('#attack-confirm')));await click('#attack-confirm');assert.deepEqual(await snapshot(),E.act(battle,attack).state);report.checks.push('Real map target selection, deterministic damage preview and confirmed combat match the pure engine');
  const winFile=path.join(out,'fixture-victory.json');fs.writeFileSync(winFile,E.serialize(fixture(30,0,'science')));await importState(winFile);await screen('late-campaign-1280x720.png');report.screenshots.push('late-campaign-1280x720.png');
  for(const lang of Object.keys(L)){
    await evaluate(lang=>window.BooplandI18n.setLanguage(lang,false),lang);
    for(const [w,h] of [[320,568],[390,844],[568,320],[844,390]]){
      await resize(w,h);
      const r=await bounds(), label=lang+' '+w+'×'+h+' late campaign';
      assert(r.scrollWidth<=w+1&&r.scrollHeight<=h+1,label+' page overflow');
      assert(r.inspectorOverflow<=2,label+' panel overflow');
      assert(await evaluate(()=>{
        const meter=document.querySelector('#research .meter').getBoundingClientRect();
        const name=document.querySelector('#research-name').getBoundingClientRect();
        return name.height>0&&meter.width>0&&meter.top>=name.bottom+1;
      }),label+' research label overlaps its meter');
    }
  }
  await evaluate(()=>window.BooplandI18n.setLanguage('zh-CN',false));await resize(1280,720);report.checks.push('Late-campaign layouts cover large resources, research meters and advanced project labels in every language');
  await click('#end-turn');await waitFor(()=>!!window.PocketCivGame.snapshot().result,'science victory');assert.equal(await evaluate(()=>document.querySelector('#dialog-title').textContent),L['zh-CN'].win);await screen('science-victory.png');report.screenshots.push('science-victory.png');
  await click('#dialog-body .button-row button');await click('#confirm-restart');assert.equal((await snapshot()).turn,1);assert.equal((await snapshot()).seed,30);assert.equal((await snapshot()).result,null);
  const old=await snapshot();await click('#menu');await click('#menu-newGame');assert.deepEqual(await snapshot(),old);assert.notEqual(await evaluate(()=>Number(document.querySelector('#setup-seed').value)),old.seed);await click('#start-game');if(await evaluate(()=>!!document.querySelector('#confirm-new')))await click('#confirm-new');assert.notEqual((await snapshot()).seed,old.seed);assert.equal((await snapshot()).turn,1);report.checks.push('New island proposes a distinct seed and leaves the current game untouched until starting');
  const loseFile=path.join(out,'fixture-defeat.json');fs.writeFileSync(loseFile,E.serialize(fixture(12,1,'science')));await importState(loseFile);await click('#end-turn');await waitFor(()=>!!window.PocketCivGame.snapshot().result,'science defeat');assert.equal(await evaluate(()=>document.querySelector('#dialog-title').textContent),L['zh-CN'].lose);await click('#dialog-close');report.checks.push('Victory and defeat dialogs from legal full campaigns; same-map restart resets progress');
  const damage=await call('Page.addScriptToEvaluateOnNewDocument',{source:'localStorage.setItem("boopland-pocket-civilization-v1","{broken");'});await navigate('de');await call('Page.removeScriptToEvaluateOnNewDocument',{identifier:damage.identifier});assert(await evaluate(text=>document.querySelector('#dialog-body').textContent.includes(text),L.de.saveCorrupt));await start();report.checks.push('Damaged save safely ignored; fresh game remains playable');
  const injection=await call('Page.addScriptToEvaluateOnNewDocument',{source:'Object.defineProperty(window,"localStorage",{configurable:true,get(){throw new DOMException("Blocked","SecurityError")}});'});
  await navigate('fr');await start();await click('#end-turn');await waitFor(()=>window.PocketCivGame.snapshot().turn===2,'storage-disabled play');assert.equal(await evaluate(()=>document.querySelector('#save-status').textContent),L.fr.storageOff);assert((await bounds()).back.includes('lang=fr'));await call('Page.removeScriptToEvaluateOnNewDocument',{identifier:injection.identifier});report.checks.push('Blocked localStorage: game and AI work; French return URL is preserved');
  const root=path.resolve(__dirname,'../..'),server=http.createServer((req,res)=>{
    let file;try{file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));}catch{res.writeHead(400);res.end();return;}
    if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
    if(file.endsWith('favicon.ico')){res.writeHead(204);res.end();return;}
    fs.readFile(file,(error,data)=>{if(error){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp'})[path.extname(file)]||'application/octet-stream');res.end(data);});
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try {
    const origin='http://127.0.0.1:'+server.address().port;await resize(1280,720);
    await call('Page.navigate',{url:origin+'/games.html?lang=zh-CN'});
    await waitFor(()=>document.readyState==='complete'&&document.querySelector('#search')&&!document.querySelector('#search').disabled,'lobby search');
    await evaluate(()=>{const search=document.querySelector('#search');search.value='袖珍文明';search.dispatchEvent(new Event('input'));});
    await waitFor(()=>new URL(location.href).searchParams.get('q')==='袖珍文明'&&!!document.querySelector('a[href*="pocket-civilization/index.html"]'),'lobby game card');
    await waitFor(()=>{const cover=document.querySelector('a[href*="pocket-civilization/index.html"] .cover img');return cover?.currentSrc.endsWith('/cover-featured.webp')&&cover.naturalWidth>0;},'illustrated lobby cover');
    await click('a[href*="pocket-civilization/index.html"]');await waitFor(()=>!!document.querySelector('iframe')?.contentWindow?.PocketCivGame && !document.querySelector('iframe').inert,'HTTP game entry');
    await evaluate(()=>{const w=document.querySelector('iframe').contentWindow;
      if(!w.document.querySelector('#dialog').open || !w.document.querySelector('a').href.includes('lang=zh-CN'))throw Error('Missing localized intro');
    });
    await call('Page.reload');await waitFor(()=>!!window.PocketCivGame&&document.querySelector('#dialog')?.open,'standalone HTTP reload');await waitFor(()=>window.PocketCivArt.ready,'HTTP atlas');await start();
    assert(await evaluate(()=>{
      const original=window.PocketCivGame.snapshot(),changed=structuredClone(original),E=window.PocketCiv;
      changed.tiles.forEach((tile,n)=>{if(!changed.explored[0][n]){tile.terrain=tile.terrain==='plain'?'forest':'plain';tile.ruin=!tile.ruin;tile.improvement='mine';}});
      const render=s=>{const c=document.createElement('canvas');c.width=780;c.height=540;window.PocketCivArt.draw(c.getContext('2d'),{state:s,selected:E.ownCities(s,0)[0].tile,selectedKind:'city',cursor:E.ownCities(s,0)[0].tile,aim:null,zoom:1,width:780,height:540});return c.toDataURL();};
      return render(original)===render(changed);
    }),'hidden terrain cannot change rendered atlas pixels');
    report.checks.push('Pixel comparison: changing unexplored terrain, ruins and improvements leaves the atlas identical');
    assert(await evaluate(()=>{
      const icons=['plain','forest','hill','ruin','farm','mine','academy','market','hamlet','town','capital','beacon'];
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
      return [15,27,48].every(size=>{
        canvas.width=canvas.height=size;
        const empty=canvas.toDataURL();
        const samples=icons.map(kind=>{
          ctx.clearRect(0,0,size,size);
          window.PocketCivArt.symbol(ctx,kind,size/2,size/2,size*.92);
          return canvas.toDataURL();
        });
        return !samples.includes(empty)&&new Set(samples).size===icons.length;
      });
    }),'distinct non-empty terrain and building icons at phone overview and detail scales');
    report.checks.push('12 distinct terrain and building icons at 15, 27 and 48 pixels');
    for(const [file,cols,rows] of [['island-tiles.webp',4,3],['islanders.webp',3,2],['islander-faces.webp',3,2]]){
      const frames=await evaluate(async(file,cols,rows)=>{
        const image=new Image();image.src='assets/'+file;await image.decode();
        const c=document.createElement('canvas');c.width=image.width;c.height=image.height;
        const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(image,0,0);
        const w=c.width/cols,h=c.height/rows;
        return Array.from({length:cols*rows},(_,i)=>{
          const pixels=g.getImageData(i%cols*w,Math.floor(i/cols)*h,w,h).data;
          let opaque=0;for(let n=3;n<pixels.length;n+=4)if(pixels[n]>128)opaque++;
          const clearCorners=[0,w-1,(h-1)*w,h*w-1].every(p=>pixels[p*4+3]<8);
          return clearCorners&&opaque>w*h*.05&&opaque<w*h*.8;
        });
      },file,cols,rows);
      assert(frames.every(Boolean),file+' has visible artwork and transparent gutters in every frame');
    }
    report.checks.push('All 12 island frames, 6 portraits and 6 compact faces contain visible artwork with transparent corners');
    await click('#policy');await click('#policy-growth');await click('#end-turn');await waitFor(()=>window.PocketCivGame.snapshot().turn===2,'HTTP turn');const httpSave=await snapshot();
    await call('Page.reload');await waitFor(()=>!!document.querySelector('#continue-game'),'HTTP persisted save');await click('#continue-game');assert.deepEqual(await snapshot(),httpSave);
    const unavailable=await call('Page.addScriptToEvaluateOnNewDocument',{source:'window.Image=class extends Image{set src(value){if(value.endsWith("island-tiles.webp")||value.endsWith("islanders.webp")||value.endsWith("islander-faces.webp"))return;super.src=value;}get src(){return super.src;}};'});
    await call('Page.reload');await waitFor(()=>!!document.querySelector('#continue-game'),'fallback continuation');await click('#continue-game');assert.equal(await evaluate(()=>window.PocketCivArt.ready),false);assert.deepEqual(await snapshot(),httpSave);
    await click('#end-turn');await waitFor(()=>window.PocketCivGame.snapshot().turn===3,'fallback turn');await screen('fallback-1280x720.png');report.screenshots.push('fallback-1280x720.png');
    await call('Page.removeScriptToEvaluateOnNewDocument',{identifier:unavailable.identifier});report.checks.push('Unavailable atlas: pencil fallback renders, exact saved state resumes and turns remain playable');
    await click('.back');await waitFor(()=>location.pathname==='/games.html'&&!!document.querySelector('a.game-card'),'return to lobby');assert((await evaluate(()=>location.search)).includes('lang=zh-CN'));
    await evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.images,img=>img.complete?Promise.resolve():new Promise(resolve=>{img.addEventListener('load',resolve,{once:true});img.addEventListener('error',resolve,{once:true});})));});
    await call('Page.navigate',{url:'about:blank'});
    report.checks.push('Local HTTP server: actual lobby card entry, policy and turn play, exact reload continuation, return to lobby with language retained');
  } finally {await new Promise(resolve=>server.close(resolve));}
  report.errors=events.filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Network.loadingFailed'&&!e.params.canceled||e.method==='Network.responseReceived'&&e.params.response.status>=400).map(e=>e.params.exceptionDetails?.exception?.description||(e.params.errorText?e.params.errorText+' '+(events.find(r=>r.method==='Network.requestWillBeSent'&&r.params.requestId===e.params.requestId)?.params.request.url||''):e.params.response?.url));
  assert.deepEqual(report.errors,[]);succeeded=true;report.status='passed';report.layoutCount=report.layouts.length;fs.writeFileSync(path.join(out,'browser-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,layouts:report.layoutCount,checks:report.checks,screenshots:report.screenshots,errors:report.errors},null,2));
})().catch(async error=>{report.status='failed';report.failure=error.stack;try{report.failureBounds=await bounds();await screen('failure.png');}catch{}fs.writeFileSync(path.join(out,'browser-report.json'),JSON.stringify(report,null,2));console.error(error);process.exitCode=1;}).finally(async()=>{
  for(const p of pending.values()){clearTimeout(p.timer);p.reject(new Error('Browser test closed'));}pending.clear();
  browser.kill();await new Promise(resolve=>{if(browser.exitCode!==null)return resolve();browser.once('exit',resolve);setTimeout(resolve,2000);});
  // Only the private temporary profile created above may be removed.
  const resolved=path.resolve(profile),allowed=path.resolve(out)+path.sep;assert(resolved.startsWith(allowed)&&path.basename(resolved).startsWith('profile-'));
  for(let i=0;i<8;i++){try{fs.rmSync(resolved,{recursive:true,force:true});break;}catch{await sleep(150);}}
  if(succeeded)console.log('Private browser closed; user browser untouched.');
});
