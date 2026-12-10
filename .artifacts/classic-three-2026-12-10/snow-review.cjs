'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {Browser,sleep}=require('./browser.cjs'),root=path.resolve(__dirname,'../..'),dir=path.join(root,'games/snowlight-slide');
const E=require(path.join(dir,'engine.js')),D=require(path.join(dir,'levels.js'));
async function main(){const b=new Browser(),report={samples:[],layouts:[],errors:[]};try{
 report.browser=(await b.init()).product;await b.size(1280,720);await b.nav(pathToFileURL(path.join(dir,'index.html')).href+'?lang=zh-CN');await b.shot('snowlight-slide-start');
 for(const index of [0,35,71]){
  const l=D.levels[index];
  if(index){await b.click('#journey');await b.click('[data-book="'+l.chapter+'"]');await b.click('[data-level="'+index+'"]');}
  if(index===71){for(const [w,h] of [[320,568],[390,844],[568,320],[768,1024],[1280,720]]){await b.size(w,h,w<500);const r=await b.val(()=>({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight}));assert.ok(r.scrollWidth<=w+1&&r.scrollHeight<=h+1,JSON.stringify(r));report.layouts.push(r);if(w===390||w===1280)await b.shot('snowlight-slide-'+w+'-game');}}
  const touch=index===35;await b.size(touch?390:1280,touch?844:720,touch);
  const route=E.search(E.prepare(l)).route;assert.equal(route.length,l.par);
  for(const d of route){if(touch)await b.tap('.direction-pad [data-dir="'+d+'"]');else await b.key(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][d]);}
  await b.waitFor(()=>document.querySelector('#dialog').open);const save=await b.val(()=>JSON.parse(localStorage.getItem('boopland-snowlight-slide-v1')));assert.ok(save.records['c:'+index]);assert.equal(save.records['c:'+index].actions.length,l.par);await b.shot('snowlight-slide-win-'+(index+1));await b.click('#close');await b.click('#undo');assert.ok(await b.val(()=>!document.querySelector('#board').classList.contains('won-board')));
  report.samples.push({level:index+1,moves:l.par,input:touch?'CDP simulated touch':'CDP keyboard',actionGuidance:'solver route',won:true,undoAfterWin:true});
 }
 report.errors=b.errors();report.rawErrors=b.events.filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Network.loadingFailed'&&!e.params.canceled);fs.writeFileSync(path.join(__dirname,'snow-results.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));assert.deepEqual(report.rawErrors,[]);
}finally{await b.close();}}
main().catch(e=>{console.error(e);process.exitCode=1;});
