// Offline only. Run node fitting/build.cjs [--write] from the game folder.
// Reassemble the complete table for fitting. Split it again only on --write.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),sharp=require('sharp'),sets=require('./cuts.cjs');
const file=name=>path.join(__dirname,name);
const packs=require('../../../scripts/wardrobe-packs.cjs');
const entry=fs.readFileSync(file('../wear-art.js'),'utf8');
const context=vm.createContext({window:{}});
for(const script of [entry,fs.readFileSync(file('../engine.js'),'utf8')])vm.runInContext(script,context);
packs.read(file('..'),context,context.window.WardrobeFiles);
const {WardrobeWear, WardrobeBody, PaperWardrobe}=context.window;
const source=entry.split('window.WardrobeFiles=')[0].replace(/window\.WardrobeWear=Object\.freeze\(\{[\s\S]*?\}\);/,()=>packs.paperTable(WardrobeWear));
const wear={...WardrobeWear},body={...WardrobeBody},fits={};
// One calibration for full-length images, independent of clothing. The upper and
// lower spans meet at the wrist. No item-dependent scale or translation.
const axis=503, wrist=700;
const projectY=y=>321+(y-wrist)*(y<wrist ? .4 : 281/760);
const projectX=x=>260+(x-axis)*.4;
const key=(v,low,span)=>Math.max(0,Math.min(1,(v-low)/span));
// Key paper only where it is connected to the exterior. Bright lace, pearls,
// and painted reflections inside the garment must remain fully opaque.
function paperMatte(pixels,width,height,mask){
  const matte=new Uint8Array(width*height),queue=new Uint32Array(matte.length);
  let head=0,tail=0;
  function visit(index){
    if(matte[index])return;
    const i=index*4;
    const paper=mask&&mask[i+3]===0?1:key(Math.min(pixels[i],pixels[i+1],pixels[i+2]),213,32);
    if(paper>0){
      matte[index]=Math.ceil(255*paper);
      queue[tail++]=index;
    }
  }
  for(let x=0;x<width;x++){visit(x);visit(width*(height-1)+x);}
  for(let y=0;y<height;y++){visit(y*width);visit(y*width+width-1);}
  while(head<tail){
    const index=queue[head++],x=index%width;
    if(x>0)visit(index-1);
    if(x<width-1)visit(index+1);
    if(index>=width)visit(index-width);
    if(index<matte.length-width)visit(index+width);
  }
  return matte;
}
async function cut(image,layer){
  const {box:[x,y,x1,y1],path:contour,tuck=0}=layer,w=x1-x,h=y1-y;
  const pixels=await image.clone().extract({left:x,top:y,width:w,height:h}).ensureAlpha().raw().toBuffer();
  const mask=contour&&await sharp(Buffer.from(
    `<svg width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${contour}"/></svg>`
  )).ensureAlpha().raw().toBuffer();
  const paper=layer.key==='metal'?null:paperMatte(pixels,w,h,mask);
  for(let i=0;i<pixels.length;i+=4){
    const r=pixels[i],b=pixels[i+2];
    // Saturation isolates small open links and the interiors of eyeglass frames.
    const alpha=paper?1-paper[i/4]/255:key(r-b,23,22);
    pixels[i+3]=Math.round(alpha*(mask?mask[i+3]:255));
  }
  // Preserve small white highlights on metal without filling the lens openings.
  if(layer.key==='metal'){
    const matte=Buffer.from(pixels);
    for(let i=4*w+4;i<pixels.length-4*w-4;i+=4){
      if(matte[i+3]>210)continue;
      let neighbours=0;
      for(const d of [-4,4,w*4,-w*4])if(matte[i+d+3]>200)neighbours++;
      if(neighbours>=3)pixels[i+3]=255;
    }
  }
  // Below a traced waistband, carry only the blouse fabric under the overlap.
  // The cut includes no pixels from the skirt or from the mannequin.
  const data=Buffer.alloc(w*(h+tuck)*4);
  pixels.copy(data);
  if(tuck)for(let col=0;col<w;col++){
    let row=h-1;
    while(row>=0&&pixels[4*(row*w+col)+3]<226)row--;
    if(row<h-tuck)continue;
    const i=4*(row*w+col);
    for(let j=row+1;j<h+tuck;j++)pixels.copy(data,4*(j*w+col),i,i+4);
  }
  const input=sharp(data,{raw:{width:w,height:h+tuck,channels:4}});
  const encode=picture=>picture.webp({quality:96,alphaQuality:100,effort:5}).toBuffer();
  // The torso close-up shares one calibration across all tank tops. Keep
  // the upper panel long. The hem ends above the navel on the standing pose.
  const mapY=layer.torso
    ? row=>(row<=632 ? 146+(row-240)*50/392 : 196+(row-632)*42/368)
    : projectY;
  const split=layer.torso?632:wrist;
  const origin=Math.round(mapY(y));
  let width,height,bytes;
  if(layer.anchor){
    width=w;height=h;bytes=await encode(input);
  }else{
    width=layer.torso?88:Math.round(w*.4);height=Math.round(mapY(y1+tuck))-origin;
    const points=[y,...(y<split&&split<y1?[split]:[]),y1+tuck];
    const tiles=[];
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],top=Math.round(mapY(a))-origin;
      const rows=Math.round(mapY(b))-origin-top;
      const tile=await input.clone().extract({left:0,top:a-y,width:w,height:b-a})
        .resize(width*4,rows*4,{fit:'fill'}).png().toBuffer();
      tiles.push({input:tile,top:top*4,left:0});
    }
    bytes=await encode(sharp({create:{width:width*4,height:height*4,channels:4,background:'#0000'}}).composite(tiles));
  }
  const fit=layer.anchor?{anchor:layer.anchor}:{x:layer.torso?260-width/2:Math.round(projectX(x)),y:origin};
  if(layer.wristX)Object.assign(fit,{wrist:Math.round(projectX(layer.wristX)),wristY:projectY(wrist)});
  if(layer.sleeve)fit.sleeve=layer.sleeve;
  if(layer.neck)fit.neck=layer.neck;
  return {fit,sprite:[width,height,'data:image/webp;base64,'+bytes.toString('base64')]};
}
// Check exposed landmarks before cutting. A different pose cannot be fixed by
// translating one layer. An occluded scan line can be omitted in cuts.cjs.
async function checkPose(input,name,lines){
  const {data,info:{width}}=await input.clone().removeAlpha().raw().toBuffer({resolveWithObject:true});
  for(const [y,left,right] of lines){
    const ink=x=>Math.min(...data.subarray(3*(y*width+x),3*(y*width+x+1)))<235;
    let a=0,b=width;
    while(a<width&&!ink(a))a++;
    while(b>0&&!ink(b-1))b--;
    assert(Math.max(Math.abs(a-left),Math.abs(b-right))<=6,
      name+' shifted at row '+y+' ('+a+', '+b+'). Check the pose against master.svg.');
  }
}
async function build(){
  for(const [name,{size,layers,checks}] of Object.entries(sets)){
    const input=sharp(file(name+'.png'));
    const {width,height}=await input.metadata();
    assert.deepEqual([width,height],size,name+' reference dimensions changed');
    await checkPose(input,name,checks);
    for(const [id,layer] of Object.entries(layers)){
      assert(!fits[id]&&(id==='fitArm'||PaperWardrobe.byId[id]),'Unknown or duplicated layer '+id);
      const {fit,sprite}=await cut(input,layer);
      (id==='fitArm'?body:wear)[id]=sprite;
      fits[id]=fit;
    }
  }
  const object=(name,values)=>'window.'+name+'=Object.freeze({\n'+
    Object.entries(values).map(([k,v])=>'  '+k+':'+JSON.stringify(v)).join(',\n')+'\n});\n';
  const output=source.replace(/\r\n/g,'\n').split('window.WardrobeBody=')[0]+object('WardrobeBody',body)+object('WardrobeWear',wear)+object('WardrobeFit',fits);
  if(process.argv.includes('--write'))packs.writePaper(file('..'),output,PaperWardrobe);
  else assert(output===source.replace(/\r\n/g,'\n'),'Layers changed. Run with --write to update.');
  console.log('Registered layers:',Object.keys(fits).join(', '));
}
build().catch(err=>{console.error(err);process.exitCode=1});

