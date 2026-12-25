// Turns the public-domain paintings in tools/art into fine mosaics of square gems, js/paintings.js.
//   node tools/paintings.mjs          (needs ImageMagick's `magick`)
// Flat areas get big gems and detailed ones small gems. Gems are [type, column, row, size] in cells.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';

// The images came from Wikimedia Commons, marked public domain there. The hare and the blossom are
// cropped, and the hare's eye is darkened so it survives being this small.
// crop is a magick geometry; loose is how much colour variation a big gem may hide.
const paintings = [
  { id: 'wave', title: 'The Great Wave', stone: 'sapphire', crop: '74%x100%+0+0', side: 'West', cols: 84, colours: 18, loose: 5.5 },
  { id: 'almond', title: 'Almond blossom', stone: 'turquoise', crop: '100%x100%+0+0', side: 'Center', cols: 76, colours: 20, loose: 7, contrast: 7 },
  { id: 'irises', title: 'Irises', stone: 'tanzanite', crop: '66%x94%+0+0', side: 'East', cols: 74, colours: 24, loose: 8 },
  { id: 'hare', title: 'Young hare', stone: 'tigersEye', crop: '100%x100%+0+0', side: 'Center', cols: 78, colours: 20, loose: 5, contrast: 5 },
  { id: 'wing', title: 'Wing of a roller', stone: 'alexandrite', crop: '97%x82%+0+0', side: 'Center', cols: 84, colours: 24, loose: 5.5 },
];

const toLinear = v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toByte = v => Math.round(255 * Math.min(1, Math.max(0, v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)));
// Oklab, scaled to 100, where distance matches how different two colours look.
function toLab(rgb) {
  const [r, g, b] = rgb.map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s].map(v => v * 100);
}
function toHex(lab) {
  const [L, a, b] = lab.map(v => v / 100);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return `#${[4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(v => toByte(v).toString(16).padStart(2, '0')).join('')}`;
}
const gap = (p, q) => (p[0] - q[0]) ** 2 + 2.2 * ((p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2); // hue counts for more than lightness
const mean = list => [0, 1, 2].map(i => list.reduce((t, c) => t + c[i], 0) / list.length);
const closest = (c, palette) => palette.reduce((best, q, k) => (gap(c, q) < gap(c, palette[best]) ? k : best), 0);

// k-means, starting from colours spread as far apart as possible so small bright accents survive.
function choosePalette(cells, n) {
  let palette = [mean(cells)];
  while (palette.length < n) palette.push(cells.reduce((far, c) => {
    const d = Math.min(...palette.map(q => gap(c, q)));
    return d > far.d ? { d, c } : far;
  }, { d: -1 }).c);
  for (let round = 0; round < 25; round++) {
    const groups = palette.map(() => []);
    for (const c of cells) groups[closest(c, palette)].push(c);
    palette = palette.map((q, k) => (groups[k].length ? mean(groups[k]) : q));
  }
  return palette;
}

function build({ id, title, stone, crop, side, cols, colours, loose, contrast = 3 }) {
  const file = new URL(`art/${id}.jpg`, import.meta.url).pathname;
  const [w, h] = execFileSync('magick', [file, '-gravity', side, '-crop', crop, '+repage', '-format', '%w %h', 'info:']).toString().split(' ').map(Number);
  const rows = Math.round((cols * h) / w);
  const raw = execFileSync('magick', [file, '-gravity', side, '-crop', crop, '+repage', '-filter', 'Lanczos', '-resize', `${cols}x${rows}!`, '-modulate', '100,125', '-sigmoidal-contrast', `${contrast},50%`, '-depth', '8', 'rgb:-'], { maxBuffer: 1e8 });
  const cells = Array.from({ length: cols * rows }, (_, i) => toLab([...raw.subarray(i * 3, i * 3 + 3)]));
  const palette = choosePalette(cells, colours);
  const used = new Uint8Array(cells.length), blocks = [];
  for (const size of [4, 3, 2, 1]) for (let y = 0; y + size <= rows; y++) for (let x = 0; x + size <= cols; x++) {
    const at = Array.from({ length: size * size }, (_, i) => (y + Math.floor(i / size)) * cols + x + (i % size));
    if (at.some(i => used[i])) continue;
    const middle = mean(at.map(i => cells[i]));
    if (size > 1 && at.some(i => Math.sqrt(gap(cells[i], middle)) > loose * [0, 0, 1, 0.75, 0.6][size])) continue;
    for (const i of at) used[i] = 1;
    blocks.push([closest(middle, palette), x, y, size]);
  }
  // A colour with only a few gems isn't worth a place in the tray, so its gems join the nearest one.
  for (let k = 0; k < palette.length; k++) {
    const few = blocks.filter(b => b[0] === k);
    if (few.length >= 14) continue;
    const others = palette.map((q, i) => (i === k ? [1e6, 0, 0] : q));
    for (const b of few) b[0] = closest(palette[k], others);
    palette[k] = [1e6, 0, 0];
  }
  // Number colours from light to dark, leaving out any that ended up unused.
  const order = palette.map((_, k) => k).filter(k => blocks.some(b => b[0] === k)).sort((a, b) => palette[b][0] - palette[a][0]);
  const gems = blocks.map(([k, ...rest]) => [order.indexOf(k), ...rest]).sort((a, b) => a[2] - b[2] || a[1] - b[1]);
  const mark = createHash('sha1').update(JSON.stringify(gems)).digest('hex').slice(0, 8);
  console.log(id.padEnd(12), `${cols}x${rows}`, gems.length, 'gems', order.length, 'colours', [1, 2, 3, 4].map(s => gems.filter(g => g[3] === s).length).join('/'), 'fewest', Math.min(...order.map((_, k) => gems.filter(g => g[0] === k).length)));
  return { id, title, stone, cols, rows, mark, colours: order.map(k => toHex(palette[k])), gems };
}

writeFileSync(new URL('../js/paintings.js', import.meta.url), `// Generated by tools/paintings.mjs. Each gem is [colour, column, row, size], measured in cells.\nexport const paintings = [\n${paintings.map(p => JSON.stringify(build(p))).join(',\n')}\n];\n`);
