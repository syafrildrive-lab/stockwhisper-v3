import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gbr-micro-kernel-trend.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  h: 14,
  window: 50,
  src: "close"
};
var inputConfig = [
  { id: "h", type: "float", title: "Smoothing Bandwidth (h)", defval: 14, step: 1 },
  { id: "window", type: "int", title: "Calculation Window", defval: 50 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var COL_BUY = String(color.new("#00FF00", 0));
var COL_SELL = String(color.new("#FF0033", 0));
var plotConfig = [
  { id: "plot0", title: "GBR Kernel Line", color: COL_BUY, lineWidth: 3 }
];
var metadata = {
  title: "GBR Micro Kernel Trend",
  shortTitle: "GBR Micro Kernel Trend",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { h, window } = cfg;
  const source = barSource(cfg.src);
  const step = window >= 0 ? 1 : -1;
  const buyShape = String(color.new(COL_BUY, 85));
  const sellShape = String(color.new(COL_SELL, 85));
  return {
    // a negative window reads the source of the next bars
    fullRunReason: () => !isBarSource(cfg.src) ? "source of another study" : window < 0 ? "negative window (next bars)" : null,
    init() {
      const s = {
        src: [],
        kernel: [],
        dirs: [],
        plot0: [],
        markers: [],
        steps: [],
        vars: { dir: 1 },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.src, s.kernel, s.dirs, s.plot0];
      return s;
    },
    bar(s, bar, bars) {
      const n = bars.length;
      const src = s.src;
      const b = bars[bar];
      src[bar] = source(b);
      let sum = 0;
      let sumw = 0;
      for (let i = 0; step > 0 ? i <= window : i >= window; i += step) {
        const weight = Math.exp(-Math.abs(i) / h);
        const j = bar - i;
        const x = j >= 0 && j < n ? j <= bar ? src[j] : source(bars[j]) : NaN;
        sum += (Number.isFinite(x) ? x : 0) * weight;
        sumw += weight;
      }
      const kernel = sum / sumw;
      s.kernel[bar] = kernel;
      const prev = bar > 0 ? s.kernel[bar - 1] : NaN;
      if (gt(kernel, prev))
        s.vars.dir = 1;
      else if (gt(prev, kernel))
        s.vars.dir = -1;
      const dir = s.vars.dir;
      s.dirs[bar] = dir;
      s.plot0[bar] = { time: b.time, value: Number.isFinite(kernel) ? kernel : NaN, color: dir === 1 ? COL_BUY : COL_SELL };
      if (bar >= 1) {
        if (dir === 1 && s.dirs[bar - 1] === -1) {
          s.markers.push({
            time: b.time,
            position: "belowBar",
            shape: "labelUp",
            color: buyShape,
            text: "\u25B2",
            textColor: COL_BUY,
            size: "tiny"
          });
        }
        if (dir === -1 && s.dirs[bar - 1] === 1) {
          s.markers.push({
            time: b.time,
            position: "aboveBar",
            shape: "labelDown",
            color: sellShape,
            text: "\u25BC",
            textColor: COL_SELL,
            size: "tiny"
          });
        }
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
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
var GbrMicroKernelTrend = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  GbrMicroKernelTrend,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
