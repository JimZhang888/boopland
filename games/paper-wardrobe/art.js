/* Shared composition for the studio, album and self-contained postcard. */
(() => {
  'use strict';
  const E=window.PaperWardrobe;
  const path=(d,fill='none',extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
  const line=(d,extra='')=>path(d,'none',extra);
  const ellipse=(cx,cy,rx,ry,fill,extra='')=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
  const rect=(x,y,w,h,fill,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
  const group=(s,extra='')=>`<g ${extra}>${s}</g>`;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
  let serial=0;
  const star=(x,y,r=6,c='#c7b987')=>path(`M${x} ${y-r}l${r*.28} ${r*.68} ${r*.72} ${r*.32}-${r*.72} ${r*.28}-${r*.28} ${r*.72}-${r*.28}-${r*.72}-${r*.72}-${r*.28} ${r*.72}-${r*.32}Z`,c);
  function flower(x,y,r=6){return group(Array.from({length:5},(_,i)=>ellipse(x,y-r*.6,r*.38,r*.7,'#f4edd7',`transform="rotate(${i*72} ${x} ${y})"`)).join('')+ellipse(x,y,r*.3,r*.3,'#baa477'));}
  const sceneColors = {
    bookshop: '#e8ecdf',
    meadow: '#e9ecd9',
    concert: '#dde1e8',
    gallery: '#efe9dc',
    seaside: '#e3ede7',
    night: '#dbe1e7'
  };
  function scene(id) {
    const paper = rect(0, 0, 520, 640, sceneColors[id] || sceneColors.bookshop, 'stroke="none"');
    const plate = window.WardrobeSceneArt?.[id];
    // The postcard uses this same SVG as an image, so scenery must travel with it.
    return plate ? paper + `<image href="${plate}" width="520" height="640" preserveAspectRatio="xMidYMid slice"/>` : paper;
  }
  function sticker(id){let s='';
    if(id==='pressedFlowers')s+=group(line('M46 589q17-26 14-68m-10 56-13-21m18 9 21-12','stroke="#738558" stroke-width="2.5"')+path('M51 578q-20-1-23-14 12-1 23 14Zm6-22q2-19 16-22-2 15-16 22Z','#8da474')+flower(60,520,12)+flower(38,549,8)+flower(77,549,9)+path('M30 575l53 10-4 13-52-11Z','#e6ceafd0','stroke="none"'),'transform="rotate(-9 60 560)"');
    if(id==='postage')s+=group(rect(416,515,73,89,'#f5f0dd','stroke="#a3b9a8" stroke-dasharray="3 4" stroke-width="4"')+rect(425,524,55,59,'#c6d5bd')+path('M430 575 443 552l13 15 11-19 8 27Z','#92a388')+ellipse(442,538,7,7,'#eee5c4')+line('M430 593h43','stroke="#a2aa91"'),'transform="rotate(9 450 560)"');
    if(id==='littleCat'){
      const ginger='#dfaa6d',cream='#fff0cf';
      const cat=ellipse(447,593,41,5,'#875733','opacity=".15" stroke="none"')+
        path('M453 577C478 566 481 549 475 542C471 537 476 532 480 535C494 545 489 579 463 588Z',ginger)+
        line('M480 554l7 2m-11 9 7 4','stroke="#af7043" stroke-width="4"')+
        path('M422 568Q440 550 459 566Q472 577 469 589Q462 596 426 592Z',ginger)+
        path('M421 563q21-3 23 23l-3 5h-16Z',cream,'stroke="none"')+
        path('M449 571q3-6 10-4m-5 9q5-4 10-3','none','stroke="#ad7243" stroke-width="3.6"')+
        path('M409 544Q406 529 411 525L425 534Q431 532 437 534L450 525Q454 533 451 545C463 575 396 579 409 544Z',ginger)+
        path('M412 541l-1-11 9 7M441 537l7-6v10','#e38c72','stroke="none"')+
        path('M425 535l2 6m6-6-1 5m-20 10 4 2m31-2-4 2','none','stroke="#b8743f" stroke-width="3"')+
        ellipse(430,559,12,7,cream,'stroke="none"')+
        line('M417 551q3 4 7 0m12 0q4 4 7 0m-15 5 2 2 2-2m-2 2q-3 5-6 2m6-2q3 5 6 2M414 557l-10-2m10 5-9 2m40-5 10-2m-10 5 9 2','stroke-width="1.9"')+
        ellipse(425,589,9,5,cream)+ellipse(442,589,9,5,cream);
      s+=group(cat,'stroke="#775235" stroke-width="2"');
    }
    if(id==='sparkles')s+=star(62,455,13)+star(445,225,14)+star(425,577,10)+star(94,204,7)+line('M61 437v-8m-20 26h-7m411-251v-8','stroke="#baa976"');
    return group(s,'stroke="#85734e" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"');
  }
  // Source coordinates are the individual transparent sprites, in native pixels.
  // One standing pose for every item. Hats, hair volume and hem length never
  // resize the model. Measure cuffs and waist seams against the same landmarks.
  const model=window.WardrobeModel,pose=model.pose,fit=model.fit;
  const cards=window.WardrobeSprites;
  const sprites={...window.WardrobeBody,...window.WardrobeWear};
  const skinColors=['#ffdbb8','#dc996c','#a66342'];
  const portraits={
    // chin x, chin y, scale, crown of head (without bun), centre of lips
    himeBlack:[352,610,.164,43,515],pixieBlack:[350,606,.164,42,513],twinBlack:[352,609,.164,44,515],
    honeyBob:[190,292,.329,42,246],inkBraid:[149,282,.340,41,236],chestnutWaves:[200,286,.337,41,241],
    cloudBun:[143,352,.328,42,309],shortAsh:[151,319,.326,34,272],rosePony:[138,329,.331,39,283],
    ribbonBraid:[170,292,.324,43,243],
    straightLob:[190,354,.265,43,296],collarWaves:[210,357,.264,43,300],pearlLob:[191,355,.265,43,296],
    sportPony:[175,420,.265,40,365],doubleBun:[207,384,.262,47,328],braidedUpdo:[184,429,.263,38,372]
  };
  // Sleeve anchors measured from the fixed centre line and shoulder.
  const cuffs={
    oatKnit:[63,172],
    sageCardigan:[70,172],
    sailorShirt:[58,75],
    blueStripe:[68,172],
    linenShirt:[57,72],
    cocoaVest:[64,172],
    lilacKnit:[64,172],
    fernBlouse:[58,74],
    pinafore:[56,82],
    teaDress:[56,73],
    nightDress:[53,76],
    linenDress:[56,82],
    starDress:[53,71],
    petalDress:[55,77],
    laceCami:[49,29],
    coralCami:[49,29],
    daisyTank:[49,29],
    mintCrop:[49,29],
    navyCrop:[49,29],
    peachCrop:[49,29],
    courtPolo:[55,62],
    yogaTee:[51,34],
    trackZip:[82,183],
    sailorSwim:[49,29],
    dotSwim:[49,29],
    surfSuit:[54,56],
    rubyGown:[54,49],
    ivyGown:[54,47],
    champagneGown:[54,47],
    iceGown:[54,48],
    violetGown:[54,46],
    noirGown:[54,43],
    sandCoat:[81,180],
    forestJacket:[80,180],
    woolCoat:[76,180],
    blueBolero:[77,180],
    rainCape:[80,180],
    lilacCoat:[79,180]
  };
  function picture(id,x,y,w,h){
    return `<image href="${sprites[id][2]}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
  }
  // A projected piece keeps its position on the full-size master after trimming.
  function registered(id){
    const {x,y}=fit[id],[w,h]=sprites[id];
    return picture(id,x,y,w,h);
  }
  function centre(id,y,w,h){return picture(id,260-w/2,y,w,h);}
  function clip(id,shape,art){
    return `<defs><clipPath id="${id}">${path(shape,'white')}</clipPath></defs>`+group(art,`clip-path="url(#${id})"`);
  }
  function defs(p){
    return `<defs>
      <pattern id="${p}grain" width="27" height="21" patternUnits="userSpaceOnUse"><path d="m1 4 2 .2m11 6 1-1M6 16l2-.3" stroke="#747969" opacity=".09" stroke-width=".7"/></pattern>
      <filter id="${p}cut" x="-10%" y="-6%" width="120%" height="112%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="2.5"/>
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 .975  0 0 0 0 .9  0 0 0 16 -1.3" result="paper"/>
        <feOffset dx="1.4" dy="2.4"/>
        <feGaussianBlur stdDeviation="1.8"/>
        <feColorMatrix values="0 0 0 0 .3  0 0 0 0 .13  0 0 0 0 .05  0 0 0 .34 0" result="shade"/>
        <feMerge><feMergeNode in="shade"/><feMergeNode in="paper"/></feMerge>
      </filter>
      ${[[.91,.77,.68],[.72,.52,.43]].map((v,i)=>`<filter id="${p}tone${i+1}" color-interpolation-filters="sRGB"><feComponentTransfer>${v.map((n,k)=>`<feFunc${'RGB'[k]} type="linear" slope="${n}"/>`).join('')}</feComponentTransfer></filter>`).join('')}
    </defs>`;
  }
  const palettes={
    hairColor:['','#232329','#995137','#dca557','#b96578','#77629b'],
    lipColor:['','#e87761','#cf506a','#b82438','#a54261','#954c3e']
  };
  function hair(outfit,p){
    const {hair:id,hairColor,lipColor,skin}=outfit;
    const [cx,cy,k,,lipY]=portraits[id], [w,h]=sprites[id];
    const portrait=picture(id,260-cx*k,pose.chin-cy*k,w*k,h*k);
    const face=hairColor?`<use href="#${p}portrait"/>`:portrait;
    let result=skin?group(face,`filter="url(#${p}tone${skin})"`):face;
    if(hairColor){
      // Keep the painted pencil shading. Isolate the face and its fine features
      // before mapping the remaining luminance range to the selected dye.
      const rgb=palettes.hairColor[hairColor].slice(1).match(/../g).map(c=>parseInt(c,16)/255);
      // Preserve highlights on black hair and lift its dark midtones for other dyes.
      const tones=n=>hairColor===1?[.025,n*.62,n,n+.16,n+.52]:
        E.byId[id].color==='black'?[n*.28,n,n*.7+.3,n*.45+.55,n*.2+.8]:
        [n*.12,n*.57,n,n*.67+.33,n*.25+.75];
      const ramp=rgb.map((n,i)=>`<feFunc${'RGB'[i]} type="table" tableValues="${tones(n).join(' ')}"/>`).join('');
      result=`<defs>
        <g id="${p}portrait">${portrait}</g>
        <filter id="${p}dye" color-interpolation-filters="sRGB">
          <feColorMatrix type="saturate" values="0"/><feComponentTransfer>${ramp}</feComponentTransfer>
        </filter>
        <filter id="${p}blur"><feGaussianBlur stdDeviation="1.45"/></filter>
        <filter id="${p}skinKey" color-interpolation-filters="sRGB">
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  5 3 0 0 -6.18"/>
          <feComposite in2="SourceGraphic" operator="in"/>
        </filter>
        <clipPath id="${p}oval"><path d="M227 102Q228 77 246 67Q260 59 274 67Q292 77 293 102L300 106L293 119L285 120Q260 153 235 120L227 119L220 106Z"/></clipPath>
        <mask id="${p}locks" maskUnits="userSpaceOnUse" x="163" y="0" width="194" height="212">
          <rect x="163" width="194" height="212" fill="white"/>
          <g clip-path="url(#${p}oval)"><g filter="url(#${p}skinKey)">${face}</g></g>
          <path d="M232 95Q260 90 288 95V108Q260 163 232 108Z" filter="url(#${p}blur)"/>
        </mask>
      </defs>`+result+group(face,`mask="url(#${p}locks)" filter="url(#${p}dye)"`);
    }
    if(lipColor){
      const y=pose.chin-(cy-lipY)*k;
      result+=group(path('M-8 -1Q-4 0 -2 -1L0 -.4L2 -1Q4 0 8 -1Q0 8 -8 -1Z',palettes.lipColor[lipColor],'opacity=".83"')+
        line('M-8 -1Q0 2 8 -1','stroke="#702822" stroke-width=".6" opacity=".67"')+
        line('M-2 1.8h2','stroke="white" opacity=".62" stroke-width=".55"'),`transform="translate(260 ${y})"`);
    }
    return result;
  }
  function shoulders(p){
    const skin=`url(#${p}peach)`;
    return `<defs><linearGradient id="${p}peach"><stop stop-color="#fbc69d"/><stop offset=".07" stop-color="#ffd5b2"/><stop offset=".23" stop-color="#ffcca5"/><stop offset=".52" stop-color="#ffdfbf"/><stop offset=".8" stop-color="#ffcca5"/><stop offset=".93" stop-color="#ffd5b2"/><stop offset="1" stop-color="#fbc69d"/></linearGradient>
      <linearGradient id="${p}join" gradientUnits="userSpaceOnUse" x1="0" y1="179" x2="0" y2="193">
        <stop stop-color="#fff"/><stop offset="1" stop-color="#000"/>
      </linearGradient>
      <mask id="${p}blend"><rect x="195" y="124" width="130" height="86" fill="url(#${p}join)"/><rect x="221" y="163" width="78" height="44" fill="white"/></mask>
    </defs>`+
      path(model.shoulder,skin,`mask="url(#${p}blend)"`)+
      line(model.edge,`mask="url(#${p}blend)" stroke="#b07048" stroke-width=".8"`)+
      line('M238 156Q249 156 256 160M282 156Q271 156 264 160','stroke="#d39569" stroke-width=".8"');
  }
  // One torso runs from the jaw to the top of the leg artwork. Only the visible
  // parts change with the neckline, sleeve type and waistband.
  function torso(p,shirt,coat){
    const bare=cuffs[shirt]?.[1]===29;
    const base=path(model.waist,
      `url(#${p}peach)`,'stroke="#ad6943" stroke-width=".9"')+
      line('M259 246q1 2 2 0','stroke="#bc805e" stroke-width="1.4" stroke-linecap="round"');
    const body=base+shoulders(p)+
      path('M250 128Q260 135 270 128L270 136Q260 144 250 136Z','#9c4829','opacity=".11"');
    // Narrow tops and dresses can reveal the side seams if the entire torso
    // is drawn under them. Omit skin covered by opaque fabric.
    if(bare&&!coat)return clip(p+'torso','M191 124H329V'+(E.byId[shirt].kind==='crop'?269:196)+'H191Z',body);
    // Clavicle coverage follows the actual collar instead of a rectangular patch.
    const width=coat?18:E.byId[shirt].kind==='tee'?27:({
      oatKnit:19,sageCardigan:22,sailorShirt:20,blueStripe:31,
      linenShirt:18,cocoaVest:19,lilacKnit:21,fernBlouse:27,courtPolo:18,
      trackZip:16,yogaTee:26,starDress:31,noirGown:41,iceGown:29,violetGown:28,
      rubyGown:25,ivyGown:25,champagneGown:28,nightDress:28,teaDress:23,
      surfSuit:17,linenDress:22
    })[shirt]||20;
    const lower=coat&&E.byId[shirt].kind==='crop'?268:197;
    return clip(p+'torso',`M245 124H275V143L${260+width} 149L293 175V${lower}H227V175L${260-width} 149L245 143Z`,body);
  }
  function hat(id,style){
    const y=portraits[style][3],high=style==='cloudBun'?12:0;
    if(fit[id]?.anchor==='hairline')return centre(id,y-18-high,113,80);
    switch(id){
      case 'crystalCrown':return centre(id,y-12,65,36);
      case 'daisyCrown':return centre(id,y-4,96,39);
      case 'strawHat':return centre(id,y-20-high,144,66);
      case 'roseBow':return group(picture(id,277,y+4,42,39),'transform="rotate(18 300 80)"');
      case 'leafClip':return picture(id,279,y+26,28,18);
      case 'starClip':return picture(id,277,y+26,23,24);
      default:return '';
    }
  }
  function collar(id,shirt){
    if(fit[id]?.anchor==='throat'){
      // Keep the pendant above the buttons and bow of a closed neckline.
      return fit[shirt]?.neck==='closed'?centre(id,138,26,21):centre(id,142,33,27);
    }
    if(E.byId[id]?.kind==='neck')return centre(id,145,38,id==='daisyChain'?23:34);
    if(id==='softScarf')return centre(id,136,69,76);
    if(id==='pearlCollar')return centre(id,146,45,32);
    if(id==='ribbonScarf')return centre(id,140,52,56);
    return '';
  }
  function crossbody(id){
    const [w,h]=sprites[id];
    const width=id==='canvasTote'?58:id==='bluePurse'?48:54;
    const strap='M292 159Q260 219 211 297';
    const leather={bookBag:'#b26b39',canvasTote:'#e1cdab',leafSatchel:'#798360',bluePurse:'#889baf'}[id];
    return group(line(strap,'stroke="#754928" stroke-width="7.8"')+line(strap,`stroke="${leather}" stroke-width="5.4"`)+
      line(strap,'stroke="#fff1ca" stroke-width=".7" stroke-dasharray="2 2" opacity=".75"')+
      group(rect(244,234,9,12,'none','rx="1" stroke="#6e4328" stroke-width="3"')+rect(244,234,9,12,'none','rx="1" stroke="#ebc584" stroke-width="1.5"'),'transform="rotate(36 249 240)"')+
      group(picture(id,211-width/2,290,width,width*h/w),'transform="rotate(7 211 290)"'),'stroke-linecap="round"');
  }
  // The painted arm is mirrored at the centreline. Fit its wrist inside the cuff.
  function sleeves(p,garment,y){
    if(fit[garment]?.sleeve==='short'){
      const {wrist,wristY}=fit.fitArm;
      const left=group(registered('fitArm'),`id="${p}arm"`);
      return {
        art:left+`<use href="#${p}arm" transform="translate(520 0) scale(-1 1)"/>`,
        wrist,wristY,hand:521-wrist,grip:wristY+15
      };
    }
    const [distance,drop]=cuffs[garment];
    const long=drop>120;
    const sx=.33;
    const sy=long ? .345 : (pose.wrist-y-drop)/(315-48);
    const shear=long ? .065 : (distance+35-82)/(315-48);
    const anchor=long?315:48;
    const tx=260-distance-(long?68:174)*sx-shear*anchor;
    const ty=y+drop-anchor*sy;
    const bounds='M0 289H114L99 317V460H0Z';
    // Keep hands at the same scale even when the exposed upper arm is longer.
    const segment=picture('arm',0,0,210,460);
    const wrist=tx+sx*68+shear*315,wristY=ty+315*sy;
    const place=(a,b,c,d,art)=>group(art,`transform="matrix(${sx} 0 ${a} ${b} ${c} ${d})"`);
    const limb=`<use href="#${p}limb"/>`;
    const upper=clip(p+'cuff','M0 48H204L184 124L158 213L104 317H0Z',limb);
    const fingers=clip(p+'fingers','M0 314H104V460H0Z',limb);
    const arm=long?place(shear,sy,tx,ty,clip(p+'cuff',bounds,segment)):
      `<defs><g id="${p}limb">${segment}</g></defs>`+
      place(shear,sy,tx,ty,upper)+
      place(.045,.345,wrist-68*sx-.045*315,wristY-315*.345,fingers);
    return {
      art:`<g id="${p}arm">${arm}</g><use href="#${p}arm" transform="translate(520 0) scale(-1 1)"/>`,
      wrist,wristY:wristY+(garment==='trackZip'?4:long?7:0),
      hand:520-wrist+1,grip:wristY+15
    };
  }
  function prop(id,x,y){
    if(id==='smallBook')return group(picture(id,x-13,y-35,44,60),`transform="rotate(-13 ${x} ${y})"`);
    if(id==='daisies')return group(picture(id,x-38,y-86,83,98),`transform="rotate(17 ${x} ${y})"`);
    if(!id)return '';
    // The canopy and handle are separated by an extendible shaft.
    const moon=id==='moonUmbrella';
    const top=moon?168:189;
    const [w,h]=sprites[id];
    const canopy=`<svg x="${x-103}" y="41" width="206" height="${top*.66}" viewBox="0 0 ${w} ${top}" preserveAspectRatio="none">${picture(id,0,0,w,h)}</svg>`;
    const handle=`<svg x="${x-27}" y="${y-19}" width="56" height="43" viewBox="${w/2-60} ${h-90} 120 90" preserveAspectRatio="none">${picture(id,0,0,w,h)}</svg>`;
    return group(line(`M${x} 116V${y+1}`,'stroke="#795439" stroke-width="3.4"')+line(`M${x} 116V${y+1}`,'stroke="#e5b578" stroke-width="1.4"')+canopy+handle,`transform="rotate(6 ${x} ${y})"`);
  }
  // Legs, insteps and ankles belong to the mannequin. The opening in each
  // fitted shoe is transparent, so it reveals the chosen skin, tights or socks.
  function lowerBody(outfit,p,tint,layer){
    const {socks,shoes:foot,bottom,dress}=outfit;
    const fullLength=['pants','trousers'].includes(E.byId[bottom]?.kind);
    const tall=foot==='rainBoots'||foot==='forestBoots';
    const y=E.byId[dress]?.kind==='swim'?310:bottom==='runShorts'?314:bottom==='denimShorts'?317:324;
    const legs=picture(socks==='darkTights'?socks:'legs',213,y,94,578-y);
    const socked=socks==='creamSocks'||socks==='laceSocks';
    const tights=socks==='darkTights';
    const material=tights?'#635c65':`url(#${p}skinFoot)`;
    // The ankle overlaps the painted shin with a soft join instead of a hard cuff.
    const footShape=fit[foot]?model.instep:'M233 546L233 556Q232 564 229 577L229 589Q240 596 251 589L251 577Q248 564 247 556L247 546';
    const instep=path(footShape,material,
      `stroke="${tights?'#493e47':'#b27353'}" stroke-width=".6"`);
    const pair=art=>art+group(art,'transform="translate(520 0) scale(-1 1)"');
    const fadeStart=fit[foot]?544:546;
    const feet=`<defs>
      <linearGradient id="${p}skinFoot"><stop stop-color="#efaf88"/><stop offset=".43" stop-color="#ffdfbf"/><stop offset="1" stop-color="#f4b58f"/></linearGradient>
      <linearGradient id="${p}fade" gradientUnits="userSpaceOnUse" x1="0" y1="${fadeStart}" x2="0" y2="${fadeStart+12}"><stop stop-color="black"/><stop offset="1" stop-color="white"/></linearGradient>
      <mask id="${p}heel"><rect x="220" y="540" width="80" height="60" fill="url(#${p}fade)"/></mask>
    </defs>`+group(pair(instep),`mask="url(#${p}heel)"`);
    const visible=art=>fullLength?clip(p+'ankle','M205 535H315V597H205Z',art):art;
    const base=tights?layer(socks,legs+feet):tint(legs+feet);
    const hosiery=E.byId[socks];
    if(hosiery?.kind==='sheer'){
      // Follow the same ankle seam on the translucent fabric and the skin.
      const fabric=picture(socks,213,y,94,578-y);
      const toe=group(pair(path(footShape,hosiery.fill)),`mask="url(#${p}heel)"`);
      // Apply opacity once so the overlap at the ankle never looks like a cuff.
      return visible(base+layer(socks,group(fabric+toe,`opacity="${hosiery.opacity}"`)));
    }
    if(!socked)return visible(base);
    let knit=centre(socks,socks==='creamSocks'?515:524,75,socks==='creamSocks'?83:74);
    if(fullLength||tall){
      const left='M233 545H247V556L252 580V597H228V580L233 556Z';
      const right='M273 545H287V556L292 580V597H268V580L273 556Z';
      knit=clip(p+'underCuff',left+right,knit);
    }
    return visible(base)+layer(socks,knit);
  }
  function lowerGarment(id,foot,p){
    const [w,h]=sprites[id];
    if(fit[id])return registered(id);
    const loose=['trackPants','cocoaTrousers','cuffJeans','cargoJeans','flareJeans'].includes(id);
    const tuck=loose&&(foot==='rainBoots'||foot==='forestBoots');
    const garment=centre(id,model.bottomY(E.byId[id]),w,tuck?278:h);
    if(!tuck)return garment;
    // Narrow loose cuffs just inside each boot. Both boot openings end at y=523.
    const opening='M180 240H340V517L294 522V535H266V522H254V535H226V522L180 517Z';
    return clip(p+'bootTuck',opening,garment);
  }
  function doll(outfit,p){
    const {top,dress,bottom,coat,shoes:foot,skin,prop:held,bag}=outfit;
    const tint=art=>skin?group(art,`filter="url(#${p}tone${skin})"`):art;
    const layer=(id,art)=>group(art,`data-worn="${id}"`);
    const shirt=top||dress;
    const shirtY=model.topY(E.byId[shirt]);
    const jacket=shirt==='trackZip';
    const arms=sleeves(p,coat||shirt,coat?pose.coat:jacket?shirtY:pose.collar);
    const [fw,fh]=sprites[foot];
    const [w,h]=sprites[shirt];
    const umbrella=E.byId[held]?.kind==='umbrella';
    const heldArt=held?layer(held,prop(held,arms.hand,arms.grip)):'';
    let body=lowerBody(outfit,p,tint,layer);
    const footwear=layer(foot,fit[foot]?registered(foot):centre(foot,pose.sole-fh,fw,fh));
    const pants=['pants','trousers'].includes(E.byId[bottom]?.kind);
    if(!pants)body+=footwear;
    if(!coat)body+=tint(arms.art);
    body+=tint(torso(p,shirt,coat));
    let fabric=fit[shirt]?registered(shirt):centre(shirt,shirtY,w,h);
    if(coat){
      // Follow the coat opening so inner straps and sleeves stay covered.
      const opening=jacket?'M242 136H278L286 174V236L291 276H229L234 236V174Z':
        E.byId[shirt].kind==='crop'?'M244 143H276L286 171V240H234V171Z':
        'M229 143H291L295 260L420 460V590H100V460L225 260Z';
      fabric=clip(p+'under',opening,fabric);
    }

    const upper=layer(shirt,group(fabric,`id="${p}shirt"`));
    const lower=bottom?layer(bottom,lowerGarment(bottom,foot,p)):'';
    // The zipped jacket has an untucked ribbed hem.
    body+=jacket?lower+upper:upper+lower;
    if(pants)body+=footwear;
    if(coat)body+=tint(arms.art);
    if(coat){
      const [cw,ch]=sprites[coat];
      body+=layer(coat,group(centre(coat,pose.coat,cw,ch),`id="${p}coat"`));
    }
    if(bag)body+=layer(bag,crossbody(bag));
    if(!umbrella)body+=heldArt;
    // Fingers and the wrist overlap the bag or prop but stay tucked in the cuff.
    const long=cuffs[coat||shirt]?.[1]>120;
    const handTop=long?pose.wrist-10:fit[shirt]?.sleeve?pose.waist:pose.collar+cuffs[shirt][1]+29;
    const hands=`<use href="#${p}arm"/><use href="#${p}arm" transform="translate(520 0) scale(-1 1)"/>`;
    body+=tint(clip(p+'hands',`M110 ${handTop}H410V400H110Z`,hands));
    if(long){
      const ends=coat?'M140 276H200L196 340H140ZM320 276H380V340H324Z':'M140 276H216L212 340H140ZM304 276H380V340H308Z';
      body+=clip(p+'sleeve-ends',ends,`<use href="#${p}${coat?'coat':'shirt'}" pointer-events="none"/>`);
    }
    if(outfit.neck)body+=layer(outfit.neck,collar(outfit.neck,shirt));
    const trackSleeves=jacket&&!coat;
    const wristArt=(id,x,y,width)=>{
      const [w,h]=sprites[id],height=width*h/w;
      return picture(id,x-width/2,y-height/2,width,height);
    };
    if(fit[outfit.bracelet]?.anchor==='leftWrist'){
      body+=layer(outfit.bracelet,wristArt(outfit.bracelet,arms.wrist,arms.wristY,20));
    }else if(outfit.bracelet){
      const cuff=picture(outfit.bracelet,arms.wrist-11,arms.wristY-5,22,13);
      body+=layer(outfit.bracelet,trackSleeves?group(cuff,`transform="rotate(12 ${arms.wrist} ${arms.wristY})"`):cuff);
    }
    if(fit[outfit.watch]?.anchor==='rightWrist'){
      body+=layer(outfit.watch,wristArt(outfit.watch,520-arms.wrist,arms.wristY,long?14:16));
    }else if(outfit.watch){
      const x=520-arms.wrist,y=arms.wristY;
      const watch=trackSleeves?picture(outfit.watch,x-7,y-9,14,18):picture(outfit.watch,x-8,y-12,16,25);
      body+=layer(outfit.watch,group(watch,`transform="rotate(${trackSleeves?-12:long?-6:-17} ${x} ${y})"`));
    }
    let head=layer(outfit.hair,hair(outfit,p));
    if(outfit.glasses)head+=layer(outfit.glasses,fit[outfit.glasses]?.anchor==='eyes'?centre(outfit.glasses,88,69,26):centre(outfit.glasses,87,68,28));
    if(outfit.hat)head+=layer(outfit.hat,hat(outfit.hat,outfit.hair));
    body+=group(head,`transform="translate(260 134) scale(${pose.headScale}) translate(-260 -${pose.chin})"`);
    return ellipse(260,603,74,8,'#70492b','opacity=".2"')+(umbrella?heldArt:'')+`<use href="#${p}figure" filter="url(#${p}cut)" pointer-events="none"/>`+group(body,`data-doll="" id="${p}figure"`);
  }
  function thumbnail(item){
    let content,box;
    if(item.slot==='background'){content=scene(item.id);box='0 0 520 640';}
    else if(item.slot==='sticker'){
      box=item.id==='pressedFlowers'?'12 492 100 120':'390 500 115 115';
      content=sticker(item.id);
      if(item.id==='sparkles'){content=star(50,44,18)+star(23,78,8)+star(82,20,7);box='0 0 100 100';}
    }else{
      const [w,h,uri]=cards[item.id];
      box=`-12 -12 ${w+24} ${h+24}`;
      content=`<image href="${uri}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" class="thumb" viewBox="${box}" aria-hidden="true">${content}</svg>`;
  }
  function render(outfit,options={}){const p='pw'+(++serial)+'-';const text=options.caption||'';
    if(options.portrait)return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="170 8 180 182" aria-hidden="true">${defs(p)}${doll({...outfit,prop:null,bag:null},p)}</svg>`;
    const content=(options.stage?'':scene(outfit.background))+doll(outfit,p)+group(sticker(outfit.sticker),`data-worn="${outfit.sticker||''}"`);
    if(options.postcard){
      return `<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="1440" viewBox="0 0 520 720">${defs(p)}${rect(0,0,520,720,'#f7f3e6','stroke="none"')}${group(content,'transform="translate(16 16) scale(.938)"')}${rect(16,16,488,601,'none','stroke="#bdc5b1"')}${path('M198 4h125l-5 23-116-4Z','#d5dcc1','opacity=".8" stroke="none"')}<g fill="#59684e" font-family="Georgia, Microsoft YaHei, sans-serif" text-anchor="middle"><text x="260" y="649" font-size="22">${esc(options.title||'')}</text><text x="260" y="676" font-size="11">${esc(text)}</text><text x="260" y="702" font-size="10" letter-spacing="2">${esc(options.date||'')}  ·  BOOPLAND</text></g>${star(42,653,8)}${star(476,653,8)}${rect(0,0,520,720,`url(#${p}grain)`,'stroke="none"')}</svg>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 640" aria-hidden="true">${defs(p)}${content}</svg>`;
  }
  // Miniature coloured-pencil drawings for the sewing table and the dividers.
  const icons = {
    back:'M27 16Q17 15 5 16m9-9-10 9 10 9',
    left:'M20 7 10 16l10 9',right:'M12 7l10 9-10 9',
    undo:'M11 6 4 13l7 6M5 13q21-4 21 6 0 8-14 7',
    redo:'M21 6l7 7-7 6m6-6Q6 9 6 19q0 8 14 7',
    reset:'M6 14A11 11 0 1 1 7 23M5 6l.5 9 8-1',
    zoom:'M12 4H5v8M20 4h7v8M5 20v7h7m8 0h7v-7',
    help:'M28 15c1 17-24 18-24 1S28 0 28 15ZM12 12c0-6 10-5 8 0-1 3-4 2-4 6m0 4v1',
    heart:'M16 27C10 22 2 17 3 10 4 3 13 4 16 10 19 3 29 4 29 11Q29 18 16 27Z',
    close:'M8 8l16 16M8 24 24 8',
    lock:'M10 14V9C10 0 22 0 22 9v5M7 14h18v14H7Zm9 5v4',
    check:'m7 16 6 6L25 9'
  };
  const drawings = {
    beauty:path('M5 14h10v15H5Z','#e5ae7c')+path('M7 14V7l6-4v11Z','#cc6660')+path('M19 7h9v22h-9Z','#adbe91')+line('M5 20h10M19 24h9'),
    hanger:path('M15 11 2 21Q1 24 5 24l23-1q4 0 1-3L17 11Z','#d2ad7e')+line('M4 20l24-.5M16 12c0-5 5-3 3-7-1-3-7-2-6 1')+flower(22,22,5),
    free:path('M12 4 6 8 3 15l5 2 3-5 1 4-6 11q10 3 20 0l-6-11 1-4 3 5 5-2-3-8-6-4q-4 6-8 0Z','#dc9782')+path('M11 5q1 8 5 4 4 4 5-4-5 3-10 0Z','#fff2cf')+line('M12 16h8m-6 3-2 6m6-6 2 6'),
    challenge:path('M3 6 28 4l2 22-25 2Z','#fff1cf')+path('M6 9l19-2 2 15-19 2Z','#bedaeb')+ellipse(20,12,2.4,2.4,'#fbd887')+path('M7 18l6-5 5 5 4-3 5 3v4L8 24Z','#a5b58a'),
    order:path('M3 8l25-2 2 18-26 2Z','#ebce9d')+line('M4 26l10-11m5 0 11 9')+path('M3 8l13 10L28 6Z','#ffeaca')+ellipse(16,17,3,3,'#c1765d'),
    album:path('M6 4l19-1 2 24-21 2Z','#aabca0')+path('M11 6h11v10H11Z','#ffefd3')+line('M5 10h3m-3 6h3m-3 6h3m5-9 3-3 4 3')+path('M18 21h5v9l-3-2-2 2Z','#d79579'),
    card:path('M2 8l27-2 1 19-27 1Z','#fff0d4')+path('M20 10h6v6h-6Z','#d49578')+line('M16 11v10M6 14h7m-7 4h6m7 2h7')+line('M7 10l4-.2','stroke="#8c9c73" stroke-width="2"'),
    wand:path('M6 27 21 10l2 2L9 29Z','#b78761')+star(22,10,8,'#efc672')+star(9,10,3)+star(22,23,3),
    thread:group(path('M7 8h14v15H7Z','#d99178')+path('M5 6q8-3 18 0v3H5Zm0 16h18v3q-9 3-18 0Z','#dfb47e')+line('M8 11l12 2M8 14l12 2M8 17l11 2M8 20h8','stroke="#a8634f" stroke-width=".9"')+line('M20 18q10-2 9 5t-9 6'), 'transform="rotate(-14 14 15)"')+ellipse(24,24,6,5,'#b1c39e')+line('M22 23l.1 1m4-1v1','stroke-width="2.3"'),
    hair:path('M6 26q-5-5-2-14C6 1 25-2 28 14q4 15-7 13l1-5q-7 7-13-1l2 6Z','#a37757')+path('M9 15q6-1 10-7 1 5 5 6-1 11-8 11T9 15Z','#fbdbb7')+line('M13 17v1m6-1v1M7 12q2-5 7-6'),
    top:path('M11 4 5 7 2 20l5 2 4-9-1 14q7 2 13 0l-1-14 4 9 5-2-4-13-6-3q-5 4-10 0Z','#dd9c82')+path('M11 4q0 10 5 5 5 5 5-5-5 4-10 0Z','#fff1d6')+line('M16 10v16M3 17l5 2m16 0 5-2'),
    bottom:path('M10 5h12l6 21q-10 4-24 0Z','#9fb589')+line('M9 9h14m-10 2L9 26m7-14v15m3-16 4 15'),
    dress:path('M11 4 6 7l-1 6 5 1 1-4 1 5q-2 7-7 11 11 5 22 0-5-5-7-11l1-5 1 4 5-1-1-6-5-3q-5 6-10 0Z','#c9afc9')+line('M12 15h8m-6 3-2 7m6-7 2 7'),
    coat:path('M11 4 5 7 1 22l5 2 4-12-2 15h16l-2-15 4 12 5-2-4-15-6-3Z','#dfb982')+path('M11 4 8 10l8 6 8-6-3-6-5 10Z','#ffe4ba')+line('M16 15v12m-5-7h2m6 0h2'),
    feet:path('M12 5h12l-1 13 5 5q2 4-2 5H12Z','#d3ae8d')+path('M8 4h11l1 21q0 3-4 3H4q-3-4 2-7l4-3Z','#a57b5e')+line('M9 9h10M5 25h14m-8-12 4 1m-4 2 4 1','stroke="#fff0cf"'),
    accessory:line('M10 14C8 1 24 1 22 14','stroke-width="2"')+path('M6 12h20l2 15q-12 2-24 0Z','#a1b7c0')+path('M6 12h20v7l-10 3-10-3Z','#c2d2d4')+rect(14,19,4,5,'#fce1a5','rx="1"')
  };
  function icon(id){
    const art=drawings[id==='scene'?'challenge':id];
    return `<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="${art?'#67543e':'currentColor'}" stroke-width="${art?1.35:2.1}" stroke-linecap="round" stroke-linejoin="round">${art||line(icons[id])}</svg>`;
  }
  window.WardrobeArt={render,thumbnail,icon,skinColors,palettes,escape:esc};
})();
