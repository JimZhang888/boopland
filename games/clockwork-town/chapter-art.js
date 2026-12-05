/* Chapters 02–06: the courtyard's paper stocks, upper-left light and character master. */
(function(root){
  'use strict';
  const P=typeof module==='object'&&module.exports?require('./paper-surface.js'):root.ClockworkPaper;
  const prefix='chapter-',paper={texture:'./assets/pressed-leaf-paper.png',scale:420,emboss:true,materials:true};
  const cloud=(x,y,scale=1)=>`<path data-paper="cotton" transform="translate(${x} ${y}) scale(${scale})" d="M0 22q-3-14 12-15 7-21 24-9 14-12 24 7 16-2 20 17Z" fill="#fff7e3"/>`;
  const tag=(x,y,n)=>`<path data-paper="note" d="M${x-25} ${y-15}h50l5 26h-60Z" fill="#ead6a9"/><text x="${x}" y="${y+4}" text-anchor="middle" font-family="Georgia,serif" font-size="18" fill="#526b55">${n}</text>`;
  const tube=(d,color='#719481',width=11)=>`<g filter="url(#chapter-lift-card)" fill="none"><path d="${d}" stroke="${color}" stroke-width="${width}"/><path d="${d}" stroke="#c4d5b9" stroke-width="${width*.34}" transform="translate(-1 -1)"/></g>`;
  const bolts=(x,y,w,h)=>[[x+8,y+8],[x+w-8,y+8],[x+8,y+h-8],[x+w-8,y+h-8]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="2.3" fill="#647e65"/>`).join('');
  function plant(x,y,scale=1,color='#7b9d76'){
    return `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M0 0q-5-35 7-70" fill="none" stroke="#617f5a" stroke-width="2"/><path data-paper="wall" d="M1-21q-27 1-28-23Q-7-47 1-21ZM3-37q25 0 29-25Q9-62 3-37ZM6-53q-19-6-16-25Q9-74 6-53Z" fill="${color}"/><path d="m-20-39 21 18m23-33L3-37" stroke="#c4d3a5" stroke-width="1" fill="none"/></g>`;
  }
  function skyline(lit=false){
    return `<g data-layer="distant" clip-path="url(#chapter-window)"><path data-paper="distant" d="M82 366V239l41-25 42 25v77h28V205l40-28 40 28v112h28V250l39-24 39 24v65h31V190l39-34 40 34v126h31v-88l42-27 42 27v88h30V261l42-30 41 30v54h31v-94l43-26 43 26v95h27v-67l42-28 43 28v118Z" fill="#c3d2c2"/><path data-paper="distant" d="M96 366V295h74v71m142 0v-91h61v91m184 0v-84h68v84m166 0v-95h70v95" fill="#b4c7b5"/>${lit?[131,231,331,442,548,672,754,869].map((x,i)=>`<path data-paper="cotton" d="M${x} ${254+i%2*37}h8v14h-8Z" fill="#eddaa2"/>`).join(''):''}</g>`;
  }
  function frame(s){
    const colors={workshop:'#e8e5d7',tower:'#e1e9df',greenhouse:'#e1ece3',bridge:'#dfeae5',station:'#e6ebe1'};
    return `<path d="M57 536V192Q57 91 181 91H811Q944 91 944 192V536Q510 593 57 536Z" fill="#d6c6a6"/>
      <path data-paper="cotton" d="M66 528V194Q66 104 183 104H809Q931 104 931 194V528Q510 579 66 528Z" fill="#fff4dd"/>
      <path data-paper="sky" d="M82 510V198Q82 119 187 119H805Q915 119 915 198V510Z" fill="${colors[s.room]||'#e1e9df'}"/>`;
  }
  function floor(color='#b5c5a1'){
    return `<path d="M67 484Q488 452 937 484l-23 73q-431 40-840-2Z" fill="#8fa78c"/>
      <path d="M67 478Q488 448 937 478l-25 67q-431 40-838-2Z" fill="${color}"/>
      <path d="M84 530q415 27 824-2" stroke="#e0e4c9" stroke-width="1" opacity=".6" fill="none"/>`;
  }
  function workshop(s,{gear,placed}){
    const f=s.flags;
    const network=s.pipes.map((mask,i)=>{
      const cx=424+i%3*61,cy=226+Math.floor(i/3)*57;
      const d=[[1,0,-28],[2,30,0],[4,0,28],[8,-30,0]].filter(([bit])=>mask&bit).map(([,dx,dy])=>`M${cx} ${cy}l${dx} ${dy}`).join(' ');
      return `<rect data-paper="wall" x="${cx-27}" y="${cy-25}" width="54" height="50" rx="5" fill="#8ea98e"/>${tube(d,f.power?'#557f68':'#6b8a72',10)}<circle data-paper="cotton" cx="${cx}" cy="${cy}" r="5.5" fill="#dfc489"/>`;
    }).join('');
    return `<path data-paper="wall" d="M90 199q405-106 818-7v291H90Z" fill="#efdfbf"/>
      <path d="M90 200q405-107 818-8v13Q496 110 90 215Z" fill="#7e9b85"/>
      <path d="M99 270h799M99 346h799M99 422h799m-698-150v37m92-39v38m154 39v37m102-112v37m126 39v37m102 40v31" stroke="#c2ad85" stroke-width="1" opacity=".28" fill="none"/>
      ${floor()}
      <path d="M108 470V218h12v252Zm778 0V213h12v257Z" fill="#72927a"/>
      <path data-paper="recess" d="M647 216v-57q43-29 89 0v57Z" fill="#839f90"/>
      <path data-paper="cotton" d="M656 207v-44q35-21 71 0v44Z" fill="#f4e7c5"/>
      <path d="M691 147v62m-35-27h72" stroke="#a9ba96" stroke-width="4"/>
      <path d="M135 199h194v13H134Z" fill="#cbb080"/><path d="m149 213 20 26 15-26m108 0 14 26 15-26" stroke="#6b8b72" stroke-width="4" fill="none"/>
      <path data-paper="wall" d="M157 167h25v31h-25Z" fill="#c9b58b"/><path d="M163 162h13v7h-13Z" fill="#729274"/>
      <path data-paper="cotton" d="M198 177q17-8 31 0v20h-31Z" fill="#eee2c2"/>
      ${!f.oil?placed('oil',251,140,66).replaceAll('#c7b58d','#ceaa62'):''}
      <path d="M126 426h207v56H126Z" fill="#6b917c"/>
      <path d="M138 423V301q0-66 77-66t77 66v122Z" fill="#729b83"/>
      <path data-paper="cotton" d="M151 415V302q0-52 64-52t64 52v113Z" fill="#eee1ba"/>
      <path data-paper="wall" d="M160 323h111v81H160Z" fill="#9daf8a"/>
      <path d="M143 316h142v11H143Zm-2 92h147v13H141Z" fill="#688b74"/>
      <circle data-paper="cotton" cx="215" cy="280" r="22" fill="#fff2d6"/>
      <path d="M202 285l13-5 8-14" stroke="#526e55" stroke-width="2.5" fill="none"/>
      ${gear(217,363,42,f.oiled?'#d2b36b':'#bd9170',!!f.power)}
      <path d="M142 444h173v18H142Z" fill="#c0cfaa"/><path d="M152 449h151" stroke="#688b70" stroke-width="2"/>
      ${tube('M289 303h58v-72q0-17 17-17h27','#aa9469',14)}
      <path d="M383 184h226v212H383Z" fill="#557c68"/>
      <path data-paper="cotton" d="M391 193h210v194H391Z" fill="#e9d9b6"/>${network}${bolts(383,184,226,212)}
      <path data-paper="note" d="M438 168h118v22H438Z" fill="#f5e5c2"/>
      ${[0,1,2].map(i=>`<circle cx="${477+i*20}" cy="179" r="3.3" fill="${f.power?'#73905d':'#b8b699'}"/>`).join('')}
      ${tube('M609 335h25v-91q0-12 12-12h114','#b39967',12)}
      <g transform="rotate(3 723 295)"><path data-paper="note" d="M681 254h80v87h-80Z" fill="#fff0cd"/><path d="M692 271h25v23h29m-29 0v30" stroke="#8a9b76" stroke-width="2" fill="none"/><circle cx="692" cy="271" r="3" fill="#788e66"/><circle cx="746" cy="294" r="3" fill="#c6a96d"/></g>
      <path d="M663 382h122v100H663Z" fill="#77997f"/><path data-paper="cotton" d="M654 374h140v14H654Z" fill="#ddc699"/>
      <path data-paper="recess" d="M674 397h101v57H674Z" fill="#526d55"/>
      <path d="M674 ${f.power?424:397}h101v49H674Z" fill="#adc09b"/>
      <path d="M713 ${f.power?444:419}h25" stroke="#6b8665" stroke-width="4"/>
      ${f.power&&!f.lens?placed('lens',697,402,54):''}
      <path d="M810 481V272q0-67 51-67t51 67v209Z" fill="#6c917b"/>
      <path data-paper="cotton" d="M820 480V272q0-55 41-55t41 55v208Z" fill="#f0e5c8"/>
      <path data-paper="recess" d="M830 480V274q0-43 31-43t31 43v206Z" fill="${f.power?'#66866c':'#98ab91'}"/>
      <path d="M836 467h50v-27h-43v-28h43v-28h-34v-28h34v-28h-24v-28h24" stroke="#e4d7b4" stroke-width="9" fill="none"/>
      ${tag(861,197,'02')}
      <path d="M500 116v29" stroke="#71806a" stroke-width="3"/><path d="m472 163 18-19h22l18 19Z" fill="#6e9278"/>
      <ellipse data-paper="cotton" cx="501" cy="164" rx="28" ry="5" fill="${f.power?'#f5d58d':'#d7cba5'}"/>
      ${f.power?'<path class="beacon-light" d="m480 170-20 52h81l-22-52Z" fill="#f2dba0" opacity=".17"/><g class="steam" fill="none" stroke="#b2c1a3" stroke-width="2"><path d="M179 231q-12-16 0-30M206 229q-12-17 0-35"/></g>':''}
      ${plant(798,484,.55)}<path d="M784 471h29l-5 19h-19Z" fill="#bf966a"/>`;
  }
  function tower(s,{gear}){
    const f=s.flags;
    return `${skyline(!!f.won)}${cloud(119,162,.85)}${cloud(760,171,.9)}
      <circle data-paper="cotton" cx="535" cy="173" r="34" fill="#eed7a5"/>
      <path data-paper="distant" d="M85 427q175-85 344-7 184-105 478 2v75H85Z" fill="#b6c8ad"/>
      ${floor()}
      <path d="M98 421v65m67-72v66m66-72v66m68-70v67m482-65v68m67-64v68m66-57v62" stroke="#688f78" stroke-width="6" fill="none"/>
      <path d="M88 418q104-21 230-18m453 4q82 3 152 24" stroke="#9db796" stroke-width="9" fill="none"/>
      <path d="M590 484V223h150v261Z" fill="#779780"/>
      <path data-paper="cotton" d="M602 483V225h126v258Z" fill="#f0e3c4"/>
      <path data-paper="wall" d="M614 480V231h102v249Z" fill="#d4c39d"/>
      <path d="M617 258h97m-97 47h97m-97 47h97m-97 47h97m-97 47h97m-62-187v23m28 24v22m-28 24v22m28 25v22" stroke="#b5a581" opacity=".4" stroke-width="1" fill="none"/>
      <path d="m577 231 25-31h126l25 31Z" fill="#678c76"/>
      <path data-paper="cotton" d="M598 198V160q65-39 133 0v38Z" fill="${f.won?'#f4d58f':'#d6e1cc'}"/>
      <path d="M605 162v34m59-55v55m60-35v35" stroke="#7c997b" stroke-width="5"/>
      <path d="M590 160 621 124h87l31 36Z" fill="#72947b"/>
      <path d="M616 130h96" stroke="#b7c9a4" stroke-width="1.5"/>
      <circle data-paper="cotton" cx="665" cy="265" r="26" fill="#f8ebcb"/>
      <path d="M665 248v18l-12 7" stroke="#66846a" stroke-width="3" fill="none"/>
      <path d="M624 305h79v115h-79Z" fill="#628d73"/>
      <circle data-paper="cotton" cx="665" cy="342" r="29" fill="#d8c38c"/>
      <circle data-paper="recess" cx="665" cy="342" r="22" fill="${f.lensFitted?'#bdd4c2':'#426b56'}"/>
      ${f.lensFitted?'<path d="m650 344 19-19m-15 33 24-24" stroke="#f8f3dc" stroke-width="3"/>':'<path d="M653 342h24m-12-12v24" stroke="#a9c19a" stroke-width="3"/>'}
      <path data-paper="cotton" d="M640 391h49v13h-49Z" fill="#e8d9ad"/>
      <path d="M651 390v15m13-15v15m13-15v15" stroke="#6d8668" stroke-width="2"/>
      ${gear(573,436,35,'#b8ba92',!!f.won)}${gear(526,453,24,'#d1b77c',!!f.won)}
      <path data-paper="wall" d="M141 483v-97q44-45 89 0v97Z" fill="#82a18a"/>
      <path data-paper="cotton" d="m135 386 49-36 51 36-50 30Z" fill="#e3d5ae"/>
      <circle cx="184" cy="386" r="12" fill="#78947a"/>
      <g transform="rotate(-4 239 317)"><path data-paper="note" d="M164 269h146v88l-14 10H165Z" fill="#fff0d0"/><path data-paper="cotton" d="M296 354h14l-14 13Z" fill="#decca3"/>
      <path d="M184 336h45v-37h47v45" stroke="#bd9e60" stroke-width="2.5" fill="none"/><path d="m219 342 19-19m-19-16 19-18m29 2 17 18" stroke="#6d9483" stroke-width="3"/>
      <circle cx="277" cy="347" r="4" fill="#6a8a6b"/><circle cx="177" cy="281" r="2.5" fill="#9a8d67"/></g>
      ${tag(666,115,'03')}
      ${plant(856,486,1.05)}<path d="M833 461h47l-8 34h-31Z" fill="#ba936a"/>
      <g transform="translate(786 401)"><path d="M-16 0q-12-23 8-20 13-16 21-4 4 10-12 23Z" fill="#7e9e83"/><path d="m13-23 11 4-12 3M-8 0v8m10-8v8" stroke="#547b61" stroke-width="1.5"/><circle cx="8" cy="-23" r="1.8" fill="#354f42"/></g>
      ${f.won?'<path class="beacon-light" d="M630 179 103 146v132Zm69 0 211-39v110Z" fill="#eed38e" opacity=".18"/>':''}`;
  }
  function greenhouse(s,{placed}){
    const f=s.flags;
    return `${cloud(133,144,.8)}${cloud(755,143,.85)}${skyline(true)}
      <path d="M102 480V263q0-130 389-135 393 5 393 135v217Z" fill="#789d85"/>
      <path data-paper="cotton" d="M114 477V264q0-117 377-122 381 5 381 122v213Z" fill="#eae5ca"/>
      <path data-paper="sky" d="M126 475V266q0-106 365-111 369 5 369 111v209Z" fill="#d8e5d8"/>
      <path data-paper="distant" d="M128 363q40-87 95-45 65-95 121-17 73-88 142-8 71-103 153-7 65-81 106-16 67-26 114 46v158H128Z" fill="#c2d4b5"/>
      <path d="M122 264h740m-740 104h740M286 169v306M492 145v330m206-306v306" stroke="#7fa087" stroke-width="7" fill="none"/>
      <path d="M125 261h736M283 173v296M489 151v318M695 173v296" stroke="#c6d6b9" stroke-width="2" fill="none"/>
      <path data-paper="cotton" d="m145 249 48-47-24 47Zm194 2 43-71-22 71Zm229 0 43-65-23 65Zm173-1 27-35-13 35Z" fill="#edf0df"/>
      ${floor()}
      <path d="M122 360h205v17H122Zm18 17h9v101h-9Zm166 0h10v101h-10Z" fill="#78967a"/>
      <path data-paper="cotton" d="M116 355h218v11H116Z" fill="#dcc59a"/>
      <path d="M134 337h26l-4 18h-18Z" fill="#c29e74"/>${plant(147,338,.45)}
      ${!f.arm?placed('arm',143,293,64).replaceAll('#9cae96','#6d9784'):''}
      <path d="M267 182h54" stroke="#729176" stroke-width="5"/>
      ${!f.grip?placed('grip',264,189,64).replaceAll('#bca07d','#b98260'):''}
      <path d="M383 474V326h178v148Z" fill="#709781"/>
      <path data-paper="cotton" d="M393 338h157v124H393Z" fill="#e9dfbc"/>
      <path data-paper="wall" d="M401 349h140v102H401Z" fill="#a9c0a0"/>${bolts(383,326,178,148)}
      <circle data-paper="cotton" cx="436" cy="403" r="29" fill="#ead8ae"/>
      <circle data-paper="recess" cx="436" cy="403" r="21" fill="#668a70"/>
      ${f.pumpFitted?placed('crank',401,368,70):'<circle data-paper="cotton" cx="436" cy="403" r="8" fill="#b5c7a4"/>'}
      <path d="M384 317h177v10H384Z" fill="#71927a"/>
      ${s.water.map((v,i)=>`<rect x="${390+i*57}" y="230" width="45" height="83" rx="10" fill="#799c8b"/><rect data-paper="cotton" x="${394+i*57}" y="234" width="37" height="74" rx="7" fill="#f3ecd4"/>${v?`<rect data-paper="wall" x="${397+i*57}" y="${304-v*9}" width="31" height="${v*9}" rx="4" fill="#8fb8b1"/>`:''}<path d="M${399+i*57} ${304-[2,4,3][i]*9}h27" stroke="#a3834d" stroke-width="2" stroke-dasharray="4 3"/>`).join('')}
      ${tube('M561 431h67q14 0 14-14v-17h159',f.watered?'#699b91':'#83a48a',10)}
      <path data-paper="recess" d="M632 440h190l-14 41H645Z" fill="#916b48"/>
      <path d="M636 445h183l-12 37H648Z" fill="#c09c70"/>
      <path data-paper="cotton" d="M627 436h199v12H627Z" fill="#dcc49a"/>
      ${[659,716,779].map((x,i)=>f.watered?plant(x,437,[1.12,.95,1.28][i],['#789f6d','#93af79','#678f6d'][i]):`<path d="M${x} 436q-10-29-26-20m26 20q9-32 25-22" stroke="#939b71" stroke-width="3" fill="none"/>`).join('')}
      ${f.watered&&!f.bridgeKey?placed('bridgeKey',699,414,46):''}
      <path d="M843 480V286q35-41 70 0v194Z" fill="#72957c"/>
      <path data-paper="cotton" d="M851 479V290q27-32 54 0v189Z" fill="#eaddb8"/>
      <path data-paper="recess" d="M858 478V293q20-24 40 0v185Z" fill="${f.watered?'#7f9c78':'#adc09a'}"/>
      <path d="M867 371h25m-9-9 9 9-9 9" stroke="#f2e4c1" stroke-width="3" fill="none"/>
      ${tag(878,263,'04')}${[207,349,603,762].map((x,i)=>`<path data-paper="cotton" d="M${x} ${166+i%2*14}q-10 16 0 19 10-3 0-19Z" fill="#a7c6bc"/>`).join('')}`;
  }
  function bridge(s,{gear,placed}){
    const f=s.flags,angle=Math.max(-10,Math.min(10,(s.weights[2]+s.weights[3]*2-s.weights[0]*3-s.weights[1])*.9));
    return `${skyline(true)}${cloud(129,159,.9)}${cloud(745,160,.9)}
      <path data-paper="distant" d="M82 429q104-63 230-12 95-50 221-2 173-69 380 15v87H82Z" fill="#aac4aa"/>
      <path d="M67 484Q488 452 937 484l-23 73q-431 40-840-2Z" fill="#7d9f91"/>
      <path data-paper="wall" d="M69 459q425-32 865 0l-20 85q-415 40-840-2Z" fill="#a8c6ba"/>
      <path data-paper="cotton" d="M114 504q147-17 278 0 151 16 296-4 85-12 183 0l-5 8q-99-8-184 5-145 19-292-1-134-14-278 1Z" fill="#dae4ce"/>
      <path d="M134 535q163-14 304 0 170 11 403-6" stroke="#edf0d9" stroke-width="2" fill="none"/>
      <path d="M75 443q236-26 458 4v40q-250 14-458-1Z" fill="#74957b"/>
      <path data-paper="wall" d="M78 435q229-25 455 2v22q-224-17-457 10Z" fill="#bdc9a3"/>
      <path d="M793 444q61-17 131-5v49H793Z" fill="#74957b"/><path data-paper="wall" d="M793 435q62-15 132-2v24q-69-8-132 6Z" fill="#bdc9a3"/>
      <path d="M524 480V223h17v257Zm269 0V223h17v257Z" fill="#638b75"/>
      <path d="M510 210h313v20H510Z" fill="#6d957f"/>
      <path data-paper="cotton" d="M522 214h289v5H522Z" fill="#c4d3af"/>
      <path d="m521 231 26 39 8-5-21-34m247 0-21 34 8 5 26-39" stroke="#85a18a" stroke-width="7" fill="none"/>
      ${f.bridgeOpen?`<path d="M533 457h265v25H533Z" fill="#b89c6c"/><path data-paper="cotton" d="M534 452h263v9H534Z" fill="#e6d5ac"/><path d="M552 455v26m37-26v26m37-26v26m37-26v26m37-26v26m37-26v26m37-26v26" stroke="#8c7b56" stroke-width="1.5"/>${tube('M546 233v211M785 233v211','#879c7f',4)}`:`<path d="m536 475 119-194 21 13-119 192Z" fill="#b89c6c"/><path data-paper="cotton" d="m540 471 115-184 6 4-116 186Z" fill="#e6d5ac"/><path d="M659 282 791 230" stroke="#6c8873" stroke-width="3" fill="none"/>`}
      <path d="M107 269h126v181H107Z" fill="#6b927a"/><path data-paper="cotton" d="M116 278h108v164H116Z" fill="#e7d9b6"/>
      <path data-paper="wall" d="M124 285h92v149h-92Z" fill="${f.cabinetOpen?'#8ca389':'#becaab'}"/>
      ${f.cabinetOpen?gear(170,337,26,'#d1b477'):placed('bridgeKey',143,309,55)}<circle cx="203" cy="374" r="5" fill="#af8957"/>
      <path d="M336 408h119v14H336Zm53-165h14v165h-14Z" fill="#6b8f73"/>
      <path data-paper="cotton" d="m376 408 20-44 20 44Z" fill="#d7c394"/>
      <g transform="rotate(${angle} 396 242)"><path d="M278 237h208v11H278Z" fill="#7c9f80"/>${s.weights.map((v,i)=>`<path d="M${[291,361,431,466][i]} 247v48" stroke="#6a8970" stroke-width="2"/><rect x="${[275,345,415,450][i]}" y="293" width="32" height="${v*10+18}" rx="5" fill="#c7aa70"/><path data-paper="cotton" d="M${[280,350,420,455][i]} 298h22v24h-22Z" fill="#f1e4bd"/><text x="${[291,361,431,466][i]}" y="316" font-family="Georgia,serif" font-size="17" text-anchor="middle" fill="#52664c">${v}</text>`).join('')}</g>
      <circle data-paper="cotton" cx="396" cy="242" r="9" fill="#ddc68e"/>
      <path d="M487 457h65v19h-65Z" fill="#8ca680"/><path d="M519 457l${f.bridgeOpen?'18 -26':'-14 -54'}" stroke="#587e63" stroke-width="7"/>
      <circle cx="${f.bridgeOpen?537:505}" cy="${f.bridgeOpen?431:403}" r="10" fill="#bc815b"/>
      <path d="M813 413h71v41h-71Z" fill="#bf9d6d"/><path data-paper="cotton" d="M811 413h75v10h-75Z" fill="#e1c99c"/>
      <path d="M836 413v-10h22v10m-10 23v9" stroke="#72876a" stroke-width="3" fill="none"/>
      ${f.bridgeOpen&&!f.mainspring?placed('mainspring',832,416,32):''}
      <path d="M903 448V306" stroke="#688b71" stroke-width="6"/><path data-paper="cotton" d="M872 302h52l11 17-11 17h-52Z" fill="#eee0bd"/>
      <path d="M882 319h33m-9-8 9 8-9 8" stroke="#65886a" stroke-width="2.5" fill="none"/>
      ${tag(668,202,'05')}
      <path d="M277 181h48v43h-48Z" fill="#d8bc81"/><path d="M282 180q19-30 38 0m-44 46h51" stroke="#708b6b" stroke-width="3" fill="none"/>
      ${plant(95,460,.55)}${plant(915,460,.55)}`;
  }
  function station(s,{gear,placed}){
    const f=s.flags;
    return `${skyline(true)}${cloud(133,148,.8)}${cloud(780,158,.8)}
      <path data-paper="wall" d="M114 243h502v238H114Z" fill="#eddfbf"/>
      <path d="M130 292h468m-468 63h468m-468 64h468m-385-125v31m98 31v31m122-94v31m81 32v31" stroke="#c0ad87" stroke-width="1" opacity=".3" fill="none"/>
      ${floor('#c6c9a4')}
      <path d="M70 502q435 26 855-3M74 535q438 27 843-3" stroke="#698c7a" stroke-width="4" fill="none"/>
      ${Array.from({length:20},(_,i)=>`<path d="M${96+i*42} ${501+Math.sin(i/6)*9}l-8 33" stroke="#c2a87a" stroke-width="6"/>`).join('')}
      <path d="m89 224 44-67h450l43 67Z" fill="#719782"/>
      <path data-paper="cotton" d="m141 164 25 0-22 59h-33Zm76 0h25l-14 59h-33Zm76 0h25l-6 59h-33Zm76 0h25l3 59h-33Zm76 0h25l11 59h-33Zm76 0h25l19 59h-33Z" fill="#e9e2c4"/>
      <path d="M87 224h540v13q-18 16-36 0-18 16-36 0-18 16-36 0-18 16-36 0-18 16-36 0-18 16-36 0-18 16-36 0-18 16-36 0-18 16-36 0-18 16-36 0-18 16-36 0-18 16-36 0-18 16-36 0-18 16-36 0-18 16-36 0Z" fill="#527d65"/>
      <path d="M112 242h11v235h-11Zm484 0h11v235h-11Z" fill="#688d73"/>
      <circle cx="357" cy="213" r="30" fill="#d0b782"/><circle data-paper="cotton" cx="357" cy="213" r="24" fill="#fff0ce"/>
      <path d="M357 196v18l13 7" stroke="#64816a" stroke-width="2.5" fill="none"/>
      <g transform="rotate(-2 190 324)"><path data-paper="note" d="M138 265h105v109l-12 10h-93Z" fill="#fff0ce"/>
      <path data-paper="cotton" d="M231 372h12l-12 12Z" fill="#dfcda4"/>
      <path d="M150 294h79m-79 25h79m-79 25h79" stroke="#c0aa7f" stroke-width="1.5"/>
      <circle cx="176" cy="280" r="4" fill="#6f9371"/><path d="m198 276 5 10 5-10" stroke="#ae8d55" fill="none" stroke-width="2"/>
      <circle cx="147" cy="274" r="2.4" fill="#9b8c67"/></g>
      <path d="M269 301h123v174H269Z" fill="#6e977d"/><path data-paper="cotton" d="M279 311h103v153H279Z" fill="#e8daba"/>
      <path data-paper="wall" d="M287 320h87v136H287Z" fill="#a9bd95"/>
      <circle data-paper="cotton" cx="329" cy="352" r="33" fill="#f2e6c4"/><circle data-paper="recess" cx="329" cy="352" r="25" fill="#62836a"/>
      ${f.springFitted?placed('mainspring',302,325,54):'<circle data-paper="cotton" cx="329" cy="352" r="12" fill="#a4b88f"/>'}
      <path d="M290 408h79" stroke="#6e8c69" stroke-width="3"/>${gear(329,434,20,'#d6b56d',!!f.springFitted)}
      <path d="M428 275h119v141H428Z" fill="#668e77"/><path data-paper="cotton" d="M437 284h101v123H437Z" fill="#ded1ac"/>${bolts(428,275,119,141)}
      ${[0,1,2].map(i=>`<circle data-paper="recess" cx="488" cy="${303+i*32}" r="12" fill="#69836a"/><circle data-paper="cotton" cx="488" cy="${303+i*32}" r="8" fill="${f.routeReady&&i===2?'#e8cf87':'#b6c4a0'}"/>`).join('')}
      <path d="M483 416h11v58h-11Z" fill="#72917a"/>
      <path d="M637 296h236v8H637Z" fill="#b6c5a0"/>
      <g transform="translate(${f.finished?35:0} 0)">
      <path d="M641 349q0-37 42-37h138q42 0 42 37v106H641Z" fill="#719c8d"/>
      <path data-paper="wall" d="M651 351q0-27 33-27h136q33 0 33 27v96H651Z" fill="#93b4a0"/>
      <path d="M630 342q121-22 244 0l-9-19q-116-23-227 0Z" fill="#5b8373"/>
      <path data-paper="cotton" d="M661 354h68v53h-68Zm84 0h94v53h-94Z" fill="#f5e8c7"/>
      <path data-paper="recess" d="M668 361h54v39h-54Zm84 0h80v39h-80Z" fill="#c3d8c5"/>
      <path d="M693 363v34m98-34v34" stroke="#f1e6c4" stroke-width="3"/>
      <path data-paper="cotton" d="M641 417h222v9H641Z" fill="#e9d6ab"/>
      <rect data-paper="note" x="722" y="414" width="44" height="30" rx="2" fill="#f2e6c5"/>
      <path d="m723 417 21 15 21-15" stroke="#9c8256" stroke-width="1.4" fill="none"/>
      <path d="M641 448h222v9H641Z" fill="#648470"/>
      ${[679,821].map(x=>`<circle cx="${x}" cy="459" r="21" fill="#527761"/><circle data-paper="cotton" cx="${x}" cy="459" r="14" fill="#cebc8e"/><circle cx="${x}" cy="459" r="6" fill="#7c9876"/><path d="M${x-10} 459h20m-10-10v20" stroke="#e8dcb9" stroke-width="1.5"/>`).join('')}
      <circle cx="852" cy="431" r="5" fill="${f.routeReady?'#f2d48f':'#d8c492'}"/></g>
      ${tag(751,284,'06')}${plant(95,478,.7)}<path d="M80 462h31l-5 24H86Z" fill="#bd966c"/>
      ${f.finished?'<path d="M730 188q44-28 88 0m-53 15 18-5 17 8" stroke="#97b09a" stroke-width="2" fill="none"/>':''}`;
  }
  function scene(s,x,helpers){
    const scenery=({workshop,tower,greenhouse,bridge,station})[s.room](s,helpers);
    return compose(s,x,helpers,scenery);
  }
  function compose(s,x,helpers,scenery){
    const start={workshop:551,tower:430,greenhouse:340,bridge:265,station:570};
    return helpers.defs+P.defs(prefix,paper)+`<defs><clipPath id="chapter-window"><path d="M82 510V198Q82 119 187 119H805Q915 119 915 198V510Z"/></clipPath><filter id="chapter-ground-soft" x="-25%" y="-80%" width="150%" height="260%"><feGaussianBlur stdDeviation="1.5"/></filter></defs><rect width="1000" height="620" fill="#f8ecd5"/><rect width="1000" height="620" fill="url(#chapter-cotton-fiber)" opacity=".2" style="mix-blend-mode:multiply"/>`+
      '<g class="chapter-illustration" stroke-linecap="round" stroke-linejoin="round">'+P.cut(frame(s)+scenery,prefix,{...paper,keepStroke:true})+P.cut(helpers.hero(s,x??start[s.room]??330,helpers.robot,prefix),prefix,{...paper,keepStroke:true,stock:'hero'})+'</g>';
  }
  const api={scene,compose,floor,plant,cloud,skyline,tag,tube};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.ClockworkChapters=api;
})(typeof window!=='undefined'?window:globalThis);
