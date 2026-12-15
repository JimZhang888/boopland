'use strict';
function sketch(canvas) {
  const c=canvas.getContext('2d'), tau=Math.PI*2, rad=Math.PI/180;
  const {sin,cos}=Math, {clamp}=Dive;
  const ink='#514339', light='#fff8df', rim='#765440', teal='#487a78', blue='#447980';
  let W,H,S,Y,X,B,D,span,dist,ratio;
  function resize() {
    const box=canvas.getBoundingClientRect();
    W=box.width; H=box.height;
    ratio=Math.min(2.5,devicePixelRatio||1);
    canvas.width=Math.round(W*ratio); canvas.height=Math.round(H*ratio);
    c.setTransform(ratio,0,0,ratio,0,0);
    c.lineCap=c.lineJoin='round';
  }
  resize();
  function wash(x,y,x2,y2,...colors){
    const g=c.createLinearGradient(x,y,x2,y2);
    colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g;
  }
  function draw(fill,line,w=1,path=null){
    if(fill){c.fillStyle=fill;path?c.fill(path):c.fill()}
    if(line){c.strokeStyle=line;c.lineWidth=w;path?c.stroke(path):c.stroke()}
  }
  function path(d,f,l,w){draw(f,l,w,new Path2D(d))}
  function oval(x,y,rx,ry,f,l,w,rot=0){
    c.beginPath();c.ellipse(x,y,rx,ry,rot,0,tau);draw(f,l,w);
  }
  function line(p,l,w=1){
    c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));draw(null,l,w);
  }
  function at(x,y,s=1,r=0){
    c.save();c.translate(x,y);c.scale(s,s);c.rotate(r);
  }
  function words(str,x,y,size,col=ink,bold=650) {
    c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';
    c.font=bold+' '+size+'px "Segoe UI","Microsoft YaHei",sans-serif';c.fillText(str,x,y);
  }
  function face(blink,mood){
    oval(0,0,16.8,16.6,wash(4,-3,-3,16,'#fffcec','#fff6de','#efd4b0'),ink,1.65);
    path('M-16 6 Q-23 -15 -5 -18 C5 -21 16 -15 17 -6 Q0 -7 -16 6Z',wash(-2,-18,0,6,'#ff9966','#ef6642','#bd482f'),rim,1.6);
    path('M-17 4 Q-3 -9 17 -7 L17 -4 Q-2 -6 -16 7Z','#ffcd79',rim,.95);
    path('M-14 -7 Q-11 -14 -4 -15 M-1 -15 L2 -15',null,'#ffbf8b',1.8);
    path('M6 -17 Q1 -14 0 -9 M-17 -2 L-13 -6 M-15 0 L-11 -4 M-12 0 L-9 -4',null,'#b1432e',.8);
    line([[-15,5],[2,0]],ink,3.8);
    line([[-15,4.5],[0,.6]],'#8cbeb2',1.6);
    oval(15,-1,4.9,6.3,'#78b8ba',ink,1.35,-.12);
    oval(6,0,8,7.3,'#69989b',ink,1.5);
    oval(6,-.3,6.3,5.8,wash(2,-5,8,4,'#eefdf2','#91d5d4'),ink,.7);
    path('M1 -1 Q2 -5 6 -5 M14 -5 L16 -4',null,'#fffbea',1.55);
    if(blink||mood)path('M5 -2 L9 0 L5 2 M15 -2 L18 0 L16 1',null,ink,1.35);
    else {oval(8,.6,1.55,2.45,ink);oval(17,0,1.2,2,ink)}
    oval(-3.5,8,4,2.4,'#f5b095',null,0,-.17);
    line([[-6,8],[-5,7]],'#cf7962',.8);line([[-3,8],[-2,7]],'#cf7962',.8);
    if(mood)oval(9,9,2.7,3,ink);
    else path('M5 9 Q8 12 11 8',null,ink,1.35);
  }
  function diver(x,y,scale,a,b,dir,idle=0,blink=false,mood=0,wiggle=0) {
    at(x,y,scale,a*dir*rad);c.scale(dir,1);
    const {hip,head,shoulder,near,far}=Dive.pose(b,idle,wiggle);
    function limb(arr,dark,w=5.2){
      line(arr,ink,w+1.15);line(arr,dark?'#716458':'#504942',w-.8);
      line(arr.map(([x,y])=>[x-1,y]),'#fff3ba30',.85);
    }
    function leg(l,far){
      limb([hip,l.knee,l.foot,l.toe],far,5.4);
      line([l.foot,l.toe],ink,6.8);
    }
    function arm(l,far){
      limb([shoulder,l.elbow,l.hand],far,4.5);oval(...l.hand,3.5,3.7,far?'#796757':ink,ink,.8);
    }
    arm(far,true);leg(far,true);leg(near,false);
    limb([hip,shoulder,head],false,7.4);
    at(...hip,1,b*.72);
    path('M-8 -7 Q-2 -5 7 -7 L10 7 Q0 10 -9 7Z',wash(-9,1,8,0,'#316664','#65b5b1','#47888e'),ink,1.45);
    path('M-7 -4 Q0 -2 7 -4',null,light,2);line([[4,-1],[6,6]],'#a2ddd3',1.3);
    c.restore();
    if(b<.48)arm(near,false);
    at(...head,1,b*1.05+.25*idle);face(blink,mood);c.restore();
    if(b>=.48)arm(near,false);c.restore();
  }
  function ring(x,y,s) {
    at(x,y,s,-.21);
    oval(1,2,22,21,null,'#70513a36',7);
    oval(0,0,22,22,null,'#a88559',1.6);
    oval(0,0,16,16,null,rim,11.6);
    oval(0,0,16,16,null,'#e8784d',9.6);
    for (let i=0;i<4;i++){
      c.rotate(tau/4);
      path('M12 -5 L19 -7 Q21 0 19 7 L11 5 Q13 0 12 -5Z','#fff1ca',rim,.7);
      path('M15 -4 L15 0 M7 -14 L11 -11',null,'#fffdf2af',1.8);
    }
    c.restore();
  }
  function platform(p,t) {
    const s=Math.min(S,X/96), foot=X+10*s, left=-foot/s, h=(Y-B)/s+42;
    at(foot,B,s);
    // Porcelain facing, grout, recessed ladder and side rail.
    const column=Math.max(left+44,-104);
    c.fillStyle=wash(column-63,0,column,2,'#eadac0','#ffefcf','#debd96');
    c.fillRect(left,5,column-left,h);
    line([[column,5],[column,h]],'#876c53',1.6);
    for(let i=0;i<h/29;i++){
      let y=8+29*i;
      line([[left,y],[column,y+.7]],'#a98a607d',1.12);
      for(let px=column-26;px>left;px-=26){
        line([[px,y],[px+.2,y+29]],'#a98a6069',1);
        if((i+Math.floor(px/26))%5===0)line([[px-2,y+1],[px-24,y+1]],'#fff9ebac',1.6);
      }
    }
    line([[column-4,10],[column-4,h]],'#c39f79',3);
    if (column-left>71) {
      const m=column-56;
      for(let j=25;j<h;j+=22) {
        line([[m,j],[m+28,j]],'#765c4a',6);line([[m,j-1],[m+28,j-1]],'#b9cec2',3);
      }
      for(const z of [m,m+28]){
        for(const [col,w] of [['#685748',7.5],['#9bb2a8',5],['#e7f1da',1.55]]){
          c.beginPath();c.moveTo(z,h);c.lineTo(z,-23);c.bezierCurveTo(z,-54,z-15,-47,z-15,-23);c.lineTo(z-15,-3);draw(null,col,w);
        }
      }
    }
    path(`M${column} 9 L${column+50} 9 L${column} 73Z`, '#809d8a',rim,1.45);
    path(`M${column+7} 20 L${column+32} 20 L${column+7} 50Z`,'#f6e7cb',rim,1.2);
    if(column-left>121)ring(column-104,62,1.13);
    const dy=t>0?5*Math.sin(34*t)*Math.exp(-7*t):0;
    path(`M${left} 0 L${column} 0 Q-31 0 0 ${dy} L0 ${dy+12} Q-36 14 ${column} 14 L${left} 14`,wash(0,0,0,15,'#b3d9c1','#85beb2','#5c9c95'),ink,1.6);
    path(`M-24 0 L0 ${dy} L0 ${dy+12} L-24 13Z`,'#f6ae58',rim,1);
    line([[left,2],[column,2],[-1,dy+2]],'#fff5ce',1.7);
    for(let i=0;i<3;i++)line([[-22+i*7,11],[-18+i*7,4]],'#fff0c1',2.6);
    for(const z of [column+4,column-9])oval(z,7,2.4,2.4,'#e6debd',ink,1);
    at(column+4,87,1);
    path('M-34 -15 Q0 -16 30 -15 Q35 -15 35 -10 L35 10 Q35 15 30 15 L-30 15 Q-35 15 -35 10Z','#fff3d7','#886b4e',1.3);
    words(p.h.toLocaleString(BooplandI18n.language)+' m',0,-.5,18);c.restore();
    c.restore();
  }
  function duck(x,y,s,r){
    at(x,y,s,r);
    oval(0,9,23,3,'#467b7944');
    path('M-19 0 Q-22 -5 -17 -6 L-12 -6 C-22 -25 7 -28 3 -8 Q1 -5 -1 -4 Q11 1 19 -6 Q22 9 5 10 Q-15 12 -19 0Z',wash(0,-18,0,9,'#ffdd75','#fac65b','#e99a39'),rim,1.35);
    path('M-15 -12 Q-25 -13 -21 -9 Q-20 -7 -15 -8Z','#e87942',rim,1);
    path('M-3 2 Q0 -2 10 2 Q7 9 -2 6', '#ffdc78','#af722d',.95);
    oval(-10,-13,1.65,1.85,ink);oval(-5,-9,2.6,1.5,'#f3935b');
    path('M-11 -18 Q-6 -21 -3 -18 M1 1 L5 2',null,light,1.6);
    c.restore();
  }
  function water(time,x,power,age) {
    const s=Math.min(W/320,H/300,1.9);
    const bump=age>0?power*Math.exp(-age*2.8):0;
    function wave(y,phase,fill,stroke,w) {
      c.beginPath(); c.moveTo(-2,y);
      for(let i=-2;i<W+8;i+=5){
        const offset=(i-x)/s;
        c.lineTo(i,y+s*(1.7*sin(i/(24*s)+phase)+.8*sin(i/(8*s)-phase)
          +bump*9*cos(Math.abs(offset)/10-12*age)*Math.exp(-Math.abs(offset)/125)));
      }
      c.lineTo(W+5,H+8);c.lineTo(-2,H+8);draw(fill,stroke,w);
    }
    wave(Y-6*s,time*.9,'#bde2d6b3','#7fb4ae',1);
    wave(Y,time*1.6,wash(0,Y,0,H,'#8ccfc4ed','#b7dfd8ed','#dfefe3a3'),blue,1.45);
    wave(Y+6*s,time*1.8,'#ffffff15','#fffbeaaf',1.6);
    for(let i=0;i<W/17;i++){
      const px=(i*97.7+9*sin(time+i))%W,py=Y+(.12+.81*(i*29%43)/43)*(H-Y)+2*cos(time+i);
      const len=(6+i%8*3)*s;
      c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(px+len*.4,py+3,px+len,py-1);
      draw(null,i%4?'#ffffefe0':'#559fa370',1+i%3*.55);
    }
    const hop=Math.max(0,sin((age-.1)*6))*bump*60;
    const ds=Math.min(s,W/383);
    duck(W-29*ds,Y-(6+hop+2*sin(time*2))*ds,ds,.08*sin(time*2)+hop*.056);
    if(age>0&&power<.2&&age<1.15){
      for(let i=0;i<5;i++){
        at(x+(i%2?-1:1)*(23+i*7)*s,Y-s*(16+age*38+(i*13%27)),s*sin(age*2.72)*(1+i%2*.38));
        path('M0 -7 Q1 0 5 0 Q0 1 0 7 Q-1 1 -5 0 Q0 -1 0 -7Z','#ffdf72','#ae753e',.7);c.restore();
      }
    }
    if(age>0){
      for(let i=0;i<3;i++){
        const u=age-.12*i;
        if(u<=0||u>1.6)continue;
        c.save();c.globalAlpha=1-u/1.6;
        oval(x,Y+3*s,(10+u*72)*s,(2+u*7)*s,null,i===1?blue:'#fffcec',2*s);c.restore();
      }
    }
  }
  function splashAt(x,s,age,pow){
    if(age<=0||age>1.55)return;
    at(x,Y,s);
    const f=(.28+pow)*Math.sin(clamp(age/.68)*Math.PI);
    if(f>.01){
      at(0,0,f);
      path('M-52 0 Q-45 -9 -30 -6 Q-63 -56 -14 -20 Q-14 -69 1 -35 Q24 -81 21 -24 Q58 -53 31 -6 Q42 -12 52 0 Q0 13 -52 0Z',wash(0,-55,0,2,'#f8ffff','#c7efdf','#7cbbba'),'#55959b',1.5);
      path('M-20 -3 Q-51 -40 -18 -18 M12 -13 Q23 -58 6 -26 M28 -8 L36 -16',null,'#fffcec',4);c.restore();
    }
    for(let i=0;i<14+pow*22;i++){
      const u=age*(1.15+(i%7)*.16);
      if(u>=1)continue;
      const dx=sin(i*245)*(24+pow*95),dy=(15+(i*47)%89)*(.32+pow);
      oval(dx*u,-dy*4*u*(1-u),1.3+i%3,2.7+i%4,i%3?'#a2dcdc':'#fffdfa','#649da3',.9,dx*.014*(1-u*2));
    }
    c.restore();
  }
  function geometry(p){
    Y=H*.83;
    B=Y*(.524-(p.drop-180)/2360);
    // Reserve headroom at the parabola's apex, including outstretched hands.
    const rise=215**2/(4*(p.drop+215)*p.drop);
    S=Math.min(W/286,(B-rise*(Y-B))/(139-27*rise),2.25);
    X=W*(W/H>1.3?.29:.255);
    
    D=W*.66;span=D-X;dist=(Y-B-27*S)/p.drop;
  }
  function coords(p,t){
    const u=t/p.T;
    return [X+span*u,B-53*S+Dive.point(p,t)*dist];
  }
  function cutoff(p,t) {
    // Keep the airborne figure at 1:1 scale for first-contact depth.
    return Dive.point(p,t)>=p.drop?(Dive.point(p,t)-p.drop)*(S-dist):0;
  }
  function track(p,s,ready) {
    for(let i=2;i<28;i++){
      if(i/28<s.t/p.T)continue;
      const [x,y]=coords(p,p.T*i/28);
      oval(x,y,1.75,1.65,'#7a816b86');
    }
    c.save();c.setLineDash([5,6]);
    line([[D,Y-87*S],[D,Y]],'#4b807e9c',1.5);c.restore();
    
    p.marks.forEach(([u,tuck],i)=>{
      const [x,y]=coords(p,u*p.T),done=s.checks[i],size=clamp(21*S,14,Math.min(28,span*.091+3));
      at(x,y,size/22);
      oval(0,0,21,21,done===false?'#f9cebd':'#fffbeb',done===false?'#b4472f':'#8b8d5d',1.7);
      if(done!==undefined)words(done?'✓':'×',0,0,21,done?teal:'#b4472f');
      else diver(0,0,tuck?.38:.26,tuck?55:0,tuck,p.dir);
      c.restore();
    });
  }
  function arc(x,y,r,start,end,color,w) {
    c.beginPath(); c.arc(x,y,r,start,end);draw(null,color,w);
  }
  function speed(p,s,x,y) {
    const n=s.v/p.max;
    if(n<.14)return;
    at(x,y,S);c.scale(p.dir,1);
    const r=81-33*s.b;
    for(let i=0;i<2;i++){
      const end=s.a*rad+i*Math.PI-.45;
      arc(0,0,r,end-n*1.86,end,'#db7044',2.3);
      arc(0,0,r+5,end-n*1.32,end-.13,'#dc925c',1.1);
      at(0,0,1,end);path(`M${r-5} -4 L${r} 6 L${r+3} -5`,'#db7044','#c1613e',1);c.restore();
    }
    c.restore();
  }
  function drawScene({p,s,ready,time,age,result,replay,still}){
    geometry(p);
    c.clearRect(0,0,W,H);
    const [x,y0]=coords(p,s.t),y=y0+cutoff(p,s.t);
    const pow=result?.splash||0;
    platform(p,s.t);
    if(!result)track(p,s,ready);
    if(replay&&result&&age<.38){
      const a=s.a*rad*p.dir, r=Math.max(52,67*S);
      c.save();c.setLineDash([5,4]);line([[x,y-r],[x,Y+3]],'#5b8e6d',2);
      line([[x-r*sin(a),y+r*cos(a)],[x+r*sin(a),y-r*cos(a)]],'#bd663e',1.7);
      c.restore();
      const tilt=(a+Math.PI*5.5)%Math.PI-Math.PI/2;
      arc(x,y,r*.84,-Math.PI/2+Math.min(0,tilt),-Math.PI/2+Math.max(0,tilt),'#ba5f37',3);
    }
    if(ready){
      const b=still?0:sin(time*2);
      oval(X-2*S,B,19*S,2.1*S,'#72533b47');
      diver(X,B-48*S,S,0,0,p.dir,.91+b*.055,!still&&time%4.2<.13);
    } else if(!result||age<=0){
      speed(p,s,x,y);
      const lean=clamp(1-s.t/.19);
      diver(x,y+lean*5*S,S,s.a,s.b,p.dir,lean);
    } else {
      // A flat landing bounces before sinking. A straight one cuts the surface.
      const u=age,fail=pow>.53;
      const dy=fail?38*u+145*u*u-35*sin(clamp(u/.49)*Math.PI):u*220;
      const da=fail?sin(u*8)*31+u*19:s.v*u*.55;
      c.save();c.globalAlpha=clamp((.77-u)/.21);
      if(u<.77)diver(x+u*S*30,y+S*dy,S,s.a+da,s.b,p.dir,0,true,fail?1:0,fail?sin(u*13)*.76:0);
      c.restore();
    }
    water(time,x,pow,age);
    if(p.marks.length&&(!result||replay)) {
      // Keep timing visible even when the body passes over a ring.
      const r=clamp(H*.05,13,22);
      const top=H*.035+(ready?25:r+40), step=r*2.7;
      p.marks.forEach(([u,tuck],i)=>{
        const cx=W-15-r-step*(p.marks.length-1-i),cy=top;
        const good=s.checks[i], active=i===s.checks.length;
        oval(cx,cy,r,r,good===false?'#ffd9c4':'#fff9e7','#bbab8b',1);
        if(good!==undefined)words(good?'✓':'×',cx,cy,r*1.13,good?teal:'#be4f2c');
        else {
          diver(cx,cy+r*.085,r*(tuck?.021:.011),tuck?45:0,tuck,p.dir);
          if(active)arc(cx,cy,r,-tau/4,-tau/4+tau*clamp(1-(u*p.T-s.t)/.62),'#c47038',3);
        }
      });
    }
    if(!result) {
      oval(D,Y+2*S,27*S,4*S,null,'#528882',1.4);
      oval(D,Y+2*S,19*S,2.8*S,null,'#fffbea',1.5);
    }
    if(result) {
      splashAt(x,S,age,pow);
      if(age>.62&&!replay){
        const rise=clamp((age-.62)/.5);
        const sy=Y+S*(21-33*Math.sin(rise*1.73)+sin(time*3)*1.8);
        c.save();c.beginPath();c.rect(0,0,W,Y+2*S);c.clip();
        at(x,sy,S,(!result.pass?.27:.04)*sin(time*3));face(false,!result.pass);c.restore();c.restore();
        oval(x,Y+2*S,21*S,2*S,'#9edacf','#fffee8',1);
        if(!result.pass&&rise>.65){
          for(let i=0;i<3;i++){
            at(x+23*cos(time*3+i*tau/3)*S,sy-24*S+4*sin(i+time*3)*S,S,time);
            path('M0 -6 L2 -2 L6 0 L2 2 L0 6 L-2 2 L-6 0 L-2 -2Z','#f7bb41','#b16d38',1);c.restore();
          }
        }
      }
    }
  }
  return {resize,drawScene,diver,ring};
}
