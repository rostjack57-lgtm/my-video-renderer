/* sets/forest.js: the Amazon jungle — a wide river bend, the bank, the canopy and the sky above it, warm humid morning.
 * Built like the kit's sets/field.js: everything is code, ink lines on geometry, painted textures, one THREE.Group.
 *
 *   const forest = RT.sets.forest(stage);   // { name, group, origin, spots, mood, sun, hemi, fill, sky, river, canoe, log, views, heightAt }
 *
 * Layout (local metres; the set sits at world x = 1500, so every spot below is WORLD = local + [1500, 0, 0]):
 *   - the river runs across the whole set: water z -30 .. 3.4, near bank z 2.6 .. 26 (y = 0)
 *   - a broken landing at x 7.5: two piles in the shallows, three planks of deck, a gap, a plank leaning into the water;
 *     two lone piles on the far bank (the bridge that never reached) — line 3, "No bridge crosses it"
 *   - a dugout canoe with a paddle, tied at the near bank (x -4.0, z 2.4) — line 4, "the road is the river"
 *   - the fallen mossy log on the near bank (x 4.6, z 6.8): the jaguar's perch
 *   - hero trees with buttress fins, vines and merged leaf crowns; the macaw's tree at (-8.2, 6.2) carries a branch that
 *     reaches out over the water toward (-4.5, 3.0)
 *   - the bank floor: dark leaf litter (painted soil, fallen leaves, twigs, moss), foliage texture, undergrowth
 *   - a canopy layer of leaf crowns at y 10.3 .. 13.3 over the bank, with a look-up sky window above the skylook point
 *     (ellipse at 0.5, 5.0; 5.4 x 4.6 m) and small sun holes above each character's caster point, so the bank is dappled
 *     with sun patches and the look-up views see clouds
 *   - the far bank z < -30: dark rising ground, a row of tree cut-outs, the merged dark mass of the far canopy (hides the
 *     horizon), tall emergents
 *   - the sky: a dome that rides the camera, deep blue above, humid pale horizon, white cumulus, also overhead
 *   - light: a high warm sun on the -x/+z side (shadows toward +x, -z), green-blue sky light in the shade, a cool fill
 *     from the river; the canopy casts the sun's shadows and the glow pass draws warm shafts and haze in the air
 *
 * Spots (world): bank, river, macaw, macawLook, monkey, jaguar, jaguarGround, canoe, bridge, walk, bigTree, canopyPerch,
 *   canopy, canopyLook, skylook, skyup, vista, vistaLook.
 * Also returned: sun, hemi, fill, sky (the dome rig), river (the water mesh), canoe (its group), log (the fallen log),
 *   views (suggested cameras, world), heightAt(x, z) (the bank is flat: 0; the water is lower).
 */
window.RT = window.RT || {}; RT.sets = RT.sets || {};
RT.sets.forest = function (stage) {
  "use strict";
  const O = SF.outdoor, P = SF.paint, OX = 1500, FAR = 200;
  const group = new THREE.Group(); group.name = "set:forest";
  const root = new THREE.Group(); root.position.set(OX, 0, 0); group.add(root);
  if (stage && stage.scene && !stage.addSet) stage.scene.add(group);
  const W = (x, y, z) => [x + OX, y, z];
  const add = (m, o) => { o = o || {}; if (m.isMesh) { m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false; } if (o.ink != null) m.userData.ink = o.ink; root.add(m); return m; };
  const put = (obj, x, y, z, ry, o) => { obj.position.set(x, y, z); if (ry) obj.rotation.y = ry; o = o || {};
    obj.traverse((m) => { if (m.isMesh && !m.userData.noDepth && !m.userData.card) { m.castShadow = o.cast !== false; m.receiveShadow = true; } }); root.add(obj); return obj; };
  const lam = (map, opts) => new THREE.MeshLambertMaterial(Object.assign({ map: map || null }, opts || {}));
  const R = O.rng(1500);

  // ------------------------------------------------------------------ materials (only what this set uses)
  // the bank floor: dark soil, fallen leaves, twigs and moss (a jungle floor, not a lawn)
  function litterTex() {
    const S = 512, [c, g] = O.canvas(S, S), r = O.rng(943);
    const soil = O.hex("#2c3720"), brown = O.hex("#443520"), moss = O.hex("#37521f"), dark = O.hex("#18200f");
    const leafCols = [O.hex("#6a5a2c"), O.hex("#7a6434"), O.hex("#4a6224"), O.hex("#57452a"), O.hex("#8a7436"), O.hex("#3f5a24")];
    g.fillStyle = O.rgb(soil); g.fillRect(0, 0, S, S);
    const rep = (x, y, rad, fn) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { const X = x + dx, Y = y + dy;
      if (X + rad < 0 || X - rad > S || Y + rad < 0 || Y - rad > S) continue; fn(X, Y); } };
    for (let i = 0; i < 90; i++) { const x = r() * S, y = r() * S, rad = 20 + r() * 70, col = r() < 0.5 ? brown : moss, a = 0.12 + r() * 0.16;
      rep(x, y, rad, (X, Y) => { const gr = g.createRadialGradient(X, Y, 0, X, Y, rad); gr.addColorStop(0, O.rgba(col, a)); gr.addColorStop(1, O.rgba(col, 0));
        g.fillStyle = gr; g.fillRect(X - rad, Y - rad, rad * 2, rad * 2); }); }
    for (let i = 0; i < 1500; i++) { const x = r() * S, y = r() * S, w = 3 + r() * 7, h = w * (0.34 + r() * 0.3), a = r() * 3.2;
      const col = leafCols[Math.floor(r() * leafCols.length)], k = 0.6 + r() * 0.65, al = 0.5 + r() * 0.42;
      rep(x, y, w + 2, (X, Y) => { g.fillStyle = O.rgba(col, al, k); g.beginPath(); g.ellipse(X, Y, w, h, a, 0, 7); g.fill();
        g.strokeStyle = O.rgba(dark, 0.42); g.lineWidth = 1; g.stroke(); }); }
    for (let i = 0; i < 100; i++) { const x = r() * S, y = r() * S, l = 8 + r() * 22, a = r() * 3.2;
      rep(x, y, l, (X, Y) => { g.strokeStyle = O.rgba(O.hex("#241b12"), 0.62); g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); g.stroke(); }); }
    return O.tex(c);
  }
  const TX = {
    floor: O.tile(litterTex(), 2.8),
    mud: O.tile(P.plaster({ seed: 612, base: "#4c3b28" }), 2.4),
    farG: O.tile(O.paint.grass({ seed: 613, base: "#22381a" }), 8.0),
    bark: O.tile(P.planks({ seed: 614, count: 4, base: "#5a4a38", vertical: true, gap: "#1e1710" }), 1.5),
    plank: O.tile(P.planks({ seed: 615, count: 4, base: "#5c4530", vertical: true }), 1.1),
    wood: O.tile(P.planks({ seed: 616, count: 3, base: "#3e2e20", vertical: false }), 1.0),
    leaf: O.tile(O.paint.grass({ seed: 617, base: "#38601f" }), 1.6),
    leafDark: O.tile(O.paint.grass({ seed: 618, base: "#28481a" }), 2.4),
  };
  const matFloor = lam(TX.floor, { vertexColors: true });
  const matMud = lam(TX.mud);
  const matFar = lam(TX.farG, { vertexColors: true });
  const matBark = lam(TX.bark);
  const matRoot = lam(null, { color: 0x3e3324 });
  const matPlank = lam(TX.plank, { side: THREE.DoubleSide });
  const matWood = lam(TX.wood, { side: THREE.DoubleSide });
  const matWoodD = lam(TX.wood, { color: 0x9a8a78, side: THREE.DoubleSide });
  const matLeaf = new THREE.MeshLambertMaterial({ map: TX.leaf, vertexColors: true });
  const matLeafDark = new THREE.MeshLambertMaterial({ map: TX.leafDark, vertexColors: true });
  const matVine = lam(null, { color: 0x3c5a2a });
  const matMoss = lam(null, { color: 0x466028 });
  const matDoubleV = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });

  // ------------------------------------------------------------------ the bank floor, the mud lip, the river
  const FX0 = -26, FX1 = 26, FZ0 = 2.6, FZ1 = 26;
  const fgpl = new THREE.PlaneGeometry(FX1 - FX0, FZ1 - FZ0, 44, 34);
  { const uv = fgpl.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (FX1 - FX0), uv.getY(i) * (FZ1 - FZ0)); }
  P.shade(fgpl, (x, y) => 0.74 + 0.24 * Math.sin(x * 0.28 + 0.6) * Math.sin(y * 0.22) + 0.09 * Math.sin(x * 1.1 + y * 1.6));
  const floor = new THREE.Mesh(fgpl, matFloor);
  floor.rotation.x = -Math.PI / 2; floor.position.set((FX0 + FX1) / 2, 0, (FZ0 + FZ1) / 2); add(floor, { cast: false });

  const mudG = new THREE.PlaneGeometry(54, 2.6, 24, 2);
  { const uv = mudG.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 54, uv.getY(i) * 2.6); }
  const mud = new THREE.Mesh(mudG, matMud);
  mud.rotation.x = -Math.PI / 2; mud.position.set(0, 0.016, 1.9); mud.userData.ink = 0.3; add(mud, { cast: false });

  // the water: painted ripples, bright glints, deep navy-teal (a colour the rule book asks for in the frame)
  function waterTex() {
    const S = 512, [c, g] = O.canvas(S, S), r = O.rng(917);
    const deep = O.hex("#0b2c40"), mid = O.hex("#14405a"), pool = O.hex("#1d5871"), glint = [214, 242, 238];
    g.fillStyle = O.rgb(mid); g.fillRect(0, 0, S, S);
    const rep = (x, y, rad, fn) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { const X = x + dx, Y = y + dy;
      if (X + rad < 0 || X - rad > S || Y + rad < 0 || Y - rad > S) continue; fn(X, Y); } };
    for (let i = 0; i < 30; i++) { const x = r() * S, y = r() * S, rx = 30 + r() * 80, ry = 6 + r() * 16, k = r(), a = 0.07 + r() * 0.08, col = k < 0.55 ? deep : pool;
      rep(x, y, rx, (X, Y) => { g.fillStyle = O.rgba(col, a); g.beginPath(); g.ellipse(X, Y, rx, ry, 0, 0, 7); g.fill(); }); }
    for (let i = 0; i < 760; i++) { const x = r() * S, y = r() * S, w = 14 + r() * 58, bend = (r() - 0.5) * 5, lw = 1.0 + r() * 2.0, k = r(), a = 0.08 + r() * 0.16;
      rep(x, y, w, (X, Y) => { g.strokeStyle = O.rgba(k < 0.62 ? deep : glint, a); g.lineWidth = lw;
        g.beginPath(); g.moveTo(X - w / 2, Y); g.quadraticCurveTo(X, Y + bend, X + w / 2, Y + bend * 0.3); g.stroke(); }); }
    for (let i = 0; i < 170; i++) { const x = r() * S, y = r() * S, w = 6 + r() * 24, a = 0.28 + r() * 0.44, dy = (r() - 0.5) * 2;
      rep(x, y, w, (X, Y) => { g.strokeStyle = O.rgba(glint, a); g.lineWidth = 1.5; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + w, Y + dy); g.stroke(); }); }
    return O.tex(c);
  }
  const RZ0 = -30, RZ1 = 3.4;
  const wtex = waterTex(); wtex.repeat.set(1 / 16, 1 / 16);
  const wg = new THREE.PlaneGeometry(220, RZ1 - RZ0, 56, 10);
  { const uv = wg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 220, uv.getY(i) * (RZ1 - RZ0));
    P.shade(wg, (x, y) => 0.88 + 0.12 * Math.sin(x * 0.14 + y * 0.7)); }
  const river = new THREE.Mesh(wg, lam(wtex, { vertexColors: true }));
  river.rotation.x = -Math.PI / 2; river.position.set(0, -0.30, (RZ0 + RZ1) / 2); river.userData.ink = 0.2; river.castShadow = false; add(river, { cast: false });
  // the water drifts: a pure function of t (no state kept between frames)
  if (stage && stage.onFrame) stage.onFrame.push((t) => { wtex.offset.set(0.018 * Math.sin(t * 0.50), -0.028 * t); });

  // ------------------------------------------------------------------ the far bank and the jungle wall behind the river
  const farG = new THREE.PlaneGeometry(180, 60, 30, 10);
  { const uv = farG.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 180, uv.getY(i) * 60);
    P.shade(farG, (x, y) => 0.8 + 0.2 * Math.sin(x * 0.08) * Math.sin(y * 0.12 + 0.7)); }
  const far = new THREE.Mesh(farG, matFar);
  far.rotation.x = -Math.PI / 2; far.position.set(0, 0.28, -58); add(far, { cast: false });
  { const lip = new THREE.Mesh(new THREE.PlaneGeometry(180, 1.1), matMud);    // the far waterline: no gap under the far ground
    lip.position.set(0, -0.22, -27.97); add(lip, { cast: false }); }
  { const wall = new THREE.Mesh(new THREE.PlaneGeometry(180, 3.6), lam(null, { color: 0x182b16 }));   // dark far undergrowth: no sky low between the far trunks
    wall.position.set(0, 2.0, -42.5); add(wall, { cast: false }); }
  const farCols = ["#1b3418", "#223f1c", "#2a4a22", "#183016", "#2c5024"];
  for (let i = 0; i < 46; i++) {                                           // the near row of the far jungle
    const x = -70 + R() * 140, z = -31.5 - R() * 9.5, h = 10 + R() * 9;
    const t = O.treeCard(700 + i, { h, color: farCols[i % farCols.length] });
    t.position.set(x, 0.26, z); t.rotation.y = (R() - 0.5) * 0.5; root.add(t);
  }
  {                                                                        // the mass of the far jungle: hides the horizon
    const parts = [];
    for (let i = 0; i < 130; i++) {
      const x = -96 + R() * 192, z = -40 - R() * 34, s = 4.5 + R() * 6.5, y = 3.0 + R() * 12;
      parts.push({ geo: new THREE.SphereGeometry(s, 8, 6), m: O.M4(x, y, z, 0, R() * 3, 0, 1, 0.74 + R() * 0.2, 1),
        color: [0.42 + R() * 0.26, 0.56 + R() * 0.26, 0.4 + R() * 0.2], grad: [0.5, 1.0] });
    }
    const mass = new THREE.Mesh(O.mergeColored(parts), matLeafDark);
    mass.userData.ink = 0.28; add(mass, { cast: false });
  }
  for (let i = 0; i < 22; i++) {                                           // emergent trees standing out of the far mass
    const x = -80 + R() * 160, z = -42 - R() * 20, h = 20 + R() * 14;
    const t = O.treeCard(760 + i, { h, color: farCols[(i + 2) % farCols.length] });
    t.position.set(x, 3.0, z); t.rotation.y = (R() - 0.5) * 0.4; root.add(t);
  }

  // ------------------------------------------------------------------ helpers: a round beam between two points, a buttress fin
  function beam(a, b, rA, rB, mat, ink, cast) {
    const A = new THREE.Vector3(a[0], a[1], a[2]), B = new THREE.Vector3(b[0], b[1], b[2]);
    const d = new THREE.Vector3().subVectors(B, A), len = d.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rB, rA, len, 9, 1), mat);
    m.position.copy(A).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    m.castShadow = cast !== false; m.receiveShadow = true; m.userData.ink = ink == null ? 0.8 : ink; root.add(m); return m;
  }
  const finCache = {};
  function buttressFin(h) {
    const key = Math.round(h * 10);
    if (finCache[key]) return finCache[key];
    const r = Math.max(0.62, h * 0.07), sh = new THREE.Shape();
    sh.moveTo(0.02, 0); sh.lineTo(r * 2.5, 0);
    sh.quadraticCurveTo(r * 0.95, r * 0.7, r * 0.62, Math.min(2.7, h * 0.24));
    sh.lineTo(0.03, Math.min(3.0, h * 0.28)); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: false, curveSegments: 5 });
    g.translate(0, 0, -0.07);
    return (finCache[key] = g);
  }

  // ---- a hero tree: tapered trunk, buttress fins, merged leaf crown, hanging vines
  function heroTree(x, z, h, seed, o) {
    o = o || {};
    const r = O.rng(seed), T = new THREE.Group(), tr = 0.22 + h * 0.05, th = h * 0.74;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(tr * 0.6, tr, th, 12, 1), matBark);
    trunk.position.y = th / 2; trunk.castShadow = trunk.receiveShadow = true; trunk.userData.ink = 0.85; T.add(trunk);
    const nf = 6, finG = buttressFin(h);
    for (let i = 0; i < nf; i++) {
      const fin = new THREE.Mesh(finG, matRoot); fin.rotation.y = (i / nf) * Math.PI * 2 + r() * 0.4;
      fin.castShadow = fin.receiveShadow = true; fin.userData.ink = 0.8; T.add(fin);
    }
    const parts = [], n = 11;
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, rad = r() * h * 0.115, s = h * (0.085 + r() * 0.065);
      const col = [0.5 + r() * 0.24, 0.62 + r() * 0.2, 0.44 + r() * 0.18];
      parts.push({ geo: new THREE.SphereGeometry(s, 12, 9),
        m: O.M4(Math.cos(a) * rad, h * (0.76 + r() * 0.24), Math.sin(a) * rad, 0, r() * 3, 0, 1, 0.64 + r() * 0.2, 1), color: col, grad: [0.5, 1.02] });
    }
    const cm = new THREE.Mesh(O.mergeColored(parts), matLeaf);
    cm.castShadow = cm.receiveShadow = true; cm.userData.ink = 0.42; T.add(cm);
    const nv = 3 + Math.floor(r() * 3);
    for (let i = 0; i < nv; i++) {
      const len = 1.8 + r() * h * 0.28, vx = (r() - 0.5) * h * 0.17, vz = (r() - 0.5) * h * 0.17, top = h * (0.72 + r() * 0.1);
      const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.034, len, 5), matVine);
      vine.position.set(vx, top - len / 2, vz); vine.userData.ink = 0.45; T.add(vine);
    }
    T.position.set(x, 0, z); root.add(T); return T;
  }

  // hero trees round the bank (kept clear of the action ground and of the camera side, z > 18 behind)
  const TREES = [[-8.2, 6.2, 13.5, 901], [14.2, 9.6, 12.0, 902], [-16.8, 12.6, 11.6, 903], [18.6, 15.2, 12.6, 904],
    [-11.5, 21.0, 12.2, 905], [8.2, 21.6, 13.0, 906], [-22.0, 6.4, 10.6, 907]];
  const treeGroups = TREES.map(([x, z, h, s]) => heroTree(x, z, h, s));

  // the macaw's tree: a branch reaching out over the water, with one small twig
  const BR = { a: [-7.9, 3.2, 5.8], b: [-4.5, 3.12, 3.0] };
  beam(BR.a, BR.b, 0.17, 0.085, matBark, 0.85);
  beam([-5.9, 3.2, 4.1], [-5.2, 3.62, 4.5], 0.05, 0.03, matBark, 0.7);

  // ---- the canopy layer overhead: leaf crowns with a sky window kept open above the bank
  // sun holes: where the canopy must stay open so the look-up views see sky and the characters keep the sun
  // (a point at height y is shadowed by the canopy at x + 0.30*(12-y), z + 0.233*(12-y): the sun sits at 9, 30, 10)
  const HOLES = [[0.5, 5.0, 5.4, 4.6], [4.2, 12.4, 2.6], [0.2, 8.4, 2.2], [7.87, 9.34, 2.4], [-0.43, 4.68, 2.4], [-2.87, 5.76, 2.2], [10.65, 4.43, 2.6]];
  const gap = (x, z) => {
    if (Math.pow((x - HOLES[0][0]) / HOLES[0][2], 2) + Math.pow((z - HOLES[0][1]) / HOLES[0][3], 2) < 1) return true;
    for (let i = 1; i < HOLES.length; i++) if (Math.hypot(x - HOLES[i][0], z - HOLES[i][1]) < HOLES[i][2]) return true;
    return false;
  };
  // the canopy stands over the bank only: a crown over the open river read as leaves floating with nothing under them
  const canopyParts = [];
  for (let i = 0; i < 78; i++) {
    const x = -27 + R() * 54, z = 4.6 + R() * 15.5;
    if (gap(x, z)) continue;
    const s = 1.9 + R() * 1.5, y = 10.3 + R() * 3.0;
    canopyParts.push({ geo: new THREE.SphereGeometry(s, 12, 9), m: O.M4(x, y, z, 0, R() * 3, 0, 1, 0.62 + R() * 0.2, 1),
      color: [0.44 + R() * 0.26, 0.56 + R() * 0.26, 0.4 + R() * 0.2], grad: [0.5, 1.02] });
  }
  const canopyMesh = new THREE.Mesh(O.mergeColored(canopyParts), matLeaf);
  canopyMesh.castShadow = canopyMesh.receiveShadow = true; canopyMesh.userData.ink = 0.4; add(canopyMesh);

  // ---- the air: canopy and trees sway in the wind, loose leaves swing down to the bank (a pure function of t)
  const drift = [];
  {
    const leafG = new THREE.PlaneGeometry(0.22, 0.13);
    const cols = [0x6f9a2e, 0x8aa93c, 0x4f7a26, 0x9a8a3a];
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(leafG, new THREE.MeshLambertMaterial({ color: cols[i % 4], side: THREE.DoubleSide }));
      m.userData.ink = 0.3; m.castShadow = false; m.receiveShadow = false;
      m.userData.f = { x: -15 + R() * 30, y: 8.5 + R() * 4.5, z: 4.8 + R() * 11, ph: R() * 6.28, sp: 0.055 + R() * 0.05, amp: 0.45 + R() * 0.55, spin: 0.9 + R() * 1.4 };
      root.add(m); drift.push(m);
    }
    if (stage && stage.onFrame) stage.onFrame.push((t) => {
      canopyMesh.position.x = 0.16 * Math.sin(t * 0.8) + 0.07 * Math.sin(t * 1.9 + 1.3);
      canopyMesh.position.z = 0.10 * Math.sin(t * 0.63 + 0.5);
      canopyMesh.rotation.z = 0.010 * Math.sin(t * 0.71);
      treeGroups.forEach((g, i) => { g.rotation.z = 0.0045 * Math.sin(t * 0.85 + i * 1.7); g.rotation.x = 0.0035 * Math.sin(t * 0.66 + i * 2.3); });
      for (const m of drift) {
        const f = m.userData.f, k = ((t * f.sp + f.ph / 6.2832) % 1 + 1) % 1;
        m.position.set(f.x + Math.sin(t * 1.3 + f.ph) * f.amp, f.y * (1 - k), f.z + Math.cos(t * 1.05 + f.ph) * f.amp * 0.6);
        m.rotation.set(Math.sin(t * f.spin + f.ph) * 0.9, t * f.spin * 0.7, Math.cos(t * f.spin * 0.8 + f.ph) * 0.7);
      }
    });
  }

  // hanging lianas in the window edges and round the bank (all shadows off except the big strands)
  // (no free-hanging lianas over the bank: seen from the vista they read as poles; short strands stay inside the crowns)
  for (let i = 0; i < 10; i++) {
    const a = R() * Math.PI * 2, rad = 9.0 + R() * 6.0, x = 1.0 + Math.cos(a) * rad * 1.15, z = 6.5 + Math.sin(a) * rad * 0.95;
    if (z < 0.5) continue;
    const top = 11.0 + R() * 2.0, len = 1.6 + R() * 1.4;
    beam([x, top, z], [x + (R() - 0.5) * 0.35, top - len, z + (R() - 0.5) * 0.35], 0.03, 0.045, matVine, 0.5, false);
  }

  // ---- the broken landing (line 3): two piles, a gap, a plank leaning into the water
  const BX = 7.5;
  beam([BX - 1.0, -0.85, 2.0], [BX - 1.0, 1.52, 2.0], 0.18, 0.15, matWoodD, 0.85);
  beam([BX + 1.0, -0.85, 2.0], [BX + 1.0, 1.44, 2.0], 0.18, 0.15, matWoodD, 0.85);
  O.box(root, 2.5, 0.12, 0.18, matWood, BX, 1.28, 2.0);
  for (let i = 0; i < 3; i++) {                                            // ragged deck boards, stopping short
    const b = O.box(root, 0.4, 0.07, 1.75 + (i === 2 ? -0.5 : 0), matPlank, BX - 0.95 + i * 0.46, 1.385, 2.28 - (i === 2 ? 0.25 : 0));
    b.userData.ink = 0.75; b.castShadow = b.receiveShadow = true;
  }
  {                                                                         // a plank leaning from the deck into the water
    const lp = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.07, 3.2), matPlank);
    lp.position.set(BX + 0.92, 0.56, 1.15); lp.rotation.set(-0.62, 0.16, 0.09);
    lp.castShadow = lp.receiveShadow = true; lp.userData.ink = 0.8; root.add(lp);
  }
  // the far piles: a bridge that never reached the other side
  beam([BX - 1.0, -0.35, -29.2], [BX - 1.0, 1.35, -29.2], 0.2, 0.16, matWoodD, 0.7);
  beam([BX + 1.0, -0.35, -29.2], [BX + 1.0, 1.3, -29.2], 0.2, 0.16, matWoodD, 0.7);

  // ---- the dugout canoe at the near bank, with a paddle (line 4)
  const CX = -4.0, CZ = 2.35, CY = 0.15;
  const canoe = new THREE.Group();
  {
    const hullMat = lam(TX.wood, { side: THREE.DoubleSide });
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 4.0, 14, 1, true, 0, Math.PI), hullMat);
    hull.rotation.z = -Math.PI / 2; hull.scale.set(1, 1, 0.92); hull.userData.ink = 0.8; hull.castShadow = hull.receiveShadow = true; canoe.add(hull);
    for (const s of [-1, 1]) {                                             // pointed bow and stern
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.0, 12, 1, true, 0, Math.PI), hullMat);
      tip.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2; tip.scale.set(1, 1, 0.92);
      tip.position.x = s * 2.45; tip.userData.ink = 0.8; tip.castShadow = tip.receiveShadow = true; canoe.add(tip);
    }
    for (const x of [-1.1, 1.1]) {                                         // two thwarts
      const th = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.86), lam(TX.plank)); th.position.set(x, -0.12, 0);
      th.userData.ink = 0.7; th.castShadow = th.receiveShadow = true; canoe.add(th);
    }
    const floorB = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.04, 0.5), lam(null, { color: 0x3c2c1e })); floorB.position.set(0, -0.38, 0); canoe.add(floorB);
    // a paddle lying across the gunwale
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 1.9, 6), lam(TX.plank)); shaft.rotation.set(0.1, 0.4, 1.05); shaft.position.set(-1.55, 0.12, 0.15); shaft.userData.ink = 0.75; canoe.add(shaft);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.03, 0.24), lam(TX.plank)); blade.rotation.set(0.1, 0.4, 1.05); blade.position.set(-2.5, 0.36, 0.4); blade.userData.ink = 0.75; canoe.add(blade);
    const moor = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 1.5, 7), matWoodD); moor.position.set(2.5, 0.45, 0.75); moor.userData.ink = 0.8; moor.castShadow = moor.receiveShadow = true; canoe.add(moor);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.6, 5), lam(null, { color: 0xb09a6c }));
    rope.position.set(1.7, 0.3, 0.4); rope.rotation.z = 1.35; rope.rotation.y = -0.3; rope.userData.ink = 0.5; canoe.add(rope);
  }
  canoe.position.set(CX, CY, CZ); canoe.rotation.y = 0.16; root.add(canoe);

  // ---- the fallen mossy log (the jaguar's perch)
  const LX = 4.6, LZ = 6.8;
  const log = beam([LX - 3.0, 0.44, LZ + 0.74], [LX + 2.8, 0.42, LZ - 0.68], 0.5, 0.42, matBark, 0.85);
  // moss caps: small, on the log's crown and on its far (camera-away) side — the full-size caps stood above the jaguar's
  // feet and hid its legs from the view 13 camera (they read as lily pads in front of the cat)
  for (const [dx, dz, s] of [[-2.1, 0.36, 0.40], [-1.0, 0.05, 0.44], [0.5, -0.29, 0.38], [1.7, -0.55, 0.32]]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(s, 10, 7), matMoss);
    m.scale.set(1.4, 0.30, 0.8); m.position.set(LX + dx, 0.76, LZ + dz);
    m.castShadow = m.receiveShadow = true; m.userData.ink = 0.35; root.add(m);
  }
  { const end = new THREE.Mesh(new THREE.CircleGeometry(0.5, 12), lam(null, { color: 0x2e2218 }));    // the hollow end
    end.position.set(LX - 3.02, 0.44, LZ + 0.74); end.rotation.y = -Math.PI / 2 + 0.24; root.add(end); }

  // ---- the understory: ferns, broad-leaf plants, low bushes (one merged mesh each, cheap)
  const clear = (x, z) => {
    if (z < 3.9) return false;                                             // the water and the mud bank
    if (Math.hypot(x - LX, z - LZ) < 2.6) return false;                    // the log
    if (Math.hypot(x - CX, z - CZ) < 3.4) return false;                    // the canoe
    if (Math.abs(x - 0.3) < 3.6 && z > 4.2 && z < 14.6) return false;      // the open ground the characters and cameras use
    if (Math.hypot(x - 7.5, z - 3.4) < 2.6) return false;                  // the landing
    if (Math.hypot(x - BX, z - 2.0) < 1.6) return false;
    for (const [tx, tz] of TREES) if (Math.hypot(x - tx, z - tz) < 1.5) return false;
    return true;
  };
  function undergrowth(o) {
    const r = O.rng(o.seed || 21), [x0, z0, x1, z1] = o.area, parts = [];
    const blade = new THREE.ConeGeometry(o.w || 0.18, 1, 4, 1, true); blade.translate(0, 0.5, 0);
    const base = o.color || [0.4, 0.62, 0.26], nb = o.blades || 6;
    for (let i = 0; i < o.n; i++) {
      const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0);
      if (o.keep && !o.keep(x, z)) continue;
      const hh = o.h * (0.6 + r() * 0.6);
      for (let k = 0; k < nb; k++) {
        const a = (k / nb) * Math.PI * 2 + r() * 0.8, tilt = 0.3 + r() * 0.75, kk = 0.62 + r() * 0.4;
        parts.push({ geo: blade, m: O.M4(x, 0, z, 0, a, tilt, 1, hh * (0.7 + r() * 0.55), 1),
          color: [base[0] * kk, base[1] * kk, base[2] * kk], grad: [0.45, 1.0] });
      }
    }
    const mesh = new THREE.Mesh(O.mergeColored(parts), matDoubleV);
    mesh.castShadow = o.cast !== false; mesh.receiveShadow = true; mesh.userData.ink = o.ink == null ? 0.32 : o.ink;
    return mesh;
  }
  add(undergrowth({ seed: 621, n: 900, area: [FX0 + 0.5, 3.6, FX1 - 0.5, FZ1 - 0.4], keep: clear, h: 0.62, w: 0.12, blades: 6, color: [0.24, 0.42, 0.17] }), { cast: true });
  add(undergrowth({ seed: 622, n: 130, area: [FX0 + 1, 4.4, FX1 - 1, FZ1 - 1], keep: clear, h: 0.95, w: 0.24, blades: 5, color: [0.27, 0.46, 0.2], ink: 0.4 }), { cast: true });
  add(undergrowth({ seed: 623, n: 220, area: [-24, RZ0 - 13, 24, RZ0 - 1.2], keep: () => true, h: 0.95, w: 0.26, blades: 5, color: [0.2, 0.36, 0.16], ink: 0.3 }), { cast: false });
  // low bushes at the back and the corners
  for (const [x, z, len, ry] of [[-14, 18.5, 8, 0.2], [13, 19.5, 7, -0.2], [-20, 13.5, 6, 0.5], [20, 8.5, 5, -0.4], [-3.5, 15.2, 4.5, 0.1]]) {
    const h = O.hedge({ seed: Math.round(x * 7 + z), len }); h.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.userData.ink = 0.5; } });
    put(h, x, 0, z, ry);
  }

  // ------------------------------------------------------------------ the sky (a dome that rides the camera) and its clouds
  const sky = O.sky(stage, group, { top: "#1b4f9c", mid: "#4b88c9", horizon: "#cfe2dc", below: "#6f8c62",
    clouds: [{ seed: 1, az: 0.15, el: 1.15, w: 24 }, { seed: 2, az: -0.85, el: 1.28, w: 20 }, { seed: 3, az: 0.95, el: 1.05, w: 22 },
      { seed: 4, az: -0.3, el: 0.88, w: 18 }, { seed: 5, az: 2.4, el: 0.92, w: 20 }, { seed: 6, az: 0.35, el: 0.45, w: 28 },
      { seed: 7, az: -0.75, el: 0.3, w: 22 }, { seed: 8, az: 2.9, el: 0.42, w: 24 }, { seed: 9, az: -2.3, el: 0.5, w: 22 },
      { seed: 10, az: 1.7, el: 0.3, w: 18 }] });

  // ------------------------------------------------------------------ light: a high warm sun, green-blue sky light, a cool fill
  const hemi = new THREE.HemisphereLight(0xa6ccd4, 0x2a3a1c, 0.82); root.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d0, 2.3); sun.position.set(9, 30, 10); sun.target.position.set(0, 0, 3); root.add(sun); root.add(sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  { const c = sun.shadow.camera; c.left = -32; c.right = 32; c.top = 32; c.bottom = -32; c.near = 1; c.far = 100; }
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; sun.shadow.radius = 4;
  const fill = new THREE.DirectionalLight(0xbfe6dc, 0.42); fill.position.set(-9, 7, -16); root.add(fill);

  // ------------------------------------------------------------------ spots (WORLD) and suggested cameras
  const mX = BR.a[0] + (BR.b[0] - BR.a[0]) * 0.72, mZ = BR.a[2] + (BR.b[2] - BR.a[2]) * 0.72;
  const spots = {
    bank: W(0.6, 0, 9.6),                  // the narrator's ground spot
    river: W(1.2, 0.2, -1.0),              // mid-river, for the wide water
    macaw: W(mX, 3.30, mZ),                // on the branch (its feet)
    macawLook: W(mX, 3.5, mZ - 0.9),
    monkey: W(-3.4, 0, 5.6),               // on the bank near the canoe
    jaguar: W(4.6, 0.87, 6.8),             // on the fallen log
    jaguarGround: W(2.4, 0, 10.4),
    canoe: W(CX, 0.06, CZ),                // the boatman's feet, inside the hull
    bridge: W(BX, 1.3, 2.0),               // the broken landing
    walk: W(1.6, 0, 12.4),
    bigTree: W(-8.2, 0, 6.2),              // the macaw tree's foot
    canopyPerch: W(8.2, 13.4, 21.6),       // the crown of the tall tree behind the bank (view 8's re-aim)
    canopy: W(0, 18.5, 20),                // high above the canopy, looking in
    canopyLook: W(0, 8, -2),
    skylook: W(0.4, 1.6, 5.2),             // low on the bank, in the sky window
    skyup: W(0, 26, 4),                    // straight up through it
    vista: W(12, 20, 32),                  // the whole forest from high
    vistaLook: W(-3, 4, -4),
  };

  const views = {
    v1: { pos: W(1.75, 1.62, 12.7), look: W(0.45, 1.32, 9.6), fov: 40, set: "forest" },
    v2: { pos: W(7.7, 2.8, 8.5), look: W(-1.3, 0.8, -5.0), fov: 44, set: "forest" },
    v3: { pos: W(BX + 2.8, 1.75, 6.6), look: W(BX - 0.3, 1.4, 1.4), fov: 42, set: "forest" },
    v4: { pos: W(CX - 2.6, 1.5, 5.4), look: W(CX + 0.1, 0.7, 2.4), fov: 40, set: "forest" },
    vmac: { pos: W(mX + 1.9, 4.35, mZ + 3.1), look: W(mX, 3.35, mZ), fov: 38, set: "forest" },
    vjag: { pos: W(5.15, 2.2, 10.2), look: W(4.35, 1.22, 6.8), fov: 38, set: "forest" },
    vcan: { pos: W(0.5, 19.1, 22.2), look: W(-0.5, 8, -2), fov: 50, set: "forest" },
    vup: { pos: W(0.75, 2.15, 7.4), look: W(0.2, 26, 4), fov: 52, set: "forest" },
    vvis: { pos: W(12.3, 20.4, 33.2), look: W(-3.3, 4, -4), fov: 46, set: "forest" },
  };

  return {
    name: "forest", group, origin: [OX, 0, 0], spots,
    mood: { clear: 0x8fc0d8, fog: [0xa9c6b4, 30, 175], glow: { haze: 0.0016, hazeDist: 22, hazeForward: 2.2, hazeTint: [1.0, 0.93, 0.76] },
      // a sunny day set: its own grade (sat 1.22, contrast 1.06), green-violet shade, warm highlights, a soft vignette
      grade: { sat: 1.22, satRed: 0.85, contrast: 1.06, curve: 0.3, pivot: 0.45, shadowTint: [0.86, 0.96, 1.08], shadowAmt: 0.34,
        warm: [1.05, 1.0, 0.92], warmAmt: 0.32, lift: [0.02, 0.024, 0.028], vignette: 0.32 } },
    // the vista and the canopy camera see far: the camera's far limit must reach it (raised once, never lowered)
    onMood(m, st) { const cam = st && st.camera; if (cam && cam.far < FAR) { cam.far = FAR; cam.updateProjectionMatrix(); } },
    sun, hemi, fill, sky, river, canoe, log, views, heightAt: () => 0,
  };
};
