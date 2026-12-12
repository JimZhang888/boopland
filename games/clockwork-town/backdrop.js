/* Distant shapes use lighter pencil than the live props. All sizes share the
   920 x 505 stage, including the 260px-wide short landscape view. */
(function(root){
  'use strict';
  function ivy(x,y,scale=1) {
    return `<g transform="translate(${x} ${y}) scale(${scale})" stroke="#806333" stroke-width="2">
      <path d="M0 0q-8 29-75 43t-62 70m94-80q-9 43-30 57" fill="none" stroke-width="3"/>
      ${[[-24,24,-60],[-54,39,28],[-89,48,60],[-115,66,-21],[-133,96,14],[-68,84,-38]].map(([a,b,r],i)=>`
        <g transform="translate(${a} ${b}) rotate(${r})">
          <path d="M0 1Q-15-5-22 12l10 2-4 9 9-1 8 13 7-13 10 1-5-10 9-1Q15-5 0 1Z" fill="${i%2?'#acb569':'#c6bf6d'}"/>
          <path d="M0 4v22m-8-13 8-7 9 7" fill="none" stroke="#ece09a" stroke-width="1.6"/>
        </g>`).join('')}
    </g>`;
  }
  function paving() {
    return `<path d="M36 477q349 4 928 0v110H36Z" fill="#fae8cd"/>
      <path d="M35 478q395 4 930 0M39 520q223-4 443 1t483-1M36 565q434 4 930-3M144 480l-26 39m193-39-10 37m392-38 11 42m130-43 24 41M208 520l-20 45m266-44-6 44m338-44 17 43m-193-44 5 45" stroke="#d7b48c" stroke-width="2" fill="none"/>
      <path d="M54 524h53m207-2h92m315 3h59m25 44h88m-640 1h140" stroke="#fff6de" stroke-width="4"/>`;
  }
  function courtyard() {
    return `<path d="M40 78H960V480H40Z" fill="#fff0d5"/>
      ${paving()}
      <path d="M62 474V217h251v257" fill="#f2d4a1" stroke="#936538"/>
      <path d="M80 228h216v226H80Z" fill="#ffe9c2" stroke="#b78951"/>
      <path d="M80 239h216v17H80Z" fill="#eacc95"/>
      <path d="M91 152q106-6 194 0l47 67H45Z" fill="#fcdf94" stroke="#825833"/>
      ${Array.from({length:7},(_,i)=>`<path d="M${91+i*28} 152h28L${86+i*41} 219H${45+i*41}Z" fill="${i%2?'#fff2ce':'#719c7c'}" stroke="#735632"/>`).join('')}
      ${Array.from({length:7},(_,i)=>`<path d="M${45+i*41} 219h41q-20 32-41 0Z" fill="${i%2?'#fff2ce':'#719c7c'}" stroke="#735632"/>`).join('')}
      <path d="M85 337h206v12H85Z" fill="#c58c50" stroke="#7d552c"/>
      <g stroke="#91623c">
        <path d="M114 305q-7-40-35-32 4 25 35 32Q103 275 130 263Q136 293 114 305Z" fill="#84a751"/>
        <path d="M101 333l-6-35h39l-5 35Z" fill="#98b6a1"/>
        <path d="M100 305h30" stroke="#cee2b8"/>
        <path d="M212 335l-2-31q0-7 8-7h34q8 0 7 9l-1 30Z" fill="#e9bb6d"/>
        <path d="M205 287h57v11h-57Z" fill="#819b75"/>
        <path d="M222 308h25v15h-25Z" fill="#fff4ce"/>
        <path d="M65 386h245v91H65Z" fill="#edc587"/>
        <path d="M76 398h85v67H76ZM177 398h118v68H177Z" fill="#f8d69c"/>
        <path d="M77 431h83m-48 12h16m-16-34h16" stroke-width="4"/>
        <path d="M51 369q136-3 267 0v19H51Z" fill="#dfaa62"/>
        <path d="M56 374q102 3 249 0" stroke="#ffda94" stroke-width="4"/>
        <path d="M80 381q42-3 68 0m-42-24h31m36 25 24-1m72 29h12m-186 7h29m-34 33h10m36 6 11-1m70-164h25" fill="none" stroke="#a57440" stroke-width="1.5"/>
      </g>
      <path d="M360 112h64m-28 1v19h61M559 391h72m-38 1v26h68M888 332h62" fill="none" stroke="#e6c69e" stroke-width="2"/>
      <g stroke="#7d5836" stroke-width="3">
        <path d="M594 180q10-9 12 0l-6 9v18" fill="none"/>
        <path d="M570 225l30-22 29 22Z" fill="#56886e"/>
        <path d="M578 226h44l-6 46h-32Z" fill="#ffdb83"/>
        <path d="M589 231l3 28" stroke="#fff3c1" stroke-width="6"/>
        <path d="M600 228v41m-18 4h36" fill="none"/>
        <circle cx="600" cy="276" r="4" fill="#c58a43"/>
      </g>
      ${ivy(748,66,1.04)}${ivy(1010,42,.92)}${ivy(182,45,.71)}`;
  }
  function workroom() {
    return `<path d="M40 78H960V482H40Z" fill="#fbe9ca"/>
      <path d="M40 364h920v116H40Z" fill="#ebc993"/>
      <path d="M40 359h920v15H40Z" fill="#d7ab6c" stroke="#ae8250"/>
      <path d="M64 78h30v401H64ZM923 78h26v401h-26Z" fill="#ebc490" stroke="#aa7b43"/>
      <path d="M38 90q490 6 932 0v22H38Z" fill="#e1b47c" stroke="#ae8250"/>
      <path d="M184 114v18q0 9 13 9h91q9 0 9-11v-18m517 1v42q0 11 9 11h93" stroke="#c79559" stroke-width="8" fill="none"/>
      <path d="M123 258h115m-56 0v24h100m431 22h114m-56 0v23h97" fill="none" stroke="#e6c69e"/>
      ${paving()}`;
  }
  function town(night,room) {
    const roofs=night?['#9eae98','#a0b6ae']:['#dfab79','#90af91'];
    return `<path d="M36 76H965V490H36Z" fill="${night?'#d0e0d6':'#e3eee1'}"/>
      ${night?`<path transform="translate(${room==='station'?435:0} 0)" d="M309 111a40 40 0 1 0 42 60q-46 4-42-60Z" fill="#fff1b7" stroke="#cba763"/>
        ${[[111,155],[220,201],[395,157],[821,117],[893,232],[559,146]].map(([x,y])=>`<path d="M${x} ${y}l3-10 3 10 9 3-9 3-3 10-3-10-9-3Z" fill="#fff6cd"/>`).join('')}`:
        `<path d="M97 177q4-23 39-24 31-64 84-5 39-11 55 26ZM662 164q16-31 49-25 26-55 72 1 30-6 44 24Z" fill="#fff8e2"/>`}
      <path d="M30 318Q140 198 313 286T620 252Q784 151 963 280V490H30Z" fill="#c1d6b0"/>
      ${[[40,297,123],[163,324,107],[270,288,170],[540,310,155],[694,333,133],[827,272,136]].map(([x,y,w],i)=>`
        <g transform="translate(${x} ${y})" stroke="#af9972" stroke-width="1.7">
          <path d="M0 0h${w}v208H0Z" fill="${i%2?'#f4ddaf':'#f9e9c7'}"/>
          <path d="M-7 0Q${w*.24}-18 ${w*.48}-45L${w+7} 0Z" fill="${roofs[i%2]}"/>
          <path d="M20 48V24a11 11 0 0 1 22 0v24Zm47 0V24a11 11 0 0 1 22 0v24Z" fill="${night?'#ffdf95':'#a9c5b9'}"/>
        </g>`).join('')}
      <path d="M32 409q43-93 105-39 37-48 95 7 99-58 229 7 117-70 259-10 44-54 94-8 77-54 155 6v115H32Z" fill="#a8bf89"/>
      ${paving()}`;
  }
  function backdrop(room,prefix) {
    const indoor=['workshop','bakery','music','library','atelier'].includes(room);
    const night=['tower','station','observatory','lanterns','heart'].includes(room);
    const canal=['bridge','canal','harbor'].includes(room);
    let art=room==='yard'?courtyard():indoor?workroom():town(night,room);
    if(canal)art+=`<path d="M36 398Q381 390 964 399V587H36Z" fill="#9acac1" stroke="#6a9f92"/>
      <path d="M64 544q26 6 49 0t51 0m53-27h53m381-26h86m-31 56q31 6 59 0t61 0m22-39 74-1" stroke="#e5f2d7" stroke-width="4" fill="none"/>`;
    if(room==='harbor'||room==='canal')art+=`
      <path d="M34 468h932v51H34Z" fill="#c08d52" stroke="#815738"/>
      <path d="M32 470q471-6 935 0v32H32Z" fill="#f0c789" stroke="#956e44"/>
      <path d="M126 470l-19 30m161-31-13 32m147-32-3 32m153-32 2 31m146-31 12 32m144-32 20 32" stroke="#ad7a4d" fill="none"/>
      <path d="M87 481h64m222 9h32m236-10h32m104 7h32" fill="none" stroke="#ffe4af" stroke-width="4"/>`;
    return `<g class="backdrop-art" filter="url(#${prefix}pencil)" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5">${art}</g>`;
  }
  if(typeof module==='object'&&module.exports)module.exports=backdrop;else root.ClockworkBackdrop=backdrop;
})(typeof window!=='undefined'?window:globalThis);
