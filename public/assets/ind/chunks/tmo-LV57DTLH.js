import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/tmo.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  calcLength: 5,
  smoothLength: 3
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 14 },
  { id: "calcLength", type: "int", title: "Calculation Length", defval: 5 },
  { id: "smoothLength", type: "int", title: "Smooth Length", defval: 3 }
];
var plotConfig = [
  { id: "plot0", title: "Main", color: color.green, lineWidth: 2 },
  { id: "plot1", title: "Signal", color: color.green, lineWidth: 1 },
  { id: "plot2", title: "Zero Line", color: color.gray, lineWidth: 1 },
  { id: "plot3", title: "Overbought", color: color.gray, lineWidth: 1 },
  { id: "plot4", title: "Oversold", color: color.gray, lineWidth: 1 },
  { id: "plot5", title: "Overbought Line", color: color.gray, lineWidth: 1 },
  { id: "plot6", title: "Oversold Line", color: color.gray, lineWidth: 1 }
];
var metadata = {
  title: "TMO (True Momentum Oscillator)",
  shortTitle: "TMO",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, calcLength, smoothLength } = cfg;
  const step = length >= 0 ? 1 : -1;
  const cloudUp = String(color.new(color.green, 80));
  const cloudDown = String(color.new(color.red, 80));
  const ob = Math.round(length * 0.7);
  const os = -ob;
  return {
    init() {
      const s = {
        ema5: taStep.ema(calcLength),
        main: taStep.ema(smoothLength),
        signal: taStep.ema(smoothLength),
        plots: Array.from({ length: 7 }, () => []),
        cloud: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.ema5, s.main, s.signal];
      s.series = [...s.plots, s.cloud];
      return s;
    },
    bar(s, b, bars) {
      const c = bars[b].close;
      let sum = 0;
      for (let i = 0; step > 0 ? i <= length : i >= length; i += step) {
        if (i < 0)
          throw new Error(`Invalid number of bars back: ${i}`);
        const o = b - i >= 0 ? bars[b - i].open : NaN;
        sum += gt(c, o) ? 1 : lt(c, o) ? -1 : 0;
      }
      const ema5 = s.ema5.step(sum);
      const mainVal = s.main.step(ema5);
      const signalVal = s.signal.step(mainVal);
      const up = gt(mainVal, signalVal);
      const lineColor = up ? color.green : color.red;
      const time = bars[b].time;
      s.plots[0][b] = { time, value: mainVal, color: lineColor };
      s.plots[1][b] = { time, value: signalVal, color: lineColor };
      s.plots[2][b] = { time, value: 0, color: color.gray };
      s.plots[3][b] = { time, value: ob, color: color.gray };
      s.plots[4][b] = { time, value: os, color: color.gray };
      s.plots[5][b] = { time, value: length, color: color.gray };
      s.plots[6][b] = { time, value: -length, color: color.gray };
      s.cloud[b] = up ? cloudUp : cloudDown;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: Object.fromEntries(s.plots.map((p, k) => [`plot${k}`, p.slice()])),
        fills: [
          // fill(p_main, p_signal, main_val > signal_val ? color.new(color.green, 80) : color.new(color.red, 80))
          { plot1: "plot0", plot2: "plot1", colors: s.cloud.slice() },
          // fill(p_ob, p_obLine, color.new(color.red, 90)); fill(p_osLine, p_os, color.new(color.green, 90))
          { plot1: "plot3", plot2: "plot5", options: { color: String(color.new(color.red, 90)) } },
          { plot1: "plot6", plot2: "plot4", options: { color: String(color.new(color.green, 90)) } }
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
var TrueMomentumOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TrueMomentumOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
