const Court = (canvas,heads) => {
  'use strict';
  const c=canvas.getContext('2d'), {clamp}=Rally;
  const ink='#674735', cream='#fff8df', teal='#317a73', rust='#bb5034';
  const kits=[teal,'#577fb6','#d76d5c','#69578e','#cf912e','#73944d'];
  const coats=['#efa244','#bd8150','#fff6df','#df773a','#544644','#e7ac63'];
  const sin=Math.sin, cos=Math.cos, pi=Math.PI;
  let w,h,ground,ys,scale,near,far,preview,key;
  function path(d,fill,edge=ink,l=2.8){
    const p=typeof d==='string'?new Path2D(d):d;
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(edge){c.strokeStyle=edge;c.lineWidth=l;c.stroke(p)}
  }
  const line=(x,y,a,b,col=ink,l=2)=>path('M'+x+' '+y+'L'+a+' '+b,null,col,l);
  function oval(x,y,a,b,f,e=null,l=2.6){
    let p=new Path2D();p.ellipse(x,y,a,b,0,0,pi*2);path(p,f,e,l);
  }
  function at(x,y,r=0,z=1,v=z){c.save();c.translate(x,y);c.rotate(r);c.scale(z,v)}
  function fade(t){c.globalAlpha*=clamp(t,0,1)}
  function wash(x,y,a,b,colors){
    const g=c.createLinearGradient(x,y,a,b);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
  }
  function drawCourt(){
    const d=Math.min(134,h*.143),y=ground;
    near=y+d;far=y-d*.78;
    const plane='M-727 '+near+' Q-23 '+(near+3)+' 727 '+near+' L660 '+far+' Q0 '+(far-2)+' -660 '+far+'Z';
    at(0,9);path(plane,'#825c3422',null);c.restore();
    path(plane,wash(-220,far,0,near,['#abc5ac','#bed5b1','#a1c8af']),'#79937e',3);
    c.save();c.clip(new Path2D(plane));
    for(let i=-10;i<=10;i++)line(i*82,near,i*73,far,'#fff5c51e',51);
    for(let j=0;j<120;j++){
      let x=sin(j*723.21)*694, yy=ground+sin(j*j)*d;
      line(x,yy,x+12+(j%6)*5,yy-.8,j%2?'#4669461a':'#fffcdb4a',1.6);
    }
    c.restore();
    for(const side of [1,-1]){
      at(0,0,0,side,1);
      path('M0 '+(far+11)+' L639 '+(far+11)+' L699 '+(near-11)+' L0 '+(near-11),null,cream,6);
      line(186,far+12,209,near-11,cream,5);
      line(198,y,666,y,cream,4);
      path('M670 '+(near+4)+' l-7 11 15 0 Z','#996141',null);
      c.restore();
    }
    // Net viewed just off the centreline, with binding and a weighted foot.
    let top=y-1.52*ys,span=40+d*.17;
    at(0,top);
    const net='M-'+span+' -17 L'+span+' 15 v83 L-'+span+' 49 Z';
    path(net,'#637e7870','#756953',2.8);
    c.save();c.clip(new Path2D(net));
    for(let j=-60;j<63;j+=8)line(j,-30,j,109,'#605646b8',1.8);
    for(let j=-14;j<77;j+=8)line(-span,j,span,j+32,'#605646b8',1.8);
    c.restore();
    for(let j of [-1,1]){
      const x=j*span,end=y-top+j*d*.59;
      oval(x,end,30,7,'#4a49392b');
      line(x,j*16-8,x,end-5,ink,14);
      line(x,j*16-7,x,end-5,'#c89258',10);
      line(x-2,j*16-4,x-2,end-5,'#f4d795',3);
      oval(x,j*16-9,7,5,'#f3bc75',ink);
      at(x,end-4);path('M-20 2L-16 -9Q0 -14 15 -9L20 2Q1 6 -20 2Z','#9d7150');c.restore();
    }
    line(-span,-16,span,16,ink,13);line(-span,-16,span,16,cream,9);
    c.restore();
  }
  function shoe(x,y,a,k){
    at(x,y,a);
    path('M-15 -15Q-6 -21 4 -14 Q10 -9 19 -8 Q30 -6 25 3 Q13 10 -16 5 Q-20 0 -15 -15Z',cream);
    path('M-16 -10 Q-6 -6 3 -9 L9 -5 L-14 1Z',k,null);
    path('M-17 1 Q4 4 25 0',null,ink,2);line(5,-11,2,-6,ink,1.8);c.restore();
  }
  function leg(x,y,foot,fy,k,z){
    let knee=(foot+x)/2+10+Math.max(0,fy)*.25;
    const d='M'+x+' '+y+' Q'+knee+' '+(y+19)+' '+foot+' '+(-fy-10);
    path(d,null,ink,26);path(d,null,cream,20);
    line(foot,-fy-12,foot+1,-fy-19,k,14);
    shoe(foot,-fy-7,z,k);
  }
  function racket(x,y,a,length,k){
    at(x,y,a);
    line(0,0,-length,0,ink,8);line(0,-.5,-length,0,'#edd89f',3.6);
    line(-length-12,0,-length+19,0,ink,13);
    line(-length-10,0,-length+17,0,k,9);
    for(let i=0;i<5;i++)line(-length-10+i*6,-4,-length-7+i*6,4,'#fff7d899',1.4);
    oval(0,0,32,23,'#fffce1cc',ink,10);
    oval(0,0,32,23,null,k,5.8);
    for(let j=-24;j<25;j+=6){
      const r=21*Math.sqrt(1-(j/30)**2);
      line(j,-r,j,r,'#836e53a6',1.4);
    }
    for(let j=-15;j<=15;j+=6){
      const r=30*Math.sqrt(1-(j/21)**2);
      line(-r,j,r,j,'#836e53a6',1.4);
    }
    path('M-20 -17 Q4 -31 25 -13',null,cream,2.7);c.restore();
  }
  function player(s,id,time,held){
    const p=s.players[id],n=id?s.level+1:0,side=id?-1:1,k=kits[n],coat=coats[n];
    const swing=p.swing, t=swing?swing.t/46:1;
    let weight=Math.max(0,1-t*t*1.5);
    const flight=s.flight,prep=s.phase==='play'&&id!==flight.by?clamp((flight.tick-flight.intercept+42)/36,0,1):0;
    const high=swing&&swing.dy>1.86;
    const pace=clamp(Math.abs(p.speed)/3.3,0,1),stride=sin(p.step)*pace;
    const tilt=clamp(-p.speed/5,-1,1)*12+weight*(high?-4:15);
    const bounce=(s.phase==='ready'?sin(time*3+id)*2:0)-Math.abs(stride)*5;
    const hop=high?weight*(swing.type===2?30:13):0;
    const sx=tilt+3, sy=-102+bounce+(weight&&!high?10:0);
    at(-side*p.x*100,ground,0,side*scale,scale);
    oval(-4,1,73,11,'#61513821');oval(-8,2,51,7,'#6c583831');
    at(0,-hop);
    if(!n||n===3){
      at(-19,-60,.15*stride+weight*.36);
      const tail='M0 10 Q-48 15 -62 -22 Q-71 -44 -58 -45 Q-51 -47 -45 -32 Q-36 -10 -4 -11Z';
      path(tail,coat);c.save();c.clip(new Path2D(tail));
      if(!n)for(let j=0;j<3;j++)line(-20-j*12,-20-j*8,-39-j*12,18-j*8,'#b96634',8);
      else oval(-61,-43,21,22,cream);
      c.restore();c.restore();
    }else oval(-33,-62,14,15,coat,ink);
    const back=-20-stride*27-weight*19,front=19+stride*28+weight*16;
    leg(-12,-60+bounce,back,Math.max(0,-cos(p.step))*pace*19+hop*.52,k,-.18+stride*.4);
    leg(10,-59+bounce,front,Math.max(0,cos(p.step))*pace*17,k,.07-stride*.2);
    const arm='M'+sx+' '+sy+' Q-27 '+(sy+6)+' -'+(50+weight*16)+' '+(sy+18-stride*21);
    path(arm,null,ink,26);path(arm,null,coat,20);
    oval(-50-weight*16,sy+18-stride*21,13,12,cream,ink);
    at(0,bounce);
    path('M-30 -70 Q-38 -60 -33 -46 L-7 -42 L0 -51 L7 -41 L33 -45 L29 -70Z','#526561');
    line(-28,-64,-29,-50,cream,4);
    at(0,-64,tilt*.014);
    path('M-33 3 Q-26 -17 -31 -42 Q-31 -57 -11 -57 L20 -59 Q33 -48 30 -24 L35 2 Q9 10 -33 3Z',wash(-35,-45,31,-10,[k,k,'#fff5cf']));
    path('M-31 -5 Q-1 1 32 -7',null,cream,4);
    path('M-18 -49 Q5 -32 25 -50',null,cream,6);
    path('M9 -29l12 -2 -1 11 -5 4 -6 -3Z',cream,'#74614d',1.4);
    c.restore();c.restore();
    const gaze=Math.atan2(ground-s.ball.y*ys-(ground-157*scale),Math.max(80,p.x*100+s.ball.x*side*100));
    at(tilt-4,sy-50,clamp(gaze*.7,-.43,.29)+weight*.06);
    c.drawImage(heads,n%3*256-(n===2||n===5?9:0),Math.floor(n/3)*256,n%3===1?244:256,256,-61,-60,118,118);c.restore();
    let tx=103+stride*6,ty=-138+stride*14;
    if(s.phase==='ready'&&id===s.server){tx=92;ty=-48}
    else if(prep){
      const highIn=flight.points[flight.intercept].y>=1.86;
      tx+=prep*(highIn?-68:10);ty+=prep*(highIn?-88:54);
      if(held&&highIn)tx-=17;
    }
    if(swing){
      const b=sin(Math.min(pi,t*4.2));
      tx+=(swing.dx*100/scale-tx)*weight+b*25;
      ty+=(hop-swing.dy*ys/scale-ty)*weight+b*(high?73:-86);
      if(t<.48){
        at(sx,sy);fade((.48-t)*1.6);
        for(let j=0;j<3;j++)path(high?'M-45 -135 Q94 -171 140 -17':'M48 102 Q151 93 155 -30',null,j===1?cream:'#d3a452',6-j*1.5),c.scale(.92,.92);
        c.restore();
      }
    }
    const ang=Math.atan2(ty-sy,tx-sx),dist=Math.hypot(tx-sx,ty-sy);
    const length=clamp(dist-55,65,96);
    const angle=ang-.42*clamp((137-dist)/63,0,1);
    const wx=tx-length*cos(angle),wy=ty-length*sin(angle);
    const elbowX=(wx+sx)/2-10,elbowY=(wy+sy)/2+23;
    const d='M'+sx+' '+sy+' Q'+elbowX+' '+elbowY+' '+wx+' '+wy;
    path(d,null,ink,27);path(d,null,coat,21);
    oval(sx,sy,17,16,k,ink);path('M'+(sx-10)+' '+(sy+8)+'q8 5 21 0',null,cream,3);
    racket(tx,ty,angle,length,k);
    oval(wx,wy,15,14,cream,ink);path('M'+(wx+4)+' '+(wy-8)+'q5 2 5 6',null,'#caa473',2);
    c.restore();c.restore();
  }
  function bird(x,y,a,size){
    at(x,y,a,size);
    path('M0 -10L-35 -21 Q-45 0 -35 21L0 10Z','#fffbe9','#64442d',2.8);
    for(let i=-2;i<=2;i++){
      path('M-4 '+(i*4)+' L-34 '+(i*9),null,'#a67d58',1.8);
    }
    path('M-10 -13 Q-14 -1 -10 13',null,teal,5);
    path('M-5 -11 Q16 -12 13 3 Q11 13 -5 11Z','#faad37','#653826',3.1);
    line(0,-7,5,-5,cream,3);c.restore();
  }
  function marker(x,color,rad,solid){
    at(x*100,ground+14);
    oval(0,0,rad,rad*.29,'#fffcdf70',cream,9);
    if(!solid)c.setLineDash([11,10]);
    oval(0,0,rad,rad*.29,null,color,5);c.setLineDash([]);
    if(solid)oval(0,0,rad*.43,rad*.13,color);
    else path('M-14 29L0 14L14 29',null,color,6);
    c.restore();
  }
  function draw(s,time,hold){
    let f=s.flight;
    c.setTransform(w/1500,0,0,w/1500,w*.5,0);
    c.lineCap=c.lineJoin='round';c.clearRect(-750,0,1500,h);
    drawCourt();
    if(s.phase==='ready'&&!s.server){
      const shot=hold?.type||0,target=Rally.aim(shot,hold?.delta||0,true);
      const next=shot+':'+target.toFixed(2);
      if(next!==key){
        preview=Rally.path(2.72,1.02,target,shot);key=next;
      }
      const guide=new Path2D();
      for(const b of preview.points){
        guide.lineTo(b.x*100,ground-b.y*ys);
        if(preview.cross<=Rally.net&&b.x>=0)break;
      }
      c.save();c.setLineDash([12,18]);c.lineDashOffset=-time*34;
      path(guide,null,hold?'#407969aa':'#af89599e',5);c.restore();
      if(!hold)marker(preview.x,teal,41,false);
    }
    if(!s.mode&&s.phase!=='end')marker(Rally.drill(s)[1],'#b07226',67,true);
    if(f){
      let dir=f.by?-1:1;
      const fault=f.x>Rally.line||f.serve&&f.x<Rally.short||f.cross<=Rally.net;
      if(f.cross>Rally.net)marker(dir*f.x,fault?rust:f.by?teal:'#83609d',35,false);
      if(s.phase==='play'){
        for(let j=f.tick+9;j<f.points.length-2;j+=8){
          const p=f.points[j];if(f.cross<=Rally.net&&p.x>0)break;
          oval(p.x*100*dir,ground-p.y*ys,4.8,4.8,'#9b7855a0');
        }
      }
    }else if(!s.server){
      at(0,ground);fade(.6);line(201,32,660,32,'#fff9c4',13);
      line(200,23,200,41,teal,5);line(660,23,660,41,teal,5);c.restore();
    }
    player(s,0,time,hold);player(s,1,time);
    if(hold&&(!f||f.by)&&!(!f&&s.server)){
      const x=f&&hold.type===2&&Rally.contact(s)&&s.ball.y<1.88?4.1:Rally.aim(hold.type,hold.delta,!f);
      const fault=x>Rally.line||!f&&x<Rally.short;
      marker(x,fault?rust:teal,43,true);
      if(fault){
        line(x*100-14,ground-1,x*100+14,ground+29,rust,6);
        line(x*100+14,ground-1,x*100-14,ground+29,rust,6);
      }
      path('M'+(x*100)+' '+(ground-24)+'l-13 -17h26Z',teal,cream,3);
    }
    const {x,y}=s.ball,X=x*100,Y=ground-y*ys;
    let a=s.server?-2.28:-.86;
    if(f){
      const prev=f.points[Math.max(0,f.tick-1)],next=f.points[Math.min(f.points.length-1,f.tick+1)];
      a=Math.atan2((prev.y-next.y)*ys,(next.x-prev.x)*(f.by?-100:100));
      if(s.phase==='play'){
        for(let j=0;j<9&&j<f.tick;j++){
          let p=f.points[f.tick-j],q=f.points[f.tick-j-1],m=f.by?-100:100;
          line(p.x*m,ground-p.y*ys,q.x*m,ground-q.y*ys,f.type===2?'#ee865bb0':'#d39a5180',13-j);
        }
        if(f.tick<18){
          let start=f.points[0];
          at(start.x*(f.by?-100:100),ground-start.y*ys);fade(1-f.tick/18);
          for(let j=0;j<8;j++){c.rotate(pi/4);line(32,0,63+f.tick,0,j%2?cream:'#e49829',7)}
          c.restore();
        }
      }
    }
    if(s.phase==='play'&&f.by&&f.x<=Rally.line&&Rally.contact(s)&&!s.cool){
      oval(X,Y,46,46,'#fffaca80',teal,6);
      oval(X,Y,54,54,null,cream,4);
    }
    bird(X,Y,a,clamp(1740/w,.91,1.46));
  }
  function resize(){
    const box=canvas.getBoundingClientRect(),ratio=Math.max(2,Math.min(3,window.devicePixelRatio||1));
    canvas.width=w=Math.max(1,Math.round(box.width*ratio));
    canvas.height=Math.max(1,Math.round(box.height*ratio));
    h=canvas.height/w*1500;
    ground=h*.79;
    ys=Math.min(172,(ground-62)/5.95);
    scale=clamp(ys/90,1.03,1.42);
  }
  return {resize,draw};
};

