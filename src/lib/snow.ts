import { reducedMotion } from '../config';

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  drift: number;
  phase: number;
  img?: HTMLImageElement;
  sprite?: HTMLCanvasElement;
  rot: number;
  vr: number;
}

const PX = 4; // one snow pixel = 4 screen pixels

const SRC = 128; // saved snowflakes are 128 x 128, centred

/** The alpha channel of a saved snowflake, as a SRC x SRC grid. */
function alphaOf(img: HTMLImageElement): Uint8ClampedArray {
  const c = document.createElement('canvas');
  c.width = SRC;
  c.height = SRC;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, SRC, SRC);
  const d = g.getImageData(0, 0, SRC, SRC).data;
  const a = new Uint8ClampedArray(SRC * SRC);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
  return a;
}

/** Alpha at a point measured from the centre (nearest pixel; clear outside). */
function at(a: Uint8ClampedArray, x: number, y: number): number {
  const i = Math.floor(x + SRC / 2);
  const j = Math.floor(y + SRC / 2);
  return i < 0 || j < 0 || i >= SRC || j >= SRC ? 0 : a[j * SRC + i];
}

/** How much of the drawing survives a transform of the plane (1 = all of it). */
function overlap(a: Uint8ClampedArray, move: (x: number, y: number) => [number, number]): number {
  let both = 0;
  let total = 0;
  for (let j = 0; j < SRC; j += 2)
    for (let i = 0; i < SRC; i += 2) {
      const v = a[j * SRC + i];
      if (!v) continue;
      const [x, y] = move(i + 0.5 - SRC / 2, j + 0.5 - SRC / 2);
      both += Math.min(v, at(a, x, y));
      total += v;
    }
  return total ? both / total : 1;
}

/**
 * Finds how the snowflake was drawn: how many slices (copies turned around the
 * centre) and whether each slice is mirrored across the up-down line, as Day 9
 * draws them. Strokes with different slice counts only share what they have in common.
 */
function symmetry(a: Uint8ClampedArray): { n: number; mirror: boolean } {
  const turn =
    (t: number) =>
    (x: number, y: number): [number, number] => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
  const n = [12, 8, 6, 4, 3, 2].find((k) => overlap(a, turn((Math.PI * 2) / k)) > 0.7) ?? 1;
  const mirror = overlap(a, (x, y) => [-x, y]) > 0.7;
  return { n, mirror };
}

/**
 * Turns a saved snowflake into a crisp pixel version `size` snow pixels wide,
 * in one flat white. Each pixel samples one slice of the drawing (folded by the
 * flake's own symmetry), so every slice comes out the same and the mirror is
 * exact. The cut-off is picked so the lines stay lines instead of a blob.
 */
function pixelate(img: HTMLImageElement, size: number): HTMLCanvasElement {
  const a = alphaOf(img);
  const { n, mirror } = symmetry(a);
  const wedge = (Math.PI * 2) / n;
  const scale = SRC / size;
  const SUB = 4;
  const value = new Float32Array(size * size);
  let inDisc = 0;
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      let sum = 0;
      for (let sj = 0; sj < SUB; sj++)
        for (let si = 0; si < SUB; si++) {
          const x = (i + (si + 0.5) / SUB - size / 2) * scale;
          const y = (j + (sj + 0.5) / SUB - size / 2) * scale;
          // Angle from straight up, folded into the first slice (and its mirrored half).
          const r = Math.hypot(x, y);
          let t = Math.atan2(x, -y);
          t = ((t % wedge) + wedge) % wedge;
          if (mirror && t > wedge / 2) t = wedge - t;
          sum += at(a, r * Math.sin(t), -r * Math.cos(t));
        }
      value[j * size + i] = sum / (SUB * SUB);
      if (Math.hypot(i + 0.5 - size / 2, j + 0.5 - size / 2) < size / 2) inDisc++;
    }
  // The lowest cut-off that keeps the flake airy: at most 40% of its disc filled.
  const cut = [20, 35, 50, 70, 95, 125, 160].find((t) => value.filter((v) => v > t).length <= inDisc * 0.4) ?? 160;

  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d')!;
  const data = g.createImageData(size, size);
  for (let k = 0; k < value.length; k++) {
    data.data.set([255, 255, 255, value[k] > cut ? 255 : 0], k * 4);
  }
  g.putImageData(data, 0, 0);
  return c;
}

/**
 * Gentle pixel snowfall. `special` images (Day 9's saved
 * snowflakes) drift down among the ordinary flakes, larger and slower.
 */
export function startSnow(canvas: HTMLCanvasElement, special: string[] = [], density = 1) {
  const g = canvas.getContext('2d')!;
  const still = reducedMotion();
  let w = 0;
  let hgt = 0;
  let raf = 0;
  let last = performance.now();
  const flakes: Flake[] = [];
  const images: HTMLImageElement[] = [];

  for (const src of special) {
    const img = new Image();
    img.src = src;
    images.push(img);
  }

  canvas.classList.add('pixel');
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    w = Math.max(1, Math.round(r.width / PX));
    hgt = Math.max(1, Math.round(r.height / PX));
    canvas.width = w;
    canvas.height = hgt;
    if (still) draw();
  };

  const make = (anywhere: boolean, img?: HTMLImageElement): Flake => {
    // Saved snowflakes are 32-40 snow pixels across, so their arms have room to show.
    const r = img ? 16 + Math.round(Math.random() * 4) : Math.random() < 0.75 ? 1 : 2;
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * hgt : -r - 2, // start just above the top, out of sight
      r,
      vy: (img ? 14 + Math.random() * 10 : 18 + Math.random() * 40) / PX,
      drift: (10 + Math.random() * 20) / PX,
      phase: Math.random() * Math.PI * 2,
      img,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
    };
  };

  resize();
  const count = Math.round(140 * density);
  for (let i = 0; i < count; i++) flakes.push(make(true));
  // Each saved snowflake appears twice so they show up often.
  images.forEach((img) => {
    flakes.push(make(true, img));
    flakes.push(make(true, img));
  });

  function draw() {
    g.clearRect(0, 0, w, hgt);
    for (const f of flakes) {
      const x = f.x + Math.sin(f.phase) * f.drift;
      if (f.img) {
        if (!f.img.complete || !f.img.naturalWidth) continue;
        f.sprite ??= pixelate(f.img, f.r * 2);
        g.drawImage(f.sprite, Math.round(x - f.r), Math.round(f.y - f.r));
      } else {
        g.fillStyle = f.r > 1 ? '#ffffff' : '#f6eedd';
        g.fillRect(Math.round(x), Math.round(f.y), f.r, f.r);
      }
    }
    g.globalAlpha = 1;
  }

  function tick(t: number) {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    for (const f of flakes) {
      f.y += f.vy * dt;
      f.phase += dt * 0.8;
      f.rot += f.vr * dt;
      if (f.y > hgt + f.r + 2) Object.assign(f, make(false, f.img), { sprite: undefined });
    }
    draw();
    raf = requestAnimationFrame(tick);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  if (still) draw();
  else raf = requestAnimationFrame(tick);
  // Redraw once saved images have loaded (matters for reduced motion).
  images.forEach((img) => img.addEventListener('load', () => still && draw()));

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
  };
}
