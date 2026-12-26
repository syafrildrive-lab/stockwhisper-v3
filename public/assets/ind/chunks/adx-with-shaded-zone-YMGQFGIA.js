import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/adx-with-shaded-zone.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 14
};
var inputConfig = [
  { id: "length", type: "int", title: "ADX Length", defval: 14 }
];
var plotConfig = [
  { id: "plot0", title: "+DI", color: color.green, lineWidth: 1 },
  { id: "plot1", title: "-DI", color: color.red, lineWidth: 1 },
  { id: "plot2", title: "ADX", color: color.blue, lineWidth: 1 }
];
var metadata = {
  title: "ADX with Shaded Zone",
  shortTitle: "ADX with Shaded Zone",
  overlay: false
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
  const fin = (x) => Number.isFinite(x) ? x : NaN;
  const shade = String(color.new(color.gray, 85));
  return {
    init() {
      const smoothTR = taStep.rma(cfg.length);
      const smoothPlusDM = taStep.rma(cfg.length);
      const smoothMinusDM = taStep.rma(cfg.length);
      const adx = taStep.rma(cfg.length);
      const s = {
        smoothTR,
        smoothPlusDM,
        smoothMinusDM,
        adx,
        plot0: [],
        plot1: [],
        plot2: [],
        bgColors: [],
        steps: [smoothTR, smoothPlusDM, smoothMinusDM, adx],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors];
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const highLow = b.high - b.low;
      const highClose = Math.abs(b.high - prevClose);
      const lowClose = Math.abs(b.low - prevClose);
      const tr = max(max(highLow, highClose), lowClose);
      const chHigh = i > 0 ? b.high - bars[i - 1].high : NaN;
      const chLow = i > 0 ? b.low - bars[i - 1].low : NaN;
      const plusDM = max(chHigh, 0);
      const minusDM = max(-chLow, 0);
      const smoothTR = s.smoothTR.step(tr);
      const smoothPlusDM = s.smoothPlusDM.step(plusDM);
      const smoothMinusDM = s.smoothMinusDM.step(minusDM);
      const plusDI = 100 * smoothPlusDM / smoothTR;
      const minusDI = 100 * smoothMinusDM / smoothTR;
      const dx = 100 * Math.abs(plusDI - minusDI) / (plusDI + minusDI);
      const adx = s.adx.step(dx);
      if (lt(adx, 25))
        s.bgColors.push({ time: b.time, color: shade });
      s.plot0[i] = { time: b.time, value: fin(plusDI), color: color.green };
      s.plot1[i] = { time: b.time, value: fin(minusDI), color: color.red };
      s.plot2[i] = { time: b.time, value: fin(adx), color: color.blue };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [
          { value: 20, options: { title: "20 Level", color: color.red, linestyle: "dotted" } },
          { value: 25, options: { title: "25 Level", color: color.green, linestyle: "dotted" } }
        ],
        bgColors: s.bgColors.slice()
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
var AdxWithShadedZone = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AdxWithShadedZone,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
