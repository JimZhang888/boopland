(function () {
  'use strict';
  window.CatSokobanArt = `
    <defs>
      <pattern id="floor" width="64" height="64" patternUnits="userSpaceOnUse">
        <path d="M0 0h64v64H0z" fill="var(--floor, #eee3cf)"/>
        <path d="M0 0h32v32H0zm32 32h32v32H32z" fill="#fffdf0" opacity=".2"/>
        <path d="M0 32h64M32 0v64M0 63.6h64M63.6 0v64" fill="none" stroke="#a7987d" opacity=".26" stroke-width=".65"/>
        <path d="M4 8h21M6 12h16m16 27h20m-18 5h17M8 51v8m6-20v15m29-49v19m5-15v11" stroke="#ad9c7e" opacity=".2" stroke-width=".7" stroke-linecap="round"/>
      </pattern>
      <symbol id="wall-art" viewBox="0 0 64 64">
        <path d="M4 9h56v48H4z" fill="#887f65" opacity=".1" transform="translate(1 3)"/>
        <path d="M5 6l54 1-1 48-52 1z" fill="var(--wall, #c8d4bf)" stroke="#83917b" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M5 6v9l54 1V7z" fill="#fffef6" opacity=".38"/>
        <path d="M7 17h49M9 51h45M12 21v26m8-26v26m8-26v26m8-26v26m8-26v26m8-26v26" stroke="#71816a" opacity=".25" stroke-width=".8"/>
        <path d="M6 55v5h51v-5" fill="#acb59b" stroke="#83917b" stroke-width=".8"/>
      </symbol>
      <symbol id="plant-art" viewBox="0 0 64 64">
        <ellipse cx="33" cy="57" rx="20" ry="4" fill="#677158" opacity=".12"/>
        <path d="M20 38h26l-4 18q-10 5-18 0z" fill="#d2ad91" stroke="#947e68" stroke-width="1.1"/>
        <path d="M18 36q14-5 30 0l-1 6H20z" fill="#dfc0a6" stroke="#947e68" stroke-width="1"/>
        <path d="M33 39Q34 18 25 9M33 35Q50 20 47 10M32 31Q19 27 14 20" stroke="#6d8568" fill="none" stroke-width="1.6"/>
        <path d="M28 22Q12 22 14 6q17 1 14 16M38 27Q36 9 53 8q3 15-15 19M29 34Q11 39 8 22q15-4 21 12M35 35Q47 20 58 29q-7 15-23 6" fill="#a9be96" stroke="#738966" stroke-width="1"/>
        <path d="M17 10l9 11m22-8-8 12M13 26l12 6m27-2-12 4" fill="none" stroke="#dce3c9" stroke-width=".9"/>
        <g style="display:var(--flowers,none)" fill="#dbb4a9" stroke="#a68e81" stroke-width=".7"><path d="M21 10q-7-6-6 1-8 2-2 6-2 7 5 4 5 7 7 0 8-2 2-7 1-7-6-4z"/><circle cx="19" cy="16" r="2" fill="#ebd79e"/><path d="M48 14q-6-5-5 1-7 2-2 5-2 6 4 4 4 5 6 0 6-2 2-6 0-6-5-4z"/><circle cx="46" cy="19" r="2" fill="#ebd79e"/></g>
      </symbol>
      <symbol id="books-art" viewBox="0 0 64 64">
        <use href="#wall-art" width="64" height="64"/>
        <path d="M10 10h44v35H10z" fill="#b4bba4" stroke="#7c8873" stroke-width="1"/>
        <path d="M14 15h7v25h-7z" fill="#d3a994"/><path d="M23 13h8v27h-8z" fill="#e4d5aa"/><path d="M33 17l7-2 6 24-7 2z" fill="#a6bac0"/><path d="M45 21h6v19h-6z" fill="#c0c49c"/>
        <path d="M15 20h5m4-3h6m5 5 6-2M15 35h5m4 0h6M10 42h44" stroke="#8a8370" fill="none" stroke-width=".8"/>
      </symbol>
      <symbol id="tunnel-art" viewBox="0 0 64 64">
        <path d="M3 4h58v55H3z" fill="var(--wall, #c8d4bf)" stroke="#899582" stroke-width="1"/>
        <path d="M12 58V29C11 6 53 6 52 29v29" fill="#809995" stroke="#637f7c" stroke-width="1.3"/>
        <path d="M18 58V30q0-18 14-18t14 18v28" fill="#d8e4d9" stroke="#afc2b5" stroke-width="1"/>
        <path d="M24 26v-6l6 4h4l6-4v7q3 10-8 10t-8-11" fill="#94b0a4"/>
        <path d="M23 47h18m-4-4 4 4-4 4m-10-8-4 4 4 4" fill="none" stroke="#648778" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M7 7h50M5 60h54" stroke="#edf0df" stroke-width="1.4"/>
      </symbol>
      <symbol id="bell-art" viewBox="0 0 64 64">
        <ellipse cx="32" cy="35" rx="25" ry="23" fill="#ddc38d" stroke="#9f865d" stroke-width="1.3"/>
        <ellipse cx="32" cy="32" rx="21" ry="19" fill="#efe0b1" stroke="#b19a71" stroke-width=".8" stroke-dasharray="2 3"/>
        <path d="M22 37q4-4 4-11a6 6 0 0 1 12 0q0 7 4 11zM29 40q3 5 6 0M32 18v-3" fill="#c5a76b" stroke="#927947" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M17 25l-3-3m33 3 3-3" stroke="#ab8c55" stroke-width="1.2"/>
      </symbol>
      <symbol id="gate-art" viewBox="0 0 64 64">
        <path d="M7 57V8M57 57V8" stroke="#988363" stroke-width="5" stroke-linecap="round"/>
        <g class="gate-leaves" style="opacity:var(--gate-opacity,1)"><path d="M13 14h38v38H13z" fill="#e4d3ae" opacity=".65"/>
        <path d="M17 12v41m10-41v41m10-41v41m10-41v41M10 23h44M10 44h44" stroke="#a98b5a" stroke-width="3" stroke-linecap="round"/>
        <circle cx="33" cy="33" r="8" fill="#f1dfad" stroke="#9d855c"/><path d="M30 34h6l-1-4h-4zm2 2h2" fill="none" stroke="#9d855c" stroke-width="1.2"/></g>
        <path class="gate-open-mark" style="display:var(--gate-mark,none)" d="M23 35l6 6 13-16" fill="none" stroke="#6f906f" stroke-width="3" stroke-linecap="round"/>
      </symbol>
      <symbol id="window-art" viewBox="0 0 140 70">
        <path d="M17 6h106v54H17z" fill="#e4d7ba" stroke="#9e947c" stroke-width="1.4"/>
        <path d="M22 10h96v44H22z" fill="var(--sky, #dce6df)"/>
        <path d="M23 44q18-20 37-5t58-6v21H23" fill="#b9cdb1"/>
        <circle cx="95" cy="24" r="9" fill="#f1ddb0" style="display:var(--day,block)"/>
        <g style="display:var(--night,none)"><path d="M97 14a11 11 0 1 0 9 17q-17 2-9-17" fill="#f1e7bc"/><path d="M38 16v6m-3-3h6m13 6v4m-2-2h4m23-11v4m-2-2h4" stroke="#f5eed2" stroke-width="1"/></g>
        <path d="M70 9v46M21 32h98" stroke="#f7f2df" stroke-width="4"/>
        <path d="M10 8q3 28-2 47l25-4q-13-19-6-43M130 8q-3 28 2 47l-25-4q13-19 6-43" fill="var(--curtain, #e3bfa5)" stroke="#ac9682" stroke-width=".9"/>
        <path d="M14 11q5 20 0 35m7-35q-2 20 4 32m100-32q-5 20 0 35m-7-35q2 20-4 32" stroke="#fff6e4" opacity=".5" fill="none"/>
        <path d="M12 58h116v6H12z" fill="#b9b79e" stroke="#95967f"/>
      </symbol>
      <symbol id="journal-art" viewBox="0 0 240 142">
        <path d="M30 124Q114 132 215 123" fill="none" stroke="#bdc4b0"/>
        <use href="#window-art" x="58" y="2" width="126" height="63"/>
        <path d="M16 120q28-19 61-5t66 7 79-4" fill="none" stroke="#d1c6ab" stroke-dasharray="2 3"/>
        <use href="#plant-art" x="169" y="58" width="63" height="63"/>
        <use href="#crate-art" x="31" y="76" width="53" height="53"/>
        <use href="#cat-art" x="89" y="50" width="83" height="83"/>
        <path d="M30 49q-8-11-12 0t12 13q15-13 8-18t-8 5" fill="#dab4a2" stroke="#b18f7e" stroke-width=".8"/>
        <path d="M181 31l2-5m4 9 5-2" stroke="#b6a374" stroke-linecap="round"/>
      </symbol>
      <symbol id="paw-art" viewBox="0 0 64 64">
        <path d="M20 43c-3-5 3-7 5-12 3-6 10-6 14 0 2 5 9 7 5 12-4 6-9 1-12 2-4-1-9 4-12-2Z" fill="currentColor"/>
        <ellipse cx="19" cy="27" rx="4" ry="6" transform="rotate(-28 19 27)" fill="currentColor"/>
        <ellipse cx="27" cy="20" rx="4" ry="6" transform="rotate(-12 27 20)" fill="currentColor"/>
        <ellipse cx="37" cy="20" rx="4" ry="6" transform="rotate(12 37 20)" fill="currentColor"/>
        <ellipse cx="46" cy="27" rx="4" ry="6" transform="rotate(28 46 27)" fill="currentColor"/>
      </symbol>
      <symbol id="goal-art" viewBox="0 0 64 64">
        <path d="M10 10q20-4 44 0l1 43q-24 5-46 0z" fill="#e1e9cc" stroke="#8e9f77" stroke-width="1.2"/>
        <path d="M13 14h38v36H13z" fill="none" stroke="#a6b58b" stroke-width=".8" stroke-dasharray="2 3"/>
        <use href="#paw-art" x="6" y="5" width="52" height="52" color="#8eaa78"/>
      </symbol>
      <symbol id="crate-art" viewBox="0 0 64 64">
        <ellipse cx="33" cy="58" rx="25" ry="4" fill="#625b3c" opacity=".1"/>
        <path d="M8 10L56 9 58 55 7 56Z" fill="var(--crate-fill, #ddbd8f)" stroke="#897356" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M8 10L15 5 50 5 56 9M9 13L54 12 55 52 11 53" fill="none" stroke="#a88d68" stroke-width=".8"/>
        <path d="M27 10L36 10 37 27 32 24 27 27Z" fill="#f2dfb9" stroke="#aa9472" stroke-width=".7"/>
        <path d="M13 46l7-1m-7 4 10-1M46 18l5 1m-5 3 5 .5" fill="none" stroke="#a78b64" stroke-width=".75"/>
        <use href="#paw-art" x="19" y="24" width="28" height="28" color="#9c7e5a" opacity=".7"/>
      </symbol>
      <symbol id="cat-art" viewBox="0 0 64 64">
        <ellipse cx="32" cy="57" rx="22" ry="4.5" fill="#68634b" opacity=".13"/>
        <path d="M45 47C60 51 61 37 53 35" fill="none" stroke="#907b61" stroke-width="8" stroke-linecap="round"/>
        <path d="M45 47C60 51 61 37 53 35" fill="none" stroke="#d8b786" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M19 35Q11 52 21 56L44 56Q52 51 44 35" fill="#e7c79b" stroke="#88755d" stroke-width="1.3"/>
        <path d="M24 42Q20 48 23 55M39 42Q43 49 40 55" fill="none" stroke="#b0926e" stroke-width="1"/>
        <path d="M24 42q8-4 16 0l-2 11H26z" fill="#fbefd8"/>
        <path d="M20 42q13 8 26-1l-2 7-10-1-7 5-3-7z" fill="#a7bb9c" stroke="#829978" stroke-width=".7"/>
        <path d="M12 23L13 6 26 15Q32 12 38 15L51 7 51 26Q56 42 33 44 10 44 12 23Z" fill="#f0d7ad" stroke="#88755d" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M16 12L17 24 23 18M47 13L40 19 47 23" fill="#d8a597" stroke="#b18e76" stroke-width=".7"/>
        <path d="M28 15L29 21M33 14L33 20M38 16L37 21" stroke="#c5a177" stroke-width="2" stroke-linecap="round"/>
        <ellipse cx="23" cy="29" rx="2" ry="2.7" fill="#4e5144"/><ellipse cx="41" cy="29" rx="2" ry="2.7" fill="#4e5144"/>
        <path d="M29 33L35 33 32 36Z" fill="#bc8c80"/>
        <path d="M32 36q-2 4-5 1m5-1q2 4 5 1" fill="none" stroke="#90765f" stroke-width=".9" stroke-linecap="round"/>
        <path d="M17 33L7 31M17 36L6 37M47 33L57 31M47 36L58 37" stroke="#a58e73" stroke-width=".8" stroke-linecap="round"/>
        <ellipse cx="19" cy="35" rx="4" ry="2" fill="#dca79a" opacity=".5"/><ellipse cx="45" cy="35" rx="4" ry="2" fill="#dca79a" opacity=".5"/>
      </symbol>
    </defs>`;
})();
