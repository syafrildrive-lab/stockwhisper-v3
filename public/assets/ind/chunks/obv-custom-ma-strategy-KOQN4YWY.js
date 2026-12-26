import {
  alertStates,
  crossedOver,
  crossedUnder
} from "./chunk-JJ5JHFUC.js";
import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/obv-custom-ma-strategy.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Bullish Signal (MA Crossover)", message: "Bullish signal: Short-term MA crosses above long-term MA" },
  { id: "alert1", title: "Bearish Signal (MA Crossover)", message: "Bearish signal: Short-term MA crosses below long-term MA" },
  { id: "alert2", title: "Bullish Signal (OBV Crossover)", message: "Bullish signal: OBV crosses above short-term MA" },
  { id: "alert3", title: "Bearish Signal (OBV Crossover)", message: "Bearish signal: OBV crosses below short-term MA" }
];
var defaultInputs = {
  maType: "EMA",
  maLength1: 20,
  maLength2: 100
};
var inputConfig = [
  { id: "maType", type: "string", title: "MA Type", defval: "EMA", options: ["SMA", "EMA", "WMA"] },
  { id: "maLength1", type: "int", title: "Short-term MA Length", defval: 20, min: 1 },
  { id: "maLength2", type: "int", title: "Long-term MA Length", defval: 100, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "OBV", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "Short-term MA", color: color.red, lineWidth: 1 },
  { id: "plot2", title: "Long-term MA", color: color.green, lineWidth: 1 }
];
var metadata = {
  title: "OBV + Custom MA Strategy",
  shortTitle: "OBV + Custom MA Strategy",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const ma = (len) => {
    switch (cfg.maType) {
      case "SMA":
        return new WindowSma(len);
      case "EMA":
        return taStep.ema(len);
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, len), commit: () => m.commit() };
      }
      default:
        return { step: () => NaN, commit: () => {
        } };
    }
  };
  return {
    init() {
      const maShort = ma(cfg.maLength1);
      const maLong = ma(cfg.maLength2);
      const s = {
        maShort,
        maLong,
        obvArr: [],
        shortArr: [],
        longArr: [],
        plot0: [],
        plot1: [],
        plot2: [],
        steps: [maShort, maLong],
        vars: { obv: NaN },
        lists: [],
        series: []
      };
      s.series = [s.obvArr, s.shortArr, s.longArr, s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      let v = s.vars.obv;
      if (isNaN(v))
        v = 0;
      else if (i > 0 && gt(b.close, bars[i - 1].close))
        v = v + (b.volume ?? NaN);
      else if (i > 0 && lt(b.close, bars[i - 1].close))
        v = v - (b.volume ?? NaN);
      s.vars.obv = v;
      s.obvArr[i] = v;
      const short = s.maShort.step(v) ?? NaN;
      const long = s.maLong.step(v) ?? NaN;
      s.shortArr[i] = short;
      s.longArr[i] = long;
      const time = b.time;
      s.plot0[i] = { time, value: v, color: color.blue };
      s.plot1[i] = { time, value: short, color: color.red };
      s.plot2[i] = { time, value: long, color: color.green };
    },
    result(s, bars) {
      const { obvArr: obv, shortArr: maShort, longArr: maLong } = s;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        alerts: alertStates(alertConditions, bars, [
          crossedOver(maShort, maLong),
          crossedUnder(maShort, maLong),
          crossedOver(obv, maShort),
          crossedUnder(obv, maShort)
        ])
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
var ObvCustomMaStrategy = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  ObvCustomMaStrategy,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
