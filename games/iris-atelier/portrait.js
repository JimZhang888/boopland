
function sculptTresses(S,head,silk){
  const {TAU,grid,ell,loft,lock,loop,tube,star,group,pale,gold,teal,night,blue,ice,pearl}=S;
  const {sin,cos,PI,abs}=Math;
  // Overlapping tapered locks originate at the crown. Stagger their lengths
  // and their turn at the ends to keep negative space in the silhouette.
  for(let j=-5;j<=5;j++){
    const a=PI-j*.287, k=j/5, s=Math.sign(k)||1, u=abs(k);
    const X=sin(a), Z=cos(a), fold=sin(j*8.11),z=-15+7*u;
    const y=77+u*15+fold*6;
    lock(head,[
      [-1.1,171.48,-1.23,.62,.34,a],
      [X*4.87-.32,169.93,Z*5.24-1.1,2.01,.91,a],
      [X*8.57,164.24,Z*9.64-1.14,2.76,1.37,a],
      [X*9.62,157.44,Z*10.03-1.61,2.81,1.44,a],
      [X*9.59,148,Z*8.15-3.48,3.02,1.41,a],
      [k*14.74,136,z-1.22,3.13,1.69,a*.69+.97],
      [k*19.74+1.97,121,z-3.54+fold*1.79,3.68,1.53,PI-k*.47],
      [k*25+5.17,106,z-6+fold*3.29,4.78,1.63,PI-k*.34],
      [k*23+5.92+fold*2,Math.min(98,y+10),z-11+fold*1.27,3.26,1.12,PI+fold*.51],
      [k*21+2.4+fold*4,y,z-9.47+fold*2.34,.01,.01,PI+.61*k]
    ],silk(-.034*(j%3)-.078,j===-4||j===3),'HAIR',.055,16,5);
  }
  for(const s of [-1,1]){
    const sweep=(data,bias,accent=false)=>{
      lock(head,data.map(([x,y,z,w,b,a])=>[x*s,y,z,w,b,s*a]),silk(bias,accent),'HAIR',.052,16,6);
    };
    sweep([[2,170.7,-2.54,1,.56,1.4],[8.07,165.8,-3.8,3.68,1.23,1.54],
           [10.33,157,-2.5,3.44,1.43,1.56],[11.12,146,-3.92,2.86,1.24,1.65],
           [15.94,137,-8.05,3.52,1.37,1.95],[23.1,127,-9.3,3.92,1.29,2.56],
           [29.21+s*2,115,-11,3.38,1.12,2.89],[32+s*3.66,103,-11.29,2.68,1.1,3.19],
           [31+4*s,94,-8.47,1.66,.83,3.55],[27+4*s,89,-3.3,.01,.01,4.09]],-.06);
    sweep([[9.31,161,-2.13,1.1,.42,1.5],[10.52,153,-1.51,2.16,1.18,1.65],[12.61,145,-4,2.08,.99,1.74],
           [19.23,135,-7.66,2.23,.86,2.34],[28.01,126+s*4,-7.62,1.82,.81,2.62],
           [33.67,114+s*6,-5.28,1.26,.65,3.41],[33.21,105+s*5,-2.1,.66,.46,4.07],[28.61,100+s*4,-2.78,.02,.01,4.8]],.012,true);
    sweep([[10.21,152,-3.28,.13,.15,1.54],[15.83,139,-8,.54,.38,1.8],[28,128,-10.69,.64,.36,2.53],
           [35.54+s*4,111,-8.89,.54,.24,2.95],[36+s*3,98,-12.76,.29,.15,3.51],[31+s*5,92,-16,.013,.02,3.5]],.032);
    // Wispy locks in front of the shoulders.
    sweep([[8.74,158,4.35,.78,.53,.91],[9.2,151.26,4.88,1.34,.81,1.13],[8.83,144.57,7.67,1.56,.78,.68],
           [10.87,138.8,8.99,1.68,.69,.41],[13.07,134,9.96,1.36,.57,.3],
           [12.35,129.3,11.41,.87,.51,.06],[9.43,126.17+s*1.9,12.95,.02,.01,.07]],.05);
    const ear=[9.2*s,152.5,1.53];
    ell(head,ear,[.68,.68,.64],pale,'METAL');
    tube(head,[ear,[9.77*s,149.49,1.94],[10.04*s,146.9,2.3]],.098,gold,'METAL');
    loop(head,a=>[s*(9.94+1.58*sin(a)),147.61+2.34*cos(a),2+.4*cos(a)],.084,pale);
    star(head,[s*10.01,147.46,2.52],1.32,2.23,gold,0,s*.38);
    ell(head,[s*10.09,147.46,2.83],[.51,.71,.44],teal,'JEWEL');
    ell(head,[s*10,144.58,1.96],[.31,.75,.31],ice,'JEWEL');
  }

  // Asymmetric moon comb, four pointed compass, and enamel feathers.
  const pin=group(head,8.28,161.07,7.21);
  pin.rotation.y=.76;pin.rotation.z=-.15;
  for(let i=0;i<3;i++){
    const x=1.98+.67*i, y=5.18-i*1.48, z=-.55-i*.48;
    lock(pin,[[.38,-.5,0,.12,.07,0],[x*.63,y*.44,z*.57,1.1,.39,-.05],[x*1.17,y*.84,z,1,.28,-.23],[x*1.56,y*1.1,z-.31,.01,.01,-.31]],
      i===1?blue:night,'CLOTH',.033);
    tube(pin,[[.6,-.3,.41],[x*.63,y*.44,z*.57+.39],[x*1.17,y*.84,z+.29],[x*1.56,y*1.1,z-.31]],.079,pale,'METAL');
  }
  const moon=[];
  for(let i=0;i<=18;i++){
    const t=i/18, a=.06+4.08*t;
    moon.push([2.39*cos(a),2.39*sin(a),.9,.043+.58*sin(t*PI),.13+.21*sin(t*PI),0]);
  }
  grid(pin,12,72,(u,v)=>{
    const a=.06+4.08*v,r=2.33+(.02+.51*sin(v*PI))*cos(TAU*u);
    return [r*cos(a),r*sin(a),1.01+sin(TAU*u)*(.07+.19*sin(v*PI))];
  },gold,'METAL',.028,false);
  star(pin,[.31,-.18,1.31],2.09,3.21,pale,.03);
  star(pin,[.31,-.18,1.35],1.76,2.19,gold,.82);
  ell(pin,[.31,-.14,1.81],[.78,.99,.51],0x2672ba,'JEWEL',.04);
  ell(pin,[.24,.03,2.17],[.48,.72,.24],teal,'JEWEL',.02);
  for(let i=0;i<2;i++){
    const x=1.37+i*.81;
    tube(pin,[[x,.01,.96],[x+.84,-1.31,.94],[x+1.12,-3.8-i*1.44,.3]],.06,gold,'METAL');
    star(pin,[x+1.14,-3.81-i*1.44,.31],.64,.98,pale);
  }
  const clip=group(head,-7.65,161,7.36);
  clip.rotation.y=-.7;
  for(let i=0;i<2;i++)tube(clip,[[-1.72,.59-i*1.05,.2],[-.17,-.27-i*.16,1.18],[1.38,-1.63+i*1.78,.79]],.144,pale,'METAL');
  star(clip,[-.52,-.18,1.36],.71,1.24,gold);
}

/* UV painting for the curved face. The animated eyelids clip the iris and
   reflections together. All coordinates below are in the sculpt's units. */
function paintPortrait(map,mood,blink) {
  const ctx=map.image.getContext('2d'), pi=Math.PI;
  const smile=mood===1, wink=mood===2;
  ctx.setTransform(64,0,0,64,640,0);
  ctx.fillStyle='#ffe5d8';ctx.fillRect(-10,0,20,22);
  function fill(path,c){ctx.fillStyle=c;ctx.fill(new Path2D(path));}
  function stroke(path,c,w){
    ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke(new Path2D(path));
  }
  function grad(y1,y2,colors){
    const g=ctx.createLinearGradient(0,y1,0,y2);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    return g;
  }
  function oval(x,y,w,h,c,a=0){
    ctx.beginPath();ctx.ellipse(x,y,w,h,a,0,pi*2);ctx.fillStyle=c;ctx.fill();
  }
  function mist(x,y,w,h,c){
    ctx.save();ctx.translate(x,y);ctx.scale(w,h);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');
    oval(0,0,1,1,g);ctx.restore();
  }
  ctx.fillStyle=grad(5,10,['#e29494a8','#e6919936','#ffbdb400']);
  ctx.fillRect(-10,0,20,11);
  mist(0,13,5,6,'#fff9eac9');
  mist(0,14.93,1.03,.68,'#ff88756d');
  mist(0,16.94,1.65,.51,'#f7857d74');
  fill('M-.21 15.02 Q-.13 15.14 .19 15.07 Q.06 15.29 -.21 15.02','#c07768');
  oval(-.1,14.63,.115,.077,'#fffdec');
  for(const s of [-1,1]){
    ctx.save();ctx.scale(s,1);
    mist(4.63,13.42,3.5,1.65,smile?'#f8717dae':'#f4788a8e');
    mist(4.66,13.08,1.97,.62,'#fa828d41');
    mist(4,10.12,3.8,1.6,'#df6d8383');
    for(let i=0;i<5;i++)stroke('M'+(3.71+i*.37)+' 13.07 l-.21 .36','#e976848e',.048);
    oval(4.82,13.02,.14,.052,'#fff5ed');
    oval(5.21,13.09,.05,.046,'#fff8ec');
    const shut=smile || wink && s===1;
    ctx.save();ctx.translate(0,shut?-.2:0);
    fill('M1.48 8.03 Q4.2 7.22 6.31 8.29 Q4.47 7.74 1.86 8.36 Q1.54 8.3 1.48 8.03','#685073');
    ctx.restore();
    const open=shut ? 0 : .916*(1-blink);
    if(open<.08){
      fill('M1.19 11.9 Q3.6 9.55 5.84 10.91 L6.37 10.64 L6.03 11.15 L6.68 11.14 L5.84 11.68 Q3.53 10.42 1.19 11.9','#42293f');
      stroke('M2.12 10.66 Q3.52 9.77 5.24 10.23','#bf6c745f',.079);
      ctx.restore(); continue;
    }
    ctx.translate(0,12.01*(1-open));ctx.scale(1,open);
    const lid='M1.25 11.4 C1.44 10.25 2.48 9.42 3.98 9.32 Q5.7 9.23 6.13 10.16 Q5.73 12.78 3.28 12.39 Q1.82 12.31 1.25 11.4Z';
    fill(lid,grad(9.37,12.27,['#ac89a1','#fff5f4','#fffef7','#fffaf2']));
    ctx.save();
    ctx.clip(new Path2D(lid));
    const x=3.44,y=10.76;
    oval(x,y,1.66,1.94,'#291f45');
    oval(x,y,1.52,1.82,grad(9.08,12.4,['#201735','#353068','#364dc0','#13cbde','#bfffed']));
    oval(x,y-.09,1.22,1.29,grad(9.21,12,['#19183c','#374690','#275aac']));
    for(let i=0;i<36;i++){
      const a=i*pi/18;
      const l=.96+Math.sin(17*i)*.13;
      stroke(`M${x+Math.cos(a)*1.37} ${y+Math.sin(a)*1.61} L${x+Math.cos(a)*l} ${y+Math.sin(a)*1.14*l}`,
        i<18?'#dcfff686':'#aaa0f162',.044);
    }
    oval(x,y-.08,.71,1.12,'#231f4b');
    oval(x,y-.16,.61,.95,grad(9.8,11.72,['#10152e','#1b2054','#5356bb']));
    ctx.fillStyle=grad(9.34,10.78,['#241628ac','#26163800']);ctx.fillRect(1,9,6,2);
    stroke('M2.31 11.59 Q2.53 12.12 3.27 12.08','#67ffff',.116);
    oval(x+s*.91,11.56,.21,.29,'#b5ffffba',s*.54);
    oval(x-s*.73,10.03,.375,.31,'white',s*.26);
    oval(x-s*.27,10.37,.092,.092,'white');
    oval(x+s*1.03,10.56,.23,.099,'#c4bcffda');
    ctx.translate(x+s*.46,11.57);ctx.scale(.6,1);
    fill('M0 -.36 Q.025 -.03 .35 0 Q.035 .02 0 .36 Q-.025 .035 -.35 0 Q-.035 -.025 0 -.36','white');
    ctx.restore();
    stroke('M1.56 10 Q2.74 8.65 4.76 8.88','#a763659f',.069);
    fill('M1.17 11.54 C1.34 10.18 2.27 9.19 3.96 9.08 Q5.16 8.96 5.93 9.51 Q6.42 9.64 6.84 8.98 Q6.69 9.65 6.21 9.87 L6.95 9.68 Q6.31 10.15 6.05 10.76 L5.76 11.32 Q6.14 9.59 4.06 9.55 Q1.84 9.57 1.17 11.54',grad(9.12,11.45,['#291f37','#351e34','#723e51']));
    fill('M5.13 9.31 Q5.72 9.2 5.83 8.71 Q5.99 9.16 5.66 9.59 M5.54 9.54 Q6.2 9.31 6.3 8.78 Q6.32 9.53 5.86 9.75','#301d35');
    stroke('M5.89 9.77 L6.03 9.97','#a86568',.095);
    fill('M3.38 12.41 Q5.35 12.57 5.92 11.09 Q5.59 12.57 3.38 12.41','#6e3949');
    stroke('M5.06 12.11 l.28 .16 M5.41 11.88 l.25 .1','#603046',.079);
    ctx.restore();
  }
  oval(-5.32,12.76,.085,.091,'#794753');
  if(smile || wink){
    fill('M-1.52 16.37 Q-.08 16.94 1.49 16.33 Q.36 18.66 -.61 17.52 Q-1.16 17.13 -1.52 16.37','#a24d5c');
    fill('M-.91 17.14 Q.05 16.86 .96 17.04 Q0 18.65 -.91 17.14','#ff9393');
    fill('M-1.31 16.47 Q0 16.91 1.32 16.44 Q.34 17.04 -1.31 16.47','#fff9ed');
  }else{
    fill('M-1.48 16.55 Q-1.43 16.4 -1.19 16.56 Q-.42 16.97 .04 16.78 Q.66 16.93 1.45 16.41 Q1.32 16.86 .06 16.9 Q-.75 17.03 -1.48 16.55','#913f50');
    oval(-.14,17.21,.34,.064,'#fff9eb');
  }
  map.needsUpdate=true;
}
