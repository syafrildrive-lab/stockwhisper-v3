import {
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  PivotStep,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/obv-gizmo.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  choice: "VWMA",
  cumOBV: true,
  fast: false,
  smaFast: 20,
  smaSlow: 30,
  irr: false,
  plotBull: true,
  plotBear: true,
  lbR: 5,
  lbL: 5,
  rangeUpper: 60,
  rangeLower: 5
};
var DIV_GROUP = "Irregulatorries / Divergences";
var inputConfig = [
  { id: "choice", type: "string", title: "Ma type", defval: "VWMA", options: ["SMA", "EMA", "VWMA", "WMA"] },
  { id: "cumOBV", type: "bool", title: "Delta volume", defval: true },
  { id: "fast", type: "bool", title: "Smoothed OBV", defval: false },
  { id: "smaFast", type: "int", title: "Smoothed OBV length", defval: 20 },
  { id: "smaSlow", type: "int", title: "Ma conversion", defval: 30 },
  { id: "irr", type: "bool", title: "irregulatorries", defval: false, group: DIV_GROUP },
  { id: "plotBull", type: "bool", title: "Plot Bullish divergence", defval: true },
  { id: "plotBear", type: "bool", title: "Plot Bearish divergence", defval: true },
  { id: "lbR", type: "int", title: "Pivot Lookback Right", defval: 5, group: DIV_GROUP },
  { id: "lbL", type: "int", title: "Pivot Lookback Left", defval: 5, group: DIV_GROUP },
  { id: "rangeUpper", type: "int", title: "Max Lookback Range", defval: 60, group: DIV_GROUP },
  { id: "rangeLower", type: "int", title: "Min Lookback Range", defval: 5, group: DIV_GROUP }
];
var BULL_COL = String(color.new("#00ff00", 0));
var BEAR_COL = String(color.new("#ff0000", 0));
var NONE_COL = String(color.new("#ff00ee", 100));
var DOUBLE_BUY_COL = "#00ff00";
var DOUBLE_SELL_COL = "#ff0000";
var plotConfig = [
  { id: "plot0", title: "OBV", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "signal", color: color.yellow, lineWidth: 1 },
  { id: "plot2", title: "Regular Bullish", color: BULL_COL, lineWidth: 1, display: "pane" },
  { id: "plot3", title: "Regular Bearish", color: BEAR_COL, lineWidth: 1, display: "pane" }
];
var metadata = {
  title: "OBV (Delta or regular)",
  shortTitle: "OBV (Delta or regular)",
  overlay: false,
  format: "volume"
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
function maStep(choice, length) {
  switch (choice) {
    case "SMA": {
      const m = new WindowSma(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "EMA": {
      const m = taStep.ema(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "VWMA": {
      const num = new WindowSma(length);
      const den = new WindowSma(length);
      return {
        step: (v, vol) => {
          const a = num.step(v * vol);
          const d = den.step(vol);
          return d === 0 || Number.isNaN(d) ? NaN : a / d;
        },
        commit: () => {
          num.commit();
          den.commit();
        }
      };
    }
    default: {
      const m = taStep.wma();
      return { step: (v) => m.step(v, length), commit: () => m.commit() };
    }
  }
}
var pushed = (h, v) => h.length < 2 ? [...h, v] : [h[1], v];
var second = (h) => h.length === 2 ? h[0] : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { lbL, lbR, rangeLower, rangeUpper } = cfg;
  return {
    init() {
      const cum = taStep.cum();
      const change = taStep.change();
      const fastMa = cfg.fast ? maStep(cfg.choice, cfg.smaFast) : null;
      const slowMa = maStep(cfg.choice, cfg.smaSlow);
      const pl = new PivotStep(lbL, lbR, false);
      const ph = new PivotStep(lbL, lbR, true);
      const s = {
        cum,
        change,
        fastMa,
        slowMa,
        pl,
        ph,
        obv: [],
        plFound: [],
        phFound: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        steps: [cum, change, ...fastMa ? [fastMa] : [], slowMa, pl, ph],
        vars: { plObv: [], plClose: [], phObv: [], phClose: [], plSince: NaN, phSince: NaN },
        lists: [],
        series: []
      };
      s.series = [s.obv, s.plFound, s.phFound, s.plot0, s.plot1, s.plot2, s.plot3];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const vol = b.volume ?? NaN;
      const buyVolume = eq(b.high, b.low) ? 0 : vol * (b.close - b.low) / (b.high - b.low);
      const sellVolume = eq(b.high, b.low) ? 0 : vol * (b.high - b.close) / (b.high - b.low);
      const change = s.change.step(b.close);
      const obvChoice = s.cum.step(cfg.cumOBV ? buyVolume - sellVolume : Math.sign(change) * vol);
      const obv = s.fastMa ? s.fastMa.step(obvChoice, vol) : obvChoice;
      s.obv[i] = obv;
      const smaObv = s.slowMa.step(cfg.choice === "VWMA" || cfg.choice === "WMA" ? obvChoice : obv, vol);
      const closePrev = i > 0 ? bars[i - 1].close : NaN;
      const doubleBuy = cfg.irr && gt(buyVolume, sellVolume * 2) && lt(b.close, closePrev);
      const doubleSell = cfg.irr && gt(sellVolume, buyVolume * 2) && ge(b.close, closePrev);
      s.plot0[i] = { time: b.time, value: obv, color: doubleBuy ? DOUBLE_BUY_COL : doubleSell ? DOUBLE_SELL_COL : color.blue };
      s.plot1[i] = { time: b.time, value: smaObv, color: gt(obv, smaObv) ? color.yellow : color.red };
      const plFound = !isNaN(s.pl.step(i, obv));
      const phFound = !isNaN(s.ph.step(i, obv));
      s.plFound[i] = plFound;
      s.phFound[i] = phFound;
      const o = i - lbR >= 0 ? s.obv[i - lbR] : NaN;
      const c = i - lbR >= 0 ? bars[i - lbR].close : NaN;
      const v = s.vars;
      const plPrev = i > 0 && s.plFound[i - 1];
      v.plSince = plPrev ? 0 : isNaN(v.plSince) ? NaN : v.plSince + 1;
      const inRangePl = rangeLower <= v.plSince && v.plSince <= rangeUpper;
      if (plFound) {
        v.plObv = pushed(v.plObv, o);
        v.plClose = pushed(v.plClose, c);
      }
      const obvHL = ge(o, second(v.plObv)) && inRangePl;
      const priceLL = lt(c, second(v.plClose));
      const bullCond = cfg.plotBull && priceLL && obvHL && plFound;
      const phPrev = i > 0 && s.phFound[i - 1];
      v.phSince = phPrev ? 0 : isNaN(v.phSince) ? NaN : v.phSince + 1;
      const inRangePh = rangeLower <= v.phSince && v.phSince <= rangeUpper;
      if (phFound) {
        v.phObv = pushed(v.phObv, o);
        v.phClose = pushed(v.phClose, c);
      }
      const obvLH = le(o, second(v.phObv)) && inRangePh;
      const priceHH = gt(c, second(v.phClose));
      const bearCond = cfg.plotBear && priceHH && obvLH && phFound;
      if (i - lbR < 0)
        return;
      const time = barTime(bars, i - lbR);
      s.plot2[i - lbR] = { time, value: plFound ? o : NaN, color: bullCond ? BULL_COL : NONE_COL };
      s.plot3[i - lbR] = { time, value: phFound ? o : NaN, color: bearCond ? BEAR_COL : NONE_COL };
    },
    result(s, bars) {
      const m = Math.max(0, bars.length - lbR);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, format: metadata.format },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(0, m), plot3: s.plot3.slice(0, m) }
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
var ObvGizmo = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ObvGizmo,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
