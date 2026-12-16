(function () {
  'use strict';

  // Columns and rows correspond to the six drawings on the transparent atlas.
  function piece(name, column, row) {
    return `<symbol id="${name}-art" viewBox="${column * 64} ${row * 64} 64 64"><use href="#room-pieces"/></symbol>`;
  }

  window.CatSokobanArt = `
    <defs>
      <image id="room-pieces" href="./art/room-pieces.webp" width="192" height="128"/>
      <symbol id="cat-art" viewBox="0 0 64 64"><image href="./art/kitten.webp" x="1" y="1" width="62" height="62"/></symbol>
      ${piece('crate', 1, 0)}
      ${piece('wall', 2, 0)}
      ${piece('books', 0, 1)}
      ${piece('plant', 1, 1)}
      ${piece('day-window', 2, 1)}

      <pattern id="floor" width="128" height="128" patternUnits="userSpaceOnUse">
        <rect width="128" height="128" fill="var(--floor)"/>
        <path d="M0 0h64v64H0zm64 64h64v64H64z" fill="#fffae9" opacity=".24"/>
        <g fill="none" stroke-linecap="round">
          <path d="M.6 .6h127M.6 64.5h127M.6 0v128M64.5 0v128" stroke="#a88663" opacity=".53" stroke-width="1.2"/>
          <path d="M2 2h124M2 66h124M2 2v124m64-124v124" stroke="#fff9df" opacity=".7"/>
          <path d="M7 15q13-2 25 0t21-.3M18 18q8-1 15 0M9 47q12 1 17-1t17 0m3 1 9-.5M70 34q15-3 25-.5t23 0M95 37q10 1 17 0M75 12h13m15 44 12-.6M5 80q14 1 20-1t19 .4m-25 2 8-.8M28 111q17 1 29-.8M72 86q10-2 18-.6t26 .3M77 115q16-1 26 .6m4-1 12-.8" stroke="#b69067" opacity=".37" stroke-width=".8"/>
          <path d="M12 48q4-2 8 0-4 2-8 0m91 37q3-1.5 6 0-3 1.5-6 0" stroke="#ab8964" opacity=".3" stroke-width=".7"/>
        </g>
      </pattern>
      <pattern id="wallpaper" width="32" height="36" patternUnits="userSpaceOnUse">
        <rect width="32" height="36" fill="var(--wall)"/>
        <path d="M1 0v36m2-36v36" fill="none" stroke="#fffdf1" stroke-width=".8" opacity=".32"/>
        <g stroke="#586950" stroke-width=".8" opacity=".29" fill="none" stroke-linecap="round">
          <path d="M15 23q2-6 1-12m0 8q-6-.6-5-5 5 .4 5 5zm.5-4q.2-5 5-5-.1 4-5 5z"/>
        </g>
      </pattern>
      <pattern id="wood-trim" width="172" height="44" patternUnits="userSpaceOnUse">
        <rect width="172" height="44" fill="var(--skirting)"/>
        <g fill="none" stroke="#8b7055" stroke-width=".8" stroke-linecap="round" opacity=".35">
          <path d="M-8 12q26 1 42-1t34 1q12 2 29 0t35 0m7-.5 30 1M8 31q20-2 36-.6t34 0m29 1.5q19-2 37-.4m8 1 12-.5M46 6l16-.6m67 15q13-2 27-1"/>
          <path d="M62 12q8-3 16 .3-7 2-16-.3z"/>
        </g>
      </pattern>
      <symbol id="paw-art" viewBox="0 0 64 64">
        <g fill="currentColor" transform="rotate(-7 32 32)">
          <path d="M16 43c-2-5 3-8 7-13 3-5 9-7 14-2 4 5 12 9 10 15-2 7-10 5-15 4-6-1-13 5-16-4z"/>
          <ellipse cx="16" cy="28" rx="4.5" ry="6.3" transform="rotate(-29 16 28)"/><ellipse cx="26" cy="19" rx="4.4" ry="6.6" transform="rotate(-11 26 19)"/>
          <ellipse cx="38" cy="19" rx="4.4" ry="6.6" transform="rotate(14 38 19)"/><ellipse cx="48" cy="28" rx="4.5" ry="6.3" transform="rotate(29 48 28)"/>
        </g>
      </symbol>
      <symbol id="ice-art" viewBox="0 0 64 64">
        <path d="M2 6Q3 1 8 2L57 1Q63 2 62 9L63 56Q62 63 56 62L6 63Q1 62 2 57Z" fill="#b3d6da" stroke="#7d9fa4" stroke-width="1.4"/>
        <path d="M4 32L34 3H45L4 44M25 60L60 25V38L38 60" fill="#e9f6ee" opacity=".55"/>
        <path d="M4 54L19 39M46 21L58 9M5 18L16 6M44 59L57 46" fill="none" stroke="#fffdf1" stroke-width="2" stroke-linecap="round"/>
        <g transform="rotate(12 32 32)" stroke="#53858f" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path id="flake" d="M32 16V48M27 19l5 4 5-4M27 45l5-4 5 4"/>
          <use href="#flake" transform="rotate(60 32 32)"/><use href="#flake" transform="rotate(120 32 32)"/>
        </g>
      </symbol>
      <symbol id="arrow-art" viewBox="0 0 64 64">
        <path d="M5 7Q33 5 59 7L58 59Q32 60 5 58Z" fill="#b37e60" stroke="#926756"/>
        <path d="M5 5Q32 3 59 5L58 54Q32 56 5 54Z" fill="#d89d80" stroke="#966652" stroke-width="1.5"/>
        <path d="M9 9L55 8L54 51H9Z" fill="none" stroke="#ffe3bd" stroke-width="1.4" stroke-dasharray="3 3"/>
        <path d="M26 45L26 28L16 28L32 13L48 28L38 28L38 45Z" fill="#fff3d2" stroke="#825943" stroke-linejoin="round" stroke-width="1.7"/>
        <path d="M29 42L29 25L23 25L32 17" stroke="#ffffff" stroke-width="1.5" fill="none"/>
      </symbol>
      <symbol id="warning-art" viewBox="0 0 64 64">
        <path d="M12 48L29 14Q32 7 36 15L52 47Q55 54 48 54L16 54Q9 54 12 48Z" fill="#bd5b42" stroke="#fff8e6" stroke-width="3"/>
        <path d="M32 25v12m0 7v1" stroke="#fff9dd" fill="none" stroke-width="5" stroke-linecap="round"/>
      </symbol>
      <symbol id="goal-art" viewBox="0 0 64 64">
        <path d="M7 12l-3 1m3 4-3 1m3 4-3 1m3 4-3 1m3 4-3 1m3 4-3 1m3 4-3 1m3 4-3 1m3 4-3 1m53-40 3 1m-3 4 3 1m-3 4 3 1m-3 4 3 1m-3 4 3 1m-3 4 3 1m-3 4 3 1m-3 4 3 1m-3 4 3 1" stroke="#7e8965" stroke-linecap="round" stroke-width="2"/>
        <path d="M7 10q24-1 50 .3L56.5 53q-24 1.5-49 .4z" fill="#98b580" stroke="#697d5c" stroke-width="1.3"/>
        <path d="M10 13.5q23-1 43.5 0l-.2 36.5q-20 .8-43 .5z" fill="none" stroke="#f8f2d5" stroke-width="1.5" stroke-dasharray="3 2.4"/>
        <use href="#paw-art" x="8" y="9" width="48" height="46" color="#fff3ce"/>
      </symbol>
      <symbol id="tunnel-art" viewBox="0 0 64 64">
        <path d="M3 60V28C3 13 16 4 32 4s29 9 29 24v32z" fill="#b4c4b6" stroke="#627c73" stroke-width="1.6"/>
        <path d="M10 59V29q0-18 22-19t22 19v30" fill="#849b94" stroke="#536c64" stroke-width="1.4"/>
        <path d="M15 56V30q0-14 17-15t17 15v26" fill="#d5dfce" stroke="#6f897f" stroke-width="1"/>
        <path d="M21 25l1-6 7 5q4-1 7 0l6-5 1 8q4 13-11 13T21 25" fill="#7d9b8d" stroke="#607c70"/>
        <path d="M24 48h16m-4-4 4 4-4 4m-8-8-4 4 4 4" fill="none" stroke="#4e6c60" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M4 60q26-1 56 0" fill="none" stroke="#626e5a" stroke-width="2"/>
      </symbol>
      <symbol id="bell-art" viewBox="0 0 64 64">
        <ellipse cx="32" cy="36" rx="25" ry="22" fill="#b59c6f" stroke="#856f49" stroke-width="1.4"/>
        <ellipse cx="32" cy="32" rx="25" ry="21" fill="#efdcac" stroke="#9b8154" stroke-width="1.3"/>
        <ellipse cx="32" cy="32" rx="21.2" ry="17.6" fill="none" stroke="#ae925e" stroke-dasharray="2.5 2"/>
        <g stroke="#876738" stroke-linejoin="round" stroke-width="1.4">
          <path d="M21 36q4-3 5-12 1-6 6-6t6 6q0 8 5 12l-.5 2-21 .4z" fill="#ceb076"/>
          <path d="M29 40q3 7 7 0" fill="#a8874b"/><circle cx="32" cy="16.5" r="2" fill="#ebd196"/>
        </g>
        <path d="M28 27q0-5 3-6m-13 4-3-2m31 2 3-2" fill="none" stroke="#fff6d3" stroke-width="1.6" stroke-linecap="round"/>
      </symbol>
      <symbol id="gate-art" viewBox="0 0 64 64">
        <g fill="#ad8560" stroke="#785f48" stroke-width="1.2"><path d="M5 58V9l3-4 3 4v49zM53 58V9l3-4 3 4v49z"/></g>
        <g style="opacity:var(--gate-opacity,1)" stroke-linejoin="round">
          <g fill="#d2ad7f" stroke="#90714f"><path d="M13 53V17l3-5 3 5v36zm10 0V15l3-5 3 5v38zm11 0V15l3-5 3 5v38zm11 0V17l3-5 3 5v36z"/>
          <path d="M10 23h44v4l-44 .5zm0 20 44-.5v4l-44 .5z" fill="#c1976b"/></g>
          <circle cx="33" cy="33" r="7.5" fill="#f3dfac" stroke="#9c8052"/><path d="M29 35q2-2 2-5 2-4 4 0 0 3 2 5zm3 2h2" fill="#b5965f" stroke="#8e764d" stroke-width=".8"/>
        </g>
        <path style="display:var(--gate-mark,none)" d="M23 35l6 6 13-16" fill="none" stroke="#54795e" stroke-width="3" stroke-linecap="round"/>
      </symbol>
      <symbol id="window-art" viewBox="0 0 100 64">
        <g transform="scale(1.5625 1)" style="display:var(--day,block)"><use href="#day-window-art" width="64" height="64"/></g>
        <g style="display:var(--night,none)">
          <path d="M15 6l70-.5v50l-71 1z" fill="#baa488" stroke="#756854" stroke-width="1.4"/>
          <path d="M20 10h60v40H20z" fill="#8294a6"/><path d="M20 41q14-10 29-2t31-4v15H20" fill="#718b87"/>
          <path d="M65 14a8 8 0 1 0 9 11q-12 .5-9-11" fill="#fff1bf"/>
          <path d="M33 16v5m-2.5-2.5h5m21 9v3m-1.5-1.5h3" stroke="#fff1bf"/>
          <path d="M50 10v41M20 32h60" stroke="#dfccb0" stroke-width="2.8"/>
          <path d="M10 5q4 20 8 27l-7 18 13-2 1-14Q17 16 24 5zm80 0q-4 20-8 27l7 18-13-2-1-14q8-18 1-29z" fill="#a6a9b8" stroke="#737585"/>
          <path d="M11 55q36-1 78 0v5H11z" fill="#b39c80" stroke="#776e5d"/>
        </g>
      </symbol>
      <symbol id="clock-art" viewBox="0 0 48 48">
        <circle cx="24" cy="25" r="17.4" fill="#a79370" stroke="#75694f" stroke-width="1.2"/>
        <circle cx="24" cy="24" r="14.5" fill="#f6ebc9" stroke="#ad9779"/>
        <path d="M24 11v2m12 11h-2m-10 12v-2m-12-10h2" stroke="#8c8067" stroke-linecap="round"/>
        <path d="M18 20l6 4 5-8" stroke="#786d55" fill="none" stroke-width="1.6" stroke-linecap="round"/><circle cx="24" cy="24" r="1.3" fill="#786d55"/>
      </symbol>
    </defs>`;
})();
