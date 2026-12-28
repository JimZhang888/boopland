// Offline art tooling. Source PNG IDs and prompts in art-prompts.md.
// Coordinates use columns relative to the model axis and rows relative to the alignment board.
const sharp=require('sharp'),fs=require('node:fs'),path=require('node:path');
const dir=process.argv[2],out=path.resolve(__dirname,'..');
const atlas={};
async function board(id){
  return sharp(path.join(dir,id+'.png')).removeAlpha().raw().toBuffer({resolveWithObject:true});
}
const mix=(a,b,f)=>a+(b-a)*f;
const ramp=(x,lo,hi)=>Math.min(1,Math.max(0,(x-lo)/(hi-lo)));
function interpolate(table,y){
  let j=1;while(j<table.length-1&&y>table[j][0])j++;
  const [a,b]=table[j-1],[c,d]=table[j];return mix(b,d,ramp(y,a,c));
}
const webp=async img=>'data:image/webp;base64,'+(await img.webp({quality:95,alphaQuality:100}).toBuffer()).toString('base64');
function save(name,data){fs.writeFileSync(path.join(out,name+'.js'),'Studio.'+name+' = '+JSON.stringify(data,null,1)+';\n')}
async function cut(source,cx,cy,r,top,end,art,adjust,white=0){
  const w=r*2,h=end-top,buf=Buffer.alloc(w*h*4);
  const mask=art?await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${-r} ${top} ${w} ${h}">${art}</svg>`)).ensureAlpha().extractChannel(3).raw().toBuffer():null;
  for(let y=top;y<end;y++)for(let x=-r;x<r;x++){
    const i=(y-top)*w+x+r;
    if(mask&&!mask[i])continue;
    const u=adjust?Math.round(adjust(x,y)):x;
    const pos=((cy+y)*source.info.width+cx+u)*3;
    const [red,green,blue]=source.data.subarray(pos,pos+3);
    const alpha=(mask?mask[i]:255)*(white?ramp(Math.min(red,green,blue),252,white):1);
    buf.set([red,green,blue,alpha],i*4);
  }
  // Keep internal specular lights on fabrics and skin opaque.
  if(white>=220&&mask&&[176,88,90,208].includes(top)){
    for(let row=1;row<h-1;row++){
      for(let col=1;col<w-1;col++){
        const i=row*w+col;
        if(!mask[i]||buf[4*i+3]===255)continue;
        let a=col,b=col;
        while(a>0&&buf[(row*w+a)*4+3]<230)a--;
        while(b<w-1&&buf[(row*w+b)*4+3]<230)b++;
        if(a>0&&b<w-1&&b-a<25&&mask[row*w+a]&&mask[row*w+b])buf[4*i+3]=mask[i];
      }
    }
  }
  return {buf,w,h,top,r};
}
const pathMask=d=>'<path d="'+d+'"/>';
const both=d=>pathMask(d)+'<path transform="scale(-1 1)" d="'+d+'"/>';
// A single width profile across every layer. The waist is drawn in, the hip arc opens
// and the calf and ankle then taper. Legs have their own vertical scale.
async function fit(key,raw,sy,sx,start,end,half,shift=0){
  const scale=1.6,w=Math.ceil(half*scale)*2,h=Math.ceil((end-start)*scale);
  const pixels=Buffer.alloc(w*h*4);
  for(let j=0;j<h;j++){
    const y=start+j/scale,v=interpolate(sy,y)-raw.top;
    const width=interpolate(sx,y);
    for(let i=0;i<w;i++){
      const u=(i-w/2)/scale/width+raw.r+shift;
      const x0=Math.floor(u),y0=Math.floor(v);
      if(x0<0||x0>=raw.w-1||y0<0||y0>=raw.h-1)continue;
      const a=(y0*raw.w+x0)*4,b=a+raw.w*4,index=(j*w+i)*4;
      for(let k=0;k<4;k++){
        const f=l=>mix(raw.buf[l+k],raw.buf[l+k+4],u-x0);
        pixels[index+k]=mix(f(a),f(b),v-y0);
      }
      // Do not let transparent black in the margin darken the antialiased edge.
      if(pixels[index+3]&&pixels[index+3]<253){
        const near=[a,b,a+4,b+4].sort((a,b)=>raw.buf[b+3]-raw.buf[a+3])[0];
        for(let k=0;k<3;k++)pixels[index+k]=raw.buf[near+k];
      }
    }
  }
  const src=await webp(sharp(pixels,{raw:{width:w,height:h,channels:4}}));
  atlas[key]={x:-half,y:start,w:half*2,h:end-start,src};
}
const widths=[[160,1.37],[201,1.43],[239,1.47],[263,1.52],[284,1.46],[312,1.39],[332,1.35],[345,1.37],[374,1.44],[408,1.49],[445,1.47],[512,1.42],[645,1.375],[950,1.4]];
async function dresses(){
  const first=await board('穿着图/gowns-a'),second=await board('穿着图/gowns-b');
  // Full-scale fit art only. Remove mannequin, skin, hair, fingers and stock shoes.
  const neck=[
    'M-76 150 Q-67 137 -39 146Q-20 135 0 155Q21 135 39 146Q67 137 76 150L65 177L42 165',
    'M-42 166Q-44 144 -24 142Q0 139 24 142Q44 144 42 166',
    'M-40 166L-38 146L-36 114H-34L-32 145Q0 151 32 145L35 114H37L36 145L40 166',
    'M-82 169Q-64 128 -42 151Q-17 135 0 154Q17 135 42 151Q64 128 82 169L65 183L42 171',
    'M-42 166Q-43 145 -30 143L35 112L46 115L42 166',
    'M-74 144Q-71 112 -40 112L-38 147Q-25 139 0 154Q25 139 38 147L40 112Q71 112 74 144L62 172L43 169',
    'M-42 161L-39 110L-21 102Q-4 127 21 102L39 110L42 161',
    'M-40 161L-40 139L-35 130L-34 108H-32L-32 131Q-18 130 0 146Q18 130 32 131L32 108H34L35 130L40 139L40 161',
    'M-39 162Q-44 134 -20 103L-15 92L15 92L20 103Q44 134 39 162',
    'M-73 147Q-70 109 -36 111L-34 140Q0 135 34 140L36 111Q70 109 73 147L62 172L42 169',
    'M-65 149Q-22 130 0 150Q22 130 65 149L62 174L42 164',
    'M-68 164Q-58 111 -45 112L-20 100L0 127L20 100L45 112Q58 111 68 164L43 176L41 162'
  ];
  const left=['L-42 165L-65 177Z','L-42 166Z','L-40 166Z','L-42 171L-65 183Z','L-42 166Z','L-43 169L-62 172Z','L-42 161Z','L-40 161Z','L-39 162Z','L-42 169L-62 172Z','L-42 164L-62 174Z','L-41 162L-43 176Z'];
  // Coordinates of one side from bust to floor, returning along the hem.
  const outline=[
    'C71 235 114 324 129 344L203 538V575Q171 604 29 603Q25 599 24 587Q0 576 -2 587',
    'C63 259 56 299 41 348Q19 413 115 551L161 566Q140 604 30 600L25 580H-2',
    'Q56 265 68 349L109 472Q85 499 -2 498',
    'C80 251 109 321 134 350L208 565V595Q116 618 31 608L26 594H-2',
    'C75 258 58 330 61 353Q69 464 129 551L175 580Q162 610 30 606L28 588H-2',
    'C78 268 64 343 136 452Q110 487 -2 487',
    'Q58 243 73 310Q68 323 -2 323',
    'L75 243Q104 262 88 285Q120 294 126 350L193 553Q147 598 -2 592',
    'Q65 243 55 315L102 573Q74 594 -2 592',
    'Q58 243 71 310Q43 325 -2 324',
    'C63 259 56 297 42 344Q24 468 112 550L137 577Q125 599 -2 594',
    'Q57 244 79 358Q39 367 -2 366'
  ];
  for(let i=0;i<12;i++){
    const cx=[222,629,1034,222,629,1035,209,628,1045,209,627,1046][i];
    const y=i%6>=3?628:0,high=i<6?210:205;
    const mask=pathMask(neck[i]+'Q28 194 30 '+high+'H-30Q-28 200 -41 164'+left[i])+
      both('M-1 '+(high-2)+'H29L31 '+high+outline[i]+'Z');
    const arm=[0,2,3,5,6,7,9,11].includes(i);
    const removeArm=(x,y)=>{
      const u=Math.abs(x);
      if(arm&&y>220&&y<335){
        const inside=interpolate([[220,41],[270,52],[293,60],[308,58],[334,56]],y);
        if(u>inside&&u<86){
          const t=ramp(y,222,283),limit=inside+(i===0||i===3?6+19*t:5);
          if(u>limit&&y<292)return x;
          return Math.sign(x)*(inside-1-(u-inside)*.69);
        }
      }
      return x;
    };
    const raw=await cut(i<6?first:second,cx,y,210,88,621,mask,removeArm,i===3?249:237);
    // Extend uninterrupted folds into the former wrist region, blending only garment pixels.
    if(i===0){
      // Sample adjacent tulle along the direction of its folds, outside the fitted
      // ribbon. The original model's fingers must not show beside the live hands.
      const fabric=Buffer.from(raw.buf);
      for(let y=211;y<342;y++)for(const sign of [-1,1]){
        const inner=interpolate([[211,31],[225,39],[248,49],[275,58],[300,61],[323,58],[338,55]],y);
        const outer=interpolate([[211,32],[221,35],[225,41],[247,60],[268,76],[300,96],[341,124]],y);
        for(let u=Math.ceil(inner);u<98;u++){
          const idx=((y-raw.top)*raw.w+raw.r+u*sign)*4;
          if(u>outer){raw.buf[idx+3]=0;continue;}
          const t=ramp(y,248,280),edge=ramp(u,inner,inner+4)*ramp(u,96,82)*ramp(y,341,328);
          const v=Math.round(87+(u-62)*.54);
          const off=((Math.round(301+(y-260)*.45)-raw.top)*raw.w+raw.r+v*sign)*4;
          const fold=((y-raw.top)*raw.w+raw.r+Math.round(inner-2-(u-inner)*.38)*sign)*4;
          for(let k=0;k<3;k++)raw.buf[idx+k]=mix(fabric[idx+k],mix(fabric[fold+k],fabric[off+k],t),edge);
          raw.buf[idx+3]=Math.max(raw.buf[idx+3],255*edge*ramp(outer-u,0,4));
        }
      }
    }
    if([3,7].includes(i)){
      for(let y=242;y<=347;y++)for(const sign of [-1,1]){
        const l=interpolate([[242,44],[275,52],[305,57],[331,51],[347,52]],y),h=87;
        for(let u=Math.ceil(l);u<h;u++){
          const idx=((y-raw.top)*raw.w+raw.r+u*sign)*4;
          const from=((y-raw.top)*raw.w+raw.r+Math.round(l-2-(u-l)*.44)*sign)*4;
          const mixAmt=ramp(y,242,274)*(1-ramp(y,332,347))*(1-ramp(u,77,87));
          if(raw.buf[idx+3]&&raw.buf[from+3])for(let k=0;k<3;k++)
            raw.buf[idx+k]=mix(raw.buf[idx+k],raw.buf[from+k],mixAmt);
        }
      }
    }
    const mapping=[[166,88],[204,i<6?114:110],[332,high],[440,279],[519,330],[950,i<6?606:592],[972,620]];
    await fit('dress'+i,raw,mapping,widths,166,[959,956,800,966,960,790,518,960,960,524,962,590][i],[296,225,164,300,249,193,112,280,150,110,201,116][i]);
  }
}

async function separates(){
 const src=await board('穿着图/separates');
 const map=[[160,84],[204,117],[331,213],[444,284],[520,332],[645,410],[950,605]];
 const collars=[
   'M-71 156Q-61 110 -43 115L-20 105Q0 128 19 105L45 115Q65 110 71 156L63 183L41 183L39 162',
   'M-41 161L-34 117L-16 106V96Q0 104 16 96V106L34 117L41 161',
   'M-40 162L-34 136L-35 116H-33L-31 136L0 153L31 136L33 116H35L34 136L40 162',
   'M-66 158L-58 123L-25 112Q0 134 25 112L58 123L66 158L42 165',
   'M-80 173L-65 143Q0 139 65 143L80 173L69 180L79 204L47 206L40 169',
   'M-68 146L-58 117L-20 106L0 129L20 106L58 117L68 146L41 155',
   'M-42 165L-34 117L-20 109Q-12 142 0 156Q13 141 20 109L35 117L42 165',
   'M-67 152Q-65 118 -48 117L-20 110Q0 126 20 110L46 117Q64 118 67 152L41 164'
 ];
 const tails=['L-39 162L-41 183L-63 183Z','','','L-42 165Z','L-40 169L-47 206L-79 204L-69 180Z','L-41 155Z','','L-41 164Z'];
 const skirts=['Q61 255 66 315Q0 329 -1 322','Q60 263 56 300L38 408H-2','Q69 274 95 545Q54 561 -2 560',
   'Q63 256 62 315Q33 322 -1 321','Q53 249 66 316Q40 325 -2 325','Q64 265 96 468Q43 484 -2 484',
   'L47 233L100 551Q55 562 -1 558','L69 284L61 294L70 311Q47 326 -2 327'];
 for(let i=0;i<8;i++){
   const cx=[171,476,781,1086][i%4],cy=i>=4?628:0;
   const top=pathMask(collars[i]+'Q28 204 31 212H-31Q-28 204 -41 165'+tails[i]+'Z');
   const long=i===5||i===7;
   const sleeve=long?both('M48 119Q71 119 67 185L82 268L79 294H67L48 228L41 167Z'):'';
   const knit=i===7;
   // Samples below each elbow overlap a ruffled skirt on the alignment board.
   // Project the unobstructed rib knit into each sleeve, then trim to a round cuff.
   const fitted=both('M-1 118 Q13 117 20 109 Q27 116 43 117 C72 118 62 149 65 198 C67 222 77 233 78 292 Q70 295 62 292 C59 266 44 236 43 214 L40 175 Q32 195 31 212 H-2Z');
   const raw=await cut(src,cx,cy,88,90,302,knit?fitted:top+sleeve,null,knit?0:249);
   if(knit){
     const pixels=Buffer.from(raw.buf);
     for(let row=112;row<296;row++)for(let x=-88;x<88;x++){
       const u=Math.abs(x),idx=((row-90)*176+88+x)*4;
       if(!pixels[idx+3])continue;
       if(row>=166&&row<214&&u>=38&&pixels[idx+2]>155){
         const sample=idx+(Math.sign(x)*(u<52?49:57)-x)*4;
         for(let k=0;k<3;k++)raw.buf[idx+k]=pixels[sample+k];
         continue;
       }
       if(row<214||u<40||row>293&&u<60){
         if(pixels[idx+2]>189)raw.buf[idx+3]*=ramp(pixels[idx+2],220,189);
         continue;
       }
       const center=interpolate([[214,56],[241,61],[272,68],[294,70]],row);
       const d=(u-center)/interpolate([[214,13],[243,12],[275,10],[294,8]],row);
       const col=Math.sign(x)*Math.round(57+Math.min(1,Math.max(-1,d))*6);
       const from=((Math.round(223+15*Math.sin((row-223)/15))-90)*176+88+col)*4;
       const f=pixels[idx+2]>158?1:ramp(row,214,231);
       const shade=1-.105*d*d+.05*ramp(row,234,282)-.095*ramp(row,283,287);
       for(let k=0;k<3;k++)raw.buf[idx+k]=mix(pixels[idx+k],pixels[from+k]*shade,f);
     }
   }
   for(let y=212;y<221;y++)for(let x=-31;x<32;x++){
      const index=((y-90)*176+88+x)*4;
      const from=(119*176+88+x)*4;
      raw.buf.copyWithin(index,from,from+4);
    }
    await fit('top'+i,raw,map,widths,165,long?464:342,126);
   const hem=both('M-2 214L32 214'+skirts[i]+'Z');
   const skirt=await cut(src,cx,cy,110,208,570,hem,(x,y)=>{
     if(y<338&&Math.abs(x)>58&&i!==1&&i!==6)return Math.sign(x)*(57-(Math.abs(x)-57)*.56);
     return x;
   },246);
   if(i===6){
      for(let y=214;y<253;y++)for(let x=-47;x<48;x++){
        const idx=((y-208)*220+x+110)*4;
        if(Math.abs(x)>32+(y-214)*.43)continue;
        const from=(49*220+110+x)*4;
        skirt.buf.copyWithin(idx,from,from+4);
        if(y<224)for(let k=0;k<3;k++)skirt.buf[idx+k]*=.76;
      }
    }
    await fit('skirt'+i,skirt,map,widths,322,[515,650,902,516,522,774,907,529][i],149);
 }
 const more=await board('穿着图/tailoring');
 const map2=[[165,108],[204,141],[330,261],[444,349],[653,487],[865,660],[951,734],[964,745]];
 const pantWidth=[[310,1.08],[330,1.04],[350,1.09],[397,1.21],[436,1.215],[510,1.12],[650,1.015],[715,1.065],[855,1.015],[958,1.1]];
 for(let i=0;i<4;i++){
   const axis=[138,390,643,896][i];
   const leg=['Q74 351 48 458L50 654Q37 666 8 659L3 525L1 364L-1 352',
     'Q74 332 72 399L82 717Q42 724 3 717L-1 399',
     'Q75 336 74 381Q50 389 -1 391','Q71 316 69 351L3 362L-1 358'][i];
   const shape=both('M-1 266L41 260L59 302'+leg+'Z');
   const raw=await cut(more,axis,0,89,250,725,shape,null,i===0?184:225);
   await fit('pants'+i,raw,map2,pantWidth,320,[879,942,507,474][i],102);
   const jackets=[
     'M61 917L28 906Q44 921 14 928L24 1040L51 1038L58 980L71 1124L95 1126L76 953Z',
     'M77 916L23 894L24 1041Q24 1157 73 1136L74 1128L98 1128L81 982Z',
     'M77 918L26 894L25 1040L52 1422L98 1412L80 1175L74 1133L107 1133L86 1015Z',
     'M68 918L20 895L15 932L24 1036H53L57 982L78 1130H95L83 980Z'
   ];
   const coat=await cut(more,axis,0,116,886,1430,both(jackets[i]),null,247);
   await fit('coat'+i,coat,[[170,886],[204,912],[333,1031],[460,1128],[540,1194],[847,1425],[860,1430]],[[170,1.18],[220,1.24],[334,1.22],[460,1.26],[850,1.2]],170,[472,504,854,473][i],145);
 }
}
async function body(){
 const src=await board('人台/model');
 const sy=[[144,169],[173,217],[203,272],[255,343],[332,502],[449,709],[522,842],[954,1520]];
 const sx=[[144,.54],[201,.544],[240,.55],[303,.548],[370,.574],[460,.573],[530,.58]];
 const upper=await cut(src,507,0,220,176,849,
    both('M-1 184H33L34 202Q28 262 93 272C174 265 169 318 161 391L163 482L188 673L164 674Q126 583 115 511L104 386L97 358Q77 337 0 346Z'),null,246);
 for(let y=345;y<378;y++)for(let x=-100;x<=100;x++){
    const idx=((y-176)*440+x+220)*4,from=((335-176)*440+x+220)*4;
    upper.buf.copyWithin(idx,from,from+4);
  }
  await fit('bust',upper,sy,sx,146,421,123);
 const arm=await cut(src,507,0,220,211,852,both('M123 291Q172 296 164 404L164 485Q184 563 194 695L208 783L186 824L144 845L140 820L151 785L156 752L166 703L120 538L105 393Z'),null,220);
 for(let j=0;j<arm.buf.length;j+=4)if(arm.buf[j+3]&&arm.buf[j+2]>192)arm.buf[j+3]*=ramp(arm.buf[j+2],232,210);
 await fit('arm',arm,sy,sx,262,527,130);
 const legs=await cut(src,506,0,165,730,1524,
    pathMask('M-151 739L-2 752L0 752L151 737L158 777L97 930L101 1146L69 1319L75 1418L-79 1418L-65 1319L-105 1146L-96 930L-153 790Z'),null,228);
 // Extend skin behind short hems, using the fixed cross-section just below the shorts.
 for(let y=730;y<759;y++)legs.buf.copyWithin((y-730)*330*4,30*330*4,31*330*4);
 await fit('legs',legs,[[438,731],[477,759],[547,827],[655,975],[729,1105],[850,1315],[898,1389]],[[438,.53],[477,.529],[531,.506],[615,.482],[662,.467],[732,.483],[829,.48],[898,.499]],438,864,90);
 const feet=await board('穿着图/shoes');
 for(let i=0;i<4;i++){
   const foot=await cut(feet,[278,820,1364,1906][i],0,200,15,685,null,null,245);
   for(let y=15;y<272;y++){
     const amount=1-ramp(y,140,270),offset=Math.round(20*amount);
     const row=(y-15)*400*4;
     foot.buf.copyWithin(row,row+offset*4,row+800);
     foot.buf.copyWithin(row+800+offset*4,row+800,row+1600-offset*4);
     foot.buf.fill(0,row+800-offset*4,row+800+offset*4);
     for(let x=0;x<400;x++)foot.buf[row+x*4+3]*=ramp(y,15,192);
   }
   await fit('shoe'+i,foot,[[821,18],[868,258],[952,683]],[[821,.214],[851,.218],[867,.231],[904,.247],[952,.257]],823,952,56);
 }
}

async function portrait(){
 const sheet=await board('人台/faces');
 const heads=[],cards=[];
 for(let i=0;i<6;i++){
   const x=i%3*512,y=i<3?0:512;
   const raw=await cut(sheet,x+256,y,256,0,512,null,null,238);
   raw.buf.fill(0,507*512*4);
   for(let row=45;row<405;row++)for(let col=149;col<363;col++)raw.buf[(row*512+col)*4+3]=255;
   const img=sharp(raw.buf,{raw:{width:512,height:512,channels:4}});
   heads.push(await webp(img.clone()));
   cards.push(await webp(img.clone().resize(192)));
 }
 const locks=[],thumbs=[];
 // Dedicated closeup plates for the opening portrait. Normalize the eye line to y=241.
 const peach=await sharp(path.join(dir,'人台/peach.png')).resize(526,526).extract({left:7,top:22,width:512,height:504}).extend({bottom:8,background:'#fff'}).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const fresh=await cut(peach,256,0,256,0,512,null,null,233);
 for(let row=65;row<413;row++)for(let col=152;col<360;col++)fresh.buf[(row*512+col)*4+3]=255;
 const head=sharp(fresh.buf,{raw:{width:512,height:512,channels:4}});
 heads[0]=await webp(head.clone());
 cards[0]=await webp(head.clone().resize(192));
 // Source, cut box, local face axis, crown ordinate and separate x/y scales.
 // All coordinates are registered to the same chin, brow and clavicle anchors.
 const sources=await Promise.all(['side-wave','straight','salon-a','salon-b'].map(id=>board('穿着图/'+id)));
 const layout=[
   [0,0,0,1024,1536,543,32,.191,.1745],
   [1,0,0,1024,1536,512,41,.204,.179],
   [2,0,0,624,612,329,31,.372,.345],
   [2,630,0,624,612,313,9,.387,.343],
   [2,0,627,624,627,307,20,.386,.359],
   [2,630,627,624,627,310,34,.397,.435],
   [3,0,0,624,620,330,39,.336,.335],
   [3,630,0,624,620,296,43,.345,.316],
   [3,0,631,624,623,326,43,.355,.359],
   [3,630,631,624,623,324,42,.318,.30]
 ];
 for(const [sheet,left,top,w,h,cx,y,sx,sy] of layout){
   const style=locks.length;
   const plate=await cut(sources[sheet],left+w/2,top,w/2,0,h);
   const v=plate.buf;
   // Keep the actual hairline intact and lift curtain bangs clear of the lashes.
   const lift=[0,0,46,0,0,41,66,72,12,18][style];
   if(lift){
     const source=Buffer.from(v);
     for(let j=0;j<h;j++)for(let u=1;u<w-1;u++){
       const dx=(u-cx)*sx,dy=y+j*sy;
       const side=[2,6,9].includes(style)?-1:style===7?1:0;
       const weight=Math.exp(-(((dy-112)/36)**2)-((dx/54)**4))*(side?ramp(dx*side,-9,18):1);
       const sy0=Math.min(h-2,j+weight*lift);
       const i=(j*w+u)*4,m=(Math.floor(sy0)*w+u)*4;
       for(let k=0;k<3;k++)v[i+k]=mix(source[m+k],source[m+4*w+k],sy0%1);
     }
   }
   for(let i=0;i<v.length;i+=4){
     const l=(v[i]*.3+v[i+1]*.5+v[i+2]*.2);
     const px=(i/4%w-cx)*sx,py=y+Math.floor(i/4/w)*sy;
     const matte=sheet===3?((py>103&&py<159&&px>31&&[7,9].includes(style))?147:190):247;
     const a=ramp(l,matte,108);
     v[i+3]=255*a;
     if(a>0&&a<1)for(let k=0;k<3;k++)v[i+k]=Math.max(0,Math.min(255,matte+(v[i+k]-matte)/a));
   }
   // Close the mannequin's ear openings with strand texture behind our own ears.
   if(style===7||style===9){
     const original=Buffer.from(v);
     for(let j=0;j<h;j++)for(let u=0;u<w;u++){
       const dx=(u-cx)*sx,dy=y+j*sy;
       const center=style===7?50:46;
       const amt=ramp(Math.hypot((dx-center)/15,(dy-128)/24),1.24,.91)*ramp(dx,34,40);
       if(!amt)continue;
       const m=(j*w+u)*4,from=m-4*w*(style===7?88:105);
       for(let k=0;k<4;k++)v[m+k]=mix(v[m+k],original[from+k],amt*(1-v[m+3]/255));
     }
   }
   const img=sharp(v,{raw:{width:w,height:h,channels:4}});
   locks.push({x:-cx*sx,y,w:w*sx,h:h*sy,src:await webp(img.clone().resize({width:768,withoutEnlargement:true}))});
   thumbs.push(await webp(img.clone().resize(184,222,{fit:'contain',background:'#00000000'})));
 }
 require('../../../scripts/wardrobe-packs.cjs').writePortraits(out,heads,locks);
 save('beautyCards',{face:cards,hair:thumbs});
}
async function details(){
 const fringes=await board('穿着图/fringes'),trims=await board('穿着图/accessories');
 const placements=[
   [102,483,101,103],[102,483,101,103],[102,483,108,110],[102,483,101,103],
   [-118,449,116,116],[-118,449,116,116],[-118,449,116,116],[-118,449,116,116],
   [49,94,43,43],[0,66,130,102],[0,51,125,123],[-44,70,54,54],
   null,null,[0,91,138,110],[48,99,33,33]
 ];
 for(let i=0;i<16;i++){
   if(!placements[i])continue;
   const raw=await cut(trims,157+(i%4)*313,Math.round(Math.floor(i/4)*313.5),154,2,312,null,null,234);
   const [cx,cy,w,h]=placements[i];
   const src=await webp(sharp(raw.buf,{raw:{width:raw.w,height:raw.h,channels:4}}));
   atlas[(i<4?'bag':i<8?'flowers':'hat')+(i<8?i%4:i-8)]={x:cx-w/2,y:cy-h/2,w,h,src};
 }
 // Front-view hat plates. Preserve alpha, particularly between straw fibres.
 for(const [id,name,w,h,y] of [[4,'daisy',216,140,13],[5,'felt',164,82,16]]){
   const img=sharp(path.join(dir,'穿着图/hat-'+name+'.png'));
   const fit={x:-w/2,y,w,h};
   if(id===4){
     // Follow the rolled rim in the 1752x897 source. Overlap the underside
     // to avoid a hairline between layers after browser downsampling.
     const rim='M0 672 C94 524 300 606 463 540 S720 417 876 417 C1065 417 1212 555 1362 568 S1630 534 1752 672';
     const layer=async path=>{
       const mask=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1752" height="897"><path d="'+path+'"/></svg>');
       const image=await img.clone().composite([{input:mask,blend:'dest-in'}]).png().toBuffer();
       return {...fit,src:await webp(sharp(image).resize(960))};
     };
     atlas.hat4=await layer(rim+'V58H0Z');
     atlas.underbrim=await layer('M0 380H1752V842H0Z');
   }else atlas.hat5={...fit,src:await webp(img.resize(860))};
 }
 for(let i=0;i<4;i++){
   const a=await cut(fringes,i%2?941:314,i<2?0:627,312,15,626,null,null,202);
   // The old white matte made the perimeter look like a second scalp.
   for(let j=0;j<a.h;j++)for(let x=0;x<a.w;x++){
     const index=(j*a.w+x)*4;
     const l=(a.buf[index]+a.buf[index+1]*2+a.buf[index+2])/4;
     const opacity=ramp(l,240,111);
     const dist=Math.hypot((x/a.w-.5)*2,(j/a.h-.60)*1.55);
     a.buf[index+3]=255*opacity*ramp(j/a.h,.04,.46)*ramp(dist,1,.75);
     if(opacity>0&&opacity<1)for(let k=0;k<3;k++)a.buf[index+k]=Math.max(0,Math.min(255,240+(a.buf[index+k]-240)/opacity));
   }
   const src=await webp(sharp(a.buf,{raw:{width:a.w,height:a.h,channels:4}}).resize(378));
   atlas['fringe'+(i+1)]={x:-56,y:47,w:112,h:[80,81,82,91][i],src};
 }
}
async function products(){
  const scenes=[];
  const grids=[['衣橱图/dress','dressCards',4,3],['衣橱图/separates','separates',4,4],['衣橱图/tailoring','tailoring',4,4],['布景/scene-1','scenes',2,2],['布景/scene-2','moreScenes',2,2]];
  for(const [source,key,cols,rows] of grids){
    const src=path.join(dir,source+'.png'),meta=await sharp(src).metadata(),a=[];
    const w=meta.width/cols,h=meta.height/rows;
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      let img=sharp(src).extract({left:Math.round(w*i)+3,top:Math.round(h*j)+3,width:Math.floor(w)-6,height:Math.floor(h)-6});
      if(cols===4)img=img.resize(280);
      a.push('data:image/webp;base64,'+(await img.webp({quality:cols===4?90:94}).toBuffer()).toString('base64'));
    }
    if(key==='scenes'||key==='moreScenes')scenes.push(...a);
    else save(key,a);
  }
  require('../../../scripts/wardrobe-packs.cjs').writeScenes(out,scenes);
}
(async()=>{if(process.argv.includes('--portrait'))return portrait();await products();await details();await dresses();await separates();await body();require('../../../scripts/wardrobe-packs.cjs').writeGoddess(out,atlas);await portrait();})().catch(e=>{console.error(e);process.exitCode=1});
