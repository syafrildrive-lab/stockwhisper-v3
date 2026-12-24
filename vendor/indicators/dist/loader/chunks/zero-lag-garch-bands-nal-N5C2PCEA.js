import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/zero-lag-garch-bands-nal.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  colMode: "Standard",
  garchLookback: 30,
  garchSmoothLen: 60,
  baselineSrc: "close",
  baselineLen: 52,
  bandPressure: 30
};
var inputConfig = [
  { id: "colMode", type: "string", title: "Color Mode", defval: "Standard", options: ["Standard", "Nordic", "Simple"] },
  { id: "garchLookback", type: "int", title: "GARCH Lookback", defval: 30, min: 2 },
  { id: "garchSmoothLen", type: "int", title: "GARCH ZLEMA Smoothing", defval: 60, min: 1 },
  { id: "baselineSrc", type: "source", title: "Source", defval: "close" },
  { id: "baselineLen", type: "int", title: "Baseline Length", defval: 52, min: 1 },
  { id: "bandPressure", type: "int", title: "Band Pressure", defval: 30, min: 5 }
];
var STANDARD_UP = String(color.rgb(0, 255, 200));
var plotConfig = [
  { id: "plot0", title: "Upper Band", color: STANDARD_UP, lineWidth: 1 },
  { id: "plot1", title: "Lower Band", color: STANDARD_UP, lineWidth: 1 },
  { id: "plot2", title: "Midline", color: color.white, lineWidth: 1, display: "none" },
  { id: "plot3", title: "Upper Band Glow", color: String(color.new(STANDARD_UP, 50)), lineWidth: 5, display: "pane" },
  { id: "plot4", title: "Lower Band Glow", color: String(color.new(STANDARD_UP, 50)), lineWidth: 5, display: "pane" }
];
var metadata = {
  title: "Zero-Lag GARCH Bands | NAL",
  shortTitle: "Zero-Lag GARCH Bands",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lookback = cfg.garchLookback;
  const nz = (v, r) => isNaN(v) ? r : v;
  const srcOf = barSource(cfg.baselineSrc);
  const [colUp, colDn, colNu] = cfg.colMode === "Nordic" ? [String(color.rgb(46, 161, 255)), String(color.rgb(150, 154, 169)), color.gray] : cfg.colMode === "Simple" ? [color.lime, color.red, color.gray] : [STANDARD_UP, String(color.rgb(32, 94, 144)), color.gray];
  const baselineLag = Math.floor((cfg.baselineLen - 1) / 2);
  const projectedLag = Math.floor((cfg.garchSmoothLen - 1) / 2);
  const zlemaInput = (x, i, lag) => i >= lag ? x[i] + (x[i] - x[i - lag]) : NaN;
  const lambdaSse = new Array(99);
  const gammaSse = [];
  return {
    fullRunReason: () => isBarSource(cfg.baselineSrc) ? null : "source of another study",
    init() {
      const s = {
        laggedVar: taStep.variance(),
        realizedSma: taStep.sma(),
        longRunSma: taStep.sma(),
        // math.sum(x, lookback) inside the two loops: one call site each. Its history has one value per bar (the value
        // of its last call in that bar), so each call gives x + the last values of the lookback - 1 previous bars.
        lambdaSum: new LoopSum(lookback),
        gammaSum: new LoopSum(lookback),
        ema10: taStep.ema(10),
        baselineEma: taStep.ema(cfg.baselineLen),
        projectedEma: taStep.ema(cfg.garchSmoothLen),
        close: [],
        ema10Arr: [],
        variance: [],
        upper: [],
        lower: [],
        mid: [],
        plotColor: [],
        top: [],
        bottom: [],
        plots: Array.from({ length: 5 }, () => []),
        candles: [],
        steps: [],
        vars: { score: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.laggedVar, s.realizedSma, s.longRunSma, s.lambdaSum, s.gammaSum, s.ema10, s.baselineEma, s.projectedEma];
      s.series = [
        s.close,
        s.ema10Arr,
        s.variance,
        s.upper,
        s.lower,
        s.mid,
        s.plotColor,
        s.top,
        s.bottom,
        ...s.plots,
        s.candles
      ];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = s.close;
      close[i] = b.close;
      const c1 = i >= 1 ? close[i - 1] : NaN;
      const c2 = i >= 2 ? close[i - 2] : NaN;
      const logReturn = !isNaN(c2) && gt(c1, 0) && gt(c2, 0) ? Math.log(c1 / c2) : 0;
      const lagged = nz(s.laggedVar.step(i >= 1 ? close[i - 1] : NaN, 1), 0);
      const sq = Math.pow(logReturn, 2);
      const realized = nz(s.realizedSma.step(sq, lookback), sq);
      const longRun = nz(s.longRunSma.step(lagged, lookback), lagged);
      for (let c = 1; c <= 99; c++) {
        const w = c / 100;
        const est = w * lagged + (1 - w) * sq;
        lambdaSse[c - 1] = s.lambdaSum.call(Math.pow(est - realized, 2));
      }
      const betaIndex = indexOfMin(lambdaSse) + 1;
      gammaSse.length = 0;
      for (let g = 1; g <= 100 - betaIndex; g++) {
        const bw = betaIndex / 100;
        const gw = g / 100;
        const aw = 1 - bw - gw;
        const est = gw * longRun + aw * sq + bw * lagged;
        gammaSse.push(s.gammaSum.call(Math.pow(est - realized, 2)));
      }
      const gammaIndex = indexOfMin(gammaSse) + 1;
      const beta = betaIndex / 100;
      const gamma = gammaIndex / 100;
      const alpha = 1 - beta - gamma;
      s.variance[i] = gamma * longRun + alpha * sq + beta * lagged;
      const src = srcOf(b);
      s.ema10Arr[i] = s.ema10.step(src);
      const baseline = s.baselineEma.step(zlemaInput(s.ema10Arr, i, baselineLag));
      const projected = s.projectedEma.step(zlemaInput(s.variance, i, projectedLag));
      const volMult = Math.sqrt(Math.max(projected, 0)) * 100;
      const upper = baseline + src / cfg.bandPressure * volMult;
      const lower = baseline - src / cfg.bandPressure * volMult;
      const score = gt(close[i], upper) ? 1 : lt(close[i], lower) ? -1 : s.vars.score;
      s.vars.score = score;
      const prev = i > 0 ? s.plotColor[i - 1] : colNu;
      const plotColor = score === 1 ? colUp : score === -1 ? colDn : prev;
      const mid = (upper + lower) / 2;
      s.upper[i] = upper;
      s.lower[i] = lower;
      s.mid[i] = mid;
      s.plotColor[i] = plotColor;
      const glow = String(color.new(plotColor, 50));
      s.top[i] = String(color.new(plotColor, 30));
      s.bottom[i] = String(color.new(plotColor, 100));
      const time = b.time;
      s.plots[0][i] = { time, value: upper, color: plotColor };
      s.plots[1][i] = { time, value: lower, color: plotColor };
      s.plots[2][i] = { time, value: mid, color: color.white };
      s.plots[3][i] = { time, value: upper, color: glow };
      s.plots[4][i] = { time, value: lower, color: glow };
      s.candles[i] = {
        time,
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
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice()
        },
        // fill(upperPlot, midPlot, upperBand, midLine, color.new(plotColor, 30), color.new(plotColor, 100)); same below
        fills: [
          {
            plot1: "plot0",
            plot2: "plot2",
            options: { title: "Plots Background" },
            gradient: { topValue: s.upper.slice(), bottomValue: s.mid.slice(), topColor: s.top.slice(), bottomColor: s.bottom.slice() }
          },
          {
            plot1: "plot1",
            plot2: "plot2",
            options: { title: "Plots Background" },
            gradient: { topValue: s.lower.slice(), bottomValue: s.mid.slice(), topColor: s.top.slice(), bottomColor: s.bottom.slice() }
          }
        ],
        // plotcandle(open, high, low, close, "Bar Color", plotColor, plotColor, bordercolor = plotColor,
        //            display = display.pane, force_overlay = true)
        plotCandles: { barColor: s.candles.slice() }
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
  call(x) {
    this.last = x;
    const h = this.hist.length;
    if (h < this.len - 1)
      return NaN;
    let s = x;
    for (let k = 1; k < this.len; k++)
      s += this.hist[h - k];
    return s;
  }
  commit() {
    this.hist.push(this.last);
    if (this.hist.length > this.len)
      this.hist.shift();
  }
};
var ZeroLagGarchBandsNal = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ZeroLagGarchBandsNal,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
