import {
  PivotStep,
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cvd-reversal-divergence.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lookback: 10,
  showPreAlert: true,
  usePAFilter: true,
  useEarlyDivFilter: true
};
var GRP = "Pre-Alert Noise Reduction Filters";
var inputConfig = [
  { id: "lookback", type: "int", title: "Pivot Confirmation Period (Lookback)", defval: 10, min: 2 },
  { id: "showPreAlert", type: "bool", title: "Show Potential Reversal Pre-Alerts (faint X marks)", defval: true, group: GRP },
  { id: "usePAFilter", type: "bool", title: "Filter 1: Require candle reversal character (bearish close at highs / bullish close at lows)", defval: true, group: GRP },
  { id: "useEarlyDivFilter", type: "bool", title: "Filter 2: Require 'early divergence' character", defval: true, group: GRP }
];
var plotConfig = [];
var metadata = {
  title: "CVD Reversal Divergence (Clean & Optimized)",
  shortTitle: "CVD Reversal Divergence (Clean & Optimized)",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
var eq = (a, b) => Math.abs(a - b) <= 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lb = cfg.lookback;
  const preHighColor = String(color.new(color.red, 70));
  const preLowColor = String(color.new(color.green, 70));
  return {
    init() {
      const cum = taStep.cum();
      const ph = new PivotStep(lb, lb, true);
      const pl = new PivotStep(lb, lb, false);
      const hh = new WindowExtreme(false, lb + 1);
      const ll = new WindowExtreme(true, lb + 1);
      const s = {
        cum,
        ph,
        pl,
        hh,
        ll,
        cvd: [],
        markers: [],
        steps: [cum, ph, pl, hh, ll],
        vars: { lastPhPrice: NaN, lastPhCvd: NaN, lastPlPrice: NaN, lastPlCvd: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.cvd];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const delta = (b.volume ?? NaN) * (gt(b.close, b.open) ? 1 : lt(b.close, b.open) ? -1 : 0);
      const cvd = s.cum.step(delta);
      s.cvd[i] = cvd;
      const ph = s.ph.step(i, b.high);
      const pl = s.pl.step(i, b.low);
      const hh = s.hh.step(b.high);
      const ll = s.ll.step(b.low);
      const isPotentialPHRaw = eq(b.high, hh);
      const isPotentialPLRaw = eq(b.low, ll);
      const paPH = !cfg.usePAFilter || lt(b.close, b.open);
      const paPL = !cfg.usePAFilter || gt(b.close, b.open);
      const earlyBearDiv = !cfg.useEarlyDivFilter || isNaN(v.lastPhCvd) || lt(cvd, v.lastPhCvd);
      const earlyBullDiv = !cfg.useEarlyDivFilter || isNaN(v.lastPlCvd) || gt(cvd, v.lastPlCvd);
      if (cfg.showPreAlert && isPotentialPHRaw && paPH && earlyBearDiv) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "xcross", color: preHighColor, size: "tiny" });
      }
      if (cfg.showPreAlert && isPotentialPLRaw && paPL && earlyBullDiv) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "xcross", color: preLowColor, size: "tiny" });
      }
      let isBearExhaustion = false;
      let isBullExhaustion = false;
      if (!isNaN(ph)) {
        const hP = bars[i - lb].high;
        const cP = s.cvd[i - lb];
        const hasPrev = !isNaN(v.lastPhPrice) && !isNaN(v.lastPhCvd);
        const c1 = hasPrev && gt(hP, v.lastPhPrice) && lt(cP, v.lastPhCvd);
        const c2 = hasPrev && lt(hP, v.lastPhPrice) && gt(cP, v.lastPhCvd);
        if (c1 || c2)
          isBearExhaustion = true;
        v.lastPhPrice = hP;
        v.lastPhCvd = cP;
      }
      if (!isNaN(pl)) {
        const lP = bars[i - lb].low;
        const cP = s.cvd[i - lb];
        const hasPrev = !isNaN(v.lastPlPrice) && !isNaN(v.lastPlCvd);
        const c3 = hasPrev && lt(lP, v.lastPlPrice) && gt(cP, v.lastPlCvd);
        const c4 = hasPrev && gt(lP, v.lastPlPrice) && lt(cP, v.lastPlCvd);
        if (c3 || c4)
          isBullExhaustion = true;
        v.lastPlPrice = lP;
        v.lastPlCvd = cP;
      }
      if (isBullExhaustion) {
        s.markers.push({ time: bars[i - lb].time, position: "belowBar", shape: "triangleUp", color: color.green, size: "small" });
      }
      if (isBearExhaustion) {
        s.markers.push({ time: bars[i - lb].time, position: "aboveBar", shape: "triangleDown", color: color.red, size: "small" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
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
var CvdReversalDivergence = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CvdReversalDivergence,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
