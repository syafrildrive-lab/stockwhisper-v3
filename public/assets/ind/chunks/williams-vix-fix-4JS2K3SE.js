import {
  WindowExtreme,
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/williams-vix-fix.ts
var defaultInputs = {
  pd: 22,
  bbl: 20,
  mult: 2,
  lb: 50,
  ph: 0.85,
  pl: 1.01,
  hp: false,
  sd: false
};
var inputConfig = [
  { id: "pd", type: "int", title: "LookBack Period", defval: 22, min: 1 },
  { id: "bbl", type: "int", title: "BB Length", defval: 20, min: 1 },
  { id: "mult", type: "float", title: "BB StdDev", defval: 2, min: 0.1, step: 0.1 },
  { id: "lb", type: "int", title: "Percentile Lookback", defval: 50, min: 1 },
  { id: "ph", type: "float", title: "Highest Percentile", defval: 0.85, min: 0.01, step: 0.01 },
  { id: "pl", type: "float", title: "Lowest Percentile", defval: 1.01, min: 0.01, step: 0.01 },
  { id: "hp", type: "bool", title: "Show High Range", defval: false },
  { id: "sd", type: "bool", title: "Show StdDev Line", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "WVF", color: "#787B86", lineWidth: 4, style: "histogram" },
  { id: "plot1", title: "Upper Band", color: "#00BCD4", lineWidth: 3 },
  { id: "plot2", title: "Range High Pct", color: "#FF9800", lineWidth: 4 },
  { id: "plot3", title: "Range Low Pct", color: "#FF9800", lineWidth: 4 }
];
var metadata = {
  title: "Williams Vix Fix",
  shortTitle: "WVF",
  overlay: false
};
function study(inputs) {
  const { pd, bbl, mult, lb, ph, pl, hp, sd } = { ...defaultInputs, ...inputs };
  const warmup = Math.max(pd, bbl);
  return {
    init() {
      const highestClose = new WindowExtreme(false, pd);
      const mid = new WindowSma(bbl);
      const dev = new WindowStdev(bbl);
      const wvfHigh = new WindowExtreme(false, lb);
      const wvfLow = new WindowExtreme(true, lb);
      const s = {
        highestClose,
        mid,
        dev,
        wvfHigh,
        wvfLow,
        wvfPlot: [],
        upperPlot: [],
        rangeHighPlot: [],
        rangeLowPlot: [],
        steps: [highestClose, mid, dev, wvfHigh, wvfLow],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.wvfPlot, s.upperPlot, s.rangeHighPlot, s.rangeLowPlot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const hc = s.highestClose.step(b.close);
      const v = hc == null || hc === 0 || isNaN(hc) ? 0 : (hc - b.low) / hc * 100;
      const midLine = s.mid.step(v);
      const sDev = s.dev.step(v);
      const wvfHighest = s.wvfHigh.step(v);
      const wvfLowest = s.wvfLow.step(v);
      if (i < warmup) {
        s.wvfPlot[i] = { time, value: NaN };
      } else {
        const upperBand = (midLine ?? 0) + mult * (sDev ?? 0);
        const rangeHigh = (wvfHighest ?? 0) * ph;
        const alert = v >= upperBand || v >= rangeHigh;
        const color = alert ? "#00E676" : "#787B86";
        s.wvfPlot[i] = { time, value: v, color };
      }
      s.upperPlot[i] = !sd || i < warmup || midLine == null || sDev == null ? { time, value: NaN } : { time, value: midLine + mult * sDev };
      s.rangeHighPlot[i] = !hp || i < Math.max(warmup, lb) || wvfHighest == null || isNaN(wvfHighest) ? { time, value: NaN } : { time, value: wvfHighest * ph };
      s.rangeLowPlot[i] = !hp || i < Math.max(warmup, lb) || wvfLowest == null || isNaN(wvfLowest) ? { time, value: NaN } : { time, value: wvfLowest * pl };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.wvfPlot.slice(), "plot1": s.upperPlot.slice(), "plot2": s.rangeHighPlot.slice(), "plot3": s.rangeLowPlot.slice() }
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var WilliamsVixFix = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  WilliamsVixFix,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
