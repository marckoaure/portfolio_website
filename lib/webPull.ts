// The end of the handshake. A web shoots in from outside the screen, sticks to
// the clip and yanks it away. Only then does a gloved hand come up and wave.
//
// The hand is a Blender render played as a video (public/hand/wave.mp4: the
// colour on top, its matte below). The web is drawn here, on a 2D canvas.
type Point = { x: number; y: number };
export type Pull = { stop: () => void };

// Seconds from the start.
const T = {
  hit: 0.13, // the web reaches the clip: a web shot is fast
  tight: 0.42, // the slack is gone
  yank: 0.62,
  wave: 1.28, // the hand video starts
  fade: 0.4, // how long the dark backdrop takes to clear at the end
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const rand = (i: number, seed: number) => {
  const n = Math.sin(i * seed) * 43758.5453;
  return n - Math.floor(n);
};

// ---------------------------------------------------------------- hand video on a small WebGL canvas
function handPainter(canvas: HTMLCanvasElement, video: HTMLVideoElement) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, shader(gl.VERTEX_SHADER, "attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}"));
  gl.attachShader(
    program,
    shader(
      gl.FRAGMENT_SHADER,
      "precision mediump float;varying vec2 v;uniform sampler2D t;void main(){float y=clamp(v.y*.5,.0008,.4992);vec3 c=texture2D(t,vec2(v.x,y)).rgb;float a=clamp((texture2D(t,vec2(v.x,y+.5)).g-.03)/.94,0.,1.);gl_FragColor=vec4(min(c,vec3(a)),a);}"
    )
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  return () => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

// ---------------------------------------------------------------- the whole sequence
export function startPull(o: {
  clip: HTMLElement; // moved with a transform
  backdrop: HTMLElement; // faded at the end
  web: HTMLCanvasElement; // full screen, 2D
  hand: HTMLCanvasElement;
  handVideo: HTMLVideoElement;
  done: () => void;
}): Pull {
  const { clip, backdrop, web, hand, handVideo } = o;
  const vw = window.innerWidth, vh = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
  const box = clip.getBoundingClientRect(), w = box.width, h = box.height;
  const origin: Point = { x: box.left + w / 2, y: box.top }; // the clip turns around its top centre
  web.width = vw * dpr;
  web.height = vh * dpr;
  const g = web.getContext("2d");

  // Where the shot comes from: above the screen, off to the right.
  const from: Point = { x: Math.min(vw + 60, origin.x + Math.max(150, vw * 0.24)), y: -90 };
  // The net sticks to the face of the clip around this point (clip coordinates, from its top centre).
  const heart: Point = { x: w * 0.13, y: h * 0.27 };
  const aim: Point = { x: origin.x + heart.x, y: origin.y + heart.y };
  const dir = Math.atan2(from.y - aim.y, from.x - aim.x);

  // Threads of the net, all around the hit point, longer away from the shooter.
  const N = 17;
  const spokes = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2 + (rand(i + 1, 12.9898) - 0.5) * 0.24;
    const away = 0.72 + 0.28 * Math.cos(a - dir - Math.PI);
    let r = h * (0.33 + rand(i + 1, 78.233) * 0.2) * away;
    // stay on the clip: a web cannot stick to thin air
    const x = Math.cos(a), y = Math.sin(a), edge = 5;
    if (x > 0) r = Math.min(r, (w / 2 - edge - heart.x) / x);
    if (x < 0) r = Math.min(r, (-w / 2 + edge - heart.x) / x);
    if (y > 0) r = Math.min(r, (h - edge - heart.y) / y);
    if (y < 0) r = Math.min(r, (edge - heart.y) / y);
    return { x: x * r, y: y * r, w: 1.15 + rand(i + 1, 39.42) * 0.8 };
  });
  const rings = [0.2, 0.38, 0.57, 0.77, 0.94];
  // The strand opens into these threads just before the clip, so it holds it by several points.
  const bridle = [1, 4, 8, 12, 15].map((i) => ({ x: spokes[i].x * 0.6, y: spokes[i].y * 0.6 }));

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
        s.w = 0.5;
      }
      if (s.t < T.yank) {
        // a short dip away from the shooter just before the pull
        const dip = 16 * smooth(clamp((s.t - (T.yank - 0.16)) / 0.16, 0, 1));
        s.vx += (-420 * (s.x + ux * dip) - 24 * s.vx) * dt;
        s.vy += (-420 * (s.y + uy * dip) - 24 * s.vy) * dt;
        s.w += (-120 * s.a - 10 * s.w) * dt;
      } else {
        // pulled along the line, harder and harder; the top corner leads
        const p = 2600 + 26000 * (s.t - T.yank);
        s.vx += ux * p * dt;
        s.vy += uy * p * dt;
        s.w += (30 * (0.34 - s.a) - 4 * s.w) * dt;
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

  const stroke = (path: () => void, width: number, alpha: number) => {
    if (!g) return;
    // a thin dark edge keeps white thread readable on the bright parts of the clip
    for (const [extra, colour] of [[1.6, `rgba(10,14,20,${alpha * 0.28})`], [0, `rgba(240,245,250,${alpha})`]] as const) {
      g.beginPath();
      path();
      g.lineWidth = width + extra;
      g.strokeStyle = colour;
      g.stroke();
    }
  };

  // The main strand: two threads twisted around each other, loose in flight, straight when tight.
  const strand = (p: Point, q: Point, t: number, reach: number, thin: number) => {
    if (!g) return;
    const L = Math.hypot(q.x - p.x, q.y - p.y) || 1, nx = -(q.y - p.y) / L, ny = (q.x - p.x) / L;
    const slack = t < T.hit ? 1 : t < T.yank ? Math.exp(-(t - T.hit) * 8) * Math.cos((t - T.hit) * 30) : 0;
    const sag = L * 0.055 * slack, hum = t > T.hit ? Math.exp(-(t - T.hit) * 7) * 3 : 0;
    const n = Math.max(16, Math.round(L / 9));
    const line = (side: number) => () => {
      for (let i = 0; i <= n; i++) {
        const u = (i / n) * reach;
        const off = Math.sin(u * Math.PI) * (sag * Math.sin(u * 5.2 + 0.6) + hum * Math.sin(u * 26 - t * 90)) + side * Math.sin((u * L) / 13) * 1.5 * thin;
        g.lineTo(p.x + (q.x - p.x) * u + nx * off, p.y + (q.y - p.y) * u + ny * off);
      }
    };
    stroke(line(1), 1.9 * thin, 0.95);
    stroke(line(-1), 1.5 * thin, 0.85);
  };

  const net = (open: number, pull: number) => {
    if (!g || open <= 0) return;
    const tips = spokes.map((p, i) => {
      const k = clamp(open * 1.25 - rand(i + 1, 5.1) * 0.25, 0, 1);
      return { x: heart.x + p.x * k, y: heart.y + p.y * k };
    });
    // threads lean toward the shooter while they carry the weight
    const lean = (p: Point, f: number): Point => ({ x: p.x + ux * pull * 7 * (1 - f), y: p.y + uy * pull * 7 * (1 - f) });
    const c = lean(heart, 0);
    const on = (i: number, f: number) => at(lean({ x: heart.x + (tips[i].x - heart.x) * f, y: heart.y + (tips[i].y - heart.y) * f }, f));
    const mid = at(c);
    spokes.forEach((p, i) => stroke(() => { const e = on(i, 1); g.moveTo(mid.x, mid.y); g.lineTo(e.x, e.y); }, p.w, 0.92));
    rings.forEach((f, k) => {
      for (let i = 0; i < N; i++) {
        if (k > 2 && rand(i * 7 + k, 23.7) < 0.22) continue; // a few threads never caught
        const a = on(i, f * (0.95 + rand(i + 1, 3.3 + k) * 0.1)), b = on((i + 1) % N, f * (0.95 + rand(((i + 1) % N) + 1, 3.3 + k) * 0.1));
        const m = { x: mix((a.x + b.x) / 2, mid.x, 0.13), y: mix((a.y + b.y) / 2, mid.y, 0.13) };
        stroke(() => { g.moveTo(a.x, a.y); g.quadraticCurveTo(m.x, m.y, b.x, b.y); }, 1.15 - k * 0.07, 0.88 - k * 0.07);
      }
    });
    // small blobs where threads landed
    g.fillStyle = "rgba(240,245,250,.92)";
    tips.forEach((_, i) => {
      const e = on(i, 1);
      g.beginPath();
      g.arc(e.x, e.y, (1.1 + rand(i + 1, 61.7) * 1.1) * open, 0, 7);
      g.fill();
    });
  };

  const bits = Array.from({ length: 7 }, (_, i) => ({
    x: aim.x + (rand(i + 1, 91.7) - 0.5) * w * 0.5, y: aim.y + (rand(i + 1, 17.3) - 0.5) * h * 0.5, len: 12 + rand(i + 1, 45.1) * 22,
    vx: ux * 120 + (rand(i + 1, 63.2) - 0.5) * 90, vy: uy * 170 - rand(i + 1, 28.4) * 90, a: rand(i + 1, 7.7) * 3, spin: (rand(i + 1, 51.9) - 0.5) * 4,
  }));

  const draw = (t: number) => {
    if (t >= T.hit) simulate(Math.min(t, 1.7));
    const pulling = t >= T.yank, speed = pulling ? clamp(Math.hypot(s.vx, s.vy) / 9000, 0, 0.1) : 0;
    clip.style.transform = `translate3d(${s.x.toFixed(2)}px,${s.y.toFixed(2)}px,0) rotate(${s.a.toFixed(4)}rad) scale(${(1 - speed * 0.5).toFixed(4)},${(1 + speed).toFixed(4)})`;
    const gone = origin.y + s.y + h * 1.35 < 0;
    clip.style.visibility = gone ? "hidden" : "visible";
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, vw, vh);
    g.lineCap = g.lineJoin = "round";
    if (!gone) {
      const size = clamp(w / 512, 0.75, 1.1);
      const start = pulling ? { x: from.x + ux * 700, y: from.y + uy * 700 } : from;
      if (t < T.hit) strand(start, aim, t, (t / T.hit) ** 0.8, size);
      else {
        const load = clamp((t - T.hit) / (T.tight - T.hit), 0, 1);
        net(1 - (1 - clamp((t - T.hit) / 0.12, 0, 1)) ** 3, load);
        const c = at(heart), knot = { x: c.x + ux * h * 0.34 * load, y: c.y + uy * h * 0.34 * load };
        for (const b of bridle) {
          const e = at({ x: heart.x + b.x, y: heart.y + b.y });
          stroke(() => { g.moveTo(knot.x, knot.y); g.lineTo(e.x, e.y); }, 1.25, 0.9 * load);
        }
        strand(start, knot, t, 1, size);
      }
    }
    const b = t - (T.yank + 0.12); // threads that tore off and drift down
    if (b > 0 && b < 1.4)
      for (const q of bits) {
        const drag = (1 - Math.exp(-b * 3)) / 3, x = q.x + q.vx * drag, y = q.y + q.vy * drag + 70 * b * b, a = q.a + q.spin * drag, cx = Math.cos(a) * q.len, sy = Math.sin(a) * q.len;
        stroke(() => { g.moveTo(x - cx / 2, y - sy / 2); g.quadraticCurveTo(x + sy * 0.3, y - cx * 0.3, x + cx / 2, y + sy / 2); }, 0.9, 0.65 * (1 - b / 1.4));
      }
  };

  // ---------------------------------------------------------------- the clock
  let raf = 0, frame = 0, over = false, waving = false, paint: (() => void) | null = null, stall = 0, lastTime = -1;
  const t0 = performance.now();
  const stop = () => {
    if (over) return;
    over = true;
    cancelAnimationFrame(raf);
    if (frame) handVideo.cancelVideoFrameCallback(frame);
    handVideo.pause();
    hand.style.display = "none";
    clip.style.transform = clip.style.visibility = "";
    g?.clearRect(0, 0, vw, vh);
    o.done();
  };
  const exact = typeof handVideo.requestVideoFrameCallback === "function";
  const startWave = () => {
    waving = true;
    try {
      if (handVideo.readyState >= 3) paint = handPainter(hand, handVideo);
    } catch {}
    if (!paint) return;
    const size = Math.round(clamp(Math.min(vh * 0.74, vw * 1.15), 300, 680));
    hand.width = hand.height = Math.min(900, Math.round(size * dpr));
    Object.assign(hand.style, { left: `${Math.round((vw - size) / 2)}px`, bottom: "0", width: `${size}px`, height: `${size}px`, display: "block" });
    if (exact) {
      const next = () => {
        if (over) return;
        frame = handVideo.requestVideoFrameCallback(next);
        paint!();
      };
      frame = handVideo.requestVideoFrameCallback(next);
    }
    handVideo.currentTime = 0;
    handVideo.play().catch(stop);
  };
  let left = T.fade; // only used when there is no hand to wait for
  let before = t0;
  const tick = (now: number) => {
    if (over) return;
    raf = requestAnimationFrame(tick);
    const t = Math.max(0, now - t0) / 1000, dt = (now - before) / 1000;
    before = now;
    if (t < 2.4) draw(t);
    if (t < T.wave) return;
    if (!waving) startWave();
    if (paint) {
      if (!exact) paint();
      left = (handVideo.duration || 3) - handVideo.currentTime;
      stall = handVideo.currentTime === lastTime ? stall + dt : 0;
      lastTime = handVideo.currentTime;
      if (stall > 1.5) return stop(); // the video stopped loading: never trap the visitor
    } else left -= dt;
    backdrop.style.opacity = String(smooth(clamp(left / T.fade, 0, 1)));
    if (left <= 0.02 || (paint && handVideo.ended)) stop();
  };
  raf = requestAnimationFrame(tick);
  return { stop };
}
