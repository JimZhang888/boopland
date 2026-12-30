window.FetchScene = function(canvas) {
  'use strict';
  const F=FetchFlight,{W,H,clip,mix,at,floor}=F;
  const c=canvas.getContext('2d');
  const {sin,cos,PI}=Math, tau=PI*2;
  const {dog,disc,star,spark,paw,grad,path,pen,oval,local}=FetchSketch(c);
  let width,height,ground,sy=1,unit=1;
  function resize() {
    const box=canvas.parentElement.getBoundingClientRect();
    width=Math.max(1,Math.min(box.width,box.height*2.16));
    height=Math.max(1,Math.min(box.height,width*.98));
    const dpr=Math.min(devicePixelRatio||1,2.6);
    canvas.style.width=width+'px';canvas.style.height=height+'px';
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    const ratio=height*W/(width*H);
    unit=clip(Math.sqrt(ratio),.92,1.21);
    ground=floor*ratio;
    // Anchor the entire arc to the disc above the ears. Art keeps its
    // proportions as the usable airspace grows on a portrait screen.
    sy=(ground-125*unit)/268;
    c.setTransform(canvas.width/W,0,0,canvas.height/H/ratio,0,0);
    c.lineCap=c.lineJoin='round';
  }
  const fade=(x)=>clip(x,0,1);
  const smooth=x=>x*x*(3-2*x);
  function trunk(t,impact) {
    local(F.tree+34,ground,impact>0?.014*sin(impact*43)*(1-fade(impact*3)):0,1,ground/floor);
    oval(31,3,65,8,'#ac865638');
    path('M-10 -300 Q-8 -317 28 -317 Q61 -317 62 -305 L58 -68 Q60 -16 82 0 L54 -5 Q63 8 58 7 L14 0 L-14 6 L-7 -13 L-28 -4 Q-8 -30 -9 -72Z',
      grad(-11,0,65,0,'#e5ad70','#f9d69a','#d2985d'),'#916039',2);
    oval(26,-305,36,11,'#ffe4ac','#97643b',1.7);
    oval(26,-305,23,6,null,'#cc925b',1.5);
    oval(27,-305,10,2,null,'#cc925b',1.5);
    pen('M-2 -279 Q8 -138 -2 -92 M12 -108 Q3 -66 12 -60 M26 -273 L28 -211 M50 -281 Q44 -190 51 -157 M50 -107 Q42 -72 53 -29 M34 -61 Q26 -34 39 -16 M0 -16 l-5 8 M18 -204 l1 25','#bb814e',1.6);
    oval(32,-94,9,16,'#c1854e','#b17947',1.8);
    oval(34,-96,5,9,null,'#f3be78',1.3);
    path('M-19 -280 Q9 -264 62 -278 L63 -205 Q30 -191 -18 -208Z','#9cba90','#51784c',2);
    pen('M-8 -266 Q20 -256 56 -267 M-7 -216 Q20 -206 56 -217','#f2f3ca',1.6);
    pen('M23 -252 L8 -240 L23 -227 M44 -252 L29 -240 L44 -227','#fff8df',6);
    c.restore();
  }
  function breeze(l,t) {
    if(!l.wind)return;
    const dir=Math.sign(l.wind);
    local(272,ground-84*unit,0,dir*unit,unit);
    for(let i=0;i<(Math.abs(l.wind)>90?3:2);i++){
      local(10*sin(t*3+i),i*17,0,1);
      pen(i===0?'M-47 1 Q-19 -2 28 1 Q41 1 37 -10 Q34 -15 26 -11':'M-28 0 Q0 -1 53 0','#689eab',3);
      if(i)pen('M43 -8 L54 0 L42 7','#568797',3);
      c.restore();
    }
    c.restore();
  }
  function bell(x,y,danger,t) {
    local(x,y*sy,.08*sin(t*3),unit);
    if(danger) oval(0,0,34,34,'#ed684422','#ac402b',3);
    oval(0,17,6,7,'#efac53','#9e522e');
    oval(0,-21,6,6,null,'#9e522e',3.5);
    path('M-21 9 Q-16 5 -16 -3 C-16 -26 16 -26 16 -4 Q16 5 21 9 Q25 18 0 17 Q-25 18 -21 9Z',grad(-20,0,21,0,'#ec8055','#e45f44','#ad392a'),'#873624',2);
    pen('M-18 10 Q0 14 18 10','#ffb779',2);
    pen('M-5 -9 L5 2 M-5 2 L5 -9','#fff8eb',3.4);
    c.restore();
  }
  function burst(x,y,age,color,amount=9,size=1){
    if(age<0||age>.56)return;
    const u=age/.56;
    local(x,y,0,size);c.globalAlpha*=1-u;
    for(let i=0;i<amount;i++){
      const a=tau*i/amount,r=16+Math.sqrt(u)*(26+((i*17)%32));
      spark(r*cos(a),r*sin(a)+u*u*24,.9+(i%3)*.45,i%2?color:'#ebb03d');
    }
    c.restore();
  }
  function paint(g,clock,reduce) {
    const {a,l,jump,result,stage,leg,drag}=g;
    const t=Math.min(g.t,a.crash??Infinity);
    const aim=stage==='aim',won=F.catches(result),time=reduce?0:clock;
    const home=Math.max(80,76*unit);
    const elapsed=clip(t,0,a.time);
    const frac=elapsed/a.time;
    const caught=won&&t>=a.time;
    const blocked=a.crash&&t>=a.crash;
    const passed=t>a.time,landed=t>=a.drop;
    const ending=fade((t-a.time)/.35);
    const last=at(a,a.stop);
    const reflected=l.bank&&t>=a.bounce;
    const sign=leg?-1:1;
    c.clearRect(0,0,W,H*ground/floor);local(leg?W:0,0,0,sign,1);
    // A short running lane, with no scenic backdrop.
    local(0,ground);
    path('M8 1 Q143 -4 322 0 L601 -1 Q710 -3 829 1 L811 17 Q709 26 573 17 Q390 12 249 19 Q48 26 8 1Z','#dde4ba99',null);
    pen('M6 0 Q143 -3 322 0 L602 -1 Q710 -3 832 0','#8a9864',2.8);
    pen('M31 7 L164 6 M490 7 Q600 11 664 5 M700 6 l77 -2 M216 10 l41 -1','#a6b17a',1.35);
    for(let j=0;j<5;j++)paw(200+110*j,22+4*(j%2),.63,'#a49f7066',PI/2);
    c.restore();
    if(l.bank)trunk(time,t-a.bounce);
    if(aim||frac<.13)breeze(l,time);
    const mark=a.short?'#ad7424':'#a35b39';
    local(last.x,ground);
    oval(0,1,40,9,a.short?'#ffc8465c':'#e688555c',mark,2.4);
    pen('M-21 2 L21 2',mark,4);
    if(aim||frac<.72){
      c.setLineDash([3,10]);
      c.strokeStyle='#ae8a6185';c.lineWidth=2.3;c.beginPath();c.moveTo(0,-11);c.lineTo(0,215*sy-ground+16);c.stroke();c.setLineDash([]);
      paw(0,-25,1.02,mark);
    }
    c.restore();
    function track(from,to,col,size,dash=[]){
      c.beginPath();c.setLineDash(dash);c.lineWidth=size;c.strokeStyle=col;
      for(let i=0;i<=96;i++){
        const u=mix(from,to,i/96);
        if(i&&a.bounce&&u>=a.bounce/a.time&&mix(from,to,(i-1)/96)<a.bounce/a.time) {
          c.lineTo(F.tree,at(a,a.stop*a.bounce/a.time).y*sy);
        }
        const p=at(a,a.stop*u);
        if(i)c.lineTo(p.x,p.y*sy);else c.moveTo(p.x,p.y*sy);
      }
      c.stroke();c.setLineDash([]);
    }
    const aligned=!a.missed&&!a.crash;
    const blue='#3e7797';

    if(aim&&a.spin){
      const neutral=F.curve(l,a.x,a.y);
      c.beginPath();
      for(let i=0;i<=50;i++){
        const p=at(neutral,.5+(neutral.stop-.5)*i/50);
        c.lineTo(p.x,p.y*sy);
      }
      c.setLineDash([4,9]); c.lineWidth=3; c.strokeStyle='#b38b627f'; c.stroke(); c.setLineDash([]);
    }
    const limit=a.crash?a.crash/a.time:1;
    if(a.crash)track(limit,1,'#c5907652',2,[5,14]);
    track(0,limit,aim?(aligned?'#478260':blue):'#c7aa7fc4',aim?3.6:2.8,[10,12]);
    if(!aim&&!reduce&&!passed){
      track(Math.max(0,frac-.14),frac,'#efa95371',9);
      track(Math.max(0,frac-.25),frac,'#ee9857c9',2.8);
    }
    if(l.bank&&(!a.crash||a.crash>a.bounce)) {
      const p=at(a,a.bounce/a.time*a.stop);
      oval(p.x,p.y*sy,7,7,'#fff9df','#6d8662',3);
      if(!reduce)burst(p.x,p.y*sy,t-a.bounce,'#859f56',7);
    }
    if(aim&&!a.crash){
      local(last.x,215*sy,.23*(l.bank?-1:1),unit);
      c.setLineDash([5,5]);oval(0,0,33,9,'#eed4ad60',mark,2.6);c.setLineDash([]);c.restore();
    }
    l.stars.forEach(([x,y],i)=>{
      const h=a.hits[i],taken=h.ok&&h.time<=t&&(!a.crash||h.time<a.crash);
      const r=!aim&&(!h.ok&&stage==='done');
      if(taken) {
        if(!reduce)burst(x,y*sy,t-h.time,'#69a16a');
        local(x,y*sy);oval(0,0,13,13,'#dfedc9','#6a9157',2.2);
        pen('M-6 0 l5 5 9 -11','#497145',3.2);c.restore();
      }else{
        local(x,y*sy,0,unit);
        if(aim&&h.ok ||r){
          oval(0,0,27,27,r?'#fbe3d7':'#e5efcc',r?'#c45339':'#5c934f',3);
          if(!r){oval(19,18,9,9,'#5f904f','#fffde6',1.3);pen('M15 18 l3 3 5 -6','#fff',2.3)}
        }
        star(0,0,1.02,.11*sin(time*2+i));
        if(!r&&!h.ok){spark(20,-18,.77);spark(-22,14,.57)}
        c.restore();
      }
    });
    if(l.bell)bell(...l.bell,a.crash&&(aim||blocked),time);
    if(aim) {
      local(a.x,a.y*sy,0,unit);
      const overlap=l.stars.some(([x,y])=>Math.hypot(a.x-x,(a.y-y)*sy)<36);
      const hollow=overlap||drag;
      if(!reduce&&!drag)oval(0,0,27+sin(time*4)*4,27+sin(time*4)*4,null,'#6b9aba72',2.4);
      oval(0,0,hollow?24:19,hollow?24:19,hollow?'#568bb615':blue,'#fffdf0',4);
      if(hollow)oval(0,0,24,24,null,blue,2.75);
      for(let j=0;j<4;j++){
        c.rotate(PI/2);
        if(hollow)path('M-6 -31 L0 -40 L6 -31Z',blue,'#fffef1',1);
        else pen('M0 0 L0 -12 M-5 -8 L0 -13 L5 -8','#fffcec',2.5);
      }
      c.restore();
    }
    // Align the mouth with the intercept point on every aspect ratio.
    const leapAge=jump==null?-1:(t-jump)/l.jump;
    let leap=leapAge<=0||leapAge>=1?0:4*leapAge*(1-leapAge);
    const grip=won?smooth(fade((t-a.time+.12)/.12)):0;
    if(won&&t<a.time)leap=mix(leap,1,grip);
    if(caught)leap=1-smooth(fade((t-a.time)/.41));
    if(!won)leap*=1-smooth(fade((g.t-(a.crash??a.drop))/.28));
    const dir=l.bank && frac>=.59?-1:1;
    const targetX=a.end-(l.bank?-1:1)*93*unit;
    let dogX=l.bank ? frac<.59?mix(home,632,frac/.59):mix(632,targetX,(frac-.59)/.41) :mix(home,targetX,frac);
    // Stay one muzzle behind the descending disc through the last stride.
    if(!passed&&leap>0&&won){
      const follow=at(a,a.stop*frac).x-dir*93*unit;
      const reach=smooth(fade(1-(a.time-t)/.32));
      dogX=mix(dogX,F.clip(follow,home,Math.max(643,targetX)),reach);
    }
    const exchange=caught&&!a.missed&&!leg&&FetchCourses[g.index].length===2;
    let run=aim||blocked?0:(1-leap)*(1-ending);
    if(exchange&&t>=a.time+.35){
      const progress=reduce?1:smooth(fade((t-a.time-.35)/.52));
      const other=mix(dir>0?935:-95,420+dir*94*unit,progress);
      dogX=mix(dogX,420-dir*94*unit,progress);
      run=sin(progress*PI);
      oval(other,ground+1,63*unit,8*unit,'#91643738');
      local(other,ground,0,-dir*unit,unit);
      dog(time,{second:true,run,held:progress>.93,phase:t*26});
      c.restore();
    }
    const phase=exchange?t*26:elapsed*(l.bank?27:24);
    const dogY=ground-leap*(ground-215*sy-78*unit);
    if(!aim&&!reduce){
      for(let i=0;i<4;i++){
        const u=(time*2.7+i*.25)%1;
        c.save();c.globalAlpha=run*(1-u);
        oval(dogX-dir*(52+u*68),ground-6-u*19,3+u*9,3+u*3,'#d5ac78');c.restore();
      }
    }
    oval(dogX,ground+1,(63-leap*24)*unit,(9-3*leap)*unit,'#91643738');
    local(dogX,dogY,0,dir*unit,unit);
    dog(time,{run,leap,held:caught,second:!!leg,phase,face:aim?-.1:leap>0?-.1:.05,sad:stage==='done'&&!caught});
    c.restore();
    let dx,dy,r;
    if(aim){
      dx=F.start;dy=268*sy+sin(time*3)*1.6;r=-.14;
    }else if(caught){
      dx=dogX+dir*93*unit;dy=dogY-(68+10*leap)*unit;r=dir*(.14-.14*leap);
      if(!reduce)burst(a.end,215*sy,t-a.time,'#69a86a',16,1.55);
    }else{
      const u=Math.min(a.land,a.stop*t/a.time),p=at(a,u);
      dx=p.x;dy=p.y<=268?p.y*sy:mix(268*sy,ground-10*unit,(p.y-268)/112);
      const trail=fade((t-a.time)/(a.drop-a.time));
      if(passed)dx=mix(last.x,p.x,1-trail*.78);
      if(!l.bank)dx=Math.min(dx,W-41*unit);
      if(landed){
        const age=t-a.drop;
        dy=ground-10*unit-16*Math.max(0,sin(age*19))*(1-fade(age/.34));
      }
      r=(reflected?-1:1)*(.17*(2*u-1)+.06*sin(t*12));

      if(blocked&&!reduce)burst(dx,dy,g.t-a.crash,'#d45430');
    }
    if(!aim&&!caught)oval(dx,ground,27,4,'#79563832');
    disc(dx,dy,r,aim?time*1.7:Math.min(t,a.drop)*(a.spin===-1?-32:a.spin?32:22),unit*.95);
    if(!aim&&stage!=='done'&&jump==null&&Math.abs(t-a.beat)<=l.window) {
      local(dogX,ground-150*unit,0,unit);
      pen('M-16 0 L0 -15 L16 0 M-16 -18 L0 -33 L16 -18','#497e56',5.2);
      c.restore();
    }
    if(stage==='done'&&result==='gold'&&(!leg||g.first)) {
      local(exchange?420:dogX,ground-164*unit,0,unit);
      path('M-16 7 L-23 38 L-9 32 L-3 41 L2 9 M15 7 L23 38 L9 32 L3 41 L-2 9','#d5683d','#a84e31',1.5);
      oval(0,0,26,26,grad(-5,-25,7,22,'#fff2a7','#ffd558','#f7ae3c'),'#ae6b25',2);
      oval(0,0,21,21,null,'#fffae6',2);
      paw(0,2,1.54,'#ae611f');
      spark(-31,-10,1.7);spark(30,-18,1.1);
      c.restore();
    }
    c.restore();
  }
  resize();
  return {resize,paint,get scaleY(){return sy*width/W}};
};
