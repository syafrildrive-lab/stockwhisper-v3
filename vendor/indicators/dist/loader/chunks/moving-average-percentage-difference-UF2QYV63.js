import {
  WindowSma,
  WindowVwma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/moving-average-percentage-difference.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  version: "1.1",
  maLength: 20,
  maType: "EMA",
  maIncreaseColor: color.green,
  maDecreaseColor: color.red,
  plotMAOnChart: true,
  showFill: true,
  showTwilightZone: true,
  twilightLength: 0.5,
  twilightColor: color.gray
};
var inputConfig = [
  { id: "version", type: "string", title: "Version", defval: "1.1", options: ["1.1"] },
  { id: "maLength", type: "int", title: "Moving Average Length", defval: 20 },
  { id: "maType", type: "string", title: "Moving Average Type", defval: "EMA", options: ["SMA", "EMA", "VWMA", "RMA", "WMA", "HMA", "SWMA"] },
  { id: "maIncreaseColor", type: "color", title: "Increase Color", defval: color.green },
  { id: "maDecreaseColor", type: "color", title: "Decrease Color", defval: color.red },
  { id: "plotMAOnChart", type: "bool", title: "Plot MA on the main chart", defval: true },
  { id: "showFill", type: "bool", title: "Fill space above/below zero line", defval: true },
  { id: "showTwilightZone", type: "bool", title: "Show twilight zone", defval: true },
  { id: "twilightLength", type: "float", title: "Twilight size", defval: 0.5 },
  { id: "twilightColor", type: "color", title: "Twilight Color", defval: color.gray }
];
var plotConfig = [
  { id: "plot0", title: "Moving Average Difference", color: color.green, lineWidth: 1 },
  { id: "plot1", title: "Moving Average", color: color.green, lineWidth: 1, forceOverlay: true },
  { id: "plot2", title: "Zero Line For Fill", color: "transparent", lineWidth: 1, display: "none" }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, title: "Level", color: "#787B86", linestyle: "dashed" },
  { id: "hline_twilight_upper", price: 0.5, title: "Twilight Upper Limit", color: color.gray, linestyle: "dashed" },
  { id: "hline_twilight_lower", price: -0.5, title: "Twilight Lower Limit", color: color.gray, linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_twilight", plot1: "hline_twilight_upper", plot2: "hline_twilight_lower", color: String(color.new(color.gray, 85)), title: "Twilight" }
];
var metadata = {
  title: "Moving Average Percentage Difference",
  shortTitle: "MAPD",
  overlay: false,
  format: "percent"
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.maLength;
  const hmaError = cfg.maType === "HMA" && Math.floor(len / 2) < 1;
  const maStep = () => {
    switch (cfg.maType) {
      case "SMA": {
        const m = new WindowSma(len);
        return { step: (c) => m.step(c), commit: () => m.commit() };
      }
      case "VWMA": {
        const m = new WindowVwma(len);
        return { step: (c, v) => m.step(c, v), commit: () => m.commit() };
      }
      case "RMA": {
        const m = taStep.rma(len);
        return { step: (c) => m.step(c), commit: () => m.commit() };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (c) => m.step(c, len), commit: () => m.commit() };
      }
      case "HMA": {
        if (hmaError)
          return null;
        const m = taStep.hma(len);
        return { step: (c) => m.step(c), commit: () => m.commit() };
      }
      case "SWMA":
        return null;
      case "EMA":
      default: {
        const m = taStep.ema(len);
        return { step: (c) => m.step(c), commit: () => m.commit() };
      }
    }
  };
  const prev = (s, i) => i > 0 ? s.maDiff[i - 1] : NaN;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init(bars) {
      if (hmaError && bars.length === 0)
        throw new Error("Error on bar 0: Invalid value of the 'length' argument (0.0) in the 'wma' function. It must be > 0.");
      const ma = maStep();
      const s = {
        ma,
        maValue: [],
        maDiff: [],
        plot0: [],
        plot1: [],
        plot2: [],
        zeroFill: [],
        steps: ma ? [ma] : [],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.maValue, s.maDiff, s.plot0, s.plot1, s.plot2, s.zeroFill];
      return s;
    },
    bar(s, i, bars) {
      if (hmaError)
        throw new Error("Invalid value of the 'length' argument (0.0) in the 'wma' function. It must be > 0.");
      const b = bars[i];
      const { maValue, maDiff } = s;
      let v;
      if (s.ma)
        v = s.ma.step(b.close, b.volume ?? NaN);
      else
        v = i < 3 ? NaN : (b.close + 2 * bars[i - 1].close + 2 * bars[i - 2].close + bars[i - 3].close) / 6;
      maValue[i] = v ?? NaN;
      const d = i > 0 ? 100 * (maValue[i] / maValue[i - 1] - 1) : NaN;
      maDiff[i] = d;
      const p = prev(s, i);
      const maColor = gt(d, p) ? cfg.maIncreaseColor : cfg.maDecreaseColor;
      s.plot0[i] = { time: b.time, value: fin(d), color: maColor };
      s.plot1[i] = { time: b.time, value: cfg.plotMAOnChart ? fin(maValue[i]) : NaN, color: maColor };
      s.plot2[i] = { time: b.time, value: cfg.showFill ? 0 : NaN };
      const c = gt(d, 0) ? cfg.maIncreaseColor : cfg.maDecreaseColor;
      const away = gt(d, 0) && gt(d, p) || le(d, 0) && lt(d, p);
      s.zeroFill[i] = String(color.new(c, away ? 80 : 90));
    },
    result(s, bars) {
      const n = bars.length;
      const twilight = cfg.showTwilightZone ? cfg.twilightLength : NaN;
      const hlines = [
        { value: 0, options: { title: "Level", color: "#787B86", linestyle: "dashed" } }
      ];
      if (cfg.showTwilightZone) {
        hlines.push(
          { value: twilight, options: { title: "Twilight Upper Limit", color: cfg.twilightColor, linestyle: "dashed" } },
          { value: -1 * twilight, options: { title: "Twilight Lower Limit", color: cfg.twilightColor, linestyle: "dashed" } }
        );
      }
      const twilightFill = cfg.showTwilightZone ? String(color.new(cfg.twilightColor, 85)) : "transparent";
      const fills = [
        // fill(maDiffPlot, zeroLineForFill, color.new(zeroFillColor, zeroFillTransparency))
        { plot1: "plot0", plot2: "plot2", options: { title: "Zero Fill" }, colors: s.zeroFill.slice() },
        {
          plot1: "hline_twilight_upper",
          plot2: "hline_twilight_lower",
          options: { title: "Twilight" },
          colors: new Array(n).fill(twilightFill)
        }
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, format: metadata.format },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines,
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
var MovingAveragePercentageDifference = {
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
  MovingAveragePercentageDifference,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
