import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/parabolic-rsi.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  rsiLen: 14,
  sarStart: 0.02,
  sarInc: 0.02,
  sarMax: 0.2,
  upperThreshold: 70,
  lowerThreshold: 30
};
var inputConfig = [
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "sarStart", type: "float", title: "SAR Start", defval: 0.02, min: 1e-4, step: 0.01 },
  { id: "sarInc", type: "float", title: "SAR Increment", defval: 0.02, min: 1e-4, step: 0.01 },
  { id: "sarMax", type: "float", title: "SAR Max", defval: 0.2, min: 0.01, step: 0.01 },
  { id: "upperThreshold", type: "int", title: "Threshold Upper", defval: 70, min: 1, max: 100 },
  { id: "lowerThreshold", type: "int", title: "Threshold Lower", defval: 30, min: 1, max: 100 }
];
var plotConfig = [
  { id: "plot0", title: "RSI", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "PSAR", color: "#FF6D00", lineWidth: 1, style: "cross" },
  { id: "midLine", title: "Middle Line", color: "transparent", lineWidth: 0, display: "none" }
];
var metadata = {
  title: "Parabolic RSI",
  shortTitle: "PRSI",
  overlay: false
};
function study(inputs) {
  const { rsiLen, sarStart, sarInc, sarMax, upperThreshold, lowerThreshold } = { ...defaultInputs, ...inputs };
  const warmup = rsiLen + 1;
  return {
    init() {
      const rsiStep = taStep.rsi(rsiLen);
      const s = {
        rsiStep,
        rsiArr: [],
        psarArr: [],
        isLongArr: [],
        plot0: [],
        plot1: [],
        midLine: [],
        markers: [],
        steps: [rsiStep],
        vars: { started: false, isLong: true, af: sarStart, ep: NaN, sar: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.rsiArr, s.psarArr, s.isLongArr, s.plot0, s.plot1, s.midLine];
      return s;
    },
    bar(s, i, bars) {
      const rsiArr = s.rsiArr;
      const psarArr = s.psarArr;
      const isLongArr = s.isLongArr;
      rsiArr[i] = s.rsiStep.step(bars[i].close);
      const v = s.vars;
      psarArr[i] = NaN;
      isLongArr[i] = true;
      if (!v.started && i >= warmup && rsiArr[i] != null && !isNaN(rsiArr[i]) && rsiArr[i - 1] != null && !isNaN(rsiArr[i - 1])) {
        v.started = true;
        v.isLong = rsiArr[i] >= rsiArr[i - 1];
        v.af = sarStart;
        v.ep = v.isLong ? rsiArr[i] : rsiArr[i];
        v.sar = v.isLong ? 0 : 100;
      }
      if (v.started) {
        const rsi = rsiArr[i];
        if (rsi == null || isNaN(rsi)) {
          psarArr[i] = NaN;
          isLongArr[i] = v.isLong;
        } else {
          if (v.isLong) {
            if (rsi < v.sar) {
              v.isLong = false;
              v.sar = v.ep;
              v.ep = rsi;
              v.af = sarStart;
            }
          } else {
            if (rsi > v.sar) {
              v.isLong = true;
              v.sar = v.ep;
              v.ep = rsi;
              v.af = sarStart;
            }
          }
          psarArr[i] = v.sar;
          isLongArr[i] = v.isLong;
          if (v.isLong) {
            if (rsi > v.ep) {
              v.ep = rsi;
              v.af = Math.min(v.af + sarInc, sarMax);
            }
          } else {
            if (rsi < v.ep) {
              v.ep = rsi;
              v.af = Math.min(v.af + sarInc, sarMax);
            }
          }
          v.sar = v.sar + v.af * (v.ep - v.sar);
          if (v.isLong) {
            const prev1 = i > 0 && rsiArr[i - 1] != null ? rsiArr[i - 1] : rsi;
            const prev2 = i > 1 && rsiArr[i - 2] != null ? rsiArr[i - 2] : prev1;
            v.sar = Math.min(v.sar, prev1, prev2);
          } else {
            const prev1 = i > 0 && rsiArr[i - 1] != null ? rsiArr[i - 1] : rsi;
            const prev2 = i > 1 && rsiArr[i - 2] != null ? rsiArr[i - 2] : prev1;
            v.sar = Math.max(v.sar, prev1, prev2);
          }
        }
      }
      if (i >= 1 && !(isNaN(psarArr[i]) || isNaN(psarArr[i - 1]))) {
        const sigUp = isLongArr[i] && !isLongArr[i - 1];
        const sigDn = !isLongArr[i] && isLongArr[i - 1];
        const sarVal = psarArr[i];
        const sarColor = isLongArr[i] ? "#EEA47F" : "#00539C";
        const markers = s.markers;
        if (sigUp) {
          if (sarVal >= lowerThreshold) {
            markers.push({ time: bars[i].time, position: "belowBar", shape: "diamond", color: sarColor, text: "Up" });
          }
          if (sarVal <= lowerThreshold) {
            markers.push({ time: bars[i].time, position: "belowBar", shape: "diamond", color: sarColor, text: "Strong Up", size: 2 });
          }
        } else if (sigDn) {
          if (sarVal <= upperThreshold) {
            markers.push({ time: bars[i].time, position: "aboveBar", shape: "diamond", color: sarColor, text: "Dn" });
          }
          if (sarVal >= upperThreshold) {
            markers.push({ time: bars[i].time, position: "aboveBar", shape: "diamond", color: sarColor, text: "Strong Dn", size: 2 });
          }
        }
      }
      const r = rsiArr[i];
      s.plot0[i] = { time: bars[i].time, value: r == null || i < warmup ? NaN : r };
      s.plot1[i] = { time: bars[i].time, value: isNaN(psarArr[i]) ? NaN : psarArr[i] };
      s.midLine[i] = { time: bars[i].time, value: 50 };
    },
    result(s, bars) {
      const n = bars.length;
      const constant = (v) => new Array(n).fill(v);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "midLine": s.midLine.slice() },
        fills: [
          {
            plot1: "plot0",
            plot2: "midLine",
            options: { title: "Overbought Gradient Fill" },
            gradient: { topValue: constant(100), bottomValue: constant(70), topColor: constant("#F23645"), bottomColor: constant("#FF980000") }
          },
          {
            plot1: "plot0",
            plot2: "midLine",
            options: { title: "Oversold Gradient Fill" },
            gradient: { topValue: constant(30), bottomValue: constant(0), topColor: constant("#F2364500"), bottomColor: constant("#FF9800") }
          }
        ],
        hlines: [
          { value: upperThreshold, options: { color: "#787B86", linestyle: "dashed", title: "Overbought" } },
          { value: lowerThreshold, options: { color: "#787B86", linestyle: "dashed", title: "Oversold" } },
          { value: 50, options: { color: "#787B86", linestyle: "dotted", title: "Middle" } }
        ],
        markers: s.markers.slice()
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
var ParabolicRSI = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ParabolicRSI,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
