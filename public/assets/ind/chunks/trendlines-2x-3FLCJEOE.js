import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  otherSymbolChart,
  securityOtherValues
} from "./chunk-CQA4RIRQ.js";
import {
  lastBarConfirmedOf,
  symbolBarsOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/trendlines-2x.ts
import {
  ta,
  math,
  line,
  color,
  timeframe,
  Series,
  mapToChart,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var EXTENSIONS = ["Infinate", "  25", "  50", "  75", " 100", " 150", " 200", " 300", " 400", " 500", " 750", "1000"];
var BREAKS = ["Barcolor", "Triangles + Barcolor", "Triangles", "n/a"];
var defaultInputs = {
  ShowTrendCandles: false,
  ShowTF1SR: false,
  TF1: "",
  ShowTF2SR: false,
  TF2: "360",
  InvertColors: true,
  a_Color_Type: "Colored",
  a_Show_Primary: true,
  a_Rising_Upper_Falling_Lower: false,
  a_len: 20,
  a_Wicks: "Wicks",
  a_Extensions: " 150",
  a_width: 1,
  a_Line_Type_In: "Dashed",
  a_Show_Breaks: "n/a",
  a_trendline_nr: 3,
  a_select_breaks: true,
  b_Show_Secondary: true,
  b_Rising_Upper_Falling_Lower: false,
  b_len: 7,
  b_Wicks: "Wicks",
  b_Extensions: "  25",
  b_width: 1,
  b_Line_Type_In: "Dotted",
  b_Show_Breaks: "n/a",
  b_trendline_nr: 5,
  b_select_breaks: true,
  log_chart: false
};
var SELECT_TITLE = "Trendline Breaks - Display Only - 'Long' Breaks on Trendlines Connecting 'Highs' and 'Short' for 'Lows'";
var inputConfig = [
  { id: "ShowTrendCandles", type: "bool", title: "Trend Candles", defval: false },
  { id: "ShowTF1SR", type: "bool", title: "Support / Resistance Zones - Timeframe 1", defval: false },
  { id: "TF1", type: "timeframe", title: "----- Support / Resistance Zones - Timeframe 1", defval: "" },
  { id: "ShowTF2SR", type: "bool", title: "Support / Resistance Zones - Timeframe 2", defval: false },
  { id: "TF2", type: "timeframe", title: "----- Support / Resistance Zones - Timeframe 2", defval: "360" },
  { id: "InvertColors", type: "bool", title: "Support / Resistance Zones - Invert Colors", defval: true },
  {
    id: "a_Color_Type",
    type: "string",
    title: "---------------------Trendlines - 1 & 2 - Color Scheme-------------",
    defval: "Colored",
    options: ["Colored", "Monochrome"]
  },
  { id: "a_Show_Primary", type: "bool", title: "1 - Primary - Trendlines ---------------------------------------------------------------", defval: true },
  { id: "a_Rising_Upper_Falling_Lower", type: "bool", title: "1 - Primary - Rising Upper and Falling Lower Trendlines", defval: false },
  { id: "a_len", type: "int", title: "1 - Primary - Lookback Length", defval: 20 },
  { id: "a_Wicks", type: "string", title: "1 - Primary - Draw lines from", defval: "Wicks", options: ["Wicks", "Real Bodies"] },
  { id: "a_Extensions", type: "string", title: "1 - Primary - Trendline Extensions", defval: " 150", options: EXTENSIONS },
  { id: "a_width", type: "int", title: "1 - Primary - Line Width", defval: 1, min: 0, max: 10 },
  { id: "a_Line_Type_In", type: "string", title: "1 - Primary - Line Type", defval: "Dashed", options: ["Dashed", "Dotted", "Solid"] },
  { id: "a_Show_Breaks", type: "string", title: "1 - Primary - Trendline Breaks;", defval: "n/a", options: BREAKS },
  {
    id: "a_trendline_nr",
    type: "int",
    title: "1 - Primary - Trendline Breaks - Number of Past Trendlines to Check for Breaks",
    defval: 3,
    min: 0,
    max: 10
  },
  { id: "a_select_breaks", type: "bool", title: `1 - Primary - ${SELECT_TITLE}`, defval: true },
  { id: "b_Show_Secondary", type: "bool", title: "2 - Secondary - Trendlines ------------------------------------------------------------", defval: true },
  { id: "b_Rising_Upper_Falling_Lower", type: "bool", title: "2 - Secondary - Rising Upper and Falling Lower Trendlines", defval: false },
  { id: "b_len", type: "int", title: "2 - Secondary - Lookback Length", defval: 7 },
  { id: "b_Wicks", type: "string", title: "2 - Secondary - Draw lines from", defval: "Wicks", options: ["Wicks", "Real Bodies"] },
  { id: "b_Extensions", type: "string", title: "2 - Secondary - Trendline Extensions", defval: "  25", options: EXTENSIONS },
  { id: "b_width", type: "int", title: "2 - Secondary - Line Width", defval: 1, min: 0, max: 10 },
  { id: "b_Line_Type_In", type: "string", title: "2 - Secondary - Line Type", defval: "Dotted", options: ["Dashed", "Dotted", "Solid"] },
  { id: "b_Show_Breaks", type: "string", title: "2 - Secondary - Trendline Breaks;", defval: "n/a", options: BREAKS },
  {
    id: "b_trendline_nr",
    type: "int",
    title: "2 - Secondary - Trendline Breaks - Number of Past Trendlines to Check for Breaks",
    defval: 5,
    min: 0,
    max: 10
  },
  { id: "b_select_breaks", type: "bool", title: `2 - Secondary - ${SELECT_TITLE}`, defval: true },
  { id: "log_chart", type: "bool", title: "Log Chart?", defval: false }
];
var BLUE = "#2196F3";
var plotConfig = [
  { id: "plot0", title: "Timeframe 1 - Resistance - Upper Zone", color: BLUE, lineWidth: 1 },
  { id: "plot1", title: "Timeframe 1 - Resistance - Lower Zone", color: BLUE, lineWidth: 1 },
  { id: "plot2", title: "Timeframe 1 - Support - Upper Zone", color: BLUE, lineWidth: 1 },
  { id: "plot3", title: "Timeframe 1 - Support - Lower Zone", color: BLUE, lineWidth: 1 },
  { id: "plot4", title: "Timeframe 2 - Resistance - Upper Zone", color: BLUE, lineWidth: 1 },
  { id: "plot5", title: "Timeframe 2 - Resistance - Lower Zone", color: BLUE, lineWidth: 1 },
  { id: "plot6", title: "Timeframe 2 - Support - Upper Zone", color: BLUE, lineWidth: 1 },
  { id: "plot7", title: "Timeframe 2 - Support - Lower Zone", color: BLUE, lineWidth: 1 }
];
var GRAY = "#787B86";
var TEAL = "#00897B";
var GREEN = "#4CAF50";
var RED = "#FF5252";
var LIME = "#00E676";
var FUCHSIA = "#E040FB";
var BREAK_UP = "#c6e163";
var zone = (c) => String(color.new(c, 45));
var shade = (c) => String(color.new(c, 93));
var fillConfig = [
  { id: "fill0", plot1: "plot0", plot2: "plot1", title: "Timeframe 1 - Resistance Zone Shading", color: shade(BLUE) },
  { id: "fill1", plot1: "plot2", plot2: "plot3", title: "Timeframe 1 - Support Zone Shading", color: shade(BLUE) },
  { id: "fill2", plot1: "plot4", plot2: "plot5", title: "Timeframe 2 - Resistance Zone Shading", color: shade(BLUE) },
  { id: "fill3", plot1: "plot6", plot2: "plot7", title: "Timeframe 2 - Support Zone Shading", color: shade(BLUE) }
];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "cross_high", style: "triangleup", location: "belowbar", color: BREAK_UP, size: "small" },
  { id: "shape1", kind: "shape", title: "cross_low", style: "triangledown", location: "abovebar", color: FUCHSIA, size: "small" },
  { id: "shape2", kind: "shape", title: "cross_high", style: "triangleup", location: "belowbar", color: BREAK_UP, size: "small" },
  { id: "shape3", kind: "shape", title: "cross_low", style: "triangledown", location: "abovebar", color: FUCHSIA, size: "small" }
];
var barColorConfig = [
  { id: "barcolor0", kind: "barcolor", title: "Primary" },
  { id: "barcolor1", kind: "barcolor", title: "Secondary" },
  { id: "barcolor2", kind: "barcolor", title: "Trend Candles" }
];
var drawingKinds = ["line"];
var alertConditions = [
  { id: "alert0", title: "Alert - Primary Trendline - Break", message: "Alert Fired!" },
  { id: "alert1", title: "Alert - Primary Trendline - Break Up", message: "Alert Fired!" },
  { id: "alert2", title: "Alert - Primary Trendline - Break Down", message: "Alert Fired!" },
  { id: "alert3", title: "Alert - Secondary Trendline - Break", message: "Alert Fired!" },
  { id: "alert4", title: "Alert - Secondary Trendline - Break Up", message: "Alert Fired!" },
  { id: "alert5", title: "Alert - Secondary Trendline - Break Down", message: "Alert Fired!" },
  { id: "alert6", title: "Alert - Trend Candle Color Change - GREEN", message: "GREEN Trend Candles - Color Change" },
  { id: "alert7", title: "Alert - Trend Candle Color Change - RED", message: "RED Trend Candles - Color Change" },
  { id: "alert8", title: "Alert - TF1 Sell at Resistance", message: "Alert - TF1 Sell at Resistance" },
  { id: "alert9", title: "Alert - TF1 Buy at Support", message: "Alert - TF1 Buy at Support" },
  { id: "alert10", title: "Alert - TF2 Sell at Resistance", message: "Alert - TF2 Sell at Resistance" },
  { id: "alert11", title: "Alert - TF2 Buy at Support", message: "Alert - TF2 Buy at Support" }
];
var metadata = {
  title: "Trendlines 2x +",
  shortTitle: "Trendlines 2x +",
  overlay: true
};
var MAX_LINES = 50;
var SLOTS = 10;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
var ne = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && Math.abs(a - b) > EPS;
var extensionMultiplier = (s) => {
  const k = EXTENSIONS.indexOf(s);
  return k < 0 ? NaN : [0, 1, 2, 3, 4, 6, 8, 12, 16, 20, 30, 40][k];
};
function isLowerTimeframe(tf, chartTf) {
  return tf.trim() !== "" && chartTf !== "" && timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf);
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const chartTf = chartTimeframe([], chart);
  const symbol = tickeridOf(chart);
  const out = [];
  for (const tf of [cfg.TF1, cfg.TF2]) {
    if (isLowerTimeframe(tf, chartTf) && !out.some((r) => timeframe.in_seconds(r.timeframe) === timeframe.in_seconds(tf))) {
      out.push({ symbol, timeframe: tf });
    }
  }
  return out;
}
function fractalLevels(b) {
  const m = b.length;
  const volume = b.map((x) => x.volume == null ? NaN : x.volume);
  const volMa = ta.sma(new Series(b, (_x, i) => volume[i]), 6).toArray().map((v) => v ?? NaN);
  const h = (i, k) => i - k >= 0 ? b[i - k].high : NaN;
  const l = (i, k) => i - k >= 0 ? b[i - k].low : NaN;
  const o = (i, k) => i - k >= 0 ? b[i - k].open : NaN;
  const c = (i, k) => i - k >= 0 ? b[i - k].close : NaN;
  const up = [];
  const down = [];
  const upLower = [];
  const downUpper = [];
  let fu = NaN, fd = NaN, ul = NaN, du = NaN;
  for (let i = 0; i < m; i++) {
    const vol3 = i >= 3 ? volume[i - 3] : NaN;
    const ma3 = i >= 3 ? volMa[i - 3] : NaN;
    const isUp = gt(h(i, 3), h(i, 4)) && gt(h(i, 4), h(i, 5)) && lt(h(i, 2), h(i, 3)) && lt(h(i, 1), h(i, 2)) && gt(vol3, ma3);
    const isDown = lt(l(i, 3), l(i, 4)) && lt(l(i, 4), l(i, 5)) && gt(l(i, 2), l(i, 3)) && gt(l(i, 1), l(i, 2)) && gt(vol3, ma3);
    if (isUp)
      fu = h(i, 3);
    if (isDown)
      fd = l(i, 3);
    if (isUp && gt(c(i, 3), o(i, 3)))
      ul = c(i, 3);
    else if (isUp && lt(c(i, 3), o(i, 3)))
      ul = o(i, 3);
    if (isDown && gt(c(i, 3), o(i, 3)))
      du = o(i, 3);
    else if (isDown && lt(c(i, 3), o(i, 3)))
      du = c(i, 3);
    up.push(fu);
    down.push(fd);
    upLower.push(ul);
    downUpper.push(du);
  }
  return { up, down, upLower, downUpper };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const log = cfg.log_chart;
  const mono = cfg.a_Color_Type !== "Colored";
  const unit = chart?.timeUnit === "ms" || chart?.timeUnit === void 0 && n > 0 && bars[0].time >= 1e12 ? 1 : 1e3;
  const timeOf = (i) => i >= 0 && i < n ? bars[i].time * unit : NaN;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const styleOf = (s) => s === "Dashed" ? "dashed" : s === "Dotted" ? "dotted" : "solid";
  const sets = [
    {
      show: cfg.a_Show_Primary,
      rufl: cfg.a_Rising_Upper_Falling_Lower,
      len: Math.trunc(cfg.a_len),
      wicks: cfg.a_Wicks === "Wicks",
      multiplier: extensionMultiplier(cfg.a_Extensions),
      width: cfg.a_width,
      style: styleOf(cfg.a_Line_Type_In),
      trendlineNr: Math.trunc(cfg.a_trendline_nr),
      selectBreaks: cfg.a_select_breaks
    },
    {
      show: cfg.b_Show_Secondary,
      rufl: cfg.b_Rising_Upper_Falling_Lower,
      len: Math.trunc(cfg.b_len),
      wicks: cfg.b_Wicks === "Wicks",
      multiplier: extensionMultiplier(cfg.b_Extensions),
      width: cfg.b_width,
      style: styleOf(cfg.b_Line_Type_In),
      trendlineNr: Math.trunc(cfg.b_trendline_nr),
      selectBreaks: cfg.b_select_breaks
    }
  ];
  const project = (y, dt, slope) => log ? y * math.exp(dt * slope) : y + dt * slope;
  resetDrawings({ line: MAX_LINES });
  const state = sets.map((s) => {
    const half = Math.trunc(s.len / 2);
    const highSrc = new Series(bars, (b) => s.wicks ? b.high : gt(b.close, b.open) ? b.close : b.open);
    const lowSrc = new Series(bars, (b) => s.wicks ? b.low : gt(b.close, b.open) ? b.open : b.close);
    const site = () => ({ ax: NaN, bx: NaN, by: NaN, slope: 0, ayPrev: NaN, held: varDrawing() });
    return {
      s,
      half,
      highPivot: A(ta.pivothigh(highSrc, s.len, half)),
      lowPivot: A(ta.pivotlow(lowSrc, s.len, half)),
      highSite: site(),
      lowSite: site(),
      highs: Array.from({ length: SLOTS }, () => ({ x: 0, y: 0, sl: 0 })),
      lows: Array.from({ length: SLOTS }, () => ({ x: 0, y: 0, sl: 0 })),
      // a__check_value[1] of each a_line_cross() call site: the close of the latest earlier bar on which it ran
      highCheck: new Array(SLOTS).fill(NaN),
      lowCheck: new Array(SLOTS).fill(NaN),
      longBreak: new Array(n).fill(false),
      shortBreak: new Array(n).fill(false)
    };
  });
  const trendline = (i, st, site, input, onlyUp, barTime) => {
    const s = st.s;
    const time = timeOf(i);
    const ay = Number.isNaN(input) ? site.ayPrev : input;
    const changed = ne(ay - site.ayPrev, 0);
    if (changed) {
      const axPrev = site.ax;
      site.ax = timeOf(i - st.half);
      site.by = site.ayPrev;
      site.bx = axPrev;
      site.slope = log ? (math.log(ay) - math.log(site.by)) / (site.ax - site.bx) : (ay - site.by) / (site.ax - site.bx);
    }
    const extensionTime = s.multiplier * barTime * 25;
    const axbis = site.ax + extensionTime;
    const aybis = project(ay, extensionTime, site.slope);
    const xtend = !ne(s.multiplier, 0);
    if (changed) {
      const falling = lt(site.slope * time, 0);
      const pick = (c) => mono ? TEAL : c;
      const risingFalling = falling ? onlyUp ? s.rufl ? pick(GRAY) : null : pick(GREEN) : onlyUp ? pick(RED) : s.rufl ? pick(GRAY) : null;
      const notRisingFalling = falling ? onlyUp ? null : pick(GREEN) : onlyUp ? pick(RED) : null;
      const css = s.show && !s.rufl ? notRisingFalling : s.show && s.rufl ? risingFalling : null;
      if (css !== null) {
        site.held.value = line.new(site.bx, site.by, axbis, aybis, "bar_time", xtend ? "right" : "none", css, s.style, s.width);
      }
    }
    site.ayPrev = ay;
    return changed;
  };
  const lineCross = (i, checks, k, slot, barTime) => {
    const close = bars[i].close;
    const previousClose = checks[k];
    checks[k] = close;
    const elapsed = timeOf(i) - slot.x;
    const current = project(slot.y, elapsed - 0 * barTime, slot.sl);
    const previous = project(slot.y, elapsed - 1 * barTime, slot.sl);
    return lt(previousClose, previous) && gt(close, current) ? 1 : gt(previousClose, previous) && lt(close, current) ? -1 : 0;
  };
  try {
    for (let i = 0; i < n; i++) {
      setDrawingBar(i, i === n - 1);
      const time = timeOf(i);
      const barTime = time - timeOf(i - 1);
      for (const st of state) {
        const s = st.s;
        const changedHigh = trendline(i, st, st.highSite, st.highPivot[i], false, barTime);
        const changedLow = trendline(i, st, st.lowSite, st.lowPivot[i], true, barTime);
        if (changedHigh) {
          st.highs.pop();
          st.highs.unshift({ x: st.highSite.bx, y: st.highSite.by, sl: st.highSite.slope });
        }
        if (changedLow) {
          st.lows.pop();
          st.lows.unshift({ x: st.lowSite.bx, y: st.lowSite.by, sl: st.lowSite.slope });
        }
        const used = Math.max(1, s.trendlineNr);
        let longBreak = false;
        let shortBreak = false;
        for (let k = 0; k < SLOTS; k++) {
          const h = st.highs[k];
          const crossHigh = !s.rufl && gt(h.sl * time, 0) ? 0 : lineCross(i, st.highCheck, k, h, barTime);
          const l = st.lows[k];
          const crossLow = !s.rufl && lt(l.sl * time, 0) ? 0 : lineCross(i, st.lowCheck, k, l, barTime);
          if (k < used) {
            if (crossHigh === 1 || !s.selectBreaks && crossLow === 1)
              longBreak = true;
            if (!s.selectBreaks && crossHigh === -1 || crossLow === -1)
              shortBreak = true;
          }
        }
        st.longBreak[i] = longBreak;
        st.shortBreak[i] = shortBreak;
      }
    }
  } finally {
    setDrawingBar(null);
  }
  const markers = [];
  const barColors = [];
  const breakModes = [cfg.a_Show_Breaks, cfg.b_Show_Breaks];
  state.forEach((st, j) => {
    const mode = breakModes[j];
    const triangles = mode === "Triangles" || mode === "Triangles + Barcolor";
    const colored = mode === "Barcolor" || mode === "Triangles + Barcolor";
    for (let i = 0; i < n; i++) {
      const t = bars[i].time;
      const shown = !Number.isNaN(bars[i].close) && bars[i].close !== 0;
      if (triangles && st.longBreak[i] && shown) {
        markers.push({ id: `shape${2 * j}`, time: t, position: "belowBar", shape: "triangleUp", color: BREAK_UP, size: "small" });
      }
      if (triangles && st.shortBreak[i] && shown) {
        markers.push({ id: `shape${2 * j + 1}`, time: t, position: "aboveBar", shape: "triangleDown", color: FUCHSIA, size: "small" });
      }
      if (colored && (st.longBreak[i] || st.shortBreak[i])) {
        barColors.push({ id: `barcolor${j}`, time: t, color: st.longBreak[i] ? BREAK_UP : FUCHSIA });
      }
    }
  });
  const haClose = bars.map((b) => (b.open + b.high + b.low + b.close) / 4);
  const haOpen = [];
  for (let i = 0; i < n; i++) {
    const prev = i > 0 ? haOpen[i - 1] : NaN;
    haOpen.push(Number.isNaN(prev) ? (bars[i].open + bars[i].close) / 2 : (prev + haClose[i - 1]) / 2);
  }
  const ccolor = haOpen.map((o, i) => gt(haClose[i] - o, 0) ? 1 : 0);
  const colorValue = [];
  for (let i = 0; i < n; i++) {
    const inside = (k) => {
      const o = i - k >= 0 ? haOpen[i - k] : NaN;
      const c = i - k >= 0 ? haClose[i - k] : NaN;
      const top = Math.max(o, c);
      const bottom = Math.min(o, c);
      return le(haOpen[i], top) && ge(haOpen[i], bottom) && le(haClose[i], top) && ge(haClose[i], bottom);
    };
    let v = ccolor[i];
    for (let k = 6; k >= 1; k--) {
      if (inside(k)) {
        v = ccolor[i - k];
        break;
      }
    }
    colorValue.push(v);
  }
  if (cfg.ShowTrendCandles) {
    for (let i = 0; i < n; i++) {
      barColors.push({ id: "barcolor2", time: bars[i].time, color: colorValue[i] ? LIME : RED });
    }
  }
  const chartTf = chartTimeframe(bars, chart);
  const lowerRequests = requiredSymbols(cfg, { ...chart, timeframe: chartTf });
  const lowerBars = lowerRequests.length > 0 ? symbolBarsOf(lowerRequests, chart) : [];
  const live = !lastBarConfirmedOf(chart);
  const levelsOf = (tf) => {
    if (tf.trim() === "" || chartTf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf)) {
      return fractalLevels(bars);
    }
    if (isLowerTimeframe(tf, chartTf)) {
      const j = lowerRequests.findIndex((r) => timeframe.in_seconds(r.timeframe) === timeframe.in_seconds(tf));
      const ltf = lowerBars[j];
      const levels2 = fractalLevels(ltf);
      const merge = otherSymbolChart(bars, chart);
      const calendar = { other: { timezone: chart?.timezone, session: chart?.session } };
      const map2 = (values) => securityOtherValues(bars, ltf, tf, values, merge, calendar);
      return { up: map2(levels2.up), down: map2(levels2.down), upLower: map2(levels2.upLower), downUpper: map2(levels2.downUpper) };
    }
    const sec = higherTimeframeBars(bars, tf, chart);
    const levels = fractalLevels(sec.htf);
    const map = (values) => {
      const out = mapToChart(values, sec.group, sec.latest, false, false);
      if (live && n > 0)
        out[n - 1] = values[sec.group[n - 1]] ?? NaN;
      return out;
    };
    return { up: map(levels.up), down: map(levels.down), upLower: map(levels.upLower), downUpper: map(levels.downUpper) };
  };
  const shiftIdx = bars.map((_b, i) => i).filter((i) => i - 3 >= 0);
  const plots = {};
  const fills = [];
  const alertFlags = [];
  const timeframes = [
    { tf: cfg.TF1, show: cfg.ShowTF1SR, resistance: cfg.InvertColors ? LIME : RED, support: cfg.InvertColors ? RED : LIME },
    { tf: cfg.TF2, show: cfg.ShowTF2SR, resistance: cfg.InvertColors ? GREEN : FUCHSIA, support: cfg.InvertColors ? FUCHSIA : GREEN }
  ];
  const zoneAlerts = [];
  timeframes.forEach((z, j) => {
    const lv = levelsOf(z.tf);
    const resColor = lv.up.map((v, i) => ne(v, i > 0 ? lv.up[i - 1] : NaN) ? null : z.resistance);
    const supColor = lv.down.map((v, i) => ne(v, i > 0 ? lv.down[i - 1] : NaN) ? null : z.support);
    const shifted = (values, colors) => shiftIdx.map((i) => ({
      time: bars[i - 3].time,
      value: z.show && Number.isFinite(values[i]) ? values[i] : NaN,
      color: colors[i] === null ? "transparent" : zone(colors[i])
    }));
    const p = 4 * j;
    plots[`plot${p}`] = shifted(lv.up, resColor);
    plots[`plot${p + 1}`] = shifted(lv.upLower, resColor);
    plots[`plot${p + 2}`] = shifted(lv.downUpper, supColor);
    plots[`plot${p + 3}`] = shifted(lv.down, supColor);
    const fillColors = (colors) => shiftIdx.map((i) => colors[i] === null ? "transparent" : shade(colors[i]));
    fills.push(
      { id: `fill${2 * j}`, plot1: `plot${p}`, plot2: `plot${p + 1}`, options: { title: fillConfig[2 * j].title }, colors: fillColors(resColor) },
      {
        id: `fill${2 * j + 1}`,
        plot1: `plot${p + 2}`,
        plot2: `plot${p + 3}`,
        options: { title: fillConfig[2 * j + 1].title },
        colors: fillColors(supColor)
      }
    );
    zoneAlerts.push(bars.map((b, i) => {
      const fu = lv.up[i];
      return lt(b.low, fu) && lt(b.open, fu) && ge(b.high, fu) && lt(b.close, fu);
    }));
    zoneAlerts.push(bars.map((b, i) => {
      const fd = lv.down[i];
      return gt(b.high, fd) && gt(b.open, fd) && le(b.low, fd) && gt(b.close, fd);
    }));
  });
  for (const st of state) {
    alertFlags.push(st.longBreak.map((v, i) => v || st.shortBreak[i]), st.longBreak, st.shortBreak);
  }
  alertFlags.push(colorValue.map((v) => !!v), colorValue.map((v) => !v), ...zoneAlerts);
  const drawings = drawingOutputs(bars, unit === 1 ? "ms" : "s");
  resetDrawings();
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    fills,
    markers,
    barColors,
    ...drawings,
    alerts: alertStates(alertConditions, bars, alertFlags)
  };
}
var Trendlines2x = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  shapeConfig,
  barColorConfig,
  drawingKinds,
  alertConditions,
  requiredSymbols
};
export {
  Trendlines2x,
  alertConditions,
  barColorConfig,
  calculate,
  defaultInputs,
  drawingKinds,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols,
  shapeConfig
};
