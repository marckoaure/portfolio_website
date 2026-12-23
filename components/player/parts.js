// Every part of the player as 3D geometry, in the case coordinates of the CAD (millimetres: x right, y up, z out of
// the face, 0 = the back). Case halves, knob and caps are the exported v13 meshes. The PCB comes from its Gerbers.
// The bought modules are modelled from caliper sizes and photos.
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const TOP = 15.4;                                  // upper face of the PCB
export const FACE = 38.6, SCREEN_TOP = 37.6, FACE_IN = 36.6;
export const SHAFT = [35.52, 25.26], SENSOR = [35.5, 99.4];
const bx = (x) => x + 8.85, by = (y) => 110.35 - y; // PCB drawing (y down) to case

const M = (color, roughness = 0.6, metalness = 0, extra = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...extra });
export const MATS = {
  shell: M("#b9bab6", 0.78), knob: M("#1b1c1f", 0.62), cap: M("#1b1c1f", 0.6),
  pcb: M("#eceef0", 0.55), blue: M("#0d5c94", 0.5), blue2: M("#0b4f86", 0.5), purple: M("#4a1f6b", 0.5), black: M("#17181b", 0.5), green: M("#11714a", 0.5),
  chip: M("#222327", 0.55), plastic: M("#101114", 0.45), tin: M("#c9ccd0", 0.32, 0.85), shield: M("#cfc8b8", 0.35, 0.8), gold: M("#d6ae4a", 0.35, 0.85),
  white: M("#f2f2ee", 0.6), cap2: M("#b98a5e", 0.6), trim: M("#1767c4", 0.5), res: M("#4f8fb8", 0.55), ceramic: M("#d89a3a", 0.6),
  glass: M("#07080b", 0.18), pouch: M("#c3c7cc", 0.4, 0.55), tape: M("#e2ab14", 0.4), cone: M("#26272b", 0.85), brass: M("#c79a3c", 0.35, 0.8), sleeve: M("#141518", 0.4),
};

export class Kit {
  constructor() { this.bins = new Map(); this.extra = []; }
  add(geo, mat) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
    g.clearGroups();
    if (!this.bins.has(mat)) this.bins.set(mat, []);
    this.bins.get(mat).push(g);
    return this;
  }
  box(x0, y0, z0, x1, y1, z1, mat) {
    return this.add(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), mat);
  }
  cyl(x, y, z0, z1, r, mat, seg = 28, r2 = r) {
    return this.add(new T.CylinderGeometry(r2, r, z1 - z0, seg).rotateX(Math.PI / 2).translate(x, y, (z0 + z1) / 2), mat);
  }
  xcyl(x0, x1, y, z, r, mat, seg = 24) {
    return this.add(new T.CylinderGeometry(r, r, x1 - x0, seg).rotateZ(Math.PI / 2).translate((x0 + x1) / 2, y, z), mat);
  }
  plate(x0, y0, x1, y1, z0, z1, mat, { r = 0.6, holes = [] } = {}) {
    return this.add(new T.ExtrudeGeometry(outline(x0, y0, x1, y1, r, holes), { depth: z1 - z0, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, z0), mat);
  }
  // a chip with legs on its two long sides; along = "x" or "y" is the direction the legs are counted in
  chip(cx, cy, w, h, z, t, legs = 0, along = "x", leg = 0.9) {
    this.box(cx - w / 2, cy - h / 2, z + 0.1, cx + w / 2, cy + h / 2, z + t, "chip");
    const len = along === "x" ? w : h, p = len / legs;
    for (let i = 0; i < legs; i++) for (const s of [-1, 1]) {
      const a = -len / 2 + p * (i + 0.5), q = p * 0.22;
      if (along === "x") this.box(cx + a - q, cy + s * (h / 2 + leg / 2) - leg / 2, z, cx + a + q, cy + s * (h / 2 + leg / 2) + leg / 2, z + t * 0.35, "tin");
      else this.box(cx + s * (w / 2 + leg / 2) - leg / 2, cy + a - q, z, cx + s * (w / 2 + leg / 2) + leg / 2, cy + a + q, z + t * 0.35, "tin");
    }
    return this;
  }
  smd(cx, cy, z, w = 1.6, h = 0.8, mat = "cap2") {
    const e = w > h ? [0.3, 0] : [0, 0.3];
    this.box(cx - w / 2, cy - h / 2, z, cx + w / 2, cy + h / 2, z + 0.55, "tin");
    return this.box(cx - w / 2 + e[0], cy - h / 2 + e[1], z, cx + w / 2 - e[0], cy + h / 2 - e[1], z + 0.6, mat);
  }
  // USB-C socket whose mouth looks along +x or -y
  usb(cx, cy, z, dir) {
    const w = 9, d = 7.3, h = 3.3, s = new T.Shape(), hole = new T.Path();
    pill(s, w, h, 1.4); pill(hole, w - 0.7, h - 0.7, 1.1);
    s.holes.push(hole);
    const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 6 });
    const back = new T.BoxGeometry(w - 0.6, h - 0.6, 0.5).translate(0, 0, 0.3), tongue = new T.BoxGeometry(6.6, 0.7, d - 1.2).translate(0, 0, (d - 1.2) / 2);
    const turn = (q) => (dir === "x" ? q.rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(cx - d, cy, z) : q.rotateX(Math.PI / 2).translate(cx, cy + d, z));
    this.add(turn(g), "tin").add(turn(back), "plastic").add(turn(tongue), "plastic");
    return this;
  }
  // printed top (or bottom) of a board: a picture drawn in millimetres, laid just over the plate
  print(x0, y0, x1, y1, z, draw, { r = 0.6, holes = [], down = false, px = 14, image = null, rough = 0.5 } = {}) {
    const g = new T.ShapeGeometry(outline(x0, y0, x1, y1, r, holes), 8), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x0) / (x1 - x0), (p.getY(i) - y0) / (y1 - y0));
    if (down) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.computeVertexNormals(); }
    g.translate(0, 0, z);
    let tex;
    if (image) tex = image;
    else {
      const c = document.createElement("canvas");
      c.width = Math.round((x1 - x0) * px); c.height = Math.round((y1 - y0) * px);
      const q = c.getContext("2d");
      q.scale(px, px);
      const flip = (y) => y1 - y;
      draw({
        fill: (col) => { q.fillStyle = col; q.fillRect(0, 0, x1 - x0, y1 - y0); },
        rect: (a, b2, w, h, col) => { q.fillStyle = col; q.fillRect(a - x0, flip(b2) - h, w, h); },
        box: (a, b2, w, h, col, lw = 0.15) => { q.strokeStyle = col; q.lineWidth = lw; q.strokeRect(a - x0, flip(b2) - h, w, h); },
        dot: (a, b2, rad, col, hole) => { q.fillStyle = col; q.beginPath(); q.arc(a - x0, flip(b2), rad, 0, 7); q.fill(); if (hole) { q.fillStyle = "#15161a"; q.beginPath(); q.arc(a - x0, flip(b2), hole, 0, 7); q.fill(); } },
        line: (pts, col, lw = 0.2) => { q.strokeStyle = col; q.lineWidth = lw; q.lineJoin = "round"; q.beginPath(); pts.forEach(([a, b2], i) => q[i ? "lineTo" : "moveTo"](a - x0, flip(b2))); q.stroke(); },
        text: (s, a, b2, size, col = "#fff", { rot = 0, align = "center", weight = 600 } = {}) => {
          q.save(); q.translate(a - x0, flip(b2)); q.rotate((-rot * Math.PI) / 180);
          if (down) q.scale(-1, 1);
          q.font = `${weight} ${size}px Archivo, Arial, sans-serif`; q.textAlign = align; q.textBaseline = "middle"; q.fillStyle = col; q.fillText(s, 0, 0); q.restore();
        },
      });
      tex = new T.CanvasTexture(c);
    }
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 8;
    const mesh = new T.Mesh(g, new T.MeshStandardMaterial({ map: tex, roughness: rough, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    this.extra.push(mesh);
    return this;
  }
  build(edges = true, angle = 30, ink = INK) {
    const g = new T.Group();
    for (const [mat, list] of this.bins) {
      const geo = list.length > 1 ? mergeGeometries(list) : list[0];
      const m = new T.Mesh(geo, MATS[mat]);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
      if (edges) g.add(new T.LineSegments(new T.EdgesGeometry(geo, angle), ink));
    }
    for (const m of this.extra) { m.receiveShadow = true; g.add(m); }
    return g;
  }
}
export const INK = new T.LineBasicMaterial({ color: "#16181a", transparent: true, opacity: 0.38 });
const INK_ON_LIGHT = INK.clone();                  // light parts keep dark outlines in dark mode too

function outline(x0, y0, x1, y1, r, holes) {
  const s = new T.Shape();
  s.moveTo(x0 + r, y0).lineTo(x1 - r, y0).absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0).lineTo(x1, y1 - r).absarc(x1 - r, y1 - r, r, 0, Math.PI / 2)
    .lineTo(x0 + r, y1).absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI).lineTo(x0, y0 + r).absarc(x0 + r, y0 + r, r, Math.PI, 1.5 * Math.PI);
  for (const [x, y, rad, len = 0] of holes) {
    const h = new T.Path();
    h.absarc(x + len / 2, y, rad, -Math.PI / 2, Math.PI / 2).absarc(x - len / 2, y, rad, Math.PI / 2, 1.5 * Math.PI);
    s.holes.push(h);
  }
  return s;
}
function pill(p, w, h, r, x = 0, y = 0) {
  const a = w / 2 - r, b = h / 2 - r;
  p.absarc(x + a, y - b, r, -Math.PI / 2, 0).absarc(x + a, y + b, r, 0, Math.PI / 2).absarc(x - a, y + b, r, Math.PI / 2, Math.PI).absarc(x - a, y - b, r, Math.PI, 1.5 * Math.PI);
}

function cadMesh(d, mat) {
  const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
  const q = new Int16Array(bytes(d.v)), pos = new Float32Array(q.length);
  for (let i = 0; i < q.length; i++) pos[i] = q[i] / 200;
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(pos, 3));
  g.setIndex(new T.BufferAttribute(d.wide ? new Uint32Array(bytes(d.i)) : new Uint16Array(bytes(d.i)), 1));
  g.computeVertexNormals();
  const m = new T.Mesh(g, MATS[mat]);
  m.castShadow = m.receiveShadow = true;
  const group = new T.Group();
  group.add(m, new T.LineSegments(new T.EdgesGeometry(g, 32), mat === "shell" ? INK_ON_LIGHT : INK));
  return group;
}

const SW = "rgba(255,255,255,.92)", PAD = "#d9dcdf", GOLD = "#d8b24c";
const row = (n, x, y, dx, dy, f) => { for (let i = 0; i < n; i++) f(x + dx * i, y + dy * i, i); };

function screw(k, x, y, z, len, dir = 1) {          // M2 pan head; dir = +1: head toward +z
  k.cyl(x, y, dir > 0 ? z : z - 1.3, dir > 0 ? z + 1.3 : z, 1.9, "tin", 20);
  k.cyl(x, y, dir > 0 ? z - len : z, dir > 0 ? z : z + len, 0.95, "tin", 12);
  const h = dir > 0 ? z + 1.3 : z - 1.3;
  k.box(x - 1.1, y - 0.2, h - 0.03, x + 1.1, y + 0.2, h + 0.03, "plastic").box(x - 0.2, y - 1.1, h - 0.03, x + 0.2, y + 1.1, h + 0.03, "plastic");
}

export function buildParts({ cad, screenTexture, pcbTop, pcbBottom }) {
  const P = {};
  P.back = cadMesh(cad.back, "shell");
  P.front = cadMesh(cad.front, "shell");
  P.knob = cadMesh(cad.knob, "knob");
  {
    const k = new Kit();
    for (const [x, y] of [[12.5, 5.5], [41, 5.5]]) screw(k, x, y, 1.35, 9, -1);
    P.back.add(k.build());
    const s = new Kit(), s2 = new Kit();
    screw(s, 11, -21, 113.9, 6); screw(s2, 44.5, -21, 113.9, 6);
    P.topScrews = new T.Group();
    for (const q of [s, s2]) { const g = q.build(); g.rotation.x = -Math.PI / 2; P.topScrews.add(g); }
  }

  // ------------------------------------------------ main board
  {
    const holes = [[2.35, 2.35], [2.35, 61.595], [51.05, 64.85], [27.94, 97.155]].map(([x, y]) => [bx(x), by(y), 1.1]);
    holes.push([bx(23.65), by(63.25), 1, 9]);
    const k = new Kit(), o = { r: 1.2, holes }, E = [bx(0), by(100), bx(54), by(0)];
    k.plate(...E, 13.8, TOP, "pcb", o);
    k.print(...E, TOP + 0.02, null, { ...o, image: pcbTop });
    k.print(...E, 13.78, null, { ...o, image: pcbBottom, down: true });
    for (const y of [34.29, 59.69]) {                                      // the two sockets the ESP32 plugs into
      k.box(bx(12.6), by(y) - 1.25, TOP, bx(50.9), by(y) + 1.25, TOP + 8.5, "plastic");
      row(15, bx(13.97), by(y), 2.54, 0, (x, q) => k.box(x - 0.45, q - 0.45, TOP + 8.45, x + 0.45, q + 0.45, TOP + 8.56, "chip"));
    }
    k.box(bx(10.4), by(48.9), TOP + 0.6, bx(20.1), by(42.5), TOP + 3.9, "chip");   // LM358, DIP-8
    row(4, bx(11.43), by(41.91), 2.54, 0, (x, q) => { k.box(x - 0.25, q - 0.4, TOP, x + 0.25, q + 0.2, TOP + 2.4, "tin"); k.box(x - 0.25, by(49.53) - 0.2, TOP, x + 0.25, by(49.53) + 0.4, TOP + 2.4, "tin"); });
    const res = (x0, y0, x1, y1) => {
      const v = x0 === x1, a = [bx(x0), by(y0)], b = [bx(x1), by(y1)], cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, z = TOP + 1.3;
      const tube = (r, len, off, mat) => { const g = new T.CylinderGeometry(r, r, len, 14).translate(0, off, 0); if (!v) g.rotateZ(Math.PI / 2); k.add(g.translate(cx, cy, z), mat); };
      tube(0.28, 10.2, 0, "tin"); tube(1.15, 6.2, 0, "res"); [-1.9, -0.6, 0.7, 2].forEach((d, i) => tube(1.19, 0.5, d, ["chip", "cap2", "chip", "ceramic"][i]));
      for (const e of [a, b]) k.cyl(e[0], e[1], TOP, z + 0.2, 0.28, "tin", 8);
    };
    res(6.35, 39.37, 6.35, 49.53); res(8.89, 39.37, 8.89, 49.53); res(21.59, 39.37, 21.59, 49.53); res(24.13, 39.37, 24.13, 49.53);
    res(6.35, 52.07, 6.35, 62.23); res(19.05, 54.61, 29.21, 54.61); res(34.92, 84.45, 34.92, 94.61);
    for (const [x, y] of [[17.78, 36.83], [27.94, 39.37]]) k.box(bx(x) - 2, by(y) - 0.9, TOP + 0.8, bx(x) + 2, by(y) + 0.9, TOP + 5, "ceramic");
    k.cyl(bx(10.16), by(57.15), TOP, TOP + 7, 2.5, "sleeve").cyl(bx(10.16), by(57.15), TOP + 7, TOP + 7.05, 2.1, "tin");
    const c = [40.6, 37.96];                                               // C1, 1000 uF, stands beside the dial
    k.cyl(...c, TOP, TOP + 12.4, 4, "sleeve", 32).cyl(...c, TOP + 12.4, TOP + 12.5, 3.5, "tin", 32);
    k.box(c[0] - 3.1, c[1] - 0.1, TOP + 12.48, c[0] + 3.1, c[1] + 0.1, TOP + 12.54, "chip").box(c[0] - 0.1, c[1] - 3.1, TOP + 12.48, c[0] + 0.1, c[1] + 3.1, TOP + 12.54, "chip");
    k.add(new T.CylinderGeometry(4.03, 4.03, 11.8, 10, 1, true, 2.7, 0.9).rotateX(Math.PI / 2).translate(c[0], c[1], TOP + 6), "pouch");
    k.box(27, 40.9, TOP, 33, 45.2, TOP + 4.6, "white").box(27.9, 41.6, TOP + 4.5, 32.1, 44.5, TOP + 4.65, "chip");   // JST battery socket
    for (const [x, y] of holes.slice(0, 4)) screw(k, x, y, TOP + 0.02, 6);
    P.board = k.build(true, 30, INK_ON_LIGHT);
  }

  // ------------------------------------------------ ESP32 DevKit
  {
    const z = TOP + 8.5, t = z + 1.6, x0 = 16.35, x1 = 68.15, y0 = 49.01, y1 = 77.71, k = new Kit();
    const holes = [[19.2, 75.2, 1.5], [65.2, 75.2, 1.5], [19.2, 51.5, 1.5], [65.2, 51.5, 1.5]];
    k.plate(x0, y0, x1, y1, z, t, "black", { r: 1.2, holes });
    const top = ["D23", "D22", "TX0", "RX0", "D21", "D19", "D18", "D5", "D17", "D16", "D4", "D2", "D15", "GND", "3V3"];
    const low = ["EN", "VP", "VN", "D34", "D35", "D32", "D33", "D25", "D26", "D27", "D14", "D12", "D13", "GND", "VIN"];
    k.print(x0, y0, x1, y1, t + 0.02, (d) => {
      d.fill("#17181b");
      row(15, 22.82, 76.06, 2.54, 0, (x, y, i) => { d.dot(x, y, 0.85, GOLD, 0.45); d.text(top[i], x, 74.55, 0.95, SW, { rot: 0 }); });
      row(15, 22.82, 50.66, 2.54, 0, (x, y, i) => { d.dot(x, y, 0.85, GOLD, 0.45); d.text(low[i], x, 52.2, 0.95, SW); });
      d.text("ESP32 DEVKIT V1", 53.5, 62.0, 1.1, SW);
      d.text("BOOT", 60.4, 72.9, 1, SW); d.text("EN", 60.8, 55.6, 1, SW);
      d.text("PWR", 46, 66.6, 0.8, SW, { rot: 90 });
    }, { r: 1.2, holes });
    k.box(16.5, 55.2, t, 42, 73.3, t + 0.8, "black");
    k.print(16.5, 55.2, 23.2, 73.3, t + 0.83, (d) => {
      d.fill("#1c1d20");
      const p = [[22.6, 56.2], [17.4, 56.2]];
      for (let i = 0; i < 4; i++) p.push([17.4, 58.2 + i * 4], [21.4, 58.2 + i * 4], [21.4, 60.2 + i * 4], [17.4, 60.2 + i * 4]);
      p.push([17.4, 72.2], [22.6, 72.2]);
      d.line(p, "#3b3426", 0.7);
    }, { r: 0.1 });
    k.box(23.4, 55.7, t + 0.8, 41.2, 72.8, t + 3.2, "shield");
    k.print(23.6, 55.9, 41, 72.6, t + 3.22, (d) => { d.fill("#cfc9bb"); d.text("ESP-WROOM-32", 32.3, 66.5, 1.7, "#5c574b"); d.text("FCC ID: 2AC7Z-ESPWROOM32", 32.3, 62.6, 0.95, "#6b6558"); d.dot(39.4, 57.3, 0.35, "#4e4a40"); }, { r: 0.4, rough: 0.35 });
    row(14, 24.2, 73.2, 1.27, 0, (x) => { k.box(x - 0.35, 73, t, x + 0.35, 73.6, t + 0.85, "gold"); k.box(x - 0.35, 54.9, t, x + 0.35, 55.5, t + 0.85, "gold"); });
    k.chip(52.4, 66.4, 9.4, 3.9, t, 1.6, 8);
    k.chip(51.8, 57.6, 3.4, 6.2, t, 1.6, 3, "y", 1.1);
    for (const y of [71.7, 56.2]) k.box(62.4, y - 1.6, t, 66.4, y + 1.6, t + 1.4, "tin").cyl(64.4, y, t + 1.4, t + 1.9, 0.9, "plastic", 16);
    for (const [x, y] of [[44.6, 71], [44.6, 69.3], [44.6, 60.5], [44.6, 58.8], [56.6, 59.5], [56.6, 57.6], [56.6, 55.7], [59.6, 68.8], [59.6, 66.8]]) k.smd(x, y, t);
    k.box(45.4, 63.8, t, 46.8, 64.6, t + 0.7, "white").box(45.4, 72.4, t, 46.8, 73.2, t + 0.7, "white");
    k.usb(69.85, 63.36, TOP + 11.5, "x");
    row(15, 22.82, 76.06, 2.54, 0, (x) => { for (const y of [76.06, 50.66]) k.box(x - 0.32, y - 0.32, z - 5.5, x + 0.32, y + 0.32, t + 0.9, "tin"); });
    for (const y of [76.06, 50.66]) k.box(21.55, y - 1.25, z - 0.02 - 1.4 + 1.4, 59.65, y + 1.25, z + 0.01, "plastic");
    P.esp = k.build();
  }

  // ------------------------------------------------ microSD module
  {
    const [x0, y0, x1, y1] = [4.5, 81.5, 46.5, 105.52], z = TOP + 0.3, t = z + 1.1, k = new Kit(), holes = [[6.7, 103.4, 1.1], [6.7, 83.6, 1.1]];
    k.plate(x0, y0, x1, y1, z, t, "blue", { r: 0.5, holes });
    k.print(x0, y0, x1, y1, t + 0.02, (d) => {
      d.fill("#0d5c94");
      ["GND", "VCC", "MISO", "MOSI", "SCK", "CS"].forEach((s, i) => { const y = 86.22 + 2.54 * i; d.dot(43.14, y, 0.85, PAD, 0.45); d.text(s, 41.6, y, 1.35, SW, { align: "right" }); });
      d.line([[24, 96], [28, 96], [31, 93], [38, 93]], "#2a7cb6", 0.3); d.line([[24, 92], [29, 92], [32, 89]], "#2a7cb6", 0.3);
      d.text("MicroSD Card Adapter", 20, 104.2, 1.2, SW); d.box(26.4, 95.4, 3.4, 1.6, SW); d.box(26.4, 98.4, 3.4, 1.6, SW);
    }, { r: 0.5, holes });
    k.box(7, 87, t, 22.6, 101.6, t + 1.75, "tin");
    k.box(8.2, 86.2, t, 10.5, 87, t + 1, "tin").box(19, 86.2, t, 21, 87, t + 1, "tin");
    row(8, 23, 89, 0, 1.45, (x, y) => k.box(x - 0.4, y - 0.3, t, x + 0.8, y + 0.3, t + 0.35, "gold"));
    k.print(7.2, 87.2, 22.4, 101.4, t + 1.77, (d) => { d.fill("#c9ccd0"); d.text("micro SD", 14.8, 94.4, 1.8, "#7d8185"); d.box(9, 89, 11.6, 10.6, "#b3b7bb", 0.2); }, { r: 0.3, rough: 0.35 });
    k.chip(32.8, 101.4, 5, 4.4, t, 1.1, 7);
    k.chip(34, 86.4, 6.4, 3.4, t, 1.6, 3, "x", 1.3);
    for (const [x, y] of [[28.1, 99.2], [28.1, 96.2], [37.5, 102.6], [37.5, 100.8], [37.5, 99], [26.8, 88.2], [26.8, 85.6]]) k.smd(x, y, t);
    row(6, 43.14, 86.22, 0, 2.54, (x, y) => k.cyl(x, y, TOP - 2.4, t + 0.8, 0.4, "tin", 10));
    P.sd = k.build();
    const c = new Kit();                                                   // the card, a separate piece so it can be pushed in
    c.plate(4.9, 88.6, 19.9, 99.6, t + 0.35, t + 1.05, "plastic", { r: 0.8 });
    c.print(5.4, 89.2, 14, 99, t + 1.07, (d) => { d.fill("#1a1b1f"); d.text("16 GB", 9.7, 94, 1.9, "#fff", { rot: 90 }); d.rect(12, 89.2, 0.8, 9.8, "#e67828"); }, { r: 0.4 });
    P.card = c.build();
  }

  // ------------------------------------------------ PCM5102A DAC
  {
    const [x0, y0, x1, y1] = [46.5, 80.24, 63.65, 112], z = TOP + 0.15, t = z + 1.4, k = new Kit();
    k.plate(x0, y0, x1, y1, z, t, "purple", { r: 1.6 });
    k.print(x0, y0, x1, y1, t + 0.02, (d) => {
      d.fill("#4a1f6b");
      ["FLT", "DEMP", "XSMT", "FMT", "A3V3", "AGND", "ROUT", "AGND", "LOUT"].forEach((s, i) => { const y = 87.24 + 2.54 * i; d.dot(48.1, y, 0.85, GOLD, 0.45); if (i < 8) d.text(s, 49.6, y, 0.95, SW, { align: "left" }); });
      ["SCK", "BCK", "DIN", "LCK", "GND", "VIN"].forEach((s, i) => { const x = 48.7 + 2.54 * i; d.dot(x, 82.04, 0.85, GOLD, 0.45); d.text(s, x, 83.9, 1, SW, { rot: 90, align: "left" }); });
    }, { r: 1.6 });
    k.chip(57.2, 95.4, 4.4, 6.5, t, 1.1, 10, "y", 0.9);
    for (const [x, y] of [[54.2, 101.6], [56.4, 101.6], [58.6, 101.6], [60.8, 101.6], [62, 98], [62, 96], [62, 93], [54.2, 88.6], [56.4, 88.6], [58.6, 88.6], [60.8, 88.6]]) k.smd(x, y, t, 0.9, 1.7, x === 62 ? "chip" : "cap2");
    k.box(51.2, 103.9, t, 63.2, 110.9, TOP + 7, "plastic");
    const tube = new T.Shape(), bore = new T.Path();
    tube.absarc(0, 0, 3, 0, 2 * Math.PI); bore.absarc(0, 0, 1.8, 0, 2 * Math.PI); tube.holes.push(bore);
    k.add(new T.ExtrudeGeometry(tube, { depth: 2.45, bevelEnabled: false, curveSegments: 14 }).rotateY(Math.PI / 2).translate(63.2, 107.4, TOP + 3.75), "plastic");
    k.xcyl(63.15, 63.3, 107.4, TOP + 3.75, 1.75, "chip");
    k.box(53, 111, t, 55, 111.6, TOP + 5, "gold").box(58, 103.2, t, 59.4, 103.9, TOP + 5, "gold").box(54, 103.2, t, 55.4, 103.9, TOP + 5, "gold").box(51.9, 105.2, TOP + 7, 54.6, 109.6, TOP + 7.08, "gold");
    row(9, 48.1, 87.24, 0, 2.54, (x, y) => k.cyl(x, y, TOP - 2.4, t + 0.7, 0.4, "tin", 10));
    row(6, 48.7, 82.04, 2.54, 0, (x, y) => k.cyl(x, y, TOP - 2.4, t + 0.7, 0.4, "tin", 10));
    P.dac = k.build();
  }

  // ------------------------------------------------ TP4056 charger
  {
    const [x0, y0, x1, y1] = [45.27, 1.7, 62.67, 30.5], z = TOP + 0.1, t = z + 1.15, k = new Kit();
    k.plate(x0, y0, x1, y1, z, t, "blue", { r: 0.4 });
    k.print(x0, y0, x1, y1, t + 0.02, (d) => {
      d.fill("#0d6aa0");
      for (const [x, s] of [[60.97, "OUT-"], [57.66, "B-"], [50.16, "B+"], [46.87, "OUT+"]]) { d.rect(x - 1.2, 27.4, 2.4, 2.4, PAD); d.dot(x, 28.6, 0.5, "#9ea2a6"); d.text(s, x, 25.7, 1.1, SW, { rot: 90 }); }
      for (const x of [47, 61]) { d.rect(x - 1.1, 2.6, 2.2, 2.4, PAD); d.dot(x, 3.8, 0.5, "#9ea2a6"); }
      d.text("+", 47, 6.2, 1.8, SW); d.text("-", 61, 6.2, 1.8, SW);
      d.text("4056  HW-373", 61.7, 15, 1.2, SW, { rot: 90 });
    }, { r: 0.4 });
    k.chip(50, 23, 2.8, 1.6, t, 1.1, 3, "x", 0.6).chip(55.9, 22.6, 4.8, 3.2, t, 1.3, 4, "x", 0.8).chip(54.4, 14.4, 3.8, 4.9, t, 1.4, 4, "y", 1);
    k.box(46.4, 16.6, t, 47.9, 18.8, t + 0.7, "white").box(46.4, 11.6, t, 47.9, 13.8, t + 0.7, "white");
    for (const [x, y] of [[50, 19.4], [51.6, 19.4], [49.6, 16], [49.6, 13], [59.4, 17.4], [59.4, 14.6], [59.4, 11.8], [51.6, 9.4], [55.4, 9.4]]) k.smd(x, y, t, 0.9, 1.7, "cap2");
    k.usb(53.97, 0.4, TOP + 2.75, "y");
    for (const x of [60.97, 57.66, 50.16, 46.87]) k.cyl(x, 28.5, TOP - 2.4, t + 0.5, 0.45, "tin", 10);
    P.charger = k.build();
  }

  // ------------------------------------------------ MT3608 boost
  {
    const [x0, y0, x1, y1] = [9, 9.95, 26.2, 46.95], z = TOP + 0.5, t = z + 1.3, k = new Kit();
    k.plate(x0, y0, x1, y1, z, t, "blue2", { r: 1.4 });
    k.print(x0, y0, x1, y1, t + 0.02, (d) => {
      d.fill("#0b4f86");
      for (const [x, y, s] of [[23.6, 44.6, "VOUT+"], [11.6, 44.6, "VOUT-"], [23.6, 12.3, "VIN+"], [11.6, 12.3, "VIN-"]]) { d.rect(x - 1.5, y - 2, 3, 4, PAD); d.text(s, x < 17 ? x + 2.7 : x - 2.7, y, 1.15, SW, { rot: 90 }); }
      d.text("HW-045", 17.6, 44.4, 1.3, SW); d.box(14.7, 18.2, 11, 11, SW, 0.18);
    }, { r: 1.4 });
    k.box(8.4, 30.2, t, 19.8, 40, TOP + 9.1, "trim").xcyl(6.7, 8.4, 38.4, TOP + 7.6, 1.1, "brass", 16);
    k.print(8.8, 30.6, 19.4, 39.6, TOP + 9.12, (d) => { d.fill("#1767c4"); d.text("3296", 14.1, 36.4, 1.9, "#0b356a"); d.text("W104", 14.1, 33.6, 1.9, "#0b356a"); }, { r: 0.1 });
    k.box(15.3, 18.8, t, 25.3, 28.6, t + 1, "tin").cyl(20.3, 23.7, t + 0.6, t + 4, 4.7, "chip", 32).cyl(20.3, 23.7, t + 4, t + 4.1, 3.4, "plastic", 32);
    k.box(22.2, 32.4, t, 25, 38.6, t + 2, "chip").box(22.7, 31.6, t, 24.5, 39.4, t + 0.5, "tin");
    k.smd(11.6, 27.6, t, 3.6, 1.9).smd(11.6, 18.4, t, 3.6, 1.9).smd(20.4, 29.9, t, 2, 1.1).chip(11.6, 23, 2.9, 1.7, t, 1.1, 3, "x", 0.7);
    for (const [x, y] of [[23.6, 44.65], [11.6, 44.65], [23.6, 12.24], [11.6, 12.24]]) k.cyl(x, y, TOP - 2.4, t + 0.7, 0.45, "tin", 10).cyl(x, y, t, t + 0.6, 1.1, "tin", 14, 0.5);
    P.boost = k.build();
  }

  // ------------------------------------------------ PAM8403 amplifier (under the ESP32)
  {
    const [x0, y0, x1, y1] = [40.96, 52.17, 58.76, 73.77], z = TOP + 2.2, t = z + 1.2, k = new Kit();
    k.plate(x0, y0, x1, y1, z, t, "green", { r: 0.3 });
    const pins = [[55.09, 54.62, "L+"], [57.61, 54.62, "L-"], [46.93, 71.62, "+"], [44.41, 71.62, "-"], [57.61, 71.62, "L"], [55.09, 71.62, "G"]];
    k.print(x0, y0, x1, y1, t + 0.02, (d) => {
      d.fill("#11714a");
      for (const [x, y, s] of pins) { d.dot(x, y, 0.95, PAD, 0.45); d.text(s, x, y + (y > 60 ? -1.9 : 1.9), 1.2, SW); }
      for (const [x, y] of [[52.55, 71.62], [42.7, 54.62], [45.2, 54.62]]) d.dot(x, y, 0.95, PAD, 0.45);
      d.text("OUT", 50.8, 54.6, 1.2, SW); d.text("5V", 45.7, 67.9, 1.1, SW); d.text("PAM8403", 43.2, 63, 1.4, SW, { rot: 90 });
    }, { r: 0.3 });
    k.chip(50, 63, 3.9, 9.9, t, 1.5, 8, "y", 1.1);
    for (const [x, y] of [[45, 65.2], [45, 62], [45, 58.8], [55.4, 66.6], [55.4, 59.4], [47.6, 69.6], [51.6, 69.4]]) k.smd(x, y, t, 1.1, 2, "cap2");
    for (const [x, y] of pins) k.cyl(x, y, TOP - 2.2, t + 0.7, 0.4, "tin", 10);
    P.amp = k.build();
  }

  // ------------------------------------------------ EC11 encoder
  {
    const [x, y] = SHAFT, k = new Kit();
    k.box(x - 6.25, y - 6.25, TOP + 0.5, x + 6.25, y + 6.25, TOP + 6.42, "tin").box(x - 6, y - 6.6, TOP, x + 6, y + 6.6, TOP + 2.2, "plastic");
    k.box(x - 6.7, y - 1.3, TOP - 2, x - 6.2, y + 1.3, TOP + 4, "tin").box(x + 6.2, y - 1.3, TOP - 2, x + 6.7, y + 1.3, TOP + 4, "tin");
    for (let i = 0; i < 6; i++) k.cyl(x, y, TOP + 6.42 + i * 1.147, TOP + 6.42 + i * 1.147 + 0.75, 3.5, "tin", 28).cyl(x, y, TOP + 7.17 + i * 1.147, TOP + 7.567 + i * 1.147, 3.2, "tin", 28);
    const z0 = TOP + 13.3, z1 = TOP + 20.1;
    k.cyl(x, y, z0, z1 - 4.3, 2.9, "tin", 28);
    for (const s of [-1, 1]) {                                             // the split knurled end
      const h = new T.Shape(), a = Math.asin(0.62 / 2.9);
      h.absarc(0, 0, 2.9, a, Math.PI - a);
      k.add(new T.ExtrudeGeometry(h, { depth: 4.3, bevelEnabled: false, curveSegments: 10 }).rotateZ(s > 0 ? 0 : Math.PI).translate(x, y, z1 - 4.3), "tin");
    }
    for (let i = 0; i < 26; i++) { const a = (i / 26) * 2 * Math.PI; if (Math.abs(Math.sin(a)) > 0.24) k.cyl(x + 2.9 * Math.cos(a), y + 2.9 * Math.sin(a), z0 + 1.2, z1 - 0.3, 0.16, "tin", 5); }
    row(3, x - 2.5, y + 7.5, 2.5, 0, (a, b) => k.box(a - 0.4, b - 0.6, TOP - 2.4, a + 0.4, b - 0.3, TOP + 1.5, "tin"));
    row(2, x - 2.5, y - 7, 5, 0, (a, b) => k.box(a - 0.4, b, TOP - 2.4, a + 0.4, b + 0.3, TOP + 1.5, "tin"));
    P.encoder = k.build();
  }

  // ------------------------------------------------ screen
  {
    const [x0, y0, x1, y1] = [4.5, 52.35, 66.5, 89.65], k = new Kit(), zb = 33.6, zt = 35.2;
    const holes = [[6.65, 57.1, 1.15], [6.65, 84.9, 1.15], [64.35, 57.1, 1.15], [64.35, 84.9, 1.15]];
    k.plate(x0, y0, x1, y1, zb, zt, "black", { r: 1, holes });
    k.print(x0, y0, x1, y1, zb - 0.02, (d) => {
      d.fill("#121316");
      ["GND", "VCC", "SCL", "SDA", "RST", "DC", "CS"].forEach((s, i) => { const y = 63.38 + 2.54 * i; d.dot(6.4, y, 0.85, GOLD, 0.45); d.text(s, 9.2, y, 1.2, SW, { rot: 0 }); });
      d.text("2.0TFTSPI", 41, 71, 2.6, SW, { rot: 90 }); d.text("GMT020-02-7P", 48, 71, 2.6, SW, { rot: 90 }); d.text("VER:1.3", 52.5, 71, 1.8, SW, { rot: 90 });
    }, { r: 1, holes, down: true });
    for (let i = 0; i < 6; i++) for (const x of [20, 24]) k.box(x, 64 + i * 2, zb - 0.6, x + 1.8, 65 + i * 2, zb, i % 2 ? "chip" : "cap2");
    k.box(24, 77.5, zb - 1.1, 26.8, 79.4, zb, "chip");
    k.box(10, 53.2, zt, 61, 88.8, SCREEN_TOP - 0.25, "white");
    k.box(10.7, 54, SCREEN_TOP - 0.3, 60.6, 88, SCREEN_TOP - 0.05, "glass");
    row(16, 55.4, 66, 0, 0.6, (x, y) => k.box(x, y, SCREEN_TOP - 0.05, x + 4.6, y + 0.18, SCREEN_TOP - 0.035, "cap2"));
    row(7, 6.4, 63.38, 0, 2.54, (x, y) => k.box(x - 0.32, y - 0.32, zb - 3, x + 0.32, y + 0.32, zt + 0.6, "tin"));
    k.box(5.1, 62.1, zb - 1.6, 7.7, 79.9, zb, "plastic");
    P.screen = k.build();
    const m = new T.Mesh(new T.PlaneGeometry(40.8, 30.6), new T.MeshBasicMaterial({ map: screenTexture, toneMapped: false }));
    m.position.set(32.7, 71, SCREEN_TOP - 0.03);
    m.name = "picture";
    P.screen.add(m);
    P.picture = m;
  }

  // ------------------------------------------------ APDS-9960 board
  {
    const [x0, y0, x1, y1] = [30.6, 91.8, 51, 107], z = FACE_IN - 3.27, t = z + 1.6, k = new Kit(), holes = [[43.2, 104.9, 1.2], [43.2, 93.9, 1.2]];
    k.plate(x0, y0, x1, y1, z, t, "purple", { r: 0.6, holes });
    const pic = (d) => { d.fill("#4a1f6b"); ["VL", "GND", "VCC", "SDA", "SCL", "INT"].forEach((s, i) => { const y = 93.05 + 2.54 * i; d.dot(49.6, y, 0.85, GOLD, 0.45); d.text(s, 47.9, y, 1.1, SW, { align: "right" }); }); d.text("APDS-9960", 40.6, 99.4, 1.3, SW, { rot: 90 }); };
    k.print(x0, y0, x1, y1, t + 0.02, pic, { r: 0.6, holes });
    const [x, y] = SENSOR;
    k.box(x - 1.95, y - 1.2, t, x + 1.95, y + 1.2, FACE_IN - 0.02, "chip").cyl(x - 1.1, y, FACE_IN - 0.05, FACE_IN, 0.55, "glass", 18).cyl(x + 1, y, FACE_IN - 0.05, FACE_IN, 0.75, "glass", 18);
    k.smd(34, 103.2, t).smd(37, 103.2, t).smd(34, 95.4, t).smd(37, 95.4, t);
    row(6, 49.6, 93.05, 0, 2.54, (a, b) => k.box(a - 0.32, b - 0.32, z - 3, a + 0.32, b + 0.32, t + 0.6, "tin"));
    P.sensor = k.build();
  }

  // ------------------------------------------------ battery and speaker
  {
    const k = new Kit();
    k.add(new T.ExtrudeGeometry(outline(9.6, 70.5, 61.4, 101, 1.6, []), { depth: 7.4, bevelEnabled: true, bevelSize: 1.1, bevelThickness: 1.2, bevelSegments: 3, curveSegments: 6 }).translate(0, 0, 3.3), "pouch");
    k.box(8.45, 98.8, 1.98, 62.55, 104.4, 12, "tape").box(8.45, 72.6, 1.97, 62.55, 76.2, 12.03, "tape");
    const pic = (d) => { d.fill("#c3c7cc"); d.text("Li-Po  3.7 V  2000 mAh", 35.5, 89, 3, "#2a2c30"); d.text("103554", 35.5, 84.4, 2.2, "#55585d"); };
    k.print(12, 78, 59, 97, 11.93, pic, { r: 0.2, rough: 0.4 });
    P.battery = k.build(true, 40, INK_ON_LIGHT);
    const s = new Kit(), [a0, b0, a1, b1] = [18, 16.5, 53, 41.5];
    s.plate(a0, b0, a1, b1, 3, 9, "plastic", { r: 2 });
    const rim = outline(a0, b0, a1, b1, 2, []), hole = new T.Path();
    pill(hole, 31, 21, 10.4, 35.5, 29); rim.holes.push(hole);
    s.add(new T.ExtrudeGeometry(rim, { depth: 1, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, 2), "plastic");
    const cone = new T.Shape(), roll = new T.Shape(); pill(cone, 21, 11.5, 5.6); pill(roll, 27, 17.4, 8.6);
    s.add(new T.ExtrudeGeometry(roll, { depth: 0.5, bevelEnabled: true, bevelSize: 0.8, bevelThickness: 0.5, bevelSegments: 3, curveSegments: 12 }).translate(35.5, 29, 2.75), "cone");
    s.add(new T.ExtrudeGeometry(cone, { depth: 0.3, bevelEnabled: true, bevelSize: 1.4, bevelThickness: 0.35, bevelSegments: 2, curveSegments: 12 }).translate(35.5, 29, 2.3), "sleeve");
    s.print(a0 + 1, b0 + 1, a1 - 1, b1 - 1, 9.02, (d) => { d.fill("#131417"); d.text("4\u03a9 3W", 35.5, 30.6, 4, "#b9bcc0"); d.text("3525", 35.5, 25.4, 2.4, "#7d8186"); }, { r: 1.4 });
    P.speaker = s.build();
  }

  // ------------------------------------------------ the three SS12D10 switches with their printed caps
  P.switches = [
    { name: "speaker", cad: "cap speaker on/off (J3)", o: [20.6, 115, 20.4], n: [0, 1, 0], u: [-1, 0, 0] },
    { name: "power", cad: "cap power (J5)", o: [71, 37.5, 20.4], n: [1, 0, 0], u: [0, 1, 0] },
    { name: "hold", cad: "cap HOLD (J4)", o: [24.1, 0, 20.4], n: [0, -1, 0], u: [1, 0, 0] },
  ].map((d) => {
    const g = new T.Group(), k = new Kit(), lever = new Kit();
    k.box(-4.3, -1.9, -6.4, 4.3, 1.9, -2.5, "tin").box(-2.2, -0.9, -2.55, 2.2, 0.9, -2.48, "plastic");
    row(3, -3, 0, 3, 0, (x) => k.box(x - 0.3, -0.15, -9.4, x + 0.3, 0.15, -6.4, "tin"));
    lever.box(-0.75, -0.75, -2.5, 0.75, 0.75, 0.2, "plastic");
    const n = new T.Vector3(...d.n), u = new T.Vector3(...d.u), basis = new T.Matrix4().makeBasis(u, n.clone().cross(u), n).setPosition(...d.o);
    g.applyMatrix4(basis);
    g.add(k.build());
    const slide = new T.Group();
    slide.add(lever.build());
    const cap = cadMesh(cad[d.cad], "cap");
    cap.applyMatrix4(basis.clone().invert());
    slide.add(cap);
    g.add(slide);
    return { ...d, group: g, slide };
  });
  return P;
}

// Wires: [part, point, direction] to [part, point, direction], colour. Points are in case millimetres.
const RAIN = ["#17181b", "#f1f1ee", "#9da0a4", "#5a2d91", "#1b57b8", "#16875a", "#f0c419"];
const YEL = "#f0c419", RED = "#c4201d", BLK = "#17181b";
export const WIRES = [
  ...RAIN.map((c, i) => ["board", [bx(29.21 + 2.54 * i), by(31.75), TOP], [0, 0.1, 1], "screen", [6.4, 63.38 + 2.54 * i, 30.8], [0.25, 0, -1], c, 0.55]),
  ...[1, 2, 3, 4].map((i) => ["board", [bx(19.05 + 2.54 * i), by(3.17), TOP], [0, 0, 1], "sensor", [49.6, 93.05 + 2.54 * i, 30.4], [0, 0, -1], RAIN[[0, 0, 1, 4, 5][i]], 0.5]),
  ...[[RED, 24.13, 50.4], [BLK, 26.67, 48.4]].map(([c, x, sx]) => ["board", [bx(x), by(67.31), TOP + 0.5], [0, 0.2, 1], "speaker", [sx, 41.6, 6], [0, 1, 0.2], c, 0.5]),
  ...[[RED, 28.8, 27], [BLK, 31, 29.5]].map(([c, x, sx]) => ["board", [x, 43, TOP + 4.6], [0, 0.2, 1], "battery", [sx, 71, 9.5], [0, -1, 0.1], c, 0.6]),
  ...[8.89, 11.43, 13.97].map((x, i) => ["board", [bx(x), by(3.17), TOP], [0, 0, 1], "sw0", [23.6 - 3 * i, 105.8, 20.4], [0, -1, 0], YEL, 0.55]),
  ...[69.85, 72.39].map((y, i) => ["board", [bx(49.53), by(y), TOP], [0, 0, 1], "sw1", [61.7, 40.5 - 3 * i, 20.4], [-1, 0, 0], YEL, 0.55]),
  ...[19.05, 21.59].map((x, i) => ["board", [bx(x), by(97.79), TOP], [0, 0, 1], "sw2", [24.1 + 3 * i, 9.2, 20.4], [0, 1, 0], YEL, 0.55]),
];
