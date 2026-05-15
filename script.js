const input = document.getElementById("inputbox");
const buttons = document.querySelectorAll("button");

// Evaluates + - * / and % (percent) with normal operator precedence.
function calculate(expression) {
  const tokens = expression.match(/\d+\.?\d*|\.\d+|[+\-*/%]|\S/g) || [];
  let pos = 0;

  function factor() {
    const token = tokens[pos++];
    if (token === "-") return -factor();
    if (token === "+") return factor();
    if (token === undefined || !/^(\d+\.?\d*|\.\d+)$/.test(token)) {
      throw new Error("Invalid expression");
    }
    let value = Number(token);
    while (tokens[pos] === "%") {
      value /= 100;
      pos++;
    }
    return value;
  }

  function term() {
    let value = factor();
    while (tokens[pos] === "*" || tokens[pos] === "/") {
      const operator = tokens[pos++];
      const next = factor();
      value = operator === "*" ? value * next : value / next;
    }
    return value;
  }

  let result = term();
  while (tokens[pos] === "+" || tokens[pos] === "-") {
    const operator = tokens[pos++];
    const next = term();
    result = operator === "+" ? result + next : result - next;
  }
  if (pos !== tokens.length || !Number.isFinite(result)) {
    throw new Error("Invalid expression");
  }
  // Hide floating point noise such as 0.1 + 0.2 = 0.30000000000000004
  return Number(result.toPrecision(12));
}

function showResult() {
  if (input.value.trim() === "") return;
  try {
    input.value = String(calculate(input.value));
  } catch {
    input.value = "Error";
  }
}

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const key = button.textContent.trim();
    if (key === "=") {
      showResult();
    } else if (key === "AC") {
      input.value = "";
    } else if (key === "DEL") {
      input.value = input.value === "Error" ? "" : input.value.slice(0, -1);
    } else {
      input.value = (input.value === "Error" ? "" : input.value) + key;
    }
  });
});

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") showResult();
});
