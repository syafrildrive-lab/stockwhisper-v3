import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/wavefunction-macd.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  maType: "WMA",
  fastLength: 12,
  slowLength: 26,
  signalLength: 9,
  phaseSmoothing: 5
};
var inputConfig = [
  { id: "maType", type: "string", title: "Moving Average Type", defval: "WMA", options: ["SMA", "EMA", "WMA"] },
  { id: "fastLength", type: "int", title: "Fast MA Length", defval: 12 },
  { id: "slowLength", type: "int", title: "Slow MA Length", defval: 26 },
  { id: "signalLength", type: "int", title: "Signal Smoothing Length", defval: 9 },
  { id: "phaseSmoothing", type: "int", title: "Phase Shift Smoothing Length", defval: 5 }
];
var MACD_COLOR = String(color.rgb(33, 243, 226));
var SIGNAL_COLOR = String(color.rgb(211, 12, 255));
var STRONG_BULL = String(color.rgb(180, 198, 22));
var WEAK_BULL = String(color.rgb(223, 246, 19));
var STRONG_BEAR = "#bf1e7c";
var WEAK_BEAR = "#ff0f9b";
var BULL_DOT = String(color.rgb(51, 255, 0));
var BEAR_DOT = String(color.rgb(255, 0, 0));
var plotConfig = [
  { id: "plot0", title: "Quantum MACD Line", color: MACD_COLOR, lineWidth: 1 },
  { id: "plot1", title: "Phase Signal Line", color: SIGNAL_COLOR, lineWidth: 1 },
  { id: "plot2", title: "Energy Histogram", color: color.gray, lineWidth: 1, style: "columns" },
  { id: "plot3", title: "Bullish Dot", color: BULL_DOT, lineWidth: 3, style: "circles" },
  { id: "plot4", title: "Bearish Dot", color: BEAR_DOT, lineWidth: 3, style: "circles" }
];
var metadata = {
  title: "WaveFunction MACD (TechnoBlooms)",
  shortTitle: "WaveFunction MACD (TechnoBlooms)",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const ma = (length, steps) => {
    switch (cfg.maType) {
      case "SMA": {
        const m = new WindowSma(length);
        steps.push(m);
        return (v) => m.step(v);
      }
      case "EMA": {
        const m = taStep.ema(length);
        steps.push(m);
        return (v) => m.step(v);
      }
      default: {
        const m = taStep.wma();
        steps.push(m);
        return (v) => m.step(v, length);
      }
    }
  };
  return {
    init() {
      const steps = [];
      const fast = ma(cfg.fastLength, steps);
      const slow = ma(cfg.slowLength, steps);
      const ema4 = taStep.ema(4);
      const detrenderEma = taStep.ema(4);
      const phaseEma = taStep.ema(4);
      const smoothedPhase = taStep.ema(cfg.phaseSmoothing);
      const signal = taStep.ema(cfg.signalLength);
      const over = taStep.crossover();
      const under = taStep.crossunder();
      steps.push(ema4, detrenderEma, phaseEma, smoothedPhase, signal, over, under);
      const s = {
        fast,
        slow,
        ema4,
        detrenderEma,
        phaseEma,
        smoothedPhase,
        signal,
        over,
        under,
        plots: [[], [], [], [], []],
        steps,
        vars: { prevH: NaN },
        lists: [],
        series: []
      };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const close = b.close;
      const macdLine = s.fast(close) - s.slow(close);
      const detrender = close - s.ema4.step(close);
      const detrenderEma = s.detrenderEma.step(detrender);
      const phaseComponent = s.phaseEma.step(detrender - detrenderEma);
      const phaseShift = Math.atan(phaseComponent / close) * (180 / Math.PI);
      const smoothedPhase = s.smoothedPhase.step(phaseShift);
      const energy = macdLine * Math.cos(smoothedPhase * Math.PI / 180);
      const signalLine = s.signal.step(energy);
      const h = energy - signalLine;
      const bullishCross = s.over.step(macdLine, signalLine);
      const bearishCross = s.under.step(macdLine, signalLine);
      const prevH = i > 0 ? v.prevH : NaN;
      v.prevH = h;
      const isBullish = gt(h, 0);
      const isBearish = lt(h, 0);
      const isRising = gt(h, prevH);
      const isFalling = lt(h, prevH);
      const histColor = isBullish && isRising ? STRONG_BULL : isBullish && isFalling ? WEAK_BULL : isBearish && isFalling ? STRONG_BEAR : isBearish && isRising ? WEAK_BEAR : color.gray;
      const p = s.plots;
      p[0][i] = { time: t, value: macdLine };
      p[1][i] = { time: t, value: signalLine };
      p[2][i] = { time: t, value: h, color: histColor };
      p[3][i] = { time: t, value: bullishCross ? macdLine : NaN };
      p[4][i] = { time: t, value: bearishCross ? macdLine : NaN };
    },
    result(s) {
      const [plot0, plot1, plot2, plot3, plot4] = s.plots.map((x) => x.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1, plot2, plot3, plot4 },
        hlines: [{ value: 0, options: { title: "Zero Line", color: color.gray, linestyle: "dashed" } }]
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
var WaveFunctionMacd = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  WaveFunctionMacd,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
