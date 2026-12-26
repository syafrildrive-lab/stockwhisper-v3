import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/anti-volume-stop.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 14
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 14, min: 1 }
];
var plotConfig = [
  // Pine uses plot.style_cross; closest available is line with per-bar color
  { id: "plot0", title: "Stop Level", color: "#FFFFFF", lineWidth: 2 }
];
var metadata = {
  title: "Anti-Volume Stop Loss",
  shortTitle: "AVStop",
  overlay: true
};
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  const warmup = length;
  return {
    init() {
      const atr = taStep.atr(length);
      const avgVol = new WindowSma(length);
      const s = { atr, avgVol, stopArr: [], dirArr: [], plot0: [], steps: [atr, avgVol], vars: {}, lists: [], series: [] };
      s.series = [s.stopArr, s.dirArr, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const atrVal = s.atr.step(b.high, b.low, b.close);
      const avgVol = s.avgVol.step(b.volume ?? 0);
      const vol = b.volume ?? 0;
      const volRatio = avgVol > 0 ? vol / avgVol : 1;
      const stopDist = atrVal * volRatio;
      const close = b.close;
      if (i === 0) {
        s.stopArr[i] = close - stopDist;
        s.dirArr[i] = 1;
      } else {
        const prevStop = s.stopArr[i - 1];
        const prevDir = s.dirArr[i - 1];
        if (prevDir === 1) {
          const newStop = close - stopDist;
          if (close > prevStop) {
            s.stopArr[i] = Math.max(newStop, prevStop);
            s.dirArr[i] = 1;
          } else {
            s.stopArr[i] = close + stopDist;
            s.dirArr[i] = -1;
          }
        } else {
          const newStop = close + stopDist;
          if (close < prevStop) {
            s.stopArr[i] = Math.min(newStop, prevStop);
            s.dirArr[i] = -1;
          } else {
            s.stopArr[i] = close - stopDist;
            s.dirArr[i] = 1;
          }
        }
      }
      if (i < warmup)
        s.plot0[i] = { time: b.time, value: NaN };
      else
        s.plot0[i] = { time: b.time, value: s.stopArr[i], color: s.dirArr[i] === 1 ? "#26A69A" : "#EF5350" };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() }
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
var AntiVolumeStop = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  AntiVolumeStop,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
