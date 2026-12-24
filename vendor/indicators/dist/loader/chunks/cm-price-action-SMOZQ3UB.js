import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cm-price-action.ts
var defaultInputs = {
  pctP: 66,
  pblb: 6,
  pctS: 5,
  showPinBars: true,
  showShavedBars: true,
  showInsideBars: true,
  showOutsideBars: true,
  showGrayBars: false
};
var inputConfig = [
  { id: "pctP", type: "int", title: "Pin Bar Wick %", defval: 66, min: 1, max: 99 },
  { id: "pblb", type: "int", title: "PBar Lookback", defval: 6, min: 1 },
  { id: "pctS", type: "int", title: "Shaved Bar %", defval: 5, min: 1, max: 99 },
  { id: "showPinBars", type: "bool", title: "Show Pin Bars", defval: true },
  { id: "showShavedBars", type: "bool", title: "Show Shaved Bars", defval: true },
  { id: "showInsideBars", type: "bool", title: "Show Inside Bars", defval: true },
  { id: "showOutsideBars", type: "bool", title: "Show Outside Bars", defval: true },
  { id: "showGrayBars", type: "bool", title: "Check Box To Turn Bars Gray?", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "Close", color: "transparent", lineWidth: 0, display: "none" }
];
var metadata = {
  title: "CM Price Action Bars",
  shortTitle: "CMPriceAction",
  overlay: true
};
function study(inputs) {
  const { pctP, pblb, pctS, showPinBars, showShavedBars, showInsideBars, showOutsideBars, showGrayBars } = { ...defaultInputs, ...inputs };
  const pctCp = pctP * 0.01;
  const pctCPO = 1 - pctCp;
  const pctCs = pctS * 0.01;
  return {
    init() {
      const s = { plot0: [], barColors: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.barColors];
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const curr = bars[i];
      s.plot0[i] = { time: curr.time, value: NaN };
      if (i < 1)
        return;
      const prev = bars[i - 1];
      const range = curr.high - curr.low;
      let lowestLow = curr.low;
      let highestHigh = curr.high;
      for (let j = 0; j < pblb && i - j >= 0; j++) {
        lowestLow = Math.min(lowestLow, bars[i - j].low);
        highestHigh = Math.max(highestHigh, bars[i - j].high);
      }
      const pBarUp = showPinBars && curr.open > curr.high - range * pctCPO && curr.close > curr.high - range * pctCPO && curr.low <= lowestLow;
      const pBarDn = showPinBars && curr.open < curr.high - range * pctCp && curr.close < curr.high - range * pctCp && curr.high >= highestHigh;
      const sBarUp = showShavedBars && curr.close >= curr.high - range * pctCs;
      const sBarDn = showShavedBars && curr.close <= curr.low + range * pctCs;
      const insideBar = showInsideBars && curr.high <= prev.high && curr.low >= prev.low;
      const outsideBar = showOutsideBars && curr.high > prev.high && curr.low < prev.low;
      let color;
      if (pBarUp)
        color = "#00FF00";
      if (pBarDn)
        color = "#FF0000";
      if (sBarDn)
        color = "#FF00FF";
      if (sBarUp)
        color = "#00FFFF";
      if (insideBar)
        color = "#FFFF00";
      if (outsideBar)
        color = "#FFA500";
      if (color == null && showGrayBars)
        color = "#787B86";
      if (color != null)
        s.barColors.push({ time: curr.time, color });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() },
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
var CMPriceAction = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CMPriceAction,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
