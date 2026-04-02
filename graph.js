// Turns an expression in x into line pieces that can be drawn. No DOM code in "sample".
(function (root) {
  const engine = typeof module !== "undefined" ? require("./engine") : root.CalcEngine;

  function sample(expression, { from = -10, to = 10, points = 400, degrees = false } = {}) {
    if (!(to > from)) throw new Error("The end must be larger than the start");
    const values = [];
    let failure;
    for (let i = 0; i <= points; i++) {
      const x = from + ((to - from) * i) / points;
      try {
        values.push([x, engine.evaluate(expression, { degrees, variables: { x } })]);
      } catch (error) {
        failure = error;
        values.push([x, null]); // for example 1/x at 0
      }
    }
    const known = values.filter(([, y]) => y !== null).map(([, y]) => y).sort((a, b) => a - b);
    if (!known.length) throw failure;

    // Ignore the most extreme 2% on both sides, or 1/x would look like a flat line
    const cut = Math.floor(known.length * 0.02);
    let low = known[cut];
    let high = known[known.length - 1 - cut];
    if (low === high) [low, high] = [low - 1, high + 1];

    // A gap or a jump over the whole height starts a new piece, so poles are not joined
    const pieces = [];
    let previous = null;
    for (const [x, y] of values) {
      if (y === null) previous = null;
      else {
        if (previous === null || Math.abs(y - previous) > high - low) pieces.push([]);
        pieces.at(-1).push([x, y]);
        previous = y;
      }
    }
    return { pieces, low, high, from, to };
  }

  const api = { sample };
  if (typeof module !== "undefined") module.exports = api;
  else root.Graph = api;
})(typeof self !== "undefined" ? self : this);
