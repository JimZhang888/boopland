/* The courtyard plate contains only scenery. Collectibles, clues and the door stay live. */
(function(root){
  'use strict';
  const P=typeof module==='object'&&module.exports?require('./paper-surface.js'):root.ClockworkPaper;
  function magnetLine(placed,gear,loaded) {
    return `<path d="M66-97v43" stroke="#784c29" stroke-width="4"/>
      <path d="M66-96v42" stroke="#ffdb92" stroke-width="2"/>
      ${placed('magnet',39,-64,54)}${loaded?gear(66,-8,19):''}`;
  }
  function scene(s,x,{defs,gear,robot,placed}){
    const f=s.flags;
    const paper=`
      <path d="M166 259v-19q2-8 9-4" fill="none" stroke="#795231" stroke-width="3"/>
      ${!f.magnet?placed('magnet',128,244,76):''}
      ${!f.cord?placed('cord',178,394,86):''}
      <g transform="translate(0 -58) rotate(-3 455 273)">
        <path data-paper="note" d="M380 222 525 223 525 297 511 313 380 310Z" fill="#fff3d5"/>
        <path d="m511 297 14 1-13 16Z" fill="#ad956e" opacity=".18"/>
        <path data-paper="cotton" d="M511 297h14l-14 16Z" fill="#e9d7b0"/>
        <circle cx="391" cy="232" r="3" fill="#9b8c66"/><circle cx="514" cy="232" r="3" fill="#9b8c66"/>
        <text x="452" y="280" text-anchor="middle" fill="#4b6655" font-size="32" font-family="Georgia,serif">Ⅱ · Ⅳ · Ⅰ</text>
        <path d="M408 295h86" stroke="#bca87e" stroke-width="1.2"/>
      </g>
      <path d="M691 480V236q0-96 101-97 103 0 103 97v244Z" fill="#f7e4bd" stroke="#bd905b" stroke-width="2"/>
      <path data-paper="cotton" d="M704 479V237q0-83 88-84 90 0 90 84v242Z" fill="#f3e7c9"/>
      <path data-paper="recess" d="M718 479V240q0-72 74-73 77 0 77 73v239Z" fill="#30543d"/>
      ${f.gate?`
        <path data-paper="recess" d="M733 476V245q0-58 59-59 62 0 62 59v231Z" fill="#718b6e"/>
        <path data-paper="wall" d="M749 463V250q0-43 43-44 45 0 45 44v213Z" fill="#a6b692"/>
        <path data-paper="wall" d="M760 461V274q32-19 65 0v187Z" fill="#d5c69c"/>
        <path data-paper="cotton" d="M775 279h33v47h-33Z" fill="#f7df9d" stroke="#917e52" stroke-width="3"/>
        <path d="M791 281v44m-15-22h31" stroke="#b69c64" stroke-width="2"/>
        <path d="M757 373h70v12h-70ZM764 385h7v69h-7Zm49 0h7v69h-7Z" fill="#789179"/>
        <path data-paper="cotton" d="m719 479 40-25h65l46 25Z" fill="#ede0b8"/>
        <path d="M871 239 928 218v260l-57 2Z" fill="#7e9f86" stroke="#4b735e" stroke-width="2"/>
        <path d="m883 250 32-11v109l-32 6Zm0 119 32-5v98l-32 3Z" fill="#a8bc98" stroke="#cdd6b5"/>
        <path d="M874 274h10m-10 144h10" stroke="#dbc28a" stroke-width="5"/>
        <circle cx="903" cy="360" r="5" fill="#dfbd75"/>
      `:`
        <path d="M722 479V241q0-68 70-69 72 0 72 69v238Z" fill="#68a073" stroke="#325436" stroke-width="3"/>
        <path d="M742 195v280m25-297v297m26-300v300m25-297v297m25-280v280" stroke="#39694c" stroke-width="2"/>
        <path d="M745 206v267m25-289v289m26-293v286m25-279v285m25-265v268" stroke="#94bd84" stroke-width="2"/>
        <path d="M732 322q3 24 1 45m25-141v-20m26 100q-1 16-1 23m49 83v8m20-105q4 16 1 40m-93 58v9m25 33v15" stroke="#488553" stroke-width="1.8" fill="none"/>
        ${[247,428].map(y=>`<g transform="translate(726 ${y})" stroke="#30553b" stroke-width="2">
          <rect width="134" height="21" rx="5" fill="#589362"/>
          <path d="M6 4h121" stroke="#9dc783"/>
          <circle cx="13" cy="11" r="4" fill="#f7cc6b"/><circle cx="121" cy="11" r="4" fill="#f7cc6b"/>
        </g>`).join('')}
        <rect x="746" y="285" width="95" height="122" rx="8" fill="#f7bc52" stroke="#704823" stroke-width="3"/>
        <path d="M751 304q-1-13 8-13h72" fill="none" stroke="#ffdf88" stroke-width="3"/>
        <circle cx="794" cy="330" r="27" fill="#386344" stroke="#704823" stroke-width="2.5"/>
        ${f.fitted?gear(794,330,24):'<path d="M780 330h28M794 316v28" stroke="#fff0c9" stroke-width="5"/>'}
        ${[0,1,2].map(n=>`<rect x="${760+n*23}" y="366" width="22" height="26" rx="4" fill="#fff2d1" stroke="#83522d" stroke-width="2"/>
          <text x="${771+n*23}" y="385" text-anchor="middle" font-size="20" fill="#563820" font-family="Georgia,serif">${s.dials[n]}</text>`).join('')}
        <path d="M756 296h.1m75 0h.1M756 397h.1m75 0h.1" stroke="#976631" stroke-width="6"/>
      `}
      <path d="M748 126h90l7 29H741Z" fill="#ead6a9" stroke="#c7ad7c"/>
      <text x="793" y="147" text-anchor="middle" fill="#566c50" font-family="Georgia,serif" font-size="19">01</text>
      ${f.gate?'<ellipse cx="600" cy="248" rx="37" ry="42" fill="url(#lampGlow)"/>':''}
      <ellipse cx="555" cy="512" rx="85" ry="25" fill="#a48356"/>
      <ellipse cx="555" cy="507" rx="83" ry="23" fill="#e4d8b5" stroke="#aa9d76" stroke-width="1.5"/>
      <ellipse data-paper="recess" cx="555" cy="506" rx="69" ry="16" fill="#3e675b"/>
      <path d="m493 500 123 5m-121 7 112 6" stroke="#91b076" stroke-width="6"/>
      ${!f.gear?gear(557,506,21):''}
`;
    const inHand=s.selected==='hook'||(f.gear&&!f.fitted);
    const tool=inHand?magnetLine(placed,gear,f.gear):'';
    const figure=robot(x??395,s.tall,'yard-',tool);
    return defs+P.defs('yard-')+P.backdrop('yard','yard-')+
      '<g class="yard-illustration" stroke-linecap="round" stroke-linejoin="round">'+P.cut(paper+figure,'yard-')+'</g>';
  }
  const api={scene,magnetLine};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.ClockworkYard=api;
})(typeof window!=='undefined'?window:globalThis);
