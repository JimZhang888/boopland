/* Landscape and character are separate layers. The wire's quadratic is also
   the ground plane for both boots. All distances here are illustration units. */
const RopeArt = (() => {
  'use strict';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const round = n => +n.toFixed(2);
  const translate = (x,y) => 'translate(' + round(x) + ' ' + round(y) + ')';
  const rotate = a => 'rotate(' + round(a) + ')';
  const transform = (node, value) => node.setAttribute('transform', value);
  const degrees = 180 / Math.PI;
  const leftY = 309, rightY = 292;

  const artwork = `
    <defs>
      <linearGradient id="linen">
        <stop stop-color="#81733e"/><stop offset=".52" stop-color="#b9b072"/><stop offset=".85" stop-color="#c8bd7d"/><stop offset="1" stop-color="#9d9159"/>
      </linearGradient>
      <linearGradient id="leather" x2=".25" y2="1">
        <stop stop-color="#9b5329"/><stop offset=".6" stop-color="#be783a"/><stop offset="1" stop-color="#84411e"/>
      </linearGradient>
      <linearGradient id="silk">
        <stop stop-color="#ba4728"/><stop offset=".3" stop-color="#f5754e"/><stop offset=".6" stop-color="#d45333"/><stop offset="1" stop-color="#ff9061"/>
      </linearGradient>
      <pattern id="weave" width="3.1" height="4.7" patternUnits="userSpaceOnUse">
        <path d="M.2 1l.7-.4M1.6 3l1.1-.8M.2 4l.6-.2" stroke="#645120" opacity=".16" stroke-width=".55"/>
      </pattern>
      <g id="boot" stroke="#693e24" stroke-width=".65">
        <path d="M-4-10Q0-9 4-10L5-6Q12-6 12-3Q13-1 9-.6L-4-.5Q-5-2-4-5Z" fill="url(#leather)"/>
        <path d="M-4-2Q7-.8 12-3L12-1.6Q10 .5-4-.4Z" fill="#75452a"/>
        <path d="M-2-8v4q1 1 3 1m1-5 3-.6m-2 2 3-.4M7-5q3 0 3.3 1" fill="none" stroke="#f5be7f"/>
      </g>
      <g id="landing">
        <ellipse cy="12" rx="19" ry="3.5" fill="#906034" opacity=".32"/>
        <path d="M-17 3H18L20 10Q18 14-19 11Z" fill="#c28a4e" stroke="#785639"/>
        <path d="M-17 3L-11-.5H13L18 3Z" fill="#ffdb91" stroke="#92683e"/>
        <path d="M-13 6L-6 6M8 7H15" stroke="#ffe1ab" stroke-width="1.4" stroke-linecap="round"/>
        <circle cx="-12" cy="8" r="1.3" fill="#785639"/><circle cx="12" cy="8" r="1.3" fill="#785639"/>
      </g>
      <g id="anchor" stroke="#725236" stroke-width="1">
        <path d="M-3 12L-2-5H2L3 12Z" fill="#aa7341"/>
        <ellipse cy="12" rx="5" ry="1.5" fill="#946f40"/>
        <path d="M-1-4v14" stroke="#ecbb74"/>
        <path d="M-4-1L4-2M-4 1L4 0M-4 3L4 2" stroke-width="2" stroke="#745939"/>
        <path d="M-4-1L4-2M-4 1L4 0M-4 3L4 2" stroke-width=".75" stroke="#efc477"/>
      </g>
      <path id="swift" d="M-18-7Q-8-6-2 0Q5-7 17-6Q6-4 1 3l-2 4-1-4Q-7-3-18-7Z" fill="#766451"/>
      <g id="leaf" stroke="#677341" stroke-width="1.2">
        <path d="M-10 3Q-4-7 11-3Q3 6-10 3Z" fill="#b6bb69"/>
        <path d="M-14 4L4-1"/>
      </g>
    </defs>
    <g id="rain" stroke="#639298" stroke-width="1.8" opacity=".56"></g>
    <g id="gust" fill="none" stroke="#467a71" opacity=".93">
      <path d="M-151 5Q-41-9-23 0M-77 9q27-4 37-3M-30 37q32 5 65-3t26-17c-8-7-19 8 4 10l36-2" stroke-width="1.6"/>
      <use href="#leaf"/>
      <image x="37" y="-46" width="68" height="68" href="leaves.webp"/>
      <use href="#leaf" transform="translate(118 23) rotate(33) scale(.78)"/>
    </g>
    <g id="roofs">
      <g id="departure"><image href="terrace.webp"/><use href="#landing"/><use href="#anchor"/></g>
      <g id="arrival">
        <image href="terrace.webp" transform="scale(-1 1)"/>
        <use href="#landing"/>
        <use href="#anchor"/>
        <g id="flag" stroke="#855431" stroke-width="1.2">
          <ellipse cx="2" cy="10" rx="10" ry="2.2" fill="#916039" stroke="none" opacity=".3"/>
          <path d="M-2.4 10L-1.7-85H1.6L2 10Z" fill="#bd8144"/>
          <path d="M-.7 8L-.5-82" stroke="#f6cb88"/>
          <circle cy="-86" r="4.4" fill="#e8a451"/>
          <circle cx="-1.5" cy="-87.5" r="1.4" fill="#ffe7b0" stroke="none"/>
          <g id="cloth" stroke="#b14d2e">
            <path fill="url(#silk)" />
            <path d="M3 3V16M6 4Q13 2 19 5" stroke="#ffc590" stroke-dasharray="2 2" fill="none"/>
          </g>
          <path d="M-3-79h6M-3-62h6M-4 4l8-1M-4 7l8-1" stroke="#694726" stroke-width="2"/>
        </g>
      </g>
    </g>
    <g id="wire" fill="none">
      <path stroke="#fff2d0" stroke-width="6" opacity=".62"/>
      <path stroke="#654326" stroke-width="4.6"/>
      <path stroke="#c78d45" stroke-width="2.8"/>
      <path stroke="#ffe1a9" stroke-width="1.35" stroke-dasharray="3.4 2.2" transform="translate(0 -.65)"/>
    </g>
    <g id="loads"></g>
    <g id="walker">
      <g id="rear" stroke="#695b34" stroke-width=".72"></g>
      <g id="front" stroke="#695b34" stroke-width=".72"></g>
      <image id="torso" x="-71.5" y="-98.5" width="147.8" height="106.4" href="walker.webp"/>
      <g id="staff" stroke="#715136">
        <path d="M-48 2Q33-3 119 1" fill="none" stroke-width="4.2"/>
        <path d="M-48 1.5Q33-3.6 119 .5" fill="none" stroke="#e3b471" stroke-width="2.6"/>
        <path d="M-39 .8L-15-.4M14-1.2L66-1.8M72-1.6L108-.7" fill="none" stroke="#fff1b0" stroke-width=".8"/>
        <path d="M-50-1h8v6h-8zM113-2h8v6h-8z" fill="#a85432"/>
        <path d="M-47 0v4M116-1v4M-5-2l1 4m2-4 1 4M1-2l1 4M4-2l1 4" stroke="#ffe4aa"/>
        <path d="M-4-1q0 4 2 3l1-3q0 5 2 3l1-3q0 4 2 2l1-2" fill="#f9bf7e" stroke="#ae6138" stroke-width=".65"/>
        <g id="tassel"><path d="M0 0q-5 8-3 15l3-2 3 2Q6 9 0 0" fill="#d96842" stroke="#97412c" stroke-width=".9"/><path d="M-1 6v6M1 8v3" stroke="#f6ac6f"/><circle cy="4" r="2.2" fill="#f6c87a"/></g>
      </g>
      <path id="wobble" fill="none" stroke="#b44327" stroke-width="2"
        d="M-25-9q-6-4-6-11m0 15q-7-4-8-11M26-9q6-4 6-11m0 15q7-4 8-11"/>
    </g>`;

  const leg = `
    <path fill="#f2c083"/>
    <path fill="url(#linen)"/>
    <path fill="url(#weave)" stroke="none"/>
    <g>
      <path d="M-8-3L8-3.5 8 1Q1 2-8 1Z" fill="#cabe83"/>
      <path d="M-6-1l12-.6" stroke="#f0ddab" stroke-dasharray="2 1"/>
    </g>
    <use href="#boot"/>
    <path fill="none" stroke="#81753e" opacity=".62"/>
    <path fill="none" stroke="#f8e2a6" opacity=".68"/>`;

  // Solve the knee from the hip and ankle. The supporting foot stays on
  // the cable as the torso tilts; the opposite knee leads each step.
  function bend(parts, hipX, hipY, footX, footY, pitch) {
    const ankle = footY - 7;
    const dx = footX - hipX, dy = ankle - hipY;
    const length = Math.hypot(dx, dy);
    const flex = Math.sqrt(Math.max(0, 19.5 ** 2 - length ** 2 / 4)) / length;
    const kneeX = hipX + dx/2 + dy * flex, kneeY = hipY + dy/2 - dx * flex;
    const x = kneeX * .55 + footX * .45, y = kneeY * .55 + ankle * .45;
    const d = `M${hipX-9} ${hipY-6} Q${hipX-11} ${hipY+4} ${kneeX-8} ${kneeY+2}
      L${x-7} ${y} q6 2 14 0 L${kneeX+8} ${kneeY} Q${kneeX+10} ${kneeY-6} ${hipX+8} ${hipY-5}Z`;
    parts[0].setAttribute('d', `M${x-4.5} ${y-3}L${footX-3.2} ${ankle}h6.4L${x+4.5} ${y-3}Z`);
    parts[1].setAttribute('d',d);
    parts[2].setAttribute('d',d);
    transform(parts[3], translate(x,y) + rotate(Math.atan2(kneeX-footX, ankle-kneeY)*degrees*.65));
    transform(parts[4], translate(footX,footY) + rotate(pitch));
    parts[5].setAttribute('d', `M${hipX-7} ${hipY+3}q4 3 10 -1m-10 3 6 1M${kneeX-6} ${kneeY}l7 -2 -5 4`);
    parts[6].setAttribute('d', `M${kneeX-5} ${kneeY+3}l7 -2m-4 4 6 -2`);
  }

  function pose(nodes,s,scale,x,y,slope,fall) {
    const phase = s.distance * Math.PI * 1.12 - .72;
    const planted=Math.min(1,s.plant*4);
    const reach = Math.cos(phase)*(1-planted)+(s.stride?.25:0);
    const lift = Math.sin(phase)*(1-planted);
    const first = Math.max(0, 1 - s.distance * 2);
    const angle = s.angle * (1 + .35 * fall);
    const hipX = 29 * Math.sin(angle / degrees);
    const glide = s.trick ? Math.sin(Math.PI*s.trick/1.35) : 0;
    const hipY = -49 + planted*7 + s.brace*12 - 1.4*glide + 2 * reach ** 2 + 6 * (1 - Math.cos(angle / degrees));
    const pitch = Math.atan(slope)*degrees;
    for (const side of [-1,1]) {
      const swing = Math.max(0, -side * lift);
      const step = (side * (reach * (s.stride?19:14)+planted*8) + (side === 1 ? first * 13 : 0))*(1-glide) + (side===1?-34:2)*glide;
      const rise = (swing * 12 + (side === 1 ? first * 9 : 0))*(1-glide)+(side===1?26:0)*glide;
      bend(side === 1 ? nodes.rear.children : nodes.front.children,
        hipX + side*3, hipY+2, step-3, (step-3)*slope - rise, pitch - swing*reach*side*24 - first*rise);
    }
    const lean=angle*1.1+(s.stride?10:0)+1.5*lift+glide*11;
    const body=translate(hipX,hipY)+rotate(lean);
    transform(nodes.torso, body);
    transform(nodes.staff,body+translate(-39,-14)+rotate(s.pole-lean+glide*6));
    transform(nodes.tassel,translate(118,3)+rotate(-s.pole+7*Math.sin(phase)+9*s.weight));
    transform(nodes.walker, translate(x + Math.sign(angle)*fall*24, y + fall*101) + 'scale('+scale+')');
    nodes.wobble.style.display = Math.abs(angle) >= RopeWalk.warning && s.status === 'walking' ? '' : 'none';
  }

  function flyFlag(cloth, wind, time, rise) {
    const slack = !wind.direction;
    const tip = slack ? 22 : 34+wind.strength*.53;
    const wave = wind.phase === 'gust' && !motion.matches ? Math.sin(12*time) * 5 : 0;
    transform(cloth, translate(0,-80-rise)+'scale('+(wind.direction || -1)+' 1)' + rotate(slack ? 58 : wind.in ? wind.in*9 : 0));
    cloth.firstElementChild.setAttribute('d',
      `M0 1C17 -4 26 ${10+wave} ${tip} ${wave}l-9 10 8 8C26 ${29+wave} 14 15 0 20Z`);
  }

  // The hanging weights are pinned to the very same curve as the boots.
  const lantern=`
    <path d="M-6 18Q0 7 6 18" fill="none"/>
    <path d="M0 42v10m-2-4-1 8m5-8 1 8m-3-8v10" stroke="#b25435" stroke-width="1.7"/>
    <rect x="-7" y="16" width="14" height="30" rx="2" fill="#a16d37"/>
    <path class="paper" d="M-6 18C-21 21-19 40-6 43H6C20 40 21 21 6 18Z" fill="#ed8358"/>
    <path d="M-5 18Q-14 30-5 43M5 18Q14 30 5 43M0 18v25" fill="none" stroke="#a75832" opacity=".72"/>
    <path d="M-7 19Q0 21 7 19M-7 42Q0 40 7 42M-12 26l2-3" stroke="#ffe5a1" fill="none"/>
    <path d="M0 24l5 6-5 6-5-6Z" fill="#ffedab" stroke="#854729"/>`;
  const fish=`
    <path d="M-13 26L0 12L12 26" fill="none"/>
    <path class="paper" d="M-13 25Q-6 14 12 24L21 18 18 27 21 34 10 30Q-7 38-13 30Z" fill="#72b9a7"/>
    <path d="M-4 20Q1 25-4 33M1 22q5 3 0 5 5 2 0 4m6-8q4 3 0 6" fill="none"/>
    <circle cx="-8" cy="25" r="3" fill="#fff0be"/><circle cx="-9" cy="25" r="1"/>
    <path d="M5 23l5 2m-5 2 5 1m-5 1 4 1" stroke="#fbf2be"/>
    <path d="M-9 44H11M-2 37l-8 7 8 7" stroke="#346458" stroke-width="3.6" fill="none"/>`;
  function mount(el) {
    el.innerHTML = artwork;
    const nodes = Object.fromEntries([...el.querySelectorAll('[id]')].map(node=>[node.id,node]));
    nodes.front.innerHTML = nodes.rear.innerHTML = leg;
    let w=0, route=null,lastWind='',scale,short;
    nodes.rain.innerHTML=Array.from({length:48},()=>'<path d="M0 0l-3 15"/>').join('');
    function prepare(r){
      route=r;
      nodes.loads.innerHTML=r.loads.map(m=>`<g stroke="#714a2d" stroke-width="1.3">
        <path d="M0 0v14M-4-3l1 6m3-6 1 6m2-6 1 6" stroke-width="2"/>
        ${m.side?fish:lantern}
        <path class="spark" d="M-17 14l-5-5M15 15l6-4M-21 38l-5 4M20 37l6 3" stroke="#ba6c2e" stroke-width="2"/>
      </g>`).join('');
    }
    function resize(width,height) {
      short=innerHeight<=540;
      w = 500 * width / Math.max(1,height);
      el.setAttribute('viewBox','0 0 '+w+' 500');
      const size = Math.max(340, w * .323);
      const clearance = (width <= 720 && height > 300 ? 110 : height < 300 ? 35 : 64) * 500 / Math.max(height,1);
      scale = Math.min(1.50,w/300,Math.max(.92,(rightY-clearance-8)/146));
      for (const ledge of [nodes.departure,nodes.arrival]) {
        const house = ledge.firstElementChild;
        house.setAttribute('width',size);
        house.setAttribute('height',size);
        house.setAttribute('x',-size*.922);
        house.setAttribute('y',10-size*.19);
      }
    }

    function draw(s,wind,mode,fall=0) {
      if (!w) return;
      if(route!==s.route)prepare(s.route);
      const p=s.distance/s.route.length;
      const from=Math.max(.27*w,92*scale);
      const to=Math.min(.665*w,w-99*scale);
      const span=w*.815-from;
      const start=from+(to-from-span)*p,end=start+span;
      const offset=Math.min(.12,13.5*scale/span);
      const foot=p+(1-p)*offset;
      const spring=motion.matches?0:2*Math.sin(s.distance*7)+s.bounce*9*Math.sin(17*s.bounce);
      const sag=Math.min(short?34:44,span*.115)+spring+3*s.brace+4*s.plant;
      const yAt=u=>leftY+(rightY-leftY)*u+4*sag*u*(1-u);
      const x=start+span*foot,y=yAt(foot);
      const slope=(rightY-leftY+4*sag*(1-2*foot))/span;
      const wire=`M${start} ${leftY}q${span/2} ${(rightY-leftY)/2+2*sag} ${span} ${rightY-leftY}`;
      for(const path of nodes.wire.children)path.setAttribute('d',wire);
      transform(nodes.departure,translate(start,leftY));
      transform(nodes.arrival,translate(end,rightY));
      const size=Math.min(short?1.75:1.15,w/425);
      s.route.loads.forEach((m,i)=>{
        const node=nodes.loads.children[i],hit=s.marks[i];
        // On narrow screens distant ornaments would fuse into a single mass.
        const far=w<640&&Math.abs(i-s.passed)>2;
        if(far){node.style.display='none';return;}
        if(node.style.display)node.style.display='';
        const f=offset+(1-offset)*m.at/s.route.length;
        const swing=Math.sin(s.time*3+i)*7-wind.force*.19+(s.passed===i+1?s.bounce*25*Math.sin(s.bounce*11):0);
        const focused=i===s.passed;
        const factor=size*(focused?1:Math.min(.82,span/s.route.length*5/(42*size)));
        transform(node,translate(start+span*f,yAt(f))+rotate(swing)+'scale('+(m.side===1?-factor:factor)+' '+factor+')');
        const status=hit?'hit':hit===false?'missed':focused?'active':'waiting';
        if(node.getAttribute('class')!==status)node.setAttribute('class',status);
      });
      const rainy=wind.rain&&wind.phase==='gust';
      nodes.rain.style.display=rainy?'':'none';
      if(rainy){
        const clock=motion.matches?0:s.time;
        for(let i=0;i<nodes.rain.children.length;i++){
          transform(nodes.rain.children[i],translate(w*((i*.618+clock*.09*wind.direction+10)%1),(i*83+clock*370)%510-15)+rotate(-12-13*wind.direction));
        }
      }
      const flagScale = Math.max(.64, Math.min(1.13,w/490));
      const pole = Math.min(88*flagScale, w-end-70*flagScale);
      const rise=Math.max(0,Math.min(70,(680-w)*.23));
      nodes.flag.children[1].setAttribute('d','M-2.4 10L-1.7-'+(85+rise)+'H1.6L2 10Z');
      transform(nodes.flag,translate(pole,10*(1-flagScale))+'scale('+flagScale+')');
      for(const node of Array.from(nodes.flag.children).slice(3,5))
        transform(node,translate(0,-rise));
      const windKey = rise+'/'+wind.direction + '/' + (wind.direction ? Math.floor(15*s.time) : '');
      if (lastWind !== windKey) {
        flyFlag(nodes.cloth,wind,s.time,rise);
        lastWind=windKey;
      }


      // Use crossing time so a pause freezes the leaves along with the flag.
      const gusting = wind.phase === 'gust' && !motion.matches;
      nodes.gust.style.display = gusting ? '' : 'none';
      if (gusting) {
        const drift = (s.time * .86) % 1;
        const size = Math.min(1,w/700);
        const offset = (w+310*size) * (drift-.5);
        transform(nodes.gust, translate(w/2+wind.direction*offset,213+20*Math.sin(8*drift))
          + 'scale('+wind.direction*size+' '+size+')' + rotate(12*Math.sin(6*drift)));
      }
      pose(nodes,s,scale,x,y,slope,fall);
    }
    return {resize,draw};
  }

  return {mount};
})();
