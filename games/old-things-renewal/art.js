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
function svg(id){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 440"><defs><linearGradient id="wash" x2="24%" y2="100%"><stop stop-color="#ffedc0" stop-opacity=".36"/><stop offset=".48" stop-color="#fff8c9" stop-opacity=".03"/><stop offset="1" stop-color="#a75e25" stop-opacity=".17"/></linearGradient><pattern id="brushgrain" width="78" height="53" patternUnits="userSpaceOnUse"><path d="M0 18q19-9 48-5t30 3M8 21q31-6 58-2M29 8q12-5 20-1t-16 2ZM0 41q38 9 78-3M11 47q17 6 49-1" stroke="#76461c" fill="none" stroke-width="1.1" opacity=".16"/></pattern><clipPath id="object"><path d="${shapes[id]}"/></clipPath><pattern id="grain" width="11" height="11" patternUnits="userSpaceOnUse"><path d="M1 8 L4 6 M8 2 L10 1" stroke="#6e604e" stroke-width=".8" opacity=".19"/></pattern></defs><g stroke="#6b583e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${shapes[id]}" fill="${colors[id]}"/>${details[id]}<g clip-path="url(#object)"><g fill="none" stroke="#835131" stroke-width="1.6">${paintedTrim[id]}</g><path d="${surfaceMarks[id]}" fill="none" stroke="#786951" stroke-width="1.2" opacity=".62"/><path d="${shapes[id]}" fill="url(#wash)"/><path d="${shapes[id]}" fill="url(#grain)"/><path d="${shapes[id]}" fill="url(#brushgrain)"/></g><path d="${shapes[id]}" fill="none" stroke-width="2"/><path d="${shapes[id]}" fill="none" stroke-width=".7" transform="translate(2 -1)" opacity=".4"/>${id===0?wheel(185)+wheel(330):''}</g></svg>`;}
const api={shapes,svg,uri:id=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(id))};if(typeof module!=='undefined')module.exports=api;else root.RenewalArt=api;
})(typeof window==='undefined'?globalThis:window);
