import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/iu-mean-reversion-system.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  meanLength: 9,
  atrLength: 100,
  multi: 3
};
var inputConfig = [
  { id: "meanLength", type: "int", title: "Mean length = ", defval: 9 },
  { id: "atrLength", type: "int", title: "ATR Length = ", defval: 100 },
  { id: "multi", type: "float", title: "Multiplier", defval: 3 }
];
var plotConfig = [
  { id: "plot0", title: "Mean", color: color.lime, lineWidth: 1 },
  { id: "plot1", title: "Upper", color: color.gray, lineWidth: 1 },
  { id: "plot2", title: "Lower", color: color.gray, lineWidth: 1 }
];
var FILL_COLOR = String(color.new(color.blue, 90));
var fillConfig = [
  { id: "fill0", plot1: "plot1", plot2: "plot2", color: FILL_COLOR }
];
var metadata = {
  title: "IU Mean Reversion System",
  shortTitle: "IU Mean Reversion System",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const white = color.white;
  return {
    init() {
      const ema = taStep.ema(9);
      const rma = taStep.rma(9);
      const atr = taStep.atr(cfg.atrLength);
      const s = {
        ema,
        rma,
        atr,
        mean: [],
        upper: [],
        lower: [],
        plot0: [],
        plot1: [],
        plot2: [],
        markers: [],
        steps: [ema, rma, atr],
        vars: { inLong: false, inShort: false },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.mean, s.upper, s.lower, s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const m = s.rma.step(s.ema.step(b.close));
      const atr = s.atr.step(b.high, b.low, b.close);
      const up = m + atr * cfg.multi;
      const lo = m - atr * cfg.multi;
      s.mean[i] = m;
      s.upper[i] = up;
      s.lower[i] = lo;
      s.plot0[i] = { time: t, value: m, color: color.lime };
      s.plot1[i] = { time: t, value: up, color: color.gray };
      s.plot2[i] = { time: t, value: lo, color: color.gray };
      const p = i > 0 ? bars[i - 1] : null;
      const long = p !== null && b.close > lo && p.close <= s.lower[i - 1];
      const short = p !== null && b.close < up && p.close >= s.upper[i - 1];
      const longExit = p !== null && b.high > m && p.high <= s.mean[i - 1];
      const shortExit = p !== null && b.low < m && p.low >= s.mean[i - 1];
      const prevLong = v.inLong;
      const prevShort = v.inShort;
      if (long && !v.inLong)
        v.inLong = true;
      if (short && !v.inShort)
        v.inShort = true;
      if (longExit)
        v.inLong = false;
      if (shortExit)
        v.inShort = false;
      if (longExit && prevLong) {
        s.markers.push({ time: t, position: "aboveBar", shape: "labelDown", color: color.gray, text: "Long Exit", textColor: white });
      }
      if (shortExit && prevShort) {
        s.markers.push({ time: t, position: "belowBar", shape: "labelUp", color: color.gray, text: "Short Exit", textColor: white });
      }
      if (v.inLong && !prevLong) {
        s.markers.push({ time: t, position: "belowBar", shape: "labelUp", color: color.green, text: "Long Entry", textColor: white });
      }
      if (v.inShort && !prevShort) {
        s.markers.push({ time: t, position: "aboveBar", shape: "labelDown", color: color.red, text: "Short Entry", textColor: white });
      }
    },
    result(s, bars) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        fills: [{ plot1: "plot1", plot2: "plot2", colors: new Array(bars.length).fill(FILL_COLOR) }],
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
var IUMeanReversionSystem = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig
};
export {
  IUMeanReversionSystem,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};
