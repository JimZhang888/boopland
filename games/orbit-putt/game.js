(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const t=(key,v)=>BooplandI18n.t('orbit.'+key,v);
  const {sin,cos,max,min,hypot,PI}=Math;
  const {plans,planet,shoot,pose,add,mul,dot,cross,unit,rotate,transfer,tangent,distance,clamp,DT,BALL,TAU}=Orbit;
  const {paint,ball,paper,shade,decorate,star}=OrbitArt;
  const canvas=$('field'),ctx=canvas.getContext('2d');
  const cache=document.createElement('canvas'),surface=cache.getContext('2d');
  document.body.style.setProperty('--grain','url('+paper(document.createElement('canvas')).toDataURL()+')');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const icon=name=>'<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
  const score=(idx,n)=>n?clamp(3+plans[idx][0]-n,1,3):0;
  function stars(n){
    return [1,2,3].map(i=>'<svg aria-hidden="true" class="'+(i>n?'off':'')+'"><use href="#i-star"/></svg>').join('');
  }
  // Commit only completed strokes. A reload in mid-shot resumes on safe ground.
  const key='boopland-orbit-putt-v1';
  let available=true;
  function read(){
    try{return JSON.parse((window.BooplandFeed?.storage??window.BooplandStorage??localStorage).getItem(key))||{}}
    catch{ return {} }
  }
  const saved=read();
  const valid=n=>Number.isSafeInteger(n)&&n>0&&n<=999999;
  const best=plans.map((_,i)=>valid(saved.best?.[i])?saved.best[i]:0);
  let muted=!!saved.muted;
  function save() {
    try {
      const disk=read().best;
      best.forEach((n,i)=>{if(valid(disk?.[i])&&(!n||disk[i]<n))best[i]=disk[i]});
      const state=mode==='won'?{index:(index+1)%plans.length}:mode==='ready'?{index,side,p,basis,strokes,curve,undo:history.slice(-30)}:lastSave;
      lastSave=state;
      (window.BooplandFeed?.storage??window.BooplandStorage??localStorage).setItem(key,JSON.stringify({...state,best,muted}));
      available=true;
    }catch{available=false}
  }
  const sum=()=>best.reduce((total,n,i)=>total+score(i,n),0);
  const two=i=>String(i+1).padStart(2,'0');
  // Contact sounds only, started by a gesture.
  let audio;
  function unlock(){
    if(muted)return;
    try{
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  function sound(hz,end,duration,vol=.07,type='sine'){
    if(!audio||muted||document.hidden)return;
    const s=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();
    o.type=type;o.frequency.setValueAtTime(hz,s);o.frequency.exponentialRampToValueAtTime(end,s+duration);
    g.gain.setValueAtTime(vol,s);g.gain.exponentialRampToValueAtTime(.0001,s+duration);
    o.connect(g);g.connect(audio.destination);o.start(s);o.stop(s+duration+.01);
  }
  function noise(v,d){
    if(!audio||muted||document.hidden)return;
    const n=Math.round(audio.sampleRate*d),buf=audio.createBuffer(1,n,audio.sampleRate);
    const a=buf.getChannelData(0);
    for(let j=0;j<n;j++)a[j]=(Math.random()*2-1)*v*(1-j/n)**3;
    const src=audio.createBufferSource();src.buffer=buf;src.connect(audio.destination);src.start();
  }
  let index,worlds,w,p,side,strokes,history,rotation,basis,target,mode,lastSave,drag,aim,shot,panel;
  let curve=0;
  let W,H,R,cx,cy,dpr,dirty=true,needed=true,origin,marker,goalMarker;
  let last=0,elapsed=0,pulse=0,message='',until=0;
  function setSide(s) {
    side=s;w=worlds[side];basis=teeView(w);target=null;dirty=true;
  }
  function teeView(field) {
    const b=pose(field.d>.8?max(.65,field.tilt):field.tilt);
    const shift=clamp((field.d-.96)*.46,0,.135);
    return b.map(axis=>rotate(axis,[0,1,0],-shift));
  }
  const validSpot=obj=>obj&&(obj.side===0||obj.side===1&&worlds[1])&&
    Array.isArray(obj.p)&&obj.p.length===3&&obj.p.every(Number.isFinite)&&
    Math.abs(dot(obj.p,obj.p)-1)<.0001&&worlds[obj.side].material(obj.p)!=='water';
  function restoreView(view) {
    if(Array.isArray(view)&&view.length===3&&view.every(v=>Array.isArray(v)&&v.length===3&&
      v.every(Number.isFinite)&&Math.abs(dot(v,v)-1)<.0001)&&
      dot(cross(view[0],view[1]),view[2])>.99999&&dot(view[2],p)>.24) {
      basis=view;target=null;dirty=needed=true;
    }else refocus(false);
  }
  function start(i,resume) {
    cancel();index=i;worlds=plans[index].slice(2).map((_,s)=>decorate(planet(index,s),index,s));
    const keep=resume&&valid(saved.strokes)&&validSpot(saved);
    history=keep&&Array.isArray(saved.undo)?saved.undo.filter(validSpot).slice(-30):[];
    strokes=keep?saved.strokes:0;
    curve=resume&&[-1,1].includes(saved.curve)?saved.curve:0;
    setSide(keep?saved.side:0);
    p=keep?saved.p:w.start;rotation=pose(0);
    mode='ready';shot=null;elapsed=0;pulse=0;panel=null;message='';
    if(keep)restoreView(saved.basis);
    closePanel();save();update();resize();
    if(index>0&&!strokes)note(tip(),3.4);
  }
  function resize(){
    const rect=canvas.getBoundingClientRect();
    W=rect.width;H=rect.height;dpr=clamp(window.devicePixelRatio||1,1,2.5);
    if(!W||!H)return;
    if(drag)cancel();
    canvas.width=cache.width=Math.round(W*dpr);canvas.height=cache.height=Math.round(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);surface.setTransform(dpr,0,0,dpr,0,0);
    R=min(W/2.65,H/2.68);cx=W*.5;cy=H*.5;
    document.body.style.setProperty('--head',document.querySelector('header').getBoundingClientRect().bottom+'px');
    dirty=needed=true;draw();wake();
  }
  function orient(z) {
    const old=basis[2];
    let x=transfer(basis[0],old,z);
    if(dot(z,old)<-.999999)x=mul(basis[0],-1);
    x=unit(Orbit.project(x,z));basis=[x,cross(z,x),z];dirty=needed=true;
  }
  function refocus(animate=true,center=false) {
    const d=distance(p,w.end);
    const to=center?p:Orbit.arc(p,tangent(p,w.end),min(.64,d*.46));
    target=to;
    if(!animate||reduce.matches){orient(to);target=null}
    message='';needed=true;wake();
  }
  function moveView(dt){
    if(!target)return;
    const a=distance(basis[2],target);
    if(a<=.003){orient(target);target=null;guide();return}
    const dir=a>PI-.0001?basis[0]:tangent(basis[2],target);
    orient(Orbit.arc(basis[2],dir,a*(1-Math.exp(-14*dt))));
  }
  function project(q,up=0,b=basis,o=w){
    const h=1+up+o.height(q);
    return [dot(b[0],q)*h,-dot(b[1],q)*h,dot(b[2],q)];
  }
  function screen(q,up=0) {
    const [x,y,z]=project(q,up);
    return [cx+x*R,cy+y*R,z];
  }
  function update() {
    $('strokes').textContent=strokes;$('number').textContent=two(index);$('name').textContent=t('name'+index);
    $('goal').textContent=t('goal',{n:plans[index][0]});
    $('par').firstElementChild.innerHTML=stars(3);
    $('choose').ariaLabel=t('choose')+' · '+two(index)+' · '+t('name'+index);
    $('sound').ariaLabel=$('sound').title=t(muted?'on':'off');
    $('sound').ariaPressed=String(!muted);
    $('sound').querySelector('use').setAttribute('href',muted?'#i-mute':'#i-sound');
    $('focus').disabled=$('curve').disabled=mode!=='ready';
    $('curve').dataset.spin=curve;
    $('curve').textContent=['↱','↑','↰'][1+curve]+' '+t('curve');
    $('curve').title=$('curve').ariaLabel=t(['right','straight','left'][1+curve])+' · '+t('spinHelp');
    $('undo').disabled=history.length===0||mode==='won';
    guide();if(panel)fillPanel();
  }
  function note(key,seconds=2.25) {
    message=key;until=pulse+seconds;guide();wake();
  }
  function tip(){
    if(!side)return plans[index][1];
    return ['ice','water','water'][index-9];
  }
  function guide() {
    const aiming=drag?.kind==='aim';
    let msg=message;
    if(mode==='ready'&&!target&&dot(p,basis[2])<.24)msg='hidden';
    if(mode==='rolling'&&!message)msg='rolling';
    if(mode==='flight')msg='flight';
    $('power').hidden=!aiming;
    $('advice').hidden=aiming||!!msg;
    $('note').hidden=aiming||!msg;
    if(aiming) {
      const pc=Math.round((aim?.power||0)*100);
      const pred=aim?.why;
      $('powerText').textContent=t(!pc?'cancel':pred==='win'||pred==='launch'?'sink':'power');
      $('power').querySelector('b').textContent=pc+'%';
      const bar=$('meter').firstElementChild;
      bar.style.width=pc+'%';bar.style.backgroundColor=pred==='water'?'#6bafc5':pred==='win'||pred==='launch'?'#eeb044':pc>90?'#de8e55':'#82ae64';
    }else if(msg)$('note').textContent=t(msg);
  }
  const minis=[];
  function miniature(i) {
    if(minis[i])return minis[i];
    const view=document.createElement('canvas'),brush=view.getContext('2d');
    view.width=view.height=128;view.setAttribute('aria-hidden','true');
    const course=decorate(planet(i),i,0);
    brush.translate(64,64);brush.scale(48,48);paint(brush,course,teeView(course));
    return minis[i]=view;
  }
  function fillPanel(){
    for(const id of ['map','rules','win'])$(id).hidden=panel!==id;
    $('heading').textContent=t(panel==='win'?(sum()===36?'perfect':strokes===1?'ace':'done'):panel==='map'?'choose':'help');
    $('close').hidden=panel==='win';
    if(panel==='rules') {
      $('rules').replaceChildren();
      for(const [item,sym] of [['shot','drag'],['view','spin'],['spinHelp','drag'],['star','flag'],[tip(),'help']]) {
        const el=document.createElement('p');el.innerHTML=icon(sym);el.append(t(item));$('rules').append(el);
      }
    }else if(panel==='map') {
      $('courses').replaceChildren();
      plans.forEach((_,i)=>{
        const btn=document.createElement('button');
        if(index===i)btn.setAttribute('aria-current','true');
        const num=score(i,best[i]),label=two(i)+' · '+t('name'+i)+(best[i]?' · '+t('best',{n:best[i]}):'');
        btn.title=btn.ariaLabel=label;
        btn.innerHTML='<span>'+two(i)+'</span><span class="stars">'+stars(num)+'</span>';
        btn.prepend(miniature(i));
        btn.onclick=()=>{if(index===i&&mode!=='won')closePanel();else start(i)};
        $('courses').append(btn);
      });
      $('sum').textContent=t('total',{n:sum()})+(available&&!window.BooplandFeed?'':' · '+(window.BooplandFeed?.saveNote??t('lost')));
    }else {
      $('win').firstElementChild.innerHTML=stars(score(index,strokes));
      $('result').textContent=t('result',{n:two(index),s:strokes});
      $('record').textContent=t('best',{n:best[index]})+' · '+t('total',{n:sum()});
      $('next').textContent=t(index===plans.length-1?'choose':'next');
    }
  }
  function openPanel(name) {
    cancel();panel=name;
    $('veil').hidden=false;document.querySelector('main').inert=true;fillPanel();
    $('dialog').scrollTop=0;(name==='win'?$('next'):$('close')).focus({preventScroll:true});
  }
  function closePanel(){
    if(mode==='won'){openPanel('win');return}
    panel=null;$('veil').hidden=true;document.querySelector('main').inert=false;last=0;needed=true;wake();
  }
  function circle(x,y,r,fill,stroke,width=1){
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
  }
  function path(points,ink,width){
    ctx.beginPath();for(const q of points)ctx.lineTo(...q);
    ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.stroke();
  }
  function sphere(o,b,x,y,r) {
    ctx.save();ctx.translate(x,y);ctx.scale(r,r);paint(ctx,o,b);ctx.restore();
  }
  function backdrop(){
    if(dirty){
      surface.clearRect(0,0,W,H);
      shade(surface,cx,cy+1.115*R,.74*R);
      surface.save();surface.translate(cx,cy);surface.scale(R,R);paint(surface,w,basis);surface.restore();
      dirty=false;
    }
    ctx.drawImage(cache,0,0,W,H);
  }
  function rim(q,isGoal) {
    const [x,y]=project(q);
    const r=clamp(R*.087,13,20),a=atan(y,x);
    const X=cx+cos(a)*(R+r*.81),Y=cy+sin(a)*(R+r*.81);
    ctx.save();ctx.translate(X,Y);
    ctx.rotate(a);
    path([[r*.94,-r*.31],[r*1.24,0],[r*.94,r*.31]],'#6f714c',2);
    ctx.rotate(-a);circle(0,0,r,'#fffbee','#8d895f',1.35);
    if(!isGoal)ball(ctx,0,0,r*.67,rotation);
    else if(w.launch)star(ctx,0,0,r*.8,'#f8b542','#895e2c',1);
    else{
      path([[-.31*r,.6*r],[-.36*r,-.64*r]],'#5c4b3d',1.9);
      ctx.beginPath();ctx.moveTo(-r*.32,-r*.61);ctx.lineTo(r*.66,-r*.38);ctx.lineTo(-r*.32,r*.09);
      ctx.fillStyle='#d65732';ctx.fill();
    }
    ctx.restore();return [X,Y];
  }
  function atan(y,x){return x*x+y*y<.00001?-.7:Math.atan2(y,x)}
  function dots() {
    let d=.13,prev=null;
    const r=max(2.05,R*.0144);
    for(const pt of aim.path) {
      if(pt.s<d&&!pt.warp)continue;
      if(pt.warp)prev=null;
      const [x,y,z]=screen(pt.p,.018);
      if(z>.055&&(!prev||hypot(prev[0]-x,prev[1]-y)>r*2.7)) {
        circle(x,y,r,curve?'#ffd474':'#fffee7',curve?'#844118':'#49613e',max(1,R*.0055));prev=[x,y];
      }
      d=pt.s+.076;
    }
    const dest=aim.final,[X,Y,z]=screen(dest,.018);
    if(aim.why==='win'||aim.why==='launch'){
      const [u,v,h]=screen(w.end);
      if(h>.1){
        circle(u,v,R*.163,null,'#fffbe0',max(2,R*.018));
        circle(u,v,R*.166,null,'#e1982c',max(1.5,R*.009));
        star(ctx,u-.155*R,v-.117*R,max(7,R*.063),'#ffd354','#886133',1.4);
      }
    }else if(z>.05){
      const radius=max(5,R*.059);
      circle(X,Y,radius,'#fffefa89','#46654a',max(1.5,R*.008));
      if(aim.why==='water'){
        path([[X-radius*.55,Y-radius*.55],[X+radius*.55,Y+radius*.55]],'#c14829',2);
        path([[X+radius*.55,Y-radius*.55],[X-radius*.55,Y+radius*.55]],'#c14829',2);
      }
    }
  }
  function drawPull(x,y,r) {
    const aiming=drag?.kind==='aim';
    if(aiming&&aim){
      const a=Math.atan2(drag.dy,drag.dx),l=aim.power*drag.full;
      const end=[x+l*cos(a),y+l*sin(a)];
      path([[x,y],end],'#635935b0',6);
      path([[x,y],end],'#ffd17c',3);
      circle(...end,max(r*.39,5),'#e29248','#fffbdf',1.8);
      dots();
    }
    if(!aiming&&!strokes&&!index&&!drag&&!target) {
      const [u,v,z]=screen(w.end);
      if(z>.2) {
        const a=Math.atan2(y-v,x-u),jump=reduce.matches?0:sin(pulse*3.6)*r*.21;
        ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.translate(jump,0);
        const L=r*3.45;
        const points=[[L-.73*r,-.6*r],[L,0],[L-.73*r,.6*r]];
        for(const [color,size] of [['#596240',r*.40],['#fff9df',r*.22]]) {
          path([[1.89*r,0],[L,0]],color,max(2,size));path(points,color,max(2,size));
        }
        ctx.restore();
      }
    }
    const k=reduce.matches||aiming?0:sin(pulse*3.6)*.087;
    circle(x,y,r*(1.42+k),'#fffce625','#fffceaef',max(1.4,r*.115));
  }
  function fly(){
    const z=clamp(elapsed/1.65,0,1),v=W<H*.95;
    const ease=x=>.5-.5*cos(PI*clamp(x,0,1));
    const out=ease(z/.28),inside=ease((z-.72)/.28),t=ease((z-.22)/.56);
    const small=min((v?H:W)/5.8,(v?W:H)/3);
    const off=small*1.45;
    const x1=cx-(v?0:1)*off*(out+inside*3),y1=cy+(v?1:0)*off*(out+inside*3);
    const x2=cx+(v?0:1)*off*(1-inside+(1-out)*3),y2=cy-(v?1:0)*off*(1-inside+(1-out)*3);
    const r1=R+(small-R)*out,r2=small+(R-small)*inside;
    const w2=worlds[1],b2=teeView(w2);
    if(inside<1)sphere(w,basis,x1,y1,r1);
    if(out>0)sphere(w2,b2,x2,y2,r2);
    const [ax,ay]=project(p,.05),[bx,by]=project(w2.start,.05,b2,w2);
    const pt=u=>[(x1+r1*ax)*(1-u)+(x2+r2*bx)*u+(v?1:0)*sin(u*PI)*small*1.35,
      (y1+r1*ay)*(1-u)+(y2+r2*by)*u-(v?0:1)*sin(u*PI)*small*1.4];
    for(let j=1;j<=10;j++)if(t>j*.028&&t<1)circle(...pt(t-j*.028),max(2,small*.049), '#fff2b3','#d9903b',1);
    ball(ctx,...pt(t),max(8,BALL*((1-t)*r1+t*r2))+sin(t*PI)*7,spin());
  }
  // Orient the ball's dimple pattern from local axes into the camera frame.
  function spin(){return basis.map(row=>rotation.map(axis=>dot(row,axis)))}
  function impact(){
    const hit=shot.hit;
    if(!hit)return;
    const u=(shot.cursor-hit.index)/36;
    if(u>1)return;
    const [x,y,z]=screen(hit.p,.023);
    if(z<=0)return;
    ctx.save();ctx.globalAlpha=1-u;
    const ink=hit.event==='warp'?'#fbddff':hit.event==='bounce'?'#fff7c8':'#fdfae5';
    if(hit.event==='warp')circle(x,y,R*(.07+.21*u),null,ink,max(2,R*.016));
    else for(let n=0;n<7;n++){
      const a=TAU*n/7,d=R*(.085+.11*u),l=d+.05*R;
      path([[x+d*cos(a),y+d*sin(a)],[x+l*cos(a),y+l*sin(a)]],ink,max(1.6,R*.012));
    }
    ctx.restore();
  }
  function draw() {
    needed=false;
    ctx.clearRect(0,0,W,H);ctx.lineCap=ctx.lineJoin='round';
    if(mode==='flight'){fly();return}
    backdrop();
    origin=screen(p,.047);marker=goalMarker=null;
    if(dot(w.end,basis[2])<.12)goalMarker=rim(w.end,true);
    if(origin[2]<.24&&mode==='ready'){marker=rim(p,false);return}
    let [x,y]=origin;
    let r=max(R*BALL*1.09,9.5);
    if(mode==='ready')drawPull(x,y,r);
    if(mode==='rolling') {
      impact();let last=null;
      for(let j=shot.cursor;j>=max(0,shot.cursor-18);j-=2) {
        const node=shot.path[j],[a,b,z]=screen(node.p,.016);
        if(last&&z>0&&hypot(last[0]-a,last[1]-b)<R*.14)path([last,[a,b]],'#fffad5bc',r*.29*(1-(shot.cursor-j)/20));
        last=z>0?[a,b]:null;
      }
    }
    if(mode==='sinking'||mode==='won') {
      const t=clamp(elapsed/.34,0,1),[a,b]=screen(w.end);
      x+=(a-x)*t;y+=(b-y)*t;r*=1-t*t;
      for(let j=0;j<9;j++){
        const u=TAU*j/9,dist=R*(.12+.27*t);
        star(ctx,a+cos(u)*dist,b+sin(u)*dist,R*(.018+.025*sin(t*PI)),'#ffce62','#906234',.8);
      }
    }
    if(mode==='splash'){
      const u=clamp(elapsed/.55,0,1);
      circle(x,y,(.08+u*.26)*R,null,'rgba(255,255,238,'+(1-u)+')',3);
      for(let j=-3;j<4;j++)circle(x+j*u*R*.09,y-sin(PI*u)*R*(.22-Math.abs(j)*.037),r*.21,'#d8fff9','#5b9dab',1);
      r*=max(0,1-u*3.4);
    }
    if(r>.1) {
      circle(x+r*.17,y+r*.34,r*1.02,'#40331b48');ball(ctx,x,y,r,spin());
    }
  }
  function putt(result) {
    history.push({p,side,basis,curve});if(history.length>99)history.shift();
    strokes++;mode='rolling';elapsed=0;shot={...result,cursor:0};
    message='';
    sound(920,185,.095,.135,'triangle');noise(.13,.047);update();
  }
  function finish(view) {
    mode='ready';shot=null;elapsed=0;message='';
    if(view)restoreView(view);else refocus();
    save();update();needed=true;wake();
  }
  function advance(dt) {
    elapsed+=dt;
    if(mode==='rolling'){
      const end=min(shot.path.length-1,Math.floor(elapsed/DT));
      while(shot.cursor<end) {
        const prev=shot.path[shot.cursor],next=shot.path[++shot.cursor];
        const axis=cross(p,next.warp||next.p);
        if(dot(axis,axis)>1e-15)rotation=rotation.map(a=>rotate(a,unit(axis),(next.s-prev.s)/BALL));
        p=next.p;
        if(!reduce.matches&&next.event)shot.hit={event:next.event,index:shot.cursor,p};
        switch(next.event) {
          case 'fast':note('tooFast');sound(375,245,.14);break;
          case 'warp':sound(270,1010,.34);break;
          case 'bounce':sound(167,607,.17,.14);break;
          case 'hit':sound(290,71,.17,.14,'triangle');break;
        }
      }
      // Keep the moving ball inside the front cap, including on portal exits.
      const away=distance(p,basis[2]);
      if(away>.76)orient(Orbit.arc(p,tangent(p,basis[2]),.76));
      if(shot.cursor===shot.path.length-1){
        elapsed=0;
        if(shot.why==='win'){
          mode='sinking';sound(485,166,.26,.15);noise(.075,.165);
        }else if(shot.why==='water') {
          mode='splash';sound(410,115,.32,.14);noise(.16,.26);
        }else if(shot.why==='launch'){
          mode='flight';sound(102,643,.58,.14,'triangle');guide();
        }else {
          const fast=shot.path.some(pt=>pt.event==='fast');
          finish();note(fast?'tooFast':'stopped',1.7);
        }
      }
    }else if(mode==='sinking'&&elapsed>.51) {
      mode='won';best[index]=min(best[index]||strokes,strokes);save();
      update();openPanel('win');
    }else if(mode==='splash'&&elapsed>.64) {
      const prev=history[history.length-1];p=prev.p;finish(prev.basis);note('missed');
    }else if(mode==='flight'&&elapsed>1.65) {
      setSide(1);p=w.start;finish(basis);note(tip(),3.2);
      sound(260,68,.11);
    }
  }
  let scheduled=false,idleTimer=0,blurred=false;
  function wake(){
    if(blurred||document.hidden||scheduled)return;
    if(idleTimer){clearTimeout(idleTimer);idleTimer=0;}
    scheduled=true;
    requestAnimationFrame(step);
  }
  function step(now) {
    scheduled=false;
    if(blurred)return;
    const dt=last?min(.055,(now-last)/1000):0;last=now;
    if(!panel&&!document.hidden&&W&&H){
      pulse+=dt;
      if(message&&pulse>=until){message='';guide()}
      if(mode!=='ready'&&mode!=='won'){advance(dt);needed=true}
      else if(mode==='ready')elapsed+=dt;
      if(target)moveView(dt);
      if(needed||!reduce.matches&&mode==='ready'&&!drag&&elapsed<6&&now-lastPaint>42) {
        draw();lastPaint=now;
      }
    }
    if(panel||document.hidden||!W||!H)return;
    if(target||(mode!=='ready'&&mode!=='won'))wake();
    else if(message||(!reduce.matches&&mode==='ready'&&!drag&&elapsed<6))idleTimer=setTimeout(wake,40);
    else last=0;
  }
  let lastPaint=0;
  function cancel(){
    if(!drag)return;
    const id=drag.id;drag=aim=null;
    if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
    needed=true;guide();wake();
  }
  function down(e) {
    if(drag||panel||mode!=='ready'||e.button!==0||!e.isPrimary)return;
    unlock();target=null;wake();
    const rect=canvas.getBoundingClientRect();
    const x=e.clientX-rect.left,y=e.clientY-rect.top;
    const near=pt=>pt&&hypot(x-pt[0],y-pt[1])<max(26,R*.142);
    if(near(marker)){refocus(true,true);return}
    if(near(goalMarker)&&!near(origin)){target=w.end;return}
    const kind=!marker&&near(origin)?'aim':'spin';
    // Keep a full-strength pull inside the viewport on narrow phones, even
    // when a tee is near the limb and the phone reserves its edge for Back.
    const margin=min(e.clientX,innerWidth-e.clientX,e.clientY,innerHeight-e.clientY);
    const full=min(clamp(R*.685,70,179),max(55,margin-18));
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,kind,full,basis};
    canvas.setPointerCapture(e.pointerId);
    message='';guide();needed=true;
  }
  function move(e) {
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    drag.dx=dx;drag.dy=dy;
    if(drag.kind==='aim') {
      const len=hypot(dx,dy),power=clamp((len-5)/(drag.full-5),0,1);
      if(power>.039){
        // Lift the pointer displacement into the tangent plane while keeping
        // its projected direction parallel to the on-screen pull vector.
        const v=add(mul(basis[0],-dx),basis[1],dy);
        const dir=unit(add(v,basis[2],-dot(v,p)/max(.20,dot(p,basis[2]))));
        aim={...shoot(w,p,dir,power,curve),power};
      }else aim=null;
    }else{
      const b=drag.basis[1];
      const turn=drag.basis.map(v=>rotate(v,b,-dx/R));
      basis=turn.map(v=>rotate(v,turn[0],-dy/R));dirty=true;
    }
    guide();needed=true;wake();
  }
  function up(e){
    if(e.pointerId!==drag?.id)return;
    move(e);const result=aim;
    cancel();if(result)putt(result);
  }
  canvas.addEventListener('pointerdown',down);
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',up);
  for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{if(e.pointerId===drag?.id)cancel()});
  canvas.oncontextmenu=e=>e.preventDefault();
  $('focus').onclick=()=>{cancel();refocus(true,true)};
  $('curve').onclick=()=>{
    if(mode!=='ready'||drag||panel)return;
    curve=curve===0?1:curve===1?-1:0;
    update();save();note(['right','straight','left'][1+curve],2);
  };
  $('reset').onclick=()=>start(index);
  $('undo').onclick=()=>{
    if(!history.length||mode==='won')return;
    cancel();let prev=history.pop();strokes--;
    curve=[-1,1].includes(prev.curve)?prev.curve:0;
    setSide(prev.side);p=prev.p;rotation=pose(0);
    finish(prev.basis);
  };
  $('sound').onclick=()=>{
    muted=!muted;
    if(!muted){unlock();sound(492,178,.136)}
    else audio?.suspend().catch(()=>{});
    save();update();
  };
  $('help').onclick=()=>openPanel('rules');
  $('choose').onclick=()=>openPanel('map');
  $('close').onclick=closePanel;
  $('veil').onclick=e=>{if(e.target===$('veil'))closePanel()};
  $('again').onclick=()=>start(index);
  $('next').onclick=()=>index===plans.length-1?openPanel('map'):start(index+1);
  window.addEventListener('keydown',e=>{
    if(!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&e.code==='KeyC')$('curve').click();
    if(e.key==='Escape'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){if(panel)closePanel();else cancel()}
  });
  window.addEventListener('boopland:languagechange',update);
  function suspend() {
    cancel();last=0;audio?.suspend().catch(()=>{});
  }
  window.addEventListener('pagehide',suspend);
  function resume(){last=0;needed=true;wake();if(audio&&!muted)unlock()}
  window.addEventListener('blur',()=>{blurred=true;suspend()});
  window.addEventListener('focus',()=>{blurred=false;resume()});
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume());
  const initial=Number.isInteger(saved.index)&&plans[saved.index]?saved.index:0;
  start(window.BooplandFeed?.pick(plans.length)??initial,!window.BooplandFeed);
  window.addEventListener('resize',resize);
  new ResizeObserver(resize).observe($('stage'));
  reduce.addEventListener('change',()=>{needed=true;wake();});
})();
