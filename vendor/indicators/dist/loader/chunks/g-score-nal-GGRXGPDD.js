import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/g-score-nal.ts
import { taStep, getSourceSeries, color } from "oakscriptjs";
var defaultInputs = {
  colMode: "Standard",
  src: "hlcc4",
  garchLookback: 30,
  len: 48,
  smoothLen: 10
};
var inputConfig = [
  { id: "colMode", type: "string", title: "Color Mode", defval: "Standard", options: ["Standard", "Nordic", "Simple"] },
  { id: "src", type: "source", title: "Source", defval: "hlcc4" },
  { id: "garchLookback", type: "int", title: "GARCH Lookback", defval: 30, min: 2 },
  { id: "len", type: "int", title: "Z-Score Length", defval: 48, min: 1 },
  { id: "smoothLen", type: "int", title: "Smoothing", defval: 10, min: 1 }
];
var STANDARD_UP = String(color.rgb(0, 255, 200));
var ZERO_COL = String(color.new(color.white, 85));
var plotConfig = [
  { id: "plot0", title: "Zero", color: ZERO_COL, lineWidth: 1, display: "pane" },
  { id: "plot1", title: "Upper Threshold", color: String(color.new(color.gray, 35)), lineWidth: 1 },
  { id: "plot2", title: "Lower Threshold", color: String(color.new(color.gray, 35)), lineWidth: 1 },
  { id: "plot3", title: "Price Z", color: color.gray, lineWidth: 1 },
  { id: "plot4", title: "GLOW Price Z", color: String(color.new(color.gray, 50)), lineWidth: 5, display: "pane" }
];
var metadata = {
  title: "G-Score | NAL",
  shortTitle: "G-Score",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (v, r) => Number.isFinite(v) ? v : r;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lookback = cfg.garchLookback;
  const value = barSource(cfg.src);
  const [colUp, colDn, colNu] = cfg.colMode === "Nordic" ? [String(color.rgb(46, 161, 255)), String(color.rgb(150, 154, 169)), color.gray] : cfg.colMode === "Simple" ? [color.lime, color.red, color.gray] : [STANDARD_UP, String(color.rgb(32, 94, 144)), color.gray];
  const fillUp = String(color.new(colUp, 90));
  const fillDn = String(color.new(colDn, 90));
  const jmaPrice = jmaOf(cfg.smoothLen, 100, 7);
  const jmaVol = jmaOf(cfg.smoothLen * 3, 100, 7);
  const START = [NaN, NaN, NaN, NaN];
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init(bars) {
      const s = {
        laggedVar: taStep.variance(),
        realizedSma: taStep.sma(),
        longRunSma: taStep.sma(),
        // math.sum(x, lookback) inside the two loops: one call site each. Its history has one value per bar (the value
        // of its last call in that bar), so each call gives x + the last values of the lookback - 1 previous bars.
        lambdaSum: new LoopSum(lookback),
        gammaSum: new LoopSum(lookback),
        priceMean: taStep.sma(),
        priceDev: taStep.stdev(),
        volMean: taStep.sma(),
        volDev: taStep.stdev(),
        external: isBarSource(cfg.src) ? null : getSourceSeries(bars, cfg.src).toArray().map((v) => v ?? NaN),
        src: [],
        nal: [],
        plotColor: [],
        plots: [[], [], [], [], []],
        fillZ: [],
        markers: [],
        bgColors: [],
        candles: [],
        steps: [],
        vars: { jmaPrice: START, jmaVol: START, state: 0, prevColor: colNu },
        lists: [],
        series: []
      };
      s.steps = [s.laggedVar, s.realizedSma, s.longRunSma, s.lambdaSum, s.gammaSum, s.priceMean, s.priceDev, s.volMean, s.volDev];
      s.lists = [s.markers];
      s.series = [s.src, s.nal, s.plotColor, ...s.plots, s.fillZ, s.bgColors, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const src = s.src;
      src[i] = s.external ? s.external[i] : value(b);
      const s1 = i >= 1 ? src[i - 1] : NaN;
      const s2 = i >= 2 ? src[i - 2] : NaN;
      const logReturn = !isNaN(s2) && gt(s1, 0) && gt(s2, 0) ? Math.log(s1 / s2) : 0;
      const lagged = nz(s.laggedVar.step(s1, 1), 0);
      const sq = Math.pow(logReturn, 2);
      const realized = nz(s.realizedSma.step(sq, lookback), sq);
      const longRunVariance = nz(s.longRunSma.step(lagged, lookback), lagged);
      const lambdaSse = [];
      for (let c = 1; c <= 99; c++) {
        const w = c / 100;
        const est = w * lagged + (1 - w) * sq;
        lambdaSse.push(s.lambdaSum.call(Math.pow(est - realized, 2)));
      }
      const betaIndex = indexOfMin(lambdaSse) + 1;
      const gammaSse = [];
      for (let g = 1; g <= 100 - betaIndex; g++) {
        const bw = betaIndex / 100;
        const gw = g / 100;
        const aw = 1 - bw - gw;
        const est = gw * longRunVariance + aw * sq + bw * lagged;
        gammaSse.push(s.gammaSum.call(Math.pow(est - realized, 2)));
      }
      const gammaIndex = indexOfMin(gammaSse) + 1;
      const beta = betaIndex / 100;
      const gamma = gammaIndex / 100;
      const alpha = 1 - beta - gamma;
      const variance = gamma * longRunVariance + alpha * sq + beta * lagged;
      const volatility = Math.sqrt(Math.max(variance, 0));
      const zp = (src[i] - s.priceMean.step(src[i], cfg.len)) / s.priceDev.step(src[i], cfg.len);
      const zv = (volatility - s.volMean.step(volatility, cfg.len)) / s.volDev.step(volatility, cfg.len);
      v.jmaPrice = jmaPrice(v.jmaPrice, zp);
      v.jmaVol = jmaVol(v.jmaVol, zv);
      const zPrice = v.jmaPrice[3];
      const zVol = v.jmaVol[3];
      const neg = zVol * -1;
      const upper = isNaN(zVol) ? NaN : Math.max(zVol, neg);
      const lower = isNaN(zVol) ? NaN : Math.min(zVol, neg);
      v.state = lt(zPrice, lower) ? -1 : gt(zPrice, upper) ? 1 : v.state;
      const nal = v.state;
      s.nal[i] = nal;
      v.prevColor = nal === 1 ? colUp : nal === -1 ? colDn : v.prevColor;
      const plotColor = v.prevColor;
      s.plotColor[i] = plotColor;
      const thr = String(color.new(plotColor, 35));
      const glow = String(color.new(plotColor, 50));
      const fin = (x) => Number.isFinite(x) ? x : NaN;
      s.plots[0][i] = { time: t, value: 0, color: ZERO_COL };
      s.plots[1][i] = { time: t, value: fin(upper), color: thr };
      s.plots[2][i] = { time: t, value: fin(lower), color: thr };
      s.plots[3][i] = { time: t, value: fin(zPrice), color: plotColor };
      s.plots[4][i] = { time: t, value: fin(zPrice), color: glow };
      s.fillZ[i] = String(color.new(plotColor, 90));
      s.bgColors[i] = { time: t, color: String(color.new(plotColor, 70)), forceOverlay: true };
      if (i > 0 && nal === 1 && s.nal[i - 1] === -1) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "triangleUp",
          color: colUp,
          text: "\u{1D4D1}\u{1D4FE}\u{1D502}",
          textColor: colUp,
          size: "tiny",
          forceOverlay: true
        });
      }
      if (i > 0 && nal === -1 && s.nal[i - 1] === 1) {
        s.markers.push({
          time: t,
          position: "aboveBar",
          shape: "triangleDown",
          color: colDn,
          text: "\u{1D4E2}\u{1D4EE}\u{1D4F5}\u{1D4F5}",
          textColor: colDn,
          size: "tiny",
          forceOverlay: true
        });
      }
      s.candles[i] = {
        time: t,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: plotColor,
        wickColor: plotColor,
        borderColor: plotColor,
        forceOverlay: true
      };
    },
    result(s, bars) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice()
        },
        fills: [
          // fill(pu, p0, color.new(col_up, 90)); fill(pl, p0, color.new(col_dn, 90)); fill(pz, p0, color.new(plotColor, 90))
          { plot1: "plot1", plot2: "plot0", options: { title: "Plots Background", color: fillUp }, colors: bars.map(() => fillUp) },
          { plot1: "plot2", plot2: "plot0", options: { title: "Plots Background", color: fillDn }, colors: bars.map(() => fillDn) },
          { plot1: "plot3", plot2: "plot0", options: { title: "Plots Background" }, colors: s.fillZ.slice() }
        ],
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        plotCandles: { coloredCandles: s.candles.slice() }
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
function jmaOf(length, phase, power) {
  const phaseRatio = phase < -100 ? 0.5 : phase > 100 ? 2.5 : phase / 100 + 1.5;
  const beta = 0.45 * (length - 1) / (0.45 * (length - 1) + 2);
  const alpha = Math.pow(beta, power);
  return ([pe0, pe1, pe2, pval], x) => {
    const e0 = (1 - alpha) * x + alpha * nz(pe0, x);
    const e1 = (x - e0) * (1 - beta) + beta * nz(pe1, 0);
    const e2 = (e0 + phaseRatio * e1 - nz(pval, x)) * Math.pow(1 - alpha, 2) + Math.pow(alpha, 2) * nz(pe2, 0);
    const val = e2 + nz(pval, x);
    return [e0, e1, e2, val];
  };
}
function indexOfMin(values) {
  let min = NaN;
  for (const v of values)
    if (!isNaN(v) && (isNaN(min) || v < min))
      min = v;
  if (isNaN(min))
    return -1;
  return values.findIndex((v) => !isNaN(v) && !(Math.abs(v - min) > EPS));
}
var LoopSum = class {
  constructor(len) {
    this.len = len;
  }
  hist = [];
  last = NaN;
  called = false;
  call(x) {
    this.last = x;
    this.called = true;
    const h = this.hist.length;
    if (h < this.len - 1)
      return NaN;
    let s = x;
    for (let k = 1; k < this.len; k++)
      s += this.hist[h - k];
    return s;
  }
  commit() {
    if (!this.called)
      return;
    this.called = false;
    this.hist.push(this.last);
    if (this.hist.length > this.len)
      this.hist.shift();
  }
};
var GScoreNal = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  GScoreNal,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
