(()=>{'use strict';
const stroke='fill="none" stroke="#56624e" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"';
const wrap=s=>`<svg class="drawing" viewBox="0 0 240 180" aria-hidden="true"><g ${stroke}>${s}</g></svg>`;
const line=d=>`<path d="${d}"/>`;
const seed=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="4" ry="7" fill="#d9c6a2" transform="rotate(25 ${x} ${y})"/>`;
const sun=(x,y)=>`<circle cx="${x}" cy="${y}" r="14" fill="#e9dcaf"/>${[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return line(`M${x+Math.cos(a)*19} ${y+Math.sin(a)*19}l${Math.cos(a)*5} ${Math.sin(a)*5}`)}).join('')}`;
const moon=(x,y)=>`<path d="M${x+6} ${y-17}a17 17 0 1 0 9 28a17 17 0 0 1-9-28" fill="#dce4e4"/>`;
const person=(x,y)=>`<g transform="translate(${x} ${y})"><circle cy="-22" r="9" fill="#e3d9c5"/>${line('M0-13L-12 16L12 16Z M-5 16L-7 29M5 16L7 29M-6-3L-20 8M6-3L20 2')}</g>`;
const bird=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-18 0Q-5 15 9 5Q20-3 11-11Q6-15 0-7L-15-12L-10-2Z" fill="#ccd9d9"/>${line('M12-7L22-3L12 0M-1 9L-3 17M5 9L7 16M-8-4L2 1')}<circle cx="8" cy="-6" r="1" fill="#56624e"/></g>`;
const tree=`<path d="M118 102L117 150M128 103L129 150M117 150L100 160M123 147L124 161M129 150L143 158"/><path d="M95 109Q65 100 81 78Q62 60 90 48Q88 24 113 31Q139 10 151 43Q175 44 161 66Q181 90 157 102Q140 123 123 105Q106 122 95 109" fill="#dce5d8"/><path d="M97 55Q116 48 119 67M144 72Q126 80 128 99M85 78l8-4m2 9 6-4m34-34 8 1m-7 4 10 1m-7 41 7-4" opacity=".4"/>`;
const stone=(x,y)=>`<path d="M${x-20} ${y+9}l8-21 24-2 14 20-14 6Z" fill="#dcded5"/>`;
const gate=open=>`<path d="M75 151V58Q120 3 165 58V151M68 151L174 151"/><path d="${open?'M79 62L61 77V149L79 139ZM161 62L180 77V149L161 139Z':'M80 62Q120 17 160 62V145H80ZM120 43V145'}" fill="#dfd9c8"/>${line('M72 155L176 154M72 160L165 159M76 110l-3 15m4 4-3 12m87-25 2 12m3-6 2 13M107 28l-5 3m10-5 5-2')}`;
const arrow=line('M72 135L170 135L161 128M170 135L161 142');
const gift=water=>`<path d="M19 77L61 91L85 85L104 97Q109 106 96 108L72 103L63 113L17 103M223 103L177 108L157 99L133 107Q126 118 140 118L163 114L180 121L225 117" fill="#e8e0cd"/>${water?`<path d="M97 43L129 51L116 77L90 66Z" fill="#d6e1df"/>${line('M117 76Q129 88 140 96M112 81Q121 95 135 98')}<path d="M129 100L134 121H159L164 100" fill="#dce8e7"/>`:seed(111,76)+seed(123,88)+seed(139,98)}${line('M46 142Q120 146 196 141M40 89l16 4m-19 0 15 4m36 4 10 1m52 8 10-3m25 7 15-1m-9 5 12-1')}`;
function scene(name){let s='';
 if(name.startsWith('gift'))s=gift(name==='giftWater');
 else if(/^(day|night)/.test(name))s=(name.startsWith('day')?sun(35,35):moon(35,35))+gate(name.endsWith('Open'));
 else if(['birdTree','stoneTree','birdBelow','stoneAbove'].includes(name)){s=`<g transform="translate(0 12) scale(1 .8)">${tree}</g>`;s+=name==='birdTree'?bird(122,22):name==='stoneTree'?stone(123,161):name==='birdBelow'?bird(123,155):stone(124,24);}
 else if(name==='personGate'||name==='birdGate')s=gate(false)+(name==='personGate'?person(36,115):bird(204,132));
 else if(name==='personStone'||name==='birdStone')s=stone(120,125)+(name==='personStone'?person(196,110):bird(44,119));
 else if(name.startsWith('count')){const n=Number(name.slice(-1));s='<ellipse cx="120" cy="110" rx="72" ry="28" fill="#e7ddca"/>'+line('M48 110Q54 145 120 145Q181 145 192 110');for(let i=0;i<n;i++)s+=seed(120+(i-(n-1)/2)*27,107);}
 else if(name==='empty'||name==='full')s=`<path d="M54 67Q58 144 120 148Q182 144 186 67Z" fill="${name==='full'?'#d5e3e2':'#eee7d7'}"/><ellipse cx="120" cy="67" rx="66" ry="20" fill="${name==='full'?'#c3d9db':'#f4eedf'}"/>${name==='full'?line('M68 68Q95 60 115 68T170 66'):line('M93 126Q120 139 146 126')}`;
 else if(name==='timeline')s=sun(60,66)+moon(180,66)+arrow;
 else if(name.startsWith('together'))s=person(37,76)+bird(203,77)+`<path d="M57 78L93 96M183 78L147 96M90 32L150 32M90 27V37M150 27V37" stroke-dasharray="4 4"/>`+(name==='togetherWater'?'<path d="M95 98L101 135H140L147 98" fill="#d4e1e1"/>':seed(109,109)+seed(132,109))+line('M71 152L166 152');
 else s=tree+person(45,126)+bird(194,96)+moon(207,27)+seed(72,151)+seed(166,151);
 return wrap(s+`<path d="M20 170Q105 166 221 170" stroke="#c4cbbb" stroke-width="1"/><path d="M26 167l12-3m7 3 7-2m131 2 17-3m5 2 9-1" stroke="#ab9b7b" opacity=".5" stroke-width=".7"/>`);
}
window.GlyphArt={scene,glyph(id){return `<svg class="glyph" viewBox="0 0 36 36" aria-hidden="true"><path d="${GlyphRules.paths[id]}" ${stroke}/><path d="${GlyphRules.paths[id]}" fill="none" stroke="#56624e" stroke-width=".5" opacity=".25" transform="translate(.7 .6)"/></svg>`;}};
})();
