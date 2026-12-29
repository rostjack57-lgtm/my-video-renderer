/* story.js: "The Amazon River Files" — a facts short, 14 views (one per script line), one set (forest), 63 s.
 *
 *   RT.story(stage, sets, wordsLayer)   sets = { forest }. Builds the cast, the camera, the words and hooks the stage.
 *
 * Views come from PLAN.md through views.js (RT.PLAN): { n, t, how, set, aim, what }. This file adds each view's camera
 * (RT.CAMERAS, by view number): a and b are the camera at the start and the end of the view ({ pos: [spot, offset],
 * look: [spot, offset], fov }), moves are the re-aims inside a view ({ t, how: "W<N>" | "S<N>", a, b }).
 * Who is on screen and what each animal does in each view is in STAGING below: one pure function of t per view.
 * Everything is a function of t; nothing keeps state between frames.
 *
 * Cast (cast.js): narrator (villager c, on the bank, speaks in view 1), boatman (villager a, in the canoe, paddles in
 * view 4), macaw (on the branch, view 5), monkey (views 6, 7, 12), jaguar (the log, view 13), macawFly (in the air over
 * the canopy, views 8, 9, 14). The last line dims a shade (moodAt mixes toward a dimmer copy of the forest's mood).
 */
window.RT = window.RT || {};
RT.FPS = 30;
RT.DURATION = RT.DURATION || 63.17;
RT.CAMERAS = {
  1: { a: { pos: ["bank", [1.15, 1.62, 3.1]], look: ["bank", [-0.15, 1.35, 0.05]], fov: 40 },
       b: { pos: ["bank", [0.92, 1.60, 2.6]], look: ["bank", [-0.16, 1.38, 0.05]] },
       moves: [{ t: 2.30, how: "S18",   // wider: the narrator, the river and the broken landing behind him
         a: { pos: ["bank", [2.6, 1.90, 3.6]], look: ["bank", [-0.60, 1.15, -2.0]], fov: 44 },
         b: { pos: ["bank", [2.35, 1.82, 3.1]], look: ["bank", [-0.62, 1.17, -2.0]] } }] },
  2: { a: { pos: ["river", [12, 2.9, 3.5]], look: ["river", [-14, 0.50, -16.0]], fov: 46 },
       b: { pos: ["river", [11.2, 2.5, 3.0]], look: ["river", [-15, 0.50, -16.5]] },
       moves: [{ t: 7.00, how: "W16",   // down to the water: the river wide, the far bank far off
         a: { pos: ["river", [-4, 1.05, 2.6]], look: ["river", [-22, 0.30, -14.0]], fov: 46 },
         b: { pos: ["river", [-6, 0.95, 2.0]], look: ["river", [-23, 0.30, -14.5]] } }] },
  3: { a: { pos: ["bridge", [2.6, 1.35, 4.4]], look: ["bridge", [-0.20, 0.05, -0.35]], fov: 42 },
       b: { pos: ["bridge", [2.0, 1.15, 3.4]], look: ["bridge", [-0.10, 0.0, -0.40]] },
       moves: [{ t: 11.50, how: "S15",   // down to the gap and the plank leaning into the water
         a: { pos: ["bridge", [0.6, 3.6, 5.4]], look: ["bridge", [-1.0, -0.90, -2.4]], fov: 54 },
         b: { pos: ["bridge", [0.35, 3.85, 5.9]], look: ["bridge", [-1.1, -0.92, -2.7]] } }] },
  4: { a: { pos: ["canoe", [-1.70, 1.36, 1.90]], look: ["canoe", [0.05, 0.80, 0.0]], fov: 42 },
       b: { pos: ["canoe", [-1.42, 1.26, 1.62]], look: ["canoe", [0.05, 0.82, 0.0]] },
       moves: [{ t: 15.38, how: "W14",   // round to the other side: the canoe, the boatman and the river behind
         a: { pos: ["canoe", [2.05, 1.42, 1.55]], look: ["canoe", [-0.05, 0.76, 0.0]], fov: 44 },
         b: { pos: ["canoe", [1.80, 1.34, 1.32]], look: ["canoe", [-0.05, 0.78, 0.0]] } }] },
  5: { a: { pos: ["macaw", [1.75, 1.0, 2.9]], look: ["macaw", [-0.05, 0.08, 0.0]], fov: 40 },
       b: { pos: ["macaw", [1.35, 0.85, 2.35]], look: ["macaw", [-0.05, 0.10, 0.0]] },
       moves: [{ t: 19.20, how: "W16",   // in close on the head and the big beak
         a: { pos: ["macaw", [0.95, 0.40, 2.05]], look: ["macaw", [-0.02, 0.30, 0.0]], fov: 38 },
         b: { pos: ["macaw", [0.80, 0.36, 1.80]], look: ["macaw", [-0.03, 0.32, 0.0]] } },
        { t: 21.40, how: "S18",   // wide: the macaw on the branch, the big tree, the canopy
         a: { pos: ["macaw", [3.3, -1.15, 3.5]], look: ["macaw", [-0.55, 1.25, 0.35]], fov: 46 },
         b: { pos: ["macaw", [3.0, -1.30, 3.15]], look: ["macaw", [-0.55, 1.30, 0.35]] } }] },
  6: { a: { pos: ["monkey", [1.35, 1.05, 2.7]], look: ["monkey", [-0.05, 0.62, 0.0]], fov: 38 },
       b: { pos: ["monkey", [1.12, 1.12, 2.35]], look: ["monkey", [-0.05, 0.80, 0.0]] } },
  7: { a: { pos: ["skylook", [0.35, 0.55, 2.2]], look: ["skyup", [-0.25, 0, 0]], fov: 54 },
       b: { pos: ["skylook", [0.28, 0.50, 1.95]], look: ["skyup", [-0.30, 0, 0]] },
       moves: [{ t: 27.45, how: "W21",   // up through the gap and out above the canopy: the river of air over the forest
         a: { pos: ["skylook", [0.25, 18.0, -1.5]], look: ["river", [-0.2, 21.2, -16.0]], fov: 50 },
         b: { pos: ["skylook", [0.15, 17.7, -1.8]], look: ["river", [-0.25, 21.4, -16.3]] } }] },
  8: { a: { pos: ["canopy", [0.5, 0.6, 2.2]], look: ["canopyLook", [-0.5, 0.6, 0.0]], fov: 50 },
       b: { pos: ["canopy", [0.25, 0.45, 1.75]], look: ["canopyLook", [-0.45, 0.6, 0.0]] },
       moves: [{ t: 33.30, how: "W16",   // on "One big tree": in to a single crowned tree, the macaw above it
         a: { pos: ["canopyPerch", [1.0, 4.2, 6.5]], look: ["canopyPerch", [-0.30, -0.60, 0.0]], fov: 44 },
         b: { pos: ["canopyPerch", [0.75, 3.95, 6.0]], look: ["canopyPerch", [-0.30, -0.60, 0.0]] } }] },
  9: { a: { pos: ["vista", [0.3, 1.8, 2.4]], look: ["vistaLook", [-0.30, 0.2, 0]], fov: 46, focus: 14.2 },   // focus on the flying macaw, not the 45 m look-at: it was depth-blurred
       b: { pos: ["vista", [0.1, 1.6, 2.0]], look: ["vistaLook", [-0.35, 0.2, 0]], focus: 13.7 },
       moves: [{ t: 38.90, how: "S20",   // swing toward the haze over the far canopy
         a: { pos: ["vista", [-2.0, 0.6, -0.6]], look: ["vistaLook", [-1.2, 0.4, 0.6]], fov: 44, focus: 10.4 },
         b: { pos: ["vista", [-2.2, 0.45, -0.9]], look: ["vistaLook", [-1.4, 0.4, 0.7]], focus: 10.0 } }] },
  10: { a: { pos: ["skylook", [1.0, 0.45, 2.8]], look: ["skyup", [1.8, 0, -1.2]], fov: 56 },
        b: { pos: ["skylook", [0.6, 0.40, 2.2]], look: ["skyup", [1.0, 0, -0.8]] },
        moves: [{ t: 44.05, how: "S14",   // drift across the gap: the clouds crossing it
          a: { pos: ["skylook", [1.6, 0.50, 2.0]], look: ["skyup", [-0.6, 0, -1.6]], fov: 48 },
          b: { pos: ["skylook", [1.45, 0.45, 1.8]], look: ["skyup", [-0.8, 0, -1.5]] } }] },
  11: { a: { pos: ["canopyLook", [2.6, 0.6, 7.6]], look: ["canopyLook", [-1.0, 4.8, 2.5]], fov: 52 },
        b: { pos: ["canopyLook", [2.0, 0.40, 6.8]], look: ["canopyLook", [-1.4, 4.9, 2.8]] },
        moves: [{ t: 48.90, how: "W18",   // the second half: across to the crowns over the river
          a: { pos: ["skylook", [0.9, 2.2, 0.6]], look: ["skylook", [-0.4, 8.5, -3.6]], fov: 54 },
          b: { pos: ["skylook", [0.7, 2.35, 0.3]], look: ["skylook", [-0.45, 8.8, -3.9]] } }] },
  12: { a: { pos: ["monkey", [1.6, 2.2, 3.2]], look: ["monkey", [0.0, 0.58, 0.0]], fov: 40 },
        b: { pos: ["monkey", [1.1, 0.95, 2.2]], look: ["monkey", [-0.05, 0.62, 0.0]] },
        moves: [{ t: 54.38, how: "W12",   // on "they make it": in close on the chittering monkey
          a: { pos: ["monkey", [0.95, 1.05, 1.75]], look: ["monkey", [-0.05, 0.72, 0.0]], fov: 36 },
          b: { pos: ["monkey", [0.80, 1.00, 1.50]], look: ["monkey", [-0.04, 0.75, 0.0]] } }] },
  13: { a: { pos: ["jaguar", [1.0, 1.90, 6.0]], look: ["jaguar", [-0.20, 0.45, 0.0]], fov: 40 },
        b: { pos: ["jaguar", [0.85, 1.75, 5.5]], look: ["jaguar", [-0.22, 0.48, 0.0]] },
        moves: [{ t: 56.75, how: "S18",   // in and a little up: the crouched jaguar against the canopy
          a: { pos: ["jaguar", [1.3, 1.65, 5.2]], look: ["jaguar", [-0.25, 0.55, 0.05]], fov: 42 },
          b: { pos: ["jaguar", [1.15, 1.50, 4.8]], look: ["jaguar", [-0.28, 0.62, 0.05]] } }] },
  14: { a: { pos: ["vista", [-0.6, 0.5, 1.2]], look: ["vistaLook", [-0.4, 0, 0.2]], fov: 46, focus: 12.3 },   // focus on the drifting macaw
        b: { pos: ["vista", [-0.8, 0.35, 0.9]], look: ["vistaLook", [-0.4, 0, 0.2]], focus: 11.9 },
        moves: [{ t: 60.70, how: "S16",   // the last easing down
          a: { pos: ["vista", [-1.0, 0.20, 0.5]], look: ["vistaLook", [-0.4, 0, 0.2]], fov: 44, focus: 11.4 },
          b: { pos: ["vista", [-1.05, 0.15, 0.4]], look: ["vistaLook", [-0.4, 0, 0.2]], focus: 11.3 } }] },
};
const plainCam = (v) => ({ a: { pos: [v.aim, [0.5, 1.6, 3.2]], look: [v.aim, [0, 1.2, 0]], fov: 40 },
  b: { pos: [v.aim, [0.35, 1.58, 2.8]], look: [v.aim, [0, 1.22, 0]] } });
RT.VIEWS = (RT.PLAN || []).map((v) => Object.assign({}, v, RT.CAMERAS[v.n] || plainCam(v)));

RT.story = function (stage, sets, wordsLayer) {
  "use strict";
  const FPS = RT.FPS, DUR = RT.DURATION, V = RT.VIEWS, forest = sets.forest, OX = forest.origin[0];
  const clamp01 = (v) => Math.max(0, Math.min(1, v || 0));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (a, b, t) => { const k = clamp01((t - a) / (b - a)); return k * k * (3 - 2 * k); };
  const frame = (t) => Math.round(t * FPS + 1e-6);
  const bell = (t, at, w) => Math.exp(-Math.pow((t - at) / (w || 0.12), 2));
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const WL = (x, y, z) => [x + OX, y, z];                        // local metres -> WORLD
  const X = RT.EXPR || SF.faces;
  const face = (base, extra) => Object.assign({}, base, extra || {});
  const span = (n) => [V[n - 1].t, n < V.length ? V[n].t : DUR];
  const parseHow = (h) => { const m = /^([A-Z]+)(\d*)$/.exec(h || ""); return m ? { kind: m[1], n: +m[2] || 0 } : { kind: "open", n: 0 }; };

  // ---- spots (WORLD) and camera keys
  function spot(setName, ref) {
    const s = sets[setName]; if (!s) throw new Error("story: no set " + setName);
    let v = s.spots; for (const p of ref.split(".")) { v = v == null ? v : v[/^\d+$/.test(p) ? +p : p]; }
    if (v && !Array.isArray(v) && v.pos) v = v.pos;
    if (!Array.isArray(v) || typeof v[0] !== "number") throw new Error("story: no spot " + setName + "." + ref);
    return v;
  }
  const at = (setName, r) => add3(spot(setName, r[0]), r[1]);
  const camKey = (setName, c, t, ease, extra) => Object.assign({ t, pos: at(setName, c.pos), look: at(setName, c.look), set: setName, ease },
    c.fov ? { fov: c.fov } : {}, c.focus ? { focus: c.focus } : {}, extra || {});
  const keys = [];
  V.forEach((v, i) => {
    const end = i + 1 < V.length ? V[i + 1].t : DUR, h = parseHow(v.how);
    const first = h.kind === "D" ? { ease: "dissolve", dur: h.n / FPS } : h.kind === "W" ? { ease: "whip", frames: h.n } : h.kind === "CUT" ? { ease: "cut" } : {};
    const k0 = camKey(v.set, v.a, v.t, first.ease, first); if (i === 0) delete k0.ease; keys.push(k0);
    let last = v.b;
    for (const m of v.moves || []) {
      const mh = parseHow(m.how);
      keys.push(camKey(v.set, last, m.t, "push"));
      keys.push(camKey(v.set, m.a, m.t, mh.kind === "S" ? "settle" : "whip", { frames: mh.n }));
      last = m.b;
    }
    keys.push(camKey(v.set, last, end, "push"));
  });

  // ---- the last line dims a shade: a dimmer copy of the forest's mood, mixed in over view 14
  const forestDim = (function () {
    const m = forest.mood, g = Object.assign({}, m.grade);
    g.sat = (g.sat || 1.2) * 0.84; g.contrast = (g.contrast || 1.05) * 0.95; g.vignette = Math.min(0.5, (g.vignette || 0.3) + 0.12);
    g.shadowAmt = Math.min(0.6, (g.shadowAmt || 0.3) + 0.1);
    return { clear: 0x7fa47a, fog: [0x9cb9a2, 28, 135], glow: Object.assign({}, m.glow || {}, { haze: ((m.glow && m.glow.haze) || 0.001) * 0.75 }), grade: g };
  })();
  const DIM = { from: span(14)[0] + 1.6, full: DUR - 1.4 };
  const moodAt = (setName, t) => {
    if (setName !== "forest" || !SF.mood) return null;
    const k = smooth(DIM.from, DIM.full, t); if (k <= 0) return null;
    return k >= 1 ? forestDim : SF.mood.mix(forest.mood, forestDim, k);
  };

  // ---- which view is being drawn (in a dissolve both sides are staged separately)
  const startOf = (i) => { const h = parseHow(V[i].how); return h.kind === "W" ? V[i].t - h.n / FPS : V[i].t; };
  const viewIndexAt = (t) => { let i = 0; while (i + 1 < V.length && t >= startOf(i + 1) - 1e-9) i++; return i; };
  function drawingIndex(st, t) {
    const b = st.blend;
    if (b && b.k > 0 && b.k < 1 && st.drawingView) {
      let c = -1; for (let i = 1; i < V.length; i++) if (parseHow(V[i].how).kind === "D" && Math.abs(t - V[i].t) <= 3.6 / FPS) c = i;
      if (c > 0) return st.drawingView(st) === b.from ? c - 1 : c;
    }
    return viewIndexAt(t);
  }

  // ---- the staging hook runs before the cards turn to the camera
  const STAGING = {};
  let cast = null;
  stage.beforeDraw.push((t, st) => { if (cast) { const i = drawingIndex(st, t); stageView(V[i], i, t); } });

  // ---- the cast (opts.parent: the set's group the card lives in)
  const make = (name, setName, ref, opts) => {
    const s = sets[setName], pos = typeof ref === "string" ? spot(setName, ref) : ref;
    const fn = RT.cast[name]; if (!fn) throw new Error("story: no RT.cast." + name);
    const c = fn(stage, pos, Object.assign({ parent: s.group }, opts || {}));
    if (c.group.parent !== s.group) s.group.add(c.group);
    c._home = pos.slice(); c._set = setName; return c;
  };
  cast = {
    narrator: make("villager", "forest", "bank", { variant: "c" }),
    boatman: make("villager", "forest", "canoe", { variant: "a", scale: 0.62 }),
    macaw: make("macaw", "forest", "macaw", { scale: 0.62 }),
    monkey: make("monkey", "forest", "monkey", { scale: 0.8 }),
    jaguar: make("jaguar", "forest", "jaguar", { scale: 0.7 }),
    macawFly: make("macaw", "forest", WL(0.5, 14.2, 5.2), { scale: 2.4 }),
  };
  const all = [];
  for (const v of Object.values(cast)) (Array.isArray(v) ? v : [v]).forEach((c) => all.push(c));
  const place = (c, pos) => { const g = c.group, p = g.parent; c.group.visible = true;
    if (p && p !== stage.scene) { const w = new THREE.Vector3(pos[0], pos[1], pos[2]); p.worldToLocal(w); g.position.copy(w); } else g.position.set(pos[0], pos[1], pos[2]); };
  const show = (c, pos, pose) => { place(c, pos || c._home); if (pose) c.set(pose); };
  const hideAll = () => { for (const c of all) c.group.visible = false; };

  // ---- words, mouths
  const words = SF.words(wordsLayer, RT.WORDS, { y: 0.706 });
  const SPOKEN = RT.SPOKEN || RT.WORDS;
  const cue = (text, after) => { const b = (s) => s.toLowerCase().replace(/[^a-z']/g, "");
    const w = SPOKEN.find((x) => x.at >= (after || 0) - 1e-6 && b(x.text) === b(text)); return w ? w.at : after || 0; };
  RT.SPEAKERS = [[span(1)[0], span(1)[1], "narrator"]];
  const speaking = (who, t) => (RT.SPEAKERS || []).some(([a, b, w]) => w === who && t >= a && t < b);
  function mouth(who, t) {                       // flaps every 2 frames while a word is spoken, the same each render
    if (!speaking(who, t)) return 0;
    const f = frame(t);
    for (let i = 0; i < SPOKEN.length; i++) {
      const w = SPOKEN[i], f0 = Math.round(w.at * FPS), f1 = Math.round(w.end * FPS) - 1;
      if (f < f0 || f >= f1) continue;
      const step = Math.floor((f - f0) / 2); if (step === 0) return 0.8;
      const r = (Math.sin((i + 1) * 127.1 + step * 311.7) * 43758.5453) % 1, rr = Math.abs(r);
      return rr < 0.3 ? 0 : rr < 0.65 ? 0.4 : 0.85;
    }
    return 0;
  }
  const talkFace = (base, m) => (m > 0 ? face(base, { mouth: "open", mouthOpen: m }) : face(base, { mouth: base.mouth === "open" ? "line" : base.mouth }));

  // ---- the animals' poses, each a pure function of t (shared by every view that shows them)
  const monkeyPose = (t) => {                    // looks left, then snaps up on "Look up." (25.33), an ear flick before it
    const up = smooth(25.30, 25.44, t);
    const look = [lerp(lerp(-0.7, 0.1, smooth(23.35, 23.95, t)), 0.04, up), lerp(lerp(-0.25, 0.08, smooth(23.35, 23.95, t)), 1.0, up)];
    const ear = clamp01(Math.max(bell(t, 24.30, 0.11), 0.85 * bell(t, 25.52, 0.11)));
    const chit = smooth(53.30, 53.85, t) * (0.55 + 0.35 * Math.abs(Math.sin(t * 13.5)));
    return { look, ear, chitter: chit };
  };
  const macawPose = (t) => {                     // the macaw on the branch: a wing opens on its line, the tail sways, it looks round
    const w1 = smooth(17.40, 17.90, t) * (1 - smooth(19.20, 19.90, t));
    const w2 = smooth(20.90, 21.45, t) * (1 - smooth(22.30, 22.80, t));
    return { wing: clamp01(w1 + w2), tail: 0.6 * Math.sin(t * 2.2), look: [0.85 * Math.sin(t * 1.7), 0.2 + 0.25 * Math.sin(t * 0.9)] };
  };
  const jaguarPose = (t) => {                    // pads a step on the log, then crouches low with ears back on "Cut them down"
    const cr = smooth(55.35, 56.05, t);
    const wk = clamp01((t - 55.01) / 0.45) * (1 - smooth(55.25, 55.80, t));
    return { walk: wk, crouch: cr };
  };
  const flyPose = (t) => ({ wing: clamp01(0.55 + 0.45 * Math.sin(t * 7.2)), tail: 0.7 * Math.sin(t * 2.1), look: [0.35, 0.1] });
  const flyAt = (t, p, sc) => { cast.macawFly.group.scale.setScalar(sc); show(cast.macawFly, WL(p[0], p[1] + 0.18 * Math.sin(t * 1.7), p[2]), flyPose(t)); };

  // ---- what happens in each view (n -> function of t)
  Object.assign(STAGING, {
    1(t) {                                       // the narrator on the bank: talks, one finger up
      const m = mouth("narrator", t), up = smooth(0.10, 0.42, t);
      show(cast.narrator, null, { face: talkFace(X.earnest, m), look: [-0.25, 0.1], arms: "down",
        armF: [lerp(0.35, 2.80, up), lerp(0.25, 3.00, up)], armN: [-0.28, -0.12], bob: 0.008 * Math.sin(t * 7.5) });
    },
    2(t) {                                       // over the river: the narrator stays until the camera has left him
      if (t < 4.72) STAGING[1](t);
    },
    3(t) {},                                     // the broken landing: nobody
    4(t) {                                       // the boatman in the canoe: both arms pull the paddle
      const s = Math.sin(t * 4.4);
      show(cast.boatman, null, { face: X.calm, look: [0.4, -0.3], arms: "down", tilt: 0.05 * s,
        armN: [-0.25 - 0.28 * s, 0.95 + 0.35 * s], armF: [0.25 - 0.28 * s, -(0.95 + 0.35 * s)], bob: 0.014 * Math.sin(t * 2.2) });
    },
    5(t) {                                       // the macaw on the branch
      show(cast.macaw, null, macawPose(t));
    },
    6(t) {                                       // the monkey on the bank
      show(cast.monkey, null, monkeyPose(t));
    },
    7(t) {                                       // the tilt up: the monkey stays below the frame all through this view;
      show(cast.monkey, null, monkeyPose(t));    // above the crowns the macaw crosses the sky on "giant"
      if (t > 27.5) { const u = smooth(27.5, 29.9, t); flyAt(t, [lerp(4.4, 1.3, u), lerp(23.4, 22.6, u), lerp(-2.0, -7.5, u)], 0.7); }
    },
    8(t) {                                       // high over the treetops; on "One big tree" the macaw flies to the crowned tree
      const k = smooth(32.55, 33.55, t);
      flyAt(t, [lerp(0.5, 8.3, k), lerp(14.2, 14.8, k), lerp(5.2, 23.4, k)], lerp(2.4, 0.95, k));
    },
    9(t) {                                       // the whole forest from high, the macaw crossing it
      flyAt(t, [7.6 - 0.16 * (t - 35.62), 15.8, 22.6], 1.25);
    },
    10(t) {},                                    // straight up: clouds crossing the gap
    11(t) {},                                    // the canopy from below the rim
    12(t) {                                      // down to the monkey: it chitters at the sky on "they make it"
      show(cast.monkey, null, monkeyPose(t));
    },
    13(t) {                                      // the jaguar on the log
      show(cast.jaguar, null, jaguarPose(t));
    },
    14(t) {                                      // the wide forest, dimming; the macaw drifting
      flyAt(t, [7.6 - 0.12 * (t - 58.11), 15.8 + 0.12 * (t - 58.11), 22.6], 1.25);
    },
  });
  function stageView(v, i, t) {
    hideAll();
    (STAGING[v.n] || (() => {}))(t);
  }

  // ---- the camera and the frame hook (words on screen)
  const cam = SF.cam(stage, keys, { moodAt });
  stage.onFrame.push((t) => { words.renderAt(t); });

  const counts = {
    views: V.length, changes: V.length - 1 + V.reduce((a, v) => a + (v.moves || []).filter((m) => parseHow(m.how).kind === "W").length, 0),
    cuts: cam.cuts.length, dissolves: cam.dissolves.length,
    fastMoves: cam.keys.filter((k) => k.ease === "whip").length, softMoves: cam.keys.filter((k) => k.ease === "settle").length,
  };
  return { cam, cast, views: V, keys: cam.keys, counts, words, viewIndexAt };
};
