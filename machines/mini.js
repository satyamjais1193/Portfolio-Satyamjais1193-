/**
 * Mini: one of the six project machines on its own tile, for the hero. Tiles
 * share one camera, so six of them placed by `step` lock into one block. The
 * value runs the checking part (the only bright stroke) through its movement.
 */
const {
  Cam, facing, fit, open, poly, prism, proj, rrect, mk, solid, put,
  tween, tset, tval, tdone, disposer, register,
} = HL;

const T = 46, TOP = 6, S = 1.36;
const NAMES = ["tripmate", "tubetutor", "verity", "interviewprepai", "educonnect", "eventora"];

// Parts are listed back to front. b: box [x0,y0,x1,y1,z0,z1,r]. d: disc
// [cx,cy,cz,R] in plane "xy" (flat) or "xz" (upright). l: open line.
// c marks the checking part; m(a) is how it moves as a goes 0 -> 1.
const b = (a, c, m) => ({ k: "b", a, c, m });
const d = (a, plane, c, m) => ({ k: "d", a, plane, c, m });
const l = (pts, c, m, cls) => ({ k: "l", pts, c, m, cls });
const box = (x0, y, x1, z0, z1) => l([[x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0]]);
const spin = (cx, cy, cz, r, plane, from, turns) => (a) => {
  const t = from + a * turns * Math.PI * 2, u = Math.cos(t) * r, v = Math.sin(t) * r;
  return plane === "xy" ? [[cx - u, cy - v, cz], [cx + u, cy + v, cz]] : [[cx, cy, cz], [cx + u, cy, cz + v]];
};

const MACHINES = [
  // rail switchyard: three tracks, station blocks, a gate arm that drops shut
  [
    ...[12, 23, 34].flatMap((y) => [l([[3, y - 2, 6], [43, y - 2, 6]]), l([[3, y + 2, 6], [43, y + 2, 6]], false, null, "lo")]),
    b([31, 8, 40, 16, 6, 14, 2]), b([31, 30, 40, 38, 6, 12, 2]),
    b([10, 4, 15, 9, 6, 24, 2]),
    b([11, 8, 14, 40, 21, 24, 1], true, (a) => [0, 0, -12 * a]),
  ],
  // film projector: two reels, body, lens, printed notes, an inspector that sends the reel back
  [
    d([15, 22, 31, 9], "xz"), d([31, 22, 29, 7], "xz"),
    b([9, 16, 35, 30, 6, 20, 3]), b([35, 20, 42, 26, 10, 17, 3]),
    b([32, 34, 44, 44, 6, 8, 1]),
    b([8, 34, 24, 42, 6, 9, 1], true, (a) => [10 * a, 0, 7 * a]),
  ],
  // inspection bench: legs, top, a sheet, a magnifier passing twice over it
  [
    b([8, 12, 11, 15, 6, 15, 1]), b([36, 12, 39, 15, 6, 15, 1]), b([8, 32, 11, 35, 6, 15, 1]), b([36, 32, 39, 35, 6, 15, 1]),
    b([5, 9, 41, 37, 15, 18, 3]), b([12, 15, 26, 31, 18, 19, 1]),
    d([22, 23, 30, 9], "xy", true, (a) => [Math.sin(a * Math.PI * 4) * 9, 0, 0]),
    l([[28, 29, 30], [36, 35, 26]], true, (a) => [Math.sin(a * Math.PI * 4) * 9, 0, 0]),
  ],
  // weighing scale with the mould that presses onto one pan
  [
    b([13, 15, 33, 31, 6, 10, 4]), b([21, 21, 25, 25, 10, 30, 2]),
    b([7, 22, 39, 24, 30, 32, 1]),
    l([[9, 23, 30], [9, 23, 18]]), d([9, 23, 18, 7], "xy"),
    l([[37, 23, 30], [37, 23, 18]]), d([37, 23, 18, 7], "xy"),
    b([31, 17, 43, 29, 34, 42, 2], true, (a) => [0, 0, -13 * a]),
  ],
  // campus: a building with three doors and a turnstile in front
  [
    b([5, 6, 41, 24, 6, 28, 2]), b([8, 9, 38, 21, 28, 33, 2]),
    box(9, 24, 15, 6, 18), box(20, 24, 26, 6, 18), box(31, 24, 37, 6, 18),
    b([21, 34, 25, 38, 6, 17, 2], true),
    l(null, true, spin(23, 36, 17, 9, "xy", 0.3, 0.25)),
    l(null, true, spin(23, 36, 17, 9, "xy", 0.3 + Math.PI / 2, 0.25)),
  ],
  // box office: booth, awning, counter, a code lock dial that turns to open
  [
    b([9, 8, 37, 28, 6, 32, 2]), box(15, 28, 31, 18, 27),
    b([7, 26, 39, 36, 30, 33, 2]),
    b([10, 30, 36, 40, 6, 16, 2]),
    d([23, 40, 11, 4.5], "xz", true),
    l(null, true, spin(23, 40, 11, 4.5, "xz", Math.PI / 2, 0.75)),
  ],
];

function mount({ stage, svg, which }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, S);
  fit(C, [[0, 0, 0], [T, 0, 0], [0, T, 0], [T, T, 0], [0, 0, 40], [T, 0, 40], [0, T, 40]], 50, 50);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const base = solid(g);
  const parts = MACHINES[NAMES.indexOf(which || NAMES[0])].map((p) => {
    const hi = p.c ? " hi" : "";
    if (p.k === "b") { const s = solid(g); s.sil.setAttribute("class", "sil" + hi); if (p.c) s.cr.setAttribute("class", "nf hi"); return { p, s }; }
    const cls = p.k === "d" ? "sil" + hi : "nf " + (p.cls || "") + hi;
    return { p, el: mk("path", { class: cls.trim() }, g) };
  });
  const turn = tween(value, 900);
  let drawn = -1;

  const prismAt = (s, [x0, y0, x1, y1, z0, z1, r], [dx, dy, dz]) => {
    const bv = Math.min(1.2, (x1 - x0) / 3, (y1 - y0) / 3);
    put(s, prism(P, front, rrect(x0 + dx, y0 + dy, x1 + dx, y1 + dy, r),
      rrect(x0 + dx + bv, y0 + dy + bv, x1 + dx - bv, y1 + dy - bv, Math.max(r - bv, 0)), z0 + dz, z1 + dz));
  };

  function draw(a) {
    if (a === drawn) return;
    const first = drawn < 0;
    drawn = a;
    if (first) prismAt(base, [0.6, 0.6, T - 0.6, T - 0.6, 0, TOP, 5], [0, 0, 0]);
    for (const { p, s, el } of parts) {
      // only the checking part ever moves
      if (!first && !p.m) continue;
      const [dx, dy, dz] = p.m && (p.k !== "l" || p.pts) ? p.m(a) : [0, 0, 0];
      if (p.k === "b") prismAt(s, p.a, [dx, dy, dz]);
      else if (p.k === "l") el.setAttribute("d", open((p.pts || p.m(a)).map(([x, y, z]) => P(x + dx, y + dy, z + dz))));
      else {
        const [cx, cy, cz, R] = p.a, pts = [];
        for (let k = 0; k < 32; k++) {
          const u = Math.cos((k / 32) * Math.PI * 2) * R, v = Math.sin((k / 32) * Math.PI * 2) * R;
          pts.push(p.plane === "xy" ? P(cx + u + dx, cy + v + dy, cz + dz) : P(cx + u + dx, cy + dy, cz + v + dz));
        }
        el.setAttribute("d", poly(pts));
      }
    }
  }

  const B = register(stage, (_dt, now) => {
    draw(tval(turn, now));
    return !tdone(turn, now);
  });
  bag.add(B.unregister);
  bag.add(() => svg.replaceChildren());
  draw(value);

  return {
    set: (v) => { tset(turn, v, performance.now(), 0); B.wake(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "mini",
  means: "One project machine on a tile: its checking part moves when it is checked.",
  rules: [1, 2, 4, 8, 10],
  range: [0, 0, 1],
  tour: [[50, 50], null],
  mount,
});
