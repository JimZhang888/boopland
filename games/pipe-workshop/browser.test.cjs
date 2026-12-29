'use strict';
// Optional browser QA. Node >=22 + an installed Chrome/Edge; no npm dependency.
// Only launches and closes its own hidden browser and writes inside this folder.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url'),http=require('node:http');
const E=require('./engine.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const output=path.join(__dirname,'qa');
const chromePath=process.env.PIPE_WORKSHOP_BROWSER||[
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
].find(p=>fs.existsSync(p));
if(!chromePath)throw new Error('Set PIPE_WORKSHOP_BROWSER to a Chromium browser executable.');
class CDP {
  constructor(child){
    this.child=child;this.id=0;this.pending=new Map();this.events=[];this.session=null;let buffer='';
    child.stdio[4].on('data',chunk=>{
      buffer+=chunk;let split;
      while((split=buffer.indexOf('\0'))>=0){
        const line=buffer.slice(0,split);buffer=buffer.slice(split+1);if(!line)continue;
        const item=JSON.parse(line);
        if(item.id){const task=this.pending.get(item.id);if(task){clearTimeout(task.timer);this.pending.delete(item.id);item.error?task.reject(new Error(item.error.message)):task.resolve(item.result);}}
        else this.events.push(item);
      }
    });
  }
  call(method,params={}){
    const id=++this.id,message={id,method,params};
    if(this.session&&!/^(Target|Browser)\./.test(method))message.sessionId=this.session;
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{this.pending.delete(id);reject(new Error('CDP timeout: '+method));},15000);
      this.pending.set(id,{resolve,reject,timer});this.child.stdio[3].write(JSON.stringify(message)+'\0');
    });
  }
  async val(fn,...args){
    const expression=typeof fn==='string'?fn:'('+fn.toString()+')('+args.map(a=>JSON.stringify(a)).join(',')+')';
    const result=await this.call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(result.exceptionDetails)throw new Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);
    return result.result.value;
  }
  async nav(url){
    const marker=this.events.length;const result=await this.call('Page.navigate',{url});assert.ok(!result.errorText,result.errorText);
    for(let i=0;i<200;i++){if(this.events.slice(marker).some(e=>e.method==='Page.loadEventFired'))break;await sleep(20);}
    await this.val('document.fonts.ready.then(()=>true)');await sleep(60);
  }
  async size(width,height){
    await this.call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<1000||height<500});
    await this.call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await sleep(65);
  }
  async point(selector){return this.val(s=>{const e=document.querySelector(s);if(!e)throw new Error('Missing element: '+s);e.scrollIntoView({block:'nearest',inline:'nearest'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];},selector);}
  async click(selector,button='left'){
    const [x,y]=await this.point(selector);
    await this.call('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button,clickCount:1});
    await this.call('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button,clickCount:1});await sleep(12);
  }
  async tap(selector){const [x,y]=await this.point(selector);await this.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await this.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(25);}
  async key(key,code,modifiers=0){await this.call('Input.dispatchKeyEvent',{type:'keyDown',key,code,modifiers});await this.call('Input.dispatchKeyEvent',{type:'keyUp',key,code,modifiers});}
  errors(){return this.events.filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Network.loadingFailed'&&!e.params.canceled).map(e=>e.params.exceptionDetails?.exception?.description||e.params.errorText);}
}
async function main(){
  fs.mkdirSync(output,{recursive:true});
  const profile=fs.mkdtempSync(path.join(__dirname,'.browser-profile-'));
  const child=spawn(chromePath,['--headless=new','--disable-gpu','--disable-background-networking','--disable-breakpad','--disable-extensions','--disable-sync','--no-first-run','--no-default-browser-check','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']});
  const c=new CDP(child);let server;
  const result={browser:path.basename(chromePath),levelCount:E.LEVELS.length,chapterCount:E.CHAPTERS.length,checks:[],viewports:[],screenshots:[],errors:[]};
  try{
    const target=await c.call('Target.createTarget',{url:'about:blank'});c.session=(await c.call('Target.attachToTarget',{targetId:target.targetId,flatten:true})).sessionId;
    for(const name of ['Page','Runtime','Network'])await c.call(name+'.enable');
    const url=pathToFileURL(path.join(__dirname,'index.html')).href;
    const save=()=>c.val("JSON.parse(localStorage.getItem('boopland-pipe-workshop-v1'))");
    const chapter=async id=>c.val(value=>{const select=document.querySelector('#chapter-select');select.value=String(value);select.dispatchEvent(new Event('change',{bubbles:true}));},id);
    async function chooseLevel(id){await c.tap('#levels');await chapter(E.LEVELS[id].chapter);await c.tap('[data-level="'+id+'"]');}
    async function finishByTouch(){
      const current=(await save()).state,p=E.puzzle(current.level);
      for(let i=0;i<current.cells.length;i++)for(let n=0;n<3;n++){
        const s=(await save()).state;if(s.status==='solved'||s.cells[i]===p.solution[i])break;
        if(s.locks[i])await c.click('.tile[data-index="'+i+'"]','right');
        await c.tap('.tile[data-index="'+i+'"]');
      }
      assert.equal((await save()).state.status,'solved');assert.equal(await c.val('document.querySelector("#win-dialog").open'),true);
    }
    async function seedSavedGame(data,lang='zh-CN'){
      const source='localStorage.setItem("boopland-pipe-workshop-v1",'+JSON.stringify(JSON.stringify(data))+');';
      const script=await c.call('Page.addScriptToEvaluateOnNewDocument',{source});
      await c.nav(url+'?lang='+lang);await c.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});
    }
    await c.size(1280,720);await c.nav(url+'?lang=zh-CN');
    assert.equal(await c.val('document.querySelectorAll(".tile").length'),9);assert.equal((await save()).state.status,'playing');
    if(process.argv.includes('--art')){
      const artResult={date:'2026-12-11',checks:[],screenshots:[],viewports:[],errors:[]};
      const capture=async name=>{
        await sleep(250);
        const shot=await c.call('Page.captureScreenshot',{format:'png'});
        fs.writeFileSync(path.join(output,name),Buffer.from(shot.data,'base64'));artResult.screenshots.push(name);
      };
      assert.equal(await c.val(()=>[...document.images].every(img=>img.complete&&img.naturalWidth>0)),true);
      for(const id of [0,12,98]){
        await chooseLevel(id);
        for(const [w,h] of [[320,568],[390,844],[568,320],[768,1024],[1280,720]]){
          await c.size(w,h);const measurement=await c.val(layout);
          assert.deepEqual(measurement.scroll,[w,h]);assert.deepEqual(measurement.bad,[]);
          artResult.viewports.push({level:id+1,...measurement});
          if(id===0&&[390,1280].includes(w)||id===12&&w===1280)await capture('art-level-'+(id+1)+'-'+w+'x'+h+'.png');
        }
      }
      await chooseLevel(0);
      await c.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
      await c.click('.tile[data-index="0"]');
      assert.ok(await c.val('document.querySelector(".tile .pipe-assembly").getAnimations().length')>0,'rotation has a visible animation');
      await sleep(850);assert.equal(await c.val('document.getAnimations().filter(a=>a.playState==="running").length'),0,'visual feedback settles instead of looping');
      const report=E.report((await save()).state);
      const displayed=await c.val('parseFloat(document.querySelector("#flow-progress").style.width)');
      assert.ok(Math.abs(displayed-100*report.connected/report.total)<.01);
      await c.click('#undo');
      await c.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
      await c.click('.tile[data-index="0"]');assert.equal(await c.val('document.getAnimations().length'),0,'reduced motion suppresses all new effects');
      await c.click('#undo');
      await c.call('Emulation.setEmulatedMedia',{features:[]});
      await finishByTouch();await capture('art-completed-1280x720.png');
      await c.size(390,844);await capture('art-completed-390x844.png');
      assert.equal(await c.val(()=>{const r=document.querySelector('#win-dialog').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}),true);
      artResult.checks.push('all illustration images loaded from local files','3×3, 5×5 and 7×7 layouts across five viewport sizes','rotation animation settles; progress agrees with the water network','reduced motion disables rotation and flow animations','real touch completion and illustrated result dialog');
      artResult.errors=c.errors();assert.deepEqual(artResult.errors,[]);
      fs.writeFileSync(path.join(output,'art-results.json'),JSON.stringify(artResult,null,2));
      console.log(JSON.stringify(artResult,null,2));return;
    }
    const before=(await save()).state;
    await c.click('.tile[data-index="0"]');assert.equal((await save()).state.moves,1);
    await c.click('#undo');assert.deepEqual((await save()).state.cells,before.cells);
    await c.click('.tile[data-index="0"]','right');assert.equal((await save()).state.locks[0],true);
    await c.click('.tile[data-index="0"]');assert.deepEqual((await save()).state.cells,before.cells);
    await c.key('f','KeyF');assert.equal((await save()).state.locks[0],false);
    await c.key('ArrowRight','ArrowRight');assert.equal(await c.val('document.activeElement.dataset.index'),'1');
    await c.key('Enter','Enter');assert.equal((await save()).state.moves,1);
    await c.key('q','KeyQ');assert.deepEqual((await save()).state.cells,before.cells);
    await c.click('#check');assert.ok(await c.val('document.querySelectorAll(".leak").length')>0);
    result.checks.push('mouse turn, right-click lock, locked turn, keyboard selection/turn/reverse, undo and failed check');
    await c.size(390,844);await c.tap('#lock-mode');await c.tap('.tile[data-index="2"]');assert.equal((await save()).state.locks[2],true);
    await c.tap('#lock-mode');await c.tap('#hint');await c.tap('#hint');assert.equal((await save()).state.hints,1);
    const resumed=(await save()).state;await c.nav(url+'?lang=zh-CN');const after=(await save()).state;
    for(const property of ['cells','locks','moves','hints','checks','history'])assert.deepEqual(after[property],resumed[property]);
    await c.tap('#undo');assert.equal((await save()).state.hints,0);
    result.checks.push('touch lock mode and hint, file:// reload restores state and undo history');
    await c.tap('#restart');await c.tap('#confirm-restart');assert.deepEqual((await save()).state.cells,E.create(0).cells);assert.equal((await save()).state.moves,0);
    // Solve by real pointer input, using only the engine's reference orientation to choose clicks.
    for(let i=0;i<9;i++){
      for(let n=0;n<3;n++){
        const s=(await save()).state;if(s.status==='solved'||s.cells[i]===E.puzzle(0).solution[i])break;
        await c.tap('.tile[data-index="'+i+'"]');
      }
    }
    assert.equal((await save()).state.status,'solved');assert.equal(await c.val('document.querySelector("#win-dialog").open'),true);
    assert.ok((await save()).completed['0']);await c.tap('#next-level');assert.equal((await save()).state.level,1);
    result.checks.push('restart, complete by touch rotations, win dialog and next-level progression');
    await c.tap('#levels');assert.equal(await c.val('document.querySelector("#chapter-select").options.length'),11);
    const listed=[];
    for(const group of E.CHAPTERS){
      await chapter(group.id);const ids=await c.val(()=>[...document.querySelectorAll('[data-level]')].map(b=>Number(b.dataset.level)));
      assert.equal(ids.length,group.count);listed.push(...ids);
    }
    assert.deepEqual(listed,Array.from({length:99},(_,i)=>i));
    const menuImage=await c.call('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(output,'chapters-99-390x844.png'),Buffer.from(menuImage.data,'base64'));result.screenshots.push('chapters-99-390x844.png');
    await c.tap('#levels-dialog .close');
    await chooseLevel(29);await finishByTouch();await c.tap('#next-level');
    assert.equal((await save()).state.level,30);assert.equal(await c.val('document.querySelectorAll(".tile").length'),25);
    assert.ok((await c.val('document.querySelector("#level-caption").textContent')).includes('31 / 99'));
    await chooseLevel(98);assert.equal(await c.val('document.querySelectorAll(".tile").length'),49);
    await c.tap('#hint');await c.tap('#hint');const late=(await save()).state;await c.nav(url+'?lang=zh-CN');
    for(const property of ['level','cells','locks','hints','history'])assert.deepEqual((await save()).state[property],late[property]);
    await c.tap('#undo');await finishByTouch();
    assert.ok((await c.val('document.querySelector("#win-copy").textContent')).includes('99'));
    await c.tap('#next-level');assert.equal((await save()).state.level,1);
    await chooseLevel(98);await c.tap('#hint');await c.tap('#hint');await c.tap('#restart');await c.tap('#confirm-restart');
    assert.deepEqual((await save()).state.cells,E.create(98).cells);assert.ok((await save()).completed['98']);
    result.checks.push('all 99 levels reachable through 11 chapter menus; real touch completion of levels 30 and 99; 30→31 progression, final-level resume/undo/restart, return to unfinished level');
    const viewports=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
    function layout(){
      const bad=[];
      for(const e of document.querySelectorAll('.topbar a,.topbar button,.actions button,.secondary-actions button,.tile,#status')){
        const r=e.getBoundingClientRect();if(r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||r.width<=0||r.height<=0)bad.push(e.id||e.className);
        if(e.tagName==='BUTTON'||e.tagName==='A'){const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(!e.contains(hit))bad.push('covered:'+(e.id||e.className));}
      }
      const r=document.querySelector('#board').getBoundingClientRect();
      return {viewport:[innerWidth,innerHeight],scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],bad,board:[r.width,r.height],tile:document.querySelector('.tile').getBoundingClientRect().width};
    }
    for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']){
      await c.val(l=>BooplandI18n.setLanguage(l,false),lang);
      assert.equal(await c.val('document.documentElement.lang'),lang);
      assert.ok((await c.val('document.querySelector("#back").href')).includes('lang='+lang));
      assert.ok(!(await c.val('document.title')).includes('pipeWorkshop.'));
      assert.match(await c.val('document.querySelector("#level-caption").textContent'),/\b99\s*\/\s*99\b/,lang+' final blueprint');
      for(const [w,h] of viewports){
        await c.size(w,h);const measurement=await c.val(layout);
        assert.deepEqual(measurement.scroll,[w,h],lang+' '+w+'×'+h+' document overflow');
        assert.deepEqual(measurement.bad,[],lang+' '+w+'×'+h+' clipped/covered controls');
        assert.ok(Math.abs(measurement.board[0]-measurement.board[1])<1);result.viewports.push({lang,...measurement});
        if(lang==='zh-CN'&&[320,568,1280].includes(w)){
          const name='zh-CN-'+w+'x'+h+'.png';const screenshot=await c.call('Page.captureScreenshot',{format:'png'});
          fs.writeFileSync(path.join(output,name),Buffer.from(screenshot.data,'base64'));result.screenshots.push(name);
        }
      }
      await c.size(320,568);await c.tap('#help');assert.equal(await c.val('document.querySelector("#help-dialog").open'),true);
      const help=await c.val(()=>{const d=document.querySelector('#help-dialog');return {text:d.innerText,rect:[d.getBoundingClientRect().top,d.getBoundingClientRect().bottom],scroll:d.scrollHeight>d.clientHeight};});
      assert.ok(!help.text.includes('pipeWorkshop.'));assert.ok(help.rect[0]>=0&&help.rect[1]<=568);
      await c.tap('#help-dialog .close');
      for(const [w,h] of [[320,568],[568,320]]){
        await c.size(w,h);
        for(const action of ['#check','#lock-mode']){
          await c.tap(action);const m=await c.val(layout);assert.deepEqual(m.scroll,[w,h],lang+' dynamic status overflow');assert.deepEqual(m.bad,[]);
        }
        await c.tap('#lock-mode');await c.tap('#hint');await c.tap('#hint');
        const m=await c.val(layout);assert.deepEqual(m.scroll,[w,h]);assert.deepEqual(m.bad,[]);
        await c.tap('#undo');
        for(const [open,dialog] of [['#restart','#restart-dialog'],['#levels','#levels-dialog']]){
          await c.tap(open);
          const visible=await c.val(s=>{const d=document.querySelector(s),r=d.getBoundingClientRect(),b=d.querySelector('.close').getBoundingClientRect();return {open:d.open,inside:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,close:b.bottom<=innerHeight};},dialog);
          assert.deepEqual(visible,{open:true,inside:true,close:true});
          if(dialog==='#levels-dialog'){
            assert.equal(await c.val('document.querySelector("#chapter-select").value'),'10');
            assert.ok((await c.val('document.querySelector("#progress-caption").textContent')).includes('99'));
            assert.ok(!(await c.val('document.querySelector("#level-list").textContent')).includes('{'));
          }
          await c.tap(dialog+' .close');
        }
      }
    }
    result.checks.push('72 viewport/language combinations at 7×7 with all main controls visible and no page overflow; localized help and language-preserving lobby link');
    result.checks.push('fourteen languages: long check/lock/hint feedback and restart/level dialogs at 320×568 and 568×320');
    // Language changes must not alter the running puzzle.
    assert.equal((await save()).state.level,98);assert.ok((await save()).completed['0']);
    const legacy=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/legacy-v1.json'),'utf8'));
    await seedSavedGame(legacy.save);
    const migrated=(await save()).state;
    for(const property of ['level','cells','locks','moves','hints','history'])assert.deepEqual(migrated[property],legacy.save.state[property]);
    assert.deepEqual((await save()).completed,legacy.save.completed);
    assert.ok((await c.val('document.querySelector("#level-caption").textContent')).includes('30 / 99'));
    await c.tap('#undo');assert.equal((await save()).state.history.length,legacy.save.state.history.length-1);
    result.checks.push('original 30-level v1 saved game resumes in the expanded game without losing locks, undo history or completed stamps');
    const allCompleted={};let finalState;
    for(const level of E.LEVELS){
      let s=E.create(level.id);for(let n=0;n<s.cells.length&&s.status!=='solved';n++)s=E.act(s,{type:'hint'});
      assert.equal(s.status,'solved');allCompleted[level.id]={moves:s.moves,hints:s.hints,elapsedMs:s.elapsedMs};finalState=s;
    }
    await seedSavedGame(JSON.parse(E.encode(finalState,allCompleted)));
    for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']){
      await c.val(l=>BooplandI18n.setLanguage(l,false),lang);
      const text=await c.val('document.querySelector("#win-copy").textContent');assert.ok(text.includes('99'));assert.ok(!text.includes('{'));
      assert.equal(await c.val('document.querySelector("#next-level").textContent===BooplandI18n.t("pipeWorkshop.chooseLevel")'),true,lang+' all-complete action label');
    }
    await c.tap('#next-level');assert.equal(await c.val('document.querySelector("#levels-dialog").open'),true);
    assert.equal(await c.val('document.querySelectorAll("[data-level]").length'),9);
    await c.tap('#levels-dialog .close');await c.tap('#restart');await c.tap('#confirm-restart');
    assert.equal((await save()).state.level,98);assert.equal((await save()).state.status,'playing');assert.equal(Object.keys((await save()).completed).length,99);
    await c.nav(url+'?lang=zh-CN');assert.equal((await save()).state.level,98);assert.equal(Object.keys((await save()).completed).length,99);
    result.checks.push('99-completion saved fixture: localized full-campaign ending, no level 100, chapter return, final-level restart and reload retain all 99 stamps');
    const corrupt=await c.call('Page.addScriptToEvaluateOnNewDocument',{source:"localStorage.setItem('boopland-pipe-workshop-v1','{\"broken\":true}');"});
    await c.nav(url+'?lang=fr');
    await c.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:corrupt.identifier});
    assert.equal((await save()).state.level,0);assert.equal(await c.val('document.querySelectorAll(".tile").length'),9);
    const injected=await c.call('Page.addScriptToEvaluateOnNewDocument',{source:"Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new DOMException('Storage disabled','SecurityError')}});"});
    await c.nav(url+'?lang=de');await c.tap('.tile[data-index="0"]');assert.equal(await c.val('document.querySelector("#moves-value").textContent'),'1');
    await c.tap('#hint');await c.tap('#hint');assert.ok(await c.val('document.querySelectorAll(".locked").length')>0);
    assert.ok((await c.val('document.querySelector("#back").href')).includes('lang=de'));
    await c.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:injected.identifier});
    result.checks.push('corrupt save recovery and blocked localStorage remain playable with language propagation');
    const repo=path.resolve(__dirname,'../..');
    server=http.createServer((req,res)=>{
      const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=path.resolve(repo,'.'+pathname);
      if(!file.startsWith(repo+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
      res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'})[path.extname(file)]||'application/octet-stream');
      fs.createReadStream(file).pipe(res);
    });
    await new Promise(r=>server.listen(0,'127.0.0.1',r));
    await c.nav('http://127.0.0.1:'+server.address().port+'/games/pipe-workshop/index.html?lang=ja');
    assert.equal(await c.val('document.querySelectorAll(".tile").length'),9);await c.tap('.tile[data-index="0"]');assert.equal((await save()).state.moves,1);
    result.checks.push('ordinary static HTTP access and interaction');
    result.errors=c.errors();assert.deepEqual(result.errors,[]);
    fs.writeFileSync(path.join(output,'browser-results.json'),JSON.stringify(result,null,2));
    console.log(JSON.stringify({checks:result.checks,viewportChecks:result.viewports.length,errors:result.errors,screenshots:result.screenshots},null,2));
  }finally{
    try{await c.call('Browser.close');}catch{}
    for(let i=0;i<30&&child.exitCode===null;i++)await sleep(50);
    if(child.exitCode===null)child.kill(); // Only the process spawned above.
    if(server){server.closeAllConnections();await new Promise(r=>server.close(r));}
    await sleep(100);
    const resolved=path.resolve(profile),owner=path.resolve(__dirname)+path.sep;
    if(resolved.startsWith(owner)&&path.basename(resolved).startsWith('.browser-profile-')){
      try{fs.rmSync(resolved,{recursive:true,force:true,maxRetries:3,retryDelay:100});}catch{}
    }
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
