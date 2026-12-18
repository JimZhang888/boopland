// Export the two exact in-game pieces, zoomed in at a lateral impact.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright-core');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const p=await browser.newPage();
    await p.addScriptTag({path:path.join(__dirname,'paint.js')});
    const data=await p.evaluate(()=>{
      const paper=document.createElement('canvas');paper.width=1280;paper.height=852;
      const c=paper.getContext('2d');c.scale(2,2);
      c.fillStyle='#fcf2df';c.fillRect(0,0,640,426);
      c.lineCap='round';
      function arc(x,y,w,h,a,b,color,weight,angle=0){
        c.beginPath();c.ellipse(x,y,w,h,angle,a,b);c.strokeStyle=color;c.lineWidth=weight;c.stroke();
      }
      // Light cuts in the wood of the bowl.
      for(const [r,k] of [[373,1],[406,2],[415,1.2]])arc(316,158,r,r*.46,.26,2.94,'#d6ac7088',k);
      for(let i=0;i<17;i++){
        const a=.42+i*.146,x=316+382*Math.cos(a),y=158+177*Math.sin(a);
        arc(x,y,2,5,0,6.28,'#c38e422e',1.5,-Math.PI/2+a);
      }
      TopPaint.shade(c,213,329,135,25);TopPaint.shade(c,421,276,112,20);
      function piece(x,y,s,index,angle,lean){
        c.save();c.translate(x,y);c.scale(s,s);
        TopPaint.top(c,index?2:0,index,angle,lean,.43);
        c.rotate(lean);
        const line=index?'#ba5b329c':'#387b759c';
        for(let i=0;i<3;i++){
          arc(0,-86,111+i*9,49+i*7,.25+i*.43,1.8+i*.48,line,2.45-i*.39);
          arc(0,-92,111+i*8,46+i*5,3.2+i*.2,3.82+i*.29,line,1.9-i*.34);
        }
        c.restore();
      }
      piece(399,276,1.04,1,-.31,.24);
      piece(236,332,1.23,0,.12,-.225);
      TopPaint.spark(c,322,185,51,1);
      const stroke=(x,y,u,v,tone,w)=>{
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+u*.55,y+v*.38,x+u,y+v);
        c.strokeStyle=tone;c.lineWidth=w;c.stroke();
      };
      for(let i=0;i<4;i++){
        stroke(309-i*7,116+i*6,-10-i*6,-27+i*6,'#d59036',2.2);
        stroke(356+i*8,130+i*4,10+i*6,-22+i*4,'#d59036',2.2);
      }
      for(let i=0;i<2;i++){
        stroke(319+i*9,248,7+i*6,13+i*12,'#c28238',2.7-i*.6);
      }
      const out=document.createElement('canvas');out.width=640;out.height=426;
      const ctx=out.getContext('2d');ctx.drawImage(paper,0,0,640,426);
      TopPaint.texture(ctx,99,10);
      return out.toDataURL('image/webp',.88).split(',')[1];
    });
    fs.writeFileSync(path.join(__dirname,'cover.webp'),Buffer.from(data,'base64'));
  }finally{await browser.close()}
})();
