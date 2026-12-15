/* Layout is expressed in paper coordinates. On tall screens we transpose the
   sheet, keeping roofs, the cat and all fold labels upright. */
function createFoldCatMap(onFold) {
  'use strict';
  const byId = id => document.getElementById(id);
  const svg = byId('map'), tiles = byId('squares'), seams = byId('seams'), actor = byId('actor');
  const cell = 74, margin = 28;
  const colors = ['#97583e', '#497377', '#756284', '#617537'];
  const transpose = { N: 'W', E: 'S', S: 'E', W: 'N' };
  let frozen=false;
  let features = [], page, number, turned, snapshot, tileNodes = [], animation = 0;

  function element(tag, attrs = {}) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  }
  const rect = (x, y, width, height, fill) => element('rect', { x, y, width, height, fill });
  const line = (d, stroke, width, attrs = {}) => element('path', {
    d, fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...attrs
  });
  const printed = {tree:'tree', cottage:'house', pebbles:'stone'};
  const stamp = (id, x, y, scale) => {
    const transform = 'translate(' + x + ' ' + y + ') scale(' + scale + ')';
    if (printed[id]) {
      const size = id === 'pebbles' ? 30 : 48;
      return element('image', { href: '../../assets/paper-play/' + printed[id] + '.webp',
        x: -size/2, y: -size/2, width:size, height:size, transform, 'pointer-events':'none' });
    }
    return element('use', { href: '#' + id, transform });
  };
  function coords(x, y) { return turned ? [y, x] : [x, y]; }
  function vertical(fold) { return turned ? fold.axis === 'y' : fold.axis === 'x'; }
  function move(node, x, y, sx = 1, sy = 1) {
    node.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + sx + ',' + sy + ')';
  }

  function roofs(tile, ports) {
    const arms = [...ports].map(port => turned ? transpose[port] : port);
    for (const dir of arms) {
      // The little plaster facades sit below the tile roofs in the drawing.
      const horizontal = dir === 'E' || dir === 'W';
      const x = horizontal ? (dir === 'E' ? 36 : 0) : 41;
      const y = horizontal ? 43 : (dir === 'S' ? 36 : 0);
      const wall = element('g');
      wall.append(rect(x + 1, y + 2, horizontal ? 37 : 15, horizontal ? 17 : 37, '#c5c1a6'),
        rect(x, y, horizontal ? 38 : 15, horizontal ? 17 : 38, '#e9d7b6'));
      if (horizontal) {
        wall.append(line('M' + x + ' 59h37', '#b6a386', .85));
        for (const wx of [x + 7, x + 22]) {
          wall.append(rect(wx, 50, 6, 6, '#8b7961'), rect(wx + .9, 51, 4.1, 3.8, '#d2c597'),
            line('M' + (wx + 3) + ' 50v5', '#93836a', .7));
        }
      } else {
        wall.append(line('M55 ' + y + 'v37', '#b6a386', .85));
        for (const wy of [y + 9, y + 24]) {
          wall.append(rect(49, wy, 3.8, 6.5, '#9e8d72'), rect(50, wy + 1, 1.8, 3.8, '#d6c79e'));
        }
      }
      tile.append(wall);
    }
    // Draw every roof plane before its ridge, so a corner reads as one path.
    for (const dir of arms) {
      const turn = { E: 0, S: 90, W: 180, N: 270 }[dir];
      const g = element('g', { transform: 'translate(37 37) rotate(' + turn + ')' });
      const light = dir === 'E' || dir === 'S';
      g.append(element('path', { d:'M0 -11H37V11H0Z', fill:'#7f5337' }),
        element('path', { d:'M0 -10H37V0H0Z', fill:light ? '#efb578' : '#d38855' }),
        element('path', { d:'M0 0H37V10H0Z', fill:light ? '#d38855' : '#efb578' }));
      for (const x of [6, 14, 22, 30]) {
        g.append(line('M' + x + ' -9q1.6 4.3-1.4 8m1.4 2q2.6 4.1 1.4 8', '#93543b', .85, { opacity: .72 }));
        g.append(line('M' + (x+1.5) + ' -8q1 4-1.1 6.5m.3 4q2 2.6 1.2 5', '#ffe8b9', .6, { opacity: .77 }));
      }
      g.append(line('M1 -9q14 .8 34 .2m-33 18q14 -.8 32 -.2M1-4q18 1.2 35 .2M1 4q18-1.2 35-.2', '#fff2c1', .65, { opacity: .74 }));
      tile.append(g);
    }
    for (const dir of arms) {
      const tip = { N:'37 0', E:'74 37', S:'37 74', W:'0 37' }[dir];
      tile.append(line('M37 37L' + tip, '#915634', 4.2),
        line('M37 36.6L' + tip, '#ffda91', 2.4));
    }
  }

  function sign(trigger, x, y, paw = false) {
    const group = element('g',{transform:'translate('+x+' '+y+')',class:'sign'});
    const letters = trigger.letters.toUpperCase();
    const w = 11 + letters.length*14 + (paw ? 17 : 0);
    group.append(element('rect',{x:-w/2,y:-11,width:w,height:22,rx:6,fill:paw?'#fff5d9':'#faf9e8',stroke:paw?'#a26243':'#4f6c64','stroke-width':1.5}));
    if (paw) group.append(stamp('paw',-w/2+11,0,1.2));
    const label = element('text',{x:paw?8:0, y:6,fill:paw?'#834827':'#385e53','text-anchor':'middle','font-size':17,'font-weight':700});
    label.textContent = paw ? letters : (trigger.need?'→':'↔')+letters;
    if (!paw) {
      group.firstChild.setAttribute('width',42);
      group.firstChild.setAttribute('x',-21);
    }
    group.append(label);
    return group;
  }

  function feature(group, key, ports) {
    const bridge = page.bridges.find(b=>b.at===key);
    const nook = page.nook.at===key;
    if (bridge) {
      const angle = ports.has('N') !== turned ? 90 : 0;
      group.append(rect(0,0,74,74,angle?'url(#riverWashX)':'url(#riverWash)'),stamp('water',31,57,.75));
      const crossing = element('g',{transform:'translate(37 37) rotate('+angle+')'});
      for (const x of [-37,24]) crossing.append(rect(x,-12,13,25,'#bf8453'));
      const deck = element('g',{class:'deck'});
      for (let x=-25; x<24; x+=8) {
        deck.append(element('path',{d:'M'+x+' -13l7 -.8 1 28 -8 -.5Z',stroke:'#885f40',fill:x<0?'#e9b777':'#e6ab68','stroke-width':1.2}),
          line('M'+(x+3)+' -9l.6 15','#ffe0a1',1));
      }
      crossing.append(deck);
      for (const y of [-12,12]) {
        crossing.append(line('M-28 '+y+'q31 3 56 0','#73513b',1.8));
        for (const x of [-27,27]) crossing.append(element('circle',{cx:x,cy:y,r:3.4,fill:'#ffdfa3',stroke:'#795837','stroke-width':1.6}));
      }
      const badge=sign(bridge,angle?24:37,angle?38:14);
      group.append(crossing,badge);
      features.push(state=>{
        const lowered=FoldCatPuzzle.matches(state.mask,bridge)||state.pos===key;
        deck.classList.toggle('raised',!lowered);
        badge.classList.toggle('met',lowered);
      });
    } else if (nook) {
      const hide = element('g',{class:'hideout'});
      hide.append(element('path',{d:'M17 37V13Q34 -5 57 12V37Z',fill:'#785641',stroke:'#71503c','stroke-width':2}));
      const face = element('g',{transform:'translate(37 22) scale(.44)',class:'peek'});
      face.innerHTML=FoldCats.portrait(number);
      hide.append(face);
      for (let i=0;i<2;i++){
        const shutter=element('g',{class:i?'right-door':'left-door', transform:'translate('+(i?37:17)+' 10)'});
        const wood=['#8faea0','#cb8e68','#dfb366','#8895a3'][Math.floor(number/6)];
        shutter.append(rect(0,0,20,27,wood),line('M0 0H20V27H0ZM4 6h12M4 11h12M4 16h12','#674e38',1.3));
        hide.append(shutter);
      }
      hide.append(sign(page.nook,37,42,true));
      group.append(hide);
      features.push(state=>{
        hide.classList.toggle('open',FoldCatPuzzle.matches(state.mask,page.nook));
        hide.style.visibility=state.cat?'hidden':'visible';
      });
    } else if (key===page.key) {
      const keyring = element('g',{transform:'translate(37 26) rotate(-32)'});
      keyring.append(element('circle',{r:20,fill:'#fff7d9',stroke:'#c08135','stroke-dasharray':'3 3','stroke-width':1.6}));
      for (const [color,w] of [['#7d502a',7],['#f6be44',4]]) {
        keyring.append(line('M-1 0H14M12 1v6M6 1v4',color,w),
          element('circle',{cx:-7,r:6,fill:'none',stroke:color,'stroke-width':w}));
      }
      group.append(keyring);
      features.push(state=>keyring.style.visibility=state.key?'hidden':'visible');
    } else if (key===page.lock) {
      const lock = element('g',{transform:'translate(49 41)'});
      lock.append(line('M-7 0V-5a7 7 0 0 1 14 0V0','#694933',4),
        element('rect',{x:-11,y:-2,width:22,height:17,rx:4,fill:'#f5ba56',stroke:'#704524','stroke-width':2}),
        line('M0 4v5','#66482b',4));
      group.append(lock);
      features.push(state=>lock.style.visibility=state.key?'hidden':'visible');
    }
  }

  // Sparse landmarks identify the banks even after a river disappears.
  // One drawing for each page, in original (unfolded) paper coordinates.
  const marks = [
    '30willow 12pots','00pots 40tree 41garden','30tree 03pots','20pots 03garden 43tree',
    '40willow 04tree 34garden','11pots 54tree','30willow 24garden','10tree 54pots',
    '20attic 53attic 35tree','50tree 12pots 05garden','10willow 51pots','00tree 14garden',
    '51willow 04pots','50tree 14pots','00tree 33garden 53pots','50tree 11pots 05willow',
    '00attic 54tree','04willow 60pots','00tree 23garden','20tower 53tree',
    '02willow 53pots','00attic 44garden','31tree 65willow','00attic 42attic 05tree'
  ];
  function landmark(group,key) {
    const name = marks[number].split(' ').find(t=>t.startsWith(key))?.slice(2);
    if (!name) return;
    if (name!=='attic' && name!=='tower') {
      group.append(stamp(name,37,37,name==='willow'?1.08:.88));
      return;
    }
    const g=element('g',{transform:'translate(37 36)',stroke:'#786045','stroke-width':1.3,'stroke-linejoin':'round'});
    g.innerHTML = name==='tower' ?
      '<ellipse cy="30" rx="20" ry="3" fill="#c7b389" stroke="none"/><path d="M-14 29L-11 -12H12L15 29Z" fill="#edce95"/><path d="M-18 -11L0 -30L18 -11Z" fill="#8ca9a7"/><circle cy="1" r="9.5" fill="#fff4ce"/><path d="M0 -6V1L5 4M-13 16H13M-6 29V21H5V29" fill="none"/>' :
      '<ellipse cy="18" rx="24" ry="3" fill="#d2bb91" stroke="none"/><path d="M-18 18L-19 -7L0 -20L19 -6V18Z" fill="#ecd4ab"/><path d="M-24 -6L0 -24L24 -6L22 -2L0 -17L-22 -2Z" fill="#8ca5a1"/><path d="M-7 -6H7V11H-7Z" fill="#ffd879"/><path d="M0 -6V11M-7 1H7M-12 11H12M-16 5h5m22 0h5"/>';
    group.append(g);
  }
  function makeTile(x, y) {
    const key = String(x) + y, group = element('g', { class: 'tile' });
    const ports = page.paths.get(key);
    const channel = page.folds.find(f=>FoldCatPuzzle.onStrip(f,key));
    const water = !ports && channel;
    const waterColor = water && vertical(channel) ? 'url(#riverWashX)' : 'url(#riverWash)';
    const seed = (x * 31 + y * 17 + number * 7) % 19;
    group.append(rect(0, 0, 74.15, 74.15, water ? waterColor : ['#fff0d2','#f4edce','#fae9ce','#f3ead9'][Math.floor(number/6)]));
    if (water) {
      const bank = element('g',{transform:vertical(channel)?'':'translate(74 0) rotate(90)'});
      bank.append(line('M1 0Q6 17 3 33T2 74M72 0Q68 21 71 45T72 74','#f9eabd',3.8,{opacity:.81}),
        line('M7 4q4 17 0 29m60 -4q-3 10 .6 26M12 45l-1 11','#fffceb',1.2,{opacity:.78}));
      group.append(bank);
      group.append(stamp('water', 37, 25 + seed, .85), stamp('water', 14, 63, .45));
      group.append(line('M4 29q18-3 33-1m8-1q15 0 24-3M6 36q21-2 31-1m19 12 15-1M10 55q14-2 29-1', '#f3ebcc', 1.4, { opacity:.58 }));
      group.append(line('M7 11q9-4 19-2m17 47q12-5 23-4m-17 9q4-2 9-2', '#8faeaa', .8, { opacity: .56 }));
      if ((number === 0 && x === 2 && y === 0) || (number > 0 && seed === 7)) {
        group.append(stamp('paperboat', 38, 29, .78));
      }
      if (seed % 5 === 0) group.append(stamp('plant', 64, 61, .53));
    } else if (ports) {
      if(seed%4===1) group.append(stamp(seed % 3 ? 'plant' : 'pebbles', 12, 62, .52));
      if(!page.bridges.some(b=>b.at===key)) roofs(group, ports);
      if (key === page.goal) {
        group.append(element('ellipse', { cx: 37, cy: 30, rx: 26, ry: 25, fill: '#f5d99a', opacity: .78 }),
          stamp('cottage', 37, 31, 1.28));
      }
      feature(group,key,ports);
    } else {
      landmark(group,key);
    }
    group.append(rect(0, 0, 74, 74, 'url(#grain)'));
    const [u, v] = coords(x, y);
    return { group, u, v };
  }

  function build() {
    const bounds = svg.getBoundingClientRect();
    turned = page.width > page.height && bounds.height > bounds.width * 1.12;
    const [w, h] = coords(page.width, page.height);
    svg.setAttribute('viewBox', '0 0 ' + (w * cell + margin * 2) + ' ' + (h * cell + margin * 2));
    tileNodes = [];
    features = [];
    actor.classList.remove('pat');
    byId('friend').innerHTML=FoldCats.portrait(number,true);
    for (let y = 0; y < page.height; y++) {
      for (let x = 0; x < page.width; x++) tileNodes.push(makeTile(x, y));
    }
    tiles.replaceChildren(...tileNodes.map(t => t.group));
    svg.classList.add('placing');
    render(snapshot, true);
    svg.getBoundingClientRect();
    svg.classList.remove('placing');
  }

  function drawCrease(fold, id, amount, x, y, width, height, label, enabled, hinted) {
    const vert = vertical(fold), color = colors[id], length = vert ? height : width;
    const root = element('g', { transform: 'translate(' + x + ' ' + y + ')', class: 'crease', 'data-crease': id });
    const flat = amount < .995, stripWidth = cell * (1 - amount);
    const along = n => vert ? 'M' + n + ' 0v' + length : 'M0 ' + n + 'h' + length;
    if (flat) {
      root.append(vert ? rect(0,0,stripWidth,length,'url(#creaseShadow)') : rect(0,0,length,stripWidth,'url(#creaseShadowY)'));
      if (amount > 0) {
        const shade = vert ? rect(0,0,stripWidth / 2,length,color) : rect(0,0,length,stripWidth / 2,color);
        shade.setAttribute('opacity', .42 * Math.sin(amount * Math.PI));
        root.append(shade);
        const ridge = Math.sin(amount*Math.PI);
        root.append(line(along(stripWidth/2),'#fffce7',2+3*ridge,{opacity:ridge*.88}),
          line(along(0),'#5d4b35',6*ridge,{opacity:ridge*.14}));
      } else if(enabled) {
        const wash = vert ? rect(0,0,stripWidth,length,color) : rect(0,0,length,stripWidth,color);
        wash.setAttribute('class','wash');
        root.append(wash);
      }
    } else {
      root.append(line(along(1.5), '#62583e', 5, { opacity: .19 }), line(along(-1.2), '#fff6ce', 1.6));
    }
    for (const edge of flat ? [0, stripWidth] : [0]) {
      root.append(line(along(edge), color, hinted ? 2.4 : 1.3, { 'stroke-dasharray': flat ? '5 4' : '2 4', opacity: .85 }));
    }
    const offset = stripWidth / 2;
    // Adjacent strips can occupy the very same seam. Put alternate
    // handles on opposite ends so both remain individually selectable.
    const far = page.folds.slice(0,id).filter(f=>vertical(f)===vert).length%2;
    const side = far ? length+14 : -14;
    const dx = vert ? offset : side, dy = vert ? side : offset;
    const badge = element('g', { transform: 'translate(' + dx + ' ' + dy + ')' });
    badge.append(element('circle', { r: 12, fill: flat ? '#fbf5e5' : color, stroke: color, 'stroke-width': 1.35 }));
    const text = element('text', { class: 'crease-letter', y: 4.6, fill: flat ? color : '#fff7e4' });
    text.textContent = String.fromCharCode(65 + id);
    badge.append(text);
    root.append(badge);
    if (hinted) {
      root.classList.add('suggest');
      badge.append(element('circle',{r:14.5,fill:'none',stroke:color,'stroke-width':1.6,'stroke-dasharray':'3 3'}));
    }
    if (enabled) {
      const size = flat ? cell : 20, from = flat ? 0 : -10;
      const hit = vert ? rect(from,0,size,length,'transparent') : rect(0,from,length,size,'transparent');
      const pad = element('circle', { cx: dx, cy: dy, r: 18, fill: 'transparent' });
      root.append(hit, pad);
      root.classList.add('available');
      root.addEventListener('click', () => onFold(id));
    }
    const title = element('title');
    title.textContent = label;
    root.prepend(title);
    return root;
  }

  function drawFrame(state, amounts) {
    const { pos, heading, phase, hint, controls } = state;
    svg.dataset.phase = phase;
    if(!animation || phase!=='folding') for (const fn of features) fn(state);
    byId('friend').style.visibility=state.cat?'visible':'hidden';
    const [fullW, fullH] = coords(page.width, page.height);
    const cols = Array(fullW).fill(0), rows = Array(fullH).fill(0);
    page.folds.forEach((f, i) => {
      (vertical(f) ? cols : rows)[f.at] = amounts[i];
    });
    const sum = a => a.reduce((total, n) => total + n, 0);
    const left = margin + sum(cols) * cell / 2, top = margin + sum(rows) * cell / 2;
    const width = (fullW - sum(cols)) * cell, height = (fullH - sum(rows)) * cell;
    const posX = u => left + cell * (u - sum(cols.slice(0, u)));
    const posY = v => top + cell * (v - sum(rows.slice(0, v)));
    byId('sheet').replaceChildren(rect(left + 2, top + 4, width + 1, height + 1, '#a8ad93'),
      rect(left - 1, top - 1, width + 2, height + 2, '#918e75'));
    for (const { group, u, v } of tileNodes) {
      move(group, posX(u), posY(v), 1 - cols[u], 1 - rows[v]);
    }
    seams.replaceChildren(...page.folds.map((f, i) => drawCrease(f, i, amounts[i],
      vertical(f) ? posX(f.at) : left, vertical(f) ? top : posY(f.at), width, height,
      controls[i].label, controls[i].enabled, hint === i)));
    if (state.trail) {
      const path = element('g',{'pointer-events':'none'});
      const dots = state.trail.map(s=>{
        const [x,y]=coords(+s.pos[0],+s.pos[1]);
        return [posX(x)+cell/2,posY(y)+cell/2];
      });
      const d = 'M'+dots.map(p=>p.join(' ')).join('L');
      path.append(line(d,'#fff3d4',9,{opacity:.94}),line(d,'#415f50',3,{'stroke-dasharray':'4 6'}));
      for (const [x,y] of dots.slice(0,-1)) {
        path.append(element('circle',{cx:x,cy:y,r:10,fill:'#fffae8',stroke:'#6a7f56'}),stamp('paw',x,y,1.22));
      }
      const [cx,cy]=dots.at(-1);
      path.append(element('circle',{cx,cy,r:34,fill:'none',stroke:'#4a6652','stroke-dasharray':'6 3','stroke-width':2.8}));
      seams.append(path);
    }
    const [u, v] = coords(Number(pos[0]), Number(pos[1]));
    move(actor, posX(u) + cell / 2, posY(v) + cell / 2 - 7);
    const look = heading || [...page.paths.get(page.start)][0];
    const facing = turned ? transpose[look] : look;
    if (facing === 'E' || facing === 'W' || !heading) {
      byId('cat-facing').setAttribute('transform', facing === 'W' ? 'scale(-1 1)' : 'scale(1)');
    }
  }
  function render(state, snap = false) {
    const previous = snapshot;
    snapshot = state;
    const amounts = mask => page.folds.map((_, i) => Number(Boolean(mask & (1 << i))));
    if (!snap && state.phase === 'folding' && previous.mask === state.mask && animation) return;
    cancelAnimationFrame(animation);
    animation = 0;
    const target = amounts(state.mask);
    if (snap || state.phase !== 'folding' || previous.mask === state.mask || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      drawFrame(state, target);
      return;
    }
    const from = amounts(previous.mask);
    let start=performance.now(), last=start;
    function frame(now) {
      if (frozen) {start+=now-last;last=now;animation=requestAnimationFrame(frame);return;}
      last=now;
      const t = Math.min(1, Math.max(0, (now - start) / 290));
      const mix = t * t * (3 - 2 * t);
      drawFrame(snapshot, target.map((end, i) => from[i] + (end - from[i]) * mix));
      animation = t < 1 ? requestAnimationFrame(frame) : 0;
    }
    frame(start);
  }
  new ResizeObserver(() => {
    const bounds = svg.getBoundingClientRect();
    if (page && (page.width > page.height && bounds.height > bounds.width * 1.12) !== turned) build();
  }).observe(svg);
  return {
    start(nextPage, n, state) { page = nextPage; number = n; snapshot = state; build(); },
    render,
    freeze(value) { frozen=value; },
    pet() {
      actor.classList.remove('pat');
      actor.getBoundingClientRect();
      actor.classList.add('pat');
    }
  };
}
