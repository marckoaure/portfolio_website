// The player's own software: Firmware/PCB_PortraitPlayer/PCB_PortraitPlayer.ino (build 2026-12-07) redrawn in
// JavaScript. Same 320 x 240 layout, same colours, same controls. Not ported: the hidden games, the charging
// guess and deep sleep. Names follow the sketch so the two can be compared side by side.
import { FONT } from "./font.js";

const glyphs = Uint8Array.from(atob(FONT), (c) => c.charCodeAt(0));
const W = 320, H = 240;
const ROWS = 7, ROW_H = 26, LIST_Y = 30, NAME_CHARS = 25, TITLE_CHARS = 14, TITLE_LINES = 3;
const RIGHT_X = 142, FOOT_Y = 214, TILE_W = 154, TILE_H = 88, TILE_GAP = 4, TILE_X0 = 4, TILE_Y0 = 30;
const DISC_X = 70, DISC_Y = 120, DISC_R = 58, LABEL_R = 21;
const VOL_START = 9, VOL_MAX = 20, VOL_RANGE_DB = 20;
const DIM_MS = 15000, OFF_MS = 60000, TOAST_MS = 900, GESTURE_COOLDOWN_MS = 400, BOOT_MS = 1100;
const SETTINGS_SLOT = -1, EMPTY = -2;

const rgb = (r, g, b) => `rgb(${r & 0xf8},${g & 0xfc},${b & 0xf8})`;      // the panel shows 16-bit colour
const BLACK = "#000", WHITE = "#fff", YELLOW = "#ff0", GREEN = "#0f0", ORANGE = rgb(255, 165, 0), MAGENTA = "#f0f";
const C_BAR = rgb(20, 60, 140), C_SELECT = rgb(120, 200, 255), C_DIM = rgb(90, 90, 90), C_TRACK = rgb(40, 40, 40);
const C_DISC = rgb(30, 30, 30), C_GROOVE = rgb(60, 60, 60), C_TILE = rgb(28, 32, 44), C_ICON = rgb(150, 150, 150);
const LABELS = [[230, 120, 40], [60, 170, 220], [200, 70, 150], [90, 190, 90], [230, 200, 50], [210, 60, 60]];

class Tft {
  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.width = W;
    this.canvas.height = H;
    this.g = this.canvas.getContext("2d");
    this.dirty = true;
  }
  rect(x, y, w, h, c) {
    this.g.fillStyle = c;
    this.g.fillRect(x, y, w, h);
    this.dirty = true;
  }
  frame(x, y, w, h, c) {
    this.rect(x, y, w, 1, c); this.rect(x, y + h - 1, w, 1, c);
    this.rect(x, y, 1, h, c); this.rect(x + w - 1, y, 1, h, c);
  }
  disc(cx, cy, r, c) {
    for (let dy = -r; dy <= r; dy++) {
      const dx = Math.floor(Math.sqrt(r * r + r * 0.8 - dy * dy) || 0);
      this.rect(cx - dx, cy + dy, 2 * dx + 1, 1, c);
    }
  }
  ring(cx, cy, r, c) {
    const n = Math.ceil(r * 8);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI;
      this.rect(Math.round(cx + r * Math.cos(a)), Math.round(cy + r * Math.sin(a)), 1, 1, c);
    }
  }
  tri(ax, ay, bx, by, cx, cy, c) {
    this.g.fillStyle = c;
    this.g.beginPath();
    this.g.moveTo(ax, ay); this.g.lineTo(bx, by); this.g.lineTo(cx, cy);
    this.g.fill();
    this.dirty = true;
  }
  text(s, x, y, size, c) {
    this.g.fillStyle = c;
    for (const ch of s) {
      const code = ch.charCodeAt(0) & 255;
      for (let col = 0; col < 5; col++) {
        const bits = glyphs[code * 5 + col];
        for (let row = 0; row < 8; row++) if (bits & (1 << row)) this.g.fillRect(x + col * size, y + row * size, size, size);
      }
      x += 6 * size;
    }
    this.dirty = true;
  }
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// The font only has plain letters: drop accents, show anything else as "?".
export const plain = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[‘’]/g, "'").replace(/[^\x20-\x7e]/g, "?");
const cut = (s, n) => (s.length > n ? s.slice(0, n - 2) + ".." : s);

export class Device {
  constructor(audio, say) {
    this.audio = audio;
    this.say = say;                         // tells the page what just happened, in words
    this.tft = new Tft();
    this.power = true;
    this.hold = false;
    this.speakerSwitch = true;
    this.volume = VOL_START;
    this.output = 0;                        // 0 = Speaker, 1 = Earphones
    this.backlight = 1;
    this.folders = [];
    audio.onEnded = () => this.songEnded();
    audio.onError = (track) => this.songFailed(track);
    audio.onBlocked = () => {                // browsers allow sound only after one real click or key press
      if (this.mode !== "PLAYING") return;
      this.paused = true;
      this.drawPauseState();
      this.say("Your browser wants one click before it plays sound. Click the knob, then play again.");
    };
  }

  // ------------------------------------------------------------ card and power
  setCard(folders) {                        // [{ name, songs: [{ title, ... }] }]
    this.folders = folders;
    if (this.power) this.boot();
  }

  boot() {
    this.audio.stop();
    this.lists = [{ name: "All songs", songs: this.folders.flatMap((f) => f.songs).slice(0, 100) }, ...this.folders];
    this.buildHome();
    Object.assign(this, { mode: "BOOT", menuSel: 0, selected: 0, firstShown: 0, list: 0, songs: [], playing: -1, paused: false,
      shuffle: false, order: [], orderPos: 0, toastUntil: 0, aboutTaps: 0, aboutFirst: 0, lastGesture: 0, screen: "ON", backlight: 1 });
    this.tft.rect(0, 0, W, H, BLACK);
    this.bootAt = performance.now();
    this.lastInput = this.bootAt;
    this.applyOutput();
  }

  setPower(on) {
    if (on === this.power) return;
    this.power = on;
    if (on) {
      this.boot();
      this.say("Power on. The sensor calibrates for a second, then Home opens.");
    } else {
      this.audio.stop();
      this.mode = "OFF";
      this.backlight = 0;
      this.tft.rect(0, 0, W, H, BLACK);
      this.say("Power off. The battery is cut from the board.");
    }
  }

  setHold(on) {
    this.hold = on;
    this.say(on ? "Hold on: swipes are ignored, the knob still works." : "Hold off: swipes work again.");
    if (!this.live()) return;
    this.poke();
    this.drawIndicators();
    this.toast(on ? "HOLD ON" : "HOLD OFF");
  }

  setSpeakerSwitch(on) {
    this.speakerSwitch = on;
    this.applyOutput();
    this.say(on ? "Speaker connected." : this.output ? "Speaker cut off. The headphone jack still plays."
      : "Speaker cut off. Set Output to Earphones in Settings to keep listening.");
  }

  live() { return this.power && this.mode !== "BOOT" && this.mode !== "OFF" && this.screen !== "DARK"; }

  poke() {                                  // someone is here: keep the screen awake
    this.lastInput = performance.now();
    if (!this.power || this.screen === "ON") return;
    const wasDark = this.screen === "DARK";
    this.screen = "ON";
    this.backlight = 1;
    if (wasDark && this.mode !== "BOOT") this.redraw();
    this.tft.dirty = true;
  }

  tick(now) {
    if (!this.power) return;
    if (this.mode === "BOOT") {
      if (now - this.bootAt > BOOT_MS) this.showMenu();
      return;
    }
    const idle = now - this.lastInput;
    if (this.screen === "ON" && idle > DIM_MS) { this.screen = "DIM"; this.backlight = 0.35; this.tft.dirty = true; }
    else if (this.screen === "DIM" && idle > OFF_MS) { this.screen = "DARK"; this.backlight = 0; this.tft.dirty = true; }
    if (this.toastUntil && now > this.toastUntil) { this.toastUntil = 0; this.drawFooter(); }
    if (this.mode === "PLAYING" && !this.paused && now - (this.lastProgress || 0) > 500) {
      this.lastProgress = now;
      this.drawProgress();
    }
  }

  // ------------------------------------------------------------ inputs
  turn(clicks) {
    if (!this.power || this.mode === "BOOT") return this.dead();
    this.poke();
    if (this.mode === "PLAYING") {
      this.setVolume(this.volume + clicks);
      this.drawVolume();
      this.say(`Volume ${this.volume} of ${VOL_MAX}.`);
    } else this.moveSelection(clicks);
  }

  press() {
    if (!this.power || this.mode === "BOOT") return this.dead();
    this.poke();
    if (this.mode === "MENU") this.pickTile(this.selected);
    else if (this.mode === "SETTINGS") this.pickSetting(this.selected);
    else if (this.mode === "BROWSE") this.selected === 0 ? this.showMenu() : this.playPicked(this.selected - 1);
    else {
      this.stopSong();
      this.showBrowse();
      this.say("Stopped. Back to the song list.");
    }
  }

  longPress() {
    if (this.power && this.mode === "PLAYING") { this.poke(); this.togglePause(); } else this.press();
  }

  gesture(g) {
    if (!this.power || this.mode === "BOOT") return this.dead();
    const now = performance.now();
    if (now - this.lastGesture < GESTURE_COOLDOWN_MS) return;
    this.lastGesture = now;
    if (this.hold) return this.say("Hold is on, so the swipe is ignored. Slide the HOLD switch back.");
    this.poke();
    if (this.mode === "MENU") {
      if (g === "DOWN") this.homePage(1);
      else if (g === "UP") this.homePage(-1);
      else if (g === "RIGHT") this.pickTile(this.selected);
      else this.say("On Home: swipe right opens the tile, up and down change the page.");
    } else if (this.mode === "SETTINGS") {
      if (g === "LEFT") this.showMenu();
      else if (g === "RIGHT") this.pickSetting(this.selected);
    } else if (this.mode === "BROWSE") {
      if (g === "DOWN") this.moveSelection(ROWS);
      else if (g === "UP") this.moveSelection(-ROWS);
      else if (g === "RIGHT" && this.selected > 0) this.playPicked(this.selected - 1);
      else if (g === "LEFT") this.showMenu();
      else if (g === "WIGGLE" && this.songs.length) this.shufflePlay();
    } else if (g === "RIGHT" || g === "LEFT") {
      const next = this.songAfter(g === "RIGHT" ? 1 : -1);
      if (this.playAndShow(next)) this.toast(g === "RIGHT" ? "NEXT >>" : "<< PREV");
    } else if (g === "UP" || g === "DOWN") {
      this.setVolume(this.volume + (g === "UP" ? 2 : -2));
      this.drawVolume();
      this.toast(g === "UP" ? "VOL +" : "VOL -");
      this.say(`Volume ${this.volume} of ${VOL_MAX}.`);
    } else if (g === "HOLD") this.togglePause();
    else if (g === "WIGGLE") {
      if (this.shuffle) {
        this.shuffle = false;
        this.drawFooter();
        this.toast("SHUFFLE OFF");
        this.say("Shuffle off.");
      } else this.shufflePlay();
    }
  }

  dead() { if (!this.power) this.say("The player is off. Slide the power switch on."); }

  // ------------------------------------------------------------ sound
  gainForStep(step) {
    return step <= 0 ? 0 : Math.pow(10, ((step - VOL_MAX) * VOL_RANGE_DB) / (VOL_MAX - 1) / 20);
  }
  setVolume(v) { this.volume = clamp(v, 0, VOL_MAX); this.applyOutput(); }
  applyOutput() {
    const heard = this.output === 1 || this.speakerSwitch;
    this.audio.route(this.output === 0, heard ? this.gainForStep(this.volume) : 0);
  }
  stopSong() { this.audio.stop(); this.paused = false; }
  playAndShow(i) {
    if (!this.songs[i]) return false;
    this.playing = i;
    this.paused = false;
    this.selected = i + 1;
    this.mode = "PLAYING";
    this.audio.play(this.songs[i]);
    this.drawNowPlaying();
    this.say(`Playing ${this.songs[i].title}.`);
    return true;
  }
  togglePause() {
    this.paused = !this.paused;
    this.paused ? this.audio.pause() : this.audio.resume();
    this.drawPauseState();
    this.toast(this.paused ? "PAUSE" : "PLAY");
    this.say(this.paused ? "Paused." : "Playing.");
  }
  songEnded() { if (this.mode === "PLAYING") this.playAndShow(this.songAfter(1)); }
  songFailed(track) {
    if (this.mode !== "PLAYING") return;
    this.stopSong();
    this.showBrowse();
    this.say(`This browser could not play ${track.title}. Try an MP3 file.`);
  }
  makeShuffle(first) {
    const n = this.songs.length;
    this.order = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.order[i], this.order[j]] = [this.order[j], this.order[i]];
    }
    const k = first >= 0 ? this.order.indexOf(first) : n > 1 && this.order[0] === this.playing ? 1 : 0;
    [this.order[0], this.order[k]] = [this.order[k], this.order[0]];
    this.orderPos = 0;
  }
  songAfter(dir) {
    const n = this.songs.length;
    if (!this.shuffle) return (this.playing + dir + n) % n;
    this.orderPos += dir;
    if (this.orderPos >= n) this.makeShuffle(-1);
    else if (this.orderPos < 0) this.orderPos = n - 1;
    return this.order[this.orderPos];
  }
  playPicked(i) { if (this.shuffle) this.makeShuffle(i); this.playAndShow(i); }
  shufflePlay() {
    this.shuffle = true;
    this.makeShuffle(-1);
    if (this.playAndShow(this.order[0])) { this.toast("SHUFFLE ON"); this.say(`Shuffle on. Playing ${this.songs[this.playing].title}.`); }
  }

  // ------------------------------------------------------------ screens
  redraw() {
    if (this.mode === "PLAYING") return this.drawNowPlaying();
    this.toastUntil = 0;
    this.tft.rect(0, 0, W, H, BLACK);
    this.drawStatus();
    this.drawList();
    this.drawFooter();
  }
  rowCount() { return this.mode === "MENU" ? this.home.length : this.mode === "SETTINGS" ? 3 : this.songs.length + 1; }
  keepVisible() {
    if (this.selected < this.firstShown) this.firstShown = this.selected;
    if (this.selected >= this.firstShown + ROWS) this.firstShown = this.selected - ROWS + 1;
  }
  moveSelection(by) {
    if (this.mode === "MENU") return this.moveHome(by);
    this.selected = clamp(this.selected + by, 0, this.rowCount() - 1);
    this.keepVisible();
    this.drawList();
    this.drawFooter();
    this.say(this.rowText(this.selected));
  }
  rowText(i) {
    if (i === 0) return "< Home";
    if (this.mode === "SETTINGS") return i === 1 ? (this.output ? "Output: Earphones" : "Output: Speaker") : "About";
    return this.songs[i - 1].title;
  }
  showBrowse() { this.mode = "BROWSE"; this.keepVisible(); this.redraw(); }
  showMenu() {
    this.mode = "MENU";
    this.selected = this.home[this.menuSel] === EMPTY ? 0 : this.menuSel;
    this.firstShown = 0;
    this.redraw();
    this.say(`Home. ${this.tileName(this.selected)} is selected.`);
  }
  openList(i) {
    this.menuSel = this.home.indexOf(i);
    this.list = i;
    this.songs = this.lists[i].songs;
    this.selected = this.songs.length ? 1 : 0;
    this.firstShown = 0;
    this.showBrowse();
    this.say(`${this.lists[i].name}: ${this.songs.length} ${this.songs.length === 1 ? "song" : "songs"}.`);
  }
  pickTile(slot) {
    const item = this.home[slot];
    if (item >= 0) return this.openList(item);
    if (item !== SETTINGS_SLOT) return;
    Object.assign(this, { mode: "SETTINGS", menuSel: 3, selected: 1, firstShown: 0 });
    this.redraw();
    this.say("Settings.");
  }
  pickSetting(i) {
    if (i === 0) return this.showMenu();
    if (i === 1) {
      this.output = this.output ? 0 : 1;
      this.applyOutput();
      this.drawList();
      this.toast(this.output ? "EARPHONES" : "SPEAKER");
      this.say(this.output ? "Output: Earphones. Stereo, full range." : "Output: Speaker. Mono, bass below 175 Hz removed, peaks limited.");
      return;
    }
    const now = performance.now();
    if (now - this.aboutFirst > 3000) { this.aboutTaps = 0; this.aboutFirst = now; }
    if (++this.aboutTaps >= 5) {
      this.aboutTaps = 0;
      this.toast("ONLY ON THE REAL ONE");
      this.say("On the real player this opens three hidden games. They are not in this model.");
    }
  }

  buildHome() {
    const order = [...this.lists.keys()].slice(1);
    order.push(0);
    this.home = [0, 1, 2].map((k) => (k < order.length ? order[k] : EMPTY));
    this.home.push(SETTINGS_SLOT, ...order.slice(3));
    while (this.home.length % 4) this.home.push(EMPTY);
  }
  tileName(slot) {
    const item = this.home[slot];
    return item === SETTINGS_SLOT ? "Settings" : item >= 0 ? this.lists[item].name : "";
  }
  moveHome(by) {
    const step = by > 0 ? 1 : -1;
    let next = this.selected;
    for (let n = 0; n < Math.abs(by); n++) {
      let t = next + step;
      while (t >= 0 && t < this.home.length && this.home[t] === EMPTY) t += step;
      if (t < 0 || t >= this.home.length) break;
      next = t;
    }
    if (next === this.selected) return;
    this.selected = next;
    this.drawList();
    this.drawFooter();
    this.say(this.tileName(next));
  }
  homePage(dir) {
    const page = Math.floor(this.selected / 4) + dir;
    if (page < 0 || page >= this.home.length / 4) return this.say("There is only this page of playlists.");
    const k = this.home.findIndex((v, i) => i >= page * 4 && v !== EMPTY);
    if (k < 0) return;
    this.selected = k;
    this.drawList();
    this.drawFooter();
  }

  drawStatus() {
    if (!this.live()) return;
    this.tft.rect(0, 0, 208, 26, C_BAR);
    const name = this.mode === "MENU" ? "Home" : this.mode === "SETTINGS" ? "Settings" : this.mode === "BROWSE" ? cut(plain(this.lists[this.list].name), 16) : "Playing";
    this.tft.text(name, 8, 5, 2, WHITE);
    this.drawIndicators();
  }
  drawIndicators() {
    if (!this.live()) return;
    const t = this.tft, pct = 78;                                  // a fixed level: the model has no battery to measure
    t.rect(208, 0, W - 208, 26, C_BAR);
    if (this.hold) {
      t.frame(216, 6, 6, 8, WHITE); t.frame(217, 7, 4, 7, WHITE);
      t.rect(214, 12, 10, 8, WHITE); t.rect(218, 15, 2, 3, C_BAR);
    }
    t.frame(240, 7, 25, 13, WHITE);
    t.rect(265, 10, 3, 7, WHITE);
    t.rect(242, 9, Math.floor((21 * pct + 50) / 100), 9, GREEN);
    t.text(`${pct}%`, W - 4 - 36, 5, 2, GREEN);
  }
  drawFooter() {
    if (!this.live() || this.toastUntil) return;
    const t = this.tft;
    t.rect(0, FOOT_Y, W, H - FOOT_Y, BLACK);
    if (this.mode === "SETTINGS") {
      if (this.selected === 2) t.text("Retro Player 2026-12-07", 8, FOOT_Y + 5, 2, C_ICON);
      return;
    }
    if (this.mode === "MENU") {
      const item = this.home[this.selected];
      if (item >= 0) t.text(`${this.lists[item].songs.length} songs`, 8, FOOT_Y + 5, 2, WHITE);
      const pages = this.home.length / 4;
      for (let p = 0; pages > 1 && p < pages; p++) {
        const x = W - 16 - (pages - 1 - p) * 14, y = FOOT_Y + 12;
        p === Math.floor(this.selected / 4) ? t.disc(x, y, 4, WHITE) : t.ring(x, y, 4, C_ICON);
      }
      return;
    }
    const n = this.songs.length;
    if (!n) return;
    const pos = this.mode === "PLAYING" ? `${this.playing + 1} of ${n}` : this.selected === 0 ? `${n} songs` : `${this.selected} of ${n}`;
    t.text(pos, 8, FOOT_Y + 5, 2, this.mode === "PLAYING" ? YELLOW : WHITE);
    if (this.mode === "PLAYING" && this.shuffle) t.text("SHUFFLE", W - 8 - 84, FOOT_Y + 5, 2, MAGENTA);
  }
  toast(s) {
    if (!this.live()) return;
    this.tft.rect(0, FOOT_Y, W, H - FOOT_Y, C_BAR);
    this.tft.text(s, W / 2 - 6 * s.length, FOOT_Y + 5, 2, WHITE);
    this.toastUntil = performance.now() + TOAST_MS;
  }

  drawList() {
    if (!this.live()) return;
    const t = this.tft;
    if (this.mode === "MENU") {
      t.rect(0, LIST_Y, W, FOOT_Y - LIST_Y, BLACK);
      const first = Math.floor(this.selected / 4) * 4;
      for (let q = 0; q < 4; q++) this.drawTile(q, first + q);
      return;
    }
    t.rect(0, LIST_Y, W, ROWS * ROW_H, BLACK);
    const n = this.rowCount();
    for (let i = this.firstShown; i < Math.min(n, this.firstShown + ROWS); i++) {
      const y = LIST_Y + (i - this.firstShown) * ROW_H, sel = i === this.selected;
      if (sel) t.rect(0, y, W - 8, ROW_H, C_SELECT);
      t.text(cut(plain(this.rowText(i)), NAME_CHARS), 8, y + 5, 2, sel ? BLACK : i === 0 ? C_DIM : WHITE);
    }
    if (this.mode === "BROWSE" && !this.songs.length) t.text("No .mp3 files here", 8, LIST_Y + ROW_H + 10, 2, ORANGE);
    const h = ROWS * ROW_H;
    let th = h, ty = LIST_Y;
    if (n > ROWS) {
      th = Math.max(12, Math.floor((h * ROWS) / n));
      ty = LIST_Y + Math.floor(((h - th) * this.firstShown) / (n - ROWS));
    }
    t.rect(W - 6, LIST_Y, 4, h, C_TRACK);
    t.rect(W - 6, ty, 4, th, C_SELECT);
  }
  drawTile(q, slot) {
    const t = this.tft, item = this.home[slot], sel = slot === this.selected;
    if (item === EMPTY || item === undefined) return;
    const x = TILE_X0 + (q % 2) * (TILE_W + TILE_GAP), y = TILE_Y0 + Math.floor(q / 2) * (TILE_H + TILE_GAP);
    const cx = x + TILE_W / 2, cy = y + 34;
    t.rect(x, y, TILE_W, TILE_H, sel ? C_SELECT : C_TILE);
    if (item === SETTINGS_SLOT) {
      [-12, 6, -4].forEach((k, i) => {
        const ly = cy - 10 + i * 12, c = sel ? BLACK : C_ICON;
        t.rect(cx - 22, ly, 44, 3, c);
        t.rect(cx + k - 4, ly - 4, 8, 11, c);
      });
    } else {
      const c = sel ? BLACK : YELLOW;
      t.rect(cx - 24, cy - 16, 18, 6, c);
      t.rect(cx - 24, cy - 12, 48, 32, c);
    }
    const name = cut(plain(this.tileName(slot)), 12);
    t.text(name, cx - 6 * name.length, y + TILE_H - 24, 2, sel ? BLACK : WHITE);
  }

  drawNowPlaying() {
    if (!this.live()) return;
    const t = this.tft;
    t.rect(0, 0, W, H, BLACK);
    this.toastUntil = 0;
    this.drawStatus();
    t.frame(RIGHT_X, 130, 170, 12, WHITE);
    t.disc(DISC_X, DISC_Y, DISC_R, C_DISC);
    for (let r = 30; r <= 54; r += 8) t.ring(DISC_X, DISC_Y, r, C_GROOVE);
    this.drawPauseState();
    let rest = plain(this.songs[this.playing].title);
    const lines = [];
    while (rest && lines.length < TITLE_LINES) {
      if (rest.length <= TITLE_CHARS) { lines.push(rest); break; }
      if (lines.length === TITLE_LINES - 1) { lines.push(cut(rest, TITLE_CHARS)); break; }
      let at = rest.lastIndexOf(" ", TITLE_CHARS);
      if (at < 4) at = TITLE_CHARS;
      lines.push(rest.slice(0, at));
      rest = rest.slice(at).trim();
    }
    lines.forEach((l, i) => t.text(l, RIGHT_X, 80 - lines.length * 10 + i * 20, 2, WHITE));
    this.drawVolume();
    this.drawFooter();
  }
  drawPauseState() {
    if (!this.live()) return;
    const t = this.tft;
    t.disc(DISC_X, DISC_Y, LABEL_R, rgb(...LABELS[this.playing % 6]));
    if (this.paused) {
      t.rect(DISC_X - 10, DISC_Y - 10, 6, 20, WHITE);
      t.rect(DISC_X + 4, DISC_Y - 10, 6, 20, WHITE);
    } else t.disc(DISC_X, DISC_Y, 3, BLACK);
    this.drawProgress();
  }
  drawProgress() {
    if (!this.live()) return;
    const w = Math.round(166 * clamp(this.audio.progress(), 0, 1));
    this.tft.rect(RIGHT_X + 2, 132, w, 8, this.paused ? ORANGE : C_SELECT);
    this.tft.rect(RIGHT_X + 2 + w, 132, 166 - w, 8, BLACK);
  }
  drawVolume() {
    if (!this.live()) return;
    const t = this.tft;
    t.rect(RIGHT_X, 160, 5, 8, WHITE);
    t.tri(RIGHT_X + 3, 164, RIGHT_X + 11, 156, RIGHT_X + 11, 172, WHITE);
    for (let i = 0; i < VOL_MAX; i++) t.rect(160 + i * 8, 157, 6, 14, i < this.volume ? GREEN : C_DIM);
  }
}
