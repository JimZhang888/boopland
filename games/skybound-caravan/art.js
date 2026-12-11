(function(root){
'use strict';
const colors={fire:'#be8370',guard:'#839985',wind:'#7c9fa9'};
const icons={
fire:'M11 29L31 9M23 8l10 10M8 25l10 10M20 20l9 9M8 33l-3 3',
guard:'M20 4L34 10V22Q32 32 20 38Q8 32 6 22V10ZM20 10v21M12 20h16',
wind:'M5 13h21q10 0 8-7q-2-5-7-1M5 20h22q12 0 9 9q-3 6-8 1M8 28h9',
battle:'M8 7l25 26M5 12l7-7M26 32l6-6M31 7L8 32M26 6l7 7M5 27l7 7',
elite:'M20 3l5 10 12 2-8 8 2 12-11-6-11 6 2-12-8-8 12-2z',
boss:'M6 12l8 6 6-12 6 12 8-6-4 21H10zM12 37h16',
port:'M20 5v27M12 12h16M8 23q0 12 12 12q12 0 12-12M4 25l4-4 4 4M28 25l4-4 4 4',
rest:'M7 23h25v11H7zM10 23V11h6v12M20 23V7h9v16M5 36h30',
event:'M9 8q11-5 22 0v24q-11-5-22 0zM20 6v25M13 13h3M24 13h3M13 19h3M24 19h3',
storm:'M20 2L8 22h11l-3 16 16-23H21z',
fuel:'M12 8h16v29H10V10zM13 3h14v5M16 16h8M28 13l6 6v14h-4',
gold:'M20 4a16 16 0 1 0 0 32a16 16 0 1 0 0-32M20 11v18M25 14q-12-7-10 4q0 3 6 3q10 3-2 7',
hull:'M4 19l8 15h19l6-15zM20 3v16M20 5L8 17h12M23 7l9 10h-9',
tea:'M9 12h21v20H9zM30 16q12 0 3 10h-3M15 7l2-4M24 7l2-4',
silk:'M8 6q10 5 24 0v27q-14 5-24 0zM14 8v26M25 8v26',
ore:'M20 3l16 12-7 20H11L4 15zM4 15h32M20 3l9 12-9 20-9-20z'
};
function icon(kind,cls=''){const path=icons[kind]||icons[DUMMY(kind)];return `<svg class="icon ${cls}" viewBox="0 0 40 40" aria-hidden="true"><path d="${path||icons.event}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;}
function DUMMY(k){return root.SkyData?.modules[k]?.family||'event';}
function cloud(x,y,s=1){return `<g transform="translate(${x} ${y}) scale(${s})" fill="#fffef8" stroke="#aab8b1" stroke-width="1" opacity=".7"><path d="M0 22Q-10 7 8 5Q16-14 35 2Q53-5 62 12Q88 8 87 24Q48 35 0 22Z"/><path d="M-18 34Q25 39 55 34" fill="none"/></g>`;}
function island(x,y,s=1,tint='#c3d0b6',house=false){return `<g transform="translate(${x} ${y}) scale(${s})" stroke="#6b7768" stroke-width="1.4" stroke-linejoin="round"><path d="M-66 5l32 40 17-9 18 29 24-39 19 2L68 0" fill="#c4c2ac"/><path d="M-34 7l17 29M9 9l-8 56M41 7L25 25" fill="none"/><path d="M-68 3Q-56-17-31-15Q-9-31 16-17Q44-19 68 1Q33 24-3 16Q-42 23-68 3Z" fill="${tint}"/><path d="M-63 2Q-21 15 7 7Q41 16 63 1" fill="none" opacity=".5"/><path d="M-48 22l9 8M-12 31l3 13M17 41l6-13" opacity=".45"/>${house?'<path d="M-17-14v-30h35v29M-23-44L0-65l24 21z" fill="#f8efe0"/><path d="M-23-44L0-65l24 21z" fill="#b48b77"/><path d="M-4-16v-17h9v17M-12-40v7h7v-7z" fill="#a3b7b6"/><path d="M30-5v-25m-8 10h16M40-2v-20" fill="none"/>':'<path d="M-22-12v-36m-14 16l14-24 15 24zM23-9v-29m-9 13l9-19 12 19z" fill="#8aa58c"/>'}<path d="M-37 33q-7 20-2 33M32 31q-6 17-1 26" fill="none" stroke="#859a83"/></g>`;}
function shipBody(type='swift',enemy=false){const tint=type==='bastion'?'#8b9b80':type==='ember'?'#c49378':'#87a6af';return `<g stroke="#566557" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M-118 13Q-75-22-15-18L117 4Q85 43-23 45Q-86 42-118 13Z" fill="${enemy?'#aa8e83':'#c9ac86'}"/><path d="M-112 15Q-43 36 107 9M-95 28Q-35 49 88 25M-62 7l7 28M0-3l1 44M59 0l-7 37" fill="none" opacity=".55"/><path d="M-10-16V-130L82-60-10-43M-13-126L-93-47-13-43" fill="${enemy?'#c5a39b':'#f7f2df'}"/><path d="M-10-130L15-83 81-60M-13-125l-24 71-56 7M-11-43l-1 26M-10-126l-62 140M78-60l16 72" fill="none"/><path d="M-95-45q-40 10-62 34l58 1 18-22M80-44q46 1 72 19l-48 13-16-10" fill="${tint}"/><path d="M-150-12l53-25M145-25L91-35" fill="none"/><path d="M-40-17v-30h41v28M-46-46l25-17 27 17z" fill="#f4eddb"/><path d="M-46-46l25-17 27 17z" fill="${tint}"/><path d="M-28-38h11v14h-11zM-9-37h5v7h-5z" fill="#688a8e"/><path d="M25-15v-20h25v24M31-35v24M25-27h25" fill="#bfa37d"/><path d="M-94 4l-15-8-13 17 11 3M-124 2v30M-135 17h23" fill="none"/><path d="M63 23v33m-7 0q7 8 14 0M-10-130l1-13 25 6-25 7" fill="${tint}"/><ellipse cx="16" cy="14" rx="5" ry="6" fill="#788d8c"/><ellipse cx="42" cy="14" rx="5" ry="6" fill="#788d8c"/><path d="M-82 19l14 6M-77 23l8 4M-34 34l19 2M67 25l12-5" opacity=".5"/></g>`;}
function ship(type='swift'){
  return `<img class="ship-art" src="assets/${type}.webp" alt="">`;
}
const landmarks={port:'dock',rest:'camp',event:'camp',elite:'tower',boss:'tower'};
function landmark(kind){
  return `<img class="island-art" src="assets/island-${landmarks[kind]||'ridge'}.webp" alt="">`;
}
function landscape(region=0){
  return `<div class="landscape sky-region-${region}" aria-hidden="true"></div>`;
}

// Colored pencil emblems are reserved for the larger faces of the playing cards.
const emblems={
  fire:`<path fill="#ce9478" d="M20 39l4-8 35-13 4 9-33 16z"/><path fill="#ead0a8" d="M53 19l6-3 5 12-7 3zM21 35l5-2 4 11-6 2z"/><path fill="#bc9b73" d="M25 45l22-7 6 8-25 5z"/><circle cx="34" cy="47" r="7" fill="#e7ca96"/><circle cx="34" cy="47" r="2" fill="#92806a"/><path d="M30 32l18-6M66 19l6-4m-5 10 8-1" fill="none"/>`,
  guard:`<path fill="#b0bda3" d="M23 18q12 1 23-6 11 6 23 6-1 25-23 37-20-9-23-37z"/><path fill="#e8e6cc" d="M29 23q10 0 17-5 8 5 17 5-2 18-17 27-14-8-17-27z"/><path d="M46 20v28m-11-16 20-5m-17 11 16-4" fill="none" stroke="#9d9e7c"/><circle cx="28" cy="20" r="1" fill="#776f5d"/><circle cx="64" cy="20" r="1" fill="#776f5d"/>`,
  wind:`<path d="M32 53l7-42" fill="none" stroke-width="2.6"/><path fill="#a3b8bb" d="M38 16q11-6 21-2 10 4 19 0-7 12-17 13-12-1-25 6z"/><path fill="#f4edda" d="M48 14l-3 15 8-2 3-14z"/><path fill="none" d="M21 31l-8 2m13 4-16 5m49-6q8 1 13-3"/><path d="M26 53l12 1" fill="none"/>`
};
function cardEmblem(family){
  return `<svg viewBox="0 0 90 60" class="card-emblem" aria-hidden="true"><g stroke="#6c6555" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${emblems[family]}</g></svg>`;
}
function moduleArt(id){const m=root.SkyData.modules[id];return `<svg viewBox="0 0 120 76" aria-hidden="true"><g fill="${colors[m.family]}" fill-opacity=".3" stroke="#697666" stroke-width="1.5">${m.shape.map(([x,y])=>`<rect x="${20+x*24}" y="${8+y*24}" width="23" height="23" rx="3"/>`).join('')}</g><g transform="translate(70 24) scale(.8)" fill="none" stroke="#52644f" stroke-width="2"><path d="${icons[m.family]}"/></g></svg>`;}
root.SkyArt={icon,ship,shipBody,landmark,landscape,cardEmblem,moduleArt,island,cloud,colors};
})(typeof window!=='undefined'?window:globalThis);
