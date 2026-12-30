(()=>{
  'use strict';
  const $=s=>document.querySelector(s), t=(key,args)=>BooplandI18n.t('quilt.'+key,args);
  const F=Fabric,L=Loom, board=$('#board'),rack=[...document.querySelectorAll('#rack button')];
  const dialog=$('dialog'),lift=$('#lift'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland.quilt-patches.v1';
  function valid(s,id){
    const array=(a,max)=>Array.isArray(a)&&a.length===64&&a.every(v=>Number.isInteger(v)&&v>=0&&v<=max);
    return s&&s.level===id&&array(s.board,6)&&Array.isArray(s.stitches)&&s.stitches.length===64&&array(s.goals,4)&&Array.isArray(s.tray)&&s.tray.length===3&&
      s.tray.some(Boolean)&&s.tray.every(p=>!p||Number.isInteger(p.id)&&L.shapes[p.id]&&Number.isInteger(p.c)&&p.c>0&&p.c<=6)&&
      ['score','moves','chain','peak','lines','cross','swaps','charge','seed'].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0);
  }
  if(!window.BooplandProgress||!window.BooplandBook)return;
  const archive=window.BooplandBook({pages:['games'],records:{orders:'min'},merge(next,other){
    if(Number.isSafeInteger(other.best)&&other.best>0)next.best=Math.max(next.best,other.best);
  }});
  let unsaved=false;
  function load(){
    const book={mode:0,best:0,orders:Array(24).fill(0),games:{}};
    try{
      const data=JSON.parse(archive.getItem(key));
      if(Number.isSafeInteger(data?.best)&&data.best>0)book.best=data.best;
      if(Array.isArray(data?.orders)&&data.orders.length===24&&data.orders.every(n=>Number.isInteger(n)&&n>=0))book.orders=data.orders;
      for(let i=0;i<=24;i++){
        const g=data?.games?.[i];
        if(valid(g?.now,i))book.games[i]={now:g.now,last:valid(g.last,i)?g.last:null,record:!!g.record};
      }
      if(Number.isInteger(data?.mode)&&book.games[data.mode])book.mode=data.mode;
    }catch{unsaved=true}
    return book;
  }
  const book=load();
  function readOrders(){
    if(unsaved)return;
    const latest=load();
    if(!unsaved){book.games=latest.games;book.orders=latest.orders;book.best=latest.best;}
  }
  const save=()=>{
    book.games[book.mode]=game;
    try{archive.setItem(key,JSON.stringify(book));unsaved=false}catch{unsaved=true}
  };
  let game,s,phase,selected=-1,target=null,drag=null,modal='',statusTimer,winTimer,raf,base;
  function canvas(a,w,h=w,ratio=Math.min(devicePixelRatio,2.5)){
    const ww=Math.round(w*ratio),hh=Math.round(h*ratio);
    if(a.width!==ww||a.height!==hh){a.width=ww;a.height=hh}
    const c=a.getContext('2d');
    c.setTransform(ww/w,0,0,hh/h,0,0);c.clearRect(0,0,w,h);
    c.lineCap=c.lineJoin='round';c.imageSmoothingQuality='high';return c;
  }
  document.body.style.backgroundImage='url('+F.paper().toDataURL()+')';
  F.logo(canvas($('#logo'),146,86,2));
  F.sewing(canvas($('#sewing'),380,110,2));
  const cloth=F.backing();
  const point=i=>[32+i%8*100,32+(i>>3)*100];
  function marker(c,i,g){
    const [x,y]=point(i);
    F.button(c,x+50,y+50,64,g,g===1?.28:0);
  }
  function build(){
    const side=Math.round(Math.min(1450,board.clientWidth*Math.min(devicePixelRatio,2.5)))||864;
    base=F.surface(side);const c=canvas(base,864,864,side/864);
    c.drawImage(cloth,0,0,864,864);
    s.board.forEach((v,i)=>{if(v)F.tile(c,...point(i),100,v,s.stitches[i])});
    s.goals.forEach((g,i)=>{if(g)marker(c,i,g)});
  }
  function patch(c,p,x,y,d){
    L.shapes[p.id].cells.forEach((k,j)=>F.tile(c,x+k%8*d,y+(k>>3)*d,d,p.c,j%3===0));
  }
  function tray(){
    rack.forEach((btn,j)=>{
      const p=s.tray[j],a=btn.firstChild;
      btn.setAttribute('aria-label',t('slot',{n:j+1}));
      btn.setAttribute('aria-pressed',String(selected===j));
      const options=L.rotations(s,p);
      btn.classList.toggle('turnable',options.length>0);
      if(options.length)btn.setAttribute('aria-label',t('slot',{n:j+1})+' · '+t('rotate'));
      btn.disabled=!p||!L.possible(s.board,p.id)&&!options.length||phase!=='play';
      const w=a.clientWidth,h=a.clientHeight;
      const c=canvas(a,w||1,h||1);
      if(!p){
        F.path(c,'M'+(w/2-9)+' '+h/2+'l7 7 13 -14',null,'#98a384',3);
        return;
      }
      const sh=L.shapes[p.id],d=Math.min((w-14)/Math.max(2.65,sh.w),(h-14)/Math.max(2.65,sh.h));
      patch(c,p,(w-sh.w*d)/2,(h-sh.h*d)/2,d);
    });
  }
  function seam(c,a,row,color,width,dashed){
    c.save();if(!row)c.transform(0,1,1,0,0,0);
    if(dashed)c.setLineDash([12,9]);
    F.path(c,'M34 '+(82+a*100)+'h795',null,color,width);c.restore();
  }
  function render(){
    const c=canvas(board,864,864,base.width/864);c.drawImage(base,0,0,864,864);
    const guide=s.moves===0&&s.level<2&&selected<=0&&!target&&s.tray[0]?.id===1&&s.swaps===2;
    const aim=guide?{i:s.first,slot:0,ghost:true}:target;
    if(!aim)return;
    const {i,slot,ghost}=aim,p=s.tray[slot],ok=L.fits(s.board,p.id,i%8,i>>3);
    if(ok&&!ghost){
      const r=L.simulate(s,p,i);
      for(const [j] of r.removed){
        F.box(c,...point(j),100,100,9,'#ffdf5780','#fff8b1',4);
      }
      for(const [lines,row] of [[r.rows,true],[r.cols,false]])for(const a of lines){
        seam(c,a,row,'#fffbce',11,false);seam(c,a,row,'#b3722c',4,true);
      }
      r.hits.forEach(k=>{const [x,y]=point(k);F.oval(c,x+50,y+50,39,39,null,'white',5)});
    }
    const [u,v]=point(i);
    for(const k of L.shapes[p.id].cells){
      const x=u+k%8*100,y=v+(k>>3)*100;
      c.save();
      if(ok&&!ghost){
        c.globalAlpha=.83;F.tile(c,x,y,100,p.c,L.shapes[p.id].cells.indexOf(k)%3===0);c.globalAlpha=1;
        F.box(c,x+2,y+2,96,96,13,null,'#375636',5);
      }else{
        c.setLineDash([12,8]);
        F.box(c,x+6,y+6,88,88,12,ok?'#f4ba6666':'#bd443b69',ok?'#bb6542':'#972e27',5);
        c.setLineDash([]);
        if(!ok)F.path(c,'M'+(x+35)+' '+(y+35)+'l30 30m-30 0l30 -30',null,'#fff4dd',8);
      }
      c.restore();if(s.goals[i+k])marker(c,i+k,s.goals[i+k]);
    }
  }
  function stopEffect(){
    cancelAnimationFrame(raf);const a=$('#effects');
    a.getContext('2d').clearRect(0,0,a.width,a.height);
  }
  function animate(r,placed,i){
    stopEffect();
    if(reduced.matches)return;
    const start=performance.now(),duration=r.n?590:195;
    const c=canvas($('#effects'),864,864,base.width/864);
    function frame(now){
      const t=Math.min(1,(now-start)/duration);
      c.clearRect(0,0,864,864);
      if(t>=1)return;
      if(!r.n){
        const bounce=1+.08*Math.sin(t*Math.PI);
        for(const k of L.shapes[placed.id].cells){
          F.tile(c,...point(k+i),100,placed.c,s.stitches[k+i],bounce);
          if(s.goals[i+k])marker(c,i+k,s.goals[i+k]);
        }
      }else{
        for(const [j,v,stitched] of r.removed){
          const [x,y]=point(j);
          const u=Math.min(1,Math.max(0,(t-.035*((j%8)+(j>>3)))*2.8));
          if(u<1){
            c.globalAlpha=1-u*u;
            F.tile(c,x,y,100,v,stitched,1-u*u);
            F.box(c,x+4,y+4,92,92,10,'#ffe79766',null);
          }
          c.globalAlpha=1;
          if(r.hits.includes(j)&&!s.goals[j]){c.globalAlpha=1-t;F.button(c,x+50,y+50-90*t,60-22*t,1,t*3);c.globalAlpha=1}
          for(let n=0;n<3;n++){
            const z=(n*2.09+j*1.8),d=Math.sin(u*1.55)*55;
            F.setup(c,x+50+Math.cos(z)*d,y+50+Math.sin(z)*d+80*t*t-44*t,Math.sin(Math.PI*t),z+t*3);
            F.box(c,-5,-10,10,20,4,n===0?'#ffe38e':F.swatches[v][0],null);c.restore();
          }
        }
        for(const [lines,row] of [[r.rows,true],[r.cols,false]])for(const a of lines){
          c.save();if(!row)c.transform(0,1,1,0,0,0);
          c.globalAlpha=Math.max(0,1-t*t*1.6);
          const w=Math.min(790,1550*t);
          c.setLineDash([12,10]);
          F.path(c,'M36 '+(82+a*100)+'h'+w,null,'#ad5b33',5);c.setLineDash([]);
          F.path(c,'M'+(36+w)+' '+(82+a*100)+'l-48 -4l-16 4 15 4Z','#fff7cd','#6a624c',2);
          c.restore();
        }
      }
      raf=requestAnimationFrame(frame);
    }
    raf=requestAnimationFrame(frame);
  }
  function defaultText(){
    if(phase!=='play')return t(phase);
    if(selected!==-1)return t(L.rotations(s,s.tray[selected]).length?'turnTip':'tap');
    if(s.level)return t(s.goals.includes(3)||s.goals.includes(4)?'direction':s.goals.includes(2)?'twice':'seek');
    return t(s.moves===0?'intro':s.moves<3?'next':s.chain?'chain':'build')+(s.chain&&s.moves>=3?' ×'+s.chain:'');
  }
  function status(msg,delay=0){
    clearTimeout(statusTimer);
    const value=msg||defaultText();
    if($('#status').textContent!==value)$('#status').textContent=value;
    $('#status').classList.toggle('accent',!!msg||phase!=='play');
    if(delay)statusTimer=setTimeout(()=>status(),delay);
  }
  const remaining=()=>s.goals.filter(Boolean).length;
  const progress=()=>{const n=L.patterns[s.level-1].goals.filter(Boolean).length;return (n-remaining())+'/'+n};
  function update(){
    const id=s.level;
    $('#endless').classList.toggle('active',!id);
    $('#orders').classList.toggle('active',!!id);
    $('#orderName').textContent=t('orders')+(id?' '+id:'');
    const stats=id?[['buttons',progress()],['moves',L.limits[id-1]-s.moves],['score',s.score]]:
      [['score',s.score],['best',book.best],['lines',s.lines]];
    $('#design').hidden=!id;
    if(id)F.sample(canvas($('#design'),80,80,2),id-1,s.goals);
    stats.forEach(([name,v],i)=>{
      $('#key'+(i+1)).textContent=t(name);$('#val'+(i+1)).textContent=v;
    });
    $('#revert').disabled=!game.last||phase==='won';
    $('#trade').disabled=!s.swaps||!['play','stuck'].includes(phase);
    $('#trade').classList.toggle('alert',phase==='stuck');
    $('#trade b').textContent=s.swaps;
    $('#trade i').style.width=(s.charge*80/2)+'%';
    $('#tip').disabled=phase!=='play';
    build();tray();render();status();
  }
  function cancel(){
    drag=null;lift.style.display='none';target=null;selected=-1;
  }
  function refresh(){
    cancel();clearTimeout(winTimer);s=game.now;phase=L.state(s);
    save();update();
    if(!['play','stuck'].includes(phase))winTimer=setTimeout(()=>{if(!modal)show('result')},reduced.matches?120:630);
  }
  function open(id,fresh=false){
    readOrders();
    close();stopEffect();
    if(fresh||!book.games[id])book.games[id]={now:L.start(id,undefined,fresh),last:null,record:false};
    game=book.games[id];book.mode=id;refresh();
  }
  function put(slot,i){
    if(phase!=='play')return;
    const prev=JSON.parse(JSON.stringify(s)),p=s.tray[slot],r=L.place(s,slot,i);
    if(!r){target=null;render();status(t('invalid'),1100);return}
    game.last=prev;
    if(!s.level&&s.score>book.best){game.record=true;book.best=s.score}
    if(s.level&&!remaining())book.orders[s.level-1]=Math.min(s.moves,book.orders[s.level-1]||Infinity);
    refresh();animate(r,p,i);
    if(phase!=='play')return;
    const notice=[r.cross?t('cross'):r.n>1?t('lines')+' ×'+r.n:'',s.chain>1?t('chain')+' ×'+s.chain:'','+'+r.gain,s.swaps>prev.swaps?t('swap')+' +1':''];
    status(notice.filter(Boolean).join('   '),r.n?1500:580);
  }
  function undo(){
    if(!game.last||phase==='won')return;
    close();stopEffect();game.now=game.last;game.last=null;refresh();
  }
  function swap(){
    if($('#trade').disabled)return;
    stopEffect();game.last=JSON.parse(JSON.stringify(s));L.swap(s);refresh();
    giveHint();
  }
  function giveHint(){
    if(phase!=='play'||drag)return;
    const h=L.hint(s);
    if(!h){
      selected=s.tray.findIndex(p=>L.rotations(s,p).length);
      if(selected>=0)show('rotate');
      return;
    }
    selected=h.slot;target=h;tray();render();status(t('tap'));
  }
  function aim(e,touch=false){
    const rect=board.getBoundingClientRect(),d=rect.width/8.64,sh=L.shapes[s.tray[selected].id];
    const x=(e.clientX-rect.left)/d-.32,y=(e.clientY-rect.top)/d-.32-(touch?Math.min(.66,(innerHeight-rect.bottom)/d+.36):0);
    if(x<-.26||x>8.26||y<-.28||y>8.28)return null;
    // The pointer aims at the centre. At cell boundaries favour the nearest legal fit.
    const a=Math.min(8-sh.w,Math.max(0,x-sh.w/2)),b=Math.min(8-sh.h,Math.max(0,y-sh.h/2));
    let i=Math.round(a)+Math.round(b)*8,min=.71;
    for(let v=Math.floor(b);v<=Math.ceil(b);v++)for(let u=Math.floor(a);u<=Math.ceil(a);u++){
      const distance=(v-b)**2+(u-a)**2;
      if(distance<=min&&L.fits(s.board,sh.id,u,v)){min=distance;i=u+v*8}
    }
    return {slot:selected,i};
  }
  function preview(){
    render();
    if(target){
      const {slot,i}=target,p=s.tray[slot];
      if(!L.fits(s.board,p.id,i%8,i>>3)){status(t('invalid'));return}
      const r=L.simulate(s,p,i);
      if(r.n){
        const score=r.cross?t('cross'):t('lines')+' ×'+r.n;
        status(score+'   +'+r.gain+(r.hits.length?'   ·   '+t('buttons')+' ×'+r.hits.length:''));
        return;
      }
    }
    status();
  }
  function choose(j,keyboard=false){
    if(rack[j].disabled)return;
    cancel();selected=j;
    if(keyboard){
      target=L.hint(s,j);
      if(!target&&L.rotations(s,s.tray[j]).length){show('rotate');return;}
      board.focus({preventScroll:true});
    }
    tray();preview();
  }
  function move(e){
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
    drag.moved=true;
    const touch=e.pointerType==='touch'&&!drag.onBoard;
    const next=aim(e,touch);
    if(next&&target?.i===next.i)return;
    target=next;
    lift.style.display=target?'none':'block';
    lift.style.transform='translate('+(e.clientX-lift.offsetWidth/2)+'px,'+(e.clientY-lift.offsetHeight/2-(touch?42:0))+'px)';
    preview();
  }
  function startDrag(e,j,onBoard=false){
    if(drag||e.button!==0||phase!=='play'||rack[j]?.disabled)return;
    if(j<0){status(t('choose'),1100);return}
    e.preventDefault();
    const again=selected===j;
    if(!again)choose(j);
    stopEffect();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,onBoard,again};
    e.currentTarget.setPointerCapture(e.pointerId);
    const p=s.tray[j],sh=L.shapes[p.id],d=board.clientWidth/8.64;
    lift.style.width=sh.w*d+'px';lift.style.height=sh.h*d+'px';
    patch(canvas(lift,sh.w*d,sh.h*d),p,0,0,d);
    if(onBoard){target=aim(e);preview()}
  }
  function finish(e){
    if(!drag||drag.id!==e.pointerId)return;
    move(e);
    const place=drag.onBoard||drag.moved;
    const turn=!place&&(drag.again||!L.possible(s.board,s.tray[selected].id))&&L.rotations(s,s.tray[selected]).length;
    drag=null;lift.style.display='none';
    if(turn){show('rotate');return;}
    if(place&&target)put(selected,target.i);
    else if(place){target=null;render();status()}
  }
  rack.forEach((el,j)=>{
    el.onpointerdown=e=>startDrag(e,j);
    el.onclick=e=>{if(e.detail===0)choose(j,true)};
  });
  board.onpointerdown=e=>{
    if(!['play','stuck'].includes(phase))show('result');
    else startDrag(e,selected,true);
  };
  board.onpointermove=e=>{
    if(!drag&&selected>=0&&e.pointerType==='mouse'){
      const next=aim(e);
      if(next?.i!==target?.i){target=next;preview()}
    }
  };
  board.onpointerleave=()=>{if(!drag&&target){target=null;preview()}};
  window.addEventListener('pointermove',move);
  window.addEventListener('pointerup',finish);
  function abort(){
    if(!drag)return;
    cancel();tray();render();status();
  }
  window.addEventListener('pointercancel',abort);
  window.addEventListener('blur',abort);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){abort();stopEffect()}});
  window.addEventListener('keydown',e=>{
    if(modal||drag||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key.toLowerCase()==='r'&&selected>=0&&L.rotations(s,s.tray[selected]).length){e.preventDefault();show('rotate');return;}
    if(['1','2','3'].includes(e.key))choose(+e.key-1,true);
    if(e.key==='Escape'){cancel();tray();render();status()}
    if(document.activeElement!==board||selected<0)return;
    if(['Enter',' '].includes(e.key)&&target){e.preventDefault();put(selected,target.i);return}
    if(!e.key.startsWith('Arrow'))return;
    e.preventDefault();
    const sh=L.shapes[s.tray[selected].id],i=target?.i||0;
    const x=i%8+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),y=(i>>3)+(e.key==='ArrowDown')-(e.key==='ArrowUp');
    target={slot:selected,i:Math.max(0,Math.min(8-sh.w,x))+8*Math.max(0,Math.min(8-sh.h,y))};
    preview();
  });
  function close(){
    modal='';dialog.close();
  }
  function show(type){
    if(type==='orders')readOrders();
    abort();modal=type;
    const body=$('#content'),footer=$('#buttons');
    body.replaceChildren();footer.replaceChildren();
    const count=book.orders.filter(Boolean).length;
    body.classList.toggle('list',type==='orders');
    function add(where,tag,text='',name=''){
      const node=document.createElement(tag);where.append(node);node.textContent=text;node.className=name;
      return node;
    }
    function act(key,fn,primary=false){
      const b=add(footer,'button',t(key),primary?'primary':'');b.onclick=fn;
    }
    function heading(k,suffix=''){$('#heading').textContent=t(k)+suffix}
    if(type==='orders'){
      heading('orders','  '+count+'/24');
      for(let j=0;j<24;j++){
        const n=j+1,btn=add(body,'button','',(book.orders[j]?'done ':'')+(n===s.level?'current':''));
        const start=book.games[n]?.now.moves&&!book.orders[j];
        F.sample(canvas(add(btn,'canvas'),80,80,1.5),j);
        add(btn,'span',n+(book.orders[j]?' ✓':start?' ···':''));
        btn.title=book.orders[j]?t('orders')+' '+n+' · '+book.orders[j]+' ✓':t('orders')+' '+n;
        btn.onclick=()=>open(n,book.games[n]&&L.state(book.games[n].now)==='won');
      }
      act('endless',()=>open(0));act('resume',close,true);
    }else if(type==='rotate'){
      heading('rotate',' · '+s.swaps);
      add(body,'p',t('turnCost'));
      const p=s.tray[selected], row=add(body,'div','','turns');
      for(const {id,d,count} of L.rotations(s,p)){
        const b=add(row,'button');b.dataset.turn=d;
        const pen=canvas(add(b,'canvas'),88,88,2),{w,h}=L.shapes[id];
        const cell=76/Math.max(2.4,w,h);
        patch(pen,{id,c:p.c},44-cell*w/2,44-cell*h/2,cell);
        add(b,'b',d+'°');add(b,'span',t('places',{n:count}));
        b.onclick=()=>{
          const slot=selected,prev=JSON.parse(JSON.stringify(s));
          if(!L.rotate(s,slot,id))return;
          close();game.last=prev;refresh();choose(slot,true);
        };
      }
      act('resume',close);
    }else if(type==='help'){
      heading('help');
      for(const rule of ['placeRule','comboRule','taskRule']){
        const row=add(body,'p','','tip'),c=canvas(add(row,'canvas'),100,100,2);
        if(rule==='placeRule')patch(c,{id:6,c:1},4,4,46);
        if(rule==='comboRule'){
          [0,1,2].forEach(k=>{F.tile(c,k*32,32,32,2,false);F.tile(c,32,k*32,32,3,k===1)});
        }
        if(rule==='taskRule'){F.button(c,28,30,56,2);F.button(c,69,69,57,3)}
        add(row,'span',t(rule));
      }
      add(body,'p',t('turnTip')+' '+t('turnCost'));
      act('resume',close,true);
    }else if(type==='restart'){
      heading('restart');add(body,'p',t('confirm'));
      act('resume',close);act('restart',()=>open(s.level,true),true);
    }else{
      const won=phase==='won';
      heading(won&&count===24?'complete':phase);
      const art=add(body,'canvas');
      if(!s.level){
        const c=canvas(art,120,110,2);F.spool(c,50,55,1.15,-.35);F.flower(c,88,77,.83,.3);
        add(body,'strong',s.score);add(body,'p',t(game.record&&book.best===s.score?'record':'best')+'  '+book.best);
        add(body,'p',[['lines',s.lines],['cross',s.cross],['chain',s.peak]].map(([k,n])=>t(k).replace(/[！!]$/,'').trim()+' '+n).join(' · '));
      }else{
        F.sample(canvas(art,80,80,2),s.level-1,s.goals);
        add(body,'p',won?t('result',{n:s.moves,b:book.orders[s.level-1]}):t('buttons')+' '+progress());
      }
      if(won){
        act('orders',()=>show('orders'));act('again',()=>open(s.level,true));
        if(s.level<24)act('forward',()=>open(s.level+1,book.games[s.level+1]&&L.state(book.games[s.level+1].now)==='won'),true);
        else act('endless',()=>open(0),true);
      }else{
        if(game.last)act('undo',undo);
        act('review',close);act('again',()=>open(s.level,true),true);
      }
    }
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }
  dialog.oncancel=()=>{modal=''};
  $('#dismiss').onclick=close;
  $('#rules').onclick=()=>show('help');
  $('#orders').onclick=()=>show('orders');
  $('#endless').onclick=()=>open(0);
  $('#reset').onclick=()=>['limit','won','lost'].includes(phase)?open(s.level,true):show('restart');
  $('#revert').onclick=undo;$('#trade').onclick=swap;$('#tip').onclick=giveHint;
  window.addEventListener('boopland:languagechange',()=>{update();if(modal)show(modal)});
  open(window.BooplandFeed ? window.BooplandFeed.pick(book.orders.length) + 1 : book.mode);
  new ResizeObserver(()=>{abort();stopEffect();build();tray();render()}).observe($('main'));
})();
