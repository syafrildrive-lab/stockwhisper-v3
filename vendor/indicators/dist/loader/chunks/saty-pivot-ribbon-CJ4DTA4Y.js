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

// src/community/saty-pivot-ribbon.ts
import {
  ta,
  Series,
  color,
  timeframe
} from "oakscriptjs";
var defaultInputs = {
  timeWarp: "off",
  fastEma: 8,
  pivotEma: 21,
  slowEma: 34,
  bullishFastCloudColor: "#4CAF50",
  bearishFastCloudColor: "#FF5252",
  bullishSlowCloudColor: "#00BCD4",
  bearishSlowCloudColor: "#FF9800",
  cloudTransparency: 60,
  showFastEmaHighlight: false,
  fastEmaHighlightColor: "#FFFFFF",
  showPivotEmaHighlight: false,
  pivotEmaHighlightColor: "#FFFFFF",
  showSlowEmaHighlight: false,
  slowEmaHighlightColor: "#FFFFFF",
  showConvictionArrows: true,
  bullishConvictionColor: "#00BCD4",
  bearishConvictionColor: "#FFEB3B",
  showFastConvictionEma: true,
  fastConvictionEma: 13,
  fastConvictionEmaColor: "#B2B5BE",
  showSlowConvictionEma: true,
  slowConvictionEma: 48,
  slowConvictionEmaColor: "#9C27B0",
  showCandleBias: false,
  biasEma: 21
};
var TIME_WARPS = ["off", "1m", "2m", "3m", "4m", "5m", "10m", "15m", "20m", "30m", "1h", "2h", "4h", "D", "W", "M", "Y"];
var WARP_TF = {
  "1m": "1",
  "2m": "2",
  "3m": "3",
  "4m": "4",
  "5m": "5",
  "10m": "10",
  "15m": "15",
  "20m": "20",
  "30m": "30",
  "1h": "60",
  "2h": "120",
  "4h": "240",
  D: "D",
  W: "W",
  M: "M",
  Y: "12M"
};
var inputConfig = [
  { id: "timeWarp", type: "string", title: "Time Warp", defval: "off", options: TIME_WARPS },
  { id: "fastEma", type: "int", title: "Fast EMA Length", defval: 8 },
  { id: "pivotEma", type: "int", title: "Pivot EMA Length", defval: 21 },
  { id: "slowEma", type: "int", title: "Slow EMA Length", defval: 34 },
  { id: "bullishFastCloudColor", type: "color", title: "Bullish Fast Cloud Color", defval: "#4CAF50" },
  { id: "bearishFastCloudColor", type: "color", title: "Bearish Fast Cloud Color", defval: "#FF5252" },
  { id: "bullishSlowCloudColor", type: "color", title: "Bullish Slow Cloud Color", defval: "#00BCD4" },
  { id: "bearishSlowCloudColor", type: "color", title: "Bearish Slow Cloud Color", defval: "#FF9800" },
  { id: "cloudTransparency", type: "int", title: "Cloud Transparency (0-100)", defval: 60 },
  { id: "showFastEmaHighlight", type: "bool", title: "Show Fast EMA Highlight", defval: false },
  { id: "fastEmaHighlightColor", type: "color", title: "Fast EMA Highlight Color", defval: "#FFFFFF" },
  { id: "showPivotEmaHighlight", type: "bool", title: "Show Pivot EMA Highlight", defval: false },
  { id: "pivotEmaHighlightColor", type: "color", title: "Pivot EMA Highlight Color", defval: "#FFFFFF" },
  { id: "showSlowEmaHighlight", type: "bool", title: "Show Slow EMA Highlight", defval: false },
  { id: "slowEmaHighlightColor", type: "color", title: "Slow EMA Highlight Color", defval: "#FFFFFF" },
  { id: "showConvictionArrows", type: "bool", title: "Show Conviction Arrows", defval: true },
  { id: "bullishConvictionColor", type: "color", title: "Bullish Conviction Arrow Color", defval: "#00BCD4" },
  { id: "bearishConvictionColor", type: "color", title: "Bearish Conviction Arrow Color", defval: "#FFEB3B" },
  { id: "showFastConvictionEma", type: "bool", title: "Show Fast Conviction EMA", defval: true },
  { id: "fastConvictionEma", type: "int", title: "Fast Conviction EMA Length", defval: 13 },
  { id: "fastConvictionEmaColor", type: "color", title: "Fast Conviction EMA Color", defval: "#B2B5BE" },
  { id: "showSlowConvictionEma", type: "bool", title: "Show Slow Conviction EMA", defval: true },
  { id: "slowConvictionEma", type: "int", title: "Slow Conviction EMA Length", defval: 48 },
  { id: "slowConvictionEmaColor", type: "color", title: "Slow Conviction EMA Color", defval: "#9C27B0" },
  { id: "showCandleBias", type: "bool", title: "Show Candle Bias", defval: false },
  { id: "biasEma", type: "int", title: "Bias EMA", defval: 21 }
];
var plotConfig = [
  { id: "plot0", title: "Fast EMA", color: "#2962ff", lineWidth: 1 },
  { id: "plot1", title: "Pivot EMA", color: "#2962ff", lineWidth: 1 },
  { id: "plot2", title: "Slow EMA", color: "#2962ff", lineWidth: 1 },
  { id: "plot3", title: "Fast Conviction EMA", color: "#2962ff", lineWidth: 1 },
  { id: "plot4", title: "Slow Conviction EMA", color: "#2962ff", lineWidth: 1 }
];
var fillConfig = [
  { id: "fill0", plot1: "plot0", plot2: "plot1", title: "Fast Cloud" },
  { id: "fill1", plot1: "plot1", plot2: "plot2", title: "Slow Cloud" }
];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "Bullish Conviction", style: "triangleup", location: "belowbar", color: "#00BCD4", size: "small" },
  { id: "shape1", kind: "shape", title: "Bearish Conviction", style: "triangledown", location: "abovebar", color: "#FFEB3B", size: "small" }
];
var plotCandleConfig = [{ id: "candle", title: "Candle Bias" }];
var metadata = {
  title: "Saty Pivot Ribbon",
  shortTitle: "Saty Pivot Ribbon",
  overlay: true
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
function warpTimeframe(warp) {
  return WARP_TF[warp] ?? "";
}
function lowerWarp(tf, chartTf) {
  return tf !== "" && chartTf !== "" && timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf);
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const tf = warpTimeframe(cfg.timeWarp);
  if (!lowerWarp(tf, chartTimeframe([], chart)))
    return [];
  return [{ symbol: tickeridOf(chart), timeframe: tf }];
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const live = !lastBarConfirmedOf(chart);
  const chartTf = chartTimeframe(bars, chart) || "1D";
  let tf = warpTimeframe(cfg.timeWarp);
  if (tf !== "" && timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf))
    tf = "";
  let srcBars;
  let toChart;
  if (tf === "") {
    srcBars = bars;
    toChart = (values) => values;
  } else if (timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf)) {
    [srcBars] = symbolBarsOf([{ symbol: tickeridOf(chart), timeframe: tf }], chart);
    const merge = otherSymbolChart(bars, chart);
    const other = { timezone: chart?.timezone, session: chart?.session };
    toChart = (values) => securityOtherValues(bars, srcBars, tf, values, merge, { other });
  } else {
    const htf = higherTimeframeBars(bars, tf, chart);
    srcBars = htf.htf;
    toChart = (values) => bars.map((_b, i) => {
      const k = live && i === n - 1 ? htf.group[i] : htf.latest[i];
      return k >= 0 && k < values.length ? values[k] : NaN;
    });
  }
  const m = srcBars.length;
  const closeS = new Series(srcBars, (b) => b.close);
  const emaOf = (len) => {
    const e = ta.ema(closeS, len).toArray().map((v) => v == null ? NaN : v);
    if (live && m > 1)
      e[m - 1] = e[m - 2];
    return toChart(e);
  };
  const fast = emaOf(cfg.fastEma);
  const pivot = emaOf(cfg.pivotEma);
  const slow = emaOf(cfg.slowEma);
  const fastConv = emaOf(cfg.fastConvictionEma);
  const slowConv = emaOf(cfg.slowConvictionEma);
  const bias = emaOf(cfg.biasEma);
  const line = (values, show, c) => {
    const col = show ? c : "transparent";
    return bars.map((b, i) => ({ time: b.time, value: Number.isFinite(values[i]) ? values[i] : NaN, color: col }));
  };
  const plots = {
    plot0: line(fast, cfg.showFastEmaHighlight, cfg.fastEmaHighlightColor),
    plot1: line(pivot, cfg.showPivotEmaHighlight, cfg.pivotEmaHighlightColor),
    plot2: line(slow, cfg.showSlowEmaHighlight, cfg.slowEmaHighlightColor),
    plot3: line(fastConv, cfg.showFastConvictionEma, cfg.fastConvictionEmaColor),
    plot4: line(slowConv, cfg.showSlowConvictionEma, cfg.slowConvictionEmaColor)
  };
  const fastCloud = bars.map((_b, i) => String(color.new(
    ge(fast[i], pivot[i]) ? cfg.bullishFastCloudColor : cfg.bearishFastCloudColor,
    cfg.cloudTransparency
  )));
  const slowCloud = bars.map((_b, i) => String(color.new(
    ge(pivot[i], slow[i]) ? cfg.bullishSlowCloudColor : cfg.bearishSlowCloudColor,
    cfg.cloudTransparency
  )));
  const fills = [
    { id: "fill0", plot1: "plot0", plot2: "plot1", colors: fastCloud },
    { id: "fill1", plot1: "plot1", plot2: "plot2", colors: slowCloud }
  ];
  const markers = [];
  const candles = [];
  let bull1 = null;
  let bear1 = null;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const known = !Number.isNaN(fastConv[i]) && !Number.isNaN(slowConv[i]);
    const bull = known ? ge(fastConv[i], slowConv[i]) : null;
    const bear = known ? lt(fastConv[i], slowConv[i]) : null;
    if (cfg.showConvictionArrows && bull === true && bull1 === false) {
      markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: cfg.bullishConvictionColor, size: "small", id: "shape0" });
    }
    if (cfg.showConvictionArrows && bear === true && bear1 === false) {
      markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: cfg.bearishConvictionColor, size: "small", id: "shape1" });
    }
    bull1 = bull;
    bear1 = bear;
    const above = ge(b.close, bias[i]);
    const below = lt(b.close, bias[i]);
    const up = lt(b.open, b.close);
    const doji = eq(b.open, b.close);
    const down = lt(b.close, b.open);
    const show = cfg.showCandleBias;
    const c = above && up && show ? cfg.bullishFastCloudColor : below && up && show ? cfg.bearishSlowCloudColor : above && down && show ? cfg.bullishSlowCloudColor : below && down && show ? cfg.bearishFastCloudColor : doji && show ? "#787B86" : "transparent";
    candles.push({ time: b.time, open: b.open, high: b.high, low: b.low, close: b.close, color: c, borderColor: c, wickColor: c });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    fills,
    markers,
    plotCandles: { candle: candles }
  };
}
var SatyPivotRibbon = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  shapeConfig,
  plotCandleConfig,
  requiredSymbols
};
export {
  SatyPivotRibbon,
  calculate,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig,
  requiredSymbols,
  shapeConfig
};
