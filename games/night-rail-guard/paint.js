/* All illustrations use local coordinates: the rail head or the road is y=0. */
(() => {
  'use strict';
  const R=NightRail, ink='#634532', metal='#424952', light='#fff4cb';
  const laneColors=['#b95839','#387c75','#5468a1'];
  let c;
  function pen(ctx) {
    c=ctx;
    c.lineCap='round'; c.lineJoin='round';
  }
  function at(x,y,s,angle,fn) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(s,s); fn(); c.restore();
  }
  function fill(path,f,b=ink,w=1.4) {
    if (f) { c.fillStyle=f; c.fill(path); }
    if (b) { c.strokeStyle=b; c.lineWidth=w; c.stroke(path); }
  }
  const paths=new Map();
  function p(d,f,b,w) {
    let path=paths.get(d);
    if (!path) { path=new Path2D(d); if(paths.size<650)paths.set(d,path); }
    fill(path,f,b,w);
  }
  function line(d,b=ink,w=1.4) {p(d,null,b,w);}
  function dot(x,y,r,f,b=ink,w=1.4,h=r) {
    const a=new Path2D(); a.ellipse(x,y,r,h,0,0,Math.PI*2); fill(a,f,b,w);
  }
  function box(x,y,a,h,r,f,b=ink,w=1.4) {
    const k=new Path2D(); k.roundRect(x,y,a,h,r); fill(k,f,b,w);
  }
  function grad(a,b,...cols) {
    const g=c.createLinearGradient(0,a,0,b);
    cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));
    return g;
  }
  function glow(x,y,r,clr) {
    const g=c.createRadialGradient(x,y,1,x,y,r);
    g.addColorStop(0,clr); g.addColorStop(1,'#ffd26c00');
    dot(x,y,r,g,null);
  }
  function shade(x,y,w,h=5) {
    dot(x,y,w,'#70442112',null,0,h);
    dot(x,y,w*.82,'#5633211c',null,0,h*.58);
  }
  function label(str,x,y,size,color,max=160,font='sans-serif') {
    c.font='bold '+size+'px '+font; c.textAlign='center'; c.textBaseline='middle';
    c.fillStyle=color; c.fillText(str,x,y,max);
  }
  function star(x,y,s,a=0,face='#ffe080') {
    at(x,y,s,a,()=>p('M0 -10 Q1 -10 3 -4 L9 -3 Q11 -3 9 -1 L5 3 L6 9 Q6 10 4 9 L0 6 L-5 9 Q-7 10 -6 7 L-5 2 L-10 -2 Q-11 -4 -7 -4 L-3 -4 Z',face,'#ac662b',1.2));
  }
  function wheel(x,y,r,a,clr) {
    at(x,y,r/12,a,()=>{
      dot(0,0,12,metal,ink,1.6);
      dot(0,0,9.9,clr,light,.9);
      dot(0,0,7.6,'#703b30',ink,1);
      for(let i=0;i<6;i++)at(0,0,1,i*Math.PI/3,()=>line('M0 1L0 8','#db9856',1.8));
      dot(0,0,3.3,'#ffc875',ink,1);
      dot(-.7,-1,1,light,null);
    });
  }
  function cat() {
    p('M-16 0Q-18 -5 -15 -11L-16 -20Q-16 -23 -12 -21L-6 -17Q0 -19 6 -17L13 -21Q16 -22 15 -17L14 -11Q19 -2 12 2Q5 6 -7 4Z',grad(-20,4,'#fff8de','#f8d49e'));
    p('M-14 -19L-9 -16L-14 -14 M10 -16L13 -19L13 -14','#ec9479',null);
    p('M-15 -11Q-8 -12 -6 -17Q-3 -18 0 -17Q-1 -12 -4 -10Q-8 -7 -16 -7Z','#e59953',null);
    line('M-13 -5L-19 -7M-13 -3L-20 -3M13 -5L19 -7M13 -3L20 -4','#805036',.9);
    for(const x of [-5,9]){
      dot(x,-7,1.6,'#472c21',null,0,2.3);
      dot(x-.4,-8,.56,'white',null);
      dot(x<0?-9:12,-3.4,2.5,'#ed957c',null,0,1.5);
    }
    p('M0 -5Q2 -7 4 -5L2 -3Z','#864531',null);
    line('M2 -4Q1 -1 -1 -2M2 -4Q3 -1 5 -2',ink,.95);
    p('M-11 -18Q-15 -24 -10 -26Q0 -30 10 -25Q13 -23 9 -18Z',grad(-27,-17,'#769aab','#384f61'),metal,1.25);
    p('M-9 -19Q3 -22 15 -18Q16 -16 8 -15Q1 -18 -8 -16Z','#394451',ink,1);
    dot(2,-22,2.4,'#ffca67',ink,.8);
  }
  function engine(type=0,phase=0,recoil=0) {
    const [rim,paint,dark]=[['#9fcac0','#428e87','#295d59'],['#9caeba','#616f8a','#40495e'],['#f2c568','#d48c36','#955134']][type];
    const red=grad(-75,-60,'#ffb36d','#df6241','#b44633');
    const brass=grad(-60,-21,'#fff0ac','#ffc363','#cd7e3a');
    const boiler=grad(-49,-18,rim,paint,dark);
    // Pilot, chassis, steps and drive rods
    p('M31 -20L51 -21L62 -5Q62 -2 58 -2L39 -3Z','#ca5236',ink,1.8);
    line('M47 -14L52 -5M52 -15L57 -5','#ffd384',1.9);
    box(-55,-18,107,9,3,metal);
    box(-60,-17,10,5,2,'#916348');
    box(-51,-26,103,10,3,'#e26b42');
    box(-54,-24,110,5,2,'#ffc871');
    for(const x of [-45,-15,16,47])dot(x,-21.4,1.1,ink,null);
    wheel(-36,-12,12,phase,'#da6641');
    wheel(-5,-14,15,phase,'#e37945');
    wheel(30,-11,11,phase,'#cd6740');
    at(4*Math.cos(phase),4*Math.sin(phase),1,0,()=>{
      p('M-37 -14L-5 -16L31 -13Q35 -10 30 -8L-5 -11L-37 -9Q-41 -11 -37 -14Z','#e7c9a4',ink,1.2);
      for(const x of [-36,-5,30])dot(x,x===-5?-13:-11,1.6,'#8c6250',ink,.7);
    });
    // Cab and driver
    p('M-49 -25L-50 -65L-10 -66L-7 -24Z',grad(-62,-24,rim,paint,dark),ink,1.9);
    box(-46,-63,34,26,5,'#644537','#ffc170',1.7);
    at(-30,-42,.92,0,cat);
    box(-49,-39,40,4,2,'#ffcf7c',ink,1);
    for(const x of [-38,-24])dot(x,-38,3.2,'#ffe6bc',ink,.8,2.15);
    p('M-55 -64Q-58 -66 -54 -70Q-36 -76 -10 -72Q-4 -71 -3 -65L-4 -63Q-35 -65 -55 -62Z',red,ink,1.8);
    line('M-51 -68 Q-34 -73 -15 -70','#ffcb90',1.4);
    line('M-42 -32L-42 -28L-21 -28L-21 -32',rim,1);
    // Whistle and flared chimney
    box(-2,-58,7,15,2,brass);
    box(-4,-59,11,4,2,'#b85738');
    p('M17 -45L15 -57L10 -66Q9 -69 13 -70L33 -70Q37 -70 36 -66L30 -56L29 -43Z',grad(-70,-44,'#6b7475','#394c50','#587076'),ink,1.7);
    box(10,-71,27,5,2,'#ed9558');
    box(14,-59,18,4,1.5,brass,ink,1);
    line('M14 -69L22 -69M18 -64L19 -61','#ffefbb',1.3);
    // Gun, water tank, hoops and headlight
    at(-recoil*6,0,1,0,()=>{
      const r=type===1?3:0;
      box(36,-45-r,29,14+2*r,3,grad(-46-r,-30+r,'#9faca3','#58666b','#344349'),ink,1.9);
      box(57,-47-r,9,18+r*2,3,'#cb7a3d',ink,1.5);
      line('M60 -44L60 -39','#ffe7a5',2);
      dot(66,-38,2.6,'#3d3430',ink,1,6+r);
    });
    box(-12,-49,58,26,9,boiler,ink,1.9);
    for(const x of [-7,32]) {
      p('M'+x+' -49q-4 12 0 26h5q-3 -14 0 -26Z',brass,ink,1.2);
    }
    line('M2 -45L26 -45M39 -44Q42 -42 42 -40',rim,1.5);
    dot(14,-36,9,dark,'#facc74',1.2);
    star(14,-36,.66);
    dot(48,-26,5.5,'#ffa438',ink,1.3);
    glow(49,-26,16,'#ffcf52d9');
    dot(49,-26,3.9,'#ffffc6',null);
    if(type===2)line('M-50 -26L-41 -33L-35 -26L-29 -33L-22 -26','#ffedb6',1.6);
    if(type===1)box(-44,-33,22,5,1,'#a0b6c2',metal,1);
  }
  function cargo(id) {
    switch(id) {
      case 0:
        line('M0 -8L-7 1M0 -8L6 1',ink,3);
        at(0,-10,1,-.38,()=>{
          box(-16,-3,17,7,1.6,'#647b77');
          box(-7,-5,17,10,2,'#f2b954');
          box(6,-7,8,14,2,'#bf7943');
          dot(14,0,3,'#8dc8d4',ink,1.2,6.4);
          line('M-3 -3L4 -3M14 -4L13 -2',light,1.5);
        }); break;
      case 1:
        for(const [x,y] of [[-9,-5],[9,-6],[0,-10]])at(x,y,1,.3,()=>{
          p('M-6 8L-5 -8L0 -14L5 -8L6 8Z','#e87843');
          box(-5,-4,10,5,1,'#ffcd63',ink,1);
        }); break;
      case 2:
        at(0,-10,1,.1,()=>{
          dot(0,0,13,'#87c4d9','#476676');
          for(let j=0;j<6;j++)at(0,0,1,j*Math.PI/3,()=>line('M0 0V-10M-3 -7L0 -5L3 -7','#fff',1.5));
        }); break;
      case 3:
        p('M-12 -2Q-17 -10 -8 -13L-4 -20L1 -15L7 -20L8 -13Q15 -11 12 -2Z','#dc7750');
        line('M-2 -8H3M0 -11V-5',light,2); break;
      case 4:
        dot(0,-10,13,'#f0b958');
        p('M2 -21L-9 -8L-2 -8L-4 1L8 -13L2 -13Z','#ffface','#995638',1);
    }
  }
  function wagon(id,phase=0) {
    box(-27,-14,54,5,1.4,metal);
    wheel(-11,-7,7,phase,'#bf6040'); wheel(11,-7,7,phase,'#bf6040');
    at(0,-24,1,0,()=>cargo(id));
    p('M-22 -27L22 -27L19 -12L-19 -12Z',grad(-27,-12,'#efb670','#bd693f'));
    box(-23,-28,46,4,1.8,'#ffe09a');
    for(const x of [-14,14])box(x-2,-26,4,13,.7,'#e9b77b',ink,.8);
    line('M-9 -20H2M-3 -16L10 -17','#9c5739',1);
  }
  function puff() {
    p('M-13 5Q-21 6 -19 -2Q-18 -8 -12 -7Q-11 -15 -2 -12Q3 -11 4 -6Q12 -9 14 -4Q20 3 12 7Q7 11 2 7Q-7 11 -13 5Z',grad(-10,10,'#fffef1','#ebe0c9'),'#b18c68',1);
    line('M-14 2Q-12 5 -8 4M4 5Q8 6 10 4','#dfcdb4',1);
  }
  function sprite(kind,walk=0,hot=false,ice=false,flash=false) {
    const armor=kind==='a', bat=kind==='f', king=kind==='k', tiny=kind==='m';
    const edge=ice?'#417d99':'#44383a';
    const body=flash?'#efb098':grad(-39,0,ice?'#a7dce4':hot?'#e37356':bat?'#997997':tiny?'#7f978f':'#7b8894',ice?'#6995b9':hot?'#9e4354':bat?'#69536f':'#475367','#363545');
    for(const i of [-1,1])at(i*10,-3+Math.sin(walk)*i*2,1,.26*i,()=>dot(0,0,5.4,'#5a4950',edge,1.5,3.5));
    if(bat) {
      at(15,-22,1,Math.sin(walk)*.5,()=>p('M-4 3Q6 -17 21 -12Q12 -8 18 -1Q9 -4 9 4Q3 0 0 9Z','#ad7582',edge));
      p('M-9 -28Q-28 -48 -25 -29Q-23 -22 -15 -20Z','#936a81',edge);
    }
    p('M-20 -13Q-23 -26 -15 -31L-18 -40Q-9 -39 -6 -34Q-3 -38 0 -39L1 -35Q8 -36 14 -31L21 -35L19 -26Q25 -22 20 -11L24 -8Q22 -6 17 -6Q13 0 4 -1Q-4 2 -13 -3L-19 -3L-17 -7Q-25 -7 -24 -10Z',body,edge,1.6);
    line('M10 -29L13 -26M15 -24L16 -21M-14 -27L-10 -31','#fff5d54f',1.5);
    if (bat) p('M0 -29Q-3 -53 7 -46Q14 -40 8 -31Z','#b57989',edge);
    for(const x of [-13,2]) {
      dot(x,-18,4.3,'#fff1c7',edge,1,5.6);
      dot(x-1.2,-18,2.4,edge,null,0,3.5);
      dot(x-2,-20,.9,'white',null);
      dot(x<0?-17:8,-12,2.8,'#f28e71',null,0,1.5);
    }
    line('M-8 -9Q-5 -12 -3 -9','#ffefbb',1.2);
    if (armor || king) line('M-18 -24L-9 -21M-2 -21L7 -24',edge,2);
    if(armor) {
      p('M-21 -26Q-20 -44 0 -45Q19 -45 21 -25L19 -20L12 -21L10 -26L-10 -28Z',grad(-45,-22,'#d0d6c9','#879b9a','#65767c'),edge,1.5);
      p('M-7 -45Q-13 -40 -13 -27L-7 -27Q-7 -38 0 -45Z','#f6c674',edge,1.1);
      line('M-23 -26Q-6 -30 15 -25',edge,2.8);
      dot(13,-29,2,'#ffd981',edge,1);
    }
    if(king) {
      p('M-14 -30L-19 -46L-7 -40L-3 -51L6 -41L16 -46L12 -30Z',grad(-51,-30,'#fff2a2','#f7ae45'),'#703d2a');
      dot(-2,-37,3,'#cc4b38',ink,1);
      line('M-12 -32L10 -32','#ffe585',1.8);
      p('M7 -2Q18 -6 20 -16Q25 -12 34 -4L28 -5L29 0Q19 -5 12 0Z','#c55840',edge);
    }
  }
  function rail(points,dim=false) {
    const sides=[new Path2D(),new Path2D()];
    let prev=-10;
    for (let i=0;i<points.length;i++){
      const [x,y]=points[i], [x1,y1]=points[i+1]||points[i], [x0,y0]=points[i-1]||points[0];
      const a=Math.atan2(y1-y0,x1-x0), dx=Math.sin(a),dy=-Math.cos(a);
      if (i-prev>=10) {
        at(x,y,1,a,()=>box(-2,-10,4.5,20,1,dim?'#dbc8ae':'#c6976b',dim?'#bca688':'#89694c',1));
        prev=i;
      }
      sides.forEach((l,j)=>{const r=j?6:-6; l[i?'lineTo':'moveTo'](x+r*dx,y+r*dy);});
    }
    sides.forEach(l=>{
      fill(l,null,dim?'#b0a693':'#756859',3.5);
      fill(l,null,dim?'#eee2c9':'#ddd6bd',1.55);
    });
  }
  function segment(x,y,u,v) {
    const len=Math.ceil(Math.hypot(x-u,y-v));
    return Array.from({length:len+1},(_,i)=>[x+(u-x)*i/len,y+(v-y)*i/len]);
  }
  function bend(x,y,dir) {
    return Array.from({length:62},(_,i)=>{
      const a=Math.PI*.5*i/61;
      return [x+39*(1-Math.cos(a)),y+dir*39*(1-Math.sin(a))];
    });
  }
  function cave() {
    shade(0,0,49,8);
    p('M-36 -4L-34 -22L-26 -48L-13 -53L-3 -62L11 -58L18 -48L27 -46L38 -28L42 -9L34 1Z',grad(-65,-3,'#d6cfb9','#a4ab99','#849488'),'#8a8069',1.6);
    p('M-29 -5L-26 -27Q-23 -46 -4 -45Q15 -46 22 -27L26 -4Z',grad(-44,-5,'#665e59','#494853','#807565'),'#716558',2);
    p('M-37 -3L-33 -22L-23 -20L-25 -4Z M-32 -24L-25 -42L-15 -36L-22 -21Z M-23 -43L-10 -50L-6 -39L-14 -36Z M-8 -51L9 -50L6 -39L-5 -39Z M11 -49L23 -41L15 -34L7 -38Z M24 -39L30 -22L20 -21L16 -33Z M31 -20L34 -4L23 -3L20 -19Z',grad(-50,0,'#eee2c7','#b7b79e'),'#88755e',1.3);
    line('M-28 -31L-24 -40L-20 -38 M-5 -48L5 -47M26 -17L29 -7','#fff3cd',1.8);
    p('M31 -2L35 -14L44 -10L48 0Z M-42 0L-39 -9L-32 -10L-28 -1Z','#b6af90','#96826d',1.2);
    line('M-20 -24L-17 -25M-21 -28L-16 -30M16 -46L21 -41M36 -9L40 -6','#a59373',1);
  }
  const X=255;
  const yAt=(h,l)=>h*(l+.715);
  const road=(s,l,d,h)=>yAt(h,l)-6+Math.sin(d/58+(l+s.n%4)*1.8)*Math.sin(Math.PI*d/R.nights[s.n].roads[l])*(11+s.n%4*2);
  function trail(s,l,h,end) {
    const a=new Path2D();
    for(let i=0;i<=end;i++)a[i?'lineTo':'moveTo'](X+i,road(s,l,i,h));
    return a;
  }
  function terrain(s,h){
    const bot=yAt(h,2),top=yAt(h,0);
    for(let l=0;l<3;l++) {
      const d=R.nights[s.n].roads[l], y=yAt(h,l), path=trail(s,l,h,d);
      fill(path,null,'#e6ceb0',49);
      fill(path,null,'#f3dfbd',46);
      fill(path,null,'#f7e6c9',39);
      for(let i=31;i<d-45;i+=35){
        const yy=road(s,l,i,h);
        at(X+i,yy,1,0,()=>{
          line('M-2 -15l5 -1m-15 31h4','#d8bb8e',1);
          dot(7,13,1.6,'#dbba91',null,0,.9);
        });
      }
      for(let i=d-65;i>48;i-=70)at(X+i,road(s,l,i,h),1,0,()=>line('M3 -6L-4 0L3 6','#ceae83',3));
      at(X+d+3,y-6,1,0,cave);
      // Last safe line
      at(X-4,y-6,1,0,()=>{
        box(-4,-29,8,58,3,'#fff8da','#a55b42',1.3);
        for(let i=-21;i<27;i+=12)at(0,i,1,0,()=>p('M-3 3V-2L3 -6V-1Z','#c15740',null));
      });
    }
    c.save(); c.globalAlpha=.81;
    rail(segment(32,top+38,32,bot-38),true);
    rail(segment(106,top+37,106,bot-37));
    for(let l=0;l<3;l++){
      const y=yAt(h,l);
      for(const sign of [-1,1]) {
        if (l+sign<0 || l+sign>2) continue;
        rail(bend(32,y,sign),true);
        rail(bend(106,y,sign));
      }
      rail(segment(19,y,230,y));
      box(225,y-15,7,25,1.5,'#a36c51');
      box(220,y-16,17,5,2,'#cd6947');
    }
    c.restore();
  }
  function signal(active,alert,anim) {
    box(-3,-39,6,44,2,'#c18f5c');
    box(-8,-2,16,5,2,metal);
    box(-10,-52,20,28,9,'#6f6555');
    const color=active?'#79d69c':alert?'#ffb744':'#bd6148';
    if (active||alert)glow(0,-39,25,active?'#a1f596bd':'#ffbd45a3');
    dot(0,-39,7+anim,color);
    dot(-2,-41,2.6,light,null);
    line('M-10 -49L10 -49',ink,3);
  }
  function station(s,l,h,t,now,reduced) {
    const y=yAt(h,l), active=!s.move&&s.lane===l, selected=active||s.move?.to===l;
    const dist=R.nights[s.n].roads[l], pulse=reduced?0:Math.sin(now/240);
    const danger=s.units.some(u=>u.lane===l && u.d/R.types[u.kind].speed<2.7);
    const upcoming=R.wave(s).list.slice(s.cursor).find(u=>u.lane===l);
    const color=laneColors[l], first=upcoming && upcoming.at<=s.time+175;
    if (selected) {
      const end=Math.min(dist,R.range(s)), path=trail(s,l,h,end);
      const highlight=active?'#ffd45873':'#9ac1b866';
      c.save();
      fill(path,null,highlight,39);
      c.setLineDash([7,6]);
      c.translate(0,-19); fill(path,null,active?'#c78b36':'#41776d',1.8);
      c.translate(0,38); fill(path,null,active?'#c78b36':'#41776d',1.8);
      c.restore();
      if (dist-end>8)at(X+end,road(s,l,end,h),1,0,()=>{
        line('M0 -20V20','#b77332',2.3);
        p('M-6 -24H6L0 -16Z M-6 24H6L0 16Z','#b77332',null);
      });
    }
    if (s.brakes[l]>s.time) {
      c.save(); c.setLineDash([6,7]); fill(trail(s,l,h,dist-22),null,'#608f80ad',6);c.restore();
    }
    if(s.traps[l])at(X+92,road(s,l,92,h)+8,1.1,0,()=>cargo(3));
    at(230,y-8,1,0,()=>{
      if(active)box(-3,-40,6,40,2,'#af8a5d');
      at(0,active?-26:0,1,0,()=>signal(active,danger||!!first,danger?pulse:0));
    });
    // Numbered enamel station board
    const cy=h*l+Math.min(40,h*.2);
    at(62,cy,1,0,()=>{
      box(-54,-18,108,39,10,'#88624629',null);
      box(-54,-20,108,39,10,selected?color:'#fff7df',color,2);
      dot(-32,-.5,14,selected?'#fff8e3':color,null);
      label(l+1,-32,0,22,selected?color:'#fff8e3');
      label(t('lane'+l),15,0,22,selected?'#fff8e3':color,60);
    });
    if(!selected&&!s.move) {
      at(158,cy,1,0,()=>{
        const dir=l>s.lane?1:-1;
        const time=Math.ceil(R.transit(s,l)/5)/10;
        const color=s.repair?'#ae4e34':'#74614c';
        at(-23,0,1,dir*.65,()=>line('M-9 0L6 0L0 -6M6 0L0 6',color,2.6));
        label(time+'s',16,1,20,color,55);
      });
    }
    if(danger||first||s.status==='ready'&&upcoming) {
      const sec=upcoming?Math.ceil((upcoming.at-s.time)/50):0;
      const msg=danger?'!':sec?sec+'s':'0s';
      at(X+dist-40,Math.max(h*l+16,y-(s.status==='ready'&&upcoming?.kind==='k'?85:74)),1,0,()=>{
        box(-22,-14,44,27,12,danger?'#b8432f':color,null);
        label(msg,0,1,18,'#fff9e5');
      });
    }
    if(danger)glow(X,y-12,49,'#ff514970');
    if (upcoming&&s.status==='ready') {
      const kind=upcoming.kind;
      at(X+dist-32,y-4,kind==='k'?1.18:.9,0,()=>sprite(kind));
    }
    if (s.move && s.lane!==l && s.move.to!==l && R.progress(s)>.35 && R.progress(s)<.65) {
      at(229,y-76,1,s.move.to>s.lane?Math.PI:0,()=>line('M-13 -3L0 -12L13 -3M-12 -13L0 -22L12 -13','#b77628',3));
    }
  }
  function aim(s,u,h) {
    const lift=u.kind==='f'?15:0;
    const half=u.kind==='k'?37:u.kind==='m'?14:22;
    return {x:X+u.d, y:road(s,u.lane,u.d,h)+5+((u.id%2)*2-1)*6-half-lift, half};
  }
  function pick(canvas,s,e) {
    const box=canvas.getBoundingClientRect(), scale=640/box.width;
    const x=(e.clientX-box.left)*scale,y=(e.clientY-box.top)*scale;
    let dist=Infinity, target=null;
    for(const u of R.candidates(s)) {
      const a=aim(s,u,box.height*scale/3);
      const d=Math.hypot(x-a.x,y-a.y);
      if(d<=Math.max(a.half+10,22*scale)&&d<dist) {
        target=u.id;
        dist=d;
      }
    }
    return target;
  }
  function reticle(s,u,h) {
    const a=aim(s,u,h);
    const active=!s.move && u.d<=R.range(s);
    at(a.x,a.y,(a.half+9)/30,0,()=>{
      const marks='M-31 -16V-28H-19M19 -28H31V-16M31 16V28H19M-19 28H-31V16';
      line(marks,light,7);
      line(marks,active?'#b53220':'#486278',3);
      p('M-8 32L0 23L8 32Z',active?'#fb6845':'#91cad4',ink,1.5);
    });
  }
  function unit(s,u,h,reduced) {
    const {kind,lane,d}=u, king=kind==='k', width=king?63:33;
    const walk=reduced?0:(s.time-u.born)/3;
    const bat=kind==='f',hot=king && u.hp<=32, frosty=u.ice>s.time || s.brakes[lane]>s.time;
    const x=X+d,y=road(s,lane,d,h)+5+((u.id%2)*2-1)*6;
    const scale=king?1.19:kind==='a'?.96:kind==='m'?.62:.86;
    const lift=bat?15:0;
    const bob=reduced?0:Math.abs(Math.sin(walk))*(bat?7:3);
    shade(x,y,21*scale);
    at(x,y-lift-bob,scale,reduced?0:Math.cos(walk)*.055,()=>sprite(kind,walk,hot,frosty,u.hit&&s.time-u.hit<5));
    if(kind!=='m')at(x,y-lift-53*scale-(king?12:0),1,0,()=>{
      box(-width/2,-3,width,6,3,'#fff9e8',ink,1);
      box(-width/2,-3,Math.max(1,width*u.hp/R.types[kind].hp),6,3,frosty?'#66b2c4':hot?'#e85236':'#b85139',null);
    });
  }
  function train(s,h,now,reduced) {
    const m=s.move, u=R.progress(s), a=yAt(h,s.lane);
    const dip= m?Math.sin(u*Math.PI):0, wheelAngle=m?(u*17*Math.sign(m.to-s.lane)):0;
    const y=m?a+(m.to-s.lane)*h*(u*u*(3-2*u)):a;
    const x=175-dip*(m?.repair?128:69);
    const scale=1-dip*(m?.repair ? .29 : .15);
    const tilt=m&&!reduced?Math.sin(u*Math.PI*2)*.19*Math.sign(m.to-s.lane):0;
    const wait=m?.repair&&u===.5;
    if(m) {
      const sign=Math.sign(m.to-s.lane);
      c.save(); c.setLineDash([7,6]); c.lineDashOffset=-s.time%13;
      const r=m.repair?32:106;
      const path=new Path2D(); path.moveTo(180,a);
      path.bezierCurveTo(r,a,r,a,r,a+sign*52);
      path.lineTo(r,yAt(h,m.to)-sign*52);
      path.quadraticCurveTo(r,yAt(h,m.to),175,yAt(h,m.to));
      fill(path,null,'#36887b',4); c.restore();
      if(wait) {
        at(x+23,y-76,1,0,()=>{dot(0,0,15,'#52806a',light,2); label('+',0,0,26,'#fff');});
      }
    }
    const recent=s.bullets.at(-1);
    const age=recent?s.time-recent.start:100;
    const recoil=reduced?0:Math.max(0,1-age/8);
    if(!reduced)for(let i=0;i<3;i++) {
      const k=(now/2100+i/3)%1;
      c.save(); c.globalAlpha=.86*(1-k);
      at(x+scale*23-k*36,y-scale*74-42*k,.32+k*.62,.2,()=>puff());
      c.restore();
    }
    // Cars swing in behind the cab at the two turnouts.
    for (let i=2;i>0;i--) {
      const off=i===1?82:133;
      const dx=off*scale*(1-dip),dy=m?-Math.sign(m.to-s.lane)*dip*off*.71:0;
      const wx=x-dx, wy=y+dy;
      shade(wx,wy,19);
      at(wx,wy,scale,tilt+(m?Math.sign(m.to-s.lane)*dip*1.13:0),()=>wagon(s.kit[i],wheelAngle));
    }
    shade(x,y,61*scale);
    at(x,y,scale,tilt,()=>engine(s.kit[0],wheelAngle,recoil));
    if (age<6) {
      glow(x+71,y-38,37,'#ffcf47ad');
      at(x+69,y-38,1-age*.11,0,()=>p('M0 -4L16 -14L14 -5L26 -1L15 4L19 14L0 4Z','#fff4a4','#e79633',1.4));
    }
  }
  function sparks(s,h,fx) {
    for(const b of s.bullets) {
      const u=s.units.find(q=>q.id===b.id);
      if(!u)continue;
      const k=(s.time-b.start)/(b.due-b.start), y=yAt(h,b.lane)-38;
      const tx=X+u.d, ty=road(s,u.lane,u.d,h)-16;
      const x=244+(tx-244)*k, by=y+(ty-y)*k-Math.sin(k*3.14)*16;
      glow(x,by,28,'#ffd13ed6');
      at(x,by,1,0,()=>line('M-35 0H-4','#fcaa30',4));
      star(x,by,s.kit[0]===1?1.23:.9,k*5);
    }
    for(const f of fx) {
      const k=(s.time-f.born)/f.life;
      c.save(); c.globalAlpha=Math.max(0,1-k*k);
      const x=X+f.d,y=road(s,f.lane,f.d,h)-19;
      if(f.name==='leak'||f.name==='repair'){
        at(x,y-40*k,1,0,()=>{dot(0,0,20,f.name==='leak'?'#b8452f':'#47815b',light,1.8);label(f.value,0,1,23,'#fff');});
      }else {
        const big=f.name==='kill'||f.name==='trap';
        if(big)at(x,y-10*k,.75+k*.45,.2,()=>puff());
        for(let j=0;j<(big?6:3);j++){
          const a=j*2.4,r=(10+k*30)*(big?1.3:.7);
          star(x+Math.cos(a)*r,y+Math.sin(a)*r-10*k,.59-k*.35,a+k);
        }
      }
      c.restore();
    }
  }
  let land,cacheKey;
  function board(canvas,s,t,now,reduced,fx) {
    const scale=canvas.width/640,h=canvas.height/scale/3;
    const key=[canvas.width,canvas.height,s.n].join('/');
    if(cacheKey!==key) {
      land=document.createElement('canvas');
      land.width=canvas.width; land.height=canvas.height;
      pen(land.getContext('2d')); c.scale(scale,scale); terrain(s,h);
      cacheKey=key;
    }
    pen(canvas.getContext('2d')); c.setTransform(scale,0,0,scale,0,0);
    c.clearRect(0,0,640,3*h);
    c.drawImage(land,0,0,640,3*h);
    for(let l=0;l<3;l++)station(s,l,h,t,now,reduced);
    s.units.slice().sort((a,b)=>b.d-a.d).forEach(u=>unit(s,u,h,reduced));
    const target=s.units.find(u=>u.id===s.focus);
    if(target)reticle(s,target,h);
    train(s,h,now,reduced);
    sparks(s,h,fx);
  }
  function icon(canvas,name) {
    pen(canvas.getContext('2d'));
    c.clearRect(0,0,canvas.width,canvas.height);
    const h=canvas.height,w=canvas.width,n=Number(name[1]);
    if(name[0]==='e')at(w*.48,h*.79,Math.min(w/132,h/97),0,()=>engine(n));
    else if(name[0]==='w')at(w*.5,h*.95,Math.min(w/54,h/53),0,()=>wagon(n));
    else if(name==='star')star(w/2,h/2,w/24);
    else at(w*.5,h*.87,Math.min(w/59,h/54),0,()=>sprite(name));
  }
  window.RailArt={board,pick,icon,pen,at,engine,wagon,puff,star,sprite,rail,segment,bend,glow,shade,line,p,laneColors};
})();
