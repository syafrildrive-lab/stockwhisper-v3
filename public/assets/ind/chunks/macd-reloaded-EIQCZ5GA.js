import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/macd-reloaded.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  fastLength: 12,
  slowLength: 26,
  triggerLength: 9,
  maType: "VAR",
  t3Volume: 0.7,
  showHistogram: true
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Short Moving Average Length", defval: 12, min: 1 },
  { id: "slowLength", type: "int", title: "Long Moving Average Length", defval: 26, min: 1 },
  { id: "triggerLength", type: "int", title: "Trigger Length", defval: 9, min: 1 },
  { id: "maType", type: "string", title: "Moving Average Type", defval: "VAR", options: ["SMA", "EMA", "WMA", "DEMA", "TMA", "VAR", "WWMA", "ZLEMA", "TSF", "HULL", "TILL"] },
  { id: "t3Volume", type: "float", title: "TILLSON T3 Volume Factor", defval: 0.7, min: 0, max: 1, step: 0.1 },
  { id: "showHistogram", type: "bool", title: "Show MACD Histogram", defval: true }
];
var plotConfig = [
  { id: "histogram", title: "Histogram", color: "#00E676", lineWidth: 4, style: "columns" },
  { id: "macd", title: "MACDRe", color: "#426BE6", lineWidth: 2 },
  { id: "trigger", title: "TRIGGER", color: "#E60000", lineWidth: 2 }
];
var metadata = {
  title: "MACD ReLoaded",
  shortTitle: "MACDRe",
  overlay: false
};
var VarStep = class {
  constructor(valpha) {
    this.valpha = valpha;
  }
  ud = new Float64Array(9);
  dd = new Float64Array(9);
  count = 0;
  prevSrc = NaN;
  prevResult = NaN;
  nextUd = 0;
  nextDd = 0;
  nextSrc = NaN;
  nextResult = NaN;
  stepped = false;
  step(src) {
    this.stepped = true;
    const i = this.count;
    const vud1 = i === 0 ? 0 : src > this.prevSrc ? src - this.prevSrc : 0;
    const vdd1 = i === 0 ? 0 : src < this.prevSrc ? this.prevSrc - src : 0;
    this.nextUd = vud1;
    this.nextDd = vdd1;
    this.nextSrc = src;
    let result;
    if (i === 0) {
      result = src;
    } else {
      let su = 0, sd = 0;
      for (let j = Math.max(0, i - 8); j < i; j++) {
        su += this.ud[j % 9];
        sd += this.dd[j % 9];
      }
      su += vud1;
      sd += vdd1;
      const denom = su + sd;
      const vCMO = denom !== 0 ? (su - sd) / denom : 0;
      const k = this.valpha * Math.abs(vCMO);
      result = k * src + (1 - k) * this.prevResult;
    }
    this.nextResult = result;
    return result;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.ud[this.count % 9] = this.nextUd;
    this.dd[this.count % 9] = this.nextDd;
    this.count++;
    this.prevSrc = this.nextSrc;
    this.prevResult = this.nextResult;
  }
};
var WwmaStep = class {
  constructor(alpha) {
    this.alpha = alpha;
  }
  prev = NaN;
  next = NaN;
  started = false;
  stepped = false;
  step(src) {
    this.stepped = true;
    this.next = this.started ? this.alpha * src + (1 - this.alpha) * this.prev : src;
    return this.next;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.started = true;
    this.prev = this.next;
  }
};
var ZlemaSource = class {
  constructor(zxLag) {
    this.zxLag = zxLag;
  }
  history = [];
  next = NaN;
  stepped = false;
  step(src) {
    this.stepped = true;
    this.next = src;
    const i = this.history.length;
    const lagged = i >= this.zxLag ? this.zxLag === 0 ? src : this.history[i - this.zxLag] : i === 0 ? src : this.history[0];
    return src + (src - lagged);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.history.push(this.next);
  }
};
function maStep(length, maType, t3a) {
  const of = (steps, step) => ({
    step,
    commit: () => {
      for (const m of steps)
        m.commit();
    }
  });
  switch (maType) {
    case "SMA":
      return new WindowSma(length);
    case "WMA": {
      const w = taStep.wma();
      return of([w], (v) => w.step(v, length));
    }
    case "DEMA": {
      const e1 = taStep.ema(length);
      const e2 = taStep.ema(length);
      return of([e1, e2], (v) => {
        const a = e1.step(v);
        return 2 * a - e2.step(a);
      });
    }
    case "TMA": {
      const s1 = new WindowSma(Math.ceil(length / 2));
      const s2 = new WindowSma(Math.floor(length / 2) + 1);
      return of([s1, s2], (v) => s2.step(s1.step(v)));
    }
    case "VAR":
      return new VarStep(2 / (length + 1));
    case "WWMA":
      return new WwmaStep(1 / length);
    case "ZLEMA": {
      const zxLag = length % 2 === 0 ? length / 2 : (length - 1) / 2;
      const zx = new ZlemaSource(zxLag);
      const e = taStep.ema(length);
      return of([zx, e], (v) => e.step(zx.step(v)));
    }
    case "TSF": {
      const l0 = taStep.linreg(length, 0);
      const l1 = taStep.linreg(length, 1);
      return of([l0, l1], (v) => {
        const a = l0.step(v);
        return a + (a - l1.step(v));
      });
    }
    case "HULL": {
      const halfLen = Math.max(Math.round(length / 2), 1);
      const sqrtLen = Math.max(Math.round(Math.sqrt(length)), 1);
      const w1 = taStep.wma();
      const w2 = taStep.wma();
      const w3 = taStep.wma();
      return of([w1, w2, w3], (v) => w3.step(2 * w1.step(v, halfLen) - w2.step(v, length), sqrtLen));
    }
    case "TILL": {
      const e = [1, 2, 3, 4, 5, 6].map(() => taStep.ema(length));
      const a = t3a;
      const c1 = -a * a * a;
      const c2 = 3 * a * a + 3 * a * a * a;
      const c3 = -6 * a * a - 3 * a - 3 * a * a * a;
      const c4 = 1 + 3 * a + a * a * a + 3 * a * a;
      return of(e, (v) => {
        const e1 = e[0].step(v);
        const e2 = e[1].step(e1);
        const e3 = e[2].step(e2);
        const e4 = e[3].step(e3);
        const e5 = e[4].step(e4);
        const e6 = e[5].step(e5);
        return c1 * e6 + c2 * e5 + c3 * e4 + c4 * e3;
      });
    }
    default:
      return taStep.ema(length);
  }
}
function study(inputs) {
  const { fastLength, slowLength, triggerLength, maType, t3Volume, showHistogram } = { ...defaultInputs, ...inputs };
  const warmup = slowLength;
  return {
    init() {
      const fast = maStep(fastLength, maType, t3Volume);
      const slow = maStep(slowLength, maType, t3Volume);
      const trigger = maStep(triggerLength, maType, t3Volume);
      const s = {
        fast,
        slow,
        trigger,
        hist: [],
        histPlot: [],
        macdPlot: [],
        triggerPlot: [],
        steps: [fast, slow, trigger],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.hist, s.histPlot, s.macdPlot, s.triggerPlot];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const close = bars[i].close;
      const m = s.fast.step(close) - s.slow.step(close);
      const tr = s.trigger.step(m);
      const h = m - tr;
      s.hist[i] = h;
      if (i < warmup) {
        s.histPlot[i] = { time: t, value: NaN };
        s.macdPlot[i] = { time: t, value: NaN };
        s.triggerPlot[i] = { time: t, value: NaN };
      } else {
        const prevHist = i > 0 ? s.hist[i - 1] : NaN;
        const rising = prevHist < h;
        const color = h >= 0 ? rising ? "#00E676" : "#B2DFDB" : rising ? "#FFCDD2" : "#EF5350";
        s.histPlot[i] = { time: t, value: showHistogram ? h : NaN, color };
        s.macdPlot[i] = { time: t, value: isNaN(m) ? NaN : m };
        s.triggerPlot[i] = { time: t, value: isNaN(tr) ? NaN : tr };
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        // the original draws no horizontal line (no hline)
        plots: { "histogram": s.histPlot.slice(), "macd": s.macdPlot.slice(), "trigger": s.triggerPlot.slice() }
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
var MacdReloaded = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MacdReloaded,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
