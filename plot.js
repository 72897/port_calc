(() => {
  const $ = (id) => document.getElementById(id);
  const WIDTH = 600;
  const HEIGHT = 300;

  function shape(tag, attributes) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    return node;
  }

  function draw(event) {
    event?.preventDefault();
    const note = $("graphNote");
    try {
      const { pieces, low, high, from, to } = Graph.sample($("graphText").value, {
        from: Number($("graphFrom").value),
        to: Number($("graphTo").value),
      });
      const px = (x) => ((x - from) / (to - from)) * WIDTH;
      const py = (y) => HEIGHT - 10 - ((y - low) / (high - low)) * (HEIGHT - 20);
      const parts = [];
      if (from <= 0 && to >= 0) parts.push(shape("line", { x1: px(0), x2: px(0), y1: 0, y2: HEIGHT, class: "axis" }));
      if (low <= 0 && high >= 0) parts.push(shape("line", { x1: 0, x2: WIDTH, y1: py(0), y2: py(0), class: "axis" }));
      for (const piece of pieces) {
        const points = piece.map(([x, y]) => `${px(x).toFixed(1)},${py(y).toFixed(1)}`).join(" ");
        parts.push(shape("polyline", { points, class: "curve" }));
      }
      $("graph").replaceChildren(...parts);
      note.textContent = `Height shown: ${Number(low.toPrecision(4))} to ${Number(high.toPrecision(4))}. Angles are in radians.`;
    } catch (error) {
      $("graph").replaceChildren();
      note.textContent = error.message;
    }
  }

  $("graphForm").addEventListener("submit", draw);
  draw();
})();
