'use strict';
const fs=require('node:fs'),path=require('node:path'),sharp=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
(async()=>{const root=path.join(__dirname,'../../assets'),manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'asset-sizes.json'),'utf8'));
const {data,info}=await sharp(path.join(root,'items-v2.webp')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const frames=[];
for(let row=0;row<6;row++)for(let col=0;col<8;col++){
 const x0=Math.round(col*info.width/8),x1=Math.round((col+1)*info.width/8),y0=Math.round(row*info.height/6),y1=Math.round((row+1)*info.height/6),w=x1-x0,h=y1-y0,visited=new Uint8Array(w*h);let largest=null;
 for(let cy=0;cy<h;cy++)for(let cx=0;cx<w;cx++){const index=cy*w+cx;if(visited[index]||data[((y0+cy)*info.width+x0+cx)*4+3]<80)continue;
 const queue=[index];visited[index]=1;let head=0,count=0,left=cx,right=cx,top=cy,bottom=cy;
 while(head<queue.length){const n=queue[head++],x=n%w,y=Math.floor(n/w);count++;left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
 for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){const xx=x+dx,yy=y+dy;if(xx<0||xx>=w||yy<0||yy>=h)continue;const j=yy*w+xx;if(!visited[j]&&data[((y0+yy)*info.width+x0+xx)*4+3]>=80){visited[j]=1;queue.push(j);}}}
 if(!largest||count>largest.count)largest={count,left,right,top,bottom};
 }const a=largest;frames.push({x:x0+Math.max(0,a.left-1),y:y0+Math.max(0,a.top-1),w:Math.min(w-1,a.right+1)-Math.max(0,a.left-1)+1,h:Math.min(h-1,a.bottom+1)-Math.max(0,a.top-1)+1});
}
manifest.frames['items-v2']=frames;fs.writeFileSync(path.join(root,'manifest.js'),'window.MossAssets = '+JSON.stringify(manifest)+';\n');fs.writeFileSync(path.join(__dirname,'asset-sizes.json'),JSON.stringify(manifest,null,2));console.log('48 atlas source rectangles isolated; image pixels unchanged.');
})();
