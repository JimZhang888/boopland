const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');
const {CDP,chromePath,sleep}=require('../../browser.test.cjs');
const E=require('../../engine.js');
async function main(){
 const game=path.resolve(__dirname,'../..'),root=path.resolve(game,'../..'),profile=fs.mkdtempSync(path.join(game,'.final-profile-'));
 const child=spawn(chromePath,['--headless=new','--disable-gpu','--disable-background-networking','--no-first-run','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']});
 const c=new CDP(child),result={};
 const shot=async name=>{const s=await c.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(__dirname,name+'.png'),Buffer.from(s.data,'base64'));};
 try{
  const target=await c.call('Target.createTarget',{url:'about:blank'});c.session=(await c.call('Target.attachToTarget',{targetId:target.targetId,flatten:true})).sessionId;
  for(const name of ['Page','Runtime','Network','DOM','CSS'])await c.call(name+'.enable');
  await c.size(1280,900);await c.nav(pathToFileURL(path.join(root,'games.html')).href+'?lang=zh-CN');
  result.lobby=await c.val(()=>({title:document.title,rank:[...document.querySelectorAll('.game-card')].findIndex(e=>e.href.includes('/clockwork-town/'))+1}));assert.equal(result.lobby.rank,8);
  const selector='.game-card[href*="clockwork-town"]';await c.val(s=>document.querySelector(s).scrollIntoView({block:'center'}),selector);await shot('lobby-rank-8-chinese');
  // Headings use Huiwen; descriptions deliberately keep the system body font.
  await c.val(()=>document.fonts.ready.then(()=>true));
  const doc=await c.call('DOM.getDocument');const node=await c.call('DOM.querySelector',{nodeId:doc.root.nodeId,selector:selector+' .card-title'});
  result.lobbyFonts=(await c.call('CSS.getPlatformFontsForNode',{nodeId:node.nodeId})).fonts;assert.ok(result.lobbyFonts.some(f=>f.isCustomFont));
  const gameUrl=pathToFileURL(path.join(game,'index.html')).href;await c.nav(gameUrl+'?lang=de');
  const legacy=JSON.parse(JSON.parse(fs.readFileSync(path.join(game,'verification/checkpoints.json'),'utf8')).finishedSave),s=E.fresh();
  for(const a of legacy.actions){E.apply(s,a);if(s.room==='workshop')break;}
  assert.equal(s.room,'workshop');await c.val(data=>localStorage.setItem('boopland-clockwork-town-v1',data),E.serialize(s));await c.nav(gameUrl+'?lang=de');await c.size(568,320);await c.tap('#inspect');
  result.inspect=await c.val(()=>({room:document.body.dataset.currentRoom,overflow:document.querySelector('#dialog').scrollHeight>document.querySelector('#dialog').clientHeight+2,numbers:[...document.querySelectorAll('[data-inspect] span')].map(e=>{const r=document.createRange();r.selectNodeContents(e);return {text:e.textContent,lines:r.getClientRects().length};})}));
  assert.equal(result.inspect.room,'workshop');assert.equal(result.inspect.overflow,false);for(const n of result.inspect.numbers)assert.equal(n.lines,1);
  await shot('inspect-german-landscape');result.errors=c.errors();assert.deepEqual(result.errors,[]);console.log(JSON.stringify(result));
 }finally{fs.writeFileSync(path.join(__dirname,'final-review.json'),JSON.stringify(result,null,2));try{await c.call('Browser.close');}catch{}if(child.exitCode===null)await Promise.race([new Promise(r=>child.once('exit',r)),sleep(3000)]);if(child.exitCode===null)child.kill();if(path.dirname(path.resolve(profile))===game&&path.basename(profile).startsWith('.final-profile-'))fs.rmSync(profile,{recursive:true,force:true,maxRetries:8,retryDelay:200});}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
