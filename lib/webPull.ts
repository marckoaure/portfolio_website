// The end of the handshake: a gloved hand drops in, shoots a web at the clip,
// yanks it off the screen, then comes back to wave.
//
// The hand is a Blender render played as a video (public/hand/hand.mp4: the
// colour on top, its matte below). The video is also the clock: everything
// else is worked out from the time of the frame on screen, so the web always
// leaves the nozzle and the clip always follows the fist.
import track from "./handTrack.json";

type Point = { x: number; y: number };
export type Pull = { stop: () => void };

const T = {
  fire: 0.5, // the web leaves the nozzle
  hit: 0.61, // it reaches the clip
  grabFrom: 0.7, // the fingers close: the web moves from the nozzle to the fist
  grabTo: 0.88,
  yank: 0.93, // the arm goes up
  gone: 1.24, // the fist is off the screen; keep its last speed from here
  fade: 3.42, // the dark backdrop starts to clear
  end: 3.76,
  endNoHand: 1.75,
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const rand = (i: number, seed: number) => {
  const n = Math.sin(i * seed) * 43758.5453;
  return n - Math.floor(n);
};

// The splat: spokes from the hit point, tied together by sagging threads.
const SPOKES = Array.from({ length: 15 }, (_, i) => {
  const a = (i / 15) * Math.PI * 2 + (rand(i + 1, 12.9898) - 0.5) * 0.34;
  const long = Math.sin(a) > -0.1 ? 1 : 0.42; // longer across the clip, short above it
  const r = (46 + rand(i + 1, 78.233) * 66) * long;
  return { x: Math.cos(a) * r * 1.35, y: Math.sin(a) * r, w: 0.8 + rand(i + 1, 39.42) * 1.1 };
});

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
  const box = clip.getBoundingClientRect();
  const hit: Point = { x: box.left + box.width / 2, y: box.top + 2 };

  // The hand hangs from the top edge, sized so its fingertips stop near the clip.
  const hh = clamp(hit.y * 1.22, 230, 620), hw = hh * 0.8;
  const aim = track.nozzle[Math.round(T.fire * track.fps)];
  const left = hit.x - aim[0] * hw;

  let paint: (() => void) | null = null;
  try {
    if (handVideo.readyState >= 3) paint = handPainter(hand, handVideo);
  } catch {}
  const withHand = !!paint;

  web.width = vw * dpr;
  web.height = vh * dpr;
  const g = web.getContext("2d");
  if (withHand) {
    hand.width = Math.min(720, Math.round(hw * dpr));
    hand.height = Math.round(hand.width / 0.8);
    Object.assign(hand.style, { left: `${left}px`, width: `${hw}px`, height: `${hh}px`, display: "block" });
  }

  const sample = (list: number[][], t: number): Point => {
    const f = clamp(t * track.fps, 0, list.length - 1), i = Math.floor(f), a = list[i], b = list[Math.min(i + 1, list.length - 1)];
    return { x: left + mix(a[0], b[0], f - i) * hw, y: mix(a[1], b[1], f - i) * hh };
  };
  const goneAt = sample(track.grip, T.gone).y, goneBefore = sample(track.grip, T.gone - 0.05).y;
  const nozzle = (t: number): Point => (withHand ? sample(track.nozzle, t) : { x: hit.x, y: -30 });
  const fist = (t: number): Point => {
    if (!withHand) return { x: hit.x, y: -30 - 5200 * Math.max(0, t - T.yank) ** 2 };
    if (t <= T.gone) return sample(track.grip, t);
    return { x: hit.x, y: goneAt + ((goneAt - goneBefore) / 0.05) * (t - T.gone) };
  };
  const holder = (t: number): Point => {
    const k = smooth(clamp((t - T.grabFrom) / (T.grabTo - T.grabFrom), 0, 1)), a = nozzle(t), b = fist(t);
    return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) };
  };
  const length = hit.y - fist(T.yank).y; // the web's length once it is tight

  // The clip: a weight on a spring. y is px from its place, a is its tilt.
  const s = { y: 0, v: 0, a: 0, w: 0, t: T.hit, struck: false };
  const simulate = (to: number) => {
    const h = 1 / 240;
    while (s.t < to) {
      if (!s.struck) {
        s.struck = true;
        s.v = 210; // the hit
        s.w = 0.32;
      }
      const pulled = s.t >= T.yank, stretch = hit.y + s.y - (fist(s.t).y + length);
      let acc = pulled ? 900 : -520 * s.y - 21 * s.v;
      if (pulled && stretch > 0) acc -= 950 * stretch + 26 * (s.v + 0);
      s.v += acc * h;
      s.y += s.v * h;
      s.w += (-(pulled ? 95 : 60) * s.a - 4.2 * s.w + (pulled ? 1.6 : 0)) * h;
      s.a += s.w * h;
      s.t += h;
    }
  };

  const bits = Array.from({ length: 9 }, (_, i) => ({
    x: (rand(i + 1, 91.7) - 0.5) * 170, y: rand(i + 1, 17.3) * 26, len: 14 + rand(i + 1, 45.1) * 30,
    vx: (rand(i + 1, 63.2) - 0.5) * 70, vy: -190 - rand(i + 1, 28.4) * 240, a: (rand(i + 1, 7.7) - 0.5) * 2.6, spin: (rand(i + 1, 51.9) - 0.5) * 5,
  }));

  const strand = (p: Point, q: Point, t: number, reach: number) => {
    if (!g) return;
    const L = Math.hypot(q.x - p.x, q.y - p.y) || 1, nx = -(q.y - p.y) / L, ny = (q.x - p.x) / L;
    // loose while it flies, one or two swings after the hit, then tight
    const loose = t < T.hit ? 1 : Math.exp(-(t - T.hit) * 9) * Math.cos((t - T.hit) * 34);
    const amp = Math.min(16, L * 0.05) * loose * (t > T.yank ? 0 : 1), n = Math.max(12, Math.round(L / 7));
    const at = (u: number, side: number): [number, number] => {
      const wave = Math.sin(u * Math.PI) * amp * Math.sin(u * 7 - t * 42) + side * Math.sin((u * L) / 9 + side) * mix(2.3, 1.1, clamp((t - T.hit) * 5, 0, 1));
      return [p.x + (q.x - p.x) * u + nx * wave, p.y + (q.y - p.y) * u + ny * wave];
    };
    const line = (side: number, width: number, alpha: number) => {
      g.beginPath();
      for (let i = 0; i <= n; i++) g.lineTo(...at((i / n) * reach, side));
      g.lineWidth = width;
      g.strokeStyle = `rgba(245,248,252,${alpha})`;
      g.stroke();
    };
    line(0, 6, 0.1);
    line(1, 1.7, 0.95);
    line(-1, 1.4, 0.8);
    line(0, 0.9, 0.6);
  };

  const splat = (x: number, y: number, tilt: number, grow: number) => {
    if (!g || grow <= 0) return;
    const size = clamp(box.width / 512, 0.62, 1);
    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    g.scale(size, size);
    g.strokeStyle = "rgba(245,248,252,.9)";
    for (const sp of SPOKES) {
      g.lineWidth = sp.w * 1.3;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(sp.x * grow, sp.y * grow);
      g.stroke();
    }
    [0.3, 0.55, 0.8].forEach((f, k) => {
      g.lineWidth = 1.7 - k * 0.25;
      g.globalAlpha = 0.95 - k * 0.12;
      g.beginPath();
      SPOKES.forEach((a, i) => {
        const b = SPOKES[(i + 1) % SPOKES.length], q = f * grow;
        if (!i) g.moveTo(a.x * q, a.y * q);
        g.quadraticCurveTo(((a.x + b.x) / 2) * q * 0.76, ((a.y + b.y) / 2) * q * 0.76, b.x * q, b.y * q);
      });
      g.stroke();
    });
    g.globalAlpha = 1;
    g.fillStyle = "#f5f8fc";
    g.beginPath();
    g.ellipse(0, 0, 6.5 * grow, 5 * grow, 0, 0, 7);
    g.fill();
    g.restore();
  };

  const draw = (t: number) => {
    if (t >= T.hit) simulate(Math.min(t, 2));
    const speed = clamp(-s.v / 5200, 0, 0.16), press = t >= T.hit && t < T.yank ? clamp(s.y / 260, -0.02, 0.045) : 0;
    clip.style.transform = `translate3d(0,${s.y.toFixed(2)}px,0) rotate(${s.a.toFixed(4)}rad) scale(${(1 - speed * 0.5 + press).toFixed(4)},${(1 + speed - press).toFixed(4)})`;
    const out = hit.y + s.y + box.height * 1.3 < 0;
    clip.style.visibility = out ? "hidden" : "visible";

    if (g) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, vw, vh);
      g.lineCap = g.lineJoin = "round";
      if (t >= T.fire && !out) {
        const from = holder(t), to = { x: hit.x, y: hit.y + s.y }, grow = clamp((t - T.hit) / 0.09, 0, 1);
        strand(from, to, t, clamp((t - T.fire) / (T.hit - T.fire), 0, 1));
        splat(to.x, to.y, s.a, 1 - (1 - grow) ** 3);
      }
      const b = t - (T.yank + 0.1); // threads that tore off and drift down
      if (b > 0 && b < 1.5)
        for (const q of bits) {
          const drag = (1 - Math.exp(-b * 3.2)) / 3.2, x = hit.x + q.x + q.vx * drag, y = hit.y + q.y + q.vy * drag + 62 * b * b, a = q.a + q.spin * drag;
          g.strokeStyle = `rgba(245,248,252,${(0.75 * (1 - b / 1.5)).toFixed(3)})`;
          g.lineWidth = 1.1;
          g.beginPath();
          g.moveTo(x - (Math.cos(a) * q.len) / 2, y - (Math.sin(a) * q.len) / 2);
          g.quadraticCurveTo(x + Math.sin(a) * 7, y - Math.cos(a) * 7, x + (Math.cos(a) * q.len) / 2, y + (Math.sin(a) * q.len) / 2);
          g.stroke();
        }
    }
    const end = withHand ? T.end : T.endNoHand, from = withHand ? T.fade : T.endNoHand - 0.35;
    backdrop.style.opacity = String(1 - smooth(clamp((t - from) / (end - from), 0, 1)));
  };

  // ---------------------------------------------------------------- the clock
  let raf = 0, over = false, last = -1, lastChange = performance.now(), frame = 0;
  const t0 = performance.now() - (withHand ? 0 : (T.fire - 0.02) * 1000);
  const stop = () => {
    if (over) return;
    over = true;
    cancelAnimationFrame(raf);
    if (frame && "cancelVideoFrameCallback" in handVideo) handVideo.cancelVideoFrameCallback(frame);
    handVideo.pause();
    hand.style.display = "none";
    clip.style.transform = clip.style.visibility = "";
    g?.clearRect(0, 0, vw, vh);
    o.done();
  };
  const finished = (t: number) => t >= (withHand ? T.end : T.endNoHand);

  if (!withHand) {
    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      if (finished(t)) return stop();
      draw(t);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return { stop };
  }

  const show = (t: number) => {
    if (over) return;
    if (t !== last) {
      last = t;
      lastChange = performance.now();
      paint!();
      draw(t);
    }
    if (finished(t) || handVideo.ended) stop();
  };
  const exact = typeof handVideo.requestVideoFrameCallback === "function";
  const onFrame = (_: number, m: VideoFrameCallbackMetadata) => {
    if (over) return;
    frame = handVideo.requestVideoFrameCallback(onFrame);
    show(m.mediaTime);
  };
  if (exact) frame = handVideo.requestVideoFrameCallback(onFrame);
  const tick = () => {
    if (over) return;
    raf = requestAnimationFrame(tick);
    if (!exact) show(handVideo.currentTime);
    else if (handVideo.ended) return stop();
    if (performance.now() - lastChange > 1500) stop(); // the video stalled: never trap the visitor
  };
  raf = requestAnimationFrame(tick);
  handVideo.currentTime = 0;
  handVideo.play().catch(stop);
  return { stop };
}
