const Sketch = (() => {
  'use strict';
  const B=Balance, img=new Image();
  img.src='cats.webp';
  const ready=img.decode();
  window.BooplandLoader?.waitFor(ready);
  const crop=[
    [47,4,332,390],[405,60,426,311],[881,8,331,381],
    [12,512,454,262],[485,414,281,408],[904,411,304,411],
    [32,832,368,408],[422,830,376,413],[833,831,406,411]
  ];
  const el=document.querySelector('#play'),stage=el.parentElement,ctx=el.getContext('2d');
  const width=650;
  let height=530,scale=1;
  const ink='#77563d', thin='#8f6846',cream='#fff1cf';
  function resize(){
    scale=Math.min(stage.clientWidth/width,stage.clientHeight/518,1.57);
    height=Math.min(810,stage.clientHeight/scale);
    const d=scale*Math.min(3,window.devicePixelRatio||1);
    el.width=Math.round(width*d);
    el.height=Math.round(height*d);
    el.style.width=width*scale+'px';
    el.style.height=height*scale+'px';
    ctx.setTransform(el.width/width,0,0,el.height/height,el.width/2,0);
    ctx.lineCap=ctx.lineJoin='round';
    ctx.imageSmoothingQuality='high';
  }
  function path(str,fill,stroke=ink,lw=1.9){
    const p=new Path2D(str);
    if(fill){ctx.fillStyle=fill;ctx.fill(p)}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke(p)}
  }
  function oval(x,y,w,h,fill,stroke,lw=1.6){
    ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,2*Math.PI);
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
  }
  function grad(y,y2,...colors){
    const g=ctx.createLinearGradient(0,y,0,y2);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    return g;
  }
  function soft(x,y,w,h,color){
    ctx.save();ctx.translate(x,y);ctx.scale(w,h);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,'#8b5a3000');
    oval(0,0,1,1,g);ctx.restore();
  }
  function paw(x,y,r,c) {
    ctx.save();ctx.translate(x,y);ctx.scale(r,r);
    path('M-9 5Q-4-6 0-5Q4-6 9 5Q12 13 3 11Q0 10-3 11Q-12 13-9 5Z',c,null);
    for(const sign of [-1,1]){
      oval(4*sign,-9,3,4,c);
      oval(10*sign,-4,2.6,3.6,c);
    }
    ctx.restore();
  }
  function bolt(x,y,r){
    oval(x,y,r,r,grad(y-r,y+r,'#fff0bd','#daa055'),ink,1.5);
    path('M'+(x-r*.41)+' '+(y+r*.38)+'l'+r*.82+' '+(-r*.76),null,thin,1.6);
  }
  function stand(x){
    ctx.save();ctx.translate(x,0);
    soft(-4,130,133,17,'#9b643a55');
    path('M-71 112Q-67 107-56 101L-20 13Q-14-3 3 1L18 2Q31 3 37 24L75 108Q77 121 68 126L-57 125Z',grad(0,118,'#62847b','#789485','#567468'));
    path('M-65 112L-25 17Q-20 1-3 1Q15 1 22 19L62 112Z',grad(9,113,'#a3b9a0','#91ae97','#759886'));
    path('M-55 110L-21 27M18 26L52 105',null,'#d4deae',2.3);
    path('M-26 105Q-30 104-27 98L-10 58Q-4 46 3 58L23 100Q26 105 21 105Z','#597a6a',ink,1.5);
    path('M-17 103L-2 65 16 103Z','#f7ecdb',null);
    path('M-72 112Q-70 108-62 108L66 109Q73 109 74 115L74 121Q73 128 67 128L-68 127Q-76 126-74 119Z',grad(108,128,'#efc286','#cc8850','#b77542'));
    path('M-69 114Q-27 112 70 115M-42 121Q-20 119 27 122',null,'#ffe1a5',1.5);
    for(const sign of [-1,1])bolt(55*sign,119,4.7);
    ctx.restore();
  }
  function plank(pivot){
    ctx.save();ctx.translate(-pivot,0);
    path('M-269 0Q-269-5-260-6Q-38-8 262-5Q270-5 270 2L270 21Q269 29 262 30Q0 32-263 29Q-271 27-270 20Z',grad(-6,30,'#ffe4a4','#eab272','#d59453','#c2814f'),ink,2.3);
    path('M-268 3Q-145 5 269 3L268-1Q267-4 260-4Q71-7-261-5Q-268-5-268 3Z','#ffe3a6','#ac7646',1.5);
    path('M-248 0Q-93-2 115-1M160 0H236',null,'#fff2c8',2);
    path('M-242 19C-188 20-185 14-146 17S-57 25 2 21S156 14 208 18L244 19M-230 24Q-204 20-178 22M-83 13Q-10 18 52 12M108 24Q147 20 199 24M-230 12L-192 11',null,'#aa6b4177',1.45);
    oval(-126,20,16,3.8,'#c48d56','#ab7143',1);oval(-125,20,7,1.9,'#9e673f');
    oval(176,15,11,3.4,'#cca067','#ab7143',1);oval(177,15,5,1.6,'#a06b46');
    for(let i=-9;i<=9;i++)path('M'+i*26+' 5v'+(i%2?'4':'7'),null,'#8c5e39',1.7);
    for(const sign of [-1,1]){
      ctx.save();ctx.scale(sign,1);
      path('M245-5Q253-8 265-6Q271-5 271 1L271 24Q270 31 263 31L245 30Z',grad(-5,31,'#ffcc99','#e98766','#bf6041'));
      path('M248 1H267M249 25H264',null,'#fac793',1.6);
      bolt(257,13,5);ctx.restore();
    }
    ctx.restore();
    oval(0,17,24,23,'#b78651',ink,2);
    oval(0,16,21,20,grad(-5,34,'#fff0b9','#f0be70','#e4a053'),ink);
    oval(0,16,16.7,16.3,null,'#fff0b590',2);
    paw(0,16,.89,'#965e3d');
  }
  function sprite(c,id,x,y,w,dir=1){
    const rect=crop[id],h=w*rect[3]/rect[2];
    c.save();c.translate(x,y);c.scale(dir,1);
    c.drawImage(img,...rect,-w/2,-h,w,h);c.restore();
  }
  function icon(id){
    const c=document.createElement('canvas');c.width=260;c.height=240;c.className='mini';c.ariaHidden='true';
    const a=c.getContext('2d');a.imageSmoothingQuality='high';
    sprite(a,id,130,235,Math.min(255,230*crop[id][2]/crop[id][3]));
    return c;
  }
  function kitty(b,t,mood,landing=0) {
    const w=b.w*1.11,h=w*crop[b.id][3]/crop[b.id][2];
    ctx.save();
    const breath=Math.sin(t*2.3+b.id)*.012;
    ctx.scale(1+landing*.09,1+breath-landing*.12);
    if(mood)ctx.rotate(mood*.07);
    sprite(ctx,b.id,0,0,w,b.dir);
    // Pink reaction strokes, a bead of sweat, and a startled tremble.
    if(mood){
      ctx.save();ctx.scale(mood,1);ctx.translate(w*.35,-h*.85);
      path('M0-4Q9-15 6-22 M9 1Q19-4 21-11',null,'#ca7149',3.6);
      path('M4 12Q-5 30 6 29Q14 29 4 12Z','#a9d5dc','#698790',1.45);
      ctx.restore();
    }
    ctx.restore();
  }
  function line(x,y,x2,y2,color,lw=2){
    path('M'+x+' '+y+'L'+x2+' '+y2,null,color,lw);
  }
  function sling(b,top,t){
    ctx.save();ctx.translate(b.x,top);
    const w=b.w*.6+6;
    for(const sign of [-1,1]){
      ctx.save();ctx.scale(sign,1);
      line(w-3,3,w*.63,-top+8,'#987750',5);
      line(w-4,3,w*.63-1,-top+8,'#e2b97d',2.8);
      ctx.setLineDash([1,6]);line(w-3,2,w*.63,-top+8,'#99673c',2);ctx.setLineDash([]);
      oval(w*.63,10-top,6,6,'#e5ae64',thin);
      ctx.restore();
    }
    path('M-'+w+' 0Q0-9 '+w+' 0L'+(w-5)+' 14Q0 24 -'+(w-5)+' 14Z',grad(-1,19,'#b5cfaf','#76a287','#699580'));
    path('M-'+(w-5)+' 5Q0 12 '+(w-5)+' 5',null,cream,1.8);
    soft(0,0,w,9,'#9a6a3b77');
    kitty(b,t,0);
    for(const sign of [-1,1]){
      ctx.save();ctx.scale(sign,1);
      path('M'+(w-4)+' -6q10-3 7 9l-4 8q-2 4-10 0Z','#f5b972',ink);
      ctx.restore();
    }
    ctx.restore();
  }
  function weight(b,y){
    ctx.save();ctx.translate(b.x,y);
    path('M-39-12Q-36-17-28-16L31-16Q42-16 42-3L41 6Q40 16 30 16L-30 16Q-42 16-42 6L-42-5Z','#fff8e6','#af8861',1.6);
    ctx.fillStyle=ink;ctx.textAlign='center';ctx.font='600 22px "Segoe UI",sans-serif';
    ctx.fillText(b.m.toLocaleString(document.documentElement.lang)+' kg',0,7);
    ctx.restore();
  }
  function draw(s,p,t,wait,reduce){
    if (!img.naturalWidth) return;
    ctx.clearRect(-325,0,width,height);
    const yy=height-149, top=157+(height-518)*.14;
    const aiming=s.phase==='aim',a=s.a;
    const live=aiming?p:s.contact;
    const guide=live?.risk?'#b65339':'#658361';
    const r=reduce?0:t;
    // Thin travel rail. The aim and input share one coordinate system.
    path('M-283 10Q-22 8 283 10',null,'#b39c735c',2.4);
    for(const x of [-284,284])oval(x,10,3.8,4,'#b29a73');
    if(aiming) {
      const x=B.center(p.b), y=yy+(x-s.pivot)*Math.sin(a);
      ctx.setLineDash([6,9]);
      line(x,top+22,x,y-13,guide,2.7);
      ctx.setLineDash([]);
    }
    ctx.save();ctx.translate(s.pivot,yy);
    stand(0);
    ctx.save();ctx.rotate(a);
    plank(s.pivot);
    ctx.translate(-s.pivot,0);
    for(const b of s.row){
      if (b===s.fallen)continue;
      ctx.save();ctx.translate(b.x,0);
      soft(0,0,b.w*.64,8,'#8b582c99');
      const squash=s.phase==='rock'&&s.time<22?Math.sin(Math.PI*s.time/22)*(b===live.b?1:.4):0;
      kitty(b,r,Math.abs(a)>11*B.rad||b.v||s.phase==='lost'?Math.sign(a)||1:0,squash);
      if (aiming){
        oval(b.dir*b.offset,4,4,4,'#fff6d6',thin);
      }
      ctx.restore();
    }
    if(aiming){
      const x=B.center(p.b);
      const w=p.b.w;
      ctx.save();ctx.translate(p.b.x,0);ctx.globalAlpha=.24;
      sprite(ctx,p.b.id,0,0,w*1.11,p.b.dir);ctx.restore();
      line(p.b.x-w/2,0,p.b.x+w/2,0,guide,5);
      oval(x,0,7,7,guide,cream,2.2);
      for(let i=0;i<s.row.length;i++){
        const b=s.row[i],dest=p.row[i+(i>=p.i?1:0)];
        if(Math.abs(dest.x-b.x)<5)continue;
        const end=B.clamp(dest.x,-265,265);
        const sign=Math.sign(dest.x-b.x);
        line(b.x,18,end,18,guide,3.5);
        line(end,18,end-8*sign,12,guide,3);
        line(end,18,end-8*sign,24,guide,3);
      }
    }
    ctx.restore();ctx.restore();
    if(aiming){
      sling(p.b,top,r);
      const compact=height<590;
      if(compact){
        const side=p.b.x>0?-1:1;
        weight({x:p.b.x+side*(p.b.w*.65+77),m:p.b.m},top-68);
      }else weight(p.b,top+39);
      const x=B.center(p.b),y=yy+(x-s.pivot)*Math.sin(a);
      const h=p.b.w*1.11*crop[p.b.id][3]/crop[p.b.id][2];
      const mark=Math.min(y-32,Math.max(top+(compact?35:78),y-h-28))+Math.sin(r*4)*3;
      path('M'+(x-12)+' '+(mark-5)+'l12 11 12-11',null,guide,4.5);
      if (!s.moves.length){
        for (const side of [-1,1]){
          const x=p.b.x+side*(p.b.w*.65+27+3*Math.sin(r*4));
          if(Math.abs(x)>298)continue;
          line(x,top-35,x-13*side,top-46,thin,3);
          line(x,top-35,x-13*side,top-24,thin,3);
        }
      }
    }else if(s.phase==='drop'){
      const f=s.time/45;
      const b=live.b;
      const x=s.pivot+(b.x-s.pivot)*Math.cos(a), y=yy+(b.x-s.pivot)*Math.sin(a);
      const approach=Math.min((y-top)*.52,74);
      const fall=f<.49?top+(y-top-approach)*(f/.49)**2:y-approach*(1-f)/.51;
      ctx.save();ctx.translate(b.x+(x-b.x)*f,fall);ctx.rotate(a*f);kitty(b,r,0);ctx.restore();
    }else if(s.phase==='lost'){
      const b=s.fallen,sign=Math.sign(b.x),f=Math.min(wait/.58,1);
      ctx.save();ctx.translate(s.pivot+(b.x-s.pivot)*Math.cos(a)+sign*f*45,yy+(b.x-s.pivot)*Math.sin(a)+f*f*310-36*f);ctx.rotate(a+sign*f*.84);
      kitty(b,r,sign);ctx.restore();
    }else if(s.phase==='won'){
      for(const b of s.row){
        ctx.save();ctx.translate(s.pivot+(b.x-s.pivot)*Math.cos(a),yy+(b.x-s.pivot)*Math.sin(a)-b.w*1.11*crop[b.id][3]/crop[b.id][2]-19);
        ctx.scale(1+Math.sin(r*6+b.id)*.08,1);
        path('M0 7C-29-9-7-22 0-11C11-22 24-6 0 7Z','#ea9374','#b8644d',1.5);
        ctx.restore();
      }
    }
  }
  return {ready,resize,draw,icon};
})();
