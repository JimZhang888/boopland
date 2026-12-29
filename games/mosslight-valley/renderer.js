(() => {
  'use strict';
  const E=MossEngine, worldW=512,worldH=352;
  const palettes=[{grass:'#8fb575',light:'#a4c580',dark:'#7ea466',leaf:'#548859',top:'#78a365',path:'#dbc58d',water:'#72b6bb'},
    {grass:'#90ad62',light:'#a8be72',dark:'#789b58',leaf:'#477f56',top:'#6d9b55',path:'#d9c18a',water:'#58a9b4'},
    {grass:'#bbab6d',light:'#cebb79',dark:'#a19b62',leaf:'#a97749',top:'#c49650',path:'#d9b77e',water:'#7caeb1'},
    {grass:'#cfddcf',light:'#e4e9da',dark:'#b6cebf',leaf:'#6b9384',top:'#c7d9c7',path:'#b1bfa6',water:'#93bec5'}];
  function rect(g,x,y,w,h,color){g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h);}
  function tree(g,x,y,p,small=false){const z=small?.7:1;g.save();g.translate(Math.round(x),Math.round(y));g.scale(z,z);rect(g,-10,7,23,4,'#254a3930');rect(g,-2,-12,5,22,'#79674b');rect(g,1,-10,2,18,'#9e875b');rect(g,-16,-27,31,16,p.leaf);rect(g,-12,-35,25,15,p.leaf);rect(g,-7,-41,14,9,p.leaf);rect(g,-12,-30,23,13,p.top);rect(g,-7,-37,15,9,p.top);rect(g,-14,-19,12,5,p.top);rect(g,-5,-30,5,4,p.light);rect(g,5,-21,5,3,p.light);rect(g,-17,-23,3,9,p.dark);g.restore();}
  function pine(g,x,y,p){rect(g,x-9,y+3,20,4,'#254a3925');rect(g,x-2,y-18,4,24,'#716346');for(let j=0;j<4;j++){const w=28-j*5;rect(g,x-w/2,y-12-j*8,w,8,p.leaf);rect(g,x-w/2+2,y-12-j*8,w-5,3,p.top);}}
  function flower(g,x,y,color){rect(g,x,y,1,4,'#66864f');rect(g,x-1,y-2,3,3,color);rect(g,x,y-1,1,1,'#f8e4a5');}
  function fence(g,x,y,n){rect(g,x,y+2,n*12,2,'#f0d4a1');rect(g,x,y+8,n*12,2,'#b59b70');for(let j=0;j<=n;j++){rect(g,x+j*12,y,3,13,'#a28a61');rect(g,x+j*12,y,2,11,'#e9d0a0');}}
  function roof(g,x,y,w,h,color){for(let i=0;i<h;i++){const inset=Math.max(0,Math.ceil((h-i)*.66));rect(g,x+inset-3,y+i,w-inset*2+6,1,color);}for(let yy=8;yy<h;yy+=6){const inset=Math.ceil((h-yy)*.66);rect(g,x+inset-2,y+yy,w-inset*2+4,1,'#4c41383b');for(let xx=x+inset+2+(yy%12);xx<x+w-inset;xx+=9)rect(g,xx,y+yy-4,1,4,'#e8b18335');}rect(g,x-4,y+h,w+8,3,'#684e3d');}
  function house(g,x,y,w=64,h=48,roofColor='#b77a63',night=false){rect(g,x-5,y+h-2,w+10,7,'#32554125');rect(g,x,y+14,w,h-14,'#ddc49a');rect(g,x+3,y+17,w-6,h-20,'#ecdbaf');for(let yy=y+23;yy<y+h;yy+=7)rect(g,x+4,yy,w-8,1,'#b2a27a55');rect(g,x+5,y+32,14,13,'#6b795e');rect(g,x+7,y+34,10,9,night?'#f6d281':'#a5c5b0');rect(g,x+11,y+34,1,9,'#e7d19d');rect(g,x+7,y+38,10,1,'#e7d19d');rect(g,x+w-20,y+32,14,13,'#6b795e');rect(g,x+w-18,y+34,10,9,night?'#f6d281':'#a5c5b0');rect(g,x+w-14,y+34,1,9,'#e7d19d');rect(g,x+w-18,y+38,10,1,'#e7d19d');rect(g,x+w/2-7,y+h-21,14,21,'#766348');rect(g,x+w/2-5,y+h-19,10,17,'#9c7e57');rect(g,x+w/2+2,y+h-11,2,2,'#e4cd83');rect(g,x+w/2-10,y+h,20,3,'#b4ab8a');rect(g,x+w-17,y-3,7,18,'#837960');rect(g,x+w-18,y-4,9,3,'#c2b18b');roof(g,x,y-9,w,28,roofColor);}
  function stone(g,x,y,size=1){rect(g,x-6*size,y-4*size,13*size,7*size,'#6f8175');rect(g,x-4*size,y-7*size,9*size,5*size,'#adb6a0');rect(g,x-6*size,y-4*size,5*size,3*size,'#c2c5ad');rect(g,x-4*size,y+3*size,12*size,2*size,'#4f6c5530');}
  function icon(g,id,x,y,size=16){if(window.MossScene?.item(g,id,x,y,size))return;g.save();g.translate(Math.round(x),Math.round(y));g.scale(size/16,size/16);const c=E.byCrop[id];if(c){rect(g,5,4,7,8,c.color);rect(g,3,6,11,5,c.color);rect(g,4,5,3,3,'#fff2c959');rect(g,7,1,2,4,'#4b7e4e');rect(g,8,0,5,2,'#78a45b');rect(g,4,2,4,2,'#75a25c');rect(g,6,12,5,2,c.color);}else if(['carp','trout','perch','salmon','icefish','moonfish'].includes(id)){rect(g,3,5,10,6,id==='moonfish'?'#dac1ed':'#80a8b9');rect(g,5,3,5,2,'#638595');rect(g,0,4,3,2,'#82a8ad');rect(g,0,9,3,2,'#82a8ad');rect(g,11,6,1,1,'#233e39');rect(g,5,6,4,1,'#c9d8c9');}else if(id==='wood'){rect(g,2,4,12,8,'#a88053');rect(g,3,3,10,2,'#c79b60');rect(g,4,6,8,1,'#e0b378');rect(g,3,9,7,1,'#705c45');}else if(['stone','copper','iron','crystal','relic'].includes(id)){const color={stone:'#9da99a',copper:'#c99365',iron:'#a0abb9',crystal:'#bba4cf',relic:'#d6c17b'}[id];rect(g,4,2,7,12,color);rect(g,2,6,12,7,color);rect(g,5,3,3,6,'#ffffff59');rect(g,9,7,3,5,'#3a4e5640');}else if(id==='herb'){rect(g,7,2,2,12,'#5b8355');rect(g,3,3,5,4,'#91ac64');rect(g,8,6,5,4,'#6a9559');}else if(id==='mushroom'){rect(g,6,8,4,6,'#e6d6ae');rect(g,2,4,12,5,'#b67763');rect(g,4,2,8,3,'#cb9271');rect(g,4,4,2,2,'#efdcaf');rect(g,9,5,2,2,'#efdcaf');}else if(id==='berry'){rect(g,3,5,5,5,'#a975a7');rect(g,8,7,5,5,'#886791');rect(g,6,2,4,4,'#718e4c');}else if(id==='egg'){rect(g,5,3,6,10,'#e8d6a2');rect(g,3,6,10,6,'#f4e3ba');rect(g,5,4,4,4,'#fff3d3');}else if(['milk','jam','pickles','jar','press'].includes(id)){rect(g,4,3,9,11,id==='milk'?'#e4e9d4':id==='jam'?'#ba7d89':'#9ea86d');rect(g,5,1,7,3,'#b7a573');rect(g,5,7,7,3,'#f5eac4');rect(g,5,4,2,3,'#ffffff65');}else if(id==='chicken'){rect(g,4,5,9,7,'#faf0cb');rect(g,10,3,4,5,'#faf0cb');rect(g,10,1,3,2,'#ca7661');rect(g,13,6,3,2,'#d9aa56');rect(g,11,4,1,1,'#394a36');rect(g,5,12,1,3,'#bb924b');rect(g,10,12,1,3,'#bb924b');}else if(id==='cow'||id==='sheep'){rect(g,2,4,10,8,id==='cow'?'#eee4c6':'#e9ddbd');rect(g,10,5,5,6,'#a48d70');rect(g,3,11,2,4,'#6a7154');rect(g,9,11,2,4,'#6a7154');if(id==='cow'){rect(g,4,5,3,3,'#807863');rect(g,8,8,3,3,'#807863');}else{rect(g,1,3,3,7,'#f5ebce');rect(g,5,2,4,3,'#f5ebce');}}else if(['bread','cheese','soup'].includes(id)){rect(g,2,5,12,8,id==='cheese'?'#d7ba68':'#bf9465');rect(g,4,3,8,3,'#dfbd81');rect(g,4,7,3,2,'#f3dca3');if(id==='soup')rect(g,3,6,10,3,'#957e4e');}else if(['wool','cloth','loom'].includes(id)){rect(g,3,3,10,10,'#c6b9a1');rect(g,4,4,8,2,'#efdebd');rect(g,6,5,2,8,'#efe0be');}else if(id==='sprinkler'){rect(g,7,4,2,10,'#7e9b99');rect(g,2,3,12,3,'#9ab6ac');rect(g,1,1,2,2,'#96d0d1');rect(g,13,1,2,2,'#96d0d1');}else{rect(g,4,5,9,8,'#bea475');rect(g,6,2,5,4,'#8d9e68');rect(g,5,6,2,4,'#e6d3a0');}g.restore();}
  function person(g,x,y,time,palette=0,walking=false){if(window.MossScene?.person(g,x,y,time,palette,walking))return;const shirt=['#66979b','#d19a7d','#94a078','#b28b9f','#798dac'][palette%5];g.save();g.translate(Math.round(x),Math.round(y));rect(g,-4,0,10,3,'#254a3940');const step=walking?Math.sin(time/90)*2:0;rect(g,-3,-5+step,3,6,'#4e675c');rect(g,2,-5-step,3,6,'#4e675c');rect(g,-4,-13,9,9,shirt);rect(g,-6,-12,2,6,'#e0b48c');rect(g,5,-12,2,6,'#e0b48c');rect(g,-3,-21,7,9,'#e7bc92');rect(g,-4,-22,9,4,'#72533c');rect(g,2,-19,2,1,'#404d3b');if(palette===0){rect(g,-5,-23,11,4,'#d8ba70');rect(g,-8,-19,17,3,'#e8cd84');rect(g,-4,-20,9,1,'#9d8453');}else rect(g,-4,-19,2,6,'#806044');g.restore();}
  const points={farm:[['home',119,126,'sleep'],['barn',380,130,'animals'],['workshop',123,244,'craft'],['water',397,242,'fish'],['wellPlace',170,163,'waterAll']],village:[['hall',258,117,'restore'],['market',127,172,'shop'],['board',376,173,'orders'],['lina',161,236,'npc'],['rowan',346,239,'npc'],['mira',202,285,'npc'],['orin',310,285,'npc']],forest:Array.from({length:12},(_,i)=>['forage'+i,104+(i%4)*90,110+Math.floor(i/4)*70,'forage']).concat([['water',404,289,'fish']]),mine:[['cave',254,136,'mine'],['lift',347,218,'mine'],['water',124,279,'fish']]};
  class Renderer {
    constructor(canvas,getState,onHotspot){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.buffer=document.createElement('canvas');this.buffer.width=1536;this.buffer.height=1056;this.g=this.buffer.getContext('2d');this.g.scale(3,3);this.getState=getState;this.onHotspot=onHotspot;this.time=0;this.selected=-1;this.particles=[];this.camera={x:0,y:0,zoom:2};this.lastKey='';this.bg=document.createElement('canvas');this.bg.width=1536;this.bg.height=1056;this.bgCtx=this.bg.getContext('2d');this.bgCtx.scale(3,3);new ResizeObserver(()=>this.resize()).observe(canvas);this.resize();}
    resize(){this.w=Math.max(1,this.canvas.clientWidth);this.h=Math.max(1,this.canvas.clientHeight);const dpr=Math.min(2,devicePixelRatio||1);this.canvas.width=Math.round(this.w*dpr);this.canvas.height=Math.round(this.h*dpr);this.dpr=dpr;this.ctx.imageSmoothingEnabled=false;this.render(this.time);}
    project(x,y){return {x:(x-this.camera.x)*this.camera.zoom,y:(y-this.camera.y)*this.camera.zoom};}
    unproject(x,y){return {x:x/this.camera.zoom+this.camera.x,y:y/this.camera.zoom+this.camera.y};}
    plotPoint(i){return window.MossScene?.plot(this.getState(),i)||{x:216+(i%6)*16,y:124+Math.floor(i/6)*16,w:16,h:16};}
    prepare(s){if(window.MossScene?.background(this,s)){this.lastKey=[s.zone,E.season(s),s.buildings.join(','),s.pack,s.time>=1080,MossScene.epoch].join('|');return;}const p=palettes[E.season(s)],g=this.bgCtx;rect(g,0,0,512,352,p.grass);for(let i=0;i<2300;i++){const x=E.hash(i*7)%512,y=E.hash(i*13+9)%352;rect(g,x,y,1+(i%3),1,i%3?p.light:p.dark);}const path=(x,y,w,h)=>{rect(g,x,y,w,h,p.path);for(let i=0;i<w*h/45;i++){const xx=x+E.hash(i*11)%w,yy=y+E.hash(i*23)%h;rect(g,xx,yy,2,1,'#b29e7055');}};
      // The stream is tiled in discrete tones, never anti-aliased.
      for(let y=0;y<352;y+=8){const x=435+Math.round(Math.sin(y/60)*12);rect(g,x,y,512-x,8,p.water);rect(g,x-3,y,4,8,'#cfcb92');rect(g,x-6,y,3,8,p.dark);for(let xx=x+9;xx<512;xx+=23)rect(g,xx,y+3,8,1,'#d5e7cb55');}
      path(242,0,25,352);path(76,265,365,22);path(110,109,270,16);
      for(let i=0;i<40;i++){const x=E.hash(i*93)%512,y=E.hash(i*51)%352;if(x<69||x>472||y<37)tree(g,x,y,p,i%3===0);}
      for(let i=0;i<130;i++){const x=E.hash(i*79)%425,y=E.hash(i*99)%352;if(x>70&&y>40&&!(x>200&&x<320&&y<260))flower(g,x,y,['#e5d690','#e8b2a8','#eee5ba'][i%3]);}
      if(s.zone==='farm'){
        path(116,110,15,173);path(360,111,17,165);path(166,156,60,13);path(308,220,128,15);
        house(g,84,67,72,50,'#b97b63',s.time>=1080);fence(g,76,136,6);fence(g,83,34,7);tree(g,182,89,p);tree(g,56,161,p);tree(g,71,214,p);tree(g,170,306,p);tree(g,331,304,p);tree(g,407,82,p);
        house(g,346,69,68,46,'#9b7963',s.time>=1080);fence(g,340,140,7);fence(g,340,185,7);rect(g,343,146,72,35,'#b7ba7c');
        house(g,86,195,59,38,'#7e9580');rect(g,96,234,11,8,'#8b8058');rect(g,134,233,9,9,'#ad986a');
        rect(g,210,117,108,138,'#91a667');fence(g,205,110,10);fence(g,205,258,10);
        for(let i=0;i<48;i++){const q=this.plotPoint(i);rect(g,q.x,q.y,15,15,E.plotOpen(s,i)?'#b49a66':'#91a36e');if(!E.plotOpen(s,i)){if(i%3===0)stone(g,q.x+7,q.y+9,.6);else{rect(g,q.x+5,q.y+5,1,6,'#6c925a');rect(g,q.x+8,q.y+4,1,7,'#6c925a');}}}
        if(s.buildings.includes('greenhouse')){rect(g,209,217,110,2,'#d8e0bf');rect(g,209,218,2,35,'#d8e0bf');rect(g,317,218,2,35,'#d8e0bf');for(let x=211;x<317;x+=18)rect(g,x,218,1,35,'#d8e0bf77');}
        rect(g,159,146,22,14,'#8e9b82');rect(g,162,143,16,5,'#c8c7a3');rect(g,164,146,12,6,s.buildings.includes('well')?'#609ea0':'#677b64');rect(g,157,135,3,19,'#877451');rect(g,179,135,3,19,'#877451');roof(g,154,125,30,12,'#a78963');
        rect(g,405,226,39,20,'#a78b61');for(let x=405;x<443;x+=7)rect(g,x,227,1,18,'#d0b98b');
      }else if(s.zone==='village'){
        path(100,165,303,28);path(145,229,225,15);path(235,100,43,186);house(g,208,49,96,59,'#7c9483',s.time>=1080);house(g,89,111,70,47,'#b88666',s.time>=1080);house(g,337,108,72,48,'#ad7d67',s.time>=1080);
        rect(g,87,151,73,11,'#78956d');for(let x=88;x<159;x+=13)rect(g,x,151,7,11,'#e4d6aa');rect(g,90,162,2,11,'#867452');rect(g,156,162,2,11,'#867452');
        rect(g,366,150,22,15,'#b79b6c');rect(g,368,152,18,10,'#e8d8ac');rect(g,367,165,2,10,'#7f7054');rect(g,385,165,2,10,'#7f7054');
        for(let i=0;i<4;i++)stone(g,252+Math.cos(i*Math.PI/2)*18,194+Math.sin(i*Math.PI/2)*12,.8);rect(g,239,181,30,23,'#9da58a');rect(g,242,184,24,16,p.water);rect(g,251,174,6,22,'#c4c5a0');rect(g,246,174,16,4,'#cbd0af');
        tree(g,175,156,p);tree(g,331,154,p);tree(g,103,260,p);tree(g,392,264,p);fence(g,91,294,8);fence(g,314,295,8);
        if(s.buildings.includes('lighthouse')){rect(g,375,29,19,40,'#e5d8ad');roof(g,371,20,27,13,'#a78368');rect(g,378,31,13,10,s.won?'#ffdd85':'#85aea2');}
      }else if(s.zone==='forest'){
        path(85,95,322,19);path(120,166,280,22);path(88,236,315,24);for(let i=0;i<35;i++){const x=75+E.hash(i*17)%345,y=53+E.hash(i*31)%250;if(!points.forest.some(p=>Math.hypot(p[1]-x,p[2]-y)<30))i%3?tree(g,x,y,p):pine(g,x,y,p);}rect(g,400,277,44,19,'#aa9569');for(let x=403;x<443;x+=7)rect(g,x,278,1,17,'#d1ba8e');
      }else{
        rect(g,85,31,335,94,'#94a18a');rect(g,106,18,292,78,'#9caa92');rect(g,143,9,217,65,'#adb79a');for(let i=0;i<35;i++)stone(g,100+E.hash(i*31)%300,32+E.hash(i*13)%90,1.1);rect(g,223,66,60,54,'#5b695c');rect(g,231,61,44,58,'#40594f');rect(g,239,61,28,59,'#223e37');rect(g,222,67,7,58,'#a08c66');rect(g,280,67,7,58,'#a08c66');rect(g,221,64,66,7,'#b5a17b');for(let y=123;y<270;y+=13){rect(g,245,y,20,3,'#a88a5d');rect(g,243,y,2,13,'#728077');rect(g,265,y,2,13,'#728077');}
        rect(g,330,183,32,32,'#877d62');rect(g,333,185,26,25,'#c1b18b');rect(g,337,184,3,27,'#7d826b');rect(g,352,184,3,27,'#7d826b');tree(g,96,185,p);pine(g,387,178,p);pine(g,162,124,p);stone(g,195,235,1.7);stone(g,340,280,1.7);
      }
      this.lastKey=[s.zone,E.season(s),s.buildings.join(','),s.pack,s.time>=1080,window.MossScene?.epoch||0].join('|');
    }
    render(time){const s=this.getState();if(!s)return;this.time=time;const key=[s.zone,E.season(s),s.buildings.join(','),s.pack,s.time>=1080,window.MossScene?.epoch||0].join('|');if(key!==this.lastKey)this.prepare(s);const g=this.g;g.clearRect(0,0,512,352);g.drawImage(this.bg,0,0,512,352);const p=palettes[E.season(s)];
      if(s.zone==='farm'){
        for(let i=0;i<48;i++){
          const plot=s.plots[i],q=this.plotPoint(i),w=q.w-1,h=q.h-1;
          if(plot.tilled){rect(g,q.x+.5,q.y+.5,w,h,E.isWatered(s,i)?'#5f492ac9':'#916035b8');for(let y=3;y<h;y+=3){rect(g,q.x+1.5,q.y+y,w-3,.5,E.isWatered(s,i)?'#362e2370':'#58392170');rect(g,q.x+2,q.y+y+.7,w-4,.4,'#d9a06440');}}
          if(plot.crop){const c=E.byCrop[plot.crop],ratio=Math.min(1,plot.growth/c.days),size=Math.min(q.w+1,q.h+1);
            if(ratio<.45){const x=q.x+q.w/2,y=q.y+q.h/2;rect(g,x,y,1,5,'#49613b');g.fillStyle='#9abf5d';g.beginPath();g.ellipse(x-1.4,y-.3,2.7,1.3,-.5,0,Math.PI*2);g.ellipse(x+2,y-2.5,2.8,1.4,-.7,0,Math.PI*2);g.fill();}
            else{icon(g,plot.crop,q.x+(q.w-size)/2,q.y-1,size);if(ratio<1){rect(g,q.x+1,q.y+h-1,w-2,1,'#3c532c');rect(g,q.x+1,q.y+h-1,(w-2)*ratio,1,'#cce49a');}else if(Math.sin(time/370+i)>0.4){rect(g,q.x+w-2,q.y-1,.7,3,'#fff3bc');rect(g,q.x+w-3.2,q.y+.2,3,.7,'#fff3bc');}}
          }if(plot.fertilized)rect(g,q.x+1,q.y+1,1.4,1.4,'#f1cc78');
        }
        s.animals.forEach((a,i)=>{const p=window.MossScene?.animals(s,i)||{x:350+i%3*20,y:144+Math.floor(i/3)*17};icon(g,a.id,p.x,p.y,19);});
        if(s.jobs.length){rect(g,148,214,3,3,'#f0d99b');rect(g,147,210,5,2,'#e4d9ab');}
      }else if(s.zone==='forest'){(window.MossScene?.points(s)||points.forest).slice(0,12).forEach((pt,i)=>{if(!s.forage.used.includes(i)){const id=['wood','berry','stone','herb','wood','mushroom','berry','stone','wood','herb','mushroom','wood'][i];icon(g,id,pt[1]-8,pt[2]-13,18);}});}
      if(s.zone==='village')(window.MossScene?.points(s)||points.village).filter(x=>x[3]==='npc').forEach((pt,i)=>person(g,pt[1],pt[2]-9,time,i+1));
      person(g,s.player.x,s.player.y,time,0,this.walking);
      // Small water ripples, chimney smoke, birds and fireflies are drawn in the same pixel grid.
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const t=reduced?0:time;
      for(let i=0;i<12;i++){const x=450+(i%3)*20+Math.sin(t/1800+i)*3,y=40+i*25;rect(g,x,y,7,1,'#e4eed385');}
      if(s.zone==='farm'){for(let i=0;i<3;i++){const z=(t/1400+i*8)%25;rect(g,139+Math.sin(z/4)*2,60-z,4+i,3,'#eef0d05a');}}
      if(s.time>1080){rect(g,0,0,512,352,'#17374b55');for(let i=0;i<20;i++){const x=E.hash(i*19)%430,y=80+E.hash(i*27)%260;if(Math.sin(t/1000+i)>0)rect(g,x,y,1,2,'#f0e6a8');}}
      if(E.weather(s)==='rain')for(let i=0;i<65;i++){const x=(E.hash(i*41)+t/75)%512,y=(E.hash(i*31)+t/16)%352;rect(g,x,y,1,4,'#e5f0db55');}
      if(E.weather(s)==='snow')for(let i=0;i<50;i++){const x=(E.hash(i*41)+Math.sin(t/1200+i)*4)%512,y=(E.hash(i*31)+t/80)%352;rect(g,x,y,2,2,'#fcf5dcbb');}
      this.particles=this.particles.filter(pt=>time-pt.at<700);for(const pt of this.particles){const age=(time-pt.at)/700;for(let i=0;i<7;i++)rect(g,pt.x+Math.cos(i*2.4)*age*16,pt.y-age*18+Math.sin(i*2.4)*age*12,2,2,pt.color);}
      // Full scene on desktop; a following camera keeps individual tiles readable on phones.
      const short=this.h<300;const zoom=short?Math.min(1.6,Math.max(1,this.w/512)):this.w<520?2:Math.min(3,Math.max(1.6,Math.max(this.w/512,this.h/352))); 
      const {x:oldX,y:oldY,zoom:oldZoom}=this.camera;
      this.camera.zoom=zoom;const vw=this.w/zoom,vh=this.h/zoom;
      this.camera.x=vw>=512?(512-vw)/2:Math.max(0,Math.min(512-vw,s.player.x-vw/2));
      // Frame the first row and the farmer together after waking up, even
      // on a short phone. Follow freely again as the farmer walks away.
      let top=s.player.y-vh*.62;
      if(s.zone==='farm'&&vh<300){
        const first=this.plotPoint(0).y-(short?8:62)/zoom;
        const bottom=s.player.y-vh+(short?40:42)/zoom;
        top=Math.min(top,Math.max(first,bottom));
      }
      this.camera.y=vh>=352?(352-vh)/2:Math.max(0,Math.min(352-vh,top));
      const c=this.ctx;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.fillStyle=p.grass;c.fillRect(0,0,this.w,this.h);c.imageSmoothingEnabled=false;c.drawImage(this.buffer,-this.camera.x*zoom,-this.camera.y*zoom,512*zoom,352*zoom);
      if(oldX!==this.camera.x||oldY!==this.camera.y||oldZoom!==zoom||this.viewW!==this.w||this.viewH!==this.h){
        this.viewW=this.w;this.viewH=this.h;this.onHotspot?.();
      }
    }
    burst(x,y,color='#f4db97'){this.particles.push({x,y,color,at:this.time});}
    static item(canvas,id){canvas.width=96;canvas.height=96;const g=canvas.getContext('2d');g.imageSmoothingEnabled=true;icon(g,id,0,0,96);}
  }
  window.MossArt={Renderer,points,icon,person,palettes};
})();
