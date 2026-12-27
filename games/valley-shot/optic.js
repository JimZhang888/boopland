// Vector-drawn fixed optics. Paint once per resize, separately from the 3D scene.
(function(R){
  'use strict';
  const {PI,sin,cos}=Math,tau=2*PI;
  function layout(canvas,w,h){
    const scale=Math.min(2.5,Math.max(1.25,devicePixelRatio||1),Math.sqrt(4e6/(w*h)));
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    const c=canvas.getContext('2d');
    c.setTransform(canvas.width/w,0,0,canvas.height/h,canvas.width/2,canvas.height/2);
    return c;
  }
  function paint(canvas,{w,h,r,f,zoom}){
    const c=layout(canvas,w,h),unit=r/300;
    c.scale(unit,unit);
    function gradient(a,stops){
      for(let i=0;i<stops.length;i++)a.addColorStop(i/(stops.length-1),stops[i]);
      return a;
    }
    const line=(x,y,u,v,...stops)=>gradient(c.createLinearGradient(x,y,u,v),stops);
    const radial=(a,b,...stops)=>gradient(c.createRadialGradient(0,0,a,0,0,b),stops);
    function circle(rad,color,stroke=0){
      c.beginPath();c.arc(0,0,rad,0,tau);
      if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke()}
      else {c.fillStyle=color;c.fill()}
    }
    function rect(x,y,w,h,col,corner=0){
      c.fillStyle=col;
      c.beginPath();c.roundRect(x,y,w,h,corner);c.fill();
    }
    function poly(col,...pts){
      c.beginPath();c.moveTo(pts[0],pts[1]);
      for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
      c.closePath();c.fillStyle=col;c.fill();
    }
    function cylinder(x,y,width,height,...colors){
      rect(x,y,width,height,line(x,y,x+width,y,...colors),3);
    }
    let seed=77;
    const random=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296);
    const steel=['#11161a','#353f47','#68757b','#454e54','#242c32','#171c20','#080c0e','#333a40'];
    const dark=['#090c10','#22292c','#353c3f','#1a2024','#101417','#070a0d','#171c1f'];
    // Receiver, two-stage mount and the angled bolt handle.
    cylinder(-112,292,224,h/unit,...steel);
    cylinder(-141,371,282,h/unit,...dark);
    cylinder(-118,391,236,h/unit,'#151b1e','#2c3438','#161a1c','#0d1013','#343a40');
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      poly(line(70,361,154,410,'#101318','#52595a','#161d21','#070808'),64,303,111,306,159,420,134,800,84,800);
      for(let j=0;j<32;j++)rect(88,356+j*15,40,8,'#0c1013',2);
      c.restore();
    }
    c.save();c.translate(88,345);c.rotate(-.95);
    rect(-21,-9,42,227,line(-22,0,22,0,...steel),6);
    rect(-26,160,52,23,line(-28,0,25,0,...steel),5);
    c.translate(0,220);circle(48,gradient(c.createRadialGradient(-23,-20,0,0,0,47),['#828e91','#31383b','#10171a','#090e11','#353c40']));
    c.restore();
    // Machined elevation and side turrets, with engraved scales.
    function dial(angle,size){
      c.save();c.rotate(angle);c.translate(0,-324);c.scale(size,size);
      cylinder(-68,-37,136,62,...steel);
      cylinder(-61,-55,122,26,...dark);
      rect(-60,-41,120,2,line(-60,0,60,0,'#554122','#ffd787','#996c2d','#482d1b'));
      for(let j=-9;j<=9;j++){
        const x=59*sin(j*.157);
        rect(x,-38,j%4===0?1.7:.9,j%4===0?11:5,'rgba(246,245,211,.8)');
      }
      cylinder(-64,-66,128,23,...steel);
      for(let i=-19;i<20;i++){
        const x=63*sin(i*.078);
        rect(x,-65,2.9*cos(i*.078),20,'rgba(0,0,0,.59)',1);
        rect(x+2,-65,.88,20,'rgba(229,240,226,.21)');
      }
      cylinder(-62,-69,124,5,...steel);
      rect(-2,-23,4,12,'#ffb04c',1);
      c.restore();
    }
    dial(0,.89); dial(PI/2,.91);dial(-PI/2,.74);
    // Screw slots, rim knurling and blue-black anodised aluminium.
    const sweep=c.createConicGradient(-PI/2,0,0);
    gradient(sweep,['#5e6972','#222c33','#11161b','#3c4347','#111619','#080b0e',
      '#394148','#24292e','#141b1f','#797f7c','#5e6972']);
    circle(343,'#080d11');circle(341,sweep);
    for(let j=0;j<216;j++){
      c.rotate(tau/216);
      rect(-3,-341,6,12,'rgba(3,8,13,.63)',1);
      rect(3,-340,.86,8,'rgba(239,254,255,.32)');
    }
    circle(333,'#080d0e');circle(331,sweep);
    circle(329,radial(305,329,'#060909','#161b20','#262e33','#161b1f'));
    circle(326,'#556065',.75);
    circle(308,'#0b1014');circle(308,sweep,2);
    for(let j=0;j<6;j++){
      c.save();c.rotate(PI/6+tau*j/6);c.translate(0,-318);
      circle(5.1,'#687076');circle(4.55,'#090d11');circle(3.4,'#434c4f');
      c.rotate(.8*j);rect(-3.45,-.92,6.9,1.84,'#040909',.4);c.restore();
    }
    for(let i=0;i<1000;i++){
      c.save();c.rotate(random()*tau);rect(-1,-311-random()*18,random()*4,.7,'rgba(210,231,225,.08)');c.restore();
    }
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#c7c9bd';
    c.font='bold 10px Consolas,monospace';
    for(const [label,angle] of [['4 × 40',0],['V A L L E Y   •   0 1',PI]]){
      for(let i=0;i<label.length;i++){
        const a=(i-(label.length-1)/2)*.024;
        c.save();c.rotate(angle?a*-1:a);c.fillText(label[i],0,angle?318:-318);c.restore();
      }
    }
    for(let j=0;j<4;j++){
      c.save();c.rotate(j*PI/2);
      for(let k=-6;k<=6;k++){
        if(j%2===0)continue;
        c.rotate(.023*(k===-6?-6:1));
        rect(-.7,-323,1.4,k===0?9:k%3?3:6,k===0?'#eaa74c':'#a2a7a6');
      }
      c.restore();
    }
    circle(304,'#080e12');circle(302,'#466672',1.5);
    c.globalCompositeOperation='destination-out';circle(300,'black');
    c.globalCompositeOperation='source-over';
    c.save();c.beginPath();c.arc(0,0,300,0,tau);c.clip();
    circle(300,radial(145,301,'#15354800','#183c4504','#053a4416','#0c2a3942','#031420be'));
    circle(298,'#76d5f67a',1.35);
    const shine=c.createLinearGradient(-180,-285,-50,-86);
    shine.addColorStop(0,'#efffff57');shine.addColorStop(1,'#cefeff00');
    c.beginPath();c.ellipse(-125,-181,235,94,-.56,0,tau);c.fillStyle=shine;c.fill();
    // Reticle, range-compensated hold points, and angular subdivisions.
    const ink='#101b19',thin=Math.max(1.18,.87/unit);
    for(let dir=0;dir<4;dir++){
      c.save();c.rotate(dir*PI/2);
      rect(-thin*.5,-302,thin,dir===2?290:292,ink);
      poly(ink,-4,-302,4,-302,3.3,-202,0,-180,-3.3,-202);
      if(dir!==2){
        for(let i=1;i<=8;i++){
          const span=i%2?3.6:7.5;
          rect(-span,-i*22,span*2,thin*1.25,ink);
        }
      }
      c.restore();
    }
    const size=Math.max(12,9.5/unit);
    c.font='700 '+size+'px "Consolas",monospace';c.textAlign='left';
    for(const [i,l] of R.lanes.entries()){
      const drop=R.gravity*(l.d/R.speed)**2/2/l.d*f*zoom/unit;
      const a=8+i*4;
      rect(-a,drop-thin*.7,a*2,thin*1.4,ink);
      c.fillStyle='#fffff999';c.fillText(l.d,24,drop+1.25);
      c.fillStyle=ink;c.fillText(l.d,24,drop);
    }
    for(let i=1;i<=3;i++)rect(-5,89+i*22,10,thin,ink);
    circle(5.1,'#420d0c81');circle(4,'#fffcdf');circle(3.1,'#ed381c');
    c.restore();
  }
  function project(t,pitch,F){
    const dy=t.y-R.eye;
    const scale=F/(t.d*cos(pitch)+dy*sin(pitch));
    return {x:t.x*scale,y:(pitch-Math.atan2(dy,t.d))*F,scale};
  }
  window.ValleyOptic={layout,paint,project};
})(RangeGame);
