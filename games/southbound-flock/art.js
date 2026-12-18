/* Fine lines, primaries, coverts and scarf colours are shared by the field guide
   and the flying formation. The two half wings pivot independently at the shoulder. */
const Sketch = (() => {
const birds=[
 ['#af8875','#79554c','#e16c45','#9d4439','#fff6e4'],
 ['#b6c4c7','#70869b','#5b9bc1','#37658a','#fff8ee'],
 ['#d0ac7a','#8d7157','#739a68','#53734d','#fff1d2'],
 ['#918893','#5f5967','#ac789b','#7d536f','#fff0df'],
 ['#edc677','#c08343','#eea445','#bc6536','#fff0b4']
];
const defs=`<defs>
<radialGradient id="body" cx=".45" cy=".3" r=".7"><stop stop-color="white" stop-opacity=".68"/><stop offset=".66" stop-color="#fff0d0" stop-opacity="0"/><stop offset="1" stop-color="#b67f4b" stop-opacity=".29"/></radialGradient>
<linearGradient id="plume" x2=".15" y2="1"><stop stop-color="#fffcef" stop-opacity=".7"/><stop offset=".48" stop-color="#fff6ed" stop-opacity=".05"/><stop offset="1" stop-color="#604133" stop-opacity=".3"/></linearGradient>
<linearGradient id="beak" x2="0" y2="1"><stop stop-color="#ffc266"/><stop offset="1" stop-color="#d97338"/></linearGradient>
</defs>`;
const wing=`<path fill="var(--tip)" d="M10 4 Q36 -10 53 -15 Q70 -16 95 -31 Q92 -21 78 -14 Q90 -18 90 -15 Q87 -10 73 -6 Q84 -8 82 -5 Q80 0 66 1 Q77 2 72 6 Q68 8 57 8 Q63 12 58 14 Q50 16 44 13 Q47 18 42 18 Q39 19 32 16 Q31 20 24 18 L12 12Z"/>
<path fill="var(--base)" d="M9 0 Q37 -21 57 -16 Q67 -15 84 -23 Q81 -17 63 -10 Q71 -11 69 -9 Q68 -6 56 -4 Q61 -2 57 0 L50 2 Q55 6 43 6 Q46 11 36 9 Q38 14 30 12 Q30 15 22 13 L14 10Z"/>
<path fill="url(#plume)" stroke="none" d="M10 1 Q37 -21 57 -16 Q67 -15 94 -30 Q90 -20 75 -14 L88 -15 L69 -5 L81 -5 L65 1 L72 4 L56 8 L60 12 L43 13 L42 17 L31 15 L25 17Z"/>
<path fill="var(--chest)" d="M10 2 Q30 -17 53 -16 Q58 -16 61 -13 Q57 -10 48 -9 Q53 -4 41 -4 Q47 1 34 1 Q37 6 28 5 Q29 10 17 9Z"/>
<path fill="none" opacity=".56" stroke-width="1.05" d="M15 1 Q35 -15 57 -14 M30 -3 q5 -3 8 -3 M35 4 l5 2 M45 -1 l6 1 M49 -5 l6 -2 M58 -9 l5 -2 M74 -17 l6 -3 M56 4 l10 0 M47 8 l6 2 M37 13 l3 1 M69 -8 l7 -3"/>
<path fill="none" stroke="#fff0da" stroke-width="1.1" opacity=".74" d="M82 -21l6 -4 M75 -11l8 -2 M68 -2l7 -1 M60 5l4 .4 M52 11l3 1"/>`;
function goose(id,animated=true){
  const [base,tip,scarf,knot,chest]=birds[id];
  const half=scale=>`<g transform="scale(${scale} 1)"><g class="${animated?'feathers':''}">${wing}</g></g>`;
  return `<svg class="goose" viewBox="-104 -54 208 104" aria-hidden="true" style="--base:${base};--tip:${tip};--scarf:${scarf};--chest:${chest};--offset:-${id*.29}s;--period:${1.32+id*.08}s" fill="none" stroke="#6e5344" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">
  <g class="${animated?'float':''}">
  <path fill="${tip}" d="M-8 21L-15 32L-4 31L0 36L5 30L16 31L8 19Z"/>
  <path fill="#ec9348" d="M-12 20 Q-26 30 -17 28 Q-14 32 -10 27 L-6 22 M12 20 Q26 30 17 28 Q14 32 10 27 L6 22"/>
  ${half(1)}${half(-1)}
  <path fill="${chest}" d="M-17 0 C-38 10 -18 32 0 30 C21 30 32 10 17 0Z"/>
  <ellipse fill="url(#body)" stroke="none" cy="13" rx="21" ry="16"/>
  <path d="M-13 20q2 4 5 2m1 3q3 3 6 0m4 -3q3 2 5 -1" stroke-width="1" opacity=".45"/>
  <path fill="${scarf}" d="M11 6 Q21 11 31 10 Q36 9 42 14 L36 16 L39 22 Q34 18 26 19 Q15 20 11 6Z"/>
  <path fill="${knot}" d="M12 10 Q16 20 28 22 L23 15 L27 11Z"/>
  <path fill="${scarf}" d="M-16 0 Q-20 3 -16 10 Q-6 19 14 12 Q21 8 17 0Z"/>
  <path d="M-14 8 Q-4 15 11 11 M30 13 L34 16" stroke="#fff0bd" stroke-width="1.3" stroke-dasharray="2 3"/>
  <g transform="rotate(${[-5,7,-7,4,10][id]})">
   <path fill="${chest}" d="M-19 -6 C-21 -21 -14 -34 0 -33 C14 -34 21 -22 19 -6 C18 12 -18 14 -19 -6Z"/>
   <path fill="${id===1?chest:id===3?tip:base}" d="M-19 -10 Q-23 -27 -9 -32 L-13 -35 Q-10 -36 -6 -35 L-7 -39 Q-1 -38 3 -34 Q20 -32 19 -10 C13 -19 6 -9 0 -18 C-6 -10 -13 -19 -19 -10Z"/>
   ${id===1?'<path d="M-15 -24Q-4 -32 15 -25 M-18 -18Q-9 -26 17 -19" stroke-width="3" stroke="#736057"/>':id===0?'<path fill="#fff9ef" stroke="none" d="M-6 -11 Q-5 -25 2 -24 Q8 -22 6 -11Z"/>':''}
   <ellipse fill="url(#body)" stroke="none" cy="-12" rx="18.5" ry="20"/>
   <path stroke-width="1" opacity=".66" d="M-12 -23 l3 -3 M-8 -24l3 -4 M8 -27l4 3"/>
   <g stroke="none">
   <ellipse cx="-13" cy="-4" rx="5.1" ry="3.3" fill="#ef9174" opacity=".64"/><ellipse cx="13" cy="-4" rx="5.1" ry="3.3" fill="#ef9174" opacity=".64"/>
   <g class="${animated?'eyes':''}" fill="#4f3a33"><ellipse cx="-10" cy="-10" rx="2.65" ry="3.6"/><ellipse cx="10" cy="-10" rx="2.65" ry="3.6"/>
   <circle cx="-10.6" cy="-11.6" r=".9" fill="white"/><circle cx="9.4" cy="-11.6" r=".9" fill="white"/></g></g>
   <path fill="url(#beak)" stroke-width="1.3" d="M-7 -4 Q0 -11 7 -4 Q8 0 0 3 Q-8 0 -7 -4Z"/>
   <path stroke-width="1" d="M-5 -2 Q0 0 5 -2 M-2 -5h1 M2 -5h1"/>
   ${id===0?'<path d="M-14 -17l7 2 M14 -17l-7 2"/>':''}
   ${id===4?'<path fill="#ebc165" d="M-5 -32 Q-5 -45 10 -40 Q3 -38 2 -34"/>':''}
  </g></g></svg>`;
}
const paths={
 clear:'<circle cx="12" cy="12" r="6" fill="#f7ce78"/><path d="M12 1v2 M12 21v2 M1 12h2 M21 12h2 M4 4l2 2 M18 18l2 2 M20 4l-2 2 M4 20l2-2"/>',
 head:'<path transform="rotate(-90 12 12)" d="M22 7H4l4-4 M4 7l4 4 M20 12h-8 M18 17H3l4 4 M3 17l4-4"/>',
 tail:'<path transform="rotate(-90 12 12)" d="M2 7h18l-4-4 M20 7l-4 4 M4 12h8 M6 17h15l-4 4 M21 17l-4-4"/>',
 pass:'<path fill="#acc0af" d="M1 20L9 4l5 10 3-6 6 12Z"/><path fill="#fff" d="M5 12L9 4l4 8-3-1-2 2Z"/>',
 rain:'<path fill="#adc4cc" d="M4 14Q-2 10 5 7C6 1 16 1 17 7Q25 6 22 13Z"/><path d="M7 17l-2 4 M13 17l-2 4 M19 17l-2 4"/>',
 storm:'<path fill="#92a8ba" d="M4 14Q-2 10 5 7C6 1 16 1 17 7Q25 6 22 13Z"/><path fill="#f6ca62" d="M12 9l-4 8h4l-1 6 7-10h-4l2-4Z"/>',
 seed:'<path fill="#dfab53" d="M3 20L18 6 M8 15Q1 16 3 9Q9 9 8 15 M12 11Q5 11 8 4Q13 5 12 11 M15 8Q14 1 21 2Q22 8 15 8 M8 16Q15 14 15 21Q9 22 8 16 M13 12Q19 10 20 16Q14 18 13 12"/>',
 lift:'<path d="M2 9h11C20 9 19 1 14 3q-2 1-2 3 M1 13h18q5-1 2-5 M4 17h9C20 17 16 24 12 21"/>',
 aid:'<path fill="#f1c4ad" d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z"/>',
 guide:'<path d="M12 6Q5 1 2 4v15q5-2 10 2 5-4 10-2V4q-3-3-10 2v15 M5 9l4 1 M5 13l4 1 M15 10l4-1 M15 14l4-1"/>',
 log:'<path d="M2 18L8 5l7 3 6-4 1 14-7 3-7-3-6 2Z M8 5v13 M15 8v12"/>',
 send:'<path d="M2 13L22 4l-6 17-5-7Zm9 1L22 4"/>',
 close:'<path d="M5 5l14 14 M19 5L5 19"/>',
 mark:'<path fill="#f7ce78" d="M3 7l5 4 4-8 4 8 5-4-2 11H5Z M6 21h12"/>',
 back:'<path d="M3 12h18 M3 12l8-8 M3 12l8 8"/>'
};
function icon(k){return `<svg class="icon" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65" aria-hidden="true">${paths[k]}</svg>`}
function haven(i){
 const reeds=(x,y)=>`<g transform="translate(${x} ${y})">
  <path d="M0 0q-5-19 -14-20Q-3-22 1-5Q3-27 14-31Q7-22 5-2" fill="#90ac77"/>
  <path d="M2-5l-3-26 M6-6l9-15"/>
  <path d="M-1-25l-2-10 M14-18l4-8" stroke-width="4.5" stroke="#b4764e"/></g>`;
 const rice=x=>`<g transform="translate(${x} 56)">
  <path d="M0 0Q8-34 19-34Q33-34 30-24 M1-1Q-1-20-10-21Q-2-21 4-10M3-1Q9-14 19-15Q8-8 7-1" fill="#a0b277"/>
  <path d="M7-20Q1-28 6-33Q12-32 7-20M11-26Q6-37 16-38L16-33Q22-42 27-35L19-32Q30-36 31-28Q24-27 20-30Q18-23 11-26M11-20Q11-26 21-23Q20-17 11-20" fill="#efc573"/>
 </g>`;
 return `<svg viewBox="0 0 160 72" class="goose" stroke-linecap="round" stroke-linejoin="round" stroke="#80654d" stroke-width="1.5" fill="none" aria-hidden="true">
 ${[
   '<path d="M16 54Q75 33 140 50L145 57Q70 71 12 56Z" fill="#eedbb0"/>'+rice(40)+rice(100)+rice(69)+'<path d="M28 57h12M84 58l12-1M120 55h7"/>',
   '<path d="M21 43C28 32 106 30 134 43Q155 51 128 56C95 65 24 64 16 53Q11 46 21 43Z" fill="#add0d3" stroke="#6f9499"/><path d="M51 42q10 3 19 0M74 50h19M48 54h12M92 41h20" stroke="#fffce4" stroke-width="2.4"/>'+reeds(32,54)+reeds(125,50),
   '<path d="M18 53L51 20L65 33L84 8L130 54Z" fill="#a0bfb8"/><path d="M64 34L84 8L107 31L91 27L85 33L78 25Z" fill="#fff8e8"/><path d="M12 53Q37 39 70 47T145 50Q123 67 12 56Z" fill="#b1ba7c"/>'+[41,110,125].map((x,j)=>'<path transform="translate('+x+' '+(52+j*2)+')" fill="#6f9475" d="M-2 1v-6h-9l7-10h-4l9-18 8 18h-4l7 10h-10v6Z"/>').join('')
 ][i]}
 </svg>`;
}
return {defs,goose,icon,haven};
})();
if(typeof module==='object')module.exports=Sketch;