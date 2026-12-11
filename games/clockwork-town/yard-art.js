/* The courtyard plate contains only scenery. Collectibles, clues and the door stay live. */
(function(root){
  'use strict';
  const P=typeof module==='object'&&module.exports?require('./paper-surface.js'):root.ClockworkPaper;
  function scene(s,x,{defs,gear,robot,placed}){
    const f=s.flags;
    const paper=`
      <path d="M162 249q1-10 8-9l6 2" fill="none" stroke="#776d59" stroke-width="3"/>
      ${!f.magnet?placed('magnet',128,240,76).replaceAll('#bf8d78','#b9654d').replaceAll('#d9ddcb','#f4ead4'):''}
      ${!f.cord?placed('cord',178,396,84).replaceAll('#b7a47d','#c19b5d').replaceAll('#9b8b6b','#7d6646').replaceAll('#747c64','#625f45'):''}
      <g transform="rotate(-3 455 273)">
        <path data-paper="note" d="M380 222 525 223 525 297 511 313 380 310Z" fill="#fff3d5"/>
        <path d="m511 297 14 1-13 16Z" fill="#ad956e" opacity=".18"/>
        <path data-paper="cotton" d="M511 297h14l-14 16Z" fill="#e9d7b0"/>
        <circle cx="391" cy="232" r="3" fill="#9b8c66"/><circle cx="514" cy="232" r="3" fill="#9b8c66"/>
        <text x="452" y="280" text-anchor="middle" fill="#4b6655" font-size="32" font-family="Georgia,serif">Ⅱ · Ⅳ · Ⅰ</text>
        <path d="M408 295h86" stroke="#bca87e" stroke-width="1.2"/>
      </g>
      <path d="M691 480V236q0-96 101-97 103 0 103 97v244Z" fill="#779985" stroke="#487561" stroke-width="2"/>
      <path data-paper="cotton" d="M704 479V237q0-83 88-84 90 0 90 84v242Z" fill="#f3e7c9"/>
      <path data-paper="recess" d="M718 479V240q0-72 74-73 77 0 77 73v239Z" fill="#526f5c"/>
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
        <path d="M722 479V241q0-68 70-69 72 0 72 69v238Z" fill="#85a68b"/>
        <path d="M735 259v211m28-275v275m28-291v291m29-273v273m28-208v208" stroke="#5c836c" stroke-width="1.7"/>
        <path d="M724 279h138M724 436h138" stroke="#5c8069" stroke-width="10"/>
        <path d="M725 276h136M725 433h136" stroke="#b6c5a0" stroke-width="2"/>
        <path d="M744 213q-3 21-2 47m29-65q4 15 2 38m50-24q-2 11-1 25m17 74q5 20 2 46m-93 30q-4 13-2 28" fill="none" stroke="#68856d" stroke-width=".9" opacity=".7"/>
        <path d="m725 276 22 1 8 4-9 3h-21Zm0 156 21 1 9 4-9 3h-21Z" fill="#9d9b7d" stroke="#6b705b"/>
        <path d="M732 280h2m-2 156h2" stroke="#625e50" stroke-width="2"/>
        <path d="M755 308h78v99h-78Z" fill="#d7bd83" stroke="#816f49" stroke-width="2"/>
        <circle cx="794" cy="342" r="26" fill="#446e57" stroke="#f2e1b6" stroke-width="2"/>
        ${f.fitted?gear(794,342,22,'#dfb760'):'<circle cx="794" cy="342" r="16" fill="#729171"/><path d="M784 342h20M794 332v20" stroke="#e9dfbc" stroke-width="4"/>'}
        <rect data-paper="cotton" x="763" y="379" width="62" height="19" rx="4" fill="#f9edce"/>
        ${[0,1,2].map(n=>`<text x="${774+n*20}" y="393" text-anchor="middle" font-size="15" fill="#435e45" font-family="Georgia,serif">${s.dials[n]}</text>`).join('')}
        <circle cx="761" cy="314" r="2" fill="#7f754e"/><circle cx="827" cy="314" r="2" fill="#7f754e"/>
      `}
      <path d="M748 126h90l7 29H741Z" fill="#ead6a9" stroke="#c7ad7c"/>
      <text x="793" y="147" text-anchor="middle" fill="#566c50" font-family="Georgia,serif" font-size="19">01</text>
      ${f.gate?'<ellipse cx="655" cy="248" rx="37" ry="42" fill="url(#lampGlow)"/>':''}
      <ellipse cx="555" cy="512" rx="85" ry="25" fill="#94a486"/>
      <ellipse cx="555" cy="507" rx="83" ry="23" fill="#e4d8b5" stroke="#aa9d76" stroke-width="1.5"/>
      <ellipse data-paper="recess" cx="555" cy="506" rx="69" ry="16" fill="#3e675b"/>
      <path d="m493 500 123 5m-121 7 112 6" stroke="#bbd0ba" stroke-width="4"/>
      ${!f.gear?gear(557,506,15,'#dfb766'):''}
`;
    const figure=robot(x??395,s.tall,'yard-');
    return defs+P.defs('yard-')+P.backdrop('yard')+
      '<g class="yard-illustration" stroke-linecap="round" stroke-linejoin="round">'+P.cut(paper+figure,'yard-')+'</g>';
  }
  const api={scene};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.ClockworkYard=api;
})(typeof window!=='undefined'?window:globalThis);
