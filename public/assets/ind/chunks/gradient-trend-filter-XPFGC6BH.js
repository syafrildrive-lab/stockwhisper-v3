import {
  WindowExtreme,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gradient-trend-filter.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  length: 25,
  color1: "#22c878",
  color2: "#c8224e",
  transp: 80
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "length", type: "int", title: "Length", defval: 25 },
  { id: "color1", type: "color", title: "Up Color", defval: "#22c878" },
  { id: "color2", type: "color", title: "Down Color", defval: "#c8224e" },
  { id: "transp", type: "int", title: "Transparency", defval: 80 }
];
var plotConfig = [
  { id: "plot0", title: "Filter", color: "#22c878", lineWidth: 2 },
  { id: "plot1", title: "Upper 3", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot2", title: "Upper 2", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot3", title: "Upper 1", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot4", title: "Lower 1", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot5", title: "Lower 2", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot6", title: "Lower 3", color: "transparent", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Gradient Trend Filter [ChartPrime]",
  shortTitle: "Gradient Trend Filter",
  overlay: true
};
var nz = (v) => isNaN(v) ? 0 : v;
function noiseFilterStep(f, value, alpha) {
  f.nf1 = alpha * value + (1 - alpha) * nz(f.nf1);
  f.nf2 = alpha * f.nf1 + (1 - alpha) * nz(f.nf2);
  f.nf3 = alpha * f.nf2 + (1 - alpha) * nz(f.nf3);
  return f.nf3;
}
function study(inputs) {
  const { src, length, color1, color2, transp } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const alpha = 2 / (length + 1);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const lo = new WindowExtreme(true, 100);
      const hi = new WindowExtreme(false, 100);
      const s = {
        lo,
        hi,
        base: [],
        diff: [],
        filter: [],
        bands: [[], [], [], [], [], []],
        trendColors: [],
        markers: [],
        steps: [lo, hi],
        vars: { base: { nf1: NaN, nf2: NaN, nf3: NaN }, val: { nf1: NaN, nf2: NaN, nf3: NaN } },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.base, s.diff, s.filter, ...s.bands, s.trendColors];
      return s;
    },
    copyVars: (v) => ({ base: { ...v.base }, val: { ...v.val } }),
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const base = noiseFilterStep(s.vars.base, value(b), alpha);
      const val = noiseFilterStep(s.vars.val, b.high - b.low, alpha);
      s.base[i] = base;
      const bd = s.bands;
      bd[0][i] = { time, value: base + val * (0.618 * 2.5) };
      bd[1][i] = { time, value: base + val * (0.382 * 2) };
      bd[2][i] = { time, value: base + val * (0.236 * 1.5) };
      bd[3][i] = { time, value: base - val * 0.236 * 1.5 };
      bd[4][i] = { time, value: base - val * 0.382 * 2 };
      bd[5][i] = { time, value: base - val * 0.618 * 2.5 };
      const diff = i >= 2 ? base - s.base[i - 2] : NaN;
      s.diff[i] = diff;
      const lo = s.lo.step(diff);
      const hi = s.hi.step(diff);
      const grad = color.from_gradient(diff, lo, hi, color2, color1);
      s.trendColors[i] = String(color.new(grad, transp));
      s.filter[i] = { time, value: base, color: diff >= 0 ? color1 : color2 };
      const prev = i > 0 ? s.diff[i - 1] : NaN;
      if (i > 0 && !isNaN(prev)) {
        const up = diff > 0 && prev <= 0;
        const dn = diff < 0 && prev >= 0;
        if (up || dn) {
          s.markers.push({
            id: up ? "shape0" : "shape1",
            time: bars[i - 1].time,
            position: "atPriceMiddle",
            price: s.base[i - 1],
            shape: "diamond",
            color: color.orange,
            size: "tiny"
          });
        }
      }
    },
    result(s) {
      const trendColors = s.trendColors.slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.filter.slice(),
          plot1: s.bands[0].slice(),
          plot2: s.bands[1].slice(),
          plot3: s.bands[2].slice(),
          plot4: s.bands[3].slice(),
          plot5: s.bands[4].slice(),
          plot6: s.bands[5].slice()
        },
        // fill(up3, lw3, trend_color); fill(up2, lw2, trend_color); fill(up1, lw1, trend_color)
        fills: [
          { plot1: "plot1", plot2: "plot6", colors: trendColors },
          { plot1: "plot2", plot2: "plot5", colors: trendColors },
          { plot1: "plot3", plot2: "plot4", colors: trendColors }
        ],
        markers: s.markers.slice()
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
var GradientTrendFilter = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  GradientTrendFilter,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
