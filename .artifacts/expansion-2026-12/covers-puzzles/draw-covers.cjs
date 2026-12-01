const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../../..');
const defs=`<defs>
<pattern id="grain" width="13" height="11" patternUnits="userSpaceOnUse"><path d="m2 3 1 .4m7 5 1.4-.2M5 10l.5-.5" stroke="#777862" stroke-width=".65" opacity=".22"/></pattern>
<pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(33)"><path d="M1 0v7" stroke="#64705a" stroke-width=".9" opacity=".35"/></pattern>
<pattern id="wood" width="85" height="12" patternUnits="userSpaceOnUse"><path d="M0 10q19-3 43-1t42-1M8 4l21-.5m22 1 19-1" stroke="#947d5e" stroke-width=".85" opacity=".35"/></pattern>
<g id="pine"><path d="m0-82-13 24 7-2-15 23 8-3-18 25 25-5-1 21h7l-1-22 23 6-16-24 8 3-15-23 6 2Z" fill="currentColor" stroke="#62705b" stroke-width="1.4"/><path d="M0-69v76m0-26-15 7m15-24 13 7M0-51l-8 5" stroke="#53694f" stroke-width="1.1" opacity=".75"/></g>
</defs>`;
function wrap(title,bg,body){return `<svg xmlns="http://www.w3.org/2000/svg" width="660" height="400" viewBox="0 0 660 400" stroke-linecap="round" stroke-linejoin="round" role="img" aria-labelledby="title"><title id="title">${title}</title>${defs}<path fill="${bg}" d="M0 0h660v400H0z"/><g id="scene" stroke="#626758" stroke-width="1.7" fill="none">${body}</g><path fill="url(#grain)" d="M0 0h660v400H0z"/></svg>\n`.replace(/></g,'>\n<');}
const text=(x,y,value,size=24,color='#535d50')=>`<text x="${x}" y="${y}" fill="${color}" stroke="none" font-family="Georgia,serif" font-style="italic" font-size="${size}" text-anchor="middle">${value}</text>`;
const grass=(x,y,s=1)=>`<path d="m${x} ${y} ${-4*s} ${-8*s}m${4*s} ${8*s} ${2*s} ${-12*s}m${-2*s} ${12*s} ${7*s} ${-6*s}" stroke="#78846a" stroke-width="1.2"/>`;
const pine=(x,y,s,color='#a6b79b')=>`<use href="#pine" transform="translate(${x} ${y}) scale(${s})" color="${color}"/>`;
function pencil(x,y,angle,length=210,color='#bd9f66'){return `<g transform="translate(${x} ${y}) rotate(${angle})"><path d="m0 0 29-10h${length}q10 0 10 10t-10 10H29Z" fill="#9b9f84" opacity=".14" stroke="none" transform="translate(3 6)"/><path d="m0 0 29-10 7 4-3 12-4 4Z" fill="#d9bc92"/><path d="m0 0 11-4 1 8Z" fill="#4f564a"/><path d="m29-10h${length-23}V10H29l5-7-5-3 5-4Z" fill="${color}"/><path d="m34-4h${length-28}v7H34l-5-3Z" fill="#e1d0a5" stroke-width=".8"/><path d="M${length+6}-10h17v20h-17Z" fill="#bac1b0"/><path d="M${length+10}-7V7m4-14V7m4-14V7" stroke-width=".8"/><path d="M${length+23}-10h12q11 0 11 10t-11 10h-12Z" fill="#c89482"/></g>`;}
function paper(x,y,w,h,angle=0){return `<g transform="translate(${x} ${y}) rotate(${angle} ${w/2} ${h/2})"><path d="M4 6h${w}l-2 ${h}H2Z" fill="#7e8770" stroke="none" opacity=".14"/><path d="m0 0 ${w-4} 2 5 ${h-5}-${w+1} 3Z" fill="#fbf8e9" stroke="#949782" stroke-width="1.6"/><path d="M6 6h${w-13}v${h-13}H6Z" stroke="#c7c5af" stroke-width=".7"/>`;}
const scenes={},compositionChecks={};

// A number-sum notebook, with an actual diagonal-clue grid and a desk still life.
{
 let b=`<path d="M30 334q196-14 348 4t244-3" stroke="#b5bda8"/><path d="m66 62 56-9m-47 17 33-6M498 348l74-4" stroke="#bec5b0"/>`;
 b+=paper(147,40,311,308,-5);
 const cells=6,step=39,ox=36,oy=37,black=new Set(['0,0','1,0','2,0','3,0','4,0','5,0','0,1','0,2','0,3','0,4','0,5','3,1','3,2','1,3','2,3']);
 const answer=(x,y)=>(x+2*y)%9+1,clues=[];
 const run=(x,y,dx,dy)=>{const values=[];for(x+=dx,y+=dy;x<cells&&y<cells&&!black.has(x+','+y);x+=dx,y+=dy)values.push(answer(x,y));if(values.length&&(values.length<2||new Set(values).size!==values.length))throw Error('Kakuro cover has an invalid run');return values.reduce((a,b)=>a+b,0);};
 for(let y=0;y<cells;y++)for(let x=0;x<cells;x++){const X=ox+x*step,Y=oy+y*step,k=x+','+y;b+=`<path d="M${X} ${Y}h${step}v${step}h-${step}Z" fill="${black.has(k)?'#a8b2a0':'#f7f3df'}" stroke="#717c68" stroke-width="1.1"/>`;if(black.has(k)){const down=run(x,y,0,1),across=run(x,y,1,0);if(down||across){clues.push({x,y,down:down||null,across:across||null});b+=`<path d="m${X+2} ${Y+2} ${step-4} ${step-4}" stroke="#66725e" stroke-width=".9"/>`;if(down)b+=text(X+11,Y+30,down,11);if(across)b+=text(X+28,Y+13,across,11);}}else if((x+y)%3!==0)b+=text(X+19,Y+29,answer(x,y),25,'#5d6f53');}
 compositionChecks.kakuro={description:'Each clue is computed from an explicit solution; every across/down run has at least two distinct digits. Unused directions have no numeral.',solution:Array.from({length:cells},(_,y)=>Array.from({length:cells},(_,x)=>black.has(x+','+y)?null:answer(x,y))),clues};
 b+=`<path d="m62 282 67-1m13 0 47 1m8-1 42 2" stroke="#a8ae99" stroke-width="1.1"/><path d="m247-9 44 4-2 22-46-4Z" fill="#d9c591" stroke="none" opacity=".7"/></g>`;
 b+=paper(47,232,115,100,8)+`<path d="M15 27h84M15 48h84M15 69h84" stroke="#c2c7b4" stroke-width=".8"/>${text(36,25,7,22)}${text(73,25,'+',19)}${text(51,49,9,22)}<path d="M32 58h53" stroke="#7c886d"/>${text(61,83,16,23)}</g>`;
 b+=`<ellipse cx="535" cy="112" rx="52" ry="18" fill="#98a48a" opacity=".18" stroke="none"/><ellipse cx="526" cy="96" rx="44" ry="33" fill="#e7e6d7"/><path d="M564 81q32-7 26 18-5 18-29 6" stroke="#88937d" stroke-width="7"/><ellipse cx="526" cy="88" rx="35" ry="23" fill="#b89a77"/><ellipse cx="526" cy="88" rx="28" ry="17" fill="#9c8265" stroke="#897d67"/><path d="M517 39q-11-10 1-18m20 20q-8-8 0-18" stroke="#aeb7a2" stroke-width="1.2"/>`;
 b+=pencil(470,321,-71,155,'#839d83');
 b+=`<g transform="translate(516 312) rotate(13)"><path d="m0 0 48-1 6 22-49 2Z" fill="#cead9d"/><path d="m0 0 8-9 46 1-6 7Z" fill="#e2c5b5"/><path d="m48-1 6-7 6 23-6 7Z" fill="#b89180"/><path d="m8 3 28-.5" stroke="#ebdbca"/></g>`;
 scenes['pencil-kakuro']=wrap('数和题纸、铅笔与一杯茶','#e0e5d6',b);
}

// Six grassy islands connected by miniature timber bridges on a sketched sea.
{
 let b=`<path d="M31 61q153-24 300-7t299 5v278q-194 20-302 2t-297 6Z" fill="#d2e0dc" stroke="#afbfb2"/><path d="M47 79q113-17 193-8m171 5q111 12 192-1M55 323q118-11 202 0m160-2 165 3" stroke="#b9cdc5" stroke-width="1.2"/>`;
 for(let y=95;y<330;y+=39)for(let x=56+(y%3)*12;x<610;x+=77)b+=`<path d="m${x} ${y} 11 2 10-2m-10 7 13 1" stroke="#a9bfb8" stroke-width=".85"/>`;
 const bridge=(x1,y1,x2,y2,double=false)=>{let v='';const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy),a=Math.atan2(dy,dx)*180/Math.PI;for(const offset of double?[-8,8]:[0]){v+=`<g transform="translate(${x1} ${y1}) rotate(${a}) translate(0 ${offset})"><path d="M0-5h${l}v10H0Z" fill="#baa784"/><path d="M0-7h${l}M0 7h${l}" stroke="#8b816a" stroke-width="1.3"/>`;for(let x=5;x<l;x+=8)v+=`<path d="M${x}-5v10" stroke="#827b63" stroke-width=".8"/>`;v+='</g>';}return v;};
 b+=bridge(164,112,295,112,true)+bridge(367,112,496,112)+bridge(130,140,130,250)+bridge(330,142,330,249)+bridge(530,141,530,249,true)+bridge(166,282,294,282,true)+bridge(368,282,496,282);
 const islands=[[130,112,3],[330,112,4],[530,112,3],[130,282,3],[330,282,4],[530,282,3]];
 islands.forEach(([x,y,n],i)=>{b+=`<ellipse cx="${x}" cy="${y+17}" rx="49" ry="24" fill="#7c9581" opacity=".18" stroke="none"/><path d="M${x-41} ${y+5}q-4-22 26-30 28-12 51 6 18 18 0 35-34 20-68 1Z" fill="#b7bba0"/><path d="M${x-39} ${y-3}q5-22 36-26 33-3 42 22-12 21-48 19-27 1-30-15Z" fill="#c8d2b1" stroke="#8e9c7e"/>`;b+=pine(x-20,y-6,.45,i%2?'#91a487':'#819b83');b+=`<path d="m${x+4} ${y-7} 26 1 3 23-31-2Z" fill="#f2e8cb" stroke="#aa9d7a" stroke-width="1"/>${text(x+17,y+12,n,21)}${grass(x-18,y+15,.7)}`;});
 b+=`<g transform="translate(337 52)"><path d="m-20 22 3-22 24-2 9 20Z" fill="#c5b49a"/><path d="m-25 1 22-20 23 19-8 5-15-14-16 14Z" fill="#aa7c62"/><path d="M-7 9h9v15h-9Z" fill="#7f927c"/><path d="m11-17 1-12h5v17" fill="#c8b29b"/></g>`;
 b+=`<g transform="translate(62 367)"><circle r="18" stroke="#9caa98" stroke-width=".9"/><path d="m0-15 5 16-5 14-5-14Z" fill="#b19e80" stroke-width="1"/><path d="m-15 0 15-4 15 4-15 4Z" fill="#dae0cd" stroke-width="1"/></g><path d="m440 360 29 2 16-6-25-3Z" fill="#b4a182"/><path d="m454 357 1-13 9 11Z" fill="#f1ead6"/>`;
 scenes['pencil-bridges']=wrap('木桥连接的六座小岛','#edf0df',b);
}

// A lantern maker's desk: a glowing window-grid, brass lamp and spare bulb.
{
 let b=`<path d="M0 0h660v314H0Z" fill="#dde3d5" stroke="none"/><path d="M0 313q220-9 660-2v89H0Z" fill="#cbb99b" stroke="#ab987c"/><path d="M0 317h660v83H0Z" fill="url(#wood)" stroke="none"/>`;
 b+=`<path d="m229 38 354 5-2 274-352 2Z" fill="#b5a58c"/><path d="m240 48 330 3-2 252-328 1Z" fill="#f2ead1" stroke-width="2"/>`;
 const black=new Set(['0,0','3,0','2,1','4,2','1,3','5,4']),placed=['1,1','4,3'];
 const white=[];for(let y=0;y<5;y++)for(let x=0;x<6;x++)if(!black.has(x+','+y))white.push(x+','+y);
 const views=new Map(white.map(key=>{const [x,y]=key.split(',').map(Number),v=new Set([key]);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])for(let xx=x+dx,yy=y+dy;xx>=0&&xx<6&&yy>=0&&yy<5&&!black.has(xx+','+yy);xx+=dx,yy+=dy)v.add(xx+','+yy);return [key,v];}));
 const solve=(lamps)=>{const covered=new Set(lamps.flatMap(k=>[...views.get(k)])),unlit=white.filter(k=>!covered.has(k));if(!unlit.length)return lamps;const options=unlit.map(target=>white.filter(k=>views.get(k).has(target)&&lamps.every(l=>!views.get(k).has(l)))).sort((a,b)=>a.length-b.length)[0];for(const k of options){const found=solve([...lamps,k]);if(found)return found;}return null;};
 const finalLamps=solve(placed);if(!finalLamps)throw Error('Akari cover must admit a complete legal arrangement');
 const litCells=new Set(placed.flatMap(k=>[...views.get(k)])),clues=[];
 for(let y=0;y<5;y++)for(let x=0;x<6;x++){const X=244+x*53,Y=53+y*49,k=x+','+y;b+=`<path d="M${X} ${Y}h52v48h-52Z" fill="${black.has(k)?'#97a08e':litCells.has(k)?'#eadbb0':'#f7f1dc'}" stroke="#adb39c" stroke-width=".85"/>`;if(black.has(k)&&x!==5){const count=finalLamps.filter(l=>{const [xx,yy]=l.split(',').map(Number);return Math.abs(xx-x)+Math.abs(yy-y)===1;}).length;clues.push({x,y,count});b+=text(X+26,Y+33,count,24);}}
 for(const key of placed){const [x,y]=key.split(',').map(Number),X=270+x*53,Y=77+y*49;b+=`<circle cx="${X}" cy="${Y}" r="21" fill="#f4e7ba" stroke="#d1bf86" opacity=".65"/><path d="M${X-9} ${Y-9}q8-10 17 0 7 8-2 15l-1 6h-11l-1-6q-9-7-2-15Z" fill="#fcf5d5"/><path d="M${X-5} ${Y+13}h10m-9 4h8m-7 3h6m-3-10-3-11 5 3 4-3-3 11" stroke="#8d8b6c" stroke-width="1.1"/>`;}
 compositionChecks.akari={description:'Only the two placed lamps illuminate the cover; rays stop at dark cells. All displayed counts come from a complete nonconflicting solution extending those lamps.',black:[...black],placed,completionWitness:finalLamps,clues};
 b+=`<path d="m112 167 80 20 42 125-178 1Z" fill="#f2e6b7" opacity=".55" stroke="none"/><ellipse cx="130" cy="327" rx="63" ry="16" fill="#8b9073" opacity=".22" stroke="none"/><path d="M83 318q48-22 94 0l-7 12-79-1Z" fill="#a7a07a"/><path d="M126 316v-90q2-39 32-64" stroke="#7b8168" stroke-width="8"/><path d="M129 313v-86q1-31 27-55" stroke="#c3be97" stroke-width="2"/><path d="m112 111 44-11 45 64-91 20-9-9Z" fill="#aabd9c" stroke-width="2"/><ellipse cx="154" cy="172" rx="47" ry="10" transform="rotate(-13 154 172)" fill="#dfd8a7"/><path d="m117 121 37-10 33 43m-66-28 29-8" stroke="#7c9274" stroke-width="1"/><circle cx="158" cy="160" r="7" fill="#eedfa7"/>`;
 b+=`<g transform="translate(87 287)"><path d="M-24-22h47l-6 45h-35Z" fill="#b58d72"/><path d="M-27-23h53v8h-53Z" fill="#c6a084"/><path d="M0-24v-56m0 34q-36-4-27-25 28 2 27 25m0-10q35-6 26-27-26 3-26 27m0-21q-23-9-13-25 17 5 13 25" fill="#a9bc99" stroke="#7d916b"/></g>`;
 b+=`<g transform="translate(462 352) rotate(22)"><path d="M-20-7q-10-17 9-23 22-6 25 10 1 12-9 18v13h-12V-1Z" fill="#eee6ca"/><path d="M-5 14H7m-13 4H6m-11 4h10m-4-11-3-17 6-2 3 2-3 17" stroke-width="1"/></g><path d="m526 351 49-3m-46 9 30-2" stroke="#a28b6a"/>`;
 scenes['akari-lanterns']=wrap('灯匠桌边的明暗窗格','#dde3d5',b);
}

// Futoshiki is a geometry desk rather than another Sudoku notebook.
{
 let b=`<path d="M0 278q220-28 660-2v124H0Z" fill="#d4ddcf" stroke="none"/><path d="m35 357 169-4m319-4 82-1" stroke="#b0bca7"/>`;
 b+=`<g transform="translate(65 111) rotate(-12)"><path d="M0 0 196 218H0Z" fill="#c0cbb5" stroke="#77876c" stroke-width="2"/><path d="m29 72 103 116H29Z" fill="#e5e9db"/><path d="M10 38v156h149" stroke="#8f9e80"/>`;for(let i=0;i<14;i++)b+=`<path d="M10 ${43+i*11}h${i%5===0?13:7}" stroke="#7c8b6e" stroke-width=".9"/>`;b+='</g>';
 b+=paper(202,39,298,310,6);
 const solution=[[1,2,3,4],[3,4,1,2],[2,1,4,3],[4,3,2,1]],values=[[1,0,3,4],[3,4,0,2],[0,1,4,3],[4,3,2,0]],x0=26,y0=26,s=48,g=17;
 if(solution.some(row=>new Set(row).size!==4)||[0,1,2,3].some(c=>new Set(solution.map(row=>row[c])).size!==4))throw Error('Invalid Futoshiki Latin square');
 for(let y=0;y<4;y++)for(let x=0;x<4;x++){const X=x0+x*(s+g),Y=y0+y*(s+g);b+=`<path d="m${X} ${Y} ${s} 1-.5 ${s}-${s}-.5Z" fill="${(x+y)%4===0?'#dce5cf':'#f7f3e3'}" stroke="#849176" stroke-width="1.3"/>`;if(values[y][x])b+=text(X+s/2,Y+35,values[y][x],31);if(x<3&&(x+y)%2===0)b+=`<path d="${solution[y][x]>solution[y][x+1]?`m${X+s+4} ${Y+18} 8 6-8 6`:`m${X+s+12} ${Y+18}-8 6 8 6`}" stroke="#8b765c" stroke-width="2"/>`;if(y<3&&(x+y)%2===1)b+=`<path d="${solution[y][x]>solution[y+1][x]?`m${X+18} ${Y+s+4} 6 8 6-8`:`m${X+18} ${Y+s+12} 6-8 6 8`}" stroke="#8b765c" stroke-width="2"/>`;}
 compositionChecks.futoshiki={description:'All displayed horizontal and vertical signs are oriented from the same valid Latin square.',solution,displayed:values};
 b+=`<path d="m214 290 48 2m-211-8 45-1" stroke="#b2b99f" stroke-width="1"/><path d="m15-12 57 3-2 21-58-2Z" fill="#d6c99e" opacity=".65" stroke="none"/></g>`;
 b+=pencil(500,331,-78,191,'#b5a777');
 b+=`<g transform="translate(128 311) rotate(-14)"><path d="m0 0 51-3 12 9-2 24-57 3-8-9Z" fill="#c9aba1"/><path d="m0 0 12 8 51-2M12 8l-1 25" stroke="#a99083"/><path d="m18 11 34-2v14l-35 2Z" fill="#e9e2d0" stroke="#bab5a0" stroke-width="1"/></g><path d="m75 72 25 2m-17 10 5-15M134 52l18 3m-8-10-2 18" stroke="#abb69e" stroke-width="1.3"/>`;
 scenes['pencil-futoshiki']=wrap('不等号方格、三角尺与铅笔','#e6eadb',b);
}

// A tiny isometric skyline grows out of a four-by-four garden.
{
 let b=`<circle cx="551" cy="69" r="26" fill="#e9d6a9" stroke="none"/><path d="M50 96q24-17 47-4 16-29 46-11m315-23q26-12 43 1" stroke="#bec9b4" stroke-width="1.1"/><path d="M53 300q272 82 550-1" stroke="#b8c3a9" stroke-width="1"/>`;
 b+=`<path d="m92 245 238-128 240 128-2 21-238 120L91 266Z" fill="#acb998"/><path d="m92 245 238-128 240 128-240 126Z" fill="#d0d7b9"/><path d="M330 371v15M95 261l234 119 234-117" stroke="#8e9d7d" stroke-width="1"/>`;
 const heights=[[2,4,1,3],[3,1,4,2],[4,2,3,1],[1,3,2,4]],colors=['#c7d3c7','#c9be9e','#d3b39c','#b9cbd0'];
 const tower=(x,y,h,color)=>{let s=`<path d="m${x-17} ${y+2} 34-1 14 9-34 17-27-12Z" fill="#687961" stroke="none" opacity=".16"/><path d="M${x-17} ${y-h}l17 9v${h}l-17-9Z" fill="${color}"/><path d="M${x} ${y-h+9}l18-9v${h}l-18 9Z" fill="#a8b6a2"/><path d="m${x-17} ${y-h} 17-9 18 9-18 9Z" fill="#e7dfc6"/><path d="m${x-12} ${y-h+1} 12-6 12 6" stroke="#a8aa8d" stroke-width=".8"/>`;for(let f=0;f<h/18;f++){let Y=y-10-f*18;s+=`<path d="m${x-13} ${Y-6} 4 2v6l-4-2Zm7 3 4 2v6l-4-2Z" fill="#788f83" stroke="#6c8276" stroke-width=".7"/><path d="m${x+5} ${Y-1} 5-3v6l-5 3Z" fill="#d8c78d" stroke="#7d8b70" stroke-width=".7"/>`;}return s;};
 for(let d=0;d<=6;d++)for(let r=0;r<4;r++){const c=d-r;if(c<0||c>3)continue;const x=330+(c-r)*48,y=142+(c+r)*26;b+=`<path d="m${x} ${y-24} 45 24-45 24-45-24Z" fill="${(c+r)%2?'#e6dfc4':'#c2cda9'}" stroke="#a7b397" stroke-width=".8"/>`;b+=tower(x,y,heights[r][c]*18,colors[(r+c)%4]);if((r+c)%3===0)b+=`<g transform="translate(${x+28} ${y+5})"><path d="M0 0v-22" stroke="#7d8265"/><path d="M0-13q-17-2-10-15 14-10 22 3 5 14-12 12Z" fill="#9cb68d" stroke-width="1"/><path d="m-8-20 7 3 7-6" stroke-width=".8"/></g>`;}
 b+=pine(104,268,.9,'#91a98b')+pine(563,288,.7,'#96ac8d');
 b+=`<g transform="translate(210 330) rotate(28)"><path d="M-16-15h34v27h-34Z" fill="#ece2c2" stroke="#a6a482"/>${text(1,6,3,25)}</g><g transform="translate(489 292) rotate(-28)"><path d="M-15-15h34v27h-34Z" fill="#ece2c2" stroke="#a6a482"/>${text(2,6,2,25)}</g>`;
 scenes['skyscraper-garden']=wrap('方格花园中的微缩楼群','#e2e8d7',b);
}

// A sheltered campsite with tents, guy ropes, a lantern and a little path.
{
 let b=`<path d="M0 0h660v225H0Z" fill="#e7e9d8" stroke="none"/><circle cx="468" cy="74" r="31" fill="#eddbac" stroke="none"/><path d="m0 186 100-98 92 66 109-111 99 108 71-58 119 89 70-39v105H0Z" fill="#c7d1b9" stroke="#b5c2a7" stroke-width="1"/><path d="m0 229 93-75 86 56 114-73 98 77 101-82 168 91v71H0Z" fill="#a9bda1" stroke="#a1b098" stroke-width="1"/><path d="M0 273q85-32 165-13t167-3q119-39 328 5v138H0Z" fill="#cbd3b1" stroke="#a2b391"/><path d="M285 400q-40-49 18-68 56-19 29-45-10-11-3-18 24 21 12 38-12 16-30 27-16 16 34 66Z" fill="#e6d8b5" stroke="#c4bd99" stroke-width="1"/>`;
 for(const [x,y,s,col] of [[58,264,1.4,'#8ca585'],[111,238,1.3,'#9aaf8d'],[160,243,.95,'#91aa88'],[401,242,1.2,'#95ad89'],[549,245,1.4,'#8ba481'],[604,284,1.6,'#799777'],[502,218,.9,'#a0b58e']])b+=pine(x,y,s,col);
 b+=`<ellipse cx="210" cy="311" rx="145" ry="25" fill="#748663" opacity=".16" stroke="none"/><path d="m100 302 91-124 105 121-49 32Z" fill="#cbb17a"/><path d="m191 178 60-19 87 126-42 14Z" fill="#b59e70"/><path d="m100 302 92-124 55 153Z" fill="#e5c98e"/><path d="m161 284 32-86 34 113Z" fill="#7b8265"/><path d="m161 284 20-23 12-63-2 85 36 28Z" fill="#a28e63"/><path d="m194 195 15 101-18-13M107 297l68-96m28-17 40 128M253 165l73 115" stroke="#9e895f" stroke-width="1"/><path d="m194 174 3-21m-3 22L65 317m186-161 112 145m-116 31 32 22" stroke="#7e7f60" stroke-width="1.4"/><path d="m64 311-4 18m303-35 4 17m-88 38 3 16m-179-66-5 16" stroke="#796e54" stroke-width="3"/>`;
 b+=`<ellipse cx="451" cy="279" rx="82" ry="17" fill="#6e8566" opacity=".14" stroke="none"/><path d="m388 270 53-80 69 79-33 20Z" fill="#a6b8a0"/><path d="m441 190 32-11 57 79-20 11Z" fill="#8da38c"/><path d="m388 270 53-80 36 99Z" fill="#bbcab0"/><path d="m426 265 16-57 20 69Z" fill="#607d69"/><path d="m442 189 3-13m-3 13-74 89m105-99 72 94" stroke="#6e7e65" stroke-width="1.1"/><path d="m367 274-3 14m180-19 3 13" stroke="#796e54" stroke-width="2"/>`;
 b+=`<g transform="translate(491 334)"><ellipse cx="0" cy="12" rx="35" ry="10" fill="#728567" stroke="none" opacity=".15"/><path d="m-23-8 2 28q22 9 43-2l-2-27Z" fill="#ac9471"/><ellipse cy="-9" rx="23" ry="9" fill="#cbb995"/><ellipse cy="-9" rx="15" ry="5" stroke="#9e8967" stroke-width="1"/><path d="m-15 1 2 12M7 1l-2 15m12-16 1 9" stroke="#8c795c" stroke-width="1"/><path d="M-10-19v-29h20v29l7 9h-34Z" fill="#bdab7f"/><path d="M-8-43H8v23H-8Z" fill="#f1df9f"/><path d="M-12-49h24l-4-7H-8Zm0 0q-8-26 12-26t12 26" fill="none" stroke="#7e8064" stroke-width="1.7"/><path d="m-4-22 4-11 4 11" stroke="#b49f62"/></g>`;
 b+=`<g transform="translate(89 351) rotate(-9)"><path d="m0-15 44-1 17 12-1 25-42 2L0 10Z" fill="#b5c2a2"/><ellipse cx="18" cy="7" rx="17" ry="17" fill="#c8d2b5"/><path d="M18-3q-11 0-9 10 3 9 13 4 6-4 0-9" stroke="#8a9e7e" stroke-width="1.2"/><path d="m37-14 1 33m8-30 1 30" stroke="#839573" stroke-width="3"/></g>`;
 for(const [x,y,s] of [[54,344,1.1],[168,351,1],[376,349,1.1],[417,308,.8],[570,342,1.3],[601,319,.8],[217,376,.7],[344,264,.7]])b+=grass(x,y,s);
 b+=`<path d="m387 373 19-2m-301-92 18-3M523 369l22-4m-226-3 14-3" stroke="#9fac88" stroke-width="1"/>`;
 scenes['tent-camp']=wrap('林间帐篷与一盏营灯','#e7e9d8',b);
}

// A handmade parking puzzle as a miniature garage, with its exit lane visible.
{
 let b=`<path d="M32 45q279-27 591 9l-4 302q-300 19-582-3Z" fill="#d6ddc9" stroke="#bdc6ae" stroke-width="1"/><path d="M448 153h176v41H448Z" fill="#c3c9b6" stroke="#a7b09a"/><path d="M458 173h23m17 0h23m17 0h23m17 0h24" stroke="#f2efdc" stroke-width="2.4"/>`;
 b+=`<path d="m177 51 284 1-1 289-285-1Z" fill="#b4a183"/><path d="m183 57 271 1v278H181Z" fill="#d9c6a0"/><path d="M190 65h258v258H190Z" fill="#e6e1cc" stroke="#9caa91"/><path d="M453 153h9v43h-9" fill="#c3c9b6" stroke="none"/>`;
 for(let i=1;i<6;i++)b+=`<path d="M${190+i*43} 66v256M191 ${65+i*43}h256" stroke="#b5bea7" stroke-width=".9"/>`;
 b+=`<path d="m181 59 1 275m272-272 1 81m-1 60-1 126M184 332l265 1" stroke="#948c72" stroke-width=".8"/>`;
 const car=(x,y,len,color,vertical=false)=>`<g transform="translate(${x} ${y})${vertical?' rotate(90)':''}"><path d="M7-21h${len-14}v42H7Z" fill="#83907b" stroke="none" opacity=".16" transform="translate(2 4)"/><path d="M13-20h13v6H13Zm${len-39} 0h13v6h-13ZM13 14h13v6H13Zm${len-39} 0h13v6h-13Z" fill="#58665b" stroke="#505d52" stroke-width=".8"/><path d="M10-17q-7 0-8 9v16q1 9 8 9h${len-21}q8-1 9-10V-7q-1-10-9-10Z" fill="${color}"/><path d="M24-14h${len-50}l7 28H19Z" fill="#b9c9c0" stroke="#6f8172" stroke-width="1"/><path d="M30-14h${len-63}l3 28H27Z" fill="${color}" stroke-width="1"/><path d="M10-11v22m${len-21}-20v18M31-10h${len-65}" stroke="#647562" stroke-width=".8" opacity=".7"/><path d="M5-9v4m0 10v4m${len-10}-18v4m0 10v4" stroke="#eee4c0" stroke-width="2.2"/></g>`;
 b+=car(193,86,123,'#d4b77f');
 b+=car(236,172,80,'#bd826e');
 b+=car(340,111,123,'#8ea8af',true);
 b+=car(211,197,123,'#b3b9a1',true);
 b+=car(279,258,80,'#91a88d');
 b+=car(426,197,123,'#d2c9aa',true);
 b+=car(279,301,80,'#b1bfbd');
 b+=`<path d="m478 170 9 3-9 4m13-7 9 3-9 4" stroke="#a29476" stroke-width="1.5"/><g transform="translate(530 111)"><path d="M0 10v42m-7 1h14" stroke="#84947c" stroke-width="3"/><path d="M-22-30h44v40h-44Z" fill="#a2b6ac" stroke="#748f82"/>${text(0,1,'P',31,'#f4f0da')}<path d="M-18-26h36" stroke="#c6d4c5" stroke-width="1"/></g>`;
 b+=`<path d="m72 119 77 5 1 155-78-5Z" fill="#c5ceaf" stroke="#a5b496"/><path d="m79 128 60 4m-58 119 59 4" stroke="#b0bea0" stroke-width="1"/>`;
 for(const [x,y] of [[111,119],[110,202]]){b+=`<path d="M${x} ${y+23}v-30" stroke="#7f8264" stroke-width="3"/><path d="M${x-28} ${y-15}q-9-18 10-27 11-17 29-5 24-2 22 23 8 18-12 25-11 12-23 1-21 2-26-17Z" fill="#a5b994" stroke="#789370"/><path d="m${x-13} ${y-22} 13 10 11-19m-11 19-3 15" stroke="#899d79" stroke-width="1.1"/>`;}
 b+=`<g transform="translate(541 288) rotate(7)"><path d="m-42-13 72-5 13 27-74 4Z" fill="#c0a782"/><path d="m-38-6 70-4m-67 12 70-5" stroke="#8d8567" stroke-width="1.1"/><path d="M-24 12v25m47-28v24" stroke="#808a70" stroke-width="3"/></g>`;
 for(const [x,y] of [[61,308],[126,310],[509,343],[594,242]])b+=grass(x,y,.9);
 scenes['pocket-traffic']=wrap('木格停车场与等待出门的小汽车','#e8e9d9',b);
}

// A stone rolling-block course sits in a quiet landscape, drawn in isometric view.
{
 let b=`<path d="m20 194 90-55 68 35 73-71 87 49 90-52 104 79 92-44" stroke="#b7c4b2" stroke-width="1.1"/><path d="m12 242 103-40 85 24 105-29 109 20 121-43 113 49" stroke="#cad1bd" stroke-width="1"/><path d="M83 334q247 55 507-1" stroke="#bdc9b2" stroke-width="1"/><ellipse cx="333" cy="323" rx="238" ry="43" fill="#99aa90" opacity=".13" stroke="none"/>`;
 const layout=[[1,2,3],[1,3],[0,1,2,3,4],[0,4],[0,1,2,3,4]],points=[];
 for(let r=0;r<layout.length;r++)for(const c of layout[r])points.push({r,c,x:330+(c-r)*45,y:96+(c+r)*25});
 points.sort((a,b)=>a.c+a.r-b.c-b.r);
 for(const p of points){const {x,y,r,c}=p;const hole=r===4&&c===1,wood=r===2&&c===2;b+=`<path d="m${x-43} ${y} 43 24 43-24v12l-43 24-43-24Z" fill="#9aa992" stroke="#71836c"/><path d="M${x} ${y-24}l43 24-43 24-43-24Z" fill="${wood?'#c4ae85':'#d7dcc3'}" stroke="#7e8e75"/><path d="m${x-36} ${y} 36 19 36-19m-36 24v10" stroke="#aab79d" stroke-width="1"/>`;if(wood){b+=`<path d="m${x-25} ${y-10} 43 24m-57-16 43 24m-15-40 43 24m-20-12 4 7-8 6" stroke="#8f8569" stroke-width="1.2"/>`;}else if(hole){b+=`<path d="m${x} ${y-15} 28 15-28 15-28-15Z" fill="#71836d" stroke="#687b64"/><path d="m${x-28} ${y} 28 15 28-15-6 11-22 14-21-12Z" fill="#576f5d" stroke="none"/><path d="m${x-25} ${y} 25 13 24-13" stroke="#9cae90" stroke-width="1"/>`;}else{b+=`<path d="m${x-21} ${y-7} 8 4 7-2m14 11-10 5m5-19 5 2" stroke="#abb699" stroke-width=".85"/>`;}}
 // The tall block uses the same ground basis as the course; its two-unit height is clear.
 const bx=375,by=221,h=89;
 b+=`<path d="m${bx-27} ${by-4} 48-5 34 20-47 28-38-23Z" fill="#526b55" opacity=".18" stroke="none"/><path d="m${bx-25} ${by-h} 25 14v${h}l-25-14Z" fill="#b6a480"/><path d="m${bx} ${by-h+14} 25-14v${h}l-25 14Z" fill="#998f72"/><path d="m${bx-25} ${by-h} 25-14 25 14-25 14Z" fill="#dfcc9f"/><path d="m${bx-20} ${by-h+1} 20-10 20 10m-40 6v${h-15}l14 8m13-${h-7}v${h-13}" stroke="#7c8063" stroke-width="1"/><path d="m${bx-24} ${by-h+43} 24 14 25-14m-40-25 3 14-5 5 3 14m25 2-2 16 5 6-3 15" stroke="#928467" stroke-width="1"/>`;
 b+=`<path d="M283 190q-43-48-95-2m0 0 8-22m-8 22 24-3" stroke="#95a28a" stroke-width="1.5" stroke-dasharray="5 5"/><g transform="translate(511 205)"><path d="M0 0v-65" stroke="#8d8d6e" stroke-width="2.4"/><path d="m0-64 30 5-10 12-20-5Z" fill="#bb8d74"/><path d="m4-58 13 3" stroke="#d8baa0" stroke-width="1"/></g>`;
 for(const [x,y,s] of [[87,306,.7],[560,315,1.1],[132,354,.7],[462,360,.8]])b+=grass(x,y,s);
 b+=`<path d="m59 273 21-5 13 11-30 4Z" fill="#c5ccb3" stroke="#a2b196"/><path d="m566 340 19-6 18 9-27 8Z" fill="#c5ccb3" stroke="#a2b196"/>`;
 scenes['rolling-block']=wrap('山间石台上的双层滚块','#e7eadd',b);
}

// An old copper-pipe workshop: bolted joints, a wheel valve, tools and a plan.
{
 let b=`<path d="M0 303q322-14 660-2v99H0Z" fill="#c5b18e" stroke="#9d9275"/><path d="M0 308h660v92H0Z" fill="url(#wood)" stroke="none"/><path d="m188 43 367 4-3 261-367-2Z" fill="#b7b39a"/><path d="m197 52 348 3-2 241-347-1Z" fill="#e4e0c9" stroke="#a9ac94" stroke-width="1.1"/><path d="M200 112h340M200 176h340M200 240h340" stroke="#c8c9b2" stroke-width=".8"/>`;
 for(const [x,y] of [[204,62],[536,65],[204,286],[534,286]])b+=`<circle cx="${x}" cy="${y}" r="3" fill="#9b9f85" stroke-width=".8"/><path d="m${x-2} ${y}h4" stroke-width=".8"/>`;
 const pipe=(d)=>`<path d="${d}" stroke="#797a60" stroke-width="21"/><path d="${d}" stroke="#b58e6b" stroke-width="17"/><path d="${d}" stroke="#d5b68c" stroke-width="2" transform="translate(-3 -3)"/>`;
 b+=pipe('M118 253h119V105h124v143h119V121h42');
 b+=pipe('M361 175h-61v98h-52');
 const joint=(x,y,vert=false)=>`<g transform="translate(${x} ${y})${vert?' rotate(90)':''}"><path d="M-6-13H6v26H-6Z" fill="#c0a17b" stroke="#7f8166" stroke-width="1.2"/><path d="M-3-10v20m6-20v20" stroke="#9b8e6e" stroke-width=".8"/><circle cy="-9" r="1.2" fill="#747d63"/><circle cy="9" r="1.2" fill="#747d63"/></g>`;
 for(const [x,y,v] of [[180,253,0],[237,160,1],[282,105,0],[361,133,1],[361,217,1],[416,248,0],[480,176,1],[502,121,0],[300,227,1],[324,175,0]])b+=joint(x,y,v);
 b+=`<g transform="translate(361 175)"><circle r="30" fill="#c2a27c" stroke="#777e62" stroke-width="4"/><circle r="24" fill="#dfd5b7" stroke="#997f62" stroke-width="2"/><path d="M0-24v48M-24 0h48m-41-17 34 34m-34 0 34-34" stroke="#9a7a5d" stroke-width="4"/><circle r="9" fill="#ae8966" stroke="#6e785b"/><circle r="3" fill="#70795d"/></g>`;
 b+=`<g transform="translate(102 230)"><path d="M-44-57h88v92q-44 19-88 0Z" fill="#a7bfba" stroke="#708f83"/><ellipse cy="-57" rx="44" ry="13" fill="#c6d5ca" stroke="#7c9b8a"/><ellipse cy="-57" rx="36" ry="8" fill="#8aa9a1" stroke-width="1"/><path d="M-38-12q38 10 76-1M-35 0q34 7 70 0" stroke="#c5d8cb" stroke-width="1.3"/><path d="M-30-34v55m8-46v32" stroke="#729b91" stroke-width="1"/><path d="M-42 32v14m84-14v14" stroke="#8d9c82" stroke-width="4"/></g>`;
 b+=`<g transform="translate(576 211)"><path d="M-21 30h43l-8 56h-27Z" fill="#b79678"/><path d="M-25 28h51v10h-51Z" fill="#c9ad89"/><path d="M0 28V-58m0 55q-38 2-29-24 25-3 29 24m0-18q33 2 30-24-28-7-30 24m0-23q-24-9-14-31 21 4 14 31" fill="#a5b88f" stroke="#7c936d" stroke-width="1.3"/></g>`;
 b+=paper(174,310,132,65,-8)+`<path d="M12 18h28v27h29V19h37v27h14M17 52h33m15 1h33" stroke="#7b9b97" stroke-width="1.2"/><circle cx="40" cy="32" r="6" stroke="#7b9b97" stroke-width="1.1"/><path d="m36 29 8 6m-8 0 8-6" stroke="#7b9b97" stroke-width=".8"/></g>`;
 b+=`<g transform="translate(513 335) rotate(-36)"><path d="M-65-7h86q7-19 24-17l-5 15 12 6 9-13q13 19-2 31-18 11-36-6h-88q-9 0-9-8t9-8Z" fill="#b3bcac" stroke="#6c7f6e"/><path d="M-60-1h76" stroke="#d5dac9" stroke-width="2"/><circle cx="-60" r="3" fill="#8a9d8b" stroke-width=".8"/></g>`;
 b+=pipe('M343 353v-21h39');b+=joint(344,349,true)+joint(380,332);
 b+=`<path d="m35 347 45-2m-42 8 31-1m514 21 43-2" stroke="#a08a67" stroke-width="1"/>`;
 scenes['pipe-workshop']=wrap('旧铜管工坊、阀门与水路草图','#e4e7d7',b);
}

// Domino pieces laid beside a paired-number puzzle and their wooden storage box.
{
 let b=`<path d="m37 48 222 18-15 285-215-21Z" fill="#b8c7b3" stroke="#a1b19a" stroke-width="1"/><path d="m45 59 204 16-16 264-195-18Z" stroke="#91a78e" stroke-width=".8" stroke-dasharray="3 4"/>`;
 b+=paper(272,43,281,286,6);
 const nums=[[2,1,4,4,2,6],[2,3,1,0,5,6],[5,3,6,1,0,0],[4,5,6,3,2,1],[0,4,5,2,3,1],[6,5,4,3,2,0]],sz=36,ox=31,oy=31;
 for(let r=0;r<6;r++)for(let c=0;c<6;c++)b+=`<path d="M${ox+c*sz} ${oy+r*sz}h${sz}v${sz}h-${sz}Z" fill="${(r===1&&c<2)||(c===4&&r>2)?'#dce3cc':'#f6f1df'}" stroke="#b1b89f" stroke-width=".8"/>${text(ox+c*sz+18,oy+r*sz+26,nums[r][c],24,'#60735b')}`;
 for(const [c,r,w,h] of [[0,0,2,1],[2,0,1,2],[3,0,1,2],[4,0,2,1],[0,1,2,1],[4,1,1,2],[0,2,1,2],[1,2,2,1],[3,2,1,2],[4,3,1,2],[1,4,2,1],[3,5,2,1]])b+=`<rect x="${ox+c*sz+2}" y="${oy+r*sz+2}" width="${w*sz-4}" height="${h*sz-4}" rx="6" stroke="#7e9074" stroke-width="1.7"/>`;
 b+=`<path d="m37 260 58-1m18 0 74 1" stroke="#a9b49a" stroke-width="1.1"/><path d="m202-6 45 4-2 18-44-3Z" fill="#c9b583" stroke="none" opacity=".65"/></g>`;
 const pips=(cx,cy,n,scale=1)=>{const points=n===0?[]:n===1?[[0,0]]:n===2?[[-7,-7],[7,7]]:n===3?[[-7,-7],[0,0],[7,7]]:n===4?[[-7,-7],[7,-7],[-7,7],[7,7]]:n===5?[[-7,-7],[7,-7],[0,0],[-7,7],[7,7]]:[[-7,-8],[7,-8],[-7,0],[7,0],[-7,8],[7,8]];return points.map(([x,y])=>`<circle cx="${cx+x*scale}" cy="${cy+y*scale}" r="${2.2*scale}" fill="#647260" stroke="none"/>`).join('');};
 const domino=(x,y,a,n1,n2,scale=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${scale})"><path d="M-19-40h38v80h-38Z" fill="#7e8b73" stroke="none" opacity=".16" transform="translate(4 5)"/><path d="M-17-40h34q5 0 5 5v70q0 5-5 5h-34q-5 0-5-5v-70q0-5 5-5Z" fill="#eee8cd" stroke="#69765f" stroke-width="1.6"/><path d="M-18-36h36v71h-36" stroke="#d0cfb4" stroke-width=".8"/><path d="M-19 0h38" stroke="#8f9c80" stroke-width="1.2"/><circle r="1.5" fill="#b2b899" stroke="none"/>${pips(0,-20,n1)}${pips(0,20,n2)}</g>`;
 b+=`<g transform="translate(72 87) rotate(-6)"><path d="M-5-5h154v225H-5Z" fill="#a79471"/><path d="M2 2h140v209H2Z" fill="#c9b58f"/><path d="M8 9h128v192H8Z" fill="#9da88d" stroke="#857e62"/><path d="M8 108h128M71 9v192" stroke="#b8a27b" stroke-width="7"/><path d="M8 109h128M72 9v192" stroke="#e1cfab" stroke-width="1.4"/>${domino(40,57,-3,3,5,.82)}${domino(104,57,4,1,6,.82)}${domino(40,158,4,0,4,.82)}${domino(104,157,-2,2,2,.82)}<path d="M0 213h142M147 0v216" stroke="#756f58" stroke-width="1.1"/></g>`;
 b+=domino(242,328,67,6,3,1.02)+domino(354,353,91,4,1,.95);
 b+=pencil(449,354,-32,129,'#a0b599');
 b+=`<path d="m52 355 46 3m14 1 37 2M581 219l22 6m-20 1 10 3" stroke="#b3bea8" stroke-width="1.1"/>`;
 scenes['domino-tiling']=wrap('骨牌木盒与数字配对题纸','#e2e7d8',b);
}

const manifestPath=path.join(__dirname,'generated.json');let prior={};if(fs.existsSync(manifestPath))prior=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
const result={};
for(const [slug,svg] of Object.entries(scenes)){
 const file=path.join(root,'games',slug,'cover.svg');
 if(fs.existsSync(file)){const existing=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');if(prior[slug]?.sha256!==existing)throw Error('Preserve externally changed cover: '+slug);}
 fs.writeFileSync(file,svg);result[slug]={path:`games/${slug}/cover.svg`,bytes:Buffer.byteLength(svg),sha256:crypto.createHash('sha256').update(svg).digest('hex')};
}
fs.writeFileSync(manifestPath,JSON.stringify(result,null,2));
fs.writeFileSync(path.join(__dirname,'composition-checks.json'),JSON.stringify(compositionChecks,null,2));
console.log(JSON.stringify({written:Object.keys(result).length,files:Object.keys(result)}));
