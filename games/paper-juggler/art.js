/* The stage is printed in layers so the cut-paper joints can move independently. */
const PaperTheatre = (() => {
  const ink = '#51463a', red = '#be6247', cream = '#f9eed6', gold = '#c6a46c', blue = '#4f8477';
  const defs = `<defs>
    <pattern id="fibers" width="31" height="27" patternUnits="userSpaceOnUse">
      <path d="m2 7 2-.4m8 11 1.4.3m11-14 2 .4m-5 18 2 .2m-16 1 .8-.2" stroke="#756751" stroke-width=".65" opacity=".26"/>
    </pattern>
    <pattern id="shade" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(27)">
      <path d="M0 0v6" stroke="#4b4036" stroke-width="1" opacity=".24"/>
    </pattern>
    <pattern id="cloth" width="5" height="11" patternUnits="userSpaceOnUse">
      <path d="m1 1 .2 5m2 3 .4 1" stroke="#ead9b7" stroke-width=".75" opacity=".36"/>
    </pattern>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
    <path id="spark" d="M0-11 2-2 9 0 2 2 0 11-2 2-9 0-2-2Z"/>
    <g id="bell" stroke="${ink}" stroke-width="1.5" fill="${gold}">
      <path d="M0-4c-5 0-8 5-6 9 2 5 8 5 11 1C8 2 5-3 0-4Z"/>
      <path d="M-4 2q4 3 9-1M1 5l1 3" fill="none"/><circle cx="-2" cy="0" r="1.5" fill="#ede0b6" stroke="none"/>
    </g>
    <g id="doll" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
      <image x="-106" y="-134" width="212" height="243" preserveAspectRatio="xMidYMid meet" href="./jester.webp" pointer-events="none"/>
    </g>
    <linearGradient id="sleeveWash" x2="0" y2="1">
      <stop stop-color="#fff4ce" stop-opacity=".38"/><stop offset=".48" stop-color="#fff4ce" stop-opacity="0"/>
      <stop offset="1" stop-color="#6b3424" stop-opacity=".38"/>
    </linearGradient>
    <linearGradient id="gloveWash" x1=".2" x2=".65" y2="1">
      <stop stop-color="#fff8dd"/><stop offset=".63" stop-color="#fbe7bc"/><stop offset="1" stop-color="#dbb786"/>
    </linearGradient>
    <radialGradient id="ballWash" cx=".32" cy=".22" r=".8">
      <stop stop-color="#fff6d6" stop-opacity=".56"/><stop offset=".54" stop-color="#fff9ec" stop-opacity="0"/>
      <stop offset="1" stop-color="#76331e" stop-opacity=".32"/>
    </radialGradient>
    <g id="hand" stroke="#775537" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-11 21Q-12 14-19 10L-28 0C-32-6-28-9-24-6L-16 1L-22-11Q-23-17-18-15L-10-4L-13-15C-14-21-8-22-6-17L-2-5L-2-14C-1-19 4-18 5-13L7-1L13-6C20-10 22-5 18-1L13 6Q11 12 6 16L7 21Z" fill="url(#gloveWash)"/>
      <path d="M-24-3L-14 7Q-8 11-3 12L5 11L3 17L-10 19Q-10 13-18 10Z" fill="#c99665" stroke="none" opacity=".32"/>
      <path d="M-9 1Q-6 5-3 5M-1 10Q0 5 7 2M-9 13L-3 15M-5-2L-3 1" stroke-width=".75" fill="none"/>
      <path d="M-15 16Q-6 19 10 15L14 26Q12 29 9 27Q6 31 3 28Q-1 32-4 29Q-9 32-11 28Q-16 29-17 26Z" fill="url(#gloveWash)"/>
      <path d="M-11 26L-10 21M-5 22L-4 27M1 21L3 26M7 19L9 25" stroke="#b18a5e" fill="none"/>
      <path d="M-14 16Q-1 18 10 14L11 18Q-1 22-15 20Z" fill="#dea84d"/>
    </g>
    <clipPath id="ballClip"><circle r="16"/></clipPath>
    <g id="orb0"><circle r="16" fill="${red}"/>
      <g fill="${cream}" clip-path="url(#ballClip)" transform="rotate(25)">
        <path d="M-17-10q18 8 34-2v5Q0 4-17-5Zm0 12Q1 11 17 0v5Q1 17-17 8Z"/>
      </g><circle r="16" fill="url(#ballWash)" stroke="#6b4836" stroke-width="1.2"/>
      <path d="M-12-5q2-6 7-8m12 25 3-3" fill="none" stroke="${ink}" stroke-width=".9"/></g>
    <g id="orb1"><circle r="16" fill="${blue}"/><g fill="${cream}" clip-path="url(#ballClip)">
      <path d="m-20-1 7-9 7 9-7 8Zm14 0 7-9 7 9-7 8Zm14 0 7-9 7 9-7 8ZM-6-18l7-9 7 9-7 8Zm0 34 7-9 7 9-7 8Z"/>
      </g><circle r="16" fill="url(#ballWash)" stroke="#6b4836" stroke-width="1.2"/></g>
    <g id="orb2"><image href="./piece.webp" x="-18.5" y="-18.5" width="37" height="37" pointer-events="none"/></g>
    <g id="drape" stroke="${ink}" stroke-width="1.2" stroke-linejoin="round">
      <path d="M-1-2 151-2q-13 43-40 64-32 28-74 57-4 13 3 31 9 24 12 75-12 1-17-13-4 14-13 11-9-3-13-17l-10 7Z" fill="${red}"/>
      <path d="M-1-2 151-2q-13 43-40 64-32 28-74 57-4 13 3 31 9 24 12 75-12 1-17-13-4 14-13 11-9-3-13-17l-10 7Z" fill="url(#cloth)" stroke="none"/>
      <path d="M5-3q3 64 24 118M28-2q6 52 5 103M50 0q1 53-16 112M97-3q-9 40-55 100m67-79Q89 59 46 92M141 3q-36 63-85 92m-24 32q-13 31-9 83m11-77q-1 38 10 74m-24-72q-9 21-11 51" fill="none" stroke="#713f39"/>
      <path d="M67-3q-2 51-26 97Q63 52 77-3Zm-43 141q-5 37-1 74l5 2q-4-34-1-71Z" fill="url(#shade)" stroke="none"/>
      <path d="M-1 122q17-2 34-11l4 7Q18 130-1 131Z" fill="${gold}"/>
      <path d="M34 117q17 4 16 20m-1-6 0 9" fill="none" stroke="#856b38" stroke-width="2"/>
      <path d="m48 139-4 12q5 4 11-1l-5-12Z" fill="${gold}"/>
    </g>
  </defs>`;
  const use = (id, transform='') => `<use href="#${id}" transform="${transform}"/>`;
  const f = n => Number(n.toFixed(2));

  function layout(w,h) {
    const x = w * (w/h < 1.15 ? .19 : .235);
    const s = Math.min(h / 445, w / 445);
    return { w, h, x, span:w-2*x, cx:w/2, base:.952*h, s, radius:Math.max(7, Math.min(w*.032, h*.043)), handScale:Math.min(h/335,w/410) };
  }

  function arm(L,side) {
    const sign=side?1:-1, {w,h,cx,s,base,handScale}=L;
    const palm=side?w-L.x:L.x;
    // Start inside the puff sleeve. The hand stays on the catch axis at every aspect ratio.
    const sx=cx+sign*61*s, sy=base-41*s;
    const wx=palm+sign*2*handScale, wy=h*.813+20*handScale;
    const ex=wx-sign*Math.min(Math.abs(wx-sx)*.41,h*.19), ey=base-h*.029;
    const width=Math.min(s*16,w*.034);
    function sleeve(ax,ay,bx,by,size,color) {
      const length=Math.hypot(bx-ax,by-ay), angle=Math.atan2(by-ay,bx-ax)*180/Math.PI;
      const outline=`M0 -1 Q${length*.42} -1.14 ${length} -.71 Q${length+size*1.15} 0 ${length} .76 Q${length*.52} 1.12 0 1 Q${-size} 0 0 -1Z`;
      const n=Math.max(1,Math.round(length/(size*1.85))),step=length/n;
      const diamonds=Array.from({length:n},(_,i)=>
        `M${step*i} 0l${step*.46} -.72 ${step*.52} .69 ${-step*.47} .72Z`).join('');
      return `<g transform="translate(${ax} ${ay}) rotate(${angle}) scale(1 ${size})">
        <path d="${outline}" fill="${color}" stroke="#6e5038" stroke-width="1.1" vector-effect="non-scaling-stroke"/>
        <path d="${diamonds}" fill="#f7dda2" opacity=".8"/>
        <path d="${outline}" fill="url(#sleeveWash)"/>
        <path d="M0 -.72 Q${length*.45} -.9 ${length} -.5" stroke="#fff5d9" opacity=".7" stroke-dasharray="2 3" stroke-width=".8" vector-effect="non-scaling-stroke" fill="none"/>
      </g>`;
    }
    return sleeve(sx,sy,ex,ey,width,side?'#af5946':'#537e71')+
      sleeve(ex,ey,wx,wy,width*.86,side?'#537e71':'#af5946')+
      `<g transform="translate(${ex} ${ey}) scale(${width})">
        <circle r=".66" fill="#98603b"/><circle r=".56" cy="-.06" fill="#e1af5b"/>
        <path d="M-.43-.16Q-.34-.46-.05-.45" fill="none" stroke="#fff1b2" stroke-width=".1"/>
        <circle r=".16" fill="#7c5233"/></g>`;
  }

  function print(L) {
    const {w,h,s,cx,base}=L;
    const thread=(x,y)=>`<path d="M${x-2*s} 0Q${x+1.5*s} ${y*.61} ${x} ${y}" stroke="#7a7260" stroke-width=".9" opacity=".53" fill="none"/>`;
    const hands=[0,1].map(side=>{
      const x=side?w-L.x:L.x;
      return `<g transform="translate(${x} ${h*.813}) scale(${side?-L.handScale:L.handScale} ${L.handScale})"><g id="palm${side}">${use('hand')}</g></g>`;
    }).join('');
    const rings=[0,1].map(side=>{
      const rx=Math.max(L.radius*1.6,Math.min(w*.075,h*.095)), ry=h*(JugglingAct.bottomY-JugglingAct.rimY)/2;
      return `<g id="zone${side}" transform="translate(${side?w-L.x:L.x} ${(JugglingAct.rimY+JugglingAct.bottomY)*h/2})" fill="#fbf3df" fill-opacity=".32" stroke="${side?'#966154':'#506e70'}">
       <ellipse rx="${rx}" ry="${ry}" stroke-width="1.4" stroke-dasharray="5 4"/><path d="m${-rx-6} 0h5m${2*rx+2} 0h5" stroke-width="1.5"/></g>`;
    }).join('');
    return `${defs}<g stroke-linejoin="round" stroke-linecap="round"><image width="${w}" height="${h}" href="../../assets/paper-play/theatre.webp" preserveAspectRatio="none" opacity=".81"/>
      ${thread(L.x-8*s,h*.855)}${thread(w-L.x+8*s,h*.855)}${thread(cx,base-215*s)}
      ${arm(L,0)}${arm(L,1)}
      ${use('doll',`translate(${cx} ${base-107*s}) scale(${s})`)}
      ${hands}${rings}<g id="trails" fill="none"></g><g id="props"></g>
      <rect width="${w}" height="${h}" filter="url(#grain)" opacity=".055" style="mix-blend-mode:multiply" pointer-events="none"/>
    </g>`;
  }
  function trail(L,ball,t0,t1) {
    const p=t=>{const point=JugglingAct.at(ball,t);return [L.x+point.x*L.span,point.y*L.h];};
    const a=p(t0),b=p(t1),mid=p((t0+t1)/2);
    return `M${f(a[0])} ${f(a[1])}Q${f(2*mid[0]-(a[0]+b[0])/2)} ${f(2*mid[1]-(a[1]+b[1])/2)} ${f(b[0])} ${f(b[1])}`;
  }
  const palette=['#966152','#597572','#8c713c'];
  function preview(L) {
    const ball={id:0,from:0,startY:.704};
    const ts=[.16,.5,.84], ids=[0,2,1];
    const line=`<path d="${trail(L,ball,.04,.96)}" fill="none" stroke="#8a7c62" stroke-width="1.35" stroke-dasharray="5 7"/>`;
    return line+ts.map((t,i)=>{
      const p=JugglingAct.at(ball,t), x=L.x+p.x*L.span, y=L.h*p.y;
      return `<g transform="translate(${x} ${y}) rotate(${(i-1)*17}) scale(${L.radius/11.4})">
        <path d="m-19 5-5 3m7 .8-3 2" fill="none" stroke="#8f8266" stroke-width=".9"/>${use('orb'+ids[i])}</g>`;
    }).join('');
  }
  return { layout, print, preview, trail, palette };
})();
