// Drawings share a 720 unit astrolabe. Small drawings are also used in the
// forecast strip, workshop and field guide. No bitmap sprite dependencies.
(() => {
  'use strict';
  const E=Starhold, pi=Math.PI, tau=2*pi;
  const ink='#594b43', gold='#a36838', teal='#31596a', wine='#88493a';
  let p;
  function at(x,y,angle,size,paint) {
    p.save(); p.translate(x,y); p.rotate(angle); p.scale(size,size);
    paint(); p.restore();
  }
  function coat(shape,fill,line,w=1.7) {
    if(fill){p.fillStyle=fill; p.fill(shape);}
    if(line){p.strokeStyle=line;p.lineWidth=w;p.stroke(shape);}
  }
  const path=(d,...a)=>coat(new Path2D(d),...a);
  function oval(x,y,rx,ry,...a){
    const d=new Path2D(); d.ellipse(x,y,rx,ry,0,0,tau); coat(d,...a);
  }
  const dot=(x,y,r,...a)=>oval(x,y,r,r,...a);
  function arc(x,y,r,start,end,line,w=1.6){
    p.beginPath(); p.arc(x,y,r,start,end); p.strokeStyle=line;p.lineWidth=w;p.stroke();
  }
  function grad(y1,y2,...colors){
    const g=p.createLinearGradient(-5,y1,5,y2);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    return g;
  }
  const brass=(y=-20,z=20)=>grad(y,z,'#ffdfa0','#efb461','#ce8644');
  const sky=(y=-20,z=20)=>grad(y,z,'#a3d1cd','#5f98a2','#43667a');
  function star(x,y,r,fill,line,w=1.45,n=4){
    const d=new Path2D();
    for(let i=0;i<2*n;i++){
      const a=i*pi/n,b=i%2?r*(n===4?.31:.51):r;
      d.lineTo(x+Math.sin(a)*b,y-Math.cos(a)*b);
    }
    d.closePath(); coat(d,fill,line,w);
  }
  function gear(r,depth,n,fill,line,w=1.7){
    const d=new Path2D();
    for(let i=0;i<n;i++)for(const [a,h] of [[-.5,0],[-.28,0],[-.23,.24],[-.21,.91],[-.17,1],[.17,1],[.21,.91],[.23,.24],[.28,0]]){
      const angle=(i+a)*tau/n;
      d.lineTo((r+h*depth)*Math.cos(angle),(r+h*depth)*Math.sin(angle));
    }
    d.closePath();coat(d,fill,line,w);
  }
  function screw(x,y,r){
    dot(x,y,r,'#fbe4af','#976533',1.3);
    at(x,y,0,r,()=>path('M-.43 .28L.45 -.32',null,'#956438',.34));
  }
  function wing(){
    path('M14 -5 Q26 -19 39 -14 Q35 -10 35 -4 Q28 -7 29 1 Q21 0 20 9 L13 6Z',
      grad(-15,6,'#baa4cb','#8e78a6'),'#594861',1.9);
    path('M17 0 Q23 -7 34 -12 M23 -5L27 -2',null,'#766283',1.2);
  }
  function beast(kind,flap=0,blink=false,mask=0){
    const b=kind==='b', f=kind==='f', h=kind==='h', t=kind==='t';
    const edge=f?'#883f37':h?'#354a60':'#52425f';
    for(const j of [-1,1]){
      p.save(); p.scale(j,1);
      if(f) {
        path('M13 -5 Q24 -8 35 -23 Q36 -9 29 -6 L36 -8 Q32 2 17 6Z',
          brass(-22,4),wine,1.8);
      } else if(h) {
        path('M13 1 L27 -13 L32 -6 L26 6 L28 12 L13 13Z',sky(),edge);
        path('M21 0L29 -7',null,'#d0e1cd');
      } else at(0,1,flap,1,wing);
      path('M6 -13 Q16 -28 21 -23 L19 -6Z',f?'#e99c64':b?'#a598ba':'#907ba0',edge,1.95);
      p.restore();
    }
    const body=f?grad(-17,20,'#ffbb83','#e77e59','#c7553a'):
      h?grad(-20,20,'#96bec9','#6587a4','#4e5b79'):
      grad(-23,22,'#b3a3cf','#84739e','#5b5074');
    path('M-20 -5 Q-19 -18 -2 -19 Q18 -21 21 -4 Q26 17 7 20 Q-24 24 -20 -5Z',body,edge,2);
    path('M-17 7 Q-21 -4 -10 -5 Q-2 -4 0 0 Q6 -6 12 -5 Q20 -3 17 7 Q15 16 1 17 Q-13 17 -17 7Z',
      grad(-6,18,'#fff2d3','#f5c8a4'),edge,1.5);
    if(h){
      path('M-24 -1 L-20 -16 Q0 -31 19 -17 L24 0 Q12 -5 0 3 Q-12 -5 -24 -1Z',sky(-18,6),edge,2);
      path('M-4 -22L-1 3L4 -1L5 -22Z',brass(-20,0),gold,1.1);
      screw(-16,-9,2.3);screw(16,-9,2.3);
    } else {
      star(0,-11,6,'#ffe293','#835a46',1.15);
      path('M-15 -10Q-13 -14 -9 -14',null,'#fff3dc99',2);
    }
    for(const j of [-1,1]){
      oval(j*9,5,2.45,blink?.8:3.75,'#483344');
      if(!blink)dot(j*9-.8,3.4,.85,'#fff');
      oval(j*13,9,2.6,1.5,'#eb9983');
      if(!blink)at(j*8,0,j*-.43,1,()=>path('M-3 0H3',null,'#553941',2));
    }
    if(b){
      path('M-12 10 L-7 12 L-4 10 L1 12 L6 10 L13 10 Q11 24 0 23 Q-10 23 -12 10Z','#864457',edge,1.4);
      path('M-11 11L-7 18L-4 11M4 11L7 18L11 11','#fff6d8',ink,1);
      path('M-13 -18L-18 -31L-6 -25L0 -36L7 -25L17 -32L13 -18Q0 -22 -13 -18Z',brass(-34,-16),gold);
      dot(0,-26,3,'#d9694a',wine,1.1);
    } else path('M-3 11Q0 7 3 11',null,'#6e4745',1.6);
    if(t){
      if(!(mask&1)){arc(0,0,25,-pi/2,pi/2,gold,6); arc(0,0,25,-pi/2,pi/2,'#ffca5b',3.3);}
      if(!(mask&2)){arc(0,0,25,pi/2,1.5*pi,teal,6); arc(0,0,25,pi/2,1.5*pi,'#91d6d2',3.3);}
    }
  }
  function city(hurt=false){
    oval(0,31,48,13,'#7349293b');
    path('M1 -35L1 -66',null,ink,2.25);
    path('M2 -63Q14 -69 23 -61L18 -58L22 -52Q11 -58 2 -53Z','#ec8761',wine,1.55);
    dot(1,-65,2.65,'#f8ca70',gold,1.3);
    path('M-22 -15L-21 22H23L21 -15Z',grad(-20,22,'#fff1c7','#e1b678'),ink,2);
    path('M-24 -17Q-24 -35 1 -48Q24 -34 24 -17Z',sky(-45,-17),teal,2.1);
    path('M-10 -17Q-10 -36 1 -46Q12 -35 11 -17 M-19 -22Q-17 -32 -7 -38',null,'#d8e8d6',1.65);
    path('M-26 -18Q-1 -22 26 -18V-12Q0 -16 -26 -12Z',brass(-18,-12),ink,1.75);
    dot(1,-46,4,'#efb144',gold,1.5);
    for(const j of [-1,1]) at(j*29,j>0?-2:1,0,1,()=>{
      path('M-11 -5H11V24L0 29L-11 24Z',grad(-3,25,'#f6dfb6','#e8b15e'),ink,1.9);
      path('M-15 -3Q-7 -15 0 -25Q7 -13 15 -4L15 -1H-15Z',grad(-24,0,'#f7ac6c','#ca6445'),wine,1.75);
      path('M-10 -6L-2 -17',null,'#ffdeb0',1.7);
      dot(0,-25,2.6,'#fec569',gold,1.5);
      path('M-3 13V6Q0 1 3 6V13Z','#4a6266',ink,1.3);
    });
    path('M-42 15L-35 18V13L-26 15V21L-18 22L-18 14H17L18 22L25 21V15L34 13V18L42 15V30Q0 52 -42 30Z',
      grad(17,41,'#fff1cf','#ddb67b'),ink,2);
    path('M-37 24L-27 27 M-31 26V31 M-20 34L-14 35 M26 27L37 24 M31 26V31 M15 35L22 34',null,'#b78553',1.2);
    path('M-8 39V27Q0 17 8 27V39Z',hurt?'#9b4942':'#4d6f77',ink,2);
    path('M0 27V39',null,'#a8c8c3',1.7);
    dot(0,4,19,brass(),ink,2.1);
    dot(0,4,15,'#fff8d9',gold,1.45);
    path('M0 -8V-6M12 4H10M0 16V14M-12 4H-10M-6 0L0 5L6 -3',null,ink,2);
    dot(0,4,2.35,'#dc8450',gold,1);
  }
  // Barrel points up. The little plinth and dial stay readable at phone scale.
  function cannon(type,rank=1,inner=false,dim=false){
    const cool=type===2, hot=type===1;
    const line=hot?wine:teal;
    const enamel=hot?grad(-44,12,'#f9bc78','#e68155','#b9513c'):
      cool?grad(-40,15,'#e0f8ee','#89c6c2','#47888e'):sky(-39,18);
    dot(0,5,27,'#76553542');
    dot(0,1,26,inner?sky():brass(),ink,2.3);
    dot(0,1,21,'#fae4b7',ink,1.7);
    if(hot) path('M-18 -38Q-23 -23 -14 0H14Q23 -23 18 -38Z',enamel,line,2.2);
    else path('M-11 -39L-15 1H15L11 -39Z',enamel,line,2.25);
    path('M-7 -34L-9 -16',null,'#fffbdc9c',3.3);
    at(0,-38,0,hot?1.32:1,()=>{
      path('M-15 -3Q0 -6 15 -3V4Q0 2 -15 4Z',brass(-4,4),ink,1.85);
      path('M-11 -1Q-7 -2 6 -2',null,'#ffedab',1.5);
    });
    path('M-16 -20L16 -20V-14H-16Z',brass(-20,-14),ink,1.5);
    for(const j of [-1,1]) {
      at(19*j,0,0,1,()=>{
        path('M-6 -8Q0 -14 6 -8V10Q0 14 -6 10Z',brass(-10,11),ink,1.7);screw(0,0,3);
      });
    }
    dot(0,1,17,enamel,line,2);
    arc(0,1,14,3.6,5.34,'#fffcd49e',2.2);
    if(cool)for(let i=0;i<3;i++)at(0,1,pi*i/3,1,()=>path('M-11 0H11M-6 0L-9 -3M6 0L9 3',null,'#f9fff2',2.25));
    else star(0,1,hot?12:13,'#ffe599',ink,1.5,hot?8:5);
    for(let k=0;k<rank;k++)dot(6*(k-(rank-1)/2),21,2.6,'#fffbd7',gold,1.05);
    if(dim)dot(0,1,17,'#69584d80');
  }
  function wheel(r,inner){
    const n=inner?20:32;
    gear(r+3,10,n,inner?sky(-r,r):brass(-r,r),ink,2.05);
    dot(0,0,r,inner?'#d0e0d7':'#ffe4ad',inner?teal:gold);
    dot(0,0,r-6,inner?'#83b5b5':'#d89b58',inner?teal:gold);
    dot(0,0,r-17,inner?'#faf1d6':'#f7e7c8',ink);
    for(let j=0;j<n;j++) at(0,0,tau*j/n,1,()=>{
      if(j%4===0)screw(0,r-11,4.5);
      else arc(0,0,r-11,pi/2-.04,pi/2+.04,'#fff2c3',3);
    });
  }
  function astro(chapter=0){
    // Faint alignment marks, with four constellation diagrams on the dial.
    const wash=p.createRadialGradient(0,0,140,0,0,343);
    const colors=[['#bcd4d6','#dce6df','#bed9d95c'],['#b5cedb','#d9e0ed','#8eaecc4b'],['#d9c3c1','#eee0d0','#dbaca343']][chapter];
    wash.addColorStop(0,colors[0]);wash.addColorStop(.63,colors[1]);wash.addColorStop(1,'#d6e1dc05');
    dot(0,0,348,wash);
    dot(0,0,298,null,'#9a92765e',1.3);
    dot(0,0,278,'#fff6db4a','#97886a97',1.5);
    dot(0,0,272,colors[2],'#fff7dc',3);
    dot(0,0,212,null,'#8faaa7ab',1.15);
    for(let i=0;i<120;i++){
      const a=i*tau/120;
      at(0,0,a,1,()=>path(i%5?'M0 -282V-288':'M0 -280V-295',null,i%5?'#af9d786e':'#987951a6',i%5?1.4:2.1));
    }
    const constellations=[
      [[-68,-223],[-31,-237],[-18,-202],[9,-218],[36,-195],[65,-229]],
      [[-61,-203],[-18,-219],[7,-194],[41,-241],[67,-219]],
      [[-66,-234],[-40,-212],[-9,-219],[3,-235],[34,-207],[67,-216]],
      [[-66,-220],[-33,-200],[6,-222],[35,-213],[40,-248],[56,-225]]
    ];
    for(let k=0;k<4;k++){
      at(0,0,(k+.5)*pi/2,1,()=>{
        const stars=constellations[k];
        path('M'+stars.map(a=>a.join(' ')).join('L'),null,'#949e9099',1.65);
        stars.forEach(([x,y],j)=>j===2?star(x,y,13,'#ffedb4','#b58f57',1.5):dot(x,y,j===0?4.4:3.4,'#fff7d8','#b1a171',1.4));
        star(0,-294,11,'#fdebbe','#af8957',1.3);
        star(-49,-254,4,'#fffae2');
        star(70,-181,5,'#fffae2');
        for(const j of [-1,1])dot(j*21,-294,2,'#b1946b');
      });
      at(0,0,k*pi/2,1,()=>{
        path('M-38 -328Q0 -347 38 -328L28 -156H-28Z','#fcf3db','#b69969',1.6);
        path('M-32 -325L-23 -170M32 -325L23 -170',null,'#e3cda7',2);
        for(let j=0;j<6;j++)dot(0,-311+j*24,2.7,'#caa678');
        path('M-23 -182L-29 -166H29L23 -182Z',brass(-182,-166),gold);
        screw(-17,-174,3);screw(17,-174,3);
      });
    }
  }
  function panel(active){
    dot(0,0,170,'#68482718');
    dot(0,0,165,'#f4d7a2',gold,1.75);
    dot(0,0,158,'#b8c6bc',ink,2.1);
    for(let k=0;k<4;k++)at(0,0,k*pi/2,1,()=>{
      const lit=active[k%2];
      if(lit){
        path('M-27 -326L-20 -182H20L27 -326Z',grad(-330,-180,'#f6d48236','#ffd86baa'));
        path('M-28 -311L-23 -183M28 -311L23 -183',null,'#dfa246',3.6);
      }
    });
  }
  function arrow(r){
    arc(0,0,r,.35,1.1,'#fffbec',10);
    arc(0,0,r,.35,1.1,'#417971',5);
    at(0,0,1.09,1,()=>at(r,0,0,1,()=>path('M-11 -6L0 15L11 -6Z','#417971','#fff9e6',2)));
  }
  function watch(){
    dot(0,0,57,'#50808b',teal,2);
    dot(0,0,51,'#fff3cb',gold,1.7);
    for(let j=0;j<12;j++)at(0,0,j*pi/6,1,()=>path('M0 45V48',null,gold,1.8));
  }
  function coin(){
    gear(18,6,9,brass(),gold,1.65);
    dot(0,0,12,'#ffdd84',gold,1.55);
    star(0,0,10,'#fffcce',gold,1.4);
  }
  function icon(canvas,kind,id,rank=1){
    p=canvas.getContext('2d'); p.lineJoin='round'; p.lineCap='round';
    p.clearRect(0,0,canvas.width,canvas.height);
    at(canvas.width/2,canvas.height*.52,0,canvas.width/86,()=>{
      if(kind==='gun')at(-3,5,.62,1.09,()=>cannon(id,rank));
      if(kind==='foe'){
        if(id==='s') {
          at(-20,-12,-.28,.56,()=>beast(id));
          at(20,-12,.28,.56,()=>beast(id));
          at(0,12,0,.76,()=>beast(id));
        }else beast(id);
      }
      if(kind==='city')at(0,6,0,.74,city);
      if(kind==='coin')at(0,0,0,1.62,coin);
      if(kind==='star')star(0,0,35,id?brass(-30,26):'#e1d9c8',id?gold:'#b4a894',2.6,5);
    });
  }
  const offsets=new WeakMap();
  function pos(f){
    const a=f.gate*pi/2;
    const r=(f.kind==='b'?305:311)-(f.kind==='b'?114:126)*f.pos-(f.side===0&&f.kind==='s'?21:0);
    const drift=offsets.get(f)||0;
    const h=f.side*27+drift;
    return [Math.sin(a)*r+Math.cos(a)*h,-Math.cos(a)*r+Math.sin(a)*h];
  }
  const size=k=>({s:.62,h:1.1,b:1.25,f:.93,t:1.07,m:1.08})[k];
  const radius=i=>i?91:145;
  function monster(f,now,preview){
    const [x,y]=pos(f), a=f.gate*pi/2, k=f.kind;
    at(x,y,0,size(k),()=>{
      if(preview&&!f.side){
        at(0,0,a,1,()=>path('M-11 29L0 37L11 29M-11 38L0 46L11 38',null,'#bc6546',3.8));
      }
      oval(0,19,21,5,'#6f53372b');
      const bob=Math.sin(now*.008+f.gate+f.id);
      if(f.slow>0 && k!=='b')dot(0,0,29,'#e7fff49c','#5db7bf',3);
      at(0,bob*2,-.09*Math.cos(a+now*.004),1,()=>beast(k,bob*.15,now>0&&((now/1000+f.id)%3.3)<.085,f.mask));
      if(preview)return;
      if(k==='t'&&f.mask!==3){
        if(!(f.mask&1))dot(23,-12,6,'#ffcc68',ink,1.6);
        if(!(f.mask&2))dot(-23,-12,6,'#70c5ca',ink,1.6);
      }
      const width=k==='b'?64:38;
      const dy=f.gate===2? -28 : 27;
      at(0,dy,0,1,()=>{
        if(k==='b'&&f.gate===2)p.translate(0,-12);
        path('M-'+width/2+' 0h'+width,null,'#61433e',7.4);
        path('M-'+width/2+' 0h'+width*f.hp/f.max,null,f.pos>.68?'#ff9164':'#ffda77',4.5);
      });
    });
  }
  function make(canvas){
    let backdrop,grids,scale,chapter;
    const ctx=canvas.getContext('2d');
    function paintLayer(draw) {
      const sheet=document.createElement('canvas');
      sheet.width=sheet.height=canvas.width;
      p=sheet.getContext('2d'); p.lineJoin=p.lineCap='round';
      p.setTransform(scale,0,0,scale,sheet.width/2,sheet.height/2);
      draw();return sheet;
    }
    function resize(){
      const n=Math.ceil(canvas.getBoundingClientRect().width*Math.max(2,Math.min(devicePixelRatio||1,2.5)));
      if(!n||canvas.width===n&&backdrop)return;
      canvas.width=canvas.height=n;
      scale=n/720;
      backdrop=paintLayer(()=>astro(chapter));
      grids=[paintLayer(()=>wheel(145,false)),paintLayer(()=>wheel(91,true))];
    }
    const layer=(img)=>p.drawImage(img,-360,-360,720,720);
    function draw(s,now,fx){
      if(!backdrop)return;
      if(chapter!==Math.floor(s.level/4)){
        chapter=Math.floor(s.level/4);
        backdrop=paintLayer(()=>astro(chapter));
      }
      p=ctx;p.lineJoin=p.lineCap='round';
      p.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
      p.clearRect(-360,-360,720,720);
      layer(backdrop);
      // Each wave lights another compass point. Animate only the next point.
      for(let k=0;k<4;k++)at(0,0,(k+.5)*pi/2,1,()=>{
        if(s.wave>k){
          dot(0,-294,13,'#ffe4a5',gold,1.7);
          star(0,-294,11,'#fffbdf',gold);
        }else if(s.wave===k&&s.phase==='live'){
          dot(0,-294,15+Math.sin(now*.005)*2,null,'#bd915d',1.7);
        }
      });
      const lit=[false,false];
      for(const r of s.rings) if(!r.turn&&!r.jam&&!r.winding)lit[r.axis]=true;
      panel(lit);
      const angles=s.rings.map((r,i)=>{
        const x=r.turn?1-r.turn/(r.quick?E.rapid(s,i):E.duration(s,i)):0;
        return (r.axis+x*x*(3-2*x))*pi/2;
      });
      for(let i=0;i<s.rings.length;i++)at(0,0,angles[i],1,()=>layer(grids[i]));
      if(s.rings.length===1){
        dot(0,0,106,'#d0ded3','#967950',2);
        for(let j=0;j<8;j++)at(0,0,j*pi/4,1,()=>star(0,87,j%2?11:5,'#fff4c2','#b18b57',1.3));
      }
      const hurt=fx.some(f=>f.key==='leak' && f.age<.26);
      watch();
      at(0,4,0,s.rings.length===1?1.32:1.01,()=>city(hurt));
      if(hurt)dot(0,0,68,'#e9794938','#c35237',4);
      if(s.phase==='ready' && !s.wave && !s.level)for(let j=0;j<2;j++)at(0,0,j*pi,1,()=>arrow(184));
      if(s.hold>0) {
        dot(0,0,288,'#adedef30','#81c4c5',4);
        arc(0,0,291,-pi/2,tau*s.hold/138-pi/2,'#3f878e',7);
      }
      for(let i=s.rings.length-1;i>=0;i--){
        const r=s.rings[i],a=angles[i],R=radius(i);
        if(r.spring||r.winding||r.quick){
          const fraction=r.winding?1-r.winding/E.windTicks:1;
          arc(0,0,R-9,-pi/2,tau*fraction-pi/2,'#996526',8);
          arc(0,0,R-9,-pi/2,tau*fraction-pi/2,'#ffdb62',4);
          if(r.spring)for(let j=0;j<8;j++)at(0,0,pi*(j+.5)/4,1,()=>star(0,R-9,10,'#ffe479','#a96f3d',1.6));
        }
        if(r.jam)arc(0,0,R+6,-pi/2,tau*r.jam/132-pi/2,'#be563b',7);
        for(let j=0;j<2;j++)at(0,0,a+j*pi,1,()=>{
          const remaining=r.reload[r.axis+j*2], interval=E.guns[r.type][1];
          const kick=Math.max(0,remaining-interval+9);
          at(0,-R+kick*.7,0,i?.83:1,()=>cannon(r.type,r.rank,i,!!(r.turn||r.jam||r.winding)));
          if(remaining>0 && !r.jam && !r.turn){
            const lift=-R+kick*.7;
            arc(0,lift,i?25:31,pi*.25,pi*.75,'#775844',5.5);
            arc(0,lift,i?25:31,pi*.25,pi*(.75-.5*remaining/interval),'#ffeda4',3.3);
          }
          if(r.jam)at(0,-R,0,1,()=>{
            dot(0,0,17,'#fae0bf',wine,2);
            path('M-8 -8L8 8M-8 8L8 -8',null,wine,5);
          });
        });
      }
      if(s.phase==='ready')for(const g of E.plan(s)){
        if(g.at>0)break;
        g.gates.forEach(gate=>{
          for(const side of g.kind==='s'?[-1,1,0]:[0])monster({kind:g.kind,gate,id:0,pos:0,side},now,true);
        });
      }
      if(s.phase==='live'){
        const line=E.plan(s), g=line[s.next];
        const warning=g&&g.at-s.clock<95?line.filter(next=>next.at===g.at):[];
        for(const incoming of warning)for(const d of incoming.gates)at(0,0,d*pi/2,1,()=>{
          const y=-350+Math.sin(now*.01)*3;
          at(0,y,0,1,()=>path('M-14 0L0 9L14 0M-14 11L0 20L14 11',null,'#c85c40',4.6));
        });
        // Spread nearby targets along the lane width so their faces stay visible.
        for(let i=0;i<s.foes.length;i++){
          const f=s.foes[i];
          if (f.kind!=='s') {
            const others=s.foes.filter(g=>g.gate===f.gate && g!==f && Math.abs(g.pos-f.pos)<.41);
            const shift=others.length ? (f.id<others[0].id?-1:1)*(others[0].kind==='s'?41:25) : 0;
            offsets.set(f,shift);
          }
          monster(f,now,false);
        }
      }
      for(const {key,age,x,y,gate,idx,type} of fx){
        const q=age/(key==='shot'?.215:.52);
        if(q>=1)continue;
        p.save(); p.globalAlpha=1-q;
        if(key==='shot'){
          const a=gate*pi/2, r=radius(idx)+(idx?29:38);
          const X=r*Math.sin(a),Y=-r*Math.cos(a),z=Math.min(1,q*3);
          const color=['#d99a27','#df6336','#40989b'][type];
          const shaft='M'+X+' '+Y+'L'+x+' '+y;
          path(shaft,null,color,6);path(shaft,null,'#fff8cb',3);
          star(X+(x-X)*z,Y+(y-Y)*z,16,'#fff5b3',color,2.3,5);
          if(type===1)dot(x,y,q*55,'#ef98562b','#f69856',4);
        }else if(key==='bite'){
          dot(0,0,radius(idx)+q*16,null,'#a44234',7);
        }else{
          for(let j=0;j<7;j++)at(x,y,j*tau/7+q*1.4,1,()=>star(0,9+q*40,9-q*6,key==='kill'?'#ffe396':'#e77657',gold,1.4));
        }
        p.restore();
      }
    }
    return {resize,draw};
  }
  window.StarArt={make,icon,pos};
})();
