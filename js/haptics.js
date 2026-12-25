// Small taps you can feel. Android browsers have a real API for this. iPhones don't, but toggling
// a native switch from code ticks the haptic engine on iOS 17.4 to 26.4. Newer versions ignore it.
import { setting } from './store.js';

let label = null, last = -Infinity;

export const vibration = {
  // Computers have the function but nothing to shake, so look for a touch screen too.
  get available() { return !!navigator.vibrate && matchMedia('(pointer: coarse)').matches; },
  get on() { return setting.get('vibration') !== 'off'; },
  set on(yes) { setting.set('vibration', yes ? 'on' : 'off'); if (yes) buzz(20); },
};

function buzz(pattern) {
  if (!vibration.on) return;
  if (navigator.vibrate) { navigator.vibrate(pattern); return; }
  if (!label) {
    label = document.createElement('label');
    label.hidden = true;
    label.ariaHidden = 'true';
    label.innerHTML = '<input type="checkbox" switch tabindex="-1">';
    label.addEventListener('click', e => e.stopPropagation()); // not a real tap, so keep it private
    document.body.append(label);
  }
  label.click();
}

// One gem placed. Bigger gems land harder; size is the gem's shorter side in picture units.
export function tick(size) {
  const now = performance.now();
  if (now - last < 45) return; // fast strokes would blur into a buzz
  last = now;
  buzz(Math.round(Math.min(26, 10 + size / 8)));
}

export const allPlaced = () => buzz([18, 60, 28]);                    // the last gem of one kind
export const finished = () => buzz([20, 70, 20, 70, 30, 90, 60]);     // the whole picture
