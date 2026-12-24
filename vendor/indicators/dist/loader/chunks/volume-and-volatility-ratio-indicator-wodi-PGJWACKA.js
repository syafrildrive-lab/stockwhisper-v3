import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-and-volatility-ratio-indicator-wodi.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  volLength: 48,
  indexShortLength: 13,
  indexLongLength: 26,
  indexMagnification: 2,
  indexThreshold: 200,
  lookbackBars: 3
};
var inputConfig = [
  { id: "volLength", type: "int", title: "\u4EA4\u6613\u91CF\u5747\u7EBF\u957F\u5EA6", defval: 48 },
  { id: "indexShortLength", type: "int", title: "\u6307\u6570\u77ED\u5747\u7EBF\u957F\u5EA6", defval: 13 },
  { id: "indexLongLength", type: "int", title: "\u6307\u6570\u5747\u7EBF\u957F\u5EA6", defval: 26 },
  { id: "indexMagnification", type: "int", title: "\u6307\u6570\u5747\u7EBF\u654F\u611F\u5EA6", defval: 2 },
  { id: "indexThreshold", type: "int", title: "\u6307\u6570\u9608\u503C", defval: 200 },
  { id: "lookbackBars", type: "int", title: "K\u7EBF\u5F62\u6001\u68C0\u6D4B\u957F\u5EA6", defval: 3 }
];
var THRESHOLD_COLOR = String(color.rgb(238, 66, 193));
var BULL_COLOR = "#bc2af6";
var BEAR_COLOR = "#f22a2a";
var HIGH_VOLUME_COLOR = String(color.rgb(77, 231, 255, 37));
var LOW_VOLUME_COLOR = String(color.rgb(120, 123, 134, 70));
var plotConfig = [
  { id: "plot0", title: "\u6307\u6570\u77ED\u5747\u7EBF", color: color.gray, lineWidth: 1 },
  { id: "plot1", title: "\u6307\u6570\u957F\u5747\u7EBF", color: "#2ad7f6", lineWidth: 1 },
  { id: "plot2", title: "\u6CE2\u52A8\u7387\u9608\u503C", color: THRESHOLD_COLOR, lineWidth: 1 },
  { id: "plot3", title: "\u4EA4\u6613\u91CF\u67F1\u72B6\u56FE", color: HIGH_VOLUME_COLOR, lineWidth: 1, style: "columns" },
  { id: "plot4", title: "\u4EA4\u6613\u91CF/\u6CE2\u52A8\u7387\u6307\u6570", color: "#000000", lineWidth: 1, style: "stepline" }
];
var metadata = {
  title: "Volume and Volatility Ratio Indicator-WODI",
  shortTitle: "Volume and Volatility Ratio Indicator-WODI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const L = cfg.lookbackBars;
  const fin = (x) => Number.isFinite(x) ? x : NaN;
  return {
    init() {
      const s = {
        volMa: new WindowSma(cfg.volLength),
        shortMa: new WindowSma(cfg.indexShortLength),
        longMa: new WindowSma(cfg.indexLongLength),
        vi: [],
        plots: [[], [], [], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.volMa, s.shortMa, s.longMa];
      s.series = [s.vi, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const volume = b.volume ?? NaN;
      const volMa = s.volMa.step(volume);
      const volPercent = volume / volMa * 100;
      const volatility = (b.high - b.low) / b.close * 100;
      const vi = volPercent * volatility;
      s.vi[i] = vi;
      const shortMa = s.shortMa.step(vi);
      const longMa = s.longMa.step(vi);
      const get = (k, f) => i - k >= 0 ? bars[i - k][f] : NaN;
      const vi1 = i >= 1 ? s.vi[i - 1] : NaN;
      const vi2 = i >= 2 ? s.vi[i - 2] : NaN;
      const vol1 = i >= 1 ? bars[i - 1].volume ?? NaN : NaN;
      const { close, open, high, low } = b;
      let isRev = false;
      let isRevS = false;
      const common = gt(vi1, vi2) && (gt(vi1, vi) || gt(vol1, volume)) && gt(volume, volMa) && gt(vi, cfg.indexThreshold);
      const step = L >= 1 ? 1 : -1;
      for (let k = 1; step > 0 ? k <= L : k >= L; k += step) {
        const cond = common && gt(get(k + 1, "close"), get(k, "close")) && lt(get(1, "close"), close) && (lt(get(1, "open") - get(1, "close"), get(1, "close") - get(1, "low")) || lt(open - close, close - low));
        if (cond) {
          if (k >= L)
            isRev = true;
        } else if (k < L)
          break;
      }
      for (let k = 1; step > 0 ? k <= L : k >= L; k += step) {
        const cond = common && lt(get(k + 1, "close"), get(k, "close")) && gt(get(1, "close"), close) && (lt(get(1, "close") - get(1, "open"), get(1, "high") - get(1, "close")) || lt(close - open, high - close));
        if (cond) {
          if (k >= L)
            isRevS = true;
        } else if (k < L)
          break;
      }
      s.plots[0][i] = { time, value: fin(shortMa * cfg.indexMagnification), color: color.gray };
      s.plots[1][i] = { time, value: fin(longMa * cfg.indexMagnification), color: "#2ad7f6" };
      s.plots[2][i] = { time, value: cfg.indexThreshold, color: THRESHOLD_COLOR };
      s.plots[3][i] = {
        time,
        value: fin(volPercent),
        color: gt(volume, volMa) ? isRev ? BULL_COLOR : isRevS ? BEAR_COLOR : HIGH_VOLUME_COLOR : LOW_VOLUME_COLOR
      };
      s.plots[4][i] = { time, value: fin(vi), color: "#000000" };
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
        }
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
var VolumeAndVolatilityRatioIndicatorWodi = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumeAndVolatilityRatioIndicatorWodi,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
