(function(root){
'use strict';
const colors={fire:'#be8370',guard:'#839985',wind:'#7c9fa9'};
const icons={
battle:'M8 7l25 26M5 12l7-7M26 32l6-6M31 7L8 32M26 6l7 7M5 27l7 7',
elite:'M20 3l5 10 12 2-8 8 2 12-11-6-11 6 2-12-8-8 12-2z',
boss:'M6 12l8 6 6-12 6 12 8-6-4 21H10zM12 37h16',
port:'M20 5v27M12 12h16M8 23q0 12 12 12q12 0 12-12M4 25l4-4 4 4M28 25l4-4 4 4',
rest:'M7 23h25v11H7zM10 23V11h6v12M20 23V7h9v16M5 36h30',
event:'M9 8q11-5 22 0v24q-11-5-22 0zM20 6v25M13 13h3M24 13h3M13 19h3M24 19h3',
storm:'M20 2L8 22h11l-3 16 16-23H21z',

};
// The same miniature appears on the installed module, its two cards and the merchant's offer.
const drawings={
  cannon:'<path fill="#e99673" d="M5 26 27 8l7 8-22 17Z"/><path fill="#ffe0a3" d="m27 8 10-3-3 11Z"/><path d="M32 7l3 3M8 24l7 7M15 23l12-10"/><circle fill="#f2cd85" cx="20" cy="29" r="7"/><circle cx="20" cy="29" r="2"/>',
  magazine:'<path fill="#eab391" d="m6 12 24-5 5 22-24 5Z"/><path fill="#ffe4ad" d="m4 12 28-6 1 6-28 6Z"/><path d="m16 20 2 8m3-9 2 8m3-9 2 8"/>',
  scope:'<path fill="#eeb784" d="M4 23 29 7l7 13L8 30Z"/><ellipse fill="#b5cfce" cx="32" cy="13" rx="4" ry="8" transform="rotate(-28 32 13)"/><path d="m11 19 5 8m-1-11 5 9m2-1-8 11m8-11 7 10"/>',
  coil:'<path fill="#cc9077" d="M8 29h24l4 6H4Z"/><path fill="#f4c888" d="M16 30V12h9v18Z"/><path d="m12 18 16-4m-16 9 16-4m-16 9 16-4"/><circle cx="20" cy="9" r="6" fill="#ebad90"/>',
  flak:'<path fill="#f7c69d" d="M9 30C6 13 19 4 35 5q1 12-11 17l5 1q-7 9-20 7Z"/><path d="M4 36 28 12M16 24l1-8m-4 12 7-2"/>',
  mortar:'<path fill="#d88d70" d="M7 15Q4 23 14 32h13q9-9 6-17Z"/><ellipse cx="20" cy="14" rx="14" ry="6" fill="#ffdbab"/><ellipse cx="20" cy="15" rx="9" ry="3" fill="#a77258"/><path d="M12 26q8 4 16 0"/>',
  shield:'<path fill="#a6bc93" d="M5 10Q14 9 20 4q5 4 15 6-1 19-15 26Q6 30 5 10Z"/><path fill="#fff2cd" d="M11 14l9-4 9 4q-1 10-9 16-8-6-9-16Z"/><path d="M20 11v18"/>',
  mirror:'<path fill="#e9bc82" d="m15 21 5 4-11 11q-5 1-4-5Z"/><circle cx="23" cy="16" r="13" fill="#a0b693"/><circle cx="23" cy="16" r="10" fill="#c5dddf"/><path stroke="#fffcef" d="m17 16 6-6m-5 11 9-9"/>',
  hull:'<path fill="#deb184" d="M3 12q15 5 34-2-3 18-14 22H12Z"/><path d="M7 20q12 3 26-2M12 14l5 17m9-18-2 17"/><path fill="#9cb893" d="M5 26q14 4 30-1l-5 6q-8 4-21 1Z"/>',
  anchor:'<circle cx="20" cy="8" r="5" fill="#fde4ad"/><path d="M20 13v21M11 16h18M5 23q15 23 30 0M4 29l1-7 7 1m16 0 7-1 1 7" stroke="#547668" stroke-width="3"/>',
  repair:'<path fill="#eabb84" d="M8 6h19v28H8z"/><path fill="#b1c39e" d="M6 10h23v20H6Z"/><path d="m7 16 20-4M7 21l20-4M7 26l19-4m-4 5q4 10 12 7L33 8"/>',
  ward:'<path fill="#a7b997" d="M5 9q15-19 30 0v6H5Z"/><path d="m12 20-4 7m14-6-7 13m16-14-7 13" stroke="#7e9ea7" stroke-width="3"/>',
  shipHull:'<path fill="#efbc83" d="M3 24q19 3 34-2l-8 12H11Z"/><path d="M19 25V4"/><path fill="#b0ced3" d="M19 5 7 20h12Zm4 3 10 11h-10Z"/>',
  sail:'<path fill="#aecbd5" d="M18 4 5 28q14-5 30-3Q24 18 18 4Z"/><path fill="#fff4d9" d="M18 4q1 15-5 22l8-1q2-6-3-21Z"/><path d="M18 26v9M5 34q8 4 16 0t15-1"/>',
  turbine:'<path fill="#a4c1c9" d="M20 20Q0 3 19 4l1 16Q38 0 36 19l-16 1q20 18 1 16l-1-16Q2 40 4 21Z"/><circle fill="#f1c380" cx="20" cy="20" r="5"/>',
  compass:'<circle fill="#edc486" cx="20" cy="20" r="17"/><circle fill="#fff3d9" cx="20" cy="20" r="13"/><path fill="#9dbfc4" d="m12 30 5-13 11-7-5 13Z"/><path fill="#df8363" d="m17 17 11-7-5 13Z"/>',
  ballast:'<path fill="#e4c394" d="m13 8 15-1-4 8q24 22-4 21-27 0-4-21Z"/><path d="M13 15h14m-15 2h15M11 30l3-4m1 6 2-3"/>',
  dynamo:'<rect x="4" y="12" width="25" height="22" rx="5" fill="#9bbdc4"/><circle fill="#f3cd89" cx="16" cy="23" r="7"/><path d="m16 23 13-16h7" stroke-width="3"/>',
  kite:'<path fill="#91b8c8" d="M8 10 28 3l6 15-19 11Z"/><path fill="#fff2ce" d="m8 10 13 4-6 15ZM28 3l-7 11 13 4Z"/><path d="M15 29q-3 9-11 5"/>',
  tea:'<path fill="#aebf93" d="M6 13h23v12q-2 10-12 9T6 25Z"/><path d="M29 16q14-2 3 10h-4M14 9q-4-3 0-6m7 6q-4-3 0-6"/>',
  silk:'<path fill="#efa89a" d="M6 9q8 5 24-3l5 23Q15 38 10 32Z"/><path d="M11 11l4 22M16 11l4 22m-8-12q7 2 18-4"/>',
  ore:'<path fill="#9db5c8" d="M5 16 18 4l15 7 3 16-12 9L5 28Z"/><path fill="#fce2a6" d="m18 4 6 13-8 10-11-11Z"/><path d="M24 17l9-6M16 27l8 9"/>',
  fuel:'<path fill="#a5b8a0" d="M8 9h20v27H8Z"/><path fill="#ecd19e" d="M11 4h14v6H11Z"/><path d="m28 14 6 4v13h-6"/><path fill="#ffefc6" d="M18 15q11 15 0 15-10 0 0-15Z"/>',
  gold:'<circle cx="20" cy="20" r="17" fill="#f0c47d"/><circle cx="20" cy="20" r="13" fill="#ffe4aa"/><path fill="#f1bd68" d="m20 10 3 7 6 3-6 3-3 7-3-7-6-3 6-3Z"/>'
};
function illustration(id){
  return `<g fill="none" stroke="#695842" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">${drawings[id]}</g>`;
}
function icon(kind,cls=''){
  const body=drawings[kind]?illustration(kind):
    `<path d="${icons[kind]||icons.event}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<svg class="icon ${cls}" viewBox="0 0 40 40" aria-hidden="true">${body}</svg>`;
}
function cloud(x,y,s=1){return `<g transform="translate(${x} ${y}) scale(${s})" fill="#fffef8" stroke="#aab8b1" stroke-width="1" opacity=".7"><path d="M0 22Q-10 7 8 5Q16-14 35 2Q53-5 62 12Q88 8 87 24Q48 35 0 22Z"/><path d="M-18 34Q25 39 55 34" fill="none"/></g>`;}
function island(x,y,s=1,tint='#c3d0b6',house=false){return `<g transform="translate(${x} ${y}) scale(${s})" stroke="#6b7768" stroke-width="1.4" stroke-linejoin="round"><path d="M-66 5l32 40 17-9 18 29 24-39 19 2L68 0" fill="#c4c2ac"/><path d="M-34 7l17 29M9 9l-8 56M41 7L25 25" fill="none"/><path d="M-68 3Q-56-17-31-15Q-9-31 16-17Q44-19 68 1Q33 24-3 16Q-42 23-68 3Z" fill="${tint}"/><path d="M-63 2Q-21 15 7 7Q41 16 63 1" fill="none" opacity=".5"/><path d="M-48 22l9 8M-12 31l3 13M17 41l6-13" opacity=".45"/>${house?'<path d="M-17-14v-30h35v29M-23-44L0-65l24 21z" fill="#f8efe0"/><path d="M-23-44L0-65l24 21z" fill="#b48b77"/><path d="M-4-16v-17h9v17M-12-40v7h7v-7z" fill="#a3b7b6"/><path d="M30-5v-25m-8 10h16M40-2v-20" fill="none"/>':'<path d="M-22-12v-36m-14 16l14-24 15 24zM23-9v-29m-9 13l9-19 12 19z" fill="#8aa58c"/>'}<path d="M-37 33q-7 20-2 33M32 31q-6 17-1 26" fill="none" stroke="#859a83"/></g>`;}
function shipBody(type='swift',enemy=false){const tint=type==='bastion'?'#8b9b80':type==='ember'?'#c49378':'#87a6af';return `<g stroke="#566557" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M-118 13Q-75-22-15-18L117 4Q85 43-23 45Q-86 42-118 13Z" fill="${enemy?'#aa8e83':'#c9ac86'}"/><path d="M-112 15Q-43 36 107 9M-95 28Q-35 49 88 25M-62 7l7 28M0-3l1 44M59 0l-7 37" fill="none" opacity=".55"/><path d="M-10-16V-130L82-60-10-43M-13-126L-93-47-13-43" fill="${enemy?'#c5a39b':'#f7f2df'}"/><path d="M-10-130L15-83 81-60M-13-125l-24 71-56 7M-11-43l-1 26M-10-126l-62 140M78-60l16 72" fill="none"/><path d="M-95-45q-40 10-62 34l58 1 18-22M80-44q46 1 72 19l-48 13-16-10" fill="${tint}"/><path d="M-150-12l53-25M145-25L91-35" fill="none"/><path d="M-40-17v-30h41v28M-46-46l25-17 27 17z" fill="#f4eddb"/><path d="M-46-46l25-17 27 17z" fill="${tint}"/><path d="M-28-38h11v14h-11zM-9-37h5v7h-5z" fill="#688a8e"/><path d="M25-15v-20h25v24M31-35v24M25-27h25" fill="#bfa37d"/><path d="M-94 4l-15-8-13 17 11 3M-124 2v30M-135 17h23" fill="none"/><path d="M63 23v33m-7 0q7 8 14 0M-10-130l1-13 25 6-25 7" fill="${tint}"/><ellipse cx="16" cy="14" rx="5" ry="6" fill="#788d8c"/><ellipse cx="42" cy="14" rx="5" ry="6" fill="#788d8c"/><path d="M-82 19l14 6M-77 23l8 4M-34 34l19 2M67 25l12-5" opacity=".5"/></g>`;}
const revision='paper-2';
function ship(type='swift'){
  return `<img class="ship-art" src="assets/${type}.webp?v=${revision}" alt="">`;
}
const landmarks={port:'dock',rest:'camp',event:'crossroads',elite:'tower',boss:'tower'};
function landmark(kind){
  const file=kind==='storm'?'storm':'island-'+(landmarks[kind]||'ridge');
  return `<img class="island-art" src="assets/${file}.webp?v=${revision}" alt="">`;
}
function landscape(region=0){
  return `<div class="landscape sky-region-${region}" aria-hidden="true"></div>`;
}
function cardEmblem(id){
  const item=root.SkyData.cards[id].module||({shot:'cannon',brace:'shield',tack:'sail',supply:'compass'})[id];
  return icon(item,'card-emblem');
}
function moduleArt(id){
  const {shape,family}=root.SkyData.modules[id];
  const x0=28-10*(1+Math.max(...shape.map(p=>p[0]))), y0=25-10*(1+Math.max(...shape.map(p=>p[1])));
  const cells=shape.map(([x,y])=>`<rect x="${x0+20*x}" y="${y0+20*y}" width="18" height="18" rx="4"/>`).join('');
  return `<svg viewBox="-4 0 108 50" aria-hidden="true">
    <g fill="${colors[family]}" fill-opacity=".48" stroke="#766c59" stroke-width="1.5">${cells}</g>
    <g transform="translate(62 5)">${illustration(id)}</g>
  </svg>`;
}
function voyage(type,phase='depart'){
  const path=phase==='depart'?`<svg viewBox="0 0 500 260" aria-hidden="true">
    <path d="M202 169Q242 188 267 152T322 126" stroke="#b57839" stroke-width="4" stroke-linecap="round" stroke-dasharray="5 10" fill="none"/>
    <path d="m310 117 14 10-16 5" fill="none" stroke="#b57839" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M15 200q14-9 31-3m-38 16q15-8 28-6" fill="none" stroke="#a6b9b8" stroke-width="2" stroke-linecap="round"/>
  </svg>`:'';
  return `<div aria-hidden="true" class="voyage ${phase}">${path}${ship(type)}${phase==='lost'?'':landmark('port')}</div>`;
}
function routeExample(type){
  return `<div class="chart-example" aria-hidden="true">
    <svg viewBox="0 0 200 112" fill="none" stroke="#a76027" stroke-width="2.5" stroke-linecap="round">
      <path d="M58 55 C100 55 94 27 135 27 M58 55 C100 55 94 86 135 86" stroke-dasharray="3 5"/>
      <path d="m129 21 8 6-8 5m0 48 8 6-8 5"/>
    </svg>${ship(type)}${landmark('rest')}${landmark('event')}
  </div>`;
}
root.SkyArt={icon,ship,shipBody,landmark,landscape,cardEmblem,moduleArt,island,cloud,colors,voyage,routeExample};
})(typeof window!=='undefined'?window:globalThis);
