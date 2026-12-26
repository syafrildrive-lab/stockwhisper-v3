import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  otherSymbolChart,
  securityLowerTf
} from "./chunk-CQA4RIRQ.js";
import {
  backgroundColorOf,
  foregroundColorOf,
  symbolBarsOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/zero-lag-liquidity.ts
import {
  ta,
  array,
  str,
  color,
  line,
  label,
  linefill,
  timeframe,
  Series,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  ltf: "3",
  binCount: 7,
  wickMult: 2,
  trnd: true,
  brk: true,
  rej: true,
  lblPercent: true,
  lblSizeOpt: "Small",
  bullCol: "#00ffbb",
  bearCol: "#ff1100"
};
var WP = "Wick Profile";
var AP = "Appearance";
var inputConfig = [
  {
    id: "ltf",
    type: "timeframe",
    title: "Lower Timeframe",
    defval: "3",
    group: WP,
    tooltip: "The lower timeframe used to build the wick profile. This determines the resolution of the volume and price data used for liquidity calculations."
  },
  {
    id: "binCount",
    type: "int",
    title: "Profile Bin Count",
    defval: 7,
    min: 1,
    group: WP,
    tooltip: "Number of bins to divide the price range into for the wick profile. Higher values provide more granularity."
  },
  {
    id: "wickMult",
    type: "float",
    title: "Wick Multiplier",
    defval: 2,
    min: 0.1,
    step: 0.1,
    group: WP,
    tooltip: "Multiplier for the average wick size to determine significant wick events. Higher values require larger wicks to trigger highlights."
  },
  {
    id: "trnd",
    type: "bool",
    title: "Show Liquidity Trend",
    defval: true,
    group: AP,
    tooltip: "Enable to display the trend based on whether liquidity levels are being broken."
  },
  {
    id: "brk",
    type: "bool",
    title: "Show Liquidity Breaks",
    defval: true,
    group: AP,
    tooltip: "Enable to highlight when the price breaks through a liquidity level."
  },
  {
    id: "rej",
    type: "bool",
    title: "Show Liquidity Rejections",
    defval: true,
    group: AP,
    tooltip: "Enable to highlight when the price rejects off a liquidity level."
  },
  {
    id: "lblPercent",
    type: "bool",
    title: "Labels Show % Strength",
    defval: true,
    group: AP,
    tooltip: "If true, labels display the level's volume as a percentage of the cumulative volume of all active levels. If false, labels display the absolute volume recorded at creation."
  },
  { id: "lblSizeOpt", type: "string", title: "Label Text Size", defval: "Small", options: ["Tiny", "Small", "Medium", "Large"], group: AP },
  {
    id: "bullCol",
    type: "color",
    title: "Bullish Colour",
    defval: "#00ffbb",
    group: AP,
    tooltip: "Color used for bullish (buy-side) liquidity levels."
  },
  {
    id: "bearCol",
    type: "color",
    title: "Bearish Colour",
    defval: "#ff1100",
    group: AP,
    tooltip: "Color used for bearish (sell-side) liquidity levels."
  }
];
var plotConfig = [];
var shapeConfig = [
  { id: "char0", kind: "char", title: "Bullish Rejection", char: "\u25B2", location: "belowbar", color: String(color.new("#00ffbb", 50)), size: "tiny" },
  { id: "char1", kind: "char", title: "Bearish Rejection", char: "\u25BC", location: "abovebar", color: String(color.new("#ff1100", 50)), size: "tiny" },
  { id: "shape0", kind: "shape", title: "Bullish Break", style: "labelup", location: "absolute", color: String(color.new("#00ffbb", 30)), text: "\u25B2", size: "tiny" },
  { id: "shape1", kind: "shape", title: "Bearish Break", style: "labeldown", location: "absolute", color: String(color.new("#ff1100", 30)), text: "\u25BC", size: "tiny" }
];
var plotCandleConfig = [{ id: "candles", title: "Custom Candle" }];
var drawingKinds = ["line", "label", "linefill"];
var metadata = {
  title: "Zero Lag Liquidity [AlgoAlpha]",
  shortTitle: "AlgoAlpha \u2013 Zero Lag Liq",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function lowerTimeframeRequested(ltf, chartTf) {
  return ltf !== "" && timeframe.in_seconds(ltf) !== timeframe.in_seconds(chartTf);
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const tf = chartTimeframe([], chart);
  if (tf === "" || !lowerTimeframeRequested(cfg.ltf, tf))
    return [];
  return [{ symbol: tickeridOf(chart), timeframe: cfg.ltf }];
}
function wickPoc(top, bot, prices, vols, bins) {
  if (prices.length === 0 || vols.length === 0 || eq(top, bot))
    return NaN;
  const seg = (top - bot) / bins;
  const bounds = [];
  for (let i = 0; i <= bins; i++)
    bounds.push(bot + i * seg);
  const volsBin = [];
  for (let i = 0; i <= bins - 1; i++) {
    let totalVol = 0;
    for (let j = 0; j <= prices.length - 1; j++) {
      const pr = prices[j];
      if (ge(pr, bounds[i]) && le(pr, bounds[i + 1]))
        totalVol += vols[j];
    }
    volsBin.push(totalVol);
  }
  const maxVol = array.max(volsBin);
  const pocIdx = array.indexof(volsBin, maxVol);
  const at = (k) => bounds[k < 0 ? bounds.length + k : k];
  return (at(pocIdx) + at(pocIdx + 1)) / 2;
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const bins = Math.trunc(cfg.binCount);
  const fg = foregroundColorOf(chart);
  const bg = backgroundColorOf(chart);
  const sizeOf = { Tiny: "tiny", Small: "small", Medium: "normal", Large: "large" };
  const lblSize = sizeOf[cfg.lblSizeOpt] ?? "large";
  const chartTf = chartTimeframe(bars, chart) || "1D";
  if (cfg.ltf !== "" && timeframe.in_seconds(cfg.ltf) > timeframe.in_seconds(chartTf)) {
    throw new Error(`The lower timeframe "${cfg.ltf}" is above the chart timeframe "${chartTf}"`);
  }
  let intrabars;
  if (n > 0 && lowerTimeframeRequested(cfg.ltf, chartTf)) {
    const [ltfBars] = symbolBarsOf([{ symbol: tickeridOf(chart), timeframe: cfg.ltf }], chart);
    const merge = otherSymbolChart(bars, chart);
    const ranges = securityLowerTf(bars, ltfBars, cfg.ltf, merge, { other: { timezone: chart?.timezone, session: chart?.session } });
    intrabars = (i) => ltfBars.slice(ranges[i][0], ranges[i][1]);
  } else {
    intrabars = (i) => [bars[i]];
  }
  const A = (s) => s.toArray().map((v) => v === null || v === void 0 ? NaN : v);
  const vol = A(ta.rsi(new Series(bars, (b) => b.volume ?? NaN), 14));
  const lowerWick = bars.map((b) => Math.min(b.close, b.open) - b.low);
  const upperWick = bars.map((b) => b.high - Math.max(b.close, b.open));
  const avgWick = lowerWick.map((v, i) => (v + upperWick[i]) / 2);
  const aW = A(ta.sma(Series.fromArray(bars, avgWick), 21));
  const lw = A(ta.lowest(new Series(bars, (b) => b.low), 7));
  const hg = A(ta.highest(new Series(bars, (b) => b.high), 7));
  const levels = [];
  let trend = 0;
  const markers = [];
  const candles = [];
  const flags = [[], [], [], [], [], []];
  const bullGrad = color.from_gradient(0.65, 0, 1, cfg.bullCol, bg);
  const bearGrad = color.from_gradient(0.65, 0, 1, cfg.bearCol, bg);
  const rejBull = String(color.new(cfg.bullCol, 50));
  const rejBear = String(color.new(cfg.bearCol, 50));
  const brkBull = String(color.new(cfg.bullCol, 30));
  const brkBear = String(color.new(cfg.bearCol, 30));
  resetDrawings({ line: 500, label: 500 });
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const highlight = gt(vol[i], 60) && gt(avgWick[i], aW[i] * cfg.wickMult) && !eq(upperWick[i], lowerWick[i]);
    const isRedBar = highlight && gt(lowerWick[i], upperWick[i]);
    const isGreenBar = highlight && gt(upperWick[i], lowerWick[i]);
    let wickTop = NaN;
    let wickBot = NaN;
    if (isRedBar) {
      wickTop = Math.min(b.close, b.open);
      wickBot = b.low;
    } else if (isGreenBar) {
      wickTop = b.high;
      wickBot = Math.max(b.close, b.open);
    }
    if (highlight) {
      const ib = intrabars(i);
      const poc = wickPoc(wickTop, wickBot, ib.map((x) => x.close), ib.map((x) => x.volume ?? NaN), bins);
      if (!isNaN(poc)) {
        const col = isGreenBar ? cfg.bullCol : cfg.bearCol;
        const newLine = line.new(i, poc, i, poc, "bar_index", "none", col, "solid", 1);
        const newLabel = label.new(i, poc, "", "bar_index", "price", fg, "none", fg, lblSize);
        const bodyPrice = isGreenBar ? wickBot : wickTop;
        const bodyLine = line.new(i, bodyPrice, i, bodyPrice, "bar_index", "none", String(color.new(col, 80)), "solid", 1);
        linefill.new(newLine, bodyLine, String(color.new(col, 80)));
        levels.unshift({ line: newLine, price: poc, type: isGreenBar ? 1 : -1, label: newLabel, vol: b.volume ?? NaN, body: bodyLine });
      }
    }
    if (levels.length > 500)
      levels.pop();
    let bullrej = false;
    let bearrej = false;
    let brkk = 0;
    let sumVols = 0;
    for (const lv of levels)
      sumVols += lv.vol;
    const close1 = i > 0 ? bars[i - 1].close : NaN;
    const high1 = i > 0 ? bars[i - 1].high : NaN;
    const low1 = i > 0 ? bars[i - 1].low : NaN;
    const hl2 = (b.high + b.low) / 2;
    for (let k = levels.length - 1; k >= 0; k--) {
      if (k >= levels.length)
        continue;
      const lv = levels[k];
      label.set_xy(lv.label, i, lv.price);
      label.set_text(lv.label, cfg.lblPercent ? str.tostring(lv.vol / sumVols * 100, "percent") : str.tostring(lv.vol, "volume"));
      if (gt(sumVols, 0)) {
        const dominance = lv.vol / sumVols;
        let trans = Math.round((1 - dominance) * 60);
        trans = trans < 0 ? 0 : trans > 60 ? 60 : trans;
        line.set_color(lv.line, String(color.new(lv.type === 1 ? cfg.bullCol : cfg.bearCol, trans)));
      }
      const done = lv.type === 1 ? gt(b.close, lv.price) && gt(close1, lv.price) : lt(b.close, lv.price) && lt(close1, lv.price);
      if (done) {
        brkk = lv.type;
        trend = lv.type;
        levels.splice(k, 1);
      } else {
        const y1 = line.get_y1(lv.line);
        if (gt(high1, y1) && lt(low1, y1) && gt(line.get_x2(lv.line) - line.get_x1(lv.line), 0)) {
          const y2 = line.get_y2(lv.line);
          if (gt(hl2, y2) && lv.type === -1)
            bullrej = true;
          else if (lt(hl2, y2) && lv.type === 1)
            bearrej = true;
        }
        line.set_x2(lv.line, i);
        line.set_x2(lv.body, i);
      }
    }
    if (bullrej && cfg.rej) {
      markers.push({ id: "char0", time: b.time, position: "belowBar", shape: "circle", color: "transparent", text: "\u25B2", textColor: rejBull, size: "tiny" });
    }
    if (bearrej && cfg.rej) {
      markers.push({ id: "char1", time: b.time, position: "aboveBar", shape: "circle", color: "transparent", text: "\u25BC", textColor: rejBear, size: "tiny" });
    }
    if (brkk > 0 && cfg.brk && !isNaN(lw[i])) {
      markers.push({ id: "shape0", time: b.time, position: "atPriceBottom", price: lw[i], shape: "labelUp", color: brkBull, text: "\u25B2", textColor: fg, size: "tiny" });
    }
    if (brkk < 0 && cfg.brk && !isNaN(hg[i])) {
      markers.push({ id: "shape1", time: b.time, position: "atPriceTop", price: hg[i], shape: "labelDown", color: brkBear, text: "\u25BC", textColor: fg, size: "tiny" });
    }
    const candleCol = highlight ? isRedBar ? cfg.bearCol : cfg.bullCol : cfg.trnd ? trend > 0 ? bullGrad : trend < 0 ? bearGrad : "transparent" : "transparent";
    candles.push({ time: b.time, open: b.open, high: b.high, low: b.low, close: b.close, color: candleCol, wickColor: candleCol, borderColor: candleCol });
    flags[0].push(bullrej && cfg.rej);
    flags[1].push(bearrej && cfg.rej);
    flags[2].push(brkk > 0 && cfg.brk);
    flags[3].push(brkk < 0 && cfg.brk);
    flags[4].push(trend > 0 && cfg.trnd);
    flags[5].push(trend < 0 && cfg.trnd);
  }
  setDrawingBar(null);
  const drawn = drawingOutputs(bars);
  resetDrawings();
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    plotCandles: { candles },
    lines: drawn.lines ?? [],
    labels: drawn.labels ?? [],
    linefills: drawn.linefills ?? [],
    alerts: alertStates(alertConditions, bars, flags)
  };
}
var alertConditions = [
  { id: "alert0", title: "Bullish Rejection" },
  { id: "alert1", title: "Bearish Rejection" },
  { id: "alert2", title: "Bullish Break" },
  { id: "alert3", title: "Bearish Break" },
  { id: "alert4", title: "Bullish Trend" },
  { id: "alert5", title: "Bearish Trend" }
];
var ZeroLagLiquidity = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  shapeConfig,
  plotCandleConfig,
  drawingKinds,
  alertConditions,
  requiredSymbols
};
export {
  ZeroLagLiquidity,
  alertConditions,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig,
  requiredSymbols,
  shapeConfig
};
