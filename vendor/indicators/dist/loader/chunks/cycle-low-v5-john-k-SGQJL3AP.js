import {
  WindowExtreme,
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cycle-low-v5-john-k.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  lenRsi: 14,
  rsiOs: 33,
  lenStoch: 14,
  stochK: 3,
  stochD: 3,
  stochOs: 20,
  oneBarTolerance: true,
  requirePrevOS: true,
  strictMode: false,
  scoreThreshold: 3,
  useAnchor: false,
  anchorTime: 17356896e5,
  useManualAnchorPrice: false,
  anchorPriceManual: 0,
  anchorMult: 1,
  anchorTol: 0.02,
  plotLabels: true,
  showBg: true
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "lenRsi", type: "int", title: "RSI Length", defval: 14, min: 2 },
  { id: "rsiOs", type: "float", title: "RSI Oversold (0\u2013100)", defval: 33, min: 5, max: 60 },
  { id: "lenStoch", type: "int", title: "StochRSI Length", defval: 14, min: 2 },
  { id: "stochK", type: "int", title: "Stoch %K Smoothing", defval: 3, min: 1 },
  { id: "stochD", type: "int", title: "Stoch %D Smoothing", defval: 3, min: 1 },
  { id: "stochOs", type: "float", title: "StochRSI Oversold (0\u2013100)", defval: 20, min: 1, max: 50 },
  { id: "oneBarTolerance", type: "bool", title: "Allow RSI & Stoch crosses within 1 bar?", defval: true },
  { id: "requirePrevOS", type: "bool", title: "Require prior oversold on RSI or Stoch?", defval: true },
  { id: "strictMode", type: "bool", title: "Strict Mode (RSI<rsi_os & Stoch<stoch_os on previous bar)", defval: false },
  { id: "scoreThreshold", type: "int", title: "Score threshold (0\u20134)", defval: 3, min: 0, max: 4 },
  { id: "useAnchor", type: "bool", title: "Use Cycle Anchor Level?", defval: false },
  { id: "anchorTime", type: "time", title: "Anchor Candle Time (UTC)", defval: 17356896e5 },
  { id: "useManualAnchorPrice", type: "bool", title: "Use Manual Anchor Price?", defval: false },
  { id: "anchorPriceManual", type: "float", title: "Manual Anchor Price", defval: 0, step: 1e-4 },
  { id: "anchorMult", type: "float", title: "Anchor Range Multiplier", defval: 1, step: 1e-3 },
  { id: "anchorTol", type: "float", title: "Anchor proximity tolerance (fraction)", defval: 0.02, min: 0, max: 1, step: 1e-3 },
  { id: "plotLabels", type: "bool", title: "Plot signal markers?", defval: true },
  { id: "showBg", type: "bool", title: "Background highlight?", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Anchor Projection", color: color.gray, lineWidth: 1 }
];
var metadata = {
  title: "Cycle Low (RSI + StochRSI) \u2013 v1.1 (Strict + Score, Overlay)",
  shortTitle: "Cycle Low (RSI + StochRSI) \u2013 v1.1 (Strict + Score, Overlay)",
  overlay: true
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        rsiStep: taStep.rsi(cfg.lenRsi),
        ll: new WindowExtreme(true, cfg.lenStoch),
        hh: new WindowExtreme(false, cfg.lenStoch),
        kSma: new WindowSma(cfg.stochK),
        dSma: new WindowSma(cfg.stochD),
        rsiCross: taStep.crossover(),
        stCross: taStep.crossover(),
        rsi: [],
        k: [],
        d: [],
        plot0: [],
        markers: [],
        flags: [],
        times: [],
        steps: [],
        vars: { barsRsi: NaN, barsSt: NaN, anchorPriceDetected: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.rsiStep, s.ll, s.hh, s.kSma, s.dSma, s.rsiCross, s.stCross];
      s.lists = [s.markers, s.times];
      s.series = [s.rsi, s.k, s.d, s.plot0, s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const r = s.rsiStep.step(value(b));
      s.rsi[i] = r;
      const ll = s.ll.step(r);
      const hh = s.hh.step(r);
      const stochRaw = eq(hh, ll) ? 50 : (r - ll) / (hh - ll) * 100;
      const k = s.kSma.step(stochRaw);
      const d = s.dSma.step(k);
      s.k[i] = k;
      s.d[i] = d;
      const rsiCrossUp = s.rsiCross.step(r, cfg.rsiOs);
      const stCrossUp = s.stCross.step(k, d);
      if (rsiCrossUp)
        v.barsRsi = 0;
      else if (!isNaN(v.barsRsi))
        v.barsRsi++;
      if (stCrossUp)
        v.barsSt = 0;
      else if (!isNaN(v.barsSt))
        v.barsSt++;
      const nzRsi = isNaN(v.barsRsi) ? 1e6 : v.barsRsi;
      const nzSt = isNaN(v.barsSt) ? 1e6 : v.barsSt;
      const crossOk = cfg.oneBarTolerance ? nzRsi <= 1 && nzSt <= 1 : nzRsi === 0 && nzSt === 0;
      const rsiPrevOs = i > 0 && lt(s.rsi[i - 1], cfg.rsiOs);
      const stPrevOs = i > 0 && lt(Math.min(s.k[i - 1], s.d[i - 1]), cfg.stochOs);
      const prevOk = cfg.requirePrevOS ? rsiPrevOs || stPrevOs : true;
      const strictOk = rsiPrevOs && stPrevOs;
      const score = (rsiCrossUp ? 1 : 0) + (stCrossUp ? 1 : 0) + (rsiPrevOs ? 1 : 0) + (stPrevOs ? 1 : 0);
      const oscOk = crossOk && (cfg.strictMode ? strictOk : prevOk) && score >= cfg.scoreThreshold;
      if (b.time * 1e3 === cfg.anchorTime)
        v.anchorPriceDetected = b.close;
      const finalAnchorPrice = cfg.useManualAnchorPrice ? cfg.anchorPriceManual : v.anchorPriceDetected;
      let projLevel = NaN;
      if (cfg.useAnchor && !isNaN(finalAnchorPrice))
        projLevel = finalAnchorPrice * cfg.anchorMult;
      const nearAnchor = cfg.useAnchor ? !isNaN(projLevel) && !eq(projLevel, 0) && le(Math.abs(b.close - projLevel) / Math.abs(projLevel), cfg.anchorTol) : true;
      const cycleLow = oscOk && nearAnchor;
      s.flags[i] = cycleLow;
      if (cycleLow)
        s.times.push(b.time);
      if (cfg.plotLabels && cycleLow) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: color.lime, size: "small", text: "CL", textColor: "#2962FF" });
      }
      s.plot0[i] = { time: b.time, value: cfg.useAnchor && !isNaN(projLevel) ? projLevel : NaN, color: color.gray };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        markers: s.markers.slice(),
        // alertcondition(cycleLow, "Cycle Low", "Cycle Low on {{ticker}} {{interval}}")
        alerts: liveAlertStates(alertConditions, [s.times], [n > 0 && s.flags[n - 1]])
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
var alertConditions = [
  { id: "alert0", title: "Cycle Low", message: "Cycle Low on {{ticker}} {{interval}}" }
];
var CycleLowRsiStochRsi = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  CycleLowRsiStochRsi,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
