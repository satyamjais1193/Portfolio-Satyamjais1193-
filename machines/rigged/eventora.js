// A box office in a snake: event board, code lock, pending tray, admin lever, seat rack.
const at = (x, y, off, extra) => ({ at: [x, y], off, size: [44, 44], stop: [30, 32, 7], ...extra });
const dial = (a) => {
  const t = Math.PI / 2 + a * Math.PI * 1.5;
  return [[22, 30, 18], [22 + Math.cos(t) * 8, 30, 18 + Math.sin(t) * 8]];
};
const seat = (x, y, m) => [b([x, y, x + 8, y + 8, 6, 11, 2], false, m), b([x, y, x + 8, y + 2.5, 11, 19, 1], false, m)];
const LAYERS = [
  at(0, 0, [-26, -10, 0], { id: "events", tag: [10, 46, -10],
    parts: [b([8, 18, 11, 21, 6, 16, 1]), b([33, 18, 36, 21, 6, 16, 1]), b([5, 17, 39, 22, 16, 36, 2]),
      ...[9, 20, 31].map((x) => l([[x, 22, 20], [x, 22, 32], [x + 6, 22, 32], [x + 6, 22, 20], [x, 22, 20]], false, null, "lo"))] }),
  at(46, 0, [-4, -20, 0], { id: "code-lock", tag: [22, 0, 48],
    parts: [b([8, 14, 36, 30, 6, 30, 3]), d([22, 30, 18, 10], "xz", true), l(null, true, dial)] }),
  at(92, 0, [20, -14, 0], { id: "pending", tag: [52, 20, 6],
    parts: [b([7, 9, 37, 33, 6, 8, 2]), b([7, 9, 10, 33, 8, 14, 1]), b([11, 13, 31, 29, 8, 10, 1]), b([14, 15, 34, 31, 10, 12, 1], false, (a) => [0, 0, 6 * a]),
      b([34, 9, 37, 33, 8, 14, 1])] }),
  at(92, 46, [20, 16, 0], { id: "confirm", tag: [54, 22, 0], stop: [6, 32, 7],
    parts: [b([10, 12, 34, 28, 6, 14, 3]), l([[22, 20, 14], [22, 8, 32]], false, (a) => [0, 22 * a, 0]),
      b([19, 5, 25, 11, 30, 36, 3], false, (a) => [0, 22 * a, 0])] }),
  at(46, 46, [-10, 22, 0], { id: "seats", tag: [10, 46, -10],
    parts: [...seat(8, 8), ...seat(19, 8), ...seat(30, 8), ...seat(8, 24), ...seat(19, 24, (a) => [0, 0, 10 * a])] }),
];
const ORDER = [0, 1, 2, 4, 3];
