import {vessel} from './art.js';
import {VESSELS} from './art-frames.js';

export const POUR_MS = 650;
const clamp = value => Math.min(1, Math.max(0, value));
const smooth = value => value * value * (3 - 2 * value);
const mix = (a, b, t) => a + (b - a) * t;
const droplets = [[-1, .32], [.72, .61], [-.4, .76], [1, .23]];

export function pourLevel(from, to, elapsed) {
  return mix(from, to, smooth(clamp((elapsed - 145) / 320)));
}

export function pouringVessel(b, shape, x, bottom, level, size, elapsed) {
  if (elapsed < 0 || elapsed >= POUR_MS) {
    vessel(b, shape, x, bottom, level, size);
    return;
  }

  const {base, full} = VESSELS[shape];
  const {c} = b;
  const mouth = bottom - (base - 12) * size;
  const tilt = smooth(clamp(elapsed / 110)) * (1 - smooth(clamp((elapsed - 449) / 140)));
  const tipY = mouth - (39 - 7 * tilt) * size;
  const surface = bottom - Math.max(8, (base - full) * level) * size;
  const head = mix(tipY, surface, clamp((elapsed - 92) / 60));
  const tail = mix(tipY, surface, clamp((elapsed - 405) / 78));
  const streamWidth = (11 + Math.sin(elapsed / 27) * 1.3) * size;

  vessel(b, shape, x, bottom, level, size, () => {
    if (head - tail > 1) {
      b.sprite('juice-stream', x + 2 * size, (head + tail) / 2, streamWidth * 2.3, head - tail, true);
    }
    const splash = clamp((elapsed - 152) / 455);
    if (!splash || splash === 1) return;
    const fade = 1 - smooth(clamp((splash - .55) / .45));
    c.save();
    c.globalAlpha *= fade * .8;
    b.sprite('juice-surface', x, surface, (13 + 32 * splash) * size, 5 * size, true);
    droplets.forEach(([side, delay]) => {
      const flight = (splash - delay * .65) * 2.4;
      if (flight <= 0 || flight >= 1) return;
      const lift = Math.sin(flight * Math.PI) * (9 + delay * 13);
      b.sprite('juice-surface', x + side * (5 + flight * 17) * size, surface - lift * size,
        (4.5 - flight * 2) * size, (6 - flight * 3) * size, true);
    });
    c.restore();
  });

  c.save();
  c.globalAlpha *= Math.min(clamp(elapsed / 66), clamp((POUR_MS - elapsed) / 100));
  c.translate(x + 5 * size, tipY);
  c.rotate(.78 * tilt);
  b.sprite('scoop', -40 * size, 10 * size, 92 * size, 52 * size);
  c.restore();
}
