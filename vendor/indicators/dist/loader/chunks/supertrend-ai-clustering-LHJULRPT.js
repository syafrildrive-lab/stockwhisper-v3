import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/supertrend-ai-clustering.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  atrLen: 10,
  minFactor: 1,
  maxFactor: 5,
  factorStep: 0.5,
  perfAlpha: 10,
  fromCluster: "Best",
  maxIter: 1e3,
  maxData: 1e4
};
var inputConfig = [
  { id: "atrLen", type: "int", title: "ATR Length", defval: 10, min: 1 },
  { id: "minFactor", type: "int", title: "Min Factor", defval: 1, min: 0 },
  { id: "maxFactor", type: "int", title: "Max Factor", defval: 5, min: 0 },
  { id: "factorStep", type: "float", title: "Step", defval: 0.5, min: 0, step: 0.1 },
  { id: "perfAlpha", type: "float", title: "Performance Memory", defval: 10, min: 2 },
  { id: "fromCluster", type: "string", title: "From Cluster", defval: "Best", options: ["Best", "Average", "Worst"] },
  { id: "maxIter", type: "int", title: "Maximum Iteration Steps", defval: 1e3, min: 0 },
  { id: "maxData", type: "int", title: "Historical Bars Calculation", defval: 1e4, min: 0 }
];
var plotConfig = [
  { id: "plot0", title: "Trailing Stop", color: "#26A69A", lineWidth: 2 },
  { id: "plot1", title: "Trailing Stop AMA", color: "#26A69A80", lineWidth: 1 }
];
var metadata = {
  title: "SuperTrend AI Clustering",
  shortTitle: "STAI",
  overlay: true
};
function hexToRgb(hex) {
  const v = parseInt(hex.replace("#", ""), 16);
  return { r: v >> 16 & 255, g: v >> 8 & 255, b: v & 255 };
}
function colorFromGradient(value, lo, hi, colorLoHex, alphaLo, colorHiHex, alphaHi) {
  const t = hi === lo ? 1 : Math.max(0, Math.min(1, (value - lo) / (hi - lo)));
  const c0 = hexToRgb(colorLoHex);
  const c1 = hexToRgb(colorHiHex);
  const r = Math.round(c0.r + t * (c1.r - c0.r));
  const g = Math.round(c0.g + t * (c1.g - c0.g));
  const b = Math.round(c0.b + t * (c1.b - c0.b));
  const a = alphaLo + t * (alphaHi - alphaLo);
  const cssAlpha = Math.max(0, Math.min(1, 1 - a / 100));
  return `rgba(${r},${g},${b},${cssAlpha.toFixed(2)})`;
}
function percentileLinear(arr, p) {
  if (arr.length === 0)
    return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = p / 100 * (sorted.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi)
    return sorted[lo];
  return sorted[lo] + (idx - lo) * (sorted[hi] - sorted[lo]);
}
function study(inputs) {
  const { atrLen, minFactor, maxFactor, factorStep, perfAlpha, fromCluster, maxIter, maxData } = { ...defaultInputs, ...inputs };
  const bullCss = "#26A69A";
  const bearCss = "#EF5350";
  const amaBullCss = bullCss;
  const amaBearCss = bearCss;
  const fromIdx = fromCluster === "Best" ? 2 : fromCluster === "Average" ? 1 : 0;
  const factors = [];
  for (let f = minFactor; f <= maxFactor + 1e-3; f += factorStep) {
    factors.push(Math.round(f * 1e3) / 1e3);
  }
  const numFactors = factors.length;
  const perfEmaAlpha = 2 / (perfAlpha + 1);
  const clusterFrom = (n) => Math.max(0, n - 1 - maxData);
  return {
    key: (bars) => String(clusterFrom(bars.length)),
    init(bars) {
      const atrStep = taStep.atr(atrLen);
      const denStep = taStep.ema(Math.floor(perfAlpha));
      const s = {
        atrStep,
        denStep,
        clusterFrom: clusterFrom(bars.length),
        tsArr: [],
        osArr: [],
        perfIdxArr: [],
        perfAmaArr: [],
        plot0: [],
        plot1: [],
        markers: [],
        labels: [],
        barColors: [],
        steps: [atrStep, denStep],
        vars: {
          stUpper: new Float64Array(numFactors),
          stLower: new Float64Array(numFactors),
          stOutput: new Float64Array(numFactors),
          stPerf: new Float64Array(numFactors),
          stTrend: new Int8Array(numFactors),
          upper: 0,
          lower: 0,
          os: 0,
          perfAma: NaN,
          targetFactor: NaN,
          perfIdx: NaN,
          lastClusters: null,
          initialized: false
        },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.labels, s.barColors];
      s.series = [s.tsArr, s.osArr, s.perfIdxArr, s.perfAmaArr, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const { stUpper, stLower, stOutput, stPerf, stTrend } = v;
      const bar = bars[i];
      const atr = s.atrStep.step(bar.high, bar.low, bar.close);
      const hl2 = (bar.high + bar.low) / 2;
      const close = bar.close;
      const prevClose = i > 0 ? bars[i - 1].close : close;
      const den = s.denStep.step(i > 0 ? Math.abs(bar.close - bars[i - 1].close) : 0);
      s.tsArr[i] = NaN;
      s.osArr[i] = 0;
      s.perfIdxArr[i] = NaN;
      s.perfAmaArr[i] = NaN;
      if (atr != null && !isNaN(atr)) {
        if (!v.initialized) {
          for (let k = 0; k < numFactors; k++) {
            stUpper[k] = hl2;
            stLower[k] = hl2;
            stOutput[k] = hl2;
            stPerf[k] = 0;
            stTrend[k] = 0;
          }
          v.upper = hl2;
          v.lower = hl2;
          v.initialized = true;
        }
        for (let k = 0; k < numFactors; k++) {
          const factor = factors[k];
          const up = hl2 + atr * factor;
          const dn = hl2 - atr * factor;
          stTrend[k] = close > stUpper[k] ? 1 : close < stLower[k] ? 0 : stTrend[k];
          stUpper[k] = prevClose < stUpper[k] ? Math.min(up, stUpper[k]) : up;
          stLower[k] = prevClose > stLower[k] ? Math.max(dn, stLower[k]) : dn;
          const diff = i > 0 ? Math.sign(prevClose - stOutput[k]) : 0;
          const closeDiff = i > 0 ? close - prevClose : 0;
          stPerf[k] += perfEmaAlpha * (closeDiff * diff - stPerf[k]);
          stOutput[k] = stTrend[k] === 1 ? stLower[k] : stUpper[k];
        }
        if (i >= s.clusterFrom) {
          const data = [];
          const factorData = [];
          for (let k = 0; k < numFactors; k++) {
            data.push(stPerf[k]);
            factorData.push(factors[k]);
          }
          const centroids = [
            percentileLinear(data, 25),
            percentileLinear(data, 50),
            percentileLinear(data, 75)
          ];
          let perfClusters = [[], [], []];
          let factorsClusters = [[], [], []];
          for (let iter = 0; iter <= maxIter; iter++) {
            perfClusters = [[], [], []];
            factorsClusters = [[], [], []];
            for (let di = 0; di < data.length; di++) {
              const value = data[di];
              let minDist = Infinity;
              let bestIdx = 0;
              for (let c = 0; c < 3; c++) {
                const d = Math.abs(value - centroids[c]);
                if (d < minDist) {
                  minDist = d;
                  bestIdx = c;
                }
              }
              perfClusters[bestIdx].push(value);
              factorsClusters[bestIdx].push(factorData[di]);
            }
            const newCentroids = perfClusters.map(
              (cluster) => cluster.length > 0 ? cluster.reduce((a, b) => a + b, 0) / cluster.length : 0
            );
            if (newCentroids[0] === centroids[0] && newCentroids[1] === centroids[1] && newCentroids[2] === centroids[2]) {
              break;
            }
            centroids[0] = newCentroids[0];
            centroids[1] = newCentroids[1];
            centroids[2] = newCentroids[2];
          }
          v.lastClusters = { perfValues: perfClusters, factorValues: factorsClusters, centroids };
          const targetClusterFactors = factorsClusters[fromIdx];
          if (targetClusterFactors.length > 0) {
            v.targetFactor = targetClusterFactors.reduce((a, b) => a + b, 0) / targetClusterFactors.length;
          }
          const targetClusterPerfs = perfClusters[fromIdx];
          const avgPerf = targetClusterPerfs.length > 0 ? targetClusterPerfs.reduce((a, b) => a + b, 0) / targetClusterPerfs.length : 0;
          v.perfIdx = den != null && den !== 0 ? Math.max(avgPerf, 0) / den : 0;
        }
        s.perfIdxArr[i] = v.perfIdx;
        const targetFactor = v.targetFactor;
        if (!isNaN(targetFactor)) {
          const up = hl2 + atr * targetFactor;
          const dn = hl2 - atr * targetFactor;
          v.upper = prevClose < v.upper ? Math.min(up, v.upper) : up;
          v.lower = prevClose > v.lower ? Math.max(dn, v.lower) : dn;
          v.os = close > v.upper ? 1 : close < v.lower ? 0 : v.os;
          const ts = v.os === 1 ? v.lower : v.upper;
          s.tsArr[i] = ts;
          s.osArr[i] = v.os;
          if (isNaN(v.perfAma)) {
            v.perfAma = ts;
          } else {
            v.perfAma += v.perfIdx * (ts - v.perfAma);
          }
          s.perfAmaArr[i] = v.perfAma;
        }
      }
      const { tsArr, osArr, perfIdxArr, perfAmaArr } = s;
      if (i >= 1 && !isNaN(tsArr[i]) && !isNaN(tsArr[i - 1])) {
        if (osArr[i] === 1 && osArr[i - 1] === 0) {
          s.markers.push({ time: bar.time, position: "belowBar", shape: "arrowUp", color: bullCss, text: "Buy" });
          const perfScore = isNaN(perfIdxArr[i]) ? 0 : Math.floor(perfIdxArr[i] * 10);
          s.labels.push({
            time: bar.time,
            price: tsArr[i],
            text: String(perfScore),
            color: bullCss,
            textColor: "#FFFFFF",
            style: "label_up",
            size: "tiny"
          });
        }
        if (osArr[i] === 0 && osArr[i - 1] === 1) {
          s.markers.push({ time: bar.time, position: "aboveBar", shape: "arrowDown", color: bearCss, text: "Sell" });
          const perfScore = isNaN(perfIdxArr[i]) ? 0 : Math.floor(perfIdxArr[i] * 10);
          s.labels.push({
            time: bar.time,
            price: tsArr[i],
            text: String(perfScore),
            color: bearCss,
            textColor: "#FFFFFF",
            style: "label_down",
            size: "tiny"
          });
        }
      }
      if (isNaN(tsArr[i]))
        s.plot0[i] = { time: bar.time, value: NaN };
      else if (i > 0 && !isNaN(tsArr[i - 1]) && osArr[i] !== osArr[i - 1])
        s.plot0[i] = { time: bar.time, value: NaN };
      else
        s.plot0[i] = { time: bar.time, value: tsArr[i], color: osArr[i] === 1 ? bullCss : bearCss };
      const plot1 = () => {
        if (isNaN(perfAmaArr[i]))
          return { time: bar.time, value: NaN };
        if (i > 0 && !isNaN(perfAmaArr[i - 1])) {
          const prevAbove = bars[i - 1].close > perfAmaArr[i - 1];
          const currAbove = bar.close > perfAmaArr[i];
          if (prevAbove !== currAbove)
            return { time: bar.time, value: NaN };
        }
        const color = bar.close > perfAmaArr[i] ? amaBullCss + "80" : amaBearCss + "80";
        return { time: bar.time, value: perfAmaArr[i], color };
      };
      s.plot1[i] = plot1();
      if (!isNaN(tsArr[i]) && !isNaN(perfIdxArr[i])) {
        const css = osArr[i] === 1 ? bullCss : bearCss;
        const gradColor = colorFromGradient(perfIdxArr[i], 0, 1, css, 80, css, 0);
        s.barColors.push({ time: bar.time, color: gradColor });
      }
    },
    copyVars: (v) => ({
      ...v,
      stUpper: v.stUpper.slice(),
      stLower: v.stLower.slice(),
      stOutput: v.stOutput.slice(),
      stPerf: v.stPerf.slice(),
      stTrend: v.stTrend.slice()
    }),
    result(s) {
      const lastClusters = s.vars.lastClusters;
      const cells = [
        { row: 0, column: 0, text: "Cluster", bgColor: "#1E222D", textColor: "#FFFFFF", textSize: "small" },
        { row: 0, column: 1, text: "Size", bgColor: "#1E222D", textColor: "#FFFFFF", textSize: "small" },
        { row: 0, column: 2, text: "Centroid Dispersion", bgColor: "#1E222D", textColor: "#FFFFFF", textSize: "small" },
        { row: 0, column: 3, text: "Factors", bgColor: "#1E222D", textColor: "#FFFFFF", textSize: "small" },
        { row: 1, column: 0, text: "Best", bgColor: "#1E222D", textColor: "#FFFFFF", textSize: "small" },
        { row: 2, column: 0, text: "Average", bgColor: "#1E222D", textColor: "#FFFFFF", textSize: "small" },
        { row: 3, column: 0, text: "Worst", bgColor: "#1E222D", textColor: "#FFFFFF", textSize: "small" }
      ];
      if (lastClusters) {
        const clusterOrder = [2, 1, 0];
        for (let ci = 0; ci < 3; ci++) {
          const pIdx = clusterOrder[ci];
          const row = ci + 1;
          const clusterPerfs = lastClusters.perfValues[pIdx];
          const clusterFactors = lastClusters.factorValues[pIdx];
          const centroid = lastClusters.centroids[pIdx];
          cells.push({ row, column: 1, text: String(clusterPerfs.length), bgColor: "#1E222D", textColor: "#FFFFFF", textSize: "small" });
          let disp = 0;
          if (clusterPerfs.length > 1) {
            for (const v of clusterPerfs) {
              disp += Math.abs(v - centroid);
            }
          }
          disp = clusterPerfs.length > 0 ? disp / clusterPerfs.length : 0;
          cells.push({ row, column: 2, text: disp.toFixed(4), bgColor: "#1E222D", textColor: "#FFFFFF", textSize: "small" });
          const factorsStr = clusterFactors.map((f) => f.toFixed(1)).join(", ");
          cells.push({ row, column: 3, text: factorsStr || "-", bgColor: "#1E222D", textColor: "#FFFFFF", textSize: "small" });
        }
      }
      const table = {
        position: "top_right",
        columns: 4,
        rows: 4,
        cells
      };
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() },
        markers: s.markers.slice(),
        labels: s.labels.slice(),
        tables: [table],
        barColors: s.barColors.slice()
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
var SupertrendAiClustering = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  SupertrendAiClustering,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
