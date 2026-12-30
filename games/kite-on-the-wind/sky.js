const KiteSky=(()=>{
  'use strict';
  if(typeof KiteFlight==='undefined')return null;
  const canvas=document.getElementById('sky'), c=canvas.getContext('2d');
  const launch=document.getElementById('launch');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const F=KiteFlight, tau=2*Math.PI, ink='#795031';
  let w=0,h=0,last,raf=0,idle=0;
  function load(url){
    const img=new Image();
    img.onload=()=>{if(last)paint(...last);};
    img.src=url;return img;
  }
  const kites=F.rigs.map((r,i)=>load(r.name+(i?'.svg':'.webp')));
  const reel=load('reel.webp');
  function size(){
    const rect=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2);
    w=rect.width;h=rect.height;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    if(w&&h)c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    if(last)paint(...last);
  }
  function path(d,stroke=ink,width=1,fill=''){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
  }
  function circle(x,y,r,fill,stroke){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=1.1;c.stroke();}
  }
  function text(str,x,y,font=14,color='#514835'){
    c.font='600 '+font+'px Georgia,serif';c.textAlign='center';c.textBaseline='middle';
    c.lineWidth=3;c.strokeStyle='#fff6e3';c.strokeText(str,x,y);
    c.fillStyle=color;c.fillText(str,x,y);
  }
  function stream(x,y,scale,dir){
    c.save();c.translate(x,y);c.scale(dir<0?-scale:scale,scale);
    path('M-66 6Q-37-6 2-5T51-17Q60-31 44-30Q34-27 38-19M-39 6Q-20 2 20 1T74-11M1 8Q26 4 40 5','#c29558',1.3);
    path('M-54 12Q-43 9-36 9M56-23Q58-29 49-32','#c29558',.8);
    c.restore();
  }
  function flag(x,y,d,k,t,gold){
    c.save();c.translate(x,y);c.scale(gold?-k:k,d*k);
    const wave=Math.sin(t*3+x*.006)*3;
    path('M-2 0L-3 26Q-1 28 1 26L2 0Z',ink,1,'#cf9a58');
    path('M0 4L-1 24','#ffe1a0',1);
    path('M2 4q9 -3 17 0t19 '+wave+'l-7 7 5 5q-7 3-17 0t-18 1Z',gold?'#9e6426':'#9a4a2a',1,gold?'#ecae37':'#ce5938');
    path('M2 6q8-2 16 0t13 '+wave+'M3 15Q10 13 17 15','#ffbc76',1.3);
    path('M4 4V16M8 5l-2 6m5-6-3 7m6-7-2 4','#9c492a',.65);
    circle(0,0,3.1,'#ffedbd',ink);
    c.restore();
  }
  function streamer(x,y,len,dir,t,side,color){
    c.save();c.translate(x,y);
    // Offset each edge along the local normal. An oblique gust must never
    // collapse the two edges into an invisible hairline.
    const spine=[];
    for(let i=0;i<=22;i++){
      const u=i/22,phase=u*8-t*4+side*.45;
      const ripple=(Math.sin(phase)-Math.sin(phase-8*u))*.07;
      spine.push([len*((dir*.77+side*.21)*u+ripple),
        len*(u*(.93-.36*Math.abs(dir))+.035*u*Math.sin(phase))]);
    }
    const points=sign=>spine.map(([x,y],i)=>{
      const a=spine[Math.max(0,i-1)],b=spine[Math.min(22,i+1)];
      const dx=b[0]-a[0],dy=b[1]-a[1];
      const k=sign*Math.max(.95,len*(.021+i*.001))/Math.hypot(dx,dy);
      return [x+k*dy,y-k*dx];
    });
    const edge=points(1),inner=points(-1);
    path('M'+edge.join('L')+'L'+inner.reverse().join('L')+'Z','#985734',.75,color);
    path('M'+points(.28).join('L'),'#ffdda1aa',1.2);
    circle(0,0,Math.max(1.5,len*.015),'#e2aa55',ink);c.restore();
  }
  function fly(s,poster,t,x,y,size,anchorX,anchorY,wind,ahead){
    const stalled=s.tension<.24,tight=s.tension>.85;
    const sag=Math.min(h*.18,(anchorY-y)*.5+10)*(poster?.48:Math.pow(1-s.tension,1.45)*1.8);
    const drift=Math.sin(t*5)*Math.min(7,sag*.16);
    const midX=(anchorX+x)/2+drift,midY=(anchorY+y)/2+sag;
    if(s.outcome==='snap'){
      path('M'+anchorX+' '+anchorY+'Q'+midX+' '+midY+' '+(midX+6)+' '+(midY-8)+'m9 -12 7 -9','#a74727',2);
    }else{
      const rope='M'+anchorX+' '+anchorY+'Q'+midX+' '+midY+' '+x+' '+y;
      path(rope,'#fffbec',3.4);
      path(rope,tight?'#bc4c31':stalled?'#66848c':'#855c3d',tight?2.3:1.45);
      if(tight||s.action){
        c.save();c.translate(midX,midY-sag*.5);c.rotate(Math.atan2(y-anchorY,x-anchorX));
        const a=s.action<0?-1:1;
        c.scale(a,1);
        path('M-7-5L-12 0L-7 5M3-5L-2 0L3 5',tight?'#ae4322':'#7a6140',1.8);c.restore();
      }
    }
    c.save();c.translate(anchorX,anchorY);c.rotate(-.34+.04*Math.sin(t*12)*s.action);
    const rw=Math.min(size*.48,w*.14,h*.14,98);
    if(reel.naturalWidth)c.drawImage(reel,-rw/2,-rw*.232,rw,rw*.464);
    c.restore();
    const theta=(poster?.28+.042*Math.sin(t*1.9):stalled?.99:.12+wind*.23-s.speed*.016)+
      (s.spin>0&&!quiet.matches?tau*(1-s.spin/.7)*(s.trick==='dive'?-1:1):0);
    const pin=[.19,.12,.06,.21][s.rig], py=[.295,.305,.297,.25][s.rig];
    for(const side of [-1,1]){
      const bx=x+size*(side*pin*Math.cos(theta)-py*Math.sin(theta));
      const by=y+size*(side*pin*Math.sin(theta)+py*Math.cos(theta));
      const length=Math.min(size*(poster?.44:.72),Math.max(6,(h-by-4)/(.96-.36*Math.abs(ahead))));
      streamer(bx,by,length,poster?-.86:ahead,t,side,side<0?'#db6041':'#efa63b');
    }
    c.save();c.translate(x,y);c.rotate(theta);
    const img=kites[s.rig].naturalWidth?kites[s.rig]:kites[0];
    const ratio=s.rig?.7:.614;
    if(img.naturalWidth)c.drawImage(img,-size/2,-size*ratio/2,size,size*ratio);
    c.restore();
    if(!poster){
      circle(x,y,4.3,'#fff7d6','#68432b');circle(x,y,2.1,'#713c25');
      if(stalled)path('M'+(x+size*.35)+' '+y+'l5 6 5-6m-10 7 5 6 5-6','#406579',2);
    }
  }
  function posterArt(s,t){
    const narrow=launch.offsetWidth>w*.72;
    const free=narrow?launch.offsetTop:h;
    const size=Math.min(w*(narrow?.62:.364),free*.73,436);
    const x=w*(narrow?.57:.736),y=free*.415+Math.sin(t*1.8)*size*.018;
    const ax=x-size*.41,ay=free*.87;
    c.save();c.globalAlpha=.66;
    stream(x-size*.44,y-size*.25,size/600,1);
    stream(x+size*.32,y+size*.28,size/710,1);
    c.restore();
    flag(x+size*.29,ay-size*.15,1,size/228,t,false);
    fly(s,true,t,x,y,size,ax,ay,.32,-.8);
  }
  function paint(s,poster){
    if(!w||!h)return;
    const t=quiet.matches?0:poster?idle:s.elapsed;
    c.clearRect(0,0,w,h);c.lineCap='round';c.lineJoin='round';
    if(poster){posterArt(s,t);return;}
    const g=s.leg,wind=F.wind(g.pattern,s.legTime),ahead=F.forecast(s);
    const left=F.remaining(s),f=Math.max(0,left/g.duration);
    const bird=Math.min(162,w*.218,h*.277);
    const base=h-.38*bird-5,range=base-.4*bird-5;
    const Y=a=>base-a*range/95;
    const x=w*(.30+.035*wind),y=Y(s.altitude),gx=x+(.855*w-x)*f;
    const label=w<450||h<260?13:16;
    c.save();
    for(let n=0;n<=90;n+=h<240?30:10){
      path('M4 '+Y(n)+'h'+(n%30?5:10),'#b19d80',1);
      if(n%30===0)text(n,25,Y(n),12,'#86795e');
    }
    c.globalAlpha=.52;
    for(let i=0;i<4;i++){
      const u=(.18+i*.29+t*.047*(wind<0?-1:1)+1000)%1;
      stream(u*w,h*[.17,.77,.38,.61][i],Math.min(.94,w/840)*(.56+Math.abs(wind)),wind);
    }
    c.restore();
    const k=Math.max(.42,Math.min(w*.002,h/410,1.17));
    function pair(alt,radius,drift,gold){
      const center=Y(alt),space=range*radius/95;
      const live=Y(alt+drift*Math.sin(f*tau));
      const match=Math.abs(s.altitude-alt)<=radius;
      const fill=gold?'#e5ad39':match?'#78ab84':'#e59762';
      c.save();
      c.fillStyle=fill+(match?'32':'1e');
      c.fillRect(x-bird*.16,center-space,w-x+bird*.16,space*2);
      c.setLineDash([5,5]);
      path('M'+x+' '+center+'H'+w,fill,1.45);
      c.setLineDash([]);
      if(drift)path('M'+gx+' '+center+'V'+live,'#b9a787',1);
      const scale=Math.min(k,g.fork?range*.00185+.18:1.2);
      for(const d of [-1,1])flag(gx,live+space*d,d,scale,t,gold);
      const labelX=w-(w<440?30:45);
      text((gold?'★ ':'')+alt+' m',labelX,center,label,gold?'#955516':match?'#265946':'#913e24');
      c.restore();
    }
    if(g.fork)pair(g.fork,g.radius*.74,0,true);
    pair(g.height,g.radius,g.drift,false);
    const coast=F.coast(s),cx=x+Math.min(1.6,left)/g.duration*(.855*w-x);
    c.save();c.setLineDash([3,4]);
    path('M'+x+' '+y+'Q'+((cx+x)/2)+' '+Y(s.altitude+s.speed*Math.min(left,1.6)*.5)+' '+cx+' '+Y(coast),'#3c7761',2);
    c.restore();
    if(F.canTrim(s)){
      const turn={...s};
      F.trim(turn);
      const mark=Y(F.coast(turn));
      if(Math.abs(mark-Y(coast))>7){
        c.save();c.setLineDash([2,5]);
        path('M'+x+' '+y+'L'+cx+' '+mark,'#a6572e',1.6);
        c.restore();circle(cx,mark,4,'#efad65','#874021');
      }
    }
    fly(s,false,t,x,y,bird,.125*w,h-Math.min(40,bird*.24),wind,ahead);
    if(left>1.5)circle(cx,Y(coast),3.6,'#fff3c8','#315948');
    if(gx-x<bird*.55){
      // Keep the actual boundaries visible when a wing masks the flagpoles.
      for(const d of [-1,1])for(const alt of g.fork?[g.height,g.fork]:[g.height]){
        const mark=Y(alt+(alt===g.fork?0:g.drift*Math.sin(f*tau))+d*g.radius*(alt===g.fork?.74:1));
        path('M'+(gx-6)+' '+mark+'h12','#fff3d8',4);
        path('M'+(gx-6)+' '+mark+'h12','#99502e',1.8);
      }
    }
    if(!quiet.matches&&s.noticeTime>1&&['linked','gold','cleared'].includes(s.notice)){
      c.save();c.globalAlpha=(s.noticeTime-1)/.6;
      for(let i=0;i<10;i++){
        const a=i*tau/10,r=bird*(.57+(1.6-s.noticeTime)*.55);
        circle(x+r*Math.cos(a),y+r*Math.sin(a),2+i%3,i%2?'#d0953d':'#629a78');
      }c.restore();
    }
  }
  function animate(time){
    raf=0;
    if(!last?.[1]||quiet.matches||document.hidden)return;
    if(time/1000-idle>.04){idle=time/1000;paint(...last);}
    raf=requestAnimationFrame(animate);
  }
  function draw(s,poster){
    last=[s,poster];paint(s,poster);
    if(poster&&!raf)raf=requestAnimationFrame(animate);
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&last)draw(...last);});
  quiet.addEventListener('change',()=>{if(last)draw(...last);});
  new ResizeObserver(size).observe(canvas);
  new ResizeObserver(()=>{if(last?.[1])paint(...last);}).observe(launch);
  size();
  return {draw,kites};
})();
