import {
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/nadaraya-watson-smoothers.ts
import { array } from "oakscriptjs";
var defaultInputs = {
  h: 8,
  src: "close",
  repaint: true,
  upCss: "#00897B",
  dnCss: "#FF5252"
};
var inputConfig = [
  { id: "h", type: "float", title: "Bandwidth", defval: 8, min: 0 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  {
    id: "repaint",
    type: "bool",
    title: "Repainting Smoothing",
    defval: true,
    tooltip: "Repainting is an effect where the indicators historical output is subject to change over time. Disabling repainting will cause the indicator to output the endpoint of the estimator"
  },
  { id: "upCss", type: "color", title: "Colors", defval: "#00897B", inline: "inline1", group: "Style" },
  { id: "dnCss", type: "color", title: "", defval: "#FF5252", inline: "inline1", group: "Style" }
];
var plotConfig = [
  { id: "plot0", title: "NWE Endpoint Estimator", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Nadaraya-Watson Smoothers [LuxAlgo]",
  shortTitle: "LuxAlgo - Nadaraya-Watson Smoothers",
  overlay: true
};
var WINDOW = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var gauss = (x, h) => Math.exp(-(Math.pow(x, 2) / (h * h * 2)));
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { h, repaint, upCss, dnCss } = cfg;
  const value = barSource(cfg.src);
  const coefs = [];
  for (let i = 0; i < WINDOW; i++)
    coefs.push(gauss(i, h));
  const den = array.sum(coefs);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = { src: [], out: [], plot0: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.src, s.out, s.plot0];
      return s;
    },
    bar(s, t, bars) {
      const src = s.src;
      src[t] = value(bars[t]);
      let out = NaN;
      if (!repaint) {
        let sum = 0;
        for (let i = 0; i < WINDOW; i++)
          sum += (t - i >= 0 ? src[t - i] : NaN) * coefs[i];
        out = sum / den;
      }
      s.out[t] = out;
      s.plot0[t] = {
        time: bars[t].time,
        value: repaint || !Number.isFinite(out) ? NaN : out,
        color: t > 0 && gt(out, s.out[t - 1]) ? upCss : dnCss
      };
    },
    result(s, bars) {
      const n = bars.length;
      const src = s.src;
      const lines = [];
      const labels = [];
      const last = n - 1;
      if (repaint && last >= 1) {
        const m = Math.min(WINDOW - 1, last - 1);
        let y1 = NaN;
        let y1d = NaN;
        for (let i = 0; i <= m; i++) {
          let sum = 0;
          let sumw = 0;
          for (let j = 0; j <= m; j++) {
            const w = gauss(i - j, h);
            sum += src[last - j] * w;
            sumw += w;
          }
          const y2 = sum / sumw;
          const d = y2 - y1;
          if (!isNaN(y1) && !isNaN(y2)) {
            lines.push({
              time1: barTime(bars, last - i + 1),
              price1: y1,
              time2: barTime(bars, last - i),
              price2: y2,
              color: gt(y2, y1) ? dnCss : upCss,
              width: 2
            });
          }
          if (lt(d * y1d, 0)) {
            const up = lt(y1d, 0);
            labels.push({
              time: barTime(bars, last - i + 1),
              price: src[last - i],
              text: up ? "\u25B2" : "\u25BC",
              color: "transparent",
              style: up ? "label_up" : "label_down",
              textColor: up ? upCss : dnCss,
              textAlign: "center"
            });
          }
          y1 = y2;
          y1d = d;
        }
      }
      const tables = [{
        position: "top_right",
        columns: 1,
        rows: 1,
        cells: repaint ? [{ column: 0, row: 0, text: "Repainting Mode Enabled", textColor: "#FFFFFF", textSize: "small" }] : [],
        bgColor: "#1e222d",
        borderColor: "#373a46",
        borderWidth: 1,
        frameColor: "#373a46",
        frameWidth: 1
      }];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        lines,
        labels,
        tables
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
var NadarayaWatsonSmoothers = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  NadarayaWatsonSmoothers,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
