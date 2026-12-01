'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {pathToFileURL}=require('node:url');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'../..'),plan=JSON.parse(fs.readFileSync(path.join(__dirname,'plan.json'),'utf8'));
const out=path.join(__dirname,'ux-results.json'),statusPath=path.join(__dirname,'ux-status.json'),screens=path.join(__dirname,'ux-screens');
const watch=process.argv.includes('--watch'),force=process.argv.includes('--force'),onlyArg=process.argv.find(a=>a.startsWith('--only='));
const selected=onlyArg?new Set(onlyArg.slice(7).split(',')):null;
const games=plan.games.filter(g=>!selected||selected.has(g.slug));
const viewports=[{width:320,height:568},{width:568,height:320},{width:1280,height:720}];
const languages=['zh-CN','de'];
const AUDIT_VERSION=3;
const START=/(?:^|[\s._-])(?:start|begin|play|newrun|new-game|newgame|launch)(?:[\s._-]|$)|^(开始|进入|出发|启程|开启|踏上|新旅程|新冒险|新的一天|继续旅程|继续游戏|继续探险|继续攀登)|^(Starten|Beginnen|Spielen|Aufbrechen|Losgehen|Neue Reise|Neues Spiel|Neue Partie|Expedition beginnen)/i;
const HELP=/^(玩法|规则|帮助|说明|手记|How to play|Help|Rules|Hilfe|Regeln|Anleitung)$|(?:^|[\s._-])help(?:[\s._-]|$)/i;
const CLOSE=/^(关闭|返回游戏|继续|知道了|返回|取消|Close|Resume|Continue|Cancel|Schließen|Fortsetzen|Weiter|Zurück|Abbrechen|×|✕)$/i;
let report={startedAt:new Date().toISOString(),browser:'Isolated headless Chrome / Playwright',gate:'Only parseable delivery.json with complete/completed status and an existing index.html is eligible.',languages,viewports,games:[],limitations:['Independent UI smoke and layout evidence, not a full campaign proof or a replacement for the author rule suites.','Mouse and Chromium-emulated touchscreen input; no physical-device, Safari, Firefox or assistive-technology testing.','Scrollable secondary choices are observations, not automatically classified as defects. Inert controls behind a modal are excluded.']};
try{report={...report,...JSON.parse(fs.readFileSync(out,'utf8'))};}catch{}
fs.mkdirSync(screens,{recursive:true});
function atomicJson(filename,data){const temp=filename+'.tmp';fs.writeFileSync(temp,JSON.stringify(data,null,2)+'\n');fs.renameSync(temp,filename);}
function fingerprint(slug){const dir=path.join(root,'games',slug),files=[];function walk(at){for(const e of fs.readdirSync(at,{withFileTypes:true})){if(e.name.startsWith('.')||['verification','test-results','qa','test-artifacts','node_modules'].includes(e.name))continue;const file=path.join(at,e.name);if(e.isDirectory())walk(file);else if(/\.(?:html|css|js|svg|json)$/i.test(e.name)&&!/(?:test|browser|delivery|catalog|balance)/i.test(e.name))files.push(file);}}walk(dir);const hash=crypto.createHash('sha256');for(const f of files.sort())hash.update(path.relative(dir,f)).update(fs.readFileSync(f));return hash.digest('hex');}
function readiness(g){let delivery=null,error=null;try{delivery=JSON.parse(fs.readFileSync(path.join(root,'games',g.slug,'delivery.json'),'utf8'));}catch(e){if(e.code!=='ENOENT')error=e.message;}const entry=fs.existsSync(path.join(root,'games',g.slug,'index.html'));const complete=!!delivery&&/^complete(d)?$/i.test(String(delivery.status));return{slug:g.slug,title:g.title,entry,deliveryStatus:delivery?.status||null,eligible:entry&&complete,delivery,error};}
function save(){report.updatedAt=new Date().toISOString();report.summary={audited:report.games.length,total:plan.games.length,scenarios:report.games.reduce((n,g)=>n+g.scenarios.length,0),confirmedDefects:report.games.reduce((n,g)=>n+(g.confirmedDefects?.length||0),0),reviewCandidates:report.games.reduce((n,g)=>n+g.reviewCandidates.length,0),pageErrors:report.games.reduce((n,g)=>n+g.pageErrors.length,0),resourceFailures:report.games.reduce((n,g)=>n+g.resourceFailures.length,0)};atomicJson(out,report);}
function inspectLayout(){
 for(const old of document.querySelectorAll('[data-ux-id]'))old.removeAttribute('data-ux-id');
 const visible=e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;for(let n=e;n&&n instanceof Element;n=n.parentElement){const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden'||n.hidden||n.getAttribute('aria-hidden')==='true')return false;}return true;};
 const name=e=>e.id?'#'+e.id:e.tagName.toLowerCase()+(typeof e.className==='string'&&e.className.trim()?'.'+e.className.trim().split(/\s+/).join('.'): '');
 const rect=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};};
 const native=[...document.querySelectorAll('dialog[open]')].filter(visible).filter(e=>{try{return e.matches(':modal');}catch{return true;}}).at(-1);
 const aria=[...document.querySelectorAll('[role="dialog"][aria-modal="true"]')].filter(visible).at(-1);
 const custom=!native&&!aria?[...document.querySelectorAll('.overlay,.modal-overlay,#overlay')].filter(visible).filter(e=>getComputedStyle(e).position==='fixed').at(-1):null;
 const modal=native||aria||custom;
 const exposedLobbyLink=e=>{if(native||e.tagName!=='A'||!/\/games\.html(?:[?#]|$)/.test(e.href))return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!hit&&(hit===e||e.contains(hit));};
 const eligible=[...document.querySelectorAll('button,a[href],input:not([type="hidden"]),select,[role="button"]')].filter(visible).filter(e=>(!modal||modal.contains(e)||exposedLobbyLink(e))&&!e.closest('[inert]')&&!e.disabled&&e.getAttribute('aria-disabled')!=='true');
 const controls=eligible.map((e,index)=>{
  e.setAttribute('data-ux-id',String(index));const r=rect(e),s=getComputedStyle(e),cx=r.x+r.w/2,cy=r.y+r.h/2,hit=document.elementFromPoint(cx,cy),inside=r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;
  const ancestors=[];for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const st=getComputedStyle(p),overflowX=p.scrollWidth>p.clientWidth+2,overflowY=p.scrollHeight>p.clientHeight+2;if((overflowX&&/(auto|scroll|hidden|clip)/.test(st.overflowX))||(overflowY&&/(auto|scroll|hidden|clip)/.test(st.overflowY)))ancestors.push({selector:name(p),rect:rect(p),scrollWidth:p.scrollWidth,clientWidth:p.clientWidth,scrollHeight:p.scrollHeight,clientHeight:p.clientHeight,scrollTop:p.scrollTop,overflowX:st.overflowX,overflowY:st.overflowY,canScroll:(overflowY&&/(auto|scroll)/.test(st.overflowY))||(overflowX&&/(auto|scroll)/.test(st.overflowX))});}
  const text=(e.innerText||e.getAttribute('aria-label')||e.title||e.id||'').trim().replace(/\s+/g,' '),identity=[e.id,e.getAttribute('data-action'),e.getAttribute('data-i18n'),e.className,text].filter(x=>typeof x==='string').join(' '),back=e.tagName==='A'&&/\/games\.html(?:[?#]|$)/.test(e.href);
  return{index,selector:`[data-ux-id="${index}"]`,element:name(e),tag:e.tagName,text:text.slice(0,140),identity:identity.slice(0,240),href:e.href||null,back,primary:back||/(primary|start|begin|launch|continue|resume|restart|close|cancel|pause|end-turn|next-day|confirm)/i.test(identity)||/^(开始|进入|出发|启程|继续|关闭|返回|取消|暂停|新一局|结束回合|下一天|Schließen|Starten|Beginnen|Fortsetzen|Abbrechen)/.test(text),rect:r,inside,hit:!!hit&&(hit===e||e.contains(hit)),hitElement:hit?name(hit):null,ancestors};
 });
 return{title:document.title,language:document.documentElement.lang,viewport:{width:innerWidth,height:innerHeight},document:{scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight},modal:modal?{element:name(modal),rect:rect(modal),kind:native?'native':aria?'aria':'custom'}:null,controls,untranslatedKeys:[...document.querySelectorAll('[data-i18n]')].filter(visible).filter(e=>e.textContent.trim()===e.dataset.i18n).map(e=>e.dataset.i18n),emptyCanvases:[...document.querySelectorAll('canvas')].filter(visible).filter(e=>!e.width||!e.height).length};
}
async function audit(g,browser){
 const gate=readiness(g);if(!gate.eligible)return;
 const adapterPath=path.join(__dirname,'ux-adapters.cjs');delete require.cache[require.resolve(adapterPath)];const adapter=require(adapterPath)[g.slug]||{};
 const adapterFingerprint=crypto.createHash('sha256').update(Object.entries(adapter).map(([k,v])=>k+':'+String(v)).join('\n')).digest('hex');
 const hash=fingerprint(g.slug);const prior=report.games.find(x=>x.slug===g.slug);if(!force&&prior?.auditorVersion===AUDIT_VERSION&&prior?.sourceFingerprint===hash&&prior?.adapterFingerprint===adapterFingerprint)return;
 const result={slug:g.slug,title:g.title,auditorVersion:AUDIT_VERSION,startedAt:new Date().toISOString(),sourceFingerprint:hash,adapterFingerprint,delivery:gate.delivery,scenarios:[],reviewCandidates:[],confirmedDefects:prior?.confirmedDefects||[],pageErrors:[],resourceFailures:[],manualReview:prior?.manualReview||null};
 const dir=path.join(screens,g.slug);fs.mkdirSync(dir,{recursive:true});
 for(const lang of languages)for(const viewport of viewports){
  const context=await browser.newContext({viewport,locale:lang,hasTouch:true}),page=await context.newPage(),r={lang,viewport,phases:[],inputs:[],pageErrors:[],resourceFailures:[],reviewCandidates:[]};let captureErrors=true;page.setDefaultTimeout(6000);
  page.on('pageerror',e=>{if(captureErrors)r.pageErrors.push(e.message);});page.on('requestfailed',q=>{if(captureErrors)r.resourceFailures.push({url:q.url(),error:q.failure()?.errorText});});page.on('response',p=>{if(captureErrors&&p.status()>=400)r.resourceFailures.push({url:p.url(),status:p.status()});});
  const stem=`${lang}-${viewport.width}x${viewport.height}`;
  async function shot(phase){const file=path.join(dir,`${stem}-${phase}.png`);await page.screenshot({path:file});return path.relative(root,file).replaceAll('\\','/');}
  async function snapshot(phase,screenshot=false){
   const layout=await page.evaluate(inspectLayout),record={phase,...layout};if(screenshot)record.screenshot=await shot(phase);
   const candidates=[];
   if(layout.document.scrollWidth>layout.viewport.width+1||layout.document.scrollHeight>layout.viewport.height+1)candidates.push({kind:'document-overflow',phase,viewport:layout.viewport,document:layout.document});
   for(const c of layout.controls)if(c.primary&&(!c.inside||!c.hit))candidates.push({kind:c.ancestors.some(a=>a.canScroll)?'primary-requires-scroll-or-covered':'primary-outside-or-covered',phase,control:c});
   if(layout.modal&&!layout.controls.some(c=>c.back&&c.inside&&c.hit)&&!layout.controls.some(c=>CLOSE.test(c.text)&&c.inside&&c.hit))candidates.push({kind:'modal-without-visible-return-or-close',phase,modal:layout.modal});
   if(layout.untranslatedKeys.length)candidates.push({kind:'untranslated-key',phase,keys:layout.untranslatedKeys});
   r.reviewCandidates.push(...candidates);r.phases.push(record);return layout;
  }
  async function input(selector,reason,{allowScroll=false,kind=viewport.width<700?'touch':'mouse'}={}){
   const loc=page.locator(selector).first();if(!await loc.count())return {delivered:false,reason:'not-found',selector};
   let point=await loc.evaluate(e=>{const b=e.getBoundingClientRect(),hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return {x:b.x+b.width/2,y:b.y+b.height/2,inside:b.left>=-1&&b.top>=-1&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1,hit:!!hit&&(hit===e||e.contains(hit)),disabled:!!e.disabled};});
   const before={...point};
   if((!point.inside||!point.hit)&&allowScroll){await loc.scrollIntoViewIfNeeded();await page.waitForTimeout(50);point=await loc.evaluate(e=>{const b=e.getBoundingClientRect(),hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return{x:b.x+b.width/2,y:b.y+b.height/2,inside:b.left>=-1&&b.top>=-1&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1,hit:!!hit&&(hit===e||e.contains(hit)),disabled:!!e.disabled};});}
   const action={selector,reason,kind,before,afterScroll:allowScroll?point:null,delivered:false};
   if(point.inside&&point.hit&&!point.disabled){if(kind==='touch')await page.touchscreen.tap(point.x,point.y);else await page.mouse.click(point.x,point.y);action.delivered=true;await page.waitForTimeout(140);}r.inputs.push(action);return action;
  }
  try{
   await page.goto(pathToFileURL(path.join(root,'games',g.slug,'index.html')).href+'?lang='+lang,{waitUntil:'load',timeout:20000});await page.waitForTimeout(180);let current=await snapshot('initial',true);
   if(viewport.width!==568){const rotations=viewport.width===1280?[viewports[0],viewports[1],viewports[2]]:[viewports[2],viewports[1],viewports[0]];for(const size of rotations){await page.setViewportSize(size);await page.waitForTimeout(150);current=await snapshot('first-visit-rotate-'+size.width+'x'+size.height);}}
   const start=adapter.start?{selector:adapter.start}:current.controls.find(c=>c.tag==='BUTTON'&&START.test(c.identity));
   if(start){const action=await input(start.selector,'initial start',{allowScroll:true});current=await snapshot('after-start',true);r.start={found:true,delivered:action.delivered,initiallyVisible:action.before?.inside&&action.before?.hit,modalAfter:current.modal};}
   else{r.start={found:false,modalAfter:current.modal,reviewRequired:!!current.modal};if(current.modal)r.reviewCandidates.push({kind:'start-not-recognized',phase:'initial',controls:current.controls});}
   if(adapter.play){const evidence=await adapter.play({page,input,snapshot,lang,viewport});r.gameplayEvidence=evidence;}
   else{
    const directional=current.controls.find(c=>c.tag==='BUTTON'&&c.inside&&c.hit&&(/data-(?:move|direction)/.test(c.identity)||/^(右|向右|Move right|Rechts|→)$/.test(c.text)));
    if(directional)await input(directional.selector,'generic direction-control smoke');
    else r.gameplayEvidence={verified:false,reason:'A game-specific meaningful action must be configured or manually reviewed.'};
   }
   current=await snapshot('after-input',true);
   if(viewport.width!==568){const rotations=viewport.width===1280?[viewports[0],viewports[1],viewports[2]]:[viewports[2],viewports[1],viewports[0]];for(const size of rotations){await page.setViewportSize(size);await page.waitForTimeout(150);current=await snapshot('playing-rotate-'+size.width+'x'+size.height);}}
   if(!current.modal){const help=adapter.help?{selector:adapter.help}:current.controls.find(c=>c.tag==='BUTTON'&&HELP.test(c.identity));if(help&&await input(help.selector,'help control').then(x=>x.delivered)){current=await snapshot('help',true);const close=adapter.close?{selector:adapter.close}:current.controls.find(c=>c.tag==='BUTTON'&&(CLOSE.test(c.text)||/(?:^|[-_])(?:close|cancel)(?:$|[-_])/.test(c.identity)));if(close){await input(close.selector,'close help',{allowScroll:true});current=await snapshot('after-help-close');}else r.reviewCandidates.push({kind:'close-not-recognized',phase:'help',modal:current.modal});}}
   const back=current.controls.find(c=>c.back&&c.inside&&c.hit)||current.controls.find(c=>c.back);
   if(back){captureErrors=false;const action=await input(back.selector,'return to lobby',{allowScroll:true});await page.waitForTimeout(100);r.return={delivered:action.delivered,url:page.url(),correctPath:/\/games\.html(?:[?#]|$)/.test(page.url()),retainedLanguage:new URL(page.url()).searchParams.get('lang')===lang};if(!r.return.correctPath||!r.return.retainedLanguage)r.reviewCandidates.push({kind:'return-path-or-language',return:r.return});}
   else r.reviewCandidates.push({kind:'return-not-visible-or-recognized',phase:'after-input',modal:current.modal});
  }catch(e){r.error=e.stack;r.reviewCandidates.push({kind:'audit-exception',message:e.message});try{r.failureScreenshot=await shot('audit-error');}catch{}}
  finally{await context.close();result.scenarios.push(r);result.reviewCandidates.push(...r.reviewCandidates.map(x=>({lang,initialViewport:viewport,...x})));result.pageErrors.push(...r.pageErrors);result.resourceFailures.push(...r.resourceFailures);}
 }
 result.finishedAt=new Date().toISOString();result.pageErrors=[...new Set(result.pageErrors)];result.resourceFailures=[...new Map(result.resourceFailures.map(e=>[JSON.stringify(e),e])).values()];
 result.sourceChangedDuringAudit=fingerprint(g.slug)!==hash;
 if(result.sourceChangedDuringAudit)result.reviewCandidates.push({kind:'source-changed-during-audit',message:'Author source changed after complete marker; repeat the audit before confirming defects.'});
 report.games=report.games.filter(x=>x.slug!==g.slug);report.games.push(result);save();console.log(JSON.stringify({event:'audited',slug:g.slug,scenarios:result.scenarios.length,candidates:result.reviewCandidates.length,pageErrors:result.pageErrors.length,resources:result.resourceFailures.length,sourceChanged:result.sourceChangedDuringAudit}));
}
let activeSlug=null,browser,watcher,artifactWatcher,checking=false,pending=false,timer,stopping=false;
async function scan(){if(checking){pending=true;return;}checking=true;try{try{report={...report,...JSON.parse(fs.readFileSync(out,'utf8'))};}catch{}const states=games.map(readiness);atomicJson(statusPath,{checkedAt:new Date().toISOString(),activeSlug,watching:watch,completedDeliveries:states.filter(s=>s.eligible).length,total:games.length,states:states.map(({delivery,...rest})=>rest),audited:report.games.map(g=>({slug:g.slug,finishedAt:g.finishedAt,sourceFingerprint:g.sourceFingerprint,reviewCandidates:g.reviewCandidates.length}))});for(const state of states){if(!state.eligible)continue;const g=games.find(g=>g.slug===state.slug);activeSlug=g.slug;await audit(g,browser);}activeSlug=null;}finally{checking=false;if(pending){pending=false;schedule();}}}
function schedule(){if(timer)return;timer=setTimeout(()=>{timer=null;scan().catch(fatal);},2000);}
function fatal(e){if(stopping)return;console.error(e.stack);report.error=e.stack;save();process.exitCode=1;}
module.exports={inspectLayout,fingerprint,readiness,AUDIT_VERSION};
if(require.main===module)(async()=>{browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking']});save();await scan();
 if(watch){console.log(JSON.stringify({event:'watching',pid:process.pid,eligible:games.filter(g=>readiness(g).eligible).length,total:games.length}));atomicJson(path.join(__dirname,'ux-watch-process.json'),{pid:process.pid,startedAt:new Date().toISOString(),script:__filename});watcher=fs.watch(path.join(root,'games'),{recursive:true},(_event,name)=>{if(!name)return;const slug=name.toString().split(/[\\/]/)[0];if(games.some(g=>g.slug===slug))schedule();});const stop=async()=>{watcher?.close();artifactWatcher?.close();clearTimeout(timer);await browser.close();process.exit(0);};artifactWatcher=fs.watch(__dirname,(_event,name)=>{if(name==='ux-adapters.cjs')schedule();if(name==='ux-stop.json')stop();});process.stdin.on('data',chunk=>{const command=String(chunk).trim();if(command==='stop')stop();else if(command==='rescan')schedule();});process.on('SIGINT',stop);process.on('SIGTERM',stop);}
 else await browser.close();
})().catch(async e=>{fatal(e);await browser?.close();});
