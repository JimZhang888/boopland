(() => {
  'use strict';
  const {at,arrows,step} = SwitchRail;
  const canvas = document.querySelector('#board canvas'), ctx = canvas.getContext('2d');
  const wrap = canvas.parentElement, source = document.getElementById('art');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const crops = [[60,19,388,493],[540,32,450,478],[1080,84,421,425],
    [71,570,386,428],[525,532,482,457],[1067,618,422,367]];
  const surface = document.createElement('canvas');
  const green = '#287257', gold = '#c78829';
  let b, state, c, W, H, ratio, previous, frame, hover = -1;
  const point = n => [n%b.w*100+60,Math.floor(n/b.w)*100+60];
  const mix = (a,z,t) => a+(z-a)*t;
  const lerp = (a,z,t) => [mix(a[0],z[0],t),mix(a[1],z[1],t)];
  const clamp = t => Math.min(1,Math.max(0,t));
  function path(points,ink,width=2,fill) {
    c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if (fill) {c.fillStyle=fill; c.fill()}
    if (ink) {c.strokeStyle=ink; c.lineWidth=width; c.stroke()}
  }
  function oval(x,y,r,h,fill,stroke,line=2) {
    c.beginPath(); c.ellipse(x,y,r,h,0,0,Math.PI*2);
    if (fill) {c.fillStyle=fill; c.fill()}
    if (stroke) {c.strokeStyle=stroke; c.lineWidth=line; c.stroke()}
  }
  function box(x,y,w,h,r,fill,stroke,line=1.3) {
    c.beginPath();
    c.moveTo(x+r,y);
    c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r);
    c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath();
    if (fill) {c.fillStyle=fill; c.fill()}
    if (stroke) {c.lineWidth=line;c.strokeStyle=stroke;c.stroke()}
  }
  function arrow(x,y,d,size,ink) {
    c.save();c.translate(x,y);c.rotate((d-1)*Math.PI/2);c.scale(size,size);
    path([[-19,.8],[-6,-.4],[18,0]],ink,4.8);
    path([[3,-14],[19,0],[4,14]],ink,4.8);
    c.restore();
  }
  function sprite(k,x,y,size,flip=false) {
    const [a,b,w,h]=crops[k], scale=source.naturalWidth/1536;
    if(!scale || !source.complete || size<=0) return;
    c.save();c.translate(x,y);
    const f=size/Math.max(w,h);
    if (flip) c.scale(-1,1);
    c.drawImage(source,a*scale,b*scale,w*scale,h*scale,-w*f/2,-h*f/2,w*f,h*f);
    c.restore();
  }
  function sparkle(x,y,r,color) {
    path([[x-r,y],[x-r*.19,y-r*.21],[x,y-r*1.24],[x+r*.22,y-r*.25],
      [x+r,y],[x+r*.22,y+r*.18],[x,y+r*1.26],[x-r*.26,y+r*.23]],null,0,color);
  }
  function setup(context) {
    c=context;c.setTransform(ratio,0,0,ratio,0,0);
    c.lineCap='round';c.lineJoin='round';c.imageSmoothingQuality='high';
  }
  function paper() {
    surface.width=canvas.width; surface.height=canvas.height; setup(surface.getContext('2d'));
    box(2,5,W-4,H-6,22,'#d7c6a8');
    box(2,1,W-4,H-5,21,'#eddfc4','#b8a383',1.4);
    box(6,5,W-12,H-13,18,null,'#fff7e4',1.6);
    [...b.layout].forEach((tile,i)=>{
      const [x,y]=point(i), rock=tile==='#', r=12+Math.sin(i)*1.5;
      const tone=c.createLinearGradient(x-40,y-46,x+20,y+44);
      tone.addColorStop(0,rock?'#dfd2bd':'#fffdf4');
      tone.addColorStop(1,rock?'#e9dcc5':'#fff6e5');
      box(x-47,y-45,94,94,r,'#d1bfa1');
      box(x-47,y-47,94,94,r,tone,rock?'#cfbd9f':'#d9c7aa',1.35);
      if(rock) {
        oval(x,y+29,34,6,'#95704c33');
        c.globalAlpha=.77;
        sprite(5,x,y+1,77+5*Math.sin(i*2),i%3===0);
        c.globalAlpha=1;
      }
    });
    // A fixed scattering of pencil flecks. The paper stays still as the train moves.
    let seed=19;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    c.fillStyle='#75583b0b';
    for(let n=0;n<W*H*.096;n++) c.fillRect(10+rand()*(W-20),10+rand()*(H-20),rand()*1.9,.7);
  }
  function resize() {
    if(!b) return;
    W=b.w*100+20;H=b.h*100+20;
    const area=wrap.parentElement.getBoundingClientRect();
    const s=Math.min(area.width/W,area.height/H,1.23);
    wrap.style.width=W*s+'px';wrap.style.height=H*s+'px';
    ratio=s*Math.min(3,window.devicePixelRatio||1);
    canvas.width=Math.ceil(W*ratio);canvas.height=Math.ceil(H*ratio);
    paper();paint();
  }
  function gate(x,y,open) {
    c.save();c.translate(x,y);
    for(const a of [-1,1]) {
      box(a*32-5,0,10,26,3,'#ae9271','#7b5b41',2);
      oval(a*32,0,7,7,open?'#64a678':'#cd6440','#865834',2);
    }
    if(!open){
      box(-37,-6,74,14,4,'#fff8e6','#8b532e',2);
      for(let a=-32;a<=23;a+=16) path([[a+6,-5],[a+13,-5],[a+7,6],[a,6]],null,0,'#cf6740');
    } else path([[-26,0],[26,0]],'#bfddba',3);
    c.restore();
  }
  function track(s,phase) {
    const {legal,preview,guide}=state;
    const flip=legal.some(v=>v.s.left!==s.left);
    for(let i=0;i<b.layout.length;i++) {
      const [x,y]=point(i),tile=b.layout[i],forced=arrows.indexOf(tile);
      const passenger=!!(b.riders[i]&s.left), depot=i===b.depot, hot=legal.find(v=>v.n===i);
      if(depot) box(x-46,y-46,92,92,12,s.left?'#ffedac':'#ffdf71','#e1a249',2.4);
      if(hot) {
        const color=hover===hot.d?'#c5e6bd':'#e4efd8';
        box(x-45.5,y-45.5,91,91,12,depot?null:color,green,3.4);
      }
      if(forced!==-1) {
        box(x-28,y-29,56,56,14,'#d6e6ec','#82a3af',2);
        arrow(x,y-1,forced,.89,'#426e8c');
      }
      if(tile==='=') gate(x,y,!s.left);
      if(depot) {
        if(!s.left) {
          sparkle(x+33,y-29,7,'#ac6e1f');
          sparkle(x-32,y-23,5,'#b0671a');
        }
        sprite(4,x,y+2,75);
      }
      if(passenger && !(previous && previous.pick===i)) {
        const waiting=phase.type==='enter'?Math.sin(Math.PI*phase.p):0;
        oval(x,y+33,25,4.3,'#98652325');
        sprite(3,x,y+1-4*waiting,73,x>W*.58);
      }
      if(hot) {
        if(passenger||depot||forced!==-1||tile==='=') {
          oval(x-32,y-32,12,12,green,'#fff9ee',1.2);
          arrow(x-32,y-32,hot.d,.34,'#fffef6');
        } else arrow(x,y,hot.d,hover===hot.d?1.08:.95,green);
      }
    }
    if(flip && !previous && !guide) {
      const [x,y]=point(at(s.body,s.body.length-1));
      c.setLineDash([6,6]);box(x-44,y-44,88,88,13,'#dcefe065',green,2.5);c.setLineDash([]);
    }
    if(preview!=null) {
      const [x,y]=point(preview);
      box(x-43,y-43,86,86,12,null,'#b55130',3);
      oval(x+30,y-30,14,14,'#a3482b');
      path([[x+25,y-35],[x+35,y-25]],'#fffaf0',3);
      path([[x+25,y-25],[x+35,y-35]],'#fffaf0',3);
    }
  }
  function rail(pts) {
    for(let i=1;i<pts.length;i++) {
      const [x,y]=pts[i-1], [a,z]=pts[i];
      path([[x,y+11],[a,z+11]],'#805331',14);
      path([[x,y+10],[a,z+10]],'#d39a56',9);
      path([[x,y+8],[a,z+8]],'#f1c287',2.4);
    }
  }
  function car([x,y],kind,bounce=0) {
    oval(x,y+36,kind===0?33:36,6,'#73461b24');
    if(!kind) {
      box(x-44,y-44,88,88,15,'#a4d6b654','#408369',2.3);
      sprite(0,x,y-1-bounce,85);
    } else sprite(kind,x,y+2-bounce,kind===1?77:79);
  }
  function train(s,phase) {
    const {type,p}=phase, pts=Array.from(s.body,k=>point(at(k))),end=pts.length-1;
    if(type==='roll') {
      const u=p*p*(3-2*p);
      for(let i=0;i<pts.length;i++) pts[i]=lerp(point(at(previous.from.body,i)),pts[i],u);
    }
    const swapping=type==='flip';
    rail(pts);
    for(let i=end;i>=0;i--) {
      if(swapping && i===end && p<.43) {
        const [x,y]=pts[i];
        sprite(3,x,y-12*Math.sin(p/.43*Math.PI),74-25*p);
      } else {
        const kind=swapping&&i===end-1&&p<.24 ? 0 : swapping&&i===0&&p<.67 ? 1 :
                   i===0 ? 0 : i===end ? 1 : 2;
        const lift=swapping ? Math.sin(clamp((p-.5*(end-i)/end-.11)*2.7)*Math.PI)*6 : 0;
        car(pts[i],kind,lift);
      }
    }
    if(swapping) {
      const v=(end-1)*clamp((p-.08)/.61),j=Math.min(end-2,Math.floor(v));
      const [x,y]=lerp(pts[end-1-j],pts[end-2-j],v-j);
      if(p<.73) {
        oval(x,y,15,15,'#fff6cd9e');
        sparkle(x,y,11,'#fffdf4');sparkle(x,y,8,'#dd922e');
      } else {
        const [hx,hy]=pts[0];
        c.globalAlpha=clamp((1-p)*5);
        for(let k=0;k<6;k++){
          let a=k*1.047+.32,r=36+(p-.7)*38;
          sparkle(hx+Math.cos(a)*r,hy+Math.sin(a)*r,6,k%2?'#d7972e':'#31835b');
        }
        c.globalAlpha=1;
      }
    }
    // Keep station and forced exit visible under an occupied square.
    Array.from(s.body).forEach((k,i)=>{
      const a=at(k),[x,y]=pts[i],d=arrows.indexOf(b.layout[a]);
      if(a===b.depot) {
        box(x-46,y-46,92,92,13,null,'#eba635',4);
        oval(x+30,y+29,15,15,'#ffeb9c','#99652f',1.5);sprite(4,x+30,y+29,24);
      }
      if(d>=0) {
        oval(x+30,y+29,15,15,'#426e8c','#fffef7',1.6);
        arrow(x+30,y+29,d,.45,'#fffef7');
      }
    });
  }
  function showExits(v) {
    const [x,y]=point(at(v.s.body));
    box(x-42,y-42,84,84,14,'#fffbedcf',green,3.4);
    sprite(0,x,y,67);
    for(let d=0;d<4;d++) {
      if(!step(b,v.s,d)) continue;
      const a=x+[0,45,0,-45][d],z=y+[-45,0,45,0][d];
      oval(a,z,13,13,green,'#fff9ed',2);
      arrow(a,z,d,.4,'white');
    }
  }
  function clue({trail,land,target,exit,trace,first}) {
    if(trace) {
      const pts=trail.map(point);
      // Only draw the connecting dots in the gap around occupied cells.
      for(let i=1;i<pts.length;i++) {
        for(let j=0;j<10;j++) {
          const n=trail[i-(j<5?1:0)];
          if((j<4||j>6)&&(n===target || n===land || state.s.body.includes(String.fromCharCode(n)) ||
             b.layout[n]!=='.' && !/\d/.test(b.layout[n]))) continue;
          const [x,y]=lerp(pts[i-1],pts[i],j/10);
          oval(x,y,3,3,'#a15e24','#fff6cf',1);
        }
      }
    }
    const [a,z]=point(target);
    box(a-41,z-41,82,82,13,null,'#d68a20',4);
    const [sx,sy]=point(trail[1]);
    const off=trail[1]===target||arrows.includes(b.layout[trail[1]])? -31:0;
    oval(sx+off,sy+off,off?14:20,off?14:20,'#ab5c21','#fff9df',2);
    arrow(sx+off,sy+off,first,off ? .42 : .62,'white');
    if(land!=null) {
      const [x,y]=point(land);
      c.setLineDash([9,5]);box(x-40,y-40,80,80,14,null,green,3.5);c.setLineDash([]);
      oval(x+23,y-23,21,21,'#f9fbe6',green,2);
      sprite(0,x+23,y-23,34);
      if(exit!=null){
        const tx=x+[0,43,0,-43][exit],ty=y+[-43,0,43,0][exit];
        oval(tx,ty,12,12,green);arrow(tx,ty,exit,.36,'white');
      }
    }
  }
  function paint(t=performance.now()) {
    if(!state || !b) return;
    const p=previous?clamp((t-previous.time)/previous.ms):1;
    if(p>=1) previous=null;
    const phase={p,type:previous?.type};
    setup(ctx);c.clearRect(0,0,W,H);
    c.drawImage(surface,0,0,surface.width/ratio,surface.height/ratio);
    track(state.s,phase);
    if(state.line?.length>1){
      const pts=state.line.map(point);
      path(pts,'#fff8df',17);
      path(pts,'#bf7e24',8);
      for(const [x,y] of pts)oval(x,y,9,9,'#ffdf7d','#91501b',2);
    }
    train(state.s,phase);
    const boarding=state.legal.find(v=>v.d===hover&&v.s.left!==state.s.left);
    if(state.guide) clue(state.guide);
    else if(boarding&&!previous) showExits(boarding);
    if(previous&&!document.hidden){
      cancelAnimationFrame(frame);frame=requestAnimationFrame(paint);
    }
  }
  function render(data,anim) {
    state=data;hover=-1;
    cancelAnimationFrame(frame);
    previous=anim && !reduced.matches?{...anim,time:performance.now()}:null;
    if(b!==data.b){b=data.b;resize()}else paint();
  }
  function stop() {
    previous=null;cancelAnimationFrame(frame);paint();
  }
  function target(n) {
    const [x,y]=point(n);
    return 'left:'+(x-48)/W*100+'%;top:'+(y-48)/H*100+'%;width:'+9600/W+'%;height:'+9600/H+'%';
  }
  function hit(x,y) {
    const rect=canvas.getBoundingClientRect();
    const a=Math.floor(((x-rect.left)/rect.width*W-10)/100);
    const z=Math.floor(((y-rect.top)/rect.height*H-10)/100);
    return a<0||z<0||a>=b.w||z>=b.h?-1:z*b.w+a;
  }
  new ResizeObserver(resize).observe(wrap.parentElement);
  window.addEventListener('resize',resize);
  window.TrackArt={render,stop,target,hit,hover(d){hover=d;paint()}};
})();