/* All marks are in paper coordinates. The cover also uses these drawings. */
const RibbonArt=(()=>{
  'use strict';
  const {P,E,C,G,R,T,ink,at,many,wash,svg,tick,shine}=Ink;
  const lead='#50493d',blue='#397781',tan='#855836',snow='#fffdf1';
  const defs=()=>`<defs>${Ink.defs()}${wash('pool','#c8edef','#8cd5d7','#6eb6c4')}${wash('coat','#bbd6b4','#83b199','#548776')}${wash('box','#eeb573','#c98249','#955530')}</defs>`;
  // Courier rabbit. The feet and scarf have their own pivots for the hop.
  function rabbit(jump=false){
    return G('',E(-3,29,31,5,'#80643528')+
      G('rotate(-9 -7 0)',P('M-7-17Q-16-43-27-50C-37-56-44-48-39-38Q-34-27-15-12','url(#milk)',lead,2.1)+
      P('M-15-24Q-20-40-30-45Q-39-46-33-38Q-26-30-15-24','#f3b49a','none'))+
      P('M-3-15C-1-33-2-58-12-59C-24-60-24-39-13-18','url(#milk)',lead,2.1)+
      P('M-9-23C-8-34-8-52-13-53C-19-54-19-39-9-23','#eba58c','none')+
      P('M-32 21c-9 2-11-7-6-10-2-8 9-10 13-6 9-1 12 16-7 16','url(#milk)',lead,1.9)+
      G('',P('M-16 11Q-25 17-20 24Q-19 28-8 29L6 29C8 26 5 22 0 21L-3 13','url(#milk)',lead,2.1)+P('M0 25l1 3m-5-2 1 2','none','#ac885b',1.2),jump?'id="legL"':'')+
      G('',P('M-4 10Q-11 22 0 25L17 25C23 21 15 17 10 17L10 11','url(#milk)',lead,2)+P('M15 22l1 2m-5-2 1 2','none','#ac885b',1.2),jump?'id="legR"':'')+
      P('M-9-5Q-26-3-29 16C-19 23-1 23 13 14Q16 3 7-6Z','url(#coat)',lead,2.2)+
      P('M-25 13Q-3 22 12 10M-1 5Q-1 10 3 18','none','#446857',1.25)+P('M-21 1l13 18-6 1-11-17','#c07e49',lead,1.4)+
      G(at(-21,10,1,14),R(-10,-6,19,16,3,'url(#box)',lead,1.6)+P('M-10-4Q-3 5 9-1V-5L-9-6Z','#eeae69',lead,1.25)+C(1,1,1.7,'#ffe49d',lead,1))+
      G('',P('M-12-7Q-23-11-30-6T-48-7L-43-1L-47 3Q-35 6-26 0T-9-2Z','url(#red)',lead,1.9)+P('M-41-2L-38 2M-38-2L-35 2','none','#ffcd9b',1.6),jump?'id="tailScarf"':'class="rabbit-scarf"')+
      P('M-17-5Q-19 5 4 3L12-3 10-9Z','url(#red)',lead,1.7)+
      P('M-16-21C-27-12-19-3-8-2Q3 2 17-4C24-7 26-13 22-18Q20-27 11-29Q0-32-8-28','url(#milk)',lead,2.1)+
      P('M-13-24l4 1m-9 10 3-1m-2 4 3-.5','none','#bb9568',1.1)+E(4,-11,6,3.7,'#f39f88a1')+
      E(12,-18,2.6,3.7,'#43372c')+C(12.8,-19.6,.9,'white')+P('M9-24q2-2 4-1M19-10q2 2 3-2','none',lead,1.35)+
      P('M20-15q2-2 5 0l-2 3Z','#a55c4a',lead,1.2)+P('M-4-26q4 1 6 4','none','#e1ba87',1.2)+
      P('M-7 6Q-6 0 0 0L10 4 8 11Q-6 16-7 6','url(#coat)',lead,1.7)+P('M8 4c8-7 14 0 9 5l-8 2Z','url(#milk)',lead,1.6)+P('M4 3l2 8','none','#e1ebce',2.2));
  }
  function ship(){
    return E(0,24,37,5,'#427a8330')+P('M-39 24q12-3 20 1m33 2q8-4 24-2M-27 31q17 3 27 0','none',blue,1.8)+
    P('M-2 11Q-1-11 0-37','none',tan,3)+P('M0-37L19-31-1-26Z','url(#red)',lead,1.7)+
    P('M-5-28Q-21-16-28 5L-5 4Z','#ffefc1',lead,1.8)+P('M-8-20Q-17-9-19 0','none','#fff',2.3)+
    P('M3-24L4 4 26 5Q22-11 3-24Z',snow,lead,1.85)+P('M6-15Q13-7 14 1L19 2Q16-7 6-15','#f49772','none')+
    P('M-34 7Q-8 11 31 7L21 21Q1 25-22 22Z','url(#red)',lead,2.1)+P('M-28 12Q-4 16 26 12','none','#ffe1a6',3)+
    P('M-19 18l3 3M-15 18l3 3','none','#984731',1.2)+C(9,15,4,'#8bc4c3',lead,1.4)+C(10,14,1.5,snow);
  }
  function carrot(){
    return E(0,25,32,5,'#97743a2c')+G('rotate(30)',
      P('M2-16Q-20-26-10-33Q-5-36 0-26Q-6-41 4-41Q11-39 6-27Q17-38 19-29Q20-22 4-16Z','#79a257','#52663d',2)+
      P('M3-22l1-11m-1 12-9-8m11 8 8-7','none','#466742',1.2)+
      P('M-12-10C-13-22 15-24 15-9Q13 9-2 29Q-7 33-10 12Z','#ee9142','#925336',2.1)+
      P('M-9-5l8 1m7 5 6 1M-8 9l5 1M0 17l4 1','none','#a65231',1.7)+P('M-7-11q2-5 8-5M-6 0l1 5','none','#ffe49e',2.6));
  }
  function house(blocked=false,i=0){
    const roof=['#cf7353','#648e80','#d29c55'][i%3],wall=['#fff1ce','#fae6be','#ffe2bb'][i%3];
    return (blocked?C(0,0,43,'#ff957942','#b5503b',2.3,'stroke-dasharray="5 6"'):'')+
    E(1,24,32,6,'#71532f28')+P('M-22-6L-21 22Q1 25 24 22L23-7-2-24Z',wall,lead,2.2)+
    P('M5-11L23-9 24 21 6 23Z','#e0ba84','none')+P('M-21-4L-2-16 8-4 23-4V-8L0-24Z','#d8a77d','none')+
    P('M8-16V-33H17L16-12Z','#deb181',lead,1.8)+R(6,-34,13,4,1,'#b96847',lead,1.6)+
    P('M-29-6Q-20-18-8-28L10-27Q21-19 30-6L7-5-7-18-25-3Z',roof,lead,2.2)+
    P('M-7-28L12-5M1-26l18 20M-1-19l16 1M5-12l17-1','none','#80553a',1.4)+P('M-23-9l15-15','none','#ffdfa5',2.7)+
    P('M-16 22L-16 10C-17 1-4 0-4 10L-3 23Z','#b67649',lead,1.65)+C(-7,14,1.3,snow)+
    R(7,2,11,12,1.2,'#ffe799',lead,1.4)+P('M12 2v12m-5-6h11M4 16l16-1','none','#886442',1.5)+C(-7,-7,4,'#a2d0c7',lead,1.6)+
    P('M-25 24h15m26 2 12-1M-20 18l3-3m-3 6 3-3','none','#927952',1.2)+
    (blocked?G(at(23,-24),C(0,0,13,'#b84b35',snow,2)+P('M-5-5 5 5M5-5-5 5','none',snow,3.8)):'');
  }
  function buoy(hit){
    return E(0,16,24,5,'#48708030')+P('M-26 17q6 4 13 1t13 0t13 0t13 0','none',blue,2.1)+
    P('M-5 7L-2-22 1-21 5 6Z','#ffc88a',lead,1.7)+P('M-2-24Q8-27 18-17L-2-12Z','#408eb4','#325a71',1.8)+
    C(4,-19,2,'#f1fdff')+E(0,8,18,9,'#71b9d7','#30596c',2.1)+P('M-14 4Q-3 10 14 5','none',snow,4)+P('M-9 11l5 2','none','#a7edf1',2)+
    (hit?tick(17,-13,.9):'');
  }
  function bell(hit){
    return (hit?C(0,0,46,'url(#glint)'):'')+E(0,20,20,4,'#8b683423')+C(-1,-18,6,'none',tan,3)+C(1,15,6,'#cf7f39',tan,2)+
    P('M-19 12Q-13 6-13-3C-12-21 11-21 13-4Q13 6 19 11L18 15Q2 18-18 15Z','url(#gold)',tan,2.4)+P('M-16 10Q0 13 16 10','none',tan,1.6)+
    P('M-7-3q0-6 5-6','none','#fff5cf',3.5)+P('M-21-12l-5-2m7-4-3-4m41 7 5-4m-3 10 6-1','none','#bc792f',2.3)+(hit?tick(17,-16,.9):'');
  }
  const pos=([x,y])=>[64+x*78.666667,64+y*78.666667];
  const line=points=>'M'+points.map(p=>p.join(' ')).join('L');
  const stroke=(d,c,w,a='')=>P(d,'none',c,w,a);
  // A nick has the same position and handedness on the bank and the lifted strip.
  // Rotate the actual strip, never redraw a reversed list with a different seam.
  function fibers(points,water){
    let marks='';
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],dx=points[i][0]-x,dy=points[i][1]-y,len=Math.hypot(dx,dy);
      const n=Math.max(1,Math.floor(len/43));
      marks+=G(at(x,y,1,Math.atan2(dy,dx)*180/Math.PI),many(n,j=>{
        const dir=(i*3+j)%2?1:-1,offset=20+(len-40)*(j+.5)/n;
        const fill=water?'#fff8df':'#ffedbb',edge=water?'#70856f':'#9a7043';
        const size=1+(i+j)%3*.19;
        return G(`translate(${offset} ${21*dir}) scale(${size} ${dir})`,
          P('M-11-2L-6 2-2 1 0 5 4 2 11 1 12-2Z',fill,'none')+
          P('M-11 0L-6 2-2 1 0 5 4 2 11 1M-5 0l-3-3m10 3 3-3','none',edge,1.5)+
          P('M-8-2l-2-1M0 1l-1-4','none','#fffcdb',1.6));
      }));
    }
    return marks;
  }
  function channel(points){
    const d=line(points);
    let waves='';
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],dx=points[i][0]-x,dy=points[i][1]-y,len=Math.hypot(dx,dy);
      waves+=G(at(x,y,1,Math.atan2(dy,dx)*180/Math.PI),many(Math.floor(len/28),j=>{
        const offset=[-10,9,-4,12][(j+i)%4];
        return G(at(13+j*27,offset),P('M-6 0q4-2 8 0t8 0','none',j%3?'#f2ffff':'#469ca9',j%3?2.5:1.5,'opacity=".77"')+(j%2?'':E(7,5,2.5,1.3,'#fcffff')));
      }));
    }
    return stroke(d,'#71815242',59)+stroke(d,'#416c65',49)+stroke(d,'#fff9e7',45)+stroke(d,'#76bdca',38)+stroke(d,'#a5dfe0',31)+stroke(d,'#8bcfd5',23)+waves+fibers(points,true);
  }
  function bridge(points){
    const d=line(points);
    let planks='';
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],dx=points[i][0]-x,dy=points[i][1]-y,len=Math.hypot(dx,dy),n=Math.round(len/25);
      planks+=G(at(x,y,1,Math.atan2(dy,dx)*180/Math.PI),many(n,j=>G(at(len*(j+.5)/n,0),
        P('M0-16Q-1-7 1 0L0 16','none','#ae7c42',1.5)+P('M2-14L3 13','none','#fff0be',1.8)+
        P(j%2?'M6-5l9 .5M8-2l5 .4':'M9 7l10-1M5 10l8-1','none','#bb834489',1.2)+C(-4,12,1.35,'#a6743d')+C(-4,-12,1.35,'#a6743d'))));
    }
    return G('translate(0 5)',stroke(d,'#61451f2a',48))+stroke(d,'#865530',44)+stroke(d,'#d89e56',40)+stroke(d,'#ffe4a7',34)+stroke(d,'#f5ce88',28)+planks+
      stroke(d,'#fff6d4',2,'stroke-dasharray="9 28 3 17" opacity=".7"')+fibers(points,false);
  }
  function handle(selected,mark){
    return (mark?C(0,0,37,'#f9d8915c','#bd7129',2.8,'stroke-dasharray="5 7"'):'')+
     E(0,4,24,23,'#51482e38')+C(0,0,23,snow,selected?'#236374':blue,3)+C(0,0,18,'#e5f6f3',blue,1)+
     P('M-6-5l-6 5 6 5M6-5l6 5-6 5M0-6v12','none','#256774',3);
  }
  return {defs,rabbit,ship,carrot,house,buoy,bell,handle,channel,bridge,pos,line};
})();
