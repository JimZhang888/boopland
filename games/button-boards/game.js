(() => {
  'use strict';
  const $=q=>document.querySelector(q), I=BooplandI18n, t=(k,v)=>I.t('button-boards.'+k,v);
  const {at,path,box,oval,star,flora,sprig,ink,cream,dyes,socket,button,badge,motif,tile}=Paint;
  const tray=$('#tray'),toy=$('#toy'),fx=$('#fx'),panel=$('dialog'),content=$('#content');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const total=Workshop.plans.length, storeKey='boopland-button-boards-v1';
  if(!window.BooplandProgress||!window.BooplandBook)return;
  const progress=window.BooplandBook({pages:['runs'],merge(next,other){
    for(let i=0;i<total;i++){
      const n=other.marks?.[i];
      if(n===1||n===2)next.marks[i]=Math.max(n,next.marks[i]||0);
    }
  }});
  let data={n:0,sound:true,marks:[],runs:{}},unsaved=false;
  function readBook(initial=false){
  if(unsaved)return;
  try {
    const v=JSON.parse(progress.getItem(storeKey));
    if(Array.isArray(v?.marks)&&v?.runs&&typeof v.runs==='object'&&Number.isInteger(v.n)&&v.n>=0&&v.n<total){
      if(initial)data=v;
      else{data.marks=v.marks;data.runs=v.runs;}
    }
  }catch{unsaved=true}
  }
  readBook(true);
  function save(setting){
    data.runs[data.n]={steps,used};
    try{progress.setItem(storeKey,JSON.stringify(data),setting);unsaved=false}catch{unsaved=true}
  }
  let audio;
  function chime(notes,low=false){
    if(!data.sound||document.hidden)return;
    try{
      audio??=new AudioContext();if(audio.state==='suspended')audio.resume();
      notes.forEach((hz,i)=>{
        const o=audio.createOscillator(),a=audio.createGain(),start=audio.currentTime+i*.084;
        o.type=low?'triangle':'sine';o.frequency.setValueAtTime(hz,start);
        o.frequency.exponentialRampToValueAtTime(hz*(low?.65:1.012),start+.11);
        a.gain.setValueAtTime(.001,start);a.gain.exponentialRampToValueAtTime(.09,start+.008);
        a.gain.exponentialRampToValueAtTime(.0001,start+(low?.12:.29));
        o.connect(a);a.connect(audio.destination);o.start(start);o.stop(start+.32)
      })
    }catch{}
  }
  let puzzle,state,steps,used,peek=false,tip=-1,warning='',noticeTimer,winTimer;
  let focus=-1,stack=[],sprites=[],mat,screen='',chapter=0;
  let thread=[];
  let falling=[],flights=[],swap=null,spark=[],wobble=null,clock=0;
  const icons=()=>t('icons').split(',');
  const chip=(i)=>puzzle.pins[i], now=()=>performance.now();
  const sprite=(img,x=0,y=0,w=360)=>context.drawImage(img,x,y,w,w);
  let context;

  function surface(el,w,h=w){
    const r=el.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2.5);
    const a=Math.round(r.width*d),b=Math.round(r.height*d);
    if(el.width!==a||el.height!==b){el.width=a;el.height=b}
    const g=el.getContext('2d');
    g.setTransform(a/w,0,0,b/h,0,0);g.clearRect(0,0,w,h);Paint.use(g);context=g;return g
  }
  function backdrop(){
    oval(181,189,170,157,'#d7b78133');
    const d='M11 187 C5 89 71 23 178 25 C291 17 351 84 349 188 C351 284 281 344 180 343 C70 348 9 278 11 187Z';
    path(d,'#f7e7ca','#dcbf96',1.1);
    const cg=Paint.ctx;
    cg.setLineDash([4,5]);at(180,180,0,()=>{cg.translate(-180,-180);path(d,null,'#c8a679',1.3)},.957);cg.setLineDash([]);
    path('M19 256 Q16 271 36 282 Q65 298 40 312 Q19 321 20 305T65 316 Q85 331 126 324',null,'#b87559',1.4);
    at(34,265,-.56,()=>{
      box(-15,-21,30,42,4,'#f5cb8e',ink,1.5);
      box(-17,-15,34,30,5,'#c8846d',ink,1.4);
      for(let i=-11;i<=12;i+=4)path('M-14 '+i+'q14 2 28 -1',null,'#f7c6a1',1.2)
    });
    sprig(283,307,.48,.86);sprig(290,305,-.25,.8,'#b2c088');flora(286,310,.85);
    star(44,97,10,'#f6c462','#986d49',1.3,4,.32);star(31,113,5,'#fff0aa','#986d49',1,4,.34);
    star(318,64,9,'#ffd17a','#b98854',1,4,.29);star(331,78,5,'#fffcdf','#ba8d58',1,4,.29)
  }
  function buildArt(){
    mat=tile(360,backdrop,2.3);
    sprites=puzzle.boards.map(({slots},b)=>tile(360,()=>b?Paint.rail(data.n,b,slots):Paint.toy(data.n),2.3))
  }
  function hole(s){
    at(...socket(s),0,()=>{
      oval(0,1,9,9,'#fff0cb','#855838',1);
      oval(0,0,7,7,'#8e6549');oval(0,-1,6.5,5.7,'#50392e')
    })
  }
  function marker(p,d){
    if(p.i===puzzle.lock&&!(d&1<<puzzle.key))return 'lock';
    if(p.i===puzzle.key)return 'key';
    if(p.twin>=0&&!puzzle.free(chip(p.twin),d))return 'tie';
    return ''
  }
  function pin(p,ts){
    const i=p.i,[x,y]=socket(p.s),type=marker(p,state.done);
    const lit=i===tip||p.twin>=0&&p.twin===tip||(!steps.length&&!data.n&&p.c===0&&tip<0);
    let dx=0;
    if(wobble?.i===i)dx=3*Math.sin((ts-wobble.time)/18);
    at(x+dx,y,0,()=>{
      if(lit){
        const r=24+(reduced.matches?0:Math.sin(ts/200)*2);
        oval(0,0,r,r,'#ffe2879a','#fffce2',3);
        oval(0,0,r+2,r+2,null,'#ce882a',1.4);
        if(tip>=0)star(18,-20,8,'#ffe261',ink,1,4,.35)
      }
      if(focus===i)oval(0,0,24,24,null,'#fffaf0',3);
      button(p.c);
      if(type)at(-Math.sin(p.s*Math.PI/4)*21,Math.cos(p.s*Math.PI/4)*21,0,()=>badge(type))
    },focus===i?1.065:1)
  }
  function ribbon(p,point){
    const [x,y]=point(p),[u,v]=point(chip(p.twin));
    const d='M'+x+' '+y+' Q'+((x+u)/2)+' '+((y+v)/2+10)+' '+u+' '+v;
    path(d,null,ink,6);path(d,null,'#fff5be',3.8);
    context.setLineDash([3,4]);path(d,null,'#b44a38',3.8);context.setLineDash([])
  }
  // Fan the stack radially. Each row is a physical sheet, even after partial removal.
  function fanPoints(){
    const depths=Array(8).fill(0),points=[];
    for(let b=puzzle.boards.length-1;b>=0;b--){
      const board=puzzle.boards[b];if(!(board.mask&~state.done))continue;
      for(const i of board.ids){
        const s=chip(i).s,a=s*Math.PI/4,r=143-34*depths[s]++;
        points[i]=[180+Math.sin(a)*r,181-Math.cos(a)*r]
      }
    }
    return points;
  }
  function inspect(){
    context.globalAlpha=.16;sprite(sprites[0]);context.globalAlpha=1;
    const points=fanPoints();
    for(const board of puzzle.boards){
      if(!(board.mask&~state.done))continue;
      const line='M'+board.ids.map(i=>points[i].join(' ')).join(' L');
      path(line,null,'#9d7959',13);path(line,null,'#edbc83',10);
      for(const i of board.ids){
        const p=chip(i);
        if(p.twin>i&&!(state.done&1<<i))ribbon(p,q=>points[q.i]);
        at(...points[i],0,()=>{
          if(state.done&1<<i){oval(0,0,8,8,'#795e47','#f5d397');return}
          button(p.c);
          const type=marker(p,state.done);
          if(type&&type!=='tie')at(14,-15,0,()=>badge(type))
        },.72)
      }
    }
    if(thread.length>1){
      context.setLineDash([4,4]);
      for(let k=1;k<thread.length;k++){
        const [x,y]=points[thread[k-1]], [u,v]=points[thread[k]];
        const d=Math.hypot(u-x,v-y);
        if(d<36)continue;
        const dx=(u-x)*17/d,dy=(v-y)*17/d;
        path('M'+(x+dx)+' '+(y+dy)+' L'+(u-dx)+' '+(v-dy),null,'#275843',3.5);
      }
      context.setLineDash([]);
    }
  }
  function drawToy(ts){
    surface(toy,360);
    sprite(mat);
    if(peek){inspect();return}
    puzzle.boards.forEach((board,b)=>{
      if(!(board.mask&~state.done))return;
      sprite(sprites[b]);
      for(const i of board.ids){
        const p=chip(i);
        if(state.done&1<<i)hole(p.s);
        else if(p.twin>i&&puzzle.free(p,state.done)&&puzzle.free(chip(p.twin),state.done))ribbon(p,q=>socket(q.s))
      }
    });
    for(const p of puzzle.pins)if(puzzle.free(p,state.done))pin(p,ts);
    falling=falling.filter(f=>{
      const k=(ts-f.time)/480;
      if(k>=1)return false;
      const [x,y]=socket(chip(f.i).s);
      context.globalAlpha=Math.min(1,(1-k)*2.6);
      at(x+f.dir*k*k*32,y+290*k*k,Math.sin(k*2.7)*.62*f.dir,()=>{
        context.translate(-x,-y);sprite(sprites[f.b]);
        for(const i of puzzle.boards[f.b].ids)hole(chip(i).s)
      });
      context.globalAlpha=1;return true
    })
  }
  function ordered(){
    return steps.flatMap(i=>chip(i).twin<0?[i]:[i,chip(i).twin])
  }
  function places(st,asOf=st.done){
    const all=ordered().filter(i=>asOf&1<<i);
    // Keep an unfinished box in its own slot while its neighbour is replaced.
    const positions=puzzle.order.slice(0,puzzle.open);
    for(const d of stack){
      const {active}=puzzle.state(d);
      for(let j=0;j<positions.length;j++){
        if(!active.includes(positions[j]))positions[j]=active.find(c=>!positions.includes(c));
      }
      if(d===st.done)break;
    }
    const boxes=positions.map((c,j)=>({
      c,x:puzzle.open===1?180:j===0?96:264,
      ids:all.filter(i=>chip(i).c===c)
    })).filter(b=>b.c!==undefined);
    const wait=all.filter(i=>!st.active.includes(chip(i).c)&&st.next.includes(chip(i).c));
    const pts={};
    for(const one of boxes)one.ids.forEach((i,k)=>pts[i]=[one.x+44*(k-1),46]);
    const pad=puzzle.cap===4?42:52;
    const slots=Array.from({length:puzzle.cap},(_,j)=>[pad+45*j,116]);
    wait.forEach((i,j)=>pts[i]=slots[j]);
    return {boxes,wait,pts,slots,next:st.next}
  }
  function drawRack(ts){
    const g=surface(tray,360,data.n?144:88);
    const layout=swap&&ts<swap.until?swap.layout:places(state);
    if(swap&&ts>=swap.until)swap=null;
    const {boxes,pts,slots,next}=layout;
    for(const {x,c,ids} of boxes){
      at(x,44,0,()=>Paint.tray(c),ids.length===3?1.035:1);
      if(ids.length===3){
        star(x+64,18,10,'#ffdc64',ink,1,4,.42);star(x-60,65,6,cream,ink,1,4,.3)
      }
    }
    if(puzzle.open===2&&boxes.length===1){
      at(boxes[0].x>180?-168:0,0,0,()=>{
      path('M212 45 Q243 10 277 38 T327 39',null,'#b89a76',1.5);flora(266,31,.95);sprig(281,42,-.32,.68)})
    }
    if(data.n>0){
      const w=slots.at(-1)[0]-slots[0][0]+50;
      box(slots[0][0]-25,91,w,50,22,'#e7d7bd8a');
      for(const [x,y] of slots){
        g.setLineDash([4,4]);
        oval(x,y,18,18,'#fff9e7be',state.count===puzzle.cap?'#b95736':'#987c5c',1.6);
        g.setLineDash([])
      }
      if(next.length){
        const q=slots.at(-1)[0]+49;
        path('M'+q+' 110 l6 6 -6 6m8 -12l6 6 -6 6',null,ink,2.2);
        next.forEach((c,j)=>at(q+30+j*25,116,0,()=>{
          oval(0,0,12,12,dyes[c][0],ink,1.1);at(0,0,0,()=>motif(c,cream),.9)
        }))
      }else {
        const x=slots.at(-1)[0]+49;
        path('M'+x+' 113q20 -12 35 3t44 0',null,'#b29a77',1.4);
        flora(x+39,116,.82)
      }
    }
    for(const [id,pos] of Object.entries(pts)){
      if(!pos||flights.some(f=>f.i===+id&&ts<f.end&&ts>=f.time))continue;
      at(...pos,0,()=>button(chip(+id).c),pos[1]===46?.87:.79)
    }
    // A quick stitched lid closes over each completed set.
    if(swap && ts>swap.until-212){
      const k=Math.min(1,(ts-swap.until+212)/125);
      for(const {x,c,ids} of boxes){
        if(ids.length!==3)continue;
        at(x,6,0,()=>{
          box(-74,0,148,71,12,dyes[c][2],ink,1.7);
          g.setLineDash([4,4]);box(-68,6,136,59,9,null,dyes[c][1],1.5);g.setLineDash([]);
          at(0,35,0,()=>{button(c);path('M19 8l6 6 14 -16',null,ink,4)})
        },1,k)
      }
    }
  }
  function point(el,pos){
    const r=el.getBoundingClientRect();return [r.x+r.width*pos[0]/360,r.y+r.width*pos[1]/360]
  }
  function animate(old,i){
    if(reduced.matches)return;
    const ts=now(),direct=places(old,state.done),final=places(state);
    const closed=old.active.some(c=>!state.active.includes(c));
    const ids=chip(i).twin<0?[i]:[i,chip(i).twin];
    if(closed)swap={layout:direct,until:ts+490};
    else swap=null;
    const move=(j,source,start,finish,delay=0)=>{
      if(!finish)return;
      flights.push({i:j,source,start,finish,time:ts+delay,end:ts+delay+265})
    };
    for(const j of ids){
      const p=chip(j);
      move(j,toy,socket(p.s),direct.pts[j]);
      spark.push({s:p.s,time:ts});
    }
    if(closed)for(const j of direct.wait){
      if(final.pts[j]?.[1]===46)move(j,tray,direct.pts[j],final.pts[j],490)
    }
    const b=chip(i).b;
    if(!(puzzle.boards[b].mask&~state.done))falling.push({b,i,time:ts,dir:chip(i).s>=4?-1:1})
  }
  function effects(ts){
    const g=surface(fx,innerWidth,innerHeight);
    flights=flights.filter(f=>{
      if(ts>=f.end)return false;
      if(ts<f.time)return true;
      const k=(ts-f.time)/(f.end-f.time),e=k*k*(3-2*k),lift=Math.sin(k*Math.PI);
      const [x,y]=point(f.source,f.start),[u,v]=point(tray,f.finish);
      const size=f.source.getBoundingClientRect().width*(f.source===toy?1:.8);
      const scale=(size*(1-e)+tray.getBoundingClientRect().width*.85*e)/360;
      at(x+(u-x)*e+lift*32,y+(v-y)*e-lift*55,Math.PI*2*k,()=>button(chip(f.i).c),scale*(1+lift*.25));
      return true
    });
    spark=spark.filter(f=>{
      const k=(ts-f.time)/380;
      if(k>=1)return false;
      const [x,y]=point(toy,socket(f.s));
      g.globalAlpha=1-k;
      for(let j=0;j<7;j++){
        const a=j*6.28/7+f.s,d=19+39*k;
        star(x+Math.sin(a)*d,y+Math.cos(a)*d+18*k*k,3+(j%3),j%2?cream:'#ffcf60','#ab692c',.8,4,.4)
      }
      g.globalAlpha=1;return true
    })
  }
  function render(ts=now()){
    if(wobble&&ts-wobble.time>300)wobble=null;
    drawToy(ts);drawRack(ts);effects(ts);
    if(clock)cancelAnimationFrame(clock);
    clock=0;
    if(!document.hidden&&(wobble||flights.length||swap||falling.length||spark.length)){
      clock=requestAnimationFrame(render)
    }
  }
  function clear(){
    falling=[];flights=[];spark=[];wobble=swap=null;focus=tip=-1;
    clearTimeout(noticeTimer);clearTimeout(winTimer);warning='';peek=false;thread=[];
  }
  function info(){
    const names=icons(),n=data.n;
    $('#sound').innerHTML='<svg><use href="#'+(data.sound?'on':'off')+'"/></svg>';
    $('#sound').title=t(data.sound?'soundOff':'soundOn');
    $('#sound').setAttribute('aria-label',$('#sound').title);
    $('#level b').textContent=t('level',{n:n+1});
    $('#level').setAttribute('aria-label',t('album')+' · '+$('#level b').textContent);
    const a=ordered().length,b=puzzle.pins.length;
    $('#score').textContent=a+' / '+b;
    $('#score').setAttribute('aria-label',t('collected',{a,b}));
    $('.line i').style.width=(a/b*100)+'%';
    $('#look').setAttribute('aria-pressed',String(peek));
    $('#undo').disabled=!steps.length||a===b;
    $('#hint').disabled=$('#look').disabled=a===b;
    const stash=t('stash',{a:state.count,b:puzzle.cap});
    const list=l=>l.map(c=>names[c]).join(', ');
    tray.setAttribute('aria-label',[t('active'),list(state.active),stash,t('coming'),list(state.next)].join(' · '));
    const stuck=a<b&&!puzzle.moves(state).length;
    $('#undo').classList.toggle('attention',stuck);
    $('#status').classList.toggle('warn',!!warning||stuck&&!peek);
    let msg='';
    if(warning)msg=t(warning);
    else if(peek){
      const {projected}=puzzle.thread(state,thread);
      msg=thread.length?thread.length+'/3 · '+t('stash',{a:projected.count,b:puzzle.cap})+' · ✓ '+t('pull'):t('threadTip');
    }
    else if(stuck)msg=t('stuck');
    else if(tip>=0)msg=t('tap');
    else if(a===b)msg=t('win');
    else if(!n)msg=t(!a?'first':a===5?'almost':'drop');
    else if(n===1)msg=t(state.count?'store':'fill');
    else if(n===2&&a<3)msg=t('store');
    else if(n===8&&!(state.done&1<<puzzle.key))msg=t('key');
    else if(n===16&&puzzle.pins.some(p=>p.twin>=0&&!(state.done&1<<p.i)))msg=t('pair');
    else if(n===24&&a<4)msg=t('single');
    else msg=stash+'   ·   '+t('collected',{a:data.marks.filter(Boolean).length,b:total});
    $('#status').textContent=msg
  }
  function tell(msg){
    clearTimeout(noticeTimer);
    warning=msg;info();
    noticeTimer=setTimeout(()=>{warning='';info()},2200)
  }
  function stitchControls(buttons,names){
    const points=fanPoints(), {projected}=puzzle.thread(state,thread);
    for(const p of puzzle.pins){
      if(state.done&1<<p.i)continue;
      const [x,y]=points[p.i],el=document.createElement('button');
      const k=thread.findIndex(i=>p.i===i||p.twin===i);
      el.className='stitch';
      el.style.left=x/3.6+'%';el.style.top=y/3.6+'%';
      el.dataset.stitch=p.i;
      const why=puzzle.reason(p,projected);
      el.classList.toggle('reachable',!why&&thread.length<3);
      if(k>=0)el.dataset.order=k+1;
      el.setAttribute('aria-pressed',String(k>=0));
      const detail=k>=0?k+1:why?t(why):p.twin>=0?t('pair'):t('pull');
      el.setAttribute('aria-label',names[p.c]+' · '+detail);
      el.onclick=e=>{
        if(k>=0)thread=thread.slice(0,k);
        else {
          const next=thread.concat(p.i);
          const check=puzzle.thread(state,next);
          if(check.why)return tell(check.why);
          thread=next;
        }
        clearTimeout(noticeTimer);warning='';
        sync();
        if(!e.detail)$('#pins [data-stitch="'+p.i+'"]')?.focus({preventScroll:true});
      };
      buttons.push(el);
    }
    if(thread.length){
      const pull=document.createElement('button');
      pull.id='pull';pull.textContent='✓';
      pull.setAttribute('aria-label',t('pull')+' × '+thread.length);
      pull.onclick=e=>{
        const picks=thread.slice();
        if(!peek||panel.open||puzzle.thread(state,picks).why)return;
        peek=false;thread=[];
        for(const id of picks)take(id,false);
        if(!e.detail)$('#pins .pin')?.focus({preventScroll:true});
      };
      buttons.push(pull);
    }
  }
  function sync(){
    const pins=$('#pins'),names=icons(),buttons=[];
    if(peek)stitchControls(buttons,names);
    else for(const p of puzzle.pins){
      if(!puzzle.free(p,state.done))continue;
      const el=document.createElement('button'),[x,y]=socket(p.s);
      const mark=marker(p,state.done);
      el.dataset.pin=p.i;
      el.className='pin'+((p.i===tip||(!steps.length&&!data.n&&p.c===0))?' flash':'');
      el.style.left=x/3.6+'%';el.style.top=y/3.6+'%';
      el.setAttribute('aria-label',names[p.c]+(mark==='lock'?' · '+t('locked'):mark==='key'?' · '+t('key'):p.twin>=0?' · '+t('pair'):''));
      el.onclick=event=>{
        take(p.i,event.detail>0);
        if(event.detail===0&&state.done!==puzzle.full){
          const available=Array.from(pins.children);
          const distance=a=>Math.hypot(parseFloat(a.style.left)-x/3.6,parseFloat(a.style.top)-y/3.6);
          const next=available.sort((a,b)=>distance(a)-distance(b))[0];
          next?.focus({preventScroll:true})
        }
      };
      el.onpointerenter=e=>{if(e.pointerType==='mouse'){focus=p.i;render()}};
      el.onpointerleave=el.onblur=()=>{if(focus===p.i){focus=-1;render()}};
      el.onfocus=()=>{if(el.matches(':focus-visible')){focus=p.i;render()}};
      buttons.push(el)
    }
    pins.replaceChildren(...buttons);info();render()
  }
  function take(i,byPointer){
    if(peek||panel.open||state.done===puzzle.full)return;
    const p=chip(i),time=now();
    // Block taps through a falling board, never a fresh key press or a visible pin.
    if(byPointer&&falling.some(f=>chip(f.i).s===p.s&&time-f.time<200))return;
    const why=puzzle.reason(p,state);
    if(why){
      chime([180],true);wobble=reduced.matches?null:{i,time};tell(why);render();return
    }
    const old=state;
    steps.push(i);state=puzzle.state(puzzle.take(i,old.done));stack.push(state.done);
    tip=focus=-1;warning='';clearTimeout(noticeTimer);
    animate(old,i);
    const win=state.done===puzzle.full;
    if(win){
      data.marks[data.n]=Math.max(data.marks[data.n]||0,used?1:2);
      winTimer=setTimeout(()=>{if(!panel.open)show('win')},reduced.matches?120:620);
      chime([523,659,784,1047])
    }else if(old.active.some(c=>!state.active.includes(c)))chime([659,880,1047]);
    else if(!(puzzle.boards[p.b].mask&~state.done))chime([440,659]);
    else chime([old.active.includes(p.c)?555+p.c*45:340],!old.active.includes(p.c));
    save();sync()
  }
  function load(n,restart=false,fromMenu=false){
    if(!restart)readBook();
    clear();data.n=n;puzzle=Workshop.make(n);
    const run=data.runs[n];stack=[0];steps=[];state=puzzle.state(0);used=false;
    if(!restart&&Array.isArray(run?.steps)){
      used=!!run.used;
      for(const i of run.steps){
        if(!Number.isInteger(i)||!chip(i)||puzzle.reason(chip(i),state))break;
        steps.push(i);state=puzzle.state(puzzle.take(i,state.done));stack.push(state.done)
      }
    }
    if(fromMenu&&state.done===puzzle.full){steps=[];stack=[0];state=puzzle.state(0);used=false}
    if(panel.open)panel.close();
    $('#rack').style.aspectRatio=n?'360/144':'360/88';
    buildArt();sync();save();
    if(state.done===puzzle.full)show('win')
  }
  function undo(){
    if(!steps.length||state.done===puzzle.full)return;
    clear();steps.pop();stack.pop();used=true;
    state=puzzle.state(stack.at(-1));chime([392,294]);save();sync()
  }
  function hint(){
    if(state.done===puzzle.full)return;
    clear();used=true;
    while(puzzle.solve(stack.at(-1))===null&&steps.length){
      steps.pop();stack.pop()
    }
    if(stack.at(-1)!==state.done){state=puzzle.state(stack.at(-1));tell('rewind')}
    tip=puzzle.solve(state.done);
    chime([523,784]);save();sync()
  }
  function sound(){
    data.sound=!data.sound;
    if(!data.sound&&audio)audio.suspend().catch(()=>{});
    info();chime([523,659]);save('sound')
  }
  $('#undo').onclick=undo;$('#hint').onclick=hint;$('#sound').onclick=sound;
  $('#look').onclick=()=>{peek=!peek;thread=[];focus=-1;warning='';sync()};
  $('#again').onclick=()=>steps.length&&state.done!==puzzle.full?show('again'):load(data.n,true);
  $('#level').onclick=()=>{chapter=Math.floor(data.n/8);show('album')};
  $('#help').onclick=()=>show('help');
  $('#close').onclick=()=>panel.close();
  panel.onclose=()=>{
    if(panel.open)return;
    screen='';
    if(state.done===puzzle.full&&!panel.open)show('win')
  };
  panel.oncancel=e=>{if(screen==='win')e.preventDefault()};
  panel.onclick=e=>{if(e.target===panel&&screen!=='win'){
    const r=panel.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()
  }};
  function node(tag,cls='',txt='',parent=content){
    const el=document.createElement(tag);el.className=cls;el.textContent=txt;parent.append(el);return el
  }
  function action(parent,label,fn,prime){
    const el=node('button','action'+(prime?' primary':''),t(label),parent);
    el.onclick=fn;return el
  }
  function portrait(n,w){
    return tile(w,()=>at(0,0,0,()=>Paint.toy(n),w/360),2)
  }
  function album(){
    readBook();
    const album=node('div');album.id='collection';
    for(let i=chapter*8;i<chapter*8+8;i++){
      const rank=data.marks[i];
      const el=node('button','item'+(rank===2?' mark':'')+(data.n===i?' current':''),'',album);
      el.disabled=!window.BooplandFeed && !!i&&!data.marks[i-1];
      el.append(portrait(i,92));
      node('em','',String(i+1),el);
      el.setAttribute('aria-label',t('level',{n:i+1})+(el.disabled?' '+t('locked'):rank?' '+t(rank===2?'gold':'done'):''));
      el.onclick=()=>{if(i===data.n&&state.done!==puzzle.full)panel.close();else load(i,false,true)}
    }
    const nav=node('div','row');
    const turn=dir=>{
      const el=node('button','round','',nav);
      el.innerHTML='<svg style="transform:rotate('+(dir<0?0:180)+'deg)"><use href="#back"/></svg>';
      el.setAttribute('aria-label',t(dir<0?'prev':'forward'));
      el.disabled=chapter+dir<0||chapter+dir>=total/8;
      el.onclick=()=>{chapter+=dir;show('album')}
    };
    turn(-1);node('b','',(chapter+1)+' / 6',nav);turn(1);
    node('p','',t('collected',{a:data.marks.filter(Boolean).length,b:total})+'   ·   ★ '+data.marks.filter(a=>a===2).length);
    action(node('div','row'),'resume',()=>panel.close(),true)
  }
  function help(){
    const guide=node('div');guide.id='guide';
    function line(word,f){
      guide.append(tile(54,()=>at(27,27,0,f)));node('span','',t(word),guide)
    }
    line('drop',()=>{at(-10,3,0,()=>button(1),.76);at(10,-3,0,()=>button(0),.71)});
    line('fill',()=>at(0,0,0,()=>Paint.tray(0),.35));
    line('store',()=>{Paint.ctx.setLineDash([3,3]);oval(0,0,17,17,cream,ink)});
    line('key',()=>{at(-12,0,0,()=>badge('key'));at(12,0,0,()=>badge('lock'))});
    line('pair',()=>{path('M-12 0H12',null,ink,5);for(const k of [-1,1])at(k*15,0,0,()=>button(k>0?2:3),.55)});
    line('peek',()=>{for(let i=0;i<3;i++)at(i*12-12,10-i*10,0,()=>button(i),.46)});
    line('threadHelp',()=>{path('M-18 9 L1 -7 L18 7',null,'#275843',3);at(-16,8,0,()=>button(0),.52);at(16,7,0,()=>button(1),.52)});
    line('perfect',()=>star(0,0,18,'#ffca59',ink));
    action(node('div','row'),'resume',()=>panel.close(),true)
  }
  function show(mode){
    screen=mode;
    const last=data.n===total-1;
    $('#heading').textContent=t(mode==='win'&&last?'end':mode);
    content.replaceChildren();
    if(mode==='win'){
      const trophy=portrait(data.n,196);trophy.id='prize';content.append(trophy);
      node('b','',t('level',{n:data.n+1})+'   ·   '+ordered().length+' / '+puzzle.pins.length);
      node('p','',(used?'':'★  ')+t(used?'perfect':'gold'));
      const row=node('div','row');
      action(row,'replay',()=>load(data.n,true));
      action(row,last?'album':'next',()=>{if(last){chapter=5;show('album')}else load(data.n+1,false,true)},true)
    }else if(mode==='again'){
      node('p','',t('confirm'));
      const row=node('div','row');action(row,'cancel',()=>panel.close());action(row,'again',()=>load(data.n,true),true)
    }else if(mode==='album')album();
    else help();
    $('#close').style.visibility=mode==='win'?'hidden':'visible';
    if(!panel.open)panel.showModal();
    const target=mode==='win'?$('.primary'):mode==='again'?$('.action'):$('#close');
    target?.focus({preventScroll:true});
    panel.scrollTop=0
  }
  window.addEventListener('boopland:languagechange',()=>{sync();if(panel.open)show(screen)});
  window.addEventListener('keydown',e=>{
    if(panel.open||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Escape'&&peek){peek=false;thread=[];warning='';sync()}
    if(e.key.toLowerCase()==='z')undo()
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&audio)audio.suspend().catch(()=>{});
    if(!document.hidden)render()
  });
  new ResizeObserver(()=>render()).observe($('#stage'));
  window.addEventListener('resize',()=>render());
  load(window.BooplandFeed?.pick(total) ?? data.n)
})();
