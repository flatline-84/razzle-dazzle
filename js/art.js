// Still images: picture thumbnails and the stones in the collection.
import { cuts } from './cuts.js';
import { look, Sprites, drawGem, drawPiece, drawSocket, hexToRgb, LIGHT } from './gems.js';
import { stones } from './stones.js';

function fresh(canvas, size) {
  canvas.width = canvas.height = size;
  return canvas.getContext('2d');
}
// Hearts are stored point up, like the other pointed cuts, but look right point down.
const upright = (ctx, cut, c, draw) => {
  const flip = cut === 'heart';
  ctx.save();
  if (flip) { ctx.translate(c * 2, c * 2); ctx.rotate(Math.PI); }
  draw(flip ? LIGHT - Math.PI : LIGHT);
  ctx.restore();
};
const fitted = (cut, size) => { const a = cuts[cut].aspect; return a < 1 ? [size * a, size] : [size, size / a]; };

export function paintGem(canvas, rgb, cut, size = 150) {
  const [w, h] = fitted(cut, size * 0.8);
  const ctx = fresh(canvas, size), c = size / 2;
  upright(ctx, cut, c, light => drawGem(ctx, c, c, w, h, rgb, cut, light));
}

// A found stone, or the empty place waiting for it.
export function paintStone(canvas, id, found, size = 200) {
  const { colour, cut, flash } = stones[id], ctx = fresh(canvas, size), [w, h] = fitted(cut, size * 0.78), c = size / 2;
  if (!found) return upright(ctx, cut, c, light => drawSocket(ctx, c, c, w, h, cut, light, null));
  upright(ctx, cut, c, light => drawGem(ctx, c, c, w, h, hexToRgb(colour), cut, light));
  if (!flash) return;
  ctx.beginPath();
  cuts[cut].outline.forEach(([x, y]) => ctx.lineTo(c + (x * w) / 2, c + (y * h) / 2));
  ctx.clip();
  const patches = flash.length > 1 ? 26 : 3;
  for (let i = 0; i < patches; i++) {
    const r = n => { const v = Math.sin((i + 1) * n) * 43758.5453; return v - Math.floor(v); };
    const x = c + (r(12.9) - 0.42) * w * 0.8, y = c + (r(78.2) - 0.42) * h * 0.85, reach = size * (patches > 3 ? 0.06 + r(37.7) * 0.11 : 0.3);
    const rgb = hexToRgb(flash[i % flash.length]).join(' '), g = ctx.createRadialGradient(x, y, 0, x, y, reach);
    g.addColorStop(0, `rgb(${rgb} / .62)`);
    g.addColorStop(1, `rgb(${rgb} / 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
}

export function paintThumb(canvas, picture, placed, size = 340) {
  const ctx = fresh(canvas, size), [W, H] = picture.size, s = (size * 0.92) / Math.max(W, H);
  const view = { s, r: 0, x: (size - W * s) / 2, y: (size - H * s) / 2 }, sprites = new Sprites(picture.types);
  ctx.fillStyle = look.paper;
  ctx.fillRect(0, 0, size, size);
  picture.pieces.forEach((p, i) => { if (!placed[i]) drawPiece(ctx, sprites, view, p, 'socket'); });
  picture.pieces.forEach((p, i) => { if (placed[i]) drawPiece(ctx, sprites, view, p, 'gem'); });
}
