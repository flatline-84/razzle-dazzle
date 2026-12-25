// Real gemstone cuts, as outlines plus a facet pattern. Every cut fills a box from -1 to 1;
// `aspect` is its natural width / height. Pointed cuts point up.
const TAU = Math.PI * 2;

// Turns a closed outline into "the point on the edge at this angle".
const edgeAt = pts => a => {
  const dx = Math.cos(a), dy = Math.sin(a);
  let best = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
    const ex = x2 - x1, ey = y2 - y1, det = ex * dy - ey * dx;
    if (Math.abs(det) < 1e-9) continue;
    const r = (ex * y1 - ey * x1) / det, t = (dx * y1 - dy * x1) / det;
    if (r > 0 && t >= -1e-6 && t <= 1 + 1e-6) best = Math.max(best, r);
  }
  return [dx * best, dy * best];
};
const sample = (fn, n = 48) => Array.from({ length: n }, (_, i) => fn((i / n) * TAU));
const fitBox = pts => {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return pts.map(([x, y]) => [((x - x0) / (x1 - x0)) * 2 - 1, ((y - y0) / (y1 - y0)) * 2 - 1]);
};
const superellipse = n => sample(t => {
  const c = Math.cos(t), s = Math.sin(t);
  return [Math.sign(c) * Math.abs(c) ** (2 / n), Math.sign(s) * Math.abs(s) ** (2 / n)];
});
const clipped = (cx, cy = cx) => [[-1 + cx, -1], [1 - cx, -1], [1, -1 + cy], [1, 1 - cy], [1 - cx, 1], [-1 + cx, 1], [-1, 1 - cy], [-1, -1 + cy]];
const lerp = (p, k) => [p[0] * k, p[1] * k];

// Light seen through the stone from the facets underneath.
function pavilion(edge, n = 16) {
  return Array.from({ length: n }, (_, i) => [[0, 0], edge(-Math.PI / 2 + (i / n) * TAU), edge(-Math.PI / 2 + ((i + 1) / n) * TAU)]);
}

// Table, star, kite and girdle facets: the classic brilliant, stretched to fit any outline.
function brilliant(outline, table = 0.52) {
  const edge = edgeAt(outline), g = i => edge(-Math.PI / 2 + (i / 16) * TAU), facets = [];
  for (let k = 0; k < 8; k++) {
    const T = i => lerp(g(i * 2), table), M = i => lerp(g(i * 2 + 1), 0.77);
    const rim = (from, to) => [0, 1, 2, 3, 4].map(n => g(from + ((to - from) * n) / 4));
    facets.push({ ring: 1, pts: [T(k), T(k + 1), M(k)] });
    facets.push({ ring: 2, pts: [T(k), M(k), g(k * 2), M(k - 1)] });
    facets.push({ ring: 3, pts: [M(k), ...rim(k * 2, k * 2 + 1)] });
    facets.push({ ring: 3, pts: [M(k), ...rim(k * 2 + 1, k * 2 + 2)] });
  }
  facets.push({ ring: 0, pts: Array.from({ length: 8 }, (_, k) => lerp(g(k * 2), table)) });
  return { outline, facets, under: pavilion(edge) };
}

// Concentric terraces.
function stepped(outline, levels) {
  const facets = [], n = outline.length;
  for (let l = 0; l < levels.length - 1; l++) for (let i = 0; i < n; i++) {
    const a = outline[i], b = outline[(i + 1) % n];
    facets.push({ ring: 3 - l, pts: [lerp(a, levels[l]), lerp(b, levels[l]), lerp(b, levels[l + 1]), lerp(a, levels[l + 1])] });
  }
  facets.push({ ring: 0, pts: outline.map(p => lerp(p, levels.at(-1))) });
  return { outline, facets, under: pavilion(edgeAt(outline), 8) };
}

function chevrons() {
  const outline = [[-1, -1], [1, -1], [1, 1], [-1, 1]], facets = [];
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % 4], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ta = lerp(a, 0.58), tb = lerp(b, 0.58);
    facets.push({ ring: 3, pts: [a, mid, ta] }, { ring: 3, pts: [mid, b, tb] }, { ring: 2, pts: [ta, mid, tb] });
  });
  facets.push({ ring: 0, pts: outline.map(p => lerp(p, 0.58)) });
  return { outline, facets, under: pavilion(edgeAt(outline)) };
}

const pear = fitBox(sample(t => [Math.sin(t) * Math.sin(t / 2) ** 0.8, -Math.cos(t)]));
const marquise = fitBox(sample(t => [Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** 1.35, -Math.cos(t)]));
const trillion = fitBox(sample(t => { const r = 0.88 + 0.16 * Math.cos(3 * t); return [r * Math.sin(t), -r * Math.cos(t)]; }));
const heart = fitBox(sample(t => [16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]))
  .map(([x, y]) => [x, -y]); // point up, like the other pointed cuts
const hexagon = fitBox(Array.from({ length: 6 }, (_, i) => [Math.sin((i / 6) * TAU), -Math.cos((i / 6) * TAU)]));
const circle = superellipse(2);

export const cuts = {
  round: { aspect: 1, ...brilliant(circle) },
  oval: { aspect: 0.74, ...brilliant(circle) },
  cushion: { aspect: 1, ...brilliant(superellipse(3.6)) },
  radiant: { aspect: 0.86, ...brilliant(clipped(0.24), 0.56) },
  princess: { aspect: 1, ...chevrons() },
  emerald: { aspect: 0.72, ...stepped(clipped(0.34, 0.25), [1, 0.82, 0.62]) },
  baguette: { aspect: 0.5, ...stepped([[-1, -1], [1, -1], [1, 1], [-1, 1]], [1, 0.66]) },
  asscher: { aspect: 1, ...stepped(clipped(0.38), [1, 0.82, 0.62, 0.42]) },
  hexagon: { aspect: 0.87, ...stepped(hexagon, [1, 0.76, 0.5]) },
  pear: { aspect: 0.68, ...brilliant(pear) },
  marquise: { aspect: 0.46, ...brilliant(marquise) },
  trillion: { aspect: 1.05, ...brilliant(trillion) },
  heart: { aspect: 1.06, ...brilliant(heart) },
  cabochon: { aspect: 0.8, smooth: true, outline: circle, facets: [] },
  pearl: { aspect: 1, smooth: true, outline: circle, facets: [] },
};
