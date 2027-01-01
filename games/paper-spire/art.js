(function(){
  'use strict';
  // The positions are fixed by the drawings, not by discovery order.
  const stops = ['camp','shop','event','attack','elite','boss','compass','gold','lantern'];
  const relics = ['compass','teacup','clip','lens','thimble','inkstone','bell','thread','purse','leaf','seal','key'];
  function stamp(sheet, index, cols) {
    const x = (index % cols) * 100 / (cols - 1);
    const y = Math.floor(index / cols) * 50;
    return `<i class="emblem ${sheet}" style="background-position:${x}% ${y}%" aria-hidden="true"></i>`;
  }
  function relic(id) {
    const index = relics.indexOf(id);
    return index < 0 ? icon('compass') : stamp('relic-art', index, 4);
  }
  function icon(kind) {
    const index = stops.indexOf(kind);
    if (index >= 0) return stamp('stop-art', index, 3);
    const path = kind === 'heal'
      ? '<path fill="#ee9a7b" d="M16 28C11 24 1 17 3 9Q6 0 16 8Q25 0 29 9C31 17 21 25 16 28Z"/><path stroke="#fff5d5" d="M7 12Q7 8 11 9"/>'
      : '<path fill="#b4ca9c" d="M16 2 28 7Q28 23 16 30Q4 23 4 7Z"/><path fill="#e3eac7" d="M16 6 8 9Q8 20 16 25Z"/>';
    return `<svg class="emblem" viewBox="0 0 32 32" aria-hidden="true" stroke="#785d45" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">${path}</svg>`;
  }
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
    return `<img class="paper-actor" src="illustrations/${key}.webp?art=96313a39fa96" alt="" draggable="false">`;
  }
  function scene(kind) {
    return `<img class="place-drawing" src="illustrations/${kind}.webp?art=96313a39fa96" alt="">`;
  }
  window.PaperArt={icon,relic,card,actor,scene};
})();
