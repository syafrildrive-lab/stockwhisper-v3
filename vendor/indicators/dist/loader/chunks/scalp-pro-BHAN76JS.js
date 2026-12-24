import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/scalp-pro.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastLength: 8,
  slowLength: 10,
  smoothLength: 8
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast Line", defval: 8, min: 1 },
  { id: "slowLength", type: "int", title: "Slow Line", defval: 10, min: 1 },
  { id: "smoothLength", type: "int", title: "Smoothness", defval: 8, min: 1 }
];
var LIME = String(color.new("#00FF00", 35));
var YELLOW = String(color.new("#FFFF00", 35));
var GREEN = "#008000";
var RED = "#FF0000";
var WHITE = "#FFFFFF";
var FILL = String(color.new("#000000", 90));
var plotConfig = [
  { id: "plot0", title: "MACD", color: LIME, lineWidth: 2 },
  { id: "plot1", title: "Signal", color: YELLOW, lineWidth: 1 }
];
var metadata = {
  title: "Scalp Pro",
  shortTitle: "Scalp Pro",
  overlay: false
};
var nz = (v) => Number.isNaN(v) ? 0 : v;
var SuperSmoother = class {
  c1;
  c2;
  c3;
  x1 = NaN;
  y1 = NaN;
  y2 = NaN;
  pendingX = NaN;
  pendingY = NaN;
  stepped = false;
  constructor(length) {
    const f = 1.414 * 3.141592653589793 / length;
    const a = Math.exp(-f);
    this.c2 = 2 * a * Math.cos(f);
    this.c3 = -a * a;
    this.c1 = 1 - this.c2 - this.c3;
  }
  step(x) {
    this.stepped = true;
    this.pendingX = x;
    this.pendingY = this.c1 * (x + this.x1) * 0.5 + this.c2 * nz(this.y1) + this.c3 * nz(this.y2);
    return this.pendingY;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.x1 = this.pendingX;
    this.y2 = this.y1;
    this.y1 = this.pendingY;
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const fast = new SuperSmoother(cfg.fastLength);
      const slow = new SuperSmoother(cfg.slowLength);
      const sig = new SuperSmoother(cfg.smoothLength);
      const over = taStep.crossover();
      const under = taStep.crossunder();
      const s = {
        fast,
        slow,
        sig,
        over,
        under,
        plot0: [],
        plot1: [],
        markers: [],
        steps: [fast, slow, sig, over, under],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      const macd = (s.fast.step(close) - s.slow.step(close)) * 1e7;
      const signal = s.sig.step(macd);
      const buy = s.over.step(macd, signal);
      const sell = s.under.step(macd, signal);
      if (buy) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "labelUp", color: GREEN, text: "Buy", textColor: WHITE, size: "tiny" });
      }
      if (sell) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "labelDown", color: RED, text: "Sell", textColor: WHITE, size: "tiny" });
      }
      s.plot0[i] = { time: b.time, value: macd };
      s.plot1[i] = { time: b.time, value: signal };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", options: { color: FILL } }],
        markers: s.markers.slice()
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
var ScalpPro = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ScalpPro,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
