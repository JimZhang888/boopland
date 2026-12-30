(function(root){
'use strict';
const {use,at,L,P,disc,oval,shadow,tower,gate,beast,warrior,arrow,diamond}=SpiritInk;
const {stats,dist}=SpiritPass, pi=Math.PI;
const W=640,H=560, ivory='#fff4ce',jade='#257561',rust='#bc492d';
const clamp=n=>Math.max(0,Math.min(n,1));
function bar(c,p,y,k,w,col){
  c.lineWidth=7;c.strokeStyle='#523f35';c.beginPath();c.moveTo(p.x-w/2,p.y+y);c.lineTo(p.x+w/2,p.y+y);c.stroke();
  c.lineWidth=4;c.strokeStyle=col;c.beginPath();c.moveTo(p.x-w/2,p.y+y);c.lineTo(p.x+w*(k-.5),p.y+y);c.stroke();
}
function ring(c,p,r,col,fill,dash=true){
  c.save();if(dash)c.setLineDash([8,6]);disc(p.x,p.y,r,fill,col,2.1);c.restore();
}
function route(c,path,width,color){
  c.strokeStyle=color;c.lineWidth=width;
  c.beginPath();for(const a of path.nodes)c.lineTo(a.x,a.y);c.stroke();
}
function terrain(c,map){
  let n=map.id+167;const rand=()=>((n=n*16807%2147483647)/2147483647);
  const theme=map.id%3;
  c.fillStyle=['#faf1da','#f2efdb','#f8efdf'][theme];c.fillRect(0,0,W,H);
  for(const path of map.paths){
    route(c,path,98,'#9b94580a');route(c,path,77,'#9b94580f');route(c,path,65,'#9b945813');
    // Edge washes follow the road. Short strokes break up the silhouette.
    for(let d=0;d<path.length;d+=4){
      const p=path.at(d),q=path.at(d+1),a=Math.atan2(q.y-p.y,q.x-p.x);
      for(const side of [-1,1])at(p.x,p.y,1,()=>{
        oval(0,side*(32+rand()*4),4+rand()*11,2+rand()*5,['#adc17b40','#8fb69744','#d29c6840'][theme]);
        if(rand()<.27)oval(0,side*(36+rand()*6),1+rand()*5,1.5,'#84915552');
      },a);
    }
  }
  for(const [w,color] of [[60,'#b79964'],[57,'#fff0c8'],[52,'#e4c299'],[49,['#f1d5a7','#ead3ac','#efcd9c'][theme]]]){
    for(const path of map.paths)route(c,path,w,color);
  }
  for(const path of map.paths){
    for(let d=10;d<path.length-30;d+=5+rand()*9){
      const p=path.at(d),q=path.at(d+1);
      at(p.x,p.y,1,()=>{
        const y=(rand()-.5)*40;
        oval(0,y,rand()*9+2,rand()*3+1,rand()>.5?'#ffefc868':'#b6864e36');
        if(rand()>.6)L('M-4 -25L5 -25','#9a653956',1);
        if(rand()>.7)oval(0,20,4,2,'#fff1d0','#c49f73',1);
      },Math.atan2(q.y-p.y,q.x-p.x));
    }
    for(let d=63;d<path.length-54;d+=107){
      const p=path.at(d),q=path.at(d+1);
      at(p.x,p.y,1,()=>{
        L('M-6 -9L5 0L-6 9','#bd854d',7);L('M-6 -10L5 -1L-6 8','#fff3cf',4.8);
      },Math.atan2(q.y-p.y,q.x-p.x));
    }
  }
  // Soil stipple, worn paper and scattered pebbles at bends.
  for(let i=0;i<9700;i++){
    c.fillStyle=rand()>.5?'#83562610':'#fff7de57';c.fillRect(rand()*W,rand()*H,rand()*2+.45,rand()*1.5+.3);
  }
  for(const path of map.paths){
    for(let d=48;d<path.length-65;d+=94+rand()*48){
      const p=path.at(d),q=path.at(d+1),a=Math.atan2(q.y-p.y,q.x-p.x);
      const r=(rand()>.5?-1:1)*(43+rand()*5),x=p.x-Math.sin(a)*r,y=p.y+Math.cos(a)*r;
      if(map.pads.some(t=>dist(t,{x,y})<51))continue;
      at(x,y,.72+rand()*.35,()=>{
        oval(-2,4,18,3,'#936b3522');
        if(rand()>.5){
          P('M-14 4L-13 -2L-6 -8L3 -9L11 -1L10 4L0 6Z','#c7bba0','#927f62',1.3);
          L('M-10 -2L-5 -5 1 -6','#fff1c8',2);
          oval(11,4,5,3,'#e0ceb1','#a19071',1.1);
        }else{
          P('M-7 5L-16 -7Q-6 -6 -4 1L-3 -11Q3 -9 1 1L10 -7L6 5','#abb975','#859251',1.2);
          L('M14 2L18 -3','#889452',2);
        }
      });
    }
  }
  map.paths.forEach((path,i)=>{
    const p=path.at(0);
    at(p.x,p.y-40,1,()=>{
      P('M-19 -18Q-4 -22 19 -17L18 8L0 20L-19 8Z',rust,'#883e29',2);
      L('M-15 -13V6L0 15L14 5V-13','#ffc773',1.6);
      c.fillStyle=ivory;c.font='bold 23px Georgia';c.textAlign='center';c.fillText('ABC'[i],0,6);
    });
  });
  const end=map.paths[0].nodes.at(-1);
  at(end.x+4,end.y-6,1,()=>{shadow(0,40,46);gate();});
}
function pad(c,p,on){
  at(p.x,p.y,1,()=>{
    shadow(0,19,29);
    P('M-31 2L-24 -14L-9 -21H11L28 -10L31 7L17 23L-12 24L-29 14Z','#b1a185','#896b4c',1.7);
    P('M-31 0L-25 -16L-9 -24H11L28 -13L31 3L15 18L-12 19L-29 10Z',on?'#ffcd72':'#ffedc6','#926738',1.8);
    L('M-25 -13L-8 -21L10 -21L24 -13 M-13 19L-12 23M16 18L16 22','#fff9e1',2.2);
    oval(0,-2,23,16,on?'#f9a857':'#f3dfb2','#cda064',1.5);
    L('M-10 -2H10M0 -12V8',on?'#93412b':'#926638',4.6);
  });
}
const sizes={s:.69,k:1.09,r:.54,f:.6,w:.61,h:.69,m:.68,b:.74};
function monster(c,e,time){
  if(e.bound&&e.stack&&e.key!=='k'){
    const shift=[0,-17,16,-25,25][e.stack]||0;
    e={...e,x:e.x-Math.ceil(e.stack/2)*13,y:e.y+shift};
  }
  const k=sizes[e.key],hop=e.bound||e.stun?0:Math.sin(time*10+e.id);
  const air=e.key==='w'||e.key==='h';
  const y=e.y-(air?18:8)-Math.abs(hop)*4;
  shadow(e.x,e.y+11,k*31);
  if(e.slow)oval(e.x,e.y+7,24,10,'#8fddd982','#418ea2',1.8);
  if(e.stun)at(e.x,y-29,.7,()=>{diamond(-13,-1,.75);diamond(11,1,.7);},hop*.4);
  if(e.key==='k'){
    at(e.x,y,1,()=>{
      oval(0,25,53,12,'#ffffff47','#ba8744',2);
      L('M-52 14C-74 2 -49 -8 -41 2Q-36 11 -51 9M42 -24Q62 -42 63 -19Q55 -6 50 -19','#be8239',4);
      L('M-52 13C-74 1 -49 -9 -41 1Q-36 10 -51 8M42 -25Q62 -43 63 -20Q55 -7 50 -20',ivory,2);
    });
  }
  at(e.x,y,k,()=>beast(e.key,hop),e.bound?-.1:hop*.05);
  if(e.flash)disc(e.x,y,17,'#fff7ae88');
  if(e.hp<e.max||e.key==='k')bar(c,{x:e.x,y},Math.max(7-y,-k*(e.key==='k'?66:50)),e.hp/e.max,k*56,'#ff8459');
}
function effect(c,f){
  const a=clamp(f.life/f.span),x=f.x,y=f.y,k=f.kind,q=f.to||f;
  const mix=(m,n,v)=>m+(n-m)*v;
  c.save();
  c.globalAlpha=clamp(a*3);
  if(k==='arrow'||k==='spear'||k==='warp'||k==='leap'){
    const jump=k==='leap'||k==='warp',color=jump?k==='warp'?'#9667be':jade:f.boost?'#fb982b':'#f2ca73';
    const u=clamp((1-a)*1.36),px=mix(x,q.x,u),py=mix(y-13,q.y-9,u)-Math.sin(u*pi)*(jump?39:25);
    c.beginPath();c.moveTo(x,y-13);c.quadraticCurveTo((x+px)/2,(y+py)/2-32*u*u,px,py);
    c.lineWidth=jump?8:k==='spear'?6:3;c.strokeStyle=color+'b8';c.stroke();
    c.lineWidth=1.6;c.strokeStyle=ivory;c.stroke();
    if(!jump)at(px,py,.59,()=>arrow(k==='spear'||f.boost),Math.atan2(q.y-y-63*Math.cos(u*pi),q.x-x));
  }else if(['coin','loss','heal'].includes(k)){
    c.textAlign='center';c.font='bold 21px Georgia';c.lineWidth=4;c.strokeStyle='#fff5dc';
    c.fillStyle=k==='coin'?'#ac6718':k==='heal'?jade:rust;
    const msg=k==='loss'?'−'+f.value:k==='heal'?'+':f.value?'+'+f.value:'◆';
    c.strokeText(msg,x,y-42+24*a);c.fillText(msg,x,y-42+24*a);
  }else if(k==='slash'||k==='windCut'){
    const r=f.size||68;
    at(q.x,q.y-6,(1.08-a*.45)*r/55,()=>{
      P('M-54 -6Q-13 54 57 -13 Q9 68 -54 -6Z',k==='slash'?'#ffdf79':'#bcffe8',k==='slash'?'#db682e':jade,2);
      L('M-40 16Q5 49 48 3','#fffbe5',3);
    },Math.atan2(q.y-y,q.x-x)+a*1.8);
  }else{
    const color=({bolt:'#78569b',fire:'#e46a34',frost:'#4cabbc',wind:'#358678',fog:'#9163a6',build:jade,break:rust})[k]||'#da8c29';
    const r=(k==='bolt'?116:k==='wind'?95:f.size||38)*(1-a*a);
    if(k==='bolt'&&a>.46)at(x,y,1,()=>{
      L('M57 -430L-9 -147L19 -149L-12 -70L14 -73L0 0',color,11);
      L('M57 -430L-9 -147L19 -149L-12 -70L14 -73L0 0','#fff5b7',6);
    });
    if(k==='frost'||k==='fire'){
      c.beginPath();c.moveTo(x,y-15);c.lineTo(q.x,q.y);c.strokeStyle=color;c.lineWidth=4;c.stroke();c.strokeStyle=ivory;c.lineWidth=1.8;c.stroke();
    }
    ring(c,q,r,color,color+'26',false);ring(c,q,r*.88,'#fff3b9',null,false);
    for(let i=0;i<7;i++)at(q.x,q.y,1,()=>{
      at(0,r*(.54+.06*i),a,()=>{
        L('M0 -8V6',color,2);
        diamond(0,0,.82,ivory);
      });
    },i*pi*2/7+a);
  }
  c.restore();
}
class Scene{
  constructor(canvas){
    this.canvas=canvas;this.c=canvas.getContext('2d');
    this.base=document.createElement('canvas');
    this.fx=[];this.time=0;this.reduced=matchMedia('(prefers-reduced-motion: reduce)');
  }
  paint(b,ui,elapsed){
    const c=this.c,s=b.s,map=b.map;
    this.time+=elapsed;
    const time=this.reduced.matches?0:this.time;
    if(map!==this.map||this.base.width!==this.canvas.width){
      this.map=map;this.base.width=this.canvas.width;this.base.height=this.canvas.height;
      const bg=this.base.getContext('2d');use(bg);bg.scale(this.base.width/W,this.base.height/H);terrain(bg,map);
    }
    for(const e of b.events){
      const span=({arrow:.24,spear:.21,coin:.74,loss:1,bolt:.7,wind:.46,build:.44,leap:.45,warp:.6})[e.kind]||.34;
      this.fx.push({...e,span,life:span});
    }
    b.events.length=0;
    use(c);c.setTransform(1,0,0,1,0,0);c.drawImage(this.base,0,0);
    c.scale(this.canvas.width/W,this.canvas.height/H);
    if(ui.mode){
      for(const path of map.paths)route(c,path,48,ui.mode==='cast'?'#c392de35':'#42a79755');
    }
    const spot=ui.site>=0?map.pads[ui.site]:null;
    const chosen=s.towers[ui.site];
    if(spot){
      const t=chosen||(ui.card>=0?{type:ui.card,level:1,branch:0}:null);
      if(t){
        const r=stats(t).range*(t.type===0&&t.branch!==2&&s.fog?.66:1);
        ring(c,spot,r,'#417b68','#82b78735');
      }
      ring(c,spot,40+Math.sin(time*5)*2,jade,'#ffda7759',false);
    }
    for(const [i,p] of map.pads.entries()){
      const t=s.towers[i];
      if(!t){pad(c,p,ui.site===i||ui.card>=0);continue;}
      at(p.x,p.y-8,.91,()=>{shadow();tower(t,t.type===3?Math.sin(time*4):clamp(t.cd-.52)*2.5);});
      if(t.type===1){
        const r=t.rally;
        c.save();c.setLineDash([4,6]);c.lineWidth=2;c.strokeStyle='#4d847e';c.beginPath();c.moveTo(t.x,t.y+12);c.lineTo(r.x,r.y);c.stroke();c.restore();
        if(t.rest)bar(c,r,11,1-t.rest/(t.branch===1?3:5),40,'#ffe78e');
        else{
          shadow(r.x,r.y+13,22);
          at(r.x+8,r.y-9,.71,()=>warrior(1,t.caught?Math.sin(time*12):0),0,-1);
          bar(c,r,-45,t.guard/stats(t).guard,44,'#63e1cb');
        }
      }
    }
    if(s.phase==='ready'){
      map.paths.forEach((path,i)=>{
        const key=s.phase==='ready'?map.waves[s.wave][i].replaceAll('.','')[0]:'';
        if(key)monster(c,{key,...path.at(7),id:i,hp:1,max:1},time);
      });
    }
    const h=s.hero;
    oval(h.x,h.y+11,32,14,'#6ac29a78',jade,1.8);
    at(h.x,h.y-14,.76,()=>warrior(4,clamp((h.cd-.44)*3)),0,h.facing||-1);
    if(ui.mode==='move')ring(c,h,85,jade,'#57d09d24');
    const king=s.enemies.find(e=>e.key==='k');
    for(const e of s.enemies){
      if(e.jump){
        c.save();c.strokeStyle='#a0394d';c.lineWidth=3;c.setLineDash([7,5]);c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.jump.x,e.jump.y);c.stroke();c.restore();
        ring(c,e.jump,42+Math.sin(time*11)*4,'#ae3348','#ec613736');
      }
      if(e!==king)monster(c,e,time);
    }
    if(s.fog>0){
      c.save();c.globalAlpha=Math.min(1,s.fog*2);
      for(let i=0;i<11;i++){
        const x=(i*331+time*31)%970-156,y=i*53+11;
        at(x,y,1+(i%3)*.16,()=>{
          P('M-165 17Q-133 -2 -57 -6C-62 -37 -21 -41 -12 -21Q15 -49 48 -13C81 -18 88 5 153 3Q111 27 34 18Q-9 39 -57 14Z','#fcfaff88',null);
          L('M-121 12Q-82 3 -50 4C-60 -11 -35 -33 -23 -13Q-20 -3 -35 -6M18 10Q103 17 122 9','#ffffffb0',2);
        });
      }
      c.restore();
    }
    if(king)monster(c,king,time);
    if(chosen&&chosen.type!==1){
      const aim=b.target(chosen);
      if(aim){
        c.save();c.setLineDash([6,6]);c.strokeStyle='#953a25';c.lineWidth=2.8;
        c.beginPath();c.moveTo(chosen.x,chosen.y-10);c.lineTo(aim.x,aim.y-10);c.stroke();c.restore();
        const area=stats(chosen).area;
        const radius=area&&!(chosen.type===2&&chosen.branch===2)?area:22;
        ring(c,aim,radius,'#af4c28','#ffde711f',false);
      }
    }
    this.fx=this.fx.filter(f=>(f.life-=elapsed)>0);
    for(const f of this.fx)effect(c,f);
    if(ui.aim&&ui.mode){
      const p=ui.mode==='cast'?ui.aim:map.near(ui.aim);
      ring(c,p,ui.mode==='cast'?116:ui.mode==='move'?85:33,jade,'#59b58a38');
    }
  }
}
root.SpiritScene=Scene;
})(globalThis);
