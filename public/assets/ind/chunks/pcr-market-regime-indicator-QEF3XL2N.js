import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pcr-market-regime-indicator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  pcrLen: 80,
  holdBars: 1,
  zone: 1,
  smoothLen: 3,
  showEMA: true,
  emaLen: 10,
  show100: true,
  show70: true,
  show0: true,
  showNeg70: true,
  showNeg100: true
};
var inputConfig = [
  { id: "pcrLen", type: "int", title: "PCR Length", defval: 80 },
  { id: "holdBars", type: "int", title: "Min Hold Bars", defval: 1 },
  { id: "zone", type: "float", title: "Neutral Zone (+/- around 0)", defval: 1 },
  { id: "smoothLen", type: "int", title: "Smoothing", defval: 3 },
  { id: "showEMA", type: "bool", title: "Show EMA", defval: true },
  { id: "emaLen", type: "int", title: "EMA Length", defval: 10 },
  { id: "show100", type: "bool", title: "Show 100", defval: true },
  { id: "show70", type: "bool", title: "Show 70", defval: true },
  { id: "show0", type: "bool", title: "Show 0", defval: true },
  { id: "showNeg70", type: "bool", title: "Show -70", defval: true },
  { id: "showNeg100", type: "bool", title: "Show -100", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "PCR", color: color.lime, lineWidth: 2 },
  { id: "plot1", title: "PCR EMA", color: color.purple, lineWidth: 2 }
];
var metadata = {
  title: "PCR Market Regime Indicator",
  shortTitle: "PCR Market Regime Indicator",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.pcrLen;
  const bgUp = String(color.new(color.green, 85));
  const bgDown = String(color.new(color.red, 85));
  const bgFlat = String(color.new(color.gray, 85));
  return {
    init() {
      const s = {
        hh: new WindowExtreme(false, len),
        ll: new WindowExtreme(true, len),
        pcr: taStep.ema(cfg.smoothLen),
        pcrEma: taStep.ema(cfg.emaLen),
        sinceNotAbove: taStep.barssince(),
        sinceNotBelow: taStep.barssince(),
        plot0: [],
        plot1: [],
        bgColors: [],
        steps: [],
        vars: { regime: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.hh, s.ll, s.pcr, s.pcrEma, s.sinceNotAbove, s.sinceNotBelow];
      s.series = [s.plot0, s.plot1, s.bgColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const hh = s.hh.step(b.high);
      const ll = s.ll.step(b.low);
      const c = i >= len ? b.close - bars[i - len].close : NaN;
      const r = hh - ll;
      const raw = !isNaN(r) && Math.abs(r) > EPS ? c / r * 100 : 0;
      const pcr = s.pcr.step(raw);
      const pcrEma = s.pcrEma.step(pcr);
      const above = gt(pcr, cfg.zone);
      const below = lt(pcr, -cfg.zone);
      const sinceNotAbove = s.sinceNotAbove.step(above ? 0 : 1);
      const sinceNotBelow = s.sinceNotBelow.step(below ? 0 : 1);
      const neutral = !above && !below;
      const v = s.vars;
      if (above && sinceNotAbove >= cfg.holdBars)
        v.regime = 1;
      else if (below && sinceNotBelow >= cfg.holdBars)
        v.regime = -1;
      else if (neutral)
        v.regime = 0;
      s.bgColors[i] = { time, color: v.regime === 1 ? bgUp : v.regime === -1 ? bgDown : bgFlat };
      s.plot0[i] = { time, value: pcr, color: gt(pcr, 0) ? color.lime : color.red };
      s.plot1[i] = { time, value: cfg.showEMA ? pcrEma : NaN, color: color.purple };
    },
    result(s) {
      const hlines = [];
      const level = (show, value, title, c) => {
        if (show)
          hlines.push({ value, options: { title, color: c, linestyle: "dashed" } });
      };
      level(cfg.show100, 100, "100", color.blue);
      level(cfg.show70, 70, "70", color.green);
      level(cfg.show0, 0, "0", String(color.rgb(251, 251, 253)));
      level(cfg.showNeg70, -70, "-70", color.red);
      level(cfg.showNeg100, -100, "-100", color.maroon);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines,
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
var PcrMarketRegimeIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PcrMarketRegimeIndicator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
