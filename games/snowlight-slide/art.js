(function(root){
const defs=`<defs>
<filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="7"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".075"/></feComponentTransfer><feBlend in="SourceGraphic" mode="multiply"/></filter>
<linearGradient id="ice-wash" x1=".18" y1="0" x2=".82" y2="1">
 <stop stop-color="#bedadf"/><stop offset=".38" stop-color="#d9ece8"/><stop offset=".72" stop-color="#d0e6e6"/><stop offset="1" stop-color="#bfdde1"/>
</linearGradient>
<pattern id="ice-lines" width="279" height="241" patternUnits="userSpaceOnUse">
 <g fill="#fffff6" opacity=".25">
  <path d="M17 76Q62 71 217 15Q135 61 17 76M101 198Q147 168 232 159L164 175Z"/>
  <path d="M9 221l74-21-23 9-48 13M187 126l79-16-66 18Z"/>
 </g>
 <g fill="none" stroke-linecap="round">
  <path d="M31 59l24-5m-14 7 35-9m71-14 9-3m51 53 43-12M34 167q19-6 29-7m6-2 5-1m-39 16 16-5M145 220l17-4m8-2 7-2M92 118l15-5m125 33 26-6" stroke="#fffdf6" stroke-width="2.6" opacity=".68"/>
  <path d="M25 65l27-6m167 31 21-6M64 149l20-4m67 77 20-5M180 105l9-3m-5 6 18-6" stroke="#79a7b0" opacity=".47"/>
  <path d="M108 84v10m-4-5h8M223 193v7m-3-3.5h6" stroke="#fffef9" stroke-width="1.8" opacity=".87"/>
 </g>
</pattern>
<radialGradient id="glow"><stop stop-color="#efcb79" stop-opacity=".55"/><stop offset="1" stop-color="#efcb79" stop-opacity="0"/></radialGradient>
<symbol id="pine" viewBox="0 0 80 140"><path d="M41 7C28 29 19 39 14 53L29 50 6 82 24 79 0 114Q40 125 77 112L55 83 70 85 48 51 62 54Z" fill="#b9c9c2" opacity=".6"/><g stroke="#667f78" fill="none" stroke-width="1.4" stroke-linecap="round"><path d="m39 10 2 125M38 25 21 42m18-10 14 12M39 48 13 69m27-10 23 17M40 77 8 103m33-15 28 21M29 38l1-10m-5 14-10-1m32 0 0-10M25 61l-1-10m-3 15-10-1m44 4 0-10M23 93l-2-12m-6 18-9-1m49 3 0-12"/><path opacity=".3" d="m42 14 1 119M39 51 17 71m24 14 26 23"/></g><path d="m20 48 12-5m13 15 12 5M9 111l22-4m14-26 17 5" stroke="#fffef9" stroke-width="6" stroke-linecap="round"/></symbol>
<symbol id="rock" viewBox="0 0 80 80"><ellipse cx="41" cy="62" rx="31" ry="8" fill="#7f9fa4" opacity=".19"/><path d="M9 53 16 30 32 19 55 22 69 42 66 60Q39 69 12 59Z" fill="#879f9d" stroke="#708482" stroke-width="1.4"/><path d="m16 33 17 8 20-15m-20 15 4 20m15-35 5 25 11 8" fill="none" stroke="#788d8b" opacity=".65"/><path d="M11 35Q10 27 22 25Q28 12 43 18Q59 14 62 29L67 36 53 38 44 33 32 39 23 34Z" fill="#fbfcf5" stroke="#c4d1cd" stroke-width="1.2"/><path d="m18 49 7-3m25 10 8-2m-28-3 1 4" stroke="#dce3db" fill="none" stroke-linecap="round"/><path d="m19 55 8-4m-5 7 9-4m21-13 8 3m-8 1 7 3" fill="none" stroke="#6f8586" stroke-width=".8" opacity=".65"/></symbol>
<symbol id="snow" viewBox="0 0 80 80"><path d="M9 25Q22 8 39 14Q61 8 70 28L67 54Q51 69 29 65Q9 66 8 49Z" fill="#fcfcf4" stroke="#aebfb8" stroke-width="1.3" stroke-dasharray="3 3"/><path d="m13 48 8 6 12 1m22-35 8 5" fill="none" stroke="#d5e0d9" stroke-width="2"/><ellipse cx="34" cy="37" rx="3.8" ry="6" fill="#bbc8c2" transform="rotate(-15 34 37)"/><ellipse cx="46" cy="45" rx="3.8" ry="6" fill="#bbc8c2" transform="rotate(-15 46 45)"/></symbol>
<symbol id="cave" viewBox="0 0 80 80"><path d="M9 45Q9 15 39 12Q71 15 71 44L64 62H15Z" fill="#eeece7" stroke="#a4b3b5" stroke-width="1.5"/><ellipse cx="40" cy="46" rx="25" ry="17" fill="#9a9aab" stroke="#747b91" stroke-width="1.6"/><path d="M21 46Q30 31 48 39T48 54Q29 58 29 46Q34 39 44 44" fill="none" stroke="#e0ddeb" stroke-width="2.5" stroke-linecap="round"/><path d="M11 33Q23 11 40 17Q59 12 68 34L55 31 43 34 32 30 22 35Z" fill="#fffef7" stroke="#c5cfcd"/><path d="M34 23h12m-9-3v6m6-6v6" stroke="#777e91" stroke-width="1.5"/></symbol>
<linearGradient id="sunlit" x1=".18" y1=".1" x2=".7" y2=".94">
 <stop stop-color="#fff0ad"/><stop offset=".6" stop-color="#ffce64"/><stop offset="1" stop-color="#eda04a"/>
</linearGradient>
<symbol id="seed" viewBox="0 0 80 80">
 <circle cx="40" cy="39" r="34" fill="url(#glow)"/>
 <ellipse cx="40" cy="60" rx="17" ry="3.3" fill="#8b7a59" opacity=".19"/>
 <path d="M37 19Q40 13 43 19L48 29L60 31Q65 32 61 37L53 45L55 56Q56 62 50 59L40 54L29 59Q23 62 24 55L26 44L18 36Q14 31 21 30L32 29Z" fill="url(#sunlit)" stroke="#a36935" stroke-width="1.65" stroke-linejoin="round"/>
 <g fill="none" stroke-linecap="round">
  <path d="M22 34L34 33L39 22" stroke="#fff9d8" stroke-width="3"/>
  <path d="M29 55L40 49L51 55M51 42l7-7" stroke="#d18939" stroke-width="1.7"/>
  <path d="M48 18l3-6m3 11 7-4M12 43v8m-4-4h8m48-3v6m-3-3h6" stroke="#ac7b43" stroke-width="1.6"/>
 </g>
</symbol>
<symbol id="home" viewBox="0 0 80 80"><ellipse cx="39" cy="65" rx="32" ry="8" fill="#b3c7c7" opacity=".4"/><path d="M16 36 39 18 63 36 61 64Q39 69 18 63Z" fill="#daad78" stroke="#82725d" stroke-width="1.6"/><path d="M20 46q18-2 39 0M20 53q19-1 39 0M21 60q19 1 37-1m-32-15 4-1m21 11 5-1" stroke="#9c8f78" stroke-width="1"/><path d="M52 22v-12h7v19" fill="#a79986" stroke="#7d7d72"/><path d="M8 38 35 13Q40 9 46 15L71 37 65 43 40 24 15 44Z" fill="#fdfcf3" stroke="#aebdb6" stroke-width="1.5"/><path d="m15 40 25-19 25 19" fill="none" stroke="#7c8b87" stroke-width="1"/><path d="M32 66V47Q40 41 48 47V67" fill="#637b7a" stroke="#74847a"/><path d="M27 32h23v13H27Z" fill="#ffd57f" stroke="#897458" stroke-width="1.3"/><path d="M38 33v12m-11-6h23" stroke="#8c8671"/><circle cx="44" cy="56" r="1.4" fill="#e9d9aa"/><path d="m55 4 1-5" stroke="#a8b1a9" opacity=".6"/></symbol>
<symbol id="penguin" viewBox="0 0 80 90"><ellipse cx="40" cy="79" rx="23" ry="5" fill="#536e75" opacity=".15"/><g class="feet"><path d="M25 71Q13 76 19 81L34 80 36 74M46 74l1 6 16 1q6-4-6-10" fill="#bd986e" stroke="#7c8179" stroke-width="1.1"/></g><g class="body"><path class="flipper left" d="M20 42Q8 46 10 61Q16 64 24 53" fill="#687f86" stroke="#4e666d" stroke-width="1.4"/><path class="flipper right" d="M60 42q13 6 10 20-8 0-14-10" fill="#687f86" stroke="#4e666d" stroke-width="1.4"/><path d="M18 42Q17 10 38 8Q62 7 63 38L66 61Q65 78 41 78Q17 79 15 62Z" fill="#5f7880" stroke="#455f69" stroke-width="1.5"/><path d="M25 26Q28 14 39 24Q48 14 55 27Q61 41 55 49Q66 69 43 72Q20 75 23 56Q18 42 25 26Z" fill="#f9f7e9"/><path d="m27 13 7-2m10 0 7 3" fill="none" stroke="#91a1a4" stroke-width="1.2"/><circle class="eye" cx="30" cy="33" r="2.7" fill="#354b53"/><circle class="eye" cx="49" cy="33" r="2.7" fill="#354b53"/><circle cx="29.4" cy="32.3" r=".8" fill="#fff"/><circle cx="48.4" cy="32.3" r=".8" fill="#fff"/><path d="m36 37 8 0-4 6Z" fill="#c9a16b" stroke="#ae8b61" stroke-width=".8"/><ellipse cx="25" cy="40" rx="3.5" ry="2" fill="#dcb4a2" opacity=".6"/><ellipse cx="54" cy="40" rx="3.5" ry="2" fill="#dcb4a2" opacity=".6"/><path d="M20 46Q40 54 62 45L61 54Q40 61 20 54Z" fill="#c8a767" stroke="#8d744c" stroke-width="1.2"/><path class="scarf" d="M49 52Q56 54 62 68L53 71 44 55" fill="#c8a767" stroke="#8d744c" stroke-width="1.2"/><path d="m54 65 6-2m-8-2 6-2M24 50l2 5m6-3 1 5m7-4v4" stroke="#f1d5a0" stroke-width="1.1"/><path d="m18 34 5-8m-4 13 4-7m35-5 4 8M18 60l4 6m39-7-3 8" fill="none" stroke="#a9b9b8" stroke-width=".7" opacity=".7"/></g></symbol>
<symbol id="bird-painted" viewBox="0 0 80 90"><ellipse cx="40" cy="77" rx="27" ry="6" fill="#536e75" opacity=".19"/><g class="body"><image href="penguin.webp" x="10" y="3" width="60" height="78"/></g></symbol></defs>`;
const use=(id,x,y,w,h=w,extra='')=>`<use href="#${id==='penguin'?'bird':id}" x="${x}" y="${y}" width="${w}" height="${h}" ${extra}/>`;
function scenery(){return `<g aria-hidden="true" stroke-linecap="round">
 <path d="M48 146Q44 93 95 90Q161 40 229 60T385 55Q493 35 547 61Q628 65 632 132L636 553Q650 619 589 620Q508 643 443 624Q322 645 217 625Q54 653 47 574Z" fill="#d3e0dc" opacity=".68"/>
 <path d="M50 163Q45 84 114 92Q174 45 281 64Q369 70 433 52Q508 41 546 69Q631 68 627 143L632 559Q632 622 556 616Q510 636 432 621Q312 635 237 618Q55 652 53 568Z" fill="#fdfcf4" stroke="#bbcfca" stroke-width="1.4"/>
 <path d="M112 84q35-14 67-16M430 59q33-9 58-6M85 612q38 12 83 5m325 3 38-3" fill="none" stroke="#a9c3bf" stroke-width="1.3"/>
 ${use('pine',39,38,44,77)}${use('pine',77,44,24,42)}${use('pine',600,41,41,73)}${use('pine',571,38,29,51)}
 ${use('pine',40,565,37,65)}${use('pine',605,555,35,62)}
 <path d="M40 113Q51 108 73 111M606 112Q621 107 639 114M42 627Q58 621 79 626M590 618Q621 610 638 617" fill="#fffef9" stroke="#adc3be"/>
 <g fill="#a7bbb7" transform="rotate(-12 130 625)"><ellipse cx="115" cy="622" rx="3" ry="2"/><ellipse cx="126" cy="627" rx="3" ry="2"/><ellipse cx="137" cy="622" rx="3" ry="2"/></g>
</g>`;}
root.SnowArt={defs:defs.replace('id="penguin"','id="bird"'),use,scenery};
})(typeof window==='object'?window:globalThis);
