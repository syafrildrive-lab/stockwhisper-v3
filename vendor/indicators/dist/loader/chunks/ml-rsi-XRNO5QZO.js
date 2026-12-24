import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ml-rsi.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  rsiLen: 14,
  k: 10,
  lookback: 200,
  src: "close"
};
var inputConfig = [
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "k", type: "int", title: "K Neighbors", defval: 10, min: 1 },
  { id: "lookback", type: "int", title: "Lookback", defval: 200, min: 10 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "RSI", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "Adaptive OB", color: "#EF5350", lineWidth: 1 },
  { id: "plot2", title: "Adaptive OS", color: "#26A69A", lineWidth: 1 },
  { id: "plot3", title: "50 Level", color: "rgba(255,255,255,0.3)", lineWidth: 1 }
];
var metadata = {
  title: "ML RSI",
  shortTitle: "MLRSI",
  overlay: false
};
function study(inputs) {
  const { rsiLen, k, lookback, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = rsiLen + 1;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(rsiLen);
      const s = {
        rsi,
        rsiArr: [],
        closeArr: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        barColors: [],
        steps: [rsi],
        vars: { lastRsi: NaN, lastOb: 70, lastOs: 30, lastPrediction: "Neutral" },
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.rsiArr, s.closeArr, s.plot0, s.plot1, s.plot2, s.plot3];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const c = value(bar);
      const curRsi = s.rsi.step(c);
      s.rsiArr[i] = curRsi;
      s.closeArr[i] = c;
      const { rsiArr, closeArr } = s;
      let ob = NaN;
      let os = NaN;
      knn:
        if (i >= warmup) {
          if (curRsi == null)
            break knn;
          const start = Math.max(warmup, i - lookback);
          if (i - start < k + 1)
            break knn;
          const neighbors = [];
          for (let j = start; j < i - 1; j++) {
            const hRsi = rsiArr[j];
            if (hRsi == null)
              continue;
            const cj = closeArr[j] ?? 0;
            const cj1 = closeArr[j + 1] ?? 0;
            const dist = Math.abs(curRsi - hRsi);
            neighbors.push({ dist, rsi: hRsi, priceUp: cj1 > cj });
          }
          if (neighbors.length < k)
            break knn;
          neighbors.sort((a, b) => a.dist - b.dist);
          let obSum = 0;
          let obCount = 0;
          let osSum = 0;
          let osCount = 0;
          for (let m = 0; m < k; m++) {
            const nb = neighbors[m];
            const weight = 1 / (1 + nb.dist);
            if (!nb.priceUp) {
              obSum += nb.rsi * weight;
              obCount += weight;
            } else {
              osSum += nb.rsi * weight;
              osCount += weight;
            }
          }
          const adaptiveOb = obCount > 0 ? obSum / obCount : 70;
          const adaptiveOs = osCount > 0 ? osSum / osCount : 30;
          ob = Math.max(adaptiveOb, adaptiveOs + 5);
          os = Math.min(adaptiveOs, adaptiveOb - 5);
          const v = s.vars;
          v.lastRsi = curRsi;
          v.lastOb = ob;
          v.lastOs = os;
          v.lastPrediction = curRsi >= v.lastOb ? "Overbought" : curRsi <= v.lastOs ? "Oversold" : "Neutral";
        }
      s.plot0[i] = i < warmup || curRsi == null ? { time: bar.time, value: NaN } : { time: bar.time, value: curRsi };
      s.plot1[i] = isNaN(ob) ? { time: bar.time, value: NaN } : { time: bar.time, value: ob };
      s.plot2[i] = isNaN(os) ? { time: bar.time, value: NaN } : { time: bar.time, value: os };
      s.plot3[i] = { time: bar.time, value: i < warmup ? NaN : 50 };
      if (i >= warmup && curRsi != null) {
        s.barColors.push({ time: bar.time, color: curRsi > 50 ? "rgba(0,255,187,0.8)" : "rgba(255,17,0,0.8)" });
      }
    },
    result(s) {
      const { lastRsi, lastOb, lastOs, lastPrediction } = s.vars;
      const plot0 = s.plot0.slice();
      const bullColor = "#00FFBB";
      const bearColor = "#FF1100";
      const finalRsi = plot0.map((p) => p.value);
      const gradient = {
        topValue: finalRsi.map((v) => v > 50 ? v : 50),
        bottomValue: finalRsi.map((v) => v > 50 ? 50 : v),
        topColor: finalRsi.map((v) => v > 50 ? bullColor : "#00000000"),
        bottomColor: finalRsi.map((v) => v > 50 ? "#00000000" : bearColor)
      };
      const predColor = lastPrediction === "Overbought" ? "#EF5350" : lastPrediction === "Oversold" ? "#26A69A" : "#D1D4DC";
      const cells = [
        { row: 0, column: 0, text: "ML RSI Info", bgColor: "#1E222D", textColor: "#D1D4DC", textSize: "small" },
        { row: 0, column: 1, text: "", bgColor: "#1E222D" },
        { row: 1, column: 0, text: "RSI", bgColor: "#1E222D", textColor: "#787B86", textSize: "tiny" },
        { row: 1, column: 1, text: isNaN(lastRsi) ? "-" : lastRsi.toFixed(2), bgColor: "#1E222D", textColor: "#2962FF", textSize: "tiny" },
        { row: 2, column: 0, text: "Adapt OB", bgColor: "#1E222D", textColor: "#787B86", textSize: "tiny" },
        { row: 2, column: 1, text: lastOb.toFixed(2), bgColor: "#1E222D", textColor: "#EF5350", textSize: "tiny" },
        { row: 3, column: 0, text: "Adapt OS", bgColor: "#1E222D", textColor: "#787B86", textSize: "tiny" },
        { row: 3, column: 1, text: lastOs.toFixed(2), bgColor: "#1E222D", textColor: "#26A69A", textSize: "tiny" },
        { row: 4, column: 0, text: "Prediction", bgColor: "#1E222D", textColor: "#787B86", textSize: "tiny" },
        { row: 4, column: 1, text: lastPrediction, bgColor: "#1E222D", textColor: predColor, textSize: "tiny" }
      ];
      const table = {
        position: "top_right",
        columns: 2,
        rows: 5,
        cells
      };
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": plot0, "plot1": s.plot1.slice(), "plot2": s.plot2.slice(), "plot3": s.plot3.slice() },
        fills: [{ plot1: "plot0", plot2: "plot3", gradient }],
        hlines: [
          { value: 70, options: { color: "#EF5350", linestyle: "dashed", title: "Overbought" } },
          { value: 30, options: { color: "#26A69A", linestyle: "dashed", title: "Oversold" } }
        ],
        barColors: s.barColors.slice(),
        tables: [table]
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
var MlRsi = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MlRsi,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
