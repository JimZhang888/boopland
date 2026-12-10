'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),http=require('node:http'),{pathToFileURL}=require('node:url');
const {Browser,sleep}=require('./browser.cjs');
const root=path.resolve(__dirname,'../..'),slugs=['garden-klotski','blossom-flow','snowlight-slide'];
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const c={window:{}};vm.runInNewContext(read('gamelist.js'),c);const games=JSON.parse(JSON.stringify(c.window.GAME_LIST));
const snap=JSON.parse(read('docs/game-rating-reports/2026-12-10-classic-three-ranking.json'));
const expected=snap.games.map(g=>g.slug),bySlug=new Map(games.map(g=>[g.path.split('/')[2],g]));
const cards=b=>b.val(()=>[...document.querySelectorAll('#game-grid .game-card')].map(e=>({slug:e.href.split('/games/')[1].split('/')[0],title:e.querySelector('.card-title').textContent,cover:e.querySelector('img')?.complete,href:e.href})));
async function main(){
 const b=new Browser(),results={date:'2026-12-10',checks:[],roundTrips:[],fonts:[],errors:[]};let server;
 try{
  results.browser=(await b.init()).product;await b.call('DOM.enable');await b.call('CSS.enable');
  const oldCtx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'before-integration-gamelist.js'),'utf8'),oldCtx);
  assert.deepEqual(games.slice(0,oldCtx.window.GAME_LIST.length),JSON.parse(JSON.stringify(oldCtx.window.GAME_LIST)));
  assert.equal(games.length,oldCtx.window.GAME_LIST.length+3);assert.equal(new Set(games.map(g=>g.path)).size,games.length);
  for(const g of games){assert.ok(fs.existsSync(path.join(root,g.path)));if(g.cover)assert.ok(fs.existsSync(path.join(root,g.cover)));}
  const policy=JSON.parse(read('docs/game-rating-policy.json'));
  assert.deepEqual(expected.slice(0,13),policy.lobbyFixedOrder.games.map(g=>g.slug));assert.equal(expected.at(-1),'cloud-vow');
  const table=read('docs/game-ratings.md').split(/\r?\n/).filter(l=>/^\| \d+ \| \d+ \|/.test(l));
  for(const row of table){const slug=row.match(/\.\.\/games\/([^/]+)\/index\.html/)[1],position=expected.indexOf(slug)+1,fields=row.split('|').slice(1,-1).map(x=>x.trim());assert.equal(+fields[0],position);assert.equal(+fields[1],Math.ceil(position/12));assert.equal(+fields[3],bySlug.get(slug).compositeScore);}
  results.checks.push('All existing registry entries preserved; three unique entries and covers; score table, fixed first thirteen and last placement agree.');
  server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),relative=decodeURIComponent(u.pathname).replace(/^\/preview\//,''),file=path.resolve(root,relative);if(!u.pathname.startsWith('/preview/')||!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2'})[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);}catch{res.writeHead(400);res.end();}});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const bases=[pathToFileURL(path.join(root,'games.html')).href,'http://127.0.0.1:'+server.address().port+'/preview/games.html'];
  for(const base of bases){
   await b.size(1280,720);await b.nav(base+'?lang=zh-CN&page=1&q=&category=');await b.waitFor(()=>document.readyState==='complete'&&!!document.querySelector('.page-select'));console.log('Checking lobby',base);
   const all=[];for(let page=1;page<=Math.ceil(games.length/12);page++){await b.val(n=>{const s=document.querySelector('.page-select');s.value=String(n);s.dispatchEvent(new Event('change'));},page);const current=await cards(b);assert.deepEqual(current.map(g=>g.slug),expected.slice((page-1)*12,page*12));all.push(...current.map(g=>g.slug));}
   assert.equal(all.length,games.length);assert.equal(new Set(all).size,games.length);
   results.checks.push((base.startsWith('file:')?'file':'HTTP subdirectory')+': every page verified, no duplicates or omissions.');
   for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']){
    for(const slug of slugs){const game=bySlug.get(slug),title=lang==='zh-CN'?game.title:game.locales[lang].title;
     await b.nav(base+'?lang='+lang+'&page=1&category=&q='+encodeURIComponent(title));await b.waitFor(()=>document.readyState==='complete'&&!!document.querySelector('#game-grid .game-card'));await b.val('document.fonts.ready.then(()=>true)');const found=await cards(b);assert.equal(found.length,1);assert.equal(found[0].slug,slug);assert.equal(found[0].title,title);
     if(lang==='zh-CN'&&base.startsWith('file:')){const doc=await b.call('DOM.getDocument'),node=await b.call('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'.card-title'});const fonts=(await b.call('CSS.getPlatformFontsForNode',{nodeId:node.nodeId})).fonts;assert.ok(fonts.some(f=>/Huiwen|汇文|匯文/i.test(f.familyName)&&f.glyphCount>=game.title.length),slug+' '+JSON.stringify(fonts));results.fonts.push({slug,fonts});}
     await b.click('.game-card');await b.waitFor(()=>location.pathname.includes('/games/')&&document.readyState==='complete'&&!!document.querySelector('a[href*="games.html"]'));await sleep(120);
     assert.ok((await b.val('location.href')).includes('lang='+lang));assert.equal(await b.val('document.documentElement.lang'),lang);
     // Close a first-use dialog using its visible primary action, when present.
     const start=await b.val(()=>{const d=document.querySelector('dialog[open]');if(!d)return null;const a=[...d.querySelectorAll('button')].find(x=>/^(开始|开始游玩|走进|Start|Begin|Play|始め|はじめ|시작|Commencer|Jouer|Starten|Spielen|Empezar|Jugar|Começar|Jogar)/i.test(x.textContent.trim()));return a?.id||null;});
     if(start)await b.click('#'+start);
     const back=await b.val(()=>[...document.querySelectorAll('a[href]')].find(a=>a.href.includes('/games.html')&&a.getBoundingClientRect().width>0)?.getAttribute('href'));assert.ok(back,slug+' return link');
     const target=await b.val(()=>[...document.querySelectorAll('a[href]')].find(a=>a.href.includes('/games.html')&&a.getBoundingClientRect().width>0)?.href);assert.ok(target.includes('lang='+lang));
     // The actual visible return link is clicked; no navigation substitution.
     await b.click('a[href="'+back.replace(/"/g,'\\"')+'"]');await b.waitFor(()=>location.pathname.endsWith('/games.html')&&document.readyState==='complete'&&!!document.querySelector('#game-grid'));assert.ok((await b.val('location.href')).includes('lang='+lang));
     results.roundTrips.push({protocol:base.startsWith('file:')?'file':'http-subpath',slug,lang});
    }
   }
  }
  for(const [w,h] of [[1280,720],[390,844]]){await b.size(w,h,w<500);await b.nav(bases[0]+'?lang=zh-CN&page=1&q=花&category=');assert.ok(await b.val('document.documentElement.scrollWidth<=innerWidth+1'));await b.shot('lobby-'+w);}
  results.errors=b.errors();assert.deepEqual(results.errors,[]);results.gameCount=games.length;results.pages=Math.ceil(games.length/12);
  fs.writeFileSync(path.join(__dirname,'lobby-results.json'),JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify({checks:results.checks,roundTrips:results.roundTrips.length,fonts:results.fonts.length,errors:results.errors},null,2));
 }finally{if(server){server.closeAllConnections();server.close();}await b.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
