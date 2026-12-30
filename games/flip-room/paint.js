// Small gouache-and-pencil illustrations. Each surface is painted once,
// then used as a texture on a projected face of the miniature.
(() => {
  'use strict';
  const ink='#794932', fur='#e68738', cream='#fff6db';
  const cache=new Map();
  let c;
  function sheet(name,w,h,painter,scale=1.4) {
    if(!cache.has(name)){
      const prev=c, el=document.createElement('canvas');
      el.width=Math.ceil(w*scale); el.height=Math.ceil(h*scale);
      c=el.getContext('2d');
      c.scale(el.width/w,el.height/h);
      c.lineJoin=c.lineCap='round';
      painter(w,h);
      cache.set(name,el);
      c=prev;
    }
    return cache.get(name);
  }
  function grad(x,y,u,v,...colors) {
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function light(x,y,r,...colors) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function draw(p,f,s,w) {
    if(f){c.fillStyle=f;c.fill(p)}
    if(s){c.strokeStyle=s;c.lineWidth=w||2;c.stroke(p)}
  }
  const path=(d,...a)=>draw(new Path2D(d),...a);
  const line=(d,s,w)=>path(d,null,s,w);
  function rect(x,y,w,h,r,...args) {
    const p=new Path2D();p.roundRect(x,y,w,h,r);draw(p,...args);
  }
  function oval(x,y,w,h,...args) {
    const p=new Path2D();p.ellipse(x,y,w,h,0,0,Math.PI*2);draw(p,...args);
  }
  function at(x,y,scale,fn,angle=0) {
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);fn();c.restore();
  }
  function paw(x,y,s,color=cream) {
    at(x,y,s,()=>{
      path('M-17 6Q-6-12 0-10Q8-11 18 7C25 19 18 25 5 21Q0 19-6 21C-22 25-25 16-17 6',color);
      [[-24,-7],[-9,-20],[9,-20],[24,-7]].forEach(([x,y])=>oval(x,y,6.3,8.4,color));
    });
  }
  function grain(w,h,seed=9) {
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<w*h*.29;i++){
      const x=rand()*w, y=rand()*h;
      c.fillStyle=i%2?'rgba(103,57,25,.076)':'rgba(255,255,246,.18)';
      c.fillRect(x,y,.45+rand()*1.6,.4+rand()*.7);
    }
  }
  function cat(blink=false,hold=false,joy=false,wet=false) {
    return sheet('cat'+[blink,hold,joy,wet],260,250,()=>{
      // Curled tail, three separate rings and a milky tip
      const tail='M80 192C18 196 9 137 37 117Q50 107 54 123C55 138 33 145 55 160Q64 166 82 164Z';
      path(tail,grad(34,110,44,190,'#ffc365','#f7a03f','#db7429'),ink,3);
      c.save();c.clip(new Path2D(tail));
      line('M18 151Q30 140 52 151M32 179Q33 161 55 155M57 196Q50 175 69 160','#c66125',10);
      path('M11 124Q37 123 54 146L70 100L10 93Z',cream);
      line('M22 144Q20 124 42 113','#fff9da',4);
      c.restore();
      const body='M93 121C59 139 48 184 64 212Q79 230 124 224C197 236 215 199 180 130Z';
      path(body,light(117,148,87,'#ffda83','#f7a941',fur),ink,3);
      path('M108 218C97 199 106 153 134 145C172 135 186 196 160 217Q132 227 108 218',cream);
      path('M67 164Q78 176 94 167L73 157M61 181Q76 190 86 180L63 173','#bd5d23');
      oval(84,214,24,12,cream,ink,2.5);
      oval(175,213,23,12,cream,ink,2.5);
      // Folded scarf, collar and bell
      path('M96 137Q56 122 57 133Q55 151 77 150Q57 161 58 177Q78 176 102 149Z','#277969','#455635',2.5);
      line('M67 137L88 146L65 167','#94c38b',3);
      path('M88 130L185 130L185 153Q132 177 89 149Z','#258376','#504c30',2.6);
      line('M99 150Q135 163 177 150','#aad4a1',3);
      oval(146,162,11,11,'#ffc548',ink,2.1);
      oval(149,166,2.7,2.4,ink);
      oval(141,158,3.5,2.5,'#fff5cc');
      for(const [x,y] of (hold?[[104,190],[184,186]]:joy?[[81,153],[209,143]]:[[108,211],[164,211]])){
        oval(x,y,18,joy?22:19,grad(x-8,y-8,x,y+20,'#ffefcc','#fffbef','#f3cc9f'),ink,2.65);
        if(joy)paw(x,y,.44,'#e99080');
        else line(`M${x-5} ${y+9}l-2 7M${x+6} ${y+10}l1 6`, '#ac7453',2);
      }
      if(hold){line('M94 201L89 210M105 203L103 214M179 201L176 210M190 200L192 208',ink,3)}
      at(139,88,1,()=>{
        // Ear tufts are part of the silhouette, with a soft cream blaze
        const head='M-78 -1C-86 -18 -86 -66 -79 -73Q-70 -83 -31 -54Q-9 -61 25 -55C41 -69 62 -81 69 -73Q79 -63 75 -10Q87 5 85 21L90 24L83 28L86 31Q81 60 43 66C-1 76 -61 70 -76 43L-85 39L-82 35L-91 32L-86 27Q-91 15 -78 -1Z';
        path(head,light(-16,-32,112,'#ffdb83','#ffbb56','#eb802e'),ink,3.3);
        c.save();c.clip(new Path2D(head));
        path('M-76 45C-72 22 -36 38 -11 8Q1 -6 7 -29Q14 -9 30 7C50 28 74 17 84 37L84 89L-87 80Z',grad(0,11,0,69,'#fff6db','#fff9ea','#f4d7af'));
        path('M-25 -59Q-21 -38 -8 -36Q-6 -48 -10 -60M0 -60Q1 -37 9 -34Q15 -42 14 -60M24 -59Q21 -41 26 -39Q35 -43 37 -58','#c76226');
        path('M-94 -2Q-74 -1 -56 8Q-61 15 -88 11M-94 18Q-81 17 -62 20Q-69 27 -86 27M78 -6Q73 -5 62 4Q72 7 83 3M88 11L65 14Q73 20 90 21','#ca6425');
        path('M-69 -65Q-46 -48 -35 -48Q-11 -56 -6 -56Q-42 -45 -55 -29Q-72 -16 -77 -12Z','#ffd487');
        c.restore();
        path('M-72 -21Q-79 -44 -73 -62Q-66 -65 -44 -45Q-60 -37 -72 -21M41 -46Q54 -62 64 -63Q70 -52 67 -28Q56 -39 41 -46',grad(0,-68,0,-24,'#cb6853','#ffb29b','#ffd8aa'),'#af5f39',1.9);
        line('M-80 -40Q-80 -60 -76 -68L-72 -69M49 -65L60 -70','#ffe8ac',3.2);
        line('M-70 -27l-3 -9M-65 -30l-3 -7M59 -32l3 -7','#ffe3b4',2);
        for(const x of [-26,47]){
          const y=x<0?10:7;
          oval(x+(x<0?-10:6),y+21,24,13,light(x+(x<0?-10:6),y+21,23,'#f89679cc','#f5a07f00'));
          if(joy || blink)line(`M${x-10} ${y+3} q9 ${joy?-14:6} 19 -1`,'#452f25',4);
          else {
            oval(x,y,8.5,11.6,'#402e27');
            oval(x+1,y+6,5,3.8,'#824932');
            oval(x-2,y-5,3.5,3.5,'#fffdf8');
            oval(x+3,y+3,1.4,1.4,'#fff8e5');
          }
        }
        path('M5 20Q10 17 16 20Q17 24 11 27Q6 25 5 20','#dc7057',ink,1.4);
        if(joy)path('M2 33Q10 50 19 32Q14 29 11 29Z','#f4997b',ink,2.5);
        line(wet?'M3 35Q11 23 21 34':'M11 27C10 35 2 37 -3 30M11 28C14 35 22 35 24 29','#623927',2.8);
        line('M-56 30L-101 25M-55 37L-96 46M62 29L100 21M63 36L99 41',ink,2.2);
        line('M-53 1l3 -4M-46 -3l3 -5M-39 -3l3 -4M34 -10l4 4M41 -10l3 3','#ffebac',2);
        if(wet)path('M-52 -10Q-75 -33 -48 -50Q-35 -25 -52 -10','#9cdce9','#567a8a',2);
      },joy?.08:hold?-.13:-.045);
      c.globalCompositeOperation='source-atop';grain(260,250);
    },1.7);
  }

  function fish() {
    return sheet('fish',180,128,()=>{
      const body='M52 68C40 58 23 46 12 48L26 72L18 100Q39 95 56 80Q107 119 161 63Q122 14 52 68Z';
      path('M89 54Q101 22 127 29L121 47M89 90L109 106L124 90','#ef794d',ink,4);
      path('M14 40Q32 35 53 52Q69 47 85 40Q96 18 130 21L130 35Q162 48 170 63Q154 87 128 96L109 114L84 100L57 91L8 112L16 74L5 44Z',cream,cream,8);
      path('M89 54Q101 22 127 29L121 47M89 90L109 106L124 90','#ffc96b',ink,4);
      path(body,grad(80,24,98,103,'#fe8560','#e96641','#ffc96b'),ink,4.6);
      path('M56 80Q118 89 157 64Q113 105 56 80','#fff4ce');
      line('M124 42Q103 62 125 88',ink,3.5);
      line('M66 66l10 -9M81 70l11 -13M98 70l9 -12','#ffe9a5',5);
      oval(136,57,6,6,ink);oval(138,55,2,2,cream);
      c.globalCompositeOperation='source-atop';grain(180,128);
    });
  }
  function ball() {
    return sheet('ball',180,180,()=>{
      oval(90,90,78,78,light(60,50,115,'#ffd4dd','#e5889a','#b84d65'),'#813b53',4);
      c.save();
      const clip=new Path2D();clip.arc(90,90,76,0,Math.PI*2);c.clip(clip);
      for(let i=-5;i<6;i++){
        at(90,90+i*13,1,()=>{
          line('M-100 -25Q-20 41 88 -25','#aa536b',4);
          line('M-100 -22Q-20 44 88 -22','#ffe4d6aa',3);
        },.75);
      }
      for(let i=0;i<6;i++){
        at(5+9*i,118+10*i,1,()=>{
          line('M0 0Q66 -10 106 -114','#b25065',15);
          line('M0 0Q66 -10 106 -114','#ec96a6',10);
          line('M0 -3Q66 -13 106 -117','#ffd4c8',2);
        });
      }
      grain(180,180);c.restore();
      line('M51 155Q105 175 148 157Q182 148 176 170','#853e51',10);
      line('M51 155Q105 175 148 157Q182 148 176 170','#eb96a6',5);
    });
  }
  function drop(){
    return sheet('water',120,140,()=>{
      path('M60 9Q48 43 30 66C-16 132 133 150 92 71Q72 42 60 9',grad(60,10,60,121,'#a6e8f5','#3798c5','#76cbeb'),'#fffcf0',13);
      line('M60 9Q48 43 30 66C-16 132 133 150 92 71Q72 42 60 9','#3f7497',4);
      line('M39 74Q30 89 40 97','#f5ffff',7);
      line('M55 76L77 98M55 98L77 76','#326688',6);
    });
  }

  function planks(w,h,step,dark=false) {
    for(let y=0;y<h;y+=step){
      const s=step;
      rect(0,y,w,s,1,grad(0,y,0,y+s,...(dark?['#e5a465','#e59c5f','#d1884e']:['#ffdda2','#efc088','#f5c98e'])),'#a56543a1',1.6);
      line(`M0 ${y+3}h${w}`,'#fff0b5ad',3);
      for(let i=0;i<8;i++) {
        const x=(i*137+(y/s)*31)%(w+35)-42, v=y+s*(.13+.75*((i*17)%9)/9);
        line(`M${x} ${v}q36 -4 64 0t76 -2`,i%3?'#a55a2840':'#fff1c877',1.3);
      }
      if(step>52) {
        const x=(y/s*101+w*.66)%w;
        oval(x,y+s*.62,12,3,'#bf714e4d','#b16e3a66',1);
        line(`M${x-45} ${y+s*.61}q18 0 25 -4q23 -10 41 0l24 3`,'#bd6f4b66',1.6);
      }
    }
  }
  function block(kind,face){
    return sheet(kind+face,180,180,()=>{
      const fixed=kind==='fixed', track=kind==='track';
      if(fixed) {
        rect(0,0,180,180,6,grad(36,0,123,180,'#90b7a1','#6a9986','#628875'));
        rect(13,13,154,154,12,'#528371','#416956',3);
        rect(16,17,148,148,10,'#83ac96');
        for(let x of [28,152]) for(let y of [29,151]){
          oval(x,y,8,8,'#e4c381','#516655',2.5);
          line(`M${x-3} ${y+3}l6 -6`,'#876939',2);
        }
        path('M62 78L62 61C62 25 118 25 118 61L118 78',null,'#53765d',17);
        line('M62 78L62 61C62 25 118 25 118 61L118 78','#f5ebc1',10);
        rect(49,72,82,62,9,'#faefc7','#557159',3);
        oval(90,96,9,9,'#57705c');
        line('M90 98v14','#57705c',7);
      } else {
        planks(180,180,60,true);
        if(face===3||face===-3) {
          rect(6,12,168,158,6,'#a66340','#874229',2);
          for (let y of [18,90]) {
            rect(12,y+5,156,66,6,'#804323');
            rect(12,y,156,66,6,grad(0,y,0,y+72,...(track?['#fff3ce','#f6d891','#ecad51']:['#ffd995','#efae68','#e89a58'])),ink,2);
            line(`M19 ${y+5}h142`,'#ffedbd',3);
            line(`M19 ${y+46}q12 -7 34 -3l38 -1m7 -30q27 6 57 2M20 ${y+55}h130`,'#b9704244',2);
            for(const x of [21,159])oval(x,y+32,2,2,'#ba7951');
            oval(91,y+38,16,14,'#7e3b2180');
            oval(90,y+30,13,13,grad(88,y+18,94,y+42,'#e4b76a','#9b6129','#703719'),'#713b21',2.6);
            oval(86,y+25,5,4,'#ffe6a4');
          }
          rect(1,0,178,12,3,'#ffc174',ink,2.5);
          rect(2,161,176,14,3,'#c87c42','#854225',2.4);
        } else if(Math.abs(face)===1) {
          rect(18,21,144,137,9,'#b56d3f','#9b542c',2);
          rect(21,26,138,130,6,grad(35,16,134,146,'#d98946','#ffbe73','#e79b55'));
          line('M30 59h116M30 117h116','#ab613961',2.5);
          paw(90,93,1,'#a8583099');
          line('M7 15h166M8 163h164',ink,2);
        } else {
          line('M6 5H173V174H6Z','#fbd190',4);
        }
      }
      grain(180,180);
    });
  }
  function rug(){
    return sheet('rug',180,180,()=>{
      rect(3,5,174,172,23,'#bf543e',ink,2);
      rect(4,1,172,168,22,grad(45,0,60,180,'#ff9572','#e56b52','#cd543e'),ink,2);
      rect(18,16,144,140,16,'#f17c61');
      c.setLineDash([7,6]);rect(12,10,155,151,16,null,'#ffe6b0',3.4);c.setLineDash([]);
      paw(91,88,1.5,'#fff0ce');
      c.globalCompositeOperation='source-atop';grain(180,180);
    });
  }
  function windowPane() {
    rect(-78,-77,162,157,8,'#61422530');
    rect(-82,-82,161,157,8,'#fcdfaa','#996543',2.5);
    rect(-71,-72,136,136,3,grad(0,-79,0,79,'#8bc2cd','#daefdf'),'#9a7557',3);
    path('M-69 15Q-57 0 -42 4Q-31 -14 -16 -2Q0 -1 6 13H-69M11 -34Q16 -45 28 -43Q37 -58 48 -45Q59 -48 63 -35','#fff9dfca');
    line('M-69 43L5 -70M-41 61L39 -71','#fffef82e',13);
    rect(-8,-72,10,136,1,'#fff0cf','#967553',2);
    rect(-72,-12,138,10,1,'#ffedcb','#967553',2);
    rect(-94,69,182,14,4,'#efb875','#956342',2.3);
    line('M-90 72H84','#fff1bd',3);
    // Soft fabric valance and tied curtain
    line('M-103 -90H97','#855539',6);
    for(const x of [-103,97])oval(x,-90,6,6,'#cb8248','#815335',2);
    for(let i=0;i<2;i++){
      c.save();if(i){c.translate(-6,0);c.scale(-1,1)}
      path('M-91 -90L-39 -90Q-45 -38 -76 7Q-62 39 -61 56Q-75 68 -99 55Q-100 24 -91 7Q-99 -36 -91 -90',grad(-99,0,-53,0,'#dd8465','#ffc290','#f29e76'),'#a66349',2.2);
      line('M-71 -88Q-70 -35 -82 -4M-88 20L-90 52M-81 16L-74 46','#bd6548a1',3.3);
      line('M-87 -84L-87 -39M-68 -56Q-70 -42 -75 -34','#ffdeb3',3);
      rect(-95,2,23,11,4,'#ffebbe','#9b6345',2);
      c.restore();
    }
    for(let i=0;i<6;i++) {
      const x=-93+i*30;
      path(`M${x} -91h30v21q-15 18 -30 0Z`,i%2?'#ffedc9':'#f8ac7d','#a9744f',1.9);
    }
  }
  function print(){
    line('M-42 -31L0 -68L42 -31','#987b5c',2.5);
    oval(0,-68,4,4,'#7d5d43');
    rect(-47,-32,99,93,6,'#82523731');
    rect(-52,-36,100,90,5,'#d99858','#a97547',2.2);
    rect(-43,-27,82,71,1,'#fff2c9','#bb7751',2);
    path('M-31 28Q-32 0 -24 -12L-11 -3Q2 -6 11 -3L23 -12Q32 8 29 28Z','#eea759');
    oval(-11,12,2,3,ink);oval(12,12,2,3,ink);
    line('M-4 17Q-2 20 1 17Q3 19 6 17',ink,2);
  }
  function wall(face,w,h,palette) {
    const name='wall'+[face,w,h,palette];
    return sheet(name,w*144,h*144,(u,v)=>{
      const choices=[['#cce4cb','#92c1ac'],['#f9dcbb','#e3ac85'],['#d7e9df','#a5c4c4'],['#f8e3b1','#efc98a'],['#ebdae0','#cba6a0'],
        ['#e5dbf8','#aba8cf'],['#eaf2db','#a4caa8'],['#d1edf4','#9bbbd0']];
      const [p,q]=choices[palette];
      if(face===2) {
        planks(u,v,72);
        for(let x=144;x<u;x+=144)line(`M${x} 0v${v}`,'#8d552935',2);
      } else {
        const main=face===-3, side=face===-1||face===3;
        rect(0,0,u,v,0,grad(0,0,u,v,...(main?[p,q]:side?['#f8dfad','#f6d1a6']:['#ffe8be','#ffd599'])));
        if(side){
          for(let x=13;x<u;x+=36)rect(x,0,14,v,0,'#fff6dc43');
        } else {
          for(let y=17;y<v;y+=32)for(let x=17+(y%64>32?32:0);x<u;x+=64){
            at(x,y,1,()=>{
              path('M-7 0Q-3 0 0 -8Q1 -1 7 0Q0 2 0 8Q-1 1 -7 0','#fffae869');
            });
          }
        }
        for(let x=0;x<u;x+=36)rect(x,v-62,36,62,2,main?'#6c99843b':'#cd8e613b','#7e63422e',1.4);
        rect(0,v-65,u,10,2,'#ffedc5','#ae8055',1.5);
        rect(0,v-15,u,15,1,'#ddb078','#956843',2.4);
        line(`M0 ${v-12}h${u}`,'#fff0bf',3);
        if(main) at(u*.37,v*.38,Math.min(u/445,v/360),windowPane);
        if(face===-1)at(u*.55,v*.42,Math.min(u/260,v/320),print,-.07);
        if(face===3||face===1||main) {
          const a=main?u*.67:0, b=u-a;
          line(`M${a} 0q${b*.47} 90 ${b} 14`,'#8d7150',2.4);
          for(let i=0;i<5;i++){
            const t=.1+.195*i;
            at(a+b*t,180*t*(1-t)+14*t*t,Math.min(b/156,1.55),()=>{
              path('M-12 0L12 0L2 28Z',['#e88762','#fce39d','#699885','#faf1d2','#dd795a'][i],'#865234ab',1.3);
            },(.51-t)*.8);
          }
        }
        if(face===-2) at(u*.5,v*.45,1.3,()=>paw(0,0,1.4,'#db914965'));
      }
      // Intersections are darkened by the adjacent faces.
      for(let i=0;i<4;i++){
        const a=i%2?v:u,b=i%2?u:v;
        rect(0,0,a,36,0,grad(0,0,0,36,'#7241253b','#7143240f','#85522700'));
        c.translate(a,0);c.rotate(Math.PI*.5);
      }
      grain(u,v);
    },1);
  }
  // Each of the six wall sheets can be over a megabyte on a phone.
  // Furniture is shared. Keep only the active room's wall textures.
  function clearWalls(){
    for(const name of cache.keys())if(name.startsWith('wall'))cache.delete(name);
  }
  window.FlipPaint={cat,fish,ball,drop,rug,wall,block,clearWalls};
})();
