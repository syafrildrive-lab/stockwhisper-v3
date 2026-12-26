import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/euclidean-range.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  zLength: 100,
  source: "close",
  avgType: "HMA",
  intrabar: true,
  plotMa: false,
  colorBg: true
};
var G1 = "Indicator Settings";
var G2 = "Plot Settings";
var inputConfig = [
  { id: "length", type: "int", title: "Window Length", defval: 14, min: 1, group: G1 },
  { id: "zLength", type: "int", title: "Z-Score Length", defval: 100, group: G1 },
  { id: "source", type: "source", title: "Source", defval: "close", group: G1 },
  { id: "avgType", type: "string", title: "Average Type", defval: "HMA", options: ["SMA", "EMA", "HMA"], group: G1 },
  { id: "intrabar", type: "bool", title: "Allow Intra-bar Updating", defval: true, group: G2 },
  { id: "plotMa", type: "bool", title: "Plot moving average", defval: false, group: G2 },
  { id: "colorBg", type: "bool", title: "Color Background", defval: true, group: G2 }
];
var plotConfig = [
  { id: "plot0", title: "Moving Average", color: color.blue, lineWidth: 1, forceOverlay: true },
  { id: "plot1", title: "Upper bound", color: color.purple, lineWidth: 2, forceOverlay: true },
  { id: "plot2", title: "Lower bound", color: color.yellow, lineWidth: 2, forceOverlay: true },
  { id: "plot3", title: "High-volatility Z-Score", color: color.white, lineWidth: 3 },
  { id: "plot4", title: "Low-volatility Z-Score", color: color.red, lineWidth: 3 }
];
var metadata = {
  title: "Euclidean Range [InvestorUnknown]",
  shortTitle: "Euclidean Range",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, zLength } = cfg;
  const value = barSource(cfg.source);
  const red90 = String(color.new(color.red, 90));
  const red50 = String(color.new(color.red, 50));
  const lag = cfg.intrabar ? 0 : 1;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      let ref;
      if (cfg.avgType === "SMA")
        ref = new WindowSma(length);
      else if (cfg.avgType === "EMA")
        ref = taStep.ema(length);
      else
        ref = taStep.hma(length);
      const avgR = new WindowSma(zLength);
      const sdR = new WindowStdev(zLength);
      const avgV = new WindowSma(zLength);
      const sdV = new WindowStdev(zLength);
      const s = {
        ref,
        avgR,
        sdR,
        avgV,
        sdV,
        src: [],
        reference: [],
        upper: [],
        lower: [],
        zR: [],
        zV: [],
        bgCol: [],
        plots: [[], [], [], [], []],
        bgColors: [],
        steps: [ref, avgR, sdR, avgV, sdV],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors];
      s.series = [s.src, s.reference, s.upper, s.lower, s.zR, s.zV, s.bgCol, ...s.plots];
      return s;
    },
    bar(s, t, bars) {
      const b = bars[t];
      const src = s.src;
      const reference = s.reference;
      const x = value(b);
      src[t] = x;
      const r = s.ref.step(x);
      reference[t] = r;
      let sum = 0;
      for (let i = 0; i <= length - 1; i++) {
        const diff = t - i >= 0 ? src[t - i] - reference[t - i] : NaN;
        sum += diff * diff;
      }
      const dist = Math.sqrt(sum);
      s.upper[t] = r + dist;
      s.lower[t] = r - dist;
      const distR = dist / x;
      const distV = x / dist;
      const zR = (distR - s.avgR.step(distR)) / s.sdR.step(distR);
      const zV = (distV - s.avgV.step(distV)) / s.sdV.step(distV);
      s.zR[t] = zR;
      s.zV[t] = zV;
      s.bgCol[t] = gt(zV, zR) && gt(zV, 0.5) ? String(color.from_gradient(zV, 0, 10, red90, red50)) : null;
      const j = t - lag;
      const at = (arr) => j >= 0 ? fin(arr[j]) : NaN;
      const time = b.time;
      s.plots[0][t] = { time, value: cfg.plotMa ? at(reference) : NaN };
      s.plots[1][t] = { time, value: at(s.upper) };
      s.plots[2][t] = { time, value: at(s.lower) };
      s.plots[3][t] = { time, value: at(s.zR) };
      s.plots[4][t] = { time, value: at(s.zV) };
      if (cfg.colorBg) {
        const c = j >= 0 ? s.bgCol[j] : null;
        if (c !== null)
          s.bgColors.push({ time, color: c, forceOverlay: true });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice()
        },
        hlines: [{ value: 0, options: { title: "Mid line", color: color.gray, linestyle: "dashed", linewidth: 2 } }],
        bgColors: s.bgColors.slice()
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
var EuclideanRange = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  EuclideanRange,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
