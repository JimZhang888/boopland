/* Optional offline art export. Run with Playwright Core and Chrome. */
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const path=require('node:path'), fs=require('node:fs'), repo=path.resolve(__dirname,'../..');
const direct=file=>require('node:url').pathToFileURL(path.join(repo,file)).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{for(const name of ['river-ribbon','sunlit-neighbors']){
  const g='games/'+name+'/',p=await b.newPage();
  await p.goto(direct(g+'index.html')+'?lang=zh-CN');
  await p.addScriptTag({path:path.join(repo,g,'cover-art.js')});
  const pic=await p.evaluate(async(name)=>{
   let seed=83236;
   const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   const w=640,h=454;
   const body=gameCover();
   let markup=Ink.svg('0 0 640 '+h,body,'width="1920" height="'+h*3+'"');
   const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(markup);await img.decode();
   const create=(width,height)=>{const c=document.createElement('canvas');c.width=width;c.height=height;return c.getContext('2d')};
   const raw=create(w*3,h*3),out=create(w,h);
   raw.drawImage(img,0,0);const data=raw.getImageData(0,0,w*3,h*3).data;
   const d=out.createImageData(w,h);
   const pap=name==='river-ribbon'?[252,242,222]:[253,242,223];
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     let ax=0,s=[0,0,0],dx=.42*Math.sin(x/11+y/14)+.5*Math.sin(y*.73),dy=.6*Math.sin(x*.5)+.4*Math.sin(y*.3+x*.2);
     for(let yy=0;yy<3;yy++)for(let xx=0;xx<3;xx++){
       const j=4*(Math.round(3*x+xx+dx+2.6*(rand()-.5))+w*3*Math.round(3*y+yy+dy+2.6*(rand()-.5)));
       const a=(data[j+3]||0)/255;ax+=a;
       for(let k=0;k<3;k++)s[k]+=a*(data[j+k]||0);
     }
     const fade=Math.min(1,(h-14-y)/30),irregular=(rand()+rand()+rand()-1.5),paper=irregular*6+.8*Math.sin(x*1.7+y*.14);
     const rough=irregular*22+Math.sin(x*.42+y*.54)*3+Math.sin(x/6-y/6)*2;
     const opacity=ax/9*(1-rand()**5*.16),i=4*(y*w+x);
     for(let k=0;k<3;k++){
       const prod=opacity*(s[k]/(ax||1)+rough)+(1-opacity)*(pap[k]+paper);
       d.data[i+k]=pap[k]+(prod-pap[k])*Math.max(0,fade);
     }
     d.data[i+3]=255;
   }
   out.putImageData(d,0,0);return out.canvas.toDataURL('image/webp',.905).split(',')[1];
  },name);
  fs.writeFileSync(path.join(repo,g,'cover.webp'),Buffer.from(pic,'base64'));await p.close()
 }}finally{await b.close()}
})()
