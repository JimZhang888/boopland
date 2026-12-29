/* Coordinates in paper units, independent of CSS sizing and pixel density. */
const Paint = (() => {
  const canvas = document.querySelector('canvas'), art = document.getElementById('art');
  let c = canvas.getContext('2d');
  const step = 112, pad = 36;
  const X = p => (p%10+.5)*step+pad, Y = p => (Math.floor(p/10)+.5)*step+pad;
  const ink = '#816347';
  const palette = [
    ['#a74e33','#e97a54','#ffbc83'], ['#366d66','#62aa97','#b2dcc0'],
    ['#8a6023','#ecae41','#ffe59a'], ['#4a6483','#7d9ec5','#c5dbee'],
    ['#8b5771','#ce8799','#f6c5bb'], ['#67763c','#a7b558','#d6df91']
  ];
  function path(d,fill,stroke,width=1.5) {
    const p = typeof d==='string'?new Path2D(d):d;
    if (fill) {c.fillStyle=fill;c.fill(p)}
    if (stroke) {c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
  }
  function ellipse(x,y,r,h,fill,stroke,width) {
    const p=new Path2D();p.ellipse(x,y,r,h,0,0,Math.PI*2);
    path(p,fill,stroke,width);
  }
  function round(x,y,w,h,r,fill,stroke,width) {
    const p=new Path2D();p.roundRect(x,y,w,h,r);path(p,fill,stroke,width);
  }
  function grad(y,y2,...colors) {
    const g=c.createLinearGradient(0,y,0,y2);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function place(x,y,angle,paint) {
    c.save();c.translate(x,y);c.rotate(angle);paint();c.restore();
  }
  function sprite(i,x,y,w,flip=false) {
    const [sx,sy,sw,sh]=[[37,21,411,450],[512,16,491,419],[1048,9,452,466],[20,564,484,428],[564,582,405,376],[1036,525,459,470]][i];
    const h=w*sh/sw;
    c.save();c.translate(x,y);if(flip)c.scale(-1,1);
    c.drawImage(art,sx,sy,sw,sh,-w/2,-h,w,h);c.restore();
  }
  function layout(l) {
    // Adjacent pins share paper corners. Assign handles globally, giving
    // priority to open space along the rim over the corners inside.
    const cut = l.edges.map(e=>({e,x:(X(e.a)+X(e.b))/2,y:(Y(e.a)+Y(e.b))/2}));
    let best=-Infinity, result;
    const candidates=l.pins.map(e=>{
      const {x,y}=cut.find(a=>a.e===e);
      return [-1,1].map(sign=>{
        const dx=e.vertical?sign:0,dy=e.vertical?0:sign;
        const rim=e.vertical?(sign<0?e.a%10===0:e.a%10===l.w-1):(sign<0?e.a<10:Math.floor(e.a/10)===l.h-1);
        const reach=rim?66:32;
        return {x,y,dx,dy,reach,partner:e.partner,rx:x+dx*reach,ry:y+dy*reach,rim,id:e.id};
      });
    });
    function pick(list,score){
      if(list.length===candidates.length){
        if(score>best){best=score;result=list}
        return;
      }
      for(const a of candidates[list.length]){
        let points=a.rim?15:0;
        for(const b of list) {
          const d=Math.hypot(a.rx-b.rx,a.ry-b.ry);
          points-=Math.max(0,98-d)**2;
        }
        pick([...list,a],score+points);
      }
    }
    pick([],0);
    return {w:l.w*step+pad*2,h:l.h*step+pad*2,handles:result,cut};
  }
  function plank(x,y,angle) {
    place(x,y,angle,()=>{
      round(-57,-5,114,17,5,'#794f2f30');
      round(-57,-8,114,17,5,grad(-8,9,'#f5dcae','#edc995','#cea578'),'#a77e54',1.25);
      path('M-51 -5 Q-28 -6 7 -5 T51 -5',null,'#ffebc1',2.3);
      path('M-39 2 Q-24 0 -6 2 T22 2 M8 -2 Q24 -1 39 -2 M-27 5 L-16 4.5',null,'#b3814b70',1);
      for(const u of [-43,43]) {
        ellipse(u,0,2.45,2.5,'#c18e5f','#aa7954',.9);
        ellipse(u-.5,-.7,1,1,'#ffe7b6');
      }
    });
  }
  function box(l,g) {
    const walls=new Map();
    for (const p of l.rooms){
      const x=X(p),y=Y(p);
      round(x-56,y-51,112,112,7,'#94603825');
      round(x-56,y-56,112,112,6,'#fff2d9');
      for(const sign of [-1,1]){
        const a=x+56*sign,b=y+56*sign;
        walls.set(a+'/'+y,[a,y,Math.PI/2]);
        walls.set(x+'/'+b,[x,b,0]);
      }
    }
    for (const {x,y,e} of g.cut) {
      walls.delete(x+'/'+y);
      place(x,y,e.vertical?0:Math.PI/2,()=>round(-51,-17,102,34,2,'#fff2d9'));
    }
    for(const p of l.rooms){
      const x=X(p),y=Y(p);
      if(walls.has(x+'/'+(y-56)))round(x-51,y-51,102,29,6,grad(y-51,y-22,'#9b5a262a','#a95d1900'));
      if(walls.has((x-56)+'/'+y)){
        place(x-51,y,-Math.PI/2,()=>round(-51,0,102,21,4,grad(0,21,'#a9693320','#a9693300')));
      }
    }
    for(const wall of walls.values())plank(...wall);
  }
  function arrow(x,y,dir) {
    place(x,y,dir===1?0:Math.PI,()=>{
      path('M-12 -5 L0 -5 L-1 -10 Q-1 -12 2 -10 L13 -1 Q15 0 13 2 L1 11 Q-1 12 0 5 L-12 5 Q-8 0 -12 -5Z','#95aa74','#617653',1.3);
      path('M-8 -3 L2 -3 L2 -7',null,'#dae2af',1.6);
    });
  }
  function key(x,y) {
    place(x,y,-.7,()=>{
      const gold='#d79939', dark='#97602c';
      path('M-6 -5 L25 -5 L25 9 L18 9 L18 4 L14 4 L14 8 L7 8 L7 4 L-6 4Z','#ffcd5d',dark,2);
      ellipse(-13,0,12,12,'#ffce61',dark,2);
      ellipse(-13,0,5,5,'#fff6dd',dark,1.6);
      path('M-20 -5Q-15 -12 -8 -7 M-2 -2H22',null,'#fff1b4',2.4);
      path('M-18 9L-12 10 M0 2H7',null,gold,2);
    });
  }
  function lock(x,y,vertical) {
    place(x,y,vertical?0:Math.PI/2,()=>{
      round(-52,-5,104,10,3,'#9f896d','#705940');
      for(let i=-44;i<50;i+=12)path('M'+i+' -4 l-4 8',null,'#e0c492',3);
    });
    round(x-9,y-16,18,21,9,'#ffebbe','#865939',3);
    round(x-15,y-7,30,22,5,'#f7c459','#865939',2);
    ellipse(x,y+1,4,4,'#896039');
    path('M'+x+' '+(y+2)+' v7',null,'#896039',4);
  }
  function pin(h,slide=0,highlight=false,pulse=0) {
    const linked=h.partner!==undefined;
    const [edge,base,light]=linked?['#4b3c71','#9d8ac0','#e7daf5']:palette[h.id%palette.length];
    place(h.x+h.dx*slide,h.y+h.dy*slide,Math.atan2(h.dy,h.dx),()=>{
      const n=h.reach;
      if (highlight) {
        ellipse(n,0,25+pulse,25+pulse,'#fff8bb9e');
        c.setLineDash([3,6]);ellipse(n,0,26+pulse,26+pulse,null,'#658549',2.2);c.setLineDash([]);
      }
      round(-53,-4,55+n,15,7,'#72402c38');
      round(-54,-7,n+45,14,6,grad(-7,7,light,base,base),edge,1.7);
      path('M-48 -3 Q-23 -4 '+(n-21)+' -3',null,light,2.5);
      round(n-25,-9,10,18,3,light,edge,1.5);
      ellipse(n,3,21,21,'#74411c30');
      ellipse(n,0,21,21,grad(-18,20,light,base,base),edge,1.8);
      ellipse(n,0,11.5,11.5,'#fff4d7',edge,1.6);
      path('M-47 -6L-47 6',null,edge,1);
      place(n,0,0,()=>{
        path('M-15 -8 Q-7 -21 5 -17',null,'#fff8ddc9',2.6);
        if(linked){
          ellipse(-5,0,4,6,null,edge,2.6);
          ellipse(5,0,4,6,null,edge,2.6);
          path('M-4 0H4',null,edge,2.5);
        }else path('M-2 -5L4 0L-2 5',null,edge,3);
        path('M11 14 L14 11',null,edge,1.2);
      });
    });
  }
  function pool(type,x,y,t,scale=1) {
    const fire=type==='L', edge=fire?'#bd5029':'#438da6', foam=fire?'#ffe480':'#e1ffff';
    place(x,y,0,()=>{
      c.scale(scale,scale);
      const q=Math.sin(t)*3;
      const d='M-48 -22 Q-37 '+(-32+q)+' -21 -24 T9 -23 T36 -24 L48 -26';
      path(d+' L48 43 Q48 49 41 49 L-43 49 Q-48 49 -48 42Z',grad(-28,50,...(fire?['#ffcb4e','#fb8940','#e85636']:['#bce9e7','#89cfda','#5eafca'])),edge,1.5);
      path(d,null,foam,3);
      path('M-39 -17Q-32 -21 -23 -18 M8 -15Q19 -13 27 -18 M-28 36 Q-14 39 -3 37',null,foam,2);
      for(const [dx,dy,r] of [[-31,6,4],[27,24,3],[32,3,5],[-22,25,2]]) {
        ellipse(dx,dy+Math.sin(dx+t)*4,r,r,fire?'#ffba4a':'#c9f3ec',foam,1.1);
      }
      if(fire) {
        path('M-9 29 Q-23 22 -12 4 L-8 12 Q-1 5 -3 -9 Q6 -6 9 10 L14 5 Q22 26 7 31Z','#ffda5c','#c85327',1.8);
        path('M-4 29Q-9 25 1 14Q13 28 4 31Z','#fff4b2');
        for(let i=-1;i<2;i++)ellipse(i*22+2,-36+Math.cos(t+i*3)*4,2.4,3.6,'#f39342');
      } else {
        path('M0 -8 C5 2 15 10 13 20 C10 37 -14 35 -13 17 Q-12 10 0 -8Z','#5cabc6',foam,2);
        path('M-7 15 Q-10 21 -5 24',null,foam,3);
      }
    });
  }
  function rock(x,y) {
    place(x,y,0,()=>{
      path('M-48 46L-47 -24 L-36 -43 L-2 -47 L15 -42 L38 -46 L47 -21 L45 45Z','#a6a297','#69665a',1.8);
      path('M-46 -22L-22 -12L-5 -19L8 -8L36 -13L45 -26L38 -46L12 -41L-8 -47L-37 -40Z','#c9c9b4','#858378');
      path('M-19 -12L-13 7L-25 23M-14 6L9 1L18 18L40 23 M-35 -34L-13 -38 M23 -34L30 -37',null,'#797668');
    });
  }
  function draw(l,g,s,opts) {
    const {time,focus,drag,f,progress:u,flipped}=opts;
    c.setTransform(canvas.width/g.w,0,0,canvas.height/g.h,0,0);
    c.lineCap=c.lineJoin='round';c.clearRect(0,0,g.w,g.h);
    box(l,g);
    for(const p of l.drains) {
      place(X(p),Y(p)+22,0,()=>{
        ellipse(0,5,40,16,'#ac9a7e','#806950');
        ellipse(0,1,39,15,'#665b50','#978569',3);
        for(let i=-2;i<=2;i++)round(i*13-3,-12+i*i,6,26-2*i*i,3,'#c5b697');
      });
    }
    ellipse(X(l.home),Y(l.home)+42,46,6,'#97603d29');
    sprite(3,X(l.home),Y(l.home)+44,94);
    const pulse=2*Math.sin(time*1.3);
    const visible=p=>!Rescue.liquidAt(s,p)&&!s.stones.includes(p);
    if(!s.star&&visible(l.star)) {
      const x=X(l.star), y=Y(l.star)+pulse;
      sprite(4,x,y+23,52);
      path('M'+(x+25)+' '+(y-24)+'v10m-5 -5h10 M'+(x-29)+' '+(y+9)+'v7m-3 -4h6',null,'#d59736',2);
    }
    if(!s.key && l.key!=null && visible(l.key))key(X(l.key),Y(l.key)+pulse);
    for(const p of s.stones)rock(X(p),Y(p));
    for(const v of s.liquid) {
      if(f?.kind==='flow' && v.p===f.to && v.type===f.type)continue;
      pool(v.type,X(v.p),Y(v.p),time+v.p);
    }
    if(!s.star&&!visible(l.star))sprite(4,X(l.star)-24,Y(l.star)-10,34);
    if(!s.key && l.key!=null && !visible(l.key))place(X(l.key)-22,Y(l.key)-24,0,()=>{c.scale(.68,.68);key(0,0)});
    const motion=f && ['fall','walk','rise'].includes(f.kind);
    if(motion || f?.kind==='flow'){
      const a=f.from,b=f.to, t=b>a+1?u*u:u*(2-u);
      const x=X(a)+(X(b)-X(a))*t,y=Y(a)+(Y(b)-Y(a))*t;
      if(motion) sprite(1,x,y+33-12*Math.sin(u*Math.PI),87,b===a-1||b!==a+1&&flipped);
      else {
        path('M'+X(a)+' '+Y(a)+'L'+x+' '+y,null,f.type==='L'?'#ffac49a8':'#69bfdabb',26*Math.sin(Math.PI*u)+1);
        pool(f.type,x,y,time,1-.38*Math.sin(Math.PI*u));
      }
    }
    if(!motion) {
      const x=X(s.p),y=Y(s.p),win=s.end==='win';
      const size=win?64:76;
      ellipse(x,y+45,36,5,'#7b4a2828');
      sprite(s.end&&!win?5:win&&s.star?2:0,x+(win?12:0),y+46+Math.sin(time)*.95,size,flipped);
    }
    for(const {x,y,e} of g.cut) {
      if(e.lock&&!s.key)lock(x,y,e.vertical);
      else if(!e.vertical && Rescue.open(s,e))arrow(x,y+22,Math.sign(e.b-e.a));
      else if(!e.vertical){
        const dir=Math.sign(e.b-e.a),h=g.handles[e.id];
        arrow(x-22*dir,y-31*h.dy,dir);
      }
    }
    if(drag?.preview){
      c.save();
      for(const event of drag.preview) {
        if(!['flow','rise','walk','fall'].includes(event.kind))continue;
        const {from,to,type}=event;
        const offset=event===drag.preview[0]?0.32:0;
        const startX=X(from)+(X(to)-X(from))*offset,startY=Y(from)+(Y(to)-Y(from))*offset;
        const line='M'+startX+' '+startY+' L'+X(to)+' '+Y(to);
        c.setLineDash([3,10]);
        path(line,null,'#fff9de',8);
        path(line,null,type==='W'?'#32839b':type==='L'?'#c75b32':'#608048',4.5);
        c.setLineDash([]);
        ellipse(X(to),Y(to),6,6,'#fff9de',type==='W'?'#32839b':type==='L'?'#c75b32':'#608048',2.5);
      }
      c.restore();
    }
    for(const h of g.handles){
      const linkedTo=id=>h.id===id||h.partner!==undefined&&h.partner===id;
      if(f?.kind==='pull' && linkedTo(f.id)) {
        c.globalAlpha=1-u;
        pin(h,f.slide+u*85);
        c.globalAlpha=1;
      }else if(!(s.mask&1<<h.id))pin(h,drag&&linkedTo(drag.id)?drag.slide:0,linkedTo(focus),pulse);
    }
    if(f && ['cool','key','star','win','drain','hot','burn','rise'].includes(f.kind)){
      const p=f.kind==='burn'?l.home:f.to;
      for(let i=0;i<12;i++) {
        const angle=i*Math.PI/6, r=(25+50*u)*(1+i%3*.18);
        const x=X(p)+r*Math.cos(angle),y=Y(p)+r*Math.sin(angle)-u*20;
        c.globalAlpha=1-u*u;
        ellipse(x,y,2+i%4,2+i%4,['rise','drain'].includes(f.kind)?'#83ced7':i%2?'#fff9d6':'#f7bc50','#ac8945',.6);
      }
      c.globalAlpha=1;
    }
  }
  function guide(topic){
    const thumb=document.createElement('canvas');
    thumb.width=thumb.height=120;
    const backup=c;
    c=thumb.getContext('2d');c.lineCap=c.lineJoin='round';
    c.translate(60,60);
    if(topic==='pull'){c.scale(.82,.82);pin({x:0,y:0,dx:-1,dy:0,reach:42,id:0});}
    if(topic==='rules')pool('L',0,0,0);
    if(topic==='water')pool('W',0,0,0);
    if(topic==='key'){c.scale(1.8,1.8);key(0,0)}
    if(topic==='goals')sprite(4,0,44,94);
    c=backup;thumb.setAttribute('aria-hidden','true');
    return thumb;
  }
  return {layout,draw,guide};
})();
