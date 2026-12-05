/* The opening courtyard, assembled from individually embossed and layered paper cutouts. */
(function(root){
  'use strict';
  const P=typeof module==='object'&&module.exports?require('./paper-surface.js'):root.ClockworkPaper;
  function scene(s,x,{defs,gear,robot,placed}){
    const f=s.flags;
    const cut=markup=>P.cut(markup,'yard-',{keepStroke:true,emboss:true,materials:true});
    const paper=`
      <path d="M57 536V192Q57 91 181 91H811Q944 91 944 192V536Q510 593 57 536Z" fill="#d6c6a6"/>
      <path data-paper="cotton" d="M66 528V194Q66 104 183 104H809Q931 104 931 194V528Q510 579 66 528Z" fill="#fff4dd"/>
      <path data-paper="sky" d="M82 510V198Q82 119 187 119H805Q915 119 915 198V510Z" fill="#e3ece6"/>
      <circle data-paper="cotton" cx="604" cy="161" r="32" fill="#f2dab0"/>
      <path data-paper="distant" d="M88 276V213l42-28 37 28v22h28v-63l31-22 33 22v91h26v-57l39-25 33 25v60h28v-39l38-23 35 23v39h46v-39l32-22 30 22v40h28v-57l38-29 41 29v70Z" fill="#c4d5c9"/>
      <path data-paper="distant" d="M267 245V158h50v87Z" fill="#adc4b5"/>
      <path data-paper="distant" d="m255 160 37-36 37 36Z" fill="#8ca796"/>
      <circle data-paper="cotton" cx="292" cy="181" r="15" fill="#f6eed6"/>
      <path d="M292 171v11l-8 5" fill="none" stroke="#6c8676" stroke-width="2"/>
      <path data-paper="cotton" d="M106 174q-3-12 11-13 7-21 24-9 15-13 25 7 15-2 19 15Z" fill="#fff9e9"/>
      <path data-paper="cotton" d="M700 156q-2-10 10-12 8-19 22-8 12-9 20 6 14-2 18 14Z" fill="#fff9e9"/>
      <path d="M67 484Q488 452 937 484l-23 73q-431 40-840-2Z" fill="#8fa78c"/>
      <path d="M67 478Q488 448 937 478l-25 67q-431 40-838-2Z" fill="#b5c5a1"/>
      <path d="M84 530q415 27 824-2" fill="none" stroke="#d5dfbc" stroke-width=".8" opacity=".55"/>
      <path data-paper="cotton" d="m623 511 54-9 35 10-57 12ZM681 490l53-8 29 8-54 11ZM741 476l49-6 25 7-47 8Z" fill="#ebe0c2"/>
      <path data-paper="wall" d="M94 241h219v231H94Z" fill="#e6d5af" stroke="#c5b18b" stroke-width="1.4"/>
      <path d="M92 237 203 186l115 51Z" fill="#789a8b" stroke="#5c8071" stroke-width="1.8"/>
      <path d="m107 230 96-43 101 44" fill="none" stroke="#c3d3b6" stroke-width="1.2" opacity=".65"/>
      <path data-paper="wall" d="M337 226q179-40 351-11v261H332Z" fill="#f0e1c5" stroke="#c7b48f" stroke-width="1.5"/>
      <path d="M330 226q176-41 360-11l1 12q-189-31-360 13Z" fill="#d7c29b"/>
      <path d="M344 290h342M337 355h349M336 420h350m-300-128v29m52 35v30m78-96v29m65 37v30m-180 35v30m100-30v28m100-30v28" fill="none" stroke="#c5b48e" stroke-width="1.1" opacity=".27"/>
      <path data-paper="cotton" d="m591 431 40 2-3 25-39-3Z" fill="#e6d7b9"/>
      <path d="m596 437 28 2m-29 10 26 2" fill="none" stroke="#b5a88a" stroke-width=".8" stroke-dasharray="2 4" opacity=".48"/>
      <path d="M618 242v81q0 20-21 20h-14v64" fill="none" stroke="#6f9282" stroke-width="10"/>
      <path d="M616 242v81q0 17-19 17h-16v67" fill="none" stroke="#c1d4b9" stroke-width="4"/>
      <path d="M94 247h215l15 24H80Z" fill="#668c7b"/>
      <path data-paper="cotton" d="M103 247h25l-6 24H93Zm51 0h25l-1 24h-29Zm51 0h25l4 24h-29Zm51 0h25l10 24h-29Z" fill="#e9e4c7"/>
      <path d="M82 271h241v8q-12 12-24 0-12 12-24 0-12 12-24 0-12 12-24 0-12 12-24 0-12 12-24 0-12 12-24 0-12 12-24 0-12 12-25 0Z" fill="#547c6a"/>
      <path d="M109 365h185v105H103Z" fill="#8da690" stroke="#668372" stroke-width="1.5"/>
      <path d="M99 361h202v15H97Z" fill="#cdb48a" stroke="#a78e65" stroke-width="1.5"/>
      <path data-paper="wall" d="M115 391h166v60H112Z" fill="#aebd9d"/>
      <path d="M119 409h145m-146 19h145M130 390v60" fill="none" stroke="#7e997f" stroke-width="2"/>
      <path d="M157 392h35" stroke="#eadfc2" stroke-width="4"/>
      <path data-paper="cotton" d="M125 280h79v48h-79Z" fill="#f4e9cc" stroke="#c6b68f"/>
      <path d="M132 287h65M132 322h65" stroke="#ddcfaa"/>
      ${gear(141,342,22,'#b9b99c')}${gear(190,343,15,'#ccb995')}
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
        <path d="M755 308h78v99h-78Z" fill="#d7bd83" stroke="#816f49" stroke-width="2"/>
        <circle cx="794" cy="342" r="26" fill="#446e57" stroke="#f2e1b6" stroke-width="2"/>
        ${f.fitted?gear(794,342,22,'#dfb760'):'<circle cx="794" cy="342" r="16" fill="#729171"/><path d="M784 342h20M794 332v20" stroke="#e9dfbc" stroke-width="4"/>'}
        <rect data-paper="cotton" x="763" y="379" width="62" height="19" rx="4" fill="#f9edce"/>
        ${[0,1,2].map(n=>`<text x="${774+n*20}" y="393" text-anchor="middle" font-size="15" fill="#435e45" font-family="Georgia,serif">${s.dials[n]}</text>`).join('')}
        <circle cx="761" cy="314" r="2" fill="#7f754e"/><circle cx="827" cy="314" r="2" fill="#7f754e"/>
      `}
      <path d="M748 126h90l7 29H741Z" fill="#ead6a9" stroke="#c7ad7c"/>
      <text x="793" y="147" text-anchor="middle" fill="#566c50" font-family="Georgia,serif" font-size="19">01</text>
      <path d="M675 252h-20v14" fill="none" stroke="#607d67" stroke-width="4"/>
      <path data-paper="cotton" d="M645 268h21v30h-21Z" fill="${f.gate?'#f4d18d':'#ded6b1'}" stroke="#8b845e" stroke-width="2"/>
      <path d="m642 268 13-10 14 10Zm0 31h28" fill="#719074" stroke="#6a8268"/>
      <ellipse cx="555" cy="512" rx="85" ry="25" fill="#94a486"/>
      <ellipse cx="555" cy="507" rx="83" ry="23" fill="#e4d8b5" stroke="#aa9d76" stroke-width="1.5"/>
      <ellipse data-paper="recess" cx="555" cy="506" rx="69" ry="16" fill="#3e675b"/>
      <path d="m493 500 123 5m-121 7 112 6" stroke="#bbd0ba" stroke-width="4"/>
      ${!f.gear?gear(557,506,15,'#dfb766'):''}
      <path d="M908 483v-60m-1 35q-27-2-28-24 24 2 28 24m3-16q26-1 29-23-24 1-29 23m-2-17q-18-2-17-21 16 4 17 21" fill="#6d956c" stroke="#507b58" stroke-width="1.5"/>
      <path d="M894 461h31l-5 27h-20Z" fill="#b88058" stroke="#90673f"/>
      <path d="M102 482v-28m-1 17q-20 0-20-17 17 1 20 17m1-11q16-2 18-18-16 1-18 18" fill="#709468" stroke="#5e8156"/>
      <path d="M87 479h28l-4 14H92Z" fill="#c5a373"/>
      <g transform="translate(555 208)"><path d="M-16 0q-12-23 8-20 13-16 21-4 4 10-12 23Z" fill="#7e9e83" stroke="#547b61" stroke-width="1.5"/><path d="m13-23 11 4-12 3M-8 0v8m10-8v8" stroke="#547b61" stroke-width="1.5"/><circle cx="8" cy="-23" r="1.8" fill="#354f42"/></g>`;
    const figure=hero(s,x??395,robot);
    return defs+P.defs('yard-',{texture:'./assets/pressed-leaf-paper.png',scale:420,emboss:true,materials:true})+'<defs><filter id="yard-ground-soft" x="-25%" y="-80%" width="150%" height="260%"><feGaussianBlur stdDeviation="1.5"/></filter></defs><rect width="1000" height="620" fill="#f8ecd5"/><rect width="1000" height="620" fill="url(#yard-cotton-fiber)" opacity=".2" style="mix-blend-mode:multiply"/>'+
      '<g class="yard-illustration" stroke-linecap="round" stroke-linejoin="round">'+cut(paper)+P.cut(figure,'yard-',{stock:'hero',keepStroke:true,emboss:true,materials:true})+'</g>';
  }
  // One character master for every chapter: colors, scale, paper and ground shadow.
  function hero(s,x,robot,prefix='yard-'){
    return robot(x,s.tall)
      .replaceAll('#c6d1b3','#c6ac68').replaceAll('#a5b6bd','#679b9c')
      .replaceAll('#65715c','#496a58').replaceAll('#edf0df','#fff3d6')
      .replaceAll('fill="#fff3d6"','data-paper="cotton" fill="#fff3d6"')
      .replaceAll('fill="#679b9c"','data-paper="fabric" fill="#679b9c"')
      .replace('fill="#b7bfa5" opacity=".23"',`fill="#6f7654" opacity=".19" filter="url(#${prefix}ground-soft)"`)
      .replace(/(<g class="scene-robot"[^>]*>)/,'$1<g transform="scale(1.12)">').replace(/<\/g>\s*$/,'</g></g>');
  }
  const api={scene,hero};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.ClockworkYard=api;
})(typeof window!=='undefined'?window:globalThis);
