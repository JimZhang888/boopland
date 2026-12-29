'use strict';
const painter = (() => {
  const canvas=document.querySelector('#field'), g=canvas.getContext('2d');
  const {at,oval,shape,ink,random,star,palettes,flower,bee}=Art;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const ground=document.createElement('canvas');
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
  function context(g) {
    g.setTransform(size,0,0,size,left,top);
    g.lineJoin=g.lineCap='round';
    g.imageSmoothingQuality='medium';
  }
  function background() {
    const b=ground.getContext('2d');
    context(b);
    const rand=random(6374), island=border(field.full);
    // A pale wash follows the garden, leaving holes and islands on bare paper.
    for(const width of [24,14,6])shape(b,island,'#c7cc8420','#c7cc8416',width);
    for(const c of field.cells) {
      const x=c.x*100,y=c.y*100;
      const wash=b.createRadialGradient(x,y,8,x,y,63);
      wash.addColorStop(0,'#a7ae555c');
      wash.addColorStop(1,'#c6ce8100');
      oval(b,x,y,64,64,wash);
      const angle=rand()*Math.PI;
      for(let j=0;j<2;j++) {
        const a=angle+j*3.25,dx=Math.sin(a),dy=-Math.cos(a);
        // Shorter sprigs between neighbours, with a little more growth at the rim.
        const outside=!c.near.some(d=>(d.x-c.x)*dx+(d.y-c.y)*dy>.78);
        at(b,x+dx*31,y+dy*31,(outside?1.22:.87)+rand()*.15,a,Art.sprig);
      }
      if(c.near.length>4)continue;
      for(let j=0;j<6;j++) {
        const a=j*Math.PI/3,dx=Math.cos(a),dy=Math.sin(a);
        if(field.cells.some(d=>Math.hypot(c.x+dx-d.x,c.y+dy-d.y)<.96)||rand()>.31)continue;
        at(b,x+dx*45,y+dy*45,.84+rand()*.35,a+Math.PI/2+rand()*.6-.3,()=>{
          shape(b,'M0 8Q-5 -7 1 -18M-2 -5Q-5 -11 -11 -9',null,'#849356',1.1);
          oval(b,1,-18,3.1,3.7,'#ffcf6a','#bc8843',.9);
          oval(b,-11,-9,2.5,2.6,'#fffdf0','#ac9150',.85);
          oval(b,10,-5,1.6,1.6,'#c3924b');
        });
      }
    }
  }
  function resize() {
    if(!field)return;
    const d=Math.min(3,Math.max(1.5,devicePixelRatio||1));
    canvas.width=ground.width=Math.max(1,Math.round(canvas.clientWidth*d));
    canvas.height=ground.height=Math.max(1,Math.round(canvas.clientHeight*d));
    const xs=field.cells.map(c=>c.x),ys=field.cells.map(c=>c.y);
    const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys);
    size=Math.min(canvas.width/(w+1.56),canvas.height/(h+1.6),d*150)/100;
    left=(canvas.width-size*100*w)/2-size*Math.min(...xs)*100;
    top=(canvas.height-size*100*h)/2;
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
    shape(g,layers,'#fffaf0','#fffdf1',7);
    shape(g,layers,tint[0]+'71',tint[1]+'5c',4);
    g.setLineDash([5,5]);shape(g,layers,null,tint[1],2.2);g.setLineDash([]);
    if(preview) {
      shape(g,preview.path,'#fffbea92','#fffdf3',6);
      g.setLineDash([3,6]);shape(g,preview.path,null,'#43623b',2.6);g.setLineDash([]);
    }
    const rand=random(9477);
    for(const [i,c] of field.cells.entries()) {
      const mine=!!(state.mask & c.bit), next=!!(preview && (preview.mask & c.bit));
      const x=c.x*100,y=c.y*100;
      let scale=mine?1:.91, k=mine?state.color:c.color;
      let rotate=(rand()-.5)*.6;
      if(effect&&mine) {
        const t=(elapsed-effect.delays[i])/310;
        const fresh=!(effect.old.mask & c.bit);
        if(t<.23&&!fresh)k=effect.old.color;
        if(t<0&&fresh)scale=.91;
        if(t>=0&&t<1) {
          const fold=Math.min(1,t*2.2);
          scale=1+.16*Math.sin(t*Math.PI)-(fresh?.26:.49)*Math.sin(fold*Math.PI);
          if(fresh)scale-=.09*(1-fold);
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
        oval(g,x,y,46,46,'#fffef6d9');
        scale=1.02;
      }
      at(g,x,y,scale,rotate,g=>flower(g,k));
      if(c.butterfly&&!mine) {
        at(g,x,y,1,-.12,()=>{
          oval(g,0,0,22,22,'#fffbea',ink,1.5);
          for(const s of [-1,1]){
            oval(g,s*8,-5,6,10,'#97b9c8',ink,1.8,s*.64);
            oval(g,s*6,6,5,7,'#e6a360',ink,1.6,-s*.5);
          }
          oval(g,0,0,2.3,10,ink);
        });
      }
      if(c.mark) {
        oval(g,x,y,17,17,'#fffbea',ink,1.5);
        star(g,x,y,15.5);
      }
    }
    for(const c of field.cells) if(c.mark) {
      const x=c.x*100+30,y=c.y*100-34;
      const hop=effect?Math.sin(Math.PI*Math.min(1,elapsed/475)):0;
      at(g,x+hop*7,y-hop*8,1,-.12-hop*.18,bee);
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
    field=game; state=now; preview=null; effect=null;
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
  function highlight(mask) { preview=mask?{mask,path:border(mask)}:null;draw(performance.now()); }
  function pick(e) {
    const rect=canvas.getBoundingClientRect();
    const x=((e.clientX-rect.left)*canvas.width/rect.width-left)/size;
    const y=((e.clientY-rect.top)*canvas.height/rect.height-top)/size;
    return field.cells.find(c=>Math.hypot(x-c.x*100,y-c.y*100)<=49);
  }
  new ResizeObserver(resize).observe(canvas);
  document.addEventListener('visibilitychange',()=>draw(performance.now()));
  return {display,highlight,pick,resize};
})();
