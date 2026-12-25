// The pictures, as compositions of loose gems. Run `node tools/build.mjs` after changing one.
import { spline, ellipse, petal, inside } from './composer.mjs';

const TAU = Math.PI * 2, { sin, cos, hypot, atan2, PI } = Math;
const out = (cx, cy) => (x, y) => atan2(y - cy, x - cx) + PI / 2; // pointing away from a centre

const leaf = (p, x, y, turn, length, k, vein) => p.at(x, y, turn, () => {
  if (vein) p.line(vein, [[0, -length * 0.06], [0, -length * 0.86]], length * 0.075);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const u = 0.13 + i * 0.165, l = length * 0.3 * sin(PI * (0.2 + u * 0.72));
    p.gem(k, s * l * 0.48, -u * length - l * 0.38, l, s * 0.78);
  }
  p.gem(k, 0, -length * 0.95, length * 0.17);
});

export const pictures = [
  {
    id: 'lotus', title: 'Moonlit lotus', theme: 'Flowers', stone: 'moonstone', size: [1000, 1240],
    types: { blush: ['#f7a6c4', 'pear'], pink: ['#e2447f', 'pear'], wine: ['#8e1b4f', 'round'], moon: ['#f4d98a', 'round'], night: ['#4b4aa8', 'round'], water: ['#2a93ab', 'baguette'], leaf: ['#3f9d5c', 'marquise'] },
    draw(p) {
      const cx = 500, cy = 960;
      const lobe = (a, len, wid, k, inner) => p.at(cx, cy, a, () => {
        const shape = petal(len, wid, 0.56);
        p.gem(inner, 0, -len * 0.6, len * 0.36);
        p.gem(k, 0, -len * 0.27, len * 0.22, PI);
        p.line('wine', shape, 17, { closed: true });
        p.pack(k, petal(len * 0.95, wid * 0.9, 0.56), [58, 42, 30, 21], { turn: (x) => x / wid });
      });
      lobe(0, 520, 215, 'blush', 'pink');
      for (const s of [-1, 1]) { lobe(s * 0.5, 480, 200, 'blush', 'pink'); lobe(s * 0.98, 455, 180, 'pink', 'blush'); lobe(s * 1.42, 420, 130, 'pink', 'blush'); }
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.gem('leaf', cx + s * (110 + i * 112), 1010 + i * 4, 104, s * (PI / 2 + 0.1));
      p.gem('leaf', cx, 1010, 104, PI / 2);
      for (let r = 0; r < 4; r++) for (const s of [-1, 1]) p.line('water', spline([[cx + s * (20 + r * 24), 1066 + r * 42], [cx + s * 230, 1078 + r * 42], [cx + s * (460 - r * 72), 1062 + r * 42]]), 40 - r * 3, { width: 15, gap: 1.3 });
      p.gem('moon', 500, 220, 170);
      p.line('moon', ellipse(500, 220, 112), 26, { closed: true });
      p.line('night', ellipse(500, 220, 146), 18, { closed: true, gap: 1.5 });
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
        const a = -PI / 2 + s * (0.55 + i * 0.13);
        p.gem(i % 3 ? 'night' : 'moon', 500 + cos(a) * (250 + 34 * sin(i * 2.1)) * 1.5, 380 + sin(a) * (250 + 30 * cos(i * 1.7)), i % 3 ? 18 + (i % 2) * 12 : 30);
      }
    },
  },
  {
    id: 'sunflower', title: 'Sunflower', theme: 'Flowers', stone: 'citrine', size: [1000, 1330],
    types: { petal: ['#f7b718', 'marquise'], back: ['#e27a1b', 'pear'], seed: ['#5b2f1c', 'round'], honey: ['#c8792c', 'round'], stem: ['#2f7d47', 'baguette'], leaf: ['#6cbb4a', 'marquise'], bee: ['#2f2430', 'oval'], wing: ['#cfe6f2', 'pear'] },
    draw(p) {
      const cx = 500, cy = 470;
      for (let i = 0; i < 150; i++) { const r = 12.6 * i ** 0.52, a = i * 2.39996; p.gem(i % 5 < 2 && i > 40 ? 'honey' : 'seed', cx + cos(a) * r, cy + sin(a) * r, 15 + r * 0.075); }
      p.line('honey', ellipse(cx, cy, 193), 26, { closed: true });
      p.spin(20, cx, cy, () => p.gem('petal', 0, -306, 184, 0, 74));
      p.spin(20, cx, cy, () => p.gem('back', 0, -385, 92), PI / 20);
      p.spin(20, cx, cy, () => { p.gem('honey', 0, -227, 17); p.gem('petal', 0, -300, 50, 0, 16); }, PI / 20);
      const stem = spline([[500, 860], [508, 1000], [496, 1150], [504, 1310]]);
      for (const s of [-1, 0, 1]) p.line('stem', stem.map(([x, y]) => [x + s * 23, y]), 44, { width: 20 });
      leaf(p, 540, 1150, 1.05, 380, 'leaf', 'honey'); leaf(p, 458, 1230, -1.05, 360, 'leaf', 'honey');
      p.at(862, 880, 0.5, () => { // a visiting bee
        p.gem('bee', 0, -58, 34, 0, 42); p.gem('honey', 0, -20, 40); p.gem('bee', 0, 14, 26, 0, 58); p.gem('honey', 0, 48, 40); p.gem('bee', 0, 78, 20, 0, 26);
        for (const s of [-1, 1]) p.gem('wing', s * 66, -22, 84, -s * 1.95);
      });
    },
  },
  {
    id: 'blossom', title: 'Cherry blossom', theme: 'Flowers', stone: 'roseQuartz', size: [1000, 1200],
    types: { petal: ['#f9b3cb', 'heart'], bud: ['#e0457c', 'pear'], stamen: ['#f2c14a', 'round'], bark: ['#6d4238', 'baguette'], twig: ['#a06a50', 'round'], leaf: ['#74b85a', 'marquise'], centre: ['#a81f55', 'round'] },
    draw(p) {
      const flower = (x, y, r, turn) => {
        p.gem('centre', x, y, r * 0.3);
        p.spin(5, x, y, () => p.gem('petal', 0, -r * 0.68, r * 0.74, PI), turn);
        p.spin(5, x, y, () => { p.gem('stamen', 0, -r * 0.42, r * 0.13); p.gem('stamen', 0, -r * 0.6, r * 0.1); p.gem('bud', 0, -r * 0.94, r * 0.24); }, turn + PI / 5);
      };
      flower(300, 270, 185, 0.2); flower(690, 215, 150, 0.7); flower(590, 540, 190, 0.1); flower(200, 640, 140, 0.5); flower(880, 330, 105, 0.9); flower(840, 900, 140, 0.35); flower(420, 1060, 120, 0.8);
      const bough = spline([[20, 1130], [150, 990], [290, 890], [470, 830], [650, 775], [800, 690], [890, 560], [965, 480]]);
      for (const s of [-1, 0, 1]) p.line('bark', bough.map(([x, y], i) => [x + s * 24 * (1 - i / bough.length * 0.75) * 0.5, y + s * 24 * (1 - i / bough.length * 0.75)]), 54, { width: 20, to: 30 });
      p.line('twig', spline([[330, 850], [370, 700], [385, 520], [475, 330], [490, 90]]), 26, { to: 13 });
      p.line('twig', spline([[540, 830], [610, 930], [640, 1050], [740, 1130]]), 26, { to: 13 });
      p.line('twig', spline([[210, 930], [100, 830], [45, 660], [55, 470]]), 24, { to: 13 });
      for (const [x, y, a, l] of [[480, 90, 0.1, 74], [742, 1130, 2.1, 70], [60, 462, -0.1, 70], [500, 330, 0.9, 58], [110, 800, -1.2, 56], [650, 1040, -2.6, 58], [930, 380, 0.9, 60]]) p.gem('bud', x + sin(a) * l * 0.55, y - cos(a) * l * 0.55, l, a);
      for (const [x, y, a, l] of [[445, 430, -0.9, 120], [70, 600, -0.8, 105], [600, 905, 1.1, 115], [690, 1090, -2.3, 100], [180, 1010, -0.6, 110], [905, 560, 1.6, 100], [485, 200, 0.8, 90], [545, 790, 2.6, 90], [250, 890, 0.4, 90]]) { p.gem('leaf', x + sin(a) * l * 0.6, y - cos(a) * l * 0.6, l, a); p.gem('leaf', x + sin(a + 0.8) * l * 0.55, y - cos(a + 0.8) * l * 0.55, l * 0.72, a + 0.8); }
      for (const [x, y, a] of [[120, 160, 0.5], [900, 1000, 1.2], [560, 1130, 2], [90, 330, 2.6], [930, 130, 0.2], [340, 1110, 1.1]]) p.gem('petal', x, y, 46, a);
    },
  },
  {
    id: 'oak', title: 'Autumn oak', theme: 'Trees and landscapes', stone: 'amber', size: [1000, 1200],
    types: { gold: ['#f4b92e', 'pear'], orange: ['#e8742a', 'marquise'], red: ['#bf2f2c', 'pear'], wine: ['#7a1f33', 'round'], bark: ['#5c3a2e', 'baguette'], twig: ['#96694a', 'round'], grass: ['#8a9f45', 'marquise'] },
    draw(p) {
      for (const [dx, k] of [[0, 0], [1, 1], [-1, 1], [2, 2], [-2, 2]]) p.line('bark', spline([[500 + dx * 34 + dx * k * 22, 1062], [500 + dx * 27, 980], [500 + dx * 25, 860], [500 + dx * 28 + dx * k * 9, 730]]), 62, { width: 24 });
      const limbs = [[[500, 725], [505, 560], [495, 380], [505, 230]], [[460, 730], [360, 620], [250, 560], [140, 545]], [[540, 730], [650, 620], [760, 570], [870, 560]], [[485, 600], [400, 470], [310, 370], [240, 280]], [[515, 600], [610, 470], [690, 370], [760, 280]]];
      limbs.forEach(l => p.line('twig', spline(l), 30, { to: 13 }));
      const crown = spline([[500, 60], [660, 85], [790, 180], [900, 300], [950, 460], [930, 620], [800, 700], [650, 690], [560, 730], [440, 730], [350, 690], [200, 700], [70, 620], [50, 460], [100, 300], [210, 180], [340, 85]], true);
      const tone = (x, y) => { const light = (500 - x) * 0.35 + (420 - y) + 170 * sin(x * 0.021 + y * 0.013) + 60 * sin(y * 0.05); return light > 150 ? 'gold' : light > -60 ? 'orange' : light > -260 ? 'red' : 'wine'; };
      p.pack(tone, crown, [92, 68, 48, 32, 22], { turn: (x, y) => out(500, 640)(x, y) + sin(x * 0.03) * 0.5, tries: 26 });
      for (const [k, x, y, l, a] of [['gold', 120, 850, 46, 1.1], ['red', 230, 940, 42, 2.4], ['orange', 330, 830, 48, 0.6], ['gold', 800, 860, 44, 2], ['orange', 700, 800, 50, 1.3], ['red', 890, 950, 42, 0.4], ['orange', 660, 940, 46, 2.7], ['gold', 370, 990, 38, 1.8], ['red', 90, 1010, 36, 0.9], ['gold', 780, 1010, 36, 1.4]]) p.gem(k, x, y, l, a);
      for (let i = 0; i < 46; i++) { const x = 40 + i * 20.4; p.gem('grass', x, 1096 + 8 * sin(i * 0.5), 56 + 18 * sin(i * 2.3), 0.35 * sin(i * 1.7), 17); }
      for (let i = 0; i < 22; i++) p.gem(['red', 'gold', 'orange', 'wine'][i % 4], 70 + i * 41, 1158 + 8 * sin(i), 26, i % 4 === 3 ? 0 : i * 1.3);
    },
  },
  {
    id: 'lake', title: 'Mountain lake', theme: 'Trees and landscapes', stone: 'aquamarine', size: [1000, 1240],
    types: { sun: ['#f6b73c', 'round'], ray: ['#ef8a4c', 'marquise'], snow: ['#dcebf5', 'trillion'], rock: ['#6b78ad', 'trillion'], ridge: ['#3d4678', 'baguette'], pine: ['#2b7a55', 'trillion'], trunk: ['#7a4f38', 'baguette'], water: ['#2f9dc0', 'emerald'], foam: ['#9bdcea', 'round'] },
    draw(p) {
      p.gem('sun', 745, 215, 140); p.line('sun', ellipse(745, 215, 92), 20, { closed: true });
      p.spin(16, 745, 215, i => p.gem('ray', 0, i % 2 ? -144 : -154, i % 2 ? 56 : 80));
      const peak = (x, top, half, base) => {
        const sideL = [[x - half, base], [x, top]], sideR = [[x, top], [x + half, base]];
        p.line('ridge', sideL, 40, { width: 15 }); p.line('ridge', sideR, 40, { width: 15 });
        const slope = (base - top) / half, tri = [[x, top + 24], [x + half - 30, base - 4], [x - half + 30, base - 4]];
        const snowline = px => top + (base - top) * (0.4 + 0.07 * sin(px * 0.045));
        p.pack((px, py) => (py < snowline(px) ? 'snow' : 'rock'), tri, [96, 70, 50, 34, 23], { turn: (px, py) => (Math.round(py / 40) % 2 ? 0 : PI) + (px < x ? 0.2 : -0.2) * (slope > 1 ? 1 : 0.6), tries: 26 });
      };
      peak(390, 190, 330, 700); peak(805, 400, 170, 700);
      const pine = (x, base, h) => { p.gem('trunk', x, base - h * 0.06, h * 0.13); [0.42, 0.36, 0.3, 0.22].reduce((y, k) => { const s = h * k; p.gem('pine', x, y - s * 0.36, s * 0.74, 0, s); return y - s * 0.74; }, base - h * 0.13); };
      for (const [x, h] of [[70, 200], [180, 170], [285, 150], [385, 125], [480, 110], [575, 118], [670, 145], [775, 165], [880, 190], [962, 150]]) pine(x, 905 + h * 0.08, h);
      for (let r = 0; r < 6; r++) {
        const w = 460 - r * 42, y = 965 + r * 42;
        p.line(r % 3 === 1 ? 'foam' : 'water', spline([[500 - w, y], [500 - w * 0.4, y + 12], [500 + w * 0.3, y - 8], [500 + w, y + 4]]), r % 3 === 1 ? 20 : 58 - r * 3, { width: r % 3 === 1 ? undefined : 27, gap: r % 3 === 1 ? 1.5 : 1.16 });
      }
    },
  },
  {
    id: 'aurora', title: 'Northern lights', theme: 'Trees and landscapes', stone: 'labradorite', size: [1000, 1280],
    types: { green: ['#35c98a', 'emerald'], teal: ['#1f93a6', 'emerald'], violet: ['#8648c4', 'emerald'], star: ['#f0c95c', 'round'], pine: ['#1f5f5a', 'trillion'], snow: ['#d5e4f3', 'oval'], wood: ['#8a4c34', 'baguette'], window: ['#ffb02e', 'princess'] },
    draw(p) {
      const curtain = (fn, x0, x1, n, scale) => { for (let i = 0; i < n; i++) { const x = x0 + ((x1 - x0) * i) / (n - 1), y = fn(x), lean = 0.12 * sin(x * 0.008), t = scale * (0.8 + 0.28 * sin(i * 0.9) + 0.12 * sin(i * 2.3)), w = ((x1 - x0) / (n - 1)) * 0.86; let d = 0;
        for (const [k, l] of [['green', 118], ['teal', 92], ['violet', 72]]) { const h = l * t; p.gem(k, x + sin(lean) * (d + h / 2), y - d - h / 2, h, lean, w); d += h + 8; } } };
      curtain(x => 400 + 78 * sin(x * 0.0085 + 0.5), 40, 960, 27, 1);
      curtain(x => 735 + 62 * sin(x * 0.0095 + 3.4), 60, 940, 27, 0.86);
      const pine = (x, base, h) => { p.gem('wood', x, base - h * 0.045, h * 0.1); [0.4, 0.36, 0.31, 0.25, 0.18].reduce((y, k) => { const s = h * k; p.gem('pine', x, y - s * 0.32, s * 0.66, 0, s); return y - s * 0.66; }, base - h * 0.1); };
      p.gem('window', 520, 1010, 46); p.gem('window', 610, 1010, 46);
      for (let r = 0; r < 4; r++) p.line('wood', [[476, 975 + r * 25], [654, 975 + r * 25]], 44, { width: 21 });
      for (const s of [-1, 1]) p.line('snow', [[565, 868], [565 + s * 124, 950]], 34, { flip: 0 });
      p.pack('wood', [[565, 882], [650, 952], [480, 952]], [40, 28, 20], { turn: PI / 2 });
      pine(140, 1080, 330); pine(300, 1060, 230); pine(845, 1080, 300); pine(735, 1050, 180); pine(945, 1050, 170); pine(405, 1040, 140); pine(40, 1050, 180);
      for (let r = 0; r < 4; r++) p.line('snow', spline([[30 + r * 40, 1108 + r * 40], [350, 1092 + r * 42], [650, 1112 + r * 40], [970 - r * 40, 1096 + r * 41]]), 52 - r * 4, { width: 32 - r * 2, gap: 1.12 });
      for (const [x, y, s] of [[80, 60, 26], [230, 36, 16], [370, 70, 22], [540, 30, 28], [700, 66, 16], [850, 40, 24], [945, 110, 16], [160, 130, 14], [480, 120, 14], [800, 130, 14], [620, 480, 18], [90, 520, 20], [900, 500, 22], [330, 560, 14]]) p.gem('star', x, y, s);
    },
  },
  {
    id: 'butterfly', title: 'Blue butterfly', theme: 'Animals', stone: 'opal', size: [1000, 960],
    types: { sky: ['#5cc3f0', 'pear'], blue: ['#2767d8', 'pear'], violet: ['#7d49c9', 'round'], ink: ['#2a2350', 'round'], gold: ['#f5b335', 'round'], body: ['#3b2a63', 'oval'], pearl: ['#f6efe8', 'pearl'] },
    draw(p) {
      p.gem('body', 500, 300, 74, 0, 58); p.gem('body', 500, 400, 118, 0, 54); p.gem('body', 500, 530, 132, 0, 44); p.gem('body', 500, 640, 80, 0, 32);
      p.mirror(500, () => {
        p.line('ink', spline([[20, 255], [60, 170], [120, 100], [190, 70]]), 13); p.gem('gold', 206, 66, 24);
        const upper = spline([[48, 385], [120, 240], [270, 110], [430, 70], [468, 150], [440, 310], [370, 440], [230, 470], [90, 450]], true);
        const lower = spline([[52, 490], [170, 500], [310, 510], [385, 600], [360, 740], [270, 850], [200, 800], [110, 680], [55, 580]], true);
        for (const shape of [upper, lower]) p.line('ink', shape, 21, { closed: true });
        const rays = (list) => list.forEach(([k, d, a, l]) => p.gem(k, 40 + sin(a) * d, 430 - cos(a) * d, l, a));
        rays([['sky', 150, 0.72, 130], ['sky', 150, 1.12, 130], ['sky', 135, 1.5, 100], ['blue', 285, 0.66, 130], ['blue', 295, 0.95, 140], ['blue', 280, 1.24, 128], ['blue', 235, 1.52, 84]]);
        rays([['sky', 170, 2.0, 120], ['sky', 180, 2.42, 130], ['blue', 290, 2.05, 100], ['blue', 310, 2.38, 118], ['blue', 285, 2.72, 90]]);
        for (const [x, y] of [[405, 130], [428, 185], [425, 240], [405, 295], [376, 348]]) p.gem('pearl', x, y, 30);
        p.gem('gold', 262, 776, 48); p.line('violet', ellipse(262, 776, 38), 14, { closed: true });
        p.pack((x, y) => (hypot(x - 40, y - 430) > 290 ? 'violet' : hypot(x - 40, y - 430) > 190 ? 'blue' : 'sky'), upper, [54, 38, 26, 17], { turn: out(40, 430) });
        p.pack((x, y) => (hypot(x - 40, y - 430) > 330 ? 'violet' : hypot(x - 40, y - 430) > 210 ? 'blue' : 'sky'), lower, [54, 38, 26, 17], { turn: out(40, 430) });
      });
    },
  },
  {
    id: 'fox', title: 'Woodland fox', theme: 'Animals', stone: 'carnelian', size: [1000, 1160],
    types: { orange: ['#ec7424', 'trillion'], rust: ['#a93c1c', 'pear'], cream: ['#f5dfc4', 'pear'], ink: ['#33222c', 'round'], eye: ['#f2b01e', 'oval'], leaf: ['#4f9f58', 'marquise'], berry: ['#cf2745', 'cabochon'] },
    draw(p) {
      p.gem('ink', 500, 800, 92, 0, 104);
      p.gem('orange', 500, 330, 120, PI); p.gem('orange', 500, 470, 104, PI); p.gem('orange', 500, 585, 82, PI);
      p.mirror(500, () => {
        p.gem('ink', 172, 500, 62); p.line('eye', ellipse(172, 500, 45), 25, { closed: true });
        p.line('ink', spline([[90, 492], [128, 446], [185, 430], [250, 452]]), 17);
        const ear = [[95, 285], [330, 40], [365, 370], [240, 320]], inner = [[190, 270], [304, 130], [322, 320], [250, 295]];
        const face = spline([[8, 270], [95, 285], [240, 325], [365, 385], [410, 510], [372, 600], [280, 610], [170, 590], [95, 640], [50, 750], [8, 745]], true);
        const cheek = spline([[70, 745], [110, 660], [180, 612], [290, 632], [375, 620], [330, 730], [230, 830], [120, 900], [8, 930], [8, 865], [62, 840]], true);
        p.pack('ink', inner, [44, 32, 22, 15], { turn: 0 });
        p.line('rust', [[100, 270], [330, 44]], 48); p.line('rust', [[338, 56], [370, 360]], 48);
        p.pack('orange', ear, [42, 28, 19], {});
        for (let i = 0; i < 5; i++) p.gem('rust', 408 - i * 6 + (i > 2 ? (i - 2) * -16 : 0), 420 + i * 52, 60, -2.7 + i * 0.12);
        p.pack('orange', face, [90, 66, 48, 34, 23], { turn: (x, y) => PI + x * 0.0022, tries: 30 });
        p.pack('cream', cheek, [100, 74, 52, 36, 24], { turn: (x) => 2.6 - x * 0.0035, tries: 30 });
        for (const [x, y, a, l] of [[420, 90, 0.5, 110], [455, 210, 1.1, 90], [440, 760, 2.2, 120], [350, 860, 2.6, 120], [250, 950, 2.8, 120], [445, 890, 1.9, 100], [350, 1000, 2.1, 105], [140, 1010, 2.9, 110], [30, 1030, PI, 110], [235, 1070, 2.3, 100], [120, 1105, 1.9, 80]]) p.gem('leaf', x, y, l, a);
        for (const [x, y] of [[395, 170], [470, 130], [400, 940], [300, 1085], [190, 1020], [470, 820], [62, 1100]]) p.gem('berry', x, y, 34, 0, 34);
      });
    },
  },
  {
    id: 'koi', title: 'Koi pond', theme: 'Animals', stone: 'jade', size: [1000, 1240],
    types: { white: ['#f2e6da', 'oval'], red: ['#d93a24', 'oval'], orange: ['#f28a24', 'oval'], fin: ['#f3bd55', 'marquise'], ink: ['#2a2438', 'round'], ripple: ['#4db3bf', 'round'], pad: ['#3f9a5a', 'pear'], bloom: ['#ec6f9f', 'pear'] },
    draw(p) {
      const fish = (path, wide, tone) => {
        const s = spline(path), n = s.length, dir = i => { const a = s[Math.max(0, i - 2)], b = s[Math.min(n - 1, i + 2)]; return atan2(a[0] - b[0], -(a[1] - b[1])); };
        const width = t => wide * (0.45 + 0.55 * sin(PI * Math.min(1, t * 1.25 + 0.2))) * (1 - 0.72 * t ** 2);
        const at = (t, off) => { const i = Math.round(t * (n - 1)), d = dir(i); return [s[i][0] + cos(d) * off, s[i][1] + sin(d) * off, d]; };
        for (const q of [-1, 1]) { const [x, y] = at(0.05, q * width(0.05) * 0.34); p.gem('ink', x, y, 24); }
        { const [x, y, d] = at(0.0, 0); p.gem(tone(0, 0), x + sin(d) * 8, y - cos(d) * 8, 62, d, 58); }
        const [tx, ty, td] = at(1, 0);
        for (const a of [-0.75, -0.42, -0.1, 0.22, 0.55]) p.gem('fin', tx - sin(td + a) * 92, ty + cos(td + a) * 92, 140, td + a + PI, 36);
        const body = [...Array.from({ length: 31 }, (_, i) => at(i / 30, width(i / 30) / 2).slice(0, 2)), ...Array.from({ length: 31 }, (_, i) => at(1 - i / 30, -width(1 - i / 30) / 2).slice(0, 2))];
        const where = (x, y) => { let b = 0, bd = 1e9; s.forEach(([sx, sy], i) => { const d = hypot(sx - x, sy - y); if (d < bd) { bd = d; b = i; } }); return b; };
        for (let r = 1; r < 15; r++) { const t = r / 15, w = width(t), c = Math.max(1, Math.round(w / 48)); for (let i = 0; i < c; i++) { const o = (i - (c - 1) / 2) * (w / c), [x, y, d] = at(t + (r % 2 ? 0 : 0.012), o * 0.96); p.gem(tone(t, o / w), x, y, Math.min(56, w / c * 1.25), d + PI); } }
        p.pack((x, y) => tone(where(x, y) / n, 0), body, [30, 21, 14], { turn: (x, y) => dir(where(x, y)) });
        for (const [t, l] of [[0.26, 128], [0.62, 78]]) for (const q of [-1, 1]) for (const [k, m] of [[0, 1], [0.38, 0.8]]) { const [x, y, d] = at(t + k * 0.12, q * (width(t) / 2 + 6)), a = d + q * (2.0 + k); p.gem('fin', x + sin(a) * l * m * 0.55, y - cos(a) * l * m * 0.55, l * m, a, l * m * 0.3); }
      };
      fish([[640, 190], [725, 330], [735, 500], [650, 660], [530, 760]], 225, t => ((t > 0.12 && t < 0.3) || (t > 0.44 && t < 0.62) || (t > 0.76 && t < 0.88) ? 'red' : 'white'));
      fish([[345, 1010], [250, 880], [235, 710], [310, 545], [420, 440]], 220, (t, o) => (Math.abs(o) < 0.12 && t > 0.1 ? 'white' : 'orange'));
      const pad = (x, y, r, notch) => { for (let i = 0; i < 11; i++) { const a = notch + 0.42 + (i / 10) * (TAU - 0.84); p.gem('pad', x + cos(a) * r * 0.62, y + sin(a) * r * 0.62, r * 0.66, a - PI / 2, r * 0.32); p.gem('pad', x + cos(a) * r * 0.2, y + sin(a) * r * 0.2, r * 0.13, a - PI / 2); } };
      const flower = (x, y, r) => { p.gem('fin', x, y, r * 0.3, 0, r * 0.3); p.spin(8, x, y, () => p.gem('bloom', 0, -r * 0.55, r * 0.72, 0, r * 0.36)); p.spin(8, x, y, () => p.gem('bloom', 0, -r * 0.98, r * 0.36), PI / 8); };
      flower(205, 185, 120); pad(205, 185, 0.1, 0); p.spin(16, 205, 185, i => i !== 6 && p.gem('pad', 0, -175, 66, PI, 48));
      pad(810, 1030, 145, 3.6); pad(560, 1120, 85, 4.6); pad(920, 800, 70, 2.4);
      for (const r of [300, 400, 500, 590]) for (let i = 0; i < r / 5; i++) { const a = (i / (r / 5)) * TAU, x = 490 + cos(a) * r * 0.82, y = 620 + sin(a) * r; if (sin(a * 3 + r) > -0.25 && x > 15 && x < 985 && y > 15 && y < 1225) p.gem('ripple', x, y, 15 + 5 * sin(i)); }
    },
  },
  {
    id: 'owl', title: 'Night owl', theme: 'Animals', stone: 'amethyst', size: [1000, 1260],
    types: { eye: ['#f0a81e', 'round'], ink: ['#2c2036', 'round'], brown: ['#7d4a30', 'pear'], tan: ['#d39a5c', 'pear'], cream: ['#f3e2c8', 'pear'], beak: ['#e8742a', 'trillion'], moon: ['#a88be0', 'round'], branch: ['#5e4338', 'baguette'], leaf: ['#4d9e68', 'marquise'] },
    draw(p) {
      const c = 500;
      p.gem('beak', c, 452, 74, PI, 56);
      p.mirror(c, s => {
        p.gem('ink', 122, 385, 88); p.line('eye', ellipse(122, 385, 64), 32, { closed: true });
        p.spin(18, 122, 385, () => p.gem('cream', 0, -110, 52, 0, 28)); p.line('ink', ellipse(122, 385, 146), 13, { closed: true, gap: 1.2 });
        for (let i = 0; i < 6; i++) p.gem('brown', 108 + i * 26, 210 - i * 16 + (i > 3 ? 6 : 0), 78 + i * 7, 0.45 + i * 0.09, 32);
        for (let i = 0; i < 9; i++) { const t = i / 8; p.gem('brown', 288 + 28 * sin(PI * t) - 56 * t, 505 + t * 440, 108, PI + 0.16 + 0.12 * t, 48); }
        for (let i = 0; i < 8; i++) { const t = i / 7; p.gem('tan', 234 + 22 * sin(PI * t) - 44 * t, 545 + t * 380, 78, PI + 0.12, 36); }
        for (const x of [44, 80, 116]) p.gem('beak', x, 1036, 46, PI, 32);
      });
      for (let r = 0; r < 9; r++) { const n = 5 - (r % 2) - (r > 6 ? 1 : 0); for (let i = 0; i < n; i++) p.gem((r + i) % 3 === 0 ? 'tan' : 'cream', c + (i - (n - 1) / 2) * 78, 572 + r * 50, 64, PI, 42); }
      p.pack('brown', spline([[c, 160], [c + 90, 205], [c + 250, 260], [c + 60, 300], [c, 350], [c - 60, 300], [c - 250, 260], [c - 90, 205]], true), [58, 42, 30, 20], { turn: out(500, 460) });
      p.pack('brown', ellipse(c, 740, 285, 300), [34, 24, 16], { turn: PI });
      for (const q of [-1, 0, 1]) p.line('branch', spline([[30, 1105 + q * 25], [350, 1085 + q * 25], [650, 1090 + q * 25], [975, 1050 + q * 20]]), 66, { width: 22 });
      for (const s of [-1, 0, 1]) p.gem('brown', c + s * 48, 1172, 88 - Math.abs(s) * 14, PI, 38);
      for (const [x, y, a] of [[120, 1050, -0.6], [175, 1040, 0.4], [850, 1010, 0.5], [900, 990, 1.1], [140, 1165, 2.4], [230, 1160, 2.9], [780, 1150, 2.6], [880, 1120, 2.0]]) p.gem('leaf', x, y, 98, a, 38);
      for (let i = 0; i < 74; i++) { const a = (i / 74) * TAU; p.gem('moon', c + cos(a) * 455, 560 + sin(a) * 505, 22 + 12 * sin(i * 1.57)); }
      for (const [x, y, s] of [[60, 80, 26], [150, 40, 16], [930, 70, 28], [850, 30, 14], [975, 170, 16], [30, 190, 14]]) p.gem('eye', x, y, s);
    },
  },
  {
    id: 'ring', title: 'Halo ring', theme: 'Jewellery', stone: 'diamond', size: [1000, 1240],
    types: { diamond: ['#c4dff0', 'round'], side: ['#a7c9e8', 'pear'], pave: ['#d9e6ee', 'round'], gold: ['#e3a42e', 'round'], band: ['#c98722', 'baguette'], rose: ['#e06a92', 'heart'], leaf: ['#79b388', 'marquise'] },
    draw(p) {
      const cx = 500, cy = 340;
      p.gem('diamond', cx, cy, 300);
      p.line('pave', ellipse(cx, cy, 172), 33, { closed: true }); p.line('gold', ellipse(cx, cy, 200), 17, { closed: true });
      p.spin(12, cx, cy, i => p.gem('side', 0, -252, i % 3 ? 74 : 92)); p.spin(12, cx, cy, () => p.gem('gold', 0, -232, 20), PI / 12);
      const by = 860, arc = (r, a = 0.52) => ellipse(cx, by, r, r, -PI / 2 + a, 1.5 * PI - a, 90);
      p.line('gold', arc(322, 0.34), 22); p.line('band', arc(286, 0.36), 56, { width: 34 }); p.line('gold', arc(250, 0.36), 19);
      p.mirror(cx, () => { for (const [x, y, l, a] of [[128, 580, 86, 2.3], [212, 610, 66, 2.2]]) p.gem('side', x, y, l, a); });
      p.gem('rose', cx, 900, 130, PI);
      p.mirror(cx, () => { p.gem('leaf', 88, 950, 92, 1.1); p.gem('leaf', 112, 890, 78, 1.6); p.gem('leaf', 52, 1005, 74, 2.4); p.gem('rose', 118, 818, 48, PI + 0.3); p.gem('pave', 60, 800, 26); p.gem('gold', 172, 855, 18); p.gem('gold', 150, 960, 16); });
      p.gem('pave', cx, 770, 34); p.gem('gold', cx, 1030, 22);
      p.mirror(cx, () => { for (const [x, y, s] of [[420, 90, 26], [370, 180, 14], [440, 470, 20], [430, 620, 28], [455, 1100, 26], [390, 1170, 16], [300, 60, 16]]) { p.gem('gold', x, y, s); p.spin(4, x, y, () => p.gem('pave', 0, -s * 1.05, s * 0.6)); } });
    },
  },
  {
    id: 'necklace', title: 'Emerald necklace', theme: 'Jewellery', stone: 'emerald', size: [1000, 1300],
    types: { emerald: ['#118a5b', 'emerald'], pearl: ['#efe3d8', 'pearl'], gold: ['#dfa02c', 'round'], diamond: ['#c5e0ee', 'marquise'], drop: ['#39b27c', 'pear'], small: ['#0d6b52', 'cushion'] },
    draw(p) {
      const cx = 500, cy = 760, oct = (w, h, k) => [[-w + k, -h], [w - k, -h], [w, -h + k], [w, h - k], [w - k, h], [-w + k, h], [-w, h - k], [-w, -h + k]].map(([x, y]) => [cx + x, cy + y]);
      p.gem('emerald', cx, cy, 270);
      p.line('gold', oct(120, 158, 42), 22, { closed: true });
      p.line('small', oct(156, 194, 54), 38, { closed: true });
      p.line('gold', oct(186, 224, 64), 14, { closed: true, gap: 1.25 });
      p.gem('small', cx, 490, 62, PI / 4); p.spin(4, cx, 490, () => p.gem('gold', 0, -48, 18));
      p.mirror(cx, () => {
        const chain = spline([[52, 440], [150, 390], [270, 290], [370, 160], [440, 20]]);
        p.line('pearl', chain, 62, { to: 36 });
        p.line('gold', chain.map(([x, y], i) => [x + 34 - i * 0.14, y + 40 - i * 0.2]), 15, { gap: 1.7 }); p.line('gold', chain.map(([x, y], i) => [x - 32 + i * 0.14, y - 40 + i * 0.22]), 13, { gap: 1.8 });
        for (const [a, l] of [[0.98, 150], [1.3, 172], [1.62, 182], [1.94, 172], [2.26, 150]]) p.gem('diamond', sin(a) * (222 + l / 2) * 0.98, cy - cos(a) * (262 + l / 2) , l, a, 56);
        for (const a of [1.14, 1.46, 1.78, 2.1]) { p.gem('drop', sin(a) * 262, cy - cos(a) * 300, 56, a); p.gem('gold', sin(a) * 400, cy - cos(a) * 425, 24); }
        for (const [x, y, l, a] of [[100, 1052, 118, 2.7], [205, 1015, 92, 2.5]]) { p.gem('drop', x, y, l, a + PI); p.gem('gold', x + sin(a) * (l * 0.68), y - cos(a) * (l * 0.68), 22); }
        for (const [x, y, s] of [[250, 60, 44], [150, 190, 34]]) { p.gem('small', x, y - 20, s, PI / 4); p.spin(4, x, y - 20, () => p.gem('diamond', 0, -s * 1.35, s * 1.1)); p.spin(4, x, y - 20, () => p.gem('gold', 0, -s * 0.98, s * 0.28), PI / 4); }
      });
      p.gem('gold', cx, 1012, 28); p.gem('drop', cx, 1115, 160); p.line('gold', petal(200, 142, 0.38).map(([x, y]) => [cx + x, 1214 + y]), 13, { closed: true, gap: 1.2 }); p.gem('pearl', cx, 1250, 48);
    },
  },
  {
    id: 'rose-window', title: 'Garnet star', theme: 'Jewellery', stone: 'garnet', size: [1000, 1000],
    types: { garnet: ['#a3162f', 'cushion'], pyrope: ['#d8264e', 'pear'], dark: ['#5c1226', 'trillion'], blush: ['#f08aa0', 'round'], gold: ['#e2a232', 'round'], plum: ['#8a2a7c', 'marquise'], bar: ['#741a35', 'baguette'] },
    draw(p) {
      const c = 500;
      p.gem('garnet', c, c, 96, PI / 4); p.line('gold', ellipse(c, c, 80), 16, { closed: true });
      p.spin(8, c, c, () => { p.gem('pyrope', 0, -146, 106); p.gem('dark', 0, -238, 62, 0); });
      p.spin(8, c, c, () => { p.gem('blush', 0, -128, 24); p.gem('blush', 0, -164, 32); p.gem('plum', 0, -238, 106); p.gem('gold', 0, -306, 22); }, PI / 8);
      p.spin(8, c, c, () => {
        for (const s of [-1, 1]) p.line('bar', spline([[s * 122, -290], [s * 92, -368], [s * 46, -428], [s * 9, -466]]), 27, { width: 14 });
        p.gem('garnet', 0, -340, 88, PI / 4); p.line('blush', ellipse(0, -340, 76), 14, { closed: true, gap: 1.15 }); p.gem('pyrope', 0, -431, 40);
      });
      p.spin(8, c, c, () => { p.gem('garnet', 0, -402, 66); p.line('gold', ellipse(0, -402, 53), 13, { closed: true }); p.gem('dark', 0, -340, 40, PI); p.gem('gold', 0, -478, 18); for (const s of [-1, 1]) { p.gem('plum', s * 60, -448, 58, s * 0.9); p.gem('blush', s * 96, -466, 16); } }, PI / 8);
    },
  },
];
