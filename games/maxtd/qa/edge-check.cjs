const http=require('node:http');
const {browser,state,cell,drag,sleep,fs,path,assert}=require('./browser-helper.cjs');
const root=path.resolve(__dirname,'../../..'),out=path.join(__dirname,'2026-12-11');
const checks=[];
async function pageReady(c,game){for(let i=0;i<100;i++){try{if(await c.val(isGame=>document.readyState==='complete'&&(isGame?!!window.__battle&&!window.BooplandLoader:!!document.querySelector('.game-card')),game))return;}catch{}await sleep(50);}throw Error('Navigation did not complete');}
const server=http.createServer((req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(!pathname.startsWith('/review/')){res.writeHead(404);return res.end();}
  const file=path.resolve(root,pathname.slice(8));
  if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
  const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2'};
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(fs.readFileSync(file));
 }catch{res.writeHead(404);res.end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/review/';
 await browser(async c=>{
  await c.size(1280,720);await c.nav(base+'games/maxtd/index.html?lang=en');
  await pageReady(c,true);
  await drag(c,[5,5],[3,6],true);
  await c.click('[data-type="rifle"]');await cell(c,3,3);const plan=await state(c);
  assert.deepEqual(plan.buildings[0].focus,{x:3,y:6});
  await c.click('#back-link');await pageReady(c,false);assert.ok((await c.val(()=>location.pathname)).endsWith('/review/games.html'));assert.equal(await c.val(()=>new URL(location.href).searchParams.get('lang')),'en');
  // A game's position can change. Find its card and check the live player frame.
  await c.val(()=>{
   const search=document.querySelector('#search');
   search.value='纸上防线';search.dispatchEvent(new Event('input',{bubbles:true}));
  });
  const card='.game-card[href*="/maxtd/"]';
  for(let i=0;i<100&&!await c.val(s=>!!document.querySelector(s),card);i++)await sleep(50);
  assert.equal(await c.val(s=>document.querySelectorAll(s).length,card),1);
  await c.click(card);
  const embedded=await c.val(async()=>{
   for(let i=0;i<100;i++){
    const child=document.querySelector('.game-player[open] iframe:not([aria-hidden])')?.contentWindow;
    if(child?.__battle&&!child.BooplandLoader)return {lang:child.document.documentElement.lang,plan:child.__battle.save()};
    await new Promise(done=>setTimeout(done,50));
   }
   throw Error('The lobby did not open the battlefield');
  });
  assert.deepEqual(embedded,{lang:'en',plan});
  await c.nav(base+'games/maxtd/index.html?lang=en');await pageReady(c,true);
  assert.deepEqual(await state(c),plan);
  checks.push('Lobby search, embedded play and direct entry preserve language, construction and targeting.');
  await c.click('#wave-btn');await sleep(800);
  const another=await c.call('Target.createTarget',{url:'about:blank'});await sleep(250);
  const hidden=await c.val(()=>({hidden:document.hidden,time:__battle.time}));assert.equal(hidden.hidden,true);await sleep(300);assert.equal((await state(c)).time,hidden.time);
  // Closing the new tab returns to the game without resuming it.
  await c.call('Target.closeTarget',{targetId:another.targetId});await sleep(200);
  assert.equal((await state(c)).time,hidden.time);assert.equal(await c.val(()=>document.querySelector('#wave-button-label').textContent===BooplandI18n.t('maxtd.resume')),true);
  checks.push('Switching tabs pauses combat; returning does not advance time or silently resume.');
  // Inject broken storage before the app loads, after pagehide writes the old valid state.
  const injection=await c.call('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('boopland-maxtd-battle-v1','{broken');`});
  await c.nav(base+'games/maxtd/index.html?lang=en&corrupt=1');await pageReady(c,true);assert.equal((await state(c)).money,1000);assert.match(await c.val(()=>document.querySelector('#toast').textContent),/could not be read/);
  await c.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:injection.identifier});
  await c.click('[data-type="rifle"]');await cell(c,3,3);await c.nav(base+'games/maxtd/index.html?lang=en&recover=1');await pageReady(c,true);assert.equal((await state(c)).money,945);
  checks.push('Corrupt storage falls back with an explanation; the next valid save restores normally.');
  assert.deepEqual(c.errors(),[]);
 });
 fs.writeFileSync(path.join(out,'edge-report.json'),JSON.stringify({checks,errors:[]},null,2));console.log(checks.join('\n'));
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
