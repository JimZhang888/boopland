(function(root){
 const colors=['#b65160','#447ba4','#b77a21','#8f5796','#358174','#bf612c','#85902d','#575aa4'];
 const pale=['#f29a9e','#87bee4','#f9c55d','#d6a2d9','#87cebd','#f99f62','#c9d863','#a4a5ef'];
 // A common 100-unit cell keeps the stream, flower centre and cursor aligned.
 function paintedFlower(c,x,y,size,number=true,largeLabel=false){
  const r=largeLabel?20:14;
  const label=number?`<g class="flower-label"><circle r="${r}" fill="#fff9e5" stroke="${colors[c]}" stroke-width="1.1"/>
   <text text-anchor="middle" y="${r*.56}" font-family="Georgia,serif" font-size="${r*1.56}" font-weight="bold" fill="#413b31">${c+1}</text></g>`:'';
  return `<g transform="translate(${x} ${y}) scale(${size/100})">
   <svg x="-50" y="-49.5" width="100" height="100" viewBox="${c%4*256} ${Math.floor(c/4)*256} 256 256" overflow="hidden">
    <image href="blooms.webp" width="1024" height="512"/>
   </svg>${label}</g>`;
 }
 function stream(d,c){
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
   <path d="${d}" stroke="#81623a" stroke-width="38" opacity=".13" transform="translate(0 2)"/>
   <path d="${d}" stroke="${colors[c]}" stroke-width="36" opacity=".9"/>
   <path d="${d}" stroke="${pale[c]}" stroke-width="33"/>
   <path d="${d}" stroke="${colors[c]}" stroke-width="32" opacity=".3" transform="translate(0 1)"/>
   <path d="${d}" stroke="${pale[c]}" stroke-width="27" transform="translate(-1.3 -1.3)"/>
   <path d="${d}" stroke="#fff7da" stroke-width="20" opacity=".15" transform="translate(-2 -2)"/>
   <path d="${d}" stroke="#fffdee" stroke-width="2.3" stroke-dasharray="32 8 2 40 51 24 3 7" opacity=".86" transform="translate(-9 -9)"/>
   <path d="${d}" stroke="#fffdee" stroke-width="1.6" stroke-dasharray="4 73 15 46" opacity=".58" transform="translate(7 7)"/>
  </g>`;
 }
 function grid(n){
  const size=n*100;
  let marks='';
  for(let i=1;i<n;i++){
   const v=i*100;
   marks+=`M${v} 0q${i%2?1:-1} ${size/2} 0 ${size}M0 ${v}q${size/2} ${i%2?-1:1} ${size} 0`;
  }
  return `<path d="${marks}" stroke="#bca882" stroke-opacity=".58" stroke-width="1.1" vector-effect="non-scaling-stroke" fill="none"/>`;
 }
 function stone(x,y,flip){
  return `<image href="stone.webp" x="-39" y="-40" width="78" height="78" transform="translate(${x} ${y}) scale(${flip?-1:1} 1)"/>`;
 }
 const icons={
  back:'<path d="M27 15.5Q16 15 5 16M14 7 4 16l10 9"/>',
  close:'<path d="M7 7q8 9 18 18M25 7 7 25"/>',
  book:'<path fill="#c5d6ac" d="M2 7q8-2 14 2 7-4 14-2l-.5 19Q22 24 16 28q-8-4-14-2Z"/><path fill="#fff8e4" d="M4 4q6-1 12 3 6-4 12-3l-.5 19Q22 22 16 26 10 22 4 23Zm12 3v18"/><path d="m8 10 4 1m-4 4 4 1m8-5 4-1m-4 6 4-1" stroke-width="1.2"/>',
  help:'<path d="M29 16c0 8-6 13-13 13S3 24 3 16 9 3 16 3s13 5 13 13Z" fill="#f8edca"/><path d="M12 12c0-5 9-6 9 0 0 4-5 3-5 7M16 23v.4" stroke-width="2.3"/>',
  sprig:'<path d="M3 10Q23 23 61 17"/><path fill="#b7c98c" d="M21 17Q11 6 4 9q4 9 17 8ZM32 18Q20 16 14 24q9 3 18-6ZM42 18Q30 5 24 7q3 10 18 11Z"/><path fill="#e1ad79" d="M49 18q-6-8 0-10t0 10Z"/>',
  page:'<path fill="#fff8df" d="m6 5 20-1 .5 24-20 .5Z"/><path d="M11 2v5m10-5v5M10 13h12m-12 5h10m-10 5h6"/>',
  grid:'<path d="M4 4h24v24H4ZM12 4v24m8-24v24M4 12h24M4 20h24"/>',
  water:'<path d="M16 2C13 9 6 13 6 19a10 10 0 0 0 20 0Q26 14 16 2Z" fill="#aed6dc" stroke="#55858a"/><path d="M11 18q-1 4 3 6" stroke="#fff"/>',
  undo:'<path d="M12 4 2 15l11 9v-6q11-2 14 9 2-15-15-16Z" fill="#abcab1"/>',
  hint:'<path d="M12 22c0-4-5-5-5-10 0-11 18-12 18 0 0 5-5 6-5 10Z" fill="#f9d481" stroke="#906f40"/><path d="M12 25h8m-7 3q3 3 6 0M2 12h2m24 0h2M5 3l2 2m20-2-2 2M16 22v-6l-3-3m3 3 3-3"/>',
  restart:'<path d="M26 13A11 11 0 1 0 27 20" stroke-width="2.7"/><path d="m28 5-1 10-10-2Z" fill="#e6aa83"/>',
  pencil:'<path fill="#f4d399" d="M4 28l2-8L23 3q3-2 6 5L12 26Z"/><path d="m6 20 6 6m7-19 6 6M4 28l3-3"/>',
  draft:'<path fill="#fff8e5" d="m5 4 21-1v25H6Z"/><path d="M11 11h10m-10 5h7m-7 5h9"/>',
  leaf:'<path d="M7 24Q2 8 28 4 28 28 7 24Z" fill="#a9c497"/><path d="M3 29Q11 18 21 12"/>',
  check:'<path d="m5 15 8 8L27 8" stroke-width="4"/>',
  sun:'<circle cx="16" cy="16" r="8" fill="#ffdb87"/><path d="M16 2v3m0 22v3M2 16h3m22 0h3M6 6l2 2m16 16 2 2M6 26l2-2M24 8l2-2"/>'
 };
 function icon(name){
  const sprig=name==='sprig';
  return `<svg aria-hidden="true" class="icon" viewBox="0 0 ${sprig?64:32} 32" fill="none" stroke="currentColor" stroke-width="${sprig?1.2:1.8}" stroke-linecap="round" stroke-linejoin="round">${name==='bloom'?paintedFlower(0,16,16,32,false):icons[name]}</svg>`;
 }

 // The standalone cover export uses vector art without external image references.
 function flower(c,x=0,y=0,size=40,number=true){
  const petals=[5,6,9,4,3,7,4,8][c%8],col=colors[c%8],wash=pale[c%8];let a='';
  for(let i=0;i<petals;i++){const angle=i*360/petals+(c===3?45:0);a+=c===2?`<ellipse cx="0" cy="-12" rx="4" ry="10" transform="rotate(${angle})" fill="${wash}" stroke="${col}" stroke-width=".8"/>`:c===4?`<path d="M0 0C-20-5-17-26 0-24C17-26 20-5 0 0Z" transform="rotate(${angle})" fill="${wash}" stroke="${col}" stroke-width="1"/>`:`<path d="M0 0C-15-4-17-19-7-23C2-29 13-20 10-13C9-5 5-2 0 0Z" transform="rotate(${angle})" fill="${wash}" stroke="${col}" stroke-width="1.1"/>`;}
  return `<g transform="translate(${x} ${y}) scale(${size/60})"><path d="M-6 13Q-24 10-25 22Q-12 26-5 17M7 11Q26 5 24 19Q14 22 7 15" fill="#b8c9a6" stroke="#6d8c70" stroke-width=".9"/><path d="m-21 20 11-4m20-1 11 2" fill="none" stroke="#6d8c70" stroke-width=".85"/>${a}<circle r="8" fill="#fff8e3" stroke="${col}" stroke-width=".8"/>${number?`<text text-anchor="middle" dominant-baseline="central" font-family="Georgia,serif" font-size="13" font-weight="bold" fill="#3d4841">${c+1}</text>`:`<circle r="3.5" fill="#c7a965"/><g fill="#685a42"><circle cx="-3" cy="-2" r=".8"/><circle cx="2" cy="3" r=".7"/><circle cx="3" cy="-2" r=".8"/></g>`}</g>`;
 }
 function botanical(){return `<g fill="none" stroke="#6d876b" stroke-width="1.3" stroke-linecap="round"><path d="M121 220Q107 143 142 56M118 183Q63 156 58 119M122 150Q173 140 182 101M125 127Q93 91 100 57"/><path d="M121 220Q110 149 144 57" stroke="#a9b496" stroke-width=".7"/></g><g fill="#b6c99b" fill-opacity=".65" stroke="#7d956f" stroke-width=".8"><path d="M117 192Q73 189 75 160Q101 158 117 192Z"/><path d="M119 174Q147 156 153 174Q139 195 119 191Z"/><path d="M125 145Q104 112 86 121Q86 143 125 145Z"/><path d="M128 111Q154 88 166 104Q161 123 128 125Z"/><path d="M76 149Q58 157 46 142Q58 129 76 149Z"/><path d="M164 133Q187 123 196 139Q184 152 164 133Z"/></g><g stroke="#7e916d" stroke-width=".6" fill="none"><path d="M80 166L111 186M146 178L124 187M92 125L121 141M159 108L131 119"/></g>${flower(0,144,51,66,false)}${flower(2,58,111,52,false)}${flower(1,183,95,49,false)}${flower(3,99,51,40,false)}<g fill="#b8c8a4" opacity=".6"><ellipse cx="101" cy="217" rx="46" ry="5"/><ellipse cx="138" cy="224" rx="38" ry="3"/></g>`;}
 root.BlossomArt={colors,pale,flower,paintedFlower,stream,botanical,grid,stone,icon};
})(window);
