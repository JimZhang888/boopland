// Render the lamp lesson at the first hit. Uses only the actual game poses.
// Run offline with Playwright Core on NODE_PATH and local Chrome available.
const fs = require('node:fs'), path = require('node:path');
const {chromium} = require('playwright-core');
const root = path.resolve(__dirname,'..');
function render() {
  const out=document.createElement('canvas');
  const w=640,h=468,s=3;
  out.width=w*s;out.height=h*s;
  const c=out.getContext('2d');
  c.scale(s,s);c.fillStyle='#fcf2df';c.fillRect(0,0,w,h);
  c.lineCap=c.lineJoin='round';
  const stamp=(name,...args)=>GatherArt.draw(c,name+'.print',...args);
  function draw(d,fill,line,width=1) {
    const p=new Path2D(d);
    if(fill) {c.fillStyle=fill;c.fill(p);}
    if(line) {c.strokeStyle=line;c.lineWidth=width;c.stroke(p);}
  }
  function under(x,y,r,cb) {c.save();c.translate(x,y);c.rotate(r);cb();c.restore();}
  function sparkle(x,y,k,fill='#edaf45',r=0) {
    under(x,y,r,()=>{
      c.scale(k,k);draw('M0 -12 Q1 -1 10 0 Q1 1 0 13 Q-1 1 -10 0 Q-1 -1 0 -12',fill);
    });
  }
  function shade(x,y,k) {
    under(x,y,0,()=>{
      c.scale(k,k*.17);
      const g=c.createRadialGradient(0,0,2,0,0,95);
      g.addColorStop(0,'#96724447');g.addColorStop(.7,'#bc8a5a23');g.addColorStop(1,'#b47d4300');
      c.fillStyle=g;c.beginPath();c.ellipse(0,0,98,92,0,0,Math.PI*2);c.fill();
    });
    under(x,y,0,()=>{
      c.scale(k,k);
      draw('M-74 -3 Q-34 -9 58 -4 M-59 2 Q-51 4 49 1 M-48 5 Q-37 4 -21 5 M43 5 L61 4',null,'#ad7f4928',2);
    });
  }
  function trail(x,y,a,k) {
    under(x,y,a,()=>{
      c.scale(k,k);
      const g=c.createLinearGradient(-88,0,66,0);
      g.addColorStop(0,'#64888000');g.addColorStop(.42,'#6488804c');g.addColorStop(1,'#78a59589');
      draw('M-90 -15 Q-35 -17 67 -11 L83 0 L56 7 Q-17 7 -83 10Z',g);
      draw('M-84 -10 Q-23 -12 18 -8 M-81 2 L25 1 M-40 10 L6 9',null,g,1.6);
      draw('M-75 -7 L32 -4 M-42 3 L30 1 M-6 -5 L44 -5',null,'#fff5de',2.6);
    });
  }
  shade(445,338,1.23);
  shade(223,328,.98);
  shade(339,364,.53);
  // The lamp is below the cutting line and remains lit.
  const gl=c.createRadialGradient(339,307,10,339,307,69);
  gl.addColorStop(0,'#ffbf3e84');gl.addColorStop(1,'#ffce5400');
  c.fillStyle=gl;c.fillRect(267,229,145,148);
  stamp('lamp.on',339,312,1.03,.07);
  sparkle(296,294,.62);sparkle(378,323,.46);
  // The incoming blades converge on the open hand.
  trail(154,276,-.25,1.14);
  draw('M67 292 Q113 275 140 272 M88 311 L132 299 M104 276 L120 272',null,'#80a2988c',2);
  stamp('post.plain',215,235,1.89,.16);
  draw('M278 245 Q318 237 372 225',null,'#83aa9a8c',6);
  draw('M274 245 Q332 234 375 224',null,'#f8fff3',2.3);
  stamp('sword',166,271,1.49,-.225);
  draw('M264 264 L276 261 272 255 297 250 275 248 280 237 264 244 261 230 255 244 238 240 248 250 236 262 251 259 255 274Z','#ffe493','#c9813f',1.7);
  sparkle(259,252,1.02,'#fffbe5',.16);
  sparkle(284,228,.57);
  sparkle(281,279,.55);
  draw('M134 208 L111 197 M134 220 L119 218 M145 193 L134 177',null,'#a56839a1',2.5);
  trail(296,151,.70,1.1);
  stamp('sword',300,153,1.22,.7);
  draw('M224 107 L244 122 M241 90 L263 110 M320 182 Q330 193 351 205',null,'#699c8fa3',2.2);
  stamp('hero.cast',446,220,1.43,-.065,-1);
  sparkle(360,217,.85);
  sparkle(379,199,.48);
  const final=document.createElement('canvas');
  final.width=w;final.height=h;
  const g=final.getContext('2d',{willReadFrequently:true});
  g.imageSmoothingQuality='high';g.drawImage(out,0,0,w,h);
  const img=g.getImageData(0,0,w,h);
  let seed=3472;
  const noise=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
    const i=(y*w+x)*4;
    const paper=img.data[i+1]>=218;
    const delta=(noise()+noise()-1)*(paper?3.2:14);
    // Half a unit on the paper compensates Chrome's WebP red rounding.
    img.data[i]+=delta-(paper?.5:0);img.data[i+1]+=delta;img.data[i+2]+=delta;
  }
  g.putImageData(img,0,0);
  return final.toDataURL('image/webp',.88).split(',')[1];
}
async function main() {
  const b=await chromium.launch({channel:'chrome',headless:true});
  try {
    const page=await b.newPage({viewport:{width:960,height:500}});
    await page.addScriptTag({path:path.join(root,'art.js')});
    const data=await page.evaluate(render);
    fs.writeFileSync(path.join(root,'cover.webp'),Buffer.from(data,'base64'));
    const color=await page.evaluate(async data=>{
      const im=new Image();im.src='data:image/webp;base64,'+data;await im.decode();
      const w=im.width,h=im.height;
      const g=document.createElement('canvas');g.width=w;g.height=h;
      const c=g.getContext('2d');c.drawImage(im,0,0);
      const rows=Math.ceil(h*.03), raw=c.getImageData(0,h-rows,w,rows).data;
      const rgb=[0,0,0];
      for(let i=0;i<raw.length;i+=4) for(let k=0;k<3;k++) rgb[k]+=raw[i+k];
      return '#'+rgb.map(n=>Math.round(n/(w*rows)).toString(16).padStart(2,'0')).join('');
    },data);
    console.log('Bottom 3% sample:',color);
  } finally {await b.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
