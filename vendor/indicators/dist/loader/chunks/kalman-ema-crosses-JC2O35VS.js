import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/kalman-ema-crosses.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  ema1len: 15,
  ema2len: 25,
  proc: 50,
  measure: 10,
  kalmanusage: 1
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "ema1len", type: "int", title: "EMA 1 Length", defval: 15 },
  { id: "ema2len", type: "int", title: "EMA 2 Length", defval: 25 },
  { id: "proc", type: "float", title: "Process Noise", defval: 50, step: 0.01 },
  { id: "measure", type: "float", title: "Measurement Noise", defval: 10 },
  { id: "kalmanusage", type: "int", title: "Price kalman on EMA 1 or 2", defval: 1, min: 1, max: 2 }
];
var BULL = String(color.rgb(49, 133, 228));
var BEAR = String(color.rgb(132, 3, 158));
var plotConfig = [
  { id: "plot0", title: "EMA 1 Kalman", color: BULL, lineWidth: 2 },
  { id: "plot1", title: "EMA 2 Kalman", color: BULL, lineWidth: 2 }
];
var metadata = {
  title: "Kalman Ema Crosses - [JTCAPITAL]",
  shortTitle: "Kalman Ema Crosses - [JTCAPITAL]",
  overlay: true
};
function kalmanInit(k, source) {
  if (isNaN(k.state)) {
    k.state = source;
    k.error = 1;
  }
}
function kalmanStep(k, source, proc, measure) {
  const predstate = k.state;
  const prederror = k.error + proc;
  const kg = prederror / (prederror + measure);
  k.state = predstate + kg * (source - predstate);
  k.error = (1 - kg) * prederror;
  return k.state;
}
function emaStep(e, len, mult, x) {
  if (!Number.isFinite(x))
    return NaN;
  if (e.count < len) {
    e.sum += x;
    e.count++;
    if (e.count < len)
      return NaN;
    e.value = e.sum / len;
    return e.value;
  }
  e.value = (x - e.value) * mult + e.value;
  return e.value;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const { proc, measure, kalmanusage } = cfg;
  const len1 = Math.floor(cfg.ema1len);
  const mult1 = 2 / (len1 + 1);
  const len2 = Math.floor(cfg.ema2len);
  const mult2 = 2 / (len2 + 1);
  const bullFill = String(color.rgb(49, 133, 228, 30));
  const bearFill = String(color.rgb(132, 3, 158, 30));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const up = taStep.crossover();
      const down = taStep.crossover();
      const s = {
        up,
        down,
        plot0: [],
        plot1: [],
        fillColors: [],
        steps: [up, down],
        // var float[] state = array.new_float(1, na), error = array.new_float(1, 100.0) (and state2 / error2)
        vars: {
          k1: { state: NaN, error: 100 },
          k2: { state: NaN, error: 100 },
          e1: { count: 0, sum: 0, value: NaN },
          e2: { count: 0, sum: 0, value: NaN },
          trend: 0
        },
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const { k1, k2 } = v;
      const src = value(bars[i]);
      if (kalmanusage === 1)
        kalmanInit(k1, src);
      if (kalmanusage === 2)
        kalmanInit(k2, src);
      const pricekalman = kalmanusage === 1 ? kalmanStep(k1, src, proc, measure) : kalmanusage === 2 ? kalmanStep(k2, src, proc, measure) : NaN;
      const ema1 = emaStep(v.e1, len1, mult1, pricekalman);
      const ema2 = emaStep(v.e2, len2, mult2, pricekalman);
      kalmanInit(k1, ema1);
      kalmanInit(k2, ema2);
      const ema1kalman = kalmanStep(k1, ema1, proc, measure);
      const ema2kalman = kalmanStep(k2, ema2, proc, measure);
      const up = s.up.step(ema1kalman, ema2kalman);
      const down = s.down.step(ema2kalman, ema1kalman);
      if (up)
        v.trend = 1;
      if (down)
        v.trend = -1;
      const tr = v.trend;
      const lineColor = tr > 0 ? BULL : tr < 0 ? BEAR : color.gray;
      const time = bars[i].time;
      s.plot0[i] = { time, value: ema1kalman, color: lineColor };
      s.plot1[i] = { time, value: ema2kalman, color: lineColor };
      s.fillColors[i] = tr > 0 ? bullFill : tr < 0 ? bearFill : color.gray;
    },
    copyVars: (v) => ({ k1: { ...v.k1 }, k2: { ...v.k2 }, e1: { ...v.e1 }, e2: { ...v.e2 }, trend: v.trend }),
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "Plots Background" }, colors: s.fillColors.slice() }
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
var KalmanEmaCrosses = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  KalmanEmaCrosses,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
