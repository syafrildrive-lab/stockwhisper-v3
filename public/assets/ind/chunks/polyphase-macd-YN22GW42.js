import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/polyphase-macd.ts
import { array } from "oakscriptjs";
var DEF_ZERO = "rgba(120, 123, 134, 0.5)";
var defaultInputs = {
  source: "close",
  phases: 1,
  fastLength: 12,
  slowLength: 26,
  signalLength: 9,
  oscillatorStyle: "EMA",
  signalStyle: "EMA",
  macdColor: "#2962FF",
  signalColor: "#FF6D00",
  risingUp: "#26A69A",
  risingDown: "#B2DFDB",
  fallingDown: "#FF5252",
  fallingUp: "#FFCDD2",
  zeroLine: DEF_ZERO
};
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close", group: "Global" },
  { id: "phases", type: "int", title: "Phases", defval: 1, min: 1, group: "Global" },
  { id: "fastLength", type: "int", title: "Fast Length", defval: 12, min: 1, group: "Polyphase MACD" },
  { id: "slowLength", type: "int", title: "Slow Length", defval: 26, min: 2, group: "Polyphase MACD" },
  { id: "signalLength", type: "int", title: "Signal Smoothing", defval: 9, min: 1, group: "Polyphase MACD" },
  { id: "oscillatorStyle", type: "string", title: "Oscillator MA Type", defval: "EMA", options: ["SMA", "EMA"], group: "Polyphase MACD" },
  { id: "signalStyle", type: "string", title: "Signal MA Type", defval: "EMA", options: ["SMA", "EMA"], group: "Polyphase MACD" },
  { id: "macdColor", type: "color", title: "MACD", defval: "#2962FF", group: "Visuals" },
  { id: "signalColor", type: "color", title: "Signal", defval: "#FF6D00", group: "Visuals" },
  { id: "risingUp", type: "color", title: "Histogram", defval: "#26A69A", group: "Visuals" },
  { id: "risingDown", type: "color", title: "Histogram (>= 0, falling)", defval: "#B2DFDB", group: "Visuals" },
  { id: "fallingDown", type: "color", title: "Histogram (< 0, falling)", defval: "#FF5252", group: "Visuals" },
  { id: "fallingUp", type: "color", title: "Histogram (< 0, rising)", defval: "#FFCDD2", group: "Visuals" },
  { id: "zeroLine", type: "color", title: "Zero Line", defval: DEF_ZERO, group: "Visuals" }
];
var plotConfig = [
  { id: "plot0", title: "Histogram", color: "#26A69A", lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Signal", color: "#FF6D00", lineWidth: 1 },
  { id: "plot2", title: "MACD", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Polyphase MACD (PMACD)",
  shortTitle: "Polyphase MACD (PMACD)",
  overlay: false
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var nz = (x, y) => isNaN(x) ? y : x;
var unshiftPop = (self, value) => {
  self.pop();
  self.unshift(value);
};
var emaStep = (self, source, period) => {
  const alpha = 2 / (period + 1);
  const iAlpha = 1 - alpha;
  return source * alpha + nz(self, source) * iAlpha;
};
var arraySma = (self, period) => period < self.length ? array.avg(array.slice(self, 0, period)) : array.avg(self);
var filter = (source, inputArray, inputVariable, period, style) => style === "SMA" ? arraySma(inputArray, period) : emaStep(inputVariable, source, period);
var WeightedSite = class _WeightedSite {
  constructor(weighted) {
    this.weighted = weighted;
  }
  hist = [];
  value = NaN;
  firstSource = NaN;
  call(barIndex, source, length) {
    const hist = this.hist;
    hist.push(source);
    if (hist.length > length && hist.length > 1)
      hist.shift();
    const maxLength = Math.min(barIndex, length - 1);
    if (!isNaN(source)) {
      if (isNaN(this.firstSource))
        this.firstSource = source;
      const firstSource = this.firstSource;
      const at = (k) => {
        const j = hist.length - 1 - k;
        return nz(j >= 0 ? hist[j] : NaN, firstSource);
      };
      let sum = 0;
      if (this.weighted) {
        let weight = 0;
        for (let k = 0; k <= maxLength; k++) {
          const w = maxLength + 1 - k;
          weight += w;
          sum += at(k) * w;
        }
        this.value = sum / weight;
      } else {
        const w = 1 / (maxLength + 1);
        for (let k = 0; k <= maxLength; k++)
          sum += at(k) * w;
        this.value = sum;
      }
    }
    return this.value;
  }
  clone() {
    const c = new _WeightedSite(this.weighted);
    c.hist = this.hist.slice();
    c.value = this.value;
    c.firstSource = this.firstSource;
    return c;
  }
};
var OutputFilterSite = class _OutputFilterSite {
  constructor(wma = new WeightedSite(true), sma = new WeightedSite(false)) {
    this.wma = wma;
    this.sma = sma;
  }
  call(barIndex, source, phases) {
    return this.sma.call(barIndex, this.wma.call(barIndex, source, phases), phases);
  }
  clone() {
    return new _OutputFilterSite(this.wma.clone(), this.sma.clone());
  }
};
var fin = (v) => Number.isFinite(v) ? v : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.source);
  const { phases, fastLength, slowLength, signalLength, oscillatorStyle, signalStyle } = cfg;
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const s = {
        plot0: [],
        plot1: [],
        plot2: [],
        steps: [],
        lists: [],
        series: [],
        vars: {
          macdPhases: [],
          ready: false,
          macdFilter: new OutputFilterSite(),
          signalFilter: new OutputFilterSite(),
          histFilter: new OutputFilterSite(),
          prevHist: NaN,
          histColor: ""
        }
      };
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    copyVars: (v) => ({
      ...v,
      macdPhases: v.macdPhases.map((m) => ({ ...m, source: m.source.slice(), macd: m.macd.slice() })),
      macdFilter: v.macdFilter.clone(),
      signalFilter: v.signalFilter.clone(),
      histFilter: v.histFilter.clone()
    }),
    bar(s, i, bars) {
      const v = s.vars;
      const source = value(bars[i]);
      const phase = i % phases;
      if (!v.ready) {
        v.macdPhases.push({
          source: array.new_float(Math.max(fastLength, slowLength), source),
          fast: NaN,
          slow: NaN,
          macd: array.new_float(signalLength, 0),
          signal: NaN,
          hist: NaN
        });
        v.ready = v.macdPhases.length === phases;
      }
      const m = v.macdPhases[phase];
      unshiftPop(m.source, source);
      m.fast = filter(source, m.source, m.fast, fastLength, oscillatorStyle);
      m.slow = filter(source, m.source, m.slow, slowLength, oscillatorStyle);
      const newMacd = m.fast - m.slow;
      unshiftPop(m.macd, newMacd);
      const newSignal = filter(newMacd, m.macd, m.signal, signalLength, signalStyle);
      m.signal = newSignal;
      m.hist = newMacd - newSignal;
      const macd = v.macdFilter.call(i, m.macd[0], phases);
      const signal = v.signalFilter.call(i, m.signal, phases);
      const hist = v.histFilter.call(i, m.hist, phases);
      const ref = nz(v.prevHist, hist);
      if (ge(hist, 0)) {
        v.histColor = ge(hist, ref) ? cfg.risingUp : cfg.risingDown;
      } else {
        v.histColor = le(hist, ref) ? cfg.fallingDown : cfg.fallingUp;
      }
      v.prevHist = hist;
      const time = bars[i].time;
      s.plot0[i] = { time, value: fin(hist), color: v.histColor };
      s.plot1[i] = { time, value: fin(signal), color: cfg.signalColor };
      s.plot2[i] = { time, value: fin(macd), color: cfg.macdColor };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [{ value: 0, options: { title: "Zero Line", color: cfg.zeroLine, linestyle: "dashed" } }]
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
var PolyphaseMacd = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PolyphaseMacd,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
