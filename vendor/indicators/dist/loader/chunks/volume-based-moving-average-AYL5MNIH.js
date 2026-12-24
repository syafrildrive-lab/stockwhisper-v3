import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-based-moving-average.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  targetVolume: 25e4,
  sourceOpt: "High & Low",
  slopeConfirmBars: 3
};
var inputConfig = [
  { id: "targetVolume", type: "float", title: "Target Volume", defval: 25e4 },
  { id: "sourceOpt", type: "string", title: "Source", defval: "High & Low", options: ["Close", "HL2", "HLC3", "OHLC4", "High & Low"] },
  { id: "slopeConfirmBars", type: "int", title: "Slope Confirmation Bars", defval: 3, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Volume MA", color: color.gray, lineWidth: 2 },
  { id: "plot1", title: "Volume MA High", color: color.gray, lineWidth: 2 },
  { id: "plot2", title: "Volume MA Low", color: color.gray, lineWidth: 2 }
];
var metadata = {
  title: "Volume-Based Moving Average",
  shortTitle: "Volume-Based Moving Average",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const srcOf = {
    Close: (b) => b.close,
    HL2: (b) => (b.high + b.low) / 2,
    HLC3: (b) => (b.high + b.low + b.close) / 3,
    OHLC4: (b) => (b.open + b.high + b.low + b.close) / 4
  };
  const hl = cfg.sourceOpt === "High & Low";
  const singleSrc = srcOf[cfg.sourceOpt];
  const sources = [singleSrc ?? null, hl ? (b) => b.high : null, hl ? (b) => b.low : null];
  const volumeMA = (vol, src, i) => {
    let volSum = 0;
    let priceSum = 0;
    let barsUsed = 0;
    const totalBars = i + 1;
    while (gt(cfg.targetVolume, volSum) && barsUsed < totalBars) {
      volSum += vol[i - barsUsed];
      priceSum += src[i - barsUsed];
      barsUsed += 1;
    }
    return barsUsed > 0 ? priceSum / barsUsed : NaN;
  };
  return {
    init() {
      const s = {
        vol: [],
        src: [[], [], []],
        vma: [[], [], []],
        plots: [[], [], []],
        steps: [],
        lists: [],
        vars: { slopes: [0, 1, 2].map(() => ({ upCount: 0, downCount: 0, curColor: color.gray })) },
        series: []
      };
      s.series = [s.vol, ...s.src, ...s.vma, ...s.plots];
      return s;
    },
    copyVars: (v) => ({ slopes: v.slopes.map((sl) => ({ ...sl })) }),
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      s.vol[i] = b.volume ?? NaN;
      for (let k = 0; k < 3; k++) {
        const src = sources[k];
        const vma = s.vma[k];
        let v = NaN;
        if (src) {
          s.src[k][i] = src(b);
          v = volumeMA(s.vol, s.src[k], i);
        }
        vma[i] = v;
        const sl = s.vars.slopes[k];
        const prev = i > 0 ? vma[i - 1] : NaN;
        if (!isNaN(v) && !isNaN(prev)) {
          if (gt(v, prev)) {
            sl.upCount += 1;
            sl.downCount = 0;
          } else if (gt(prev, v)) {
            sl.downCount += 1;
            sl.upCount = 0;
          }
          if (sl.upCount >= cfg.slopeConfirmBars)
            sl.curColor = color.green;
          else if (sl.downCount >= cfg.slopeConfirmBars)
            sl.curColor = color.red;
        }
        s.plots[k][i] = { time, value: Number.isFinite(v) ? v : NaN, color: sl.curColor };
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() }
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
var VolumeBasedMovingAverage = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumeBasedMovingAverage,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
