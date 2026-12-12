(function (root) {
  'use strict';
  const svg = (w,h,body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">
    <g fill="none" stroke="#615846" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;

  // One shared filter keeps the pencil contours still as the tiles slide.
  const pencil = '<defs><filter id="pencil" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".46" numOctaves="2" seed="8" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="1.15" xChannelSelector="R" yChannelSelector="G"/></filter></defs>';

  // Paint the tail behind the body, then the bib, ears and facial markings.
  function panda(happy=false) {
    const eyes=happy
      ? '<path d="M91 94q5-8 11-1m29 0q6-7 11 1" stroke-width="2.7"/>'
      : '<g fill="#493a30" stroke="none"><ellipse cx="97" cy="94" rx="3.15" ry="4.6"/><ellipse cx="136" cy="94" rx="3.15" ry="4.6"/><g fill="#fff4df"><circle cx="96" cy="92" r=".9"/><circle cx="135" cy="92" r=".9"/></g></g>';
    return `<g stroke="#694e39" stroke-width="1.85">
      <path d="M40 162c6-8 104-8 119 0 6 7-104 13-119 0" fill="#ad8054" opacity=".24" stroke="none"/>
      <path fill="#d78650" d="M86 150C48 163 17 134 21 92c1-19 12-34 25-30 20 6 6 34 17 49q8 10 24 10"/>
      <path fill="#f3be81" stroke="none" d="M23 84q18-9 32 3l1 13q-13-12-33-6Zm1 25q19-4 33-1l7 7q-20 2-35 8Zm15 28q10-12 29-18l11 3q-17 12-25 25Z"/>
      <path d="M21 93q1-22 15-29m-8 58q6 15 17 20m-3-14 4-2m-1 5 5-3m-1 5 3-2" stroke-width=".95"/>
      <path fill="#bc6a40" d="M64 141q-6-23 10-47 11-15 42-5 22 9 25 49l-13 14-50 3Z"/>
      <path fill="#795342" d="M65 130q5 0 15 8l44-9q15 1 17 15l1 11c0 10-15 12-21 3l-4-8-9-1 1 12c1 11-20 11-22 1l-2-8q-22 3-20-24Z"/>
      <path d="m85 155-1-13m24 7-1-6m15 12-1-11M93 167l-1-4m6 5v-4m33-2v-4m5 3v-3" stroke-width="1.25"/>
      <path d="M67 113Q52 109 49 121q11 3 21-4-10 10-5 16 9-4 10-14l46 23 19-27" fill="#9aa578" stroke="#61664b"/>
      <path d="M85 122q18 10 35 14" stroke="#dfe0ae" stroke-width="1.25" stroke-dasharray="3 3"/>
      <g transform="rotate(${happy?-5:5} 112 83)">
        <path fill="#fff5df" d="M67 73C53 60 51 36 58 33q12-6 36 17m37-3q17-21 29-17c7 2 8 23-1 42"/>
        <path fill="#976049" stroke="none" d="M71 66Q59 52 63 40q14 3 23 17Zm65-14q12-13 20-14 3 13-6 25Z"/>
        <path fill="#dd8950" d="M58 87C60 66 75 48 99 44l-4-4q10-2 17 2l-1-4q7 1 12 6 35 3 44 39l4 7-4 1 3 7q-10 25-54 26-45 0-60-24l3-3-5-2Z"/>
        <path fill="#fff3dc" stroke="none" d="M57 94q9-7 18-7l-3-3q12-2 21 6-7 12-4 18 9 8 15-1 12-13 25 0 7 6 13-2 3-9-3-15 12-12 23-7l-3 3 7 4-2 2 4 6q-14 25-54 25-40-1-56-23l4-4Z"/>
        <path fill="#ffebcb" stroke="none" d="M84 80c-1-6 10-14 15-10 5 7-12 14-15 10Zm49-10c3-5 16 2 15 9-3 4-18-3-15-9Z"/>
        <path d="M62 81q6-19 23-28m37-6q8 0 18 5m-80 51q6 8 14 11" stroke-width="1" opacity=".58"/>
        <path d="M74 99l8 2m-7 2 6 1m68-4 8-2m-8 5 6-1" stroke="#de957a" stroke-width="2"/>
        ${eyes}
        <path fill="#584133" d="M111 102q4-3 11 0-5 8-11 0Z"/>
        <path d="M116.5 105v3m-6 1q3 4 6-1 4 5 7 0" stroke-width="1.5"/>
      </g>
    </g>`;
  }

  function leaf(x,y,angle,size=1) {
    return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">
      <path d="M0 0Q-16-9-4-32Q12-20 0 0Z" fill="#a4b08e"/>
      <path d="M0 0Q0-11-3-24M-1-12l4-6" stroke-width=".95"/></g>`;
  }
  function flower(x,y) {
    return `<g transform="translate(${x} ${y})">
      <path d="M-6-9C-5-22 10-20 8-8C20-12 22 4 10 5C19 16 3 21 0 10C-5 21-19 14-11 4C-23 2-17-13-6-9Z" fill="#fff9e9"/>
      <circle r="4.5" fill="#e3b86d" stroke-width="1.1"/></g>`;
  }

  // One small ink drawing per planter. Leave the ends of long pieces open.
  function planter(w,h) {
    let sketch;
    if(w===1 && h===1) {
      sketch=`<path d="M49 68q3-12-1-23"/>${leaf(50,56,-43,.88)}${leaf(50,49,55,.84)}`;
    } else if(w===h) {
      sketch=`<path d="M95 145q-12-46 10-77"/>${leaf(91,124,-44,1.28)}${leaf(94,106,67,1.4)}${flower(108,62)}`;
    } else {
      const sprout=`<path d="M0 46Q-9 15 2-27"/>${leaf(-3,26,-46)}${leaf(-3,12,63,1.12)}${flower(3,-30)}`;
      sketch=`<g transform="translate(${50*w} ${50*h-2}) rotate(${w>h?73:9})">${sprout}</g>`;
    }
    return `<g stroke="#697459" stroke-width="1.6">${sketch}</g>`;
  }

  function piece(w,h,id) {
    const W=w*100,H=h*100;
    const face=`M16 5Q${W*.55} 3 ${W-16} 5Q${W-5} 5 ${W-5} 16L${W-5} ${H-18}
      Q${W-5} ${H-7} ${W-16} ${H-7}Q${W*.44} ${H-6} 16 ${H-7}
      Q5 ${H-7} 5 ${H-18}L5 16Q4 5 16 5Z`;
    const tint=id===0?'#f9dfb6':w===h?'#e5e8d6':w<h?'#cbd8bd':'#d5decb';
    return svg(W,H,`
      <g filter="url(#pencil)"><path d="${face}" fill="#86755d" stroke="none" opacity=".22" transform="translate(.6 3)"/>
      <path class="surface" d="${face}" stroke="${id===0?'#a17650':'#839071'}" fill="${tint}"/>
      <path d="M7 24Q6 7 16 7l${W*.26}-.5M${W-32} ${H-9}h14" opacity=".34" stroke-width=".8"/>
      ${id===0?panda():planter(w,h)}</g>
      <image href="paper.svg" x="6" y="6" width="${W-12}" height="${H-14}" preserveAspectRatio="none"/>`);
  }

  function arch() {
    return `<g stroke="#886d4d" stroke-width="2">
      <path d="M23 72V47C23-5 177-3 177 47V72h-9V48C167 9 32 5 32 48V72Z" fill="#e0bf91"/>
      <path d="M13 73q13-2 29-1m116 0q13 1 29 0M26 53v9m2-28q3-8 13-12m67-11 16 2" stroke-width="1.2"/>
      <g stroke="#717958">${leaf(26,61,-44,.77)}${leaf(27,55,45,.7)}${leaf(173,62,56,.9)}</g>
    </g>`;
  }
  function gate(arrow=true) {
    return svg(200,80,'<g filter="url(#pencil)">'+arch()+'</g>'+(arrow?`<path class="exit-arrow" d="M100 35q-1 12 0 27M88 51l12 12 12-12" stroke="#52694a" stroke-width="4"/>`:''));
  }
  function victory() {
    return svg(260,162,`<g filter="url(#pencil)"><g transform="translate(2 5) scale(1.28 1.74)">${arch()}</g>
      <g transform="translate(37 -4) scale(.9)">${panda(true)}</g></g>`);
  }
  const icons={
    undo:'M10 5 4 11l6 6m-6-6h11q10 0 9 11',
    restart:'M22 9A9 9 0 1 0 23 17M22 3v7l-7 1',
    hint:'M11 20C11 16 6 16 6 10a8 8 0 0 1 16 0c0 6-5 6-5 10Zm0 3h6m-5 3h4M14 19v-6l-3-2m3 2 3-3',
    help:'M10 10a4 4 0 1 1 6 3q-2 1-2 4m0 4v.5'
  };
  const icon=key=>svg(28,28,(key==='help'?'<circle cx="14" cy="14" r="11" stroke="currentColor"/>':'')+`<path stroke="currentColor" d="${icons[key]}"/>`);
  root.GardenArt={svg,pencil,piece,gate,victory,icon};
  if(typeof module==='object')module.exports=root.GardenArt;
})(globalThis);
