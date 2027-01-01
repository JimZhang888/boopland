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
    if(!plate&&!window.WardrobeSceneFiles?.[id])return paper;
    const source=plate?`href="${plate}"`:`data-backdrop="${id}"`;
    return paper + `<image ${source} width="520" height="640" preserveAspectRatio="xMidYMid slice"/>`;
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
  // Register the face by the pupil-to-chin distance. Hair length, pigtails
  // and high buns must never move the face, glasses or makeup.
  const hairlines={cloudBun:42,sportPony:42,rosePony:40,doubleBun:43,braidedUpdo:40,shortAsh:36};
  const portraits={};
  for(const item of E.items.filter(i=>i.slot==='hair')){
    const [cx,cy,left,right,eyes,lips,ear,lobe]=sprites[item.id][3];
    const k=35/(cy-eyes);
    const x=n=>260+(n-cx)*k,y=n=>pose.chin+(n-cy)*k;
    portraits[item.id]={cx,cy,k,crown:hairlines[item.id]||42,lipY:y(lips),
      features:[x(left),x(right),y(eyes),ear*k,y(lobe)]};
  }
  // Pin the knot at the hair tie on updos. Keep the temple free of existing pins.
  // Coordinates are local to the head, before the shared head transform.
  const bowTies={
    cloudBun:[270,48,12],rosePony:[279,48,20],sportPony:[264,43,8],
    doubleBun:[285,58,20],braidedUpdo:[278,46,20]
  };
  // Sleeve distance from the centre line and drop to the visible cuff edge.
  const cuffs={
    oatKnit:[63,176],
    sageCardigan:[70,177],
    sailorShirt:[58,75],
    blueStripe:[68,176],
    linenShirt:[57,72],
    cocoaVest:[64,177],
    lilacKnit:[64,176],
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
    trackZip:[82,176],
    sailorSwim:[49,29],
    dotSwim:[49,29],
    surfSuit:[54,56],
    rubyGown:[54,49],
    ivyGown:[54,47],
    champagneGown:[54,47],
    iceGown:[54,48],
    violetGown:[54,46],
    noirGown:[54,43],
    sandCoat:[81,183],
    forestJacket:[80,187],
    woolCoat:[76,187],
    blueBolero:[77,179],
    rainCape:[80,188],
    lilacCoat:[79,194]
  };
  function picture(id,x,y,w,h){
    const uri=sprites[id][2];
    const source=uri?`href="${uri}"`:`data-layer="${id}"`;
    return `<image ${source} x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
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
      <filter id="${p}shadow" x="-10%" y="-6%" width="120%" height="112%" color-interpolation-filters="sRGB">
        <feOffset in="SourceAlpha" dx="1.4" dy="2.4"/>
        <feGaussianBlur stdDeviation="1.8"/>
        <feColorMatrix values="0 0 0 0 .3  0 0 0 0 .13  0 0 0 0 .05  0 0 0 .24 0"/>
      </filter>
      ${[[.91,.77,.68],[.72,.52,.43]].map((v,i)=>`<filter id="${p}tone${i+1}" color-interpolation-filters="sRGB"><feComponentTransfer>${v.map((n,k)=>`<feFunc${'RGB'[k]} type="linear" slope="${n}"/>`).join('')}</feComponentTransfer></filter>`).join('')}
    </defs>`;
  }
  const palettes={
    hairColor:['','#232329','#995137','#dca557','#b96578','#77629b'],
    lipColor:['','#e87761','#cf506a','#b82438','#a54261','#954c3e'],
    eyeColor:['','#493d39','#b37531','#43857b','#487fa7','#89649e']
  };
  function jewel(i,p){
    const stud=ellipse(0,0,1.55,1.55,'#ffe6a1')+ellipse(-.4,-.5,.7,.7,'white','stroke="none"');
    const link=line('M0 1v6','stroke="#dbaf56" stroke-width="1.1"');
    const drop=[
      '',
      ellipse(0,3.4,2.9,3,`url(#${p}stone)`),
      link+path('M0 4Q7 12 0 13Q-7 12 0 4Z',`url(#${p}stone)`)+line('M-1.3 8.5q-.6 1.1 0 2','stroke="#e5fff7" stroke-width=".45"'),
      link+star(0,9,5.6,'#ffdf86')+ellipse(3.1,3,1.2,1.2,'#f8b5a1')
    ][i];
    return group(stud+drop+ellipse(-.8,i===1?2.5:8,.65,.55,'white','stroke="none"'),'stroke="#855632" stroke-width=".43" stroke-linejoin="round"');
  }
  const ramp=(color,tones)=>color.slice(1).match(/../g).map((part,i)=>
    `<feFunc${'RGB'[i]} type="table" tableValues="${tones(parseInt(part,16)/255).join(' ')}"/>`).join('');
  function makeup(outfit,p,y){
    const {expression:exp,eyeColor,lipColor,earring,skin}=outfit;
    const [left,right,ey,ear,earY]=portraits[outfit.hair].features;
    const closed=exp===2||exp===3;
    const iris=palettes.eyeColor[eyeColor];
    let result='';
    if(earring===1||earring===2){
      const pearl=earring===1;
      result+=`<defs><radialGradient id="${p}stone" cx=".36" cy=".35" r=".67">
        <stop stop-color="${pearl?'white':'#d4f4cf'}"/><stop offset=".6" stop-color="${pearl?'#fbe8c9':'#75c2a8'}"/>
        <stop offset="1" stop-color="${pearl?'#bf8f6d':'#316e66'}"/></radialGradient></defs>`;
    }
    // Recolour the illustrated iris itself, preserving pencil texture, pupil and catchlights.
    if(iris&&exp!==3){
      const area=(closed?[left]:[left,right]).map(x=>ellipse(x,ey,4.85,4.1,'white')).join('');
      result+=`<defs>
        <clipPath id="${p}irises">${area}</clipPath>
        <filter id="${p}iris" color-interpolation-filters="sRGB">
          <feColorMatrix type="saturate" values="0"/>
          <feComponentTransfer>${ramp(iris,n=>[.055,n*.55,n,n*.55+.45,1])}</feComponentTransfer>
        </filter></defs><g clip-path="url(#${p}irises)"><use href="#${p}portrait" filter="url(#${p}iris)"/></g>`;
    }
    if(closed){
      const lid=['#fddcc3','#e3a883','#b57050'][skin];
      result+=`<defs><radialGradient id="${p}lid"><stop stop-color="${lid}"/><stop offset=".73" stop-color="${lid}"/><stop offset="1" stop-color="${lid}" stop-opacity="0"/></radialGradient></defs>`;
    }
    for(const side of [-1,1]){
      const x=side===1?right:left;
      let detail='';
      if(exp===3||(exp===2&&side===1)){
        detail=ellipse(1,-.3,12,8.4,`url(#${p}lid)`)+
          line('M-6 .6Q.6 -5.9 6.6 -.7','stroke="#be735b" stroke-width=".55" opacity=".65"')+
          path('M-7 2.3Q-1 -4.2 6.6 .3Q8 1.1 10 .2Q9 2.2 7 2.3Q.3 -1.8 -7 2.3Z','#533329')+
          line('M6 1q1.7 .6 3 2M4 .2q1.8 .4 3 2.5','stroke="#59362c" stroke-width=".65" stroke-linecap="round"');
      }
      if(exp)detail+=line('M4 8l-1.2 1.8M7 8l-1.2 1.8M10 7.2l-1.1 1.7','stroke="#cb6653" stroke-width=".46" opacity=".4" stroke-linecap="round"');
      if(detail)result+=group(detail,`transform="translate(${x} ${ey}) scale(${side} 1)"`);
      if(earring)result+=group(jewel(earring,p),`transform="translate(${260+ear*side} ${earY})"`);
    }
    if(lipColor||exp===1||exp===3){
      const color=palettes.lipColor[lipColor]||'#ca6556';
      const smiling=exp===1||exp===3;
      const lips=smiling?
        path('M-8.2 -1.5Q0 .7 8.2 -1.5C5 7 -5 7 -8.2 -1.5Z','#803935',`stroke="${color}" stroke-width="1.25"`)+
        path('M-6.7 -.84Q0 .82 6.7 -.84Q0 3.2 -6.7 -.84Z','#fff6e7')+
        path('M-4 3Q0 .4 4 3Q0 6.5 -4 3Z','#fa9985'):
        path('M-8 -1Q-4 0 -2 -1L0 -.4L2 -1Q4 0 8 -1Q0 8 -8 -1Z',color,'opacity=".64"')+
        line('M-8 -1Q0 2 8 -1','stroke="#702822" stroke-width=".4" opacity=".55"')+
        ellipse(-.7,1.9,1,.23,'white','opacity=".58"');
      result+=group(lips,`transform="translate(260 ${y}) scale(${smiling ? .88 : 1})"`);
    }
    return result;
  }
  function hair(outfit,p){
    const {hair:id,hairColor,skin}=outfit;
    const {cx,cy,k,lipY}=portraits[id], [w,h]=sprites[id];
    const portrait=picture(id,260-cx*k,pose.chin-cy*k,w*k,h*k);
    if(!hairColor&&!skin&&!outfit.eyeColor)return portrait+makeup(outfit,p,lipY);
    const face=`<use href="#${p}portrait"/>`;
    const definition=`<defs><g id="${p}portrait">${portrait}</g></defs>`;
    let result=face;
    if(hairColor||skin){
      // Keep the painted pencil shading. Isolate the face and its fine features
      // before mapping the remaining luminance range to the selected dye.
      // Preserve highlights on black hair and lift its dark midtones for other dyes.
      const tones=n=>hairColor===1?[.025,n*.62,n,n+.16,n+.52]:
        E.byId[id].color==='black'?[n*.28,n,n*.7+.3,n*.45+.55,n*.2+.8]:
        [n*.12,n*.57,n,n*.67+.33,n*.25+.75];
      const dye=hairColor?ramp(palettes.hairColor[hairColor],tones):'';
      const fringe=({
        himeBlack:'M232 92H288',straightLob:'M232 93Q260 65 288 93',
        shortAsh:'M232 98L276 68L288 98',pixieBlack:'M232 98L276 68L288 98',
        sportPony:'M232 98Q257 95 268 71Q280 70 288 98',
        pearlLob:'M234 98Q249 93 252 70Q260 64 272 69L288 98',
        doubleBun:'M232 95Q260 46 288 95'
      })[id]||'M232 99Q244 89 248 69Q260 62 272 69Q276 89 288 99';
      const [left,right,ey]=portraits[id].features;
      const eyes=[left,right].map(x=>path('M-7 1Q-6 -4 0 -4Q6 -4 7 1Q6 4 0 4Q-6 4 -7 1Z','white',`transform="translate(${x} ${ey})"`)).join('');
      const locks=hairColor?group(face,`filter="url(#${p}dye)"`):face;
      const base=skin?group(face,`filter="url(#${p}tone${skin})"`):face;
      result=`<defs>
        <filter id="${p}dye" color-interpolation-filters="sRGB">
          <feColorMatrix type="saturate" values="0"/><feComponentTransfer>${dye}</feComponentTransfer>
        </filter>
        <filter id="${p}blur"><feGaussianBlur stdDeviation=".84"/></filter>
        <filter id="${p}skinKey" color-interpolation-filters="sRGB">
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  6 1 2 0 -6.86"/>
          <feComposite in2="SourceGraphic" operator="in"/>
          <feGaussianBlur stdDeviation=".55"/>
        </filter>
        <clipPath id="${p}oval"><path d="${fringe}L296 101Q295 119 284 120Q260 157 236 120Q225 119 224 101Z"/></clipPath>
        <mask id="${p}locks" maskUnits="userSpaceOnUse" x="163" y="0" width="194" height="212">
          <rect x="163" width="194" height="212" fill="white"/>
          <g filter="url(#${p}blur)"><g clip-path="url(#${p}oval)"><g filter="url(#${p}skinKey)">${face}</g></g></g>
          <path d="M235 94Q260 95 285 94V110C283 126 266 138 260 138S237 126 235 110Z M234 108Q225 94 226 107Q227 117 236 119Z M286 108Q295 94 294 107Q293 117 284 119Z" filter="url(#${p}blur)"/>
        </mask>
        <mask id="${p}eyes"><g filter="url(#${p}blur)">${eyes}</g></mask>
      </defs>`+base+group(locks,`mask="url(#${p}locks)"`)+(skin?group(face,`mask="url(#${p}eyes)"`):'');
    }
    return definition+result+makeup(outfit,p,lipY);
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
    const exposed=E.byId[shirt].kind==='crop'?269:shirt==='coralCami'?204:197;
    if(bare&&!coat)return clip(p+'torso','M191 124H329V'+exposed+'H191Z',body);
    // Clavicle coverage follows the actual collar instead of a rectangular patch.
    const width=coat?18:E.byId[shirt].kind==='tee'?27:({
      oatKnit:19,sageCardigan:22,sailorShirt:20,blueStripe:31,
      linenShirt:18,cocoaVest:19,lilacKnit:21,fernBlouse:27,courtPolo:18,
      trackZip:16,yogaTee:26,starDress:31,noirGown:41,iceGown:29,violetGown:28,
      rubyGown:25,ivyGown:25,champagneGown:28,nightDress:28,teaDress:23,
      surfSuit:17,linenDress:22
    })[shirt]||20;
    const collar=shirt==='blueDress'?13:shirt==='roseBlouse'?21:width;
    return clip(p+'torso',`M245 124H275V142L${260+collar} 149L293 175V${exposed}H227V175L${260-collar} 149L245 142Z`,body);
  }
  function hat(id,style){
    const y=portraits[style].crown,high=({cloudBun:12,sportPony:10,braidedUpdo:8})[style]||0;
    const side=style==='honeyBob'||style==='pearlLob'?-1:1;
    const temple=260+side*27;
    if(fit[id]?.anchor==='hairline')return centre(id,y-18-high,113,80);
    switch(id){
      case 'crystalCrown':return centre(id,y-12,65,36);
      case 'daisyCrown':return centre(id,y-4,96,39);
      case 'strawHat':return centre(id,y-20-high,144,66);
      case 'roseBow':{
        const offset=style==='straightLob'?21:24;
        const [x,ty,angle]=bowTies[style]||[260+side*offset,y+22,side*18];
        return group(picture(id,-17,-9,34,33),`transform="translate(${x} ${ty}) rotate(${angle})"`);
      }
      case 'leafClip':return group(picture(id,-12,-7.5,24,15),`transform="translate(${temple} ${y+30}) scale(${side} 1)"`);
      case 'starClip':return group(picture(id,-10,-7,20,20),`transform="translate(${temple} ${y+30}) scale(${side} 1)"`);
      default:return '';
    }
  }
  function collar(id,shirt){
    if(id==='softScarf')return centre(id,136,69,76);
    if(id==='ribbonScarf')return centre(id,140,52,56);
    // Keep pendants inside a buttoned collar and above any built-in bow.
    const closed=fit[shirt]?.neck==='closed'||['courtPolo','sailorShirt','teaDress','linenShirt'].includes(shirt);
    const height=id==='daisyChain'?19:id==='pearlCollar'?24:27;
    return closed?centre(id,138,26,height*.78):centre(id,142,33,height);
  }
  function crossbody(id,garment){
    const [w,h]=sprites[id];
    const width=id==='canvasTote'?58:id==='bluePurse'?48:54;
    // Curve over the outside shoulder seam and end inside the bag handle.
    const seam=({blueBolero:147,rainCape:147,lilacCoat:149,blueStripe:150,fernBlouse:151,
      rubyGown:149,ivyGown:151,iceGown:151,violetGown:150,roseBlouse:155,sandCoat:157,
      cocoaVest:158,pinafore:159,linenShirt:159,lilacKnit:160,blueDress:160,
      courtPolo:160,surfSuit:161,noirGown:161})[garment]||
      (E.byId[garment].kind==='tee'||cuffs[garment]?.[1]===29?150:154);
    const strap=`M292 ${seam}q-1 5-5 13Q260 219 211 ${id==='canvasTote'?292:297}`;
    const leather={bookBag:'#b26b39',canvasTote:'#e1cdab',leafSatchel:'#798360',bluePurse:'#889baf'}[id];
    return group(line(strap,'stroke="#754928" stroke-width="7.8"')+line(strap,`stroke="${leather}" stroke-width="5.4"`)+
      line(strap,'stroke="#fff1ca" stroke-width=".7" stroke-dasharray="2 2" opacity=".75"')+
      group(rect(244,234,9,12,'none','rx="1" stroke="#6e4328" stroke-width="3"')+rect(244,234,9,12,'none','rx="1" stroke="#ebc584" stroke-width="1.5"'),'transform="rotate(36 249 240)"')+
      group(picture(id,211-width/2,290,width,width*h/w),'transform="rotate(7 211 290)"'));
  }
  // The painted arm is mirrored at the centreline. Measure the band across
  // the narrow forearm, separately from the grip used for books and umbrellas.
  function sleeves(p,garment,y){
    if(fit[garment]?.sleeve==='short'){
      const {wrist,wristY}=fit.fitArm;
      const left=group(registered('fitArm'),`id="${p}arm"`);
      return {
        left,
        band:{x:wrist+1.8,y:wristY-4,width:12.5,angle:19},
        hand:521-wrist,grip:wristY+15
      };
    }
    const [distance,drop]=cuffs[garment];
    const long=drop>120;
    const sx=long ? .33 : .35;
    const sy=long ? .345 : (pose.wrist-y-drop)/(315-48);
    const shear=long ? .065 : (distance+35-82)/(315-48);
    const anchor=long?315:48;
    const tx=260-distance-(long?68:174)*sx-shear*anchor;
    const ty=(long?Math.max(pose.wrist,y+drop+5):y+drop)-anchor*sy;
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
    // In the source arm the wrist narrows from (74,304) to (69,315).
    // Project its centre and slope through the same shear as the skin.
    const band=long?{x:wrist+.33,y:wristY,width:10.5,angle:16}:{
      x:tx+sx*74+shear*304,y:ty+304*sy,width:10.5,
      angle:Math.atan((sx*5/11-shear)/sy)*180/Math.PI
    };
    return {
      left:group(arm,`id="${p}arm"`),
      band,hand:520-wrist+1,grip:wristY+15
    };
  }
  function armPair(p,arms,grasp){
    let right=`<use href="#${p}arm" transform="translate(520 0) scale(-1 1)"/>`;
    if(grasp){
      const {x,y,width}=arms.band;
      const size=width/10.5;
      // The shaft runs under the fingers. Keep the forearm, replace only
      // the dangling hand, and attach the handle to the centre of the grip.
      const wrist=520-x;
      const join=`M260 130H410V${y-8}H${wrist+width/2}
        L${wrist+4*size} ${y+5}H${wrist}L${wrist-width*.81} ${y-8}H260Z`;
      const hand=picture('grip',wrist-7.5*size,y-6,27*size,39);
      const fade=`<defs>
        <linearGradient id="${p}wrist" gradientUnits="userSpaceOnUse" x1="0" y1="${y-5}" x2="0" y2="${y+4}">
          <stop stop-color="white"/><stop offset="1" stop-color="black"/>
        </linearGradient>
        <mask id="${p}joinHand"><rect x="260" y="130" width="150" height="230" fill="url(#${p}wrist)"/></mask>
      </defs>`;
      right=hand+fade+group(clip(p+'forearm',join,right),`mask="url(#${p}joinHand)"`);
      arms.hand=wrist+9*size;
      arms.grip=y+22;
    }
    return group(arms.left+right,`id="${p}arms"`);
  }
  function wristPiece(id,{x,y,width,angle},p){
    const [w,h]=sprites[id];
    if(E.byId[id].slot==='watch'){
      // Straps run vertically in the artwork. Centre the dial and let the
      // strap ends disappear around the sides of the opposite wrist.
      const petal=fit[id]?.anchor==='rightWrist';
      const size=width*.84,span=width/2+.65;
      const watch=picture(id,-size/2,-size*h/w/2,size,size*h/w);
      const across=group(watch,`transform="rotate(${petal?103:90})"`);
      const band=clip(p+'strap',`M-${span} -8H${span}V8H-${span}Z`,across);
      return group(band,`transform="translate(${520-x} ${y}) rotate(${-angle})"`);
    }
    const size=width+3;
    const cuff=fit[id]?.anchor==='leftWrist';
    const bracelet=picture(id,-size/2,-size*h/w/2,size,size*h/w);
    // The gold cuff is already angled in the painting. Hide the far half
    // of a loop bracelet where the wrist passes through it.
    const front=cuff?bracelet:clip(p+'bangle',
      `M-${size/2} -5Q0 1 ${size/2} -5V8H-${size/2}Z`,bracelet);
    return group(front,`transform="translate(${x} ${y}) rotate(${angle-(cuff?15:0)})"`);
  }
  function prop(id,x,y){
    if(id==='smallBook')return group(picture(id,x-13,y-27,44,60),`transform="rotate(-13 ${x} ${y})"`);
    if(id==='daisies')return group(picture(id,x-38,y-70,83,98),`transform="rotate(17 ${x} ${y})"`);
    if(!id)return '';
    // The canopy and handle are separated by an extendible shaft.
    const moon=id==='moonUmbrella';
    const top=moon?168:189;
    const [w,h]=sprites[id];
    const axis=moon?153:147.5;
    const canopy=`<svg x="${x-axis*206/w}" y="41" width="206" height="${top*.66}" viewBox="0 0 ${w} ${top}" preserveAspectRatio="none">${picture(id,0,0,w,h)}</svg>`;
    const handle=`<svg x="${x-28}" y="${y-19}" width="56" height="43" viewBox="${axis-60} ${h-90} 120 90" preserveAspectRatio="none">${picture(id,0,0,w,h)}</svg>`;
    return group(line(`M${x} 134V${y+1}`,'stroke="#795439" stroke-width="4.3"')+line(`M${x} 134V${y+1}`,'stroke="#e5b578" stroke-width="2.4"')+canopy+handle,`transform="rotate(6 ${x} ${y})"`);
  }
  // Legs, insteps and ankles belong to the mannequin. The opening in each
  // fitted shoe is transparent, so it reveals the chosen skin, tights or socks.
  function lowerBody(outfit,p,tint,layer){
    const {socks,shoes:foot,bottom,dress}=outfit;
    const fullLength=['pants','trousers'].includes(E.byId[bottom]?.kind);
    const tall=foot==='rainBoots'||foot==='forestBoots';
    const y=E.byId[dress]?.kind==='swim'?315:bottom==='runShorts'?314:bottom==='denimShorts'?317:324;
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
    // Only show the instep below slim cuffs. Exposing the wider calf sprite
    // here used to leave two slivers of skin above the ankle.
    const ankle=bottom?.endsWith('Yoga')?
      'M235 546H246L248 553L256 574V597H224V574L232 554Z M274 546H285L288 554L296 574V597H264V574L272 553Z':
      'M205 535H315V597H205Z';
    const visible=art=>fullLength?clip(p+'ankle',ankle,art):art;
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
    // Let ribbing or lace show above short shoes. Taper the sock at the
    // heel so the fabric never protrudes from the outside of a shoe.
    const start=tall?548:fullLength?546:510;
    const shape='M220 '+start+'H300V552H289L292 582V590H268V582L271 552H249L252 582V590H228V582L231 552H220Z';
    knit=clip(p+'underCuff',shape,knit);
    return visible(base)+layer(socks,knit);
  }
  function lowerGarment(id){
    const [w,h]=sprites[id];
    if(fit[id])return registered(id);
    return centre(id,model.bottomY(E.byId[id]),w,h);
  }
  function doll(outfit,p,fullLength=false){
    const {top,dress,bottom,coat,shoes:foot,skin,prop:held,bag}=outfit;
    const fitPart=(art,part='upper')=>fullLength?group(art,`transform="${model.full[part]}"`):art;
    const tint=art=>skin?group(art,`filter="url(#${p}tone${skin})"`):art;
    const layer=(id,art)=>group(art,`data-worn="${id}"`);
    const shirt=top||dress;
    const shirtY=model.topY(E.byId[shirt]);
    const jacket=shirt==='trackZip';
    const arms=sleeves(p,coat||shirt,coat?pose.coat:jacket?shirtY:pose.collar);
    const [fw,fh]=sprites[foot];
    const [w,h]=sprites[shirt];
    const umbrella=E.byId[held]?.kind==='umbrella';
    const pair=armPair(p,arms,umbrella);
    const heldArt=held?layer(held,group(prop(held,arms.hand,arms.grip),`id="${p}prop"`)):'';
    let body=fitPart(lowerBody(outfit,p,tint,layer),'lower');
    const footwear=layer(foot,fit[foot]?registered(foot):centre(foot,pose.sole-fh,fw,fh));
    // Wide and flared legs fall over the shoe. Fitted leggings and skinny
    // jeans tuck into boots without shortening the leg or moving the knee.
    const tucked=bottom?.endsWith('Yoga')||bottom==='slimJeans';
    if(!tucked)body+=fitPart(footwear,'lower');
    if(!coat)body+=fitPart(tint(pair));
    body+=fitPart(tint(torso(p,shirt,coat)));
    let fabric=fit[shirt]?registered(shirt):centre(shirt,shirtY,w,h);
    if(shirt==='ivyGown')fabric=clip(p+'hem','M139 140H390V590H139Z',fabric);
    if(shirt==='oatKnit')fabric=group(fabric,'transform="translate(1.3 0)"');
    if(coat)fabric=clip(p+'under',model.lining(coat),fabric);
    const upper=fitPart(layer(shirt,group(fabric,`id="${p}shirt"`)),dress&&E.byId[dress].kind!=='swim'?'dress':'upper');
    let lower='';
    if(bottom){
      let piece=group(lowerGarment(bottom),`transform="${model.waistband(bottom)}"`);
      if(coat)piece=clip(p+'under-belt',model.lining(coat),piece);
      lower=fitPart(layer(bottom,piece),'lower');
    }
    // The zipped jacket has an untucked ribbed hem.
    body+=jacket?lower+upper:upper+lower;
    if(tucked)body+=fitPart(footwear,'lower');
    let front=coat?tint(pair):'';
    if(coat){
      const [cw,ch]=sprites[coat];
      front+=layer(coat,group(centre(coat,pose.coat,cw,ch),`id="${p}coat"`));
    }
    if(bag)front+=layer(bag,crossbody(bag,coat||shirt));
    // Keep the canopy behind the head, but bring the hook over the skirt
    // and under the curled fingers, even with a long, flared hem.
    if(umbrella){
      front+=clip(p+'hook',`M280 ${arms.grip-32}H410V400H280Z`,`<use href="#${p}prop" pointer-events="none"/>`);
    }else front+=heldArt;
    // Fingers and the wrist overlap the bag or prop but stay tucked in the cuff.
    const long=cuffs[coat||shirt]?.[1]>120;
    const handTop=long||shirt==='iceGown'?pose.wrist-10:fit[shirt]?.sleeve?pose.waist:pose.collar+cuffs[shirt][1]+29;
    const hands=`<use href="#${p}arms"/>`;
    front+=tint(clip(p+'hands',`M110 ${handTop}H410V400H110Z`,hands));
    for(const id of [outfit.bracelet,outfit.watch]){
      if(id)front+=layer(id,wristPiece(id,arms.band,p));
    }
    if(long){
      const ends=coat?'M140 276H200L196 340H140ZM320 235H380V340H324Z':'M140 276H216L212 340H140ZM304 235H380V340H308Z';
      front+=clip(p+'sleeve-ends',ends,`<use href="#${p}${coat?'coat':'shirt'}" pointer-events="none"/>`);
    }
    if(outfit.neck)front+=layer(outfit.neck,collar(outfit.neck,shirt));
    let head=layer(outfit.hair,hair(outfit,p));
    if(outfit.glasses)head+=layer(outfit.glasses,fit[outfit.glasses]?.anchor==='eyes'?centre(outfit.glasses,88,69,26):centre(outfit.glasses,87,68,28));
    if(outfit.hat)head+=layer(outfit.hat,hat(outfit.hat,outfit.hair));
    front+=group(head,`transform="translate(260 134) scale(${fullLength?model.full.headScale:pose.headScale}) translate(-260 -${pose.chin})"`);
    body+=fitPart(front);
    // Filter only the shadow copy to keep the artwork sharp at phone sizes.
    const shadow=`<use href="#${p}figure" filter="url(#${p}shadow)" pointer-events="none"/>`;
    return ellipse(260,601,64,6,'#70492b','opacity=".16"')+ellipse(260,601,40,3.8,'#70492b','opacity=".12"')+(umbrella?fitPart(heldArt):'')+shadow+group(body,`data-doll="" id="${p}figure"`);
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
      const source=uri?`href="${uri}"`:`data-sprite="${item.id}"`;
      content=`<image ${source} width="${w}" height="${h}" preserveAspectRatio="none"/>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" class="thumb" viewBox="${box}" aria-hidden="true">${content}</svg>`;
  }
  function render(outfit,options={}){const p='pw'+(++serial)+'-';const text=options.caption||'';
    if(options.avatar){
      const paper=`<defs><radialGradient id="${p}paper"><stop stop-color="#fff8e9"/><stop offset="1" stop-color="#f1dfc5"/></radialGradient></defs>`;
      const top=['cloudBun','sportPony','braidedUpdo'].includes(outfit.hair)||outfit.hat?3:11;
      return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="165 ${top} 190 190">${defs(p)}${paper}
        ${rect(165,top,190,190,`url(#${p}paper)`)}${rect(165,top,190,190,`url(#${p}grain)`)}
        ${doll({...outfit,prop:null,bag:null},p)}</svg>`;
    }
    if(options.portrait||options.closeup){
      const frame=options.closeup?'145 -6 230 256':'175 0 170 175';
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${frame}" preserveAspectRatio="xMidYMin meet" aria-hidden="true">${defs(p)}${doll({...outfit,prop:null,bag:options.closeup?outfit.bag:null},p)}</svg>`;
    }
    const decoration=sticker(outfit.sticker);
    const inset=({pressedFlowers:22,littleCat:-22,postage:-22})[outfit.sticker];
    const placed=options.stage&&inset?group(decoration,`transform="translate(${inset} 0)"`):decoration;
    const content=(options.stage?'':scene(outfit.background))+doll(outfit,p,true)+group(placed,`data-worn="${outfit.sticker||''}"`);
    if(options.postcard){
      return `<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="1440" viewBox="0 0 520 720">${defs(p)}${rect(0,0,520,720,'#f7f3e6','stroke="none"')}${group(content,'transform="translate(16 16) scale(.938)"')}${rect(16,16,488,601,'none','stroke="#bdc5b1"')}${path('M198 4h125l-5 23-116-4Z','#d5dcc1','opacity=".8" stroke="none"')}<g fill="#59684e" font-family="Georgia, Microsoft YaHei, sans-serif" text-anchor="middle"><text x="260" y="649" font-size="22">${esc(options.title||'')}</text><text x="260" y="676" font-size="11">${esc(text)}</text><text x="260" y="702" font-size="10" letter-spacing="2">${esc(options.date||'')}  ·  BOOPLAND</text></g>${star(42,653,8)}${star(476,653,8)}${rect(0,0,520,720,`url(#${p}grain)`,'stroke="none"')}</svg>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${options.stage?'25 0 470 626':'0 0 520 640'}" aria-hidden="true">${defs(p)}${content}</svg>`;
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
    closeup:ellipse(13,13,9.5,9.5,'#f5e6d5')+path('M19 22l3-3 8 8-3 3Z','#c0825e')+line('M8 13h10m-5-5v10'),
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
  window.WardrobeArt={render,thumbnail,icon,skinColors,palettes,jewel,escape:esc};
})();
