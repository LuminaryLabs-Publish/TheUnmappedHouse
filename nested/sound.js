// All impulses, friction, resonances and room tone are synthesized locally.
// One owner per active room. Nothing in this class advances gameplay.
class HouseSound {
  constructor(caption = () => {}) {
    this.caption = caption;
    this.volume = 0.75;
    this.on = this.paused = this.disposed = false;
    this.cache = new Map();
    this.voices = new Set();
    this.seen = new Set();
    this.generation = 0;
    this.listening = () => this._active();
    document.addEventListener("visibilitychange", this.listening);
  }
  unlock() {
    if (this.disposed) return false;
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return false;
    if (!this.ctx) {
      try {
        const c = (this.ctx = new AC({ latencyHint: "interactive" }));
        this.bus = c.createGain();
        this.bus.gain.value = 0;
        const limit = c.createDynamicsCompressor();
        limit.threshold.value = -10;
        limit.ratio.value = 7;
        limit.attack.value = 0.003;
        limit.release.value = 0.2;
        this.bus.connect(limit).connect(c.destination);
      } catch {
        this.ctx = null;
        return false;
      }
    }
    if (this.ctx.state !== "running") this.ctx.resume().catch(() => {});
    this.on = true;
    this._active();
    return true;
  }
  toggle(enabled) {
    if (enabled) return this.unlock();
    this.on = false;
    this._active();
    return false;
  }
  level(volume) {
    this.volume = Number.isFinite(volume)
      ? Math.max(0, Math.min(1, volume))
      : 0.75;
    this._active();
  }
  room(room) {
    this._stopRoom();
    this.seen.clear();
    this.generation++;this.movedDoor=false;
    this.current = room;
    this.prev = null;
    this.walk = 0;
    this.foot = -1;
    this.randomSeed =
      ((room?.detail || 1) ^ Math.imul((room?.id || 0) + 1, 0x9e3779b9)) >>> 0;
    this.lastMoment = 0;
    this._active();
  }
  _rand() {
    this.randomSeed = (Math.imul(this.randomSeed, 1664525) + 1013904223) >>> 0;
    return this.randomSeed / 4294967296;
  }
  _point(slot) {
    const r = this.current;
    if(r&&r.id<=1&&!r.kitchen)return [[0,.92,2.1],[2.15,1.836,.821],[2.09,.92,1.38],[2.88,.92,1.38],[2.51,.921,2.38]][slot]||[1.21,1.27,1.23];
    return r?.items?.[slot]?.at || [0, 1.7, (r?.shell?.wall ?? -2) + 0.2];
  }
  _active() {
    if (!this.ctx || this.disposed) return;
    const v = this.on && !this.paused && !document.hidden ? this.volume : 0;
    const c = this.ctx;
    this.bus.gain.setTargetAtTime(v * 0.82, c.currentTime, 0.018);
    if (!v || !this.current) {
      this._stopRoom();
      return;
    }
    if (this.space) return;
    const r = this.current;
    const hard = [1, 3, 4, 8, 11, 14, 15, 16, 21, 23].includes(r.family);
    const depth = 7 - (r.shell?.wall ?? -2);
    const space = (this.space = c.createGain());
    space.gain.value = 0;
    space.gain.setTargetAtTime(1, c.currentTime, 0.08);
    space.connect(this.bus);
    // Short damped reflections, with a distinct arrival time and no feedback loop.
    const wet = (this.wet = c.createBiquadFilter());
    wet.frequency.value = hard ? 4000 : 2000;
    for (const [distance, amp] of [
      [depth, 0.19],
      [r.shell?.width || 8, 0.11],
      [depth * 2.34, 0.058],
    ]) {
      const delay = c.createDelay(0.4);
      delay.delayTime.value = Math.min(0.37, (distance * 2) / 343);
      const gain = c.createGain();
      gain.gain.value = amp * (hard ? 1.4 : 0.66);
      wet.connect(delay).connect(gain).connect(space);
    }
    this._pose();
    const pane = this._point(1);
    const drip = [3, 5, 8, 12, 16].includes(r.family);
    this.weather = this._play(
      "mist",
      pane,
      0.22 + (r.weather || 0) * 0.054,
      0,
      true,
      0.9 + (r.audio?.wind || 160) / 2100,
    );
    this._play(
      "air",
      [pane[0] * 0.45, (r.shell?.height || 4) - 0.2, pane[2]],
      0.2 + (hard ? 0.08 : 0),
      0,
      true,
      0.76 + (r.audio?.wind || 160) / 900,
    );
    if (drip)
      this._play(
        "stream",
        this._point(4),
        0.26,
        0,
        true,
        0.86 + this._rand() * 0.28,
      );
    if(r.depth%500<interiors.scope){
      const late=r.id===1;
      const point=late?[0,2.2,7.54]:[(r.shell.side||1)*1.73,1.35,5.96];
      this._play('mist',point,late?.06:.088,0,true,late?.52:.68);
      this.nextKnock=c.currentTime+12+(r.id%11)
    }
    this.nextRoomNoise = c.currentTime + 1 + 2 * this._rand();
    this.nextDrop = c.currentTime + 0.3;
  }
  _stopRoom() {
    if (!this.space) return;
    const c = this.ctx;
    const space = this.space;
    const wet = this.wet;
    space.gain.cancelScheduledValues(c.currentTime);
    space.gain.setTargetAtTime(0, c.currentTime, 0.006);
    for (const v of this.voices) {
      try {
        v.src.stop(c.currentTime + 0.03);
      } catch {}
    }
    this.voices.clear();
    this.space = this.wet = this.weather = null;
    setTimeout(() => {
      space.disconnect();
      wet.disconnect();
    }, 60);
  }
  _pose() {
    if (!this.space || !this.prev) return;
    const { x, y, z, yaw, pitch } = this.prev;
    const c = this.ctx,
      l = c.listener;
    const s = Math.sin(yaw),
      d = Math.cos(yaw),
      p = Math.sin(pitch),
      h = Math.cos(pitch);
    const aim = [s * h, p, -d * h],
      up = [-s * p, h, d * p];
    if (l.positionX) {
      for (const [name, vec] of [
        ["position", [x, y, z]],
        ["forward", aim],
        ["up", up],
      ]) {
        for (let n = 0; n < 3; n++)
          l[name + "XYZ"[n]].setTargetAtTime(vec[n], c.currentTime, 0.012);
      }
    } else {
      l.setPosition(x, y, z);
      l.setOrientation(...aim, ...up);
    }
    // Occlude high frequencies when a substantial furnishing lies between the
    // camera and the source. Skip the emitter's own footprint.
    for (const voice of this.voices) this._occlude(voice);
  }
  _occlude(v) {
    if (!this.prev || !this.current || !this.space) return;
    const { x, y, z } = this.prev,
      [px, py, pz] = v.point;
    const dx = px - x,
      dz = pz - z;
    const blocked = this.current.items?.some((o) => {
      if (
        !o.at ||
        !o.width ||
        !o.depth ||
        !["locker", "cabinet", "shelf", "rack", "clock", "machine"].includes(
          o.kind,
        )
      )
        return false;
      const t =
        ((o.x - x) * dx + (o.z - z) * dz) / Math.max(0.01, dx * dx + dz * dz);
      return (
        t > 0.05 &&
        t < 0.88 &&
        y + t * (py - y) < Math.max(2.18, o.at[1] * 1.7) &&
        Math.abs(x + t * dx - o.x) < o.width * 0.5 &&
        Math.abs(z + t * dz - o.z) < o.depth * 0.5
      );
    });
    if (blocked !== v.blocked) {
      v.lp.frequency.setTargetAtTime(
        blocked ? 1100 : 14500,
        this.ctx.currentTime,
        0.034,
      );
      v.blocked = blocked;
    }
  }
  _surface(x, z) {
    const shell = this.current?.shell || {};
    if (shell.shape === "arcade") return "tile";
    if (
      ["orrery", "clockwork", "porthole", "pipes", "gantry"].includes(
        shell.construction,
      )
    ) {
      const d = Math.hypot(x, z - 0.45);
      return d > 0.87 && d < 2.0 ? "metal" : "wood";
    }
    const runner = [
      "lancet",
      "glasshouse",
      "alcove",
      "glazing",
      "acoustic",
      "colonnade",
    ].includes(shell.construction);
    return (
      runner
        ? Math.abs(x) < 0.88 && Math.abs(z - 1.7) < 5.075
        : Math.abs(x) < 2.97 && Math.abs(z - 0.92) < 1.425
    )
      ? "rug"
      : "wood";
  }
  tick(camera, paused = false) {
    if (this.disposed) return;
    if (this.paused !== !!paused) {
      this.paused = !!paused;
      this.prev = null;
      this._active();
    }
    if (!camera || paused || document.hidden) return;
    const { x, y, z, yaw = 0, pitch = 0 } = camera;
    if (![x, y, z, yaw, pitch].every(Number.isFinite)) return;
    const old = this.prev;
    const delta = old ? Math.hypot(x - old.x, z - old.z) : 0;
    this.prev = { x, y, z, yaw, pitch };
    if (!this.space) return;
    if (
      !old ||
      delta > 0.0001 ||
      old.y !== y ||
      old.yaw !== yaw ||
      old.pitch !== pitch
    )
      this._pose();
    const t = this.ctx.currentTime;
    if(this.current.id<=1&&!this.current.kitchen&&this.weather&&t>(this.nextSash||0)){
      this.nextSash=t+.12;
      const hall=this.current.id===0&&insideDoor(x,z);
      const fade=hall?.25+.53*ease(1-(nest.lip-z)/2.43):1;
      this.weather.lp.frequency.setTargetAtTime(720+8250*fade,t,.23);
      this.weather.gain.gain.setTargetAtTime(this.weather.level*fade*(this.current.country?.time%2===1?.15:1),t,.23)
    }
    if(this.current.depth%500<interiors.scope){
      if(this.current.id===0&&!this.current.kitchen){
        const dist=Math.hypot(Math.max(0,Math.abs(x)-.41),Math.max(0,z-nest.lip));
        if(this.current.country&&dist<3.4&&dist>.63&&t>(this.nextCup||0)){
          this.nextCup=t+19;
          for(let dt of [0,.32,1.17])this._play('glass',[0,.31,2.03],.082,dt,false,.82);
          this.caption('A cup taps twice, then once, low by the wall.')
        }
        if(old&&dist<1.51&&!this.movedDoor&&delta<.73){
          this.movedDoor=true;this._play('hinge',[.55,.42,2.1],.156,0,false,.77);
          this._play('cloth',[-.5,.34,2.1],.24,.24,false,.82);
          this.caption('A little hinge shifts.')
        }
        if(dist>1.83)this.movedDoor=false
      }
      if(old&&delta>.002&&delta<.5&&t>(this.lastFabric||0)+1.9){
        this._play('cloth',[x,y*.75,z],.118,0,false,.83+.22*this._rand());
        this.lastFabric=t
      }
    }
    if (delta > 0.95)
      this.walk = 0; // Home key, teleport or seated viewpoint.
    else this.walk += this.current.id===0&&!this.current.kitchen?delta/roomFloor(x,z).scale:delta;
    if (this.walk >= 0.72) {
      this.walk %= 0.72;
      this.foot *= -1;
      const side = 0.12 * this.foot;
      const foot = [x + Math.cos(yaw) * side, 0.06, z + Math.sin(yaw) * side];
      this._play(
        this._surface(x, z),
        foot,
        0.55,
        0,
        false,
        0.98 + this.foot * 0.038 + this._rand() * 0.045,
      );
    }
    if (t < this.lastMoment + 0.82) return;
    const r = this.current;
    if (t >= this.nextDrop) {
      const pt = this._point(1).slice();
      if (r.shell?.shape === "arcade") pt[2] += this._rand() * 2 - 1;
      else pt[0] += this._rand() * 1.7 - 0.85;
      this._play("drop", pt, 0.18, 0, false, 0.71 + this._rand() * 0.68);
      this.nextDrop = t + (0.54 + this._rand() * 1.62) * (r.audio?.drip || 1);
    }
    if(t>=this.nextKnock&&this.current.depth%500<interiors.scope){
      const pt=[-this.current.shell.width*.47,1.3,this.current.shell.wall+.29];
      this._play('settle',pt,.19,0,false,.73);
      this._play('settle',pt,.11,.31,false,.64);
      this.caption('Wood settles beyond the wall.');
      this.nextKnock=t+23+this._rand()*16
    }
    if (t >= this.nextRoomNoise) {
      const bed =
        [
          "creak",
          "hinge",
          "page",
          "drop",
          "tick",
          "leaf",
          "creak",
          "cloth",
          "drop",
          "static",
          "creak",
          "stone",
          "drop",
          "cloth",
          "metal",
          "hinge",
          "drop",
          "paper",
          "leaf",
          "page",
          "paper",
          "tick",
          "glass",
          "metal",
          "creak",
        ][r.family] || "creak";
      this._play(
        bed,
        this._point(4),
        0.115,
        0,
        false,
        0.87 + this._rand() * 0.25,
      );
      this.nextRoomNoise = t + (bed === "tick" ? 1.1 : 4 + 7 * this._rand());
    }
  }
  _direction(pt) {
    if (!this.prev || !pt) return "";
    const { x, z, yaw } = this.prev;
    const dx = pt[0] - x,
      dz = pt[2] - z;
    if (Math.hypot(dx, dz) < 0.64) return "";
    const a = Math.atan2(dx, -dz) - yaw;
    return (
      " · " +
      (Math.sin(a) < -0.43
        ? "left"
        : Math.sin(a) > 0.43
          ? "right"
          : Math.cos(a) < 0
            ? "behind"
            : "ahead")
    );
  }
  event(name, point, variant = {}) {
    if (this.disposed || this.paused || !this.current || document.hidden)
      return;
    if (variant?.id != null) {
      const key = name + "|" + variant.id;
      if (this.seen.has(key)) return;
      this.seen.add(key);
      if (this.seen.size > 64)
        this.seen.delete(this.seen.values().next().value);
    }
    const r = this.current;
    const p =
      point?.length === 3 && Array.from(point).every(Number.isFinite)
        ? point
        : this._point(4);
    const hero = r.mystery?.kind;
    if (name === "test")
      name =
        [
          "lift",
          "chalk",
          "map",
          "bucket",
          "shutter",
          "leaf",
          "string",
          "cloth",
          "splash",
          "reel",
          "cup",
          "stone",
          "splash",
          "loom",
          "gear",
          "shutter",
          "splash",
          "scale",
          "paper",
          "pencil",
          "drawer",
          "rope",
          "glass",
          "punch",
          "paper",
        ][r.family] || "inspect";
    if (name === "open")
      name = { bed: "unlock", hall: "bell", rain: "unfold" }[hero] || "open";
    if (name === "wrong")
      name = { bed: "rebound", hall: "vent", rain: "splash" }[hero] || "wrong";
    if (name === "evidence")
      name =
        { bed: "echo", hall: "glassTap", rain: "leak" }[hero] || "evidence";
    const effects = {
      unlock: [this.current?.id===1?"The brass key turns":"Brass turns in the glass", "key", "bolt", "rush"],
      bell: ["The latch lifts. A school bell rings", "bolt", "hinge", "bell"],
      unfold: ["Wet paper peels from the wall", "page", "paper", "rush"],
      rebound: ["The pillow springs back", "cloth", "spring"],
      vent: ["An empty locker rattles", "metal", "hinge"],
      echo: ["A creak returns from the glass", "creak", "cloth"],
      glassTap: ["Chalk taps against glass", "tick", "glass"],
      leak: ["A pipe gurgles overhead", "drop", "splash"],
      lift: [
        "A board flexes, a spring creaks, then the glass answers",
        "cloth",
        "wood",
        "spring",
      ],
      lamp: [
        "A switch clicks, followed by a creak in the glass",
        "tick",
        "glass",
      ],
      pillow: ["A key rattles beneath the linen", "cloth", "key"],
      key: ["A little metal key rattles", "key", "tick"],
      chalk: ["Chalk scrapes across the sill", "chalk", "tick"],
      locker: ["The vent rattles into place", "metal", "hinge"],
      bucket: ["Enamel scrapes and water sloshes", "metal", "slide", "splash"],
      splash: ["Water splashes and settles", "splash", "drop"],
      map: ["Paper unfolds with a crackle", "page", "paper"],
      paper: ["Paper folds", "paper", "page"],
      pencil: ["Graphite runs over the paper", "chalk", "paper"],
      glass: ["Glass touches glass", "glass", "tick"],

      shutter: ["The shutter turns on its hinge", "hinge", "wood"],
      leaf: ["Leaves brush the glass", "leaf", "glass"],
      string: ["A damper taps against a string", "tick", "spring"],
      cloth: ["Cloth brushes against wood", "cloth", "wood"],
      reel: ["The reel turns, then clicks", "static", "tick"],
      cup: ["Porcelain rattles", "glass", "stone"],
      stone: ["Stone grinds to a stop", "slide", "stone"],
      loom: ["The shuttle snaps into place", "wood", "cloth"],
      gear: ["A gear grinds, then slips", "hinge", "metal"],
      scale: ["The scale tips and clinks", "spring", "key"],
      drawer: ["A drawer rolls open", "slide", "wood"],
      rope: ["A rope pulls taut", "cloth", "spring"],
      punch: ["A ticket punch snaps", "bolt", "paper"],
      inspect: ["A soft tap", "tick"],
      wrong: ["A dull knock fades", "wood"],
      evidence: ["An answering tap", "glass", "tick"],
      open: ["The passage unlatches", "bolt", "creak", "rush"],
      pass: ["A draft rushes through the doorway", "rush"],
      look: ["A soft tap", "tick"],
    };
    const [text, ...clips] = effects[name] || effects.inspect;
    const rear = [0, 1.8, 6.8];
    this.caption(text + this._direction(name === "bell" ? rear : p));
    if (!this.space) return;
    this.lastMoment = this.ctx.currentTime;
    const gain = this.weather?.gain.gain;
    if (gain) {
      const t = this.lastMoment;
      gain.cancelScheduledValues(t);
      gain.setTargetAtTime(0.08, t, 0.03);
      gain.setTargetAtTime(this.weather.level, t + 0.58, 0.25);
    }
    clips.forEach((clip, i) => {
      const delay = [0, 0.105, name === "bell" ? 0.46 : 0.26][i];
      this._play(
        clip,
        clip === "bell" ? rear : p,
        name === "inspect" || name === "look" ? 0.45 : 0.94,
        delay,
      );
    });
    if (name === "lift" || name === "lamp")
      this._play(
        "creak",
        variant?.mirror || this._point(0),
        0.85,
        0.56,
        false,
        1.17,
      );
  }
  hit(frequency) {
    this.event(
      frequency === 94 ? "pass" : frequency === 132 ? "inspect" : "evidence",
    );
  }
  _play(kind, point, level = 1, delay = 0, loop = false, rate = 1) {
    const c = this.ctx;
    if (!this.space || !point || !Array.from(point).every(Number.isFinite))
      return;
    if (this.voices.size >= 24) {
      for (const v of this.voices)
        if (!v.src.loop) {
          v.src.stop();
          this.voices.delete(v);
          break;
        }
    }
    const src = c.createBufferSource(),
      lp = c.createBiquadFilter(),
      pan = c.createPanner(),
      gain = c.createGain();
    src.buffer = this._buffer(kind);
    src.loop = loop;
    src.playbackRate.value = rate;
    pan.panningModel = "equalpower";
    pan.distanceModel = "inverse";
    pan.refDistance = 1.8;
    pan.rolloffFactor = loop ? 0.37 : 0.29;
    if (pan.positionX) {
      pan.positionX.value = point[0];
      pan.positionY.value = point[1];
      pan.positionZ.value = point[2];
    } else pan.setPosition(...point);
    gain.gain.value = level;
    lp.frequency.value = 14500;
    src.connect(lp).connect(pan).connect(gain);
    gain.connect(this.space);
    if (!loop) gain.connect(this.wet);
    const v = { src, lp, pan, point, gain, level };
    this.voices.add(v);
    this._occlude(v);
    src.onended = () => {
      src.disconnect();
      lp.disconnect();
      pan.disconnect();
      gain.disconnect();
      this.voices.delete(v);
    };
    src.start(c.currentTime + delay);
    return v;
  }
  _buffer(kind) {
    if (this.cache.has(kind)) return this.cache.get(kind);
    const atmospheric = ["air", "mist", "stream"].includes(kind);
    const duration = atmospheric
      ? 4.6
      : kind === "bell"
        ? 2.15
        : kind === "rush"
          ? 1.1
          : 0.78;
    // Fixed-rate samples keep timing and pitch stable across device rates.
    const sr = 24000;
    const buffer = this.ctx.createBuffer(1, Math.ceil(duration * sr), sr);
    const samples = buffer.getChannelData(0);
    let seed = 5483;
    for (let j = 0; j < kind.length; j++)
      seed = Math.imul(seed, 31) + kind.charCodeAt(j);
    const noise = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1;
    // Short damped modes give each struck object its own spectral signature.
    const mode = (hz, amp, length, start = 0, drift = 0, wobble = 0) => {
      let phase = 0;
      const offset = Math.round(start * sr),
        n = Math.min(samples.length - offset, Math.ceil(length * sr));
      for (let i = 0; i < n; i++) {
        const f = i / n;
        phase +=
          (6.2831853 * (hz + drift * f + wobble * Math.sin(i * 0.0065))) / sr;
        samples[offset + i] +=
          amp * Math.sin(phase) * Math.min(1, i / 48) * Math.pow(1 - f, 3);
      }
    };
    const rub = (
      lo,
      hi,
      amp,
      length,
      start = 0,
      attack = 0.04,
      texture = 28,
    ) => {
      let a = 0,
        b = 0;
      const alpha = 1 - Math.exp((-6.2831853 * hi) / sr),
        beta = 1 - Math.exp((-6.2831853 * lo) / sr);
      const offset = Math.round(start * sr),
        n = Math.min(samples.length - offset, Math.ceil(length * sr));
      for (let i = 0; i < n; i++) {
        const f = i / n;
        a += alpha * (noise() - a);
        b += beta * (a - b);
        const env = atmospheric
          ? 0.7 - 0.18 * Math.cos(12.566 * f) + 0.12 * Math.sin(18.85 * f)
          : Math.min(1, f / attack) *
            (1 - f) *
            (1 - f) *
            (0.76 + 0.24 * Math.cos(texture * f));
        samples[offset + i] += (a - b) * amp * env;
      }
    };
    switch (kind) {
      case "air":
        rub(42, 210, 0.5, duration);
        break;
      case "mist":
        rub(620, 4800, 0.14, duration);
        break;
      case "stream":
        rub(180, 830, 0.27, duration);
        rub(1400, 2900, 0.08, duration);
        break;
      case "drop":
        rub(720, 6100, 0.18, 0.028);
        mode(880, 0.11, 0.091, 0, 800);
        mode(1640, 0.038, 0.08, 0.014, 480);
        break;
      case "tile":
        mode(101, 0.22, 0.15, 0, -47);
        rub(590, 7600, 0.23, 0.052);
        mode(1450, 0.051, 0.125);
        rub(310, 3800, 0.158, 0.085, 0.089);
        break;
      case "cloth":
        rub(230,3260,.229,.35,0,.12,92);
        rub(400,4960,.152,.28,.17,.08,75);break;
      case "settle":
        mode(121,.29,.48,0,-16);mode(192,.087,.42,.041,-11);
        rub(60,710,.138,.18);break;
      case "wood":
        mode(75, 0.27, 0.23, 0, -23);
        mode(179, 0.112, 0.24, 0, -29);
        rub(120, 2430, 0.29, 0.093);
        rub(150, 900, 0.214, 0.14, 0.084);
        break;
      case "metal":
        mode(93, 0.17, 0.214);
        mode(287, 0.096, 0.43);
        mode(681, 0.054, 0.31);
        rub(650, 4200, 0.215, 0.086);
        break;
      case "rug":
        mode(65, 0.147, 0.148, 0, -18);
        rub(70, 770, 0.25, 0.13);
        rub(520, 1650, 0.116, 0.14, 0.071);
        break;
      case "stone":
        mode(120, 0.18, 0.135);
        mode(468, 0.065, 0.104);
        rub(310, 3400, 0.4, 0.095);
        break;
      case "tick":
        rub(290, 5400, 0.29, 0.038);
        mode(568, 0.11, 0.067, 0, -51);
        break;
      case "creak":
        rub(130, 980, 0.37, 0.48, 0, 0.23, 88);
        mode(266, 0.08, 0.49, 0.032, -147, 11);
        mode(533, 0.034, 0.44, 0.057, -280, 24);
        break;
      case "spring":
        mode(131, 0.09, 0.59, 0, -50, 8);
        mode(650, 0.067, 0.54, 0, 94, 30);
        mode(941, 0.031, 0.55, 0.022, -192, 25);
        rub(850, 3200, 0.21, 0.188);
        break;
      case "hinge":
        rub(560, 4800, 0.28, 0.56, 0, 0.16, 57);
        mode(699, 0.067, 0.52, 0.04, -274, 13);
        mode(1201, 0.035, 0.4, 0.055, 204, 37);
        break;
      case "slide":
        rub(115, 1080, 0.53, 0.56, 0, 0.3, 68);
        rub(1250, 3200, 0.17, 0.36, 0.094, 0.21, 154);
        break;
      case "bolt":
        rub(510, 4800, 0.34, 0.065);
        mode(289, 0.18, 0.13);
        mode(1490, 0.054, 0.18);
        mode(113, 0.26, 0.126, 0.062);
        rub(250, 3700, 0.36, 0.083, 0.059);
        break;
      case "bell":
        mode(509, 0.15, 1.96);
        mode(1043, 0.093, 2.08);
        mode(1549, 0.04, 1.35);
        mode(509, 0.074, 1.4, 0.19);
        mode(1654, 0.043, 0.93, 0.19);
        break;
      case "key":
        for (const d of [0, 0.041, 0.13]) {
          mode(2792, 0.066, 0.14, d);
          mode(1211, 0.066, 0.2, d);
          rub(1150, 8200, 0.183, 0.039, d);
        }
        break;
      case "glass":
        mode(1733, 0.071, 0.46);
        mode(2835, 0.05, 0.33);
        mode(719, 0.11, 0.21);
        rub(870, 4900, 0.21, 0.037);
        break;
      case "chalk":
        rub(1100, 6300, 0.32, 0.21, 0, 0.135, 63);
        rub(790, 6200, 0.295, 0.29, 0.157, 0.19, 80);
        mode(2015, 0.023, 0.118, 0.07, -571, 32);
        break;
      case "splash":
        rub(200, 4200, 0.245, 0.29, 0, 0.18, 28);
        for (let j = 0; j < 11; j++)
          mode(
            670 + 320 * noise(),
            0.057,
            0.095,
            0.142 + j * 0.025,
            550 + noise() * 170,
          );
        break;
      case "cloth":
        rub(110, 1900, 0.45, 0.51, 0, 0.26);
        rub(900, 3700, 0.12, 0.31, 0.196, 0.22);
        break;
      case "leaf":
        rub(1100, 4900, 0.18, 0.33, 0, 0.12, 92);
        rub(510, 2700, 0.28, 0.47, 0.136, 0.14, 123);
        break;
      case "static":
        rub(440, 6100, 0.175, 0.42, 0, 0.091, 64);
        break;
      case "paper":
        rub(590, 6900, 0.22, 0.21, 0, 0.17, 96);
        rub(320, 2800, 0.23, 0.225, 0.064, 0.26, 119);
        break;
      case "page":
        rub(170, 1800, 0.52, 0.39, 0, 0.34, 31);
        rub(990, 7110, 0.26, 0.148, 0.17, 0.26, 110);
        break;
      case "rush":
        rub(90, 930, 0.54, 1.1, 0, 0.31, 6);
        rub(39, 218, 0.81, 1.09, 0, 0.29, 4);
        break;
    }
    this.cache.set(kind, buffer);
    return buffer;
  }
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    document.removeEventListener("visibilitychange", this.listening);
    this._stopRoom();
    this.ctx?.close().catch(() => {});
    this.cache.clear();
    this.seen.clear();
  }
}
