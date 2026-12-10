'use strict';
const assert=require('node:assert/strict');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
class CDP{
 constructor(ws){this.ws=ws;this.id=0;this.pending=new Map();this.events=[];this.session=null;ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=this.pending.get(m.id);if(p){clearTimeout(p.timer);this.pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}}else this.events.push(m);});}
 call(method,params={}){const id=++this.id,m={id,method,params};if(this.session&&!/^(Target|Browser)\./.test(method))m.sessionId=this.session;return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('CDP timeout '+method)),20000);this.pending.set(id,{resolve,reject,timer});this.ws.send(JSON.stringify(m));});}
 async val(code,...args){const expression=typeof code==='string'?code:'('+code.toString()+')('+args.map(a=>JSON.stringify(a)).join(',')+')';const r=await this.call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
 async nav(url){const m=this.events.length,r=await this.call('Page.navigate',{url});assert.ok(!r.errorText,r.errorText);for(let i=0;i<300&&!this.events.slice(m).some(e=>e.method==='Page.loadEventFired');i++)await sleep(20);await this.val('document.fonts.ready.then(()=>true)');await sleep(90);}
 async size(w,h){await this.call('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<800||h<500});await this.call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await sleep(80);}
 async point(s){return this.val(s=>{const b=document.querySelector(s).getBoundingClientRect();return{x:b.x+b.width/2,y:b.y+b.height/2};},s);}
 async click(s){const p=await this.point(s);await this.call('Input.dispatchMouseEvent',{type:'mouseMoved',...p});await this.call('Input.dispatchMouseEvent',{type:'mousePressed',...p,button:'left',clickCount:1});await this.call('Input.dispatchMouseEvent',{type:'mouseReleased',...p,button:'left',clickCount:1});await sleep(30);}
 async key(key,code=key){await this.call('Input.dispatchKeyEvent',{type:'keyDown',key,code});await this.call('Input.dispatchKeyEvent',{type:'keyUp',key,code});}
}
module.exports={CDP,sleep};
