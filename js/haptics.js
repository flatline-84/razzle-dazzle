// A light tap you can feel. Android has a real API for it. iPhones don't, but toggling a native
// switch from code ticks the haptic engine on iOS 17.4 to 26.4. Newer versions ignore it silently.
let label = null, last = 0;

export function tick() {
  const now = performance.now();
  if (now - last < 45) return; // fast strokes would blur into a buzz
  last = now;
  if (navigator.vibrate) { navigator.vibrate(8); return; }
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
