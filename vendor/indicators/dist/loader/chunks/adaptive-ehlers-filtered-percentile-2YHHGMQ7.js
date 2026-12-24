import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/adaptive-ehlers-filtered-percentile.ts
import { ta, taStep, Series, color } from "oakscriptjs";
var defaultInputs = {
  maSrc: "close",
  maMin: 3,
  maMax: 30,
  volLen: 9,
  ehlersLength: 9,
  ehlersMomentum: 15,
  percentileLen: 50,
  percentileLevel: 75,
  upperMult: 0.7,
  lowerMult: 0.7,
  showMA: true,
  showBands: true,
  showFill: true,
  showSignals: true,
  colorBars: true,
  longColor: "rgb(57, 255, 20)",
  shortColor: "rgb(138, 43, 226)"
};
var inputConfig = [
  { id: "maSrc", type: "source", title: "Source", defval: "close" },
  { id: "maMin", type: "int", title: "Minimum MA Period", defval: 3, min: 1 },
  { id: "maMax", type: "int", title: "Maximum MA Period", defval: 30, min: 2 },
  { id: "volLen", type: "int", title: "Volatility Period", defval: 9, min: 2 },
  { id: "ehlersLength", type: "int", title: "Filter Length", defval: 9, min: 2 },
  { id: "ehlersMomentum", type: "int", title: "Momentum Length", defval: 15, min: 1 },
  { id: "percentileLen", type: "int", title: "Percentile Length", defval: 50, min: 2 },
  { id: "percentileLevel", type: "float", title: "Percentile Level", defval: 75, min: 1, max: 99, step: 1 },
  { id: "upperMult", type: "float", title: "Upper Band Multiplier", defval: 0.7, min: 0.1, step: 0.1 },
  { id: "lowerMult", type: "float", title: "Lower Band Multiplier", defval: 0.7, min: 0.1, step: 0.1 },
  { id: "showMA", type: "bool", title: "Show Adaptive Filter", defval: true },
  { id: "showBands", type: "bool", title: "Show Percentile Bands", defval: true },
  { id: "showFill", type: "bool", title: "Show Band Fill", defval: true },
  { id: "showSignals", type: "bool", title: "Show Signals", defval: true },
  { id: "colorBars", type: "bool", title: "Color Bars", defval: true },
  { id: "longColor", type: "color", title: "Bullish Color", defval: "rgb(57, 255, 20)" },
  { id: "shortColor", type: "color", title: "Bearish Color", defval: "rgb(138, 43, 226)" }
];
var plotConfig = [
  { id: "plot0", title: "Adaptive Ehlers Filter", color: "rgb(138, 43, 226)", lineWidth: 2 },
  { id: "plot1", title: "Upper Percentile Band", color: String(color.new("rgb(57, 255, 20)", 35)), lineWidth: 1 },
  { id: "plot2", title: "Lower Percentile Band", color: String(color.new("rgb(138, 43, 226)", 35)), lineWidth: 1 }
];
var metadata = {
  title: "Adaptive Ehlers Filtered Percentile",
  shortTitle: "Adaptive Ehlers Filtered Percentile",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var PercentileNearestRankStep = class {
  constructor(length, percentage) {
    this.length = length;
    checkPositiveLength(length);
    this.rank = Math.min(length, Math.max(1, Math.ceil(percentage / 100 * length)));
  }
  values = [];
  bars = [];
  rank;
  /** The uncommitted step: insert index, removed index (-1: none) and the removed value / bar */
  applied = false;
  inserted = 0;
  removed = -1;
  removedValue = NaN;
  removedBar = 0;
  step(i, v) {
    const { values, bars } = this;
    if (this.applied) {
      if (this.removed >= 0) {
        values.splice(this.removed, 0, this.removedValue);
        bars.splice(this.removed, 0, this.removedBar);
      }
      values.splice(this.inserted, 1);
      bars.splice(this.inserted, 1);
    }
    let k = 0;
    while (k < values.length && !(values[k] >= v))
      k++;
    values.splice(k, 0, v);
    bars.splice(k, 0, i);
    this.inserted = k;
    this.removed = -1;
    if (i >= this.length) {
      const old = bars.indexOf(i - this.length);
      this.removed = old;
      this.removedValue = values[old];
      this.removedBar = bars[old];
      values.splice(old, 1);
      bars.splice(old, 1);
    }
    this.applied = true;
    return i < this.length - 1 ? NaN : values[this.rank - 1];
  }
  commit() {
    this.applied = false;
  }
};
function checkPositiveLength(length) {
  if (!(length > 0))
    ta.percentile_nearest_rank(Series.fromArray([], []), length, 50);
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.maSrc);
  const upperCol = String(color.new(cfg.longColor, 35));
  const lowerCol = String(color.new(cfg.shortColor, 35));
  return {
    fullRunReason: () => isBarSource(cfg.maSrc) ? null : "source of another study",
    init() {
      const dev = taStep.stdev();
      const avg = taStep.sma();
      const fallback = taStep.sma();
      const pct = new PercentileNearestRankStep(cfg.percentileLen, cfg.percentileLevel);
      const s = {
        dev,
        avg,
        fallback,
        pct,
        src: [],
        adaptiveMA: [],
        sq: [],
        plot0: [],
        plot1: [],
        plot2: [],
        fillColors: [],
        markers: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [dev, avg, fallback, pct],
        vars: { SQ: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = [s.src, s.adaptiveMA, s.sq, s.plot0, s.plot1, s.plot2, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const src = value(b);
      s.src[i] = src;
      const deltaP = i > 0 ? src - s.src[i - 1] : NaN;
      const sd = s.dev.step(deltaP, cfg.volLen);
      const sAverage = s.avg.step(sd, cfg.volLen);
      const sMin = sAverage * 0.25;
      const sMax = sAverage * 1.75;
      const volRange = sMax - sMin;
      const adaptiveLength = gt(volRange, 0) ? le(sd, sMin) ? cfg.maMax : ge(sd, sMax) ? cfg.maMin : cfg.maMax - (cfg.maMax - cfg.maMin) * (sd - sMin) / volRange : cfg.maMax;
      const alpha = 2 / (adaptiveLength + 1);
      const prev = i > 0 ? s.adaptiveMA[i - 1] : NaN;
      const adaptiveMA = isNaN(prev) ? src : prev + alpha * (src - prev);
      s.adaptiveMA[i] = adaptiveMA;
      const ehlersFallback = s.fallback.step(adaptiveMA, cfg.ehlersLength);
      const am = s.adaptiveMA;
      const at = (j) => j >= 0 ? am[j] : NaN;
      let num = 0;
      let coefSum = 0;
      for (let k = 0; k <= cfg.ehlersLength - 1; k++) {
        const cur = at(i - k);
        const ref = at(i - k - cfg.ehlersMomentum);
        if (!isNaN(cur) && !isNaN(ref)) {
          const coefficient = Math.abs(cur - ref);
          num += coefficient * cur;
          coefSum += coefficient;
        }
      }
      const trendMA = gt(coefSum, 0) ? num / coefSum : ehlersFallback;
      const deviation = Math.abs(src - trendMA);
      const percentileDistance = s.pct.step(i, deviation);
      const upperBand = trendMA + percentileDistance * cfg.upperMult;
      const lowerBand = trendMA - percentileDistance * cfg.lowerMult;
      if (gt(src, upperBand))
        s.vars.SQ = 1;
      else if (lt(src, lowerBand))
        s.vars.SQ = -1;
      const sq = s.vars.SQ;
      s.sq[i] = sq;
      const col = sq === 1 ? cfg.longColor : cfg.shortColor;
      s.plot0[i] = { time: t, value: cfg.showMA ? trendMA : NaN, color: col };
      s.plot1[i] = { time: t, value: cfg.showBands ? upperBand : NaN, color: upperCol };
      s.plot2[i] = { time: t, value: cfg.showBands ? lowerBand : NaN, color: lowerCol };
      s.fillColors[i] = cfg.showFill ? String(color.new(col, 92)) : "transparent";
      const longSignal = sq === 1 && i > 0 && s.sq[i - 1] !== 1;
      const shortSignal = sq === -1 && i > 0 && s.sq[i - 1] !== -1;
      s.flags[0][i] = longSignal;
      s.flags[1][i] = shortSignal;
      if (longSignal)
        s.times[0].push(t);
      if (shortSignal)
        s.times[1].push(t);
      if (cfg.showSignals && longSignal) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "triangleUp",
          color: cfg.longColor,
          size: "small",
          text: "LONG",
          textColor: color.white
        });
      }
      if (cfg.showSignals && shortSignal) {
        s.markers.push({
          time: t,
          position: "aboveBar",
          shape: "triangleDown",
          color: cfg.shortColor,
          size: "small",
          text: "SHORT",
          textColor: color.white
        });
      }
      if (cfg.colorBars)
        s.barColors.push({ time: t, color: col });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        fills: [{
          plot1: "plot1",
          plot2: "plot2",
          options: { title: "Percentile Band Fill" },
          colors: s.fillColors.slice()
        }],
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        // alertcondition(longSignal, ...) / alertcondition(shortSignal, ...)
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
  { id: "alert0", title: "Long Signal", message: "Adaptive Ehlers Filtered Percentile Long Signal on {{ticker}}" },
  { id: "alert1", title: "Short Signal", message: "Adaptive Ehlers Filtered Percentile Short Signal on {{ticker}}" }
];
var AdaptiveEhlersFilteredPercentile = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  AdaptiveEhlersFilteredPercentile,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
