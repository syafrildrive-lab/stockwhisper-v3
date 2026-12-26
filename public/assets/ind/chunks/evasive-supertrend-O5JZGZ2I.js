// src/community/evasive-supertrend.ts
import {
  ta,
  color,
  label,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var defaultInputs = {
  lengthInput: 10,
  multiplierInput: 3,
  thresholdInput: 1,
  alphaInput: 0.5,
  showLabelsInput: true,
  showFillsInput: true
};
var ST_GROUP = "Supertrend Settings";
var NOISE_GROUP = "Noise Avoidance Logic";
var VISUAL_GROUP = "Visualization";
var inputConfig = [
  { id: "lengthInput", type: "int", title: "ATR Length", defval: 10, min: 1, group: ST_GROUP },
  { id: "multiplierInput", type: "float", title: "Base Multiplier", defval: 3, min: 0.1, step: 0.1, group: ST_GROUP },
  {
    id: "thresholdInput",
    type: "float",
    title: "Noise Threshold (xATR)",
    defval: 1,
    min: 0.1,
    step: 0.1,
    group: NOISE_GROUP,
    tooltip: "If price gets closer to the band than this value, the band is pushed away."
  },
  {
    id: "alphaInput",
    type: "float",
    title: "Expansion Alpha (xATR)",
    defval: 0.5,
    min: 0,
    step: 0.1,
    group: NOISE_GROUP,
    tooltip: "Distance (in ATRs) to push the band away when noise is detected."
  },
  { id: "showLabelsInput", type: "bool", title: "Show Signal Labels", defval: true, group: VISUAL_GROUP },
  { id: "showFillsInput", type: "bool", title: "Show Gradient Fills", defval: true, group: VISUAL_GROUP }
];
var BULL_COLOR = "#089981";
var BEAR_COLOR = "#f23645";
var plotConfig = [
  { id: "plot0", title: "Trend Switch Dot", color: BULL_COLOR, lineWidth: 4, style: "circles", palette: [BULL_COLOR, BEAR_COLOR] },
  { id: "plot1", title: "Band for Fill", color: "transparent", lineWidth: 1 },
  { id: "plot2", title: "Solid Band", color: BULL_COLOR, lineWidth: 2, style: "linebr", palette: [BULL_COLOR, BEAR_COLOR] },
  {
    id: "plot3",
    title: "Dotted Band",
    color: BULL_COLOR,
    lineWidth: 2,
    style: "linebr",
    linestyle: "dotted",
    palette: [BULL_COLOR, BEAR_COLOR]
  },
  { id: "plot4", title: "Source", color: "transparent", lineWidth: 1 }
];
var BULL_50 = String(color.new(BULL_COLOR, 50));
var BULL_100 = String(color.new(BULL_COLOR, 100));
var BEAR_50 = String(color.new(BEAR_COLOR, 50));
var BEAR_100 = String(color.new(BEAR_COLOR, 100));
var fillConfig = [
  {
    id: "fill0",
    plot1: "plot1",
    plot2: "plot4",
    title: "Trend Fill",
    visible: "showFillsInput",
    topColor: BULL_50,
    bottomColor: BEAR_50
  }
];
var drawingKinds = ["label"];
var metadata = {
  title: "Evasive SuperTrend [LuxAlgo]",
  shortTitle: "LuxAlgo - Evasive SuperTrend",
  overlay: true
};
var lt = (a, b) => b - a > 1e-10;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const atr = ta.atr(bars, cfg.lengthInput).toArray().map((v) => v ?? NaN);
  resetDrawings({ label: 500 });
  const pDot = [];
  const pBand = [];
  const pSolid = [];
  const pDotted = [];
  const pSrc = [];
  const topValue = [];
  const bottomValue = [];
  const topColor = [];
  const bottomColor = [];
  let stBand = NaN;
  let trend = 1;
  let prevTrend = NaN;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const a = atr[i];
    const src = (b.high + b.low) / 2;
    const upperBase = src + cfg.multiplierInput * a;
    const lowerBase = src - cfg.multiplierInput * a;
    const prevBand = isNaN(stBand) ? trend === 1 ? lowerBase : upperBase : stBand;
    const isNoisy = lt(Math.abs(b.close - prevBand), a * cfg.thresholdInput);
    if (trend === 1) {
      stBand = isNoisy ? prevBand - a * cfg.alphaInput : Math.max(lowerBase, prevBand);
      if (lt(b.close, stBand)) {
        trend = -1;
        stBand = upperBase;
      }
    } else {
      stBand = isNoisy ? prevBand + a * cfg.alphaInput : Math.min(upperBase, prevBand);
      if (lt(stBand, b.close)) {
        trend = 1;
        stBand = lowerBase;
      }
    }
    const trendChanged = !isNaN(prevTrend) && trend !== prevTrend;
    prevTrend = trend;
    const stColor = trend === 1 ? BULL_COLOR : BEAR_COLOR;
    pDot.push({ time: b.time, value: trendChanged ? stBand : NaN, color: stColor });
    pBand.push({ time: b.time, value: stBand });
    pSolid.push({ time: b.time, value: isNoisy ? NaN : stBand, color: stColor });
    pDotted.push({ time: b.time, value: isNoisy ? stBand : NaN, color: stColor });
    pSrc.push({ time: b.time, value: src });
    topValue.push(isNaN(stBand) ? NaN : Math.max(src, stBand));
    bottomValue.push(isNaN(stBand) ? NaN : Math.min(src, stBand));
    topColor.push(trend === 1 ? BULL_50 : BEAR_100);
    bottomColor.push(trend === 1 ? BULL_100 : BEAR_50);
    if (cfg.showLabelsInput && trendChanged) {
      label.new(
        i,
        stBand,
        trend === 1 ? "BULL" : "BEAR",
        "bar_index",
        "price",
        stColor,
        trend === 1 ? "label_up" : "label_down",
        "#FFFFFF",
        "tiny"
      );
    }
  }
  setDrawingBar(null);
  const labels = label.all().map((l) => ({
    time: bars[l.x].time,
    price: l.y,
    text: l.text ?? "",
    color: String(l.color),
    textColor: "#FFFFFF",
    style: l.style,
    size: "tiny"
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: pDot, plot1: pBand, plot2: pSolid, plot3: pDotted, plot4: pSrc },
    fills: cfg.showFillsInput ? [{ id: "fill0", plot1: "plot1", plot2: "plot4", options: { title: "Trend Fill" }, gradient: { topValue, bottomValue, topColor, bottomColor } }] : [],
    labels
  };
}
var EvasiveSupertrend = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  drawingKinds
};
export {
  EvasiveSupertrend,
  calculate,
  defaultInputs,
  drawingKinds,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};
