import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/aura-adaptive-statistical-smoother.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  smooth: 10,
  mult: 1.5,
  src: "close",
  bullCss: "#089981",
  bearCss: "#F23645"
};
var inputConfig = [
  { id: "length", type: "int", title: "Statistical Window", defval: 20, min: 2 },
  { id: "smooth", type: "int", title: "Forward-Backward Smoothing", defval: 10, min: 1 },
  { id: "mult", type: "float", title: "Volatility Multiplier", defval: 1.5, step: 0.1 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "bullCss", type: "color", title: "Bullish Color", defval: "#089981" },
  { id: "bearCss", type: "color", title: "Bearish Color", defval: "#F23645" }
];
var plotConfig = [
  { id: "plot0", title: "Upper Band", color: String(color.new("#089981", 70)), lineWidth: 1 },
  { id: "plot1", title: "Lower Band", color: String(color.new("#089981", 70)), lineWidth: 1 },
  { id: "plot2", title: "Aura MA", color: "#089981", lineWidth: 3 }
];
var metadata = {
  title: "Aura: Adaptive Statistical Smoother [Pineify]",
  shortTitle: "Aura Trend [Pineify]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (x, y) => isNaN(x) ? y : x;
var Correlation = class {
  meanXY;
  meanX;
  meanY;
  varX;
  varY;
  constructor(length) {
    this.meanXY = new WindowSma(length);
    this.meanX = new WindowSma(length);
    this.meanY = new WindowSma(length);
    this.varX = new WindowStdev(length);
    this.varY = new WindowStdev(length);
  }
  step(a, b) {
    const product = a === null || a === void 0 || b === null || b === void 0 ? NaN : a * b;
    const mxy = this.meanXY.step(product);
    const cov = mxy - this.meanX.step(a) * this.meanY.step(b);
    const vx = this.varX.variance(a);
    const vy = this.varY.variance(b);
    if (Number.isNaN(cov))
      return NaN;
    if (Math.abs(cov) <= 1e-10)
      return 0;
    const denominator = Math.sqrt(vx * vy);
    return denominator === 0 ? NaN : cov / denominator;
  }
  commit() {
    this.meanXY.commit();
    this.meanX.commit();
    this.meanY.commit();
    this.varX.commit();
    this.varY.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, smooth, mult } = cfg;
  const value = barSource(cfg.src);
  const alpha = 2 / (smooth + 1);
  const bullBand = String(color.new(cfg.bullCss, 70));
  const bearBand = String(color.new(cfg.bearCss, 70));
  const bullArea = String(color.new(cfg.bullCss, 85));
  const bearArea = String(color.new(cfg.bearCss, 85));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        ema: taStep.ema(smooth),
        corr: new Correlation(length),
        dev: new WindowStdev(length),
        xUp: taStep.crossover(),
        xDown: taStep.crossunder(),
        ema1: [],
        plot0: [],
        plot1: [],
        plot2: [],
        areaColors: [],
        barColors: [],
        markers: [],
        steps: [],
        vars: { auraMa: 0, os: 0, trend: 1 },
        lists: [],
        series: []
      };
      s.steps = [s.ema, s.corr, s.dev, s.xUp, s.xDown];
      s.lists = [s.markers];
      s.series = [s.ema1, s.plot0, s.plot1, s.plot2, s.areaColors, s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const close = b.close;
      const src = value(b);
      const v = s.vars;
      const e1 = s.ema.step(src);
      s.ema1[i] = e1;
      let ema2 = e1;
      const step = length - 1 >= 1 ? 1 : -1;
      for (let k = 1; step > 0 ? k <= length - 1 : k >= length - 1; k += step) {
        const past = i - k >= 0 ? s.ema1[i - k] : NaN;
        ema2 += alpha * (nz(past, e1) - ema2);
      }
      const t = ema2;
      const r2 = nz(Math.pow(s.corr.step(close, i), 2), 0);
      const stdev = s.dev.step(src) * mult;
      const absDiff = Math.abs(t - nz(t, t));
      v.os = gt(r2, 0.5) ? Math.sign(nz(src, src) - nz(t, t)) : nz(v.os, 0);
      v.auraMa = gt(r2, 0.5) ? r2 * t + (1 - r2) * nz(v.auraMa, t) : nz(v.auraMa, t) - absDiff * v.os;
      const auraMa = v.auraMa;
      v.trend = gt(close, auraMa) ? 1 : lt(close, auraMa) ? -1 : nz(v.trend, 1);
      const lineColor = v.trend === 1 ? cfg.bullCss : cfg.bearCss;
      const bandColor = v.trend === 1 ? bullBand : bearBand;
      s.areaColors[i] = v.trend === 1 ? bullArea : bearArea;
      const xUp = s.xUp.step(close, auraMa);
      const xDown = s.xDown.step(close, auraMa);
      if (xUp && gt(r2, 0.3)) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "labelUp",
          color: cfg.bullCss,
          text: "BUY",
          textColor: color.white,
          size: "small"
        });
      }
      if (xDown && gt(r2, 0.3)) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "labelDown",
          color: cfg.bearCss,
          text: "SELL",
          textColor: color.white,
          size: "small"
        });
      }
      s.barColors[i] = { time, color: lineColor };
      s.plot0[i] = { time, value: auraMa + stdev, color: bandColor };
      s.plot1[i] = { time, value: auraMa - stdev, color: bandColor };
      s.plot2[i] = { time, value: auraMa, color: lineColor };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        // fill(p_upper, p_lower, areaColor, title = "Volatility Cloud")
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Volatility Cloud" }, colors: s.areaColors.slice() }],
        markers: s.markers.slice(),
        barColors: s.barColors.slice()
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
var AuraAdaptiveStatisticalSmoother = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AuraAdaptiveStatisticalSmoother,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
