(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const tr=(id,args)=>BooplandI18n.t('woodlock.'+id,args);
  const svg=id=>'<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>';
  const label=(el,text)=>{el.title=text;el.setAttribute('aria-label',text)};
  const {levels,routes,slide}=WoodLocks;
  const {create,rail:colours}=WoodToys;
  const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
  const now=()=>performance.now();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const toy=$('toy'),ctx=toy.getContext('2d'),view=new Carver.View(), modal=$('modal');
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    scores:{bests:'min'},levels:['drafts'],
    merge(next,other,before){
      if(next.mute===before.mute&&typeof other.mute==='boolean')next.mute=other.mute;
      if(next.index===before.index&&next.mode===before.mode&&other.index===next.index&&other.mode===next.mode&&
          next.state===before.state&&next.steps===before.steps&&typeof other.state==='string'&&
          Number.isSafeInteger(other.steps)&&Array.isArray(other.history)){
        next.state=other.state;
        next.steps=other.steps;
        next.history=other.history.slice(-160);
      }
    }
  });
  const key='boopland.woodlock-zoo.v1';
  let level,mesh,route,start,goal,state,selection,mode,steps,history,bests,mute,noSave=false;
  let gesture=null,hint=null,blocked=null,blockTimer,menu='',bookMode=0;
  let yaw,pitch,cut,transition=null,winTime=null,frame=0;
  let W=0,H=0,scale=1,focus,span,offsets=[],angleMove=null;
  let previewID=0,request=null;
  function remember(rail,to){
    const plan=WoodLocks.loosen(level,state,rail,to);
    request=plan.ready||plan.options.length?{i:rail,to,...plan}:null;
  }
  const audio={};
  function tap(type='click'){
    if(document.hidden||mute)return;
    try{
      const ac=audio.ctx??=new (window.AudioContext||window.webkitAudioContext)();
      if(ac.state==='suspended')ac.resume().catch(()=>{});
      const duration=type==='win'?.17:type==='stop'?.069:.052;
      const node=ac.createBufferSource(),buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*duration),ac.sampleRate);
      const track=buf.getChannelData(0),f=type==='stop'?173:type==='win'?986:type==='fit'?728:450;
      for(let i=0;i<track.length;i++){
        const t=i/ac.sampleRate;
        const decay=Math.exp(-7*t/duration);
        track[i]=decay*(.083*Math.sin(t*6.283*f)+.056*Math.sin(t*6.283*f*1.52)+.157*(Math.random()-.5)*Math.exp(-22*t/duration));
      }
      node.buffer=buf;node.connect(ac.destination);node.start();
    }catch{/* The toy remains silent on browsers that block audio. */}
  }
  function store(){
    try{return window.BooplandFeed?.storage??localProgress}catch{noSave=true;return null}
  }
  // Assembly and disassembly of the same toy are independent puzzles.
  let drafts=[];
  function save(setting){
    const progress={state,steps,history:history.slice(-160)};
    drafts[bestIndex()]=steps&&!solved()?progress:null;
    try{store().setItem(key,JSON.stringify({index:level.index,mode,...progress,bests,mute,drafts}),setting);noSave=false;}
    catch{noSave=true}
  }
  function load(){
    let data={};
    try{data=JSON.parse(store()?.getItem(key))||{}}catch{}
    bests=Array.from({length:40},(_,j)=>{
      const n=data.bests?.[j];
      return Number.isSafeInteger(n)&&n>0?n:0;
    });
    drafts=bests.map((_,j)=>{
      const d=data.drafts?.[j];
      return typeof d?.state==='string'&&d.state.length===6&&Number.isSafeInteger(d.steps)&&d.steps>0&&
        d.steps<=999999&&Array.isArray(d.history)?{state:d.state,steps:d.steps,history:d.history.slice(-160)}:null;
    });
    mute=data.mute===true;
    const random=window.BooplandFeed?.pick(levels.length);
    const index=random??(Number.isInteger(data.index)&&levels[data.index]?data.index:0);
    enter(index,random==null&&data.mode===1?1:0,random==null?data:null);
  }
  function resetView(){yaw=level.kind===1?.41:.51;pitch=level.kind===0?.277:.268}
  function enter(index,reverse=0,restore=null){
    cancelInput();clearNotice();transition=null;angleMove=null;winTime=null;cut=false;
    request=null;level=levels[index];mode=reverse;mesh=create(level);
    start=mode?level.goal:level.start;goal=mode?level.start:level.goal;
    route=routes(level,goal);state=start;history=[];steps=0;
    if(restore&&route.has(restore.state)&&Number.isSafeInteger(restore.steps)&&restore.steps>=0&&restore.steps<=999999){
      let previous=restore.state;
      state=previous;steps=restore.steps;
      if(Array.isArray(restore.history))for(const s of restore.history.slice(-Math.min(160,steps)).reverse()){
        if(steps===history.length||!route.has(s)||s===previous)break;
        const i=level.rails.find(r=>s[r]!==previous[r]);
        if(i===undefined||slide(level,s,i,+previous[i]).s!==previous)break;
        history.unshift(s);previous=s;
      }
    }
    selection=route.get(state).i??level.rails[0];
    resetView();buildTracks();sync();save();refresh();
    if(state===goal)show('win');
  }
  function clearNotice(){
    hint=null;blocked=null;clearTimeout(blockTimer);
  }
  const solved=()=>state===goal;
  const bestIndex=()=>mode*20+level.index;
  const animal=()=>tr('a'+level.kind);
  function part(i){
    const k=level.kind;
    if(k<2&&(i===1||i===4))return tr(i===1?'earR':'earL');
    if(k===1&&i===5)return tr('trunk');
    if(k===2&&i===3)return tr('wing');
    if(k===3&&i===2)return tr('tail');
    return tr('r'+i);
  }
  function buildTracks(){
    $('tracks').className=level.rails.length===3?'three':'';
    $('tracks').replaceChildren();
    for(const i of level.rails){
      const row=document.createElement('div');
      row.className='rail';row.id='rail'+i;row.tabIndex=0;
      row.setAttribute('role','slider');row.setAttribute('aria-valuemin','1');row.setAttribute('aria-valuemax','3');
      row.style.setProperty('--c',colours[i]);
      row.innerHTML='<label></label><div class="groove"><i class="stop"></i><i class="stop"></i><i class="stop"></i><i class="peg"></i></div>'+svg('tick');
      row.addEventListener('pointerdown',e=>down(e,i));
      row.addEventListener('focus',()=>{if(selection!==i&&!gesture&&!solved())select(i)});
      $('tracks').append(row);
    }
  }
  function message(){
    if(solved())return mode?tr('locked'):tr('wake',{name:animal()});
    if(request)return tr(request.ready?'freePath':'clearPath',{name:part(request.i)});
    if(blocked)return tr('blocked',{name:part(blocked.j)});
    if(hint)return tr('suggest',{piece:part(hint.i),n:hint.to+1});
    if(!mode&&level.index===0){
      if(state[0]==='0')return tr('first');
      if(state[0]==='1')return tr('lift');
      return tr('returnOne');
    }
    if(!mode&&level.index===1&&steps===1)return tr('depth');
    if(level.index===2&&steps===1)return tr('inside');
    if(level.index>=3&&steps>0&&steps<4)return tr('detour');
    return tr('adjust');
  }
  function sync(){
    $('number').textContent=String(level.index+1).padStart(2,'0');
    label($('chapter'),tr('level',{n:level.index+1})+' · '+tr('book'));
    $('goal').textContent=mode?tr('reverse')+' · '+animal():tr('goal'+level.kind);
    $('moves').textContent=tr('moves',{n:steps});
    const par=route.get(start).distance;
    $('par').textContent=par;
    label($('par').parentElement,tr('par',{n:par}));
    $('tip').textContent=message();
    $('tip').parentElement.classList.toggle('warn',!!blocked);
    $('undo').disabled=!history.length||solved();
    $('restart').disabled=state===start&&!steps;
    $('hint').disabled=!!winTime;
    $('hint').innerHTML=solved()?svg('next')+'<span>'+tr('next')+'</span>':svg('lamp')+'<span>'+tr('hint')+'</span>';
    $('cut').setAttribute('aria-pressed',String(cut));
    label($('sound'),tr(mute?'soundOn':'soundOff'));
    $('sound').querySelector('use').setAttribute('href',mute?'#i-off':'#i-sound');
    for(const i of level.rails){
      const row=$('rail'+i);
      row.querySelector('label').textContent=part(i);
      row.classList.toggle('current',selection===i&&!solved());
      row.classList.toggle('aligned',state[i]===goal[i]);
      row.classList.toggle('flash',blocked?.j===i);
      row.querySelectorAll('.stop').forEach((node,n)=>{
        node.classList.toggle('aim',n===+goal[i]);
        node.classList.toggle('release',!!request?.options.some(o=>o.i===i&&o.to===n));
        node.classList.toggle('suggest',hint?.i===i&&hint.to===n);
      });
      row.setAttribute('aria-disabled',String(solved()));
      row.setAttribute('aria-valuenow',+state[i]+1);
      row.setAttribute('aria-label',part(i));
      row.setAttribute('aria-valuetext',tr('align',{piece:part(i),n:+state[i]+1,goal:+goal[i]+1}));
      row.querySelector('.peg').style.left=(+state[i]*50)+'%';
    }
  }
  function select(i){
    clearNotice();selection=i;sync();refresh();
  }
  function warn(hit){
    clearNotice();blocked=hit;tap('stop');sync();refresh();
    blockTimer=setTimeout(()=>{blocked=null;sync();refresh()},1800);
  }
  function animate(i,from,to){
    transition=(!reduced.matches&&from!==to)?{i,from,to,at:now(),duration:110+52*Math.abs(from-to)}:null;
  }
  function move(i,to,from=+state[i]){
    if(solved()||!level.rails.includes(i))return;
    clearNotice();selection=i;
    const result=slide(level,state,i,clamp(to,0,2));
    animate(i,from,result.pos);
    if(state!==result.s){
      history.push(state);
      if(history.length>160)history.shift();
      state=result.s;steps++;
      if(solved()){
        const k=bestIndex();
        bests[k]=Math.min(bests[k]||Infinity,steps);
        cut=false;winTime=now();
        face(.43,.26);
        tap('win');celebrate();
      }else{
        if(!mode&&level.index===0&&!result.hit)selection=state[0]==='1'?route.get(state).i:0;
        tap(state[i]===goal[i]?'fit':'click');
      }
      save();
    }
    if(solved())request=null;
    else if(result.hit){remember(i,clamp(to,0,2));warn(result.hit)}
    else if(request){
      if(request.i===i)request=null;
      else remember(request.i,request.to);
    }
    sync();refresh();
  }
  function undo(){
    if(!history.length||solved())return;
    cancelInput();clearNotice();
    request=null;
    const prev=history.pop(),i=level.rails.find(idx=>state[idx]!==prev[idx]);
    animate(i,+state[i],+prev[i]);selection=i;
    state=prev;steps--;tap();save();sync();refresh();
  }
  function face(y,p){
    const end=yaw+Math.atan2(Math.sin(y-yaw),Math.cos(y-yaw));
    if(reduced.matches){yaw=end;pitch=p;angleMove=null}
    else angleMove={y:yaw,p:p,at:now(),end,p2:p};
    refresh();
  }
  function askHint(){
    if(solved()){
      if(!winTime)next();
      return;
    }
    cancelInput();clearNotice();request=null;hint=route.get(state);selection=hint.i;
    if(!cut)face(selection===3||level.kind===3&&selection===2?2.55:selection%3===2?.84:.46,.29);
    tap();sync();refresh();
  }
  function celebrate(){
    if(reduced.matches)return;
    const particles=$('burst');
    for(let j=0;j<16;j++){
      const i=document.createElement('i'),a=j*2.4;
      i.textContent=j%2?'✦':'✧';
      i.style.cssText='--c:'+colours[j%6]+';--x:'+Math.cos(a)*W*.46+'px;--y:'+Math.sin(a)*H*.5+'px;animation-delay:'+j*20+'ms';
      particles.append(i);setTimeout(()=>i.remove(),1600);
    }
  }

  // Projection and model animation. Full resolution and soft shadows are
  // restored on release. Idle views do not run a permanent drawing loop.
  function refresh(){
    if(!frame&&!document.hidden)frame=requestAnimationFrame(render);
  }
  function pose(kind,t){
    const swing=Math.sin(t*Math.PI*4)*Math.sin(Math.PI*t);
    const up=Math.sin(t*Math.PI);
    return part=>{
      if(part.tag!=='cap'&&!part.tag.startsWith('flipper'))return;
      const i=part.id,d=(i===1||i===0)?1:-1;
      if(kind===0&&(i===1||i===4))return {p:[2*d,3.43,0],r:[swing*.19,0,-d*(.24*up+.16*swing)]};
      if(kind===1&&i===5)return {p:[0,2,3.7],r:[-.704*up,.36*swing,.28*swing]};
      if(kind===1&&(i===1||i===4))return {p:[2*d,2,0],r:[0,-d*.4*swing,0]};
      if(kind===2&&(i===0||i===3)&&Math.abs(part.x)>3.43&&part.z<2.48&&part.z>-2.44)
        return {p:[3.51*d,0,0],r:[-.35*swing,0,d*(.67*swing+.4*up)]};
      if(kind===3&&i===2&&part.z<0)return {p:[0,-2,-3.2],r:[.37*up,.414*swing,.31*swing]};
      if(kind===3&&part.tag.startsWith('flipper'))return {p:[part.x,-1,0],r:[.44*swing,0,.53*Math.sign(part.x)*swing]};
    };
  }
  function drawGround(){
    const c=view.project(0,-5.29,0);
    ctx.save();ctx.translate(W/2,H/2+c[1]*scale);
    ctx.scale(6.22*scale,(.59+5.7*Math.sin(pitch))*scale);
    const s=ctx.createRadialGradient(0,0,0,0,0,1);
    s.addColorStop(0,'#70371755');s.addColorStop(.7,'#82481e46');s.addColorStop(1,'#944a2100');
    ctx.fillStyle=s;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function axisVector(i){
    let dx=view.camera[i%3],dy=view.camera[3+i%3],norm=Math.hypot(dx,dy);
    if(norm<.25){
      dx=0;dy=i%3===2?1:-1;norm=1;
    }
    return {x:dx/norm,y:dy/norm,unit:Math.max(20,norm*scale)};
  }
  function direction(){
    const el=$('direction');
    el.style.display='none';
    if(solved()||gesture||angleMove||blocked)return;
    const first=level.index===0&&!mode;
    if(request&&!request.ready)return;
    let n=request||hint;
    if(!n&&first)n=state[0]==='1'?route.get(state):{i:0,to:1};
    if(!n)return;
    const i=n.i,d=Math.sign(n.to-state[i]),a=axisVector(i);
    el.dataset.i=i;el.dataset.to=n.to;
    const base=[0,0,0];
    base[WoodLocks.normal(i)]=WoodLocks.signs[i]*(cut?2:2.67);
    base[i%3]=+state[i]-1+d*(cut?3.61:4.24);
    if(i%3===1&&!cut)base[1]=level.kind===0?6.62+(+state[i]-1):4.31+(+state[i]-1);
    const [x,y]=view.project(...base),signY=i%3===1&&!cut?1:d;
    const length=clamp(scale*.91,21,41);
    const cx=W/2+x*scale+length*a.x*d,cy=H/2+y*scale+length*a.y*signY;
    el.style.transform='translate(-50%,-50%) rotate('+Math.atan2(d*a.y,d*a.x)+'rad)';
    el.style.left=clamp(cx,32,W-32)+'px';el.style.top=clamp(cy,23,H-23)+'px';
    el.style.color=request?'#326a94':hint?'#467958':'#bf532d';el.style.display='block';
  }
  function drawTravel(){
    // Project the actual legal sweep through the grab point. A pair of red
    // strokes marks an obstructed notch, including a distant hidden blocker.
    const g=gesture;
    if(!g||g.i<0||g.rail)return;
    const {i,vector:v}=g,bounds=toy.getBoundingClientRect();
    const lo=slide(level,state,i,0).pos,hi=slide(level,state,i,2).pos;
    const step=clamp(v.unit,26,48),distance=clamp(scale*.92,32,51);
    const marginX=Math.abs(v.x)*step+11,marginY=Math.abs(v.y)*step+11;
    const side=i%3===0?Math.sign(v.x):1;
    const x=clamp(g.x-bounds.left-v.y*distance*side+(1-g.origin)*v.x*step,marginX,W-marginX);
    const y=clamp(g.y-bounds.top+v.x*distance*side+(1-g.origin)*v.y*step,marginY,H-marginY);
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v.y,v.x));ctx.lineCap='round';
    const line=(a,b,c,d,colour,size)=>{
      ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);
      ctx.strokeStyle=colour;ctx.lineWidth=size;ctx.stroke();
    };
    line(-step,0,step,0,'#fff8e9ef',19);
    line(-step,0,step,0,'#ccb899',2.4);
    for(let t=0;t<3;t++){
      const u=(t-1)*step;
      if(t<lo||t>hi){
        line(u-3,-3,u+3,3,'#ab3921',2.15);
        line(u+3,-3,u-3,3,'#ab3921',2.15);
      }else{
        ctx.beginPath();ctx.arc(u,0,t===+goal[i]?7:4,0,2*Math.PI);
        ctx.fillStyle='#fff8e9';ctx.fill();ctx.lineWidth=2.2;
        ctx.strokeStyle=t===+goal[i]?'#cc8632':'#877052';ctx.stroke();
      }
    }
    ctx.beginPath();ctx.arc((g.position-1)*step,0,5,0,Math.PI*2);
    ctx.fillStyle=colours[i];ctx.fill();ctx.restore();
  }
  function render(){
    frame=0;
    if(document.hidden)return;
    W=toy.clientWidth;H=toy.clientHeight;
    if(!W||!H)return;
    const dpr=Math.min(2.2,devicePixelRatio||1),width=Math.round(W*dpr),height=Math.round(H*dpr);
    if(toy.width!==width||toy.height!==height){toy.width=width;toy.height=height}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    const t=now();
    if(angleMove){
      const a=angleMove,u=clamp((t-a.at)/300,0,1),f=u*u*(3-2*u);
      yaw=a.y+(a.end-a.y)*f;pitch=a.p+(a.p2-a.p)*f;
      if(u>=1)angleMove=null;
    }
    let finish=false,play=0;
    if(winTime!==null){
      play=clamp((t-winTime-112)/990,0,1);
      if(play>=1||reduced.matches){winTime=null;finish=true;play=0}
      if(!reduced.matches&&level.kind===3&&play>0)yaw=.43+Math.PI*.62*Math.sin(Math.PI*play);
      if(finish&&level.kind===3)yaw=.43;
    }
    // Bound every rail at either end of travel. This also leaves clearance
    // for the trunk and the flukes when looking straight along a rail.
    focus=cut?-.6:[.38,-.38,-.68,-.5][level.kind];
    if(pitch>.55 && (cut||level.kind===0))focus-=(pitch-.55)*1.4;
    span=cut?[12.9,14.68]:[[13.35,16.41],[15.12,15.55],[14.52,14.68],[15.47,15.12]][level.kind];
    scale=Math.min(W/span[0],H/span[1],64);
    view.setCamera(yaw,pitch,focus);
    offsets=[...state].map(n=>+n-1);
    if(transition){
      const a=transition,u=clamp((t-a.at)/a.duration,0,1);
      offsets[a.i]=a.to-1+(a.from-a.to)*(1-u)**3;
      if(u>=1)transition=null;
    }
    if(gesture?.i>=0)offsets[gesture.i]=gesture.position-1;
    const fast=!!(gesture||angleMove||transition||winTime);
    const pixels=fast?clamp(scale*1.04,20,33):clamp(scale*dpr*1.34,32,76);
    const options={selected:solved()?-1:selection,fast,cut,hit:blocked?.j,
      focusPair:blocked?[selection,blocked.j]:null,
      hop:play?.55*Math.abs(Math.sin(2*Math.PI*play)):0,pose:play?pose(level.kind,play):undefined};
    const img=view.paint(mesh,span,pixels,offsets,options);
    drawGround();
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    const w=span[0]*scale,h=span[1]*scale;
    ctx.drawImage(img,(W-w)/2,(H-h)/2,w,h);
    if(blocked&&cut){
      const {j,part}=blocked;
      const tooth=[...level.geometry[j][part].center];
      tooth[j%3]+=offsets[j];
      const [u,v]=view.project(...tooth);
      ctx.save();ctx.translate(W/2+u*scale,H/2+v*scale);
      ctx.beginPath();ctx.arc(0,0,Math.max(9,scale*.59),0,Math.PI*2);
      ctx.strokeStyle='#fff9db';ctx.lineWidth=4.5;ctx.stroke();
      ctx.setLineDash([4,3]);ctx.strokeStyle='#a13f30';ctx.lineWidth=2.6;ctx.stroke();
      ctx.restore();
    }
    drawTravel();
    direction();
    if(gesture?.i>=0)$('rail'+gesture.i).querySelector('.peg').style.left=gesture.position*50+'%';
    if(angleMove||transition||winTime)refresh();

    if(finish){sync();show('win')}
  }
  function pieceAt(e){
    const rect=toy.getBoundingClientRect();
    const x=(e.clientX-rect.left-W/2)/scale,y=(e.clientY-rect.top-H/2)/scale;
    const direct=view.pick(x,y);
    if(direct>=0||e.pointerType!=='touch')return direct;
    for(let k=0;k<12;k++){
      const a=k*2.4,r=3+(k>>2)*3;
      const near=view.pick(x+Math.cos(a)*r/scale,y+Math.sin(a)*r/scale);
      if(near>=0)return near;
    }
    return direct;
  }
  function down(e,row){
    if(gesture||modal.open||e.button!==0||winTime||!scale)return;
    const rail=row!==undefined;
    if(solved()&&rail)return;
    const i=rail?row:solved()?-1:pieceAt(e);
    e.preventDefault();
    const el=e.currentTarget;
    document.body.classList.add('pointer-input');
    el.focus({preventScroll:true});
    el.setPointerCapture(e.pointerId);
    transition=null;angleMove=null;
    if(i>=0)select(i);
    const rect=rail?el.querySelector('.groove').getBoundingClientRect():null;
    const enabled=rail&&(e.clientX>=rect.left-16&&e.clientX<=rect.right+16)&&e.clientY>=rect.top-6;
    gesture={id:e.pointerId,el,rail,enabled,rect,x:e.clientX,y:e.clientY,i,origin:+state[i],position:+state[i],yaw,pitch,
      vector:i>=0?axisVector(i):null,delta:0,travel:0,detent:+state[i]};
    refresh();
  }
  function drag(e){
    const g=gesture;if(!g||g.id!==e.pointerId)return;
    const dx=e.clientX-g.x,dy=e.clientY-g.y;
    g.travel=Math.max(g.travel,Math.hypot(dx,dy));
    if(g.travel<(g.rail?4:3))return;
    if(g.i<0){
      yaw=g.yaw-dx*.011;
      pitch=clamp(g.pitch+dy*.008,.038,1.255);
    }else{
      const v=g.vector,delta=g.rail?2*dx/g.rect.width:(dx*v.x+dy*v.y)/v.unit;
      const raw=g.rail&&g.enabled?2*(e.clientX-g.rect.left)/g.rect.width:g.origin+delta;
      g.delta=raw-g.origin;
      const lo=slide(level,state,g.i,0).pos,hi=slide(level,state,g.i,2).pos;
      g.position=clamp(raw,lo,hi);
      const notch=Math.round(g.position);
      if(g.detent!==notch){tap();g.detent=notch}
    }
    refresh();
  }
  function up(e){
    const g=gesture;if(!g||g.id!==e.pointerId)return;
    drag(e);gesture=null;
    if(g.el.hasPointerCapture(g.id))g.el.releasePointerCapture(g.id);
    if(g.i>=0){
      let aim=g.origin;
      if(g.rail&&g.enabled&&g.travel<4)aim=Math.round(2*(e.clientX-g.rect.left)/g.rect.width);
      else if(g.travel>=3&&Math.abs(g.delta)>.32){
        aim=g.origin+Math.sign(g.delta)*Math.max(1,Math.round(Math.abs(g.delta)));
      }
      move(g.i,aim,g.position);
    }
    refresh();
  }
  function cancelInput(){
    if(!gesture)return;
    const g=gesture;gesture=null;
    if(g.el.hasPointerCapture(g.id))g.el.releasePointerCapture(g.id);
    if(level)sync();
    refresh();
  }
  toy.addEventListener('pointerdown',e=>down(e));
  $('direction').addEventListener('pointerdown',e=>{
    if(gesture||winTime||modal.open||e.button!==0)return;
    e.preventDefault();
    const {i,to}=e.currentTarget.dataset;
    move(+i,+to);
  });
  window.addEventListener('pointermove',drag);
  window.addEventListener('pointerup',up);
  window.addEventListener('pointercancel',cancelInput);
  window.addEventListener('lostpointercapture',e=>{if(gesture?.id===e.pointerId)cancelInput()});

  // Book, assembly challenge and the toy shelf.
  const samples=new Map();
  function picture(l){
    if(samples.has(l.index))return samples.get(l.index);
    const v=new Carver.View();
    v.setCamera(.41,.24,l.kind===0?.43:-.56);
    const image=v.paint(create(l),[15.8,15.8],16,[...l.goal].map(v=>v-1));
    const src=image.toDataURL();
    samples.set(l.index,src);
    return src;
  }
  const iconButton=(action,title,klass='')=>'<button class="'+klass+'" data-do="'+action+'">'+title+'</button>';
  const portrait=l=>'<img class="portrait" alt="'+tr('a'+l.kind)+'" src="'+picture(l)+'">';
  function show(name){
    cancelInput();menu=name;
    let heading=tr('help'),body='';
    if(name==='help'){
      const guide=['orbit','star','peel','home'];
      body=['guide1','guide2','guide3','keys'].map((k,j)=>'<p>'+svg(guide[j])+tr(k)+'</p>').join('');
    }else if(name==='book'){
      heading=tr('book');
      body='<div class="tabs">'+[0,1].map((n)=>iconButton('tab'+n,tr(n?'reverse':'open'),n===bookMode?'on':'')).join('')+'</div>';
      for(let k=0;k<4;k++){
        const indices=[k,k+4,k+8,k+12,k+16];
        const latest=indices.filter(j=>bests[j]||bests[j+20]).at(-1);
        body+='<div class="collection"><button class="sample" aria-label="'+tr('a'+k)+'" '+(latest===undefined?'disabled':'data-do="sample'+latest+'"')+'><img alt="" src="'+picture(levels[latest??k])+'"></button>';
        for(const index of indices){
          const best=bests[index+bookMode*20];
          const here=index===level.index&&bookMode===mode;
          const draft=drafts[index+bookMode*20];
          const title=tr('level',{n:index+1})+(best?' · '+tr('best',{n:best}):'')+(draft?' · '+tr('inProgress'):'');
          const star=best&&best===routes(levels[index],levels[index].goal).get(levels[index].start).distance;
          body+='<button '+(draft?'data-resume ':'')+'class="level'+(best?' passed':'')+(here?' here':'')+'" title="'+title+'" aria-label="'+title+'" data-do="level'+index+'">'+String(index+1).padStart(2,'0')+(best?svg(star?'star':'tick'):'')+'</button>';
        }
        body+='</div>';
      }
      body+='<p class="fine">'+tr('filled',{n:bests.slice(bookMode*20,bookMode*20+20).filter(Boolean).length})+' · '+tr('preview')+'</p>';
    }else if(name==='win'){
      heading=mode?tr('locked'):tr('wake',{name:animal()});
      body=portrait(level);
      const par=route.get(start).distance;
      if(steps===par)body+='<div class="stamp">'+svg('star')+tr('perfect')+'</div>';
      body+='<div class="summary"><span>'+tr('moves',{n:steps})+'</span><span>'+svg('star')+tr('par',{n:par})+'</span><span>'+tr('best',{n:bests[bestIndex()]})+'</span></div>';
      body+='<div class="finishBtns">'+iconButton('replay',tr('again'))+iconButton('flip',tr(mode?'open':'reverse'))+iconButton('next',tr(level.index===19?'book':'next'),'primary')+'</div>';
    }else if(name==='sample'){
      const l=levels[previewID];
      heading=tr('a'+l.kind);
      body='<canvas class="portrait" id="preview" width="360" height="360"></canvas><div class="finishBtns">'+iconButton('sample'+l.index,tr('again'))+iconButton('book',tr('book'),'primary')+'</div>';
    }
    if(noSave||window.BooplandFeed)body+='<p class="fine">'+(window.BooplandFeed?.saveNote||tr('session'))+'</p>';
    $('heading').textContent=heading;$('body').innerHTML=body;
    if(!modal.open)modal.showModal();
    modal.querySelector('.reading').scrollTop=0;
    if(name==='sample')playSample();
  }
  function playSample(){
    const canvas=$('preview'),g=canvas.getContext('2d'),l=levels[previewID],model=create(l),v=new Carver.View();
    const offset=[...l.goal].map(n=>n-1),born=now();
    function paint(){
      if(!canvas.isConnected||document.hidden||!modal.open)return;
      let t=reduced.matches?1:clamp((now()-born)/1320,0,1);
      v.setCamera(.395+(l.kind===3?1.76:.22)*Math.sin(t*Math.PI),.25,l.kind?-.66:.65);
      const img=v.paint(model,[16.7,16.7],t===1?23:18,offset,{fast:t<1,pose:pose(l.kind,t),hop:.61*Math.abs(Math.sin(2*Math.PI*t))});
      g.clearRect(0,0,360,360);g.drawImage(img,0,0,360,360);
      if(t<1)requestAnimationFrame(paint);
    }
    paint();
  }
  function dismiss(){
    menu='';modal.close();
  }
  function next(){
    dismiss();
    if(level.index===levels.length-1){bookMode=mode;show('book')}
    else enter(level.index+1,mode,drafts[bestIndex()+1]);
  }
  modal.addEventListener('cancel',()=>{menu=''});
  modal.addEventListener('click',e=>{
    if(e.target===modal){
      const b=modal.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss();
    }
    const action=e.target.closest('[data-do]')?.dataset.do;
    if(!action)return;
    tap();
    if(action.startsWith('level')){
      const n=+action.slice(5);dismiss();
      if(n!==level.index||mode!==bookMode||solved())enter(n,bookMode,drafts[n+bookMode*20]);
    }else if(action.startsWith('tab')){bookMode=+action.slice(3);show('book')}
    else if(action.startsWith('sample')){previewID=+action.slice(6);show('sample')}
    else if(action==='book')show('book');
    else if(action==='next')next();
    else if(action==='flip'||action==='replay'){dismiss();enter(level.index,action==='flip'?1-mode:mode,action==='flip'?drafts[level.index+(1-mode)*20]:null)}
  });
  $('close').onclick=dismiss;
  $('book').onclick=$('chapter').onclick=()=>{if(!winTime){bookMode=mode;tap();show('book')}};
  $('help').onclick=()=>{if(!winTime)show('help')};
  $('hint').onclick=askHint;
  $('undo').onclick=undo;
  $('restart').onclick=()=>{tap();enter(level.index,mode)};
  $('recenter').onclick=()=>{cancelInput();face(level.kind===1?.41:.51,level.kind===0?.277:.268);tap()};
  $('cut').onclick=()=>{
    if(winTime)return;
    cancelInput();cut=!cut;tap();
    if(cut){
      if(blocked){
        clearTimeout(blockTimer);
        blockTimer=setTimeout(()=>{blocked=null;sync();refresh()},3800);
      }
      face(yaw+.17,Math.max(.445,pitch));
    }else face(yaw,.278);
    sync();refresh();
  };
  $('sound').onclick=()=>{mute=!mute;sync();tap();save('mute')};
  window.addEventListener('keydown',e=>{
    document.body.classList.remove('pointer-input');
    if(e.ctrlKey||e.altKey||e.metaKey||modal.open||gesture||winTime)return;
    const k=e.key.toLowerCase();
    if(k==='a'||k==='d'||k==='w'||k==='s'){
      angleMove=null;
      if(k==='a'||k==='d')yaw+=k==='d'?.23:-.23;
      else pitch=clamp(pitch+(k==='w'?.14:-.14),.04,1.255);
      refresh();
    }else if(k==='x'&&!e.repeat)$('cut').click();
    else if(k==='z'&&!e.repeat)undo();
    else if(k==='h'&&!e.repeat)askHint();
    else if(solved())return;
    else if(/^[1-6]$/.test(k)&&level.rails[+k-1]!==undefined){
      const i=level.rails[+k-1];
      select(i);$('rail'+i).focus();
    }else if(['arrowleft','arrowright','arrowdown','arrowup','home','end'].includes(k)){
      const i=selection;
      move(i,k==='home'?0:k==='end'?2:+state[i]+(['arrowleft','arrowdown'].includes(k)?-1:1));
    }else return;
    e.preventDefault();
  });
  function suspend(){
    cancelInput();save();
    cancelAnimationFrame(frame);frame=0;
    if(audio.ctx?.state==='running')audio.ctx.suspend().catch(()=>{});
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else{refresh();if(menu==='sample')playSample()}});
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',refresh);
  window.addEventListener('blur',cancelInput);
  window.addEventListener('boopland:languagechange',()=>{sync();if(menu)show(menu)});
  new ResizeObserver(refresh).observe(toy);
  window.addEventListener('resize',cancelInput);
  const texture=document.createElement('canvas');
  texture.width=texture.height=172;
  const pen=texture.getContext('2d');
  for(let j=0;j<11200;j++){
    pen.fillStyle=j%4?'#713b1008':'#ffffff40';
    pen.fillRect(Math.random()*172,Math.random()*172,Math.random()*1.4+.22,1);
  }
  document.documentElement.style.setProperty('--texture','url('+texture.toDataURL()+')');
  load();
})();
