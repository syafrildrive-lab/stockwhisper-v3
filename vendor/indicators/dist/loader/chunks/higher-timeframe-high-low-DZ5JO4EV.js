import {
  backgroundColorOf,
  foregroundColorOf,
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/higher-timeframe-high-low.ts
import {
  color,
  callsite,
  label,
  line,
  timeframe as tfns,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  extension: 50,
  timeframe: "D",
  separator: false,
  show_trend: false,
  show_break: false
};
var inputConfig = [
  { id: "extension", type: "int", title: "Extension to the right of High and Low", defval: 50, group: "Settings" },
  { id: "timeframe", type: "timeframe", title: "timeframe", defval: "D", group: "Settings", tooltip: "Use Higher Timeframe then Current" },
  { id: "separator", type: "bool", title: "Period Separator", defval: false },
  { id: "show_trend", type: "bool", title: "Show Trend?", defval: false },
  { id: "show_break", type: "bool", title: "Show Breakout Labels?", defval: false }
];
var COLOR_DN = "#d41919";
var COLOR_UP = "#13b818";
var plotConfig = [
  { id: "plot0", title: "High", color: COLOR_DN, lineWidth: 2, style: "linebr" },
  // style = show_trend ? stepline_diamond : circles (the default is shown)
  { id: "plot1", title: "L & H Avg", color: String(color.new("#DBDBDB", 50)), lineWidth: 1, style: "circles" },
  { id: "plot2", title: "Low", color: COLOR_UP, lineWidth: 2, style: "linebr" }
];
var fillConfig = [
  {
    id: "fill0",
    plot1: "plot0",
    plot2: "plot2",
    title: "Plots Background",
    topColor: String(color.new(COLOR_DN, 92)),
    bottomColor: String(color.new(COLOR_UP, 92))
  }
];
var shapeConfig = [
  { id: "char0", kind: "char", title: "Resistance", char: "\u25C6", location: "abovebar", color: COLOR_DN, size: "tiny", offset: -1 },
  { id: "char1", kind: "char", title: "Support", char: "\u25C6", location: "belowbar", color: COLOR_UP, size: "tiny", offset: -1 }
];
var barColorConfig = [
  { id: "barcolor0", kind: "barcolor", title: "Bar Color" },
  { id: "bgcolor0", kind: "bgcolor", title: "Background Color" }
];
var drawingKinds = ["line", "label"];
var metadata = {
  title: "Higher Timeframe High & Low [ChartPrime]",
  shortTitle: "H/L HTF [ChartPrime]",
  overlay: true
};
function sameColor(a, b) {
  return color.r(a) === color.r(b) && color.g(a) === color.g(b) && color.b(a) === color.b(b) && color.t(a) === color.t(b);
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const { extension, show_trend: showTrend, show_break: showBreak, separator } = cfg;
  const tf = cfg.timeframe;
  const fg = foregroundColorOf(chart);
  const bg = backgroundColorOf(chart);
  const live = !lastBarConfirmedOf(chart);
  const priceHigh = new Array(n).fill(NaN);
  const priceLow = new Array(n).fill(NaN);
  const chartTf = chartTimeframe(bars, chart);
  const tfSec = tf.trim() === "" ? 0 : tfns.in_seconds(tf);
  const chartSec = chartTf === "" ? 0 : tfns.in_seconds(chartTf);
  if (tfSec === 0 || tfSec === chartSec || n === 0) {
    for (let i = 1; i < n; i++) {
      const k = live && i === n - 1 ? i : i - 1;
      priceHigh[i] = bars[k].high;
      priceLow[i] = bars[k].low;
    }
  } else if (tfSec < chartSec) {
    throw new Error("Higher Timeframe High & Low: a timeframe below the chart timeframe needs lower-timeframe bars");
  } else {
    const sec = higherTimeframeBars(bars, tf, chart);
    for (let i = 0; i < n; i++) {
      const g = live && i === n - 1 ? sec.group[i] : i > 0 ? sec.latest[i - 1] : -1;
      if (g >= 0) {
        priceHigh[i] = sec.htf[g].high;
        priceLow[i] = sec.htf[g].low;
      }
    }
  }
  const highBreakX = callsite.crossover();
  const lowBreakX = callsite.crossunder();
  const resistanceX = callsite.crossunder();
  const supportX = callsite.crossover();
  resetDrawings({ line: 2, label: 10 });
  const highPts = [];
  const avgPts = [];
  const lowPts = [];
  const markers = [];
  const barColors = [];
  const bgColors = [];
  const topValue = [];
  const bottomValue = [];
  const topColor = [];
  const bottomColor = [];
  const highColor = !showTrend ? COLOR_DN : String(color.new(COLOR_DN, 80));
  const lowColor = !showTrend ? COLOR_UP : String(color.new(COLOR_UP, 80));
  const avgColor = showTrend ? String(color.new(fg, 90)) : String(color.new(fg, 50));
  const fillTransp = sameColor(bg, "#FFFFFF") ? 80 : 92;
  const fillTop = !showTrend ? String(color.new(COLOR_DN, fillTransp)) : null;
  const fillBottom = !showTrend ? String(color.new(COLOR_UP, fillTransp)) : null;
  let trendColor = null;
  let check = null;
  let prevCheck = null;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const ph = priceHigh[i];
    const pl = priceLow[i];
    const avg = (pl + ph) / 2;
    const highBreak = highBreakX(b.close, ph);
    const lowBreak = lowBreakX(b.close, pl);
    let color1 = null;
    prevCheck = check;
    if (highBreak) {
      check = true;
      color1 = COLOR_UP;
      trendColor = COLOR_UP;
    } else if (lowBreak) {
      check = false;
      color1 = COLOR_DN;
      trendColor = COLOR_DN;
    }
    if (highBreak && prevCheck === false && showBreak) {
      label.new(i, b.low * 0.99, `${tf}
High Break`, "bar_index", "price", "#0e4e11", "label_up", fg, "small");
    }
    if (lowBreak && prevCheck === true && showBreak) {
      label.new(i, b.high * 1.01, `${tf}
Low Break`, "bar_index", "price", "#6e1414", "label_down", fg, "small");
    }
    const chH = i > 0 ? ph - priceHigh[i - 1] : NaN;
    const chL = i > 0 ? pl - priceLow[i - 1] : NaN;
    const changeHl = !(chH !== 0 && !Number.isNaN(chH)) || !(chL !== 0 && !Number.isNaN(chL));
    const shown = showTrend || changeHl;
    highPts.push({ time: b.time, value: shown && !Number.isNaN(ph) ? ph : NaN, color: highColor });
    avgPts.push({ time: b.time, value: shown && !Number.isNaN(avg) ? avg : NaN, color: avgColor });
    lowPts.push({ time: b.time, value: shown && !Number.isNaN(pl) ? pl : NaN, color: lowColor });
    const resistance = resistanceX(b.high, ph);
    const support = supportX(b.low, pl);
    if (i > 0) {
      const t = bars[i - 1].time;
      if (resistance) {
        markers.push({ id: "char0", time: t, position: "aboveBar", shape: "circle", color: "transparent", text: "\u25C6", textColor: COLOR_DN, size: "tiny" });
      }
      if (support) {
        markers.push({ id: "char1", time: t, position: "belowBar", shape: "circle", color: "transparent", text: "\u25C6", textColor: COLOR_UP, size: "tiny" });
      }
    }
    if (i === n - 1) {
      label.new(i + extension, ph, `\u2BAA ${tf} High`, "bar_index", "price", COLOR_DN, "label_left", fg, "normal");
      label.new(i + extension, pl, `\u2BA8 ${tf} Low`, "bar_index", "price", "#158d19", "label_left", fg, "normal");
      if (changeHl) {
        line.new(i, ph, i + extension, ph, "bar_index", void 0, COLOR_DN, "solid", 2);
        line.new(i, pl, i + extension, pl, "bar_index", void 0, COLOR_UP, void 0, 2);
        line.new(i, avg, i + extension, avg, "bar_index", void 0, fg, showTrend ? "solid" : "dotted", showTrend ? 1 : 2);
      }
    }
    const bc = showTrend ? trendColor : color1;
    if (bc !== null)
      barColors.push({ id: "barcolor0", time: b.time, color: bc });
    if (separator && !changeHl)
      bgColors.push({ id: "bgcolor0", time: b.time, color: String(color.new(fg, 90)) });
    topValue.push(ph);
    bottomValue.push(pl);
    topColor.push(fillTop);
    bottomColor.push(fillBottom);
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: highPts, plot1: avgPts, plot2: lowPts },
    fills: [{ id: "fill0", plot1: "plot0", plot2: "plot2", options: { title: "Plots Background" }, gradient: { topValue, bottomValue, topColor, bottomColor } }],
    markers,
    barColors,
    bgColors,
    ...drawingOutputs(bars, n > 0 && bars[0].time >= 1e12 ? "ms" : "s")
  };
}
var HigherTimeframeHighLow = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  shapeConfig,
  barColorConfig,
  drawingKinds
};
export {
  HigherTimeframeHighLow,
  barColorConfig,
  calculate,
  defaultInputs,
  drawingKinds,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
