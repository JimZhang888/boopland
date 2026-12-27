(() => {
  'use strict';
  // Measured bounds on the 900 × 900 transparent watercolor sheet.
  const pieces = {
    crate:[41,36,240], goal:[326,40,246], wall:[615,37,249],
    books:[35,36+288,250], tunnel:[323,324,250], bell:[616,324,250],
    latch:[33,610,251], window:[322,610,251], wool:[612,606,255]
  };
  const sprites = Object.entries(pieces).map(([name,b]) =>
    `<symbol id="${name}-art" viewBox="${b.join(' ')} ${b[2]}" overflow="hidden"><use href="#room-pieces"/></symbol>`).join('');
  const fish = `<path d="M14 32Q25 17 40 30L48 25L46 32L48 39L40 34Q25 47 14 32Z" fill="#fffded" stroke="#523f7c" stroke-width="1.2"/>
    <circle cx="23" cy="31" r="1.8" fill="#604674"/><path d="M29 26Q35 32 29 38" fill="none" stroke="#8965a3" stroke-width="1.5"/>`;
  window.CatSokobanArt = `
    <defs>
      <image id="room-pieces" href="./art/workshop.webp" width="900" height="900"/>
      ${sprites}${window.Kitten.defs}
      <linearGradient id="wood" x2="0" y2="1"><stop stop-color="#f2cc98"/><stop offset=".55" stop-color="#d4a16e"/><stop offset="1" stop-color="#ae7249"/></linearGradient>
      <linearGradient id="glaze" x2=".32" y2="1"><stop stop-color="#def9f7"/><stop offset=".48" stop-color="#a5d7df"/><stop offset="1" stop-color="#8fc1cf"/></linearGradient>
      <linearGradient id="coral" x2="0" y2="1"><stop stop-color="#f2b391"/><stop offset=".78" stop-color="#e39370"/><stop offset="1" stop-color="#cd7757"/></linearGradient>
      <linearGradient id="plank" x2=".12" y2="1"><stop stop-color="var(--top)"/><stop offset=".82" stop-color="var(--floor)"/><stop offset="1" stop-color="var(--bottom)"/></linearGradient>
      <linearGradient id="trim" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".32"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#674938" stop-opacity=".18"/></linearGradient>
      <linearGradient id="sunbeam" x2=".3" y2=".94"><stop stop-color="#ffffeb" stop-opacity=".67"/><stop offset="1" stop-color="#fffbdd" stop-opacity="0"/></linearGradient>
      <pattern id="floor" width="128" height="128" patternUnits="userSpaceOnUse">
        ${[0,1,2,3].map((v)=>`<g transform="translate(${v%2*64} ${Math.floor(v/2)*64})">
         <rect width="64" height="64" fill="url(#plank)"/>
         ${v===0||v===3?'<rect width="64" height="64" fill="#fffaf0" opacity=".19"/>':''}
         <path d="M1 63V1H63" fill="none" stroke="#fff9da" opacity=".84" stroke-width="1.6"/>
         <path d="M.2 0V64H64" stroke="#a27750" stroke-width="1.2" opacity=".76" fill="none"/>
         <g opacity=".36" transform="${v%2?'translate(64 64) rotate(180)':''}" stroke="#c08c61" fill="none" stroke-linecap="round" stroke-width=".72">
           <path d="M5 13q10-2 22 .2t29-.6M12 15q6-.8 14 .3M25 52q9 .8 15-.3t16-.7M6 50l9-.5M7 31.5q15-2 21-.6t30-.5M37 34l16-.4"/>
           ${v===1?'<path d="M35 13q6-3 13-.6q-4 3-13 .6M38 17l8-.5"/>':''}
         </g></g>`).join('')}
      </pattern>
      <pattern id="wainscot" width="22" height="72" patternUnits="userSpaceOnUse">
        <rect width="22" height="72" fill="var(--wall)"/>
        <path d="M0 0v72" stroke="#524c2e" opacity=".38" stroke-width="1.8"/><path d="M1.5 0v72" stroke="#fffbdc" opacity=".6"/>
        <path d="M17 7l-.1 17M6 41v12" stroke="#776d43" stroke-width=".65" opacity=".24"/>
      </pattern>
      <clipPath id="posts"><path d="M0 0H12V64H0ZM52 0H64V64H52Z"/></clipPath>
      <symbol id="gate-art" viewBox="0 0 64 64">
        <use href="#latch-art" width="64" height="64" style="opacity:var(--gate-opacity,1)"/>
        <g style="display:var(--gate-mark,none)">
          <use href="#latch-art" width="64" height="64" clip-path="url(#posts)"/>
          <path d="M17 57H47M17 9H47" stroke-dasharray="3 4" stroke="#859967" stroke-width="2" stroke-linecap="round"/>
          <path d="M22 33l7 6 13-15" stroke="#59805b" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </symbol>
      <symbol id="fish-art" viewBox="0 0 64 64">
        <rect x="3" y="4" width="58" height="57" rx="17" fill="#8166a3" stroke="#544776" stroke-width="1.6"/>
        <rect x="3" y="2" width="58" height="56" rx="16" fill="#ad9bcf" stroke="#786093" stroke-width="1.4"/>
        <rect x="7" y="6" width="50" height="48" rx="13" fill="#9884be" stroke="#ffedcc" stroke-width="1.3" stroke-dasharray="3.5 2"/>
        <path d="M17 21q11-12 26-3l-2-5m2 5-6 1M47 42q-12 12-26 3l2 5m-2-5 6-1" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff2d4" stroke-width="2"/>
        ${fish}
      </symbol>
      <symbol id="clock-art" viewBox="0 0 64 64" stroke-linecap="round">
        <path d="M27 39L32 53L38 39M30 47v7" fill="none" stroke="#745538" stroke-width="2.5"/>
        <circle cx="32" cy="55" r="4.6" fill="#f1b657" stroke="#946331" stroke-width="1.6"/>
        <path d="M12 26Q7 0 13 2L24 8H40L51 2Q57 1 53 26Z" fill="#bb8152" stroke="#835333" stroke-width="1.6"/>
        <circle cx="32" cy="28" r="22" fill="url(#wood)" stroke="#75513b" stroke-width="1.4"/>
        <circle cx="32" cy="27" r="18" fill="#fff4cd" stroke="#9e6336" stroke-width="1.5"/>
        <path d="M32 12v2m15 13h-2M32 42v-2m-15-13h2" stroke="#b47848" stroke-width="1.8"/>
        <path d="M24 22l8 5 7-10" stroke="#70513b" fill="none" stroke-width="2.3"/>
        <circle cx="32" cy="27" r="2.3" fill="#a65d35"/>
      </symbol>
      <symbol id="paw-art" viewBox="0 0 64 64">
        <g fill="currentColor" transform="rotate(-7 32 32)">
          <path d="M16 43c-2-5 3-8 7-13 3-5 9-7 14-2 4 5 12 9 10 15-2 7-10 5-15 4-6-1-13 5-16-4z"/>
          <ellipse cx="16" cy="28" rx="4.5" ry="6.3" transform="rotate(-29 16 28)"/><ellipse cx="26" cy="19" rx="4.4" ry="6.6" transform="rotate(-11 26 19)"/>
          <ellipse cx="38" cy="19" rx="4.4" ry="6.6" transform="rotate(14 38 19)"/><ellipse cx="48" cy="28" rx="4.5" ry="6.3" transform="rotate(29 48 28)"/>
        </g>
      </symbol>
      <symbol id="ice-art" viewBox="0 0 64 64">
        <rect x="2" y="2" width="60" height="61" rx="9" fill="#7ca6b7" stroke="#658a9b"/>
        <rect x="2" y="1" width="60" height="59" rx="9" fill="url(#glaze)" stroke="#668d98" stroke-width="1.2"/>
        <path d="M5 32V11Q5 4 12 4H51" fill="none" stroke="#fffdf5" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M4 32L34 3H45L4 44M25 60L60 25V38L38 60" fill="#e9f6ee" opacity=".55"/>
        <path d="M4 54L19 39M46 21L58 9M5 18L16 6M44 59L57 46" fill="none" stroke="#fffdf1" stroke-width="2" stroke-linecap="round"/>
        <g transform="rotate(12 32 32)" stroke="#53858f" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path id="flake" d="M32 16V48M27 19l5 4 5-4M27 45l5-4 5 4"/>
          <use href="#flake" transform="rotate(60 32 32)"/><use href="#flake" transform="rotate(120 32 32)"/>
        </g>
      </symbol>
      <symbol id="arrow-art" viewBox="0 0 64 64">
        <rect x="3" y="5" width="58" height="56" rx="11" fill="#af6441" stroke="#965a41" stroke-width="1.2"/>
        <rect x="3" y="2" width="58" height="56" rx="11" fill="url(#coral)" stroke="#995134" stroke-width="1.4"/>
        <rect x="7" y="6" width="50" height="48" rx="7" fill="none" stroke="#ffe4b7" stroke-width="1.6" stroke-dasharray="3 3"/>
        <path d="M26 45L26 28L16 28L32 13L48 28L38 28L38 45Z" fill="#fff3d2" stroke="#825943" stroke-linejoin="round" stroke-width="1.7"/>
        <path d="M29 42L29 25L23 25L32 17" stroke="#ffffff" stroke-width="1.5" fill="none"/>
      </symbol>
      <symbol id="warning-art" viewBox="0 0 64 64">
        <path d="M12 48L29 14Q32 7 36 15L52 47Q55 54 48 54L16 54Q9 54 12 48Z" fill="#bd5b42" stroke="#fff8e6" stroke-width="3"/>
        <path d="M32 25v12m0 7v1" stroke="#fff9dd" fill="none" stroke-width="5" stroke-linecap="round"/>
      </symbol>
    </defs>`;

  // Outer walls occupy non-playable cells. The grid and pointer coordinates
  // stay in the same units for full-size rooms, previews and replay.
  window.CatRoom = (width,height,theme) => {
    const w=width-128, h=height-128, mid=width/2;
    const shelf = {garden:'bell',attic:'books',ribbon:'wool',frost:'wool',moon:'books'}[theme] || 'wool';
    return `<rect x="48" y="-8" width="${w+32}" height="${h+95}" rx="11" fill="#8b593a" stroke="#724829" stroke-width="1.5"/>
      <rect x="48" y="-12" width="${w+32}" height="${h+94}" rx="10" fill="url(#wood)" stroke="#99633d" stroke-width="1.7"/>
      <rect x="52" y="-8" width="${w+24}" height="${h+84}" rx="7" fill="none" stroke="#ffedc6" stroke-width="1.6" opacity=".8"/>
      <rect x="59" y="-2" width="${w+10}" height="${h+71}" rx="4" fill="url(#wainscot)" stroke="#966340" stroke-width="1.7"/>
      <rect x="60" y="-1" width="${w+8}" height="62" fill="url(#trim)"/>
      <rect x="61" y="55" width="${w+6}" height="10" rx="2" fill="url(#wood)" stroke="#935d37" stroke-width="1.3"/>
      <rect x="64" y="64" width="${w}" height="${h}" fill="url(#floor)"/>
      <path d="M64 64h${w}v${h}H64z" fill="none" stroke="#976c45" stroke-width="2"/>
      <path d="M65 65h${w-2}v7H70v${h-8}H65Z" fill="#7c472d" opacity=".14"/>
      <path d="M${mid-45} 65l-114 ${h*.85}h99L${mid-1} 65ZM${mid+3} 65l-61 ${h*.85}h91L${mid+47} 65Z" fill="url(#sunbeam)"/>
      <svg class="window" x="${mid-58}" y="-9" width="116" height="75" viewBox="0 0 64 64" preserveAspectRatio="none"><use href="#window-art" width="64" height="64"/></svg>
      <use href="#clock-art" x="${mid-w*.34-22}" y="7" width="45" height="46"/>
      <use href="#${shelf}-art" x="${mid+w*.34-22}" y="4" width="44" height="44"/>
      <rect x="${mid+w*.34-30}" y="44" width="60" height="5" rx="2" fill="url(#wood)" stroke="#85583a"/>
      <path d="M65 ${height-53}h${w-2}M54 8v${h+50}M${width-54} 8v${h+50}" fill="none" stroke="#a96540" opacity=".51"/>
      ${[58,width-58].map(x=>[-3,height-55].map(y=>`<circle cx="${x}" cy="${y}" r="2.2" fill="#936039"/><circle cx="${x}" cy="${y-1}" r=".9" fill="#f2c78a"/>`).join('')).join('')}`;
  };
})();
