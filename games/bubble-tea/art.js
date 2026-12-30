/* Artwork uses the same 476 by 508 paper space in the game and recipe book. */
window.BobaArt = (() => {
  'use strict';
  const TAU = Math.PI * 2, ink = '#795038', cream = '#fff9e8';
  const tea = [
    ['#d99549','#984322','#ebbc80'],
    ['#ee8870','#b33d44','#f59889'],
    ['#aec56d','#597237','#bbcf80'],
    ['#ffc85e','#dd7225','#ffbc52']
  ];
  const milk = ['#fff8e3','#ebd1aa','#fffcf7','#c99070'];
  const gems = [['#b87f5e','#72402d','#452d28'],['#ffeaa1','#edaa3f','#b46126'],['#ffd9be','#f58278','#b94b55'],['#ffefa4','#ffc451','#cf8133']];
  const animals = [['#fffcf1','#f5d6c2','#ec8877'],['#efbe86','#bf7546','#bc7746'],['#fff1c8','#efb066','#e09045'],['#dceb98','#9fbd67','#789650']];
  const path = new Path2D('M-130 146 Q-118 282 -102 436 C-100 470 100 470 102 436 Q119 280 130 146 Q0 180 -130 146 Z');
  const inside = new Path2D('M-127 145 C-124 115 122 115 127 145 Q116 277 99 434 C96 464 -96 464 -99 434 Q-116 290 -127 145 Z');
  const cache = new Map();
  const clamp = (x,a=0,b=1) => Math.min(b,Math.max(a,x));
  const seed = i => { const v=Math.sin(i*92.467+12.38)*47587.93; return v-Math.floor(v) };
  const mix = (a,b,u) => '#' + [1,3,5].map(i => Math.round(parseInt(a.slice(i,i+2),16)*(1-u)+parseInt(b.slice(i,i+2),16)*u).toString(16).padStart(2,'0')).join('');
  let c;
  function withPen(x,y,angle,scale,fn) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(scale,scale);
    fn(); c.restore();
  }
  function render(p,f,s,w=1) {
    if(f) {c.fillStyle=f; c.fill(p)}
    if(s) {c.lineWidth=w; c.strokeStyle=s; c.stroke(p)}
  }
  function draw(d,f,s,w) {
    if(!cache.has(d)) cache.set(d,new Path2D(d));
    render(cache.get(d),f,s,w);
  }
  function line(d,s=ink,w=1.5) {draw(d,null,s,w)}
  function oval(x,y,a,b,f,s,w,angle=0) {
    const p = new Path2D(); p.ellipse(x,y,a,b,angle,0,TAU); render(p,f,s,w);
  }
  function stops(g,colors) {
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color)); return g;
  }
  const grad = (x,y,X,Y,...colors) => stops(c.createLinearGradient(x,y,X,Y),colors);
  const radial = (x,y,r,...colors) => stops(c.createRadialGradient(x,y,0,x,y,r),colors);
  function shade(x,y,w,h,col='#84523440') {
    withPen(x,y,0,1,()=>{c.scale(1,h/w); oval(0,0,w,w,radial(0,0,w,col,col.slice(0,7)+'00'))});
  }
  function texture() {
    const tile=document.createElement('canvas');
    tile.width=tile.height=180;
    const pen=tile.getContext('2d'), m=pen.createImageData(180,180);
    for(let i=0;i<m.data.length;i+=4) {
      const r=seed(i);
      m.data[i]=r>.5?255:116; m.data[i+1]=r>.5?252:76; m.data[i+2]=r>.5?235:45;
      m.data[i+3]=Math.abs(r-.5)*22;
    }
    pen.putImageData(m,0,0);
    for(let i=0;i<360;i++){
      pen.strokeStyle=i%2?'#af865b12':'#ffffff40';
      const x=seed(i)*180,y=seed(i+1200)*180;
      pen.beginPath();pen.moveTo(x,y);pen.lineTo(x+seed(i+600)*6-2,y+seed(i+400)*4-2);pen.stroke();
    }
    return tile;
  }
  function star(radius) {
    const d = new Path2D();
    for(let j=0;j<10;j++){
      const a=(j/10-.25)*TAU,r=radius*(j%2?.57:1);
      d.lineTo(Math.cos(a)*r,Math.sin(a)*r);
    }
    d.closePath(); return d;
  }
  function pearl(x,y,i,size=1,tilt=0) {
    withPen(x,y,tilt,size,()=>{
      const [light,mid,dark]=gems[i];
      const fill=radial(-4,-5,16,light,mid,dark);
      if(i===3) {
        render(star(13),fill,'#ad6334',1.7);
        render(star(10),null,'#fff1ab88',1.5);
      } else {
        oval(0,0,10.9,10.6,fill,dark,1.3);
        line('M-9.4 1Q-8.6 9 1 9.3',light+'88',1.1);
        line('M5 -8Q10 -5 9 0','#f4bf8d40',.9);
      }
      oval(-3.8,-4.9,3.6,1.9,'#fffce5ae',null,0,-.51);
      oval(1.1,-6.4,1,1,'#fffceeab');
    });
  }
  function shine(x,y,r,angle=0) {
    withPen(x,y,angle,r/10,()=>draw('M0 -12Q1 -2 9 0Q1 1 0 12Q-2 1 -9 0Q-2 -2 0 -12Z','#ffe59a','#be813d',1.05));
  }
  function face(n,mood=0,blink=false) {
    const [a,b,hue] = animals[n];
    const fill=grad(0,-24,0,37,a,a,b);
    const head='M-42 8C-42 -13 -25 -28 -1 -29C26 -30 42 -14 42 8C44 28 25 36 0 36C-25 36 -43 26 -42 8Z';
    for(const sign of [-1,1]) {
      c.save(); c.scale(sign,1);
      if(n===0) {
        draw('M9 -19 C6 -47 16 -62 25 -57 Q37 -53 25 -16Z',fill,ink,1.7);
        draw('M14 -24Q14 -49 22 -50Q29 -49 20 -22Z','#f8b5a5');
        line('M12 -34Q14 -51 21 -54','#ffffffcc',1.6);
      } else if(n===2) {
        draw('M12 -22Q26 -40 35 -39Q39 -34 35 -4Z',b,ink,1.7);
        draw('M20 -21L31 -32L31 -10Z','#f3a07c');
      } else if(n===1) {
        oval(30,-21,12.4,13,b,ink,1.7);
        oval(30,-21,7.3,7,'#a6653e');
      } else oval(22,-21,14,14,a,ink,1.7);
      c.restore();
    }
    draw(head,fill,ink,1.8);
    if(n===2) draw('M-18 -24Q0 -32 16 -25Q15 -13 10 -11Q6 -14 6 -22Q4 -9 0 -9Q-4 -10 -5 -21Q-8 -12 -11 -13Q-16 -14 -18 -24','#e49850');
    if(n===1) oval(0,13,16,12,'#fff2d2');
    if(n===3) oval(0,20,30,14,'#f1f1b8');
    for(const sign of [-1,1]){
      c.save(); c.scale(sign,1);
      const y=n===3?-21:5;
      if(n===3) oval(22,y,12,12,a);
      if(blink || mood===2) withPen(n===3?22:18,y,0,1,()=>line('M-4 1 Q0 -5 4 1','#5d3a2b',2.5));
      else {
        const x=n===3?22:18;
        oval(x,y,3.35,4.4,'#5b3827'); oval(x-1,y-1.8,1,1.15,'#fffbed');
      }
      oval(27,12.5,7.1,4.4,'#f4937dbb');
      line('M26 11l-1.7 3 M30 11l-1.8 3','#bb674687',.9);
      if(n===2) line('M33 6l10 -3 M34 10l11 1','#89513a',1.4);
      c.restore();
    }
    if(mood===1) oval(0,12,3.3,4.8,'#874737','#5d3926',1.4);
    else if(mood===2) draw('M-5 10Q0 13 5 10Q4 19 0 19Q-4 19 -5 10Z','#ec8b7a','#6b4129',1.8);
    else line('M-6 10Q-4 16 0 11 Q4 16 6 10 M0 11L0 8','#643826',1.7);
    if(n!==3 && mood!==1) oval(0,7,2.5,1.55,'#78462d');
    line('M-34 -7 Q-31 -13 -23 -18','#fffdf887',1.5);
  }
  function jug(i) {
    const m=milk[i];
    draw('M78 -8 C118 -17 125 -2 122 11 Q117 37 76 43L78 31Q108 25 110 10 Q115 -5 79 3Z',grad(75,-11,108,39,'#fffbec','#d9c6a7'),ink,1.8);
    draw('M-1 0Q27 -26 36 -34Q82 -45 93 -29 Q88 -14 96 13 Q109 56 76 61 Q41 67 27 49 Q23 43 25 17 Q23 4 -1 0Z',grad(16,30,91,22,'#fffdeb','#f5edd8','#e4c9aa','#e3d1b4'),ink,2);
    draw('M0 0Q15 -5 38 2 Q80 2 93 -29Q84 -48 36 -34Z',grad(40,-39,45,1,'#c3ae91','#fcebd2'),ink,1.7);
    draw('M2 -1 C15 -6 27 -23 48 -27 Q79 -36 87 -19Q74 2 39 1 Q11 -5 2 0Z',m,'#b38d6b',1);
    line('M3 -1Q14 -3 36 2Q76 2 90 -23','#fffbee',2);
    draw('M34 5Q34 26 38 46Q39 53 47 53L44 7Z','#fffced9f');
    line('M90 -11 Q87 4 96 24 M31 15Q27 48 35 51','#bc9b7c',1);
    withPen(65,28,-.27,1,()=>{
      if(i===1) {
        line('M-8 14L6 -15','#ab7f47',2.4);
        for(let k=0;k<3;k++) {
          oval(k*4-8,2-6*k,3.5,6.6,'#e7ad55','#9d6a34',1,-.35);
          oval(k*4,7-6*k,3.2,6.6,'#f7cd7d','#9d6a34',1,.86);
        }
      } else if(i===2) {
        draw('M-17 -4L15 -4Q13 11 0 11Q-13 11 -17 -4Z','#9f6844',ink,1.65);
        oval(-1,-4,16,6,cream,ink,1.1);
        line('M0 -4Q3 -14 12 -13 M1 -6Q-6 -16 -8 -14','#669252',2.7);
      } else if(i===3) {
        oval(0,0,10,16,'#956347','#6a432e',1.6,.57);
        line('M9 -13Q9 -5 -1 0Q-10 5 -8 13','#f2c182',2);
      } else {
      draw('M0 11Q-19 -1 -11 -8Q-6 -13 0 -5Q6 -15 13 -8Q19 -2 0 11Z','#df8f72','#b36947',1.35);
      line('M-10 -4Q-8 -9 -5 -7','#ffd8ad',2);
      }
    });
  }
  function trayIcon(el,row,n,second=-1) {
    c=el.getContext('2d'); c.setTransform(el.width/100,0,0,el.width/100,el.width/2,el.height/2);
    c.lineCap=c.lineJoin='round'; c.clearRect(-50,-50,100,100);
    if(row===3) return withPen(0,n===0?9:1,0,.94,()=>face(n));
    shade(-1,32,43,9);
    if(row===1) {
      pearl(-17,7,n,1.71,-.2); pearl(10,-12,n,1.7,.1); pearl(16,15,second>=0?second:n,1.78,.24);
    } else if(row===2) {
      withPen(-43,-9,0,.72,()=>jug(n));
    } else if(n===0) {
      for(const [x,y,r] of [[10,-14,.18],[-15,3,-.15],[17,14,.1]]) withPen(x,y,r,.95,()=>{
        draw('M-20 -13L7 -20L20 -12L19 11L-9 18L-20 10Z','#be7640',ink,2);
        draw('M-20 -13L7 -20L20 -12L-8 -5Z','#f1af67',ink,1.6);
        draw('M-20 -13L-8 -5L-9 18L-20 10Z','#93522f',ink,1.5);
        line('M-4 -2L14 -7 M-10 -13l4 -1 M2 3l2 -1 M10 5l3 -1','#ffd182',1.8);
      });
    } else if(n===1) {
      withPen(1,6,.28,1,()=>{
        draw('M0 -25 C60 -31 19 33 0 34 C-20 34 -57 -31 0 -25',radial(-12,-12,43,'#ffb18b','#ec7862','#ce4e47'),'#934f37',2.6);
        for(let j=0;j<12;j++)oval((j%4-1.5)*(13-2*Math.floor(j/4)),-10+Math.floor(j/4)*12,1.8,3,'#ffdf98');
        draw('M0 -27L6 -42L11 -39L5 -28Q12 -34 24 -27L11 -22Q21 -18 20 -14Q4 -16 0 -20Q-6 -14 -10 -12L-8 -21L-25 -22Q-21 -29 -7 -28L-14 -34Q-6 -35 0 -27','#8baa55','#64743e',2.4);
      });
    } else if(n===2) {
      draw('M-26 28Q-44 -12 18 -34Q22 17 -26 28Z','#a8bc67','#627640',2.5);
      draw('M-22 27Q-4 -10 40 -5Q25 36 -22 27Z','#889f52','#627640',2.5);
      line('M-34 34Q-20 14 9 -22 M-23 26Q0 11 29 0 M-13 6L-15 -8M-8 1L0 0M0 11L8 13','#5e6b3e',2.6);
    } else {
      oval(-5,-2,25,36,grad(-24,-26,22,15,'#e77d4a','#ffd16a','#f4a33b'),ink,2.4,.68);
      draw('M-21 24 Q17 29 34 -15Q50 20 23 30 Q5 37 -21 24Z','#ffcf62',ink,2);
      line('M-25 0Q-19 -15 -8 -21 M-4 25L0 31M11 19L17 31M25 6L35 17','#ffefb8',3.5);
    }
  }
  function coaster(s) {
    shade(-12,467,192,36,'#91623f4f');
    oval(0,447,160,41,grad(0,437,0,490,'#d0a078','#ecc797','#cd9063'),'#946041',1.55);
    oval(0,440,160,41,grad(0,400,0,480,'#f5dbac','#ecd19b','#f2d4a3'),'#a47447',1.6);
    oval(0,439,148,35,null,'#c38a57a5',1.05);
    c.save(); c.setLineDash([5,5]);
    oval(0,441,153,36,null,'#fff3c4',1.6); c.restore();
    for(let i=0;i<88;i++){
      const x=seed(48+i)*298-149,y=442+(seed(i)-.5)*71*Math.sqrt(1-(x/150)**2);
      oval(x,y,1.1+.7*seed(i),.46,i%3?'#ac613270':'#fffde6aa',null,0,.25);
    }
    shade(-6+s.shift*.25,444,136,29,'#73442870');
    shade(s.shift*.33,444,113,21,'#7d493e96');
  }
  function glassBack() {
    render(path,grad(-120,0,124,0,'#b2cbc9b3','#edf7eb9c','#f8f8eda3','#daebe6ad','#a7c7beae'),'#887262',2);
    oval(0,146,130.5,23,grad(0,122,0,169,'#d5e6df','#f6f7eb','#bcd5cd'),'#857560',1.75);
    oval(0,146,125,19,'#eaf0dfab','#8ba39a',1.15);
    line('M-118 151Q-77 169 38 163 M65 132Q96 134 112 141','#fffef6ce',2);
    line('M-101 158L-73 432 M105 157L78 445','#7e9b8f42',1.4);
  }
  function glassFront(s) {
    render(path,grad(-111,0,117,0,'#83532e39','#fffcfb1a','#ffffff02','#fffeef05','#6d4f3633'));
    line('M-130 145Q-118 278 -102 436C-100 470 100 470 102 436Q118 284 130 146','#7f624c',2.05);
    line('M-129 171Q-115 313 -105 421 M103 432L112 348 M122 239L128 182 M-87 452Q-19 473 73 455','#8b634980',.9);
    line('M-99 432 C-100 459 100 460 99 432','#fffce1bb',3);
    line('M-126 150C-107 174 108 174 126 150','#968270bf',1.35);
    if(s.phase<4 || s.seal<.23) {
      draw('M-135 146 C-136 177 136 177 135 146L135 154C135 185 -136 184 -135 154Z','#fffef585','#8f7a65',1.6);
      line('M-131 148C-129 174 129 173 131 149','#fffef2',3.3);
      line('M-135 146C-137 116 129 112 135 146','#8c745e',1.9);
      line('M-128 142 Q-104 123 -11 124 M6 124Q76 124 101 133','#fff',2);
    }
    draw('M-113 171Q-105 282 -93 349L-89 354Q-95 234 -103 179Z','#fffff1a6');
    draw('M-100 189L-95 259L-92 264L-95 193Z','#fffef27d');
    line('M-85 372L-82 399 M-80 410l.7 5 M103 268L111 185','#fffef0a0',4);
    line('M104 192L103 220 M95 294L86 393 M-109 267L-118 171','#fffceca1',1.8);
    for(let i=0;i<13;i++){
      const x=(i%2?-1:1)*(70+seed(50+i)*17), y=195+seed(130+i)*204, r=1.3+3.5*seed(170+i);
      oval(x,y,r,r*1.21,'#fffdf033','#7e756336',.9);
      oval(x-r*.23,y-r*.5,.33*r,.43*r,'#fffef2cc');
    }
    const mood=s.phase===5 || s.phase===3||s.dropping||Math.abs(s.angle)>.075 ? 2 : s.pressing?1:0;
    withPen(0,294,0,1.25+.07*s.pop,()=>face(s.r[3],mood, s.t%5.2>5.05));
    for(const [x,y,r] of [[-63,265,5],[59,315,4],[66,288,2.3],[-58,314,2.8]]){
      withPen(x,y,.17,r/10,()=>draw('M0 -12Q1 -2 9 0Q1 1 0 12Q-2 1 -9 0Q-2 -2 0 -12Z','#fffceb','#c38c51',1.6));
    }
  }
  function cube(x,y,a,k) {
    withPen(x,y,a,k,()=>{
      draw('M-19 -24L9 -22Q17 -21 18 -15L25 -6L22 18Q21 24 12 24L-12 20L-25 10L-24 -14Q-24 -23 -19 -24Z',grad(-17,-25,12,27,'#fffef6ae','#fefff66b','#c1e6e77a'),'#fffdecbb',1.4);
      draw('M-25 10L-14 1L17 6L23 -5L22 18Q21 24 12 24L-12 20Z','#b0d6d34f');
      line('M-21 -16Q-21 -22 -14 -21L4 -19M-17 -10L-18 2M-8 18L13 20Q18 20 18 16','#fffef5bc',3.1);
      line('M-20 -20L-10 -12L18 -9 M-10 -12L-12 18','#fffde5a5',1);
      oval(6,6,3,2.5,'#fffdef99');
    });
  }
  // The stream leaves a thin layer on the inside wall. Shaking blends
  // the drink, while the thicker, slower streaks remain under the ice.
  function streaks(s,dark) {
    if(!s.lines?.length)return;
    const [start,first]=s.lines[0];
    if(s.lines.every(([x,i])=>i===first&&Math.abs(x-start)<3))return;
    let px=start,py=355;
    c.save();
    c.globalAlpha*=.87-.22*s.mixed;
    for(const [k,[x,i]] of s.lines.entries()){
      const y=356-k*4.85+5*Math.sin(k*.4)*(1-s.mixed);
      const f=milk[i], tint=i===3?'#8f4f2d':mix(f,'#e09f58',.17);
      const spread=Math.min(24,Math.abs(x-px)/3);
      const alpha=Math.min(1,(s.lines.length-k)*.5);
      const curve=new Path2D();
      curve.moveTo(px,py);
      curve.quadraticCurveTo((px+x)*.5,py+spread*.8,x,y);
      render(curve,null,mix(tint,dark,.28),14+spread*.32);
      render(curve,null,tint,11+spread*.32);
      render(curve,null,mix(f,'#fff9ec',.47),3);
      if(spread>10||k%6===2){
        oval(px,py+7,4,11*alpha,tint);
        oval(px-1,py+13*alpha,2,2,mix(f,'#fff9ec',.6));
      }
      px=x;py=y;
    }
    c.restore();
  }
  function liquid(s) {
    const {phase,r,t,pour,mixed,drank,wave}=s;
    const [light,dark,blend]=tea[r[0]];
    let m=milk[r[2]],cocoa=r[2]===3?1:0;
    if(s.lines?.length){
      let cups=0;
      const counts=[0,0,0,0];
      for(const [,flavour] of s.lines)counts[flavour]++;
      counts.forEach((n,i)=>{if(n){cups+=n;m=mix(m,milk[i],n/cups)}});
      cocoa=counts[3]/cups;
    }
    const y=441-(116+154*pour)*(1-drank), radius=100+(437-y)*.098;
    const base=mix(blend,m,.26+.26*cocoa), mid=mix(light,base,mixed);
    const top=mix(m,base,mixed), bottom=mix(dark,base,mixed*.84);
    const skin=mix(light,top,clamp(pour*7)), height=clamp((441-y)/28);
    const motion=s.wave*.41+Math.sin(t*4.7)*s.pop*4;
    const pool=new Path2D();
    pool.moveTo(-143,y-wave);pool.bezierCurveTo(-60,y+motion,38,y-motion,143,y+wave);
    pool.lineTo(143,480);pool.lineTo(-143,480);pool.closePath();
    c.save();c.clip(inside);
    if(drank<.999) {
      c.save();
      c.clip(pool);
      const brim=y+(330-y)*.57;
      const g=grad(0,y,0,454,mid,bottom);
      c.fillStyle=g; c.fillRect(-140,123,280,341);
      if (pour>0) {
        const h=brim+35+Math.sin(t*1.7)*4*(1-mixed);
        const waterfall = grad(0,y,0,h+12,top,top,top+'b5',top+'00');
        c.fillStyle=waterfall; c.fillRect(-140,121,280,333);
        c.save();
        c.globalAlpha=(1-mixed)*clamp(pour*5);
        for(let i=0;i<7;i++){
          const x=-107+35*i, depth=53+36*Math.sin(i*4+t*.8);
          const ribbon=new Path2D();
          const sway=Math.sin(t*.92+i)*14 + wave*.85;
          ribbon.moveTo(x,y);
          ribbon.bezierCurveTo(x+10,h-46,x-24+sway,h+depth,x+15+sway,h+depth-12);
          ribbon.bezierCurveTo(x-8+sway,h+depth-29,x+32+sway,h-17,x+22,y);
          render(ribbon,grad(x,y,x,h+depth,top,top+'d2',top+'08'));
        }
        c.restore();
      }
      streaks(s,dark);
      for(let i=0;i<75;i++) {
        const x=seed(i+240)*206-103;
        const h=y+((seed(200+i)*274-t*6)%274+274)%274;
        const r=.6+seed(i+321)*1.95;
        oval(x,h,r,r,i%3?'#fff9ce65':dark+'38');
      }
      c.restore();
      oval(0,y,radius,15*height,grad(0,y-12,0,y+18,skin,mix(skin,'#fff6df',.52),skin),'#fffce2c9',1.35,Math.atan2(wave,137));
      for(let i=0;i<42;i++) {
        const x=-114+228*seed(i+420);
        const h=y+(13-8*seed(i+720))*Math.sqrt(clamp(1-(x/radius)**2))+wave*x/138;
        const b=(1.9+2.9*seed(i+510))*height;
        oval(x,h,b,b*.88,'#fff9e57a','#fffbe59f',.8);
      }
      if(phase===1 && (s.pressing||s.reach>0) && pour>0){
        for(let i=0;i<3;i++) {
          const k=(t*2+i/3)%1;
          c.save(); c.globalAlpha=1-k;
          oval(s.spout??-16,y,16+42*k,3+7*k,null,'#fffbee',2); c.restore();
        }
      }
      c.save();c.globalAlpha=clamp((1-drank)*5)*.87;
      for(let i=0;i<4;i++){
        const x=(i-1.5)*53+9*Math.sin(t*1.4+i)*(.5+Math.abs(wave)/28);
        cube(x,y+19+14*Math.sin(i*1.2+t*.95)+wave*x/130,i*1.21+wave*.023,.82+seed(i)*.28);
      }
      c.restore();
    }
    if(phase>=4 && s.seal>.42) straw(s,false);
    for(const p of s.balls) {
      if(!p.gone && !p.sucked && p.y>=144) {
        pearl(p.x,p.y,p.kind??r[1],p.size,p.spin);
      }
    }
    c.restore();
    for(const p of s.balls) if(!p.gone&&!p.sucked&&p.y<144) pearl(p.x,p.y,p.kind??r[1],p.size,p.spin);
    return y;
  }
  function spoon(s) {
    const q=s.drop;
    if(q>=1)return;
    const angle=-.155-.205*Math.sin(q*3.7);
    c.save(); c.globalAlpha=clamp((.89-q)*2.9);
    withPen(-8+15*q,71+11*Math.sin(q*3.7)+Math.sin(s.t*2)*2,angle,1-.18*q*q,()=>{
      draw('M44 -2 Q88 0 168 -20 Q190 -25 193 -10Q197 6 176 6Q120 4 43 15Z',grad(90,-16,95,11,'#f5d8a5','#ecb370','#b87043'),ink,2.1);
      line('M61 3Q112 -1 168 -15Q178 -17 184 -14 M97 3Q140 -1 158 -5','#fff1bd',1.5);
      line('M69 9Q131 1 178 0 M125 -6L169 -11','#b4714099',1.2);
      oval(181,-9,4.4,4,'#fef5de','#a86939',1.4);
      draw('M-72 -2Q-74 -19 -13 -20Q49 -22 62 -5C64 20 39 34 -2 36Q-69 35 -72 -2Z',grad(0,-2,0,38,'#ffedbe','#dfa066','#b76736'),ink,1.9);
      oval(-5,-1,67,19,grad(0,-20,0,19,'#b76d3e','#ebb26c'),'#99623d',1.8);
      for(let i=0;i<13;i++){
        if(i<Math.floor(q*25))continue;
        pearl((i%5-2)*21-(i<10?3:14),i<10?-3-17*Math.floor(i/5):-32,i%2&&s.second>=0?s.second:s.r[1],1,(i-2)*.2);
      }
      line('M-70 3Q-51 26 26 15Q46 13 58 5','#815132',3);
      line('M-68 3Q-51 24 26 14Q46 12 58 4','#ffdf9c',2.5);
      line('M-55 18Q-38 30 -8 30 M-49 21L-40 24 M33 20L44 16','#f8ce8e',1.3);
    });
    c.restore();
  }
  function pourJug(s,y) {
    const on=s.pressing||s.reach>0;
    const x=s.spout??-15, lip=86+2*Math.sin(s.t*2);
    if(on) {
      const m=milk[s.pattern?.[s.lines.length]?.[1]??s.r[2]],p=new Path2D(), w=7+2*Math.sin(s.t*8);
      p.moveTo(x-7,lip);p.bezierCurveTo(x-10,lip+36,x-2-w,y-11,x-14,y+1);
      p.quadraticCurveTo(x-2,y+8,x+15,y);
      p.bezierCurveTo(x+4,y-11,x+w,lip+11,x+9,lip-3);p.closePath();
      render(p,grad(x-12,0,x+9,0,mix(m,'#b98459',.32),m,mix(m,'#fffdfa',.58),m),'#b28c625c',1.1);
      for(let i=0;i<8;i++){
        const k=(s.t*3+i/8)%1;
        oval(x+(i%2?1:-1)*(11+k*25),y-26*Math.sin(k*3.14),3*(1-k),4*(1-k),m);
      }
    }
    withPen(x,lip,on?-.46:-.22,.9,()=>jug(s.pattern?.[s.lines.length]?.[1]??s.r[2]));
  }
  // Both the painted tube and moving pearls pivot at the hole in the lid.
  function tube(x=18) {
    const y=436-x*x*.002;
    const angle=Math.atan2(63-x,y-146);
    const len=Math.hypot(63-x,y-146)+104;
    return {x,y,angle,len,dx:len*Math.sin(angle),dy:-len*Math.cos(angle)};
  }
  function straw(s,over) {
    const hue=animals[s.r[3]][2], w=clamp((s.seal-.42)/.54);
    c.save();
    const clip = new Path2D();clip.rect(-133,over?-400:144,266,over?546:305);c.clip(clip);
    c.globalAlpha=over?1:.63;
    const {x,y,angle,len,dx,dy}=tube(s.tip);
    withPen(x+(1-w)*dx,y+(1-w)*dy,angle,1,()=>{
      c.scale(1,len/396);
      draw('M-12 0L-12 -396L12 -396L12 0Z',grad(-12,0,12,0,hue,mix(hue,cream,.4),hue,mix(hue,ink,.4)),'#86533a',1.65);
      for(let j=0;j<11;j++){
        withPen(0,-26-j*35,0,1,()=>draw('M-11 7 L11 -6L11 4L-11 17Z','#fff8e3e8'));
      }
      line('M-7 -392L-7 -4','#fffceb99',1.75);
      oval(0,-396,12.1,4.4,'#895139','#75432f',1.2);oval(0,-396,10,2.8,null,'#ffddad',1.2);
    });
    for(const b of s.balls) if(b.sucked&&!b.gone)pearl(b.x,b.y,b.kind??s.r[1],.87,b.spin);
    c.restore();
  }
  function lid(s) {
    const u=s.phase===3?0:clamp(s.seal/.31);
    const hue=animals[s.r[3]][2];
    withPen(0,-(1-u)*61+Math.sin(s.t*2)*2*(1-u),0,1,()=>{
      draw('M-137 141 C-137 166 137 166 137 141L137 155 C137 182 -137 182 -137 155Z',grad(-137,0,137,0,hue,mix(hue,cream,.6),hue,mix(hue,ink,.33)),ink,1.8);
      oval(0,141,137,22,mix(hue,cream,.23),ink,2.1);
      oval(0,141,127,18,mix(hue,cream,.46),'#fff7d8ca',2);
      oval(0,141,120,16,null,hue,1.55);
      for(let i=0;i<14;i++)oval(-115+i*17.4,167.4-(i-6.5)**2*.18,3,2.4,'#fff7d2b8');
      oval(63,146,16.2,5.8,hue,ink,1.35);
      line('M49 146L78 146 M63 141L63 151','#895335',1.6);
    });
    if(s.phase>=4 && s.seal>.42)straw(s,true);
  }
  function paint(ctx,s) {
    c=ctx; c.lineJoin=c.lineCap='round';
    coaster(s);
    withPen(s.shift,292+s.bounce-(s.phase===2?Math.abs(s.angle)*72:0),s.angle,1,()=>{
      c.translate(0,-292);
      glassBack();
      const y=liquid(s);
      if(s.phase===1)pourJug(s,y);
      glassFront(s);
      if(s.phase===0)spoon(s);
      if(s.phase>=3)lid(s);
    });
    if(s.phase===4&&s.seal===1){
      for(const dir of [-1,1])withPen(137*dir,419,0,dir,()=>{
        line('M-9 0L13 0M4 -8L13 0L4 8','#a26239',3);
      });
    }
    if(s.second>=0&&s.sips?.length){
      // The coaster keeps the last six flavours that reached the mouth.
      const tasted=s.sips.filter(i=>s.phase===5||s.balls[i]?.gone).slice(-6);
      for(const [j,i] of tasted.entries()){
        const x=(j-(tasted.length-1)/2)*19;
        pearl(x,471-.001*x*x,i%2?s.second:s.r[1],.72,0);
      }
    }
    if(s.phase===2) {
      for(const dir of [-1,1]){
        c.save(); c.translate(dir*181,258);c.scale(dir,1);
        if(Math.abs(s.angle)>.067 && s.angle*dir<0){
          withPen(-12,25,0,1,()=>{
            line('M-14 -74Q-22 -47 -13 -18 M-22 -82Q-32 -62 -28 -39','#b58151ad',2.2);
          });
        }
        const drift=Math.sin(s.t*4)*6;
        withPen(drift,0,0,.89,()=>{
          line('M-5 -8Q16 -15 36 -6M24 -23L40 -5L20 5','#a26239',3);
          line('M-1 4L10 3','#c98d53',2);
        });c.restore();
      }
    }
    if(s.phase===3||s.phase===5){
      shine(-154,148,10+1.2*Math.sin(s.t*4),.16);
      shine(151,106,8,-.05);
      shine(-170,130,5);
    }
    for(const p of s.sparkles) {
      c.save(); c.globalAlpha=clamp(p.life*1.8);
      if(p.kind==='bubble')oval(p.x,p.y,p.r,p.r,'#fff6d874','#b9895999',1.1);
      else shine(p.x,p.y,p.r,p.life*.65);
      c.restore();
    }
  }
  return {paint,texture,trayIcon,tube};
})();
