'use strict';
const Studio=(()=>{
  const {N,SPEED}=Rush;
  const ink=['#ec7060','#669fdd','#f7bc46','#66b586'];
  const edge=['#a23f32','#355f96','#976016','#357254'];
  const stamps=['★','☾','◆','♣'];
  const sheet=new Image();
  sheet.src='pens.webp';
  BooplandLoader.waitFor(sheet.decode());
  const layer=(n=N)=>{
    const el=document.createElement('canvas');el.width=el.height=n;
    return el.getContext('2d');
  };
  const load=(ctx,x,y)=>{ctx.save();ctx.translate(x,y)};
  function oval(c,x,y,a,b,f,s,w=1){
    c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);
    if(f){c.fillStyle=f;c.fill()}
    if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
  }
  function line(c,d,color,w=1.5,fill){
    const path=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(path)}
    c.strokeStyle=color;c.lineWidth=w;c.stroke(path);
  }
  function pen(c,id,h,head=false){
    if(!sheet.naturalWidth)return;
    const [x,y,w,l,b]=[[70,8,194,312,158],[370,0,181,320,166],[70,320,201,316,150],[360,320,203,316,149]][id];
    const sh=head?b:l;
    c.drawImage(sheet,x,y,w,sh,-h*w/sh/2,-h,h*w/sh,h);
  }
  function face(canvas,id){
    canvas.width=100;canvas.height=86;
    let c=canvas.getContext('2d');c.translate(50,78);
    c.imageSmoothingQuality='high';pen(c,id,66,true);
  }
  function mark(c,id,x,y,r){
    load(c,x,y);c.scale(r,r);c.fillStyle='#fffae8';c.beginPath();
    if(id===0){
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5-Math.PI/2,d=i%2?.49:1;
        c.lineTo(Math.cos(a)*d,Math.sin(a)*d);
      }
    }else if(id===1){
      c.arc(0,0,.95,-1.45,1.1,true);c.arc(.52,-.22,.85,1.7,4.21);
    }else if(id===2){
      c.moveTo(0,-1);c.lineTo(.82,0);c.lineTo(0,1);c.lineTo(-.82,0);
    }else{
      for(const [a,b] of [[0,-.48],[-.44,.18],[.44,.18]]){
        c.moveTo(a+.48,b);c.arc(a,b,.48,0,7);
      }
      c.rect(-.11,0,.22,.95);
    }
    c.fill();c.strokeStyle=edge[id]+'8a';c.lineWidth=.14;c.stroke();c.restore();
  }
  // Pigment and wrapper symbols share the exact same ownership grid.
  function pigments(){
    const arrays=[];
    let seed=53;
    const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
    for(let id=0;id<4;id++){
      const c=layer();
      c.fillStyle=ink[id];c.fillRect(0,0,N,N);
      c.lineCap='round';
      for(let i=0;i<8200;i++){
        const x=rand()*N,y=rand()*N,len=4+rand()*18;
        const angle=[-.45,.7,-1.1,.1][id]+rand()*.18;
        c.strokeStyle=rand()<.7?'#fff6e31c':'#61351916';c.lineWidth=.4+rand()*1.8;
        c.beginPath();c.moveTo(x,y);c.lineTo(x+len*Math.cos(angle),y+len*Math.sin(angle));c.stroke();
      }
      c.globalAlpha=.73;
      for(let y=10,j=0;y<N;y+=22,j++)
        for(let x=7+j%2*14;x<N;x+=28)mark(c,id,x,y,5.4);
      const d=c.getImageData(0,0,N,N).data;
      for(let i=0;i<d.length;i+=4){
        const noise=(rand()-.45)*42+(rand()>.95?52:0);
        for(let k=i;k<i+3;k++)d[k]+=noise;
      }
      arrays.push(new Uint32Array(d.buffer));
    }
    return arrays;
  }
  function button(c,x,y,r,idx){
    load(c,x,y);c.scale(r/30,r/30);c.rotate(idx*1.52-.55);
    const rim=['#c69369','#b18c71','#b99780'][idx%3];
    oval(c,0,0,30,30,rim,'#865f47',1.2);
    oval(c,0,0,28.5,28,'#f1cc92','#ffedc2');
    oval(c,.2,0,23,23,'#cf9a66','#966445',1);
    oval(c,.2,.8,21,21,'#eabf85','#ffe1ac',1.5);
    for(let i=-18;i<21;i+=4){
      let x=Math.sqrt(390-i*i);
      line(c,`M${-x} ${i} q10 -1 ${x*2} 0`,'#935d393a',.8);
    }
    for(const a of [-1,1])for(const b of [-1,1]){
      oval(c,a*7,b*7,3.8,3.8,'#80563e','#ffdda8');
    }
    for(const a of [-1,1]){
      line(c,`M-7 ${-7*a} Q2 3 7 ${7*a}`,'#80563e',5);
      line(c,`M-7 ${-7*a} Q2 1 7 ${7*a}`,'#fff9db',3.4);
    }
    line(c,'M-24 -9Q-20 -20 -9 -24','#fff0cb',2.8);c.restore();
  }
  function zap(c,x,y,t){
    load(c,x,y);
    c.rotate(.055*Math.sin(t*5));
    oval(c,0,2,13,13,'#82532f38');
    oval(c,0,0,13,13,'#ffdb74','#99632b',1.1);
    oval(c,0,0,10.9,11,'#fff9db','#fff2ac',1.3);
    line(c,'M2 -10L-7 2L-1.3 2L-3 10L7 -2L1.6 -2Z','#ae621f',1.2,'#ffbb31');
    line(c,'M-10 -9l-3 -3M-6 -12l-1 -4','#c88336',1.5);
    c.restore();
  }
  function miniature(canvas,map){
    const c=canvas.getContext('2d');canvas.width=canvas.height=144;c.scale(1/3,1/3);c.lineCap='round';
    for(const [i,[x,y,r]] of Rush.maps[map].entries())button(c,x,y,r,i);
    for(const [i,[x,y]] of [[42,390],[42,42],[390,42],[390,390]].entries())
      oval(c,x,y,24,24,ink[i]);
  }
  function paper(){
    const c=layer(864);c.fillStyle='#fffcf2';c.fillRect(0,0,864,864);
    const d=c.getImageData(0,0,864,864);
    for(let i=0;i<d.data.length;i+=4){
      const noise=(Math.random()-.6)*11;
      for(let j=i;j<i+3;j++)d.data[j]+=noise;
    }
    c.putImageData(d,0,0);
    c.scale(2,2);
    for(let i=12;i<N;i+=24)for(let j=12;j<N;j+=24)oval(c,i,j,1,1,'#cfc4ac90');
    c.lineCap='round';c.setLineDash([4,5]);c.strokeStyle='#b69b7166';c.lineWidth=1;
    c.strokeRect(6,6,420,420);
    return c;
  }
  function guide(c,t){
    c.save();c.setLineDash([5,7]);line(c,'M69 378 C142 359 84 225 177 223 Q244 224 228 152','#be6653',2.5);
    c.setLineDash([]);line(c,'M218 166L227 149L241 162','#be6653',3);
    load(c,164+Math.sin(t*3)*7,234-Math.sin(t*3)*2);
    oval(c,0,0,13,13,'#f5b6a477','#cb7156',2);
    line(c,'M8 39Q0 30 -6 22Q-10 13 -3 15L4 21L-3 2Q-4 -5 3 -3L12 13Q14 7 19 11Q24 7 28 13Q34 10 37 19L40 28Q41 34 38 40L38 45L16 51Z','#78513e',2,'#ffdfb7');
    line(c,'M15 45L40 38L44 49L18 56Z','#78513e',1.7,'#ec7661');
    c.restore();c.restore();
  }
  const tex=pigments(), base=paper(), paint=layer(), data=paint.createImageData(N,N), bits=new Uint32Array(data.data.buffer);
  const board=document.querySelector('#board'),ctx=board.getContext('2d');
  const penSide=[];
  let changed,prev;
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  function draw(g,state,target,time,route=[]){
    const t=quiet.matches?0:time/1000;
    if(g!==prev){
      prev=g;bits.fill(0);
      g.changes=(i,v)=>{bits[i]=tex[v-1][i];changed=true};
      g.pixels.forEach((v,i)=>{if(v&&v<5)g.changes(i,v)});
      changed=true;
    }
    if(changed){paint.putImageData(data,0,0);changed=false}
    const w=Math.round(board.clientWidth*Math.min(devicePixelRatio||1,2.5));
    if(w&&w!==board.width)board.width=board.height=w;
    ctx.setTransform(board.width/N,0,0,board.height/N,0,0);
    ctx.lineCap='round';ctx.lineJoin='round';
    ctx.drawImage(base.canvas,0,0,N,N);ctx.drawImage(paint.canvas,0,0);
    for(const [i,[x,y,r]] of g.walls.entries()){
      oval(ctx,x-1,y+2,r+1,r,'#81492522');button(ctx,x,y,r,i);
    }
    for(const a of g.items)zap(ctx,a.x,a.y,t);
    const ready=state==='ready';
    if(ready&&g.map===0)guide(ctx,t);
    if(route.length){
      const p=g.pens[0],end=route.at(-1);
      const d='M'+p.x+' '+p.y+route.map(q=>'L'+q.x+' '+q.y).join('');
      line(ctx,d,'#fff7eab5',6);
      ctx.setLineDash([5,5]);line(ctx,d,'#903a35',2.6);
      ctx.setLineDash([]);oval(ctx,end.x,end.y,9,9,'#ffeacc','#973e34',2);
      oval(ctx,end.x,end.y,3,3,'#973e34');
    }
    if(target){
      const p=g.pens[0],y=target.y;
      ctx.setLineDash([4,6]);
      line(ctx,`M${p.x} ${p.y}L${target.x} ${y}`,'#8a4133aa',2);
      ctx.setLineDash([]);oval(ctx,target.x,y,8,8,null,'#973e34',2);
    }
    for(const p of [...g.pens].reverse()){
      const {x,y,id}=p;
      load(ctx,x,y);
      if(p.power){
        if(p.power>116&&!quiet.matches){
          const n=(144-p.power)/28;
          ctx.save();ctx.globalAlpha=1-n;
          for(let k=0;k<7;k++){
            const a=k*2*Math.PI/7+.3;
            load(ctx,(30+n*15)*Math.cos(a),(30+n*15)*Math.sin(a));
            line(ctx,'M0 -7Q0 -1 5 0Q1 1 0 7Q-1 1 -5 0Q0 -1 0 -7Z','#a86320',1,'#fff1a1');
            ctx.restore();
          }
          ctx.restore();
        }
        oval(ctx,0,0,24,24,null,'#fff8bc',2);
        ctx.beginPath();ctx.arc(0,0,26,-Math.PI/2,Math.PI*2*p.power/144-Math.PI/2);
        ctx.strokeStyle='#884829';ctx.lineWidth=3;ctx.stroke();
      }
      if(!id){
        oval(ctx,0,0,16.5,16.5,null,'#fffdf5',3);
        oval(ctx,0,0,18,18,null,edge[id],1.5);
      }
      if(p.bump)for(const a of [-1,0,1])line(ctx,`M${a*13} -17l${a*5} -7`,'#874828',2.5);
      const speed=Math.hypot(p.vx,p.vy)/SPEED;
      if(speed>.4&&!quiet.matches){
        for(let j=0;j<5;j++){
          let a=2.3*j+Math.floor(t*18),len=(p.power?26:16)+j;
          oval(ctx,-p.vx*.105+len*Math.sin(a),-p.vy*.105+len*Math.cos(a),1.8,.95,edge[id]);
        }
      }
      const h=ready?(id?75:97):(id?46:57)+(p.power?5:0);
      const inward=x<N/2?1:-1;
      // Lean around the contact point. Retain one side along the top edge.
      const side=Math.max(0,1-Math.min(x,N-x)/43);
      let tilt=ready?inward*.38+.045*Math.sin(t*3+id):
        inward*side*.64-p.vx/SPEED*.45*(1-side);
      if(y>h*1.6||x<h+3||x>N-h-3||!penSide[id])penSide[id]=inward;
      const top=Math.min(1,Math.max(0,(1.55-y/h)/1.4));
      tilt=tilt*(1-top)+penSide[id]*top*1.89;
      oval(ctx,0,2,12,4,'#55351e44');
      ctx.rotate(tilt);
      pen(ctx,id,h);
      ctx.restore();
    }
  }
  return {face,draw,miniature,stamps,ink,edge,sheet};
})();
