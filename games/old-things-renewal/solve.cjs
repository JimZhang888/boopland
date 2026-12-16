// Browser input only. Read the active phase to choose an input path.
const assert=require('node:assert/strict'),E=require('./engine.js');
async function repairs(page,touch=false,shot=null){
 const cdp=touch?await page.context().newCDPSession(page):null;
 const tap=async sel=>touch?page.locator(sel).tap():page.locator(sel).click();
 async function travel(a,b,hold=0){
  const box=await page.locator('#bench').boundingBox();
  const pos=p=>({x:box.x+p.x*box.width/600,y:box.y+p.y*box.height/440});
  const start=pos(a),end=pos(b);
  if(touch){
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});
   if(a!==b)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[end]});
  }else{
   await page.mouse.move(start.x,start.y);await page.mouse.down();
   if(a!==b)await page.mouse.move(end.x,end.y,{steps:4});
  }
  if(hold)await page.waitForTimeout(hold);
  if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  else await page.mouse.up();
 }
 let tries=0;
 try{
 while(++tries<22){
  const {state:s,phase:p}=await page.evaluate(()=>RenewalApp.snapshot());
  if(s.done||p==='wash')return s.done;
  assert.ok(!s.failed);
  if(shot&&s.work.every(n=>!n))await shot('step-'+s.id+'-'+p);
  const i=s.work.findIndex(n=>n<1),k=E.match(s,i),a=E.sites(s.id)[i];
  if(p==='J')await travel({x:532,y:98+110*k},a);
  if(p==='P'){
   await tap('[data-choice="'+k+'"]');
   await travel({...a,x:a.x-18},{...a,x:a.x+18},420);
  }
  if(p==='S'){
   await tap('[data-choice="'+E.mark(s)+'"]');
   const seal={x:423,y:265};await travel(seal,seal,915);
  }
 }
 throw Error('repair stalled');
 }finally{if(cdp)await cdp.detach();}
}
module.exports={repairs};
