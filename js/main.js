import { pictures as library } from './pictures.js';
import { paintings } from './paintings.js';
import { variants } from './variants.js';
import { paintingNotes, stories } from './stories.js';
import { stones, cutNotes } from './stones.js';
import { loadProgress, saveProgress, setting } from './store.js';
import { hexToRgb, look, setLook } from './gems.js';
import { paintGem, paintStone, paintThumb } from './art.js';
import { Board } from './board.js';
import { allPlaced, finished, tick, vibration } from './haptics.js';
import { deliver, makeBackup, mergeBackup } from './backup.js';
import { setUpTilt } from './tilt.js';

const $ = id => document.getElementById(id);
const GROUNDS = { light: '#ffffff', dark: '#08060a' };

// ---- appearance ----
function setDark(on) {
  setting.set('dark', on ? 'on' : 'off');
  showDark(on);
}
function showDark(on) {
  document.documentElement.classList.toggle('dark', on);
  setLook(on ? 'dark' : 'light');
  document.querySelector('meta[name=theme-color]').content = look.paper;
}
const showBar = () => $('play').classList.toggle('bar-below', setting.get('bar') === 'bottom');
showDark(setting.get('dark') === 'on');
showBar();

let noticeTimer;
function warn(text) {
  $('notice').textContent = text;
  $('notice').hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { $('notice').hidden = true; }, 7000);
}

// ---- pictures and progress ----
// Every picture comes in several versions: the original, then other colours of the same gems.
// Each version has its own progress. The original's key is the picture's id.
const TILE = 'princess';
const mosaics = paintings.map(({ id, title, stone, cols, rows, mark, colours, gems }) => {
  const u = 1000 / cols;
  return { id, title, theme: 'Paintings', stone, mark, size: [1000, rows * u], tile: true, types: colours.map(c => [c, TILE]),
    gems: gems.map(([k, x, y, n]) => [k, (x + n / 2) * u, (y + n / 2) * u, (n - 0.06) * u, (n - 0.06) * u, 0]) };
});
const pictures = [...library, ...mosaics].map(({ id, title, theme, stone, size, mark, types, gems, tile = false }) => {
  const picture = { id, title, theme, stone };
  const pieces = gems.map(([k, x, y, w, h, a]) => ({ k, x, y, w, h, a }));
  const colourways = [{ id: null, name: 'Original', colours: types.map(t => t[0]) }, ...(variants[id] ?? [])];
  picture.versions = colourways.map(({ id: way, name, colours }) => ({
    picture, title, name, size, mark, pieces, key: way ? `${id}~${way}` : id,
    types: types.map(([, cut], k) => ({ rgb: hexToRgb(colours[k]), cut, tile })),
    order: [], placed: new Uint8Array(pieces.length), selected: 0, finishedAt: null, updated: 0,
  }));
  return picture;
});
const versions = pictures.flatMap(p => p.versions);
const complete = v => v.order.length === v.pieces.length;
const found = p => !!p.versions[0].finishedAt; // the original gives the stone and unlocks the other colours

try {
  for (const saved of await loadProgress()) {
    const v = versions.find(q => q.key === saved.id);
    if (!v) continue;
    Object.assign(v, { finishedAt: saved.finishedAt ?? null, updated: saved.updated });
    if (saved.mark !== v.mark) continue; // the picture was redrawn since, so its gems no longer match
    v.order = [...saved.order];
    v.selected = saved.selected;
    for (const i of v.order) v.placed[i] = 1;
  }
} catch {
  warn('Progress can’t be saved in this browser. Private browsing may be on.');
}

let saveTimer = null;
async function save(p) {
  clearTimeout(saveTimer);
  saveTimer = null;
  p.updated = Date.now();
  await store(p);
}
async function store(p) {
  try {
    await saveProgress({ id: p.key, mark: p.mark, order: Uint16Array.from(p.order), selected: p.selected, finishedAt: p.finishedAt, updated: p.updated });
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
  const painted = `${p.key}/${p.order.length}/${look.paper}`;
  if (canvas.painted === painted) return;
  canvas.painted = painted;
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
    const tile = make('div', 'tile', '<div class="strip"></div><button><span class="dots" hidden></span><b></b><small></small></button>');
    const strip = tile.querySelector('.strip'), open = () => (found(p) && p.versions.length > 1 ? showVersions(p) : openPicture(p.versions[0]));
    tile.querySelector('b').textContent = p.title;
    strip.addEventListener('click', open);
    tile.querySelector('button').addEventListener('click', open);
    strip.addEventListener('scroll', () => markSlide(p, tile), { passive: true });
    tiles.set(p, tile);
    grid.append(tile);
  }
  $('gallery').append(Object.assign(make('h2'), { textContent: theme }), grid);
}

// Each picture on the menu can be swiped through its finished versions, plus any in progress.
function fillStrip(p, tile) {
  const strip = tile.querySelector('.strip'), latest = [...p.versions].sort((a, b) => b.updated - a.updated).find(v => v.order.length);
  let slides = p.versions.filter(complete);
  if (!latest) slides = [p.versions[0]];
  else slides = [latest, ...slides.filter(v => v !== latest)]; // the one touched last comes first
  const keys = slides.map(v => v.key).join();
  if (tile.keys !== keys) {
    tile.keys = keys;
    tile.slides = slides;
    strip.replaceChildren(...slides.map(() => make('canvas')));
    strip.scrollLeft = 0;
    const dots = tile.querySelector('.dots');
    dots.hidden = slides.length < 2;
    dots.replaceChildren(...slides.map(() => make('i')));
  }
  tile.slides.forEach((v, i) => thumb(strip.children[i], v));
  tile.at = null; // the counts may have changed, so label it afresh
  markSlide(p, tile);
}
function markSlide(p, tile) {
  const strip = tile.querySelector('.strip'), at = Math.min(tile.slides.length - 1, Math.round(strip.scrollLeft / (strip.clientWidth || 1))), v = tile.slides[at];
  if (tile.at === v && tile.note === status(v)) return;
  tile.at = v;
  tile.note = status(v);
  [...tile.querySelector('.dots').children].forEach((dot, i) => dot.classList.toggle('on', i === at));
  const done = p.versions.filter(q => q.finishedAt).length;
  tile.querySelector('small').textContent = !found(p) || p.versions.length === 1 ? status(v)
    : tile.slides.length > 1 ? `${v.name}${complete(v) ? '' : `, ${status(v)}`} · ${done} of ${p.versions.length}` : `${done} of ${p.versions.length} colours done`;
}

function goHome() {
  flush();
  board.unload();
  current = null;
  show('home');
  const latest = versions.filter(v => v.updated && !complete(v) && v.order.length).sort((a, b) => b.updated - a.updated)[0];
  const hero = latest ?? pictures.find(p => !found(p))?.versions[0] ?? versions.find(v => !v.finishedAt) ?? versions[0];
  $('hero').onclick = () => openPicture(hero);
  $('hero-title').textContent = hero.title;
  $('hero-status').textContent = hero === hero.picture.versions[0] ? status(hero) : `${hero.name}, ${status(hero)}`;
  $('hero-go').textContent = latest ? 'Continue' : complete(hero) ? 'Admire' : 'Start';
  thumb($('hero').querySelector('canvas'), hero);
  for (const [p, tile] of tiles) fillStrip(p, tile);
  $('to-stones').textContent = `See all ${pictures.length}`;
  $('shelf').replaceChildren(...pictures.map(p => stoneButton(p, false)));
  const last = Number(setting.get('backup'));
  $('last-backup').textContent = last ? `Last backup: ${new Date(last).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}` : '';
}

function showVersions(p) {
  $('versions-title').textContent = p.title;
  $('versions-grid').replaceChildren(...p.versions.map(v => {
    const tile = make('button', 'tile', '<canvas aria-hidden="true"></canvas><b></b><small></small>'), canvas = tile.querySelector('canvas');
    tile.querySelector('b').textContent = v.name;
    tile.querySelector('small').textContent = v.order.length ? status(v) : v.finishedAt ? 'Finished before' : 'Not started';
    // Untouched colours are shown finished but faint, as a taste of what they will look like.
    if (v.order.length) paintThumb(canvas, v, v.placed);
    else { paintThumb(canvas, v, v.placed.map(() => 1)); canvas.classList.add('faint'); }
    tile.addEventListener('click', () => { $('versions').close(); flush(); openPicture(v); });
    return tile;
  }));
  $('versions').showModal();
  $('versions').scrollTop = 0;
}

function stoneButton(p, labelled) {
  const button = make('button', 'gem', '<canvas aria-hidden="true"></canvas>'), stone = stones[p.stone];
  paintStone(button.querySelector('canvas'), p.stone, found(p), 160);
  if (labelled) {
    button.append(Object.assign(make('b'), { textContent: found(p) ? stone.name : 'Not found yet' }));
    if (!found(p)) button.append(Object.assign(make('small'), { textContent: `Finish ${p.title}` }));
  } else button.setAttribute('aria-label', found(p) ? stone.name : `Stone not found yet. Finish ${p.title}.`);
  button.addEventListener('click', () => (found(p) ? showStone(p) : openPicture(p.versions[0])));
  return button;
}

function goStones() {
  show('stones');
  $('stones').scrollTop = 0;
  $('stones-count').textContent = `${pictures.filter(found).length} of ${pictures.length} found. Each finished picture hides one.`;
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
    [s.lore, ...(paintingNotes[p.id] ? [['The painting', paintingNotes[p.id]]] : []), ['What it is', s.about], ['In history', s.history], [`The cut: ${cut.name.toLowerCase()}`, cut.note], ...storyParts(p)]);
}

// Stories come from finishing the other colours. They stay on the stone's card afterwards.
function storyParts(p) {
  const others = p.versions.slice(1), told = others.filter(v => v.finishedAt), left = others.length - told.length;
  return [...told.map(v => [stories[v.key].title, stories[v.key].text]),
    ...(left ? [[left === 1 ? '1 more story to find' : `${left} more stories to find`, 'Finish this picture in its other colours.']] : [])];
}
function showStory(v) {
  const { title, text, gem } = stories[v.key], stone = stones[v.picture.stone];
  showCard(c => (gem ? paintGem(c, hexToRgb(gem[0]), gem[1], 400) : paintStone(c, v.picture.stone, true, 400)), 'You found a story', title,
    [text, ['Where to find it again', `It’s now on your ${stone.name.toLowerCase()} card, in your stone collection.`]]);
}

// ---- playing ----
const board = new Board({
  stage: $('stage'), base: $('base'), fx: $('fx'), fly: $('fly'),
  source(colour) {
    const gem = chips[colour].querySelector('canvas').getBoundingClientRect(), stage = $('stage').getBoundingClientRect();
    const x = gem.left + gem.width / 2 - stage.left;
    return { x: Math.min(stage.width - 10, Math.max(10, x)), y: gem.top + gem.height / 2 - stage.top };
  },
  onLand(i) {
    const { w, h } = current.pieces[i];
    tick(Math.min(w, h));
  },
  onPlace(i, colour) {
    current.order.push(i);
    left[colour]--;
    updateChip(colour);
    updateProgress();
    saveSoon();
    if (complete(current)) finish(current);
    else if (!left[colour]) {
      const p = current;
      setTimeout(allPlaced, 480); // once the last one has landed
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
  board.load(p, p.placed, { ground: look.paper });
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

function openShowcase(v) {
  const p = v.picture;
  $('play').classList.add('showcase');
  $('progress').textContent = v === p.versions[0] ? 'Finished' : `${v.name}, finished`;
  $('see-stone').textContent = `See your ${stones[p.stone].name.toLowerCase()}`;
  $('recolour').hidden = p.versions.length === 1;
  show('play');
  board.load(v, v.placed, { showcase: true });
  setGround(setting.get('ground') === 'light' ? 'light' : 'dark');
}

function finish(p) {
  const firstTime = !p.finishedAt;
  p.finishedAt ??= Date.now();
  save(p);
  setTimeout(() => { // let the last gem land first
    if (current !== p) return;
    openShowcase(p);
    finished();
    board.celebrate();
    if (firstTime) setTimeout(() => { if (current === p && !document.querySelector('dialog[open]')) { if (p === p.picture.versions[0]) showStone(p.picture, true); else showStory(p); } }, 3400);
  }, 900);
}

for (const b of $('ground').children) b.addEventListener('click', () => setGround(b.dataset.ground));
for (const b of document.querySelectorAll('[data-home]')) b.addEventListener('click', goHome);
$('to-stones').addEventListener('click', goStones);
$('see-stone').addEventListener('click', () => showStone(current.picture));
$('recolour').addEventListener('click', () => showVersions(current.picture));
$('fit').addEventListener('click', () => board.showAll());
$('find').addEventListener('click', () => board.findNext());
$('card-close').addEventListener('click', () => $('card').close());
$('card').addEventListener('click', e => { if (e.target === $('card')) $('card').close(); });
$('versions-close').addEventListener('click', () => $('versions').close());
$('versions').addEventListener('click', e => { if (e.target === $('versions')) $('versions').close(); });

$('backup').addEventListener('click', async () => {
  if (!versions.some(v => v.order.length || v.finishedAt)) return warn('There’s nothing to back up yet. Place a few gems first.');
  if (!await deliver(makeBackup(versions))) return;
  setting.set('backup', Date.now());
  goHome();
});
$('restore').addEventListener('click', () => $('restore-file').click());
$('restore-file').addEventListener('change', async e => {
  const [file] = e.target.files;
  if (!file) return;
  try {
    const changed = mergeBackup(await file.text(), versions);
    for (const v of changed) { v.updated ||= Date.now(); await store(v); }
    goHome();
    warn(changed.length ? `Backup restored. ${changed.length} ${changed.length === 1 ? 'picture' : 'pictures'} updated.` : 'Everything in that backup was already here.');
  } catch {
    warn('That file isn’t a Razzle Dazzle backup, so nothing was changed.');
  }
  e.target.value = '';
});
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

// ---- installing ----
// Some browsers hand us a real install prompt. The rest only have a menu item, so say where it is.
let installPrompt = null;
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; showInstall(); });
addEventListener('appinstalled', () => { installPrompt = null; showInstall(); });
function showInstall() {
  $('install-row').hidden = installed();
  $('install').hidden = !installPrompt;
  $('install-note').textContent = installPrompt ? 'Adds an icon to your home screen and opens full screen.'
    : 'Open your browser’s menu or share button and choose “Add to Home screen” or “Install app”. If it isn’t there, try opening this page in your phone’s main browser, not inside another app or a private tab.';
}
$('install').addEventListener('click', async () => {
  const prompt = installPrompt;
  installPrompt = null; // a prompt only works once
  await prompt.prompt();
  await prompt.userChoice;
  showInstall();
});

// ---- options ----
const TILT_NOTE = 'Gems catch the light as you move your phone.';
const TILT_FAILED = 'No movement is reaching the game. Your browser may be blocking motion sensors: check its settings for this site, or close it fully and reopen the game, then try again. Dragging a finger over a finished picture works either way.';
const tilt = setUpTilt({ onTilt: (x, y) => { board.tilt = { x, y }; }, onChange: () => queueMicrotask(showTilt) });
function showTilt() {
  $('tilt').hidden = !tilt.offer;
  $('option-tilt').checked = tilt.on;
}
async function tryTilt() {
  const input = $('option-tilt');
  input.disabled = true;
  $('tilt-note').textContent = 'Checking…';
  const works = await tilt.turnOn();
  input.disabled = false;
  $('tilt-note').textContent = works ? TILT_NOTE : TILT_FAILED;
  return works;
}
$('tilt').addEventListener('click', async () => {
  $('tilt').disabled = true;
  if (!await tryTilt()) warn('Tilt isn’t available in this browser right now. You can try again from Options on the main menu.');
  $('tilt').disabled = false;
});
$('option-tilt').addEventListener('change', e => { if (e.target.checked) tryTilt(); else tilt.turnOff(); });
$('option-vibration').addEventListener('change', e => { vibration.on = e.target.checked; });
$('option-night').addEventListener('change', e => { setDark(e.target.checked); goHome(); });
$('option-bar').addEventListener('change', e => { setting.set('bar', e.target.checked ? 'top' : 'bottom'); showBar(); });
$('option-dark').addEventListener('change', e => setting.set('ground', e.target.checked ? 'dark' : 'light'));
$('to-options').addEventListener('click', () => {
  $('tilt-note').textContent = TILT_NOTE;
  $('option-tilt').checked = tilt.on;
  $('vibration-row').hidden = !vibration.available;
  $('option-vibration').checked = vibration.on;
  $('option-night').checked = setting.get('dark') === 'on';
  $('option-bar').checked = setting.get('bar') !== 'bottom';
  $('option-dark').checked = setting.get('ground') !== 'light';
  showInstall();
  $('options').showModal();
});
$('options-close').addEventListener('click', () => $('options').close());
$('options').addEventListener('click', e => { if (e.target === $('options')) $('options').close(); });
showTilt();

goHome();
if ('serviceWorker' in navigator && isSecureContext) {
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready)
    .then(reg => reg.active.postMessage('refresh')).catch(() => { /* the game still works online */ });
}
globalThis.razzle = { board, pictures, versions, openPicture }; // handy in the console and for tests
