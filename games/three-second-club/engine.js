'use strict';
// All positions are in a 400 × 360 playfield. t is the fraction of a round elapsed.
const Club = (() => {
  const icons = [0,5,11,9,7,16,18,19,21,24,26,28,30,32,34,36,44,42,38,19];
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const mix=(a,b,f)=>a+(b-a)*f;
  const range=n=>Array.from({length:n},(_,i)=>i);
  function shuffle(a,r){
    for(let i=a.length-1;i>0;i--){
      let j=Math.floor(r()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function deck(recent=[],r=Math.random){
    const front=shuffle(range(20).filter(id=>!recent.includes(id)),r).slice(0,4);
    return front.concat(shuffle(range(20).filter(id=>!front.includes(id)),r));
  }
  function round(id,level=0,r=Math.random){
    const side=r()<.5?1:-1, v=r(), target=Math.floor(r()*3);
    const s={id,level,t:0,side,v,target,n:0,x:200,y:180,z:0,held:false,trace:[],
      outcome:0,why:'',cue:'',flash:0,elapsed:0,duration:[3350,3050,2750,2500,2250][level]};
    const hard=level>=2;
    switch(id){
      case 20:s.order=shuffle(range(hard?4:3),r);break;
      case 21:s.x=200-125*side;s.y=282;s.goal=200+125*side;break;
      case 22:s.goal=200+(v-.5)*50;break;
      case 0:s.x=200-side*69;s.goal=200+side*(60+42*v);break;
      case 1:s.angle=v*6.28;break;
      case 2:s.x=153+94*v;break;
      case 3:s.x=200-side*116;break;
      case 4:s.meet=.56+v*.2;break;
      case 5:s.dirt=[[142+v*21,145],[243,166+side*16],[201,238+v*11],[125,214+v*9]].slice(0,hard?4:3);break;
      case 6:s.spin=0;break;
      case 7:s.order=shuffle(range(hard?4:3),r);break;
      case 8:s.sock=shuffle(range(4),r);s.match=s.sock[Math.floor(r()*4)];break;
      case 9:s.y=151+v*65;break;
      case 10:s.goal=200+side*(v*46);break;
      case 11:s.goal=.49+v*.26;break;
      case 12:s.route=[[60,266],[141,side>0?109:210],[244,side>0?220:100],[340,108]];break;
      case 13:s.bite=.35+.27*v;break;
      case 14:s.x=200-side*84;s.y=286;s.goal=200+side*(65+v*40);break;
      case 15:s.swap=[[0,2,1],[2,1,0],[1,0,2],[1,2,0],[2,0,1]][Math.floor(5*r())];break;
      case 16:s.need=hard?6:5;break;
      case 17:s.dirs=[side,-side,r()<.5?1:-1].slice(0,hard?3:2);break;
      case 18:s.wake=.28+.08*v;break;
      case 19:s.y=99;s.vel=0;s.x=114+v*172;break;
    }
    update(s,0);return s;
  }
  function finish(s,ok,why='time'){
    if(s.outcome)return;
    s.outcome=ok?1:-1;s.why=ok?'good':why;s.held=false;
  }
  function ping(s,cue=''){
    s.cue=cue;s.flash=.32;
  }
  function release(s){
    s.held=false;s.lastAngle=null;s.trace=[];
    if(!s.outcome&&s.id===12)s.n=0;
    if(!s.outcome&&s.id===2)s.z=0;
  }
  function update(s,ms){
    if(s.outcome)return;
    ms=Math.min(ms,s.duration-s.elapsed);
    s.elapsed+=ms;s.t=s.elapsed/s.duration;
    const {t,side,v}=s,dt=ms/s.duration;
    s.flash=Math.max(0,s.flash-ms/1000);
    switch(s.id){
      case 0:
        s.y=43+154*Math.pow(t/.84,1.55);
        if(t>=.84)finish(s,Math.abs(s.goal-s.x)<=48,'miss');break;
      case 1:
        s.x=200+side*116*Math.sin(s.angle+t*(6+s.level));
        s.y=111+48*Math.cos(s.angle+10*t);
        s.beeX=292+52*Math.cos(s.angle+t*7);s.beeY=276+15*Math.sin(s.angle+t*7);break;
      case 3:
        s.goal=200+side*97*Math.cos(4.8*t+v*.37);
        if(t>.28 && Math.abs(s.x-s.goal)>59)s.z+=dt;
        if(s.z>.23)finish(s,false,'wet');
        else if(t>=1)finish(s,true);break;
      case 4:
        s.x=100+(s.meet-t)*(252/s.meet);
        s.y= s.jump==null?0:Math.max(0,125*Math.sin(Math.PI*(t-s.jump)/.5));
        if(s.jump!=null&&t-s.jump>=.5)s.jump=null;
        if(Math.abs(s.x-100)<42&&s.y<47)finish(s,false,'bump');
        else if(s.x<40)finish(s,true);break;
      case 20:s.ready=t>=.38;break;
      case 21:
        s.beeY=178+Math.sin(t*9)*46;
        if(s.held&&s.grip&&Math.hypot(s.x-200,s.y-s.beeY)<54)finish(s,false,'bee');
        break;
      case 22:
        s.x=200+side*148*(1-4*Math.abs(.5-t));
        s.ready=Math.floor(t*2)===s.n&&Math.abs(s.x-s.goal)<51;
        if(t>(s.n+1)*.5)finish(s,false,'miss');
        break;
      case 10:s.x=200-side*125*Math.cos(t*(6.4+s.level*.5));break;
      case 11:
        if(s.held)s.z+=dt*1.58;
        if(s.z>s.goal+.115)finish(s,false,'spill');break;
      case 13:s.ready=t>=s.bite&&t<=s.bite+.282;
        if(t>s.bite+.282)finish(s,false,'late');break;
      case 15:s.ready=t>=.56;break;
      case 18:
        s.warn=t>s.wake-.138&&t<s.wake;
        s.awake=t>=s.wake&&t<s.wake+.25;
        if(s.held){
          if(!s.awake)s.z+=dt*2.52;
          else if(t>s.wake+.082)finish(s,false,'seen');
          if(s.z>=1)finish(s,true);
        }break;
      case 19:s.y+=s.vel*dt+600*dt*dt;s.vel+=1200*dt;
        if(s.y<53){s.y=53;s.vel=Math.max(0,s.vel)}
        if(s.y>=295)finish(s,false,'ground');
        else if(t>=1)finish(s,true);break;
    }
    if(t>=1)finish(s,false);
  }
  function input(s,kind,x,y){
    if(s.outcome||(!s.held&&kind!=='down')||!Number.isFinite(x+y))return;
    const down=kind==='down',up=kind==='up';
    const near=(a,b,r)=>Math.hypot(a-x,b-y)<=r;
    if(down){
      if(s.held)return;
      s.held=true;s.ax=x;s.ay=y;s.stroke=0;s.trace=[];s.lastAngle=null;
    }
    const dx=x-s.ax,dy=y-s.ay;
    const prevX=down?x:s.px,prevY=down?y:s.py;
    s.px=x;s.py=y;
    if(!up){s.trace.push([x,y]);if(s.trace.length>14)s.trace.shift()}
    switch(s.id){
      case 20:if(down){
        if(!s.ready){ping(s,'wait');break;}
        const i=centers(s).findIndex(([u,w])=>near(u,w,54));
        if(i>=0&&s.order[i]>=s.n){
          if(s.order[i]!==s.n)finish(s,false,'order');
          else if(++s.n===s.order.length)finish(s,true);
          else ping(s);
        }
      }break;
      case 21:{
        if(down)s.grip=near(s.x,s.y,54);
        if(!s.grip)break;
        const u=clamp(x,25,375),v=clamp(y,25,335),a=u-s.x,b=v-s.y;
        // Sweep the whole stroke to reject jumps over the bee on slow screens.
        const f=clamp(((200-s.x)*a+(s.beeY-s.y)*b)/(a*a+b*b||1),0,1);
        if(Math.hypot(s.x+f*a-200,s.y+f*b-s.beeY)<54)finish(s,false,'bee');
        else if(Math.hypot(u-s.goal,v-78)<45)finish(s,true);
        s.x=u;s.y=v;
        break;
      }
      case 22:if(down){
        if(s.n===1&&s.t<.5)break;
        if(!s.ready)finish(s,false,'miss');
        else if(++s.n===2)finish(s,true);
        else{s.ready=false;ping(s);}
      }break;
      case 0:s.x=clamp(x,105,326);break;
      case 1:if(down){
        if(near(s.x,s.y,55))finish(s,true);
        else if(near(s.beeX,s.beeY,44))finish(s,false,'bee');
        else ping(s,'miss');
      }break;
      case 2:
        if(down)s.grip=near(s.x,198,122);
        if(s.grip){
          s.z=clamp(-dy,0,113);
          if(s.z>=96)finish(s,true);
        }
        if(up&&!s.outcome){s.z=0;ping(s,'higher')}
        break;
      case 3:s.x=clamp(x,66,334);break;
      case 4:if(down&&s.jump==null)s.jump=s.t;break;
      case 5:{
        const a=down?[x,y]:s.prev;
        s.dirt=s.dirt.filter(([u,w])=>{
          const vx=x-a[0],vy=y-a[1];
          const f=clamp(((u-a[0])*vx+(w-a[1])*vy)/(vx*vx+vy*vy||1),0,1);
          return Math.hypot(a[0]+vx*f-u,a[1]+vy*f-w)>49;
        });
        s.prev=[x,y];if(!s.dirt.length)finish(s,true);break;
      }
      case 6:{
        if(near(200,167,32)){s.lastAngle=null;break}
        let a=Math.atan2(y-167,x-200);
        if(s.lastAngle!=null){
          let change=a-s.lastAngle;
          change=Math.atan2(Math.sin(change),Math.cos(change));
          if(Math.abs(change)<1.58)s.spin+=change;
          if(Math.abs(s.spin)>4.9)finish(s,true);
        }
        s.lastAngle=a;break;
      }
      case 7:if(down){
        const i=centers(s).findIndex(([u,w])=>near(u,w,53));
        if(i>=0&&s.order[i]>=s.n){
          if(s.order[i]!==s.n)finish(s,false,'order');
          else if(++s.n===s.order.length)finish(s,true);
          else ping(s);
        }
      }break;
      case 8:if(down){
        const i=s.sock.findIndex((_,i)=>near(56+96*i,239,48));
        if(i>=0){s.pick=i;finish(s,s.sock[i]===s.match,'pair')}
      }break;
      case 9:{
        const length=Math.hypot(dx,dy);
        // Signed projection on the slash. Require travel on both sides of the core.
        if(length>108){
          const u=200-s.ax,w=s.y-s.ay,d=(u*dx+w*dy)/length;
          if(Math.abs(u*dy-w*dx)<length*40&&d>42&&length-d>42)finish(s,true);
        }
        if(up&&!s.outcome)ping(s,'center');
        break;
      }
      case 10:if(down)finish(s,Math.abs(s.x-s.goal)<=46,'miss');break;
      case 11:if(up){
        if(s.z>=s.goal-.115)finish(s,true);
        else ping(s,'more');
      }break;
      case 12:{
        if(down)s.n=0;
        const [u,w]=s.route[s.n],vx=x-prevX,vy=y-prevY;
        const f=clamp(((u-prevX)*vx+(w-prevY)*vy)/(vx*vx+vy*vy||1),0,1);
        if((down||s.n>0)&&Math.hypot(prevX+vx*f-u,prevY+vy*f-w)<=54){
          if(++s.n===4)finish(s,true);else ping(s);
        }
        if(up&&!s.outcome){s.n=0;ping(s,'route')}
        break;
      }
      case 13:if(down)finish(s,s.ready,'early');break;
      case 14:{
        if(down)s.grip=near(s.x,s.y,73);
        if(up&&s.grip){
          const gx=s.goal-s.x,gy=100-s.y;
          if(Math.hypot(dx,dy)>48&&dy<0){
            s.landing=s.x+dx*gy/dy;
            finish(s,Math.abs(Math.atan2(dx,-dy)-Math.atan2(gx,-gy))<.295,'miss');
          }else ping(s,'higher');
        }
        break;
      }
      case 15:if(down){
        if(!s.ready){ping(s,'wait');break}
        const i=[80,200,320].findIndex(u=>near(u,206,60));
        if(i>=0){s.pick=i;finish(s,s.swap[s.target]===i,'cup')}
      }break;
      case 16:if(down){
        ping(s);if(++s.n>=s.need)finish(s,true);
      }break;
      case 17:
        // A long stroke counts once. Track the extremum for an intentional reversal.
        if(s.stroke&&s.stroke*dx>=0){s.ax=x;s.ay=y;break}
        if(Math.abs(dx)>53&&Math.abs(dx)>Math.abs(dy)){
          if(Math.sign(dx)!==s.dirs[s.n])finish(s,false,'wrong');
          else {ping(s);s.stroke=Math.sign(dx);s.ax=x;s.ay=y;if(++s.n===s.dirs.length)finish(s,true)}
        }break;
      case 18:if(down&&s.awake)finish(s,false,'seen');break;
      case 19:if(down&&near(s.x,s.y,79)){s.vel=-430;ping(s)}break;
    }
    if(up||s.outcome)release(s);
  }
  function centers(s){return s.order.length===3?[[78,197],[200,108],[322,197]]:[[113,96],[287,96],[113,242],[287,242]]}
  return {icons,deck,round,update,input,release,centers,clamp,mix};
})();
