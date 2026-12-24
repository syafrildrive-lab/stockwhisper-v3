import {
  WindowSma,
  WindowVwma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/guppy-wave.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  maType: "EMA",
  maSource: "close",
  fillEMASpace: true,
  longColor: color.green,
  shortColor: color.red
};
var inputConfig = [
  { id: "maType", type: "string", title: "Moving Average Type", defval: "EMA", options: ["EMA", "SMA", "WMA", "VWMA", "HMA", "RMA"] },
  { id: "maSource", type: "source", title: "Moving Average Source", defval: "close" },
  { id: "fillEMASpace", type: "bool", title: "Fill EMA", defval: true },
  { id: "longColor", type: "color", title: "Bullish Color", defval: color.green },
  { id: "shortColor", type: "color", title: "Bearish Color", defval: color.red }
];
var PERIODS = [3, 5, 8, 10, 12, 15, 30, 35, 40, 45, 50, 60];
var LINE_COLORS = [
  "#90bff9",
  "#5b9cf6",
  "#3179f5",
  "#2962ff",
  "#1848cc",
  "#0c3299",
  "#ffcc80",
  "#ffb74d",
  "#ffa726",
  "#ff9800",
  "#f57c00",
  "#e65100"
];
var FILL_TRANSP = [
  [93, 63],
  [90, 66],
  [87, 69],
  [84, 72],
  [81, 75],
  [78, 78],
  [75, 81],
  [72, 84],
  [69, 87],
  [66, 90],
  [63, 93]
];
var plotConfig = PERIODS.map((p, k) => ({
  id: `plot${k}`,
  title: `${k < 6 ? "Short" : "Long"} MA ${p}`,
  color: String(color.new(LINE_COLORS[k], 100)),
  lineWidth: 1
}));
var metadata = {
  title: "Guppy Wave [UkutaLabs]",
  shortTitle: "Guppy Wave [UkutaLabs]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.maSource);
  const maStep = (period) => {
    switch (cfg.maType) {
      case "EMA": {
        const m = taStep.ema(period);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "SMA": {
        const m = new WindowSma(period);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, period), commit: () => m.commit() };
      }
      case "VWMA": {
        const m = new WindowVwma(period);
        return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
      }
      case "HMA": {
        const m = taStep.hma(period);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "RMA": {
        const m = taStep.rma(period);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      default:
        return { step: () => NaN, commit: () => {
        } };
    }
  };
  const lineColors = LINE_COLORS.map((c) => String(color.new(c, cfg.fillEMASpace ? 100 : 0)));
  return {
    fullRunReason: () => isBarSource(cfg.maSource) ? null : "source of another study",
    init() {
      const mas = PERIODS.map(maStep);
      const s = { mas, plots: PERIODS.map(() => []), bull: [], steps: mas, vars: {}, lists: [], series: [] };
      s.series = [...s.plots, s.bull];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const src = value(b);
      const volume = b.volume ?? NaN;
      let ma5 = NaN;
      let ma6 = NaN;
      for (let k = 0; k < PERIODS.length; k++) {
        const ma = s.mas[k].step(src, volume);
        if (k === 5)
          ma5 = ma;
        if (k === 6)
          ma6 = ma;
        s.plots[k][i] = { time: b.time, value: ma, color: lineColors[k] };
      }
      s.bull[i] = gt(ma5, ma6);
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      const off = String(color.new("#ffffff", 100));
      const fills = FILL_TRANSP.map(([tl, ts], k) => {
        const cl = String(color.new(cfg.longColor, tl));
        const cs = String(color.new(cfg.shortColor, ts));
        return {
          plot1: `plot${k}`,
          plot2: `plot${k + 1}`,
          options: { color: cfg.fillEMASpace ? cl : off },
          colors: s.bull.map((up) => cfg.fillEMASpace ? up ? cl : cs : off)
        };
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills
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
var GuppyWave = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  GuppyWave,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
