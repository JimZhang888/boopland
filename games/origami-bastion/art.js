/* Cut-paper figures. All artwork is drawn here, including the card miniatures. */
const Paper = (()=>{
  'use strict';
  let c, nib='#805b42', stroke=1.16;
  const canvas=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const cache=new Map();
  function ink(ctx,fn){
    const prev=c;c=ctx;c.save();fn();c.restore();c=prev;
  }
  function at(x,y,scale,fn,angle=0,mirror=false){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(mirror?-scale:scale,scale);fn();c.restore();
  }
  function paint(f,s=nib,w=stroke){
    c.lineCap=c.lineJoin='round';
    if(f){c.fillStyle=f;c.fill();}
    if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke();}
  }
  function line(a,s=nib,w=stroke,f=null,close=false){
    c.beginPath();
    for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
    if(close)c.closePath();
    paint(f,s,w);
  }
  function shape(d,f,s=nib,w=stroke){
    const p=new Path2D(d);
    c.lineCap=c.lineJoin='round';
    if(f){c.fillStyle=f;c.fill(p);}
    if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p);}
  }
  function oval(x,y,rx,ry,f,s=null,w=stroke,a=0){
    c.beginPath();c.ellipse(x,y,rx,ry,a,0,Math.PI*2);paint(f,s,w);
  }
  function box(x,y,w,h,r,f,s=null,t=1){
    c.beginPath();c.roundRect(x,y,w,h,r);paint(f,s,t);
  }
  function fade(a,b,x=-25,y=-40,X=12,Y=30){
    const g=c.createLinearGradient(x,y,X,Y);
    g.addColorStop(0,a);g.addColorStop(1,b);return g;
  }
  function fold(a,f,b,s=nib,w=stroke){
    line(a,s,w,b?fade(f,b):f,true);
  }
  const glint='#fffbe4',cream='#fff6db',blush='#ed947a',red='#b25440',teal='#3b7474';
  function eye(x,y,r=2){
    oval(x,y,r,r*1.15,'#503e31');
    oval(x+.45*r,y-.4*r,.32*r,.32*r,'#fffcec');
  }
  function hatch(x,y,n,len,s='#87572e73',dx=2){
    for(let i=0;i<n;i++)line([x+dx*i,y-i*.6,x+dx*i+len,y-5-i*.6],s,.66);
  }
  function crane(){
    fold([-18,12,2,-41,10,-18,14,9],'#fff3db','#ebba96');
    fold([2,-41,6,-23,2,0,-12,12],'#ec886c','#c44e40');
    fold([-15,22,-46,-13,-28,-8,11,7],'#88b8aa','#41787f');
    fold([-46,-13,-18,-2,-12,12],'#fff4d3','#e5c597');
    fold([3,20,21,-26,32,-30,42,-22,28,-19,18,19],'#fffcf1','#edcf9f');
    fold([5,21,20,-16,15,10,20,15],'#deb387','#ac6e57');
    fold([28,-20,48,-13,34,-24],'#f4b459','#c1713e');
    fold([21,-26,32,-30,38,-25,29,-25],'#e76150','#ce4d39');
    eye(29,-21.8,1.5);oval(25,-18,2.5,1.4,blush);
    fold([-24,9,-2,-7,21,14,9,28,-13,26],'#fffff6','#f1d8ae');
    fold([-24,9,17,11,9,28,-8,24],'#e08365','#c75d4e');
    fold([-13,26,-38,-38,-6,-21,17,11],'#fff9ed','#eed6b4');
    fold([-13,26,-38,-38,-14,-9,17,11],'#fcb19a','#e36953');
    fold([-13,26,-14,-9,17,11],'#f49575','#bc4336');
    line([-35,-33,-14,-8,13,10],'#fff6d5',1.5);
    line([-11,22,8,13,15,12],'#fff1cc',1.25);
    fold([-13,26,-2,21,9,28,-5,32],'#fdf3cd','#dea96c');
    hatch(-8,18,4,2);
    line([-8,1,-11,17,-11,21],'#ffe1ad80',.8);
    line([-31,-32,-7,-19,6,-2],'#ffffff',1.05);
    hatch(-9,-16,4,3,'#a967443d',1.3);
    hatch(-3,28,4,1.8,'#a2654570',1.9);hatch(-29,-21,3,5,'#fcf5dfb0');
    for(let i=0;i<3;i++)oval(-21+4*i,-11+3*i,1.15,1.15,'#ffe6bf');
  }
  function hedgehog(){
    fold([-34,24,-46,5,-34,3,-43,-19,-24,-14,-25,-35,-10,-28,2,-42,10,-28,23,-32,22,-13,31,-9,21,22],'#e7a567','#9e6142');
    fold([-35,20,-46,5,-18,14,-43,-19,-19,-11,-10,17],'#f9c994','#cb8053');
    fold([-34,-12,-21,-7,-12,4],'#ffda92');
    fold([-25,-35,-2,-23,0,10,-17,-12],'#ffd496','#d38a56');
    fold([-8,-23,2,-42,14,-12,-4,0],'#ffd28f','#bc7247');
    fold([2,-42,4,-20,14,-12],'#fdf0bd','#e6ac61');
    fold([-34,24,-16,0,2,-20,22,-16,32,1,47,9,23,25,-7,30],'#fff7d9','#efbd82');
    fold([-34,24,-12,-2,-16,14,0,27,-12,32],'#ba7448','#8b583e');
    fold([-12,-2,-1,-16,13,-9,1,8,-16,14],'#f6ba64','#e0985f');
    fold([1,8,5,-12,17,-22,16,-4],'#fce1a2','#ed9c69');
    fold([14,-5,18,-13,32,1,47,9,12,13],'#fff7dc','#ffd797');
    fold([25,7,45,9,23,25,4,19],'#fff5d8','#e1a662',null);
    fold([38,6,47,9,42,14],'#56453c');
    eye(25,0,2.6);oval(19,7,4.5,2.7,blush);
    fold([9,22,20,23,12,32,7,32],'#ffe4af');
    fold([-23,25,-12,27,-17,34,-23,33],'#d49055');
    line([-25,19,-13,5,-13,12],'#ffe1a1',1.6);
    line([-18,-25,-6,-19,-7,-9],'#fff4c6',1.8);hatch(-3,22,5,2);
  }
  function butterfly(){
    for(const mirror of [false,true])at(0,0,1,()=>{
      shape('M2,-9 Q3,-24 13,-30',null,nib,1.6);
      oval(13,-30,2,2,'#477386');
      fold([2,-2,32,-37,46,-35,40,-8,22,10,3,14],'#9ed6d6','#458697');
      fold([2,-2,46,-35,32,-10,18,-3,6,10],'#d9f3e6','#6cbccd');
      fold([5,5,37,12,32,30,20,36,3,13],'#93d3ce','#458592');
      fold([5,9,30,16,20,36],'#d8f4da','#89c1bf');
      fold([9,3,30,-20,22,0],'#fff1c2','#f2c285');
      line([6,10,24,18,26,29],'#f3ffe7',1.6);
      for(let j=0;j<3;j++)oval(30+j*3,-5-j*5,1.5,1.5,cream);
    },0,true===mirror);
    fold([-4,-7,0,-15,5,-7,0,26],'#f9d99c','#b16b4b');
    eye(0,-9,1.7);
  }
  function rabbit(){
    fold([-23,1,-41,0,-36,16,-24,14],'#fff5d4','#d3a857');
    fold([-32,6,-15,-12,9,-8,20,15,3,29,-25,24],'#fada81','#e89842');
    fold([-27,14,-15,-12,-6,19,-26,26],'#fff5bd','#eab960');
    fold([-2,-9,-23,-40,-19,-46,-5,-37,12,-16],'#fff7d6','#e2a249');
    fold([-19,-40,-4,-30,4,-14],'#ed9180');
    fold([8,-12,6,-40,14,-46,22,-36,19,-9],'#fff5bd','#e8b456');
    fold([12,-38,15,-43,18,-33,15,-16],'#f29a81');
    fold([0,-13,21,-18,35,-1,33,9,13,17,1,11,-6,-3],'#fffada','#ffe29f');
    fold([0,-13,6,8,14,17,1,11,-6,-3],'#f7c35e','#d69449');
    fold([1,13,22,15,5,23,-3,21],'#a2bfa5','#569886');
    fold([-8,24,8,30,-21,30,-26,26],'#ffedbf');
    fold([10,22,21,15,30,20,23,24],'#fff1c6');
    eye(22,-4,2.7);oval(16,2,4,2.4,blush);line([32,0,34,1],nib,2);
  }
  function fox(){
    fold([-10,28,-34,22,-47,-1,-38,-32,-28,-10,-2,0],'#ffbc75','#d65a36');
    fold([-38,-32,-32,-21,-27,-10,-36,-13,-42,-4,-46,-2],'#fff8dd','#f5dbad');
    fold([-42,1,-24,12,-11,27,-34,22],'#da643e','#bb4d37');
    fold([-23,23,-3,-12,18,-10,26,31,6,28,-7,34],'#ef985d','#bf5234');
    fold([9,4,23,12,14,31,3,24],'#fff6d5','#e9b686');
    fold([-11,-12,-16,-40,6,-26,22,-25,36,-39,35,-13,41,0,15,16,-13,3,-20,-1],'#ffbb6d','#ed7952');
    fold([-16,-40,-10,-19,1,-24],'#79514a');
    fold([36,-39,32,-21,24,-23],'#755049');
    fold([-17,-2,0,-6,15,7,28,-7,41,0,15,16],'#fff8de','#fadaac');
    fold([0,-6,11,-25,15,7],'#fbc37c',null,null);
    fold([11,5,20,5,15,10],'#573e37');
    eye(2,-8);eye(27,-9);
    hatch(-27,16,3,2,'#ffdc9e');
  }
  function frog(){
    fold([-41,24,-30,-8,0,-19,31,-6,43,26,-4,30],'#bdd386','#749962');
    fold([-43,26,-34,8,-12,28],'#779161','#91ab6c');
    fold([43,26,34,8,12,28],'#6d9963','#abc466');
    fold([-25,1,21,0,18,23,0,29,-23,21],'#fff2b4','#d6d380');
    for(const i of [-1,1])at(0,0,1,()=>{
      fold([9,-14,13,-32,25,-37,35,-26,33,-5],'#e2ed9b','#8db164');
      oval(23,-23,8.7,10,'#fff7d4',nib);
      eye(25,-23,4.7);
      fold([9,16,29,29,15,34,10,28,4,32],'#bdd577','#87a756');
    },0,i<0);
    fold([-37,-5,-23,-14,18,-15,37,-7,27,6,0,12,-26,6],'#e3eb9c','#9cbe72');
    shape('M-16,-4 Q2,7 17,-4',null,nib,1.8);
    for(const i of [-1,1])oval(24*i,-4,4,2.6,blush);
  }
  function beetle(k){
    const king='kqx'.includes(k),wing=k==='f',shell=k==='a'||king,split=k==='s';
    const color=king?'#b24d42':shell?'#425c72':split?'#805273':wing?'#ba7142':'#49435d';
    for(let i=0;i<3;i++){
      const x=-22+i*19;
      shape('M'+x+' 10 q-4 14 -13 18 l-5 0',null,'#50404a',4.5);
      shape('M'+(x+9)+' 11 q-1 20 -7 24 l-5 0',null,'#4a3840',4.5);
    }
    if(wing){
      oval(-19,-24,26,10,'#e2f2de','#a4ab8e',1.6,.68);
      oval(3,-26,24,10,'#fffdea','#9e998c',1.6,-.9);
    }
    oval(-6,-1,35,27,fade('#867591','#392f43'),'#453444',2.1);
    if(!wing){
      shape('M-42 2 Q-44 -31 -13 -34 Q18 -37 26 -10 Q0 -1 -6 17 Q-23 17 -42 2Z',fade(king?'#fead71':shell?'#a5b9c4':split?'#db99a9':'#8c8195',color,-7,-34,1,6),'#4f404a',2);
      shape('M-36 -10 Q-26 -30 -7 -28',null,'#fff2d8a0',2.6);
    }
    if(shell){
      shape('M-25 -31 Q-9 -24 -8 13 L0 7 Q-1 -26 -18 -34 Z',fade('#e9d5a4','#a98d66'),nib,1.5);
      shape('M-41 -3 Q-22 10 -5 10 L-8 17 Q-29 14 -43 2Z','#d19c61');
      for(let j=0;j<3;j++)oval(-14+j*2,-21+j*12,1.7,1.7,'#fff3cc',nib,.7);
    }else if(split){
      fold([-31,-12,-23,-22,-16,-10,-24,-2],'#ffe3a7');
      fold([-14,-20,-8,-27,-4,-14,-10,-10],'#ffcf87');
    }else if(!wing){
      oval(-24,-9,6,5,color);
      oval(-9,-22,5,4,color);
    }
    shape('M7 -9 Q4 -27 11 -32 M28 -8 Q34 -25 43 -22',null,'#48394a',3.2);
    for(const [x,y] of [[11,-32],[43,-22]])oval(x,y,3.6,3.6,'#f0aa59','#5a4037',1.5);
    oval(18,5,23,21,fade('#605666','#373040',0,-15,3,20),'#473438',1.8);
    oval(11,6,5.7,7.7,'#ffebba',null,0,-.2);oval(30,5,4.8,7.1,'#ffebba');
    eye(13,8,2.5);eye(32,7,2.3);
    line([3,-3,17,2],'#392938',3);line([24,1,35,-5],'#392938',3);
    shape('M17 19 Q21 14 26 18',null,'#f0c3a0',1.6);
    if(shell){
      shape('M-5 -5 Q-2 -25 17 -25 Q40 -25 42 -6 L21 -1 Z',fade(king?'#f69257':'#96adba',color,5,-28,5,-4),'#514148',1.7);
      shape('M-4 -6 L20 -2 L42 -7 L42 -3 L20 2 L-6 -2 Z','#edb464');
      shape('M13 -8 Q24 -14 19 -33 Q35 -18 25 -7 L20 -4 Z','#ffedba');
    }
    if(king)fold([-25,-26,-34,-46,-20,-39,-14,-51,-6,-38,5,-45,-1,-27],'#ffed89','#de852e');
  }
  function gate(){
    fold([-44,35,-35,29,36,29,46,36,41,41,-43,41],'#f9d69d','#c39065');
    box(-33,-2,65,37,1,fade('#fff1c1','#ffd494'),nib,1.7);
    box(-20,-26,39,21,0,cream,nib,1.7);
    for(const x of [-14,-3,8])box(x,-21,6,10,0,'#9e5942',nib);
    for(const x of [-28,-17,12,21])box(x,10,6,9,1,'#da8351',nib);
    shape('M-8 34 V18 Q0 7 8 18 V34Z','#865039');
    for(const [w,y] of [[30,-26],[44,3]]){
      fold([-w,y-5,-w+12,y-6,0,y-22,w-12,y-6,w,y-5,w-8,y+2,2,y+4,-w+9,y+2],'#a3c2a7','#497b70');
      line([-w+6,y-3,0,y-2,w-6,y-3],'#fbe0a5',2);
      line([-10,y-4,0,y-18,10,y-4],'#375851',1.2);
    }
    oval(0,-48,3,4,'#c96444',nib);
    line([-32,29,-14,29],red,2);line([14,29,32,29],red,2);
  }
  const figures={C:crane,H:hedgehog,B:butterfly,F:fox,G:frog,R:rabbit,gate};
  function noise(w,h,a){
    const s=canvas(w,h),ctx=s.getContext('2d'),bits=ctx.createImageData(w,h);
    let seed=9;
    for(let i=0;i<bits.data.length;i+=4){
      seed=seed*16807%2147483647;
      const z=seed%2?253:56;
      bits.data.set([z,z-6,z-15,a*(seed%97)/97],i);
    }
    ctx.putImageData(bits,0,0);
    return s;
  }
  const grain=noise(192,192,29);
  function texture(ctx,w,h,a=1){
    ctx.save();ctx.globalAlpha*=a;
    ctx.fillStyle=ctx.createPattern(grain,'repeat');ctx.fillRect(0,0,w,h);ctx.restore();
  }
  function sprite(k){
    if(!cache.has(k)){
      const s=canvas(360);
      ink(s.getContext('2d'),()=>{
        at(180,180,3.2,figures[k]||(()=>beetle(k)));
        c.globalCompositeOperation='source-atop';
        texture(c,360,360,.77);
      });
      cache.set(k,s);
    }
    return cache.get(k);
  }
  function figure(k,x,y,size,mirror=false,a=0){
    at(x,y,1,()=>c.drawImage(sprite(k),-size/2,-size/2,size,size),a,mirror);
  }
  function shadow(x,y,w,h){
    at(x,y,1,()=>{
      c.scale(w,h);const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'#69422650');g.addColorStop(1,'#72472f00');
      oval(0,0,1,1,g);
    });
  }
  function pad(x,y,filled=false,focus=false){
    at(x,y,1,()=>{
      const edge=filled?'#a3885b':focus?'#4e9481':'#809987';
      shadow(-2,6,35,20);
      for(const j of [5,2,0]){
        fold([-26,j-1,-4,j-19,22,j-12,26,j+6,2,j+18,-22,j+12],
          j?'#e2c698':filled?'#fff2c9':'#ffffec',j?'#dfc69d':filled?'#f7dea2':focus?'#c3e6ca':'#e1eedc',edge,1.1);
      }
      if(filled){
        line([-22,-1,-3,-17,20,-11],'#fff7d2',1.35);
        line([-20,10,1,16,23,5],'#d3a264',.6);
        hatch(-19,8,5,2,'#ab773e51',1.3);
      }
      if(!filled){
        c.setLineDash([3,3]);
        line([-21,0,-3,-15,18,-9,21,5,1,14,-18,9],edge,.86,null,true);
        c.setLineDash([]);
        line([-7,0,7,0],teal,2.7);line([0,-7,0,7],teal,2.7);
      }
    });
  }
  function dart(x,y,a,size=1){
    at(x,y,size,()=>{
      fold([-9,-4,12,0,-8,5,-2,0],'#fff8c7','#ed9470','#b05c47',.95);
      line([-2,0,8,0],'#b7604e',.8);
    },a);
  }
  return {canvas,ink,at,shape,box,oval,fold,line,fade,figure,sprite,texture,shadow,pad,dart};
})();
