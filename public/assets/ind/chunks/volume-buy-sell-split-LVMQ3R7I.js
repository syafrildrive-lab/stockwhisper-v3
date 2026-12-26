import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-buy-sell-split.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  buyingColor: "rgb(91, 156, 246)",
  sellingColor: "rgb(255, 255, 51)",
  totalVolColor: color.gray,
  avgLineColor: "rgb(153, 0, 153)",
  maLength: 20
};
var inputConfig = [
  { id: "buyingColor", type: "color", title: "Buying Volume Color", defval: "rgb(91, 156, 246)", group: "Color Settings" },
  { id: "sellingColor", type: "color", title: "Selling Volume Color", defval: "rgb(255, 255, 51)", group: "Color Settings" },
  { id: "totalVolColor", type: "color", title: "Total Volume Color", defval: color.gray, group: "Color Settings" },
  { id: "avgLineColor", type: "color", title: "Volume MA Line Color", defval: "rgb(153, 0, 153)", group: "Color Settings" },
  { id: "maLength", type: "int", title: "Volume MA Length", defval: 20, min: 1, group: "Moving Average Settings" }
];
var plotConfig = [
  { id: "plot0", title: "Total Volume", color: String(color.new(color.gray, 50)), lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Majority Volume", color: "rgb(91, 156, 246)", lineWidth: 1, style: "columns" },
  { id: "plot2", title: "Minority Volume", color: "rgb(255, 255, 51)", lineWidth: 1, style: "columns" },
  { id: "plot3", title: "Above Avg Marker", color: "rgb(153, 0, 153)", lineWidth: 1 }
];
var metadata = {
  title: "[Top] Volume Buy/Sell Split",
  shortTitle: "[Top] Volume Split",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const totalCol = String(color.new(cfg.totalVolColor, 50));
  const v = (x) => Number.isFinite(x) ? x : NaN;
  return {
    init() {
      const avg = new WindowSma(cfg.maLength);
      const s = { avg, plots: [[], [], [], []], steps: [avg], vars: {}, lists: [], series: [] };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const { time, high, low, close } = bars[i];
      const vol = bars[i].volume ?? NaN;
      const avgVol = s.avg.step(vol) ?? NaN;
      const pr = ne(high, low) ? high - low : 1e-4;
      const buyingVol = vol * (close - low) / pr;
      const sellingVol = vol * (high - close) / pr;
      const majorityVol = Math.max(buyingVol, sellingVol);
      const minorityVol = Math.min(buyingVol, sellingVol);
      const majorityColor = ge(buyingVol, sellingVol) ? cfg.buyingColor : cfg.sellingColor;
      const minorityColor = lt(buyingVol, sellingVol) ? cfg.buyingColor : cfg.sellingColor;
      const p = s.plots;
      p[0][i] = { time, value: v(vol), color: totalCol };
      p[1][i] = { time, value: v(majorityVol), color: majorityColor };
      p[2][i] = { time, value: v(minorityVol), color: minorityColor };
      p[3][i] = { time, value: gt(vol, avgVol) ? avgVol : NaN, color: cfg.avgLineColor };
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice() }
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
var VolumeBuySellSplit = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumeBuySellSplit,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
