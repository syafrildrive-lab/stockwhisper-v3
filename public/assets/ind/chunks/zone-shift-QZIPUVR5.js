import {
  foregroundColorOf,
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/zone-shift.ts
import {
  ta,
  color,
  Series,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  length: 100,
  upColor: "#00E676",
  dnColor: "#2962FF"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length 60-200", defval: 100, min: 60, max: 200 },
  { id: "upColor", type: "color", title: "", defval: "#00E676", inline: "colors" },
  { id: "dnColor", type: "color", title: "", defval: "#2962FF", inline: "colors" }
];
var FG = "#DBDBDB";
var plotConfig = [
  { id: "plot0", title: "Middle", color: FG, lineWidth: 1 },
  { id: "plot1", title: "Top", color: FG, lineWidth: 1 },
  { id: "plot2", title: "Bottom", color: FG, lineWidth: 1 },
  { id: "plot3", title: "Trend Initiation Level", color: FG, lineWidth: 1, style: "linebr" }
];
var barColorConfig = [{ id: "barcolor0", kind: "barcolor", title: "Bar Color" }];
var plotCandleConfig = [{ id: "candle0", title: "CandleColor" }];
var drawingKinds = ["label"];
var metadata = {
  title: "Zone Shift [ChartPrime]",
  shortTitle: "Zone Shift [ChartPrime]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const length = Math.trunc(cfg.length);
  const fg = foregroundColorOf(chart);
  const lastConfirmed = lastBarConfirmedOf(chart);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const close = new Series(bars, (b) => b.close);
  const ema = A(ta.ema(close, length));
  const hma = A(ta.hma(close, length - 40));
  const dist = A(ta.sma(new Series(bars, (b) => b.high - b.low), 200));
  resetDrawings({ label: 500 });
  const noLabel = String(color.new("#363A45", 100));
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const plot3 = [];
  const barColors = [];
  const candles = [];
  let trend = false;
  let trendStart = NaN;
  let lastRetest = 0;
  const topArr = new Array(n);
  const botArr = new Array(n);
  const tsArr = new Array(n);
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const p = i > 0 ? bars[i - 1] : null;
    const mid = (ema[i] + hma[i]) / 2;
    const top = mid + dist[i];
    const bot = mid - dist[i];
    topArr[i] = top;
    botArr[i] = bot;
    const confirmed = i < n - 1 || lastConfirmed;
    const top1 = i > 0 ? topArr[i - 1] : NaN;
    const bot1 = i > 0 ? botArr[i - 1] : NaN;
    if (confirmed) {
      if (gt(b.low, top) && lt(p ? p.low : NaN, top1) && !trend) {
        trend = true;
        trendStart = b.low;
      }
      if (lt(b.high, bot) && gt(p ? p.high : NaN, bot1) && trend) {
        trend = false;
        trendStart = b.high;
      }
    }
    tsArr[i] = trendStart;
    const ts1 = i > 0 ? tsArr[i - 1] : NaN;
    const trendCol = trend ? cfg.upColor : cfg.dnColor;
    if (confirmed) {
      const c1 = p ? p.close : NaN;
      const l1 = p ? p.low : NaN;
      const h1 = p ? p.high : NaN;
      if ((gt(b.close, trendStart) && lt(c1, ts1) || gt(b.low, trendStart) && lt(l1, ts1)) && trend && i - lastRetest > 5) {
        lastRetest = i;
        label.new(i, b.low, "\u2BC1", "bar_index", "price", noLabel, "label_up", trendCol);
      }
      if ((gt(c1, trendStart) && lt(b.close, ts1) || gt(h1, trendStart) && lt(b.high, ts1)) && !trend && i - lastRetest > 5) {
        lastRetest = i;
        label.new(i, b.high, "\u2BC1", "bar_index", "price", noLabel, "label_down", trendCol);
      }
    }
    const even = i % 2 === 0;
    const t = b.time;
    plot0.push({ time: t, value: mid, color: even ? fg : "transparent" });
    plot1.push({ time: t, value: top, color: fg });
    plot2.push({ time: t, value: bot, color: fg });
    barColors.push({ id: "barcolor0", time: t, color: trendCol });
    candles.push({
      time: t,
      open: b.open,
      high: b.high,
      low: b.low,
      close: b.close,
      color: trendCol,
      wickColor: trendCol,
      borderColor: trendCol
    });
    plot3.push({ time: t, value: ne(trendStart, ts1) ? NaN : trendStart, color: even ? fg : "transparent" });
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2, plot3 },
    barColors,
    plotCandles: { candle0: candles },
    ...drawingOutputs(bars)
  };
}
var ZoneShift = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  barColorConfig,
  plotCandleConfig,
  drawingKinds
};
export {
  ZoneShift,
  barColorConfig,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
