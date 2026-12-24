import {
  otherSymbolChart,
  securityOtherValues
} from "./chunk-CQA4RIRQ.js";
import {
  mintickOf,
  symbolBarsOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/liquidity-sniper-pro.ts
import {
  ta,
  str,
  color,
  callsite,
  Series,
  timeframe,
  mapToChart,
  box,
  label,
  table,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  emaFastLen: 50,
  emaSlowLen: 200,
  atrLen: 14,
  atrMult: 1.5,
  useHTF: true,
  htfTF: "15",
  useVolumeFilter: true,
  volMultiplier: 1.2
};
var inputConfig = [
  { id: "emaFastLen", type: "int", title: "Fast EMA", defval: 50 },
  { id: "emaSlowLen", type: "int", title: "Slow EMA", defval: 200 },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 14 },
  { id: "atrMult", type: "float", title: "ATR Multiplier", defval: 1.5 },
  { id: "useHTF", type: "bool", title: "Use Higher Timeframe Trend", defval: true },
  { id: "htfTF", type: "timeframe", title: "HTF Timeframe", defval: "15" },
  { id: "useVolumeFilter", type: "bool", title: "Use Volume Filter", defval: true },
  { id: "volMultiplier", type: "float", title: "Volume Strength Multiplier", defval: 1.2 }
];
var FAST_COLOR = String(color.rgb(20, 83, 12));
var SLOW_COLOR = String(color.rgb(128, 8, 8));
var plotConfig = [
  { id: "plot0", title: "Plot", color: FAST_COLOR, lineWidth: 1 },
  { id: "plot1", title: "Plot", color: SLOW_COLOR, lineWidth: 1 }
];
var drawingKinds = ["box", "label", "table"];
var metadata = {
  title: "Liquidity Sniper Pro",
  shortTitle: "Liquidity Sniper Pro",
  overlay: true
};
var GREEN = "#4CAF50";
var RED = "#F23645";
var GRAY = "#787B86";
var LIME = "#00E676";
var ORANGE = "#FF9800";
var YELLOW = "#FDD835";
var WHITE = "#FFFFFF";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => ge(b, a);
function timeframeOrder(tf, chartTf) {
  if (tf.trim() === "" || chartTf === "")
    return 0;
  const a = timeframe.in_seconds(tf);
  const b = timeframe.in_seconds(chartTf);
  return a < b ? -1 : a > b ? 1 : 0;
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const chartTf = chartTimeframe([], chart);
  if (timeframeOrder(cfg.htfTF, chartTf) >= 0)
    return [];
  return [{ symbol: tickeridOf(chart), timeframe: cfg.htfTF }];
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { emaFastLen, emaSlowLen, atrLen, atrMult, useHTF, htfTF, useVolumeFilter, volMultiplier } = cfg;
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const mintick = mintickOf(chart);
  const close = bars.map((b) => b.close);
  const emaFast = A(ta.ema(Series.fromArray(bars, close), emaFastLen));
  const emaSlow = A(ta.ema(Series.fromArray(bars, close), emaSlowLen));
  const atrVal = A(ta.atr(bars, atrLen));
  let htfFast;
  let htfSlow;
  const order = timeframeOrder(htfTF, chartTimeframe(bars, chart));
  if (order === 0) {
    htfFast = emaFast;
    htfSlow = emaSlow;
  } else if (order > 0) {
    const ctx = higherTimeframeBars(bars, htfTF, chart);
    const htfClose = Series.fromArray(ctx.htf, ctx.htf.map((b) => b.close));
    htfFast = mapToChart(A(ta.ema(htfClose, emaFastLen)), ctx.group, ctx.latest, false, false);
    htfSlow = mapToChart(A(ta.ema(htfClose, emaSlowLen)), ctx.group, ctx.latest, false, false);
  } else {
    const [ltf] = symbolBarsOf([{ symbol: tickeridOf(chart), timeframe: htfTF }], chart);
    const ltfClose = Series.fromArray(ltf, ltf.map((b) => b.close));
    const merge = otherSymbolChart(bars, chart);
    const calendar = { other: { timezone: chart?.timezone, session: chart?.session } };
    htfFast = securityOtherValues(bars, ltf, htfTF, A(ta.ema(ltfClose, emaFastLen)), merge, calendar);
    htfSlow = securityOtherValues(bars, ltf, htfTF, A(ta.ema(ltfClose, emaSlowLen)), merge, calendar);
  }
  const volume = bars.map((b) => b.volume ?? NaN);
  const volMA = A(ta.sma(Series.fromArray(bars, volume), 20));
  resetDrawings({ box: 20, label: 50 });
  let tradeActive = false;
  let isBuy = false;
  let entry = NaN;
  let stop = NaN;
  let tp1 = NaN;
  let tp2 = NaN;
  let tp3 = NaN;
  let entryLbl = null;
  let slLbl = null;
  let tp1Lbl = null;
  let tp2Lbl = null;
  let tp3Lbl = null;
  let profitBox = null;
  let lossBox = null;
  const clearAll = () => {
    for (const l of [entryLbl, slLbl, tp1Lbl, tp2Lbl, tp3Lbl])
      if (l)
        label.delete(l);
    for (const b of [profitBox, lossBox])
      if (b)
        box.delete(b);
  };
  const crossUp = callsite.crossover();
  const crossDn = callsite.crossunder();
  let dash = null;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    if (i === 0)
      dash = table.new("top_right", 2, 4);
    const b = bars[i];
    const htfBull = gt(htfFast[i], htfSlow[i]);
    const htfBear = lt(htfFast[i], htfSlow[i]);
    const strongVol = gt(volume[i], volMA[i] * volMultiplier);
    const bullTrend = gt(emaFast[i], emaSlow[i]);
    const bearTrend = lt(emaFast[i], emaSlow[i]);
    const trendStrength = Math.abs(emaFast[i] - emaSlow[i]);
    let buySignal = bullTrend && crossUp(b.close, emaFast[i]);
    let sellSignal = bearTrend && crossDn(b.close, emaFast[i]);
    buySignal = buySignal && (!useHTF || htfBull) && (!useVolumeFilter || strongVol);
    sellSignal = sellSignal && (!useHTF || htfBear) && (!useVolumeFilter || strongVol);
    let quality = "C";
    if (strongVol && gt(trendStrength, atrVal[i]))
      quality = "A";
    else if (strongVol)
      quality = "B";
    if (!tradeActive && (buySignal || sellSignal)) {
      clearAll();
      tradeActive = true;
      isBuy = buySignal;
      entry = b.close;
      if (buySignal) {
        stop = entry - atrVal[i] * atrMult;
        const risk = entry - stop;
        tp1 = entry + risk;
        tp2 = entry + risk * 2;
        tp3 = entry + risk * 3;
      } else {
        stop = entry + atrVal[i] * atrMult;
        const risk = stop - entry;
        tp1 = entry - risk;
        tp2 = entry - risk * 2;
        tp3 = entry - risk * 3;
      }
      profitBox = box.new(
        i,
        isBuy ? entry : tp3,
        i + 30,
        isBuy ? tp3 : entry,
        String(color.rgb(4, 199, 20, 70)),
        void 0,
        void 0,
        void 0,
        void 0,
        String(color.new("#055509", 59)),
        void 0,
        void 0,
        WHITE
      );
      lossBox = box.new(
        i,
        isBuy ? stop : entry,
        i + 30,
        isBuy ? entry : stop,
        RED,
        void 0,
        void 0,
        void 0,
        void 0,
        String(color.new(RED, 85)),
        void 0,
        void 0,
        WHITE
      );
      entryLbl = label.new(
        i + 30,
        entry,
        `ENTRY (${quality})
${str.tostring(entry, "mintick", mintick)}`,
        "bar_index",
        "price",
        GRAY,
        "label_left",
        WHITE
      );
      slLbl = label.new(
        i + 30,
        stop,
        `SL
${str.tostring(stop, "mintick", mintick)}`,
        "bar_index",
        "price",
        RED,
        "label_left",
        WHITE
      );
      tp1Lbl = label.new(i + 30, tp1, "TP1", "bar_index", "price", GREEN, "label_left", WHITE);
      tp2Lbl = label.new(i + 30, tp2, "TP2", "bar_index", "price", GREEN, "label_left", WHITE);
      tp3Lbl = label.new(i + 30, tp3, "TP3", "bar_index", "price", GREEN, "label_left", WHITE);
    }
    if (tradeActive) {
      const tp1Hit = isBuy ? ge(b.high, tp1) : le(b.low, tp1);
      const tp2Hit = isBuy ? ge(b.high, tp2) : le(b.low, tp2);
      const tp3Hit = isBuy ? ge(b.high, tp3) : le(b.low, tp3);
      const slHit = isBuy ? le(b.low, stop) : ge(b.high, stop);
      if (tp1Hit && tp1Lbl)
        label.set_color(tp1Lbl, LIME);
      if (tp2Hit && tp2Lbl)
        label.set_color(tp2Lbl, LIME);
      if (tp3Hit) {
        if (tp3Lbl)
          label.set_color(tp3Lbl, LIME);
        tradeActive = false;
      }
      if (slHit) {
        clearAll();
        tradeActive = false;
      }
    }
    const trendColor = bullTrend ? GREEN : RED;
    if (!dash)
      continue;
    table.cell(dash, 0, 0, "TREND", void 0, void 0, WHITE);
    table.cell(dash, 1, 0, bullTrend ? "BULLISH" : "BEARISH", void 0, void 0, trendColor);
    table.cell(dash, 0, 1, "VOLUME", void 0, void 0, WHITE);
    table.cell(dash, 1, 1, strongVol ? "HIGH" : "LOW", void 0, void 0, strongVol ? GREEN : ORANGE);
    table.cell(dash, 0, 2, "HTF", void 0, void 0, WHITE);
    table.cell(dash, 1, 2, htfBull ? "BULL" : "BEAR", void 0, void 0, trendColor);
    table.cell(dash, 0, 3, "QUALITY", void 0, void 0, WHITE);
    table.cell(dash, 1, 3, quality, void 0, void 0, YELLOW);
  }
  setDrawingBar(null);
  const pts = (values, c) => values.map((v, i) => ({ time: bars[i].time, value: v, color: c }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: pts(emaFast, FAST_COLOR), plot1: pts(emaSlow, SLOW_COLOR) },
    ...drawingOutputs(bars)
  };
}
var LiquiditySniperPro = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds,
  requiredSymbols
};
export {
  LiquiditySniperPro,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
