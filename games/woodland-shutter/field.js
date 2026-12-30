/* All coordinates are in camera units. Photos store only numeric exposure
   parameters so even file:// can reproduce a print after a resize or reload. */
(function (root) {
  'use strict';
  const birds = [
    ['robin','rustle',.43,.53,1], ['kingfisher','leaves',.66,.40,-1],
    ['woodpecker','chips',.34,.46,-1], ['wagtail','tracks',.54,.60,1],
    ['nuthatch','leaves',.67,.44,1], ['bluetit','rustle',.46,.39,1],
    ['mallard','ripple',.40,.55,1], ['mandarin','ripple',.64,.47,-1],
    ['coot','ripple',.37,.57,1], ['egret','tracks',.57,.55,-1],
    ['avocet','tracks',.47,.48,1], ['swan','ripple',.65,.57,-1],
    ['goldfinch','rustle',.36,.56,1], ['waxwing','fruit',.63,.52,-1],
    ['bullfinch','rustle',.43,.40,1], ['jay','fruit',.61,.58,-1],
    ['hoopoe','tracks',.39,.57,1], ['owl','leaves',.58,.44,-1]
  ].map(([id,cue,x,y,face])=>({id,cue,x,y,face}));
  // Each itinerary starts with its cover assignment. Rare visitors each have
  // one guaranteed itinerary. Morning at the creek preserves the original six.
  const routes = [
    [0,1,2,3,4,5], [2,5,12,15,4,3], [4,0,3,13,14,5],
    [9,6,7,8,10,3], [8,10,6,1,9,3], [11,7,8,6,10,9],
    [12,0,5,13,14,15], [16,15,14,12,2,5], [17,0,13,14,15,16]
  ];
  const rare = [11,17];
  const clamp = (n, low = 0, high = 1) => Math.max(low, Math.min(high, n));
  const cueEnd = 2.1, visitEnd = 11.6;
  const frame = { w: 154, h: 108 };
  function world(width, height) {
    const scale = Math.min(width/245, height/173, Math.sqrt(width*height)/265);
    return {w:width/scale,h:height/scale,scale};
  }
  function fieldView(state,view){
    return {...view, route:state.route, drift:state.drift};
  }
  function anchor(index, view) {
    const b = birds[index], drift=view.drift||0;
    return { x: clamp((b.x+drift*.08)*view.w, 102, view.w-102),
      y:clamp((b.y-drift*.08)*view.h,66,view.h-(index===1?104:63)) };
  }
  function leaves(index, view) {
    const a = anchor(index, view), d = birds[index].face;
    return [[-59, -7, 19, 11, -.36], [-47, -1, 15, 10, .27], [-66, 5, 16, 9, .14]].map(([x,y,rx,ry,angle]) =>
      ({ x: a.x + x * d, y: a.y + y, rx, ry, angle: angle * d }));
  }
  function pose(index, time, view) {
    if (time < cueEnd || time >= 11.1) return null;
    const a = anchor(index, view), d = birds[index].face;
    const arrival = clamp((time - cueEnd) / 1.45), departure = clamp((time - 9.7) / 1.4);

    const period = (view.route||0)%3;
    const start = 4.15 + (index%3)*.17;
    const beat = (time - start + 3.5) % 3.5;
    const span = (rare.includes(index)?1.42:1.75) - period*.12;
    const moment = time>=start && beat<span && time<9.7;
    const wave = moment ? Math.sin(Math.PI*beat/span) : 0;
    const ready = beat > 2.76 && time<9;
    const tilt = ready ? Math.sin((beat-2.76)*Math.PI/.74) : 0;
    let x = a.x+d*(-58*(1-arrival)+63*departure);
    let y = a.y-(time<3?1.5:.52)*Math.sin(time*2)-departure*42;
    let angle = .08*tilt, wing=0, tail=0, beak=0;
    const flutter = Math.sin(beat*17);
    const swim = index>=6 && index<=11 && index!==9 && index!==10;
    if(swim) x+=d*(time-5)*(period+1)*2;
    switch (birds[index].id) {
      case 'robin': angle-=.055*wave; beak=wave; y+=wave; break;
      case 'kingfisher': x+=d*24*wave; y+=48*wave; angle+=.92*wave; wing=wave; break;
      case 'woodpecker': angle+=-.97+.25*wave*Math.sin(beat*22); x+=d*wave*(4+4*Math.cos(beat*22)); break;
      case 'wagtail': x+=11*Math.sin(time*1.1); tail=.60*wave*Math.sin(beat*12); break;
      case 'nuthatch': y+=wave*28; angle+=.98+.37*wave; break;
      case 'bluetit': angle+=-.15-2.84*wave; y+=25*wave; break;
      case 'mallard': y-=wave*(10+flutter*3); angle-=wave*.1; break;
      case 'mandarin': angle+=.21*wave*flutter; break;
      case 'coot': x+=d*wave*41; y-=wave*(9+5*flutter); break;
      case 'egret': x+=d*14*wave; y+=6*wave; angle+=.12*wave; break;
      case 'avocet': x+=d*wave*15*Math.sin(beat*6); angle+=.14*wave; break;
      case 'swan': x+=d*wave*15; y-=wave*5; break;
      case 'goldfinch': y-=wave*(32+4*flutter); x+=d*wave*14; break;
      case 'waxwing': angle-=wave*.21; y-=wave*3; break;
      case 'bullfinch': angle+=.26*wave; x+=d*wave*9; break;
      case 'jay': x+=d*wave*21; y-=Math.abs(Math.sin(beat*6))*wave*13; break;
      case 'hoopoe': angle-=.14*wave; y-=wave*3; break;
      case 'owl': angle+=wave*.16*Math.sin(beat*4); break;
    }
    return {index,x,y,angle,face:d,wing:Math.max(wing,departure),tail,beak,moment,ready,wave,swim};
  }
  function aimAt(state, x, y, view) {
    state.aim.x = clamp(x, frame.w / 2, view.w - frame.w / 2) / view.w;
    state.aim.y = clamp(y, frame.h / 2, view.h - frame.h / 2) / view.h;
  }
  function viewfinder(state, view) {
    return { x: clamp(state.aim.x * view.w, frame.w/2, view.w - frame.w/2),
      y: clamp(state.aim.y * view.h, frame.h/2, view.h - frame.h/2), ...frame };
  }
  function insideLeaf(x, y, leaf) {
    const dx = x - leaf.x, dy = y - leaf.y, c = Math.cos(leaf.angle), s = Math.sin(leaf.angle);
    return ((dx*c + dy*s) / leaf.rx) ** 2 + ((dy*c - dx*s) / leaf.ry) ** 2 <= 1;
  }
  // Sample the torso in bird-local space, then rotate it exactly as in the illustration.
  const body = [];
  for (let y = -12; y <= 12; y += 3) {
    for (let x = -18; x <= 18; x += 3) if ((x/19)**2 + (y/13)**2 <= 1) body.push([x,y]);
  }
  function coverage(bird, camera, foliage) {
    if (!bird) return 0;
    const c = Math.cos(bird.angle), s = Math.sin(bird.angle);
    let seen = 0;
    for (const [dx,dy] of body) {
      const x = bird.x + bird.face * (dx*c - dy*s), y = bird.y + dx*s + dy*c;
      if (Math.abs(x-camera.x) <= camera.w/2 && Math.abs(y-camera.y) <= camera.h/2 &&
          !foliage.some(leaf => insideLeaf(x,y,leaf))) seen++;
    }
    return seen / body.length;
  }
  function score(bird, camera, focus, foliage) {
    const visible = coverage(bird,camera,foliage);
    if (!visible) return { index: null, position: 0, clarity: 0, action: 0, total: 0, visible: 0 };

    // A centred portrait and a composition with space in front are both
    // valid. Leaving room *behind* the bird does not earn the thirds bonus.
    const dx=(camera.x-bird.x)*bird.face, dy=camera.y-bird.y;
    const lead=dx>camera.w/12;
    const distance=Math.hypot((dx-(lead?camera.w/6:0))/(camera.w/2),dy/(camera.h/2));
    const position = Math.round(40 * clamp(1 - distance * .78) * visible);
    const clarity = Math.round(40 * clamp(focus) * visible);
    const action = Math.round((bird.moment ? 20 : 0) * visible);
    return { index: bird.index, position, clarity, action, lead, total: position + clarity + action, visible };
  }
  function shuffled(pool, random) {
    for (let i=pool.length-1; i>0; i--) {
      const j = Math.floor(random()*(i+1));
      [pool[i],pool[j]] = [pool[j],pool[i]];
    }
    return pool;
  }

  function outing(random=Math.random, remix=false, route=0, target=null) {
    const [first,...rest]=routes[route];
    const pool=target===null && remix ? shuffled([...routes[route]],random) :
      [target??first,...shuffled(routes[route].filter(i=>i!==(target??first)),random)];
    return {film:6, shots:[], aim:{x:birds[pool[0]].x,y:birds[pool[0]].y}, time:0,
      route, order:pool, visit:0, drift:remix?random()*2-1:0, focus:0, focusing:false, panning:false, random};
  }
  function current(s){ return s.order[s.visit]; }
  function next(s) {
    if(!s.film)return;
    const last=current(s);
    s.visit=(s.visit+1)%6;
    if(!s.visit) {
      shuffled(s.order,s.random);
      if(s.order[0]===last)[s.order[0],s.order[1]]=[s.order[1],s.order[0]];
    }
    s.drift=s.random()*2-1;
    s.focus=0;s.focusing=false;s.panning=false;s.time=0;
  }
  function pan(s,view){
    const b=pose(current(s),s.time,fieldView(s,view)),c=viewfinder(s,view);
    s.panning=!!(!s.panning && s.film && s.focusing && s.focus>=.995 && b &&
      Math.abs(b.x-c.x)<c.w*.42 && Math.abs(b.y-c.y)<c.h*.42);
    return s.panning;
  }
  function tick(s,dt,view) {
    if (!s.film) return;
    const start=s.panning && pose(current(s),s.time,fieldView(s,view));
    let time=s.time+dt;
    while(time>=visitEnd){ time-=visitEnd; next(s); }
    s.time=time;
    const b=pose(current(s),time,fieldView(s,view));
    // Move by the bird's displacement, never snap a poor composition to centre.
    if(s.panning && start && b){
      const c=viewfinder(s,view);
      aimAt(s,c.x+b.x-start.x,c.y+b.y-start.y,view);
    }
    const cam=viewfinder(s,view);
    const tracking=b && Math.abs(b.x-cam.x)<cam.w*.42 && Math.abs(b.y-cam.y)<cam.h*.42;
    if(!tracking)s.panning=false;
    if(s.focusing && tracking)s.focus=clamp(s.focus+dt/.8);
    else s.focus=clamp(s.focus-dt*2.8);
  }
  function expose({i,time,focus,camera,view}) {
    return {i,time,focus,camera,view,...score(pose(i,time,view),camera,focus,leaves(i,view))};
  }
  function shoot(s,view) {
    if (!s.film)return null;
    const {w,h}=view;
    const shot=expose({i:current(s),time:s.time,focus:s.focus,camera:viewfinder(s,view),view:fieldView(s,{w,h})});
    s.panning=false;
    s.shots.push(shot);s.film--;
    return shot;
  }
  function daily(now=new Date()){
    const day=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000;
    const route=(day*5)%9;
    return {day,route,target:routes[route][Math.floor(day/9)%6]};
  }
  function brief(route,day=null) {
    const phase=route%3, site=Math.floor(route/3);
    return { target:day?.target??routes[route][0], variety:day?4:3+phase,
      style:day?day.day%3:site, count:day?2:1+phase, min:day?85:75+phase*5 };
  }
  function progress(shots,goal) {
    const unique=list=>new Set(list.map(s=>s.index)).size;
    const recorded=unique(shots.filter(s=>s.total>=40));
    const action=shots.some(s=>s.index===goal.target && s.action===20 && s.total>=goal.min);
    const good=shots.filter(s=>s.total>=goal.min && s.position>=35);
    const center=unique(good.filter(s=>!s.lead)),lead=unique(good.filter(s=>s.lead));
    const style=goal.style===2 ? Number(center>0)+Number(lead>0) : goal.style===1?lead:center;
    return [[recorded,goal.variety],[Number(action),1],[style,goal.style===2?2:goal.count]];
  }
  function stars(shots,goal){return progress(shots,goal).filter(([n,max])=>n>=max).length;}
  const api = {birds,routes,rare,frame,world,fieldView,anchor,leaves,pose,aimAt,viewfinder,coverage,score,
    outing,current,pan,tick,next,shoot,expose,cueEnd,visitEnd,daily,brief,progress,stars};
  if(typeof module==='object' && module.exports)module.exports=api;
  else root.WoodlandField=api;
})(globalThis);
