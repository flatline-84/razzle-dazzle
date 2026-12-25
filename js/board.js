// The picture canvas: drawing, touch handling, zoom, rotation and sparkle.
// In showcase mode it presents a finished picture, leaning in 3D with the phone or a finger.
import { look, Sprites, buildStar, drawPiece, drawTurning, marginOf, turnFor } from './gems.js';

const MAX_ZOOM = 3;       // CSS px per picture unit
const SLOP = 7;           // finger travel before a touch becomes a drag
const PAINT_DELAY = 90;   // ms to wait for a second finger before placing a gem
const TAP_REACH = 14;     // how far a tap may miss, in CSS px
const PAINT_REACH = 7;    // the same while dragging
const TWIST = 0.14;       // radians two fingers must turn before the picture does
const FLIGHT = 430;       // ms for a gem to fly from the tray to its place
const CHIP = 40;          // size of a gem in the tray, in CSS px
const SMOOTH = 0.2;       // seconds the light takes to follow the phone; higher is calmer
const EDGE = 70;          // how far the picture can be pulled past the edge
const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const wrap = v => v - Math.floor(v);
const between = a => Math.atan2(Math.sin(a), Math.cos(a)); // to the range -PI..PI

export class Board {
  // source(colour) says where that gem sits in the tray, in stage CSS px. `fly` is a canvas over the
  // whole screen, so gems can cross from one to the other.
  constructor({ stage, base, fx, fly, source, onPlace, onLand, onStrokeEnd }) {
    Object.assign(this, { stage, base, fx, fly, source, onPlace, onLand, onStrokeEnd });
    this.bctx = base.getContext('2d', { alpha: false });
    this.fctx = fx.getContext('2d');
    this.yctx = fly.getContext('2d');
    this.star = buildStar();
    this.calm = matchMedia('(prefers-reduced-motion: reduce)');
    this.pointers = new Map();
    this.tilt = { x: 0, y: 0 };  // degrees, fed in by tilt.js
    this.eased = [{ x: 0, y: 0 }, { x: 0, y: 0 }]; // the same, smoothed once and then again
    new ResizeObserver(() => this.resize()).observe(stage);
    this.listen();
    requestAnimationFrame(() => this.frame());
  }

  // picture.pieces are { k, x, y, w, h, a }; placed is a Uint8Array shared with the caller.
  load(picture, placed, { showcase = false, ground } = {}) {
    clearTimeout(this.gesture?.timer);
    Object.assign(this, {
      picture, placed, showcase, ground, W: picture.size[0], H: picture.size[1],
      pieces: picture.pieces, sprites: new Sprites(picture.types), selected: showcase ? -1 : 0,
      gesture: null, glide: null, velocity: null, beacon: null, sweep: null, view: null,
      drops: new Map(), twinkles: [], shimmer: 0, home: null, lean: { x: 0, y: 0 }, push: { x: 0, y: 0 }, dirty: true,
      mosaic: !!picture.types[0].tile, turns: new Int8Array(picture.pieces.length),
    });
    this.clearFlights();
    this.pointers.clear();
    // Each gem catches the light at its own angle.
    this.facing = this.pieces.map((_, i) => {
      const r = n => wrap(Math.sin((i + 1) * n) * 43758.5453), turn = r(12.9898) * TAU;
      return { phase: r(78.233), x: Math.cos(turn) / 26, y: Math.sin(turn) / 26 };
    });
    for (const c of [this.base, this.fx]) c.style.transform = '';
    this.resize();
  }

  unload() {
    clearTimeout(this.gesture?.timer);
    this.picture = this.gesture = null;
    this.clearFlights();
  }

  // ---- view: screen = turn(point) * s + (x, y), in CSS px ----
  resize() {
    const { clientWidth: vw, clientHeight: vh } = this.stage;
    if (!vw || !vh || !this.picture) return;
    const middle = this.view && this.toPicture(this.vw / 2, this.vh / 2);
    this.vw = vw;
    this.vh = vh;
    this.dpr = Math.min(3, devicePixelRatio || 1);
    for (const c of [this.base, this.fx]) {
      c.width = Math.round(vw * this.dpr);
      c.height = Math.round(vh * this.dpr);
    }
    this.above = this.stage.offsetTop; // `fly` covers the whole screen, so it starts this much higher
    this.fly.width = this.base.width;
    this.fly.height = Math.round(this.fly.clientHeight * this.dpr);
    const edge = this.showcase ? 56 : 24;
    this.fit = Math.min((vw - edge) / this.W, (vh - edge) / this.H);
    if (!middle || this.fitted) this.view = this.whole();
    else this.centreOn(middle.x, middle.y);
    this.constrain();
    this.warmUp = this.showcase ? this.sprites.prepare(this.pieces, this.view.s * this.dpr) : null;
    this.light = this.lightGoal(); // so opening or rotating doesn't set off a burst of glints
  }

  whole() { return { s: this.fit, r: 0, x: (this.vw - this.W * this.fit) / 2, y: (this.vh - this.H * this.fit) / 2 }; }

  toPicture(px, py, v = this.view) {
    const c = Math.cos(v.r) / v.s, s = Math.sin(v.r) / v.s, dx = px - v.x, dy = py - v.y;
    return { x: dx * c + dy * s, y: dy * c - dx * s };
  }

  toScreen(x, y, v = this.view) {
    const c = Math.cos(v.r) * v.s, s = Math.sin(v.r) * v.s;
    return { x: v.x + x * c - y * s, y: v.y + x * s + y * c };
  }

  centreOn(x, y, v = this.view) {
    const at = this.toScreen(x, y, { ...v, x: 0, y: 0 });
    v.x = this.vw / 2 - at.x;
    v.y = this.vh / 2 - at.y;
    return v;
  }

  constrain() {
    const v = this.view, c = Math.abs(Math.cos(v.r)), s = Math.abs(Math.sin(v.r));
    const at = this.toPicture(this.vw / 2, this.vh / 2);
    const room = (size, half) => Math.max(0, size / 2 - half / v.s + EDGE / v.s);
    const rx = room(this.W, (c * this.vw + s * this.vh) / 2), ry = room(this.H, (c * this.vh + s * this.vw) / 2);
    const x = clamp(at.x, this.W / 2 - rx, this.W / 2 + rx), y = clamp(at.y, this.H / 2 - ry, this.H / 2 + ry);
    // Two fingers may pull past the limits; settle() brings the picture back afterwards.
    if ((x !== at.x || y !== at.y) && this.gesture?.mode !== 'pinch') this.centreOn(x, y);
    this.fitted = v.s <= this.fit * 1.001 && Math.abs(v.r) < 0.001;
    this.dirty = true;
  }

  // Zooms and turns about a point on the screen.
  adjust(px, py, scale, turn) {
    const v = this.view, s = clamp(v.s * scale, this.fit, Math.max(this.fit, MAX_ZOOM)), k = s / v.s;
    const dx = (v.x - px) * k, dy = (v.y - py) * k, c = Math.cos(turn), n = Math.sin(turn);
    v.x = px + dx * c - dy * n;
    v.y = py + dx * n + dy * c;
    v.s = s;
    v.r = between(v.r + turn);
    this.constrain();
  }

  glideTo(to) {
    // Glide by what is in the middle of the screen, so turns and zooms stay steady.
    this.velocity = null;
    const v = this.view, a = this.toPicture(this.vw / 2, this.vh / 2), b = this.toPicture(this.vw / 2, this.vh / 2, to);
    this.glide = { from: { s: v.s, r: v.r, ...a }, to: { s: to.s, r: to.r, ...b }, t0: performance.now(), ms: this.calm.matches ? 1 : 380 };
  }

  // After a two-finger gesture: back within bounds, and upright if it is nearly so.
  settle() {
    const now = { ...this.view }, at = this.toPicture(this.vw / 2, this.vh / 2);
    if (Math.abs(now.r) < 0.12) this.view = this.centreOn(at.x, at.y, { s: now.s, r: 0, x: 0, y: 0 });
    this.constrain();
    const to = this.view;
    this.view = now;
    if (Math.hypot(to.x - now.x, to.y - now.y) > 0.5 || to.r !== now.r) this.glideTo(to);
  }

  showAll() { this.glideTo(this.whole()); }

  findNext() {
    const i = this.nearest(this.vw / 2, this.vh / 2, Infinity);
    if (i < 0) return;
    const p = this.pieces[i], v = this.view;
    const s = clamp(Math.max(v.s, 34 / Math.min(p.w, p.h)), this.fit, MAX_ZOOM);
    this.glideTo(this.centreOn(p.x, p.y, { s, r: v.r, x: 0, y: 0 }));
    this.beacon = { i, t0: performance.now() + 250 };
  }

  // ---- gems ----
  wanted(i, colour = this.selected) { return !this.placed[i] && this.pieces[i].k === colour; }

  // Closest empty place of the selected colour within `reach` CSS px of a point, or -1.
  nearest(px, py, reach) {
    const at = this.toPicture(px, py), { s } = this.view;
    let best = -1, bestGap = reach, bestMiddle = Infinity;
    for (let i = 0; i < this.pieces.length; i++) {
      if (!this.wanted(i)) continue;
      const p = this.pieces[i], dx = at.x - p.x, dy = at.y - p.y, middle = Math.hypot(dx, dy);
      const c = Math.cos(p.a), n = Math.sin(p.a);
      const gap = Math.hypot(Math.max(0, Math.abs(dx * c + dy * n) - p.w / 2), Math.max(0, Math.abs(dy * c - dx * n) - p.h / 2)) * s;
      if (gap < bestGap || (gap === bestGap && middle < bestMiddle)) { best = i; bestGap = gap; bestMiddle = middle; }
    }
    return best;
  }

  place(i, colour) {
    if (i < 0 || !this.wanted(i, colour)) return;
    this.placed[i] = 1;
    this.drops.set(i, { t0: performance.now(), from: this.source(colour), spin: Math.random() * 2 - 1, landed: false });
    if (this.beacon?.i === i) this.beacon = null;
    this.onPlace(i, colour);
  }

  select(colour) {
    this.selected = colour;
    this.beacon = null;
    this.dirty = true;
  }

  setGround(colour) {
    this.ground = colour;
    this.dirty = true;
  }

  // ---- touch ----
  listen() {
    const el = this.base;
    // The stage never moves, unlike the canvas, which leans in showcase mode.
    const at = e => { const r = this.stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    el.addEventListener('pointerdown', e => {
      if (e.button || !this.view) return;
      e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
      this.pointers.set(e.pointerId, at(e));
      this.down(e.pointerId);
    });
    el.addEventListener('pointermove', e => {
      if (!this.pointers.has(e.pointerId) || !this.picture) return;
      const events = e.getCoalescedEvents?.() ?? [];
      for (const ev of events.length ? events : [e]) this.move(e.pointerId, at(ev));
    });
    const end = cancelled => e => {
      if (this.pointers.has(e.pointerId)) this.up(e.pointerId, cancelled);
    };
    el.addEventListener('pointerup', end(false));
    el.addEventListener('pointercancel', end(true));
    el.addEventListener('wheel', e => {
      e.preventDefault();
      if (!this.picture || this.showcase) return;
      const p = at(e);
      this.glide = this.velocity = null;
      if (e.altKey) this.adjust(p.x, p.y, 1, e.deltaY * 0.003);
      else this.adjust(p.x, p.y, Math.exp(-e.deltaY * 0.002), 0);
    }, { passive: false });
    // Stop Safari zooming the page itself.
    for (const type of ['gesturestart', 'gesturechange']) document.addEventListener(type, e => e.preventDefault(), { passive: false });
  }

  down(id) {
    if (this.showcase) { this.gesture = { mode: 'lean', id, last: this.pointers.get(id) }; return; }
    this.glide = this.velocity = null;
    if (this.pointers.size === 2) {
      this.finishStroke();
      this.startPinch();
    } else if (this.pointers.size === 1) {
      const p = this.pointers.get(id);
      const g = this.gesture = { mode: 'touch', id, start: p, last: p, colour: this.selected };
      if (this.nearest(p.x, p.y, PAINT_REACH) >= 0) {
        g.canPaint = true;
        g.timer = setTimeout(() => this.startPaint(g), PAINT_DELAY);
      }
    }
  }

  startPaint(g) {
    if (this.gesture !== g || g.mode !== 'touch') return;
    clearTimeout(g.timer);
    g.mode = 'paint';
    this.place(this.nearest(g.start.x, g.start.y, PAINT_REACH), g.colour);
  }

  fingers() {
    const [a, b] = [...this.pointers.values()];
    return { dist: Math.hypot(a.x - b.x, a.y - b.y) || 1, turn: Math.atan2(b.y - a.y, b.x - a.x), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
  }

  startPinch() { this.gesture = { mode: 'pinch', twist: 0, turning: false, ...this.fingers() }; }

  move(id, p) {
    this.pointers.set(id, p);
    const g = this.gesture;
    if (!g) return;
    if (g.mode === 'pinch') {
      if (this.pointers.size !== 2) return;
      const now = this.fingers();
      let turn = between(now.turn - g.turn);
      g.twist += turn;
      if (!g.turning) {
        // A plain pinch always wobbles a little, so wait for a deliberate twist.
        g.turning = Math.abs(g.twist) > TWIST;
        turn = 0;
      }
      this.view.x += now.mx - g.mx;
      this.view.y += now.my - g.my;
      this.adjust(now.mx, now.my, now.dist / g.dist, turn);
      Object.assign(g, now);
      return;
    }
    if (id !== g.id) return;
    if (g.mode === 'lean') {
      this.push.x = clamp(this.push.x + (p.x - g.last.x) * 0.16, -26, 26);
      this.push.y = clamp(this.push.y + (p.y - g.last.y) * 0.16, -26, 26);
      g.last = p;
      return;
    }
    if (g.mode === 'touch' && Math.hypot(p.x - g.start.x, p.y - g.start.y) > SLOP) {
      if (g.canPaint) this.startPaint(g);
      else g.mode = 'pan';
    }
    if (g.mode === 'paint') {
      const dx = p.x - g.last.x, dy = p.y - g.last.y, steps = Math.ceil(Math.hypot(dx, dy) / 6) || 1;
      for (let k = 1; k <= steps; k++) {
        const x = g.last.x + (dx * k) / steps, y = g.last.y + (dy * k) / steps;
        this.place(this.nearest(x, y, PAINT_REACH), g.colour);
      }
    } else if (g.mode === 'pan') {
      const now = performance.now(), dx = p.x - g.last.x, dy = p.y - g.last.y;
      const dt = Math.max(1, now - (g.time ?? now - 16));
      g.vx = (g.vx ?? 0) * 0.6 + (dx / dt) * 0.4;
      g.vy = (g.vy ?? 0) * 0.6 + (dy / dt) * 0.4;
      g.time = now;
      this.view.x += dx;
      this.view.y += dy;
      this.constrain();
    } else return;
    g.last = p;
  }

  up(id, cancelled) {
    const p = this.pointers.get(id), g = this.gesture;
    this.pointers.delete(id);
    if (!g || !this.picture) return;
    if (g.mode === 'pinch') {
      // The finger left behind carries on panning, never painting.
      const [rest] = this.pointers;
      if (this.pointers.size === 2) this.startPinch();
      else {
        this.gesture = rest ? { mode: 'pan', id: rest[0], start: rest[1], last: rest[1] } : null;
        this.settle();
      }
      return;
    }
    if (id !== g.id) return;
    if (g.mode === 'lean') { this.gesture = null; return; }
    if (g.mode === 'touch' && !cancelled) this.place(this.nearest(p.x, p.y, TAP_REACH), g.colour);
    else if (g.mode === 'pan' && performance.now() - (g.time ?? 0) < 60 && Math.hypot(g.vx, g.vy) > 0.15) this.velocity = { x: g.vx, y: g.vy };
    this.finishStroke();
  }

  finishStroke() {
    clearTimeout(this.gesture?.timer);
    this.gesture = null;
    this.onStrokeEnd();
  }

  // ---- drawing, in device px ----
  deviceView() {
    const { s, r, x, y } = this.view, d = this.dpr;
    return { s: s * d, r, x: x * d, y: y * d };
  }

  // Where a gem is on screen, and how big. Null when it is out of sight.
  spot(i, view) {
    const p = this.pieces[i], at = this.toScreen(p.x, p.y, view), size = Math.max(p.w, p.h) * view.s, m = size * 0.7;
    if (at.x < -m || at.y < -m || at.x > this.base.width + m || at.y > this.base.height + m) return null;
    return { x: at.x, y: at.y, size, small: Math.min(p.w, p.h) * view.s };
  }

  drawBase() {
    const ctx = this.bctx, view = this.deviceView(), quick = this.gesture?.mode === 'pinch' || !!this.glide;
    this.settled = !quick;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = this.ground;
    ctx.fillRect(0, 0, this.base.width, this.base.height);
    const gems = [];
    this.pieces.forEach((p, i) => {
      if (!this.spot(i, view)) return;
      if (this.placed[i] && !(this.drops.has(i) && !this.drops.get(i).landed)) gems.push(i);
      else drawPiece(ctx, this.sprites, view, p, p.k === this.selected ? 'lit' : 'socket', quick);
    });
    for (const i of gems) drawPiece(ctx, this.sprites, view, this.pieces[i], 'gem', quick);
  }

  // The finished picture: big gems float higher than small ones, and each turns in the light.
  drawShowcase() {
    const ctx = this.bctx, view = this.deviceView(), { x: lx, y: ly } = this.lean;
    const lean = `perspective(900px) rotateY(${(lx * 1.1).toFixed(2)}deg) rotateX(${(-ly * 1.1).toFixed(2)}deg)`;
    this.base.style.transform = this.fx.style.transform = lean;
    if (this.mosaic) return this.drawMosaic(view, lx, ly);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = this.ground;
    ctx.fillRect(0, 0, this.base.width, this.base.height);
    this.pieces.forEach((p, i) => {
      const lift = Math.sqrt(p.w * p.h) * view.s * 0.011, f = this.facing[i];
      const light = (lx * f.x + ly * f.y) * 2.4 + (f.phase - 0.5) * 0.7;
      drawTurning(ctx, this.sprites, { ...view, x: view.x + lx * lift, y: view.y + ly * lift }, p, light);
    });
  }

  // Paintings have thousands of tiles, so only those whose light has changed are drawn again.
  drawMosaic(view, lx, ly) {
    const ctx = this.bctx, all = this.dirty;
    this.dirty = false;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (all) {
      ctx.fillStyle = this.ground;
      ctx.fillRect(0, 0, this.base.width, this.base.height);
    }
    this.pieces.forEach((p, i) => {
      const f = this.facing[i], turn = turnFor((lx * f.x + ly * f.y) * 2.4 + (f.phase - 0.5) * 0.7);
      if (!all && turn === this.turns[i]) return;
      this.turns[i] = turn;
      // Whole pixels, so drawing a tile again covers the old one exactly.
      const x0 = Math.round(view.x + (p.x - p.w / 2) * view.s), x1 = Math.round(view.x + (p.x + p.w / 2) * view.s);
      const y0 = Math.round(view.y + (p.y - p.h / 2) * view.s), y1 = Math.round(view.y + (p.y + p.h / 2) * view.s);
      ctx.drawImage(this.sprites.get('gem', p.k, turn, p.w * view.s), x0, y0, x1 - x0, y1 - y0);
    });
  }

  sparkle(spot, size, alpha, spin = 0) {
    const ctx = this.fctx, c = Math.cos(spin), s = Math.sin(spin);
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.setTransform(c, s, -s, c, spot.x - spot.small * 0.2, spot.y - spot.small * 0.2);
    ctx.drawImage(this.star, -size / 2, -size / 2, size, size);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  lightGoal() {
    const [, tilt] = this.eased, t = performance.now() / 1000, sway = this.showcase ? 2 : 1; // a slow drift, like candlelight
    return {
      x: tilt.x + this.view.x * 0.07 + this.push.x * 1.6 + Math.sin(t / 3.1) * 9 * sway,
      y: tilt.y + this.view.y * 0.07 + this.push.y * 1.6 + this.view.r * 40 + Math.cos(t / 4.3) * 9 * sway,
    };
  }

  // Gems flash as the light moves, with a soft bright band passing over them.
  drawGlints(view) {
    const goal = this.lightGoal(), k = this.ease(0.06), dx = (goal.x - this.light.x) * k, dy = (goal.y - this.light.y) * k;
    this.light.x += dx;
    this.light.y += dy;
    const rest = this.showcase ? 0.85 : 0.5;
    this.shimmer = Math.max(rest, this.shimmer * 0.95, Math.min(1, (Math.hypot(dx, dy) * 0.027) / this.dt));
    const span = this.base.width + this.base.height, band = wrap(0.5 + (this.light.x + this.light.y) / 45), more = (this.showcase ? 1.7 : 1) * (this.mosaic ? 0.4 : 1), least = (this.mosaic ? 9 : 13) * this.dpr;
    this.pieces.forEach((_, i) => {
      if (!this.placed[i] || this.drops.has(i)) return;
      const spot = this.spot(i, view);
      if (!spot) return;
      const f = this.facing[i], off = Math.abs(wrap(f.phase + f.x * this.light.x + f.y * this.light.y) - 0.5);
      const away = Math.abs((spot.x + spot.y) / span - band);
      const reach = (0.018 + 0.07 * Math.max(0, 1 - Math.min(away, 1 - away) / 0.13)) * more;
      if (off < reach) this.sparkle(spot, clamp(spot.small * 1.5, least, 54 * this.dpr), (1 - off / reach) * this.shimmer);
    });
  }

  celebrate() {
    if (!this.calm.matches) this.sweep = { t0: performance.now() + 350, ms: 1900 };
  }

  // How far to move towards a goal this frame, to get most of the way there in `seconds`.
  ease(seconds) { return 1 - Math.exp(-this.dt / seconds); }

  frame() {
    requestAnimationFrame(() => this.frame());
    const now = performance.now();
    this.dt = clamp((now - (this.last ?? now)) / 1000, 0.001, 0.06);
    this.last = now;
    // Smoothing twice makes the light start and stop gently, and hides the sensor's jitter.
    const follow = this.ease(SMOOTH), [once, twice] = this.eased;
    for (const [from, to] of [[this.tilt, once], [once, twice]]) {
      to.x += (from.x - to.x) * follow;
      to.y += (from.y - to.y) * follow;
    }
    if (!this.picture || !this.view) return;
    if (this.glide) {
      const { from, to, t0, ms } = this.glide, k = clamp((now - t0) / ms, 0, 1), e = 1 - (1 - k) ** 3;
      const mid = (a, b) => a + (b - a) * e;
      this.view = this.centreOn(mid(from.x, to.x), mid(from.y, to.y), { s: mid(from.s, to.s), r: from.r + between(to.r - from.r) * e, x: 0, y: 0 });
      if (k === 1) this.glide = null;
      this.constrain();
    } else if (this.velocity) {
      const v = this.velocity, dt = Math.min(40, now - (v.time ?? now - 16)), drag = Math.exp(-dt / 220);
      v.time = now;
      this.view.x += v.x * dt;
      this.view.y += v.y * dt;
      v.x *= drag;
      v.y *= drag;
      if (Math.hypot(v.x, v.y) < 0.02) this.velocity = null;
      this.constrain();
    }
    if (this.showcase) {
      const t = now / 1000, still = this.calm.matches, [, tilt] = this.eased;
      if (this.gesture?.mode !== 'lean') { const fade = 1 - this.ease(0.32); this.push.x *= fade; this.push.y *= fade; }
      // Phone tilt counts from wherever the phone is usually held, and slowly settles there.
      this.home ??= { ...tilt };
      const settle = this.ease(4), bend = v => 24 * Math.tanh(v / 24); // eases off towards the limit
      this.home.x += (tilt.x - this.home.x) * settle;
      this.home.y += (tilt.y - this.home.y) * settle;
      const goal = {
        x: clamp(bend(tilt.x - this.home.x) + this.push.x, -26, 26) + (still ? 0 : Math.sin(t / 1.7) * 3.5),
        y: clamp(bend(tilt.y - this.home.y) + this.push.y, -26, 26) + (still ? 0 : Math.cos(t / 2.3) * 3),
      };
      const k = this.ease(0.12);
      this.lean.x += (goal.x - this.lean.x) * k;
      this.lean.y += (goal.y - this.lean.y) * k;
      for (const t0 = performance.now(); this.warmUp && performance.now() - t0 < 4;) if (this.warmUp.next().done) this.warmUp = null;
      this.drawShowcase();
    } else if (this.dirty || (!this.settled && !this.glide && this.gesture?.mode !== 'pinch')) {
      this.dirty = false;
      this.drawBase();
    }
    this.drawEffects(now);
  }

  clearFlights() {
    this.yctx.setTransform(1, 0, 0, 1, 0, 0);
    this.yctx.clearRect(0, 0, this.fly.width, this.fly.height);
    this.flying = false;
  }

  drawDrops(now, view) {
    if (this.flying) this.clearFlights();
    const ctx = this.yctx, d = this.dpr;
    for (const [i, drop] of this.drops) {
      const piece = this.pieces[i], calm = this.calm.matches, k = calm ? 1 : (now - drop.t0) / FLIGHT;
      if (k >= 1 && !drop.landed) {
        drop.landed = true;
        drawPiece(this.bctx, this.sprites, view, piece, 'gem', !this.settled);
        this.onLand(i);
      }
      const after = (now - drop.t0 - FLIGHT) / 240, spot = this.spot(i, view);
      if (after >= 1 || calm) { this.drops.delete(i); continue; }
      if (!spot) continue;
      if (drop.landed) { this.sparkle(spot, Math.max(spot.small * (1.5 + after), (this.mosaic ? 11 : 16) * d), 1 - after); continue; }

      // Out of the tray at its size there, up towards the eye, then down into place.
      const along = k * k * (3 - 2 * k), to = 1 - along, arc = Math.sin(Math.PI * k), angle = view.r + piece.a;
      const sx = drop.from.x * d, sy = drop.from.y * d, side = (spot.x - sx) * 0.12 + drop.spin * 14 * d;
      const x = spot.x + (sx - spot.x) * to + side * arc, y = spot.y + (sy - spot.y) * to + this.above * d;
      const size = (spot.size + (CHIP * d - spot.size) * to + 10 * d * arc) / spot.size, margin = marginOf(this.sprites.types[piece.k]);
      const w = piece.w * view.s * size * margin, h = piece.h * view.s * size * margin, a = angle + drop.spin * to;
      ctx.setTransform(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), x, y);
      ctx.drawImage(this.sprites.get('gem', piece.k, turnFor(a), spot.size * size, true), -w / 2, -h / 2, w, h);
      this.flying = true;
    }
  }

  drawEffects(now) {
    const ctx = this.fctx, view = this.deviceView(), d = this.dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, this.fx.width, this.fx.height);
    this.drawDrops(now, view);

    if (!this.calm.matches) {
      this.drawGlints(view);
      const most = this.showcase ? 46 : 26;
      for (let tries = this.showcase ? 3 : 1; tries--;) {
        const i = Math.floor(Math.random() * this.pieces.length);
        if (this.twinkles.length < most && Math.random() < 0.5 && this.placed[i] && !this.drops.has(i)) this.twinkles.push({ i, t0: now, ms: 600 + Math.random() * 600 });
      }
      this.twinkles = this.twinkles.filter(t => now - t.t0 < t.ms);
      for (const t of this.twinkles) {
        const k = (now - t.t0) / t.ms, a = Math.sin(Math.PI * k), spot = this.spot(t.i, view);
        if (spot) this.sparkle(spot, clamp(spot.small * 1.4, 15 * d, 64 * d) * (0.5 + 0.5 * a), a * 0.95, k * 0.5);
      }
    }

    if (this.sweep && now > this.sweep.t0) {
      const k = (now - this.sweep.t0) / this.sweep.ms;
      if (k >= 1) this.sweep = null;
      else this.pieces.forEach((_, i) => {
        const spot = this.spot(i, view);
        if (!spot) return;
        const near = 1 - Math.abs((spot.x + spot.y) / (this.base.width + this.base.height) - (k * 1.3 - 0.15)) / 0.09;
        if (near > 0) this.sparkle(spot, Math.max(spot.small * 1.6, 15 * d) * (0.6 + near), near);
      });
    }

    if (this.beacon) {
      const k = (now - this.beacon.t0) / 1600, spot = this.spot(this.beacon.i, view);
      if (k >= 1) this.beacon = null;
      else if (k > 0 && spot) {
        const beat = (k * 2) % 1;
        ctx.globalAlpha = beat;
        ctx.strokeStyle = look.accent;
        ctx.lineWidth = 3 * d;
        ctx.beginPath();
        ctx.arc(spot.x, spot.y, spot.size * 0.6 + 30 * d * (1 - beat) + 4 * d, 0, TAU);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }
}
