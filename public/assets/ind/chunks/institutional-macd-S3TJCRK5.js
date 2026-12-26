import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/institutional-macd.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastLength: 12,
  slowLength: 26,
  signalLength: 9,
  src: "close",
  zScoreLength: 50,
  zScoreThreshold: 1,
  showZHistogram: true,
  showZLines: true,
  showZBands: true
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "MACD Fast Length", defval: 12 },
  { id: "slowLength", type: "int", title: "MACD Slow Length", defval: 26 },
  { id: "signalLength", type: "int", title: "Signal Smoothing Length", defval: 9 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "zScoreLength", type: "int", title: "Z-Score Lookback Length", defval: 50 },
  { id: "zScoreThreshold", type: "float", title: "Z-Score Threshold Level", defval: 1, min: 0.1, step: 0.1 },
  { id: "showZHistogram", type: "bool", title: "Show Z-Scored Histogram", defval: true },
  { id: "showZLines", type: "bool", title: "Show Z-Scored MACD Lines", defval: true },
  { id: "showZBands", type: "bool", title: "Show \xB1Z Threshold Bands", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Z-Score Histogram", color: "#26A69A", lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Z-MACD Line", color: "#2962FF", lineWidth: 1 },
  { id: "plot2", title: "Z-Signal Line", color: "#FF6D00", lineWidth: 1 },
  { id: "plot3", title: "+Z Threshold", color: "#26A69A", lineWidth: 1 },
  { id: "plot4", title: "-Z Threshold", color: "#FF5252", lineWidth: 1 }
];
var ZERO_COLOR = String(color.new("#787B86", 50));
var metadata = {
  title: "Institutional MACD (Z-Score Edition) [VolumeVigilante]",
  shortTitle: "Institutional MACD (Z-Score Edition) [VolumeVigilante]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var lt = (a, b) => b - a > EPS;
var ZScore = class {
  sums = taStep.sum();
  squares = taStep.sum();
  len;
  constructor(length) {
    taStep.sma().step(0, length);
    taStep.stdev().step(0, length);
    this.len = Math.floor(length);
  }
  step(x) {
    const len = this.len;
    const sum = this.sums.step(x, len);
    const sq = this.squares.step(Number.isFinite(x) ? x * x : NaN, len);
    const mean = sum / len;
    const variance = sq / len - mean * mean;
    const sd = Number.isNaN(variance) ? NaN : variance > 0 ? Math.sqrt(variance) : 0;
    return (x - mean) / sd;
  }
  commit() {
    this.sums.commit();
    this.squares.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const plotValue = (v) => Number.isFinite(v) ? v : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const fast = taStep.ema(cfg.fastLength);
      const slow = taStep.ema(cfg.slowLength);
      const sig = taStep.ema(cfg.signalLength);
      const zH = new ZScore(cfg.zScoreLength);
      const zM = new ZScore(cfg.zScoreLength);
      const zS = new ZScore(cfg.zScoreLength);
      const s = {
        fast,
        slow,
        sig,
        zH,
        zM,
        zS,
        zHist: [],
        plots: [[], [], [], [], []],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [fast, slow, sig, zH, zM, zS],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.zHist, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = value(b);
      const macdLine = s.fast.step(v) - s.slow.step(v);
      const signalLine = s.sig.step(macdLine);
      const hist = macdLine - signalLine;
      const zHist = s.zH.step(hist);
      const macdZ = s.zM.step(macdLine);
      const signalZ = s.zS.step(signalLine);
      s.zHist[i] = zHist;
      const prev = i > 0 ? s.zHist[i - 1] : NaN;
      const isRising = i > 0 && gt(zHist, prev);
      const c = ge(zHist, 0) ? isRising ? "#26A69A" : "#B2DFDB" : isRising ? "#FFCDD2" : "#FF5252";
      s.plots[0][i] = { time, value: cfg.showZHistogram ? plotValue(zHist) : NaN, color: c };
      s.plots[1][i] = { time, value: cfg.showZLines ? plotValue(macdZ) : NaN };
      s.plots[2][i] = { time, value: cfg.showZLines ? plotValue(signalZ) : NaN };
      s.plots[3][i] = { time, value: cfg.showZBands ? cfg.zScoreThreshold : NaN };
      s.plots[4][i] = { time, value: cfg.showZBands ? -cfg.zScoreThreshold : NaN };
      const flags = [
        gt(zHist, cfg.zScoreThreshold),
        lt(zHist, -cfg.zScoreThreshold),
        zHist > 0 && prev <= 0,
        zHist < 0 && prev >= 0
      ];
      for (let k = 0; k < 4; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice()
        },
        hlines: [{ value: 0, options: { title: "Zero", color: ZERO_COLOR, linestyle: "dashed" } }],
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "Z-Score > Threshold", message: "Z-Score is above threshold (Overbought)" },
  { id: "alert1", title: "Z-Score < Threshold", message: "Z-Score is below threshold (Oversold)" },
  { id: "alert2", title: "Z-Score Bull Cross", message: "Z-Score crossed above 0" },
  { id: "alert3", title: "Z-Score Bear Cross", message: "Z-Score crossed below 0" }
];
var InstitutionalMacd = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  createRun
};
export {
  InstitutionalMacd,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
