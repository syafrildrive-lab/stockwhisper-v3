import {
  WindowSma,
  WindowStdev,
  WindowSum,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/quant-vwap-system-3-8.ts
import {
  color
} from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Squeeze Fired", message: "Volatility Squeeze has fired!" }
];
var defaultInputs = {
  squeezeMethod: "Smart Hybrid (Universal)",
  lookback: 100,
  zThresh: -0.8,
  ratioThresh: 0.8,
  minSqueeze: 1,
  len: 20,
  bullStrong: "#00ffbb",
  bullWeak: "#005a42",
  bearStrong: "#ff1100",
  bearWeak: "#800000",
  squeezeColor: color.yellow,
  zeroColor: String(color.new("#00ffbb", 30))
};
var inputConfig = [
  {
    id: "squeezeMethod",
    type: "string",
    title: "Squeeze Model",
    defval: "Smart Hybrid (Universal)",
    options: ["Smart Hybrid (Universal)", "Classic Ratio (Scalping)", "Quant Z-Score (Swing)"]
  },
  { id: "lookback", type: "int", title: "Lookback", defval: 100 },
  { id: "zThresh", type: "float", title: "Quant Threshold (Sigma)", defval: -0.8, step: 0.1 },
  { id: "ratioThresh", type: "float", title: "Classic Threshold (Ratio)", defval: 0.8, step: 0.05 },
  {
    id: "minSqueeze",
    type: "int",
    title: "Min Squeeze Bars",
    defval: 1,
    min: 1,
    tooltip: "Increase to 2 or 3 to filter out single-dot noise."
  },
  { id: "len", type: "int", title: "Price Length", defval: 20 },
  { id: "bullStrong", type: "color", title: "Bull Strong", defval: "#00ffbb" },
  { id: "bullWeak", type: "color", title: "Bull Weak", defval: "#005a42" },
  { id: "bearStrong", type: "color", title: "Bear Strong", defval: "#ff1100" },
  { id: "bearWeak", type: "color", title: "Bear Weak", defval: "#800000" },
  { id: "squeezeColor", type: "color", title: "Squeeze Dot", defval: color.yellow },
  { id: "zeroColor", type: "color", title: "Zero Glow", defval: String(color.new("#00ffbb", 30)) }
];
var plotConfig = [
  { id: "plot0", title: "Zero Base", color: String(color.new("#00ffbb", 30)), lineWidth: 3 },
  { id: "plot1", title: "Momentum", color: "#00ffbb", lineWidth: 2 },
  { id: "plot2", title: "Squeeze Active", color: color.yellow, lineWidth: 5, style: "circles" }
];
var ZONE_LINE = String(color.new(color.gray, 100));
var hlineConfig = [
  { id: "hline_h2", price: 2, title: "Top Zone Start", color: ZONE_LINE, linestyle: "dashed" },
  { id: "hline_h3", price: 3, title: "Top Zone End", color: ZONE_LINE, linestyle: "dashed" },
  { id: "hline_l2", price: -2, title: "Bot Zone Start", color: ZONE_LINE, linestyle: "dashed" },
  { id: "hline_l3", price: -3, title: "Bot Zone End", color: ZONE_LINE, linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_bear", plot1: "hline_h2", plot2: "hline_h3", color: String(color.new("#ff1100", 85)), title: "Bear Zone" },
  { id: "fill_bull", plot1: "hline_l2", plot2: "hline_l3", color: String(color.new("#00ffbb", 85)), title: "Bull Zone" }
];
var metadata = {
  title: "Quant Z-Score Squeeze [Gold Edition]",
  shortTitle: "Quant Cycler",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var div = (x, y) => y === 0 ? NaN : x / y;
var finite = (v) => Number.isFinite(v) ? v : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bearZone = String(color.new(cfg.bearStrong, 85));
  const bullZone = String(color.new(cfg.bullStrong, 85));
  return {
    init() {
      const sma = new WindowSma(cfg.len);
      const dev = new WindowStdev(cfg.len);
      const bwMean = new WindowSma(cfg.lookback);
      const bwDev = new WindowStdev(cfg.lookback);
      const bwAvg = new WindowSma(20);
      const sqSum = new WindowSum(cfg.minSqueeze);
      const s = {
        sma,
        dev,
        bwMean,
        bwDev,
        bwAvg,
        sqSum,
        priceZ: [],
        isValid: [],
        plot0: [],
        plot1: [],
        plot2: [],
        markers: [],
        fired: [],
        times: [],
        steps: [sma, dev, bwMean, bwDev, bwAvg, sqSum],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.times];
      s.series = [s.priceZ, s.isValid, s.plot0, s.plot1, s.plot2, s.fired];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      const vwapCurr = s.sma.step(close);
      const stdev = s.dev.step(close);
      const priceZ = (close - vwapCurr) / stdev;
      s.priceZ[i] = priceZ;
      const rawBw = div(stdev * 4, vwapCurr);
      const bwMean = s.bwMean.step(rawBw);
      const bwStdev = s.bwDev.step(rawBw);
      const bwRatioAvg = s.bwAvg.step(rawBw);
      const bwZ = (rawBw - bwMean) / bwStdev;
      const sqQuant = lt(bwZ, cfg.zThresh);
      const sqClassic = lt(rawBw, bwRatioAvg * cfg.ratioThresh);
      const sqHybrid = sqClassic || lt(bwZ, -1);
      const isSqueeze = cfg.squeezeMethod === "Quant Z-Score (Swing)" ? sqQuant : cfg.squeezeMethod === "Classic Ratio (Scalping)" ? sqClassic : sqHybrid;
      const sqCount = Math.trunc(s.sqSum.step(isSqueeze ? 1 : 0));
      const isValid = ge(sqCount, cfg.minSqueeze);
      s.isValid[i] = isValid;
      const up = i > 0 && gt(priceZ, s.priceZ[i - 1]);
      const positive = gt(priceZ, 0);
      const finalColor = positive ? up ? cfg.bullStrong : cfg.bullWeak : up ? cfg.bearWeak : cfg.bearStrong;
      const fired = i > 0 && s.isValid[i - 1] && !isValid;
      s.fired[i] = fired;
      if (fired) {
        s.markers.push({
          time: b.time,
          position: "atPriceMiddle",
          price: 0,
          shape: "diamond",
          color: color.white,
          size: "tiny"
        });
        s.times.push(b.time);
      }
      s.plot0[i] = { time: b.time, value: 0, color: cfg.zeroColor };
      s.plot1[i] = { time: b.time, value: finite(priceZ), color: finalColor };
      s.plot2[i] = { time: b.time, value: isValid ? 0 : NaN, color: cfg.squeezeColor };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [
          { value: 2, options: { title: "Top Zone Start", color: ZONE_LINE, linestyle: "dashed" } },
          { value: 3, options: { title: "Top Zone End", color: ZONE_LINE, linestyle: "dashed" } },
          { value: -2, options: { title: "Bot Zone Start", color: ZONE_LINE, linestyle: "dashed" } },
          { value: -3, options: { title: "Bot Zone End", color: ZONE_LINE, linestyle: "dashed" } }
        ],
        fills: [
          { plot1: "hline_h2", plot2: "hline_h3", options: { title: "Bear Zone" }, colors: new Array(n).fill(bearZone) },
          { plot1: "hline_l2", plot2: "hline_l3", options: { title: "Bull Zone" }, colors: new Array(n).fill(bullZone) }
        ],
        markers: s.markers.slice(),
        // alertcondition(squeeze_fired, "Squeeze Fired")
        alerts: liveAlertStates(alertConditions, [s.times], [n > 0 && s.fired[n - 1]])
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
var QuantVwapSystem38 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig,
  alertConditions
};
export {
  QuantVwapSystem38,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
