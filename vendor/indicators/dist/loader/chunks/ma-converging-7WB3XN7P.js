import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ma-converging.ts
var defaultInputs = {
  length: 100,
  increment: 10,
  fast: 10
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 100, min: 2 },
  { id: "increment", type: "int", title: "Increment", defval: 10, min: 1 },
  { id: "fast", type: "int", title: "Fast", defval: 10, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Fast MA", color: "#ff5d00", lineWidth: 2 },
  { id: "plot1", title: "Converging MA", color: "#26A69A", lineWidth: 2 }
];
var metadata = {
  title: "Moving Average Converging",
  shortTitle: "MA Converging",
  overlay: true
};
function study(inputs) {
  const { length, increment, fast } = { ...defaultInputs, ...inputs };
  const k = 1 / increment;
  const warmup = length;
  return {
    init() {
      const upper = new WindowExtreme(false, length);
      const lower = new WindowExtreme(true, length);
      const initMa = new WindowSma(length);
      const s = {
        upper,
        lower,
        initMa,
        upperArr: [],
        lowerArr: [],
        maArr: [],
        fmaArr: [],
        alphaArr: [],
        plot0: [],
        plot1: [],
        fillColors: [],
        steps: [upper, lower, initMa],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.upperArr, s.lowerArr, s.maArr, s.fmaArr, s.alphaArr, s.plot0, s.plot1, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const { upperArr, lowerArr, maArr, fmaArr, alphaArr } = s;
      const src = bars[i].close;
      upperArr[i] = s.upper.step(bars[i].high);
      lowerArr[i] = s.lower.step(bars[i].low);
      const initMa = s.initMa.step(src);
      if (i === 0) {
        maArr[i] = initMa != null && !isNaN(initMa) ? initMa : src;
        fmaArr[i] = src;
        alphaArr[i] = 2 / (length + 1);
      } else {
        const prevMa = maArr[i - 1];
        const prevFma = fmaArr[i - 1];
        const prevAlpha = alphaArr[i - 1];
        const prevSrc = bars[i - 1].close;
        const cross = prevSrc <= prevMa && src > prevMa || prevSrc >= prevMa && src < prevMa;
        let alpha;
        if (cross) {
          alpha = 2 / (length + 1);
        } else if (src > prevMa && upperArr[i] > upperArr[i - 1]) {
          alpha = prevAlpha + k;
        } else if (src < prevMa && lowerArr[i] < lowerArr[i - 1]) {
          alpha = prevAlpha + k;
        } else {
          alpha = prevAlpha;
        }
        alphaArr[i] = alpha;
        const rawMa = prevMa + prevAlpha * (src - prevMa);
        maArr[i] = isNaN(rawMa) ? initMa != null && !isNaN(initMa) ? initMa : src : rawMa;
        let rawFma;
        if (cross) {
          rawFma = (src + prevFma) / 2;
        } else if (src > maArr[i]) {
          rawFma = Math.max(src, prevFma) + (src - prevFma) / fast;
        } else {
          rawFma = Math.min(src, prevFma) + (src - prevFma) / fast;
        }
        fmaArr[i] = isNaN(rawFma) ? src : rawFma;
      }
      const time = bars[i].time;
      s.plot0[i] = { time, value: i < warmup ? NaN : fmaArr[i] };
      s.plot1[i] = {
        time,
        value: i < warmup ? NaN : maArr[i],
        color: i < warmup ? void 0 : fmaArr[i] > maArr[i] ? "#008080" : "#FF0000"
      };
      s.fillColors[i] = i < warmup ? "transparent" : fmaArr[i] > maArr[i] ? "rgba(0,150,136,0.15)" : "rgba(239,83,80,0.15)";
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { color: "rgba(0,150,136,0.15)" }, colors: s.fillColors.slice() }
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
var MAConverging = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MAConverging,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
