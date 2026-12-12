(function(root){
 'use strict';
 const paths={
 seed:'<path fill="#d6ae70" d="M21 43C8 24 23 12 43 13c2 22-3 39-22 30Z"/><path fill="#b8a374" stroke="none" d="M21 43Q11 28 38 17Q22 29 29 44Z"/><path d="M20 44 39 19m-9 12-7-4m7 5 7 2"/><path d="m20 31 3-5m-2 9 3-4m10 5 4-4" stroke="#958764" stroke-width=".7"/>',
 leaf:'<path fill="#adc478" d="M13 41C8 22 29 12 49 10c0 18-4 38-28 38Z"/><path fill="#8ca761" stroke="none" d="M42 17C40 32 33 42 18 45l4 3c16 1 24-9 27-38Z"/><path d="M20 33l3-4m1 14 5-5m8 3 5-6M28 21l6-3" stroke="#668152" stroke-width="1"/><path d="m13 51 31-34M25 37l-3-13m10 5 11-2m-10 3 2 9"/><path d="M17 33l3-9m1 13 2-4m19 1-4 6" stroke="#7b976e" stroke-width=".75"/>',
 flower:'<path d="M31 57V31m0 15q-16-14-18-3 6 10 18 3m0 6q16-15 18-6-6 9-18 6" fill="#b2c49c"/><path fill="#d8b8a7" d="M26 23C6 22 13 6 24 12c-1-17 19-14 16-1 16-6 20 13 6 16 12 12-5 23-12 8-9 15-23 3-8-12Z"/><circle cx="33" cy="23" r="7" fill="#e6cf90"/>',
 mushroom:'<path fill="#e8ddbd" d="m27 30-4 24q10 7 20-1l-8-24Z"/><path fill="#bda49b" d="M9 32C13 5 45-3 55 32q-25 8-46 0Z"/><path d="M15 30q19-9 34 0m-25 6 2 13m8-12 2 9"/><g fill="#f5ebd2" stroke="none"><circle cx="23" cy="20" r="3"/><circle cx="35" cy="13" r="3"/><circle cx="43" cy="24" r="4"/></g>',
 bee:'<path fill="#dce5e0" d="M28 28C9 29 7 8 21 12q12 2 7 16Zm7 0C31 11 48 7 51 17q1 12-16 11Z"/><path fill="#e1c68e" d="M14 34q2-15 20-8 24 8 13 22-22 9-33-14Z"/><path d="m24 26-5 17m15-15-6 20m15-16-6 18m-24-18-6-6m10 4-2-8m35 24 6 5"/><circle cx="17" cy="33" r="1.5" fill="#536249"/>',
 dew:'<path fill="#94c7d2" d="M32 6C26 20 12 31 13 42c2 22 37 21 39 0C52 28 39 20 32 6Z"/><path d="M21 35q-6 14 7 17m8-34 8 11" stroke="#f8f8e9" stroke-width="3"/>',
 sun:'<circle cx="32" cy="32" r="15" fill="#dfc68c"/><path d="M32 4v7m0 42v7M4 32h8m41 0h7M11 11l6 6m30 30 6 6M11 53l6-6m30-30 6-6"/><path d="M22 34q9 10 19-1"/>',
 moon:'<path fill="#d6c99e" d="M43 9C10-1-2 46 27 55q19 7 29-13C27 50 16 23 43 9Z"/><path d="m15 35 3 9m6 5 5 2"/><path fill="#eee2b7" d="m48 11 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>',
 star:'<path fill="#ddcda3" d="m32 4 8 18 20 3-15 14 4 21-18-11-18 10 4-20L2 24l21-3Z"/><path d="M32 12v20L13 27m19 5 12 17m-12-17 15-4" stroke="#ad9e7b"/>',
 cloud:'<path fill="#c8d8d7" d="M13 46C-3 42 4 24 18 28 16 7 45 7 47 29c15-5 23 18 5 19Z"/><path d="M16 40h26m-19-9q2-12 12-8m-20 30h10m10 3h13"/>',
 bell:'<path fill="#ecb852" d="M11 45q11-6 9-22 1-18 20-12 8 4 6 15-1 14 9 21Z"/><path fill="#b59d72" stroke="none" d="M34 12q14 6 10 24l7 10-11-1q-4-7-2-16 1-10-4-17Z"/><path d="M9 49q25 8 47 0M29 10q-1-10 7-5l1 6m-9 41q2 13 10 0m-12-23-3 9"/><path d="M19 42q14 5 29 2m-24-1 2-2m13 4 2-2" stroke="#9c8457" stroke-width=".65"/>',
 key:'<path fill="#d6bd8e" d="M29 27a13 13 0 1 0-9 7L41 56l8-8-6-6 5-5-6-6-6 5Z"/><circle cx="17" cy="18" r="5" fill="#f6f1dd"/><path d="m28 33 13 13"/>',
 lantern:'<path d="M22 14Q16 0 32 2q15 0 10 12"/><path fill="#dfbc93" d="m17 14 29 1 5 30-10 11-23-1L11 44Z"/><path fill="#f1dda8" d="m24 17 13 1 2 33-14-1Z"/><path d="M15 20h32M13 43h37M20 56h21m-9 1v6M17 14h29"/>',
 thread:'<ellipse cx="32" cy="30" rx="23" ry="23" fill="#c2c8ae"/><path d="M13 19q26-11 39 15M12 25q24-10 40 13M11 31q19-5 39 13M17 13q-2 28 24 38M23 9q-4 29 22 38M31 9q-3 25 20 32m-32 9q-5 17 10 13t24-3"/>',
 book:'<path fill="#b6c4ba" d="m12 10 37-5 3 45-36 7-5-2Z"/><path fill="#f0e5cb" d="m16 14 30-5 3 36-32 6Z"/><path d="m11 13 3 37q0 7 4 7m3-35 18-3m-17 9 14-3m-14 10 19-4m-24 21 32-5"/><path fill="#c2a78d" d="m35 10 5-1 1 20-4-3-3 4Z"/>',
 mirror:'<path fill="#b9af98" d="m26 44-3 15h17l-5-15Z"/><ellipse cx="31" cy="27" rx="22" ry="24" fill="#d5c6a5"/><ellipse cx="31" cy="26" rx="16" ry="18" fill="#c2d2d3"/><path d="m20 28 19-13m-12 22 15-10" stroke="#edf2e9" stroke-width="3"/>',
 crane:'<path fill="#ded8c5" d="m7 13 23 19L53 5 45 35l13 9-21-3-14 13 1-18L4 33l14-4Z"/><path d="m18 29 12 3 7 9m-13-5 6-4 15 3m-8 6 16 3M30 32 53 5"/><circle cx="47" cy="37" r="1" fill="#5a6750"/>',
 spiral:'<path d="M49 49C17 73-6 38 13 15c20-25 51 2 38 24-11 19-35 1-26-10 7-10 21 1 11 9" stroke="#9fae98" stroke-width="10"/><path d="M49 49C17 73-6 38 13 15c20-25 51 2 38 24-11 19-35 1-26-10 7-10 21 1 11 9" fill="none"/>',
 rainbow:'<path d="M8 49C7-6 57-6 56 49" stroke="#c9a69b" stroke-width="9"/><path d="M15 49C14 5 50 5 49 49" stroke="#dac996" stroke-width="7"/><path d="M22 49c-1-33 22-33 20 0" stroke="#a8bdab" stroke-width="6"/><path d="M4 51h22m13 0h21"/>',
 stone:'<path fill="#c8cbc1" d="m8 42 6-18 20-9 20 15 3 16-18 9-24-3Z"/><path d="m14 25 18 6 22-1M32 31l7 24m-17-11 7 2m5-24 10 3" stroke="#9da493"/>'
 };
 const glyphs={garden:'❧',prism:'◇',thimble:'⌒',amulet:'✧',abacus:'▦',ribbon:'≋',lens:'⊙',echo:'◎',spool:'⋈',hinge:'⊞',clip:'∩',magnet:'∪',inkwell:'▣',compass:'✥',clock:'◷',seal:'✿',purse:'⌑',eraser:'▱'};
 function svg(id){return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" fill="none" stroke="#685941" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(paths[id]||paths.seed)+'</svg>';}
 root.CharmArt={svg,glyphs};
})(typeof globalThis!=='undefined'?globalThis:this);
