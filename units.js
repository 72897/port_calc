// Unit conversion with no DOM code. Every factor converts one unit to the base unit of its group.
(function (root) {
  const GROUPS = {
    Length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mile: 1609.344, yard: 0.9144, foot: 0.3048, inch: 0.0254 },
    Weight: { kg: 1, g: 0.001, tonne: 1000, pound: 0.45359237, ounce: 0.028349523125 },
    Volume: { litre: 1, ml: 0.001, "US gallon": 3.785411784, "US cup": 0.2365882365 },
    Speed: { "km/h": 1, "m/s": 3.6, mph: 1.609344, knot: 1.852 },
    Data: { byte: 1, KB: 1000, MB: 1e6, GB: 1e9, KiB: 1024, MiB: 1048576, GiB: 1073741824 },
    Temperature: { "°C": null, "°F": null, K: null },
  };

  const toCelsius = { "°C": (v) => v, "°F": (v) => ((v - 32) * 5) / 9, K: (v) => v - 273.15 };
  const fromCelsius = { "°C": (v) => v, "°F": (v) => (v * 9) / 5 + 32, K: (v) => v + 273.15 };

  function convert(value, group, from, to) {
    const units = GROUPS[group];
    if (!units || !Object.hasOwn(units, from) || !Object.hasOwn(units, to)) throw new Error("Unknown unit");
    if (!Number.isFinite(value)) throw new Error("Enter a number");
    const result = group === "Temperature" ? fromCelsius[to](toCelsius[from](value)) : (value * units[from]) / units[to];
    if (group === "Temperature" && toCelsius[from](value) < -273.15 - 1e-9) throw new Error("Below absolute zero");
    return Number(result.toPrecision(10));
  }

  const api = { GROUPS, convert };
  if (typeof module !== "undefined") module.exports = api;
  else root.Units = api;
})(typeof self !== "undefined" ? self : this);
