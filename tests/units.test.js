const test = require("node:test");
const assert = require("node:assert");
const { GROUPS, convert } = require("../units");

test("converts between units", () => {
  assert.strictEqual(convert(1, "Length", "mile", "km"), 1.609344);
  assert.strictEqual(convert(12, "Length", "inch", "foot"), 1);
  assert.strictEqual(convert(1, "Weight", "pound", "g"), 453.59237);
  assert.strictEqual(convert(2, "Data", "GiB", "MiB"), 2048);
  assert.strictEqual(convert(10, "Speed", "m/s", "km/h"), 36);
});

test("temperatures use an offset, not only a factor", () => {
  assert.strictEqual(convert(100, "Temperature", "°C", "°F"), 212);
  assert.strictEqual(convert(-40, "Temperature", "°F", "°C"), -40);
  assert.strictEqual(convert(0, "Temperature", "K", "°C"), -273.15);
  assert.throws(() => convert(-1, "Temperature", "K", "°C"), /absolute zero/);
});

test("there and back gives the same value for every unit", () => {
  for (const [group, units] of Object.entries(GROUPS)) {
    const names = Object.keys(units);
    for (const from of names) for (const to of names) {
      const there = convert(300, group, from, to);
      assert.ok(Math.abs(convert(there, group, to, from) - 300) < 1e-5, `${from} to ${to}`);
    }
  }
});

test("refuses unknown units and text", () => {
  assert.throws(() => convert(1, "Length", "m", "kg"), /Unknown unit/);
  assert.throws(() => convert(NaN, "Length", "m", "km"), /number/);
});
