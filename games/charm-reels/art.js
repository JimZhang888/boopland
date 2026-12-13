(function(root){
  'use strict';
  // Positions on the two 5 × 4 sheets are independent of the draw order.
  const sheets={
    symbols:'seed leaf flower mushroom bee dew sun moon star cloud bell key lantern thread book mirror crane spiral rainbow stone',
    charms:'garden prism thimble amulet abacus ribbon lens echo spool hinge clip magnet inkwell compass clock seal purse eraser quill stamp'
  };
  const sprites=new Map();
  for(const [sheet,ids] of Object.entries(sheets)){
    ids.split(' ').forEach((id,i)=>sprites.set(id,{sheet,x:(i%5)*25,y:Math.floor(i/5)*100/3}));
  }
  function icon(id){
    const {sheet,x,y}=sprites.get(id);
    const node=document.createElement('span');
    node.className='sprite '+sheet;
    node.style.backgroundPosition=x+'% '+y+'%';
    node.setAttribute('aria-hidden','true');
    return node;
  }
  const crank=`<svg viewBox="0 0 84 198" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <defs>
      <linearGradient id="brass" x2="0" y2="1">
        <stop stop-color="#c58b41"/><stop offset=".3" stop-color="#ffdf8e"/><stop offset=".72" stop-color="#e4a444"/><stop offset="1" stop-color="#945129"/>
      </linearGradient>
      <linearGradient id="wood">
        <stop stop-color="#984620"/><stop offset=".24" stop-color="#e28447"/><stop offset=".43" stop-color="#f4a96b"/><stop offset=".8" stop-color="#bd5829"/><stop offset="1" stop-color="#833816"/>
      </linearGradient>
    </defs>
    <g stroke="#865128" stroke-width="1.7">
      <path d="M3 151H39Q45 151 45 144V98H64V151Q64 170 45 170H3Z" fill="url(#brass)"/>
      <path d="M8 144H18Q24 144 23 160T18 177H8Z" fill="url(#brass)"/>
      <path d="M26 157H46Q51 156 51 149V112M17 148V164" stroke="#ffefac" stroke-width="3"/>
      <path d="M61 114V149Q62 166 47 167H26" stroke="#aa632e"/>
      <path d="M34 53C34 23 74 25 74 53L69 102Q68 116 54 116Q40 116 39 102Z" fill="url(#wood)"/>
      <path d="M39 49Q40 34 54 35M42 76L44 95M49 108Q63 117 65 98L69 55M56 42Q66 45 62 76" stroke="#ffd79b" opacity=".65"/>
      <path d="M44 53Q46 42 53 41" stroke="#ffebbb" stroke-width="4"/>
      <path d="M53 51Q48 65 55 89M65 41Q71 45 66 75M42 57L46 88M64 84L62 96" opacity=".43" stroke-width="1"/>
    </g>
    <path class="rays" d="M32 25L22 14M48 19L46 4M64 21L73 9" stroke="#dc9135" stroke-width="4"/>
  </svg>`;
  root.CharmArt={icon,crank};
})(window);
