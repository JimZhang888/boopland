/* The field and the HTML hit targets share one CSS-pixel coordinate system. */
(() => {
  'use strict';
  const PI = Math.PI;
  const clamp = n => Math.min(1, Math.max(0, n));
  const ease = n => 1 - Math.pow(1 - clamp(n), 3);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const keyboards = matchMedia('(hover:hover) and (pointer:fine)');
  const ink = '#5d4738';
  const stones = [
    [11,928,203,207],[217,928,206,207],[425,928,199,207],
    [627,928,198,207],[828,928,206,207],[1036,928,207,207]
  ];
  const hands = [[27,91,572,280],[644,126,583,232],[54,493,541,309],[669,479,568,319]];
  const art = document.getElementById('art');
  const board = document.getElementById('board');
  const ctx = board.getContext('2d');
  const dots = Array.from(document.querySelectorAll('.stone'));
  const flip = document.getElementById('flip');
  const t = BooplandI18n.t;
  let w,h,d,points,track,apex,base,span,handWidth,white;
  let event, start = 0, lastPick, hover = -1, reachFrom = null, wrist = null;
  dots.forEach((el,i) => {
    el.onpointerenter = e => { if (e.pointerType === 'mouse') hover = i; };
    el.onpointerleave = () => hover = -1;
    el.onfocus = () => hover = i;
    el.onblur = () => hover = -1;
  });
  function layout(g) {
    w = board.clientWidth;
    h = board.clientHeight;
    const scale = Math.min(3, devicePixelRatio || 1);
    board.width = Math.round(w * scale);
    board.height = Math.round(h * scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.imageSmoothingQuality = 'high';
    const squat = w / h > 1.25;
    const pattern = squat
      ? [[.121,.246],[.371,.21],[.533,.54],[.116,.71],[.353,.766]]
      : [[.144,.232],[.434,.18],[.520,.526],[.141,.637],[.373,.82]];
    const seed = g.level * 27;
    points = pattern.map(([x,y], i) => [
      w * (x + .02 * Math.sin(seed + i * 4.5)),
      h * (y + .035 * Math.cos(seed + i * 4))
    ]);
    let gap = Infinity;
    for (const [x,y] of points) for (const [a,b] of points) {
      if (x !== a || y !== b) gap = Math.min(gap, Math.hypot(x-a,y-b));
    }
    d = Math.min(w * .18,h * .238, gap * .8,109);
    // Cap the square footprints on both axes so their corners never overlap.
    const hit = Math.max(44, Math.min(d * 1.30, ...points.flatMap(([x,y],i) =>
      points.slice(i+1).map(([a,b]) => Math.max(Math.abs(x-a),Math.abs(y-b)) - 3))));
    points.forEach(([x,y],i) => {
      Object.assign(dots[i].style, {left:x+'px',top:y+'px',width:hit+'px',height:hit+'px'});
    });
    track = .816*w;
    handWidth = Math.min(w*.428, h*.68, 305);
    white = Math.min(d * .97, handWidth * .379);
    base = h - handWidth*.265 - white*.39 - h*.048;
    apex = Math.max(h*.105,white*.6);
    span = base - apex;
    flip.style.left = track / w * 100 + '%';
    flip.style.top = Math.min(h-23,base + white*.57+handWidth*.11)+'px';
  }
  function path(color, size, pairs, fill) {
    ctx.beginPath();
    ctx.moveTo(...pairs[0]);
    for (let i=1;i<pairs.length;i++) {
      const p = pairs[i];
      if (p.length === 2) ctx.lineTo(...p);
      else ctx.quadraticCurveTo(...p);
    }
    if (fill) {ctx.fillStyle = fill; ctx.fill();}
    if (color) {ctx.lineWidth = size; ctx.strokeStyle = color; ctx.stroke();}
  }
  function oval(x,y,a,b,fill,edge,line=1) {
    ctx.beginPath();
    ctx.ellipse(x,y,Math.abs(a),Math.abs(b),0,0,2*PI);
    if (fill) { ctx.fillStyle=fill; ctx.fill(); }
    if (edge) { ctx.strokeStyle=edge; ctx.lineWidth=line; ctx.stroke(); }
  }
  function shadow(x,y,r) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(1,.22);
    const brush=ctx.createRadialGradient(0,0,0,0,0,r);
    brush.addColorStop(0,'#73472555');brush.addColorStop(.6,'#a5764936');brush.addColorStop(1,'#b4945600');
    oval(0,0,r,r,brush);
    ctx.restore();
  }
  function face(i,expression,blink) {
    const happy = expression === 'happy', gasp = expression === 'air';
    const surprise = expression === 'miss';
    for (const side of [-1,1]) {
      const x=side*15;
      oval(x*1.54,7.4,6.4,3.9,i===2?'#b3474180':'#ed7c608e');
      if (surprise) path(ink,3,[[x+side*4,-7],[x-side*3,-2],[x+side*4,1]]);
      else if (happy || blink || i===3) path(ink,3.4,[[x-4,-1],[x,-8,x+4,-1]]);
      else {
        oval(x,-2,3.1,4.5,ink);
        oval(x-.9,-3.7,.95,1.3,'#fffbea');
        if (i===4) path(ink,2.1,[[x-3,-10],[x,-13,x+2,-11]]);
      }
    }
    if (gasp || surprise || (i===1 && !happy)) oval(0,5,3,surprise?5:3.5,'#894f3f',ink,1.4);
    else if (happy || i===0) path(ink,2.4,[[-6,3],[0,6,6,3],[1,17,-6,3]],'#b95d48');
    else if (i===2) path(ink,2.5,[[-7,3],[-4,10,0,4],[4,10,7,3]]);
    else path(ink,2.7,[[-5,4],[0,10,5,4]]);
  }
  function stone(i,x,y,size,angle,expression,clock) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size/100,size/100);
    ctx.drawImage(art,...stones[i],-50,-50,100,100);
    const blink = !reduced.matches && ((clock + i*864) % (3400+i*80))<100;
    face(i,expression,blink);
    ctx.restore();
  }
  function height(r) { return base - 4*r*(1-r)*span; }
  function label(str,x,y,size,color) {
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='600 '+size+'px "Segoe UI","Microsoft YaHei",sans-serif';
    ctx.fillStyle=color;ctx.fillText(str,x,y);
  }
  function lane(spec,open,atRest) {
    const top = height(spec.opening), sweet = height(spec.ideal);
    const left = track - Math.min(.129*w,white*.89), right=2*track-left;
    const width = right-left;
    const bottom=base+white*.41;
    ctx.save();
    const wash=ctx.createLinearGradient(left,top,right,bottom);
    wash.addColorStop(0,open?'#aad995':'#d7e8b9');
    wash.addColorStop(.55,open?'#bee59d':'#e2eecc');
    wash.addColorStop(1,open?'#a8d694':'#dae7bc');
    path(open?'#52834e':'#8fa974',open?2.5:1.5,[
      [left+12,top],[track,top-1,right-11,top],[right,top,right,top+12],
      [right+2,sweet,right,bottom-15],[right,bottom,right-15,bottom],
      [left+17,bottom+1],[left,bottom,left,bottom-16],[left-1,sweet,left,top+14],[left,top,left+12,top]
    ],wash);
    ctx.setLineDash([4,6]);
    path('#90755583',1.8,[[track,apex-1],[track,base]]);
    ctx.setLineDash([]);
    path('#927554b8',1.8,[[track-6,apex+5],[track,apex-2],[track+6,apex+5]]);
    for(const [x,sign] of [[left,1],[right,-1]]) {
      const f=Math.min(10,width*.11)*sign;
      path('#a5783e',1.3,[[x-f*.55,sweet-6],[x+f*.57,sweet],[x-f*.55,sweet+6],[x-f*.55,sweet-6]],'#ffcd61');
    }
    const size=Math.min(17,Math.max(12,width*.14));
    if(atRest && top-apex > size*2) {
      const str=t('zone');
      const y=top+Math.min((sweet-top)*.47,size*1.4);
      ctx.fillStyle=open?'#b4df99':'#ddecbe';
      ctx.fillRect(track-width*.25,y-size*.6,width*.5,size*1.2);
      label(str,track,y,size,'#44623e');
    }
    ctx.restore();
  }
  function sparkle(x,y,size,opacity=1) {
    ctx.save();ctx.globalAlpha=opacity;
    path('#be7f33',1.3,[[x,y-size],[x+size*.1,y-1,x+size*.74,y],[x+size*.1,y+1,x,y+size],
      [x-size*.12,y+1,x-size*.74,y],[x-size*.1,y-1,x,y-size]],'#ffda68');
    ctx.restore();
  }
  function mark(i,x,y,bad) {
    const c=bad?'#b25b3f':'#628969', r=d*.29;
    oval(x,y,r,r,bad?'#fce0cd':'#e1eccf',c,1.3);
    path(c,3,bad?[[x+.49*r,y-.47*r],[x-.5*r,y+.5*r]]:[[x-.49*r,y],[x-.1*r,y+.36*r],[x+.51*r,y-.39*r]]);
    if (bad) path(c,3,[[x-.48*r,y-.47*r],[x+.5*r,y+.5*r]]);
  }
  function hand(style,x,y,angle,scale=1,squish=1) {
    const rect=hands[style], size=handWidth*scale, tall=rect[3]/rect[2]*size;
    const anchor = [[.46,.65],[.46,.1],[.1,.87],[.45,.68]][style];
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(1,squish);
    const a=-anchor[0]*size, b=-anchor[1]*tall;
    // The knitted sleeve continues to the edge of the play surface during a reach.
    if (style===2 || x+size*.48<w) {
      const u=a+size*.94, v=b+tall*(style===2?.07:.26), bot=v+tall*.62;
      const cuff=ctx.createLinearGradient(u,v,u,bot);
      cuff.addColorStop(0,'#73ad9e');cuff.addColorStop(.31,'#a4caba');
      cuff.addColorStop(.8,'#88b3a5');cuff.addColorStop(1,'#6d998b');
      path('#695d49',1.5,[[u,v],[u+size*.59,v-9,u+w+h,v-6],[u+w+h,bot+9],[u+size*.6,bot+12,u,bot]],cuff);
      path('#4c797167',1.8,[[u,bot-4],[u+size*.6,bot+7,u+w+h,bot+4]]);
      for(let j=0;j<12;j++){
        const offset=5+(bot-v-10)*(j+.5)/12;
        path(j%3?'#3b736517':'#fffccc6e',1.2,[[u,v+offset],[u+size*.38,v+offset+(j-5)*1.03,u+w,v+offset+(j-6)*.7]]);
      }
      for(let j=0;j<6;j++){
        const p=u+size*(.13+.27*j), k=j%2;
        path('#46746569',1.4,[[p,bot+2],[p+11,bot-8,p+13+k*2,bot-15]]);
        path('#fff9d653',1.6,[[p+4,bot+1],[p+13,bot-8,p+16+k*2,bot-13]]);
      }
    }
    ctx.drawImage(art,...rect,a,b,size,tall);
    ctx.restore();
  }
  function draw(g,spec,clock) {
    if (!art.naturalWidth || !w || !h) return;
    ctx.clearRect(0,0,w,h);
    const age = reduced.matches ? 3000 : clock - start;
    const r = g.ms/spec.length, open=g.phase==='air' && r>=spec.opening;
    const miss=g.phase==='miss', hit=g.phase==='hit';
    const end=hit||miss;
    const motion=reduced.matches?0:1;
    const lift = event==='toss' && age<330 ? Math.sin(age/330*PI) : 0;
    const pick = event==='pick' && age<268 && g.phase==='air';
    if(!pick)wrist=null;
    const back=g.flipped;
    const turning=event==='flip' && age<180;
    const flipScale=turning ? Math.abs(Math.cos(age/180*PI)) : 1;
    const restY=base+white*.39;
    lane(spec,open,g.phase==='ready');
    const stop = end && age<400 ? Math.sin(Math.PI*age/400) : 0;
    const y = restY + (stop*.16-lift*.34)*white + 1.4*Math.sin(clock/580)*motion;
    const recoil=miss?ease(age/330):0;
    if(!pick) hand(back && (!turning||age>90)?1:hit?3:0,track+recoil*.38*white,y-recoil*.22*white,.105*lift-.05*stop,1,flipScale);
    if(g.phase==='air'&&g.picks.length>1) {
      ctx.save();ctx.setLineDash([4,6]);
      path('#54816890',2,g.picks.map(i=>points[i]));ctx.restore();
    }
    for(let i=0;i<5;i++) {
      const [x,cy]=points[i];
      if(g.removed.includes(i)) continue;
      if(g.picks.includes(i)) {
        mark(i,x,cy,miss&&g.reason==='extra'&&i===g.picks.at(-1));
        continue;
      }
      const active=hover===i && g.phase==='air';
      const bob=active?-.065*d:0;
      shadow(x,cy+d*.449,d*.65);
      stone(i,x,cy+bob,d*(active?1.07:1),[.14,-.115,.1,-.13,.14][i]+motion*.023*Math.sin(i*8+clock/650),active?'happy':'',clock);
      if(keyboards.matches && w>=490) {
        const bx=x+d*.47,by=cy+d*.34;
        oval(bx,by,11,11,'#fff9ec','#c5b69c');
        label(i+1,bx,by,13,'#756451');
      }
    }
    if(pick) {
      const [x,py]=points[lastPick];
      const out = ease(age/128), home = clamp((age-144)/124)**2;
      const qx=track-handWidth*.29;
      const [ax,ay]=reachFrom||[qx,y];
      const hx=ax+(x-ax)*out+(qx-x)*home, hy=ay+(py-ay)*out+(y-py)*home;
      wrist=[hx,hy];
      const angle = lastPick===0 ? 1.29 : lastPick===1 ? 1.13 : .85;
      hand(2,hx,hy,(reachFrom?1:out)*(1-home)*angle,.85);
      if(age<215) stone(lastPick,x+(hx-x)*home,py+(hy-py)*home,d*(1-ease((age-101)/114)),.14,'happy',clock);
    }
    let bx=track, by=height(r);
    if(!end) {
      if(g.phase==='ready') by=y-white*.39;
      if(g.phase==='air') bx+=Math.sin(2*PI*r)*white*.105*motion;
    } else if(hit) {
      by+=(y-white*.39-by)*ease(age/165);
    } else {
      const n=clamp(age/350);
      bx-=white*1.02*n;
      by+=(h-white*.58-by)*n*n;
      if(age>350) by-=white*.4*Math.max(0,Math.sin(Math.PI*(age-350)/210))*clamp(1-(age-350)/480);
      shadow(bx,h-white*.13,white*.61*n);
    }
    if(g.phase==='air' && motion && r>.055 && r<.945) {
      for(let k=-1;k<=1;k+=2) {
        const a=bx+k*white*.34, b=by+(r<.5?1:-1)*white*.44;
        const tail=white*(r-.5)*1.5;
        path('#94693680',1.8,[[a,b],[a+k*3,b-tail*.5,a,b-tail]]);
      }
    }
    stone(5,bx,by,white,miss?.55:motion*(.07*Math.sin(clock/410)+.34*Math.sin(2*PI*r)),
      hit||open?'happy':miss?'miss':g.phase==='air'?'air':'',clock);
    if(g.phase==='ready'||open) {
      const glint=.85+motion*.15*Math.cos(clock/190);
      sparkle(bx-white*.51,by-white*.34,white*.136*glint);
      sparkle(bx+white*.42,by-white*.48,white*.09/glint);
    }
    if(hit && age<720) {
      const f=ease(age/720);
      for(let i=0;i<9;i++) {
        const a=PI*(.96+i*.13);
        sparkle(bx+Math.cos(a)*white*(.43+f*.7),by+Math.sin(a)*white*(.48+f*.9),
          white*(i%2?.1:.065),1-Math.pow(f,3));
      }
    }
  }
  function effect(name, clock, index) {
    reachFrom=name==='pick'?wrist:null;
    event=name;start=clock;lastPick=index;
  }
  function result(canvas) {
    const brush=canvas.getContext('2d');
    brush.drawImage(art,...hands[3],20,30,335,183);
    brush.drawImage(art,...stones[5],102,5,135,135);
    brush.fillStyle=ink;
    for (const x of [145,192]) {
      brush.beginPath();brush.ellipse(x,68,5,8,0,0,2*PI);brush.fill();
    }
    brush.fillStyle='#99513f';
    brush.beginPath();brush.moveTo(155,78);brush.quadraticCurveTo(169,86,181,78);
    brush.quadraticCurveTo(169,107,155,78);brush.fill();
    for(const [x,y] of [[56,33],[284,26],[332,75]]) {
      brush.fillStyle='#f7bb46';brush.strokeStyle='#b87527';brush.lineWidth=2;
      brush.beginPath();brush.moveTo(x,y-20);brush.lineTo(x+6,y-5);brush.lineTo(x+17,y);
      brush.lineTo(x+5,y+5);brush.lineTo(x,y+19);brush.lineTo(x-5,y+6);brush.lineTo(x-16,y);
      brush.lineTo(x-5,y-6);brush.closePath();brush.fill();brush.stroke();
    }
  }
  window.PebbleArt={layout,draw,effect,result};
})();