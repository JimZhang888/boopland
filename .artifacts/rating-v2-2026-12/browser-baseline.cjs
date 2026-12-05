'use strict';
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {inspectLayout}=require('../trending-20-2026-12/ux-audit.cjs');
const adapters=require('../trending-20-2026-12/ux-adapters.cjs');
const manifest=require('./manifest.json'),root=path.resolve(__dirname,'../..');
const selected=process.argv.slice(2),games=manifest.games.filter(g=>!selected.length||selected.includes(g.slug));
const output=path.join(__dirname,'browser-baseline.json'),screens=path.join(__dirname,'screens');
fs.mkdirSync(screens,{recursive:true});
const viewports=[{width:320,height:568},{width:568,height:320},{width:768,height:1024},{width:1280,height:720}];
const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
const report={date:'2026-12-05',startedAt:new Date().toISOString(),method:'Isolated Chromium, file://, real Playwright pointer/key inputs, viewport/touch emulation; preliminary coverage, NOT complete playthroughs or audio listening.',games:[]};
if(selected.length&&fs.existsSync(output))report.games=JSON.parse(fs.readFileSync(output,'utf8')).games.filter(g=>!selected.includes(g.slug));
function save(){fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');}
function stateSnapshot(){const saved={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k!=='boopland-language')saved[k]=localStorage.getItem(k);}return{saved,text:document.body.innerText.slice(0,16000),htmlPhase:document.documentElement.dataset.phase||null};}
async function audit(browser,g){
 const started=Date.now(),context=await browser.newContext({viewport:viewports[3],locale:'zh-CN',hasTouch:true}),page=await context.newPage();page.setDefaultTimeout(2500);
 const r={slug:g.slug,id:g.id,title:g.title,sourceHash:g.sourceHash,startedAt:new Date().toISOString(),errors:[],resources:[],inputs:[],phases:[],localeChecks:[],coverage:{fullJourney:false,audioListening:false,physicalDevice:false}};
 const dir=path.join(screens,g.slug);fs.mkdirSync(dir,{recursive:true});let capture=true;
 page.on('pageerror',e=>{if(capture)r.errors.push(e.message);});page.on('requestfailed',q=>{if(capture)r.resources.push({url:q.url(),error:q.failure()?.errorText});});
 async function snapshot(phase,shot=true){const layout=await page.evaluate(inspectLayout);const record={phase,...layout};if(shot){const file=path.join(dir,phase+'.png');await page.screenshot({path:file});record.screenshot=path.relative(root,file).replaceAll('\\','/');}r.phases.push(record);return layout;}
 async function input(selector,reason,{allowScroll=false,kind='mouse'}={}){const loc=page.locator(selector).first();const action={selector,reason,kind,delivered:false};try{if(!await loc.count()||!await loc.isVisible()||!await loc.isEnabled()){action.reason+=' (not available)';return action;}if(allowScroll)await loc.scrollIntoViewIfNeeded();const p=await loc.evaluate(e=>{const b=e.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2,hit=document.elementFromPoint(x,y);return{x,y,hit:!!hit&&(hit===e||e.contains(hit)),inside:x>=0&&y>=0&&x<innerWidth&&y<innerHeight};});action.point=p;if(p.hit&&p.inside){if(kind==='touch')await page.touchscreen.tap(p.x,p.y);else await page.mouse.click(p.x,p.y);action.delivered=true;await page.waitForTimeout(100);}}catch(e){action.error=e.message;}finally{r.inputs.push(action);}return action;}
 try{
  await page.goto(pathToFileURL(path.resolve(root,g.entry)).href+'?lang=zh-CN',{waitUntil:'load',timeout:15000});await page.waitForTimeout(120);
  r.initial=await page.evaluate(stateSnapshot);let current=await snapshot('initial');const adapter=adapters[g.slug];
  let start=adapter?.start;
  if(!start){const candidates=current.controls.filter(c=>c.tag==='BUTTON'&&c.hit&&c.inside&&!/sound|audio|music|help|pause|restart|reset/i.test(c.element));const c=candidates.find(c=>/^#(?:start|start-game|start-button|begin|overlay-action|primary-action)$/.test(c.element))||candidates.find(c=>/^(?:[▶▷♪✦]\s*)?(开始|进入|出发|启程|开启时代|开局|发牌|上班|起航|启航|踏入|踏上|走进|潜入|打开店门|坐下|放飞|写下|翻开|知道了|我知道了|Start|Play|Begin)/i.test(c.text))|| (current.modal?candidates.find(c=>/primary/.test(c.identity)):null);start=c?.selector;}
  if(start)await input(start,'dismiss intro or start',{allowScroll:true});
  await snapshot('after-start');
  if(adapter?.play){try{r.meaningfulInput=await adapter.play({page,input,snapshot,lang:'zh-CN',viewport:viewports[3]});}catch(e){r.adapterError=e.message;}}
  else{for(const key of ['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'])await page.keyboard.press(key);r.inputs.push({kind:'keyboard',keys:['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'],delivered:true,reason:'generic input smoke only; not proof of a meaningful move'});}
  r.afterInput=await page.evaluate(stateSnapshot);await snapshot('after-input');
  for(const viewport of viewports){await page.setViewportSize(viewport);await page.waitForTimeout(90);await snapshot(`playing-${viewport.width}x${viewport.height}`);for(const lang of languages){await page.evaluate(lang=>window.BooplandI18n?.setLanguage(lang,false),lang);await page.waitForTimeout(35);const layout=await page.evaluate(inspectLayout);r.localeChecks.push({viewport,lang,actualLanguage:layout.language,overflowX:Math.max(0,layout.document.scrollWidth-viewport.width),overflowY:Math.max(0,layout.document.scrollHeight-viewport.height),untranslatedKeys:layout.untranslatedKeys,modal:layout.modal?.element,controlsOutside:layout.controls.filter(c=>!c.inside).map(c=>({text:c.text,primary:c.primary,scrollable:c.ancestors.some(a=>a.canScroll)})),back:layout.controls.find(c=>c.back)?.href||null});}await page.evaluate(()=>BooplandI18n.setLanguage('zh-CN',false));}
  await page.setViewportSize(viewports[3]);await page.waitForTimeout(60);current=await page.evaluate(inspectLayout);
  const help=current.controls.find(c=>c.tag==='BUTTON'&&c.hit&&/^(玩法|帮助|说明|指南|规则|\?)$/.test(c.text));if(help){await input(help.selector,'open visible help');await snapshot('help');}
  r.finalState=await page.evaluate(stateSnapshot);r.runtimeMs=Date.now()-started;
 }catch(e){r.error=e.stack;try{await snapshot('audit-error');}catch{}}
 finally{capture=false;await context.close();r.elapsedMs=Date.now()-started;r.errors=[...new Set(r.errors)];r.finishedAt=new Date().toISOString();report.games.push(r);save();console.log(JSON.stringify({slug:g.slug,phases:r.phases.length,localeChecks:r.localeChecks.length,errors:r.errors,error:r.error?.split('\n')[0],adapterError:r.adapterError,meaningfulInput:!!r.meaningfulInput?.verified}));}
}
(async()=>{const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking']});report.browserVersion=browser.version();try{for(const g of games)await audit(browser,g);}finally{await browser.close();report.finishedAt=new Date().toISOString();save();}})().catch(e=>{report.error=e.stack;save();console.error(e);process.exitCode=1;});
