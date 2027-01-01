/* Tank coordinates are normalized. Swimmers integrate their own steering and
   turning speed, with a hinged caudal fin and a separate bell stroke for jellies. */
function createTank(canvas, R, read) {
  'use strict';
  const c=canvas.getContext('2d'), bed=document.createElement('canvas'), b=bed.getContext('2d');
  // Restore the actual tank before the first frame. Unbuilt arches and
  // unhatched variants should not hold up a new aquarium.
  const initial=read(),art={};
  // The toolbar and a reset need the starter species, plants and first two
  // buildings. The catalogue can load the remaining species as it opens.
  const names=new Set(['clown','tang','weed','coral','tank','tunnel','girl','keeper','boy','feed','clean','heat','book','ticket','coin']);
  for(const f of initial.fish){
    names.add(R.kinds[f%6].name);
    if(f>=6)names.add('star'+(f-6));
  }
  for(const site of initial.sites)names.add(R.decor[site.type]);
  if(initial.stage)names.add('arch'+initial.stage);
  if(initial.stage||initial.phase==='won')names.add('hall');
  function sprite(name){
    if(!art[name]){
      const img=art[name]=new Image();
      img.src='assets/'+name+'.webp?art=431e80798605';
    }
    return art[name];
  }
  let initialized=false;
  const ready=Promise.all([...names].map(n=>{
    const decoded=sprite(n).decode();
    window.BooplandLoader?.waitFor(decoded);
    return decoded;
  })).then(()=>{initialized=true});
  // Never make a purchase visible to the renderer until its image decodes.
  // Drop a failed image so the next tap can fetch it again.
  async function prepare(name){
    const img=sprite(name);
    try{await img.decode();names.add(name)}
    catch(error){if(art[name]===img)delete art[name];throw error}
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const sin=Math.sin,cos=Math.cos,pi=Math.PI,clamp=(a,b,x)=>Math.max(a,Math.min(b,x));
  let W=1,H=1,D=1,scale=1,clock=0,swarm=[],pellets=[],ripples=[],wash=0,cache='',can=null;
  const ellipse=(ctx,x,y,w,h,color,stroke)=>{
    ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,2*pi);
    if(color){ctx.fillStyle=color;ctx.fill()}
    if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}
  };
  function size(){
    const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);
    if(r.width===W&&r.height===H&&d===D)return;
    W=Math.max(r.width,1);H=Math.max(r.height,1);D=d;
    canvas.width=bed.width=Math.round(W*D);canvas.height=bed.height=Math.round(H*D);
    scale=Math.min(W*.245,H*.335,184);
    for(const ctx of [c,b])ctx.setTransform(D,0,0,D,0,0);
    cache='';
  }
  new ResizeObserver(()=>{size();if(cache===''&&initialized)frame(0,null)}).observe(canvas);size();
  function floor(s){
    const dirty=s.water<40,stage=s.stage;
    let key=[dirty,stage].join('-');if(cache===key)return;cache=key;
    const gradient=b.createLinearGradient(0,0,0,H);
    const colors=dirty?['#eeedc6','#bdcca2','#8ab398']:stage===2?['#e4e5fa','#9dbfdf','#6e9ec3']:stage===1?['#d0f3ef','#82cddd','#69acbf']:['#def6ed','#a3dedc','#70c1c6'];
    colors.forEach((col,i)=>gradient.addColorStop(i/2,col));b.fillStyle=gradient;b.fillRect(0,0,W,H);
    let seed=433;
    const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
    for(let i=0;i<10;i++){
      const x=rand()*W*1.36,w=rand()*W*.13;
      const g=b.createLinearGradient(0,0,0,H*.87);g.addColorStop(0,'#fffff641');g.addColorStop(1,'#fffceb00');
      b.beginPath();b.moveTo(x,0);b.lineTo(x+w,0);b.lineTo(x+w-H*.27,H);b.lineTo(x-H*.39,H);b.fillStyle=g;b.fill()
    }
    b.beginPath();b.moveTo(0,H);
    for(let i=0;i<=W+3;i+=3)b.lineTo(i,H*(.837+.017*sin(i/W*12)+.01*cos(i/W*26)));
    b.lineTo(W,H);b.closePath();b.fillStyle='#f7e6bf';b.fill();b.strokeStyle='#8eb4a3';b.stroke();
    for(let i=0;i<W*1.7;i++){
      const x=rand()*W,y=(.873+rand()*.14)*H,r=rand()*Math.max(2,H*.007);
      ellipse(b,x,y,r,r*.48,rand()>.5?'#bd835c48':'#fffff099');
    }
    for(let i=0;i<W/20;i++){
      const x=rand()*W,y=(.87+rand()*.11)*H,r=(.022+rand()*.04)*scale;
      ellipse(b,x,y+r*.4,r*1.22,r*.4,'#ad805c49');
      ellipse(b,x,y,r,r*.71,['#fff3d1','#ebc39b','#c1d7ca','#eac0aa'][i%4],'#af8c6677');
      ellipse(b,x-r*.28,y-r*.28,r*.35,r*.15,'#fff9ddbb');
    }
    const grain=document.createElement('canvas');grain.width=grain.height=150;
    const g=grain.getContext('2d'),d=g.createImageData(150,150);
    for(let j=0;j<d.data.length;j+=4){d.data[j]=d.data[j+1]=d.data[j+2]=rand()>.5?255:0;d.data[j+3]=rand()*10}
    g.putImageData(d,0,0);b.fillStyle=b.createPattern(grain,'repeat');b.fillRect(0,0,W,H);
  }
  function sync(s){
    const pool=swarm.slice();
    swarm=s.fish.map((f,i)=>{
      const j=pool.findIndex(a=>a.f===f);
      if(j>=0)return pool.splice(j,1)[0];
      const dir=i%3===2?-1:1;
      return {f,x:[.26,.47,.71][i]??(.18+.64*Math.random()),y:[.32,.56,.36][i]??(.2+Math.random()*.46),
        vx:dir*.042,vy:0,dir,turn:1,clock:i*1.87,delay:1+Math.random()*3,ty:.26+Math.random()*.38};
    })
  }
  function swim(a,dt,n){
    const i=a.f%6,jelly=i===5;
    const phase=a.clock+=dt*(jelly?3:pellets.length?10:5);
    const w=scale*[.95,1,.91,.85,1.2,.74][i]*(a.f>=6?.89:1)*Math.min(1,Math.sqrt(4.7/n));
    // A new hatchling can swim with the base artwork while its variant arrives.
    const variant=a.f>=6?sprite('star'+i):null;
    const img=variant?.naturalWidth?variant:art[R.kinds[i].name],h=w*img.height/img.width;
    const bx=w*.51/W+.015,by=h*.52/H+.065;
    let ax=0,ay=0,direction=a.dir;
    a.delay-=dt;
    if(a.delay<=0){a.delay=2+Math.random()*5;a.ty=.23+Math.random()*.45;if(Math.random()<.33)direction*=-1}
    if(a.x<bx+.03)direction=1;else if(a.x>1-bx-.03)direction=-1;
    if(pellets.length&&a.chase){
      let p=null,d=Infinity;
      for(const food of pellets){
        const distance=Math.hypot((food.x-a.x)*W,(food.y-a.y)*H);
        if(distance<d){p=food;d=distance}
      }
      const dx=p.x-a.x,dy=p.y-a.y;
      if(Math.abs(dx)>.04)direction=Math.sign(dx);
      ax=dx*1.22;ay=dy*1.7;
      if(d<w*.55&&p.y>.13){pellets.splice(pellets.indexOf(p),1);ripples.push({x:p.x,y:p.y,t:0})}
    }else{
      const site=R.home(read(),i);
      if(site&&Math.abs(site.x-a.x)>.16)direction=Math.sign(site.x-a.x);
      ax=direction*(.052+.018*sin(phase*.46))*(jelly?.48:1);
      ay=(a.ty-a.y)*.6+.034*sin(.66*phase);
      if(jelly)ay-=.085*sin(phase);
      for(const o of swarm){
        if(a===o)continue;
        const dx=(a.x-o.x)*W/w,dy=(a.y-o.y)*H/h,r=Math.hypot(dx,dy);
        if(r<1.06){
          const force=(1.06-r)/Math.max(.01,r);
          ay+=force*(dy||.15)*.22;ax+=force*dx*.12;
        }else if(o.f%6===i&&r<2.8){
          ay-=dy*.01;ax+=o.vx*.2;
        }
      }
    }
    if(a.dir!==direction){a.turn=Math.max(0,a.turn-dt*5);if(!a.turn)a.dir=direction}
    else a.turn=Math.min(1,a.turn+dt*5);
    const gain=1-Math.exp(-dt*(pellets.length?5:2.4));
    a.vx+=(clamp(-.36,.36,ax)-a.vx)*gain;a.vy+=(clamp(-.4,.4,ay)-a.vy)*gain;
    a.x=clamp(bx,1-bx,a.x+dt*a.vx);a.y=clamp(by,.84-h*.43/H,a.y+dt*a.vy);
    a.w=w;a.h=h;a.img=img;
  }
  // Distribute contact corrections over both swimmers, keeping each in the tank.
  function separate(){
    for(let pass=0;pass<3;pass++)for(let i=0;i<swarm.length;i++){
      const a=swarm[i];
      for(let j=0;j<i;j++){
        const o=swarm[j],w=(a.w+o.w)*.475,h=(a.h+o.h)*.475;
        const dx=(a.x-o.x)*W/w,dy=(a.y-o.y)*H/h,d=Math.hypot(dx,dy);
        if(d>=1)continue;
        const f=(1-d)*.41/Math.max(.001,d),x=dx*f*w/W,y=dy*f*h/H;
        a.x+=x;o.x-=x;a.y+=y;o.y-=y;
      }
      const bx=a.w*.51/W+.015;
      a.x=clamp(bx,1-bx,a.x);a.y=clamp(a.h*.52/H+.09,.84-a.h*.43/H,a.y);
    }
  }
  function drawAnimal(a){
    const {w,h,img,clock:phase}=a,i=a.f%6,jelly=i===5;
    c.save();c.translate(W*a.x,H*a.y);
    if(jelly){
      const pulse=sin(phase);
      c.rotate(a.vx*1.45);c.scale(1-.054*pulse,1+.04*pulse);
      c.drawImage(img,-w/2,-h/2,w,h);
    }else{
      c.scale(a.dir*(.42+.58*a.turn),1);c.rotate(clamp(-.41,.41,a.vy*1.7));
      const joint=i===4?.52:.24,cut=img.width*joint,tail=w*joint;
      c.save();c.translate(tail-w/2,0);
      c.rotate(.108*sin(phase));c.scale(.9+.105*cos(phase),1);
      c.drawImage(img,0,0,cut+2,img.height,-tail,-h/2,tail+1.4,h);c.restore();
      c.drawImage(img,cut,0,img.width-cut,img.height,tail-w/2,-h/2,w-tail,h)
    }
    c.restore();
  }
  function site(a,ghost=false){
    const img=art[R.decor[a.type]],x=W*a.x,y=H*(.825+.145*a.y);
    const h=scale*(.95+a.y*.41)*(a.type===2?.87:1),w=h*img.width/img.height;
    c.save();c.translate(x,y);if(ghost)c.globalAlpha=.66;
    ellipse(c,0,0,.48*w,.049*h,'#77522936');
    if(!a.type)c.rotate(.026*sin(clock*1.85+a.x*8));
    c.drawImage(img,-w/2,-h,w,h);
    c.restore();
    return {x,y,w,h}
  }
  let bounds=[];
  function guests(s,editing){
    const open=s.phase==='run',u=scale;
    const arch=s.stage?sprite('arch'+s.stage):null;
    if(arch?.naturalWidth){
      const w=Math.min(W*.43,H*.645),h=w*arch.height/arch.width;
      c.save();if(editing)c.globalAlpha=.35;
      c.drawImage(arch,(W-w)/2,H-h+3,w,h);
      c.restore();
    }
    if(!open)return;
    const p=s.time/R.duration;
    const crowd=Math.min(2,R.quote(s).guests);
    for(let j=0;j<crowd;j++){
      let t=p*1.12-j*.096;if(t<0||t>1)continue;
      const right=j%2,img=art[right?'boy':'girl'];
      const h=u*(.92+j*.06)*Math.min(1,(1-t)*5);
      const x=W*(right?1:0)+(right?-1:1)*(W*(.12+.26*t)-W*.3*Math.max(0,1-t*6));
      const w=h*img.width/img.height;
      c.drawImage(img,x-w/2,H-h+Math.abs(sin(clock*9+j))*3,w,h)
    }
  }
  function frame(dt,ghost){
    const s=read();dt*=motion.matches?.35:1;clock+=dt;
    floor(s);sync(s);
    c.drawImage(bed,0,0,W,H);
    if(wash>0){wash=Math.max(0,wash-dt);c.fillStyle='rgba(255,255,255,'+wash*.27+')';c.fillRect(0,0,W,H)}
    c.lineWidth=1.35;
    for(let j=0;j<3;j++){
      c.beginPath();c.moveTo(0,0);
      for(let x=0;x<=W+6;x+=6)c.lineTo(x,H*.05+sin(x*.026+clock+j)*3+sin(x*.053-clock)*2+j*4);
      c.lineTo(W,0);c.fillStyle='#fffdf741';c.fill();c.strokeStyle='#fffff7a6';c.stroke();
    }
    for(let j=0;j<28;j++){
      const x=((j*173.2)%W)+sin(clock+j)*8,y=(1-(j*.363+clock*.071)%1)*H,r=1+j%6;
      ellipse(c,x,y,r,r,'#ffffff15','#ffffff89');ellipse(c,x-r*.26,y-r*.27,r*.29,r*.24,'#fffeee');
    }
    bounds=[];
    s.sites.map((a,j)=>({a,j})).sort((a,b)=>a.a.y-b.a.y).forEach(({a,j})=>{bounds[j]=site(a)});
    if(ghost)site(ghost,true);
    if(s.zones){
      c.save();c.textAlign='center';c.textBaseline='middle';
      c.font='bold 13px "Segoe UI", sans-serif';
      for(let j=0;j<3;j++){
        const x=W*(j+.5)/3;
        c.fillStyle='#fffbebeb';c.beginPath();c.roundRect(x-23,H-22,46,19,8);c.fill();
        c.fillStyle=['#275e7e','#436356','#8f422c'][j];c.fillText(R.zone(s,x/W)+'°C',x,H-12);
      }
      c.restore();
    }
    for(let p of pellets){p.y+=dt*.175;p.x+=sin(p.y*20)*dt*.013;ellipse(c,p.x*W,p.y*H,4,3.7,'#d48343','#875731')}
    pellets=pellets.filter(p=>p.y<.83);
    for(const a of swarm)swim(a,dt,swarm.length);
    separate();for(const a of swarm)drawAnimal(a);
    guests(s,ghost);
    for(const r of ripples){
      r.t+=dt*1.7;
      ellipse(c,r.x*W,r.y*H,r.t*34,r.t*26,null,'rgba(255,255,255,'+Math.max(0,1-r.t)+')');
    }
    ripples=ripples.filter(r=>r.t<1);
    if(can&&clock<can.until){
      const w=scale*.63;c.drawImage(art.feed,clamp(5,W-w-5,can.x*W-w),0,w,w)
    }
  }
  function hit(x,y){
    const j=bounds.findLastIndex(a=>Math.abs(a.x-W*x)<a.w/2&&y*H<=a.y&&y*H>=a.y-a.h);
    const f=swarm.findLast(a=>Math.abs(a.x-x)*W<Math.max(22,a.w*.51)&&Math.abs(a.y-y)*H<Math.max(22,a.h*.51));
    return {j,fish:f?.f};
  }
  return {ready,frame,hit,prepare,has:name=>initialized&&names.has(name),reset(){swarm=[];pellets=[];can=null;wash=0},
    feed(x=.53){
      const nearest=[...swarm].sort((a,b)=>Math.hypot(a.x-x,a.y)-Math.hypot(b.x-x,b.y)).slice(0,3);
      for(const a of swarm)a.chase=nearest.includes(a);
      can={x,until:clock+.88};pellets=Array.from({length:10},(_,j)=>({x:clamp(.09,.91,x+Math.random()*.18-.09),y:.07-j*.017}))},
    clean(){wash=1},tap(x,y){ripples.push({x,y,t:0})}};
}
