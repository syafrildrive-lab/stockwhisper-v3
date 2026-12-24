import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  currencyOf,
  tickerOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/cdc-actionzone-v3-2020.ts
import {
  ta,
  str,
  color,
  timeframe,
  Series,
  getSourceSeries,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  xsrc: "close",
  xprd1: 12,
  xprd2: 26,
  xsmooth: 1,
  fillSW: true,
  fastSW: true,
  slowSW: true,
  labelSwitch: true,
  plotSigsw: true,
  plotRibsw: false,
  plotRibbonPos: "Top",
  xfixtf: false,
  xtf: "D",
  plotSig2sw: false,
  plotSig2lv: 1
};
var inputConfig = [
  { id: "xsrc", type: "source", title: "Source Data", defval: "close" },
  { id: "xprd1", type: "int", title: "Fast EMA period", defval: 12 },
  { id: "xprd2", type: "int", title: "Slow EMA period", defval: 26 },
  { id: "xsmooth", type: "int", title: "Smoothing period (1 = no smoothing)", defval: 1 },
  { id: "fillSW", type: "bool", title: "Paint Bar Colors", defval: true },
  { id: "fastSW", type: "bool", title: "Show fast moving average line", defval: true },
  { id: "slowSW", type: "bool", title: "Show slow moving average line", defval: true },
  { id: "labelSwitch", type: "bool", title: "Turn on assistive text", defval: true },
  { id: "plotSigsw", type: "bool", title: "Plot Buy/Sell Signals? ", defval: true },
  { id: "plotRibsw", type: "bool", title: "Plot Buy/Sell Ribbon", defval: false },
  {
    id: "plotRibbonPos",
    type: "string",
    title: "Ribbon Position",
    defval: "Top",
    options: ["Top", "Bottom"],
    active: { input: "plotRibsw" }
  },
  { id: "xfixtf", type: "bool", title: "** Use Fixed time frame Mode (advanced) **", defval: false },
  { id: "xtf", type: "timeframe", title: "** Fix chart to which time frame ? **)", defval: "D", active: { input: "xfixtf" } },
  { id: "plotSig2sw", type: "bool", title: "Plot momentum based Buy/Sell Signals? ", defval: false },
  {
    id: "plotSig2lv",
    type: "int",
    title: "Set signal threshold (higher = stricter)",
    defval: 1,
    min: 0,
    max: 1,
    active: { input: "plotSig2sw" }
  }
];
var GREEN = "#4CAF50";
var BLUE = "#2962FF";
var AQUA = "#00BCD4";
var RED = "#FF5252";
var ORANGE = "#FF9800";
var YELLOW = "#FFEB3B";
var BLACK = "#363A45";
var SILVER = "#B2B5BE";
var WHITE = "#FFFFFF";
var TEAL = "#00897B";
var FILL_BULL = String(color.new(GREEN, 90));
var FILL_BEAR = String(color.new(RED, 90));
var FILL_NONE = String(color.new(BLACK, 90));
var plotConfig = [
  { id: "plot0", title: "Fast EMA", color: RED, lineWidth: 1 },
  { id: "plot1", title: "Slow EMA", color: BLUE, lineWidth: 1 }
];
var fillConfig = [
  { id: "fill0", plot1: "plot0", plot2: "plot1", title: "Plots Background", palette: [FILL_BULL, FILL_BEAR, FILL_NONE] }
];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "Buy Signal", style: "circle", location: "belowbar", color: GREEN },
  { id: "shape1", kind: "shape", title: "Sell Signal", style: "circle", location: "abovebar", color: RED },
  { id: "shape2", kind: "shape", title: "Buy/Sell Ribbon", style: "square", location: "top", color: BLUE },
  { id: "shape3", kind: "shape", title: "Buy/Sell Ribbon", style: "square", location: "bottom", color: BLUE },
  { id: "shape4", kind: "shape", title: "Buy more signals", style: "triangleup", location: "belowbar", color: TEAL },
  { id: "shape5", kind: "shape", title: "Sell more signals", style: "triangledown", location: "abovebar", color: ORANGE }
];
var barColorConfig = [{ id: "barcolor0", kind: "barcolor", title: "Bar Color" }];
var alertConditions = [
  { id: "alert0", title: "*Buy Alert", message: "Buy {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "*Sell Alert", message: "Sell {{exchange}}:{{ticker}}" },
  { id: "alert2", title: "is Bullish", message: "Alert Fired!" },
  { id: "alert3", title: "is Bearish", message: "Alert Fired!" },
  { id: "alert4", title: "is Green", message: "Alert Fired!" },
  { id: "alert5", title: "is Blue (Strong Rally)", message: "Alert Fired!" },
  { id: "alert6", title: "is Light Blue (Rally)", message: "Alert Fired!" },
  { id: "alert7", title: "is Red", message: "Alert Fired!" },
  { id: "alert8", title: "is Orange (Strong Dip)", message: "Alert Fired!" },
  { id: "alert9", title: "is Yellow (Dip)", message: "Alert Fired!" }
];
var drawingKinds = ["label"];
var metadata = {
  title: "CDC ActionZone V3 2020",
  shortTitle: "CDC ActionZone V3 2020",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (v) => Series.fromArray(bars, v);
  const xPrice = A(ta.ema(getSourceSeries(bars, cfg.xsrc), cfg.xsmooth));
  let fast;
  let slow;
  if (cfg.xfixtf) {
    const chartTf = chartTimeframe(bars, chart);
    const tf = cfg.xtf.trim();
    let secFast;
    let secSlow;
    if (tf === "" || chartTf !== "" && timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf)) {
      const src = getSourceSeries(bars, cfg.xsrc);
      const f = A(ta.ema(src, cfg.xprd1));
      const s = A(ta.ema(src, cfg.xprd2));
      secFast = f.map((_v, i) => i > 0 ? f[i - 1] : NaN);
      secSlow = s.map((_v, i) => i > 0 ? s[i - 1] : NaN);
    } else {
      if (chartTf !== "" && timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf)) {
        throw new Error("CDC ActionZone: a fixed time frame below the chart timeframe needs lower-timeframe bars, which this port does not have.");
      }
      const sec = higherTimeframeBars(bars, tf, chart);
      const src = getSourceSeries(sec.htf, cfg.xsrc);
      const f = A(ta.ema(src, cfg.xprd1));
      const s = A(ta.ema(src, cfg.xprd2));
      secFast = sec.group.map((g) => g > 0 ? f[g - 1] : NaN);
      secSlow = sec.group.map((g) => g > 0 ? s[g - 1] : NaN);
    }
    fast = A(ta.ema(S(secFast), cfg.xsmooth));
    slow = A(ta.ema(S(secSlow), cfg.xsmooth));
  } else {
    fast = A(ta.ema(S(xPrice), cfg.xprd1));
    slow = A(ta.ema(S(xPrice), cfg.xprd2));
  }
  const bull = [];
  const bear = [];
  const zones = [[], [], [], [], [], []];
  for (let i = 0; i < n; i++) {
    const p = xPrice[i];
    const F = fast[i];
    const Sl = slow[i];
    const bu = gt(F, Sl);
    const be = lt(F, Sl);
    bull.push(bu);
    bear.push(be);
    zones[0].push(bu && gt(p, F));
    zones[1].push(be && gt(p, F) && gt(p, Sl));
    zones[2].push(be && gt(p, F) && lt(p, Sl));
    zones[3].push(be && lt(p, F));
    zones[4].push(bu && lt(p, F) && lt(p, Sl));
    zones[5].push(bu && lt(p, F) && gt(p, Sl));
  }
  const [green, blue, lblue, red, orange, yellow] = zones;
  const ZONE_COLORS = [GREEN, BLUE, AQUA, RED, ORANGE, YELLOW];
  const buycond = green.map((g, i) => g && i > 0 && !green[i - 1]);
  const sellcond = red.map((r, i) => r && i > 0 && !red[i - 1]);
  const bsBuy = A(ta.barssince(S(buycond.map(Number))));
  const bsSell = A(ta.barssince(S(sellcond.map(Number))));
  const bullish = bsBuy.map((b, i) => lt(b, bsSell[i]));
  const bearish = bsSell.map((s, i) => lt(s, bsBuy[i]));
  const buy = buycond.map((c, i) => c && i > 0 && bearish[i - 1]);
  const sell = sellcond.map((c, i) => c && i > 0 && bullish[i - 1]);
  const rsi1 = ta.rsi(getSourceSeries(bars, "close"), 14);
  const kS = ta.sma(ta.stoch(rsi1, rsi1, rsi1, 14), 3);
  const dS = ta.sma(kS, 3);
  const d = A(dS);
  const crossUp = ta.crossover(kS, dS).toArray();
  const crossDn = ta.crossunder(kS, dS).toArray();
  const markers = [];
  const barColors = [];
  const fillColors = [];
  const plot0 = [];
  const plot1 = [];
  const close = bars.map((b) => b.close);
  const ticker = tickerOf(chart);
  const currency = currencyOf(chart);
  resetDrawings({ label: 50 });
  let prevLabel;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const t = b.time;
    const zone = zones.findIndex((z) => z[i]);
    if (cfg.fillSW)
      barColors.push({ id: "barcolor0", time: t, color: zone >= 0 ? ZONE_COLORS[zone] : BLACK });
    plot0.push({ time: t, value: cfg.fastSW ? fast[i] : NaN });
    plot1.push({ time: t, value: cfg.slowSW ? slow[i] : NaN });
    fillColors.push(bull[i] ? FILL_BULL : bear[i] ? FILL_BEAR : FILL_NONE);
    if (cfg.plotSigsw && buy[i])
      markers.push({ id: "shape0", time: t, position: "belowBar", shape: "circle", color: GREEN });
    if (cfg.plotSigsw && sell[i])
      markers.push({ id: "shape1", time: t, position: "aboveBar", shape: "circle", color: RED });
    const ribbon = bullish[i] ? GREEN : bearish[i] ? RED : BLACK;
    if (cfg.plotRibsw && close[i] !== 0 && !Number.isNaN(close[i])) {
      if (cfg.plotRibbonPos === "Top")
        markers.push({ id: "shape2", time: t, position: "top", shape: "square", color: ribbon });
      else
        markers.push({ id: "shape3", time: t, position: "bottom", shape: "square", color: ribbon });
    }
    const above = gt(close[i], slow[i]);
    const tcolor = buy[i] ? BLACK : sell[i] ? WHITE : i > 0 && gt(close[i], close[i - 1]) ? GREEN : RED;
    const bg = buy[i] ? GREEN : sell[i] ? RED : SILVER;
    const head = buy[i] ? "BUY next bar\n" : sell[i] ? "SELL next bar\n" : " ";
    const trend = bullish[i] ? "bullish" : bearish[i] ? "bearish" : "sideways";
    const l1 = label.new(
      i,
      NaN,
      `${head}${ticker} ${str.tostring(close[i])} ${currency}
 currently in a ${trend} trend 
`,
      "bar_index",
      above ? "abovebar" : "belowbar",
      bg,
      above ? "label_down" : "label_up",
      tcolor
    );
    if (cfg.labelSwitch) {
      if (prevLabel)
        label.delete(prevLabel);
    } else {
      label.delete(l1);
    }
    prevLabel = l1;
    if (cfg.plotSig2sw) {
      const iff1 = gt(d[i], 30) && crossUp[i] ? 1 : 0;
      const buySig = bullish[i] ? lt(d[i], 30) && crossUp[i] ? 2 : iff1 : 0;
      const iff3 = lt(d[i], 70) && crossDn[i] ? 1 : 0;
      const sellSig = bearish[i] ? gt(d[i], 70) && crossDn[i] ? 2 : iff3 : 0;
      if (buySig > cfg.plotSig2lv)
        markers.push({ id: "shape4", time: t, position: "belowBar", shape: "triangleUp", color: TEAL });
      if (sellSig > cfg.plotSig2lv)
        markers.push({ id: "shape5", time: t, position: "aboveBar", shape: "triangleDown", color: ORANGE });
    }
  }
  setDrawingBar(null);
  const fills = [
    { id: "fill0", plot1: "plot0", plot2: "plot1", options: { title: "Plots Background" }, colors: fillColors }
  ];
  const flags = [buy, sell, bullish, bearish, green, blue, lblue, red, orange, yellow];
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 6 },
    plots: { plot0, plot1 },
    fills,
    markers,
    barColors,
    ...drawingOutputs(bars),
    alerts: alertStates(alertConditions, bars, flags)
  };
}
var CdcActionzoneV32020 = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  shapeConfig,
  barColorConfig,
  alertConditions,
  drawingKinds
};
export {
  CdcActionzoneV32020,
  alertConditions,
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
