'use strict';
// Optional authoring utility. The delivered game itself never runs Node or fetches data.
const fs=require('node:fs');
const path=require('node:path');
const E=require('./engine.js');
const S=require('./scene.js');
const L=require('./locales.js');
const fragment=(svg)=>svg.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
const scene=E.scene(0,'post-4');
const cover=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 400" fill="none" stroke="#566054" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
<title>The Odd Passage — an illustrated corridor and an observer’s notebook</title>
<defs><clipPath id="lens"><circle cx="510" cy="294" r="49"/></clipPath><pattern id="notepaper" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M1 3h1m3 3h1" stroke="#a99e7b" stroke-width=".6" opacity=".25"/></pattern></defs>
<g transform="scale(.7333333333 .7407407407)">${fragment(S.render(scene,{prefix:'cover'}))}</g>
<!-- Pencil marks show the two possible paths through the repeating corridor. -->
<g stroke="#82977b" stroke-width="3" opacity=".75"><path d="M327 363v-41m-12 13 12-15 12 15M297 363v-24q-2-19-18-16q-16 2-15 21v12m-11-13 11 15 12-14"/></g>
<!-- A folded keeper's notebook, drawn in the foreground. -->
<g transform="translate(45 304) rotate(-9)">
<path d="m-5 2 126-2 5 83-125 3Z" fill="#b7baa1" opacity=".5" stroke="none"/>
<path d="M0 0q24-8 62-3q30-8 60-1v79q-32-7-60 2q-31-8-62 1Z" fill="#f7f0da"/>
<path d="M62-3v80M6 6q24-5 50-2m12-2q24-5 46-1M6 68q23-4 49 1m14-1q20-4 44-1" stroke="#b2ac91" stroke-width="1"/>
<path d="M0 0q24-8 62-3q30-8 60-1v79q-32-7-60 2q-31-8-62 1Z" fill="url(#notepaper)" stroke="none"/>
<g transform="translate(12 18)"><path d="m0 4 14-4 14 4-14 5Z" fill="#d4bd96"/><path d="M0 4v17l14 6V9m14-5v17l-14 6" fill="#c8ad83"/><path d="m5 5 14 4v15" stroke="#8f866b" stroke-width=".8"/><path d="M-3 32h37m-37 6h26m-26 6h32" stroke="#b3b79b" stroke-width="1"/></g>
<g transform="translate(81 25)"><circle r="11" fill="#dae2c8"/><path d="m-5 0 4 5 8-11" stroke="#697e5c" stroke-width="2"/><path d="M-9 21h29m-29 6h23m-23 6h27" stroke="#b3b79b" stroke-width="1"/></g>
<path d="m8 84 104-3 3 5-102 3Z" fill="#7a8971"/><path d="m8 84-10 3 15 2Z" fill="#d8bc94"/><path d="m-2 87 5-1v2Z" fill="#566054"/>
</g>
<!-- The lens enlarges an actual floating parcel from the scene. -->
<path d="m547 332 32 40" stroke="#aaa17e" stroke-width="15"/><path d="m547 332 32 40" stroke="#5f6f61" stroke-width="10"/>
<circle cx="510" cy="294" r="56" fill="#b9b49a"/><circle cx="510" cy="294" r="51" fill="#f5f0dc"/>
<g clip-path="url(#lens)"><svg x="461" y="245" width="98" height="98" viewBox="160 283 165 165">${fragment(S.render(scene,{prefix:'lens-scene'}))}</svg></g>
<circle cx="510" cy="294" r="49"/><path d="M477 271q9-13 22-14m-24 21 3-4" stroke="#fff8e1" stroke-width="3"/>
<path d="M6 8h647v384H7Z" stroke="#7d8a6d" stroke-width="1" opacity=".6"/>
</svg>`;
fs.writeFileSync(path.join(__dirname,'cover.svg'),cover);
const locales={};
for(const lang of ['en','ja','ko','fr','de','es','pt-BR'])locales[lang]={title:L[lang].title,description:L[lang].description};
fs.writeFileSync(path.join(__dirname,'catalog-entry.json'),JSON.stringify({title:L['zh-CN'].title,description:L['zh-CN'].description,path:'./games/corridor-anomalies/index.html',category:'解谜',color:'#dce5d8',cover:'./games/corridor-anomalies/cover.svg',locales},null,2)+'\n');
console.log('Generated cover.svg and catalog-entry.json');
