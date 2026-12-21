/**
 * Shared rig for the project machines. A machine is a list of layers, each a
 * plate with its own parts. The slider pulls the layers apart, show(i) picks
 * one, a small block (the request) travels to it, and its parts move. The
 * checking part is the only bright stroke.
 */
const {
  Cam, facing, fit, open, poly, prism, proj, rrect, unproj, mk, solid, put,
  tween, tset, tval, tdone, disposer, pointer, register,
} = HL;

const TOP = 6, TALL = 40;
/** Where a layer sits when the machine is `sep` apart. */
const place3 = (l, sep) => [0, 1, 2].map((k) => (k < 2 ? l.at[k] : 0) + l.off[k] * sep);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let sep = value, act = -1;

  // scale the camera so the machine fills the frame when fully apart
  const corners = LAYERS.flatMap((l) => {
    const [x, y, z] = place3(l, 1), [w, d] = l.size;
    return [[x, y, z], [x + w, y, z], [x, y + d, z], [x + w, y + d, z], [x, y, z + TALL], [x + w, y, z + TALL], [x, y + d, z + TALL]];
  });
  const probe = proj(Cam(45, 0.5, 1));
  const flat = corners.map((c) => probe(...c));
  const span = (k) => Math.max(...flat.map((p) => p[k])) - Math.min(...flat.map((p) => p[k]));
  const C = Cam(45, 0.5, Math.min(344 / span(0), 250 / span(1)));
  fit(C, corners, 200, 160);
  const P = proj(C), front = facing(C);
  const root = mk("g", {}, svg);

  const layers = [];
  for (const i of ORDER) {
    const g = mk("g", {}, root);
    const base = solid(g);
    const parts = LAYERS[i].parts.map((p) => {
      const hi = p.c ? " hi" : "";
      if (p.k === "b") {
        const s = solid(g);
        if (p.c) { s.sil.setAttribute("class", "sil hi"); s.cr.setAttribute("class", "nf hi"); }
        return { p, s };
      }
      return { p, el: mk("path", { class: ((p.k === "d" ? "sil" : "nf " + (p.cls || "")) + hi).trim() }, g) };
    });
    layers[i] = { g, base, parts, a: tween(0, 900) };
  }
  const token = solid(root);
  const way = [0, 1, 2].map((k) => tween(LAYERS[0].stop[k] + place3(LAYERS[0], 0)[k]));
  let drawn = "";

  const prismAt = (s, x0, y0, x1, y1, z0, z1, r) => {
    const b = Math.min(1.1, (x1 - x0) / 3, (y1 - y0) / 3);
    put(s, prism(P, front, rrect(x0, y0, x1, y1, r), rrect(x0 + b, y0 + b, x1 - b, y1 - b, Math.max(r - b, 0)), z0, z1));
  };

  function draw(now) {
    const acts = layers.map((l) => tval(l.a, now));
    const key = [sep, ...acts, ...way.map((w) => tval(w, now))].join();
    if (key === drawn) return;
    drawn = key;
    layers.forEach((l, i) => {
      // coming apart only slides the layer; its shapes are redrawn when a part moves
      const def = LAYERS[i], a = acts[i];
      if (l.sep !== sep) {
        const here = P(...place3(def, sep)), home = P(...place3(def, 0));
        l.sep = sep;
        l.g.setAttribute("transform", `translate(${(here[0] - home[0]).toFixed(2)} ${(here[1] - home[1]).toFixed(2)})`);
      }
      if (l.a0 === a) return;
      const first = l.a0 === undefined, [ox, oy, oz] = place3(def, 0);
      l.a0 = a;
      if (first) prismAt(l.base, ox + 0.6, oy + 0.6, ox + def.size[0] - 0.6, oy + def.size[1] - 0.6, oz, oz + TOP, 4);
      for (const { p, s, el } of l.parts) {
        if (!first && !p.m) continue;
        const [dx, dy, dz] = p.m && !(p.k === "l" && !p.pts) ? p.m(a) : [0, 0, 0];
        const at = (x, y, z) => P(ox + x + dx, oy + y + dy, oz + z + dz);
        if (p.k === "b") {
          const [x0, y0, x1, y1, z0, z1, r] = p.a;
          prismAt(s, ox + x0 + dx, oy + y0 + dy, ox + x1 + dx, oy + y1 + dy, oz + z0 + dz, oz + z1 + dz, r);
        } else if (p.k === "l") {
          el.setAttribute("d", open((p.pts || p.m(a)).map((q) => at(...q))));
        } else {
          const [cx, cy, cz, R] = p.a;
          const pts = [];
          for (let k = 0; k < 32; k++) {
            const u = Math.cos((k / 32) * Math.PI * 2) * R, v = Math.sin((k / 32) * Math.PI * 2) * R;
            pts.push(p.plane === "xy" ? at(cx + u, cy + v, cz) : at(cx + u, cy, cz + v));
          }
          el.setAttribute("d", poly(pts));
        }
      }
    });
    const [tx, ty, tz] = way.map((w) => tval(w, now));
    prismAt(token, tx, ty, tx + 8, ty + 8, tz, tz + 7, 2);
  }

  /** The chosen layer keeps its strong edges; the others step back. */
  function shade() {
    layers.forEach((l, i) => {
      const cls = act < 0 || act === i ? "sil" : "";
      l.base.sil.setAttribute("class", cls);
      for (const { p, s } of l.parts) if (p.k === "b" && !p.c) s.sil.setAttribute("class", cls);
    });
  }

  const B = register(stage, (_dt, now) => {
    draw(now);
    return way.some((w) => !tdone(w, now)) || layers.some((l) => !tdone(l.a, now));
  });
  bag.add(B.unregister);

  function show(n) {
    if (n === act) return;
    act = n;
    const now = performance.now(), goal = LAYERS[Math.max(n, 0)];
    const pos = place3(goal, sep);
    way.forEach((w, k) => tset(w, goal.stop[k] + pos[k], now, 0));
    layers.forEach((l, i) => tset(l.a, i === n ? 1 : 0, now, i === n ? 250 : 0));
    shade();
    B.wake();
  }

  /** Tested on each plate's footprint where the slider has it, never on a moving part. */
  function hit([sx, sy]) {
    return LAYERS.findIndex((l) => {
      const [ox, oy, oz] = place3(l, sep);
      const [x, y] = unproj(C, sx, sy, oz + TOP + 6);
      return x >= ox && x < ox + l.size[0] && y >= oy && y < oy + l.size[1];
    });
  }

  const pick = (n) => { show(n); read.textContent = n < 0 ? "rest" : LAYERS[n].id; };
  bag.add(pointer(stage, { move: (p) => pick(hit(p)), leave: () => pick(-1) }));
  bag.add(() => svg.replaceChildren());
  shade();
  draw(performance.now());

  return {
    // when the plates move, the block moves with the one it is on
    set: (v) => {
      sep = v;
      const now = performance.now(), goal = LAYERS[Math.max(act, 0)], pos = place3(goal, sep);
      way.forEach((w, k) => tset(w, goal.stop[k] + pos[k], now, 0));
      B.wake();
    },
    show,
    anchors: LAYERS.map((l) => {
      const [ox, oy, oz] = place3(l, 1);
      const [sx, sy] = P(ox + l.tag[0], oy + l.tag[1], oz + l.tag[2]);
      return [sx / 400, sy / 320];
    }),
    destroy: bag.dispose,
  };
}
