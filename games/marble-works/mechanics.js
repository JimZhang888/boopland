/* Each letter in a route advances one socket. A spring spends two beats
   airborne. The trace used by the hint system never controls a live ball. */
const Marble = (() => {
  'use strict';
  const dx=[1,0,-1,0], dz=[0,1,0,-1], opp=d=>(d+2)%4;
  const turns=k=>'XFO'.includes(k) ? 1 : 'LHRU'.includes(k)?4:2;
  const tile=(k,d=0,h=0,f=false)=>({k,d:d%turns(k),h,f});
  function step(b,i,d){
    const x=i%b.w+dx[d], z=Math.floor(i/b.w)+dz[d];
    return x<0||x>=b.w||z<0||z>=b.n ? -1:z*b.w+x;
  }
  function port(p,d){
    if(!p||p.k==='O')return -1;
    if('FX'.includes(p.k))return p.h;
    if(p.k==='Y')return Number(d%2===p.d);
    if('RU'.includes(p.k))return p.d===d?p.h:-1;
    if(p.k==='L')return p.d===d||(p.d+1)%4===d?p.h:-1;
    if((p.d+d)%2)return -1;
    return p.k==='H'?Number(d===p.d):p.h;
  }
  function outlet(p,into){
    if(p.k==='L')return p.d===into?(p.d+1)%4:p.d;
    return opp(into);
  }
  function fit(b,a,i,k,h){
    let best=-1e3,dir=0;
    for(let d=0;d<turns(k);d++){
      let val=0,p=tile(k,d,h);
      for(let r=0;r<4;r++){
        const j=step(b,i,r), q=a[j], u=port(p,r), v=port(q,opp(r));
        if(u>=0){
          if(j<0)val-=2;
          else if(q)val+=v===u?('RU'.includes(q.k)?10:q.k==='F'?3:6):-4;
          else if(!b.free && b.high[j]===u)val+=1;
        } else if(v>=0 && !'FX'.includes(q.k))val-=2;
      }
      if(val>best){best=val;dir=d}
    }
    return tile(k,dir,h);
  }
  const levels=[];
  function plan(w,n,tip,lines,spares='',delay=0,blocks=[],wrong={}){
    const a=Array(w*n).fill(null),high=a.map(()=>0),guide=[],stock={},used=new Map();
    function fixed(i,p){a[i]={...p,f:true}}
    for(const i of blocks)fixed(i,tile('O'));
    lines.forEach(([x,z,h,path,special={},locks=[]],id)=>{
      let i=z*w+x;
      for(let t=0;t<=path.length;t++){
        const d='eswn'.indexOf(path[t]), prev=opp('eswn'.indexOf(path[t-1]));
        let k=!t?(id?'U':'R'):t===path.length?'F':special[t]||(d===opp(prev)?'I':'L');
        if(k!=='-'){
          let r=k==='L'?(d===(prev+1)%4?prev:d):k==='H'&&h?prev:d;
          if(k==='Y'&&!h)r=(d+1)%4;
          const p=tile(k,r,'HY'.includes(k)?0:h);
          // A crossing shared by two routes uses just one part and one socket.
          const prior=used.get(i);
          if(i<0 || (!prior && a[i]) || (prior&&(!'XY'.includes(k)||prior.k!==k||prior.h!==p.h||prior.d!==p.d))){
            throw Error('Invalid socket '+i+' in level '+(levels.length+1));
          }
          if(!prior){
            used.set(i,p);high[i]=p.h;
            if(t===0||t===path.length||locks.includes(t))fixed(i,p);
            else{
              stock[k]=(stock[k]||0)+1;
              guide.push([i,p]);
              if(wrong[i]!=null)a[i]=tile(k,wrong[i],p.h);
            }
          }
          if(k==='H')h=1-h;
        }
        if(t<path.length)i=step({w,n},i,d);
      }
    });
    for(const k of spares)stock[k]=(stock[k]||0)+1;
    levels.push({a,w,n,guide,high,stock,delay,tip});
  }
  plan(5,3,'first',[[0,0,1,'eessee',{1:'H',3:'B'},[1,3,4,5]]]);
  plan(5,4,'twist',[[0,1,0,'eesseen',{5:'B'},[1,3,5,6]]],'',0,[],{7:0,17:2});
  plan(5,4,'join',[[0,2,0,'eenneesss',{5:'B'},[3,5,7]]]);
  plan(5,4,'slope',[[0,1,0,'eessee',{3:'B',1:'H'},[2,3]]],'I');
  plan(6,4,'slope',[[0,0,1,'eeessees',{1:'H',4:'H',6:'B'},[3,6]]],'I',0,[8,14]);
  plan(6,3,'jump',[[0,1,0,'eeeees',{1:'J',2:'-',4:'B'},[4,5]]],'I',0,[8]);
  plan(6,5,'jump',[[0,0,1,'eeessssee',{1:'H',4:'J',5:'-',8:'B'},[1,8]]],'I',0,[15,16,10,8]);
  plan(6,4,'gate',[[0,1,0,'eeesseen',{1:'B',4:'G'},[1,4,6]]],'I',0,[14]);
  plan(6,4,'gate',[[0,3,0,'enneeees',{4:'B',5:'G'},[5,7]]],'IL',0,[15,16]);
  plan(7,4,'gate',[[0,1,1,'eeeeeess',{1:'H',2:'B',3:'J',4:'-',5:'G',7:'B'},[1,5,7]]],'I',0,[11,17]);
  plan(5,5,'cross',[[0,2,0,'eeee',{2:'X'},[2]],[2,0,0,'ssss',{2:'X'}]],'',1,[6,8,16,18]);
  plan(6,5,'cross',[[0,2,0,'eeeese',{2:'X',3:'B'},[3]],[2,0,0,'ssssw',{2:'X'}]],'IL',2,[7,9,19]);
  plan(6,4,'clock',[[0,0,0,'eeeees',{4:'B'},[4]],[0,3,0,'eeeeen',{2:'G'},[2]]],'I',3,[8,9,14,15]);
  plan(6,5,'clock',[[0,1,0,'eeesees',{1:'J',2:'-',5:'B'},[5]],[0,4,0,'eeeee',{2:'G'},[2]]],'L',4,[8,14,19]);
  plan(6,5,'clock',[[0,2,1,'eeeee',{1:'H',3:'X',4:'B'},[4]],[3,0,0,'ssss',{2:'X',3:'G'},[3]]],'I',2,[8,10,20]);
  plan(7,5,'relay',[[0,0,0,'eeeeee',{1:'B',4:'G',5:'H'},[4]],[0,4,1,'eeeeee',{1:'H',2:'B',3:'J',4:'-',5:'G'},[2,5]]],'L',1,[10,16,18,24,32]);
  plan(7,5,'relay',[[0,2,1,'eeeeee',{1:'H',2:'B',3:'J',4:'-',5:'G'},[5]],[4,0,0,'ssssww',{3:'G',5:'B'},[3,5]]],'IX',1,[10,12,24]);
  plan(7,5,'relay',[[0,0,1,'eeesseee',{1:'H',2:'B',4:'G',6:'X'},[2,4]],[4,0,0,'ssssww',{1:'B',2:'X',3:'G'},[1,3]]],'IL',1,[8,9,23,26]);
  plan(7,5,'relay',[[0,1,0,'eeeessee',{1:'H',3:'B',5:'G'},[3,5]],[0,3,1,'eeennnee',{2:'G',4:'J',5:'-',7:'B'},[2,7]]],'IL',2,[14,16]);
  plan(7,5,'relay',[[0,0,1,'eeessseee',{1:'H',2:'B',4:'J',5:'-',7:'X',8:'G'},[2,8]],[0,4,0,'eeeennnn',{1:'G',2:'B',5:'X',7:'B'},[1,7]]],'IL',3,[17,15,16,19]);
  // 21–25. The upper axis of an overpass (Y) can be turned.
  plan(5,5,'bridge',[
    [0,2,1,'eeee',{1:'B',2:'Y'},[1,3]],
    [2,0,0,'ssss',{2:'Y',3:'G'},[1,3]]
  ],'I',0,[6,8,16,18],{12:1});
  plan(6,5,'bridge',[
    [0,2,0,'eeeee',{2:'Y',3:'B'},[3]],
    [2,0,0,'ssss',{1:'H',2:'Y',3:'G'},[3]]
  ],'X',2,[9,19,21]);
  plan(6,5,'returnTrip',[
    [0,2,0,'eeeennwwssss',{2:'Y',3:'B',5:'H',7:'B',9:'G',10:'Y'},[3,7,9]]
  ],'I',0,[9,21]);
  plan(7,5,'bridge',[
    [0,1,1,'eeeeee',{1:'B',2:'Y',4:'G',5:'Y'},[1,4]],
    [2,0,0,'ssseeennn',{1:'Y',2:'B',5:'B',7:'G',8:'Y'},[2,5,7]]
  ],'X',0,[3,17,18,32]);
  plan(7,5,'bridge',[
    [0,3,0,'eeeeeen',{1:'H',2:'Y',3:'J',4:'-',5:'G'},[5]],
    [2,0,0,'ssssw',{2:'B',3:'Y'},[2]]
  ],'IL',1,[8,15,18,25,32]);

  // 26–30. Paired pressure plates (D) must be struck on the same beat.
  plan(6,4,'sync',[
    [0,0,0,'eeeees',{4:'D'},[2,4,5]],
    [0,3,0,'eeeeen',{2:'D'},[2,4,5]]
  ],'L',2,[8,9,14,15]);
  plan(6,5,'sync',[
    [0,1,0,'eeeesse',{1:'H',2:'B',3:'D'},[2,3]],
    [0,4,0,'eeeee',{2:'D',4:'G'},[2,4]]
  ],'L',1,[13,14,15]);
  plan(7,5,'sync',[
    [0,2,1,'eeeeee',{2:'B',3:'Y',5:'D'},[2,5]],
    [3,0,0,'ssssww',{1:'G',2:'Y',3:'D',5:'B'},[1,3,5]]
  ],'H',2,[9,11,22,23]);
  plan(7,5,'sync',[
    [0,0,0,'eeesseee',{1:'J',2:'-',4:'D',6:'B'},[4,6]],
    [6,4,0,'wwwwwwn',{1:'D',2:'J',3:'-',5:'G'},[1,5]]
  ],'I',3,[2,8,9,12,16,31]);
  plan(7,5,'sync',[
    [0,3,0,'eeenneee',{1:'B',2:'D',4:'H',6:'Y'},[1,2,6]],
    [4,4,0,'nnnnee',{1:'D',2:'G',3:'Y',5:'B'},[1,2,5]]
  ],'L',1,[8,9,15,26]);

  // 31–35. Routes that double back across earlier segments.
  plan(6,5,'returnTrip',[
    [0,2,0,'eeeeesswwwnnnn',{2:'X',4:'B',6:'G',8:'B',11:'G',12:'X'},[4,6,8,11]]
  ],'L',0,[7,9,22]);
  plan(7,5,'returnTrip',[
    [3,4,0,'nnnneesswwwwws',{2:'Y',3:'B',5:'H',7:'B',9:'G',10:'Y',12:'B'},[3,7,9,12]]
  ],'I',0,[11,22,25,26]);
  plan(7,5,'returnTrip',[
    [0,1,1,'eeeeeessswwwwnnnn',{1:'B',2:'Y',3:'J',4:'-',5:'B',7:'G',8:'H',11:'B',12:'G',15:'B',16:'Y'},[1,5,7,11,12,15]]
  ],'L',0,[11,15,18,24,26]);
  plan(7,5,'returnTrip',[
    [6,2,1,'wwwwwnneesssseennnn',{1:'Y',2:'B',3:'X',4:'G',6:'B',8:'G',10:'B',11:'X',12:'G',14:'H',16:'B',17:'Y',18:'G'},[2,4,6,8,10,12,16,18]]
  ],'I',0,[9,11,23,25]);
  plan(7,5,'returnTrip',[
    [0,4,0,'eeeeeennwwwwnneesss',{2:'B',3:'J',4:'-',5:'G',7:'B',9:'G',10:'Y',11:'B',13:'H',15:'B',17:'G',18:'Y'},[5,7,9,11,15,17]]
  ],'L',0,[10,22,26,32]);

  // 36–40. Timed relays and crossings, with fewer fixed rails.
  plan(7,5,'sync',[
    [0,1,1,'eeeeee',{2:'Y',3:'D',4:'B',5:'Y'},[3,4]],
    [2,0,0,'ssseeennn',{1:'Y',2:'D',4:'G',5:'B',7:'G',8:'Y'},[2,4,5,7]]
  ],'L',1,[15,17,18,27]);
  plan(7,5,'sync',[
    [0,0,1,'eeessssee',{1:'H',2:'B',4:'G',5:'Y',6:'D',8:'B'},[2,4,6,8]],
    [0,2,1,'eeeeeen',{1:'J',2:'-',3:'Y',4:'D',5:'H'},[4]]
  ],'L',2,[8,9,16,26]);
  plan(7,5,'sync',[
    [0,2,0,'eeeeeess',{1:'H',2:'Y',3:'B',4:'G',5:'Y',7:'D'},[3,4,7]],
    [2,4,0,'nnnneeessss',{1:'B',2:'Y',3:'D',5:'B',6:'G',8:'G',9:'Y'},[1,3,5,6,8]]
  ],'IL',4,[10,11,24,25]);
  plan(7,5,'sync',[
    [0,4,0,'eennnneeee',{1:'B',3:'H',4:'Y',5:'D',8:'B',9:'G'},[1,5,8,9]],
    [0,2,0,'eeeeeessww',{1:'D',2:'Y',3:'B',4:'G',5:'H',7:'G',9:'B'},[1,3,4,7,9]]
  ],'IL',4,[8,24,25]);
  plan(7,5,'sync',[
    [0,1,1,'eeeeeesswwww',{1:'B',2:'Y',3:'J',4:'-',5:'B',7:'D',9:'Y',10:'B',11:'G'},[1,7,10,11]],
    [2,0,0,'sseeessww',{1:'Y',3:'D',4:'G',6:'Y',8:'G'},[3,4,8]]
  ],'I',4,[1,11,15,22]);
  const free={w:6,n:5,a:Array(30).fill(null),high:Array(30).fill(0),stock:{I:30,L:30,H:30,J:30,X:30,Y:30,B:30,G:30,D:2,R:1,U:1,F:2},guide:[],tip:'build',free:true};
  free.a[0]=tile('R',0,1);free.a[1]=tile('H',2);free.a[29]=tile('F');
  levels.push(free);

  function run(b,a,delay){
    const events=[],balls=[],bells=new Set(),pads=[];
    a.forEach((p,i)=>{if(p?.k==='D')pads.push(i)});
    let synced=false;
    let opened=-Infinity;
    const result=(t,why,i,blocked)=>({events,balls,t,why,i,synced,blocked});
    for(const k of ['R','U']){
      const i=a.findIndex(p=>p?.k===k);
      if(i!==-1)balls.push({k,at:i,start:k==='R'?0:delay,nodes:[],out:a[i].d});
    }
    if(!balls.length||balls.length!==a.filter(p=>p?.k==='F').length)return result(0,'pair',-1);
    if(pads.length&&(pads.length!==2||balls.length!==2))return result(0,'needPair',pads[0]);
    if(!b.free && b.stock.B && a.filter(p=>p?.k==='B'&&!p.f).length<b.stock.B){
      return result(0,'fitBell',-1);
    }
    for(let t=0;t<=90;t++){
      for(const o of balls){
        if(o.done||o.start>t)continue;
        const i=o.at,p=a[i],prev=o.nodes.at(-1);
        if(o.air){
          o.nodes.push({i,skip:true,d:o.out,h:prev.h});
          o.air=false;
          continue;
        }
        const from=opp(o.out), isStart=!prev;
        if(!isStart){
          if(!p||p.k==='O')return result(t-.53,'gap',i<0?prev.i:i,o.k);
          if('RU'.includes(p.k)||port(p,from)<0)return result(t-.54,'turn',i,o.k);
          if(port(p,from)!==prev.h)return result(t-.53,'height',i,o.k);
          if(balls.some(q=>q!==o&&q.done&&q.at===i))return result(t-.48,'taken',i,o.k);
        }
        const d=isStart?p.d:outlet(p,from);
        o.out=d;
        o.nodes.push({i,from,d,h:port(p,d),k:p.k});
        if(p.k==='J')o.air=true;
        if(p.k==='F')o.done=true;
      }
      const active=balls.filter(o=>t>=o.start && o.nodes[t-o.start] && !o.nodes[t-o.start].skip);
      if(active.length===2&&active[0].at===active[1].at&&active[0].nodes.at(-1).h===active[1].nodes.at(-1).h){
        return result(t-.18,'clash',active[0].at);
      }
      for(const o of active){
        const i=o.at,k=a[i].k;
        if(k==='G'&&(opened===t||t-opened>3))return result(t-.23,'closed',i,o.k);
        if(['B','J','F','G','D'].includes(k))events.push({k,t,i,ball:o.k});
      }
      if(active.length===2&&active.every(o=>a[o.at].k==='D'))synced=true;
      for(const o of active)if(a[o.at].k==='B'){bells.add(o.at);opened=t}
      if(balls.every(o=>o.done)){
        if(pads.length&&!synced){
          const hits=events.filter(e=>e.k==='D');
          const red=hits.find(e=>e.ball==='R'),blue=hits.find(e=>e.ball==='U');
          if(red&&blue)return {...result(t+.52,blue.t>red.t?'earlyRed':'earlyBlue',red.t>blue.t?red.i:blue.i),diff:Math.abs(blue.t-red.t)};
          return result(t+.52,'noSync',pads.find(i=>!hits.some(e=>e.i===i))??pads[0]);
        }
        const i=a.findIndex((p,i)=>p?.k==='B'&&!bells.has(i));
        return i<0?result(t+.52,null,-1):result(t+.52,'missed',i);
      }
      for(const o of balls){
        if(o.start>t||o.done)continue;
        const next=step(b,o.at,o.out);
        if(next<0)return result(t+.49,'gap',o.at,o.k);
        if(balls.some(q=>q!==o&&!q.done&&q.start<=t&&q.nodes.at(-1)?.i===next&&step(b,next,q.out)===o.at&&!q.air&&!o.air&&!q.nodes.at(-1).skip&&!o.nodes.at(-1).skip))return result(t+.31,'clash',o.at);
        o.at=next;
      }
    }
    return result(90,'loop',balls[0].at);
  }
  function position(b,a,o,time){
    const t=Math.max(0,time-o.start), r=Math.min(Math.floor(t+.5),o.nodes.length-1);
    if(r<0)return {i:o.at,x:o.at%b.w,z:Math.floor(o.at/b.w),h:a[o.at].h,lift:0};
    const node=o.nodes[r], {i,d,k}=node;
    const u=Math.min(t-r,k==='F'?0:1.5);
    let x=i%b.w,z=Math.floor(i/b.w),h=node.h,lift=0;
    if(k==='L'&&u<=.5){
      const theta=(u+.5)*Math.PI/2, f=node.from;
      x+=.5*(dx[f]*(1-Math.sin(theta))+dx[d]*(1-Math.cos(theta)));
      z+=.5*(dz[f]*(1-Math.sin(theta))+dz[d]*(1-Math.cos(theta)));
    }else{
      x+=dx[d]*u; z+=dz[d]*u;
      if(k==='H')h=Math.min(1,Math.max(0,.5+(node.h?u:-u)));
    }
    const jumpTime=node.skip?1+u:k==='J'?u:o.nodes[r-1]?.skip?2+u:-1;
    if(jumpTime>=0&&jumpTime<=1.5)lift=1.18*jumpTime*(1.5-jumpTime);
    if(k==='F'&&t>r)lift=-.105*Math.min(1,4*(t-r))+.08*Math.abs(Math.sin((t-r)*10))*Math.max(0,1-(t-r)*2);
    return {i,x,z,h,lift};
  }
  // Trace only installed channels. Timing and collisions are tested by run().
  function trace(b,a,delay){
    const routes=[];
    for(const k of ['R','U']){
      let i=a.findIndex(p=>p?.k===k);
      if(i<0)continue;
      let d=a[i].d,h=a[i].h,air=false;
      const seen=new Set(),o={k,start:k==='R'?0:delay,nodes:[]};
      for(let beat=0;beat<=90&&i>=0;beat++){
        const p=a[i],from=opp(d);
        if(air){
          o.nodes.push({i,skip:true,d,h});air=false;
        }else{
          if(beat&&(!p||'RU'.includes(p.k)||port(p,from)!==h)){
            if(p&&!'RU'.includes(p.k)&&port(p,from)>=0)o.mismatch={i,from,h};
            break;
          }
          const key=i*4+from;
          if(seen.has(key))break;
          seen.add(key);
          d=beat?outlet(p,from):p.d;h=port(p,d);
          o.nodes.push({i,from,d,h,k:p.k});
          if(p.k==='F')break;
          air=p.k==='J';
        }
        i=step(b,i,d);
      }
      routes.push(o);
    }
    return routes;
  }
  // The two lanes stop at the first real fault. Unlike trace(), they never
  // show a pad hit or a landing beyond a closed gate. Keep the fractional
  // stop position even when the failed crossing is labelled by its beat.
  function impact(trial){
    return ['gap','turn','height','taken','clash','closed'].includes(trial.why);
  }
  function timing(b,a,delay){
    const trial=run(b,a,delay);
    const stop=impact(trial);
    const last=stop?Math.ceil(trial.t):Math.floor(trial.t);
    const beats=Array.from({length:last+1},(_,t)=>{
      const time=Math.min(t,trial.t);
      const lanes=trial.balls.map(ball=>ball.nodes[t-ball.start]);
      const fault=stop&&t===last;
      const ring=trial.events.findLast(e=>e.k==='B'&&e.t<t);
      return {time,lanes,fault,ring};
    });
    let focus=last;
    if(!stop){
      const pad=trial.events.findLast(e=>e.k==='D');
      const meeting=beats.findIndex(({lanes:[r,u]})=>r&&u&&r.i===u.i);
      const gate=trial.events.find(e=>e.k==='G');
      focus=pad?.t??(meeting>=0?meeting:gate?.t??last);
    }
    return {trial,beats,focus};
  }
  function visitBeat({beats,trial,at},i,layer){
    if(i<0)return at;
    for(let j=1;j<=beats.length;j++){
      const index=(at+j)%beats.length,{lanes,fault}=beats[index];
      if(fault&&trial.i===i)return index;
      if(lanes.some(n=>n&&!n.skip&&n.i===i&&(layer<0||n.k==='H'||n.h===layer)))return index;
    }
    return at;
  }
  // The beat target uses the fastest valid launch on this level's example track.
  // The score uses the player's own run, with no real-time or retry penalties.
  for(const b of levels){
    if(b.free)continue;
    const built=b.a.slice();
    for(const [i,p] of b.guide)built[i]=p;
    b.beats=Infinity;
    for(let delay=0;delay<=5;delay++){
      const attempt=run(b,built,delay);
      if(!attempt.why&&Math.floor(attempt.t)<b.beats){
        b.beats=Math.floor(attempt.t);b.delay=delay;
      }
    }
    if(!Number.isFinite(b.beats))throw Error('Missing beat target');
  }
  function score(b,a,trial,assisted){
    if(b.free||trial.why)return null;
    const parts=a.filter(p=>p&&!p.f).length,beats=Math.floor(trial.t);
    const bonus=extra=>Math.max(0,15-5*Math.max(0,extra));
    const values=[60,bonus(parts-b.guide.length),bonus(beats-b.beats),assisted?0:10];
    const points=values.reduce((s,v)=>s+v,0);
    return {parts,beats,values,points,grade:points===100?'S':points>=90?'A':points>=80?'B':'C'};
  }
  // A linked knob advances its own track and the next marked track.
  // Generate a scrambled, already-built board separate from level records.
  function rotatePair(b,a,index){
    const next=a.slice(),n=b.gears.indexOf(index);
    if(n<0)return a;
    for(const i of [index,b.gears[(n+1)%b.gears.length]]){
      const p=a[i];next[i]={...p,d:(p.d+1)%turns(p.k)};
    }
    return next;
  }
  function repair([source,count,mix]){
    const level=levels[source-1],grid=level.a.slice();
    for(const [i,p] of level.guide)grid[i]=p;
    const gears=level.guide.filter(([,p])=>turns(p.k)>1)
      .sort((a,b)=>turns(b[1].k)-turns(a[1].k)).slice(0,count).map(([i])=>i);
    const b={...level,gears,source,free:true,stock:{},tip:'pairRule',guide:[],
      a:grid.map((p,i)=>p&&({...p,f:!gears.includes(i)}))};
    for(const letter of mix)b.a=rotatePair(b,b.a,gears[Number(letter)]);
    return b;
  }
  const repairs=[
    [3,3,'1022'], [4,3,'01'], [7,3,'11'], [8,3,'01'],
    [12,3,'01'], [23,4,'0131'], [31,4,'012'], [14,4,'01'],
    [29,4,'012'], [35,5,'014'], [38,5,'3122'], [40,5,'132']
  ].map(repair);
  return {repairs,rotatePair,levels,dx,dz,step,tile,turns,fit,port,run,position,trace,impact,timing,visitBeat,score};
})();
