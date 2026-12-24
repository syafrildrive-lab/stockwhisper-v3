import {
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/previous-highs-lows.ts
import {
  array,
  color,
  str,
  timeframe,
  line,
  label,
  box,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  showLast: 4,
  freq: "Day",
  areasWidth: 20,
  filter: false,
  showPrevh: true,
  prevhColor: "#f23645",
  showPrevl: true,
  prevlColor: "#089981",
  minTransp: 80,
  showAreas: true,
  topCss: "rgba(242, 54, 69, 0.2)",
  btmCss: "rgba(8, 153, 129, 0.2)"
};
var inputConfig = [
  { id: "showLast", type: "int", title: "Show Last", defval: 4, min: 1 },
  { id: "freq", type: "string", title: "Frequency", defval: "Day", options: ["Hour", "Day", "Week", "Month", "Year"] },
  { id: "areasWidth", type: "int", title: "Areas Width", defval: 20, min: 0, max: 100 },
  {
    id: "filter",
    type: "bool",
    title: "Filter Based On Position",
    defval: false,
    tooltip: "Filter out previous highs below the current closing price, and previous low's above it."
  },
  { id: "showPrevh", type: "bool", title: "Previous Highs", defval: true, inline: "inline1", group: "Style" },
  { id: "prevhColor", type: "color", title: "", defval: "#f23645", inline: "inline1", group: "Style" },
  { id: "showPrevl", type: "bool", title: "Previous Lows", defval: true, inline: "inline2", group: "Style" },
  { id: "prevlColor", type: "color", title: "", defval: "#089981", inline: "inline2", group: "Style" },
  { id: "minTransp", type: "float", title: "Minimum Gradient Transparency", defval: 80, group: "Style" },
  { id: "showAreas", type: "bool", title: "Show Areas", defval: true, inline: "inline3", group: "Style" },
  { id: "topCss", type: "color", title: "", defval: "rgba(242, 54, 69, 0.2)", inline: "inline3", group: "Style" },
  { id: "btmCss", type: "color", title: "", defval: "rgba(8, 153, 129, 0.2)", inline: "inline3", group: "Style" }
];
var plotConfig = [];
var drawingKinds = ["line", "label", "box"];
var metadata = {
  title: "Previous Highs & Lows [LuxAlgo]",
  shortTitle: "LuxAlgo - Previous Highs & Lows",
  overlay: true
};
var TF = {
  Hour: "60",
  Day: "D",
  Week: "W",
  Month: "M",
  Year: "12M"
};
var le = (a, b) => a - b <= 1e-10;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const showLast = Math.trunc(cfg.showLast);
  const tf = TF[cfg.freq] ?? "D";
  const ms = n > 0 && bars[0].time >= 1e12;
  const toMs = (t) => ms ? t : t * 1e3;
  const tz = timezoneOf(chart);
  const base = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {}
  };
  resetDrawings();
  if (n === 0)
    return base;
  const chartTf = chartTimeframe(bars, chart);
  const tfSec = timeframe.in_seconds(tf);
  const chartSec = chartTf === "" ? tfSec : timeframe.in_seconds(chartTf);
  if (tfSec < chartSec) {
    throw new Error(`Previous Highs & Lows: the frequency "${cfg.freq}" is below the chart timeframe and needs lower-timeframe bars, which the chart bars do not have`);
  }
  const count = showLast + 1;
  let src;
  let at;
  if (tfSec === chartSec) {
    src = bars;
    at = n - 1;
  } else {
    const htf = higherTimeframeBars(bars, tf, chart);
    src = htf.htf;
    at = htf.latest[n - 1];
  }
  const firstCalc = src.length - count;
  const prevH = [];
  const prevL = [];
  const prevT = [];
  for (let i = 0; i <= showLast; i++) {
    const k = at - i;
    const ok = at >= 0 && k >= 0 && k >= firstCalc;
    prevH.push(ok ? src[k].high : NaN);
    prevL.push(ok ? src[k].low : NaN);
    prevT.push(ok ? toMs(src[k].time) : NaN);
  }
  const areaTop = box.new(NaN, NaN, NaN, NaN, "transparent", void 0, void 0, void 0, "bar_time", cfg.topCss);
  const areaBtm = box.new(NaN, NaN, NaN, NaN, "transparent", void 0, void 0, void 0, "bar_time", cfg.btmCss);
  setDrawingBar(n - 1, true);
  const last = bars[n - 1];
  const time = toMs(last.time);
  const lineLabel = (x1, y, index, col) => {
    const css = color.from_gradient(index, 0, showLast, col, color.new(col, cfg.minTransp));
    line.new(x1, y, time, y, "bar_time", "none", css, index === 0 ? "dashed" : "solid");
    const lb = label.new(n - 1, y, str.tostring(index), "bar_index", "price", "transparent", "label_left", col, "tiny");
    label.set_tooltip(lb, str.format_time(Number.isNaN(x1) ? 0 : x1, "yyyy-MM-dd HH:mm", tz));
  };
  for (let index = 0; index < prevT.length; index++) {
    const element = prevT[index];
    const getH = prevH[index];
    const getL = prevL[index];
    if (cfg.showPrevh && (!cfg.filter || le(last.close, getH)))
      lineLabel(element, getH, index, cfg.prevhColor);
    if (cfg.showPrevl && (!cfg.filter || le(getL, last.close)))
      lineLabel(element, getL, index, cfg.prevlColor);
    line.new(element, getH, element, getL, "bar_time", "both", color.gray, index === 0 ? "dashed" : "solid");
  }
  if (cfg.showAreas) {
    const p80 = array.percentile_linear_interpolation(prevH, 100 - cfg.areasWidth);
    box.set_lefttop(areaTop, prevT[prevT.length - 1], array.max(prevH));
    box.set_rightbottom(areaTop, time, p80);
    const p20 = array.percentile_linear_interpolation(prevL, cfg.areasWidth);
    box.set_lefttop(areaBtm, prevT[prevT.length - 1], p20);
    box.set_rightbottom(areaBtm, time, array.min(prevL));
  }
  setDrawingBar(null);
  return { ...base, ...drawingOutputs(bars, ms ? "ms" : "s") };
}
var PreviousHighsLows = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds
};
export {
  PreviousHighsLows,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
