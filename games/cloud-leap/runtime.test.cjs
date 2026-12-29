// Exercise real event handlers, animation and Canvas transforms without production test hooks.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const physics = require('./physics.js');

function app(width = 1100, height = 534, dpr = 1, withArt = false) {
  let now = 0, nextFrame, transform = [1, 1, 0, 0], shape;
  const stack = [], shapes = [], elements = new Map(), events = {};
  const context = new Proxy({
    save(){stack.push([...transform]);}, restore(){transform = stack.pop();},
    setTransform(a,b,c,d,e,f){transform = [a,d,e,f,0];},
    translate(x,y){transform[2] += x*transform[0]; transform[3] += y*transform[1];},
    scale(x,y){transform[0] *= x; transform[1] *= y;},
    clearRect(){shapes.length=0;}, beginPath(){shape=null;},
    rotate(angle){transform[4]+=angle;},
    drawImage(image,...args){
      if(image.src==='./xia-crouch.webp'){
        const [sx,sy,w,h,x,y]=args;
        shapes.push({pose:sx/w+5*sy/h,x:(x+112)*transform[0]+transform[2],y:(y+276)*transform[1]+transform[3]});
      }
      if(image.src==='./xia.webp' && args.length===2)shapes.push({sprite:image.src,scale:Math.abs(transform[0]),angle:transform[4]});
    },
    ellipse(x,y,rx,ry){shape={x:x*transform[0]+transform[2], y:y*transform[1]+transform[3], rx:Math.abs(rx*transform[0]), ry:Math.abs(ry*transform[1])};},
    fill(){if(shape)shapes.push({...shape,color:this.fillStyle});},
    stroke(){if(shape)shapes.push({...shape,color:this.strokeStyle,stroke:true});},
    createLinearGradient(){return {addColorStop(){}};},createRadialGradient(){return {addColorStop(){}};}
  }, {get:(obj,key)=>obj[key]??(()=>{})});
  class Element {
    constructor(){this.style={};this.listeners={};this.attributes={};this.hidden=false;this.disabled=false;this.classList={add(){},remove(){},toggle(){}};}
    addEventListener(name,fn){this.listeners[name]=fn;}
    setAttribute(key,value){this.attributes[key]=value;}
    getBoundingClientRect(){return {width,height,top:0,bottom:54};}
    getContext(){return context;}
    querySelector(selector){return element(selector);}
    focus(){document.activeElement=this;}
    setPointerCapture(){}
    replaceChildren(){} append(){}
  }
  const element=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id);};
  const document={hidden:false,body:element('body'),activeElement:null,getElementById:element,querySelector:element,
    createElement:()=>new Element(),createTextNode:value=>value,addEventListener(name,fn){events[name]=fn;}};
  document.activeElement=document.body;
  const env={document,devicePixelRatio:dpr,performance:{now:()=>now},matchMedia:()=>({matches:true}),HTMLElement:Element,
    ResizeObserver:class{observe(){}},requestAnimationFrame(fn){nextFrame=fn;},
    localStorage:{getItem(){return null;},setItem(){}},addEventListener(name,fn){events[name]=fn;},
    BooplandI18n:{t:key=>key},CloudLeapPhysics:physics,CloudPost:require('./routes.js')};
  if(withArt) {
    env.Image=class {naturalWidth=188;naturalHeight=300;};
    env.Path2D=class {};
  }
  env.window=env;
  // Read the course inside the VM only. The player no longer has a visible gauge.
  const source=fs.readFileSync(path.join(__dirname,'game.js'),'utf8');
  vm.runInNewContext(source.replace('reset();resize();',
    'window.course=()=>({player,here:platforms[current],next:platforms[current+1],screen,scale});reset();resize();'),env);
  function advance(ms,frameMs=1000/60){const end=now+ms;while(now<end){now=Math.min(end,now+frameMs);nextFrame(now);}}
  function pointer(type){element('jump').listeners[type]({button:0,pointerId:1,preventDefault(){}});}
  const range=()=>{const {player,next}=env.course();return physics.landingPowerRange(player,next);};
  return {element,events,shapes,advance,pointer,range,course:env.course,focused:()=>document.activeElement,
    elapse(ms){now+=ms;},
    key(type){events[type]({code:'Space',preventDefault(){}});},
    click(id){element(id).listeners.click();},
    jump(power,frameMs,releaseDelay=0){pointer('pointerdown');advance(power*1200,frameMs);now+=releaseDelay;pointer('pointerup');advance(2600,frameMs);}};
}

test('the same illustrated character opens and closes her stride without resizing in flight',()=>{
  const a=app(1100,534,1,true);
  const parts=()=>a.shapes.filter(s=>s.sprite);
  const scales=()=>parts().map(s=>s.scale);
  a.advance(16);
  const standing=scales();
  assert.ok(standing.length>1);
  const {min,max}=a.range(), power=(min+max)/2, duration=660+190*power;
  a.pointer('pointerdown');a.advance(power*1200);a.pointer('pointerup');
  const swing=ms=>{
    a.advance(ms);
    assert.deepEqual(scales(),standing);
    return Math.max(...parts().map(s=>Math.abs(s.angle)));
  };
  const early=swing(duration*.1), peak=swing(duration*.4), late=swing(duration*.49);
  assert.ok(peak>early && early>late);
  swing(duration*.02);
  assert.equal(a.element('score').textContent,2);
});
test('real loop lands at both reachable edges repeatedly, including direction changes and low frame rates',()=>{
  for(const frameMs of [1000/60,1000/20]) for(const releasePhase of [0,.85]){
    const a=app();
    for(let i=0;i<12;i++){
      const {min,max}=a.range();a.jump(i%2&&max<1?max-1e-6:min+1e-6,frameMs,frameMs*releasePhase);
      assert.equal(a.element('score').textContent,i+1);
      assert.equal(a.element('overlay').hidden,true);
      assert.equal(a.element('jump').disabled,false);
    }
  }
});
test('misses stay misses when released between frames',()=>{
  for(const side of ['min','max']){
    const a=app(),range=a.range();
    a.pointer('pointerdown');a.advance((range[side]+(side==='min'?-.001:.001))*1200);
    assert.ok(!a.shapes.some(s=>s.stroke),'no landing guides or island rings');
    a.elapse(49);a.pointer('pointerup');a.advance(2600);
    assert.equal(a.element('score').textContent,'0');
    assert.equal(a.element('overlay').hidden,false,'miss must not snap onto the island');
  }
});
test('releasing between frames preserves the last rendered charge',()=>{
  for(const delay of [8,16,49,120]) for(const input of ['pointer','keyboard']){
    const a=app();
    const {max}=a.range();
    if(input==='pointer')a.pointer('pointerdown');else a.key('keydown');
    a.advance((max-.0001)*1200,50);
    a.elapse(delay);
    if(input==='pointer')a.pointer('pointerup');else a.key('keyup');
    a.advance(100);
    assert.ok(!a.shapes.some(s=>s.stroke),'no in-flight landing cursor');
    a.advance(2500);
    assert.equal(a.element('score').textContent,1,'a safe edge must land safely');
    assert.equal(a.element('overlay').hidden,true);
  }
});
test('full charge keeps the soles anchored on the same island at all tested scales and pixel ratios',()=>{
  for(const [width,height,dpr] of [[1100,534,1],[294,390,2],[540,190,2]]){
    const a=app(width,height,dpr);a.advance(16);
    const shoes=()=>a.shapes.filter(s=>['#985e4f','#aa6754'].includes(s.color));
    const before=shoes();assert.equal(before.length,2);
    a.pointer('pointerdown');a.advance(1200);
    const after=shoes();
    for(let i=0;i<2;i++)assert.ok(Math.abs((before[i].y+before[i].ry)-(after[i].y+after[i].ry))<.2,'sole shifted below island');
    assert.ok(!a.shapes.some(s=>s.stroke));
  }
});
test('keyboard centre hits, pause, return to same island, overshoot and restart work',()=>{
  const a=app();a.jump(0);assert.equal(a.element('score').textContent,'0');
  const {min,max}=a.range();a.key('keydown');a.advance((min+max)*600);a.key('keyup');
  a.advance(100);a.click('pause');a.advance(3000);assert.equal(a.element('score').textContent,'0');
  a.click('modal-action');a.advance(2600);assert.equal(a.element('score').textContent,2);
  a.click('restart');a.jump(1);assert.equal(a.element('overlay').hidden,false);
  a.click('modal-action');assert.equal(a.element('overlay').hidden,true);assert.equal(a.element('score').textContent,'0');
});

test('all twenty poses keep the soles planted, hold at full power and cancel cleanly',()=>{
  for(const size of [[1100,534,1],[294,390,2],[540,190,2]]){
    const a=app(...size,true);
    const pose=()=>a.shapes.find(s=>s.pose!==undefined);
    a.pointer('pointerdown');a.advance(1);
    const start=pose();
    for(let i=0;i<20;i++){
      assert.equal(pose().pose,i);
      assert.equal(pose().x,start.x);
      assert.equal(pose().y,start.y);
      assert.ok(!a.shapes.some(s=>s.stroke));
      a.advance(1200/19);
    }
    a.advance(500);
    assert.equal(pose().pose,19);
    a.pointer('pointercancel');a.advance(16);
    assert.equal(pose(),undefined);
    assert.equal(a.element('jump').disabled,false);
  }
});

test('each group mixes three reachable gaps and keeps both islands in a narrow viewport',()=>{
  const a=app(294,390,2,true);
  const bands=new Set();
  let previous;
  for(let i=0;i<30;i++){
    const {here,next,screen,scale,player}=a.course();
    const distance=Math.hypot(next.x-here.x,next.y-here.y);
    const band=distance<200?'near':distance<300?'middle':'far';
    assert.notEqual(band,previous);
    previous=band;
    bands.add(band);
    if(i%3===2){assert.equal(bands.size,3);bands.clear();}
    for(const island of [here,next]){
      const {x}=screen(island.x,island.y);
      assert.ok(x-island.rx*scale>0 && x+island.rx*scale<294);
    }
    for(let j=0;j<36;j++){
      const angle=j*Math.PI/18;
      const edge={x:here.x+here.rx*Math.cos(angle),y:here.y+here.ry*Math.sin(angle)};
      const hit=physics.landingPoint(edge,next,physics.idealPower(edge,next));
      assert.ok(Math.hypot(hit.x-next.x,hit.y-next.y)<1e-6);
    }
    a.jump(physics.idealPower(player,next),50);
    assert.equal(a.course().here.index,i+1);
  }
});
test('long help starts at the top and retains keyboard focus above the fold',()=>{
  const a=app(568,320);
  const panel=a.element('.modal');
  panel.scrollTop=70;
  a.element('modal-action').getBoundingClientRect=()=>({bottom:640});
  a.click('help');
  assert.equal(panel.scrollTop,0);
  assert.equal(a.focused(),panel);
});
