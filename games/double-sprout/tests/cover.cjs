'use strict';
const fs = require('node:fs'), path = require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const dest=path.resolve(__dirname,'..');
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{
    const p=await b.newPage({viewport:{width:990,height:222}});
    await p.goto(pathToFileURL(path.resolve(dest,'index.html')).href+'?lang=zh-CN');
    const image=await p.evaluate(()=>{
      // Field eleven, after planting on 2 then 3. Enlarge the two fresh
      // merges on plot three and retain its actual left/right neighbours.
      const level=Sprout.parse(Gardens.campaign[10]);
      const move=Sprout.replay(level,'2').moves[2];
      if(move.merges.join()!=='1,2')throw Error('Update cover after level change');
      const {paper,texture,painter}=Orchard;
      const canvas=paper(1280,856),c=canvas.getContext('2d',{willReadFrequently:true});
      const rand=Sprout.rng(1208), {draw,oval,line,grad}=painter(c,rand);
      c.scale(2,2); c.fillStyle='#fcf2df'; c.fillRect(0,0,640,428);
      c.translate(320,214); c.scale(.916,.916); c.translate(-320,-214);
      function veil(x,y,w,h,color) {
        const g=c.createRadialGradient(x,y,0,x,y,w);
        g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
        c.save(); c.translate(x,y);c.scale(1,h/w);c.translate(-x,-y);
        c.fillStyle=g;c.fillRect(x-w,y-w,2*w,2*w);c.restore();
      }
      veil(315,183,308,162,'#adc95065');
      veil(321,231,292,180,'#d1914267');
      for(let i=0;i<210;i++){
        let x=66+rand(508),y=192+rand(74);
        oval(x,y,rand(28)+.5,rand(7)+.5,y>206?'#dd9e4f13':'#91b94f16',-.22);
      }
      const border='M62 211 Q77 202 110 205 Q139 199 168 202 Q230 206 277 200 C319 197 361 203 393 201 Q455 198 482 203 T559 205 L579 211';
      draw(border+' L564 213 L574 216 L542 219 L550 221 Q538 226 513 224 L476 230 Q458 236 415 232 Q328 242 245 237 L159 233 Q98 226 123 223 L72 220 L89 216 L66 215 L80 213 Z',
        grad(0,200,0,236,'#a5703f','#bc8a55','#daa66e'));
      for(let n=0;n<510;n++){
        const x=rand(470)+85,y=204+rand(16+(1-Math.abs(320-x)/240)*16);
        oval(x,y,rand(3)+.8,rand(4)*.46+.6,n%3?'#7a4b293d':'#ffda9e7f',-.3+rand(22)*.021);
      }
      line(border,'#89663f85',2.5);
      line('M70 208Q105 200 144 203T213 202 Q273 198 325 201T410 201Q492 201 574 209','#8da855',8);
      for(let x=69; x<575; x+=rand(6)+2) {
        const y=202+Math.abs(x-320)*.017+rand(9)-5;
        oval(x,y,rand(6)+2,rand(4)+1,rand(2)?'#a3b960':'#c0cb6d',-.42);
      }
      for(let n=0;n<3;n++){
        for(let s=0;s<2;s++){
          const center=n===1, value=move.field[n+1][s][0];
          const x=[165,320,475][n],y=s?(center?317:287):(center?99:146);
          const size=center?(s?183:195):(s?115:108);
          veil(x+3,y+size*.4,size*.42,size*.068,'#995e3248');
          FieldArt.plant(c,s,value,x,y,size,(n-1)*.1+(s?-.09:.058),1,center);
        }
      }
      FieldArt.germ(c,320,214,29);
      for(const [x,y,r] of [[231,58,10],[425,93,12],[220,333,11],[416,356,10]]){
        Orchard.star(c,x,y,r);
      }
      for(const s of [-1,1]){
        c.save(); c.translate(320,210); c.scale(s,1);
        line('M50 -4L71 -7M49 11L70 17','#fcda82',5);
        line('M41 -24L51 -36 M42 31L55 44','#b67c30',3);
        line('M80-62l13-9M86-43l12-4M82 60l15 6M84 78l11 13','#bb8439',3.4);
        oval(100,-88,3.3,4.5,'#d4993e',.6);
        oval(89,103,4.4,2.6,'#e8aa3d',-.6);
        c.restore();
      }
      texture(c,rand,.44);
      const out=paper(640,428),ctx=out.getContext('2d');
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(canvas,0,0,640,428);
      return out.toDataURL('image/webp',.93).split(',')[1];
    });
    const file=path.resolve(dest,'cover.webp');
    fs.writeFileSync(file,Buffer.from(image,'base64'));
    const color=await p.evaluate(async url=>{
      const img=new Image();img.src=url;await img.decode();
      const paper=Orchard.paper(640,428),ctx=paper.getContext('2d');
      ctx.drawImage(img,0,0);
      const d=ctx.getImageData(0,415,640,13).data;
      return '#'+[0,1,2].map(ch=>{
        const channel=d.filter((v,i)=>i%4===ch).sort();
        return channel[channel.length/2].toString(16).padStart(2,'0');
      }).join('');
    },'data:image/webp;base64,'+image);
    console.log(color,fs.statSync(file).size);
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
