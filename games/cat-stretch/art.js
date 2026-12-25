/* Watercolour washes, pencil contours and a little dry grain. Coordinates in
   hundredths of a square. The same drawing functions are used for the guide. */
globalThis.CatArt = (() => {
  'use strict';
  let c;
  const TAU=Math.PI*2, ink='#675044', cream='#fff5de';
  const coats=[
    ['#ffc16c','#e99543','#cb6e32','#925529','#ffe19e'],
    ['#a5bfd3','#7897b3','#57748f','#47586b','#d6e6ed'],
    ['#f5ae9d','#d47c73','#c26359','#98584e','#ffded0'],
    ['#ceaa88','#a97557','#825138','#694635','#ffdfad'],
    ['#b6cb9d','#89a274','#68855b','#536548','#e1eac6'],
    ['#c5afd8','#a18bb9','#8b6da0','#64516f','#e6d4eb'],
    ['#ffe6b0','#dc995d','#865849','#81533a','#fff2ce'],
    ['#9b9291','#736864','#564841','#4a4241','#d2cbbe']
  ];
  const paths=new Map();
  function set(ctx) { c=ctx; c.lineCap='round'; c.lineJoin='round'; }
  function at(x,y,r=0,sx=1,sy=sx) { c.save();c.translate(x,y);if(r)c.rotate(r);if(sx!==1||sy!==1)c.scale(sx,sy); }
  const end=()=>c.restore();
  function paint(path,fill,stroke,w=1) {
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(path)}
    return path;
  }
  function trace(d,...style) {
    if (!paths.has(d)) paths.set(d,new Path2D(d));
    return paint(paths.get(d),...style);
  }
  function oval(x,y,rx,ry,...style) {
    const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,TAU);return paint(p,...style);
  }
  function box(x,y,w,h,r,...style) {
    const p=new Path2D();
    p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);
    p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath();
    return paint(p,...style);
  }
  function wash(g,colors) {
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;
  }
  const shade=(x,y,w,h,...colors)=>wash(c.createLinearGradient(x,y,w,h),colors);
  const soft=(x,y,r,...colors)=>wash(c.createRadialGradient(x,y,0,x,y,r),colors);
  function ground(x,y,rx,ry,color='#9055293a') {
    at(x,y,0,rx,ry);oval(0,0,1,1,soft(0,0,1,color,color.slice(0,7)+'00'));end();
  }
  function pencil(path,color,w=1.2) {
    paint(path,null,color,w);
    at(-.4,.55);c.globalAlpha*=.36;
    paint(path,null,color,.55);end();
  }
  function texture(n=192,strength=1) {
    const g=document.createElement('canvas'); g.width=g.height=n;
    const ctx=g.getContext('2d'), pixels=ctx.createImageData(n,n);
    let s=2351,random=()=>((s=Math.imul(s,1664525)+1013904223)>>>0)/4294967296;
    for(let i=0;i<pixels.data.length;i+=4) {
      let delta=(random()+random()-1)*strength;
      pixels.data[i]=delta>0?90:255;pixels.data[i+1]=delta>0?55:250;pixels.data[i+2]=delta>0?20:244;
      pixels.data[i+3]=Math.abs(delta)*(delta>0?22:45);
    }
    ctx.putImageData(pixels,0,0);
    for(let i=0;i<n*3;i++){
      ctx.strokeStyle=i%3?'#ffffff30':'#9e6d4713';
      const x=random()*n,y=random()*n;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+random()*6-2,y+random()*4-3);ctx.lineWidth=random()*.8;ctx.stroke();
    }
    return g;
  }
  // Little oval toe beans and a three-lobed pad.
  function pad(color,edge) {
    trace('M-4.5 1C-4.6 -2.5 -2.2 -4.1 0 -4 3.3 -4 3.7 -1.7 4.6 .5C5.1 2 8.5 3.8 7.7 6.4 6.5 10 2.4 8.2 0 8.1 -3 8 -6.4 10 -7.6 7.1 -9.2 4.5 -6.2 3.1 -4.5 1Z',color,edge,.55);
    for(const f of [-1,1]){
      at(f*3.6,-9,f*.13);oval(0,0,2.45,3.4,color,edge,.5);end();
      at(f*9.3,-4.2,f*.45);oval(0,0,2.2,3,color,edge,.5);end();
    }
  }
  function mitten(x,y,r,f=1) {
    at(x,y,r,f,1);
    trace('M-10 1C-9 -6.2 -5 -10 1 -10Q10 -10 11 -1C13 4 9.8 8 6 8Q3 11 0 9C-6 10 -11 7 -10 1Z',shade(-4,-8,2,10,'#fffcef',cream,'#edd1af'),'#966c4e',1.05);
    trace('M0 9Q-2 7 -1 4M6 8Q4 6 5 4',null,'#af8162',.84);
    trace('M-6 -4Q-4 -7 0 -7',null,'#fffef6',1.5);
    end();
  }
  function foot(x,y,r,f,show) {
    at(x,y,r,f,1);
    ground(0,7,21,14);
    const foot=trace('M-12 9C-17 4 -18 -8 -12 -10Q-10 -16 -5 -15C-1 -19 3 -19 6 -15Q13 -16 14 -10C20 -3 15 6 11 9C6 16 -6 17 -12 9Z',shade(2,-14,0,16,'#fffdf4',cream,'#edcba8'));
    pencil(foot,'#96664a',1.12);
    trace('M-5 -15L-4 -13M6 -15L5 -12M14 -10L12 -9M-12 -10L-11 -8',null,'#b57859',.83);
    if(show){at(0,-.3,0,1.03);pad('#f3a493','#cb745e');end()}
    else trace('M-6 -14L-2 -7M6 -15L4 -8',null,'#a27051',1);
    end();
  }
  function tail(i,x,y,r,f,s=1) {
    const [fur,shade1,stripe,line,light]=coats[i];
    at(x,y,r,f*s,s);
    const p=trace('M-20 8C-2 13 23 4 14 -13C8 -24 -8 -21 -7 -11');
    paint(p,null,line,17);
    paint(p,null,shade1,15.1);
    at(-.2,-1);paint(p,null,fur,13);end();
    trace('M0 0Q6 7 4 14M11 -7Q17 -3 23 -4M9 -19Q4 -14 4 -11M-2 -21Q1 -15 -1 -12',null,stripe+'b0',4.5);
    trace('M-5 -15Q-9 -11 -6 -9',null,cream,10);
    trace('M-11 -12Q-10 -18 -5 -20M11 -13Q15 -10 14 -5M-11 3Q-8 4 -5 3',null,light,1.4);
    paint(p,null,line+'25',.35);
    end();
  }
  function face(i,closed,lookX,lookY,happy) {
    const [fur,shade1,stripe,line,light]=coats[i];
    // Two ears with a downy rim and a small tuft at the root.
    for(let f of [-1,1]){
      at(0,0,0,f,1);
      const shape=trace('M9 -21C14 -27 25 -39 30 -36Q36 -32 33 -7L32 0Z',shade(15,-33,30,-10,i===3?stripe:light,i===3?line:fur,shade1));
      pencil(shape,line);
      trace('M15 -21Q24 -32 29 -32Q32 -28 30 -14Z',shade(26,-32,22,-18,'#dc8c79','#f6b09b','#ffd2b5'),'#b67355',.6);
      trace('M25 -19L28 -23L27 -18L32 -19L28 -12L19 -16Z',cream);
      trace('M29 -27L28 -24M23 -24L24 -25',null,'#ffe4cf',1);
      end();
    }
    const head=trace('M-32 -7C-28 -18 -18 -24 -7 -24L-9 -27Q-3 -27 1 -25Q5 -28 10 -26L8 -24Q25 -23 32 -7L34 -8L33 -3L36 -4L34 2Q38 8 34 13L36 14L31 16L32 18Q24 27 1 27C-12 27 -24 25 -31 19L-30 17L-36 15L-33 13Q-38 7 -34 0L-36 -3L-33 -3L-35 -9Z',
      soft(-6,-11,44,light,fur,fur,shade1));
    at(0,0);c.clip(head);
    if(i===1||i===4||i===7) {
      trace('M-36 11Q-9 17 -4 -6Q0 -18 5 -5Q10 14 36 10L36 32H-36Z',cream);
    } else if(i===2||i===5) {
      trace('M0 -6C-3 -9 -12 -13 -9 -19Q-6 -25 0 -19Q6 -25 9 -19C12 -14 5 -10 0 -6Z',i===2?'#fff2d7':stripe+'a0');
      trace('M-37 8Q-18 20 -8 8Q1 -2 11 10Q19 18 38 8V30H-38Z',cream);
    } else if(i===6) {
      trace('M-34 -28L-1 -29Q3 -3 -36 3ZM10 -28Q4 -15 23 -10Q32 -7 36 -3L36 -28Z',stripe);
      trace('M7 -25Q4 -7 19 -6Q32 -6 32 -1Q45 -22 7 -25',shade1);
    } else if(i===3) {
      oval(0,9,27,23,soft(0,6,27,stripe,shade1,shade1+'00'));
      trace('M-36 19C-22 20 -14 12 0 8Q19 12 35 15L33 28H-37Z',light);
    } else {
      trace('M-37 9Q-17 19 -10 7Q0 -5 11 8Q23 19 37 11L37 30H-37Z',cream);
    }
    if(i!==2&&i!==5&&i!==6&&i!==3) {
      for(let j=-1;j<=1;j++){
        at(j*8,-24,-j*.18,1,j===0?1:.78);
        trace('M-3 -3Q-3 11 0 15Q4 11 3 -3Z',stripe+'c0');
        trace('M-1 0L0 8',null,shade1,0.8);end();
      }
    }
    for(let f of [-1,1]){
      at(0,0,0,f,1);
      if(i===2||i===5) {oval(31,-1,6,5,shade1);oval(26,-8,2.2,2,stripe+'b0')}
      else if(i!==6) trace('M34 -8Q26 -6 22 -2Q28 -1 36 -3ZM37 1Q28 2 26 5Q33 6 37 4Z',stripe+'b0');
      ground(19,10,10,7,'#ed826aa5');
      trace('M17 10l-1 2M20 10l-1 2M23 10l-1 2',null,'#d77763b0',1);
      trace('M14 -16l3 2M19 -14l2 1M11 -19l1 2M23 -12l1 .7M29 13l2 -1M24 17l3 -1',null,light,1.1);
      trace('M18 -18l2 1M25 -10l2 1M29 -6l2 -1',null,line+'88',.64);
      end();
    }
    trace('M-29 18Q-3 30 29 17Q26 28 0 29Q-21 28 -29 18',shade1+'58');
    end();
    pencil(head,line,1.23);
    for(let f of [-1,1]) {
      at(0,0,0,f,1);
      trace('M25 10Q35 7 42 8M26 14Q35 14 40 18M24 17L32 21',null,ink+'cc',.94);
      if(closed){
        if(happy) trace('M9 4Q13 -3 19 3',null,'#5a3e32',2.4);
        else trace('M9 2Q13 7 19 2L20 1',null,'#594036',2.15);
      }else {
        at(14+lookX*f,2+lookY);
        oval(0,0,3.95,5.25,shade(0,-4,0,5,'#47342a','#593d31','#9d6843'),'#4f3628',.65);
        oval(-1.15*f,-2.3,1.36,1.46,'#fffdf0');
        oval(1.55*f,2,.5,.65,'#fff6e2');end();
      }
      trace('M13 -7Q15 -9 17 -8',null,(i===3||i===7)?cream:line+'a0',1.22);
      end();
    }
    at(lookX*.65,lookY*.5);
    if(happy)trace('M-4 12Q-4 19 0 19Q4 19 4 12Z','#eb8d81',ink,1.1);
    trace('M0 9L0 11C-1 14 -5 15 -6 12M0 11C2 14 5 14 6 12',null,'#6e4636',1.36);
    trace('M-2.8 7Q0 5.8 2.9 7Q3.2 9 0 10Q-2.6 9 -2.8 7','#bf715d','#95543d',.66);
    trace('M-1.2 7.4L-.1 7.25',null,'#ffdbc0',.6);
    end();
  }
  function kitten(i,nap=0,phase=0,blink=false,dir=0,joy=0,stretching=0) {
    const [fur,shade1,,line,light]=coats[i], idle=1-nap, f=(dir===2||dir===1)?-1:1;
    const breath=Math.sin(phase)*.95;
    ground(-2,31,50,17,'#86532250');
    if(idle>.01) {
      at(0,0); c.globalAlpha*=idle;
      tail(i,25*f,21,.28*f+Math.sin(phase*1.4)*.083,f,.91);
      oval(0,16,31,24,shade(0,3,0,40,light,fur,shade1),line,1.2);
      oval(0,25,20,14,cream);end();
    } else {
      oval(0,11,30,24,shade(0,-6,0,36,fur,light,cream),line,1.02);
    }
    const lift=joy*5+stretching*3;
    at(f*nap*-2,-4+nap*4+breath-lift,(nap*(.17+breath*.015)+.04+joy*.12)*f,1+.015*nap,1+breath*.013);
    ground(0,23,34,9);
    face(i,nap>.04||blink||joy>.2||stretching>.05,Stretch.dx[dir]*1.55*idle,Stretch.dy[dir]*1.25*idle,joy>.3||stretching>.2);
    end();
    for(let j of [-1,1]){
      const x=j*(14+stretching*5-nap*4), y=30+breath*.25-nap*2+nap*j*f*2-lift*.6;
      ground(x,y+5,14,7);
      mitten(x,y,.14*j+nap*f*.22,j);
    }
  }
// The spine follows the actual squares. Round a corner before stroking the
  // fur, so a tip never pivots abruptly on a square knot.
  function spine(points) {
    const a=[points[0]];
    let length=0;
    function add(q) {
      const p=a.at(-1), x=q[0]-p[0],y=q[1]-p[1], h=Math.hypot(x,y);
      if(h<.01)return;
      length+=h;a.push([q[0],q[1],length,Math.atan2(y,x)]);
    }
    for(let i=1;i<points.length-1;i++){
      const [x,y]=points[i], [u,v]=points[i-1], [w,z]=points[i+1];
      const left=[Math.sign(u-x)*48,Math.sign(v-y)*48],right=[Math.sign(w-x)*48,Math.sign(z-y)*48];
      if(left[0]+right[0]===0&&left[1]+right[1]===0)continue;
      for(let j=0;j<=12;j++){
        let t=j/12;
        add([x+left[0]*(1-t)**2+right[0]*t*t,y+left[1]*(1-t)**2+right[1]*t*t]);
      }
    }
    add(points.at(-1));
    a[0]=[a[0][0],a[0][1],0,a[1][3]];
    function pos(d) {
      const i=a.findIndex(p=>p[2]>=d);
      if(i<0)return a.at(-1);
      if(i===0)return a[0];
      const [x,y,s,angle]=a[i];
      return [x+(d-s)*Math.cos(angle),y+(d-s)*Math.sin(angle),d,angle];
    }
    function line(from,to) {
      const p=new Path2D();
      p.moveTo(...pos(from).slice(0,2));
      for(const [x,y,s] of a) if(s>from&&s<to)p.lineTo(x,y);
      p.lineTo(...pos(to).slice(0,2));
      return p;
    }
    // Vary the silhouette over the shoulders and hips. At tight bends the
    // inner radius needs to stay smaller than the centre line radius.
    function outline(len,radius,belly=false) {
      const edges=[[],[]],steps=Math.max(3,Math.ceil(len/4));
      for(let j=0;j<=steps;j++) {
        const s=len*j/steps,[x,y]=pos(s),[x1,y1]=pos(Math.max(0,s-4)),[x2,y2]=pos(Math.min(length,s+4));
        const ang=Math.atan2(y2-y1,x2-x1);
        const swell=1.4*Math.sin(s*.052)+2.7*Math.sin(s*.0204)-2.3*Math.sin(Math.min(1,(len-s)/72)*Math.PI);
        const drift=1.6*Math.sin(s*.036);
        for(let k=0;k<2;k++){
          const r=(k?1:-1)*Math.min(34,radius+swell*(belly?.72:1))+drift+(belly?1:0);
          edges[k].push([x+Math.sin(ang)*r,y-Math.cos(ang)*r]);
        }
      }
      const loop=new Path2D();
      loop.moveTo(...edges[0][0]);
      for(const point of edges[0])loop.lineTo(...point);
      const [xx,yy,,dir]=pos(len);
      loop.quadraticCurveTo(xx+radius*1.42*Math.cos(dir),yy+radius*1.42*Math.sin(dir),...edges[1].at(-1));
      for(const point of edges[1].reverse())loop.lineTo(...point);
      loop.closePath();return loop;
    }
    return {length,pos,line,outline};
  }
  function body(i,points,amount=1,phase=0,kick=0) {
    if(amount<.04)return;
    const [fur,shade1,stripe,line,light]=coats[i], s=spine(points);
    const len=s.length*amount, p=s.line(0,len),[x,y,,angle]=s.pos(len);
    const side=(angle<-1||angle>2)?-1:1;
    at(-1,6);paint(p,null,'#a1673228',71);paint(p,null,'#864d2818',65);end();
    const silhouette=s.outline(len,31.5);
    paint(silhouette,shade1,line,1.55);
    at(0,0);c.clip(silhouette);
    paint(s.outline(len,30),fur);
    at(-1,-3);paint(s.outline(len,25),light+'60');end();
    end();
    at(x,y,angle);
    // A curved tail, tucked alongside the hip.
    at(0,0,0,1,side);
    const curl=trace('M5 -22C1 -40 -14 -44 -31 -35Q-38 -32 -40 -27');
    paint(curl,null,line,14.8);paint(curl,null,shade1,12.6);
    at(0,-.8);paint(curl,null,fur,11);end();
    trace('M-3 -35Q-7 -30 -6 -26M-16 -41L-18 -32M-30 -39Q-27 -34 -26 -31',null,stripe+'ac',4);
    trace('M-37 -30L-40 -27',null,cream,11.4);
    trace('M-27 -39Q-22 -41 -20 -40M-11 -39L-8 -38',null,light,1.1);
    end();
    end();
    at(0,0);c.clip(silhouette);
    for(let d=37,j=0;d<len-10;d+=38+6*Math.sin(j*4),j++){
      const [ax,ay,,ang]=s.pos(d);
      for(let f of [-1,1]) {
        if(f===-side && d>len-55)continue;
        at(ax,ay,ang,1,f);
        if(i===2||i===5) {
          oval(0,23,7,7,shade1+'b3');
          oval(11,19,3.7,4,stripe+'86');
        } else if(i===6||i===3){
          oval(0,18,j%2?16:11,12,j%3===0?stripe:shade1);
        } else {
          trace('M-11 29Q-5 30 2 30C6 25 4 17 -6 7Q-3 16 -11 29Z',stripe+'bd');
          trace('M5 29L12 28Q15 23 9 16Q10 22 5 29Z',stripe+'a6');
        }
        trace('M-15 25l-3 -1M16 16l2 1M14 20l3 .5',null,light,1.12);
        end();
      }
    }
    paint(s.outline(len,18,true),'#ffedcf8c');paint(s.outline(len,15.5,true),cream);
    at(0,-2);paint(s.outline(len,11.5,true),'#fff9e4');end();
    for(let d=49;d<len-19;d+=45){
      const [bx,by,,a]=s.pos(d);
      at(bx,by,a);
      trace('M1 -10l-3 2M5 -10l-2 2M12 10l-1 -2',null,'#c9996266',.98);
      end();
    }
    end();
    at(x,y,angle);
    for(let f of [-1,1]) {
      at(0,0,0,1,f);
      const wiggle=Math.sin(phase+f);
      trace('M-13 24Q-7 31 4 30Q19 28 28 18L17 6Q5 16 -8 10',
        shade(0,10,0,29,cream,light,fur),null);
      trace('M-13 29Q10 35 22 21M-9 10Q0 16 11 8',null,line,1);
      trace('M-9 23l6 1M-8 20l4 1M2 26l5 -2',null,shade1,.9);
      foot(22+f*3+wiggle*1.3+kick*4,16+f*1.4+kick*3,Math.PI*.59+wiggle*.07,f,true);
      end();
    }
    end();
  }
  function pillow(p) {
    at(0,1,.047*Math.sin(p*57+.4));
    ground(-1,30,56,19);ground(-1,36,49,13,'#815c3052');
    const path=trace('M-40 -27Q-46 -42 -33 -39C-18 -34 13 -36 33 -39Q46 -42 40 -27Q36 -2 41 27Q46 43 32 38Q10 35 -30 38Q-46 43 -41 29Q-36 -1 -40 -27Z',
      soft(-9,-9,60,'#e7edcf','#dce6c1','#b7c99f','#91ac81'));
    at(0,0);c.clip(path);
    for(let j=-3;j<=3;j++){
      at(j*13,0);trace('M0 -40Q-4 2 0 41',null,'#f6f2c93d',5);end();
    }
    ground(0,2,18,10,'#8390619c');
    trace('M-36 25Q-37 37 -25 33Q1 31 27 33Q38 34 35 24',null,'#75895766',3.5);
    at(0,-.4,0,.85,.84);paint(path,null,'#879f70',1.28);end();
    at(0,-1.7,0,.85,.84);c.setLineDash([4,4]);paint(path,null,'#fff8d8',1.9);end();
    for(let j=0;j<4;j++){
      at(0,0,j*Math.PI/2);
      trace('M27 23L40 37L31 31M19 15L26 20M6 4L14 11M32 7L34 13',null,'#849b7090',.9);
      trace('M18 17L27 24M1 3L10 11',null,'#fcffdfac',1.3);
      end();
    }
    end();
    pencil(path,'#788760',1.16);
    oval(0,0,5,4.5,'#c5d09e','#91a070',1.08);
    trace('M-1 -1L1 1M-1 1L1 -1',null,'#8f976d',.86);
    end();
  }
  function quilt(w,h) {
    box(-14,-8,w+28,h+28,27,'#9d613d23');
    box(-14,-10,w+28,h+27,27,shade(0,0,0,h,'#edc294','#dca274','#cf9161'),'#9d6947',1.4);
    const welt=box(-14,-14,w+28,h+27,26,shade(0,0,0,h,'#f8d7ab','#f0bc8b','#efbd8a'));
    pencil(welt,'#ad764d',1.16);
    box(-11,-11,w+22,h+22,23,null,'#ffe8bd',1.5);
    at(0,0);c.setLineDash([4,4]);box(-8,-8,w+16,h+16,20,null,'#bc8258',1);end();
    box(-4,-4,w+8,h+8,17,'#e1bf93','#c39361',1);
    for(let y=0;y<h;y+=100)for(let x=0;x<w;x+=100) {
      at(x,y);
      box(.3,.4,99.6,99.3,10,shade(0,1,7,100,'#f7e3c3','#fff8e7','#fff8e8','#fff4db','#efdbb6'));
      box(2,2,95,95,9,null,'#fff9e8',1.4);
      ground(50,50,61,60,'#fffdf396');
      trace('M9 0L2 6L11 3M95 91L100 97L96 98L95 94M94 6L99 2M6 95L2 98',null,'#dfbf8c70',.86);
      end();
    }
    for(let x=100;x<w;x+=100) {
      at(x,0);c.setLineDash([4,3]);c.beginPath();c.moveTo(0,1);c.lineTo(0,h-1);
      c.strokeStyle='#cfa771';c.lineWidth=1.04;c.stroke();end();
    }
    for(let y=100;y<h;y+=100){
      at(0,y);c.setLineDash([4,3]);c.beginPath();c.moveTo(1,0);c.lineTo(w-1,0);
      c.strokeStyle='#cfa771';c.lineWidth=1.04;c.stroke();end();
    }
    box(-2,-2,w+4,h+4,14,null,'#c69a64',1);
  }
  function bridge(){
    box(-39,-39,78,81,9,'#8e633e45');
    box(-39,-41,78,80,9,shade(0,-41,0,39,'#e1d2b3','#fff4dd','#eed8b2','#ffefd4','#e1cba6'),'#9c7a55',1.2);
    for(let f of [-1,1]) {
      at(0,0,0,f,1);
      trace('M29 -41V39L38 34V-34Z','#81baba','#567f7d',1.15);
      c.setLineDash([3,3]);trace('M33 -37V36',null,'#f7f1cd',1.6);
      trace('M-25 32H24',null,'#ad8c5e',1);end();
    }
  }
  function turn(d) {
    at(0,0,d*Math.PI/2);
    const patch=box(-21,-21,42,42,10,'#ffe4a5','#b7864c',1.25);
    at(0,0,0,.87);c.setLineDash([3,3]);paint(patch,null,'#d59d5e',1.2);end();
    trace('M-11 0L10 0M1 -10L11 0L1 10',null,'#a85f2b',4.8);end();
  }
  function arrow(d,muted=false,selected=false,scale=1) {
    at(0,0,d*Math.PI/2,scale);
    const shape=trace('M-15 -4Q-17 -1 -15 4L2 4L2 11Q2 15 5 13L18 1Q19 0 18 -1L5 -13Q2 -15 2 -11L2 -4Z');
    paint(shape,null,'#fff9e9',6.2);
    paint(shape,muted?'#ca8271':selected?'#f1aa41':'#528467',muted?'#a35b48':selected?'#a65921':'#345d49',1.35);
    trace('M-12 -2H4V-8',null,'#fffbe887',1.15);
    end();
  }
  function spark(r=1) {
    at(0,0,0,r);trace('M0 -11Q1 -1 8 0Q1 1 0 11Q-1 1 -8 0Q-1 -1 0 -11Z','#ffdc7d','#c47f3a',.9);end();
  }
  return {set,at,end,box,oval,ground,paint,trace,texture,coats,quilt,pillow,bridge,turn,arrow,pad,body,kitten,spark,spine};
})();
