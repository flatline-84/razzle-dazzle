// Composes pictures from loose gems. Runs only while authoring; the game loads the finished lists.
// Gems never overlap: anything that would land on an earlier gem is left out, so place the
// important ones first.
import { cuts } from '../js/cuts.js';

const TAU = Math.PI * 2;
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const apply = (m, [x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
export const inside = (pts, x, y) => {
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};

// ---- shapes ----
export function spline(pts, closed = false, detail = 14) {
  const n = pts.length, at = i => (closed ? pts[(i + n) % n] : pts[Math.min(n - 1, Math.max(0, i))]), out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < detail; k++) {
      const t = k / detail;
      out.push([0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3)));
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
export const ellipse = (cx, cy, rx, ry = rx, from = 0, to = TAU, n = 72) =>
  Array.from({ length: to - from >= TAU - 1e-6 ? n : n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
// A petal or leaf with its base at the origin, pointing up.
export const petal = (length, width, belly = 0.55) => {
  const side = Array.from({ length: 21 }, (_, i) => { const u = i / 20; return [(width / 2) * Math.sin(Math.PI * u ** (Math.log(0.5) / Math.log(belly))) ** 0.85, -u * length]; });
  return [...side, ...side.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
};

export class Composer {
  constructor(types, seed = 1) {
    this.names = Object.keys(types);
    this.cuts = Object.values(types).map(t => t[1]);
    this.m = [1, 0, 0, 1, 0, 0];
    this.pieces = [];
    this.grid = new Map();
    this.seed = seed;
  }
  near(x, y) { return this.grid.get(Math.floor(x / 40) * 1000 + Math.floor(y / 40)) ?? []; }
  random() {
    this.seed = (this.seed + 0x6d2b79f5) | 0;
    let t = Math.imul(this.seed ^ (this.seed >>> 15), 1 | this.seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // ---- moving around ----
  within(m, fn) { const old = this.m; this.m = mul(old, m); fn(); this.m = old; return this; }
  at(x, y, turn, fn, scale = 1) { const c = Math.cos(turn) * scale, s = Math.sin(turn) * scale; return this.within([c, s, -s, c, x, y], fn); }
  spin(n, x, y, fn, start = 0) { for (let i = 0; i < n; i++) this.at(x, y, start + (i / n) * TAU, () => fn(i)); return this; }
  mirror(x, fn) { this.at(x, 0, 0, () => fn(1)); return this.within([-1, 0, 0, 1, x, 0], () => fn(-1)); }

  // ---- placing ----
  // h is the gem's length, w its width, a its turn. Returns whether it fitted.
  gem(name, x, y, h, a = 0, w = h * cuts[this.cuts[this.names.indexOf(name)]].aspect, shape = null) {
    const k = this.names.indexOf(name);
    if (k < 0) throw new Error(`Unknown gem ${name}`);
    const m = mul(this.m, [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), x, y]), scale = Math.hypot(m[0], m[1]);
    // Cheap test first: most random tries land on a gem that is already there.
    const near = this.near(m[4], m[5]);
    if (near.some(o => (o.x - m[4]) ** 2 + (o.y - m[5]) ** 2 < o.r ** 2 && inside(o.pts, m[4], m[5]))) return false;
    const pts = cuts[this.cuts[k]].outline.map(([px, py]) => apply(m, [(px * w) / 2, (py * h) / 2]));
    if (shape && !pts.every(([px, py]) => inside(shape, px, py))) return false;
    const [cx, cy] = [m[4], m[5]], r = Math.max(...pts.map(p => Math.hypot(p[0] - cx, p[1] - cy)));
    const small = (q, qx, qy) => q.map(([px, py]) => [qx + (px - qx) * 0.93, qy + (py - qy) * 0.93]);
    const mine = small(pts, cx, cy);
    for (const o of near) {
      if (Math.hypot(o.x - cx, o.y - cy) > r + o.r) continue;
      if (inside(mine, o.x, o.y) || inside(o.pts, cx, cy) || mine.some(p => inside(o.pts, ...p)) || o.pts.some(p => inside(mine, ...p))) return false;
    }
    // Up on the gem, carried through the transform; mirrored gems are symmetrical, so this is enough.
    const up = [-m[2], -m[3]];
    const piece = { k, x: cx, y: cy, w: w * scale, h: h * scale, a: Math.atan2(up[0], -up[1]), r, pts: mine };
    this.pieces.push(piece);
    const reach = r + 95; // far enough for the biggest gem being tested against it
    for (let gx = Math.floor((cx - reach) / 40); gx <= (cx + reach) / 40; gx++) for (let gy = Math.floor((cy - reach) / 40); gy <= (cy + reach) / 40; gy++) {
      const key = gx * 1000 + gy;
      if (!this.grid.has(key)) this.grid.set(key, []);
      this.grid.get(key).push(piece);
    }
    return true;
  }

  // Strings gems along a path. `across` lays them side by side, as with a railway's sleepers.
  line(name, path, size, { to = size, gap = 1.06, closed = false, across = false, width, flip = 0 } = {}) {
    const aspect = cuts[this.cuts[this.names.indexOf(name)]].aspect, pts = closed ? [...path, path[0]] : path;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens.at(-1), sizeAt = d => size + ((to - size) * d) / total;
    const pitch = s => (across ? (width ?? s * aspect) : s) * gap;
    const spots = [];
    for (let d = closed ? 0 : pitch(size) / 2; d <= total - (closed ? 0.001 : pitch(to) / 2 - 0.5);) { spots.push(d); d += (pitch(sizeAt(d)) + pitch(sizeAt(Math.min(total, d + pitch(sizeAt(d)))))) / 2; }
    // Spread the leftover so the row ends neatly.
    const used = closed ? spots.length * pitch(size) : spots.length ? spots.at(-1) + pitch(to) / 2 : 0;
    const n = closed && used - total > pitch(size) / 2 ? spots.length - 1 : spots.length, stretch = closed ? total / (n * pitch(size)) : total / used;
    spots.slice(0, n).forEach(raw => {
      const d = raw * stretch;
      let i = 1;
      while (i < lens.length - 1 && lens[i] < d) i++;
      const f = (d - lens[i - 1]) / (lens[i] - lens[i - 1] || 1), [x1, y1] = pts[i - 1], [x2, y2] = pts[i], s = sizeAt(d);
      this.gem(name, x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, s * Math.min(1, across ? 1 : stretch), Math.atan2(y2 - y1, x2 - x1) + (across ? 0 : Math.PI / 2) + flip, width);
    });
    return this;
  }

  // Fills a shape with loose gems, largest first. name can be a list or a function of position.
  pack(name, shape, sizes, { turn, gap = 1.08, tries = 34 } = {}) {
    const world = shape.map(p => apply(this.m, p));
    const xs = shape.map(p => p[0]), ys = shape.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    for (const size of sizes) {
      const count = Math.ceil(((x1 - x0) * (y1 - y0)) / size ** 2) * tries;
      for (let i = 0; i < count; i++) {
        const x = x0 + this.random() * (x1 - x0), y = y0 + this.random() * (y1 - y0);
        if (!inside(shape, x, y)) continue;
        const pick = typeof name === 'function' ? name(x, y) : Array.isArray(name) ? name[Math.floor(this.random() * name.length)] : name;
        const a = typeof turn === 'function' ? turn(x, y) : turn ?? this.random() * TAU;
        // Test with a little breathing room, then shrink to the true size.
        if (this.gem(pick, x, y, size * gap, a, undefined, world)) { const p = this.pieces.at(-1); p.w /= gap; p.h /= gap; }
      }
    }
    return this;
  }
}
