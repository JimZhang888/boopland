/* Board coordinates are in hundredths of a tile. Art and input share the same inset. */
(function(){
  'use strict';
  const {belts,step,forecast}=Fuse;
  const board=document.querySelector('#board'), wrap=board.parentNode;
  const field=document.querySelector('#field'), cells=document.querySelector('#cells');
  const c=field.getContext('2d'), sheet=document.querySelector('#cast');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const TAU=Math.PI*2, pad=13;
  let scene,w,h,width,height,anim,frame;
  function size(){
    if(!scene)return;
    const g=scene.s.g;
    w=g.w;h=g.h;width=w*100+pad*2;height=h*100+pad*2;
    const scale=Math.min(wrap.clientWidth/width,wrap.clientHeight/height,1.35);
    const fw=Math.max(1,width*scale),fh=Math.max(1,height*scale);
    board.style.width=fw+'px';board.style.height=fh+'px';
    const dpr=Math.min(3,devicePixelRatio||1);
    field.width=Math.round(fw*dpr);field.height=Math.round(fh*dpr);
    cells.style.padding=pad*scale+'px';
    cells.style.gridTemplateColumns='repeat('+w+',1fr)';
    cells.style.gridTemplateRows='repeat('+h+',1fr)';
    draw();
  }
  function point(i){return [pad+50+i%w*100,pad+50+Math.floor(i/w)*100]}
  function pen(color,line=1,dash=[]){
    c.strokeStyle=color;c.lineWidth=line;c.lineJoin=c.lineCap='round';c.setLineDash(dash);c.stroke();
  }
  function paint(color){c.fillStyle=color;c.fill()}
  function line(pts,color,thickness=1,dash=[]){
    c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));pen(color,thickness,dash);
  }
  function oval(x,y,rx,ry,color){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);paint(color);
  }
  // Slight variation at each corner keeps the pencil edges still between frames.
  function card(x,y,a,b,r,k=0){
    const j=Math.sin(38*k+2)*.95,m=Math.cos(47*k+1)*.9;
    c.beginPath();c.moveTo(x+r,y);
    c.quadraticCurveTo(x+a/2,y+j*2,x+a-r,y);
    c.quadraticCurveTo(x+a+j,y,x+a,y+r);
    c.quadraticCurveTo(x+a+m,y+b*.45,x+a,y+b-r);
    c.quadraticCurveTo(x+a,y+b+m,x+a-r,y+b);
    c.quadraticCurveTo(x+a*.6,y+b-j*2,x+r,y+b);
    c.quadraticCurveTo(x+j,y+b,x,y+b-r);
    c.quadraticCurveTo(x-m,y+b*.5,x,y+r);
    c.quadraticCurveTo(x,y-j,x+r,y);
    c.closePath();
  }
  function sprite(n,x,y,a,flip=false,angle=0){
    if(!sheet.naturalWidth)return;
    const z=sheet.naturalWidth/3;
    c.save();c.translate(x,y);c.rotate(angle);
    if(flip)c.scale(-1,1);
    c.drawImage(sheet,n%3*z,Math.floor(n/3)*z,z,z,-a/2,-a/2,a,a);
    c.restore();
  }
  function ink(label,x,y,a,col,outline){
    c.textBaseline='middle';c.textAlign='center';
    c.font='bold '+a+'px "Trebuchet MS","Segoe UI",sans-serif';
    if(outline){c.lineWidth=3;c.strokeStyle=outline;c.setLineDash([]);c.strokeText(label,x,y)}
    c.fillStyle=col;c.fillText(label,x,y);
  }
  function star(x,y,r,n,color,rot=0){
    c.beginPath();
    for(let j=0;j<n*2;j++){
      let a=rot+TAU*j/(n*2),v=j%2?r*.54:r*(1+.09*Math.cos(24*j));
      c.lineTo(x+Math.cos(a)*v,y+Math.sin(a)*v);
    }
    c.closePath();paint(color);
  }
  function arrow(x,y,d,color,sz=1,double=false){
    c.save();c.translate(x,y);c.rotate(Math.PI/2*d);c.scale(sz,sz);
    if(!double)line([[0,13],[0,-12]],color,5);
    line([[-11,-3],[0,-14],[11,-3]],color,5);
    if(double)line([[-11,10],[0,-1],[11,10]],color,5);
    c.restore();
  }
  function floor(s,i,k,crack,blast){
    const {floor}=s.g,f=floor[i],ice=f==='~',belt=belts.indexOf(f);
    const [x,y]=point(i);
    c.save();c.translate(x,y);
    const hot=k===0,hit=k>=0;
    const rock=f==='#';
    const fill=rock?'#e3dac5':ice?'#bfe2e5':belt>=0?'#f6d999':hit?(hot?'#ffce9f':'#ffe8cc'):(i%4===1?'#fff9e9':'#fffbef');
    card(-46,-44,92,92,14,i);paint(rock?'#bcb19e':'#c7af87');
    card(-46,-46,92,91,14,i);paint(fill);pen(rock?'#b3a38d':ice?'#80adb1':hot?'#dc8b4b':'#ceb895',1.55);
    c.save();c.clip();
    if(ice){
      for(let t of [-30,-19,20,27])line([[t-40,34],[t+26,-36]],'#fffdf6ab',t===20?9:3);
    }
    if(hit){
      if(ice||belt>=0){card(-45,-45,90,90,13);paint(hot?'#ffab5d89':'#ffe0b97a')}
      card(-41,-41,82,81,10,i);
      pen(hot?'#ee9b4e':'#db9657',hot?1.65:2,hot?[]:[6,7]);
      if(!hot)for(let t=-75;t<90;t+=15)line([[t-40,42],[t+41,-43]],'#eba96a4b',2);
      if(!ice&&belt<0){
        const color=hot?'#d37939':'#c69764';
        line([[-11,0],[11,0]],color,4);
        line([[0,-10],[0,10]],color,4);
      }
    }
    if(ice){
      c.save();c.translate(-25,-24);
      oval(0,0,13,13,'#e4f8fbda');
      for(let n=0;n<3;n++){
        line([[0,-9],[0,9]],'#4b828b',2);
        c.rotate(Math.PI/3);
      }
      c.restore();
    }
    if(belt>=0){
      arrow(0,-1,belt,'#835934',1.55,true);
      for(let sign of [-1,1]){
        c.save();c.rotate(Math.PI/2*belt);
        line([[31*sign,-25],[31*sign,24]],'#98662f',3,[4,6]);c.restore()
      }
    }
    if(blast){card(-46,-46,92,91,14);paint('#ff98639c')}
    c.restore();
    if(rock||s.walls.includes(i)){
      oval(0,31,35,8,'#73562d27');
      if(rock)sprite(3,1,-1,99,(i+w)%3===0,(i%5-2)*.039);
      else sprite(4,0,0,98);
      if(crack){
        line([[-2,-31],[7,-14],[-2,-3],[7,10],[-5,31]],'#ffde74',4);
      }
    }
    c.restore();
  }
  function marker(x,y,type){
    const mark=type==='aim',fire=type==='!';
    const fill=mark?'#993d29':fire?'#bd4326':'#317655';
    oval(x,y,13,13,'#fffcf1');oval(x,y,11,11,fill);
    if(mark){
      oval(x,y,7,7,'#fff6d6');oval(x,y,4,4,'#b44022');
    }else if(fire)ink('!',x,y-.4,17,'white');
    else line([[x-6,y],[x-2,y+4],[x+6,y-5]],'#fff',3);
  }
  function bomb(b,x,y,chain,motion=0){
    oval(x-2,y+32,29,7,'#884c2142');
    sprite(5,x+3,y-3-motion,93);
    const color=b.fuse===1?'#ffd275':'#fff9e5';
    ink(b.fuse,x-1,y+11-motion,b.fuse>=10?30:36,color,'#382d34');
    if(chain){
      oval(x+29,y+23,13,13,'#fff5dc');
      line([[x+32,y+13],[x+24,y+23],[x+33,y+23],[x+26,y+32]],'#b85125',3.6)
    }
  }
  function location(path,t){
    const at=Math.min(path.length-1,Math.max(0,t*(path.length-1)));
    const [x,y]=point(path[Math.floor(at)]),[X,Y]=point(path[Math.ceil(at)]);
    return [x+(X-x)*(at%1),y+(Y-y)*(at%1)];
  }
  function burst(i,t,major){
    const [x,y]=point(i);
    c.save();c.translate(x,y);
    c.globalAlpha*=Math.max(0,1-t*t);
    const r=(major?52:41)*Math.sin(Math.PI*Math.sqrt(t));
    star(0,0,r,10,'#e27632',t*.25);
    star(0,0,r*.84,10,'#ffcc61',t*.25);
    star(0,0,r*.6,7,'#fffae3',-t);
    for(let j=0;j<5;j++){
      const a=j*1.256+Math.sin(i+8);
      const k=(20+30*t)*(major?1.35:1);
      star(k*Math.sin(a),k*Math.cos(a),7-3*t,4,j%2?'#aa582f':'#fff5ba',a+t);
    }
    c.restore()
  }
  function draw(now=performance.now()){
    if(!scene||!field.width)return;
    now=Math.max(now,anim?.at||0);
    const {s,hint,facing,focus,preview,last}=scene;
    let travel=1,fx=1;
    if(anim){
      travel=Math.min(1,(now-anim.at)/anim.duration);
      fx=anim.r.wave?Math.min(1,Math.max(0,(now-anim.at-anim.duration)/360)):1;
      if(travel>=1&&fx>=1)anim=null;
    }
    const moving=anim&&travel<1;
    const p=preview!=null?step(s,preview):null;
    const show=moving?anim.r.landed:p?p.landed:s;
    const active=s.status==='play';
    const waves=forecast(show);
    const range=focus!=null && !p && !anim && waves[focus]?[waves[focus]]:waves;
    const wave=last?.wave;
    const flash=wave&&!moving&&(fx<1||!active);
    const aimed=i=>range.findIndex(a=>a.hit.has(i));
    const targets=[];
    if(active&&!moving&&!p)for(let d=0;d<4;d++){
      const r=step(s,d);
      if(r)targets[s.g.adj[s.hero][d]]={d,r};
    }
    c.setTransform(field.width/width,0,0,field.height/height,0,0);
    c.clearRect(0,0,width,height);
    card(2,6,width-4,height-8,22);paint('#9575484a');
    card(1.5,1.5,width-3,height-8,22);paint('#f1e1bd');pen('#b5996c',1.7);
    card(7,7,width-14,height-19,17);pen('#fff7e1',2);
    for(let i=0;i<w*h;i++)floor(show,i,aimed(i),range.some(w=>w.crack.has(i)),flash&&wave.hit.has(i));
    targets.forEach(({d,r},i)=>{
      const [x,y]=point(i),fatal=r.next.status==='caught',selected=hint===d;
      const tone=selected?'#ad681f':fatal?'#b44126':'#327252';
      if(selected){
        card(x-48,y-48,96,96,15,i);pen('#f1ba49',5);
      }
      card(x-43,y-43,86,85,12,i);paint(selected?'#ffca4961':fatal?'#ff926538':'#74bd7326');pen(tone,3.8);
      const special=r.move.ball||'~^v<>'.includes(s.g.floor[i]);
      if(!special){
        oval(x,y,21,21,selected?'#fff2c6':fatal?'#ffe1bc':'#edf7dc');
        arrow(x,y,d,tone,1.08);
      }
      if(r.move.ball){
        oval(x-28,y-26,14,14,tone);arrow(x-28,y-26,d,'#fffcec',.69,true);
      }
      if(fatal)marker(x-29,y+27,'!');
      else if(waves[0]?.time===1)marker(x-29,y+27,'safe');
    });
    if(p)for(const option of scene.exits||[]){
      const [x,y]=point(option.at),chosen=option===scene.selected;
      const color=chosen?'#a7631f':'#23684d';
      card(x-43,y-43,86,85,12,option.at);pen(color,chosen?6:3);
      oval(x,y,23,23,chosen?'#ffdc89':'#e0f5cf');
      arrow(x,y,option.dir,color,1.22);
      if(chosen&&option.at!==option.to){
        line([point(option.at),point(option.to)],color,4,[5,7]);
        marker(...point(option.to),'safe');
      }
    }
    if(p){
      const path=p.move.ball?[p.move.ball.at,...p.move.roll]:[s.hero,...p.move.steps];
      line(path.map(point),'#2a7050',4,[5,7]);
      // Mark the departure square without drawing a second adventurer.
      const [x,y]=point(s.hero);
      c.save();c.translate(x,y);c.rotate(-.42);
      for(const n of [-1,1]){
        oval(n*10,n*6,6.5,10,'#52745390');
        oval(n*10,n*6+13,5,3,'#52745390');
      }
      c.restore();
    }
    for(const i of show.mobs){
      const [x,y]=point(i);
      oval(x,y+30,35,8,'#92523a37');
      sprite(2,x,y-3,94,i%w<show.hero%w);
      if(aimed(i)>=0)marker(x+30,y-28,'aim');
    }
    let u=Math.max(0,1-(1-travel)**2);
    if(moving&&anim.r.move.ball){
      c.save();
      c.globalAlpha=Math.max(0,.84*(1-u));
      const trail=[anim.r.move.ball.at,...anim.r.move.roll];
      for(const offset of [-6,8]){
        const points=[];
        for(let n=0;n<=12;n++){
          const [px,py]=location(trail,u*(.4+.6*n/12));
          points.push([px+offset,py+offset-6*Math.sin(Math.PI*n/12)]);
        }
        line(points,'#b7682c',2.7);
      }
      c.restore();
    }
    for(const b of show.bombs){
      const kick=moving&&anim.r.move.ball?.id===b.id;
      const [x,y]=kick?location([anim.r.move.ball.at,...anim.r.move.roll],u):point(b.at);
      bomb(b,x,y,waves.some(a=>a.chain.has(b.id)),kick?Math.sin(travel*Math.PI)*8:0);
    }
    const [x,y]=moving?location([anim.before.hero,...anim.r.move.steps],u):point(show.hero);
    const bad=show.status==='caught'||p?.next.status==='caught';
    oval(x,y+36,34,7,'#67472f33');
    sprite(moving&&anim.r.move.ball?1:0,x+2,y-(moving?Math.sin(travel*Math.PI)*7:0),
      97,facing<0,bad?-.23:moving?Math.sin(travel*Math.PI)*.08*facing:0);
    if(bad||(active&&waves[0]?.time===1&&waves[0].hit.has(show.hero)))marker(x+30,y-29,'!');
    if(p&&!bad&&waves[0]?.time===1)marker(x+30,y-29,'safe');
    if(flash){
      if(fx<1)for(const i of [...wave.hit,...wave.crack])burst(i,fx,wave.queue.some(b=>b.at===i));
      else for(const b of wave.queue){
        const [x,y]=point(b.at);star(x,y,28,9,'#da733c');star(x,y,22,8,'#ffde87');star(x,y,13,6,'#fff6d5');
      }
    }
  }
  function tick(now){
    draw(now);
    if(anim&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function render(data,transition){
    scene=data;cancelAnimationFrame(frame);
    cells.classList.toggle('preview',data.preview!==null);
    anim=transition&&!reduced.matches&&!document.hidden?{...transition,at:performance.now(),duration:transition.r.move.ball?225:transition.r.move.steps.length>1?205:135}:null;
    if(w!==scene.s.g.w||h!==scene.s.g.h||!width)size();
    tick(performance.now());
  }
  new ResizeObserver(size).observe(wrap);
  window.addEventListener('resize',size);
  sheet.addEventListener('load',size);
  document.addEventListener('visibilitychange',()=>{anim=null;cancelAnimationFrame(frame);draw()});
  Fuse.art={render,size};
})();