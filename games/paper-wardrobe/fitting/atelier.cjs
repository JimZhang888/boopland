// Offline art import. Run with the directory containing the ten original PNGs.
// Only the embedded WebP layers are needed to play and export from file://.
'use strict';
const path=require('node:path'), fs=require('node:fs'), vm=require('node:vm');
const sharp=require('sharp'), packs=require('../../../scripts/wardrobe-packs.cjs');
const dir=path.resolve(__dirname,'..'), source=process.argv[2];
if(!source)throw Error('Usage: node fitting/atelier.cjs <PNG directory> [--write]');
const read=name=>fs.readFileSync(path.join(dir,name+'.js'),'utf8');
const context=vm.createContext({window:{}});
for(const file of ['engine','wardrobe-art','wear-art'])vm.runInContext(read(file),context);
const {WardrobeWear,WardrobeSprites,WardrobeBody,PaperWardrobe:engine}=context.window;
const wear={...WardrobeWear},cards={...WardrobeSprites},body={...WardrobeBody};
for(const files of [context.window.WardrobeFiles,context.window.WardrobeCardFiles])packs.read(dir,context,files);

// Each face carries its own landmarks so lazy-loading a hairstyle never
// changes the fit. Source rectangle, chin, both pupils, lips and earlobes.
const sheets={
  heads:{
    honeyBob:      [[32,10,622,490],333,472,266,395,311,404,120,378],
    inkBraid:      [[689,0,1190,600],940,457,875,1003,294,387,118,357],
    chestnutWaves: [[12,605,652,1254],344,1069,279,406,907,1000,116,978],
    sportPony:     [[665,600,1234,1254],908,1127,840,972,965,1057,122,1032]
  },
  heads2:{
    cloudBun:      [[104,0,550,599],337,534,274,396,373,464,118,437],
    shortAsh:      [[692,45,1173,555],943,537,875,1007,371,464,124,435],
    rosePony:      [[47,604,653,1254],281,1116,213,344,949,1043,122,1016],
    ribbonBraid:   [[675,618,1210,1254],953,1080,887,1017,911,1006,123,978]
  },
  heads3:{
    straightLob:   [[54,14,604,608],338,524,262,410,341,442,136,415],
    collarWaves:   [[617,18,1234,599],941,514,870,1005,339,438,127,410],
    pearlLob:      [[45,636,620,1248],346,1159,269,418,972,1077,139,1047],
    braidedUpdo:   [[686,618,1194,1254],950,1195,877,1019,1016,1116,131,1091]
  },
  heads4:{
    doubleBun:     [[60,19,611,582],346,517,276,409,346,441,126,416],
    himeBlack:     [[694,32,1169,615],944,525,870,1014,347,442,155,404],
    pixieBlack:    [[61,623,625,1168],356,1154,280,427,965,1069,139,1040],
    twinBlack:     [[670,633,1206,1254],944,1149,867,1014,962,1065,139,1036]
  }
};
const encode=async(im,quality)=>'data:image/webp;base64,'+
  (await im.webp({quality,alphaQuality:100,effort:5}).toBuffer()).toString('base64');
// The flat tee flares at the hem. Grade the last 30 units down to the
// tucked width on the dress form, leaving its collar and sleeves untouched.
async function tuckTee(layer){
  const {data,info:{width,height}}=await layer.raw().toBuffer({resolveWithObject:true});
  const pixels=Buffer.from(data);
  for(let y=0;y<height;y++){
    const t=Math.max(0,Math.min(1,(y/height-.71)/.23));
    if(!t)continue;
    const easing=t*t*(3-2*t),scale=1-.18*easing;
    for(let x=0;x<width;x++){
      const u=(x-width/2)/scale+width/2-4*easing;
      const col=Math.floor(u),f=u-col;
      const to=4*(y*width+x),from=4*(y*width+col);
      if(col<0||col>=width-1){pixels[to+3]=0;continue;}
      for(let c=0;c<4;c++)pixels[to+c]=Math.round(data[from+c]*(1-f)+data[from+c+4]*f);
    }
  }
  return sharp(pixels,{raw:{width,height,channels:4}});
}
async function cut(sheet,id,[left,top,right,bottom],w,h,landmarks){
  const width=right-left,height=bottom-top;
  const input=sharp(path.join(source,sheet+'.png')).extract({left,top,width,height});
  const image=await input.ensureAlpha().raw().toBuffer();
  // Keep the antialiased strands. Remove near-transparent speckles and
  // prevent the color beneath solid fabric from showing through.
  for(let i=3;i<image.length;i+=4){
    if(image[i]<10)image[i]=0;
    if(image[i]>248)image[i]=255;
  }
  const art=sharp(image,{raw:{width,height,channels:4}});
  const preview=art.clone().resize(240,270,{fit:'inside'});
  const layer=landmarks?art:art.resize(w*5,h*5,{fit:'fill'});
  const [full,small]=await Promise.all([encode(id==='yogaTee'?await tuckTee(layer):layer,90),encode(preview,82)]);
  wear[id]=[w,h,full];
  if(landmarks)wear[id].push(landmarks);
  cards[id]=[width,height,small];
}
async function build(){
  for(const [sheet,heads] of Object.entries(sheets)){
    for(const [id,[bounds,cx,chin,l,r,eyes,lips,ear,earY]] of Object.entries(heads)){
      const [x,y,x1,y1]=bounds;
      await cut(sheet,id,bounds,x1-x,y1-y,[cx-x,chin-y,l-x,r-x,eyes-y,lips-y,ear,earY-y]);
    }
  }
  await cut('tee','yogaTee',[18,0,1318,1170],132,116);
  await cut('sweater','oatKnit',[0,0,1197,1314],161,177);
  await cut('pants','lilacYoga',[5,24,508,1512],100,298);
  await cut('pants','graphiteYoga',[515,24,1018,1512],100,298);
  const grip=sharp(path.join(source,'grip.png')).extract({left:245,top:238,width:570,height:830}).resize(200);
  body.grip=[27,39,await encode(grip,92)];
  let scenes=read('scene-art');
  for(const [id,name] of [['bookshop','library'],['meadow','picnic']]){
    const plate=await encode(sharp(path.join(source,name+'.png')).resize(1000),88);
    scenes=scenes.replace(new RegExp(id+':"[^"]+"'),()=>id+':"'+plate+'"');
  }
  if(!process.argv.includes('--write'))return;
  const script=read('wear-art').split('window.WardrobeFiles=')[0]
    .replace(/window\.WardrobeBody=Object\.freeze\(\{[\s\S]*?\}\);/,()=>packs.paperTable(body).replace('WardrobeWear','WardrobeBody'))
    .replace(/window\.WardrobeWear=Object\.freeze\(\{[\s\S]*?\}\);/,()=>packs.paperTable(wear));
  packs.writePaper(dir,script,engine);
  packs.writeCards(dir,cards,engine);
  fs.writeFileSync(path.join(dir,'scene-art.js'),scenes);
}
build().catch(err=>{console.error(err);process.exitCode=1;});
