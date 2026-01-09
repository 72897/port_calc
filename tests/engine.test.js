const test = require("node:test");
const assert = require("node:assert");
const { evaluate } = require("../engine");

const cases = [
  ["12+3*2", 18],
  ["(1+2)*3", 9],
  ["2^3^2", 512],
  ["-2^2", -4],
  ["2^-1", 0.5],
  ["0.1+0.2", 0.3],
  ["50%*200", 100],
  ["5!", 120],
  ["2(3+4)", 14],
  ["2pi", 6.28318530718],
  ["sqrt(16)+abs(-3)", 7],
  ["sin(30)", 0.5],
  ["cos(90)", 0],
  ["log(1000)", 3],
  ["ln(e)", 1],
  ["10÷4×2", 5],
  ["1e3+1", 1001],
  ["(2+3", 5],
];

for (const [expression, expected] of cases) {
  test(expression, () => assert.strictEqual(evaluate(expression), expected));
}

test("radians", () => assert.strictEqual(evaluate("sin(pi/2)", { degrees: false }), 1));
test("ans", () => assert.strictEqual(evaluate("ans*2", { ans: 21 }), 42));

for (const bad of ["1/0", "2+", "sqrt(-1)", "foo(2)", "1..2.", "2)", "(-1)!", "tan(90)", "", "constructor"]) {
  test(`rejects ${JSON.stringify(bad)}`, () => assert.throws(() => evaluate(bad)));
}

test("rounding, hyperbolic and cube root functions", () => {
  assert.strictEqual(evaluate("cbrt(27)"), 3);
  assert.strictEqual(evaluate("floor(2.7)+ceil(2.1)"), 5);
  assert.strictEqual(evaluate("round(2.5)"), 3);
  assert.strictEqual(evaluate("sinh(0)+cosh(0)+tanh(0)"), 1);
  assert.strictEqual(evaluate("exp(0)"), 1);
});

test("variables can be used like constants", () => {
  assert.strictEqual(evaluate("2x+1", { variables: { x: 4 } }), 9);
  assert.throws(() => evaluate("2x+1"), /Unknown name "x"/);
});
