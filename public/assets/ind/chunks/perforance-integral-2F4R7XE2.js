import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/perforance-integral.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 50,
  weightStart: 1,
  weightMiddle: 1,
  positionMiddle: 25,
  weightEnd: 1,
  upperThreshold: 1.5,
  lowerThreshold: -1.5,
  emaLength: 2
};
var inputConfig = [
  { id: "length", type: "int", title: "length of calculation", defval: 50 },
  { id: "weightStart", type: "float", title: "weight oldest", defval: 1, step: 0.05 },
  { id: "weightMiddle", type: "float", title: "weight on middle", defval: 1, step: 0.05 },
  { id: "positionMiddle", type: "int", title: "position of midle", defval: 25 },
  { id: "weightEnd", type: "float", title: "weight newest", defval: 1, step: 0.05 },
  { id: "upperThreshold", type: "float", title: "upper threshold", defval: 1.5, step: 0.1 },
  { id: "lowerThreshold", type: "float", title: "lower threshold", defval: -1.5, step: 0.1 },
  { id: "emaLength", type: "int", title: "ema length", defval: 2, step: 1 }
];
var plotConfig = [
  { id: "plot0", title: "indicator", color: color.red, lineWidth: 1 },
  { id: "plot1", title: "vol", color: color.blue, lineWidth: 1 }
];
var metadata = {
  title: "Perforance integral",
  shortTitle: "Iperf",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, weightStart, weightMiddle, positionMiddle, weightEnd } = cfg;
  const performance = new Array(length);
  const volatility = new Array(length);
  const fin = (x) => Number.isFinite(x) ? x : NaN;
  return {
    init() {
      const trStep = taStep.tr(true);
      const ema = taStep.ema(cfg.emaLength);
      const up = taStep.crossover();
      const down = taStep.crossunder();
      const s = {
        trStep,
        ema,
        up,
        down,
        tr: [],
        close: [],
        plot0: [],
        plot1: [],
        steps: [trStep, ema, up, down],
        vars: { trend: 0 },
        lists: [],
        series: []
      };
      s.series = [s.tr, s.close, s.plot0, s.plot1];
      return s;
    },
    bar(s, bar, bars) {
      if (length < 1) {
        throw new Error("The script attempts to reference historical data that is too far from the current bar (-1 bars back). The history-referencing length for the expression must be a value between 0 and 10000.");
      }
      const b = bars[bar];
      const tr = s.tr;
      const close = s.close;
      tr[bar] = s.trStep.step(b.high, b.low, b.close);
      close[bar] = b.close;
      const at = (a, j) => j >= 0 ? a[j] : NaN;
      for (let i = 0; i < length; i++) {
        performance[i] = i === 0 ? (b.open - b.close) / b.open : (close[bar] - at(close, bar - i)) / at(close, bar - i) / (i + 1);
        volatility[i] = Math.abs(at(tr, bar - i)) / at(close, bar - i);
      }
      let v = 0;
      for (let i = 0; i < length; i++)
        v = v + volatility[i];
      let sum = 0;
      for (let i = 0; i < length; i++) {
        if (i <= positionMiddle) {
          sum = sum + performance[i] * ((weightMiddle - weightEnd) / positionMiddle * i + weightEnd) / volatility[i];
        } else {
          sum = sum + performance[i] * ((weightStart - weightMiddle) / positionMiddle * (i - weightMiddle) + weightMiddle) / volatility[i];
        }
      }
      const sumRatio = s.ema.step(sum);
      const up = s.up.step(sumRatio, cfg.upperThreshold);
      const down = s.down.step(sumRatio, cfg.lowerThreshold);
      if (up)
        s.vars.trend = 1;
      if (down)
        s.vars.trend = -1;
      s.plot0[bar] = { time: b.time, value: fin(sumRatio), color: s.vars.trend > 0 ? color.green : color.red };
      s.plot1[bar] = { time: b.time, value: fin(v) };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [
          { value: cfg.upperThreshold, options: { title: "lower threshold", color: String(color.rgb(30, 148, 245, 50)), linestyle: "solid" } },
          { value: cfg.lowerThreshold, options: { title: "upper threshold", color: String(color.rgb(252, 153, 4, 50)), linestyle: "solid" } }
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
var PerforanceIntegral = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PerforanceIntegral,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
