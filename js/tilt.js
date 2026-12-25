// Phone tilt, as a running total in degrees.
// Browsers differ a lot here: some share motion freely, some need a tap and a prompt, some refuse,
// and some say yes and then send nothing. So the only proof that tilt works is a reading arriving.
import { setting } from './store.js';

const KEY = 'tilt-sparkle'; // 'on', 'off', or unset when never chosen
const WAIT = 1500;          // ms to wait for a first reading

export function setUpTilt({ onTilt, onChange }) {
  const Orientation = globalThis.DeviceOrientationEvent;
  const mustAsk = typeof Orientation?.requestPermission === 'function';
  const total = { x: 0, y: 0 };
  let last = null, listening = false, working = false, waiting = [];

  const step = d => (Math.abs(d) > 30 ? 0 : d); // angles jump when the phone passes vertical
  function read(e) {
    if (e.gamma == null || e.beta == null) return;
    if (last) {
      total.x += step(e.gamma - last.gamma);
      total.y += step(e.beta - last.beta);
      onTilt(total.x, total.y);
    }
    last = { gamma: e.gamma, beta: e.beta };
    if (!working) { working = true; onChange(); }
    waiting.splice(0).forEach(done => done(true));
  }
  function listen() {
    if (!listening) addEventListener('deviceorientation', read);
    listening = true;
  }
  function stop() {
    removeEventListener('deviceorientation', read);
    listening = working = false;
    last = null;
    onChange();
  }

  const tilt = {
    get on() { return working; },
    // Worth offering: the browser needs a tap first, and nobody has decided yet.
    get offer() { return mustAsk && isSecureContext && !working && !setting.get(KEY); },
    // Call from a tap. Resolves to whether tilt is really working.
    async turnOn() {
      // Ask where asking exists, then listen whatever the answer: the readings decide.
      if (mustAsk) await Orientation.requestPermission().catch(() => {});
      listen();
      const works = working || await new Promise(done => { waiting.push(done); setTimeout(() => done(false), WAIT); });
      setting.set(KEY, works ? 'on' : 'off');
      if (!works) stop();
      onChange();
      return works;
    },
    turnOff() { setting.set(KEY, 'off'); stop(); },
  };

  const choice = setting.get(KEY);
  if (Orientation && choice !== 'off') {
    if (!mustAsk) listen();
    else if (choice === 'on') {
      listen();
      // Allowed before, but some browsers want a tap after a relaunch, so use the first that comes.
      Orientation.requestPermission().catch(() => {
        addEventListener('click', () => { if (listening && !working) Orientation.requestPermission().catch(() => {}); }, { once: true });
      });
    }
  }
  return tilt;
}
