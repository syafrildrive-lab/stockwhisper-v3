import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/readyfor401ks-just-tell-me-when.ts
import { taStep, color } from "oakscriptjs";
var MA_TYPES = ["EMA", "DEMA", "TEMA", "HMA", "JMA", "SMA", "VAMA", "WMA"];
var defaultInputs = {
  showBaseline: true,
  showAtr: false,
  showColorBar: true,
  atrLength: 14,
  atrMult: 1,
  smoothing: "WMA",
  maType: "JMA",
  length: 30,
  ssl2Type: "JMA",
  length2: 5,
  ssl3Type: "JMA",
  length3: 8,
  src: "close",
  jurikPhase: 20,
  jurikPower: 2,
  volatilityLookback: 6,
  useTrueRange: true,
  multy: 0.2,
  atrCrit: 0.9
};
var inputConfig = [
  { id: "showBaseline", type: "bool", title: "Show Trend Power?", defval: true },
  { id: "showAtr", type: "bool", title: "Show ATR?", defval: false },
  { id: "showColorBar", type: "bool", title: "Color Bars based off Trend?", defval: true },
  { id: "atrLength", type: "int", title: "ATR Period:", defval: 14 },
  { id: "atrMult", type: "float", title: "ATR Multi:", defval: 1, step: 0.1 },
  { id: "smoothing", type: "string", title: "ATR Smoothing:", defval: "WMA", options: ["RMA", "SMA", "EMA", "WMA"] },
  { id: "maType", type: "string", title: "Trend Power based off of:", defval: "JMA", options: MA_TYPES },
  { id: "length", type: "int", title: "Trend Power Period:", defval: 30 },
  { id: "ssl2Type", type: "string", title: "Continuation Type:", defval: "JMA", options: MA_TYPES },
  { id: "length2", type: "int", title: "Continuation Length:", defval: 5 },
  { id: "ssl3Type", type: "string", title: "Calculate Exit of what MA?:", defval: "JMA", options: MA_TYPES },
  { id: "length3", type: "int", title: "Calculate Exit off what Period?", defval: 8 },
  { id: "src", type: "source", title: "Source of Exit Calculation:", defval: "close" },
  { id: "jurikPhase", type: "int", title: "JMA Phase *APPLIES TO JMA ONLY", defval: 20 },
  { id: "jurikPower", type: "int", title: "JMA Power *APPLIES TO JMA ONLY", defval: 2 },
  { id: "volatilityLookback", type: "int", title: "Volatility Lookback Period *APPLIES TO VAMA ONLY", defval: 6 },
  { id: "useTrueRange", type: "bool", title: "Use True Range for Channel?", defval: true },
  { id: "multy", type: "float", title: "Base Channel Multiplier", defval: 0.2, step: 0.05 },
  { id: "atrCrit", type: "float", title: "ATR Continuation Criteria", defval: 0.9, step: 0.1 }
];
var AQUA = String(color.new("#00ffbd", 0));
var RED = String(color.new("#ff0000", 0));
var YELLOW = String(color.new("#ffeb3b", 0));
var ATR_COL = String(color.rgb(0, 255, 0, 70));
var plotConfig = [
  { id: "plot0", title: "MA Baseline", color: color.gray, lineWidth: 4 },
  { id: "plot1", title: "Upper Channel Edge", color: color.gray, lineWidth: 1 },
  { id: "plot2", title: "Lower Channel Edge", color: color.gray, lineWidth: 1 },
  { id: "plot3", title: "Trend Continuation", color: color.white, lineWidth: 2, style: "circles" },
  { id: "plot4", title: "ATR High Color", color: ATR_COL, lineWidth: 1 },
  { id: "plot5", title: "ATR Low Color", color: ATR_COL, lineWidth: 1 }
];
var metadata = {
  title: "ReadyFor401ks Just Tell Me When!",
  shortTitle: "ReadyFor401k JTMW!",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var JmaStep = class {
  constructor(alpha, beta, phaseRatio) {
    this.alpha = alpha;
    this.beta = beta;
    this.phaseRatio = phaseRatio;
  }
  e0 = NaN;
  e1 = NaN;
  e2 = NaN;
  jma = NaN;
  next = null;
  step(s) {
    const { alpha, beta, phaseRatio } = this;
    const nz = (v) => isNaN(v) ? 0 : v;
    const e0 = (1 - alpha) * s + alpha * nz(this.e0);
    const e1 = (s - e0) * (1 - beta) + beta * nz(this.e1);
    const e2 = (e0 + phaseRatio * e1 - nz(this.jma)) * Math.pow(1 - alpha, 2) + Math.pow(alpha, 2) * nz(this.e2);
    const jma = e2 + nz(this.jma);
    this.next = [e0, e1, e2, jma];
    return jma;
  }
  commit() {
    if (this.next)
      [this.e0, this.e1, this.e2, this.jma] = this.next;
    this.next = null;
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const srcValue = barSource(cfg.src);
  const num = (v) => Number.isFinite(v) ? v : NaN;
  const maStep = (type, length, steps) => {
    const add = (m) => {
      steps.push(m);
      return m;
    };
    switch (type) {
      case "SMA": {
        const m = add(taStep.sma());
        return { step: (v) => m.step(v, length) };
      }
      case "EMA": {
        const m = add(taStep.ema(length));
        return { step: (v) => m.step(v) };
      }
      case "DEMA": {
        const e = add(taStep.ema(length));
        const ee = add(taStep.ema(length));
        return { step: (v) => {
          const x = e.step(v);
          return 2 * x - ee.step(x);
        } };
      }
      case "TEMA": {
        const e = add(taStep.ema(length));
        const e2 = add(taStep.ema(length));
        const e2b = add(taStep.ema(length));
        const e3 = add(taStep.ema(length));
        return { step: (v) => {
          const x = e.step(v);
          const y = e2.step(x);
          return 3 * (x - y) + e3.step(e2b.step(x));
        } };
      }
      case "WMA": {
        const m = add(taStep.wma());
        return { step: (v) => m.step(v, length) };
      }
      case "VAMA": {
        const mid = add(taStep.ema(length));
        const up = add(taStep.highest());
        const down = add(taStep.lowest());
        return {
          step: (v) => {
            const m = mid.step(v);
            const dev = v - m;
            return m + (up.step(dev, cfg.volatilityLookback) + down.step(dev, cfg.volatilityLookback)) / 2;
          }
        };
      }
      case "HMA": {
        const half = add(taStep.wma());
        const full = add(taStep.wma());
        const out = add(taStep.wma());
        return {
          step: (v) => out.step(2 * half.step(v, Math.trunc(length / 2)) - full.step(v, length), Math.round(Math.sqrt(length)))
        };
      }
      case "JMA":
      default: {
        const jp = cfg.jurikPhase;
        const phaseRatio = jp < -100 ? 0.5 : jp > 100 ? 2.5 : jp / 100 + 1.5;
        const beta = 0.45 * (length - 1) / (0.45 * (length - 1) + 2);
        const alpha = Math.pow(beta, cfg.jurikPower);
        const m = add(new JmaStep(alpha, beta, phaseRatio));
        return { step: (v) => m.step(v) };
      }
    }
  };
  let atrMa;
  let trTrue;
  let trFalse;
  let rangema;
  let bbmcMa;
  let keltMa;
  let maHighMa;
  let maLowMa;
  let exitHighMa;
  let exitLowMa;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const steps = [];
      trTrue = taStep.tr(true);
      steps.push(trTrue);
      if (cfg.smoothing === "RMA") {
        const m = taStep.rma(cfg.atrLength);
        steps.push(m);
        atrMa = { step: (v) => m.step(v) };
      } else if (cfg.smoothing === "SMA") {
        const m = taStep.sma();
        steps.push(m);
        atrMa = { step: (v) => m.step(v, cfg.atrLength) };
      } else if (cfg.smoothing === "EMA") {
        const m = taStep.ema(cfg.atrLength);
        steps.push(m);
        atrMa = { step: (v) => m.step(v) };
      } else {
        const m = taStep.wma();
        steps.push(m);
        atrMa = { step: (v) => m.step(v, cfg.atrLength) };
      }
      bbmcMa = maStep(cfg.maType, cfg.length, steps);
      keltMa = maStep(cfg.maType, cfg.length, steps);
      trFalse = taStep.tr(false);
      rangema = taStep.ema(cfg.length);
      steps.push(trFalse, rangema);
      maHighMa = maStep(cfg.ssl2Type, cfg.length2, steps);
      maLowMa = maStep(cfg.ssl2Type, cfg.length2, steps);
      exitHighMa = maStep(cfg.ssl3Type, cfg.length3, steps);
      exitLowMa = maStep(cfg.ssl3Type, cfg.length3, steps);
      const s = {
        plots: Array.from({ length: 6 }, () => []),
        fillColors: [],
        markers: [],
        arrows: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps,
        vars: { hlv2: NaN, hlvExit: NaN, prevC: NaN, prevX: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.arrows, s.barColors, ...s.times];
      s.series = [...s.plots, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const c = b.close;
      const v = s.vars;
      const atrSlen = atrMa.step(trTrue.step(b.high, b.low, b.close));
      const upperBand = c + atrSlen * cfg.atrMult;
      const lowerBand = c - atrSlen * cfg.atrMult;
      const BBMC = bbmcMa.step(c);
      const keltma = keltMa.step(srcValue(b));
      const rangeVal = cfg.useTrueRange ? trFalse.step(b.high, b.low, b.close) : b.high - b.low;
      const rm = rangema.step(rangeVal);
      const upperk = keltma + rm * cfg.multy;
      const lowerk = keltma - rm * cfg.multy;
      const maHigh = maHighMa.step(b.high);
      const maLow = maLowMa.step(b.low);
      const exitHigh = exitHighMa.step(b.high);
      const exitLow = exitLowMa.step(b.low);
      v.hlv2 = gt(c, maHigh) ? 1 : lt(c, maLow) ? -1 : isNaN(v.hlv2) ? 0 : v.hlv2;
      const s2 = v.hlv2 < 0 ? maHigh : maLow;
      v.hlvExit = gt(c, exitHigh) ? 1 : lt(c, exitLow) ? -1 : isNaN(v.hlvExit) ? 0 : v.hlvExit;
      const x = v.hlvExit < 0 ? exitHigh : exitLow;
      const atrViolation = gt(Math.abs(c - b.open), atrSlen);
      const inRange = gt(upperBand, BBMC) && lt(lowerBand, BBMC);
      if (atrViolation && inRange) {
        s.markers.push({ time: t, position: "top", shape: "cross", color: String(color.new(color.white, 0)), size: "small", id: "shape0" });
      }
      let crossLong = false;
      let crossShort = false;
      if (!isNaN(c) && !isNaN(x)) {
        if (!isNaN(v.prevC) && !isNaN(v.prevX)) {
          crossLong = c > x && v.prevC <= v.prevX;
          crossShort = x > c && v.prevX <= v.prevC;
        }
        v.prevC = c;
        v.prevX = x;
      }
      if (crossLong)
        s.arrows.push({ time: t, id: "arrow0", value: 1, color: YELLOW });
      else if (crossShort)
        s.arrows.push({ time: t, id: "arrow0", value: -1, color: YELLOW });
      s.flags[0][i] = crossLong;
      s.flags[1][i] = crossShort;
      if (crossLong)
        s.times[0].push(t);
      if (crossShort)
        s.times[1].push(t);
      const colorBar = gt(c, upperk) ? AQUA : lt(c, lowerk) ? RED : color.gray;
      const p = s.plots;
      p[0][i] = { time: t, value: cfg.showBaseline ? num(BBMC) : NaN, color: colorBar };
      if (cfg.showColorBar)
        s.barColors.push({ time: t, color: colorBar });
      p[1][i] = { time: t, value: cfg.showBaseline ? num(upperk) : NaN, color: colorBar };
      p[2][i] = { time: t, value: cfg.showBaseline ? num(lowerk) : NaN, color: colorBar };
      s.fillColors[i] = colorBar;
      const buyInatr = lt(c - atrSlen * cfg.atrCrit, s2);
      const sellInatr = gt(c + atrSlen * cfg.atrCrit, s2);
      const sellCont = lt(c, BBMC) && lt(c, s2);
      const buyCont = gt(c, BBMC) && gt(c, s2);
      const atrFill = buyInatr && buyCont ? String(color.rgb(0, 255, 0)) : sellInatr && sellCont ? String(color.rgb(144, 0, 255)) : color.white;
      p[3][i] = { time: t, value: num(s2), color: atrFill };
      p[4][i] = { time: t, value: cfg.showAtr ? num(upperBand) : NaN, color: ATR_COL };
      p[5][i] = { time: t, value: cfg.showAtr ? num(lowerBand) : NaN, color: ATR_COL };
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        // fill(up_channel, low_channel, color = color_bar)
        fills: [{ plot1: "plot1", plot2: "plot2", colors: s.fillColors.slice() }],
        markers: s.markers.slice(),
        arrows: s.arrows.slice(),
        barColors: s.barColors.slice(),
        // alertcondition(ta.crossover(close, sslExit), ...) / alertcondition(ta.crossover(sslExit, close), ...)
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
  { id: "alert0", title: "Buy Long or Sell Short", message: "In Long or Out Short." },
  { id: "alert1", title: "Sell Long or Buy Short", message: "Out Long or In Short." }
];
var Readyfor401ksJustTellMeWhen = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  Readyfor401ksJustTellMeWhen,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
