import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowExtreme,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/the-echo-forecast.ts
import {
  array
} from "oakscriptjs";
var defaultInputs = {
  length: 50,
  fcast: 50,
  fmode: "Similarity",
  cmode: "Cumulative",
  src: "close",
  fcastCss: "#2157F3",
  fcastStyle: "\xB7 \xB7 \xB7",
  showArea: true,
  refArea: "rgba(255, 93, 0, 0.2)",
  corrArea: "rgba(8, 153, 129, 0.2)",
  evalArea: "rgba(120, 123, 134, 0.2)"
};
var inputConfig = [
  { id: "length", type: "int", title: "Evaluation Window", defval: 50, min: 0, max: 200 },
  { id: "fcast", type: "int", title: "Forecast Window", defval: 50, min: 1, max: 200 },
  { id: "fmode", type: "string", title: "Forecast Mode", defval: "Similarity", options: ["Similarity", "Dissimilarity"] },
  { id: "cmode", type: "string", title: "Forecast Construction", defval: "Cumulative", options: ["Cumulative", "Mean", "Linreg"] },
  { id: "src", type: "source", title: "src", defval: "close" },
  { id: "fcastCss", type: "color", title: "Forecast Style", defval: "#2157F3", inline: "fcast_style", group: "Style" },
  { id: "fcastStyle", type: "string", title: "", defval: "\xB7 \xB7 \xB7", options: ["\u2500\u2500", "- - -", "\xB7 \xB7 \xB7"], inline: "fcast_style", group: "Style" },
  { id: "showArea", type: "bool", title: "Show Area", defval: true, inline: "areas", group: "Style" },
  { id: "refArea", type: "color", title: "", defval: "rgba(255, 93, 0, 0.2)", inline: "areas", group: "Style" },
  { id: "corrArea", type: "color", title: "", defval: "rgba(8, 153, 129, 0.2)", inline: "areas", group: "Style" },
  { id: "evalArea", type: "color", title: "", defval: "rgba(120, 123, 134, 0.2)", inline: "areas", group: "Style" }
];
var plotConfig = [];
var metadata = {
  title: "Echo Forecast [LuxAlgo]",
  shortTitle: "LuxAlgo - ECHO",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= EPS;
function* range(from, to) {
  if (from <= to)
    for (let i = from; i <= to; i++)
      yield i;
  else
    for (let i = from; i >= to; i--)
      yield i;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const length = Math.trunc(cfg.length);
  const fcast = Math.trunc(cfg.fcast);
  const { fmode, cmode } = cfg;
  const value = barSource(cfg.src);
  const result = (lines, boxes) => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines,
    boxes
  });
  const span = length + fcast * 2;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const hi = new WindowExtreme(false, span);
      const lo = new WindowExtreme(true, span);
      const s = { hi, lo, src: [], steps: [hi, lo], vars: { top: NaN, btm: NaN }, lists: [], series: [] };
      s.series = [s.src];
      return s;
    },
    bar(s, i, bars) {
      const v = value(bars[i]) ?? NaN;
      s.src[i] = v;
      s.vars.top = s.hi.step(v) ?? NaN;
      s.vars.btm = s.lo.step(v) ?? NaN;
    },
    result(s, bars) {
      const count = bars.length;
      if (count === 0)
        return result([], []);
      const src = s.src;
      const { top, btm } = s.vars;
      const n = count - 1;
      const srcBack = (k2) => k2 >= 0 && k2 <= n ? src[n - k2] : NaN;
      const dBack = (k2) => srcBack(k2) - srcBack(k2 + 1);
      const A = [];
      const X = [];
      for (const i of range(0, fcast * 2 + length)) {
        A.push(srcBack(i));
        if (cmode === "Linreg")
          X.push(i <= n ? n - i : NaN);
      }
      const a = array.slice(A, 0, fcast - 1);
      let k = 0;
      let val = NaN;
      for (const i of range(0, length - 1)) {
        const b = array.slice(A, fcast + i, fcast * 2 + i - 1);
        const r = array.covariance(a, b) / (array.stdev(a) * array.stdev(b));
        const ref = Number.isFinite(val) ? val : r;
        if (fmode === "Similarity")
          val = ge(r, ref) ? r : val;
        else
          val = le(r, ref) ? r : val;
        k = eq(val, r) ? i : k;
      }
      const lineStyle = cfg.fcastStyle === "- - -" ? "dashed" : cfg.fcastStyle === "\xB7 \xB7 \xB7" ? "dotted" : "solid";
      const interval = barInterval(bars);
      const T = (index) => barTime(bars, index, interval);
      const lines = [];
      let prev = src[n];
      let current = src[n];
      for (const i of range(0, fcast - 1)) {
        const e = dBack(fcast + k + (fcast - i - 1));
        if (cmode === "Mean") {
          current = array.avg(a) + e;
        } else if (cmode === "Linreg") {
          const a2 = array.slice(A, 0, fcast);
          const x = array.slice(X, 0, fcast);
          const alpha = array.covariance(a2, x) / array.variance(x);
          const beta = array.avg(a2) - alpha * array.avg(x);
          current = alpha * (n + i + 1) + beta + e;
        } else {
          current += e;
        }
        if (Number.isFinite(prev) && Number.isFinite(current)) {
          lines.push({ time1: T(n + i), price1: prev, time2: T(n + i + 1), price2: current, color: cfg.fcastCss, style: lineStyle });
        }
        prev = current;
      }
      const boxes = [];
      if (cfg.showArea && !isNaN(top) && !isNaN(btm)) {
        const area = (left, right, bg) => {
          if (left < 0 || right < 0)
            return;
          boxes.push({ time1: T(left), price1: top, time2: T(right), price2: btm, bgColor: bg, borderColor: "transparent" });
        };
        area(n - length - fcast * 2 + 1, n - fcast + 1, cfg.evalArea);
        area(n - fcast + 1, n, cfg.refArea);
        area(n - k - fcast * 2 + 1, n - k - fcast, cfg.corrArea);
      }
      return result(lines, boxes);
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var TheEchoForecast = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TheEchoForecast,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
