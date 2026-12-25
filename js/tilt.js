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

  // The raw angles leap about when a phone is held nearly upright, though it has hardly moved.
  // The direction of gravity they describe doesn't, so follow that.
  const RAD = Math.PI / 180;
  function gravity({ beta, gamma }) {
    const b = beta * RAD, g = gamma * RAD;
    return { x: Math.cos(b) * Math.sin(g), y: Math.sin(b), z: Math.cos(b) * Math.cos(g) };
  }
  function read(e) {
    if (e.gamma == null || e.beta == null) return;
    const now = gravity(e);
    if (last) {
      total.x += (now.x - last.x) / RAD;
      total.y += (now.y * last.z - now.z * last.y) / RAD;
      onTilt(total.x, total.y);
    }
    last = now;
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
