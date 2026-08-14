const $ = (id) => document.getElementById(id);
const input = $("inputbox");
const preview = $("preview");

// [label, action or text to insert, css class]
const KEYS = [
  ["sin", "sin("], ["cos", "cos("], ["tan", "tan("], ["ln", "ln("], ["log", "log("],
  ["asin", "asin("], ["acos", "acos("], ["atan", "atan("], ["√", "√("], ["|x|", "abs("],
  ["π", "π"], ["e", "e"], ["^", "^"], ["x!", "!"], ["Ans", "ans"],
  ["MC", "memoryClear"], ["MR", "memoryRecall"], ["M+", "memoryAdd"], ["M-", "memorySubtract"], ["DEL", "delete", "operator"],
  ["7", "7", "digit"], ["8", "8", "digit"], ["9", "9", "digit"], ["(", "("], [")", ")"],
  ["4", "4", "digit"], ["5", "5", "digit"], ["6", "6", "digit"], ["×", "×", "operator"], ["÷", "÷", "operator"],
  ["1", "1", "digit"], ["2", "2", "digit"], ["3", "3", "digit"], ["+", "+", "operator"], ["−", "−", "operator"],
  ["0", "0", "digit"], [".", ".", "digit"], ["%", "%", "operator"], ["AC", "clear", "operator"], ["=", "equals", "equalbtn"],
];

const store = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(`calc.${key}`)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set: (key, value) => localStorage.setItem(`calc.${key}`, JSON.stringify(value)),
};

const state = {
  degrees: store.get("degrees", true),
  light: store.get("light", false),
  memory: store.get("memory", 0),
  history: store.get("history", []),
};
state.ans = state.history[0]?.result ?? 0;

const calculate = () => CalcEngine.evaluate(input.value, { degrees: state.degrees, ans: state.ans });

function insert(text) {
  const start = input.selectionStart ?? input.value.length;
  input.setRangeText(text, start, input.selectionEnd ?? start, "end");
  refresh();
}

function refresh() {
  preview.classList.remove("error");
  preview.textContent = "";
  if (!input.value.trim()) return;
  try {
    preview.textContent = `= ${calculate()}`;
  } catch {
    // Half-typed expressions are normal; errors are only shown after "="
  }
}

function equals() {
  if (!input.value.trim()) return;
  try {
    const result = calculate();
    state.history = [{ expression: input.value, result }, ...state.history].slice(0, 50);
    state.ans = result;
    store.set("history", state.history);
    input.value = String(result);
    preview.textContent = "";
    renderHistory();
  } catch (error) {
    preview.textContent = error.message;
    preview.classList.add("error");
  }
}

function changeMemory(sign) {
  try {
    state.memory += sign * calculate();
    saveMemory();
  } catch (error) {
    preview.textContent = error.message;
    preview.classList.add("error");
  }
}

function saveMemory() {
  store.set("memory", state.memory);
  $("memoryFlag").hidden = state.memory === 0;
  $("memoryFlag").title = `Memory: ${state.memory}`;
}

const actions = {
  equals,
  clear() {
    input.value = "";
    refresh();
  },
  delete() {
    const end = input.selectionEnd;
    const start = input.selectionStart === end ? Math.max(0, end - 1) : input.selectionStart;
    input.setRangeText("", start, end, "end");
    refresh();
  },
  memoryClear() {
    state.memory = 0;
    saveMemory();
  },
  memoryRecall: () => insert(String(state.memory)),
  memoryAdd: () => changeMemory(1),
  memorySubtract: () => changeMemory(-1),
};

function renderHistory() {
  $("historyList").replaceChildren(
    ...state.history.map((entry) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.title = "Use this expression again";
      button.append(entry.expression, document.createElement("br"));
      const strong = document.createElement("strong");
      strong.textContent = `= ${entry.result}`;
      button.append(strong);
      button.addEventListener("click", () => {
        input.value = entry.expression;
        input.focus();
        refresh();
      });
      item.append(button);
      return item;
    })
  );
  if (!state.history.length) $("historyList").textContent = "No calculations yet.";
}

function applySettings() {
  $("angle").textContent = state.degrees ? "DEG" : "RAD";
  $("theme").textContent = state.light ? "Dark" : "Light";
  document.body.classList.toggle("light", state.light);
}

for (const [label, action, className = "function"] of KEYS) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.className = className;
  // Keep the caret where the user left it in the expression
  button.addEventListener("mousedown", (event) => event.preventDefault());
  button.addEventListener("click", () => (actions[action] ? actions[action]() : insert(action)));
  $("keys").append(button);
}

input.addEventListener("input", refresh);
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    equals();
  } else if (event.key === "Escape") actions.clear();
});
$("angle").addEventListener("click", () => {
  state.degrees = !state.degrees;
  store.set("degrees", state.degrees);
  applySettings();
  refresh();
});
$("theme").addEventListener("click", () => {
  state.light = !state.light;
  store.set("light", state.light);
  applySettings();
});
$("saveHistory").addEventListener("click", () => {
  // The apostrophe stops spreadsheets from running an expression such as -2+3 as a formula
  const rows = state.history.map(({ expression, result }) => `"'${expression.replaceAll('"', '""')}",${result}`);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\ufeffExpression,Result\n", rows.join("\n")], { type: "text/csv" }));
  link.download = "calculations.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});
$("clearHistory").addEventListener("click", () => {
  state.history = [];
  store.set("history", []);
  renderHistory();
});
$("copy").addEventListener("click", async () => {
  let text = String(state.ans);
  try {
    if (input.value.trim()) text = String(calculate());
    await navigator.clipboard.writeText(text);
    $("copy").textContent = "Copied";
  } catch {
    $("copy").textContent = "Not copied";
  }
  setTimeout(() => ($("copy").textContent = "Copy"), 1500);
});

applySettings();
saveMemory();
renderHistory();
input.focus();
