// Reuse the live pieces so the lobby illustration stays in sync with the board.
const fs = require('node:fs');
const path = require('node:path');
const A = require('../art.js');
const {launch} = require('../tests/cdp.cjs');
const root = path.resolve(__dirname,'..');
const place = (x,y,s,art) => `<g transform="translate(${x} ${y}) scale(${s})">${art.replace(/^<svg[^>]*>/,'').replace('</svg>','')}</g>`;

const cover = `<svg xmlns="http://www.w3.org/2000/svg" width="1152" height="720" viewBox="0 0 720 450">
  ${A.pencil}
  <rect width="720" height="450" fill="#fcf2df"/>
  ${place(250,24,1.1,A.piece(2,2,0))}
  ${place(140,134,1.1,A.piece(1,2,2))}
  ${place(470,134,1.1,A.piece(1,1,3))}
  <path d="M360 253q-2 18 0 46m-22-16 22 23 23-23" fill="none" stroke="#617f4c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  ${place(250,324,1.1,A.gate(false))}
  <image href="paper.svg" opacity=".3" width="720" height="450" preserveAspectRatio="none"/>
</svg>`;
fs.writeFileSync(path.join(root,'cover.svg'),cover);

// Inline local images for the browser's sandboxed SVG decoder during export only.
async function exportCover(){
  const inline=cover.replace(/href="([^"]+)"/g,(_,file)=>{
    return `href="data:image/svg+xml;base64,${fs.readFileSync(path.join(root,file)).toString('base64')}"`;
  });
  const run=await launch();
  try {
    const data=await run.cdp.eval(async src=>{
      const image=new Image();
      image.src=src;
      await image.decode();
      const canvas=document.createElement('canvas');
      canvas.width=image.width;
      canvas.height=image.height;
      canvas.getContext('2d').drawImage(image,0,0);
      return canvas.toDataURL('image/webp',.94).split(',')[1];
    },'data:image/svg+xml;base64,'+Buffer.from(inline).toString('base64'));
    fs.writeFileSync(path.join(root,'cover-play.webp'),Buffer.from(data,'base64'));
  } finally { await run.close(); }
}
exportCover().catch(error=>{console.error(error);process.exitCode=1;});
