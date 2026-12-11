(function(){'use strict';
const ink='#40524f',paper='#fbf8eb',green='#6f8c77',rose='#b88470',blue='#81969a',ochre='#b5a172';
class Scene{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.fx=[];this.pose={t:-10,side:1,kind:'n',step:0};this.reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;this.phase=0;new ResizeObserver(()=>this.resize()).observe(canvas);this.resize();}
 resize(){const b=this.canvas.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);this.canvas.width=Math.round(b.width*d);this.canvas.height=Math.round(b.height*d);this.w=b.width;this.h=b.height;this.d=d;}
 event(e){if(e.type==='hit'){this.pose={...e,step:e.combo||e.step};this.fx.push({...e,life:1});}if(e.type==='miss')this.pose={...e,kind:'hurt'};}
 line(points,color=ink,width=1.5){const c=this.ctx;c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}
 poly(points,fill=paper,stroke=ink){const c=this.ctx;c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke();}
 ellipse(x,y,rx,ry,fill,stroke){const c=this.ctx;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.4;c.stroke();}}
 text(txt,x,y,size=13,color=ink){const c=this.ctx;c.fillStyle=color;c.font=`${size}px "Segoe UI", "Microsoft YaHei", sans-serif`;c.textAlign='center';c.fillText(txt,x,y);}
 building(x,y,w,h,chapter){const c=this.ctx;c.save();c.translate(x,y);this.poly([[0,0],[w,-4],[w+2,-h],[2,-h-3]],'#e4e5d6','#a7b1a0');this.poly([[-12,-h+3],[w/2,-h-29],[w+16,-h+5]],chapter===2?'#aebcb0':'#bcc6b5','#8f9f90');for(let xx=5;xx<w;xx+=15)this.line([[xx,-h],[xx+8,-h-13]],'#9aa999',.8);this.poly([[w*.32,0],[w*.32,-h*.6],[w*.65,-h*.62],[w*.65,0]],'#b4c1b1','#8b9e8c');this.line([[w*.47,-h*.59],[w*.47,-1]],'#91a38f');this.ellipse(w*.55,-h*.3,1.6,1.6,ink);for(let xx=9;xx<w-6;xx+=w-27){this.poly([[xx,-h*.72],[xx+15,-h*.72],[xx+15,-h*.4],[xx,-h*.4]],'#f8f5e7','#93a38f');this.line([[xx+7,-h*.7],[xx+7,-h*.42]],'#a3af9c');}c.restore();}
 background(W,H,base,chapter,t,progress=0){const c=this.ctx;c.fillStyle=['#f4f1e5','#f0f2e9','#f1ede3'][chapter];c.fillRect(0,0,W,H);
 // Soft pencil hills and long, still clouds.
 this.poly([[0,H*.4],[W*.16,H*.26],[W*.27,H*.36],[W*.44,H*.18],[W*.65,H*.36],[W*.81,H*.22],[W,H*.34],[W,H*.63],[0,H*.63]],'#e1e7d9','#d2dccc');
 for(let i=0;i<4;i++){const x=W*(.11+i*.26),y=H*(.12+(i%2)*.1);this.line([[x-30,y],[x-15,y-2],[x-10,y-9],[x+2,y-12],[x+15,y-4],[x+39,y-2]],'#c7d0bd',1.1);}
 this.ellipse(W*.79,H*.2,25,25,'#e9dfb8');
 const roofBase=base-60;for(let i=0;i<7;i++)this.building(i*W/6-30,roofBase+(i%2)*8,W/6-10,60+(i%3)*30,chapter);
 if(chapter===1){this.poly([[0,base+30],[W,base+20],[W,H],[0,H]],'#d8e4df','#bdcebf');for(let i=0;i<14;i++){const y=base+45+(i%4)*22,x=(i*.17%1)*W;this.line([[x,y],[x+20,y+2],[x+49,y]],'#b4c9c2',1);}this.poly([[0,base-12],[W,base-12],[W,base+27],[0,base+27]],'#e5deca','#b5b89f');for(let x=10;x<W;x+=66){this.line([[x,base-15],[x,base-50],[x+7,base-50],[x+7,base-15]],'#9cae97',2);this.line([[x,base-40],[x+66,base-40]],'#a6b398',3);}}
 else{this.poly([[0,base-8],[W,base-8],[W,H],[0,H]],chapter===2?'#d4d9cc':'#e9e4d3','#c3c7b4');for(let i=0;i<22;i++){let x=(i*149)%W,y=base+15+(i%4)*20;this.line([[x,y],[x+45,y+1],[x+49,y-4]],'#cbd0bc',.9);}}
 if(chapter===0){for(const x of [W*.1,W*.88]){this.line([[x,base-10],[x,base-110]],'#9ca88f',4);this.poly([[x-47,base-88],[x-38,base-116],[x+39,base-113],[x+48,base-87]],'#d3bd9d','#a3997f');for(let j=-30;j<40;j+=22)this.line([[x+j,base-112],[x+j-5,base-89]],'#b5ab91');this.poly([[x-35,base-18],[x-35,base-51],[x+35,base-51],[x+35,base-18]],'#d6c9ae','#a9a68d');for(let j=-20;j<30;j+=13)this.ellipse(x+j,base-55,9,8,'#b2bd8a','#94a17a');}}
 // Lantern strings, seed pods and roof details make each lane a place.
 const yy=Math.min(base-135,H*.3);this.line([[0,yy-15],[W*.25,yy+12],[W*.5,yy+22],[W*.75,yy+12],[W,yy-15]],'#9aaa95',1);for(let i=1;i<6;i++){const x=W*i/6,y=yy+22-Math.abs(i-3)*7,lit=progress>=i/6;if(lit)this.ellipse(x,y+19,15,18,'#d9c58a22');this.line([[x,y],[x,y+10]],'#9baa94',1);this.ellipse(x,y+19,8,11,lit?'#dec48a':i%2?'#d1c2ae':'#c1c9b1','#a4a58c');this.line([[x-5,y+12],[x+5,y+12]],'#a99e84');if(lit)this.line([[x,y+18],[x,y+24]],'#fff7c4',2);}
 if(chapter===2){for(let i=0;i<12;i++){let x=i*W/11;this.line([[x,base+3],[x+24,base+17],[x+48,base+3]],'#a8b5a2');}}
 c.globalAlpha=.20;for(let i=0;i<100;i++){const x=(i*137.71)%W,y=(i*71.83)%H;this.line([[x,y],[x+2,y+.5]],'#a2ab93',.6);}c.globalAlpha=1;
 }
 puppet(x,y,scale,side,type,pose=0,step=0,t=0,ready=false){const c=this.ctx;c.save();c.translate(x,y);c.scale(scale*side,scale);const hero=type==='hero',hurt=pose<0,kick=hero&&step%3===0&&pose>0,color=hero?green:type==='g'?blue:type==='s'?rose:type==='h'||type==='m'?ochre:'#95a596';
 const lean=hurt?-12:pose>0?12*pose:Math.sin(t*4)*1.5;this.ellipse(0,3,29,5,'#46574d18');
 c.translate(lean,-Math.sin(t*7)*(!pose?1.5:0));
 // Shoes and articulated paper trousers.
 this.poly([[-10,-41],[-2,-26],[-18,-5],[-28,-5],[-24,-14]],'#e0e3d4');
 if(kick)this.poly([[3,-40],[19,-39],[61*pose,-52],[65*pose,-41],[22,-23],[4,-20]],'#d2dfcf');
 else this.poly([[4,-41],[15,-37],[24,-9],[21,-3],[10,-4],[4,-25]],'#d2dfcf');
 this.line([[-30,-4],[-17,-3]],ink,4);if(!kick)this.line([[11,-3],[26,-2]],ink,4);else this.line([[61*pose,-51],[67*pose,-39]],ink,4);
 // Folded robe silhouette, lapel and belt.
 this.poly([[-14,-77],[7,-83],[18,-70],[12,-50],[22,-31],[-19,-33],[-12,-53]],color);
 this.poly([[-11,-77],[0,-70],[7,-81],[6,-51],[-3,-47]],'#eee9d5');this.line([[-14,-49],[15,-48]],'#43594d',4);
 this.line([[-10,-36],[-5,-42],[2,-35]],'#ffffff77',1);
 // Scarf trails remain different from the opponent's armour/fan.
 if(hero){this.poly([[-5,-78],[-24,-79],[-40-Math.sin(t*8)*4,-66],[-31,-63],[-17,-70],[3,-70]],'#c98f78');}
 // Rear arm, forearm and paper rivet.
 this.line([[-12,-69],[-24,-53],[-14,-47]],ink,11);this.line([[-12,-69],[-24,-53],[-14,-47]],'#cdd8c8',8);this.ellipse(-24,-53,2,2,'#718475');
 const ex=pose>0&&!kick?26+35*pose:22,ey=pose>0&&!kick?(hero&&step%3===2?-47:-67):-53;
 this.line([[9,-70],[24,-66],[ex,ey]],ink,12);this.line([[9,-70],[24,-66],[ex,ey]],color,9);this.ellipse(ex+2,ey,6,5,'#eadac0',ink);this.ellipse(24,-66,2,2,'#536a5d');
 this.ellipse(0,-92,14,16,'#eddfc7',ink);this.poly([[-15,-97],[-11,-110],[5,-113],[15,-104],[13,-96],[3,-102],[-7,-97]],'#52665a');
 if(hero){this.poly([[-23,-108],[-2,-129],[25,-106]],'#d5c9a8');this.line([[-26,-106],[28,-104]],ink,2);this.line([[-17,-109],[-2,-121],[18,-108]],'#a6a285',.9);
 this.line([[-10,-110],[-3,-116],[-5,-110]],'#998867',.7);
 this.line([[4,-116],[9,-111],[14,-110]],'#998867',.7);}
 else if(type==='h'||type==='m'){this.poly([[-18,-101],[-13,-116],[13,-115],[20,-99]],'#b8a777');this.line([[-16,-107],[17,-108]],'#e4d9b3',2);}
 this.line([[2,-97],[6,-98],[9,-97]],'#807258',.85);
 this.line([[5,-93],[9,-94]],ink,1.55);
 this.line([[10,-93],[13,-89],[10,-88]],'#877359',.75);
 this.line([[5,-86],[9,-86]],'#827662',1);
 this.line([[3,-90],[6,-90]],'#c9947e9e',1.2);
 this.line([[-8,-69],[-6,-61],[-6,-54]],'#e8e1bd96',.85);
 if(type==='g'){this.poly([[20,-73],[42,-75],[46,-51],[32,-38],[18,-50]],'#dce3db');this.line([[24,-65],[39,-64]],'#718a83',3);if(step===0)this.line([[24,-55],[39,-54]],'#718a83',3);}
 if(type==='s'){this.poly([[19,-64],[21,-87],[45,-78],[43,-55]],'#ddbaac');for(let j=0;j<3;j++)this.line([[20,-63],[26+j*7,-83+j*3]],'#aa8270',1);}
 if(type==='m'){this.poly([[-18,-73],[-31,-87],[-42,-73],[-26,-58]],'#c4ae77');}
 c.restore();}
 render(run,now,translate){const c=this.ctx;if(!this.w||!this.h)return;const W=this.w<800?650:1000,s=this.w/W,H=this.h/s,base=H*.73;this.W=W;this.H=H;this.base=base;c.setTransform(this.d*s,0,0,this.d*s,0,0);c.clearRect(0,0,W,H);const chapter=run?Math.floor(run.options.level/8):0,t=run?run.time:now;this.background(W,H,base,chapter,t,run?.options.mode==='campaign'?run.kills/run.enemies.length:0);
 const size=Math.min(1.13,Math.max(.68,H/300));const center=W/2;const lane=130;
 for(const side of [-1,1]){c.globalAlpha=.45;this.poly([[center+side*61,base+9],[center+side*153,base+9],[center+side*147,base+18],[center+side*65,base+18]],'#b9d0ad','#8aa086');c.globalAlpha=1;this.line([[center+side*143,base+4],[center+side*143,base+21]],'#6b8c70',2);this.line([[center+side*85,base+4],[center+side*85,base+21]],'#8f9f7c',1.3);this.text(side<0?'←':'→',center+side*115,base+38,16,'#779377');}
 if(!run){this.puppet(center,base,size,1,'hero',0,0,t);this.text('←   ·   →',center,base+67,16,'#98a690');return;}
 // Readable approach: crossing the bracket is exactly the start of the legal window.
 const enemies=run.active;
 for(const e of [...enemies].reverse()){let side=run.side(e);const before=e.center-run.time,openAhead=e.center-run.open(e),distance=e.step?108:before>openAhead?143+(before-openAhead)/Math.max(.1,2.8-openAhead)*(W/2-143+35):85+(before+run.d.late)/(openAhead+run.d.late)*58;
 let x=center+side*distance;const ready=run.time>=run.open(e)&&run.time<=run.close(e),follow=e.step&&run.time<run.open(e);let vaultY=0;
 if((e.type==='s'||e.type==='m')&&e.step&&run.time-e.lastHit<.18){const progress=Math.max(0,(run.time-e.lastHit)/.18);x=center+side*108*(progress*2-1);vaultY=-Math.sin(progress*Math.PI)*85*size;this.line([[center-side*100,base-140*size],[center,base-180*size],[center+side*100,base-140*size]],'#b19480',1);}
 if(e.type==='p'){c.save();c.translate(x,base-65*size);c.rotate(t*6);this.poly([[0,-18],[7,-6],[18,0],[6,7],[0,18],[-7,6],[-18,0],[-6,-7]],'#c4cda6');this.line([[0,-17],[0,17]],'#7c9277');this.line([[-17,0],[17,0]],'#7c9277');c.restore();this.line([[x+side*23,base-66*size],[x+side*44,base-68*size]],'#a2b393',1);}
 else this.puppet(x,base+vaultY,size,-side,e.type,follow?-.2:0,e.step,t+e.id,ready);
 const yy=base-(e.type==='p'?106:151)*size;
 this.ellipse(x,yy-4,ready?20:17,15,ready?'#ecf1da':'#f6f2e6',ready?'#5e815b':'#b2bda7');
 const mark=e.type==='m'?(side<0?'←':'→')+(e.hits-e.step):e.type==='s'?(side<0?'←':'→'):e.type==='p'?'✧':String(e.hits-e.step);this.text(mark,x,yy+1,15,ready?'#3d694c':'#6c7f70');
 if(ready){this.line([[x-21,base+5],[x-15,base+10],[x+15,base+10],[x+21,base+5]],'#678b61',2);}
 if(e.type==='s'||e.type==='m'){this.text(e.step===0?'↔':(side<0?'←':'→'),x,yy-27,16,'#936c5e');}
 }
 const dt=t-this.pose.t,attack=Math.max(0,1-dt/.24),hurt=this.pose.kind==='hurt'&&dt<.35;
 this.puppet(center+(hurt?Math.sin(dt*70)*4:0),base,size,this.pose.side||1,'hero',hurt?-.7:attack,this.pose.step||0,t);
 if(run.weapon>0){const side=this.pose.side||1;this.line([[center+side*17,base-65*size],[center+side*(45+attack*50),base-(78-attack*15)*size]],'#7b8f55',5);this.line([[center+side*17,base-65*size],[center+side*(45+attack*50),base-(78-attack*15)*size]],'#c7cea1',2);}
 this.fx=this.fx.filter(e=>t-e.t<.65);
 for(const e of this.fx){const age=t-e.t;if(age<0)continue;const x=center+e.side*110,y=base-65*size;c.globalAlpha=Math.max(0,1-age/.65);
 if(e.finished&&!this.reduce){const drift=age*180;this.puppet(center+e.side*(120+drift),base-age*90,size,e.side,e.kind,1,e.step,t);}
 c.strokeStyle=e.armed?'#ad9464':e.quality==='perfect'?'#789466':'#a9b69b';c.lineWidth=e.armed?4:2;c.beginPath();c.ellipse(center+e.side*58,base-66*size,52+age*10,27,-e.side*.3,-1.4,1.4);c.stroke();for(let j=0;j<7;j++){let a=j*Math.PI*2/7;this.line([[x+Math.cos(a)*(12+age*35),y+Math.sin(a)*(12+age*35)],[x+Math.cos(a)*(24+age*55),y+Math.sin(a)*(24+age*55)]],j%2?'#b39c73':'#78936c',1.8);}c.globalAlpha=1;}
 }
}
window.HeroScene=Scene;
})();
