import lotus from './pictures/moonlit-lotus.js';
import { stones } from './stones.js';
import { loadProgress, saveProgress } from './store.js';
import { drawGem, hexToRgb } from './gems.js';
import { Board } from './board.js';
import { tick } from './haptics.js';
import { setUpTilt } from './tilt.js';

const $ = id => document.getElementById(id);
const picture = { ...lotus, cells: lotus.draw(), palette: lotus.palette.map((hex, c) => ({ rgb: hexToRgb(hex), cut: lotus.cuts[c] })) };
const total = picture.cells.length;
$('title').textContent = picture.title;

function warn(text) {
  $('notice').textContent = text;
  $('notice').hidden = false;
}

// `order` lists cells in the order they were placed. It is the whole save, and feeds the replay later.
let saved;
try {
  saved = await loadProgress(picture.id);
} catch {
  warn('Progress can’t be saved in this browser. Private browsing may be on.');
}
const order = saved?.total === total ? [...saved.order] : [];
const filled = new Uint8Array(total);
for (const i of order) filled[i] = 1;

const left = picture.palette.map(() => 0);
picture.cells.forEach((c, i) => { if (!filled[i]) left[c]++; });

let saveTimer = null;
async function save() {
  clearTimeout(saveTimer);
  saveTimer = null;
  try {
    await saveProgress({ id: picture.id, total, order: Uint16Array.from(order), selected: board.selected, updated: Date.now() });
  } catch {
    warn('Your last few gems couldn’t be saved. Check the phone has free storage.');
  }
}
const saveSoon = () => { saveTimer ??= setTimeout(save, 400); };

const board = new Board({
  stage: $('stage'), base: $('base'), fx: $('fx'), picture, filled,
  onFill(i, colour) {
    tick();
    order.push(i);
    left[colour]--;
    updateChip(colour);
    updateProgress();
    saveSoon();
    if (order.length === total) finish();
    else if (!left[colour] && colour === board.selected) setTimeout(() => {
      if (board.selected === colour) selectNextUnfinished(colour);
    }, 350);
  },
  onStrokeEnd() { if (saveTimer) save(); },
});

const chips = picture.palette.map(({ rgb, cut }, c) => {
  const chip = document.createElement('button');
  chip.className = 'chip';
  chip.innerHTML = '<span class="gem"><canvas width="132" height="132"></canvas><b></b></span><small></small>';
  drawGem(chip.querySelector('canvas').getContext('2d'), 0, 0, 132, rgb, cut, 1);
  chip.querySelector('b').textContent = c + 1;
  chip.addEventListener('click', () => select(c));
  $('tray').append(chip);
  return chip;
});

function updateChip(c) {
  chips[c].querySelector('small').textContent = left[c] || 'Done';
  chips[c].classList.toggle('done', !left[c]);
  chips[c].setAttribute('aria-pressed', c === board.selected);
  chips[c].setAttribute('aria-label', `Colour ${c + 1}, ${picture.palette[c].cut} cut, ${left[c] ? `${left[c]} left` : 'done'}`);
}

function updateProgress() {
  const done = order.length === total;
  $('progress').textContent = done ? 'Finished' : `${Math.floor((order.length / total) * 100)}% · ${total - order.length} gems left`;
  $('find').disabled = done || !left[board.selected];
}

function select(c) {
  board.select(c);
  chips.forEach((_, k) => updateChip(k));
  updateProgress();
  const tray = $('tray'), chip = chips[c];
  tray.scrollTo({ left: chip.offsetLeft - (tray.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' });
  saveSoon();
}

function selectNextUnfinished(from) {
  for (let k = 1; k <= left.length; k++) {
    const c = (from + k) % left.length;
    if (left[c]) return select(c);
  }
}

async function finish() {
  save();
  await board.celebrate();
  const stone = stones[picture.stone];
  $('stone').style.background = stone.look;
  $('stone-name').textContent = stone.name;
  $('stone-lore').textContent = stone.lore;
  $('stone-fact').textContent = stone.fact;
  $('reward').showModal();
}

$('fit').addEventListener('click', () => board.showAll());
$('find').addEventListener('click', () => board.findNext());
$('admire').addEventListener('click', () => $('reward').close());
$('restart').addEventListener('click', async () => {
  if (!confirm('Take out all the gems and start this picture again?')) return;
  order.length = 0;
  await save();
  location.reload();
});
document.addEventListener('visibilitychange', () => { if (document.hidden && saveTimer) save(); });
navigator.storage?.persist?.();
setUpTilt({
  button: $('tilt'),
  onTilt: (x, y) => { board.tilt = { x, y }; },
  onBlocked() {
    warn('Tilt sparkle is off. To be asked again, close Safari fully and reopen the game.');
    setTimeout(() => { $('notice').hidden = true; }, 6000);
  },
});

select(saved?.selected ?? 0);
if (!left[board.selected] && order.length < total) selectNextUnfinished(board.selected);

globalThis.razzle = { board, picture, order }; // handy in the console and for tests
