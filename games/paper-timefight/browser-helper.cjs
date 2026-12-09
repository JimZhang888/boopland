// Local verification only: Node 22+, installed Chromium. Does not ship dependencies.
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
class CDP{
 constructor(child){this.child=child;this.seq=0;this.pending=new Map();this.events=[];this.session=null;let buffer='';child.stdio[4].on('data',chunk=>{buffer+=chunk;let i;while((i=buffer.indexOf('\0'))>=0){const line=buffer.slice(0,i);buffer=buffer.slice(i+1);if(!line)continue;const m=JSON.parse(line);if(m.id){const p=this.pending.get(m.id);if(p){clearTimeout(p.timer);this.pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}}else this.events.push(m);}});}
 call(method,params={}){const id=++this.seq,m={id,method,params};if(this.session&&!/^(Target|Browser)\./.test(method))m.sessionId=this.session;return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('CDP '+method)),15000);this.pending.set(id,{resolve,reject,timer});this.child.stdio[3].write(JSON.stringify(m)+'\0');});}
 async val(fn,...args){const expression=typeof fn==='string'?fn:'('+fn.toString()+')('+args.map(x=>JSON.stringify(x)).join(',')+')';const r=await this.call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
 async nav(url){await this.call('Page.navigate',{url});for(let i=0;i<100;i++){await sleep(25);try{if(await this.val("document.readyState==='complete'&&!!window.PaperTimeInspect"))break;}catch{}}await sleep(80);}
 async size(w,h,touch=false){await this.call('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:touch});await this.call('Emulation.setTouchEmulationEnabled',{enabled:touch,maxTouchPoints:5});await sleep(70);}
 async point(selector){return this.val(s=>{const e=document.querySelector(s);if(!e)throw Error('No '+s);e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};},selector);}
 async mouse(x,y,type='mouseMoved',button='none'){await this.call('Input.dispatchMouseEvent',{type,x,y,button,clickCount:type==='mouseMoved'?0:1});}
 async click(s){const {x,y}=typeof s==='string'?await this.point(s):s;await this.mouse(x,y,'mousePressed','left');await this.mouse(x,y,'mouseReleased','left');await sleep(35);}
 async touch(type,points=[]){await this.call('Input.dispatchTouchEvent',{type,touchPoints:points});}
 async tap(s){const pt=typeof s==='string'?await this.point(s):s;await this.touch('touchStart',[pt]);await this.touch('touchEnd');await sleep(35);}
 async down(code){await this.call('Input.dispatchKeyEvent',{type:'keyDown',code,key:code==='Space'?' ':code.replace('Key',''),windowsVirtualKeyCode:{Escape:27,Space:32,Tab:9}[code]||0});}
 async up(code){await this.call('Input.dispatchKeyEvent',{type:'keyUp',code,key:code.replace('Key','')});}
 async key(code){await this.down(code);await this.up(code);await sleep(30);}
 async hold(code,ms){await this.down(code);await sleep(ms);await this.up(code);await sleep(35);}
 async aim(x,y){const pt=await this.val((x,y)=>{const r=document.querySelector('canvas').getBoundingClientRect();return {x:r.x+x*r.width/720,y:r.y+y*r.height/480};},x,y);await this.mouse(pt.x,pt.y);}
 state(){return this.val('PaperTimeInspect()');}
 async shot(name){const r=await this.call('Page.captureScreenshot',{format:'png'});const dest=path.join(__dirname,'evidence',name+'.png');fs.writeFileSync(dest,Buffer.from(r.data,'base64'));return dest;}
 errors(){return this.events.filter(e=>e.method==='Runtime.exceptionThrown').map(e=>e.params.exceptionDetails.exception?.description||e.params.exceptionDetails.text);}
 async close(){await this.call('Browser.close').catch(()=>{});}
}
async function create(){const profile=fs.mkdtempSync(path.join(__dirname,'evidence','.chrome-'));const exe=process.env.PAPER_BROWSER||'C:/Program Files/Google/Chrome/Application/chrome.exe';const child=spawn(exe,['--headless=new','--disable-gpu','--disable-background-networking','--disable-extensions','--disable-sync','--no-first-run','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']});const c=new CDP(child);c.profile=profile;const t=await c.call('Target.createTarget',{url:'about:blank'});c.session=(await c.call('Target.attachToTarget',{targetId:t.targetId,flatten:true})).sessionId;for(const d of ['Page','Runtime','Network'])await c.call(d+'.enable');return c;}
module.exports={create,CDP,sleep};
