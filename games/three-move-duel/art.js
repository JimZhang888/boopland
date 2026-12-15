(function(root) {
  'use strict';
  const inks={
    hero:['#568681','#9dc6b5','#335a59','#573f35','#e5bd70'],
    pine:['#c66342','#edaa78','#883e33','#49362c','#e7b259'],
    rain:['#716c9b','#bbb6d4','#50456b','#3f3846','#93bfc9'],
    swallow:['#779354','#c1cf8a','#455831','#633f30','#e48a59'],
    fox:['#bd8039','#f4cd80','#85482e','#503837','#8a4941']
  };
  const star=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" stroke="#a26431" stroke-width="1.5" stroke-linejoin="round">
    <path d="M0-16L4-6 15-5 8 3 10 14 0 9 -10 14 -8 3 -15-5 -4-6Z" fill="#f6ce64"/>
    <path d="M0 0V-15L4-6 15-5ZM0 0L10 14 0 9 -10 14Z" fill="#e9a548" stroke="none"/>
    <path d="M-10-4l7-1 2-6" fill="none" stroke="#fff9db"/></g>`;
  // The front arm pivots independently. The body is pinned at the feet.
  function doll(who) {
    const [coat,light,dark,hair,trim]=inks[who];
    const hats={
      hero:`<path d="M-25-144Q-56-171-66-143T-87-114Q-73-111-65-119Q-75-98-91-96Q-51-88-43-120Q-41-136-25-131Z" fill="${hair}"/>
       <path d="M-35-146Q-54-153-60-135T-69-118M-45-133Q-50-109-67-105" stroke="#9b7360" fill="none"/>
       <path d="M-24-141Q-43-128-61-131T-90-124Q-76-125-59-121T-25-130M-28-136Q-59-120-70-95L-61-99Q-50-120-23-129" fill="${light}"/>
       <path d="M-35-139Q-41-148-31-150L-22-143 -25-132Z" fill="${coat}"/>`,
      swallow:`<path d="M-14-138Q-35-160-64-150Q-52-146-46-134Q-75-139-81-119Q-56-121-31-111Z" fill="${coat}"/>
        <path d="M-16-130L-54-144M-27-128L-68-124" stroke="${light}"/>`,
      rain:`<path d="M-21-139Q-45-165-55-142Q-62-126-34-119Z" fill="${hair}"/><path d="M-33-136Q-54-119-49-90L-34-106Z" fill="${light}"/>`,
      fox:'',pine:''
    };
    const top={
      pine:`<path d="M-65-123Q-47-147-4-162Q3-164 12-157L59-133Q40-126-65-123Z" fill="#ebbd73"/>
        <path d="M-57-129L49-136M-30-129L-3-161 -13-130M-48-129L-4-159 27-134M-3-158L5-133M10-156L39-135M-60-125L50-134" fill="none" stroke="#946539" stroke-width="1.1"/>
        <path d="M-24-145Q-1-152 20-148M-43-136L34-142" fill="none" stroke="#fff2bc"/>
        <path d="M-10-161Q-7-170 3-165L7-160Z" fill="${dark}"/>
        <path d="M-25-127Q-23-77 11-90" fill="none" stroke="#a65c34"/>`,
      rain:`<path d="M-42-116Q-36-150-3-150Q27-147 37-129Q1-148-42-116" fill="${coat}"/>
        <path d="M-40-122Q-21-145 14-140" fill="none" stroke="${light}" stroke-width="4"/>
        <path d="M-31-132Q-10-119-31-111Q-52-119-31-132" fill="${trim}"/><circle cx="-30" cy="-119" r="3" fill="#fff5df"/>`,
      swallow:`<path d="M-45-124Q-31-156 7-147L28-128Q-16-143-45-112Z" fill="${coat}"/>
        <path d="M-38-124Q-20-145 17-137" stroke="${light}" fill="none" stroke-width="4"/>
        <path d="M-33-123L-51-147 -23-133 -18-153 -15-126Z" fill="${trim}"/>`,
      fox:`<path d="M-38-111L-56-155 -24-146Q-10-155 10-147L31-164 34-128 21-114Q-6-140-38-111Z" fill="#fdf0cb"/>
        <path d="M-47-147L-33-142 -39-131ZM16-144L27-154 28-136Z" fill="${coat}"/>
        <path d="M-27-135L-15-131M7-134L14-139" stroke="${dark}" stroke-width="3"/>`,
      hero:''
    };
    return `<g stroke="#543f34" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85">
      <path d="M-28-55L-4-44 -26-11 -41-7 -46-18Z M2-44L19-54 37-14 18-9Z" fill="#efddae"/>
      <path d="M-44-20L-25-16 -29-6 -21-4 -20 0 -53 0ZM17-15L34-20 39-8Q51-7 49 0L21 0Z" fill="#785442"/>
      <path d="M-49-4L-24-3M22-4L46-4M-42-14L-32-12M25-13L34-16" fill="none" stroke="#cfa372"/>
      <g class="ribbons"><path d="M-4-82Q-25-96-52-87T-85-92Q-80-74-57-75T-18-67" fill="${coat}"/>
      <path d="M-15-79Q-25-95-60-67L-75-69 -70-61Q-45-57-26-76" fill="${light}"/></g>
      <path d="M-20-76L-39-56 -49-58 -55-47 -39-40 -12-55Z" fill="${dark}"/>
      <path d="M-20-86Q-34-76-27-61Q-31-43-61-34L-37-32 -44-24Q-20-20-6-35L10-25 17-35 37-39Q20-45 17-84Z" fill="${coat}"/>
      <path d="M-26-48L-41-36 -31-36 -33-31 -16-38 -7-54M-4-52L-5-40 8-33 14-42Z" fill="${light}" stroke="none"/>
      <path d="M-18-81L2-59 21-80 14-87 2-72 -12-88Z" fill="#fff1ce"/>
      <path d="M-28-62Q-7-56 19-63L22-54Q-6-49-27-53Z" fill="${dark}"/>
      <path d="M-25-59L16-58M-39-28L-25-29M6-31L-1-36" stroke="${trim}" stroke-width="1.2" stroke-dasharray="3 3"/>
      <circle cx="-13" cy="-56" r="5" fill="${trim}"/><circle cx="-14" cy="-57" r="1" fill="#ffedc7"/>
      <g class="head">${hats[who]}
      <path d="M-27-89Q-49-109-33-134Q-19-154 13-142Q44-136 33-111L9-88 -23-87 -37-80Z" fill="${hair}"/>
      <path d="M-22-119Q-33-85 4-83Q37-82 33-111L28-129 2-134Z" fill="#fbd6b5"/>
      <path d="M-34-113Q-14-106 8-129Q-6-122-9-109Q15-117 24-130Q24-118 38-113Q36-142 11-143Q-25-148-34-113Z" fill="${hair}" stroke="none"/>
      <path d="M-31-121Q-18-143 10-138M-26-116Q-4-132 4-131M21-134L30-125" stroke="#9d7560" fill="none" stroke-width="1.4"/>
      <path d="M-17-107Q-27-116-29-105Q-29-97-17-96" fill="#f8c9a8"/>
      <path d="M-24-105l3 3M19-93q3 2 6-1" fill="none" stroke="#98614d" stroke-width="1.2"/>
      <ellipse cx="0" cy="-96" rx="7" ry="3.5" fill="#ec9079" stroke="none" opacity=".7"/>
      <path d="M6-113L16-109" stroke="${hair}" stroke-width="2.5"/>
      <g class="eye"><ellipse cx="13" cy="-103" rx="3.6" ry="6.2" fill="#483631" stroke="none"/><circle cx="14" cy="-106" r="1.25" fill="white" stroke="none"/></g>
      <path d="M-4-97l-2 2M1-97l-2 2M5-97l-2 2" stroke="#bb735d" stroke-width="1"/>
      ${top[who]}</g>
      <g class="arm">
      <path d="M-16-76Q-4-87 6-73L14-70 28-80 39-64Q15-40-7-56" fill="${light}"/>
      <path d="M-12-70Q-2-68 4-60L17-58M5-65L13-62" stroke="${coat}" fill="none"/>
      <path d="M22-77L34-59 42-64 31-83Z" fill="${dark}"/>
      <path d="M33-79Q41-92 44-82Q56-85 51-74Q53-68 40-67Z" fill="#ffdcbd"/>
      ${star(50,-88,.74)}</g>
      <g class="bubble" fill="#8bb4b6" fill-opacity=".5" stroke="#477478"><path d="M35-121Q48-108 68-108Q70-61 40-41Q8-59 8-108Q22-108 35-121Z"/><path d="M36-110Q46-102 60-101Q61-71 41-53" fill="none" stroke="#fff8de" stroke-width="3"/></g>
    </g>`;
  }
  const x=(i,n)=>500+(i-(n-1)/2)*144;
  const y=(i,n)=>250+Math.pow(i-(n-1)/2,2)*1.45;
  function scene(n,style) {
    let html='<image href="./stonework.webp" x="-265" y="218" width="1530" height="190" preserveAspectRatio="none"/>';
    for(let i=0;i<n;i++) {
      html+=`<g class="cell-mark" transform="translate(${x(i,n)} ${y(i,n)})" stroke-linejoin="round">
        <path d="M-70-2Q-70-12-59-14L59-13Q69-12 70-1L68 26Q68 32 59 34L-62 32Q-69 32-69 25Z" fill="#c4a575" stroke="#825e48" stroke-width="2"/>
        <path class="tile" d="M-70-3Q-70-11-59-13L59-13Q69-12 70-1L69 18Q69 26 60 27L-61 26Q-70 25-70 18Z" stroke="#916c51" stroke-width="2"/>
        <path d="M-64-4Q-61-10-54-9L58-9M63 11L63 17" stroke="#fffbe9" stroke-width="2" opacity=".76" fill="none"/>
        <path d="M-58 15l6-6m1 7 6-7m82 9 12-1m-10 4 15-1" stroke="#785c37" opacity=".46" stroke-width="1.3"/>
        <text y="20" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="34">${i+1}</text>
        <g class="tile-star">${star(-37,7,1.1)}</g></g>`;
    }
    for (const [id,who,flip] of [['hero','hero',1],['rival',style,-1]]) {
      html+=`<g id="${id}-actor"><ellipse cy="0" rx="58" ry="6" fill="#5f4a33" opacity=".21"/>
      <g transform="scale(${flip} 1)"><g class="upright"><g class="pose">${doll(who)}</g></g>
      <g class="impact">${star(8,-129)}${star(-26,-111,.62)}${star(35,-101,.72)}
        <path d="M42-138l14-16M51-124l23-5M47-113l14 4" stroke="#a9533b" stroke-width="4" stroke-linecap="round"/></g></g>
      </g>`;
    }
    return html;
  }
  const avatar=who=>`<svg aria-hidden="true" viewBox="-100 -175 180 185">${doll(who)}</svg>`;
  root.DuelArt={scene,avatar,star,x,y};
})(globalThis);
