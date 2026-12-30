(() => {
  'use strict';
  const localProgress = window.BooplandProgress({collection:{field:'album', limit:18, id:s=>s.seed, valid:s=>valid(s)}});
  const $=id=>document.getElementById(id);
  const game=$('desk'),ctx=game.getContext('2d'),dialog=document.querySelector('dialog');
  const A=WaxArt, t=(key,args)=>BooplandI18n.t('wax-letter.'+key,args);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const feed=window.BooplandFeed, key='boopland-wax-letter-v1';
  const themes=[
    [0,0,0,1,0],[1,3,0,5,0],[2,2,4,5,3],
    [3,5,1,2,1],[4,4,5,4,4],[5,1,3,2,3]
  ];
  function fresh(theme){
    const [stamp,paper,a,b,c]=themes[theme];
    return {theme,step:0,seed:Math.floor(Math.random()*99999)+1,stamp,paper,color:a,foil:0,
      beads:[[-33,10,a,.26],[3,-32,b,-.12],[29,20,c,.51]],strokes:[]};
  }
  const validIndex=n=>Number.isInteger(n)&&n>=0&&n<6;
  function valid(s){
    return s&&Number.isInteger(s.step)&&s.step>=0&&s.step<=4&&Number.isFinite(s.seed)&&
      [s.theme,s.stamp,s.paper,s.color,s.foil].every(validIndex)&&Array.isArray(s.beads)&&(!s.step||s.beads.length>0)&&
      s.beads.length<=14&&s.beads.every(b=>Array.isArray(b)&&b.length===4&&validIndex(b[2])&&b.every(Number.isFinite))&&
      (!s.pulls||Array.isArray(s.pulls)&&s.pulls.length<=8&&s.pulls.every(path=>
        Array.isArray(path)&&path.length>=4&&path.length<=36&&path.length%2===0&&path.every(v=>Number.isFinite(v)&&Math.abs(v)<=120)))&&
      Array.isArray(s.strokes)&&s.strokes.every(b=>Array.isArray(b)&&validIndex(b[0])&&b.length%2===1&&b.every(Number.isFinite));
  }
  let s=fresh(window.BooplandFeed?.pick(themes.length)??0),album=[],viewing=null;
  let temporary=false;
  try{
    const storage=window.BooplandFeed?.storage??localProgress;
    const data=JSON.parse(storage.getItem(key));
    if(valid(data?.draft))s=data.draft;
    if(Array.isArray(data?.album))album=data.album.filter(valid).slice(0,18);
  }catch{temporary=true;}
  function save(){
    try{
      const storage=window.BooplandFeed?.storage??localProgress;
      storage.setItem(key,JSON.stringify({album,draft:s}));
      temporary=false;
    }catch{temporary=true;}
  }
  const copy=v=>JSON.parse(JSON.stringify(v));
  const selected=['color','stamp','foil','paper'];
  const options=[];
  for(let i=0;i<6;i++){
    const b=document.createElement('button'),icon=A.surface(152);
    b.append(icon);b.onclick=()=>choose(i);$('options').append(b);options.push(b);
  }
  let marbling=false;
  let undo=[],gesture=null,meltAt=0,liftAt=0,fallAt=0,frame=0,light=0,tip=null;
  let dust=[],scale=1,ratio=1,width=1,height=1,zoomStart=0,zoomFrom=1,zoomTarget=1;
  const board=()=>viewing??s;
  const locked=()=>Boolean(meltAt||liftAt);
  const background=A.surface(200);
  background.getContext('2d').globalAlpha=.33;
  background.getContext('2d').drawImage(A.grain,0,0);
  document.body.style.backgroundImage='url('+background.toDataURL()+')';

  const tall=()=>height>width*1.05;
  function displayScale(){
    const step=board().step;
    if(tall())return Math.min(width/(step===2?343:446),height/(step===2?364:490),2.1);
    return Math.min(width/[607,607,367,595,595][step],height/[382,385,312,382,382][step],step===2?2.15:1.64);
  }
  function zoom(){
    zoomFrom=scale;zoomTarget=displayScale();zoomStart=motion.matches?0:performance.now();request();
  }
  function resize(){
    const rect=game.getBoundingClientRect();
    width=rect.width;height=rect.height;ratio=Math.min(2,window.devicePixelRatio||1);
    game.width=Math.round(width*ratio);game.height=Math.round(height*ratio);
    scale=zoomTarget=displayScale();zoomStart=0;
    // Resizing a canvas clears it immediately. Repaint before this frame is shown.
    cancelAnimationFrame(frame);frame=0;
    if(!document.hidden)draw(performance.now());
  }
  function language(){
    const state=board(),step=state.step;
    $('label').textContent=t('s'+step);
    $('go').firstElementChild.textContent=t(viewing?'return':'g'+step);
    $('hint').textContent=meltAt?t('melting'):gesture?.type==='stamp'?t('release'):step===1&&marbling?t('swirl'):t('h'+step);
    game.setAttribute('aria-label',$('hint').textContent);
    $('options').setAttribute('aria-label',$('label').textContent);
    if(step<4)options.forEach((b,i)=>{
      const text=t('opt'+step+i);b.title=text;b.setAttribute('aria-label',text);
    });
    if(step===4&&(temporary||feed)&&!viewing)$('hint').textContent=feed?.saveNote||t('temporary');
  }
  function update(){
    const state=board(),step=state.step;
    document.body.dataset.step=step;
    $('number').textContent=album.length||'';
    Array.from($('dots').children).forEach((d,i)=>d.className=i===step?'current':i<step?'past':'');
    $('prev').hidden=step===0||!!viewing;
    $('marble').hidden=step!==1;
    $('marble').disabled=locked();
    $('marble').setAttribute('aria-pressed',String(marbling));
    $('undo').hidden=step>2;
    $('undo').disabled=step===0?!undo.length&&!s.beads.length:step===1?!s.pulls?.length:!s.strokes.length;
    $('clear').hidden=step!==0;
    $('clear').disabled=!s.beads.length;
    $('full').hidden=step!==2;
    $('download').hidden=step!==4;
    $('options').hidden=step===4;
    $('go').disabled=locked()||(!step&&!s.beads.length);
    for(const id of ['prev','undo','clear','full','album'])if(locked())$(id).disabled=true;
    if(!locked())for(const id of ['prev','full','album'])$(id).disabled=false;
    if(step<4)options.forEach((b,i)=>{
      if(b.dataset.step!==String(step)){
        const c=b.firstElementChild.getContext('2d');c.clearRect(0,0,152,152);
        A.option(c,step,i);b.dataset.step=step;
      }
      b.disabled=locked();
      b.setAttribute('aria-pressed',String(state[selected[step]]===i));
    });
    language();request();
  }
  function moveTo(step){
    marbling=false;
    s.step=step;light=0;tip=null;gesture=null;fallAt=0;
    update();save();zoom();
  }
  function startPress(id){
    gesture={type:'stamp',id,started:performance.now(),held:true};
    language();request();
  }
  function release(){
    if(gesture?.type!=='stamp')return;
    gesture.held=false;request();
  }
  function next(){
    if(locked()||gesture)return;
    if(viewing){viewing=null;light=0;update();zoom();return;}
    if(s.step===0){
      if(!s.beads.length)return;
      meltAt=performance.now();fallAt=0;update();
    }else if(s.step===1){startPress(-1);release();}
    else if(s.step===2)moveTo(3);
    else if(s.step===3){
      s.step=4;
      if(album[0]?.seed===s.seed)album.shift();
      album.unshift(copy(s));album.length=Math.min(album.length,18);save();
      moveTo(4);sparkle(0,0,24,true);
    }else{
      s=fresh((s.theme+1)%themes.length);undo=[];moveTo(0);
    }
  }
  function nearer(){
    if(locked()||gesture||s.step<=0)return;
    moveTo(s.step-1);
  }
  function place(x,y){
    undo.push(s.beads.slice());if(undo.length>48)undo.shift();
    if(s.beads.length===14)s.beads.shift();
    if(x==null){
      let best=-1;
      // Drop into an open space so repeated color taps still show every bead.
      for(let i=0;i<32;i++){
        const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*81;
        const u=Math.cos(a)*r,v=Math.sin(a)*r;
        const gap=Math.min(53,...s.beads.map(b=>Math.hypot(b[0]-u,b[1]-v)));
        if(gap>best){best=gap;x=u;y=v;}
      }
    }
    const k=Math.min(1,83/Math.max(1,Math.hypot(x,y)));
    s.beads.push([Math.round(x*k),Math.round(y*k),s.color,(Math.random()-.5)*1.3]);
    fallAt=performance.now();s.strokes=[];update();save();
  }
  function choose(i){
    if(locked()||gesture||viewing)return;
    s[selected[s.step]]=i;
    if(s.step===0)place();
    else{update();save();}
  }
  $('prev').onclick=nearer;
  $('undo').onclick=()=>{
    if(locked()||gesture)return;
    if(s.step===0){
      if(undo.length)s.beads=undo.pop();
      else s.beads.pop();
    }else if(s.step===1)s.pulls?.pop();
    else if(s.step===2)s.strokes.pop();
    save();update();
  };
  $('clear').onclick=()=>{
    if(gesture)return;
    undo.push(s.beads);s.beads=[];s.strokes=[];save();update();
  };
  $('marble').onclick=()=>{
    if(locked()||gesture)return;
    marbling=!marbling;update();
  };
  function needle(path,x,y){
    const k=Math.min(1,109/Math.max(1,Math.hypot(x,y)*.93));
    x=Math.round(x*k);y=Math.round(y*k);
    if(path.length&&Math.hypot(x-path.at(-2),y-path.at(-1))<7)return;
    if(path.length>=36)path.splice(32,2);
    path.push(x,y);request();
  }
  function pull(path){
    if(path.length<4)return;
    s.pulls=[...(s.pulls||[]).slice(-7),path];
    save();update();
  }
  $('full').onclick=()=>{
    if(gesture)return;
    s.strokes.push([s.foil]);sparkle(0,0,14,true);save();update();
  };
  $('go').onclick=next;

  function sparkle(x,y,count,burst=false){
    if(motion.matches)return;
    for(let i=0;i<count;i++){
      const a=Math.random()*Math.PI*2,d=burst?85+Math.random()*50:Math.random()*22;
      dust.push({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,dx:Math.cos(a),dy:Math.sin(a),
        r:1+Math.random()*(burst?6:3),life:300+Math.random()*340,at:performance.now()});
    }
    if(dust.length>100)dust.splice(0,dust.length-100);
    request();
  }
  function brush(x,y){
    const stroke=s.strokes.at(-1);
    if(stroke.length===1||Math.hypot(stroke.at(-2)-x,stroke.at(-1)-y)>2){
      stroke.push(x,y);
      if(s.foil!==5&&Math.hypot(x,y)<113)sparkle(x,y,3);
    }
    tip={x,y};light=x;request();
  }
  function position(e){
    const rect=game.getBoundingClientRect();
    return [Math.round((e.clientX-rect.left-width/2)/scale),Math.round((e.clientY-rect.top-height/2)/scale)];
  }
  game.onpointerdown=e=>{
    if(e.button!==0||gesture||locked()||!e.isPrimary)return;
    const [x,y]=position(e),id=e.pointerId;
    game.setPointerCapture(id);
    const step=board().step;
    if(step===0){gesture={id,x,y,type:'bead'};place(x,y);}
    else if(step===1&&marbling){
      gesture={id,type:'needle',path:[]};needle(gesture.path,x,y);
    }else if(step===1)startPress(id);
    else if(step===2){
      gesture={id,type:'gild'};s.strokes.push([s.foil]);brush(x,y);update();
    }else{gesture={id,type:'shine'};light=x;request();}
  };
  game.onpointermove=e=>{
    if(gesture?.id!==e.pointerId)return;
    const [x,y]=position(e);
    if(gesture.type==='bead'&&Math.hypot(x-gesture.x,y-gesture.y)>36){
      gesture.x=x;gesture.y=y;place(x,y);
    }else if(gesture.type==='needle')needle(gesture.path,x,y);
    else if(gesture.type==='gild')brush(x,y);
    else if(gesture.type==='shine'){light=x;request();}
  };
  function end(e){
    if(gesture?.id!==e.pointerId)return;
    if(gesture.type==='needle'){
      if(e.type==='pointerup'){
        needle(gesture.path,...position(e));pull(gesture.path);
      }
      gesture=null;request();return;
    }
    if(gesture.type==='stamp')release();
    else{gesture=null;tip=null;save();request();}
  }
  game.onpointerup=game.onpointercancel=game.onlostpointercapture=end;
  game.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.repeat||!['Enter',' '].includes(e.key)||locked()||gesture)return;
    e.preventDefault();
    if(board().step===0)place();
    else if(board().step===1&&marbling){
      const y=-54+(s.pulls?.length||0)%4*36;
      pull([95,y,32,y+15,-32,y-15,-95,y]);
    }
    else if(board().step===1)next();
    else if(board().step===2)$('full').click();
    else{light=light>0?-50:50;request();}
  };
  game.oncontextmenu=e=>e.preventDefault();

  function request(){
    if(!frame&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  function draw(now){
    frame=0;
    const fx={light,tip,tall:tall()};
    const duration=n=>motion.matches?1:n;
    const amount=(start,n)=>Math.min(1,Math.max(0,(now-start)/duration(n)));
    if(meltAt){
      const f=amount(meltAt,780);
      if(f===1){meltAt=0;moveTo(1);}
      else{fx.melt=f*f*(3-2*f);request();}
    }
    if(gesture?.type==='stamp'){
      const p=amount(gesture.started,205);
      fx.press=.01+.99*(1-(1-p)**3);
      if(p<1||!gesture.held)request();
      if(!gesture.held&&p===1){
        liftAt=now;moveTo(2);sparkle(0,0,14,true);
      }
    }
    if(liftAt){
      fx.lift=1-amount(liftAt,280);
      if(!fx.lift){liftAt=0;update();}else request();
    }
    if(fallAt){fx.fall=(1-amount(fallAt,160))**2;if(fx.fall)request();else fallAt=0;}
    if(zoomStart){
      const p=amount(zoomStart,250);scale=zoomTarget+(zoomFrom-zoomTarget)*(1-p)**3;
      if(p===1)zoomStart=0;else request();
    }else scale=zoomTarget;
    ctx.resetTransform();ctx.clearRect(0,0,game.width,game.height);
    ctx.translate(game.width/2,game.height/2);ctx.scale(ratio*scale,ratio*scale);
    A.scene(ctx,board(),fx);
    if(gesture?.type==='needle'){
      const p=gesture.path;ctx.save();ctx.strokeStyle='#fff8d9';ctx.lineWidth=4;
      ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(p[0],p[1]);
      for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);
      ctx.stroke();ctx.restore();A.diamond(ctx,p.at(-2),p.at(-1),9,'#f9c965');
    }
    if(dust.length){
      dust=dust.filter(d=>now-d.at<d.life);
      for(const d of dust){
        const p=Math.max(0,(now-d.at)/d.life);
        ctx.globalAlpha=1-p;
        A.diamond(ctx,d.x+d.dx*16*p,d.y+(d.dy*17-17)*p,d.r*(1+p),'#fff3a4');
      }
      ctx.globalAlpha=1;request();
    }
  }
  const thumbnails=new WeakMap();
  let renderId=0;
  function renderBook(){
    const id=++renderId,pending=[];
    $('pages').replaceChildren();
    $('note').textContent=!album.length?[t('empty'),(feed??window.BooplandStorage)?.saveNote].filter(Boolean).join(' · '):feed?.saveNote||(temporary?t('temporary'):t('stored'));
    for(const [i,letter] of album.entries()){
      const b=document.createElement('button'),canvas=thumbnails.get(letter)||A.surface(350,221);
      if(!thumbnails.has(letter))pending.push(()=>{
        const c=canvas.getContext('2d');
        c.translate(175,110);c.scale(.568,.568);A.scene(c,copy(letter));
        thumbnails.set(letter,canvas);
      });
      b.append(canvas);b.setAttribute('aria-label',t('letter',{n:album.length-i}));
      b.onclick=()=>{dialog.close();viewing=letter;light=0;update();zoom();};$('pages').append(b);
    }
    // Spread the first opening of a full album over several frames.
    function drawNext(){
      if(id!==renderId||!dialog.open||!pending.length)return;
      pending.shift()();requestAnimationFrame(drawNext);
    }
    requestAnimationFrame(drawNext);
  }
  $('album').onclick=()=>{
    if(locked()||gesture)return;
    renderBook();dialog.showModal();
  };
  $('close').onclick=()=>dialog.close();
  dialog.onclick=e=>{
    const rect=dialog.getBoundingClientRect();
    if(e.target===dialog&&(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom))dialog.close();
  };
  $('download').onclick=()=>{
    const image=A.surface(1600,1040),c=image.getContext('2d');
    c.fillStyle='#fcf2df';c.fillRect(0,0,1600,1040);c.translate(800,520);c.scale(2.5,2.5);
    A.texture(c,.62);A.scene(c,board(),{light});
    const link=document.createElement('a');link.download='wax-letter-'+board().seed+'.png';
    link.href=image.toDataURL();link.click();
  };
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      if(gesture){tip=null;gesture=null;language();}
      cancelAnimationFrame(frame);frame=0;save();
    }else request();
  });
  window.addEventListener('boopland:languagechange',()=>{language();if(dialog.open)renderBook();});
  new ResizeObserver(resize).observe(game);
  update();resize();
})();
