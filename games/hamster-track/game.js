(() => {
  'use strict';
  // The shared loader owns the retry screen when an external script fails.
  if(!window.BooplandI18n || typeof Track==='undefined' || typeof Trails==='undefined' ||
     typeof Illustrate!=='function'||BooplandI18n.t('hamster-track.title')==='hamster-track.title')return;
  const $=s=>document.querySelector(s), field=$('#field'), ctx=field.getContext('2d'), A=Illustrate(ctx);
  const {X,GOAL,STEP,DT,clamp,rail,ride}=Track, free=Trails.length;
  const t=(k,v)=>BooplandI18n.t('hamster-track.'+k,v), num=n=>String(n+1).padStart(2,'0');
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    merge(next,other,before){
      Trails.forEach((level,i)=>{
        const path=other.best?.[i];
        if(!valid(path)||!path.length)return;
        const route=rail(level,path);
        if((!next.best[i]||route.length<rail(level,next.best[i]).length)&&ride(level,route).reason==='win')next.best[i]=path;
      });
      if(next.id!==free&&other.workshop&&JSON.stringify([next.workshop,next.lastWork])===JSON.stringify([before.workshop||next.workshop,before.lastWork||[]])){
        next.workshop=other.workshop;
        next.lastWork=other.lastWork;
      }
    }
  });
  const storageKey='boopland:hamster-track:1', reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const template=()=>({start:140,end:342,stars:[[201,168],[354,218],[522,283]],ink:Infinity,gaps:[],balls:[]});
  const dialog=$('dialog'), slider=$('#timeline');
  let stored=true, id=0, workshop=template(), best=Array(free).fill(null), lastWork=[];
  let L,R,raw=[],trip,oldTrip,phase='ready',frame=0,hint=0,editor=false,hold=false,notice='',panel='';
  let pen=null,clock=0,lastTime=0,unit,offsetX,offsetY,settled=0;
  function valid(p){
    return Array.isArray(p)&&p.length<=520&&p.every((a,i)=>Array.isArray(a)&&a.length===2&&
      a.every(Number.isFinite)&&a[0]>(i?p[i-1][0]:X)&&a[0]<=GOAL&&a[1]>=60&&a[1]<=464)
  }
  function load(){
    let data;
    try{ data=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(storageKey)) }catch{ return }
    if(!data||typeof data!=='object')return;
    if(Number.isInteger(data.id)&&data.id>=0&&data.id<=free)id=data.id;
    const f=data.workshop;
    if(f&&Number.isFinite(f.start)&&f.start>=110&&f.start<=382&&Number.isFinite(f.end)&&f.end>=125&&f.end<=382&&
       Array.isArray(f.stars)&&f.stars.length===3&&f.stars.every(s=>Array.isArray(s)&&s.length===2&&s.every(Number.isFinite)&&s[0]>=141&&s[0]<=585&&s[1]>=61&&s[1]<=415)){
      workshop={...template(),start:f.start,end:f.end,stars:f.stars};
      if(valid(data.lastWork))lastWork=data.lastWork
    }
    best=Trails.map((level,i)=>{
      const path=data.best?.[i];
      if(!valid(path)||!path.length)return null;
      const route=rail(level,path);
      return ride(level,route).reason==='win'?path:null
    });
    if(valid(data.last))raw=data.last;
  }
  function save(){
    try{
      (window.BooplandFeed?.storage ?? localProgress).setItem(storageKey,JSON.stringify({id,workshop,best,lastWork,last:raw}));stored=true
    }catch{stored=false}
  }
  function reset(keep=false){
    cancel();
    if(keep)oldTrip=trip||null;
    if(!keep){oldTrip=null;hint=0}
    trip=null;raw=[];phase='ready';frame=0;notice='';editor=hold=false;R=rail(L,raw);
    paintUI()
  }
  function enter(n,resume=[]){
    cancel();id=n;L=id===free?workshop:Trails[id];
    reset();
    if(resume.length){
      raw=resume.slice();R=rail(L,raw);trip=ride(L,R);notice='saved'
    }
    save();paintUI()
  }
  function settle(){
    phase='end';settled=clock;
    if(trip.reason==='win'&&id!==free){
      if(!best[id]||R.length<rail(L,best[id]).length)best[id]=raw.slice()
    }
    save();paintUI()
  }
  function run(){
    R=rail(L,raw);trip=ride(L,R);
    phase='run';frame=0;notice='';
    if(id===free)lastWork=raw.slice();
    save();paintUI()
  }
  function replay(){
    if(!trip)return;
    if(phase==='replay')hold=!hold;
    else{phase='replay';frame=0;hold=false;notice=''}
    paintUI()
  }
  function coord(e){
    const rect=field.getBoundingClientRect();
    return [(e.clientX-rect.left-offsetX)/unit,(e.clientY-rect.top-offsetY)/unit]
  }
  function down(e){
    if(dialog.open||pen||!e.isPrimary||e.button!==0||phase==='run'||phase==='replay')return;
    const [x,y]=coord(e);
    if(editor){
      const i=L.stars.reduce((closest,[a,b],j)=>{
        const distance=Math.hypot(x-a,y-b);
        return distance<Math.max(36,19/unit)&&(closest<0||distance<Math.hypot(x-L.stars[closest][0],y-L.stars[closest][1]))?j:closest
      },-1);
      const target=i>=0?i:x<124?3:x>588?4:-1;
      if(target<0)return;
      pen={target,id:e.pointerId,prior:JSON.stringify(L)}
    }else{
      const line=trip&&x>=X+52&&x<R.tip&&R.at(x);
      const grip=line&&Math.abs(line.y-y)<Math.max(24,14/unit);
      if(!grip&&(x<0||x>210||y<L.start-135||y>L.start+115)){notice='origin';paintUI();return}
      pen={id:e.pointerId,prev:{phase,raw,R,trip,frame,oldTrip,notice},x,y};
      if(trip)oldTrip=trip;
      trip=null;phase='draw';frame=0;notice='';
      if(grip){
        pen.grip=Math.round(x);pen.radius=110;
        pen.trial=oldTrip;
      }else{raw=[];R=rail(L,raw)}
      paintUI()
    }
    field.setPointerCapture(e.pointerId);requestPaint()
  }
  function sample(e){
    const [a,b]=coord(e),x=clamp(Math.round(a),X,GOAL),y=clamp(Math.round(b),60,464);
    if(editor){
      if(pen.target===3)L.start=clamp(y,110,382);
      else if(pen.target===4)L.end=clamp(y,125,382);
      else L.stars[pen.target]=[clamp(x,141,585),clamp(y,61,415)];
      return
    }
    if(pen.grip){
      pen.radius=110+Math.min(155,Math.abs(x-pen.grip));
      pen.delta=Math.abs(b-pen.y)*unit>3?Math.round(b-pen.y):0;
      raw=Track.bend(L,pen.prev.raw,pen.grip,pen.delta,pen.radius);
      return
    }
    if(!raw.length && Math.hypot(pen.x-a,pen.y-b)*unit<4)return;
    if(x===GOAL&&raw.at(-1)?.[0]===GOAL&&a>GOAL+16)return;
    while(raw.length&&raw.at(-1)[0]>=x)raw.pop();
    if(x>X)raw.push([x,y])
  }
  function move(e){
    if(pen?.id!==e.pointerId)return;
    const points=e.getCoalescedEvents?.();
    if(points?.length)for(const p of points)sample(p);
    else sample(e);
    R=rail(L,raw);supply();
    if(pen.grip)pen.trial=ride(L,R);
    if(!editor)status()
  }
  function cancel(){
    if(!pen)return;
    if(pen.prev)({phase,raw,R,trip,frame,oldTrip,notice}=pen.prev);
    else{
      Object.assign(L,JSON.parse(pen.prior),{ink:Infinity});R=rail(L,raw)
    }
    const p=pen;pen=null;
    if(field.hasPointerCapture(p.id))field.releasePointerCapture(p.id);
    paintUI()
  }
  // In tracing mode fit the stroke to the guide only after it has actually
  // covered the whole guide within the marked corridor.
  function traced(){
    const r=rail({...L,ink:Infinity},raw);
    const guide=rail(L,L.path);
    return r.tip>=guide.tip-20 && guide.heights.every((y,i)=>Math.abs(y-r.heights[Math.min(i,r.heights.length-1)])<=31)
  }
  function up(e){
    if(pen?.id!==e.pointerId)return;
    sample(e);
    if(pen.grip){
      if(!pen.delta){cancel();return}
      pen=null;run();return
    }
    if(!editor && (!raw.length||raw.at(-1)[0]<X+19)){
      cancel();notice='origin';paintUI();return
    }
    pen=null;
    if(editor){lastWork=[];save();paintUI();return}
    if(hint===3&&traced())raw=L.path.slice();
    run()
  }
  for(const [name,fn] of Object.entries({pointerdown:down,pointermove:move,pointerup:up,pointercancel:cancel,lostpointercapture:cancel})){
    field.addEventListener(name,e=>{
      if(fn!==cancel||e.pointerId===pen?.id)fn(e)
    })
  }
  // Keep a fast stroke from consuming the next tap as a fling cancellation.
  field.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  field.oncontextmenu=e=>e.preventDefault();
  $('#retry').onclick=()=>{reset(true);save()};
  $('#next').onclick=()=>id>=free-1?open('choose'):enter(id+1);
  $('#replay').onclick=replay;
  slider.oninput=()=>{hold=true;frame=+slider.value;paintUI()};
  $('#hint').onclick=()=>{
    if(phase==='run'||phase==='replay'||pen)return;
    if(id===free){reset();editor=true;save()}
    else{
      const n=(hint+1)%4;
      if(phase==='end'||trip)reset(true);
      hint=n;notice=''
    }
    paintUI()
  };
  function button(node,icon,label){
    const s=$(node);
    const content='<svg aria-hidden="true"><use href="#i-'+icon+'"/></svg><span>'+label+'</span>';
    if(s.dataset.content!==content){s.innerHTML=content;s.dataset.content=content}
  }
  function supply(){
    const left=id===free?100:Math.max(0,Math.round(100*(1-R.length/L.ink)));
    const label=id===free?'∞':left+'%';
    $('#supply small').textContent=label;
    $('#supply i').style.width=left+'%';
    $('#supply i').style.background=left<15?'#ce704e':'';
    $('#supply').title=t('ink')+' · '+label;
    $('#supply').setAttribute('aria-label',$('#supply').title)
  }
  function status(){
    let k=notice;
    if(!k){
      if(editor)k='shift';
      else if(phase==='draw')k=R.empty?'empty':pen?.grip?'bend':hint===3?'trace':'release';
      else if(phase==='run')k='ride';
      else if(phase==='replay')k='scrub';
      else if(phase==='end')k=trip.reason==='win'&&id===free-1&&best.every(Boolean)?'all':trip.reason;
      else if(hint)k=hint===1?(L.wind?'wind':L.gaps.length?'gap':L.balls.length?'avoid':'slope'):hint===2?'guide':'trace';
      else k=id===free?'intro':id===0?'intro':id===6?'gap':id===12?'avoid':id===18?'wind':'draw'
    }
    const msg=$('#status');
    msg.className=phase==='end'?(trip.reason==='win'?'won':'fail'):'';
    const value=t(k,{n:num(id),ink:Math.ceil(R.length)});
    if(value!==msg.textContent)msg.textContent=value
  }
  function paintUI(){
    requestPaint();
    const won=phase==='end'&&trip.reason==='win'&&id!==free;
    $('#choose b').textContent=id===free?t('free'):num(id)+' / 24';
    $('#choose').setAttribute('aria-label',t('choose')+' · '+$('#choose b').textContent);
    $('#hint').hidden=editor||won||phase==='replay';
    $('#hint').disabled=phase==='run'||phase==='draw';
    $('#hint').setAttribute('aria-pressed',String(!!hint));
    $('#replay').hidden=editor;
    $('#replay').disabled=!trip||phase==='run';
    $('#next').hidden=!won;
    $('#retry').classList.toggle('primary',!won);
    button('#retry',editor?'edit':'retry',t(editor?'done':'retry'));
    button('#next',id===free-1?'choose':'next',t(id===free-1?'choose':'next'));
    button('#hint',id===free?'edit':'hint',id===free?t('edit'):t('hint')+(hint?' '+hint+'/3':''));
    button('#replay',phase==='replay'&&!hold?'pause':'replay',t(phase==='replay'?(hold?'continue':'pause'):'replay'));
    slider.hidden=phase!=='replay';
    if(!slider.hidden){slider.max=trip.frames.length-1;slider.value=frame}
    supply();status();stars(-1)
  }
  let prevMask=-2;
  function stars(mask){
    if(mask===prevMask&&mask!==-1)return;
    prevMask=mask;
    const c=$('#stars').getContext('2d'),art=Illustrate(c);
    c.clearRect(0,0,220,80);
    let n=0;
    for(let i=0;i<3;i++){
      const picked=mask!==-1&&(mask&(1<<i));
      art.star(36+i*73,37,27,(i-1)*.14,!picked);
      if(picked)n++
    }
    $('#stars').setAttribute('aria-label',t('count',{n}))
  }
  function close(){
    dialog.close();panel='';lastTime=0;requestPaint()
  }
  function open(name){
    cancel();panel=name;showPanel();dialog.showModal();
    if(name==='help')dialog.scrollTop=0
  }
  function showPanel(){
    const host=$('#content');
    host.replaceChildren();$('#heading').textContent=t(panel);$('#storage').hidden=stored;
    function add(tag,text,cls,handler,parent=host){
      const el=document.createElement(tag);el.textContent=text;
      if(cls)el.className=cls;
      if(handler)el.onclick=handler;
      parent.append(el);return el
    }
    if(panel==='choose'){
      add('p',t('total',{n:best.filter(Boolean).length}),'stats');
      const grid=add('div','','levels');
      Trails.forEach((l,i)=>{
        const el=add('button',num(i),'key'+(best[i]?' done':'')+(id===i?' current':''),()=>{
          close();enter(i,best[i]||[])
        },grid);
        el.title=el.ariaLabel=num(i)+(best[i]?' · '+t('ink')+' '+Math.ceil(rail(l,best[i]).length):'')
      });
      add('button',t('free'),'key primary',()=>{close();enter(free,lastWork)})
    }else{
      const art=add('canvas','');
      art.width=840;art.height=290;
      const a=Illustrate(art.getContext('2d'));
      a.transform(8,12,1.95,0,()=>{
        a.line('M22 104 Q125 142 198 80','#558977',6);
        a.line('M22 103 Q125 141 198 79','#a5c1a8',1.7);
        a.pencil(198,80,.69,.57);a.car(99,113,.87,-.04,0,2,'fly');
        a.star(267,40,21,.13);a.transform(326,87,.71,0,()=>a.deck(0,0,true,1))
      });
      if(panel==='help'){
        for(const k of ['how','shape','tips','tools','assist'])add('p',t(k))
      }
      if(id<free&&best[id])add('p',t('record',{ink:Math.ceil(rail(L,best[id]).length)}),'stats');
      add('button',t('continue'),'key primary',close);
      if(panel==='pause')add('button',t('retry'),'key',()=>{close();reset(true);save()})
    }
  }
  $('#close').onclick=close;
  for(const k of ['choose','pause','help'])$('#'+k).onclick=()=>open(k);
  dialog.oncancel=e=>{e.preventDefault();close()};
  document.addEventListener('keydown',e=>{
    if(e.repeat||dialog.open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'){e.preventDefault();open('pause')}
    if(e.key.toLowerCase()==='r')$('#retry').click()
  });
  function suspend(){
    cancel();
    if(!dialog.open&&['run','replay'].includes(phase))open('pause');
    save();lastTime=0
  }
  addEventListener('blur',suspend);
  addEventListener('pagehide',suspend);
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():requestPaint());
  addEventListener('pageshow',requestPaint);
  reduced.addEventListener('change',requestPaint);
  addEventListener('boopland:languagechange',()=>{paintUI();if(dialog.open)showPanel()});
  function size(){
    const rect=field.getBoundingClientRect(),ratio=Math.min(3,devicePixelRatio||1);
    if(!rect.width||!rect.height)return;
    unit=Math.min(rect.width/720,rect.height/500);
    offsetX=(rect.width-720*unit)/2;offsetY=(rect.height-500*unit)/2;
    const w=Math.round(rect.width*ratio),h=Math.round(rect.height*ratio);
    if(field.width===w&&field.height===h&&sized)return;
    sized=true;field.width=w;field.height=h;
    ctx.setTransform(unit*ratio,0,0,unit*ratio,offsetX*ratio,offsetY*ratio);
    ctx.lineCap=ctx.lineJoin='round';
    // Resizing clears the backing store, even behind the pause sheet.
    render()
  }
  function paper(){
    const tile=document.createElement('canvas');
    tile.width=tile.height=164;
    const c=tile.getContext('2d'),im=c.createImageData(164,164);
    let seed=73869;
    for(let i=0;i<im.data.length;i+=4){
      seed=(seed*16807)%2147483647;
      im.data[i]=im.data[i+1]=im.data[i+2]=seed%2?255:76;im.data[i+3]=seed%154
    }
    c.putImageData(im,0,0);
    document.documentElement.style.setProperty('--grain','url('+tile.toDataURL()+')');
    Illustrate($('#supply canvas').getContext('2d')).pencil(9,70,.7,.78)
  }
  function stroke(path,color,width,dash=[]){
    ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(path);ctx.setLineDash([])
  }
  function drawRail(){
    const p=new Path2D();
    for(let i=0;i<R.heights.length;i++){
      p[R.links[i]?'lineTo':'moveTo'](X+i*STEP,R.heights[i])
    }
    ctx.save();ctx.translate(0,4);stroke(p,'#805a3326',10);ctx.restore();
    stroke(p,'#3e7868',9);stroke(p,'#6ca895',5);
    ctx.save();ctx.translate(0,-2);stroke(p,'#cce3c6',1.25,[17,4,10,3]);ctx.restore()
  }
  function guide(){
    const p=new Path2D();
    p.moveTo(X,L.start);for(const [a,b] of L.path)p.lineTo(a,b);
    if(hint===3)stroke(p,'#7ca98930',61);
    stroke(p,'#629481ae',4,[10,11]);
    if(hint>=2)for(const [a,b] of L.path)A.oval(a,b,7,7,'#fffcdf','#618975',2)
  }
  function trace(history,f){
    const path=new Path2D();
    for(let i=0;i<=f;i+=3){
      const pt=history.frames[i];path.lineTo(pt.x,pt.y-29)
    }
    stroke(path,'#aa704594',3,[2,11])
  }
  function effects(idx,extra){
    for(const e of trip.events){
      const age=(idx-e.frame)*DT+extra;
      if(age<0||age>.46||!['star','land','hit','wind'].includes(e.key))continue;
      const [x,y]=e.key==='star'?L.stars[e.n]:[e.x,e.y];
      ctx.save();ctx.globalAlpha=1-age/.46;
      for(let i=0;i<7;i++){
        const r=age*128+6,a=i*2.4;
        const u=x+Math.cos(a)*r,v=y+Math.sin(a)*r*.74+age*age*62;
        if(e.key==='star')A.star(u,v,6,age*6+i);
        else A.oval(u,v-8,5,3,e.key==='hit'?'#dd7b61':'#cea878')
      }
      ctx.restore()
    }
  }
  function render(){
    const t=reduced.matches?2:clock;
    ctx.save();ctx.resetTransform();ctx.clearRect(0,0,field.width,field.height);ctx.restore();
    const idx=Math.floor(frame), state=trip?.frames[idx];
    const mask=state?.mask||0;
    stars(mask);
    for(const [a,b] of L.gaps)A.gap(a,b);
    const ready=phase==='ready'||phase==='draw';
    if(ready&&!editor&&(hint>=2||id===0&&!oldTrip&&!trip))guide();
    if(ready&&oldTrip&&!hint&&!pen?.grip)trace(oldTrip,oldTrip.frames.length-1);
    if(trip&&!ready)trace(trip,idx);
    if(pen?.grip){
      const path=new Path2D();
      const {frames}=pen.trial;
      for(let i=0;i<frames.length;i+=4)path.lineTo(frames[i].x,frames[i].y-29);
      stroke(path,'#347891',3.5,[6,9]);
      const last=frames.at(-1);
      A.oval(last.x,last.y-29,9,9,pen.trial.reason==='win'?'#52966d':'#b86941','#fff9dc',2.5);
    }
    drawRail();
    A.deck(0,L.start,false,t);A.deck(GOAL,L.end,true,t);
    for(const [x,y,r] of L.balls)A.yarn(x,y,r);
    if(L.wind)A.wind(...L.wind,state?.boost);
    L.stars.forEach(([x,y],i)=>{
      if(!(mask&(1<<i))){
        if(editor||phase==='end'){
          ctx.setLineDash([6,7]);A.oval(x,y,35,35,null,'#b98140',2.5);ctx.setLineDash([])
        }
        A.star(x,y,23,.12*Math.sin(t*3+i*2))
      }
    });
    const x=state?.x??55,y=state?.y??L.start;
    if(state?.on||!state)A.shadow(x,y,45,6);
    const extra=phase==='end'?clock-settled:0;
    if(trip&&!ready&&!reduced.matches)effects(idx,extra);
    const won=phase==='end'&&trip.reason==='win';
    const action=phase==='end'?(won?'win':'sad'):state&&!state.on?'fly':'idle';
    const px=phase==='end'?clamp(x,53,671):x;
    A.car(px,Math.min(488,y),.74,(state?.angle||0)*(phase==='end'?.65:1),state?.spin||0,t,action,Math.max(0,(state?.land||0)-extra*6));
    if(won&&!reduced.matches&&extra<1.4){
      for(let i=0;i<29;i++){
        const a=i*2.4,r=(extra+.07)*(100+i*11);
        ctx.save();ctx.globalAlpha=1-extra/1.4;
        A.oval(x+Math.cos(a)*r,y-65-Math.abs(Math.sin(a))*r+extra*extra*145,3,7,['#dd774e','#6da692','#e8b647'][i%3],null,0,a+t*6);ctx.restore()
      }
    }
    if(pen?.grip||trip&&(phase==='end'||phase==='ready')){
      const grips=pen?.grip?[pen.grip]:[X+96, X+248, X+404];
      for(const u of grips){
        const h=R.at(u)?.y;
        if(h==null)continue;
        A.transform(u,h,1,0,()=>{
          A.oval(0,0,15,15,'#fffce4','#407b68',2.2);
          A.line('M0 -10V10 M-5 -5L0 -10L5 -5 M-5 5L0 10L5 5','#407b68',2.7);
        });
      }
      if(pen?.grip)for(const side of [-1,1]){
        const a=clamp(pen.grip+side*pen.radius,X,R.tip-1),b=R.at(a);
        if(b)A.oval(a,b.y,6,6,'#fcdf8d','#734e37',2);
      }
    }
    if(editor){
      for(const [u,v] of [[54,L.start],[659,L.end]])A.transform(u,v+52,1,0,()=>{
        A.oval(0,0,25,25,'#fffcdf','#64856b',2.5);A.line('M0 -15 V15 M-9 -6 L0 -15 L9 -6 M-9 6 L0 15 L9 6','#52735d',3)
      })
    }else if(phase==='draw'){
      const a=pen?.grip?[pen.grip,clamp(pen.y+(pen.delta||0),60,464)]:raw.at(-1)||[X,L.start];
      A.pencil(a[0],a[1],.9,a[0]>580?-.45:.57);
      if(R.empty)A.oval(R.tip,R.heights.at(-1),8,8,'#df8358','#97502f',2)
    }else if(ready||phase==='end'&&!won){
      if(!reduced.matches)A.oval(X,L.start,15+Math.sin(t*4)*3,15+Math.sin(t*4)*3,null,'#528772a6',2);
      if(ready&&!trip){
        const f=id===0&&!oldTrip&&!hint?.28*(.5-.5*Math.cos(t*2)):0;
        A.pencil(X+504*f,L.start+222*f,.88,.52)
      }
    }
  }
  let lastIdle=0,raf=0,sized=false;
  function requestPaint(){
    if(!raf&&!dialog.open&&!document.hidden)raf=requestAnimationFrame(tick)
  }
  function tick(now){
    raf=0;
    const elapsed=lastTime?clamp((now-lastTime)/1000,0,.075):0;
    lastTime=now;
    if(!document.hidden&&!dialog.open){
      clock+=elapsed;
      if((phase==='run'||phase==='replay')&&!hold){
        frame=Math.min(trip.frames.length-1,frame+elapsed/DT*(phase==='replay'?.46:1));
        if(phase==='replay')slider.value=frame;
        if(frame>=trip.frames.length-1)settle()
      }
      // Keep direct manipulation and rides at the display rate.
      if(pen||phase==='run'||phase==='replay'||reduced.matches||now-lastIdle>=32){
        render();lastIdle=now
      }
    }
    if(!reduced.matches||pen||phase==='run'||phase==='replay'&&!hold)requestPaint()
  }
  load();paper();enter(window.BooplandFeed?.pick(free) ?? id,raw);size();
  new ResizeObserver(size).observe(field);
  addEventListener('resize',size);
  requestPaint()
})();
