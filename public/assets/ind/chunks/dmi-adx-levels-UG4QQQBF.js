import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dmi-adx-levels.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  adxLen: 14,
  diLen: 14,
  keyLevel: 23
};
var inputConfig = [
  { id: "adxLen", type: "int", title: "ADX Smoothing", defval: 14 },
  { id: "diLen", type: "int", title: "DI Length", defval: 14 },
  { id: "keyLevel", type: "int", title: "key level for ADX", defval: 23 }
];
var plotConfig = [
  { id: "plot0", title: "ADX", color: "#FF0000", lineWidth: 1 },
  { id: "plot1", title: "+DI", color: "#0000FF", lineWidth: 1 },
  { id: "plot2", title: "-DI", color: "#808080", lineWidth: 1 },
  { id: "plot3", title: "Key Level", color: "#FFFFFF", lineWidth: 1 }
];
var metadata = {
  title: "Directional Movement Index + ADX + Ploted KEYLEVEL",
  shortTitle: "DMI/ADX/KEYLEVEL",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        tr: taStep.tr(),
        truerange: taStep.rma(cfg.diLen),
        rp: taStep.rma(cfg.diLen),
        rm: taStep.rma(cfg.diLen),
        adx: taStep.rma(cfg.adxLen),
        plots: [[], [], [], []],
        steps: [],
        vars: { lastPlus: NaN, lastMinus: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.tr, s.truerange, s.rp, s.rm, s.adx];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const up = i > 0 ? b.high - bars[i - 1].high : NaN;
      const down = i > 0 ? -(b.low - bars[i - 1].low) : NaN;
      const plusDM = up > down && up > 0 ? up : 0;
      const minusDM = down > up && down > 0 ? down : 0;
      const truerange = s.truerange.step(s.tr.step(b.high, b.low, b.close));
      const rp = s.rp.step(plusDM);
      const rm = s.rm.step(minusDM);
      const p0 = 100 * rp / truerange;
      const m0 = 100 * rm / truerange;
      const plus = isNaN(p0) ? v.lastPlus : v.lastPlus = p0;
      const minus = isNaN(m0) ? v.lastMinus : v.lastMinus = m0;
      const sum = plus + minus;
      const adx = 100 * s.adx.step(Math.abs(plus - minus) / (sum === 0 ? 1 : sum));
      const t = b.time;
      s.plots[0][i] = { time: t, value: adx };
      s.plots[1][i] = { time: t, value: plus };
      s.plots[2][i] = { time: t, value: minus };
      s.plots[3][i] = { time: t, value: cfg.keyLevel };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice(), plot3: s.plots[3].slice() }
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
var DMIADX = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  DMIADX,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
