(function(){
  const wrap=(body,box='0 0 100 100')=>`<svg viewBox="${box}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const paths={
    attack:'<path d="m24 76 38-55 16 12-41 53z" fill="#d8bc91"/><path d="m62 21 16 12 4-22z" fill="#eee5cd"/><path d="m77 17 5-6-1 8" fill="currentColor"/><path d="m28 70 15 11m-12-17 15 10M59 29 34 66"/><path d="m16 84 17-4m22-1 13-8" opacity=".4"/>',
    skill:'<path d="m50 14 29 13-6 42-23 17-24-17-6-42z" fill="#bbcdbb"/><path d="M50 14v72m-30-59 30 16 29-16M26 69l24-26 23 26"/><path d="m32 38 8 4m22-4 7-3m-33 29 6 4" stroke-width="1"/>',
    power:'<path d="M30 31h40l-5 47H35z" fill="#e7d5a1"/><path d="m25 31 25-14 25 14M50 17V8m-15 70 15 8 15-8"/><path d="M50 41q-16 18-1 26 17-6 1-26z" fill="#bc9868"/><path d="m22 49-9-3m67 3 8-3m-67 19-7 3m66-3 7 3"/>',
    ink:'<path d="M28 37h44l-4 44H32z" fill="#90afad"/><path d="M36 25h28v13H36z" fill="#c9b38c"/><path d="m36 55 28 17m-28 0 28-17" stroke="#edf1df"/><path d="m27 88 42-1M48 14q8-9 10-11" opacity=".5"/>',
    camp:'<path d="m16 76 34-58 35 58z" fill="#d8c5a0"/><path d="m50 18 3 58m0-34-18 34h34z" fill="#9aab96"/><path d="m11 78 76 1M31 22l4-8m39 7 4-6"/>',
    shop:'<path d="M21 43h59v41H21z" fill="#e2d6b8"/><path d="m17 43 9-23 50 1 9 22z" fill="#b6c9b2"/><path d="m33 21-3 22m20-22v22m17-22 6 22M42 84V59h18v25"/><path d="M25 52h10v13H25z" fill="#a7beb4"/>',
    event:'<path d="m16 28 66-2 4 49-67 3z" fill="#eee3c7"/><path d="m16 28 35 29 31-31m-63 52 25-27m42 24L59 51"/><circle cx="51" cy="56" r="7" fill="#c89e8b"/>',
    elite:'<path d="m18 62 4-37 19 17 10-28 11 28 18-19 2 40z" fill="#c7b39a"/><path d="m21 68 59-2-4 16-51 1z" fill="#a2b59d"/><path d="m34 57 5-4m25 3-5-3"/>',
    boss:'<path d="m21 82 4-46 25-22 26 22 4 46z" fill="#c4c4ae"/><path d="m18 36 32-25 32 25M41 82V59q9-12 18 0v23"/><path d="M34 38h7v10h-7zm25 0h7v10h-7z" fill="#e5c993"/>',
    relic:'<circle cx="50" cy="50" r="30" fill="#d9c595"/><circle cx="50" cy="50" r="24"/><path d="m41 58 18-29-3 34-15-5z" fill="#9bb4a5"/><path d="m50 15 1-7m34 42h8M50 85v7M15 50H8"/>',
    heal:'<path d="M50 82S12 58 18 35q9-22 32-1 23-21 32 1 7 23-32 47z" fill="#cfaa98"/><path d="M37 52h26M50 39v26" stroke="#f8eed7" stroke-width="5"/>'
  };
  function icon(kind){return wrap(typeof kind==='string'&&Object.hasOwn(paths,kind)?paths[kind]:paths.skill);}
  // Atlas positions belong to the illustration sheet, independent of deck order.
  const cardRows = [
    ['strike','fold','nib','spark','crease','flurry'],
    ['needle','ink','wash','mend','bookmark','focus'],
    ['wax','echo','ribbon','gambit','study','unfold'],
    ['canopy','quill','stitch','blot','scissors','lantern'],
    ['dust','ram','mirror','storm','shelter','rewind'],
    ['etch','flourish','comet','bind','chorus','anchor']
  ];
  const cardPositions = new Map(cardRows.flatMap((row, y) =>
    row.map((id, x) => [id, (x * 20) + '% ' + (y * 20) + '%'])
  ));
  function card(id, type) {
    const position = cardPositions.get(id);
    return position
      ? `<i class="card-drawing" style="background-position:${position}" aria-hidden="true"></i>`
      : icon(type);
  }
  function actor(key) {
    return `<img class="paper-actor" src="assets/${key}.webp" alt="" draggable="false">`;
  }
  function scene(kind) {
    return `<img class="place-drawing" src="assets/${kind}.webp" alt="">`;
  }
  window.PaperArt={icon,card,actor,scene};
})();
