import { pictures as library } from './pictures.js';
import { stones, cutNotes } from './stones.js';
import { loadProgress, saveProgress, setting } from './store.js';
import { hexToRgb, PAPER } from './gems.js';
import { paintGem, paintStone, paintThumb } from './art.js';
import { Board } from './board.js';
import { allPlaced, finished, tick } from './haptics.js';
import { setUpTilt } from './tilt.js';

const $ = id => document.getElementById(id);
const GROUNDS = { light: '#ffffff', dark: '#08060a' };

let noticeTimer;
function warn(text) {
  $('notice').textContent = text;
  $('notice').hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { $('notice').hidden = true; }, 7000);
}

// ---- pictures and progress ----
const pictures = library.map(p => ({
  ...p,
  types: p.types.map(([hex, cut]) => ({ rgb: hexToRgb(hex), cut })),
  pieces: p.gems.map(([k, x, y, w, h, a]) => ({ k, x, y, w, h, a })),
  order: [], placed: new Uint8Array(p.gems.length), selected: 0, finishedAt: null, updated: 0,
}));
const complete = p => p.order.length === p.pieces.length;

try {
  for (const saved of await loadProgress()) {
    const p = pictures.find(q => q.id === saved.id);
    if (!p) continue;
    Object.assign(p, { finishedAt: saved.finishedAt ?? null, updated: saved.updated });
    if (saved.mark !== p.mark) continue; // the picture was redrawn since, so its gems no longer match
    p.order = [...saved.order];
    p.selected = saved.selected;
    for (const i of p.order) p.placed[i] = 1;
  }
} catch {
  warn('Progress can’t be saved in this browser. Private browsing may be on.');
}

let saveTimer = null;
async function save(p) {
  clearTimeout(saveTimer);
  saveTimer = null;
  p.updated = Date.now();
  try {
    await saveProgress({ id: p.id, mark: p.mark, order: Uint16Array.from(p.order), selected: p.selected, finishedAt: p.finishedAt, updated: p.updated });
  } catch {
    warn('Your last few gems couldn’t be saved. Check the phone has free storage.');
  }
}
const saveSoon = () => { const p = current; saveTimer ??= setTimeout(() => save(p), 400); };
const flush = () => { if (saveTimer && current) save(current); };

// ---- moving between screens ----
let current = null, left = [], chips = [];

function show(name) {
  for (const id of ['home', 'stones', 'play']) $(id).hidden = id !== name;
}

const make = (tag, className, html = '') => Object.assign(document.createElement(tag), { className, innerHTML: html });
const status = p => (complete(p) ? 'Finished' : p.order.length ? `${Math.max(1, Math.floor((p.order.length / p.pieces.length) * 100))}% done` : `${p.pieces.length} gems`);

// Thumbnails are painted one per frame, so the menu appears at once.
const queue = [];
const thumb = (canvas, p) => {
  if (canvas.painted === `${p.id}${p.order.length}`) return;
  canvas.painted = `${p.id}${p.order.length}`;
  if (queue.push([canvas, p]) === 1) requestAnimationFrame(paintNext);
};
function paintNext() {
  paintThumb(queue[0][0], queue[0][1], queue[0][1].placed);
  queue.shift();
  if (queue.length) requestAnimationFrame(paintNext);
}

const tiles = new Map();
for (const theme of new Set(pictures.map(p => p.theme))) {
  const grid = make('div', 'grid');
  for (const p of pictures.filter(q => q.theme === theme)) {
    const tile = make('button', 'tile', '<canvas aria-hidden="true"></canvas><b></b><small></small>');
    tile.querySelector('b').textContent = p.title;
    tile.addEventListener('click', () => openPicture(p));
    tiles.set(p, tile);
    grid.append(tile);
  }
  $('gallery').append(Object.assign(make('h2'), { textContent: theme }), grid);
}

function goHome() {
  flush();
  board.unload();
  current = null;
  show('home');
  const latest = pictures.filter(p => p.updated && !complete(p)).sort((a, b) => b.updated - a.updated)[0];
  const hero = latest ?? pictures.find(p => !complete(p)) ?? pictures[0];
  $('hero').onclick = () => openPicture(hero);
  $('hero-title').textContent = hero.title;
  $('hero-status').textContent = status(hero);
  $('hero-go').textContent = latest ? 'Continue' : complete(hero) ? 'Admire' : 'Start';
  thumb($('hero').querySelector('canvas'), hero);
  for (const [p, tile] of tiles) {
    tile.querySelector('small').textContent = status(p);
    thumb(tile.querySelector('canvas'), p);
  }
  const found = pictures.filter(p => p.finishedAt);
  $('to-stones').textContent = `See all ${pictures.length}`;
  $('shelf').replaceChildren(...[...found, ...pictures.filter(p => !p.finishedAt)].map(p => stoneButton(p, false)));
}

function stoneButton(p, labelled) {
  const button = make('button', 'gem', '<canvas aria-hidden="true"></canvas>'), stone = stones[p.stone];
  paintStone(button.querySelector('canvas'), p.stone, p.finishedAt, 160);
  if (labelled) {
    button.append(Object.assign(make('b'), { textContent: p.finishedAt ? stone.name : 'Not found yet' }));
    if (!p.finishedAt) button.append(Object.assign(make('small'), { textContent: `Finish ${p.title}` }));
  } else button.setAttribute('aria-label', p.finishedAt ? stone.name : `Stone not found yet. Finish ${p.title}.`);
  button.addEventListener('click', () => (p.finishedAt ? showStone(p) : openPicture(p)));
  return button;
}

function goStones() {
  show('stones');
  $('stones').scrollTop = 0;
  $('stones-count').textContent = `${pictures.filter(p => p.finishedAt).length} of ${pictures.length} found. Each finished picture hides one.`;
  $('stone-grid').replaceChildren(...pictures.map(p => stoneButton(p, true)));
  if ($('cut-grid').childElementCount) return;
  const tones = ['#a3162f', '#2767d8', '#118a5b', '#8648c4', '#e8742a', '#2f9dc0', '#e2447f'];
  Object.entries(cutNotes).forEach(([cut, { name, note }], i) => {
    const rgb = hexToRgb(cut === 'pearl' ? '#efe3d8' : tones[i % tones.length]), button = make('button', 'gem', '<canvas aria-hidden="true"></canvas><b></b>');
    paintGem(button.querySelector('canvas'), rgb, cut, 160);
    button.querySelector('b').textContent = name;
    button.addEventListener('click', () => showCard(c => paintGem(c, rgb, cut, 400), 'Gem cut', name, [note]));
    $('cut-grid').append(button);
  });
}

// ---- information cards ----
// body is a list of paragraphs, or [heading, text] pairs.
function showCard(paint, eyebrow, title, body) {
  paint($('card').querySelector('canvas'));
  $('card-eyebrow').textContent = eyebrow;
  $('card-title').textContent = title;
  $('card-body').replaceChildren(...body.flatMap(part => (Array.isArray(part)
    ? [Object.assign(make('h3'), { textContent: part[0] }), Object.assign(make('p'), { textContent: part[1] })]
    : [Object.assign(make('p'), { textContent: part })])));
  $('card').showModal();
  $('card').scrollTop = 0;
}

function showStone(p, justFound = false) {
  const s = stones[p.stone], cut = cutNotes[s.cut];
  showCard(c => paintStone(c, p.stone, true, 400), justFound ? 'You found a stone' : `From ${p.title}`, s.name,
    [s.lore, ['What it is', s.about], ['In history', s.history], [`The cut: ${cut.name.toLowerCase()}`, cut.note]]);
}

// ---- playing ----
const board = new Board({
  stage: $('stage'), base: $('base'), fx: $('fx'),
  onPlace(i, colour) {
    const { w, h } = current.pieces[i];
    tick(Math.min(w, h));
    current.order.push(i);
    left[colour]--;
    updateChip(colour);
    updateProgress();
    saveSoon();
    if (complete(current)) finish(current);
    else if (!left[colour]) {
      allPlaced();
      const p = current;
      setTimeout(() => { if (current === p && p.selected === colour) selectNextUnfinished(colour); }, 350);
    }
  },
  onStrokeEnd: flush,
});

function openPicture(p) {
  current = p;
  $('title').textContent = p.title;
  if (complete(p)) return openShowcase(p);
  $('play').classList.remove('showcase');
  show('play');
  left = p.types.map(() => 0);
  p.pieces.forEach((g, i) => { if (!p.placed[i]) left[g.k]++; });
  chips = p.types.map(({ rgb, cut }, k) => {
    const chip = make('button', 'chip', `<canvas aria-hidden="true"></canvas><b>${k + 1}</b><small></small>`);
    paintGem(chip.querySelector('canvas'), rgb, cut, 156);
    chip.addEventListener('click', () => select(k));
    return chip;
  });
  $('tray').replaceChildren(...chips);
  $('tray').scrollLeft = 0;
  board.load(p, p.placed, { ground: PAPER });
  select(p.selected, false);
  if (!left[p.selected]) selectNextUnfinished(p.selected);
}

function updateChip(k) {
  const cut = cutNotes[current.types[k].cut].name.toLowerCase();
  chips[k].querySelector('small').textContent = left[k] ? `${left[k]} left` : 'Done';
  chips[k].classList.toggle('done', !left[k]);
  chips[k].setAttribute('aria-pressed', k === current.selected);
  chips[k].setAttribute('aria-label', `Gem ${k + 1}, ${cut}, ${left[k] ? `${left[k]} left` : 'done'}`);
}

function updateProgress() {
  const { order, pieces, selected } = current;
  $('progress').textContent = `${Math.floor((order.length / pieces.length) * 100)}% · ${pieces.length - order.length} left`;
  $('find').disabled = !left[selected];
}

function select(k, chosen = true) {
  current.selected = k;
  board.select(k);
  chips.forEach((_, i) => updateChip(i));
  updateProgress();
  const tray = $('tray'), chip = chips[k];
  tray.scrollTo({ left: chip.offsetLeft - (tray.clientWidth - chip.offsetWidth) / 2, behavior: chosen ? 'smooth' : 'auto' });
  if (chosen) saveSoon();
}

function selectNextUnfinished(from) {
  for (let i = 1; i <= left.length; i++) {
    const k = (from + i) % left.length;
    if (left[k]) return select(k);
  }
}

// ---- finished pictures ----
function setGround(name) {
  setting.set('ground', name);
  $('play').classList.toggle('dark', name === 'dark');
  $('play').style.setProperty('--ground', GROUNDS[name]);
  for (const b of $('ground').children) b.setAttribute('aria-pressed', b.dataset.ground === name);
  board.setGround(GROUNDS[name]);
}

function openShowcase(p) {
  $('play').classList.add('showcase');
  $('progress').textContent = 'Finished';
  $('see-stone').textContent = `See your ${stones[p.stone].name.toLowerCase()}`;
  show('play');
  board.load(p, p.placed, { showcase: true });
  setGround(setting.get('ground') === 'light' ? 'light' : 'dark');
}

function finish(p) {
  p.finishedAt ??= Date.now();
  save(p);
  setTimeout(() => { // let the last gem land first
    if (current !== p) return;
    openShowcase(p);
    finished();
    board.celebrate();
    setTimeout(() => { if (current === p && !$('card').open) showStone(p, true); }, 3400);
  }, 700);
}

for (const b of $('ground').children) b.addEventListener('click', () => setGround(b.dataset.ground));
for (const b of document.querySelectorAll('[data-home]')) b.addEventListener('click', goHome);
$('to-stones').addEventListener('click', goStones);
$('see-stone').addEventListener('click', () => showStone(current));
$('fit').addEventListener('click', () => board.showAll());
$('find').addEventListener('click', () => board.findNext());
$('card-close').addEventListener('click', () => $('card').close());
$('card').addEventListener('click', e => { if (e.target === $('card')) $('card').close(); });
$('restart').addEventListener('click', () => {
  if (!confirm('Take out all the gems and start this picture again? You keep the stone.')) return;
  const p = current;
  p.order = [];
  p.placed.fill(0);
  p.selected = 0;
  save(p);
  openPicture(p);
});
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
navigator.storage?.persist?.();
setUpTilt({
  button: $('tilt'),
  onTilt: (x, y) => { board.tilt = { x, y }; },
  onBlocked: () => warn('Tilt sparkle is off. To be asked again, close Safari fully and reopen the game.'),
});

goHome();
globalThis.razzle = { board, pictures, openPicture }; // handy in the console and for tests
