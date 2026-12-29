// The end of the handshake. A web drops straight down from above the screen,
// sticks to the clip and yanks it up. Only then does a gloved hand reach down
// from the same place and wave bye.
//
// Both are pixel art on the same grid: every art pixel is `px` screen pixels
// wide. The hand is a sheet of drawn frames (public/hand/glove.png), the web is
// plotted here one square at a time, because canvas lines would be smoothed.
type Point = { x: number; y: number };
export type Pull = { stop: () => void };

const GLOVE = { src: "/hand/glove.png", w: 96, h: 84, across: 6, frames: 33, fps: 12 };
let sheet: HTMLImageElement | null = null;
export function loadGlove() {
  if (sheet) return sheet;
  sheet = new Image();
  sheet.onerror = () => (sheet = null); // try again on the next press
  sheet.src = GLOVE.src;
  return sheet;
}

// Seconds from the start.
const T = {
  hit: 0.13, // the web reaches the clip: a web shot is fast
  tight: 0.42, // the slack is gone
  yank: 0.62,
  wave: 1.28, // the hand comes down
  fade: 0.4, // how long the dark backdrop takes to clear at the end
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const rand = (i: number, seed: number) => {
  const n = Math.sin(i * seed) * 43758.5453;
  return n - Math.floor(n);
};

// ---------------------------------------------------------------- the whole sequence
export function startPull(o: {
  clip: HTMLElement; // moved with a transform
  backdrop: HTMLElement; // faded at the end
  web: HTMLCanvasElement; // full screen, 2D
  hand: HTMLCanvasElement;
  done: () => void;
}): Pull {
  const { clip, backdrop, web, hand } = o;
  const vw = window.innerWidth, vh = window.innerHeight;
  const px = vw < 600 ? 4 : vh > 1100 ? 6 : 5; // one art pixel
  const cols = Math.ceil(vw / px), rows = Math.ceil(vh / px);
  const box = clip.getBoundingClientRect(), w = box.width, h = box.height;
  const origin: Point = { x: box.left + w / 2, y: box.top }; // the clip turns around its top centre
  web.width = cols;
  web.height = rows;
  Object.assign(web.style, { width: `${cols * px}px`, height: `${rows * px}px` });
  const g = web.getContext("2d");

  // The web grabs the clip by the middle of its top edge (clip coordinates, from its top centre).
  // It sits in the middle of an art pixel, so the net comes out the same on both sides.
  const heart: Point = { x: (Math.floor(origin.x / px) + 0.5) * px - origin.x, y: 4 };
  const aim: Point = { x: origin.x + heart.x, y: origin.y + heart.y };
  // The shot comes from straight above it, out of sight. The hand comes from there too.
  const from: Point = { x: aim.x, y: -90 };
  const dir = Math.atan2(from.y - aim.y, from.x - aim.x);

  // Threads of the net: a fan that hangs from the top edge, widest along it.
  // Few and wide: at this pixel size a finer net turns into a white blob.
  const N = 7;
  const spokes = Array.from({ length: N }, (_, i) => {
    const a = (i / (N - 1)) * Math.PI;
    const long = Math.min(h * 0.62, Math.max(h * 0.44, 21 * px)) * (0.84 + 0.2 * Math.abs(Math.cos(a)) + rand(i + 1, 78.233) * 0.14);
    return { x: Math.cos(a) * long, y: Math.sin(a) * long };
  });
  const rings = h > 44 * px ? [0.36, 0.66, 0.96] : [0.48, 0.96];
  // The strand opens into these threads just above the clip and holds the edge at several points.
  const bridle = [-0.8, 0, 0.8].map((k) => ({ x: k * h * 0.33, y: 0 }));

  // The clip: a weight on the end of the web.
  const s = { x: 0, y: 0, vx: 0, vy: 0, a: 0, w: 0, t: T.hit, struck: false };
  const ux = Math.cos(dir), uy = Math.sin(dir); // toward the shooter
  const simulate = (to: number) => {
    const dt = 1 / 240;
    while (s.t < to) {
      if (!s.struck) {
        s.struck = true; // the hit pushes it back and turns it a little
        s.vx = -ux * 150;
        s.vy = -uy * 150;
        s.w = 0.16;
      }
      if (s.t < T.yank) {
        // a short dip away from the shooter just before the pull
        const dip = 16 * smooth(clamp((s.t - (T.yank - 0.16)) / 0.16, 0, 1));
        s.vx += (-420 * (s.x + ux * dip) - 24 * s.vx) * dt;
        s.vy += (-420 * (s.y + uy * dip) - 24 * s.vy) * dt;
        s.w += (-120 * s.a - 10 * s.w) * dt;
      } else {
        // pulled along the line, harder and harder; with a slight sway
        const p = 2600 + 26000 * (s.t - T.yank);
        s.vx += ux * p * dt;
        s.vy += uy * p * dt;
        s.w += (30 * (0.05 - s.a) - 4 * s.w) * dt;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.a += s.w * dt;
      s.t += dt;
    }
  };
  // clip coordinates to screen
  const at = (p: Point): Point => {
    const c = Math.cos(s.a), n = Math.sin(s.a);
    return { x: origin.x + s.x + p.x * c - p.y * n, y: origin.y + s.y + p.x * n + p.y * c };
  };

  // Squares of thread, collected first and painted together: a dark edge below, white on top.
  const thread = new Set<number>();
  const dot = (x: number, y: number) => {
    const c = Math.floor(x / px), r = Math.floor(y / px);
    if (c >= 0 && c < cols && r >= 0 && r < rows) thread.add(r * cols + c);
  };
  const line = (a: Point, b: Point) => {
    // one square per step along the longer side, so a line never gets thick at its corners
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) / px));
    for (let i = 0; i <= n; i++) dot(mix(a.x, b.x, i / n), mix(a.y, b.y, i / n));
  };
  const curve = (a: Point, m: Point, b: Point) => {
    let p = a;
    for (let i = 1; i <= 6; i++) {
      const u = i / 6, q = { x: mix(mix(a.x, m.x, u), mix(m.x, b.x, u), u), y: mix(mix(a.y, m.y, u), mix(m.y, b.y, u), u) };
      line(p, q);
      p = q;
    }
  };
  const paint = () => {
    if (!g) return;
    g.fillStyle = "#1b1320";
    for (const k of thread) {
      g.fillRect((k % cols) - 1, Math.floor(k / cols), 3, 1);
      g.fillRect(k % cols, Math.floor(k / cols) - 1, 1, 3);
    }
    g.fillStyle = "#eef2f5";
    for (const k of thread) g.fillRect(k % cols, Math.floor(k / cols), 1, 1);
    thread.clear();
  };

  // The main strand: two threads twisted around each other, loose in flight, tight after the hit.
  const strand = (p: Point, q: Point, t: number, reach: number) => {
    const L = Math.hypot(q.x - p.x, q.y - p.y) || 1, nx = -(q.y - p.y) / L, ny = (q.x - p.x) / L;
    const slack = t < T.hit ? 1 : t < T.yank ? Math.exp(-(t - T.hit) * 8) * Math.cos((t - T.hit) * 30) : 0;
    const sag = L * 0.055 * slack, hum = t > T.hit ? Math.exp(-(t - T.hit) * 7) * 5 : 0;
    const n = Math.max(16, Math.round(L / px));
    for (const side of [1, -1]) {
      let last: Point | null = null;
      for (let i = 0; i <= n; i++) {
        const u = (i / n) * reach;
        const off = Math.sin(u * Math.PI) * (sag * Math.sin(u * 5.2 + 0.6) + hum * Math.sin(u * 26 - t * 90)) + side * Math.sin((u * L) / (px * 2.2)) * px * 1.35;
        const e = { x: p.x + (q.x - p.x) * u + nx * off, y: p.y + (q.y - p.y) * u + ny * off };
        if (last) line(last, e);
        last = e;
      }
    }
  };

  const net = (open: number, pull: number) => {
    if (open <= 0) return;
    const tips = spokes.map((p, i) => {
      const k = clamp(open * 1.25 - rand(i + 1, 5.1) * 0.25, 0, 1);
      return { x: heart.x + p.x * k, y: heart.y + p.y * k };
    });
    // threads lean toward the shooter while they carry the weight
    const lean = (p: Point, f: number): Point => ({ x: p.x + ux * pull * 7 * (1 - f), y: p.y + uy * pull * 7 * (1 - f) });
    const c = lean(heart, 0);
    const on = (i: number, f: number) => at(lean({ x: heart.x + (tips[i].x - heart.x) * f, y: heart.y + (tips[i].y - heart.y) * f }, f));
    const mid = at(c);
    spokes.forEach((_, i) => line(mid, on(i, 1)));
    rings.forEach((f) => {
      for (let i = 0; i < N - 1; i++) {
        const a = on(i, f), b = on(i + 1, f);
        const m = { x: mix((a.x + b.x) / 2, mid.x, 0.16), y: mix((a.y + b.y) / 2, mid.y, 0.16) };
        curve(a, m, b);
      }
    });
    // a small blob where each thread landed
    if (open > 0.6)
      spokes.forEach((_, i) => {
        const e = on(i, 1);
        dot(e.x + px, e.y);
        dot(e.x, e.y + px);
        dot(e.x + px, e.y + px);
      });
  };

  const bits = Array.from({ length: 7 }, (_, i) => ({
    x: aim.x + (rand(i + 1, 91.7) - 0.5) * w * 0.5, y: aim.y + rand(i + 1, 17.3) * h * 0.25, len: 20 + rand(i + 1, 45.1) * 24,
    vx: ux * 120 + (rand(i + 1, 63.2) - 0.5) * 90, vy: uy * 170 - rand(i + 1, 28.4) * 90, a: rand(i + 1, 7.7) * 3, spin: (rand(i + 1, 51.9) - 0.5) * 4,
  }));

  const draw = (t: number) => {
    if (t >= T.hit) simulate(Math.min(t, 1.7));
    const pulling = t >= T.yank, speed = pulling ? clamp(Math.hypot(s.vx, s.vy) / 9000, 0, 0.1) : 0;
    clip.style.transform = `translate3d(${s.x.toFixed(2)}px,${s.y.toFixed(2)}px,0) rotate(${s.a.toFixed(4)}rad) scale(${(1 - speed * 0.5).toFixed(4)},${(1 + speed).toFixed(4)})`;
    const gone = origin.y + s.y + h * 1.35 < 0;
    clip.style.visibility = gone ? "hidden" : "visible";
    if (!g) return;
    g.clearRect(0, 0, cols, rows);
    if (!gone) {
      const start = pulling ? { x: from.x + ux * 700, y: from.y + uy * 700 } : from;
      if (t < T.hit) strand(start, aim, t, (t / T.hit) ** 0.8);
      else {
        const load = clamp((t - T.hit) / (T.tight - T.hit), 0, 1);
        net(1 - (1 - clamp((t - T.hit) / 0.12, 0, 1)) ** 3, load);
        const c = at(heart), knot = { x: c.x + ux * h * 0.2 * load, y: c.y + uy * h * 0.2 * load };
        if (load > 0.35) for (const b of bridle) line(knot, at({ x: heart.x + b.x, y: heart.y + b.y }));
        strand(start, knot, t, 1);
      }
    }
    const b = t - (T.yank + 0.12); // threads that tore off and drift down
    if (b > 0 && b < 1.1)
      for (const q of bits) {
        const drag = (1 - Math.exp(-b * 3)) / 3, x = q.x + q.vx * drag, y = q.y + q.vy * drag + 70 * b * b, a = q.a + q.spin * drag, long = q.len * (1 - b / 1.1), cx = Math.cos(a) * long, sy = Math.sin(a) * long;
        curve({ x: x - cx / 2, y: y - sy / 2 }, { x: x + sy * 0.3, y: y - cx * 0.3 }, { x: x + cx / 2, y: y + sy / 2 });
      }
    paint();
  };

  // ---------------------------------------------------------------- the hand
  // The cuff sits at the top edge of the screen: the arm stays out of sight.
  const glove = loadGlove(), pen = hand.getContext("2d");
  const wave = (k: number) => {
    if (!pen) return;
    pen.clearRect(0, 0, GLOVE.w, GLOVE.h);
    pen.drawImage(glove, (k % GLOVE.across) * GLOVE.w, Math.floor(k / GLOVE.across) * GLOVE.h, GLOVE.w, GLOVE.h, 0, 0, GLOVE.w, GLOVE.h);
  };

  // ---------------------------------------------------------------- the clock
  let raf = 0, over = false, shown = -1, ready: boolean | null = null;
  const t0 = performance.now();
  const stop = () => {
    if (over) return;
    over = true;
    cancelAnimationFrame(raf);
    hand.style.display = "none";
    clip.style.transform = clip.style.visibility = "";
    g?.clearRect(0, 0, cols, rows);
    o.done();
  };
  const tick = (now: number) => {
    if (over) return;
    raf = requestAnimationFrame(tick);
    const t = Math.max(0, now - t0) / 1000;
    if (t < 2.4) draw(t);
    if (t < T.wave) return;
    if (ready === null) {
      ready = glove.complete && glove.naturalWidth > 0 && !!pen; // no picture yet: close without the wave
      if (ready) {
        hand.width = GLOVE.w;
        hand.height = GLOVE.h;
        Object.assign(hand.style, { left: `${Math.round((vw - GLOVE.w * px) / 2 / px) * px}px`, top: "0px", width: `${GLOVE.w * px}px`, height: `${GLOVE.h * px}px`, display: "block" });
      }
    }
    const left = T.wave + (ready ? GLOVE.frames / GLOVE.fps : T.fade) - t;
    const k = Math.floor((t - T.wave) * GLOVE.fps);
    if (ready && k !== shown && k < GLOVE.frames) wave((shown = k));
    backdrop.style.opacity = String(smooth(clamp(left / T.fade, 0, 1)));
    if (left <= 0) stop();
  };
  raf = requestAnimationFrame(tick);
  return { stop };
}
