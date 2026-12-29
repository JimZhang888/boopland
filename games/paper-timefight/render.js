(function(root){
'use strict';
const colors={ink:'#4d574b',green:'#6c8c78',red:'#a36559',blue:'#789ba4'};
class Renderer{
 constructor(canvas,redraw){
  canvas.addEventListener('contextrestored',()=>{this.dirty=true;redraw();});
  this.hand=document.getElementById('second');
  this.prints={};
  for(const name of ['jade','cinnabar','fan','pencil','ledger','aloe']){
    const image=new Image();
    image.onload=()=>{this.dirty=true;redraw();};
    image.src='./'+name+'.webp';
    this.prints[name]=image;
  }

  this.canvas=canvas;this.ctx=canvas.getContext('2d');this.scale=1;this.width=720;this.height=480;}
 resize(w,h){
  this.dirty=true;
  const scale=Math.min(w/720,h/480);this.canvas.parentElement.style.width=720*scale+'px';this.canvas.parentElement.style.height=480*scale+'px';const dpr=Math.min(2,window.devicePixelRatio||1);this.canvas.width=Math.round(720*scale*dpr);this.canvas.height=Math.round(480*scale*dpr);this.scale=this.canvas.width/720;
  const field=this.canvas.parentElement.parentElement;
  const side=(w-720*scale)/2,top=(h-480*scale)/2;
  field.dataset.dial=side>=114&&h>180?'side':top>=96?'top':'';
  field.style.setProperty('--margin',Math.max(side,top)/2+'px');
 }
 line(points,color=colors.ink,width=1.5,dash=[]){const c=this.ctx;c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();c.setLineDash([]);}
 poly(points,fill,stroke=colors.ink,width=1.5){const c=this.ctx;c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=fill;c.fill();c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
 circle(x,y,r,fill,stroke=colors.ink,width=1.4){const c=this.ctx;c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
 draw(state,level,index,aim=true,bend=null){
  // The simulation stops while the player aims. A new engine or replay
  // snapshot can share the previous timestamp but contain a different board.
  if(!this.dirty && state===this.lastState && state.time===this.lastTick &&
     state.p.angle===this.lastAngle && aim===this.lastAim && bend===this.lastBend)return;
  this.dirty=false;this.lastState=state;this.lastAngle=state.p.angle;this.lastAim=aim;this.lastBend=bend;
  if(this.lastTick!==state.time){
   this.lastTick=state.time;
   this.hand.setAttribute('transform','rotate('+state.time*6+' 51 62)');
  }
  const c=this.ctx;c.setTransform(this.scale,0,0,this.scale,0,0);c.clearRect(0,0,720,480);c.lineCap='round';c.lineJoin='round';c.fillStyle=['#f8f4e8','#f0f2e9','#eef2e8'][Math.floor(index/6)];c.fillRect(0,0,720,480);
  // A faint clock face stays still when the page is frozen.
  c.save();
  c.translate(360,240);
  c.globalAlpha=.13;
  const tint=['#a47639','#538e80','#758349'][Math.floor(index/6)];
  this.circle(0,0,163,null,tint,1.2);
  this.circle(0,0,158,null,tint,.7);
  for(let tick=0;tick<60;tick++){
   c.rotate(Math.PI/30);
   this.line([[0,152],[0,tick%5?148:140]],tint,tick%5?1:2.8);
  }
  c.restore();
  for(let y=24;y<480;y+=24)this.line([[24,y],[696,y]],'#bcc6b52d',.6);
  for(let x=24;x<720;x+=24)this.line([[x,24],[x,456]],'#bcc6b52d',.6);
  // Deterministic graphite grain, no render randomness and no moving decoration while frozen.
  for(let i=0;i<260;i++){const x=(i*193+27)%720,y=(i*97+31)%480;c.fillStyle='#6d71520c';c.fillRect(x,y,1.4,.7);}
  this.line([[25,25],[694,24],[696,455],[24,456],[25,25]],'#8b947c',1.4);
  this.line([[21,28],[22,460],[691,458]],'#8b947c45',.8);
  c.font='10px Georgia';c.fillStyle='#7d846d';c.fillText('BOOPLAND  /  '+String(index+1).padStart(2,'0'),38,17);
  c.textAlign='right';c.fillText(['I','II','III'][Math.floor(index/6)],685,17);c.textAlign='left';
  this.decor(index);
  for(const w of level.walls)this.wall(w,index);
  for(const it of state.items)this.item(it);
  for(const e of state.enemies){if(!e.alive){this.line([[e.x-10,e.y-7],[e.x+9,e.y+8]],'#a9988270',1);this.line([[e.x+10,e.y-8],[e.x-8,e.y+6]],'#a9988270',1);continue;}
   if(e.phase==='aim'){
    const distance=e.type==='snip'?225:750;
    c.globalAlpha=.4;this.line([[e.x,e.y],[e.x+Math.cos(e.angle)*distance,e.y+Math.sin(e.angle)*distance]],colors.red,e.type==='snip'?18:1.2,[6,7]);c.globalAlpha=1;
    c.beginPath();c.arc(e.x,e.y,26,-Math.PI/2,-Math.PI/2+(1-e.timer/(e.type==='snip'?.8:.7))*Math.PI*2);c.strokeStyle=colors.red;c.lineWidth=3;c.stroke();
   }
  }
  const p=state.p;
  if(aim&&state.status==='play'){
   const moving=bend===null?null:state.turnable?.();
   const origin=moving||p,angle=moving?bend:p.angle;
   let x=origin.x,y=origin.y,vx=Math.cos(angle),vy=Math.sin(angle);
   const radius=moving?.r??(p.held==='eraser'?7:4);
   if(moving)this.circle(x,y,15,'#c2e7e66e','#387876',2.5);
   const edge=[{x:0,y:0,w:24,h:480},{x:696,y:0,w:24,h:480},{x:0,y:0,w:720,h:24},{x:0,y:456,w:720,h:24}];
   for(let bounce=0;bounce<2;bounce++){
    let best=1,hit=null;for(const wall of [...level.walls,...edge]){const h=PaperFight.segmentBox(x,y,vx*900,vy*900,wall,radius);if(h&&h.t<best){best=h.t;hit={...h,wall};}}
    const tx=x+vx*900*best,ty=y+vy*900*best;
    this.line([[x,y],[tx,ty]],moving?'#296e77':bounce?'#34768ac0':'#4b755f9e',moving?2.3:1.65,[2,6]);
    if(hit?.wall.kind==='mirror'&&bounce===0){this.circle(tx,ty,4,null,'#628d9c90',1);if(hit.nx)vx=-vx;if(hit.ny)vy=-vy;x=tx+vx*.2;y=ty+vy*.2;}
    else{this.line([[tx-3,ty-3],[tx+3,ty+3]],'#58796680',1);this.line([[tx+3,ty-3],[tx-3,ty+3]],'#58796680',1);break;}
   }
  }
  for(const b of state.bullets){
   const a=Math.atan2(b.vy,b.vx),co=b.team==='friend'?colors.green:colors.red;
   this.line([[b.x-Math.cos(a)*19,b.y-Math.sin(a)*19],[b.x,b.y]],co+'70',2);
   if(b.kind==='throw'){c.save();c.translate(b.x,b.y);c.rotate(a);this.poly([[-9,-4],[8,-4],[12,0],[8,4],[-9,4]],'#c5d2b9',co);c.restore();}
   else {this.circle(b.x,b.y,4.1,b.team==='friend'?'#e1e8cf':'#d5a18d',co,1.5);this.line([[b.x+Math.cos(a)*7,b.y+Math.sin(a)*7],[b.x+Math.cos(a)*13,b.y+Math.sin(a)*13]],co,.8);}
  }
  for(const e of state.enemies)if(e.alive)this.enemy(e);
  if(p.guard>0){c.globalAlpha=.55;this.circle(p.x,p.y,44,'#d7e2cb',colors.green,2);c.globalAlpha=1;for(let i=0;i<8;i++){const a=i*Math.PI/4;this.line([[p.x+Math.cos(a)*26,p.y+Math.sin(a)*26],[p.x+Math.cos(a)*42,p.y+Math.sin(a)*42]],'#8ba17c',1);}}
  if(p.guard>0 && this.prints.fan.naturalWidth){
   c.save();c.translate(p.x,p.y);c.rotate(p.angle+Math.PI/2);
   c.drawImage(this.prints.fan,-34,-45,68,44);c.restore();
  }
  this.player(p,state.status==='dead');
  for(const fx of state.effects){const s=1-fx.t/(fx.kind==='burst'?.42:fx.kind==='hit'?1:.3);const r=8+Math.max(0,s)*22;const color=fx.kind==='hit'?colors.red:fx.kind==='reflect'?colors.blue:colors.green;
   for(let i=0;i<7;i++){const a=i*.897;this.line([[fx.x+Math.cos(a)*r*.5,fx.y+Math.sin(a)*r*.5],[fx.x+Math.cos(a)*r,fx.y+Math.sin(a)*r]],color,fx.kind==='hit'?3:1.5);}
  }
  if(state.status==='dead'){this.circle(p.x,p.y,29,null,colors.red,2);this.circle(p.x,p.y,34,null,colors.red+'70',1);}
 }
 wall(w,index){const {x,y,w:width,h,kind}=w,c=this.ctx;c.fillStyle='#5862460c';c.fillRect(x+4,y+5,width,h);
  if(kind==='mirror'){
   this.poly([[x,y+1],[x+width,y],[x+width,y+h],[x,y+h]],'#c9dce0','#6c8f98',1.7);
   if(width>h){for(let z=8;z<width;z+=12)this.line([[x+z,y],[x+z,y+(z%24===8?8:5)]],'#6c8f98',1);this.line([[x+6,y+h-5],[x+width-6,y+h-5]],'#f7faf2',2);}
   else {for(let z=8;z<h;z+=12)this.line([[x,y+z],[x+7,y+z]],'#6c8f98',1);this.line([[x+width-5,y+6],[x+width-5,y+h-6]],'#f7faf2',2);}
  }else if(kind==='plant' && this.prints.aloe.naturalWidth){
   c.drawImage(this.prints.aloe,x,y,width,h);
  }else if(kind==='plant'){
   this.poly([[x+5,y+h-16],[x+width-5,y+h-16],[x+width-12,y+h],[x+12,y+h]],'#d7c3a8','#958270');
   for(let i=0;i<5;i++){const px=x+12+i*(width-24)/4,py=y+10+(i%2)*10;this.line([[x+width/2,y+h-8],[px,py]],'#7b916d',1.5);this.poly([[px,py+12],[px-10,py-4],[px+1,py-12],[px+10,py],[px,py+12]],'#c0ceb0','#7b916d',1);}
  }else{
   // Bound sketchbooks with a cloth spine and uneven page edges.
   c.save();c.translate(x,y);
   if(width>h){c.translate(width,0);c.rotate(Math.PI/2);}
   const a=Math.min(width,h),b=Math.max(width,h);
   if(this.prints.ledger.naturalWidth && b/a>1.8 && b/a<4.5){
    c.translate(0,b);c.rotate(-Math.PI/2);
    if(width<h){c.translate(b,a);c.rotate(Math.PI);}
    c.drawImage(this.prints.ledger,0,0,b,a);
    const stamp=['I','II','III'][Math.floor(index/6)];
    c.fillStyle='#805937';c.font='bold '+Math.min(a*.27,12)+'px Georgia';
    c.textAlign='center';c.fillText(stamp,b/2,a*.54);
    c.restore();return;
   }
   const cloth=['#b9704e','#61867a','#849857'][Math.floor(index/6)];
   this.poly([[1,2],[a-2,0],[a,b-1],[2,b]],'#e4cea1','#775935',2);
   this.poly([[1,2],[a-3,1],[a-3,b-5],[1,b-4]],cloth,'#735537',1.6);
   this.line([[7,4],[8,b-7]],'#e6bd80',2);
   this.line([[10,4],[11,b-7]],'#654d3c8a',.8);
   this.line([[5,b-2],[a-3,b-3],[a-2,5]],'#fff6db',2);
   const l=11+(a-14)*.14,r=a-5-(a-14)*.14,t=b*.19;
   this.poly([[l,t],[r,t-1],[r,t+16],[l,t+17]],'#ffe6b5','#805e45',1);
   for(let i=0;i<2;i++)this.line([[l+3,t+5+i*5],[r-3-i*2,t+5+i*5]],'#ac7957',1.2);
   for(let i=0;i<4;i++)this.line([[a-9-i*3,b-9],[a-6-i*3,b-13]],'#ffeac662',1);
   c.restore();
  }
 }
 item(it){const c=this.ctx;c.save();c.translate(it.x,it.y);this.circle(0,0,21,'#fff9e4','#849769',1.8);c.rotate(-.45);
  if(it.kind==='eraser'){this.poly([[-11,-7],[8,-7],[12,-3],[12,7],[-11,7]],'#e0bbb0','#937f6d');this.line([[0,-7],[0,7]],'#937f6d');}
  else if(this.prints.pencil.naturalWidth){
   c.rotate(-Math.PI*.75);c.drawImage(this.prints.pencil,-13,-13,26,26);
  }else{this.poly([[-15,-4],[8,-4],[16,0],[8,4],[-15,4]],'#f0bb59','#805b37',1.6);
   this.poly([[-15,-4],[-9,-4],[-9,4],[-15,4]],'#d18b73','#805b37',1);
   this.line([[-8,-3],[-8,3]],'#cccbb7',3);
   this.line([[-6,-1],[7,-1]],'#ffdf8a',2);
   this.poly([[8,-4],[16,0],[8,4],[9,0]],'#f6e3c1','#805b37',1);this.line([[12,-1],[15,0],[12,1]],'#4d574b',2);}
  c.restore();
 }
 player(p,dead){const c=this.ctx;c.save();c.translate(p.x,p.y);c.rotate(p.angle);c.fillStyle='#556b5018';c.beginPath();c.ellipse(-2,4,17,11,0,0,7);c.fill();
  if(!dead && this.prints.jade.naturalWidth) {
    c.drawImage(this.prints.jade,-24,-16,48,37);
    this.circle(23,0,2.5,'#f5c978','#785529',1);
  } else {
    this.poly([[-12,-10],[8,-12],[18,0],[7,13],[-12,9],[-6,0]],dead?'#d9bbb0':'#c3d6ba','#526c56',1.7);
    this.poly([[-11,-9],[6,-10],[5,0]],'#d5dfc0','#718368',.8);
    this.line([[-12,-10],[5,0],[-12,9]],'#70846a');
    this.line([[5,0],[18,0]],'#70846a');
    this.line([[-9,-7],[-4,-7],[-1,-6]],'#f6efce',.7);
    this.line([[-9,7],[-6,3],[-2,2]],'#7c8d6c',.65);
    this.circle(8,-4,1.5,'#424c40','#424c40',.5);this.poly([[-7,8],[-20,17],[-14,4]],'#e1c5a7','#8f8a73',1);
  }
  if(p.held)this.line([[0,13],[19,13]],p.held==='pencil'?'#998665':'#ac877a',4);
  c.restore();
 }
 enemy(e){const c=this.ctx;c.save();c.translate(e.x,e.y);c.rotate(e.angle);const fill='#dfb5a6',outline='#965f54';
  if(e.type==='nib' && this.prints.cinnabar.naturalWidth){
   c.drawImage(this.prints.cinnabar,-21,-15,43,33);
  }else if(e.type==='nib'){
   // A folded coral wing carries a split brass nib.
   this.poly([[-17,-14],[5,-13],[15,0],[4,13],[-16,14],[-9,0]],'#d87950','#88482d',1.8);
   this.poly([[-17,-14],[4,-12],[-7,-1]],'#f4a372','#914d30',1.4);
   this.poly([[-15,13],[-6,1],[5,11]],'#e59469','#914d30',1.3);
   this.poly([[-2,-6],[8,-6],[22,0],[8,6],[-2,6],[3,0]],'#ffe0a1','#88482d',1.6);
   this.line([[9,0],[22,0]],'#7d512b',1.3);
   this.circle(9,0,1.5,'#6c482e','#805331',.8);
   this.line([[-13,-12],[-2,-11]],'#ffe1a6',1.2);
  }else if(e.type==='snip'){
   this.circle(-9,-10,8,'#dfc0b6',outline,2);this.circle(-9,10,8,'#dfc0b6',outline,2);
   this.poly([[-2,-6],[23,-13],[8,0],[23,13],[-2,6]],'#c7c9bf','#777c70',1.5);this.circle(0,0,2,'#aa8472',outline,1);
  }else{
   this.poly([[-14,0],[-10,-18],[6,-20],[20,-10],[23,10],[6,20],[-10,18]],'#dfc1a0',outline,1.6);
   for(const pt of [[-10,-18],[6,-20],[20,-10],[23,10],[6,20],[-10,18]])this.line([[-14,0],pt],'#ad8570',1);
   this.circle(-10,0,4,'#ae7d66',outline,1);
  }c.restore();
 }
 decor(index){const c=this.ctx;c.globalAlpha=.32;this.line([[47,432],[68,436],[83,428],[95,433]],'#8d9981',1);this.line([[628,49],[655,47],[671,53]],'#8d9981',1);for(let i=0;i<4;i++)this.line([[641+i*7,51],[637+i*7,61]],'#8d9981',.8);
  if(index<6){this.circle(660,424,15,null,'#a58d70',1);this.circle(660,424,11,null,'#a58d70',.8);this.line([[647,424],[672,424]],'#a58d70',.8);this.line([[52,60],[63,45],[72,62],[52,60]],'#8d9981',1);}
  else if(index<12){this.poly([[47,44],[94,46],[92,75],[48,73]],'#e8e3cc','#8d9981',.8);for(let i=0;i<3;i++)this.line([[55,53+i*6],[84,54+i*6]],'#8d9981',.6);this.line([[620,418],[662,418],[664,438],[622,438],[620,418]],'#8d9981',1);}
  else{for(let i=0;i<5;i++){const y=49+i*7;this.line([[52,45],[52,90]],'#77906d',1);this.line([[52,y+7],[39,y],[52,y+12],[65,y+2]],'#77906d',1);}this.circle(657,427,17,null,'#8d9981',1);this.line([[650,411],[646,419],[649,431],[660,436],[669,434]],'#8d9981',1);}
  c.globalAlpha=1;}
}
root.PaperRenderer=Renderer;
})(window);
