// Phone tilt, as a running total in degrees. iOS only shares it over HTTPS, and only after a tap.
const KEY = 'tilt-sparkle';
const remembered = () => { try { return localStorage.getItem(KEY) === 'on'; } catch { return false; } };
const remember = () => { try { localStorage.setItem(KEY, 'on'); } catch { /* asks again next time */ } };

export function setUpTilt({ button, onTilt, onBlocked }) {
  const Orientation = globalThis.DeviceOrientationEvent;
  if (!Orientation || !isSecureContext) return;
  let last = null, listening = false;
  const total = { x: 0, y: 0 };
  const step = d => (Math.abs(d) > 30 ? 0 : d); // angles jump when the phone passes vertical

  const listen = () => {
    if (listening) return;
    listening = true;
    addEventListener('deviceorientation', e => {
      if (e.gamma == null || e.beta == null) return;
      if (last) {
        total.x += step(e.gamma - last.gamma);
        total.y += step(e.beta - last.beta);
        onTilt(total.x, total.y);
      }
      last = { gamma: e.gamma, beta: e.beta };
    });
  };

  if (typeof Orientation.requestPermission !== 'function') return listen();

  const ask = async () => {
    const answer = await Orientation.requestPermission();
    if (answer === 'granted') { remember(); listen(); button.hidden = true; }
    return answer;
  };
  button.addEventListener('click', async () => {
    const answer = await ask().catch(() => 'denied');
    if (answer !== 'granted') { button.hidden = true; onBlocked(); }
  });
  if (!remembered()) { button.hidden = false; return; }
  // Allowed before: Safari may still want a tap after a relaunch, so use the first one that comes.
  ask().catch(() => {
    const retry = () => ask().catch(() => { button.hidden = false; });
    addEventListener('click', retry, { once: true });
  });
}
