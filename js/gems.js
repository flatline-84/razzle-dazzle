// Draws gems and the embossed sockets they sit in, and caches them as sprites.
import { cuts } from './cuts.js';

export const hexToRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const WHITE = [255, 255, 255];
const css = (c, a = 1) => `rgb(${c.map(v => Math.round(v)).join(' ')} / ${a})`;
// Darkening leans warm, so yellows turn amber and not olive.
const shade = (rgb, k) => css(k >= 0 ? mix(rgb, WHITE, k) : rgb.map((v, i) => v * (1 + k * [0.72, 1, 0.92][i])));
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export const PAPER = '#f3eee9';
export const LIGHT = -2.25;    // the light comes from the upper left of the screen
export const TURNS = 8;        // sprites are drawn for this many light directions
export const MARGIN = 1.36;    // sprite size relative to the gem, leaving room for its shadow

const trace = (ctx, pts) => {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
};

// Draws a gem centred on (x, y). `light` is the direction of the light relative to the gem.
export function drawGem(ctx, x, y, w, h, rgb, cutName, light = LIGHT, shadow = true) {
  const cut = cuts[cutName], size = Math.min(w, h);
  const lx = Math.cos(light), ly = Math.sin(light);
  ctx.save();
  ctx.translate(x, y);
  if (shadow) {
    for (const [reach, alpha] of [[0.13, 0.13], [0.08, 0.16], [0.035, 0.24]]) {
      ctx.save();
      ctx.translate(-lx * size * reach, -ly * size * reach);
      ctx.scale((w / 2) * (1 + reach * 0.7), (h / 2) * (1 + reach * 0.7));
      trace(ctx, cut.outline);
      ctx.fillStyle = `rgb(62 36 52 / ${alpha})`;
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.scale(w / 2, h / 2);
  trace(ctx, cut.outline);
  ctx.fillStyle = shade(rgb, -0.25);
  ctx.fill();
  ctx.save();
  ctx.clip();

  const wash = (gx, gy, r, colour, alpha) => {
    const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
    g.addColorStop(0, css(colour, alpha));
    g.addColorStop(1, css(colour, 0));
    ctx.fillStyle = g;
    ctx.fillRect(-1.2, -1.2, 2.4, 2.4);
  };

  if (cut.smooth) {
    ctx.fillStyle = shade(rgb, -0.08);
    ctx.fillRect(-1, -1, 2, 2);
    wash(-lx * 0.75, -ly * 0.75, 1.2, rgb.map(v => v * 0.45), 0.75);
    wash(-lx * 0.55, -ly * 0.55, 0.6, mix(rgb, WHITE, 0.4), 0.55);
    wash(lx * 0.3, ly * 0.3, 0.95, mix(rgb, WHITE, 0.75), 0.75);
    wash(lx * 0.45, ly * 0.45, 0.32, WHITE, 1);
  } else {
    ctx.lineWidth = 0.02;
    const facet = (pts, k, alpha) => {
      trace(ctx, pts);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = shade(rgb, clamp(k, -0.72, 0.92));
      ctx.fill();
    };
    // Light bouncing around inside, then the polished faces on top.
    cut.under.forEach((pts, i) => {
      const cx = (pts[1][0] + pts[2][0]) / 2, cy = (pts[1][1] + pts[2][1]) / 2;
      const away = -(cx * lx + cy * ly);
      facet(pts, [0.5, -0.5, 0.12, -0.62, 0.3, -0.3, 0.62, -0.42][(i * 3) % 8] * 0.8 + away * 0.25, 1);
    });
    cut.facets.forEach(({ ring, pts }, n) => {
      const cx = pts.reduce((t, p) => t + p[0], 0) / pts.length, cy = pts.reduce((t, p) => t + p[1], 0) / pts.length;
      const d = Math.hypot(cx, cy) || 1, facing = ring ? (cx * lx + cy * ly) / d : 0.1;
      const glitter = [0.2, -0.18, 0.05, -0.26, 0.28, -0.06, 0.12][(n * 3) % 7];
      facet(pts, facing * 0.5 + glitter, ring ? 0.66 : 0.3);
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = shade(rgb, 0.75);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    wash(-lx * 0.55, -ly * 0.55, 0.6, mix(rgb, WHITE, 0.5), 0.6); // glow on the far side
    wash(lx * 0.45, ly * 0.45, 0.62, WHITE, 0.62);
    // A window reflected in the polish, turned to face the light.
    ctx.save();
    ctx.rotate(light);
    ctx.fillStyle = 'rgb(255 255 255 / .92)';
    trace(ctx, [[0.34, -0.3], [0.52, -0.2], [0.52, 0.12], [0.34, 0.2]]);
    ctx.fill();
    ctx.fillStyle = 'rgb(255 255 255 / .5)';
    trace(ctx, [[-0.6, -0.16], [-0.5, -0.2], [-0.5, 0.2], [-0.6, 0.16]]);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  trace(ctx, cut.outline);
  ctx.strokeStyle = shade(rgb, -0.45);
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 0.05;
  ctx.stroke();
  ctx.restore();
}

// An empty place pressed into the paper. `rgb` tints it when its colour is selected.
export function drawSocket(ctx, x, y, w, h, cutName, light, rgb) {
  const { outline } = cuts[cutName], lx = Math.cos(light), ly = Math.sin(light);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w / 2, h / 2);
  trace(ctx, outline);
  ctx.fillStyle = rgb ? css(mix(rgb, WHITE, 0.56)) : '#e9e2dc';
  ctx.fill();
  const g = ctx.createLinearGradient(lx, ly, -lx, -ly);
  g.addColorStop(0, 'rgb(84 60 72 / .55)');
  g.addColorStop(0.45, 'rgb(84 60 72 / .12)');
  g.addColorStop(0.6, 'rgb(255 255 255 / .3)');
  g.addColorStop(1, '#fff');
  ctx.strokeStyle = g;
  ctx.save();
  ctx.clip();
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 0.42;
  ctx.stroke();
  ctx.restore();
  ctx.lineWidth = 0.09;
  ctx.stroke();
  ctx.restore();
}

const surface = (w, h) => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w);
  canvas.height = Math.ceil(h);
  return canvas;
};

// Sprites for one picture's gem types, made on demand at a few fixed sizes.
export class Sprites {
  constructor(types) {
    this.types = types;
    this.cache = new Map();
  }

  // kind: 'gem', 'socket' or 'lit'. px is the gem's longest side on screen. With `quick`, a
  // sprite of the wrong size will do, which avoids stutter while zooming.
  get(kind, type, turn, px, quick = false) {
    const level = clamp(Math.ceil(Math.log2(px * 0.85)), 4, 9);
    const name = l => `${kind}|${kind === 'socket' ? this.types[type].cut : type}|${turn}|${l}`;
    const hit = this.cache.get(name(level));
    if (hit) return hit;
    if (quick) for (const l of [level + 1, level - 1, level + 2, level - 2, level - 3]) {
      const near = this.cache.get(name(l));
      if (near) return near;
    }
    const { rgb, cut } = this.types[type], { aspect } = cuts[cut], size = 2 ** level;
    const w = aspect < 1 ? size * aspect : size, h = aspect < 1 ? size : size / aspect;
    const canvas = surface(w * MARGIN, h * MARGIN), ctx = canvas.getContext('2d');
    const light = LIGHT - (turn / TURNS) * Math.PI * 2, x = canvas.width / 2, y = canvas.height / 2;
    if (kind === 'gem') drawGem(ctx, x, y, w, h, rgb, cut, light);
    else drawSocket(ctx, x, y, w, h, cut, light, kind === 'lit' ? rgb : null);
    this.cache.set(name(level), canvas);
    return canvas;
  }

  number(type, lit) {
    const name = `n|${type}|${lit}`;
    if (!this.cache.has(name)) {
      const canvas = surface(96, 64), ctx = canvas.getContext('2d');
      ctx.font = `${lit ? 700 : 500} 54px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = lit ? '#2d1723' : '#7b6a72';
      ctx.fillText(type + 1, 48, 35);
      this.cache.set(name, canvas);
    }
    return this.cache.get(name);
  }
}

export const turnFor = angle => ((Math.round((angle / (Math.PI * 2)) * TURNS) % TURNS) + TURNS) % TURNS;

// Draws one gem or socket under a view { s, r, x, y } in device pixels.
// `swing` moves the light around this one gem.
export function drawPiece(ctx, sprites, view, piece, kind, quick = false, swing = 0) {
  const cos = Math.cos(view.r) * view.s, sin = Math.sin(view.r) * view.s;
  const x = view.x + piece.x * cos - piece.y * sin, y = view.y + piece.x * sin + piece.y * cos;
  const angle = view.r + piece.a, w = piece.w * view.s, h = piece.h * view.s;
  const sprite = sprites.get(kind, piece.k, turnFor(angle + swing), Math.max(w, h), quick);
  ctx.setTransform(Math.cos(angle), Math.sin(angle), -Math.sin(angle), Math.cos(angle), x, y);
  ctx.drawImage(sprite, (-w * MARGIN) / 2, (-h * MARGIN) / 2, w * MARGIN, h * MARGIN);
  if (kind !== 'gem') {
    const size = Math.min(w, h) * 0.62;
    if (size > 13) {
      const t = Math.min(size, 60);
      ctx.setTransform(1, 0, 0, 1, x, y);
      ctx.drawImage(sprites.number(piece.k, kind === 'lit'), -t * 0.75, -t / 2, t * 1.5, t);
    }
  }
}

export function buildStar(px = 128) {
  const canvas = surface(px, px), ctx = canvas.getContext('2d');
  ctx.translate(px / 2, px / 2);
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, px * 0.26);
  glow.addColorStop(0, 'rgb(255 255 255 / .95)');
  glow.addColorStop(1, 'rgb(255 255 255 / 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-px / 2, -px / 2, px, px);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? px * 0.05 : px * 0.49, a = (i * Math.PI) / 4;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.fill();
  return canvas;
}
