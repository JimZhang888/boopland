const fs=require('node:fs');
const path=require('node:path');
const E=require('../engine.js');
const A=require('../art.js');
const state=E.create(24680,'free');
for(let i=0;i<16;i++){const move=E.suggest(state);E.apply(state,{kind:'place',q:move.q,r:move.r,rotation:move.rotation});}
const tiles=Object.values(state.board),points=tiles.map(t=>A.position(t.q,t.r));
const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
const left=Math.min(...xs)-60,right=Math.max(...xs)+60,top=Math.min(...ys)-70,bottom=Math.max(...ys)+50;
const scale=Math.min(590/(right-left),355/(bottom-top));
const illustration=tiles.sort((a,b)=>A.position(a.q,a.r)[1]-A.position(b.q,b.r)[1]).map(t=>`<g transform="translate(${A.position(t.q,t.r).join(' ')})">${A.art(t)}</g>`).join('');
const cover=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" role="img" aria-labelledby="title"><title id="title">Hex Meadow — a hand-drawn countryside of forests, villages and rivers</title><defs>${A.defs}</defs><rect width="800" height="500" fill="#f3f1e7"/><rect x="17" y="17" width="766" height="466" rx="9" fill="#faf8ec" stroke="#ccd3bd"/><rect x="20" y="20" width="760" height="460" fill="url(#terrain-grain)" opacity=".55"/><g fill="none" stroke="#b5c2a0" opacity=".6"><path d="M0 350q110-52 218 8t186-4M0 361q110-52 218 8t186-4M575 109q120-43 240 10M583 121q120-43 240 10M63 418q14-34 6-58m1 28q-24-4-24-19 20 2 24 19m0 8q24-5 25-23-22 5-25 23m658-182q-10-32-4-55m-1 26q25-4 26-20-21 3-26 20"/><path d="m90 127 7-5 8 5m15-13 7-4 7 4m562 230 7-5 8 5"/></g><g transform="translate(${400-(left+right)/2*scale} ${248-(top+bottom)/2*scale}) scale(${scale})">${illustration}</g><path d="M295 448h210" stroke="#c8d0b9"/><text x="400" y="470" text-anchor="middle" font-family="Georgia,serif" font-size="10" letter-spacing="5" fill="#7c8b6b">HEX MEADOW</text><g fill="none" stroke="#9cad89"><path d="M33 53V33h20m694 0h20v20M33 447v20h20m694 0h20v-20"/></g></svg>`;
fs.writeFileSync(path.join(__dirname,'../cover.svg'),cover);
console.log(`Cover: ${tiles.length} original landscape tiles, ${Buffer.byteLength(cover)} bytes`);
