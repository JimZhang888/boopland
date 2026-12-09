'use strict';
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'../..'),box={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'gamelist.js'),'utf8'),box);
const games=JSON.parse(fs.readFileSync(path.join(__dirname,'scope.json'),'utf8')).games;
const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR'],sizes=[[1280,720],[390,844],[568,320],[320,568]];
const report={browser:null,checks:[],errors:[],screenshots:[]};
async function prepare(p,slug){
  if(slug==='ink-poker'){await p.locator('#modalFooter .primary').click();await p.locator('#hand [data-card]').first().click();}
  if(slug==='paper-spire'){await p.locator('#seed-input').fill('PAPER');await p.locator('[data-modal=start]').click();await p.locator('[data-action=enter]:not(:disabled)').first().click();await p.locator('[data-action=select]').first().click();}
  if(slug==='skybound-caravan'){await p.locator('[data-a=start]').click();await p.keyboard.press('Escape');await p.locator('[data-a=cargo]').click();}
  if(slug==='paper-2048')await p.keyboard.press('ArrowLeft');
  if(slug==='pocket-traffic'){await p.locator('#hint').click();await p.waitForFunction(()=>!document.querySelector('#hint').disabled);await p.locator('#hint').click();await p.locator('#restart').click();}
  if(slug==='pocket-civilization'){await p.locator('#start-game').click();await p.locator('#next-unit').click();}
  if(slug==='hex-meadow'){
    let completed=false;
    for(let turn=0;turn<30;turn++){
      const action=await p.evaluate(()=>{const s=HexMeadow.restore(JSON.parse(localStorage.getItem('boopland-hex-meadow-v1')).game);return HexMeadow.frontier(s).flatMap(c=>Array.from({length:6},(_,rotation)=>({...c,rotation}))).map(a=>({...a,...HexMeadow.preview(s,a.q,a.r,a.rotation)})).filter(a=>a.valid).sort((a,b)=>b.gained-a.gained)[0];});
      assert.ok(action);await p.locator(`[data-cell="${action.q},${action.r}"]`).click();for(let n=0;n<action.rotation;n++)await p.locator('#rotate-right').click();
      if(action.finished.length){completed=true;break;}await p.locator('#place').click();
    }
    assert.ok(completed,'reach a reward preview using normal placement controls');
  }
  if(slug==='pipe-workshop'){await p.locator('#board [tabindex="0"]').focus();await p.keyboard.press('h');}
  if(slug==='cloud-vow'){await p.locator('#far-journey').click();await p.locator('[data-act="j:fresh"]').click();while(await p.locator('#dialogue').isVisible())await p.locator('[data-act=nextDialogue]').click();await p.locator('#team').click();await p.locator('[data-act="j:modal:jSkills"]').click();}
  if(slug==='backpack-frontier'){if(await p.locator('#modal').evaluate(e=>e.open))await p.locator('#modalClose').click();await p.locator('#board [data-uid]').first().focus();await p.keyboard.press('Enter');}
  if(slug==='maxtd')await p.locator('[data-type=rifle]').click();
}
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});report.browser=await b.version();
 try{
  for(const game of games){const slug=game.path.split('/')[2],p=await b.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce',hasTouch:true});p.setDefaultTimeout(8000);p.on('pageerror',e=>report.errors.push({slug,error:e.message}));
   try{
    await p.goto(pathToFileURL(path.join(root,game.path)).href+'?lang=zh-CN');await p.evaluate(()=>document.fonts.ready);await prepare(p,slug);
    for(const lang of languages){await p.evaluate(l=>BooplandI18n.setLanguage(l,false),lang);
     for(const [width,height]of sizes){await p.setViewportSize({width,height});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      const layout=await p.evaluate(()=>{
       const dialogs=[...document.querySelectorAll('dialog[open],[role=dialog]')].filter(e=>e.getClientRects().length&&!e.closest('[hidden]'));
       const scope=dialogs.at(-1)||document;
       const controls=[...scope.querySelectorAll('button,a[href]')].filter(e=>e.getClientRects().length&&!e.closest('[hidden],[inert]')&&!e.disabled);
       const clipped=controls.filter(e=>{const r=e.getBoundingClientRect();if(r.width===0||r.height===0)return false;let n=e.parentElement;while(n&&n!==document.body){const s=getComputedStyle(n);if(/auto|scroll/.test(s.overflowX+' '+s.overflowY))return false;n=n.parentElement;}return r.left< -1||r.top< -1||r.right>innerWidth+1||r.bottom>innerHeight+1;}).map(e=>({id:e.id,text:e.textContent.slice(0,30)}));
       return{width:innerWidth,height:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,clipped,title:document.title,lang:document.documentElement.lang};
      });
      const passed=layout.sw<=width+1&&layout.sh<=height+1&&!layout.clipped.length&&layout.lang===lang;
      report.checks.push({slug,lang,width,height,passed,...layout});
      if(lang==='zh-CN'&&width!==320){const file=slug+'-'+width+'.png';await p.screenshot({path:path.join(__dirname,file)});report.screenshots.push(file);}
     }
    }
    console.log(slug+': '+report.checks.filter(r=>r.slug===slug&&r.passed).length+'/32');
   }catch(e){report.errors.push({slug,error:e.message});console.log(slug+': '+e.message.slice(0,180));}finally{await p.close();}
  }
 }finally{await b.close();fs.writeFileSync(path.join(__dirname,'layout.json'),JSON.stringify(report,null,2));}
 if(report.errors.length||report.checks.some(r=>!r.passed))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
