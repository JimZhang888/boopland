/* Hand-painted tin toys. A scarf, wheel frame and plate identify the team. */
(function () {
 'use strict';
 const faces={
 duck:`<path d="M20 61Q8 48 8 39Q18 45 29 45Q22 22 45 16Q73 9 77 34Q80 42 74 51C82 67 67 79 45 78Q24 77 20 61" fill="url(#sun)"/>
 <path d="M55 16Q49 7 38 9L42 15L33 14Q34 19 39 20" fill="#f6c357"/>
 <path d="M69 41Q82 36 91 40Q96 46 81 49Q70 50 69 41" fill="#e99044"/>
 <path d="M73 45Q84 45 89 43M32 29Q37 20 47 21" stroke="#fff4cc" stroke-width="2"/>
 <ellipse cx="61" cy="33" rx="3.1" ry="4.2" fill="#493c31"/><circle cx="62" cy="31" r="1.3" stroke="none" fill="white"/>
 <path d="M53 25Q58 22 62 25" fill="none"/><ellipse cx="52" cy="42" rx="7" ry="4" stroke="none" fill="#ec945a"/>
 <path d="M36 50Q51 59 73 49L74 55Q56 65 37 55L24 58L29 53L22 48Z" fill="currentColor"/>
 <path d="M54 61Q45 52 25 59Q28 71 43 71Q55 71 54 61" fill="#ffde86"/><path d="M31 64l6 3M38 62l6 3" stroke="#bd843c" fill="none"/>`,
 frog:`<path d="M23 72Q19 60 28 48C9 33 24 8 40 15Q49 19 49 25L59 25Q63 8 76 16C91 22 83 36 83 36Q95 53 72 59L76 72Z" fill="#a4c789"/>
 <path d="M29 49Q54 42 84 42Q86 55 65 57L67 70H40L43 56Z" fill="#f9ecbd"/>
 <g fill="#fff8da"><circle cx="37" cy="28" r="10"/><circle cx="70" cy="28" r="10"/></g>
 <g fill="#53412d"><circle cx="41" cy="28" r="4"/><circle cx="74" cy="28" r="4"/></g>
 <path d="M45 43Q55 51 71 42" fill="none"/><path d="M28 43h8M76 42h5" stroke="#db8b74" stroke-width="5"/>
 <path d="M26 51Q49 62 77 54L76 62Q47 71 24 57L15 63L16 56L10 50Z" fill="currentColor"/>
 <path d="M36 74C16 73 16 54 29 57Q36 61 34 69L45 72ZM70 61L72 70L82 74H62L63 63" fill="#9dbf80"/>`,
 crab:`<path d="M21 54L12 42C0 43 -2 23 9 20L15 32L22 20Q34 29 23 40L32 46ZM74 48L82 39Q71 30 82 18L88 29L94 17Q105 35 91 41L83 55" fill="#e68f6c"/>
 <path d="M20 53Q17 33 51 32Q82 30 84 52Q85 73 62 72H37Q18 70 20 53" fill="#f39a6d"/>
 <g fill="#fff2d5"><circle cx="40" cy="26" r="10"/><circle cx="68" cy="26" r="10"/></g>
 <g fill="#50372c"><circle cx="43" cy="26" r="4"/><circle cx="71" cy="26" r="4"/></g>
 <path d="M49 46Q54 52 61 45" fill="none"/><path d="M30 44h7M70 44h5" stroke="#cd675e" stroke-width="5"/>
 <path d="M21 52Q52 66 84 51L81 60Q56 72 19 59L8 63L10 57L5 52Z" fill="currentColor"/>`,
 bear:`<g fill="#bd875f"><circle cx="28" cy="24" r="15"/><circle cx="74" cy="24" r="15"/><path d="M20 74Q10 57 17 49Q10 14 49 15Q88 11 84 49Q93 66 77 74Z"/></g>
 <path d="M40 47C42 28 76 33 78 45S45 65 40 47" fill="#ffddb0"/>
 <path d="M38 34v2M72 33v2" stroke-width="6"/>
 <path d="M57 42Q53 37 65 39Q69 42 61 45V49L55 51L61 49L66 51" fill="#3e3933"/>
 <path d="M19 52Q45 66 83 53L83 63Q40 75 16 59L7 62L10 55L4 49Z" fill="currentColor"/>
 <path d="M24 64Q31 55 42 67L40 76H23" fill="#d5a178"/>`,
 fox:`<path d="M36 71Q16 55 23 39L14 8Q30 9 44 22Q56 19 62 22L84 6L81 36L92 49Q86 57 75 58L76 72Z" fill="#dd8550"/>
 <path d="M28 27L21 15L36 25M69 24L79 15L76 29M20 40Q42 37 60 48Q70 38 83 35L93 48Q56 71 20 40" fill="#fff1d3"/>
 <path d="M59 46Q65 45 68 47L64 52Z" fill="#533d2a"/>
 <path d="M45 35L46 36M72 33v2" stroke-width="5"/>
 <path d="M35 61Q15 76 10 42Q-8 72 27 75L40 73" fill="#de8350"/>
 <path d="M10 42L17 59L7 56L5 62Z" fill="#ffefd8"/>
 <path d="M28 49Q51 62 79 53L78 61Q47 72 27 57L16 57L21 51L15 44Z" fill="currentColor"/>`
 };
 const key=`<g id="key" fill="#e5b354"><path d="M-2 -4H2L3 19H-3Z"/>
 <path fill-rule="evenodd" d="M0 -5C-11 -20 -25 5 -10 7Q-4 8 0 4C13 16 24 -6 10 -9Q4 -10 0 -5Z M-5 -1a4 4 0 1 0 0 1Z M13 -1a4 4 0 1 0 0 1Z"/>
 <path d="M-13 -6l3 -1M8 -7l3 1" stroke="#fff3ae" stroke-width="1.3"/></g>`;
 const tire=`<g id="wheel"><circle r="10" fill="#71634e"/><circle r="6.3" fill="#efdbaa"/><circle r="2.2" fill="#ac854f"/></g>`;
 const symbols=Object.entries(faces).map(([id,face])=>`<g id="${id}" stroke="#6d5038" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
 <g transform="translate(17 20) rotate(-29) scale(.76)"><use href="#key"/></g>
 ${face}
 <path d="M21 70Q31 73 78 70C91 70 92 80 78 82H20C9 82 8 69 21 70" fill="currentColor"/>
 <path d="M39 75L60 75" stroke="#ebe7c7" stroke-width="1.6"/>
 <use href="#wheel" x="30" y="82"/><use href="#wheel" x="70" y="82"/>
 </g>`).join('');
 const defs=`<linearGradient id="sun" x2="25%" y2="100%"><stop stop-color="#ffed9f"/><stop offset="1" stop-color="#f1b248"/></linearGradient>
 ${key}${tire}${symbols}
 <g id="flag" stroke="#765033" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
 <path fill="#deb064" d="M20 90L25 13L29 13L25 90Z"/>
 <path d="M28 16Q42 7 58 16T89 15L76 34L86 48Q74 56 56 47T26 49Z" fill="#e88c37"/>
 <path d="M32 20Q45 13 58 21T80 22" fill="none" stroke="#f9ca65"/>
 <path d="M56 19L60 29L70 34L59 36L54 45L51 34L41 28L51 28Z" fill="#ffffdb" stroke="none"/>
 <circle cx="27" cy="12" r="5" fill="#ffcc58"/></g>
 <g id="block" stroke="#8a774e" stroke-width="2.2" stroke-linejoin="round"><path d="M14 28L27 13L84 15L83 73L70 87L15 84Z" fill="#e0bc80"/><path d="M14 28L70 29L84 15L27 13Z" fill="#f5dfaa"/><path d="M70 29L70 87L83 73L84 15Z" fill="#bd9966"/><path d="M26 38L59 73M26 73L59 38" stroke-width="6" stroke="#b68b55" stroke-linecap="round"/></g>`;
 window.Tin={defs,colors:['#4386a1','#cc6651'],icon:(name,side=0)=>`<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#${name}" color="${side?'#cc6651':'#4386a1'}"/></svg>`};
})();
