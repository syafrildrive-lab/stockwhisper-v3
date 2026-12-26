import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fisher-volume-transform-alphanatt.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fisherPeriod: 10,
  volumeWeight: 0.7,
  smoothing: 3
};
var inputConfig = [
  { id: "fisherPeriod", type: "int", title: "Fisher Period", defval: 10, min: 5, max: 30 },
  { id: "volumeWeight", type: "float", title: "Volume Weight", defval: 0.7, min: 0.1, max: 1, step: 0.1 },
  { id: "smoothing", type: "int", title: "Smoothing", defval: 3, min: 1, max: 10 }
];
var BULL = "#00F1FF";
var BEAR = "#FF019A";
var LAYERS = [1, 0.89, 0.78, 0.67, 0.56, 0.44, 0.33, 0.22, 0.11];
var FILL_TRANSP = [75, 78, 81, 84, 87, 90, 93, 96, 98];
var plotConfig = [
  { id: "plot0", title: "Zero", color: color.gray, lineWidth: 1 },
  ...LAYERS.map((k, j) => ({ id: `plot${1 + j}`, title: `Positive Layer ${Math.round(k * 100)}%`, color: BULL, lineWidth: 1, display: "none" })),
  ...LAYERS.map((k, j) => ({ id: `plot${10 + j}`, title: `Negative Layer ${Math.round(k * 100)}%`, color: BEAR, lineWidth: 1, display: "none" })),
  { id: "plot19", title: "Histogram", color: BULL, lineWidth: 3, style: "histogram" },
  { id: "plot20", title: "Fisher Transform", color: BULL, lineWidth: 2 },
  { id: "plot21", title: "Signal", color: String(color.new(BULL, 30)), lineWidth: 1 }
];
var metadata = {
  title: "Fisher Volume Transform | AlphaNatt",
  shortTitle: "FVT | AlphaNatt",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
var bullZero = color.new(BULL, 100);
var bullFull = color.new(BULL, 0);
var bearFull = color.new(BEAR, 0);
var bearZero = color.new(BEAR, 100);
var sigBull = String(color.new(BULL, 30));
var sigBear = String(color.new(BEAR, 30));
var fin = (v) => Number.isFinite(v) ? v : NaN;
function study(inputs) {
  const { fisherPeriod, volumeWeight, smoothing } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        volSma: taStep.sma(),
        highest: taStep.highest(),
        lowest: taStep.lowest(),
        smooth: taStep.ema(smoothing),
        sig: taStep.ema(smoothing * 2),
        osc: [],
        signal: [],
        plots: Array.from({ length: 22 }, () => []),
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.volSma, s.highest, s.lowest, s.smooth, s.sig];
      s.lists = s.times;
      s.series = [s.osc, s.signal, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const volume = b.volume ?? NaN;
      const volSma = s.volSma.step(volume, fisherPeriod);
      const src = b.close * (1 - volumeWeight) + b.close * (volume / volSma) * volumeWeight;
      const highest = s.highest.step(src, fisherPeriod);
      const lowest = s.lowest.step(src, fisherPeriod);
      const rangee = highest - lowest;
      let normalized = ne(rangee, 0) ? ((src - lowest) / rangee - 0.5) * 2 : 0;
      normalized = Math.max(Math.min(normalized, 0.999), -0.999);
      const fisher = 0.5 * Math.log((1 + normalized) / (1 - normalized));
      const osc = s.smooth.step(fisher) * 25;
      const signal = s.sig.step(osc);
      s.osc[i] = osc;
      s.signal[i] = signal;
      const p = s.plots;
      p[0][i] = { time, value: 0, color: color.gray };
      for (let j = 0; j < 9; j++)
        p[1 + j][i] = { time, value: gt(osc, 0) ? fin(osc * LAYERS[j]) : 0 };
      for (let j = 0; j < 9; j++)
        p[10 + j][i] = { time, value: lt(osc, 0) ? fin(osc * LAYERS[j]) : 0 };
      p[19][i] = {
        time,
        value: fin(osc),
        color: gt(osc, 0) ? String(color.from_gradient(osc, 0, 100, bullZero, bullFull)) : String(color.from_gradient(osc, -100, 0, bearFull, bearZero))
      };
      p[20][i] = { time, value: fin(osc), color: gt(osc, 0) ? BULL : BEAR };
      p[21][i] = { time, value: fin(signal), color: gt(osc, signal) ? sigBull : sigBear };
      const po = i > 0 ? s.osc[i - 1] : NaN;
      const ps = i > 0 ? s.signal[i - 1] : NaN;
      const flags = [osc > 0 && po <= 0, osc < 0 && po >= 0, osc > signal && po <= ps, osc < signal && po >= ps];
      for (let k = 0; k < 4; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((p, j) => {
        plots[`plot${j}`] = p.slice();
      });
      const fills = [
        ...FILL_TRANSP.map((tr, j) => ({ plot1: `plot${1 + j}`, plot2: j < 8 ? `plot${2 + j}` : "plot0", color: String(color.new(BULL, tr)) })),
        ...FILL_TRANSP.map((tr, j) => ({ plot1: `plot${10 + j}`, plot2: j < 8 ? `plot${11 + j}` : "plot0", color: String(color.new(BEAR, tr)) }))
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills,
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
  { id: "alert0", title: "Fisher Bull Cross", message: "Fisher Transform crossed above zero" },
  { id: "alert1", title: "Fisher Bear Cross", message: "Fisher Transform crossed below zero" },
  { id: "alert2", title: "Signal Cross Up", message: "Fisher crossed above signal" },
  { id: "alert3", title: "Signal Cross Down", message: "Fisher crossed below signal" }
];
var FisherVolumeTransformAlphanatt = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  FisherVolumeTransformAlphanatt,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
