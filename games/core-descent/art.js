(() => {
  'use strict';
  // The shared loader owns the retry screen if an earlier script fails.
  if(!window.CoreDescent)return;
  const bootsArt = typeof Image === 'function' ? new Image() : null;
  if (bootsArt) bootsArt.src = './boots.webp';
  const fallArt = typeof Image === 'function' ? new Image() : null;
  if (fallArt) fallArt.src = './leap.webp';
  const diveArt=new Image();
  diveArt.src='./fall.webp';
  const {W,H}=CoreDescent;
  window.createFieldArt=(game,canvas,reduced)=>{
  let ctx=canvas.getContext('2d');
  const ready=Promise.allSettled([bootsArt,fallArt,diveArt].map(img=>img.decode?.()));
  const ink='#575449',lightInk='#a39b85',rust='#a26b51',paper='#fbe9c8';
  const noise=(n)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
  // Stable double pencil strokes: no frame-to-frame jitter.
  function line(points,color=ink,width=1.4,seed=1,close=false,fill=null){
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(close)ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
    ctx.globalAlpha*=.25;ctx.beginPath();points.forEach(([x,y],i)=>{const dx=(noise(seed+i*5)-.5)*2,dy=(noise(seed+i*9+4)-.5)*2;i?ctx.lineTo(x+dx,y+dy):ctx.moveTo(x+dx,y+dy);});if(close)ctx.closePath();ctx.lineWidth=.6;ctx.stroke();ctx.globalAlpha/=.25;
  }
  function ellipse(x,y,rx,ry,color=ink,fill=null,width=1.4){ctx.beginPath();ctx.ellipse(x,y,rx,ry,-.04,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
  function hatch(x,y,w,h,color=lightInk,step=8){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();for(let i=-h;i<w;i+=step)line([[x+i,y+h],[x+i+h,y]],color,.65,i);ctx.restore();}
  const palettes=[
    ['#fcf0db','#c59564','#e8b778','#f7d9a0'],
    ['#f8eddc','#ac896a','#c9a582','#eed4ab'],
    ['#edf2e4','#83a494','#95bcb0','#c0d8c6'],
    ['#fae8d9','#c27f61','#dc9479','#f8c392'],
    ['#f4ebdf','#9885a0','#bea5ba','#edcdb8']
  ];
  function path(d,stroke,fill,width=1.3){
    const p=new Path2D(d);
    if(fill){ctx.fillStyle=fill;ctx.fill(p);}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(p);}
  }
  function gem(x,y,s=12){
    ctx.save();ctx.translate(x,y);ctx.scale(s/12,s/12);
    path('M-10 -3 L-4 -12 6 -11 10 -3 0 13 Z','#416864','#6fb8aa',1.6);
    path('M-9 -3 L-4 -10 2 -10 -2 -3 Z',null,'#e5fff0');
    path('M-2 -3 L0 11 9 -3 Z',null,'#559a95');
    line([[-10,-3],[-1,-2],[10,-3]],'#496859',.9);
    line([[4,-10],[-1,-2],[0,10]],'#eef7e6',1);
    ctx.restore();
  }
  // The same drawings mark a sample in the shaft, notebook and field guide.
  function specimen(x,y,z,scale=1){
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.lineJoin='round';
    const c='#765337';
    if(z===0){
      path('M-14 2 Q-15 -11 -5 -14 L8 -12 Q16 -9 14 4 L6 14 -8 13Z',c,'#e69641',1.7);
      path('M-12 1 L-4 -11 6 -10 1 2 -6 8Z',null,'#ffd675');
      path('M-6 12 L1 2 13 0 5 12Z',null,'#c97535');
      line([[-10,-2],[-6,-8],[0,-10]],'#fff5cd',2.5);
    }else if(z===1){
      path('M-13 9 Q-18 -11 -1 -14 C14 -16 19 5 8 12 Q-5 18 -13 9Z',c,'#e8be85',1.7);
      path('M-13 9 C-19 -9 11 -17 11 1 C11 12 -7 13 -6 3 Q-4 -4 3 0 Q6 4 1 5',c,null,1.7);
      for(let i=0;i<8;i++){ctx.rotate(-.54);line([[0,-13],[-3,-8]],'#a06842',1);}
    }else if(z===2){
      gem(-7,3,10);gem(6,5,9);gem(0,-5,13);
    }else if(z===3){
      path('M0 -17 Q0 -8 10 -4 Q18 3 9 12 Q-1 19 -10 10 Q-17 4 -6 -6Z',c,'#dc6c44',1.6);
      path('M-1 -5 Q1 0 5 3 C12 13 -10 16 -6 5Z',c,'#ffbc62');
      ellipse(-7,2,1.5,2,'#ffe7a1','#fff8bf',1);
    }else{
      path('M-14 -6 L0 -15 14 -7 13 8 0 16 -14 8Z','#64516b','#b198c0',1.7);
      path('M-13 -6 L0 -14 13 -7 0 0Z','#64516b','#eed9e0');
      line([[0,0],[0,15]],'#64516b',1.5);
      line([[-9,-1],[-4,2],[-4,9]],'#efdae3',2);
    }
    ctx.restore();
  }
  function backdrop(){
    const zone=game.zone(), [paper,wall,light]=palettes[zone];
    ctx.fillStyle=paper;ctx.fillRect(0,0,W,H);
    const base=Math.floor(game.camera/94);
    for(const side of [1,-1]){
      ctx.save();if(side<0){ctx.translate(W,0);ctx.scale(-1,1);}
      for(let i=base;i<=base+7;i++){
        const y=i*94-game.camera,seed=i*side,a=16+noise(seed+2)*8;
        ctx.save();ctx.translate(0,y);
        line([[0,0],[22,0],[a+3,18],[a-4,44],[a+2,72],[22,94],[0,94]],'#805e46',1.3,seed,true,wall);
        line([[2,4],[19,3],[a,16],[10,30],[2,27]],'#856445',.8,seed,true,light);
        line([[0,58],[a-7,51],[a-3,67],[a-1,79],[2,89]],'#78593b',.8,seed,true,light);
        hatch(2,32,9,18,'#57392765',5);
        line([[20,2],[a+1,18],[a-6,44]],'#fff3cdac',1.7,2);
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.fillStyle='#805538';ctx.fillRect(0,0,W,7);
    for(let x=17;x<W-22;x+=22){
      line([[x,6],[x+10,25],[x+20,6]],'#924b36',1.3,x,true,'#cb8561');
      line([[x+5,8],[x+10,20]],'#ffdfa3',1.6);
    }
    hatch(0,0,W,7,'#efd3ac66',8);
  }
  function drawPlatform(b,sample=false){
    if(b.broken)return;
    const y=sample?0:b.y-game.camera,w=b.w,m=w/2,type=b.type;
    if(y<-45||y>H+48)return;
    const [,wall,face,top]=palettes[game.zone(b.row)];
    ctx.save();ctx.translate(b.x,y);
    const clock=reduced||sample?0:game.time;
    const bounce=Math.sin(clock*3+b.id)*2;
    if(type==='wind'){
      ctx.save();ctx.translate(m,-28);ctx.scale(b.dir,1);
      for(let i=0;i<3;i++){
        ctx.save();ctx.translate(-45+Math.sin(clock*4+i)*8+i*16,-i*12);
        path('M0 0 C16 -5 32 4 48 0 L42 -5 M48 0 L42 6','#738a96',null,2);ctx.restore();
      }
      ctx.restore();
    }
    if(type==='rail'){
      const x=sample?0:b.base-b.x;
      line([[x-20,10],[x+w+20,10]],ink,4);
      line([[x-20,9],[x+w+20,9]],'#dbb882',2);
      for(const px of [x-18,x+w+18])ellipse(px,10,3,6,ink,'#96603d');
    }
    if(type==='crumble'&&b.timer!==null){
      ctx.globalAlpha=.45+b.timer;
      if(!reduced)ctx.translate(Math.sin(clock*68)*1.8,0);
    }
    ellipse(m,16,w*.46,3,'#75492a10','#75492a22',.6);
    const color={spike:'#cd8a6b',spring:'#97ad78',cache:'#89ac90',shaft:'#c5894a',
      rail:'#c99262',prism:'#7db7b1',ember:'#d5714e',belt:'#8ab2ae',wind:'#a0b7c7',crumble:'#d8a07b'}[type];
    const h=type==='spring'?7:15;
    line([[0,3],[4,0],[w*.34,-1],[w-5,0],[w,3],[w-1,h-2],[w-5,h],[7,h+1],[1,h-2]],'#705038',1.65,b.id,true,color||face);
    line([[1,3],[m,2],[w-3,3]],'#fff4ce',2.4,b.id);
    if(type!=='spring'){
      line([[3,12],[m,13],[w-4,12]],'#805d4177',2);
      for(const px of [8,w-8])ellipse(px,7,1.7,1.7,'#744d32','#f2d79e',1.1);
    }
    if(type==='spike'&&b.pressed){
      line([[4,3],[w-4,3]],'#537655',4);
      for(let i=8;i<w-15;i+=15)line([[i,7],[i+6,9],[i+12,7]],'#8b472d',2);
    }else if(type==='spike'){
      for(let i=3;i<w-12;i+=15){
        line([[i,2],[i+7,-14],[i+14,2]],'#883d2c',1.4,i,true,'#ce6043');
        line([[i+4,0],[i+7,-8]],'#ffc289',1.7);
      }
    }else if(type==='spring'){
      for(const x of [16,w-36])line([[x,7],[x+20,10],[x,14],[x+20,18],[x,22]],ink,1.7);
      line([[8,23],[w-8,23]],ink,3);
      line([[m-9,0],[m,-7],[m+9,0]],'#557649',3);
    }else if(type==='belt'||type==='rail'){
      ctx.save();ctx.beginPath();ctx.rect(10,1,w-20,14);ctx.clip();
      for(let i=-20;i<w+20;i+=18){
        const x=i+(clock*37*b.dir)%18,d=type==='belt'?b.dir:Math.sign(i-m);
        line([[x-d*4,4],[x+d,8],[x-d*4,12]],ink,1.8);
      }
      ctx.restore();
      for(const x of [7,w-7])ellipse(x,8,4.5,4.5,ink,'#f1dba7',1.2);
    }else if(type==='ember'){
      for(let i=13;i<w-8;i+=16)line([[i,10],[i+5,4],[i+10,10]],'#ffe6a3',2);
      if(b.timer!==null){
        ctx.fillStyle='#a93020';ctx.fillRect(0,-3,w*(1-b.timer/1.05),6);
        if(!b.timer)for(let x=11;x<w-5;x+=22)specimen(x,-6,3,.42);
      }
    }else if(type==='prism'){
      line([[m-24,1],[m+24,1],[m+22,13],[m-23,13]],'#446c64',1,1,true,'#e7f7e6');
      line([[m-6,6],[m,11],[m+6,5]],'#458572',2.4);
    }else{
      line([[12,8],[m-13,6],[m,8],[w-15,7]],'#94623799',1);
      line([[m+6,10],[w-23,9]],top,1);
      ellipse(21,7,4,1.7,'#975f3e',null,.8);
      if(type==='crumble'){
        for(const a of [m-14,m+19])line([[a,0],[a-5,6],[a+4,8],[a-3,15]],'#784431',2.1);
      }
      if(type==='cache'&&!b.visited)specimen(m,-24+bounce,game.zone(b.row));
      if(type==='shaft'){
        for(const x of [16,w-16]){
          line([[x,17],[x,34]],'#b69166',1.5);
          ellipse(x,34,2.2,2.2,ink,'#e9b86b');
        }
        for(const dy of [0,10])line([[m-11,-27+dy+bounce],[m,-19+dy+bounce],[m+11,-27+dy+bounce]],'#93472e',4);
      }
    }
    if(b.gem)gem(type==='shaft'?w-19:m,-24+bounce);
    if(b.row===game.goal&&!sample){
      line([[12,1],[12,-47]],ink,2.2);
      line([[13,-46],[44,-42],[36,-33],[43,-26],[13,-27]],'#883d2c',1.3,5,true,'#ce6345');
      line([[20,-35],[25,-31],[33,-40]],'#fff4db',2.3);
    }
    ctx.restore();
  }
  // During four-floor drops the next ledge may still be below the paper.
  // Preview its true horizontal span before a spring or a crumbling ledge forces an exit.
  function preview(){
    if(game.ride||game.mode!=='playing')return;
    const target=game.platforms.find(b=>b.type!=='spike'&&b.row>game.floor);
    if(!target||target.y-game.camera<H+8)return;
    for(const b of game.platforms){
      if(b.row!==target.row||b.type==='spike')continue;
      const m=b.x+b.w/2;
      ctx.save();ctx.translate(m,H-6);
      ctx.globalAlpha=Math.min(.9,(target.y-game.camera-H-8)/32);
      line([[-b.w/2,-3],[-b.w/2,0],[b.w/2,0],[b.w/2,-3]],'#805631',2);
      if(b.type==='cache')specimen(0,-15,game.zone(b.row),.73);
      else{
        const c=b.type==='shaft'?'#9b4e2d':'#536a4c';
        line([[-8,-13],[0,-7],[8,-13]],c,3);
        if(b.type==='shaft')line([[-8,-21],[0,-15],[8,-21]],c,3);
      }
      ctx.restore();
    }
  }
  function explorer(){
    const p=game.player, x=p.x, y=p.y-game.camera;
    ctx.save();ctx.translate(x,y);ctx.scale(p.facing,1);
    const walking=p.standing!==null&&Math.abs(p.vx)>0;
    const leg=walking&&!reduced?Math.sin(game.time*19)*5:0;
    const flying=p.boost>0||game.ride;
    const pose=p.standing!==null&&!flying?bootsArt:p.vy<0||p.invincible>0?fallArt:diveArt;
    if(p.standing!==null)ellipse(0,15,17,2.6,'#75492a33','#75492a44',.6);
    if(flying||(p.standing===null&&p.vy>240)){
      const dx=p.boost>0?1:0;
      for(let i=-1;i<=1;i++){
        const a=i*18;
        line([[dx?-30:a,dx?a-9:-42],[dx?-46-i*6:a,dx?a-9:-53-i*4]],flying?'#9c6029':'#997c5388',1.6);
      }
    }
    if(p.stomp){
      line([[-15,15],[0,18],[15,15]],'#82491f',5);
      line([[-14,14],[0,17],[14,14]],'#ffda72',3);
    }
    if(game.shield)ellipse(0,-13,32,34,'#52928b','#98ded122',2.4);
    if(p.invincible>0&&!reduced)ctx.globalAlpha=.75+Math.cos(game.time*23)*.24;
    if(pose?.naturalWidth){
      const h=57,w=h*pose.naturalWidth/pose.naturalHeight;
      ctx.translate(0,15-Math.abs(leg)*.42);
      if(!reduced){
        const squash=Math.max(0,1-(game.time-lastLand)/.16);
        ctx.scale(1+squash*.12,1-squash*.14);
        ctx.rotate(p.boost ? .22 : walking ? leg*.012 : p.vx ? .046 : 0);
      }
      ctx.drawImage(pose,-w/2,-h,w,h);
      ctx.restore();return;
    }
    // Shadow, backpack, boots, coat, face, helmet and little graphite hatch marks.
    if(p.standing!==null){ctx.globalAlpha=.12;ellipse(1,15,16,2,ink,ink,0);ctx.globalAlpha=1;}
    line([[-11,-10],[-17,-8],[-17,5],[-11,7]],ink,1.3,3,true,'#9b9b7e');
    line([[-8,-7],[7,-7],[9,8],[4,11],[-8,9]],ink,1.4,5,true,'#b8bda0');
    hatch(-6,-5,10,12,'#77806780',5);
    line([[-5,9],[-7+leg,14],[-1+leg,15]],ink,2,1);
    line([[5,9],[7-leg,14],[12-leg,14]],ink,2,2);
    line([[6,-3],[13,3+(p.standing===null?-7:leg*.3)]],ink,1.8);
    ellipse(0,-16,10,10,ink,'#f1e6cc');
    line([[5,-18],[5,-16]],ink,1.8);line([[5,-11],[8,-12]],ink,.8);
    ctx.beginPath();ctx.moveTo(-12,-21);ctx.bezierCurveTo(-13,-38,12,-38,13,-21);ctx.closePath();ctx.fillStyle='#c6976c';ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=1.4;ctx.stroke();
    line([[-15,-21],[16,-22]],ink,1.7);hatch(-9,-30,10,7,'#8b705550',4);
    line([[-9,-25],[-6,-30],[-2,-31]], '#ebc49b', .9);
    line([[-9,-5],[-7,3],[-5,7]], '#7d795c', .9);
    ellipse(4,-13,2,1.2,'#c7977a','#d0a182',.5);
    ellipse(8,-26,4,4,ink,'#f9efc7',1);line([[-13,-1],[-16,1]],'#6d725b',1);
    if(!reduced && p.standing===null&&p.vy>150){line([[-9,-45],[-9,-39]],'#9e947955',.8);line([[9,-49],[9,-43]],'#9e947955',.8);}
    ctx.restore();
  }
  let lastLand=-1,particles=[],shake=0;
  function react(e){
    if(e.type==='land')lastLand=game.time;
    if(reduced)return;
    if(e.type==='hurt')shake=3;
    const color={land:'#9c7549',hurt:'#be4627',break:'#97562d',dash:'#be7f33',gem:'#558e79',
      stomp:'#b27543',heal:'#698550',perfect:'#ae7941',cache:'#698550',block:'#457d7c',ride:'#ac763b'}[e.type];
    if(!color)return;
    for(let i=0;i<(e.type==='land'?5:13);i++)particles.push({x:e.x,y:e.y,vx:(Math.random()-.5)*130,vy:-25-Math.random()*90,life:.35+Math.random()*.3,color,type:e.type});
  }
  function draw(dt,aim){
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    ctx.clearRect(0,0,W,H);ctx.save();
    if(shake>0)ctx.translate(Math.sin(game.time*73)*shake,Math.cos(game.time*61)*shake*.5);
    backdrop();
    game.platforms.forEach(b=>drawPlatform(b));
    if(game.mode==='playing'&&game.floor===0&&!game.ride){
      ctx.save();ctx.translate(0,-game.camera);ctx.setLineDash([5,7]);
      path('M171 241 Q158 269 126 277','#758255',null,2.8);
      ctx.setLineDash([]);line([[133,264],[124,278],[141,281]],'#758255',2.8);ctx.restore();
    }
    if(typeof aim==='number'){
      const y=game.player.y-game.camera;
      line([[aim-6,y+5],[aim,y+12],[aim+6,y+5]],'#4f7056',2);
    }
    preview();explorer();
    for(const p of particles){
      p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=225*dt;
      ctx.globalAlpha=Math.max(0,p.life/.65);
      if(p.type==='gem')gem(p.x,p.y-game.camera,4);
      else line([[p.x,p.y-game.camera],[p.x+4,p.y-game.camera-3]],p.color,2.3);
    }
    ctx.restore();
    particles=particles.filter(p=>p.life>0);
    shake=Math.max(0,shake-dt*12);
  }
  function mini(node,type){
    const original=ctx;ctx=node.getContext('2d');
    ctx.setTransform(1.08,0,0,1.08,13,53);
    drawPlatform({x:0,row:0,w:100,type,id:0,dir:1,timer:null},true);
    ctx=original;
  }
  function album(node,mask){
    const original=ctx;ctx=node.getContext('2d');
    ctx.clearRect(0,0,node.width,node.height);
    for(let i=0;i<5;i++){
      ctx.save();ctx.translate(42+i*84,50);
      const found=mask&(1<<i);
      ellipse(0,0,37,37,'#b19774',found?'#fbe6ba':'#eee5d6',2);
      if(!found)ctx.globalAlpha=.36;
      specimen(0,0,i,1.67);
      ctx.restore();
    }
    ctx=original;
  }
  return {ready,react,draw,album,mini,clear(){lastLand=-1;particles=[];shake=0;}};
  };
})();
