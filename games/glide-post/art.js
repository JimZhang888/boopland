(function(){
 'use strict';
 const colors=['#dca99b','#a8c7ce','#dfc37f'],dark=['#875b50','#486f7a','#846b37'];
 const marks=['A','B','C'],fur=['#fff9ec','#f1f3ec','#fff0db'];
 const ink='#665f53';
 // Self-contained vector illustrations stay crisp on every board size.
 function courier(i){
  const ears=[
   '<path d="M25 29C22 20 18 5 24 4C31 2 34 21 35 27M43 27C44 18 48 3 54 6C59 9 53 24 52 31"/><path d="M26 10L30 23M51 12L48 24" class="ear-pink"/>',
   '<path d="M25 30C21 21 18 6 24 5C30 4 33 21 35 27M44 27C47 12 57 8 62 16C66 23 58 28 54 23L53 19L51 30"/><path d="M25 11L29 23M53 16Q59 13 59 21" class="ear-pink"/>',
   '<path d="M25 28C18 18 18 5 24 6C30 7 34 22 34 28M44 28C43 17 46 4 52 5C60 7 53 24 52 31"/><path d="M24 12L29 23M51 11L48 23" class="ear-pink"/>'
  ];
  const hats=[
   `<path d="M23 29Q22 20 39 20Q53 20 54 29Z" fill="${colors[i]}"/><path d="M23 29Q39 25 56 29Q56 35 37 32" fill="#c98f80"/><rect x="34" y="23" width="9" height="6" rx="1.5" fill="#fff8e5"/><path d="M35 24L38.5 26L42 24" fill="none" stroke-width=".8"/>`,
   '<path d="M22 30Q24 24 38 24Q52 24 56 30L54 34Q38 29 23 34Z" fill="#bad2d7"/><path d="M26 28Q38 25 50 29" fill="none" stroke="#fff9ec" stroke-width="2"/>',
   `<path d="M23 29C20 25 27 20 37 20C47 17 57 22 56 28L48 31Z" fill="${colors[i]}"/><path d="M41 20Q40 16 43 16M27 29Q41 27 51 30" fill="none"/><path d="M51 23Q54 15 60 17Q61 23 51 23" fill="#a9ba8e"/><path d="M52 23L57 19" fill="none" stroke-width=".8"/>`
  ];
  return `<svg viewBox="0 0 80 80" aria-hidden="true" focusable="false">
   <ellipse class="bunny-shadow" cx="40" cy="73" rx="26" ry="4" fill="#7d8c6b" opacity=".15"/>
   <g class="bunny-body" stroke="${ink}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="64" cy="59" r="7" fill="${fur[i]}"/>
    <path d="M24 59Q17 65 19 70Q24 75 34 71L39 66M46 65Q48 74 60 71Q65 68 58 62" fill="${fur[i]}"/>
    <path d="M25 46Q17 54 23 66Q38 73 56 66Q62 55 53 46Z" fill="${colors[i]}"/>
    <path d="M26 58L27 65M49 61L51 66M32 68Q40 70 47 68" fill="none" opacity=".35" stroke-width=".75"/>
    <g fill="${fur[i]}">${ears[i]}</g>
    <path d="M20 33C24 25 34 24 40 26C49 23 60 28 63 37C70 53 57 59 40 59C22 59 12 51 17 40Z" fill="${fur[i]}"/>
    <path d="M21 36Q17 43 20 47M54 54Q60 52 62 48" fill="none" stroke="#b1a58f" stroke-width=".7" opacity=".55"/>
    <g fill="#e8b7a9" stroke="none" opacity=".68"><ellipse cx="25" cy="47" rx="5.5" ry="3.3"/><ellipse cx="55" cy="47" rx="5.5" ry="3.3"/></g>
    <g class="bunny-eyes" fill="#514f47" stroke="none"><ellipse cx="30" cy="41" rx="2.1" ry="2.7"/><ellipse cx="50" cy="41" rx="2.1" ry="2.7"/><circle cx="30.6" cy="40.2" r=".65" fill="white"/><circle cx="50.6" cy="40.2" r=".65" fill="white"/></g>
    <path d="M37.5 46Q40 44.5 42.5 46L40 48Z" fill="#bd8e80" stroke="none"/><path d="M40 48Q38 52 35.5 49M40 48Q42 52 44.5 49" fill="none" stroke-width="1"/>
    ${hats[i]}
    <path d="M28 56L35 60L40 56L45 59L52 55" fill="none" stroke="#fff9ec" stroke-width="2"/>
    ${i===1?'<path d="M47 55L57 55L55 66L49 62Z" fill="#8aadb8"/><path d="M51 58L54 61" stroke="#eaf2ec"/>':''}
    <path d="M52 52L40 66" fill="none" stroke="${dark[i]}" stroke-width="2"/>
    <path d="M48 57L66 58L64 71Q56 74 47 69Z" fill="#bc9671"/><path d="M48 58Q56 65 65 59" fill="none"/>
    <g transform="rotate(12 59 57)"><rect x="49" y="49" width="21" height="14" rx="2" fill="#fffcf0"/><path d="M50 50L59.5 57L69 50" fill="none" stroke-width="1"/><path d="M58 56Q56 53 55 55Q54 57 58 59Q62 57 61 55Q60 53 58 56" fill="${colors[i]}" stroke="none"/></g>
    <path d="M20 55Q15 56 19 61Q22 63 25 59M61 60Q64 56 67 58Q69 62 64 64" fill="${fur[i]}"/>
    <circle cx="33" cy="64" r="7" fill="#fff8e7" stroke="${dark[i]}" stroke-width=".8"/>
    <text x="33" y="68" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="11" fill="${dark[i]}" stroke="none">${marks[i]}</text>
   </g></svg>`;
 }
 function flower(x,y,color='#e1b7aa',scale=1){return `<g transform="translate(${x} ${y}) scale(${scale})" stroke-linecap="round"><path d="M0 9Q-2 2 1-4M0 6Q-8 5-7 0Q-2 0 0 6M0 4Q7 2 6-2" fill="#b3c29e" stroke="#8c9e77" stroke-width="1"/><g fill="${color}" stroke="none"><circle cx="0" cy="-6" r="3.5"/><circle cx="4" cy="-3" r="3.5"/><circle cx="2.5" cy="1" r="3.5"/><circle cx="-2.5" cy="1" r="3.5"/><circle cx="-4" cy="-3" r="3.5"/><circle cy="-2.5" r="2.3" fill="#e5c881"/></g></g>`;}
 function planter(x,y,variant){
  const foliage=variant%3===0?
   `<path d="M39 43Q31 28 32 18M40 42Q45 26 49 17M40 42L40 16" fill="none"/>${flower(29,24,'#dfafa1',1.25)}${flower(48,22,'#e3cc8b',1.3)}${flower(40,13,'#f4e9c9',1.1)}`:
   variant%3===1?'<path d="M40 42L40 14M39 33C23 37 15 26 18 20C31 17 38 23 39 33M41 27C40 13 54 9 61 13C65 23 55 31 41 27M39 21C28 23 24 14 28 9C38 7 41 13 39 21" fill="#b2c49e"/><path d="M22 24L35 30M46 24L57 16M32 13L38 19" fill="none" stroke="#82976f" stroke-width=".8"/>':
   `<path d="M37 42Q28 29 27 22M40 41Q49 28 51 18" fill="none"/><path d="M37 36Q15 36 20 24Q33 23 37 36M42 32Q41 17 55 17Q61 28 42 32" fill="#b7c8aa"/>${flower(28,20,'#c6bfd5',1.2)}${flower(51,13,'#c6bfd5',1.15)}`;
  return `<g class="planter" transform="translate(${x} ${y})" stroke="#768367" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="40" cy="69" rx="25" ry="5" fill="#96aa7d" opacity=".15" stroke="none"/>${foliage}<path d="M22 42L27 65Q40 71 54 65L59 42Z" fill="${variant%2?'#ddc3aa':'#e6cfb7'}" stroke="#9d8570"/><path d="M20 40Q40 37 61 40L59 47Q40 51 21 46Z" fill="#f1debf" stroke="#9d8570"/><path d="M28 51L30 62M54 51L52 62M31 66Q41 69 50 66" fill="none" stroke="#b39b7d" stroke-width=".8"/><path d="M35 57Q40 61 45 57" fill="none" stroke="#9c8269"/><circle cx="33" cy="55" r=".9" fill="#9c8269" stroke="none"/><circle cx="47" cy="55" r=".9" fill="#9c8269" stroke="none"/></g>`;
 }
 function mailbox(x,y,i){return `<g class="mailbox" data-mailbox="${i}" transform="translate(${x} ${y})" stroke="${dark[i]}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">
  <rect class="mailbox-mat" x="5" y="5" width="70" height="70" rx="16" fill="${colors[i]}" fill-opacity=".2" stroke-dasharray="2 4"/>
  <ellipse cx="42" cy="67" rx="22" ry="3" fill="${dark[i]}" opacity=".1" stroke="none"/>
  <path d="M38 44L38 65L44 65L44 44" fill="#d4b792"/><path d="M30 66Q40 63 51 66" fill="none"/>
  <path d="M20 45V30C20 21 25 17 34 17H51Q63 18 63 30V45Z" fill="${colors[i]}"/>
  <path d="M20 44V30Q20 20 30 20Q39 20 39 30V45Z" fill="#fff6e1" fill-opacity=".58"/>
  <path d="M44 27H56" fill="none" stroke-width="2"/><path d="M30 29V39M26 34H34" stroke="#b69c7f" stroke-width=".7" opacity=".65"/>
  <g class="mailbox-flag"><path d="M59 36V12" fill="none"/><path d="M59 12Q65 10 70 13V22Q64 19 59 22Z" fill="#fff9eb"/><path d="M63 16Q65 13 67 16Q67 18 65 19Q62 17 63 16" fill="${colors[i]}" stroke="none"/></g>
  <rect x="15" y="44" width="22" height="23" rx="5" fill="#fffbef"/><text x="26" y="61" text-anchor="middle" stroke="none" fill="${dark[i]}" font-family="Georgia,serif" font-size="17" font-weight="bold">${marks[i]}</text>
  <path class="mailbox-check" d="M47 54L52 59L62 49" fill="none" stroke="#56755b" stroke-width="3"/>
 </g>`;}
 function map(level){
  const n=level.n;let s=`<rect width="${n*80}" height="${n*80}" rx="12" fill="var(--garden-ground, #e8ecda)"/>`;
  for(let p=0;p<n*n;p++){
   const x=p%n*80,y=Math.floor(p/n)*80,offset=p%3;
   s+=`<path d="M${x+8} ${y+4+offset}Q${x+40} ${y+2} ${x+73} ${y+6}Q${x+78} ${y+8} ${x+76} ${y+36}L${x+75} ${y+72}Q${x+72} ${y+77} ${x+40} ${y+76}L${x+7} ${y+75}Q${x+3} ${y+68} ${x+4} ${y+38}L${x+4} ${y+10}Z" fill="${['#fffaf0','#fcf7eb','#fffbee'][p%3]}" stroke="#d6d6bf" stroke-width=".65"/>`;
   if(p%5===2)s+=`<path d="M${x+9} ${y+64}l5-1m-3 5l4-1" stroke="#c8c7af" opacity=".45" stroke-width=".7"/>`;
   if(p%n<n-1&&Math.floor(p/n)<n-1&&p%4===1)s+=`<path d="M${x+79} ${y+80}l-3-5m3 5l4-4" fill="none" stroke="#a6b68c" stroke-width="1" opacity=".65"/>`;
  }
  level.goals.forEach((p,i)=>s+=mailbox(p%n*80,Math.floor(p/n)*80,i));
  level.walls.forEach((p,i)=>s+=planter(p%n*80,Math.floor(p/n)*80,i));
  return s;
 }
 window.GlidePostArt={courier,map,mailbox,planter,flower,colors,marks};
})();
