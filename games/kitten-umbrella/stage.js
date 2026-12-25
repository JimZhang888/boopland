window.KittenStage = (() => {
  'use strict';
  const paint=KittenPaint, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const ease=t=>t*t*(3-2*t);
  const angle=.153;

  // A wave is released when all water coming to this row has arrived.
  // Keep the logical time of every transfer independent of viewport size.
  function plan(level,rows,forecast) {
    const segments=[], queues=rows.map(()=>[]), waves=[];
    let end=0;
    function fall(from, col, start, side=0, offset=0) {
      const next=rows.findIndex((row,i)=>i>from && Math.abs(row.x-col)<=1);
      const stop=next===-1?rows.length:next;
      const finish=start+300+145*(stop-from);
      const segment={from,col,start,side,offset,finish,stop};
      segments.push(segment);
      if(next>=0) queues[next].push(segment);
      end=Math.max(end,finish);
    }
    level.rain.forEach((n,i)=>{
      for(let j=0;j<n;j++) fall(-1,i+1,i%3*36+j*110,0,(j-(n-1)/2)*27);
    });
    queues.forEach((group,i)=>{
      if(!group.length) return;
      group.sort((a,b)=>a.col-b.col||a.finish-b.finish);
      const release=Math.max(...group.map(s=>s.finish))+100;
      waves.push({i,release});
      const left=forecast.flows[i].left;
      group.forEach((seg,j)=>{
        const side=j<left?-1:1;
        seg.sideOut=side;
        seg.cross=release+(side<0?j:group.length-1-j)*96;
        seg.leave=seg.cross+370;
        seg.slot=(j-(group.length-1)/2)*Math.min(28,205/group.length);
        fall(i,rows[i].x+2*side,seg.leave,side);
      });
    });
    return {segments,waves,duration:end+360};
  }

  function layout(w,h,level,rows) {
    const n=level.rain.length, count=rows.length;
    const scale=Math.min(w/(100*n+100),h/(264+154*count));
    const height=Math.min(h/scale,725+110*count), width=100*n+100;
    // Extra height in portrait keeps the stream between tiers visible.
    const gap=Math.min((height-225)/count,220);
    const squeeze=clamp((gap-142)/48,0,1)*.21+.79;
    const base=height-81, y0=clamp(height*.046+6,35,44);
    const top=(height-(count-1)*gap-64)*.48;
    const centers=rows.map((r,i)=>({x:r.x*100,y:top+i*gap,rot:r.d*angle}));
    const x=col=>clamp(col*100,30,width-30);
    const px=1/scale;
    return {n,scale,ox:(w-scale*width)/2,oy:(h-scale*height)/2,
      height,width,base,y0,squeeze,centers,x,px};
  }
  function chart(canvas) {
    const c=canvas.getContext('2d');
    let W,H,dpr,geo,slide;
    function resize(){
      const rect=canvas.getBoundingClientRect();
      W=rect.width;H=rect.height;
      dpr=Math.min(devicePixelRatio||1,3);
      canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
    }
    function shape(path,ink,weight=2,fill=null,dash=[]){
      c.setLineDash(dash);
      c.strokeStyle=ink; c.lineWidth=weight;
      if(fill) {c.fillStyle=fill;c.fill(path);}
      c.stroke(path);c.setLineDash([]);
    }
    function stroke(coords,ink,weight,fill,dash){
      shape(new Path2D(coords),ink,weight,fill,dash);
    }
    function ellipse(x,y,rx,ry,fill,ink=fill,weight=.2) {
      const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,2*Math.PI);shape(p,ink,weight,fill);
    }
    function pill(x,y,w,h,fill,ink,weight=1.8){
      const p=new Path2D(),r=h/2;
      p.arc(x-w/2+r,y,r,Math.PI/2,Math.PI*1.5);
      p.arc(x+w/2-r,y,r,-Math.PI/2,Math.PI/2);p.closePath();
      shape(p,ink,weight,fill);
    }
    function label(text,x,y,size,color) {
      c.fillStyle=color; c.font='bold '+size+'px "Trebuchet MS", Arial, sans-serif';
      c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y+size*.055);
    }
    function lift(x,y,draw,k=1,rotation=0,stretch=1) {
      c.save(); c.translate(x,y);c.rotate(rotation);c.scale(k,k*stretch);draw();c.restore();
    }
    function groundShadow(x,y,rx){
      lift(x,y,()=>{
        c.scale(rx,10);
        const ink=c.createRadialGradient(0,0,0,0,0,1);
        ink.addColorStop(0,'#a3714261');ink.addColorStop(.68,'#bb94632e');ink.addColorStop(1,'#ceb89100');
        c.fillStyle=ink;c.fillRect(-1,-1,2,2);
      });
    }
    function sparkle(x,y,t,ink){
      lift(x,y,()=>stroke('M0 -13Q1 -1 9 0Q1 1 0 13Q-1 1 -9 0Q-1 -1 0 -13Z',ink,1.5,ink),.82+.24*Math.cos(t));
    }
    function animate(i,clock){
      if(!geo)return;
      const {x,rot}=geo.centers[i];
      slide={i,x,rot,clock};
    }
    function draw(state,clock) {
      if(!W||!H)return;
      const {level,rows,selected,phase,result,trace,elapsed,hint}=state;
      const run=phase==='running', win=phase==='won', edit=phase==='edit';
      geo=layout(W,H,level,rows);
      const {scale,ox,oy,width,height,base,y0,x,squeeze,centers,px}=geo;
      const k=clamp((height-centers.at(-1).y-74)/210,.81,1);
      const potAt=col=>level.pots.some(([i])=>col===i);
      const sprout=col=>potAt(col)||level.cats.includes(col);
      if(slide&&(clock-slide.clock>=168||!edit||!clock)) slide=null;
      if(slide){
        const p=centers[slide.i], t=clamp((clock-slide.clock)/168,0,1);
        const travel=1-(1-t)**3;
        p.x=lerp(slide.x,p.x,travel);
        p.rot=lerp(slide.rot,p.rot,travel);
        p.y-=Math.sin(t*Math.PI)*5;
      }
      const size=clamp(14*px,25,49);
      const text=clamp(13*px,24,46);
      const dripY=col=>y0+((col*17)%3-1)*(geo.n>7?6:10);
      function rim(row,side){
        const {x,y,rot}=centers[row];
        return {x:x+side*148*Math.cos(rot),y:y+side*148*Math.sin(rot)};
      }
      function bottom(col,stop){
        if(stop===rows.length){
          return base-(potAt(col)?122*k:level.cats.includes(col)?106*k:0);
        }
        const p=centers[stop],delta=col*100-p.x;
        return p.y + Math.sin(p.rot)*delta - squeeze*(84-delta*delta*.0029);
      }
      c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
      c.lineCap=c.lineJoin='round';c.translate(ox,oy);c.scale(scale,scale);
      stroke('M35 '+base+'q'+width*.27+' 6 '+(width-70)+' 0','#ddc6a161',2);
      const water=run?Array(geo.n+2).fill(0):result.water;
      if (run) for(const s of trace.segments) {
        if(s.stop===rows.length&&s.finish<=elapsed)water[s.col]++;
      }

      // Trace only active columns, including the path from a higher drip edge.
      const seen=new Set();
      c.save();
      if(slide)c.globalAlpha=.14+.86*clamp((clock-slide.clock)/168,0,1);
      for(const seg of trace.segments){
        const {from,col,side,stop}=seg;
        const key=from+'-'+col;
        if(seen.has(key)) continue;
        seen.add(key);
        const X=x(col),Y=bottom(col,stop);
        if(from===-1){
          stroke('M'+X+' '+(dripY(col)+22)+'V'+Y,run?'#76abc244':'#74b2c889',Math.max(px,2.1),null,[5,11]);
        }else{
          const tip=rim(from,side), bend=Math.min(Y-5,tip.y+36);
          const path=new Path2D();path.moveTo(tip.x,tip.y);
          path.quadraticCurveTo(X,tip.y,X,bend);
          path.lineTo(X,Y);
          shape(path,run?'#4a98bf5c':'#5ba8cbbd',Math.max(3.5,1.8*px),null,[8,9]);
          const arrow=new Path2D();arrow.moveTo(tip.x,tip.y);
          arrow.quadraticCurveTo(X,tip.y,X,bend);
          shape(arrow,'#408fb7',Math.max(4,2.15*px));
          if(!run){
            lift(X,bend,()=>stroke('M-8 -5L0 4L8 -5','#408fb7',4),Math.max(1,.48*px));
          }
          const v=run?trace.segments.filter(s=>s.from===from&&s.side===side&&s.start<=elapsed).length:
            side<0?result.flows[from].left:result.flows[from].right;
          if(v){
            const y=tip.y-17;
            const r=Math.min(29,Math.max(15,size*.60,v>=10?size*.7:0));
            ellipse(X,y,r,r,run?'#357699':'#eef9fa','#6a9fba',1.8);
            label(v,X,y,Math.min(size*.86,v>=10?40:46),run?'#fffff5':'#225f80');
          }
        }
      }

      c.restore();
      if (!run)level.rain.forEach((n,i)=>{
        if(!n) return;
        for(let j=0;j<n;j++)paint.drop(c,x(i+1)+(j-(n-1)/2)*32,dripY(i+1)+j*12+Math.sin(clock/680+i*3)*3,n>1?.9:1.12);
      });
      // Indicate the active row with two pencil brackets at the canopy edges.
      centers.forEach(({x:X,y:Y,rot},i)=>{
        const selectedRow=(edit||phase==='failed')&&selected===i;
        if(selectedRow&&rows.length>1 || hint?.i===i){
          const tone=hint?'#ac6a29':'#4e755a';
          lift(X,Y-24,()=>{
            for(let side of [-1,1]){
              c.save();c.scale(side,1);
              stroke('M144 -43Q165 -46 165 -32L165 12 M165 34Q165 48 148 46',tone,Math.max(3,1.45*px));
              c.restore();
            }
          },1,rot);
        }
        const bounce=run?trace.segments.filter(s=>s.stop===i).reduce((a,s)=>{
          const u=elapsed-s.finish;
          return u>=0&&u<200?Math.max(a,Math.sin(Math.PI*u/200)*5):a;
        },0):0;
        lift(X,Y+bounce,()=>paint.umbrella(c,i),1,rot,squeeze);
      });

      // One visible reading under every pot. Symbols distinguish exact,
      // overflow and short even with no colour information.
      level.pots.forEach(([col,goal],i)=>{
        const v=water[col],exact=v===goal,over=v>goal;
        const X=x(col),Y=base+35;
        groundShadow(X,base,60);
        lift(X,base,()=>paint.flower(c,i,clock,exact?'joy':over?'wet':'wait'),k);
        if(exact){
          sparkle(X-41,base-118*k,clock/280,'#dba13e');
          sparkle(X+40,base-94*k,clock/310,'#dba13e');
        }
        if(over){
          for(const side of [-1,1])paint.drop(c,X+side*37,base-21+Math.sin(clock/250)*4,.65);
          ellipse(X,base+1,43,5,'#71bad89e');
        }
        const color=exact?'#456b45':over?'#a7442c':'#316684';
        const w=Math.max(82,text*(v>9?2.38:2.1));
        pill(X,Y,w,text*1.52,exact?'#e3eed9':over?'#ffe6d8':'#edf6f7',color,1.7);
        label(v+'/'+goal,X,Y,text,color);
      });
      level.cats.forEach((col,i)=>{
        const X=x(col),wet=water[col]>0, face=col<=geo.n/2?1:-1;
        const tail=!sprout(col-face);
        groundShadow(X,base,68);
        const hit=run?trace.segments.find(s=>s.stop===rows.length&&s.col===col&&elapsed>s.finish):null;
        const jump=hit?Math.max(0,1-(elapsed-hit.finish)/300)*10*Math.sin((elapsed-hit.finish)/80):0;
        const mood=wet&&!edit?'wet':win?'joy':'wait';
        lift(X,base+jump,()=>paint.cat(c,i,clock,mood,face,tail),k*.96);
        if(wet && !run){
          paint.drop(c,X,base-134*k,.89);
          stroke('M'+(X-11)+' '+(base+24)+'l22 20m0 -20l-22 20','#ad523d',Math.max(4.4,px*2));
        }else if(!run){
          stroke('M'+(X-13)+' '+(base+34)+'l9 10l19 -22','#577c50',Math.max(4.7,px*2));
        }
      });
      if(!run)for(const s of trace.segments) {
        if(s.from<0||s.stop!==rows.length||sprout(s.col)) continue;
        const X=x(s.col);
        ellipse(X,base,24,5,'#87c2d994','#6aa0bd',1.6);
        stroke('M'+(X-10)+' '+(base+22)+'l20 20m0 -20l-20 20','#b46542',4.6);
      }

      // Falling, catching, pooling under a seam, then spilling from the tip.
      if(run) for(const seg of trace.segments) {
        const {col,start,finish,stop,from,side,offset}=seg;
        const t=elapsed-start, u=elapsed-finish;
        if(t<0&&from!==-1)continue;
        const X=x(col),Y=bottom(col,stop), spout=from<0?null:rim(from,side);
        if(u>=0&&u<250) {
          for(let sign of [-1,1]){
            paint.drop(c,X+sign*(8+u*.11),Y-19*Math.sin(u*.013),.43*(1-u/250),sign*.62);
          }
        }
        if (u<0) {
          let a=X,b=dripY(col);
          if(from<0) {
            const progress=clamp(t/(finish-start),0,1);
            a+=offset*(1-progress);b=lerp(b,Y,progress*progress);
          } else if(t<115) {
            const progress=t/115;
            a=lerp(spout.x,X,1-(1-progress)**2);
            b=spout.y+progress**2*Math.min(36,(Y-spout.y)*.48);
          } else {
            const progress=(t-115)/(finish-start-115);
            const bend=spout.y+Math.min(36,(Y-spout.y)*.48);
            b=lerp(bend,Y,progress*(.48+.52*progress));
          }
          paint.drop(c,a,b,.94);
        } else if(stop<rows.length&&elapsed<seg.leave) {
          const center=centers[stop],edge=rim(stop,seg.sideOut);
          const v=ease(clamp(u/100,0,1));
          const z=clamp((elapsed-seg.cross)/370,0,1);
          const a=lerp(X,center.x+seg.slot,v);
          const b=lerp(Y,center.y-13+seg.slot*Math.sin(center.rot),v);
          const dx=lerp(a,edge.x,z),dy=lerp(b,edge.y,z);
          ellipse(dx,dy,11.7,10.6,'#68bddc','#326888',1.9);
          ellipse(dx-3,dy-4,3.5,2.7,'#f2fffb');
        }
      }
      return water;
    }
    function hit(e){
      if(!geo)return -1;
      const rect=canvas.getBoundingClientRect();
      const px=(e.clientX-rect.left-geo.ox)/geo.scale;
      const py=(e.clientY-rect.top-geo.oy)/geo.scale;
      return geo.centers.findIndex(p=>Math.abs(px-p.x)<165&&Math.abs(py-p.y+16)<84);
    }
    return {draw,resize,hit,animate,cancel(){slide=null;},get moving(){return !!slide;},get unit(){return geo.scale*100;}};
  }
  return {plan,chart};
})();
