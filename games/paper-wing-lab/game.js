(()=>{
  'use strict';
  const $=id=>document.getElementById(id),dialog=document.querySelector('dialog');
  const t=k=>BooplandI18n.t('paper-wing-lab.'+k);
  const weather=['calm','tailwind','headwind','rise','sink','gust'];
  const papers=['thin','ruled','kraft'];
  const stock=[1,2,0,1,0],long=[2,4,1,2,0];
  const examples=[
   [stock,5,-10],[stock,6,-5],[stock,7,8],[stock,3.5,-10],
   [stock,8,-5],[long,7.5,-10],[[2,3,1,1,1],8,18],[stock,5.5,0],
   [stock,8.5,-5],[long,8.5,15],[[2,3,0,2,0],9,-5],[stock,5.5,5],
   [stock,8.5,-10],[long,7,-10],[[0,2,0,1,0],8,25],[stock,4,-10],
   [long,9.5,25],[long,10,40],[[2,1,1,0,1],9,6],[stock,7.5,-10],
   [long,7.5,35],[long,9.5,35],[[1,3,0,2,1],10,13],[stock,6.5,25]
  ];
  const settings={speed:[2.5,10,.1,' m/s'],angle:[-12,47,1,'°']};
  const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
  const int=(x,l,h)=>Number.isInteger(x)&&x>=l&&x<=h;
  const text=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s};
  const star=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  const fmt=v=>v.toFixed(2);
  const unit=mode=>({land:' m',time:' s',distance:' m',rings:''})[mode];
  const sum=()=>data.scores.reduce((a,b)=>a+b,0);
  const valid=o=>o&&int(o.paper,0,2)&&int(o.wing,0,4)&&int(o.tail,-2,2)&&int(o.fold,0,2)&&int(o.clip,0,2)&&
    Number.isFinite(o.speed)&&o.speed>=2.5&&o.speed<=10&&int(o.angle,-12,47);
  const start=()=>({...Flight.standard,speed:5,angle:8});
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    scores:{scores:'max'},
    merge(next,other,before,slots){
      slots(next.slots,other.slots,before.slots||[null,null,null]);
      for(const i of next.records.keys()){
        const distance=other.records?.[i];
        if(Number.isFinite(distance)&&distance<=999)next.records[i]=Math.max(next.records[i],distance);
      }
      if(valid(other.design)&&JSON.stringify(next.design)===JSON.stringify(before.design||start()))next.design=other.design;
    }
  });
  const key='boopland.paper-wing-lab.v1';
  let data={id:0,design:start(),slots:[null,null,null],scores:Array(24).fill(0),records:Array(6).fill(0)},volatile=false;
  try{
    const saved=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(key)||'{}');
    if(int(saved?.id,0,29))data.id=saved.id;
    if(valid(saved?.design))data.design=saved.design;
    if(Array.isArray(saved?.slots))data.slots=data.slots.map((_,i)=>valid(saved.slots[i])?saved.slots[i]:null);
    if(Array.isArray(saved?.scores))data.scores=data.scores.map((_,i)=>int(saved.scores[i],0,3)?saved.scores[i]:0);
    if(Array.isArray(saved?.records))data.records=data.records.map((_,i)=>Number.isFinite(saved.records[i])?clamp(saved.records[i],0,999):0)
  }catch{volatile=true}
  function save(){
    try{(window.BooplandFeed?.storage ?? localProgress).setItem(key,JSON.stringify(data));volatile=false}catch{volatile=true}
  }
  let d=data.design,m,run,mark,phase='ready',elapsed=0,prev=0,raf=0,drag=null,last=null,ghost=-1,ref=null;
  let sheet='',draft=null,foldGesture=null,confirmation=-1,resumeLater=false;
  const flying=()=>phase==='flying'||phase==='paused';
  if (window.BooplandFeed) data.id = window.BooplandFeed.pick(data.scores.length);
  const free=()=>data.id>=24;
  const mission=id=>id<24?Flight.mission(id):{...Flight.mission((id-24)*4),mode:'free',goal:0};
  const forecast=(design,brake)=>Flight.fly(design,design.speed,design.angle,m.env,brake);
  function project(brake){
    const baseline=run;
    run=forecast(d,brake);
    if(brake!==undefined){run.brake=brake;run.baseline=baseline}
    mark=free()?{stars:0,hits:[]}:Flight.judge(m,run);
  }
  function deploy(){
    if(phase!=='flying'||run.baseline||dialog.open)return;
    project(elapsed);render()
  }
  function reset(){
    cancelAnimationFrame(raf);
    phase='ready';elapsed=0;drag=null;
    m=mission(data.id);
    project();
    data.design=d;save();render();
  }
  function compare(){
    const model=ghost===-1?last:data.slots[ghost];
    ref=model?forecast(model,ghost===-1?model.brake:undefined):null
  }
  function updateRanges(){
    for(const [k,[min,max,,unit]] of Object.entries(settings)){
      $(k).value=d[k];text(k+'Val',(k==='speed'?d[k].toFixed(1):d[k])+unit);
      $(k).disabled=flying();
      $(k+'Down').disabled=flying()||d[k]<=min;
      $(k+'Up').disabled=flying()||d[k]>=max
    }
  }
  function draw(){
    const p=WingArt.chart($('chart'),{m,run,mark,ref,d,v:d.speed,a:d.angle,elapsed,phase,drag});
    if(!p)return;
    text('distance','↔ '+fmt(p.x)+' m');
    text('time','◷ '+fmt(elapsed)+' s');
    text('altitude','↥ '+fmt(phase==='done'?run.apex:p.y)+' m')
  }
  function feedback(){
    if(phase==='ready')return t('swipe');
    if(phase==='paused')return t('pause');
    if(flying())return t('speed')+' '+d.speed.toFixed(1)+' m/s   ·   '+t('angle')+' '+d.angle+'°';
    if(free())return t('best')+'  '+fmt(data.records[m.field])+' m';
    const stars=star(mark.stars);
    if(m.mode==='rings'){
      const i=mark.hits.indexOf(false),g=m.gates[i];
      const y=g?Flight.atX(run.trace,g.x):null;
      return i<0?stars+'   '+mark.value+'/'+m.goal:'○ '+(i+1)+'  '+t(y===null?'short':y>g.y?'high':'low')+'   '+mark.value+'/'+m.goal;
    }
    const delta=mark.value-m.goal;
    if(m.mode==='land')return stars+'   '+(mark.stars?'':t(delta>0?'over':'short')+' ')+(delta>0?'+':'')+fmt(delta)+' m';
    return stars+'   '+(delta<0?'−'+fmt(-delta):fmt(mark.value))+unit(m.mode)
  }
  function render(){
    text('code',free()?'∞':String(data.id+1).padStart(2,'0')+' / 24');
    text('goal',t(m.mode)+(free()?'':'  '+m.goal+unit(m.mode)));
    text('rank',free()?fmt(data.records[m.field])+' m':star(data.scores[data.id]));
    $('task').setAttribute('aria-label',t('tasks')+' · '+$('goal').textContent);
    const wind=m.env.wind;
    text('weather',t(weather[m.field])+(wind?'  '+(wind<0?'←':'→')+' '+Math.abs(wind)+' m/s':'  ·  0 m/s'));
    const source=ghost<0?t('previous'):String.fromCharCode(65+ghost);
    text('ghost',ref?source+' · '+(m.mode==='time'?fmt(ref.time)+' s':fmt(ref.x)+' m'):t('ghost')+'  —');
    $('ghost').disabled=!last&&!data.slots.some(Boolean);
    text('launch',t(({ready:'launch',done:'again',flying:'pause',paused:'resume'})[phase]));
    $('next').hidden=!(phase==='done'&&mark.stars);
    text('next',t(data.id===23?'tasks':'next'));
    $('edit').disabled=flying();
    $('log').disabled=flying();
    $('task').disabled=flying();
    $('brake').hidden=!flying();$('hint').hidden=flying();
    $('brake').disabled=phase!=='flying'||!!run.baseline;
    text('brake',run.baseline?'✓ '+fmt(run.brake)+' s':t('brake')+' · B');
    text('tip',feedback());$('tip').classList.toggle('win',phase==='done'&&!!mark.stars);
    updateRanges();WingArt.sample($('mini'),d);draw()
  }
  function tick(stamp){
    if(phase!=='flying')return;
    if(prev)elapsed=Math.min(run.time,elapsed+Math.min(.08,(stamp-prev)/1000)*1.65);
    prev=stamp;
    if(elapsed>=run.time){
      phase='done';last={...d,brake:run.brake};
      if(!free())data.scores[data.id]=Math.max(mark.stars,data.scores[data.id]);
      data.records[m.field]=Math.max(data.records[m.field],run.x);
      save();render()
    }else{draw();raf=requestAnimationFrame(tick)}
  }
  function launch(){
    if(dialog.open||drag)return;
    if(phase==='flying'){cancelAnimationFrame(raf);phase='paused';render();return}
    if(phase!=='paused'){
      elapsed=0;project();
      compare();
      if(ghost===-1&&last&&JSON.stringify(last)===JSON.stringify(d))ref=null;
      data.design=d;save();
    }
    phase='flying';prev=0;render();raf=requestAnimationFrame(tick)
  }
  function adjust(k,val){
    if(flying())return;
    const [lo,hi,step]=settings[k];
    d[k]=Number(clamp(Math.round(val/step)*step,lo,hi).toFixed(1));
    compare();reset()
  }
  for(const [k,[min,max,step]] of Object.entries(settings)){
    const block=document.createElement('div');block.className='tune';
    block.innerHTML='<label for="'+k+'"><span data-i18n="'+k+'"></span><b id="'+k+'Val"></b></label>'+
      '<button id="'+k+'Down">−</button><input id="'+k+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'"><button id="'+k+'Up">+</button>';
    $('ranges').append(block);
    $(k).oninput=e=>adjust(k,+e.target.value);
    $(k+'Down').onclick=()=>adjust(k,d[k]-step);
    $(k+'Up').onclick=()=>adjust(k,d[k]+step)
  }
  function labels(){
    BooplandI18n.apply($('ranges'));
    for(const k of Object.keys(settings)){
      $(k+'Down').setAttribute('aria-label',t(k)+' −');
      $(k+'Up').setAttribute('aria-label',t(k)+' +')
    }
  }
  function open(which){
    if(drag)return;
    if(flying()){resumeLater=phase==='flying';if(resumeLater)launch()}
    sheet=which;confirmation=-1;draft={...d};
    displaySheet();dialog.showModal();$('sheet').scrollTop=0;preview()
  }
  function close(){
    sheet='';foldGesture=null;dialog.close();
    if(resumeLater&&!document.hidden)launch();
    resumeLater=false
  }
  function describe(o){
    return [t(papers[o.paper]),t('wing')+' '+(o.wing+1),t('tail')+' '+o.tail,t('nose')+' '+o.fold,t('clip')+' '+o.clip].join(' · ')+
      '<br>'+o.speed.toFixed(1)+' m/s · '+o.angle+'°'
  }
  function threshold(){
    if(free())return '';
    if(m.mode==='rings')return '<p>'+t('precision')+'</p>';
    return '<p>'+[0,1,2].map(n=>'★'.repeat(n+1)+' '+(m.mode==='land'?'±'+Number((m.tolerance*[1,.6,.25][n]).toFixed(3)):Number((m.goal*[1,1.1,1.23][n]).toFixed(3)))+unit(m.mode)).join('　')+'</p>'
  }
  function displaySheet(){
    text('heading',t(sheet)+(sheet==='tasks'?'  ·  ★ '+sum()+'/72':''));
    text('done',t('ok'));
    let html='';
    if(sheet==='tasks'){
      for(let i=0;i<6;i++){
        html+='<h3>'+t(weather[i])+'</h3><div class="taskgrid">';
        for(const id of [4*i,4*i+1,4*i+2,4*i+3,24+i]){
          const task=mission(id);
          html+='<button data-mission="'+id+'" aria-label="'+t(weather[i])+' · '+t(task.mode)+'" aria-pressed="'+(data.id===id)+'"><span>'+(id>=24?'∞':id+1)+'</span>'+
            '<small>'+(id>=24?fmt(data.records[i])+' m':star(data.scores[id]))+'</small></button>'
        }
        html+='</div>'
      }
      html='<p>'+['distance','time','rings','land'].map(t).join(' · ')+' · ∞ '+t('free')+'</p>'+html;
    }else if(sheet==='help'){
      html='<p>'+t('manual')+'</p><p>'+t('brakeTip')+'</p>'+threshold()+'<h3>'+t('fold')+'</h3><p>'+t('guide')+'</p><h3>'+t('hangar')+'</h3><p>'+t('memory')+'</p>'
    }else if(sheet==='hint'){
      html=threshold()+'<p>'+t('brakeTip')+'</p><p>'+t('guide')+'</p>';
      if(!free()){
        const [[paper,wing,tail,fold,clip],speed,angle]=examples[data.id];
        html+='<details><summary>'+t('example')+'</summary><p>'+describe({paper,wing,tail,fold,clip,speed,angle})+'</p></details>'
      }
    }else if(sheet==='fold'){
      html='<div id="draftBox"><canvas id="draft" data-i18n-label="drag"></canvas></div><div id="spec"></div><p>'+t('drag')+'</p>';
      for(const [key,lo,hi] of [['paper',0,2],['wing',0,4],['tail',-2,2],['fold',0,2],['clip',0,2]]){
        html+='<div class="row"><span>'+t(key==='fold'?'nose':key)+'</span>';
        for(let v=lo;v<=hi;v++){
          const txt=key==='paper'?t(papers[v]):key==='wing'?v+1:v;
          html+='<button data-part="'+key+'" data-value="'+v+'">'+txt+'</button>'
        }
        html+='</div>'
      }
      html+='<div class="actions"><button data-reset="1">'+t('reset')+'</button></div>'
    }else if(sheet==='hangar'){
      html='<p>'+t('memory')+'</p>'+(volatile?'<p>'+t('volatile')+'</p>':'');
      data.slots.forEach((slot,i)=>{
        html+='<div class="slot"><b>'+String.fromCharCode(65+i)+(slot?'<canvas id="preview'+i+'"></canvas>'+fmt(forecast(slot).x)+' m':' —')+'</b>'+
          (slot?'<small>'+describe(slot)+'</small>':'')+'<div class="actions"><button data-save="'+i+'">'+t(confirmation===i?'replace':'save')+'</button>'+
          (slot?'<button data-use="'+i+'">'+t('load')+'</button><button data-compare="'+i+'">'+t('compare')+'</button>':'')+'</div></div>'
      })
    }
    $('sheet').innerHTML=html;
    if(sheet==='fold')bindFold();
    preview()
  }
  function preview(){
    if(sheet==='hangar'){
      data.slots.forEach((slot,i)=>{if(slot)WingArt.sample($('preview'+i),slot)})
    }
    if(sheet!=='fold')return;
    const {mass,span,area}=Flight.spec(draft);
    text('spec',fmt(mass*1000)+' g    ·    '+(span*100).toFixed(1)+' cm    ·    '+Math.round(area*1e4)+' cm²');
    document.querySelectorAll('[data-part]').forEach(b=>b.setAttribute('aria-pressed',String(draft[b.dataset.part]===+b.dataset.value)));
    WingArt.sample($('draft'),draft)
  }
  function bindFold(){
    const board=$('draft');
    captureSwipe(board);
    board.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      foldGesture={x:e.offsetX,y:e.offsetY,wing:draft.wing,id:e.pointerId};board.setPointerCapture(e.pointerId)
    };
    board.onpointermove=e=>{
      if(!foldGesture||foldGesture.id!==e.pointerId)return;
      draft.wing=clamp(foldGesture.wing+Math.round((e.offsetY-foldGesture.y)*(foldGesture.y<board.clientHeight/2?-1:1)/16),0,4);preview()
    };
    board.onpointerup=e=>{
      if(!foldGesture||foldGesture.id!==e.pointerId)return;
      if(e.offsetX>board.clientWidth*.55&&Math.abs(e.offsetY-foldGesture.y)<6)draft.fold=(draft.fold+1)%3;
      foldGesture=null;preview()
    };
    board.onpointercancel=()=>{foldGesture=null}
  }
  $('sheet').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    const x=b.dataset;
    if(x.part){draft[x.part]=+x.value;preview()}
    if(x.reset){draft=start();preview()}
    if(x.mission!==undefined){
      data.id=+x.mission;close();reset();compare();render()
    }
    if(x.save!==undefined){
      const i=+x.save;
      if(data.slots[i]&&confirmation!==i)confirmation=i;
      else{data.slots[i]={...d};confirmation=-1;save();compare();render()}
      displaySheet()
    }
    if(x.use!==undefined){d={...data.slots[+x.use]};close();compare();reset()}
    if(x.compare!==undefined){ghost=+x.compare;compare();close();render()}
  };
  $('done').onclick=()=>{if(sheet==='fold'){d=draft;compare();reset()}close()};
  $('close').onclick=close;
  dialog.oncancel=e=>{e.preventDefault();close()};
  $('task').onclick=()=>open('tasks');
  $('help').onclick=()=>open('help');
  $('brake').onclick=deploy;
  $('hint').onclick=()=>open('hint');
  $('log').onclick=()=>{if(!flying())open('hangar')};
  $('edit').onclick=()=>open('fold');
  $('launch').onclick=launch;
  $('next').onclick=()=>{
    if(data.id===23){open('tasks');return}
    data.id++;reset();compare();render()
  };
  $('ghost').onclick=()=>{
    const available=[-2,...(last?[-1]:[]),...[0,1,2].filter(i=>data.slots[i])];
    ghost=available[(available.indexOf(ghost)+1)%available.length];compare();render()
  };
  const board=$('chart');
  // Stop a completed swipe from suppressing the next tap as a residual fling.
  function captureSwipe(canvas){
    canvas.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
    canvas.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
    canvas.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
  }
  captureSwipe(board);
  board.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary||drag)return;
    if(flying()){deploy();return}
    drag={id:e.pointerId,x:e.offsetX,y:e.offsetY,before:{...d},phase,elapsed};
    board.setPointerCapture(e.pointerId)
  };
  function aim(e){
    if(!drag||drag.id!==e.pointerId)return false;
    const dx=e.offsetX-drag.x,dy=drag.y-e.offsetY;
    if(dx<14)return false;
    d.speed=Number(clamp(Math.hypot(dx,dy)*10/Math.min(board.clientWidth*.49,200),2.5,10).toFixed(1));
    d.angle=clamp(Math.round(Math.atan2(dy,dx)*180/Math.PI),-12,47);
    phase='ready';elapsed=0;updateRanges();draw();return true
  }
  function cancelGesture(){
    if(!drag)return;
    d=drag.before;phase=drag.phase;elapsed=drag.elapsed;drag=null;render()
  }
  board.onpointermove=aim;
  board.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(!aim(e)){cancelGesture();return}
    drag=null;reset();launch()
  };
  board.onpointercancel=cancelGesture;
  board.onlostpointercapture=cancelGesture;
  function suspend(){
    if(phase==='flying')launch();
    resumeLater=false;cancelGesture();
  }
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
  document.addEventListener('keydown',e=>{
    if(dialog.open||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.code==='KeyB'&&phase==='flying'){e.preventDefault();deploy();return}
    if(e.target.closest('button,input,a'))return;
    if(e.code==='Space'){e.preventDefault();launch()}
  });
  window.addEventListener('boopland:languagechange',()=>{labels();render();if(sheet)displaySheet()});
  new ResizeObserver(()=>{draw();WingArt.sample($('mini'),d);preview()}).observe($('stage'));
  labels();reset()
})();
