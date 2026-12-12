'use strict';
const painter = (() => {
  const canvas=document.querySelector('#field'), g=canvas.getContext('2d');
  const {at,oval,shape,ink,random,star,palettes,flower,leaf,bee}=Art;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const sprites=new Map(), ground=document.createElement('canvas');
  let size, left, top, field, state, raf, effect, preview, layers;
  // Join the outside hex edges into a scalloped contour. Shared edges disappear.
  function border(mask) {
    const edges = new Map(), path=new Path2D();
    const key=([x,y])=>Math.round(x*10)+','+Math.round(y*10);
    for(const c of field.cells) if(c.bit & mask) {
      const corners=Array.from({length:6},(_,i)=>{
        const a=Math.PI*(i+.5)/3;
        return [c.x*100+Math.cos(a)*57.735,c.y*100+Math.sin(a)*57.735];
      });
      corners.forEach((p,i)=>{
        const q=corners[(i+1)%6];
        if(edges.get(key(q))?.some(pair=>key(pair[1])===key(p))) {
          const keep=edges.get(key(q)).filter(pair=>key(pair[1])!==key(p));
          if(keep.length) edges.set(key(q),keep); else edges.delete(key(q));
        } else edges.set(key(p),[...(edges.get(key(p))||[]),[p,q]]);
      });
    }
    while(edges.size) {
      const start=edges.keys().next().value;
      let k=start,origin;
      do {
        const list=edges.get(k),[p,q]=list.pop();
        if(!list.length)edges.delete(k);
        const mid=[(p[0]+q[0])/2,(p[1]+q[1])/2];
        if(!origin) { origin=mid; path.moveTo(...mid); }
        else path.quadraticCurveTo(...p,...mid);
        k=key(q);
        if(k===start) {
          path.quadraticCurveTo(...q,...origin);
          path.closePath();
        }
      } while(k!==start);
    }
    return path;
  }
  function sprite(k,i) {
    const key=k*4+i;
    if(!sprites.has(key)) {
      const c=document.createElement('canvas');
      c.width=c.height=288;
      const ctx=c.getContext('2d');
      at(ctx,144,144,2.88,0,g=>flower(g,k,i));
      sprites.set(key,c);
    }
    return sprites.get(key);
  }
  function context(g) {
    g.setTransform(size,0,0,size,left,top);
    g.lineJoin=g.lineCap='round';
  }
  function background() {
    const b=ground.getContext('2d');
    context(b);
    const rand=random(6374);
    const island=border(field.full);
    b.save();b.translate(1,4);shape(b,island,'#c0a8845c','#c0a8845c',23);b.restore();
    shape(b,island,'#fffae8','#998a69',21);
    shape(b,island,'#dfe8c9','#fffced',18);
    shape(b,island,'#e5ebd1','#c0c99d',4);
    for(const c of field.cells) {
      const x=c.x*100,y=c.y*100;
      const angle=rand()*6.28;
      for(let j=0;j<3;j++) {
        at(b,x,y,.92+rand()*.23,angle+j*2.2,()=>{
          b.translate(0,-17);leaf(b,j%2);
        });
      }
      for(let j=0;j<5;j++){
        const t=rand()*6.28;
        oval(b,x+Math.cos(t)*45,y+Math.sin(t)*45,1.35,1.9,'#83966385');
      }
      // Leave narrow gaps between islands legible.
      if(c.near.length>4)continue;
      for(let j=0;j<6;j++) {
        const a=j*Math.PI/3,dx=Math.cos(a),dy=Math.sin(a);
        if(field.cells.some(d=>Math.hypot(c.x+dx-d.x,c.y+dy-d.y)<.96)||rand()>.34)continue;
        at(b,x+dx*56,y+dy*56,.55+rand()*.22,a+Math.PI/2,g=>{
          at(g,0,0,1,.5,leaf);
          at(g,0,-1,.78,-.59,g=>leaf(g,true));
          shape(g,'M0 0 Q-3 -20 3 -35',null,'#697654',1.35);
          oval(g,3,-35,3,4,'#fcdf90',ink);
        });
      }
    }
    for(const [x,y,a] of [[-1,-.57,-.4],[1,.65,2.5],[-1,.67,-1],[1,-.64,1.6]]) {
      at(b,(canvas.width/2-left)/size+x*canvas.width*.423/size,
        (canvas.height/2-top)/size+y*canvas.height*.51/size,.7,a,()=>{
          if(field.cells.some(c=>Math.hypot(c.x*100-(b.getTransform().e-left)/size,c.y*100-(b.getTransform().f-top)/size)<100))return;
          oval(b,0,0,6,11,'#f3ac91','#98664d',1,.72);
          oval(b,16,-17,2,2,'#bf9462');oval(b,23,-12,1.2,1.2,'#bf9462');
          oval(b,-10,7,4,7,'#f8cda1','#b38b67',1,1.2);
        });
    }
  }
  function resize() {
    if(!field)return;
    const d=Math.min(devicePixelRatio||1,3);
    canvas.width=ground.width=Math.max(1,Math.round(canvas.clientWidth*d));
    canvas.height=ground.height=Math.max(1,Math.round(canvas.clientHeight*d));
    const xs=field.cells.map(c=>c.x),ys=field.cells.map(c=>c.y);
    const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys);
    size=Math.min(canvas.width/(w+1.87),canvas.height/(h+1.96),d*132)/100;
    left=(canvas.width-size*100*w)/2-size*Math.min(...xs)*100;
    top=(canvas.height-size*100*(h-.08))/2;
    background();
    draw(performance.now());
  }
  function draw(time) {
    cancelAnimationFrame(raf);
    if(document.hidden||!state)return;
    const elapsed=effect?time-effect.start:Infinity;
    const win=state.mask===field.full;
    if(elapsed>(win?1200:720)||motion.matches)effect=null;
    g.resetTransform();g.clearRect(0,0,canvas.width,canvas.height);
    g.drawImage(ground,0,0);
    context(g);
    const tint=palettes[state.color];
    shape(g,layers,'#fffbef',ink,4.5);
    shape(g,layers,tint[0]+'88','#fffcdf',2.4);
    g.setLineDash([4,5]);shape(g,layers,null,tint[1],1.75);g.setLineDash([]);
    const rand=random(9477);
    for(const [i,c] of field.cells.entries()) {
      const mine=!!(state.mask & c.bit), next=!!(preview & c.bit);
      const x=c.x*100,y=c.y*100;
      let scale=mine?1:.86, k=mine?state.color:c.color;
      let rotate=(rand()-.5)*.6;
      if(effect&&mine) {
        const t=(elapsed-effect.delays[i])/310;
        const fresh=!(effect.old.mask & c.bit);
        if(t<.23&&!fresh)k=effect.old.color;
        if(t<0&&fresh)scale=.86;
        if(t>=0&&t<1) {
          const fold=Math.min(1,t*2.2);
          scale=1+.16*Math.sin(t*Math.PI)-(fresh?.26:.49)*Math.sin(fold*Math.PI);
          if(fresh)scale-=.14*(1-fold);
          rotate+=Math.sin(t*6.28)*.09;
          if(t>.1) {
            g.globalAlpha=(1-t)*(fresh?1:.68);
            oval(g,x,y,20+t*40,20+t*40,null,'#fffef4',5);
            if(fresh)oval(g,x,y,28+t*40,28+t*40,null,tint[1],1.7);
            g.globalAlpha=1;
          }
        }
      }
      if(next) {
        g.setLineDash([5,4]);oval(g,x,y,47,47,'#fff9eb95',ink,1.6);g.setLineDash([]);
        scale=.97;
      }
      at(g,x,y,scale,rotate,g=>g.drawImage(sprite(k,i%4),-50,-50,100,100));
      if(c.mark) {
        oval(g,x,y,17,17,'#fffbea',ink,1.5);
        star(g,x,y,15);
      }
    }
    for(const c of field.cells) if(c.mark) {
      const x=c.x*100+29,y=c.y*100-32;
      const hop=effect?Math.sin(Math.PI*Math.min(1,elapsed/475)):0;
      at(g,x+hop*7,y-hop*12,.85,-.32-hop*.18,bee);
    }
    if(effect) {
      const r=random(8716);
      for(let j=0;j<(win?52:10);j++){
        const c=effect.added[j%effect.added.length];
        const t=(elapsed-effect.delays[field.cells.indexOf(c)]-r()*85)/(win?830:345);
        const a=r()*6.28,rad=(win?158:59)*Math.max(0,t)**.68;
        if(t<=0||t>=1)continue;
        const x=c.x*100+rad*Math.cos(a),y=c.y*100+rad*Math.sin(a)-t*(win?92:22);
        at(g,x,y,Math.sin(t*Math.PI),t*5,()=>{
          if(j%3)oval(g,0,0,3,6,tint[2],tint[1],.8);
          else star(g,0,0,8);
        });
      }
      raf=requestAnimationFrame(draw);
    }
  }
  function display(game,now,old) {
    const changed=field!==game;
    field=game; state=now; preview=0n; effect=null;
    layers=border(now.mask);
    if(old&&!motion.matches) {
      // Start a wave at each bee. Route around open paper and unclaimed flowers.
      const queue=field.cells.filter(c=>c.mark);
      const depth=new Map(queue.map(c=>[c,0]));
      for(const c of queue) for(const d of c.near) {
        if(!(now.mask&d.bit)||depth.has(d))continue;
        depth.set(d,depth.get(c)+1);
        queue.push(d);
      }
      const dist=field.cells.map(c=>depth.get(c)||0);
      const factor=Math.min(78,268/Math.max(...dist));
      effect={start:performance.now(),old,delays:dist.map(d=>d*factor),
        added:field.cells.filter(c=>(now.mask&c.bit)&&!(old.mask&c.bit))};
    }
    if(changed)resize();else draw(performance.now());
  }
  function highlight(mask) { preview=mask;draw(performance.now()); }
  function pick(e) {
    const rect=canvas.getBoundingClientRect();
    const x=((e.clientX-rect.left)*canvas.width/rect.width-left)/size;
    const y=((e.clientY-rect.top)*canvas.height/rect.height-top)/size;
    return field.cells.find(c=>Math.hypot(x-c.x*100,y-c.y*100)<=49);
  }
  new ResizeObserver(resize).observe(canvas);
  document.addEventListener('visibilitychange',()=>draw(performance.now()));
  return {display,highlight,pick};
})();
