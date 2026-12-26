import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";

// src/community/market-structure-trend-targets.ts
import {
  ta,
  str,
  color,
  callsite,
  Series,
  line,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  length: 10,
  display_per: false,
  display_stop: true,
  col_up: "#54b6d4",
  col_dn: "#cf3737"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 10, min: 2, max: 30 },
  { id: "display_per", type: "bool", title: "Display %", defval: false },
  { id: "display_stop", type: "bool", title: "Display Trailing Stop", defval: true },
  { id: "col_up", type: "color", title: "+", defval: "#54b6d4", inline: "col" },
  { id: "col_dn", type: "color", title: "-", defval: "#cf3737", inline: "col" }
];
var plotConfig = [
  { id: "plot0", title: "Plot", color: "#2962ff", lineWidth: 1, style: "linebr", visible: "display_stop" },
  { id: "plot1", title: "Plot", color: "#2962ff", lineWidth: 5, style: "linebr", visible: "display_stop" },
  { id: "plot2", title: "Plot", color: "rgba(0,0,0,0)", lineWidth: 1 }
];
var fillConfig = [{ id: "fill0", plot1: "plot0", plot2: "plot2", title: "Plots Background" }];
var plotCandleConfig = [{ id: "candles", title: "Candles Trend" }];
var drawingKinds = ["line", "label"];
var metadata = {
  title: "Market Structure Trend Targets [ChartPrime]",
  shortTitle: "Market Structure TT [ChartPrime]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { display_per, display_stop, col_up, col_dn } = cfg;
  const length = Math.trunc(cfg.length);
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (values) => Series.fromArray(bars, values);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const fg = foregroundColorOf(chart);
  const ph = A(ta.pivothigh(S(high), length, length));
  const pl = A(ta.pivotlow(S(low), length, length));
  const source = A(ta.sma(S(bars.map((b) => b.high - b.low)), 50)).map((v) => v * 2);
  const source1 = A(ta.sma(ta.median(S(bars.map((b) => b.close)), 40), 10));
  const hiSrc = A(ta.highest(S(source), 200));
  const loSrc = A(ta.lowest(S(source), 200));
  const volatility = hiSrc.map((v, i) => (v + loSrc[i]) / 2);
  resetDrawings({ line: 500, label: 500 });
  let upper = NaN;
  let lower = NaN;
  let upperCount = 0;
  let lowerCount = 0;
  let upperIndex = 0;
  let lowerIndex = 0;
  let trend = null;
  let lineH = null;
  let lineL = null;
  let priceEnterUp = 0;
  let priceEnterDn = 0;
  const crossUpper = callsite.crossover();
  const crossLower = callsite.crossunder();
  const trendLine = new Array(n).fill(NaN);
  const trendArr = new Array(n).fill(null);
  const colours = new Array(n);
  const touchUp = new Array(n).fill(false);
  const touchDn = new Array(n).fill(false);
  const lowCross = callsite.crossover();
  const highCross = callsite.crossunder();
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    if (!isNaN(ph[i])) {
      upperIndex = i - length;
      upper = high[i - length];
      lineH = line.new(upperIndex, upper, upperIndex, upper, "bar_index", "none", col_up);
    }
    if (!isNaN(pl[i])) {
      lowerIndex = i - length;
      lower = low[i - length];
      lineL = line.new(lowerIndex, lower, lowerIndex, lower, "bar_index", "none", col_dn);
    }
    if (crossUpper(high[i], upper)) {
      upperCount += 1;
      const index = Math.trunc(i - (i - upperIndex) / 2);
      const y1 = lineH ? line.get_y1(lineH) : NaN;
      if (upperCount === 1)
        priceEnterUp = y1;
      const percent = (y1 - priceEnterUp) / priceEnterUp * 100;
      const txt = upperCount === 1 ? str.tostring(priceEnterUp, "#.# \u25B3") : display_per ? str.tostring(percent, "percent") : str.tostring(upperCount - 1);
      label.new(index, y1, txt, "bar_index", "price", "transparent", "label_down", fg);
      if (lineH)
        line.set_x2(lineH, i);
      lineH = null;
      upper = NaN;
      lowerCount = 0;
      trend = true;
    }
    if (crossLower(low[i], lower)) {
      lowerCount += 1;
      const index = Math.trunc(i - (i - lowerIndex) / 2);
      const y1 = lineL ? line.get_y1(lineL) : NaN;
      if (lowerCount === 1)
        priceEnterDn = y1;
      const percent = (y1 - priceEnterDn) / priceEnterDn * 100;
      const txt = lowerCount === 1 ? str.tostring(priceEnterDn, "#.# \u25BD") : display_per ? str.tostring(percent, "percent") : str.tostring(lowerCount - 1);
      label.new(index, y1, txt, "bar_index", "price", "transparent", "label_up", fg);
      if (lineL)
        line.set_x2(lineL, i);
      lineL = null;
      lower = NaN;
      upperCount = 0;
      trend = false;
    }
    const tl = trend === true ? source1[i] - volatility[i] : source1[i] + volatility[i];
    trendLine[i] = tl;
    trendArr[i] = trend;
    const col = trend === true ? col_up : col_dn;
    colours[i] = col;
    const isUp = trend === true;
    const wasUp = i > 0 && trendArr[i - 1] === true;
    const lc = lowCross(low[i], tl);
    const hc = highCross(high[i], tl);
    touchUp[i] = isUp && lc && display_stop && !(isUp && !wasUp);
    touchDn[i] = !isUp && hc && display_stop && !(wasUp && !isUp);
    if (touchUp[i] && i > 0) {
      label.new(i - 1, low[i - 1], "\u25C8", "bar_index", "price", "transparent", "label_up", col);
    }
    if (touchDn[i] && i > 0) {
      label.new(i - 1, high[i - 1], "\u25C8", "bar_index", "price", "transparent", "label_down", col);
    }
    if (isUp && !wasUp) {
      label.new(i, tl, "\u25B3", "bar_index", "price", "transparent", "label_center", col, "large");
    }
    if (!isUp && wasUp) {
      label.new(i, tl, "\u25BD", "bar_index", "price", "transparent", "label_center", col, "large");
    }
  }
  setDrawingBar(null);
  const stop = trendLine.map((tl, i) => {
    const t = trendArr[i] === true;
    const changed = i > 0 && (trendArr[i] ?? false) !== (trendArr[i - 1] ?? false);
    if (changed)
      return NaN;
    if (gt(high[i], tl) && !t)
      return NaN;
    if (lt(low[i], tl) && t)
      return NaN;
    return tl;
  });
  const fade = display_stop ? 90 : 100;
  const pts = (values, cols) => values.map((v, i) => ({ time: bars[i].time, value: Number.isFinite(v) ? v : NaN, color: cols(i) }));
  const hl2 = bars.map((b) => (b.high + b.low) / 2);
  const fills = [{
    id: "fill0",
    plot1: "plot0",
    plot2: "plot2",
    options: { title: "Plots Background" },
    gradient: {
      topValue: stop,
      bottomValue: hl2,
      topColor: colours.map((c) => String(color.new(c, fade))),
      bottomColor: new Array(n).fill(null)
    }
  }];
  const candles = bars.map((b, i) => {
    const c = String(color.new(colours[i], 50));
    return { time: b.time, open: b.open, high: b.high, low: b.low, close: b.close, color: c, wickColor: c, borderColor: c };
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: pts(stop, (i) => colours[i]),
      plot1: pts(stop, (i) => String(color.new(colours[i], 80))),
      plot2: pts(hl2, () => "transparent")
    },
    fills,
    plotCandles: { candles },
    ...drawingOutputs(bars)
  };
}
var MarketStructureTrendTargets = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  plotCandleConfig,
  drawingKinds
};
export {
  MarketStructureTrendTargets,
  calculate,
  defaultInputs,
  drawingKinds,
  fillConfig,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
