'use strict';
const Lane = (() => {
  const clamp = (n,a,b)=>Math.max(a,Math.min(b,n));
  const rack = (n,x=0,z=398,dx=55,dz=48) => Array.from({length:n},(_,i)=>
    Array.from({length:i+1},(_,j)=>[x+(j-i/2)*dx,z+i*dz])).flat();
  const classic={pins:rack(4,0,382,74,59),blocks:[]};
  // A perfect game visits both directions and all three strengths in each zone.
  // Vary the starting point and traversal between games, never between attempts
  // at the same rack. The old v1 saves start on course zero.
  // Sign = direction. 1–3 are near the ball, 4–6 are near the pins.
  const winds=[1,-5,2,-3,4,6,-2,5,-1,-4,3,-6];
  function classicLane({rolls,course=0}){
    const {frame,rows}=score(rolls);
    // Only a cleared rack changes the wind during the tenth frame.
    const fills=rows[9]?.marks.slice(0,2).filter(m=>m==='X'||m==='/').length||0;
    const rack=frame-1+fills;
    const step=[1,5,11,7][course%4]; // coprime to 12
    const code=winds[(course*5+rack*step)%winds.length];
    const early=Math.abs(code)<=3,start=early?100:196;
    const force=Math.sign(code)*(1+(Math.abs(code)-1)%3);
    return {...classic,wind:{early,start,end:start+100,force}};
  }
  // Each course has a ball budget and a bonus star. Positive obstacle radii denote springs.
  const levels=[];
  function course(pins,star,blocks=[],balls=1) {levels.push({pins,star,blocks,balls})}
  course(rack(3,0,422),[0,275]);
  course(rack(2,-86,460),[-54,300]);
  course([[25,350],[49,415],[73,480],[97,545]],[55,245]);
  course([[-106,468],[-52,468],[2,468],[56,468],[110,468]],[-72,308],[],2);
  course([...rack(2,-102,438),...rack(2,102,438)],[63,320],[],2);
  course([[0,320],[0,393],[0,466],[0,539]],[43,211]);
  course(rack(3,5,430),[79,225],[[0,242,-26]]);
  course(rack(2,102,470),[-46,200],[[45,275,-32]]);
  course([[-116,525],[-61,525],[-6,525],[-88,473],[-33,473],[110,372]],[102,240],[[-36,276,-26]],2);
  course([[0,439],[-55,487],[55,487],[0,535]],[0,205],[[-89,292,-30],[89,292,-30]]);
  course([[-94,386],[-40,428],[14,470],[68,512] ],[-98,256],[[0,275,-21]],2);
  course([...rack(2,-85,370),...rack(2,80,490)],[-102,228],[[0,233,-38]],2);
  course(rack(3,85,414),[-20,157],[[-66,294,36]]);
  course([[-110,440],[-66,493],[-22,546]],[-66,325],[[0,250,34]]);
  course([[0,440],[-25,493],[25,493]],[-82,195],[[0,261,-39],[-105,360,32],[105,360,32]]);
  course([[-136,490],[-80,490],[80,490],[136,490]],[58,175],[[0,265,34]],2);
  course(rack(3,-49,422),[69,200],[[123,261,26],[-42,219,-32]]);
  course([[0,340],[-119,480],[-64,525],[64,525],[119,480]],[92,331],[[0,195,26]],2);
  course([[0,536],[-60,536],[60,536],[-30,480],[30,480],[0,424]],[84,283],[[-50,179,-22],[11,333,-19]]);
  course([...rack(2,96,459),[-125,535],[-74,474]],[0,308],[[-80,268,26],[84,253,24]],2);
  course([[-141,527],[-85,527],[-30,527],[-113,469],[-58,469]],[-104,354],[[7,205,32],[-90,318,-18]],2);
  course([[109,357],[57,403],[6,449],[-45,495],[-96,541]],[102,262],[[0,215,-28],[-129,372,27]],2);
  course([...rack(3,72,425),[-129,466],[-103,530]],[-18,193],[[63,239,-30],[-110,275,33]],2);
  course(rack(4,0,395,63,50),[68,185],[[-73,285,32],[4,288,-22]],1);

  // Positions are in lane coordinates. Integrate a fixed step, recording snapshots
  // so the preview, low frame rate playback and actual pin counts always agree.
  function roll(level,left,aim,bend,power,preview=false,offset=0) {
    const dt=1/150,speed=625+power*400;
    // A lateral force changes heading across the band. Retain that heading
    // on exit. At a given distance, drift scales with time of travel squared.
    const {wind}=level;
    // At the default speed of 965, each chevron adds 0.18 to the exit slope.
    const deflection=wind?wind.force*.18*(965/speed)**2:0;
    const body=(x,z,r,m,id)=>({x,z,r,m,id,u:0,v:0,angle:0,spin:0,hit:false,out:false});
    // The approach lane shifts the whole trajectory, including any hook and crosswind.
    const ball=body(clamp(offset,-128,128),0,32,4.8,-1);
    const pieces=[ball,...left.map(i=>body(...level.pins[i],19,1,i))];
    const frames=[],events=[],path=[];
    let free=true,star=false,last=0,first=-1,impact,slowed=false;
    const emit=(p,type,t)=>events.push({x:p.x,z:p.z,type,t});
    for(let tick=0;tick<=320;tick++){
      const t=tick*dt;
      if(tick%3===0&&!ball.out) path.push([ball.x,ball.z]);
      if(!preview&&tick%2===0)frames.push(pieces.map(p=>({...p})));
      if(level.star&&!ball.out&&!star&&Math.hypot(ball.x-level.star[0],ball.z-level.star[1])<45){
        star=true;emit(ball,'star',t);
      }
      for(const p of pieces){
        if(p.out)continue;
        if(p===ball&&free){
          let slope=(aim+4*bend*(1-2*p.z/470))/470;
          if(wind)slope+=deflection*clamp((p.z-wind.start)/(wind.end-wind.start),0,1);
          p.v=speed/Math.hypot(1,slope);p.u=p.v*slope;
        }
        p.x+=p.u*dt;p.z+=p.v*dt;
        p.angle+=p.spin*dt;
        if(p===ball) p.angle+=Math.hypot(p.u,p.v)*dt/32;
        if(Math.abs(p.x)>180||p.z>618||p.z<0){
          p.out=true;
          if(p===ball&&Math.abs(p.x)>180)emit(p,'gutter',t);
          continue;
        }
        if(p.hit||!free&&p===ball){
          const f=Math.exp(-dt*(p===ball?.53:2.45));
          p.v*=f;p.u*=f;p.spin*=f;
        }
        for(const [x,z,r] of level.blocks){
          let dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz),gap=p.r+Math.abs(r)-d;
          if(gap<=0)continue;
          // Solve the time of contact inside this step before reflecting.
          // This keeps glancing shots consistent when the launch speed changes.
          const v2=p.u*p.u+p.v*p.v;
          if(v2>0){
            const dot=dx*p.u+dz*p.v;
            const back=clamp((dot+Math.sqrt(dot*dot+v2*gap*(p.r+Math.abs(r)+d)))/v2,0,dt);
            dx-=p.u*back;dz-=p.v*back;d=Math.hypot(dx,dz)
          }
          dx/=d;dz/=d;p.x=x+dx*(p.r+Math.abs(r));p.z=z+dz*(p.r+Math.abs(r));
          const along=p.u*dx+p.v*dz;
          if(along>=0)continue;
          if(p===ball) free=false;
          p.u-=(r>0?2.05:1.24)*along*dx;p.v-=(r>0?2.05:1.24)*along*dz;
          if(r<0){p.u*=.55;p.v*=.55;slowed=true}
          emit(p,r>0?'spring':'wood',t);
        }
      }
      for(let i=0;i<pieces.length;i++){
        const a=pieces[i];if(a.out)continue;
        for(let j=i+1;j<pieces.length;j++){
          const b=pieces[j];if(b.out)continue;
          let x=b.x-a.x,z=b.z-a.z,d=Math.hypot(x,z);
          if(d>=a.r+b.r)continue;
          x/=d;z/=d;
          const approach=(a.u-b.u)*x+(a.v-b.v)*z;
          if(approach<=0)continue;
          if(i===0) free=false;
          const force=1.68*approach/(a.m+b.m);
          a.u-=force*b.m*x;a.v-=force*b.m*z;
          b.u+=force*a.m*x;b.v+=force*a.m*z;
          for(const p of [a,b]){
            if(p===ball||p.hit||Math.hypot(p.u,p.v)<90)continue;
            p.hit=true;p.spin=(p.u>=0?1:-1)*(8+Math.min(12,Math.abs(p.u)/60));
            if(first<0){first=p.id;impact=[ball.x,ball.z,p.u,p.v]}
            last=t;emit(p,'pin',t);
          }
          if(preview&&first>=0)return {path,first,impact,star};
        }
      }
      if(ball.out&&t-last>.38||slowed&&t>1.45&&t-last>.38)break;
    }
    return {path,first,impact,star,events,frames,left:pieces.slice(1).filter(p=>!p.hit).map(p=>p.id)};
  }
  // The last frame uses the same rack until cleared. Only resolved bonuses
  // contribute to the cumulative total.
  function score(rolls){
    const rows=[];
    let total=0,at=0,next=10,done=false;
    for(let i=0;i<10;i++){
      const a=rolls[at],b=rolls[at+1],c=rolls[at+2],last=i===9;
      const strike=a===10,spare=!strike&&a+b===10;
      const n=last&&(strike||spare)?3:!last&&strike?1:2;
      const values=rolls.slice(at,at+n);
      const marks=values.map((v,k)=>{
        if(!v)return '–';
        if(k===1&&spare||k===2&&strike&&b!==10&&b+c===10)return '/';
        return v===10?'X':String(v);
      });
      const resolved=values.length===n&&(!(strike||spare)||c!=null);
      if(resolved) total+=strike||spare?a+b+c:a+b;
      rows.push({marks,sum:resolved?total:null});
      if(values.length<n){
        next=(values.length===0||values.length===1&&strike||values.length===2&&(spare||b===10))?10:10-values.at(-1);
        break;
      }
      if(last)done=true;
      at+=n;
    }
    return {rows,total,done,next,frame:rows.length,shot:rows.at(-1).marks.length+1};
  }
  return {classic,classicLane,courseCount:winds.length,levels,roll,score,clamp};
})();
if(typeof module!=='undefined')module.exports=Lane;

