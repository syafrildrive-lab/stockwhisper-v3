import {
  WindowSma,
  WindowVwma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/obvx-conviction-bias.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  typeMA: "VWMA",
  len: 34
};
var inputConfig = [
  { id: "typeMA", type: "string", title: "Smoothing Method", defval: "VWMA", options: ["SMA", "EMA", "SMMA (RMA)", "WMA", "VWMA"] },
  { id: "len", type: "int", title: "Length", defval: 34, min: 1, max: 100 }
];
var OBV_COLOR = String(color.rgb(174, 243, 230));
var SHORT_COLOR = String(color.new("#f2e782", 0));
var LONG_BULL = String(color.rgb(101, 221, 105, 33));
var LONG_BEAR = String(color.rgb(223, 117, 117, 33));
var plotConfig = [
  { id: "plot0", title: "On Balance Volume", color: OBV_COLOR, lineWidth: 1 },
  { id: "plot1", title: "Short MA", color: SHORT_COLOR, lineWidth: 1 },
  { id: "plot2", title: "Long MA", color: LONG_BULL, lineWidth: 1 }
];
var metadata = {
  title: "OBVX Conviction Bias",
  shortTitle: "OBVX",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function maStep(typeMA, len) {
  switch (typeMA) {
    case "VWMA": {
      const m = new WindowVwma(len);
      return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
    }
    case "WMA": {
      const m = taStep.wma();
      return { step: (v) => m.step(v, len), commit: () => m.commit() };
    }
    case "SMA": {
      const m = new WindowSma(len);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "EMA": {
      const m = taStep.ema(len);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    default: {
      const m = taStep.rma(len);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
  }
}
var fillShortUp = String(color.new(color.lime, 70));
var fillShortDown = String(color.new(color.maroon, 70));
var fillLongUp = String(color.new(color.green, 40));
var fillLongDown = String(color.new("#ec1d1d", 18));
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const mult = 2.718;
  const sign = (x) => isNaN(x) ? NaN : x > 0 ? 1 : x < 0 ? -1 : 0;
  return {
    init() {
      const cum = taStep.cum();
      const short = maStep(cfg.typeMA, cfg.len);
      const long = maStep(cfg.typeMA, Math.round(cfg.len * mult));
      const s = {
        cum,
        short,
        long,
        plot0: [],
        plot1: [],
        plot2: [],
        fillShort: [],
        fillLong: [],
        steps: [cum, short, long],
        vars: { cumVol: 0 },
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.plot2, s.fillShort, s.fillLong];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const volume = b.volume ?? NaN;
      const obvIn = i > 0 ? sign(b.close - bars[i - 1].close) * volume : NaN;
      const obv = s.cum.step(obvIn);
      s.vars.cumVol += isNaN(volume) ? 0 : volume;
      const smoothShort = s.short.step(obv, volume);
      const smoothLong = s.long.step(obv, volume);
      s.plot0[i] = { time: t, value: obv, color: OBV_COLOR };
      s.plot1[i] = { time: t, value: smoothShort, color: SHORT_COLOR };
      s.plot2[i] = { time: t, value: smoothLong, color: gt(smoothShort, smoothLong) ? LONG_BULL : LONG_BEAR };
      s.fillShort[i] = gt(obv, smoothShort) ? fillShortUp : fillShortDown;
      s.fillLong[i] = gt(smoothShort, smoothLong) ? fillLongUp : fillLongDown;
    },
    result(s, bars) {
      if (bars.length > 0 && Math.abs(s.vars.cumVol) <= EPS)
        throw new Error("No volume is provided by the data vendor.");
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        fills: [
          { plot1: "plot1", plot2: "plot0", options: { title: "Short OBV Fill" }, colors: s.fillShort.slice() },
          { plot1: "plot2", plot2: "plot1", options: { title: "Long OBV Fill" }, colors: s.fillLong.slice() }
        ]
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
var ObvxConvictionBias = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ObvxConvictionBias,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
