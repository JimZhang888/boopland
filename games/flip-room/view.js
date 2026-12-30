(() => {
  'use strict';
  const art=window.FlipPaint, {xyz}=window.FlipRoom;
  const {cos,sin,abs,PI}=Math;
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
  const mul=(v,k)=>[v[0]*k,v[1]*k,v[2]*k];
  const axis=(v,id)=>v[Math.abs(id)-1]*Math.sign(id);
  const faceUV=[[2,1],[0,2],[0,1]];
  const unit=[[1,0,0],[0,1,0],[0,0,1]];
  const mix=(a,b,k)=>a+(b-a)*k;
  const smooth=x=>x*x*(3-2*x);
  const clamp=x=>Math.max(0,Math.min(1,x));
  const eq=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const coords=p=>xyz(p).map(v=>v+.5);
  function render(canvas,room,s,opts) {
    const c=canvas.getContext('2d');
    const {anim,yaw,pitch,time,index,preview}=opts;
    const {dims}=room;
    const t=anim?clamp(anim.t):1;
    const from=anim?anim.from:s;
    const flip=anim&&anim.a!=='G';
    const spin=flip?smooth(clamp(t/.68)):1;
    const moving=t<1;
    const fall=clamp(flip?(t-.45)/.5:t/.88);
    const settling=fall*fall;
    const wobble=moving?sin(clamp((t-.91)/.09)*PI):0;
    const basis=unit.map(v=>from.frame.map(a=>axis(v,a)));
    function matrix(ang) {
      return basis.map(([x,y,z])=>{
        const u=sin(ang), v=cos(ang);
        if(flip) switch(anim.a) {
          case 'R': [x,y]=[x*v-y*u,x*u+y*v];break;
          case 'L': [x,y]=[x*v+y*u,-x*u+y*v];break;
          case 'D': [y,z]=[y*v+z*u,-y*u+z*v];break;
          case 'U': [y,z]=[y*v-z*u,y*u+z*v];break;
        }
        const back=x*sin(yaw)+z*cos(yaw);
        return [x*cos(yaw)-z*sin(yaw),cos(pitch)*y+sin(pitch)*back,cos(pitch)*back-sin(pitch)*y];
      });
    }
    const mat=matrix(spin*PI/2);
    const project=p=>mat.reduce((a,e,i)=>add(a,e,p[i]-dims[i]/2),[0,0,0]);
    const fit=m=> {
      const range=[0,1].map(i=>m.reduce((sum,e,j)=>sum+abs(e[i])*dims[j],0));
      return Math.min(canvas.width/(range[0]+.45),canvas.height/(range[1]+.62));
    };
    const scale=flip?Math.min(fit(mat),mix(fit(matrix(0)),fit(matrix(PI/2)),spin)):fit(mat);
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,canvas.width,canvas.height);
    c.translate(canvas.width/2,canvas.height/2-scale*.065);
    c.scale(scale,scale);
    c.lineJoin=c.lineCap='round';
    function stroke(p,color,lw,dash) {
      c.strokeStyle=color;c.lineWidth=lw;
      if(dash)c.setLineDash(dash);
      c.stroke(p);
      if(dash)c.setLineDash([]);
    }
    function line(a,b,...params) {
      const p=new Path2D();p.moveTo(a[0],a[1]);p.lineTo(b[0],b[1]);stroke(p,...params);
    }
    function oval(p,w,h,color,edge,lw,dash) {
      const shape=new Path2D();
      shape.ellipse(p[0],p[1],w,h,0,0,2*PI);
      if(color){c.fillStyle=color;c.fill(shape)}
      if(edge)stroke(shape,edge,lw,dash);
    }
    function spot(p,w,h,rgb,intensity) {
      c.save();c.translate(p[0],p[1]);c.scale(w,h);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'rgba('+rgb+','+intensity+')');
      g.addColorStop(.55,'rgba('+rgb+','+intensity*.55+')');
      g.addColorStop(1,'rgba('+rgb+',0)');
      oval([0,0],1,1,g);c.restore();
    }
    function plane(center,du,dv,fn) {
      c.save();c.transform(du[0],du[1],dv[0],dv[1],center[0],center[1]);fn();c.restore();
    }
    const half=dims.map(v=>v/2);
    const extents=[0,1].map(i=>mat.reduce((sum,e,j)=>sum+abs(e[i])*half[j],0));
    spot([-.06,extents[1]-.08],extents[0]*.96,.32,'125,73,31',.23);
    spot([-.19,extents[1]-.06],extents[0]*.72,.2,'99,54,30',.15);
    function edgeLines(ctr,span,fn) {
      for(let k=0;k<3;k++){
        const [i,j]=faceUV[k];
        for(const f of [-1,1])for(const g of [-1,1]){
          const center=add(add(ctr,mat[i],f*span[i]),mat[j],g*span[j]);
          const a=add(center,mat[k],-span[k]), b=add(center,mat[k],span[k]);
          fn(a,b,f*mat[i][2],g*mat[j][2]);
        }
      }
    }
    edgeLines([0,0,0],half,(a,b,x,y)=>{
      if(x*y<=0) {
        line(add(a,[-.03,.035,0]),add(b,[-.03,.035,0]),'#9f704449',.18);
        line(a,b,'#97653e',.152);
        line(a,b,'#bd8653',.124);
      }
    });
    function faces(ctr,span,inside,fn){
      mat.forEach((n,i)=>{
        if(abs(n[2])<.0005)return;
        const sign=Math.sign(n[2])*(inside?-1:1), [u,v]=faceUV[i];
        plane(add(ctr,n,sign*span[i]),mul(mat[u],span[u]*2),mul(mat[v],span[v]*2),()=>{
          fn((i+1)*sign,span[u]*2,span[v]*2,mul(n,sign));
        });
      });
    }
    faces([0,0,0],half,true,(id,w,h,n)=>{
      const img=art.wall(id,w,h,Math.floor(index/4));
      c.drawImage(img,-.501,-.501,1.002,1.002);
      c.fillStyle='rgba(95,54,27,'+(.078*(1-n[1]))+')';
      c.fillRect(-.5,-.5,1,1);
    });
    edgeLines([0,0,0],half,(a,b,x,y)=>{
      if(x<0&&y<0) line(a,b,'#86482999',.019);
      if(x*y<0) {
        line(a,b,'#935d36',.107);
        line(a,b,'#e2a762',.086);
        line(add(a,[.012,-.016,0]),add(b,[.012,-.016,0]),'#ffe3a0',.037);
        line(add(a,[-.018,.018,0]),add(b,[-.018,.018,0]),'#b97837aa',.013,[.021,.041]);
      }
    });

    const points=s.p.map((p,i)=>{
      const start=coords(from.p[i]),end=coords(p);
      return start.map((a,j)=>mix(a,end[j],settling));
    });
    const cat=project(points[0]);
    const targets=room.fish.map((p,i)=>({p,pos:project(coords(p)),caught:s.mask&(1<<i),i}));
    const goal=targets.find(g=>!g.caught)||targets[0];
    const win=room.won(s);
    const guide=(p,clr)=>{
      const pos=project(coords(p));
      const d=s.frame[1],idx=abs(d)-1;
      const dest=coords(p);
      dest[idx]=d>0?dims[idx]-.032:.032;
      const foot=project(dest);
      if(eq(pos,foot)>.6) {
        line(pos,foot,clr,.018,[.038,.056]);
        const [u,v]=faceUV[idx];
        plane(foot,mat[u],mat[v],()=>oval([0,0],.24,.24,null,clr,.024,[.05,.05]));
      }
    };
    if(!moving) for(const g of targets)if(!g.caught)guide(g.p,'#be5426a8');
    for(const p of room.rugs){
      const center=coords(p);center[1]=dims[1]-.035;
      plane(project(center),mat[0],mat[2],()=>{
        spot([0,0],.7,.7,'84,45,21',.24);
        c.drawImage(art.rug(),-.49,-.49,.98,.98);
      });
    }
    for(const [obj,a] of Object.entries(room.rails)){
      const i=a-1, center=coords(room.start[obj]);
      center[i]=0;
      const start=project(center), end=add(start,mat[i],dims[i]);
      line(start,end,'#5c675b',.074);
      line(start,end,'#ffe7b6',.035);
      for(const p of [start,end])oval(p,.069,.069,'#fff4c7','#625f4c',.026);
    }

    if(!moving)for(const p of room.magnets)guide(p,'#7d438d');
    const items=[];
    function box(pos,fixed,rail){
      const ctr=project(pos);
      items.push([ctr[2],()=>{
        const dim=fixed ? .49 : .465, span=[dim,dim,dim];
        c.save();
        if(ctr[2]>cat[2] && eq(ctr,cat)<.86)c.globalAlpha=.32+eq(ctr,cat)*.41;
        faces(ctr,span,false,(id,w,h,n)=>{
          const shape=new Path2D();
          shape.roundRect(-.5,-.5,1,1,.046);
          c.save();c.clip(shape);
          c.drawImage(art.block(fixed?'fixed':rail?'track':'cabinet',id),-.5,-.5,1,1);
          c.fillStyle=n[1]<-.6?'#fffad82e':n[0]>.45?'#6b341d26':'#9b48200a';
          c.fillRect(-.5,-.5,1,1);
          c.restore();
          stroke(shape,fixed?'#495f50':'#774024',.021);
        });
        c.restore();
        if(rail) {
          const v=mat[rail-1];
          if(Math.hypot(...v.slice(0,2))>.1){
            c.save();c.translate(ctr[0],ctr[1]);c.rotate(Math.atan2(v[1],v[0]));
            const arrow=new Path2D('M-.22 0H.22M-.12 -.09L-.22 0L-.12 .09M.12 -.09L.22 0L.12 .09');
            stroke(arrow,'#fff5d7',.103);stroke(arrow,'#365f59',.053);
            c.restore();
          }
        }
      }]);
    }
    room.blocks.forEach(p=>box(coords(p),true));
    const down=abs(s.frame[1])-1, dir=Math.sign(s.frame[1]);
    points.forEach((pos,i)=>{
      const ctr=project(pos), ball=room.yarn.includes(i);
      let dist=dir>0?dims[down]-pos[down]:pos[down];
      for(const p of [...points,...room.blocks.map(coords)]){
        if(p===pos||!faceUV[down].every(j=>abs(pos[j]-p[j])<.05))continue;
        const gap=(p[down]-pos[down])*dir;
        if(gap>.9)dist=Math.min(dist,gap-.5);
      }
      const [u,v]=faceUV[down];
      const foot=add(ctr,mat[down],dir*dist);
      const contact=()=>{
        plane(foot,mat[u],mat[v],()=>{
          spot([0,0],.75,.65,'88,43,18',.26/dist);
          spot([.04,0],.47,.46,'93,43,23',.19/dist);
        });
      };
      if(spin>.8&&(!s.held||i))items.push([foot[2]-.01,contact]);
      if(!i)return;
      if(ball)items.push([ctr[2],()=>{
        c.save();
        if(eq(ctr,cat)<.79&&ctr[2]>cat[2])c.globalAlpha=.45;
        c.translate(ctr[0],ctr[1]+.045);
        const a=project(coords(from.p[i])),b=project(coords(s.p[i]));
        c.rotate(index+(a[0]-b[0])*(1-settling)*2.3);
        c.drawImage(art.ball(),-.46,-.46,.92,.92);
        c.restore();
      }]);
      else box(pos,false,room.rails[i]);
    });
    // Paint the kitten last when an intervening piece turns translucent.
    items.sort((a,b)=>a[0]-b[0]).forEach(([,draw])=>draw());
    for(const p of room.rugs) {
      if(s.p[0]===p || !s.grips) continue;
      const a=project(coords(p));
      oval(a,.15,.15,'#e97253','#fff0c4',.024);
      oval(a,.06,.04,'#ffeac7');
      for(let k=-1;k<=1;k++)oval(add(a,[k*.058,-.064+k*k*.02,0]),.022,.026,'#ffeac7');
    }
    const sparkle=(x,y,r,fill)=>{
      const p=new Path2D(`M${x-r} ${y}q${r} 0 ${r} ${-r*1.5}q0 ${r*1.5} ${r} ${r*1.5}q${-r} 0 ${-r} ${1.5*r}q0 ${-1.5*r} ${-r} ${-1.5*r}`);
      c.fillStyle=fill;c.fill(p);
    };
    for(const p of room.magnets){
      const a=project(coords(p));
      const locked=s.p.some((q,i)=>p===q&&room.latched(s,i))&&(!moving||settling>.96);
      const mark=add(a,locked?[.19,-.23,0]:[0,0,0]);
      c.save();c.translate(mark[0],mark[1]);
      if(locked)c.scale(.78,.78);
      oval([0,0],.31,.31,locked?'#fff9cb':'#f4ddf9ba','#733983',.032,locked?[]:[.06,.04]);
      const arc=new Path2D('M-.13 -.14 V.035 C-.13 .22 .13 .22 .13 .035 V-.14');
      stroke(arc,'#623264',.133);
      stroke(arc,'#c472ae',.088);
      for(const x of [-.13,.13])line([x,-.135],[x,-.09],'#fffbd6',.08);
      if(locked)sparkle(.22,-.21,.105,'#ffb635');
      c.restore();
    }
    for(const p of room.water) {
      const mark=project(coords(p));
      const [x,y]=mark;
      if(eq(mark,cat)<.64){
        const dy=y<1-extents[1]?.7:-.7,dx=x>cat[0]?.33:-.33;
        line(mark,[x+dx,y+dy],'#3f7497',.025,[.04,.04]);
        c.drawImage(art.drop(),x+dx-.24,y+dy-.3,.48,.56);
      }else c.drawImage(art.drop(),x-.24,y-.3,.48,.56);
    }
    const markers=[];
    for(const {pos,caught,i} of targets){
      if(caught && t>.84)continue;
      let [x,y]=pos;
      const obscured=room.blocks.some(b=>eq(project(coords(b)),pos)<.48);
      const near=(eq(cat,pos)<.76 || obscured) && !moving;
      if(near) {
        const left=x>extents[0]-.98 || (cat[0]>=x&&x>1-extents[0]);
        x+=left?-.48:.48;
        y+=y<1-extents[1]?.56:-.56;
        line([x,y],pos,'#a95328',.025,[.04,.04]);
        markers.push(pos);
      }
      const wave=sin(time*3.2+i);
      c.save();c.translate(x,y);
      if(caught)c.globalAlpha=clamp((.84-t)*6);
      spot([0,0],.64,.6,'255,246,162',.95);
      oval([0,0],.39,.39,'#fff8b747','#fff3af',.026);
      oval([0,0],.39,.39,null,'#c87a29',.016,[.045,.071]);
      c.rotate(-.21+.065*wave);
      c.drawImage(art.fish(),-.392,-.28+wave*.025,.784,.56);
      sparkle(-.25,-.35,.075+.02*wave,'#fffdf5');
      sparkle(.39,.08,.082-.02*wave,'#fffed8');
      sparkle(.32,-.3,.062,'#ffc137');
      c.restore();
    }
    c.save();c.translate(cat[0],cat[1]);
    const facing=goal.pos[0]>=cat[0]?1:-1;
    // A grip follows the original floor, including on the ceiling. On
    // release the kitten rights itself independently of the furniture.
    if(s.held || from.held){
      const angle=Math.atan2(-mat[1][0],mat[1][1]);
      const weight=s.held?1:1-smooth(clamp(fall*1.3));
      c.rotate(angle*weight);
    }
    c.scale(facing,1);
    if(s.held) {
      oval([0,0],.553,.553,'#fff0c148','#fff8dc',.052);
      oval([0,0],.56,.56,null,'#bd4a2a',.023,[.035,.069]);
      c.rotate(.12*sin(spin*PI));
    }
    const jump=win&&!moving?Math.max(0,sin(time*7))*.111:0;
    const wide=1+(.11*wobble);
    const high=1-.09*wobble+.012*sin(time*3);
    c.translate(0,(s.held ? .51 : cos(pitch)*.5+.09)-jump);c.scale(wide,high);
    const blink=time%4.4>4.26;
    c.drawImage(art.cat(blink,s.held,win&&!moving,s.wet),-.643,-1.174,1.22,1.174);
    if(s.held){
      for(let i=0;i<3;i++)line([-.51+i*.069,-.26+i*.015],[-.59+i*.063,-.14+i*.02],'#b95032',.028);
    }
    c.restore();
    if(win&&!moving) {
      for(let i=0;i<7;i++){
        const a=i*2*PI/7+time;
        sparkle(cat[0]+cos(a)*.73,cat[1]+sin(a)*.7,.07,i%2?'#e48241':'#fff8d9');
      }
    }
    markers.forEach(p=>oval(p,.044,.044,'#ef7c40','#fff4c8',.018));
    if(preview&&!anim) {
      for(let i=s.p.length-1;i>=0;i--) {
        const orig=project(points[i]),target=project(coords(preview.p[i]));
        const tone=i?'#905329':preview.wet?'#ba4d32':'#226e60';
        if(eq(orig,target)<.01) {
          if(!i)oval(target,.58,.58,null,tone,.031,[.053,.06]);
          continue;
        }
        const v=add(target,orig,-1);
        const start=add(orig,v,Math.min(.7,(i?.34:.49)/eq(orig,target)));
        line(start,target,'#fffcefbf',.054);
        line(start,target,tone,.033,[.054,.069]);
        oval(target,i?.115:.196,i?.115:.196,'#fffae9',tone,.033);
        if(i===0) {
          oval(add(target,[0,.05,0]),.082,.061,tone);
          for(let k=-1;k<=1;k++)oval(add(target,[k*.084,-.076+k*k*.03,0]),.031,.039,tone);
        } else oval(target,.05,.05,tone);
      }
    }
  }
  window.drawFlipRoom=render;
})();

