/**
 * TripMate: a rail yard with one line. A gate, a lever frame, five stations,
 * three sidings and a signal. The slider pulls the layers apart along the line.
 * The car is the request: it travels to the layer being looked at. The gate is
 * the checking part, the only bright stroke, and it drops shut.
 */
const {
  Cam, facing, fit, open, poly, prism, proj, rrect, unproj, mk, solid, put,
  tween, tset, tval, tdone, disposer, pointer, register,
} = HL;

const S = 1.46, GAP = 15, OUT = 26, TOP = 6;
const IDS = ["gate", "supervisor", "agents", "mcp", "review"];
// footprint of each layer when assembled: [x0, y0, x1, y1]
const AREA = [[0, 0, 34, 52], [34, 0, 68, 52], [68, 0, 188, 52], [80, -36, 176, -2], [188, 0, 222, 52]];
// where the car waits for each layer (x, relative to that layer)
const STOP = [1, 42, 90, 90, 192];

/** How far layer i has moved from its assembled place. */
const shift = (i, sep) => {
  const along = [0, 1, 2, 2, 3][i];
  return [(along - 1.5) * sep * GAP, i === 3 ? -sep * OUT : 0];
};

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let sep = value, act = -1;
  const C = Cam(45, 0.5, S);
  const lo = shift(0, 1)[0], hi = shift(4, 1)[0];
  fit(C, [
    [lo, 52, 0], [222 + hi, 0, 0], [222 + hi, 52, -4], [lo, 0, 40], [80, -36 - OUT, 26], [176, -36 - OUT, 0],
  ], 200, 160);
  const P = proj(C), front = facing(C);
  const root = mk("g", {}, svg);

  const prismAt = (s, x0, y0, x1, y1, z0, z1, r) => {
    const b = Math.min(1.1, (x1 - x0) / 3, (y1 - y0) / 3);
    put(s, prism(P, front, rrect(x0, y0, x1, y1, r), rrect(x0 + b, y0 + b, x1 - b, y1 - b, Math.max(r - b, 0)), z0, z1));
  };
  const path = (parent, cls) => mk("path", { class: cls }, parent);
  const line = (el, pts) => el.setAttribute("d", open(pts.map((p) => P(...p))));

  // one group per layer, painted far to near
  const layers = [];
  for (const i of [0, 1, 3, 2, 4]) {
    const g = mk("g", {}, root);
    layers[i] = { g, base: solid(g), under: mk("g", {}, g), over: mk("g", {}, g), solids: [] };
  }
  const box = (i, where = "under", check) => {
    const s = solid(layers[i][where]);
    if (check) { s.sil.setAttribute("class", "sil hi"); s.cr.setAttribute("class", "nf hi"); }
    else layers[i].solids.push(s);
    return s;
  };

  // rails under every layer of the main line
  const rails = [0, 1, 2, 4].map((i) => ({ i, a: path(layers[i].under, "nf"), b: path(layers[i].under, "nf") }));
  const post = box(0, "over");
  const arm = box(0, "over", true);
  const frameBase = box(1);
  const levers = [0, 1, 2, 3, 4].map(() => ({ rod: path(layers[1].under, "nf"), knob: box(1) }));
  const stations = [0, 1, 2, 3, 4].map(() => ({ hut: box(2), roof: box(2), door: path(layers[2].under, "nf lo") }));
  const spurs = [0, 1, 2].map(() => ({
    rail: path(layers[3].under, "nf lo"), shed: box(3), cart: box(3),
  }));
  const mast = box(4, "over");
  const lamp = box(4, "over");
  const car = solid(layers[0].g), cab = solid(layers[0].g);

  const tw = { car: tween(STOP[0]), gate: tween(0), lever: tween(0, 900), mcp: tween(0, 900), sig: tween(0) };
  let drawn = "", home = 0;
  const at = AREA, was = {};
  /** Runs fn only when its value has changed. */
  const when = (name, value, fn) => { if (was[name] !== value) { was[name] = value; fn(); } };
  const zero = P(0, 0, 0);

  function fixed() {
    at.forEach(([x0, y0, x1, y1], i) => prismAt(layers[i].base, x0 + 0.5, y0 + 0.5, x1 - 0.5, y1 - 0.5, 0, TOP, 4));
    for (const r of rails) {
      const [x0, y0, x1] = at[r.i];
      line(r.a, [[x0 + 2, y0 + 22, TOP], [x1 - 2, y0 + 22, TOP]]);
      line(r.b, [[x0 + 2, y0 + 30, TOP], [x1 - 2, y0 + 30, TOP]]);
    }
  }

  function draw(now) {
    const g = tval(tw.gate, now), lv = tval(tw.lever, now), m = tval(tw.mcp, now), sg = tval(tw.sig, now), cx = tval(tw.car, now);
    const key = [sep, g, lv, m, sg, cx].join();
    if (key === drawn) return;
    drawn = key;
    when("fixed", 1, fixed);
    when("sep", sep, () => layers.forEach((l, i) => {
      const [x, y] = P(...shift(i, sep), 0);
      l.g.setAttribute("transform", `translate(${(x - zero[0]).toFixed(2)} ${(y - zero[1]).toFixed(2)})`);
    }));
    when("part0", g, () => { const [x0, y0] = at[0];
      prismAt(post, x0 + 20, y0 + 8, x0 + 25, y0 + 13, TOP, 30, 2);
      const z = 26 - g * 15;
      prismAt(arm, x0 + 21, y0 + 13, x0 + 24, y0 + 44, z, z + 4, 1); });
    when("part1", lv, () => { const [x0, y0] = at[1];
      prismAt(frameBase, x0 + 4, y0 + 4, x0 + 30, y0 + 16, TOP, 11, 2);
      levers.forEach((l, k) => {
        // the third lever stays back: that specialist is not needed
        const lean = k === 2 ? -3 : -3 + 8 * lv, x = x0 + 7 + k * 5;
        line(l.rod, [[x, y0 + 10, 11], [x, y0 + 10 + lean, 24]]);
        prismAt(l.knob, x - 1.3, y0 + 8.7 + lean, x + 1.3, y0 + 11.3 + lean, 23, 27, 1.3);
      }); });
    when("part2", 0, () => { const [x0, y0] = at[2];
      stations.forEach((s, k) => {
        const x = x0 + 4 + k * 23.5;
        prismAt(s.hut, x, y0 + 3, x + 18, y0 + 17, TOP, 18, 2);
        prismAt(s.roof, x - 1, y0 + 2, x + 19, y0 + 18, 18, 21, 3);
        line(s.door, [[x + 6, y0 + 17, TOP], [x + 6, y0 + 17, 15], [x + 12, y0 + 17, 15], [x + 12, y0 + 17, TOP]]);
      }); });
    when("part3", m, () => { const [x0, y0, , y1] = at[3];
      spurs.forEach((s, k) => {
        const x = x0 + 12 + k * 36;
        line(s.rail, [[x, y0 + 14, TOP], [x, y1 - 1, TOP]]);
        prismAt(s.shed, x - 10, y0 + 3, x + 10, y0 + 15, TOP, 16 + k * 2, 3);
        const yc = y0 + 18 + m * (10 - k * 2);
        prismAt(s.cart, x - 4, yc, x + 4, yc + 7, TOP, 12, 2);
      }); });
    when("part4", sg, () => { const [x0, y0] = at[4];
      prismAt(mast, x0 + 24, y0 + 8, x0 + 28, y0 + 12, TOP, 32, 2);
      prismAt(lamp, x0 + 18, y0 + 7, x0 + 30, y0 + 13, 30 + sg * 7, 37 + sg * 7, 3); });
    // the car rides in whichever layer it is over
    const host = cx < 30 ? 0 : cx < 64 ? 1 : cx < 184 ? 2 : 4;
    const x = cx + shift(cx < 34 ? 0 : cx < 68 ? 1 : cx < 188 ? 2 : 4, sep)[0] - shift(host, sep)[0];
    const y = shift(0, sep)[1] - shift(host, sep)[1];
    prismAt(car, x, y + 20, x + 18, y + 32, TOP + 1, TOP + 8, 3);
    prismAt(cab, x + 2, y + 22, x + 9, y + 30, TOP + 8, TOP + 13, 2);
    if (host !== home || car.g.parentNode !== layers[host].g) {
      home = host;
      layers[host].g.insertBefore(car.g, layers[host].over);
      layers[host].g.insertBefore(cab.g, layers[host].over);
    }
  }

  /** The chosen layer keeps its strong edges; the others step back. */
  function shade() {
    layers.forEach((l, i) => {
      const on = act < 0 || act === i;
      for (const s of [l.base, ...l.solids]) s.sil.setAttribute("class", on ? "sil" : "");
    });
    // the station the supervisor leaves out of this trip is drawn faint
    if (act === 1 || act === 2) for (const s of [stations[2].hut, stations[2].roof]) s.sil.setAttribute("class", "lo");
  }

  const B = register(stage, (_dt, now) => {
    draw(now);
    return Object.values(tw).some((t) => !tdone(t, now));
  });
  bag.add(B.unregister);

  function show(n) {
    if (n === act) return;
    act = n;
    const now = performance.now();
    tset(tw.car, n < 0 ? STOP[0] : STOP[n], now, 0);
    tset(tw.gate, n === 0 ? 1 : 0, now, n === 0 ? 250 : 0);
    tset(tw.lever, n === 1 || n === 2 ? 1 : 0, now, 0);
    tset(tw.mcp, n === 3 ? 1 : 0, now, 0);
    tset(tw.sig, n === 4 ? 1 : 0, now, n === 4 ? 300 : 0);
    shade();
    B.wake();
  }

  /** Tested on the assembled or separated target footprint, never on what moves. */
  function hit([sx, sy]) {
    const [x, y] = unproj(C, sx, sy, TOP + 6);
    return AREA.findIndex((a, i) => {
      const [dx, dy] = shift(i, sep);
      return x >= a[0] + dx && x < a[2] + dx && y >= a[1] + dy && y < a[3] + dy;
    });
  }

  const pick = (n) => { show(n); read.textContent = n < 0 ? "rest" : IDS[n]; };
  bag.add(pointer(stage, { move: (p) => pick(hit(p)), leave: () => pick(-1) }));
  bag.add(() => svg.replaceChildren());
  shade();
  draw(performance.now());

  return {
    set: (v) => { sep = v; B.wake(); },
    show,
    // where each layer's label sits when fully apart, as fractions of the frame
    anchors: AREA.map((a, i) => {
      const [dx, dy] = shift(i, 1);
      // labels alternate above and below the line, so they never collide
      const above = i === 1 || i === 3;
      const [sx, sy] = P((a[0] + a[2]) / 2 + dx, (above ? a[1] : a[3]) + dy, above ? 40 : -10);
      return [sx / 400, sy / 320];
    }),
    destroy: bag.dispose,
  };
}

hairline({
  name: "tripmate",
  means: "One rail line: a gate, a lever frame, five stations, three sidings and a signal, pulled apart.",
  rules: [1, 4, 8, 10],
  range: [0, 0.3, 1],
  tour: [[80, 110], [200, 170], [300, 230], null],
  mount,
});
