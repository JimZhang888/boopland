// Paint small, reusable watercolour tiles. All dimensions are hundredths of a cell.
(() => {
  'use strict';
  const washes = [
    {stone: '#c9b99a', shade: '#907962', moss: '#8b995d', leaf: '#b5ba72'},
    {stone: '#afbcad', shade: '#657972', moss: '#638a71', leaf: '#abb876'},
    {stone: '#c0b0ad', shade: '#81676b', moss: '#a3644c', leaf: '#d49a59'}
  ];

  function ink(ctx, d, fill, stroke, width = 1.4) {
    const path = new Path2D(d);
    if (fill) { ctx.fillStyle = fill; ctx.fill(path); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(path); }
  }

  function wash(ctx, x, y, radius, color) {
    const paint = ctx.createRadialGradient(x,y,0,x,y,radius);
    paint.addColorStop(0,color);
    paint.addColorStop(1,color.slice(0,7)+'00');
    ctx.fillStyle = paint;
    ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
  }

  function freckles(ctx, rand, w, h, count) {
    for (let i=0; i<count; i++) {
      ctx.fillStyle = i%3 ? '#563d241a' : '#fffce683';
      ctx.fillRect(rand()*w,rand()*h,rand()*2+.6,rand()*1.3+.7);
    }
  }

  function paving(ctx, v, rand) {
    const n = 3+v%6;
    ctx.fillStyle = '#c7b59a';
    ctx.fillRect(-.8,-.8,101.6,101.6);
    ink(ctx,`M1 ${n} L${n} 1 Q49 0 96 1 L99 5 L99 93 L${100-n} 99 L4 99 L1 95 Z`,
      ['#fcf1d9','#f9ecd2','#fff5de','#f9edd5'][v%4], '#bca98d',1);
    ink(ctx,'M3 76L4 7L9 4L70 3',null,'#fffdf0b8',2.6);
    ink(ctx,'M6 96L61 97L94 95L97 92L98 36',null,'#ab8e6b38',2.5);
    wash(ctx,rand()*100,rand()*100,52,'#dfb57337');
    freckles(ctx,rand,100,100,105);
    if (v%5===0) {
      ink(ctx,'M65 1l-5 12 -9 5 1 9 -15 14 M51 18l-6 -3 -8 2',null,'#96734b70',1.2);
      ink(ctx,'M67 2l-6 12 -8 5 1 9',null,'#fffdf3',1.6);
    } else if (v%3===1) {
      ink(ctx,'M12 80l14 -10 M18 81l7 -5 M74 25l7 -6',null,'#97765555',1.6);
    } else if (v===8) {
      ink(ctx,'M22 73Q12 59 33 55Q36 68 22 73Z M20 76L29 62','#e8c788','#b58c54',1);
      ink(ctx,'M43 53Q38 44 49 41Q51 50 43 53Z','#dac185','#bc9b61',1);
    }
  }

  function ivy(ctx, palette, flip) {
    ctx.save();
    if (flip) { ctx.translate(100,0); ctx.scale(-1,1); }
    ink(ctx,'M-5 9Q68 -14 37 35Q15 59 32 82Q46 95 29 101 M32 44Q60 33 69 57',
      null,'#60623d',2.2);
    const leaf = 'M0 0Q-9 -8 -16 -1L-11 4L-16 11L-7 11L-1 23L6 13L15 13L12 4L16 -3Q6 -8 0 0Z';
    for (const [x,y,angle,s] of [[7,5,.7,.89],[29,2,-.9,1.12],[43,15,-.4,.83],
      [39,28,.9,1],[60,43,-.56,.79],[26,51,-.52,.92],[26,65,.62,.8],[35,89,-.3,.63]]) {
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(angle);
      ctx.scale(s,s);
      ctx.translate(1.5,3);
      ink(ctx,leaf,'#463c2b40');
      ctx.translate(-1.5,-3);
      ink(ctx,leaf,s>.85?palette.moss:palette.leaf,'#515a39',1.45);
      ink(ctx,'M0 0L-1 18M0 4L-10 1M0 3L10 1M0 6L8 10',null,'#f5e7a991',1.2);
      ctx.restore();
    }
    ctx.restore();
  }

  function masonry(ctx, v, rand, palette, kind) {
    const edge = '#675843';
    const joint = 28 + v*13%46;
    const pillar = kind==='pillar';
    ink(ctx,'M0 45L100 45L100 91L94 100L9 100L0 95Z',palette.shade,edge,2);
    ink(ctx,`M1 47H99L98 70L94 74L${joint+3} 75L${joint} 71L${joint-2} 75L5 75L1 71Z`,
      '#ffdfa739',edge,1.6);
    ink(ctx,`M${joint} 48l0 24 M${100-joint} 76l1 22 M6 78L${93-joint} 78`,null,'#564132ad',1.7);
    ink(ctx,'M3 93L9 98L94 98L98 93L98 83L92 92Z M1 50L99 43L99 60L6 65Z','#46301b33');
    ink(ctx,'M11 80L34 79M67 78L88 78 M6 66L7 70L19 71',null,'#fff0be75',1.8);
    ink(ctx,'M74 94l9 -10 M80 95l10 -11 M86 95l6 -7',null,'#422f255c');
    const chip = 6+v%6;
    const top = `M0 0 L${chip} -10 Q46 -12 93 -10 L100 -3 L100 45 L94 53 L13 55 L1 49 Z`;
    ink(ctx,top,palette.stone,edge,2);
    ink(ctx,top,['#f9e5b529','#fff7cd44','#796c5412','#fffef613'][v%4]);
    ink(ctx,'M3 31L4 2L11 -6L54 -8L87 -7 M8 48L17 51L89 49',null,'#fff2cebb',3.1);
    ink(ctx,'M8 9L15 2L43 0 M88 47l5 -8 M80 47l6 -6',null,'#70593872');
    wash(ctx,32,24,37,'#fff5d999');
    if (v%3===1) {
      ink(ctx,'M67 -10L57 6L60 15L44 26L42 36 M59 15L72 17L78 23',null,'#796550aa',1.8);
      ink(ctx,'M69 -9L60 6L62 13',null,'#fffbd9b5',1.5);
    }
    freckles(ctx,rand,98,96,235);
    if (pillar) {
      ink(ctx,'M5 16L95 16L94 75L87 80L12 81L6 74Z',palette.shade,edge,2);
      ink(ctx,'M11 54L12 74L86 73L88 43',null,'#f8d79e80',3);
      ink(ctx,'M-3 -5L5 -15L91 -16L103 -6L103 37L95 47L5 48L-3 40Z',palette.stone,edge,2);
      ink(ctx,'M4 2L12 -9L87 -10L97 0L96 34L88 40L13 41L4 34Z','#fff1c240','#766448b8');
      ink(ctx,'M6 31L7 3L14 -6L83 -8',null,'#fff4d3',2.6);
      ink(ctx,'M49 -4L56 10L77 15L56 21L50 35L43 21L23 16L43 10Z',palette.shade,edge);
      ink(ctx,'M49 -1L50 15L27 16L44 12Z M51 32L50 15L72 15L55 19Z','#fff2c5c9');
    } else if (kind==='vine') {
      ivy(ctx,palette,v%2);
    } else if (kind==='lamp') {
      ink(ctx,'M47 12H53V60H47Z M34 62L46 84L56 84L67 62Z','#73513a','#583c29',2);
      wash(ctx,50,48,61,'#ffc45fea');
      ink(ctx,'M32 33L50 16L68 33L64 65L36 65Z','#bc8042','#775032',2);
      ink(ctx,'M34 36L66 36L62 61L38 61Z','#fff1a0','#a7622d',1.8);
      ink(ctx,'M31 34L69 34 M34 64L66 64 M38 68H62 M50 17V12',null,'#68452a',3);
      ink(ctx,'M50 38Q35 56 50 60Q61 56 50 38Z','#fffef0','#f7bb59',1.3);
    }
  }

  function createTiles() {
    const cache = new Map();
    let palette;
    return function tile(ctx, kind, variant, floor, x, y, cell) {
      const next = washes[Math.floor((floor-1)/5)];
      if (palette!==next) { cache.clear(); palette=next; }
      const key = kind+variant;
      if (!cache.has(key)) {
        const paper = document.createElement('canvas');
        paper.width = paper.height = 196;
        const brush = paper.getContext('2d');
        brush.setTransform(1.4,0,0,1.4,28,28);
        brush.lineJoin = brush.lineCap = 'round';
        let seed = 847+variant;
        const rand = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
        if (kind==='floor') paving(brush,variant,rand);
        else masonry(brush,variant,rand,palette,kind);
        cache.set(key,paper);
      }
      ctx.drawImage(cache.get(key),x-.2*cell,y-.2*cell,1.4*cell,1.4*cell);
    };
  }

  window.DungeonTerrain = {createTiles, wash};
})();
