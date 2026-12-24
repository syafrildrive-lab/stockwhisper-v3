import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/wlsma-fast-approximation.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  length: 256
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "length", type: "int", title: "length", defval: 256 }
];
var plotConfig = [
  { id: "plot0", title: "WLSMAfa", color: color.blue, lineWidth: 2 }
];
var metadata = {
  title: "WLSMA: fast approximation",
  shortTitle: "WLSMAfa",
  overlay: true,
  precision: 4
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = { src: [], f: [], plot0: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.src, s.f, s.plot0];
      return s;
    },
    bar(st, bi, bars) {
      const src = st.src;
      const f = st.f;
      src[bi] = value(bars[bi]) ?? NaN;
      const len = cfg.length < 1 ? bi + 1 : cfg.length;
      let f1Sum = 0;
      let f2Sum = 0;
      const f1SumW = len * (len + 1) * (2 * len + 1) / 6;
      const f2SumW = len * (len + 1) / 2;
      for (let i = 0; i <= len - 1; i++) {
        const d = len - i;
        const s = bi - i >= 0 ? src[bi - i] : NaN;
        f1Sum += s * d * d;
        f2Sum += s * d;
      }
      const f1 = f1Sum / f1SumW;
      const f2 = f2Sum / f2SumW;
      f[bi] = 4 * f1 - 3 * f2;
      const prev = bi > 0 ? f[bi - 1] : NaN;
      const c = gt(f[bi], prev) ? color.blue : lt(f[bi], prev) ? color.red : color.purple;
      st.plot0[bi] = { time: bars[bi].time, value: Number.isFinite(f[bi]) ? f[bi] : NaN, color: c };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: metadata.precision },
        plots: { plot0: s.plot0.slice() }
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
var WlsmaFastApproximation = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  WlsmaFastApproximation,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
