const test = require("node:test");
const assert = require("node:assert");
const { sample } = require("../graph");

test("a parabola is one piece from start to end", () => {
  const { pieces, low } = sample("x^2", { from: -2, to: 2, points: 4 });
  assert.deepStrictEqual(pieces, [[[-2, 4], [-1, 1], [0, 0], [1, 1], [2, 4]]]);
  assert.strictEqual(low, 0);
});

test("1/x is split where it is undefined", () => {
  const { pieces } = sample("1/x", { from: -5, to: 5 });
  assert.ok(pieces.length >= 2);
  assert.ok(pieces.every((piece) => piece.every(([x]) => x !== 0)));
});

test("a constant still gets some height", () => {
  const { low, high } = sample("3");
  assert.deepStrictEqual([low, high], [2, 4]);
});

test("a wrong expression or range is reported", () => {
  assert.throws(() => sample("x+"), /incomplete/);
  assert.throws(() => sample("x", { from: 1, to: 1 }), /larger/);
});
