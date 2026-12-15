const Bakery = (() => {
  const sheet=new Image();
  sheet.src='pastry.webp';
  const ready=sheet.decode();
  const less=matchMedia('(prefers-reduced-motion: reduce)');
  const cache=document.createElement('canvas');
  let c,wide=false,scale=1,key='',W=400,H=480;
  const loc=([x,y])=>wide?[480-y,400-x]:[x,y];
  const path=(fill,line,w=1)=>{
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}
  };
  function oval(x,y,r,h,fill,line,w=1){
    c.beginPath();c.ellipse(x,y,r,h,0,0,7);path(fill,line,w)
  }
  function rect(x,y,w,h,r,fill,line,l=1){
    c.beginPath();c.roundRect(x,y,w,h,r);path(fill,line,l)
  }
  function stroke(points,color,width,dash=[]){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.setLineDash(dash);path(null,color,width);c.setLineDash([]);
  }
  function shade(x,y,w,h) {
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,.01,0,0,1);
    g.addColorStop(0,'#8d583951');g.addColorStop(1,'#99582b00');
    oval(0,0,1,1,g);c.restore();
  }
  function gradient(y,h,a,b){
    const g=c.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,a);g.addColorStop(1,b);return g
  }
  function sprite(i,x,y,n){
    const [a,b,w,h]=[[3,1,296,288],[321,1,312,288],[650,1,271,298],[30,320,265,315],[336,302,287,332],[669,320,264,310],[4,643,276,312],[322,643,280,312],[641,649,294,305]][i];
    c.drawImage(sheet,a,b,w,h,x-n/2,y-n*h/w/2,n,n*h/w);
  }
  function star(x,y,r){
    c.save();c.translate(x,y);c.rotate(.16);c.beginPath();
    for(let i=0;i<10;i++){
      const t=i*Math.PI/5,l=i%2?r*.55:r;
      c.lineTo(Math.sin(t)*l,-Math.cos(t)*l)
    }
    c.closePath();c.strokeStyle='#ac632b';c.lineWidth=r*.33;c.stroke();
    path(gradient(-r,2*r,'#fff4a3','#ffaf2d'),'#ffcb4b',r*.16);
    stroke([[-r*.55,-r*.18],[-r*.22,-r*.26],[-r*.05,-r*.64]],'#fffde0',r*.14);
    c.restore()
  }
  function flower(x,y,r){
    c.save();c.translate(x,y);
    for(let i=0;i<5;i++){
      c.rotate(Math.PI*.4);oval(0,-r*.54,r*.36,r*.51,'#fffde1','#947854',1)
    }
    oval(0,0,r*.45,r*.45,'#ffc652','#996637');oval(-r*.14,-r*.2,r*.13,r*.1,'#fffee3');c.restore()
  }
  function candy(x,y,t) {
    shade(x,y+13,21,7);c.save();c.translate(x,y);c.rotate(t);
    oval(0,0,15,15,'#ffeed1','#9c4c37',1.6);
    for(let i=0;i<6;i++){
      c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-2,-8,7,-12.9);
      c.arc(0,0,14.6,-1.07,-.52);c.quadraticCurveTo(3,-10,0,0);path('#da604e')
    }
    c.restore();
    c.beginPath();c.arc(x,y,13.6,.05,2.6);path(null,'#af402f49',2.3);
    oval(x-5,y-7,4,2.4,'#fffceaab');
  }
  function wafer(x,y,w,h,mint,index){
    c.save();c.translate(x,y);
    if(h>w){c.translate(w,0);c.rotate(Math.PI/2);[w,h]=[h,w]}
    const cocoa=!mint&&index%3===1;
    const crust=mint?'#58745b':cocoa?'#75432b':'#a76736';
    const dark=mint?'#7ca783':cocoa?'#b27753':'#e6a95f';
    const light=mint?'#cae2b0':cocoa?'#e2ab80':'#ffe3a4';
    rect(-1,1,w+3,h+3,9,'#91562724');
    rect(0,0,w,h,8,dark,crust,1.5);
    rect(1.6,1,w-3.2,h-5,7,gradient(1,h,light,dark),crust,.85);
    rect(3,2.4,w-6,h-8,6,null,'#fff8c58a',1.8);
    c.setLineDash([3,3]);rect(6,6,w-12,h-15,4,null,crust+'bf',.96);c.setLineDash([]);
    let n=Math.max(1,Math.round((w-18)/17));
    for(let i=0;i<n;i++){
      const u=10+(w-20)*(i+.5)/n;
      for(let v of [h*.35,h*.62]){
        oval(u,v+1.4,1.85,1.66,'#fff8c88f');oval(u,v,1.62,1.44,crust+'bc')
      }
    }
    for(let i=0;i<w*.63;i++){
      const u=4+(w-8)*(.5+.5*Math.sin(i*2.183)),v=4+(h-10)*(.5+.5*Math.cos(i*5.79));
      oval(u,v,.37+i%4*.11,.46,i%2?'#fffce6ab':crust+'56')
    }
    if(mint)flower(w/2,h/2-1,14);
    c.restore()
  }
  function trail(points){
    stroke(points,'#76482133',21);
    stroke(points,'#604936',18);
    stroke(points,'#427c70',15);
    c.lineCap='butt';stroke(points,'#fff1cf',15,[11,13]);c.lineCap='round';
    stroke(points,'#76533a27',15);stroke(points,'#fffced36',8)
  }
  function paw(x,y,angle){
    c.save();c.translate(x,y);c.rotate(angle);
    const ink='#5d4033',fur='#87604c';
    rect(-12,-10,9,20,3,'#448071',ink,1.3);
    stroke([[-9,-7],[-9,7]],'#abd4b5',1.3,[2,2]);
    oval(3,0,9,9,fur,ink,1.5);
    for(let j=-1;j<=1;j++)oval(j?9:12,5.9*j,5,3.7,'#946c56',ink,1.3);
    oval(1,-8,6,3.4,'#a5785f',ink,1.2);oval(3,0,6,5,fur);
    stroke([[0,-3],[3,-4]],'#f7d3a78f',1.5);
    c.restore()
  }
  function glint(x,y,r){
    c.beginPath();c.moveTo(x-r,y);
    c.quadraticCurveTo(x,y,x,y-r*1.45);c.quadraticCurveTo(x,y,x+r,y);
    c.quadraticCurveTo(x,y,x,y+r*1.45);c.quadraticCurveTo(x,y,x-r,y);
    path('#efad3b','#cf8833',.55)
  }
  function xmark(x,y,n){
    for(const d of [1,-1]){
      const line=[[x-n,y-d*n],[x+n,y+d*n]];
      stroke(line,'#fff7da',7);stroke(line,'#c34131',3.8)
    }
  }
  function base(s) {
    const l=s.level;
    rect(1,1,W-2,H-2,19,null,'#ac8c62',1.6);
    rect(3,3,W-6,H-6,17,null,'#e4c597',2.5);
    c.setLineDash([4,5]);rect(8,8,W-16,H-16,13,null,'#ccad7cbf',1.2);c.setLineDash([]);
    for(let rail of l.wheels){
      const p=loc(rail),q=loc(rail.slice(2));
      stroke([p,q],'#cf8b7550',8);stroke([p,q],'#af6456',1.6,[3,5]);
      for(let [x,y] of [p,q])oval(x,y,4,4,'#f4c8ae','#a46c54')
    }
    l.walls.forEach(([x,y,w,h],i)=>{
      const gate=l.button&&i===l.walls.length-1;
      const [u,v]=wide?loc([x+w,y+h]):[x,y];
      if(gate&&s.open){
        c.setLineDash([3,6]);rect(u+2,v+2,(wide?h:w)-4,(wide?w:h)-4,7,'#c6dba62b','#94b285');c.setLineDash([]);
      }else wafer(u,v,wide?h:w,wide?w:h,gate,i+Math.floor(s.index/3))
    });
    if(l.button){
      const [x,y]=loc(l.button);
      oval(x,y+2,21,21,'#648665','#4d6d50');
      oval(x,y,21,21,s.open?'#569277':'#acd592','#506e4e',1.6);
      if(s.open)stroke([[x-9,y],[x-2,y+7],[x+11,y-8]],'#fffade',4);
      else flower(x,y,16)
    }
    const [x,y]=loc(l.goal);
    shade(x,y+28,45,11);
    oval(x,y+18,35,13,'#a1bbb1','#69513c',1.4);
    oval(x,y+15,35,12,'#ffffee','#846149',1.1);
    oval(x,y+15,30,9.5,'#e7eee1','#789084',1);
    oval(x,y+15,24,7.5,'#fdf9e6','#83a392',.8)
  }
  function resize(field,stage) {
    wide=matchMedia('(min-aspect-ratio:6/5) and (min-width:530px)').matches;
    W=wide?480:400;H=wide?400:480;
    const k=Math.min(stage.clientWidth/W,stage.clientHeight/H);
    scale=k*Math.min(3,Math.max(1.5,devicePixelRatio));
    field.style.width=W*k+'px';field.style.height=H*k+'px';
    cache.width=field.width=Math.round(W*scale);cache.height=field.height=Math.round(H*scale);
    key='';
  }
  function init(node){
    c=node.getContext('2d');c.setTransform(node.width/W,0,0,node.height/H,0,0);c.lineJoin=c.lineCap='round'
  }
  const favorite=i=>[2,6,7][i%3];
  function render(field,s,show,t,hold){
    const id=s.index+'-'+s.open;
    if(key!==id){init(cache);c.clearRect(0,0,W,H);base(s);key=id}
    init(field);c.clearRect(0,0,W,H);c.drawImage(cache,0,0,W,H);
    const l=s.level,draw=s.mode==='draw',loaded=!!s.segment||s.mode==='won',lost=s.mode==='lost';
    const beat=less.matches||lost?0:Math.sin(t*3.2);
    if((show||(!s.index&&!s.used))&&draw){
      const pts=l.route.map(loc);
      stroke(pts,show?'#5d9279':'#82a88f',show?3:2.5,[3,7]);
      if(show)for(let [x,y] of pts.slice(1,-1))oval(x,y,5,5,'#f5f7dc','#497959',2);
    }
    if(!s.star){
      let [x,y]=loc(l.star);shade(x,y+17,23,6);star(x,y+beat*1.5,17);glint(x+18,y-15,3)
    }
    if(!loaded){
      const [x,y]=loc(l.goal);
      sprite(3+s.index%3,x,y-7+beat,50);
      glint(x+33,y-24,5+beat);glint(x-33,y-14,3-beat);
    }
    const [u,v]=loc(Pastry.home),[x,y]=loc(s.head);
    shade(u-42,v+46,62,10);
    sprite(s.mode==='won'?favorite(s.index):lost?8:s.used?1:0,u-43,v+1+beat,98);
    if(s.mode!=='won'){
      let pts=(loaded?s.path.slice(0,s.segment):s.path).map(loc);
      const [a,b]=lost||loaded?pts.at(-1):pts.at(-2)||[u,v];
      pts.push([x,y]);
      if(s.used||lost){
        if(lost)stroke(pts,'#6d8375',4,[4,7]);
        else trail(pts);
        if(!loaded)paw(x,y,Math.atan2(y-b,x-a))
      }
      if(loaded){
        if(s.segment>1||x!==u||y!==v)paw(x,y,Math.atan2(y-b,x-a));
        shade(x,y+20,28,6);oval(x,y,20,20,'#fff7df','#609680',2.4);
        sprite(3+s.index%3,x,y-3,32);
        if(hold){oval(x,y-29,12,12,'#436d5f','#fff8df');for(let j of [-3,3])stroke([[x+j,y-33],[x+j,y-25]],'#fff8df',2)}
      }else if(draw){
        oval(x,y,21+beat*1.7,21+beat*1.7,null,'#609475',1.6);
        if(!s.used){
          const [p,q]=loc(l.route[1]);
          c.save();c.translate(x,y);c.rotate(Math.atan2(q-y,p-x));
          const d=41+beat*3;
          stroke([[d-9,-7],[d,0],[d-9,7]],'#447a65',3.2);c.restore()
        }
      }
    }
    for(const rail of l.wheels){
      const [a,b]=loc(Pastry.wheel(rail,s.time));c.globalAlpha=loaded?1:.68;candy(a,b,(a+b)*.046);c.globalAlpha=1
    }
    if(draw&&s.warning)xmark(...loc(s.warning),7);
    if(lost){
      oval(x,y,23,23,null,'#c34131',2.5);xmark(x,y,10)
    }
  }
  function point(field,e){
    const b=field.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*W,y=(e.clientY-b.top)/b.height*H;
    const pos=wide?[400-y,480-x]:[x,y];
    return pos.map((v,i)=>Math.max(12,Math.min(i?468:388,v)))
  }
  function icon(name){
    let node=document.createElement('canvas');node.width=node.height=330;
    c=node.getContext('2d');c.scale(3,3);c.lineJoin=c.lineCap='round';
    if(name==='star')star(55,55,34);
    else if(name==='flower'){oval(55,55,40,40,'#9dc583','#62865a',3);flower(55,55,32)}
    else if(name==='candy'){c.scale(2.2,2.2);candy(25,25,0)}
    else sprite(name,55,55,102);
    node.setAttribute('aria-hidden','true');return node
  }
  return {ready,resize,render,point,icon,favorite};
})();
