import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-comparison-with-buyer-seller-pressure.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  smaLength3: 3,
  smaLength5: 5,
  smaLength10: 10,
  smaLength20: 20,
  pressureThreshold: 0.75,
  show3DayAvg: true,
  show5DayAvg: true,
  show10DayAvg: true,
  show20DayAvg: true,
  showDailyVolume: true
};
var PRESSURE_TOOLTIP = "Buyer Pressure (Strong Buying) :ideal Range: Typically 0.75 to 1.0 (or higher) & Seller Pressure (Strong Selling) :ideal Range: Typically 0.75 to 1.0 (or higher) & Neutral or Indecision Zone Ideal Range: Typically 0.25 to 0.75 for both buyer and seller pressure.";
var inputConfig = [
  { id: "smaLength3", type: "int", title: "3-Day SMA Length", defval: 3, min: 3, max: 3 },
  { id: "smaLength5", type: "int", title: "5-Day SMA Length", defval: 5, min: 5, max: 5 },
  { id: "smaLength10", type: "int", title: "10-Day SMA Length", defval: 10, min: 10, max: 10 },
  { id: "smaLength20", type: "int", title: "10-Day SMA Length", defval: 20, min: 20, max: 20 },
  { id: "pressureThreshold", type: "float", title: "Pressure Threshold", defval: 0.75, min: 0, step: 0.01, tooltip: PRESSURE_TOOLTIP },
  { id: "show3DayAvg", type: "bool", title: "Show 3-Day Average Volume", defval: true },
  { id: "show5DayAvg", type: "bool", title: "Show 5-Day Average Volume", defval: true },
  { id: "show10DayAvg", type: "bool", title: "Show 10-Day Average Volume", defval: true },
  { id: "show20DayAvg", type: "bool", title: "Show 20-Day Average", defval: true },
  { id: "showDailyVolume", type: "bool", title: "Show Daily Volume", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Buyer Pressure", color: color.green, lineWidth: 1 },
  { id: "plot1", title: "Seller Pressure", color: color.red, lineWidth: 1 },
  { id: "plot2", title: "3-Day Avg Volume", color: "#2962ff", lineWidth: 1, style: "columns" },
  { id: "plot3", title: "5-Day Avg Volume", color: "#673ab7", lineWidth: 1, style: "columns" },
  { id: "plot4", title: "10-Day Avg Volume", color: "#ff9800", lineWidth: 1, style: "columns" },
  { id: "plot5", title: "20-Day Avg Volume", color: "#00bcd4", lineWidth: 1, style: "columns" },
  { id: "plot6", title: "Daily Volume", color: "#d6ad6e", lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Volume Comparison with Buyer/Seller Pressure",
  shortTitle: "Volume Comparison with Buyer/Seller Pressure",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lengths = [cfg.smaLength3, cfg.smaLength5, cfg.smaLength10, cfg.smaLength20];
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const buyBg = String(color.new(color.green, 85));
  const sellBg = String(color.new(color.red, 85));
  const neutralBg = String(color.new(color.gray, 95));
  const hl3 = String(color.rgb(41, 98, 255, 80));
  const hl5 = String(color.rgb(103, 58, 183, 80));
  const hl10 = String(color.rgb(255, 152, 0, 80));
  const hl20 = String(color.rgb(0, 188, 212, 80));
  return {
    init() {
      const s = {
        smas: lengths.map(() => taStep.sma()),
        plots: Array.from({ length: 7 }, () => []),
        markers: [],
        bgColors: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = s.smas;
      s.lists = [s.markers, s.bgColors, ...s.times];
      s.series = [...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = b.volume ?? NaN;
      const [avg3, avg5, avg10, avg20] = s.smas.map((m, k) => m.step(v, lengths[k]));
      const buyerPressure = (b.close - b.open) / (b.high - b.low);
      const sellerPressure = (b.open - b.close) / (b.high - b.low);
      const strongBuy = ge(buyerPressure, 0.75);
      const strongSell = ge(sellerPressure, 0.75);
      [strongBuy, strongSell, !strongBuy && !strongSell].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(t);
      });
      const bgColors = s.bgColors;
      bgColors.push({ time: t, color: strongBuy ? buyBg : strongSell ? sellBg : neutralBg });
      const above3 = gt(v, avg3);
      const above5 = gt(v, avg5);
      const above10 = gt(v, avg10);
      const above20 = gt(v, avg20);
      if (above3)
        bgColors.push({ time: t, color: hl3 });
      if (above5)
        bgColors.push({ time: t, color: hl5 });
      if (above10)
        bgColors.push({ time: t, color: hl10 });
      if (above20)
        bgColors.push({ time: t, color: hl20 });
      const p = s.plots;
      p[0][i] = { time: t, value: fin(buyerPressure), color: color.green };
      p[1][i] = { time: t, value: fin(sellerPressure), color: color.red };
      p[2][i] = { time: t, value: cfg.show3DayAvg ? fin(avg3) : NaN, color: "#2962ff" };
      p[3][i] = { time: t, value: cfg.show5DayAvg ? fin(avg5) : NaN, color: "#673ab7" };
      p[4][i] = { time: t, value: cfg.show10DayAvg ? fin(avg10) : NaN, color: "#ff9800" };
      p[5][i] = { time: t, value: cfg.show20DayAvg ? fin(avg20) : NaN, color: "#00bcd4" };
      p[6][i] = { time: t, value: cfg.showDailyVolume ? fin(v) : NaN, color: "#d6ad6e" };
      const markers = s.markers;
      if (above3)
        markers.push({ time: t, position: "top", shape: "circle", color: "#2962ff", size: "small" });
      if (above5)
        markers.push({ time: t, position: "top", shape: "labelUp", color: "#673ab7", size: "small" });
      if (above10)
        markers.push({ time: t, position: "top", shape: "arrowUp", color: "#ff9800", size: "small" });
      if (above20)
        markers.push({ time: t, position: "top", shape: "flag", color: "#00bcd4", size: "tiny" });
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "Strong Buy Signal", message: "A strong buy signal has been detected (Buyer Pressure >= 0.75)." },
  { id: "alert1", title: "Strong Sell Signal", message: "A strong sell signal has been detected (Seller Pressure >= 0.75)." },
  { id: "alert2", title: "Neutral Market", message: "Market is neutral, with no strong buyer or seller dominance." }
];
var VolumeComparisonWithBuyerSellerPressure = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VolumeComparisonWithBuyerSellerPressure,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
