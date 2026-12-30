/* The canvas, the field guide and the small weapon portraits use the same drawings. */
const HarborArt = (() => {
  'use strict';
  const ink='#594b40', chalk='#fff7de', tar='#394b50', rope='#8d623e', red='#bb5138';
  let c;
  const tau=Math.PI*2;
  const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function use(ctx){ c=ctx; c.lineCap='round';c.lineJoin='round'; }
  function at(x,y,k,draw,angle=0) {
    c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);draw();c.restore();
  }
  function wash(y,h,a,b) {
    const g=c.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,a);g.addColorStop(1,b);return g;
  }
  function render(p,fill,stroke,width){
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p);}
  }
  function path(d,fill=null,stroke=ink,w=1.9){render(new Path2D(d),fill,stroke,w)}
  function line(d,color,w=1.5){path(d,null,color,w)}
  function oval(x,y,a,b,fill,stroke=null,w=1.8,angle=0){
    const p=new Path2D();p.ellipse(x,y,a,b,angle,0,tau);render(p,fill,stroke,w);
  }
  function shadow(x,y,w,h){
    oval(x,y+2,w+3,h+2,'#3c413312');oval(x,y,w,h,'#51422e23');oval(x+1,y,w*.8,h*.76,'#3d382618');
  }
  function pin(x,y,size=2) {
    oval(x,y,size,size,'#f7c873',ink,1.1);oval(x-.3,y-.5,size*.47,size*.38,chalk);
  }
  function ropeBand(x,y,k=1){
    at(x,y,k,()=>{
      for(const i of [-3,0,3]){
        line('M'+i+' -5 q-2 4 1 10','#875632',4);
        line('M'+i+' -5 q-2 4 1 10','#f7d28b',2.4);
      }
    });
  }
  function raft(){
    shadow(0,6,43,22);
    for(const y of [-18,-7,4,15]){
      at(0,y,1,()=>{
        path('M-36 -6 Q0 -8 36 -6 C44 -6 43 6 36 7 L-36 7 C-43 7 -44 -6 -36 -6Z',wash(-6,12,'#f9cd7c','#b47443'),rope,1.7);
        line('M-33 -4 Q4 -6 33 -4','#ffe2a4',1.7);
        line('M-32 2 l9 -1 m28 0 l19 1 M-11 3 l18 0','#98603399',1);
        oval(36,0,5.4,6.2,'#ffd289',rope,1.4);
        line('M36 1 q-3 -1 -1 -3 q4 -2 4 3 q-1 3 -4 2',rope,1);
      },y*.0018);
    }
    for(const x of [-28,27]) {
      line('M'+x+' -23 v43',rope,5);line('M'+x+' -23 v43','#ffe1a3',2.5);
      ropeBand(x,-17);ropeBand(x,15);
    }
    line('M-46 13 q5 9 16 10 m44 1 q24 5 32 -7 M-39 25 l9 2 m6 0 l6 0',chalk,2.3);
  }
  function stone(){
    shadow(0,9,43,19);
    path('M-40 -10 L-27 -21 L25 -21 L39 -10 L42 9 L27 21 L-23 22 L-42 11Z',wash(-8,30,'#b8beb2','#89938e'),ink);
    path('M-39 -10 L-25 -21 L24 -21 L39 -11 L31 5 L-26 6Z','#dddccb','#67685e',1.5);
    line('M-39 1 L-26 13 L29 13 L41 0 M-26 13 v8 M29 13 v7 M-7 6 v7 M12 13 v8 M-33 -4 l-2 8 M37 -5 l2 7','#615d53');
    line('M-24 8 L-10 8 M-21 15 L-6 15 M18 15 l8 0 M34 10 l5 -4 M-38 4 l8 6','#ece8d4',1.5);
    line('M-17 11 l2 -2 M-13 11 l2 -2 M0 19 l2 -2 M32 15 l1 -3','#6d7773',1);
  }
  function anchor(){
    line('M0 -9 L0 15 M-7 -5 H7 M-13 5 Q0 24 13 5 M-14 11 L-14 3 L-8 6 M14 11 L14 3 L8 6',tar,3.8);
    oval(0,-12,4,4,null,tar,3.1);
  }
  function barrel(type,angle) {
    const tilt=Math.sin(angle)*1.1;
    return type===1?-.47+tilt*.55:tilt-.09;
  }
  function tower(type,lv=0,angle=Math.PI){
    shadow(0,1,27,12);
    path('M-26 -8 L-26 0 C-24 13 25 13 26 0 V-9Z',wash(-8,16,'#f3b653','#af6840'),ink,1.7);
    oval(0,-8,26,10,'#ffd489',ink);
    line('M-20 -6 Q-2 3 18 -5','#fff0bd',2);
    for(let x of [-18,-6,6,18])pin(x,4-x*x*.013,1.6);
    if(type===2){
      path('M-19 -15 V-32 Q-14 -49 0 -50 Q21 -46 19 -22 L19 -15Z',wash(-50,33,'#e4fbda','#61bacc'),tar);
      path('M-22 -14 Q-9 -23 0 -18 Q14 -22 22 -14 L18 -9 Q0 0 -18 -9Z','#529ba3',tar);
      path('M-15 -43 L-2 -52 L14 -43 L1 -39Z','#f6c971',ink,1.5);
      pin(0,-52,4);
      line('M0 -38 V-20 M-9 -33 L9 -25 M9 -33 L-9 -25','#fffadb',3);
      line('M-14 -36 Q-17 -30 -16 -25',chalk,2.7);
      line('M22 -38 q6 7 2 15 M-24 -36 q-5 6 -3 12','#417889',1.8);
    } else {
      const bomb=type===1;
      const metal=bomb?'#984f39':'#3e5962', shine=bomb?'#ed9c62':'#98b6b5';
      at(0,-23,1,()=>{
        if(Math.cos(angle)<0)c.scale(-1,1);
        path('M-20 -8 Q-19 -22 -5 -23 C7 -25 15 -16 19 -8 L17 7 Q-4 15 -20 6Z',wash(-22,34,shine,metal),ink);
        at(-1,-5,1,()=>{
          const len=bomb?33:42,w=bomb?15:10;
          path('M1 -12 L'+len+' '+(-w)+' v'+(2*w)+' L3 12Z',wash(-14,26,shine,metal),ink);
          line('M9 -8 L29 -8','#fff0ba9e',2.7);
          for(const x of [11,len-6]){
            path('M'+x+' '+(-w-1)+' q-4 '+w+' 0 '+(w*2+2)+' h5 q-4 '+(-w)+' 0 '+(-w*2-2)+'Z','#efb859',ink,1.4);
            line('M'+(x+1)+' '+(-w+2)+' l0 4',chalk,1.5);
          }
          oval(len,0,6,w+1,'#fec970',ink,1.6);
          oval(len+1,0,3.7,w-3,'#352e32',ink,1.3);
        },barrel(type,angle));
        path('M-20 13 L-14 -8 Q-6 -19 5 -10 L16 13 Q-3 21 -20 13Z',wash(-10,26,bomb?'#ec8460':'#7d9fa0',bomb?'#b45135':'#49616d'),ink);
        oval(-5,0,8,8,'#e7a452',ink,1.6);pin(-5,0,4);
        line('M-14 -12 Q-10 -17 -4 -17','#fff3c4',2.5);
        line('M-13 8 l-1 3 M-10 10 l-1 2 M8 9 l1 2',ink,1.1);
      });
    }
    if(lv)for(let i=0;i<=lv;i++)pin((i-lv/2)*10,8,4.5);
  }
  function crab(phase,king=false,hermit=false) {
    const wave=Math.sin(phase);
    const shell=hermit?'#ba7150':king?'#b94739':'#d95632',light=king?'#ff9861':'#ffaf65';
    for(const side of [-1,1]) {
      c.save();c.scale(side,1);
      for(let i=0;i<3;i++)at(8+i*3,7-i*3,1,()=>{
        path('M0 -2 Q9 -4 12 5 L13 10 Q9 8 7 5 Q4 3 0 4Z',light,ink,1.5);
      },.25*Math.sin(phase+i*3+side));
      at(17,0,1,()=>{
        path('M-4 0 Q8 0 6 -11 L11 -11 Q12 5 -3 6Z',light,ink,1.6);
        path('M7 -6 C-2 -7 -1 -17 3 -21 L8 -15 L14 -24 Q23 -10 12 -6Z',wash(-24,18,light,shell),ink,1.7);
        line('M14 -18 q3 4 1 6',chalk,1.9);
      },side*wave*.18);
      c.restore();
    }
    if(hermit) {
      path('M-17 6 Q-29 5 -28 -9 Q-31 -32 -9 -34 Q13 -35 17 -9Z',wash(-34,38,'#f9cb8b','#a06854'),ink);
      line('M-1 -12 C9 -32 -24 -40 -24 -17 C-23 -3 -5 -7 -8 -18 Q-10 -24 -16 -19','#8d543b',3);
      line('M-25 -19 Q-22 -30 -14 -29','#ffe3ae',2);
    }
    path('M-20 -4 C-21 -21 15 -22 20 -7 Q25 13 0 14 Q-20 14 -20 -4Z',wash(-16,25,light,shell),ink,1.9);
    path('M-16 4 Q-3 -2 17 4 Q14 13 0 13 Q-12 14 -16 4Z','#ffc484',null);
    for(const x of [-9,9]){
      oval(x+1,-7,5.3,6.6,'#ffebbb',ink,1.35);
      oval(x+2,-6.5,2.85,4,'#422f25');
      oval(x+2.8,-8,1,1.35,'#fff');
      oval(x*1.5,1.2,3,1.8,'#e46444');
    }
    line('M-3.2 1 Q0 6 3.8 1',ink,1.7);
    line('M-13 -12 q2 -4 7 -4 M-3 -16 l2 -.2','#ffe2ae',1.9);
    if(king){
      path('M-13 -15 L-17 -34 L-7 -28 L0 -40 L7 -28 L17 -34 L13 -15 Q1 -11 -13 -15Z',wash(-35,23,'#ffeb80','#e7a036'),ink,2);
      line('M-10 -18 Q1 -15 10 -18',chalk,1.5);pin(0,-24,4);
    }
  }
  function animal(kind,time) {
    const a=Math.sin(time);
    if(kind==='f'){
      path('M-9 -4 Q-21 -13 -28 -10 Q-28 -2 -21 0 Q-28 5 -27 13 Q-18 12 -9 5Z','#edb656',ink);
      path('M-10 -9 L-6 -19 Q7 -19 15 -8', '#fbd37a',ink);
      oval(4,0,21,14,wash(-12,24,'#5c9fb0','#dcf2d4'),ink);
      path('M0 1 Q-3 11 -12 9 L-8 0Z','#6aa6a8',ink,1.4);
      oval(15,-3,5,6,chalk,ink,1.4);oval(17,-3,2.9,4,ink);
      line('M17 6 q4 1 5 -1 M-4 -9 l-1 4 M1 -10 l-1 4',ink);
      line('M-38 -1 h7 M-43 5 h10',chalk,2.5);
    } else if(kind==='j'||kind==='s'){
      for(let i=-1;i<=1;i++) {
        const q='M'+(11*i)+' 0 q'+(8*a)+' 12 0 15 t0 9';
        line(q,ink,6);line(q,'#daa6bb',3);
      }
      path('M-21 0 C-24 -34 23 -34 21 0 Q19 9 11 5 Q5 11 -1 5 Q-7 10 -13 5 Q-19 9 -21 0Z',wash(-21,26,'#eac5cd','#aa80a2'),ink);
      line('M-14 -11 q3 -6 10 -7',chalk,3);
      oval(0,-4,2.2,3.6,ink);oval(13,-5,2.2,3.6,ink);
    } else crab(time,kind==='k',kind==='h');
  }
  function lighthouse(t){
    shadow(0,21,57,20);
    path('M-51 18 L-41 0 L-20 -9 L30 -8 L49 6 L54 28 L31 35 L-10 37 L-45 30Z','#8e9685',ink,1.8);
    path('M-49 13 L-36 0 Q10 -20 49 8 L36 23 L-31 25Z','#cad09e','#656957');
    path('M-30 12 L-20 -75 L19 -75 L30 11 Q0 27 -30 12Z',wash(-81,96,'#ffedc3','#fff6d7'),ink,2.2);
    path('M-23 -54 Q-12 -57 21 -72 L24 -44 Q-8 -25 -27 -25Z M-29 -4 Q-2 -10 26 -29 L29 -5 Q12 10 -22 15 L-30 12Z','#d96950','#985539',1.1);
    path('M8 -74 L20 -74 L30 11 L13 16Z','#65402e22',null);
    path('M-9 18 V2 A9 10 0 0 1 9 2 L10 18Z','#7e654c',ink,1.6);
    pin(4,9);oval(-2,-34,6,7,tar,ink);oval(-3,-35,3,4,'#f7ce6b');
    path('M-28 -80 H27 L20 -69 Q-5 -65 -21 -69Z','#577374',ink);
    path('M-17 -108 H17 V-81 H-17Z','#ffdf8f',ink);
    oval(0,-95,11,11,'#fffbcb');
    line('M-9 -107 V-82 M10 -107 V-82 M-25 -79 V-91 H25 V-80 M-29 -80 H29',ink,2.4);
    path('M-25 -108 Q-17 -123 0 -124 Q18 -122 25 -108Z',wash(-125,18,'#fa9f63','#c95343'),ink);
    line('M-15 -113 q3 -5 10 -6','#ffd5a0',2.1);pin(0,-127,4);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      line('M28 -99 l10 -3 M30 -93 l7 2','#be8238',2.4);
      c.restore();
    }
    line('M-27 38 q20 6 42 2 m9 0 q22 -1 30 -8',chalk,2.9);
  }
  function icon(canvas,key) {
    const box=canvas.width;
    use(canvas.getContext('2d'));c.clearRect(0,0,box,box);
    c.save();c.scale(box/100,box/100);
    if(key==='stone'||key==='raft')at(50,50,1.02,key==='raft'?raft:stone);
    else if(key==='anchor')at(50,50,2.3,anchor);
    else if(key==='port')at(50,75,.55,lighthouse);
    else if(typeof key==='number')at(53,77,1.36,()=>tower(key));
    else at(50,56,key==='k'?1.24:1.33,()=>animal(key,0));
    c.restore();
  }
  function noise(ctx,w,h,seed,amount=11) {
    const r=random(seed),data=ctx.getImageData(0,0,w,h);
    for(let i=0;i<data.data.length;i+=4){
      const v=(r()+r()-1)*amount;
      for(let j=0;j<3;j++)data.data[i+j]+=v;
    }
    ctx.putImageData(data,0,0);
  }
  function beach(seed) {
    const r=random(seed);
    c.fillStyle=wash(0,310,'#f6e7c5','#f5d79e');c.fillRect(0,0,720,552);
    for(let i=0;i<1450;i++){
      const x=r()*720,y=r()*363;
      oval(x,y,r()*2+.4,r()+.5,i%3?'#9768362c':'#fff7da99');
    }
    for(let i=0;i<22;i++)at(8+r()*704,r()*302,.4+r()*.5,()=>{
      if(i%3){
        oval(0,0,5,3,'#dfb78155','#b792604d',1.3);
        oval(-8,0,2,2,'#b38b5259');line('M-2 -1 h3','#fcf1d1',2);
      }else{
        path('M-2 7 Q-13 -3 -7 -6 Q-6 -9 -3 -8 Q0 -11 3 -8 Q7 -9 8 -5 Q13 -1 2 7Z','#ffe2be','#c4865d',1.5);
        line('M0 4 L-5 -5 M1 4 V-6 M2 4 L6 -5','#cb9064',1);
      }
    },r()*3);
  }
  function water(seed) {
    const r=random(seed);
    const deep=['#78bbbf','#81b7c6','#83baae','#79afc1'][Math.floor(seed/3)%4];
    c.fillStyle=wash(230,345,'#b4dfcd',deep);c.fillRect(0,0,720,552);
    for(let i=0;i<530;i++){
      const x=r()*720,y=r()*552;
      oval(x,y,1+r()*27,1+r()*7,i%3?'#fffadc18':'#277d9213',null,1,r()*.19-.07);
    }
    for(let i=0;i<180;i++)oval(r()*720,r()*552,.8+r()*2,.7+r(),'#fffde968');
  }
  function layer(draw,grain=true) {
    const old=c,b=document.createElement('canvas');
    b.width=1440;b.height=1104;use(b.getContext('2d'));c.scale(2,2);
    draw();if(grain)noise(c,1440,1104,42,14);use(old);return b;
  }
  function ribbon(p,side) {
    const trace=new Path2D();
    trace.moveTo(p.points[0].x,p.points[0].y);
    for(let i=3;i<p.points.length;i+=3)trace.lineTo(p.points[i].x,p.points[i].y);
    render(trace,null,side?'#317e935c':'#c5955466',67);
    render(trace,null,side?'#93cfcc':'#fbe7b8',63);
    render(trace,null,side?'#c1e5d7':'#fcebc6',56);
    c.setLineDash([3,15]);
    render(trace,null,side?'#679c9f70':'#bf844767',3);c.setLineDash([]);
    const r=random(35);
    for(let d=84;d<p.length-35;d+=24){
      const e=Tides.point(p,d),f=Tides.point(p,d+3);
      at(e.x,e.y,1,()=>{
        const sign=r()>.5?1:-1;
        if(side)line('M-4 '+(sign*22)+' q5 3 13 0','#f0fde8a1',2);
        else for(const i of [1,2,3])oval(3*i,sign*(16+r()*8),1.4,1.9,'#c897524f');
      },Math.atan2(f.y-e.y,f.x-e.x));
    }
  }
  function arrow(color){
    line('M-5 -7 L4 0 L-5 7',color,4.6);
  }
  function buoy(active,empty,raftBase,t){
    shadow(0,9,36,18);
    if(!empty){
      oval(0,0,27,21,'#fffcec38','#725b4966',2);
      c.setLineDash([5,6]);oval(0,0,20,16,null,'#53453597',2);c.setLineDash([]);
      at(0,0,.74,anchor);
      return;
    }
    if(active) {
      c.save();c.globalAlpha=.68;
      at(0,6,1,raftBase?raft:stone);c.restore();
    }
    oval(0,1,29,26,'#fee5aa',ink,2.2);
    oval(0,-3,29,26,active?'#fff9d7':'#fff6d9',ink,2);
    for(let i=0;i<4;i++)at(0,-3,1,()=>{
      path('M-9 -24 Q0 -27 9 -24 L6 -17 Q0 -19 -6 -17Z',active?'#cd5934':'#cb7754',null);
    },i*Math.PI/2);
    oval(0,-3,20,17,active?'#356b5e':'#fff5d9','#93704d',1.3);
    line('M-9 -3 h18 M0 -12 V6',active?'#fff6c9':'#6e5c46',4.3);
    if(active)at(0,-46+Math.sin(t*3)*3,1,()=>path('M-11 -5 L0 7 L11 -5Z','#c9583d',chalk,2.5));
  }
  function board(canvas) {
    let paper,sea,lanes,index=-1,fx=[],angles=[],flood=0,previous=0;
    const ripples=[],r=random(9738);
    for(let i=0;i<70;i++)ripples.push([r()*720,220+r()*330,.3+r()*.86,r()*6]);
    function reset(){index=-1;fx=[];angles=[];}
    function emit(name,a,b,t,i,rad) {
      if(name==='fire'){
        const start={x:a.x,y:a.y-24};
        const angle=Math.atan2(b.y-start.y,b.x-start.x);
        angles[i]=angle;
        if(t.type!==2){
          const theta=barrel(t.type,angle),reach=t.type===0?42:33;
          start.x+=(Math.cos(angle)<0?-1:1)*(reach*Math.cos(theta)-1);
          start.y+=reach*Math.sin(theta)-4;
        }
        fx.push({name,start,x:b.x,y:b.y,angle:Math.atan2(b.y-start.y,b.x-start.x),type:t.type,rad,life:0,duration:.34});
      }else if(a)fx.push({name,x:a.x,y:a.y,value:b,life:0,duration:.73});
    }
    function draw(s,selected,berth,wood,time,elapsed,still) {
      use(canvas.getContext('2d'));
      c.setTransform(canvas.width/720,0,0,canvas.height/552,0,0);
      const {sites,paths}=Tides.maps[s.index];
      if(index!==s.index){
        index=s.index;angles=[];fx=[];flood=s.tide;
        paper=layer(()=>beach(286+index));sea=layer(()=>water(index));
        lanes=layer(()=>paths.forEach(ribbon),false);
      }
      const dt=Math.min(.1,Math.max(0,time-previous));previous=time;
      flood=still?s.tide:flood+Math.max(-dt*1.5,Math.min(s.tide-flood,dt*1.5));
      const now=still?0:time;
      c.drawImage(paper,0,0,720,552);
      const shore=new Path2D();
      for(let x=-5;x<=725;x+=4){
        const d=paths[0].points[Math.min(655,x+27)];
        const y=304+(d.y-146)*.22-64*flood+13*Math.sin(x/63+index)+6*Math.sin(x/29+now*.5)+2*Math.sin(x*.16-now*.9);
        if(x===-5)shore.moveTo(x,y);else shore.lineTo(x,y);
      }
      shore.lineTo(750,580);shore.lineTo(-30,580);shore.closePath();
      render(shore,null,'#ab74432a',38);render(shore,null,'#fff3ccbb',27);
      c.save();c.clip(shore);c.drawImage(sea,0,0,720,552);
      render(shore,null,'#fffdf14a',64);
      render(shore,null,'#fffdf166',37);
      for(const [x,y,k,u] of ripples)at(x+Math.sin(now*.83+u)*5,y+Math.cos(now*.9+u)*3,k,()=>{
        c.globalAlpha=.48+.25*Math.sin(now+u);
        line('M-13 0 q6 5 12 0 q5 4 11 -1',chalk,2.5);
        line('M0 6 q5 2 9 -1',chalk,1.4);
      });
      c.restore();
      render(shore,null,'#fffbea',5);
      c.setLineDash([6,12,21,6,2,9]);render(shore,null,'#ffffebcf',12);c.setLineDash([]);
      c.drawImage(lanes,0,0,720,552);
      paths.forEach((p,l)=>{
        const on=l===s.tide;
        for(let d=105+now*(on?23:0)%81;d<p.length-48;d+=81) {
          const a=Tides.point(p,d),b=Tides.point(p,d+5);
          at(a.x,a.y,on?1.23:.9,()=>arrow(l?(on?'#297889':'#71a3a4'):(on?'#b76534':'#d5ad72')),Math.atan2(b.y-a.y,b.x-a.x));
        }
        if(s.phase==='ready'){
          const pack=Tides.wave(s).find(q=>q.lane===l);
          if(pack)at(43,p.points[70].y,pack.units[0]==='k'?1.15:1,()=>{
            c.globalAlpha=on?1:.63;shadow(0,14,24,7);animal(pack.units[0],now*3);
          });
        }
      });
      at(650,272,1,()=>lighthouse(now));
      const chosen=s.towers[selected];
      const focus=chosen?Tides.seat(s,selected):sites[selected][berth];
      const radius=chosen?Tides.range(chosen):Tides.guns[0].range[0];
      c.setLineDash([8,8]);
      oval(focus.x,focus.y,radius,radius,'#fffcd524','#4e79668c',2.3);
      c.setLineDash([]);
      sites.forEach(([a,b],i)=>{
        const t=s.towers[i];
        if((t?t.raft:wood)&&(i===selected||t)){
          c.setLineDash([4,8]);line('M'+a.x+' '+a.y+' V'+b.y,'#41685f9d',2.5);c.setLineDash([]);
          const target=t?.trip?t.to:1-(t?t.to:berth);
          const dir=target?1:-1;
          if(!t?.lock)at(a.x,(a.y+b.y)/2+(still?0:dir*Math.sin(now*2)*6),1,()=>{
            arrow('#466f6a');at(-10,0,.75,()=>arrow('#577975b0'));
          },dir*Math.PI/2);
        }
        if(i===selected) {
          oval(focus.x,focus.y,48,39,'#fff9d455','#fffbe6',7);
          oval(focus.x,focus.y,48,39,null,'#387861',3.4);
        }
        [a,b].forEach((p,lane)=>{
          if(!t || (t.raft&&t.to!==lane))at(p.x,p.y,1,()=>buoy(i===selected&&lane===berth,!t,wood,now));
        });
        if(!t)return;
        const pos=Tides.seat(s,i);
        if(t.trip&&!still)at(pos.x,pos.y,1,()=>{
          for(const side of [-1,1]){
            c.save();c.scale(side,t.to?1:-1);
            line('M30 11 Q57 5 49 -16 Q38 -42 39 -64','#fffde0cc',3.2);
            line('M42 9 Q58 5 54 -9 M37 -34 l-2 -10',chalk,2);
            oval(48,-36,2.8,3.8,chalk);
            c.restore();
          }
        });
        at(pos.x,pos.y+(t.raft?Math.sin(now*2+i)*1.6:0),1,()=>{
          if(t.raft)raft();else stone();
          const fire=Math.max(0,t.cool-Tides.guns[t.type].delay[t.lv]+.13);
          at(0,fire*25,1,()=>tower(t.type,t.lv,angles[i]??Math.PI));
          if(t.lock)at(35,-17,.88,()=>{
            oval(0,0,17,17,chalk,ink);anchor();
          });
        });
      });
      for(const e of s.enemies) {
        if(e.id===s.mark)at(e.x,e.y,e.kind==='k'?1.4:1,()=>{
          const sight='M-32 -9 v-12 h12 M20 -21 h12 v12 M32 8 v12 h-12 M-20 20 h-12 v-12';
          line(sight,chalk,8);line(sight,'#ac3c20',4);
          path('M-10 -57 h20 L0 -43 Z','#ba452b',chalk,2);
        });
        const k=e.kind==='k'?1.45:e.kind==='s'?.63:e.kind==='f'?.84:.89;
        at(e.x,e.y,k,()=>{
          shadow(0,14,24,7);
          if(e.lane||e.soak)line('M-31 8 q7 7 14 6 M-25 18 q13 5 28 1 M9 18 l12 -3',chalk,2.1);
          if(e.chill)oval(0,6,30,14,'#dcfaff77','#f6fffa',2.2);
          const rush=e.kind==='k'&&e.hp<e.max*.4;
          const stride=now*(rush?16:9)+e.id;
          at(0,Math.sin(stride)*2,1,()=>animal(e.kind,stride),e.hit&&!still?-.11:0);
          if(rush) {
            line('M-14 -12 l8 3 M7 -9 l7 -3',ink,2.1);
            line('M-50 -4 l10 0 M-55 3 l17 0 M-46 10 l7 0','#fff4c9',2.6);
          }
          if(e.hit)line('M21 -14 l8 -6 M24 -8 l11 1','#fffbea',3);
          if(e.hp<e.max||e.kind==='k'){
            const y=e.kind==='k'?-48:e.kind==='h'?-40:-31;
            const w=e.kind==='k'?29:20;
            line('M-'+w+' '+y+' h'+w*2,'#453927',7);
            line('M-'+w+' '+y+' h'+(w*2*e.hp/e.max),e.chill?'#7fdcec':e.hp/e.max>.32?'#aace77':'#fb8954',4.4);
          }
        });
      }
      if(s.flash&&!still)at(780*s.flash-30,0,1,()=>{
        c.globalAlpha=Math.min(1,s.flash*2);
        for(let j=0;j<10;j++)at(0,j*64,1,()=>{
          path('M0 0 q-35 34 0 70 l96 -2 v-72Z','#b4ede586',null);
          line('M0 0 q-35 34 0 70 M14 12 q-15 13 -9 33','#fffbee',5);
        });
      });
      for(const e of fx){
        e.life+=elapsed;
        const t=Math.min(1,e.life/e.duration);
        if(e.name==='fire'){
          const u=Math.min(1,t*2),color=['#d8edde','#df7048','#ebffff'][e.type];
          const x=e.start.x+(e.x-e.start.x)*u,y=e.start.y+(e.y-e.start.y)*u-(e.type===1?44:7)*Math.sin(Math.PI*u);
          if(u<1) {
            at(e.start.x,e.start.y,.4+u,()=>{
              c.globalAlpha=.9-u*.85;
              if(e.type===2)oval(0,0,26,19,'#e4fffd9b',chalk,3);
              else path('M-3 -4 L10 -17 L10 -7 L25 -10 L17 0 L29 7 L10 6 L9 16 L-3 4Z','#fff1ad','#e79448',1.8);
            },e.angle);
            at(x,y,1,()=>{
              line('M-22 0 H-7 M-13 5 H-7',chalk,3.5);
              oval(0,0,e.type===1?10:6,e.type===1?10:6,color,ink);
              oval(-1,-2,2.7,2.1,'#fff');
            },e.angle);
          } else at(x,y,1,()=>{
            c.globalAlpha=(1-t)*2;
            oval(0,0,(e.rad||26)*t,(e.rad||26)*t,e.type===2?'#d6ffff88':'#fff8c969',chalk,3);
            for(let i=0;i<6;i++)at(0,0,t,()=>line('M17 0 h11',e.type===2?chalk:'#ec9854',4),i*tau/6);
          });
        }else at(e.x,e.y-12-(still?0:t*34),1,()=>{
          c.globalAlpha=Math.min(1,(1-t)*2);
          const leak=e.name==='leak';
          if(!leak)for(let i=0;i<7;i++)at(0,0,t,()=>oval(36,13,6,6,'#f9f9d488',chalk,2),i*tau/7);
          if(!e.value)return;
          c.font='bold 24px sans-serif';c.textAlign='center';
          c.lineWidth=5;c.strokeStyle=chalk;c.fillStyle=leak?'#b23826':'#906027';
          const value=(leak?'−':'+')+e.value;c.strokeText(value,0,0);c.fillText(value,0,0);
        });
      }
      fx=fx.filter(e=>e.life<e.duration);
    }
    return {draw,emit,reset};
  }
  return {board,icon,use,at,animal,raft,stone,tower,noise,oval,path,line,shadow};
})();
