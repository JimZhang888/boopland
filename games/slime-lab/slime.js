(() => {
  'use strict';
  const localProgress = window.BooplandProgress({collection:{field:'library', limit:12, valid:r=>valid(r)}});
  const $ = s => document.querySelector(s);
  const T = (key,values) => window.BooplandI18n.t('slime-lab.'+key,values);
  const art = SlimeArt;
  const { min, max, hypot, random, PI, cos, sin } = Math;
  const canvas = $('#play'), c = canvas.getContext('2d');
  const dialog = $('dialog'), shelf = $('#gallery');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const coords = [[-91,-7,20],[-59,-49,19],[0,-57,23],[61,-48,18],[92,1,20],[55,44,17],[-2,55,21],[-61,44,18]];
  const limit = (x,a,b) => min(b,max(a,x));
  const key = 'boopland-slime-lab-v1';
  const first = window.BooplandFeed?.pick(art.count) ?? 0;
  let store, library = [], sound = true, audio, quiet = false;
  let recipe = fresh(first), stage = 0, charm = first%4, drops = 0, popped = [];
  let w,h,scale,dpr,drag=null,raf,last=0,noticeTimer,noticeKey='';
  const fx={t:0,dx:0,dy:0,gx:0,gy:0,wave:0,squeeze:false,bubbles:[],dents:[],flecks:[]};
  let tx=0,ty=0,vx=0,vy=0,vw=0,loading=0,idleSince=performance.now();
  function fresh(color){return {color,mix:0,bits:[]};}
  function valid(r){
    return r && Number.isInteger(r.color) && r.color>=0 && r.color<art.count &&
      Number.isFinite(r.mix) && r.mix>=0 && r.mix<=1 && Array.isArray(r.bits) && r.bits.length<=36 &&
      r.bits.every(b=>b && ['x','y','tx','ty','a','r','type'].every(k=>Number.isFinite(b[k])&&Math.abs(b[k])<200) && b.r>0 && b.r<15);
  }
  try {
    store = window.BooplandFeed?.storage ?? localProgress;
    const data = JSON.parse(store.getItem(key));
    if(data){
      if(Array.isArray(data.library))library=data.library.filter(valid).slice(0,12);
      sound=data.sound!==false;
      if(valid(data.recipe) && [0,1,2,3,4].includes(data.stage)){
        recipe=data.recipe;
        stage=data.stage;
        charm=[0,1,2,3].includes(data.charm)?data.charm:0;
        drops=limit(+data.drops||0,0,3);
        popped=coords.map((_,i)=>!!data.popped?.[i]);
      }
    }
  } catch { quiet=true; }
  function persist(setting){
    try {
      store.setItem(key,JSON.stringify({recipe,library,stage,drops,charm,sound,popped}),setting);quiet=false;
    } catch { quiet=true; }
  }
  const note=()=>window.BooplandFeed?.saveNote || (quiet?T('temporary'):'');
  function ping(type,n=0) {
    if(!sound || document.hidden)return;
    try {
      audio ||= new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const start=audio.currentTime;
      const [from,to,duration,volume]=({
        pop:[460+n*36,90,.092,.13], squish:[114,56,.14,.055],
        stretch:[108,310,.15,.065], spring:[310,96,.23,.09], sprinkle:[900+n*45,420,.072,.038]
      })[type];
      const osc=audio.createOscillator(), gain=audio.createGain();
      osc.frequency.setValueAtTime(from,start);
      osc.frequency.exponentialRampToValueAtTime(to,start+duration*.85);
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(volume,start+.009);
      gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
      osc.connect(gain).connect(audio.destination);
      osc.start(); osc.stop(start+duration+.01);
    } catch { /* Play stays available without Web Audio. */ }
  }
  const steps=Array.from({length:4},()=>{
    const li=document.createElement('li');
    li.append(document.createElement('span')); $('#steps').append(li); return li;
  });
  function tools(id,n){
    return Array.from({length:n},(_,i)=>{
      const b=document.createElement('button'), visual=document.createElement('canvas');
      b.append(visual); art.tool(visual,id,i); $('#'+id).append(b);
      b.onclick=()=>{
        if(drag)return;
        if(id==='colors'){
          recipe.color=i; vw=1.6; ping('spring');
        }else{
          charm=i;
          if(stage>0){
            scatter((random()-.5)*120,(random()-.5)*88,4);
          }else ping('sprinkle',i);
        }
        flash((id==='colors'?'basesList':'charmsList')+i);
        refresh(); persist();
      };
      return b;
    });
  }
  const colors=tools('colors',art.count), charms=tools('charms',4);
  function flash(message){
    noticeKey=message;
    const notice=$('#notice');
    notice.textContent=message==='saved' && note()?note():T(message);
    notice.hidden=false; clearTimeout(noticeTimer);
    noticeTimer=setTimeout(()=>{notice.hidden=true;noticeKey='';},message==='saved'?1850:950);
  }
  const totalPops=()=>popped.filter(Boolean).length;
  function meter(){
    const amount=[drops/3,recipe.mix,drag?min(1,drag.reach/82):0,totalPops()/coords.length,1][stage];
    if(stage<4)steps[stage].style.setProperty('--filled',max(.035,amount)*100+'%');
    $('#meter').textContent=stage===0?drops+' / 3':stage===1?Math.round(amount*100)+'%':stage===3?totalPops()+' / '+coords.length:'';
  }
  function label(b,text){
    b.title=text; b.setAttribute('aria-label',text);
  }
  function refresh(){
    idleSince=performance.now();wake();
    $('main').dataset.step=stage;
    $('main').classList.toggle('free',stage===4);
    $('#actions').hidden=stage!==4;
    for(const [i,el] of steps.entries()){
      el.firstChild.textContent=T('steps'+i);
      el.classList.toggle('done',i<stage);
      if(i===stage)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
      el.style.setProperty('--filled',i<stage?'100%':'0%');
    }
    const chain=stage===3&&fx.bubbles.some(b=>!b.pop&&b.links?.some(j=>!popped[j]));
    $('#hint').textContent=T(chain?'chain':'hints'+stage);
    canvas.setAttribute('aria-label',T('basesList'+recipe.color)+' · '+$('#hint').textContent);
    $('#collection small').textContent=library.length||'';
    $('#sound').setAttribute('aria-pressed',sound);
    label($('#sound'),T(sound?'off':'on'));
    colors.forEach((b,i)=>{label(b,T('basesList'+i)); b.setAttribute('aria-pressed',i===recipe.color);});
    charms.forEach((b,i)=>{label(b,T('charmsList'+i)); b.setAttribute('aria-pressed',i===charm);});
    meter();
  }
  function save(){
    const copy=JSON.parse(JSON.stringify(recipe));
    const ref=JSON.stringify(copy);
    library=[copy,...library.filter(item=>JSON.stringify(item)!==ref)].slice(0,12);
    persist(); flash('saved'); refresh();
  }
  function gallery(){
    shelf.replaceChildren();
    $('#about').textContent=T(library.length?'library':'empty')+' '+note();
    library.forEach(item=>{
      const b=document.createElement('button'),pic=document.createElement('canvas');
      pic.width=320;pic.height=235;
      const ctx=pic.getContext('2d');ctx.translate(160,119);art.draw(ctx,item);
      const name=T('basesList'+item.color);
      b.append(pic,document.createTextNode(name));label(b,T('againPlay',{name}));
      b.onclick=()=>{
        dialog.close(); reset(JSON.parse(JSON.stringify(item)),4); inflate();persist();
      };
      shelf.append(b);
    });
  }
  $('#collection').onclick=()=>{cancel();gallery();dialog.showModal();};
  $('#close').onclick=()=>dialog.close();
  $('#sound').onclick=()=>{ sound=!sound; if(sound)ping('pop'); else audio?.suspend().catch(()=>{}); refresh();persist('sound'); };
  $('#save').onclick=()=>{ save();ping('sprinkle'); };
  $('#blow').onclick=()=>{ inflate();ping('stretch');persist(); };
  $('#again').onclick=()=>{ reset(fresh((recipe.color+1)%art.count),0);ping('spring'); };
  function reset(next,step){
    cancel(); clearTimeout(noticeTimer);$('#notice').hidden=true;noticeKey='';
    tx=ty=vx=vy=fx.dx=fx.dy=fx.wave=fx.gx=fx.gy=0;
    fx.dents=[];fx.flecks=[];fx.bubbles=[];vw=1.45;
    recipe=next;stage=step;drops=step?3:0;charm=recipe.bits[0]?.type??recipe.color%4;popped=[];
    refresh();persist();
  }
  function resize(){
    if(drag)cancel();
    w=canvas.clientWidth; h=canvas.clientHeight;
    if(!w||!h)return;
    dpr=min(devicePixelRatio||1,2.5,1600/w,1300/h);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    scale=min(w/386,h/308,2.6);
    render();
  }
  function pos(e){
    const rect=canvas.getBoundingClientRect();
    return {x:(e.clientX-rect.left-w*.5)/scale,y:(e.clientY-rect.top-h*.5)/scale};
  }
  function inward(x,y,r=.84){
    const l=max(1,hypot(x/136,y/96)/r);
    return [x/l,y/l];
  }
  function burst(x,y,n,kind=-1){
    if(reduced.matches)n=3;
    for(let i=0;i<n;i++){
      const a=random()*PI*2,s=65+random()*105;
      fx.flecks.push({x,y,vx:cos(a)*s,vy:sin(a)*s-64,r:2+random()*5,age:0,
        type:i%2?kind:-1,tint:['#fffbe4','#ffcd58','#ff9395','#91dfd4'][i%4]});
    }
    fx.flecks=fx.flecks.slice(-100);
  }
  function scatter(x,y,count=8){
    for(let i=0;i<count;i++){
      const a=random()*PI*2, rr=random()*22;
      const [u,v]=inward(x+cos(a)*rr,y+sin(a)*rr);
      // Distribute mixed charms around the face, retaining the player's chosen types.
      const j=recipe.bits.length, t=j*2.39996+random()*.35;
      const r=.47+random()*.38;
      recipe.bits.push({x:u,y:v,tx:cos(t)*r*136,ty:sin(t)*r*97,
        type:charm,r:(i%3===0?7.2:3.5)+random()*2.1,a:random()*PI-.8});
    }
    recipe.bits=recipe.bits.slice(-36);
    burst(x,y,9,charm);ping('sprinkle',drops);
  }
  // Use the longest pull, so easing back before release preserves the aim.
  function stretch(x,y){
    const angle=Math.atan2(y,x);
    const head=(Math.round(angle*4/PI)+4)%8;
    return {head,links:hypot(x,y)>=137?2:1};
  }
  function inflate(restore=false){
    if(!restore)popped=coords.map(()=>false);
    fx.bubbles=coords.map(([x,y,r],i)=>({x,y,r,pop:popped[i],size:0,age:restore ? .45 : -.025*i}));
    const {head,links}=recipe.chain||{};
    if(Number.isInteger(head)&&coords[head]&&[1,2].includes(links)){
      const b=fx.bubbles[head];
      b.r=26;b.links=[(head+1)%8];
      if(links===2)b.links.push((head+7)%8);
    }
    vw=1;refresh();
  }
  function popAlong(x,y,u,v){
    const dx=u-x,dy=v-y;
    const hits=new Set();
    for(let i=0;i<fx.bubbles.length;i++){
      const b=fx.bubbles[i];
      if(b.pop)continue;
      const k=limit(((b.x-x)*dx+(b.y-y)*dy)/(dx*dx+dy*dy||1),0,1);
      if(hypot(b.x-x-k*dx,b.y-y-k*dy)>max(b.r+8,15/scale))continue;
      hits.add(i);
      for(const j of b.links||[])if(!popped[j])hits.add(j);
    }
    for(const i of hits){
      const b=fx.bubbles[i];
      b.pop=popped[i]=true;
      if(b.links)burst(b.x,b.y,18,charm);
      fx.dents.push({x:b.x,y:b.y,r:b.r*.9,age:0});
      burst(b.x,b.y,9,-2);ping('pop',i);vw=-.85;
    }
    if(hits.size){
      if(stage===3 && totalPops()===coords.length){
        stage=4;vw=2.3;burst(0,-42,26,charm);save();
      }else if(stage===3)refresh();else meter();
    }
    return hits.size;
  }
  function down(p,id) {
    if(drag||hypot(p.x/158,p.y/119)>1.02)return;
    idleSince=performance.now();
    const {x,y}=p;
    drag={id,x,y,sx:x,sy:y,reach:0,travel:0,dist:0,step:stage};wake();
    fx.gx=x;fx.gy=y;fx.squeeze=true;vw=-1.7;
    if(stage===0){
      scatter(x,y);
      if(++drops===3)stage=1;
      refresh();
    }else if(stage>=3 && popAlong(x,y,x,y)){
      drag.swipe=true;
    }else{
      fx.dents.push({x,y,r:16,age:0});ping('squish');
    }
    if(id!==-1)canvas.setPointerCapture(id);
    persist();
  }
  function move(p){
    if(!drag)return;
    const {x,y}=p;
    const delta=hypot(x-drag.x,y-drag.y);
    if(!delta)return;
    const dx=x-drag.sx,dy=y-drag.sy;
    if(hypot(dx,dy)>drag.reach)drag.aim=stretch(dx,dy);
    drag.reach=max(drag.reach,hypot(dx,dy));drag.travel+=delta;drag.dist+=delta;
    if(stage>=3 && popAlong(drag.x,drag.y,x,y))drag.swipe=true;
    drag.x=x;drag.y=y;
    if(stage===0){
      if(drag.dist>=58 && hypot(x/150,y/107)<1.1){
        scatter(x,y);drag.dist=0;
        if(++drops===3)stage=1;
        refresh();
      }
      return;
    }
    if(stage===1){
      if(hypot(x/160,y/121)<1.2){
        recipe.mix=min(1,recipe.mix+min(delta,240)/590);
        if(drag.dist>70){
          drag.dist=0;vw=-1;ping('squish');
          const [u,v]=inward(x,y);fx.dents.push({x:u,y:v,r:13,age:0});
        }
        if(recipe.mix===1){stage=2;burst(0,-30,12);refresh();}
        else meter();
      }
    }
    if(stage===3||drag.swipe)return;
    if(stage===2 && drag.step===2){
      if(drag.reach>=82&&!drag.ready){drag.ready=true;ping('stretch');}
      meter();
    }
    const soft=drag.step<2;
    const factor=soft ? .32 : .91;
    const capX=min(soft?43:228,w/(scale*2)-151), capY=min(soft?34:180,h/(scale*2)-113);
    tx=limit(dx*factor,-capX,capX);
    ty=limit(dy*factor,-capY,capY);
    fx.dx+=(tx-fx.dx)*.56;fx.dy+=(ty-fx.dy)*.56;
  }
  function cancel(){
    idleSince=performance.now();
    drag=null;fx.squeeze=false;tx=ty=0;
  }
  function up(){
    if(!drag)return;
    const pulled=drag.reach>=82&&!drag.swipe;
    const finished=stage===2&&drag.step===2&&pulled;
    const freePull=stage===4&&drag.step===4&&pulled;
    if(finished||freePull)recipe.chain=drag.aim;
    cancel();
    if(finished||freePull){
      stage=finished?3:4;inflate();ping('spring');
    }else if(stage===2)meter();
    vw=1.45;persist();
  }
  canvas.onpointerdown=e=>{if(e.button===0&&e.isPrimary) down(pos(e),e.pointerId);};
  canvas.onpointermove=e=>{if(drag?.id===e.pointerId)move(pos(e));};
  canvas.onpointerup=e=>{if(drag?.id===e.pointerId){move(pos(e));up();}};
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId){cancel();meter();persist();}};
  canvas.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.repeat||drag)return;
    if(stage===2&&e.key.startsWith('Arrow')){
      e.preventDefault();
      down({x:0,y:0},-1);
      move({x:({ArrowLeft:-145,ArrowRight:145})[e.key]||0,y:({ArrowUp:-145,ArrowDown:145})[e.key]||0});
      up();return;
    }
    if(!['Enter',' '].includes(e.key))return;
    e.preventDefault();
    const target=fx.bubbles.find(b=>!b.pop&&b.links)||fx.bubbles.find(b=>!b.pop);
    down(target||{x:stage?0:(drops-1)*67,y:-28},-1);
    if(!drag)return;
    if(drag.step===1)move({x:114,y:20});
    else if(drag.step===2||drag.step===4&&!target)move({x:136,y:-56});
    setTimeout(()=>{if(drag?.id===-1)up();},160);
  };
  function render(){
    if(!w||!h)return;
    c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);
    c.setTransform(dpr*scale,0,0,dpr*scale,w*.5*dpr,h*.5*dpr);
    art.draw(c,recipe,fx);
  }
  function guide(now){
    const phase=((now-idleSince)/1000-2.5)%8;
    fx.guide=null;
    if(reduced.matches||drag||stage===4||phase<0||phase>2.4)return;
    const alpha=.86*min(1,phase*4,(2.4-phase)*4);
    const pulse=(1+cos(phase*PI*2))/2;
    if(stage===0)fx.guide=[36+pulse*10,-30-pulse*13,alpha];
    if(stage===1)fx.guide=[62*sin(phase*5),-20,alpha];
    if(stage===2)fx.guide=[-22+min(1,phase*.7)*123,-26,alpha];
    if(stage===3){
      const b=fx.bubbles.find(b=>!b.pop&&b.links)||fx.bubbles.find(b=>!b.pop&&b.x>0)||fx.bubbles.find(b=>!b.pop);
      if(b)fx.guide=[b.x+pulse*11,b.y-pulse*15,alpha];
    }
  }
  let idleTimer=0;
  function wake(){
    if(raf||document.hidden||dialog.open)return;
    if(idleTimer){clearTimeout(idleTimer);idleTimer=0;}
    raf=requestAnimationFrame(animate);
  }
  function animate(now){
    raf=0;
    if(dialog.open||document.hidden)return;
    const running=drag||fx.dents.length||fx.flecks.length||Math.abs(vx)+Math.abs(vy)+Math.abs(vw)>.03||fx.bubbles.some(b=>b.age<.5);
    if(!running&&reduced.matches&&loading===0)return;
    if(!running&&!reduced.matches&&now-last<65){
      idleTimer=setTimeout(wake,Math.max(1,65-(now-last)));
      return;
    }
    const dt=limit((now-last)/1000,.001,.05);last=now;loading=0;
    if(!reduced.matches)fx.t+=dt;
    const n=Math.ceil(dt*120),t=dt/n;
    for(let i=0;i<n;i++){
      const stiffness=drag?1200:340,damping=drag?57:17;
      vx+=((tx-fx.dx)*stiffness-vx*damping)*t;
      vy+=((ty-fx.dy)*stiffness-vy*damping)*t;
      vw+=(((drag?-.042:0)-fx.wave)*355-vw*15)*t;
      fx.dx+=vx*t;fx.dy+=vy*t;fx.wave+=vw*t;
    }
    for(const d of fx.dents)d.age+=dt*1.68;
    fx.dents=fx.dents.filter(d=>d.age<1);
    for(const f of fx.flecks){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=350*dt;f.age+=2*dt;}
    fx.flecks=fx.flecks.filter(f=>f.age<1);
    for(const b of fx.bubbles){
      b.age+=dt;
      const age=max(b.age,0);
      b.size=1-Math.exp(-age*10)*cos(age*15)+.024*sin(fx.t*3+b.x);
    }
    guide(now); render();
    if(running)wake();
    else if(!reduced.matches)idleTimer=setTimeout(wake,60);
  }
  function suspend(){
    cancel();persist();audio?.suspend().catch(()=>{});cancelAnimationFrame(raf);raf=0;clearTimeout(idleTimer);
  }
  function resume(){last=performance.now();loading=1;wake();}
  dialog.addEventListener('close',resume);
  reduced.addEventListener('change',resume);
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume());
  window.addEventListener('blur',suspend);
  window.addEventListener('focus',resume);
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',resume);
  window.addEventListener('boopland:languagechange',()=>{refresh(); if(dialog.open)gallery(); if(noticeKey)flash(noticeKey);});
  if(stage>=3)inflate(true);
  new ResizeObserver(resize).observe(canvas);
  refresh();resize();resume();
})();
