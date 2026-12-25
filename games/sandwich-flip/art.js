/* Small watercolour drawings. The wide edge of each ingredient also serves
   as its profile in a tall stack. All pieces share a 200 × 146 view box. */
(() => {
'use strict';
const bread = `
  <path fill="url(#crust)" d="M23 70C8 62 9 40 19 29Q31 14 62 17Q96 9 126 15C172 9 196 35 179 63L172 73L172 117Q171 129 154 130Q98 134 42 131Q25 131 25 119Z"/>
  <path fill="#f7b65f" d="M24 61C3 40 25 18 58 19C80 10 107 13 126 16Q173 10 181 42Q184 54 172 64L171 104Q169 118 153 118Q87 121 41 117Q23 116 25 102Z"/>
  <path fill="url(#crumb)" stroke="#bd7744" stroke-width="2.6" d="M32 55C10 37 42 22 61 26Q88 16 124 23C153 17 188 37 164 56L161 97Q161 110 148 110Q98 114 47 110Q33 109 34 97Z"/>
  <path d="M31 43Q34 31 52 31M65 28Q90 22 106 26M38 87L39 98" stroke="#fff7d7" stroke-width="4" fill="none"/>
  <path d="M36 119l0 5m12-3 1 7m7-6 1 3m92-4-1 5m12-7-1 6" stroke="#ae663b" stroke-width="2" fill="none"/>
  <g fill="#e9b676" stroke="none">
   <ellipse cx="53" cy="54" rx="6" ry="4"/><ellipse cx="66" cy="62" rx="3" ry="2"/>
   <ellipse cx="121" cy="89" rx="4" ry="3"/><ellipse cx="143" cy="47" rx="5" ry="3"/>
   <path d="M73 92q1-7 7-6q8 5 1 8q-7 3-8-2m38-50q6-3 6 2q-5 6-6-2m24 41q6-3 5 3q-5 4-5-3"/>
  </g>
  <path d="M44 72q4-5 6-3m45-29 5-2m35 31 5-2M89 97l4-3m40 4 3-2m-16-43 4-2m-54-9 3-2" stroke="#dea36a" stroke-width="2" fill="none"/>`;
const egg = `
  <path d="M68 26Q88 11 109 21C127 31 151 16 164 42S194 73 181 99C166 126 142 108 126 121S86 139 64 123C45 112 26 127 15 99Q4 72 27 60C38 53 27 34 49 27Q57 24 68 26Z" fill="#e6b273"/>
  <path d="M67 24Q90 10 111 19C128 28 151 13 163 39S195 73 175 94C160 110 143 97 123 112S86 127 66 114C46 100 25 120 15 94Q8 75 29 58C40 49 26 32 50 26Q59 24 67 24Z" fill="url(#white)" stroke="#b57c43" stroke-width="2.8"/>
  <path d="M35 63C53 54 31 31 64 32M22 83Q24 95 32 97M132 31Q147 29 152 40" stroke="white" stroke-width="5" fill="none"/>
  <ellipse fill="#dfaf61" opacity=".45" stroke="none" cx="105" cy="78" rx="47" ry="29"/>
  <path fill="url(#yolk)" stroke="#b8792d" stroke-width="3" d="M61 69C61 30 127 20 141 60Q151 96 103 98Q63 98 61 69Z"/>
  <path d="M76 61Q79 51 90 49m12-2 3 1" fill="none" stroke="#fff5ae" stroke-width="7"/>
  <path stroke="#b97d51" stroke-width="2.5" d="M43 80l2 1m14 17 4 1m92-14h2m-40 22h4m-67-62h2"/>`;
const tomato = `
  <path d="M16 66Q16 23 100 22C154 19 185 39 185 68L183 93C176 147 24 146 16 92Z" fill="url(#tomred)" stroke="#994335"/>
  <path d="M16 68C10 1 177 0 185 61C195 126 25 135 16 68Z" fill="#f5805d" stroke="#a74234"/>
  <path fill="#f9ab76" stroke="#ffd693" stroke-width="1.8" d="M26 68C23 16 170 8 175 61C183 116 32 125 26 68Z"/>
  <path fill="#d64d39" stroke="#c54c30" stroke-width="2" d="M45 47C70 30 115 26 127 35Q131 41 110 51Q95 61 72 55Q44 56 45 47ZM147 42Q153 39 162 53Q176 78 131 91Q116 93 112 70Q111 61 132 53ZM36 64Q43 58 65 66Q89 67 95 90Q98 107 56 89Q35 79 36 64Z"/>
  <path d="M78 48l-5-3m17 0-3-5m17 4 4-4m24 24 8-2m-14 11 10 3M77 82l-6 2M58 74l-7 2" stroke="#ffe49a" stroke-width="5"/>
  <path d="M36 40Q50 28 82 25m41 1 9 2M29 94l3 5" stroke="#ffd2aa" stroke-width="4" fill="none"/>
  <path d="M36 106q7 10 20 12m6 1 9 2m78-7 9-4" stroke="#ff9575" stroke-width="3" fill="none"/>`;
const cheese = `
  <path d="M11 86L38 34L164 38L187 85V108Q187 119 174 120L116 126Q104 111 94 127L22 125Q11 123 11 114Z" fill="#ee9c32"/>
  <path d="M11 90L35 31Q38 23 46 24L154 21Q165 21 169 28L176 48Q164 51 166 58Q168 66 181 65L189 92Q190 99 178 100L116 106Q114 124 104 124Q95 122 94 106L23 105Q7 105 11 90Z" fill="url(#cheddar)" stroke="#b87a2e"/>
  <path d="M19 88L41 35Q43 31 50 31L96 30M130 28L152 28" fill="none" stroke="#ffef9e" stroke-width="5"/>
  <g fill="#f0a136" stroke="#ce8929" stroke-width="1.8">
  <ellipse cx="63" cy="74" rx="18" ry="11"/><ellipse cx="102" cy="48" rx="11" ry="7"/><ellipse cx="140" cy="79" rx="9" ry="6"/>
  <ellipse cx="64" cy="46" rx="5" ry="3"/><ellipse cx="101" cy="83" rx="5" ry="3"/></g>
  <path d="M47 79Q64 93 80 79m13-27q9 11 20 0m21 33q8 6 15-1" fill="none" stroke="#fff19d" stroke-width="3"/>`;
const lettuce = `
  <path d="M20 62Q3 45 31 40Q25 18 55 27Q71 9 96 25C112 2 142 16 142 30C170 15 176 36 171 46Q197 57 178 75Q199 87 175 101Q184 128 150 116Q135 139 106 122Q87 143 63 124Q34 135 33 113C7 118 4 94 19 84Q2 72 20 62Z" fill="#83a652" stroke="#526c3e"/>
  <path d="M22 60Q4 42 36 38Q34 22 62 30Q76 9 97 30C115 8 137 18 140 35Q175 19 165 53Q195 54 175 79Q196 97 156 98C156 124 130 119 118 107Q101 136 84 113Q61 127 49 105Q11 113 25 87C6 82 12 65 22 60Z" fill="url(#leaf)" stroke="#638243" stroke-width="3"/>
  <path d="M102 110Q98 77 101 39M101 92Q82 67 56 58M100 76Q118 61 144 55M118 96Q128 80 151 77M81 93Q64 79 42 83M74 71L65 48M126 61L130 45" stroke="#edf2a1" stroke-width="5" fill="none"/>
  <path d="M24 55Q20 45 45 43Q44 32 53 35M73 34Q78 27 85 32M110 31Q125 22 130 30M30 99Q37 102 42 97" stroke="#e3ef94" fill="none" stroke-width="4"/>
  <path d="M28 66Q37 65 38 73m13 16q4 0 6 6m93-52q5 5-1 10m19 11q-6-4-9 4m-34 35q12 2 10-6" stroke="#799944" fill="none" stroke-width="3"/>`;
const ham = `
  <path d="M17 80C9 39 72 20 130 31Q184 38 182 84C177 138 29 154 17 80Z" fill="#ce7061"/>
  <path d="M16 69C10 22 73 12 126 19C195 22 208 94 132 110C71 124 17 105 16 69Z" fill="#ffdbbe"/>
  <path d="M26 63C30 27 73 21 121 28C184 31 193 88 128 99C78 111 23 100 26 63Z" fill="url(#rose)" stroke="#c6715f" stroke-width="2"/>
  <path d="M32 59Q46 37 76 34M139 38l10 5M49 76q7 4 16 1M115 70q14-2 16-12M88 89l8-2" fill="none" stroke="#ffceaf" stroke-width="5"/>
  <path d="M59 51l7 2m14 15 6-2m19-19 6-2m32 36 3-2" stroke="#bc5d5f" stroke-width="4"/>`;
const cucumber = `
  <path d="M20 66C20 6 182 4 181 61L180 87C174 144 29 151 20 92Z" fill="#528564" stroke="#3f6744"/>
  <path d="M28 85l6 17m12 2 3 8m16-5 2 15m23-12 1 15m35-20 1 15m18-20-1 12m19-24-2 14" stroke="#9ec676" stroke-width="4"/>
  <ellipse cx="100" cy="63" rx="80" ry="48" fill="#a9cf75" stroke="#436f43"/>
  <ellipse cx="100" cy="63" rx="70" ry="41" fill="#e0eea5" stroke="#d3e886"/>
  <path d="M91 60Q54 58 64 40Q80 29 97 55Q138 29 146 52Q151 68 107 65Q99 97 79 88Q68 80 91 60Z" fill="#bdd78c" stroke="none"/>
  <path d="M73 42l4 5m3 5 6 1m32 1 9-4m-3 9 10 1M85 76l-2 5m9-10-1 7" stroke="#ffffdb" stroke-width="5.5"/>`;
const onion = `
  <path d="M17 60Q56 8 181 55L183 82C189 144 29 149 17 89Z" fill="#a2688e" stroke="#814869"/>
  <ellipse cx="100" cy="61" rx="83" ry="47" fill="#f1d1da" stroke="#884b6e"/>
  <g fill="none" stroke="#c489ac" stroke-width="5">
  <ellipse cx="100" cy="61" rx="68" ry="38"/><ellipse cx="101" cy="61" rx="53" ry="28"/>
  <ellipse cx="104" cy="61" rx="37" ry="19"/><ellipse cx="102" cy="61" rx="18" ry="9"/></g>
  <path d="M26 86l6 14m8-4 7 14m12-5 3 13m76-16 1 11m21-21 1 11" stroke="#cc95b3" stroke-width="3"/>`;
const foods = {B:bread, E:egg, C:cheese, L:lettuce, T:tomato, H:ham, U:cucumber, O:onion};
const paint = {
  crumb:['#fff5ce','#f9dba2'],crust:['#ffbe6c','#d17b43'],white:['#fffef5','#fff3cd'],
  yolk:['#ffce38','#f89921'],tomred:['#ff8b69','#d94735'],cheddar:['#ffe570','#ffc138'],
  leaf:['#d4e982','#99c259'],rose:['#ffb3a4','#eb807c'],fur:['#ffcf81','#f19a47'],
  cream:['#fffef4','#ffe2b5'],hat:['#fffef8','#efe1ce'],scarf:['#a5b980','#628662']
};
const gradients = Object.entries(paint).map(([name,[a,b]])=>`
  <radialGradient id="${name}" cx="42%" cy="29%" r="76%">
  <stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`).join('');
const cat = `
 <g stroke="#865435" stroke-width="2.7">
 <path fill="url(#fur)" d="M35 155Q19 135 34 113L24 117L31 107L26 109Q17 96 25 77L24 49Q24 30 37 35Q49 38 61 53Q90 41 128 52Q141 34 157 34Q166 34 166 54L164 79Q173 90 168 101L174 105L167 106L173 113L162 111Q163 124 149 136L151 156Z"/>
 <path fill="#f9b39a" stroke="#ad6b4b" d="M36 71Q29 43 35 45Q43 46 53 58ZM136 58Q161 31 154 69Z"/>
 <path fill="url(#cream)" stroke="none" d="M34 103Q43 86 72 90C85 93 84 74 96 72C108 72 110 93 121 90C143 86 160 93 161 105Q166 140 97 139Q26 139 34 103Z"/>
 <g fill="#d37a3b" stroke="none">
 <path d="M25 77Q51 77 50 85Q44 88 23 83M23 91Q44 89 42 96L23 98ZM166 77Q144 77 146 84Q152 86 168 84M168 90Q151 88 150 94L169 98ZM76 56Q85 84 88 55M92 52Q95 88 102 54M105 55Q107 82 117 54"/>
 </g>
 <g stroke="#774834" fill="#613b29">
 <ellipse cx="67" cy="94" rx="4.7" ry="7"/><ellipse cx="126" cy="94" rx="4.7" ry="7"/>
 <path d="M91 99Q96 95 102 99L97 104Q95 104 91 99Z" fill="#c3725d"/>
 <path d="M86 108Q90 114 96 105Q103 115 108 107M56 78Q61 74 66 77M126 77Q132 74 135 78" fill="none" stroke-width="2.8"/>
 </g>
 <g stroke="none">
 <ellipse cx="51" cy="105" rx="11" ry="6" fill="#ffa08c" opacity=".75"/><ellipse cx="141" cy="105" rx="11" ry="6" fill="#ffa08c" opacity=".75"/>
 <path stroke="white" stroke-width="3" d="M68 91v1m59-1v1"/>
 <path stroke="#fff4e3" stroke-width="2" d="M50 103l-2 4m8-4-2 4m86-4-2 4m8-4-2 4"/>
 </g>
 <path d="M43 103Q28 98 13 99M41 109Q24 109 13 117M153 103Q169 97 181 99M152 110Q168 110 182 117" fill="none" stroke-width="2"/>
 <path d="M49 131Q94 149 143 130L151 151L40 154Z" fill="url(#scarf)"/>
 <path d="M97 145Q83 128 71 141Q57 165 95 149Q127 170 123 144Q118 131 97 145Z" fill="url(#scarf)"/>
 <path d="M61 55L54 43C28 42 27 8 58 12C63-6 92-7 103 6C130-6 149 18 136 32L132 52Z" fill="url(#hat)"/>
 <path d="M57 46Q86 34 131 38L134 55Q91 50 60 63Z" fill="url(#hat)"/>
 <path d="M60 14Q53 21 59 28M112 5Q121 8 121 15M75 37L70 29M97 30L96 23M119 33L124 25M65 54L109 46" stroke="#c6ac88" fill="none" stroke-width="2"/>
 <path fill="url(#cream)" d="M25 151C22 136 39 124 53 137C65 147 57 162 45 161Q38 163 33 159Q24 158 25 151ZM137 151C138 131 158 126 168 141Q177 157 159 161Q136 165 137 151Z"/>
 <path d="M35 158Q31 152 35 148M45 160Q42 155 44 151M149 161Q147 155 150 150M159 160Q163 155 160 150" fill="none" stroke-width="2"/>
 </g>`;
const defs = gradients + Object.entries(foods).map(([k,v])=>
  '<g id="food'+k+'" stroke="#965c32" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.7">'+v+'</g>').join('')
  + '<g id="chef" stroke-linecap="round" stroke-linejoin="round">'+cat+'</g>';
const svg=(box,body,cls='')=>`<svg class="${cls}" aria-hidden="true" viewBox="${box}">${body}</svg>`;
const use=k=>`<use href="#food${k}"/>`;
function tower(s) {
  if(s.length===1)return svg('0 0 200 146',use(s));
  const step = Math.min(47, 160/(s.length-1)), scale = Math.min(.76,step/64);
  const base=87+(s.length-1)*step/2;
  return svg('0 -15 200 204',[...s].map((k,i)=>
    `<g transform="translate(0 ${base-i*step}) scale(1 ${scale}) translate(0 -73)">${use(k)}</g>`).join(''));
}
window.KitchenArt={defs,svg,use,tower,chef:svg('0 -5 194 172','<use href="#chef"/>')};
})();
