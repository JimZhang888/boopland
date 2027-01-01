(function (R, Optic) {
  'use strict';
  const {PI,sin,cos,abs,max,min}=Math,tau=PI*2;

  function load(name){
    return new Promise((resolve,reject)=>{
      const image=new Image();
      image.onload=()=>resolve(image);
      image.onerror=reject;
      image.src=name+'.webp?art=81ad653b84f1';
    });
  }

  // Register the painted track centres with the same three world-space
  // elevations in both plates. All positions and sizes use angular projection.
  const floorAngles=R.lanes.map(l=>Math.atan2(l.floor-R.eye,l.d));
  function backdrop(c,image,paths,F,pitch,scaleX){
    const lines=floorAngles.map(a=>(pitch-a)*F);
    const scale=scaleX||((lines[0]-lines[2])/(paths[0]-paths[2]));
    const cuts=[0,paths[2],paths[1],paths[0],image.height];
    const ys=[lines[2]-paths[2]*scale,lines[2],lines[1],lines[0],
      lines[0]+(image.height-paths[0])*scale];
    const width=image.width*scale;
    for(let i=0;i<4;i++){
      const h=cuts[i+1]-cuts[i];
      c.drawImage(image,0,cuts[i],image.width,h,-width/2,ys[i],width,ys[i+1]-ys[i]+.8);
    }
  }
  function segment(c,x,y,u,v,w,col){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke();
  }
  function dot(c,x,y,r,col){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill();
  }
  // Rigid links and alternating planted feet. The target center is always
  // identical to the analytic collision position, including the gait bounce.
  function drawRunner(c,image,t,x,y,r,footY){
    const u=t.phase;
    c.save(); c.translate(x,y);c.scale(t.dir*r,r);c.lineCap='round';
    const ground=(footY-y)/r;
    c.fillStyle='#4c371369';c.beginPath();c.ellipse(.18,ground,.98,.14,0,0,tau);c.fill();
    const colors=['#51271a','#d24415','#ffba5c'];
    for(const k of [-1,1]){
      const stride=sin(u)*k,heel=max(0,cos(u)*k);
      const ankleX=k*.29+stride*.83,ankleY=ground-.12-heel*.39;
      const a=k*.32,b=.64;
      const kneeX=(a+ankleX)*.5+.19+heel*.27,kneeY=(b+ankleY)*.5-.07;
      segment(c,a,b,kneeX,kneeY,.26,'#382822');
      segment(c,kneeX,kneeY,ankleX,ankleY,.21,'#403531');
      segment(c,kneeX,kneeY,ankleX,ankleY,.095,'#ad8054');
      dot(c,kneeX,kneeY,.13,'#502e1a');dot(c,kneeX,kneeY,.082,'#ed9d44');
      c.save();c.translate(ankleX,ankleY);c.rotate(-.6*stride);
      segment(c,-.08,0,.26,0,.29,colors[0]);segment(c,-.07,-.02,.26,-.02,.21,colors[1]);
      segment(c,.22,-.018,.28,-.018,.17,'#ffe7a8');c.restore();
      const armX=k*(1.13+.13*cos(u)),armY=-k*(.23+.25*sin(u));
      segment(c,.85*k,0,armX,armY,.15,'#513520');
      dot(c,armX,armY,.17,colors[0]);dot(c,armX,armY,.135,colors[1]);
      dot(c,armX-.03,armY-.06,.048,colors[2]);
    }
    c.drawImage(image,-1.192,-1.434,2.447,2.447);
    c.restore();
  }

  function makeView(canvas){
    let c,w,h,r,f,F,meadow,robot;
    const plates={};
    const portrait=()=>canvas.clientWidth<=canvas.clientHeight*.92;
    const plateKey=()=>portrait()?'portrait':'panorama';
    function getPlate(key){
      if(!plates[key])plates[key]=load(key).then(im=>{plates[key]=im;return im});
      return plates[key];
    }
    const initial=plateKey();
    const layers=[load('meadow'),load('runner'),getPlate(initial)];
    for(const layer of layers)window.BooplandLoader?.waitFor(layer);
    const ready=Promise.all(layers).then(images=>{
      [meadow,robot]=images;
    });
    const overlay=document.getElementById('optic');
    function resize(){
      w=canvas.clientWidth;h=canvas.clientHeight;
      if(!w||!h)return;
      if(!plates[plateKey()])getPlate(plateKey()).catch(()=>{delete plates[plateKey()]});
      r=min(h*.355,w*.368);
      f=r*3.09;F=f*4;
      c=Optic.layout(canvas,w,h);
      Optic.paint(overlay,{w,h,r,f,zoom:4});
    }
    function paintLayer(scope,pitch,time,targets,shot,elapsed,review){
      const F0=scope?F:f;
      if(scope) {
        backdrop(c,meadow,[1020,794,628],F0,pitch);
        // Small wooden lane markers, seen behind the runners.
        for(const [i,l] of R.lanes.entries()){
          const y=(pitch-floorAngles[i])*F0;
          const unit=max(.76,r/253);
          if(abs(y)>r*.98)continue;
          c.save(); c.translate(l.dir*r*(i===0?.4:.61),y); c.scale(unit,unit);
          c.globalAlpha=R.smooth((r*.98-abs(y))/(r*.17));
          segment(c,0,-3,0,-28,4,'#644225');
          segment(c,-1,-3,-1,-28,1.8,'#d8a46a');
          c.translate(0,-22);
          c.fillStyle='#7d542b';c.fillRect(-21,-8,42,18);
          c.fillStyle='#ffd68b';c.fillRect(-21,-9,42,16);
          c.fillStyle='#fff1c2';c.fillRect(-21,-9,42,1.5);
          c.fillStyle='#4d331e';c.font='bold 12px Arial';c.textAlign='center';
          c.fillText(l.d+' m',0,3);
          c.restore();
        }
      }
      else {
        const key=plates[plateKey()] instanceof Image?plateKey():initial;
        if(key==='portrait'){
          backdrop(c,plates[key],[888,848,810],F0,pitch,max(w/934,h/1480));
        }else{
          backdrop(c,plates[key],[622,587,558],F0,pitch,max(w/1510,h/760,f/873));
        }
        c.fillStyle='rgba(29,49,62,.095)'; c.fillRect(-w/2,-h/2,w,h);
        // Swallows at different elevations accentuate motion against the still landscape.
        for(let i=0;i<5;i++){
          const x=w*(.65-(.035*i+time*.018+.19)%1.28),y=(pitch-.218)*F0+sin(i*27)*h*.015;
          c.save();c.translate(x,y);c.scale(r/270,r/270);
          const wing=3.7*sin(5*time+i);
          c.strokeStyle='#23383d9c';c.lineWidth=1.55;c.beginPath();
          c.moveTo(-8,wing);c.quadraticCurveTo(-4,wing-3,0,1);c.quadraticCurveTo(3,wing-2,8,wing);
          c.stroke();c.restore();
        }
      }
      for(const t of targets){
        const {x,y,scale}=Optic.project(t,pitch,F0);
        const rad=t.radius*scale;
        if(scope?Math.hypot(x,y)>r+rad*2:abs(x)>w/2+rad*1.5||Math.hypot(x,y)<r-rad*2)continue;
        const foot=(pitch-floorAngles[t.lane])*F0;
        // Fine dust kicked up by running feet.
        if(scope)for(let i=0;i<6;i++){
          // Practice may begin before the first pass on the round clock.
          const phase=time*2+i/6,a=phase-Math.floor(phase);
          dot(c,x-t.dir*rad*(.32+a*1.36),foot-rad*a*(.27+.29*sin(i*4)),rad*(.03+.09*a),'rgba(255,236,172,'+(.5*(1-a))+')');
        }
        if(!scope)c.globalAlpha=R.smooth((.60-abs(t.x)/t.d)/.055);
        drawRunner(c,robot,t,x,y,rad,foot);
        c.globalAlpha=1;
      }
      if(!scope)return;
      if(shot){
        const {dt,target,hit,end}=shot;
        const age=elapsed-dt;
        // A luminous tracer in the real shot plane. On replay keep the
        // crossing marker until the player can compare it with the target.
        const toY=t=>(pitch-Math.atan2(R.height(t,shot.pitch)-R.eye,R.depth(t,shot.pitch)))*F;
        const tip=toY(max(.0001,min(elapsed,dt)));
        if(elapsed>0&&age<.04){
          segment(c,0,toY(max(.0001,elapsed*.68)),0,tip,review?3:1.65,'#fffaaf');
          dot(c,0,tip,6,'#ff8c1c60');dot(c,0,tip,2.8,'#fffecd');
        }
        if(age>=0&&age<(review?1.2:.64)){
          const {x,y,scale}=Optic.project(target,pitch,F);
          const ease=R.smooth(age/.62);
          c.save();
          if(!review)c.globalAlpha=1-ease;
          const k=scale*target.radius;
          c.lineWidth=max(1.8,r*.008);
          c.strokeStyle=hit?'#fff9cc':'#ffefe3';
          c.beginPath();c.arc(0,tip,max(5,r*.022)*(1+ease),0,tau);c.stroke();
          dot(c,0,tip,3,hit?'#ffcd34':'#cb3526');
          if(!shot.grounded&&(review||(!hit&&age<.55))){
            c.setLineDash([4,5]);c.strokeStyle='#242a27b0';
            c.beginPath();c.moveTo(0,tip);c.lineTo(x,y);c.stroke();
            c.beginPath();c.arc(x,y,k,0,tau);c.stroke();
          }
          c.restore();
          if(hit){
            c.save();c.globalAlpha=1-ease;
            c.strokeStyle='#ffe49a'; c.lineWidth=r*.012*(1-ease);
            c.beginPath();c.arc(x,y,k*(.65+1.45*ease),0,tau);c.stroke();
            for(let i=0;i<4;i++){
              const a=(i+.5)*PI/2;
              segment(c,cos(a)*k*.48,tip+sin(a)*k*.48,cos(a)*k*.87,tip+sin(a)*k*.87,
                max(1.6,r*.012),'#fffef9');
            }
            c.restore();
          }
          if(hit)for(let i=0;i<38;i++){
            const a=2.4*i,m=(.24+(i%9)/9)*k*(.35+age*5);
            const u=x+cos(a)*m,v=y+sin(a)*m+k*age*(age*3-1);
            const len=1+k*.22*(1-ease);
            if(age<.65)segment(c,u,v,u+cos(a*3)*len,v+sin(a*3)*len,len*.43,
              ['#fe5218','#fff6ce','#ffb62e','#e7411a'][i%4]);
          }
        }
        if(!hit&&elapsed>=end&&elapsed-end<.56){
          for(let i=0;i<13;i++){
            const a=elapsed-end;
            dot(c,cos(i*2.4)*r*a*.29,toY(end)-r*a*(i%5)*.071,1+r*a*.05,'rgba(255,226,156,'+(.6-a)+')');
          }
        }
      }
    }
    function render(pitch,time,broken,shot,elapsed,review,reduce){
      const targets=[];
      for(let lane=2;lane>=0;lane--){
        const l=R.lanes[lane],id=Math.round((time-l.first)/l.gap);
        for(let i=id-5;i<=id+5;i++){
          if(broken.has(l.d+'/'+i))continue;
          const t=R.runner(l,i,time);t.lane=lane;
          if(abs(t.x)>l.d*.603)continue;
          if(shot?.hit&&elapsed>=shot.dt&&shot.target.d===l.d&&shot.target.id===i)continue;
          targets.push(t);
        }
      }
      c.save();
      paintLayer(false,pitch,time,targets,shot,elapsed,review);
      c.beginPath();c.arc(0,0,r+1,0,tau);c.clip();
      paintLayer(true,pitch,time,targets,shot,elapsed,review);
      c.restore();
      // Particles in the air and soft peripheral sunlight.
      if(!reduce)for(let i=0;i<27;i++){
        const x=sin(i*53+time*.038)*w*.51,y=cos(i*43+time*.102)*h*.52;
        if(x*x+y*y<r*r*1.4)continue;
        dot(c,x,y,1+i%3*.61,'rgba(255,243,172,'+(.24+.2*sin(i+time*2))+')');
      }
    }
    return {ready,resize,render};
  }
  window.ValleyView=makeView;
})(RangeGame,ValleyOptic);
