import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/aroon-with-rsi-confirmation.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  rsiLength: 14,
  smoothLength: 14,
  diffThreshold: 4.6,
  tolerance: 0.2
};
var inputConfig = [
  { id: "length", type: "int", title: "Aroon Length", defval: 14, min: 1 },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "smoothLength", type: "int", title: "Smoothed RSI Length", defval: 14, min: 1 },
  { id: "diffThreshold", type: "float", title: "Max RSI Difference (pts)", defval: 4.6 },
  { id: "tolerance", type: "float", title: "Aroon 92.86 Tolerance \xB1", defval: 0.2 }
];
var plotConfig = [
  { id: "plot0", title: "Aroon Up", color: color.orange, lineWidth: 1, display: "none" },
  { id: "plot1", title: "Aroon Down", color: color.blue, lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Aroon with RSI Confirmation (92.86%)",
  shortTitle: "Aroon+RSI",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ExtremeBarsStep = class {
  constructor(lowest, length) {
    this.lowest = lowest;
    this.len = Math.trunc(length);
  }
  vals = [];
  bars = [];
  ids = [];
  head = 0;
  /** Non-na values committed */
  kept = 0;
  pendingValue = NaN;
  pendingBar = -1;
  len;
  /** `a` stays the extreme over the newer `b`: strictly better */
  better(a, b) {
    return this.lowest ? a < b : a > b;
  }
  step(bar, value) {
    const own = Number.isFinite(value);
    this.pendingValue = value;
    this.pendingBar = own ? bar : -1;
    const total = this.kept + (own ? 1 : 0);
    if (bar < this.len - 1 || total === 0)
      return NaN;
    const from = total - this.len;
    let h = this.head;
    while (h < this.ids.length && this.ids[h] < from)
      h++;
    let best;
    if (h < this.ids.length && (!own || this.better(this.vals[h], value)))
      best = this.bars[h];
    else
      best = bar;
    return -(bar - best);
  }
  commit() {
    if (this.pendingBar < 0)
      return;
    const v = this.pendingValue;
    const id = this.kept++;
    while (this.vals.length > this.head && !this.better(this.vals[this.vals.length - 1], v)) {
      this.vals.pop();
      this.bars.pop();
      this.ids.pop();
    }
    this.vals.push(v);
    this.bars.push(this.pendingBar);
    this.ids.push(id);
    this.pendingBar = -1;
    while (this.ids[this.head] < this.kept - this.len)
      this.head++;
    if (this.head > 1024 && this.head * 2 > this.ids.length) {
      this.vals = this.vals.slice(this.head);
      this.bars = this.bars.slice(this.head);
      this.ids = this.ids.slice(this.head);
      this.head = 0;
    }
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length } = cfg;
  const buyColor = String(color.new(color.green, 0));
  const sellColor = String(color.new(color.red, 0));
  return {
    init() {
      const hb = new ExtremeBarsStep(false, length + 1);
      const lb = new ExtremeBarsStep(true, length + 1);
      const rsi = taStep.rsi(cfg.rsiLength);
      const sma = new WindowSma(cfg.smoothLength);
      const s = {
        hb,
        lb,
        rsi,
        sma,
        plot0: [],
        plot1: [],
        markers: [],
        steps: [hb, lb, rsi, sma],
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
      const upper = 100 * (s.hb.step(i, b.high) + length) / length;
      const lower = 100 * (s.lb.step(i, b.low) + length) / length;
      const rsi = s.rsi.step(b.close);
      const smoothRsi = s.sma.step(rsi);
      const rsiDiff = Math.abs(rsi - smoothRsi);
      const aroonUpHit = le(Math.abs(upper - 92.86), cfg.tolerance);
      const aroonDownHit = le(Math.abs(lower - 92.86), cfg.tolerance);
      const buyCond = aroonDownHit && le(rsiDiff, cfg.diffThreshold) && gt(rsi, smoothRsi);
      const sellCond = aroonUpHit && le(rsiDiff, cfg.diffThreshold) && lt(rsi, smoothRsi);
      if (buyCond) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "circle",
          color: buyColor,
          size: "small",
          text: "BUY",
          textColor: color.blue
        });
      }
      if (sellCond) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "circle",
          color: sellColor,
          size: "small",
          text: "SELL",
          textColor: color.blue
        });
      }
      s.plot0[i] = { time: b.time, value: upper, color: color.orange };
      s.plot1[i] = { time: b.time, value: lower, color: color.blue };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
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
var AroonWithRsiConfirmation = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AroonWithRsiConfirmation,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
