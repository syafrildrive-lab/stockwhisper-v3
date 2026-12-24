import {
  WindowExtreme,
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cm-vix-fix-v3.ts
var defaultInputs = {
  length: 22,
  bbLen: 20,
  bbMult: 2,
  lookbackPct: 50,
  pctHighest: 0.85,
  ltLB: 40,
  mtLB: 14,
  str: 3,
  sbc: true,
  sbcc: false,
  sbcFilt: true,
  sbcAggr: false,
  sgb: false
};
var inputConfig = [
  { id: "length", type: "int", title: "WVF Length", defval: 22, min: 1 },
  { id: "bbLen", type: "int", title: "BB Length", defval: 20, min: 1 },
  { id: "bbMult", type: "float", title: "BB Multiplier", defval: 2, min: 0.1, step: 0.1 },
  { id: "lookbackPct", type: "int", title: "Pct Lookback", defval: 50, min: 1 },
  { id: "pctHighest", type: "float", title: "Pct Highest", defval: 0.85, min: 0.01, max: 0.99, step: 0.01 },
  { id: "ltLB", type: "int", title: "Long-Term LB", defval: 40, min: 1 },
  { id: "mtLB", type: "int", title: "Medium-Term LB", defval: 14, min: 1 },
  { id: "str", type: "int", title: "Entry Strength", defval: 3, min: 1 },
  { id: "sbc", type: "bool", title: "Highlight WVF Was True Now False", defval: true },
  { id: "sbcc", type: "bool", title: "Highlight WVF Is True", defval: false },
  { id: "sbcFilt", type: "bool", title: "Highlight Filtered Entry", defval: true },
  { id: "sbcAggr", type: "bool", title: "Highlight Aggressive Filtered Entry", defval: false },
  { id: "sgb", type: "bool", title: "Turn All Bars Gray", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "Williams Vix Fix", color: "#787B86", lineWidth: 4, style: "histogram" },
  { id: "plot1", title: "Alert If WVF = True", color: "#00FF00", lineWidth: 2 },
  { id: "plot2", title: "Alert If WVF Was True Now False", color: "#00FFFF", lineWidth: 2 },
  { id: "plot3", title: "Alert Filtered Entry", color: "#FF00FF", lineWidth: 2 },
  { id: "plot4", title: "Alert Aggressive Filtered Entry", color: "#FFA500", lineWidth: 2 }
];
var metadata = {
  title: "CM Williams Vix Fix V3",
  shortTitle: "VixFixV3",
  overlay: false
};
function study(inputs) {
  const { length, bbLen, bbMult, lookbackPct, pctHighest, ltLB, mtLB, str, sbc, sbcc, sbcFilt, sbcAggr, sgb } = { ...defaultInputs, ...inputs };
  const warmup = Math.max(length, bbLen, lookbackPct);
  return {
    init() {
      const s = {
        highestClose: new WindowExtreme(false, length),
        // BB on WVF
        mid: new WindowSma(bbLen),
        dev: new WindowStdev(bbLen),
        // Range high for percentile threshold: rangeHigh = highest(wvf, lb) * ph
        wvfHigh: new WindowExtreme(false, lookbackPct),
        wvf: [],
        upperBand: [],
        rangeHigh: [],
        plots: Array.from({ length: 5 }, () => []),
        barColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.highestClose, s.mid, s.dev, s.wvfHigh];
      s.lists = [s.barColors];
      s.series = [s.wvf, s.upperBand, s.rangeHigh, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const hc = s.highestClose.step(b.close);
      const wvf = hc === 0 || isNaN(hc) ? 0 : (hc - b.low) / hc * 100;
      s.wvf[i] = wvf;
      const midLine = s.mid.step(wvf);
      const sDev = s.dev.step(wvf);
      const ub = midLine + bbMult * sDev;
      const rh = s.wvfHigh.step(wvf) * pctHighest;
      s.upperBand[i] = ub;
      s.rangeHigh[i] = rh;
      const p = s.plots;
      if (i < warmup) {
        for (let k = 0; k < 5; k++)
          p[k][i] = { time, value: NaN };
        return;
      }
      const isActive = wvf >= ub || wvf >= rh;
      const alert1 = isActive ? 1 : 0;
      let alert2 = 0;
      let alert3 = 0;
      let alert4 = 0;
      if (i > 0) {
        const prevWvf = s.wvf[i - 1];
        const prevUb = s.upperBand[i - 1];
        const prevRh = s.rangeHigh[i - 1];
        const wasActive = prevWvf >= prevUb || prevWvf >= prevRh;
        alert2 = wasActive && !isActive ? 1 : 0;
      }
      if (i >= Math.max(str, ltLB, mtLB) + 1) {
        const upRange = b.low > bars[i - 1].low && b.close > bars[i - 1].high;
        const prevWvf2 = s.wvf[i - 1];
        const prevUb2 = s.upperBand[i - 1];
        const prevRh2 = s.rangeHigh[i - 1];
        const filtered = (prevWvf2 >= prevUb2 || prevWvf2 >= prevRh2) && (wvf < ub && wvf < rh);
        const closeStr = b.close > bars[i - str].close;
        const closeLt = b.close < bars[i - ltLB].close || b.close < bars[i - mtLB].close;
        alert3 = upRange && closeStr && closeLt && filtered ? 1 : 0;
        const upRangeAggr = b.close > bars[i - 1].close && b.close > bars[i - 1].open;
        const filteredAggr = (prevWvf2 >= prevUb2 || prevWvf2 >= prevRh2) && !(wvf < ub && wvf < rh);
        alert4 = upRangeAggr && closeStr && closeLt && filteredAggr ? 1 : 0;
      }
      p[0][i] = { time, value: wvf * -1, color: isActive ? "#00FF00" : "#808080" };
      p[1][i] = { time, value: alert1 };
      p[2][i] = { time, value: alert2 };
      p[3][i] = { time, value: alert3 };
      p[4][i] = { time, value: alert4 };
      let c = null;
      if (sbcAggr && alert4 === 1)
        c = "#FFA500";
      if (sbcFilt && alert3 === 1)
        c = "#FF00FF";
      if (sbc && alert2 === 1)
        c = "#00FFFF";
      if (sbcc && alert1 === 1)
        c = "#00FF00";
      if (sgb)
        c = "#808080";
      if (c)
        s.barColors.push({ time, color: c });
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": p[0].slice(), "plot1": p[1].slice(), "plot2": p[2].slice(), "plot3": p[3].slice(), "plot4": p[4].slice() },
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
var CMVixFixV3 = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CMVixFixV3,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
