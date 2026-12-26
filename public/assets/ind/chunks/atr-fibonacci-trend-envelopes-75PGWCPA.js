import {
  otherSymbolChart,
  securityOther
} from "./chunk-CQA4RIRQ.js";
import {
  lastBarConfirmedOf,
  mintickOf,
  symbolBarsOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/atr-fibonacci-trend-envelopes.ts
import {
  ta,
  str,
  color,
  callsite,
  timeframe,
  getSourceSeries,
  line,
  label,
  linefill,
  table,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  maType: "RMA",
  maLength: 100,
  atrLength: 100,
  atrMult: 3,
  showProj: true,
  projLen: 50,
  colorUp: "#24C0D4",
  // color.rgb(36, 192, 212)
  colorDown: "#EB3333",
  // color.rgb(235, 51, 51)
  colorMid: "#787B86",
  // color.gray
  baseFill: "#FF7B00",
  // color.rgb(255, 123, 0)
  showDash: true,
  dashLoc: "bottom_right",
  dashSize: "small",
  tf1: "5",
  tf2: "15",
  tf3: "60",
  tf4: "240"
};
var GRP_CALC = "Calculation Settings";
var GRP_PROJ = "Projection Settings";
var GRP_COLOR = "Color & Visual Settings";
var GRP_DASH = "Dashboard Settings";
var inputConfig = [
  {
    id: "maType",
    type: "string",
    title: "MA Type",
    defval: "RMA",
    options: ["SMA", "EMA", "WMA", "HMA", "RMA"],
    group: GRP_CALC,
    tooltip: "Select the Moving Average type used to calculate the baseline (Basis)."
  },
  { id: "maLength", type: "int", title: "MA Length", defval: 100, group: GRP_CALC, tooltip: "The number of bars used to calculate the trend baseline." },
  {
    id: "atrLength",
    type: "int",
    title: "ATR Length",
    defval: 100,
    group: GRP_CALC,
    tooltip: "The lookback period for Average True Range, used to determine envelope width."
  },
  { id: "atrMult", type: "float", title: "ATR Multiplier", defval: 3, group: GRP_CALC, tooltip: "Multiplies the ATR to expand or contract the Trend Envelopes." },
  {
    id: "showProj",
    type: "bool",
    title: "Show Projections",
    defval: true,
    group: GRP_PROJ,
    tooltip: "Toggle the visibility of dotted line projections for the trend and Fibonacci levels."
  },
  {
    id: "projLen",
    type: "int",
    title: "Projection Length (Bars)",
    defval: 50,
    min: 1,
    group: GRP_PROJ,
    tooltip: "Determines how many bars into the future the levels are projected."
  },
  { id: "colorUp", type: "color", title: "Uptrend Color", defval: "#24C0D4", group: GRP_COLOR, tooltip: "Color used for the baseline and labels during a bullish trend." },
  { id: "colorDown", type: "color", title: "Downtrend Color", defval: "#EB3333", group: GRP_COLOR, tooltip: "Color used for the baseline and labels during a bearish trend." },
  { id: "colorMid", type: "color", title: "0.5 Fib Color", defval: "#787B86", group: GRP_COLOR, tooltip: "Color for the 50% Fibonacci retracement level." },
  { id: "baseFill", type: "color", title: "Pocket Base Color", defval: "#FF7B00", group: GRP_COLOR, tooltip: "Base color for the Dynamic Golden Pocket (0.618 - 0.786)." },
  { id: "showDash", type: "bool", title: "Show MTF Dashboard", defval: true, group: GRP_DASH, tooltip: "Toggle the visibility of the Multi-Timeframe status table." },
  {
    id: "dashLoc",
    type: "string",
    title: "Location",
    defval: "bottom_right",
    options: ["top_right", "bottom_right", "top_left", "bottom_left", "middle_right"],
    group: GRP_DASH,
    tooltip: "The corner of the chart where the dashboard is displayed."
  },
  {
    id: "dashSize",
    type: "string",
    title: "Size",
    defval: "small",
    options: ["tiny", "small", "normal", "large"],
    group: GRP_DASH,
    tooltip: "The scaling size of the dashboard table and its text."
  },
  { id: "tf1", type: "timeframe", title: "Timeframe 1", defval: "5", group: GRP_DASH, tooltip: "The first timeframe to track in the dashboard." },
  { id: "tf2", type: "timeframe", title: "Timeframe 2", defval: "15", group: GRP_DASH, tooltip: "The second timeframe to track in the dashboard." },
  { id: "tf3", type: "timeframe", title: "Timeframe 3", defval: "60", group: GRP_DASH, tooltip: "The third timeframe to track in the dashboard." },
  { id: "tf4", type: "timeframe", title: "Timeframe 4", defval: "240", group: GRP_DASH, tooltip: "The fourth timeframe to track in the dashboard." }
];
var plotConfig = [
  { id: "plot0", title: "Trend MA", color: "#2962FF", lineWidth: 3, style: "linebr" },
  { id: "plot1", title: "Fib 0.618", color: "#2962FF", lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Fib 0.786", color: "#2962FF", lineWidth: 1, style: "linebr" },
  { id: "plot3", title: "Fib 0.5", color: "#2962FF", lineWidth: 1, style: "linebr" }
];
var fillConfig = [
  { id: "fill0", plot1: "plot1", plot2: "plot2", title: "Dynamic Golden Pocket" }
];
var drawingKinds = ["line", "label", "linefill", "table"];
var metadata = {
  title: "ATR Fibonacci Trend Envelopes [BigBeluga]",
  shortTitle: "ATR Fibonacci Trend Envelopes [BigBeluga]",
  overlay: true
};
var MAX_OBJECTS = 500;
var FIB_MID = 0.5;
var FIB_GOLD1 = 0.618;
var FIB_GOLD2 = 0.786;
var SENS = 0.6;
var EPS = 1e-10;
var le = (a, b) => b - a > -EPS;
var ge = (a, b) => a - b > -EPS;
var eqInt = (a, b) => a === b;
var A = (s) => s.toArray().map((v) => v === null || v === void 0 ? NaN : v);
function maOf(src, length, type) {
  switch (type) {
    case "EMA":
      return A(ta.ema(src, length));
    case "WMA":
      return A(ta.wma(src, length));
    case "HMA":
      return A(ta.hma(src, length));
    case "RMA":
      return A(ta.rma(src, length));
    default:
      return A(ta.sma(src, length));
  }
}
function trendStateOf(src, cfg) {
  const close = getSourceSeries(src, "close");
  const basis = maOf(close, cfg.maLength, cfg.maType);
  const atr = A(ta.atr(src, cfg.atrLength));
  const over = callsite.crossover();
  const under = callsite.crossunder();
  const trend = [];
  const inPocket = [];
  let t = 0;
  for (let i = 0; i < src.length; i++) {
    const c = src[i].close;
    const u = basis[i] + atr[i] * cfg.atrMult;
    const l = basis[i] - atr[i] * cfg.atrMult;
    if (over(c, u))
      t = 1;
    else if (under(c, l))
      t = -1;
    const f618 = t === 1 ? l + (u - l) * (1 - FIB_GOLD1) : u - (u - l) * (1 - FIB_GOLD1);
    const f786 = t === 1 ? l + (u - l) * (1 - FIB_GOLD2) : u - (u - l) * (1 - FIB_GOLD2);
    trend.push(t);
    inPocket.push(le(c, Math.max(f618, f786)) && ge(c, Math.min(f618, f786)));
  }
  return { trend, inPocket, basis, atr };
}
function secondsOf(tf, chartSec) {
  return tf.trim() === "" ? chartSec : timeframe.in_seconds(tf);
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const chartTf = chartTimeframe([], chart);
  if (!cfg.showDash || chartTf === "")
    return [];
  const chartSec = timeframe.in_seconds(chartTf);
  const symbol = tickeridOf(chart);
  const out = [];
  for (const tf of [cfg.tf1, cfg.tf2, cfg.tf3, cfg.tf4]) {
    if (secondsOf(tf, chartSec) < chartSec && !out.some((r) => r.timeframe === tf))
      out.push({ symbol, timeframe: tf });
  }
  return out;
}
function formatTf(tf) {
  const m = tf.trim() === "" ? NaN : Number(tf);
  if (Number.isFinite(m)) {
    return m >= 1440 ? `${Math.round(m / 1440)}D` : m >= 60 ? `${Math.round(m / 60)}H` : `${tf}m`;
  }
  return tf;
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const unit = n > 0 && bars[0].time >= 1e12 ? "ms" : "s";
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS });
  const { trend, inPocket, basis, atr } = trendStateOf(bars, cfg);
  const mintick = mintickOf(chart);
  const live = !lastBarConfirmedOf(chart);
  const level100s = [];
  const fib50s = [];
  const fib618s = [];
  const fib786s = [];
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const plot3 = [];
  const fillColors = [];
  const NAN = (v) => Number.isFinite(v) ? v : NaN;
  const l100 = varDrawing();
  const l50 = varDrawing();
  const l618 = varDrawing();
  const l786 = varDrawing();
  const lb100 = varDrawing();
  const lb50 = varDrawing();
  const lb618 = varDrawing();
  const lb786 = varDrawing();
  const fGold = varDrawing();
  const dash = varDrawing();
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const t = trend[i];
    const upperBand = basis[i] + atr[i] * cfg.atrMult;
    const lowerBand = basis[i] - atr[i] * cfg.atrMult;
    const fib50 = t === 1 ? lowerBand + (upperBand - lowerBand) * (1 - FIB_MID) : upperBand - (upperBand - lowerBand) * (1 - FIB_MID);
    const fib618 = t === 1 ? lowerBand + (upperBand - lowerBand) * (1 - FIB_GOLD1) : upperBand - (upperBand - lowerBand) * (1 - FIB_GOLD1);
    const fib786 = t === 1 ? lowerBand + (upperBand - lowerBand) * (1 - FIB_GOLD2) : upperBand - (upperBand - lowerBand) * (1 - FIB_GOLD2);
    const pocketMid = (fib618 + fib786) / 2;
    const dist = Math.abs(b.close - pocketMid);
    const maxDist = (upperBand - lowerBand) * 0.5;
    const rawTransp = 65 + dist / maxDist * 30 * SENS;
    const dynamicTransp = Number.isNaN(rawTransp) ? NaN : Math.max(0, Math.min(90, rawTransp));
    const dynamicColor = String(color.new(cfg.baseFill, dynamicTransp));
    const trendChange = i > 0 && !eqInt(t, trend[i - 1]);
    const level100 = t === 1 ? lowerBand : upperBand;
    const trendCol = t === 1 ? cfg.colorUp : cfg.colorDown;
    level100s.push(level100);
    fib50s.push(fib50);
    fib618s.push(fib618);
    fib786s.push(fib786);
    plot0.push({ time: b.time, value: !trendChange ? NAN(level100) : NaN, color: trendCol });
    plot1.push({ time: b.time, value: t !== 0 && !trendChange ? NAN(fib618) : NaN, color: dynamicColor });
    plot2.push({ time: b.time, value: t !== 0 && !trendChange ? NAN(fib786) : NaN, color: dynamicColor });
    plot3.push({ time: b.time, value: t !== 0 ? NAN(fib50) : NaN, color: cfg.colorMid });
    fillColors.push(dynamicColor);
    if (trendChange) {
      const style = t === 1 ? "label_up" : "label_down";
      const textColor = t === 1 ? cfg.colorUp : cfg.colorDown;
      label.new(i, level100, "\u29BF", "bar_index", "price", "transparent", "label_center", textColor, cfg.dashSize);
      label.new(i, level100, str.tostring(b.close, "mintick", mintick), "bar_index", "price", "transparent", style, textColor, cfg.dashSize);
    }
    if (i !== n - 1)
      continue;
    if (cfg.showDash) {
      if (!dash.value) {
        dash.value = table.new(cfg.dashLoc, 3, 5, color.new(color.black, 40), void 0, void 0, color.new(color.gray, 70), 1);
      }
      const tbl = dash.value;
      table.cell(tbl, 0, 0, "TF", void 0, void 0, color.white, void 0, void 0, cfg.dashSize);
      table.cell(tbl, 1, 0, "Trend", void 0, void 0, color.white, void 0, void 0, cfg.dashSize);
      table.cell(tbl, 2, 0, "Pocket", void 0, void 0, color.white, void 0, void 0, cfg.dashSize);
      const chartTf = chartTimeframe(bars, chart) || "1D";
      const chartSec = timeframe.in_seconds(chartTf);
      const tfs = [cfg.tf1, cfg.tf2, cfg.tf3, cfg.tf4];
      const lower = requiredSymbols(cfg, { ...chart, timeframe: chartTf });
      const lowerBars = lower.length > 0 ? symbolBarsOf(lower, chart) : [];
      const merge = otherSymbolChart(bars, chart);
      const calendar = { other: { timezone: chart?.timezone, session: chart?.session } };
      tfs.forEach((tf, k) => {
        const sec = secondsOf(tf, chartSec);
        let trendVal = NaN;
        let pv = false;
        if (sec === chartSec) {
          trendVal = trend[i];
          pv = inPocket[i];
        } else if (sec > chartSec) {
          const htf = higherTimeframeBars(bars, tf, chart);
          const st = trendStateOf(htf.htf, cfg);
          const g = live ? htf.group[i] : htf.latest[i];
          if (g >= 0) {
            trendVal = st.trend[g];
            pv = st.inPocket[g];
          }
        } else {
          const j = lower.findIndex((r) => r.timeframe === tf);
          const ltf = lowerBars[j];
          const st = trendStateOf(ltf, cfg);
          const shown = securityOther(bars, ltf, tf, merge, calendar);
          const g = shown[i];
          if (g >= 0) {
            trendVal = st.trend[g];
            pv = st.inPocket[g];
          }
        }
        const row = k + 1;
        table.cell(tbl, 0, row, formatTf(tf), void 0, void 0, color.white, void 0, void 0, cfg.dashSize);
        table.cell(
          tbl,
          1,
          row,
          trendVal === 1 ? "BULL" : "BEAR",
          void 0,
          void 0,
          color.white,
          void 0,
          void 0,
          cfg.dashSize,
          trendVal === 1 ? color.new(cfg.colorUp, 30) : color.new(cfg.colorDown, 30)
        );
        table.cell(
          tbl,
          2,
          row,
          pv ? "INSIDE" : "OUT",
          void 0,
          void 0,
          color.white,
          void 0,
          void 0,
          cfg.dashSize,
          pv ? color.new(cfg.baseFill, 30) : color.new(color.gray, 80)
        );
      });
    }
    if (t !== 0) {
      for (const v of [l100, l50, l618, l786])
        if (v.value)
          line.delete(v.value);
      for (const v of [lb100, lb50, lb618, lb786])
        if (v.value)
          label.delete(v.value);
      if (fGold.value)
        linefill.delete(fGold.value);
      const slope = (v) => (v[i] - (i >= 4 ? v[i - 4] : NaN)) / 4;
      if (cfg.showProj) {
        const createProj = (lvl, s, col, txt, baseline = false) => {
          const endVal = lvl + s * cfg.projLen;
          const ln = line.new(i, lvl, i + cfg.projLen, endVal, "bar_index", "none", col, baseline ? "solid" : "dotted", baseline ? 3 : 1);
          const lb = label.new(i + cfg.projLen, endVal, txt, "bar_index", "price", color.new(color.black, 100), "label_left", col, cfg.dashSize);
          return [ln, lb];
        };
        const [ln100, lab100] = createProj(level100, slope(level100s), trendCol, "1.0", true);
        const [ln50, lab50] = createProj(fib50, slope(fib50s), cfg.colorMid, "0.5");
        const [ln618, lab618] = createProj(fib618, slope(fib618s), cfg.baseFill, "0.618");
        const [ln786, lab786] = createProj(fib786, slope(fib786s), cfg.baseFill, "0.786");
        fGold.value = linefill.new(ln618, ln786, dynamicColor);
        l100.value = ln100;
        l50.value = ln50;
        l618.value = ln618;
        l786.value = ln786;
        lb100.value = lab100;
        lb50.value = lab50;
        lb618.value = lab618;
        lb786.value = lab786;
      }
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2, plot3 },
    fills: [{ id: "fill0", plot1: "plot1", plot2: "plot2", options: { title: "Dynamic Golden Pocket" }, colors: fillColors }],
    ...drawingOutputs(bars, unit)
  };
}
var AtrFibonacciTrendEnvelopes = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  drawingKinds,
  requiredSymbols
};
export {
  AtrFibonacciTrendEnvelopes,
  calculate,
  defaultInputs,
  drawingKinds,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
