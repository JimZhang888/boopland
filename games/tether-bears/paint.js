/* Art is drawn at the device scale. The static fur and fabric details use
   transparent stamps. The limbs, scarf ends, rope and grips move independently. */
const Paint = (() => {
  'use strict';
  if(typeof Swing==='undefined')return null;
  const {clamp,LONG,SHORT}=Swing;
  const INK='#704731', HONEY='#d89843', GREEN='#627e5a', PI=Math.PI;
  const coat=[
    {light:'#ffdfa0',mid:'#e9aa69',shade:'#bd7447',pencil:'#935f3d',ear:'#da8666',band:'#dc6049',dark:'#a84433',hi:'#ffa776',mark:'#b84735'},
    {light:'#fffef1',mid:'#fbf2d6',shade:'#dfc5a7',pencil:'#956f53',ear:'#edaf99',band:'#508cb2',dark:'#366384',hi:'#99cde2',mark:'#326e96'}
  ];
  let c;
  function shape(path,fill,edge,w=1.6){
    if(typeof path==='string')path=new Path2D(path);
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(path)}
  }
  function oval(x,y,rx,ry,fill,edge,w,rot=0){
    const p=new Path2D();p.ellipse(x,y,rx,ry,rot,0,PI*2);shape(p,fill,edge,w)
  }
  function line(x,y,X,Y,col,w){
    const p=new Path2D();p.moveTo(x,y);p.lineTo(X,Y);shape(p,null,col,w)
  }
  function local(x,y,rot=0,k=1){
    c.save();c.translate(x,y);if(rot)c.rotate(rot);if(k!==1)c.scale(k,k);
  }
  function grad(y,h,...cols){
    let g=c.createLinearGradient(0,y,0,y+h);
    cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g;
  }
  function stamp(f,w=120,h=120,scale=3){
    let save=c;const el=document.createElement('canvas');el.width=w*scale;el.height=h*scale;
    c=el.getContext('2d');c.lineCap=c.lineJoin='round';c.scale(scale,scale);c.translate(w/2,h/2);f();c=save;
    return (x=0,y=0)=>c.drawImage(el,x-w/2,y-h/2,w,h);
  }
  const heads=coat.map((b,i)=>stamp(()=>{
    for(const s of [-1,1]){
      local(s*26,-21,s*.22);
      oval(0,0,12.4,13.2,grad(-12,25,b.light,b.mid,b.shade),b.pencil);
      oval(0,1,7.8,8.4,grad(-8,17,b.shade,b.ear,'#ffc6a8'),b.pencil,1);
      shape('M-10 -2Q-10 -8 -4 -10',null,'#fff7db',1.3);
      c.restore();
    }
    const form='M-36 -3 Q-35 -23 -11 -27 Q-10 -30 -5 -31 L-6 -28 Q1 -33 6 -29 L4 -27 Q31 -26 36 -4 Q39 0 37 2 L39 7 L37 6 Q39 18 23 24 Q12 29 -8 27 Q-33 25 -37 12 L-39 11 L-37 6 L-39 5 Z';
    shape(form,grad(-27,62,b.light,b.mid,b.mid,b.shade),b.pencil,1.8);
    shape('M-32 -8Q-29 -19 -14 -23 M-10 -24l5 -1 M12 -23q9 1 14 8',null,'#fffee59e',2.6);
    // Short, directional pencil marks near the cheek and brow.
    for(let j=0;j<2;j++){
      local(0,0);if(j)c.scale(-1,1);
      for(let k=0;k<7;k++){
        let x=34-k*1.62,y=9+Math.sin(k*.17)*12+(k%2)*1.6;
        line(x,y,x-3,y+2,b.pencil+'60',.8);
      }
      shape('M29 -10l2 3 M32 -4l1 2 M23 -18l3 2 M15 22l-3 2 M7 24l-2 1',null,b.pencil+'64',.85);
      oval(23,10,8,4.4,i?'#f4a19285':'#ef856984');
      for(let n=-1;n<=1;n++)line(23+n*3,9,22+n*3,11,'#bb665472',.9);
      c.restore();
    }
    shape('M-11 12C-11 -2 14 -4 15 11Q16 22 2 22Q-11 22 -11 12Z',i?'#fffef5':'#fff0ca','#ba8a5c55',.8);
  },88,78));
  function face(i,mood,look=1){
    heads[i]();
    local(look*2,-1);
    for(let j of [-1,1]){
      local(j*15,3);
      if(mood==='joy')shape('M-4 1Q0 -6 4 1',null,INK,2.7);
      else if(mood==='squeeze')shape(j===-1?'M-3 -3L3 0L-3 3':'M3 -3L-3 0L3 3',null,INK,2.2);
      else if(mood==='blink')line(-3,0,3,0,INK,2.1);
      else {
        oval(0,0,3.05,4.25,'#533422');
        oval(.95,-1.45,1,1.12,'#fffef0');
      }
      if(mood==='oops'||mood==='pull')line(-3,-9+j,3,-9-j,'#875233',1.6);
      c.restore();
    }
    shape('M-3 6C-2 4 6 4 6 7Q6 10 1 11Q-4 9 -3 6Z','#583626');
    line(-1,6,1,6,'#f7c4a3',.9);
    if(mood==='oops')oval(1,15,2,2.4,INK);
    else if(mood==='joy'||mood==='fly'){
      shape('M-4 13Q0 15 6 12Q3 23 -4 13Z','#a5503e',INK,1.3);
      line(0,16,2,16,'#ffb49d',1.2);
    }else shape('M1 11v2M-4 14Q-1 17 1 13Q3 17 6 13',null,INK,1.56);
    c.restore()
  }
  
  function wool(b){return grad(-6,17,b.hi,b.band,b.dark)}
  function neck(b){
    shape('M-25 -4 Q-6 1 24 -5 Q31 -2 25 7 Q-1 16 -25 8 Q-31 1 -25 -4Z',wool(b),b.dark,1.55);
    shape('M-24 0Q-13 5 14 2M-21 6l3 1 M-15 7l2 .5 M19 4l3 -1',null,'#ffedc6c9',1.35);
    for(let j=-2;j<=2;j++)line(4*j,7.5,4*j+1,10,b.dark+'c5',1);
  }
  const bodies=coat.map(b=>stamp(()=>{
    shape('M-19 -18C-27 -8 -30 7 -22 17C-15 28 16 29 23 16Q31 4 18 -19 Z',grad(-22,49,b.shade,b.mid,b.shade),b.pencil,1.6);
    oval(0,6,16,15,b.light);
    shape('M-21 6l1 2M-19 9l1 2M15 16l-3 2M-10 18l2 1',null,b.pencil,1);
  },60,60));
  function paws(b,x,y,r,show){
    local(x,y,r);
    oval(0,0,10,12,grad(-10,24,b.light,b.mid,b.shade),b.pencil,1.5);
    if(show){
      oval(0,2,5,4.5,b.ear,b.shade,1);
      for(let k=-1;k<=1;k++)oval(k*4,-4+Math.abs(k),1.5,1.8,b.ear);
    } else shape('M-4 -8q-1 2 0 3M0 -9v3',null,b.pencil,1);
    c.restore();
  }
  function arm(b,x,y,X,Y){
    let p=new Path2D();p.moveTo(x,y);p.quadraticCurveTo((x+X)/2+(X-x)*.23,(Y+y)/2+5,X,Y);
    shape(p,null,b.pencil,19);shape(p,null,b.mid,16);paws(b,X,Y,.32,false)
  }
  function bear(i,pt,tilt,wind,mood,stretch,reel,dir,clock){
    const b=coat[i];
    local(pt.x,pt.y,tilt);c.scale(dir,1);
    // Skeleton origin at the gripping paw, so the hand never slips off the ring.
    const x=-33+4*(1-stretch);
    c.scale(1.1,1.1);local(x,64);
    local(-15,-11,-.3+wind*.6);
    shape('M2 -3 C-21 0 -21 15 -45 6 L-46 -7 Q-34 1 -23 -5 Q-11 -12 2 -9Z',grad(-10,25,b.hi,b.band,b.dark),b.dark,1.6);
    shape('M-39 -4l-1 12 M-35 -3l-1 12',null,'#fff2ca',1.9);
    for(let j=0;j<4;j++)line(-46,j*3-5,-50,j*3-6,b.dark,1.5);
    c.restore();
    local(-21,-7,-.92+wind*.54);
    shape('M4 -7Q-12 -11 -33 -5L-32 6Q-14 2 3 6Z',b.band,b.dark,1.45);
    line(-27,-6,-26,4,'#fff3cf',2.2);
    for(let j=0;j<4;j++)line(-32,j*3-4,-36,j*3-3,b.dark,1.3);
    c.restore();
    const kick=Math.sin(clock*6+i)*2;
    paws(b,-16-7*wind,18-kick,-.45-wind*.6,true);
    bodies[i]();
    // A small second strand keeps the waist attachment legible as the line changes sides.
    const harness='M-24 4Q-4 12 24 4';
    shape(harness,null,'#945f34',5.5);shape(harness,null,'#f0b357',3.8);
    c.setLineDash([2.6,4]);shape(harness,null,'#fff0b9',2.6);c.setLineDash([]);
    paws(b,14+wind*3,19+kick,.24+wind*.26,true);
    arm(b,18,-10,-x,-64);
    neck(b);
    local(-1,-30,-tilt*dir*.38-.08-stretch*.12);
    face(i,mood);c.restore();
    if(reel)arm(b,-18,-5,4,8);
    else arm(b,-17,-4,-30-8*stretch,4-6*wind);
    c.restore();
    paws(b,0,0,.14,false);
    c.restore();
  }
  function sparkle(x,y,z,fill='#f9bf45'){
    local(x,y,0,z);
    shape('M0 -10Q1 -1 8 0 Q1 1 0 10Q-2 1 -8 0Q-1 -1 0 -10Z',fill,'#aa662b',1.05);
    c.restore()
  }
  function paw(x,y,k,color){
    local(x,y,-.13,k);shape('M-7 7Q-8 4 -3 0Q0 -4 4 0Q10 6 6 8Q3 9 0 8Q-5 10 -7 7',color);
    oval(-8,-2,2.3,3.4,color,null,0,-.41);oval(-2,-6,2.35,3.6,color,null,0,-.12);
    oval(4,-6,2.4,3.5,color,null,0,.17);oval(9,-1,2.2,3.1,color,null,0,.52);c.restore()
  }
  function bell(x,y,k){
    local(x,y,0,k);
    oval(0,-9,3,4,'#f3c664',INK,1.3);
    oval(1,9,3,3,'#c87732',INK,1);
    shape('M-11 7Q-7 4 -7 -3C-6 -12 7 -12 8 -2Q8 4 11 6Q6 11 -11 7Z',grad(-9,19,'#fff095','#ffca53','#da8d28'),INK,1.5);
    shape('M-9 5Q2 7 9 4M-4 -4l-1 4',null,'#fff8ce',2);
    c.restore()
  }
  function icon(el,i,mood='smile'){
    c=el.getContext('2d');c.clearRect(0,0,el.width,el.height);
    c.lineCap=c.lineJoin='round';
    local(el.width/2,el.height*.51,0,el.width/96);
    if(i===2)bell(0,0,3.5);
    else {local(-1,23,0,1.16);neck(coat[i]);c.restore();local(0,-5,-.08);face(i,mood);c.restore()}
    c.restore();
  }
  function rail(x,y,kind,finish,hook,motion){
    local(x,y-22);
    const top=-Math.max(43,motion);
    // Turned wooden stoppers and double strand hangers.
    const wood=grad(top-10,19,'#fff1c7','#e3b273','#bc8151');
    if(kind==='v'||kind==='h'||kind==='w'){
      const a=kind==='v'?0:kind==='h'?57:34, b=kind==='h'?0:kind==='v'?81:34;
      c.save();c.setLineDash([4,5]);
      if(kind==='w')oval(0,0,a,b,null,'#819486',2.4);
      else line(-a,-b,a,b,'#819486',2.5);
      c.restore();
      for(let s of [-1,1]){
        if(kind!=='w')oval(s*a,s*b,4,4,'#dfdab8','#827357',1.4);
        else {local(0,0,s*PI/2);shape('M-7 -39L0 -34L-7 -29',null,'#718875',2.5);c.restore()}
      }
    }
    const tx=hook?hook.x-x:0,ty=hook?hook.y-y-24:-24;
    const mount=Math.min(top,ty-14);
    line(-1,mount,tx,ty,'#937652',4);line(-1,mount,tx,ty,'#f7d59a',1.8);
    if(kind==='s'){
      const d=(-top-34)/7;
      for(let j=0;j<7;j++){
        let y0=top+6+j*d;
        line(0,y0,(-1)**j*6,y0+d*.5,'#876657',2.5);
        line((-1)**j*6,y0+d*.5,0,y0+d,'#876657',2.5);
      }
    }
    local(0,mount,-.045);
    shape('M-18 -4Q-16 -9 -11 -8L14 -7Q20 -5 17 5Q16 8 9 7L-13 7Q-20 6 -18 -4Z',wood,'#886344',1.35);
    shape('M-12 -4L8 -3M4 4l8 -1',null,'#fff5d3',1.35);
    for(let j of [-11,11])oval(j,0,1.8,1.8,'#875936');
    if(finish){
      shape('M4 2L5 -33',null,INK,2.6);
      shape('M6 -31Q21 -37 40 -27L31 -20L39 -10Q25 -17 6 -12Z','#d76b51','#8b4c33',1.65);
      paw(19,-23,.64,'#fff2c6');
    }
    c.restore();c.restore();
  }
  function ring(pt,i,lit,held,pair,clock){
    local(pt.x,pt.y-22);
    let b=coat[i],gold=pt.kind==='bell';
    const dark=held?'#607650':gold?'#98602e':b.dark;
    const main=held?'#92ac77':gold?'#f5bc4a':b.band;
    if(lit){
      oval(0,0,38,38,'#ffcc5550');
      oval(0,0,33+Math.sin(clock*10)*3,33+Math.sin(clock*10)*3,null,'#efb84c',2.1);
      sparkle(-30,-20,1.08);sparkle(32,-6,1.37);sparkle(21,27,.78)
    }
    local(0,-24,.03);
    shape('M-6 -10H6L7 4L-6 5Z','#e1ae6b','#855e3e',1.35);
    line(-4,-7,4,-7,'#fff0c8',1.4);c.restore();
    oval(0,.5,22,22,null,dark,10);
    oval(0,0,22,22,null,main,6.8);
    shape('M-20 -7Q-15 -21 -3 -21 M9 -19l4 2',null,held?'#f5f1b1':'#fff0d5',2.35);
    if(pt.kind==='r'||gold){
      for(let s of [-1,1]){local(s*22,0);line(-3,-6,3,-6,'#ffda67',3.2);line(-3,0,3,0,'#ffda67',3.2);c.restore()}
    }
    if(!held){
      oval(0,0,15.5,15.5,lit?'#fff2bf':'#fffaf0');
      if(lit&&pt.centered) sparkle(0,0,1.52);
      else if(gold)bell(0,0,1.04);
      else if(pt.kind==='p'&&pair){paw(-6,1,.65,coat[0].band);paw(6,-1,.65,coat[1].band)}
      else if(pt.kind==='p')sparkle(0,0,1.3);
      else if(pt.kind==='r')shape('M-12 -6L-5 0L-12 6 M12 -6L5 0L12 6',null,b.mark,3);
      else paw(0,0,1,b.band);
    }else shape('M-8 0l5 5L8 -6',null,GREEN,3.3);
    c.restore();
  }
  function string(from,to,slack,reel){
    const p=new Path2D();
    const dx=to.x-from.x,dy=to.y-from.y;
    p.moveTo(from.x,from.y);
    p.quadraticCurveTo(from.x+dx/2,from.y+dy/2+slack,to.x,to.y);
    shape(p,null,'#744932',7);
    shape(p,null,'#efb65f',4.6);
    c.setLineDash([3,5]);shape(p,null,'#fff2d0',3.8);c.setLineDash([]);
    if(reel>.05){
      local(from.x+dx*.46,from.y+dy*.46+slack*.5,Math.atan2(dy,dx),reel);
      shape('M4 -11L-5 0L4 11M16 -11L7 0L16 11',null,'#fffcdd',6);
      shape('M4 -11L-5 0L4 11M16 -11L7 0L16 11',null,'#a36a34',3);c.restore()
    }
  }
  function fleck(){
    let n=384,el=document.createElement('canvas');
    el.width=el.height=n;
    const g=el.getContext('2d'),img=g.createImageData(n,n);
    let seed=35271;
    function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
    for(let j=0;j<img.data.length;j+=4){
      img.data[j]=img.data[j+1]=img.data[j+2]=rnd()>.49?255:47;
      img.data[j+3]=rnd()*20;
    }
    g.putImageData(img,0,0);
    for(let k=0;k<1250;k++){
      let x=rnd()*n,y=rnd()*n;
      g.strokeStyle='rgba(107,71,29,.055)';g.beginPath();g.moveTo(x,y);
      g.lineTo(x+rnd()*6,y-rnd()*4);g.stroke();
    }
    document.documentElement.style.setProperty('--grain','url('+el.toDataURL()+')');
  }
  function arc(r,rad,alpha,col){
    c.save();c.globalAlpha=alpha;
    const top=Math.atan2(1,r.ring.dy/rad);
    let p=new Path2D();
    for(let a=-1.55;a<top;a+=.04){
      let x=r.pivot.x+Math.sin(a)*rad,y=r.pivot.y+Math.cos(a)*rad;
      if(a===-1.55)p.moveTo(x,y);else p.lineTo(x,y)
    }
    c.setLineDash([4,9]);shape(p,null,col,2.5);c.setLineDash([]);
    local(r.pivot.x+rad*.66,r.pivot.y+rad*.752,-.72);
    shape('M-4 -6L5 0L-4 6',null,col,3);c.restore();c.restore()
  }
  class Stage{
    constructor(el){
      fleck();this.el=el;this.reduced=matchMedia('(prefers-reduced-motion:reduce)');
      this.resize();this.sparks=[];this.trail=[];
    }
    resize(){
      this.w=this.el.clientWidth;this.h=this.el.clientHeight;
      this.dpr=Math.min(devicePixelRatio||1,2.25);
      this.el.width=Math.round(this.w*this.dpr);this.el.height=Math.round(this.h*this.dpr);
    }
    reset(r){this.camX=r.s.x;this.camY=r.s.y;this.last=null;this.sparks=[];this.trail=[]}
    event(e,r){
      if(e.type!=='grip')return;
      this.last={x:this.prev.x,y:this.prev.y};
      this.trail=[];
      for(let i=0;i<(this.reduced.matches?3:14);i++){
        let a=i*2.4;
        this.sparks.push({x:e.p.x,y:e.p.y-25,dx:Math.cos(a)*(60+i*7),dy:Math.sin(a)*130-55,t:0,i})
      }
    }
    draw(r,ui,dt){
      c=this.el.getContext('2d');
      const {w,h,dpr}=this,{s,free,pivot,anchor}=r, end=r.end==='win',other=1-anchor;
      const moving=!this.reduced.matches;
      const now=moving?ui.clock:0;
      this.prev={...pivot};
      c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);c.lineCap=c.lineJoin='round';
      const fullWidth=556+({w:34,h:57}[r.ring.kind]||0);
      const scale=Math.min(w/fullWidth,h/475);
      if(scale<=0)return;
      const span=w/scale;
      const lead=Math.min(56,Math.max(0,(span-556)*.24));
      const rise=Math.min(36,Math.max(0,(h/scale-500)*.18));
      let follow=moving?1-Math.exp(-dt*11):1;
      this.camX+=((end?pivot.x:s.x)-this.camX)*follow;
      this.camY+=((end?pivot.y:s.y)-this.camY)*follow;
      // Keep the swinging bear and the next grip visible on a narrow phone.
      const shiftX=clamp((680-span)/120,0,1)*Math.min(39,(680-fullWidth)/3)*clamp((-free.x+pivot.x-12)/150,0,1);
      const shiftY=end?0:Math.min(0,h/scale/2+54+rise-(free.y-s.y+119));
      const ox=w/2-lead-(this.camX-shiftX)*scale, oy=h/2-(this.camY+54+rise-shiftY)*scale;
      
      local(ox,oy,0,scale);
      const who=end?anchor:other;
      let k=coat[who],goal=r.ring.kind,finish=s.step===r.course.length-1||end;
      let through=goal==='b'?r.targets[0]:r.targets.at(-1);
      // Just the last and next grips peek through the margins.
      if(this.last&&!end){
        c.save();c.globalAlpha=.26;
        rail(this.last.x,this.last.y,'f',false,false,109+rise);ring(this.last,anchor,false,true);
        c.restore()
      }
      if(!finish&&span>670){
        const next=r.course[s.step+1],p={x:through.x+(next.kind==='r'?126:204),y:through.y+next.dy};
        c.save();c.globalAlpha=.29;
        rail(p.x,p.y,'f',s.step+2===r.course.length,false,100+rise);
        ring(p,anchor,false,false);c.restore();
      }
      if(!end){
        arc(r,r.len,.65,k.band);
        if(r.slack&&r.pull<.45)arc(r,SHORT,.52,HONEY);
        if(moving&&dt>0){
          if(!this.trail.length||Math.hypot(free.x-this.trail.at(-1).x,free.y-this.trail.at(-1).y)>5)
            this.trail.push({...free});
          if(this.trail.length>12)this.trail.shift();
          this.trail.forEach((p,j)=>oval(p.x,p.y,j*.42,j*.42,k.band+'65'))
        }
      }
      const sink=r.previous?.kind==='s';
      rail(pivot.x,pivot.y,sink?'s':'f',false,null,Math.min(113+rise,h/scale/2-103-rise)+pivot.y-s.y);
      ring(pivot,end?other:anchor,false,true);
      for(let p of r.targets){
        let rest=end?p:r.aim(p.kind==='bell'?r.ring.dy*.55:r.ring.dy,p.kind==='bell'?'r':p.kind,0);
        if(!end&&(p.kind==='v'||p.kind==='h'||p.kind==='w')){
          rest.x=s.x+Math.sqrt(LONG*LONG-r.ring.dy**2);rest.y=s.y+r.ring.dy;
        }
        rail(rest.x,rest.y,p.kind,finish&&p===through,p,Math.min(104+rise,h/scale/2-105-rise+rest.y-pivot.y-(finish?25:0)));

        ring(p,who,p.close||end,end,s.duo,now);
        if(!end&&p===through&&!p.close&&!(r.held&&r.ring.kind==='b')){
          local(p.x+36,p.y-49+Math.sin(now*4)*3,-.25);
          shape('M0 -8L-8 1L0 9',null,k.band,3.6);c.restore();
        }
      }
      const pull=r.held&&r.slack||r.bracing;
      let reach=clamp((r.a+.45)*.8,0,1);
      let swing=end?through:free;
      let direction=(swing.x>pivot.x?1:-1);
      let tilt=end?0:clamp(r.vel*.128,-.5,.5);
      const bx=pivot.x-29,by=pivot.y+72;
      const fx=swing.x-33*Math.cos(tilt)-Math.sin(tilt)*70,fy=swing.y-33*Math.sin(tilt)+Math.cos(tilt)*70;
      let tension=clamp(Math.abs(r.vel)/3+r.pull+.14,0,1);
      string({x:bx,y:by},{x:fx,y:fy},(1-tension)*29,r.pull);
      if(!end&&r.tension>0){
        // Display stored motion along the tether.
        const dx=fx-bx,dy=fy-by,k=r.tension/(.62*.54);
        local(bx+dx*.5,by+dy*.5+(1-tension)*14,Math.atan2(dy,dx),1);
        line(-24,0,24,0,'#624634',11);line(-23,0,23,0,'#fff4d3',7);
        line(-23,0,-23+46*k,0,r.bracing?'#368369':'#d26534',6);c.restore()
      }
      let grip=end||ui.flash>0?'joy':pull?'pull':now%4.5>4.36?'blink':'smile';
      let airborne=end?'joy':ui.ouch>0?'oops':r.near?'joy':r.vel>1?'fly':r.vel<-2?'squeeze':'smile';
      bear(end?other:anchor,pivot,.04*direction+Math.sin(now*2)*.035,-.49,grip,0,pull,1,now);
      if(!end && pull){
        for(let a=0;a<3;a++)oval(bx-2,by+5+a*3,15,6,null,'#a6713d',2.5)
      }
      bear(who,swing,tilt,clamp(r.vel*.29,-1,1),airborne,reach,false,1,now+.71);
      if(!end&&r.near){
        sparkle(swing.x+21,swing.y+4,1.19);
        sparkle(swing.x+32,swing.y+20,.68)
      } else if(!end&&ui.ouch>0){
        shape('M'+(fx-47)+' '+(fy-38)+'l12 12m0 -12l-12 12',null,'#ac5036',3.5)
      }
      for(let p of this.sparks){
        p.t+=dt;p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy+=315*dt;
        let z=Math.max(.01,1-p.t/.76);c.globalAlpha=z;
        if(p.i%3)sparkle(p.x,p.y,z);else oval(p.x,p.y,4*z,3*z,k.band);
      }
      this.sparks=this.sparks.filter(p=>p.t<.76);
      c.restore();
    }
  }
  return {Stage,icon};
})();
