(function(root) {
  'use strict';
  const {clamp,finish}=Snow;
  const TAU=2*Math.PI;
  const colors=['#b34f32','#23768a','#967028','#c66d1e','#2f7b95','#be4439','#685793'];
  function scene(canvas) {
    const c=canvas.getContext('2d'),art=Illustrate(c);
    const section=document.getElementById('profile'),pen=section.getContext('2d');
    let plotted=null;
    // A true side section along the predicted path makes the air gap visible
    // even when the overhead camera hides the height of a ramp.
    function profile(world,run,frame){
      if(!section.clientWidth)return;
      if(plotted?.run===run&&plotted.frame===frame)return;
      if(section.width!==560){section.width=560;section.height=152;}
      plotted={run,frame};
      pen.setTransform(2,0,0,2,0,0);pen.clearRect(0,0,280,76);
      const X=s=>8+13.8*s,Y=y=>23-8.3*y;
      const dot=(x,y,r,col,stroke)=>{
        pen.fillStyle=col;pen.beginPath();pen.arc(x,y,r,0,TAU);pen.fill();
        if(stroke){pen.lineWidth=1.4;pen.strokeStyle=stroke;pen.stroke();}
      };
      pen.beginPath();pen.moveTo(6,72);
      let j=0;
      for(let k=0;k<=200;k++) {
        let s=k/10;
        while(j<run.points.length-1&&run.points[j].s<s)j++;
        const x=run.points[j].x;
        const y=world.field(x,s);
        pen.lineTo(X(s),Y(y)+(world.water(x,s)?3:0));
      }
      pen.lineTo(X(20),72);pen.closePath();
      const grad=pen.createLinearGradient(0,23,0,72);
      grad.addColorStop(0,'#b5d5df');grad.addColorStop(1,'#e1f2f35e');
      pen.fillStyle=grad;pen.fill();
      pen.strokeStyle='#88a4b359';pen.lineWidth=1.1;pen.stroke();
      for(const [x,s,w,h] of world.pools){
        pen.beginPath();pen.moveTo(X(s-h),Y(-.24*(s-h))+1);pen.lineTo(X(s+h),Y(-.24*(s+h))+1);
        pen.lineWidth=3;pen.strokeStyle='#5ca9b7';pen.stroke();
      }
      pen.beginPath();
      for(let q of run.points)pen.lineTo(X(q.s),Y(q.y)-2);
      pen.setLineDash([3,3]);pen.lineWidth=1.55;pen.strokeStyle='#2a757f';pen.stroke();pen.setLineDash([]);
      for(const [x,s,z=0] of world.fish)dot(X(s),Y(world.field(x,s)+z)-5,3.3,'#fabb51','#ae7136');
      const u=X(19),v=Y(-.24*19);
      pen.beginPath();pen.moveTo(u,v);pen.lineTo(u,v-17);pen.strokeStyle='#945242';pen.stroke();
      pen.lineTo(u+9,v-13);pen.lineTo(u,v-9);pen.fillStyle='#db6652';pen.fill();
      const q=run.points[frame];
      dot(X(q.s),Y(q.y)-3,4.9,'#344f63','#fff9e4');
    }
    let cam,buffer,old,dpr,tiles=[],high=false;
    function resize(top) {
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      high=top;
      dpr=Math.min(2,window.devicePixelRatio||1,1650/Math.max(w,h));
      if(cam&&cam.w===w&&cam.h===h&&cam.high===top&&canvas.width===Math.round(w*dpr))return;
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      c.setTransform(dpr,0,0,dpr,0,0);c.lineJoin=c.lineCap='round';
      cam=Terrain.lens(w,h,top);
      old=null;
    }
    function cells(world) {
      let a=[];
      for(let s=3;s<=17;s+=2)for(let x=-4;x<=4;x++){
        let [u,v]=cam.p(x,s,world.field(x,s));
        a.push({x,s,u,v});
      }
      return a;
    }
    function spot(x,s,world) {
      return cam.p(x,s,world.field(x,s));
    }
    // Freeze the hit plane while dragging. Lifting snow under a finger must
    // not shift the selected grid point back and forth on subsequent frames.
    function pick(u,v,tool,grid=tiles){
      if(!cam)return;
      if(tool===5) {
        const screenX=(u-cam.w/2)/cam.scale,screenY=(v-cam.h/2)/cam.scale+.15;
        const x=Math.round(((cam.A*cam.C+cam.D*.24)*screenX-cam.B*screenY)/(cam.C+cam.A*cam.D*.24));
        return {x:clamp(x,-4,4),s:19};
      }
      let best=cam.scale*1.49,tile;
      for(const a of grid) {
        const d=Math.hypot(a.u-u,a.v-v);
        if(d<best){best=d;tile=a;}
      }
      return tile;
    }
    function trail(points,last,style,size,offset=0,shadow=false,world=null){
      c.beginPath();
      for(let i=0;i<=last;i+=2){
        const a=points[i],x=a.x+offset;
        const y=shadow?world.field(x,a.s):a.y;
        const [u,v]=cam.p(x,a.s,y);
        if(shadow&&a.air>.18)c.moveTo(u,v);
        else c.lineTo(u,v);
      }
      c.strokeStyle=style;c.lineWidth=Math.max(.9,cam.scale*size);c.stroke();
    }
    function ring(u,v,k,col,t,mark) {
      const l=cam.scale;
      const a=l*k;
      c.beginPath();c.arc(u,v,a*(1+Math.sin(t*4)*.085),0,TAU);
      c.strokeStyle='#fffff7';c.lineWidth=4.5;c.stroke();
      c.lineWidth=Math.max(2,l*.075);c.strokeStyle=col;c.stroke();
      if(mark) {
        c.beginPath();c.moveTo(u,v-a*.24);c.lineTo(u,v+a*.24);
        c.moveTo(u-a*.24,v);c.lineTo(u+a*.24,v);c.stroke();
      }
    }
    function mark(u,v,k,l) {
      const col=colors[k];
      art.place(u,v,Math.max(6,l*.335)/10);
      art.oval(0,1.4,10.4,10.4,'#3860754b');
      art.oval(0,0,10,10,'#fffdf0',col,1.8);
      art.draw(['M0 -5V5M-5 0H5','M-5 0H5','M-5 4Q1 3 5 -5V4Z'][k],null,col,2.5);
      c.restore();
    }
    function draw(state,time){
      if(!cam||!state.world)return;
      const {world,edits,mode,prev,ghost,run,t,guide,cursor,reduced}=state;
      const {p,scale:l,w,h,wide}=cam;
      if(world!==old){
        buffer=Terrain.bake(cam,world,dpr);
        old=world;tiles=cells(world);
      }
      const editing=mode==='edit',complete=mode==='win',anim=!editing&&!complete;
      const frame=anim?Math.min(run.points.length-1,Math.floor(t*90)):complete?run.points.length-1:0;
      const a=run.points[frame],end=frame===run.points.length-1;
      profile(world,run,frame);
      const mood=end?run.result==='win'?'win':'fail':'';
      const at=p(a.x,a.s,a.y);
      const t0=reduced?0:anim?t:time;
      c.clearRect(0,0,w,h);
      c.save();
      if(anim&&!reduced){
        const ease=clamp(Math.min(t*1.85,(run.duration+.52-t)*2.25),0,1);
        const zoom=1+.34*(ease*ease*(3-2*ease));
        c.translate(at[0]*(1-zoom),(at[1]-l*.76)*(1-zoom));
        c.scale(zoom,zoom);
      }
      c.drawImage(buffer,0,0,w,h);
      if(editing){
        for(const {x,s,u,v} of tiles){
          if(world.water(x,s))continue;
          art.oval(u,v,Math.max(1,l*.047),Math.max(.85,l*.043),'#4c81966b');
        }
      }
      if(ghost&&prev&&!complete) {
        c.setLineDash([l*.29,l*.22]);
        trail(prev.points,prev.points.length-1,'#d0703dcd',.097,.065);
        const b=prev.last;art.oval(...p(b.x,b.s,b.y),l*.14,l*.14,'#d0703d');
        c.setLineDash([]);
        if(anim&&t<prev.duration){
          const past=prev.points[Math.min(prev.points.length-1,Math.floor(t*90))];
          const [x,y]=p(past.x,past.s,past.y);
          if(Math.hypot(x-at[0],y-at[1])>l*1.32){
            art.oval(x,y,l*.18,l*.18,'#e9944a','#fff8dc',1.45);
          }
        }
      }
      if(!complete && !end){
        c.setLineDash([l*.18,l*.27]);
        trail(run.points,run.points.length-1,'#ffffffea',.164);
        trail(run.points,run.points.length-1,'#287d87c4',.092);
        c.setLineDash([]);
        if(editing&&run.result!=='win'){
          const b=run.last;
          art.place(...p(b.x,b.s,b.y),l*.015);
          art.draw('M-10 -10L10 10M10 -10L-10 10',null,'#ab5945',5);
          c.restore();
        }
      }
      if(!editing) {
        for(let o of [-.23,.23]){
          trail(run.points,frame,'#7cabc4',.09,o,true,world);
          trail(run.points,frame,'#fff',.052,o+.06,true,world);
        }
        c.setLineDash([l*.19,l*.25]);
        trail(run.points,frame,'#36808cd9',.065);c.setLineDash([]);
      }
      if(editing){
        for(let m of edits) {
          if(m[0]>2)continue;
          const [k,x,s]=m;
          const [u,v]=spot(x,s,world);
          c.beginPath();
          for(let j=0;j<=80;j++){
            const angle=j*TAU/80;
            const X=x+(k===2?1.74:1.68)*Math.cos(angle);
            const S=s+(k===2?1.34:2.18)*Math.sin(angle)-(k===2?.72:0);
            if(Math.abs(X)<5.48)c.lineTo(...spot(X,S,world));
            else c.moveTo(...spot(X,S,world));
          }
          c.strokeStyle=colors[k]+'83';c.lineWidth=Math.max(1,l*.041);
          c.setLineDash([l*.19,l*.14]);c.stroke();c.setLineDash([]);
          if(k===2){
            const q1=spot(x,s-1.55,world),q2=spot(x,s-.45,world);
            art.place(...q1,l*.02,Math.atan2(q2[1]-q1[1],q2[0]-q1[0]));
            art.draw('M-9 -14L10 0L-9 14 M-26 -14L-7 0L-26 14',null,colors[2],4);
            c.restore();
          }
          // Thin snow contour marks at two fractions of the brush radius.
          if(k!==2)for(let level of [.49,.73]){
            c.beginPath();
            for(let i=0;i<=60;i++){
              const angle=TAU*i/60;
              c.lineTo(...spot(x+1.68*level*Math.cos(angle),s+2.18*level*Math.sin(angle),world));
            }
            c.lineWidth=Math.max(.9,l*.035);c.strokeStyle='#5480956a';c.stroke();
            c.save();c.translate(0,-l*.047);c.strokeStyle='#ffffffce';c.stroke();c.restore();
          }
        }
      }
      for(const [k,x,s] of world.winds){
        const [u,v]=spot(x,s,world),dir=k===6?1:-1;
        if(editing){
          c.beginPath();
          for(let j=0;j<=36;j++){
            const a=TAU*j/36;
            c.lineTo(...spot(x+1.75*Math.cos(a),s+1.35*Math.sin(a),world));
          }
          c.strokeStyle='#68579391';c.lineWidth=Math.max(1,l*.047);
          c.setLineDash([l*.17,l*.14]);c.stroke();c.setLineDash([]);
        }
        const shift=reduced?0:Math.sin(t0*5)*l*.07;
        art.oval(u,v,l*.54,l*.54,'#f8f3ffea',colors[6],1.5);
        art.place(u,v,l/37,Math.atan2(-cam.C*cam.B*dir,cam.A*dir));
        c.translate(shift*37/l,0);
        art.draw('M-13 0H12M4 -8L12 0L4 8M-12 -8H-4M-12 8H-4',null,colors[6],3.2);
        c.restore();
      }
      const things=[];
      const put=(depth,fn)=>things.push({depth,fn});
      const ground=(x,s,r,f=.48,strength=.34)=>{
        const [u,v]=spot(x,s,world);
        art.shadow(u-l*.09,v+.03*l,r*l,f,strength);
        return [u,v];
      };
      for(let [x,s,r] of world.rocks){
        const [u,v]=ground(x,s,r*1.43,.51,.42);
        put(v,()=>art.rock(u,v,l*r));
      }
      const width=world.course.width||1.35;
      for(let sign of [-1,1]){
        const [u,v]=ground(world.end+sign*width,finish,.47);
        put(v,()=>art.flag(u,v,l*(wide?1.32:1.63),t0,wide?1:sign));
      }
      const marks=editing?edits.filter(m=>m[0]<3).map(([,x,s])=>spot(x,s,world)):[];
      if(guide)marks.push(spot(guide[1],guide[2],world));
      world.fish.forEach(([x,s,z=0],i)=>{
        if(!editing&&run.times[i]<=t)return;
        const [u,v]=ground(x,s,.65,.36,.21);
        let y=v-l*(.42+cam.D*z+.07*Math.sin(t0*3+i));
        // A vertical leader lets the player locate airborne fish. In a
        // foreshortened view, move the drawing clear of the nearest handle.
        let fx=u;
        for(const [mx,my] of marks){
          if(Math.abs(mx-fx)<l*.94&&Math.abs(my-y)<l*.69)fx=mx+(fx<mx?-1:1)*l*1.04;
        }
        if(z||fx!==u){
          c.setLineDash([2,3]);c.beginPath();c.moveTo(u,v);c.lineTo(fx,y);
          c.strokeStyle='#ab6a36';c.lineWidth=1.4;c.stroke();c.setLineDash([]);
        }
        put(v,()=>{
          art.fish(fx,y,l*1.27,t0+i,z);
          art.spark(fx+l*.46,y-l*.46,l*(.15+.036*Math.cos(t0*6)),'#dc9437');
        });
      });
      const pos=ground(a.x,a.s,.99+a.air*.18,.49,.42-a.air*.09);
      const turn=clamp((cam.A*a.vx+cam.B*a.vs)/Math.hypot(a.vx,a.vs),-1,1);
      let bounce=0;
      if(!editing) {
        for(const item of run.events){
          const age=t-item.t;
          if(age<0||age>.52)continue;
          if(item.type==='land')bounce=Math.max(0,1-age*6);
          if(item.type==='fly'||reduced)continue;
          const [u,v]=p(item.x,item.s,item.y),ate=item.type==='fish';
          for(let k=0;k<10;k++){
            const dx=Math.cos(k*2.4)*age*2.65;
            const dy=Math.sin(k*2.4)*age*1.8-3*age+4*age*age;
            const size=l*.17*(1-age/.52);
            if(ate)art.spark(u+dx*l,v+(dy-.44)*l,size,k%2?'#f2a036':'white');
            else art.oval(u+dx*1.6*l,v+dy*l,size,size,'#ffffffcc');
          }
        }
      }
      if(anim&&a.air<.05&&!end&&!reduced){
        for(let i=0;i<15;i++){
          const f=(i*.17+t*3)%1;
          const b=run.points[Math.max(0,frame-Math.floor(f*18))];
          const [u,v]=p(b.x+(i%2?1:-1)*(.43+f*(.24+i*.041)),b.s,b.y+.12+.4*Math.sin(f*3));
          const r=l*(1-f)*(.09+i*.004);
          art.oval(u,v,r,r,'#fff','#c5dce6',.55);
        }
      }
      put(pos[1]+.02,()=>{
        if(a.air>.4) {
          c.beginPath();c.moveTo(...pos);c.lineTo(...at);c.setLineDash([2,3]);
          c.strokeStyle='#478693';c.stroke();c.setLineDash([]);
        }
        const age=clamp((t-run.duration)/.63,0,1);
        const splash=end&&run.result==='splash',bump=end&&run.result==='bump';
        const pop=complete&&!reduced?.1*Math.sin(time*4):splash?.5*age:bump?-.42*Math.sin(age*3.14):0;
        const glide=anim&&!end?clamp((a.vs-2)/4,0,1):0;
        const lean=turn*(glide*.29+Math.min(1,a.air)*.15);
        art.penguin(at[0]-(bump?.35*l*age*turn:0),at[1]+pop*l,l*(editing?2.04:complete?2:1.78),t0,turn,a.air,bounce,mood,
          mood==='fail'?-.25-age*.21:clamp(-turn*.07+lean+a.vx*.064-a.vy*.056,-.46,.62));
        if(splash){
          art.oval(at[0],at[1],l*.94,l*.26,'#64afbeae','#f1ffff',1.5);
          for(let i=0;i<13;i++){
            const f=age*1.09+i%3*.08,r=l*(.04+.08*(1-age));
            art.oval(at[0]+l*Math.cos(i*2.4)*(.74+f),at[1]+l*(Math.sin(i*1.9)*f*.48-4*f*(1-f)),r,r*1.3,i%2?'#68bac9':'#f3ffff','#4e839b85',.7);
          }
        }
      });
      things.sort((a,b)=>a.depth-b.depth).forEach(q=>q.fn());
      if(editing){
        for(const [k,x,s] of edits)if(k<3)mark(...spot(x,s,world),k,l);
        if(state.puff&&!reduced) {
          const f=(time-state.puff.at)*3.4;
          if(f>=0&&f<1){
            const [u,v]=spot(state.puff.x,state.puff.s,world);
            for(let i=0;i<14;i++){
              const k=TAU*i/14, r=l*(.38+f*(i%2?.87:.63)), sr=l*.13*(1-f);
              art.oval(u+Math.cos(k)*r,v+Math.sin(k)*r*.74-l*.6*Math.sin(f*3),sr,sr,'#fff','#86a7b97c',.6);
            }
          }
        }
        if(guide){
          const [k,x,s]=guide;
          const [u,v]=spot(x,s,world);
          ring(u,v,.63,colors[k],t0,true);
          if(state.first) {
            art.place(u-l*.79,v-l*.86,l/34,-.54);
            art.draw('M-2 -10V17H2V-10Z','#d6a465','#885831');
            art.draw('M-8 -19Q-8 -3 0 -5Q8 -4 8 -19Z','#de7251','#a35137',2);
            art.draw('M-4 -15H4Q4 -10 0 -10Q-4 -10 -4 -15Z','#fff5d9');
            art.draw('M-10 9H10V18Q10 25 0 28Q-10 25 -10 19Z','#74a7b8','#375870',2);
            art.draw('M-6 12V19',null,'#c3e2df',2);c.restore();
          }
        }
        if(cursor){
          const [u,v]=spot(cursor.x,cursor.s,world);
          ring(u,v,.48,colors[state.tool],0,false);
        }
      }
      if(mood==='win'&&!reduced){
        for(let j=0;j<23;j++){
          const age=complete?(time*.66+j*.267)%1:(t-run.duration)*1.46;
          if(age<0||age>1)continue;
          const dx=Math.cos(j*2.4)*age*2.24,dy=Math.sin(j*2.4)*age*1.86-age*4+age*age*4;
          art.spark(at[0]+dx*l,at[1]+l*(dy-.77),l*.17*(1-age),['#e79736','#d65c43','#58a5a0'][j%3]);
        }
      }
      c.restore();
      if(editing&&state.pressing&&cursor&&l<28){
        const [x,y]=spot(cursor.x,cursor.s,world);
        const radius=Math.min(w*.145,44),zoom=2.03;
        const u=clamp(state.pressing.u,radius+3,w-radius-3);
        const v=state.pressing.v>radius*2.55?state.pressing.v-radius*1.47:state.pressing.v+radius*1.47;
        const r=radius/zoom;
        c.save();c.beginPath();c.arc(u,v,radius,0,TAU);c.clip();
        c.drawImage(canvas,(x-r)*dpr,(y-r)*dpr,r*2*dpr,r*2*dpr,u-radius,v-radius,radius*2,radius*2);
        c.restore();
        c.strokeStyle='#366c74';c.lineWidth=2;c.stroke();
      }
    }
    resize(false);
    return {draw,resize,pick,cells,spot,get cam(){return cam;}};
  }
  root.SlopeScene=scene;
})(globalThis);