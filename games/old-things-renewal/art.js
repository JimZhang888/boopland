(function(root){'use strict';
const shapes=[
 'M136 288 Q104 257 114 218 Q124 171 184 161 Q211 110 285 122 Q356 125 383 181 Q419 184 443 156 L457 187 L429 217 L455 244 Q409 271 374 241 Q349 309 267 316 L184 311 Z M162 320 A23 23 0 1 0 208 320 A23 23 0 1 0 162 320 M307 320 A23 23 0 1 0 353 320 A23 23 0 1 0 307 320',
 'M172 134 Q183 110 212 112 L358 112 Q394 121 402 158 L409 229 Q406 280 355 299 L201 299 Q147 291 148 241 L142 186 L102 161 L100 136 L167 163 Z M396 157 Q478 139 472 208 Q470 246 414 248 L414 220 Q445 224 446 196 Q445 175 403 185 Z M205 108 Q214 83 245 82 L321 82 Q349 82 362 108 Z M268 78 L268 63 Q288 49 306 64 L306 78 Z M195 300 L364 300 L374 321 L184 321 Z',
 'M145 301 Q87 280 111 219 Q124 188 154 174 Q150 231 198 227 L200 168 L183 104 L244 134 Q276 116 305 132 L351 92 L349 169 Q383 196 364 236 L359 309 Q396 308 411 335 L301 335 L279 288 L259 334 L177 334 Z',
 'M129 150 Q128 129 150 127 L440 127 Q463 129 464 152 L464 298 L120 298 Z M146 304 A29 29 0 1 0 204 304 A29 29 0 1 0 146 304 M370 304 A29 29 0 1 0 428 304 A29 29 0 1 0 370 304 M149 109 L438 109 L451 125 L136 125 Z M277 106 L304 66 L366 66 L367 73 L312 77 L292 109 Z',
 'M173 175 Q166 135 209 113 L326 106 Q376 115 378 167 L382 290 Q351 329 232 321 Q170 319 166 283 Z M174 199 L121 173 L79 116 L56 130 L95 207 L167 255 Z M380 150 Q471 119 484 187 Q495 249 382 264 L383 237 Q452 235 455 195 Q454 157 380 179 Z M210 105 L318 100 L328 111 L207 125 Z',
 'M198 122 Q290 88 386 128 L414 193 L391 286 Q305 327 199 291 L176 202 Z M220 111 L218 93 L373 93 L370 113 Z M284 88 L282 64 Q304 40 326 65 L325 88 L313 88 L314 69 Q304 57 294 71 L296 88 Z M234 302 L366 302 L379 322 L221 322 Z M285 326 L318 326 L318 351 L302 367 L285 352 Z',
 'M118 220 Q127 118 247 102 Q361 79 426 177 Q446 207 424 224 Q294 250 118 220 Z M220 238 L355 238 L367 322 Q316 352 207 324 Z M192 326 Q272 354 387 328 L413 349 Q300 381 174 348 Z M365 277 L408 271 L408 255 L425 256 L425 278 L447 276 L449 294 L423 295 L423 315 L407 313 L406 293 L366 301 Z',
 'M101 269 Q274 301 491 264 L451 319 Q300 370 146 320 Z M285 95 L299 95 L299 273 L285 273 Z M277 112 L277 257 L128 246 Z M307 126 Q373 177 441 244 L308 255 Z M298 98 L299 76 L352 87 L299 111 Z',
 'M164 199 L296 104 L425 199 L421 323 L166 323 Z M122 181 L292 61 L468 180 L446 203 L296 99 L142 207 Z M237 329 L354 329 L354 347 L237 347 Z M278 266 L322 266 L329 283 L275 283 Z'
];
function wheel(x){
 return `<g transform="translate(${x} 320)" stroke="#8c5a32">
   <circle r="22.5" fill="#bf7939"/><circle cx="1" cy="-2" r="20" fill="#eab46b"/>
   <path d="M-14-10Q-5-18 11-14M-16-7Q-5-13 13-10M-14 10q8 6 21 2M-5 16q14 1 19-9" fill="none" stroke-width="1.3" stroke="#b87d45"/>
   <circle r="8" fill="#f7d594"/><circle r="3.5" fill="#ab743f"/>
   <path d="M-18-5q1-9 13-14M-6 0q1-5 6-6" fill="none" stroke="#ffeaaf"/>
 </g>`;
}
// The contour is also the saved cleaning mask. Keep all new paint inside it.
const details=[
 `<g clip-path="url(#object)" stroke="#665039">
   <path fill="#65aba9" d="M100 108H470V321H100Z" stroke="none"/>
   <path d="M106 222Q166 248 215 252Q288 273 374 225Q408 210 458 221L465 278L118 322Z" fill="#508e8b" stroke="none"/>
   <path d="M112 224Q139 213 165 230C219 274 304 291 377 238Q347 320 245 326L108 315Z" fill="#ffdfae"/>
   <path d="M146 225q-3 23 19 51M169 238q2 32 26 57M197 255q5 33 26 44M230 267q1 21 18 38M264 273q1 17 13 27M298 273q2 16 10 20M329 265l6 11" fill="none" stroke="#be9159" stroke-width="1.45"/>
   <path d="M112 224q29-15 51 4" fill="none" stroke="#754225" stroke-width="4"/>
   <path d="M171 205q13-22 31-3" fill="none" stroke="#443d34" stroke-width="5"/>
   <ellipse cx="201" cy="217" rx="13" ry="7" fill="#f09b78" stroke="none"/>
   <path d="M239 234q19-22 49 4t46 5q-19 45-65 12" fill="#79bab4"/>
   <path d="M248 232q14-10 40 12M166 174q14-7 28-5M222 148q38-24 93-12m-70 9 33-4M394 191q23-2 44-21" fill="none" stroke="#cde1c6" stroke-width="3"/>
   <path d="M393 217q29-12 46-34M403 220l36 19M255 181q22-7 45-2m-31 4 45 2M310 200l27-4m-12 9 18-3" stroke="#387b79" stroke-width="1.6" fill="none"/>
   <path d="M146 289Q188 312 274 308T375 236" fill="none" stroke="#c39960" stroke-width="5"/>
 </g>
 <path d="M235 118Q230 96 213 95Q210 107 235 118ZM244 116Q252 91 267 100Q263 110 244 116Z" fill="#92c4bc" stroke="#497574"/>
 <circle cx="230" cy="83" r="4" fill="#d4e4d6" stroke="#68938e"/>`,
 `<path fill="#b7c7a7" d="M157 169 Q287 140 399 168 L403 225 Q400 267 352 284 L204 285 Q166 279 160 237Z"/><path d="M184 183 Q279 167 372 182 M183 266 Q276 280 374 259" fill="none" stroke-dasharray="6 6"/><path fill="#f3e7c8" d="M237 199 Q281 185 331 200 L323 245 Q283 264 247 245 Z M332 205 Q358 200 353 220 L329 230Z"/><path d="M270 184 Q254 168 271 155 M296 181 Q312 166 296 151" fill="none"/><path d="M210 225 Q199 198 188 210 Q191 230 210 225 M354 244 Q373 226 381 239 Q374 253 354 244" fill="#7f9874"/>`,
 `<path fill="#cda385" d="M205 166 L191 117 L242 144 Q282 127 311 144 L341 106 L339 169 Q376 197 355 233 L350 309 L300 327 L280 273 L252 326 L201 327Z"/><path fill="#eee1bf" d="M209 175 Q242 178 276 222 Q300 182 342 174 Q353 218 277 242 Q211 221 209 175Z M244 250 Q277 238 308 251 L301 295 L279 278 L255 300Z"/><path fill="#efe4cc" d="M111 224 Q116 206 142 187 Q135 219 162 238 L145 255Z"/><path d="M223 190 L242 196 M307 195 L327 185"/><path d="M267 220 L284 220 L276 230 Z" fill="#424c40"/><path d="M156 264 Q175 288 200 286 M214 315 L217 330 M237 311 L239 329 M319 311 L321 331" fill="none"/><path d="M304 273 Q334 250 337 274 Q332 288 315 286" fill="#95ab87"/>`,
 `<path fill="#c49388" d="M132 224 L454 224 L454 289 L130 289Z"/><path fill="#a7bdc4" d="M149 147 L209 147 L209 209 L149 209Z M223 147 L283 147 L283 209 L223 209Z M297 147 L357 147 L357 209 L297 209Z M373 147 L444 147 L444 280 L373 280Z"/><path d="M379 215 L440 215 M407 150 L407 278 M137 235 L362 235 M137 275 L362 275" fill="none"/><path fill="#e5cf9e" d="M234 244 L269 244 L269 267 L234 267Z"/><path d="M244 250 L258 250 M244 256 L258 256 M244 262 L258 262"/><g fill="#737c6d"><circle cx="175" cy="304" r="27"/><circle cx="399" cy="304" r="27"/></g><g fill="#ddd6bf"><circle cx="175" cy="304" r="12"/><circle cx="399" cy="304" r="12"/></g><path d="M153 154 L169 154 M229 154 L246 154 M305 154 L322 154" stroke="#f7f2df"/>`,
 `<path fill="#a5b7a2" d="M188 165 Q279 142 368 166 L373 284 Q310 313 221 304 Q183 301 180 275Z"/><ellipse cx="276" cy="161" rx="90" ry="17" fill="#7f9687"/><path fill="#e8d9b6" d="M221 225 Q264 204 308 225 L325 258 Q292 281 240 267Z"/><path d="M251 249 Q244 223 255 214 Q266 204 278 211 L293 218 L275 226 L275 247 Q299 247 307 237" fill="#f6f0d8"/><circle cx="274" cy="215" r="2" fill="#424c40"/><path d="M212 280 Q282 296 346 276 M76 136 L93 125" fill="none"/>`,
 `<path fill="#e6cf9d" d="M205 133 Q300 106 378 137 L402 194 L382 278 Q299 311 209 282 L186 202Z"/><path d="M237 123 Q211 202 240 298 M277 117 Q265 217 282 309 M321 117 Q338 212 321 307 M359 126 Q391 211 357 297" stroke="#b8a586" fill="none"/><path fill="#fff0c7" d="M299 159 Q254 186 282 229 Q299 247 320 231 Q282 238 278 208 Q272 183 299 159Z"/><path fill="#fff7d9" d="M352 166 L357 180 L372 183 L359 191 L356 206 L347 194 L333 192 L345 181Z M229 227 L234 235 L244 237 L237 244 L238 255 L227 249 L218 252 L220 241 L214 233 L225 233Z"/><path d="M298 329 L298 353 M307 328 L307 353" fill="none"/>`,
 `<path fill="#c99e90" d="M128 210 Q145 122 247 113 Q354 89 420 201 Q297 230 128 210Z"/><g fill="#f0dfbb"><ellipse cx="204" cy="164" rx="24" ry="16" transform="rotate(-22 204 164)"/><ellipse cx="294" cy="142" rx="25" ry="16"/><ellipse cx="362" cy="184" rx="20" ry="13"/></g><path fill="#dbccae" d="M232 241 L344 241 L355 313 Q293 334 220 315Z"/><path d="M246 257 Q267 246 277 260 M304 258 Q324 246 337 258 M267 300 L316 300" fill="none"/><path fill="#9eaf98" d="M278 276 L281 258 L292 254 L292 277 Q302 291 287 293 Q272 293 278 276Z"/><path d="M243 330 L237 344 M276 336 L274 350 M315 337 L316 351 M356 333 L361 346" fill="none"/>`,
 `<path fill="#9db5bc" d="M119 282 Q306 310 469 278 L445 310 Q299 355 152 311Z"/><path d="M150 298 Q300 339 448 298" fill="none"/><path fill="#d8bda0" d="M273 130 L273 251 L144 241Z"/><path fill="#a6b69c" d="M314 145 L423 238 L314 247Z"/><path d="M225 170 L225 246 M183 210 L183 243 M317 174 L390 242 M317 207 L354 245" fill="none" stroke="#f3ebd6" stroke-width="6"/><path fill="#c79a8b" d="M300 80 L344 87 L301 102Z"/><g fill="#f1e6cc"><circle cx="211" cy="310" r="8"/><circle cx="292" cy="319" r="8"/><circle cx="376" cy="310" r="8"/></g>`,
 `<path fill="#c4cfad" d="M177 200 L296 117 L412 202 L410 313 L177 313Z"/><path fill="#a1b6bd" d="M134 182 L293 73 L453 181 L445 192 L295 88 L145 194Z"/><path d="M198 188 L198 309 M237 163 L237 311 M353 163 L353 312 M391 190 L391 309" fill="none" stroke="#a7b398"/><circle cx="295" cy="209" r="39" fill="#778779"/><circle cx="295" cy="209" r="31" fill="#505d51"/><path fill="#cda286" d="M267 224 Q275 202 291 207 Q305 189 315 207 L331 209 L317 218 Q308 237 281 236Z"/><circle cx="310" cy="206" r="2.5" fill="#424c40"/><path d="M216 284 Q232 265 247 284 Q234 298 216 284 M355 287 Q371 267 383 285 Q370 301 355 287" fill="#869f7d"/>`
];
const surfaceMarks=[
 'M130 236q47 19 95 12m12-1 30-7m45-51 23 12m-19-7 18 10M172 318q11-10 29-2m-25 14q11 6 20 0m125 2 17-3',
 'M174 199q10-9 23-10m-22 19 8-8m160 68q23-6 31-15m-9 12 11-5',
 'M218 164l7 11m-2-18 8 11m103 67q10-7 15-21m-29 75 13-8m-105 21 12-8',
 'M138 244l49-1m-39 17 39-1m140-19 23-1m-20 7 19-1m31 67q19-14 32 0',
 'M193 226q4 16 14 30m1-16 6 11m126 28 21-9m-25 16 18-8',
 'M211 191l16-42m-12 57 10-25m139 87q13-20 18-44m-68 92 32-7',
 'M142 204q54-11 103-15m48-20 21 3m12 5 17 4m-108 92 5 24m13 9 15 6',
 'M137 288q67 18 137 16m-44-103 15-14m88 23 30 11m18 80 22-10',
 'M177 273v16m7-10 1 21m162-33 1 20m28-13 1 14m-176-135 19-16m130 22 19 14'
];
// Enamel, painted wood and brass details are clipped to the original cleaning masks.
const paintedTrim=[
  '<path d="M195 169q8-22 30-23m17-6q27-12 64-2m31 15 13 12M390 195q28 2 48-19" stroke="#e6efd2" stroke-width="3"/><path d="M230 279q21 13 46 11t44-7M127 254q18 34 44 39" stroke="#b37446"/>',
  '<path d="M172 133q92-20 221-1M172 144q92-20 221-1M195 295h170m-142-193q53-17 115-3" stroke="#ae7645" stroke-width="3"/><path d="M187 177q-19 36 1 65M405 167q53-22 55 23" stroke="#fffadd" stroke-width="6"/><path d="M258 223q12-17 25-4 13-16 25 1-9 16-25 19-17-5-25-16Z" fill="#c77d64"/>',
  '<path d="M201 132l23 17-15 13Z M311 144l22-23-5 36Z" fill="#b66842"/><path d="M253 132l2 21m11-24 3 31m12-32-1 20M219 205l-18 5m19 1-16 9m128-15 17-5m-19 12 16 4" stroke="#804729"/><path d="M230 247q40 18 92-1" stroke="#b54f31" stroke-width="6"/><circle cx="280" cy="259" r="8" fill="#f8c765"/>',
  '<path d="M152 191l37-39m-24 44 33-36m29 31 35-37m41 36 34-36m48 31 19-19m8 27 22-22" stroke="#ebf4e5" stroke-width="4"/><path d="M127 220h334M164 134h263" stroke="#ab4e38" stroke-width="6"/><path d="M136 241h78m73 0h70" stroke="#f2c37b" stroke-width="3"/>',
  '<path d="M186 190q90 26 182 2m-176 84q75 47 166 11M397 159q66-13 70 27" stroke="#fdf1c5" stroke-width="4"/><path d="M218 246q12-6 21 0t22 0m24 10q8-5 19-1t21 0m-8-6 17 2" stroke="#487675"/>',
  '<path d="M214 134q88 14 164 0M202 270q98 21 184-2M226 310h143" stroke="#9b5837" stroke-width="6"/><path d="M218 146q75 10 156-1m-164 116q93 18 173-1" stroke="#fff0af" stroke-width="3"/><circle cx="301" cy="212" r="44" fill="#ffe6a1" opacity=".22" stroke="none"/>',
  '<path d="M144 210q100 18 260-4m-245-31q23-43 90-54" stroke="#fff1c5" stroke-width="5"/><path d="M239 306l3-33m94 36-3-34m-139 72q95 22 197-4" stroke="#956034"/><circle cx="250" cy="283" r="8" fill="#d77a64" stroke="none"/><circle cx="325" cy="282" r="8" fill="#d77a64" stroke="none"/>',
  '<path d="M126 278q179 29 349-7m-338 32q159 45 317 1" stroke="#b27242" stroke-width="4"/><path d="M159 235l107-91v100ZM319 161l86 72-86 5Z" stroke="#99673d" stroke-dasharray="5 5"/><path d="M301 83l21 5-21 7Z" fill="#c54830"/>',
  '<path d="M156 185l139-96 139 94" stroke="#a95d37" stroke-width="5"/><path d="M184 209v91m218-92-1 95M236 171l55-43" stroke="#f5e4a6" stroke-width="3"/><path d="M245 296q-17-1-30-29m130 28q23 1 34-28" stroke="#5f7b56"/><path d="M281 215q12-13 23 4-10 13-23-4Z" fill="#ce7643"/>'
];
const colors=['#61ada7','#d9d4b9','#d6b497','#dbccb1','#bec9b1','#cfbf9d','#d7c5a8','#c6c7b0','#d6ceb3'];
// New shelf. Each silhouette doubles as its cleaning stencil.
const cream='#ffebbf',ink='#605246',sea='#579999',rust='#d67454',blue='#7e9fb2',gold='#ebb965',sage='#8ba47b',pink='#e7a186',dark='#47595a';
const line=(d,c=ink,w=2)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const fill=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const oval=(x,y,r,c,h=r)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${c}"/>`;
const box=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const gleam=(x,y)=>line(`M${x} ${y}l13-12m-4 18 12-11`,'#fff8d5',4);
const eyes=(x,y,d)=>[-1,1].map(k=>oval(x+d*k,y,6,dark,9)+oval(x+d*k-2,y-4,2,'white')+oval(x+(d+14)*k,y+20,12,pink,6)).join('')+line(`M${x-10} ${y+12}q10 13 20 0`,ink,3);
const stud=(x,y)=>oval(x,y,6,gold)+line(`M${x-2} ${y+2}l4-4`);
const flower=(x,y)=>`<g transform="translate(${x} ${y})">${repeat(5,i=>`<g transform="rotate(${i*72})">${oval(0,-14,9,cream,12)}</g>`)}${oval(0,0,8,gold)}</g>`;
function add(mask,paper,art,scuffs){
 shapes.push(mask);colors.push(paper);details.push(art);
 paintedTrim.push(line(mask,'#77431b33',14)+line(mask,'#fff5ca80',7));
 surfaceMarks.push(scuffs);
}
add('M119 154Q117 130 146 128H210L238 90H349L376 128H457Q478 129 478 156V305Q478 329 454 331H146Q118 330 119 306Z M153 126V109H196V126Z',sea,
 box(126,151,345,156,19,'#506b69')+box(141,168,318,116,10,'#bd7b4d')+box(251,99,84,33,6,dark)+box(260,105,64,20,4,blue)+box(385,140,65,33,8,cream)+
 repeat(5,i=>line('M'+(395+i*11)+' 145v22','#bd935e'))+oval(295,226,94,cream)+oval(295,226,84,dark)+oval(295,226,70,sea)+oval(295,226,59,dark)+oval(295,226,44,'#384857')+oval(278,207,17,'#9bc2c0')+gleam(306,248)+stud(154,145)+oval(163,199,11,rust)+stud(446,264),
 'M146 261h40m-36 6h23m215-20h41m-229-95h38');
// Clock with raised ears and a visible winding dial.
add('M172 131L172 64Q179 49 199 63L249 92Q300 77 349 92L404 57Q424 53 424 78L422 138Q478 241 407 301L431 339H364L350 323Q292 341 250 324L237 339H172L194 302Q125 238 172 131Z',gold,
 fill('M188 125L185 75L231 102ZM371 103L410 76L403 126Z',pink)+oval(299,214,130,cream,113)+oval(299,214,112,'#fff6dc',98)+
 repeat(12,i=>`<g transform="rotate(${i*30} 299 214)">${line('M299 128v'+(i%3?6:13),rust,4)}</g>`)+eyes(299,223,48)+line('M247 176L299 214L363 167',dark,7)+oval(299,214,10,rust)+line('M174 223l-27-7m27 17-23 2m270-18 27-9m-24 22 27 1'),
 'M222 308l10-12m-6 17 9-10M315 96l21 2');
add('M146 348V166Q143 95 234 90H368Q449 95 453 167V348Z',rust,
 fill('M168 346V169Q171 108 230 109H360Q420 115 421 170V346Z','#e99369')+box(187,141,217,40,9,dark)+box(179,125,233,28,8,rust)+line('M194 135h202',cream,4)+
 box(188,198,214,125,10,rust)+fill('M220 221H365V304H220Z',cream)+line('M220 222L292 275L365 222M220 304L273 261M365 304L313 261')+oval(292,269,13,rust)+stud(200,211)+stud(389,311)+line('M158 179v122M432 173v145','#9f4c38',4),
 'M177 192l32-1m146-82 27 4m-204 220h29');
add('M119 139Q119 118 146 119H231V102Q232 74 258 74H342Q369 74 369 102V119H451Q479 119 480 148V308Q479 336 452 336H142Q118 332 119 312Z M252 119H347V103Q347 96 336 96H263Q252 97 252 103Z', '#ae714d',
 box(132,133,333,188,17,'#da9959')+line('M128 184H471M127 191H470',ink)+[191,385].map(x=>box(x,121,30,212,5,'#90563f')+box(x-6,171,42,42,6,gold)+box(x,178,30,26,3,'#99583f')+stud(x+15,192)+stud(x+15,304)).join('')+
 fill('M242 234L334 209L357 281L265 306Z',cream)+fill('M262 282L286 241L307 257L317 243L341 272Z',sea)+oval(322,229,8,rust)+box(272,151,56,52,7,gold)+oval(300,177,7,dark)+line('M300 180v11',dark,5),
 'M140 149h31m59 147 19-6m176-67h33m-31 7h24');
add('M158 117L168 62L236 99Q299 74 360 99L430 59L439 117Q476 172 439 238L454 302L392 296Q363 353 300 342Q219 355 194 296L139 308L153 232Q123 164 158 117Z',blue,
 oval(298,248,104,'#f6d5a3',88)+fill('M175 97L225 119Q142 127 175 229ZM421 95L369 117Q447 126 416 234Z',sea)+
 [228,365].map(x=>oval(x,173,69,cream)+oval(x,174,51,'#fff6d8')+oval(x,173,32,dark)+oval(x-9,161,10,cream)).join('')+fill('M278 205L316 205L297 232Z',gold)+repeat(3,i=>line('M'+(236+i*10)+' '+(240+i*24)+'q12 18 26 1t26 0t26 0t26 0','#c47f49',3))+line('M158 255l4 19 14-18M428 253l-8 22-11-20',cream,4),
 'M165 193l10 14m243-4 12-17m-70 100 13-16');
add('M142 306V205Q145 171 178 171H211L199 124Q177 77 246 72Q291 63 317 82Q385 47 409 100L385 172H412Q451 173 454 207V306Q453 323 431 323H420V342H376V323H219V342H174V323H160Q142 322 142 306Z',sea,
 fill('M221 187L210 128C174 62 294 71 312 98C357 60 428 88 390 133L377 187Z',gold)+fill('M238 175L228 124Q208 77 310 115Q394 72 372 131L363 177Z',cream)+eyes(303,128,36)+box(154,176,288,141,32,'#88bcb0')+line('M185 193h215',dark,6)+box(177,214,187,79,32,sea)+flower(270,252)+oval(404,273,22,cream)+line('M405 270l9-11M404 222v23',dark,5)+gleam(176,218),
 'M214 309h71m45-2h40m-97-100h35');
// Butterfly
add('M298 168Q196 44 107 105Q89 196 180 232Q115 317 217 342Q266 355 298 284Q356 384 431 320Q475 279 421 232Q508 176 481 99Q386 59 298 168Z',rust,
 [0,1].map(i=>`<g transform="translate(${i*596} 0) scale(${i?-1:1} 1)">`+fill('M283 213Q223 114 125 119Q118 221 283 228Z',gold)+fill('M279 249Q173 216 178 294Q224 365 279 249Z',sea)+oval(190,163,28,cream,22)+oval(189,163,13,sea)+oval(220,281,18,gold)+line('M281 227L135 127M281 246L205 318M271 186L257 146',ink)+line('M143 193q23 23 55 24M171 260l-6 23',cream,5)+'</g>').join('')+oval(298,232,18,dark,71)+oval(298,169,22,gold)+line('M292 150q-11-37-30-30m42 31q14-37 32-27')+line('M298 300q34 40 4 58t25 28',rust),
 'M176 114l19 5m196 1 24-6M230 310l14-12');
add('M173 290C70 126 243 34 337 66Q516 111 425 290L450 335Q306 369 146 335Z',blue,
 oval(300,190,137,'#acd2d3',122)+oval(329,127,32,cream)+fill('M172 225Q235 199 290 232T427 226L414 296H190Z','#fff4d5')+box(244,185,109,79,4,rust)+fill('M218 190L295 129L378 190Z','#f6ecce')+box(260,202,23,28,2,gold)+box(305,205,28,58,7,'#9d664d')+
 repeat(10,i=>oval(192+(i*83)%212,120+(i*61)%136,4,cream))+line('M190 176Q203 116 265 95M180 199l3-12','#f9f9dc',7)+fill('M174 280Q307 307 421 280L447 334Q300 361 149 334Z','#b3774e')+line('M178 296Q307 319 417 296M170 325Q302 351 429 325',gold,4)+oval(300,320,38,gold,14),
 'M362 102l24 19M221 319l28 3m117-4 33-6');
add('M148 201C148 28 448 28 448 201V260C444 376 150 376 148 260Z',sea,
 oval(298,197,151,'#8bb8a8',124)+oval(298,197,133,cream,110)+oval(298,197,119,'#e9ad92',98)+line('M152 226Q294 370 444 226',ink,3)+[271,326].map(x=>oval(x,154,17,cream,44)+oval(x,151,7,pink,27)).join('')+oval(299,220,67,cream,53)+eyes(299,211,27)+flower(214,177)+flower(385,218)+line('M273 328h50',gold,5),
 'M178 234l20 19m165 48 35-16M249 96l21-7');
add('M158 336V198L107 195L293 62L364 111V86H405V139L485 196H441V336Z',cream,
 fill('M120 192L294 66L474 192H439L295 104L161 192Z',rust)+line('M156 179L295 86L440 179',gold,5)+box(259,212,78,119,35,sea)+stud(315,277)+oval(299,160,24,blue)+line('M299 138v44M275 160h48',cream,4)+[182,361].map(x=>box(x,199,54,65,6,blue)+line('M'+(x+27)+' 200v62m-24-31h48',cream,4)+box(x-6,261,67,10,2,rust)).join('')+line('M161 311h96m81 0h99','#ba744e',6),
 'M172 286h19m-6 9h23m163-119 18 11');
add('M99 277V158Q99 110 144 110H415Q463 111 463 165V226L487 237V303H430Q414 372 355 334L342 304H236Q205 387 154 327L147 304H98Z',gold,
 box(111,139,338,99,21,cream)+repeat(5,i=>box(123+i*64,149,54,77,8,blue)+gleam(131+i*64,175))+line('M105 250h346M109 290h368',rust,6)+[191,385].map(x=>oval(x,304,41,dark)+oval(x,304,23,cream)+stud(x,304)).join('')+box(266,253,58,34,4,sea)+oval(459,270,11,cream)+line('M163 125h233',cream,4),
 'M111 265h26m-26 8h37m197 0h16');
add('M294 118L280 80L304 69L313 106Q359 38 418 76Q398 121 337 117C494 65 469 358 344 341L298 331C165 409 62 78 259 112Z',rust,
 fill('M311 111Q346 56 412 78Q383 116 311 111Z',sage)+line('M315 108l78-25')+oval(293,224,122,cream,105)+oval(293,224,104,'#f4d094',88)+repeat(12,i=>`<g transform="rotate(${i*30} 293 224)">${line('M293 147v11',ink,3)}</g>`)+line('M292 222l43-48',rust,8)+oval(293,224,24,sea)+stud(293,224)+line('M167 194q2-41 43-57',cream,6),
 'M391 286l16-19m-5 23 16-27M189 279l14 19');
add('M121 161H175Q210 56 296 57Q395 54 421 161H477L438 334H160Z M207 161H390Q362 83 296 84Q235 82 207 161Z',gold,
 box(124,162,349,35,9,'#b47949')+repeat(6,i=>line('M'+(143+i*3)+' '+(211+i*21)+'h'+(316-i*7),'#a76f43',5))+repeat(11,i=>line('M'+(158+i*28)+' 201l'+(5-i)*4+' 128','#f7d597',8))+fill('M151 167H279L224 266Z',rust)+line('M172 170L234 249M206 169L247 227M184 204H254M197 224H244',cream,4)+box(277,175,44,73,9,'#ae6541')+stud(299,227)+flower(388,239)+line('M198 155Q220 79 292 71',cream,4),
 'M232 121l16-14m99 7 13 11M315 312h57');
add('M212 119V73Q296 44 387 73V119Q436 151 437 255Q442 345 388 350H204Q145 340 159 233Q160 146 212 119Z',dark,
 box(213,69,172,60,14,sea)+repeat(10,i=>line('M'+(225+i*16)+' 81v30','#436968'))+oval(299,244,109,cream,96)+[253,344].map(x=>oval(x,183,59,cream)).join('')+eyes(299,173,50)+fill('M277 195Q300 174 320 195L298 209Z',gold)+fill('M178 215Q299 252 419 214L430 252Q308 286 166 251Z',rust)+line('M189 240q118 35 220 1',gold,5)+flower(366,254),
 'M201 277l12 23m188-34-7 19M248 114h29');
add('M194 143V70H400V143H450V228L486 315H110L148 228V143Z',sea,
 box(201,72,193,104,3,cream)+repeat(4,i=>line('M224 '+(96+i*12)+'h'+(110+i*8),'#956d50'))+box(125,143,350,22,9,dark)+box(157,171,284,59,8,'#8ec4ac')+oval(299,198,42,gold,20)+line('M175 233h250',dark,4)+repeat(2,j=>repeat(10,i=>oval(172+i*27-j*7,250+j*25,11,cream,10)))+box(221,291,153,15,6,dark)+stud(183,199)+stud(409,199),
 'M343 210l31-4m-15 11 25-5M166 300h31');
add('M150 172Q157 140 193 137H262L257 78H329V98H282L290 136H404Q442 138 449 170V289Q438 332 392 334H209Q149 326 150 279Z',rust,
 line('M118 92L479 60',dark,4)+oval(273,79,17,dark)+oval(317,76,16,dark)+box(161,146,277,97,20,cream)+repeat(3,i=>box(173+i*86,155,79,78,10,blue)+gleam(183+i*86,180))+line('M157 256H441M169 292H428',gold,5)+oval(301,278,45,cream,27)+fill('M267 290L290 263L301 278L313 258L337 290Z',sea)+line('M200 316h198',cream,5),
 'M191 267h34m-28 10h39m131-5h38');
add('M95 191C106 67 491 71 495 191Q468 333 382 337H209Q125 329 95 191Z',blue,
 oval(295,190,200,cream,97)+oval(295,189,183,sea,79)+oval(295,204,161,'#a7d0be',58)+fill('M189 190Q250 119 342 186L397 145L385 194L400 228L340 203Q253 275 189 190Z',rust)+oval(228,184,7,dark)+line('M253 163q29 25 0 66M275 166q29 27 0 62M301 176q27 20 0 46',cream,6)+oval(172,171,8,cream)+oval(191,150,5,cream)+line('M149 281Q290 349 444 283',cream,4),
 'M169 292l34 13m-19-3 23 11m172-13 42-13');
add('M159 303V183Q158 151 185 125C126 54 249 33 254 99Q299 87 345 98C391 28 472 88 413 134Q446 156 440 302Q438 345 390 343H213Q164 343 159 303Z','#ca8755',
 [213,383].map(x=>oval(x,102,28,pink)).join('')+box(171,104,258,228,71,'#dda061')+box(187,223,225,105,25,sea)+line('M195 248H405',cream,4)+box(255,226,26,49,6,'#965539')+stud(268,263)+oval(300,190,56,cream,36)+eyes(300,163,61)+oval(299,182,16,dark,10)+line('M299 193v7m0 0q-12 17-22 0m22 0q13 17 24 0',ink,3)+flower(357,277)+line('M185 199q-2-79 89-82',cream,4),
 'M202 274v22m8-14 1 20m166-169 15 16');
function svg(id){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 440"><defs><linearGradient id="wash" x2="24%" y2="100%"><stop stop-color="#ffedc0" stop-opacity=".36"/><stop offset=".48" stop-color="#fff8c9" stop-opacity=".03"/><stop offset="1" stop-color="#a75e25" stop-opacity=".17"/></linearGradient><pattern id="brushgrain" width="78" height="53" patternUnits="userSpaceOnUse"><path d="M0 18q19-9 48-5t30 3M8 21q31-6 58-2M29 8q12-5 20-1t-16 2ZM0 41q38 9 78-3M11 47q17 6 49-1" stroke="#76461c" fill="none" stroke-width="1.1" opacity=".16"/></pattern><clipPath id="object"><path d="${shapes[id]}"/></clipPath><pattern id="grain" width="11" height="11" patternUnits="userSpaceOnUse"><path d="M1 8 L4 6 M8 2 L10 1" stroke="#6e604e" stroke-width=".8" opacity=".19"/></pattern></defs><g stroke="#6b583e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${shapes[id]}" fill="${colors[id]}"/>${details[id]}<g clip-path="url(#object)"><g fill="none" stroke="#835131" stroke-width="1.6">${paintedTrim[id]}</g><path d="${surfaceMarks[id]}" fill="none" stroke="#786951" stroke-width="1.2" opacity=".62"/><path d="${shapes[id]}" fill="url(#wash)"/><path d="${shapes[id]}" fill="url(#grain)"/><path d="${shapes[id]}" fill="url(#brushgrain)"/></g><path d="${shapes[id]}" fill="none" stroke-width="2"/><path d="${shapes[id]}" fill="none" stroke-width=".7" transform="translate(2 -1)" opacity=".4"/>${id===0?wheel(185)+wheel(330):''}</g></svg>`;}
const api={shapes,svg,uri:id=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(id))};if(typeof module!=='undefined')module.exports=api;else root.RenewalArt=api;
})(typeof window==='undefined'?globalThis:window);
