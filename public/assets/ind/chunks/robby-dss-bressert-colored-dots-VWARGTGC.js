import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/robby-dss-bressert-colored-dots.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  emaPeriod: 60,
  stoPeriod: 120,
  overboughtLevel: 80,
  oversoldLevel: 20
};
var inputConfig = [
  { id: "emaPeriod", type: "int", title: "Smoothing Period (EMA)", defval: 60 },
  { id: "stoPeriod", type: "int", title: "Stochastic Period", defval: 120 },
  { id: "overboughtLevel", type: "float", title: "Overbought Level", defval: 80 },
  { id: "oversoldLevel", type: "float", title: "Oversold Level", defval: 20 }
];
var plotConfig = [
  { id: "plot0", title: "DSS Dots", color: color.red, lineWidth: 3, style: "circles" }
];
var metadata = {
  title: "Robby DSS Bressert Colored Dots",
  shortTitle: "Robby DSS",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var Stoch = class {
  highest;
  lowest;
  previous = NaN;
  next = NaN;
  stepped = false;
  constructor(length) {
    if (!(length > 0))
      taStep.stoch(length);
    this.highest = new WindowExtreme(false, length);
    this.lowest = new WindowExtreme(true, length);
  }
  step(source, high, low) {
    this.stepped = true;
    const lo = this.lowest.step(low);
    const k = 100 * (source - lo) / (this.highest.step(high) - lo);
    this.next = Number.isNaN(k) ? this.previous : k;
    return this.next;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.previous = this.next;
    this.highest.commit();
    this.lowest.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lime = color.lime;
  const red = color.red;
  const gray = String(color.new(color.gray, 50));
  return {
    init() {
      const s = {
        stochOfPrice: new Stoch(cfg.stoPeriod),
        firstSmooth: taStep.ema(cfg.emaPeriod),
        stochOfSmoothed: new Stoch(cfg.stoPeriod),
        dssEma: taStep.ema(cfg.emaPeriod),
        dss: [],
        plot0: [],
        // var color dotColor = color.red
        steps: [],
        vars: { dotColor: red },
        lists: [],
        series: []
      };
      s.steps = [s.stochOfPrice, s.firstSmooth, s.stochOfSmoothed, s.dssEma];
      s.series = [s.dss, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const firstSmooth = s.firstSmooth.step(s.stochOfPrice.step(b.close, b.high, b.low));
      const dss = s.dssEma.step(s.stochOfSmoothed.step(firstSmooth, firstSmooth, firstSmooth));
      s.dss[i] = dss;
      const prev = i > 0 ? s.dss[i - 1] : NaN;
      if (gt(dss, prev))
        s.vars.dotColor = lime;
      else if (lt(dss, prev))
        s.vars.dotColor = red;
      s.plot0[i] = { time: b.time, value: dss, color: s.vars.dotColor };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [
          { value: cfg.overboughtLevel, options: { title: "Overbought", color: gray, linestyle: "dashed" } },
          { value: cfg.oversoldLevel, options: { title: "Oversold", color: gray, linestyle: "dashed" } }
        ]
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
var RobbyDssBressertColoredDots = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RobbyDssBressertColoredDots,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
