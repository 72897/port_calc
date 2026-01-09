// Expression engine: tokenizer + recursive descent parser. No eval().
// Works in the browser (window.CalcEngine) and in Node (require) for the tests.
(function (root) {
  const CONSTANTS = { pi: Math.PI, e: Math.E };

  function factorial(n) {
    if (n < 0 || !Number.isInteger(n)) throw new Error("Factorial needs a whole number");
    if (n > 170) throw new Error("Number is too large");
    let result = 1;
    for (let i = 2; i <= n; i++) result *= i;
    return result;
  }

  function functionsFor(degrees) {
    const toRad = (x) => (degrees ? (x * Math.PI) / 180 : x);
    const fromRad = (x) => (degrees ? (x * 180) / Math.PI : x);
    return {
      sin: (x) => Math.sin(toRad(x)),
      cos: (x) => Math.cos(toRad(x)),
      tan: (x) => {
        if (Math.abs(Math.cos(toRad(x))) < 1e-12) throw new Error("tan is undefined here");
        return Math.tan(toRad(x));
      },
      asin: (x) => fromRad(Math.asin(x)),
      acos: (x) => fromRad(Math.acos(x)),
      atan: (x) => fromRad(Math.atan(x)),
      ln: Math.log,
      log: Math.log10,
      sqrt: Math.sqrt,
      abs: Math.abs,
      cbrt: Math.cbrt,
      exp: Math.exp,
      round: Math.round,
      floor: Math.floor,
      ceil: Math.ceil,
      sinh: Math.sinh,
      cosh: Math.cosh,
      tanh: Math.tanh,
    };
  }

  function tokenize(text) {
    const source = text.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/π/g, "pi").replace(/√/g, "sqrt");
    const pattern = /\s*(?:(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+(?:e[+-]?\d+)?)|([a-z]+)|([-+*/^%!()]))/iy;
    const tokens = [];
    while (pattern.lastIndex < source.trimEnd().length) {
      const start = pattern.lastIndex;
      const match = pattern.exec(source);
      if (!match) throw new Error(`Unexpected "${source.slice(start).trim()[0]}"`);
      if (match[1]) tokens.push({ type: "number", value: Number(match[1]) });
      else if (match[2]) tokens.push({ type: "name", value: match[2].toLowerCase() });
      else tokens.push({ type: "op", value: match[3] });
    }
    return tokens;
  }

  function evaluate(text, { degrees = true, ans = 0, variables = {} } = {}) {
    const tokens = tokenize(text);
    const functions = functionsFor(degrees);
    const names = { ...CONSTANTS, ans, ...variables };
    let pos = 0;

    const isOp = (value) => tokens[pos]?.type === "op" && tokens[pos].value === value;
    const startsValue = () => tokens[pos] && (tokens[pos].type !== "op" || tokens[pos].value === "(");

    function group() {
      if (!isOp("(")) throw new Error("Expected (");
      pos++;
      const value = sum();
      if (isOp(")")) pos++;
      else if (pos < tokens.length) throw new Error("Expected )"); // a missing final ) is allowed
      return value;
    }

    function primary() {
      const token = tokens[pos];
      if (!token) throw new Error("Expression is incomplete");
      if (token.type === "number") {
        pos++;
        return token.value;
      }
      if (token.type === "name") {
        pos++;
        if (Object.hasOwn(functions, token.value)) return functions[token.value](group());
        if (Object.hasOwn(names, token.value)) return names[token.value];
        throw new Error(`Unknown name "${token.value}"`);
      }
      return group();
    }

    function postfix() {
      let value = primary();
      while (isOp("!") || isOp("%")) value = tokens[pos++].value === "!" ? factorial(value) : value / 100;
      return value;
    }

    // Power is right associative and binds tighter than a leading minus: -2^2 = -4
    function power() {
      const base = postfix();
      if (!isOp("^")) return base;
      pos++;
      return Math.pow(base, unary());
    }

    function unary() {
      if (isOp("-")) {
        pos++;
        return -unary();
      }
      if (isOp("+")) {
        pos++;
        return unary();
      }
      return power();
    }

    function product() {
      let value = unary();
      while (true) {
        if (isOp("*")) {
          pos++;
          value *= unary();
        } else if (isOp("/")) {
          pos++;
          const divisor = unary();
          if (divisor === 0) throw new Error("Cannot divide by zero");
          value /= divisor;
        } else if (startsValue()) {
          value *= power(); // implicit multiplication: 2(3+4), 2pi
        } else return value;
      }
    }

    function sum() {
      let value = product();
      while (isOp("+") || isOp("-")) value = tokens[pos++].value === "+" ? value + product() : value - product();
      return value;
    }

    const result = sum();
    if (pos !== tokens.length) throw new Error("Unexpected )");
    if (!Number.isFinite(result)) throw new Error("Result is not a real number");
    // Hide floating point noise such as 0.1 + 0.2 = 0.30000000000000004
    const rounded = Number(result.toPrecision(12));
    return Math.abs(rounded) < 1e-14 ? 0 : rounded;
  }

  const api = { evaluate };
  if (typeof module !== "undefined") module.exports = api;
  else root.CalcEngine = api;
})(typeof self !== "undefined" ? self : this);
