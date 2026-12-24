import {
  alertStates
} from "./chunk-JJ5JHFUC.js";

// src/community/cci-stochastic.ts
import {
  ta,
  color,
  callsite,
  getSourceSeries
} from "oakscriptjs";
var defaultInputs = {
  source: "close",
  cciPeriod: 28,
  stochPeriod: 28,
  stochSmoothK: 3,
  stochSmoothD: 3,
  dOrK: "D",
  overbought: 80,
  oversold: 20,
  showArrows: true,
  showArrowsEnter: true,
  showArrowsCenter: false,
  showArrowsExit: true
};
var inputConfig = [
  { id: "source", type: "source", title: "source", defval: "close" },
  { id: "cciPeriod", type: "int", title: "CCI Period", defval: 28 },
  { id: "stochPeriod", type: "int", title: "Stoch Period", defval: 28 },
  { id: "stochSmoothK", type: "int", title: "Stoch Smooth K", defval: 3 },
  { id: "stochSmoothD", type: "int", title: "Stoch Smooth D", defval: 3 },
  { id: "dOrK", type: "string", title: "d_or_k", defval: "D", options: ["D", "K"] },
  { id: "overbought", type: "int", title: "Overbought", defval: 80 },
  { id: "oversold", type: "int", title: "Oversold", defval: 20 },
  { id: "showArrows", type: "bool", title: "Show Arrows", defval: true },
  { id: "showArrowsEnter", type: "bool", title: "Show Arrows on Enter zone", defval: true },
  { id: "showArrowsCenter", type: "bool", title: "Show Arrows on Center zone", defval: false },
  { id: "showArrowsExit", type: "bool", title: "Show Arrows on Exit zone", defval: true }
];
var RED = "#FF5252";
var LIME = "#00E676";
var GREEN = "#4CAF50";
var GRAY = "#787B86";
var AQUA = "#00BCD4";
var FUCHSIA = "#E040FB";
var ORANGE = "#FF9800";
var MAROON = "#880E4F";
var NONE = String(color.new("#FFFFFF", 100));
var plotConfig = [
  // plot(ma, "Moving Average", linewidth=3, color=ma_color): red above OB, green below OS, gray between
  { id: "plot0", title: "Moving Average", color: GRAY, lineWidth: 3, palette: [RED, GREEN, GRAY] }
];
var hlineConfig = [
  { id: "hline_ob", price: 80, title: "Upper Line", color: RED, linestyle: "solid", linewidth: 1 },
  { id: "hline_os", price: 20, title: "Lower Line", color: LIME, linestyle: "solid", linewidth: 1 },
  { id: "hline_mid", price: 50, title: "Mid Line", color: GRAY, linestyle: "solid", linewidth: 1 },
  { id: "hline_max", price: 100, title: "Max Level", color: NONE, linestyle: "dotted", linewidth: 1 },
  { id: "hline_min", price: 0, title: "Min Level", color: NONE, linestyle: "dotted", linewidth: 1 }
];
var fillConfig = [
  { id: "fill_ob", plot1: "hline_max", plot2: "hline_ob", color: String(color.new(RED, 90)), title: "Hlines Background" },
  { id: "fill_os", plot1: "hline_min", plot2: "hline_os", color: String(color.new(GREEN, 90)), title: "Hlines Background" }
];
var metadata = {
  title: "CCI Stochastic",
  shortTitle: "CCI_S",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const OB = cfg.overbought;
  const OS = cfg.oversold;
  const cci = ta.cci(getSourceSeries(bars, cfg.source), cfg.cciPeriod);
  const k = ta.sma(ta.stoch(cci, cci, cci, cfg.stochPeriod), cfg.stochSmoothK);
  const d = ta.sma(k, cfg.stochSmoothD);
  const ma = (cfg.dOrK === "D" ? d : k).toArray().map((v) => v ?? NaN);
  const enterUnder = callsite.crossunder();
  const enterOver = callsite.crossover();
  const exitUnder = callsite.crossunder();
  const exitOver = callsite.crossover();
  const centerUnder = callsite.crossunder();
  const centerOver = callsite.crossover();
  const plot0 = [];
  const obColors = [];
  const osColors = [];
  const markers = [];
  const flags = [[], [], [], [], [], []];
  const arrow = (id, time, up, price, c) => {
    markers.push({
      id,
      time,
      position: "atPriceMiddle",
      price,
      shape: up ? "arrowUp" : "arrowDown",
      color: String(color.new(c, 20)),
      size: "normal"
    });
  };
  for (let i = 0; i < n; i++) {
    const m = ma[i];
    const t = bars[i].time;
    let trendEnter = NaN;
    if (cfg.showArrowsEnter) {
      if (enterUnder(m, OS))
        trendEnter = 1;
      else if (enterOver(m, OB))
        trendEnter = -1;
    }
    let trendExit = NaN;
    if (cfg.showArrowsExit) {
      if (exitUnder(m, OB))
        trendExit = -1;
      else if (exitOver(m, OS))
        trendExit = 1;
    }
    let trendCenter = NaN;
    if (cfg.showArrowsCenter) {
      if (centerUnder(m, 50))
        trendCenter = -1;
      else if (centerOver(m, 50))
        trendCenter = 1;
    }
    plot0.push({ time: t, value: m, color: gt(m, OB) ? RED : lt(m, OS) ? GREEN : GRAY });
    obColors.push(gt(m, OB) ? String(color.new(RED, 90)) : NONE);
    osColors.push(lt(m, OS) ? String(color.new(GREEN, 90)) : NONE);
    const signals = [
      cfg.showArrows && cfg.showArrowsEnter && trendEnter === 1,
      cfg.showArrows && cfg.showArrowsEnter && trendEnter === -1,
      cfg.showArrows && cfg.showArrowsCenter && trendCenter === 1,
      cfg.showArrows && cfg.showArrowsCenter && trendCenter === -1,
      cfg.showArrows && cfg.showArrowsExit && trendExit === 1,
      cfg.showArrows && cfg.showArrowsExit && trendExit === -1
    ];
    signals.forEach((on, k2) => flags[k2].push(on));
    if (signals[0])
      arrow("shape0", t, true, 0, GREEN);
    if (signals[1])
      arrow("shape1", t, false, 100, RED);
    if (signals[2])
      arrow("shape2", t, true, 35, AQUA);
    if (signals[3])
      arrow("shape3", t, false, 65, FUCHSIA);
    if (signals[4])
      arrow("shape4", t, true, 0, ORANGE);
    if (signals[5])
      arrow("shape5", t, false, 100, MAROON);
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    hlines: [
      { value: OB, options: { title: "Upper Line", color: RED, linestyle: "solid", linewidth: 1 } },
      { value: OS, options: { title: "Lower Line", color: LIME, linestyle: "solid", linewidth: 1 } },
      { value: 50, options: { title: "Mid Line", color: GRAY, linestyle: "solid", linewidth: 1 } },
      { value: 100, options: { title: "Max Level", color: NONE, linestyle: "dotted", linewidth: 1 } },
      { value: 0, options: { title: "Min Level", color: NONE, linestyle: "dotted", linewidth: 1 } }
    ],
    fills: [
      { plot1: "hline_max", plot2: "hline_ob", options: { title: "Hlines Background" }, colors: obColors },
      { plot1: "hline_min", plot2: "hline_os", options: { title: "Hlines Background" }, colors: osColors }
    ],
    markers,
    alerts: alertStates(alertConditions, bars, flags)
  };
}
var alertConditions = [
  "Trend Enter Buy",
  "Trend Enter Sell",
  "Trend Center Buy",
  "Trend Center Sell",
  "Trend Exit Buy",
  "Trend Exit Sell"
].map((title, k) => ({ id: `alert${k}`, title, message: title }));
var CCIStochastic = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig,
  alertConditions
};
export {
  CCIStochastic,
  alertConditions,
  calculate,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
