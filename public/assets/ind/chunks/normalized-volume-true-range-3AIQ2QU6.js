import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/normalized-volume-true-range.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  trStyle: "Body",
  mainScale: 5,
  showAtr: false,
  atrLength: 14,
  showAverageVolume: false,
  volumeLength: 14,
  showBaseline: true
};
var inputConfig = [
  { id: "trStyle", type: "string", title: "True Range Style", defval: "Body", options: ["Body", "High/Low", "Close/Close"] },
  { id: "mainScale", type: "float", title: "Outlier Range", defval: 5, min: 0.5, step: 0.25 },
  { id: "showAtr", type: "bool", title: "", defval: false, inline: "ATR" },
  { id: "atrLength", type: "int", title: "ATR", defval: 14, min: 2, inline: "ATR" },
  { id: "showAverageVolume", type: "bool", title: "", defval: false, inline: "Volume" },
  { id: "volumeLength", type: "int", title: "Average Volume", defval: 14, min: 2, inline: "Volume" },
  { id: "showBaseline", type: "bool", title: "Show Baselines", defval: true }
];
var UP_COLOR = "#089981";
var DOWN_COLOR = "#f23645";
var TR_COLOR = "#fafafa";
var BASELINE_COLOR = "#BAD7F2";
var plotConfig = [
  { id: "plot0", title: "Normalized Volume", color: UP_COLOR, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Normalized True Range", color: TR_COLOR, lineWidth: 1, style: "histogram" },
  { id: "plot2", title: "Baseline", color: BASELINE_COLOR, lineWidth: 3, style: "linebr", visible: "showBaseline" },
  { id: "plot3", title: "ATR", color: color.blue, lineWidth: 3, visible: "showAtr" },
  { id: "plot4", title: "Average Volume", color: color.orange, lineWidth: 3, visible: "showAverageVolume" }
];
var metadata = {
  title: "Normalized Volume & True Range",
  shortTitle: "Normalized Volume & True Range",
  overlay: false,
  format: "percent"
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var isNa = (x) => !Number.isFinite(x);
var min = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
var finite = (x) => Number.isFinite(x) ? x : NaN;
function pStdev(st, s, average) {
  if (gt(s, average)) {
    st.vari += Math.pow(s - average, 2);
    st.count += 1;
  }
  if (st.count > 0)
    st.p = Math.sqrt(st.vari / st.count);
  return st.p;
}
function firstFilledSma(st, source, bar, length) {
  let sum = 0;
  const s = source[bar];
  if (!st.ready && isNa(st.firstValue) && !isNa(s)) {
    st.firstValue = s;
    st.ready = true;
  }
  if (st.ready) {
    for (let i = 0; i <= length - 1; i++) {
      const v = bar - i >= 0 ? source[bar - i] : NaN;
      sum += isNa(v) ? st.firstValue : v;
    }
  }
  return sum / length;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const plots = Array.from({ length: 5 }, () => []);
      const s = {
        cumAbs: taStep.cum(),
        cumVol: taStep.cum(),
        trPct: [],
        volPct: [],
        plots,
        steps: [],
        lists: [],
        series: [],
        vars: {
          pAbs: { p: NaN, vari: 0, count: -1 },
          pVol: { p: NaN, vari: 0, count: -1 },
          smaTr: { firstValue: NaN, ready: false },
          smaVol: { firstValue: NaN, ready: false }
        }
      };
      s.steps = [s.cumAbs, s.cumVol];
      s.series = [s.trPct, s.volPct, ...plots];
      return s;
    },
    copyVars: (v) => ({ pAbs: { ...v.pAbs }, pVol: { ...v.pVol }, smaTr: { ...v.smaTr }, smaVol: { ...v.smaVol } }),
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      let start;
      let finish;
      if (cfg.trStyle === "High/Low") {
        start = b.low;
        finish = b.high;
      } else if (cfg.trStyle === "Close/Close") {
        const prev = i > 0 ? bars[i - 1].close : NaN;
        start = isNa(prev) ? b.close : prev;
        finish = b.close;
      } else {
        start = b.open;
        finish = b.close;
      }
      const absPercent = Math.abs(finish - start) / min(finish, start);
      const volume = b.volume ?? NaN;
      const avgAbsPercent = s.cumAbs.step(absPercent) / (i + 1);
      const pStdevAbsPercent = pStdev(v.pAbs, absPercent, avgAbsPercent);
      const avgVolume = s.cumVol.step(volume) / (i + 1);
      const pStdevVolume = pStdev(v.pVol, volume, avgVolume);
      const absPercentMax = avgAbsPercent + pStdevAbsPercent * cfg.mainScale;
      const normalizedAvgPercent = avgAbsPercent / absPercentMax;
      const scaleFactor = avgVolume * (1 - normalizedAvgPercent) / (normalizedAvgPercent * pStdevVolume);
      const maxVolume = avgVolume + pStdevVolume * scaleFactor;
      const normalizedAbsPercent = min(absPercentMax, absPercent) / absPercentMax;
      const normalizedVolume = min(volume, maxVolume) / maxVolume;
      const normalizedAvgVolume = avgVolume / maxVolume;
      s.trPct[i] = normalizedAbsPercent * 100;
      s.volPct[i] = normalizedVolume * 100;
      const averageNormalTr = firstFilledSma(v.smaTr, s.trPct, i, cfg.atrLength);
      const averageNormalVolume = firstFilledSma(v.smaVol, s.volPct, i, cfg.volumeLength);
      const t = b.time;
      const p = s.plots;
      p[0][i] = { time: t, value: finite(normalizedVolume * 100), color: lt(b.open, b.close) ? UP_COLOR : DOWN_COLOR };
      p[1][i] = { time: t, value: finite(normalizedAbsPercent * 100), color: TR_COLOR };
      p[2][i] = { time: t, value: finite(normalizedAvgVolume * 100), color: BASELINE_COLOR };
      p[3][i] = { time: t, value: finite(averageNormalTr), color: color.blue };
      p[4][i] = { time: t, value: finite(averageNormalVolume), color: color.orange };
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, format: metadata.format },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice() },
        hlines: [{ value: 100, options: { title: "100% Max Line", color: "#787b866e", linestyle: "dashed" } }],
        visibility: { showBaseline: cfg.showBaseline, showAtr: cfg.showAtr, showAverageVolume: cfg.showAverageVolume }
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
var NormalizedVolumeTrueRange = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  NormalizedVolumeTrueRange,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
