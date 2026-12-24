import {
  WindowExtreme,
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/auto-fibo-indicators.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  fiboLen: 144,
  indLen: 14,
  indicator: "RSI",
  showOBOS: true,
  overbought: 70,
  oversold: 30,
  midLine: 50,
  adjFiboLevel: 1.272,
  showAdjFibo: false,
  showFibo1618: false,
  showFibo2618: false,
  showFibo3618: false
};
var inputConfig = [
  { id: "fiboLen", type: "int", title: "Auto Fibo Length", defval: 144, min: 1 },
  { id: "indLen", type: "int", title: "Indicator Length", defval: 14, min: 1 },
  { id: "indicator", type: "string", title: "Target Indicator", defval: "RSI", options: ["RSI", "CCI", "MFI", "STOCHASTIC", "CMO"] },
  { id: "showOBOS", type: "bool", title: "Show OB/OS Levels", defval: true },
  { id: "overbought", type: "int", title: "Overbought Level", defval: 70 },
  { id: "oversold", type: "int", title: "Oversold Level", defval: 30 },
  { id: "midLine", type: "int", title: "Middle Line", defval: 50 },
  { id: "adjFiboLevel", type: "float", title: "Adjustable Fibo Level", defval: 1.272, step: 1e-3 },
  { id: "showAdjFibo", type: "bool", title: "Show Adjustable Fibo Level", defval: false },
  { id: "showFibo1618", type: "bool", title: "Show 1.618 Fibo Level", defval: false },
  { id: "showFibo2618", type: "bool", title: "Show 2.618 Fibo Level", defval: false },
  { id: "showFibo3618", type: "bool", title: "Show 3.618 Fibo Level", defval: false }
];
var plotConfig = [
  { id: "low", title: "LOW", color: "#4B0082", lineWidth: 3 },
  { id: "high", title: "HIGH", color: "#4B0082", lineWidth: 3 },
  { id: "f236", title: "0.236", color: "#000000", lineWidth: 1 },
  { id: "f382", title: "0.382", color: "#0000FF", lineWidth: 1 },
  { id: "f500", title: "0.5", color: "#060CBA", lineWidth: 2 },
  { id: "f618", title: "0.618", color: "#0F8000", lineWidth: 3 },
  { id: "f786", title: "0.786", color: "#000000", lineWidth: 1 },
  { id: "f1272", title: "1.272", color: "#E252FF", lineWidth: 2 },
  { id: "f1618", title: "1.618", color: "#E252FF", lineWidth: 2 },
  { id: "f2618", title: "2.618", color: "#E252FF", lineWidth: 2 },
  { id: "f3618", title: "3.618", color: "#E252FF", lineWidth: 2 },
  { id: "ind", title: "IND", color: "#C25757", lineWidth: 3 },
  { id: "midLinePlot", title: "Middle Line", color: "transparent", lineWidth: 0, display: "none" }
];
var metadata = {
  title: "Auto Fibo on Indicators",
  shortTitle: "AutoFibo",
  overlay: false
};
var ExtremeBarsStep = class {
  constructor(lowest, length) {
    this.lowest = lowest;
    this.len = Math.trunc(length);
  }
  vals = [];
  ids = [];
  barOf = [];
  head = 0;
  /** Non-na values committed */
  kept = 0;
  bars = 0;
  pending = NaN;
  stepped = false;
  len;
  /** `b` (newer) beats or ties `a` */
  wins(a, b) {
    return this.lowest ? !(a < b) : !(a > b);
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    const i = this.bars;
    const own = Number.isFinite(value);
    const total = this.kept + (own ? 1 : 0);
    if (i < this.len - 1 || total === 0)
      return NaN;
    const from = total - this.len;
    let h = this.head;
    while (h < this.ids.length && this.ids[h] < from)
      h++;
    if (own && (h >= this.ids.length || this.wins(this.vals[h], value)))
      return -(i - i);
    return -(i - this.barOf[h]);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    const bar = this.bars++;
    const v = this.pending;
    if (!Number.isFinite(v))
      return;
    const id = this.kept++;
    while (this.vals.length > this.head && this.wins(this.vals[this.vals.length - 1], v)) {
      this.vals.pop();
      this.ids.pop();
      this.barOf.pop();
    }
    this.vals.push(v);
    this.ids.push(id);
    this.barOf.push(bar);
    while (this.ids[this.head] < this.kept - this.len)
      this.head++;
    if (this.head > 1024 && this.head * 2 > this.ids.length) {
      this.vals = this.vals.slice(this.head);
      this.ids = this.ids.slice(this.head);
      this.barOf = this.barOf.slice(this.head);
      this.head = 0;
    }
  }
};
var CmoStep = class {
  up;
  down;
  prev = NaN;
  last = NaN;
  constructor(length) {
    this.up = new WindowSum(length);
    this.down = new WindowSum(length);
  }
  step(value) {
    this.last = value;
    const mom = value - this.prev;
    const sm1 = this.up.step(mom >= 0 ? mom : 0);
    const sm2 = this.down.step(mom >= 0 ? 0 : -mom);
    return 100 * (sm1 - sm2) / (sm1 + sm2);
  }
  commit() {
    this.up.commit();
    this.down.commit();
    this.prev = this.last;
  }
};
var PLOT_IDS = ["low", "high", "f236", "f382", "f500", "f618", "f786", "f1272", "f1618", "f2618", "f3618", "ind", "midLinePlot"];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const steps = [];
      let ind = () => NaN;
      if (cfg.indicator === "RSI") {
        const m = taStep.rsi(cfg.indLen);
        steps.push(m);
        ind = (b) => m.step(b.close);
      } else if (cfg.indicator === "CCI") {
        const m = taStep.cci(cfg.indLen);
        steps.push(m);
        ind = (b) => m.step(b.close);
      } else if (cfg.indicator === "MFI") {
        const m = taStep.mfi(cfg.indLen);
        steps.push(m);
        ind = (b) => m.step((b.high + b.low + b.close) / 3, b.volume ?? 0);
      } else if (cfg.indicator === "STOCHASTIC") {
        const m = taStep.stoch(cfg.indLen);
        steps.push(m);
        ind = (b) => m.step(b.close, b.high, b.low);
      } else if (cfg.indicator === "CMO") {
        const m = new CmoStep(cfg.indLen);
        steps.push(m);
        ind = (b) => m.step(b.close);
      }
      const highest = new WindowExtreme(false, cfg.fiboLen);
      const lowest = new WindowExtreme(true, cfg.fiboLen);
      const hBars = new ExtremeBarsStep(false, cfg.fiboLen);
      const lBars = new ExtremeBarsStep(true, cfg.fiboLen);
      steps.push(highest, lowest, hBars, lBars);
      const plots = PLOT_IDS.map(() => []);
      return { ind, highest, lowest, hBars, lBars, plots, steps, vars: {}, lists: [], series: plots };
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.ind(b);
      const h1 = s.highest.step(v);
      const l1 = s.lowest.step(v);
      const fark = h1 - l1;
      const hbars = -s.hBars.step(b.high);
      const lbars = -s.lBars.step(b.low);
      let f236, f382, f500, f618, f786;
      let f1272, f1618, f2618, f3618;
      if (hbars > lbars) {
        f236 = l1 + fark * 0.236;
        f382 = l1 + fark * 0.382;
        f500 = l1 + fark * 0.5;
        f618 = l1 + fark * 0.618;
        f786 = l1 + fark * 0.786;
        f1272 = l1 + fark * cfg.adjFiboLevel;
        f1618 = l1 + fark * 1.618;
        f2618 = l1 + fark * 2.618;
        f3618 = l1 + fark * 3.618;
      } else {
        f236 = h1 - fark * 0.236;
        f382 = h1 - fark * 0.382;
        f500 = h1 - fark * 0.5;
        f618 = h1 - fark * 0.618;
        f786 = h1 - fark * 0.786;
        f1272 = h1 - fark * cfg.adjFiboLevel;
        f1618 = h1 - fark * 1.618;
        f2618 = h1 - fark * 2.618;
        f3618 = h1 - fark * 3.618;
      }
      const p = s.plots;
      p[0][i] = { time, value: l1 };
      p[1][i] = { time, value: h1 };
      p[2][i] = { time, value: f236 };
      p[3][i] = { time, value: f382 };
      p[4][i] = { time, value: f500 };
      p[5][i] = { time, value: f618 };
      p[6][i] = { time, value: f786 };
      p[7][i] = { time, value: cfg.showAdjFibo ? f1272 : NaN };
      p[8][i] = { time, value: cfg.showFibo1618 ? f1618 : NaN };
      p[9][i] = { time, value: cfg.showFibo2618 ? f2618 : NaN };
      p[10][i] = { time, value: cfg.showFibo3618 ? f3618 : NaN };
      p[11][i] = { time, value: v };
      p[12][i] = { time, value: cfg.showOBOS ? NaN : 50 };
    },
    result(s, bars) {
      const plots = {};
      PLOT_IDS.forEach((id, k) => {
        plots[id] = s.plots[k].slice();
      });
      const result = {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots
      };
      const constant = (v) => new Array(bars.length).fill(v);
      result.fills = [
        {
          plot1: "ind",
          plot2: "midLinePlot",
          options: { title: "Overbought Gradient Fill" },
          gradient: { topValue: constant(100), bottomValue: constant(70), topColor: constant("#4CAF50"), bottomColor: constant("#4CAF5000") }
        },
        {
          plot1: "ind",
          plot2: "midLinePlot",
          options: { title: "Oversold Gradient Fill" },
          gradient: { topValue: constant(30), bottomValue: constant(0), topColor: constant("#FF525200"), bottomColor: constant("#FF5252") }
        }
      ];
      if (!cfg.showOBOS) {
        result.hlines = [
          { value: cfg.overbought, options: { color: "#787B86", linestyle: "solid", title: "Overbought Level" } },
          { value: cfg.midLine, options: { color: "rgba(120,123,134,0.5)", linestyle: "solid", title: "Middle Line" } },
          { value: cfg.oversold, options: { color: "#787B86", linestyle: "solid", title: "Oversold Level" } }
        ];
        result.fills.unshift({ plot1: "hlineOB", plot2: "hlineOS", options: { color: "rgba(126,87,194,0.10)" } });
      }
      return result;
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var AutoFiboIndicators = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  AutoFiboIndicators,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
