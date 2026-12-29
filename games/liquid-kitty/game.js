(() => {
  'use strict';
  const K=Kitty,P=Paint,$=id=>document.getElementById(id),I=BooplandI18n,t=I.t;
  const canvas=$('game'),stage=$('stage'),ctx=canvas.getContext('2d'),dialog=document.querySelector('dialog');
  const paper=document.createElement('canvas'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    scores:{best:'max',returnBest:'max'},
    merge(next,other){
      for(const field of ['routes','returnRoutes']){
        if(!Array.isArray(other[field]))continue;
        next[field].forEach((own,i)=>{
          const path=other[field][i];
          if(typeof path!=='string'||!path||(own&&own.length<=path.length))return;
          const level=K.build(i,field==='returnRoutes');
          if(K.valid(level,path)&&path.endsWith(level.goal)&&K.count(level.fish,path)===2)next[field][i]=path;
        });
      }
    }
  });
  const storage='boopland:liquid-kitty:1';
  const books=[false,true].map(reverse=>({reverse,shortest:[],bestRoute:Array(18).fill(''),record:Array(18).fill(0)}));
  let {reverse,shortest,bestRoute,record}=books[0];
  let index=0,g,b,route,shown,segment,drop,wide;
  let view='',pointer=null,tip='',warning='',warnTime=0,clock=.5,arrival=0,pulse=null;
  let preview=null,result='',lastTime=0,raf=0,focusBefore=null;
  function restore(){
    try{
      const data=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(storage));
      if(!data||typeof data!=='object')return;
      for(const book of books){
        const scores=book.reverse?data.returnBest:data.best;
        const paths=book.reverse?data.returnRoutes:data.routes;
        book.record.forEach((_,i)=>{
          if([1,2,3].includes(scores?.[i]))book.record[i]=scores[i];
          const p=paths?.[i];
          if(typeof p!=='string'||!p)return;
          const level=K.build(i,book.reverse);
          if(K.valid(level,p)&&p.endsWith(level.goal)&&K.count(level.fish,p)===2){
            book.bestRoute[i]=p;book.record[i]=3
          }
        });
      }
      reverse=data.reverse===true;
      if(Number.isInteger(data.index)&&data.index>=0&&data.index<18)index=data.index;
      const level=K.build(index,reverse);
      if(K.valid(level,data.path)&&!data.path.endsWith(level.goal)&&K.options(level,data.path).length)return data.path;
    }catch(e){if(e.name!=='SyntaxError')$('memory').hidden=false}
  }
  function persist(){
    try{
      (window.BooplandFeed?.storage ?? localProgress).setItem(storage,JSON.stringify({
        index,reverse,path:route,best:books[0].record,routes:books[0].bestRoute,
        returnBest:books[1].record,returnRoutes:books[1].bestRoute
      }));
      $('memory').hidden=true;
    }catch{$('memory').hidden=false}
  }
  function reset(n=index,path,back=reverse){
    ({reverse,shortest,bestRoute,record}=books[+back]);
    cancelPointer();hide();index=n;g=K.build(n,reverse);
    shown=route=path||g.start;
    segment=pulse=preview=null;tip=warning=result='';arrival=0;
    resize();status();persist();start();
  }
  function resize(){
    cancelPointer();preview=null;
    const {width:w,height:h}=stage.getBoundingClientRect();
    wide=w>h*1.08;
    b=Glass.make(g,wide);
    const scale=Math.min(w/b.width,h/b.height,1.62);
    const dpr=Math.min(3,devicePixelRatio||1);
    canvas.style.width=b.width*scale+'px';canvas.style.height=b.height*scale+'px';
    canvas.width=paper.width=Math.max(1,Math.round(b.width*scale*dpr));
    canvas.height=paper.height=Math.max(1,Math.round(b.height*scale*dpr));
    const bg=paper.getContext('2d');
    for(const context of [bg,ctx])context.setTransform(canvas.width/b.width,0,0,canvas.height/b.height,0,0);
    P.setup(bg);P.glass(b,g);drop=null;draw();status()
  }
  function mini(el,w,h,fn){
    el.width=w*2;el.height=h*2;
    const c=el.getContext('2d');c.scale(2,2);P.setup(c);fn(c);return el
  }
  function element(tag,content=''){
    const el=document.createElement(tag);if(content)el.textContent=content;return el;
  }
  const count=items=>K.count(items,shown);
  const levelName=(n=index)=>(reverse?'↩ ':'')+t('level',{n:n+1}),stars=(n,m=3)=>t('stars',{n,m});
  const total=()=>record.reduce((a,v)=>a+v,0);
  function extra(name,fn,text=''){
    const s=element('span');s.setAttribute('role','img');s.setAttribute('aria-label',name);s.title=name;
    s.append(mini(element('canvas'),32,36,fn),text);$('extras').append(s)
  }
  const par=i=>shortest[i]??=(K.solve(K.build(i,reverse)).best.length-1);
  function target(i){
    return t('par',{n:par(i),m:bestRoute[i]?bestRoute[i].length-1:'–'})
  }
  function status(){
    const f=count(g.fish),k=count(g.keys),moon=count(g.levers)%2;
    $('number').textContent=(reverse?'↩':'')+String(index+1).padStart(2,'0');
    $('select').setAttribute('aria-label',t('select')+' · '+levelName());
    $('select').title=t('select');
    $('undo').disabled=route.length<=1;
    $('undo').classList.toggle('active',warning==='backtrack');
    for(const key of ['hint','undo','reset','pause','help','close'])$(key).title=t(key);
    const fish=t('fish',{n:f}),score=t('record')+' · '+stars(record[index]);
    $('track').setAttribute('aria-label',fish+' · '+score);
    $('track').title=score;
    mini($('track'),152,43,c=>{
      P.paw(21,24,.8,'#b78255','#84522d');
      for(let j=0;j<2;j++){
        const x=72+j*51;
        c.globalAlpha=j<f?1:.4;P.fish(x,22,.9);c.globalAlpha=1;
        if(j<f){c.strokeStyle='#527345';c.lineWidth=3;c.beginPath();c.moveTo(x+10,31);c.lineTo(x+14,36);c.lineTo(x+22,25);c.stroke()}
      }
    });
    $('extras').replaceChildren();
    if(g.keys)extra(t('keys',{n:k,m:g.keys.length}),()=>P.key(15,18,.7),k+'/'+g.keys.length);
    if(g.levers)extra(t(moon?'moon':'sun'),()=>P.mode(16,18,moon,.94));
    if(!g.keys&&!g.levers)extra(t('stars',{n:total(),m:54}),()=>P.star(16,17,.87,true),total()+' / 54');
    const hint=warning||(tip?'follow':reverse&&shown.length===1?'valve':g.keys&&k<g.keys.length?'key':g.levers?'gate':route.length===1&&index===0?'first':index===1?'ice':f<2?'food':'ready');
    const text=t(hint);
    if($('guide').textContent!==text)$('guide').textContent=text;
    $('guide').className=warning?'warn':'';
    const opts=K.options(g,route).map(n=>t('directions').split(' ')[direction(route.at(-1),n)]);
    canvas.setAttribute('aria-label',[t('title'),levelName(),fish,t('moves',{n:route.length-1}),...opts].join(' · '));
  }
  function direction(a,bid){
    const n=b.nodes[a],m=b.nodes[bid];return m.y<n.y?0:m.y>n.y?1:m.x<n.x?2:3;
  }
  function draw(){
    const tt=reduced.matches ? .75 : clock;
    const current=segment?.path||preview?.path||shown;
    if(!drop)drop=b.flow(current,segment?.p??preview?.p??1,result==='win'?Math.min(1,arrival/.36):0);
    P.setup(ctx);
    ctx.clearRect(0,0,b.width,b.height);
    ctx.drawImage(paper,0,0,b.width,b.height);
    const node=c=>b.nodes[c],goal=node(g.goal);
    const moon=count(g.levers)%2;
    for(const n of Object.values(b.nodes)){
      const {id,x,y}=n;
      if(shown.includes(id)){
        if(id!==shown.at(-1))P.frozen(x,y);
        continue
      }
      if(g.fish.includes(id))P.fish(x,y+Math.sin(tt*3+x)*1.5,1.02);
      if(g.keys.includes(id))P.key(x,y);
      if(g.levers.includes(id))P.device(x,y,!moon,false,true);
      if((g.sun+g.moon).includes(id))P.device(x,y,g.moon.includes(id),(moon?g.sun:g.moon).includes(id),false);
    }
    for(const [a,b] of g.valves){
      if(!shown.includes(a)||!shown.includes(b))P.arrow(node(a),node(b),'#b26923',0);
    }
    if(count(g.keys)<g.keys.length)P.lock(goal.x,goal.y+19);
    else P.glitter(goal.x+24,goal.y-23,7+2*Math.sin(tt*4),'#fffef2');
    P.cat(b,drop,tt,result,shown.length===1&&!segment&&!preview,result==='win'&&arrival>.2);
    if(result==='win'&&!reduced.matches){
      for(let j=0;j<9;j++){
        const a=j*Math.PI*2/9,r=50+arrival*31;
        P.glitter(goal.x+Math.cos(a)*r,goal.y+Math.sin(a)*r,Math.sin(Math.min(1,arrival)*Math.PI)*9,j%2?'#d48c35':'#ffc954')
      }
    }

    if(tip)for(let i=1;i<tip.length;i++)P.arrow(node(tip[i-1]),node(tip[i]),'#41755b',tt);
    else if(!reverse&&index===0&&route.length===1&&!segment&&!preview)P.arrow(node(g.start),node(g.nodes[g.start].adj[0]),'#58865e',tt);
    if(route.length>shown.length+1){
      for(let j=shown.length;j<route.length;j++){
        const n=node(route[j-1]),m=node(route[j]);
        P.oval((n.x+m.x)/2,(n.y+m.y)/2,5,5,'#7b6948','#fff7dd',1.5)
      }
    }
    if(pulse&&!reduced.matches){
      const n=node(pulse.id),f=(clock-pulse.t)/.55;
      if(f<1)for(let j=0;j<7;j++){
        const a=j*Math.PI*2/7,r=34+f*25;
        P.glitter(n.x+Math.cos(a)*r,n.y+Math.sin(a)*r,(1-f)*8,j%2?'#d58b32':'#fff9ce')
      }
    }
  }

  let idle=0;
  reduced.addEventListener('change',start);
  function start(){
    clearTimeout(idle);
    if(!raf&&!document.hidden&&!view)raf=requestAnimationFrame(tick)
  }
  function tick(time){
    raf=0;if(view||document.hidden)return;
    const dt=Math.min(.05,Math.max(0,(time-(lastTime||time))/1000));
    lastTime=time;
    clock+=dt;
    if(warning&&clock>warnTime){warning='';status()}
    if(preview&&pointer===null){
      preview.p-=dt*4;
      if(preview.p<=0)preview=null;
      drop=null;
    }
    if(!segment&&shown!==route){
      const back=!route.startsWith(shown);
      const path=back?shown:route.slice(0,shown.length+1);
      segment={path,back,p:back?1:preview?.path===path?preview.p:0};
      preview=null;
    }
    if(segment){
      const speed=reduced.matches?11:Math.min(11,4.8+Math.max(0,route.length-shown.length-1)*1.35);
      segment.p+=dt*speed*(segment.back?-1:1);drop=null;
      if(segment.p<=0&&segment.back||segment.p>=1&&!segment.back){
        shown=segment.back?shown.slice(0,-1):segment.path;
        if(!segment.back&&(g.fish+g.keys+g.levers).includes(shown.at(-1)))pulse={id:shown.at(-1),t:clock};
        segment=null;status();
      }
    }
    if(!segment&&shown===route){
      if(!result&&(shown.endsWith(g.goal)||!K.options(g,shown).length)){
        result=shown.endsWith(g.goal)?'win':'sad';cancelPointer();arrival=0;
        if(result==='win'){
          record[index]=Math.max(record[index],count(g.fish)+1);
          if(count(g.fish)===2&&(!bestRoute[index]||shown.length<bestRoute[index].length))bestRoute[index]=shown
        }
        persist();status()
      }
      if(result){
        arrival+=dt;if(result==='win'&&arrival<.43)drop=null;
        if(arrival>(result==='win'?1.16:.48)){draw();open(result);return}
      }
    }
    draw();
    if(segment||shown!==route||result||preview)start();
    else if(!reduced.matches||warning)idle=setTimeout(start,39);
    else lastTime=0;
  }
  function warn(key){
    warning=key;warnTime=clock+2.8;tip='';status();start()
  }
  function add(id){
    if(!id||result||view||route.endsWith(g.goal))return false;
    const why=K.block(g,route,id);
    if(why){warn(why);return false}
    route+=id;tip=warning='';status();persist();start();return true
  }
  function undo(){
    cancelPointer();hide();
    if(route.length<=1)return;
    route=route.slice(0,-1);tip=warning=result='';arrival=0;
    if(segment&&!segment.back&&!route.startsWith(segment.path))segment.back=true;
    persist();status();start()
  }
  function hint(){
    if(result)return;
    const s=K.solve(g,route);
    if(s.stars!==2){warn('backtrack');return}
    const n=route.length-1;
    tip=tip?'':s.best.slice(n,n+3);warning='';status();start()
  }
  function pos(e){
    const r=canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left)*b.width/r.width,y:(e.clientY-r.top)*b.height/r.height}
  }
  function steer(p,tap){
    if(result||view||route.endsWith(g.goal))return;
    for(let k=0;k<6;k++){
      const a=b.nodes[route.at(-1)],dx=p.x-a.x,dy=p.y-a.y;
      const far=Math.max(Math.abs(dx),Math.abs(dy)),off=Math.min(Math.abs(dx),Math.abs(dy));
      const dir=Math.abs(dx)>Math.abs(dy)?(dx<0?2:3):(dy<0?0:1);
      const id=g.nodes[a.id].adj.find(id=>direction(a.id,id)===dir);
      if(far<56||off>51){
        if(tap&&off>55)warn('wall');
        // A short tug deforms the droplet but never consumes the junction.
        if(!tap&&!segment&&shown===route){
          preview=id&&far>12&&off<31&&!K.block(g,route,id)
            ?{path:route+id,p:far/108}:null;
          drop=null;start()
        }
        break
      }
      if(!id){if(tap&&!k)warn('wall');break}
      if(!add(id))break;
      if(far<164)break
    }
  }
  function cancelPointer(){
    if(pointer!==null&&canvas.hasPointerCapture(pointer))canvas.releasePointerCapture(pointer);
    pointer=null;
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||pointer!==null||e.button!==0||view||result)return;
    pointer=e.pointerId;canvas.setPointerCapture(pointer);steer(pos(e),true)
  };
  canvas.onpointermove=e=>{if(e.pointerId===pointer)steer(pos(e),false)};
  canvas.onpointerup=e=>{if(e.pointerId===pointer){steer(pos(e),false);cancelPointer()}};
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(e.pointerId===pointer)pointer=null};
  canvas.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const d=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].indexOf(e.key);
    if(d>=0){
      e.preventDefault();if(e.repeat||result)return;
      const a=route.at(-1),id=g.nodes[a].adj.find(id=>direction(a,id)===d);
      if(id)add(id);else warn('wall')
    }else if(e.key==='Backspace'){e.preventDefault();undo()}
  };
  function hide(){
    if(view){
      view='';dialog.close();lastTime=0;
      focusBefore?.focus({preventScroll:true});start()
    }
  }
  function dismiss(){
    if(result===view)reset();else if(result)open(result);else hide()
  }
  function open(key){
    cancelPointer();if(!view)focusBefore=document.activeElement;
    view=key;
    const content=$('content'),actions=$('actions');
    content.replaceChildren();actions.replaceChildren();
    const title=key==='win'&&record.every(Boolean)?'all':key;
    $('heading').textContent=t(title);
    const closeLabel=key===result?'reset':'close';
    $('close').setAttribute('aria-label',t(closeLabel));$('close').title=t(closeLabel);
    $('close').querySelector('use').setAttribute('href',key===result?'#redo':'#cross');
    const action=(name,fn)=>{
      const el=element('button',t(name));el.onclick=fn;el.dataset.action=name;actions.append(el)
    };
    const icon=(name,fn)=>{
      const row=element('div');row.className='rule';
      row.append(mini(element('canvas'),54,48,fn),element('span',t(name)));content.append(row)
    };
    if(key==='select'){
      content.append(element('p',stars(total(),54)));
      const grid=element('div');grid.className='levels';
      record.forEach((n,i)=>{
        const button=element('button',String(i+1).padStart(2,'0'));
        button.setAttribute('aria-label',levelName(i)+' · '+stars(n)+(bestRoute[i]?' · '+target(i):''));
        if(bestRoute[i]){
          button.title=target(i);
          if(bestRoute[i].length-1===par(i))button.className='gold'
        }
        if(i===index)button.setAttribute('aria-current','true');
        button.append(mini(element('canvas'),96,30,()=>{for(let r=0;r<3;r++)P.star(16+32*r,14,.99,r<n)}));
        button.onclick=()=>reset(i);grid.append(button)
      });
      content.append(grid);
      action(reverse?'outward':'return',()=>reset(index,null,!reverse));
    }else if(key==='help'){
      icon('controls',()=>P.face(27,27,.57,.7,0,0,0,''));
      icon('goal',()=>{P.paw(16,29,.84,'#d39154');P.fish(39,16,.65)});
      icon('ice',()=>P.frozen(27,24));
      icon('key',()=>P.key(27,24));
      icon('gate',()=>{P.device(25,24,true,false,true)});
      icon('valve',()=>P.arrow({x:8,y:24},{x:46,y:24},'#b26923',0));
      action('resume',hide)
    }else{
      const won=key==='win',n=won?count(g.fish)+1:record[index];
      const badge=mini(element('canvas'),286,won?141:94,c=>{
        c.translate(143,48);
        P.oval(0,28,60,10,'#ca90552b');
        P.oval(0,0,42,33,'#ffbc54','#a76132',1.7);
        P.face(0,0,1,.7,0,0,0,key);
        if(won){
          P.glitter(-66,-12,10,'#f5af45');P.glitter(60,8,6,'#f5af45');
          for(let j=0;j<3;j++)P.star((j-1)*50,j===1?63:67,j===1?1.65:1.3,j<n)
        }
      });
      if(won){badge.setAttribute('role','img');badge.setAttribute('aria-label',stars(n))}
      content.append(badge,element('p',key==='sad'?t('why'):levelName()+' · '+t('fish',{n:count(g.fish)})+' · '+t('moves',{n:shown.length-1})));
      if(won&&n<3)content.append(element('p',t('food')));
      if(won&&n===3||key==='pause'){
        const line=element('p',won&&shown.length-1===par(index)?t('perfect'):target(index));
        line.className='target';content.append(line)
      }
      if(key==='pause')action('select',()=>open('select'));
      if(won&&!reverse)action('return',()=>reset(index,null,true));
      if(won&&index<17)action('select',()=>open('select'));
      action('reset',()=>reset());
      if(won){
        if(index===17)action('select',()=>open('select'));else action('next',()=>reset(index+1))
      }else if(key==='sad')action('undo',undo);
      else action('resume',hide)
    }
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    (key==='help'?$('close'):actions.lastElementChild||content.querySelector('[aria-current]')||$('close')).focus({preventScroll:true})
  }
  // Chrome can swallow the first compatibility click right after a fast
  // canvas drag. Claim only a stationary single touch on a toolbar button.
  for(const button of document.querySelectorAll('main button')){
    let tap;
    button.addEventListener('touchstart',e=>{
      tap=e.touches.length===1&&!button.disabled?e.touches[0]:null;
    },{passive:true});
    button.addEventListener('touchcancel',()=>{tap=null});
    button.addEventListener('touchmove',e=>{
      const q=e.touches[0];
      if(tap&&(e.touches.length!==1||Math.hypot(q.clientX-tap.clientX,q.clientY-tap.clientY)>12))tap=null;
    },{passive:true});
    button.addEventListener('touchend',e=>{
      const p=tap,q=e.changedTouches[0];tap=null;
      if(!p||!e.cancelable||e.touches.length||p.identifier!==q.identifier||button.disabled)return;
      if(!button.contains(document.elementFromPoint(q.clientX,q.clientY)))return;
      e.preventDefault();button.click()
    },{passive:false});
  }
  $('hint').onclick=hint;$('undo').onclick=undo;$('reset').onclick=()=>reset();
  for(const key of ['select','help','pause'])$(key).onclick=()=>{if(!result)open(key)};
  $('close').onclick=dismiss;
  dialog.oncancel=e=>{e.preventDefault();if(!result||result!==view)dismiss()};
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!view&&!result){e.preventDefault();open('pause')}});
  window.addEventListener('boopland:languagechange',()=>{status();if(view)open(view)});
  window.addEventListener('pagehide',()=>{cancelPointer();persist()});
  function suspend(){
    cancelPointer();persist();
    if(!view&&!result&&route.length>1)open('pause');
  }
  window.addEventListener('blur',()=>{if(pointer!==null||segment||shown!==route)suspend()});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)suspend();
    else{lastTime=0;start()}
  });
  const path=restore();reset(window.BooplandFeed?.pick(record.length) ?? index,path);
  new ResizeObserver(resize).observe(stage);
})();