const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'../..'),all=require('./targets.json');
const targets=process.env.GAMES?all.filter(g=>process.env.GAMES.split(',').includes(g.slug)):all;
const views=[{width:320,height:568},{width:568,height:320},{width:768,height:1024},{width:1280,height:720}];
const inspect=()=>{
 const shown=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&!e.closest('[hidden]');};
 const modal=[...document.querySelectorAll('dialog[open],[aria-modal=true]')].filter(shown).at(-1);
 const controls=[...document.querySelectorAll('button,a,input,select')].filter(e=>shown(e)&&!e.disabled&&!e.closest('[inert]')&&(!modal||modal.contains(e)));
 const clipped=controls.filter(e=>{const r=e.getBoundingClientRect(); if(e.closest('dialog[open]'))return false;return r.x< -1||r.y< -1||r.right>innerWidth+1||r.bottom>innerHeight+1;}).map(e=>e.id||e.textContent.trim().slice(0,35));
 return {lang:document.documentElement.lang,overflow:[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight],clipped,back:[...document.querySelectorAll('a')].find(e=>e.href.includes('/games.html'))?.href,missing:[...document.querySelectorAll('[data-i18n]')].filter(e=>shown(e)&&e.textContent===e.dataset.i18n).map(e=>e.dataset.i18n)};
};
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-networking']});const results=[];
 try{for(const game of targets){
  const result={slug:game.slug,errors:[],resources:[],checks:[],inputs:[]};results.push(result);
  const context=await browser.newContext({viewport:views[3],locale:'zh-CN',hasTouch:true});const page=await context.newPage();
  page.on('pageerror',e=>result.errors.push(e.message));page.on('requestfailed',r=>result.resources.push(r.url()));
  try{
   await page.goto(pathToFileURL(path.join(root,'games',game.slug,'index.html')).href+'?lang=zh-CN');
   for(const view of views){await page.setViewportSize(view);await page.waitForTimeout(65);result.checks.push({phase:'initial',view,...await page.evaluate(inspect)});}
   const start=page.getByRole('button',{name:/^(开始|开始游戏|出发|启程|开工|开始值班|开始演出|开始垂钓|扬帆|进入|开始拍摄|开始挑战)/}).first();
   if(await start.count()&&await start.isVisible()&&await start.isEnabled()){await start.click({timeout:2000});result.inputs.push('start');}
   for(const key of ['ArrowLeft','ArrowRight'])await page.keyboard.press(key);
   for(const id of ['quality-hint','quality-undo']){const b=page.locator('#'+id);if(await b.count()&&await b.isVisible()&&await b.isEnabled()){await b.click({timeout:2000});result.inputs.push(id);}}
   for(const view of views){await page.setViewportSize(view);await page.waitForTimeout(70);result.checks.push({phase:'active',view,...await page.evaluate(inspect)});}
   for(const lang of ['en','ja','ko','fr','de','es','pt-BR']){await page.evaluate(lang=>BooplandI18n.setLanguage(lang,false),lang);result.checks.push({phase:'locale',expected:lang,...await page.evaluate(inspect)});}
   await page.evaluate(()=>BooplandI18n.setLanguage('zh-CN',false));await page.setViewportSize(views[3]);
   await page.screenshot({path:path.join(__dirname,game.slug+'-desktop.png')});
   await page.setViewportSize(views[1]);await page.screenshot({path:path.join(__dirname,game.slug+'-landscape.png')});
  }catch(e){result.failure=e.message;}finally{await context.close();}
  result.errors=[...new Set(result.errors)];console.log(JSON.stringify({slug:game.slug,errors:result.errors,failure:result.failure,warnings:result.checks.filter(c=>c.overflow.some(x=>x>1)||c.clipped.length).length}));
  fs.writeFileSync(path.join(__dirname,'browser'+(process.env.GAMES?'-selected':'')+'.json'),JSON.stringify(results,null,2));
 }}finally{await browser.close();}
 process.exitCode=results.some(r=>r.errors.length||r.failure||r.resources.length)?1:0;
})();
