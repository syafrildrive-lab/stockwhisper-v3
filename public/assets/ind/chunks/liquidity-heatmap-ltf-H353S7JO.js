import {
  otherSymbolChart,
  securityLowerTf
} from "./chunk-CQA4RIRQ.js";
import {
  symbolBarsOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/liquidity-heatmap-ltf.ts
import {
  color,
  box,
  line,
  array,
  timeframe,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  res: "1",
  heatmapColor0: "#0a0032",
  heatmapColor1: "#880e4f",
  heatmapColor2: "#ffeb3b",
  bullColor: "#0cb51a",
  bearColor: "#ff1100"
};
var inputConfig = [
  { id: "res", type: "timeframe", title: "LTF Timeframe", defval: "1" },
  { id: "heatmapColor0", type: "color", title: "Heatmap", defval: "#0a0032", group: "Style", inline: "inline0" },
  { id: "heatmapColor1", type: "color", title: "", defval: "#880e4f", group: "Style", inline: "inline0" },
  { id: "heatmapColor2", type: "color", title: "", defval: "#ffeb3b", group: "Style", inline: "inline0" },
  { id: "bullColor", type: "color", title: "Lines", defval: "#0cb51a", group: "Style", inline: "inline1" },
  { id: "bearColor", type: "color", title: "", defval: "#ff1100", group: "Style", inline: "inline1" }
];
var plotConfig = [];
var drawingKinds = ["line", "box"];
var metadata = {
  title: "LTF Activity Heatmap [LuxAlgo]",
  shortTitle: "LTF Activity Heatmap [LuxAlgo]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var MAX_OBJECTS = 500;
function lowerTimeframeRequested(ltf, chartTf) {
  return ltf !== "" && timeframe.in_seconds(ltf) !== timeframe.in_seconds(chartTf);
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const tf = chartTimeframe([], chart);
  if (tf === "" || !lowerTimeframeRequested(cfg.res, tf))
    return [];
  return [{ symbol: tickeridOf(chart), timeframe: cfg.res }];
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const chartTf = chartTimeframe(bars, chart) || "1D";
  if (cfg.res !== "" && timeframe.in_seconds(cfg.res) > timeframe.in_seconds(chartTf)) {
    throw new Error(`The lower timeframe "${cfg.res}" is above the chart timeframe "${chartTf}"`);
  }
  let intrabars;
  if (n > 0 && lowerTimeframeRequested(cfg.res, chartTf)) {
    const [ltfBars] = symbolBarsOf([{ symbol: tickeridOf(chart), timeframe: cfg.res }], chart);
    const merge = otherSymbolChart(bars, chart);
    const ranges = securityLowerTf(bars, ltfBars, cfg.res, merge, { other: { timezone: chart?.timezone, session: chart?.session } });
    intrabars = (i) => ltfBars.slice(ranges[i][0], ranges[i][1]);
  } else {
    intrabars = (i) => [bars[i]];
  }
  resetDrawings({ line: MAX_OBJECTS, box: MAX_OBJECTS, label: 50 });
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const ib = intrabars(i);
    if (ib.length === 0)
      continue;
    const b = bars[i];
    const css1 = gt(b.close, b.open) ? cfg.bullColor : cfg.bearColor;
    line.new(i, b.high, i, b.low, "bar_index", "none", css1);
    const v = ib.map((x) => x.volume ?? NaN);
    const vMin = array.min(v);
    const vMax = array.max(v);
    for (let k = 0; k < ib.length; k++) {
      const getV = v[k];
      const getO = ib[k].open;
      const getC = ib[k].close;
      const isMax = eq(getV, vMax);
      const css0 = color.from_gradient(getV, vMin, vMax, cfg.heatmapColor0, cfg.heatmapColor1);
      box.new(
        i,
        getO,
        i + 1,
        getC,
        "transparent",
        void 0,
        void 0,
        void 0,
        void 0,
        isMax ? cfg.heatmapColor2 : css0
      );
      if (isMax) {
        line.new(i, getC, i + 1, getC, "bar_index", "none", css1);
        line.new(i, getO, i + 1, getO, "bar_index", "none", css1);
      }
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars)
  };
}
var LiquidityHeatmapLtf = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds,
  requiredSymbols
};
export {
  LiquidityHeatmapLtf,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
