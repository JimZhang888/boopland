/* Optional authoring source. Run with Node to regenerate the two checked-in SVGs.
   The game uses the SVG files directly; no build step or dependency is required. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const ink='#596e52',green='#ccd9bf',rose='#dab9a7',blue='#c6d9d9',gold='#e2d2a4',paper='#fffef7';
const p=(d,fill='none',stroke=ink,w=1.65,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`;
const group=(content,transform='')=>`<g transform="${transform}">${content}</g>`;
const oval=(x,y,rx,ry,fill,stroke='none',w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const use=(id,x,y,s=1,angle=0)=>`<use href="#${id}" transform="translate(${x} ${y}) rotate(${angle}) scale(${s})"/>`;
const line=(d,color=ink,w=1.2)=>p(d,'none',color,w);
const ground=p('M-40 24Q-24 17-4 23T39 24L34 31Q10 36-18 32L-37 29Z','#e1e7d5','none');
const hatch=line('M-24 30l5-3m2 4 6-4m2 4 4-2m22 1 6-3','#aab79a',.7);
const sprig=(x,y,s=1)=>group(line('M0 6-1-4M-1 2Q-8 2-7-3Q-1-3-1 2M-1 0Q5-6 6-3Q5 1-1 1','#8a9d77',1),`translate(${x} ${y}) scale(${s})`);
const flower=(x,y,s=1)=>group(line('M0 9V-1M0 5 5 2','#82926f',1)+oval(-2,-3,3,2,paper)+oval(2,-3,3,2,paper)+oval(0,-5,2,3,paper)+oval(0,-1,2,3,paper)+oval(0,-3,1.5,1.5,'#c2ad71'),`translate(${x} ${y}) scale(${s})`);
function tree(x=0,y=0,s=1,fill=green){
  return group(p('M-3 20-2-9 2-9 4 20','#ddcfb1')+
    p('M-16 1C-26-4-25-19-16-22C-19-35-4-40 3-32C16-37 24-25 19-16C30-6 19 6 9 3C2 10-8 9-16 1Z',fill)+
    line('M0 18-1-9M-1 2-10-7M0-4 9-12','#6f8064',1)+
    line('M-20-12q-3-9 4-12M9-30q8 0 9 7','#839476',.65)+
    line('M-14-15l4-3m-7 8 4-3m20 6 5-3m-8-1 5-3','#94a787',.7),`translate(${x} ${y}) scale(${s})`);
}
function house(x=0,y=0,s=1,roof=rose){
  return group(p('M-21 22-22-8 0-27 22-8 21 23Z',paper)+
    p('M-26-7-1-31 26-8 20-3-1-23-21-3Z',roof)+
    p('M11-19 11-30 17-29 17-14',roof)+
    p('M-4 23-4 6Q0 2 5 6L5 23','#e4dcc6')+
    p('M-16 1-9 1-9 9-16 9Z',blue)+p('M11 2 17 1 17 9 11 9Z',blue)+
    line('M-24-5-2-27M-18 20-9 20m21 0 6 1','#94a186',.7)+
    line('M-12-17l7-5m-3 8 6-5m8 3 7 6','#b19483',.8),`translate(${x} ${y}) scale(${s})`);
}
function flag(x,y,s=1){return group(line('M0 8 1-17')+p('M1-17Q10-20 20-13L2-8',gold)+line('M4-14 12-14','#b1a174',.8),`translate(${x} ${y}) scale(${s})`);}
const defs={};
defs.plain=p('M-32 16Q-12 12 2 17T34 16L28 23Q-4 28-29 24Z','#e2e8d5','none')+sprig(-16,10)+sprig(6,15,.8)+flower(20,8)+line('M-28 26h9m22 0 9 1','#a4b293',.8);
defs.forest=ground+tree(-21,8,.65,'#d6dfc9')+tree(20,12,.67,'#bfd2b8')+tree(0,4,.92)+hatch;
defs.hill=ground+p('M-40 23Q-30 1-16-25Q-11-31-7-24L12 9Q20-14 26-5L42 25Q4 31-40 23Z','#ddd9c8')+p('M-15-25Q-12-29-8-24L13 14 3 10-2 15-9 5-17 9-24 5Z',paper)+line('M-10-20 0 21M17 5 27 22','#b2af9d',.9)+line('M-28 15l7-7m-4 12 6-8m-2 11 5-6m39 1 3-4','#aaa896',.7);
defs.ruin=ground+p('M-29 25-28 19 28 20 31 26Z','#e2dbc4')+p('M-23 19-22-16-12-16-12 20M9 19 9-22 19-21 20 20','#eee9d7')+p('M-27-16-25-22-9-21-8-15ZM5-22 6-28 23-27 24-21Z','#d7d7c0')+line('M-19-12-19 14M13-17 13 14M-19-5-16-2-19 1','#a6aa92',.8)+sprig(-29,23,.8)+sprig(26,19,.9)+line('M30-21v-10m-4 5h8','#b4a065',1.2);
defs.farm=ground+p('M-36-3 22-10 37 23-27 31Z','#e4d6ab')+line('M-29 3 23-4M-25 12 26 4M-21 23 30 15','#b5a677',1)+[-20,-2,17].map((x,i)=>group(line('M0 7 0-12M0-8-5-12M0-4 5-9M0 0-6-5M0 4 5-1','#9b955f',1.2)+oval(0,-13,1.5,3,'#c1ad6f'),`translate(${x} ${i%2?-2:5})`)).join('')+line('M-35 19-35 29M-35 23-25 24M-25 22v9','#999277',1);
defs.mine=defs.hill+p('M-12 24-12 9Q-1-8 11 9L11 25Z','#879382')+p('M-15 25-15 7Q0-12 15 7L15 25 10 25 10 10Q0-4-10 10L-10 25Z','#c3b28e')+line('M21-7 32 12M19-7q11-8 18-2','#7d8068',2)+p('M-30 23-24 16-18 25Z','#b9c3b0');
defs.academy=ground+house(0,0,1,'#c7d7d5')+p('M-13-3Q-6-7 0-2Q7-7 14-4L14 12Q6 9 0 14Q-6 10-13 12Z',paper)+line('M0-1V13M-10 0-4 2m-6 2 6 2m8-5 6-2m-6 6 6-2','#91a29c',.8)+flag(22,-21,.6)+hatch;
defs.market=ground+p('M-25-3-24 24 24 24 25-3',paper)+p('M-32-4-22-23 24-21 33-3Q27 3 20-2Q13 4 6-1Q0 4-6-1Q-14 4-20-1Q-27 4-32-4Z',rose)+line('M-15-21-19-2M-2-22-5-1M11-22 8-1M22-20 20-2','#fff8e8',4)+line('M-32-4-22-23 24-21 33-3')+p('M-20 11 19 11 19 24-20 24Z','#e7dbbc')+oval(-12,8,4,3,'#c7d1ab',ink)+oval(-3,8,4,3,gold,ink)+oval(9,8,5,3,'#d8b0a0',ink)+hatch;
defs.hamlet=ground+tree(26,12,.58)+house(-8,0,.92)+flag(-10,-29,.6)+sprig(-31,25,.8)+hatch;
defs.town=ground+house(17,-5,.79,'#c6d4ba')+house(-16,9,.81)+flag(16,-30,.65)+sprig(32,25,.8)+hatch;
defs.capital=ground+house(-22,7,.64)+house(20,7,.64,'#c4d4bd')+p('M-9 20-10-27-4-27-4-32 4-32 4-27 10-27 10 20Z',paper)+p('M-4-16 3-16 3-7-4-7Z',blue)+flag(0,-33,.5)+p('M-35 28-35 13-28 13-28 18-20 18-20 13-12 13-12 18-4 18-4 13 4 13 4 18 12 18 12 13 20 13 20 18 28 18 28 13 35 13 35 28Z','#dddcc8')+p('M-5 28V23Q0 16 5 23V28',paper)+line('M-30 23h9m30 0h11','#a0a68c',.8)+hatch;
defs.beacon=ground+p('M-25 25-23-7 24-7 25 25Z',paper)+p('M-29-7Q-26-29 0-31Q26-29 29-7Z',blue)+line('M0-30Q-10-20-9-7M0-30Q9-21 10-7','#8da4a0',1)+p('M-7 24-7 9Q0-1 7 9V24','#d9d5be')+line('M-32-5h64M0-31v-8M-4-36h8','#7b8b77',1.4)+line('M-19 4v7M19 4v7','#98a59b',2)+hatch;
defs.boat=p('M-33 2 31 2 15 21-18 19Z',paper)+p('M-1-30-1 1-29 1Z','#e1dfce')+p('M3-22 26 0 3 0Z',paper)+line('M-31 4 14 18 29 4','#9ba693',.8);
defs.cloud=p('M-30 6Q-35-9-20-10Q-18-27-3-21Q12-31 20-12Q36-13 35 6Z',paper,'#c4cbb9',1)+line('M-23 12q22 2 43-1','#d5d9ca',.8);
const definitions='<defs>'+Object.entries(defs).map(([id,shape])=>`<g id="${id}" stroke-linecap="round" stroke-linejoin="round">${shape}</g>`).join('')+'</defs>';
const head=(width,height,viewBox)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox}" fill="none" stroke-linecap="round" stroke-linejoin="round">`;
const frames=['plain','forest','hill','ruin','farm','mine','academy','market','hamlet','town','capital','beacon'];
const atlas=head(1536,1024,'0 0 1536 1024')+definitions+frames.map((id,i)=>use(id,(i%4+.5)*384,(Math.floor(i/4)+.52)*1024/3,3.1)).join('')+'</svg>\n';
fs.writeFileSync(path.join(__dirname,'paper-miniatures.svg'),atlas);
// A little paper island: deliberately flat silhouettes, sparse detail, no lighting.
let scene=p('M0 0H960V480H0Z','#f5f3eb','none');
scene+=p('M72 287Q31 225 130 183Q192 117 337 145Q483 87 602 127Q746 99 823 188Q943 217 894 299Q911 365 752 381Q613 421 466 387Q306 419 202 364Q90 360 72 287Z','#e5ece6','none');
scene+=p('M122 270Q86 216 176 194Q206 150 333 171Q422 122 532 151Q644 131 697 172Q821 159 829 229Q892 251 844 299Q805 350 681 338Q595 390 463 354Q340 385 276 338Q159 354 122 270Z','#e1e6d3','#89977c',1.7);
scene+=p('M130 274Q118 241 161 221M211 182Q263 164 322 181M659 348Q602 369 541 355M787 325Q826 315 839 291','none','#bcc6aa',.9);
scene+=p('M581 161Q608 211 559 238Q512 263 553 299Q596 335 622 353L596 364Q567 332 526 312Q484 270 536 232Q580 202 553 158Z','#bfd5d5','none');
scene+=line('M565 181q10 20-1 31m-38 57q-8 16 7 29m26 16 21 13','#f8faf3',2);
scene+=p('M258 293Q324 301 371 268T480 259Q509 264 542 282M643 229Q601 245 578 258','none','#c6bd9d',3,'stroke-dasharray="2 7"');
scene+=use('hill',650,191,1.05)+use('hill',736,222,.8)+use('forest',407,198,1.05)+use('forest',192,255,.92)+use('forest',748,280,.7);
scene+=use('town',314,262,1.7)+use('beacon',656,233,1.15)+use('ruin',464,220,.8)+use('farm',433,317,.9)+use('market',699,312,.8);
scene+=p('M526 286q22-25 47-6l5 8q-25-18-47 6Z',paper,'#87917c',1.2)+line('M530 281v11m11-19v10m12-12v10m11-8v9','#a6ae97',.8);
scene+=use('plain',252,323,.85)+use('plain',347,335,.8)+use('plain',783,246,.65)+use('plain',566,332,.7);
scene+=use('boat',137,351,.82,-8)+use('cloud',226,114,.94)+use('cloud',737,107,.78);
scene+=line('M83 340q15 5 28 0m6 31q20 5 38-1M805 151q14 5 28 0m9 13q17 5 30 0M724 391q17 5 30 0','#a3bfbe',1.3);
scene+=oval(486,91,19,18,'#e9dbac')+line('M485 63v-7m0 70v-8m29-28h7m-69 0h6m48-19 5-5m-47 47 5-5','#b9af7e',1.2);
scene+=line('M564 95q6-8 13 0q6-7 12-1M608 112q5-6 10 0q5-5 10 0','#94a28c',1.2);
// Sparse pencil flecks keep the paper calm at both cover and dialog sizes.
for(let i=0;i<250;i++){const x=(i*173+19)%960,y=(i*83+7)%480;scene+=oval(x,y,.45,.4,'#7d816b', 'none').replace('/>',' opacity=".1"/>');}
fs.writeFileSync(path.join(__dirname,'paper-island.svg'),head(1536,576,'40 65 880 330')+definitions+scene+'</svg>\n');
console.log('Created paper-miniatures.svg and paper-island.svg');
