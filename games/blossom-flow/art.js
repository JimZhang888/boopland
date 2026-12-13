(function(root){
 const colors=['#a65464','#407793','#a37417','#79628d','#4f8571','#a0663e','#78843f','#646e94'];
 const pale=['#e5b6b8','#aed0d9','#e8d493','#d0bed9','#add0bf','#e1b794','#cbd49f','#b7c0d8'];
 function flower(c,x=0,y=0,size=40,number=true){
  const petals=[5,6,9,4,3,7,4,8][c%8],col=colors[c%8],wash=pale[c%8];let a='';
  for(let i=0;i<petals;i++){const angle=i*360/petals+(c===3?45:0);a+=c===2?`<ellipse cx="0" cy="-12" rx="4" ry="10" transform="rotate(${angle})" fill="${wash}" stroke="${col}" stroke-width=".8"/>`:c===4?`<path d="M0 0C-20-5-17-26 0-24C17-26 20-5 0 0Z" transform="rotate(${angle})" fill="${wash}" stroke="${col}" stroke-width="1"/>`:`<path d="M0 0C-15-4-17-19-7-23C2-29 13-20 10-13C9-5 5-2 0 0Z" transform="rotate(${angle})" fill="${wash}" stroke="${col}" stroke-width="1.1"/>`;}
  return `<g transform="translate(${x} ${y}) scale(${size/60})"><path d="M-6 13Q-24 10-25 22Q-12 26-5 17M7 11Q26 5 24 19Q14 22 7 15" fill="#b8c9a6" stroke="#6d8c70" stroke-width=".9"/><path d="m-21 20 11-4m20-1 11 2" fill="none" stroke="#6d8c70" stroke-width=".85"/>${a}<circle r="8" fill="#fff8e3" stroke="${col}" stroke-width=".8"/>${number?`<text text-anchor="middle" dominant-baseline="central" font-family="Georgia,serif" font-size="13" font-weight="bold" fill="#3d4841">${c+1}</text>`:`<circle r="3.5" fill="#c7a965"/><g fill="#685a42"><circle cx="-3" cy="-2" r=".8"/><circle cx="2" cy="3" r=".7"/><circle cx="3" cy="-2" r=".8"/></g>`}</g>`;
 }
 function stream(d,c){
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
   <path d="${d}" stroke="#927150" stroke-width="36" opacity=".17" transform="translate(0 3)"/>
   <path d="${d}" stroke="${colors[c]}" stroke-width="35" opacity=".86"/>
   <path d="${d}" stroke="${pale[c]}" stroke-width="32"/>
   <path d="${d}" stroke="${colors[c]}" stroke-width="27" opacity=".38" transform="translate(1 1.4)"/>
   <path d="${d}" stroke="${colors[c]}" stroke-width="17" opacity=".11" stroke-dasharray="43 23 9 19 52 30"/>
   <path d="${d}" stroke="#fffce9" stroke-width="2.7" stroke-dasharray="27 14 4 31 48 20" opacity=".68" transform="translate(-8 -8)"/>
   <path d="${d}" stroke="#fffce9" stroke-width="1.7" stroke-dasharray="6 63 15 45" opacity=".65" transform="translate(6 5)"/>
  </g>`;
 }
 function paintedFlower(c,x,y,size,number=true){
  const col=c%4*128,row=Math.floor(c/4)*128;
  const label=number?`<circle r="9" fill="#fff8e3" stroke="${colors[c]}" stroke-width=".9"/><text y=".5" text-anchor="middle" dominant-baseline="central" font-family="Georgia,serif" font-size="15" font-weight="bold" fill="#3d4841">${c+1}</text>`:'';
  return `<g transform="translate(${x} ${y}) scale(${size/60})"><svg x="-34" y="-34" width="68" height="68" viewBox="${col} ${row} 128 128" overflow="hidden"><image href="flowers.webp" width="512" height="256"/></svg>${label}</g>`;
 }
 function botanical(){return `<g fill="none" stroke="#6d876b" stroke-width="1.3" stroke-linecap="round"><path d="M121 220Q107 143 142 56M118 183Q63 156 58 119M122 150Q173 140 182 101M125 127Q93 91 100 57"/><path d="M121 220Q110 149 144 57" stroke="#a9b496" stroke-width=".7"/></g><g fill="#b6c99b" fill-opacity=".65" stroke="#7d956f" stroke-width=".8"><path d="M117 192Q73 189 75 160Q101 158 117 192Z"/><path d="M119 174Q147 156 153 174Q139 195 119 191Z"/><path d="M125 145Q104 112 86 121Q86 143 125 145Z"/><path d="M128 111Q154 88 166 104Q161 123 128 125Z"/><path d="M76 149Q58 157 46 142Q58 129 76 149Z"/><path d="M164 133Q187 123 196 139Q184 152 164 133Z"/></g><g stroke="#7e916d" stroke-width=".6" fill="none"><path d="M80 166L111 186M146 178L124 187M92 125L121 141M159 108L131 119"/></g>${flower(0,144,51,66,false)}${flower(2,58,111,52,false)}${flower(1,183,95,49,false)}${flower(3,99,51,40,false)}<g fill="#b8c8a4" opacity=".6"><ellipse cx="101" cy="217" rx="46" ry="5"/><ellipse cx="138" cy="224" rx="38" ry="3"/></g>`;}
 root.BlossomArt={colors,pale,flower,paintedFlower,stream,botanical};
})(window);
