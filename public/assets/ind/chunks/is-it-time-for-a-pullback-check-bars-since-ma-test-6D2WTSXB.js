// src/community/is-it-time-for-a-pullback-check-bars-since-ma-test.ts
import { ta, Series, color, callsite } from "oakscriptjs";
var defaultInputs = {
  length: 50,
  maType: "SMA"
};
var inputConfig = [
  { id: "length", type: "int", title: "MA Length", defval: 50, min: 1 },
  { id: "maType", type: "string", title: "MA Type", defval: "SMA", options: ["SMA", "EMA", "WMA", "HMA"] }
];
var plotConfig = [
  { id: "plot0", title: "Bars Since MA Touch/Cross", color: color.white, lineWidth: 1, style: "histogram" }
];
var metadata = {
  title: "Bars Since MA Test",
  shortTitle: "Bars Since MA Test",
  overlay: false
};
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > 1e-10);
function calculate(bars, inputs = {}) {
  const { length, maType } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const close = Series.fromArray(bars, bars.map((b) => b.close));
  let ma;
  switch (maType) {
    case "SMA":
      ma = A(ta.sma(close, length));
      break;
    case "EMA":
      ma = A(ta.ema(close, length));
      break;
    case "WMA":
      ma = A(ta.wma(close, length));
      break;
    case "HMA":
      if (Math.floor(length / 2) < 1 && n > 0) {
        throw new Error("Error on bar 0: Invalid value of the 'length' argument (0.0) in the 'wma' function. It must be > 0.");
      }
      ma = A(ta.hma(close, length));
      break;
    default:
      ma = new Array(n).fill(NaN);
  }
  const crossUp = callsite.crossover();
  const crossDown = callsite.crossunder();
  const plot0 = [];
  let barsSince = NaN;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const touch = le(b.low, ma[i]) && le(ma[i], b.high);
    const touchOrCross = touch || crossUp(b.close, ma[i]) || crossDown(b.close, ma[i]);
    barsSince = touchOrCross ? 0 : (isNaN(barsSince) ? 0 : barsSince) + 1;
    plot0.push({ time: b.time, value: barsSince, color: color.white });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 }
  };
}
var BarsSinceMaTest = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BarsSinceMaTest,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
