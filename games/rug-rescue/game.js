// Charge by tracing a curve, then spend the lather by distance, not time.
function rugBrush() {
  let vx=0,vy=0,turn=0,travel=0,left=0;
  return (dx,dy)=>{
    const len=Math.hypot(dx,dy);
    left=Math.max(0,left-len);
    if(vx||vy){
      const a=Math.atan2(vx*dy-vy*dx,vx*dx+vy*dy);
      if(Math.abs(a)>2.2){turn=0;travel=0}
      else {
        if(travel+len>560){turn*=.8;travel*=.8}
        turn+=a;travel+=len;
        // Several tiny loops in one spot should not add up to a full sweep.
        if(Math.abs(turn)>Math.PI*2+.5){turn=travel=0;}
        else if(Math.abs(turn)>4.55&&travel>125){
          turn=travel=0;
          left=430;
        }
      }
    }
    vx=dx;vy=dy;
    return left/430;
  };
}

(() => {
  'use strict';
  const localProgress = window.BooplandProgress({
    merge(next, other, before) {
      if (!Array.isArray(other.book)) return;
      next.book.forEach((rug, i) => {
        const prior=restoreRug(other.book[i]);
        if (!prior) return;
        const done=prior.washes;
        if (JSON.stringify(rug)===JSON.stringify(before.book?.[i])) next.book[i]=prior;
        else if (done>rug.washes) {
          // Keep the last completed rug until the player starts another wash.
          if (prior.stage === 3 && !rug.strokes.length && rug.stage === 0) next.book[i] = prior;
          else rug.washes = done;
        }
      });
    }
  });
  const $=id=>document.getElementById(id), board=$('board'), rug=$('rug'), hand=$('hand');
  const g=rug.getContext('2d'), f=hand.getContext('2d'), fx=Loom.paint(f);
  const io=window.BooplandI18n, feed=window.BooplandFeed, t=(k,v)=>io.t('rug-rescue.'+k,v);
  const size=Loom.palettes.length, key='boopland:rug-rescue:1';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const tiles=Array.from(document.querySelectorAll('#steps li'));
  const meter=document.querySelector('progress'), dialog=document.querySelector('dialog');
  const create=()=>({stage:0, strokes:[],seed:Math.floor(Math.random()*4294967296),washes:0,percent:0});
  function restoreRug(r) {
    if(!r || ![0,1,2,3].includes(r.stage) || !Number.isInteger(r.seed) ||
       !Number.isSafeInteger(r.washes) || r.washes<0 || (r.stage===3 && !r.washes))return null;
    if(!Array.isArray(r.strokes) || !r.strokes.every(s=>s===null || (Array.isArray(s) &&
       (s.length===3 || (r.stage===1&&s.length===4&&s[3]>0&&s[3]<=1)) &&
       s.every(Number.isFinite) && Math.abs(s[0])<=600 && Math.abs(s[1])<=600))) {
      // Keep completed washes even when the current brush history is damaged.
      return {stage:r.stage, strokes:[], seed:r.seed, washes:r.washes, percent:0};
    }
    return r;
  }
  let storage, book=Array.from({length:size},create), index=0;
  try {
    storage=feed?.storage??localProgress;
    const old=JSON.parse(storage.getItem(key));
    if (Array.isArray(old?.book)) {
      book=book.map((fresh,i)=>restoreRug(old.book[i])??fresh);
      if(book[old.index]&&Number.isInteger(old.index))index=old.index;
    }
  } catch { /* Keep this album in memory if storage is blocked. */ }
  index=feed?.pick(size)??index;
  function save() {
    try {storage?.setItem(key,JSON.stringify({book,index}));} catch {}
  }
  for(const c of [f,g]){c.scale(1.5,1.5);c.translate(30,50);c.lineCap=c.lineJoin='round';}
  tiles.forEach((el,i)=>{
    const cv=el.querySelector('canvas');cv.width=240;cv.height=230;
    const c=cv.getContext('2d');c.lineCap=c.lineJoin='round';
    Loom.tool(c,i,[122,120,82][i],[126,115,136][i],[.14,-.27,-.68][i],[1.04,1.08,1.04][i]);
  });

  let current, clean, dirt, target, surface, tipSince=0, dirty=true;
  let pointer=null, last=null, lastTouch=-Infinity, lastTime=0, moving=null;
  let brush=rugBrush();
  let shift=0, releaseTime=0, compare=0, found=false, friendUntil=0;
  let pieces=[], frameID=0, covered=0, reverse=false;
  const squares=60, marked=new Uint8Array(squares*squares);
  const collected=()=>book.filter(r=>r.washes>0).length;
  function labels() {
    $('count').textContent=collected()+' / '+size;
    $('number').textContent=String(index+1).padStart(2,'0');
    $('name').textContent=t('name'+index);
    const done=current.stage===3;
    $('meter').hidden=$('steps').hidden=done;
    $('finish').hidden=!done;
    board.classList.toggle('review',done);
    rug.setAttribute('aria-label',t('name'+index)+' · '+t('tip'+current.stage));
    meter.setAttribute('aria-label',t('step'+Math.min(2,current.stage)));
    $('result').textContent=collected()===size?t('all'):t('done');
    tiles.forEach((el,i)=>{
      if(current.stage===i)el.setAttribute('aria-current','step');
      else el.removeAttribute('aria-current');
      el.classList.toggle('past',i<current.stage);
      el.querySelector('i').textContent=i<current.stage?'✓':String(i+1);
    });
    showTip();
    showPercent();
  }
  function showTip(){
    const charged=current.stage===1 && pointer!==null && !!moving?.[3];
    const tip=$('tip');
    // Preserve the board geometry if the short charge cue replaces a two-line hint.
    if(charged&&!tip.style.minHeight)tip.style.minHeight=tip.getBoundingClientRect().height+'px';
    if(!charged)tip.style.removeProperty('min-height');
    tip.classList.toggle('charged',charged);
    tip.textContent=t(charged?'wide':friendUntil>performance.now()?'friend'+index:'tip'+current.stage);
  }
  function showPercent(){
    if(meter.value!==current.percent||!$('pct').textContent){
      meter.value=current.percent;
      $('pct').textContent=current.percent+'%';
    }
  }
  function setupStage() {
    covered=0;marked.fill(0);last=null;
    found=current.stage===3;
    compare=shift=releaseTime=0;reverse=false;$('tags').hidden=true;
    const n=current.stage;
    target=null;surface=null;moving=null;
    if(n<3){
      target=n===2?clean:Loom.layer(index,current.seed,n+1);
      surface=Loom.surface();
      surface.drawImage(n===0?dirt:Loom.layer(index,current.seed,n),0,0,660,700);
      surface.translate(30,50);
      surface.globalCompositeOperation='destination-out';
      surface.fillStyle=surface.strokeStyle='#000';
      for(const pt of current.strokes) {
        if(pt)stamp(pt,true);
        last=pt;
      }
      last=null;
      current.percent=percentage();
      if(current.percent===100)shift=performance.now();
    }
    tipSince=performance.now();
    dirty=true;labels();awake();
  }
  function load(i) {
    pointer=null; index=i;current=book[i];
    pieces=[];friendUntil=0;lastTouch=-Infinity;
    clean=Loom.layer(index,current.seed,3);
    dirt=Loom.layer(index,current.seed,0);
    setupStage();save();
  }
  function next() {
    for(let j=1;j<=size;j++){
      const k=(index+j)%size;
      if(book[k].stage!==3){load(k);return;}
    }
    restart((index+1)%size);
  }
  function restart(i) {
    book[i]={...create(),washes:book[i].washes};load(i);
  }
  $('next').onclick=next;
  $('again').onclick=()=>restart(index);

  // A fast swipe can suppress the browser's next synthetic click. Honor a
  // separate finger tap on a button, while leaving scroll gestures alone.
  let tap=null;
  document.addEventListener('touchstart',e=>{
    const b=e.target.closest('button'), pt=e.touches[0];
    tap=b&&e.touches.length===1?{b,x:pt.clientX,y:pt.clientY}:null;
  },{passive:true});
  document.addEventListener('touchmove',e=>{
    if(tap&&Math.hypot(e.touches[0].clientX-tap.x,e.touches[0].clientY-tap.y)>10)tap=null;
  },{passive:true});
  document.addEventListener('touchcancel',()=>{tap=null;});
  document.addEventListener('touchend',e=>{
    if(!tap||e.touches.length||!e.cancelable)return;
    const b=tap.b;tap=null;
    const pt=e.changedTouches[0];
    if(!b.contains(document.elementFromPoint(pt.clientX,pt.clientY)))return;
    e.preventDefault();b.click();
  },{passive:false});

  function drawRug(now) {
    const img=a=>g.drawImage(a,-30,-50,660,700);
    g.clearRect(-30,-50,660,700);
    img(clean);
    if(current.stage<3) {
      if(current.stage!==2)img(target);
      g.globalAlpha=shift?Math.max(0,1-(now-shift)/300):1;
      img(surface.canvas);
      g.globalAlpha=1;
    } else if(compare>0){
      g.save();g.beginPath();g.rect(0,0,compare,600);g.clip();img(dirt);g.restore();
      g.save();
      g.strokeStyle='#614733a3';g.lineWidth=9;g.beginPath();g.moveTo(compare,-3);g.lineTo(compare,603);g.stroke();
      g.strokeStyle='#fff8db';g.lineWidth=5;g.stroke();
      g.translate(compare,300);
      const pen=Loom.paint(g);
      pen.d(0,0,24,'#fff8e5','#5a7766',3);
      pen.l('M-6 -8L-14 0L-6 8M6 -8L14 0L6 8','#50604c',4);g.restore();
    }
    dirty=false;
  }

  // A dotted yarn grid measures actual tool coverage. It never reads back the display canvas.
  const percentage=()=>Math.min(100,Math.floor(100*covered/(marked.length*[.86,.867,.906][current.stage])));
  function mark(x,y,a,rx,ry) {
    const sn=Math.sin(a),cs=Math.cos(a);
    const span=Math.max(rx,ry)+5;
    const left=Math.max(0,Math.floor((x-span)/10)),right=Math.min(59,Math.ceil((x+span)/10));
    const top=Math.max(0,Math.floor((y-span)/10)),bottom=Math.min(59,Math.ceil((y+span)/10));
    for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
      const k=j*squares+i;
      if(marked[k])continue;
      const u=i*10+5-x,v=j*10+5-y;
      const X=Math.abs(u*cs+v*sn)/rx,Y=Math.abs(v*cs-u*sn)/ry;
      if(current.stage===2?X<=1&&Y<=1:X*X+Y*Y<=1){
        marked[k]=1;covered++;
      }
    }
  }
  function stamp(pt,restoring=false) {
    const [tx,ty,ta]=pt,[x0,y0,a0]=last||pt;
    const n=current.stage,dist=Math.hypot(tx-x0,ty-y0);
    const parts=Math.max(1,Math.ceil(dist/(n===2?12:21)),Math.min(16,Math.ceil(Math.abs(ta-a0)*6)));
    for(let j=1;j<=parts;j++){
      const k=j/parts,x=x0+(tx-x0)*k,y=y0+(ty-y0)*k,a=a0+(ta-a0)*k;
      surface.save();surface.translate(x,y);surface.rotate(a);
      if(n===2){
        surface.fillRect(-17,-101,34,202);
        mark(x,y,a,17,100);
        if(!found){
          const [u,v]=Loom.secrets[index], dx=u-x,dy=v-y;
          if(Math.abs(dx*Math.cos(a)+dy*Math.sin(a))<20&&Math.abs(dy*Math.cos(a)-dx*Math.sin(a))<101){
            found=true;if(!restoring)friend();
          }
        }
      } else {
        // Sample remaining foam along sparse touch strokes just as on a high-rate mouse.
        const left=Math.max(pt[3]||0,(last?.[3]||0)-k*dist/430);
        const spread=n===1?Math.min(1,left*3):0;
        const rx=n===0?86:91+23*spread,ry=n===0?86:69+45*spread;
        surface.beginPath();surface.ellipse(0,0,rx,ry,0,0,Math.PI*2);surface.fill();
        if(!n) {
          for(let i=0;i<11;i++) {
            const r=i*.57+tx*.013+ty*.041;
            surface.beginPath();surface.arc(83*Math.cos(r),83*Math.sin(r),9+5*Math.cos(i*5+x*.1),0,Math.PI*2);surface.fill();
          }
        }
        mark(x,y,a,rx,ry);
      }
      surface.restore();
    }
    // Fresh raised ridges trace the brush's individual bristles.
    if(n===1&&last&&dist>3) {
      const c=target.getContext('2d');c.save();
      c.beginPath();c.roundRect(0,0,600,600,22);c.clip();
      const ang=Math.atan2(tx-x0,ty-y0);
      const width=pt[3]?Math.round(5+4*Math.min(1,pt[3]*3)):5;
      for(let j=-width;j<=width;j++) {
        const du=j*11*Math.cos(ang),dv=-j*11*Math.sin(ang);
        c.beginPath();c.moveTo(x0+du,y0+dv);c.lineTo(tx+du,ty+dv);
        c.strokeStyle=j%2?'#ffffff8e':'#83b7bb35';c.lineWidth=2+(j%3===0?2:0);c.stroke();
      }
      c.restore();
    }
    dirty=true;
  }
  function friend(){
    const [x,y]=Loom.secrets[index];
    friendUntil=performance.now()+1580;
    showTip();
    burst(x,y,15);
    awake();
  }
  function finishPhase() {
    shift=0;
    if(current.stage===2) {
      if(!found)friend();
      current.washes++;
      for(let i=0;i<4;i++)burst(i%2===0?112:488,i<2?112:488,8);
    }
    current.stage++;current.strokes=[];current.percent=0;
    setupStage();save();
  }
  const clamp=v=>Math.min(600,Math.max(0,Math.round(v)));
  function point(e) {
    const rect=board.getBoundingClientRect();
    return [clamp((e.clientX-rect.left)*660/rect.width-30),clamp((e.clientY-rect.top)*700/rect.height-50)];
  }
  function travel(e) {
    const now=performance.now();
    const [x,y]=point(e),n=current.stage;
    if(shift)return;
    if(n===3){
      if(!last)return;
      compare=x;releaseTime=0;
      $('tags').hidden=false;
      last=[x,y,0];dirty=true;awake();
      return;
    }
    let a=0;
    if(last){
      const dx=x-last[0],dy=y-last[1],len=Math.hypot(dx,dy);
      if(len<3)return;
      if(n===2) {
        // Rotate toward the direction of travel without flipping the handle on reversal.
        let aim=Math.atan2(dy,dx);
        while(aim-last[2]>Math.PI/2)aim-=Math.PI;
        while(aim-last[2]<-Math.PI/2)aim+=Math.PI;
        a=last[2]+(aim-last[2])*Math.min(1,len/36);
      }else if(n===1)a=.26*Math.sin((x+y)/48);
    }
    const pt=[x,y,Math.round(a*100)/100];
    if(n===1&&last){
      const power=brush(x-last[0],y-last[1]);
      if(power)pt.push(power);
    }
    current.strokes.push(pt);stamp(pt);
    const changed=n===1&&!!moving?.[3]!==!!pt[3];
    last=pt;moving=pt;lastTouch=now;
    if(changed)showTip();
    sprinkle(x,y,n);
    current.percent=percentage();showPercent();
    if(current.percent===100) {
      shift=now;pointer=null;last=null;
      if(board.hasPointerCapture(e.pointerId))board.releasePointerCapture(e.pointerId);
      save();
    }
    awake();
  }
  function up(e) {
    if(pointer===null||(e?.pointerId!==undefined&&e.pointerId!==pointer))return;
    pointer=null;
    if(current.stage===3){
      releaseTime=performance.now();lastTouch=compare; $('tags').hidden=true;
    } else {
      if(current.stage===1&&moving?.[3])showTip();
      lastTouch=performance.now();save();
    }
    last=null;awake();
  }
  board.addEventListener('pointerdown',e=>{
    if(e.button!==0||pointer!==null||shift||dialog.open)return;
    e.preventDefault();pointer=e.pointerId;board.setPointerCapture(pointer);
    if(current.stage===3){
      const [x,y]=point(e),[u,v]=Loom.secrets[index];
      if(Math.hypot(x-u,y-v)<49)friend();
      last=[x,y,0];
    }else {
      brush=rugBrush();
      reverse=point(e)[0]>336;
      if(current.strokes.length)current.strokes.push(null);
    }
    travel(e);
  });
  board.addEventListener('pointermove',e=>{
    if(pointer===e.pointerId)travel(e);
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(name,up);
  window.addEventListener('blur',()=>up());
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){up();save();cancelAnimationFrame(frameID);frameID=0;}
    else awake();
  });
  window.addEventListener('pagehide',()=>{up();save();});
  window.addEventListener('pageshow',()=>awake());
  function sprinkle(x,y,n) {
    if(reduced.matches)return;
    const total=n===2?2:3;
    for(let i=0;i<total;i++){
      const a=Math.random()*Math.PI*2,r=n===2?31:55+Math.random()*33;
      pieces.push({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,vx:Math.cos(a)*46,vy:Math.sin(a)*38-60,
        t:0,max:.3+Math.random()*.55,z:.3+Math.random()*.79,style:n});
    }
    if(pieces.length>80)pieces.splice(0,pieces.length-80);
  }
  function burst(x,y,total) {
    if(reduced.matches)return;
    for(let i=0;i<total;i++){
      const a=i*Math.PI*2/total,speed=63+Math.random()*64;
      pieces.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-36,t:0,
        max:.58+Math.random()*.71,z:.75+Math.random()*.78,style:3});
    }
  }
  function drawPieces(dt) {
    pieces=pieces.filter(b=>{
      b.t+=dt;
      if(b.t>=b.max)return false;
      b.x+=dt*b.vx;b.y+=dt*b.vy;
      const size=b.z*Math.sin(Math.PI*b.t/b.max);
      if(b.style===3){
        fx.star(b.x,b.y,size*1.1,'#b37627');fx.star(b.x,b.y,size*.9,'#fff6ac');
      }else if(b.style===2){
        b.vy+=dt*135;
        fx.o(b.x,b.y,7*size,10*size,'#c0e4eccc','#669194',1.2,b.vx*.018);
        fx.d(b.x-size,b.y-3*size,2*size,'#fff');
      }else fx.bubble(b.x,b.y,size);
      return true;
    });
  }
  function tool(x,y,a,active,alpha=1) {
    f.save();f.globalAlpha=alpha;
    f.shadowColor='#51372050';f.shadowOffsetY=7;f.shadowOffsetX=-4;f.shadowBlur=7;
    if(current.stage===0) {
      f.save();f.translate(x,y);f.scale(reverse?-1:1,1);
      const along=reverse?600-x:x;
      const ax=Math.min(102,560-along),ay=Math.min(65,535-y);
      const angle=Math.atan2(ay,ax)-.93;
      const nozzleX=ax-.89*(60*Math.cos(angle)-86*Math.sin(angle));
      const nozzleY=ay-.89*(60*Math.sin(angle)+86*Math.cos(angle));
      f.beginPath();f.moveTo(nozzleX,nozzleY);
      f.lineTo(nozzleX-91*Math.cos(angle-.45),nozzleY-91*Math.sin(angle-.45));
      f.lineTo(nozzleX-91*Math.cos(angle+.45),nozzleY-91*Math.sin(angle+.45));f.closePath();
      f.fillStyle='#e0faf490';f.fill();
      for(let i=0;i<11;i++)fx.bubble(Math.sin(i*12)*48-5,Math.cos(i*21)*40-13,.26+i%5*.16);
      Loom.tool(f,0,ax,ay,angle,.89);f.restore();
    }else if(current.stage===1) {
      const power=moving?.[3];
      if(power){
        const r=69+45*Math.min(1,power*3);
        f.shadowBlur=f.shadowOffsetX=f.shadowOffsetY=0;
        for(let i=0;i<12;i++){
          const theta=i*Math.PI/6+power*4;
          fx.bubble(x+(r-8)*Math.cos(theta),y+(r-8)*Math.sin(theta),.65+(i%3)*.18);
        }
        f.beginPath();f.arc(x,y,r+7,-Math.PI/2,Math.PI*(2*power-.5));
        f.lineWidth=7;f.strokeStyle='#286958';f.stroke();
      }
      Loom.tool(f,1,Math.max(44,Math.min(556,x)),y,a,1.04);
    }else{
      f.translate(x,y);f.rotate(a);
      if(reverse)f.scale(-1,1);
      if(active){
        f.shadowBlur=0;f.shadowOffsetX=f.shadowOffsetY=0;
        for(let i=-5;i<=5;i++){
          fx.o(25,i*17,17+Math.sin(i)*5,14,'#ceab80bb');
          if(i%2===0)fx.bubble(33,i*17,.54);
        }
      }
      Loom.tool(f,2,0,0,0);
    }
    f.restore();
  }
  function awake() {
    if(!frameID&&!document.hidden&&!dialog.open)frameID=requestAnimationFrame(tick);
  }
  function tick(now){
    frameID=0;
    const dt=Math.min(.05,(now-lastTime)/1000);
    lastTime=now;
    if(shift&&(now-shift>300||reduced.matches))finishPhase();
    if(releaseTime){
      const t=reduced.matches?1:Math.min(1,(now-releaseTime)/420);
      compare=lastTouch*(1-t)**3;
      if(t>=1){releaseTime=compare=0;}
      dirty=true;
    }
    if(friendUntil&&now>=friendUntil){friendUntil=0;showTip();}
    if(dirty||shift)drawRug(now);
    f.clearRect(-30,-50,660,700);
    drawPieces(dt);
    if(friendUntil&&!shift) {
      const [x,y]=Loom.secrets[index];
      const z=reduced.matches?1:1+.2*Math.sin(now*.009);
      fx.star(x-37,y-30,z,'#fff4a3');fx.star(x+34,y-18,z*.78,'#fff9d2');
    }
    let animate=false;
    if(current.stage<3) {
      const elapsed=now-tipSince;
      if(moving&&(pointer!==null||now-lastTouch<360)){
        const alpha=pointer!==null?1:Math.max(0,1-(now-lastTouch)/360);
        if(shift)tool(...moving.slice(0,3),true,Math.max(0,1-(now-shift)/260));
        else tool(...moving.slice(0,3),true,alpha);
        animate=pointer===null;
      } else if(!current.strokes.length) {
        const bob=reduced.matches?0:Math.sin(Math.min(2*Math.PI,elapsed/415))*12;
        const entry=[[332+bob,325,0],[282+bob,319,-.24],[178+bob,319,0]][current.stage];
        tool(...entry,false);
        animate=!reduced.matches&&elapsed<2700;
      }
    }
    if(shift||releaseTime||pieces.length||animate||friendUntil)awake();
  }
  function renderAlbum(){
    $('collection').replaceChildren();
    $('note').textContent=(feed??window.BooplandStorage)?.saveNote??'';
    book.forEach((r,i)=>{
      const b=document.createElement('button');
      if(index===i)b.setAttribute('aria-current','true');
      const image=Loom.surface(165,175,1);
      image.drawImage(Loom.layer(i,r.seed,3,.5),0,0,165,175);
      if(!r.washes){
        image.save();image.globalAlpha=.53;image.drawImage(Loom.layer(i,r.seed,0,.5),0,0,165,175);image.restore();
      }
      const label=document.createElement('span'),count=document.createElement('small');
      label.textContent=t('name'+i);
      count.textContent=r.stage===3?'✓ '+t('washes',{n:r.washes}):
        r.strokes.length||r.stage?t('step'+r.stage)+' · '+r.percent+'%':t('pending');
      b.append(image.canvas,label,count);
      b.onclick=()=>{dialog.close();if(i!==index)load(i);};
      $('collection').appendChild(b);
    });
  }
  $('album').onclick=()=>{up();if(shift)finishPhase();renderAlbum();dialog.showModal();};
  $('close').onclick=()=>dialog.close();
  dialog.addEventListener('close',awake);
  dialog.addEventListener('click',e=>{
    const r=dialog.getBoundingClientRect();
    if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
  });
  window.addEventListener('boopland:languagechange',()=>{labels();if(dialog.open)renderAlbum();});
  load(index);
})();
