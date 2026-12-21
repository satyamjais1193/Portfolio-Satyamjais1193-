// A campus on a stair: three doors, classrooms, checkout kiosk, turnstile, register.
const door = (x) => [b([x, 14, x + 10, 24, 6, 22, 2]), l([[x + 3, 24, 6], [x + 3, 24, 17], [x + 7, 24, 17], [x + 7, 24, 6]])];
const at = (x, y, off, extra) => ({ at: [x, y], off, size: [44, 44], stop: [30, 32, 7], ...extra });
const spin = (cx, cy, cz, r, from) => (a) => {
  const t = from + a * Math.PI / 2, u = Math.cos(t) * r, v = Math.sin(t) * r;
  return [[cx - u, cy - v, cz], [cx + u, cy + v, cz]];
};
const LAYERS = [
  at(0, 0, [-26, -10, 0], { id: "doors", tag: [10, 46, -10], stop: [20, 32, 7],
    parts: [...door(5), ...door(17), ...door(29)] }),
  at(46, 0, [-4, -18, 0], { id: "courses", tag: [22, 0, 46],
    parts: [b([6, 6, 38, 26, 6, 24, 2]), b([9, 9, 35, 23, 24, 29, 2]), ...[10, 19, 28].map((x) => l([[x, 26, 11], [x, 26, 19], [x + 5, 26, 19], [x + 5, 26, 11], [x, 26, 11]], false, null, "lo"))] }),
  at(46, 46, [-6, 10, 0], { id: "checkout", tag: [-2, 46, -8],
    parts: [b([10, 8, 32, 26, 6, 18, 2]), b([15, 12, 27, 18, 18, 28, 2]), l([[18, 18, 26], [24, 18, 26]]),
      b([16, 30, 28, 38, 6, 7.5, 1], false, (a) => [8 * a, 0, 0])] }),
  at(92, 46, [20, 0, 0], { id: "turnstile", tag: [30, -2, 40], stop: [6, 30, 7],
    parts: [b([8, 8, 12, 36, 6, 16, 2]), b([32, 8, 36, 36, 6, 16, 2]), b([20, 20, 24, 24, 6, 20, 2], true),
      l(null, true, spin(22, 22, 20, 11, 0.2)), l(null, true, spin(22, 22, 20, 11, 0.2 + Math.PI / 2))] }),
  at(92, 92, [24, 22, 0], { id: "enrol", tag: [54, 20, 0],
    parts: [b([8, 10, 36, 32, 6, 9, 1]), l([[22, 10, 9], [22, 32, 9]]), ...[15, 20, 25].map((y) => l([[11, y, 9], [19, y, 9]], false, null, "lo")),
      b([26, 14, 32, 20, 9, 15, 2], false, (a) => [0, 9 * a, 0])] }),
];
const ORDER = [0, 1, 2, 3, 4];
