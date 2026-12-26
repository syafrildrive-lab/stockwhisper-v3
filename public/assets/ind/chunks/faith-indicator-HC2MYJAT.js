import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/faith-indicator.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  fastLen: 14,
  slowLen: 28
};
var inputConfig = [
  { id: "fastLen", type: "int", title: "Fast Length", defval: 14, min: 1 },
  { id: "slowLen", type: "int", title: "Slow Length", defval: 28, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Grade of Faith", color: "#2962FF", lineWidth: 5, style: "histogram" },
  { id: "plot1", title: "Signal", color: "#FF6D00", lineWidth: 1 }
];
var metadata = {
  title: "Faith Indicator",
  shortTitle: "Faith",
  overlay: false
};
function study(inputs) {
  const { fastLen, slowLen } = { ...defaultInputs, ...inputs };
  const warmup = slowLen + 9;
  return {
    init() {
      const s = {
        fast: taStep.ema(fastLen),
        slow: taStep.ema(slowLen),
        signal: new WindowSma(9),
        // fhl=20, shl=25, trnd=0.1, istrend = 0.1 * ATR(30)
        atr: taStep.atr(30),
        fh: taStep.hma(20),
        sh: taStep.hma(25),
        fhArr: [],
        shArr: [],
        faithPlot: [],
        signalPlot: [],
        bgColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.fast, s.slow, s.signal, s.atr, s.fh, s.sh];
      s.lists = [s.bgColors];
      s.series = [s.fhArr, s.shArr, s.faithPlot, s.signalPlot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.fast.step(b.close) - s.slow.step(b.close);
      const sig = s.signal.step(v);
      if (i < warmup)
        s.faithPlot[i] = { time, value: NaN };
      else {
        const color2 = v > 0 ? "#2962FF" : "#EF5350";
        s.faithPlot[i] = { time, value: v, color: color2 };
      }
      s.signalPlot[i] = { time, value: i < warmup || isNaN(sig) ? NaN : sig };
      const atrVal = s.atr.step(b.high, b.low, b.close);
      s.fhArr[i] = s.fh.step(b.close);
      s.shArr[i] = s.sh.step(b.close);
      if (i < 1 || isNaN(atrVal))
        return;
      const istrend = 0.1 * atrVal;
      const fh = s.fhArr[i];
      const fhPrev = s.fhArr[i - 1];
      const sh = s.shArr[i];
      const shPrev = s.shArr[i - 1];
      if (isNaN(fh) || isNaN(fhPrev) || isNaN(sh) || isNaN(shPrev))
        return;
      const fangle = fh - fhPrev;
      const sangle = sh - shPrev;
      const ftrend = fangle > istrend ? 1 : fangle < -istrend ? -1 : 0;
      const strend = sangle > istrend ? 1 : sangle < -istrend ? -1 : 0;
      const hullag = ftrend + strend;
      let color;
      if (hullag === 2)
        color = "rgba(33,150,243,0.15)";
      else if (hullag === 1)
        color = "rgba(38,166,154,0.1)";
      else if (hullag === 0)
        color = "rgba(120,123,134,0.05)";
      else if (hullag === -1)
        color = "rgba(128,0,0,0.1)";
      else
        color = "rgba(239,83,80,0.15)";
      s.bgColors.push({ time, color });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.faithPlot.slice(), "plot1": s.signalPlot.slice() },
        bgColors: s.bgColors.slice()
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
var FaithIndicator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  FaithIndicator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
