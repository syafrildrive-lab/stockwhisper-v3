import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/htc-peppermint-07-cci-w-signal-s-r-rsi.ts
import { taStep, taCore, compare } from "oakscriptjs";
var defaultInputs = {
  rsiLength: 9,
  rsiOverbought: 70,
  rsiOversold: 30,
  rsiSource: "close",
  cciLength: 20,
  cciOverbought: 100,
  cciOversold: -100,
  cciSource: "close"
};
var inputConfig = [
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 9 },
  { id: "rsiOverbought", type: "int", title: "RSI Overbought Level", defval: 70 },
  { id: "rsiOversold", type: "int", title: "RSI Oversold Level", defval: 30 },
  { id: "rsiSource", type: "source", title: "RSI Source", defval: "close" },
  { id: "cciLength", type: "int", title: "CCI Length", defval: 20 },
  { id: "cciOverbought", type: "int", title: "CCI Overbought Level", defval: 100 },
  { id: "cciOversold", type: "int", title: "CCI Oversold Level", defval: -100 },
  { id: "cciSource", type: "source", title: "CCI Source", defval: "close" }
];
var RSI_COLOR = "rgb(20, 126, 168)";
var CCI_COLOR = "#1b1b1b";
var LEVEL_COLOR = "rgb(71, 71, 71)";
var OB_BG = "#4d4b4b1a";
var OS_BG = "#2ca4b41a";
var OB_SHAPE = "#ee4444e7";
var OS_SHAPE = "#0ea8a1";
var plotConfig = [
  { id: "plot0", title: "RSI", color: RSI_COLOR, lineWidth: 1 },
  { id: "plot1", title: "CCI", color: CCI_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "HTC peppermint_07 CCI w signal + s&r RSI ",
  shortTitle: "HTC peppermint_07 CCI w signal + s&r RSI ",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var CciStep = class {
  mean;
  len;
  values = [];
  pending = NaN;
  stepped = false;
  last = 0;
  next = 0;
  constructor(length) {
    taCore.cci([], length);
    this.len = Math.floor(length);
    this.mean = new WindowSma(length);
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    this.next = this.last;
    const mean = this.mean.step(value);
    const n = this.values.length;
    if (n < this.len - 1 || Number.isNaN(mean))
      return NaN;
    let sum = 0;
    for (let k = 0; k < this.len; k++)
      sum += Math.abs((k === 0 ? value : this.values[n - k]) - mean);
    const d = sum / this.len;
    if (Number.isNaN(d))
      return NaN;
    if (!compare.eq(d, 0))
      this.next = (value - mean) / (0.015 * d);
    return this.next;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.last = this.next;
    this.mean.commit();
    this.values.push(this.pending);
    if (this.values.length > this.len * 2 + 1024)
      this.values = this.values.slice(-this.len);
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const rsiSrc = barSource(cfg.rsiSource);
  const cciSrc = barSource(cfg.cciSource);
  return {
    fullRunReason: () => isBarSource(cfg.rsiSource) && isBarSource(cfg.cciSource) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(cfg.rsiLength);
      const cci = new CciStep(cfg.cciLength);
      const s = {
        rsi,
        cci,
        plot0: [],
        plot1: [],
        bgColors: [],
        markers: [],
        steps: [rsi, cci],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors, s.markers];
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const rsi = s.rsi.step(rsiSrc(b));
      const cci = s.cci.step(cciSrc(b));
      if (gt(rsi, cfg.rsiOverbought))
        s.bgColors.push({ time: t, color: OB_BG });
      if (lt(rsi, cfg.rsiOversold))
        s.bgColors.push({ time: t, color: OS_BG });
      if (gt(rsi, cfg.rsiOverbought) && gt(cci, cfg.cciOverbought) && !isNaN(rsi) && rsi !== 0) {
        s.markers.push({ time: t, position: "top", shape: "labelUp", color: OB_SHAPE });
      }
      if (lt(rsi, cfg.rsiOversold) && lt(cci, cfg.cciOversold) && !isNaN(rsi) && rsi !== 0) {
        s.markers.push({ time: t, position: "bottom", shape: "labelDown", color: OS_SHAPE });
      }
      s.plot0[i] = { time: t, value: rsi, color: RSI_COLOR };
      s.plot1[i] = { time: t, value: cci, color: CCI_COLOR };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [
          { value: cfg.cciOverbought, options: { title: "CCI Overbought", color: LEVEL_COLOR, linestyle: "dotted" } },
          { value: cfg.cciOversold, options: { title: "CCI Oversold", color: LEVEL_COLOR, linestyle: "dotted" } }
        ],
        bgColors: s.bgColors.slice(),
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
var HtcPeppermint07CciRsi = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  HtcPeppermint07CciRsi,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
