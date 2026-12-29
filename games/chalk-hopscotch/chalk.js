/* Original pencil drawings. The slate and the small fabric illustrations are
   cached separately, so jumps only move a handful of transparent sprites. */
(() => {
  'use strict';
  const tau = 2*Math.PI, ink = '#634938', ivory = '#fff8dc';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const rand = seed => () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0) / 4294967296);
  const surface = (w,h) => Object.assign(document.createElement('canvas'), {width:w,height:h});
  function path(g, d, color, weight=1, fill=null) {
    const p = typeof d === 'string' ? new Path2D(d) : d;
    if (fill) {g.fillStyle=fill; g.fill(p)}
    if (color) {g.strokeStyle=color; g.lineWidth=weight; g.stroke(p)}
    return p;
  }
  function oval(g,x,y,rx,ry,fill,color,w=1,angle=0) {
    const p = new Path2D();
    p.ellipse(x,y,rx,ry,angle,0,tau);
    return path(g,p,color,w,fill);
  }
  function gradient(g,x,y,X,Y,...colors) {
    const mix = g.createLinearGradient(x,y,X,Y);
    colors.forEach((v,i)=>mix.addColorStop(i/(colors.length-1),v));
    return mix;
  }
  function stitches(g,d,col=ivory,size=1.3) {
    g.setLineDash([3.1,3.3]);
    path(g,d,col,size);
    g.setLineDash([]);
  }
  function face(g,kind) {
    if(kind==='oops') {
      path(g,'M-11 -5 -6 -1 -12 2 M11 -5 6 -1 12 2',ink,2.6);
      oval(g,0,6,3,3.8,'#994737',ink,1.5);
    } else {
      if(kind==='happy') path(g,'M-13 0 Q-10 -8 -7 0M7 0Q10 -8 13 0',ink,2.6);
      else for(const d of [-1,1]){
        oval(g,d*10,-2,2,3,'#543f30');
        oval(g,d*10-.4,-3,.68,.8,'#fff9d6');
      }
      path(g,kind==='happy'?'M-4 3Q0 11 4 3Z':'M-4 2Q-.5 8 4 2',ink,1.9,kind==='happy'?'#b35843':null);
    }
    for(const d of [-1,1]) oval(g,d*15,3,4.6,2.5,'#e77e638e',null,0,d*.1);
  }
  function grain(g,p,n,r) {
    g.save(); g.clip(p);
    for(let i=0;i<n;i++) {
      const x=r()*140-70, y=r()*140-70;
      g.fillStyle=i%2?'#ffffe342':'#7b4a322e';
      g.fillRect(x,y,.45+r()*.9,.3+r());
      if(i%23===0) path(g,`M${x} ${y}l${r()*7+1} -5`,i%2?'#fffdda42':'#7337191f',.7);
    }
    g.restore();
  }
  function sneaker(g,side,mood) {
    const blue=side==='right', r=rand(blue?10:91);
    const hue=blue?'#31556a':'#98422b', bright=blue?'#a9d9eb':'#ffb68b', mid=blue?'#62a2c3':'#e97853';
    g.save();
    if(!blue) g.scale(-1,1);
    const sole=path(g,'M-26 -20 C-28 -38 -23 -55 -8 -58 C11 -63 27 -48 29 -25 Q30 -11 25 8 C21 27 28 49 11 56 C-13 65 -26 50 -24 29 Q-21 8 -26 -20 Z',ink,2.4,
      gradient(g,-28,2,25,1,'#d5b897','#fff5d6','#f2d9ac'));
    path(g,'M-25 -7 Q-17 12 -20 30 C-24 66 28 60 21 27Q20 0 26 -14','#ac8064',1.4);
    for(let y=10;y<45;y+=4) path(g,'M-23 '+y+'l3 1','#a98e72',.8);
    path(g,'M-23 -18Q-27 -45 -8 -51 C13 -58 30 -36 26 -19 C26 -5 18 15 21 33 C24 56 -19 58 -20 34C-19 9 -22 0 -23 -18Z',hue,1.8,
      gradient(g,-17,-20,25,12,bright,mid,mid,hue));
    path(g,'M-19 -10Q-11 7 -15 27M23 -13Q15 1 16 31',hue,1.5);
    stitches(g,'M-21 -12Q-13 7 -17 29M24 -12Q16 9 18 28');
    path(g,'M-20 30 Q-2 20 21 28 L20 39 C14 57 -20 53 -20 30Z',hue,1.4,mid);
    oval(g,1,31,18,14,bright,hue,2);
    oval(g,1,32,13.5,10.3,gradient(g,0,23,0,41,'#493f38','#765240','#c0875d'),ink,1.55);
    path(g,'M-13 27C-14 38 0 44 11 38','#eec08e',1.4);
    path(g,'M-13 -19Q-8 1 -13 18 Q-2 25 13 18Q9 1 15 -19',hue,1.55,mid);
    path(g,'M-24 -23C-25 -42 -17 -55 -5 -56C15 -59 28 -42 27 -23Q2 -29 -24 -22Z',ink,1.9,
      gradient(g,-10,-51,10,-25,'#fffdf0','#fff1d9','#eecda6'));
    path(g,'M-19 -38 Q-16 -51 -5 -52','#fffef1',2);
    path(g,'M-23 -21Q1 -29 26 -22',hue,1.4);
    stitches(g,'M-21 -18Q1 -26 25 -19');
    for(let i=0;i<4;i++) {
      const y=-13+i*8.3;
      for(const x of [-13,13]) oval(g,x,y,3,3,ivory,hue,1.4);
      const lace=`M-13 ${y} Q-1 ${y+(i%2?2:-4)} 13 ${y+1}`;
      path(g,lace,ink+'bb',5.6); path(g,lace,'#fff4d9',3.7);
    }
    const bow='M0 12C-23 -1 -27 15 -13 15L0 12 C12 -1 27 11 15 14L0 12 M-1 13Q-6 18 -7 24 M2 13Q8 15 12 21';
    path(g,bow,ink,4.8); path(g,bow,ivory,2.9);
    oval(g,0,12,4,3.2,'#fffcef',ink,1.2);
    grain(g,sole,4200,r);
    path(g,sole,'#4e4134ab',1.1);
    g.translate(1,-37); g.scale(.88,.88); face(g,mood);
    g.restore();
  }
  function bean(g,mood) {
    const r=rand(331);
    const pillow=path(g,'M-49 -45 Q-43 -52 -34 -48 C-13 -49 19 -47 37 -51 Q52 -54 48 -41 Q46 -11 50 29 Q55 51 43 49 Q15 46 -26 50 C-44 53 -54 53 -49 39 Q-45 9 -49 -31Q-52 -41 -49 -45Z',ink,2.4,
      gradient(g,-30,-48,12,49,'#ffbc77','#ef8151','#d45434','#b7472a'));
    path(g,'M-46 -40 Q-31 -28 -43 -21 Q-42 3 -45 32 L-34 38 Q1 50 38 41 Q42 34 46 21 L42 -33 Q17 -45 -5 -42Z',null,0,'#ffb05440');
    path(g,'M-47 -44 L-33 -29 -35 -38 M44 -46 30 -29 39 -34 M47 44 32 32 38 43 M-46 48 -32 31 -37 42','#a337267c',2,'#91321f68');
    path(g,'M-42 -18Q-42 -37 -32 -40 L8 -42M-39 34 -32 32 M39 -27 46 -40','#ffd88a',2.3);
    stitches(g,'M-39 -37Q0 -34 39 -40 Q36 5 41 39Q-2 36 -40 41 Q-35 3 -39 -37Z','#fbe2ab',1.65);
    for(let i=-48;i<47;i+=3.2) {
      path(g,'M'+i+' -43l2 87','#9c473521',.85);
      path(g,'M-44 '+i+'l89 -3','#ffd59938',.95);
    }
    const patch='M-6 -26Q-1 -36 5 -26 L12 -14 28 -11 Q37 -9 29 -1 L20 9 22 23Q23 33 14 28 L0 21 -15 29 Q-23 33 -22 22L-19 9 -30 -2 Q-37 -11 -27 -12 L-12 -14Z';
    g.save(); g.translate(1,3); path(g,patch,'#9a371e84',2,'#9238216e'); g.restore();
    path(g,patch,'#864124',1.8,gradient(g,-18,-26,12,30,'#fff4ad','#ffdb68','#ffb941'));
    stitches(g,patch,'#ffefa5',1.65);
    grain(g,pillow,5400,r);
    g.translate(0,1); face(g,mood);
  }
  const cache = new Map();
  function stamp(g,type,x,y,size,angle=0,mood='calm',shadow=0) {
    const key=type+mood;
    if(!cache.has(key)) {
      const tile=surface(400,400), z=tile.getContext('2d');
      z.translate(200,200);z.scale(3,3); z.lineCap=z.lineJoin='round';
      if(type==='bag') bean(z,mood); else sneaker(z,type,mood);
      cache.set(key,tile);
    }
    g.save();g.translate(x,y);g.rotate(angle);g.imageSmoothingQuality="high";
    if (shadow) {
      g.save(); g.globalAlpha=.29; g.translate(-size*.02,size*.07);
      oval(g,0,0,type==='bag'?size*.39:size*.21,size*.425,'#402a22');
      g.restore();
    }
    g.drawImage(cache.get(key),-size/2,-size/2,size,size);
    g.restore();
  }
  function icon(el,type,mood='calm',large=false) {
    const g=el.getContext('2d'), w=el.width, h=el.height;
    g.clearRect(0,0,w,h); g.lineCap=g.lineJoin='round';
    g.save();g.translate(w/2,h/2);g.scale(h/128,h/128);
    if(large) {
      oval(g,0,50,57,6,'#86634129');
      const color=mood==='oops'?'#cc6c46':'#d6933d';
      path(g,'M-56 -25l-9 -8 M-51 -34l-6 -12 M54 -31l10 -8 M58 -20l12 -2',color,3);
      if(mood==='happy') path(g,'M44 -45l3 -10 3 7 9 1 -7 4 1 8 -7 -5 -6 3 2 -7 -5 -5Z',color,1.6,'#efc254');
    }
    if(type==='bag') stamp(g,'bag',0,-2,116,-.12,mood,1);
    else if(type==='both' || type==='one') {
      stamp(g,'left',-25,-4,type==='one'?89:118,-.18,mood,1);
      stamp(g,'right',26,type==='one'?7:1,type==='one'?90:118,.19,mood,1);
      if(type==='one') path(g,'M4 -24 -6 28','#594738',3.2);
    } else stamp(g,type,0,0,124,type==='right'?.16:-.16,mood,1);
    g.restore();
  }

  const white='#fbfae4', mint='#aee8d3', gold='#ffe29b', red='#ff9679';
  const nums=[
    'M0 -18C-16 -17 -16 20 0 18 C16 17 15 -20 0 -18Z',
    'M-9 -8L2 -18 1 18 M-8 18Q0 17 10 18',
    'M-10 -9Q-7 -21 5 -17 C23 -10 -8 9 -11 18 L11 17',
    'M-10 -17L9 -18 -4 -3C15 -7 15 21 -3 18Q-10 17 -11 12',
    'M6 18L7 -18 -12 6 13 5',
    'M11 -18L-8 -17 -10 -2 C-3 -7 11 -8 11 6Q10 20 -4 18Q-10 17 -11 13',
    'M7 -17C-5 -21 -21 14 -3 18C13 23 18 -5 0 -4 Q-5 -4 -10 3',
    'M-11 -17L12 -18Q-1 2 -5 18 M-3 -2 L8 -3',
    'M0 -1C-14 -8 -12 -18 0 -18 C12 -18 13 -7 0 -1 C-16 4 -14 18 0 18 C15 18 15 4 0 -1',
    'M-7 17 Q8 11 10 -6 C9 -23 -11 -21 -11 -7 Q-10 9 9 -2'
  ];
  function digit(g,n,x,y,h,col) {
    const chars=String(n).split('');
    g.save();g.translate(x,y);g.rotate((n%3-1)*.06);g.scale(h/40,h/40);
    chars.forEach((v,i)=>{
      g.save();g.translate(i*30-(chars.length-1)*15,0);
      path(g,nums[v],col,5);g.translate(1.35,.9);g.globalAlpha=.47;path(g,nums[v],col,4);
      g.restore();
    });
    g.restore();
  }
  function chalk(g,d,c,w,r) {
    g.save();
    g.globalAlpha*=.78; path(g,d,c,w);
    g.globalAlpha*=.45;
    for(let i=0;i<5;i++) {
      g.save();g.translate((r()-.5)*w*1.55,(r()-.5)*w*1.35);
      g.setLineDash([r()*8+w*2,1+r()*5]); path(g,d,c,w*(.18+r()*.45));g.restore();
    }
    g.restore();
  }
  function slate(g,W,H) {
    const r=rand(5124);
    const edge=Math.min(W,H)*.026;
    const plate=new Path2D(), inside=new Path2D();
    plate.roundRect(1,1,W-2,H-2,edge*1.47);
    inside.roundRect(edge,edge,W-edge*2,H-edge*2,edge*.8);
    path(g,plate,'#95704c',1.8,gradient(g,0,0,W,H,'#eabf80','#ffdfa5','#d69e61','#edbe82'));
    g.save();g.clip(plate);
    for(let i=0;i<240;i++) {
      const x=r()*W,y=r()*H;
      const z=r()*edge;
      const side=r()<.5?z:W-z,vert=r()<.5?z:H-z;
      const p=i%2?'#ffefbf8a':'#8b552945';
      path(g,`M${side} ${y}q${r()*3-1} 40 0 ${r()*146}`,p,.9);
      path(g,`M${x} ${vert}q41 ${r()*3-1} ${r()*146} 0`,p,.9);
    }
    for(const x of [0,W]) for(const y of [0,H]) path(g,`M${x} ${y}l${x?-edge:edge} ${y?-edge:edge}`,'#97714f',1.2);
    g.restore();
    path(g,inside,'#825d43',2.4,gradient(g,0,0,W*.5,H,'#44695c','#426858','#3d6158','#385a51'));
    g.save(); g.clip(inside);
    for(let i=0;i<70;i++) {
      const x=r()*W,y=r()*H;
      const col=i%3?'#e9e9c405':'#112c2608';
      path(g,`M${x-140} ${y}q120 ${r()*110-55} 252 ${r()*116-58}`,col,r()*28+10);
    }
    for(let i=0;i<7;i++) path(g,inside,'#151f1912',3+i*edge*.3);
    for(let i=0;i<9300;i++) {
      g.fillStyle=i%2?'#fbf6e11c':'#293a332e';
      g.fillRect(r()*W,r()*H,r()*1.8,r()*1.5);
    }
    g.restore();
  }
  function drawStick(g,x,y,sz,color,angle,r) {
    g.save();g.translate(x,y);g.rotate(angle);g.imageSmoothingQuality="high";g.scale(sz,sz);
    path(g,'M-29 -4L21 -3 27 5 25 10 -29 10Z',null,0,'#1f392f84');
    path(g,'M-26 -7Q-34 -1 -27 7L24 7 29 0 23 -7Z','#312d2688',1,color);
    path(g,'M-25 4L24 4 22 7 -26 7Z',null,0,'#623b2433');
    path(g,'M-25 -5L22 -5','#fff8d586',2);
    oval(g,-26,0,3.6,7,color,'#69574baa',.7);
    for(let i=0;i<41;i++) oval(g,26+r()*18,r()*15-4,r()*1.25,.8,color+'94');
    g.restore();
  }
  function drawing(canvas) {
    const ctx=canvas.getContext('2d');
    let w,h,dpr,dx,dy,base,grid,run,course,flight,raf,paused=false;
    const X=(r,i)=>(w/2 + (r.offset+i-(r.cells.length-1)/2)*dx);
    const Y=j=>h/2+((course.rows.length-1)/2-j)*dy;
    function layout() {
      const rect=canvas.getBoundingClientRect();
      if(!rect.width||!rect.height) return;
      // Logical units for brush weights. Preserve the board across rotations.
      w=520; h=w*rect.height/Math.max(1,rect.width);
      dpr=Math.min(devicePixelRatio||1,2.5)*rect.width/w;
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      dy=h/(course.rows.length+2.6);
      dx=Math.min(w*.288,dy*(course.rows.length>=8?2.18:1.89));
      if (dy>dx*.99) dy=dx*.99;
      const r=rand(599+course.id*37);
      base=surface(canvas.width,canvas.height);
      const g=base.getContext('2d');
      g.scale(dpr,dpr);g.lineJoin=g.lineCap='round';
      slate(g,w,h);
      const top=Y(course.rows.length-1)-dy*.5, bottom=Y(0)+dy*.5;
      const weight=Math.min(4.2,dy*.062);
      const accents=[gold,'#a2d8eb','#ffbf9d'],accent=accents[course.chapter];
      // The chalk roof marks the turning point. The sun looks down the lane.
      g.save();g.translate(w/2+dx*course.rows.at(-1).offset,top);g.scale(1,Math.min(1,top/74));
      const reach=dx*(course.rows.at(-1).cells.length===2?1:.73);
      chalk(g,`M${-reach-6} 0 Q${-reach*.46} -21 1 -49 Q${reach*.53} -19 ${reach+6} 0 Z`,accent,3.6,r);
      oval(g,0,-21,14,14,accent);
      oval(g,-5,-22,1.4,2,'#725a3f'); oval(g,5,-22,1.4,2,'#725a3f');
      path(g,'M-4 -18Q0 -13 4 -18','#725a3f',1.6);
      g.restore();
      g.save();g.translate(w*.89,top+dy*.4);g.scale(.68,.68);
      chalk(g,'M-32 12 C-30 -37 23 -44 24 3 Q24 18 19 34 M7 17 19 35 36 18',white,4,r);
      g.restore();
      const star='M0 -20L5 -6 20 -4 8 5 12 20 -1 11 -15 19 -10 4 -22 -6 -6 -7Z';
      for(const [x,y,angle,scale] of [[.093,.125,-.18,.78],[.918,.821,.22,.65]]) {
        g.save();g.translate(w*x,h*y);g.rotate(angle);g.scale(scale,scale);
        chalk(g,star,accent,3,r);
        chalk(g,'M20 -21l2 -10M27 -16l10 -6',accent,2.5,r);
        g.restore();
      }
      g.save();g.translate(68,bottom+dy*.38);g.scale(Math.min(1,dy/65),Math.min(1,dy/65));
      chalk(g,'M-15 6 -1 -9 15 6M-13 21 0 9 12 20',mint,3.5,r);g.restore();
      const s=Math.min(dy/66,1.08);
      drawStick(g,w*.806,bottom+dy*.51,s,'#fff7db',-.20,r);
      drawStick(g,w*.881,bottom+dy*.71,s*.8,'#edb07c',.12,r);
      grid=[];
      course.rows.forEach((row,j)=>{
        const y=Y(j);
        row.cells.forEach((n,i)=>{
          const x=X(row,i), l=x-dx*.5, u=y-dy*.5, b=y+dy*.5, right=x+dx*.5;
          const rough=()=>r()*5-2.5;
          const shape=`M${l+rough()} ${u+rough()}Q${x} ${u+rough()} ${right+rough()} ${u+rough()}L${right+rough()} ${b+rough()} Q${x} ${b+rough()} ${l+rough()} ${b+rough()}Z`;
          const cell=new Path2D(shape);
          grid[n]={n,x,y,cell,j,hit:course.bags.includes(n)};
          path(g,cell,null,0,'#e1efd910');
          chalk(g,cell,white,weight,r);
        });
      });
      for(let i=0;i<4500;i++) {
        const a=grid[1+Math.floor(r()*(grid.length-1))];
        const x=r()-.5,y=r()-.5;
        const vx=i%2?Math.sign(x)*.5*dx+r()*12-6:x*dx;
        const vy=i%2?y*dy:Math.sign(y)*.5*dy+r()*12-6;
        g.fillStyle=i%3?'#fff8dc37':'#3953486b';
        g.fillRect(a.x+vx,a.y+vy,r()*1.65,r()*2.2);
      }
      paint(performance.now());
    }
    function targets() {
      return (grid||[]).filter(a=>a.hit).map(a=>({n:a.n,x:(a.x-dx*.49)/w*100,y:(a.y-dy*.49)/h*100,
        width:dx*.98/w*100,height:dy*.98/h*100}));
    }
    function shoesAt(state) {
      const row=course.rows[course.way[state.k-1]], y=row?Y(course.way[state.k-1]):Y(0)+dy*1.04;
      const single=row?.cells.length===1;
      const turn=state.k>=course.rows.length;
      const spread=!row?dy*.24:single?0:dx/2;
      return [-1,1].map((d,i)=>({
        type:i?'right':'left', x:w/2+(row?.offset||0)*dx+d*spread, y, angle:(turn?Math.PI:0)+d*.13,
        visible:!row || state.foot==='both' || (state.foot==='left'?!i:i)
      }));
    }
    function paint(t) {
      if(!base || !run) return;
      const g=ctx;
      g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(base,0,0);
      g.scale(dpr,dpr);g.lineCap=g.lineJoin='round';
      const goal=Hop.step(course,run.bag,run.k,run.marks);
      const after=Hop.step(course,run.bag,run.k+1,run.marks);
      const lost=run.phase==='lost',won=run.phase==='won',toss=run.phase==='toss';
      const r=rand(90);
      const p=flight?Math.max(0,Math.min(1,(t-flight.time)/flight.duration)):1;
      const start=flight?.start;
      const arc=Math.sin(Math.PI*p);
      const mix=(a,b,v=p)=>a+(b-a)*v;
      const hNum=Math.min(dy*.61,Math.max(24,dy*.52));
      grid.forEach(({n,cell,x,y,j,hit})=>{
        let color=white;
        if(toss && hit) {
          path(g,cell,null,0,'#8ae2bc42');
          const ring=new Path2D();ring.ellipse(x,y,n>9?Math.min(dx*.44,dy*.61):dy*.415,dy*.402,n>9?-.05:n*.4,0,tau);
          g.save();g.setLineDash([6,6]);path(g,ring,gold,2.8);g.restore();
          color=gold;
        } else if(!toss && !won && n!==run.bag) {
          if(j===goal.index) {
            path(g,cell,null,0,lost?'#ffcca9':'#ffe499');
            g.save();g.clip(cell);
            for(let z=-dx;z<dx;z+=4+r()*6) {
              path(g,`M${x+z} ${y+dy*.45}l${dy*.83} ${-dy*.95}`,'#fffce148',r()*3+2);
            }
            g.restore();
            chalk(g,cell,lost?red:'#ffd16d',5,r);
            color='#69462c';
          } else if(j===after?.index && !lost) {
            path(g,cell,null,0,'#8ae2bc3b'); color=mint;
          }
        }
        const standing=run.k>0 && j===course.way[run.k-1] && 
          (run.foot==='both'||course.rows[j].cells.length===1||n!==run.bag);
        if(!standing || p<.55) digit(g,n,x,y,toss&&hit?hNum*.86:hNum,color);
        if(run.marks && !won && !standing && course.rows[j].cells.length===1) {
          const returning=run.k>=course.rows.length && j<course.rows.length-1;
          const mark=Hop.step(course,run.bag,returning?course.way.length-1-j:j,run.marks);
          const dir=mark.need==='left'?-1:1;
          g.save();
          g.translate(x+dir*dx*.33,y);
          const s=Math.min(dx*.009,dy*.016);
          g.scale(s*dir,s);
          chalk(g,'M-9 0L9 0M1 -8L10 0 0 9',j===goal?.index&&!toss?'#71411f':gold,3.9,r);
          g.restore();
        }
      });
      if(!toss && !won) {
        // Point into the open square, never at the beanbag.
        const sideFor=step=>step.blocked?(step.need==='right'?1:-1):(step.back?1:-1);
        const side=sideFor(goal);
        const x=grid[goal.cells.at(side===1?-1:0)].x+side*(dx*.5+32);
        const y=Y(goal.index);
        g.save();g.translate(x,y);g.scale(-side*Math.min(1,dy/65),Math.min(1,dy/65));
        if(!lost && !goal.marked) {
          chalk(g,'M-21 1 13 0M0 -14 16 0 0 14',gold,5,r);

        } else if(lost) chalk(g,'M-12 -13 13 14 M13 -13 -12 14',red,6,r);
        g.restore();
        if(after && !lost && !after.marked) {
          const dir=sideFor(after),target=grid[after.cells.at(dir===1?-1:0)];
          const xx=target.x+dir*(dx/2+21);
          chalk(g,`M${xx+dir*6} ${target.y-8}l${-dir*8} 8 ${dir*8} 8`,mint,3.4,r);
        }
      }
      const shoes=shoesAt(run), before=shoesAt(start||run);
      const taking=!!(start && start.k<run.pickupAt && run.k>=run.pickupAt);
      const jumping=start && start.k!==run.k;
      const shake=lost?Math.sin(p*5*Math.PI)*arc*6:0;
      const size=dy*(toss?1.01:.97);
      const mood=lost?'oops':won||run.k===run.pickupAt?'happy':'calm';
      for(const [i,a] of shoes.entries()){
        const b=before[i];
        const scale=jumping?mix(b.visible?1:.12,a.visible?1:.12):+a.visible;
        if(scale<.15)continue;
        const x=mix(b.x,a.x)+shake,y=mix(b.y,a.y);
        const lift=jumping?arc:0;
        oval(g,x-2,y+size*.12,size*.26*scale,size*.39*scale,'#10251947');
        stamp(g,a.type,x,y-lift*size*.17,size*scale*(1+lift*.26),mix(b.angle,a.angle)+shake*.026,mood,1);
        if(jumping && a.visible && p>.55 && p<1) {
          g.save();g.globalAlpha=(1-p)*1.9;
          for(let v=0;v<15;v++) {
            const u=r()*tau;
            oval(g,x+Math.cos(u)*size*p*.52,y+Math.sin(u)*size*p*.47,1+r()*2,1+r()*2,white);
          }
          g.restore();
        }
      }
      if(run.bag) {
        const point=grid[run.bag];
        let x=point.x,y=point.y, z=1,spin=-.17;
        if(run.k>=run.pickupAt) {
          const carryX=w*.102, carryY=h*.51;
          const ease=taking?p:1;
          x=mix(x,carryX,ease);y=mix(y,carryY,ease)-(taking?arc*dy*.8:0);
          z=mix(1,Math.min(.77,83/dy),ease); spin+=ease*tau;
          if(ease===1) {
            g.save();g.translate(x+Math.min(dy*.32,29),y+Math.min(dy*.32,29));
            chalk(g,'M-6 -4 1 3 15 -14',gold,4,r);
            g.restore();
          }
        } else if(start && !start.bag) {
          x=mix(w/2,x)+arc*44;y=mix(Y(0)+dy,y)-arc*dy;
          spin+=p*tau;z+=arc*.37;
        }
        stamp(g,'bag',x,y,dy*z,spin,mood,1);
      }
      if(lost && goal.blocked) {
        const a=grid[run.bag];
        g.save();g.translate(a.x+dy*.42,a.y); g.scale(.74,.74);
        chalk(g,'M-14 -13 12 12M13 -14 -12 13',red,7,r);
        g.restore();
      }
      if(won) {
        const r=rand(718);
        for(let i=0;i<30;i++){
          const x=r()*w*.85+w*.07,y=h*.54+r()*h*.36;
          const a=2+r()*3;
          path(g,`M${x} ${y-(1-p)*50}l${r()*8-4} ${a}`,[mint,gold,'#ffba91'][i%3],a*.75);
        }
      }
      if(p<1 && !paused) raf=requestAnimationFrame(paint);
      else flight=null;
    }
    function show(state,from=null) {
      cancelAnimationFrame(raf);
      const resized=!run||state.id!==run.id;
      run={...state}; course=Hop.courses[run.id];
      flight=from && !motion.matches && !paused?{start:from,time:performance.now(),
        duration:!from.bag?356:run.phase==='lost'?277:run.k===run.pickupAt?330:run.k===course.rows.length?268:174}:null;
      if(resized) layout(); else paint(performance.now());
    }
    new ResizeObserver(()=>{if(run){cancelAnimationFrame(raf);layout()}}).observe(canvas);
    return {show,targets,stop(value) {
      paused=value;
      cancelAnimationFrame(raf);flight=null;
      if(run) paint(performance.now());
    }};
  }
  window.Chalk={drawing,icon};
})();

