import {
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/tasc-2026-01-the-reversion-index.ts
import { math } from "oakscriptjs";
var defaultInputs = {
  length: 20
};
var inputConfig = [
  { id: "length", type: "int", title: "RI Length", defval: 20 }
];
var plotConfig = [
  { id: "plot0", title: "Smooth", color: "#F23645", lineWidth: 1 },
  { id: "plot1", title: "Trigger", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "TASC 2026.01 The Reversion Index",
  shortTitle: "RI",
  overlay: false
};
var nz = (x, y = 0) => Number.isFinite(x) ? x : y;
function superSmootherCoefs(period) {
  const ALPHA = Math.PI * Math.sqrt(2) / period;
  const BETA = math.exp(-ALPHA);
  const COEF2 = -math.pow(BETA, 2);
  const COEF1 = math.cos(ALPHA) * 2 * BETA;
  const COEF0 = 1 - COEF1 - COEF2;
  return [COEF0, COEF1, COEF2];
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const [s0, s1, s2] = superSmootherCoefs(8);
  const [t0, t1, t2] = superSmootherCoefs(4);
  const v = (x) => Number.isFinite(x) ? x : NaN;
  return {
    init() {
      math.sum([], cfg.length);
      const ds = new WindowSum(cfg.length);
      const ads = new WindowSum(cfg.length);
      return {
        ds,
        ads,
        smData: [],
        trData: [],
        steps: [ds, ads],
        vars: { prevRi: NaN, sm1: NaN, sm2: NaN, tr1: NaN, tr2: NaN },
        lists: [],
        series: []
      };
    },
    bar(s, i, bars) {
      const b = bars[i];
      const vars = s.vars;
      const d = i > 0 ? b.close - bars[i - 1].close : NaN;
      const dsum = s.ds.step(d);
      const asum = s.ads.step(Math.abs(d));
      const ri = !isNaN(asum) && Math.abs(asum) > 1e-10 ? dsum / asum : 0;
      const prev = i > 0 ? vars.prevRi : NaN;
      const sma2 = (ri + nz(prev, ri)) / 2;
      const sm = s0 * sma2 + s1 * nz(i > 0 ? vars.sm1 : NaN) + s2 * nz(i > 1 ? vars.sm2 : NaN);
      const tr = t0 * sma2 + t1 * nz(i > 0 ? vars.tr1 : NaN) + t2 * nz(i > 1 ? vars.tr2 : NaN);
      vars.prevRi = ri;
      vars.sm2 = vars.sm1;
      vars.sm1 = sm;
      vars.tr2 = vars.tr1;
      vars.tr1 = tr;
      s.smData[i] = { time: b.time, value: v(sm), color: "#F23645" };
      s.trData[i] = { time: b.time, value: v(tr), color: "#2962FF" };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.smData.slice(), plot1: s.trData.slice() },
        // hline(0): Pine defaults (colour #787B86, dashed, width 1)
        hlines: [{ value: 0, options: { title: "Level", color: "#787B86", linestyle: "dashed", linewidth: 1 } }]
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
var Tasc202601TheReversionIndex = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  Tasc202601TheReversionIndex,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
