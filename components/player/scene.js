// The music player on the home page: it assembles once, then opens up as the page scrolls.
// parts.js and device.js come from the MU-CK 3D project (the model and its menu software).
// This file only decides where everything is for a given scroll position.
import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { buildParts, WIRES, SHAFT, SENSOR, FACE, INK } from "./parts";
import { Device } from "./device";

const V3 = (a) => new T.Vector3(...a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smoother = (t) => t * t * t * (t * (6 * t - 15) + 10);

// How far each part travels (mm), and which stretch of the opening it travels in.
const MOVE = {
  back: [[0, 0, -78], 0, 0.8], battery: [[0, 0, -40], 0.12, 0.9], speaker: [[0, 0, -40], 0.12, 0.9], board: [[0, 0, 0], 0, 1],
  amp: [[0, 0, 15], 0.45, 1], sd: [[0, 0, 24], 0.4, 1], dac: [[0, 0, 24], 0.4, 1], encoder: [[0, 0, 20], 0.4, 1],
  charger: [[0, 0, 24], 0.4, 1], boost: [[0, 0, 24], 0.4, 1], esp: [[0, 0, 42], 0.3, 1], screen: [[0, 0, 74], 0.15, 0.95],
  sensor: [[0, 0, 74], 0.15, 0.95], front: [[0, 0, 142], 0, 0.9], knob: [[0, 0, 176], 0, 0.75], topScrews: [[0, 20, 142], 0, 0.9],
  sw0: [[0, 26, -40], 0.1, 0.9], sw1: [[26, 0, -40], 0.1, 0.9], sw2: [[0, -26, -40], 0.1, 0.9],
};

// One pose per stop: 0 = the hero, 1 to 5 = the text steps. `solid` lists the parts the step talks about
// (the others fade to outlines) and the camera frames `fit`. Labels: part, words, offset in pixels.
const STOPS = [
  { open: 0, yaw: -0.42, pitch: 0.2, margin: 0.09 },
  { open: 0.44, yaw: -0.74, pitch: 0.3, margin: 0.07, labels: [["knob", "PETG knob", -40, 96], ["front", "Front half", -30, -84], ["back", "Back half", 46, 78]] },
  { open: 1, yaw: -0.6, pitch: 0.22, margin: 0.13, solid: ["knob", "encoder", "screen", "sensor"], labels: [["screen", "2.0 inch screen", 112, 34], ["sensor", "Gesture sensor", -92, -40], ["encoder", "Rotary encoder", 78, 74], ["knob", "Dial", -34, 88]] },
  { open: 1, yaw: -0.5, pitch: 0.34, margin: 0.14, solid: ["board", "esp", "dac", "sd", "amp"], labels: [["esp", "ESP32", -112, 88], ["board", "Custom PCB", 66, 92], ["dac", "Audio DAC", 128, -46], ["sd", "microSD", -132, -44]] },
  { open: 1, yaw: -0.86, pitch: 0.3, margin: 0.14, solid: ["battery", "charger", "boost", "sw0", "sw1", "sw2", "speaker"], labels: [["battery", "2000 mAh LiPo", 74, -76], ["charger", "USB-C charger", -60, 90], ["boost", "5 V boost", -84, -60], ["speaker", "3 W speaker", 70, 84]] },
  { open: 0, yaw: -0.3, pitch: 0.12, margin: 0.09 },
];
const LAST = STOPS.length - 1;
const HOLD = 0.17;                                 // share of the scroll before and after a stop where nothing moves

const PLAYLISTS = [
  { name: "Bench Tapes", songs: [{ title: "Cold Solder" }, { title: "Pocket Filter" }, { title: "Third Revision" }] },
  { name: "Night Shift", songs: [{ title: "Last Jeep Home" }, { title: "Low Battery" }] },
];

// The page is silent: this stands in for the sound chip and only keeps time.
class SilentAudio {
  constructor() { this.t0 = 0; this.on = false; }
  play() { this.t0 = performance.now(); this.on = true; }
  stop() { this.on = false; }
  pause() {}
  resume() {}
  route() {}
  progress() { return this.on ? ((performance.now() - this.t0) / 46000 + 0.18) % 1 : 0; }
}

// What the demo does with the player, in ms since the loop began.
const DEMO = [
  [2300, "turn", 1], [3000, "turn", 1], [4300, "press"], [5500, "turn", 1], [6600, "press"],
  [10500, "swipe", "RIGHT"], [14500, "turn", 1], [14650, "turn", 1], [14800, "turn", 1],
  [18500, "press"], [19700, "swipe", "LEFT"], [22000, "loop"],
];

export class PlayerScene {
  constructor(host, labelBox, assets, { reduced, small, onFail }) {
    Object.assign(this, { host, labelBox, reduced, small, target: 0, s: 0, v: 0, intro: 0, introT: 1, tilt: [0, 0], tiltGoal: [0, 0], dirty: true, moved: true, running: false, demoAt: 0, demoI: 0 });
    const r = (this.renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }));
    r.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.75 : 2));
    r.toneMapping = T.NeutralToneMapping;
    r.toneMappingExposure = 1.02;
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFShadowMap;
    r.shadowMap.autoUpdate = false;                // the light never moves: redraw shadows only when a part does
    this.canvas = r.domElement;
    this.canvas.style.cssText = "display:block;width:100%;height:100%";
    this.canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); onFail?.(); });
    host.append(this.canvas);

    this.scene = new T.Scene();
    const pm = new T.PMREMGenerator(r);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    const key = (this.key = new T.DirectionalLight("#fffaf2", 1.7));
    key.position.set(-140, 230, 260);
    key.castShadow = true;
    key.shadow.mapSize.setScalar(small ? 1024 : 2048);
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.25;
    key.shadow.radius = 3;
    Object.assign(key.shadow.camera, { left: -170, right: 170, top: 170, bottom: -170, near: 60, far: 700 });
    this.scene.add(key, key.target);
    this.camera = new T.PerspectiveCamera(26, 1, 20, 3000);
    this.fill = new T.DirectionalLight("#ffffff", 0.9);
    this.fill.position.set(40, 60, 100);
    this.fill.target.position.set(0, 0, -100);
    this.camera.add(this.fill, this.fill.target);
    this.scene.add(this.camera);

    this.device = new Device(new SilentAudio(), () => {});
    const tex = (this.tex = new T.CanvasTexture(this.device.tft.canvas));
    tex.colorSpace = T.SRGBColorSpace;
    tex.minFilter = T.LinearMipmapLinearFilter;
    tex.anisotropy = 8;

    this.pose = new T.Group();
    this.model = new T.Group();
    this.pose.add(this.model);
    this.scene.add(this.pose);
    const P = (this.P = buildParts({ ...assets, screenTexture: tex }));
    this.items = {};
    const put = (name, ...objs) => { const g = new T.Group(); g.add(...objs); this.model.add(g); this.items[name] = g; };
    for (const id of ["back", "front", "board", "esp", "dac", "charger", "boost", "amp", "encoder", "screen", "sensor", "battery", "speaker"]) put(id, P[id]);
    put("sd", P.sd, P.card);
    this.spin = new T.Group();                     // the knob turns about its shaft
    this.spin.position.set(...SHAFT, 0);
    P.knob.position.set(-SHAFT[0], -SHAFT[1], 0);
    this.spin.add(P.knob);
    this.spinGoal = 0;
    this.pressGoal = 0;
    put("knob", this.spin);
    put("topScrews", P.topScrews);
    P.switches.forEach((s, i) => { put("sw" + i, s.group); s.slide.position.x = s.name === "hold" ? -0.85 : 0.85; });

    this.buildWires();
    this.ownMaterials();
    this.box = {};
    this.at = {};
    for (const [k, g] of Object.entries(this.items)) { this.box[k] = new T.Box3().setFromObject(g); this.at[k] = this.box[k].getCenter(new T.Vector3()); }
    this.at.front.set(8, 104, FACE); this.at.back.set(62, 14, 6); this.at.knob.set(SHAFT[0] - 12, SHAFT[1] - 12, 41.4);
    this.at.board.set(52, 14, 15.4); this.at.screen.set(62, 66, 37.6); this.at.esp.set(31, 58, 28.7); this.at.sensor.set(SENSOR[0] + 5, SENSOR[1], 36.6);
    this.at.battery.z = this.box.battery.max.z;

    this.buildLabels();
    this.device.setCard(PLAYLISTS);
    this.resizer = new ResizeObserver(() => this.resize());
    this.resizer.observe(host);
    this.resize();
  }

  // ------------------------------------------------------------ building
  buildWires() {
    this.wires = WIRES.map(([a, pa, da, b, pb, db, color, rad]) => {
      const seg = 20, side = 6, g = new T.BufferGeometry(), ix = [];
      for (const n of ["position", "normal"]) g.setAttribute(n, new T.BufferAttribute(new Float32Array((seg + 1) * side * 3), 3));
      for (let i = 0; i < seg; i++) for (let j = 0; j < side; j++) {
        const p = i * side + j, q = i * side + ((j + 1) % side);
        ix.push(p, q, p + side, q, q + side, p + side);
      }
      g.setIndex(ix);
      const m = new T.Mesh(g, new T.MeshStandardMaterial({ color, roughness: 0.55 }));
      m.castShadow = true;
      m.frustumCulled = false;
      this.model.add(m);
      return { m, a, pa: V3(pa), da: V3(da).normalize(), b, pb: V3(pb), db: V3(db).normalize(), rad, seg, side };
    });
  }
  // Parts share materials, so each part gets its own copies: that is what lets one part fade alone.
  ownMaterials() {
    this.skin = {};
    for (const [k, g] of Object.entries(this.items)) {
      const copies = new Map();
      g.traverse((o) => {
        if (!o.material) return;
        if (!copies.has(o.material)) copies.set(o.material, o.material.clone());
        const line = o.isLineSegments;
        if (o === this.P.picture) this.picture = copies.get(o.material);
        o.material = copies.get(o.material);
        o.userData.line = line;
      });
      this.skin[k] = { mats: [...copies.values()].map((m) => ({ m, line: m.isLineBasicMaterial })), a: 1 };
    }
  }
  buildLabels() {
    const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "part-lines");
    this.labelBox.append(svg);
    this.labels = STOPS.flatMap((stop, i) => (stop.labels || []).map(([part, text, dx, dy]) => {
      const el = document.createElement("span"), line = document.createElementNS(NS, "path"), dot = document.createElementNS(NS, "circle");
      el.className = "part-label";
      el.textContent = text;
      dot.setAttribute("r", "2.5");
      svg.append(line, dot);
      this.labelBox.append(el);
      return { i, part, dx, dy, el, line, dot, shown: -1 };
    }));
  }

  // ------------------------------------------------------------ where things are
  offset(key, open) {
    const [v, a, b] = MOVE[key];
    return V3(v).multiplyScalar(inOut(clamp((open - a) / (b - a), 0, 1)));
  }
  quat(yaw, pitch) { return new T.Quaternion().setFromEuler(new T.Euler(pitch, yaw, 0, "XYZ")); }
  // the middle of these parts and the camera distance at which they fill the frame
  fit(keys, open, quat, margin) {
    const tan = Math.tan((this.camera.fov * Math.PI) / 360), pts = [], lo = new T.Vector3(1e9, 1e9, 1e9), hi = lo.clone().negate();
    for (const k of keys) {
      const b = this.box[k], off = this.offset(k, open);
      for (let i = 0; i < 8; i++) {
        const p = new T.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).add(off).applyQuaternion(quat);
        pts.push(p); lo.min(p); hi.max(p);
      }
    }
    const c = lo.add(hi).multiplyScalar(0.5), kx = (1 - 2 * margin) * this.camera.aspect * tan, ky = (1 - 2 * margin) * tan;
    let d = 0;
    for (const p of pts) d = Math.max(d, p.z - c.z + Math.abs(p.x - c.x) / kx, p.z - c.z + Math.abs(p.y - c.y) / ky);
    return [c.applyQuaternion(quat.clone().invert()), d];
  }
  resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.w = w; this.h = h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    const all = Object.keys(this.items).filter((k) => k !== "topScrews");
    this.views = STOPS.map((st) => { const [center, dist] = this.fit(st.solid || all, st.open, this.quat(st.yaw, st.pitch), st.margin); return { center, dist }; });
    this.moved = true;
    this.draw();                                   // same frame, so a resized canvas never shows blank
  }
  place() {
    const s = clamp(this.s, 0, LAST), i = Math.min(LAST - 1, Math.floor(s)), k = smoother(clamp((s - i - HOLD) / (1 - 2 * HOLD), 0, 1));
    const A = STOPS[i], B = STOPS[i + 1], a = this.views[i], b = this.views[i + 1], calm = 1 - clamp(s * 1.5, 0, 0.7);
    const open = Math.max(lerp(A.open, B.open, k), this.intro);
    this.pose.quaternion.copy(this.quat(lerp(A.yaw, B.yaw, k) + this.tilt[0] * calm - this.intro * 0.35, lerp(A.pitch, B.pitch, k) + this.tilt[1] * calm + this.intro * 0.12));
    for (const [key, g] of Object.entries(this.items)) {
      g.position.copy(this.offset(key, open));
      this.fade(key, lerp(!A.solid || A.solid.includes(key) ? 1 : 0, !B.solid || B.solid.includes(key) ? 1 : 0, k));
    }
    this.model.position.copy(a.center).lerp(b.center, k).negate();
    this.camera.position.set(0, 0, Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), k)) * (1 + this.intro * 0.55));
    this.drawWires();
    this.renderer.shadowMap.needsUpdate = true;
  }
  fade(key, a) {
    const skin = this.skin[key];
    if (skin.a === a) return;
    skin.a = a;
    for (const { m, line } of skin.mats) {
      const solid = a > 0.995;
      if (m.transparent === solid && !line) { m.transparent = !solid; m.needsUpdate = true; }
      m.opacity = line ? lerp(this.ghostInk, this.ink, a) : a;
      m.depthWrite = !line && a > 0.5;
      m.visible = m.opacity > 0.02;
    }
    this.items[key].traverse((o) => { if (o.isMesh) o.castShadow = a > 0.5; });
  }
  drawWires() {
    const p = new T.Vector3(), d = new T.Vector3(), n = new T.Vector3(), b = new T.Vector3(), up = new T.Vector3(), c1 = new T.Vector3(), c2 = new T.Vector3();
    for (const w of this.wires) {
      const a = Math.min(this.skin[w.a].a, this.skin[w.b].a), mat = w.m.material;
      w.m.visible = a > 0.02;
      mat.opacity = a;
      if (mat.transparent !== a < 0.995) { mat.transparent = a < 0.995; mat.needsUpdate = true; }
      w.m.castShadow = a > 0.5;
      if (!w.m.visible) continue;
      const A = w.pa.clone().add(this.items[w.a].position), B = w.pb.clone().add(this.items[w.b].position), L = Math.max(5, A.distanceTo(B) * 0.42);
      c1.copy(A).addScaledVector(w.da, L); c2.copy(B).addScaledVector(w.db, L);
      const pos = w.m.geometry.attributes.position, nor = w.m.geometry.attributes.normal;
      up.set(0.3, 0.2, 1).normalize();
      for (let i = 0; i <= w.seg; i++) {
        const t = i / w.seg, u = 1 - t, q0 = u * u, q1 = 2 * u * t, q2 = t * t;
        p.set(0, 0, 0).addScaledVector(A, u * u * u).addScaledVector(c1, 3 * u * u * t).addScaledVector(c2, 3 * u * t * t).addScaledVector(B, t * t * t);
        d.set(0, 0, 0).addScaledVector(A, -q0).addScaledVector(c1, q0 - q1).addScaledVector(c2, q1 - q2).addScaledVector(B, q2).normalize();
        n.crossVectors(d, up);
        if (n.lengthSq() < 1e-4) n.set(1, 0, 0).cross(d);
        n.normalize();
        b.crossVectors(d, n);
        up.crossVectors(n, d);
        for (let j = 0; j < w.side; j++) {
          const an = (j / w.side) * 2 * Math.PI, c = Math.cos(an), sn = Math.sin(an), k = i * w.side + j;
          const nx = n.x * c + b.x * sn, ny = n.y * c + b.y * sn, nz = n.z * c + b.z * sn;
          pos.setXYZ(k, p.x + nx * w.rad, p.y + ny * w.rad, p.z + nz * w.rad);
          nor.setXYZ(k, nx, ny, nz);
        }
      }
      pos.needsUpdate = nor.needsUpdate = true;
    }
  }
  placeLabels() {
    const scale = clamp(Math.min(this.w, this.h) / 620, 0.5, 1.15), p = new T.Vector3();
    for (const l of this.labels) {
      const o = clamp(1 - (Math.abs(this.s - l.i) - 0.12) / 0.14, 0, 1);
      if (o !== l.shown) { l.shown = o; l.el.style.opacity = l.line.style.opacity = l.dot.style.opacity = o; l.el.style.visibility = o ? "visible" : "hidden"; }
      if (!o) continue;
      p.copy(this.at[l.part]).add(this.items[l.part].position).applyMatrix4(this.model.matrixWorld).project(this.camera);
      const x = ((p.x + 1) / 2) * this.w, y = ((1 - p.y) / 2) * this.h, bw = (l.bw ||= l.el.offsetWidth), bh = (l.bh ||= l.el.offsetHeight);
      const right = l.dx > 0, ex = clamp(x + l.dx * scale, right ? 12 : bw + 12, this.w - (right ? bw + 12 : 12)), ey = clamp(y + l.dy * scale, bh, this.h - bh);
      l.line.setAttribute("d", `M${x.toFixed(1)} ${y.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}h${right ? 6 : -6}`);
      l.dot.setAttribute("cx", x.toFixed(1)); l.dot.setAttribute("cy", y.toFixed(1));
      l.el.style.transform = `translate(${(right ? ex + 10 : ex - 10 - bw).toFixed(1)}px, ${(ey - bh / 2).toFixed(1)}px)`;
    }
  }

  // ------------------------------------------------------------ commands from the page
  setLook(dark) {                                  // the parts keep their real colours; only lines and light level change
    this.ink = dark ? 0.3 : 0.38;
    this.ghostInk = dark ? 0.15 : 0.16;
    for (const { mats } of Object.values(this.skin)) for (const { m, line } of mats) if (line) m.color.set(dark ? "#dfe3e6" : "#16181a");
    INK.color.set(dark ? "#dfe3e6" : "#16181a");
    for (const [k, skin] of Object.entries(this.skin)) { const a = skin.a; skin.a = -1; this.fade(k, a); }
    this.scene.environmentIntensity = dark ? 0.6 : 0.62;
    this.fill.intensity = dark ? 0.85 : 0.9;
    this.key.intensity = dark ? 1.45 : 1.7;
    this.moved = true;
  }
  setStop(s, now = false) {                        // s = 0 to 5, straight from the scroll position
    this.target = this.reduced ? Math.round(s) : s;
    if (now || this.reduced) { if (this.s !== this.target) this.moved = true; this.s = this.target; this.v = 0; }
  }
  setTilt(x, y) { if (!this.reduced) this.tiltGoal = [x * 0.13, y * 0.08]; }
  assemble() { if (!this.reduced && this.target < 0.5) { this.introT = 0; this.intro = 0.62; this.moved = true; } }

  start() { if (this.running) return; this.running = true; this.last = performance.now(); this.raf = requestAnimationFrame(this.loop); }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }

  // ------------------------------------------------------------ every frame
  loop = (now) => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.demo(now);
    if (this.s !== this.target) {                  // critically damped spring: wheel steps turn into one glide
      const w = 11, x = this.s - this.target, c = this.v + w * x, e = Math.exp(-w * dt);
      this.s = this.target + (x + c * dt) * e;
      this.v = (this.v - w * c * dt) * e;
      if (Math.abs(this.s - this.target) < 0.0004 && Math.abs(this.v) < 0.002) { this.s = this.target; this.v = 0; }
      this.moved = true;
    }
    if (this.introT < 1) {
      this.introT = Math.min(1, this.introT + dt / 1.7);
      this.intro = 0.62 * Math.pow(1 - this.introT, 3);
      this.moved = true;
    }
    for (const i of [0, 1]) {
      const d = this.tiltGoal[i] - this.tilt[i];
      if (Math.abs(d) > 0.0004) { this.tilt[i] += d * (1 - Math.exp(-dt * 6)); this.moved = true; }
    }
    const turn = this.spinGoal - this.spin.rotation.z, push = this.pressGoal - this.spin.position.z;
    if (Math.abs(turn) > 0.001) { this.spin.rotation.z += turn * (1 - Math.exp(-dt * 20)); this.moved = true; }
    if (Math.abs(push) > 0.004) { this.spin.position.z += push * (1 - Math.exp(-dt * 34)); this.moved = true; }
    this.draw();
  };
  draw() {
    if (!this.views) return;
    const d = this.device;
    if (d.tft.dirty) { d.tft.dirty = false; this.tex.needsUpdate = true; this.dirty = true; }
    if (!this.moved && !this.dirty) return;
    if (this.moved) this.place();
    this.renderer.render(this.scene, this.camera);
    if (this.moved) this.placeLabels();
    this.moved = this.dirty = false;
  }
  demo(now) {                                      // someone is using the menu, quietly
    this.device.poke();
    this.device.tick(now);
    if (this.reduced) return;
    this.demoAt ||= now;
    const step = DEMO[this.demoI];
    if (now - this.demoAt < step[0]) return;
    if (now - this.demoAt > step[0] + 3000) { this.demoAt = now - step[0]; }   // the tab was asleep: carry on from here
    this.demoI++;
    if (step[1] === "turn") { this.device.turn(step[2]); this.spinGoal -= (step[2] * Math.PI) / 10; }
    else if (step[1] === "press") { this.pressGoal = -0.7; setTimeout(() => (this.pressGoal = 0), 140); this.device.press(); }
    else if (step[1] === "swipe") this.device.gesture(step[2]);
    else { this.demoI = 0; this.demoAt = now; this.device.showMenu(); }
  }
  dispose() {
    this.stop();
    this.resizer.disconnect();
    this.scene.traverse((o) => { o.geometry?.dispose(); if (o.material) for (const m of [o.material].flat()) { m.map?.dispose(); m.dispose(); } });
    this.renderer.dispose();
    this.canvas.remove();
    this.labelBox.replaceChildren();
  }
}

export async function loadPlayer(host, labelBox, options) {
  const picture = (src) => new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(new T.CanvasTexture(i)); i.onerror = bad; i.src = src; });
  const [cad, pcbTop, pcbBottom] = await Promise.all([
    fetch("/player/case.json").then((r) => { if (!r.ok) throw new Error("case.json " + r.status); return r.json(); }),
    picture("/player/pcb-top.webp"), picture("/player/pcb-bottom.webp"),
  ]);
  if (options.cancelled()) return null;
  return new PlayerScene(host, labelBox, { cad, pcbTop, pcbBottom }, options);
}
