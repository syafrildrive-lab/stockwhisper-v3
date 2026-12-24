import {
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trend-heatmap.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "Trend", color: color.green, lineWidth: 3 }
];
var hlineConfig = [
  { id: "hline_max", price: 100, title: "Max", color: color.gray, linestyle: "dotted" },
  { id: "hline_mid", price: 50, title: "Mid", color: color.gray, linestyle: "dotted" },
  { id: "hline_min", price: 0, title: "Min", color: color.gray, linestyle: "dotted" }
];
var metadata = {
  title: "Trend Heatmap",
  shortTitle: "Trend Heatmap",
  overlay: false
};
var EPS = 1e-10;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function sides(v, ch, volume, top, low) {
  const t = top.step(volume * (le(ch, 0) ? 0 : v));
  const l = low.step(volume * (ge(ch, 0) ? 0 : v));
  return 100 - 100 / (1 + t / l);
}
function study() {
  return {
    init() {
      const s = {
        top1: new WindowSum(8),
        low1: new WindowSum(8),
        top2: new WindowSum(20),
        low2: new WindowSum(20),
        plot0: [],
        steps: [],
        vars: { sumCalc: NaN, sumVol: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.top1, s.low1, s.top2, s.low2];
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const calc = eq(b.close, b.high) && eq(b.close, b.low) || eq(b.high, b.low) ? 0 : (2 * b.close - b.low - b.high) / (b.high - b.low) * volume;
      const v = s.vars;
      if (Number.isFinite(calc))
        v.sumCalc = calc;
      if (Number.isFinite(volume))
        v.sumVol = volume;
      const strength = v.sumCalc / v.sumVol;
      const p = i > 0 ? bars[i - 1] : b;
      const ohlc4 = (b.open + b.high + b.low + b.close) / 4;
      const trendline = sides(ohlc4, i > 0 ? ohlc4 - (p.open + p.high + p.low + p.close) / 4 : NaN, volume, s.top1, s.low1);
      const trendline2 = sides(b.close, i > 0 ? b.close - p.close : NaN, volume, s.top2, s.low2);
      const combined = trendline + strength / trendline2 + strength;
      const c = String(color.new(color.from_gradient(combined, 30, 80, color.green, color.red), 0));
      s.plot0[i] = { time: b.time, value: Number.isFinite(combined) ? combined : NaN, color: c };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: hlineConfig.map((h) => ({ value: h.price, options: { title: h.title, color: h.color, linestyle: h.linestyle } }))
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var TrendHeatmap = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TrendHeatmap,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
