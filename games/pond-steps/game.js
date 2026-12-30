'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const {use,at,dot,line,star,lotus,pad,frog,firefly,eddy}=Art;
  const t=(key,n)=>BooplandI18n.t('pond-steps.'+key,{n});
  const two=n=>String(n).padStart(2,'0');
  const popup=$('popup'), ctx=$('game').getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland.pond-steps.v1';
  if(!window.BooplandProgress)return;
  const progress=window.BooplandFeed?.storage ?? window.BooplandProgress({settings:{hat:[-1,0,1,2,3,4,5]}});
  function read(){try{return JSON.parse(progress.getItem(key))||{}}catch{return {}}}
  const saved=read();
  const marks=PONDS.map((_,i)=>[1,2].includes(saved.marks?.[i])?saved.marks[i]:0);
  const cleared=()=>marks.filter(Boolean).length;
  const flies=()=>marks.filter(n=>n===2).length;
  const flowers=i=>marks.slice(i*12,i*12+12).filter(Boolean).length;
  let hat=Number.isInteger(saved.hat)&&saved.hat>=0&&saved.hat<6&&flowers(saved.hat)>=6?saved.hat:-1;
  let sound=saved.sound!==false, audio;
  let leap=false, far=[];
  let level=0, pack=0, book=0, state, original, history, legal, assisted, win, gift, newlyWon;
  let message='', target=-1, rewind=0, hover=-1, wobble=-1, face=1;
  let resetCue, action, lastFrame=0, frameId, width,height,dx,dy,r,points,wonAt=0;
  const cells=[];
  function readMarks(){
    const other=read();
    marks.forEach((v,i)=>{if([1,2].includes(other.marks?.[i]))marks[i]=Math.max(v,other.marks[i])});
  }
  function save(setting){
    try{
      readMarks();
      progress.setItem(key,JSON.stringify({level,marks,hat,sound,assisted:win?false:assisted,path:win?[]:history.map(step=>step.leap?~step.to:step.to)}),setting)
    }catch{}
  }
  function tone(hz,end,length=.15,delay=0,volume=.05){
    if(!sound||document.hidden)return;
    try{
      audio??=new AudioContext();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const osc=audio.createOscillator(),amp=audio.createGain(),now=audio.currentTime+delay;
      osc.frequency.setValueAtTime(hz,now);osc.frequency.exponentialRampToValueAtTime(end,now+length);
      amp.gain.setValueAtTime(.001,now);amp.gain.linearRampToValueAtTime(volume,now+.012);
      amp.gain.exponentialRampToValueAtTime(.0001,now+length);
      osc.connect(amp).connect(audio.destination);osc.start(now);osc.stop(now+length)
    }catch{}
  }
  function cue(){
    const stuck=!win&&!legal.length;
    let id=message;
    if(win)id='bloom';
    else if(!id){
      if(stuck)id='stuck';
      else if(leap)id='pickFar';
      else if(far.length)id='leap';
      else if(state.left===0)id='final';
      else if('>v<^'.includes(original[state.pos]))id='arrow';
      else if(!history.length){
        if(level===0)id='tap';
        else if(level===12||level===13)id='double';
        else if(level===24||level===25||level===60||original.includes('B'))id='eddy';
        else if(level===48||level===49)id='arrow';
        else if(level<=2)id='cross'
      }
      if(!id)id=level===0?'cross':level<3?'early':state.tiles.includes('2')?'double':
        state.tiles.includes('A')||state.tiles.includes('B')?'eddy':'>v<^'.split('').some(v=>state.tiles.includes(v))?'arrow':'early'
    }
    $('cue').textContent=t(id,rewind);
    $('cue').className=stuck||wobble>=0||rewind?'warn':'';
    $('undo').classList.toggle('call',stuck||!!rewind)
  }
  function clearCue(){
    clearTimeout(resetCue);message='';target=wobble=-1;rewind=0
  }
  function notice(id,i=-1){
    clearCue();message=id;wobble=i;cue();
    resetCue=setTimeout(()=>{clearCue();cue();draw()},1850);
    draw()
  }
  function plan(){
    if(leap){leap=false;update()}
    clearCue();
    const dead=new Set();
    let route=Pond.route(state,dead);
    if(route){
      target=route[0];message='follow'
    }else{
      for(let n=history.length-1;n>=0;n--){
        if(Pond.route(history[n].state,dead)){rewind=history.length-n;break}
      }
      message='back'
    }
    assisted=true;cue();save();draw()
  }
  function start(i,path=[],used=false){
    clearCue();
    level=i;pack=Math.floor(i/12);
    state=Pond.start(PONDS[i]);original=state.pattern.replaceAll('/','');
    leap=false;
    history=[];assisted=used;win=gift=newlyWon=false;
    action=null;hover=-1;face=state.pos%state.w<state.w/2?1:-1;
    if(Array.isArray(path))for(const id of path){
      if(!Number.isInteger(id)||id < -original.length)break;
      const long=id<0,to=long?~id:id;
      if(!Pond.moves(state,long).includes(to)||original[to]==='F')break;
      history.push({state,to,leap:long});state=Pond.jump(state,to,long);
      if(long)assisted=true
    }
    if(popup.open)popup.close();
    cells.length=0;
    $('pads').replaceChildren();
    for(let j=0;j<original.length;j++){
      const b=document.createElement('button');
      b.dataset.cell=j;
      b.onclick=()=>attempt(j);
      b.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=j;draw()}};
      b.onpointerleave=()=>{if(hover===j){hover=-1;draw()}};
      cells.push(b);$('pads').append(b)
    }
    resize();update();save()
  }
  function update(){
    far=Pond.moves(state,true);
    legal=leap?far:Pond.moves(state);
    $('level').textContent=t('level',two(level+1));
    $('map').ariaLabel=t('map')+' · '+$('level').textContent;
    $('left').textContent=state.left;
    $('count').ariaLabel=$('count').title=t('left',state.left);
    $('total').textContent=flies();
    $('collection').ariaLabel=t('collection')+' · '+t('caught',flies());
    $('undo').disabled=win||!history.length;
    $('restart').disabled=win;
    $('hint').disabled=win;
    cells.forEach((b,i)=>{
      const type=state.tiles[i],me=state.pos===i;
      b.hidden=type==='.'&&!me;
      b.dataset.legal=String(legal.includes(i));
      b.tabIndex=legal.includes(i)||me&&far.length?0:-1;
      const desc=me?(far.length?'leap':'frog'):type==='F'?'flower':type==='2'?'double':type==='A'||type==='B'?'eddy':'>v<^'.includes(type)?'arrow':'pad';
      b.ariaLabel=t(desc)+' ('+(1+Math.floor(i/state.w))+', '+(1+i%state.w)+')'
    });
    cue();draw()
  }
  function attempt(to){
    if(win||popup.open)return;
    if(!legal.includes(to)){
      if(to===state.pos){
        if(far.length){clearCue();leap=!leap;update();tone(leap?360:520,leap?720:270)}
        return
      }
      if(!legal.length){notice('stuck',to);return}
      notice(state.tiles[to]==='F'&&state.left?'early':'>v<^'.includes(original[state.pos])?'arrow':'wrong',to);
      tone(220,145);return
    }
    clearCue();
    const before=state;
    history.push({state,to,leap});state=Pond.jump(state,to,leap);
    if(leap)assisted=true;
    leap=false;
    const from=before.pos;
    const dir=to%state.w-from%state.w;
    if(dir)face=Math.sign(dir);
    else face=to%state.w<state.w/2?1:-1;
    const d=Math.abs(dir||((to-from)/state.w));
    const portal=to!==state.pos;
    action={from,to,before,portal,time:performance.now(),duration:reduced.matches?0:235+Math.min(d,4)*42};
    win=original[to]==='F';schedule();
    if(win){
      wonAt=action.time+action.duration;
      newlyWon=!marks[level];gift=newlyWon&&flowers(pack)===5;
      marks[level]=Math.max(marks[level],assisted?1:2);
      [523,659,784,1047].forEach((freq,i)=>tone(freq,freq,.46,i*.105+.2))
    }else if(portal){
      tone(640,220,.23);tone(320,960,.26,.21)
    }else{
      tone(310+history.length%5*34,700+history.length%5*56,.135);
      tone(560,245,.115,action.duration*.001,.035)
    }
    save();update()
  }
  function undo(){
    if(!history.length||win)return;
    const was=rewind;
    clearCue();assisted=true;
    leap=false;
    state=history.pop().state;
    face=state.pos%state.w<state.w/2?1:-1;
    action=null;tone(530,300);
    if(was>1){rewind=was-1;message='back'}
    else if(was)plan();
    save();update()
  }
  function resize(){
    width=$('stage').clientWidth;height=$('stage').clientHeight;
    if(!width||!height)return;
    const dpr=Math.min(2.5,window.devicePixelRatio||1);
    for(const id of ['water','game']){
      const el=$(id);
      el.width=Math.round(width*dpr);el.height=Math.round(height*dpr);
      el.getContext('2d').scale(dpr,dpr)
    }
    const nx=state.w,ny=original.length/nx;
    dx=Math.min(width/(nx+.27),height/(ny+.55)*1.28,190);
    dy=Math.min(height/(ny+.59),dx*1.25,169);
    r=Math.min(dx*.008,dy*.0086);
    points=cells.map((b,i)=>{
      const x=width/2+(i%nx-(nx-1)/2)*dx;
      const y=height/2+(Math.floor(i/nx)-(ny-1)/2)*dy+27*r;
      Object.assign(b.style,{left:x+'px',top:(y-5*r)+'px',width:dx*.99+'px',height:dy*.96+'px'});
      return {x,y}
    });
    const w=Math.min(width,dx*(nx+2.1)),h=Math.min(height-8,dy*(ny+1.14));
    use($('water').getContext('2d'));
    at((width-w)/2,(height-h)/2,1,()=>Art.water(w,h,pack))
  }
  function ripple(x,y,u,extra=false){
    if(u<0||u>=1)return;
    at(x,y,r,()=>{
      ctx.globalAlpha=1-u;
      dot(0,2,30+34*u,14+25*u,null,'#fffde7',2.5);
      dot(0,4,25+28*u,12+17*u,null,'#5ca294',1.2);
      if(extra)for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        dot(Math.cos(a)*(27+27*u),Math.sin(a)*(18+15*u)-Math.sin(Math.PI*u)*(i%2?38:24),2.6,4.3,'#fffce9','#7eb7ac',.9,a*.5)
      }
    })
  }
  function draw(now=performance.now()){
    if(!points||!legal||!width)return;
    use(ctx);ctx.clearRect(0,0,width,height);
    const time=reduced.matches?0:now*.001;
    const elapsed=action?now-action.time:1e5;
    const p=action&&action.duration?Math.max(0,Math.min(elapsed/action.duration,1)):1;
    const flight=p<1;
    const warp=action?.portal&&!reduced.matches?(elapsed-action.duration)/240:2;
    const landing=action?elapsed-action.duration-(action.portal?240:0):1e5;
    const bloom=win?Math.min(1,Math.max(0,(now-wonAt)/420)):0;
    const open=state.left===0 ? .63+bloom*.37 : .05;
    const here=points[state.pos];
    if(action&&!reduced.matches){
      const src=points[action.from],dest=points[action.to];
      if(elapsed<300&&action.before.tiles[action.from]==='.'&&!('AB'.includes(original[action.from]))){
        at(src.x,src.y+elapsed*.04,r*(1-elapsed/430),()=>{
          ctx.globalAlpha=Math.max(0,1-elapsed/300);pad(action.from)
        },elapsed*.00065)
      }
      ripple(src.x,src.y,elapsed/560);
      ripple(dest.x,dest.y,(elapsed-action.duration)/590,true);
      if(action.portal)ripple(here.x,here.y,landing/600,true)
    }
    if(!flight&&!win){
      for(const i of legal){
        const a=points[i];
        const angle=Math.atan2(a.y-here.y,a.x-here.x);
        const d=Math.hypot(a.x-here.x,a.y-here.y);
        const focus=leap||target===i||hover===i;
        at(here.x,here.y,1,()=>{
          const start=r*(a.x===here.x?37:49),end=d-start;
          if(end>start+10*r){
            ctx.setLineDash([2*r,7*r]);ctx.strokeStyle=focus?'#9b601f':'#587f65';
            ctx.lineWidth=2*r;ctx.beginPath();ctx.moveTo(start,0);ctx.lineTo(end,0);ctx.stroke();ctx.setLineDash([])
          }

        },angle)
      }
    }
    for(let i=0;i<points.length;i++){
      let type=state.tiles[i],me=i===state.pos;
      const pair=action?.portal&&warp<1&&(i===action.to||me);
      if(type==='.'&&!me&&!pair)continue;
      const {x,y}=points[i],phase=i*3.5+time*2.3;
      const legalPad=!win&&legal.includes(i),focus=legalPad&&(leap||hover===i||target===i);
      if(legalPad&&!flight){
        at(x,y,r,()=>{
          dot(0,0,52,34,focus?'#fff7cb9c':'#fffee948',focus?'#d48e31':'#fffdeb',focus?3.9:2.7);
          if(focus||legal.length===1)star(41,-22,1+.19*Math.sin(phase),'#fff8bd')
        })
      }
      let offset=me&&landing>0&&landing<280&&!reduced.matches?5*Math.sin(Math.PI*landing/280):0;
      const shake=wobble===i?Math.sin(time*36)*2.6:0;
      at(x+r*shake,y+r*(Math.sin(phase)*1.1+offset),r*(focus?1.055:1),()=>{
        if(type==='F'||me&&win){
          pad(1);at(0,3,1.12,()=>lotus(pack,open));
          if(open>.5)for(let z=0;z<4;z++)star((z%2?1:-1)*(32+z*4),-16-z*9,.72+.26*Math.sin(phase+z))
        }else if(pair||type==='A'||type==='B'){
          ctx.globalAlpha=pair?Math.min(1,1-warp):1;
          eddy(original[i],time*1.7)
        }else if(me&&'AB'.includes(original[i])){
          dot(0,0,34,19,'#fffbe5ac','#599584',1.5);
          dot(0,0,44,25,null,'#fffdeb',1.9)
        }else{
          pad(i,me&&flight?action.before.tiles[i]:type);
          if(me&&'>v<^'.includes(original[i]))at(0,20,.84,()=>Art.pointer('>v<^'.indexOf(original[i])))
        }
        if(legalPad&&!flight){
          const side=Math.atan2(y-here.y,x-here.x);
          const inset=x!==here.x?51:here.y>y?31:37;
          at(0,0,1,()=>at(-inset+Math.sin(time*4)*1.5,0,1,
            ()=>Art.path('M-6 -7 L5 0 L-6 7Z',focus?'#ffa93d':'#fffde6','#52734b',1.7)),side)
        }
        if(target===i&&!flight)at(-19,-36+Math.sin(phase)*3,1.25,firefly)
      })
    }
    const src=flight?points[action.from]:here,dest=flight?points[action.to]:here;
    const step=Math.max(0,(p-.12)/.88),kick=Math.sin(step*Math.PI);
    const x=src.x+(dest.x-src.x)*step;
    const y=src.y+(dest.y-src.y)*step;
    const bump=landing>=0&&landing<180&&!reduced.matches?Math.sin(Math.PI*landing/180):0;
    const sz=r*(.96+kick*.1)*(hat>=0 ? .91 : 1)*(action?.portal&&!flight&&!reduced.matches?Math.max(0,Math.min(warp,1)):1);
    const squash=1-.14*bump-(p<.12 ? .12*Math.sin(p/.12*Math.PI) : 0);
    const rise=Math.max(0,Math.min(48*r,dy*.44,y-(hat>=0?99:82)*r));
    at(x,y,r,()=>dot(0,3,27-kick*10,9-kick*4,'#35562c40'));
    at(x,y-kick*rise-bloom*6*r-4*r,r?face*sz:1,()=>{
      frog(kick,time%4.8>4.63,hat,win&&!flight)
    },face*kick*-.15,sz*squash*(1+.012*Math.sin(time*3)));
    if(!flight&&!win&&far.length)at(here.x+33*r,here.y+19*r,r,()=>{
      dot(0,0,15,13,leap?'#fbbd53':'#fff9d8','#775827',1.7);
      Art.path('M-8 -6 L-2 0 L-8 6 M1 -6 L7 0 L1 6',null,'#775827',3)
    });
    if(win&&bloom>0){
      for(let i=0;i<10;i++){
        let a=i*2.4;
        star(here.x+Math.cos(a)*60*r*bloom,here.y+Math.sin(a)*56*r*bloom-24*r,r*.97,'#ffdf84')
      }
    }
  }

  function icon(canvas,draw,x=0,y=0,s=1){
    const g=canvas.getContext('2d');g.clearRect(0,0,canvas.width,canvas.height);
    use(g);at(canvas.width/2+x,canvas.height/2+y,s,draw)
  }
  function mini(w,h,draw){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;canvas.ariaHidden='true';icon(canvas,draw);return canvas
  }
  function illustrations(){
    icon($('dragon'),Art.dragonfly,19,0,1.13);
    icon($('leaf'),()=>pad(1),0,0,.87);
    icon($('fly'),firefly,0,0,2);
    icon($('wardrobe').querySelector('canvas'),firefly,0,0,1.96);
    const examples=[()=>at(0,37,1.03,()=>frog()),()=>at(0,30,1.2,()=>lotus(0,1)),
      ()=>pad(0,'2'),()=>{at(-26,-11,.76,()=>eddy('A',0));at(26,16,.76,()=>eddy('A',1))},
      ()=>pad(0,'>'),()=>at(0,0,2.1,firefly)];
    document.querySelectorAll('#rules canvas').forEach((canvas,i)=>icon(canvas,examples[i],0,0,1.02))
  }
  function show(page,heading){
    popup.dataset.page=page;
    for(const s of popup.querySelectorAll('section'))s.hidden=s.id!==page;
    $('caption').textContent=t(heading);
    if(!popup.open)popup.showModal();
    popup.querySelector('section:not([hidden])').scrollTop=0
  }
  function album(){
    readMarks();
    show('atlas','map');
    $('pack').textContent=t('group'+book)+'  ·  '+flowers(book)+' / 12';
    $('wardrobe').querySelector('span').textContent=t('collection')+'  '+flies()+' / 72';
    $('grid').replaceChildren();
    for(let i=book*12;i<book*12+12;i++){
      const b=document.createElement('button');
      b.textContent=two(i+1);
      b.setAttribute('aria-current',String(i===level));
      b.ariaLabel=t('level',i+1)+(marks[i]?' · '+t(marks[i]===2?'earned':'bloom'):'');
      b.className=marks[i]?'done':'';
      b.append(mini(112,60,()=>{
        if(marks[i]){
          at(marks[i]===2?-18:0,21,.98,()=>lotus(book,1));
          if(marks[i]===2)at(32,-1,1.29,firefly)
        }else at(0,2,.74,()=>pad(i))
      }));
      b.onclick=()=>{
        if(i===level&&!win)popup.close();else start(i)
      };
      $('grid').append(b)
    }
  }
  function collection(){
    readMarks();
    show('closet','collection');
    $('caught').textContent=t('caught',flies());
    $('hats').replaceChildren();
    for(let i=0;i<6;i++){
      const b=document.createElement('button');
      b.disabled=flowers(i)<6;
      b.setAttribute('aria-pressed',String(hat===i));
      b.title=b.ariaLabel=t('group'+i);
      b.append(mini(144,136,()=>at(1,55,1.16,()=>frog(0,false,i))));
      b.append((i*12+1)+'–'+(i*12+12)+(b.disabled?' · '+flowers(i)+'/6':''));
      b.onclick=()=>{hat=hat===i?-1:i;save('hat');tone(524,760);draw();collection();$('hats').children[i].focus()};
      $('hats').append(b)
    }
  }
  function prize(){
    show('prize',newlyWon&&cleared()===72?'all':'bloom');
    $('achievement').textContent=t(assisted?'perfect':'earned');
    $('progress').textContent=t('clear',cleared());
    $('gift').hidden=!gift;
    if(gift)icon($('gift').querySelector('canvas'),()=>frog(0,false,pack),0,40,.83);
    $('continue').textContent=t(level===71?'map':'go');
    icon($('celebrate'),()=>{
      dot(0,87,209,39,'#cce9da');
      dot(0,87,160,28,null,'#fffdee',4);
      at(-18,67,3.1,()=>pad(3));
      at(-32,33,2.38,()=>frog(0,false,hat,true));
      at(72,88,2.85,()=>lotus(pack,1));
      if(!assisted)at(112,-69,2.13,firefly);
      for(let i=0;i<7;i++)star(-174+((i*57)%343),-32-Math.sin(i*4)*58,1.7+i%2,'#edb341')
    },0,24,.78)
  }
  function refreshDialog(){
    if(!popup.open)return;
    ({prize,closet:collection,atlas:album,rules:()=>show('rules','help')})[popup.dataset.page]()
  }
  $('prev').onclick=()=>{book=(book+5)%6;album()};
  $('next').onclick=()=>{book=(book+1)%6;album()};
  $('map').onclick=$('levels').onclick=()=>{book=pack;album()};
  $('collection').onclick=$('wardrobe').onclick=collection;
  $('audio').onclick=()=>{
    sound=!sound;$('audio').setAttribute('aria-pressed',String(sound));save('sound');tone(470,700)
  };
  $('help').onclick=()=>show('rules','help');
  $('close').onclick=()=>popup.close();
  $('gift').onclick=()=>{hat=pack;gift=false;save('hat');tone(524,740);prize()};
  $('replay').onclick=$('restart').onclick=()=>start(level);
  $('continue').onclick=()=>{if(level===71){book=pack;album()}else start(level+1)};
  $('undo').onclick=undo;
  $('hint').onclick=plan;
  popup.addEventListener('close',()=>{
    schedule();
    if(win&&(popup.dataset.page==='prize'||popup.dataset.page==='atlas'))start(level)
  });
  window.addEventListener('boopland:languagechange',()=>{update();refreshDialog()});
  document.addEventListener('keydown',e=>{
    if(popup.open||win||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
    const dir=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(e.key);
    if(dir!==-1){
      e.preventDefault();
      const to=legal.find(i=>{
        const dx=i%state.w-state.pos%state.w;
        return dir===(dx?dx>0?0:2:i>state.pos?1:3)
      });
      if(to!=null)attempt(to);else notice(legal.length?'wrong':'stuck')
    }
    if(e.key.toLowerCase()==='z'||e.key==='Backspace'){e.preventDefault();undo()}
    if(e.key.toLowerCase()==='h')plan();
    if(e.key.toLowerCase()==='j')attempt(state.pos)
  });
  function schedule(){
    if(!frameId&&!popup.open&&!document.hidden)frameId=requestAnimationFrame(tick)
  }
  function tick(now){
    frameId=0;
    if(document.hidden||popup.open)return;
    if(win&&now-wonAt>(reduced.matches?150:760)){prize();return}
    const moving=action&&now-action.time<1150;
    if(moving||win||!reduced.matches)schedule();
    if(!moving&&!win&&(reduced.matches||now-lastFrame<48))return;
    lastFrame=now;draw(now)
  }
  document.addEventListener('visibilitychange',()=>{
    cancelAnimationFrame(frameId);frameId=0;
    if(document.hidden){audio?.suspend().catch(()=>{})}
    else{if(sound)audio?.resume().catch(()=>{});schedule()}
  });
  document.documentElement.style.setProperty('--grain','url('+Art.paper().toDataURL()+')');
  $('audio').setAttribute('aria-pressed',String(sound));
  illustrations();
  if (window.BooplandFeed) saved.level = window.BooplandFeed.pick(PONDS.length);
  start(Number.isInteger(saved.level)&&PONDS[saved.level]?saved.level:0,saved.path,saved.assisted===true);
  new ResizeObserver(()=>{resize();draw()}).observe($('stage'));
  reduced.addEventListener('change',()=>{draw();schedule()});
  schedule()
})();
