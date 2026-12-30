(() => {
  'use strict';
  const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
  const tr=(id,n)=>BooplandI18n.t('cake-halves.'+id,{n});
  const svg=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  const table=$('#table'), ctx=table.getContext('2d'), labels=$$('.label');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland.cake-halves.1', max=Pastry.count;
  const normalInt=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
  const count=n=>normalInt(n,0,999999)?n:0;
  if(!window.BooplandProgress||!window.BooplandBook)return;
  // A zero error is a perfect cut. Only null represents an unplayed cake.
  const better=(a,b)=>normalInt(b,0,120)?Math.min(a??Infinity,b):a;
  const book=window.BooplandBook({records:{scores:better},groups:[['current'],['run']],
    merge(next,other){next.record=Math.max(next.record,count(other.record));}
  });
  function read(){try{return JSON.parse(book.getItem(key))||{}}catch{return {}}}
  const data=read();
  const scores=Array.from({length:max},(_,i)=>normalInt(data.scores?.[i],0,120)?data.scores[i]:null);
  const unlocked=()=>{const i=scores.indexOf(null);return i<0?max-1:i};
  let current=window.BooplandFeed?.pick(max) ?? (normalInt(data.current,0,unlocked())?data.current:unlocked());
  let random=data.random===true, record=count(data.record), sound=data.sound!==false;
  const validRun=r=>r&&normalInt(r.index,0,max-1)&&Number.isFinite(r.spin)&&
    [25,30,35,40,50].includes(r.goal)&&count(r.streak)===r.streak?r:null;
  let run=validRun(data.run),unsaved=false;
  function readScores(rejoin=false){
    if(unsaved)return;
    const other=read();
    scores.forEach((n,i)=>{scores[i]=better(n,other.scores?.[i]);});
    record=Math.max(record,count(other.record));
    if(rejoin)run=validRun(other.run);
  }
  function save(setting){
    try{book.setItem(key,JSON.stringify({current,scores,random,run,record,sound}),setting);unsaved=false}catch{unsaved=true}
  }
  function order(streak,last){
    const pool=streak<2?12:streak<4?24:max;
    let index;
    do index=Math.floor(Math.random()*pool);while(index===last);
    const ratios=streak<2?[50]:streak<5?[40,50,50,35]:[25,30,35,40,50];
    return {index,streak,spin:Math.random()*Math.PI*2,goal:ratios[Math.floor(Math.random()*ratios.length)]};
  }
  const medal=e=>e===null?0:e<=10?3:e<=30?2:1;
  function stars(n){
    const wrap=document.createElement('span');
    wrap.className='stars';wrap.setAttribute('aria-label',n+'/3');
    wrap.innerHTML=svg('prize').repeat(3);
    [...wrap.children].forEach((s,i)=>s.classList.toggle('empty',i>=n));
    return wrap;
  }
  let ac;
  function tones(notes){
    if(!sound || document.hidden)return;
    try{
      ac??=new AudioContext();
      if(ac.state==='suspended')ac.resume().catch(()=>{});
      notes.forEach((f,i)=>{
        const t=ac.currentTime+.085*i;
        const osc=ac.createOscillator(), gain=ac.createGain();
        osc.frequency.value=f;osc.type='sine';
        gain.gain.setValueAtTime(.0001,t);
        gain.gain.exponentialRampToValueAtTime(.065,t+.009);
        gain.gain.exponentialRampToValueAtTime(.0001,t+.23);
        osc.connect(gain).connect(ac.destination);osc.start(t);osc.stop(t+.25);
      });
    }catch{}
  }
  let cake,art,plate,width,height,scale,ratio,baseX,baseY;
  let pin=null;
  let result=null, ghost=null, drag=null, start=0, anim=0, notice='', expiry=0, streak=0, firstClear=false;
  function format(n){
    return (n/10).toLocaleString(BooplandI18n.language,{maximumFractionDigits:1});
  }
  function size(){
    const r=table.getBoundingClientRect();
    width=r.width;height=r.height;
    if(!width||!height)return;
    ratio=Math.min(devicePixelRatio||1,2.5);
    table.width=Math.round(width*ratio);table.height=Math.round(height*ratio);
    scale=Math.min(height/587,width/580,1.26);
    baseX=width/2;baseY=height/2-8*scale;
    const k=Math.max(.72,Math.min(2.8,ratio*scale*1.16));
    plate=Bakery.layer(830,610,k,()=>Bakery.scene(width/scale>808));
    art=Bakery.bake(cake,k);
    if(result)result.images=art.split(result);
    render();
  }
  function endpoints(line,r=246){
    const {n,d}=line;
    const s=Math.sqrt(Math.max(0,r*r-d*d));
    return [-1,1].map(t=>({x:d*n.x+t*s*n.y,y:d*n.y-t*s*n.x}));
  }
  function repaint(){if(result)render()}
  function render(){
    if(!art)return;
    const elapsed=performance.now()-start;
    const progress=reduced.matches?1:Math.min(1,elapsed/460);
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,table.width,table.height);
    ctx.setTransform(scale*ratio,0,0,scale*ratio,ratio*baseX,ratio*baseY);
    Bakery.draw(ctx,()=>{
      Bakery.place(plate,0,8,830,610);
      if(result){
        const shifts=Bakery.motion(result,progress);
        for(let i=0;i<2;i++){
          const {x,y}=shifts[i], part=result.parts[i];
          Bakery.place(result.images[i],x,y,480,520);
          const el=labels[i];
          const clamp=(p,m,M)=>Math.max(m,Math.min(p,M));
          const padding=Math.min(170,54/scale);
          const offset=Math.max(0,padding*.84-part.sign*(Pastry.dot(part,result.n)-result.d));
          el.style.left=clamp(baseX+scale*(part.x+x+part.sign*offset*result.n.x),44,width-44)+'px';
          el.style.top=clamp(baseY+scale*(part.y+y+part.sign*offset*result.n.y),26,height-26)+'px';
          el.hidden=progress<.28;
        }
        if(progress<1)Bakery.crumbs(result,progress);
        for(const p of result.hits){
          ctx.save();ctx.translate(p.x,p.y);
          ctx.beginPath();ctx.arc(0,0,36,0,Math.PI*2);ctx.strokeStyle='#bc4435';ctx.lineWidth=4;ctx.stroke();
          ctx.restore();
        }
      }else{
        Bakery.place(art.whole,0,0,480,520);
        if(ghost)Bakery.guide(...endpoints(ghost),.38,false,true);
        if(drag?.line){
          const line=drag.line;
          if(Math.abs(line.d)<241)Bakery.guide(...endpoints(line),1,line.blocked);
        }else if(!pin && !drag && !ghost && !random && current===0 && scores[0]===null){
          Bakery.guide({x:-185,y:161},{x:185,y:-161},.86);
        }
        if(pin){
          ctx.save();ctx.translate(pin.x,pin.y);
          ctx.lineWidth=3;ctx.strokeStyle='#97482c';ctx.fillStyle='#fff4cd';
          ctx.beginPath();ctx.arc(0,0,12,0,Math.PI*2);ctx.fill();ctx.stroke();
          ctx.fillStyle='#e06e64';ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fill();
          ctx.setLineDash([3,5]);ctx.beginPath();ctx.arc(0,0,46,0,Math.PI*2);ctx.stroke();
          ctx.restore();
        }
      }
    });
    cancelAnimationFrame(anim);
    if(result && progress<1)anim=requestAnimationFrame(repaint);
  }
  function message(text,bad=false,award=0){
    const el=$('#message');
    el.replaceChildren();
    if(award)el.append(stars(award));
    el.append(text);el.classList.toggle('bad',bad);
  }
  function action(id,label,show,primary=false){
    const el=$(id);el.hidden=!show;el.classList.toggle('primary',primary);
    el.querySelector('span').textContent=label;
  }
  function update(){
    $('#audio').setAttribute('aria-pressed',sound);
    $('#audio').setAttribute('aria-label',$('#audio').title=tr(sound?'mute':'sound'));
    $('#a').textContent=cake.goal+'%';$('#b').textContent=100-cake.goal+'%';
    $('#margin').textContent=tr('tolerance',cake.limit);
    $('#protect').hidden=!cake.sweets.length;
    const won=!!result?.stars;
    $('main').classList.toggle('celebrate',won);
    action('#book',tr(random?'book':'level',current+1)+(random?'':' / '+max),random || !won);
    action('#mode',random?tr('level',current+1):tr('mix'),!result);
    $('#mode use').setAttribute('href',random?'#albumIcon':'#mix');
    action('#retry',tr(random?'again':'retry'),result && !(random&&won),!won);
    action('#next',tr(!random&&current===max-1?'book':'next'),won,true);

    const best=$('#best');best.replaceChildren();
    if(random){
      best.append(tr('streak',streak)+'　·　'+tr('record',record));
    }else{
      const e=scores[current];
      best.append(tr('best'),stars(medal(e)),e===null?'':'±'+format(e)+'%');
    }
    if(result){
      const r=result;
      labels[0].textContent=format(r.share)+'%';labels[1].textContent=format(1000-r.share)+'%';
      table.setAttribute('aria-label',labels[0].textContent+' / '+labels[1].textContent);
      message(tr(r.hits.length?'hit':!won?'missed':firstClear?'clear':!r.error?'perfect':r.stars===3?'gold':'good',format(r.error)),!won,r.stars);
    }else{
      labels.forEach(el=>el.hidden=true);
      table.setAttribute('aria-label',tr(pin?'pinned':'aim'));
      message(tr(notice || (drag?.line?(drag.line.blocked?'hit':'release'):pin?'pinned':ghost?'saved':'aim')),!!notice||drag?.line?.blocked);
    }
    const scaleList=$('#scale');scaleList.replaceChildren();
    for(const n of [1,2,3]){
      const div=document.createElement('div');
      div.append(stars(n),'≤ '+[0,cake.limit,3,1][n]+'%');scaleList.append(div);
    }
  }
  function load(previous=null){
    result=null;drag=null;pin=null;ghost=previous;notice='';firstClear=false;
    if(random){
      run??=order(0,-1);streak=run.streak;
      cake=Pastry.make(run.index,run.spin,run.goal,Math.max(5,10-streak));
    }else cake=Pastry.make(current);
    clearTimeout(expiry);save();update();size();
  }
  function flash(){
    notice='short';clearTimeout(expiry);
    expiry=setTimeout(()=>{notice='';update()},1450);
    update();render();
  }
  function split(line){
    const r=Pastry.cut(cake,line.n,line.d);
    if(r.share<1 || r.share>999)return flash();
    pin=null;result=r;
    readScores();
    if(random){
      if(r.stars){
        streak++;record=Math.max(record,streak);run=order(streak,cake.index);
      }else run=null;
    }else if(r.stars){
      firstClear=scores[current]===null && current===max-1;
      scores[current]=Math.min(scores[current]??Infinity,r.error);
    }
    save();
    if(r.stars)tones([523,659,784,1047].slice(0,r.stars+1));else tones([392,294]);
    r.images=art.split(r);start=performance.now();update();render();
  }
  function preview(n,d){
    const blocked=cake.sweets.some(p=>Math.abs(Pastry.dot(p,n)-d)<=p.r);
    const changed=drag.line?.blocked!==blocked;
    drag.line={n,d,blocked};
    if(changed)update();
    render();
  }
  function point(event){
    const b=table.getBoundingClientRect();
    return {x:(event.clientX-b.left-baseX)/scale,y:(event.clientY-b.top-baseY)/scale};
  }
  function move(e){
    if(!drag||drag.id!==e.pointerId)return;
    const line=Pastry.aim(pin||drag,point(e));
    if(!line){
      if(drag.line){drag.line=null;update();render()}
      return;
    }
    drag.length=line.length;
    preview(line.n,line.d);
  }
  function cancel(){
    if(!drag)return;
    drag=null;update();render();
  }
  table.addEventListener('pointerdown',e=>{
    if(result || !e.isPrimary || e.button!==0 || drag?.id!=null)return;
    table.setPointerCapture(e.pointerId);
    drag={...point(e),id:e.pointerId};notice='';
    tones([294]);update();render();
    if(pin)move(e);
  });
  table.addEventListener('pointermove',move);
  table.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    move(e);
    const {line,length,x,y}=drag;drag=null;

    // Only accept a swipe that contacts the cake, even when its extension
    // would have intersected it from empty table space.
    const surface=new Path2D();
    cake.points.forEach((p,i)=>i?surface.lineTo(p.x,p.y):surface.moveTo(p.x,p.y));
    ctx.save();ctx.resetTransform();
    if(!line){
      const p=point(e);
      const tap=!length&&Math.hypot(p.x-x,p.y-y)<14;
      if(tap&&pin)pin=null;
      else if(tap&&ctx.isPointInPath(surface,x,y))pin={x,y};
      else if(!length){ctx.restore();flash();return}
      ctx.restore();update();render();return;
    }
    let contact=!!pin;
    for(let i=0;!contact&&i<=length;i+=4){
      if(ctx.isPointInPath(surface,x+line.n.y*i,y-line.n.x*i)){contact=true;break}
    }
    ctx.restore();
    if(contact)split(line);else flash();
  });
  for(const name of ['lostpointercapture','pointercancel'])table.addEventListener(name,e=>{
    if(drag?.id===e.pointerId)cancel();
  });
  table.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(result){
      if(!e.repeat && (e.key==='Enter'||e.key===' ')){
        e.preventDefault();
        $(result.stars?'#next':'#retry').click();
        if(!$('#album').open)table.focus();
      }
      return;
    }
    if(e.key==='Escape'){pin=null;cancel();update();render();return}
    if(drag?.id!=null || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key))return;
    e.preventDefault();
    if(e.repeat && ['Enter',' '].includes(e.key))return;
    drag??={angle:0,d:-48};
    if(drag.line && ['Enter',' '].includes(e.key)){
      const line=drag.line;drag=null;split(line);return;
    }
    const delta=e.shiftKey?1:4;
    if(e.key==='ArrowLeft')drag.angle-=delta*Math.PI/180;
    if(e.key==='ArrowRight')drag.angle+=delta*Math.PI/180;
    if(e.key==='ArrowUp')drag.d=Math.max(-200,drag.d-delta);
    if(e.key==='ArrowDown')drag.d=Math.min(200,drag.d+delta);
    const n={x:-Math.sin(drag.angle),y:Math.cos(drag.angle)};
    if(pin){
      if(e.key==='ArrowUp'||e.key==='ArrowDown')pin=null;
      else drag.d=Pastry.dot(pin,n);
    }
    preview(n,drag.d);
  });
  const thumbs=[];
  function album(){
    readScores();
    const grid=$('#pages');grid.replaceChildren();
    $('#sum').innerHTML=svg('prize');$('#sum svg').classList.add('gold');
    $('#sum').append(scores.reduce((s,e)=>s+medal(e),0)+' / '+max*3);
    for(let i=0;i<max;i++){
      const item=document.createElement('button');
      item.append(String(i+1).padStart(2,'0'));
      item.setAttribute('aria-label',tr('level',i+1)+' · '+medal(scores[i])+'/3');
      if(!window.BooplandFeed && i>unlocked()){
        item.disabled=true;item.insertAdjacentHTML('beforeend',svg('lock'));
      }else{
        item.setAttribute('aria-current',i===current);
        thumbs[i]??=Bakery.bake(Pastry.make(i),.24).whole;
        item.append(thumbs[i],stars(medal(scores[i])));
        item.onclick=()=>{current=i;random=false;$('#album').close();load()};
      }
      grid.append(item);
    }
    if(!$('#album').open)$('#album').showModal();
    grid.children[current].scrollIntoView({block:'nearest'});
  }
  $('#book').onclick=album;
  $('#mode').onclick=()=>{random=!random;readScores(random);load()};
  $('#retry').onclick=()=>load(random?null:{n:result.n,d:result.d});
  $('#next').onclick=()=>{
    if(!random && current===max-1)return album();
    if(!random)current++;
    load();
  };
  $('#audio').onclick=()=>{sound=!sound;tones([659,784]);save('sound');update()};
  $('#help').onclick=()=>{cancel();$('#guide').showModal();$('#guide').scrollTop=0};
  for(const el of $$('dialog')){
    el.querySelector('.close').onclick=()=>el.close();
    el.addEventListener('click',e=>{
      const b=el.getBoundingClientRect();
      if(e.target===el && (e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))el.close();
    });
  }
  window.addEventListener('boopland:languagechange',()=>{
    update();if($('#album').open)album();
  });
  window.addEventListener('blur',cancel);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancel();ac?.suspend().catch(()=>{})}
    else render();
  });
  load();
  new ResizeObserver(()=>{
    const r=table.getBoundingClientRect();
    if(r.width!==width || r.height!==height || Math.min(devicePixelRatio||1,2.5)!==ratio){
      cancel();size();
    }
  }).observe(table);
})();
