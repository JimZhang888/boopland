// Metres, seconds. The goal line lies at z = 0, facing the positive z axis.
(function (root) {
  'use strict';
  const R = .18, G = 3.66, H = 2.44, TUBE = .085, DT = 1 / 180;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const mix = (a, b, k) => a + (b - a) * k;
  const v3 = (x, y, z) => ({x, y, z});
  const add = (a, b, t = 1) => v3(a.x + b.x * t, a.y + b.y * t, a.z + b.z * t);
  const sub = (a, b) => add(a, b, -1);
  const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
  const len = a => Math.sqrt(dot(a, a));
  const scale = (a, k) => v3(a.x * k, a.y * k, a.z * k);
  const lerp3 = (a,b,t) => add(a, sub(b,a),t);
  const still = v3(0,0,0);
  const courses = [
    // distance, offset, keeper skill & starting x, wall size & shift, wind,
    // bonus target, objective, jumping, training gates [x,y,z,radius]
    [16,0,1,2.24,2,-2,0, 0,1.28],
    [17,0,1,0,0,0,0, -2.5,1.1],
    [18,-2,1,-1.45,2,-.4,0, 2.4,.64,'low'],
    [23,0,1,2,3,-.35,0, -.66,1.86,'over'],
    [19,1,1,-1.6,3,-.38,0, 1.88,1.28,'curl'],
    [17,-4,2,.4,2,1,4, -2.74,1.55],
    [18,0,1,2.5,4,-.5,0, -.75,.38,'under',true],
    [20,3,2,.2,3,.65,0, -2.63,1.39,'power'],
    [18,-1,1,1.25,2,.72,-2, -2.58,.94,'gate',false,[[-1.94,1.45,6,1]]],
    [21,3,2,-.85,3,.12,-4, 2.36,1.67,'curl'],
    [26,-4,2,.95,4,-.64,1, -2.36,1.88,'over',false,[[-3.42,2.6,8,.96]]],
    [20,0,2,-.62,3,-.5,3, 2.75,.51,'low',false,[[1.8,1.17,7,.9]]],
    [16,4,2,1.2,2,.4,6, -2.59,1.55,'curl',false,[[-1.9,1.7,4,1.05]]],
    [24,0,3,0,3,.9,-5, -2.85,1.8,'power'],
    [22,-3,2,-.1,4,-.6,2, 2.82,1.6,'gate',true,[[.8,2.12,10,1.05],[2.22,2,4,.82]]],
    [19,2.8,3,-2.1,4,.53,-3, 1.85,.39,'under',true],
    [26,4.1,3,.7,4,-.1,5, -2.72,1.78,'over'],
    [21,-4.2,3,-.22,4,-.96,-6, 2.82,1.44,'power',false,[[1.36,1.75,6,.95]]],
    [24,1.3,3,.95,3,1.5,4, -2.7,1.74,'curl',true,[[-.78,2.28,10,1.25]]],
    [27,-2,3,-.26,4,.08,-4, 2.82,1.82,'gate',false,[[1.18,2.51,13,1.18],[2.48,2.39,4,.94]]]
  ].map(([d,x,skill,kx,n,shift,wind,tx,ty,rule='goal',jump=false,gates=[]]) =>
    ({d,x,skill,kx,n,shift,wind,tx,ty,rule,jump,gates}));
  const speed = (c, power) => (18.2 + c.d * .255) * (1 + power * .415);
  const wallZ = c => c.d - Math.min(9.15, c.d * .54);
  const wallX = c => c.x * wallZ(c) / c.d + c.shift;
  const spacing = .91, period = 4.8, reach = 1.85;
  const sweepX = (c,t) => wallX(c) + (c.patrol ? reach*Math.sin(2*Math.PI*((c.startAt||0)+t)/period) : 0);
  function wall(c, t) {
    const z = wallZ(c);
    const phase = clamp((t - .155) / .465, 0, 1);
    const h = c.jump ? .69 * Math.sin(Math.PI * phase) : 0;
    return Array.from({length:c.n}, (_,i) => v3(sweepX(c,t) + (i - (c.n-1)*.5) * spacing, h, z));
  }

  // Saved samples of the pose are shared by rendering, replays and swept hit tests.
  function keeper(c,t,target) {
    const skill = c.skill;
    const reach = target - c.kx;
    const run = clamp(reach, -t * (1.88+skill*.9), t * (1.88+skill*.9));
    const dive = Math.sign(run) * Math.min(1, Math.abs(run)*.71) * Math.min(t*4,1);
    const x = c.kx + run * .82;
    const lean = dive * .93;
    const y = Math.min(t*2,1) * .18 * Math.abs(dive);
    const pose = (u,v) => v3(x + Math.cos(lean)*u + Math.sin(lean)*(v-.77),
      .77 + Math.sin(lean)*-u + Math.cos(lean)*(v-.77)+y, .64);
    return {x,y,dive, hip:pose(0,.64), neck:pose(0,1.16), head:pose(0,1.43),
      hands:[-1,1].map(s=>pose(s*(.71+.10*Math.abs(dive)),1.08+s*dive*.58)),
      feet:[-1,1].map(s=>pose(s*.28,.14))};
  }

  const posts = [
    [v3(-G,0,0), v3(-G,H,0), 'post'],
    [v3(G,0,0), v3(G,H,0), 'post'],
    [v3(-G,H,0), v3(G,H,0), 'bar']
  ];
  // Earliest entering root against a capsule, including both spherical caps.
  // Work in the moving collider's frame so fast shots cannot step through.
  function sweep(p,delta,a,b,r,motion=still) {
    const v = sub(delta,motion), d = sub(b,a), rel = sub(p,a);
    const dd = dot(d,d), vd=dot(v,d), pd=dot(rel,d);
    let best = 2, normal;
    function rootOf(q,w,tube) {
      const aa=dot(w,w), bb=dot(q,w), cc=dot(q,q)-r*r, det=bb*bb-aa*cc;
      if (aa<1e-14 || bb>=0 || det<0) return;
      const f = Math.max(0, (-bb-Math.sqrt(det))/aa);
      if(f>1 || f>=best) return;
      const h = pd + vd*f;
      if (tube && (h<0 || h>dd)) return;
      const n=add(q,w,f);
      best=f;
      normal=scale(n,1/(len(n)||1));
    }
    rootOf(rel,v,false);
    if(dd>1e-12) {
      rootOf(sub(p,b),v,false);
      rootOf(add(rel,d,-pd/dd),add(v,d,-vd/dd),true);
    }
    return normal && {f:best,normal};
  }
  function launch(c, shot) {
    const {aim, lift, spin, power} = shot;
    const vz = speed(c,power);
    const base = speed(c,0);
    const rise = 5.46*(c.d/base)**2 + 1.14 + 5.4*(lift-.74)
      + 9*Math.max(lift-.98,0) - Math.max(0,.44-lift)*10;
    const vy = Math.max(0, rise*vz/c.d);
    return v3((aim-c.x)*vz/c.d,vy,-vz);
  }
  const initial = () => ({aim:0, lift:.74, spin:0, power:0});
  // Measure the bow relative to the straight stroke, independently of event
  // frequency. A small dead zone keeps a slightly shaky diagonal straight.
  function strokeSpin(pts,half) {
    const end=pts.at(-1);
    if(pts.length<3 || end.y<=0)return 0;
    let bow=0, i=1;
    for(const f of [.35,.5,.65]){
      const y=end.y*f;
      while(i<pts.length-1 && pts[i].y<y)i++;
      const a=pts[i-1],b=pts[i];
      bow+=end.x*f-mix(a.x,b.x,(y-a.y)/(b.y-a.y));
    }
    bow/=3*half;
    return Math.sign(bow)*clamp((Math.abs(bow)-.072)/.415,0,1);
  }

  // Aim in the plane of the net. Compensate for the change in flight time
  // with power and spin, leaving a visible, playable offset in crosswinds.
  const drift=(c,power)=>c.wind*.21*(speed(c,0)/speed(c,power))**2;
  function aimAt(c,x,y,spin,power) {
    const ratio=speed(c,0)/speed(c,power);
    const low=y<0 || (c.n && c.jump && y<.56);
    const tx=clamp(x+drift(c,power),-6,6);
    const ty=clamp(y,R+.025,4);
    const flight=(c.d+R)/speed(c,power);
    const drop=5.46*(c.d/speed(c,0))**2;
    const shot={
      aim:clamp(tx-.015*spin*(c.d+R)**2-.63*c.wind*flight**2,-8,8),
      lift:low ? .34 : clamp(.74+(ty-1.25-drop*(1-ratio**2))/5.4,.36,1.2),
      power,spin
    };
    // Solve only the free flight. Wall, posts and keeper still intercept
    // the actual ball. Ground shots use their real bounces for lateral aim.
    for(let i=0;i<3;i++){
      const p=integrate(c,shot,{solve:true,ground:low});
      if(!p)break;
      const dx=tx-p.x,dy=low?0:ty-p.y;
      if(Math.abs(dx)+Math.abs(dy)<.015)break;
      shot.aim=clamp(shot.aim+dx,-8,8);
      const slope=shot.lift<.44?15.4:shot.lift>.98?14.4:5.4;
      shot.lift=clamp(shot.lift+dy/slope,0,1.45);
    }
    return shot;
  }

  function simulate(c, shot, forecast=false) {
    return integrate(c,shot,{forecast});
  }

  // The aim solver only needs a point on the goal plane. A preview also
  // checks obstacles and objectives. Only a live shot includes the keeper.
  function integrate(c,shot,{forecast=false,solve=false,ground=true}){
    const live=!solve && !forecast;
    let p=v3(c.x,R,c.d), v=launch(c,shot), spin=shot.spin;
    const frames=[],events=[],rings=[], launchSpeed=len(v);
    let last='', goal=null, crossed=null, end=2.85, target=c.kx, wallPass='';
    const delay = [.8,.32,.248,.18][c.skill];
    let t=0, rolling = v.y===0;
    const emit = (type,point,time) => {events.push({type,p:point,t:time});};
    for(let i=0; t<=end; i++) {
      t=i*DT;
      // The keeper reads the tangent after a reaction delay. A late curl
      // fools the keeper. Higher levels correct their first read in flight.
      if(live && c.skill && t>=delay && !goal && p.z>1 && v.z<0) {
        const guess = p.x + v.x*(p.z-.64)/(-v.z);
        target = clamp(mix(target,guess, t-delay<DT ? .9 : DT*[0,.45,2,4.3][c.skill]),-2.91,2.91);
      }
      const k=!live ? null : goal ? frames.at(-1).k : keeper(c,Math.max(t-delay,0),target);
      if(!solve)frames.push({p,k,t});
      const drag= Math.exp(-(rolling ? 1.4 : .0051*len(v))*DT);
      const ax=rolling ? c.wind*.1 : (spin*.030*v.z*v.z+c.wind*1.26);
      v=add(scale(v,drag), v3(ax,rolling?0:-10.35,spin*.030*(-v.z)*v.x), DT);
      let remain=DT;
      for(let j=0; j<4 && remain>1e-7; j++) {
        const step=scale(v,remain), next=add(p,step);
        let hit, f=1;
        function test(kind,a,b,r,motion=still) {
          const q=sweep(p,step,a,b,r+R,motion);
          if(q && q.f<=f) { f=q.f; hit={kind,n:q.normal,motion}; }
        }
        if(!solve && !goal) {
          if(Math.abs(p.z)<.8) {
            for (const [a,b,type] of posts) test(type,a,b,TUBE);
          }
          if(c.n && Math.abs(p.z-wallZ(c))<1.05) {
            const w=wall(c,t), w1=wall(c,t+remain);
            w.forEach((a,index)=>{
              const motion = sub(w1[index],a);
              const point = h=>add(a,v3(0,h,0));
              test('wall',point(.34),point(1.07),.347,motion);
              test('wall',point(1.44),point(1.51),.425,motion);
            });
          }
          if(live && c.skill && Math.abs(p.z-.64)<1.02) {
            const k1=keeper(c,Math.max(t+remain-delay,0),target);
            const delta=sub(k1.hip,k.hip);
            test('save',k.head,k.head,.419,sub(k1.head,k.head));
            test('save',k.hip,k.neck,.34,delta);
            for(let side=0; side<2; side++) {
              test('save',k.neck,k.hands[side],.184,sub(k1.hands[side],k.hands[side]));
              test('save',k.hip,k.feet[side],.16,delta);
            }
          }
        }
        if(ground && next.y<R && step.y<0) {
          const contact=Math.max(0,(R-p.y)/step.y);
          if(contact<=f) {f=contact;hit={kind:'grass',n:v3(0,1,0),motion:still};}
        }
        if(goal && next.z < -1.28 && step.z<0) {
          const net=Math.max(0,(-1.28-p.z)/step.z);
          if(net<=f){ f=net; hit={kind:'net',n:v3(0,0,1),motion:still}; }
        }
        const to=add(p,step,f);
        function crossing(z) {
          if(p.z<=z || to.z>z) return null;
          return lerp3(p,to,(z-p.z)/(to.z-p.z));
        }
        const at = t+DT-remain+remain*f;
        if(solve && to.z<=-R)return crossing(-R);
        if(solve && !hit){p=to;break;}
        const atWall=crossing(wallZ(c));
        if(atWall && !wallPass && Math.abs(atWall.x-sweepX(c,at))<=c.n*spacing*.5) {
          wallPass = atWall.y>1.8?'over':atWall.y<.68?'under':'through';
        }
        c.gates.forEach(([x,y,z,r],ix)=>{
          const q=crossing(z);
          if(q && rings[ix]===undefined) {
            const ok=Math.hypot(q.x-x,q.y-y)<=r;
            rings[ix]=ok;emit(ok?'ring':'skip',q,at);
          }
        });
        const line=crossing(-R);
        if(!crossed && line) {
          crossed=line;
          if(Math.abs(line.x)<G && line.y<H) {
            goal=line; end=at+.65; emit('goal',line,at);
          } else { end=Math.min(end,at+.235);emit(line.y>=H?'high':'wide',line,at); }
          if(forecast) end=t;
        }
        p=to;
        if(!hit) break;
        const {kind,n,motion}=hit;
        const approach = dot(sub(v,scale(motion,1/remain)),n);
        const bounce={wall:.38,save:.23,bar:.61,post:.61,grass:.46,net:.066}[kind];
        v=scale(add(v,n,-(1+bounce)*Math.min(0,approach)),kind==='grass'?.82:kind==='net'?.44:.73);
        p=add(p,n,.0003);
        if(kind==='grass') {
          if(v.y<1) {v.y=0;p.y=R;rolling=true;}
          spin*=.6;
        } else {
          last=kind;spin*=.25;
          if(v.z>=0 && !goal) end=Math.min(end,at+.49);
        }
        if(!events.length || events.at(-1).type!==kind || at-events.at(-1).t>.075) emit(kind,p,at);
        remain*=(1-f);
      }
      if(goal) {
        if(Math.abs(p.x)>G-R) {p.x=Math.sign(p.x)*(G-R);v.x*=-.22;}
        if(p.y>H-R) {p.y=H-R;v.y=-Math.abs(v.y)*.2;}
      }
      if(p.z>c.d+.4 || Math.abs(p.x)>13 || (rolling && len(v)<1.45)) break;
    }
    if(solve)return null;
    const error=goal ? Math.hypot(goal.x-c.tx,goal.y-c.ty) : Infinity;
    const ruleOK = ({goal:true,low:goal && goal.y<=.92, power:shot.power>=.5, over:wallPass==='over', under:wallPass==='under', curl:Math.abs(spinValue(shot))>=40,gate:true})[c.rule];
    const gatesOK=c.gates.every((_,i)=>rings[i]);
    const win=!!(goal && gatesOK && ruleOK);
    const reason=win?'success':goal ? (!gatesOK?'missGate':'missRule') :
      last || (crossed ? (crossed.y>=H?'high':'wide'):'short');
    return {frames,events,goal,crossed,reason,wallPass,launchSpeed,win,shot,
      stars:win ? 1+(error<=.9)+(error<=.46) : 0, duration:frames.at(-1).t};
  }
  function spinValue(shot){return Math.round(shot.spin*100);}
  // Five single attempts. The signed course number also records the side
  // of the pitch, so a reload never changes the draw.
  const pools=[[1,2,3],[4,5,7],[6,9,12],[8,10,11,15],[14,16,17,18,19,20]];
  function newCup(){
    const draw=pools.map(group=>group[Math.floor(Math.random()*group.length)]*(Math.random()<.5?-1:1));
    return {draw,turn:0,scores:[]};
  }
  function cupCourse(number){
    const c=courses[Math.abs(number)-1],s=Math.sign(number);
    return {...c,x:s*c.x,kx:s*c.kx,shift:s*c.shift,wind:s*c.wind,tx:s*c.tx,rule:'goal',gates:[]};
  }
  function cupPoints(scores){
    return scores.reduce((total,n,i)=>total+n+(n&&scores[i-1]?1:0),0);
  }
  const api={R,G,H,TUBE,DT,v3,len,add,sub,lerp3,mix,clamp,wallX,wallZ,spacing,wall,keeper,period,reach,sweepX,
    initial,courses,simulate,launch,sweep,strokeSpin,aimAt,drift,spinValue,newCup,cupCourse,cupPoints};
  if(typeof module==='object' && module.exports) module.exports=api;
  else root.CurvePitch=api;
})(globalThis);
