const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const E=require('./engine.js'),{planning}=require('./balance.test.cjs');
const {env,sleep,pathToFileURL}=require('D:/boopland/.qa/desk-curling-browser.cjs');
const out=path.join(__dirname,'qa');fs.mkdirSync(out,{recursive:true});
env(async({root,page})=>{
 const c=await page(),file=pathToFileURL(path.join(__dirname,'index.html')).href+'?lang=zh-CN';
 const report={checks:[],days:[],errors:[]};let touch=false;
 async function click(sel){const p=await c.val(selector=>{const e=document.querySelector(selector);if(!e)throw Error('Missing '+selector);const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,disabled:e.disabled,hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest(selector)===e};},sel);assert.equal(!!p.disabled,false,sel+' disabled');assert.equal(p.hit,true,sel+' covered');if(touch)await c.tap(p.x,p.y);else{await c.call('Input.dispatchMouseEvent',{type:'mousePressed',x:p.x,y:p.y,button:'left',clickCount:1});await c.call('Input.dispatchMouseEvent',{type:'mouseReleased',x:p.x,y:p.y,button:'left',clickCount:1});await sleep(25);}}
 async function key(key,code=key){await c.call('Input.dispatchKeyEvent',{type:'keyDown',key,code});await c.call('Input.dispatchKeyEvent',{type:'keyUp',key,code});await sleep(20);}
 async function cell(n){await c.val(i=>document.querySelector(`[data-cell="${i}"]`).focus(),n);await key('Enter');}
 async function shot(name){const p=await c.call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(p.data,'base64'));}
 const get=()=>c.val(()=>TidalGame.getState());
 await c.size(1280,800,false);const fixture=await c.call('Page.addScriptToEvaluateOnNewDocument',{source:'localStorage.setItem("boopland-tidal-table-v1",'+JSON.stringify(JSON.stringify(E.initial(2)))+');'});await c.nav(file);await c.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:fixture.identifier});await click('#begin');
 for(let day=1;day<=14;day++){
  const s=await get(),plan=planning(s);const expected=E.clone(s);
  for(const [type,...args]of plan){assert.equal(E[type](expected,...args),null);if(type==='move'){await cell(args[0]);await click('#move-building');await cell(args[1]);}else if(type==='build'){await click(`[data-tool="${args[0]}"]`);await cell(args[1]);}else if(type==='upgrade'){await cell(args[0]);await click('#upgrade-building');}else if(type==='setMenu'){await click(`[data-recipe="${args[0]}"]`);await click(`[data-price="${args[1]}"]`);}else if(type==='buy')await click('#buy-'+args[0]);}
  assert.deepEqual(await get(),expected,'Day '+day+' preparation');
  if(day===7){await shot('expanded-cafe');fs.writeFileSync(path.join(out,'day-7-save.json'),JSON.stringify(await get(),null,2));}
  await click('#open');
  if(day===3){await c.nav(file);assert.equal((await get()).phase,'service');await sleep(100);await click('#finish');report.checks.push('Reload during service resumes without duplicated income');}
  else if(day===7){await sleep(1700);await shot('festival-service');await click('#finish');}
  else await click('#finish');
  E.open(expected);E.settle(expected);assert.deepEqual(await get(),expected,'Day '+day+' settlement');report.days.push(expected.history.at(-1));
  if(day===8){await c.nav(file);assert.equal((await get()).history.length,8);assert.equal(await c.val(()=>document.querySelector('#dialog').open),true);report.checks.push('Daily report survives reload and preserves ledger');}
  if(day===14)await shot('final-receipt');await click('#next-day');
 }
 assert.equal((await get()).phase,'ending');assert.ok(E.medals(await get()).every(Boolean));await shot('three-star-ending');
 await click('#continue-game');assert.equal((await get()).day,15);report.checks.push('Fourteen days played through UI with construction, upgrades, recipes, price changes, supplies, three-star ending and endless continuation');
 await c.size(390,844,true);touch=true;await click('[data-tool="table"]');const s=await get(),empty=s.board.findIndex(b=>!b);await click(`[data-cell="${empty}"]`);assert.equal((await get()).board[empty].type,'table');await click('#undo');assert.equal((await get()).board[empty],null);await click('#journal');await click('#restart');await click('#confirm-restart');await click('#begin');assert.equal((await get()).day,1);report.checks.push('Actual touch build, undo and confirmed restart on phone');
 await click('#help');await shot('mobile-help');await click('#close-dialog');touch=false;await c.size(1280,720,false);
 // Invalid data and blocked storage remain playable.
 const bad=await c.call('Page.addScriptToEvaluateOnNewDocument',{source:'localStorage.setItem("boopland-tidal-table-v1","{broken");'});await c.nav(file);await c.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:bad.identifier});assert.equal((await get()).day,1);assert.ok((await c.val(()=>document.querySelector('#toast').textContent)).includes('存档'));await click('#begin');
 const blocker=await c.call('Page.addScriptToEvaluateOnNewDocument',{source:"Storage.prototype.getItem=function(){throw new DOMException('blocked','SecurityError')};Storage.prototype.setItem=function(){throw new DOMException('blocked','SecurityError')};"});
 await c.nav(file);await click('#begin');await click('#open');await click('#finish');assert.equal((await get()).history.length,1);assert.ok((await c.val(()=>document.querySelector('#save-state').textContent)).includes('无法保存'));await c.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:blocker.identifier});report.checks.push('Corrupt save and denied storage recover without blocking gameplay');
 // All dialog types stay within the viewport; their content scrolls inside.
 await click('#next-day');for(const [w,h]of [[320,568],[568,320],[390,844]]){await c.size(w,h,w<600);await click('#journal');const r=await c.val(()=>{const e=document.querySelector('#dialog'),b=e.getBoundingClientRect();return {x:b.x,y:b.y,right:b.right,bottom:b.bottom,w:innerWidth,h:innerHeight};});assert.ok(r.x>=0&&r.y>=0&&r.right<=r.w&&r.bottom<=r.h);await click('#close-dialog');}report.checks.push('Portrait and short-landscape dialogs are bounded and scroll internally');
 report.errors=c.errors();assert.deepEqual(report.errors,[]);fs.writeFileSync(path.join(out,'playthrough-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({checks:report.checks,days:report.days.length,errors:report.errors},null,2));
}).catch(e=>{console.error(e);process.exitCode=1;});
