import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/directional-logistic-oscillator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  diLength: 14,
  meanLookback: 360,
  slope: 0.18,
  smoothLength: 3,
  oscScale: 2.5,
  oscSmoothLength: 7,
  buyColor: "#00ffaa",
  sellColor: "#ff0000",
  plotReversion: true,
  plotMeanReversion: true,
  plotMA: false,
  intrabar: true
};
var inputConfig = [
  { id: "diLength", type: "int", title: "DI Length", defval: 14, min: 1 },
  { id: "meanLookback", type: "int", title: "Mean Lookback", defval: 360 },
  { id: "slope", type: "float", title: "LR Slope (higher = steeper)", defval: 0.18, step: 0.02 },
  { id: "smoothLength", type: "int", title: "Probability Smoothing (EMA)", defval: 3, min: 1, max: 9 },
  { id: "oscScale", type: "float", title: "Oscillator Scale (pre-tanh)", defval: 2.5, step: 0.1 },
  { id: "oscSmoothLength", type: "int", title: "Oscillator Smoothing Length", defval: 7 },
  { id: "buyColor", type: "color", title: "Buy Color", defval: "#00ffaa" },
  { id: "sellColor", type: "color", title: "Sell Color", defval: "#ff0000" },
  { id: "plotReversion", type: "bool", title: "Plot Reversion Signals", defval: true },
  { id: "plotMeanReversion", type: "bool", title: "Plot Mean-Reversion Signals", defval: true },
  { id: "plotMA", type: "bool", title: "Plot Oscillator MA", defval: false },
  { id: "intrabar", type: "bool", title: "Allow Intrabar Updating", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Market Strength", color: "#00ffaa", lineWidth: 2, style: "columns" },
  { id: "plot1", title: "Osc MA", color: "#1400c5", lineWidth: 3 }
];
var metadata = {
  title: "Directional Logistic Oscillator | GainzAlgo",
  shortTitle: "DLO",
  overlay: false
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
var PercentileNearestRankStep = class {
  constructor(length, percentage) {
    this.length = length;
    this.rank = Math.min(length, Math.max(1, Math.ceil(percentage / 100 * length)));
  }
  values = [];
  bars = [];
  rank;
  /** The step not committed: where it inserted, where it removed (-1: none) and what */
  pending = null;
  step(i, v) {
    const { values, bars, length } = this;
    const p = this.pending;
    if (p) {
      if (p.old >= 0) {
        values.splice(p.old, 0, p.value);
        bars.splice(p.old, 0, p.bar);
      }
      values.splice(p.k, 1);
      bars.splice(p.k, 1);
    }
    let k = 0;
    while (k < values.length && !(values[k] >= v))
      k++;
    values.splice(k, 0, v);
    bars.splice(k, 0, i);
    let old = -1;
    let value = NaN;
    let bar = -1;
    if (i >= length) {
      old = bars.indexOf(i - length);
      value = values[old];
      bar = bars[old];
      values.splice(old, 1);
      bars.splice(old, 1);
    }
    this.pending = { k, old, value, bar };
    return i < length - 1 ? NaN : values[this.rank - 1];
  }
  commit() {
    this.pending = null;
  }
};
var LogisticProb = class {
  constructor(meanLookback, slope, smoothLength) {
    this.meanLookback = meanLookback;
    this.slope = slope;
    this.ema = taStep.ema(smoothLength);
  }
  mean = taStep.sma();
  ema;
  step(v) {
    const mean = this.mean.step(v, this.meanLookback) ?? NaN;
    const probRaw = 1 / (1 + Math.exp(-((v - mean) * this.slope)));
    return this.ema.step(probRaw) ?? NaN;
  }
  commit() {
    this.mean.commit();
    this.ema.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const upStrong = cfg.buyColor;
  const dnStrong = cfg.sellColor;
  const upWeak = String(color.new(upStrong, 70));
  const dnWeak = String(color.new(dnStrong, 70));
  const upBg = String(color.new(upStrong, 95));
  const dnBg = String(color.new(dnStrong, 95));
  const tanh = (x) => {
    const e2x = Math.exp(2 * x);
    return (e2x - 1) / (e2x + 1);
  };
  const crossover = (a, b, k) => k > 0 && a[k] > b[k] && !isNaN(a[k - 1]) && !isNaN(b[k - 1]) && !(a[k - 1] > b[k - 1]);
  const crossunder = (a, b, k) => k > 0 && a[k] < b[k] && !isNaN(a[k - 1]) && !isNaN(b[k - 1]) && !(a[k - 1] < b[k - 1]);
  const off = cfg.intrabar ? 0 : 1;
  const num = (a, k) => k - off >= 0 ? a[k - off] : NaN;
  const flag = (a, k) => k - off >= 0 && a[k - off];
  return {
    init() {
      const dmi = taStep.dmi(cfg.diLength, cfg.diLength);
      const probPlus = new LogisticProb(cfg.meanLookback, cfg.slope, cfg.smoothLength);
      const probMinus = new LogisticProb(cfg.meanLookback, cfg.slope, cfg.smoothLength);
      const probAdx = new LogisticProb(cfg.meanLookback, cfg.slope, cfg.smoothLength);
      const strengthEma = taStep.ema(cfg.smoothLength);
      const sSmaStep = taStep.sma();
      const sEmaStep = taStep.ema(cfg.oscSmoothLength);
      const cycleEma = taStep.ema(Math.ceil(cfg.oscSmoothLength / 2));
      const pLowerSma = new PercentileNearestRankStep(cfg.meanLookback, 10);
      const pUpperSma = new PercentileNearestRankStep(cfg.meanLookback, 90);
      const pLowerEma = new PercentileNearestRankStep(cfg.meanLookback, 5);
      const pUpperEma = new PercentileNearestRankStep(cfg.meanLookback, 95);
      const s = {
        dmi,
        probPlus,
        probMinus,
        probAdx,
        strengthEma,
        sSmaStep,
        sEmaStep,
        cycleEma,
        pLowerSma,
        pUpperSma,
        pLowerEma,
        pUpperEma,
        strength: [],
        sSma: [],
        sEma: [],
        sSmaCycle: [],
        lowerSma: [],
        upperSma: [],
        lowerEma: [],
        upperEma: [],
        mrBuy: [],
        mrSell: [],
        revUp: [],
        revDn: [],
        strengthPlot: [],
        maPlot: [],
        barColors: [],
        markers: [],
        bgColors: [],
        flags: Array.from({ length: 6 }, () => []),
        times: Array.from({ length: 6 }, () => []),
        steps: [
          dmi,
          probPlus,
          probMinus,
          probAdx,
          strengthEma,
          sSmaStep,
          sEmaStep,
          cycleEma,
          pLowerSma,
          pUpperSma,
          pLowerEma,
          pUpperEma
        ],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors, ...s.times];
      s.series = [
        s.strength,
        s.sSma,
        s.sEma,
        s.sSmaCycle,
        s.lowerSma,
        s.upperSma,
        s.lowerEma,
        s.upperEma,
        s.mrBuy,
        s.mrSell,
        s.revUp,
        s.revDn,
        s.strengthPlot,
        s.maPlot,
        s.barColors,
        ...s.flags
      ];
      return s;
    },
    bar(s, k, bars) {
      const b = bars[k];
      const t = b.time;
      const [plusDi, minusDi, adx] = s.dmi.step(b.high, b.low, b.close);
      const probPlus = s.probPlus.step(plusDi ?? NaN);
      const probMinus = s.probMinus.step(minusDi ?? NaN);
      const probAdx = s.probAdx.step(adx ?? NaN);
      const bounded = tanh((probPlus - probMinus) * probAdx * cfg.oscScale);
      const strengthK = s.strengthEma.step(bounded) ?? NaN;
      s.strength[k] = strengthK;
      const sSmaK = s.sSmaStep.step(strengthK, cfg.oscSmoothLength) ?? NaN;
      const sEmaK = s.sEmaStep.step(strengthK) ?? NaN;
      s.sSma[k] = sSmaK;
      s.sEma[k] = sEmaK;
      s.sSmaCycle[k] = s.cycleEma.step(sSmaK) ?? NaN;
      s.lowerSma[k] = s.pLowerSma.step(k, sSmaK) ?? NaN;
      s.upperSma[k] = s.pUpperSma.step(k, sSmaK) ?? NaN;
      s.lowerEma[k] = s.pLowerEma.step(k, sEmaK) ?? NaN;
      s.upperEma[k] = s.pUpperEma.step(k, sEmaK) ?? NaN;
      const cyc = (j) => j >= 0 ? s.sSmaCycle[j] : NaN;
      s.mrBuy[k] = crossover(s.sSma, s.lowerSma, k) || crossover(s.sEma, s.lowerEma, k);
      s.mrSell[k] = crossunder(s.sSma, s.upperSma, k) || crossunder(s.sEma, s.upperEma, k);
      s.revUp[k] = gt(cyc(k), cyc(k - 1)) && !gt(cyc(k - 1), cyc(k - 2));
      s.revDn[k] = lt(cyc(k), cyc(k - 1)) && !lt(cyc(k - 1), cyc(k - 2));
      const sv = num(s.strength, k);
      const e = num(s.sEma, k);
      const col = gt(sv, 0) ? gt(sv, e) ? upStrong : upWeak : lt(sv, e) ? dnStrong : dnWeak;
      s.strengthPlot[k] = { time: t, value: sv, color: col };
      s.maPlot[k] = { time: t, value: cfg.plotMA ? num(s.sSma, k) : NaN };
      const markers = s.markers;
      if (cfg.plotMeanReversion && flag(s.mrBuy, k)) {
        markers.push({
          time: t,
          position: "belowBar",
          shape: "circle",
          color: "transparent",
          text: "\u25B2",
          textColor: upStrong,
          size: "tiny",
          forceOverlay: true
        });
      }
      if (cfg.plotMeanReversion && flag(s.mrSell, k)) {
        markers.push({
          time: t,
          position: "aboveBar",
          shape: "circle",
          color: "transparent",
          text: "\u25BC",
          textColor: dnStrong,
          size: "tiny",
          forceOverlay: true
        });
      }
      if (cfg.plotReversion && flag(s.revUp, k)) {
        markers.push({
          time: t,
          position: "belowBar",
          shape: "circle",
          color: "transparent",
          text: "\u2B06",
          textColor: upStrong,
          size: "tiny",
          forceOverlay: true
        });
      }
      if (cfg.plotReversion && flag(s.revDn, k)) {
        markers.push({
          time: t,
          position: "aboveBar",
          shape: "circle",
          color: "transparent",
          text: "\u2B07",
          textColor: dnStrong,
          size: "tiny",
          forceOverlay: true
        });
      }
      if (gt(sv, 0.5) && gt(e, 0.5))
        s.bgColors.push({ time: t, color: upBg });
      else if (lt(sv, -0.5) && lt(e, -0.5))
        s.bgColors.push({ time: t, color: dnBg });
      s.barColors[k] = { time: t, color: col };
      const prevStrength = k > 0 ? s.strength[k - 1] : NaN;
      const flags = [
        s.revUp[k],
        s.revDn[k],
        s.mrBuy[k],
        s.mrSell[k],
        strengthK > 0 && prevStrength <= 0,
        strengthK < 0 && prevStrength >= 0
      ];
      for (let j = 0; j < 6; j++) {
        s.flags[j][k] = flags[j];
        if (flags[j])
          s.times[j].push(t);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.strengthPlot.slice(), plot1: s.maPlot.slice() },
        hlines: [
          { value: 0, options: { title: "Zero", color: color.gray, linestyle: "dashed" } },
          { value: 0.5, options: { title: "Strong +", color: upWeak, linestyle: "dotted" } },
          { value: -0.5, options: { title: "Strong -", color: dnWeak, linestyle: "dotted" } }
        ],
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        bgColors: s.bgColors.slice(),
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
  { id: "alert0", title: "[DLO] Reversion Up", message: "DLO: Potential bullish reversion detected (cycle turning upward)" },
  { id: "alert1", title: "[DLO] Reversion Down", message: "DLO: Potential bearish reversion detected (cycle turning downward)" },
  { id: "alert2", title: "[DLO] MR Buy", message: "DLO: Mean-reversion BUY \u2013 oscillator crossed up from extreme oversold zone (percentile-based)" },
  { id: "alert3", title: "[DLO] MR Sell", message: "DLO: Mean-reversion SELL \u2013 oscillator crossed down from extreme overbought zone (percentile-based)" },
  { id: "alert4", title: "[DLO] Osc Bullish Cross", message: "DLO: Oscillator crossed above zero \u2192 bullish momentum shift" },
  { id: "alert5", title: "[DLO] Osc Bearish Cross", message: "DLO: Oscillator crossed below zero \u2192 bearish momentum shift" }
];
var DirectionalLogisticOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  DirectionalLogisticOscillator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
