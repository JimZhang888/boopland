'use strict';
// Execute the actual game script with a small DOM/event harness. No browser state is touched.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const E=require('./engine.js'),source=fs.readFileSync(path.join(__dirname,'game.js'),'utf8');
function gameHarness(script=source){
  class Element {
    constructor(tag='div',attrs={},parent=null){this.tagName=tag;this.attrs=attrs;this.parentElement=parent;this.style={};this.dataset={};for(const [k,v]of Object.entries(attrs))if(k.startsWith('data-'))this.dataset[k.slice(5)]=v;this.listeners={};this.textContent='';this.innerHTML='';this.isConnected=true;this.open=false;this.classList={toggle(){}};this.rect={x:100,y:50,width:1000,height:600};}
    matches(simple){const tag=simple.match(/^[a-z]+/i)?.[0];if(tag&&tag!==this.tagName)return false;const id=simple.match(/#([\w-]+)/)?.[1];if(id&&id!==this.attrs.id)return false;for(const m of simple.matchAll(/\[([^=\]]+)(?:="([^"]*)")?\]/g)){if(!(m[1]in this.attrs))return false;if(m[2]!==undefined&&this.attrs[m[1]]!==m[2])return false;}return true;}
    closest(selector){const parts=selector.trim().split(/\s+/);for(let at=this;at;at=at.parentElement){if(!at.matches(parts.at(-1)))continue;let ancestor=at.parentElement,i=parts.length-2;while(i>=0&&ancestor){if(ancestor.matches(parts[i]))i--;ancestor=ancestor.parentElement;}if(i<0)return at;}return null;}
    addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}
    setAttribute(key,value){this.attrs[key]=value;}
    querySelector(){return this.label??=new Element('span',{},this);}
    getBoundingClientRect(){return this.rect;}
    focus(){} close(){this.open=false;} showModal(){this.open=true;}
  }
  const document=new Element('document'),nodes=new Map(),node=(selector,tag='div',attrs={},parent=document)=>{if(!nodes.has(selector))nodes.set(selector,new Element(tag,attrs,parent));return nodes.get(selector);};
  document.querySelector=selector=>nodes.get(selector)||node(selector,'div',selector.startsWith('#')?{id:selector.slice(1)}:{});document.activeElement=document;
  const scene=node('#scene','div',{id:'scene','data-room':'0'}),ground=node('.walkway','div',{class:'walkway'},scene),overlay=node('.foreground','svg',{},scene);
  const hero=node('#hero'),dialog=node('#dialog'),content=node('#dialog-content','div',{id:'dialog-content'},dialog),map=node('#map','button',{id:'map'});
  const mapCard=new Element('button',{'data-room':'0'},content),mapLabel=new Element('span',{},mapCard);
  node('#sprite').getContext=()=>({clearRect(){}});
  for(const [id,cls,x]of [['note','clue',18],['relic','moon',36],['relic2','star',13],['shrine','shrine',62],['gate','door',88]]){
    const b=node('.'+cls,'button',{'data-object':id},scene);b.rect={x:100+x*10-22,y:100,width:44,height:44};nodes.set('.hotspot[data-object="'+id+'"]',b);
  }
  const start=E.fresh();start.started=true;let storage=JSON.stringify(start),writes=0,now=0,next=0;const frames=new Map();
  const I={t:(key,values)=>key+JSON.stringify(values||{}),apply(){}};
  const window={MoonPalace:E,BooplandI18n:I,addEventListener(){}};
  const context={document,window,localStorage:{getItem:()=>storage,setItem:(k,v)=>{storage=v;writes++;}},matchMedia:()=>({matches:false}),Image:class{constructor(){this.complete=false;}},performance:{now:()=>now},requestAnimationFrame:fn=>{frames.set(++next,fn);return next;},cancelAnimationFrame:id=>frames.delete(id),console};
  vm.runInNewContext(script,context,{filename:'game.js'});
  function click(target,ratio=.75,pointerType='mouse'){
    const event={target,clientX:100+1000*ratio,clientY:590,pointerType,preventDefault(){}};
    // Actual event order: target/ancestor handlers run before document's delegated listener.
    for(let at=target;at;at=at.parentElement){at.onclick?.(event);for(const fn of at.listeners.click||[])fn(event);}
  }
  function finish(){for(let i=0;i<90&&frames.size;i++){now+=16;const pending=[...frames.values()];frames.clear();for(const fn of pending)fn(now);}assert.equal(frames.size,0);}
  return {click,finish,hero,scene,ground,overlay,map,mapCard,mapLabel,dialog,moon:nodes.get('.moon'),writes:()=>writes,book:()=>E.restore(storage)};
}
test('mouse ground click walks to the chosen x without entering the room again',()=>{
  const h=gameHarness();h.click(h.ground,.76);h.finish();assert.equal(parseFloat(h.hero.style.left),76);assert.equal(h.writes(),0);assert.equal(h.book().room,0);
});
test('touch-generated click and reverse movement share the correct route',()=>{
  const h=gameHarness();h.click(h.ground,.9,'touch');h.finish();assert.equal(parseFloat(h.hero.style.left),90);h.click(h.overlay,.12,'touch');h.finish();assert.equal(parseFloat(h.hero.style.left),12);assert.equal(h.writes(),0);
});
test('a second click retargets the current walk instead of snapping to the entrance',()=>{
  const h=gameHarness();h.click(h.ground,.85);h.click(h.ground,.18);h.finish();assert.equal(parseFloat(h.hero.style.left),18);
});
test('real map buttons still navigate, including their nested text',()=>{
  const h=gameHarness();h.click(h.ground,.75);h.finish();h.click(h.map);assert.equal(h.dialog.open,true);h.click(h.mapLabel);assert.equal(h.dialog.open,false);assert.equal(parseFloat(h.hero.style.left),24);assert.equal(h.writes(),1);
});
test('object interaction still walks to and collects the moon fragment',()=>{
  const h=gameHarness();h.click(h.moon);h.finish();assert.equal(parseFloat(h.hero.style.left),36);assert.equal(h.book().rooms[0].pieces,1);assert.equal(h.book().rooms[0].combined,true);
});
test('regression harness detects the original broad data-room delegation bug',()=>{
  const legacy=source.replace("ev.target.closest('#dialog-content button[data-room]')","ev.target.closest('[data-room]')").replace("if(chapter&&view==='map')","if(chapter)");
  const h=gameHarness(legacy);h.click(h.ground,.76);h.finish();assert.equal(parseFloat(h.hero.style.left),24);assert.equal(h.writes(),1);
});
