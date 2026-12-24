// src/community/parallel-pivot-lines.ts
import { ta, Series } from "oakscriptjs";
var defaultInputs = {
  length: 30,
  lookback: 3,
  slope: 1
};
var inputConfig = [
  { id: "length", type: "int", title: "Pivot Length", defval: 30, min: 1 },
  { id: "lookback", type: "int", title: "Lookback", defval: 3, min: 1, max: 10 },
  { id: "slope", type: "float", title: "Slope Multiplier", defval: 1, min: -1, max: 1, step: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "PH Line 1", color: "#2157f3", lineWidth: 1 },
  { id: "plot1", title: "PH Line 2", color: "#2157f3", lineWidth: 1 },
  { id: "plot2", title: "PH Line 3", color: "#2157f3", lineWidth: 1 },
  { id: "plot3", title: "PL Line 1", color: "#ff1100", lineWidth: 1 },
  { id: "plot4", title: "PL Line 2", color: "#ff1100", lineWidth: 1 },
  { id: "plot5", title: "PL Line 3", color: "#ff1100", lineWidth: 1 }
];
var metadata = {
  title: "Parallel Pivot Lines",
  shortTitle: "PPL",
  overlay: true
};
function calculate(bars, inputs = {}) {
  const { length, lookback, slope: slopeMul } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const highSeries = new Series(bars, (b) => b.high);
  const lowSeries = new Series(bars, (b) => b.low);
  const phArr = ta.pivothigh(highSeries, length, length).toArray();
  const plArr = ta.pivotlow(lowSeries, length, length).toArray();
  const phValues = [];
  const phIndices = [];
  const plValues = [];
  const plIndices = [];
  for (let i = 0; i < n; i++) {
    const ph = phArr[i];
    if (ph != null && !isNaN(ph) && ph !== 0) {
      phValues.unshift(ph);
      phIndices.unshift(i - length);
    }
    const pl = plArr[i];
    if (pl != null && !isNaN(pl) && pl !== 0) {
      plValues.unshift(pl);
      plIndices.unshift(i - length);
    }
  }
  const close = bars.map((b) => b.close);
  const cumClose = new Float64Array(n);
  const cumBarIdx = new Float64Array(n);
  const cumCloseBarIdx = new Float64Array(n);
  const cumBarIdx2 = new Float64Array(n);
  cumClose[0] = close[0];
  cumBarIdx[0] = 0;
  cumCloseBarIdx[0] = close[0] * 0;
  cumBarIdx2[0] = 0;
  for (let i = 1; i < n; i++) {
    cumClose[i] = cumClose[i - 1] + close[i];
    cumBarIdx[i] = cumBarIdx[i - 1] + i;
    cumCloseBarIdx[i] = cumCloseBarIdx[i - 1] + close[i] * i;
    cumBarIdx2[i] = cumBarIdx2[i - 1] + i * i;
  }
  function cumSma(cum, i, p) {
    if (p <= 0)
      return 0;
    const prev = i - p >= 0 ? cum[i - p] : 0;
    return (cum[i] - prev) / p;
  }
  const slopeArr = new Float64Array(n);
  const phOccurrences = [];
  const plOccurrences = [];
  for (let i = 0; i < n; i++) {
    const ph = phArr[i];
    if (ph != null && !isNaN(ph) && ph !== 0) {
      phOccurrences.unshift(i - length);
    }
    const pl = plArr[i];
    if (pl != null && !isNaN(pl) && pl !== 0) {
      plOccurrences.unshift(i - length);
    }
    const valPh = phOccurrences.length >= lookback ? phOccurrences[lookback - 1] : NaN;
    const valPl = plOccurrences.length >= lookback ? plOccurrences[lookback - 1] : NaN;
    if (isNaN(valPh) || isNaN(valPl)) {
      slopeArr[i] = 0;
      continue;
    }
    const val = Math.min(valPh, valPl);
    const k = i - val > 0 ? i - val : 2;
    const smaCloseBarIdx = cumSma(cumCloseBarIdx, i, k);
    const smaClose = cumSma(cumClose, i, k);
    const smaBarIdx = cumSma(cumBarIdx, i, k);
    const covariance = smaCloseBarIdx - smaClose * smaBarIdx;
    const smaBarIdx2 = cumSma(cumBarIdx2, i, k);
    const variance = smaBarIdx2 - smaBarIdx * smaBarIdx;
    slopeArr[i] = variance !== 0 ? covariance / variance * slopeMul : 0;
  }
  const numPlots = lookback * 2;
  const plots = [];
  for (let p = 0; p < numPlots; p++) {
    plots.push(new Array(n));
  }
  const activePH = [];
  const activePL = [];
  for (let i = 0; i < n; i++) {
    const ph = phArr[i];
    if (ph != null && !isNaN(ph) && ph !== 0) {
      activePH.unshift({ barIdx: i - length, value: ph });
      if (activePH.length > lookback)
        activePH.pop();
    }
    const pl = plArr[i];
    if (pl != null && !isNaN(pl) && pl !== 0) {
      activePL.unshift({ barIdx: i - length, value: pl });
      if (activePL.length > lookback)
        activePL.pop();
    }
    const sl = slopeArr[i];
    for (let j = 0; j < lookback; j++) {
      if (j < activePH.length) {
        const pivot = activePH[j];
        const projected = pivot.value + sl * (i - pivot.barIdx);
        plots[j][i] = { time: bars[i].time, value: projected };
      } else {
        plots[j][i] = { time: bars[i].time, value: NaN };
      }
    }
    for (let j = 0; j < lookback; j++) {
      if (j < activePL.length) {
        const pivot = activePL[j];
        const projected = pivot.value + sl * (i - pivot.barIdx);
        plots[lookback + j][i] = { time: bars[i].time, value: projected };
      } else {
        plots[lookback + j][i] = { time: bars[i].time, value: NaN };
      }
    }
  }
  const plotsObj = {};
  for (let p = 0; p < numPlots; p++) {
    plotsObj[`plot${p}`] = plots[p];
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: plotsObj
  };
}
var ParallelPivotLines = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ParallelPivotLines,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
