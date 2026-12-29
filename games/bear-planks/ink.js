/* All pieces share the same pencil palette, both in play and on the cover. */
const Ink=(()=>{
  const defs=`<defs>
    <radialGradient id="fur" cx="66%" cy="28%" r="76%"><stop stop-color="#ffd493"/><stop offset=".76" stop-color="#dfa062"/><stop offset="1" stop-color="#c38952"/></radialGradient>
    <linearGradient id="log" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffe3a1"/><stop offset="1" stop-color="#ecaf6b"/></linearGradient>
    <radialGradient id="blush"><stop stop-color="#f68973"/><stop offset="1" stop-color="#f68973" stop-opacity="0"/></radialGradient>
    <linearGradient id="wash" x1="0" y1="0" x2="1" y2=".1"><stop stop-color="#cbe2d6"/><stop offset=".6" stop-color="#d7eae2"/><stop offset="1" stop-color="#bddfd9"/></linearGradient>
    <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".59" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
  </defs>`;
  // The origin of the cub is between its feet.
  function bear(hold=false){
    return `<g stroke="#794f37" stroke-width="1.42" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="-1" cy="1" rx="32" ry="5" fill="#654e38" opacity=".18" stroke="none"/>
    <path d="M-27-23Q-42-32-40-19T-25-11" fill="url(#fur)"/>
    <path d="M-22-53Q-36-29-29-13C-32-7-33-2-26-1Q-14 4-11-4L5-4Q8 2 21 0C27-1 27-8 23-11Q29-30 17-47Z" fill="url(#fur)"/>
    <path d="M-13-9Q-19-31 0-37Q17-35 15-9Q5-4-13-9" fill="#fff0ce" stroke="none"/>
    <path d="M-24-1q-1-4 1-5m4 6v-5M16 0l-1-5M20-1v-4M6-4q1-4 5-5M-11-4q-2-4-5-5" fill="none" stroke-width="1"/>
    <path d="M-24-50Q-50-55-54-43L-46-43Q-53-39-50-32Q-38-32-23-45" fill="#d66646"/>
    <path d="M-28-55Q-14-42 22-50Q27-41 11-38Q4-31-7-32Q-20-37-30-41Z" fill="#e77952"/>
    <path d="M-27-44Q-10-39 15-43M-46-40l11-4" fill="none" stroke="#ae4b34"/>
    <path d="M-19-39Q-9-34-4-35L10-41" stroke="#ffd3ab" stroke-dasharray="2 3" stroke-width="1" fill="none"/>
    <g fill="url(#fur)">
      <path d="M-33-81Q-48-91-37-104Q-22-115-13-94"/>
      <path d="M16-94Q22-113 37-105Q50-96 36-80"/>
      <path d="M-32-82Q-39-91-33-97T-20-92M23-92Q29-103 36-97Q42-89 33-85" fill="#d48864" stroke-width="1"/>
      <path d="M-40-68Q-36-92-10-96L-13-99Q-7-100-1-97L-1-101L7-97Q33-96 40-74Q45-70 43-66L41-67Q47-50 22-44Q-14-36-35-51Q-44-56-41-63L-44-62Z"/>
    </g>
    <path d="M-37-66Q-35-87-15-93M-14-96l5 2M-28-76l-3 5M-33-60l4 3M-28-56l3 2M33-81l2 4M-17-86l4-3M-13-85l3-2" fill="none" stroke="#aa7049" opacity=".68" stroke-width="1.1"/>
    <path d="M-1-94Q21-96 32-82M-35-102Q-29-106-24-102M24-103q6-4 11 0" fill="none" stroke="#ffe2af" stroke-width="2"/>
    <ellipse cx="-16" cy="-62" rx="13" ry="8" fill="url(#blush)" stroke="none"/>
    <ellipse cx="34" cy="-64" rx="9" ry="6" fill="url(#blush)" stroke="none"/>
    <path d="M-21-61l2-3m2 4 2-4m2 3 2-3M32-63l2-3m1 3 2-3" stroke="#cf7055" stroke-width=".85"/>
    <path d="M-7-76q4-3 8-1m24-2q3-2 7 1" fill="none"/>
    <g fill="#51382d" stroke-width="1"><ellipse cx="-3" cy="-69" rx="3" ry="4"/><ellipse cx="29" cy="-70" rx="2.7" ry="3.6"/></g>
    <path d="M-3-71h.5m31-1h.4" stroke="white"/>
    <path d="M1-58Q3-70 15-69Q28-69 28-59Q27-51 14-51Q1-51 1-58" fill="#fff0cc" stroke="none"/>
    <path d="M11-65Q16-68 20-65Q20-61 16-61Q12-61 11-65" fill="#52372b"/>
    <path d="M16-61v3q-4 4-6 0m6 0q4 4 6-1" fill="none" stroke-width="1.3"/>
    <path d="M-27-34Q-36-30-29-19T-9-20Q-6-27-19-30M20-36Q32-35 32-26Q27-20 20-26" fill="url(#fur)"/>
    ${hold?`<g transform="translate(-24 -25) rotate(-7) scale(.72)">${beam(86,'wood')}</g>
      <path d="M-24-34Q-11-44-7-33Q-5-26-15-25Q-24-24-24-34M20-34Q23-45 33-40Q38-34 30-30T20-34" fill="url(#fur)"/>
      <path d="M-15-26l-1-4m5 2v-4M28-31l-1-3m5 1-1-3" stroke-width="1"/>`:''}
    </g>`;
  }
  function stump(boat=false) {
    return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cy="19" rx="37" ry="15" fill="#568d82" opacity=".24"/>
      <path d="M-37 18q-10 12 22 15 M30 29q17-5 10-13 M7 37l12-2" stroke="#579a97" stroke-width="1.8"/>
      <path d="M-42 23q5 11 21 10 M31 23l8-4" stroke="#fcf8da" stroke-width="3"/>
      <g stroke="${boat?'#326a79':'#815b3e'}" stroke-width="1.95">
      <path d="M-30-1L-29 16Q-26 27 0 27Q28 26 30 15L30 1Z" fill="${boat?'#659dae':'#b77d4b'}"/>
      <path d="M-24 10l1 8m7-6 3 11m6-7v9m11-9-2 5m18-9-1 8m-9-3-1 7" stroke-width="1.5"/>
      <path d="M-30-1Q-28-17-1-17Q28-18 30-3Q32 15 3 16Q-27 17-30-1" fill="${boat?'#e1f0ed':'#f7ce8d'}"/>
      <path d="M-23-3C-20-16 21-16 23-2S-22 14-23 0M-14-1Q-14-8 1-8Q15-8 14-1Q11 6-4 4Q-10 3-6-1Q-3-4 4-2M-20 13l8-7M19-13l-3 5" stroke-width="1.25" opacity=".62"/>
      </g>${boat?'<ellipse rx="30" ry="17" fill="none" stroke="#43829b" stroke-width="6" stroke-dasharray="13 10"/>':''}
    </g>`;
  }
  function beam(w,kind) {
    const weak=kind==='weak', rot=kind==='turn';
    const ink=weak?'#9b4e3f':rot?'#59674b':'#845536';
    return `<g fill="none" stroke="${ink}" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">
      <path d="M0-9L${w}-9V11L${w-3} 15H1Z" fill="${weak?'#b36850':rot?'#829460':'#bd814a'}"/>
      <path d="M0-11Q${w/2}-13 ${w}-11L${w} 10Q${w/2} 9 0 11Z" fill="${weak?'#efae8a':rot?'#b3ca86':'url(#log)'}"/>
      <path d="M5-8H${w-7}M22-4q6-1 14-1" stroke="#fff3cd" stroke-width="1.6"/>
      <path d="M10 5Q${w*.45} 3 ${w-14} 6M${w-10}-6l-13 1m-5 0h-6M12-3q8-4 11 0q-4 4-11 0" stroke-width="1" opacity=".7"/>
      ${Array.from({length:Math.floor(w/100)},(_,i)=>`<path d="M${i*100+91}-11v5m4-5v3" opacity=".7"/>`).join('')}
      ${weak?`<path d="M${w/2-9}-11l8 6-6 3 14 3-9 3 10 6" stroke-width="3.7"/>`:''}
      ${rot?`<path d="M${w/2-8}-7v12q12 8 16-3t-8-8m5-4-5 4 5 5" stroke-width="3"/>`:''}
    </g>`;
  }
  const flag=`<g stroke="#89503a" stroke-width="2.2" stroke-linejoin="round">
    <path d="M-11 0L-13-67" stroke-width="5"/><circle cx="-13" cy="-68" r="5" fill="#f3b657"/>
    <path d="M-12-61Q2-69 14-60T39-58L31-44L40-31Q24-26 13-33Q0-41-12-33Z" fill="#da6749"/>
    <path d="M-8-58Q5-63 14-56T31-52M-8-40Q3-46 15-38" fill="none" stroke="#fac690" stroke-width="1.8" stroke-dasharray="4 4"/>
    <path d="M-3-50l6 6 9-11" stroke="#fff6df" stroke-width="4" fill="none"/>
  </g>`;
  // Move the badges on one-unit planks in the same rotational direction
  // around the cub, leaving extra room for its head on the upper plank.
  function liftOffset(width,px,py,x,y){
    const side=px>width/2?-1:1;
    return x===px?[(y<py?50:-28)*side,0]:[0,(x>px?28:-28)*side];
  }
  return {defs,bear,stump,beam,flag,liftOffset};
})();
if(typeof module!=='undefined') module.exports=Ink;
