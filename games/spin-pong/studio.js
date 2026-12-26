/* Original pencil and wash drawings. The court is cached at display
   resolution. All moving parts use the same logical table projection. */
window.SpinArt = (() => {
  'use strict';
  const ink='#654d3a', chalk='#fff6d8', teal='#365e58', tau=Math.PI*2;
  const {clamp,position}=Rally;
  function layer(w,h) {
    const c=document.createElement('canvas');
    c.width=Math.max(1,w); c.height=Math.max(1,h);
    return c;
  }
  let ctx,seed=713;
  function noise() { seed=(seed*16807)%2147483647;return seed/2147483647; }
  function style(o) {ctx=o;ctx.lineJoin='round';ctx.lineCap='round';}
  function local(x,y,s,angle,paint,sy=s) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(s,sy);paint();ctx.restore();
  }
  function alpha(q,paint){ctx.save();ctx.globalAlpha*=clamp(q,0,1);paint();ctx.restore();}
  function grad(x,y,x2,y2,...colors) {
    const g=ctx.createLinearGradient(x,y,x2,y2);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
  }
  function path(p,fill,stroke=ink,w=1.4) {
    if(typeof p==='string')p=new Path2D(p);
    if(fill){ctx.fillStyle=fill;ctx.fill(p);}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke(p);}
  }
  function line(p,color=ink,w=1.2){path(p,null,color,w);}
  function oval(x,y,rx,ry,fill,stroke=null,w=1.2,a=0) {
    let p=new Path2D();p.ellipse(x,y,rx,ry,a,0,tau);path(p,fill,stroke,w);
  }
  function shadow(x,y,rx,ry,color='#70503136') {
    local(x,y,rx,0,()=>{
      const g=ctx.createRadialGradient(0,0,.1,0,0,1);
      g.addColorStop(0,color);g.addColorStop(1,'#63493500');oval(0,0,1,1,g);
    },ry);
  }
  function texture(){
    const c=layer(240,240),p=c.getContext('2d'),im=p.createImageData(240,240);
    seed=721;
    for(let i=0;i<im.data.length;i+=4){
      const bright=noise()>.5;
      im.data[i]=bright?255:76;im.data[i+1]=bright?247:49;im.data[i+2]=bright?222:34;
      im.data[i+3]=noise()**2*47;
    }
    p.putImageData(im,0,0);
    p.lineWidth=.65;
    for(let i=0;i<300;i++){
      p.strokeStyle=i%2?'#fff1c429':'#62422e15';
      const x=noise()*240,y=noise()*240;
      p.beginPath();p.moveTo(x,y);p.lineTo(x+2+noise()*6,y+noise()*8-4);p.stroke();
    }
    return c;
  }
  const paper=texture();
  function grain(width,height,strength=1) {
    alpha(strength,()=>{ctx.fillStyle=ctx.createPattern(paper,'repeat');ctx.fillRect(0,0,width,height);});
  }
  function paw(x,y,scale,fill) {
    local(x,y,scale,-.12,()=>{
      path('M-6 4 Q-4 -1 -1 -1 Q2 -2 6 4 Q8 9 2 8 Q0 7 -3 8 Q-9 9 -6 4',fill,null);
      [-1.3,-.46,.46,1.3].forEach(n=>oval(n*5.4,-7+2.55*n*n,2.05,2.96,fill,null,0,n*.44));
    });
  }
  function paddle(x,y,r,angle,red,tilt=1) {
    local(x,y,r/50,angle,()=>{
      // alternating maple and dark veneers at the blade edge
      ctx.save();ctx.scale(tilt,1);
      path('M-10 45 C-36 38 -51 22 -49 -6 C-47 -37 -28 -50 2 -50 C30 -50 50 -34 50 -5 C51 24 32 39 9 45 L8 50 L-10 50Z','#a66546',ink,2);
      path('M-11 42 C-34 37 -50 19 -49 -9 C-47 -36 -26 -53 0 -53 C29 -53 47 -35 47 -10 C48 17 31 36 9 42Z','#f3c886',ink,1.6);
      path('M-9 36 C-35 33 -50 12 -48 -12 C-47 -38 -28 -55 0 -54 C29 -53 46 -37 46 -11 C46 13 29 35 9 36Z',
        red?grad(-21,-43,19,41,'#f58a61','#df5949','#bc4540'):grad(-27,-43,25,39,'#648486','#405a60','#30454a'),ink,1.6);
      line('M-44 -13 C-42 -38 -23 -51 0 -50 M-42 -4 L-43 -8','#fff5c799',1.7);
      line('M-37 15 Q-28 29 -9 31 M10 38 Q38 30 45 6','#64322f80',1);
      seed=1389;
      for(let i=0;i<260;i++){
        const a=tau*noise(),u=42*Math.sqrt(noise());
        oval(Math.sin(a)*u,-9+Math.cos(a)*u*.95,noise()*.89,.66,i%2?'#ffecc333':'#64352a26');
      }
      paw(0,17,1.11,red?'#ffda92':'#c2d6bc');
      ctx.restore();
      path('M-13 33 Q-4 30 12 33 C8 49 10 67 14 91 Q8 98 -13 96 Q-9 56 -13 33Z',
        grad(-12,45,13,45,'#be8352','#f0c48a','#dc9b59','#a36444'),ink,1.8);
      path('M-6 34 L4 33 Q2 62 7 91 L-6 92 Q-4 56 -6 34',red?'#486868':'#c35842',ink,.9);
      line('M-1 35 Q-1 71 1 91','#ffe1a8',1.9);
      line('M-9 37 Q-7 48 -10 84 M7 51 L10 83','#ffdda288',1.2);
      path('M-13 90 Q1 92 13 88 L14 94 Q7 98 -13 96Z','#845337',ink,1.3);
      oval(.8,80,4.2,4.2,'#ffd580',ink,.9);
      oval(.8,80,1.6,1.6,ink);
    });
  }
  function ball(x,y,r,rot=0) {
    local(x,y,r,rot,()=>{
      const a=ctx.createRadialGradient(-.34,-.5,.12,-.24,-.34,1.39);
      a.addColorStop(0,'#fffffa');a.addColorStop(.59,'#fff9dd');a.addColorStop(1,'#efbd76');
      oval(0,0,1,1,a,'#734736',.105);
      line('M-.34 -.91 Q.68 -.08 -.29 .95','#cc5038',.133);
      line('M-.55 -.78 Q.37 -.03 -.46 .83','#e69160',.065);
      oval(-.49,-.49,.2,.12,'#ffffffed',null,0,-.5);
    });
  }
  const fur=['#ffb458','#fff5db','#cd6942'];
  function animal(kind,look,action,tick) {
    const cat=kind===0, rabbit=kind===1, bear=kind===2;
    const mid=fur[kind], dark=cat?'#db7835':rabbit?'#dfbe91':'#853d2e';
    const band=cat?'#62958a':rabbit?'#6694b1':'#b45540';
    // collar, racing stripes and sleeves
    path('M-47 16 Q-68 26 -72 51 L-51 61 L-46 57 L-43 70 L45 70 L48 53 L65 54 Q65 23 38 14Z',grad(0,31,0,69,band,teal),ink,1.7);
    line('M-51 27 Q-55 32 -60 45 M48 24 Q54 33 55 42','#ffe7b3',3.1);
    path('M-31 32 L-6 54 L0 43 L8 54 L32 31Z','#ffebbe');
    line('M0 43 L1 65',ink,1);
    oval(5,60,1.4,1.4,'#f8dfb2');
    paw(26,54,.68,'#f5e2a5');
    local(0,-1,1,look*.07+.03*Math.sin(tick*2.8),()=>{
      for(const side of [-1,1]) local(0,0,side,0,()=>{
        if(rabbit) {
          path('M18 -32 C19 -71 45 -102 54 -86 C68 -68 44 -38 36 -21Z','#ffefd1',ink,1.85);
          path('M25 -35 Q42 -92 50 -80 Q60 -71 32 -29Z','#efa78a',dark,1.1);
        } else if(bear) {
          path('M21 -35 Q49 -73 58 -53 Q67 -32 54 -6Z','#f8dfb7',ink,1.9);
          path('M31 -34 Q50 -59 53 -48 Q59 -36 49 -15Z','#7c4334',ink,1);
        } else {
          path('M13 -32 Q27 -48 46 -55 Q53 -58 53 -47 Q55 -32 49 -8Z',grad(25,-56,44,-18,'#ffd38c',mid,dark),ink,1.8);
          path('M24 -34 Q45 -51 47 -47 Q50 -42 46 -18Z','#f29979','#b76846',1);
          line('M38 -33 L43 -36 M44 -32 L47 -38','#ffe6b0',2.3);
        }
      },1);
      path('M-54 -5 C-53 -27 -34 -43 -11 -43 L-15 -48 Q-8 -48 -4 -43 L0 -49 L6 -43 C29 -44 49 -30 54 -9 L57 2 L54 1 Q64 13 54 21 L56 22 C45 39 12 42 -2 42 C-21 42 -51 35 -56 22 L-53 22 Q-63 13 -55 3 L-58 4Z',
        grad(-6,-38,5,39,rabbit?'#fffcf0':cat?'#ffcf80':'#e88b50',mid,cat?'#ec8a43':rabbit?'#f4d4a6':'#a84f38'),ink,1.9);
      if(cat) {
        path('M-49 -4 Q-39 -6 -34 0 Q-44 0 -50 2 M50 -4 Q42 -5 37 0 L52 2 M-54 8 L-37 9 L-51 14 M53 7 L39 10 L51 13',dark,null);
        path('M-48 24 C-44 9 -26 21 -16 10 Q-1 -3 15 11 C27 21 46 10 48 24 Q37 39 1 40 Q-37 38 -48 24','#fff0ce',null);
        path('M-17 -19 L-13 -8 L-9 -18 M-6 -18 Q0 14 5 -18 M11 -18 L15 -8 L19 -19',dark,null);
      }
      if(bear){
        for(const side of [-1,1]) local(0,0,side,0,()=>{
          path('M53 1 Q46 -9 40 -10 Q28 -13 23 4 Q14 33 2 16 L-1 36 Q44 43 53 18 L49 17 Q56 14 53 1','#ffedc6',null);
          path('M42 25 Q22 21 15 10 C11 -6 27 -10 33 2Z','#6a3f34',null);
          path('M16 -8 Q19 -20 32 -13 Q24 -8 16 -8','#ffdfb5',null);
        },1);
      }
      if(!cat)oval(0,18,17,12,'#fff7dc');
      // soft tied terrycloth headband
      path('M43 -28 Q52 -55 68 -48 Q69 -29 49 -25 Q77 -34 76 -15 Q57 -11 43 -26Z',band,ink,1.5);
      line('M47 -24 L62 -42 M49 -24 L68 -21','#f3daa3',1.55);
      path('M-51 -18 Q-49 -27 -44 -32 Q-6 -43 46 -30 Q52 -25 52 -15 Q2 -26 -51 -13Z',band,ink,1.76);
      line('M-47 -23 Q-7 -35 48 -23','#fff0cd',3.6);
      line('M-44 -29 Q-3 -40 41 -29','#3b56597d',.9);
      oval(0,-29,10.2,9.3,'#ffebbb',ink,1.05);
      paw(0,-29,.72,'#bc6246');
      for(const side of [-1,1]) {
        const x=side*22+look*5;
        if(action==='smile'||(Math.sin(tick*2)>.991&&action==='rest')) {
          line('M'+(x-5)+' 5 q5 -8 10 -.5','#4a3329',2.8);
        } else {
          oval(x,3,3.72,5.12,'#493326',bear?'#efd494':null,.8);
          oval(x-1,1,1.24,1.46,'#fff9e6');
          line('M'+(x-side*6)+' -5 l'+(side*9)+' -3','#76442e',1.75);
        }
        oval(side*33+look*3,13,8.4,4.6,'#ea8870a6');
        for(let i=0;i<3;i++)line('M'+(side*33-4+i*3.7+look*3)+' 14 l2 -3','#ffcf9f',1.2);
        if(cat) {
          line('M'+side*44+' 16 l'+side*21+' -3 M'+side*44+' 20 l'+side*17+' 4',ink,1.25);
        }
      }
      local(look*6,0,1,0,()=>{
        path('M-4 10 Q0 8 4 10 Q2 15 0 14 Q-2 14 -4 10',bear?'#412e28':'#d66b59',ink,1.1);
        if(action==='oops')oval(0,21,3.7,4.6,'#7d4236');
        else {
          if(action==='smile')path('M-6 18 Q0 36 6 18','#e48068',ink,1.3);
          line('M0 14 Q-1 21 -8 17 M0 14 Q1 21 8 17','#513a2c',1.65);
        }
      });
      line('M-47 -11 L-43 -13 M-46 -8 L-43 -10 M16 33 L19 32 M19 35 L25 33 M39 27 L43 24','#8f563660',1);
    });
  }
  function mitten(x,y,r,kind) {
    local(x,y,r/16,.03,()=>{
      path('M-15 0 C-17 -19 14 -20 15 -2 Q17 9 10 10 Q4 15 0 11 Q-6 14 -10 10 Q-16 11 -15 0',
        grad(0,-14,0,12,fur[kind],'#fff4d9','#f7d6a3'),ink,1.7);
      line('M-10 10 Q-12 6 -9 3 M0 11 Q-2 8 0 4','#957354',1.2);
    });
  }

  function board() {
    seed=724;
    // Local trapezoid [-300,300] x [0,520], near edge at bottom.
    shadow(-6,546,335,39,'#77492e50');
    for(const x of [-264,235]){
      path('M'+x+' 537 h26 v30 q-7 5 -26 0Z','#6b7060',ink,1.5);
      line('M'+(x+6)+' 540 v26','#e0b884',2.1);
    }
    path('M-300 519 L-299 543 Q0 548 299 544 L300 519Z',grad(0,522,0,545,'#956242','#e4ab67','#cc864e'),ink,2);
    line('M-297 529 Q-19 533 297 530 M-297 540 L296 541','#965535',1.35);
    line('M-292 531 Q-6 535 298 532','#ffe29e',1.9);
    for(const x of [-278,-192,193,278])oval(x,536,3.5,3.5,'#ddd5a6',ink,1.35);
    const p=new Path2D('M-210 0 Q-2 -2 210 0 L300 520 Q6 524 -300 520Z');
    path(p,grad(-40,0,80,512,'#8eb4a0','#70a99b','#60998e','#609589'),'#42574a',2.8);
    ctx.save();ctx.clip(p);
    for(let i=0;i<730;i++){
      const x=noise()*600-300,y=noise()*520;
      line('M'+x+' '+y+' l'+(noise()*120)+' '+(-4+noise()*8),i%3?'#194d430b':'#fffacd1a',.8+noise()*3);
    }
    for(let i=0;i<53;i++){
      const x=noise()*610-305,y=noise()*510;
      line('M'+x+' '+y+' l'+(noise()*140)+' '+(-12+noise()*20),'#fff0bc0b',6+noise()*25);
    }
    line('M-206 5 L206 5 L293 514 Q-9 517 -293 514Z','#fff7dc',6.5);
    line('M0 5 Q1 277 0 514','#f2f3d6',3);
    line('M-290 515 L293 515 M-207 6 L206 5','#fffefa',1.6);
    line('M-206 0 L-295 516 M216 10 L302 507','#365e4d4f',2.5);
    line('M-255 265 L255 265','#27493a32',12);
    line('M-255 262 L255 262','#27493a29',6);
    ctx.restore();
    for(const x of [-281,281]){
      oval(x,534,2,1.6,'#fff4c8');
      line('M'+(x-5)+' 527 l-3 11 M'+(x-10)+' 528 l-3 10','#693b2759',1);
    }
  }
  function net() {
    path('M-276 219 Q0 227 276 219 L276 260 Q0 264 -276 260Z','#263e3ac2',teal,2.1);
    for(let i=-268;i<=268;i+=8){
      const y=219+4*(1-(i/276)**2);
      line('M'+i+' '+y+' v38','#bdd4bcaa',.95);
    }
    for(let j=227;j<260;j+=8)line('M-276 '+j+' q276 6 552 0','#b7cbb49a',1);
    line('M-276 260 Q0 263 276 260','#516556',3);
    line('M-276 218 Q0 226 276 218','#5d5d4b',10);
    line('M-276 218 Q0 226 276 218','#fff6d5',7.5);
    line('M-274 220 Q0 227 274 220','#dbbc92',1.2);
    for(const side of [-1,1]) local(side*274,214,side,0,()=>{
      path('M-16 39 H8 Q18 38 16 51 L10 65 H-18 V51 L4 49 V45 H-16Z','#455b51',ink,2);
      path('M-7 -4 Q-1 -7 7 -4 L8 47 Q4 51 -8 47Z',grad(-7,0,7,0,'#d8995b','#ffc979','#b07943'),ink,1.9);
      oval(0,-4,7.5,3.1,'#ffe1a1',ink,1.6);
      line('M-4 0 L-4 43','#ffe5a4',2);
      oval(1,55,4.6,4.6,'#e9ac65',ink,1.4);
      line('M-1 56 l3 -3',ink,1);
    },1);
  }
  function mark(x,y,r,pulse=0) {
    local(x,y,r/36,0,()=>{
      shadow(0,4,52,53,'#314f3f73');
      oval(0,0,39,39,'#f8e2a766','#fff2c6',2.4);
      oval(0,0,33,33,'#f8bb53','#935330',1.25);
      oval(0,0,23,23,'#fff3cc','#ffdd82',1.45);
      oval(0,0,13,13,'#df6040','#a75938',1);
      oval(-3,-4,3.8,2.2,'#ffad75');
      if(pulse)alpha(1-pulse,()=>oval(0,0,40+pulse*15,40+pulse*15,null,'#fff7c4',2));
    },r/49);
  }
  function dust(x,y,r,age,color=chalk) {
    alpha(Math.min(1,1.5-age),()=>{
      oval(x,y,r*.8,r*.34,color);
      oval(x,y,r*1.4,r*.63,null,color,r*.15,.08);
      if(age<.38)alpha(1-age/.38,()=>{
        for(let i=0;i<11;i++){
          const a=i*2.4,rho=(1.25+i%3*.27+age*5)*r;
          oval(x+Math.cos(a)*rho,y+Math.sin(a)*rho*.65-age*r,r*.13,r*.1,color);
        }
      });
    });
  }
  function arrow(x,y,v,s) {
    const d=v<0?-1:1;
    path('M'+x+' '+y+' l'+(-s*d)+' '+(-s*.63)+' l'+(s*d*.24)+' '+(s*.64)+' l'+(-s*d*.24)+' '+(s*.64)+'Z','#ffdf89','#7e5d38',.8);
  }
  function renderer(canvas) {
    let W,H,ww,hh,dpr,cx,top,bottom,cw,depth,base,mesh,pat;
    const pt=(x,y,z=0)=>[cx+x*cw*(1-y*.3)*.5, bottom-y*depth-z*depth*.6];
    function resize() {
      const r=canvas.getBoundingClientRect();
      if(!r.width||!r.height)return;
      dpr=Math.min(2.5,devicePixelRatio||1);
      W=r.width; H=r.height;
      cw=Math.min(W*.835,H*1.02);
      depth=Math.min(cw*1.39,H*.618);
      cx=W/2;
      top=(H-depth)/2+Math.min(cw*.045,H*.042);
      bottom=top+depth;
      ww=canvas.width=Math.round(W*dpr);hh=canvas.height=Math.round(H*dpr);
      [base,mesh]=[board,net].map(draw=>{
        const c=layer(ww,hh);style(c.getContext('2d'));ctx.scale(dpr,dpr);
        local(cx,top,cw/600,0,draw,depth/520);
        return c;
      });
      style(canvas.getContext('2d'));
      pat=ctx.createPattern(paper,'repeat');
    }
    function trace(s,start,end,color,w,dashes=[]) {
      const p=new Path2D();
      for(let j=0;j<42;j++){
        const {x,y,z}=position(s,start+(end-start)*j/41);
        if(!j)p.moveTo(...pt(x,y,z));else p.lineTo(...pt(x,y,z));
      }
      ctx.setLineDash(dashes);line(p,color,w);ctx.setLineDash([]);
    }
    function render(v){
      if(!base)return;
      style(canvas.getContext('2d'));
      const {shot:s,preview:pr,ring,previous,tick,kind,action,low}=v;
      const time=low?0:tick;
      const u=v.u||0, b=s&&position(s,u);
      const pop=v.pop||0, incoming=s&&!s.up;
      const pen=cw/430;
      const aR=cw*.078;
      const head=Math.min(cw*.00277,(top-2)/(kind===1?155:121));
      const ox=v.other, arm=Math.tanh((ox-.26)*4.5), oxHead=clamp(ox-arm*.29,-.79,.79);
      const [hx]=pt(oxHead,1),hy=top-51*head;
      const [px]=pt(v.me,0);
      const [rx,ry]=pt(ox,v.plane||.977);
      const airy=low?0:Math.sin(time*2.8)*head*1.5;
      ctx.clearRect(0,0,ww,hh);ctx.save();ctx.scale(dpr,dpr);
      local(hx,hy+airy,head,0,()=>animal(kind,clamp((b?b.x:0)-oxHead),action,time));
      ctx.drawImage(base,0,0,W,H);
      
      mitten(hx-arm*head*42,top+head*3,head*14,kind);
      if(ring)mark(...pt(ring.x,.9,.11),cw*ring.r*.35,low?0:time%1.4/1.4);
      const delta=pop*((s&&!s.up)?1:0);
      const rot=arm*(.90+delta*.48);
      const batY=ry-aR*.44+delta*aR*.35;
      const gripX=rx-Math.sin(rot)*aR*1.43;
      const gripY=batY+Math.cos(rot)*aR*1.43;
      shadow(rx,ry+aR*.76,aR*1.06,aR*.43);
      line('M'+(hx+arm*head*38)+' '+(top-head*13)+' Q'+(hx+arm*head*55)+' '+(top+head*15)+' '+gripX+' '+gripY,ink,head*27);
      line('M'+(hx+arm*head*38)+' '+(top-head*13)+' Q'+(hx+arm*head*55)+' '+(top+head*15)+' '+gripX+' '+gripY,fur[kind],head*24);
      paddle(rx,batY,aR,rot,false,.95);
      mitten(gripX,gripY,head*14,kind);
      if(previous && !s)trace(previous,0,previous.stop||1,'#ffeecc79',1.95*pen,[3*pen,7*pen]);
      const drawBall=()=>{
        if(!s)return;
        const [x,y]=pt(b.x,b.y,b.z), r=cw*(.038-.009*b.y);
        shadow(...pt(b.x,b.y),r*(1.7+b.z),r*.67,'#193f35bb');
        if(u>=s.b) dust(...pt(s.landing,position(s,s.b).y),cw*.021,(u-s.b)*s.duration+v.fade,s.out?'#ffb597':chalk);
        if(!low){
          trace(s,Math.max(0,u-.23),u,'#fff2b949',r*.97);
          trace(s,Math.max(0,u-.115),u,'#ffffdfad',r*.55);
        }
        const spin=s.spin*u*14;
        ball(x,y,r,spin);
        if(Math.abs(s.spin)>.28){
          const a=s.spin<0?-1:1;
          local(x,y,r*a,0,()=>{
            line('M-1 .84 C-2.1 .46 -1.3 -.59 -.4 -1.14 Q.24 -1.59 .99 -1.45','#ffdc80',.14);
            path('M1.42 -1.36 l-.61 -.36 .05 .58Z','#ffdc80',null);
          },r);
        }
      };
      if(s){
        trace(s,0,u,'#fffae5ae',pen*2.4,[pen*5,pen*6]);
        if(b.y>.5)drawBall();
      }
      ctx.drawImage(mesh,0,0,W,H);
      if(pr) {
        const p=position(pr,pr.stop||1),[x,y]=pt(p.x,p.y,p.z),[bx,by]=pt(pr.landing,position(pr,pr.b).y);
        const glow=pr.out?'#ffb194':'#ffe183';
        trace(pr,0,pr.stop||1,'#314e4959',pen*5);
        trace(pr,0,pr.stop||1,glow,pen*3.5,[pen*7,pen*7]);
        oval(bx,by,cw*.033,cw*.016,null,glow,pen*2.4);
        oval(x,y,cw*.026,cw*.026,'#fff4c2',ink,pen*1.5);
        if(pr.out)line('M'+(bx-9)+' '+(by-9)+' l18 18 m0 -18 l-18 18','#913833',3);
      }
      if(v.guide){
        const d=v.guide;
        local(cx,bottom-cw*.263,d*cw/420,0,()=>{
          line('M0 0 q55 4 102 0','#315d526e',8);
          line('M0 0 q55 4 102 0','#ffdf89',5);
          arrow(103,0,1,17);
          const at=low?0:Math.min(1,(time%1.9)/1.32);
          oval(4+75*at,0,11,11,'#fff2cb59','#fff1c3',2.2);
          oval(4+75*at,0,6,6,'#fff2ca');
        },cw/420);
      }
      const myR=Math.min(cw*.103,H*.091);
      if(incoming&&u<s.b){
        const [bx,by]=pt(s.landing,position(s,s.b).y);
        const r=cw*(.036+.085*(s.b-u));
        oval(bx,by,r,r*.55,'#fff0bb26','#fff5c6b0',1.6*pen);
      }
      const batX=px-cw*.026+.042*cw*v.me, batY2=bottom-Math.min(depth*.062,cw*.065);
      if(incoming){
        const [target]=pt(s.end,.035);
        const hit=u>=.62&&u<=1;
        const col=hit?'#ffe288':'#f6edc7';
        oval(target,bottom-cw*.039,cw*.108,cw*.06,'#ffdc6240',col,pen*2.6);
        if(Math.abs(s.spin)>.25)arrow(target+Math.sign(s.spin)*cw*.112,bottom-cw*.04,s.spin,cw*.038);
        if(v.queued)line('M'+(target-cw*.038)+' '+(bottom-cw*.04)+' l'+cw*.022+' '+cw*.019+' l'+cw*.05+' '+(-cw*.05),chalk,4*pen);
      }
      const hit=pop*(s&&s.up?1:0),spin=pr?.spin??(s&&s.up?s.spin*pop:0);
      shadow(batX,bottom+myR*.54,myR*1.66,myR*.44,'#36261862');
      paddle(batX+myR*(hit*.52+spin*.28),batY2-hit*myR*.48+airy,myR,
        -.65+spin*.58+hit*.34+Math.max(0,v.me-.25)*1.76+(pr?.cut?-.46:0),true,1-.22*Math.abs(spin));
      if(s&&b.y<=.5)drawBall();
      if(incoming&&u>=.62&&u<1&&!v.queued){
        // A contracting timing arc surrounds the racket, visible above a thumb.
        const a=new Path2D();
        a.arc(batX,batY2,myR*1.22,-Math.PI*.94,-Math.PI*.94+Math.PI*1.72*(1-u)/.38);
        line(a,'#fff0a3',pen*3.7);
      }
      if(!s&&!v.noBall)ball(px,batY2-myR*.76+airy,cw*.041,time*.38+(pr?.spin||0)*time*7);
      if(!s&&v.noBall)ball(rx,batY-aR*.73+airy,cw*.032,time*.38);
      if(v.progress!=null){
        const y=H-5;
        line('M'+(cx-cw*.36)+' '+y+'h'+cw*.72,'#baa67d88',3);
        line('M'+(cx-cw*.36)+' '+y+'h'+cw*.72*v.progress,teal,4);
      }
      ctx.restore();ctx.save();ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=.52;ctx.fillStyle=pat;ctx.fillRect(0,0,ww,hh);ctx.restore();
    }
    resize();
    return {render,resize,width:()=>cw};
  }
  function portrait(canvas,kind,mood='rest'){
    canvas.width=190;canvas.height=170;
    style(canvas.getContext('2d'));
    ctx.save();ctx.beginPath();ctx.arc(95,85,82,0,tau);ctx.clip();
    oval(95,85,82,82,['#ffe1a3','#c7dfdc','#eec6a6'][kind]);
    local(92,kind===1?106:90,1.29,-.06,()=>animal(kind,0,mood,0));grain(190,170,.61);
    ctx.restore();
  }
  return { renderer,portrait };
})();
