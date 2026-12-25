(() => {
  'use strict';
  const { set, pet, group, line, oval, shape, wash, tint, fruit, rand } = Art;
  const { stations, pivot, angle, seatX, seatY, pad, padY, pole, tall } = Relay;
  const pi = Math.PI, wood = '#945732', red = '#ce6141', teal = '#427868', light = '#fff8d9';
  const clamp = x => Math.max(0, Math.min(1, x)), ease = x => x*x*(3-2*x);
  let c, scale, zoom, rise, floor, center;
  const project = h => seatY + (h-seatY)*rise;
  const xAt = t => seatX + (pad-seatX)*t;
  const yAt = (h, t) => Relay.arc(project(h),t);
  const surface = (x, a) => [x*Math.cos(a)+11*Math.sin(a), -pivot+x*Math.sin(a)-11*Math.cos(a)];
  function alpha(a,fn) {
    if(a <= 0) return;
    c.save(); c.globalAlpha *= a; fn(); c.restore();
  }
  function shadow(x,y,w,h,a=.29) {
    group(x,y,0,w,h,()=>{
      oval(0,0,1,1,wash(0,0,1,'rgba(110,69,34,'+a+')','rgba(117,76,39,'+(a*.54)+')','#91613f00'));
    });
  }
  function sparkle(x,y,k,color='#f9b644') {
    group(x,y,.09,k,k,()=>shape('M-9 0Q-2 -1 0 -12Q1 -1 9 0Q1 2 0 12Q-1 2 -9 0Z',color,'#be7928',1.25));
  }
  function tuft(x,y,flip=1) {
    group(x,y,0,flip,1,()=>{
      line('M0 1Q6 -9 22 -9M7 5L18 4M-4 -6L3 -18','#ba7442',2.7);
    });
  }
  function pillow(x) {
    group(x,0,0,1,1,()=>{
      shadow(0,0,83,10);
      shape('M-59 -13Q-60 -27 -39 -27Q-2 -29 43 -27Q61 -27 62 -15Q64 -4 52 -1Q17 1 -51 -1Q-62 -3 -59 -13Z',tint(-26,26,'#fff8db','#b6c784','#91a867'),'#747643',1.9);
      shape('M-59 -14Q-60 -27 -41 -28Q-3 -30 47 -27Q59 -26 61 -15Q30 -9 -59 -14',tint(-30,20,'#f4efba','#cad991'),'#838657',1.3);
      line('M-48 -23Q-37 -26 -15 -25M6 -25L29 -24','#f9f6c9',2);
      c.setLineDash([5,6]);line('M-53 -10Q34 -6 57 -11','#fff6c8',1.8);c.setLineDash([]);
    });
  }
  function hurdle(h, ceiling, hit=0, wrong='') {
    group(pole,0,0,1,1,()=>{
      shadow(0,1,49,7);
      const tilt = wrong==='low' ? hit*.19 : 0;
      group(0,0,tilt,1,1,()=>{
        shape('M-6 -3L-5 '+(-h+3)+'H6L7 -3Z','#ffedbe','#935536',1.8);
        for(let i=17;i<h-12;i+=29){
          group(0,-i,0,1,1,()=>shape('M-5 7L6 1V-12L-5 -6Z','#e48461',null));
        }
        line('M-3 -8L-3 '+(-h+9),'#fff9d57a',1.8);
        group(0,-h,0,1,1,()=>{
          shape('M4 5C23 -2 33 19 59 10L50 24L57 35C40 43 21 25 4 31Z',tint(4,35,'#ffb57e','#ee8060','#d76342'),'#aa5936',1.7);
          line('M11 11Q31 13 45 18','#ffca90',2);
          line('M19 19Q26 24 35 24','#cc6946',1.6);
          shape('M-37 11Q-41 1 -34 -1L33 0Q41 0 37 12Q37 15 34 15L-33 15Q-38 14 -37 11',tint(-1,17,'#ffb288','#ef7656','#c35437'),'#934d33',1.9);
          shape('M-25 0L-31 14H-21L-15 0ZM-5 0L-11 14H0L6 0ZM16 0L10 14H21L27 0Z','#fff0bd',null);
          line('M-33 3L30 4','#ffedc399',2);
          shape('M-10 15L11 15L10 24L-10 24Z','#edb366',wood,1.5);
        });
      });
      shape('M-29 -3Q-26 -11 -20 -11L-10 -12L-10 -20L11 -20L12 -11Q27 -12 30 -3Q31 0 27 0L-26 0Z',tint(-17,17,'#eba968','#ffc471','#d88943'),wood,1.7);
      if(!ceiling)return;
      group(0,-ceiling,wrong==='high'?-.15*hit:0,1,1,()=>{
        const y = -Math.max(44, floor/scale-ceiling-12);
        for(let x of [-44,44]){
          line('M'+x+' -29V'+y,'#b7985e',2.4);
          oval(x,y,4,4,'#ffe5a0','#956741',1.5);
        }
        shape('M-60 -14L-48 -37L48 -36L60 -14Z',tint(-38,23,'#86b4aa','#57988b'),teal,1.7);
        for(let i=-2;i<=2;i++){
          group(i*24,0,0,1,1,()=>{
            if(Math.abs(i)===1)shape('M-12 -14L12 -14L'+(10-5*i)+' -36L'+(-10-5*i)+' -36Z','#fff0c2',null);
            shape('M-12 -14H12Q12 0 0 0Q-12 0 -12 -14',Math.abs(i)===1?'#ffedbe':'#5c9e92','#437468',1.7);
          });
        }
        line('M-48 -36L47 -36','#427266',2.5);
      });
    });
  }
  function plank(a, choice, fixed, guides, time) {
    shadow(0,1,228,12,.15);
    shadow(0,1,78,11);
    shape('M-41 -3Q-29 -43 -10 -73Q1 -82 12 -72Q31 -42 44 -4Z','#649183','#614f36',2);
    group(0,-pivot,a,1,1,()=>{
      shape('M-192 -7Q-193 -11 -187 -11L184 -11Q193 -11 193 -6L193 5Q193 11 187 11Q28 13 -187 11Q-193 11 -192 6Z',
        tint(-11,24,'#ffe3a4','#f3bc70','#e8a25f','#c28147'),wood,2.2);
      line('M-186 -5Q-55 -3 186 -5','#a06634',1.4);
      line('M-185 -8Q-94 -7 187 -9','#fff2c9',2);
      line('M-176 1Q-156 0 -137 3T-93 4M-144 7L-119 7M-87 1Q-73 4 -38 2M-79 7L-58 7M46 1Q73 6 99 3T146 0M119 6L135 6M166 4l17 -1','#a76136aa',1.25);
      oval(82,4,9,2,null,'#ac6743',1.3);
      for(const x of [-175,174]) {
        oval(x,1,3.4,3.6,'#c89661',wood,1.4);
        line('M'+(x-1)+' 2l2 -2',wood,1.2);
      }
      for(const x of [-146,146]){
        group(x,0,0,1,1,()=>{
          shape('M-31 -11Q-29 -16 -24 -16L26 -16Q31 -15 32 -11L30 -6H-30Z',tint(-16,11,'#e78e6a','#cb6244'),'#924833',1.5);
          line('M-23 -13H22','#ffc184',1.5);
        });
      }
      if(!fixed&&guides)alpha(guides,()=>shape('M-88 -10Q-86 -16 -81 -16H-46Q-41 -16 -40 -10L-43 -6H-85Z','#e5bb67','#906231',1.5));
      alpha(guides,()=>{
        for(let i=+fixed;i<2;i++) {
          const active=choice===i;
          group(-stations[i],-15,-a,1,1,()=>{
            if(active) {
              oval(0,-1,34,10,'#ffe690aa','#bb7240',1.75);
              oval(0,-1,20,6,'#e67b4f',light,1.7);
              const n = Math.sin(time/245)*4;
              group(0,-38+n,0,1,1,()=>{
                shape('M-7 -17H7V0L19 -3L1 17L-18 -2L-7 0Z','#e8794b','#92482d',2);
                line('M-3 -13V0','#ffd090',2.5);
              });
            } else {
              oval(0,-1,20,7,'#fff7d4','#956d34',1.8);
              oval(0,-1,7,3,'#c7944b');
            }
          });
        }
      });
    });
    shape('M-46 -5L-17 -68Q-11 -80 1 -80Q14 -81 19 -66L47 -5Z',tint(-80,75,'#b5d7be','#8ebdab','#5b917d'),'#5b5238',2.1);
    line('M-35 -10L-15 -55M24 -34L34 -13','#c4ddae',2.6);
    shape('M-49 -1V-8Q-49 -12 -45 -12H45Q50 -12 50 -7V0Z','#a9bd88','#745e41',1.9);
    oval(1,-57,14,14,'#627767','#595136',1.7);
    oval(0,-59,12,12,wash(-4,-64,19,'#fff3bb','#f5c36b','#ce893d'),wood,2);
    line('M-4 -56L4 -62',wood,2.1);
    for (const x of [-18,18])oval(x,-24,3.1,3.1,'#f7ce83','#705331',1.3);
  }
  function preview(j,gate,time) {
    const fail = j.result!=='ok', color=fail?'#b75c43':'#4e8771';
    const y=-project(j.h);
    c.save();
    c.setLineDash([6,12]);c.lineDashOffset=-time/100;
    c.beginPath();
    // The first few dots show the lift before the arm lets go.
    c.moveTo(146,-80); c.lineTo(seatX,-seatY);
    for(let i=1;i<=50;i++)c.lineTo(xAt(i/50),-yAt(j.h,i/50));
    c.lineWidth=4.5; c.strokeStyle=color;c.stroke();
    c.restore();
    if(gate[1]) {
      alpha(.24,()=>pet(j.fly,'fly',pole,y,1,zoom));
      line('M'+(pole-12)+' '+(y-tall[j.fly]*zoom)+'h24',color,3);
    }
    if(!fail) {
      oval(pole,y,6,6,light,color,3.3);
      line('M375 -61L386 -38L397 -61',color,4);
    } else {
      const py=j.result==='low'?-project(gate[0])-5:-(project(gate[1]-tall[j.fly])+tall[j.fly]*zoom)+5;
      group(pole,py,0,1,1,()=>{
        oval(0,0,16,16,'#fff8dc',color,2.6);
        line('M-6 -6L6 6M-6 6L6 -6',color,4);
      });
    }
  }
  function burst(x,y,t,large=false) {
    if(t<=0||t>=1)return;
    const next=rand(91);
    alpha(Math.min(1,(1-t)*2.6),()=>{
      for(let i=0;i<(large?19:7);i++){
        const a=(i+next())*2*pi/(large?19:7);
        const r=(large?58:26)*(1+next())*Math.sin(t*1.6);
        const dx=x+Math.cos(a)*r, dy=y+Math.sin(a)*r+30*t*t;
        if(i%4===0)sparkle(dx,dy,large?.76:.54);
        else oval(dx,dy,large?3:2,large?6:4,['#e28859','#82a687','#e8ae3e'][i%3],null,1,a+t*3);
      }
    });
  }
  function timing(j) {
    const flight = Math.sqrt((4*j.h-2*(seatY+padY))/1100)*1000;
    const touch=352, lift=touch+138, hit=lift+flight*j.contact, land=lift+flight;
    return {touch,lift,flight,hit,land,end:j.result==='ok'?land+485:hit+570};
  }
  function scene(canvas, j, level, state, elapsed, time) {
    c = canvas.getContext('2d'); set(c);
    const w=canvas.clientWidth, h=canvas.clientHeight, dpr=Math.min(devicePixelRatio||1,3);
    if(!w||!h)return;
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)) {
      canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);set(c);
    }
    c.setTransform(dpr,0,0,dpr,0,0);
    c.clearRect(0,0,w,h);
    scale=Math.min(w/760,h/530);
    const vh=h/scale;
    zoom=1.035+.127*clamp((vh-530)/220);
    rise=1+1.16*clamp((vh-530)/354);
    const active=elapsed!=null, ms=elapsed||0, gate=state.gate;
    const lastLeg=state.crew.length===1;
    floor=h/2 + (470+(rise-1)*267)*scale*.5;
    const sign=state.history.length%2?-1:1;
    const {touch,lift,flight,hit,land}=timing(j);
    const effect=ms-hit, progress=clamp((ms-lift)/flight);
    const from=stations[j.spot], shift=lastLeg?0:ease(clamp((ms-land-148)/292));
    // Pan with the new rider while the old gate and cushion fade.
    center=w/2-sign*scale*110*(1-2*shift);
    const dropX=from+(stations[1]-from)*shift;
    const flightOK=j.result==='ok';
    const strike=clamp((ms-touch)/(lift-touch));
    const recovery=flightOK?0:ease(clamp((effect-380)/185));
    const damp=Math.max(0,ms-lift)/65;
    const a=angle*(1-2*strike**1.45+2*recovery) - (active?.038*Math.sin(damp*3)*Math.exp(-damp):0);
    const leave=flightOK&&!lastLeg?1-ease(clamp((ms-land-190)/278)):1;
    const [dx,dy]=surface(-dropX,a), [fx,fy]=surface(stations[1],a);
    // Both the plotted arc and the actual crossing refer to the toes. The
    // ceiling is projected from the same threshold with room for this rider.
    const ceiling=gate[1] ? project(gate[1]-tall[j.fly])+tall[j.fly]*zoom : 0;
    const orange=gate[2]?project(gate[2]-tall[j.fly]/2)+tall[j.fly]*zoom/2:0;
    const bob=Math.sin(time/417);
    const stand=-seatY-163*rise;
    const dest=surface(-from,angle);
    const change=clamp(ms/touch);
    const bounceBack=flightOK?0:clamp((effect-340)/220);
    const downY=ms<touch?stand+(dest[1]-stand)*change*change-18*Math.sin(change*pi)+bob*4*(1-change)
                          :dy-4-38*Math.sin(shift*pi)+(stand-dy+4)*bounceBack*(2-bounceBack);
    const blink=time%4400>4240;
    group(center,floor,0,scale*sign,scale,()=>{
      alpha(leave,()=>{
        const cushion=flightOK?1-.4*Math.sin(pi*clamp((ms-land)/215)):1;
        group(0,0,0,1,cushion,()=>pillow(pad));
        const shock=effect>0?Math.sin(effect/50)*Math.exp(-effect/170):0;
        hurdle(project(gate[0]),ceiling,shock,j.result);
        if(!active)preview(j,gate,time);
        if(orange){
          if(effect<0||!j.caught){
            if(j.caught) {
              group(pole,-orange,0,1,1,()=>{
                oval(0,0,37,37,wash(0,0,37,'#ffca4788','#ffbd3144','#ffbc3400'));
                sparkle(-24,-13, .65+bob*.12);sparkle(24,10,.53);
              });
            }
            fruit(pole,-orange+2*bob,1.07*zoom);
          }
          if(j.caught) burst(pole,-orange,effect/395,true);
        }
      });
      plank(a,j.spot,level.fixed,1-clamp(ms/158),time);
      if(!active||ms<touch) {
        alpha(1-change,()=>{
          const x=dest[0], fromY=stand+14, toY=dest[1]-72;
          c.setLineDash([4,10]);line('M'+x+' '+fromY+'V'+toY,'#c28351',2.7);c.setLineDash([]);
          shadow(x,stand+9,58,6,.2);
          line('M'+(x-24)+' '+(stand+6)+'h48','#b99b67',2);
        });
      }
      if(ms>=touch)shadow(dx,dy-4,53,6,.45*(1-bounceBack));
      const squash=1-.164*Math.sin(pi*clamp((ms-touch)/176));
      const flip=shift>.5?-1:1;
      const turn=1-.9*Math.sin(shift*pi)**8;
      group(dx,downY,ms>=touch?a*.78:0,turn,1,()=>{
        pet(j.drop,ms<touch?(active?'fly':blink?'blink':'sit'):ms<touch+148?'squash':shift?'sit':'cheer',0,0,flip,zoom,0,squash);
      });
      if(ms>touch&&ms<touch+213){
        alpha(1-(ms-touch)/213,()=>{
          tuft(dx-69*zoom,dy-14,-1);tuft(dx+69*zoom,dy-14);
        });
      }
      if(ms<lift){
        shadow(fx,fy-4,55,6,.4);
        pet(j.fly,strike?'squash':time%3700>3530?'blink':'sit',fx,fy-5,1,zoom,a*.71,1+bob*.012-.1*Math.sin(pi*strike));
      } else if(!flightOK && effect>=0) {
        const t=clamp(effect/470);
        const cx=xAt(j.contact), cy=-yAt(j.h,j.contact);
        const bx=cx+(fx-cx)*t;
        const by=cy*(1-t)+(fy-5)*t-(j.result==='low'?38:4)*4*t*(1-t);
        pet(j.fly,'oops',bx,by,1,zoom,-Math.sin(pi*t)*.46);
        burst(pole-(j.result==='low'?11:39),j.result==='low'?Math.max(-project(gate[0]),cy-39):-ceiling,effect/345);
      } else if(ms<land){
        const t=progress;
        const x=xAt(t), y=-yAt(j.h,t);
        shadow(x,-4,53,6,.18);
        for(let i=1;i<=5;i++) {
          const u=t-i*.034;
          if(u>0)oval(xAt(u),-yAt(j.h,u)+10,i>3?2:3,3,'#c18a4e9c');
        }
        pet(j.fly,'fly',x,y,1,zoom,(t-.5)*.83-.025,1+.07*Math.cos(pi*t)**4);
        if(flightOK)burst(pole,-project(gate[0]),effect/356);
      } else {
        const z=ms-land;
        alpha(leave,()=>{
          const up=17*Math.sin(pi*clamp((z-75)/218));
          const press=Math.sin(pi*clamp(z/159));
          pet(j.fly,z<116?'squash':'cheer',pad,-padY-up+5*press,1,zoom,0,1-.164*press);
          burst(pad,-padY-35,z/380);
        });
      }
    });
    return {scale,sign,center,floor,stand,spotX:dest[0],spotY:dest[1]};
  }
  function track(canvas,level,state) {
    const count=level.gates.length;
    canvas.width=(count*43-5)*3;canvas.height=48*3;
    c=canvas.getContext('2d');set(c);
    c.scale(3,3);
    level.gates.forEach(([low,high,bonus],i)=>{
      const done=state.history[i], current=i===state.history.length;
      group(i*43+19,40,0,1,1,()=>{
        if(current)shape('M-17 4Q3 1 17 4L16 6L-17 6Z','#d68746',null);
        if(done) {
          oval(0,-17,15,15,'#e6ebd1','#87a06e',1.15);
          if(done.caught)fruit(0,-17,.56);
          else line('M-7 -17l5 6 10 -12',teal,3);
        } else {
          const y=-low*.078;
          line('M-14 0H14','#baa67d',1.4);
          line('M0 -1V'+y,wood,2.3);
          line('M-9 '+y+'h18',red,4);
          if(high)line('M-10 '+(-high*.08)+'h20',teal,4);
          if(bonus)fruit(11,-bonus*.08,.25);
        }
        if(i<count-1)line('M19 -21l4 4 -4 4','#af9473',1.65);
      });
    });
  }
  window.Stage={scene,timing,track,plank,pillow,hurdle,tuft,sparkle,shadow,
    context(ctx){ c=ctx; set(c); }};
})();
