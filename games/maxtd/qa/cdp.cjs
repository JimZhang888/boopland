'use strict';
const assert=require('node:assert/strict');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
class CDP {
  constructor(socket){
    this.socket=socket;this.id=0;this.pending=new Map();this.events=[];this.session=null;
    socket.addEventListener('message',event=>{
        const item=JSON.parse(event.data);
        if(item.id){const task=this.pending.get(item.id);if(task){clearTimeout(task.timer);this.pending.delete(item.id);item.error?task.reject(new Error(item.error.message)):task.resolve(item.result);}}
        else this.events.push(item);
    });
  }
  call(method,params={}){
    const id=++this.id,message={id,method,params};
    if(this.session&&!/^(Target|Browser)\./.test(method))message.sessionId=this.session;
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{this.pending.delete(id);reject(new Error('CDP timeout: '+method));},15000);
      this.pending.set(id,{resolve,reject,timer});this.socket.send(JSON.stringify(message));
    });
  }
  async val(fn,...args){
    const expression=typeof fn==='string'?fn:'('+fn.toString()+')('+args.map(a=>JSON.stringify(a)).join(',')+')';
    const result=await this.call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(result.exceptionDetails)throw new Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);
    return result.result.value;
  }
  async nav(url){
    const marker=this.events.length;const result=await this.call('Page.navigate',{url});assert.ok(!result.errorText,result.errorText);
    for(let i=0;i<200;i++){if(this.events.slice(marker).some(e=>e.method==='Page.loadEventFired'))break;await sleep(20);}
    await this.val('document.fonts.ready.then(()=>true)');await sleep(60);
  }
  async size(width,height){
    await this.call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<1000||height<500});
    await this.call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await sleep(65);
  }
  async point(selector){return this.val(s=>{const e=document.querySelector(s);if(!e)throw new Error('Missing element: '+s);e.scrollIntoView({block:'nearest',inline:'nearest'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];},selector);}
  async click(selector,button='left'){
    const [x,y]=await this.point(selector);
    await this.call('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});
    await this.call('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button,clickCount:1});
    await this.call('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button,clickCount:1});await sleep(12);
  }
  async tap(selector){const [x,y]=await this.point(selector);await this.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await this.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(25);}
  async key(key,code,modifiers=0){await this.call('Input.dispatchKeyEvent',{type:'keyDown',key,code,modifiers});await this.call('Input.dispatchKeyEvent',{type:'keyUp',key,code,modifiers});}
  errors(){return this.events.filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Network.loadingFailed'&&!e.params.canceled).map(e=>e.params.exceptionDetails?.exception?.description||e.params.errorText);}
}

module.exports={CDP,sleep};
