(function(){
  'use strict';
  const R=window.KittyRide;
  const {PI,sin,cos,abs,max,min}=Math, U=PI/6, TAU=2*PI;
  const themes=[
    ['#87c8bc','#f7d493','#efad89','#9bbfd2','#ffebbc'],
    ['#96c4d8','#faa985','#a9c788','#b5b1d3','#f9e2aa'],
    ['#edac93','#9dc9c1','#ebc672','#b8bbda','#ffe7c4'],
    ['#afbad9','#f1b37e','#8fc1b1','#ead497','#fedec6']
  ];
  function paper(){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=220;
    const ctx=canvas.getContext('2d'),raw=ctx.createImageData(220,220);
    let seed=3411;
    function rand(){seed=seed*16807%2147483647;return seed/2147483647}
    for(let i=0;i<raw.data.length;i+=4){
      const r=rand(),v=r<.5?71:255;
      raw.data.set([v,v*.94,v*.82,Math.round(abs(r-.5)*25)],i);
    }
    ctx.putImageData(raw,0,0);
    for(let i=0;i<270;i++){
      ctx.strokeStyle=rand()<.5?'#7548310a':'#fffdf538';
      let x=rand()*220,y=rand()*220;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*10,y-rand()*9);ctx.stroke();
    }
    document.body.style.setProperty('--paper','url('+canvas.toDataURL()+')');
  }
  window.KittyTunnel=function(canvas){
    const c=canvas.getContext('2d');
    const outline='#6a513a', ghost='#397b99', cream='#fffae6';
    let state,track,palette,clock,reduce,style,layer,front;
    const X=500,Y=500,radius=409,D=15.5, vx=88,vy=-52;
    function wash(x,y,u,v,...colors){
      const g=c.createLinearGradient(x,y,u,v);
      colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
    }
    function fade(x,y,r,...colors){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
    }
    function finish(fill,ink,w){
      if(fill){c.fillStyle=fill;c.fill()}
      if(ink){c.lineWidth=w;c.strokeStyle=ink;c.stroke()}
    }
    function oval(x,y,w,h,fill,ink,l=1){
      c.beginPath(); c.ellipse(x,y,w,h,0,0,TAU);finish(fill,ink,l);
    }
    function path(points,fill,ink,w=1,close=true){
      c.beginPath(); points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
      if(close)c.closePath();
      finish(fill,ink,w);
    }
    function line(p,col,w){path(p,null,col,w,false)}
    function arch(cx,cy,r,start,end,col,w){
      c.beginPath(); c.arc(cx,cy,r,PI/2-end*U,PI/2-start*U);
      finish(null,col,w);
    }
    // A fixed pinhole camera. A translated vanishing point keeps the projected
    // ring of contact concentric while giving a view into the right wall.
    const scaleOf=z=>D/(D+max(-3,z));
    function pt(a,z,h=0){
      const s=scaleOf(z),k=radius*(1-h)*s;
      return [X+vx*(1-s)+sin(a*U)*k,Y+vy*(1-s)+cos(a*U)*k];
    }
    function arc(a,b,z,h=0,n=0){
      const p=[],count=n||max(2,Math.ceil(abs(a-b)*7));
      for(let i=0;i<=count;i++) p.push(pt(a+(b-a)*i/count,z,h));
      return p;
    }
    function band(a,b,z,d,fill,ink,w=1) {
      path([...arc(a,b,z),...arc(b,a,d)],fill,ink,w);
    }
    function at(a,z,fn,r=1){
      const p=pt(a,z,1-r);
      c.save();c.translate(...p);c.rotate(-a*U);
      const k=scaleOf(z);c.scale(k,k);fn(k);
      c.restore();
    }
    function makeLayer(render){
      const b=document.createElement('canvas');
      b.width=canvas.width;b.height=canvas.height;
      c.clearRect(0,0,1000,1000);render();
      b.getContext('2d').drawImage(canvas,0,0);return b;
    }
    function rim(){
      // Laminated paper edge and a narrow seam with brass fasteners.
      arch(X,Y,456,0,12,'#886245',26);
      arch(X,Y-5,456,0,12,'#ffdfa1',22);
      arch(X,Y-4,456,0,12,'#906340',2.5);
      arch(X,Y,442,0,12,'#6b5940',38);
      arch(X,Y,442,0,12,wash(166,784,836,29,'#edc892','#fff0be','#fff6df'),34);
      arch(X,Y,425,0,12,'#ac7849',7);
      arch(X,Y,428,0,12,'#fff5d3',3);
      for(let i=0;i<12;i++){
        const x=X+442*sin((i+.5)*U),y=Y+442*cos((i+.5)*U);
        arch(X,Y,442,i-.42,i+.42,'#ad7b5335',1.2);
        arch(X,Y,446,i-.29,i+.28,'#ad7b5345',1.1);
        arch(X,Y,438,i-.32,i+.19,'#ad7b5338',1.4);
        oval(x,y+2,7,7,'#8b5b3c70');
        oval(x,y,6.3,6.3,'#e8af68','#8b623e',1.6);
        oval(x+1,y-2,3.2,2.2,'#fff1be');
        line([[x-2,y+2],[x+2,y-2]],'#815638',1.6);
        arch(X,Y,459,i-.34,i+.34,i%3===0?'#ed8f60':'#699f92',5);
      }
    }
    function walls(){
      c.save();
      c.translate(500,519);c.scale(1,.997);
      oval(0,0,496,486,fade(0,0,496,'#7a492f33','#744a303d','#8f59374d','#8b623300'));
      c.restore();
      oval(500,500,469,469,'#e2b878',outline,3);
      oval(500,500,427,427,cream);
      const tones=[0,4,2,4,3,1,0,4,2,4,3,1];
      for(let i=0;i<12;i++){
        const col=palette[tones[i]],a=i-.5,b=i+.5;
        const g=c.createRadialGradient(X+vx,Y+vy,20,500,500,431);
        for(const [t,x] of [[0,'#fff5d1'],[.125,'#ffebbc'],[.26,col],[.78,col],[1,col]])g.addColorStop(t,x);
        band(a,b,-.75,160,g);
        path([pt(a,-.75),pt(a-.031,-.75),pt(a,81)],'#6d433730');
        line([pt(a,-.75),pt(a,92)],'#7b62458c',2.3);
        line([pt(a+.02,-.75),pt(a+.02,74)],'#ffffe1ae',2);
        c.setLineDash([7,8]);
        if(i%3===0){
          for(let x of [a+.075,b-.075])line([pt(x,-.75),pt(x,47)],'#fffae9cb',3.1);
        }
        c.setLineDash([]);
        // Small graphite marks follow each panel's grain.
        for(let j=0;j<15;j++){
          let u=a+.05+((i*23+j*53)%90)/100,z=(j*71+i*31)%31;
          line([pt(u,z),pt(u+.002,z+.7+j%4)],j%3?'#75523321':'#fffbe861',1.2);
        }
      }
      oval(500,500,427,427,wash(200,103,752,935,'#68381939','#6b514413','#fffaea0e','#ffffe84b'));
      const core=c.createRadialGradient(X+vx,Y+vy,0,X,Y,426);
      for(const [d,col] of [[0,'#fffff2'],[.09,'#fff7d8'],[.16,'#fff1cc97'],[.27,'#83553837'],[.38,'#643e3161'],[.52,'#91512a32'],[.78,'#fff4c40b'],[.93,'#80543026'],[1,'#50260976']])
        core.addColorStop(d,col);
      oval(500,500,427,427,core);
      oval(X+vx,Y+vy,90,90,fade(X+vx,Y+vy,90,'#fffff1','#fffbed','#fff8e100'));
    }
    function seams(){
      let z=(8-state.z%8)%8;
      for(;z<=64;z+=8){
        const s=scaleOf(z),cx=X+vx*(1-s),cy=Y+vy*(1-s);
        c.globalAlpha=min(1,s*1.6);
        const rail=Math.round((state.z+z)/8)%3===2;
        if(rail){
          band(0,12,z,z+1.18,'#66381524');
          arch(cx,cy,(radius-6)*s,0,12,'#6d4636aa',13*s);
          arch(cx,cy,(radius-6)*s,0,12,'#dbad79',10*s);
          arch(cx,cy,(radius-9)*s,0,12,'#ffe3a9',3.5*s);
          for(let a=.5;a<12;a++){
            const [x,y]=pt(a,z,.015);
            oval(x,y,4*s,4*s,'#875937');
            oval(x+.5*s,y-s,2.2*s,2.2*s,'#ffde9d');
          }
        }
        arch(cx,cy,radius*s,0,12,'#865c404f',4*s);
        arch(cx,cy,radius*s-3*s,0,12,'#fff7ddc0',3*s);
        for(let j=0;j<12;j+=3){
          const t=j+Math.round((z+state.z)/8)%3;
          arch(cx,cy,radius*s+1,t-.16,t+.16,'#8450304d',4*s);
          if(z<30){
            for(const sign of [-1,1]){
              const a=t+.38*sign;
              line([pt(a,z+.4),pt(a,z+1.25)],'#76553855',2*s);
            }
          }
        }
      }
      c.globalAlpha=1;
      for(let j=0;j<12;j+=3){
        for(let d=10;d<58;d+=24){
          let v=d-state.z%24;
          if(v>=0) chevron(j,v,1.3,.17,'#fffee58a');
        }
      }
    }
    function chevron(a,z,h,w,col){
      path([pt(a-w,z+.04),pt(a,z+h*.55),pt(a+w,z+.04),pt(a+w,z+h*.48),
        pt(a,z+h),pt(a-w,z+h*.48)],col);
    }
    function boost(e,z){
      const a=e.a,sz=scaleOf(z);
      band(a-.75,a+.75,z,z+e.len,'#25897d','#37674f',3*sz);
      band(a-.68,a+.68,z+.13,z+e.len-.21,'#4ab29f','#edfcce',2*sz);
      for(let j=0;j<3;j++)
        chevron(a,z+e.len*(.06+.30*j),e.len*.27,.48,j===2?'#ffde76':cream);
    }
    function gap(e,z){
      const near=max(-1,z), far=z+e.len;
      if(far<near) return;
      const left=[],right=[],n=1+Math.ceil(abs(e.twist)*6);
      for(let j=0;j<=n;j++){
        const d=near+(far-near)*j/n,a=R.angle(e,d+state.z);
        left.push(pt(a-e.w,d));right.push(pt(a+e.w,d));
      }
      const a=R.angle(e,near+state.z),b=e.a+e.twist;
      const edge1=arc(a-e.w,a+e.w,near),edge2=arc(b+e.w,b-e.w,far);
      const s=scaleOf(near),q=scaleOf(far);
      const cut=[...edge1,...right,...edge2,...left.reverse()];
      path(cut,wash(0,150,0,830,'#665568','#494455','#474f53'),'#644a3a',2.2*s);
      c.save();c.clip();
      // The deep second skin recedes more slowly than the opening. The cut
      // sides expose the ochre paper core underneath the printed sheet.
      for(let d=2-state.z%12;d<=92;d+=12){
        if(d<1)continue;
        let k=scaleOf(d),x=X+vx*(1-k),y=Y+vy*(1-k);
        arch(x,y,radius*1.42*k,0,12,'#2f263347',14*k);
        arch(x,y,radius*1.42*k+7*k,0,12,'#ddd1b929',3*k);
      }
      for(let j=0;j<12;j++)line([pt(j+.45,1,-.42),pt(j+.45,113,-.42)],'#e8dbc11c',2);
      line(edge1,'#251d2859',29*s);
      line(edge2,'#281f2d69',60*q);
      line(edge2,'#9c693e',33*q);
      line(edge2,'#e7ac6f',22*q);
      c.setLineDash([8*q,8*q]);line(edge2,'#71473273',21*q);c.setLineDash([]);
      if(e.w<6){
        for(const side of [left,right]){
          line(side,'#291d2773',40*s);line(side,'#9e633b',19*s);
          line(side,'#cd8d52',13*s);
        }
      }
      c.restore();
      if(e.w<6){
        for(const side of [left,right]){
          line(side,'#8c4f3a',8*s);line(side,'#ffd299',4*s);
        }
      }
      line(edge2,'#483e39',7*q);line(edge2,'#e29b69',4*q);
      line(edge1,'#944a35',12*s);
      line(edge1,'#e57352',8*s);
      c.setLineDash([11*s,14*s]);line(edge1,'#fff1c3',7.5*s);c.setLineDash([]);
      if(e.w===6&&z>0){
        // A dashed take-off band marks a missing full ring.
        const start=max(-.6,z-track.speed*.44);
        band(0,12,start,z,'#fa8e412b');
        for(let j=0;j<12;j++)chevron(j,start,1.3,.23,'#fff9e5c7');
      }
    }
    function shade(a,z,w,h){
      at(a,z,()=>{
        c.scale(1,h/w);oval(0,0,w,w,fade(0,0,w,'#56391cc2','#73452461','#5b3c2200'));
      });
    }
    function crate(e,z){
      const s=scaleOf(z),a=e.a,w=.46;
      const p=(u,v,k=0)=>{
        const [x,y]=pt(a,z+k,v+.027);
        const tangent=radius*scaleOf(z+k)*u*U*.94;
        return [x+cos(a*U)*tangent,y-sin(a*U)*tangent];
      };
      shade(a,z+.9,138,51);
      // Project rear corners separately, keeping the depth visible near the rim.
      path([p(-w,.25),p(-w,.25,e.len),p(w,.25,e.len),p(w,.25)],'#c48454',outline,2*s);
      line([p(-w,.25),p(w,.25,e.len)],'#885032',4*s);
      const corner=sign=>[p(sign*w,0),p(sign*w,.25),p(sign*w,.25,e.len),p(sign*w,0,e.len)];
      for(const sign of [-1,1])path(corner(sign),'#b26c39',outline,2*s);
      const face=[p(-w,.01),p(-w,.26),p(w,.26),p(w,.01)];
      path(face,'#f0b165','#653f2a',4*s);
      path([p(-.38,.05),p(-.38,.218),p(.38,.218),p(.38,.05)],'#c87b43','#985026',2.5*s);
      for(const u of [-.14,.14])line([p(u,.05),p(u,.218)],'#95502d',3*s);
      for(const sign of [-1,1]){
        const ends=[p(.32*sign,.056),p(-.32*sign,.215)];
        line(ends,'#93552f',19*s);line(ends,'#f6c075',13*s);
        line([p(-.38,.238),p(.38,.238)],'#ffe6a4',3*s);
        for(const h of [.033,.232])oval(...p(.4*sign,h),3*s,3*s,'#815232');
      }
    }
    function star(e,z){
      shade(e.a,z,58,17);
      at(e.a,z,()=>{
        c.translate(0,-62+(reduce?0:sin(5*clock+e.id)*4));
        c.rotate(.13*sin(clock*3));
        oval(0,0,79,79,fade(0,0,79,'#fff39fff','#ffe58f78','#ffe89f00'));
        function shape(r,y,fill,stroke,width){
          const pts=Array.from({length:10},(_,i)=>{
            const a=i*PI/5,d=i%2?.55*r:r;
            return [sin(a)*d,y-cos(a)*d];
          });
          path(pts,fill,stroke,width);
        }
        shape(43,6,'#df802a','#935329',8);
        shape(43,0,wash(-12,-40,15,29,'#fff9af','#ffdc47','#ffa72c'),'#9a5525',6);
        shape(36,0,null,'#fff6ad',3.5);
        line([[-18,-7],[-9,-10],[-3,-22]],'#fff9cb',5);
        for(const [x,y,r] of [[-45,-30,7],[49,6,6],[35,-23,4]]){
          path([[x,y-r*2],[x+r*.5,y-r*.45],[x+r*1.4,y],[x+r*.5,y+r*.45],[x,y+r*2],[x-r*.4,y+r*.5],[x-r*1.3,y],[x-r*.4,y-r*.4]],cream);
        }
      });
    }
    function flag(z){
      const s=scaleOf(z);
      for(let j=0;j<48;j++){
        for(let i=0;i<2;i++)band(j*.25,j*.25+.255,z+i*1.12,z+(i+1)*1.12,(i+j)%2?'#465548':cream);
      }
      line(arc(0,12,z),'#a8784b',3*s);
      line(arc(0,12,z+2.24),'#a8784b',3*s);
    }
    function marker(pred){
      const z=pred.z-state.z;
      if(pred.z>track.distance+1||state.out)return;
      at(pred.a,z,()=>{
        const col=pred.unsafe?'#b84935':'#226d62';
        if(style.signal){
          const pulse=reduce?0:Math.sin(clock*11);
          oval(0,0,83+pulse*3,44+pulse*2,'#ffca4966','#fff8cf',6);
          oval(0,0,76+pulse*3,37+pulse*2,'#ffca49','#dc8a30',5);
          for(let i=0;i<3;i++)oval(0,-59-17*i,6-i,6-i,cream,'#408475',1.6);
        }
        oval(0,0,65,27,style.signal?'#fff5bb':'#fffce8d6',cream,10);
        c.setLineDash([16,9]);oval(0,0,65,27,null,col,5);c.setLineDash([]);
        if(pred.unsafe){
          line([[-14,-11],[14,11]],col,6);line([[-14,11],[14,-11]],col,6);
        }else{
          oval(0,5,13,8,col);
          for(let i=0;i<4;i++)oval((i-1.5)*11,i===0||i===3?-3:-10,4.4,4.5,col);
        }
      });
    }
    function rider(s,isGhost,face){
      const {a,r,f}=R.pose(s),z=s.z-state.z;
      if(isGhost && (z<-2.6 || z>39 || abs(z)<1.1 && R.diff(a,R.pose(state).a)<.5 && abs(r-R.pose(state).r)<.3))return;
      const spot=pt(a,z,1-r);
      c.save();
      if(isGhost)c.globalAlpha=.36;
      if(!isGhost && abs(r)>.71)shade(r>0?a:a+6,z,110,29);
      c.translate(...spot);
      const k=scaleOf(z)*1.44*(1+.14*sin(f*PI));
      c.scale(k,k);
      c.rotate(-U*a+PI*f);
      if(!isGhost && state.out==='box')c.rotate(.22);
      if(!isGhost && state.out==='gap')c.translate(0,18);
      if(isGhost){
        oval(0,-49,59,67,'#458bb566',ghost,3);
      }
      drawKitten(c,{clock:reduce?0:clock,air:f,lean:isGhost?0:style.lean*face,face,
        press:s.lock/R.LOCK,blink:!isGhost&&(clock%3.73<.10||s.out==='box'),boost:s.boost?1:0});
      c.restore();
    }
    function modelEffects(){
      const {a,f}=R.pose(state);
      if(!reduce && !state.out && style.motion){
        // Paired chalk tracks and peripheral speed streaks.
        if(!f) for(let j=0;j<3;j++){
          const off=(j-1)*.11;
          line([pt(a+off,-1),pt(a+off*.8,-.14)],'#fffbe59c',3+j);
        }
        const N=state.boost?22:7;
        for(let i=0;i<N;i++){
          const z=(i*9.7-state.z*1.85%16+16)%16,angle=i*4.58;
          line([pt(angle,z),pt(angle,z+1.55+(state.boost?2.2:0))],'#fffbe6af',state.boost?3.7:2.6);
        }
        if(f){
          for(let j=1;j<=6;j++){
            const u=f-j*.045;
            if(u>0)oval(...pt(a,-j*.08,u*2),9-j,9-j,'#fff9debb');
          }
        }
      }
      // A forecast on the lip remains readable when the rider covers a hazard.
      for(const e of track.events){
        const d=e.z-state.z,v=R.speed(track,state);
        if(d>v*1.6)break;
        if(d+e.len<0 || (e.type!=='box' && e.type!=='gap'))continue;
        const u=R.angle(e,state.z+R.clamp(v*.47,d,d+e.len)),w=e.w||.46;
        c.globalAlpha=R.clamp(1.6-d/v);
        arch(X,Y,457,u-w,u+w,'#af492c',10);
        c.setLineDash([10,14]);arch(X,Y,457,u-w,u+w,'#ffe9ae',8);c.setLineDash([]);
        c.globalAlpha=1;
      }
      const warn=style.warn;
      if(warn && warn.t<2.45 && !state.out){
        const urgent=warn.t<.7;
        arch(X,Y,442,a-.46,a+.46,'#ffefc5',27);
        arch(X,Y,442,a-.46,a+.46,urgent?'#be4c35':'#db7544',21);
        arch(X,Y,442,a-.42,a-.42+.84*R.clamp(warn.t/2.45),'#ffdf86',10);
      }
      if(style.ghost)rider(style.ghost,true,1);
      rider(state,false,style.face);
      for(const p of style.fx){
        const f=(clock-p.at)/.62;
        if(f>=1||f<0)continue;
        c.globalAlpha=1-f;
        const [x,y]=pt(p.a,0,.18);
        for(let i=0;i<11;i++){
          const u=i*2.4,k=40+(75+18*(i%4))*f;
          const xx=x+sin(u)*k,yy=y+cos(u)*k+50*f*f;
          line([[xx,yy],[xx+sin(u)*13,yy+cos(u)*13]],p.colors[i%3],8);
        }
        c.globalAlpha=1;
      }
    }
    function paint(data){
      style=data;state=data.state;track=data.track;clock=data.clock;reduce=data.reduce;
      const pal=themes[Math.floor(data.index/5)%themes.length];
      const width=max(2,Math.round(min(canvas.clientWidth*min(devicePixelRatio||1,2.25),1500)));
      if(width!==canvas.width||palette!==pal){
        canvas.width=canvas.height=width;palette=pal;
        c.setTransform(width/1000,0,0,width/1000,0,0);
        c.lineJoin=c.lineCap='round';
        layer=makeLayer(walls);front=makeLayer(rim);
      }
      c.clearRect(0,0,1000,1000);
      c.drawImage(layer,0,0,1000,1000);
      c.save();c.beginPath();c.arc(X,Y,425,0,TAU);c.clip();
      seams();
      const end=track.distance-state.z;
      if(end<70)flag(end);
      for(let i=track.events.length-1;i>=0;i--){
        const e=track.events[i],z=e.z-state.z;
        if(z>64||z+e.len<-1||(e.type==='star'&&(state.taken&(1<<e.id))))continue;
        c.globalAlpha=R.clamp((65-z)/34);
        if(e.type==='gap')gap(e,z);
        else if(e.type==='boost')boost(e,z);
        else if(e.type==='box')crate(e,z);
        else star(e,z);
      }
      c.restore();
      c.drawImage(front,0,0,1000,1000);
      marker(data.pred);
      modelEffects();
    }
    paper();
    return paint;
  };
})();
