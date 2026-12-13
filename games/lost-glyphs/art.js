(()=>{
'use strict';
// Paired pictures share silhouettes. Only evidence that changes between them is redrawn.
const stroke='fill="none" stroke="#56624e" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"';
const place=(x,y,art,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${art}</g>`;
const path=(d,fill='none',ink='#795940',width=1.5)=>`<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${width}"/>`;
const oval=(x,y,rx,ry,fill,ink='none')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${ink}"/>`;
const seed=(x,y,k=1)=>place(x,y,
  path('M-5 6Q-9-5 4-10Q12 0 2 8Q-3 11-5 6Z','#efb64f')+
  path('M-3 2Q-3-4 3-7','none','#ffefb2',2)+path('M4-1Q4 3 0 6','none','#b67f39',1),k);
const sun=place(0,0,oval(0,0,17,17,'#f2c763','#a97636')+
  Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30})" d="M0-23v-6" stroke="#bd8738" stroke-width="2.2"/>`).join('')+
  path('M-12-4q3-9 13-9','none','#fff1be',2));
const moon=path('M4-22Q-24-20-21 4T20 12Q-8 14 4-22Z','#f0d691','#836448')+
  path('M-3-17Q-17-9-16 4','none','#fff5c7',2)+path('M13-13v10m-5-5h10M24-21v5m-3-2h6','none','#957245');
const bird=path('M-20-3L-9 0Q-7-16 4-14Q14-14 15-4L12 6Q5 16-8 10L-21 5Z','#80b0b1')+
  path('M15-6l8 4-8 3Z','#f3bc6d')+path('M-14 5Q-5-6 3 1Q1 11-14 5Z','#b9cda8')+
  path('M-4 12v5h4m4-5 1 5h4M-10 4l5-2')+oval(8,-6,2,2,'#533e32');
const person=path('M-6 13v16h-6m17-15 1 15h5','none','#765236',3)+
  path('M-7-13Q-16-11-19 6L-13 9-10 3-12 19Q0 22 13 18L10 1 17 6 20 1 8-13Z','#85a27e')+
  path('M-9-15l-2 7 17 3 4-8Z','#d59654')+oval(0,-23,12,12,'#f5d0a0','#70533c')+
  path('M-11-18Q-19-31-7-36Q7-42 13-29Q8-26-2-30L-9-21Z','#835534')+
  oval(6,-23,1.4,1.7,'#573d28')+path('M5-17l3-1M-4-2v19M-8 9h-1');
const image=(name,x,y,w,h)=>`<image x="${x}" y="${y}" width="${w}" height="${h}" href="../../assets/paper-play/${name}.webp" pointer-events="none"/>`;
const stone=(x,y,k=1)=>place(x,y,image('stone',-26,-21,52,42),k);
const shadow=oval(120,149,90,6,'#a67d4625');
function gate(open){
  const leaf=path('M81 63Q94 42 120 42V145H81Z','#b97c50')+
    path('M89 57v85M99 49v94m11-99v99M82 70h37m-37 59h37','none','#885632',1.1)+
    path('M92 62v57m10-32v28m11-54v27','none','#edb37b',1)+oval(111,100,4,4,'#f6cd6f','#704c33');
  return shadow+path('M67 146V67C70 7 170 8 173 67V146H158V68C155 30 85 31 82 68V146Z','#dec29a')+
    path('M67 79h14M67 107h14M159 79h14M159 107h14M74 45l12 8m6-25 7 13m21-21v19m28-11-8 13m25 4-12 8')+
    (open?path('M81 145V66C88 29 153 34 159 66V145Z','#c4d9b1')+
    path('M83 104Q109 70 124 91Q146 72 159 95V144H82Z','#96b78c','#80906c')+
    path('M92 145Q145 113 119 98Q158 111 147 145Z','#fff0c4','none')+
    path('M81 62L49 74V153L81 143ZM159 62L191 74V153L159 143Z','#bf8052')+
    path('M56 73v77M67 70v75M173 69v76M184 73v77M50 83l30-11m80 0 30 11M50 141l30-9m80 0 30 9')+
    oval(58,108,3,4,'#f5d289','#795332')+oval(182,108,3,4,'#f5d289','#795332'):
    leaf+`<g transform="translate(240 0) scale(-1 1)">${leaf}</g>`)+
    path('M66 147h108v5H66Z','#f0d5a3');
}
const stream=path('M94 41C103 42 117 46 124 63S134 91 145 92L160 87L154 101H136Q129 88 117 65T94 48Z','#8bcfd4','#568998')+
  path('M101 45Q117 54 121 68t16 24','none','#f1ffef',2)+oval(135,61,2.6,4,'#83bfc9');
const cup=path('M120 86Q142 79 167 86L161 119Q145 125 127 119Z','#dae5cd')+
  oval(144,86,23,4,'#7fbec5','#628383')+path('M125 96q18 5 39 0M126 101q17 5 37 0','none','#699488')+
  path('M130 105l2 9','none','#fffbe8',3);
function gift(water){
  const palm=path('M212 91L192 92Q183 94 173 103L136 109L117 103Q105 99 109 109L134 126Q156 134 187 120L214 120Z','#f7d2a0')+
    path('M188 99Q176 96 155 107Q148 111 155 115L176 111M125 108l12 8 9 1M120 114l12 8','none','#a97150',1.2);
  return oval(120,137,81,4,'#a6784126')+
    (water?path('M36 56L63 42L85 53L83 68Q66 81 38 79Z','#f7ce9b')+
      path('M57 31L68 12 99 33 84 68 51 54Z','#a6cbbe')+path('M66 15L96 38M64 20l30 23','none','#fff6d9',2)+
      path('M39 46L60 37Q67 36 77 48Q80 56 72 54L62 50L50 63Z','#f7d19c')+cup+stream:
      path('M36 40L57 43Q61 44 74 37L89 35Q98 36 92 42L86 45Q107 49 108 56Q110 63 100 61L81 55Q71 76 57 71L37 72Z','#f6cfa1')+
      path('M65 58Q71 46 81 48L99 59Q101 68 93 67L80 61Q77 68 72 69M67 61l10 2','none','#a66d47',1.3)+
      seed(109,72,.92)+seed(132,84,1.05)+seed(153,96,1)+seed(128,102,.73))+
    palm+path('M7 32L46 37 42 81 6 78M234 80L198 86 202 129 235 125','#97b79a')+
    path('M33 36L30 79M37 37L34 80M207 86L212 128M211 84L216 127','none','#fdf3d6',2)+
    path('M12 42l12 4M10 70h11M220 116l9-5m-9-19 11-5','none','#637b5a',1);
}
function bowl(full,flat){
  return shadow+path(flat?'M44 95Q59 145 120 143Q183 143 196 95Z':'M44 75Q65 156 120 148Q181 153 196 75Z','#dfa672')+
    path(flat?'M56 119Q122 151 184 119':'M58 108Q120 136 182 108M64 117Q120 142 176 117','none','#ffe4ad',3)+
    oval(120,flat?95:75,76,25,'#ffdeaa','#835c3a')+
    oval(120,flat?95:75,68,19,full?'#81c1cb':'#deb78a','#a37249')+
    (full?path('M70 74q14-5 39-2m17 10 24-1m3-12h11','none','#ebfff9',3):
      path(flat?'M67 95q21-23 105-4':'M67 75q21-23 105-4','none','#ffdea8',2));
}
function scene(name){
  let art,box='0 0 240 170';
  if(name.startsWith('gift')){art=gift(name==='giftWater');box='0 0 240 147';}
  else if(/^(day|night)/.test(name))art=place(36,35,name.startsWith('day')?sun:moon)+gate(name.endsWith('Open'));
  else if(['birdTree','stoneTree','birdBelow','stoneAbove'].includes(name)){
    const above=name==='birdTree'||name==='stoneAbove';
    art=image('tree',54,above?40:2,132,125);
    art+=name.startsWith('bird')?place(120,above?22:145,bird):stone(120,above?20:146);
  }else if(name.endsWith('Gate'))art=gate(false)+(name==='personGate'?place(34,116,person,1.2):place(204,124,bird,1.35));
  else if(name.endsWith('Stone'))art=shadow+stone(120,109,2.1)+(name==='personStone'?place(201,107,person,1.4):place(43,120,bird,1.5));
  else if(name.startsWith('count')){
    const count=Number(name.at(-1));art=bowl(false,true);
    for(let i=0;i<count;i++)art+=seed(120+(i-(count-1)/2)*36,94,1.75);
    box='27 50 186 114';
  }else if(name==='empty'||name==='full')art=bowl(name==='full',false);
  else if(name==='timeline')art=place(56,74,sun,1.3)+place(188,74,moon,1.4)+path('M95 74h52l-10-9m10 9-10 9M40 122q77 7 160 0','none','#927243',2);
  else if(name.startsWith('together')){
    art=shadow+place(39,95,person,1.6)+`<g transform="translate(203 103) scale(-1.5 1.5)">${bird}</g>`+
      path('M69 97l25 10m77-10-25 10M115 31l5 13 5-13m-23 8 7 8m29-8-7 8','none','#a87c45',2);
    art+=name==='togetherWater'?place(-26,23,cup)+path('M78 72Q98 84 105 109H112Q98 81 78 72ZM162 72Q142 84 135 109H128Q142 81 162 72Z','#90c9d2','#5c94a7'):seed(107,106,1.35)+seed(133,106,1.35);
  }else art=shadow+image('tree',54,0,132,145)+place(42,114,person,1.25)+place(191,114,bird,1.25)+place(203,29,moon)+seed(87,144)+seed(157,144);
  return `<svg class="drawing" viewBox="${box}" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${art}</g></svg>`;
}
window.GlyphArt={scene,glyph(id){return `<svg class="glyph" viewBox="0 0 36 36" aria-hidden="true"><path d="${GlyphRules.paths[id]}" ${stroke}/><path d="${GlyphRules.paths[id]}" fill="none" stroke="#56624e" stroke-width=".5" opacity=".25" transform="translate(.7 .6)"/></svg>`;}};
})();
