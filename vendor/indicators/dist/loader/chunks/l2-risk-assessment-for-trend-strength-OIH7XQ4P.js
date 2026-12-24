import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/l2-risk-assessment-for-trend-strength.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "Current Safety Level", color: String(color.new(color.blue, 30)), lineWidth: 4, style: "area" },
  { id: "plot1", title: "Trend Strength Indicator", color: "#2962FF", lineWidth: 6 }
];
var hlineConfig = [
  { id: "hline_100", price: 100, title: "Level", color: color.blue, linestyle: "dotted" },
  { id: "hline_80", price: 80, title: "Level", color: color.red, linestyle: "dotted" },
  { id: "hline_50", price: 50, title: "Level", color: color.yellow, linestyle: "dotted" },
  { id: "hline_20", price: 20, title: "Level", color: color.green, linestyle: "dotted" },
  { id: "hline_0", price: 0, title: "Level", color: color.fuchsia, linestyle: "dotted" }
];
var ZONE_COLORS = [
  String(color.new(color.fuchsia, 60)),
  String(color.new(color.red, 60)),
  String(color.new(color.yellow, 60)),
  String(color.new(color.green, 60))
];
var fillConfig = [
  { id: "fill_100_80", plot1: "hline_100", plot2: "hline_80", color: ZONE_COLORS[0] },
  { id: "fill_80_50", plot1: "hline_80", plot2: "hline_50", color: ZONE_COLORS[1] },
  { id: "fill_50_20", plot1: "hline_50", plot2: "hline_20", color: ZONE_COLORS[2] },
  { id: "fill_20_0", plot1: "hline_20", plot2: "hline_0", color: ZONE_COLORS[3] }
];
var metadata = {
  title: "[blackcat] L2 Risk Assessment for Trend Strength",
  shortTitle: "[blackcat] L2 Risk Assessment for Trend Strength",
  overlay: false
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study() {
  return {
    init() {
      const low33 = new WindowExtreme(true, 33);
      const high21 = new WindowExtreme(false, 21);
      const ema10 = taStep.ema(10);
      const ema1 = taStep.ema(1);
      const s = {
        low33,
        high21,
        ema10,
        ema1,
        var4: [],
        plot0: [],
        plot1: [],
        steps: [low33, high21, ema10, ema1],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.var4, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const var2 = s.low33.step(b.low);
      const var3 = s.high21.step(b.high);
      const raw = (b.close - var2) / (var3 - var2) * 100;
      const v = s.ema10.step(raw) * -1 + 100;
      s.var4[i] = v;
      const last = !isNaN(v) ? v : i > 0 ? s.var4[i - 1] : NaN;
      const emaCombined = s.ema1.step(0.191 * last + 0.809 * v);
      s.plot0[i] = { time: b.time, value: emaCombined };
      const ts = 100 - emaCombined;
      const c = ge(ts, 80) ? color.fuchsia : ge(ts, 50) ? color.red : ge(ts, 20) ? color.yellow : color.green;
      s.plot1[i] = { time: b.time, value: ts, color: c };
    },
    result(s, bars) {
      const n = bars.length;
      const zone = (k) => new Array(n).fill(ZONE_COLORS[k]);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: hlineConfig.map((h) => ({
          value: h.price,
          options: { title: h.title, color: h.color, linestyle: h.linestyle }
        })),
        fills: fillConfig.map((f, k) => ({ plot1: f.plot1, plot2: f.plot2, colors: zone(k) }))
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var L2RiskAssessmentForTrendStrength = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  L2RiskAssessmentForTrendStrength,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
