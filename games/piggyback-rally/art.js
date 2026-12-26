/* Original pencil drawings. The animals share an anchor at the soles.
   Five separately posed cels per runner are painted once at print scale. */
(() => {
  'use strict';
  const art = {};
  function canvas(w, h) {
    const item = document.createElement('canvas');
    item.width = w; item.height = h;
    return item;
  }

  function pigment(c, amount) {
    const { width, height } = c.canvas;
    const img = c.getImageData(0, 0, width, height);
    let seed = 54;
    const rnd = () => ((seed = seed * 16807 % 2147483647) / 2147483647 - .5);
    const d = img.data;
    for (let y = 0; y < height; y++) {
      let fiber = 0;
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        if (!d[i + 3]) continue;
        fiber = fiber * .72 + rnd() * .6;
        const v = (rnd() + rnd() + fiber) * amount;
        for (let channel = 0; channel < 3; channel++) d[i + channel] += v;
      }
    }
    c.putImageData(img, 0, 0);
  }

  function brushes(c, ink) {
    c.lineJoin = c.lineCap = 'round';
    function paint(p, fill, stroke = ink, width = 2) {
      if (fill) { c.fillStyle = fill; c.fill(p); }
      if (stroke) {
        c.lineWidth = width; c.strokeStyle = stroke; c.stroke(p);
        c.save(); c.translate(-.55, .48); c.globalAlpha *= .35;
        c.lineWidth *= .56; c.stroke(p); c.restore();
      }
    }
    function oval(x, y, a, b, fill, stroke, width, angle = 0) {
      const p = new Path2D();
      p.ellipse(x, y, a, b, angle, 0, Math.PI * 2);
      paint(p, fill, stroke, width);
    }
    function wash(x, y, r, ...colors) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
      return g;
    }
    const shape = (d, ...args) => paint(new Path2D(d), ...args);
    const line = (d, color = ink, w) => shape(d, null, color, w);
    const dot = (x, y, a, b, fill, tilt) => oval(x, y, a, b, fill, null, 0, tilt);
    return { shape, line, oval, wash, dot };
  }

  function animal(id, pose) {
    const cel = canvas(480, 408);
    const c = cel.getContext('2d');
    c.scale(3, 3);
    const ink = ['#884e2d', '#694b50', '#985321'][id];
    const { shape, line, oval, wash, dot } = brushes(c, ink);
    const cream = '#fff6df', shine = '#fffdf2', face = '#523830';
    const up = pose === 'fly', hop = pose === 'run', seated = pose === 'ride';
    const blink = pose === 'blink', win = pose === 'win';
    const cat = id === 0, bear = id === 1;
    const fur = cat ? ['#ffe7a4', '#ffbd60', '#e28637'] :
      bear ? ['#ead5e5', '#cdaecb', '#a67e9e'] : ['#fff9b7', '#ffdf75', '#f4ae3e'];
    const dark = ['#cc6726', '#a47a93', '#d2953c'][id];
    const shade = (x, y, r) => wash(x, y, r, ...fur);
    const cloth = ['#659562', '#5983a2', '#d76949'][id];
    const edge = ['#495f37', '#455b72', '#994939'][id];
    const light = ['#afc177', '#9fc3c1', '#f79766'][id];
    function paw(x, y, angle, left = false) {
      c.save(); c.translate(x, y); c.rotate(angle);
      oval(0, 0, 13, 8.8, wash(2, -6, 17, cream, cat ? '#f4c488' : '#cea5b1'), ink, 1.8);
      line('M6 7 Q7 3 10 3 M1 8 Q2 5 4 4', '#ae7959', 1.15);
      if (left) line('M-10 -3 Q-7 -6 -3 -6', shine, 1.35);
      c.restore();
    }
    if (cat) {
      c.save(); c.translate(48, 99); c.rotate(up ? -.46 : hop ? -.19 : .13);
      shape('M1 8 C-31 8 -49 -20 -32 -39 C-21 -51 -4 -39 -11 -28 C-13 -24 -19 -23 -20 -19 Q-21 -10 4 -6Z', shade(-25,-36,48));
      shape('M-37 -30 Q-27 -25 -22 -26 L-19 -20 Q-29 -18 -38 -23Z M-36 -15 Q-23 -13 -20 -17 L-16 -11 Q-25 -6 -33 -7Z M-24 1 L-16 -10 L-9 -8 Q-17 0 -16 5Z', '#d97328', null);
      line('M-32 -35 Q-26 -43 -19 -41', '#ffebac', 2.2);
      c.restore();
    } else if (bear) oval(34,92,14,12,shade(32,85,24));
    else shape('M36 98 Q9 96 13 81 Q14 78 23 82 Q15 65 31 72 L45 82Z',shade(24,75,26));

    if (cat || bear) {
      if (up || hop) {
        paw(up ? 37 : 71, 112, up ? -.58 : -.21);
        paw(up ? 102 : 89, 113, up ? -.56 : .35);
      } else {
        if (!(seated || win)) { paw(61, 117, -.1); paw(99, 117, -.08); }
      }
      shape('M42 77 Q25 90 35 105 Q44 118 70 118 Q96 119 111 106 Q118 98 113 80Z',shade(72,81,58));
      shape('M57 109 Q69 91 105 88 Q116 108 92 114 Q71 120 57 109',cream,null);
      if (cat) shape('M38 84 Q41 96 54 98 L48 84 M41 96 Q40 104 50 106 L45 94','#d97626',null);
      line('M44 97 l2 4 M40 99 l2 3 M48 101 l2 2', dark, 1);
    } else {
      const feet = up ? 'M60 105 Q51 111 40 110 M41 110 l-5 -4 M40 110 l-5 2 M94 105 L108 114 l8 -4 M108 114 l7 3' :
        'M56 108 L55 119 l12 2 M55 119 l6 5 M96 107 L95 119 l12 1 M95 119 l8 5';
      line(feet, '#a75927', 6); line(feet, '#f09a39', 3.4);
    }

    // The knot sits behind the cheek, the tails stream to the left.
    c.save(); c.translate(49,83); c.rotate(hop ? .36 : up ? .53 : -.18);
    shape('M0 0 Q-14 21 -32 18 Q-30 10 -24 5 Q-37 6 -43 -3 Q-24 -15 0 0Z',wash(-28,0,34, light, cloth, edge),edge,1.65);
    line('M-34 -3 Q-24 -5 -7 1 M-21 11 L-8 5',edge,1.1);
    line('M-29 -7 L-26 3 M-27 9 L-22 15',cream,1.6);
    c.restore();
    if (id !== 2) {
      shape('M41 77 Q74 92 115 75 L115 91 Q98 98 93 104 L78 100 Q53 97 41 85Z',wash(88,97,38,light,cloth,edge),edge,1.8);
      line('M62 91 Q81 93 92 99 L108 92',cream,1.15);
      oval(45,82,8,7,cloth,edge,1.5);
      dot(46,79,4,1.5,light,-.25);
      if (up || win) paw(128,86,-.83);
      else if (seated) paw(122,95,-.36);
      else paw(114,101,-.65);
    }

    if (cat) {
      shape('M35 53 C28 41 28 13 34 9 Q42 4 67 23 Q86 16 103 20 C117 6 130 4 133 11 Q137 18 132 42 Q143 55 139 63 L143 68 L137 69 Q138 84 116 90 Q72 100 42 79 L34 80 L36 75 Q25 66 28 55Z',shade(83,34,75));
      shape('M37 37 Q32 18 37 14 Q43 12 57 26 Q44 30 37 37 M113 23 Q124 13 129 13 Q133 17 129 35 Q122 26 113 23',wash(83,32,52,'#fbc9ab','#ef9274'),null);
      line('M36 28 Q34 12 40 15 L50 21 M120 18 Q131 7 130 20','#b96a4b',1.35);
      shape('M46 71 Q49 61 70 62 Q82 64 94 46 Q104 63 115 60 Q133 59 135 73 Q130 92 94 92 Q51 91 46 71',wash(99,63,45,shine,cream,'#ffe2a9'),null);
      shape('M66 23 Q73 38 82 39 L76 20 M85 19 Q87 34 92 38 Q96 32 96 19 M104 21 Q97 34 101 38 Q109 33 113 25 M32 45 Q55 45 58 54 Q44 53 31 51 M30 58 Q49 57 53 61 Q42 65 31 65 M135 45 L122 55 L138 51 M138 56 L127 60 L138 62','#dc7629',null);
      line('M47 36 Q54 29 62 28 M39 43 L46 38 M59 25 L62 24 M105 45 l3 -3 M75 43 l-4 -4', '#ffe5a0',1.8);
      line('M55 69 L32 66 M52 74 L34 77 M125 68 L144 64 M127 73 L145 75',ink,1.45);
      line('M48 29 l-5 3 M41 27 l-1 5 M123 25 l3 3 M124 21 l4 4',cream,1.4);
    } else if (bear) {
      for (const [x,y] of [[43,29],[122,26]]) {
        oval(x,y,19,18,shade(x-2,y-9,28));
        oval(x,y+1,11,10,wash(x,y+8,15,'#ffdcaf','#cc8e91'),ink,1.4);
        line('M'+(x-13)+' '+(y-7)+' q4 -7 11 -7','#fde5de',1.7);
      }
      shape('M33 45 Q45 20 79 19 L76 14 Q84 14 89 19 Q126 20 136 50 Q140 57 137 65 L141 69 L137 70 Q135 93 84 93 Q40 94 30 73 L25 70 L29 67 Q24 55 33 45Z',shade(79,37,68));
      oval(94,73,24,17,wash(93,68,25,shine,'#f5d6bb'),null);
      line('M42 47 Q47 39 57 35 M49 38 l6 -6 M91 26 l5 1 M38 51 l2 -3','#f6dfeb',2);
      line('M59 42 Q63 38 68 40 M108 39 Q114 37 117 42',ink,2.3);
      line('M35 60 l2 -4 M36 65 l3 -5 M42 63 l1 -4 M130 48 l2 5',dark,1.4);
    } else {
      shape('M34 51 Q43 28 74 24 Q62 17 67 11 Q74 7 83 19 Q87 2 96 6 Q102 10 93 21 Q110 14 109 23 L101 28 Q133 39 135 72 L142 79 L136 81 Q139 104 113 111 Q64 124 33 103 Q13 92 26 67Z',shade(78,39,83));
      shape('M56 91 Q91 78 117 88 Q133 97 108 110 Q66 120 46 103Z',wash(90,97,42,cream,'#ffe28d'),null);
      line('M48 44 Q56 36 68 34 M55 36 l6 -4 M89 18 l4 -8 M97 26 l6 -2',cream,2.2);
      line('M57 47 Q62 42 67 45 M110 45 Q114 42 117 46',ink,1.55);
      shape('M46 76 Q72 90 124 79 L121 88 Q111 97 100 100 Q64 98 45 87Z',wash(81,92,54,light,cloth,edge),edge,1.6);
      line('M73 92 L100 96 L115 90',cream,1.3);
    }

    for (const [x,y] of [[68,56],[115,55]]) {
      const smile = win || (seated && !bear);
      if (blink || smile) line('M'+(x-5)+' '+(y+2)+(smile?' q5 -9 10 0':' q6 3 10 -1'),face,3.2);
      else {
        oval(x,y,4.15,5.9,face,null);
        dot(x+1,y-2.8,1.45,1.55,shine); dot(x-1,y+3,1.2,1,'#af7861');
      }
      const cx = x+(x>100?6:-9);
      dot(cx,66,13,8,wash(cx,66,11,'#ec897a','#f19978a8','#f8927200'));
      line('M'+(cx-5)+' 68 l3 -4 m1 5 l3 -5 m1 5 l3 -4','#cb685f',1.15);
    }
    if (cat || bear) {
      if (win || up) shape('M87 72 Q94 76 101 72 Q96 89 91 80Z','#cc6354',face,1.65);
      line('M94 66 L94 71 Q87 78 83 71 M94 71 Q101 77 105 70',face,2.15);
      shape('M87 63 Q94 60 101 63 Q101 68 94 69 Q87 68 87 63Z',bear ? face : '#cb705b',face,1.65);
      dot(92,64,2.4,1,cream);
    } else {
      shape('M82 69 Q94 55 108 68 Q96 85 82 69Z','#f5913e',ink,1.7);
      line('M83 69 Q94 71 107 68',ink,1.4);
      line('M88 65 L94 63',cream,1.6);
    }

    if (cat || bear) {
      if (seated || win) {
        paw(52,95,.29); paw(67,116,.14,true); paw(105,116,-.23);
      } else {
        c.save(); c.translate(65,101); c.rotate(up ? -.65 : hop ? 1.18 : .23);
        shape('M-11 -10 Q-17 5 3 11 Q15 13 14 4 Q13 -4 2 -8',shade(-9,-9,26),ink,1.75);
        shape('M3 -6 Q12 -3 13 3 Q14 11 4 10 Q-2 6 3 -6',cat?cream:'#efd4c6',null);
        line('M10 8 L8 5 M13 4 L11 2',ink,1.3); c.restore();
      }
    } else {
      c.save(); c.translate(49,80); c.rotate(up || win ? .9 : hop ? -.54 : .18);
      shape('M2 -6 Q-6 -13 -27 -5 Q-41 6 -25 7 Q-35 16 -18 13 Q-20 22 -6 16 Q11 7 2 -6',shade(-10,-4,26),ink,1.8);
      line('M-24 1 l9 -4 M-17 4 l5 -2',cream,2.1);
      c.restore();
    }
    pigment(c, 16);
    return cel;
  }
  const cache = new Map();
  art.animal = (id, pose = 'idle') => {
    const key = id + pose;
    if (!cache.has(key)) cache.set(key, animal(id, pose));
    return cache.get(key);
  };
  art.draw = (c, id, pose, x, floor, width, angle = 0, height = 1) => {
    c.save(); c.translate(x, floor); c.rotate(angle);
    c.scale(width / 160, width * height / 160);
    c.drawImage(art.animal(id, pose), -80, -126, 160, 136);
    c.restore();
  };
  art.canvas = canvas;
  art.brushes = brushes;
  art.pigment = pigment;
  window.Sketch = art;
})();