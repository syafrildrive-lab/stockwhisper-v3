import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/linear-regression.ts
import {
  ta,
  Series,
  timeframe,
  line,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  resolution: "",
  source: "close",
  length: 100,
  deviation: 2,
  offset: 0,
  smoothing: 1,
  lineThick: 4,
  hideOldSignals: true,
  upColor: "#00E676",
  downColor: "#FF5252",
  displacement: false,
  // timestamp("20 Jul 2050 00:00 +0300")
  endTime: 25418772e5
};
var G_ALGO = "Algorithm Config";
var G_DISPLAY = "Display Config";
var inputConfig = [
  { id: "resolution", type: "timeframe", title: "Resolution", defval: "", inline: "config", group: G_ALGO },
  { id: "source", type: "source", title: "source", defval: "close", inline: "config", group: G_ALGO },
  { id: "length", type: "int", title: "length", defval: 100, min: 1, inline: "config1", group: G_ALGO },
  { id: "deviation", type: "float", title: "Deviation", defval: 2, inline: "config1", group: G_ALGO },
  { id: "offset", type: "int", title: "offset", defval: 0, min: 0, inline: "config2", group: G_ALGO },
  { id: "smoothing", type: "int", title: "smoothing", defval: 1, min: 1, inline: "config2", group: G_ALGO },
  { id: "lineThick", type: "int", title: "S&R Size", defval: 4, min: 1, max: 4, inline: "levels", group: G_DISPLAY },
  { id: "hideOldSignals", type: "bool", title: "Hide Old Signals", defval: true, group: G_DISPLAY },
  { id: "upColor", type: "color", title: "Up", defval: "#00E676", inline: "colors", group: G_DISPLAY },
  { id: "downColor", type: "color", title: "Down", defval: "#FF5252", inline: "colors", group: G_DISPLAY },
  { id: "displacement", type: "bool", title: "Show Displacement", defval: false },
  { id: "endTime", type: "time", title: "End Of Calculating", defval: 25418772e5 }
];
var plotConfig = [
  { id: "plot0", title: "Regression Line", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Linear Regression ++ [Dev Lucem]",
  shortTitle: "Lin Reg ++ [DL]",
  overlay: true
};
var AQUA = "#00BCD4";
var LIME = "#00E676";
var RED = "#FF5252";
var BLACK = "#363A45";
var WHITE = "#FFFFFF";
var gt = (a, b) => a - b > 1e-10;
function sourceOf(b, s) {
  switch (s) {
    case "open":
      return b.open;
    case "high":
      return b.high;
    case "low":
      return b.low;
    case "hl2":
      return (b.high + b.low) / 2;
    case "hlc3":
      return (b.high + b.low + b.close) / 3;
    case "hlcc4":
      return (b.high + b.low + b.close + b.close) / 4;
    case "ohlc4":
      return (b.open + b.high + b.low + b.close) / 4;
    case "volume":
      return b.volume ?? NaN;
    default:
      return b.close;
  }
}
function timeframeBars(bars, tf, context) {
  const chartTf = chartTimeframe(bars, context);
  if (tf.trim() === "" || chartTf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf)) {
    return { htf: bars, latest: bars.map((_b, i) => i) };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf)) {
    throw new Error(`Linear Regression ++: the timeframe "${tf}" is lower than the chart timeframe "${chartTf}": the chart bars do not have that data`);
  }
  return higherTimeframeBars(bars, tf, context);
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const length = cfg.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const { htf, latest } = timeframeBars(bars, cfg.resolution, chart);
  const htfSrc = Series.fromArray(htf, htf.map((b2) => sourceOf(b2, cfg.source)));
  const lr0 = A(ta.linreg(htfSrc, length, cfg.offset));
  const lr1 = A(ta.linreg(htfSrc, length, cfg.offset + 1));
  const onChart = (v) => Series.fromArray(bars, latest.map((g) => g >= 0 ? v[g] : NaN));
  const linreg = A(ta.sma(onChart(lr0), cfg.smoothing));
  const linregP = A(ta.sma(onChart(lr1), cfg.smoothing));
  const src = bars.map((b2) => sourceOf(b2, cfg.source));
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  resetDrawings({ line: 50 });
  const b = varDrawing();
  const dp = varDrawing();
  const dm = varDrawing();
  const width = cfg.lineThick;
  const toMs = (t) => t >= 1e12 ? t : t * 1e3;
  const plot0 = [];
  const dmCurrent = new Array(n);
  const dpCurrent = new Array(n);
  for (let x = 0; x < n; x++) {
    setDrawingBar(x, x === n - 1);
    const lr = linreg[x];
    const prev = x > 0 ? linreg[x - 1] : NaN;
    plot0.push({ time: bars[x].time, value: lr, color: gt(lr, prev) ? cfg.upColor : cfg.downColor });
    const slope = lr - linregP[x];
    const intercept = lr - x * slope;
    let deviationSum = 0;
    for (let i = 0; i <= length - 1; i++) {
      const s = x - i >= 0 ? src[x - i] : NaN;
      deviationSum += Math.pow(s - (slope * (x - i) + intercept), 2);
    }
    const deviation = Math.sqrt(deviationSum / length);
    const x1 = x - length;
    const x2 = x;
    const y1 = slope * (x - length) + intercept;
    const y2 = lr;
    if (cfg.endTime >= toMs(bars[x].time)) {
      const prevB = b.value;
      b.value = line.new(x1, y1, x2, y2, "bar_index", "right", AQUA, "solid", width);
      if (!cfg.displacement && prevB)
        line.delete(prevB);
      const prevDp = dp.value;
      dp.value = line.new(x1, deviation * cfg.deviation + y1, x2, deviation * cfg.deviation + y2, "bar_index", "right", cfg.downColor, "solid", width);
      if (!cfg.displacement && prevDp)
        line.delete(prevDp);
      const prevDm = dm.value;
      dm.value = line.new(x1, -deviation * cfg.deviation + y1, x2, -deviation * cfg.deviation + y2, "bar_index", "right", cfg.upColor, "solid", width);
      if (!cfg.displacement && prevDm)
        line.delete(prevDm);
    }
    dmCurrent[x] = -deviation * cfg.deviation + y2;
    dpCurrent[x] = deviation * cfg.deviation + y2;
  }
  setDrawingBar(null);
  const close = new Series(bars, (bar) => bar.close);
  const buy = ta.crossunder(close, Series.fromArray(bars, dmCurrent)).toArray().map((v) => !!v);
  const sell = ta.crossover(close, Series.fromArray(bars, dpCurrent)).toArray().map((v) => !!v);
  const showFrom = cfg.hideOldSignals ? n - length : n - 99999999;
  const markers = [];
  for (let x = Math.max(0, showFrom); x < n; x++) {
    if (buy[x]) {
      markers.push({ time: bars[x].time, position: "belowBar", shape: "labelUp", color: LIME, text: "BUY", textColor: BLACK });
    }
    if (sell[x]) {
      markers.push({ time: bars[x].time, position: "aboveBar", shape: "labelDown", color: RED, text: "SELL", textColor: WHITE });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    markers,
    lines: line.all().map((l) => ({
      time1: T(l.x1),
      price1: l.y1,
      time2: T(l.x2),
      price2: l.y2,
      color: String(l.color),
      width: l.width,
      extend: "right"
    })),
    alerts: alertStates(alertConditions, bars, [buy, sell])
  };
}
var alertConditions = [
  { id: "alert0", title: "Buy Lin Reg", message: "Crossing On the Lower Regression Channel" },
  { id: "alert1", title: "Sell Lin Reg", message: "Crossing On the Higher Regression Channel" }
];
var LinearRegression = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  LinearRegression,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
