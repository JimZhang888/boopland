'use strict';
const FieldArt = (() => {
  const { crop, star, painter, paper, texture } = Orchard;
  const tau = Math.PI * 2;
  const clamp = n => Math.max(0,Math.min(1,n));
  const ease = n => 1 - (1 - clamp(n))**3;
  const rise = n => Math.sin(Math.PI * clamp(n));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function surface(node,clear=true) {
    const {width:w,height:h} = node.getBoundingClientRect();
    if (!w || !h) return null;
    const d = Math.min(2.5, window.devicePixelRatio || 1);
    const a = Math.round(d*w), b = Math.round(d*h);
    if (node.width !== a || node.height !== b) { node.width = a; node.height = b; }
    const c = node.getContext('2d');
    c.setTransform(a/w,0,0,b/h,0,0);
    c.imageSmoothingQuality = 'high';
    if(clear)c.clearRect(0,0,w,h);
    return {c,w,h};
  }
  function paperWash(c,x,y,w,h,color,stroke,r=8,weight=1.2) {
    c.beginPath(); c.roundRect(x,y,w,h,r);
    c.fillStyle=color; c.fill();
    if (stroke) { c.lineWidth=weight; c.strokeStyle=stroke; c.stroke(); }
  }
  function stars(node,n=0) {
    const c = node.getContext('2d'), {width:w,height:h}=node;
    c.clearRect(0,0,w,h);
    for(let i=0; i<3; i++) star(c,w*(i+.5)/3,h/2,h*.43,n>i);
  }

  function queue(node,seeds,path,diff) {
    const surfaceInfo=surface(node);
    if(!surfaceInfo) return;
    const {c,w,h}=surfaceInfo, rand=Sprout.rng(56);
    const {line,oval}=painter(c,rand);
    const count=seeds.length, current=path.length, col=Math.min(w/count,h*.95,86);
    const bh=Math.min(h-4,col*2.35,136), bw=Math.min(col*.9,bh*.73), r=bh*.49;
    const y=h/2, first=(w-count*col)/2;
    for(let i=0;i<count;i++) {
      const x=first+col*(i+.5), active=current===i, done=i<current;
      c.save(); c.translate(x,y);
      c.rotate((i%3-1)*.012);
      if(done) c.globalAlpha=.42;
      paperWash(c,-bw/2,-bh/2,bw,bh,active?'#fff1b6':'#fffaf0',active?'#bb7f32':'#d5c6a2',
        Math.min(12,col*.22),active?2:1);
      c.setLineDash([2,3]); line(`M${-bw*.4} 0h${bw*.8}`,'#b69b634f',.85); c.setLineDash([]);
      if (diff && i===diff[0]) {
        const yy=(diff[1]-.5)*r;
        oval(0,yy,bw*.46,bh*.24,'#ffd3b0');
        c.beginPath(); c.ellipse(0,yy,bw*.46,bh*.24,0,0,tau);
        c.lineWidth=1.35; c.strokeStyle='#b45b35'; c.setLineDash([3,2]); c.stroke(); c.setLineDash([]);
      }
      for(let s=0;s<2;s++) crop(c,s,seeds[i][s],0,(s-.5)*r,Math.min(r*1.06,bw*1.05));
      if(done) {
        c.globalAlpha=1;
        const radius=Math.min(17,bw*.41);
        oval(0,0,radius+1,radius+1,'#fffbef');
        oval(0,0,radius,radius,'#638151');
        c.fillStyle='#fffef7'; c.font='bold '+Math.max(12,radius*1.26)+'px Georgia, serif';
        c.textBaseline='middle'; c.textAlign='center'; c.fillText(path[i],0,.5);
      }
      c.restore();
    }
  }
  function ranks(node) {
    const display=surface(node);
    if(!display) return;
    const {c,w,h}=display;
    const unit=Math.min(w/4,h*.58), size=Math.min(h*.5,unit*.89);
    const draw=painter(c,Sprout.rng(55));
    for(let s=0;s<2;s++) for(let j=0;j<4;j++) {
      const x=w/2+(j-1.5)*unit, y=h*(.25+s*.5);
      crop(c,s,j,x,y,size);
      if(j<3){
        c.save(); c.translate(x+unit/2,y);
        c.scale(Math.min(1,unit/72),Math.min(1,unit/72));
        draw.line('M-7 0H6 M1-5L6 0 1 5','#9f885d',1.8); c.restore();
      }
    }
  }

  function ground(c,w,h,strip,rand) {
    const {draw,oval,grad,line}=painter(c,rand);
    const t=h/2-strip/2, base=t+strip;
    c.fillStyle=grad(0,0,0,t,'#fffbed','#f4f6d9','#e6eec9'); c.fillRect(0,0,w,t+3);
    c.fillStyle=grad(0,base,0,h,'#e2c297','#f0d3a7','#f6dfbc'); c.fillRect(0,t,w,h-t);
    // Broken pencil scumbles and a few soil grains, confined to the two washes.
    for(let i=0;i<w*h/510;i++) {
      const x=rand(w),y=rand(h), isRoot=y>base;
      oval(x,y,rand(23)+1,rand(6)+1,isRoot?(i%3?'#fffbe41d':'#be74380b'):'#bbd56e0d',-.36);
      if(isRoot && i%3===0) oval(x,y,rand(17)/10+.55,.35+rand(16)/10,'#99663745',rand(50)/20);
    }
    // Anchor each edge point to the same soil datum, never an accumulated offset.
    let edge=`M-2 ${t}`;
    for(let x=0;x<w+32;x+=24) edge+=` Q${x+11} ${t+rand(7)-3} ${x+22} ${t+rand(4)-2}`;
    draw(edge+` L${w+34} ${base} L-4 ${base}Z`,grad(0,t,0,base,'#9f7447','#b28553','#c59c6a'));
    line(`M0 ${base}H${w}`,'#996438a8',1.6);
    for(let x=0;x<w;x+=3){
      const y=t+rand(strip-9)+6;
      oval(x,y,rand(24)/10+1,.55+rand(16)/10,rand(4)?'#693f2547':'#f6dc9f7e',-.28);
    }
    line(edge,'#73924f',Math.max(3,strip*.15));
    c.save(); c.translate(0,-strip*.062); line(edge,'#a1b65c',Math.max(2,strip*.083)); c.restore();
    for(let x=0; x<w; x+=rand(12)+4) {
      oval(x,t+rand(7)-4,rand(5)+1,rand(3)+.65,rand(2)?'#8eab54':'#bcc967',-.24);
    }
  }

  function layout(w,h) {
    const strip=Math.min(53,Math.max(29,Math.min(h*.09,w*.12)));
    const span=(h/2-strip/2-Math.min(12,h*.019))/3, lane=w/4;
    const size=Math.min(span*1.04, lane*1.04), r=Math.min(strip*.52,lane*.35);
    function x(j) { return (j+.5)*lane; }
    function y(s,k) { return h/2+(s?1:-1)*(strip/2+span*(k+.5)); }
    return {strip,span,lane,size,r,x,y};
  }
  function background(c,w,h,L) {
    const rand=Sprout.rng(2145);
    ground(c,w,h,L.strip,rand);
    const {oval,line}=painter(c,rand);
    const {span,x,y,lane,size}=L;
    for(let j=0;j<4;j++){
      if(j) {
        c.setLineDash([4,6]);
        const cx=lane*j;
        line(`M${cx} 11V${y(0,-.33)}M${cx} ${y(1,-.33)}V${h-10}`,'#90644553',1.16);
        c.setLineDash([]);
      }
      for(let s=0;s<2;s++){
        for(let k=0;k<3;k++){
          const cy=y(s,k), cx=x(j);
          const r=size*.324;
          oval(cx,cy,r,r,s?'#fff9e044':'#fffeee6e');
          c.save(); c.beginPath(); c.ellipse(cx,cy,r,r*1.012,.09*j,.1,tau-.02);
          c.strokeStyle=s?'#b58f6173':'#a79f7473'; c.lineWidth=Math.max(1,span*.014);
          c.setLineDash([r*.24,r*.18]); c.stroke(); c.restore();
        }
      }
    }
  }
  function seedDisc(c,x,y,r,j,selected,blocked) {
    const {draw,grad,oval,line}=painter(c,Sprout.rng(571));
    c.save(); c.translate(x,y); c.scale(r/20,r/20);
    oval(1,3,21,20,'#75472247');
    draw('M0-20 C11-20 20-13 20-1 C21 10 13 20 0 20 C-12 21-21 13-20 0 C-20-11-12-20 0-20Z',
      selected?'#ffdc74':blocked?'#ead3b0':grad(0,-20,0,20,'#fffae4','#faebbd'),
      selected?'#a45f24':'#926332',selected?2.4:1.55);
    line('M-14-6Q-10-15-4-15','#fffdf0',1.6);
    c.fillStyle=blocked?'#94694a':'#734e2c';
    c.font='700 24px Georgia, serif'; c.textAlign='center'; c.textBaseline='middle';
    c.fillText(j+1,0,1.3);
    if(blocked===4){
      oval(15,-13,10,10,'#41635a');
      line('M12-17v8m6-8v8','#fff4cd',2.8);
    }else if(blocked){
      oval(15,-13,7.6,7.6,'#b7543e');
      line('M12-16l6 6m-6 0 6-6','#fff4d7',1.9);
    }
    if(selected){
      draw('M-30-6l6 6-6 6 M30-6l-6 6 6 6',null,'#fff0ae',3.2);
    }
    c.restore();
  }
  function germ(c,x,y,r) {
    const {draw,line,leaf,grad,oval}=painter(c,Sprout.rng(731));
    c.save(); c.translate(x,y); c.scale(r/24,r/24);
    oval(1,14,20,4,'#6b422c45');
    line('M-4 9Q-8 15-2 20Q3 23 1 26 M-3 19Q-5 22-9 22','#80522e',4.5);
    line('M-4 9Q-8 15-2 20Q3 23 1 26 M-3 19Q-5 22-9 22','#ffe6aa',2.2);
    line('M0 2Q4-6 1-17','#5b6e31',4);
    leaf(2,-11,-1.07,.88); leaf(2,-11,.93,1.04,1);
    draw('M-2 14 C-19 11-19-6-7-7 Q-3-7 1 1 Q4-8 11-7 C19-4 16 13-2 14Z',
      grad(-4,-8,6,16,'#fff6ae','#f4bf63','#cc8540'),'#764e2b',1.8);
    line('M1 1Q3 6 0 11','#b17330',1.4);
    line('M-10 0Q-12-4-7-4','#fff9ce',2);
    c.restore();
  }
  function plant(c,s,v,x,y,size,angle,stretch=1,happy=false,shade=1){
    const {oval}=painter(c,Sprout.rng(214));
    c.save();
    c.globalAlpha*=shade;
    oval(x+size*.025,y+size*(s?.42:.41),size*.269,size*.06,'#84633f1c');
    crop(c,s,v,x,y,size,angle,stretch,happy);
    c.restore();
  }
  function burst(c,px,py,size,t,s,harvest) {
    if(t<=0||t>=1)return;
    const {oval}=painter(c,Sprout.rng(136));
    const rr=harvest?.57:.43;
    for(let n=0;n<9;n++){
      const angle=(n+.15)*tau/9;
      const x=px+Math.cos(angle)*size*(.17+rr*ease(t));
      const y=py+Math.sin(angle)*size*rr*ease(t)-size*.12*rise(t);
      c.save(); c.globalAlpha=clamp(1.28-t*1.38);
      if(n%3===0) star(c,x,y,size*.1*rise(t));
      else oval(x,y,size*.03*rise(t),size*.063*rise(t),n%2?'#fffdf0':s?'#e68744':'#91b653',angle+.89);
      c.restore();
    }
  }
  function basket(c,x,y,size,s,t){
    if(t<=0||t>=1)return;
    const {draw,line,grad}=painter(c,Sprout.rng(117));
    const z=size*.0105*(.74+.26*rise(t));
    c.save(); c.globalAlpha=clamp(Math.min(t*6,(1-t)*5));
    c.translate(x+size*.15*ease(t),y-size*.12*rise(t)); c.scale(z,z);
    draw('M-34 5 Q-28-57 0-47 Q26-51 34 5',null,'#88532d',5.3);
    line('M-34 5 Q-28-57 0-47 Q26-51 34 5','#e8ae61',2.3);
    crop(c,s,3,0,-11,69,.06,1,true);
    draw('M-36 6L-26 32Q0 39 26 32L36 6Z',grad(0,8,0,35,'#f0bc61','#cb833b'),'#8a512b',2.3);
    line('M-29 17Q0 24 29 17M-27 25Q0 31 27 25M-19 12L-15 33 M0 13V34 M19 12L15 33','#995729',1.6);
    draw('M-37 3Q0 8 37 3Q41 7 37 12Q0 18-37 12Q-41 7-37 3Z','#ffce7c','#88532d',2);
    c.restore();
  }
  function forecast(node,move,j) {
    // Repeat the two new crops outside the pressed column, which may be
    // hidden behind the player's finger. The two sides never share a tally.
    const c=node.getContext('2d');
    c.clearRect(0,0,node.width,node.height);
    c.save();c.scale(2,2);
    for(const side of [0,1]){
      const x=side*83;
      const color=side?'#a55c32':'#5c7742';
      c.save();c.translate(x+7,25);c.scale(1,side?-1:1);
      painter(c,Sprout.rng(1)).line('M0 9V-9 M-5-4L0-10 5-4',color,2.3);
      c.restore();
      if(move.harvests[side]) basket(c,x+31,27,42,side,.5);
      else crop(c,side,move.field[j][side][0],x+36,25,49,0,1,!!move.merges[side]);
      c.fillStyle=color;c.font='bold 16px system-ui'; c.textAlign='center'; c.textBaseline='middle';
      c.fillText('+'+move.merges[side],x+69,26);
    }
    c.restore();
  }
  function varieties(node,side,values,active) {
    const c=node.getContext('2d');
    c.clearRect(0,0,node.width,node.height);
    c.save();c.scale(2,2);
    values.forEach((value,i)=>{
      const x=80*i, here=i===active;
      paperWash(c,x+2,2,75,52,here?'#f5efca':'#fcf9ee',here?'#a07e40':'#ccbfa4',13,here?2:1.3);
      c.fillStyle=here?'#6c5128':'#6a735b';
      c.font='bold 18px Georgia,serif';c.textBaseline='middle';c.textAlign='center';c.fillText(i?'B':'A',x+15,29);
      crop(c,side,value,x+49,28,53);
    });
    c.restore();
  }
  function projection(c,L,move,j,side) {
    const {x,y,size,lane}=L, cx=x(j), stack=move.field[j][side];
    const harvest=move.harvests[side];
    const tone=side?'#a45b27':'#617d38';
    for(let i=0;i<stack.length;i++){
      const fresh=!harvest&&i===0, cy=y(side,i);
      if(fresh) {
        c.beginPath(); c.arc(cx,cy,size*.46,0,tau);
        c.fillStyle='#ffefad';c.fill();
        c.strokeStyle=tone;c.lineWidth=1.8;c.setLineDash([4,3]);c.stroke();c.setLineDash([]);
      }
      plant(c,side,stack[i],cx,cy,size,((i+j+side)%3-1)*.05,1,fresh&&!!move.merges[side],fresh?1:.84);
    }
    if(harvest)basket(c,cx-size*.109,y(side,stack.length),size*.9,side,.5);
    const m=move.merges[side];
    const bx=cx+lane*.308, by=y(side,harvest?stack.length:0)+(side?1:-1)*size*.262;
    const r=Math.max(8.6,Math.min(lane*.145,16.5));
    if(m){
      c.save();c.translate(bx,by);
      paperWash(c,-r,-r*.8,2*r,1.6*r,tone,'#fff6ce',r,.95);
      c.font='700 '+Math.max(10,r*1.04)+'px system-ui';
      c.fillStyle='#fffdf1';c.textAlign='center';c.textBaseline='middle';c.fillText('+'+m,0,.4);
      c.restore();
    }
  }
  function blockedEnd(c,L,j,side) {
    const {x,y,span,lane}=L;
    const cx=x(j)+lane*.316,cy=y(side,2)+(side?1:-1)*span*.214;
    const r=Math.min(lane*.14,16);
    c.save(); c.translate(cx,cy); c.scale(r/10,r/10);
    const {oval,line}=painter(c,Sprout.rng(8));
    oval(0,0,10.8,10.8,'#ffefc7');oval(0,0,9.5,9.5,'#b64b37');
    line('M-4-4L4 4M-4 4L4-4','#fff6ec',2);c.restore();
  }
  function flight(c,L,old,seed,move,j,s,ms) {
    const {x,y,size}=L, cx=x(j);
    const m=move.merges[s], harvested=move.harvests[s], direction=s?1:-1;
    const t0=160, cycle=133;
    const hits=ms<t0?0:Math.min(m,1+Math.floor((ms-t0)/cycle));
    const finish=t0+Math.max(0,m-1)*cycle;
    const settle=clamp((ms-finish)/245);
    let advance;
    if(!m) advance=ease(ms/230)+rise((ms-125)/140)*.055;
    else advance=hits<m?0:-(m-(harvested?0:1))*ease(settle);
    for(let i=hits;i<old.length;i++){
      const u=i+advance;
      const bounce=rise((ms-40-i*34)/230)*.064;
      plant(c,s,old[i],cx,y(s,u),size,((i+j+s)%3-1)*.05,1+bounce);
    }
    const first=clamp(ms/t0);
    const t=hits?clamp((ms-t0-(hits-1)*cycle)/cycle):first;
    const squash=rise(t);
    if(hits<m || !harvested) {
      let at;
      if(!hits) at=(y(s,0)-L.span*direction*.9)*(1-ease(t))+y(s,0)*ease(t);
      else if(hits===m) at=y(s,(m-1)*(1-ease(settle)));
      else at=y(s,hits-1+ease(t));
      const smile=!!hits && settle<.9;
      plant(c,s,seed+hits,cx,at,size*(hits?1+.14*squash:.3+.7*ease(t)),
        (j%2?1:-1)*.09*squash,1+(hits?-.105:.17)*squash,smile);
    } else {
      basket(c,cx,y(s,m-1),size,s,(ms-finish)/392);
    }
    for(let k=0;k<hits;k++) burst(c,cx,y(s,k),size,(ms-t0-k*cycle)/350,s,harvested && k===m-1);
  }

  function make(node) {
    let state, accent=-1, hover=-1, preview=-1, anim, raf, base;
    function paint(now=performance.now(),step=false) {
      if (!state) return;
      // During an impact, only the planted column changes. Reuse the other
      // three columns until the last frame, a resize or a new pointer event.
      const display=surface(node,false);
      if(!display)return;
      const {w,h,c}=display;
      const L=layout(w,h), {x,y,lane,size,r,strip}=L;
      const W=node.width,H=node.height;
      if(!base||base.width!==W||base.height!==H) {
        step=false;
        base=paper(W,H);
        const bc=base.getContext('2d',{willReadFrequently:true});
        bc.scale(W/w,H/h);
        background(bc,w,h,L);
        texture(bc,Sprout.rng(94),.52);
      }
      const age=anim?Math.max(0,now-anim.time):0;
      if(anim && (age > anim.duration || reduced.matches || document.hidden)) anim=null;
      const partial=step&&anim;
      if(partial){
        c.save();c.beginPath();c.rect(lane*anim.plot,0,lane,h);c.clip();
      }
      c.drawImage(base,0,0,w,h);
      for(let j=0;j<4;j++) {
        if(partial&&j!==anim.plot)continue;
        const cx=x(j), current=anim?.plot===j, selected=hover<0 ? accent===j : hover===j;
        const move=state.moves[j];
        const bad=current ? anim.move.blocked : selected && move?.blocked;
        const swing=bad && current ? Math.sin(age*.066)*5*(1-clamp(age/340)):0;
        if (selected || current) {
          const alpha=current?1-clamp(age/anim.duration):1;
          c.save(); c.globalAlpha=alpha;
          c.fillStyle=bad?'#cf593724':'#ffe07c4f';
          c.fillRect(lane*j+1,0,lane-2,h);
          if(!current && selected){
            c.lineWidth=2.2;c.strokeStyle=bad?'#b8533388':'#c99138ac';
            c.beginPath();c.roundRect(lane*j+3,3,lane-6,h-6,17);c.stroke();
          }
          c.restore();
        }
        for(let s=0;s<2;s++) {
          const stack=state.field[j][s];
          if(preview===j&&move&&!bad) {
            projection(c,L,move,j,s);
          } else if (current && !bad) {
            flight(c,L,anim.from.field[j][s],anim.from.seed[s],anim.move,j,s,age);
          } else {
            const blocked=bad & (1<<s);
            if(blocked) {
              paperWash(c,cx-lane*.44,Math.min(y(s,0),y(s,2))-L.span*.45,lane*.88,2.9*L.span,
                '#d975522e','#bf624681',Math.min(size*.27,20),1.6);
            }
            for(let i=0;i<stack.length;i++) {
              const matched=move&&selected&&!bad&&i<move.merges[s];
              const angle=((i+j+s)%3-1)*.05;
              if(matched) {
                c.beginPath(); c.arc(cx,y(s,i),size*.46,0,tau);
                c.fillStyle='#fff6aeed'; c.fill(); c.strokeStyle='#e5af45'; c.lineWidth=1.5;c.stroke();
              }
              plant(c,s,stack[i],cx+(blocked?swing:0),y(s,i),size,angle,1,!!matched);
            }
            if(blocked)blockedEnd(c,L,j,s);
          }
        }
        if(current&&!bad&&age<anim.duration-65) {
          const bump=rise(age/180);
          germ(c,cx,h/2,r*(1.13+.21*bump));
        } else seedDisc(c,cx,h/2,r,j,selected||current,move?.blocked);
        if(current&&!bad && age>160) {
          for(let s=0;s<2;s++) {
            const n=anim.move.merges[s];
            if(!n)continue;
            const k=Math.min(n,1+Math.floor((age-160)/133));
            const drift=clamp((age-160)/(anim.duration-160));
            const bx=cx+lane*.306, by=h/2+(s?1:-1)*(strip*.65+L.span*(drift+.34));
            c.save(); c.globalAlpha=clamp((1-drift)*3);
            const fs=Math.max(13,Math.min(21,lane*.175));
            c.font='800 '+fs+'px system-ui'; c.textAlign='center'; c.textBaseline='middle';
            c.lineWidth=3.4;c.strokeStyle='#fff4cd';c.strokeText('+'+k,bx,by);
            c.fillStyle='#735028'; c.fillText('+'+k,bx,by); c.restore();
          }
        }
      }
      if(partial)c.restore();
    }
    function tick(now,step=false) {
      paint(now,step);
      if(anim) raf=requestAnimationFrame(time=>tick(time,true));
    }
    function show(next,focus=-1,action=null) {
      cancelAnimationFrame(raf); state=next; accent=focus; hover=preview=-1;
      anim=action && {...action,time:performance.now(),duration:action.move.blocked?357:560+133*(Math.max(1,...action.move.merges)-1)};
      tick(performance.now());
    }
    function point(j,project=false) {
      const future=project?j:-1;
      if(future>=0 && anim){ cancelAnimationFrame(raf);anim=null; }
      if(j!==hover||preview!==future){hover=j;preview=future;paint();}
    }
    function stop() { cancelAnimationFrame(raf); anim=null; hover=preview=-1; paint(); }
    return {paint,show,point,stop};
  }
  return {make,queue,ranks,stars,ground,plant,burst,germ,forecast,varieties};
})();
