'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {Browser,sleep}=require('./browser.cjs'),root=path.resolve(__dirname,'../..');
const sizes=[[320,568],[390,844],[568,320],[768,1024],[1280,720]];
async function main(){const b=new Browser(),report={samples:[],layouts:[],errors:[]};try{
 report.browser=(await b.init()).product;
 async function layout(slug){for(const [width,height]of sizes){await b.size(width,height,width<500);const r=await b.val(()=>({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight}));assert.ok(r.scrollWidth<=width+1&&r.scrollHeight<=height+1,slug+' '+JSON.stringify(r));report.layouts.push({slug,...r});if(width===390||width===1280)await b.shot(slug+'-'+width+'-game');}}
 const garden=require(path.join(root,'games/garden-klotski/levels.js'));
 await b.size(1280,720);await b.nav(pathToFileURL(path.join(root,'games/garden-klotski/index.html')).href+'?lang=zh-CN');
 for(const id of [1,36,72]){
  if(id!==1){await b.click('#levels');await b.val(book=>{const e=document.querySelector('#book-select');e.value=book;e.dispatchEvent(new Event('change'));},String(Math.floor((id-1)/12)));await b.click('[data-level="'+id+'"]');}
  const level=garden.find(l=>l.id===id);
  if(id===72)await layout('garden-klotski');
  await b.size(1280,720);
  for(const m of level.solution){if(m.exit){await b.click('#gate');}else{await b.click('#piece-'+m.i);await b.click('[data-piece="'+m.i+'"][data-to="'+m.to+'"]');}}
  assert.equal(await b.val('GardenView.snapshot().won'),true);assert.equal(await b.val('GardenView.snapshot().history.length'),level.optimal);
  await b.shot('garden-klotski-win-'+id);await b.click('#close');await b.click('#undo');assert.equal(await b.val('GardenView.snapshot().won'),false);
  report.samples.push({slug:'garden-klotski',id,steps:level.optimal,input:'CDP mouse, using authored solution for actions',win:true,undoWin:true});
 }
 const blossom=require(path.join(root,'games/blossom-flow/levels.js')),solutions=JSON.parse(fs.readFileSync(path.join(root,'games/blossom-flow/qa/solutions.json'),'utf8'));
 await b.nav(pathToFileURL(path.join(root,'games/blossom-flow/index.html')).href+'?lang=zh-CN');
 for(const id of [0,35,71]){
  if(id!==0){await b.click('#library');await b.click('[data-book="'+Math.floor(id/12)+'"]');await b.click('[data-level="'+id+'"]');}
  if(id===71)await layout('blossom-flow');
  const touch=id===35;await b.size(touch?390:1280,touch?844:720,touch);
  const level=blossom[id],rect=await b.val(()=>{const r=document.querySelector('#board').getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height};});
  for(const route of solutions[id]){
   const points=route.map(p=>({x:rect.x+(p%level.n+.5)*rect.w/level.n,y:rect.y+(Math.floor(p/level.n)+.5)*rect.h/level.n}));
   if(touch){await b.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[points[0]]});for(const p of points.slice(1))await b.call('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[p]});await b.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
   else{await b.call('Input.dispatchMouseEvent',{type:'mousePressed',...points[0],button:'left',clickCount:1});for(const p of points.slice(1))await b.call('Input.dispatchMouseEvent',{type:'mouseMoved',...p,button:'left',buttons:1});await b.call('Input.dispatchMouseEvent',{type:'mouseReleased',...points.at(-1),button:'left',clickCount:1});}
   await sleep(100);
  }
  await b.waitFor(()=>document.querySelector('#dialog').open);const save=await b.val(()=>JSON.parse(localStorage.getItem('boopland-blossom-flow-v1')));assert.ok(save.records[id]);
  await b.shot('blossom-flow-win-'+(id+1));await b.click('#close');await b.click('#undo');assert.equal(await b.val('document.querySelector("#dialog").open'),false);
  report.samples.push({slug:'blossom-flow',id:id+1,input:touch?'CDP touch strokes':'CDP mouse strokes',guidance:'independently generated solution used for actions',win:true,undoAfterWin:true});
 }
 report.errors=b.errors();assert.deepEqual(report.errors,[]);
 fs.writeFileSync(path.join(__dirname,'spot-results.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}finally{await b.close();}}
main().catch(e=>{console.error(e);process.exitCode=1;});
